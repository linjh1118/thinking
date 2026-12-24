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
  - 2b
  - general-10in1
  - llm
  - mllm
  - vlm
  - ocr
  - document-parsing
  - gui
  - sql
  - math
  - reasoning
---

# Uni-Merge-Qwen3.5-2B-General-10in1

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) · [9B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) · [4B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) · **2B** · [Domain-Mix 16-in-1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1)

**Uni-Merge-Qwen3.5-2B-General-10in1** merges **10 vetted open-source general-domain specialists (5 LLM + 5 MLLM)** built on [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) into a single `bfloat16` checkpoint using training-free **CADS-Flow**. It achieves **104.91%** Common-8 general retention (`+1.42 pp`), **93.39%** overall specialist absorption (**94.76%** LLM / **90.64%** MLLM), and **+33.95 pp** on 16K thinking reasoning over Base (`6.09` → **`40.04`**).

> **Covered Domains**: Math & Reasoning · SQL & Coding · OCR & Document Parsing · GUI · General Multimodal Reasoning

![Uni-Merge-Qwen3.5-2B-General-10in1 benchmark overview](assets/overview.png)

## Highlights

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 60.80 | **62.22** | **104.91%** (+1.42 pp) |
| LLM Specialist Absorption (4 owners) | — | — | **94.76%** |
| MLLM Specialist Absorption (2 owners) | — | — | **90.64%** |
| Overall Specialist Absorption (6 owners) | — | — | **93.39%** |
| 16K Thinking Reasoning (3-Bench Avg) | 6.09 | **40.04** | **+33.95 pp** |

- **General Retention (Common-8)**: Mean of `100 × Merged / Base` across 4 MLLM (`MMStar`, `MMMU`, `MMBench-EN`, `HallusionBench`) and 4 LLM (`IFEval`, `C-Eval`, `ARC-Challenge`, `BBH`) benchmarks.
- **Specialist Absorption (M/E)**: Mean of `100 × Merged / MaxPositiveExpert` across specialist benchmarks where at least one participating expert exceeds Base.
- **16K Thinking Reasoning**: Mean of `GPQA-Diamond` (198), `MATH-500` (500), and `LiveCodeBench` (175) under thinking mode (`enable_thinking=True`, `max_tokens=16,384`).

## UniMerge General-10in1 Family

| Model | Base | Method | Common-8 Ret. | LLM Abs. | MLLM Abs. | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Uni-Merge-Qwen3.5-9B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) | Qwen3.5-9B | CADS-Flow | **101.62%** | 108.81% | 98.64% | **102.71%** | 69.73% |
| [Uni-Merge-Qwen3.5-4B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) | Qwen3.5-4B | CADS-Flow | **113.73%** | 94.92% | 96.03% | **95.47%** | 57.06% |
| **Uni-Merge-Qwen3.5-2B-General-10in1** *(this repo)* | Qwen3.5-2B | CADS-Flow | **104.91%** | 94.76% | 90.64% | **93.39%** | 40.04% |

## Merged Experts (5 General LLM + 5 General MLLM)

All 10 participating specialists are fine-tuned from the same base checkpoint ([Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B)).

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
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

## Evaluation Results

### 1. General Benchmarks (Common-8)

Per-benchmark comparison between Base, participating experts (`Expert Mean` and `Best Expert`), and the merged checkpoint.

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 59.73 | 57.61 | 61.87 | 59.67 | 99.89% | 103.58% | 96.44% |
| MMMU | MLLM | 36.00 | 37.99 | 47.11 | **48.56** | **134.88%** | 127.81% | 103.07% |
| MMBench-EN | MLLM | 82.30 | 81.63 | 86.60 | **85.80** | **104.25%** | 105.11% | 99.08% |
| HallusionBench | MLLM | 68.03 | 66.93 | 68.66 | **69.72** | **102.47%** | 104.16% | 101.54% |
| IFEval | LLM | 68.02 | 52.59 | 67.84 | 52.31 | 76.90% | 99.47% | 77.11% |
| C-Eval | LLM | 54.09 | 51.05 | 60.03 | **57.21** | **105.77%** | 112.05% | 95.30% |
| ARC-Challenge | LLM | 80.46 | 78.95 | 83.62 | **81.57** | **101.38%** | 103.32% | 97.55% |
| BBH | LLM | 37.78 | 39.66 | 43.26 | **42.96** | **113.73%** | 108.33% | 99.31% |
| **MLLM-4 Average** | MLLM | 61.52 | 61.04 | 66.06 | **65.93** | **110.37%** | 110.17% | 100.03% |
| **LLM-4 Average** | LLM | 60.09 | 55.56 | 63.69 | **58.51** | **99.44%** | 105.79% | 92.32% |
| **Common-8 Average** | **All-8** | **60.80** | **58.30** | **64.87** | **62.22** | **104.91%** | **107.98%** | **96.17%** |

*All 10 participating experts are evaluated on all 8 Common-8 benchmarks (10/10 coverage).*

<details>
<summary>Per-expert Common-8 score matrix (10 experts × 8 benchmarks)</summary>

| Model | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-2B (Base)** | 59.73 | 36.00 | 82.30 | 68.03 | 68.02 | 54.09 | 80.46 | 37.78 | 100.00% |
| **Uni-Merge-Qwen3.5-2B-General-10in1 (Merged)** | **59.67** | **48.56** | **85.80** | **69.72** | **52.31** | **57.21** | **81.57** | **42.96** | **104.91%** |
| [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 61.40 | 30.33 | 80.60 | 67.19 | 39.19 | 17.09 | 71.67 | 42.52 | 84.32% |
| [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 59.60 | 32.00 | 81.30 | 67.93 | 66.17 | 55.20 | 80.89 | 37.78 | 98.40% |
| [qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | 54.60 | 34.56 | 78.80 | 66.98 | 57.30 | 54.53 | 74.74 | 38.52 | 95.19% |
| [Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | 61.87 | 37.44 | 82.80 | 68.03 | 67.84 | 54.75 | 81.40 | 40.44 | 102.17% |
| [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | 60.60 | 32.56 | 81.00 | 67.82 | 63.22 | 56.61 | 81.74 | 38.96 | 99.04% |
| [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | 59.73 | 47.11 | 86.60 | 68.14 | 57.67 | 60.03 | 83.62 | 41.93 | 105.87% |
| [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | 58.33 | 44.89 | 83.80 | 67.30 | 63.22 | 58.69 | 81.06 | 43.26 | 104.97% |
| [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | 52.67 | 43.44 | 82.50 | 68.66 | 19.78 | 57.13 | 79.61 | 37.04 | 92.71% |
| [Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | 58.27 | 45.78 | 84.70 | 65.09 | 52.13 | 55.57 | 80.46 | 42.07 | 101.76% |
| [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | 49.00 | 31.78 | 74.20 | 62.15 | 39.37 | 40.94 | 74.32 | 34.07 | 83.49% |

</details>

### 2. LLM Specialist Absorption (Per-Benchmark Breakdown)

Each row compares the merged model against the strongest participating LLM specialist on that benchmark (`M / E`).

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 20.70 | 76.04 | **79.76** | +59.06 pp | **104.89%** |
| MMLU | [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 33.47 | 68.07 | **69.82** | +36.35 pp | **102.58%** |
| HumanEval+ | [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 51.83 | 53.66 | 48.17 | -3.66 pp | 89.77% |
| LiveCodeBench (16K) | [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 1.71 | 18.86 | **15.43** | +13.71 pp | 81.82% |
| **LLM Absorption (Positive Owners Mean)** | **4 benchmarks** | — | — | — | — | **94.76%** |
| IFEval † | [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | 68.02 | 63.22 | 52.31 | -15.71 pp | 82.74% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer average.

### 3. MLLM Specialist Absorption (Per-Benchmark Breakdown)

Each row compares the merged model against the strongest participating MLLM specialist on that benchmark (`M / E`).

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| ThaiOCRBench | [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | 28.33 | 60.81 | **49.73** | +21.40 pp | 81.78% |
| TurkishOCR-Bench | [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | 79.37 | 93.83 | **93.37** | +14.00 pp | 99.50% |
| **MLLM Absorption (Positive Owners Mean)** | **2 benchmarks** | — | — | — | — | **90.64%** |
| ScreenSpot-Pro † | [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | 24.48 | 22.33 | 22.33 | -2.15 pp | 99.99% |
| olmOCR-Bench † | [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | 46.96 | 46.67 | 49.15 | +2.19 pp | 105.31% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer average.

### 4. Full Per-Expert Specialist Breakdown (All 10 Experts)

| Expert | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | LLM | Math & Reasoning | GSM8K | 20.70 | 76.04 | **79.76** | 104.89% | **103.73%** |
|  |  |  | MMLU | 33.47 | 68.07 | **69.82** | 102.58% |  |
| [tmax-2b](https://huggingface.co/allenai/tmax-2b) | LLM | Code | HumanEval+ | 51.83 | 53.66 | 48.17 | 89.77% | **85.80%** |
|  |  |  | LiveCodeBench (16K) | 1.71 | 18.86 | **15.43** | 81.82% |  |
| [qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | LLM | SQL & Code | HumanEval+ † | 51.83 | 37.80 | 48.17 | 127.44% | — † |
| [Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | LLM | General Reasoning | GSM8K | 20.70 | 63.08 | **79.76** | 126.44% | **126.44%** |
| [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | LLM | Code & Instruction Following | HumanEval+ † | 51.83 | 50.00 | 48.17 | 96.34% | — † |
|  |  |  | IFEval † | 68.02 | 63.22 | 52.31 | 82.74% |  |
| [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | MLLM | GUI Grounding & OCR | ScreenSpot-Pro † | 24.48 | 22.33 | 22.33 | 99.99% | — † |
| [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | MLLM | Thai & Document OCR | ThaiOCRBench | 28.33 | 60.81 | **49.73** | 81.78% | **81.78%** |
|  |  |  | olmOCR-Bench † | 46.96 | 44.94 | **49.15** | 109.36% |  |
| [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | MLLM | Document OCR | olmOCR-Bench † | 46.96 | 46.67 | **49.15** | 105.31% | — † |
| [Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | MLLM | Document Parsing | olmOCR-Bench † | 46.96 | 42.46 | **49.15** | 115.75% | — † |
| [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | MLLM | Turkish OCR | TurkishOCR-Bench | 79.37 | 93.83 | **93.37** | 99.50% | **99.50%** |

† Single expert scored at or below Base on this benchmark under the unified evaluation harness; excluded from the per-expert positive-transfer average.

### 5. 16K Thinking Reasoning Benchmarks

Evaluated with `enable_thinking=True` and `max_tokens=16,384` against [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B).

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 4.55 | **38.89** | **+34.34 pp** |
| MATH-500 | 500 | 12.00 | **65.80** | **+53.80 pp** |
| LiveCodeBench | 175 | 1.71 | **15.43** | **+13.71 pp** |
| **3-Bench Average** | **873** | **6.09** | **40.04** | **+33.95 pp** |

## Merge Specifications

| Item | Value |
| :--- | :--- |
| Release series | General-10in1 (General-Domain Primary Release) |
| Base model | [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 10 (5 General LLM + 5 General MLLM) |
| Merge algorithm | CADS-Flow (training-free activation-calibrated merging) |
| Calibration budget | 192 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · Single `model.safetensors` file (4.55 GB, 632 tensors) |
| License | Apache-2.0 |

## Quick Start

### Inference with `transformers`

```python
import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

model_id = "inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1"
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
vllm serve inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1 --dtype bfloat16 --max-model-len 20480
```

## Acknowledgements & License

This checkpoint is built on [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) and merges ten open-source community checkpoints listed above. We thank the Qwen team and all upstream model authors for making their weights openly available.

Released under the **Apache-2.0** license (all 10 participating specialists and Base are Apache-2.0), subject to the respective upstream licenses of the merged community checkpoints.
