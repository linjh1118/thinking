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
- arxiv:2612.38977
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

[🌐 Project Page](https://www.inclusion-ai.org/Uni-merge/) · [🧰 GitHub Toolkit](https://github.com/inclusionAI/Uni-merge) · [📄 Paper (arXiv:2612.38977)](https://arxiv.org/abs/2612.38977) · [PDF](https://arxiv.org/pdf/2612.38977) · [🤗 Collection](https://huggingface.co/collections/inclusionAI/uni-merge) · [Base: Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) · **9B** · [4B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) · [2B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) · [0.8B](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-0.8B-DomainMix-16in1) · [General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) · [✉️ Contact](mailto:yanhong.sjtu@gmail.com)

**Standing on the shoulders of open-source giants**, **Uni-Merge-Qwen3.5-9B-DomainMix-16in1** fuses **16 open-source specialists (10 General + 6 Vertical)** built on [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) into a single `bfloat16` model via **CalibFlow (λ_gen=1.0, 2-Pass)** — zero retraining, zero inference overhead. Headline gains over Base: **MATH-500** `51.2 → 81.0` (**+29.8**), **GSM8K** `69.8 → 95.4` (**+25.6**), **MMLU** `67.2 → 84.6` (**+17.4**), **LiveCodeBench** `26.9 → 38.3` (**+11.4**).

## Highlights (Gains vs Base)

### General Benchmarks (Common-8)

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMStar | 67.53 | **70.53** | **+3.00** |
| MMMU | 57.78 | **60.33** | **+2.55** |
| BBH | 52.44 | **53.78** | **+1.34** |
| MMBench-EN | 89.90 | **90.60** | **+0.70** |
| C-Eval | 77.27 | **77.86** | **+0.59** |
| **Common-8 Improved Avg (5 benchmarks)** | **68.98** | **70.62** | **+1.64** |

### Specialist Benchmarks

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 69.75 | **95.38** | **+25.63** |
|  | MMLU | 67.23 | **84.63** | **+17.40** |
| **LLM Vertical** | AfriMMLU | 41.80 | **50.00** | **+8.20** |
|  | FLORES-200 | 60.55 | **62.13** | **+1.58** |
| **MLLM General** | Jev-Decisions | 55.40 | **66.50** | **+11.10** |
|  | HR-Bench-4K | 72.62 | **78.63** | **+6.01** |
|  | ScreenSpot-Pro | 41.75 | **46.87** | **+5.12** |
|  | ZoomBench | 48.70 | **51.66** | **+2.96** |
|  | olmOCR-Bench | 49.62 | **50.40** | **+0.78** |
| **MLLM Vertical** | EmbSpatial | 70.40 | **81.60** | **+11.20** |
|  | Chinese-EcomQA | 74.57 | **77.46** | **+2.89** |
|  | PathVQA | 36.90 | **37.30** | **+0.40** |
| **16K Thinking** | MATH-500 | 51.20 | **81.00** | **+29.80** |
|  | LiveCodeBench | 26.86 | **38.29** | **+11.43** |
| **Specialist Improved Avg** | **14 benchmarks** | **54.81** | **64.42** | **+9.61** |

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

## Retention & Absorption Summary (by Category)

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **101.15%** (`74.50 → 75.14`, `+0.64`) |
| **Specialist Benchmarks** | LLM General Absorption | **99.73%** |
|  | LLM Vertical Absorption | **100.19%** |
|  | MLLM General Absorption | **98.76%** |
|  | MLLM Vertical Absorption | **98.92%** |
|  | Overall Specialist Absorption | **99.33%** |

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
