---
title: "Gemini Live 1 / Duplex 1：把同时看、听、说与全球任务完成分开验证"
type: model-note
date: 2026-12-17
created: 2026-12-17
updated: 2026-12-17
html_tabs: true
status: read
tags: [base-model, specialist, release-watch]
---

# Gemini Live 1 / Duplex 1：把同时看、听、说与全球任务完成分开验证

> [!tldr] 我的判断
> 这组发布最值得关注的是全双工交互成为单独的训练与评测目标，而非只把模型首包变快。Duplex 的人偏好与连续视频对话较强，Live 1 的多语言任务完成更强；两者并非一个在所有维度领先的型号。资料尚未给足训练配方与完整评测方法，不把宣传排名当独立复测。

## 首发、命名和家族归属

[官方发布博客](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-live-duplex-1/) 原始 `datePublished=2026-12-16T20:00:00+00:00`，换算北京时间 **2026-12-17 04:00**；页面可见12/16不能直接写成北京时间。两张模型卡列 Published16December，日级展示不覆盖博客明确时刻。不用dateModified、抓取时间或API文档更新时间定首发。

官方明确是从Gemini4Live升级、采用Transcribe1启用的新命名，同时包含新增全双工模型。它们是实时音视频专项，不是Gemini5或通用主干新正代；本Atlas将同日、共同基础的Live1/LiveDuplex1合为一个发布族横向对比。此前12/03的Gemini4Audio节点保留，不把重命名当作旧节点首发日期失效，也不为2000个声音建立SKU。

一手材料：[Live1模型卡](https://deepmind.google/models/model-cards/gemini-live-1/)、[Duplex1模型卡](https://deepmind.google/models/model-cards/gemini-live-duplex-1/)。两份 [Live评测方法](https://deepmind.google/models/evals-methodology/gemini-live-1/) / [Duplex评测方法](https://deepmind.google/models/evals-methodology/gemini-live-duplex-1/) 实际跳转PDF，本轮只做HEAD确认、保留链接，**未取得完整方法正文**。

## 机制：同时处理流，而不是语音输入输出的简单包装

![手绘机制示意：两条实时交互路径](src/assets/handdrawn-20261217.png)

Live1面向全球生产语音Agent，强调任务执行中更自然的旁白与多步函数调用，避免反复用固定填充句拖延。Duplex1持续把进入的音频、视频和自己的语音编在连续流里：说话时仍能看和听，允许简短确认不打断长回答，也允许用户真正重定向，或模型主动接话。

这些是官方描述的行为与系统能力，不是已公开的注意力结构、音频tokenizer、loss或训练阶段。模型卡均说主要基于Gemini3Pro并扩展Gemini4Hydrogen能力；博客称共同基础来自Gemini4Live。两种说法分别描述底层依赖和产品继承，不能自行推导具体权重混合、蒸馏比例或参数规模。

| 条件 | Live 1 | Live Duplex 1 |
| --- | --- | --- |
| 输入 | 音频、图像、视频、文本 | 持续流式音频与视频 |
| 输入上下文 | 至多128K token | 至多64K token |
| 输出 | 音频与文本，64K token | 持续音频与文本，64K token |
| 语言/声音 | 博客70+语言、2000+声音 | 主要优化英语，2000+声音；其他语言质量可变 |
| 产品角色 | 全球语音Agent、生产任务执行 | 全双工视听协作、倾听提示、主动接话 |
| 渠道 | AIStudio、GeminiAPI、移动GeminiApp | AIStudio、LiveInteractionsAPI；不据此承诺App全面可用 |
| 知识截止 | 模型卡January2025 | 模型卡January2025 |

缓存输入官方称95%折扣，是缓存token计价条件，不等于总请求便宜95%、算力下降95%或所有流自动命中。API支持WebRTC/WebSocket、异步工具调用与Searchgrounding；API新功能不是独立新模型。没有实际调用、账单或生产SLA。

## 结果一：AA完整表，人偏好与任务完成不能混为一项

![官方AA Speech-to-Speech Index完整表](src/assets/official-1.webp)

| 模型/effort | S2S Index↑ | BigBenchAudio reasoning↑ | Tau2.0 EN↑ | Arena ELO↑ | Task success↑ |
| --- | ---: | ---: | ---: | ---: | ---: |
| GeminiLiveDuplex1 Medium | 90.9 | 98.3% | 84.7% | 1112 | 94.7% |
| Phonic1.1 High | 90.2 | 99.5% | 87.1% | 1044 | 93.2% |
| GeminiLive1 High | 89.6 | 96.9% | 86.9% | 1028 | 95.8% |
| Phonic1 High | 89.1 | 98.9% | 85.6% | 1016 | 94.4% |
| Gemini4Live High | 86.6 | 97.9% | 79.3% | 1020 | 90.7% |
| GrokVoice3.0 | 85.5 | 98.5% | 66.9% | 1066 | 94.8% |
| Realtime1-Mini | 85.0 | 99.7% | 80.7% | 1005 | 82.6% |
| GPT-Live-1 Astra,Medium | 83.6 | 90.1% | 80.4% | 962 | 89.6% |

官方公告的AA第1/第3是此发布快照；不同effort条件、统计不确定度与完整跑测协议尚不足。Duplex1 ELO高于Live1，但Tau2任务完成84.7%低于Live1的86.9%；BigBenchAudio也非第一。不能把综合排名翻译成每项全胜。

![官方Tau2与Arena散点图，保留原坐标](src/assets/official-2.webp)

散点图含15个模型，其中未列精确数值的点不从像素估成高精度新成绩。它显示多目标前沿，而非统一成本预算下已证优势。

## 结果二：感知、全双工与带视频的反例

![官方Hume VoiceEQ](src/assets/official-3.webp)

HumeRealWorldVoiceEQ是五类对话因子的1–5均分。原图依次：Duplex1Medium4.09、Live1High4.01、Gemini3.1FlashLive3.93、GPT-Live-1 3.93、GPT-Realtime-2 3.52、GrokVoice2.0 3.52、GrokVoice3.0 3.49、GPT-Realtime-2.1 3.47、DeepgramCascade-2 3.46、GPTRealtime-Mini3.44、InworldCascade-3 3.06。图未给听评人数、误差区间和显著性，不据小差值宣称统计显著。

![官方Full-Duplex-Bench v1.5](src/assets/official-4.webp)

四任务平均（用户打断、倾听提示、背景语音、旁人对话）为Duplex1Medium88.4%，GPT-Live-1 Medium80.1%。是4任务平均，不是所有场景成功率88.4%。

![官方LiveAV-Bench完整分项](src/assets/official-5.webp)

| 模型 | Overall↑ | Natural/turn-taking↑ | Smart/VQA&proactive↑ | Fast/latency score↑ |
| --- | ---: | ---: | ---: | ---: |
| Duplex1 | 72.8 | 75.2 | 62.3 | 93.2 |
| Live1 | 66.6 | 60.2 | 63.7 | 88.7 |
| Gemini4Live | 62.3 | 56.8 | 60.9 | 78.3 |
| Qwen3.8-Omni | 47.6 | 44.9 | 45.4 | 58.4 |
| GPT-Realtime-2.1 | 47.1 | 48.7 | 51.0 | 37.6 |

Gemini在本图均为Medium。Duplex总体领先，但Smart62.3低于Live1的63.7；Fast93.2是标准化分数，**不是93.2毫秒**。LiveAV测试视频流下轮换/打断、视觉问答、屏幕理解和场景变化时幻觉；完整研究方法链接仍需补读。

## 结果三：全球任务完成与部署边界

![官方Sierra TauVoice3.0全部柱](src/assets/official-6.webp)

| 模型/effort | Overall pass@1 |
| --- | ---: |
| Live1 High | 88.0% |
| AyaZero Max | 87.3% |
| Phonic1.1 High | 87.3% |
| Phonic1 High | 83.2% |
| Duplex1 Medium | 82.0% |
| GPT-Live-1 Medium | 79.9% |
| Gemini4Live High | 79.2% |
| GrokVoice2.0ThinkFast High | 71.4% |
| Gemini3.8LiveExtendedThinking High | 68.5% |

Live1较Gemini4Live提高8.8个百分点，不能和另一张Tau2的79.3%直接拼成同协议变化。Duplex在此为82.0%，显著提醒“最自然对话模型”不自动等于“最强多语言任务Agent”。

所有生成音频官方称有SynthID；倾听中的“嗯”也可能被误解为支持有害内容，因此安全评估必须覆盖连续交互。模型卡的前沿安全判断继承Gemini3.7Flash与4Hydrogen的评估，不等于本轮独立把所有实时风险重测；偶发慢响应、超时、幻觉与跨语音质差异仍存在。

## 研究启发、证据缺口与关联

> [!insight] 时间轴也是任务的一部分
> 语音Agent训练应同时记录何时说、何时听、何时让出对话与工具完成状态。用独立任务成功、用户重定向正确性、视觉更新、感知自然度和成本/延迟约束，避免把短促确认当成任务完成。Live与Duplex之间的取舍本身就是比综合榜单更有价值的实验设计线索。

已亲读官方博客、两张HTML卡及六张原图。尚缺完整PDF评测方法、参数/数据/训练loss/算力、可复现配置、语言分项与人评N/CI；没有独立推理、语音听测或模型训练。官方图是原件，手绘为解释，不把缺失数值补零。

关联：[[Gemini-Transcribe-1]]、[[Gemini-4-Audio]]、[[LongCat-AudioDiT2]]。

> 📊 相关可视化：[[gemini_live1_poster_zh.html|中文Poster]]
