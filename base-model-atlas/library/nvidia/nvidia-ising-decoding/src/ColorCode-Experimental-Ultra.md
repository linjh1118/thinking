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
# Ising-Decoder-ColorCode-Experimental-Ultra Overview

<div align="center" style="line-height: 1;">

<a href="https://arxiv.org/abs/2607.10058" target="_blank" style="margin: 2px;">
    <img alt="Paper" src="https://img.shields.io/badge/📝Paper-Read Now!-536af5?color=76B900&logoColor=white" style="display: inline-block; vertical-align: middle;"/>
</a>
<a href="https://github.com/NVIDIA/Ising-Decoding" target="_blank" style="margin: 2px;">
    <img alt="Source Code" src="https://img.shields.io/badge/github-repo-blue?logo=github" style="display: inline-block; vertical-align: middle;"/>
</a>
<a href="https://developer.nvidia.com/ising" target="_blank" style="margin: 2px;">
    <img alt="Homepage" src="https://img.shields.io/badge/🏠Ising Developer Page-Learn More Here!-536af5?color=76B900&logoColor=white" style="display: inline-block; vertical-align: middle;"/>
</a>
</div>

![Logical error rate vs code distance for the 6.6.6 color code with superdense syndrome extraction circuits at p=0.2% (X basis): pre-decoder + Chromobius vs Chromobius alone](ler_vs_distance_color_p0p002_dark.svg#hf-dark-mode-only)
![Logical error rate vs code distance for the 6.6.6 color code with superdense syndrome extraction circuits at p=0.2% (X basis): pre-decoder + Chromobius vs Chromobius alone](ler_vs_distance_color_p0p002_light.svg#hf-light-mode-only)

Logical error rate per shot versus code distance for the 6.6.6 color code with superdense syndrome extraction circuits at p = 0.002 (X basis, n_rounds = d). At d = 17 the model with Chromobius has an 82x lower logical error rate than Chromobius alone. The values are in the Benchmark Score table below.

## Description:  
Ising-Decoder-ColorCode-Experimental-Ultra predicts physical space-time corrections that sparsify the input syndrome (producing a residual syndrome) for triangular color-code quantum error correction circuits. Combined with a standard global color-code decoder (Chromobius) it reduces the logical error rate by 43x at distance 9 and by 83x to 90x at distances 11 to 13 (physical error rate p = 0.001) compared with the global decoder alone. At the training distance 17 the reduction is 54x at p = 0.003. It is the high-accuracy counterpart of Ising-Decoder-ColorCode-1-Fast: same architecture family, about 8.6x more parameters, 2.9x to 23x lower logical error rate at distances 9 to 13 (p = 0.001 to 0.003).  
Ising-Decoder-ColorCode-Experimental-Ultra was developed by NVIDIA as a part of NVIDIA Ising.  
This model is ready for commercial or non-commercial use.  


## Publication

This model accompanies the paper:

Jan Olle, Christopher Chamberland, Muyuan Li, Igor Baratta,
"Fast and accurate AI-based pre-decoders for color codes"
[arXiv:2607.10058](https://arxiv.org/abs/2607.10058), 2026.
[doi:10.48550/arXiv.2607.10058](https://doi.org/10.48550/arXiv.2607.10058)

The results in the paper were obtained with a separately trained model of the same architecture and training configuration, so its numbers differ slightly from the ones in this card.

Please cite the paper if you use this model in research or published work.


### License/Terms of Use:
**GOVERNING DOWNLOAD TERMS:** Use of the model is governed by the [OpenMDW License Agreement, version 1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1).  
The code that trains and runs the model is licensed separately, under the Apache License 2.0, in the [NVIDIA Ising-Decoding](https://github.com/NVIDIA/Ising-Decoding) repository; the weights are not distributed with that repository.
### Deployment Geography:  
Global

### Use Case:  
Quantum computing researchers and engineers building triangular color-code QEC systems who need the lowest logical error rate from a neural pre-decoder running in front of a standard global color-code decoder (we use Chromobius as an open-source example). Intended for the noise model and code distances described in Scope of Validity; other settings require retraining.  
  

### [Expected] Release Date:
HuggingFace 12/01/2026 via https://huggingface.co/nvidia/Ising-Decoder-ColorCode-Experimental-Ultra  

  

## Scope of Validity and Known Limitations

**Noise model.** This checkpoint was trained on a single synthetic noise distribution: circuit-level depolarizing noise at p ≈ 4×10⁻³ on the triangular color code, superdense schedule with Z feed-forward (see Training Dataset). The reported logical error rate reductions hold only for syndromes drawn from that distribution. Like all learned decoders, it does not transfer to a different noise model or circuit layout, including real device data. For any other noise model, train or fine-tune your own checkpoint with the open training pipeline at https://github.com/NVIDIA/Ising-Decoding; Section V of the companion surface-code paper (arXiv:2604.12841, "Noise learning architecture from syndrome statistics") shows how to fit an effective noise model to hardware syndromes and train on it.

**Code distance.** The network was trained at d = T = 17 and evaluated at d ∈ {5, 7, 9, 11, 13, 17} with T = d (the architecture is fully convolutional, so d and T may differ from the training values). The relative logical error rate improvement grows with code distance and is smallest at d = 5. At the training distance d = 17 the reduction is 54x at p = 0.003 and 82x at p = 0.002 (49 events, see Evaluation Dataset).

**Hardware.** The model is designed for NVIDIA GPUs. It runs on CPU through PyTorch, but CPU latency is orders of magnitude higher and is not representative of the decoder. Model inference latency (pre-decoder forward pass only, single shot, batch size 1, TensorRT on one NVIDIA GB200 GPU, n_rounds = d): 0.64 ms at d = 9, 0.77 ms at d = 13 and 1.27 ms at d = 17 with 32-bit floating point (fp32) weights (59 to 74 microseconds per round), and 0.41, 0.52 and 0.76 ms with a 16-bit floating point (fp16) engine built from the fp32 weights (40 to 46 microseconds per round). The global decoder is not included.

## Reference(s):
[NVIDIA Ising-Decoding](https://github.com/NVIDIA/Ising-Decoding)  
[Chromobius color-code decoder](https://github.com/quantumlib/Chromobius)  
[Ising-Decoder-ColorCode-1-Fast](https://huggingface.co/nvidia/Ising-Decoder-ColorCode-1-Fast)  
[Fast and accurate AI-based pre-decoders for color codes](https://arxiv.org/abs/2607.10058)  
[Fast and accurate AI-based pre-decoders for surface codes](https://arxiv.org/abs/2604.12841) (Section V: noise learning architecture from syndrome statistics)  

## Model Architecture:   
**Architecture Type:** Convolution Neural Network (CNN)   
**Network Architecture:** Other: Custom 3D CNN (bottleneck residual cascade of same-padded 3D convolutions, `predecoder_memory_cascade`)  
**This model was developed based on Not Applicable (N/A).**  
**Number of model parameters:** 25.4M (2.54*10^7)  

**Layers:** The network is a bottleneck residual cascade of same-padded 3D convolutions (padding = kernel_size // 2), so the spatial and temporal dimensions are preserved through every layer. A plain 3D-convolution stem lifts the 4 input channels to an embedding width of 1024; a cascade of 11 residual bottleneck blocks (bottleneck ratio 4, i.e. a 256-wide inner projection) then operates at that width, and a final 1×1×1 convolution head projects back to 4 output channels. Each residual bottleneck block applies a pre-activation BatchNorm3d → SiLU pair before each of its three convolutions (the 1×1×1 reduce, the 3×3×3 message-passing, and the 1×1×1 restore), so the released checkpoint carries the corresponding BatchNorm parameters and running statistics; the plain input stem has no batch normalization.

| Checkpoint                            | Stem                 | num_blocks | Embedding width | Bottleneck ratio | Kernel size | Receptive field |
|---------------------------------------|----------------------|------------|-----------------|------------------|-------------|-----------------|
| ColorCode-Experimental-Ultra (d=17) * | plain Conv3d 4->1024 | 12         | 1024            | 4                | 3x3x3       | R = 25          |
| ColorCode-1-Fast (d=13)               | plain Conv3d 4->512  | 6          | 512             | 4                | 3x3x3       | R = 13          |

(* this checkpoint)

**Activation:** SiLU. The `predecoder_memory_cascade` architecture uses SiLU internally; the training-time `activation` and `dropout_p` config fields are inert for this model.

**Parameter count:**
- ColorCode-Experimental-Ultra (this checkpoint): 25,397,764 parameters
- ColorCode-1-Fast (for comparison): 2,936,580 parameters

**Precision:** Trained with bfloat16 (bf16) automatic mixed precision; master weights are 32-bit floating point (fp32). Release precision: fp32 weights (SafeTensors). In our checks 16-bit floating point (fp16) and bf16 inference give the same logical error rate as fp32 within statistics (d = 9, p = 0.003: 3588 / 3597 / 3446 errors in 524,288 shots for fp32 / fp16 / bf16).

## Input:  
**Input Type(s):** Other: Quantum error correction syndrome tensor  
**Input Format(s):** Other: Tensor  
**Input Parameters:** Other: N-Dimensional (ND)  
**Other Properties Related to Input:** The input is a 5D tensor of shape (B, 4, T, H, W) representing syndrome channels over space and time. The 4 channels encode X- and Z-basis detector data; dtype is float32 with binary {0,1} values. The network is fully convolutional, validated for code distances d ∈ {5,7,9,11,13,17} with T=d, and requires inputs matching the triangular color-code embedding and noise model.  
  

## Output:  
**Output Type(s):** Other: Quantum error correction prediction tensor (correction logits)  
**Output Format:** Other: Tensor  
**Output Parameters:** Other: N-Dimensional (ND)  
**Other Properties Related to Output:** The output is a 5D tensor of same shape as input, with 4 correction channels representing X- and Z-basis physical corrections. The dtype consists of precision-dependent logits, not binary, requiring thresholding for downstream decoding. These corrections sparsify the syndrome into a residual for a global decoder such as Chromobius to produce the final logical decision.  
   

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## Software Integration:
**Runtime Engine(s):** Not Applicable (N/A)    
**Supported Hardware Microarchitecture Compatibility:**
* NVIDIA Ampere
* NVIDIA Blackwell
* NVIDIA Hopper
* NVIDIA Lovelace
* NVIDIA Turing
* NVIDIA Volta

**Supported Operating System(s):** Linux  

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.  


## Model Version(s): 
1.0  

**Integration:** Runs in PyTorch through the open NVIDIA Ising-Decoding repository (https://github.com/NVIDIA/Ising-Decoding): load the checkpoint, feed the (B, 4, T, H, W) syndrome tensor, and pass the residual syndrome to a global color-code decoder such as Chromobius.  
 
## Training, Testing, and Evaluation Datasets:  


## Training Dataset:

**Data Modality:** Other: Synthetic quantum error correction syndrome data (procedurally generated, not stored)  

**Other Training Data Size:** Other: 1 Billion to 10 Billion samples (about 3.36×10⁹ synthetic syndrome samples, generated on the fly and not stored)  
**Data Collection Method by dataset:** Synthetic  
**Labeling Method by dataset:** Synthetic  
**Properties (Quantity, Dataset Descriptions, Sensor(s)):** Data count: about 3.36×10⁹ samples (8,388,608 per epoch × 400 epochs). Modality: binary syndrome tensors of triangular color-code memory circuits (no text, image, audio or video). Nature of content: synthetic circuit-level syndrome data from simulations with a superdense schedule, Z feed-forward and circuit-level depolarizing noise, generated on the fly during training with cuStabilizer and destroyed after use, so no persistent dataset exists; the labels come from the same simulation. Linguistic characteristics: Not Applicable (non-linguistic data). No sensors and no personal data are involved.

### Training Configuration:

* **Objective:** predict the physical space-time correction that sparsifies the input syndrome (residual-syndrome training) for triangular color-code memory circuits. <br>
* **Training distribution:** color code, distance d = 17, n_rounds = 17, both measurement bases; superdense (nearest-neighbor) schedule with Z feed-forward; circuit-level color-code depolarizing noise at p ≈ 4×10⁻³ (p ∈ [0.00399, 0.00401]); no timelike hyper-edges, Y errors not decomposed. <br>
* **Optimizer:** Lion — learning rate 1×10⁻⁵, weight decay 1×10⁻⁷, β₂ = 0.99. <br>
* **Learning-rate (LR) schedule:** warmup-then-decay — 100 warmup steps, decay milestones at [0.25, 0.5, 1.0] of the run, γ = 0.7, minimum LR 1×10⁻⁶. <br>
* **Exponential moving average (EMA):** enabled, decay 1×10⁻⁴. <br>
* **Batch schedule:** per-rank batch ramps 32 → 128 over the first epoch; 16 GPUs with gradient accumulation ×4 → effective global batch 8,192. <br>
* **Epochs / samples:** 400 epochs × 8,388,608 samples per epoch ≈ 3.36×10⁹ samples total (generated on-the-fly, fixed-size superbatches of 1,024). <br>
* **Validation:** loss validation every epoch (65,536 samples); logical-error-rate validation at d = 9, n_rounds = 9, p = 0.003 (262,144 shots). <br>
* **Precision / compilation:** bf16 automatic mixed precision; TensorFloat-32 (TF32) disabled; `torch.compile` disabled; synchronized BatchNorm across GPUs. <br>
* **Infrastructure:** 16× NVIDIA GB200 (4 nodes × 4), multi-node Distributed Data Parallel (DDP); container `nvcr.io/nvidia/pytorch:26.04-py3`. Training pipeline is public: https://github.com/NVIDIA/Ising-Decoding (config `conf/config_color_accurate_d17.yaml`). <br>

### Testing Dataset:

**Data Collection Method by dataset:** Synthetic  
**Labeling Method by dataset:** Synthetic  
**Properties (Quantity, Dataset Descriptions, Sensor(s)):** Data count: 65,536 samples per epoch for loss validation and 262,144 shots for logical-error-rate validation at d = 9, n_rounds = 9, p = 0.003. Modality: binary syndrome tensors of triangular color-code memory circuits. Nature of content: synthetic, generated by the same simulation as the training data and not stored. Linguistic characteristics: Not Applicable (non-linguistic data).

### Evaluation Dataset:
**Data Collection Method by dataset:** Synthetic  
**Labeling Method by dataset:** Synthetic  
**Properties (Quantity, Dataset Descriptions, Sensor(s)):** Data count: 1,048,576 shots per point at d ≤ 9; 262,144 at d = 11, 13 and 17, with 4,194,304 shots for d = 11, p = 0.001, 10,485,760 shots for d = 13, p = 0.001 and 2,097,152 shots for d = 17, p = 0.002. Modality: binary syndrome tensors with the logical observable of each shot. Nature of content: synthetic circuit-level color-code syndrome data from triangular color-code memory simulations (Stim / Chromobius detector-error-model conventions), generated for the evaluation and not stored. Linguistic characteristics: Not Applicable (non-linguistic data).  

**Benchmark Score:** LER reduction at d=5: gain=4.9x, LER reduction at d=9: gain=43x, LER reduction at d=11: gain=90x, LER reduction at d=13: gain=83x, LER reduction at d=17 (p=0.002): gain=82x, LER reduction at d=17 (p=0.003): gain=54x  
| d | p | Chromobius alone | Ultra + Chromobius | Gain vs Chromobius | Fast + Chromobius | Ultra vs Fast |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | 0.001 | 4.22e-3 | 8.92e-4 | 4.9x | 1.63e-3 | 1.8x |
| 5 | 0.002 | 1.97e-2 | 6.77e-3 | 2.9x | 1.04e-2 | 1.5x |
| 5 | 0.003 | 4.77e-2 | 2.16e-2 | 2.2x | 2.98e-2 | 1.4x |
| 7 | 0.001 | 1.79e-3 | 1.40e-4 | 12.7x | 5.52e-4 | 3.9x |
| 7 | 0.002 | 1.53e-2 | 2.39e-3 | 6.4x | 6.26e-3 | 2.6x |
| 7 | 0.003 | 4.96e-2 | 1.27e-2 | 3.9x | 2.55e-2 | 2.0x |
| 9 | 0.001 | 7.11e-4 | 1.72e-5 | 43x | 1.75e-4 | 10.1x |
| 9 | 0.002 | 1.07e-2 | 7.53e-4 | 14.4x | 3.54e-3 | 4.7x |
| 9 | 0.003 | 4.85e-2 | 6.84e-3 | 7.1x | 1.97e-2 | 2.9x |
| 11 | 0.001 | 2.58e-4 | 2.86e-6 | 90x | 5.27e-5 | 18.4x |
| 11 | 0.002 | 7.18e-3 | 2.52e-4 | 28.5x | 1.68e-3 | 6.7x |
| 11 | 0.003 | 4.63e-2 | 3.81e-3 | 12.2x | 1.40e-2 | 3.7x |
| 13 | 0.001 | 8.67e-5 | 1.05e-6 | 83x | 2.40e-5 | 23x |
| 13 | 0.002 | 4.80e-3 | 1.41e-4 | 35.5x | 8.81e-4 | 6.2x |
| 13 | 0.003 | 4.43e-2 | 2.31e-3 | 19.0x | 9.59e-3 | 4.2x |
| 17 | 0.002 | 1.92e-3 | 2.34e-5 | 82x | 1.54e-4 | 6.6x |
| 17 | 0.003 | 3.98e-2 | 7.36e-4 | 54x | 4.06e-3 | 5.5x |

Logical error rate per shot (n_rounds = d), X basis. "Gain" is the ratio of the Chromobius-only LER to the pre-decoder + Chromobius LER. The Fast column was measured with the published Ising-Decoder-ColorCode-1-Fast checkpoint through the same evaluator and with the same number of shots per point.

Statistical uncertainty of the lowest points: d = 11, p = 0.001 is 12 events in 4.2M shots (±29%); d = 13, p = 0.001 is 11 events in 10.5M shots (±30%); d = 17, p = 0.002 is 49 events in 2.1M shots (±14%). In the Z basis the d = 17, p = 0.003 point is 223 errors against 10,848 for Chromobius alone in 262,144 shots (49x), consistent with the X-basis value. End-to-end runtime versus LER has not been measured for this checkpoint.



## Inference:
**Acceleration Engine:** PyTorch, TensorRT  
**Test Hardware:** NVIDIA Blackwell GB200  
**Hardware Requirements (GPU Architecture, Model):** NVIDIA GPU, CUDA-capable (compute capability >= 7.0). Trained and evaluated on NVIDIA GB200 (Grace-Blackwell).


## Ethical Considerations:
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications.  Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.  
For more detailed information on ethical considerations for this model, please see the [Bias](bias_subcard.md), [Explainability](explainability_subcard.md), [Safety & Security](safety_security_subcard.md), and [Privacy](privacy_subcard.md) Subcards.  
Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).

**Generated by NVIDIA Model Card Generator Toolkit.**