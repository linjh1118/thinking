---
license: openmdw-1.1
library_name: transformers
pipeline_tag: robotics
base_model:
- nvidia/Alpamayo2-Edge
inference: false
tags:
- dflash2
- speculative-decoding
- block-diffusion
- draft-model
- alpamayo
- autonomous-driving
---

# Alpamayo2-Edge-DFlash2

This repository contains a DFlash 2 draft model for
[`nvidia/Alpamayo2-Edge`](https://huggingface.co/nvidia/Alpamayo2-Edge) (Alpamayo 2 Edge).
It speeds up the reasoning text (chain of causation) that the Alpamayo 2 Edge vision-language
model writes before its action expert predicts the trajectory. It is not a standalone model: it
drafts blocks of tokens that the target model verifies. Decoding is lossless: with greedy
verification the reasoning matches the target's own greedy output, and the trajectories are
unchanged apart from small numerical differences (see Evaluation).

DFlash 2 is a block-diffusion drafter: it predicts a whole block of tokens in one pass, keeps the
top candidates at every position, and a lightweight selector traces one path through them
([blog](https://inco.ai/blog/dflash2/), [GitHub](https://github.com/z-lab/dflash)).

## Target model

[`nvidia/Alpamayo2-Edge`](https://huggingface.co/nvidia/Alpamayo2-Edge) (commit `aaaa32c`).

## Model Architecture

- **Network architecture** Five-layer DFlash2 transformer with a 16-token block.
- **Number of model parameters** 447 million.
- **Weight precision** BF16.
- **Target model** Alpamayo 2 Edge. [Checkpoint revision `aaaa32c`](https://huggingface.co/nvidia/Alpamayo2-Edge/tree/aaaa32c66af38a40aaeabb55effb44858c15e79d)

### Model details

| | |
| :--- | :--- |
| Draft layers | 5 Qwen3-style layers (hidden 2048, 16 heads / 8 KV heads, head dim 128, MLP 9216) |
| Parameters | 447M, bf16. Token embeddings and LM head are shared with the target and not included. |
| Block size | 16 (15 draft tokens + 1 target token per verification) |
| Target features | hidden states of target layers 1, 7, 13, 19, 25 (of 28) |
| Mask token | id 999 (`<SPECIAL_999>`) |
| Candidate selector | top-k 16, rank 256 |
| Reasoning stop token | `<\|traj_future_start\|>` (id 135084); trajectory tokens are masked while drafting |
| Code | [SpecForge](https://github.com/sgl-project/SpecForge) `bc5d845` (`DFlash2DraftModel`) |


## Evaluation

- **Closed-loop driving.** Alpamayo 2 Edge achieved comparable kilometers per at-fault incident with and without DFlash2. Closed-Loop Evaluation using AlpaSim on 875 scenarios from the PhysicalAI-AV-NuRec Dataset, with three rollouts per scenario went from 13.33 km ± 0.61 to 13.12 km ± 1.64 with sampled decoding and from 13.07 km ± 1.68 to 14.36 km ± 2.41 with greedy decoding (off-road or at-fault collision; mean ± standard deviation over the three rollout sets)
- **Open-loop trajectory prediction.** At 5 seconds, minADE over six trajectories went from 0.5194 to 0.5253 m with one sampled reasoning chain per trajectory, and from 0.5494 to 0.5504 m with one greedy chain shared across six trajectories.
- **Speculative decoding.** In AlpaSim, each verification advanced the reasoning chain by 6.22 tokens with sampling and 8.36 tokens with greedy decoding on average. The two modes averaged 2.06 and 1.48 rounds per decode phase, respectively.

### Reasoning and Visual Question Answering

| Benchmark                     | Base (this evaluation) | Base + DFlash2 |
| ----------------------------- | ---------------------: | -------------: |
| LingoQA Lingo-Judge           |                   75.8 |           75.8 |
| Ego3D accuracy / RMSE (m)     |           84.95 / 5.78 |   85.07 / 5.78 |
| VLADBench                     |                  69.82 |          69.84 |
| SURDS                         |                  85.81 |          85.83 |
| WaymoQA safety-critical / all |          71.55 / 74.23 |  71.50 / 74.29 |
| KITScenes scene               |                  89.16 |          89.16 |


## Usage

Install the base repository with its `dataset` extra. Install the pinned SpecForge code in the same environment. 

```bash
uv pip install --no-deps 'specforge @ git+https://github.com/sgl-project/SpecForge.git@bc5d8451aa5e7d30aa971dba93d1b7d0c61b83c1'
```

```python
import torch
from alpamayo2_edge.helper import prepare_model_inputs, to_device
from alpamayo2_edge.load_physical_aiavdataset import load_physical_aiavdataset
from specforge.modeling.draft.dflash2 import DFlash2DraftModel

import torch
from transformers import DynamicCache
from transformers.generation.utils import GenerateDecoderOnlyOutput

from alpamayo2_edge.models.alpamayo2_edge import Alpamayo2Edge

class Alpamayo2EdgeWithDFlash2(Alpamayo2Edge):
    """Speculatively decode one greedy reasoning chain for the action expert."""

    def _generate_with_shared_prefill(
        self,
        tokenized_data,
        generation_config,
        n_samples_total,
        *,
        logits_processor,
        stopping_criteria,
    ):
        # This example shares one reasoning chain across the requested trajectories.
        prompt = sequence = tokenized_data["input_ids"]
        if prompt.shape[0] != 1 or not tokenized_data["attention_mask"].all():
            raise ValueError("DFlash2 expects one unpadded driving prompt.")

        drafter = self.drafter
        target = self.vlm
        target.model.rope_deltas = prompt.new_zeros((1, 1))
        output = target(
            **tokenized_data, use_cache=True, output_hidden_states=True, logits_to_keep=1
        )
        rope_deltas = target.model.rope_deltas
        target_cache = output.past_key_values
        draft_cache = DynamicCache()
        anchor = logits_processor(sequence, output.logits[:, -1]).argmax(-1, keepdim=True)
        features = self._drafter_features(output, prompt.shape[1])
        stop_token = self.config.traj_ids["future_start"]
        limit = prompt.shape[1] + generation_config.max_new_tokens
        embedding = target.get_input_embeddings()

        while sequence.shape[1] < limit:
            start = sequence.shape[1]
            remaining = limit - start
            if anchor.item() == stop_token or remaining == 1:
                # The base model fills the final KV entry if it needs the anchor.
                sequence = torch.cat((sequence, anchor), dim=1)
                break

            block = prompt.new_full((1, drafter.block_size), drafter.mask_token_id)
            block[:, :1] = anchor
            draft_positions = torch.arange(
                draft_cache.get_seq_length(), start + drafter.block_size, device=prompt.device
            )[None]
            draft_hidden = drafter(
                target_hidden=features,
                noise_embedding=embedding(block),
                position_ids=draft_positions,
                past_key_values=draft_cache,
                use_cache=True,
                is_causal=False,
            )
            draft_cache.crop(-drafter.block_size)
            block[:, 1:] = drafter._sample_draft_tokens(target, draft_hidden, block)
            block = block[:, :remaining]

            output = target(
                input_ids=block,
                past_key_values=target_cache,
                use_cache=True,
                output_hidden_states=True,
            )
            # The base trajectory processors mask fixed token IDs at every position.
            verified = logits_processor(sequence, output.logits[0]).argmax(-1)
            accepted = 1 + (block[0, 1:] == verified[:-1]).cumprod(0).sum().item()
            stops = (block[0, :accepted] == stop_token).nonzero()
            if stops.numel():
                accepted = stops[0, 0].item() + 1
            sequence = torch.cat((sequence, block[:, :accepted]), dim=1)
            rejected = block.shape[1] - accepted
            if rejected:
                target_cache.crop(-rejected)
            if stops.numel() or sequence.shape[1] == limit:
                break
            anchor = verified[None, accepted - 1 : accepted]
            features = self._drafter_features(output, accepted)

        target_cache.batch_repeat_interleave(n_samples_total)
        result = GenerateDecoderOnlyOutput(
            sequences=sequence.repeat_interleave(n_samples_total, dim=0),
            past_key_values=target_cache,
        )
        result.rope_deltas = rope_deltas.repeat_interleave(n_samples_total, dim=0)
        return result

    def _drafter_features(self, output, length):
        return torch.cat(
            [output.hidden_states[layer + 1][:, :length] for layer in self.drafter.target_layer_ids],
            dim=-1,
        )

model = Alpamayo2EdgeWithDFlash2.from_pretrained(
    "nvidia/Alpamayo2-Edge",
    dtype=torch.bfloat16,
    attn_implementation="sdpa",
).to("cuda").eval()
model.drafter = DFlash2DraftModel.from_pretrained(
    "nvidia/Alpamayo2-Edge-DFlash2",  # Local drafter checkpoint directory.
    dtype=torch.bfloat16,
    attn_implementation="sdpa",
).to("cuda").eval()

clip = load_physical_aiavdataset(
    "ea7bbd31-b7a5-4972-8dbd-7089e6b53de4", t0_us=4_000_000, nav_text="Turn right in 30m"
)
data = to_device(prepare_model_inputs(clip, model.config, model.tokenizer), device="cuda")
with torch.autocast("cuda", dtype=torch.bfloat16):
    xyz, rotations, _, extra = model.sample_trajectories_from_data(
        data, num_traj_samples=6, return_extra=True
    )
print(extra["cot"][0, 0, 0], xyz.shape)
```

The example generates one greedy reasoning chain with DFlash2 and shares its verified KV cache across six trajectory candidates.

### License/Terms of Use

The drafter weights use the same OpenMDW-1.1 license as the Alpamayo 2 Edge weights. [OpenMDW-1.1](https://openmdw.ai/license/1-1/)