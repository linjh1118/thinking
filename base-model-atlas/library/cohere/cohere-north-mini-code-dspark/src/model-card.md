---
license: apache-2.0
tags:
  - cohere
  - dspark
  - speculative-decoding
  - safetensors
---

# North Mini Code 1.0 — Cohere DSpark

An all-SWA speculative drafter for [North Mini Code 1.0 FP8](https://huggingface.co/CohereLabs/North-Mini-Code-1.0-fp8).
Serve it alongside the target for text generation.

- Five sequential transformer layers, each with a 4,096-token sliding attention window.
- A seven-token draft block and a rank-256 recurrent head.
- A compact 32,000-token output vocabulary with a `d2t` mapping to target token IDs.
  The drafter reuses the target's input embeddings and tokenizer.

## Serve with vLLM

```sh
DRAFT=/path/to/north-mini-code-dspark

vllm serve CohereLabs/North-Mini-Code-1.0-fp8 \
  --tensor-parallel-size 2 --dtype bfloat16 --max-model-len 12288 \
  --hf-overrides '{"head_dtype":"model"}' \
  --speculative-config "$(jq -nc --arg model "$DRAFT" \
    '{method:"dspark",model:$model,num_speculative_tokens:7,draft_tensor_parallel_size:2}')"
```

## Files

This is a Cohere DSpark checkpoint. The Hugging Face draft ID is pending;
the example uses a local checkpoint.

- [`config.json`](config.json): `cohere_dspark` / `CohereDSparkModel` config.
- `model.safetensors`: one 831,182,554-byte shard with 55 BF16 tensors and
  one int64 `d2t` tensor.
