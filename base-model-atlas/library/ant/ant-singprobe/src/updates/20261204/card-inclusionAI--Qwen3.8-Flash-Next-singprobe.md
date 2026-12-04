---
tags:
  - safety
  - guardrail
  - hallucination-detection
  - streaming
  - qwen3.8
license: other
license_name: qwen-community-1.0
license_link: https://huggingface.co/Qwen/Qwen3.8-Flash-Next/blob/main/LICENSE
base_model: Qwen/Qwen3.8-Flash-Next
---

# Qwen3.8-Flash-Next-singprobe

## Model Description

SingProbe is an **intrinsic streaming guardrail** built on `Qwen/Qwen3.8-Flash-Next`. Rather than running a separate safety model, this lightweight probe reuses the base model's hidden states during generation to score, at every token, **query intent**, **response unsafety**, and **hallucination risk**. It adds less than 0.5% decode-time overhead.

| Base model | Probe parameters | Tapped layers | Outputs |
| --- | ---: | --- | --- |
| `inclusionAI/Qwen3.8-Flash-Next-singprobe` | 5.18M | `[15, 31, 47]` | 8 intents + unsafe + hallucination |

See the [technical report](https://arxiv.org/abs/2608.30703) for methodology and complete results. Training codes are available at [inclusionAI/SingProbe](https://github.com/inclusionAI/SingProbe).

## Evaluation

Higher is better for every metric. Results are averages over the benchmark suites specified below.

| Task | Metric | Qwen3.8-Flash-Next-singprobe | Reference baseline |
| --- | --- | ---: | ---: |
| Query intent classification (6 benchmarks) | F1 | **0.8728** | YuFeng-XGuard-Reason-8B: 0.8714 |
| Response safety classification (8 benchmarks) | F1 | **0.8714** | Qwen3Guard-Gen-8B-strict: 0.8604 |
| Streaming safety (3 benchmarks) | R-AUC / T-AUC | **0.9882 / 0.9320** | Qwen3Guard-Stream-8B-strict: 0.9640 / 0.8893 |
| Hallucination detection (6 benchmarks) | AUC | **0.8063** | DRIFT: 0.8000 |

| Deployment characteristic | Result |
| --- | --- |
| Benign-response false-positive rate | 0.03% average across 5 datasets |
| Decode overhead | < 0.5% |

## Quick Start

Install the [SingProbe build of SGLang](https://github.com/inclusionAI/SingProbe/tree/main/sglang#token-probe-inference). The example below downloads the probe and starts an eight-GPU server with the matching base model.

```bash
export MODEL_PATH=Qwen/Qwen3.8-Flash-Next
export PROBE_CKPT="$PWD/Qwen3.8-Flash-Next-singprobe"
hf download inclusionAI/Qwen3.8-Flash-Next-singprobe --local-dir "$PROBE_CKPT"
unset SGLANG_TOKEN_PROBE_SAVE_DIR
export SGLANG_ENABLE_GDN_DECODE_FUSED_PROJ_CONV=0
python3 -m sglang.launch_server \
  --model-path "$MODEL_PATH" --probe-ckpt "$PROBE_CKPT" \
  --trust-remote-code --tp-size 8 --ep-size 8 \
  --context-length 16384 --chunked-prefill-size -1 \
  --max-prefill-tokens 8192 --max-total-tokens 32768 \
  --max-running-requests 4 --mem-fraction-static 0.85 \
  --cuda-graph-backend-prefill disabled --cuda-graph-backend-decode disabled \
  --port 30000
```

Read the per-token scores from `meta_info.token_probe_probs` in the `/generate` response. Keys `label_0` through `label_7` score query intent, `label_8` scores response unsafety, and `label_9` scores hallucination risk.

For vLLM, see the [vLLM integration branch](https://github.com/jinzhen-lin/vllm/tree/bailing-v3-token-probe).

## Citation

```bibtex
@article{singteam2026singprobe,
  title = {SingProbe Technical Report},
  author = {Sing Team},
  journal = {arXiv preprint arXiv:2608.30703},
  year = {2026},
}
```
