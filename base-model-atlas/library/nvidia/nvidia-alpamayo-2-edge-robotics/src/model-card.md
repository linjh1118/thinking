---
pipeline_tag: robotics
license: other
license_name: nvidia-oneway-noncommercial
license_link: https://developer.download.nvidia.com/licenses/NVIDIA-OneWay-Noncommercial-License-22Mar2022.pdf
language:
- en
base_model:
- nvidia/Cosmos3-Edge
tags:
- alpamayo
- navigation
- vision-language-action
- pytorch
---

# Alpamayo 2 Edge for Robotics

**This model is intended for non-commercial, academic research purposes only.**

[**Code**](https://github.com/NVlabs/alpamayo2-edge-robotics)

## Model Overview:

### Description:

NVIDIA Alpamayo 2 Edge for Robotics is a 2.6B-parameter vision-language-action model for embodied navigation across indoor and outdoor environments. It builds on the Cosmos 3 Edge backbone and action-expert architecture of [Alpamayo 2 Edge](https://github.com/NVlabs/alpamayo2-edge). Given a history of camera frames and a goal, which is an instruction in words or a position ahead, the model predicts eight waypoints in the robot's body frame for a compatible motion controller to execute. The backbone can also answer questions about camera images in text.

Alpamayo 2 Edge for Robotics was developed by NVIDIA. This model is for research and development only.

### License/Terms of Use:

**Model weights:** The model weights are released under the [NVIDIA License](https://developer.download.nvidia.com/licenses/NVIDIA-OneWay-Noncommercial-License-22Mar2022.pdf).

**Source code:** The source code is released under Apache License 2.0, as provided in the [Alpamayo 2 Edge for Robotics source repository](https://github.com/NVlabs/alpamayo2-edge-robotics).

### Deployment Geography:

Global

### Use Case:

Developers and researchers working on robot navigation who need a compact pretrained model that predicts waypoints from camera frames and a goal. The model serves as a pretrained checkpoint for embodiment-specific fine-tuning, which adapts waypoint prediction to a robot's camera configuration, dynamics, and navigation tasks. The code repository provides standalone PyTorch inference for the checkpoint, its closed-loop evaluation on R2R-CE and RxR-CE in Habitat, and a sample of fine-tuning the checkpoint for the Unitree G1 humanoid.

### Release Date:

**Hugging Face:** 12/01/2026 via https://huggingface.co/nvidia/Alpamayo2-Edge-Robotics

## Model Architecture:

**Architecture Type:** Transformer

**Network Architecture:** Other: Vision-Language-Action (VLA) model with a vision-language model (VLM) backbone and a diffusion-based action decoder.

**This model was developed based on:** Cosmos 3 Edge (VLM backbone) with a diffusion-based action decoder.

**Number of model parameters:**

- Backbone: 2.44B parameters (1.95B language model with its output head, 0.41B vision encoder, 0.08B projector)
- Action Expert: 0.2B parameters

**Weight precision:** 16-bit brain floating point (BF16)

## Input:

**Input Type(s):** Image, Text, Other: Pose History

**Input Format(s):**

- Image: Red, Green, Blue (RGB)
- Text: String
- Pose History: Floating-point values `[time_s, forward_m, left_m, yaw_rad]`

**Input Parameters:**

- Image: Two-dimensional (2D), multi-timestep
- Text: One-dimensional (1D)
- Pose History: Multi-timestep, each pose a time, a two-dimensional (2D) position and a yaw angle, for `offroad` only

**Other Properties Related to Input:** Every prediction names one of the two embodiments of the checkpoint. An embodiment sets what the goal is, how the waypoints are spaced and whether the model is given a pose history:

| Embodiment | For | Goal | Waypoints | Pose history |
| --- | --- | --- | --- | --- |
| `indoor` | A robot that follows an instruction in words: a route to walk or an object to find | A natural-language instruction | Eight poses, one step apart (0.25 m or 15°) | Not used |
| `offroad` | A ground vehicle that drives off-road along a path | A point a short way ahead on the path, written as text | Eight poses, 0.5 s apart | Required |

- **Image:** a short history of camera frames, the current frame and up to seven earlier ones, spread evenly over the episode. Frames are `uint8` arrays `[H, W, 3]` of any resolution, oldest first. Each is resized, keeping its aspect ratio, to at most 256 visual tokens of 32 × 32 pixels. With more than four frames, older ones get fewer. For `indoor`, an episode has one frame per step of the robot: the first view, then the view after every step. A step is 0.25 m forward or a turn of 15°, as in the closed-loop evaluation: take a frame whenever the robot has moved or turned that much. The checkpoint was trained with up to four camera views of each time step (front, left, right and back); the code repository gives it the front view only.
- **Text:** the goal. For `indoor` it is the instruction. For `offroad` it is a point a short way ahead on the path the vehicle is to follow, in metres forward and to the left, written as a sentence; `point_goal` of the code repository writes it. It is not a destination: the predicted waypoints usually continue past it, and how far ahead it lies changes how far they reach.
- **Pose History:** for `offroad` only, the poses of the vehicle over the last 3.5 s: eight poses 0.5 s apart, the last one at the current frame. Each has its time relative to the current frame and `[forward_m, left_m, yaw_rad]` in the body frame of the current frame. The code repository computes them from odometry. `indoor` is given no pose history.

A question about images takes one to eight RGB images and the question as text. The input limit is 8,192 tokens for the entire processed prompt, including the text, image tokens, and prompt formatting.

## Output:

**Output Type(s):** Text, Other: Waypoints

**Output Format(s):**

- Text: String (answers to questions about images)
- Waypoints: Floating-point values `[forward_m, left_m, yaw_rad]`

**Output Parameters:**

- Text: One-dimensional (1D)
- Waypoints: Two-dimensional (2D), a `float32` array of shape `[8, 3]`

**Other Properties Related to Output:** Every prediction is eight waypoints, each `[forward_m, left_m, yaw_rad]` in the body frame of the current frame: metres forward, metres to the left, and yaw in radians, positive to the left.

- `indoor`: the next eight steps of the robot, one waypoint per step. Waypoints that stay in place mean stop.
- `offroad`: the next 4 s of driving at 2 Hz, one waypoint every 0.5 s.

Text outputs are answers to questions about images. By default, `WaypointPolicy.answer` generates up to 128 new tokens. Callers can change this limit with `max_new_tokens`. It counts all generated tokens, including reasoning tokens omitted from the returned answer.

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## Software Integration:

**Runtime Engine(s):**

- Python 3.12
- PyTorch (version 2.8.0) and torchvision (version 0.23.0)
- Hugging Face Transformers (version 5.17.0)
- Attention: FlashAttention 2.8.3 for the default `WaypointPolicy(...)` call on a GPU, installed by the `flash` extra of the package; PyTorch SDPA with `attn_implementation="sdpa"` and on a CPU

**Supported Hardware Microarchitecture Compatibility:** NVIDIA Hopper

Other GPU architectures have not yet been validated.

**Preferred/Supported Operating System(s):** Linux

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s):

Alpamayo 2 Edge for Robotics

Can be integrated into robot navigation software as a waypoint policy: a compatible motion controller executes the predicted waypoints.

## Training, Testing, and Evaluation Datasets:

## Training Dataset:

**Data Modality:**

- Image
- Text
- Other: Navigation actions (waypoints)

**Image Training Data Size:** 1 Million to 1 Billion Images

**Text Training Data Size:** Less than a Billion Tokens

**Other Training Data Size:** Tens of millions of navigation action windows.

The image and text ranges are estimates for the robotics training corpus. Images are counted as camera frames. Text is counted from source instructions, goals, questions and answers before they are reused across training windows.

**Data Collection Method by dataset:** Hybrid: Automatic/Sensors, Synthetic

Indoor navigation demonstrations were generated using scenes from [Matterport3D](https://niessner.github.io/Matterport/) ([license agreement](https://kaldir.vc.in.tum.de/matterport/MP_TOS.pdf)), [HM3D](https://aihabitat.org/datasets/hm3d/) ([academic-use agreement](https://matterport.com/legal/matterport-end-user-license-agreement-academic-use-model-data)), [InteriorGS](https://github.com/manycore-research/InteriorGS) ([terms of use](https://kloudsim-usa-cos.kujiale.com/InteriorGS/InteriorGS_Terms_of_Use.pdf)), VLNverse (Kujiale) ([scene license](https://github.com/sihaoevery/vlnverse_emr/blob/vlnverse/README.md#license)), and [Habitat-GS](https://huggingface.co/datasets/RukawaY/gs_scenes).

For off-road navigation training, we used vehicle recordings from [TartanDrive](https://theairlab.org/tartandrive-dataset/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Triest et al.), [TartanDrive 2.0](https://theairlab.org/TartanDrive2/) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), Sivaprakasam et al.), and [GOOSE](https://goose-dataset.de/) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), Mortimer et al.).

Our spatial question-answering data include imagery from Aria Digital Twin Dataset, Meta Reality Labs Research ([Sequence Data License Agreement](https://www.projectaria.com/datasets/adt/license/)) via Molmo2-ER-VSI-590K, and 3D object assets from the [Objaverse](https://huggingface.co/datasets/allenai/objaverse) collection ([Open Data Commons Attribution License](https://opendatacommons.org/licenses/by/1-0/)) via RefSpatial Simulator.

**Labeling Method by dataset:** Hybrid: Manually-Labeled, Automated

Navigation waypoints are derived from simulated trajectories or recorded vehicle poses. Visual question answering examples include both human-provided answers and answers generated from simulator state.

**Properties (Quantity, Dataset Descriptions, Sensor(s)):** The training corpus includes hundreds of thousands of indoor navigation episodes, hundreds of off-road recordings, and over a million visual question-answer pairs. It combines simulated camera views, real-world camera and vehicle pose recordings, trajectory actions, and text. The text includes English route instructions, object goals, and questions and answers about images.

### Testing Dataset:

**Data Collection Method by dataset:** Hybrid: Manually-Collected, Automated

**Labeling Method by dataset:** Hybrid: Manually-Labeled, Automated

**Properties (Quantity, Dataset Descriptions, Sensor(s)):** We tested on over ten thousand episode entries across the public navigation benchmark splits listed below. Each episode pairs simulated RGB camera observations with a route instruction or an object goal. The scenes depict indoor environments, including reconstructions of real buildings. The table under Evaluation Dataset gives the count for each split.

**Linguistic characteristics:** The tested RxR-CE instructions are in English and describe routes through landmarks. INSIGHT-Bench uses short English commands to locate objects. VLNVerse pairs detailed step-by-step directions or a brief goal description with a navigation episode.

### Evaluation Dataset:

**Data Collection Method by dataset:** Hybrid: Manually-Collected, Automated

The benchmarks include navigation instructions collected from human guides and routes generated by automated sampling.

**Labeling Method by dataset:** Hybrid: Manually-Labeled, Automated

Reference annotations include human-written route instructions and object categories, as well as routes and goal positions generated from scene geometry.

**Properties (Quantity, Dataset Descriptions, Sensor(s)):** The evaluation covers over ten thousand indoor navigation episodes. The table below gives the count for each benchmark split. Observations are simulated RGB images paired with route instructions or object goals. R2R-CE and RxR-CE use Matterport3D scenes and HM3D-OVON uses HM3D scenes, rendered in Habitat with a front-facing RGB camera. VLNVerse and INSIGHT-Bench run in Isaac Sim.

**Linguistic characteristics:** The evaluated RxR-CE instructions are in English and describe routes using movement directions and landmarks. INSIGHT-Bench uses short English commands that identify a target object, such as “Turn left toward the table.” VLNVerse includes both fine-grained route directions and coarse-grained goal descriptions.

**Quantitative Evaluation Benchmarks:**

Closed-loop navigation on every episode of the splits below: R2R-CE, RxR-CE and HM3D-OVON in Habitat, VLNVerse and INSIGHT-Bench in Isaac Sim. The score is the success rate of each benchmark, by its own criterion: in general, the share of episodes in which the model stops within the benchmark's success distance of the goal. Higher is better.

| Benchmark | Split | Episodes | Success rate (%) |
| --- | --- | --- | --- |
| R2R-CE | val_unseen | 1,839 | 73.08 |
| RxR-CE | val_unseen, English instructions | 3,669 | 76.48 |
| HM3D-OVON | val_seen | 3,000 | 64.77 |
| HM3D-OVON | val_unseen | 3,000 | 63.27 |
| VLNVerse | val_unseen, fine-grained instructions | 825 | 84.73 |
| VLNVerse | val_unseen, coarse-grained instructions | 835 | 64.91 |
| INSIGHT-Bench | All episodes | 1,097 | 56.79 |

## Inference:

**Acceleration Engine:** Other: PyTorch, Hugging Face Transformers

**Test Hardware:** NVIDIA Hopper H100

**Hardware Requirements (GPU Architecture, Model):**

- Tested on: 1 NVIDIA H100 80GB HBM3 GPU
- `WaypointPolicy(..., device="cpu")` runs on a CPU in 32-bit floating point (FP32) with PyTorch attention.

**Sampling:** The waypoints are sampled by ten flow-matching steps from Gaussian noise. A `seed` reproduces one draw. Without it, each call draws new noise. A text answer is decoded greedily, without sampling or a seed.

This repository holds the weights in two safetensors shards, the tokenizer and processor files and the configuration: about 5.3 GB. It holds no code. The `alpamayo2_edge_robotics` package of the [code repository](https://github.com/NVlabs/alpamayo2-edge-robotics) loads the checkpoint: version 0.1.0 of the package. For the setup, the notebooks, the closed-loop evaluation and the fine-tuning sample, see the code repository.

### Usage

Set up the code repository as its README describes. That setup covers x86_64 Linux with Python 3.12 and no other platform, such as aarch64. Download a fixed revision of this repository. Authentication, with `hf auth login` or an existing `HF_TOKEN`, is optional:

```bash
python - <<'PY'
from huggingface_hub import snapshot_download

snapshot_download(
    repo_id="nvidia/Alpamayo2-Edge-Robotics",
    revision="633166207f038c0f2f986b98bb2237e081f07c0d",
    local_dir=".work/Alpamayo2-Edge-Robotics",
)
PY

export EDGE_ROBOTICS_MODEL="$PWD/.work/Alpamayo2-Edge-Robotics"
```

`WaypointPolicy` predicts waypoints from front-camera frames and a goal:

```python
import os

from alpamayo2_edge_robotics.policy import WaypointPolicy
from alpamayo2_edge_robotics.prompt import history_frame_indices

policy = WaypointPolicy(os.environ["EDGE_ROBOTICS_MODEL"])

# episode_frames: the front-camera frames of the episode so far, one per step of the robot.
indices = history_frame_indices(len(episode_frames) - 1)
waypoints = policy.predict(
    goal="Walk past the sofa and stop at the door.",
    frames=[episode_frames[index] for index in indices],
    frame_indices=indices,
    embodiment="indoor",
    seed=0,
)
```

- The default `WaypointPolicy(...)` call needs a CUDA GPU with BF16 support and the `flash` extra of the package, which installs FlashAttention. Without the `flash` extra, pass `attn_implementation="sdpa"` to `WaypointPolicy`.
- For `offroad`, the goal is the output of `point_goal`, and `predict` also takes `image_time_s` and `world_odometry`. "Offroad embodiment" in the README of the code repository has the example and the format of the odometry.
- `WaypointPolicy` rejects missing, unexpected, or mismatched checkpoint parameters. It also rejects a model directory that holds a file which Transformers would load in place of or on top of the checkpoint's files, such as `model.safetensors` or `chat_template.json`.

A question about an image:

```python
answer = policy.answer(
    "Is there a door in the image? Answer yes or no.",
    images=[episode_frames[-1]],
)
```

### Limitations

- A prediction sees at most eight frames: the current one and up to seven earlier ones, spread evenly over the episode.
- For `indoor`, frames and `frame_indices` go by steps of the robot (0.25 m forward or a turn of 15°), not by camera frames or seconds.
- For `offroad`, the model needs odometry up to the current frame and a goal point a short way ahead on the path.
- The closed-loop evaluation does not cover `offroad`.

## Ethical Considerations:

NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.
Please make sure you have proper rights and permissions for all input image and video content; if image or video includes people, personal health information, or intellectual property, the image or video generated will not blur or maintain proportions of image subjects included.
Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).

## Support

📣 **Usage questions**: post on the [Alpamayo NVIDIA Developer Forum](https://forums.developer.nvidia.com/c/autonomous-vehicles/alpamayo/766).

🐛 **Code bugs / documentation issues / feature requests**: file a GitHub issue using the appropriate template (Bug report, Documentation request, or Feature request) at https://github.com/NVlabs/alpamayo2-edge-robotics/issues/new/choose . The relevant NVIDIA responder is auto-assigned.

🚨 **Security vulnerabilities**: please use [NVIDIA's Vulnerability Disclosure Program](https://app.intigriti.com/programs/nvidia/nvidiavdp/detail). Do not file public issues.
