---
license: apache-2.0
base_model: Qwen/Qwen3.5-9B
library_name: transformers
---

# VGR-Searcher-9B-SFT

We fine-tuned Qwen/Qwen3.5-9B on 2,580 teacher demonstrations of multimodal web search. The agent uses search, web browsing, and image inspection tools. The [evaluation harness](https://github.com/meituan-longcat/VGR-Searcher/tree/main/evaluation) supplies these tools at inference time.

[Paper](https://arxiv.org/abs/2611.35691) · [Training data](https://huggingface.co/datasets/meituan-longcat/VGR-Searcher-Data)
