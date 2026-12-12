---
title: "Contrastive KERMT：概率对比预训练与v2.1检查点"
type: model-note
tags: [base-model, official-source, agent-training]
status: read
created: 2026-12-12
updated: 2026-12-12
release-date: "2026-06-10"
url: "https://huggingface.co/nvidia/NV-KERMT-70M-v2-1"
---

# Contrastive KERMT：概率对比预训练与v2.1检查点

> [!tldr]
> Contrastive KERMT通过同一图编码器联合学习分子局部化学结构、图到SMILES重建与对比潜空间，改善需要微调的多任务ADME预测。12月v2.1换了训练语料与权重、修正padding导致的batch依赖，架构沿用v2，不是NVIDIA通用语言模型新正代。

## 时间与家族

v2模型卡声明2026-06-10发布；报告2606.11508v1是方法沿革。本轮HF公开事件为UTC2026-12-11 20:39:02.368，即北京时间12/12 04:39:02；GitHub v2.1.0发布为UTC22:56:20。卡内HuggingFace/NGC的12/11日历日期没有声明时区，保留原声明并独立列北京公开事件。仓库创建和更早update不能冒充公开。

因此主节点是6月ContrastiveKERMT专项family，12/12增加v2.1检查点事件。权重与预训练代码均属分子表征/性质预测支线，不因70M尺寸成为LLM。

![图编码与下游微调](src/assets/mechanisms_handdrawn.png)

## 问题与方法

药物ADME端点噪声大、标签缺失且多性质相互关联。只学局部原子词表可能得到缺乏全局语义的表示，单做对比也未必保留性质所需结构。方法把同一分子的2D图与SMILES当作两种观察：图编码器产生512维潜变量，字符级自回归decoder在teacher forcing下重建SMILES，同时在batch内塑造潜空间，并预测原子/键上下文与官能团。

这些项以单位权重的联合log概率因子解释，避免逐项调损失权重；不等于所有样本、长度与梯度贡献天然相等。论文的A-MIM含后验/先验密度项与重建项，cMIM在其内加入对比变量。它没有单独的“纯对比loss”实验，因此不能把完整cMIM收益归因于一个InfoNCE替换。

下游共享编码器后接任务专属MLP读出，既共享化学表示又降低异质端点负迁移。监督微调后的预测才是主结果，冻结embedding线性探针与邻域几何属于诊断实验。

| 架构 / 使用 | 官方配置 |
|---|---|
|预训练总参数 / 下游编码器|约70.7M / 48.4M|
|图主干|hidden800，6层消息传递+注意力，4heads，1MTblock，PReLU，dropout0.1|
|重建decoder|3层、8heads、hidden/latent512、FFN2048、RoPE|
|输入|SMILES经RDKit转二维分子图；不输入自然语言指令|
|下游|按端点微调后输出性质标量；并非零样本药物安全结论|

## v2.1改变了什么

检查点重新从头预训练100epochs，使用CYP扩充的10,059,020个唯一分子和独立1M loss验证集合。语料加入Biogen约2.8K、ExpansionRX约4.8K、ChEMBL-MT约70K、CYP challenge约4.9K、AID1851约13K及Carbon-Mangels约0.5K等ADME邻域数据；来源可能重合，不能把这些数量简单相加。官方称对全来源下游保留集做统一排除。

zero_pad_row修复GROVER padding行在图传播中非零所致的batch依赖：同一个分子的表示不应随同batch其他分子变化。这是表示正确性修复。官方指出Biogen/ExpansionRX的v2.1与v2性能统计不可区分，不能宣传为新检查点显著提分。v2词表1399/1872/225变为v2.1的1439/1893/245，权重、词表与featurizer必须匹配。

## 原论文结果与指标边界

![官方Biogen Pearson R Tukey HSD结果](src/assets/official-biogen.svg)

| 模型 | Biogen Best / 统计不可区分 | ExpansionRX | ChEMBL-MT |
|---|---|---|---|
|ContrastiveKERMT|3 / 1|5 / 4|14 / 10|
|KERMT|0 / 4|2 / 5|1 / 22|
|KPGT|0 / 3|0 / 5|5 / 14|
|MolCLR|0 / 1|0 / 1|1 / 7|
|Chemprop|1 / 3|2 / 3|1 / 8|

Best与Indist是不同类别，不是分数相加。下游拆分/处理/earlystop相同，但不同模型预训练语料可见性不同；尤其KERMT/KPGT语料与ChEMBL-MT有交叠。因此跨模型是完整recipe比较，只有匹配语料的同族消融才较好隔离目标作用。

![官方语料规模与领域扩充消融](src/assets/official-corpus-ablation.png)

论文在显著端点条件下报告Biogen7.6%、ExpansionRX9.9%、ChEMBL-MT9.5%的MAE改善；它们选取不同最佳语料配置，并非所有端点平均降幅。仅加cMIM到匹配KERMT的结果为7.6/8.7/8.7%，纯cMIM在ExpansionRX反而较差。11M→208M通用分子扩充并未改善Biogen，领域邻域覆盖更重要；不能概括为单纯数据越多越好。邻域表的相对优势还以cMIM数值作分母，不能默认使用基线作分母。

v2.1卡的Biogen352测试分子/4端点采用scaffold，ExpansionRX2282测试/9端点采用temporal，5seeds；MAE、Pearson、Spearman分别回答误差和相关性问题。

## 执行契约、许可与限制

代码README的当前PyTorch2.15/cuDNN依赖要求Turing7.5，模型卡仍写Volta7.0，两者存在运行要求差异，按实际环境确认。TF32微调默认开启、预训练默认关闭，H100性能声明还依赖featurization、fusedAdam、segment_reduce和worker配置；2.4–7x预训练/1.2–2.1x微调/1–1.2x推理是同硬件配置优化，不是模型准确率倍数。

权重NVIDIA OpenModel Agreement，代码Apache2，二者分别保留。未下载权重、安装RDKit/训练环境或运行厂商代码。临床效用、跨机构分布外泛化和完整数据去重未独立复验。

> [!insight]
> 对训练研究最有用的两点是：用匹配语料消融区分目标与数据收益；把batch不变性等表示正确性作为回归检查。显著端点条件统计、模型选择和完整端点均值必须一起报告，不能仅展示条件化最大收益。

## 官方来源与关联

- [模型卡v2.1](https://huggingface.co/nvidia/NV-KERMT-70M-v2-1)
- [v2历史卡](https://huggingface.co/nvidia/NV-KERMT-70M-v2)
- [方法HTML](https://arxiv.org/html/2606.11508v1)
- [官方代码README](https://github.com/NVIDIA-BioNeMo/KERMT)
- [v2.1.0发布记录](https://github.com/NVIDIA-BioNeMo/KERMT/releases/tag/v2.1.0)
- [[Topics/13_base_model/NVIDIA_Nemotron]]；[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SoloSpec/SoloSpec]]。

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/2606_KERMT_Contrastive/contrastive-kermt_poster_zh.html|中文Poster]]
