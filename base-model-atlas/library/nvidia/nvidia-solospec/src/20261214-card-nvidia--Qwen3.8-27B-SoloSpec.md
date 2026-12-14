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

**SoloSpec turns a frozen language model into its own diffusion drafter.** In two-pass mode, a LoRA adapter lets the model draft several tokens in parallel with bidirectional attention. A second pass verifies them causally with the adapter off. In one-pass mode, the model verifies the current proposal and drafts the next in a single forward pass. Only the draft rows use the adapter. Both schedules commit tokens using the frozen target’s predictions.

[![Animated two-pass decoding example. The drafter proposes “sat on the rug”. The verifier accepts “sat on the” and replaces “rug” with “mat”.](assets/solospec-decoding.gif)](https://nvlabs.github.io/SoloSpec/#demo)

[Step through the example on the project page](https://nvlabs.github.io/SoloSpec/#demo).

## Highlights

- Each schedule comes with its own LoRA draft adapter and matched LiteTree head. The head scores possible continuations before the frozen target verifies the selected branches.
- On 71 coding prompts at batch size one, the two-pass model generated 9.41 completed tokens per verifier round on an RTX PRO 6000 Blackwell Max-Q, pooled over two seeds.

<p align="center"><img src="assets/solospec-schedules.png" alt="Two-pass SoloSpec drafts and verifies in sequence. One-pass SoloSpec verifies the current proposal and re-drafts the next block on separate rows of the same forward pass." width="760"></p>

*The paper’s left panel shows the verifier’s predictions feeding the next two-pass draft. Its middle panel shows one-pass drafting starting before the verifier has determined how many tokens to keep.* [Paper, Figure 1](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=1)

## Checkpoint

The two-pass checkpoint is the default at the repository root. The one-pass adapter, matched head and configurations are together in a subdirectory. [One-pass files](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/tree/f47cc6638fd677064678d5e48528802c78ce1617/one-pass)

| File | Two-pass (root) | One-pass (`one-pass/`) |
| --- | --- | --- |
| Draft adapter | `adapter_model.safetensors` | `adapter_model.safetensors` |
| Adapter settings | [adapter_config.json](adapter_config.json) | [adapter_config.json](one-pass/adapter_config.json) |
| LiteTree head | `litetree/head.safetensors` | `head.safetensors` |
| Head settings | [litetree/config.json](litetree/config.json) | [head_config.json](one-pass/head_config.json) |
| Target revision and weight hashes | [manifest.json](manifest.json) | [manifest.json](one-pass/manifest.json) |

To download just the one-pass checkpoint, run this command with the Hugging Face CLI.

```bash
hf download nvidia/Qwen3.8-27B-SoloSpec \
  one-pass/adapter_model.safetensors one-pass/adapter_config.json \
  one-pass/head.safetensors one-pass/head_config.json one-pass/manifest.json \
  --revision f47cc6638fd677064678d5e48528802c78ce1617 \
  --local-dir qwen38-solospec
```

[Qwen3.8-27B NVFP4 target](https://huggingface.co/nvidia/Qwen3.8-27B-NVFP4/tree/482ca0f3832238542f8f5295dde86b5f22711d80) · [SoloSpec code](https://github.com/NVlabs/SoloSpec)

## Description

Qwen3.8-27B mixes 16 attention layers and 48 Gated DeltaNet layers. The target and drafter share the base weights and prefix cache. In the one-pass schedule, the next draft can attend to the current proposal. The verifier’s causal rows determine which tokens to commit.

### Third-party model

The target model, Qwen3.8-27B, is not owned or developed by NVIDIA. It has been developed and built to a third-party's requirements; see link to Non-NVIDIA [Qwen3.8-27B Model Card](https://huggingface.co/Qwen/Qwen3.8-27B). NVIDIA trained the SoloSpec adapters for use with that target model.

### License and terms of use

**GOVERNING TERMS:** Use of the model/checkpoints is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). **Additional Information:** [Apache License 2.0](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE).

### Deployment geography

Global <br>

### Use case

Qwen3.8-27B is intended for text generation, reasoning, coding, and long-context workflows. The adapters and their matched LiteTree heads support serving the base model at small batch sizes. <br>

### Release date

The two-pass pair was released on December 12, 2026. The one-pass pair was released on December 13, 2026.

## References

* [*SoloSpec: Turning Any LLM into Its Own Diffusion Drafter* (PDF)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf)
* LoRA: Low-Rank Adaptation of Large Language Models: https://arxiv.org/abs/2106.09685
* SPEED-Bench: https://huggingface.co/datasets/nvidia/SPEED-Bench

## Model Architecture

**Architecture Type:** Transformer <br>
**Network Architecture:** Each schedule uses a LoRA draft adapter and its own learned tree head. <br>
**Vocabulary Size:** 248,320 (the target's) <br>

| Schedule | LoRA projections | Adapter parameters | Head parameters |
| --- | --- | ---: | ---: |
| Two-pass | Attention and Gated DeltaNet outputs | 92,274,688 | 8,279,929 |
| One-pass | Attention Q, K, V and O, plus Gated DeltaNet inputs and output | 403,775,488 | 4,283,769 |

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
* SGLang serves the two-pass pair with the NVFP4 target on GB200. [SGLang serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/sglang_qwen38/README.md#serve-qwen38-27b)
* SGLang also serves the one-pass pair with the NVFP4 target. [One-pass serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/sglang_qwen38_onepass/README.md)
* The two-pass PyTorch reference uses the BF16 target. [PyTorch inference guide](https://github.com/NVlabs/SoloSpec/blob/main/docs/PYTORCH.md#decode-a-prompt)

**Supported Hardware Microarchitecture Compatibility:** <br>
* NVIDIA Blackwell <br>

**Preferred Operating System(s):** <br>
* Linux <br>

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version

Version 1.0.

## Training and Evaluation Datasets

### Training Dataset

**Link:** Two-pass training used [Nemotron-Post-Training-Dataset-v2](https://huggingface.co/datasets/nvidia/Nemotron-Post-Training-Dataset-v2), [Nemotron-Cascade-2-SFT-Data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data), [Nemotron-Cascade-2-RL-data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data). The verifier generated the continuations for online training.  
**Data Modality:** Text  
**Text Training Data Size:** The total number of generated training tokens has not been reported.  
**Data Collection Method by dataset:** Hybrid: Automated, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Synthetic  
**Properties:** Prompts covered math, code, chat, STEM and tool use. The upstream sources of some code and tool-use prompts are undocumented.

The two-pass tree head learned from the verifier’s scores on draft continuations.

The one-pass training set contains one million examples. Qwen generated continuations from Nemotron-Cascade-2 prompts covering chat, science, math, instruction following, software engineering and tool use. [SFT data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data) · [RL data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data)

To train a new Qwen3.8-27B draft adapter, save continuations generated by the recipe’s prepared base and fit the adapter offline on that corpus. Load the trained adapter with the same recipe to measure acceptance length. [NVIDIA Model Optimizer PR #3712](https://github.com/NVIDIA/Model-Optimizer/pull/3712) (`9e1a962`) · [Offline training recipes](https://github.com/NVIDIA/Model-Optimizer/blob/9e1a96255b6184cb7a2184660968004cef275ba1/examples/speculative_decoding/doc/solospec.md#recipes) · [Measure acceptance length](https://github.com/NVIDIA/Model-Optimizer/blob/9e1a96255b6184cb7a2184660968004cef275ba1/examples/speculative_decoding/doc/solospec.md#measuring-acceptance-length) · [Standalone PyTorch training for Qwen3-8B](https://github.com/NVlabs/SoloSpec/blob/main/train/README.md)

### Testing Dataset

**Link:** [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench)  
**Data Collection Method by dataset:** Hybrid: Automated, Manually-Collected, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Manually-Labeled, Synthetic  
**Properties:** The two-pass checkpoint’s coding benchmark used 71 prompts from the coding category of SPEED-Bench Qual.

### Evaluation Dataset

The paper’s Qual, 16K and 32K workloads come from SPEED-Bench. Its 128K workload uses public agentic coding trajectories from DeepSWE 1.1 and Terminal-Bench 2.0. [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench) · [Paper and evaluation protocol](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf)

**Data Collection Method by dataset:** Hybrid: Automated, Manually-Collected, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Manually-Labeled, Synthetic  
**Properties:** The paper evaluated 713 single-turn SPEED-Bench Qual prompts across 11 categories. The 128K workload uses inputs of 131K–191K tokens. The paper reports accepted length per verification round and decode speedup over autoregressive generation.

## Inference

### Two-pass serving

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

### One-pass serving

Run this example on a Linux arm64 GB200 host with Docker and the NVIDIA Container Toolkit. It starts a fresh SGLang server with the one-pass adapter and head. When both filters are active, SGLang applies top-k and top-p jointly to the first output token, then renormalizes the top-k probabilities before applying top-p to subsequent verifier tokens. [One-pass serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/sglang_qwen38_onepass/README.md)

```bash
git init -q SoloSpec-onepass
cd SoloSpec-onepass
git fetch --depth 1 https://github.com/NVlabs/SoloSpec.git e81c63c9b5ff27a3a4f953034d65b43cbbfc9752
git checkout --detach FETCH_HEAD
IMAGE=lmsysorg/sglang@sha256:ee63304703432429d55cf2e4579b70c5a334ed4cc49194fb5290c077fcbbd4a0
docker run --rm --name solospec-qwen38-onepass --platform linux/arm64 --gpus device=0 \
  --shm-size=16g --mount "type=bind,source=$PWD,target=/work" --workdir /work "$IMAGE" \
  bash -c 'bash serving/sglang_qwen38/setup.sh --qwen-onepass serving/sglang_qwen38_onepass/runtime &&
    exec python3 serving/sglang_qwen38_onepass/launch.py --output /work/onepass-run'
```

Once the server is ready, send a prompt from a second terminal. The checker prints the completion and the number of packed forwards used.

```bash
docker exec solospec-qwen38-onepass python3 serving/sglang_qwen38_onepass/check_onepass.py \
  --stats /work/onepass-run/stats.jsonl
```

## Coding benchmark

### Two-pass results

The NVFP4 research runtime and the SGLang patch served the released two-pass adapter and its matched LiteTree head on 71 coding prompts. Each run used batch size one, temperature 1, top-k 20, top-p 0.95, a 1,024-token cap and thinking off. The request seed increased by one for each prompt. Decode tokens/s divides API completion tokens by time after the first returned content.

On these 71 prompts, the two GB200 patch runs delivered 3.22× and 3.21× the decode throughput of ordinary SGLang AR with the same NVFP4 target. Both reached 2.59× end-to-end throughput, which includes time to first content. The AR and SoloSpec samplers received identical per-request seeds and produced different texts on all 71 prompts.

Both SGLang patch runs matched all 71 completion texts from our GB200 reference run. The learned head supplied all 2,735 trees in each run.

A 256-token sampled request reproduced every ID across two GB200 server starts, including after intervening requests. All 366 verification rounds in that test used the learned head. An earlier 32-token example repeated on one running server and changed after a restart. Greedy output matched across those starts.

### One-pass results

On the same 71 coding prompts, the research runtime measured the one-pass pair on one GB300 at batch size one, with thinking off and a 4,096-token cap. Each tokens-per-pass figure divides total tokens by total verification passes across the 71 prompts.

| Greedy tokens/pass | Greedy decode tokens/s | Sampled tokens/pass, mean ± sample SD over four seeds |
| ---: | ---: | ---: |
| 6.834 | 1,016 | 5.872 ± 0.422 |

For sampled runs at temperature 1, the research runtime applied top-k 20 before top-p 0.95 at every step.

## Paper benchmarks

**The paper measured an earlier one-pass checkpoint on RTX PRO 6000 and GB300, and an older one on DGX Spark.** [Results for the released one-pass pair](#one-pass-results).

The paper compares both schedules with tuned autoregressive decoding of the same NVFP4 target on each workload. Runs used batch size one, temperature 1, top-k 20, top-p 0.95 and thinking off. Decode time excludes prefill. [Evaluation protocol and Tables 4–6](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=19)

| Schedule | RTX PRO 6000 | GB300 | DGX Spark |
| --- | ---: | ---: | ---: |
| Two-pass | 3.07× | 2.45× | 3.32× |
| One-pass | 3.15× | 3.51× | 3.65× |

*Geometric mean decode speedup over AR. RTX and GB300 average Qual, 16K, 32K and 128K. DGX Spark averages the three long-context workloads.*

![One-pass and two-pass paper speedups on RTX PRO 6000. One-pass leads on Qual, 16K and 32K. Two-pass leads at 128K.](assets/speedup-rtx-schedules.png)

*On RTX at 128K, two-pass reaches 3.46× and one-pass reaches 3.26×.* [Paper, Table 4](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=21)

![Paper accepted lengths on Qual, 16K, 32K and 128K. Two-pass commits 6.0, 7.5, 6.3 and 7.1 tokens per block. One-pass commits 3.9, 4.7, 3.9 and 5.1.](assets/accepted-length-rtx-schedules.png)

*One-pass accepts fewer tokens per block on all four RTX workloads. Combining verification with the next draft lowers the time per block.* [Paper, Table 4](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=21) · [Figure 6](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=9)

## Model Limitations

The base model was trained on data that contains toxic language and societal biases originally crawled from the internet. Therefore, the model may amplify those biases and return toxic responses especially when prompted with toxic prompts. The model may generate answers that may be inaccurate, omit key information, or include irrelevant or redundant text producing socially unacceptable or undesirable text, even if the prompt itself does not include anything explicitly offensive.

Training included text prompts with thinking enabled and disabled. The two-pass coding measurements used text with thinking off. The checkpoint used for the paper’s two-pass thinking-on GPQA and LiveCodeBench results remains unconfirmed. Acceptance on image inputs remains unmeasured.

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
|**Describe how the model works:**| In two-pass mode, the target drafts candidate tokens with its adapter enabled, then verifies the selected continuations with its adapter disabled. One-pass mode verifies the current proposal while drafting the next on separate rows. Each schedule uses its matched LiteTree head to score candidates. |
|**Name the adversely impacted groups this has been tested to deliver comparable outcomes regardless of:** | Not Applicable |
|**Technical Limitations & Mitigation:**| The model was trained on data that contains toxic language and societal biases originally crawled from the internet. Therefore, the model may amplify those biases and return toxic responses especially when prompted with toxic prompts. Therefore, before deploying any applications of this model, developers should perform safety testing and tuning tailored to their specific applications of the model. |
|**Verified to have met prescribed quality standards?**| Yes for the two-pass pair. The one-pass evaluation reports acceptance length and decode throughput on 71 coding prompts. [One-pass results](#one-pass-results) |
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
