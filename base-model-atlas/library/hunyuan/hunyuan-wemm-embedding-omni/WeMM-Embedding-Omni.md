---
title: "WeMM-Embedding-Omni：统一表示、候选决策与多向量检索"
type: model-note
date: 2026-12-08
created: 2026-12-11
updated: 2026-12-11
url: "https://github.com/Tencent/WeMM-Embedding"
tags: [base-model, specialist, release-watch]
status: read
---

# WeMM-Embedding-Omni：统一表示、候选决策与多向量检索

> [!tldr] 判断
> WeMM 不只是给旧图文 embedding 接上音频编码器：它把原生音视频的时间对齐、跨模态对齐训练、多教师精调以及决策 / 多向量共同放进一个双塔表示框架。它的优势是共享检索基础设施，而不是在复杂闭集推理上全面超过专用 decision model。

## 首发与归属

官方 GitHub News 明确 2026-12-08 Released WeMM-Embedding-Omni；HF 官方组织 12/10 05:17 UTC（北京13:17）才发布五尺寸 BF16 / FP8 / GGUF 仓。采用更早公告12/8，不把十五仓拆成十五新模型。旧视觉语言 WeMM-Embedding 的8/25沿革保留，Omni是独立全模态专项family，位于 Variants；不是 Hunyuan 主干正代。

一手材料：[官方 README](https://github.com/Tencent/WeMM-Embedding)、[9B 卡](https://huggingface.co/tencent/WeMM-Embedding-Omni-9B)、[技术报告](https://arxiv.org/abs/2612.15097)、[官方评测说明](https://github.com/Tencent/WeMM-Embedding/blob/main/eval/README.md)。报告 HTML 目前只有参考内容，本轮取得 TeX 正文、亲读数据/方法/训练/实验；归档时过滤 PDF 图和包体，不能说报告不可读，也不能称已读 PDF。

## 编码：同一相似度空间，任务指令决定“相似”

![统一表示与三阶段训练，手绘解释](src/assets/wemm-mechanism.png)

WeMM-Video 骨干在 causal attention 下处理文字、图片、视觉文档、音频和带声视频。图像 / 视频帧共用视觉编码器；音频先16kHz、按30秒块取 log-Mel，经 Whisper encoder、窗口 Q-Former、线性投影变音频 token。0.9B /3B 每.2秒压一个token（5/s），大尺寸每.1秒（10/s）。视频按时间戳交错帧和连续音轨，稀疏抽帧不会自动删除中间音频。

末尾专用 `<embedding>` 的最后层表示看到全部前缀，截指定维度后 L2归一化，用内积 / cosine 相似度。多模态输入能任意交错，但 instruction 区分语义、说话人、情感、音色、音效与音乐风格；不能把所有“同一个人”与“说同一句话”合成一种不加条件的距离。

| 模型 | 原生全维 | 音频 tokens/s | MMEB-v3 190任务总体 | MVEB 23任务 | MTEB九类型均值 / 131任务均值 |
|---|---:|---:|---:|---:|---:|
| 0.9B | 1024 | 5 | 58.1 | 63.2 | 51.2 /57.9 |
| 3B | 2048 | 5 | 61.8 | 67.8 | 54.8 /62.0 |
| 5B | 2560 | 10 | 63.8 | 70.1 | 57.8 /65.7 |
| 9B | 4096 | 10 | 64.7 | 70.4 | 59.2 /67.2 |
| 35B-A3B | 2048 | 10 | 65.4 | 71.3 | 59.8 /67.7 |

35B-A3B 激活约3B，不等于总参数3B。MRL 是原生截前缀再归一化；SentenceTransformer 的截维选项与 pooling顺序需核对，不能假定任意截维都和原生接口一致。查询与索引的模型、维度、归一化和 instruction 必须匹配。

## 训练数据：监督哪种关系

音频训练含数千万 source–target pairs：公共语音/音效/音乐、WeMM-Video 语料、定向TTS合成。转写和细致描述经LLM改写为短摘要、检索query、QA；同一音轨复用语义与同说话人监督，长录音用同录音其他片段作hard negatives。多语生成+TTS+ASR回验扩展稀缺任务，不等于每条天然标注可靠。

音乐配视频没有唯一真值，用专门微调的 WeMM-Video 多次评价并取一致高质量配对；音效挖掘要求可听且视觉可定位，配时间戳细粒度片段。原生AV视频任务把对白、音乐、环境音与画面联合描述，并构造时刻定位/干扰选项。文本补多语、代码、科学金融法律检索、长文档、否定条件、Agent工具/记忆；闭集任务则把完整选项列表放入query，每个选项单独编码。

## 三阶段目标与匹配模式

1. 大规模跨模态对齐：同任务batch提供in-batch负例及显式hard negatives，InfoNCE结合双向duplicate-aware masking；带连续相关分的batch用score-gap加权CoSENT。
2. 精选数据精调：高质量子集、难负例、选择性reranker监督；每个蒸馏数据集指定一个教师，结合大同族与专领域教师做双向关系分布KL，未配教师的batch只优化任务loss。不是每条数据同时让所有教师投票。
3. 联合适配：重放第二阶段一般任务，少量多向量与closed-set决策共同继续训练，形成每尺寸一个统一checkpoint。选项顺序打乱防位置偏差；硬标签对比正确选项，软标签用KL。

中途插入 `<embedding>` 可在单次forward取只看前缀的局部表示。长候选每128token放一个表示，query与候选多向量最大相似度匹配，同时训练末尾单向量。它不是任意全token late interaction。闭集则用“问题+全部选项”条件化query，对各选项打相似度；它无法凭单向量压缩消除复杂推理的所有瓶颈。

## 完整家族主表与公平比较

![官方 MMEB-v3 性能全图](src/assets/wemm-performance.png)
![官方卡性能概览](src/assets/wemm-card-performance.png)

| 尺寸 | Image | Video | VisDoc | Audio | Text | Agent |
|---|---:|---:|---:|---:|---:|---:|
| 0.9B |73.0|66.5|78.5|49.9|45.6|48.8|
| 3B |78.2|70.8|80.8|54.3|49.2|51.7|
| 5B |79.4|72.8|82.2|56.6|52.5|52.9|
| 9B |81.1|74.5|82.9|57.0|52.9|54.1|
| 35B-A3B |80.8|75.1|82.7|54.1|54.8|55.2|

总体按190任务加权，六域任务37/18/24/11/53/47；不是六列简单平均。VisualDoc/Text用nDCG@5，其他Hit@1，不支持模态按0计。MMEB-v3的18视频任务只给帧，与MVEB带声23任务不可混为一个协议。9B的Audio57.0高于35B54.1，MAEB9B67.0高于35B64.6，不能说最大尺寸全面最好。9B纯文本retrieval75.8虽高于GeminiEmbedding2的70.0，九类型均值59.2仍低于其61.2。

## 消融与决策：哪里有收益，哪里仍落后

同样视频样本，MVEB的12项子集加入音轨后五尺寸均值分别55.8→59.1、58.3→62.3、59.2→64.6、60.1→64.1、61.3→65.7；五个audio-rich MMEB任务60.2→63.9、64.7→67.7、67.7→72.2、69.8→73.8、70.4→74.9。但个别clustering/zero-shot项会降，平均提升不等于每任务提升。

0.9B在六项LongEmbed多向量60.8→64.3，五视频检索55.5→56.4；这是改变候选表示和打分方式，不是参数变大。MIEB-lite十类均值62.2/68.8/71.8/72.9/73.9，与51任务均值不同。DecisionIndex文本37基准/视觉11基准是chance-corrected skill：0.9B25.1/49.1，3B36.1/58.5，5B47.6/68.1，9B54.1/71.4，35B50.8/70.7；9B胜同族最大，仍低于专用d3-ultra71.6/75.5，不能包装成决策SOTA。

微信内部115任务分87视觉语言、28音频；9B分别73.6/64.4。这些是厂商内部结果，不是开放Benchmark，也不是本轮实测。报告对比来源分别为leaderboard、历史论文、作者用官方实现评测及专有API，不能把所有列说成同一轮统一复测。

## 部署与剩余信息缺口

卡指定 Transformers5.11.0、ST5.7.0；vLLM.31/SGLang.5.19需要Omni补丁。根目录requirements可能仍是旧VL流程，不能直接当Omni完整运行契约。官方客户例默认单请求保证数值对齐，35B TP2；吞吐、显存、不同量化的完整统一横评本轮未验证。发布代码/权重Apache2，上游组件与数据各自许可仍需保留。未取得可重建的逐来源规模、完整训练超参与数据，不能宣称已复现。

> [!insight] 对 Agent Training 的启发
> “工具检索”和“候选决策”可以共用一个表示检查点，但输入契约不同。实验可先固定选项集和索引，测带全选项的query是否只改善闭集而损伤开放检索；再分别去掉原生音频、第三阶段重放、多向量监督。这样能检查表示扩展带来的训练收益与遗忘，而非只追总体榜单。

## 阅读与材料边界

本笔记由本轮亲读官方卡、博客、报告 HTML/TeX 与有关源码后整理。数字是官方报告值，未下载权重、安装依赖、运行厂商代码或进行付费推理；没有本地复现成绩。原始文件和校验和保存在同级 `src/`，PDF 只保留官方链接。手绘图是方法解释，不能替代官方实验原图。

> 📊 相关可视化：[[Topics/13_base_model/Tencent_Hunyuan/Variants/261208_WeMM_Embedding_Omni/wemm_embedding_omni_poster_zh.html|中文 Poster]]
