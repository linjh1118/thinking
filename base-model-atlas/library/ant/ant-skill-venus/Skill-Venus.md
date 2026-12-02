---
title: "Skill-Venus：机制、证据与研究判断"
type: model-note
html_tabs: true
tags: [base-model, model-note, skill]
created: 2026-12-01
updated: 2026-12-02
---

> [!important] 2026-12-02 当前资料修订
> 报告链接已明确为arXiv:2611.38132；checkpoint首发日仍未闭合。


# Skill-Venus

> [!tldr] 核心判断
> Skill-Venus把技能检索的监督从“用户需求与技能文本相似”推进到Agent执行时的下一步价值。它对执行中query有明显检索增益，但离线排名和端到端任务效果是两类证据，不能用前者替代后者。

> [!warning] 日期与完整性
> 官方HF、代码、训练与评价指南当前公开，但未取得明确首次发布日期；只按 **2026-11** 归档，不计11/30或12/1精确日期事件。它不是UI-Venus或DR-Venus；论文仍为TBD，未编造报告。

## 任务为何不同

Agent在任务开始时搜索“如何分析一份财报”和执行中遇到“如何修复这个PDF表格列错位”需要不同技能。传统用完整用户请求作query的数据，可能高估宽泛语义匹配、低估当前状态与具体下一步。Skill-Venus以执行中的真实搜索需求构造训练与测试，而不是只改一个embedding模型名。

![三类监督与两层验证](src/assets/handdrawn-overview.png)

三类信号是请求相关性、对下一行动的帮助、对任务进展的价值。它们在概念上并列，不是先高相关就必然高任务收益。一个介绍工具的文档可能相关但无法操作；一个能运行的技能也可能不适合当前环境或阶段。

官方训练约70k query；SkillBench-Venus-S为1000条执行query，Venus-E为250任务。SkillRet测试是完整用户请求，分布不同。技能库有50k/100k/500k/full四种，主表使用full；任何子库成绩都必须带库规模，不能和full横向排序。

## 编码与训练合同

基座Qwen3-Embedding-0.6B，输出1024维。retrieval_config明确last_non_padding_token pooling、L2 normalize、左padding右截断、max_length8192，不套chat template，也没有额外append token。权重FP32，评估autocast BF16；不能想当然按基座示例追加EOS或用平均池化。

文档串是 `name | description | body`，去掉开头YAML frontmatter。query带官方英文instruction前缀。前缀、分隔符、去YAML和pooling会改变整个索引，须和模型一起冻结，不能只下载权重后复用任意旧embedding库。

训练指南把Skill-Venus和SkillRet各一批配对、打乱这两批顺序，两批大小相同。对比学习排除所有已知正例，避免把另一条正确技能当negative；不等于已经排除所有未知正例。未知相关技能、不同query生成器与正例筛选器偏好仍可能影响结果。

官方例子8GPU、Python3.12与CUDA13环境只是复现实例，本轮未安装、训练或运行技能；源码及文档保存供审阅。第三方技能包自己的许可证和内容来源不会被项目Apache-2.0自动覆盖。

## 检索结果与不领先的项目

![官方完整检索比较图](src/assets/retrieval-results.png)

| 关键指标 | Qwen3-0.6B | Skill-Venus | 变化 |
|---|---:|---:|---:|
| Venus-S Hit@5 |44.20|55.90|+11.70pp|
| Venus-S Recall@5 |23.11|33.05|+9.94pp|
| Venus-S nDCG@5 |27.48|38.50|+11.02pp|
| SkillRet Hit@5 |77.89|93.53|+15.64pp|
| SkillRet Recall@5 |59.76|85.04|+25.28pp|
| SkillRet nDCG@5 |56.99|80.89|+23.90pp|

这些按官方卡片表头，完整9模型原表附后。R3在SkillRet Hit@5为94.19，高于Venus93.53，因此不是所有指标第一；BM25在Venus-S Hit@5为50.90也明显强于若干通用dense模型，提示执行query分布下词项匹配仍有价值。

评分器macro Hit@1/3/5、Recall@5与nDCG@5，SkillRet再有@10；不要把Hit与Recall互换。对同一query有多个相关技能时，命中一个与找回全部是不同目标。

## 端到端协议与恢复

![官方端到端图；图中数字按其Agent与设置阅读](src/assets/end-to-end-results.png)

README给三Agent平均任务分约+6.3%、搜索调用−26.4%的摘要；没有在此把相对百分比改成百分点，也没有据此保证更少调用一定更好。主实验使用full、每设置3次attempt。Harbor每任务独立容器，每次1800秒，none只有任务、gold预装参考技能、meta提供搜索/获取技能工具；Venus-E的gold/meta使用相同hint。

技能检索器即使用dense排名仍依赖对应BM25库的元数据，向量索引与完整skill packages必须同一规模同一版本。能检索到ID而抓不到包，不算可用技能。工具服务需Docker可达，但模型凭据不应放进Agent容器；这些是评价环境条件而非模型能力。

值得借鉴的是完整性约束：缺trial或未评分就报错，只有全量齐全才给mean_reward，部分均值叫partial_mean_reward。已封存提交可离线regrade，校验提交、题文件与grader hash，不能把重评分说成Agent重跑。捕获失败仍保持incomplete，而非把失败题排除后报告漂亮均值。

## 对 Agent Training 的启发

> [!insight] 我的判断
> 技能检索训练需要“当前状态—候选操作—可验证进展”的中间标签。下一步价值能降低只学语义相关性的偏差，但任务进展标签可能依赖生成query的Agent与grader，因此跨Agent、跨环境验证比再加一张离线榜更重要。

可在固定Pi原生工具协议中独立构造执行query，不使用Bench具体题面生成训练数据；对比BM25、通用dense、Skill-Venus，保持技能库和搜索预算一致。记录技能是否成功读取、是否执行、是否改变正确中间状态，分别定位检索、技能兼容与决策失败。这里只提出设计，未创建或执行trace。

负例审计应关注“未被当前Agent使用”不等于无用。用另一个Agent或可执行子任务验证潜在正例，并在训练/评估按任务来源隔离。关联[[Granite-Docling-V2]]的元素级credit：两者都把整任务反馈拆得更接近实际可学习动作。

## 来源与完整官方表

[官方模型卡](https://huggingface.co/inclusionAI/Skill-Venus-Embedding-0.6B) · [官方代码](https://github.com/inclusionAI/Skill-Venus) · [官方数据](https://huggingface.co/datasets/inclusionAI/skill-venus-data)。训练、检索、端到端指南及retrieval_config均在src/；部分数据说明初次路径404，修正路径后以抓取账本为准。[[skill_venus_poster_zh.html|中文Poster]]。

### 原表来源：Skill-Venus-Embedding-0.6B.md

| Model | SkillBench-Venus-S Hit@5 | SkillBench-Venus-S Recall@5 | SkillBench-Venus-S nDCG@5 | SkillRet Hit@5 | SkillRet Recall@5 | SkillRet nDCG@5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| BM25 | 50.90 | 29.45 | 34.98 | 48.70 | 35.96 | 32.53 |
| Qwen3-Embedding-0.6B | 44.20 | 23.11 | 27.48 | 77.89 | 59.76 | 56.99 |
| Qwen3-Embedding-4B | 44.80 | 23.37 | 27.40 | 77.62 | 59.79 | 56.41 |
| Qwen3-Embedding-8B | 46.40 | 24.47 | 28.55 | 79.96 | 61.60 | 59.00 |
| SkillRouter-Embedding-0.6B | 34.90 | 16.63 | 20.36 | 88.87 | 71.65 | 69.51 |
| SkillRep-Embedding-0.6B | 42.10 | 21.95 | 26.18 | 88.30 | 70.98 | 68.38 |
| SkillRet-Embedding-0.6B | 45.00 | 24.49 | 28.76 | 91.69 | 80.38 | 76.98 |
| R3-Embedding-0.6B | 45.00 | 23.84 | 27.97 | 94.19 | 83.43 | 80.38 |
| Skill-Venus-Embedding-0.6B | 55.90 | 33.05 | 38.50 | 93.53 | 85.04 | 80.89 |


## 2026-12-02 本轮核验与更新

[官方报告](https://arxiv.org/abs/2611.38132)已补入，不据报告公开日反推权重首发。训练/Harbor结果仍按之前已读指南，完整新报告精读待补。
