---
title: "Gemini 4 Audio：实时对话与流式翻译的一族两支"
type: model-note
release: "2026-12-03"
year: 2026
url: "https://deepmind.google/models/model-cards/gemini-4-audio/"
tags: [model-note, base-model, google, audio, streaming]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-03
updated: 2026-12-03
---

# Gemini 4 Audio：实时对话与流式翻译的一族两支

> [!tldr]
> 新变化是把低首包延迟、可选推理、工具调用和主动视频交互放进 Live，同时用另一支 Live Translate 专门优化连续翻译；两者合并为 Audio 专项家族，不能当作两个 Gemini 通用正代。0.39 秒是首个音频的等待时间，不是工具完成时间，也不是市场全部模型中的最低值。

> [!warning] 阅读与证据缺口
> 已亲读官方发布博客、HTML 模型卡、Audio 产品页与八张官方结果图。两个 evals-methodology 扩展名不明的入口实际返回 PDF，初次响应被丢弃、未保存或阅读，随后只用 HEAD；完整评测协议保留链接，缺失部分不能用推测补齐。未调用 API、未独立复测。原始卡中的 Google 内部 preprod 地址不是公众入口。

## 日期、家族与部署范围

> [!tldr]
> 发布博客 datePublished=2026-12-02T17:00:00Z，换算北京时间为 12 月 3 日 01:00。网页显示的 Dec 2 不能直接填入北京时间每日表。

![手绘机制：两种任务并列，共享家族与上下文边界；非测量图](src/assets/handdrawn-method.png)

| 项目 | Gemini 4 Live | Gemini 4 Live Translate |
|---|---|---|
| 输入 | 音频、图片、视频、文本 | 音频 |
| 输出 | 音频与文本回应 | 音频与文本译文 |
| 上下文 | 128K 输入，64K 输出上限 | 同左 |
| 主要任务 | 实时会话、可选思考、工具调用、主动视频 | 跨 70+ 语言实时语音翻译 |
| 公众产品 | Gemini Live 等开始推出，Search Live 为逐步推出 | Translate / Meet 等按地区和资格推出 |
| 开发者 | AI Studio、Live API、Antigravity 预览 | AI Studio、Live API |
| 尚未交付 | Gemini for business API coming soon；眼镜 12/10 未来日期 | 企业 API coming soon；眼镜 12/10 |

模型卡称主要基于 Gemini 3 Pro，并扩展 Gemini 4 Hydrogen 能力；不能据此推断参数规模、MoE 结构或训练配方。知识截止为 2025 年 1 月。128K/64K 是接口容量，不是每次请求都能稳定达到的实际低延迟预算。[S1–S3]

## 实时模型真正改变了哪几个量尺

> [!tldr]
> 首包延迟、说话自然度、翻译起始等待、持续滞后和任务完成正确率是不同目标。必须画 Pareto 曲线，不能用一个“更快”覆盖全部。

Live 的 high thinking 在 AA Big Bench Audio 图中 TTFA 为 0.39s，旧 Gemini 3.8 Live 为 1.18s，约 3.03 倍之比；同图 Raon Speech Chat 为 0.04s，因此“最低首包延迟”不能无限定地成立。另一张推理准确率—速度图明确省略开放权重模型，而且没有标注每个点的精确准确率，本文保留原图、不目测填小数。

Tau Voice V2 是较接近 Agent 的语音任务指标：Live High 79.6%，旧 Extended Thinking 65.1%，提升 14.5 个百分点。图中 Phonic 1.1 High 87.1、Phonic 1 High 85.6 和 GPT-Live-1 Astra Med 80.4 仍高于它；官方这组图不能推导全面领先。

![官方首包延迟全图](src/assets/google-eval-1.webp)
![官方速度—推理准确率全图；没有点标值的不重建数表](src/assets/google-eval-2.webp)
![官方 Tau Voice V2 对照](src/assets/google-eval-3.webp)

| Tau Voice V2 配置 | 准确率 % |
|---|---:|
| Phonic 1.1 High | 87.1 |
| Phonic 1 High | 85.6 |
| GPT-Live-1 Astra Med | 80.4 |
| Gemini 4 Live High | 79.6 |
| GPT-Live-1 Sol Low | 74.7 |
| Grok Voice 3.0 | 66.9 |
| Gemini 3.8 Live Extended Thinking High | 65.1 |

## 翻译、声音与主动视频的实验边界

> [!tldr]
> 70+ 语言指覆盖范围；评测使用 12 语言对、1500 段语音。不能把覆盖数当成逐语言质量都得到验证。

翻译实验来自 FLORAS、ACL60/60、MCIF 的 1500 片段、12 语言对。S2S AutoMQM 衡量翻译质量，UTMOS v2 衡量自然度，WavLM similarity 衡量说话人身份，WavLM consistency 衡量持续过程中声音漂移。起始等待由超过 3 秒降至不到 2 秒，与持续流滞后 S2S YAAL 分开；后三张原图完整保留，不从图中估计未明确标出的点值。PDF 协议未读，采样和分组的进一步细节仍缺。

| 官方翻译图指标 | Gemini4 | Gemini3.5 | Qwen3.8 | GPT-Live1 | GPT-Realtime-Translate |
|---|---:|---:|---:|---:|---:|
| S2S AutoMQM ↑ | .64 | .54 | .66 | .63 | .53 |
| UTMOSv2 ↑ | 3.08 | 2.93 | 3.23 | 2.88 | 2.72 |
| WavLM Similarity ↑ | .24 | .20 | .03 | .06 | .12 |
| WavLM Consistency ↑ | .70 | .70 | .70 | .58 | .49 |
| Start Offset s ↓ | 1.83 | 3.20 | 3.41 | 6.23 | 2.72 |
| S2S YAAL s ↓ | 4.81 | 4.00 | 6.96 | 7.24 | 4.43 |

表格逐项抄录原图：新模型起始更快，但持续滞后4.81秒仍高于旧3.5的4.00秒，翻译质量.64也低于Qwen3.8的.66。不能将多指标trade-off包装成所有量尺同时领先。原图点标注值明确，附录PDF未读不影响如实记录这些已公开数字。

![官方翻译质量、声音质量、延迟多指标](src/assets/translate-eval-1.webp)
![官方翻译质量对起始等待](src/assets/translate-eval-2.webp)
![官方翻译质量对持续滞后](src/assets/translate-eval-3.webp)

OmniInteract 的 250 视频、1Q1A+1QnA，Global IA-QTF1 为 Live High 0.620、MiniCPM-o4.5 0.368、Aura 0.363、Qwen3.5-Omni Flash RT 0.323。Google 使用生产 API 并称遵循官方评测协议，竞品取论文报告，不是本次所有模型同机重跑。ProactiveVideoQA 的 PAUC@0.5 为 49.8、TML-Interaction-Small 33.5、Higgs Realtime Duplex 31.9，但只评 WEB/EGO 两域，占 82.7% turns，且把文本问题合成语音；不能表述为完整数据集分数。

![官方 OmniInteract 原图](src/assets/google-eval-4.webp)
![官方 ProactiveVideoQA 原图；正文说明子集限制](src/assets/google-eval-5.webp)

2000+ 声音为开发者预设范围。声音复制限 Tier 3 项目并要求口头同意；本文没有做复制实验。SynthID 水印用于音频输出检测，不等于杜绝冒用。Aira 原型由可信人工口译员配合，不能据演示认定可无人监督用于高风险导航或无障碍服务。

## 判断、实验建议与来源

> [!insight]
> 对语音 Agent Training，值得学习的是把“何时开口、何时调用工具、何时等待”拆成可评分行为。固定工具协议、网络与任务集合，分别测试首包、完成时长、打断恢复、工具成功率和不该插话时的沉默；否则高思考分数可能掩盖错误插话或长尾超时。

模型卡沿用父模型的部分前沿安全评测；不能把继承结果称为新 Audio 每一项独立实测。幻觉、耗时过长、超时和 token 上限仍被列为限制。训练数据配比、计算量、逐语言误差条与端到端工具延迟缺失。

- [S1 官方 HTML Model Card](https://deepmind.google/models/model-cards/gemini-4-audio/)
- [S2 官方发布博客](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-4-live-gemini-4-live-translate/)
- [S3 官方产品页](https://deepmind.google/models/gemini-audio/)
- [S4 Live 评测协议：PDF，仅保留链接未阅读](https://deepmind.google/models/evals-methodology/gemini-4-live/)
- [S5 Translate 评测协议：PDF，仅保留链接未阅读](https://deepmind.google/models/evals-methodology/gemini-4-live-translate/)

## 相关研究与可视化

> [!insight]
> 模型权重、调用它的工具协议、外围工作流和最终业务结果需要分别验收。发布与参数变化只能证明交付范围，不能代替同条件的训练前后比较。

关联：[[Topics/13_base_model/ByteDance_Seed/Variants/260829_GenFirst/GenFirst|GenFirst]] · [[Topics/13_base_model/Ant_Ling/Variants/2612_UBTree/UBTree-Family|UBTree]]。这些是方法对照，不暗示同一任务或可直接比较分数。

> 📊 相关可视化: [[Topics/13_base_model/Google_Gemini/Variants/261203_Gemini_4_Audio/gemini4_audio_poster_zh.html|中文 Poster]]
