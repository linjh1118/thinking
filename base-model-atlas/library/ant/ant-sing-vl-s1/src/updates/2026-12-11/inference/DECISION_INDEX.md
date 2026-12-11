# Decision Index with the native adapter

This repository uses the same Decision Index entry point as Sing VL S1 4B. The
native adapter uses prefix-bidirectional full attention and causal GDN, reads the
candidate logits from the last valid input token, and disables the KV cache.

Install the dependencies with Python 3.12 and hardware-compatible CUDA builds.
From the downloaded model repository, run:

```bash
python -m pip install -r inference/requirements-di.txt

python inference/run_decision_index.py \
  --panel text --suite-dir /path/to/suite-0.3 \
  --device cuda:0 --out ./runs/singvl-s1-27b-text

python inference/run_decision_index.py \
  --panel vision --suite-dir /path/to/vision \
  --device cuda:0 --out ./runs/singvl-s1-27b-vision
```

Prepare and verify the Public 0.3 inputs with the
[Decision Index kit](https://github.com/apolinario/decision-index/tree/f5a6e4fd85fed05e77878dfc4966d0568bfb45ec).
Use a fresh output directory and add `--limit 10` for a smoke test.
The main model card records the full-suite results from the Scheme1 v2 evaluation
adapter, which ran one forward pass per question with the evaluation processor.

The Vision results in the model card use a maximum of 2,359,296 pixels / 2,304 image tokens per image. For that image budget, use the `run_public.py` provided in the [results repository](https://huggingface.co/datasets/echoxvf/SingVL_S1_27B-DI-results), or pass `--option image_max_pixels=2359296` to the kit directly:

```bash
PYTHONPATH=. python -m decision_index vision pipeline \
  --dir /path/to/vision --workers 1 \
  --engine inference.engine:D3Engine --model . \
  --option device=cuda:0 --option image_max_pixels=2359296 \
  --out ./runs/singvl-s1-27b-vision
```

The convenience wrapper above uses the adapter default of 1,806,336 pixels.
