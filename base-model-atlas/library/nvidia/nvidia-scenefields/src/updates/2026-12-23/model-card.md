---
license: other
license_name: nvidia-open-model-license
license_link: https://www.nvidia.com/content/dam/en-zz/Solutions/license-agreements/enterprise-software/nvidia-open-model-license-agreements-24-10-2025.pdf
library_name: pytorch
pipeline_tag: robotics
tags:
- computer-vision
- stereo-depth-estimation
- image-segmentation
- robotics
- pytorch
---

# scenefields-model-v1 Overview

This repository contains the model presented in [SceneFields: Fast Scene Representation for Robotic Manipulation](https://huggingface.co/papers/2612.23382).

Code: https://github.com/nvlabs/scenefields

## Description

SceneFields is a shared perception model for stereo disparity, object detection and instance segmentation, and robot detection and segmentation. It uses a shared backbone processing stereo images, with left-image features feeding a shallow RGB adapter and segmentation branch. The model includes nine robot heads and is designed for integration into perception and mapping pipelines.
scenefields-model-v1 was developed by NVIDIA CORPORATION & AFFILIATES as a part of SceneFields.
This model is ready for commercial or non-commercial use.

### License/Terms of Use

[NVIDIA Open Model License](https://www.nvidia.com/content/dam/en-zz/Solutions/license-agreements/enterprise-software/nvidia-open-model-license-agreements-24-10-2025.pdf)

### Deployment Geography

Global

### Use Case

SceneFields is designed for developers and researchers working on robot perception and mapping tasks. It provides a shared model for stereo disparity, object detection, instance segmentation, and robot detection and segmentation, enabling the generation of calibrated 3D maps from stereo imagery.


## Reference(s)

[Research Page](https://research.nvidia.com/labs/lpr/scenefields/)

## Model Architecture

**Architecture Type:** Other: Hybrid (Convolutional Neural Network (CNN) + Transformer + recurrent network)

A shared CNN–Transformer backbone supports stereo depth estimation with convolutional gated recurrent unit (GRU) refinement, alongside convolutional object/robot detection and segmentation heads.
**Network Architecture:** SceneFields v1 (scenefields-model)

Custom shared-backbone CNN–Transformer architecture with convolutional GRU stereo refinement, CenterNet-style object and robot detection heads, and region of interest (ROI) segmentation decoders.
**This model was developed based on Not Applicable (N/A).**
**Number of model parameters:** 11.96M (1.1957133 × 10^7)

## Input

**Input Type(s):** Image
**Input Format(s):**

* RGB (Red, Green, Blue)
* Tensor

**Input Parameters:** Two-Dimensional (2D)
**Other Properties Related to Input:** Resolution: 1280 × 720 pixels.
Image format: Synchronized, rectified left/right RGB images with matching dimensions. Model tensors use B × 3 × H × W, where B is the batch size.
Preprocessing: Scale pixel values to [0,1].
Optional robot prior: Binary mask of projected robot-sphere support, shaped B × (H/2) × (W/2).
Calibration: Camera intrinsics and stereo baseline in meters are required to convert predicted disparity into metric depth. Calibration must match the processed image resolution.
Context length / tokenizer: Not applicable; the model processes images without text tokenization.

## Output

**Output Type(s):** Image, Tabular
**Output Format:**

* Image: Tensors containing disparity/depth maps and instance segmentation masks.
* Tabular: Tensors containing bounding-box coordinates and confidence scores.

**Output Parameters:**

* Image: Two-Dimensional (2D)
* Tabular: Two-Dimensional (2D)

**Other Properties Related to Output:** Resolution: Disparity and calibrated depth maps match the input resolution: 1280 × 720 for the released runtime. Object and robot ROI masks are 56 × 56 and 256 × 256, respectively, and can be pasted into full-image coordinates.
Detection capacity: Up to 24 object instances and one robot ROI per image.
Coordinates and units: Outputs reference the left image. Bounding boxes use normalized [x_min, y_min, x_max, y_max] coordinates in [0,1]. Disparity is in pixels; calibrated depth is in metres.
Post-processing: Center-peak selection, confidence filtering, and top-K selection without IoU-based NMS. Mask logits undergo sigmoid conversion and spatial resampling; binary-mask thresholds are configurable.

Streaming: Processes successive stereo pairs independently for video applications. No temporal context window or token-streaming output.
Maximum length: Not applicable; output size depends on image resolution and detection capacity.

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## Software Integration

**Runtime Engine(s):** TensorRT
**Supported Hardware Microarchitecture Compatibility:**

* NVIDIA Ampere
* NVIDIA Blackwell
* NVIDIA Hopper
* NVIDIA Jetson
* NVIDIA Lovelace

**Supported Operating System(s):**

* Linux
* Linux 4 Tegra

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s)

SceneFields-v1

To integrate SceneFields, users can utilize the SharedPredictor class in Python with a CUDA-enabled device for inference. The model requires the downloaded checkpoint and optionally TensorRT for optimized deployment. Integration involves loading the model, processing rectified stereo image pairs, and extracting disparity, segmentation, and robot mask outputs.

## Training, Testing, and Evaluation Datasets

## Training Dataset

**Data Modality:** Image

**Image Training Data Size:** 1 Million to 1 Billion Images
**Data Collection Method by dataset:** Hybrid: Automated, Synthetic
**Labeling Method by dataset:** Hybrid: Automated, Synthetic
**Properties:** Training used approximately 1.76 million NVImageNet2 images, 425k stereo pairs, and 125k robot/object detection and segmentation images, with some overlap
between the stereo and detection datasets. Sources include TartanAir and NVIDIA-generated procedural geometry, tabletop, and robot-manipulation scenes spanning nine robot
configurations, varied lighting, clutter, and occlusions. The robotics datasets include simulated RGB stereo cameras and recorded physical RGB stereo cameras, with renderer-provided disparity/depth, bounding-box, and instance-mask supervision for synthetic data and automated disparity pseudo-labels for recorded stereo data.
These image-only datasets were curated for training completed in November 2026; no linguistic inputs or language-specific annotations are used.

### Testing Dataset

**Data Collection Method by dataset:** Synthetic
**Labeling Method by dataset:** Synthetic
**Properties:** Testing used 272 held-out synthetic images for object/robot detection and segmentation across nine robot configurations, plus 128 synthetic stereo pairs for depth evaluation, with
scenes excluded from training and validation. These datasets cover cluttered tabletop, robot-manipulation, and procedural geometry scenes rendered using virtual RGB stereo cameras
with ground-truth annotations.
Testing was performed in November 2026 at 1280 × 720; no linguistic inputs or language-specific annotations are used.

### Evaluation Dataset

**Benchmark Score:** Undisclosed

**Data Collection Method by dataset:** Hybrid: Automatic/Sensors, Synthetic
**Labeling Method by dataset:** Hybrid: Automated, Synthetic
**Properties:** Development evaluation used 14,274 robot/object validation images, with a fixed 336-image panel spanning 21 sources and nine robot configurations for joint checkpoint selection.
Stereo evaluation drew from 23,198 validation stereo pairs (46,396 images), and adapter evaluation used 128 images from a 931-image NVImageNet validation pool.
Sources include TartanAir, NVIDIA-generated procedural geometry and tabletop robot-manipulation scenes rendered with virtual RGB cameras, and physical RGB stereo recordings with automated disparity pseudo-labels.
These image-only evaluations were conducted in November 2026 to support learning-rate adjustment and checkpoint selection separately from the final test set; no linguistic inputs or language-specific annotations are used.

## Inference

**Acceleration Engine:** TensorRT
**Test Hardware:** NVIDIA Blackwell GeForce RTX 5090

## Ethical Considerations

NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications.  Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.
Please make sure you have proper rights and permissions for all input image and video content; if image or video includes people, personal health information, or intellectual property, the image or video generated will not blur or maintain proportions of image subjects included.
Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).