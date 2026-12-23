---
title: "SceneFields：共享感知与持久三维地图，而非动作策略"
type: model-note
release: "未核实；2026-12仅归档月"
year: 2026
url: "https://research.nvidia.com/labs/lpr/scenefields/"
tags: [model-note, base-model, nvidia, specialist]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-16
updated: 2026-12-16
---

# SceneFields：共享感知与持久三维地图，而非动作策略

> [!tldr]
> 单对立体图像产出深度、物体与机器人分割，跨帧记忆留给TSDF地图；同一地图同时提供抓取表面和碰撞距离。这让两个规划器共享几何事实，而不是让12M模型直接生成机械臂动作。

> [!warning] 首发日待核
> 本轮取得研究页、原卡、代码README；11/30 GitHub创建与12/12检查点提交都不足确认首次公开日期。2026-12只是本轮归档月，首次公开日和月份都未确认，确日30天表不造日期。项目报告只有PDF，保留链接但未读正文，质量基准与完整训练配方不足。

## 一次前向的三个任务

> [!tldr]
> 时间记忆在地图，单帧网络不是视频时序模型。

![手绘：感知→融合地图→外部抓取及碰撞规划](src/assets/handdrawn-scene-20261216.png)

11.957133M共享CNN/Transformer及convGRU立体细化，CenterNet物体head和9类机器人head，另有RGB adapter ROI segmentation。convGRU在当前立体匹配细化中迭代，不据此宣称保存跨视频帧隐藏记忆。

输入是已同步、已校正的左右RGB及匹配标定，原卡运行形态1280×720、float[0,1]；可选机器人prior为B,H/2,W/2。输出视差以pixel为单位；换成米深度须相机内参及baseline。物体最多24个+机器人ROI，物体mask56²、机器人256²；中心峰top-K、无IoU NMS。无检测结果不代表场景可安全通过。

## 融合与规划的边界

> [!tldr]
> TSDF表面分辨率与ESDF距离场分辨率独立；规划结果还依赖标定、位姿和地图更新。

多相机、跨时间把实例几何融合到稀疏TSDF，持久化对象。细表面点云供外部GraspGen-X，ESDF供cuRoboV2Fast碰撞规划。两者是独立下游系统，不能把其抓取/避障能力算为网络自身的行为输出。

位姿误差、左右不同步、遮挡和移动物体都会造成旧地图错误；共享地图减少重复计算，也共享了感知失败。评测应检查更新延迟、清除陈旧几何、机器人自体遮罩和碰撞margin，不仅看单帧深度。

## 数据与训练：规模不替代质量指标

> [!tldr]
> 多任务数据混有合成和真实伪标签；公开卡没有披露可用于独立核算的完整质量榜单。

原卡列约1.76M NVIDIA ImageNet2、425k stereo pairs、125k robot/object detection-segmentation样本，任务数据有重叠，不能相加当互异样本数。九种机器人，训练标2026-11。测试列272合成检测样本、128立体样本；开发集14,274、validation336、21来源/9机器人，立体23,198对，adapter使用931中的128。各项是各自任务/分割，不能合并成统一测试分母。

Benchmark卡字段为Undisclosed。原报告PDF未读，不能凭速度页面补出深度误差、mask IoU、抓取成功率或受控的真实场景泛化结论。

## 三种测速不能互换

> [!tldr]
> 4.12ms网络中位数、9.73ms真实全链平均、3.6×映射比较分别有独立设置。

| 项目 | 条件 | 官方值与限制 |
|---|---|---|
| 联合感知网络 | RTX5090、848×480 | median4.12ms，不是发布卡1280×720全链 |
| depth→ESDF | TSDF5mm /ESDF30mm | 0.35ms，另一配置 |
| 对比nvblox | TSDF与ESDF都5mm | 3.6×仅匹配网格的映射对比 |
| 真实机器人全链 | RTX6000Ada、672×376 stereo100Hz、TSDF5mm/ESDF20mm | mean9.73ms |

页面7.7+1.7ms是更新模型前的分段近似，不强行凑成9.73。7物体82秒的视频演示只是一个示例，不作独立基准或成功率。没有本机运行，所有数字标为官方报告。

## 对具身系统的判断与待核

> [!insight]
> 值得迁移的是把“可共享的环境状态”与多个决策头分开，让抓取和碰撞在同一时刻的几何上工作。真实收益须把感知误差和地图时效传到规划失败分析，不能只优化网络FPS。

当前首次公开日、完整训练配方、数值质量基准/消融和跨硬件复现实验未取得；源码可读不代表模型已跑通。外部规划器、传感器标定和地图维护的工程代价也不应消失在12M参数的宣传口径中。

## 官方来源与关联

> [!tldr]
> 下列为一手材料；本地src保留原件与来源映射，报告PDF只链接，不下载正文。

- [candidate-nvidia--scenefields-card.md](https://huggingface.co/nvidia/scenefields/raw/main/README.md)
- [candidate-nvidia--scenefields-metadata.json](https://huggingface.co/api/models/nvidia/scenefields)
- [candidate-nvidia--scenefields-commits.json](https://huggingface.co/api/models/nvidia/scenefields/commits/main)
- [new-scene-project.html](https://research.nvidia.com/labs/lpr/scenefields/)
- [new-scene-readme.md](https://raw.githubusercontent.com/NVlabs/scenefields/main/README.md)
- [official-publish-evidence.json](https://huggingface.co/organizations/nvidia/activity/all)

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SceneFields/scenefields_poster_zh.html|中文 Poster]]


- [官方报告 · PDF仅链接](https://research.nvidia.com/labs/lpr/scenefields/paper.pdf)


## 12/23官方资料修订

当前卡补入SceneFields官方论文https://arxiv.org/abs/2612.23382与源码https://github.com/nvlabs/scenefields。本轮仅校核链接/卡，未亲读新报告方法，保留后续精读缺口；pipeline metadata变化不是新模型。

[本轮原卡](src/updates/2026-12-23/model-card.md) · [官方模型页](https://huggingface.co/nvidia/scenefields)。旧材料保留作历史，不将lastModified当新首发。
