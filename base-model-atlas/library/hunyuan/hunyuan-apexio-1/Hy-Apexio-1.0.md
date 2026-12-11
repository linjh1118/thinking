---
title: "Hy-Apexio 1.0：事件驱动认知与持续感知行动预测"
type: model-note
release: "2026-12-03"
year: 2026
url: "https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0"
tags: [model-note, base-model, apex]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-04
updated: 2026-12-11
---

> [!important] 2026-12-11 当前状态
> 正式报告HTML现已取得，文末补读方法/训练主要章节；下文旧“报告未取得”描述仅保留为历史。完整附录精读与独立复现仍待补。

# Hy-Apexio 1.0：事件驱动认知与持续感知行动预测

> [!tldr]
> Apexio把始终运行的PerAction与按需认知分开：感知不读目标，行动读缓存目标token，预测读行动；预测误差和任务进度触发Router，再请求Sys1/Sys2。八个checkpoint归一族，尺寸、语言认知骨干和RoboTwin后训练版不各拆一个通用正代。

> [!warning] 证据范围
> 官方README News明确12/3代码与预训练checkpoint开放；HF仓库11/27创建不作首发。已读README、主卡与尺寸/认知变体差异、官方架构图；报告仅PDF链接未读，训练混合比例、完整受控消融和泛化仍缺。没有下载权重或执行机器人。

## 分层后真正减少了什么成本

> [!tldr]
> 缓存32个goal tokens能让重型认知脱离每步控制；它不消除物理执行、路由失败和长程目标错误。

![手绘：三类PerAction模块、事件触发与外部低层控制器](src/assets/handdrawn-method.png)
![官方完整架构与模块关系](src/assets/2-architecture.png)

PerAction为Mixture of Transformers架构，Perception goal-blind、Action goal-conditioned、Prediction action-conditioned，三类专家协作；不能机械等同于推理语言MoE随机选择专家。Sys1按需把子目标编码为32个缓存tokens，Sys2负责复杂计划；常规动作运行时复用，不每步重复大模型推理。Prediction误差与进度进入事件Router，运动仍由独立Execution低层控制器完成。

HY0.5/RYNN语言认知编码与UMT5配置需区分冻结/低学习率设定；HY0.5的总4B/激活2.2B不能和下表PerAction参数简单相加当成一个无条件规模。预训练使用pose100共享embodiment，迁移时slice初始化、全新readout并在LeRobotv3数据后训练；只有专门的RoboTwin14D版本可按对应服务合同直接使用，通用checkpoint不保证未见机器人即插即用。[S1–S3]

## 家族、延迟与训练合同

> [!tldr]
> forward中位数不等于端到端机器人闭环；预测可以重用感知KV，组件时间不能随意相加。

|PerAction|参数|宽度/层/头|视觉骨干|action/完整含预测/预测组件 ms|
|---|---|---|---|---|
|nano|0.47B|768/16/12|DINOv3-B|7.8 /9.7 /2.3|
|s|1.46B|1024/28/16|DINOv3-L|17.5 /20.6 /4.4|
|m|3.26B|1664/28/26|DINOv3-L|28.1 /34.9 /7.4|

RTX5090Dv2、BF16、batch1、三视角、compile、4步action去噪；FFN倍率nano4/s6/m2。15Hz以上是该组件设置中的声明，未计每次Cognition、运动控制和环境回传。完整推理34.9ms而不是只报28.1ms。八款为m-hy05、m-umt5、s-hy05、s-umt5、nano-hy05、nano-umt5、s-rynn1.1、m-hy05-RoboTwin。

## 仿真、真机与系统消融怎样读

> [!tldr]
> RoboTwin的79.4包含Sys2图像处理工作流；小规模真机结果不足以推断所有任务长时间稳定。

RoboTwin50仅Clean训练，C2C与C2R分别测试。Sys2使用gemini-nano-banana2.1在开始时移除干扰物一次；79.4不是仅PerAction权重在原始输入下的结果。应保持原图、图像编辑成本与编辑错误率，比较是否靠改变观测消除了困难。

真机四轮任务成功率95%对HarnessVLA80%，认知输入tokens/min减少74%是相对每5秒轮询，不是全部系统计算/费用减少74%。30分钟持续执行3/3对1/3，样本很小；trigger precision95/recall100与轮询≤57%须看事件定义，不作开放世界保证。双臂83.3%，对π0.5约+16.6点，完整报告协议仍未读。

官方表格完整转存如下；只把已披露条件写进判断，不用报告标题填补缺失实验。

| Tier | MoT Width × Depth (Heads) | Visual Encoder | Cognition-Sys1 (Cached Outside Loop) | PerAction Params | Action (4-step) | Full Loop (+1-step Pred.) | Checkpoint |
|:---:|:---:|---|---|:---:|:---:|:---:|---|
| **`nano`** | `768 × 16` (12) | DINOv3 ViT-B/16 | `HY-Embodied-0.5` (4B total, 2.2B active) | **0.47B** | **7.8 ms** | **9.7 ms** | [`tencent/Hy-Embodied-Apexio-1.0-nano-hy05`](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-nano-hy05) |
| **`s`** | `1024 × 28` (16) | DINOv3 ViT-L/16 | `HY-Embodied-0.5` (4B total, 2.2B active) | **1.46B** | **17.5 ms** | **20.6 ms** | [`tencent/Hy-Embodied-Apexio-1.0-s-hy05`](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-s-hy05) |
| **`m`** | `1664 × 28` (26) | DINOv3 ViT-L/16 | `HY-Embodied-0.5` (4B total, 2.2B active) | **3.26B** | **28.1 ms** | **34.9 ms** | [`tencent/Hy-Embodied-Apexio-1.0-m-hy05`](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-m-hy05) |
| **`s`** *(RynnBrain Sys1)* | `1024 × 28` (16) | DINOv3 ViT-L/16 | `RynnBrain1.1-2B` | **1.46B** | **17.5 ms** | **20.6 ms** | [`tencent/Hy-Embodied-Apexio-1.0-s-rynn1.1`](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-s-rynn1.1) |
| **`nano`** *(text-only ref.)* | `768 × 16` (12) | DINOv3 ViT-B/16 | `UMT5-small-trim32k` (35M, frozen) | **0.47B** | **7.8 ms** | **9.7 ms** | [`tencent/Hy-Embodied-Apexio-1.0-nano-umt5`](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-nano-umt5) |
| **`s`** *(text-only ref.)* | `1024 × 28` (16) | DINOv3 ViT-L/16 | `UMT5-small-trim32k` (35M, trained) | **1.46B** | **17.5 ms** | **20.6 ms** | [`tencent/Hy-Embodied-Apexio-1.0-s-umt5`](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-s-umt5) |
| **`m`** *(text-only ref.)* | `1664 × 28` (26) | DINOv3 ViT-L/16 | `UMT5-small-trim32k` (35M, frozen) | **3.26B** | **28.1 ms** | **34.9 ms** | [`tencent/Hy-Embodied-Apexio-1.0-m-umt5`](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-m-umt5) |

| Benchmark / Robot | Tier & Sys1 | Action Space | Checkpoint |
|---|---|---|---|
| **RoboTwin 2.0** (50 tasks) | `m` + `HY-Embodied-0.5` | 14-D joint space | [`tencent/Hy-Embodied-Apexio-1.0-m-hy05-RoboTwin`](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-m-hy05-RoboTwin) |

| Say | The Agent Follows |
|---|---|
| *"Deploy it on my robot"* | [Deploy on a robot](https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0/blob/main/docs/agent/deploy.md) |
| *"Post-train it on my robot's data"* | [Post-train](https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0/blob/main/docs/agent/post_train.md) |
| *"Reproduce the RoboTwin numbers"* | [RoboTwin eval](https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0/blob/main/docs/agent/robotwin_eval.md) |
| *"It runs on the robot, but badly"* | [Troubleshoot](https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0/blob/main/docs/agent/troubleshoot.md) |
| *"Use my own policy"*, *"use another LLM"*, *"add a door sensor"*, *"plug it into LIBERO"* | [Extend](https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0/blob/main/docs/agent/extend.md) |
| *"Check the install"*, *"look at this recording"*, *"change the model"* | [Develop](https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0/blob/main/docs/agent/develop.md) |

## 许可、研究启发与来源

> [!tldr]
> “代码可读”不等于依赖模型全都可无条件商用。下一步应固定认知预算与外部模型再消融路由。

自有代码Apache2；HY0.5派生条款、腾讯社区许可地域范围以及DINOv3许可分别适用，EU/UK/Korea不在该社区协议地理授权范围内。DINOv3 gated依赖须正常授权，本文没有绕过；可选RAEv2可视化为CCBY-NC，不默认启用。

对Agent Training有价值的是将高频执行与低频认知分离，训练触发器同时评估误报成本、漏报恢复和执行进度。固定Sys2与视觉编辑器，比较周期触发/事件触发/全量认知，再测多seed任务成功率与总tokens、wallclock和失败恢复。缓存目标长期过时与预测误差漂移应专门测。

来源：[S1官方README](https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0)、[S2 m-HY0.5卡](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-m-hy05)、[S3 RoboTwin卡](https://huggingface.co/tencent/Hy-Embodied-Apexio-1.0-m-hy05-RoboTwin)、[S4报告PDF，仅链接](https://github.com/Tencent-Hunyuan/Hy-Embodied-Apexio-1.0/blob/main/docs/Hy-Embodied-Apexio-1.0.pdf)。八卡原文均在src，原图与阅读清单见manifest。

## 相关研究与可视化

> [!insight]
> 固定模型版本、输入合同、外围工具、采样预算和最终状态验证，才能比较训练是否带来收益。以下只整理第一手材料，没有下载权重、执行远程模型代码或独立复测。

关联：[[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/LemonDecider-Preview|LemonDecider Preview]] · [[Topics/13_base_model/Google_Gemini/Variants/261204_MedGemma_2/MedGemma-2|MedGemma 2]]。比较的是证据边界与工作流，不把不同任务的分数直接相减。

> 📊 相关可视化: [[Topics/13_base_model/Tencent_Hunyuan/Variants/261203_Apexio_1_0/hy_apexio_poster_zh.html|中文 Poster]]


## 2026-12-11 报告HTML与训练主要章节补读

[arXiv2612.13810v1](https://arxiv.org/html/2612.13810v1)已取得并补读方法、数据训练及主要评测设置，取代“只有PDF入口”的现状；12/3原始模型发布日不变。完整附录消融与跨tier诊断尚未逐项复核，未运行机器人。

PerAction从零训练，17源2,934,783episodes，40448原始小时→34531去idle→30585有效小时。有效人类/机器人/仿真69.1%/21.2%/9.7%，按小时平方根采样后44.0%/35.7%/20.3%，不能把有效时长占比当batch配方。100维state/action语义slots、15Hz/1秒chunk、active mask；每源29条DataDoctor规则、局部有效片段筛选，不是简单丢掉整条有暂停的演示。

阶段1 BF16/ZeRO2、AdamW、1epoch、峰LR2.8e−4/5%warmup；action loss1、intent/visual/state .5、progress .1，subgoal0。正式真机器人pretrain全30.6kh，RoboTwin及受控Sys1实验用10k kept robot-hour；不同规模数据实验不能合成一个统一训练量。阶段2提高intent/vis至1.5、subgoal .05，RoboTwin20ksteps峰1.4e−4；AgiBotG2用1183条/6.95h微调6epochs峰1e−4。

茶室系统比较三调度×20trials，共用GPT6Astra low Sys2，但baseline executor为π0.5，Apexio为其自身policy；调用/token率较直接反映调度，成功率还混入执行器差异。95%成功及−74%Sys2输入token率不能独立归因于event trigger。30分钟连续实验每方法n3；真机器人6技能×40日夜扰动，每模型240trials。RoboTwin79.4/clean-to-random71.3包含Sys2高层指导，不能和无指导checkpoint裸policy混排。
