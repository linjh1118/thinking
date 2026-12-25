---
license: apache-2.0
---

# MergeBench-VL

**MergeBench-VL** is a benchmark for evaluating multimodal model merging across diverse capabilities. We release 12 task-specific expert checkpoints fine-tuned from two multimodal foundation models, Qwen3.5-9B and Gemma-4-12B-IT, covering six domains: Grounding, Chart, VQA, OCR, GUI, and Embodied.

## Repository structure

```text
MergeBench-VL/
├── meta.yaml                        # Checkpoint paths, calibration files, and results
├── experts/                         # One checkpoint per model family and domain
│   ├── Qwen3.5-9B/<domain>/
│   └── Gemma-4-12B-IT/<domain>/
├── results/                         # Base and expert scores across 25 benchmarks
│   ├── README.md
│   ├── Qwen3.5-9B.csv
│   └── Gemma-4-12B-IT.csv
└── validation_dataset/              # Calibration data for model merging
    ├── README.md
    ├── 1k/                          # 1,024 samples per domain missed by the Qwen base
    │                                # and answered correctly by the Qwen expert
    ├── 3k/                          # 3,000 random training samples per domain
    ├── qwen_expert_responses_256/   # Qwen expert responses to 256 prompts from each 1k set
    └── image.zip                    # Shared images for all three subsets
```

Use `grounding`, `chart`, `vqa`, `ocr`, `gui`, or `embodied` for `<domain>`. Each calibration subset uses the same names for its JSONL files, such as `1k/chart.jsonl`.

[Browse checkpoints](https://huggingface.co/inclusionAI/MergeBench-VL/tree/main/experts) · [Compare results](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/results/README.md) · [View calibration data and setup instructions](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/validation_dataset/README.md)

## Download

Install the [Hugging Face CLI](https://huggingface.co/docs/huggingface_hub/guides/cli) with `python -m pip install -U huggingface_hub`. Both examples save files under `./MergeBench-VL/` and include [meta.yaml](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/meta.yaml), the repository index. Add `--dry-run` to either `hf download` command to preview the files and download size.

### Download one expert

Each expert is a standalone model. This example downloads the Qwen3.5-9B Grounding expert (about 18.84 GB).

```bash
hf download inclusionAI/MergeBench-VL \
  --include "meta.yaml" \
  --include "experts/Qwen3.5-9B/grounding/*" \
  --local-dir ./MergeBench-VL
```

Load the model from `./MergeBench-VL/experts/Qwen3.5-9B/grounding/`. To choose another expert, change the family and domain in the second `--include` pattern, for example to `"experts/Gemma-4-12B-IT/chart/*"`.

### Download the calibration data

This downloads all 18 JSONL files, their README, and the shared image archive (about 6.92 GB in total). Extract the archive directly into `validation_dataset/` so the relative paths in each record's `images` field resolve correctly.

```bash
hf download inclusionAI/MergeBench-VL \
  --include "meta.yaml" \
  --include "validation_dataset/*" \
  --local-dir ./MergeBench-VL

python -m zipfile -e ./MergeBench-VL/validation_dataset/image.zip ./MergeBench-VL/validation_dataset/
```

## In-domain performance

Each cell shows **Base → Expert** with the change in percentage points in parentheses. The last row averages 18 benchmarks equally, using the corresponding domain expert for each benchmark.

| Domain | Qwen3.5-9B | Gemma-4-12B-IT |
|:--|--:|--:|
| Grounding | 78.59 → **91.08** (+12.49) | 71.49 → **90.33** (+18.84) |
| Chart | 74.68 → **78.84** (+4.16) | 71.15 → **71.40** (+0.25) |
| VQA | 72.86 → **79.82** (+6.96) | 68.33 → **71.82** (+3.49) |
| OCR | 75.14 → **91.60** (+16.46) | 52.47 → **76.12** (+23.65) |
| GUI | 51.69 → **55.85** (+4.16) | 4.96 → **10.65** (+5.69) |
| Embodied | 42.28 → **67.74** (+25.46) | 43.10 → **57.58** (+14.48) |
| **Average (18)** | 69.22 → **81.48** (+12.26) | 55.10 → **68.70** (+13.60) |

[Cross-domain results and per-benchmark CSVs](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/results/README.md) include all six experts and the base model for each family, evaluated on 18 domain benchmarks and 7 general benchmarks.

## Training details

| Expert | Training data |
|:--|:--|
| Grounding | RefCOCO, RefCOCO+, RefCOCOg, GRefCOCO, Visual Genome, Flickr30k |
| Chart | NVIDIA ChartQA-CoT v3, DVQA, OpenCQA, ChartX QA validation split |
| VQA | GQA, VQA v2, OK-VQA, VizWiz, single-turn examples from CogVLM and LLaVA-Instruct |
| OCR | DocVQA, InfographicVQA, OCRVQA, TextVQA, TextCaps, ST-VQA, SynthDog-en, LLaVAR, DeepForm, Kleister Charity, TabFact |
| GUI | GUI-SD and 10,000 DeskForge examples sampled with one click per episode |
| Embodied | Static images from VSI-590K, multiview QA from MindCube and 20-frame QA from LLaVA-3D |

### Fine-tuning settings

We trained all 12 experts using supervised fine-tuning (SFT) on their respective domain datasets. We updated the language model weights while keeping the vision encoder and vision-language projector frozen.

<table>
  <thead>
    <tr>
      <th rowspan="2" scope="col" align="left">Expert</th>
      <th colspan="3" scope="colgroup" align="center">Qwen3.5-9B</th>
      <th colspan="3" scope="colgroup" align="center">Gemma-4-12B-IT</th>
    </tr>
    <tr>
      <th scope="col" align="center">LR</th>
      <th scope="col" align="center">Epochs</th>
      <th scope="col" align="center">Max tokens</th>
      <th scope="col" align="center">LR</th>
      <th scope="col" align="center">Epochs</th>
      <th scope="col" align="center">Max tokens</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td align="left">Grounding</td>
      <td align="center"><code>1e-6</code></td>
      <td align="center">1</td>
      <td align="center">10,000</td>
      <td align="center"><code>1e-6</code></td>
      <td align="center">1</td>
      <td align="center">10,000</td>
    </tr>
    <tr>
      <td align="left">Chart</td>
      <td align="center"><code>1e-5</code></td>
      <td align="center">2</td>
      <td align="center">10,000</td>
      <td align="center"><code>1e-6</code></td>
      <td align="center">1</td>
      <td align="center">39,552</td>
    </tr>
    <tr>
      <td align="left">VQA</td>
      <td align="center"><code>1e-5</code></td>
      <td align="center">2</td>
      <td align="center">10,000</td>
      <td align="center"><code>1e-6</code></td>
      <td align="center">1</td>
      <td align="center">10,000</td>
    </tr>
    <tr>
      <td align="left">OCR</td>
      <td align="center"><code>1e-5</code></td>
      <td align="center">2</td>
      <td align="center">16,384</td>
      <td align="center"><code>1e-6</code></td>
      <td align="center">1</td>
      <td align="center">10,000</td>
    </tr>
    <tr>
      <td align="left">GUI</td>
      <td align="center"><code>2.5e-6</code></td>
      <td align="center">1</td>
      <td align="center">10,000</td>
      <td align="center"><code>2.5e-6</code></td>
      <td align="center">1</td>
      <td align="center">10,000</td>
    </tr>
    <tr>
      <td align="left">Embodied</td>
      <td align="center"><code>5e-6</code></td>
      <td align="center">1</td>
      <td align="center">10,000</td>
      <td align="center"><code>1e-6</code></td>
      <td align="center">1</td>
      <td align="center">10,000</td>
    </tr>
  </tbody>
</table>

LR denotes the learning rate. Max tokens is the maximum training sequence length.

All six Gemma experts used AdamW with a global batch size of 64. The GUI expert used a constant learning rate. The other five used a cosine schedule.

## Contact

For questions, benchmark submissions, or research collaboration, please open an issue on [Uni-merge GitHub](https://github.com/inclusionAI/Uni-merge/issues) or contact **Yan Hong** at [yanhong.sjtu@gmail.com](mailto:yanhong.sjtu@gmail.com).
