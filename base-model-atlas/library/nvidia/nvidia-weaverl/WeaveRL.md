---
title: "WeaveRL"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, weave]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# WeaveRL

> [!tldr] 让策略学习目标，让感知驱动几何控制器处理碰撞
> WeaveRL把GPU批量Surfel重建放进强化学习训练闭环，从而让训练、蒸馏与部署都面对传感器重建的几何。它并不把重建器和几何fabric一起训练成一个大网络。

## 历史补入与日期边界

论文v1 **2026-09-16**、v2 **11/3**；模型卡说GitHub/HF工件11/9，本轮公开清单新发现此仓不代表12月新模型。首节点沿官方论文v1日级，提交时刻不冒称首次公开小时。其9/14以来遗漏本轮补入，权重最初公开时间未从活动流完整回溯确认。

![手绘感知控制闭环](src/assets/handdrawn-weave.png)

## 要解决的具体问题

几何fabric能把目标末端位姿转成避碰运动，但以往依赖手工放置的盒/球等静态几何。复杂柜体、遮挡和新障碍逼策略同时学稀疏奖励目标与避碰，容易失败。WeaveRL从深度图在线构建surfel：位置、法向、半径组成局部表面，批量计算最近表面的距离/方向，送给非训练的几何控制器。

策略输出目标末端位置/方向和夹爪命令，fabric合成目标吸引与障碍排斥，产生关节命令。训练只优化策略，重建和fabric不训练。几何避碰是可反应控制结构，不等于形式化保证永不碰撞。

![官方完整流水线](src/assets/official-pipelinev4.png)

## 教师、学生与真实部署

先用特权教师RL和Automatic Domain Randomization，成功达到条件后逐渐扩大物体/箱柜/杂物参数，再以DAgger蒸馏到stereo RGB学生。目标物和机器人必须mask后再融合，否则会把自己或要抓的物体当障碍。模拟用GTmask；真实物体用Florence-2+SAM2，机器人用前向运动学碰撞球投影。这个辅助感知依赖应进入部署账本。

Franka加Robotiq夹爪、类似DROID设置。四模拟任务是桌面抓取、杂乱桌面抓取、放箱和放架。发布12个checkpoint：surfel四任务各teacher/student共8，加primitive两抓取任务各teacher/student共4；不是12种新模型或12项真实成功率。

## 并行重建的速度质量代价

单L40、每环境500帧、80×60 RGB-D；比较batched surfeI与逐环境循环nvblox。1024环境，较1cm nvblox快12.1倍，较5cm快3.3倍；显存10.6GB对15.7GB/0.75GB。这个倍率是地图融合，不是整次RL训练、策略推理或所有图像分辨率的加速。

3cm阈值静态重建accuracy/completion：surfel99.8%/85.4%；nvblox1cm99.4%/93.3%；5cm66.7%/66.9%。更高准确率伴随不及1cm基线的完整性，不能概括所有几何指标无损更好。

![官方并行重建曲线](src/assets/official-scaling_experiment.png)

## 操作结果与局限

未见障碍的collision-free completion35%→61%，是任务与障碍设置下的结果，不是机器人全任务完成率。真实部署四任务、样本分母较小；文末保留完整表，区分attempt与成功计数、模拟训练复现实验与实机。

静态相机可持续遮挡未建图区域，这是作者明确限制；动态头/腕相机是后续方向。真实mask失败、地图遗漏和材质深度误差都会影响避碰。张量实现可微不等于本文已把重建到上游视觉端到端优化，后者也列为未来工作。

> [!insight] 对Agent Training的启发
> 将可验证几何/规则交给稳定控制层，可以改变策略要学的任务复杂度。对应到工具Agent，可比较执行器约束和策略学习的分工；但必须让训练与部署看到同类观测误差，否则仿真中依赖完美结构的收益可能消失。

## 来源与不足

论文HTML、项目页、原卡、4张完整实验表和原图保存；NVIDIA OneWay Noncommercial许可PDF仅链接，本轮未下载或执行策略。完整工件首公开时刻未核、无独立实机复现，不写成12月新首发。相关：[[FoundationFlow]]、[[SceneFields]]。

## 一手来源与离线归档

- [官方来源 1](https://weave-rl.github.io/) · [followup-weave-project.html](src/followup-weave-project.html)
- [官方来源 2](https://arxiv.org/html/2609.18685v2) · [followup-weave-report.html](src/followup-weave-report.html)
- [官方来源 3](https://arxiv.org/abs/2609.18685) · [followup-2609.18685-abs.html](src/followup-2609.18685-abs.html)
- [官方来源 4](https://huggingface.co/nvidia/WeaveRL-Checkpoints/resolve/main/README.md) · [card-nvidia--WeaveRL-Checkpoints.md](src/card-nvidia--WeaveRL-Checkpoints.md)


### 官方完整表 1

TABLE I: Static reconstruction performance on the Isaac Lab Arena tabletop dataset. Metrics are reported as fractions at a 3​cm threshold (higher is better).

| Method | Accuracy | Completion |
| --- | --- | --- |
| nvblox (5 cm) | 66.7 % | 66.9 % |
| nvblox (1 cm) | 99.4 % | 93.3 % |
| Surfel (Ours) | 99.8 % | 85.4 % |

### 官方完整表 2

Fig. 4: Evaluation environments. Four simulated manipulation scenes used to evaluate policies on progressively geometrically constrained tasks that require obstacle avoidance. We also replicate these scenes/tasks in the real world.

|  |  |
| --- | --- |
| Pick from Tabletop | Pick from Cluttered Tabletop |
|  |  |
| Place in Box | Place in Shelf |

### 官方完整表 3

TABLE II: Teacher training success across 5 seeds. Each cell reports the number of seeds reaching ADR>0 / ADR=50 as “n/m” (out of 5). Our method is the only one to reach ADR=50 on all tasks (i.e. to successfully learn the behaviors).

| Task | Primitive (no-GT) | Primitive (GT) | Pointcloud | Surfel (Ours) |
| --- | --- | --- | --- | --- |
| Pick from Tabletop | 2/2 | 2/2 | 3/2 | 2/1 |
| Pick from Cluttered Tabletop | 2/2 | 2/2 | 4/3 | 1/1 |
| Place in Box | 0/0 | 0/0 | 0/0 | 3/2 |
| Place in Shelf | 1/0 | 1/0 | 0/0 | 2/2 |

### 官方完整表 4

TABLE III: Real-robot success rates for surfel fabric policies (10 trials per task).

| Task | Success rate |
| --- | --- |
| Pick from Tabletop | 70 % |
| Pick from Cluttered Tabletop | 60 % |
| Place in Box | 30 % |
| Place in Shelf | 100 % |

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/260916_WeaveRL/weave_poster_zh.html|中文Poster]]
