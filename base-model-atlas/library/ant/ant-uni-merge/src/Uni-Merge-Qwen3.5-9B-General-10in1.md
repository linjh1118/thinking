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
  - 9b
  - general-10in1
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
---

# Uni-Merge-Qwen3.5-9B-General-10in1

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) · **9B** · [4B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) · [2B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) · [Domain-Mix 16-in-1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1)

**Uni-Merge-Qwen3.5-9B-General-10in1** merges **10 vetted open-source general-domain specialists (5 LLM + 5 MLLM)** built on [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) into a single `bfloat16` checkpoint using training-free **CADS-Flow**. It achieves **101.62%** Common-8 general retention (`+1.11 pp`), **102.71%** overall specialist absorption (**108.81%** LLM / **98.64%** MLLM), and **+23.68 pp** on 16K thinking reasoning over Base (`46.05` → **`69.73`**).

> **Covered Domains**: Math & Reasoning · Coding · Instruction Following · GUI Grounding · OCR · Structured Output · Spatial Reasoning

![Uni-Merge-Qwen3.5-9B-General-10in1 benchmark overview](assets/overview.png)

## Highlights

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 74.50 | **75.60** | **101.62%** (+1.11 pp) |
| LLM Specialist Absorption (4 owners) | — | — | **108.81%** |
| MLLM Specialist Absorption (6 owners) | — | — | **98.64%** |
| Overall Specialist Absorption (10 owners) | — | — | **102.71%** |
| 16K Thinking Reasoning (3-Bench Avg) | 46.05 | **69.73** | **+23.68 pp** |

- **General Retention (Common-8)**: Mean of `100 × Merged / Base` across 4 MLLM (`MMStar`, `MMMU`, `MMBench-EN`, `HallusionBench`) and 4 LLM (`IFEval`, `C-Eval`, `ARC-Challenge`, `BBH`) benchmarks.
- **Specialist Absorption (M/E)**: Mean of `100 × Merged / MaxPositiveExpert` across specialist benchmarks where at least one participating expert exceeds Base.
- **16K Thinking Reasoning**: Mean of `GPQA-Diamond` (198), `MATH-500` (500), and `LiveCodeBench` (175) under thinking mode (`enable_thinking=True`, `max_tokens=16,384`).

## UniMerge General-10in1 Family

| Model | Base | Method | Common-8 Ret. | LLM Abs. | MLLM Abs. | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| **Uni-Merge-Qwen3.5-9B-General-10in1** *(this repo)* | Qwen3.5-9B | CADS-Flow | **101.62%** | 108.81% | 98.64% | **102.71%** | 69.73% |
| [Uni-Merge-Qwen3.5-4B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) | Qwen3.5-4B | CADS-Flow | **113.73%** | 94.92% | 96.03% | **95.47%** | 57.06% |
| [Uni-Merge-Qwen3.5-2B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) | Qwen3.5-2B | CADS-Flow | **104.91%** | 94.76% | 90.64% | **93.39%** | 40.04% |

## Merged Experts (5 General LLM + 5 General MLLM)

All 10 participating specialists are fine-tuned from the same base checkpoint ([Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B)).

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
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

## Evaluation Results

### 1. General Benchmarks (Common-8)

Per-benchmark comparison between Base, participating experts (`Expert Mean` and `Best Expert`), and the merged checkpoint.

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 67.53 | 65.97 | 70.20 | **70.80** | **104.84%** | 107.33% | 100.85% |
| MMMU | MLLM | 57.78 | 57.34 | 59.89 | **59.56** | **103.08%** | 103.85% | 99.44% |
| MMBench-EN | MLLM | 89.90 | 89.04 | 90.50 | **90.70** | **100.89%** | 101.86% | 100.22% |
| HallusionBench | MLLM | 74.24 | 73.28 | 75.71 | 73.82 | 99.43% | 100.73% | 97.50% |
| IFEval | LLM | 82.62 | 80.20 | 85.40 | **84.47** | **102.24%** | 105.32% | 98.91% |
| C-Eval | LLM | 77.27 | 75.04 | 78.97 | **78.01** | **100.96%** | 103.96% | 98.78% |
| ARC-Challenge | LLM | 94.20 | 94.26 | 94.88 | **94.28** | **100.09%** | 100.03% | 99.37% |
| BBH | LLM | 52.44 | 52.19 | 57.19 | **53.19** | **101.41%** | 101.90% | 93.00% |
| **MLLM-4 Average** | MLLM | 72.36 | 71.41 | 74.08 | **73.72** | **102.06%** | 103.44% | 99.50% |
| **LLM-4 Average** | LLM | 76.63 | 75.42 | 79.11 | **77.49** | **101.18%** | 102.80% | 97.52% |
| **Common-8 Average** | **All-8** | **74.50** | **73.42** | **76.59** | **75.60** | **101.62%** | **103.12%** | **98.51%** |

*All 10 participating experts are evaluated on all 8 Common-8 benchmarks (10/10 coverage).*

<details>
<summary>Per-expert Common-8 score matrix (10 experts × 8 benchmarks)</summary>

| Model | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-9B (Base)** | 67.53 | 57.78 | 89.90 | 74.24 | 82.62 | 77.27 | 94.20 | 52.44 | 100.00% |
| **Uni-Merge-Qwen3.5-9B-General-10in1 (Merged)** | **70.80** | **59.56** | **90.70** | **73.82** | **84.47** | **78.01** | **94.28** | **53.19** | **101.62%** |
| [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 70.20 | 49.67 | 88.50 | 71.29 | 66.54 | 52.45 | 93.60 | 50.07 | 90.96% |
| [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | 68.80 | 57.89 | 90.20 | 73.29 | 82.07 | 78.16 | 94.45 | 52.15 | 100.16% |
| [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | 68.67 | 58.67 | 90.30 | 73.61 | 85.40 | 77.64 | 94.37 | 53.33 | 101.07% |
| [Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | 66.53 | 58.78 | 89.80 | 70.66 | 83.55 | 76.30 | 94.28 | 54.52 | 99.90% |
| [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | 67.53 | 57.78 | 90.10 | 73.61 | 82.07 | 77.19 | 94.37 | 52.44 | 99.85% |
| [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | 68.47 | 55.44 | 90.30 | 75.71 | 81.52 | 77.64 | 93.52 | 51.11 | 99.46% |
| [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | 45.27 | 59.89 | 90.50 | 73.71 | 80.59 | 78.97 | 94.88 | 57.19 | 97.52% |
| [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | 67.80 | 57.22 | 89.50 | 74.45 | 79.67 | 76.89 | 94.11 | 45.63 | 97.77% |
| [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | 68.20 | 59.33 | 80.90 | 73.50 | 78.00 | 77.79 | 94.62 | 50.81 | 98.14% |
| [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 68.20 | 58.78 | 90.30 | 72.98 | 82.62 | 77.34 | 94.37 | 54.67 | 100.75% |

</details>

### 2. LLM Specialist Absorption (Per-Benchmark Breakdown)

Each row compares the merged model against the strongest participating LLM specialist on that benchmark (`M / E`).

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | 69.75 | 94.54 | **96.06** | +26.31 pp | **101.60%** |
| MMLU | [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 67.23 | 83.58 | **86.53** | +19.30 pp | **103.53%** |
| LiveCodeBench (16K) | [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 26.86 | 37.14 | **48.57** | +21.71 pp | **130.77%** |
| IFEval | [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | 82.62 | 85.03 | **84.47** | +1.85 pp | 99.35% |
| **LLM Absorption (Positive Owners Mean)** | **4 benchmarks** | — | — | — | — | **108.81%** |
| HumanEval+ † | [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | 82.32 | 78.66 | 73.78 | -8.54 pp | 93.80% |

† No participating specialist exceeded Base on this benchmark under our unified evaluation harness; reported for completeness and excluded from the headline positive-transfer average.

### 3. MLLM Specialist Absorption (Per-Benchmark Breakdown)

Each row compares the merged model against the strongest participating MLLM specialist on that benchmark (`M / E`).

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| ScreenSpot-Pro | [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | 41.75 | 46.43 | **45.67** | +3.92 pp | 98.37% |
| vstar | [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | 81.68 | 82.72 | **83.77** | +2.09 pp | **101.27%** |
| olmOCR-Bench | [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | 49.62 | 53.08 | **52.40** | +2.78 pp | 98.72% |
| Jev-Decisions | [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | 55.40 | 65.80 | **61.00** | +5.60 pp | 92.71% |
| ZoomBench | [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 48.70 | 53.08 | **52.49** | +3.79 pp | 98.88% |
| HR-Bench-4K | [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 72.62 | 78.00 | **79.50** | +6.88 pp | **101.92%** |
| **MLLM Absorption (Positive Owners Mean)** | **6 benchmarks** | — | — | — | — | **98.64%** |

### 4. Full Per-Expert Specialist Breakdown (All 10 Experts)

| Expert | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | LLM | Code & Reasoning | GSM8K | 69.75 | 94.24 | **96.06** | 101.93% | **112.07%** |
|  |  |  | MMLU | 67.23 | 83.58 | **86.53** | 103.53% |  |
|  |  |  | HumanEval+ † | 82.32 | 73.17 | 73.78 | 100.83% |  |
|  |  |  | LiveCodeBench (16K) | 26.86 | 37.14 | **48.57** | 130.77% |  |
| [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | LLM | Math & Reasoning | GSM8K | 69.75 | 94.54 | **96.06** | 101.60% | **103.27%** |
|  |  |  | MMLU | 67.23 | 82.46 | **86.53** | 104.94% |  |
| [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | LLM | Instruction Following | IFEval | 82.62 | 85.03 | **84.47** | 99.35% | **99.35%** |
| [Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | LLM | General Reasoning | GSM8K | 69.75 | 93.56 | **96.06** | 102.67% | **102.72%** |
|  |  |  | MMLU | 67.23 | 82.88 | **86.53** | 104.40% |  |
|  |  |  | IFEval | 82.62 | 83.55 | **84.47** | 101.10% |  |
| [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | LLM | Code | HumanEval+ † | 82.32 | 78.66 | 73.78 | 93.80% | — † |
|  |  |  | LiveCodeBench (16K) † | 26.86 | 26.29 | **48.57** | 184.78% |  |
| [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | MLLM | GUI Grounding | ScreenSpot-Pro † | 41.75 | 36.37 | **45.67** | 125.56% | **100.96%** |
|  |  |  | vstar | 81.68 | 82.72 | **83.77** | 101.27% |  |
|  |  |  | olmOCR-Bench | 49.62 | 52.06 | **52.40** | 100.65% |  |
| [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | MLLM | Structured Output | Jev-Decisions | 55.40 | 65.80 | **61.00** | 92.71% | **99.28%** |
|  |  |  | ScreenSpot-Pro | 41.75 | 43.14 | **45.67** | 105.86% |  |
| [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | MLLM | OCR & GUI Grounding | olmOCR-Bench | 49.62 | 53.08 | **52.40** | 98.72% | **98.72%** |
|  |  |  | ScreenSpot-Pro † | 41.75 | 38.01 | **45.67** | 120.15% |  |
| [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | MLLM | GUI Grounding | ScreenSpot-Pro | 41.75 | 46.43 | **45.67** | 98.37% | **98.37%** |
| [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | MLLM | Spatial Reasoning | ZoomBench | 48.70 | 53.08 | **52.49** | 98.88% | **100.91%** |
|  |  |  | vstar | 81.68 | 82.20 | **83.77** | 101.91% |  |
|  |  |  | HR-Bench-4K | 72.62 | 78.00 | **79.50** | 101.92% |  |

† Single expert scored at or below Base on this benchmark under the unified evaluation harness; excluded from the per-expert positive-transfer average.

### 5. 16K Thinking Reasoning Benchmarks

Evaluated with `enable_thinking=True` and `max_tokens=16,384` against [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B).

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 60.10 | **73.23** | **+13.13 pp** |
| MATH-500 | 500 | 51.20 | **87.40** | **+36.20 pp** |
| LiveCodeBench | 175 | 26.86 | **48.57** | **+21.71 pp** |
| **3-Bench Average** | **873** | **46.05** | **69.73** | **+23.68 pp** |

## Merge Specifications

| Item | Value |
| :--- | :--- |
| Release series | General-10in1 (General-Domain Primary Release) |
| Base model | [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 10 (5 General LLM + 5 General MLLM) |
| Merge algorithm | CADS-Flow (training-free activation-calibrated merging) |
| Calibration budget | 192 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · 5 sharded `safetensors` files (19.31 GB, 775 tensors) |
| License | Apache-2.0 |

## Quick Start

### Inference with `transformers`

```python
import torch
from transformers import AutoModelForImageTextToText, AutoProcessor

model_id = "inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1"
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
vllm serve inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1 --dtype bfloat16 --max-model-len 20480
```

## Acknowledgements & License

This checkpoint is built on [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) and merges ten open-source community checkpoints listed above. We thank the Qwen team and all upstream model authors for making their weights openly available.

Released under the **Apache-2.0** license, subject to the respective upstream licenses of the merged community checkpoints (including **MIT** for [`ornith-ai/Ornith-1.5-9B`](https://huggingface.co/ornith-ai/Ornith-1.5-9B) and [`microsoft/Sico-GUI-9B`](https://huggingface.co/microsoft/Sico-GUI-9B)). Note that `inclusionAI/ZoomGain-9B` and `ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200` do not declare an explicit checkpoint license tag upstream.
