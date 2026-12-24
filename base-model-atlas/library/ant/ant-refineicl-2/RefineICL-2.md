---
title: "RefineICL-2 · Thinking / Native"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, refine]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# RefineICL-2 · Thinking / Native

> [!tldr] Thinking是冻结表格模型外的适配系统，不是另一个更大的语言模型
> 同一原生checkpoint，分别测Native和Thinking；后者在特征空间调整、预测空间组合，以额外计算换更好预测。训练、验证和测试标签的边界比“thinking”命名更重要。

## 日期与家族

HF官方组织publish **UTC12/22 07:52:17.603→北京12/22 15:52:17.603**；建仓03:05、README修改10:58不是首发。分类/回归、Native/Thinking都归RefineICL-2同一专项族。它是LingSante-Pulse的companion但**权重独立**，不合并成Pulse1.0尺寸SKU；不将Pulse时间序列/信号模型架构套给它。

![手绘两个适配空间](src/assets/handdrawn-refine.png)

## 输入输出与两个checkpoint

输入带标签训练行和同列同顺序的新行，分类输出概率及classes_顺序，回归输出连续值。文本/时间戳需要事先编码，未见类别当缺失；fitted estimator保留support数据。两原生FP32 safetensors：分类163344602参数、step1214000；回归165359543参数、Stage3 step3000。不能合计为一个约329M网络，也不是多模态聊天模型。

## Thinking实际在做什么

分类构造特征变换视图，用仅训练数据的split学习context adjustment，再以训练中留出行拟合readout；paired config固定native views和calibration folds，seed控制context search。回归在三个feature view上各做两组四成员搜索，重对齐训练行并聚合预测，搜索成本发生在predict；查询行一起发送避免重复搜索。超过20万support行切large-table policy。

Native以`thinking=False`冻结主干，默认各用8个内部estimator。Thinking默认开启，fit需要gradients，但不等于更新原生checkpoint权重；梯度用于系统适配。TabArena和BeyondArena有分别测试的策略、预处理、seed/资源核算，不是一个standalone默认设置就自动等于所有榜单配置。

## 完整结果与参考池效应

TabArena full分类594split：Native1942.1、6/128；Thinking1999.5、2/128。回归222split：2329.6、7/125→2449.4、3/125。Beyond core2k分类1446split1420.3、5/55→1471.6、4/55；回归554split1440.5、6/54→1556.7、4/54。各自本地榜只放一个RefineICL-2 entry，因此不能将两个不同leaderboard的rank直接拼为同时竞争排名。

同594split，技术报告122个reference时2012.69，更新b43f499的127个reference时1999.5；是reference pool不同，不是必然模型退化。seed、列顺序改变后技术报告池Elo2007.24/2006.64/2002.55仍第二，这是有限扰动检查，不是跨所有数据稳定性证明。文末完整8行Native/Thinking表及16结果CSV链接保留。

## 预算、复现和泄漏边界

每split一张 **96 GiB PPU**和2CPU；Beyond分类最多reserve95.5GiB，Native fit4小时，Thinking fit+predict8小时。不能将PPU改写成某GPU或推断笔记本低成本。Lite不是随机挑小样本：Beyond Lite使用core2k每数据集第一个split；TabArena Lite分类38/回归13，Beyond98/44，排名与full/core2k分开。

官方提供固定revision、tensor SHA、测试和examples；这里只归档说明，未安装、加载权重或运行厂商代码。复现需Linux/Python3.12/CUDA12.8兼容环境、固定reference revision、严格独立train/test；测试标签只能给最终metric，不能进入适配/搜索。`fit`的support数据还需按实际隐私要求保管。

## 许可与明显材料不足

runtime、权重、报告和文档采用 **MIT + NO CLAUDE / MITNC-1.0**，是带限制的source-available，不冒称标准MIT无条件开源。TabArena注册层单独MIT，第三方遵各自条款。技术报告PDF仅保留官方链接，**未读到报告正文及完整训练配方**；checkpoint步骤不是完整训练成本。原卡没有官方方法图，本笔记手绘只表达原卡明确结构。

> [!insight] 对训练评测的启发
> 对固定foundation model，“系统thinking”可能改变特征、校准、集成与查询计算；主干不变不能意味着零适配。比较应同时记数据分割、reference pool、search budget及fit/predict耗时，避免把一次调参优势当新预训练能力。

相关：[[LingSante-Pulse-1.0]]、[[Chronos-3]]。

## 一手来源与离线归档

- [官方来源 1](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/resolve/main/README.md) · [card-inclusionAI--LingSante-Pulse-RefineICL-2.md](src/card-inclusionAI--LingSante-Pulse-RefineICL-2.md)
- [官方来源 2](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/resolve/main/benchmarks/results.csv) · [followup-refine-results.csv](src/followup-refine-results.csv)
- [官方来源 3](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/resolve/main/benchmarks/README.md) · [followup-refine-protocol.md](src/followup-refine-protocol.md)


### 官方完整表 1

官方原卡完整表

| Guide | Thinking classification / regression | Native classification / regression | Lite splits (C / R) | Leaderboard splits (C / R) |
|---|---|---|---:|---:|
| [TabArena](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/benchmarks/tabarena/README.md) | `tcs` / `trs` | `tcm` / `trm` | 38 / 13 | full 594 / 222 |
| [BeyondArena](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/benchmarks/beyondarena/README.md) | `bcs` / `brs` | `bcm` / `brm` | 98 / 44 | core2k 1446 / 554 |

### 官方完整表 2

官方原卡完整表

| Benchmark | Task | Splits | Native Elo | Native rank | Thinking Elo | Thinking rank |
|---|---|---:|---:|---:|---:|---:|
| TabArena full | Classification | 594 | 1942.1 | 6/128 | **1999.5** | 2/128 |
| TabArena full | Regression | 222 | 2329.6 | 7/125 | **2449.4** | 3/125 |
| BeyondArena core2k | Classification | 1446 | 1420.3 | 5/55 | **1471.6** | 4/55 |
| BeyondArena core2k | Regression | 554 | 1440.5 | 6/54 | **1556.7** | 4/54 |
| TabArena Lite | Classification | 38 | 2021.6 | 3/128 | **2058.6** | 2/128 |
| TabArena Lite | Regression | 13 | 2446.1 | 9/125 | **2584.5** | 7/125 |
| BeyondArena Lite | Classification | 98 | 1439.6 | 5/55 | **1530.0** | 4/55 |
| BeyondArena Lite | Regression | 44 | 1468.7 | 6/54 | **1543.4** | 5/54 |

### 官方完整表 3

官方原卡完整表

| Mode | Classification | Regression |
|---|---|---|
| Native Model · `thinking=False` | [Classification with accuracy and log loss](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/examples/native_classification.py) | [Regression with RMSE and MAE](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/examples/native_regression.py) |
| Thinking System · default | [Classification](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/examples/classification.py) | [Regression](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/examples/regression.py) |

### 官方完整表 4

官方原卡完整表

| Checkpoint | Parameters | Format | Files |
|---|---:|---|---|
| Classification · step 1,214,000 | 163,344,602 | FP32 safetensors | [Config](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/weights/classification/config.json) · [Weights](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/weights/classification/model.safetensors) |
| Regression · Stage 3 step 3,000 | 165,359,543 | FP32 safetensors | [Config](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/weights/regression/config.json) · [Weights](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/weights/regression/model.safetensors) |

[完整16结果CSV](src/followup-refine-results.csv) · [协议与资源预算原文](src/followup-refine-protocol.md) · [官方技术报告PDF（仅链接）](https://huggingface.co/inclusionAI/LingSante-Pulse-RefineICL-2/blob/main/refineicl-2-technical-report.pdf)

> 📊 相关可视化: [[Topics/13_base_model/Ant_Ling/Variants/261222_RefineICL_2/refine_poster_zh.html|中文Poster]]


## 12/24官方资料修订：原生模式序列化与训练数据留存

当前官方模型卡新增说明：`thinking=False`时，两类estimator默认跨序列化保留已拟合context；重新加载仍使用`model_dir`指定的同一checkpoint。拟合前设`cache_context=False`可减少fitted model存储量，但预测时需重算support。

**已拟合对象包含训练数据，应保持私有。** 不能把保存的classifier/regressor当成可无条件公开的小权重；也不能把默认缓存行为误写成只保存参数、无样本信息。此处是输入数据生命周期与存储/重算的取舍，不是新模型、精度改进或新的发布日。原卡完整归档`src/updates/2026-12-24/model-card.md`。
