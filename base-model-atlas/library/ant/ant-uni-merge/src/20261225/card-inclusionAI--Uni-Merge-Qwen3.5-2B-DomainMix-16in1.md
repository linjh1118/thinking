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
- arxiv:2612.38977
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

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [📄 Paper (arXiv:2612.38977)](https://arxiv.org/abs/2612.38977) · [PDF](https://arxiv.org/pdf/2612.38977) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) · [9B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) · [4B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) · **2B** · [0.8B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-0.8B-DomainMix-16in1) · [General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) · [✉️ Contact](mailto:yanhong.sjtu@gmail.com)

**Standing on the shoulders of open-source giants**, **Uni-Merge-Qwen3.5-2B-DomainMix-16in1** fuses **16 open-source specialists (10 General + 6 Vertical)** built on [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) into a single `bfloat16` model via **ModuleFit** — zero retraining, zero inference overhead. Headline gains over Base: **GSM8K** `20.7 → 81.0` (**+60.3**), **MATH-500** `12.0 → 57.8` (**+45.8**), **MMLU** `33.5 → 65.3` (**+31.9**), **GPQA-Diamond** `4.5 → 21.2` (**+16.7**).

## Highlights (Gains vs Base)

### General Benchmarks (Common-8)

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMMU | 36.00 | **43.44** | **+7.44** |
| BBH | 37.78 | **42.67** | **+4.89** |
| C-Eval | 54.09 | **57.73** | **+3.64** |
| MMBench-EN | 82.30 | **84.90** | **+2.60** |
| MMStar | 59.73 | **62.27** | **+2.54** |
| ARC-Challenge | 80.46 | **81.14** | **+0.68** |
| HallusionBench | 68.03 | **68.66** | **+0.63** |
| **Common-8 Improved Avg (7 benchmarks)** | **59.77** | **62.97** | **+3.20** |

### Specialist Benchmarks

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 20.70 | **80.97** | **+60.27** |
|  | MMLU | 33.47 | **65.33** | **+31.86** |
| **LLM Vertical** | MedMCQA | 47.80 | **51.50** | **+3.70** |
| **MLLM General** | ThaiOCRBench | 28.33 | **42.46** | **+14.13** |
|  | olmOCR-Bench | 46.96 | **49.56** | **+2.60** |
|  | TurkishOCR-Bench | 79.37 | **81.20** | **+1.83** |
|  | ScreenSpot-Pro | 24.48 | **24.60** | **+0.12** |
| **MLLM Vertical** | VQA-RAD | 49.67 | **56.32** | **+6.65** |
|  | PathVQA | 32.50 | **39.00** | **+6.50** |
|  | Chinese-EcomQA | 69.36 | **73.41** | **+4.05** |
|  | EmbSpatial | 64.70 | **68.50** | **+3.80** |
| **16K Thinking** | MATH-500 | 12.00 | **57.80** | **+45.80** |
|  | GPQA-Diamond | 4.55 | **21.21** | **+16.66** |
|  | LiveCodeBench | 1.71 | **13.71** | **+12.00** |
| **Specialist Improved Avg** | **14 benchmarks** | **36.83** | **51.83** | **+15.00** |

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

## Retention & Absorption Summary (by Category)

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **105.48%** (`60.80 → 63.12`, `+2.32`) |
| **Specialist Benchmarks** | LLM General Absorption | **91.52%** |
|  | LLM Vertical Absorption | **90.37%** |
|  | MLLM General Absorption | **78.18%** |
|  | MLLM Vertical Absorption | **98.90%** |
|  | Overall Specialist Absorption | **91.47%** |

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
