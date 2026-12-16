---
title: "Yuanbao Reranker：检索监督、结构裁剪与前缀恢复"
type: model-note
release: "2026-12（归档月；首发日待核）"
year: 2026
url: "https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-2B"
tags: [model-note, base-model, hunyuan, reranker, distillation]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-03
updated: 2026-12-16
---

# Yuanbao Reranker：检索监督、结构裁剪与前缀恢复

> [!tldr]
> v1 先通过有文档依据的合成数据和偏好蒸馏改善相关性；v1.5 再裁剪 FFN / GQA 宽度，保留完整深度恢复训练，最后静态导出较浅的前缀。发布的0.410B和2.370B模型分别损失1.46和2.04个五面板平均分；不是“无损压缩”。

> [!warning] 来源与首发缺口
> 已亲读三个 v1 卡、两个 v1.5 卡、两份官方 README 的方法、配置和完整对照表。另行训练文档抓取超时，未把 README 外的细节当作已读。五个尺寸共一个重排专项族；仓库创建/修改和本轮发现时间不作正式首发日。没有运行模型、下载权重或第三方合成数据。

## 12/16官方输入格式更正

> [!warning] 当前v1.5复现必须采用新卡格式
> 两张官方v1.5卡本轮明确：标签加空think块是训练监督序列的一部分，服务把该块喂回prompt，读取后续yes/no概率。四换行替代或删除标签会改变token序列与评分，不能继续套用早期v1示例。所有8192结果以官方当前格式为准；示例概率不是独立benchmark。

这次是文档/接口勘误，不是新权重发布。原12月归档月与首发待核状态保留；旧快照保存，新卡在src/updates/2026-12-16。

## 打分接口与v1数据路线

> [!tldr]
> 对每个 query-document 做一次 pointwise forward，输出 yes/no 的相对概率。分数适合排序，不是经校准的事实为真概率。

![手绘压缩顺序：完整深度恢复之后才删后缀，非本次训练](src/assets/handdrawn-method.png)

v1 源于 dense Qwen3，0.596B /4.022B /约8B，8K上下文。instruction 指明相关性规则；法律检索、代码检索与网页问答不能默认同一句规则。早期v1快照示例使用四换行cue；它不能用作当前v1.5的服务格式。12/16官方v1.5卡明确要求 `<Instruct>` / `<Query>` / `<Document>` 标签及 `<think>\n\n</think>\n\n` assistant前缀。取attention mask定位的最后真实token，而非固定索引-1；正确position ids下左右padding均可，截断、yes/no token id仍影响复现。margin 经 sigmoid 与二 token softmax 单调一致，但改模型后原绝对阈值不一定沿用。

v1 README 描述 document-grounded answer-first synthesis，按 query 类型引导、teacher核验、去重、源/长度配额；约2.75M groups，正负1:3。teacher差距>1用于 hard-negative分层；bounded minimum-gap hinge 不无限拉大差距，Adaptive LERP 在层级合并模型，合并后无额外在线教师。并非每个环节已有公开可复建数据；原始数据、teacher输出和源权重仍不足。

![官方v1训练路线原图](src/assets/fig2_pipeline.png)

权重模型卡标记自定义 Tencent Yuanbao Reranker License，完整许可条款本轮未精读；不能因为底座Qwen的Apache2就推断新权重适用相同许可。

## v1.5：宽度裁剪、完整深度恢复、静态导出

> [!tldr]
> 训练时不立刻删除后缀层，先让保留前缀对齐完整模型；省算主要发生在导出后的推理，不能按最终层数推断训练成本。

WANDA 以 activation RMS × weight norm 选 FFN 通道；SparseGPT 使用 OBS/least-squares 修正。GQA 按完整 KV 组裁剪以保留分组比例；depth取前缀，不是逐层重要性搜索。恢复损失组合 full-depth CE、0.1 rank KD，与 prefix rank、0.02 MSE、0.08 Bernoulli KL；对冲突/接近平手 pair mask，min-gap hinge 设上限。rank项对尺度较稳健，MSE/KL则固定分数尺度，两者目的不同。

| 发布模型 | 源实际参数 | 导出实际参数 | 深度 | FFN I | Q / KV heads | 五面板平均 |
|---|---:|---:|---|---|---|---:|
| v1.5 0.4B | 0.596B | 0.410B | 28→18 | 3072→2560 | 16 /8不变 | 69.50 |
| v1.5 2B | 4.022B | 2.370B | 36→24 | 9728→8192 | 32/8→24/6，组比4 | 71.59 |

小模型 hidden1024，大模型 hidden2560 保留；没有推理 mask 或稀疏内核。最终 export 复制前缀张量并检查输出等价，不是再训练一步。完整深度 early-exit 模型和静态较浅 checkpoint 是不同交付物。

## 质量、速度和因果归因

> [!tldr]
> 固定 Qwen3-Embedding0.6B Top100、MTEB1.38.9、FP16、nDCG@10×100；五面板是面板平均，不能解释为所有任务等权准确率。

0.4B相对v1 70.96→69.50，Code78.44→75.19；2B相对v1 73.63→71.59。2.527B I+L 72.14→2.370B I+H+L71.59，再省约6.2%参数损失0.55分。同形状Qwen目标为69.10 /70.67，而Yuanbao为69.50 /71.59，仅为观测差值；剪枝、额外SFT、teacher和训练数据不是受控单变量消融。

1.49×延迟改善来自同形状 Qwen3 4B 目标，在 FiQA Top100、batch1、eager SDPA、单加速器设置，4258.3→2861.8ms；不是直接测已发布 Yuanbao checkpoint。T2048 时decoder FLOPs保留54.20%也不是端到端吞吐的等比例保证。原实验ZeRO2/FA2，公开恢复路径DDP/SDPA，框架差异需冻结后复测。基线分数是已有报告值，不是这次全部重跑；每配置单次run，没有显著性证据。

## 研究判断与材料边界

> [!insight]
> 对 Agent 检索链，真正需优化的是固定候选召回后的证据排序与最终任务成功率。把误检文件加入Workspace会放大后续推理成本；应同时比较候选 recall、nDCG、逐query延迟和答案证据正确率。压缩模型的排序阈值需重新校准，并检查长文档截断位置及代码任务退化。

建议设置原v1、同预算重训、仅裁宽、裁宽+恢复、再删前缀五组；同一source/teacher/data预算，记录训练和推理总成本。当前没有完整训练数据/未合并teacher、full-width恢复对照和多seed，不作“结构裁剪自身提升质量”的结论。

- [S1 v1 原始仓库](https://github.com/Yuanbao-Search/Yuanbao-Reranker)
- [S2 v1.5 原始仓库](https://github.com/Tencent/Tencent-Yuanbao-Reranker-v1.5)
- [S3 v1.5 0.4B](https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-0.4B)
- [S4 v1.5 2B](https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-2B)
- [S5 v1 0.6B](https://huggingface.co/Yuanbao-Search/Yuanbao-Reranker-0.6B)

## 相关研究与可视化

> [!insight]
> 模型权重、调用它的工具协议、外围工作流和最终业务结果需要分别验收。发布与参数变化只能证明交付范围，不能代替同条件的训练前后比较。

关联：[[Topics/13_base_model/ByteDance_Seed/Variants/260829_GenFirst/GenFirst|GenFirst]] · [[Topics/13_base_model/Ant_Ling/Variants/2612_UBTree/UBTree-Family|UBTree]]。这些是方法对照，不暗示同一任务或可直接比较分数。

> 📊 相关可视化: [[Topics/13_base_model/Tencent_Hunyuan/Variants/2612_Yuanbao_Reranker/yuanbao_reranker_poster_zh.html|中文 Poster]]

## 官方完整表格附录

> [!tldr]
> 以下保留所读一手材料的全部Markdown表格，包含较差结果。表格是官方报告，未独立复测；当前checkpoint、旧版本和协议差异按正文解释。

### yuanbao-v1-readme.md

| Model | Parameters | Layers | Context Length | Five-Panel Avg. | Hugging Face Checkpoint |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Yuanbao-Reranker-0.6B** | 0.6B | 28 | 8,192 | **70.96** | [`Yuanbao-Search/Yuanbao-Reranker-0.6B`](https://huggingface.co/Yuanbao-Search/Yuanbao-Reranker-0.6B) |
| **Yuanbao-Reranker-4B** | 4B | 36 | 8,192 | **73.63** | [`Yuanbao-Search/Yuanbao-Reranker-4B`](https://huggingface.co/Yuanbao-Search/Yuanbao-Reranker-4B) |
| **Yuanbao-Reranker-8B** | 8B | 36 | 8,192 | **74.21** | [`Yuanbao-Search/Yuanbao-Reranker-8B`](https://huggingface.co/Yuanbao-Search/Yuanbao-Reranker-8B) |

| Retrieval Scenario | Recommended `instruction` |
| :--- | :--- |
| **General Web Search & RAG (Default)** | `Given a web search query, retrieve relevant passages that answer the query` |
| **Chinese Web Passage Retrieval** | `Given a Chinese search query, retrieve web passages that answer the question` |
| **Long-Document Retrieval (up to 8K)** | `Given a web search query, retrieve relevant passages that answer the query` |
| **Natural Language to Code Search** | `Given a code comment, retrieve the code snippet corresponding to that comment.` |
| **Technical & Coding QA** | `Given a question about coding, retrieval code or passage that can solve user's question` |
| **Fact & Claim Verification** | `Given a claim, retrieve documents that support or refute the claim` |
| **Legal Statute & Case Retrieval** | `Identifying the most relevant statutes for a given situation` |

| Model | Params (Act. / Tot.) | CMTEB-R | MMTEB-R | BEIR | MLDR | MTEB-Code | **Avg.** |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| *Sub-1B Compact Models (< 1B Active)* | | | | | | | |
| mxbai-rerank-base-v2 | 0.5B | 69.77 | 59.04 | 58.22 | 42.99 | 68.01 | 59.61 |
| bge-reranker-v2-m3 | 0.57B | 72.14 | 58.27 | 55.48 | 59.41 | 41.34 | 57.33 |
| Querit-Reranker-A0.4B | 0.43B / 4.92B | 70.44 | 61.42 | 57.78 | 56.55 | 65.78 | 62.39 |
| KaLM-Reranker-Nano-R2 | 0.27B / 0.79B | 70.00 | 62.26 | 58.47 | 66.13 | 65.38 | 64.45 |
| jina-reranker-v3.5 | 0.6B | 73.96 | 66.71 | **61.32** | 65.01 | 73.90 | 68.18 |
| Qwen3-Reranker-0.6B | 0.6B | 71.43 | 65.61 | 59.61 | 66.89 | 73.03 | 67.32 |
| **Yuanbao-Reranker-0.6B** | **0.6B** | **75.60** | **70.49** | 61.30 | **68.94** | **78.44** | **70.96** |
| *Mid-Sized Models (1B–4B Active)* | | | | | | | |
| KaLM-Reranker-Small-R2 | 1B / 2.12B | 73.18 | 64.17 | 60.90 | 67.29 | 69.09 | 66.93 |
| mxbai-rerank-large-v2 | 1.54B | 72.09 | 64.74 | 60.23 | 54.25 | 72.78 | 64.82 |
| bge-reranker-v2-gemma | 2.51B | 72.35 | 65.89 | 60.29 | 47.30 | 64.26 | 62.02 |
| Querit-Reranker-Dense-4B | 4B | 73.02 | 66.55 | 59.87 | 49.98 | 73.76 | 64.64 |
| KaLM-Reranker-Large-R2 | 4B / 7.51B | 75.58 | 66.86 | 62.72 | 69.72 | 73.75 | 69.73 |
| Qwen3-Reranker-4B | 4B | 76.05 | 71.29 | 63.66 | 69.35 | 80.33 | 72.13 |
| **Yuanbao-Reranker-4B** | **4B** | **78.31** | **74.08** | **64.74** | **70.04** | **80.98** | **73.63** |
| *Large Models (8B)* | | | | | | | |
| Qwen3-Reranker-8B | 8B | 77.61 | 70.90 | 64.74 | 69.63 | 80.50 | 72.68 |
| **Yuanbao-Reranker-8B** | **8B** | **78.99** | **74.84** | **65.51** | **70.12** | **81.58** | **74.21** |

| Model | CMTEB-R | MMTEB-R | BEIR | MLDR | MTEB-Code | **Avg.** |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen3-Reranker-0.6B | 71.16 | 67.55 | 60.30 | 63.25 | 72.90 | 67.03 |
| **Yuanbao-Reranker-0.6B** | **75.41** | **74.81** | **61.68** | **65.29** | **78.15** | **71.07** (+4.03) |
| Qwen3-Reranker-4B | 75.74 | 73.18 | 64.24 | **66.01** | 79.92 | 71.82 |
| **Yuanbao-Reranker-4B** | **78.11** | **81.82** | **65.33** | 65.98 | **80.60** | **74.37** (+2.55) |
| Qwen3-Reranker-8B | 77.39 | 72.87 | 65.37 | 65.74 | 80.13 | 72.30 |
| **Yuanbao-Reranker-8B** | **78.76** | **81.21** | **66.02** | **66.24** | **81.15** | **74.68** (+2.37) |

### yuanbao-readme.md

| Model | Parameters | Hub |
| :--- | ---: | :--- |
| Yuanbao-Reranker v1.5 0.4B | 0.410B | [tencent/Tencent-Yuanbao-Reranker-v1.5-0.4B](https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-0.4B) |
| Yuanbao-Reranker v1.5 2B | 2.370B | [tencent/Tencent-Yuanbao-Reranker-v1.5-2B](https://huggingface.co/tencent/Tencent-Yuanbao-Reranker-v1.5-2B) |

| Axis | Removed | Field that changes |
| :--- | :--- | :--- |
| **I** — FFN width | activation channels (`gate`/`up` rows, `down` columns) | `intermediate_size` |
| **H** — attention heads | KV head groups, `n_q = G * n_kv` preserved | `num_key_value_heads` |
| **L** — layers | decoder blocks after the retained prefix (always a contiguous prefix) | `num_hidden_layers` |

| Goal | `ee.layer_indices` | Export |
| :--- | :--- | :--- |
| depth pruning | the retained prefix, e.g. `[23]` | `--depth 24` |
| early exit at serving time | several depths, e.g. `[23, 27, 31]` | keep full depth |

| Model | Params (B) | CMT | MMT | BEIR | MLDR | Code | **Avg.** | Δ |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| *Qwen3-Reranker-0.6B* | | | | | | | | |
| Base | 0.596 | 71.43 | 65.61 | 59.61 | 66.89 | 73.03 | 67.32 | — |
| **I+L: I2560, L18** | **0.410** | **74.33** | **68.88** | 59.15 | **67.75** | **75.37** | **69.10** | **+1.78** |
| **I+H+L: Q12/KV6** | **0.382** | 73.65 | 67.74 | 58.56 | 67.85 | 72.48 | 68.06 | +0.74 |
| *Yuanbao-Reranker-0.6B* | | | | | | | | |
| Base | 0.596 | 75.60 | 70.49 | 61.30 | 68.94 | 78.44 | 70.96 | — |
| **I+L: I2560, L18** | **0.410** | 75.32 | 69.42 | 59.53 | 68.05 | 75.19 | 69.50 | −1.46 |
| **I+H+L: Q12/KV6** | **0.382** | 74.77 | 68.67 | 59.09 | 67.64 | 74.31 | 68.90 | −2.06 |
| *Qwen3-Reranker-4B* | | | | | | | | |
| Base | 4.022 | 76.05 | 71.29 | 63.66 | 69.35 | 80.33 | 72.13 | — |
| **I+L: I8192, L24** | **2.527** | **77.28** | **72.13** | 62.72 | 68.27 | 79.41 | **71.96** | **−0.17** |
| **I+H+L: Q24/KV6** | **2.370** | 75.70 | 70.84 | 61.82 | 68.02 | 76.95 | 70.67 | −1.46 |
| *Yuanbao-Reranker-4B* | | | | | | | | |
| Base | 4.022 | 78.31 | 74.08 | 64.74 | 70.04 | 80.98 | 73.63 | — |
| **I+L: I8192, L24** | **2.527** | 77.23 | 72.54 | 62.91 | 68.86 | 79.15 | **72.14** | **−1.49** |
| **I+H+L: Q24/KV6** | **2.370** | 77.05 | 72.27 | 62.73 | 67.61 | 78.28 | 71.59 | −2.04 |
| *mxbai-rerank-base-v2 (Qwen2)* | | | | | | | | |
| Base | 0.494 | 69.77 | 59.04 | 58.22 | 42.99 | 68.01 | 59.61 | — |
| **I+L: I4096, L14** | **0.316** | **73.49** | **67.38** | 57.81 | **64.55** | **71.21** | **66.89** | **+7.28** |
| *bge-reranker-v2-gemma* | | | | | | | | |
| Base | 2.506 | 72.35 | 65.89 | 60.29 | 47.30 | 64.26 | 62.02 | — |
| **I+L: I12288, L14** | **1.713** | **74.64** | **69.43** | 58.66 | 46.34 | **72.05** | **64.22** | **+2.20** |

| Configuration | Params (B) | CMT | MMT | BEIR | MLDR | Code | Avg. |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Unmerged v1 reference | 0.596 | 75.76 | 69.90 | 60.61 | 68.34 | 77.53 | 70.43 |
| Direct truncation | 0.382 | 74.29 | 68.02 | 58.78 | 64.85 | 74.19 | 68.03 |
| Prefix supervision | 0.382 | 74.77 | 68.67 | 59.09 | 67.64 | 74.31 | 68.90 |
| Difference | — | +0.48 | +0.65 | +0.31 | +2.79 | +0.12 | +0.87 |

| Configuration | Params (B) | CMT | MMT | BEIR | MLDR | Code | Avg. | Δ |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Base | 0.596 | 71.43 | 65.61 | 59.61 | 66.89 | 73.03 | 67.32 | — |
| I-only: I2560, L28 | 0.552 | 75.05 | 69.79 | 60.42 | 67.70 | 77.01 | 70.00 | +2.68 |
| L-only: I3072, L18 | 0.438 | 74.77 | 69.16 | 59.22 | 67.84 | 76.07 | 69.41 | +2.09 |
| I+L: I2560, L18 | 0.410 | 74.33 | 68.88 | 59.15 | 67.75 | 75.37 | 69.10 | +1.78 |

| Tokens | Cand. batch | Base (ms) | I+L (ms) | Speedup |
| ---: | ---: | ---: | ---: | ---: |
| 512 | 1 | 14.07 | 9.98 | 1.41 |
| 2048 | 32 | 42.43 | 30.87 | 1.37 |
| 8192 | 32 | 233.0 | 164.2 | 1.42 |

| Source | Cand. batch | Base | I+L | I+H+L | I+L | I+H+L |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| | | | | | *speedup* | *speedup* |
| Qwen3-0.6B | 1 | 2648.9 | 1925.0 | 1870.5 | 1.38 | 1.42 |
| Qwen3-0.6B | 8 | 1429.1 | 1039.0 | 940.7 | 1.38 | 1.52 |
| Qwen3-4B | 1 | 4258.3 | 3008.5 | 2861.8 | 1.42 | 1.49 |
| Qwen3-4B | 8 | 5133.7 | 3463.6 | 3204.6 | 1.48 | 1.60 |
