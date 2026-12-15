---
pipeline_tag: text-generation
base_model:
- nvidia/Qwen3.8-27B-NVFP4
base_model_relation: adapter
license: other
license_name: nvidia-open-model-agreement-license
license_link: https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/
library_name: peft
tags:
- nvidia
- Qwen3.8-27B
- SoloSpec
- speculative-decoding
- lora
---

# Qwen3.8-27B-SoloSpec

[Paper (PDF)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf) · [GitHub](https://github.com/NVlabs/SoloSpec) · [Project page](https://nvlabs.github.io/SoloSpec/) · [SoloSpec models](https://huggingface.co/collections/nvidia/solospec-releases)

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

Download the draft adapter and its matched LiteTree head together.

| File | Contents |
| --- | --- |
| `adapter_model.safetensors` | Draft adapter weights |
| `adapter_config.json` | PEFT adapter configuration |
| `litetree/head.safetensors` | Learned tree scorer weights |
| `litetree/config.json` | Architecture configuration for the matched head |
| `manifest.json` | Base-model revision, weight hashes and embedding identity |

[Qwen3.8-27B NVFP4 target](https://huggingface.co/nvidia/Qwen3.8-27B-NVFP4/tree/482ca0f3832238542f8f5295dde86b5f22711d80) · [SoloSpec code](https://github.com/NVlabs/SoloSpec) · [NVIDIA Model Optimizer training PR](https://github.com/NVIDIA/Model-Optimizer/pull/3714/files#diff-9f4ff100367b4d39b5650b232928aeba09bdac014ec545fb5a51cf7e41250c39)

## Description

Qwen3.8-27B mixes 16 attention layers and 48 Gated DeltaNet layers. The two-pass SoloSpec adapter applies LoRA to their output projections during drafting. LiteTree ranks candidate continuations before the frozen target verifies them. The target and drafter share the base weights and prefix cache.

### Third-party model

The target model, Qwen3.8-27B, is not owned or developed by NVIDIA. It has been developed and built to a third-party's requirements; see link to Non-NVIDIA [Qwen3.8-27B Model Card](https://huggingface.co/Qwen/Qwen3.8-27B). This SoloSpec adapter was trained by NVIDIA for use with that target model.

### License and terms of use

**GOVERNING TERMS:** Use of the model/checkpoints is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). **Additional Information:** [Apache License 2.0](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE).

### Deployment geography

Global <br>

### Use case

Qwen3.8-27B is intended for text generation, reasoning, coding, and long-context workflows. The adapter and LiteTree head support SoloSpec-assisted serving of the matching base model at small batch sizes. <br>

### Release date

December 12, 2026.

## References

* [*SoloSpec: Turning Any LLM into Its Own Diffusion Drafter* (PDF)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf)
* LoRA: Low-Rank Adaptation of Large Language Models: https://arxiv.org/abs/2106.09685
* SPEED-Bench: https://huggingface.co/datasets/nvidia/SPEED-Bench

## Model Architecture

**Architecture Type:** Transformer <br>
**Network Architecture:** LoRA on the attention and Gated DeltaNet output projections. A LiteTree head scores the draft candidates. <br>
**SoloSpec parameters:** 92,274,688 in the draft adapter and 8,279,929 in the tree head. <br>
**Vocabulary Size:** 248,320 (the target's) <br>

## Input

**Input Type(s):** Text <br>
**Input Format(s):** String <br>
**Input Parameters:** One-Dimensional (1D) <br>
**Other Properties Related to Input:** Requests support `temperature`, `top_p`, and `top_k` parameters. The combined input and output context length is that of Qwen3.8-27B, up to 262,144 tokens. <br>

## Output

**Output Type(s):** Text <br>
**Output Format:** String <br>
**Output Parameters:** One-Dimensional (1D) <br>
**Other Properties Related to Output:** With matched verification and sampling settings, the lossless acceptance rule preserves the distribution of the active target. The research serving configuration uses the NVFP4 target. <br>

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions. <br>

## Software Integration

**Supported Runtime Engine(s):** <br>
* SGLang serves the released pair with the NVFP4 target on GB200. [SGLang serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/sglang_qwen38/README.md#serve-qwen38-27b)
* The PyTorch reference uses the BF16 target. [PyTorch inference guide](https://github.com/NVlabs/SoloSpec/blob/main/docs/PYTORCH.md#decode-a-prompt)

**Supported Hardware Microarchitecture Compatibility:** <br>
* NVIDIA Blackwell <br>

**Preferred Operating System(s):** <br>
* Linux <br>

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version

Version 1.0.

## Training and Evaluation Datasets

### Training Dataset

**Link:** [Nemotron-Post-Training-Dataset-v2](https://huggingface.co/datasets/nvidia/Nemotron-Post-Training-Dataset-v2), [Nemotron-Cascade-2-SFT-Data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data), [Nemotron-Cascade-2-RL-data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data). These links identify the named public data sources. The verifier generated the continuations used for online training.  
**Data Modality:** Text  
**Text Training Data Size:** The total number of generated training tokens has not been reported.  
**Data Collection Method by dataset:** Hybrid: Automated, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Synthetic  
**Properties:** Prompts covered math, code, chat, STEM and tool use. The upstream sources of some code and tool-use prompts are undocumented.

The tree head learned from the verifier’s scores on draft continuations. [Continue LoRA training](https://github.com/NVlabs/SoloSpec/blob/main/docs/TRAINING.md#continue-an-existing-lora) · [Capture trees and train the head](https://github.com/NVlabs/SoloSpec/blob/main/docs/LITETREE_TRAINING.md#capture-one-draft-tree)

### Testing Dataset

**Link:** [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench)  
**Data Collection Method by dataset:** Hybrid: Automated, Manually-Collected, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Manually-Labeled, Synthetic  
**Properties:** The checkpoint-specific coding benchmark used 71 prompts from the coding category of SPEED-Bench Qual.

### Evaluation Dataset

The paper’s Qual, 16K and 32K workloads come from SPEED-Bench. Its 128K workload uses public agentic coding trajectories from DeepSWE 1.1 and Terminal-Bench 2.0. [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench) · [Paper and evaluation protocol](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf)

**Data Collection Method by dataset:** Hybrid: Automated, Manually-Collected, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Manually-Labeled, Synthetic  
**Properties:** SPEED-Bench Qual contains 880 text prompts across 11 categories. The 128K workload uses inputs of 131K–191K tokens. The paper reports accepted length per verification round and decode speedup over autoregressive generation.

## Inference

Run SGLang on a Linux arm64 GB200 host with Docker and the NVIDIA Container Toolkit. The launcher downloads the NVFP4 target and verifies the SoloSpec adapter and its matched head. [SGLang serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/sglang_qwen38/README.md#serve-qwen38-27b)

```bash
git clone https://github.com/NVlabs/SoloSpec.git
cd SoloSpec
git checkout --detach a3fa9b388289f1c1917f702e632ae778c226799d
IMAGE=lmsysorg/sglang@sha256:ee63304703432429d55cf2e4579b70c5a334ed4cc49194fb5290c077fcbbd4a0
docker run --rm --name solospec-qwen38 --platform linux/arm64 --gpus device=0 \
  --shm-size=16g --mount "type=bind,source=$PWD,target=/work" \
  --workdir /work/serving/sglang_qwen38 "$IMAGE" \
  bash -c 'bash setup.sh "$PWD/runtime" && exec python3 launch.py --runtime "$PWD/runtime" --output "$PWD/run"'
```

Once the server is ready, send a prompt from a second terminal. The generated completion is in the `text` field.

```bash
docker exec solospec-qwen38 curl -fsS http://127.0.0.1:30000/generate \
  -H 'Content-Type: application/json' \
  -d '{"text":"Complete the sequence: one, two, three,","sampling_params":{"temperature":0,"max_new_tokens":32}}'
```

## Coding benchmark

The NVFP4 research runtime and the SGLang patch served the released adapter and its matched LiteTree head on 71 coding prompts. Each run used batch size one, temperature 1, top-k 20, top-p 0.95, a 1,024-token cap and thinking off. The request seed increased by one for each prompt. Decode tokens/s divides API completion tokens by time after the first returned content.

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

## Paper benchmarks

This table reproduces the paper’s two-pass NVFP4 research-runtime results with thinking off, batch size one and temperature 1, measured against tuned autoregressive decoding. The 71-prompt table above gives the measurements tied by weight hashes to the released adapter and head. The 3.07× RTX result is the geometric mean over Qual, 16K, 32K and 128K. The GB300 mean covers those same four workloads. DGX Spark covers 16K, 32K and 128K.

| Target | RTX PRO 6000 | GB300 | DGX Spark |
| --- | ---: | ---: | ---: |
| Paper two-pass Qwen3.8-27B, NVFP4 | 3.07× | 2.45× | 3.32× |

![Paper RTX PRO 6000 speedups for two-pass SoloSpec on Qual, 16K, 32K and 128K were 2.80×, 3.36×, 2.74× and 3.46×.](assets/speedup_rtx.png)

*RTX paper results. Each method is compared with the fastest autoregressive configuration for the same target weights and workload. The green bars show two-pass SoloSpec.*

![Paper RTX PRO 6000 accepted lengths for two-pass SoloSpec on Qual, 16K, 32K and 128K were 6.0, 7.5, 6.3 and 7.1 tokens per block.](assets/accepted_length_rtx.png)

*Accepted length in the same four RTX paper workloads, with thinking off.*

## Model Limitations

The base model was trained on data that contains toxic language and societal biases originally crawled from the internet. Therefore, the model may amplify those biases and return toxic responses especially when prompted with toxic prompts. The model may generate answers that may be inaccurate, omit key information, or include irrelevant or redundant text producing socially unacceptable or undesirable text, even if the prompt itself does not include anything explicitly offensive.

Training included text prompts with thinking enabled and disabled. The checkpoint-specific measurements on this card used text with thinking off. The checkpoint used for the paper’s thinking-on GPQA and LiveCodeBench results remains unconfirmed. Acceptance on image inputs remains unmeasured.

## Ethical Considerations

NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.

For more detailed information on ethical considerations for this model, please see the [Model Card++ Explainability, Bias, Safety & Security, and Privacy Subcards](#explainability).

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).

### Explainability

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


### Bias

| Field                                                                                       | Response       |
| ------------------------------------------------------------------------------------------- | -------------- |
| **Participation considerations from adversely impacted groups in model design and testing** | None           |
| **Measures taken to mitigate against unwanted bias**                                        | None           |
| **Bias Metric**                                                                             | Not Applicable |


### Safety & Security

|Field:|Response:|
|:---:|:---:|
|**Model Application(s):**| Chat, Instruction Following, Chatbot Development, Code Generation, Reasoning |
|**Describe life critical application (if present):**| Not Applicable |
|**Use Case Restrictions:**| Abide by the **GOVERNING TERMS:** Use of the model/checkpoints is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). **Additional Information:** [Apache License 2.0](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE). |
|**Model and Dataset Restrictions:**| The Principle of least privilege (PoLP) is applied limiting access for dataset generation. Restrictions enforce dataset access during training, and dataset license constraints adhered to. Model checkpoints are made available on Hugging Face, and may become available on cloud providers' model catalog. |


### Privacy

[Parent model card and privacy statement](PRIVACY.md)
