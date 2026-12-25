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
- arxiv:2612.38977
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

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [📄 Paper (arXiv:2612.38977)](https://arxiv.org/abs/2612.38977) · [PDF](https://arxiv.org/pdf/2612.38977) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) · [9B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) · **4B** · [2B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) · [0.8B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-0.8B-General-10in1) · [Domain-Mix 16-in-1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) · [✉️ Contact](mailto:yanhong.sjtu@gmail.com)

**Standing on the shoulders of open-source giants**, **Uni-Merge-Qwen3.5-4B-General-10in1** fuses **10 open-source general specialists (5 LLM + 5 MLLM)** built on [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) into a single `bfloat16` model via **CADS-Flow** — zero retraining, zero inference overhead. Headline gains over Base: **MATH-500** `50.4 → 80.4` (**+30.0**), **MMLU** `57.0 → 80.3` (**+23.4**), **MMMU** `40.4 → 60.7` (**+20.2**), **GSM8K** `75.4 → 94.2` (**+18.9**).

## Highlights (Gains vs Base)

### General Benchmarks (Common-8)

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMMU | 40.44 | **60.67** | **+20.23** |
| BBH | 48.89 | **67.41** | **+18.52** |
| HallusionBench | 66.14 | **74.03** | **+7.89** |
| C-Eval | 69.69 | **74.52** | **+4.83** |
| ARC-Challenge | 90.78 | **93.69** | **+2.91** |
| MMBench-EN | 87.50 | **90.20** | **+2.70** |
| MMStar | 65.87 | **68.07** | **+2.20** |
| **Common-8 Improved Avg (7 benchmarks)** | **67.04** | **75.51** | **+8.47** |

### Specialist Benchmarks

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | MMLU | 56.98 | **80.35** | **+23.37** |
|  | GSM8K | 75.36 | **94.24** | **+18.88** |
|  | Jev-Decisions | 56.00 | **70.80** | **+14.80** |
| **MLLM General** | ZoomBench | 46.56 | **52.96** | **+6.40** |
|  | olmOCR-Bench | 44.51 | **48.87** | **+4.36** |
|  | vstar | 79.58 | **81.68** | **+2.10** |
|  | HR-Bench-4K | 72.62 | **74.25** | **+1.63** |
| **16K Thinking** | MATH-500 | 50.40 | **80.40** | **+30.00** |
|  | LiveCodeBench | 28.00 | **33.71** | **+5.71** |
| **Specialist Improved Avg** | **9 benchmarks** | **56.67** | **68.58** | **+11.92** |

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

## Retention & Absorption Summary (by Category)

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **113.73%** (`68.95 → 75.68`, `+6.73`) |
| **Specialist Benchmarks** | LLM General Absorption | **94.92%** |
|  | MLLM General Absorption | **96.03%** |
|  | Overall Specialist Absorption | **95.47%** |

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
