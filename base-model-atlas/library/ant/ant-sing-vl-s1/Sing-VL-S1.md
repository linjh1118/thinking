---
title: "Sing VL S1 — 类型化决策、候选概率与原生前向契约"
type: model-note
html_tabs: true
status: reading
created: 2026-11-11
updated: 2026-12-17
tags: [model-note, base-model, singvl]
---

> [!important] 2026-12-17：27B现况，以本段替代旧像素预算和Vision成绩
> 官方当前Text75.76（140178/140178请求），Vision84.3352（12210/12210请求）；旧84.5116是此前结果快照，不能继续标为当前。当前Vision用native predictor，每图最多1638400pixels/1600视觉tokens，8个PPU-ZW810E worker，每设备一次请求；不是旧2359296pixels协议。权重变化未证，不新增模型/首发事件。当前27B卡标Apache-2.0，不能反推旧4B许可。

## 12/17当前27B公开跑测：协议与完整分项

Text：Scheme1v2、16个PPU-ZW810E worker，Torch2.9.0/Transformers5.2.0；Vision：native predictor、8个PPU-ZW810E worker，Torch2.10.0/Transformers5.13.1/flash-linear-attention0.5.2。候选原顺序、temperature1、每问题一次forward；一个请求内独立问题按长度分桶批处理，各题不相互注意。text每prompt65536、含图每prompt10000、每请求≤4图/choice≤256候选，与65536 padded-token批预算分开。

公开结果revision=`ced7ce0232967486f5fb47061e25158c186dc188`。每请求延迟Text均值785.5ms/中位229.9ms/P80499.6ms，Vision653.2/534.6/955.5ms；这些是不同面板的分布，不能据均值称视觉比文本普遍更快。维护者单RTXPRO6000延迟测试是另一口径，不把PPU结果当其门槛验收。

以下为当前官方卡11个视觉基准与43个文本基准完整表，Accuracy/Raw和Skill不能混用。†标记项不进入TextIndex；HLE原始17.17、Skill.91等弱项原样保留。不是本轮重跑。

### Vision (11 benchmarks)

| Benchmark | Accuracy | Skill |
| --- | ---: | ---: |
| CV-Bench | 90.48 | 84.30 |
| BLINK | 88.66 | 82.44 |
| RealWorldQA | 87.27 | 79.19 |
| CharXiv | 88.16 | 84.21 |
| InfographicVQA | 99.59 | 99.45 |
| Mind2Web | 95.79 | 94.38 |
| Winoground | 95.50 | 91.00 |
| KIE (CORD+FUNSD) | 96.55 | 94.32 |
| Moderation (Hateful Memes) | 85.49 | 70.98 |
| R-Bench-M | 63.61 | 56.32 |
| MMMU-Pro vision | 61.04 | 55.32 |

### Text (43 benchmarks)

| Benchmark | Original metric | Raw | Skill |
| --- | --- | ---: | ---: |
| BFCL | case exact accuracy | 97.70 | 96.89 |
| ToolRet | nDCG@10 | 73.14 | 68.98 |
| API-Bank | accuracy | 86.42 | 86.16 |
| BANKING77 | macro-F1 | 94.09 | 94.01 |
| CLINC150+OOS | macro-F1 | 97.71 | 97.70 |
| RouterBench † | selected quality (quality objective) | 79.67 | 52.33 |
| Home appliance simulator | case exact accuracy | 94.32 | 94.32 |
| SGD/SGD-X † | macro-F1 | 71.42 | 52.45 |
| ContractNLI | macro-F1 | 87.09 | 81.33 |
| ANLI | macro-F1 | 82.79 | 74.22 |
| BPoMP | accuracy | 99.31 | 98.61 |
| Humicroedit | accuracy | 69.56 | 39.12 |
| POP909-CL | accuracy | 85.81 | 85.70 |
| cfcolor | accuracy | 73.38 | 46.76 |
| MMLU † | accuracy | 90.34 | 87.12 |
| GPQA Diamond | accuracy | 67.35 | 56.46 |
| ARC-Easy † | accuracy | 99.37 | 99.16 |
| ARC-Challenge † | accuracy | 97.61 | 96.81 |
| WinoGrande | accuracy | 97.16 | 94.32 |
| HellaSwag | accuracy | 98.59 | 98.12 |
| ChessBench | accuracy | 30.52 | 24.33 |
| MuSR | accuracy | 93.35 | 89.43 |
| SATA-Bench | case exact accuracy | 53.58 | 52.96 |
| SimpleBench † | accuracy | 60.00 | 52.00 |
| BRIGHT | nDCG@10 | 50.40 | 43.89 |
| Amazon ESCI | macro-F1 | 64.26 | 55.17 |
| ACOS | per-review F1 | 67.28 | 66.23 |
| FinEntity | macro-F1 | 93.71 | 90.75 |
| iSarcasmEval | see separate subtask tracks | 71.49 | 63.32 |
| VAST | macro-F1 | 82.26 | 73.39 |
| NLI4CT | macro-F1 | 88.44 | 77.51 |
| CRUXEval | accuracy | 91.75 | 86.92 |
| CLadder | accuracy | 97.70 | 95.40 |
| HLE | accuracy | 17.17 | 0.91 |
| Habermas Machine | accuracy | 62.89 | 46.14 |
| GSM8K | accuracy | 83.21 | 80.09 |
| PhishNChips phishing decisions | accuracy | 90.80 | 81.60 |
| MMLU-Pro | accuracy | 81.30 | 78.97 |
| BBH fixed-option tasks | accuracy | 96.53 | 94.97 |
| RAGTruth response-level hallucination | F1 on hallucinated class | 85.02 | 68.94 |
| HoVer claim verification | accuracy | 90.90 | 81.80 |
| When2Call MCQ | accuracy | 92.69 | 90.25 |
| New Yorker caption matching | accuracy | 95.64 | 94.55 |

† Decision Index reports these benchmarks separately and excludes them from the Text Index.



[当前官方27B卡](https://huggingface.co/inclusionAI/SingVL_S1_27B)与[原生复现指南](https://huggingface.co/inclusionAI/SingVL_S1_27B/blob/main/inference/DECISION_INDEX.md)已归档`src/updates/2026-12-17/`。本轮没有下载权重、执行安装/推理、停止任何已有评测，未独立核对全部原始预测和scorer输出；因此不能说本地验证了该分数。下方4B/旧27B历史材料保留并按其原日期阅读。

> [!note] 历史快照：2026-12-11 官方协议与结果修订（由下述12/17现况替代）
> 27B当前Text75.76、Vision84.5116；图像预算提高到64–2304 tokens / 65536–2359296 pixels。旧1806336默认值仍是adapter默认，复现新Vision需显式image_max_pixels=2359296。此前74.50/84.2976为旧协议快照，不与新结果合并。权重更新未证，不加新模型/首发事件。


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


## 2026-12-11 当前完整公开成绩

Scheme1 v2、BF16 SDPA、每问题一次前向、原候选顺序、温度1；Text65536/ Vision10000 tokens。当前Vision改为64–2304图像tokens，对应65536–2359296像素（32像素merge grid），adapter默认仍1806336，必须显式传image_max_pixels=2359296。协议变动伴随结果重报，不据README改字断言新检查点。

Text75.76 / Vision84.5116，140178 / 12210请求全部完成、0执行错误；不表示答案全对。43文本项中的†单独报告且不进入Text Index，不能简单平均43项。HLE17.17仍只有Skill.91；SimpleBench70→60、BLINK89.18→88.66等回落保留在旧快照，不把新协议称逐项胜出。训练配方、loss、许可声明与首发认证仍缺，未本地跑测。

下列全部原卡表保留指标名、Skill、排除标记和所有行；12/2旧表已保存为src中的历史阅读快照。

| Panel | Public Index | Completed requests | Inference errors |
| --- | ---: | ---: | ---: |
| Text | **75.76** | 140,178 | 0 |
| Vision | **84.5116** | 12,210 | 0 |

| Benchmark | Accuracy | Skill |
| --- | ---: | ---: |
| CV-Bench | 90.33 | 84.05 |
| BLINK | 88.66 | 82.44 |
| RealWorldQA | 87.78 | 80.02 |
| CharXiv | 88.53 | 84.71 |
| InfographicVQA | 99.59 | 99.45 |
| Mind2Web | 96.20 | 94.93 |
| Winoground | 95.75 | 91.50 |
| KIE (CORD+FUNSD) | 96.43 | 94.12 |
| Moderation (Hateful Memes) | 85.33 | 70.65 |
| R-Bench-M | 63.16 | 55.78 |
| MMMU-Pro vision | 62.37 | 56.84 |

| Benchmark | Original metric | Raw | Skill |
| --- | --- | ---: | ---: |
| BFCL | case exact accuracy | 97.70 | 96.89 |
| ToolRet | nDCG@10 | 73.14 | 68.98 |
| API-Bank | accuracy | 86.42 | 86.16 |
| BANKING77 | macro-F1 | 94.09 | 94.01 |
| CLINC150+OOS | macro-F1 | 97.71 | 97.70 |
| RouterBench † | selected quality (quality objective) | 79.67 | 52.33 |
| Home appliance simulator | case exact accuracy | 94.32 | 94.32 |
| SGD/SGD-X † | macro-F1 | 71.42 | 52.45 |
| ContractNLI | macro-F1 | 87.09 | 81.33 |
| ANLI | macro-F1 | 82.79 | 74.22 |
| BPoMP | accuracy | 99.31 | 98.61 |
| Humicroedit | accuracy | 69.56 | 39.12 |
| POP909-CL | accuracy | 85.81 | 85.70 |
| cfcolor | accuracy | 73.38 | 46.76 |
| MMLU † | accuracy | 90.34 | 87.12 |
| GPQA Diamond | accuracy | 67.35 | 56.46 |
| ARC-Easy † | accuracy | 99.37 | 99.16 |
| ARC-Challenge † | accuracy | 97.61 | 96.81 |
| WinoGrande | accuracy | 97.16 | 94.32 |
| HellaSwag | accuracy | 98.59 | 98.12 |
| ChessBench | accuracy | 30.52 | 24.33 |
| MuSR | accuracy | 93.35 | 89.43 |
| SATA-Bench | case exact accuracy | 53.58 | 52.96 |
| SimpleBench † | accuracy | 60.00 | 52.00 |
| BRIGHT | nDCG@10 | 50.40 | 43.89 |
| Amazon ESCI | macro-F1 | 64.26 | 55.17 |
| ACOS | per-review F1 | 67.28 | 66.23 |
| FinEntity | macro-F1 | 93.71 | 90.75 |
| iSarcasmEval | see separate subtask tracks | 71.49 | 63.32 |
| VAST | macro-F1 | 82.26 | 73.39 |
| NLI4CT | macro-F1 | 88.44 | 77.51 |
| CRUXEval | accuracy | 91.75 | 86.92 |
| CLadder | accuracy | 97.70 | 95.40 |
| HLE | accuracy | 17.17 | 0.91 |
| Habermas Machine | accuracy | 62.89 | 46.14 |
| GSM8K | accuracy | 83.21 | 80.09 |
| PhishNChips phishing decisions | accuracy | 90.80 | 81.60 |
| MMLU-Pro | accuracy | 81.30 | 78.97 |
| BBH fixed-option tasks | accuracy | 96.53 | 94.97 |
| RAGTruth response-level hallucination | F1 on hallucinated class | 85.02 | 68.94 |
| HoVer claim verification | accuracy | 90.90 | 81.80 |
| When2Call MCQ | accuracy | 92.69 | 90.25 |
| New Yorker caption matching | accuracy | 95.64 | 94.55 |
