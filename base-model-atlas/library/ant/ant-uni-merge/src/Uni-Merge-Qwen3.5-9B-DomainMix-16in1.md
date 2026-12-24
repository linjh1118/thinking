---
license: apache-2.0
base_model:
  - Qwen/Qwen3.5-9B
  - ornith-ai/Ornith-1.5-9B
  - empero-ai/Qwen3.8-9B-Distill
  - ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200
  - empero-ai/Qwythos-9B-v2
  - Tesslate/OmniCoder-9B
  - microsoft/Sico-GUI-9B
  - Cloudflare/clairic-flash
  - tencent/UI-Mate-9B
  - inclusionAI/VISTA-9B
  - inclusionAI/ZoomGain-9B
  - IndexTeam/Index-Translate-9B
  - FreedomIntelligence/HuatuoGPT-3-9B
  - McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1
  - adidukrembzuai/MedChain-R1-9B
  - Alibaba-DAMO-Academy/RynnBrain1.1-9B
  - tencent/WeMM-Ecom-9B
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
  - calibflow
  - multimodal
  - qwen3_5
  - 9b
  - domain-mix-16in1
  - llm
  - mllm
  - vlm
  - ocr
  - gui
  - gui-agent
  - coding
  - math
  - reasoning
  - spatial-reasoning
  - medical
  - healthcare
  - embodied-ai
  - ecommerce
  - translation
  - multilingual
---

# Uni-Merge-Qwen3.5-9B-DomainMix-16in1

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) · **9B** · [4B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) · [2B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) · [General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1)

**Uni-Merge-Qwen3.5-9B-DomainMix-16in1** merges **16 open-source specialists (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM)** built on [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) into a single `bfloat16` checkpoint using **CalibFlow (λ_gen=1.0, 2-Pass)**. Across all four capability quadrants, it achieves **101.15%** Common-8 general retention (`+0.64 pp`), **99.33%** overall specialist absorption (**99.73%** LLM General · **100.19%** LLM Vertical · **98.76%** MLLM General · **98.92%** MLLM Vertical), and **+13.58 pp** on 16K thinking reasoning over Base (`46.05` → **`59.63`**).

> **Covered Domains**: Math & Reasoning · Coding · Instruction Following · GUI Grounding · OCR · Spatial Reasoning · Medical & Clinical (医疗) · Embodied AI (具身智能) · E-Commerce (电商) · Multilingual Translation

![Uni-Merge-Qwen3.5-9B-DomainMix-16in1 benchmark overview](assets/overview.png)

## Highlights

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 74.50 | **75.14** | **101.15%** (+0.64 pp) |
| LLM General Absorption (4 owners) | — | — | **99.73%** |
| LLM Vertical Absorption (3 owners) | — | — | **100.19%** |
| MLLM General Absorption (6 owners) | — | — | **98.76%** |
| MLLM Vertical Absorption (2 owners) | — | — | **98.92%** |
| Overall Specialist Absorption (15 owners) | — | — | **99.33%** |
| 16K Thinking Reasoning (3-Bench Avg) | 46.05 | **59.63** | **+13.58 pp** |

- **General Retention (Common-8)**: Mean of `100 × Merged / Base` across 4 MLLM (`MMStar`, `MMMU`, `MMBench-EN`, `HallusionBench`) and 4 LLM (`IFEval`, `C-Eval`, `ARC-Challenge`, `BBH`) benchmarks.
- **4-Quadrant Specialist Absorption (M/E)**: Reported separately for **LLM General**, **LLM Vertical**, **MLLM General**, and **MLLM Vertical** (`Chinese-EcomQA` is evaluated under MLLM Vertical) as the mean of `100 × Merged / MaxPositiveExpert` across benchmarks where at least one participating expert exceeds Base. Combined totals: **99.93%** LLM (7 owners) and **98.80%** MLLM (8 owners).
- **16K Thinking Reasoning**: Mean of `GPQA-Diamond` (198), `MATH-500` (500), and `LiveCodeBench` (175) under thinking mode (`enable_thinking=True`, `max_tokens=16,384`).

## UniMerge Domain-Mix 16-in-1 Family

| Model | Base | Method | Common-8 Ret. | LLM Gen | LLM Vert | MLLM Gen | MLLM Vert | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Uni-Merge-Qwen3.5-9B-DomainMix-16in1** *(this repo)* | Qwen3.5-9B | CalibFlow (λ_gen=1.0, 2-Pass) | **101.15%** | 99.73% | 100.19% | 98.76% | 98.92% | **99.33%** | 59.63% |
| [Uni-Merge-Qwen3.5-4B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) | Qwen3.5-4B | CADS-Flow | **110.62%** | 94.11% | 106.71% | 94.77% | 105.66% | **98.35%** | 54.30% |
| [Uni-Merge-Qwen3.5-2B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) | Qwen3.5-2B | ModuleFit | **105.48%** | 91.52% | 90.37% | 78.18% | 98.90% | **91.47%** | 30.91% |

## Merged Experts (5+5 General + 3+3 Vertical = 16 Specialists)

All 16 participating specialists are fine-tuned from the same base checkpoint ([Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B)).

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [ornith-ai/Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | Qwen3.5-9B | General | LLM | Code & Reasoning | GSM8K, MMLU, HumanEval+, LiveCodeBench (16K) |
| [empero-ai/Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | Qwen3.5-9B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | Qwen3.5-9B | General | LLM | Instruction Following | IFEval |
| [empero-ai/Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | Qwen3.5-9B | General | LLM | General Reasoning | GSM8K, MMLU, IFEval |
| [Tesslate/OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | Qwen3.5-9B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [microsoft/Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro, vstar, olmOCR-Bench |
| [Cloudflare/clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | Qwen3.5-9B | General | MLLM | Structured Output | Jev-Decisions, ScreenSpot-Pro |
| [tencent/UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | Qwen3.5-9B | General | MLLM | OCR & GUI Grounding | olmOCR-Bench, ScreenSpot-Pro |
| [inclusionAI/VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro |
| [inclusionAI/ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | Qwen3.5-9B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |
| [IndexTeam/Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | Qwen3.5-9B | Vertical | LLM | Multilingual Translation | FLORES-200 |
| [FreedomIntelligence/HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | Qwen3.5-9B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | Qwen3.5-9B | Vertical | LLM | African Languages | AfriMMLU |
| [adidukrembzuai/MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | Qwen3.5-9B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [Alibaba-DAMO-Academy/RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | Qwen3.5-9B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | Qwen3.5-9B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

## Evaluation Results

### 1. General Benchmarks (Common-8)

Per-benchmark comparison between Base, participating experts (`Expert Mean` and `Best Expert`), and the merged checkpoint.

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 67.53 | 66.20 | 71.67 | **70.53** | **104.44%** | 106.55% | 98.41% |
| MMMU | MLLM | 57.78 | 57.21 | 60.67 | **60.33** | **104.42%** | 105.46% | 99.44% |
| MMBench-EN | MLLM | 89.90 | 88.93 | 90.50 | **90.60** | **100.78%** | 101.88% | 100.11% |
| HallusionBench | MLLM | 74.24 | 73.01 | 76.66 | 74.13 | 99.86% | 101.53% | 96.70% |
| IFEval | LLM | 82.62 | 76.51 | 85.40 | 79.67 | 96.42% | 104.13% | 93.29% |
| C-Eval | LLM | 77.27 | 75.06 | 79.20 | **77.86** | **100.77%** | 103.73% | 98.31% |
| ARC-Challenge | LLM | 94.20 | 94.08 | 95.39 | **94.20** | **100.00%** | 100.13% | 98.75% |
| BBH | LLM | 52.44 | 52.04 | 57.19 | **53.78** | **102.55%** | 103.34% | 94.04% |
| **MLLM-4 Average** | MLLM | 72.36 | 71.34 | 74.88 | **73.90** | **102.37%** | 103.85% | 98.66% |
| **LLM-4 Average** | LLM | 76.63 | 74.42 | 79.30 | **76.38** | **99.94%** | 102.83% | 96.10% |
| **Common-8 Average** | **All-8** | **74.50** | **72.88** | **77.09** | **75.14** | **101.15%** | **103.34%** | **97.38%** |

*Coverage note: 14/16 participating experts are evaluated locally on Common-8 (`MedChain-R1-9B` lacks `MMStar`, `IFEval`; `AfriqueQwen3.5-9B-50Langs-Instruct-v1`, `WeMM-Ecom-9B` are not yet evaluated on Common-8). Unmeasured cells appear as `—`.*

<details>
<summary>Per-expert Common-8 score matrix (16 experts × 8 benchmarks)</summary>

| Model | Category | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-9B (Base)** | Base | 67.53 | 57.78 | 89.90 | 74.24 | 82.62 | 77.27 | 94.20 | 52.44 | 100.00% |
| **Uni-Merge-Qwen3.5-9B-DomainMix-16in1 (Merged)** | Merged | **70.53** | **60.33** | **90.60** | **74.13** | **79.67** | **77.86** | **94.20** | **53.78** | **101.15%** |
| [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | General | 70.20 | 49.67 | 88.50 | 71.29 | 66.54 | 52.45 | 93.60 | 50.07 | 90.96% |
| [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | General | 68.80 | 57.89 | 90.20 | 73.29 | 82.07 | 78.16 | 94.45 | 52.15 | 100.16% |
| [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | General | 68.67 | 58.67 | 90.30 | 73.61 | 85.40 | 77.64 | 94.37 | 53.33 | 101.07% |
| [Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | General | 66.53 | 58.78 | 89.80 | 70.66 | 83.55 | 76.30 | 94.28 | 54.52 | 99.90% |
| [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | General | 67.53 | 57.78 | 90.10 | 73.61 | 82.07 | 77.19 | 94.37 | 52.44 | 99.85% |
| [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | General | 68.47 | 55.44 | 90.30 | 75.71 | 81.52 | 77.64 | 93.52 | 51.11 | 99.46% |
| [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | General | 45.27 | 59.89 | 90.50 | 73.71 | 80.59 | 78.97 | 94.88 | 57.19 | 97.52% |
| [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | General | 67.80 | 57.22 | 89.50 | 74.45 | 79.67 | 76.89 | 94.11 | 45.63 | 97.77% |
| [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | General | 68.20 | 59.33 | 80.90 | 73.50 | 78.00 | 77.79 | 94.62 | 50.81 | 98.14% |
| [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | General | 68.20 | 58.78 | 90.30 | 72.98 | 82.62 | 77.34 | 94.37 | 54.67 | 100.75% |
| [Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | Vertical | 59.60 | 51.44 | 86.70 | 67.40 | 65.80 | 67.68 | 90.96 | 47.41 | 89.84% |
| [HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | Vertical | 69.60 | 57.44 | 89.70 | 75.08 | 45.10 | 75.93 | 94.37 | 52.00 | 94.45% |
| [AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | Vertical | — | — | — | — | — | — | — | — | — |
| [MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | Vertical | — | 57.89 | 88.20 | 70.24 | — | 77.64 | 93.77 | 52.15 | 98.73% |
| [RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | Vertical | 71.67 | 60.67 | 90.00 | 76.66 | 81.70 | 79.20 | 95.39 | 55.11 | 102.78% |
| [WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | Vertical | — | — | — | — | — | — | — | — | — |

</details>

### 2. LLM Specialist Absorption (General & Vertical Breakdown)

Each row compares the merged model against the strongest participating LLM specialist on that benchmark (`M / E`), split cleanly into **General** and **Vertical** quadrants.

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | General | [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | 69.75 | 94.54 | **95.38** | +25.63 pp | **100.89%** |
| MMLU | General | [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 67.23 | 83.58 | **84.63** | +17.40 pp | **101.26%** |
| LiveCodeBench (16K) | General | [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 26.86 | 37.14 | **38.29** | +11.43 pp | **103.09%** |
| IFEval | General | [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | 82.62 | 85.03 | 79.67 | -2.95 pp | 93.70% |
| **LLM General Absorption** | **General** | **4 benchmarks** | — | — | — | — | **99.73%** |
| FLORES-200 | Vertical | [Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | 60.55 | 63.35 | **62.13** | +1.58 pp | 98.07% |
| MedQA | Vertical | [HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | 85.15 | 86.49 | 81.54 | -3.61 pp | 94.28% |
| AfriMMLU | Vertical | [AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | 41.80 | 46.20 | **50.00** | +8.20 pp | **108.23%** |
| **LLM Vertical Absorption** | **Vertical** | **3 benchmarks** | — | — | — | — | **100.19%** |
| **LLM Combined Absorption (Positive Owners Mean)** | **All LLM** | **7 benchmarks** | — | — | — | — | **99.93%** |
| HumanEval+ † | General | [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | 82.32 | 78.66 | 71.34 | -10.98 pp | 90.69% |
| MedMCQA † | Vertical | [HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | 71.00 | 70.00 | 68.00 | -3.00 pp | 97.14% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer averages.

### 3. MLLM Specialist Absorption (General & Vertical Breakdown)

Each row compares the merged model against the strongest participating MLLM specialist on that benchmark (`M / E`), split cleanly into **General** and **Vertical** quadrants.

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| ScreenSpot-Pro | General | [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | 41.75 | 46.43 | **46.87** | +5.12 pp | **100.96%** |
| vstar | General | [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | 81.68 | 82.72 | 80.63 | -1.05 pp | 97.47% |
| olmOCR-Bench | General | [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | 49.62 | 53.08 | **50.40** | +0.78 pp | 94.95% |
| Jev-Decisions | General | [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | 55.40 | 65.80 | **66.50** | +11.10 pp | **101.06%** |
| ZoomBench | General | [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 48.70 | 53.08 | **51.66** | +2.96 pp | 97.32% |
| HR-Bench-4K | General | [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 72.62 | 78.00 | **78.63** | +6.00 pp | **100.81%** |
| **MLLM General Absorption** | **General** | **6 benchmarks** | — | — | — | — | **98.76%** |
| EmbSpatial | Vertical | [RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | 70.40 | 81.00 | **81.60** | +11.20 pp | **100.74%** |
| Chinese-EcomQA | Vertical | [WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | 74.57 | 79.77 | **77.46** | +2.89 pp | 97.11% |
| **MLLM Vertical Absorption** | **Vertical** | **2 benchmarks** | — | — | — | — | **98.92%** |
| **MLLM Combined Absorption (Positive Owners Mean)** | **All MLLM** | **8 benchmarks** | — | — | — | — | **98.80%** |
| VQA-RAD † | Vertical | [MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | 59.42 | 52.99 | 58.54 | -0.88 pp | 110.47% |
| PathVQA † | Vertical | [MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | 36.90 | 33.60 | 37.30 | +0.40 pp | 111.01% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer averages.

### 4. Full Per-Expert Specialist Breakdown (All 16 Experts)

| Expert | Category | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | General | LLM | Code & Reasoning | GSM8K | 69.75 | 94.24 | **95.38** | 101.21% | **101.85%** |
|  |  |  |  | MMLU | 67.23 | 83.58 | **84.63** | 101.26% |  |
|  |  |  |  | HumanEval+ † | 82.32 | 73.17 | 71.34 | 97.50% |  |
|  |  |  |  | LiveCodeBench (16K) | 26.86 | 37.14 | **38.29** | 103.09% |  |
| [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | General | LLM | Math & Reasoning | GSM8K | 69.75 | 94.54 | **95.38** | 100.89% | **101.76%** |
|  |  |  |  | MMLU | 67.23 | 82.46 | **84.63** | 102.64% |  |
| [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | General | LLM | Instruction Following | IFEval | 82.62 | 85.03 | 79.67 | 93.70% | **93.70%** |
| [Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | General | LLM | General Reasoning | GSM8K | 69.75 | 93.56 | **95.38** | 101.95% | **99.80%** |
|  |  |  |  | MMLU | 67.23 | 82.88 | **84.63** | 102.11% |  |
|  |  |  |  | IFEval | 82.62 | 83.55 | 79.67 | 95.36% |  |
| [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | General | LLM | Code | HumanEval+ † | 82.32 | 78.66 | 71.34 | 90.69% | — † |
|  |  |  |  | LiveCodeBench (16K) † | 26.86 | 26.29 | **38.29** | 145.67% |  |
| [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | General | MLLM | GUI Grounding | ScreenSpot-Pro † | 41.75 | 36.37 | **46.87** | 128.87% | **97.14%** |
|  |  |  |  | vstar | 81.68 | 82.72 | 80.63 | 97.47% |  |
|  |  |  |  | olmOCR-Bench | 49.62 | 52.06 | **50.40** | 96.81% |  |
| [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | General | MLLM | Structured Output | Jev-Decisions | 55.40 | 65.80 | **66.50** | 101.06% | **104.86%** |
|  |  |  |  | ScreenSpot-Pro | 41.75 | 43.14 | **46.87** | 108.65% |  |
| [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | General | MLLM | OCR & GUI Grounding | olmOCR-Bench | 49.62 | 53.08 | **50.40** | 94.95% | **94.95%** |
|  |  |  |  | ScreenSpot-Pro † | 41.75 | 38.01 | **46.87** | 123.31% |  |
| [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | General | MLLM | GUI Grounding | ScreenSpot-Pro | 41.75 | 46.43 | **46.87** | 100.96% | **100.96%** |
| [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | General | MLLM | Spatial Reasoning | ZoomBench | 48.70 | 53.08 | **51.66** | 97.32% | **98.74%** |
|  |  |  |  | vstar | 81.68 | 82.20 | 80.63 | 98.09% |  |
|  |  |  |  | HR-Bench-4K | 72.62 | 78.00 | **78.63** | 100.81% |  |
| [Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | Vertical | LLM | Multilingual Translation | FLORES-200 | 60.55 | 63.35 | **62.13** | 98.07% | **98.07%** |
| [HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | Vertical | LLM | Medical & Clinical | MedQA | 85.15 | 86.49 | 81.54 | 94.28% | **94.28%** |
|  |  |  |  | MedMCQA † | 71.00 | 70.00 | 68.00 | 97.14% |  |
| [AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | Vertical | LLM | African Languages | AfriMMLU | 41.80 | 46.20 | **50.00** | 108.23% | **108.23%** |
| [MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | Vertical | MLLM | Medical Multimodal | VQA-RAD † | 59.42 | 52.99 | 58.54 | 110.47% | — † |
|  |  |  |  | PathVQA † | 36.90 | 33.60 | **37.30** | 111.01% |  |
| [RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial | 70.40 | 81.00 | **81.60** | 100.74% | **100.74%** |
| [WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA | 74.57 | 79.77 | **77.46** | 97.11% | **97.11%** |

† Single expert scored at or below Base on this benchmark under the unified evaluation harness; excluded from the per-expert positive-transfer average.

### 5. 16K Thinking Reasoning Benchmarks

Evaluated with `enable_thinking=True` and `max_tokens=16,384` against [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B).

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 60.10 | 59.60 | -0.50 pp |
| MATH-500 | 500 | 51.20 | **81.00** | **+29.80 pp** |
| LiveCodeBench | 175 | 26.86 | **38.29** | **+11.43 pp** |
| **3-Bench Average** | **873** | **46.05** | **59.63** | **+13.58 pp** |

## Merge Specifications

| Item | Value |
| :--- | :--- |
| Release series | Domain-Mix 16-in-1 (5+5 General + 3+3 Vertical Primary Release) |
| Base model | [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 16 (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM) |
| Merge algorithm | CalibFlow (2-pass activation-calibrated spectral flow with general anchor, λ_gen=1.0, smooth_tanh IRLS) |
| Calibration budget | 256 samples per expert + 256 general anchor samples (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · 5 sharded `safetensors` files (19.31 GB, 775 tensors) |
| License | Apache-2.0 (includes CC-BY-4.0 upstream attribution; see License section) |

## Quick Start

### Inference with `transformers`

```python
import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

model_id = "inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1"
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
vllm serve inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1 --dtype bfloat16 --max-model-len 20480
```

## Acknowledgements & License

This checkpoint is built on [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) and merges sixteen open-source community checkpoints listed above. We thank the Qwen team and all upstream model authors for making their weights openly available.

Released under the **Apache-2.0** license, subject to the respective upstream licenses of the merged community checkpoints (including MIT for `ornith-ai/Ornith-1.5-9B` and `microsoft/Sico-GUI-9B`). In particular, [`McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1`](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) is licensed under **CC-BY-4.0**, which requires appropriate attribution to the original authors. Note that `inclusionAI/ZoomGain-9B` and `ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200` do not declare an explicit checkpoint license tag upstream.
