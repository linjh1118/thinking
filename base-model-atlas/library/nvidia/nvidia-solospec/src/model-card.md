---
pipeline_tag: text-generation
base_model:
- Qwen/Qwen3.8-27B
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

<p align="center">
  <a href="#references"><img src="https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/resolve/main/assets/badge-paper.png" width="120" alt="Paper (forthcoming)"></a>
  <a href="https://github.com/NVlabs/SoloSpec"><img src="https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/resolve/main/assets/badge-github.png" width="159" alt="GitHub repository (member access)"></a>
  <a href="https://nvlabs.github.io/SoloSpec/"><img src="https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/resolve/main/assets/badge-project.png" width="157" alt="SoloSpec project page"></a>
</p>

## Overview

**SoloSpec turns a frozen language model into its own diffusion drafter.** In the first pass, a LoRA adapter lets the model predict several masked tokens in parallel using bidirectional attention. In the second pass, the model turns the adapter off and verifies the proposals from left to right using causal attention. It keeps the accepted prefix and supplies the next token, preserving the base model’s output distribution.

[![Animated two-pass decoding example. The drafter proposes “sat on the rug”. The verifier accepts “sat on the” and replaces “rug” with “mat”.](assets/solospec-decoding.gif)](https://nvlabs.github.io/SoloSpec/#demo)

[Step through the example on the project page](https://nvlabs.github.io/SoloSpec/#demo).

## Highlights

- **One base model, one cache.** The two passes share Qwen3.8-27B’s weights and KV cache. The rank-512 adapter adds 369 million trainable parameters on the output projections of the attention and Gated DeltaNet layers.
- **9.08 tokens per verifier call.** With the released adapter and an FP8 target on one GB200, the packaged SGLang implementation reproduced all 3,709 tokens from the research implementation across 12 coding prompts. [Validation details](#validation-of-the-downloadable-adapter)
- **3.07× decode speedup in the paper.** A separate rank-128 adapter with a learned LiteTree head achieved this geometric mean over autoregressive decoding on RTX PRO 6000 with an NVFP4 target at batch size one. [Benchmark settings](#benchmarks)

<p align="center"><img src="https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/resolve/main/assets/solospec-two-pass.png" alt="Two-pass SoloSpec diagram showing a bidirectional draft pass with LoRA enabled, a causal verification pass with LoRA disabled, and predictions carried into the next draft." width="385"></p>

*Figure 1 (left) from the SoloSpec paper. The dashed arrow carries the verifier’s top-k predictions into the next draft.*

## Checkpoint

This checkpoint is the two-pass LoRA adapter for Qwen3.8-27B. Load it with the matching base model.

| Download | Contents |
| --- | --- |
| `adapter_model.safetensors` | Rank-512 LoRA, 369,098,752 FP32 parameters |
| `adapter_config.json` | PEFT configuration for Qwen3.8-27B |
| Weight SHA-256 | `7cf4231963ec0f4c438dc3a2c387da6b66bfaad09ee53163a1378baa419786c5` |

[SGLang patch (ZIP)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec-SGLang.zip) · [SGLang setup and first request](https://nvlabs.github.io/SoloSpec/serving/sglang_qwen38/) · [NVIDIA Model Optimizer](https://github.com/NVIDIA/Model-Optimizer/tree/main/tools/launcher)

## Description:
The NVIDIA Qwen3.8-27B-SoloSpec model is the SoloSpec draft adapter for Qwen3.8-27B, a 27-billion-parameter language model whose 64 layers mix 16 attention layers and 48 Gated DeltaNet (GDN) layers. SoloSpec turns the target model into its own lossless speculative drafter with a LoRA (Low-Rank Adaptation) adapter: with the adapter enabled, Qwen3.8-27B drafts a block of tokens in one bidirectional forward pass; with it disabled, the same weights verify the block causally. SoloSpec needs no second model, no extra heads, and no additional KV (key-value) cache.

This model is ready for commercial or non-commercial use. <br>

## Third-Party Community Consideration:
The target model, Qwen3.8-27B, is not owned or developed by NVIDIA. It has been developed and built to a third-party's requirements; see link to Non-NVIDIA [Qwen3.8-27B Model Card](https://huggingface.co/Qwen/Qwen3.8-27B). This SoloSpec adapter was trained by NVIDIA for use with that target model.

### License/Terms of Use:
**GOVERNING TERMS:** Use of the model/checkpoints is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). **Additional Information:** [Apache License 2.0](https://huggingface.co/Qwen/Qwen3.8-27B/blob/main/LICENSE).

### Deployment Geography:
Global <br>

### Use Case:
Qwen3.8-27B is intended for text generation, reasoning, coding, and long-context workflows. This SoloSpec release is intended for SoloSpec-assisted serving of Qwen3.8-27B, where it speeds up decoding at small batch sizes without changing the target's outputs; it is not a standalone model. <br>

### Release Date:
December 2026 on [Hugging Face](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec).

## References
* *SoloSpec: Turning Any LLM into Its Own Diffusion Drafter*. Public paper link forthcoming.
* LoRA: Low-Rank Adaptation of Large Language Models: https://arxiv.org/abs/2106.09685
* SPEED-Bench: https://huggingface.co/datasets/nvidia/SPEED-Bench

## Model Architecture:
**Architecture Type:** Transformer <br>
**Network Architecture:** Other - LoRA adapter for Qwen3.8-27B, rank 512 and alpha 1,024, on the output projection (W_o) of the 16 attention layers and the output projection of the 48 GDN layers. The drafter is Qwen3.8-27B itself with this adapter enabled. <br>
**Total Parameters:** 369M (the LoRA factors); the target's own weights are not included <br>
**Active Parameters:** 369M adapter parameters on top of the target's weights in each draft forward pass; verification runs the unmodified target <br>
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
**Other Properties Related to Output:** Every drafted token is verified by the unmodified target with a lossless acceptance rule, so the output distribution is that of Qwen3.8-27B. <br>

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions. <br>

## Software Integration:
**Supported Runtime Engine(s):** <br>
* SGLang with the SoloSpec and FlashInfer patches, tested with the Qwen3.8-27B-FP8 target. <br>

**Supported Hardware Microarchitecture Compatibility:** <br>
* NVIDIA Blackwell <br>

**Preferred Operating System(s):** <br>
* Linux <br>

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s):
v1.0: Qwen3.8-27B-SoloSpec is the SoloSpec draft adapter for Qwen3.8-27B, step 50,000 of its training run, released in FP32 (32-bit floating point) as a PEFT (Parameter-Efficient Fine-Tuning) LoRA adapter. To integrate it into an AI system, serve Qwen3.8-27B with a runtime that supports SoloSpec and load this adapter as its drafter. <br>

## Training and Evaluation Datasets:

## Training Dataset:
**Link:** [Nemotron-Post-Training-Dataset-v2](https://huggingface.co/datasets/nvidia/Nemotron-Post-Training-Dataset-v2), [Nemotron-Cascade-2-SFT-Data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data), [Nemotron-Cascade-2-RL-data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data). Only prompts from the datasets were used; the responses were generated by the target model during training, and the original responses in the datasets were not used.  
**Data Modality:** Text  
**Text Training Data Size:** The total number of generated training tokens has not been reported.  
**Data Collection Method by dataset:** Hybrid: Automated, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Synthetic  
**Properties:** Text prompts, mostly in English, of up to 4,096 tokens, drawn from a pool of about 2.19 million: 5% each from the math, code, chat, and STEM prompts of Nemotron-Post-Training-Dataset-v2, 40% from Nemotron-Cascade-2 non-coding prompts (chat, math, science, and instruction following), and 40% from Nemotron-Cascade-2 coding and agent prompts (terminal-agent and conversational-agent tasks). Each prompt keeps the system and user turns before the first assistant turn; prompts were deduplicated, and SPEED-Bench prompts were excluded. Training ran online for 50,000 steps: at every step, the target model, with FP8 weights and thinking off, generated continuations of up to 4,096 tokens to its prompts, and the adapter learned to match the target's next-token distributions on them.

## Testing Dataset:
**Link:** [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench), [MT-Bench](https://huggingface.co/spaces/lmsys/mt-bench)  
**Data Collection Method by dataset:** Hybrid: Automated, Manually-Collected, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Manually-Labeled, Synthetic  
**Properties:** The SPEED-Bench qualitative split (880 text prompts in 11 task categories, mostly English), the 32k-token bucket of the SPEED-Bench throughput split (first 100 prompts of each of its three categories), and MT-Bench (80 English two-turn text questions in 8 categories) are used to measure acceptance length.

## Evaluation Dataset:
The model is evaluated on the [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench) and [MT-Bench](https://huggingface.co/spaces/lmsys/mt-bench) datasets for speculative decoding benchmarking.

**Data Collection Method by dataset:** Hybrid: Automated, Manually-Collected, Synthetic  
**Labeling Method by dataset:** Hybrid: Automated, Manually-Labeled, Synthetic  
**Properties:** All prompts are text and mostly in English. The SPEED-Bench qualitative split has 880 prompts in 11 task categories (such as coding, math, reasoning, and writing, plus a multilingual category covering 23 languages); the 32k-token bucket of its throughput split holds long inputs in three categories (low entropy, mixed, and high entropy); MT-Bench has 80 two-turn questions in 8 categories. Acceptance length over the target model's responses measures the quality of the draft model.

## Inference

The validated SGLang configuration uses one NVIDIA GB200 GPU, the FP8 base model and the rank-512 adapter in this repository. It builds and verifies a tree of token proposals. A learned LiteTree scoring head is a separate research artifact.

Download both models on a machine with sufficient storage.

```bash
hf download Qwen/Qwen3.8-27B-FP8 --revision 017b9c7af6b5689d5dd426a76e0bc077eb5ca20a --local-dir weights/target
hf download nvidia/Qwen3.8-27B-SoloSpec --revision 3bf490d9ffa3299740a0d436d933e90bf1565fd3 \
  --include adapter_config.json adapter_model.safetensors --local-dir weights/adapter
```

Apply the version-pinned patches and launch the server as described in the [SGLang serving guide](https://nvlabs.github.io/SoloSpec/serving/sglang_qwen38/). Once the server is ready, send a prompt.

```bash
curl --fail-with-body http://127.0.0.1:30000/generate \
  -H 'Content-Type: application/json' \
  -d '{"text":"The first three prime numbers are","sampling_params":{"temperature":0,"max_new_tokens":24}}'
```

### Validation of the downloadable adapter

On a 12-prompt coding subset, using one GB200, an FP8 target, temperature 1 and seed 1234, the patched launcher reproduced all 3,709 generated tokens from the original implementation. Mean accepted length was 9.08 tokens per verifier call. This checks the packaged patch against the research implementation on the same prompts. On December 11, two GB200 launches tested the pinned patches, one from the archived runtime and one from a fresh pull of the public ARM64 container image. Both servers returned HTTP 200 for two requests and produced identical 16-token completions across environments. The serving guide includes the tested image digest and launch commands.

### Benchmarks

The downloadable adapter is the two-pass, rank-512 checkpoint trained for 50,000 steps. The main research configuration uses a **different rank-128 adapter**: the original adapter was compressed, then trained further and paired with a learned LiteTree head. Neither the continued adapter nor its head is included in this download.

The December 4 draft reports the following geometric-mean **decode** speedups over autoregressive decoding of the same NVFP4 target, at batch size 1 and temperature 1. The baseline is tuned on each device and excludes prefill. RTX PRO 6000 and GB300 average Qual, 16K, 32K and 128K. DGX Spark averages 16K, 32K and 128K. These are measurements of the research configurations on each device. The rank-512 serving test above reports output parity.

| Research target | RTX PRO 6000 | GB300 | DGX Spark |
| --- | ---: | ---: | ---: |
| Qwen3.8-27B, NVFP4 | 3.07× | 2.45× | 3.32× |

![Per-workload decode speedup over autoregressive decoding for Qwen3.8-27B on RTX PRO 6000, from the December 4 paper draft](assets/speedup_rtx.png)

![Tokens committed per verifier call for the December 4 paper’s NVFP4 RTX PRO 6000 configuration](assets/accepted_length_rtx.png)

## Model Limitations:
The base model was trained on data that contains toxic language and societal biases originally crawled from the internet. Therefore, the model may amplify those biases and return toxic responses especially when prompted with toxic prompts. The model may generate answers that may be inaccurate, omit key information, or include irrelevant or redundant text producing socially unacceptable or undesirable text, even if the prompt itself does not include anything explicitly offensive.

This adapter was trained with Qwen3.8-27B's thinking mode off and on text prompts only; its acceptance length with thinking on or with image inputs has not been measured.

## Ethical Considerations
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.

For more detailed information on ethical considerations for this model, please see the [Model Card++ Explainability, Bias, Safety & Security, and Privacy Subcards](#explainability).

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).

SUBCARDS:

# **Explainability**

|Field:|Response:|
|:---:|:---:|
|**Intended Task/Domain:**| Speculative decoding for Qwen3.8-27B: faster text generation, reasoning, coding, summarization, and question answering. |
|**Model Type:** | Text-to-text transformer (a LoRA adapter for the target model) |
|**Intended Users:**| This model is intended for developers, researchers, and customers building/utilizing LLMs, while balancing accuracy and efficiency. |
|**Output:**| Text String(s) |
|**Describe how the model works:**| With the adapter enabled, the target model proposes a block of tokens in one bidirectional forward pass; the unmodified target then verifies the block and keeps the longest accepted prefix, so the output follows the target's distribution. |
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

The model does not generate or reverse-engineer personal data, and no personal data is known to have been used to create it: its training data consists of prompts from NVIDIA's public post-training datasets and responses generated by the target model. NVIDIA collected and used the training data in compliance with applicable data protection and privacy laws. The datasets were reviewed before release. For more information, see the [NVIDIA Privacy Policy](https://www.nvidia.com/en-us/about-nvidia/privacy-policy/).
