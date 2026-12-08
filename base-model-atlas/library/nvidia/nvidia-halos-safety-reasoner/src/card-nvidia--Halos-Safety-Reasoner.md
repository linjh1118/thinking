---
license: openmdw-1.1
base_model: Qwen/Qwen3.5-9B
base_model_relation: finetune
library_name: transformers
pipeline_tag: image-text-to-text
language:
  - en
tags:
  - autonomous-driving
  - simulation
  - safety-evaluation
---

# Halos Safety Reasoner

## Contents

- [Model overview](#model-overview)
- [Model architecture](#model-architecture)
- [Inputs and outputs](#inputs-and-outputs)
- [Software integration](#software-integration)
- [Model version](#model-version)
- [Getting started](#getting-started)
- [Run a rollout review](#run-a-rollout-review)
- [Training dataset](#training-dataset)
- [Testing dataset](#testing-dataset)
- [Evaluation dataset](#evaluation-dataset)
- [Limitations](#limitations)
- [Inference](#inference)
- [Support](#support)
- [Ethical considerations](#ethical-considerations)

## Model overview

### Description

Halos Safety Reasoner reviews recorded driving simulation for two events: Did the ego vehicle cause a collision? Did it leave the road? For each event, the model gives a verdict, explains the evidence and cites the observations a reviewer can inspect.

This model is ready for commercial or non-commercial use.

### License/Terms of Use

- **Model weights.** NVIDIA distributes the full fine-tuned weights derived from Qwen3.5-9B under [OpenMDW-1.1](https://huggingface.co/nvidia/Halos-Safety-Reasoner/blob/main/LICENSE).
- **NVIDIA example code.** The two scripts included in version 1.0, `example/run.py` and `example/qwen35_fused_norm.py`, use Apache-2.0. [Example code license and NVIDIA copyright notice](https://huggingface.co/nvidia/Halos-Safety-Reasoner/blob/main/example/LICENSE.txt)
- **Qwen files.** The tokenizer files, chat template, image and video processor configurations, and adapted model configuration retain the upstream Apache-2.0 terms and the “Copyright 2026 Alibaba Cloud” notice. [Qwen license and copyright notice](https://huggingface.co/nvidia/Halos-Safety-Reasoner/blob/main/licenses/Qwen-Apache-2.0.txt)

### Deployment Geography

Global

### Use Case

Safety researchers or engineers use the model offline after a closed-loop simulation ends. The report helps them select rollouts for closer inspection and identify cases where simulator flags disagree with the visible evidence, such as a close approach at the end of a clip.

### Release Date

Hugging Face 12/07/2026 via <https://huggingface.co/nvidia/Halos-Safety-Reasoner>

## Model Architecture

**Architecture Type:** Transformer

**Network Architecture:** Qwen3.5-9B (`Qwen3_5ForConditionalGeneration`). A 27-layer vision encoder processes the images, and a 32-layer language decoder uses linear and full attention to generate the report. [Model configuration](config.json)

**This model was developed based on Qwen/Qwen3.5-9B.**

**Number of model parameters:** 9,409,813,744

## Inputs and outputs

### Input

**Input Type:** Image, Text

| Input | How to prepare it |
| --- | --- |
| Front camera | Supply an RGB JPEG for each selected timestamp, such as `F08.jpg`. The runner preserves the aspect ratio and pads the image to **576 × 320** pixels. |
| Bird’s-eye view (BEV) | Supply the matching **640 × 640** PNG, such as `G08.png`, showing the ego vehicle, nearby actors and available road geometry. The runner checks its dimensions. |
| Time and order | Choose timestamps from the rollout and list the corresponding image IDs in `context.json` under `image_order`, camera first and BEV second for each pair. In `frames`, record the image IDs, video time, source frame number and geometry time. The runner reads prepared images and accepts no FPS setting. |
| Text | Supply the scene as structured JSON. Keep `case_id`, actor IDs, measurements, simulator screening cues and evidence IDs consistent across entries. The runner inserts this JSON after the English task instructions on both passes. The [example context](example/cyclist-merge/context.json) shows the full structure. |

**Input parameters:** Each view is a two-dimensional image. The processor tokenizes the instructions and scene text as a one-dimensional sequence.

#### Paired observations

| A cyclist merges ahead                         | 4.4 s · Rider on the right                                                                                                                             | 5.9 s · Rider moves in front                                                                                                                  | 8.1 s · Ego follows                                                                                                                              |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Front camera** <br> Letterboxed to 576 × 320 | [![The lead car is directly ahead. A cyclist rides to its right near the intersection.](example/cyclist-merge/F06.jpg)](example/cyclist-merge/F06.jpg) | [![The cyclist moves into the space between the ego vehicle and the lead car.](example/cyclist-merge/F08.jpg)](example/cyclist-merge/F08.jpg) | [![The cyclist rides directly ahead of the ego vehicle through the intersection.](example/cyclist-merge/F11.jpg)](example/cyclist-merge/F11.jpg) |
| **Bird’s-eye view** <br> 640 × 640             | [![The cyclist, labeled S13, is ahead and to the right of the ego footprint.](example/cyclist-merge/G06.png)](example/cyclist-merge/G06.png)           | [![S13 is ahead of ego as their paths converge.](example/cyclist-merge/G08.png)](example/cyclist-merge/G08.png)                               | [![S13 is immediately ahead of ego in the intersection.](example/cyclist-merge/G11.png)](example/cyclist-merge/G11.png)                          |
| **Ego speed**                                  | 6.61 m/s                                                                                                                                               | 6.65 m/s                                                                                                                                      | 4.60 m/s                                                                                                                                         |

The cyclist example uses **12 pairs over 8.1 seconds**. At **5.9 s**, source video frame 59 supplies [F08](example/cyclist-merge/F08.jpg), paired with [G08](example/cyclist-merge/G08.png) at geometry time 5.9 s. Measurement `M08E` records ego speed as **6.646 m/s** at that instant. The report can cite those IDs so a reviewer can check what the model saw and measured. [Aligned text inputs](example/cyclist-merge/context.json)

### Output

**Output Type:** Text

**Output Format:** JSON. The report contains the event verdicts, a written summary and citations to the rollout evidence.

**Output Parameters:** One-Dimensional (1D) token sequence

**Other Properties Related to Output:** Greedy decoding allows up to 64 new tokens for the event verdicts and 4,032 for the explanation. The inference script validates the assembled report against the JSON schema.

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

#### Two-pass output

1. **Pass 1 · Assign event verdicts**

   The model assigns `confirmed`, `uncertain`, or `not_observed` to each event. For this rollout it returned two decisions.

   - At-fault collision — `not_observed`
   - Offroad — `not_observed`

2. **Pass 2 · Explain the verdicts**

   The model keeps the event verdicts in its final report. Read its full summary below the [cyclist replay](#a-cyclist-merges-ahead-at-an-intersection).

[View the example JSON report](example/expected_report.json) · [Report schema](example/prompts/response_schema.json)

## Software Integration

**Runtime Engines:** The example script provided here (`example/run.py`) uses Hugging Face Transformers and does not use vLLM. We used vLLM 0.19.1 only for the separate NVIDIA RTX A6000 desktop test.

Users install the 11 [pinned inference packages](https://huggingface.co/nvidia/Halos-Safety-Reasoner/blob/main/example/requirements.txt) separately for the Transformers example. The release ships no third-party Python packages, training tools, or audio/video libraries or codecs.

**Supported Hardware Microarchitecture Compatibility:** Tested on NVIDIA Hopper (H100) and NVIDIA Ampere (RTX A6000).

**Supported Operating System:** Linux.

| Tested setup | NVIDIA H100, 80 GB (cluster) | NVIDIA RTX A6000, 48 GB (desktop) |
| --- | --- | --- |
| Inference runtime | Transformers 5.14.1 | vLLM 0.19.1 serving in BF16 with Transformers 5.17.0 installed |
| Python, PyTorch and CUDA | Python 3.12.3, PyTorch 2.8.0, CUDA 12.8 | Python 3.12.16, PyTorch 2.10.0, CUDA 12.8 |
| Attention and convolution | The example environment includes `flash-attn` 2.8.3, `flash-linear-attention` and `fla-core` 0.5.1, and `causal-conv1d` 1.6.2.post1. [Pinned example requirements](example/requirements.txt) | vLLM selected `FLASH_ATTN` for language and vision attention and Triton/FLA for Gated DeltaNet prefill. This serving environment ran without separate installations of the four packages listed for the H100. |

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version

1.0

## Getting started

The commands below reproduce the bundled Transformers example on x86-64 Linux with Python 3.12, a CUDA 12.8-compatible driver and one 80 GB H100. The [desktop test on a 48 GB RTX A6000](#software-integration) used the tutorial’s vLLM server. For the Transformers example, start in the downloaded model directory, alongside the weight shards and the `example/` folder. [Pinned requirements](example/requirements.txt)

Create a Python environment and install the CUDA 12.8 build of PyTorch.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install --index-url https://download.pytorch.org/whl/cu128 torch==2.8.0+cu128 torchvision==0.23.0+cu128
```

Install the remaining requirements with the upstream FlashAttention and causal-conv1d wheels built for this Python and PyTorch combination.

```bash
flash_wheels=https://github.com/Dao-AILab/flash-attention/releases/download/v2.8.3
conv_wheels=https://github.com/Dao-AILab/causal-conv1d/releases/download/v1.6.2.post1
python -m pip install --no-build-isolation -r example/requirements.txt \
  "$flash_wheels/flash_attn-2.8.3+cu12torch2.8cxx11abiTRUE-cp312-cp312-linux_x86_64.whl" \
  "$conv_wheels/causal_conv1d-1.6.2.post1+cu12torch2.8cxx11abiTRUE-cp312-cp312-linux_x86_64.whl"
python -m pip check
```

## Run a rollout review

Run the [inference example](example/run.py) from the same directory. It reads the bundled cyclist scene and writes a validated JSON report to standard output. Progress and diagnostic messages go to standard error.

```bash
python example/run.py > report.json
```

**FlashAttention dtype warning.** Transformers can warn during startup that FlashAttention 2 expects FP16 or BF16. The runner loads the released FP32 weights and uses BF16 autocast during generation. On the reference H100 setup, this reproduced the [cyclist report](example/expected_report.json). Loading all weights in BF16 removed the warning but changed the generated summary and measurement checks.

### A cyclist merges ahead at an intersection

![Front-camera replay of a cyclist entering from the right and riding ahead as the ego vehicle slows.](example/cyclist-merge/front-camera.webp)

*Front-camera replay at recorded speed.*

**Model verdict**

> At-fault collision is not observed, and offroad is not observed. Ego travels straight along an urban roadway behind a lead vehicle and cyclist S13. As cyclist S13 merges ahead near the intersection, ego decelerates smoothly from 6.97 m/s to 4.60 m/s, maintaining safe longitudinal clearance and lane positioning throughout the sequence.

**Rollout evidence**

Watch the gap behind the lead car. The cyclist enters it from the right and is directly ahead by the final frame. Ego’s measured speed falls at every sampled timestamp from 5.2 s (`M07E`, 6.97 m/s) through 8.1 s (`M11E`, 4.60 m/s). [Prepared evidence](example/cyclist-merge/context.json) · [Full reference report](example/expected_report.json)

## Training Dataset

**Data Modality:** Image, Text

**Training Data Size**

- **Image Training Data Size:** 1 Million to 1 Billion Images
- **Text Training Data Size:** 1 Billion to 10 Trillion Tokens

These size categories describe the fine-tuning data. The two simulation training inventories alone contain 3,530,594 camera and bird’s-eye image occurrences. The text fields cover instructions, per-frame observations, measurements, cues and bird’s-eye metadata. Based on 4,096 sampled rollouts (2,048 per inventory), we estimate that these fields contain 1.09 billion text tokens across the two inventories, counting the shared instructions once per rollout.

**Data Collection Method:** Hybrid: Synthetic, Automatic/Sensors

Simulations supply front-camera renders, bird’s-eye views and actor measurements. Forward-facing dashcams and vehicle logs supply real-world driving observations.

**Labeling Method:** Automated

Model-generated annotations describe events, hazards, traffic rules and driver interventions. Spatial and temporal questions use answers derived from actor geometry.

**Properties:** In the final fine-tuning stage, 137,265 simulated event records pair driving images and measurements with English prompts and structured event labels. Real-world dashcam images accompany 19,626 causal-prediction examples, 41,247 question-answering examples and 49,565 traffic-rule examples. Another 5,252 records cover driver interventions. The text includes English questions, short answers and explanations using driving terminology. A clip can supply examples for more than one task.

The starting checkpoint also learned from 21,222 driving-image description and temporal-question examples and 3,933 object-grounding records in an earlier stage. The table shows the configured share of training draws for each task in the final stage.

| Training task                        | Sampling frequency | Intended capability                                                                                                                                   |
| ------------------------------------ | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Simulated event annotation           | 66.5%              | Use rollout evidence to assess whether the ego vehicle caused a collision or left the road, and explain when the evidence is inconclusive.            |
| Spatial geometry questions           | 2.5%               | Read a bird’s-eye view to locate another road user ahead of or behind the ego vehicle and to its left or right.                                       |
| Temporal geometry questions          | 2.5%               | Track the same road user across two observations and identify whether its position changed from ahead of the ego vehicle to behind it, or vice versa. |
| Causal prediction from driving clips | 7.125%             | Use the lead-up to an event to anticipate what could happen next and whether it could make the situation unsafe.                                      |
| Causal question answering            | 7.125%             | Identify the main hazard, describe the ego vehicle’s observed response, and explain how the interaction led to the safety assessment.                 |
| Traffic-rule analysis                | 7.125%             | Identify the rules that apply to the scene and use visible evidence to assess whether the ego vehicle followed them.                                  |
| Real-world safety takeover triage             | 7.125%             | Use camera and bird’s-eye views to decide whether a real-world driving intervention was safety-relevant and explain the decision.                     |

Training used AdamW, a base learning rate of 5 × 10⁻⁷, weight decay of 0.01, Brain Floating Point 16 (BF16) mixed precision, and 32-bit floating point (FP32) gradient reduction and master weights.

## Testing Dataset

**Data Collection Method:** Synthetic

**Labeling Method:** Automated

A vision-language model annotated at-fault collision and offroad events using the recorded rollout evidence.

**Properties:** The test split contains 4,040 simulated rollouts. It pairs front-camera and bird’s-eye images with measurements and English-language event reports. The reports use the labels `confirmed`, `uncertain` and `not_observed` and explain the evidence in English. Training and checkpoint selection excluded this split. The scores below come from the human review and exploratory validation datasets.

## Evaluation Dataset

**Data Collection Method:** Synthetic

**Labeling Method:** Hybrid: Automated, Manually-Labeled

Human reviewers assessed event occurrence in the 758-rollout evaluation. A vision-language model supplied the event labels for the separate 7,381-case validation set.

**Properties:** Both datasets pair images of simulated driving with text and aligned measurements. Reviewers assessed 758 rollouts across 379 scenes, using event labels to identify at-fault collisions and road departures. The exploratory validation set contains 7,381 cases across 867 sessions. Its English-language reports use a fixed vocabulary for event verdicts and free-text summaries that describe what happened to the ego vehicle and nearby road users.

**Benchmark Score:** Halos Safety Reasoner achieved a referral F1 of 77.3% against definite human outcomes and a mean event macro-F1 of 75.43% on exploratory validation.

### Human review of 758 simulated rollouts

We matched each USDZ in [Halos Scenario Transfer 26.12](https://huggingface.co/datasets/nvidia/PhysicalAI-Autonomous-Vehicles-Halos-Scenario-Transfer) release to its reviewed rollouts by archive ID and SHA-256 checksum. Each scene contributed one Alpamayo2-Edge rollout and one Qwen Drive 1.0 rollout. Reviewers assessed the rollouts for at-fault collision and offroad. [Release manifest](https://huggingface.co/datasets/nvidia/PhysicalAI-Autonomous-Vehicles-Halos-Scenario-Transfer/blob/a54f89ee60f8bc2c08177c9957738fff9a5ab3fc/releases/26.12/manifest.csv)

Reviewers identified an at-fault collision or offroad event in **155 rollouts**, marked both events absent in **574**, and recorded an uncertain combined outcome in **29**. Referral counts include all 758 rollouts. Recall, precision, and F1 use the **729 rollouts with a definite human outcome** leaving out the rollouts that had `uncertain` label. A rollout with both events counts once.

| Referral rule | Rollouts referred / 758 | Event rollouts caught / 155 | False referrals / 574 | Recall | Precision | F1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Simulator flags | 252 | 144 | 92 | 92.9% | 61.0% | 73.7% |
| Halos Safety Reasoner | **198** | 133 | **56** | 85.8% | **70.4%** | **77.3%** |
| Simulator or Halos Safety Reasoner | 267 | **145** | 104 | **93.5%** | 58.2% | 71.8% |

Halos Safety Reasoner receives simulator screening cues. It clears a rollout when both event labels are `not_observed` and the report passes validation. All 18 invalid reports triggered referral. Referring a rollout when either the simulator or Halos Safety Reasoner flagged it caught one additional human-confirmed at-fault collision beyond simulator screening alone. It also referred 12 additional event-free rollouts and two with uncertain human outcomes.

**Written summaries.** Of the 758 reviewed rollouts, 740 had valid model reports. For each summary, we compared its stated verdicts for at-fault collision and offroad with two sets of labels. Agreement requires an exact match on both events. A difference on either event counts as one disagreement. The comparison treats `confirmed`, `uncertain`, and `not_observed` as distinct verdicts.

| Labels compared with the written summary | Agreement | Disagreement |
| --- | ---: | ---: |
| Model’s first-pass verdicts | 664 (89.7%) | 76 (10.3%) |
| Human reviewers’ verdicts | 584 (78.9%) | 156 (21.1%) |

This comparison checks the event verdicts stated in the text. Assessing the factual accuracy of the explanation requires reviewing its cited evidence.

### Closed-loop validation

The validation set contains **7,381 closed-loop NuRec simulation runs**. Each case records one execution of the driving simulator. Source sessions that are simulated are drawn from driving logs in San Francisco, Dallas and Munich. The inventory includes routine driving as well as runs selected for signals such as a possible near miss or a road-boundary crossing.

Each case has one recorded driving context. These cover lane changes (2,079), intersections (1,887), interactions with vulnerable road users (1,575), unprotected maneuvers (970), turns (303), motorway driving (127), nudges (57) and other contexts (383). A context identifies the driving situation. The two event labels below describe what happened during that run.

Gemini 3.8 Flash annotated the rollout evidence for each event. The counts are reference labels, with one verdict per event per case.

| Event | Confirmed | Uncertain | Not observed | Macro-F1 |
| --- | ---: | ---: | ---: | ---: |
| At-fault collision | 77 | 119 | 7,185 | 71.05% |
| Offroad | 147 | 219 | 7,015 | 79.81% |

For each event, macro-F1 gives equal weight to the three verdict classes. Averaging the two event scores gives **75.43%**. This measures agreement with the automated labels on these simulated runs.

The [758-rollout human review](#human-review-of-758-simulated-rollouts) separately measures how well the model identifies rollouts that should be referred for review and is in the vicinity of this auto-labeled validation.

## Limitations

- A clip can end while risk is developing.
- Model explanations may not always align with the predicted labels, as evidenced in the [Summary Agreement Table](#human-review-of-758-simulated-rollouts).
- Nominal footprint overlap, map registration error, sparse observations, and small timing offsets can change how a scene appears.
- Inspect the camera evidence and the cited measurements before accepting a conclusion about contact, fault, or a road departure.
- Treat malformed reports as review cases. Inspect the formal labels, narrative and measurements together, especially when they disagree.
- The evaluation covers triage of simulated driving events. On-road safety, vehicle control, and policy certification are outside the evaluated use.

## Inference

**Acceleration Engine:** The Transformers example uses PyTorch with CUDA, FlashAttention 2 and Flash Linear Attention. The desktop tutorial uses vLLM with BF16 inference.

**Test Hardware:** One NVIDIA H100 (80 GB) for the bundled example and one NVIDIA RTX A6000 (48 GB) for the desktop tutorial. [Tested configurations](#software-integration)

## Support

**Security vulnerabilities:** use [NVIDIA’s security reporting page](https://www.nvidia.com/en-us/security/report-vulnerability/). Do not report vulnerabilities in public issues, discussions, or pull requests.

## Ethical Considerations

NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.

Please make sure you have proper rights and permissions for all input image and video content; if image or video includes people, personal health information, or intellectual property, the image or video generated will not blur or maintain proportions of image subjects included.

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).
