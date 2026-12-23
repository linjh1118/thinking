---
license: apache-2.0
library_name: transformers
pipeline_tag: image-text-to-text
---
# WeMM-Decision-27B

**WeMM-Decision-27B** scores choices, yes/no judgments (`noul`), and ordered rubrics (`score`) over **text and images** in a single forward pass (`output_tokens = 0`) without autoregressive generation.

## Quickstart

Run the following command from the **complete model directory** containing `readout.safetensors`, all 11 backbone shards, `ocr_models/` and `inference/`. It installs missing dependencies in your active Python environment and runs three bundled examples.

```bash
bash inference/quickstart.sh --install
```

Use Python 3.10+ in a virtual environment and an NVIDIA GPU with at least 60 GB of memory. Tested on Python 3.12 and an A800 80 GB with CUDA 12.8. For hosts that need the CUDA 12.8 build, install the matching PyTorch wheels **before** the first run.

```bash
python3 -m pip install torch==2.11.0 torchvision==0.26.0 --index-url https://download.pytorch.org/whl/cu128
```

To install without running examples, use `python3 inference/install.py`. It installs [core dependencies](requirements.txt) including Transformers 5.19.0 and PyArrow >=20, then tries FLA (`fla-core` and `flash-linear-attention` 0.6.1) and `causal-conv1d` 1.7.0. Building the latter from source requires a compatible CUDA toolkit with `nvcc` and a C++ compiler. First-time installation and kernel compilation can take several minutes.

After setup, run the bundled examples without invoking pip.

```bash
bash inference/quickstart.sh
```

- Predictions go to stdout as JSONL. Startup checks and warnings go to stderr.
- The CLI, Python APIs and HTTP server probe both CUDA kernels before loading the backbone. If one is unavailable or fails its probe, a warning identifies the affected operation. It runs in PyTorch and the other working kernel stays active. Missing core dependencies or an unavailable requested GPU stop startup.
- Pass `--torch-only` to use PyTorch for both operations. Combine it with `--install` to skip installing the extensions.
- For offline inference after setup, use `HF_HUB_OFFLINE=1 bash inference/quickstart.sh`.

## Batch CLI Usage

```bash
bash inference/quickstart.sh \
  --input inference/examples/sample_requests.jsonl \
  --output predictions.jsonl
```

- Accepts a JSON object, JSON array, or `.jsonl` stream (see [sample_requests.jsonl](inference/examples/sample_requests.jsonl)). Output path must not already exist.
- Supply `questions` keyed by question ID, or a single `question` (returned under `answer`).
- **`choice`**: ordered `criteria` mapping 1–255 keys to descriptions; returns `choice`, `probabilities`, and `confidence`.
- **`noul`**: binary yes/no judgment; returns `noul` = P(true).
- **`score`**: 2–13 ordered levels (0-indexed); returns expected `score`, `probabilities`, `confidence`, and `legend`.
- Pass images via `images` (list of local paths or `data:image/...` URLs) or named `assets`. Relative paths resolve against the input file directory. Video inputs are unsupported.
- Depth-Recurrent Loop and bundled `PP-OCRv6_small` are **enabled by default**. Toggle via `--loop on|off`, `--loop-alpha FLOAT` (0 skips the second pass), or `--ocr on|off`.

## Python Usage

The following examples use a local model directory. With the same dependencies installed, you may also pass `"tencent/WeMM-Decision-27B"` as the model ID. Python resolves relative image paths from the working directory by default. Use a local file or set `image_root` explicitly.

### Option 1: 🤗 `AutoModel`

```python
import torch
from transformers import AutoModel

model_id = "."

model = AutoModel.from_pretrained(
    model_id,
    trust_remote_code=True,
    dtype=torch.bfloat16,
    attn_implementation="sdpa",
    device_map="cuda:0",
)
try:
    result = model.system_one(
        state="Read the invoice.",
        images=[model.root / "inference/assets/sample_invoice.png"],
        questions={
            "total": {
                "type": "noul",
                "instructions": "Is the total above $1,000?",
            }
        },
    )
    print(result["answers"]["total"])
finally:
    model.close()
```

You can override `loop_enabled`, `loop_alpha`, `loop_config`, or `ocr_enabled` either in `from_pretrained(...)` or per request in `system_one(...)`.

### Option 2: 🤗 `pipeline("decision", ...)`

Pass a dictionary with `state` and `questions`. Remove the CLI's `id` and wrap a single question as `{"questions": {"answer": question}}`. For images, add `"images": ["inference/assets/sample_invoice.png"]` to the input dictionary.

```python
from transformers import pipeline

pipe = pipeline(
    "decision",
    model=".",
    trust_remote_code=True,
    device="cuda:0",
)
out = pipe({
    "state": "Customer tier: Enterprise; SLA response target: 15 minutes.",
    "questions": {
        "priority": {
            "type": "choice",
            "instructions": "Assign ticket priority.",
            "criteria": {"P0": "15-minute SLA", "P3": "Next business week"},
        }
    },
})
print(out["answers"]["priority"])
pipe.model.close()
```

## HTTP Inference Server

After installing the model dependencies, start the built-in server for `GET /health`, `GET /v1/models`, and `POST /v1/systemone`.

```bash
python3 wemm_decision_server.py --model . --device cuda:0 --host 127.0.0.1 --port 8000
```

Use the default loopback address for local testing. Setting `DECISION_API_KEY` makes `/v1/models` and `/v1/systemone` require `Authorization: Bearer <key>`. In another terminal, run this example from the model directory with the same environment.

```python
import base64, json, os
from pathlib import Path
from urllib.request import Request, urlopen

image = base64.b64encode(Path("inference/assets/sample_invoice.png").read_bytes()).decode("ascii")
body = {
    "state": "Read the invoice.",
    "questions": {"total": {"type": "noul", "instructions": "Is the total above $1,000?"}},
    "images": ["data:image/png;base64," + image],
}
req = Request("http://127.0.0.1:8000/v1/systemone", data=json.dumps(body).encode(),
              headers={"Content-Type": "application/json"})
if os.getenv("DECISION_API_KEY"):
    req.add_header("Authorization", "Bearer " + os.environ["DECISION_API_KEY"])
with urlopen(req) as reply:
    print(json.load(reply)["answers"]["total"])
```

HTTP requires `questions` and does not accept the CLI fields `id` or `question`. Supply either `images` as data URLs or `assets` as named images with raw base64, e.g. `{"invoice": {"type": "image", "data_base64": image}}`. Empty collections are ignored. Supplying both nonempty fields returns HTTP 422. Local paths and remote URLs are rejected.

## Decision Index Evaluation

Run the installer above first. Install the pinned evaluation kit in the same environment and substitute the local suite directories below. Choose a separate output directory for each run.

**Strict by default.** The engine checks the pinned accelerator packages and requires both CUDA probes to pass before loading the backbone. A failed check stops evaluation. For diagnostic runs only, add `--option strict_kernels=false` to allow the same fallback as community inference. The engine records the setting and active kernels in `environment.json`.

```bash
python3 -m pip install 'decision-index[vision] @ git+https://github.com/apolinario/decision-index.git@25c6ec7b6b5f44a216c63c3a700de3a9c6d6699d'

PYTHONPATH=. python3 -m decision_index pipeline \
  --engine wemm_decision_engine:WeMMDecisionEngine \
  --option model=. --option device=cuda:0 \
  --suite-dir /path/to/decision-index-text \
  --out /tmp/di-eval-results/text --compact

PYTHONPATH=. python3 -m decision_index vision pipeline \
  --engine wemm_decision_engine:WeMMDecisionEngine \
  --option model=. --option device=cuda:0 \
  --dir /path/to/decision-index-vision --workers 1 \
  --out /tmp/di-eval-results/vision --compact
```

For a smoke test, add `--limit 5` to either pipeline. Check the per-request `status` in `results.jsonl` and the scores in `scores.json` (text) or `vision-scores.json` (vision). The vision engine caps both image paths and PIL images at 1,638,400 pixels by default before the model processor applies its own patch grid and size bounds.

## Architecture Notes

- **Backbone & Readout**: BF16 `Qwen3.5-27B` backbone with bidirectional full attention, causal linear attention, and an FP32 255-row readout head (`readout.safetensors`). Only valid options participate in softmax.
- **Depth-Recurrent Loop (Default ON)**: Dynamically loaded from `decision_config.json` (by default repeating text layer blocks `[24, 36)` and `[36, 48)` with residual weight `alpha = 0.25`, executing 88 layer calls across 64 physical layers; vision runs once).
- **Bundled PP-OCRv6_small (Default ON)**: Official Hugging Face Safetensors weights (`PaddlePaddle/PP-OCRv6_small_det_safetensors` and `PaddlePaddle/PP-OCRv6_small_rec_safetensors`) are bundled offline in `ocr_models/` and run in-process with PyTorch + `transformers` (no PaddlePaddle required).

See [LICENSE](LICENSE) for model and third-party component notices.
