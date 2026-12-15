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

<div align="center" style="display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px; line-height: 1;">
  <a href="https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf" style="display: inline-flex; line-height: 1;"><img src="assets/badge-paper.svg" alt="Paper (PDF)" width="94" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://github.com/NVlabs/SoloSpec" style="display: inline-flex; line-height: 1;"><img src="assets/badge-github.svg" alt="GitHub repository" width="110" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://nvlabs.github.io/SoloSpec/" style="display: inline-flex; line-height: 1;"><img src="assets/badge-project.svg" alt="SoloSpec project page" width="155" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://huggingface.co/collections/nvidia/solospec" style="display: inline-flex; line-height: 1;"><img src="assets/badge-models.svg" alt="SoloSpec model collection" width="194" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
</div>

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

The two-pass release includes a LoRA draft adapter and its matched LiteTree head.

| File | Contents |
| --- | --- |
| `adapter_model.safetensors` | Draft adapter weights |
| [adapter_config.json](adapter_config.json) | PEFT adapter configuration |
| `litetree/head.safetensors` | Learned tree scorer weights |
| [litetree/config.json](litetree/config.json) | Tree head configuration |
| [manifest.json](manifest.json) | Base-model revision and weight hashes |

[Qwen3.8-27B NVFP4 target](https://huggingface.co/nvidia/Qwen3.8-27B-NVFP4/tree/482ca0f3832238542f8f5295dde86b5f22711d80) · [SoloSpec code](https://github.com/NVlabs/SoloSpec)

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
**Other Properties Related to Input:** SGLang supports `temperature` and `top_p`. For sampled requests, use `min_p=0` and `top_k` from 1 to 64, or `top_k=-1` for the full vocabulary. The combined input and output context length is that of Qwen3.8-27B, up to 262,144 tokens. <br>

## Output

**Output Type(s):** Text <br>
**Output Format:** String <br>
**Output Parameters:** One-Dimensional (1D) <br>
**Other Properties Related to Output:** With matched verification and sampling settings, the lossless acceptance rule preserves the distribution of the active target. The research serving configuration uses the NVFP4 target. <br>

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions. <br>

## Software Integration

**Supported Runtime Engine(s):** <br>
* SGLang serves the two-pass pair with the NVFP4 target on GB200. [SGLang serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/sglang_qwen38/README.md#serve-qwen38-27b)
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
git checkout --detach 054ba23889a14c2757ccd1f12d75d0833759fdb0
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

### Two-pass results

The NVFP4 research runtime and the SGLang patch served the released two-pass adapter and its matched LiteTree head on 71 coding prompts. Each run used batch size one, temperature 1, top-k 20, top-p 0.95, a 1,024-token cap and thinking off. The request seed increased by one for each prompt. Decode tokens/s divides API completion tokens by time after the first returned content.

The ordinary SGLang AR baseline ran the same NVFP4 target on one GB200 with Triton decode attention, FlashInfer cuTeDSL FP4 GEMMs and batch-one decode CUDA graphs. Overlap scheduling and the radix cache were disabled. Against its 168.29 decode tokens/s and 155.65 end-to-end tokens/s, the two SGLang patch runs reached 3.22× and 3.21× decode throughput and 2.59× end-to-end throughput. Both servers received the same 71 request seeds. SoloSpec used those seeds, while ordinary AR used its server RNG. Their sampled texts differed on all 71 prompts.

Both SGLang patch runs matched all 71 completion texts from our GB200 reference run. The learned head supplied all 2,735 trees in each run.

A sampled request can produce different tokens after a server restart, even with the same seed. Greedy decoding produced identical token IDs across the two server starts we tested.

## Paper benchmarks

The paper measured two-pass decode throughput against SGLang AR on the same NVFP4 target and GPU, using the fastest AR settings measured for each workload. These research runs used batch size one, temperature 1 and thinking off. Timing excludes prefill. The coding benchmark above measures the released adapter and head on 71 prompts. The 3.07× RTX result is the geometric mean over Qual, 16K, 32K and 128K. The GB300 mean covers those same four workloads. DGX Spark covers 16K, 32K and 128K.

| Target | RTX PRO 6000 | GB300 | DGX Spark |
| --- | ---: | ---: | ---: |
| Paper two-pass Qwen3.8-27B, NVFP4 | 3.07× | 2.45× | 3.32× |

![Paper RTX PRO 6000 speedups for two-pass SoloSpec on Qual, 16K, 32K and 128K were 2.80×, 3.36×, 2.74× and 3.46×.](assets/speedup_rtx.png)

*RTX paper results. Each method is compared with the fastest autoregressive configuration for the same target weights and workload. The green bars show two-pass SoloSpec.*

![Paper RTX PRO 6000 accepted lengths for two-pass SoloSpec on Qual, 16K, 32K and 128K were 6.0, 7.5, 6.3 and 7.1 tokens per block.](assets/accepted_length_rtx.png)

*Accepted length in the same four RTX paper workloads, with thinking off.*

## Model Limitations

The base model was trained on data that contains toxic language and societal biases originally crawled from the internet. Therefore, the model may amplify those biases and return toxic responses especially when prompted with toxic prompts. The model may generate answers that may be inaccurate, omit key information, or include irrelevant or redundant text producing socially unacceptable or undesirable text, even if the prompt itself does not include anything explicitly offensive.

Training included text prompts with thinking enabled and disabled. The two-pass coding measurements used text with thinking off. The paper’s two-pass GPQA and LiveCodeBench scores with thinking on may come from a different checkpoint. We did not measure acceptance on image inputs.

## Ethical Considerations

NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).
