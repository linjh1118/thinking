---
license: apache-2.0
base_model:
  - Qwen/Qwen3.5-2B
  - empero-ai/Qwen3.8-2B-Distill
  - allenai/tmax-2b
  - AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B
  - occ-ai/Qwen3.5-2B-Unloop
  - trl-lab/qwen3.5-2b-grpo-sqale
  - tencent/WePocketModel1.0-2B
  - typhoon-ai/typhoon-ocr2-2b
  - AminiTech/Soma-1X-lite
  - infly/Infinity-Parser2-Flash
  - moganai/MoganOCR-TR
  - IndexTeam/Index-Translate-2B
  - OpenMed/Qwen3.5-2B-WSP-Clinical
  - qvac/TranslatePsy-AfriSLM-2B
  - OpenMed/Qwen3.5-2B-MedVL
  - Alibaba-DAMO-Academy/RynnBrain1.1-2B
  - tencent/WeMM-Ecom-2B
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
  - modulefit
  - multimodal
  - qwen3_5
  - 2b
  - domain-mix-16in1
  - llm
  - mllm
  - vlm
  - ocr
  - document-parsing
  - gui
  - sql
  - math
  - reasoning
  - medical
  - healthcare
  - embodied-ai
  - ecommerce
  - translation
  - multilingual
---

# Uni-Merge-Qwen3.5-2B-DomainMix-16in1

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) · [9B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) · [4B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) · **2B** · [General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1)

**Uni-Merge-Qwen3.5-2B-DomainMix-16in1** merges **16 open-source specialists (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM)** built on [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) into a single `bfloat16` checkpoint using **ModuleFit**. Across all four capability quadrants, it achieves **105.48%** Common-8 general retention (`+2.32 pp`), **91.47%** overall specialist absorption (**91.52%** LLM General · **90.37%** LLM Vertical · **78.18%** MLLM General · **98.90%** MLLM Vertical), and **+24.82 pp** on 16K thinking reasoning over Base (`6.09` → **`30.91`**).

> **Covered Domains**: Math & Reasoning · SQL & Coding · OCR & Document Parsing · GUI · Medical & Clinical (医疗) · Embodied AI (具身智能) · E-Commerce (电商) · Multilingual Translation

![Uni-Merge-Qwen3.5-2B-DomainMix-16in1 benchmark overview](assets/overview.png)

## Highlights

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 60.80 | **63.12** | **105.48%** (+2.32 pp) |
| LLM General Absorption (4 owners) | — | — | **91.52%** |
| LLM Vertical Absorption (3 owners) | — | — | **90.37%** |
| MLLM General Absorption (2 owners) | — | — | **78.18%** |
| MLLM Vertical Absorption (4 owners) | — | — | **98.90%** |
| Overall Specialist Absorption (13 owners) | — | — | **91.47%** |
| 16K Thinking Reasoning (3-Bench Avg) | 6.09 | **30.91** | **+24.82 pp** |

- **General Retention (Common-8)**: Mean of `100 × Merged / Base` across 4 MLLM (`MMStar`, `MMMU`, `MMBench-EN`, `HallusionBench`) and 4 LLM (`IFEval`, `C-Eval`, `ARC-Challenge`, `BBH`) benchmarks.
- **4-Quadrant Specialist Absorption (M/E)**: Reported separately for **LLM General**, **LLM Vertical**, **MLLM General**, and **MLLM Vertical** (`Chinese-EcomQA` is evaluated under MLLM Vertical) as the mean of `100 × Merged / MaxPositiveExpert` across benchmarks where at least one participating expert exceeds Base. Combined totals: **91.03%** LLM (7 owners) and **91.99%** MLLM (6 owners).
- **16K Thinking Reasoning**: Mean of `GPQA-Diamond` (198), `MATH-500` (500), and `LiveCodeBench` (175) under thinking mode (`enable_thinking=True`, `max_tokens=16,384`).

## UniMerge Domain-Mix 16-in-1 Family

| Model | Base | Method | Common-8 Ret. | LLM Gen | LLM Vert | MLLM Gen | MLLM Vert | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Uni-Merge-Qwen3.5-9B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) | Qwen3.5-9B | CalibFlow (λ_gen=1.0, 2-Pass) | **101.15%** | 99.73% | 100.19% | 98.76% | 98.92% | **99.33%** | 59.63% |
| [Uni-Merge-Qwen3.5-4B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) | Qwen3.5-4B | CADS-Flow | **110.62%** | 94.11% | 106.71% | 94.77% | 105.66% | **98.35%** | 54.30% |
| **Uni-Merge-Qwen3.5-2B-DomainMix-16in1** *(this repo)* | Qwen3.5-2B | ModuleFit | **105.48%** | 91.52% | 90.37% | 78.18% | 98.90% | **91.47%** | 30.91% |

## Merged Experts (5+5 General + 3+3 Vertical = 16 Specialists)

All 16 participating specialists are fine-tuned from the same base checkpoint ([Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B)).

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [empero-ai/Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | Qwen3.5-2B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [allenai/tmax-2b](https://huggingface.co/allenai/tmax-2b) | Qwen3.5-2B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | Qwen3.5-2B | General | LLM | SQL & Code | HumanEval+ |
| [occ-ai/Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | Qwen3.5-2B | General | LLM | General Reasoning | GSM8K |
| [trl-lab/qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | Qwen3.5-2B | General | LLM | Code & Instruction Following | HumanEval+, IFEval |
| [tencent/WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | Qwen3.5-2B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro |
| [typhoon-ai/typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | Qwen3.5-2B | General | MLLM | Thai & Document OCR | ThaiOCRBench, olmOCR-Bench |
| [AminiTech/Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | Qwen3.5-2B | General | MLLM | Document OCR | olmOCR-Bench |
| [infly/Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | Qwen3.5-2B | General | MLLM | Document Parsing | olmOCR-Bench |
| [moganai/MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | Qwen3.5-2B | General | MLLM | Turkish OCR | TurkishOCR-Bench |
| [IndexTeam/Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | Qwen3.5-2B | Vertical | LLM | Multilingual Translation | FLORES-200 |
| [OpenMed/Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | Qwen3.5-2B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [qvac/TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | Qwen3.5-2B | Vertical | LLM | African Languages | AfriMMLU |
| [OpenMed/Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | Qwen3.5-2B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [Alibaba-DAMO-Academy/RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | Qwen3.5-2B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | Qwen3.5-2B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

## Evaluation Results

### 1. General Benchmarks (Common-8)

Per-benchmark comparison between Base, participating experts (`Expert Mean` and `Best Expert`), and the merged checkpoint.

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 59.73 | 56.01 | 61.87 | **62.27** | **104.25%** | 111.19% | 100.65% |
| MMMU | MLLM | 36.00 | 38.16 | 47.11 | **43.44** | **120.67%** | 113.83% | 92.21% |
| MMBench-EN | MLLM | 82.30 | 81.52 | 86.80 | **84.90** | **103.16%** | 104.15% | 97.81% |
| HallusionBench | MLLM | 68.03 | 66.55 | 68.66 | **68.66** | **100.92%** | 103.17% | 100.00% |
| IFEval | LLM | 68.02 | 53.53 | 67.84 | 64.14 | 94.29% | 119.81% | 94.55% |
| C-Eval | LLM | 54.09 | 50.89 | 60.03 | **57.73** | **106.74%** | 113.44% | 96.17% |
| ARC-Challenge | LLM | 80.46 | 78.44 | 83.62 | **81.14** | **100.84%** | 103.44% | 97.03% |
| BBH | LLM | 37.78 | 38.91 | 43.26 | **42.67** | **112.95%** | 109.67% | 98.64% |
| **MLLM-4 Average** | MLLM | 61.52 | 60.56 | 66.11 | **64.82** | **107.25%** | 108.08% | 97.67% |
| **LLM-4 Average** | LLM | 60.09 | 55.44 | 63.69 | **61.42** | **103.71%** | 111.59% | 96.60% |
| **Common-8 Average** | **All-8** | **60.80** | **58.00** | **64.90** | **63.12** | **105.48%** | **109.84%** | **97.13%** |

*Coverage note: 13/16 participating experts are evaluated locally on Common-8 (`Qwen3.5-2B-WSP-Clinical`, `TranslatePsy-AfriSLM-2B`, `WeMM-Ecom-2B` are not yet evaluated on Common-8). Unmeasured cells appear as `—`.*

<details>
<summary>Per-expert Common-8 score matrix (16 experts × 8 benchmarks)</summary>

| Model | Category | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-2B (Base)** | Base | 59.73 | 36.00 | 82.30 | 68.03 | 68.02 | 54.09 | 80.46 | 37.78 | 100.00% |
| **Uni-Merge-Qwen3.5-2B-DomainMix-16in1 (Merged)** | Merged | **62.27** | **43.44** | **84.90** | **68.66** | **64.14** | **57.73** | **81.14** | **42.67** | **105.48%** |
| [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | General | 61.40 | 30.33 | 80.60 | 67.19 | 39.19 | 17.09 | 71.67 | 42.52 | 84.32% |
| [tmax-2b](https://huggingface.co/allenai/tmax-2b) | General | 59.60 | 32.00 | 81.30 | 67.93 | 66.17 | 55.20 | 80.89 | 37.78 | 98.40% |
| [qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | General | 54.60 | 34.56 | 78.80 | 66.98 | 57.30 | 54.53 | 74.74 | 38.52 | 95.19% |
| [Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | General | 61.87 | 37.44 | 82.80 | 68.03 | 67.84 | 54.75 | 81.40 | 40.44 | 102.17% |
| [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | General | 60.60 | 32.56 | 81.00 | 67.82 | 63.22 | 56.61 | 81.74 | 38.96 | 99.04% |
| [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | General | 59.73 | 47.11 | 86.60 | 68.14 | 57.67 | 60.03 | 83.62 | 41.93 | 105.87% |
| [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | General | 58.33 | 44.89 | 83.80 | 67.30 | 63.22 | 58.69 | 81.06 | 43.26 | 104.97% |
| [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | General | 52.67 | 43.44 | 82.50 | 68.66 | 19.78 | 57.13 | 79.61 | 37.04 | 92.71% |
| [Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | General | 58.27 | 45.78 | 84.70 | 65.09 | 52.13 | 55.57 | 80.46 | 42.07 | 101.76% |
| [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | General | 49.00 | 31.78 | 74.20 | 62.15 | 39.37 | 40.94 | 74.32 | 34.07 | 83.49% |
| [Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | Vertical | 39.80 | 23.22 | 73.30 | 62.88 | 40.67 | 41.23 | 68.34 | 32.30 | 77.38% |
| [Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | Vertical | — | — | — | — | — | — | — | — | — |
| [TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | Vertical | — | — | — | — | — | — | — | — | — |
| [Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | Vertical | 53.87 | 46.11 | 83.30 | 67.30 | 63.59 | 56.24 | 81.66 | 37.93 | 102.22% |
| [RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | Vertical | 58.33 | 46.89 | 86.80 | 65.72 | 65.80 | 53.57 | 80.20 | 38.96 | 103.57% |
| [WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | Vertical | — | — | — | — | — | — | — | — | — |

</details>

### 2. LLM Specialist Absorption (General & Vertical Breakdown)

Each row compares the merged model against the strongest participating LLM specialist on that benchmark (`M / E`), split cleanly into **General** and **Vertical** quadrants.

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | General | [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 20.70 | 76.04 | **80.97** | +60.27 pp | **106.48%** |
| MMLU | General | [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 33.47 | 68.07 | **65.33** | +31.86 pp | 95.97% |
| HumanEval+ | General | [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 51.83 | 53.66 | 48.78 | -3.05 pp | 90.91% |
| LiveCodeBench (16K) | General | [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 1.71 | 18.86 | **13.71** | +12.00 pp | 72.70% |
| **LLM General Absorption** | **General** | **4 benchmarks** | — | — | — | — | **91.52%** |
| FLORES-200 | Vertical | [Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | 54.16 | 60.55 | 45.24 | -8.92 pp | 74.72% |
| MedMCQA | Vertical | [Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | 47.80 | 48.50 | **51.50** | +3.70 pp | **106.19%** |
| AfriMMLU | Vertical | [TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | 36.40 | 38.80 | 35.00 | -1.40 pp | 90.21% |
| **LLM Vertical Absorption** | **Vertical** | **3 benchmarks** | — | — | — | — | **90.37%** |
| **LLM Combined Absorption (Positive Owners Mean)** | **All LLM** | **7 benchmarks** | — | — | — | — | **91.03%** |
| IFEval † | General | [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | 68.02 | 63.22 | 64.14 | -3.88 pp | 101.46% |
| MedQA † | Vertical | [Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | 57.11 | 55.46 | 56.17 | -0.94 pp | 101.28% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer averages.

### 3. MLLM Specialist Absorption (General & Vertical Breakdown)

Each row compares the merged model against the strongest participating MLLM specialist on that benchmark (`M / E`), split cleanly into **General** and **Vertical** quadrants.

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| ThaiOCRBench | General | [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | 28.33 | 60.81 | **42.46** | +14.13 pp | 69.82% |
| TurkishOCR-Bench | General | [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | 79.37 | 93.83 | **81.20** | +1.83 pp | 86.54% |
| **MLLM General Absorption** | **General** | **2 benchmarks** | — | — | — | — | **78.18%** |
| VQA-RAD | Vertical | [Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | 49.67 | 54.32 | **56.32** | +6.65 pp | **103.67%** |
| PathVQA | Vertical | [Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | 32.50 | 42.40 | **39.00** | +6.50 pp | 91.98% |
| EmbSpatial | Vertical | [RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | 64.70 | 69.10 | **68.50** | +3.80 pp | 99.13% |
| Chinese-EcomQA | Vertical | [WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | 69.36 | 72.83 | **73.41** | +4.05 pp | **100.79%** |
| **MLLM Vertical Absorption** | **Vertical** | **4 benchmarks** | — | — | — | — | **98.90%** |
| **MLLM Combined Absorption (Positive Owners Mean)** | **All MLLM** | **6 benchmarks** | — | — | — | — | **91.99%** |
| ScreenSpot-Pro † | General | [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | 24.48 | 22.33 | 24.60 | +0.12 pp | 110.17% |
| olmOCR-Bench † | General | [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | 46.96 | 46.67 | 49.56 | +2.60 pp | 106.19% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer averages.

### 4. Full Per-Expert Specialist Breakdown (All 16 Experts)

| Expert | Category | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | General | LLM | Math & Reasoning | GSM8K | 20.70 | 76.04 | **80.97** | 106.48% | **101.23%** |
|  |  |  |  | MMLU | 33.47 | 68.07 | **65.33** | 95.97% |  |
| [tmax-2b](https://huggingface.co/allenai/tmax-2b) | General | LLM | Code | HumanEval+ | 51.83 | 53.66 | 48.78 | 90.91% | **81.81%** |
|  |  |  |  | LiveCodeBench (16K) | 1.71 | 18.86 | **13.71** | 72.70% |  |
| [qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | General | LLM | SQL & Code | HumanEval+ † | 51.83 | 37.80 | 48.78 | 129.05% | — † |
| [Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | General | LLM | General Reasoning | GSM8K | 20.70 | 63.08 | **80.97** | 128.36% | **128.36%** |
| [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | General | LLM | Code & Instruction Following | HumanEval+ † | 51.83 | 50.00 | 48.78 | 97.56% | — † |
|  |  |  |  | IFEval † | 68.02 | 63.22 | 64.14 | 101.46% |  |
| [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro † | 24.48 | 22.33 | **24.60** | 110.17% | — † |
| [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | General | MLLM | Thai & Document OCR | ThaiOCRBench | 28.33 | 60.81 | **42.46** | 69.82% | **69.82%** |
|  |  |  |  | olmOCR-Bench † | 46.96 | 44.94 | **49.56** | 110.28% |  |
| [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | General | MLLM | Document OCR | olmOCR-Bench † | 46.96 | 46.67 | **49.56** | 106.19% | — † |
| [Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | General | MLLM | Document Parsing | olmOCR-Bench † | 46.96 | 42.46 | **49.56** | 116.72% | — † |
| [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | General | MLLM | Turkish OCR | TurkishOCR-Bench | 79.37 | 93.83 | **81.20** | 86.54% | **86.54%** |
| [Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | Vertical | LLM | Multilingual Translation | FLORES-200 | 54.16 | 60.55 | 45.24 | 74.72% | **74.72%** |
| [Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | Vertical | LLM | Medical & Clinical | MedQA † | 57.11 | 55.46 | 56.17 | 101.28% | **106.19%** |
|  |  |  |  | MedMCQA | 47.80 | 48.50 | **51.50** | 106.19% |  |
| [TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | Vertical | LLM | African Languages | AfriMMLU | 36.40 | 38.80 | 35.00 | 90.21% | **90.21%** |
| [Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | Vertical | MLLM | Medical Multimodal | VQA-RAD | 49.67 | 54.32 | **56.32** | 103.67% | **97.83%** |
|  |  |  |  | PathVQA | 32.50 | 42.40 | **39.00** | 91.98% |  |
| [RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial | 64.70 | 69.10 | **68.50** | 99.13% | **99.13%** |
| [WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA | 69.36 | 72.83 | **73.41** | 100.79% | **100.79%** |

† Single expert scored at or below Base on this benchmark under the unified evaluation harness; excluded from the per-expert positive-transfer average.

### 5. 16K Thinking Reasoning Benchmarks

Evaluated with `enable_thinking=True` and `max_tokens=16,384` against [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B).

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 4.55 | **21.21** | **+16.66 pp** |
| MATH-500 | 500 | 12.00 | **57.80** | **+45.80 pp** |
| LiveCodeBench | 175 | 1.71 | **13.71** | **+12.00 pp** |
| **3-Bench Average** | **873** | **6.09** | **30.91** | **+24.82 pp** |

## Merge Specifications

| Item | Value |
| :--- | :--- |
| Release series | Domain-Mix 16-in-1 (5+5 General + 3+3 Vertical Primary Release) |
| Base model | [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 16 (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM) |
| Merge algorithm | ModuleFit (block-wise activation reconstruction merging) |
| Calibration budget | 256 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · Single `model.safetensors` file (4.55 GB, 632 tensors) |
| License | Apache-2.0 |

## Quick Start

### Inference with `transformers`

```python
import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

model_id = "inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1"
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
vllm serve inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1 --dtype bfloat16 --max-model-len 20480
```

## Acknowledgements & License

This checkpoint is built on [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) and merges sixteen open-source community checkpoints listed above. We thank the Qwen team and all upstream model authors for making their weights openly available.

Released under the **Apache-2.0** license (all 16 participating specialists and Base are Apache-2.0), subject to the respective upstream licenses of the merged community checkpoints.
