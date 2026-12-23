---
license: other
license_name: nvidia-oneway-noncommercial-license
license_link: https://developer.download.nvidia.com/licenses/NVIDIA-OneWay-Noncommercial-License-22Mar2022.pdf
pipeline_tag: robotics
library_name: pytorch
tags:
- nvidia
- robotics
- reinforcement-learning
- manipulation
- geometric-fabrics
- isaac-lab
datasets:
- nvidia/WeaveRL-Reconstruction-Dataset
---

# Model Overview

## Description:

WeaveRL policies are reinforcement-learning policies for robot manipulation that act through a scene-aware geometric fabric. In the surfel variant, during training and deployment, a GPU-accelerated surfel reconstruction of the scene is built online from depth images, and the fabric uses it to steer the robot away from collisions. The policy outputs end-effector goals and gripper commands, and the fabric turns them into collision-avoidant motion.

This release contains 12 checkpoints for a Franka arm with a Robotiq gripper (a DROID-style setup): a teacher and a student for all four simulated manipulation tasks with surfel fabric, and a teacher and a student for the two pick tasks with primitive fabric. The primitive-fabric variants are baselines from the paper.

This model is for research and development only.

## License/Terms of Use:

GOVERNING DOWNLOAD TERMS: Use of the model is governed by the [NVIDIA License](https://developer.download.nvidia.com/licenses/NVIDIA-OneWay-Noncommercial-License-22Mar2022.pdf).

Code: [https://github.com/nvidia-isaac/weave-rl](https://github.com/nvidia-isaac/weave-rl) (see the LICENSE file in the repository).

### Deployment Geography:

Global

### Use Case:

The trained WeaveRL policies let users evaluate reconstruction-in-the-loop RL and scene-aware fabrics on simulated manipulation tasks, and compare them with the primitive-fabric baselines from the paper.

- Researchers, Academics, Open-Source Community: AI-driven robotics research and algorithm development.
- Developers: Integrate and customize AI for various robotic applications.
- Startups & Companies: Accelerate robotics development and reduce training costs.

### Release Date:

GitHub 11/09/2026 via [https://github.com/nvidia-isaac/weave-rl](https://github.com/nvidia-isaac/weave-rl)

Hugging Face 11/09/2026 via [https://huggingface.co/nvidia/WeaveRL-Checkpoints](https://huggingface.co/nvidia/WeaveRL-Checkpoints)

## References:

- Paper: Remo Steiner, Vikram Ramasamy, David Tingdahl, Sam Mady, Karl Van Wyk, Nathan Ratliff, David Recasens Lafuente, Soha Pouya, Tuur Stuyck and Alex Millane. "**WeaveRL: Weaving Reconstruction into Scene-Aware Fabrics for Perceptive Reinforcement Learning**". [arXiv preprint arXiv:2609.18685 (2026).](https://arxiv.org/abs/2609.18685)
- Project page: [https://weave-rl.github.io/](https://weave-rl.github.io/)
- WeaveRL codebase: [https://github.com/nvidia-isaac/weave-rl](https://github.com/nvidia-isaac/weave-rl)
- WeaveRL reconstruction dataset (released with this model, used to evaluate the reconstruction system): [https://huggingface.co/datasets/nvidia/WeaveRL-Reconstruction-Dataset](https://huggingface.co/datasets/nvidia/WeaveRL-Reconstruction-Dataset)

## Model Architecture:

**Architecture Type:** Other: Recurrent actor-critic policy (Long Short-Term Memory (LSTM) network + Multi-Layer Perceptron (MLP)), with teachers trained using Proximal Policy Optimization (PPO) and students using Dataset Aggregation (DAgger)

**Network Architecture:** Other: LSTM(1024) + MLP(512, 512) actor; student policies add a Residual Network (ResNet-18) stereo vision encoder

All policies share the same recurrent trunk: a single-layer LSTM with 1024 hidden units and layer normalization, whose output is concatenated with the observation and passed through an MLP with two hidden layers of 512 units and ELU activations, ending in a 7-dimensional action head. Teacher policies take low-dimensional observations only. Student policies add a stereo vision encoder: one shared ResNet-18 backbone (initialized from torchvision ImageNet weights) applied to each eye, a 2-layer cross-attention transformer over the two views, and a readout to a 64-dimensional embedding that is concatenated with the low-dimensional observation before the LSTM. A separate privileged critic (LSTM with 2048 units followed by an MLP with 1024 and 512 units) is used during training; its weights and the optimizer state are omitted from the released inference checkpoints.

Teacher policies are trained with PPO and Automatic Domain Randomization (ADR), which widens the randomization of target objects, fixtures (shelves, boxes) and clutter as the policy succeeds. Each teacher is then distilled into a student policy with Dataset Aggregation (DAgger). The policy outputs an end-effector goal and gripper command; a geometric fabric converts the goal into motion, adding repulsion from scene geometry. In the surfel-fabric variant, that geometry comes from an online surfel reconstruction built from depth images; in the primitive-fabric variants it comes from hand-specified geometric primitives.

**This model was developed based on:** DextrAH (geometric-fabric-based RL policies with teacher-student distillation). The student vision encoder is initialized from torchvision's ImageNet-pretrained ResNet-18 weights.

**Architecture specification:** Each bundle contains its exact policy graph and observation shapes in `configs/dex_rl_exp.yaml`.

## Input:

**Input Type(s):**

- Other: Robot/task observations (teacher and student)
- Image (stereo RGB camera images; student policies only)

**Input Format(s):**

- Robot state: float32 vector
- Image: uint8 RGB converted to float32 in [0, 1]; ImageNet mean/std normalization is applied inside the encoder

**Input Parameters:**

| Task | Teacher low-dimensional values | Student low-dimensional values |
| --- | ---: | ---: |
| `pick_tabletop` | 62 | 52 |
| `pick_clutter` | 80 | 52 |
| `place_box` | 65 | 49 |
| `place_shelf` | 63 | 49 |

These dimensions exclude student images. Teacher fields include object state and goal information; the clutter teacher additionally receives distractor positions, the box teacher fixture XY/yaw, and the shelf teacher fixture yaw. Student fields and auxiliary predictions differ from teacher fields; use the saved named observation specification rather than constructing a vector from the dimension alone.

Student image inputs are `img_left` and `img_right`, each shaped `[batch, 3, 120, 160]`.

**Other Properties Related to Input:** Image resolution is fixed at 120×160 per camera (the real 640×480 camera stream is downscaled by 4). Observations are consumed at 60 Hz; the LSTM carries temporal context, so no frame stacking is used. Robot-state inputs are normalized with running mean and standard deviation statistics stored in the checkpoint.

## Output:

**Output Type(s):** Other: Robot actions

**Output Format:** Other: float32 vector

**Output Parameters:** One-Dimensional (1D). 7 values in [-1, 1]: a 6-D palm pose target (position and Euler angles, relative to the home pose) for the geometric fabric, and 1 gripper position target.

**Other Properties Related to Output:** The policy produces one 7-value action at 60 Hz. The geometric fabric converts the pose target into joint position and velocity targets for the 7 arm joints and the gripper, adding collision avoidance from the scene geometry. Actions are deterministic at inference (the mean of the policy distribution).

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## Software Integration:

**Runtime Engine(s):** PyTorch (eager mode). The surfel reconstruction and the geometric fabric use NVIDIA Warp kernels compiled at runtime and require a CUDA GPU.

**Supported Hardware Microarchitecture Compatibility:**

All of the below:

- NVIDIA Ampere
- NVIDIA Blackwell
- NVIDIA Hopper
- NVIDIA Lovelace

**[Preferred/Supported] Operating System(s):**

- Linux

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s):

This is the initial version of the model, version 1.0.0. The checkpoints are loaded by the WeaveRL codebase ([https://github.com/nvidia-isaac/weave-rl](https://github.com/nvidia-isaac/weave-rl)), which runs the policy together with the geometric fabric and, for the surfel-fabric variants, the online surfel reconstruction. They can be integrated into an AI system as the policy component of a perception-to-control loop: the system provides the robot state (and camera images for student policies) at 60 Hz, and the policy plus fabric return joint targets for the robot controller. They are not standalone end-to-end controllers; the fabric and reconstruction components from the codebase are required.

Checkpoints (6 teachers and 6 students = 12):

| Task folder | Task | Included fabrics, teacher and student each |
| --- | --- | --- |
| `pick_tabletop` | Pick a target cube from a table and lift it to a goal pose | Surfel, primitive |
| `pick_clutter` | Pick and lift among distractor objects | Surfel, primitive |
| `place_box` | Pick and place inside a box | Surfel |
| `place_shelf` | Pick and place inside a shelf compartment | Surfel |

Bundles use `<task>/<teacher|student>/<primitive|surfel>/`. Each contains:

- `nn/latest_policy.pth`: policy weights, observation normalization, saved update and public asset references.
- `nn/latest_policy_meta.pkl`: native checkpoint metadata.
- `configs/dex_rl_exp.yaml`: native policy and task configuration.
- `env_hydra_args.txt`: saved environment overrides.
- `deployment_manifest.yaml`: native deployment manifest.
- `deployment_plan.json`: deployment plan, for students only.

Keep each bundle intact. Student asset lineage references its matching teacher bundle by a relative path, so preserve the layout and include the matching teacher. The exports support policy inference; they omit optimizer and separate privileged-critic state and cannot resume the original training state exactly. Asset hashes embedded in native metadata remain necessary for asset verification.

These bundles passed native CPU loading and deterministic-action equivalence checks against the original checkpoints with the tested release tree and its Dex/DexRL pins. This checks export compatibility, not simulator performance.

## Training, Testing, and Evaluation Datasets:

## Training Dataset:

The policies are trained with reinforcement learning in simulation (NVIDIA Isaac Lab). No pre-collected or third-party dataset is used for training: training data is generated online by the simulator during rollouts.

**Data Modality:** Image (simulated stereo RGB and depth frames), Other: Robot state and rewards from simulation

**Image Training Data Size:** 1 Million to 1 Billion Images (rendered online during student distillation)

**Robot State Training Data Size:** More than 1 Billion Samples (about 2 billion simulation steps per teacher policy, generated online)

**Data Collection Method by dataset:**

- Synthetic

**Labeling Method by dataset:**

- Not Applicable

**Properties:** Simulation rollouts of a Franka arm with a Robotiq gripper in Isaac Lab, on four tabletop manipulation tasks, with domain randomization of target objects, fixtures (box, shelf) and clutter. Teachers use 8,192 parallel environments; student policies are distilled in 1,024 parallel environments with rendered stereo images. Task rollouts are synthetic, with no people or text. Linguistic characteristics: not applicable (no language data).

## Testing Dataset:

**Data Modality:** Other: Robot simulation

**Data Collection Method by dataset:**

- Synthetic

**Labeling Method by dataset:**

- Not Applicable

**Properties:** The six selected teachers were evaluated at ADR50 on 200 held-out simulation episodes per checkpoint. Selection uses task success at episode end. Student selection uses training metrics preceding the saved checkpoint; independent held-out student evaluation is not reported here. All evaluation data is synthetic robot-simulation data; no personal data, no text. Linguistic characteristics: not applicable.

## Evaluation Dataset:

**Link:** [https://huggingface.co/datasets/nvidia/WeaveRL-Reconstruction-Dataset](https://huggingface.co/datasets/nvidia/WeaveRL-Reconstruction-Dataset) (WeaveRL reconstruction dataset)

**Data Modality:** Image (RGB-D frames), 3D meshes, camera poses

**Data Collection Method by dataset:**

- Synthetic

**Labeling Method by dataset:**

- Synthetic (camera poses and ground-truth meshes exported from the simulator)

**Properties:** 10 synthetic tabletop scenes rendered in Isaac Lab Arena, 500 RGB-D frames each (5,000 frames in total) at 160×120 resolution, with a camera pose per frame and a ground-truth mesh per scene, in the Replica format. Used to evaluate the accuracy of the surfel reconstruction that feeds the fabric; the policies themselves are evaluated in closed-loop simulation (see Testing Dataset). No real-world data, no people, no text. Linguistic characteristics: not applicable.

## Inference:

**Acceleration Engine:** [Other]: PyTorch (eager mode)

**Test Hardware:** NVIDIA Lovelace L40; native export loading and action-equivalence checks also ran on CPU.

## Model Limitations:

This model is not tested or intended for use in mission critical applications that require functional safety. The use of the model in those applications is at the user's own risk and sole responsibility, including taking the necessary steps to add needed guardrails or safety mechanisms.

- Limitation: The policies are trained for a specific robot (Franka arm with Robotiq gripper) and the four simulated tasks.
  - Mitigation: Retrain the policies for other robots, tasks or environments.
- Limitation: Real-world performance depends on camera calibration, depth quality and masking of the robot and target object; collisions are still possible.
  - Mitigation: Validate on the target hardware in a controlled setting, and add independent safety mechanisms before any physical deployment.
- Limitation: Primitive-fabric checkpoints are included only for the two pick tasks; this release does not include primitive placement checkpoints.
  - Mitigation: Use them only for comparison, as in the paper.

## Ethical Considerations:

NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.

Please make sure you have proper rights and permissions for all input image and video content; if image or video includes people, personal health information, or intellectual property, the image or video generated will not blur or maintain proportions of image subjects included.

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).
