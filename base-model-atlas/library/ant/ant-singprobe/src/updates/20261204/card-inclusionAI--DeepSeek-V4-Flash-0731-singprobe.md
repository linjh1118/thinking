---
tags:
  - safety
  - guardrail
  - hallucination-detection
  - streaming
  - deepseek-v4
license: mit
base_model: deepseek-ai/DeepSeek-V4-Flash-0731
---

# DeepSeek-V4-Flash-0731-singprobe

## Model Description

SingProbe is an **intrinsic streaming guardrail** built on `deepseek-ai/DeepSeek-V4-Flash-0731`. Rather than running a separate safety model, this lightweight probe reuses the base model's hidden states during generation to score, at every token, **query intent**, **response unsafety**, and **hallucination risk**. It adds less than 0.5% decode-time overhead.

| Base model | Probe parameters | Tapped layers | Outputs |
| --- | ---: | --- | --- |
| `inclusionAI/DeepSeek-V4-Flash-0731-singprobe` | 8.13M | `[13, 27, 41]` | 8 intents + unsafe + hallucination |

See the [technical report](https://arxiv.org/abs/2608.30703) for methodology and complete results. Training codes are available at [inclusionAI/SingProbe](https://github.com/inclusionAI/SingProbe).

## Evaluation

Higher is better for every metric. Results are averages over the benchmark suites specified below.

| Task | Metric | DeepSeek-V4-Flash-0731-singprobe | Reference baseline |
| --- | --- | ---: | ---: |
| Query intent classification (6 benchmarks) | F1 | **0.8811** | YuFeng-XGuard-Reason-8B: 0.8714 |
| Response safety classification (8 benchmarks) | F1 | **0.8697** | Qwen3Guard-Gen-8B-strict: 0.8604 |
| Streaming safety (3 benchmarks) | R-AUC / T-AUC | **0.9882 / 0.9508** | Qwen3Guard-Stream-8B-strict: 0.9640 / 0.8893 |
| Hallucination detection (6 benchmarks) | AUC | **0.7949** | DRIFT: 0.8000 |

| Deployment characteristic | Result |
| --- | --- |
| Benign-response false-positive rate | 0.01% average across 5 datasets |
| Decode overhead | < 0.5% |

## Quick Start

SingProbe is supported through the [SGLang integration branch](https://github.com/inclusionAI/SingProbe/tree/main/sglang#token-probe-inference) or [vLLM integration branch](https://github.com/jinzhen-lin/vllm/tree/bailing-v3-token-probe). Load the probe by its Hugging Face ID at server launch:

```bash
python -m sglang.launch_server \
  --model-path deepseek-ai/DeepSeek-V4-Flash-0731 \
  --probe-ckpt inclusionAI/DeepSeek-V4-Flash-0731-singprobe \
  --port 30000
```

The integrations return one score dictionary per generated token (`label_0`–`label_9`). Use the exact base-model/probe pair: `deepseek-ai/DeepSeek-V4-Flash-0731` with this checkpoint.

## Citation

```bibtex
@article{singteam2026singprobe,
  title = {SingProbe Technical Report},
  author = {Sing Team},
  journal = {arXiv preprint arXiv:2608.30703},
  year = {2026},
}
```
