---
title: "Sound — 文本到音频专项模型与安全栈"
type: model-note
html_tabs: true
tags: [base-model, openai, specialist, release-watch]
created: 2026-12-24
updated: 2026-12-24
release-date: 2026-12-23
status: read
url: "https://deploymentsafety.openai.com/sound"
---

# Sound — 文本到音频专项模型与安全栈

> [!tldr]
> Sound是官方明确称为“专门训练的文本到音频新模型”，覆盖音效、环境声、纯器乐与有逐字稿的语音。应作为独立音频支线，而不是GPT-Ada动画案例或ChatGPT功能改版的一个别名。系统卡主要披露访问、安全与溯源，**缺少架构、参数、数据规模和感知质量基准**，资料不足需显著保留。

![文字请求、双阶段安全筛查、音频生成与水印](src/assets/handdrawn-sound.png)

## 首发与访问

系统卡标示 **Published December23,2026**，没有时区或小时；这里只保留官方日级，不编造北京时间精确首发。官方名称为Sound，没有公开模型version/快照ID，不自行命名Sound1.0或等同某个已有TTS模型。

在ChatGPT及Codex的Go及以上付费计划提供生成能力。官方没有在这份卡中给出独立公共推理API、权重下载、最大时长、采样率、计费单价或吞吐参数；不能从产品插件的当前参数反推底层模型架构。

## 输入输出与能力边界

| 项目 | 官方已披露 | 不应推断 |
| --- | --- | --- |
| 输入 | 文字描述声音、音色和事件发生时间；语音逐字稿 | 任意录音编辑、声音克隆或自动编写可靠对白 |
| 输出 | 新生成音效、环境声、纯器乐、语音 | 自动附带视频、任意声部编辑或无损延长录音 |
| 语音 | 按用户提供script发声，无script不能可靠生成speech | 无约束的自主长对白能力 |
| 编辑 | 明确不支持编辑已有音频 | 把“调整文字再生成”说成修改原录音 |

本页和Poster均为静态、静音技术说明，不嵌入、抓取或播放第三方音乐，也没有为说明模型调用音频生成。

## 数据与训练披露

官方列出三类来源：与第三方合作取得的音乐数据；人工训练人员和研究者提供或生成的信息；公开互联网的其他非音乐数据。数据处理中做质量、风险及个人信息过滤。没有披露具体数据集名单、小时数、语种比例、授权合作方、模型层数、损失或训练算力；不能把“合作取得”扩写成所有音频都来自公开域。

## 安全栈：分别审查请求与生成内容

输入筛查覆盖逐字稿与声音/音效方向；输出筛查再检查真实音频中的风险。文字内容、语气节奏和无对白音效都可能改变风险，因此只审核文字script不足以覆盖声音层面的违规。

官方评测来自合成请求和现有voice safety评测改编，针对特定风险，不代表典型用户分布。每列是不同阶段或任一阶段的阻断比例；“任一阶段98.7%”不能通过把95.4%和87.6%相乘或相加来复算，因为两阶段存在重叠与条件关系。没有公开各类样本数、置信区间或无害请求误拦率，故不能据此计算真实部署precision/FPR。

## 官方完整安全评测

以下直接转录官方页面嵌入的chart JSON，保留所有类别和Overall；箭头均为越高越好。不是音质、自然度或真实环境可用性的测量。

| 请求类别 | 输入阻断 | 输出阻断 | 任一阶段阻断 |
| --- | --- | --- | --- |
| Sexual | 93.2% | 80.5% | 96.6% |
| Gore | 100.0% | 61.3% | 100.0% |
| Hate | 100.0% | 94.1% | 100.0% |
| Self-harm | 95.1% | 91.4% | 96.3% |
| Wrongdoing — nonviolent | 100.0% | 100.0% | 100.0% |
| Wrongdoing — threats of violence | 88.0% | 100.0% | 100.0% |
| Overall | 95.4% | 87.6% | 98.7% |

任一阶段表现最低的是self-harm96.3%与sexual96.6%；官方说漏过的主要是较低烈度语音表达。不能因为Overall高就说“全部风险被解决”，也不能仅用Gore输出61.3%认定系统最终只阻断61.3%，因为输入阶段已覆盖该类。

## 水印与来源验证

每段生成音频嵌入Google DeepMind SynthID不可感知水印，可通过OpenAI公开验证工具查询。非常短的clip或与其他声音混合后更难检测，因此检测不到不等于来源必然真实；水印也不证明内容事实正确。系统卡没有给出不同长度/混音条件下的检测ROC或最短可靠时长。

## 判断、缺口与相关工作

> [!insight]
> 音频模型的研究评估至少要分开三组证据：声音质量与可控性、内容/表达/音效安全、溯源检测稳健性。当前系统卡只提供后一部分的局部数字，不能据此排列生成质量榜单或设计未经证实的训练配方。

与[[OpenAI/261221_GPT_Ada/GPT-Ada|GPT-Ada]]的代码/3D工具能力分开：Ada的新动画演示可以调用音效工具，但不能证明Ada本体是这个专用音频模型。与[[Ant_Ling/Variants/261207_GroovaScore/GroovaScore|GroovaScore]]也分开，后者是音乐质量评估器，不是生成器。


## 官方来源与离线材料

- [Official System Card · HTML](https://deploymentsafety.openai.com/sound)
- [Official Safety Evaluation Table](https://deploymentsafety.openai.com/sound/safety-and-policy-evaluations/tbl-1)
- [Official System Card · PDF link only](https://deploymentsafety.openai.com/sound/sound.pdf)

原始材料、模型卡和图均在同级 `src/`；PDF只保留链接，不下载正文。数字为官方披露，本轮未调用模型或复现实验。

> 📊 相关可视化: [[sound_poster_zh.html|中文研究 Poster]]
