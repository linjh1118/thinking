---
title: "Muse Realtime Voice · 可异步委派的实时语音层"
type: model-note
html_tabs: true
tags: [base-model, model-note, agent-training]
created: 2026-12-18
updated: 2026-12-18
status: read
---

# Muse Realtime Voice · 可异步委派的实时语音层

> [!tldr] 我的判断
> 这是面向Agent的speech-to-speech专项：语音模型维持对话，复杂任务交给文本后端；它不是把工具直接装进语音模型，也不是无条件全双工。真正的工程价值在委派、轮次、打断与结果注入协议能否一致。

## 发布与日期
官方公告datePublished为2026-12-17T00:00:00Z，换算北京**12/17 08:00**；此前已驱动Muse产品，公告是对开发者开放Meta Model API的模型发布，不宣称这是第一次在任何产品内部运行。与Muse Voice Transcribe是不同任务线，不合并成ASR功能更新，也不是Muse通用语言下一代。模型ID `muse-realtime-voice-1.0`，只归一个发布节点，200多声音不拆SKU。

![对话、异步委派和回传，行为示意](src/assets/handdrawn-20261218.png)

## 轮次：边聊边工作，不是同时说听的架构保证
官方接口明确一条WebSocket对应一次对话；模型听到用户轮次结束才回复，用户在回复时开口，服务停止该回复。异步委派允许后端工作期间继续对话，结果在下一次回复整合，避免覆盖用户语音。这种产品行为不能冒称Gemini Duplex那类同时输出与持续理解的相同技术协议。

Fast Thinking只公开“发声前做简单推理，并改善推理/长上下文指令/多语表现”，没有参数量、内部网络、完整上下文长度、loss、训练样本/算力与消融。博客“数百毫秒”是平台级描述，未提供本轮P50/P95、硬件、网络、语言和负载分母，不把它当每次请求SLA。

## 两种委派：事件不可混用
| 路径 | 谁执行工作 | 回传 | 边界 |
|---|---|---|---|
| CLIENT | 已有Agent/工具/策略 | conversation.delegation.created后，用匹配delegation_id的delegation_output，再response.create | 每个结果文本≤1024tokens；不能把ID结构写死 |
| RESPONSES | 指定Muse文本模型调用工具 | delegation.tool_call → 每call_id返回function_call_output → delegation.response.create | 同一步按到达顺序回传；不接图像结果；函数与web_search可用、computer不支持 |
| 未配置 | 语音模型自身知识 | 无查询能力 | 委派默认关闭；实时天气等可能编造 |

客户端委派时可用developer instruction更新进度；不发response.create则不强制发声。RESPONSES模式conversation.delegation.created只是信息，服务拒绝delegation_output；不要把两套事件当一种。后端模型默认可变化，显式指定并核对session.created。基准使用 **Ember1.0 Max**，文档示例可用Ember1.1，不可把示例新版后端冒称基准配置。

## 音频与会话契约
24kHz、16-bit PCM、base64事件；不接图像、不输出纯文本模式；直连只WebSocket，无原生WebRTC/SIP（框架relay可向终端提供WebRTC）。handshake30秒内，所有设置首帧固定，**没有session.update**。session.created之后再发音频。服务原生处理被打断回复的历史裁剪；客户端停止播放并丢弃旧缓存，不能靠继续播放缓冲制造打断失败。

| 限制 | 官方值 | 注意 |
|---|---|---|
| 会话 | 60分钟 | 无resume token；重连传先前历史/摘要 |
| 客户端静默 | 约2分钟无输入可断 | 整个会话需持续发送音频，包括静音；不是空socket保活承诺 |
| 服务静默 | 可达10分钟 | 不能据此判断请求必失败 |
| instructions | 16384 tokens | 非完整模型context上限 |
| delegation_instructions | 4096 tokens | 单独预算 |
| preseeded_history | 总8192 tokens | 不自动执行其中尚未完成的委派 |
| 单item含结果 | 1024 tokens | 超限item被拒；下一事件仍可继续 |

VAD endpointing可调，600ms是示例，不是模型固定延迟。reply cancelled、failed、incomplete、completed分别处理。错误事件可拒一个instruction而保留会话，随后response.create可能在缺失新约束下发声，需要业务显式验收。

## 性能、成本与语言
AA S2S Index **87**；不是最高分（Duplex91、Phonic1.1和Live1为90）。AA报价每输入音频小时$1.41拆成voice$1.20+Ember1.0 tokens$0.21，竞争表截至12/16，问题音频口径。**实际语音API按连接墙钟$0.02/分钟、秒计费，静音也收费**，另加后端tokens与web_search。因此同一长会话的空闲会产生费用，不能把AA输入小时图误当服务总成本。

τ-Voice2 83.8%，EVA-A pass@1 **78.8% [75.0,82.5]**，EVA-X **91.1% [88.5,93.4]**，完整对照及竞争CI附后。不要宣称N/CI全缺：EVA两图确实公开CI，但N、完整评测代码、训练recipe与独立听测尚缺。AA均值/τ-Voice/无工具对话主观流畅性不是一种指标。

训练含70+语言，首版重点核验11种：英、法、德、西、葡、意、普通话、日、韩、印地、马来；70+不等于70+全有相同验收。200+预设声音中未知voice ID回退jade并在session.created报告，不必硬失败；口音列表不是每种语言的单独模型。

> [!insight] 可转化的评测
> 固定后端、委派能力、VAD等待和网络，再比较“用户可打断”“工具失败后如实播报”“查询未配置时是否幻觉”“重连约束是否保留”。异步工作成功不等于结果已播报，语音流完成不等于工具完成。这里仅亲读官方协议，没有录音、调用API、申请密钥或运行官方样例。

## 完整官方表格（不同协议分别保留）


### AA Speech-to-Speech Index

| 模型 | 分数 | 95% CI（原文有则保留） |
| --- | --- | --- |
| Gemini Live Duplex 1 (Medium) | 91 | 未提供 |
| Phonic 1.1 (High) | 90 | 未提供 |
| Gemini Live 1 (High) | 90 | 未提供 |
| Phonic 1 (High) | 89 | 未提供 |
| Muse Realtime Voice | 87 | 未提供 |
| Gemini 4 Live (High) | 87 | 未提供 |
| Grok Voice 3.0 | 86 | 未提供 |
| GPT-Live-1 (Astra, medium) | 84 | 未提供 |
| GPT-Live-1 (Sol, low) | 83 | 未提供 |
| Gemini 3.8 Live Extended Thinking (High) | 79 | 未提供 |
| Gemini 3.8 Live | 76 | 未提供 |
| GPT-Realtime-2.1 (High) | 73 | 未提供 |
| GPT-Realtime-2 (High) | 72 | 未提供 |
| Gemini 3.1 Flash Live (High) | 71 | 未提供 |
| GPT-Realtime-2 (Minimal) | 64 | 未提供 |
| Gemini 3.1 Flash Live (Minimal) | 63 | 未提供 |


### τ-Voice 2.0 Overall

| 模型 | 分数 | 95% CI（原文有则保留） |
| --- | --- | --- |
| Phonic 1.1 (High) | 87.1% | 未提供 |
| Gemini Live 1 (High) | 86.9% | 未提供 |
| Phonic 1 (High) | 85.6% | 未提供 |
| Gemini Live Duplex 1 (Medium) | 84.7% | 未提供 |
| Muse Realtime Voice | 83.8% | 未提供 |
| GPT-Live-1 (Astra, medium) | 80.4% | 未提供 |
| Gemini 4 Live (High) | 79.6% | 未提供 |
| GPT-Live-1 (Sol, low) | 74.7% | 未提供 |
| Grok Voice 3.0 | 66.9% | 未提供 |
| Gemini 3.8 Live Extended Thinking (High) | 65.1% | 未提供 |
| GPT-Realtime-2.1 (High) | 35.8% | 未提供 |
| Gemini 3.8 Live | 35.6% | 未提供 |
| GPT-Realtime-2 (High) | 34.0% | 未提供 |
| Gemini 3.1 Flash Live (High) | 31.8% | 未提供 |
| GPT-Realtime-2 (Minimal) | 29.6% | 未提供 |
| Gemini 3.1 Flash Live (Minimal) | 22.7% | 未提供 |


### EVA-A pass@1 (95% CI)

| 模型 | 分数 | 95% CI（原文有则保留） |
| --- | --- | --- |
| Cartesia Managed Agents (cascaded) | 86.2% | 82.5%–89.7% |
| Muse Realtime Voice | 78.8% | 75.0%–82.5% |
| ElevenAgents (cascaded) | 78.7% | 74.6%–82.6% |
| Grok Voice 3.0 | 70.0% | 65.5%–74.5% |
| Gemini 3.8 Live Extended Thinking (Low) | 66.7% | 62.0%–71.2% |
| GPT Realtime 2.1 | 56.1% | 50.7%–61.4% |
| Gemini 3.8 Live | 43.3% | 38.1%–48.6% |


### EVA-X pass@1 (95% CI)

| 模型 | 分数 | 95% CI（原文有则保留） |
| --- | --- | --- |
| ElevenAgents (cascaded) | 98.1% | 96.9%–99.1% |
| Cartesia Managed Agents (cascaded) | 96.4% | 94.8%–97.9% |
| Muse Realtime Voice | 91.1% | 88.5%–93.4% |
| Grok Voice 3.0 | 90.0% | 87.0%–92.7% |
| Gemini 3.8 Live Extended Thinking (Low) | 84.2% | 81.0%–87.3% |
| GPT Realtime 2.1 | 82.6% | 79.2%–85.9% |
| Gemini 3.8 Live | 81.1% | 77.3%–84.7% |


### 成本图原始tooltip（保留重复厂商系列名；具体模型顺序见原HTML）

| 系列/模型 | 原始测量 | 数值 |
| --- | --- | --- |
| $4.20 | AA S2S Index | 90 |
| $4.20 | AA S2S Index | 89 |
| $4.15 | AA S2S Index | 87 |
| $3.50 | AA S2S Index | 79 |
| $0.84 | AA S2S Index | 76 |
| $1.75 | AA S2S Index | 71 |
| $1.50 | AA S2S Index | 63 |
| $8.12 | AA S2S Index | 91 |
| $3.59 | AA S2S Index | 90 |
| $4.80 | AA S2S Index | 86 |
| $5.83 | AA S2S Index | 84 |
| $4.47 | AA S2S Index | 83 |
| $10.75 | AA S2S Index | 73 |
| $4.14 | AA S2S Index | 72 |
| $3.07 | AA S2S Index | 64 |
| $1.41 | AA S2S Index | 87 |


## 官方来源与原始材料

- [S1] [官方原文 · extra-muse-voice-blog.html](https://research.meta.ai/blog/muse-realtime-voice)；离线原件 `src/extra-muse-voice-blog.html`。
- [S2] [官方原文 · extra-muse-voice-doc.html](https://dev.meta.ai/docs/muse-realtime-voice)；离线原件 `src/extra-muse-voice-doc.html`。

> 📊 相关可视化: [[Topics/13_base_model/Meta_Llama/Variants/261217_Muse_Realtime_Voice/muse_realtime_voice_poster_zh.html|中文 Poster]]
