---
license: apache-2.0
model_id: chronos-3-synth-large
tags:
  - time series
  - forecasting
  - foundation models
  - pretrained models
  - safetensors
pipeline_tag: time-series-forecasting
library_name: chronos-forecasting
---

# Chronos-3-Synth (Large)

This is a variant of the Chronos-3 (Large) model which has _only_ been trained on synthetic data, with no real-world datasets. For usage and details, please refer to [amazon/chronos-3-large](https://huggingface.co/amazon/chronos-3-large) and the [Chronos-3 collection](https://huggingface.co/collections/amazon/chronos-3-models).


## Benchmark results

Chronos-3-Synth compared to [Chronos-3 (Large)](https://huggingface.co/amazon/chronos-3-large), which was trained on real and synthetic data, evaluated with the same code and settings. Probabilistic forecast skill in % relative to the Seasonal Naive baseline (higher is better): SQL on fev-bench, WQL on GIFT-Eval and TIME.

| Model | fev-bench | GIFT-Eval | TIME |
|---|---|---|---|
| `chronos-3-synth-large` | 52.2 | 56.3 | 47.6 |
| `chronos-3-large` | 53.5 | 57.0 | 48.3 |
| Δ (synth − real) | −1.3 | −0.7 | −0.7 |

<details>
<summary>All sizes (synth skill, Δ vs Chronos-3 of the same size)</summary>

| Model | fev-bench | GIFT-Eval | TIME |
|---|---|---|---|
| **`chronos-3-synth-large`** | **52.2 (−1.3)** | **56.3 (−0.7)** | **47.6 (−0.7)** |
| `chronos-3-synth-base` | 51.9 (−1.2) | 56.1 (−0.4) | 47.4 (−0.7) |
| `chronos-3-synth-small` | 51.4 (−1.2) | 55.4 (−0.5) | 47.5 (−0.3) |
| `chronos-3-synth-mini` | 50.2 (−1.0) | 54.3 (−0.7) | 46.4 (−0.5) |
| `chronos-3-synth-tiny` | 49.6 (−0.3) | 53.5 (−0.4) | 45.5 (−0.4) |

</details>

<details>
<summary>Point forecast skill (MASE, %), all sizes</summary>

| Model | fev-bench | GIFT-Eval | TIME |
|---|---|---|---|
| **`chronos-3-synth-large`** | **41.5 (−1.5)** | **35.3 (−1.0)** | **37.9 (−0.5)** |
| `chronos-3-synth-base` | 41.2 (−1.4) | 35.3 (−0.3) | 37.6 (−0.5) |
| `chronos-3-synth-small` | 40.7 (−1.2) | 34.4 (−0.5) | 37.5 (−0.2) |
| `chronos-3-synth-mini` | 39.3 (−1.0) | 32.7 (−0.8) | 36.5 (−0.2) |
| `chronos-3-synth-tiny` | 38.6 (−0.2) | 31.7 (−0.6) | 35.4 (−0.2) |

</details>
