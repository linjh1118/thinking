---
title: "FoundationFlow"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, foundation]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# FoundationFlow

> [!tldr] 运动是主输出，刚体结构是提示而不是硬约束
> 用冻结DINOv3特征加循环粗到细解码，直接估计每像素光流和逆深度变化。只用合成图像训练，在跨域场景流数据上做zero-shot；它是感知模型，不是通用LLM或机器人控制策略。

## 披露与工件日期

论文v1记录 **2026-12-01**；此为官方论文日级记录，不把提交小时冒称公开小时。原卡声称GitHub/HF12/21，HF组织实际public publish为UTC12/22 18:13:16.450→北京12/23 02:13:16.450。三者分别是论文披露、卡内工件日期与可观测HF公开事件；不能用建仓11/12覆盖首发，原卡工件日与activity不一致仍待核。主节点沿论文日级12/1，标明依据与公开时刻缺口。

![手绘场景流](src/assets/handdrawn-foundation.png)

## 方法为何不同

输入两帧RGB、两帧深度和相同相机内参。输出是像素位移du/dv与逆深度变化，再通过反投影得到米制3D运动。深度可以来自传感器、立体或单目估计，但精度受这些输入影响，不能说只靠RGB直接获得准确米制运动。

冻结DINOv3 ViT-L/16，DPT-style context金字塔和DINO+浅CNN matching金字塔取stride16/8/4/2。ConvGRU在各尺度4/5/5/6次更新，共20次；相关体窗口与深度一致性残差帮助更新。与每像素SE(3)求解不同，直接回归允许人、手、布料和关节运动不服从同一刚体。

每次迭代拟合主导相机刚体运动，用鲁棒残差和权重作额外特征，网络可以不跟随；不是把整张图强制成刚体。推理时无需训练的camera-motion fusion按光流和第一帧深度估相机运动，静态点向相机预测靠拢，动态点降低融合权重，缓解逐帧深度噪声漂移。

![官方模型架构](src/assets/official-architecture.png)

## 数据与监督

训练仅合成：FlyingThings3D68096对、Monkaa17232、Driving8768、VirtualKITTI221210、Sintel1041，另FFSD机器人1651816与人物423495。抽样权重不同，不能将pairs加总当独立场景数。FFSD机器人含Franka39110、轮式人形1388268、AgiBot224438；分别80/135/50 episodes。人物600 episodes、598角色/600房间。训练范围与真实测试分开。

20次迭代全监督，后层权重更高（gamma .8）；光流和逆深度使用分开的范数、缩放系数，避免深度误差主导时压制光流梯度。训练表、完整主结果、消融、运行开销和附录数据表均在文末保留。

## 主结果、反例与协议

同深度输入的zero-shot主行：KITTI SF5.51%、Spring13.71%；ADT3D EPE5.77mm、DynamicReplica1.48mm、Panoptic24.36mm、DROID3.26mm，低更好。但**MS-RAFT-3D Spring的Panoptic23.92更低**，它的Spring12.94也更低且用该benchmark训练，不能用“六项全部第一”消除条件差异。主结果与DA3/ZeroMSF深度变体不可混拼。

六数据集有不同指标，SF outlier和毫米EPE不能直接平均。KITTI使用训练pairs157–199，Spring37训练场景中的9个，并非官方test server成绩。ADT/DynamicReplica/Panoptic/DROID场景流GT由已有几何运动推导，置信低区域mask；Panoptic为稀疏跟踪点。DA3在Aria数据训练过的ADT行明确标训练关联，不能再称完全无训练接触。

官方称比MS-RAFT-3D快1.7倍，需结合硬件/分辨率/迭代设置，不推断所有分辨率。长程轨迹、动态物体检测和相机轨迹视频是定性案例，不在这些片段上报benchmark。

## 限制与许可

运动模糊、反射、水面波纹和错误深度会把静态区域误当运动。逐对场景流不等于已解决长时点跟踪；不同深度源改变米制误差。权重含未改DINOv3，需同时遵守DINOv3和NVIDIA非商业研究条款；本轮不接受下载gate、不取权重。

> [!insight] 真实感知反馈比几何硬约束更适合复杂交互
> 对Agent环境建模，可借鉴冻结表征、残差反馈和训练外融合的职责分离。但将感知模型接入策略后是否更好，需要固定控制器、动作预算和碰撞/完成指标，论文中的场景流误差本身不能证明任务成功提升。

## 资料缺口

官方HTML报告和13个数据/实验表已保存，原图离线化；未独立复测，HF公开事件与原卡12/21日期不一致、首公告精确公开时间仍待核。相关：[[WeaveRL]]、[[SceneFields]]。

## 一手来源与离线归档

- [官方来源 1](https://nvidia-isaac.github.io/FoundationFlow/) · [followup-foundation-project.html](src/followup-foundation-project.html)
- [官方来源 2](https://arxiv.org/html/2612.02196v1) · [followup-foundation-report.html](src/followup-foundation-report.html)
- [官方来源 3](https://arxiv.org/abs/2612.02196) · [followup-2612.02196-abs.html](src/followup-2612.02196-abs.html)
- [官方来源 4](https://huggingface.co/nvidia/FoundationFlow/resolve/main/README.md) · [card-nvidia--FoundationFlow.md](src/card-nvidia--FoundationFlow.md)


### 官方完整表 1

Table 1: Training and evaluation data. † marks the benchmarks where scene flow GT is derived from the given GT. “Weight” is the relative draw weight. FFSD-Robotics totals its three robots (Franka 39,110, wheeled humanoid 1,388,268, and AgiBot 224,438 pairs, with weights 2, 2, and 1).

| Dataset | Domain | Pairs | Weight |
| --- | --- | --- | --- |
| Training (all rendered) | Training (all rendered) | Training (all rendered) | Training (all rendered) |
| FlyingThings3D [34] | objects | 68,096 | 2 |
| Monkaa [34] | animation | 17,232 | 1 |
| Driving [34] | driving | 8,768 | 1 |
| Virtual KITTI 2 [6] | driving | 21,210 | 1 |
| Sintel [4] | animation | 1,041 | 1 |
| FFSD-Robotics | manipulation | 1,651,816 | 5 |
| FFSD-Human | people | 423,495 | 2 |
| Evaluation only (OOD) | Evaluation only (OOD) | Evaluation only (OOD) | Evaluation only (OOD) |
| KITTI 2015 [36] | driving / real | 43 | – |
| Spring [35] | animation / sim | 90 | – |
| ADT-Flow† [41] | egocentric / real | 536 | – |
| Dynamic Replica† [20] | indoor dynamic / sim | 600 | – |
| Panoptic† [19, 24] | human motion / real | 1,590 | – |
| DROID-Flow† [22] | robotics / real | 355 | – |

### 官方完整表 2

Table 2: Scene flow on six benchmarks. The main result of FoundationFlow is the last row, which shows the zero-shot performance that uses the same depth as the baselines. We compare it against with different groups of baselines: 1) optical flow + depth lifting, 2) 3D scene flow with checkpoints trained/finetuned on different benchmarks, 3) monocular scene flow, and 4) dynamic 4D reconstruction. The DA3-depth row is marked ⋄on ADT-Flow because DA3 is trained on Aria Digital Twin [41]. Notation. ⋄ method trained on the train split of this benchmark § method trained on the evaluation data best second best

|  | KITTI [36] | KITTI [36] | KITTI [36] | Spring [35] | Spring [35] | Spring [35] | ADT-Flow [41] | ADT-Flow [41] | ADT-Flow [41] | Dynamic Replica [20] | Dynamic Replica [20] | Dynamic Replica [20] | Panoptic [19, 24] | Panoptic [19, 24] | Panoptic [19, 24] | DROID-Flow [22] | DROID-Flow [22] | DROID-Flow [22] |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  | Driving | Driving | Driving | Animation | Animation | Animation | Egocentric | Egocentric | Egocentric | Indoor dynamic | Indoor dynamic | Indoor dynamic | Human motion | Human motion | Human motion | Robotics | Robotics | Robotics |
| Method | D2↓ | Fl↓ | SF↓ | D2↓ | Fl↓ | SF↓ | EPE2D↓ | EPE3D↓ | <1px (%)↑ | EPE2D↓ | EPE3D↓ | <1px (%)↑ | EPE2D↓ | EPE3D↓ | <1px (%)↑ | EPE2D↓ | EPE3D↓ | <1px (%)↑ |
| Zero motion | 54.44 | 93.84 | 94.08 | 15.91 | 60.35 | 63.11 | 18.889 | 176.96 | 7.17 | 10.099 | 29.55 | 21.67 | 6.884 | 47.73 | 18.01 | 22.976 | 15.51 | 0.00 |
| Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting | Optical flow + depth lifting |
| SEA-RAFT [60] + depth | 18.52 | 19.22 | 25.43 | 11.81 | 8.85 | 17.36 | 1.609 | 23.47 | 59.66 | 0.604 | 3.81 | 90.31 | 1.556 | 46.42 | 63.60 | 4.419 | 11.84 | 26.99 |
| WAFT [59] + depth | 19.90 | 15.27 | 25.15 | 11.89 | 10.60 | 19.13 | 2.208 | 31.54 | 71.25 | 0.563 | 3.44 | 90.37 | 1.310 | 40.68 | 68.65 | 2.901 | 7.22 | 37.92 |
| UFM [75] + depth | 16.38 | 21.23 | 23.66 | 11.48 | 6.96 | 15.98 | 0.987 | 16.61 | 74.91 | 0.722 | 4.42 | 83.77 | 1.387 | 44.06 | 64.71 | 2.422 | 7.70 | 37.19 |
| Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow | Scene flow |
| RAFT-3D [54] (Things) | 11.12 | 20.04 | 21.20 | 10.29 | 10.49 | 16.50 | 1.922 | 15.16 | 60.14 | 0.905 | 6.60 | 77.01 | 1.793 | 25.86 | 55.53 | 3.237 | 3.79 | 30.05 |
| RAFT-3D (KITTI) | 3.67§ | 3.84§ | 4.93§ | 11.36 | 15.76 | 20.94 | 2.815 | 24.97 | 67.81 | 4.288 | 18.43 | 50.91 | 3.248 | 34.90 | 37.38 | 9.763 | 8.40 | 20.31 |
| CamLiRAFT [30] (Things) | 7.73 | 20.70 | 22.53 | 29.32 | 47.05 | 53.42 | 2.861 | 37.95 | 58.82 | 1.185 | 5.62 | 83.43 | 1.689 | 25.74 | 62.56 | 5.890 | 5.18 | 35.96 |
| CamLiRAFT (KITTI) | 5.09§ | 4.21§ | 7.83§ | 28.22 | 60.53 | 62.81 | 4.318 | 42.13 | 51.12 | 3.992 | 13.99 | 60.02 | 2.976 | 30.05 | 51.44 | 11.579 | 7.83 | 20.51 |
| MS-RAFT-3D [50] (Things) | 9.73 | 13.47 | 14.59 | 10.06 | 8.34 | 14.52 | 1.565 | 10.52 | 74.77 | 0.586 | 4.26 | 93.78 | 1.282 | 25.21 | 70.11 | 4.331 | 5.85 | 31.76 |
| MS-RAFT-3D (KITTI) | 3.75§ | 3.80§ | 4.92§ | 10.96 | 10.44 | 16.66 | 3.700 | 40.30 | 68.15 | 1.225 | 13.81 | 87.23 | 1.697 | 31.02 | 66.25 | 3.669 | 4.73 | 36.04 |
| MS-RAFT-3D (Spring) | 10.07 | 14.55 | 15.75 | 9.86§ | 6.39§ | 12.94§ | 1.409 | 11.05 | 75.92 | 0.600 | 3.64 | 94.12 | 1.238 | 23.92 | 70.52 | 3.913 | 3.75 | 34.39 |
| Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow | Monocular scene flow |
| ZeroMSF [28] | 17.50 | 61.15 | 62.31 | 14.72§ | 53.96§ | 56.96§ | 5.921 | 72.15 | 28.02 | 3.825⋄ | 21.71⋄ | 43.28⋄ | 3.813 | 37.21 | 33.75 | 8.204 | 10.79 | 8.83 |
| FoundationFlow (ZeroMSF depth) | 7.60 | 11.32 | 14.24 | 12.91 | 8.36 | 16.20 | 1.135 | 11.75 | 70.84 | 0.424 | 27.47 | 93.70 | 1.244 | 48.56 | 70.36 | 2.661 | 14.70 | 39.46 |
| FoundationFlow (DA3 depth) | 4.57 | 12.03 | 13.63 | 12.53 | 8.00 | 15.44 | 0.976⋄ | 9.05⋄ | 76.90⋄ | 0.410 | 19.49 | 93.88 | 1.179 | 31.57 | 71.44 | 2.619 | 17.72 | 38.51 |
| Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction | Dynamic 4D reconstruction |
| Any4D [21] | 14.54 | 69.49 | 70.64 | 11.68 | 93.24 | 93.49 | 3.198 | 31.11 | 24.47 | 5.299⋄ | 17.28⋄ | 30.26⋄ | 4.484 | 35.81 | 13.66 | 15.458 | 12.22 | 1.64 |
| FoundationFlow (zero-shot) | 3.87 | 4.23 | 5.51 | 9.97 | 7.28 | 13.71 | 0.760 | 5.77 | 83.54 | 0.347 | 1.48 | 95.27 | 1.148 | 24.36 | 71.75 | 2.611 | 3.26 | 42.04 |

### 官方完整表 3

Table 3: Data ablation. Training FoundationFlow from scratch with and without FFSD.

|  | KITTI | Spring | ADT-Flow (px) | ADT-Flow (px) | Dyn. Replica (mm) | Dyn. Replica (mm) | Panoptic | DROID |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Training mix | SF | SF-1px | rigid | human | dyn. | static | EPE2D | EPE2D |
| Public sources only (5) | 6.37 | 14.57 | 1.102 | 5.07 | 1.76 | 0.91 | 1.230 | 4.279 |
| + FFSD (Robotics and Human) | 6.43 | 14.06 | 0.879 | 4.57 | 2.44 | 0.55 | 1.287 | 3.129 |

### 官方完整表 4

Table 4: Architecture ablation. Every row is trained from scratch with the same 100k-step schedule, so every benchmark here is zero-shot. The first two rows share backbone and decoder.

|  | KITTI | Spring | ADT-Flow (px) | ADT-Flow (px) | Dyn. Replica (mm) | Dyn. Replica (mm) | Panoptic | DROID |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Model | SF | SF-1px | rigid | human | dyn. | static | EPE2D | EPE2D |
| FoundationFlow architectural ablations | FoundationFlow architectural ablations | FoundationFlow architectural ablations | FoundationFlow architectural ablations | FoundationFlow architectural ablations | FoundationFlow architectural ablations | FoundationFlow architectural ablations | FoundationFlow architectural ablations | FoundationFlow architectural ablations |
| Direct regression | 9.68 | 14.96 | 1.080 | 4.80 | 2.55 | 1.41 | 1.228 | 3.167 |
| + rigid prior (FoundationFlow) | 6.43 | 14.06 | 0.879 | 4.57 | 2.44 | 0.55 | 1.287 | 3.129 |
| Dense SE(3) field | Dense SE(3) field | Dense SE(3) field | Dense SE(3) field | Dense SE(3) field | Dense SE(3) field | Dense SE(3) field | Dense SE(3) field | Dense SE(3) field |
| MS-RAFT-3D | 7.96 | 13.88 | 1.531 | 4.99 | 5.44 | 0.37 | 1.546 | 3.066 |

### 官方完整表 5

Table 5: Camera-motion fusion on the final checkpoint, without and with the fusion, for three input depths. KITTI and Spring use SF outliers (%) and others benchmarks use EPE3D (mm).

|  |  | KITTI | Spring | ADT-Flow | Dyn. Replica | Panoptic | DROID |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Depth | Fusion | SF | SF-1px | EPE3D (mm) | EPE3D (mm) | EPE3D (mm) | EPE3D (mm) |
| Shared (Tab. 2) | – | 5.80 | 14.59 | 6.21 | 1.47 | 25.1 | 3.32 |
|  | ✓ | 5.51 | 13.71 | 5.77 | 1.48 | 24.4 | 3.26 |
| ZeroMSF | – | 16.53 | 27.00 | 57.75 | 51.98 | 82.4 | 17.44 |
|  | ✓ | 14.24 | 16.20 | 11.75 | 27.47 | 48.6 | 14.70 |
| DA3 | – | 13.81 | 20.91 | 15.11⋄ | 26.02 | 40.0 | 21.21 |
|  | ✓ | 13.63 | 15.44 | 9.05⋄ | 19.49 | 31.6 | 17.72 |

### 官方完整表 6

Table S1: Feature pyramids. DINOv3 layer (of 24, counted from 0) and channels at each level. Every context level outputs 256 channels for 𝐡0 and 768 for 𝐜.

| Stride | 16 | 8 | 4 | 2 |
| --- | --- | --- | --- | --- |
| Context pyramid | Context pyramid | Context pyramid | Context pyramid | Context pyramid |
| DINOv3 layer | 23 | 17 | 11 | 4 |
| Matching pyramid | Matching pyramid | Matching pyramid | Matching pyramid | Matching pyramid |
| DINOv3 layer | 17 | 17 | 11 | 11 |
| DINOv3 channels | 128 | 80 | 32 | 8 |
| CNN channels | 32 | 48 | 64 | 56 |
| Total channels | 160 | 128 | 96 | 64 |

### 官方完整表 7

Table S2: Correlation kernel speed. Time in ms for all 20 lookups of one decoder pass (4,5,5,6 iterations) on an RTX 6000 Ada. “RAFT” is the released RAFT kernel. “Training” is a batch of eight crops.

| Setting | Pass | RAFT | Ours | Speed-up |
| --- | --- | --- | --- | --- |
| KITTI, 1248×304 | fwd | 80.1 | 3.2 | 25.2× |
| Spring, 1920×1088 | fwd | 254.5 | 17.2 | 14.8× |
| Training, 8×768×352 | fwd | 260.5 | 17.3 | 15.1× |
|  | fwd + bwd | 1010.1 | 77.2 | 13.1× |
| Random matches, | fwd | 105.2 | 28.7 | 3.7× |
| 1248×304 | fwd + bwd | 344.1 | 61.8 | 5.6× |

### 官方完整表 8

Table S3: Camera-motion fusion on KITTI (frames 157–199, final model, shared depth). D2 outliers of the network’s estimate, the camera estimate alone, and the fusion, with the share of pixels whose weight κ is near 1 or near 0. Background and cars come from KITTI’s object masks.

|  | D2 outliers (%) | D2 outliers (%) | D2 outliers (%) | Share of pixels | Share of pixels |
| --- | --- | --- | --- | --- | --- |
| Region | Network | Camera | Fused | κ>0.9 | κ<0.1 |
| Background | 3.77 | 5.31 | 3.52 | 79% | 3% |
| Cars | 5.78 | 60.27 | 5.67 | 6% | 85% |

### 官方完整表 9

Table S4: FFSD statistics. Held-out episodes are used only for validation during training. Galbot and AgiBot episodes each use their own room, so held-out episodes are also in unseen rooms.

|  | FFSD-Robotics | FFSD-Robotics | FFSD-Robotics | FFSD-Human |
| --- | --- | --- | --- | --- |
|  | Franka | Galbot | AgiBot | FFSD-Human |
| Scenes | RoboLab tables | Holodeck rooms | Holodeck rooms | SAGE-10K, IDEAL, MolmoSpaces |
| Cameras | table (fixed), wrist | head, two wrists, external | head, two wrists | static, follow, egocentric |
| Frame rate | 15 Hz | 10 or 20 Hz | 10 or 20 Hz | 30 Hz |
| Pair gap | 1 frame | 0.1, 0.25, 0.5 s | 0.1, 0.25, 0.5 s | 1 frame |
| Training episodes | 80 (10 tasks) | 135 (9 tasks) | 50 (10 tasks) | 600 |
| Held-out episodes | 20 (same tasks) | 15 (3 unseen tasks) | 6 (2 unseen tasks) | 30 (unseen rooms, characters) |
| Training pairs | 39,110 | 1,388,268 | 224,438 | 423,495 |

### 官方完整表 10

Table S5: FFSD and other synthetic datasets with dense motion labels. Size is the number of frames in each dataset’s training split. “Derived” scene flow is not released but can be computed from depth and flow or 3D tracks. “Body cam.” means cameras on the moving person or robot.

| Dataset | Content | Size | Depth | Flow | Scene flow | Characters | Robots | Body cam. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FlyingThings3D [34] | rigid objects | 21.8K frames | ✓ | ✓ | ✓ | – | – | – |
| Virtual KITTI 2 [6] | cars | 21.3K frames | ✓ | ✓ | ✓ | – | – | – |
| Sintel [4] | characters | 1.1K frames | ✓ | ✓ | derived | ✓ | – | – |
| Spring [35] | characters | 5K frames | ✓ | ✓ | ✓ | ✓ | – | – |
| Kubric MOVi-F [15] | rigid objects | ∼234K frames | ✓ | ✓ | – | – | – | – |
| PointOdyssey [76] | people, animals | 166K frames | ✓ | tracks | derived | ✓ | – | ✓ |
| Dynamic Replica [20] | people, animals | 145K frames | ✓ | ✓ | derived | ✓ | – | – |
| FFSD (ours) | robots, objects, people | 1.09M frames | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

### 官方完整表 11

Table S6: Evaluation benchmarks. No benchmark is used in training. Metrics are averaged over scored pixels, except † per pair and then per sequence, and ‡ per video.

| Benchmark | Data | Pairs | Gaps | Input depth | Scored pixels | Main metric |
| --- | --- | --- | --- | --- | --- | --- |
| KITTI 2015 | real, driving | 43 | 1 frame | FoundationStereo | all with ground truth | SF |
| Spring | rendered film | 90 | 1 frame | FoundationStereo | all with ground truth | SF |
| ADT-Flow | real, egocentric | 536 | 33, 100, 200 ms | rendered | static scene, rigid objects | EPE2D |
| Dynamic Replica | rendered, indoor | 600 | 1, 3, 6 frames | rendered | people and animals | EPE3D† |
| Panoptic Studio | real, static camera | 1,590 | 1, 3, 6 frames | MegaSaM, scaled | visible 3D tracks | EPE2D‡ |
| DROID-Flow | real, robot | 355 | 1, 3, 6 frames | FoundationStereo | moving robot | EPE2D |

### 官方完整表 12

Table S7: KITTI under the two camera matrices (outlier rates in %, frames 157–199, frozen FoundationStereo depth). D1 is shared by all methods (2.83%) and omitted. ΔSF is green where the rectified matrix improves SF and red where it worsens it. §marks checkpoints fine-tuned on KITTI.

|  | K02 (raw sensor) | K02 (raw sensor) | K02 (raw sensor) | P02rect (rectified) | P02rect (rectified) | P02rect (rectified) |  |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Method | D2 | Fl | SF | D2 | Fl | SF | ΔSF |
| RAFT-3D [54] (Things) | 11.68 | 19.80 | 21.23 | 11.12 | 20.04 | 21.20 | −0.03 |
| RAFT-3D (KITTI)§ | 3.70 | 3.83 | 4.93 | 3.67 | 3.84 | 4.93 | 0.00 |
| CamLiRAFT [30] (Things) | 7.94 | 17.99 | 20.29 | 7.73 | 20.70 | 22.53 | +2.24 |
| CamLiRAFT (KITTI)§ | 10.97 | 18.54 | 21.00 | 5.09 | 4.21 | 7.83 | −13.17 |
| MS-RAFT-3D [50] (Things) | 9.49 | 12.72 | 13.85 | 9.73 | 13.47 | 14.59 | +0.74 |
| MS-RAFT-3D (KITTI)§ | 3.78 | 3.76 | 4.93 | 3.75 | 3.80 | 4.92 | −0.01 |
| MS-RAFT-3D (Spring) | 9.52 | 13.04 | 14.16 | 10.07 | 14.55 | 15.75 | +1.59 |
| FoundationFlow (ZeroMSF depth) | 7.35 | 10.62 | 13.75 | 7.60 | 11.32 | 14.24 | +0.49 |
| FoundationFlow (DA3 depth) | 4.99 | 12.23 | 14.14 | 4.57 | 12.03 | 13.63 | −0.51 |
| FoundationFlow (zero-shot) | 3.88 | 4.27 | 5.55 | 3.87 | 4.23 | 5.51 | −0.04 |

### 官方完整表 13

Table S8: Input variants of the external baselines. “(rule)” marks the one resize rule that ZeroMSF and Any4D use on every benchmark. Bold marks the values reported in Tab. 2. Each column is the benchmark’s main metric, and lower is better. “Cropped” is the benchmark’s prepared input (KITTI without its top 80 rows). “Full frame” runs on the whole image and removes those rows afterwards. Spring numbers are on our validation scenes, not the official test set. Cropped and full-frame variants apply only to KITTI, and resolution sweeps were run on KITTI and Spring. A dash means not applicable or not run (Appendix D).

|  | KITTI | Spring | ADT-Flow | Dyn. Replica | Panoptic | DROID-Flow |
| --- | --- | --- | --- | --- | --- | --- |
| Variant | SF (%) | SF-1px (%) | EPE2D (px) | EPE3D (mm) | EPE2D (px) | EPE2D (px) |
| ZeroMSF | ZeroMSF | ZeroMSF | ZeroMSF | ZeroMSF | ZeroMSF | ZeroMSF |
| demo resize 512×384 (rule) | 62.31 | 56.96 | 5.921 | 21.71 | 3.813 | 8.204 |
| demo resize 512×384, cropped | 70.35 | – | – | – | – | – |
| aspect, long side 512 | 73.52 | 53.12 | 8.205 | 21.64 | 4.347 | – |
| aspect, long side 768 | 88.91 | 88.25 | – | – | – | – |
| aspect, long side 1024 | 97.42 | 99.87 | – | – | – | – |
| aspect, native resolution | 97.01 | 99.99 | – | – | – | – |
| Any4D | Any4D | Any4D | Any4D | Any4D | Any4D | Any4D |
| long side 518 (rule), images | 70.64 | 93.49 | 3.924 | 17.28 | 4.908 | 15.458 |
| long side 518, + rays | 74.88 | 96.89 | 3.198 | 19.45 | 4.772 | 15.570 |
| long side 518, + rays + depth | – | 98.27 | 14.883 | 20.17 | 4.484 | 17.577 |
| long side 770, images | 71.33 | 95.58 | – | – | – | – |
| long side 1022, images | 78.89 | 95.32 | – | – | – | – |
| native resolution, images | 83.20 | 98.99 | – | – | – | – |
| WAFT + depth | WAFT + depth | WAFT + depth | WAFT + depth | WAFT + depth | WAFT + depth | WAFT + depth |
| full frame | 25.15 | – | – | – | – | – |
| cropped | 26.18 | – | – | – | – | – |
| SEA-RAFT + depth | SEA-RAFT + depth | SEA-RAFT + depth | SEA-RAFT + depth | SEA-RAFT + depth | SEA-RAFT + depth | SEA-RAFT + depth |
| native resolution | 25.43 | 18.14 | 1.628 | 3.81 | 1.556 | 7.455 |
| half resolution | 34.41 | 17.36 | 1.609 | 7.21 | 1.952 | 4.419 |
| native resolution, cropped | 25.76 | – | – | – | – | – |
| half resolution, cropped | 34.51 | – | – | – | – | – |
| UFM + depth | UFM + depth | UFM + depth | UFM + depth | UFM + depth | UFM + depth | UFM + depth |
| UFM-Refine | 23.98 | 19.58 | 1.071 | 9.01 | 1.387 | 2.680 |
| UFM-Refine-980 | 24.42 | 15.98 | 0.987 | 4.42 | 1.684 | 2.422 |
| UFM-Refine, cropped | 23.66 | – | – | – | – | – |
| UFM-Refine-980, cropped | 23.94 | – | – | – | – | – |
| CamLiRAFT (Things) | CamLiRAFT (Things) | CamLiRAFT (Things) | CamLiRAFT (Things) | CamLiRAFT (Things) | CamLiRAFT (Things) | CamLiRAFT (Things) |
| median depth 15 m | 22.78 | 53.42 | 2.861 | 5.62 | 1.689 | 5.890 |
| metric depth | 22.53 | 73.44 | 7.121 | 10.67 | 1.985 | 17.128 |
| CamLiRAFT (KITTI) | CamLiRAFT (KITTI) | CamLiRAFT (KITTI) | CamLiRAFT (KITTI) | CamLiRAFT (KITTI) | CamLiRAFT (KITTI) | CamLiRAFT (KITTI) |
| median depth 15 m | 7.85 | 62.81 | 4.318 | 13.99 | 2.976 | 11.579 |
| metric depth | 7.83 | 80.15 | 6.098 | 15.66 | 3.491 | 18.898 |

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/261201_FoundationFlow/foundation_poster_zh.html|中文Poster]]
