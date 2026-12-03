---
license: other
license_name: nvidia-open-model-license
license_link: >-
  https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/
library_name: ising-decoding
tags:
- quantum
- qec
- error_correction
- decoders
- Ising Decoding
---

# Ising-Decoder-SurfaceCode-1-Accurate Overview


<div align="center" style="line-height: 1;">

<a href="https://research.nvidia.com/publication/2026-04_fast-ai-based-pre-decoders-surface-codes" target="_blank" style="margin: 2px;">
    <img alt="Paper" src="https://img.shields.io/badge/📝Paper-Read Now!-536af5?color=76B900&logoColor=white" style="display: inline-block; vertical-align: middle;"/>
</a>
<a href="https://github.com/NVIDIA/Ising-Decoding" target="_blank" style="margin: 2px;">
    <img alt="Source Code" src="https://img.shields.io/badge/github-repo-blue?logo=github" style="display: inline-block; vertical-align: middle;"/>
</a>
<a href="https://developer.nvidia.com/ising" target="_blank" style="margin: 2px;">
    <img alt="Homepage" src="https://img.shields.io/badge/🏠Ising Developer Page-Learn More Here!-536af5?color=76B900&logoColor=white" style="display: inline-block; vertical-align: middle;"/>
</a>
</div>

![ler vs time frontier chart p0.003 0.006 dark](ler_vs_time_model_card_p0.003_0.006_X_dark.svg#hf-dark-mode-only)
![ler vs time frontier chart p0.003 0.006 light](ler_vs_time_model_card_p0.003_0.006_X_light.svg#hf-light-mode-only)



## Model Summary

| | |
|:---|:---|
| **Total Parameters** | ~1.8x10^6 |
| **Architecture** | Convolutional Neural Network (CNN) |
| **Minimum GPU Requirement** |  NVIDIA Ampere (validated: A100) |
| **Best For** | processing quantum error correction syndrome volumes across space and time |
| **License** | [NVIDIA Open Model License](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/) |
| **Release Date** | April 14, 2026 |

## Description:
Ising-Decoder-SurfaceCode-1-Accurate predicts local corrections for rotated surface-code quantum error correction syndromes, reducing logical error rates by at least 2x when combined with a standard decoder. Ising-Decoder-SurfaceCode-1-Accurate v0.1.0 was developed by NVIDIA.

This model is ready for commercial/non-commercial use.

## Publication

This implementation accompanies the paper:

Christopher Chamberland, Jan Olle, Muyuan Li, Scott Thornton, and Igor Baratta,
"Fast and accurate AI-based pre-decoders for surface codes,"
[arXiv:2604.12841](https://arxiv.org/abs/2604.12841), 2026.
[doi:10.48550/arXiv.2604.12841](https://doi.org/10.48550/arXiv.2604.12841)

Please cite the paper if you use this repository in research or published work.

## Governing Terms:
Use of the model is governed by the [NVIDIA Open Model License](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/).

## Deployment Geography:
Global

### Use Case:
Quantum computing researchers and engineers building rotated surface-code QEC systems who need a lightweight predecoder to reduce logical error rates by 2–4× and accelerate decoding throughput alongside standard decoders (e.g., MWPM/PyMatching). Intended for the noise model and code distances described in Scope of Validity; other settings require retraining.<br>

## Scope of Validity and Known Limitations

**Noise model.** This checkpoint was trained on a single synthetic noise distribution: circuit-level Pauli noise on a rotated surface-code memory circuit (25-parameter family, see Training Dataset). The reported logical error rate reductions hold only for syndromes drawn from that distribution. Like all learned decoders, it does not transfer to a different noise model or circuit layout, including real device data. For any other noise model, train or fine-tune your own checkpoint with the open training pipeline at https://github.com/NVIDIA/Ising-Decoding; Section V of the [paper](https://huggingface.co/papers/2604.12841) shows how to fit an effective noise model to hardware syndromes and train on it.

**Code distance.** The network was trained at d = T = 13 (its receptive field). Results are reported for d >= 13 (up to d = 31 via the fully convolutional architecture). Distances below the receptive field (d < 13) were not part of training or evaluation, and no performance is claimed there.

**Hardware.** All latency and throughput figures are measured on NVIDIA GPUs (see Inference). The model runs on CPU through PyTorch, but CPU latency is orders of magnitude higher and is not representative of the decoder.

## Reference(s):
- [NVIDIA Quantum Predecoder](https://github.com/NVIDIA/Ising-Decoding)

## Model Architecture:
**Architecture Type:** Convolutional Neural Network (CNN) <br>

**Network Architecture:** Custom 3D CNN — sequential stack of same-padded 3D convolutions <br>


**Number of model parameters:** ~1.8x10^6 <br>


The pre-decoder is a lightweight 3D convolutional neural network (CNN) that
processes syndrome volumes across space and time.

**Layers**
Both checkpoints use a sequential stack of 3D convolutions with same-padding
(padding = kernel_size // 2), so the spatial and temporal dimensions are
preserved through every layer. An intermediate dropout layer follows each
convolution except the last. No batch normalization is applied.

| Checkpoint    | Layers | Channel widths              | Kernel size | Receptive field |
|---------------|--------|-----------------------------|-------------|-----------------|
| R=9  fast     | 4      | 4 -> 128 -> 128 -> 128 -> 4 | 3x3x3       | R = 9           |
| R=13 accurate*| 6      | 4 -> 128 (x5) -> 4          | 3x3x3       | R = 13          |

(* this checkpoint)

Receptive field formula: 
$$
R = 1 + \sum_{i=1}^{l} (kernel\_size\_i - 1)
$$
where \\(l\\) is the number of layers.

**Activation**
GELU (configurable at training time; GELU used for both public checkpoints).

**Parameter count (approximate)**
- R=9  fast:               ~913 K parameters
- R=13 accurate (this checkpoint): ~1.8 M parameters

**Precision**
Both checkpoints are stored in fp16 (half precision). The runner
automatically sets cfg.enable_fp16 = True on load.

## Input(s): <br>
**Input Type(s):** Quantum Error Correction Syndrome Tensor <br>

**Input Format(s):**
- Tensor: float32 NumPy array or PyTorch tensor of shape (B, 4, T, D, D) <br>

**Input Parameters:** Five-Dimensional (5D) — (Batch, Channels, Time, Distance, Distance) <br>

**Other Properties Related to Input:**
- Shape: (B, 4, T, D, D) — batch x 4 syndrome channels x T rounds x D x D qubit grid <br>
- The 4 channels encode X- and Z-basis detector outcomes for the two Pauli frame components (XL and ZL) of the surface code, and geometric representation of X and Z detectors with normalized weights <br>
- dtype: float32 (cast to fp16 internally at inference time) <br>
- Range: binary {0, 1} per element — 0 = no syndrome, 1 = syndrome fired <br>
- Constraints: D and T may exceed the receptive field (R = 13) — the network is fully convolutional and is evaluated at distances up to d = 31; training used D = T = 13. Distances below the receptive field are outside the validated range (see Scope of Validity) <br>
- The circuit must use one of the four supported surface-code orientations: O1, O2, O3, O4 <br>
- The noise model must be a circuit-level Pauli channel consistent with the training distribution (see Scope of Validity); syndromes from other noise models or hardware require a retrained checkpoint.<br>

## Output(s)

**Output Type(s):** Quantum Error Correction Prediction Tensor <br>

**Output Format(s):**
- Tensor: float32 PyTorch tensor of shape (B, 4, T, D, D) <br>

**Output Parameters:** Five-Dimensional (5D) — (Batch, Channels, Time, Distance, Distance) <br>

**Other Properties Related to Output:**
- Shape: (B, 4, T, D, D) — same shape as input <br>
- 4 correction channels: predicted X-frame and Z-frame spacelike corrections per qubit site and round, and X and Z timelike stabilizer flips for each round <br>
- dtype: float32 (logits; not binary — thresholding or downstream decoding is applied by the runner) <br>
- The corrections are consumed by the downstream global decoder such as MWPM (PyMatching) to produce the final logical decision. The model output alone is not a logical correction. <br>

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## Software Integration:
**Runtime Engine(s):**
* Not Applicable (N/A) — NVIDIA Quantum Predecoder framework <br>

**Supported Hardware Microarchitecture Compatibility:**

| Microarchitecture | Notes / Validated Hardware |
| :--- | :--- |
| **NVIDIA Blackwell** | (validated: RTX Pro 6000) |
| **NVIDIA Hopper** | (validated: H100) |
| **NVIDIA Lovelace** | |
| **NVIDIA Ampere** | (validated: A100) |
| **NVIDIA Turing** | |
| **NVIDIA Volta** | or newer (compute capability >= 7.0) |

**Supported Operating System(s):**
* Linux (x86-64; Ubuntu 24.04 tested in CI) <br>

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s):
0.1.0

## Training, Testing, and Evaluation Datasets:

## Training Dataset:

### Data Modality:
* Other: Synthetic quantum error correction syndrome data <br>

**Training Data Size:**
* Other: 6.3×10^9 synthetic examples (generated on-the-fly; not stored persistently) <br>

**Data Collection Method by dataset:**
* Synthetic <br>

**Labeling Method by dataset:**
* Synthetic <br>

**Properties:** Synthetically generated circuit-level syndrome data from rotated surface-code memory simulations (Stim); generated on-the-fly during training and immediately destroyed. No persistent dataset exists. <br>

### Testing Dataset:

**Data Collection Method by dataset:**
* Synthetic <br>

**Labeling Method by dataset:**
* Synthetic <br>

**Properties:** Synthetically generated; same distribution as training data. <br>

### Evaluation Dataset:

**Benchmark Score:** At least 2x LER reduction vs PyMatching baseline; up to 4x at distance-31. Evaluated on synthetic data only, d ∈ {13, …, 31}, on NVIDIA GPU. No hardware data was used.

**Data Collection Method by dataset:**
* Synthetic <br>

**Labeling Method by dataset:**
* Synthetic <br>

**Properties:** Synthetically generated circuit-level syndrome data from rotated surface-code memory simulations (Stim). <br>

## Inference:
**Acceleration Engine:**
PyTorch (primary runtime). Optional ONNX Runtime or NVIDIA TensorRT via ONNX export (ONNX_WORKFLOW
environment variable). FP16 precision supported natively in SafeTensors format; INT8/FP8 quantization
available via NVIDIA ModelOpt export pipeline.

**Test Hardware:** NVIDIA GPU (CUDA-capable, compute capability >= 7.0 recommended for FP16 tensor core utilization). Models were validated on NVIDIA A100 and H100 GPUs. CPU-only inference is supported through PyTorch but is significantly slower. Published latency figures are GPU-only; CPU numbers should not be compared against them.

## Ethical Considerations:
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications.  When downloaded or used in accordance with our terms of service, developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.
For more detailed information on ethical considerations for this model, please see the Model Card++ [Bias](bias_subcard.md), [Explainability](explainability_subcard.md), [Safety & Security](safety_and_security_subcard.md), and [Privacy](privacy_subcard.md) Subcards.
Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).

