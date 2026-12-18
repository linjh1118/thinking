---
title: "EgoHand v2 EA · 单目与双目手部三维重建"
type: model-note
html_tabs: true
tags: [base-model, model-note, agent-training]
created: 2026-12-18
updated: 2026-12-18
status: read
---

# EgoHand v2 EA · 单目与双目手部三维重建

> [!tldr] 我的判断
> v2由两个不同感知路径组成：单目视频利用Cosmos3-Nano时序表征，双目利用标定与共享DINOv3。输出手部几何可用于机器人演示数据，但不等于已训练机器人策略或已公开验证下游收益。

## 到期复核与开放状态
12/17巡检时原卡把12/18标为未来；本轮北京时间12/18已到该日，公开模型页仍明确 **Hugging Face12/18/2026**。HF树现列出mono与stereo两个pt文件；**实际文件仍有访问条款，raw README返回401**。本轮保存公开HTML/树/API信息、派生MD，不接受许可、不下载权重，不把元数据里的文件名当匿名下载成功。日级日期无时区，不虚构具体上线小时。

这是EgoHand专项v2同次双模型族，mono/stereo合一节点，EA许可与v1分别核对。NVIDIA Software and Model Evaluation License，非商业评估；不是公开商业可用Apache模型。

![单目与双目并行重建结构](src/assets/handdrawn-20261218.png)

## 架构与输入坐标
| 项目 | v2-mono | v2-stereo |
|---|---|---|
| 基础 | Cosmos3-Nano，LoRA rank64 | 左右共享DINOv3 ViT |
| 头部 | learned-token decoder+2层refiner | Transformer decoder+两视图2D点头 |
| 时间/裁剪 | 81帧空间与时间attention | 每手256×256透视裁剪 |
| 参数量 | 约10B | 约900M |
| 输入 | 单目RGB视频+3×3内参 | 同步双目+每相机内参、stereo标定 |
| 输出 | SOMA手部姿态/形状，双手camera-frame translation | SOMA三维姿态/mesh |

不能把10B/900M当同一backbone的大小SKU：两者输入几何与网络不同。单目输出米制平移的单位未在原卡明确，故这里只称camera-frame，不补单位。原卡视频输入shape概述为time×height×width，但实际RGB还有通道；没有完整tensor contract或坐标变换代码，不把概述当可直接运行schema。

## 训练材料与内部矛盾
公开约9M野外/MOCAP+5M合成，总约14M图；视频量给100–1000小时级范围。真实第一视角由第三方供应商、RigPlay/DigitalHuman合成可给精确3D关键点/SOMA参数/相机姿态、多相机marker MOCAP约16小时，1360×1360@30和2464×2064@60两格式。没有公布mono/stereo各自配比、优化器/学习率、loss权重、训练步数、全部数据授权与模型复现代码。

测试卡写“1小时≈180000帧@30FPS”，但1×3600×30=**108000**，有明显数量不一致；不猜它实际是两视图计数或1.67小时。单列“100K Images”也不能自动对齐180K。

## 评测分母分开保存
| 模型 | 数据/范围 | 公开计数 | 边界 |
|---|---|---|---|
| mono | HOT3D | 9人、1500clips、227Kframes | UmeTrack/扫描GT |
| mono | H2O | 4人、184clips、114Kframes | 多视图RGB-D/markerless GT |
| mono | ARCTIC | 约.23小时 | 手-物体操作 |
| mono合计 | 3公共集 | 367K图、约3.4h@30 | 不是训练图 |
| stereo | HOT3D Quest3 | 133seq/1288clips、193200对/386400图、约1.79h | 1280×1024 |
| stereo | AssemblyHands | 16seq、180951对/361902图 | 4头戴+8外部相机、640×480 |
| stereo合计 | 2公共集 | 约374K对/748K图、3.46h | 对数和图数不可翻倍两次 |

原卡称以上公共评测未入训，但未给逐集MPJPE/MPVPE、失败率、遮挡切片、延迟、CI或与v1一致协议的比较。**不能声称v2精度提升X%或实时多少FPS**。支持PyTorch/Linux/Ampere不是已验证所有Ampere卡的吞吐。

> [!insight] 下游演示数据的验收
> 手部重建误差、视角/遮挡稳健性与机器人动作对齐要单独验证。数据应保留相机内参/双目标定、时间同步和SOMA版本，不能只有最后mesh。原卡不足之处已显著列出；此次仅资料整理，没有接触用户视频、人体数据或跑模型。

## 完整官方表格（不同协议分别保留）

原卡没有定量精度表，本节不造数。上文数据分母表不是模型性能对照。

## 官方来源与原始材料

- [S1] [官方原文 · extra-ego-card.html](https://huggingface.co/nvidia/EgoHand-v2-EA)；离线原件 `src/extra-ego-card.html`。
- [S2] [官方原文 · extra-ego-tree.json](https://huggingface.co/api/models/nvidia/EgoHand-v2-EA/tree/main)；离线原件 `src/extra-ego-tree.json`。
- [S3] [官方原文 · extra-ego-info.json](https://huggingface.co/api/models/nvidia/EgoHand-v2-EA)；离线原件 `src/extra-ego-info.json`。

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/261218_EgoHand_v2_EA/egohand_v2_poster_zh.html|中文 Poster]]

关联：[[EgoHand-v1]]；v1与v2评测及许可分别核验。
