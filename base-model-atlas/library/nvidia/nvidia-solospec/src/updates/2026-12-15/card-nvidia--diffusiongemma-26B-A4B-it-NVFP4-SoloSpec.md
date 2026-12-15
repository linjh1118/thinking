---
pipeline_tag: text-generation
base_model: nvidia/diffusiongemma-26B-A4B-it-NVFP4
base_model_relation: adapter
license: apache-2.0
library_name: peft
tags:
- nvidia
- DiffusionGemma
- SoloSpec
- speculative-decoding
- lora
---

# DiffusionGemma-26B-A4B-it-NVFP4-SoloSpec

<div align="center" style="display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px; line-height: 1;">
  <a href="https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf" style="display: inline-flex; line-height: 1;"><img src="assets/badge-paper.svg" alt="Paper (PDF)" width="94" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://github.com/NVlabs/SoloSpec" style="display: inline-flex; line-height: 1;"><img src="assets/badge-github.svg" alt="GitHub repository" width="110" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://nvlabs.github.io/SoloSpec/" style="display: inline-flex; line-height: 1;"><img src="assets/badge-project.svg" alt="SoloSpec project page" width="155" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://huggingface.co/collections/nvidia/solospec" style="display: inline-flex; line-height: 1;"><img src="assets/badge-models.svg" alt="SoloSpec model collection" width="194" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
</div>

## Overview

**This adapter lets DiffusionGemma draft several tokens for its own autoregressive text decoder.** In the first pass, the adapter predicts masked tokens in parallel with bidirectional attention. In the second pass, the same decoder disables the adapter, verifies the proposals from left to right and corrects rejected tokens. This acceptance rule preserves the causal target’s sampling distribution at the same decoding settings. Google’s native block-diffusion decoder uses a different sampling procedure.

[![Illustration of two-pass decoding. The verifier accepts “sat on the” and replaces “rug” with “mat”.](assets/solospec-decoding.gif)](https://nvlabs.github.io/SoloSpec/#demo)

## Highlights

- With the released adapter, SGLang can verify a chain or build a tree from draft logits.
- The GB300 and DGX Spark results below come from the paper’s research runs with a learned tree scorer. [Paper benchmarks](#benchmarks)

<p align="center"><img src="assets/solospec-two-pass.png" alt="The draft pass enables LoRA and predicts masked tokens together. The verifier disables LoRA and checks the proposed tokens causally." width="385"></p>

*Figure 1, left, from the SoloSpec paper. The dashed arrow carries the verifier’s predictions into the following draft.*

## Checkpoint

| File | Contents |
| --- | --- |
| `adapter_model.safetensors` | Draft adapter weights |
| `adapter_config.json` | PEFT configuration for the adapter |
| `manifest.json` | Base revisions, decoder key mapping and runtime settings |
| `SHA256SUMS` | Checksums for the adapter and its configuration |

[Download the adapter](https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4-SoloSpec/tree/main) · [Download and serving guide](USAGE.md) · [NVIDIA NVFP4 target](https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4/tree/ec4ff3df205028f4e81c954c2227f9312b3ec2ea)

## Description

NVIDIA developed the adapter for the text decoder of Google DeepMind’s DiffusionGemma and supplies the compatible NVFP4 target separately. Google DeepMind documents the native multimodal interface in its model card. [NVIDIA target model card](https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4) · [Google DeepMind model card](https://huggingface.co/google/diffusiongemma-26B-A4B-it)

### License and terms of use

**Use of this adapter is governed by the Apache License, Version 2.0.** The separately downloaded target has its own terms. [Apache License 2.0](LICENSE) · [NVIDIA target terms](https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4/blob/ec4ff3df205028f4e81c954c2227f9312b3ec2ea/README.md) · [Google DeepMind licensing information](https://ai.google.dev/gemma/docs/gemma_4_license)

### Use case

Developers and researchers can use the adapter for low-latency text generation, including instruction following, code, reasoning and chat. It is available worldwide for commercial and non-commercial use.

### Release Date

December 12, 2026.

## References

[SoloSpec paper](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf) · [Google DeepMind DiffusionGemma](https://huggingface.co/google/diffusiongemma-26B-A4B-it) · [NVIDIA NVFP4 target](https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4)

## Model Architecture

DiffusionGemma uses a mixture-of-experts decoder with 25.2B total and 3.8B active parameters. The released adapter adds 367,656,960 parameters to the attention projections. In the reference implementation, the decoder drafts a block of 32 positions. The verifier checks them causally with LoRA disabled and supplies predictions for the next block. [BF16 decoder weights](https://huggingface.co/google/diffusiongemma-26B-A4B-it/tree/cd40195554d3cfcb56f34b9adfb66efc790ed5b6) · [Configuration and tokenizer](https://huggingface.co/google/gemma-4-26B-A4B-it/tree/4d7ae4984b7db7de8f8457170b3f1a419ee76d52)

## Input

The adapter accepts tokenized text. Use the target tokenizer and chat template. The foundation model supports up to 262,144 tokens and accepts images and video. The released adapter was evaluated on text.

## Output

Verified text tokens. The examples use the thinking-off chat template and the target’s stop conditions.

## Software Integration

SGLang serves the NVIDIA NVFP4 target with BF16 attention and KV cache on one GB200. The PyTorch reference runs the BF16 decoder on a GB300. [SGLang serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/diffusiongemma/README.md#sglang-on-gb200) · [PyTorch guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/diffusiongemma/README.md#pytorch)

## Model Version

Version 1.0.

## Training and Evaluation Datasets

### Training Dataset

Training used coding, math, STEM and conversational text prompts from Nemotron Post-Training Dataset v2 and the Nemotron Cascade 2 coding and non-coding pools. The frozen target generated continuations with thinking off. [Nemotron Post-Training Dataset v2](https://huggingface.co/datasets/nvidia/Nemotron-Post-Training-Dataset-v2) · [Cascade 2 SFT](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data) · [Cascade 2 RL](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data)

To train a new DiffusionGemma draft adapter, save continuations generated by the recipe’s prepared base and fit the adapter offline on that corpus. Load the trained adapter with the same recipe to measure acceptance length. [NVIDIA Model Optimizer PR #3712](https://github.com/NVIDIA/Model-Optimizer/pull/3712) (`9e1a962`) · [Offline training recipes](https://github.com/NVIDIA/Model-Optimizer/blob/9e1a96255b6184cb7a2184660968004cef275ba1/examples/speculative_decoding/doc/solospec.md#recipes) · [Measure acceptance length](https://github.com/NVIDIA/Model-Optimizer/blob/9e1a96255b6184cb7a2184660968004cef275ba1/examples/speculative_decoding/doc/solospec.md#measuring-acceptance-length) · [Standalone PyTorch training for Qwen3-8B](https://github.com/NVlabs/SoloSpec/blob/main/train/README.md)

### Testing Dataset

The release’s inference examples use short text prompts for code and arithmetic and a long-context histogram prompt. [Test prompts](https://github.com/NVlabs/SoloSpec/blob/main/serving/diffusiongemma/README.md#long-prompt-greedy-comparison)

### Evaluation Dataset

The paper used SPEED-Bench for the Qual, 16K and 32K workloads. The 128K workload used agentic coding trajectories from DeepSWE 1.1 and Terminal-Bench 2.0. The release documentation also identifies MT-Bench. [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench) · [MT-Bench](https://github.com/lm-sys/FastChat/tree/main/fastchat/llm_judge) · [Paper and evaluation protocol](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf)

## Inference

Run SGLang on a Linux arm64 GB200 host with Git, Docker and the NVIDIA Container Toolkit. The commands download the target, tokenizer and adapter, then serve the causal text decoder. [SGLang serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/diffusiongemma/README.md#sglang-on-gb200)

```bash
git clone https://github.com/NVlabs/SoloSpec.git
cd SoloSpec
git checkout --detach 054ba23889a14c2757ccd1f12d75d0833759fdb0
IMAGE=lmsysorg/sglang@sha256:ee63304703432429d55cf2e4579b70c5a334ed4cc49194fb5290c077fcbbd4a0
docker run --rm -i --name solospec-diffusiongemma --platform linux/arm64 --gpus device=0 \
  --shm-size=16g --mount "type=bind,source=$PWD,target=/work" --workdir /work \
  --entrypoint bash "$IMAGE" -se <<'SERVER'
hf download nvidia/diffusiongemma-26B-A4B-it-NVFP4 --revision ec4ff3df205028f4e81c954c2227f9312b3ec2ea \
  --local-dir weights/diffusiongemma-nvfp4
hf download google/gemma-4-26B-A4B-it config.json generation_config.json tokenizer.json tokenizer_config.json chat_template.jinja \
  --revision 4d7ae4984b7db7de8f8457170b3f1a419ee76d52 --local-dir weights/gemma4-config
hf download nvidia/diffusiongemma-26B-A4B-it-NVFP4-SoloSpec adapter_model.safetensors adapter_config.json \
  --revision 9d1e816531eeee4d280f39502976efd86e678574 --local-dir weights/diffusiongemma-adapter
bash serving/sglang_qwen38/setup.sh --diffusiongemma "$PWD/runtime-gemma"
exec python3 serving/diffusiongemma/launch_sglang.py \
  --model weights/diffusiongemma-nvfp4 --stock weights/gemma4-config \
  --adapter weights/diffusiongemma-adapter --runtime "$PWD/runtime-gemma" \
  --output "$PWD/run-gemma"
SERVER
```

Once the server is ready, send a chat request from a second terminal on the host. This example returns `4` in `choices[0].message.content`.

```bash
docker exec solospec-diffusiongemma curl -fsS http://127.0.0.1:30000/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{"model":"default","messages":[{"role":"user","content":"What is 2 + 2? Answer only with the digit."}],"temperature":0,"max_tokens":16,"chat_template_kwargs":{"enable_thinking":false}}'
```

The default launch verifies a chain. Add `--tree` to the launcher and use a fresh output directory to verify a tree built from draft logits. [PyTorch inference](https://github.com/NVlabs/SoloSpec/blob/main/serving/diffusiongemma/README.md#pytorch)

<a id="paper-benchmarks" name="paper-benchmarks"></a>

## Benchmarks

| Hardware (paper results) | Workloads in geometric mean | Decode speedup over tuned SGLang AR<br>Gemma-4-26B-A4B, batch 1, temperature 1, thinking off | [Decode gain from adding LiteTree](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=23) |
| --- | --- | ---: | ---: |
| [Single GB300](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=21) | Qual, 16K, 32K and 128K | 2.52× | +8.6% |
| [DGX Spark (GB10)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=22) | 16K, 32K and 128K | 1.86× | +2.3% |

![Two-pass SoloSpec and native DiffusionGemma decode speed relative to tuned autoregressive Gemma-4-26B-A4B on RTX PRO 6000 and GB300. On GB300 the SoloSpec geometric mean is 2.52× and the native decoder mean is 2.76×.](assets/paper-speedup.png)

![Tokens committed per SoloSpec verifier call on the same four workloads. The GB300 values for Qual, 16K, 32K and 128K are 6.9, 8.4, 6.8 and 9.4.](assets/paper-accepted-length.png)

[Download benchmark data](assets/paper-benchmarks.csv)

## Model Limitations

The target can generate inaccurate, biased or harmful text. Individual sampled completions can vary with the runtime and sampling settings. On one 1,088-token prompt, the NVFP4 SGLang chain and tree first differed from ordinary autoregressive decoding at the ninth greedy token. Moving previously generated tokens into prefill also changed the ordinary autoregressive result with this prompt. [Long-prompt comparison](https://github.com/NVlabs/SoloSpec/blob/main/serving/diffusiongemma/README.md#long-prompt-greedy-comparison)

## Ethical Considerations

NVIDIA evaluated this SoloSpec adapter on text. Google DeepMind documents the capabilities, training data and safety evaluations of the underlying multimodal DiffusionGemma model. [Google DeepMind model card](https://huggingface.co/google/diffusiongemma-26B-A4B-it)

Use images or video with that model only when you have the necessary rights.

[NVIDIA Privacy Policy](https://www.nvidia.com/en-us/about-nvidia/privacy-policy/) · [Report a model quality, risk or security concern](https://www.nvidia.com/en-us/support/submit-security-vulnerability/)
