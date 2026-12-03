---
license: openmdw-1.1
library_name: ising-decoding
tags:
- Ising Decoding
- quantum
- qec
- decoders
- error_correction
---
# Ising-Decoder-ColorCode-1-Fast Overview

<div align="center" style="line-height: 1;">

<a href="https://developer.nvidia.com/blog/nvidia-ising-decoding-cuts-color-code-logical-error-rates-by-over-300x" target="_blank" style="margin: 2px;">
    <img alt="Paper" src="https://img.shields.io/badge/📝Paper-Read Now!-536af5?color=76B900&logoColor=white" style="display: inline-block; vertical-align: middle;"/>
</a>
<a href="https://github.com/NVIDIA/Ising-Decoding" target="_blank" style="margin: 2px;">
    <img alt="Source Code" src="https://img.shields.io/badge/github-repo-blue?logo=github" style="display: inline-block; vertical-align: middle;"/>
</a>
<a href="https://developer.nvidia.com/ising" target="_blank" style="margin: 2px;">
    <img alt="Homepage" src="https://img.shields.io/badge/🏠Ising Developer Page-Learn More Here!-536af5?color=76B900&logoColor=white" style="display: inline-block; vertical-align: middle;"/>
</a>
</div>

![End-to-end per-round LER vs decode runtime at p=0.1% (X basis): pre-decoder + Chromobius vs Chromobius alone, across code distances](end_to_end_runtime_vs_ler_modelB_basis_X_p0p001_dark.svg#hf-dark-mode-only)
![End-to-end per-round LER vs decode runtime at p=0.1% (X basis): pre-decoder + Chromobius vs Chromobius alone, across code distances](end_to_end_runtime_vs_ler_modelB_basis_X_p0p001_light.svg#hf-light-mode-only)




## Description:
Ising-Decoder-ColorCode-1-Fast predicts physical space-time corrections that sparsify the input syndrome (producing a residual syndrome) for triangular color code quantum error correction circuits, reducing logical error rates by at least 2x when combined with a standard global color code decoder. Ising-Decoder-ColorCode-1-Fast v0.1.0 was developed by NVIDIA.

This model is ready for commercial or non-commercial use.

## Publication

This implementation accompanies the paper:

Jan Olle, Christopher Chamberland, Muyuan Li, Igor Baratta,
"Fast and accurate AI-based pre-decoders for color codes"
[arXiv:2607.10058](https://arxiv.org/abs/2607.10058), 2026.
[doi:10.48550/arXiv.2607.10058](https://doi.org/10.48550/arXiv.2607.10058)

Please cite the paper if you use this repository in research or published work.


### License/Terms of Use:
GOVERNING TERMS: Use of this model is governed by the [OpenMDW-1.1 License](License.md).

### Deployment Geography:
Global

### Use Case:
Quantum computing researchers and engineers building triangular color code QEC systems who need a lightweight predecoder to reduce logical error rates and accelerate decoding throughput alongside any standard global color code decoder (we use Chromobius as an open-source example). Intended for the noise model and code distances described in Scope of Validity; other settings require retraining.<br>

### Release Date:
Hugging Face 07/21/2026 via https://huggingface.co/nvidia/Ising-Decoder-ColorCode-1-Fast <br>

## Scope of Validity and Known Limitations

**Noise model.** This checkpoint was trained on a single synthetic noise distribution: 
circuit-level depolarizing noise at p ≈ 4×10⁻³ on the triangular color code, superdense schedule with Z feed-forward (see Training Dataset). 
The reported logical error rate reductions hold only for syndromes drawn from that distribution. Like all learned decoders, 
it does not transfer to a different noise model or circuit layout, including real device data. 
For any other noise model, train or fine-tune your own checkpoint with the open training pipeline at https://github.com/NVIDIA/Ising-Decoding; Section V of the
companion surface-code [paper](https://huggingface.co/papers/2604.12841) (arXiv:2604.12841, "Noise learning architecture from syndrome statistics") shows how to fit an effective noise model to hardware
syndromes and train on it.

**Code distance.** The network was trained at d = T = 13 (its receptive field) and evaluated at d ∈ {5, 9, 13, 17, 21, 31} (the architecture is fully
convolutional, so d and T may differ from the training values). The relative logical error rate improvement grows with code distance and is smallest at 
distances below the receptive field; the headline figures refer to d >= 13.

**Hardware.** All latency and throughput figures are measured on NVIDIA GPUs (see Inference). The model runs on CPU through PyTorch, but CPU latency is orders of magnitude higher and is not representative of the decoder.

## Reference(s):
- [NVIDIA Quantum Predecoder](https://github.com/NVIDIA/Ising-Decoding)
- [Chromobius color code decoder](https://github.com/quantumlib/Chromobius)

## Model Architecture:
**Architecture Type:** Convolutional Neural Network (CNN) <br>

**Network Architecture:** Custom 3D CNN — bottleneck residual cascade of same-padded 3D convolutions (`predecoder_memory_cascade`) <br>

**Number of model parameters:** ~2.94x10^6 (2,936,580) <br>

The pre-decoder is a lightweight 3D fully-convolutional neural network (CNN) that
processes color code syndrome volumes across space and time.

**Layers**
The network is a bottleneck residual cascade of same-padded 3D convolutions
(padding = kernel_size // 2), so the spatial and temporal dimensions are
preserved through every layer. A plain 3D-convolution stem lifts the 4 input
channels to an embedding width of 512; a cascade of residual bottleneck blocks
(bottleneck ratio 4, i.e. a 128-wide inner projection) then operates at that
width, and a final 3D-convolution head projects back to 4 output channels.
Each residual bottleneck block applies a pre-activation BatchNorm3d → SiLU pair
before each of its three convolutions (the 1×1×1 reduce, the k×k×k
message-passing, and the 1×1×1 restore), so the released checkpoint carries the
corresponding BatchNorm parameters and running statistics; the plain input stem
has no batch normalization. Dropout (p = 0.01) is applied inside the cascade.

| Checkpoint                | Stem                | num_blocks | Embedding width | Bottleneck ratio | Kernel size | Receptive field |
|---------------------------|---------------------|------------|-----------------|------------------|-------------|-----------------|
| ColorCode-1-Fast (d=13) * | plain Conv3d 4->512 | 6          | 512             | 4                | 3x3x3       | R = 13          |

(* this checkpoint)

**Activation**
SiLU. The `predecoder_memory_cascade` architecture uses SiLU internally; the
training-time `activation` config field is inert for this model.

**Parameter count (approximate)**
- ColorCode-1-Fast (this checkpoint): ~2.94 M parameters (2,936,580)

**Precision**
The released checkpoint is stored in fp16 (half precision); the runner
automatically sets cfg.enable_fp16 = True on load. (Training was performed in
fp32 — see the Training Configuration section.)

## Input(s): <br>
**Input Type(s):** Quantum Error Correction Syndrome Tensor <br>

**Input Format(s):**
- Tensor: float32 NumPy array or PyTorch tensor of shape (B, 4, T, H, W) <br>

**Input Parameters:** Five-Dimensional (5D) — (Batch, Channels, Time, Height, Width) <br>

**Other Properties Related to Input:**
- Shape: (B, 4, T, H, W) — batch x 4 syndrome channels x T rounds x an H x W rectangular embedding of the triangular color code lattice, with H = d + (d − 1) // 2 rows and W = d columns for code distance d. Example: d = 13, T = 13 → (B, 4, 13, 19, 13) <br>
- The 4 channels encode the X- and Z-basis color code detector data (color partitions of the triangular color code) over the space-time syndrome volume <br>
- dtype: float32 (cast to fp16 internally at inference time) <br>
- Range: binary {0, 1} per element — 0 = no syndrome, 1 = detector fired <br>
- Constraints: d and T may exceed the receptive field (RF = 13) — because the network is fully convolutional, a single d=13 checkpoint is evaluated at distances up to d=31 (H and W scale with d as above); training used d = T = 13 (distance == RF), which gave the best performance <br>
- The network is fully convolutional and does not validate the spatial embedding: a tensor with a different spatial shape (e.g. a square d x d grid) is accepted silently and produces incorrectly mapped predictions. Always build inputs with the H x W embedding above (the repository's data generator emits it) <br>
- The circuit must be a triangular color code using the superdense (nearest-neighbor) circuit schedule with Z feed-forward, consistent with the training distribution <br>
- The noise model must be a circuit-level depolarizing channel consistent with the training distribution (see Scope of Validity); syndromes from other noise models or hardware require a retrained checkpoint.<br>

## Output(s)

**Output Type(s):** Quantum Error Correction Prediction Tensor <br>

**Output Format(s):**
- Tensor: PyTorch tensor of shape (B, 4, T, H, W); dtype matches the checkpoint precision — fp16 for the released checkpoint <br>

**Output Parameters:** Five-Dimensional (5D) — (Batch, Channels, Time, Height, Width) <br>

**Other Properties Related to Output:**
- Shape: (B, 4, T, H, W) — same shape as input <br>
- 4 correction channels: predicted space-time physical corrections (X- and Z-basis detector predictions across the color partitions) per lattice site and round <br>
- dtype: precision-dependent logits — the released fp16 checkpoint returns fp16 logits (the evaluation path autocasts float32 inputs but does not cast the logits back to fp32); cast the logits to float32 explicitly if downstream buffers, ONNX/TensorRT bindings, or numerical post-processing require it. Logits are not binary — thresholding or downstream decoding is applied by the runner <br>
- The predicted correction sparsifies the syndrome into a residual that is consumed by a downstream global decoder (e.g. Chromobius) to produce the final logical decision. The model can be run as a standalone decoder, but performs poorly alone; pairing it with a global decoder delivers the reported results. <br>

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## Software Integration:
**Runtime Engine(s):**
* Not Applicable (N/A) — NVIDIA Quantum Predecoder framework <br>

**Supported Hardware Microarchitecture Compatibility:** <br>
* NVIDIA Ampere <br>
* NVIDIA Blackwell <br>
* NVIDIA Hopper <br>
* NVIDIA Lovelace <br>
* NVIDIA Turing <br>
* NVIDIA Volta or newer (compute capability >= 7.0) <br>

**Supported Operating System(s):**
* Linux (x86-64; tested in CI) <br>
* Linux (ARM64/aarch64; validated on NVIDIA Grace-based systems — trained on GB200, benchmarked on GB300 with Grace CPU) <br>

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s):
0.1.0 — Model B (paper "Fast" variant, `predecoder_memory_cascade`, plain stem), 2,936,580 parameters. Released snapshot: the final epoch of the 400-epoch run — validation LER improved through the last epoch, so the best checkpoint is the final one (best validation LER 0.004358 at d=13, n_rounds=13, p≈4×10⁻³). Trained in fp32; released as an fp16 export. Checkpoint file: `ising_decoder_color_code_1_fast_r13_v1.0.400_fp16.safetensors`.

## Training, Testing, and Evaluation Datasets:

## Training Dataset:

### Data Modality:
* Other: Synthetic quantum error correction syndrome data <br>

**Training Data Size:**
* Other: Procedurally generated color code syndromes; 16,777,216 samples per epoch × 400 epochs ≈ 6.71×10⁹ samples total, generated on-the-fly and not stored persistently. No persistent dataset exists. <br>

**Data Collection Method by dataset:**
* Synthetic <br>

**Labeling Method by dataset:**
* Synthetic <br>

**Properties:** Synthetically generated circuit-level color code syndrome data from triangular color code memory simulations (superdense / nearest-neighbor schedule with Z feed-forward, circuit-level depolarizing noise); generated on-the-fly during training with cuStabilizer (Stim is used only to parse circuits into our internal representation, not to generate data), then immediately destroyed. No persistent dataset exists. <br>

### Training Configuration:

* **Objective:** predict the physical space-time correction that sparsifies the input syndrome (residual-syndrome training) for triangular color code memory circuits. <br>
* **Training distribution:** color code, distance d = 13, n_rounds = 13, both measurement bases; superdense (nearest-neighbor) schedule with Z feed-forward; circuit-level color code depolarizing noise, i.i.d. sampling at p ≈ 4×10⁻³ (p ∈ [0.0039, 0.0041]); no timelike hyper-edges, Y errors not decomposed. <br>
* **Optimizer:** Lion — learning rate 1×10⁻⁵, weight decay 1×10⁻⁷, β₂ = 0.95. <br>
* **LR schedule:** warmup-then-decay — 100 warmup steps, decay milestones at [0.25, 0.5, 1.0] of the run, γ = 0.7, minimum LR 1×10⁻⁶. <br>
* **EMA:** enabled, decay 1×10⁻⁴. <br>
* **Batch schedule:** per-step batch ramps 256 → 1024 over the first epoch; gradient accumulation ×2 across 8 GPUs → effective global batch 16,384. <br>
* **Epochs / samples:** 400 epochs × 16,777,216 samples per epoch ≈ 6.71×10⁹ samples total (generated on-the-fly). <br>
* **Validation:** loss validation every epoch (65,536 samples); logical-error-rate (LER) validation every 20 epochs. Best validation LER 0.004358 at the final (epoch-400) snapshot. <br>
* **Precision / compilation:** fp32 weights (fp16/bf16 disabled); TF32 matmul and cuDNN paths enabled; `torch.compile` enabled (default mode). <br>
* **Infrastructure:** 8× NVIDIA GB200 (2 nodes × 4), multi-node DDP; container `nvcr.io/nvidia/pytorch:26.04-py3` (PyTorch 2.12); source revision `bebe858c`. <br>

### Testing Dataset:

**Data Collection Method by dataset:**
* Synthetic <br>

**Labeling Method by dataset:**
* Synthetic <br>

**Properties:** Synthetically generated; same distribution as training data. <br>

### Evaluation Dataset:

**Benchmark Score:** At least 2x logical-error-rate reduction vs Chromobius baseline; up to ~356x at distance-31, p = 0.002 (X basis). Evaluations use n_rounds = d and report both X and Z bases over d ∈ {5, 9, 13, 17, 21, 31}, on NVIDIA GPU. No hardware data was used.

**Data Collection Method by dataset:**
* Synthetic <br>

**Labeling Method by dataset:**
* Synthetic <br>

**Properties:** Synthetically generated circuit-level color code syndrome data from triangular color code memory simulations (Stim / Chromobius detector-error-model conventions). <br>

### Evaluation Results:

End-to-end per-round logical error rate vs. single-shot (batch size 1) decode runtime for the
pre-decoder + Chromobius pipeline compared with standalone Chromobius, across code distances at
physical error rate p = 0.1 % (X basis). The pre-decoder runs at FP8 precision on a single NVIDIA
GB300 GPU; Chromobius is timed on a single Grace Neoverse-V2 CPU.


![End-to-end per-round LER vs decode runtime at p=0.1% (X basis): pre-decoder + Chromobius vs Chromobius alone, across code distances](end_to_end_runtime_vs_ler_modelB_basis_X_p0p001_dark.svg#hf-dark-mode-only)
![End-to-end per-round LER vs decode runtime at p=0.1% (X basis): pre-decoder + Chromobius vs Chromobius alone, across code distances](end_to_end_runtime_vs_ler_modelB_basis_X_p0p001_light.svg#hf-light-mode-only)


## Inference:
**Acceleration Engine:**
PyTorch (primary runtime). Optional ONNX Runtime or NVIDIA TensorRT via ONNX export. FP16 precision
is supported natively in SafeTensors format; INT8/FP8 quantization is available via the NVIDIA
ModelOpt export pipeline.

**Test Hardware:** NVIDIA GPU (CUDA-capable, compute capability >= 7.0 recommended). CPU-only inference is supported through PyTorch but is significantly slower. Published latency figures are GPU-only; CPU numbers should not be compared against them.

## Quantization:
The released checkpoint is fp16. As with the surface-code models, INT8/FP8 quantization is available
via the NVIDIA ModelOpt export pipeline (ONNX export and TensorRT). Quantization does not change the
model's parameters or training data — it is an inference-time deployment optimization.

## Ethical Considerations:
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.
For more detailed information on ethical considerations for this model, please see the [Bias](bias_subcard.md), [Explainability](explainability_subcard.md), [Safety & Security](safety_security_subcard.md), and [Privacy](privacy_subcard.md) Subcards.
Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).