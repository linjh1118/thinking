---
title: "Gemini Transcribe 1 / Live 1：批量与实时 ASR 的分工"
type: model-note
date: 2026-12-10
created: 2026-12-11
updated: 2026-12-11
url: "https://deepmind.google/models/model-cards/gemini-transcribe-1/"
tags: [base-model, specialist, release-watch]
status: read
---

# Gemini Transcribe 1 / Live 1：批量与实时 ASR 的分工

> [!tldr] 判断
> 这是把通用 Gemini 能力收敛到语音转写的两个专用工作点：批量侧追求长录音与对齐，实时侧处理电话压缩、短答和实体串。新命名不表示换成 Gemini 4 主干；官方卡明确从 Gemini 3 Pro 适配。应在同一 ASR family 比较，而非拆成两代。

## 日期、家族与证据

12 月 10 日官方模型卡写明 Published 10 December 2026，发布博客同日称 today announcing / available today。此前 Gemini 3.5 Transcribe 及其 Live 版本作为历史前代保留。API 接入、消费产品 rollout 和 Gemini for business 的 GA 是此次发布的渠道状态，不另建模型条目。本文采用官方发布日历日；官方没有在卡中提供精确首发时区时刻。

- [S1 模型卡](https://deepmind.google/models/model-cards/gemini-transcribe-1/)：上下文、基座、语言、安全与限制。
- [S2 发布博客](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-transcribe-1/)：首发、完整公开图、识别结果及集成说明。
- [S3 Gemini Audio 产品页](https://deepmind.google/models/gemini-audio/)：两种工作流、词汇偏置与入口。
- [评测方法报告，仅链接](https://deepmind.google/models/evals-methodology/gemini-transcribe-1/)：此无扩展名端点实际返回 PDF，本轮未归档或阅读其正文。

## 为什么分成两个模型

八小时会议与电话里的半秒“yes”不是同一个识别问题。前者需要时间对齐和长程一致性，后者必须在不完整上下文、8 kHz 压缩和噪声中判断实体与轮次。把最长音频、识别分数和实时延迟混成一张“能力上限”表会掩盖这种差别。

![批量与实时分工，手绘机制解释](src/assets/transcribe-mechanism.png)

| 项目 | Gemini Transcribe 1 | Gemini Transcribe Live 1 |
|---|---|---|
| 主工作流 | 预录音批量 ASR | 实时流式 ASR / 级联语音 Agent |
| 支持语言 | 93 | 88 |
| 卡中上下文 / 最大输出 | 1M / 256K tokens | 32K / 8K tokens |
| 核心输入条件 | 单次最长 8 小时 | 特别优化 8 kHz 电话、短答、噪声、字母数字 |
| 时间对齐 / 说话人 | 词级时间戳；少于 15 分钟录音最多 8 人区分 | 实时转写；不能套用批量 8 人与 8 小时承诺 |
| 领域词汇偏置 | 最多 1,000 词 | 最多 1,000 词 |
| 结构公开程度 | 从 Gemini 3 Pro 适配；具体参数量与训练配方未公开 | 同左；并无独立公开权重 |

“最多 8 人”有小于 15 分钟的前提，不能外推为 8 小时录音全程稳定八人 diarization。词汇偏置用于拼写已说出的词，不是指示模型插入清单内容。两者自动返回语言标签，适合路由、地区格式和后续处理，但语言识别不自动完成任何业务合规判断。

## 官方评测：保留各自协议

| 证据 / 指标 | 当前结果与比较 | 解释边界 |
|---|---|---|
| Artificial Analysis Streaming | Live 1 WER 2.6%，第 3 | 流式榜；不可和不同输入协议的批量榜直接排名 |
| Artificial Analysis Batch | Transcribe 1 WER 2.2%，前代 2.6% | 降 0.4 个百分点，约 15.4% 相对下降；不是 0.4% 相对下降 |
| Voice Arena Streaming | Live 1 的 WER / entity accuracy 均第 1 | 官方发布时快照；不是当前实时榜排名保证 |
| Voice Arena 预录音 | Live 1 第 3 | 与 Streaming 第一分开陈述 |
| SVQ Streaming | 12 locales、噪声条件接近干净语音，官方图领先所列对手 | 未取得 PDF 方法全文；不自造总体 WER |
| FLEURS | 25 个主要语言中，19 个低于 5% WER/CER | 同时包含 WER 与 CER，不能称所有 93 / 88 种语言都低于 5% |
| 批量处理速度 | 预录音比 Gemini 3.5 Transcribe 约快 30% | 官方对前代比较；不是端到端业务吞吐或任意硬件承诺 |

![Voice Arena Streaming 官方图](src/assets/official-benchmark-0.webp)
![Artificial Analysis Streaming 官方图](src/assets/official-benchmark-1.webp)
![Artificial Analysis Batch 官方图](src/assets/official-benchmark-2.webp)
![SVQ 噪声鲁棒性官方图](src/assets/official-benchmark-3.webp)
![口音评测官方图](src/assets/official-benchmark-4.webp)
![FLEURS 官方图](src/assets/official-benchmark-5.webp)

## 接口、训练与安全公开了什么

官方将开发入口指向 Gemini API / AI Studio，企业指向 Gemini for business，消费端包括 Gemini app、YouTube，并继续 rollout 到 Chrome 与 Antigravity。本轮没有实际调用这些 API，也没有把“入口可见”当作所有地区 / 所有账号都已开通。Live 会话连接有服务限制，生产端仍需重连和分段；卡中没有可据此推导出的无限实时会话保证。

卡中训练说明沿用 Gemini 3 Pro，知识截止为 2025 年 1 月；没有足够材料重建 ASR 训练数据、损失、采样或调优比例。安全引用 Gemini 3.1 Pro / 3.7 Flash 的既有评估，不能改写为两个 ASR 检查点在全部风险项上独立重新测过。

> [!warning] 仍需核验
> 长录音可能截断、说话人过分切割或身份漂移；低资源语言、重口音和噪声表现不均。完整评测方法仅 PDF 链接，没有在本轮阅读。发布博客已提供真实 WER 图，不能再写成“完全没有定量结果”。

## 对 Agent Training 的启发

语音 Agent 的奖励要区分普通词错误、关键实体错误与轮次边界错误。可固定同一批电话音频，分别统计实体串完全匹配、WER/CER、早截断率和交互完成率，再判断 ASR 的改善能否传到任务成功。自定义词表、音频分段、语言路由也必须一并冻结；单看模型名字与识别榜分数不足以证明 Agent 提升。

相关：[[Google_DeepMind/Variants/261208_Magenta_RealTime_3/Magenta-RealTime-3|实时音频中的时序与系统预算]]；[[Cohere/Variants/261207_Transcribe_2/Cohere-Transcribe-2|Cohere Transcribe 2 的评测协议]]。

## 阅读与材料边界

本笔记由本轮亲读官方卡、博客、报告 HTML/TeX 与有关源码后整理。数字是官方报告值，未下载权重、安装依赖、运行厂商代码或进行付费推理；没有本地复现成绩。原始文件和校验和保存在同级 `src/`，PDF 只保留官方链接。手绘图是方法解释，不能替代官方实验原图。

> 📊 相关可视化：[[Topics/13_base_model/Google_DeepMind/Variants/261210_Gemini_Transcribe_1/gemini_transcribe_1_poster_zh.html|中文 Poster]]
