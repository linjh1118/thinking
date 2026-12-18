---
tags:
- video
- reward-model
- video-quality
---

# DenseReward

**Improving Video Generation with Learned Dense Rewards**

[Code](https://gitlab-master.nvidia.com/hongchix/densereward) · [Preference Dataset](https://huggingface.co/datasets/hongchix/DenseReward)

DenseReward scores short windows and spatial crops for visual quality, motion quality, and text alignment. This repository contains the standalone DenseReward checkpoint.

## Download

```bash
hf download hongchix/DenseReward --local-dir checkpoints/DenseReward
```

Use `checkpoints/DenseReward/dense_reward_step881` as the model directory with the [DenseReward scoring scripts](https://gitlab-master.nvidia.com/hongchix/densereward).

[Third-party notices](THIRD_PARTY_NOTICES.md)
