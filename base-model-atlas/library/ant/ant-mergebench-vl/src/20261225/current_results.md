# Cross-domain results

Each row evaluates one checkpoint across all six domains and seven general benchmarks. **Bold** marks each expert’s training domain. Scores are percentages.

Each domain averages its benchmarks equally. **Expert (18)** averages all 18 domain benchmarks for the same checkpoint. **Common (7)** averages the seven general benchmarks separately. The [model card](https://huggingface.co/inclusionAI/MergeBench-VL) uses a different summary across experts, selecting the matching expert for each benchmark.

## Qwen3.5-9B

[Per-benchmark scores (CSV)](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/results/Qwen3.5-9B.csv)

| Checkpoint | Grounding (4) | Chart (2) | VQA (3) | OCR (5) | GUI (2) | Embodied (2) | Expert (18) | Common (7) |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| Base | 78.59 | 74.68 | 72.86 | 75.14 | 51.69 | 42.28 | 69.22 | 71.69 |
| Grounding expert | **91.08** | 76.05 | 70.54 | 76.83 | 53.76 | 41.14 | 72.33 | 70.94 |
| Chart expert | 68.28 | **78.84** | 68.85 | 55.94 | 0.42 | 27.26 | 54.02 | 67.89 |
| VQA expert | 51.20 | 73.38 | **79.82** | 67.83 | 42.22 | 42.49 | 61.09 | 62.40 |
| OCR expert | 46.98 | 73.84 | 66.42 | **91.60** | 45.51 | 43.04 | 65.00 | 63.56 |
| GUI expert | 76.25 | 75.23 | 72.31 | 80.62 | **55.85** | 40.27 | 70.43 | 71.41 |
| Embodied expert | 75.63 | 68.87 | 59.65 | 73.49 | 6.67 | **67.74** | 63.08 | 62.62 |

The GUI and Embodied scores come from the December 24, 2026 re-evaluation of the Qwen base model and all six experts. We computed the averages before rounding the benchmark scores to two decimal places.

## Gemma-4-12B-IT

[Per-benchmark scores (CSV)](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/results/Gemma-4-12B-IT.csv)

| Checkpoint | Grounding (4) | Chart (2) | VQA (3) | OCR (5) | GUI (2) | Embodied (2) | Expert (18) | Common (7) |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| Base | 71.49 | 71.15 | 68.33 | 52.47 | 4.96 | 43.10 | 55.10 | 63.28 |
| Grounding expert | **90.33** | 69.91 | 66.50 | 50.71 | 7.07 | 41.80 | 58.44 | 59.28 |
| Chart expert | 72.04 | **71.40** | 64.15 | 50.70 | 0.44 | 35.57 | 52.72 | 56.08 |
| VQA expert | 64.55 | 68.81 | **71.82** | 48.97 | 1.75 | 40.66 | 52.28 | 57.93 |
| OCR expert | 57.45 | 70.64 | 64.55 | **76.12** | 1.41 | 37.83 | 56.88 | 56.35 |
| GUI expert | 66.06 | 68.13 | 67.14 | 46.09 | **10.65** | 42.38 | 52.13 | 59.66 |
| Embodied expert | 62.74 | 68.82 | 61.81 | 51.44 | 2.18 | **57.58** | 52.82 | 57.85 |

For ChartX and ChartQA, the base model and the Chart and Embodied experts used a 32,768-token output limit. The other four experts used 16,384 tokens. Compare Chart scores across these settings with care.

UI-Vision averages the basic, functional and spatial splits equally. Base and in-domain scores follow the paper’s summary tables. Recomputing averages from rounded benchmark scores can change the last decimal place.
