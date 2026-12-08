---
title: "UBTree Family"
type: model-note
html_tabs: true
created: 2026-12-02
updated: 2026-12-02
tags: [base-model, specialist]
---

# UBTree Family

> [!tldr] 核心判断
> UBTree 用并行 unigram proposer 提供每个未来位置的候选，再用 bigram selector 建立局部依赖，构建预算内的树交给目标模型验证。关键是训练候选覆盖与树验证相匹配；草稿模型不能独立服务。

> [!warning] 日期、版本与验证缺口
> 方法报告 arXiv:2609.39972 是较早研究，本轮观察到公开的 Ling3 Tiny/Flash 和 Qwen3.8-27B 服务草稿家族。当前 checkpoint 的实际首次公开日尚未确认，**2026-12 为归档月份，不计精确首发事件**。本轮读模型卡、GitHub README/安装指南、benchmark JSON、报告方法与核心实验/结论；未声称逐行读完全部附录，没有下载权重或执行官方代码。


> [!warning] 2026-12-03 官方来源变更
> 当前HF卡已撤下raw-step12314、8×L20X配置及eval JSON/runtime链接；原benchmark_results_tp8.json本轮返回404。下文硬件、+27.7%及JSON分析是12/2已归档历史材料，不代表当前卡仍背书、也不代表当前runtime已验收。旧文件不删除，当前原卡另存src/updates/20261203；实际首发、准确率、严格AR等价与重跑继续待核。

## 家族与部署依赖

> [!tldr] 本节要点
> 这是 Ant 的投机解码专项，不是 Qwen 主干新代，也不把不同目标的 draft 拆成主干。

这是 Ant 的投机解码专项，不是 Qwen 主干新代，也不把不同目标的 draft 拆成主干。Tiny草稿存储183,127,326参数、hidden1536/16heads；Flash为481,983,774、hidden2560/32heads；二者都是5层。它们与Qwen目标的服务资源、特征层不同，不比较裸参数推断速度。Qwen3.8-27B 草稿有1,841,887,774参数，BF16、5个full-attention层，hidden5120、24attention/4KV heads，提取目标第5/19/33/47/61层特征（零起算），依赖目标tokenizer、embedding及output head。不能将1.84B写成独立27B替代模型。

![提案、选择、构树与目标验证](src/assets/handdrawn-overview.png)

## 如何显式建模候选依赖

> [!tldr] 本节要点
> 并行 proposer 降低草稿生成的串行开销，但独立位置概率未必能组成合理路径。

并行 proposer 降低草稿生成的串行开销，但独立位置概率未必能组成合理路径。UBTree 用两个无bias MLP作用于冻结目标embedding，形成deep codebook；推理可预计算词表表示，再用bigram分数给相邻候选组合打分。正的、按深度调整的系数校准选择器与提案分数。

每位置Top-K，首层K、后续相邻层约K²边并行打分；不枚举K的深度次幂所有完整序列。树搜索沿深度仍有顺序，但不需要每层额外神经网络前向；用DARTree式渐进剪枝将局部路径概率与全局节点预算协调。最后由目标验证，只提交接受的延续，不把所有保留分支当成答案。

## 训练与预算定义

> [!tldr] 本节要点
> 报告在 DFlash warm-start 后联合训练 backbone/selector，以Ttrain=1重生成OpenPerfectBlend，目标分布在proposer Top-K上重归一化KL，辅以β=0.1的proposal CE。

报告在 DFlash warm-start 后联合训练 backbone/selector，以Ttrain=1重生成OpenPerfectBlend，目标分布在proposer Top-K上重归一化KL，辅以β=0.1的proposal CE。6epochs warm-start+2joint、selector LR6e−4、backbone2e−5是报告协议，不是当前所有服务checkpoint的通用配方。

Qwen草稿B16含anchor，K64；checkpoint默认64个非root节点加anchor65，而当前服务32节点含root。**block长度、非root数、服务总节点数**不是同一个数字。当前Qwen3.8服务只验证text范围，不继承目标完整视觉能力声明。

## 当前 Qwen3.8 TP8 实验

> [!tldr] 本节要点
> 8×L20X、TP8、C1、BF16、FP32 SSM、FA3、full CUDA Graph、16Kcontext，xhigh greedy，输出上限8192。

8×L20X、TP8、C1、BF16、FP32 SSM、FA3、full CUDA Graph、16Kcontext，xhigh greedy，输出上限8192。UBTree B16/32nodes，DFlash2 B8/8nodes，因此不是只改变selector的等预算消融。

![官方架构图，原图复用CC BY4](src/assets/ubtree_pipeline.png)

| 数据集 | UBTree acceptance / TPS | DFlash2 acceptance / TPS |
|---|---|---|
| GSM8K | 7.562 / 890.98 | 4.994 / 677.64 |
| MATH-500 | 7.133 / 926.78 | 4.599 / 676.14 |
| AIME2025 | 6.230 / 830.40 | 4.318 / 650.52 |
| HumanEval | 6.666 / 882.16 | 4.580 / 683.21 |
| MBPP | 6.175 / 804.58 | 4.760 / 695.92 |
| LiveCodeBench | 5.523 / 736.15 | 3.866 / 582.52 |
| 算术均值 | 6.548 / 845.18 | 4.520 / 660.99 |

JSON里每方法670请求（除AIME30外其余各128），每数据集一次run。TPS含客户端HTTP墙钟下prefill、thinking、answer；六数据集逐项比值的几何均值为1.27717，才是 **+27.7%**。不能把它与两个TPS算术均值的比值或报告6.94倍AR加速混用。

尤其 JSON 明确 `accuracy_evaluated=false`、`strict_ar_token_agreement_validated=false`、`remeasured_on_packaged_runtime=false`；两方法逐token输出相同仅127/670。不同截断率和输出轨迹会影响TPS。这里没有证据证明当前实现严格AR token等价，也未评价答案准确率。测量runtime389ee80ca4与打包runtime329c30b不同，不能把旧测量写成新包已验收。

## 原论文与 Ling3 服务结果

> [!tldr] 本节要点
> 报告Qwen3-4B/8B greedy跨七任务AR加速6.88/6.94，采样6.00/5.84；单Hopper、batch1、不同target和验证器，与当前TP8/DFlash2比较不同。

报告Qwen3-4B/8B greedy跨七任务AR加速6.88/6.94，采样6.00/5.84；单Hopper、batch1、不同target和验证器，与当前TP8/DFlash2比较不同。GitHub另外报告Ling3 Tiny/Flash六任务AR均值3.165/3.428倍，三个投机run的中位数，AR每数据集一run；下方完整原表保留，不合成一个“统一最高加速”。

## 对 Agent Training 的启发

> [!tldr] 本节要点
> 本节保留研究判断及限制，建议实验尚未执行，不把计划写成结果。

> [!insight] 训练目标要覆盖推理时实际竞争的候选路径
> 单路径teacher forcing只奖励已选路径，未必训练好并行验证树需要的分支概率。UBTree提示我们：当推理结构改变时，应同时检查监督覆盖与验证预算，而不是只把同一模型包进更复杂harness。

下一步需在固定target、解码随机性、节点预算和runtime下比较逐token等价、任务准确率、端到端延迟及构树开销；高并发下收益可能变化。安装还依赖Python≥3.11、CUDA13、Rust及不同train/inference环境，官方snapshot不等于稳定上游版本。本次未安装或运行。关联 [[Skill-Venus]] 的执行分布监督和 [[NeuralMTI]] 的处理链对齐。

## 原始资料

> [!tldr] 本节要点
> 本节给出第一手来源与本地归档/Poster入口；原材料与本人分析分开保存。

- [方法报告](https://arxiv.org/abs/2609.39972)、[官方代码](https://github.com/inclusionAI/ubtree)、[Qwen草稿卡](https://huggingface.co/inclusionAI/Qwen3.8-27B-UBTree)、[项目页](https://www.inclusion-ai.org/ubtree/)。
- MIT草稿、目标许可需另核；官方管线图按原文CC BY4归因。src/report-source只保留非PDF源码。
- [[ubtree_poster_zh.html|中文 Poster]]。


## 完整官方家族服务结果表

> [!tldr] 本节要点
> 保留本轮官方原始表格的全部行与列；指标、分组和误差口径分别阅读，未独立复测。

| Target model | UBTree draft | Serving profile |
| --- | --- | --- |
| [Ling-3.0-tiny](https://huggingface.co/inclusionAI/Ling-3.0-tiny) | [HF model card & weights](https://huggingface.co/inclusionAI/Ling-3.0-tiny-UBTree) | 1 GPU · TP1 · 49 nodes |
| [Ling-3.0-flash](https://huggingface.co/inclusionAI/Ling-3.0-flash) | [HF model card & weights](https://huggingface.co/inclusionAI/Ling-3.0-flash-UBTree) | 4 GPUs · TP4 · 32 nodes |
| [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) | [HF model card & weights](https://huggingface.co/inclusionAI/Qwen3.8-27B-UBTree) | 8 GPUs · TP8 · 32 nodes |



| Dataset | UBTree | DFlash | DSpark |
|---|---:|---:|---:|
| GSM8K | **9.53 / 3.055× / 1376.4** | 6.57 / 2.665× / 1200.7 | 7.53 / 2.718× / 1224.7 |
| MATH-500 | **9.86 / 3.518× / 1648.2** | 5.74 / 2.643× / 1238.2 | 6.96 / 2.826× / 1323.7 |
| AIME 2025 | **8.44 / 3.152× / 1495.4** | 4.76 / 2.261× / 1072.5 | 5.37 / 2.263× / 1073.7 |
| HumanEval | **10.04 / 3.411× / 1572.9** | 6.39 / 2.770× / 1277.5 | 7.59 / 2.914× / 1344.0 |
| MBPP | **9.35 / 3.062× / 1390.8** | 5.87 / 2.473× / 1123.3 | 7.16 / 2.678× / 1216.5 |
| LiveCodeBench | **7.46 / 2.794× / 1321.0** | 4.11 / 1.948× / 921.2 | 4.84 / 2.030× / 959.8 |
| **Avg. (6 datasets)** | **9.11 / 3.165× / 1467.4** | 5.57 / 2.460× / 1138.9 | 6.57 / 2.572× / 1190.4 |



| Dataset | UBTree | DFlash | DSpark |
|---|---:|---:|---:|
| GSM8K | **9.70 / 3.227× / 903.3** | 7.44 / 2.927× / 819.2 | 8.00 / 2.899× / 811.4 |
| MATH-500 | **9.58 / 3.761× / 1127.3** | 7.07 / 3.284× / 984.4 | 7.69 / 3.252× / 974.8 |
| AIME 2025 | **8.18 / 3.497× / 1065.6** | 5.75 / 2.864× / 872.9 | 6.39 / 2.883× / 878.8 |
| HumanEval | **10.40 / 3.479× / 1004.3** | 7.79 / 3.128× / 903.1 | 8.03 / 3.014× / 870.1 |
| MBPP | **9.55 / 3.415× / 989.5** | 7.01 / 3.011× / 872.6 | 6.89 / 2.730× / 791.1 |
| LiveCodeBench | **7.53 / 3.191× / 967.4** | 5.13 / 2.543× / 771.0 | 5.53 / 2.484× / 753.2 |
| **Avg. (6 datasets)** | **9.16 / 3.428× / 1009.6** | 6.70 / 2.960× / 870.5 | 7.09 / 2.877× / 846.6 |



| Dataset | UBTree | DFlash2 |
|---|---:|---:|
| GSM8K | **7.562 / 890.98** | 4.994 / 677.64 |
| MATH-500 | **7.133 / 926.78** | 4.599 / 676.14 |
| AIME 2025 | **6.230 / 830.40** | 4.318 / 650.52 |
| HumanEval | **6.666 / 882.16** | 4.580 / 683.21 |
| MBPP | **6.175 / 804.58** | 4.760 / 695.92 |
| LiveCodeBench | **5.523 / 736.15** | 3.866 / 582.52 |
| **Avg. (6 datasets)** | **6.548 / 845.18** | 4.520 / 660.99 |



| Directory | Contents |
| --- | --- |
| `training/` | SpecForge source and UBTree recipes |
| `inference/sglang/` | SGLang fork with native UBTree support |
| `configs/serving/` | Tiny, Flash, and Qwen serving profiles |
| `models/`, `models.json` | Model cards, small configs, revisions, and hashes |
| `scripts/`, `examples/` | Install, download, check, launch, and request commands |
| `docs/` | Installation, serving, training, validation, and release guides |
| `index.html`, `static/` | Website, diagrams, logos, and demos |



## 2026-12-08 官方资料修订（非新正代）

> [!note]
> 当前卡补充 temperature=1 的670题加权汇总：UBTree有效接受长度4.943、626.90 TPS，对照DFlash2为3.931、565.67 TPS，即1.108×。原greedy六数据集算术均值845.18/660.99仍为另一口径，不能混比。共同TP8、并发1、BF16、xhigh、8192输出cap，包含prefill/thinking/answer；单次运行，未本地复测，不作为新模型。
