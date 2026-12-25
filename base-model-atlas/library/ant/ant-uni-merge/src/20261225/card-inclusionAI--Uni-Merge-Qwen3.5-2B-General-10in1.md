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
- arxiv:2612.38977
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

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [📄 Paper (arXiv:2612.38977)](https://arxiv.org/abs/2612.38977) · [PDF](https://arxiv.org/pdf/2612.38977) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) · [9B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) · [4B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) · **2B** · [0.8B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-0.8B-General-10in1) · [Domain-Mix 16-in-1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) · [✉️ Contact](mailto:yanhong.sjtu@gmail.com)

**Standing on the shoulders of open-source giants**, **Uni-Merge-Qwen3.5-2B-General-10in1** fuses **10 open-source general specialists (5 LLM + 5 MLLM)** built on [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) into a single `bfloat16` model via **CADS-Flow** — zero retraining, zero inference overhead. Headline gains over Base: **GSM8K** `20.7 → 79.8` (**+59.1**), **MATH-500** `12.0 → 65.8` (**+53.8**), **MMLU** `33.5 → 69.8` (**+36.3**), **GPQA-Diamond** `4.5 → 38.9` (**+34.3**).

## Highlights (Gains vs Base)

### General Benchmarks (Common-8)

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMMU | 36.00 | **48.56** | **+12.56** |
| BBH | 37.78 | **42.96** | **+5.18** |
| MMBench-EN | 82.30 | **85.80** | **+3.50** |
| C-Eval | 54.09 | **57.21** | **+3.12** |
| HallusionBench | 68.03 | **69.72** | **+1.69** |
| ARC-Challenge | 80.46 | **81.57** | **+1.11** |
| **Common-8 Improved Avg (6 benchmarks)** | **59.78** | **64.30** | **+4.53** |

### Specialist Benchmarks

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 20.70 | **79.76** | **+59.06** |
|  | MMLU | 33.47 | **69.82** | **+36.35** |
| **MLLM General** | ThaiOCRBench | 28.33 | **49.73** | **+21.40** |
|  | TurkishOCR-Bench | 79.37 | **93.37** | **+14.00** |
|  | olmOCR-Bench | 46.96 | **49.15** | **+2.19** |
| **16K Thinking** | MATH-500 | 12.00 | **65.80** | **+53.80** |
|  | GPQA-Diamond | 4.55 | **38.89** | **+34.34** |
|  | LiveCodeBench | 1.71 | **15.43** | **+13.72** |
| **Specialist Improved Avg** | **8 benchmarks** | **28.39** | **57.74** | **+29.36** |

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

## Retention & Absorption Summary (by Category)

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **104.91%** (`60.80 → 62.22`, `+1.42`) |
| **Specialist Benchmarks** | LLM General Absorption | **94.76%** |
|  | MLLM General Absorption | **90.64%** |
|  | Overall Specialist Absorption | **93.39%** |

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
