---
license: apache-2.0
library_name: transformers
pipeline_tag: image-text-to-text
---
# WeMM-Decision-35B-A3B

**WeMM-Decision-35B-A3B** is a sparse Mixture-of-Experts (35B total, 3B active parameters) multimodal decision model from the **WeMM-Decision** series, built on `Qwen/Qwen3.6-35B-A3B`. Purpose-built for fast, structured, single-pass decision making across **text, images, and videos**, it directly outputs calibrated probability distributions, confidence scores, and deterministic structured decisions in a single forward pass—without autoregressive text generation.

Combining large-model capacity with low active compute per forward pass, **WeMM-Decision-35B-A3B** delivers high-throughput, high-accuracy multimodal judgment across scoring, multi-choice selection, and binary verification workloads.

## Key Capabilities

- **Unified Multimodal Understanding**: Evaluates structured JSON or free-form text states alongside single or multiple images (documents, invoices, charts, UI screenshots, natural scenes) and video clips within one consistent API.
- **Typed Decision Primitives**:
  - **`choice` (Multi-Option Selection)**: Selects the best candidate from up to 255 custom options, returning both the chosen option and the full calibrated probability distribution with a confidence score.
  - **`noul` (Binary / Boolean Judgment)**: Evaluates yes/no, true/false, compliance, or verification conditions, outputting a calibrated probability in `[0, 1]`.
  - **`score` (Rubric-Based Scoring)**: Rates text or multimodal inputs along an ordered multi-level rubric (2–10 levels), returning an expected continuous score, per-level probability distribution, and confidence.
- **Single-Pass Low-Latency Inference**: Produces structured decisions in one forward pass (`output_tokens = 0`) with sparse MoE efficiency and zero free-text parsing overhead.
- **Self-Contained Package**: Bundles all weights, runtime modules, and standalone CLI/HTTP utilities for immediate offline or online deployment with zero external repository dependencies.

## Typical Use Cases

- **Agentic Routing & Workflow Orchestration**: High-throughput intent routing, tool and skill selection, action gating, and multi-agent task dispatch.
- **Multimodal Document, UI & Visual Verification**: Invoice and form auditing, chart and table verification, GUI/screenshot state checking, and video content inspection.
- **Automated Evaluation & Judging**: Model-as-a-judge rubric grading (`score`), pairwise or multi-way candidate selection (`choice`), and factual/constraint verification (`noul`).
- **Content Moderation, Risk & Incident Triage**: Policy compliance checks, safety guardrails, alert severity classification, and operational remediation decisions.

## WeMM-Decision Model Series

| Model | Backbone | Architecture | Weights Size | Recommended VRAM |
| :--- | :--- | :--- | :---: | :---: |
| [tencent/WeMM-Decision-4B](https://huggingface.co/tencent/WeMM-Decision-4B) | `Qwen/Qwen3.5-4B` | Dense 4B | ~9.1 GB | >= 16 GB |
| [tencent/WeMM-Decision-9B](https://huggingface.co/tencent/WeMM-Decision-9B) | `Qwen/Qwen3.5-9B` | Dense 9B | ~16.8 GB | >= 24 GB |
| [tencent/WeMM-Decision-27B](https://huggingface.co/tencent/WeMM-Decision-27B) | `Qwen/Qwen3.5-27B` | Dense 27B | ~52.2 GB | >= 60 GB |
| **[tencent/WeMM-Decision-35B-A3B](https://huggingface.co/tencent/WeMM-Decision-35B-A3B)** *(this repo)* | `Qwen/Qwen3.6-35B-A3B` | MoE 35B (3B active) | ~69.3 GB | >= 80 GB |

## Requirements

Python 3.10+ (tested on Python 3.12, CUDA 12.x) and an NVIDIA GPU with >= 80 GB VRAM (e.g., A800-80GB / H20-96GB / H100-80GB):

```bash
# Optional — on CUDA 12.8/12.9 hosts (e.g. A800 / H20), install cu128 PyTorch first
# (skip this line on CUDA 13.0+ hosts such as RTX PRO 6000, where default PyPI +cu130 works directly):
# python -m pip install torch==2.11.0 torchvision==0.26.0 --index-url https://download.pytorch.org/whl/cu128

python -m pip install -r requirements.txt
env -u PIP_CONSTRAINT -u NVIDIA_PRODUCT_NAME -u NVIDIA_PYTORCH_VERSION \
  python -m pip install --no-build-isolation --no-deps causal-conv1d==1.7.0
```

## Quickstart

Run the bundled end-to-end verification and multimodal demo directly from the model directory:

```bash
bash inference/quickstart.sh
python3 inference/run_infer.py --demo
```

## Python Usage (`transformers` `AutoModel`)

```python
import torch
from transformers import AutoModel

model_id = "tencent/WeMM-Decision-35B-A3B"  # or local checkpoint path "."

model = AutoModel.from_pretrained(
    model_id,
    trust_remote_code=True,
    dtype=torch.bfloat16,
    attn_implementation="sdpa",
    device="cuda:0",
)

# 1. Multi-option decision (`choice`)
choice_resp = model.system_one(
    state={"service": "payment-api", "p99_latency_ms": 4820, "db_pool": "100/100"},
    questions={
        "action": {
            "type": "choice",
            "instructions": "Select the safest immediate mitigation action.",
            "criteria": {
                "rollback": "Roll back the synchronous lock deployment immediately.",
                "wait": "Wait 24 hours without action.",
            },
        }
    },
)
print(choice_resp["answers"]["action"])

# 2. Multimodal binary judgment (`noul`)
noul_resp = model.system_one(
    state="Examine the attached invoice image.",
    images=["inference/assets/sample_invoice.png"],
    questions={
        "exceeds_1000": {
            "type": "noul",
            "instructions": "Is the TOTAL DUE (USD) greater than $1,000.00?",
        }
    },
)
print(noul_resp["answers"]["exceeds_1000"])

# 3. Rubric-based scoring (`score`)
score_resp = model.system_one(
    state="The summary covers all key metrics accurately, though one minor footnote is omitted.",
    questions={
        "quality": {
            "type": "score",
            "instructions": "Rate the overall quality of the summary.",
            "criteria": [
                "Poor: inaccurate or missing core facts",
                "Fair: partially accurate with notable gaps",
                "Good: accurate with minor omissions",
                "Excellent: complete, accurate, and well-structured",
            ],
        }
    },
)
print(score_resp["answers"]["quality"])

model.close()
```

## More Documentation

For batch CLI inference, `pipeline("decision")` usage, structured `assets`-payload compatibility, HTTP serving, and runtime configuration options, see [`inference/README.md`](./inference/README.md).
