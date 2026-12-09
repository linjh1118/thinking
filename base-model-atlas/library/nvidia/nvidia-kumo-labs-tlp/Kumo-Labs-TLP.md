---
title: "Kumo Labs TLP｜把表格统计压缩为语言模型条件"
type: model-note
release: "2026-12-09"
year: 2026
url: "https://huggingface.co/nvidia/Kumo-Labs-Tabular-Language-Predictor"
tags: [model-note, base-model, agent-training]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-09
updated: 2026-12-09
---

# Kumo Labs Tabular-Language Predictor：行统计与领域文字在同一预测中相遇

> [!tldr]
> TLP先用表格基础模型从带标签历史行中提取查询表示，再投影成最多8个LLM输入token，与表格说明、列含义、查询事实和规则一起预测类别概率。贡献不在把整张表转成更长的文字，而在**以联合对齐训练，让语言模型利用表格统计并服从文字提供的新信息**。

> [!warning] 日期与证据
> 公开HF发布事件2026-12-08T16:57:23.512Z＝北京**12/9 00:57**。arXiv v1标注12/7提交，分别保存；提交时间、11/11私仓创建、12/8 squash/lastModified都不冒称权重首发。已读当前模型卡、配置、源码及论文HTML主要方法/实验/实现，未下载PDF/权重、执行模型或独立复现。论文两种骨干、拓展训练与公开Kumo checkpoint分别记录。

## 问题、专项定位与实现合同

TFM善于从许多标签行推断统计，却通常不读“这张表记什么”“字段意味着什么”和新规则；LLM能读这些文字，但将每个单元格展开会耗尽窗口，也未必学会可靠的表格统计。TLP把两者接在一起，作为Nemotron下的独立表格/语言预测支线，不新增通用Nemotron正代。

| 公开权重组件 | 配置证据 |
| --- | --- |
| 表格编码器 | Kumo Tabular large，固定base revision |
| 语言骨干 | NVIDIA Nemotron3 Nano4B BF16，固定base revision |
| 视图与类别 | num_views=8；max_classes=8 |
| 两骨干LoRA | rank8、alpha16，当前权重已merged |
| LLM配置 | hidden3136，42层混合block，max_position_embeddings262144 |
| 主要输出 | 查询行的类别概率，非长推理链 |

论文另有TabICLv2＋Qwen3-4B-Instruct-2507；那一组的结果不能全部贴到当前Kumo公开权重上。模型卡的base_model_relation=merge描述资产关系，不意味着只做免训练权重平均。

![手绘机制：表格统计token与文字规则合流](src/assets/method_20261209.png)

## 架构：固定统计token不等于固定总成本

编码器去掉TFM的分类头，保留在带标签上下文条件下的查询行表征。不同view改变预处理和列序，但**必须与LLM使用同一类别顺序**。共享MLP把每个view映射为一个token，再加view embedding；查询行之间不相互attend，不能用另一条测试查询帮助预测。

prompt按次序放表格说明、4个共享table软token、行数、每列名称/类型/说明与4个共享column软token，再放查询值、类别字母映射/上下文频率及统计token。数值还携带相对于有限上下文值的百分位，缺失值显式保留。LLM在一个答案位置对各类对应的单token字母做softmax，概率归一化；它没有生成一段可审计思维链。

若C为包含目标在内的列数，连续软token为4(C+1)+V，V≤8。**随历史行数k基本不增长的是LLM统计token部分**；编码器仍随k增长，schema文字随列数增加，row count/频率/百分位也仍有文本。不能将其称为整套预测O(1)。

![官方论文Fig.2架构原图](src/assets/tlp-architecture_nvidia_encoder.svg)

## 合成对齐训练：统计、语义和规则冲突各有角色

| 训练构造 | 只有文字能告诉模型什么 | 训练目的 |
| --- | --- | --- |
| RandomSCM | 没有可依赖的领域语义 | 靠历史行，避免语言先验过度主导 |
| WorldSCM | 行实体、列/类别含义与独立研究摘要 | 结合统计证据和领域背景 |
| query-time notice | 历史标签生成后规则改变 | 查询按新文字规则标注，历史标签保持旧值 |
| paired table | 哪个数值特征的阈值决定全表标签 | 少行时从独立研究文字推断关系 |

WorldSCM先由LLM Agent撰写与审查5790个schema，再采样因果机制参数和表；RandomSCM没有语义名称。部分表含重复实体，部分研究摘要不匹配或无关，使模型学会折扣弱文字证据。论文明确不复制公开数据集的列、编码与目标，这是作者的构造原则，尚不是本次独立完成的数据污染审计。

优化目标为正确类别字母和end-of-turn两个token的平均交叉熵，不是verifier RL。投影与软token全量训练，两骨干以LoRA适配；主实验10000步，数据配方消融只训练3000步。Kumo/Nemotron组新增可训练参数58,723,456，TabICLv2/Qwen组44,562,432，**不包含冻结骨干**，不能把约59M说成全模型规模。

![官方论文Fig.3合成语料原图](src/assets/tlp-training_nvidia.svg)

## 完整评测口径与结果取舍

主实验从TabArena、BeyondArena、STRABLE筛出上下文池大于8192行、至多8类与100特征的31表：22二分类、9多分类。固定一次分层/分组/时序切分，各上下文大小抽3个seed，方法共享行样本；**切分与原benchmark官方协议不同，不能当原排行榜成绩**。二分类看AUROC，多分类看NLL，context从2行或能覆盖类别的最小2次幂到8192行。

| 证据 | 论文/卡的具体声明 | 限定 |
| --- | --- | --- |
| 二分类2行 | Kumo/Nemotron较TFM平均AUROC相对提高19%；另一骨干22% | 相对增幅，不是百分点 |
| 多分类8行 | 两组NLL分别降低0.109与0.398 | 不与引言其他汇总值混为一项 |
| 更多历史行 | TLP趋近TFM，文字增益变小 | 并非任何数据量都保持相同优势 |
| 57表消融 | 8–1024行，扩大到38二分类/19多分类 | 与31表长上下文主实验分开 |
| STRABLE文字移除 | 8行时完整prompt领先0.157 AUROC；去文字只余约三分之一增益 | 特定骨干与表集 |
| 时间 | 模型卡称最高15×；论文Qwen组Fig.1最高49×对冻结LLM | 不同骨干，不是对TFM普遍加速 |

当前HF卡概括对TFM“up to22%”；正文给Kumo在2行处19%、另骨干22%，因此保留原卡/论文并列而不抹掉口径差异。官方卡图是组件对照，不是对所有AutoML/树模型的完整SOTA证明。

![官方模型卡结果图](src/assets/official-card-results.png)

推理计时在一张A100 80GB上批处理100个查询、一次warm-up后清prefix cache、报告三次中位数；表是Diabetes130US，变化列宽与历史行数。约7.1万行时Kumo组耗时约为TFM1.01–1.03倍，但16行时额外LLM开销明显。随着行数增多接近TFM成本，不代表数据准备、说明生成、部署内存和并发成本免费。

## 拓展能力、复现边界与研究判断

未见类预测需要专门加入“历史context缺1/2类”的WorldSCM训练；普通TLP无此训练时几乎不选缺失类。论文明确把GZSL定位未来方向，4B的zero-shot语义能力仍弱且跨表波动大。当前模型卡/配置未证明公开权重就是该拓展checkpoint，不把拓展实验直接算成当前模型保证。

风暴断电案例把查询专属预警文字交给预测器，不证明它已能做可靠实时风险决策。描述由Agent从资料与验证切分编写，提示生成本身是评估管线的一部分；迁移到其他数据时应冻结文字生成及验证流程，隔离测试标签。

OpenMDW1.1覆盖编码器/投影/软prompt，lm与tokenizer继承Nemotron Open Model License，源码Apache2.0。不能把三者统称无条件Apache2。公开仓提供sdm接口，description、column_descriptions、class_descriptions与逐查询query_descriptions分别传入；源码固定取v1，只支持数值/类别特征与至多8类分类，不支持多目标、关系表。源码说明每条查询约占40MB状态，大批查询应切batch；这不是本机内存实测。没有执行pip、拉取模型或调用推理。

> [!insight]
> 对Agent Training，TLP有价值的训练思想是**让外部文字改变当前正确答案，同时保留有用但过时的历史证据**，并通过构造控制何时该信哪一边。它比泛泛混合“结构化＋文本”更可实验：去掉notice、paired table或语义字段，检查外部规则使用与错误覆盖。这里的分类训练不自动等价于多步工具Agent能力。

- [S1 HF Model Card / 权重发布](https://huggingface.co/nvidia/Kumo-Labs-Tabular-Language-Predictor)
- [S2 Tech Report HTML](https://arxiv.org/html/2612.11190v1)；[报告入口与提交记录](https://arxiv.org/abs/2612.11190)，不抓PDF。
- [S3 Official Source](https://github.com/NVIDIA/structured-data-models/tree/main/sdm/models/kumo/tlp)：代码仅阅读，配置与原始图已归档。
- 中文Poster：[[kumo_tlp_poster_zh.html]]；相关：[[Topics/13_base_model/NVIDIA_Nemotron/Variants/261207_Halos_Safety_Reasoner/Halos-Safety-Reasoner]]。
