---
pipeline_tag: text-generation
base_model: nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4
base_model_relation: adapter
license: openmdw-1.1
library_name: peft
tags:
- nvidia
- Nemotron-3.5-Lightning
- SoloSpec
- speculative-decoding
- lora
---

# NVIDIA Nemotron 3.5 Lightning 30B-A3B SoloSpec

<div align="center" style="display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 6px; line-height: 1;">
  <a href="https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf" style="display: inline-flex; line-height: 1;"><img src="assets/badge-paper.svg" alt="Paper (PDF)" width="94" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://github.com/NVlabs/SoloSpec" style="display: inline-flex; line-height: 1;"><img src="assets/badge-github.svg" alt="GitHub repository" width="110" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://nvlabs.github.io/SoloSpec/" style="display: inline-flex; line-height: 1;"><img src="assets/badge-project.svg" alt="SoloSpec project page" width="155" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
  <a href="https://huggingface.co/collections/nvidia/solospec" style="display: inline-flex; line-height: 1;"><img src="assets/badge-models.svg" alt="SoloSpec model collection" width="194" height="21" style="display: inline-block; vertical-align: middle; margin: 0;"></a>
</div>

## Overview

**This adapter lets Nemotron 3.5 Lightning draft several text tokens and verify them with the same frozen model.** On the draft pass, LoRA modifies the attention and Mamba projections so masked positions can propose tokens in parallel. LiteTree ranks the candidate continuations. On the verification pass, the target disables LoRA, checks the selected tokens causally and corrects the first rejected token. The acceptance rule preserves the target’s autoregressive sampling distribution at the same decoding settings.

[![Illustration of two-pass decoding. The verifier accepts “sat on the” and replaces “rug” with “mat”.](assets/solospec-decoding.gif)](https://nvlabs.github.io/SoloSpec/#demo)

## Highlights

- The draft pass shares routed experts. Its learned head selects candidates for the full model to verify.
- The release includes the matched draft adapter, LiteTree scorer and serving configuration.

<p align="center"><img src="assets/solospec-two-pass.png" alt="The draft pass enables LoRA and predicts masked tokens together. The verifier disables LoRA and checks the proposed tokens causally." width="385"></p>

*Figure 1, left, from the SoloSpec paper. The dashed arrow carries the verifier’s predictions into the following draft.*

## Checkpoint

| File | Contents |
| --- | --- |
| `adapter_model.safetensors` | Draft adapter weights |
| `adapter_config.json` | PEFT settings and compatible base revision |
| `tree_head/model.safetensors` | Matched LiteTree scorer weights |
| `solospec_config.json` | Draft, routing and tree settings for this pair |
| `manifest.json` and `SHA256SUMS` | File identities and checksums for the adapter, scorer and configurations |

[Download the matched adapter and head](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec/tree/main) · [Download and serving guide](USAGE.md) · [NVIDIA NVFP4 target and tokenizer](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/tree/cc84af2fe71647d87f4486c064f320e1e7535243)

## Description

NVIDIA developed this adapter for its NVFP4 Nemotron 3.5 Lightning target. The verifier uses the target’s original projections. Download the target and tokenizer separately. [Base model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/README.md)

### License and terms of use

**Use of the model is governed by the OpenMDW License Agreement, version 1.1.** NVIDIA distributes the compatible base model under the same license. [License text](LICENSE) · [OpenMDW 1.1](https://openmdw.ai/license/1-1/)

### Use case

Developers and researchers can serve the compatible model at small batch sizes for instruction following, reasoning, code generation, summarization and question answering. It is available worldwide for commercial and non-commercial use.

### Release Date

December 12, 2026.

## References

[SoloSpec paper](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf) · [NVIDIA Nemotron 3.5 Lightning target](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4) · [SoloSpec code](https://github.com/NVlabs/SoloSpec)

## Model Architecture

The target combines Mamba-2 state-space layers, attention and mixture-of-experts blocks. It has approximately 30B total and 3B active parameters per token. The released adapter has 292,651,008 parameters and its matched LiteTree scorer has 4,505,176. The scorer ranks continuations using draft hidden states and target token embeddings. The full target verifies the selected tree with LoRA disabled. [Release manifest](manifest.json) · [Serving configuration](solospec_config.json)

## Input

Tokenized text using the target model’s tokenizer and prompt template. [Target configuration](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/config.json)

## Output

Verified text tokens using the target’s generation settings and stop conditions.

## Software Integration

The vLLM example serves the NVFP4 target and matched LiteTree pair on one Linux arm64 GB200. The PyTorch reference expands the public target to BF16. [vLLM serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/vllm/nemotron-lightning/README.md#download-and-prepare) · [PyTorch guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/nemotron_lightning/README.md#run-the-released-pair)

## Model Version

Version 1.0.

## Training and Evaluation Datasets

### Training Dataset

Training used text prompts from the Nemotron Cascade 2 coding and non-coding pools and the math, code, STEM and chat categories of Nemotron Post-Training Dataset v2. The target generated greedy continuations with thinking off. LiteTree trained on recorded verifier decisions. [Nemotron Post-Training Dataset v2](https://huggingface.co/datasets/nvidia/Nemotron-Post-Training-Dataset-v2) · [Cascade 2 SFT](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-SFT-Data) · [Cascade 2 RL](https://huggingface.co/datasets/nvidia/Nemotron-Cascade-2-RL-data)

To train a new Nemotron 3.5 Lightning draft adapter, save continuations generated by the recipe’s prepared base and fit the adapter offline on that corpus. Load the trained adapter with the same recipe to measure acceptance length. [NVIDIA Model Optimizer PR #3712](https://github.com/NVIDIA/Model-Optimizer/pull/3712) (`9e1a962`) · [Offline training recipes](https://github.com/NVIDIA/Model-Optimizer/blob/9e1a96255b6184cb7a2184660968004cef275ba1/examples/speculative_decoding/doc/solospec.md#recipes) · [Measure acceptance length](https://github.com/NVIDIA/Model-Optimizer/blob/9e1a96255b6184cb7a2184660968004cef275ba1/examples/speculative_decoding/doc/solospec.md#measuring-acceptance-length) · [Standalone PyTorch training for Qwen3-8B](https://github.com/NVlabs/SoloSpec/blob/main/train/README.md)

### Testing Dataset

The released pair’s serving examples use individual text prompts for coding, generation and short question answering. [vLLM example prompts](https://github.com/NVlabs/SoloSpec/blob/main/serving/vllm/nemotron-lightning/README.md#make-a-request) · [PyTorch example prompt](https://github.com/NVlabs/SoloSpec/blob/main/serving/nemotron_lightning/README.md#run-the-released-pair)

### Evaluation Dataset

The paper used SPEED-Bench for the Qual, 16K and 32K workloads. The 128K workload used agentic coding trajectories from DeepSWE 1.1 and Terminal-Bench 2.0. [SPEED-Bench](https://huggingface.co/datasets/nvidia/SPEED-Bench) · [Paper and evaluation protocol](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf)

## Inference

Run vLLM on a Linux arm64 GB200 host with Git, Python 3, the Hugging Face CLI (`hf`), Docker and the NVIDIA Container Toolkit. Allow about 30 GB for the model inputs and prepared files, plus space for the container and caches. [vLLM serving guide](https://github.com/NVlabs/SoloSpec/blob/main/serving/vllm/nemotron-lightning/README.md#download-and-prepare)

```bash
git clone https://github.com/NVlabs/SoloSpec.git
cd SoloSpec
git checkout --detach 0c91261fa8c22c8a2a0e5e7adeee04ddece82ee1
DATA="$PWD/weights/lightning"
RECIPE="$PWD/serving/vllm/nemotron-lightning"
mkdir -p "$DATA"
hf download nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4 \
  --revision cc84af2fe71647d87f4486c064f320e1e7535243 --local-dir "$DATA/base"
hf download nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec \
  adapter_model.safetensors adapter_config.json tree_head/model.safetensors solospec_config.json \
  --revision f9c7def3ab037179d21803b6bc9315cfd827008f --local-dir "$DATA/hub"
python3 "$RECIPE/runtime.py" compose --cache "$DATA/source-cache" --output "$DATA/source"
IMAGE=vllm/vllm-openai@sha256:c8f186a295a1b32d7b7a7fd0ce5848961e9a3bcab4b1e47a2f840a66450920d6
docker run --rm -i --gpus device=0 --ipc=host --network host \
  -v "$DATA:/data" -v "$RECIPE:/recipe:ro" --entrypoint bash "$IMAGE" -se <<'SERVER'
python3 /recipe/runtime.py install --source /data/source --output /data/runtime
python3 /recipe/prepare.py --adapter /data/hub --output /data/adapter
export PYTHONPATH="/data/runtime${PYTHONPATH:+:$PYTHONPATH}"
export VLLM_USE_V2_MODEL_RUNNER=1
exec vllm serve /data/base --served-model-name lightning \
  --host 127.0.0.1 --port 8000 --max-num-seqs 1 --max-model-len 4096 \
  --no-enable-prefix-caching --kv-cache-dtype fp8 --mamba-backend flashinfer \
  --speculative-config '{"method":"solospec","num_speculative_tokens":7,"speculator_options":{"adapter_path":"/data/adapter"}}'
SERVER
```

Once the server is ready, send a text completion request from a second terminal.

```bash
curl -fsS http://127.0.0.1:8000/v1/completions \
  -H 'Content-Type: application/json' \
  -d '{"model":"lightning","prompt":"The first eight positive Fibonacci numbers are","max_tokens":28,"temperature":0}'
```

[Request and sampling examples](https://github.com/NVlabs/SoloSpec/blob/main/serving/vllm/nemotron-lightning/README.md#make-a-request)

## Paper benchmarks

These figures report the Lightning checkpoint used in the SoloSpec paper. The downloadable adapter and head use a different checkpoint.

![Decode speedup of the paper's two-pass SoloSpec and DSpark on RTX PRO 6000 and GB300. The SoloSpec geometric means are 1.31× and 1.88× over tuned Lightning autoregressive decoding.](assets/paper-speedup.png)

*The paper measures speculative decoding on the Qual, 16K, 32K and 128K workloads at batch size one and temperature 1.*

![Accepted tokens per verified block for SoloSpec and DSpark on the same hardware and workloads. At 128K, the paper's SoloSpec system produced 4.6 tokens per block on RTX PRO 6000 and 4.6 on GB300.](assets/paper-accepted-length.png)

*Accepted tokens per block for the paper checkpoint. The CSV includes the per-workload values from Tables 4–6 and the DGX Spark results.* [Download benchmark data](assets/paper-benchmarks.csv) · [RTX and GB300, Tables 4–5](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=21) · [DGX Spark, Table 6](https://nvlabs.github.io/SoloSpec/downloads/SoloSpec.pdf#page=22)

## Model Limitations

The target can generate inaccurate, biased or harmful text. In the vLLM example, repeating a sampled request on GB200 can produce different tokens even with the same seed. [Runtime and sampling settings](https://github.com/NVlabs/SoloSpec/blob/main/serving/vllm/nemotron-lightning/README.md#make-a-request)

## Ethical Considerations

These sections describe the Lightning draft adapter, its tree head and the available evaluations. The target subcards cover the separately downloaded base model. [Explainability](#explainability) · [Bias](#bias) · [Safety & security](#safety--security) · [Privacy](#privacy)

### Explainability

| Field | Response |
| --- | --- |
| Intended users and tasks | Developers and researchers serving Nemotron 3.5 Lightning for text generation, reasoning, coding, summarization and question answering. |
| Model and output | The draft adapter proposes text tokens and LiteTree ranks candidate continuations. The frozen target verifies them with LoRA disabled and emits text. |
| Performance metrics | Accepted tokens per verified block and decode throughput. The paper reports these for its own Lightning checkpoint. [Paper benchmarks](#paper-benchmarks) |
| Limitations | The target can produce inaccurate, incomplete, biased or harmful text. Acceptance length and throughput depend on the prompt, runtime, target precision and sampling settings. Sampled text can vary across requests even with a fixed seed. [Target explainability subcard](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/explainability.md) |

### Bias

| Field | Response |
| --- | --- |
| Participation in design and testing | NVIDIA’s Lightning SoloSpec disclosure reports no dedicated participation by adversely affected groups. |
| Mitigation and measurement | The disclosure lists no adapter-specific bias mitigation or bias metric. The released adapter and head have no published group-level bias evaluation. |
| Base-model evaluation | NVIDIA evaluated the target with the Bias Benchmark for QA (BBQ) on English-language inputs. [Target bias subcard](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/bias.md) |

### Safety & Security

| Field | Response |
| --- | --- |
| Applications | Chat, instruction following, code generation, reasoning and customer service. NVIDIA identifies no life-critical application for Lightning SoloSpec. |
| Deployment | Test the combined system against the safety requirements of the intended application. The instruction-tuned target can follow instructions from untrusted inputs. [Target safety subcard](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/safety.md) |
| Model and dataset restrictions | NVIDIA’s Lightning SoloSpec disclosure describes least-privilege access during data generation and restricted dataset access during training. Use of this checkpoint is governed by the [OpenMDW License Agreement, version 1.1](https://openmdw.ai/license/1-1/). |

### Privacy

NVIDIA reports reviewing the training datasets for the parent SoloSpec adapter before release. A separate privacy evaluation of the released adapter and head is not reported. The training section describes the text corpus and the verifier decisions used to fit the head. [Training data](#training-dataset) · [Parent adapter privacy statement](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec/blob/ee520b64f2e6023dd7f9bec8ae60921b34e99446/README.md#privacy) · [Lightning base model privacy subcard](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4/blob/cc84af2fe71647d87f4486c064f320e1e7535243/privacy.md) · [NVIDIA Privacy Policy](https://www.nvidia.com/en-us/about-nvidia/privacy-policy/)

[Report a model quality, risk or security concern](https://www.nvidia.com/en-us/support/submit-security-vulnerability/)
