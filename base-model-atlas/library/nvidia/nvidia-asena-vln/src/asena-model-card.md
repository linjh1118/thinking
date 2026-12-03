# ASENA-VLN-4B model card

## Description:  
ASENA-VLN-4B predicts navigation goals and trajectories from visual observations and language instructions. It adapts Qwen3-VL-4B-Instruct for vision-language navigation and spatial reasoning, using a combined pixel-goal and trajectory representation.  
NVIDIA developed ASENA-VLN-4B as part of ASENA.  
_This model is for research and development only._  

### License/Terms of Use:
**GOVERNING DOWNLOAD TERMS:** Use of the fine-tuned model is governed by the [NVIDIA License](https://developer.download.nvidia.com/licenses/NVIDIA-OneWay-Noncommercial-License-22Mar2022.pdf?t=eyJscyI6ImdzZW8iLCJsc2QiOiJ). Use of the base model Qwen/Qwen3-VL-4B-Instruct is governed by [Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0).

### Deployment Geography:  
Global

### Use Case:  
For researchers studying vision-language navigation, spatial reasoning and embodied AI. The model predicts navigation intent for a separate simulator or robot controller. It is a research model and has not been validated for unsupervised physical deployment or safety-critical use.  

### Model repository

[nvidia/asenavln-4b on Hugging Face](https://huggingface.co/nvidia/asenavln-4b)

## Reference(s):

[Qwen3-VL-4B-Instruct base model](https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct)  

[Vision-and-Language Navigation in Continuous Environments](https://jacobkrantz.github.io/vlnce/)  

[Matterport3D](https://niessner.github.io/Matterport/)  

## Model Architecture:   
**Architecture Type:** Transformer   
**Network Architecture:** Other: Qwen3-VL vision encoder and autoregressive language decoder, with additional discrete pixel-goal, action and trajectory tokens  

**This model was developed based on [Qwen3-VL-4B-Instruct](https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct).**  

**Number of model parameters:** 4.44 billion  

## Input:  
**Input Type(s):** Image, Text  

**Input Format(s):**

* Red, Green, Blue (RGB)

* String

**Input Parameters:** Image: Two-Dimensional (2D); Text: One-Dimensional (1D)  

**Other Properties Related to Input:** RGB observations and a natural-language navigation instruction. The training recipe uses up to eight historical observations, supports single-view and multiple-view examples, allocates up to 4,096 visual tokens, and caps the combined sequence at 8,192 tokens. Images are resized and encoded with the Qwen3-VL processor. The navigation data primarily uses English instructions.  

## Output:  
**Output Type(s):** Text, Other: Navigation targets  

**Output Format:**

* String

* Tensor

**Output Parameters:** Text: One-Dimensional (1D); Navigation targets: Two-Dimensional (2D)  

**Other Properties Related to Output:** Generated text and discrete navigation tokens. The navigation decoder converts the tokens into image-plane goals, local planar trajectory waypoints (x, y, yaw), short fallback actions and a stop intent. A separate controller executes the resulting intent. The model does not generate images or video.  

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## Software Integration:

**Runtime Engine(s):** Transformers    

**Supported Hardware Microarchitecture Compatibility:** NVIDIA Ampere  

**Supported Operating System(s):** Linux  

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.  

This AI model can be embedded as an Application Programming Interface (API) call into the software environment described above.  

## Model Version(s): 

ASENA-VLN-4B is distributed as Brain Floating Point 16 (BF16) safetensors. Training included ObjectNav and basic navigation examples.  

Use the matching ASENA-VLN navigation-token decoder and Qwen3-VL processor. The saved configuration records Transformers 4.57.1. Integration into a physical robot requires separate controller validation, collision avoidance, stopping controls and human supervision.  

## Training, Testing, and Evaluation Datasets:  

## Training Dataset:

**Data Modality:**

* Image  

* Text  

* Other: Navigation trajectories and goals  

**Image Training Data Size:** 1 Million to 1 Billion Images  

**Text Training Data Size:** The text-token total was not measured.  

**Other Training Data Size:** Navigation trajectories and goals: More than 1 Million navigation windows (28,421,932 eligible pool windows). This is the constructed training-pool size, not the count of examples consumed during training of this model.  

**Data Collection Method by dataset:**  

* Automatic/Sensors  

* Manually-Collected  

* Synthetic  

**Labeling Method by dataset:** Hybrid: Manually-Labeled, Synthetic

**Properties (Quantity, Dataset Descriptions, Sensor(s)):** The training pool contains 37,549,503 examples: 28,421,932 navigation observation windows and 9,127,571 visual/spatial question-answering (QA) examples. These are eligible pool counts, not unique-image counts or counts of examples consumed during training of this model. Modalities are RGB images, text, and navigation trajectories and goals. The content includes rendered views of scanned real-world indoor environments, third-party photographs and synthetic visual content from the QA sources, human instructions, and generated navigation supervision. Text is primarily English and includes navigation instructions, dialogue, object references, and visual/spatial questions and answers. Selected Room-to-Room (R2R), Room-across-Room (RxR) and ScaleVLN examples include team-generated reasoning. Team-generated text uses the configured GPT, Gemini and Claude inference services; recorded reasoning examples identify GPT-5.1. Third-party scene, image and annotation content remains subject to the respective copyright and license terms. No training images, scenes or annotations are included in the weight release.

| Source | Use |
| --- | --- |
| [R2R](https://github.com/peteanderson80/Matterport3DSimulator/tree/master/tasks/R2R) | Navigation instructions and paths |
| [Fine-Grained R2R](https://github.com/YicongHong/Fine-Grained-R2R) | Aligned navigation subinstructions and subpaths |
| [RxR](https://github.com/google-research-datasets/RxR) | English navigation instructions and paths |
| [ScaleVLN](https://huggingface.co/datasets/OpenGVLab/ScaleVLN) | Habitat-Matterport 3D (HM3D) navigation instructions and trajectories |
| [SRDF](https://huggingface.co/datasets/ZunWang/SRDF) | Round-3 HM3D generated navigation instructions |
| [CVDN](https://github.com/mmurray/cvdn) | Dialogue-conditioned navigation |
| [REVERIE](https://github.com/YuankaiQi/REVERIE) | Object-referencing navigation |
| [SOON](https://scenario-oriented-object-navigation.github.io/) | Scenario-oriented object navigation |
| [VLN-MME](https://github.com/billzhao1030/VLN-MME) | Vision-and-Language Navigation (VLN) QA and Matterport3D (MP3D) path/marker captions |
| [Matterport3D](https://niessner.github.io/Matterport/) | Scene observations, semantic labels and team-generated ObjectNav and basic navigation trajectories |
| [HM3D / HM3D-Semantics](https://aihabitat.org/datasets/hm3d/) | Scene observations, semantic labels and team-generated ObjectNav and basic navigation trajectories |
| [HM3D-OVON](https://huggingface.co/datasets/nyokoyama/hm3d_ovon) | Object categories used in generated navigation examples |
| [LLaVA v1.5 MIX665K](https://huggingface.co/datasets/liuhaotian/LLaVA-Instruct-150K/blob/main/llava_v1_5_mix665k.json) | Visual instruction tuning |
| [VQAv2](https://visualqa.org/) | Visual question answering, train2014 and val2014 |
| [SenseNova-SI-8M](https://huggingface.co/datasets/sensenova/SenseNova-SI-8M) | Spatial understanding and reasoning QA |

### Testing Dataset:

**Data Collection Method by dataset:**  

* Automatic/Sensors  

* Synthetic  

**Labeling Method by dataset:** Hybrid: Manually-Labeled, Synthetic

**Properties (Quantity, Dataset Descriptions, Sensor(s)):** The in-training validation set contains 20,000 R2R val_unseen navigation windows. Modalities are RGB images, English text instructions, and navigation trajectories and goals. Images are simulated observations rendered from Matterport3D scans of real-world indoor environments; the instructions are human-written English route descriptions, paired with reference paths and derived navigation targets. The source scenes and annotations retain their respective copyright and license terms. The ObjectNav and basic-navigation sources include some val_unseen scenes, so these scores should not be interpreted as measuring performance in fully unseen environments.

### Evaluation Dataset:

**Benchmark Score:** R2R continuous-navigation evaluation on a 100-episode subset: success rate 69.0%, success weighted by path length 64.90%, oracle success 76.0%, and navigation error 3.049 m.  
These results cover the 100 selected R2R episodes. The in-training validation loss for these weights was 0.39066.   

**Data Collection Method by dataset:**  

* Automatic/Sensors  

* Synthetic  

**Labeling Method by dataset:** Manually-Labeled  

**Properties (Quantity, Dataset Descriptions, Sensor(s)):** Evaluation uses 100 R2R continuous-navigation episodes. Modalities are RGB images, English text instructions, and reference navigation routes. Images are simulated observations rendered in Habitat from Matterport3D scans of real-world indoor environments. The text consists of human-written English route instructions. The source scenes and annotations retain their respective copyright and license terms. The limited episode count and scene overlap described above constrain generalization claims. These results do not establish physical-robot safety or reliability.

## Inference:

**Acceleration Engine:** PyTorch, Transformers

**Test Hardware Set-Up:**

* NVIDIA Ampere A100

The 80 GB A100 configuration applies to the in-training validation reported above.

The BF16 checkpoint occupies approximately 9.67 GB on disk; inference additionally requires memory for activations and the KV cache, depending on image count and resolution.

## Ethical Considerations:
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications.  Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.  

Use only image and video inputs for which you have the necessary rights and permissions, including when inputs depict people or contain personal health information or intellectual property.  

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).
