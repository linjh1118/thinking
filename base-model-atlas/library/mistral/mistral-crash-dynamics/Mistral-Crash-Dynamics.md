---
title: "Crashtral：跨车型碰撞物理预测的基础模型预览"
type: model-note
release: "2026-12-03（官方索引日历）"
year: 2026
url: "https://mistral.ai/news/mistral-crash-dynamics/"
tags: [model-note, base-model, crash]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-04
updated: 2026-12-04
---

# Crashtral：跨车型碰撞物理预测的基础模型预览

> [!tldr]
> Mistral把车辆节点、网格单元、部件与连接关系压缩成可跨车复用的token，再预测位移、应力与塑性应变。公开的是早期预览和研究说明；权重计划2027年1月，不能写成已开放checkpoint，更不能用预测替代碰撞认证。

> [!warning] 日期与阅读缺口
> 官方新闻索引为2026/12/3；详情页JSON-LD datePublished仍为[launch date]占位符，没有可核实UTC时刻。因此只保存官方日历日期及此限制，不虚构北京具体时间。已读博客全文与两张官方结构图；arXiv报告保留链接未读，详细训练拆分、完整误差与测试泄漏审计缺失。

## Armadillo怎样压缩结构而不丢掉连接

> [!tldr]
> 部件内部局部计算和跨部件全局通信负责不同尺度；焊点、接头不能被当作普通文字token忽略。

![手绘输入、token化与工程验证边界](src/assets/handdrawn-method.png)
![官方网格token示意](src/assets/official-1.webp)
![官方结构示意](src/assets/official-2.webp)

输入几何mesh、nodes/elements/parts、connectors、撞击速度、障碍初始距离与查询时间。邻近单元聚成patch，part表示部件，connector保留焊接/连接关系，将数百万元素映射为几千个全局tokens；Transformer跨部件交换信息。解码motion后生成节点位移、shell vonMises应力与塑性应变，时间查询步距5ms。这里的“秒级”是模型推理量级，不是完整有限元准备、工程判断与物理试验时间。[S1]

参数S29M/M358M/L1.5B；40K FEA模拟、8车型预训练。全车型统一模型对8个单车专家的比较控制总训练compute，不能只按单个模型大小宣称公平；小模型未必胜，大1.5B位移改善2.7%、应变4.8%，应力相当。数据来自仿真，不等于4万真实碰撞。

## 迁移需要多少新模拟

> [!tldr]
> 44对108是特定新卡车达到阈值的比较，不是所有新车型都只需44个数据。

未见卡车迁移：44对108次模拟，对照为最佳单车预训练模型，不是从零训练。更细5倍网格时，位移达到目标约少18倍模拟，OLC在1g内约少19倍相对从头训练；指标阈值和对照不同，两个倍率不能混作一个通用样本效率常数。新几何、材料、焊点变化和边界条件仍需独立验证。

## 下游指标与硬件界限

> [!tldr]
> OLC、峰值减速度、deltaV量纲与用途不同；4B200/100Mnodes为外推，不是实测。

|873个保留pickup碰撞，百分比相对误差|Crashtral|其余公开对照值（依官方图，不合成总分）|
|---|---:|---|
|OLC|0.70|SMART0.82、Transolver3 0.93、CrashSolver0.94、Transolver++0.97、Transolver0.99|
|峰值减速度|5.65|7.37、8.43、8.78、8.81、9.03|
|deltaV|0.36|0.45、0.45、0.46、0.46、0.47|

原HTML保留完整图表数据与95%置信区间展示；报告正文未读，不重造未标精确CI端点。30Mnodes在1H200、60M在4H200微调有测量；100M在4B200是计算外推。CPU FEA小时对GPU预测秒，是跨系统任务范围不同的对比，不证明最终工程工作流同倍率。

## 适用范围、实验判断与来源

> [!tldr]
> 当前是完整车辆正面碰撞；侧碰、后碰、其他物理过程和Forge微调是未来，不是已交付能力。

客户正在评估不等于完成工业认证。需要FEA与物理试验对照，报告局部高应力区、罕见材料/连接件、异常工况和不确定性，尤其避免只用全局均值掩盖安全关键位置。对研究而言，跨几何预训练→小样本适配是可迁移的结构；但测试车型、模拟参数和mesh细化必须隔离，防止近重复仿真泄漏。

来源：[S1官方博客与完整交互图原HTML](https://mistral.ai/news/mistral-crash-dynamics/)、[S2报告，仅链接](https://arxiv.org/abs/2612.04257)。未提供本轮已确认可下载模型权重，不把未来开放计划当可运行资产。

## 相关研究与可视化

> [!insight]
> 固定模型版本、输入合同、外围工具、采样预算和最终状态验证，才能比较训练是否带来收益。以下只整理第一手材料，没有下载权重、执行远程模型代码或独立复测。

关联：[[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/LemonDecider-Preview|LemonDecider Preview]] · [[Topics/13_base_model/Google_Gemini/Variants/261204_MedGemma_2/MedGemma-2|MedGemma 2]]。比较的是证据边界与工作流，不把不同任务的分数直接相减。

> 📊 相关可视化: [[Topics/13_base_model/Mistral_AI/Variants/261203_Crashtral/crashtral_poster_zh.html|中文 Poster]]
