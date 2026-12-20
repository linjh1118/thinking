---
title: "Alpamayo2 Edge Robotics：室内指令与越野点目标的不同导航合同"
type: model-note
release: "2026-12-01"
year: 2026
url: "https://huggingface.co/nvidia/Alpamayo2-Edge-Robotics"
tags: [model-note, base-model, robot]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-04
updated: 2026-12-20
---

# Alpamayo2 Edge Robotics：室内指令与越野点目标的不同导航合同

> [!tldr]
> 这是独立训练的机器人导航专项，不能直接沿用Alpamayo2 Edge驾驶的六相机/64路点结论。两种embodiment共享约2.6B模型，但室内按指令导航、越野按短前视point goal和里程计导航，均输出8×3位姿。

> [!warning] 日期、许可与证据
> 官方卡Release Date为12/01/2026，HF创建时间不作替代。已读完整卡、README接口/评测/G1仿真段落；报告与许可PDF只链接未抓取。权重NVIDIA非商业条款、代码Apache2分别适用。没有下载权重、运动机器人或执行远程代码。

## 感知与动作专家如何连接

> [!tldr]
> 10步flow-matching输出的是路点，不是已经安全执行的电机命令；外部运动控制器必须另行验证。

![手绘：室内和越野合同不同，G1仅物理仿真](src/assets/handdrawn-method.png)

Cosmos3Edge骨干2.44B（LM1.95B+vision.41B+projector.08B），再加约.2B动作expert，总约2.64B，营销简称2.6B。最多当前+7历史帧，uint8RGB、保持纵横比，当前官方卡明确所有卡内评测均使用单前摄并推荐单前摄输入；此前训练四视角说法已被当前卡删除。导航每帧≤256视觉token，历史>4帧时旧帧更少；总处理prompt8192。不再以已删除的训练四视角陈述推断当前模型训练相机数或多相机能力。

Action从高斯噪声10步flow matching得到float32[8,3]，列为forward、left、yaw，左转为正，不是xyz三维坐标。VQA走语言骨干、不用actionexpert，greedy且默认128new tokens包含不显示的思考。VQA图像160–192visualtokens合同与导航不同；多图容易混淆，不能当安全检查器。

## 两种历史和目标怎样取样

> [!tldr]
> offroad目标是路径前方一点，不是最终目的地；近点使预测更慢、远点更快，不能任意改其尺度。

|合同|室内indoor|越野offroad|
|---|---|---|
|目标|自然语言指令|短前视point goal|
|图像历史|移动.25m或转15°保留帧|每行驶.25m保留，非按秒；120保留帧/中断重置|
|输入帧|最多8，按官方历史索引|同样最多8，frame_indices遵守保留帧编号|
|里程计|不需要pose history|必须，过去3.5s共8位姿、.5s间隔|
|输出8位姿|每离散导航步一个|未来.5,1.0…4.0秒|
|闭环评测|七个公开split|没有闭环评测|

offroad point goal是16个保留帧之后（不足则末帧）的位置，转换当前bodyframe。odometry时间须覆盖当前时刻以插值；数据间隙>1秒的早期pose丢弃。predict不检查采样常量正确性，调用方须负责。future_poses若比较记录真值，要求未来4秒连续里程计；不能把未来真值带入实时输入。[S2]

## 训练、七个完整split与G1小样例

> [!tldr]
> 公开结果只支持该仓库改动后的室内协议与物理仿真，不是官方VLN-CE原协议成绩，也不支持越野真机SOTA。

训练称数十万室内episode、数百offroad recording、超百万VQA，但不是精确样本账本。包含Matterport/HM3D/InteriorGS/VLNVerse/HabitatGS、TartanDrive1/2、GOOSE、Aria/Objaverse等；数据权利分别适用。

|完整split|episodes|SR %|
|---|---:|---:|
|R2R|1839|73.08|
|RxR English|3669|76.48|
|HM3D-OVON seen|3000|64.77|
|HM3D-OVON unseen|3000|63.27|
|VLNVerse fine|825|84.73|
|VLNVerse coarse|835|64.91|
|INSIGHT|1097|56.79|

官方评测文档明确声明：本仓库成绩不是官方VLN-CE benchmark成绩。相机由224²/90°/1.25m加depth改为720²/120°/.88m纯RGB；步上限500改R2R200/RxR300；Habitat0.1.7改0.2.4；RxR仅English且改用R2R的身体与15°动作。六次预测测地距离不变（1mm内）后按失败提前结束，距离信息不给policy；99/3669个RxR goal不可达仍计失败（SR上界97.3%），NE排除无穷项。每次预测8waypoints却只执行前4个离散动作再重规划，小于.05m/.05rad视为无动作并STOP。

benchmark离散agent、成功在3米内的VLNCE指标计算，与g1 SONIC/MuJoCo物理仿真控制器不同。g1默认运动学，只有--physics才是MuJoCo物理；平地与navmesh约束、5ms物理步/20ms tracker、pelvis<.45m或倾斜>60°为跌倒失败，不能当真实楼梯步态测试。G1全3945episodes CollisionFree11.94→40.08%，PhysicalReach66.89→66.51%反而略降，blocked67.40→20.20%。100episode快测CollisionFree13→42%、Reach68→69%、blocked64→27%；100子集不是独立完整复验。小样例微调不作最终人形成绩。

官方卡完整表如下，保留不同指标，不把碰撞率和到达率混合成新总分：

| Embodiment | For | Goal | Waypoints | Pose history |
| --- | --- | --- | --- | --- |
| `indoor` | A robot that follows an instruction in words: a route to walk or an object to find | A natural-language instruction | Eight poses, one step apart (0.25 m or 15°) | Not used |
| `offroad` | A ground vehicle that drives off-road along a path | A point a short way ahead on the path, written as text | Eight poses, 0.5 s apart | Required |

| Benchmark | Split | Episodes | Success rate (%) |
| --- | --- | --- | --- |
| R2R-CE | val_unseen | 1,839 | 73.08 |
| RxR-CE | val_unseen, English instructions | 3,669 | 76.48 |
| HM3D-OVON | val_seen | 3,000 | 64.77 |
| HM3D-OVON | val_unseen | 3,000 | 63.27 |
| VLNVerse | val_unseen, fine-grained instructions | 825 | 84.73 |
| VLNVerse | val_unseen, coarse-grained instructions | 835 | 64.91 |
| INSIGHT-Bench | All episodes | 1,097 | 56.79 |

## 运行边界、研究判断与来源

> [!tldr]
> Hopper/H10080GB是已测环境；不能因为名字Edge就承诺任意端侧实时运行。

Python3.12、torch2.8/vision.23、Transformers5.17，FA2.8.3或SDPA；CPU FP32会慢。应独立测不同历史抽样、视角变化、里程计误差与控制器，按固定路径goal尺度和碰撞统计报告训练前后变化。VQA不能可靠区分多图、短回答也可能错误；下游要有独立碰撞和运动安全约束。

来源：[S1官方模型卡](https://huggingface.co/nvidia/Alpamayo2-Edge-Robotics)、[S2官方代码与README](https://github.com/NVlabs/alpamayo2-edge-robotics)、[S3评测合同](https://github.com/NVlabs/alpamayo2-edge-robotics/blob/main/evaluation/VLN-CE/README.md)。本轮没有复测，仅阅读与归档。

## 相关研究与可视化

> [!insight]
> 固定模型版本、输入合同、外围工具、采样预算和最终状态验证，才能比较训练是否带来收益。以下只整理第一手材料，没有下载权重、执行远程模型代码或独立复测。

关联：[[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/LemonDecider-Preview|LemonDecider Preview]] · [[Topics/13_base_model/Google_Gemini/Variants/261204_MedGemma_2/MedGemma-2|MedGemma 2]]。比较的是证据边界与工作流，不把不同任务的分数直接相减。

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/261201_Alpamayo2_Edge_Robotics/alpamayo2_robotics_poster_zh.html|中文 Poster]]


## 12/20输入合同更正

当前官方卡的所有已报告结果采用单前摄，部署建议也为单前摄。旧卡“训练最多四视角”文字已删除；这次只更正证据范围，不将文档编辑当作新训练或新权重发布，12/1首发保持。原七split、动作专家与G1仿真边界不变。[官方卡](https://huggingface.co/nvidia/Alpamayo2-Edge-Robotics)。
