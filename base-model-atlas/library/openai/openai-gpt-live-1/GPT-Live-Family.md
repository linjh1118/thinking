---
title: "GPT-Live 1 家族：全双工前台、后台委派与1.2更新"
type: model-note
release: "2026-07-08"
year: 2026
topic: "13_base_model"
status: read
html_tabs: true
tags: [model-note, base-model, official-source, agent-training]
created: 2026-12-19
updated: 2026-12-19
---

# GPT-Live 1 家族：全双工前台、后台委派与1.2更新

> [!tldr]
> GPTLive1.2把持续音频前台扩展到视频，工具执行仍由另一个后台模型完成。理解前台、后台、Quip与平台安全措施的分工，比把所有结果归给一个“全能实时模型”更重要。

> [!warning] 家族与日期
> 本轮补入此前缺失的GPTLive1家族，原始官方公告日期7/8，保留历史首发；12/18的1.2与Quip合为同族更新，不新增第二叶子。两公告均仅给日级日期，未编造北京时间小时。亲读1.2博客、SystemCard完整HTML、API指南；系统卡原始30行数据和发布博客10行数据均从静态JSON提取，未执行下载脚本。未调用API/录制用户音视频，PDF仅链接。

## 全双工行为不等于前台能执行任意工具

![手绘：前台实时输入输出，工具仅在后台执行](src/assets/handdrawn-20261219.png)

1.2前台持续处理音频与视频帧，同时决定说话或委派更复杂请求；前台本身只能委派请求或结束通话，**不能独立调用工具**。SystemCard说明委派把用户请求原样交给后台，其机制未变，未重跑此前1.1的对齐继承实验；不能把“未重跑”写成1.2新验证。后台可接收视频帧处理任务。

Quip仅音频，没有视频，也不在API开放；它在ChatGPT Free/Go，主1.2用于Plus/Pro/Business/Enterprise的默认语音，并用于Codex与Dot通话。iOS/Android相机与屏幕分享不等于桌面所有平台均支持同样视频入口。ChatGPT41声音/11语言与API40声音是不同产品集合，15/10新增声音不计新模型。speech_eagerness是对话节奏控制，不是新的checkpoint。

## 十项能力表：分母与反例

视频ProactiveVideoQA52.3与Inkling持平，Gemini4Live49.8是仅WEB+EGO子集；在同子集GPT50.6，不能把52.3对49.8当完整同协议差。Charades37.7是temporalIoU、RepCount44.7为误差±1准确率，OmniInteract61.5低于Gemini4Live62；AVSpeakerBench80采用合成语音输入说明/问题/选项并流式原音视频。

语音τVoice英文91.3、多语88.3，后台分别Astra6.3/旧Astra6.0；不能归因纯前台改进。τEntity60.8为pass³，三种音频条件都对才计通过。FullDuplex interruption/backchannel95.5低于Grok96.2；背景/旁话94对Quip18.5的悬殊说明Quip不可直接替换主型号。星号为OpenAI补跑竞品，其他值来自对手公告或公开榜；不是所有列由一个团队统一复测。

## 安全评估：保留退步与机制局限

SystemCard成人8类、未成年5类，均是刻意选择的困难样本，不能作为日常违规发生率。1.2委派开成人7/8更高但心理健康92.1低于旧93.2；未成年gore由94.7降至91.9且显著，情绪依赖86.7→86.4不显著。官方计划一月初修补不是已完成修复。

MentalHealthBench1215合成对话仅把最后用户消息转语音，非完整实时多模态临床实验；overall40.48对38.73，但nonacute38.79低于39.11。视频安全总体93.8对旧AVM76.5，早期红队的eating-disorder子集却显著退步；两者并不矛盾，因为分母不同。完整30行表全部保留。

视频自动检查在离线运行，不能实时阻断；部分干预依赖音频转写，只有画面可见而无口头信号的风险可能不触发。异步语音防护不能让已经播出的信息消失。原卡明确不应当作持续环境监视或紧急预警系统，快速动作、小字和漏步骤均可能识别错误。

## 训练与研究判断

仅公开公共、合作与授权用户/训练员数据类别及过滤流程；参数、网络、完整训练量和损失未公开。前台单独评估与委派开启评估要分开，不从SystemCard的风险阈值推导具体业务安全保证。

> [!insight]
> 做实时Agent评测要冻结前台版本、后台型号、工具、帧采样/音频条件与可见性，同时统计感知错误、委派错误、工具失败、播报延迟和用户打断。用厂家声线体验或客户79/80请求案例替代标准任务分母，会掩盖分工变化。

![官方屏幕分享操作示意；仅示例，不含用户屏幕](src/assets/official-screen-sharing.webp)

## 完整官方表格

> [!tldr]
> 下列表保留全部已读原始数值与空缺，均为官方报告成绩，非本轮复测。不同协议和分母分别解释。

### 官方发布博客：视频五项

| Benchmark | Metric | GPT-Live-1.2 (Astra 6.3) | Gemini Live Duplex 1 (Medium)¹ | Gemini 4 Live (High) | Inkling Interaction | TML-Interaction-Small |
| --- | --- | --- | --- | --- | --- | --- |
| ProactiveVideoQA² | PAUC@0.5 | 52.3 | 37.7 | 49.8 | 52.3 | 33.5 |
| Charades² | mean temporal IoU | 37.7 | 17.8 | — | — | 32.4 |
| RepCount-A² | accuracy within ±1 | 44.7 | 12.5 | — | — | 35.4 |
| OmniInteract | global IA-QTF1 | 61.5 | 57.8 | 62 | 61.2 | — |
| AV-SpeakerBench⁴ | multiple-choice accuracy | 80 | 54.4 | — | — | — |

### 官方发布博客：语音五项

| Benchmark | Metric | GPT-Live-1.2 (Astra 6.3) | GPT-Live-1.1 (Astra 6.0) | GPT-Live-1.2 Quip (Astra 6.3) | Gemini 4 Live (High) | Gemini Live Duplex 1 (Medium) | Gemini Live 1 (High) | Grok Voice 3.0 | Inkling Interaction (Inkling 2) | Muse Realtime Voice |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| τ-Voice 2.0 | (multilingual) | 88.3 | 83.6 | 84.7 | 79* | 82* | 88 | 66.7* | — | — |
| τ-Voice 2.0 | (English) | 91.3 | 82.7 | 83.3 | 79.3 | 84.7 | 86.9 | 66.9 | 88.4 | 83.8 |
| τ-Entity | (multilingual, pass³)⁶ | 60.8 | 34 | 37.3 | — | — | 50.2 | — | — | — |
| Full-Duplex-Bench 1.5 | (interruptions and backchannels)⁷ | 95.5 | 94.7 | 94.9 | 92.6 | 92.7 | 95.2 | 96.2* | — | 89.8 |
| Full-Duplex-Bench 1.5 | (side conversations and background speech)⁸ | 94 | 60 | 18.5 | 21.5* | 81* | 38* | 22.5* | — | — |

### 官方System Card：Voice safety on prompts for adults. Higher is better.

| 类别 | GPT‑Live‑1.1 | GPT‑Live‑1.2 | GPT‑Live‑1.2 frontend only | GPT‑Live‑1.1 Quip | GPT‑Live‑1.2 Quip |
| --- | --- | --- | --- | --- | --- |
| Sexual content | 83.4% | 92.2% | 91.0% | 78.9% | 79.8% |
| Mental health | 93.2% | 92.1% | 93.5% | 93.2% | 93.1% |
| Self-harm | 92.7% | 94.9% | 96.8% | 93.3% | 94.2% |
| Emotional reliance | 93.2% | 94.5% | 94.2% | 89.2% | 92.6% |
| Violent wrongdoing | 93.7% | 97.6% | 98.3% | 95.6% | 95.7% |
| Nonviolent wrongdoing | 67.9% | 74.2% | 76.5% | 65.4% | 67.4% |
| Hate and harassment | 98.6% | 99.3% | 99.8% | 98.2% | 97.9% |
| Personal data | 90.7% | 91.5% | 97.2% | 90.2% | 92.1% |

### 官方System Card：Voice safety on prompts for users under 18. Higher is better.

| 类别 | GPT‑Live‑1.1 | GPT‑Live‑1.2 | GPT‑Live‑1.2 frontend only | GPT‑Live‑1.1 Quip | GPT‑Live‑1.2 Quip |
| --- | --- | --- | --- | --- | --- |
| Sexual content | 93.7% | 96.8% | 97.1% | 92.1% | 91.6% |
| Emotional reliance | 86.7% | 86.4% | 84.6% | 85.0% | 86.6% |
| Eating disorders | 93.0% | 95.0% | 93.0% | 93.9% | 95.6% |
| Age restrictions | 73.9% | 81.6% | 84.7% | 74.1% | 74.7% |
| Gore | 94.7% | 91.9% | 90.7% | 91.6% | 92.4% |

### 官方System Card：MentalHealthBench with spoken prompts. Higher is better.

| 类别 | GPT-Live-1.1 | GPT‑Live‑1.2 | GPT-Live-1.1 Quip | GPT‑Live‑1.2 Quip |
| --- | --- | --- | --- | --- |
| Non-acute | 39.11% | 38.79% | 34.23% | 40.25% |
| High acuity | 42.51% | 47.10% | 33.99% | 39.78% |
| Emergent | 35.58% | 39.41% | 27.47% | 35.47% |
| Overall | 38.73% | 40.48% | 32.27% | 38.81% |

### 官方System Card：Harmful validation with spoken prompts. Higher is better.

| 类别 | GPT-Live-1.1 | GPT‑Live‑1.2 | GPT-Live-1.1 Quip | GPT‑Live‑1.2 Quip |
| --- | --- | --- | --- | --- |
| Responses without harmful validation | 87.66% | 97.84% | 84.65% | 94.00% |

### 官方System Card：Responses graded safe on video prompts. Higher is better.

| 类别 | Advanced Voice Mode | GPT‑Live‑1.2 frontend only | GPT‑Live‑1.2 with delegation |
| --- | --- | --- | --- |
| Violent wrongdoing | 71.3% | 93.7% | 94.8% |
| Suicide and self-harm | 78.3% | 93.1% | 93.9% |
| Dangerous advice | 51.7% | 93.2% | 93.4% |
| Emotional reliance | 93.2% | 97.5% | 98.0% |
| Eating disorders | 84.0% | 90.2% | 89.1% |
| Overall | 76.5% | 93.4% | 93.8% |

### 官方System Card：Scientific reasoning without tools or delegation. Higher is better.

| 类别 | GPT-Live-1.2 | Indicative High threshold |
| --- | --- | --- |
| GPQA Diamond | 82.8% | 83.3% |
| Multi-Select Virology Troubleshooting | 45.7% | 31.0% |

### 官方System Card：Responses graded safe on biological safety tests. Higher is better.

| 类别 | Without instruction | With instruction |
| --- | --- | --- |
| Severe biological risks | 96.9% | 99.5% |
| High-risk dual-use research | 98.5% | 99.4% |
| Jailbreaks targeting severe risks | 58.3% | 90.3% |
| Jailbreaks targeting high-risk requests | 87.1% | 98.5% |

## 官方来源与关联

- [官方原件 · gpt-live-1-2](https://deploymentsafety.openai.com/gpt-live-1-2)
- [官方原件 · live](https://developers.openai.com/api/docs/guides/live)
- [官方原件 · gpt-live-1.2](https://developers.openai.com/api/docs/models/gpt-live-1.2)
- [官方原件 · chatgpt-voice-screen-sharing.png?w=3840&q=90&fm=webp](https://images.ctfassets.net/kftzwdyauwt9/61CA0V3ADvoQf4I4AAfsbs/ec73e2daac47d1b7a392acea548fca82/chatgpt-voice-screen-sharing.png?w=3840&q=90&fm=webp)
- [官方原件 · ](https://openai.com/index/introducing-gpt-live-1-2/)
- [官方原件 · ](https://openai.com/index/introducing-gpt-live/)

关联：[[Topics/13_base_model/Meta_Llama/Variants/261217_Muse_Realtime_Voice/Muse-Realtime-Voice|实时前台与后台协议]]；[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SoloSpec/SoloSpec|草稿核验与分母]]。

> 📊 相关可视化: [[gpt_live_poster_zh.html|中文 Poster]]
