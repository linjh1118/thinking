---
license: other
license_name: tencent-yuanbao-reranker-license
license_link: LICENSE
library_name: transformers
pipeline_tag: text-ranking
language:
  - en
  - zh
  - multilingual
tags:
  - reranker
  - cross-encoder
  - text-ranking
  - structured-pruning
  - knowledge-distillation
  - gqa
---

# Yuanbao-Reranker v1.5 — 2B

A compact dense pointwise reranker obtained by structurally pruning a trained Yuanbao-Reranker v1
checkpoint along all three axes — FFN width, GQA head groups, and depth — then recovering ranking
quality with a ranking-aware objective at full source depth.

| | |
| :--- | :--- |
| Parameters | **2.370B** (tied embedding counted once) |
| Source | Yuanbao-Reranker v1, 4.022B, 36 layers |
| FFN intermediate size | 9728 → **8192** |
| Attention heads | Q32/KV8 → **Q24/KV6** (`G = 4` preserved) |
| Layers | 36 → **24** (contiguous prefix, suffix dropped) |
| Hidden size / head dim | 2560 / 128 (unchanged) |
| Vocabulary | 151,669 |
| Precision | bfloat16 |
| Weight file | 4.41 GiB |

Parameters retain 58.93% of the source, linear FLOPs 54.55%, and decoder FLOPs at `T = 2048`
54.20%. Relative to the same model's FFN-and-layer-only target (2.527B), head pruning removes a
further 6.2% of parameters for 0.55 average points.

The model is a plain dense Qwen3 architecture — no mask, no sparse kernel, no custom code — so it
loads through the standard `transformers` path and serves on any Qwen3-compatible stack.

## Quick start

```python
import math
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

SYSTEM = (
    'Judge whether the Document meets the requirements based on the Query and the Instruct provided. '
    'Note that the answer can only be "yes" or "no".'
)
DEFAULT_INSTRUCTION = "Given a web search query, retrieve relevant passages that answer the query"
PREFIX = f"<|im_start|>system\n{SYSTEM}<|im_end|>\n<|im_start|>user\n"
SUFFIX = "<|im_end|>\n<|im_start|>assistant\n<think>\n\n</think>\n\n"

model_name = "tencent/Tencent-Yuanbao-Reranker-v1.5-2B"
tokenizer = AutoTokenizer.from_pretrained(model_name, trust_remote_code=False)
if tokenizer.pad_token_id is None:
    tokenizer.pad_token = tokenizer.eos_token

model = AutoModelForCausalLM.from_pretrained(
    model_name, torch_dtype=torch.bfloat16, device_map="auto", trust_remote_code=False
).eval()

yes_id = tokenizer.encode("yes", add_special_tokens=False)[0]
no_id = tokenizer.encode("no", add_special_tokens=False)[0]
suffix_ids = tokenizer.encode(SUFFIX, add_special_tokens=False)

def encode_pair(query: str, document: str, instruction: str = DEFAULT_INSTRUCTION, max_length: int = 8192):
    content = f"<Instruct>: {instruction}\n\n<Query>: {query}\n\n<Document>: {document}"
    body = tokenizer.encode(PREFIX + content, add_special_tokens=False)[:max_length]
    return body + suffix_ids

@torch.inference_mode()
def score_pairs(pairs, instruction: str = DEFAULT_INSTRUCTION, max_length: int = 8192):
    encoded = [encode_pair(q, d, instruction, max_length) for q, d in pairs]
    batch = tokenizer.pad({"input_ids": encoded}, padding=True, return_attention_mask=True, return_tensors="pt")
    batch = {k: v.to(model.device) for k, v in batch.items()}
    mask = batch["attention_mask"]
    positions = (mask.long().cumsum(-1) - 1).masked_fill(mask == 0, 0)
    logits = model(**batch, position_ids=positions, use_cache=False).logits
    last = torch.arange(mask.shape[1], device=mask.device).expand_as(mask).masked_fill(mask == 0, -1).max(dim=1).values
    selected = logits[torch.arange(len(encoded), device=mask.device), last][:, [yes_id, no_id]].float()
    logprobs = selected.log_softmax(dim=-1).cpu().tolist()
    return [math.exp(y) / (math.exp(y) + math.exp(n)) for y, n in logprobs]

query = "what is the capital of china"
documents = ["Beijing is the capital of China.", "Gravity attracts two bodies."]
scores = score_pairs([(query, doc) for doc in documents])
for doc, score in sorted(zip(documents, scores), key=lambda x: x[1], reverse=True):
    print(f"Score: {score:.4f} | Document: {doc}")
# Score: 0.9985 | Document: Beijing is the capital of China.
# Score: 0.0000 | Document: Gravity attracts two bodies.
```

Scores are `P(yes)` read at the last real token of the prompt, which is why the batched path selects that
position from the attention mask instead of assuming `-1`; padding side does not matter. Ranking by the
margin `z_yes - z_no` instead of the two-token probability gives the same order, because the probability
is monotone in the margin.

## Prompt template

This checkpoint uses the Yuanbao-Reranker **v1** layout, byte-for-byte the same as the v1 cards
(e.g. [`Yuanbao-Search/Yuanbao-Reranker-8B`](https://huggingface.co/Yuanbao-Search/Yuanbao-Reranker-8B)):

```
<|im_start|>system
Judge whether the Document meets the requirements based on the Query and the Instruct provided. Note that the answer can only be "yes" or "no".<|im_end|>
<|im_start|>user
<Instruct>: {instruction}

<Query>: {query}

<Document>: {document}<|im_end|>
<|im_start|>assistant
<think>

</think>

        ← the relevance logits are read at this last position
```

The `<think>\n\n</think>\n\n` block belongs to the answer: training supervises that block and the
`yes` / `no` token that follows it. Serving feeds the block back as part of the prompt, so the last
position of the prompt is exactly the position whose next token was the answer during training.

Any other ending of the assistant turn changes the token sequence and therefore the score, and
nothing raises. In particular, ending it with four bare newlines moves the read-out to a position
that never occurs during training and yields meaningless scores; dropping the
`<Instruct>` / `<Query>` / `<Document>` tags has the same effect, more weakly.

The three fields carry their tags and are separated by a blank line; the instruction defaults to the
string above when omitted. Every number in this card was produced with this exact prompt at 8192
tokens.

## Evaluation

Five-panel protocol from Yuanbao-Reranker v1: rerank the Top-100 candidates retrieved by
Qwen3-Embedding-0.6B, MTEB v1.38.9, FP16 inference, nDCG@10 × 100.

| Model | Params | CMTEB-R | MMTEB-R | BEIR | MLDR | MTEB-Code | Avg. | Δ vs this |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Yuanbao-Reranker v1.5 2B (this model, reference)** | **2.370** | 77.05 | 72.27 | 62.73 | 67.61 | 78.28 | **71.59** | — |
| Yuanbao-Reranker v1 4B (published) | 4.022 | 78.31 | 74.08 | 64.74 | 70.04 | 80.98 | 73.63 | +2.04 |
| Yuanbao-Reranker v1.5, I+L only | 2.527 | 77.23 | 72.54 | 62.91 | 68.86 | 79.15 | 72.14 | +0.55 |
| Qwen3-Reranker-4B (published) | 4.022 | 76.05 | 71.29 | 63.66 | 69.35 | 80.33 | 72.13 | +0.54 |
| Qwen3-Reranker-4B I+L, same 2.527B shape | 2.527 | 77.28 | 72.13 | 62.72 | 68.27 | 79.41 | 71.96 | +0.37 |
| Qwen3-Reranker-4B I+H+L, same 2.370B shape | 2.370 | 75.70 | 70.84 | 61.82 | 68.02 | 76.95 | 70.67 | −0.92 |

**Every `Δ` is measured against this model**, so a positive value means a row scores higher than the
2.370B checkpoint on this page. Three rows carry the argument:

* **At equal parameters this model wins.** Against the Qwen3-derived target pruned to the identical
  2.370B architecture it is 0.92 points higher.
* **Head pruning buys 6.2% of parameters for 0.55 points.** The I+L-only sibling keeps all 32 query
  and 8 KV heads at 2.527B and scores 0.55 above this model, which is the measured cost of moving to
  Q24/KV6.
* **Against its own predecessor it gives up 2.04 points for 41% fewer parameters.** Yuanbao v1 4B is
  1.652B larger (4.022B vs 2.370B) and 2.04 points ahead.

Any Δ that crosses a parameter boundary has to be read with the Params column: a row above this model
is usually also larger. Only the two rows at 2.527B and 2.370B are like-for-like comparisons.

## Limitations

* One recovery run per target; no seed variability or significance estimate, so differences of a few
  tenths of a point are within run-to-run variation.
* The five-panel average is a summary, not a per-panel bound: the largest panel loss here is on
  MTEB-Code (−2.70 versus the source).
* Trained for ranking with a two-token `yes`/`no` readout. Not a chat model; `generate()` is not the
  intended path, which is why no `generation_config.json` is shipped.
* Latency was measured on the Qwen3 target of the same shape (1.49× median end-to-end speedup on
  100-candidate FiQA2018 queries at candidate batch 1, single accelerator, eager PyTorch), not on
  this checkpoint.
* No data or teacher checkpoint is released; see the repository below for the pipeline that produced
  this file.

## License

Released under the Tencent Yuanbao-Reranker license; see [LICENSE](LICENSE). The architecture and
tokenizer derive from Qwen3, Copyright 2025 Alibaba Group Holding Limited, licensed under Apache-2.0.

## Citation

```bibtex
@techreport{yuanbao_reranker_v15_2026,
  title={Yuanbao-Reranker v1.5: Joint Pruning of FFN Width, Attention Heads, and Layers},
  author={Cao, Jiahao and Ye, Dezhi and Xu, Hongyuan and Liu, Jie and Liang, Haijin and Shi, Haibo and Ma, Jin},
  institution={Yuanbao Search, Tencent Inc.},
  type={Technical Report},
  year={2026}
}
```

* This model: https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-2B
* Smaller sibling: https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-0.4B
* Code: https://github.com/Tencent/Tencent-Yuanbao-Reranker-v1.5
