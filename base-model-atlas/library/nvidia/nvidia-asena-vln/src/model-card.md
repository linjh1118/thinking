---
license: other
license_name: nvidia-oneway-noncommercial
license_link: LICENSE
base_model: Qwen/Qwen3-VL-4B-Instruct
library_name: transformers
pipeline_tag: image-text-to-text
tags:
  - vision-language-navigation
  - embodied-ai
  - robotics
---

# ASENA-VLN-4B

ASENA-VLN-4B is a vision-language navigation model fine-tuned from
[Qwen3-VL-4B-Instruct](https://huggingface.co/Qwen/Qwen3-VL-4B-Instruct). It reads a navigation
instruction and the egocentric RGB frames of the episode so far. It predicts the route ahead as
metric waypoints in the agent's body frame, and whether the route ends there.

Part of [ASENA: Self-evolving Agents for Embodied Navigation](https://research.nvidia.com/labs/gear/asena/)
([arXiv](https://arxiv.org/abs/2609.39207)). The inference code is the `asena_vln/` folder of the
ASENA code release.

This model is intended for noncommercial research. The [model card](MODEL_CARD.md) describes the training data, the 100-episode R2R evaluation, overlap between training and validation scenes, and limitations for physical deployment.

## License

**GOVERNING DOWNLOAD TERMS:** Use of the fine-tuned model is governed by the [NVIDIA License](https://developer.download.nvidia.com/licenses/NVIDIA-OneWay-Noncommercial-License-22Mar2022.pdf?t=eyJscyI6ImdzZW8iLCJsc2QiOiJ). Use of the base model Qwen/Qwen3-VL-4B-Instruct is governed by [Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0).

The package includes the [NVIDIA license PDF](licenses/NVIDIA-OneWay-Noncommercial-License-22Mar2022.pdf), the [Apache license text](licenses/APACHE-2.0.txt) and the [base-model notices](THIRD_PARTY_BASE_MODEL_NOTICES.txt).

## Installation

```bash
# habitat-sim is only needed for the R2R episode in Habitat
conda create -n asena-vln -c conda-forge -c aihabitat python=3.9 habitat-sim=0.2.4 withbullet headless
conda activate asena-vln
pip install torch==2.6.0 torchvision==0.21.0 --index-url https://download.pytorch.org/whl/cu124
pip install -r asena_vln/requirements.txt
```

## Usage

Run from the root of the ASENA repository.

```python
from PIL import Image
from asena_vln import ASENAVLN, waypoints_to_actions

model = ASENAVLN.from_pretrained("nvidia/asenavln-4b")

frames = [Image.open(p) for p in frame_paths]   # every frame of the episode so far, start first
pred = model.predict(frames, "Exit the bedroom and turn left. Walk past the couch and stop near the rug.")

pred.waypoints   # (K, 3): x forward (m), y left (m), theta left turn (rad), cumulative from now
pred.stop        # True if the route ends inside the predicted window
waypoints_to_actions(pred.waypoints, pred.stop)  # up to 4 actions: FORWARD 0.25 m, LEFT/RIGHT 15 deg; [] = STOP
```

Pass the whole history: the model picks the frames it reads from it. The camera it was trained
with is a 720x720 front view with a 120-degree field of view, 0.88 m above the floor.

### One R2R episode in Habitat

With the [VLN-CE](https://github.com/jacobkrantz/VLN-CE#data) R2R episodes and the Matterport3D
scenes under `data/`:

```bash
python -m asena_vln.run_r2r_episode \
    --model nvidia/asenavln-4b \
    --episodes data/R2R_VLNCE_v1-3_preprocessed/val_unseen/val_unseen.json.gz \
    --scenes data/scene_datasets \
    --episode-id 1 --video episode_1.mp4
```

The model is queried, up to four actions run, and the loop repeats until the model stops.

### On a folder of frames

```bash
python -m asena_vln.predict_frames --model nvidia/asenavln-4b --frames path/to/frames \
    --instruction "Go through the door on the left and stop at the stairs."
```

## Inputs and outputs

The checkpoint loads with `Qwen3VLForConditionalGeneration` and `AutoProcessor`. It adds 1343 tokens
after the base vocabulary; `config.asena_base_id` is the id of the first one.

The prompt gives the instruction first, as `{"goal":"<instruction>","quality":5}`, then up to eight
frames of the episode: the current one and seven spread evenly over the earlier ones, with more
visual tokens for later frames. `asena_vln/prompt.py` builds it.

The response is one token sequence with two blocks:

```
<pixel-goal head> <traj_future_start> x1 y1 θ1 ... xK yK θK [<stop>] <traj_future_end>
```

- The pixel-goal head: the goal pixel in the current view and the heading there; or, with no goal
  in view, a short run of actions; or `<pg_stop>` on arrival.
- The trajectory: up to eight cumulative (x, y, θ) poses in the current body frame, one token per
  coordinate, and `<stop>` if the route ends inside the window.

`asena_vln/tokens.py` decodes both blocks. Generation is greedy with up to 48 new tokens.

## Citation

```bibtex
@article{cheng2026asena,
  title   = {{ASENA}: Self-evolving Agents for Embodied Navigation},
  author  = {An-Chieh Cheng and Isabella Liu and Edmund Bu and Johan Bjorck and
             Hongxu Yin and Zhengyi Luo and Jan Kautz and Linxi {``Jim''} Fan and
             Yuke Zhu and Sifei Liu},
  year    = {2026},
  journal = {arXiv preprint arXiv:2609.39207},
  url     = {https://arxiv.org/abs/2609.39207}
}
```
