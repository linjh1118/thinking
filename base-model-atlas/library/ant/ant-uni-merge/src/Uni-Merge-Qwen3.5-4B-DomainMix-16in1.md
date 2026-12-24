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
  - charcot-ai/crs-4b
  - McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1
  - maritaca-ai/S5-nano
  - adidukrembzuai/MedChain-R1-4B
  - YijiaFan/CaPtain-4B
  - tencent/WeMM-Ecom-4B
base_model_relation: merge
library_name: transformers
pipeline_tag: image-text-to-text
language:
  - en
  - zh
  - multilingual
tags:
  - merge
  - model-merging
  - uni-merge
  - unimerge
  - cads-flow
  - multimodal
  - qwen3_5
  - 4b
  - domain-mix-16in1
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
  - medical
  - healthcare
  - ecommerce
  - multilingual
---

# Uni-Merge-Qwen3.5-4B-DomainMix-16in1

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) · [9B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) · **4B** · [2B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) · [General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1)

**Uni-Merge-Qwen3.5-4B-DomainMix-16in1** merges **16 open-source specialists (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM)** built on [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) into a single `bfloat16` checkpoint using **CADS-Flow**. Across all four capability quadrants, it achieves **110.62%** Common-8 general retention (`+5.14 pp`), **98.35%** overall specialist absorption (**94.11%** LLM General · **106.71%** LLM Vertical · **94.77%** MLLM General · **105.66%** MLLM Vertical), and **+7.79 pp** on 16K thinking reasoning over Base (`46.50` → **`54.30`**).

> **Covered Domains**: 3D Coding · Math & Reasoning · OCR & Document Parsing · Information Extraction · GUI · Spatial Reasoning · Medical & Clinical (医疗) · E-Commerce (电商) · Multilingual

![Uni-Merge-Qwen3.5-4B-DomainMix-16in1 benchmark overview](assets/overview.png)

## Highlights

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 68.95 | **74.09** | **110.62%** (+5.14 pp) |
| LLM General Absorption (4 owners) | — | — | **94.11%** |
| LLM Vertical Absorption (2 owners) | — | — | **106.71%** |
| MLLM General Absorption (4 owners) | — | — | **94.77%** |
| MLLM Vertical Absorption (2 owners) | — | — | **105.66%** |
| Overall Specialist Absorption (12 owners) | — | — | **98.35%** |
| 16K Thinking Reasoning (3-Bench Avg) | 46.50 | **54.30** | **+7.79 pp** |

- **General Retention (Common-8)**: Mean of `100 × Merged / Base` across 4 MLLM (`MMStar`, `MMMU`, `MMBench-EN`, `HallusionBench`) and 4 LLM (`IFEval`, `C-Eval`, `ARC-Challenge`, `BBH`) benchmarks.
- **4-Quadrant Specialist Absorption (M/E)**: Reported separately for **LLM General**, **LLM Vertical**, **MLLM General**, and **MLLM Vertical** (`Chinese-EcomQA` is evaluated under MLLM Vertical) as the mean of `100 × Merged / MaxPositiveExpert` across benchmarks where at least one participating expert exceeds Base. Combined totals: **98.31%** LLM (6 owners) and **98.40%** MLLM (6 owners).
- **16K Thinking Reasoning**: Mean of `GPQA-Diamond` (198), `MATH-500` (500), and `LiveCodeBench` (175) under thinking mode (`enable_thinking=True`, `max_tokens=16,384`).

## UniMerge Domain-Mix 16-in-1 Family

| Model | Base | Method | Common-8 Ret. | LLM Gen | LLM Vert | MLLM Gen | MLLM Vert | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Uni-Merge-Qwen3.5-9B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) | Qwen3.5-9B | CalibFlow (λ_gen=1.0, 2-Pass) | **101.15%** | 99.73% | 100.19% | 98.76% | 98.92% | **99.33%** | 59.63% |
| **Uni-Merge-Qwen3.5-4B-DomainMix-16in1** *(this repo)* | Qwen3.5-4B | CADS-Flow | **110.62%** | 94.11% | 106.71% | 94.77% | 105.66% | **98.35%** | 54.30% |
| [Uni-Merge-Qwen3.5-2B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) | Qwen3.5-2B | ModuleFit | **105.48%** | 91.52% | 90.37% | 78.18% | 98.90% | **91.47%** | 30.91% |

## Merged Experts (5+5 General + 3+3 Vertical = 16 Specialists)

All 16 participating specialists are fine-tuned from the same base checkpoint ([Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B)).

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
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
| [charcot-ai/crs-4b](https://huggingface.co/charcot-ai/crs-4b) | Qwen3.5-4B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | Qwen3.5-4B | Vertical | LLM | African Languages | AfriMMLU |
| [maritaca-ai/S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | Qwen3.5-4B | Vertical | LLM | Portuguese & Academic | BLUEX |
| [adidukrembzuai/MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | Qwen3.5-4B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [YijiaFan/CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | Qwen3.5-4B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | Qwen3.5-4B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

## Evaluation Results

### 1. General Benchmarks (Common-8)

Per-benchmark comparison between Base, participating experts (`Expert Mean` and `Best Expert`), and the merged checkpoint.

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 65.87 | 63.26 | 68.67 | **68.07** | **103.34%** | 107.60% | 99.12% |
| MMMU | MLLM | 40.44 | 45.09 | 56.11 | **56.33** | **139.29%** | 124.93% | 100.40% |
| MMBench-EN | MLLM | 87.50 | 83.77 | 90.30 | **89.90** | **102.74%** | 107.32% | 99.56% |
| HallusionBench | MLLM | 66.14 | 65.19 | 72.45 | **74.34** | **112.40%** | 114.03% | 102.61% |
| IFEval | LLM | 82.26 | 71.98 | 81.52 | 75.23 | 91.46% | 104.51% | 92.29% |
| C-Eval | LLM | 69.69 | 69.96 | 75.04 | **73.25** | **105.12%** | 104.71% | 97.62% |
| ARC-Challenge | LLM | 90.78 | 90.65 | 93.09 | **92.75** | **102.16%** | 102.31% | 99.63% |
| BBH | LLM | 48.89 | 48.98 | 53.78 | **62.81** | **128.48%** | 128.26% | 116.80% |
| **MLLM-4 Average** | MLLM | 64.99 | 64.33 | 71.88 | **72.16** | **114.44%** | 113.47% | 100.42% |
| **LLM-4 Average** | LLM | 72.90 | 70.39 | 75.86 | **76.01** | **106.81%** | 109.95% | 101.58% |
| **Common-8 Average** | **All-8** | **68.95** | **67.36** | **73.87** | **74.09** | **110.62%** | **111.71%** | **101.00%** |

*Coverage note: 12/16 participating experts are evaluated locally on Common-8 (`NeoHorse-1-4B` lacks `MMStar`; `OCRia-1`, `AfriqueQwen3.5-4B-50Langs-Instruct-v1`, `S5-nano`, `WeMM-Ecom-4B` are not yet evaluated on Common-8). Unmeasured cells appear as `—`.*

<details>
<summary>Per-expert Common-8 score matrix (16 experts × 8 benchmarks)</summary>

| Model | Category | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-4B (Base)** | Base | 65.87 | 40.44 | 87.50 | 66.14 | 82.26 | 69.69 | 90.78 | 48.89 | 100.00% |
| **Uni-Merge-Qwen3.5-4B-DomainMix-16in1 (Merged)** | Merged | **68.07** | **56.33** | **89.90** | **74.34** | **75.23** | **73.25** | **92.75** | **62.81** | **110.62%** |
| [Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | General | 65.20 | 51.67 | 88.30 | 70.98 | 74.49 | 69.54 | 90.87 | 49.78 | 103.40% |
| [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | General | 68.67 | 53.78 | 88.70 | 68.45 | 71.35 | 71.55 | 91.38 | 51.85 | 104.78% |
| [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | General | 59.33 | 52.67 | 65.00 | 69.72 | 79.11 | 75.04 | 88.99 | 48.59 | 100.16% |
| [NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | General | — | 30.22 | 81.90 | 69.61 | 78.19 | 66.20 | 91.04 | 48.30 | 94.67% |
| [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | General | 62.53 | 33.22 | 83.70 | 63.62 | 80.04 | 68.20 | 90.19 | 48.74 | 95.39% |
| [OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | General | — | — | — | — | — | — | — | — | — |
| [LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | General | 59.20 | 39.56 | 84.70 | 50.37 | 68.39 | 69.02 | 90.53 | 47.85 | 92.55% |
| [NuExtract3](https://huggingface.co/numind/NuExtract3) | General | 60.93 | 51.89 | 78.40 | 45.95 | 73.94 | 71.10 | 91.38 | 49.33 | 96.67% |
| [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | General | 62.80 | 56.11 | 90.30 | 72.45 | 74.31 | 74.07 | 93.09 | 53.78 | 107.00% |
| [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | General | 66.93 | 21.11 | 83.70 | 61.30 | 81.52 | 69.54 | 90.36 | 50.52 | 92.99% |
| [crs-4b](https://huggingface.co/charcot-ai/crs-4b) | Vertical | 66.33 | 50.00 | 88.30 | 69.19 | 64.51 | 71.69 | 90.36 | 48.74 | 101.30% |
| [AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | Vertical | — | — | — | — | — | — | — | — | — |
| [S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | Vertical | — | — | — | — | — | — | — | — | — |
| [MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | Vertical | 61.40 | 48.22 | 85.10 | 68.45 | 59.70 | 63.00 | 88.65 | 44.30 | 95.55% |
| [CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | Vertical | 62.53 | 52.67 | 87.10 | 72.24 | 58.23 | 70.58 | 90.96 | 45.93 | 100.02% |
| [WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | Vertical | — | — | — | — | — | — | — | — | — |

</details>

### 2. LLM Specialist Absorption (General & Vertical Breakdown)

Each row compares the merged model against the strongest participating LLM specialist on that benchmark (`M / E`), split cleanly into **General** and **Vertical** quadrants.

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | General | [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 75.36 | 92.42 | **94.01** | +18.65 pp | **101.72%** |
| HumanEval+ | General | [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 77.44 | 78.66 | 68.90 | -8.54 pp | 87.60% |
| MMLU | General | [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 56.98 | 83.51 | **83.02** | +26.04 pp | 99.41% |
| Jev-Decisions | General | [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | 56.00 | 74.80 | **65.60** | +9.60 pp | 87.70% |
| **LLM General Absorption** | **General** | **4 benchmarks** | — | — | — | — | **94.11%** |
| AfriMMLU | Vertical | [AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | 38.80 | 40.00 | **44.00** | +5.20 pp | **110.00%** |
| BLUEX | Vertical | [S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | 67.60 | 70.20 | **72.60** | +5.00 pp | **103.42%** |
| **LLM Vertical Absorption** | **Vertical** | **2 benchmarks** | — | — | — | — | **106.71%** |
| **LLM Combined Absorption (Positive Owners Mean)** | **All LLM** | **6 benchmarks** | — | — | — | — | **98.31%** |
| LiveCodeBench (16K) † | General | [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 28.00 | 22.86 | 30.86 | +2.86 pp | 135.00% |
| MedQA † | Vertical | [crs-4b](https://huggingface.co/charcot-ai/crs-4b) | 81.38 | 11.86 | 77.14 | -4.24 pp | 650.33% |
| MedMCQA † | Vertical | [crs-4b](https://huggingface.co/charcot-ai/crs-4b) | 65.90 | 6.80 | 66.20 | +0.30 pp | 973.53% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer averages.

### 3. MLLM Specialist Absorption (General & Vertical Breakdown)

Each row compares the merged model against the strongest participating MLLM specialist on that benchmark (`M / E`), split cleanly into **General** and **Vertical** quadrants.

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| olmOCR-Bench | General | [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 44.51 | 54.85 | **47.89** | +3.38 pp | 87.32% |
| HR-Bench-4K | General | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 72.62 | 76.62 | **75.62** | +3.00 pp | 98.69% |
| ZoomBench | General | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 46.56 | 52.96 | **50.95** | +4.38 pp | 96.20% |
| vstar | General | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 79.58 | 83.25 | **80.63** | +1.05 pp | 96.86% |
| **MLLM General Absorption** | **General** | **4 benchmarks** | — | — | — | — | **94.77%** |
| EmbSpatial | Vertical | [CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | 68.60 | 71.50 | **79.60** | +11.00 pp | **111.33%** |
| Chinese-EcomQA | Vertical | [WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | 72.25 | 79.19 | **79.19** | +6.94 pp | **100.00%** |
| **MLLM Vertical Absorption** | **Vertical** | **2 benchmarks** | — | — | — | — | **105.66%** |
| **MLLM Combined Absorption (Positive Owners Mean)** | **All MLLM** | **6 benchmarks** | — | — | — | — | **98.40%** |
| ScreenSpot-Pro † | General | [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 35.42 | 16.82 | 31.82 | -3.60 pp | 189.15% |
| VQA-RAD † | Vertical | [MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | 54.77 | 49.89 | 56.32 | +1.55 pp | 112.89% |
| PathVQA † | Vertical | [MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | 38.10 | 30.40 | 36.50 | -1.60 pp | 120.07% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer averages.

### 4. Full Per-Expert Specialist Breakdown (All 16 Experts)

| Expert | Category | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | General | LLM | 3D Code & Reasoning | GSM8K | 75.36 | 88.10 | **94.01** | 106.71% | **106.71%** |
|  |  |  |  | HumanEval+ † | 77.44 | 59.15 | 68.90 | 116.49% |  |
| [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | General | LLM | Math & Reasoning | GSM8K | 75.36 | 92.42 | **94.01** | 101.72% | **100.57%** |
|  |  |  |  | MMLU | 56.98 | 83.51 | **83.02** | 99.41% |  |
| [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | General | LLM | Structured Output | Jev-Decisions | 56.00 | 74.80 | **65.60** | 87.70% | **87.70%** |
| [NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | General | LLM | Tool Use & Code | HumanEval+ | 77.44 | 77.44 | 68.90 | 88.98% | **88.98%** |
| [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | General | LLM | Code | HumanEval+ | 77.44 | 78.66 | 68.90 | 87.60% | **87.60%** |
|  |  |  |  | LiveCodeBench (16K) † | 28.00 | 22.86 | **30.86** | 135.00% |  |
| [OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | General | MLLM | Document OCR | olmOCR-Bench | 44.51 | 47.57 | **47.89** | 100.69% | **100.69%** |
| [LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | General | MLLM | Document OCR | olmOCR-Bench | 44.51 | 50.09 | **47.89** | 95.62% | **95.62%** |
| [NuExtract3](https://huggingface.co/numind/NuExtract3) | General | MLLM | Document Extraction | olmOCR-Bench | 44.51 | 45.06 | **47.89** | 106.29% | **105.03%** |
|  |  |  |  | HR-Bench-4K | 72.62 | 72.88 | **75.62** | 103.77% |  |
| [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro † | 35.42 | 16.82 | 31.82 | 189.15% | **87.32%** |
|  |  |  |  | olmOCR-Bench | 44.51 | 54.85 | **47.89** | 87.32% |  |
| [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | General | MLLM | Spatial Reasoning | ZoomBench | 46.56 | 52.96 | **50.95** | 96.20% | **97.25%** |
|  |  |  |  | vstar | 79.58 | 83.25 | **80.63** | 96.86% |  |
|  |  |  |  | HR-Bench-4K | 72.62 | 76.62 | **75.62** | 98.69% |  |
| [crs-4b](https://huggingface.co/charcot-ai/crs-4b) | Vertical | LLM | Medical & Clinical | MedQA † | 81.38 | 11.86 | 77.14 | 650.33% | — † |
|  |  |  |  | MedMCQA † | 65.90 | 6.80 | **66.20** | 973.53% |  |
| [AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | Vertical | LLM | African Languages | AfriMMLU | 38.80 | 40.00 | **44.00** | 110.00% | **110.00%** |
| [S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | Vertical | LLM | Portuguese & Academic | BLUEX | 67.60 | 70.20 | **72.60** | 103.42% | **103.42%** |
| [MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | Vertical | MLLM | Medical Multimodal | VQA-RAD † | 54.77 | 49.89 | **56.32** | 112.89% | — † |
|  |  |  |  | PathVQA † | 38.10 | 30.40 | 36.50 | 120.07% |  |
| [CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial | 68.60 | 71.50 | **79.60** | 111.33% | **111.33%** |
| [WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA | 72.25 | 79.19 | **79.19** | 100.00% | **100.00%** |

† Single expert scored at or below Base on this benchmark under the unified evaluation harness; excluded from the per-expert positive-transfer average.

### 5. 16K Thinking Reasoning Benchmarks

Evaluated with `enable_thinking=True` and `max_tokens=16,384` against [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B).

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 61.11 | 53.03 | -8.08 pp |
| MATH-500 | 500 | 50.40 | **79.00** | **+28.60 pp** |
| LiveCodeBench | 175 | 28.00 | **30.86** | **+2.86 pp** |
| **3-Bench Average** | **873** | **46.50** | **54.30** | **+7.79 pp** |

## Merge Specifications

| Item | Value |
| :--- | :--- |
| Release series | Domain-Mix 16-in-1 (5+5 General + 3+3 Vertical Primary Release) |
| Base model | [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 16 (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM) |
| Merge algorithm | CADS-Flow (training-free activation-calibrated dual-subspace spectral flow) |
| Calibration budget | 256 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · 2 sharded `safetensors` files (9.32 GB, 738 tensors) |
| License | Other (Modified OpenRAIL-M from llamaindex/OCRia-1 + CC-BY-4.0 attribution; see License section) |

## Quick Start

### Inference with `transformers`

```python
import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

model_id = "inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1"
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
vllm serve inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1 --dtype bfloat16 --max-model-len 20480
```

## Acknowledgements & License

This checkpoint is built on [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) and merges sixteen open-source community checkpoints listed above. We thank the Qwen team and all upstream model authors for making their weights openly available.

**Upstream License Notice (`license: other`)**: This checkpoint incorporates weights from upstream community models carrying non-standard or attribution terms, and downstream use must comply with all upstream licenses:

- [`llamaindex/OCRia-1`](https://huggingface.co/llamaindex/OCRia-1): `ocria-1-license` (Modified AI Pubs OpenRAIL-M; restricts non-research commercial use for organizations with > USD 2M prior-year revenue or > USD 2M total funding, and prohibits competing services, with use restrictions inherited by derivative weights).
- [`McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1`](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1): **CC-BY-4.0** (requires appropriate attribution to the original authors).
- [`inclusionAI/ZoomGain-4B`](https://huggingface.co/inclusionAI/ZoomGain-4B): No explicit checkpoint license tag published upstream (derived from Apache-2.0 `Qwen/Qwen3.5-4B`).

All other participating specialists and the base checkpoint are licensed under Apache-2.0. For permissive releases without `OCRia-1` OpenRAIL-M restrictions, use the 9B or 2B checkpoints.
