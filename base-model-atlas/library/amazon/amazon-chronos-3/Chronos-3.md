---
title: "Chronos-3：文本事件转译、概率预测与整段聚合"
type: model-note
year: 2026
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-05
updated: 2026-12-05
release-date: "2026-12-05（北京时间）"
url: "https://www.amazon.science/blog/introducing-chronos-3-steering-forecasts-with-natural-language"
tags: [model-note, base-model, official-source, agent-training]
---

# Chronos-3：文本事件转译、概率预测与整段聚合


> [!tldr]
> Chronos-3把“未来将发生什么”的文字先交给外部LLM改写成受限事件语句，再通过冻结文本encoder与时间序列联合预测。103分位点与原生整段聚合是实质变化；这不是直接把自然语言塞进普通时序模型，也不能把逐点分位数相加当总量分布。

> [!warning] 日期冲突与证据范围
> Amazon Science博客明确“Today, we release”，datePublished=2026-12-04T21:43:06.871Z，即北京12月5日05:43；官方新闻列表也已出现该文。README News却写Dec6，显著保留冲突，采用已发生的官方发布博客阶段，不把未来Dec6作为本轮日期。已亲读模型卡/README、博客正文和图注、TRAINING_DATA来源清单，未逐源审计许可或全部数据；没有新完整报告正文、权重下载、外部LLM/AWS调用或复测。

## 家族与输入输出合同

> [!tldr]
> 五尺寸同一个预测专项；32768是观测步数，权重文件大小不等于峰值运行内存。

|尺寸|参数|卡标权重大小|GPU要求|
|---|---:|---:|---|
|Tiny|25M|49.5MB|可CPU|
|Mini|46M|92.9MB|可CPU|
|Small|156M|311MB|可CPU|
|Base|473M|947MB|需要GPU|
|Large|1.5B|3.02GB|需要GPU|

encoder-only架构，数值robust scaling、meta-features与patch embedding，经time attention、group attention与FFN，直接生成多horizon分位数，非自回归采样。group attention用于相关序列/协变量关系。context由Chronos2的8192提高至32768observations；103分位点覆盖.001–.999，而非旧21个/.01–.99。分位数以median加减非负累计increments保证不交叉。

支持单变量、多变量与已知未来协变量，future_df须移除未来target，防止把真实目标泄漏成输入。当前Chronos-3微调仍“coming soon”，Chronos2支持微调，不能把旧代能力直接移过来。Apache2模型条款与数据清单各来源许可分开。

## 文本为何先翻译，以及如何训练

> [!tldr]
> 训练语句来自合成事件记录；推理时LLM把业务文字映射到同一受限词汇，事件时间范围也进入二元marker。

![手绘：唯一冻结encoder与两类输出；不是预测实测曲线](src/assets/handdrawn-method.png)
![官方架构：外部翻译、事件marker、冻结encoder＋可训练projector](src/assets/chronos-figure-5.png)

缺少大规模文本标注时序，官方向合成序列注入spikes、level shifts、trends，并从生成器记录构造模板描述。模板相对合成事件“按构造为真”，不表示真实业务通知永远准确。推理先由LLM把节假日、开业、流量迁移等领域叙述改成抽象事件语句，再由冻结Qwen3-Embedding-0.6B编码、可训练投影转prefix tokens；事件时间段添加binary markers，和历史/未来数值协变量一起处理。

README的Bedrock Opus5.5翻译例子需要AWS凭据，文本encoder首次还会下载约1.2GB；这些依赖不包含在Tiny25M的参数口径。资料中的execute示例没有在本轮执行。无关/错误文字、时间指代偏移、译错幅度和关联序列都可能恶化预测，必须保留翻译输出与marker，才能诊断错误。

## 全部概率与点预测成绩

> [!tldr]
> 下表是相对SeasonalNaive的skill百分数，越高越好，不是准确率。fev用SQL，GIFT/TIME用WQL；点预测另用MASE。

|型号|fev 概率skill|GIFT概率skill|TIME概率skill|fev点skill|GIFT点skill|TIME点skill|
|---|---:|---:|---:|---:|---:|---:|
|Large|53.5|56.9|48.5|43.0|36.3|38.5|
|Base|53.1|56.4|48.4|42.6|35.6|38.4|
|Small|52.6|55.9|48.1|41.9|34.9|37.9|
|Mini|51.2|54.9|47.2|40.3|33.6|37.0|
|Tiny|49.9|53.8|46.3|38.8|32.3|36.1|
|Chronos2|47.3|51.5|44.4|35.5|30.2|33.8|

![官方完整三榜对照与指标口径，不是本轮同机实测](src/assets/chronos-figure-1.png)

训练cutoff2025-01-15；fev-bench/TIME按序列值去除整条评测序列的train与test部分。GIFT含少数数据集train部分，如Solar/Electricity，但不含test，因此按GIFT术语为**pretrained category**，不能把三榜都说成完全未见数据集zero-shot。来源包括公开/自有许可清单及合成序列，完整比例和重建数据流水线仍缺。[S1–S3]

## 文本增益、成本与聚合的正确读法

> [!tldr]
> 文本路径更快更便宜的比较包含LLM调用与重试，但有精度取舍；整段聚合也不是任意业务区间都已验收。

fev-text是官方新建44任务、515预测，含真实与模拟场景，分七类；约30%平均误差下降不等于每任务提升。使用Opus5.5翻译时skill59.1，而让Opus修正预测为62.1、直接预测61.7。耗时约<10s vs约100s、12倍，是含LLM和retry的端到端均值；LLM baselines low reasoning。按2026年12月Bedrock按需报价，1000预测约$27 vs$1120（约98%下降），不构成未来价格/地区保证，也不是本轮费用。

![官方fev-text Pareto：速度提升伴随Opus基线2–3点skill差](src/assets/chronos-figure-6.png)

整段sum/max/min用新的aggregation layer直接预测相应量与不确定性。若商品每周随机一天卖1件，日median可全为0，逐日median相加仍0，周总量median却可能为1。因此不能求和点分位数替代总量分位数。博客“up to30%”相对naive combination是聚合特定设置最佳变化，不等于所有任务平均30%。

官方三个例子保留原动态图：复活节电力53%、模拟开业79%、模拟CPU迁移92%误差下降，均为精选说明，后两者从公开数据构造模拟，不能冒称真实上线A/B。

![官方复活节用例](src/assets/chronos-figure-2.gif)
![官方模拟开业用例](src/assets/chronos-figure-3.gif)
![官方模拟CPU迁移用例](src/assets/chronos-figure-4.gif)

## 可转化实验与来源

> [!insight]
> 把数值基线、正确文本、无关文本和错误文本分开，测译文保真与时间对齐，再测预测误差；否则无法判断收益来自模型、更多上下文还是外部LLM。

冻结官方chronos-forecasting版本（此卡要求≥3.0）、数据切分、futurecovariates可见性、translator型号/提示词/重试与全部时间成本。比较无文本、直接受限语句、真实业务文字翻译，分别报告单步/聚合分位校准、长尾损失、拒绝错误文本与端到端成本。金融数据另需独立回测与交易成本，公开通用预测榜不证明投资收益。现无本轮实测，也未认证30天全团队无遗漏。

关联：[[Topics/13_base_model/Amazon_Nova/Variants/2612_IVUS_DDPM/IVUS-DDPM|小样本生成验证边界]]；[[Topics/13_base_model/Microsoft_Phi/Variants/261204_Sico_GUI/Sico-GUI|合成数据与外部助手的成本归属]]。

来源：[S1官方模型卡](https://huggingface.co/amazon/chronos-3-base)、[S2官方发布博客](https://www.amazon.science/blog/introducing-chronos-3-steering-forecasts-with-natural-language)、[S3训练数据与去污染](https://huggingface.co/amazon/chronos-3-base/blob/main/TRAINING_DATA.md)、[S4官方代码README](https://github.com/amazon-science/chronos-forecasting)。Chronos1/2论文不当作3代新完整报告。


> 📊 相关可视化: [[chronos3_poster_zh.html|中文 Poster]]
