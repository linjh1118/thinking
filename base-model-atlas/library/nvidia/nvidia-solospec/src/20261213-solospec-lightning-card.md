---
pipeline_tag: text-generation
base_model: nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4
base_model_relation: adapter
license: other
license_name: openmdw-1.1
license_link: https://openmdw.ai/license/1-1/
library_name: peft
tags:
- nvidia
- Nemotron-3.5-Lightning
- SoloSpec
- speculative-decoding
- lora
---

# NVIDIA Nemotron 3.5 Lightning 30B-A3B SoloSpec

[Paper (PDF)](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf) · [GitHub](https://github.com/NVlabs/SoloSpec) · [Project page](https://nvlabs.github.io/SoloSpec/) · [SoloSpec models](https://huggingface.co/collections/nvidia/solospec-releases)

## Overview

**This adapter lets Nemotron 3.5 Lightning draft several text tokens and verify them with the same frozen model.** On the draft pass, LoRA modifies the attention and Mamba projections so masked positions can propose tokens in parallel. On the verification pass, the target disables LoRA, checks the proposals causally and corrects the first rejected token. With the corresponding acceptance rule and decoding settings, the output follows the target's autoregressive sampling distribution.

[Serve with vLLM on GB200](https://github.com/NVlabs/SoloSpec/blob/fc6842d219f51e2ef7a1b4d3f200c72bcd12acd5/serving/vllm/nemotron-lightning/README.md#download-and-prepare) · [Run the pair in PyTorch](https://github.com/NVlabs/SoloSpec/blob/a2a984cc7785c0d9e67e6ecc8e5cf33b56dc5b3b/serving/nemotron_lightning/README.md#run-the-released-pair) · [Train a draft adapter](https://github.com/NVlabs/SoloSpec/blob/a2a984cc7785c0d9e67e6ecc8e5cf33b56dc5b3b/serving/nemotron_lightning/README.md#train-a-draft-adapter)

[![Illustration of two-pass decoding. The verifier accepts “sat on the” and replaces “rug” with “mat”.](assets/solospec-decoding.gif)](https://nvlabs.github.io/SoloSpec/#demo)

<p align="center"><img src="assets/solospec-two-pass.png" alt="The draft pass enables LoRA and predicts masked tokens together. The verifier disables LoRA and checks the proposals causally." width="385"></p>

*Figure 1, left, from the SoloSpec paper. The dashed arrow carries the verifier's predictions into the following draft.*

## Highlights

Two-pass SoloSpec decoding with a rank-512 LoRA adapter and a learned LiteTree head.

## Checkpoint

| File | Contents |
| --- | --- |
| `adapter_model.safetensors` | Rank-512 LoRA, 140 FP32 tensors and 292,651,008 parameters |
| `adapter_config.json` | PEFT settings and the compatible base-model revision |
| `tree_head/model.safetensors` | Matched LiteTree scorer, 19 FP32 tensors and 4,505,176 parameters |
| `solospec_config.json` | Draft, routing and tree settings for this adapter |
| `manifest.json` and `SHA256SUMS` | Checkpoint identity and SHA-256 for all four model and configuration files |

Use `hf download` from the Hugging Face CLI to fetch the matched release.

```bash
hf download nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec \
  adapter_model.safetensors adapter_config.json tree_head/model.safetensors \
  solospec_config.json manifest.json SHA256SUMS --revision litetree-v2 \
  --local-dir nemotron-lightning-solospec
```

[Download and serving guide](USAGE.md) · [NVIDIA NVFP4 target and tokenizer](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/tree/cc84af2fe71647d87f4486c064f320e1e7535243) · [Earlier adapter and head](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec/tree/a645ce8a10ec1381eca57e21640af289b31e68b2)

## Architecture and integration

The 52-layer target has approximately 30B parameters in total and 3B active per token. It combines Mamba-2 state-space layers, attention and mixture-of-experts blocks. The FP32 adapter stores LoRA factors for attention and Mamba projections. NVIDIA trained it on the BF16 dequantization of the NVFP4 target. The verifier uses the frozen target projections. [Base model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/README.md)

The reference PyTorch loader reconstructs all 6,243 verifier tensors from the public target. All 6,197 BF16 tensors and 46 FP32 router tensors matched the training base byte for byte.

## Matched LiteTree head

The learned scorer uses draft hidden states and target token embeddings to rank continuations. The target verifies the selected tree. All 19 tensors in the safetensors export match the original learned scorer in shape, dtype and value. The manifest identifies the corresponding adapter and the merged draft projection weights used to train the scorer. [Release manifest](manifest.json) · [Serving configuration](solospec_config.json)

## Input, output and intended use

The evaluated interface accepts tokenized text and returns verified text. Use the target's tokenizer, prompt template and stop conditions. Nemotron supports text generation, instruction following, reasoning, code, summarization and question answering. The adapter is intended for developers and researchers serving the compatible model at small batch sizes. The public release date is December 12, 2026. The model is available globally for commercial and non-commercial use. [Target configuration](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/config.json)

## Training and evaluation data

The released adapter is the step-5,000 checkpoint. Its training corpus contained 209,859 thinking-off conversations with greedy continuations generated by the matching target. Prompts came from Cascade-2 coding and non-coding sources and the math, code, STEM and chat categories of Nemotron Post-Training Dataset v2. Of 91,788 coding examples, 2,400 have source labels whose upstream provenance remains unconfirmed. The learned tree scorer trained on recorded verifier decisions. [Nemotron Post-Training Dataset v2](https://huggingface.co/datasets/nvidia/Nemotron-Post-Training-Dataset-v2) · [Nemotron Cascade 2 SFT data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data) · [Nemotron Cascade 2 RL data](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data)

The paper reports results on SPEED-Bench qualitative and long-context workloads. Acceptance length counts tokens emitted per verified block. Decode throughput measures emitted tokens per second. [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench)

## Released checkpoint on GB200

On GB200, the released step-5,000 adapter and learned head accepted 24 of 28 draft tokens in four rounds on the 28-token Fibonacci prompt. All output IDs matched autoregressive decoding in both the greedy and the seeded sampled run. [Public vLLM validation](https://github.com/NVlabs/SoloSpec/blob/fc6842d219f51e2ef7a1b4d3f200c72bcd12acd5/serving/vllm/nemotron-lightning/README.md#validation-on-gb200)

On a 48-token train-station prompt, repeating the same sampled request sometimes changed the third token on a GB200 learned-tree server. The change also occurred on a primed worker with prefix caching disabled. [Fixed-seed checks and serving instructions](USAGE.md)

## Paper benchmarks

These figures show the step-70,000 Lightning adapter from the SoloSpec paper. RTX PRO 6000 used its rank-256 serving form. The downloadable checkpoint is identified separately in the release manifest.

![Decode speedup of the paper's two-pass SoloSpec and DSpark on RTX PRO 6000 and GB300. The SoloSpec geometric means are 1.31× and 1.88× over tuned Lightning autoregressive decoding.](assets/paper-speedup.png)

*Paper checkpoint, step 70,000. The RTX PRO 6000 run used rank 256. Speculative decoding on the Qual, 16K, 32K and 128K workloads at batch size one and temperature 1. The dashed line marks the tuned Nemotron Lightning autoregressive baseline.*

![Accepted tokens per verified block for SoloSpec and DSpark on the same hardware and workloads. At 128K, the paper's SoloSpec system produced 4.6 tokens per block on RTX PRO 6000 and 4.6 on GB300.](assets/paper-accepted-length.png)

*Accepted tokens per block for the paper’s step-70,000 checkpoint. The CSV includes the per-workload values from Tables 4–6 and the DGX Spark results.* [Download benchmark data](assets/paper-benchmarks.csv) · [RTX and GB300, Tables 4–5](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=21) · [DGX Spark, Table 6](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=22)

## License and terms of use

**Use of the model is governed by the OpenMDW License Agreement, version 1.1.** The compatible NVIDIA base model is distributed separately under the same license. [License text](LICENSE) · [OpenMDW 1.1](https://openmdw.ai/license/1-1/) · [NVIDIA base model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/README.md)

## Ethical considerations

Review the base model's capabilities and risks in the intended application. Developers should test the combined system on use-case-specific data. The model can generate inaccurate, biased or harmful text and omit information. Throughput and acceptance length depend on the prompt, sampling parameters, runtime and verifier precision. [Report a model quality, risk or security concern](https://www.nvidia.com/en-us/support/submit-security-vulnerability/)

### Explainability

The adapter proposes continuations and the frozen target supplies the final token probabilities. The paper reports acceptance length and throughput across the workloads above.

### Bias

The base model may reproduce societal biases and toxic language present in its training data. The model card reports no dedicated participation process for adversely impacted groups, separate bias mitigation or measured bias metric for the adapter.

### Safety and security

The intended application fields include chat, instruction following, code, reasoning and customer service. The model card identifies no life-critical application. Training and development used access restrictions. Evaluate the downstream system's handling of harmful or unreliable text.

### Privacy

The training section lists the recorded input sources and their known provenance limitations. [NVIDIA Privacy Policy](https://www.nvidia.com/en-us/about-nvidia/privacy-policy/)
