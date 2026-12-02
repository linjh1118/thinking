---
title: "CellGemma"
type: model-note
html_tabs: true
created: 2026-12-02
updated: 2026-12-02
tags: [base-model, specialist]
---

# CellGemma

> [!tldr] 核心判断
> CellGemma 把细胞扰动预测拆为“共享语言模型预测带方向的残差基因排序”与“数据集专属解码器还原连续表达”。它学习的是相对于全局均值响应的剩余变化，不是一个可自由聊天或直接给出临床结论的模型。

> [!warning] 首发日与证据
> 官方博客页面显示 Dec 1，但结构化 datePublished 为 **2026-12-01T17:00:00Z**，换算北京时间为 **2026-12-02 01:00**。Atlas 按 12 月 2 日记。HF 更早创建时间不作为首发日。本轮读官方博客、模型卡及模型页；未运行模型、未复测，未下载 PDF。

## 两阶段预测与家族

> [!tldr] 本节要点
> 这是 Gemma 的生物建模支线，独立于对话主干。

这是 Gemma 的生物建模支线，独立于对话主干。模型以 Gemma 4 E4B 为底座：dense 网络、42 层、16K 上下文、512 token 局部滑窗与全局注意力，采用 pRoPE。总计约 8B（含嵌入），effective 约 4.5B；每层嵌入 PLE 是稀疏查表，**不是 MoE 专家路由**。词表约 282K，包含约 20K 人类蛋白编码基因。

![共享语言模型与专属表达解码器](src/assets/handdrawn-overview.png)

原始表达先按细胞条件聚合为 pseudobulk，过滤蛋白编码基因、库大小归一化及 log1p，并使用大写 HGNC 符号。输入由固定前言、扰动描述、Source 排序、Mean Global prediction 排序和 Target 提示组成。Source 与均值预测各取最多 1000 个正值基因。药物可用名称/SMILES 与有单位浓度描述，遗传扰动用基因及知识图谱句子；这些格式不能任意当成自然聊天。

语言模型生成 `+GENE` / `-GENE` 的有序列表，表示相对于全局均值响应的残差方向。连续基线为 `max(0, control + mean_delta_global)`，因此不是所有变化都由 LM 直接预测。Decoder 再结合基因排名、出现次数、任务类型的 8 类 one-hot 与对照表达，输出连续表达/LFC。

## 数据集专属 Decoder 与输入格式

> [!tldr] 本节要点
> 公开 Decoder 对应 Tahoe、L1000、EmeraldBay、SciPlex、Nadig/Replogle、VCC、Norman、Parse、Dong、TISCH 等数据域。

公开 Decoder 对应 Tahoe、L1000、EmeraldBay、SciPlex、Nadig/Replogle、VCC、Norman、Parse、Dong、TISCH 等数据域。排序在过滤到目标基因集合后仍须保留；不能把不同测序、归一化或物种的表达值直接输入同一 Decoder。新 assay 通常需要匹配或重训解码器，共享 LM 不意味着连续表达头跨域通用。

官方生成合同用 Gemma 4 的 user/model turn 标记，不加额外 BOS、system 或 thinking 格式；示例 temperature 0.7、max_new_tokens 8192。模型不是 instruction-tuned chat assistant。把自然语言解释或“自信度”附到预测后面，不是官方输出合同。

## 训练信号与结果解释

> [!tldr] 本节要点
> 预训练使用 CellxGene、HCA、scBaseCount 等未扰动数据，覆盖 24 个物种，并加入 WikiCrow 基因功能；扰动阶段覆盖 10 个公开数据集和 32 个泛化划分。

预训练使用 CellxGene、HCA、scBaseCount 等未扰动数据，覆盖 24 个物种，并加入 WikiCrow 基因功能；扰动阶段覆盖 10 个公开数据集和 32 个泛化划分。博客称利用 564M 细胞状态。样本量、预训练覆盖和评测划分分别计量，不能把 32 个 split 叫作 32 项临床验证。

![官方CellGemma形象图](src/assets/cellgemma-blog.webp)

主表用 Pearson Δ 比较条件表达变化，下面完整保留 32 行及误差。不同数据域与划分不是同一任务：Norman both-seen 的 0.74 对照 0.53，不能代表 all-unseen；L1000 cell-line+drug OOD 的提升较小，不能概括成所有任务提升 50%。博客“近 50% 更多 biological signal”是其统计比较口径，不是准确率提高 50 个百分点。

博客介绍甲状腺肿瘤细胞系的 CAR-T 敏感性验证，这是实验室概念验证，不是临床有效性、通用药物组合建议或患者治疗依据。本笔记只讨论预测与评价，不把演示扩写成可执行实验处方。

## 局限与对研究的启发

> [!tldr] 本节要点
> 本节保留研究判断及限制，建议实验尚未执行，不把计划写成结果。

> [!insight] 把易迁移的排序监督与需要校准的数值头分开
> 生物响应常同时有共享方向与 assay 特有尺度。这里的分解提示 Agent 训练也可以区分“提出有序候选/变化方向”和“在具体环境内校准数值”；两个阶段都要单独验收。

部署评价应按细胞系、扰动类型和数据域分组，并报告与全局均值及更简单基线的差异；保持预处理、Decoder、随机种子与任务定义一致。相关性改善不能证明因果机制正确、单细胞异质性被保留或安全有效。本次没有新训练或独立实验。Apache 2.0 模型定位研究用途，明确不用于临床决策。

关联阅读：[[CodonFM-Family]] 同样需要分开表征质量与具体生物任务；[[UBTree-Family]] 则提醒共享模块与部署适配不能混成同一收益。

## 官方来源与完整结果

> [!tldr] 本节要点
> 本节给出第一手来源与本地归档/Poster入口；原材料与本人分析分开保存。

- [官方发布博客](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/)、[官方模型卡](https://huggingface.co/google/cellgemma-e4b)、[模型页](https://gemma.ai/models/cellgemma/model-card/)。
- [[cellgemma_poster_zh.html|中文 Poster]]；以下表格原样摘自本轮已读官方模型卡，未删弱项，未独立复测。


## 完整官方模型卡表格

> [!tldr] 本节要点
> 保留本轮官方原始表格的全部行与列；指标、分组和误差口径分别阅读，未独立复测。

| **Property** | **Value** |
| --- | :---: |
| Base Architecture | Gemma 4 E4B (Dense) |
| Total Parameters | 8B with embeddings |
| Effective Parameters | 4.5B |
| Layers | 42 |
| Sliding Window | 512 tokens |
| Context Length | 16K tokens |
| Vocabulary Size | 282K |
| Supported Modalities | Text |
| Output | Ranked residual DEGs (+GENE / -GENE) |



| **Dataset** | **Split** | **CellGemma** | **Mean Shift Baseline** |
| --- | :---: | :---: | :---: |
| Tahoe | Unseen Pert./Cell | 0.76 ± 0.01 | 0.56 ± 0.02 |
| Tahoe | Unseen Perturbation | 0.56 ± 0.02 | 0.26 ± 0.02 |
| Tahoe | Unseen Mechanism | 0.56 ± 0.01 | 0.30 ± 0.02 |
| Tahoe | Unseen Cell Line | 0.73 ± 0.01 | 0.59 ± 0.02 |
| EmeraldBay | Unseen Pert./Cell | 0.48 ± 0.02 | 0.30 ± 0.02 |
| EmeraldBay | Unseen Perturbation | 0.25 ± 0.01 | 0.05 ± 0.01 |
| EmeraldBay | Unseen Mechanism | 0.34 ± 0.02 | 0.08 ± 0.01 |
| EmeraldBay | Unseen Cell Line | 0.43 ± 0.02 | 0.25 ± 0.02 |
| SciPlex | Unseen Pert./Cell | 0.23 ± 0.02 | 0.09 ± 0.02 |
| SciPlex | Unseen Perturbation | 0.28 ± 0.02 | 0.10 ± 0.01 |
| SciPlex | Unseen Mechanism | 0.24 ± 0.04 | 0.11 ± 0.03 |
| L1000 | Unseen Pert./Cell | 0.38 ± 0.01 | 0.28 ± 0.01 |
| L1000 | Unseen Perturbation | 0.34 ± 0.01 | 0.18 ± 0.01 |
| L1000 | Unseen Cell Line | 0.15 ± 0.01 | 0.13 ± 0.01 |
| Parse | Unseen Pert./Cell | 0.30 ± 0.01 | 0.20 ± 0.01 |
| Parse | Unseen Perturbation | 0.16 ± 0.01 | 0.06 ± 0.01 |
| Parse | Unseen Donor | 0.20 ± 0.02 | 0.16 ± 0.01 |
| Parse | Unseen Cell Type | 0.29 ± 0.02 | 0.21 ± 0.02 |
| Dong | Unseen Pert./Cell | 0.56 ± 0.10 | 0.39 ± 0.11 |
| Dong | Unseen Perturbation | 0.47 ± 0.06 | 0.36 ± 0.06 |
| Dong | Unseen Donor | 0.58 ± 0.05 | 0.47 ± 0.06 |
| Dong | Unseen Cell Type | 0.53 ± 0.06 | 0.50 ± 0.06 |
| Nadig/Replogle HepG2 | Unseen Perturbation | 0.57 ± 0.01 | 0.44 ± 0.01 |
| Nadig/Replogle Jurkat | Unseen Perturbation | 0.45 ± 0.02 | 0.35 ± 0.01 |
| Nadig/Replogle K562 | Unseen Perturbation | 0.45 ± 0.02 | 0.34 ± 0.01 |
| Nadig/Replogle RPE1 | Unseen Perturbation | 0.61 ± 0.02 | 0.54 ± 0.02 |
| VCC | Unseen Perturbation | 0.16 ± 0.02 | 0.11 ± 0.01 |
| Norman | Both Genes Seen | 0.74 ± 0.02 | 0.53 ± 0.05 |
| Norman | One Gene Seen | 0.49 ± 0.02 | 0.46 ± 0.02 |
| Norman | Both Genes Unseen | 0.55 ± 0.03 | 0.48 ± 0.05 |
| TISCH | Within-Study | 0.53 ± 0.01 | 0.22 ± 0.01 |
| TISCH | Cross-Study | 0.28 ± 0.02 | 0.05 ± 0.01 |

