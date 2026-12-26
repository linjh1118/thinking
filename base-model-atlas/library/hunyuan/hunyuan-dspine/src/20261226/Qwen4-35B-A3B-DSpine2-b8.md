---
license: apache-2.0
base_model:
  - Qwen/Qwen4-35B-A3B
pipeline_tag: text-generation
inference: false
tags:
  - dspine
  - dspine2
  - speculative-decoding
  - draft-model
  - sglang
  - qwen4
---

<p align="center">
  <img src="assets/logo.svg" alt="DSpine" width="142" height="45">
</p>

<h2 align="center">DSpine2 for Qwen4-35B-A3B</h2>

<p align="center">
  <a href="https://raw.githubusercontent.com/Tencent/DSpine/main/asset/dspine2.pdf"><img src="https://img.shields.io/badge/%F0%9F%93%84%20Technical%20Report-DSpine2-b31b1b.svg" alt="DSpine2 Technical Report"></a>
  <a href="https://dspine-project.github.io"><img src="https://img.shields.io/badge/Project-Page-blue" alt="Project Page"></a>
  <a href="https://github.com/Tencent/DSpine"><img src="https://img.shields.io/badge/GitHub-DSpine-black" alt="GitHub"></a>
  <a href="https://huggingface.co/collections/tencent/dspine"><img src="https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-Collection-yellow" alt="Hugging Face Collection"></a>
  <img src="https://img.shields.io/badge/License-Apache%202.0-green" alt="License: Apache 2.0">
</p>

<p align="center">
  <img src="assets/architecture.png" alt="DSpine2 Architecture" width="95%">
</p>

## Highlights

This repository contains the **DSpine2** parallel speculative draft model (`B = 7` draft tokens) for [Qwen/Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B).

- **Dual-Path Memory.** Reads the target model's sparse attention cache directly in place while advancing its recurrent GDN linear states across draft positions in parallel. This pairs distant context lookup with query-resolved state without allocating a separate draft KV cache.
- **Token Spine.** Passes sparse token expectations in the target's native embedding space before the upper feed-forward layers, allowing downstream draft positions to condition on earlier lexical choices within a single parallel pass.
- **Fused Readout.** Reuses the target's frozen token embeddings and LM head for parallel candidate shortlisting and lightweight one-hop predecessor refinement inside one static CUDA Graph.
- **Performance.**  DSpine2 reaches **4.74** mean accepted length across eight benchmarks, avoids the long-context drop of sliding-window drafters beyond 2K tokens, and delivers up to **3.15×** end-to-end decoding speedup in SGLang.
## Quick Start

Install the [DSpine](https://github.com/Tencent/DSpine) plugin on SGLang `1.0.0`:

```bash
git clone https://github.com/Tencent/DSpine.git
cd DSpine
python -m pip install -e .
```

Start the SGLang server:

```bash
sglang serve \
  --model-path Qwen/Qwen4-35B-A3B \
  --speculative-algorithm DSPINE2 \
  --speculative-draft-model-path tencent/Qwen4-35B-A3B-DSpine2 \
  --speculative-draft-model-quantization unquant \
  --speculative-num-draft-tokens 8 \
  --tp-size 1 \
  --mamba-radix-cache-strategy extra_buffer \
  --max-mamba-cache-size 160 \
  --mem-fraction-static 0.88 \
  --context-length 8192 \
  --max-total-tokens 32768 \
  --chunked-prefill-size 4096 \
  --disable-prefill-cuda-graph \
  --no-ple-offload-embedding \
  --max-running-requests 32 \
  --cuda-graph-max-bs-decode 32 \
  --trust-remote-code
```

## Results

### Long-Context & Agentic Acceptance (`SpecDiag`)

<p align="center">
  <img src="assets/specdiag.png" alt="SpecDiag Long-Horizon Diagnostics" width="95%">
</p>

Mean accepted length across 3,000 long-horizon trajectories in SGLang:

| Model | Code & SWE | Agent & Struct. | Math & STEM | RAG & Chat | Overall (Greedy) | Overall (Sampling) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Native MTP-617 | 2.76 | 2.74 | 2.55 | 2.54 | 2.67 | 2.60 |
| DFlash2-B | 3.65 | 3.38 | 3.17 | 2.84 | 3.05 | 2.93 |
| DFlash2-C (`B = 15`) | 3.91 | 3.55 | 3.29 | 2.89 | 3.15 | 3.02 |
| DMTP | 4.16 | 4.07 | 3.45 | 3.32 | 3.83 | 3.67 |
| **DSpine2** | **4.56** | **4.43** | **3.84** | **3.60** | **4.24** | **4.14** |

### Benchmark Acceptance Length

Mean accepted length across eight benchmarks (`B = 7` draft tokens). All drafters are trained on the same on-policy data with the same training budget:

| Model | GSM8K | MATH-500 | MBPP | HumanEval | MT-Bench | LongSpec | CodeSpan | LongSWE | Macro-8 (`T = 0 / 1`) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| DSpark | 3.97 | 4.35 | 3.63 | 3.84 | 2.26 | 2.66 | 2.84 | 3.28 | 3.35 / 3.15 |
| DFlash2 | 4.16 | 4.46 | 3.74 | 4.02 | 2.34 | 2.84 | 3.10 | 3.46 | 3.51 / 3.25 |
| DFly2 | 4.54 | 4.78 | 4.10 | 4.42 | 2.55 | 3.47 | 4.11 | 4.16 | 4.02 / 3.82 |
| **DSpine2** | **4.83** | **5.00** | **4.33** | **4.68** | **2.73** | **3.70** | **4.34** | **4.39** | **4.25 / 4.04** |

### Large-Scale Training Scaling

<p align="center">
  <img src="assets/scaling.png" alt="Large-Scale Training-Token Scaling on Qwen4-35B-A3B" width="95%">
</p>

### End-to-End Speedup in SGLang

<p align="center">
  <img src="assets/speedup_overview.png" alt="Multi-Backbone MAL and SGLang Serving Speedup" width="95%">
</p>

## Checkpoint

| Property | Value |
| --- | --- |
| Target Model | [Qwen/Qwen4-35B-A3B](https://huggingface.co/Qwen/Qwen4-35B-A3B) |
| Architecture | `Qwen4DSpine2DraftModel` (5 layers) |
| Draft Block Size | `B = 7` draft tokens (`--speculative-num-draft-tokens 8` in SGLang) |
| Shared Weights | Target token embeddings and LM head |
