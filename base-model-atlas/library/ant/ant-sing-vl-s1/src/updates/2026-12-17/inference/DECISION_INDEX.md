# SingVL S1 27B on Decision Index 0.3

This repository includes the weights, [native engine](engine.py), [predictor](model.py), [evaluation launcher](run_decision_index.py) and [HTTP server](serve.py). Only the model repository is needed to run inference. The public results below include the complete predictions and scorer outputs.

| Panel | Public index | Successful requests | Official scorer output |
| --- | ---: | ---: | --- |
| [Text](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/tree/ced7ce0232967486f5fb47061e25158c186dc188/runs/text) | **75.76** | 140,178 / 140,178 | [scores.json](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/blob/ced7ce0232967486f5fb47061e25158c186dc188/runs/text/scores.json) |
| [Vision](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/tree/ced7ce0232967486f5fb47061e25158c186dc188/runs/vision) | **84.3352** | 12,210 / 12,210 | [vision-scores.json](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/blob/ced7ce0232967486f5fb47061e25158c186dc188/runs/vision/vision-scores.json) |

## Public runs

The public Text run used Scheme1 v2 on 16 PPU-ZW810E workers with PyTorch 2.9.0 and Transformers 5.2.0, one forward pass per question, temperature 1 and the original candidate order. The native predictor batches independent questions within each request by default.

The public Vision run used the native predictor on eight PPU-ZW810E workers with PyTorch 2.10.0, Transformers 5.13.1 and flash-linear-attention 0.5.2. Each device handled one request at a time with a cap of 1,638,400 pixels per image.

| Public run on PPU | Mean | Median | P80 |
| --- | ---: | ---: | ---: |
| [Text](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/blob/ced7ce0232967486f5fb47061e25158c186dc188/runs/text/environment.json) | 785.5 ms | 229.9 ms | 499.6 ms |
| [Vision](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results/blob/ced7ce0232967486f5fb47061e25158c186dc188/runs/vision/environment.json) | 653.2 ms | 534.6 ms | 955.5 ms |

These are per-request measurements on the public suites. The maintainers measure latency independently on one RTX PRO 6000.

## Native inference

The engine `inference.engine:D3Engine` calls `SingVLS1.predict`. It uses BF16 and SDPA with prefix-bidirectional full attention, causal Gated DeltaNet and no KV cache. Each answer comes from the candidate logits at the final valid input token.

- Text prompts contain the complete state and one question. The predictor sorts prompts by length and batches them within a request, up to 65,536 padded tokens per forward pass. Questions cannot attend to each other. Single-question requests use one forward pass.
- The Vision launcher uses one worker. Images are converted to RGB, resized with bicubic interpolation and aligned to the patch grid while preserving aspect ratio. Each image is capped at 1,638,400 pixels (1,600 visual tokens).
- Limits are 65,536 tokens per text prompt, 10,000 tokens per prompt with images, four images per request and 256 candidates per choice question. Oversized inputs raise `Unsupported`.

## Reproduction

Use Python 3.12 and hardware-compatible builds of PyTorch 2.10.0 and torchvision 0.25.0. Run from the root of the downloaded model snapshot. [requirements-di.txt](requirements-di.txt) installs flash-linear-attention 0.5.2 and the [pinned Decision Index kit](https://github.com/apolinario/decision-index/tree/f5a6e4fd85fed05e77878dfc4966d0568bfb45ec).

```bash
python -m pip install -r inference/requirements-di.txt
```

Follow the [suite preparation instructions](https://github.com/apolinario/decision-index/blob/f5a6e4fd85fed05e77878dfc4966d0568bfb45ec/README.md) for the public 0.3 suites. Supply the paths to the verified suites below. The launcher uses the local model by default.

```bash
python inference/run_decision_index.py --panel text --suite-dir /path/to/text-public-0.3 \
  --device cuda:0 --out ./runs/singvl-s1-27b-text
python inference/run_decision_index.py --panel vision --suite-dir /path/to/vision \
  --device cuda:0 --out ./runs/singvl-s1-27b-vision
```

For a smoke test, add `--limit 10` with a separate output directory. For private evaluation, load `inference.engine:D3Engine` from this snapshot with the absolute model path, `device=cuda:0` and the suite directory as `image_root` for relative image paths.

## HTTP serving

The server uses the same predictor at `POST /v1/systemone`. Stop any evaluation using the same device before starting the server.

```bash
python inference/serve.py --model . --device cuda:0 --port 8173
```

For image requests, send base64 images or image data URLs. To accept relative image paths, also pass `--image-root /path/to/vision` when starting the server.
