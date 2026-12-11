---
pipeline_tag: text-to-video
base_model:
- MiniMaxAI/MiniMax-H3
license: other
license_name: nvidia-open-model-agreement
library_name: Model Optimizer
tags:
- nvidia
- ModelOpt
- MiniMax
- quantized
- NVFP4
- nvfp4
- text-to-video
- text-to-audio
---

# Model Overview

## Description:
The NVIDIA MiniMax-H3 NVFP4 model is the quantized version of MiniMax's MiniMax-H3 model, an omni-modal generative system that produces video with native stereo audio. For more information, please check [here](https://huggingface.co/MiniMaxAI/MiniMax-H3). The NVIDIA MiniMax-H3 NVFP4 model is quantized with [Model Optimizer](https://github.com/NVIDIA/Model-Optimizer).

This repository contains the text-to-video-and-audio (T2VA) pipeline of MiniMax-H3 in Diffusers format, with the H3-Omni-Transformer quantized to NVFP4. The other components (text encoder, video VAE, audio VAE, schedulers) are identical to the original repository. The FL2VA and Ref2VA variants are not included.

This model is ready for commercial or non-commercial use. <br>

## Third-Party Community Consideration
This model is not owned or developed by NVIDIA. This model has been developed and built to a third-party's requirements for this application and use case; see link to Non-NVIDIA [(MiniMax-H3) Model Card](https://huggingface.co/MiniMaxAI/MiniMax-H3) from MiniMax.

### License/Terms of Use:
**GOVERNING DOWNLOAD TERMS:** Use of this model is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/).

**ADDITIONAL INFORMATION:** [MiniMax H3 Community License](https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE).

### Deployment Geography:
Global <br>

### Use Case:
Developers looking to take off-the-shelf, pre-quantized models for deployment in video generation applications, creative content pipelines, and other AI-powered multimedia systems. <br>

### Release Date:
Huggingface 12/10/2026 via https://huggingface.co/nvidia/MiniMax-H3-NVFP4 <br>

## References
NVIDIA Model Optimizer: https://github.com/NVIDIA/Model-Optimizer <br>
TensorRT-LLM: https://github.com/NVIDIA/TensorRT-LLM <br>

## Model Architecture:
**Architecture Type:** Transformer <br>
**Network Architecture:** Other: H3-Omni-Transformer. <br>
**Number of Model Parameters:** 33B (H3-Omni-Transformer; about 13B of these parameters are in AdaLN branches). The H3-Encoder uses the pretrained weights of Qwen3-VL-32B. <br>
**This model was developed based on [MiniMax-H3](https://huggingface.co/MiniMaxAI/MiniMax-H3)** <br>

## Input:
**Input Type(s):** Text <br>
**Input Format(s):** String <br>
**Input Parameters:** One-Dimensional (1D) <br>
**Other Properties Related to Input:** A text prompt describing the scene, and optionally its sound and music. See the prompt-writing guide in `docs/` for the structured prompt format. <br>

## Output:
**Output Type(s):** Video, Audio <br>
**Output Format:** Video (MP4), Audio (WAV) <br>
**Output Parameters:** Three-Dimensional (3D), One-Dimensional (1D) <br>
**Other Properties Related to Output:** Video of 4–15 seconds at 24 FPS, with the shorter side 768 pixels by default, and 32 kHz stereo audio. <br>

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions. <br>

## Software Integration:
**Runtime Engine(s):** <br>
* **TensorRT-LLM** <br>

**Supported Hardware Microarchitecture Compatibility:** <br>
* **NVIDIA Blackwell (B300, GB300)** <br>

**Operating System(s):** <br>
* Linux <br>

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s):
The model version is NVFP4 1.0 version and is quantized with nvidia-modelopt **v0.49.0rc0** <br>

## Training and Evaluation Datasets:

## Calibration Dataset:
** Link: [VideoUFO](https://huggingface.co/datasets/WenhaoWang/VideoUFO) <br>
** Data Collection Method by dataset: Automated. <br>
** Labeling Method by dataset: Automated. <br>
** Properties: VideoUFO contains over 1 million video clips with text captions for video generation research. Only the text captions were used: 64 captions were rewritten by an LLM into MiniMax-H3's structured prompt format, used to generate 5-second clips with the BF16 MiniMax-H3 model. The calibration inputs are the BF16 model's own sampling trajectories for those prompts: the transformer inputs at 8 points spread over the 50-step schedule (512 transformer passes in total). <br>

## Training Dataset:
**Data Modality:** Undisclosed <br>
**Data Collection Method by dataset:** Undisclosed <br>
**Labeling Method by dataset:** Undisclosed <br>
**Properties:** Undisclosed<br>
**Audio Training Data Size:** Undisclosed<br>
**Image Training Data Size:** Undisclosed<br>
**Text Training Data Size:** Undisclosed<br>
**Video Training Data Size:** Undisclosed<br>

## Evaluation Dataset:
**Datasets:** 48 text-to-video-and-audio prompts (24 focused on visual quality, 24 on audio quality) from the [H3 acceleration arena prompt set](https://huggingface.co/spaces/multimodalart/h3-acceleration-arena/blob/main/prompts/prompts.json) <br>
**Data Collection Method by dataset:** Manually-Collected <br>
**Labeling Method by dataset:** Automated (reference-based metrics against the BF16 model's outputs) <br>
**Properties:** Each prompt was generated once with the BF16 MiniMax-H3 model and once with this NVFP4 model, with the same seed (42), at 1344×768, 124 frames (about 5 seconds) at 24 FPS, 50 sampling steps, with audio. The prompts cover cinematic scenes with camera motion, lighting, text rendering, sound effects and music. They are 48 of the `t2v` prompts in that file, used verbatim (the structured `context_ir` field). <br>

## Evaluation Results:
Quantization is judged against the BF16 model. All numbers below compare this checkpoint with BF16 MiniMax-H3 on the 48 prompts.

**Reference similarity (TensorRT-LLM).** Mean over the 48 prompts, lower is closer to BF16. LPIPS compares the decoded video frames; latent RMSE compares the final video and audio latents before decoding.

| Model | LPIPS (AlexNet) ↓ | Video latent RMSE ↓ | Audio latent RMSE ↓ |
|---|---|---|---|
| MiniMax-H3 NVFP4 | 0.344 | 0.540 | 0.229 |

Diffusion sampling amplifies small numerical differences, so a quantized model with the same seed produces a related but not identical clip. These metrics measure how close each clip stays to its BF16 counterpart, not its absolute quality.

### Sample clips
Representative examples: for each category, two prompts whose NVFP4 LPIPS is close to that category's median. Turn on sound to compare the audio.

| Prompt | BF16 | NVFP4 |
|---|---|---|
| A potter opens the wall of a spinning bowl with wet thumbs, clay slipping under them. *(visual; LPIPS 0.360)* | <video controls width="320" src="https://huggingface.co/nvidia/MiniMax-H3-NVFP4/resolve/main/assets/nvfp4_samples/potter_bf16.mp4"></video> | <video controls width="320" src="https://huggingface.co/nvidia/MiniMax-H3-NVFP4/resolve/main/assets/nvfp4_samples/potter_nvfp4.mp4"></video> |
| A crane shot rises from a chef's hands up over a full, busy restaurant kitchen. *(visual; LPIPS 0.382)* | <video controls width="320" src="https://huggingface.co/nvidia/MiniMax-H3-NVFP4/resolve/main/assets/nvfp4_samples/kitchen_bf16.mp4"></video> | <video controls width="320" src="https://huggingface.co/nvidia/MiniMax-H3-NVFP4/resolve/main/assets/nvfp4_samples/kitchen_nvfp4.mp4"></video> |
| Boots crunch through fresh deep snow at night. Audio: dense squeaking crunch, nothing else. *(audio; LPIPS 0.318)* | <video controls width="320" src="https://huggingface.co/nvidia/MiniMax-H3-NVFP4/resolve/main/assets/nvfp4_samples/snow_bf16.mp4"></video> | <video controls width="320" src="https://huggingface.co/nvidia/MiniMax-H3-NVFP4/resolve/main/assets/nvfp4_samples/snow_nvfp4.mp4"></video> |
| A boy practises scales badly on a recorder while his sister covers her ears. *(audio; LPIPS 0.325)* | <video controls width="320" src="https://huggingface.co/nvidia/MiniMax-H3-NVFP4/resolve/main/assets/nvfp4_samples/recorder_bf16.mp4"></video> | <video controls width="320" src="https://huggingface.co/nvidia/MiniMax-H3-NVFP4/resolve/main/assets/nvfp4_samples/recorder_nvfp4.mp4"></video> |

The prompts above are the short `user_prompt` versions; the clips were generated from the full structured `context_ir` prompts (`t2v-vis-029`, `t2v-vis-011`, `t2v-aud-029` and `t2v-aud-040` in the [prompt file](https://huggingface.co/spaces/multimodalart/h3-acceleration-arena/blob/main/prompts/prompts.json)).

## Inference:
**Acceleration Engine:** **TensorRT-LLM** <br>
**Test Hardware:** **NVIDIA GB300** <br>

## Post Training Quantization
This model was obtained by quantizing the weights and activations of MiniMax-H3's H3-Omni-Transformer to the NVFP4 data type, ready for inference with **TensorRT-LLM**.

* **Quantized:** the attention (Q/K/V and output projection) and feed-forward linear layers of 42 of the 50 transformer blocks: 252 of the blocks' 300 linear layers, with NVFP4 weights and NVFP4 activations (static, calibrated activation scales).
  * Weight scales are chosen by a local-Hessian (activation-weighted) search rather than the plain absolute maximum.
  * The 4-bit weight values are then chosen with GPTQ, which rounds each weight to compensate for the error of the weights already quantized, using activation statistics from the BF16 sampling trajectories. The scales are kept as calibrated.
* **Kept in high precision:** all linear layers of 8 transformer blocks (1, 31, 32, 33, 34, 35, 36 and 37; 48 linear layers), the blocks whose quantization contributes most to the output error, measured block by block on held-out trajectories. Also kept: the AdaLN modulation branches, embedders, token refiner (all BF16) and the input/output projections (FP32, as in the original checkpoint).
* **Not modified:** the text encoder, video VAE, audio VAE and schedulers.

This optimization reduces the transformer checkpoint from 66.3 GB to 43.0 GB (about 1.5x smaller). The AdaLN branches, about 13B of the 33B transformer parameters, stay in BF16.

## Model Limitations:
The base model was trained on data that may contain societal biases and content originally crawled from the internet. Therefore, the model may amplify those biases and generate inappropriate or offensive video and audio, especially when prompted to. The model may generate content that does not match the prompt, omits requested elements, or contains visual or audio artifacts, even if the prompt itself does not include anything explicitly offensive. Quantization can change fine detail relative to the BF16 model; see Evaluation Results.

## Ethical Considerations
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.

Please make sure you have proper rights and permissions for all input content; if the generated video includes people, personal health information, or intellectual property, the model will not blur or maintain proportions of the subjects included.

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).
