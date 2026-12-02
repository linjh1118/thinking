---
license: openmdw-1.1
library_name: pytorch
language:
  - en
tags:
  - isac
  - sensing
  - 5g
  - o-ran
  - wireless
  - srs
  - radar
  - range-doppler
  - clutter-suppression
  - unet
  - swin-transformer
---

# NeuralMTI

NeuralMTI is a learned clutter suppressor for the range-Doppler (RD) maps of an
[NVIDIA Aerial](https://developer.nvidia.com/industries/telecommunications/ai-aerial)
Integrated Sensing and Communication (ISAC) receiver. It cleans each map after classical Singular Value Decomposition (SVD) clutter suppression, removing
the residue left near zero Doppler while keeping the moving targets. It is a stage of
the [Aerial ISAC Software Development Kit (SDK)](https://github.com/NVIDIA/aerial-isac-sdk), which builds its
inputs, runs it in the detection chain and holds the code to train and evaluate it,
see [How to Use this Model](#how-to-use-this-model).

> **Early access, narrow training scope.** These are the NeuralMTI v0.1.0 weights, a
> pre-release. The network was trained on ray-traced
> simulation only, on one scene, one target type (a metallic sphere) and one kind of
> trajectory, and has not been tested on captures. See
> [Training assumptions and scope](#training-assumptions-and-scope) before relying on it.

<div align="center">
  <img src="assets/neural_mti_rd_comparison.png" alt="Range-Doppler maps of one ray-traced CPI: raw, SVD with one and two components, NeuralMTI, and the target-only reference" width="100%"><br>
  <em>One ray-traced CPI of a target moving at 3.6 m/s, 20 m out. NeuralMTI takes the
  one-component SVD map as its input and comes close to the target-only reference,
  while two SVD components still leave the clutter ridge at 5 to 10 m. The red circle
  is the ray-traced truth.</em>
</div>

## Description:  
NeuralMTI is a 1.35M-parameter UNet with a Swin windowed-attention bottleneck that suppresses clutter in range-Doppler (RD) maps computed from uplink Sounding Reference Signal (SRS) channel estimates. For each coherent processing interval (CPI), it takes the clutter-suppressed map, the raw map and shear-aligned temporal statistics of the preceding CPIs (all in dB above the noise floor) and predicts a dB residual added to the suppressed map. Its head is attenuation-only, so it can remove energy from the map it is given but never add any. It is trained on ray-traced simulation (Sionna Ray Tracer (RT)) with an exactly known clutter-free reference. Quantitative evaluation in this card is on simulation only, on the processing chain the network was trained on (see [Training assumptions and scope](#training-assumptions-and-scope) for where the SDK's detection chain differs).  
NeuralMTI was developed by NVIDIA CORPORATION & AFFILIATES as a part of the Aerial ISAC SDK. Use is governed by OpenMDW-1.1. This model is for research and development only.  

### License/Terms of Use:
Use of this model is governed by the [Linux Foundation OpenMDW License Agreement, version 1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1). See the [LICENSE](LICENSE) file for the full terms.
### Deployment Geography:  
Global

### Use Case:  
Researchers and ISAC developers who want a learned alternative to SVD/MTI clutter filtering for UAV and pedestrian detection from uplink SRS channel estimates. It is intended as a stage ahead of a standard Constant False Alarm Rate (CFAR) detector, not as a standalone detector.  

### Release Date:
Hugging Face 11/27/2026 via https://huggingface.co/nvidia/aerial-isac-neural-mti  

## Reference(s):
[1] Z. Liu et al., "Swin Transformer: Hierarchical Vision Transformer using Shifted Windows," ICCV 2021. [Paper](https://openaccess.thecvf.com/content/ICCV2021/html/Liu_Swin_Transformer_Hierarchical_Vision_Transformer_Using_Shifted_Windows_ICCV_2021_paper.html)

[2] O. Ronneberger, P. Fischer, and T. Brox, "U-Net: Convolutional Networks for Biomedical Image Segmentation," MICCAI 2015. [arXiv](https://arxiv.org/abs/1505.04597)

[3] NVIDIA Corporation, "DLSS Ray Reconstruction." [NVIDIA Blog](https://blogs.nvidia.com/blog/ai-decoded-ray-reconstruction/)

[4] NVIDIA Corporation, "Aerial ISAC SDK." Builds the inputs, runs, trains and evaluates this model. [GitHub repo](https://github.com/NVIDIA/aerial-isac-sdk)

[5] NVIDIA Corporation, "Sionna RT." The ray tracer behind the training data. [GitHub repo](https://github.com/NVlabs/sionna-rt)

## Model Architecture:   
**Architecture Type:** Other: Hybrid (convolutional U-Net with a Swin Transformer bottleneck)   
**Network Architecture:** Other: UNet with a Swin Transformer bottleneck (two AvgPool downsamples and two-conv blocks using per-cell CellNorm and GELU, a bottleneck of 2 Swin blocks (dim 160, window 8, 4 heads, shifted windows, relative position bias), ConvTranspose decoder with skips, and a 1×1 head (attenuation-only via −softplus) added to input channel 0).  
**This model was developed based on Swin Transformer and U-Net, with DLSS Ray Reconstruction as design inspiration, trained from scratch with no pretrained weights.**  
**Number of model parameters:** 1.35M (1,351,841 with C = 7 input channels)  

<div align="center">
  <img src="assets/neural_mti_architecture.png" alt="NeuralMTI architecture" width="100%"><br>
  <em>NeuralMTI with 7 input channels and base width 40. The map is downsampled only
  twice because it is oversampled, so a point target already spans several cells.
  Attention at the 32×32 bottleneck matches each sidelobe to the main lobe that
  produced it. CellNorm normalizes each cell over its channels only, so a crop and
  the full map give the same output.</em>
</div>

## Input:  
**Input Type(s):** Other: Image-like 2D maps (range-Doppler magnitude in dB).  
**Input Format(s):** Tensor  
**Input Parameters:** N-Dimensional (ND)  
**Other Properties Related to Input:** The input is a 4D float32 tensor with shape [B, C, D, R] (batch, channel, Doppler, range), where B, C, D and R are defined in the variables table below. Channels 0 to 5 are in dB above the noise floor of the current suppressed map (its median outside the zero-Doppler cell), clipped to −10 to 50 dB, and channel 6 is a constant plane between 0 and 1. Being convolutional, the network alone accepts other range extents, and maps are reflect-padded to a multiple of 32 internally; but the noise floor each channel is referenced to is a median over the whole map, so a different width moves it, and the SDK's stage crops every map to the R range bins the network was trained on.

**Variables.** Every quantity below is read from or derived from the checkpoint's `train_config` (model) or `dsp_config` (processing chain); the last column gives the values of the released v0.1.0 checkpoint.

| Variable | Meaning | Set by | v0.1.0 value |
|---|---|---|---|
| B | Batch size | Caller | Any |
| C | Number of input channels | `train_config` | 7 |
| K | Preceding CPIs used for the temporal channels | `train_config` | 8 |
| D | Doppler bins (Doppler FFT size, Blackman taper) | `dsp_config` | 128 |
| R | Range bins kept from the range FFT | `dsp_config` | 107 (0 to 64.7 m monostatic-equivalent, about 0 to 130 m of path length in the SDK) |
| N_rFFT | Range FFT size (Hann taper) | `dsp_config` | 4096 |
| N_rx | Receive antennas | `dsp_config` | 4 |
| f_slot | Slot rate (at the subcarrier spacing below) | `dsp_config` | 400 slots/s (30 kHz subcarrier spacing) |
| N_PRB | Physical resource blocks carrying SRS (comb 2) | `dsp_config` | 272 (1632 tones) |
| N_slot | Slots per CPI | `dsp_config` | 40 (100 ms) |
| T_CPI | CPI repetition period | `dsp_config` | 125 ms |
| Δr | Range resolution | `dsp_config` | 2.49 m |
| Δv | Velocity resolution | `dsp_config` | 0.79 m/s |
| v_max | Velocity span (±) | `dsp_config` | 8.27 m/s |
| f_c | Carrier frequency | `dsp_config` | 3.625 GHz |

| Channel | Content |
|---|---|
| 0 | Suppressed map, rank-1 SVD over slow time. This is what a detector uses without the network, and the map the output corrects |
| 1 | Raw map, before clutter suppression. It still holds the mover energy that SVD removes near zero Doppler |
| 2 | Temporal mean (suppressed) over the last K CPIs, each shifted in range by its Doppler row's velocity times the elapsed time (shear-aligned), so a constant-velocity mover adds up and noise averages down |
| 3 | Temporal standard deviation (suppressed) of the same aligned stack, low on movers and high on clutter residue, which the shear moves |
| 4, 5 | Temporal mean and standard deviation (raw), the same two over the raw maps |
| 6 | Real-predecessor count, the share of the K preceding CPIs that exist, lower at the start of a run |

<div align="center">
  <img src="assets/neural_mti_input_channels.png" alt="The seven input channels of one CPI" width="100%"><br>
  <em>The seven input channels of one ray-traced CPI, the target circled.</em>
</div>

The maps must come from the processing chain the network was trained on: N_rx receive antennas, a slot rate f_slot, SRS on comb 2 over N_PRB PRBs, CPIs of N_slot slots every T_CPI, an N_rFFT-point range FFT with a Hann taper, a D-point Doppler FFT with a Blackman taper, and rank-1 SVD clutter suppression. That gives range resolution Δr, velocity resolution Δv and a velocity span of ±v_max at the training carrier f_c. Two further properties of the training maps are not visible in their shape: the N_rx antennas were combined as the **mean of their magnitudes**, and the CSI was corrected for timing advance (a per-window ramp) and for the phase between slots before the FFTs. The SDK's stage checks the FFT sizes, tapers, CPI length, SVD rank and bin spacings and refuses a map that differs, but it does not check the antenna combination, the corrections or the units: the SDK's detection chain combines the antennas by summed power and, in a ray-traced run, applies no timing or phase correction. See [Training assumptions and scope](#training-assumptions-and-scope).  

## Output:  
**Output Type(s):** Other: Enhanced (declutter + denoise) Image-like 2D maps (range-Doppler magnitude in dB).  
**Output Format:** Tensor  
**Output Parameters:** Two-Dimensional (2D)  
**Other Properties Related to Output:** A single-channel float32 [B, 1, D, R] clutter-suppressed RD map in dB above the noise floor, with the same batch size B, Doppler bins D and range bins R as the input. It is intended for a downstream CA-CFAR detector. The attenuation-only head can never exceed channel 0, so it cannot invent targets.  

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## How to Use this Model

NOTICE AND DISCLAIMER: This software automatically retrieves, accesses or
interacts with external materials. Those retrieved materials are not
distributed with this software and are governed solely by separate terms,
conditions and licenses. You are solely responsible for finding, reviewing
and complying with all applicable terms, conditions, and licenses, and for
verifying the security, integrity and suitability of any retrieved materials
for your specific use case. This software is provided "AS IS", without
warranty of any kind. The author makes no representations or warranties
regarding any retrieved materials, and assumes no liability for any losses,
damages, liabilities or legal consequences from your use or inability to use
this software or any retrieved materials. Use this software and the retrieved
materials at your own risk.

**Repository structure**

```
neural_mti.pt   5.4 MB   network weights, training and DSP configuration
LICENSE                  OpenMDW-1.1
assets/                  figures used by this page
```

The [Aerial ISAC SDK](https://github.com/NVIDIA/aerial-isac-sdk) computes the
range-Doppler maps, assembles the input channels and runs the network. The
`[torch]` extra is enough to run it on maps of your own:

```bash
pip install "aerial-isac-sdk[torch] @ git+https://github.com/NVIDIA/aerial-isac-sdk"
```

`NeuralMtiStage` filters one CPI at a time and keeps the history of the preceding
CPIs per link, from which it builds the temporal channels. A link's CPIs must come in
time order (the stage refuses an older one), and the application that runs a stage owns it.
Used on its own as below, the stage does not check that your maps come from the trained chain; in
the SDK's detection chain, `NeuralMtiStage.for_run` and `check_chain` do (set a
`"neural_mti": {"checkpoint": ...}` block in the detection config):

```python
from huggingface_hub import hf_hub_download
from aerial_isac.pipeline.neural_mti import NeuralMtiStage

ckpt = hf_hub_download("nvidia/aerial-isac-neural-mti", "neural_mti.pt", revision="v0.1.0")
stage = NeuralMtiStage(ckpt)                      # CUDA when available; one stage per run

# suppressed, raw: [D, R] antenna-combined linear magnitudes of one CPI,
# after and before clutter suppression, on the fftshifted Doppler axis
filtered = stage("link0", suppressed, raw, time_s)   # same shape and scale as suppressed
```

The network alone takes the input stack in dB:

```python
from aerial_isac.pipeline.neural_mti.inference import load_model
from aerial_isac.pipeline.neural_mti.model import apply_full_map

model, train_config = load_model(ckpt, "cuda")
y_db = apply_full_map(model, x)                   # x [B, C, D, R] -> y_db [B, 1, D, R]
```

`torch.load(ckpt, weights_only=True)` also reads the checkpoint without the SDK, which
loads every checkpoint that way and refuses a file that holds anything but tensors and
plain data. It is a dictionary of the state dict (`model`), the training configuration
(`train_config`), the processing chain the network was trained on (`dsp_config`) and
the validation metrics of the selected epoch (`metrics`).

The [Aerial ISAC SDK](https://github.com/NVIDIA/aerial-isac-sdk) documents how to turn
the stage on in its detection chain, for ray-traced and measured runs alike, and how
to regenerate the training data, retrain and evaluate the network
(`aerial-isac neural-mti plan | export | cache | train | eval`). Its walkthrough
notebook (`examples/neural_mti_model_walkthrough.ipynb`, which downloads these weights on
its first run) shows the inputs and outputs on one site and compares the network with the
classical suppressors.

## Software Integration:
**Runtime Engine(s):**
* PyTorch

**Supported Hardware Microarchitecture Compatibility:**
* NVIDIA Ampere
* NVIDIA Blackwell
* NVIDIA Hopper

**Supported Operating System(s):** Linux  

**Integration:** Through the Aerial ISAC SDK, as the optional `NeuralMtiStage` between the classical RD pipeline and the CFAR detector, see [How to Use this Model](#how-to-use-this-model). The SDK also holds the code to train and evaluate it.  

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.  


## Model Version(s): 
0.1.0 (`neural_mti.pt`): D × R maps (D = 128, R = 107), C-channel input (C = 7), attenuation-only head, feed-forward. Integrated through the Aerial ISAC SDK as the optional `NeuralMtiStage` between the classical range-Doppler pipeline and the CFAR detector, which loads `neural_mti.pt` (see [How to Use this Model](#how-to-use-this-model)).  
 
## Training, Testing, and Evaluation Datasets:  

### Training Dataset:

**Data Modality:** Other: Radar signal data (range-Doppler maps of simulated uplink SRS channel estimates).  

**Other Training Data Size:** Other: Less than 100,000 range-Doppler maps (31,188 range-Doppler CPIs from 352 ray-traced runs, 12,178 of them used as training samples)  
**Data Collection Method by dataset:** Synthetic  
**Labeling Method by dataset:** Automated  
**Properties (Quantity, Dataset Descriptions, Sensor(s)):** Quantity: 31,188 range-Doppler CPIs from 352 ray-traced runs, 12,178 of them used as training samples. Modality: radar signal data (range-Doppler maps of simulated uplink SRS channel estimates). Nature of content: synthetic maps of moving metallic-sphere targets and static clutter, with no real-world captures and no data of real people. Linguistic characteristics: not applicable, the dataset contains no text, speech or other natural-language content. Synthetic RD maps rendered with Sionna RT in the SDK's San Francisco (SF) 8-site scene, Sionna RT's San Francisco scene on flat ground with 8 sites. Each site is one bistatic link, an O-RAN Radio Unit (O-RU) with a 2x2 dipole panel on a 5 m mast receiving the SRS of a User Equipment (UE) 13 m away, at 3.625 GHz. The 280 base runs hold zero to three targets each, metallic spheres of about 1 m flying straight legs inside a ±30° cone in front of the O-RU, 2 to 30 m out, at 3 to 8.4 m/s, and 72 slow-mover runs (0.5 to 2 m/s) are thinned to every 4th CPI (28% of training CPIs). A receiver impairment model (0.295 ns timing walk, 2° per slot phase walk, 5 Hz carrier frequency offset, one draw per CPI applied to every stream alike) and per-path clutter decorrelation at 0.55 Hz are applied. The maps are then rendered by the training chain: timing-advance and phase correction, the FFTs and tapers above, rank-1 SVD, and the antennas combined by the mean of their magnitudes. Each CPI is rendered from the full channel with noise, as the input, and from the target paths alone, as the clutter-free training reference. Maps are 128 × 107 (Doppler × range) with 2.49 m range and 0.79 m/s Doppler resolution, and a velocity axis of ±8.27 m/s. Coverage is limited to one scene, one target model and one radio configuration.

### Testing Dataset:

**Data Collection Method by dataset:** Synthetic  
**Labeling Method by dataset:** Automated  
**Properties (Quantity, Dataset Descriptions, Sensor(s)):** Quantity: one validation block and one test block per run, 10% of each run's CPIs each (about 3,100 CPIs per split across the 31,188-CPI dataset). Modality: radar signal data (range-Doppler maps of simulated uplink SRS channel estimates). Nature of content: synthetic maps of moving metallic-sphere targets and static clutter, as in the training data. Linguistic characteristics: not applicable, the dataset contains no text, speech or other natural-language content. Generated synthetically along with the training data and held out within every run: one contiguous validation block and one contiguous test block of CPIs per run, 10% each, with 2 guard CPIs left out between them and the training CPIs. The validation block is used only to select the checkpoint, and the test block only to score it.

### Evaluation Dataset:
**Data Collection Method by dataset:** Synthetic  
**Labeling Method by dataset:** Automated  
**Properties (Quantity, Dataset Descriptions, Sensor(s)):** Quantity: three run kinds (fast mover, slow mover, no mover) on one site (site00) of the SF 8-site scene, the mover runs generated once with sphere targets and once with TR 38.901 targets (UAV-small, human model 2), plus 50 held-out windows pooled over the three sphere-target runs. Modality: radar signal data (range-Doppler maps of simulated uplink SRS channel estimates), rendered by the training chain. Nature of content: synthetic maps of moving targets and static clutter. Linguistic characteristics: not applicable, the dataset contains no text, speech or other natural-language content. Real over-the-air captures are not part of the quantitative evaluation in this card.  

**Benchmark Score:** Simulation only, in the training chain and on the training scene. The numbers are median target-to-clutter ratio (TCR) over one site (site00) of the SF 8-site scene, one run per kind, from the SDK's walkthrough notebook (`NeuralMTI` against rank-1 and rank-2 SVD, on maps rendered by the training chain, scored with the evaluator's CA-CFAR). They are first numbers, not a full evaluation:

| run | target | SVD k=2 TCR | NeuralMTI TCR |
|---|---|---|---|
| fast mover, 3.8 m/s | sphere (trained on) | +9.5 dB | **+21.7 dB** |
| fast mover, 3.8 m/s | TR 38.901 UAV-small (not trained on) | −0.2 dB | **+13.2 dB** |
| slow mover, 0.6 m/s | sphere (trained on) | +7.9 dB | **+22.5 dB** |
| slow mover, 0.6 m/s | TR 38.901 human model 2 (not trained on) | +12.0 dB | **+26.5 dB** |

At the threshold that gives each method a detection probability (Pd) of 0.9 over the fast- and slow-mover runs together, the false objects per window drop from 2.10 with SVD k=2 to 0.60 with NeuralMTI for the sphere targets, and from 1.33 to 0.25 for the TR 38.901 targets. On the run with no mover, the median peak over the noise floor is +27.4 dB with NeuralMTI against +37.6 dB with SVD k=2 (lower is better).

On the 50 held-out windows of those three runs (sphere targets), NeuralMTI reaches a TCR of +23.8 dB against +19.0 dB for SVD k=2 and +8.7 dB for SVD k=1, with a detection probability of 1.00 against 0.95 and 0.93 at a false-alarm rate of 1e-4; with TR 38.901 targets the TCR is +22.8 dB against +22.3 dB for SVD k=2, so there the margin on those windows is small. The margins are far larger on the per-run medians above than on the pooled windows, and the TR 38.901 numbers show the network carries over to a target model whose map signature is similar; they say nothing about other trajectories, geometries or scenes. These results were not obtained through the SDK's `detect-simulated` chain, which renders its maps differently (see [Training assumptions and scope](#training-assumptions-and-scope)); the SDK's own measurement of that path is pending.

## Inference:
**Acceleration Engine:** Other (PyTorch)  
**Test Hardware:** NVIDIA Ampere A100, NVIDIA Hopper GH200, NVIDIA Blackwell DGX Spark  

## Training assumptions and scope

What the network has seen decides what its output means. Treat anything outside this list as unknown until you have measured it.

- **Simulation only.** Every training, validation and test CPI is ray-traced (Sionna RT). No over-the-air capture was used, and the network has not been run on one in the SDK's measured application with any reported result.
- **One scene and one geometry.** Sionna RT's San Francisco buildings on flat ground, eight sites, each a bistatic link with the O-RU 5 m up and the UE 13 m away, at 3.625 GHz. Other scenes, other site geometries, terrain and radio configurations are untested.
- **One target type.** Metallic spheres of about 1 m with diffuse reflection, at gains of −10, 0 and +10 dB, one to three per run or none. The network has never been trained on a TR 38.901 sensing target, a person or a UAV. It works on the TR 38.901 targets in the table above because, after the chain's tapers and resolution, a sphere and a TR 38.901 scattering point are both a point-like return in the map: they differ in level and in how the return fluctuates, not in shape. That is an observation on two target models in one scene, not a guarantee for other targets.
- **One kind of trajectory.** Straight legs inside a ±30° cone in front of the O-RU, 2 to 30 m out, at 3 to 8.4 m/s, and the same cones walked at 0.5 to 2 m/s (thinned to every 4th CPI), each also flown backwards. Curved paths, targets outside the cone, hovering targets and speeds beyond ±8.27 m/s (aliased) are untested.
- **A fixed receive-chain model.** Timing walk 0.295 ns, phase walk 2° per slot and 5 Hz carrier offset, plus per-path clutter decorrelation at 0.55 Hz. Impairments that differ in kind or size from these, or none, are another regime.
- **A fixed processing chain, and not only its shape.** The network was trained on maps from timing- and phase-corrected CSI with the antennas combined by the mean of their magnitudes. The SDK's detection chain feeds it summed antenna power and, in a ray-traced run, no timing or phase correction. The antenna difference is small when the antennas respond alike (on the walkthrough runs the TCR changed by 0.7 dB at most); the effect of missing corrections is larger the stronger the impairments, and the SDK's check does not flag it. A planned SDK change moves the training export and the detection chain onto one shared generation and synchronisation path and retrains the network; until then, results on the SDK's detection chain are a separate question from the numbers above.
- **A limited range.** The network sees the first 107 range bins (about 130 m of path length in the SDK). A detection further out than that is dropped when the stage is on, whatever the reporting window.

## Limitations

- The scope it was trained and evaluated in (simulation only, one scene, sphere targets, one kind of trajectory) and where the SDK's detection chain differs from its training chain (antenna combination, timing and phase correction) are under [Training assumptions and scope](#training-assumptions-and-scope).
- Processes each link on its own. It uses neither the other links of a multistatic network nor the network's own previous outputs.
- The attenuation-only head prevents invented targets, not missed ones. A weak target the network attenuates is lost to the detector, as it would be with a stronger classical suppressor.
- The SDK regenerates the training scenes and trajectories, but not the per-path clutter decorrelation and fixed signal-to-noise ratio of the original training data, so a network retrained with it can differ from this one.
- Trained and evaluated without data of real people. Deployments that sense people with radio signals should be assessed against the privacy requirements that apply where they operate.

## Contributing

This project is currently not accepting contributions.

## Citation

If you use this model in your research, please cite it:

```bibtex
@misc{nvidia2026aerialisacneuralmti,
    title = {{NeuralMTI}},
    author = {{NVIDIA Corporation}},
    year = {2026},
    note = {Version 0.1.0},
    howpublished = {\url{https://huggingface.co/nvidia/aerial-isac-neural-mti}}
}
```

The Aerial ISAC SDK, which builds the model's inputs and runs it, is reference [4]
above.

## Ethical Considerations:
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.  
Please make sure you have proper rights and permissions for all input image and video content; if image or video includes people, personal health information, or intellectual property, the image or video generated will not blur or maintain proportions of image subjects included.
Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).  
