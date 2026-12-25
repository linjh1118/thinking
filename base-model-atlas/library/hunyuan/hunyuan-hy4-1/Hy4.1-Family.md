---
title: "Hy4.1 flash — 从结构节省到工作任务后训练的效率取舍"
type: model-note
tags: [model, hunyuan, moe, agent-training]
created: 2026-12-25
updated: 2026-12-25
html_tabs: true
---

> [!tldr] 核心判断
> Hy4.1 flash不是给Hy4 flash换一个量化格式：官方报告了混合注意力、LatentMoE、Engram三项架构变化，并把WorkBuddy harness放进RL。220B总参数、约12B激活、1M上下文服务于高频工作任务。它在官方OSWorld 2.1达到74.9%，但Base知识/推理表多项落后于Hy4 Base，不能写成全维度超过旗舰。本轮没有运行模型，以下数字均为官方报告。

## 日期、家族与证据

首次可核公开：HF官方组织publish事件UTC 2026-12-24 04:07:33.367，换算北京时间12月24日12:07:33.367；INT4在12:07:52.327公开。官网也标12月24日。采用公开事件，不用建仓、lastModified或抓取时间。BF16/INT4是同一Hy4.1 family，GGUF分发也不新增正代。Hy4.1因官方新版本命名与三项结构变化单列主干代际；与既有Hy4家族互链。

官方卡、中文卡、GitHub README、配置、许可、发布activity与官网HTML保存src；未下载权重或PDF，未执行厂商代码。官方技术报告尚未取得，不把Hy4技术报告当作本代完整报告。

![结构与证据边界](src/assets/handdrawn-hy41.png)

## 架构：参数多不等于每步都密集计算

总量约220B包含155.5B主干（排除Engram/ViT/草稿器）、63.5B Engram、0.43B ViT和0.85B DFly2.1。表中另列embedding table63.4B，是更细的查表参数口径，不强行改成63.5。激活项为Text11.3B+Vision0.43B；官方12B是近似宣传口径，不能拿INT4仓的打包元素数约92B当作模型参数缩小。

42层包括1层dense FFN、41层MoE；hidden3072、vocab120832。iHC有4条残差流。视觉编码器从SigLIP2-So400m-Patch16-Res512适配，27层、hidden1152、16头、16×16 patch，2×2视觉特征合并，经MLP projector进入语言骨干。输入文本与图像，输出文本，不支持据此宣称原生音视频生成。

注意力前两层Sparse，随后10组「3层SWA+1层Sparse」，总计12Sparse/30SWA；循环段比例1:3不等于全42层恰好1:3。Sparse最多选2048 token（group-level selection）；SWA窗口512含当前token。两类均MLA，kv_lora_rank512、q_lora_rank1024，但32/64头与RoPE base不同。1M精确配置1,048,576是容量声明，不是所有长上下文任务有效性证明。

LatentMoE把路由专家放进1536维潜空间，每token激活512路由专家中的16个，另有1共享专家。它减少专家运算的表示维度，不是把所有220B权重都免加载。Engram在0-based层1/11/21/31加入二元与三元组特征，每order8个hash head，每head约10.3M词表，每order768维；这是学习到的N-gram记忆查表，不是外部RAG检索库。哈希碰撞、表访问带宽与内存成本仍应实测。

## DFly2.1：共享缓存不等于端到端零开销

![官方DFly2.1图](src/assets/dfly2.png)

5层、0.85B草稿器以AngelSpec训练，对应目标Sparse层共享KV cache和至多2048个被选位置。每个draft token的注意力键数量不随总上下文线性增长，草稿器不单建KV缓存。PD分离时草稿器不参与prefill，传输额外带一个最后层hidden state。这里的constant cost只约束该机制的每步注意力访问，不能推成整体延迟恒定；验证开销、接受率、draft长度、batch与并发决定实际收益。官方没有提供可复算的端到端加速实验，本笔记不补造倍数。

## 预训练结果：同表的负面证据必须保留

![官方BPB图](src/assets/pretrained-model-bpb.png)

注意：当前官方BPB图的点名仍标Hy4 Flash Base，而不是Hy4.1 flash；保留原图，不将0.198擅自归给4.1。BPB来自内部code/agent验证、越低越好；图示不能替代公开基准与误差条。few-shot完整表见下。MMLU88.7低于Hy4 Base91.6，SimpleQA37.5低于57.2，MMMU-Pro52.0低于59.6。它不是以Base所有知识指标领先为目标。

带†的文本项macro average；粗体只是该行最高已有数值，不代表显著性。ARC-Challenge仅299题、HellaSwag3000题；INCLUDE是44语种5000题Lite，Belebele仅德/韩/越/西/俄共4475题。多模态只报告Hy4.1 flash Base和Hy4 Base。官方特别说明mid-training大量合成指令可能使few-shot答题格式不稳定，影响分数；这既不能忽略，也不能据此擅自校正低分。

## 后训练：工作任务、前端与桌面

![官方工作任务表现/成本图](src/assets/performance-cost-workindex-en.png)

WorkBuddy harness进入RL循环，并扩大常见工作任务数据，官方称幻灯片、文档、电子表格编辑相对Hy4 flash提升。将真实工具执行纳入训练比只做静态问答更贴近交付，但公开材料没有给训练样本量、SFT/RL比例、reward、失败重试与工具版本，不能据此声称完整复现。

前端声称单prompt到工作网页更强，在SVG、2D动画、Code2Img与视觉设计上超过Hy4；未给完整原始题集、逐题通过率与成本分母，作为定性主张单列，不和few-shot表合成一个平均分。

OSWorld2.1官方74.9%，比Hy4 flash高6.8个百分点；反推68.1只是算术，不是额外独立测量。WorkBuddy已提供computer use；网页、表单、文件组织是适用例，跨应用协同与专业工作流仍在改进。未取得完整action space、步数/token限制、截图缩放、重复次数、裁判与环境revision，不能直接拿Agent-Venus的异harness数字排名。

## 推理部署、量化与许可

默认reasoning_effort=high，也可no_think；官方推荐temperature0.9/top_p1.0。HF卡示例依赖Transformers PR50903，尚待并入main；这不是任意已安装稳定版都支持。vLLM专用hy41-flash镜像用TP8/EP、7个speculative token；SGLang专用hy4.1-flash镜像用TP8/EP2、DFLY block8。镜像与版本会变，正式评测应固定commit/digest及真实协议，本轮没有拉镜像、启动服务或消耗推理费用。

许可为Tencent Hy License1.0，明确不是Apache2。除一般再分发/修改标记/保留NOTICE义务，Section10对MaaS另设条件：任意连续12个月全球总收入超过5000万美元（不限来自模型），或拟使用该模型的服务某月MAU超过1亿，需要单独书面许可。Section10.3有solely internal且模型、衍生物及输出不提供第三方的例外。应读完整src/license.md，不能把社区标签当无条件商用许可。

## 对Agent Training的启发

> [!insight] 结构预算与训练目标要一起冻结
> 能力增益可能来自架构、工作数据、harness和RL共同变化。合理实验是在相同真实工具协议、相同任务/预算/失败处理下，对比Hy4 flash与Hy4.1 flash交付成功、token、真实耗时与成本；再单独测投机解码开关及接受率。不同checkpoint的差别不能直接归因某一个模块。当前仅有官方报告，不声称本轮验证了收益。

## 完整官方架构与预训练表

| Property | Value |
| --- | --- |
| **Overview** | |
| Architecture | Mixture-of-Experts (MoE) |
| Total Parameters (excluding Engram, ViT, and DFly2.1) | 155.5B |
| Engram Parameters | 63.5B |
| ViT Parameters | 0.43B |
| DFly2.1 Parameters | 0.85B |
| Activated Parameters per Token | Text 11.3B + Vision 0.43B |
| Context Length | 1M (1,048,576 tokens) |
| **Language Backbone** | |
| Backbone Layers | 42 — 1 dense layer and 41 MoE layers |
| Hidden Size | 3,072 |
| Vocabulary Size | 120,832 |
| Residual Connections | iHC (identity Hyper-Connections) with 4 residual streams |
| **Attention — Hybrid Layout** | |
| Attention Architecture | Sparse attention + sliding-window attention (SWA) |
| Backbone Layer Pattern | 2 × Sparse → 10 × (3 × SWA → Sparse) |
| Attention Formulation | Multi-head Latent Attention (MLA) |
| Multimodal Position Encoding | Interleaved MRoPE |
| **Attention — Layers** | **Sparse / SWA** |
| Backbone Layers | 12 / 30 |
| Attention Heads | 32 / 64 |
| MLA q_lora_rank | 1,024 / 1,024 |
| MLA kv_lora_rank | 512 / 512 |
| QK Head Dimension (non-RoPE + RoPE) | 192 + 64 / 192 + 64 |
| Value Head Dimension | 256 / 256 |
| RoPE Base | 10,000,000 / 10,000 |
| Sparse Context Selection | Up to 2,048 tokens via group-level selection |
| SWA Context Window | 512-token causal window (511 preceding + current) |
| **Feed-Forward Networks** | |
| Dense FFN Intermediate Size | 13,824 |
| Routed Experts per MoE Layer | 512 |
| Shared Experts per MoE Layer | 1 |
| Activated Routed Experts per Token | 16 |
| MoE Latent Dimension | 1,536 |
| Expert Intermediate Size | 1,536 |
| **N-gram Embedding** | |
| N-gram Orders | Bigrams and trigrams |
| Backbone Layer Indices (starting from 0) | 1, 11, 21, 31 |
| Hash Heads per N-gram Order | 8 |
| Hash Vocabulary Size per Head | 10.3M |
| Embedding Dimension per N-gram Order | 768 (8 heads × 96 dimensions) |
| Embedding Table Parameters | 63.4B |
| **Vision Encoder** | |
| Vision Encoder Layers | 27 |
| Vision Encoder Hidden Size | 1,152 |
| Vision Encoder Intermediate Size | 4,304 |
| Vision Encoder Attention Heads | 16 |
| Vision Patch Size | 16 × 16 |
| Vision Position Embedding Size | 128 × 128 |
| Visual Feature Merging | 2 x 2 |

| Category | Benchmark | #Shots | Hy4.1 flash Base | Hy4 Base | Hy3 preview Base | DeepSeek-V4-flash-Base | DeepSeek-V4-Pro-Base |
| --- | --- | :---: | ---: | ---: | ---: | ---: | ---: |
| **Knowledge** | MMLU† | 5 | 88.7 | **91.6** | 87.5 | 89.7 | 91.1 |
|  | MMLU-Pro† | 5 | 71.1 | **73.9** | 65.8 | 68.6 | 73.4 |
|  | MMLU-Redux† | 5 | 87.6 | **90.6** | 87.0 | 88.8 | 90.2 |
|  | SuperGPQA† | 5 | 57.8 | **62.7** | 52.3 | 52.5 | 54.8 |
|  | C-Eval† | 5 | 92.0 | **95.0** | 90.1 | 91.9 | 93.4 |
|  | CMMLU† | 5 | 91.6 | **93.1** | 89.6 | 89.8 | 90.7 |
|  | SimpleQA | 5 | 37.5 | **57.2** | 26.4 | 31.3 | 52.1 |
|  | Chinese-SimpleQA† | 5 | 74.6 | **83.9** | 69.6 | 71.9 | 76.6 |
|  | AGIEval (English)† | 3 | 75.4 | **79.3** | 76.0 | 76.3 | 78.2 |
|  | AGIEval (Chinese)† | 3 | 90.6 | **91.2** | 87.8 | 88.5 | 89.8 |
| **Reasoning** | HellaSwag (3,000-item subset) | 10 | 85.2 | **87.1** | 85.7 | 85.1 | 86.8 |
|  | PIQA | 4 | 84.4 | **85.3** | 84.6 | 83.8 | 84.9 |
|  | ARC-Challenge | 0 | 95.0 | **97.3** | 96.0 | **97.3** | 97.0 |
|  | Social IQa | 0 | 80.1 | **82.7** | 80.5 | 72.5 | 73.1 |
|  | KOR-Bench | 3 | 54.7 | **57.6** | 54.6 | 53.4 | 55.4 |
|  | C³ | 0 | 77.3 | **82.4** | 75.9 | 74.1 | 78.3 |
| **Math** | U-MATH | 5 | 69.8 | **71.6** | 60.9 | 57.4 | 64.8 |
|  | OCW Courses | 5 | 64.0 | 66.7 | 62.6 | 63.3 | **68.2** |
| **Code** | MBPP-plus | 3 | 73.7 | 74.0 | 77.4 | 76.8 | **79.1** |
| **Multilingual** | Belebele (5-language subset)† | 5 | 93.8 | 95.0 | 94.2 | 94.4 | **95.2** |
|  | INCLUDE† | 5 | 82.8 | **88.1** | 84.3 | 84.0 | 84.3 |
| **Multimodal** | MMMU-Pro (Standard, 10 opts) | 4 | 52.0 | **59.6** | — | — | — |
|  | SimpleVQA | 4 | 48.5 | **54.5** | — | — | — |
|  | CVBench | 4 | 83.4 | **86.7** | — | — | — |
|  | RealWorldQA | 4 | 71.1 | **72.3** | — | — | — |
|  | TextVQA | 4 | 73.4 | **78.2** | — | — | — |
|  | CountBenchQA | 4 | 86.6 | **90.6** | — | — | — |

## 相关记录与可视化

[[Tencent_Hunyuan/2608_Hy4/Hy4-Family|Hy4家族]] · [[Ant_Ling/Variants/261223_Agent_Venus/Agent-Venus|Agent-Venus]]

[[hy41_poster_zh.html|中文Poster]]
