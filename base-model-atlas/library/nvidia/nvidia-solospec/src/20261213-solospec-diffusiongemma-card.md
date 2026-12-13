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

[Paper (PDF)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf) · [GitHub](https://github.com/NVlabs/SoloSpec) · [Project page](https://nvlabs.github.io/SoloSpec/) · [SoloSpec models](https://huggingface.co/collections/nvidia/solospec-releases)

## Overview

**This adapter lets DiffusionGemma draft several tokens for its own autoregressive decoder.** In the first pass, a rank-512 LoRA adapter lets the frozen decoder predict a block of masked tokens with bidirectional attention. In the second pass, the same decoder turns off the adapter and verifies the proposals from left to right. Its acceptance and correction rule preserves the sampling distribution of the causal target at the same decoding settings. Google's native block-diffusion decoder uses a different sampling procedure.

[Run the released adapter](USAGE.md) · [Train a new adapter in PyTorch](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/serving/diffusiongemma/README.md#train-a-new-adapter-in-pytorch)

[![Illustration of two-pass decoding. The verifier accepts “sat on the” and replaces “rug” with “mat”.](assets/solospec-decoding.gif)](https://nvlabs.github.io/SoloSpec/#demo)

## Highlights

Two-pass SoloSpec decoding with a rank-512 LoRA adapter.

<p align="center"><img src="assets/solospec-two-pass.png" alt="The draft pass enables LoRA and predicts masked tokens together. The verifier disables LoRA and checks the proposed tokens causally." width="385"></p>

*Figure 1, left, from the SoloSpec paper. The dashed arrow carries the verifier's predictions into the following draft.*

## Checkpoint

| File | Contents |
| --- | --- |
| `adapter_model.safetensors` | 367,656,960 parameters in 230 FP32 tensors, 1,470,663,096 bytes |
| `adapter_config.json` | PEFT LoRA configuration with rank 512 and alpha 1,024 |
| `manifest.json` | File checksums, base revisions, decoder key mapping and BF16 chain settings |
| `SHA256SUMS` | Checksums for the adapter and its configuration |

Download the weights and configuration from their immutable Hub revision. Install the Hugging Face CLI with `python -m pip install -U huggingface_hub` if needed.

```sh
hf download nvidia/diffusiongemma-26B-A4B-it-NVFP4-SoloSpec \
  adapter_model.safetensors adapter_config.json \
  --revision ab18a69696f6a0a3f3a9e730a4be987872cc5db2 \
  --local-dir diffusiongemma-solospec
```

[Run the adapter](USAGE.md) · [NVIDIA NVFP4 target and tokenizer](https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4/tree/ec4ff3df205028f4e81c954c2227f9312b3ec2ea) · [Original Google DeepMind model](https://huggingface.co/google/diffusiongemma-26B-A4B-it)

## Architecture and integration

NVIDIA trained the adapter on the BF16 DiffusionGemma decoder weights loaded into a Gemma 4 causal text model. All 657 causal decoder tensors in the public Google DiffusionGemma checkpoint are byte-identical to the corresponding training-base tensors. Google's Gemma 4 checkpoint supplies the causal architecture configuration and tokenizer for the BF16 example. [DiffusionGemma BF16 weights](https://huggingface.co/google/diffusiongemma-26B-A4B-it/tree/cd40195554d3cfcb56f34b9adfb66efc790ed5b6) · [Gemma 4 configuration and tokenizer](https://huggingface.co/google/gemma-4-26B-A4B-it/tree/4d7ae4984b7db7de8f8457170b3f1a419ee76d52)

The underlying mixture-of-experts model has 25.2B total and 3.8B active parameters. Across its 30 attention layers, the adapter targets 30 query, 30 key, 25 value and 30 output projections. The five global-attention layers have no separate `v_proj`. The PyTorch loader maps `model.decoder.layers.*` to `model.language_model.layers.*` before attaching the PEFT factors to the 115 projections. The adapter reached step 30,000 at a learning rate of 0.00003. Its public tensors are FP32. NVFP4 describes the supplied NVIDIA target reference.

The BF16 PyTorch example starts a 32-position block with the verifier's pending token and fills the other 31 positions with `<mask>` (ID 4). In later rounds, top-eight predictions from the verifier supply weighted embeddings for uncommitted positions. The draft attends bidirectionally within the block. On sliding-attention layers, draft queries can read a prefix key 1,024 positions back and attend across the draft block. Causal verification uses the last 1,024 keys including the current token, with LoRA disabled. The example uses the thinking-off chat template and stops on EOS (ID 1) or turn-end (ID 106). On a GB300, all 96 greedy Fibonacci tokens matched autoregressive decoding in nine verifier calls. [Run the example](USAGE.md) · [Pinned PyTorch implementation](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/serving/diffusiongemma/README.md#pytorch)

The SGLang example runs the NVIDIA NVFP4 target on GB200. It serves a linear chain or a 32-node tree built from the adapter's draft logits. Both modes matched all 32 greedy coding-prompt tokens from an independent autoregressive server in three verifier rounds. Each reproduced its own sampled output at temperature 1. The paper's learned LiteTree scorer is a separate checkpoint. [Run SGLang on GB200](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/serving/diffusiongemma/README.md#sglang-on-gb200)

On GB200, the NVFP4 chain, tree and autoregressive server all returned `4` and turn-end token 106 on a 1,092-token arithmetic prompt at temperatures 0 and 1. On a 1,088-token histogram prompt, all three matched through eight greedy tokens. At token nine, autoregressive decoding chose “frequency” (7132) and both block verifiers chose “identical” (15779). Moving tokens from decode into prefill also changed the frozen autoregressive server’s output on this prompt. [Long-prompt comparison and reproduction command](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/serving/diffusiongemma/README.md#long-prompt-greedy-comparison)

## Input, output and intended use

The evaluated adapter takes tokenized text and produces verified text for instruction following, code, reasoning and chat. Use the target tokenizer, chat template and stop conditions. The underlying model supports a context window of up to 262,144 tokens. The SoloSpec measurements below use text input. The native foundation model also accepts images and video. The paper did not evaluate this adapter on those modalities.

This model is available globally for commercial and non-commercial use. NVIDIA developed the adapter. Google DeepMind developed the underlying DiffusionGemma model. The public release date for this adapter is December 12, 2026. [Upstream model card](https://huggingface.co/google/diffusiongemma-26B-A4B-it)

## Training and evaluation data

Training used prompts for code, math, STEM and conversation. The frozen target generated the continuations with thinking off. The sampling recipe assigned 5% each to four Nemotron Post-Training Dataset v2 categories, 40% to a Cascade-2 non-coding pool and 40% to a Cascade-2 coding pool. The recorded coding pool contained 1,010,074 prompts. Within it, 13,712 rows have unconfirmed upstream provenance. The recorded pool membership does not establish which individual rows training sampled. [Nemotron Post-Training Dataset v2](https://huggingface.co/datasets/nvidia/Nemotron-Post-Training-Dataset-v2) · [Nemotron Cascade 2 SFT data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data) · [Nemotron Cascade 2 RL data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data)

The benchmark below uses text from the SPEED-Bench qualitative and long-context workloads. The release documentation also identifies MT-Bench as an evaluation dataset. [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench) · [MT-Bench](https://github.com/lm-sys/FastChat/tree/main/fastchat/llm_judge)

## Benchmarks

The paper measured single-request decoding at temperature 1 with thinking off and hardware-specific target precision. Tables 4–6 give per-workload throughput relative to tuned autoregressive Gemma-4-26B-A4B. The GB300 and DGX Spark measurements paired the rank-512 adapter with a separate 4.7M-parameter learned LiteTree scorer. Table 8 measures the contribution of that scorer. [RTX and GB300, Tables 4–5](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=21) · [DGX Spark, Table 6](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=22) · [LiteTree ablation, Table 8](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=23)

| Hardware | Workloads in geometric mean | Decode speedup over Gemma-4-26B-A4B AR | Decode speed gain from adding LiteTree |
| --- | --- | ---: | ---: |
| Single GB300 | Qual, 16K, 32K and 128K | 2.52× | +8.6% |
| DGX Spark (GB10) | 16K, 32K and 128K | 1.86× | +2.3% |

![Two-pass SoloSpec and native DiffusionGemma decode speed relative to tuned autoregressive Gemma-4-26B-A4B on RTX PRO 6000 and GB300. On GB300 the SoloSpec geometric mean is 2.52× and the native decoder mean is 2.76×.](assets/paper-speedup.png)

*Decode speed in paper Tables 4 and 5. RTX PRO 6000 used a rank-128 adapter trained with a mix of thinking settings. GB300 paired the rank-512 adapter with a separately trained 4.7M-parameter LiteTree scorer. The public download contains the rank-512 adapter. Hatched bars show native diffusion, which samples a different distribution.*

![SoloSpec accepted tokens per verified block on the same four workloads. The GB300 values for Qual, 16K, 32K and 128K are 6.9, 8.4, 6.8 and 9.4.](assets/paper-accepted-length.png)

*The paper measured accepted tokens per verified SoloSpec block with the rank-128 RTX PRO 6000 configuration and the rank-512 GB300 configuration with its learned scorer. Native diffusion counts tokens per denoising pass. The CSV includes both metrics and adds the DGX Spark results.* [Download benchmark data](assets/paper-benchmarks.csv)

## License and terms of use

**Use of this adapter is governed by the Apache License, Version 2.0.** The upstream model card lists the terms for the separately downloaded target. [Apache License 2.0](LICENSE) · [NVIDIA target terms](https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4/blob/ec4ff3df205028f4e81c954c2227f9312b3ec2ea/README.md) · [Google DeepMind licensing information](https://ai.google.dev/gemma/docs/gemma_4_license)

## Limitations, safety and privacy

The verifier retains the base model's capabilities and limitations. It can return inaccurate, biased or harmful text. Acceptance length and throughput vary with the prompt, runtime, target precision and sampling settings. A different random seed or implementation can yield different individual samples. Evaluate the combined system on the intended application and population before deployment. The use of third-party image or video content with the upstream model requires the appropriate rights and permissions.

The adapter's training inputs were text prompts and model-generated continuations. The training sources and known limitations of their provenance are described above. NVIDIA did not report a separate bias or privacy evaluation of the adapter. [NVIDIA Privacy Policy](https://www.nvidia.com/en-us/about-nvidia/privacy-policy/) · [Report a model quality, risk or security concern](https://www.nvidia.com/en-us/support/submit-security-vulnerability/)
