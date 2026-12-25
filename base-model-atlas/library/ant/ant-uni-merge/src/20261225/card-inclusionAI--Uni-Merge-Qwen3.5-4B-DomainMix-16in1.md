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
- arxiv:2612.38977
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

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [📄 Paper (arXiv:2612.38977)](https://arxiv.org/abs/2612.38977) · [PDF](https://arxiv.org/pdf/2612.38977) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) · [9B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) · **4B** · [2B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) · [0.8B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-0.8B-DomainMix-16in1) · [General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) · [✉️ Contact](mailto:yanhong.sjtu@gmail.com)

**Standing on the shoulders of open-source giants**, **Uni-Merge-Qwen3.5-4B-DomainMix-16in1** fuses **16 open-source specialists (10 General + 6 Vertical)** built on [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) into a single `bfloat16` model via **CADS-Flow** — zero retraining, zero inference overhead. Headline gains over Base: **MATH-500** `50.4 → 79.0` (**+28.6**), **MMLU** `57.0 → 83.0` (**+26.0**), **GSM8K** `75.4 → 94.0` (**+18.7**), **MMMU** `40.4 → 56.3` (**+15.9**).

## Highlights (Gains vs Base)

### General Benchmarks (Common-8)

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMMU | 40.44 | **56.33** | **+15.89** |
| BBH | 48.89 | **62.81** | **+13.92** |
| HallusionBench | 66.14 | **74.34** | **+8.20** |
| C-Eval | 69.69 | **73.25** | **+3.56** |
| MMBench-EN | 87.50 | **89.90** | **+2.40** |
| MMStar | 65.87 | **68.07** | **+2.20** |
| ARC-Challenge | 90.78 | **92.75** | **+1.97** |
| **Common-8 Improved Avg (7 benchmarks)** | **67.04** | **73.92** | **+6.88** |

### Specialist Benchmarks

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | MMLU | 56.98 | **83.02** | **+26.04** |
|  | GSM8K | 75.36 | **94.01** | **+18.65** |
|  | Jev-Decisions | 56.00 | **65.60** | **+9.60** |
| **LLM Vertical** | AfriMMLU | 38.80 | **44.00** | **+5.20** |
|  | BLUEX | 67.60 | **72.60** | **+5.00** |
|  | MedMCQA | 65.90 | **66.20** | **+0.30** |
| **MLLM General** | ZoomBench | 46.56 | **50.95** | **+4.39** |
|  | olmOCR-Bench | 44.51 | **47.89** | **+3.38** |
|  | HR-Bench-4K | 72.62 | **75.62** | **+3.00** |
|  | vstar | 79.58 | **80.63** | **+1.05** |
| **MLLM Vertical** | EmbSpatial | 68.60 | **79.60** | **+11.00** |
|  | Chinese-EcomQA | 72.25 | **79.19** | **+6.94** |
|  | VQA-RAD | 54.77 | **56.32** | **+1.55** |
| **16K Thinking** | MATH-500 | 50.40 | **79.00** | **+28.60** |
|  | LiveCodeBench | 28.00 | **30.86** | **+2.86** |
| **Specialist Improved Avg** | **15 benchmarks** | **58.53** | **67.03** | **+8.50** |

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

## Retention & Absorption Summary (by Category)

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **110.62%** (`68.95 → 74.09`, `+5.14`) |
| **Specialist Benchmarks** | LLM General Absorption | **94.11%** |
|  | LLM Vertical Absorption | **106.71%** |
|  | MLLM General Absorption | **94.77%** |
|  | MLLM Vertical Absorption | **105.66%** |
|  | Overall Specialist Absorption | **98.35%** |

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

## Citation

If you use this model or the Uni-merge toolkit, please cite:

```bibtex
@article{hong2026calibflow,
  title   = {{CalibFlow}: Self-Calibrated Spectral Flow for Training-Free Model Merging},
  author  = {Yan Hong and Ziheng Peng and Yujie Zhou and Zhihao Chen and Jun Lan and Huijia Zhu and Weiqiang Wang and Jianfu Zhang},
  journal = {arXiv preprint arXiv:2612.38977},
  year    = {2026},
  url     = {https://arxiv.org/abs/2612.38977}
}

@misc{unimerge2026,
  title = {{Uni-merge}: Unified Training-Free Model Merging Toolkit for {LLMs} and {MLLMs}},
  year  = {2026},
  url   = {https://github.com/inclusionAI/Uni-merge}
}
```

## Contact

For questions, feedback, or research collaboration, please open an issue on [GitHub](https://github.com/inclusionAI/Uni-merge/issues) or contact **Yan Hong** at [yanhong.sjtu@gmail.com](mailto:yanhong.sjtu@gmail.com).
