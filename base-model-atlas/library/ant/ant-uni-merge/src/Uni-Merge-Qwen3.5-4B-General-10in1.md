---
license: other
base_model:
  - Qwen/Qwen3.5-4B
  - ccore/Qwen3.5-4B-3D-Coder
  - empero-ai/Qwen3.8-4B-Distill
  - h2oai/h2o-lightning-4b
  - TokenRhythm/NeoHorse-1-4B
  - occ-ai/OCC-4B
  - llamaindex/OCRia-1
  - lightonai/LightOnOCR-3-4B
  - numind/NuExtract3
  - tencent/WePocketModel1.0-4B
  - inclusionAI/ZoomGain-4B
base_model_relation: merge
library_name: transformers
pipeline_tag: image-text-to-text
language:
  - en
  - zh
tags:
  - merge
  - model-merging
  - uni-merge
  - unimerge
  - cads-flow
  - multimodal
  - qwen3_5
  - 4b
  - general-10in1
  - llm
  - mllm
  - vlm
  - ocr
  - document-parsing
  - gui
  - coding
  - math
  - reasoning
  - spatial-reasoning
---

# Uni-Merge-Qwen3.5-4B-General-10in1

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) · [9B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) · **4B** · [2B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) · [Domain-Mix 16-in-1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1)

**Uni-Merge-Qwen3.5-4B-General-10in1** merges **10 vetted open-source general-domain specialists (5 LLM + 5 MLLM)** built on [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) into a single `bfloat16` checkpoint using training-free **CADS-Flow**. It achieves **113.73%** Common-8 general retention (`+6.74 pp`), **95.47%** overall specialist absorption (**94.92%** LLM / **96.03%** MLLM), and **+10.56 pp** on 16K thinking reasoning over Base (`46.50` → **`57.06`**).

> **Covered Domains**: 3D Coding · Math & Reasoning · OCR & Document Parsing · Information Extraction · GUI · Spatial Reasoning

![Uni-Merge-Qwen3.5-4B-General-10in1 benchmark overview](assets/overview.png)

## Highlights

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 68.95 | **75.68** | **113.73%** (+6.74 pp) |
| LLM Specialist Absorption (4 owners) | — | — | **94.92%** |
| MLLM Specialist Absorption (4 owners) | — | — | **96.03%** |
| Overall Specialist Absorption (8 owners) | — | — | **95.47%** |
| 16K Thinking Reasoning (3-Bench Avg) | 46.50 | **57.06** | **+10.56 pp** |

- **General Retention (Common-8)**: Mean of `100 × Merged / Base` across 4 MLLM (`MMStar`, `MMMU`, `MMBench-EN`, `HallusionBench`) and 4 LLM (`IFEval`, `C-Eval`, `ARC-Challenge`, `BBH`) benchmarks.
- **Specialist Absorption (M/E)**: Mean of `100 × Merged / MaxPositiveExpert` across specialist benchmarks where at least one participating expert exceeds Base.
- **16K Thinking Reasoning**: Mean of `GPQA-Diamond` (198), `MATH-500` (500), and `LiveCodeBench` (175) under thinking mode (`enable_thinking=True`, `max_tokens=16,384`).

## UniMerge General-10in1 Family

| Model | Base | Method | Common-8 Ret. | LLM Abs. | MLLM Abs. | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Uni-Merge-Qwen3.5-9B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) | Qwen3.5-9B | CADS-Flow | **101.62%** | 108.81% | 98.64% | **102.71%** | 69.73% |
| **Uni-Merge-Qwen3.5-4B-General-10in1** *(this repo)* | Qwen3.5-4B | CADS-Flow | **113.73%** | 94.92% | 96.03% | **95.47%** | 57.06% |
| [Uni-Merge-Qwen3.5-2B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) | Qwen3.5-2B | CADS-Flow | **104.91%** | 94.76% | 90.64% | **93.39%** | 40.04% |

## Merged Experts (5 General LLM + 5 General MLLM)

All 10 participating specialists are fine-tuned from the same base checkpoint ([Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B)).

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
| [ccore/Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | Qwen3.5-4B | General | LLM | 3D Code & Reasoning | GSM8K, HumanEval+ |
| [empero-ai/Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | Qwen3.5-4B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [h2oai/h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | Qwen3.5-4B | General | LLM | Structured Output | Jev-Decisions |
| [TokenRhythm/NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | Qwen3.5-4B | General | LLM | Tool Use & Code | HumanEval+ |
| [occ-ai/OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | Qwen3.5-4B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [llamaindex/OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [lightonai/LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [numind/NuExtract3](https://huggingface.co/numind/NuExtract3) | Qwen3.5-4B | General | MLLM | Document Extraction | olmOCR-Bench, HR-Bench-4K |
| [tencent/WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | Qwen3.5-4B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro, olmOCR-Bench |
| [inclusionAI/ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | Qwen3.5-4B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |

## Evaluation Results

### 1. General Benchmarks (Common-8)

Per-benchmark comparison between Base, participating experts (`Expert Mean` and `Best Expert`), and the merged checkpoint.

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 65.87 | 63.20 | 68.67 | **68.07** | **103.34%** | 107.70% | 99.12% |
| MMMU | MLLM | 40.44 | 43.36 | 56.11 | **60.67** | **150.00%** | 139.92% | 108.12% |
| MMBench-EN | MLLM | 87.50 | 82.74 | 90.30 | **90.20** | **103.09%** | 109.01% | 99.89% |
| HallusionBench | MLLM | 66.14 | 63.61 | 72.45 | **74.03** | **111.92%** | 116.39% | 102.18% |
| IFEval | LLM | 82.26 | 75.70 | 81.52 | 76.89 | 93.48% | 101.57% | 94.33% |
| C-Eval | LLM | 69.69 | 70.47 | 75.04 | **74.52** | **106.93%** | 105.74% | 99.30% |
| ARC-Challenge | LLM | 90.78 | 90.87 | 93.09 | **93.69** | **103.20%** | 103.10% | 100.64% |
| BBH | LLM | 48.89 | 49.86 | 53.78 | **67.41** | **137.88%** | 135.19% | 125.34% |
| **MLLM-4 Average** | MLLM | 64.99 | 63.23 | 71.88 | **73.24** | **117.09%** | 118.25% | 102.33% |
| **LLM-4 Average** | LLM | 72.90 | 71.73 | 75.86 | **78.13** | **110.37%** | 111.40% | 104.90% |
| **Common-8 Average** | **All-8** | **68.95** | **67.48** | **73.87** | **75.68** | **113.73%** | **114.83%** | **103.61%** |

*Coverage note: 9/10 participating experts are evaluated locally on Common-8 (`NeoHorse-1-4B` lacks `MMStar`, giving 8/10 coverage on `MMStar`; `OCRia-1` is not yet evaluated on Common-8). Unmeasured cells appear as `—`.*

<details>
<summary>Per-expert Common-8 score matrix (10 experts × 8 benchmarks)</summary>

| Model | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-4B (Base)** | 65.87 | 40.44 | 87.50 | 66.14 | 82.26 | 69.69 | 90.78 | 48.89 | 100.00% |
| **Uni-Merge-Qwen3.5-4B-General-10in1 (Merged)** | **68.07** | **60.67** | **90.20** | **74.03** | **76.89** | **74.52** | **93.69** | **67.41** | **113.73%** |
| [Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | 65.20 | 51.67 | 88.30 | 70.98 | 74.49 | 69.54 | 90.87 | 49.78 | 103.40% |
| [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 68.67 | 53.78 | 88.70 | 68.45 | 71.35 | 71.55 | 91.38 | 51.85 | 104.78% |
| [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | 59.33 | 52.67 | 65.00 | 69.72 | 79.11 | 75.04 | 88.99 | 48.59 | 100.16% |
| [NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | — | 30.22 | 81.90 | 69.61 | 78.19 | 66.20 | 91.04 | 48.30 | — |
| [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 62.53 | 33.22 | 83.70 | 63.62 | 80.04 | 68.20 | 90.19 | 48.74 | 95.39% |
| [OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | — | — | — | — | — | — | — | — | — |
| [LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | 59.20 | 39.56 | 84.70 | 50.37 | 68.39 | 69.02 | 90.53 | 47.85 | 92.55% |
| [NuExtract3](https://huggingface.co/numind/NuExtract3) | 60.93 | 51.89 | 78.40 | 45.95 | 73.94 | 71.10 | 91.38 | 49.33 | 96.67% |
| [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 62.80 | 56.11 | 90.30 | 72.45 | 74.31 | 74.07 | 93.09 | 53.78 | 107.00% |
| [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 66.93 | 21.11 | 83.70 | 61.30 | 81.52 | 69.54 | 90.36 | 50.52 | 92.99% |

</details>

### 2. LLM Specialist Absorption (Per-Benchmark Breakdown)

Each row compares the merged model against the strongest participating LLM specialist on that benchmark (`M / E`).

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 75.36 | 92.42 | **94.24** | +18.88 pp | **101.97%** |
| HumanEval+ | [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 77.44 | 78.66 | 68.29 | -9.15 pp | 86.82% |
| MMLU | [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 56.98 | 83.51 | **80.35** | +23.37 pp | 96.22% |
| Jev-Decisions | [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | 56.00 | 74.80 | **70.80** | +14.80 pp | 94.65% |
| **LLM Absorption (Positive Owners Mean)** | **4 benchmarks** | — | — | — | — | **94.92%** |
| LiveCodeBench (16K) † | [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 28.00 | 22.86 | 33.71 | +5.71 pp | 147.50% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer average.

### 3. MLLM Specialist Absorption (Per-Benchmark Breakdown)

Each row compares the merged model against the strongest participating MLLM specialist on that benchmark (`M / E`).

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| olmOCR-Bench | [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 44.51 | 54.85 | **48.87** | +4.36 pp | 89.09% |
| HR-Bench-4K | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 72.62 | 76.62 | **74.25** | +1.62 pp | 96.90% |
| ZoomBench | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 46.56 | 52.96 | **52.96** | +6.40 pp | 100.00% |
| vstar | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 79.58 | 83.25 | **81.68** | +2.09 pp | 98.11% |
| **MLLM Absorption (Positive Owners Mean)** | **4 benchmarks** | — | — | — | — | **96.03%** |
| ScreenSpot-Pro † | [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 35.42 | 16.82 | 33.40 | -2.02 pp | 198.55% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer average.

### 4. Full Per-Expert Specialist Breakdown (All 10 Experts)

| Expert | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | LLM | 3D Code & Reasoning | GSM8K | 75.36 | 88.10 | **94.24** | 106.97% | **106.97%** |
|  |  |  | HumanEval+ † | 77.44 | 59.15 | 68.29 | 115.46% |  |
| [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | LLM | Math & Reasoning | GSM8K | 75.36 | 92.42 | **94.24** | 101.97% | **99.09%** |
|  |  |  | MMLU | 56.98 | 83.51 | **80.35** | 96.22% |  |
| [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | LLM | Structured Output | Jev-Decisions | 56.00 | 74.80 | **70.80** | 94.65% | **94.65%** |
| [NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | LLM | Tool Use & Code | HumanEval+ | 77.44 | 77.44 | 68.29 | 88.19% | **88.19%** |
| [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | LLM | Code | HumanEval+ | 77.44 | 78.66 | 68.29 | 86.82% | **86.82%** |
|  |  |  | LiveCodeBench (16K) † | 28.00 | 22.86 | **33.71** | 147.50% |  |
| [OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | MLLM | Document OCR | olmOCR-Bench | 44.51 | 47.57 | **48.87** | 102.73% | **102.73%** |
| [LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | MLLM | Document OCR | olmOCR-Bench | 44.51 | 50.09 | **48.87** | 97.56% | **97.56%** |
| [NuExtract3](https://huggingface.co/numind/NuExtract3) | MLLM | Document Extraction | olmOCR-Bench | 44.51 | 45.06 | **48.87** | 108.45% | **105.16%** |
|  |  |  | HR-Bench-4K | 72.62 | 72.88 | **74.25** | 101.88% |  |
| [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | MLLM | GUI Grounding & OCR | ScreenSpot-Pro † | 35.42 | 16.82 | 33.40 | 198.55% | **89.09%** |
|  |  |  | olmOCR-Bench | 44.51 | 54.85 | **48.87** | 89.09% |  |
| [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | MLLM | Spatial Reasoning | ZoomBench | 46.56 | 52.96 | **52.96** | 100.00% | **98.34%** |
|  |  |  | vstar | 79.58 | 83.25 | **81.68** | 98.11% |  |
|  |  |  | HR-Bench-4K | 72.62 | 76.62 | **74.25** | 96.90% |  |

† Single expert scored at or below Base on this benchmark under the unified evaluation harness; excluded from the per-expert positive-transfer average.

### 5. 16K Thinking Reasoning Benchmarks

Evaluated with `enable_thinking=True` and `max_tokens=16,384` against [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B).

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 61.11 | 57.07 | -4.04 pp |
| MATH-500 | 500 | 50.40 | **80.40** | **+30.00 pp** |
| LiveCodeBench | 175 | 28.00 | **33.71** | **+5.71 pp** |
| **3-Bench Average** | **873** | **46.50** | **57.06** | **+10.56 pp** |

## Merge Specifications

| Item | Value |
| :--- | :--- |
| Release series | General-10in1 (General-Domain Primary Release) |
| Base model | [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 10 (5 General LLM + 5 General MLLM) |
| Merge algorithm | CADS-Flow (training-free activation-calibrated merging) |
| Calibration budget | 192 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · 2 sharded `safetensors` files (9.32 GB, 738 tensors) |
| License | Other (Modified OpenRAIL-M from llamaindex/OCRia-1; see License section) |

## Quick Start

### Inference with `transformers`

```python
import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

model_id = "inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1"
processor = AutoProcessor.from_pretrained(model_id)
model = AutoModelForImageTextToText.from_pretrained(
    model_id, torch_dtype=torch.bfloat16, device_map="auto"
)

messages = [
    {"role": "user", "content": [{"type": "text", "text": "Solve x^2 - 5x + 6 = 0 and explain each step."}]}
]
inputs = processor.apply_chat_template(
    messages, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt"
).to(model.device)
output_ids = model.generate(**inputs, max_new_tokens=2048)  # Increase up to 16384 for long thinking-mode reasoning
print(processor.batch_decode(output_ids[:, inputs["input_ids"].shape[1]:], skip_special_tokens=True)[0])
```

### Serving with `vLLM`

```bash
vllm serve inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1 --dtype bfloat16 --max-model-len 20480
```

## Acknowledgements & License

This checkpoint is built on [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) and merges ten open-source community checkpoints listed above. We thank the Qwen team and all upstream model authors for making their weights openly available.

**Upstream License Notice (`license: other`)**: This checkpoint incorporates weights from upstream community models carrying non-standard terms, and downstream use must comply with all upstream licenses:

- [`llamaindex/OCRia-1`](https://huggingface.co/llamaindex/OCRia-1): `ocria-1-license` (Modified AI Pubs OpenRAIL-M; restricts non-research commercial use for organizations with > USD 2M prior-year revenue or > USD 2M total funding, and prohibits competing services, with use restrictions inherited by derivative weights).
- [`inclusionAI/ZoomGain-4B`](https://huggingface.co/inclusionAI/ZoomGain-4B): No explicit checkpoint license tag published upstream (derived from Apache-2.0 `Qwen/Qwen3.5-4B`).

All other participating specialists and the base checkpoint are licensed under Apache-2.0. For permissive releases without `OCRia-1` OpenRAIL-M restrictions, use the 9B or 2B checkpoints.
