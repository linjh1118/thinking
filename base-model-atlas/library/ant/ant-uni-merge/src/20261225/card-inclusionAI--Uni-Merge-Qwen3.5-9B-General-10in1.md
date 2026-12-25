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
- arxiv:2612.38977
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

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [📄 Paper (arXiv:2612.38977)](https://arxiv.org/abs/2612.38977) · [PDF](https://arxiv.org/pdf/2612.38977) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) · **9B** · [4B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) · [2B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) · [0.8B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-0.8B-General-10in1) · [Domain-Mix 16-in-1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) · [✉️ Contact](mailto:yanhong.sjtu@gmail.com)

**Standing on the shoulders of open-source giants**, **Uni-Merge-Qwen3.5-9B-General-10in1** fuses **10 open-source general specialists (5 LLM + 5 MLLM)** built on [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) into a single `bfloat16` model via **CADS-Flow** — zero retraining, zero inference overhead. Headline gains over Base: **MATH-500** `51.2 → 87.4` (**+36.2**), **GSM8K** `69.8 → 96.1` (**+26.3**), **LiveCodeBench** `26.9 → 48.6` (**+21.7**), **MMLU** `67.2 → 86.5` (**+19.3**).

## Highlights (Gains vs Base)

### General Benchmarks (Common-8)

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMStar | 67.53 | **70.80** | **+3.27** |
| IFEval | 82.62 | **84.47** | **+1.85** |
| MMMU | 57.78 | **59.56** | **+1.78** |
| MMBench-EN | 89.90 | **90.70** | **+0.80** |
| BBH | 52.44 | **53.19** | **+0.75** |
| C-Eval | 77.27 | **78.01** | **+0.74** |
| ARC-Challenge | 94.20 | **94.28** | **+0.08** |
| **Common-8 Improved Avg (7 benchmarks)** | **74.53** | **75.86** | **+1.32** |

### Specialist Benchmarks

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 69.75 | **96.06** | **+26.31** |
|  | MMLU | 67.23 | **86.53** | **+19.30** |
| **MLLM General** | HR-Bench-4K | 72.62 | **79.50** | **+6.88** |
|  | Jev-Decisions | 55.40 | **61.00** | **+5.60** |
|  | ScreenSpot-Pro | 41.75 | **45.67** | **+3.92** |
|  | ZoomBench | 48.70 | **52.49** | **+3.79** |
|  | olmOCR-Bench | 49.62 | **52.40** | **+2.78** |
|  | vstar | 81.68 | **83.77** | **+2.09** |
| **16K Thinking** | MATH-500 | 51.20 | **87.40** | **+36.20** |
|  | LiveCodeBench | 26.86 | **48.57** | **+21.71** |
|  | GPQA-Diamond | 60.10 | **73.23** | **+13.13** |
| **Specialist Improved Avg** | **11 benchmarks** | **56.81** | **69.69** | **+12.88** |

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

## Retention & Absorption Summary (by Category)

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **101.62%** (`74.50 → 75.60`, `+1.10`) |
| **Specialist Benchmarks** | LLM General Absorption | **108.81%** |
|  | MLLM General Absorption | **98.64%** |
|  | Overall Specialist Absorption | **102.71%** |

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
