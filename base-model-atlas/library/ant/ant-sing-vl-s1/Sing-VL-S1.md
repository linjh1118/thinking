---
title: "Sing VL S1 — 类型化决策、候选概率与原生前向契约"
type: model-note
html_tabs: true
status: reading
created: 2026-11-11
updated: 2026-12-02
tags: [model-note, base-model, singvl]
---

> [!note] 2026-12-05官方数值修订
> 当前27B卡Vision Index从84.496改为84.2976，12,210完成/0错误不变。本文采用新值，旧src原卡保留历史；GGUF只是同权重量化格式，不加新模型或日级事件。


> [!important] 2026-12-02 当前资料修订
> 27B版本沿用同一类型化决策家族，底座为Qwen3.5-27B；不另算正代或首发事件。4B历史结果不与27B当前结果混用，首发日仍待核。


> [!important] 2026-11-20现状复核
> 当前纯文本65K padded-token批处理，带图仍逐题；权重未变。Text69.75、Vision73.7495；下文73.94与禁止batch描述属于历史较大像素/serial协议，不作当前契约。 详见[[SingVL-Batch-20261120]]。


> [!tldr]
> Sing VL S1是在Qwen3.5上构建的多模态决策模型：对文本/JSON和至多四张图片中的每个命名问题分别做一次完整前向，再从候选token logits中读出Choice、Noul或Score。它省去的是自回归输出过程，不是输入处理成本，也不是一次前向回答任意多个问题。

> [!warning] 日期、许可与报告边界
> 官方HF仓库首个权重上传提交6b8f505在2026-11-11 12:02:22北京时间，README于13:38:33更新；createdAt不作发布日期。没有独立Release Date声明，先前渠道与首次public状态未证实，Atlas只以2026-11月份线索收录“首发日待核”，不编造日级首发。卡未给license字段，不能继承Qwen底座许可结论。已读原卡、配置、model/serve/benchmark源码，未下载权重、未运行；数据、训练loss与独立报告仍不足完整报告级精读。

## 定位、接口与公开结果

> [!tldr]
> 一个决策专项family；4B是仓库型号，不据文件体积精确推导参数量。候选集合决定概率空间，输出需要连同问题定义保存。

![每个问题一次前向，手绘研读示意](src/assets/readout_handdrawn.png)

| 输出类型 | 输入约束与返回 |
|---|---|
| Choice |2–256个候选，返回候选概率和argmax标签|
| Noul |true/false命题，返回true的候选概率|
| Score |2–10个按低到高排序等级；返回零起始等级概率、legend与期望|
| 输入 |state文本或紧凑JSON，至多4张图片；一图对应一个`<image>`|
| 预算 |文本每问题≤65536 tokens；带图每问题≤10000 tokens|
| 公共图预算 |每图最多1638400 pixels；预处理含token网格对齐与BICUBIC缩放|
| 实现 |BF16、SDPA、无KV cache；官方依赖Torch2.10.0/Transformers5.13.1|

三等级概率0.1、0.3、0.6给Score=0×0.1+1×0.3+2×0.6=1.5；不是1–3等级，也不是某个候选文字的算术平均。JSON字段顺序、候选顺序、图像顺序和重写prompt都可能影响读出，不能只保留最终标签。

## 注意力、媒体与评测执行契约

> [!tldr]
> 源码声明前缀双向full attention，同时GDN保持causal；这些机制不可合写为“全网络双向”。一次前向仍要计算整段问题，多个问题循环运行。

配置为32个语言层、宽2560、FFN9216，每4层一层full attention，其余linear attention；视觉24层、宽1024、16heads、patch16、spatial merge2。加载器核对prefix_bidir、causal GDN、soft-choice-full-vocab-v2和last-valid-input-position。256个候选token须与tokenizer的单token双大写字母标签一致。

推理把完整state、instructions和候选描述拼成单轮prompt，在最后有效输入位置读出前N个候选token的logits，转float后只在这些候选上softmax。配置中训练侧标记full-vocabulary normalization，不等于运行时返回全词表概率；训练代码未公开，不能据metadata重建loss。源码将full-attention层设非causal，并用pre-hook拒绝带cache、padding或多行batch；linear GDN不随之变成双向。

图像特征在一次predict内先编码一次，各问题仍分别调用模型。`usage.input_tokens`累加每题完整输入，`output_tokens=0`只代表没有生成token，不能当作零成本。图像顺序匹配占位符；缺省自动前插，显式标记数量须等于图片数；保留控制token会被拒绝。Score等级按概率再归一化，Noul不另做概率校准。

FastAPI默认127.0.0.1、单worker与推理锁，body/file上限64MiB；服务端文件需落在指定image-root，禁止越界。这个示例是本机服务接口，不承诺生产吞吐或安全配置。benchmark固定Vision12210条与Text140178条、语料hash和模型索引hash；按ID检查分片完整、保存error/unsupported，不能删除不支持项后只报成功集合。代码可复查不等于本轮已真实跑测。

### 2026-11-13复核：GGUF分发与验证范围

官方新增GGUF仓库和SingVL collection，将既有4B模型分发为BF16、Q8_0和Q4_K_M。它沿用Choice/Noul/Score、每问题一次完整前向与最多四图的接口；不另建模型family，也不把仓库创建、collection修改时间当成新的训练代际或首发日。原family仍为2026-11月份待核。

| GGUF decoder | 卡中体积 | 共同依赖 |
|---|---:|---|
| BF16 | 8.42 GB | F16视觉projector，另0.67 GB |
| Q8_0 | 4.48 GB | 同一F16视觉projector |
| Q4_K_M | 2.71 GB | 同一F16视觉projector |

这些是README给出的分发大小；decoder体积不含共享视觉projector，精确字节与校验值链接到官方manifest，本文未下载权重验证。CPU示例面向Linux x86_64，默认context 4096且包括图像token，与上文Transformers路径的65536/10000预算分别保留，不能据此宣称所有backend窗口一致。llama.cpp适配要求full-attention层对完整输入双向、GDN继续causal，每题清空KV/recurrent state，并在最后有效输入位置读取候选logits；未运行该适配。

> [!warning] GGUF验证不能冒充完整评测
> 官方仅报告BF16/Q8_0/Q4_K_M通过9个例子、11个问题的release validation；GGUF完整公共榜单仍待发布。Text69.76、Vision73.94和140178/12210条请求属于原Transformers参考模型，不能直接填成量化版成绩或据11题宣称等精度。README链接了验证JSON、构建/协议文档与manifest，本轮只归档并阅读README，不冒充逐字段核验旁页、真实构建或实测。许可仍须核对，不能仅凭GGUF格式推导授权。

HTTP示例通过`/v1/systemone`提供决策，`/health`暴露attention/context设置，`return_details=true`可返回候选与token细节。用其产物做训练比较时应连同backend、量化类型、上下文预算及每题输入记录，避免把分发差异误归为训练收益。

## 完整成绩、反例与训练启发

> [!tldr]
> Public Text69.76与Vision73.94是Skill协议的聚合，不是所有数据集准确率。Skill/Non-Skill与排除项需要并列保留，低分项不能被总榜遮住。

官方主卡给Text对照TypeSafe Jev1.14为60.70、StartLux67.8、Perplexity60.1；Vision为73.94，对照StartLux67.90/Perplexity72.5，Jev为空。inference/README则另列AutoTrust JEV-27B-VL72.78作为独立参考，不能填进Jev1.14的空白列。两个README的命名与对照范围不同，保留原件不拼接榜单。

### Public Vision (11 datasets)

| Dataset | Non-Skill (Accuracy) | Skill |
| --- | ---: | ---: |
| CV-Bench | 87.34 | 79.12 |
| BLINK | 72.11 | 56.83 |
| RealWorldQA | 82.17 | 70.87 |
| CharXiv | 86.65 | 82.21 |
| InfographicVQA | 96.31 | 95.08 |
| Mind2Web | 87.67 | 83.56 |
| Winoground | 93.12 | 86.25 |
| KIE (CORD+FUNSD) | 95.82 | 93.12 |
| Moderation (Hateful Memes) | 71.64 | 43.28 |
| R-Bench-M | 49.77 | 39.72 |
| MMMU-Pro vision | 50.17 | 42.85 |
| **Public Vision Index** | — | **73.94** |

### Public Text (43 datasets)

| Dataset | Original metric | Non-Skill | Skill |
| --- | --- | ---: | ---: |
| BFCL | Case exact accuracy | 96.81 | 95.70 |
| ToolRet | nDCG@10 | 67.96 | 63.00 |
| API-Bank | Accuracy | 84.45 | 84.15 |
| BANKING77 | Macro-F1 | 94.00 | 93.92 |
| CLINC150+OOS | Macro-F1 | 97.03 | 97.01 |
| RouterBench † | Selected quality | 79.83 | 52.71 |
| Home appliance simulator | Case exact accuracy | 100.00 | 100.00 |
| SGD/SGD-X † | Macro-F1 | 8.33 | 0.00 |
| ContractNLI | Macro-F1 | 84.05 | 76.94 |
| ANLI | Macro-F1 | 78.29 | 67.48 |
| BPoMP \* | Accuracy | 95.18 | 90.70 |
| Humicroedit | Accuracy | 67.16 | 34.32 |
| POP909-CL \* | Accuracy | 80.60 | 79.74 |
| cfcolor \* | Accuracy | 70.14 | 44.04 |
| MMLU † | Accuracy | 82.93 | 77.24 |
| GPQA Diamond | Accuracy | 53.06 | 37.41 |
| ARC-Easy † | Accuracy | 99.03 | 98.71 |
| ARC-Challenge † | Accuracy | 96.25 | 95.00 |
| WinoGrande | Accuracy | 89.82 | 79.64 |
| HellaSwag | Accuracy | 96.48 | 95.31 |
| GSM8K | Accuracy | 73.84 | 68.68 |
| ChessBench | Accuracy | 26.88 | 20.36 |
| MuSR | Accuracy | 65.82 | 45.66 |
| SATA-Bench | Case exact accuracy | 53.88 | 53.27 |
| SimpleBench † | Accuracy | 50.00 | 40.00 |
| BRIGHT | nDCG@10 | 47.51 | 40.62 |
| Amazon ESCI | Macro-F1 | 60.74 | 50.75 |
| ACOS | Per-review F1 | 64.56 | 63.43 |
| FinEntity | Macro-F1 | 95.19 | 92.93 |
| iSarcasmEval | Sarcasm F1 (A · English) | 64.98 | 54.95 |
| VAST | Macro-F1 | 79.69 | 69.53 |
| NLI4CT | Macro-F1 | 86.41 | 73.56 |
| CRUXEval | Accuracy | 78.07 | 65.21 |
| CLadder | Accuracy | 94.72 | 89.44 |
| HLE | Accuracy | 12.77 | 0.00 |
| Habermas Machine | Accuracy | 63.60 | 47.18 |
| PhishNChips | Accuracy | 85.55 | 71.10 |
| MMLU-Pro | Accuracy | 68.40 | 64.46 |
| BBH | Accuracy | 88.61 | 83.49 |
| RAGTruth | Hallucinated-class F1 | 83.49 | 65.77 |
| HoVer | Accuracy | 89.25 | 78.50 |
| When2Call MCQ | Accuracy | 90.61 | 87.48 |
| New Yorker caption matching | Accuracy | 80.49 | 75.61 |
| **Public Text Index** | **Weighted aggregate** | **77.26** | **69.76** |

† Decision Index reports these datasets separately and excludes them from the Text Index.



> [!warning] 概率与汇总边界
> Text Non-Skill聚合77.26与Skill69.76不同。†标记的RouterBench、SGD、MMLU、ARC和SimpleBench等按原卡排除规则处理；表内原样保留。Skill HLE0、SGD0与Moderation43.28是明确弱项。没有原始公开run产物、完整skill映射与校准曲线，不把候选softmax当作现实正确概率，也不声称重现分数。

> [!insight]
> 类型化输出适合作为固定输入与可验证选择上的训练接口，但输入证据、候选顺序与问题定义要随trace保存。对训练比较应分别测标签质量、候选概率的Brier/校准、拒答/unsupported覆盖率与总输入计算量；不能把格式稳定性当作任务理解，也不能把本模型单次前向协议套成通用工具Agent harness。

- [官方HF卡](https://huggingface.co/inclusionAI/SingVL_S1_4B)
- [本轮固定版本推理源码](https://huggingface.co/inclusionAI/SingVL_S1_4B/tree/93f15cd61c1cf417d9cb2631f6be2df13510829e/inference)
- [权重上传提交，仅用于版本时间线](https://huggingface.co/inclusionAI/SingVL_S1_4B/commit/6b8f50556d454a2f0720ad6682411d1b970d5ccf)
- [官方GGUF模型卡 · 分发与有限验证](https://huggingface.co/inclusionAI/SingVL_S1_4B_GGUF)
- [[sing_vl_s1_poster_zh.html|中文Poster]]


## 2026-12-02 本轮核验与更新

27B每问题一次完整前向，full-attention双向而GDN仍causal，最后输入位置读取候选token logits；不生成解释文本。Choice/Noul/Score和最多4图沿用，Score期望仍用零起始等级，不是校准置信度。当前公共协议Scheme1v2、BF16 SDPA、原始顺序、T1；文本65536/带图10000 tokens，单图面积65536–1806336。这与4B旧像素上限分别记录。

Decision Index 0.3：Text **74.50**，140178完成/0错误；Vision **84.2976**，12210完成/0错误。零错误指执行覆盖，不是答案全对。完整表含11视觉/43文本行，七项†独立报告且排除Text Index，不能把全部43项简单平均。HLE13.17、其Skill0.00，MMMU-Pro61.39、R-BenchM63.16说明弱项仍存在。训练loss/详细数据及独立复测仍缺。

文本可按question batching，图像顺序与标记一一对应；无标记时前插。80GB是短示例建议，不能保证65K长输入显存。量化分发和27B不同尺寸都合并原家族。候选softmax随候选定义改变，不直接等于现实事件概率。

关联 [[singvl_27b_poster_zh.html|27B中文Poster]]。以下是本轮原卡完整表，**列名与Skill列原样保留**：

| Panel | Public Index | Completed requests | Inference errors |
| --- | ---: | ---: | ---: |
| Text | **74.50** | 140,178 | 0 |
| Vision | **84.2976** | 12,210 | 0 |



| Benchmark | Accuracy | Skill |
| --- | ---: | ---: |
| CV-Bench | 90.09 | 83.65 |
| BLINK | 89.18 | 83.25 |
| RealWorldQA | 88.62 | 81.41 |
| CharXiv | 88.91 | 85.21 |
| InfographicVQA | 99.18 | 98.91 |
| Mind2Web | 95.68 | 94.24 |
| Winoground | 95.50 | 91.00 |
| KIE (CORD+FUNSD) | 96.47 | 94.19 |
| Moderation (Hateful Memes) | 85.08 | 70.16 |
| R-Bench-M | 63.16 | 55.78 |
| MMMU-Pro vision | 61.39 | 55.71 |



| Benchmark | Original metric | Raw | Skill |
| --- | --- | ---: | ---: |
| BFCL | case exact accuracy | 97.40 | 96.49 |
| ToolRet | nDCG@10 | 73.01 | 68.84 |
| API-Bank | accuracy | 86.81 | 86.56 |
| BANKING77 | macro-F1 | 94.79 | 94.72 |
| CLINC150+OOS | macro-F1 | 96.93 | 96.91 |
| RouterBench † | selected quality (quality objective) | 79.64 | 52.26 |
| Home appliance simulator | case exact accuracy | 100.00 | 100.00 |
| SGD/SGD-X † | macro-F1 | 60.41 | 34.13 |
| ContractNLI | macro-F1 | 86.67 | 80.72 |
| ANLI | macro-F1 | 81.98 | 73.01 |
| BPoMP | accuracy | 99.50 | 99.01 |
| Humicroedit | accuracy | 68.84 | 37.67 |
| POP909-CL | accuracy | 84.83 | 84.71 |
| cfcolor | accuracy | 74.10 | 48.21 |
| MMLU † | accuracy | 89.80 | 86.40 |
| GPQA Diamond | accuracy | 64.29 | 52.38 |
| ARC-Easy † | accuracy | 99.41 | 99.21 |
| ARC-Challenge † | accuracy | 97.35 | 96.47 |
| WinoGrande | accuracy | 95.74 | 91.48 |
| HellaSwag | accuracy | 98.48 | 97.97 |
| ChessBench | accuracy | 29.62 | 23.35 |
| MuSR | accuracy | 95.08 | 92.18 |
| SATA-Bench | case exact accuracy | 54.55 | 53.95 |
| SimpleBench † | accuracy | 70.00 | 64.00 |
| BRIGHT | nDCG@10 | 49.39 | 42.74 |
| Amazon ESCI | macro-F1 | 63.45 | 54.15 |
| ACOS | per-review F1 | 64.49 | 63.35 |
| FinEntity | macro-F1 | 93.65 | 90.66 |
| iSarcasmEval | Sarcasm F1 · track A, English | 70.61 | 62.19 |
| VAST | macro-F1 | 82.37 | 73.56 |
| NLI4CT | macro-F1 | 88.48 | 77.59 |
| CRUXEval | accuracy | 91.05 | 85.80 |
| CLadder | accuracy | 96.30 | 92.60 |
| HLE | accuracy | 13.17 | 0.00 |
| Habermas Machine | accuracy | 64.56 | 48.56 |
| GSM8K | accuracy | 84.84 | 82.01 |
| PhishNChips phishing decisions | accuracy | 80.25 | 60.50 |
| MMLU-Pro | accuracy | 80.20 | 77.73 |
| BBH fixed-option tasks | accuracy | 93.21 | 90.16 |
| RAGTruth response-level hallucination | F1 on hallucinated class | 85.12 | 69.15 |
| HoVer claim verification | accuracy | 90.77 | 81.54 |
| When2Call MCQ | accuracy | 90.42 | 87.23 |
| New Yorker caption matching | accuracy | 88.45 | 85.56 |

