---
pipeline_tag: text-generation
base_model:
- nvidia/Qwen3.8-27B-NVFP4
base_model_relation: adapter
license: other
license_name: nvidia-open-model-agreement-license
library_name: peft
tags:
- nvidia
- Qwen3.8-27B
- SoloSpec
- speculative-decoding
- lora
---

# Qwen3.8-27B-SoloSpec

[Paper (PDF)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf) · [GitHub](https://github.com/NVlabs/SoloSpec) · [Project page](https://nvlabs.github.io/SoloSpec/)

## Overview

**SoloSpec turns a frozen language model into its own diffusion drafter.** In the first pass, a LoRA adapter lets the model predict several masked tokens in parallel using bidirectional attention. In the second pass, the model turns the adapter off and verifies the proposals from left to right using causal attention. It keeps the accepted prefix and supplies the next token, preserving the base model’s output distribution.

[![Animated two-pass decoding example. The drafter proposes “sat on the rug”. The verifier accepts “sat on the” and replaces “rug” with “mat”.](assets/solospec-decoding.gif)](https://nvlabs.github.io/SoloSpec/#demo)

[Step through the example on the project page](https://nvlabs.github.io/SoloSpec/#demo).

## Highlights

- A rank-128 LoRA adapter lets Qwen3.8-27B propose a block of tokens. A learned LiteTree head scores possible continuations using the target model’s token embeddings and the drafter’s hidden states.
- The same NVFP4 target verifies the selected branches. On 71 coding prompts at batch size one, the two-pass model generated 9.41 completed tokens per verifier round on an RTX PRO 6000 Blackwell Max-Q, pooled over two seeds.

<p align="center"><img src="assets/solospec-two-pass.png" alt="Two-pass SoloSpec diagram showing a bidirectional draft pass with LoRA enabled, a causal verification pass with LoRA disabled, and predictions carried into the next draft." width="385"></p>

*Figure 1 (left) from the SoloSpec paper. The dashed arrow carries the verifier’s top-k predictions into the next draft.*

## Checkpoint

The files below contain the matched rank-128 draft adapter and LiteTree head.

| File | Contents |
| --- | --- |
| `adapter_model.safetensors` | 92,274,688 FP32 parameters in 128 LoRA tensors |
| `adapter_config.json` | PEFT configuration, rank 128 and alpha 256 |
| `litetree/head.safetensors` | 8,279,929 FP32 parameters in 17 LiteTree tensors |
| `litetree/config.json` | Architecture configuration for the matched head |
| `manifest.json` | Base-model revision, weight hashes and embedding identity |

[Qwen3.8-27B NVFP4 target](https://huggingface.co/nvidia/Qwen3.8-27B-NVFP4/tree/482ca0f3832238542f8f5295dde86b5f22711d80) · [SoloSpec code](https://github.com/NVlabs/SoloSpec) · [NVIDIA Model Optimizer training PR](https://github.com/NVIDIA/Model-Optimizer/pull/3714/files#diff-9f4ff100367b4d39b5650b232928aeba09bdac014ec545fb5a51cf7e41250c39)

## Description:
Qwen3.8-27B mixes 16 attention layers and 48 Gated DeltaNet layers. The two-pass SoloSpec adapter applies LoRA to their output projections during drafting. LiteTree ranks candidate continuations before the frozen target verifies them. The target and drafter share the base weights and prefix cache.

## Third-Party Community Consideration:
The target model, Qwen3.8-27B, is not owned or developed by NVIDIA. It has been developed and built to a third-party's requirements; see link to Non-NVIDIA [Qwen3.8-27B Model Card](https://huggingface.co/Qwen/Qwen3.8-27B). This SoloSpec adapter was trained by NVIDIA for use with that target model.

### License/Terms of Use:
**GOVERNING TERMS:** Use of the model/checkpoints is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). **Additional Information:** [Apache License 2.0](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE).

### Deployment Geography:
Global <br>

### Use Case:
Qwen3.8-27B is intended for text generation, reasoning, coding, and long-context workflows. The adapter and LiteTree head support SoloSpec-assisted serving of the matching base model at small batch sizes. <br>

### Release Date:
December 12, 2026.

## References
* [*SoloSpec: Turning Any LLM into Its Own Diffusion Drafter* (PDF)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf)
* LoRA: Low-Rank Adaptation of Large Language Models: https://arxiv.org/abs/2106.09685
* SPEED-Bench: https://huggingface.co/datasets/nvidia/SPEED-Bench

## Model Architecture:
**Architecture Type:** Transformer <br>
**Network Architecture:** A PEFT LoRA adapter with rank 128 and alpha 256 on the attention and Gated DeltaNet output projections, paired with a LiteTree head of depth 31 and 20 candidates per position. <br>
**Total Parameters:** 100,554,617 across the adapter and head. <br>
**Active Parameters:** 92,274,688 adapter parameters in the draft pass and 8,279,929 LiteTree parameters for candidate scoring. The base model verifies the tree. <br>
**Vocabulary Size:** 248,320 (the target's) <br>

## Input:
**Input Type(s):** Text <br>
**Input Format(s):** String <br>
**Input Parameters:** One-Dimensional (1D) <br>
**Other Properties Related to Input:** Requests support `temperature`, `top_p`, and `top_k` parameters. The combined input and output context length is that of Qwen3.8-27B, up to 262,144 tokens. <br>

## Output:
**Output Type(s):** Text <br>
**Output Format:** String <br>
**Output Parameters:** One-Dimensional (1D) <br>
**Other Properties Related to Output:** With matched verification and sampling settings, the lossless acceptance rule preserves the distribution of the active target. The research serving configuration uses the NVFP4 target. <br>

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions. <br>

## Software Integration:
**Supported Runtime Engine(s):** <br>
* SGLang with the two-pass SoloSpec, LiteTree and NVFP4 serving implementation, tested with the pinned Qwen3.8-27B-NVFP4 target. <br>

**Supported Hardware Microarchitecture Compatibility:** <br>
* NVIDIA Blackwell <br>

**Preferred Operating System(s):** <br>
* Linux <br>

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s):
The two-pass adapter was compressed from rank 512 to rank 128, then trained for a further 120,000 steps. The final adapter is a weighted average of the LoRA factors in 17 checkpoints saved every 500 steps from 112,000 through 120,000. Its LiteTree head was trained on trees from that merged adapter. <br>

## Training and Evaluation Datasets:

## Training Dataset:
**Link:** [Nemotron-Post-Training-Dataset-v2](https://huggingface.co/datasets/nvidia/Nemotron-Post-Training-Dataset-v2), [Nemotron-Cascade-2-SFT-Data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data), [Nemotron-Cascade-2-RL-data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data). These links identify the named public data sources. The verifier generated the continuations used for online training.  
**Data Modality:** Text  
**Text Training Data Size:** The total number of generated training tokens has not been reported.  
**Data Collection Method by dataset:** Hybrid: Automated, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Synthetic  
**Properties:** The original model card reports 50,000 online training steps and a pool of about 2.19 million prompts for the two-pass rank-512 parent. After compression to rank 128, the continuation ran for 120,000 steps against a dequantized FP8 Qwen3.8-27B target. The target generated the training continuations during each rollout. [Parent checkpoint](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/blob/3bf490d9ffa3299740a0d436d933e90bf1565fd3/README.md)

The continuation sampled four Nemotron Post-Training Dataset v2 pools at 5% each (math, code, chat and STEM), a Cascade-2-labeled non-coding pool at 35%, a Cascade-2-labeled coding pool at 35%, and an additional tool-calling and agent pool at 10%. The upstream source of the additional pool is still being established. Within the coding pool, 13,712 of 1,010,074 rows have unconfirmed upstream provenance. The available records identify pool membership and do not establish which of those rows the continuation sampled.

LiteTree was trained separately using draft trees and verifier scores captured with the continued adapter on RTX in the NVFP4 research runtime. The PyTorch walkthrough continues LoRA training on BF16. The optimized SGLang recipe serves the matched pair on NVFP4. [Continue LoRA training](https://github.com/NVlabs/SoloSpec/blob/00587be20057173fef664dbca2a4c138f0c5285e/docs/TRAINING.md#continue-an-existing-lora) · [Capture trees and train the head](https://github.com/NVlabs/SoloSpec/blob/00587be20057173fef664dbca2a4c138f0c5285e/docs/LITETREE_TRAINING.md#capture-one-draft-tree)

## Testing Dataset:
**Link:** [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench), [MT-Bench](https://huggingface.co/spaces/lmsys/mt-bench)  
**Data Collection Method by dataset:** Hybrid: Automated, Manually-Collected, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Manually-Labeled, Synthetic  
**Properties:** The checkpoint-specific coding benchmark used 71 prompts from the coding category of SPEED-Bench Qual. The earlier rank-512 evaluation also used MT-Bench. [Rank-512 evaluation](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/blob/3bf490d9ffa3299740a0d436d933e90bf1565fd3/README.md)

## Evaluation Dataset:
The paper’s Qual, 16K and 32K workloads come from SPEED-Bench. Its 128K workload uses public agentic coding trajectories from DeepSWE 1.1 and Terminal-Bench 2.0. [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench) · [Paper and evaluation protocol](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf)

**Data Collection Method by dataset:** Hybrid: Automated, Manually-Collected, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Manually-Labeled, Synthetic  
**Properties:** SPEED-Bench Qual contains 880 text prompts across 11 categories. The 128K workload uses inputs of 131K–191K tokens. The paper reports accepted length per verification round and decode speedup over autoregressive generation.

## Inference

The [PyTorch Fibonacci demo](https://github.com/NVlabs/SoloSpec/blob/00587be20057173fef664dbca2a4c138f0c5285e/docs/PYTORCH.md#reproduce-the-fibonacci-demo) uses the BF16 Qwen3.8-27B base. The [SGLang serving guide](https://github.com/NVlabs/SoloSpec/blob/00587be20057173fef664dbca2a4c138f0c5285e/serving/sglang_qwen38/README.md#serve-with-litetree) uses the NVFP4 target. Both load the same rank-128 adapter and LiteTree head. The greedy BF16 Fibonacci recording matched the autoregressive output token for token through EOS. In a separate greedy NVFP4 research run, both outputs parsed to the same Python function and differed in whitespace. At temperature 1, verification samples from the active target distribution.

Download the [matched adapter and head](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/tree/2e1c77c5e46b2553cb15bafde6ea8a33852eb879) from the revision used by both guides. The `hf` command is included in the `huggingface_hub` Python package.

```bash
export SOLOSPEC_PAIR="$PWD/weights/adapter"
hf download nvidia/Qwen3.8-27B-SoloSpec \
  adapter_config.json adapter_model.safetensors litetree/config.json litetree/head.safetensors \
  --revision 2e1c77c5e46b2553cb15bafde6ea8a33852eb879 --local-dir "$SOLOSPEC_PAIR"
```

The PyTorch and SGLang loaders check the adapter and head fingerprints before inference. For the earlier rank-512 adapter, use its [original immutable revision](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/tree/3bf490d9ffa3299740a0d436d933e90bf1565fd3).

The PyTorch demo defaults to the [BF16 target revision used for the recording](https://huggingface.co/Qwen/Qwen3.8-27B/tree/1d4bf0f2ff6012fd82039f2fa52739d0dd7c60c0). SGLang uses the following pinned NVFP4 target.

```bash
hf download nvidia/Qwen3.8-27B-NVFP4 \
  --revision 482ca0f3832238542f8f5295dde86b5f22711d80 \
  --local-dir weights/target
```

Configure a LiteTree-capable SoloSpec runtime with the root LoRA directory, the head weights, and the adjacent head configuration. The measured two-pass configuration uses draft blocks of 32, 20 candidates per position, `tree_branch_k=8` and hedge weight 0.5. The portable SGLang provider reads the BF16 input-embedding table directly from the official NVFP4 target shards. Use the key `model.language_model.embed_tokens.weight` in the target’s safetensors index. Its shape is `[248320, 5120]`. The manifest specifies the SHA-256 of the raw tensor bytes.

To inspect the head without deserializing a Python object, open its two files with the following code.

```python
import json
import os
from pathlib import Path
from safetensors.torch import load_file

head_dir = Path(os.environ["SOLOSPEC_PAIR"]) / "litetree"
config = json.loads((head_dir / "config.json").read_text())
parameters = load_file(str(head_dir / "head.safetensors"), device="cpu")
print(config["K"], len(parameters))  # 20 candidates per position, 17 tensors
```

### Coding benchmark

The NVFP4 research runtime and the SGLang patch served the merged rank-128 adapter and its matched LiteTree head on 71 coding prompts. Each run used batch size one, temperature 1, top-k 20, top-p 0.95, a 1,024-token cap and thinking off. The request seed increased by one for each prompt. Decode tokens/s divides API completion tokens by time after the first returned content.

Tokens/round divides the API completion-token count, including emitted verifier bonus tokens, by measured verifier rounds. The research controller calculates accepted length from the server’s per-block token counts. EOS and the output limit can shorten the final block returned by the API. For RTX seed 1234, the server counted 29,795 tokens over 3,087 rounds (9.652), and the API returned 29,589 (9.59 per round). At seed 4321 the server counted 28,055 tokens over 3,019 rounds (9.293), and the API returned 27,890 (9.24 per round).

| GPU and runtime | First prompt seed | Generated tokens | Verifier rounds | Tokens/round | Decode tokens/s | End-to-end tokens/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| RTX PRO 6000 Blackwell Max-Q, research runtime | 1234 | 29,589 | 3,087 | 9.59 | 296.49 | — |
| RTX PRO 6000 Blackwell Max-Q, research runtime | 4321 | 27,890 | 3,019 | 9.24 | 283.76 | — |
| GB200, our reference run in the research runtime | 1234 | 28,005 | 2,735 | 10.24 | 546.78 | — |
| GB200, ordinary SGLang AR | 1234 | 27,133 | — | — | 168.29 | 155.65 |
| GB200, SGLang patch (first GPU) | 1234 | 28,005 | 2,735 | 10.24 | 541.88 | 403.55 |
| GB200, SGLang patch (second GPU) | 1234 | 28,005 | 2,735 | 10.24 | 540.00 | 402.51 |

On these 71 prompts, the two GB200 patch runs delivered 3.22× and 3.21× the decode throughput of ordinary SGLang AR with the same NVFP4 target. Both reached 2.59× end-to-end throughput, which includes time to first content. The AR and SoloSpec samplers received identical per-request seeds and produced different texts on all 71 prompts.

The two original RTX runs pooled give 290.17 decode tokens/s and 9.41 API completion tokens per round. Both SGLang patch runs matched all 71 completion texts from our GB200 reference run. The learned head supplied all 2,735 trees in each run.

A 256-token sampled request reproduced every ID across two GB200 server starts, including after intervening requests. All 366 verification rounds in that test used the learned head. An earlier 32-token example repeated on one running server and changed after a restart. Greedy output matched across those starts.

### Paper benchmarks

This table reproduces the paper’s two-pass NVFP4 research-runtime results with thinking off, batch size one and temperature 1, measured against tuned autoregressive decoding. The 71-prompt table above gives the measurements tied by weight hashes to the released adapter and head. The 3.07× RTX result is the geometric mean over Qual, 16K, 32K and 128K. The GB300 mean covers those same four workloads. DGX Spark covers 16K, 32K and 128K.

| Target | RTX PRO 6000 | GB300 | DGX Spark |
| --- | ---: | ---: | ---: |
| Paper two-pass Qwen3.8-27B, NVFP4 | 3.07× | 2.45× | 3.32× |

![Paper RTX PRO 6000 speedups for two-pass SoloSpec on Qual, 16K, 32K and 128K were 2.80×, 3.36×, 2.74× and 3.46×.](assets/speedup_rtx.png)

*RTX paper results. Each method is compared with the fastest autoregressive configuration for the same target weights and workload. The green bars show two-pass SoloSpec.*

![Paper RTX PRO 6000 accepted lengths for two-pass SoloSpec on Qual, 16K, 32K and 128K were 6.0, 7.5, 6.3 and 7.1 tokens per block.](assets/accepted_length_rtx.png)

*Accepted length in the same four RTX paper workloads, with thinking off.*

## Model Limitations:
The base model was trained on data that contains toxic language and societal biases originally crawled from the internet. Therefore, the model may amplify those biases and return toxic responses especially when prompted with toxic prompts. The model may generate answers that may be inaccurate, omit key information, or include irrelevant or redundant text producing socially unacceptable or undesirable text, even if the prompt itself does not include anything explicitly offensive.

The rank-128 continuation used text prompts with a mix of thinking-on and thinking-off rollouts. The checkpoint-specific measurements on this card used text with thinking off. The checkpoint used for the paper’s thinking-on GPQA and LiveCodeBench results remains unconfirmed. Acceptance on image inputs remains unmeasured.

## Ethical Considerations
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.

For more detailed information on ethical considerations for this model, please see the [Model Card++ Explainability, Bias, Safety & Security, and Privacy Subcards](#explainability).

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).

SUBCARDS:

# **Explainability**

|Field:|Response:|
|:---:|:---:|
|**Intended Task/Domain:**| Speculative decoding for Qwen3.8-27B: faster text generation, reasoning, coding, summarization, and question answering. |
|**Model Type:** | Text-to-text transformer with a LoRA adapter and LiteTree head for the target model. |
|**Intended Users:**| This model is intended for developers, researchers, and customers building/utilizing LLMs, while balancing accuracy and efficiency. |
|**Output:**| Text String(s) |
|**Describe how the model works:**| With the adapter enabled, the target proposes candidate tokens in a bidirectional pass. LiteTree scores the candidates. The target then verifies the selected continuations with the adapter disabled. |
|**Name the adversely impacted groups this has been tested to deliver comparable outcomes regardless of:** | Not Applicable |
|**Technical Limitations & Mitigation:**| The model was trained on data that contains toxic language and societal biases originally crawled from the internet. Therefore, the model may amplify those biases and return toxic responses especially when prompted with toxic prompts. Therefore, before deploying any applications of this model, developers should perform safety testing and tuning tailored to their specific applications of the model. |
|**Verified to have met prescribed quality standards?**| Yes |
|**Performance Metrics:**| Acceptance length, throughput, and speedup over autoregressive decoding |
|**Potential Known Risk:**| The model may generate answers that may be inaccurate, omit key information, or include irrelevant or redundant text producing socially unacceptable or undesirable text, even if the prompt itself does not include anything explicitly offensive. |
|**Licensing:**| **GOVERNING TERMS:** Use of the model/checkpoints is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). **Additional Information:** [Apache License 2.0](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE). |


# **Bias**

| Field                                                                                       | Response       |
| ------------------------------------------------------------------------------------------- | -------------- |
| **Participation considerations from adversely impacted groups in model design and testing** | None           |
| **Measures taken to mitigate against unwanted bias**                                        | None           |
| **Bias Metric**                                                                             | Not Applicable |


# **Safety & Security**

|Field:|Response:|
|:---:|:---:|
|**Model Application(s):**| Chat, Instruction Following, Chatbot Development, Code Generation, Reasoning |
|**Describe life critical application (if present):**| Not Applicable |
|**Use Case Restrictions:**| Abide by the **GOVERNING TERMS:** Use of the model/checkpoints is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). **Additional Information:** [Apache License 2.0](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE). |
|**Model and Dataset Restrictions:**| The Principle of least privilege (PoLP) is applied limiting access for dataset generation. Restrictions enforce dataset access during training, and dataset license constraints adhered to. Model checkpoints are made available on Hugging Face, and may become available on cloud providers' model catalog. |


# **Privacy**

The published rank-512 parent card describes the collection and privacy review of its training data. The rank-128 continuation used prompts from the pools described in the Training Dataset section and responses generated by the target model. The additional tool-calling and agent pool and part of the coding pool have unresolved upstream provenance. [Parent model card and privacy statement](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/blob/3bf490d9ffa3299740a0d436d933e90bf1565fd3/README.md#privacy) · [NVIDIA Privacy Policy](https://www.nvidia.com/en-us/about-nvidia/privacy-policy/).
