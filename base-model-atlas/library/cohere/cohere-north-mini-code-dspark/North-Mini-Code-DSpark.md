---
title: "North Mini Code DSpark：目标条件化的七token草稿模型"
type: model-note
tags: [base-model, official-source, agent-training]
status: read
created: 2026-12-12
updated: 2026-12-12
release-date: "2026-12"
url: "https://huggingface.co/CohereLabs/North-Mini-Code-1.0-dspark"
---

# North Mini Code DSpark：目标条件化的七token草稿模型

> [!warning] 官方资料仍不足
> 本轮只有短模型卡、config及HF公开事件。没有训练数据、损失、加速基准、接受率或系统资源结果；不能据此声称更快多少、质量更好，或已经复现可用。笔记完整区分可查配置与未知实验，不用其他DSpark论文替本权重补配方。

> [!tldr]
> 这是一份为North-Mini-Code-1.0-FP8服务的DSpark草稿权重，连续5层滑窗注意力+rank256循环head预测7token候选，再由目标验证。它依赖原目标与token映射，属于独立专项支线，不能取代North Mini Code基座。

## 日期与公开证据

CohereLabs官方组织publish为UTC2026-12-11 22:58:38.048，即北京时间12/12 06:58:38。12/10 update发生在此前，不能证明当时已公开。精确最早公告尚未认证，family保留2026-12月级日期，单独记录12/12权重开放事件。

![四个独立事实面板，非训练流程实测](src/assets/mechanisms_handdrawn.png)

## 输入、主干与草稿契约

模型卡指定目标North-Mini-Code-1.0-FP8，复用其input embeddings与tokenizer；不是接收任意目标hidden states的通用plug-in。config中target_layer_ids为2、13、24、35、46，target_hidden_size2048。目标表征与draft token语义必须对应，替换目标需要重新确认。

| 字段 | config.json真实值 / 含义 |
|---|---|
|类|CohereDSparkModel，cohere_dspark|
|层数 / hidden / intermediate|5 / 2048 / 6144|
|注意力|16heads、8KVheads、head_dim128；5层均sliding_attention|
|窗口|4096，inclusive=false；不是完整模型上下文上限|
|位置配置|max_position_embeddings65536，RoPE theta50000、interleave|
|草稿块|block_size7，sample_from_anchor=true，is_causal=false|
|词表|目标262144，draft32000，d2t映射回目标token|
|head|RNN Markov、rank256，confidence head开启|
|权重dtype|BF16|

32K draft词表是预测候选空间的压缩，不表示目标词表也缩小到32K。d2t整型映射与浮点参数的统计口径不同，HF metadata给415,492,353个参数，不把它未经分解就称为精确可训练浮点参数数。

## 服务示例与实际可用性

卡中示例使用目标TP2，draft BF16、draft TP2、num_speculative_tokens7、method=dspark、max_model_len12288以及head_dtype=model。12288是该服务示例的限制，65536是位置配置、4096是局部滑窗，三者不能互换。

卡仍写HF draft ID pending，示例使用本地checkpoint；实际官方repo已经可读。这是文档滞后，不能改写成发布者已提供通过验证的一行云部署。没有运行vLLM/SGLang，没有下载831,182,554字节权重，也没有对特定GPU的适配承诺。

## 什么尚不知道

未公开或未取得的内容包括训练token规模、数据来源与许可、teacher生成过程、目标层选择消融、32K词表覆盖、confidence校准、失配时回退策略、不同采样/量化的分布保持验证、高batch端到端延迟、峰值显存和硬件列表。模型卡Apache2许可是权重使用信息，不能证明缺失的数据配方可复现。

本轮没有任何可信速度表，因此Poster的四个数字只呈现5层、4096窗口、7token块与rank256配置。资料补齐后优先原地更新本family；不能再把某个运行库集成当新正代。

> [!insight]
> 与[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SoloSpec/SoloSpec]]对照的实验轴应是“独立小draft与共享目标LoRA”的整体成本：在同一目标和任务上测接受率、draft开销、verify开销、KV占用与完整任务耗时。当前两个发布采用不同目标与硬件，不能直接比较速度赢家。

## 官方来源与关联

- [HF模型卡](https://huggingface.co/CohereLabs/North-Mini-Code-1.0-dspark)
- [官方配置](https://huggingface.co/CohereLabs/North-Mini-Code-1.0-dspark/blob/main/config.json)
- [官方组织公开动态](https://huggingface.co/organizations/CohereLabs/activity/all)
- [[Topics/13_base_model/Cohere_Command]]；本笔记无独立模型实测。

> 📊 相关可视化: [[Topics/13_base_model/Cohere_Command/Variants/2612_North_Mini_Code_DSpark/north-mini-code-dspark_poster_zh.html|中文Poster]]
