---
license: apache-2.0
base_model: meituan-longcat/VGR-Searcher-9B-SFT
library_name: transformers
---

# VGR-Searcher-9B

We applied reinforcement learning to VGR-Searcher-9B-SFT, a supervised fine-tune of Qwen/Qwen3.5-9B, and converted the resulting weights to Hugging Face format. The agent uses search, web browsing, and image inspection tools. The [evaluation harness](https://github.com/meituan-longcat/VGR-Searcher/tree/main/evaluation) supplies these tools at inference time.

[Paper](https://arxiv.org/abs/2611.35691) · [Training data](https://huggingface.co/datasets/meituan-longcat/VGR-Searcher-Data)
