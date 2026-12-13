# Run the matched Lightning adapter and LiteTree head

The public model repository pairs the rank-512 adapter with its learned scorer. Install the Hugging Face CLI using `python -m pip install -U huggingface_hub`.

```bash
model=nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec
hf download "$model" adapter_model.safetensors adapter_config.json \
  tree_head/model.safetensors solospec_config.json manifest.json SHA256SUMS \
  --revision litetree-v2 --local-dir nemotron-lightning-solospec
(cd nemotron-lightning-solospec && sha256sum -c SHA256SUMS)
hf download nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-NVFP4 \
  --revision cc84af2fe71647d87f4486c064f320e1e7535243 --local-dir nemotron-lightning-target
```

On macOS use `shasum -a 256 -c SHA256SUMS`. All four entries should report `OK`. The tensor-only LiteTree file has SHA-256 `d1725e29e3c245a0f58fe89258920977f3fe2176bed3f71bc6d07a9bc0010afd`.

## Runtime requirements

Load the adapter, `solospec_config.json` and the matched `tree_head/model.safetensors` from the same model directory. The draft uses the layer names and shared top-six expert routing settings in the configuration. LiteTree ranks 20 candidates at each of seven draft positions. The complete NVFP4 target verifies the eight-node tree. The machine-readable manifest records the training and serving identities. [Model settings](solospec_config.json) · [Checkpoint manifest](manifest.json)

## Serve the NVFP4 target with vLLM

The vLLM walkthrough downloads the public inputs, verifies their checksums and prepares the adapter and learned scorer for an NVFP4 server. It includes commands for autoregressive, chain and learned-tree decoding on a GB200. [Prepare the model and runtime](https://github.com/NVlabs/SoloSpec/blob/fc6842d219f51e2ef7a1b4d3f200c72bcd12acd5/serving/vllm/nemotron-lightning/README.md#download-and-prepare) · [Send a request](https://github.com/NVlabs/SoloSpec/blob/fc6842d219f51e2ef7a1b4d3f200c72bcd12acd5/serving/vllm/nemotron-lightning/README.md#make-a-request) · [GB200 validation](https://github.com/NVlabs/SoloSpec/blob/fc6842d219f51e2ef7a1b4d3f200c72bcd12acd5/serving/vllm/nemotron-lightning/README.md#validation-on-gb200)

On the 28-token Fibonacci prompt, the learned tree matched all autoregressive token IDs in both greedy decoding and sampling with the documented seed. In each case it accepted 24 of 28 proposed tokens over four rounds. The linear chain matched all 28 greedy IDs and 27 of 28 sampled IDs. Each mode reproduced its 28-token output on a second request with the same settings.

The 48-token train-station prompt used temperature 1, top-p 0.95, top-k 20 and seed 1246. All four GB200 servers in the repeat checks handled one request at a time with prefix caching disabled. The traced worker returned the same 48 IDs on four requests. On the first worker without tracing, the initial request and its immediate repeat first differed at token three (1256 versus 1065). The last three requests at seed 1246 matched one another.

Two more workers ran the learned tree without tracing. One reproduced the same 48 IDs on all four requests. The other first ran the same prompt at seed 2718. Its first two requests at seed 1246 matched, but after two intervening requests token three changed from 1256 to 1065. The next repeat recovered all 48 original IDs. The first seed-1246 outputs from these two workers differed at token 29.

On a separate 48-token train-station request, the learned scorer ran 18 times. The target verified 17 proposals. On all 17, the parents of the active nodes matched the scorer’s proposal and the learned acceptance callback ran. Sixteen of these trees branched. A four-token greedy request used two learned proposals, both linear chains. [Trace a learned tree](https://github.com/NVlabs/SoloSpec/blob/fc6842d219f51e2ef7a1b4d3f200c72bcd12acd5/serving/vllm/nemotron-lightning/README.md#trace-a-learned-tree-for-one-request)

In the separate tree-versus-chain comparison on the 48-token prompt, vLLM’s scheduler reported 17 draft rounds with 30 of 119 proposed tokens accepted for the learned tree. The linear chain took 23 draft rounds and accepted 25 of 161 proposed tokens. [Scheduler counters and worker traces](https://github.com/NVlabs/SoloSpec/blob/fc6842d219f51e2ef7a1b4d3f200c72bcd12acd5/serving/vllm/nemotron-lightning/README.md#validation-on-gb200)

## Run the learned tree in PyTorch

The PyTorch example expands the public target weights to BF16 on one GPU. All 6,243 verifier tensors matched the training base byte for byte. Loading the target and running a short autoregressive check on GB200 used 64.15 GB of peak allocated GPU memory. The adapter, tree scorer and training activations need additional memory. Install the environment from the pinned walkthrough, then run from the directory containing the two downloads above. [Install PyTorch](https://github.com/NVlabs/SoloSpec/blob/a2a984cc7785c0d9e67e6ecc8e5cf33b56dc5b3b/serving/nemotron_lightning/README.md#install) · [Run the released pair](https://github.com/NVlabs/SoloSpec/blob/a2a984cc7785c0d9e67e6ecc8e5cf33b56dc5b3b/serving/nemotron_lightning/README.md#run-the-released-pair)

```bash
git clone https://github.com/NVlabs/SoloSpec.git
git -C SoloSpec checkout --detach a2a984cc7785c0d9e67e6ecc8e5cf33b56dc5b3b
PYTHONPATH="$PWD/SoloSpec/pytorch" python SoloSpec/serving/nemotron_lightning/run_pytorch.py generate \
  --model nemotron-lightning-target --pair nemotron-lightning-solospec \
  --prompt 'What is the capital of France? Answer in one word.' \
  --max-new-tokens 24 --check
```

The command prints generated token IDs and the proposed tree for each round. On GB200 the learned tree produced `Paris` (ID 42572) and the end-of-turn token (ID 11) in one verifier round. Both token IDs matched autoregressive decoding.

## Train a draft adapter in PyTorch

Supply a text file with one user prompt per line. The walkthrough trains a fresh rank-8 draft adapter, saves it locally, reloads it and checks a held-out completion against the frozen target. On GB300, both the three-step adapter and its one-step continuation passed the greedy comparison after reload. Locally trained adapters use chain verification. The released learned scorer is paired with the rank-512 adapter above. [Training and reload commands](https://github.com/NVlabs/SoloSpec/blob/a2a984cc7785c0d9e67e6ecc8e5cf33b56dc5b3b/serving/nemotron_lightning/README.md#train-a-draft-adapter)

The preceding release remains available at its original revision. Its serving recipe uses that release's model files and configuration. [Previous checkpoint and guide](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec/tree/a645ce8a10ec1381eca57e21640af289b31e68b2)
