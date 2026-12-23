---
title: "Youtu-VL 2.0：共享解码器中的模态隔离与长上下文预算"
type: model-note
release: "2026-11-30"
year: 2026
url: "https://arxiv.org/abs/2611.40926"
tags: [model-note, base-model, hunyuan, specialist]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-16
updated: 2026-12-16
---

# Youtu-VL 2.0：共享解码器中的模态隔离与长上下文预算

> [!tldr]
> 核心不是再接一个视觉编码器，而是在共享混合注意力 MoE 中分别处理模态路由偏置、常开专家和文本记忆，让视觉训练不挤掉语言能力。32B / 4B 的命名没有包含额外的 8.41B Engram；Base 的优势也不能直接外推为聊天或 Agent 成绩。

> [!warning] 日期与阅读范围
> 亲读官方 Base 卡、配置、运行说明与 2611.40926v1 的 HTML 方法、数据、基础设施、实验和消融；报告 v1 是 11/30 发布，Base 权重在 12/15 开放，属于同族后续事件。1/23 的空仓库创建不作首发。六张报告 PNG 本地归档，其余原始图形保留在报告 HTML；没有下载 PDF、权重或执行厂商代码。

## 架构：哪些共享，哪些刻意分开

> [!tldr]
> 文本和图像 token 使用同一自回归解码流，但“共享模型”不等于所有路由、记忆和专家都混用。

![手绘机制：三个模态机制并列，不表示顺序训练](src/assets/handdrawn-youtu-20261216.png)

视觉前端是 Qwen3-VL ViT，末层特征经 2×2 合并进入解码器；不采用 DeepStack 或独立 cross-attention。48 层、hidden 2048 的主干以 3 KDA : 1 gated DSA 交替，使用四流 gated residual。首层 Dense，其余 MoE，128 个 routed experts 取 top-8。MMoE 把常开 shared expert 分成模态分支，而 routed pool 仍共享，不能误写为两个互不相交的专家模型。

QB 分别维护文本和视觉的负载直方图及路由偏置，在共享专家池上平衡两种模态。训练更新影响下一步，不把当前批次统计即时回写成当前 token 的路由依据；推理偏置固定。模态感知负载并不等价于给每个专家硬编码职责。

![官方解码器总图](src/assets/official-report-1.png)

Text-selective Engram 在第 2 层查询 hashed bigram/trigram 文本记忆。lookup 约 8.39B，整个模块约 8.41B，采用 FP8 记忆存储；主干不是全 FP8。视觉位置的记忆残差为零，词法卷积历史在模态边界清空，但 KDA / DSA 的跨模态上下文不在图像处重置。独立打包样本边界则须清空全部相关状态，否则会串样本。

![官方文本选择性记忆与重置边界](src/assets/official-report-3.png)

32B 命名排除了 Engram；报告另列 decoder 31.05B（又排除 embedding/head/vision/memory），HF 存储参数约 40.45B。这几种分母不能混成一个“总参数”。

## 长上下文：训练稀疏化与运行时范围分开

> [!tldr]
> 256K 是最终训练上下文；运行时展示到 1M 的延迟曲线不证明 1M 质量。

DSA 索引器使用 BF16、16 heads，主注意力 32 heads，采用 NoPE。在 256K 阶段先冻结 backbone，以 100 step 预热索引器，再联合训练稀疏注意力的 CE 与索引 KL。报告测速在 64K 起启用稀疏路径，是运行配置，不能倒推为预训练从 64K 才使用该结构。索引器仍需扫描历史分数，缓存随历史增长，不能称严格常数时间记忆。

长样本损失按逻辑样本的有效目标长度开平方加权，16 倍长度只给 4 倍总权重；被 mask 的位置不进入有效长度，归一化要跨全局样本。与每 token 等权或每序列等权均不同。该策略针对长序列挤占梯度预算，并不保证所有长距离任务都改善。

## 数据：15.2T 的组成与质量门控

> [!tldr]
> 总量只是预算；真正可迁移的是有任务反馈的筛选、隐藏答案和按样本配额装包。

| 阶段 | 上下文 | 训练 token | 多模态比例 |
|---|---:|---:|---:|
| 1 | 4K | 9.7T | 10% |
| 2 | 4K | 3.3T | 15% |
| 3 | 32K | 1.2T | 12.5% |
| 4 | 128K | 650B | 12.5% |
| 5 | 256K | 350B | 12.5% |

来源预算中，文本约 13.45T：8.4T 继承、4.5T 增量与 545B 合成；多模态约 1.7T：500B interleaved、400B QA、150B trajectory、650B caption/CV。来源池的四舍五入预算不强行相加成精确的 15.2T 实际训练账单。

合成文本包括 500B persona-guided web rewrite、约 3B 的 220k 长尾验证文档图、30B 的一千万中文 QA、6B 的 140k 书籍材料、6B 的 40k 状态/回文任务。投票和教师一致性是过滤信号，不能保证事实为真。

多模态清洗依次检查文本、图片有效性、局部图文相关性、文档质量。局部 dual encoder 用 256 个随机文本作对照，后续质量回归分数不是已校准概率。整文档拒绝与单图跳过的判定及预算不同；不能见一个坏图就丢整篇，也不能无限跳过到只剩标签文本。

![官方数据处理流程](src/assets/official-report-4.png)

QA 的唯一答案任务在求解时隐藏答案，开放任务才可带参考来检验；答案相同不证明推理过程正确。空间数据使用可渲染 sketch DSL、状态、执行器与反事实干预；基础设施错误与真正解答失败分开。视觉样本的逐 step 配额用每个 DP rank 上的 Bresenham 式装包实现，保存恢复版本，不能把“视觉样本占比”改写为“视觉 token 占比”。

## 基础设施：减少训练开销的具体位置

> [!tldr]
> 路由、视觉分块、分片记忆各有瓶颈；吞吐优化与模型质量需要各自的证据。

UniRoute 融合 router、top-k 和负载直方图，每步一次 all-reduce；ModalPack 在 GPU 上聚合模态片段，避免 host 同步。DistEngram 做按行分片和节点内读取，把稀疏梯度通信放到 backbone 计算之后。BF16 主干、FP32 master / 梯度 / 路由与 FP8 记忆各司其职。Muon 按 head 更新并明确 owner；checkpoint 恢复接近原运行，不宣称逐位确定性。

![官方 gated residual](src/assets/official-report-2.png)

## 实验：平均分之外看退化项

> [!tldr]
> 官方 Base 评测显示文本和长上下文竞争力；视觉平均与 Qwen / MiMo 接近，定位和困难检索仍有弱项。以下不是本轮实测。

| 组别 | Youtu-VL 2.0 | 需要一起保留的对照与弱项 |
|---|---:|---|
| 20 项文本平均 | 61.96 | Qwen3.5-35B 59.91；Kimi-K2 64.80；DeepSeekPro 66.52 |
| 25 项视觉平均 | 63.16 | Qwen 63.77；MiMo 63.33，不宣称全项领先 |
| 9 组长上下文平均 | 61.46 | Qwen 55.09；DeepSeekPro 61.44；Kimi 62.29 |
| 代码 | MBPP 88.10 / HE+ 71.34 | LCB v6 14.86，不能只挑高分 |
| 视觉强弱 | RealWorld 79.61 / Count 94.87 | RefCOCO 82.17，Qwen 90.42；OCR 仍弱 |
| 长距离强弱 | RULER256K 83.94 | MRCR v2 128K–256K 28.58、32K–128K 35.90，均为表内该长度组最高；RULER256K则低于全部对照 |

文本以 4K 及 few-shot likelihood / greedy 为主，视觉采用 3-shot greedy，开放回答由 LLM judge。不是 chat reasoning 或工具 Agent 协议。Kimi 的部分长测用 YaRN 扩到窗口，超过模型窗口的输入排除；跨模型的窗口处理也属于实验条件。

延迟测试为单 8-GPU 节点、BF16、TP=EP=8、concurrency1，3 次预热后测 10 次，固定 256 greedy 输出 token，缓存复用关闭，报 P90。延迟对照为Qwen3.6-35B-A3B，不是前述质量表的Qwen3.5 Base。4K 时文本 TPOT 约 2.5 vs 3.3ms、视觉约 3.0 vs 3.8ms。不同图像分辨率、并发和输入长度不能照搬这两个数。

![官方延迟曲线；超256K部分仅运行时证据](src/assets/official-report-5.png)

### BPBench：低BPB更好，不能拿平均表作统一排行榜

当前HF卡还给出BPBench三域结果：本模型arXiv十一月0.6797、code十一月0.4354、parliament七月0.6058，三域无权平均0.5736；Qwen3.5-35B-A3B Base对应0.6726/0.4253/0.5993，平均0.5657。BPB越低越好，故本模型三域均未超过同尺度Qwen Base，不能只展示下游任务优势。

仅Youtu与Qwen3.5-35B Base由作者本地测量，其余引用BPBench七月/十一月发布。附表a把部分七月议会数据换成十一月Hansard/Congressional Record，b的均值含替换仅近似，c为MiniMax排除31失败chunks，d为厂商估计参数。平均是作者自己跨域无权均值，不是官方BPBench排行榜。Base与post-trained模型、月份和缺失chunk不同，不能把这张混合表作公平的通用能力排名。

长上下文也不应只按数值大小判断：MRCR v2最难128K–256K组28.58反而为表内最高，32K–128K组35.90同样最高；RULER256K83.94却低于所有对照。任务类型、长度与分母需要一起看。

## 消融与对 Agent 训练的判断

> [!insight]
> 有价值的迁移是“多模态样本竞争同一专家池时仍分别记账”，以及用可执行反馈清洗空间轨迹。不能拿 Base 的 3-shot 视觉分数替代多轮工具任务验证。

缩比 8B 消融中，原生视觉 embedding 31.95M vs ViT 443.03M；32B /4T 对比切换 ViT 后视觉 38.33→45.26、文本 52.57→52.75。该套消融口径不与最终 25 项平均混比。latent experts 256/top16、半宽有 +0.21 文本 /+0.37 视觉，但未优化实现吞吐下降 27%，最终没有采用；这正是“更高分未必更合算”的反例。

在 100B、256K 的独立消融中 sqrt 加权让文本 61.90 保持，视觉 61.81→62.54（主要 grounding），长上下文平均 +0.46；不是所有长度桶都提升。建议对工具轨迹冻结样本来源和总 token，分别记录模态负载、长样本梯度预算、真实任务成功率和训练吞吐。

![官方未采用的 latent MMoE 消融结构](src/assets/official-report-6.png)

完整预训练材料、全流水线与实际训练资源仍未完全可复建；报告实验不等于已在本机复现。关联：[[Topics/13_base_model/Qwen|Qwen]]、[[Topics/13_base_model/Moonshot_Kimi|Kimi]]（主题级方法对照，不暗示同协议成绩）。

## 官方来源与关联

> [!tldr]
> 下列为一手材料；本地src保留原件与来源映射，报告PDF只链接，不下载正文。

- [candidate-tencent--Youtu-VL-A4B-Base-card.md](https://huggingface.co/tencent/Youtu-VL-A4B-Base/raw/main/README.md)
- [candidate-tencent--Youtu-VL-A4B-Base-metadata.json](https://huggingface.co/api/models/tencent/Youtu-VL-A4B-Base)
- [candidate-tencent--Youtu-VL-A4B-Base-commits.json](https://huggingface.co/api/models/tencent/Youtu-VL-A4B-Base/commits/main)
- [new-youtu-report-abs.html](https://arxiv.org/abs/2611.40926)
- [new-youtu-report-html.html](https://arxiv.org/html/2611.40926v1)
- [new-youtu-config.json](https://huggingface.co/tencent/Youtu-VL-A4B-Base/raw/main/config.json)
- [new-youtu-runtime.md](https://huggingface.co/tencent/Youtu-VL-A4B-Base/raw/main/sglang_code/README.md)
- [official-publish-evidence.json](https://huggingface.co/organizations/tencent/activity/all)

> 📊 相关可视化: [[Topics/13_base_model/Tencent_Hunyuan/Variants/261130_Youtu_VL_2_0/youtu_vl2_poster_zh.html|中文 Poster]]

## 官方完整表格附录

> [!tldr]
> 原卡全部Markdown表格逐项保留，含弱项及不同协议；均为官方报告，未独立复测。正文已区分Base协议或NVFP4吞吐设置。

| Item | Value |
| --- | --- |
| Report name | `Youtu-VL2.0-32B-A4B-Base` |
| Architecture | `YoutuVLMoEForConditionalGeneration` |
| Total / activated parameters | 32B / ~4B per token |
| Decoder layers | 48 |
| Hidden size | 2,048 |
| Attention | 3 KDA : 1 gated DSA, four-stream Gated Residual |
| MoE | The first layer uses a dense FFN. Later layers route each token to 8 of 128 experts and select shared experts by modality. |
| Vision encoder | Pre-trained Qwen3-VL ViT + 2x2 patch merger |
| Parametric memory | Text-selective Engram, ~8B lookup values |
| Pre-training | 15.2T tokens, multi-stage curriculum |
| Context length | 262,144 (256K) |
| Vocabulary | 129,280 |
| dtype | bfloat16 |

| Benchmark | Shots | Qwen3.5 35B-A3B | MiMo-V2.5 310B-A15B | DeepSeek-V4-Pro 1.6T-A49B | **Youtu-VL 2.0 32B-A4B** |
| --- | ---: | ---: | ---: | ---: | ---: |
| MMLU-Pro | 5 | 65.01 | 66.26 | 67.11 | **72.06** |
| MMLU-Redux | 5 | 87.90 | 91.31 | 93.21 | **89.36** |
| MMMLU | 5 | 74.54 | 79.09 | 86.48 | **77.16** |
| MMLU | 5 | 82.83 | 86.22 | 90.06 | **84.93** |
| SimpleQA-Verified | 3 | 14.80 | 12.10 | 34.10 | **10.80** |
| SimpleQA (in-house) | 3 | 21.00 | 33.75 | 45.25 | **25.25** |
| INCLUDE | 5 | 76.29 | 77.70 | 85.52 | **74.99** |
| AGIEval | 0 | 65.06 | 70.45 | 72.46 | **60.30** |
| SuperGPQA | 5 | 42.66 | 42.67 | 54.20 | **34.58** |
| GPQA | 5 | 47.10 | 47.99 | 55.36 | **47.32** |
| GSM8K | 8 | 86.13 | 91.74 | 91.96 | **86.50** |
| MGSM | 8 | 81.60 | 73.70 | 79.90 | **82.30** |
| MATH | 4 | 52.18 | 53.98 | 63.22 | **56.32** |
| BBH | 3 | 86.85 | 88.82 | 88.36 | **84.99** |
| MBPP+ | 3 | 80.95 | 83.07 | 84.13 | **88.10** |
| HumanEval+ | 0 | 54.88 | 26.83 | 61.00 | **71.34** |
| LiveCodeBench v6 | 3 | 11.43 | 10.29 | 12.00 | **14.86** |
| CRUXEval | 1 | 71.94 | 72.63 | 69.88 | **77.13** |
| MultiPL-E | 0 | 66.64 | 56.41 | 63.41 | **70.00** |
| RepoBench | 3 | 28.42 | 35.57 | 32.72 | **30.98** |
| **Average (20 benchmarks)** | | 59.91 | 60.03 | 66.52 | **61.96** |

| Benchmark | Qwen3.5 35B-A3B | InternVL3.5 241B-A28B | MiMo-V2.5 310B-A15B | **Youtu-VL 2.0 32B-A4B** |
| --- | ---: | ---: | ---: | ---: |
| AI2D (test) | 88.08 | 86.69 | 85.23 | **88.89** |
| LogicVista | 46.53 | 45.86 | 47.20 | **44.97** |
| WeMath | 41.33 | 39.81 | 45.14 | **50.00** |
| MMMU (val) | 64.06 | 59.56 | 65.56 | **60.06** |
| MMMU-Pro (10-option) | 50.06 | 48.44 | 50.12 | **43.64** |
| MathVista (testmini) | 69.50 | 71.60 | 70.00 | **68.20** |
| MMBench-EN (v1.1 dev) | 87.85 | 87.00 | 85.14 | **87.38** |
| MMBench-CN (v1.1 dev) | 87.31 | 84.75 | 86.15 | **84.44** |
| SimpleVQA | 51.01 | 45.73 | 49.38 | **48.05** |
| ChineseSimpleVQA | 48.55 | 39.55 | 47.27 | **47.45** |
| WorldVQA | 14.23 | 10.20 | 13.53 | **14.17** |
| BabyVision | 16.49 | 14.18 | 18.56 | **16.49** |
| PerceptionBench | 31.63 | 27.13 | 32.57 | **31.00** |
| RealWorldQA | 77.12 | 74.77 | 78.56 | **79.61** |
| MMStar | 70.07 | 67.67 | 68.07 | **69.40** |
| ChartQA (test) | 86.96 | 73.88 | 87.80 | **87.44** |
| CharXiv-RQ | 58.10 | 43.90 | 65.40 | **58.30** |
| OCRBench v2 (EN) | 50.74 | 55.13 | 52.00 | **50.48** |
| OCRBench v2 (CN) | 62.48 | 58.62 | 59.84 | **59.33** |
| CRPE (existence) | 97.06 | 95.78 | 94.14 | **97.04** |
| CRPE (relation) | 71.86 | 73.44 | 64.84 | **72.86** |
| HallusionBench | 61.16 | 54.49 | 57.65 | **60.08** |
| EmbSpatial-Bench | 82.06 | 75.41 | 80.00 | **82.69** |
| CountBenchQA | 89.53 | 78.85 | 95.48 | **94.87** |
| RefCOCO | 90.42 | 90.12 | 83.67 | **82.17** |
| **Average** | 63.77 | 60.10 | 63.33 | **63.16** |

| Benchmark | Group | Qwen3.5 35B-A3B | DeepSeek-V4-Pro 1.6T-A49B | Kimi-K2 1T-A32B | **Youtu-VL 2.0 32B-A4B** |
| --- | --- | ---: | ---: | ---: | ---: |
| RULER | <=32K | 88.33 | 93.04 | 95.53 | **94.55** |
| RULER | 64K | 87.94 | 92.90 | 93.86 | **92.30** |
| RULER | 128K | 87.53 | 93.91 | 90.63 | **88.58** |
| RULER | 256K | 84.70 | 92.78 | 89.76 | **83.94** |
| LongBench v2 | Short | 41.11 | 51.67 | 50.00 | **43.89** |
| LongBench v2 | Medium | 32.56 | 40.93 | 38.14 | **43.72** |
| MRCR v2 | <=32K | 32.04 | 38.45 | 42.57 | **41.69** |
| MRCR v2 | 32K-128K | 25.69 | 26.55 | 35.08 | **35.90** |
| MRCR v2 | 128K-256K | 15.94 | 22.77 | 25.02 | **28.58** |
| **Average (9 groups)** | | 55.09 | 61.44 | 62.29 | **61.46** |

| Model | Total (activated) params | arXiv papers (Nov) | Code (Nov) | Parliamentary text (Jul) | Average |
| --- | ---: | ---: | ---: | ---: | ---: |
| Kimi K3 | 2.8T (104B) | 0.5918 | 0.2788 | 0.4894<sup>a</sup> | 0.4533<sup>b</sup> |
| Qwen4-Max | 2.4T (71B) | 0.5935 | 0.2773 | 0.5185<sup>a</sup> | 0.4631<sup>b</sup> |
| Qwen3.8-Max | 2.4T (95B) | 0.6264 | 0.3245 | 0.5399<sup>a</sup> | 0.4969<sup>b</sup> |
| GLM-5.3 | 744B (40B) | 0.6872 | 0.3477 | 0.5589<sup>a</sup> | 0.5313<sup>b</sup> |
| GLM-5.2 | 744B (40B) | 0.6951 | 0.3559 | 0.5590 | 0.5366 |
| Inkling | 975B (41B) | 0.7150 | 0.3990 | 0.5630 | 0.5590 |
| Qwen3.5 35B-A3B Base | 35B (3B) | 0.6726 | 0.4253 | 0.5993 | 0.5657 |
| **Youtu-VL 2.0 32B-A4B** | 32B (4B) | **0.6797** | **0.4354** | **0.6058** | **0.5736** |
| MiniMax-M3 | 428B (23B)<sup>d</sup> | 0.7120<sup>c</sup> | 0.4531<sup>c</sup> | 0.5955<sup>a,c</sup> | 0.5869<sup>b,c</sup> |
| Qwen3.5-9B-Base | 9B (dense) | 0.6990 | 0.4591 | 0.6282<sup>a</sup> | 0.5954<sup>b</sup> |
| Qwen3.5-4B-Base | 4B (dense) | 0.7318 | 0.4991 | 0.6661<sup>a</sup> | 0.6323<sup>b</sup> |
| Qwen3.5-9B | 9B (dense) | 0.7206 | 0.5562 | 0.6748<sup>a</sup> | 0.6506<sup>b</sup> |



## 12/23官方资料修订

当前官方tool-call chat template要求tool_calls[].function.arguments为dict，JSON字符串先json.loads并验证dict；不是新权重，也不能把无效参数默默当可调用对象。

[本轮原卡](src/updates/2026-12-23/model-card.md) · [官方模型页](https://huggingface.co/tencent/Youtu-VL-A4B-Base)。旧材料保留作历史，不将lastModified当新首发。
