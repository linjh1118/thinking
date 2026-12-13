# Run the DiffusionGemma SoloSpec adapter

The released rank-512 adapter runs on the DiffusionGemma text decoder in causal mode. The BF16 PyTorch example verifies one chain per block. The paper's GB300 and DGX Spark timing measurements also used a separately trained LiteTree scorer.

## Download and verify the adapter

Install the Hugging Face CLI with `python -m pip install -U huggingface_hub`. Download the adapter from its original weight revision and the published checksums from the model card repository.

```sh
model=nvidia/diffusiongemma-26B-A4B-it-NVFP4-SoloSpec
hf download "$model" adapter_model.safetensors adapter_config.json \
  --revision ab18a69696f6a0a3f3a9e730a4be987872cc5db2 \
  --local-dir diffusiongemma-solospec
hf download "$model" SHA256SUMS --revision 9d1e816531eeee4d280f39502976efd86e678574 \
  --local-dir diffusiongemma-solospec
(cd diffusiongemma-solospec && sha256sum -c SHA256SUMS)
```

On macOS use `shasum -a 256 -c SHA256SUMS`. Both files should report `OK`. To inspect the tensor count and stored parameters, run the following from the adapter directory.

```python
import json
import math
import struct
from pathlib import Path

config = json.loads(Path("adapter_config.json").read_text())
with Path("adapter_model.safetensors").open("rb") as weights:
    header_length = struct.unpack("<Q", weights.read(8))[0]
    tensors = json.loads(weights.read(header_length))
tensors.pop("__metadata__", None)
parameter_count = sum(math.prod(t["shape"]) for t in tensors.values())
print(config["r"], config["lora_alpha"], len(tensors), parameter_count)
# 512 1024 230 367656960
```

## Run the BF16 PyTorch example

Google's BF16 DiffusionGemma supplies the decoder weights. The Google Gemma 4 repository supplies the causal model configuration and tokenizer. The loader checks model dimensions, translates the native decoder's layer, embedding and normalization keys to the causal `model.language_model.*` namespace, then attaches LoRA to 115 matching projections. It uses PyTorch scaled dot-product attention and eager mixture-of-experts routing. [DiffusionGemma BF16 weights](https://huggingface.co/google/diffusiongemma-26B-A4B-it/tree/cd40195554d3cfcb56f34b9adfb66efc790ed5b6) · [Gemma 4 configuration and tokenizer](https://huggingface.co/google/gemma-4-26B-A4B-it/tree/4d7ae4984b7db7de8f8457170b3f1a419ee76d52)

The reference environment used Python 3.12, CUDA 13, PyTorch 2.9.0, Transformers 5.8.1 and PEFT 0.14.0 on a GB300. The BF16 model download is about 52 GB. From the directory containing `diffusiongemma-solospec`, check out the tested code and download the two inputs. Install the CUDA PyTorch environment described in the pinned guide. [Installation](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/docs/PYTORCH.md#install) · [DiffusionGemma PyTorch implementation](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/serving/diffusiongemma/README.md#pytorch)

```bash
git clone https://github.com/NVlabs/SoloSpec.git
git -C SoloSpec checkout --detach f65ee108616dc101c72ace0642a1e2d9cc7315d2
python -m pip install 'pillow==13.0.0'
hf download google/diffusiongemma-26B-A4B-it \
  --revision cd40195554d3cfcb56f34b9adfb66efc790ed5b6 \
  --include '*.safetensors' '*.json' --local-dir diffusiongemma-bf16
hf download google/gemma-4-26B-A4B-it \
  config.json tokenizer.json tokenizer_config.json chat_template.jinja \
  --revision 4d7ae4984b7db7de8f8457170b3f1a419ee76d52 --local-dir gemma4-config
(cd diffusiongemma-bf16 && sha256sum -c ../SoloSpec/serving/diffusiongemma/bf16-shards.sha256)

PYTHONPATH="$PWD/SoloSpec/code" python SoloSpec/serving/diffusiongemma/run_pytorch.py \
  --model diffusiongemma-bf16 --stock gemma4-config \
  --adapter diffusiongemma-solospec \
  --prompt 'Write a Python function that computes the n-th Fibonacci number and explain its time complexity.' \
  --max-new-tokens 96 --check
```

The BF16 checker also runs the first draft block with and without LoRA and reports the largest absolute logit change. It rejects a zero or nonfinite change.

On one GB300 this prompt generated 96 greedy tokens in nine verifier calls. Every token matched autoregressive decoding. Add `--temperature 1 --seed 1234` to check seeded sampling at top-k 20 and top-p 0.95. That run generated 96 tokens in 11 verifier calls and reproduced the same token IDs on a second run. The short prompt “What is 2 + 2? Answer only with the digit.” returned `4` followed by the turn-end token (106) in both modes.

## Train a new adapter in PyTorch

The training walkthrough uses the same BF16 DiffusionGemma weights and Google Gemma 4 tokenizer. Supply a UTF-8 file with one prompt per line. The example trains a fresh rank-8 LoRA on 115 attention projections, then reloads it for a held-out greedy comparison. On GB300, all 115 LoRA-B matrices changed after three training steps, and the reloaded adapter matched all 32 autoregressive tokens on the held-out prompt. [Training and reload commands](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/serving/diffusiongemma/README.md#train-a-new-adapter-in-pytorch)

## Serve the NVFP4 model with SGLang

Use the GB200 container and the three model downloads in the implementation guide. This example uses the NVIDIA NVFP4 target, the Google configuration and tokenizer, and the same rank-512 adapter. Run from the SoloSpec repository root inside the container. [Container and model preparation](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/serving/diffusiongemma/README.md#sglang-on-gb200)

```bash
git fetch origin main
git checkout --detach f65ee108616dc101c72ace0642a1e2d9cc7315d2
bash serving/sglang_qwen38/setup.sh --diffusiongemma "$PWD/runtime-gemma"
python3 serving/diffusiongemma/launch_sglang.py \
  --model weights/diffusiongemma-nvfp4 --stock weights/gemma4-config \
  --adapter weights/diffusiongemma-adapter --runtime "$PWD/runtime-gemma" \
  --output "$PWD/run-gemma"
```

Run the checker from a second shell in the same container. Its default prompt is “Write a Python function that adds two numbers.”

```bash
python3 serving/diffusiongemma/check_sglang.py \
  --tokenizer weights/gemma4-config --stats "$PWD/run-gemma/stats.jsonl"
python3 serving/diffusiongemma/check_sglang.py \
  --tokenizer weights/gemma4-config --stats "$PWD/run-gemma/stats.jsonl" --temperature 1
```

For a 32-node tree, pass `--tree` and a fresh output directory to the launcher. Pass `--tree` and that directory's `stats.jsonl` to the checker. This mode selects eight branches per draft row and carries the verifier's top-ten token predictions. It builds the tree directly from the draft logits. The linked guide also shows how to run a separate autoregressive control.

On one GB200, both modes matched the control's 32 greedy tokens in three verifier rounds. At temperature 1, top-k 20, top-p 0.95 and seed 1234, the linear chain used two rounds and the tree used three. Both reproduced their own sampled token IDs. The arithmetic prompt returned `4` and reached turn-end token 106 in every mode.

## Long-prompt behavior on GB200

The NVFP4 linear chain and tree matched all 32 greedy tokens on the 22-token coding prompt. On the 1,092-token arithmetic prompt, every server returned `4` (ID 236812) followed by turn-end (106), both greedily and at temperature 1.

On the 1,088-token histogram prompt, ordinary autoregressive decoding and both verifiers matched through eight greedy tokens. At token nine, the autoregressive server chose 7132 and both verifiers chose 15779. The chain and tree first differed from each other at token 24. They stopped at turn-end after 29 tokens, while the autoregressive server reached the 32-token cap. Supplying the eight shared tokens in the input made all three choose 7132 next. A separate control also changed the frozen autoregressive output by moving part of the shared prefix into prefill with deterministic inference enabled. [Reproduce the greedy comparison](https://github.com/NVlabs/SoloSpec/blob/f65ee108616dc101c72ace0642a1e2d9cc7315d2/serving/diffusiongemma/README.md#long-prompt-greedy-comparison)
