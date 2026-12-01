---
title: "Granite-Vision-5.0：机制、证据与研究判断"
type: model-note
html_tabs: true
tags: [base-model, model-note, vision]
created: 2026-12-01
updated: 2026-12-01
---

# Granite-Vision-5.0

> [!tldr] 核心判断
> Granite Vision 5.0 是图表、表格和 KVP 富化器，与整页转换器 Docling 分工明确。官方同口径消融平均分 77.1→86.8→87.4，增益大部分在数据重做后的 SFT，分任务 GRPO 增量为 0.6 点，不宜把全部提升归因于 RL。

> [!warning] 核验范围
> 联合博客日期 **2026-11-30**。本轮读取完整官方卡并保存全部 14 张性能原图，未运行模型、未对图中所有柱高做 OCR 编造数值。博客“7 基准”与模型卡“11 基准”口径并存，保留差异。

## 输入、输出与架构

![从数据清理到分任务奖励](src/assets/handdrawn-overview.png)

模型是约 4B 的生成式视觉语言模型：Granite4.1-3B 语言部分约3.4B，SigLIP2 与投影等视觉部分约0.6B；卡片称架构沿用4.1。页面切成384×384 tile加全局缩略图，窗口Q-Former把每4×4patch压为2×2token。

视觉信息不只在输入端注入。LayerDeepstack 从四个视觉深度取特征，较深语义送较早语言层；SpatialDeepstack 将最深特征分四组注入后续层，总共八层注入。这是更充分使用视觉细节的机制，而不是增加生成长度。训练时视觉和语言用LoRA，语言rank256，发布权重已合并。

| 任务 | 输出约定 | 需要注意 |
|---|---|---|
| 图表数据 | chart2csv | 数值表格，完整性和行列对应须检查 |
| 图表摘要/代码 | chart2summary / chart2code | 摘要质量使用LLM judge，与CSV结构分不同 |
| 表格 | tables_html / tables_otsl | 5.0不再支持tables_json |
| 表单KVP | 英文prompt给JSON schema | 字段类型与缺失值处理是任务合同 |
| 多子图 | 各子图分别给结果 | 合并后必须保留子图身份 |

支持英文指令、PNG/JPEG图像；12种图表内容语言不等于12种指令语言。整页布局、阅读顺序和全页转写交给Docling；自由VQA虽可调用，非主要优化目标。

## 数据工程为何贡献最大

官方描述逐源审计、删除或修正低质标注、去除公开instruction集合重复；含糊提示重写成明确输出要求，框坐标约定随样本变化并在提示中给出，使模型学习条件格式而非死记一种模板。

增强以不改变答案为原则：缩放、模糊、重采样、JPEG、噪声、亮度和对比度，不裁剪图片以保持坐标标签有效。ChartNet用代码引导增强得到渲染代码、图像、CSV与摘要对齐数据；新增多子图和英文之外11种语言约4.2M样本，表格另有约217K中日样本。4.2M是相关子集规模，不能当全部独立训练数据总量。

训练先对齐投影与注入层，再LoRA SFT。对齐与SFT在32张H100上约200小时；这是官方基础训练时间，后续RL另算。固定数据审计与输出合同后，再做RL才能分清“标签修复”与“策略优化”的收益。

## 分任务 GRPO 与合并

四个任务族分别训练rank32语言attention/MLP适配器，冻结视觉及投影，每族50步、512prompt、每prompt8completion，含对SFT参考的KL，过滤奖励无方差组。每族约4GPU×12小时，最后合为rank128并折叠到发布权重。

| 任务族 | 奖励依据 |
|---|---|
| Chart2CSV | 预测和真值表格的GriTS |
| 表格 | GriTS-Con，内容与结构 |
| JSON/KVP | 字段级匹配 |
| UI | 元素匹配与bbox F1 |

“每族单独优化再合并”避免一种稀疏奖励完全淹没其他任务，但并不自动保证任务间无干扰。需要单适配器、合并前后与统一混训对照；本轮没有取得完整对应消融。全组过滤还能改变实际难度分布，不能只按50步计算与别法相同的有效训练量。

## 结果应该怎样读

![官方平均分与SFT/RL消融](src/assets/bench_average_gv5_vs_sft_vs_gv41.png)

卡片平均为4.1的77.1、5.0 SFT86.8、RL87.4。后两者差0.6点；4.1不支持多子图，平均任务集合的变化需要与数据改动一起解释。这不是一次只改变RL开关的“总提升10.3点”。

图表CSV/表格用结构指标，摘要与代码用GPT-4o judge的0–100分，VAREX用归一化exact match。把不同量尺平均可作为官方概览，却不是统一成功概率。中文与日文各500张图表有评估，其余支持语言缺少相应公开逐语言表；多子图100例。PubTables整页/open模型7680样本，前沿模型带星号的部分只取首500，不能把柱子当完全相同样本。

原图全部保留：平均、CSV、摘要、代码、中/日、两种多子图、裁剪表格、TableVQA、全页、整文档、VAREX及消融。图片可点击查看；未公布的底层精确值保留为图示，避免把像素估读包装成精确表。

## 对 Agent Training 的启发

> [!insight] 我的判断
> 先清理任务合同，再用任务专属verifier，是比“给所有任务一个总分”更可靠的路径。金融文档Agent同样需要把数值提取、字段归属、表结构和最终决策分开验证；格式正确不应补偿金额错误。

可以用同一冻结题集依次比较旧数据SFT、清理数据SFT、单任务RL、合并RL，报告每类任务得失与最终产物可用率。对多子图特别要检查跨子图数据串位，中文摘要要检查过度翻译和专有名词。这里是实验建议；不把官方通用文档提升当作金融Agent收益证明。

官方仍提醒幻觉，复杂非英文任务可能降级，非英语摘要可能翻译本应保留英文的片段。关联[[Granite-Docling-V2]]负责先转换结构，[[Granite-Embedding-Vision-R2]]负责检索，三者是流水线里的不同角色。

## 来源与全部官方结果图

[官方卡](https://huggingface.co/ibm-granite/granite-vision-5.0-4b) · [联合博客](https://research.ibm.com/blog/new-granite-models-help-agents-put-enterprise-documents-to-work) · [官方结果Space](https://huggingface.co/spaces/ibm-granite/granite-vision-5.0-4b)。Apache-2.0。原始模型卡在src/；[[granite_vision_5_poster_zh.html|中文Poster]]。

![官方结果：bench_average](src/assets/bench_average.png)

![官方结果：bench_c2code_judge](src/assets/bench_c2code_judge.png)

![官方结果：bench_c2csv](src/assets/bench_c2csv.png)

![官方结果：bench_c2csv_ja](src/assets/bench_c2csv_ja.png)

![官方结果：bench_c2csv_zh](src/assets/bench_c2csv_zh.png)

![官方结果：bench_c2summary_judge](src/assets/bench_c2summary_judge.png)

![官方结果：bench_multichart2csv](src/assets/bench_multichart2csv.png)

![官方结果：bench_multichart2summary_judge](src/assets/bench_multichart2summary_judge.png)

![官方结果：bench_pubtables_cropped](src/assets/bench_pubtables_cropped.png)

![官方结果：bench_pubtables_fulldocs](src/assets/bench_pubtables_fulldocs.png)

![官方结果：bench_pubtables_fullpage](src/assets/bench_pubtables_fullpage.png)

![官方结果：bench_tablevqa](src/assets/bench_tablevqa.png)

![官方结果：bench_varex](src/assets/bench_varex.png)
