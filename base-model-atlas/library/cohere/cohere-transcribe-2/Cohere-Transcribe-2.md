---
title: "Cohere Transcribe 2：一次编码的转写、词级时间戳与强制对齐"
type: model-note
organization: Cohere Labs
release: 2026-12-07
year: 2026
url: "https://huggingface.co/CohereLabs/cohere-transcribe-2.0"
license: Apache-2.0
tags: [model-note, speech, asr, alignment, cohere]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-08
updated: 2026-12-08
---

# Cohere Transcribe 2：把转写文本与可定位的音频证据一起输出

> [!tldr]
> 这一代最有价值的变化是把“识别说了什么”和“每个词在何时出现”接到同一个声学编码器上：2B 与 Nano 450M 提供逐字稿、清洁稿和强制对齐。它适合给音频 Agent 建立可回放的证据坐标，但不提供原生逐 token 流式、自由提示词或说话人分离。2B、Nano、两份 vLLM 格式仓合并为一个语音专项 family，不增加 Cohere 通用主干代际。

![手绘机制示意：同一声学编码器接转写与时间头，非运行结果](src/assets/method_20261208.png)

## 发布依据与资料边界

官方 CohereLabs 活动中，2B 模型的 `publish` 为 **2026-12-07T13:16:41.975Z**，即北京时间 **12 月 7 日 21:16:41.975**；Nano 与两份 vLLM 仓在随后数秒公开。模型仓创建时间 12 月 4 日不当作首发，12 月 4 日榜单快照也不是发布日期。原始活动 HTML 与提取事件保存在 `src/`。

> [!warning] 完整报告正文尚缺
> 已亲读两份完整模型卡、服务格式卡、2B/Nano 配置与 API 文档，并保存官方五张图。官方发布博客和技术报告落地页在本机、Linux 正常 TLS 重试及网页读取服务均失败；只保留官方报告链接，没有抓取 PDF，也没有据摘要补造训练语料或配方。下列成绩是官方卡汇报，未在本机运行模型或调用付费转写 API。

## 家族与配置：大编码器，小解码器

|项目|Transcribe 2|Transcribe 2 Nano|
|---|---|---|
|标称规模|2B|450M|
|HF 参数计数|2,147,302,279|456,018,823|
|编码器|48 层，hidden 1280|24 层，hidden 768|
|解码器|8 层，hidden 1024|4 层，hidden 1024|
|词表 / GQA|16,384；8 query / 4 KV heads|相同|
|编码器时间头取层|CTC 第 8 层；边界第 24 层|CTC 第 8 层；边界第 18 层|
|共同输入|16 kHz 单声道音频 → 128-bin log-Mel|相同|
|共同许可|Apache 2.0|Apache 2.0|

FastConformer 编码器含 RoPE、QK normalization、SwiGLU、RMSNorm；轻量 Transformer 解码器自回归生成文本，额外两个小头承担时间定位。卡片披露从头训练、文本 token 交叉熵、Bayes-risk CTC 和边界二元交叉熵，但完整数据配比、规模、清洗、训练预算和消融没有在当前可读材料中展开。不能由“同一编码器”推导为一次调用就免去所有对齐后处理。

支持的 14 个语言代码为 ar、de、el、en、es、fr、it、ja、ko、nl、pl、pt、vi、zh。文件和 URL 被重采样为 16 kHz，多通道先平均为单声道；已准备的数组要满足该输入约定。35 秒以上音频在安静位置自动分块，依靠 `audio_chunk_index` 重新合并；这与原生连续流式解码不同。

## 三种输出不是同一种精度声明

转写通过 `processor.apply_transcription_request` 与 `generate`；默认 greedy decoding，`transcript_mode=verbatim` 保留犹豫词和重复，`clean` 删去这些口语现象。清洁稿更适合听写，但不能作为忠实逐字记录的等价替代。

词时间戳有两条路径：`return_alignment_logits=True` 配合 `align_word_timestamps` 使用完整 **10 ms** 路径；`return_word_timestamp_logits=True` 或当前 vLLM 使用 **80 ms** CTC 路径。这里的 10/80 ms 是输出时间分辨率，不是“每个词误差小于 10/80 ms”的准确率保证。中文和日文按 token 定位，其他语言按词；时间戳只支持每输入一条 greedy 或 sampled 序列，不能把多 beam 输出直接等同处理。

强制对齐则给定已有转写稿，只运行编码器而不进行文本解码。稿子应覆盖全部语音；超出音频或无法匹配的词会列入 `unaligned_words`，并用 `alignment_error` 解释。音频 Agent 不能悄悄丢弃这些词后声称“全部引用已对齐”。自动语言检测也不输出预测的语言标签；短于 4 秒且已知语言时应显式传入语言，否则短片段错误可能明显上升。

## 核心结果与可比条件

![官方性能总览；图中短音频 4.4 为七公开集四舍五入值，不是九集平均 4.97](src/assets/summary.png)

|指标与方向|2B|Nano|03-2026 旧 2B|
|---|---:|---:|---:|
|Open ASR 九集 WER，↓|4.97|5.77|6.72|
|Open ASR 七公开集 WER，↓|4.39|5.22|6.26|
|Far-field WER，↓|8.13|12.95|15.03|
|长音频六集 WER，↓|7.77|8.20|14.07|
|FLEURS 14 语种平均 WER/CER，↓|2.99|4.51|5.33|
|SwitchLingua 混语 WER，↓|7.05|14.91|17.31|
|HushBench 有任何输出的片段比例，↓|0.00|0.61|48.71|
|FA-Bench 强制对齐 F1，20 ms 容差，↑|71.0|71.4|未提供|
|FA-Bench 自身转写时间戳 F1，20 ms，↑|68.3|68.5|未提供|
|Nyra 自身转写时间戳 F1，50 ms，↑|80.4|80.1|未提供|
|一张 H100、长音频 vLLM RTFx，↑|4,310|8,120|2,735|
|相同服务设置加词时间戳 RTFx，↑|3,969|6,115|未提供|

Open ASR 使用 2026-12-04 的 v1.18.0 榜单快照；九集含两个隐藏集，七公开集均值不能与九集均值混比。FLEURS 对中、日、韩采用 CER，其他语言 WER；跨语言平均是混合误差口径。原卡中阿拉伯旧模型 29.19 带星号，表示官方自行按榜单 normalizer 运行。其余自跑项使用自动语言、逐字模式与官方文本归一化；Nyra 宏平均是官方自行汇总，不是该榜单公布的统一平均。

相对旧 2B，九集 WER 的相对降幅约 26.0%，远场约 45.9%，但这些是不同数据集上由原始数字计算的误差变化，不是所有真实场景的保证。Nano 的混语 WER 14.91 明显差于 2B 的 7.05；Nano 时间定位 F1 略高，也不说明其转写文本同样准确。

![官方精度与吞吐 Pareto；该图使用一张 H200，不能拼到 H100 服务数字上](src/assets/pareto.png)

RTFx 是处理音频时长与运行耗时的比值。H100 长音频服务表固定 128 个并发请求；Open ASR 另列 H200 七集吞吐 8,718 / 20,472，硬件和工作负载不同。B200 上 60 秒音频 0.14 秒属于另一套 fast-gpu-asr 条件，不能作为在线单请求通用延迟。

![官方人类偏好；保留置信区间与比较对象，非本轮复测](src/assets/human_eval.png)

英语对旧版的 70.8% 偏好胜率是盲评加单独复核的成对结果，不是 WER，也不是“70.8% 语句正确”。卡片声明开放模型榜领先、整体排在两个商业 API 后；这是发布时的榜单定位，不能写成永恒 SOTA。技术词实体匹配与某些商业 API 仍有差距，官方总览本身也展示了这些落后项。

## 部署与失败边界

当前 Transformers 支持在 main 分支，卡片要求 Python 3.11+，不能把“下一版将支持”写成任意稳定 pip 版本均已支持。vLLM 仓保存的是同一权重的服务布局；Nano-vLLM 同理，不单列模型。没有执行任何安装命令、下载权重或拉取容器。

无原生流式、无自由文本提示/自定义词表、无说话人 diarization；vLLM 的 WebSocket 方案依赖 VAD 分段。时间戳评测仅覆盖英语、法语、荷兰语，不能由 14 种转写语言推断 14 种时间定位均已验证。HushBench 的 0.00 是该测试集观测值，不证明永不幻听。

![官方短片段语言检测差异；正值意味着自动检测更差](src/assets/lid_length.png)

> [!insight]
> 音频训练材料应同时保留逐字稿、清洁稿、时间引用与无法对齐标记，避免把清洁文本误当原始话语。验证器应分开检查文字准确率、证据时间定位和说话人归属。一个组件兼具三种输出，并不消除这三种误差之间的差别。

## 来源与关联

- [HF 模型卡 · 2B](https://huggingface.co/CohereLabs/cohere-transcribe-2.0)、[Nano](https://huggingface.co/CohereLabs/cohere-transcribe-2.0-nano)：完整接口、配置、成绩与限制，原 MD 在 src。
- [官方 publish 活动](https://huggingface.co/organizations/CohereLabs/activity/all)：确日依据。
- [官方技术报告落地页 · 本轮未取得正文](https://cohere.com/research/papers/cohere-transcribe-2-0-robust-speech-recognition-with-timestamps-2026-12-07)、[发布博客 · 本轮读取失败](https://cohere.com/blog/transcribe-2)。
- [官方 API 文档](https://docs.cohere.com/docs/transcribe)：服务接口；不据此反推所有开源实现条件。
- [[Topics/13_base_model/NVIDIA_Nemotron/Variants/261028_Nemotron_3_5_Transcribe/Nemotron-3.5-Transcribe|Nemotron 3.5 Transcribe]]可作为语音大模型对照，实际入口由 Atlas 节点检索。

> 📊 相关可视化: [[transcribe2_poster_zh.html|Cohere Transcribe 2 中文 Poster]]

## 2026-12-09博客读取状态补充

官方博客现可经网页文本提取读取，日期确认为12/7；本机与Linux正常TLS仍未取得原HTML，技术报告正文仍缺。博客七公开英语集WER4.39/5.22，与模型卡九集合计4.97/5.77分开，不构成结果矛盾。博客吞吐图H200离线与H100在线服务条件也分别保留。本次只补来源可读状态，不增加模型事件、不重测。

[官方博客](https://cohere.com/blog/transcribe-2)。已读网页文本不冒称原始HTML归档；完整报告与独立复测缺口继续保留。
