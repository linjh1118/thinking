---
library_name: transformers
license: apache-2.0
tags:
- decision-model
- typed-decisions
- multimodal
- safetensors
---

# Sing VL S1 27B

Sing VL S1 27B is a multimodal decision model built on Qwen3.5-27B. It answers named questions over text or JSON and up to four images. Each question is encoded as a complete prompt. The model scores the candidate labels at the last input position using bidirectional full attention and causal Gated DeltaNet (GDN).

- **Choice** selects an option and returns a probability for each candidate.
- **Noul** returns the probability that a yes/no proposition is true.
- **Score** rates the input against 2–10 levels ordered from low to high and returns the probability of each level and the expected zero-based level.

## Public Decision Index 0.3

| Panel | Public index | Successful requests | Official scorer output |
| --- | ---: | ---: | --- |
| [Text](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/tree/ced7ce0232967486f5fb47061e25158c186dc188/runs/text) | **75.76** | 140,178 / 140,178 | [scores.json](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/blob/ced7ce0232967486f5fb47061e25158c186dc188/runs/text/scores.json) |
| [Vision](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/tree/ced7ce0232967486f5fb47061e25158c186dc188/runs/vision) | **84.3352** | 12,210 / 12,210 | [vision-scores.json](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/blob/ced7ce0232967486f5fb47061e25158c186dc188/runs/vision/vision-scores.json) |

The public Text run used Scheme1 v2 on 16 PPU-ZW810E workers with PyTorch 2.9.0 and Transformers 5.2.0, one forward pass per question, temperature 1 and the original candidate order. The native predictor batches independent questions within each request by default.

The public Vision run used the native predictor on eight PPU-ZW810E workers with PyTorch 2.10.0, Transformers 5.13.1 and flash-linear-attention 0.5.2. Each device handled one request at a time with a cap of 1,638,400 pixels per image.

See the [reproduction guide](inference/DECISION_INDEX.md) for installation, inference settings, latency and commands.

<details>
<summary>Per-benchmark results</summary>

### Vision (11 benchmarks)

| Benchmark | Accuracy | Skill |
| --- | ---: | ---: |
| CV-Bench | 90.48 | 84.30 |
| BLINK | 88.66 | 82.44 |
| RealWorldQA | 87.27 | 79.19 |
| CharXiv | 88.16 | 84.21 |
| InfographicVQA | 99.59 | 99.45 |
| Mind2Web | 95.79 | 94.38 |
| Winoground | 95.50 | 91.00 |
| KIE (CORD+FUNSD) | 96.55 | 94.32 |
| Moderation (Hateful Memes) | 85.49 | 70.98 |
| R-Bench-M | 63.61 | 56.32 |
| MMMU-Pro vision | 61.04 | 55.32 |

### Text (43 benchmarks)

| Benchmark | Original metric | Raw | Skill |
| --- | --- | ---: | ---: |
| BFCL | case exact accuracy | 97.70 | 96.89 |
| ToolRet | nDCG@10 | 73.14 | 68.98 |
| API-Bank | accuracy | 86.42 | 86.16 |
| BANKING77 | macro-F1 | 94.09 | 94.01 |
| CLINC150+OOS | macro-F1 | 97.71 | 97.70 |
| RouterBench † | selected quality (quality objective) | 79.67 | 52.33 |
| Home appliance simulator | case exact accuracy | 94.32 | 94.32 |
| SGD/SGD-X † | macro-F1 | 71.42 | 52.45 |
| ContractNLI | macro-F1 | 87.09 | 81.33 |
| ANLI | macro-F1 | 82.79 | 74.22 |
| BPoMP | accuracy | 99.31 | 98.61 |
| Humicroedit | accuracy | 69.56 | 39.12 |
| POP909-CL | accuracy | 85.81 | 85.70 |
| cfcolor | accuracy | 73.38 | 46.76 |
| MMLU † | accuracy | 90.34 | 87.12 |
| GPQA Diamond | accuracy | 67.35 | 56.46 |
| ARC-Easy † | accuracy | 99.37 | 99.16 |
| ARC-Challenge † | accuracy | 97.61 | 96.81 |
| WinoGrande | accuracy | 97.16 | 94.32 |
| HellaSwag | accuracy | 98.59 | 98.12 |
| ChessBench | accuracy | 30.52 | 24.33 |
| MuSR | accuracy | 93.35 | 89.43 |
| SATA-Bench | case exact accuracy | 53.58 | 52.96 |
| SimpleBench † | accuracy | 60.00 | 52.00 |
| BRIGHT | nDCG@10 | 50.40 | 43.89 |
| Amazon ESCI | macro-F1 | 64.26 | 55.17 |
| ACOS | per-review F1 | 67.28 | 66.23 |
| FinEntity | macro-F1 | 93.71 | 90.75 |
| iSarcasmEval | see separate subtask tracks | 71.49 | 63.32 |
| VAST | macro-F1 | 82.26 | 73.39 |
| NLI4CT | macro-F1 | 88.44 | 77.51 |
| CRUXEval | accuracy | 91.75 | 86.92 |
| CLadder | accuracy | 97.70 | 95.40 |
| HLE | accuracy | 17.17 | 0.91 |
| Habermas Machine | accuracy | 62.89 | 46.14 |
| GSM8K | accuracy | 83.21 | 80.09 |
| PhishNChips phishing decisions | accuracy | 90.80 | 81.60 |
| MMLU-Pro | accuracy | 81.30 | 78.97 |
| BBH fixed-option tasks | accuracy | 96.53 | 94.97 |
| RAGTruth response-level hallucination | F1 on hallucinated class | 85.02 | 68.94 |
| HoVer claim verification | accuracy | 90.90 | 81.80 |
| When2Call MCQ | accuracy | 92.69 | 90.25 |
| New Yorker caption matching | accuracy | 95.64 | 94.55 |

† Decision Index reports these benchmarks separately and excludes them from the Text Index.

</details>

## Usage

Use Python 3.12 and hardware-compatible PyTorch and torchvision builds. The example loads the complete BF16 checkpoint on one device. Use an accelerator with at least 80 GB of memory for the short examples, with extra memory for longer prompts.

```bash
hf download inclusionAI/SingVL_S1_27B --local-dir ./singvl-s1-27b
cd singvl-s1-27b/inference
python -m pip install -r requirements.txt
```

### Python

```python
from PIL import Image

from model import SingVLS1

model = SingVLS1("..", device="cuda:0")

# Text
text, _ = model.predict(
    state="The color is red. ",
    questions={
        "color": {
            "type": "choice",
            "instructions": "Which color is named?",
            "criteria": {"red": "Red", "blue": "Blue"},
        },
        "yesno": {"type": "noul", "instructions": "Is the named color red?"},
        "redness": {
            "type": "score",
            "instructions": "How clearly does the text identify the color as red?",
            "criteria": ["Not red", "Possibly red", "Clearly red"],
        },
    },
)
print(text["answers"])

# Images in blue-then-red order. Both state values work.
questions = {
    "which": {
        "type": "choice",
        "instructions": "Which image is red?",
        "criteria": {"first": "The first image", "second": "The second image"},
    }
}
with Image.open("examples/blue.png") as blue, Image.open("examples/red.png") as red:
    for state in ({}, "<image>\n<image>\n"):
        vision, _ = model.predict(state=state, questions=questions, images=[blue, red])
        print(vision["answers"])
```

With no `<image>` markers, the model inserts them before the state text. With explicit markers, use one per image. The markers match the images in list order.

Use the same `score` question format with images. The answer includes `probabilities` and a `legend`, both keyed by the zero-based level number as a string. For example, probabilities of `0.1`, `0.3`, and `0.6` on three levels give `0 × 0.1 + 1 × 0.3 + 2 × 0.6 = 1.5`.

### HTTP API

Start the FastAPI server. Send requests to `POST http://127.0.0.1:8173/v1/systemone` from another terminal on the same machine. Interactive API docs are at `http://127.0.0.1:8173/docs`.

```bash
python serve.py --model .. --port 8173 --image-root ./examples
```

Send a text request with an inline JSON body.

```bash
curl -fsS http://127.0.0.1:8173/v1/systemone \
  -H 'Content-Type: application/json' -d '{
  "model": "sing-vl-s1",
  "state": "The color is red. ",
  "questions": {
    "color": {
      "type": "choice",
      "instructions": "Which color is named?",
      "criteria": {"red": "Red", "blue": "Blue"}
    },
    "yesno": {"type": "noul", "instructions": "Is the named color red?"},
    "redness": {
      "type": "score",
      "instructions": "How clearly does the text identify the color as red?",
      "criteria": ["Not red", "Possibly red", "Clearly red"]
    }
  }
}'
```

For a Vision request, add an ordered `images` array. Its entries can be Base64 data URLs (`data_url`), raw Base64 strings (`base64`), or server-side file paths (`path`). Paths are relative to `--image-root` or absolute paths inside that directory. With the server command above, send the example filenames directly.

```bash
curl -fsS http://127.0.0.1:8173/v1/systemone \
  -H 'Content-Type: application/json' -d '{
  "model": "sing-vl-s1",
  "state": {},
  "images": ["blue.png", "red.png"],
  "questions": {
    "which": {
      "type": "choice",
      "instructions": "Which image is red?",
      "criteria": {"first": "The first image", "second": "The second image"}
    }
  }
}'
```

For the same request with explicit image markers, use `"state": "<image>\n<image>\n"`.

The response puts results under `answers` using the supplied question IDs. The text example selects `red` and returns `answers.redness.score` on a 0–2 scale. The Vision example selects `second`.

### Command-line inference

```bash
python infer.py --model .. --request examples/text.json
python infer.py --model .. --request examples/vision.json \
  --image examples/blue.png --image examples/red.png
```

For evaluation with the native Transformers adapter, see [Decision Index](inference/DECISION_INDEX.md).
