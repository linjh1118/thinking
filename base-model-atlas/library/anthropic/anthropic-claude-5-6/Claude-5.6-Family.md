---
title: "Claude 5.6 · Opus / Sonnet"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, claude56]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# Claude 5.6 · Opus / Sonnet

> [!tldr] 同次发布的两种工作预算，共用一份家族笔记
> Opus 5.6 改善复杂编码、分析与空间理解；Sonnet 5.6 面向日常高频工作。两者都始终开启 thinking。按前代保持 token 单价，不保证任务总成本保持不变。

## 日期、可用性与归类

发布页 `<time datetime="2026-12-21">` 只有官方日级，无时区/小时。Opus 和 Sonnet 同归 Claude 5.6 family 主干，保留各型号的独立 API ID、价格、成绩和约束；不把 Duet、3D Builds、假期额度或 Fast mode 另立新模型。

两型号当天在 Claude Platform、AWS、Google Cloud、Microsoft Foundry 推出；付费 Claude 用户可选，Sonnet 成为免费计划默认。API ID 为 `claude-opus-5-6` 和 `claude-sonnet-5-6`。本轮只阅读材料，**未调用任何 Opus 或 Sonnet 推理**。

![手绘家族预算](src/assets/handdrawn-claude56.png)

## 方法信息与证据范围

官方叙述重点是更认真读取资料、核查工作、视觉与空间理解，以及更稳定的高容量日常工作。参数、层数、MoE/稠密结构、训练 token 和完整数据配比未在博客公开，不从旧 Claude 推断。本轮遵循不抓 PDF 的规则，System Card 地址已保存并以 HEAD 核实链接形态，未下载正文，因此完整训练与评估方法仍有缺口。

视觉能力通过读密集图表、文档、前端与 3D 软件操作体现。博客明确：Opus 不是为直接生成图片/视频而训练的专用生成模型，其视觉作品来自写程序、模拟和渲染。不能将这些示例写成原生图像输出接口。

## 完整成绩与反例

文末保留发布页三张完整对照表，含全部行、所有前代和对手，不仅选高分。默认各模型使用所报告最高 effort；FrontierCode 标注 Xhigh/High 的差异保留。RoboDojo Sim 是 Anthropic 自行运行、存在方法/设置差别；内部 CVE Rediscovery 关掉了 cyber/bio safeguards，不能当成生产部署防护开启时成绩。材料科学为内部基准。

Opus 的 FrontierCode 57.6、Terminal-Bench4.1 73.0、Science .1 79.3、AA v5.1 65；Sonnet 对应52.1/67.9/74.9/59。但 Sonnet 的 Terminal-Bench **从68.8降至67.9**。AutomationBench1.5 Opus63/Sonnet50均低于Neon71。Sonnet机器人59.6低于GPT75.5；这些都保留，不能用“全项领先”概括。

## 预算曲线比单个最高分更重要

FrontierCode Medium：Opus56对前代31且成本更低；Sonnet47对前代15，但成本 **$0.59 对 $0.37**，Low为42/$0.48。AA v5.1 Medium：Opus59对45、Sonnet49对28，官方估算成本更低；Opus High61约为GPT最高分61成本的三分之一。后者是基于AA token数的厂商估算，不是本轮账单。

Claude Code 中 Sonnet 默认为更充分核验引入更多工具上下文，官方说任务成本约多10%。所以低 token 单价和少花钱之间还隔着上下文长度、思考、重试与工具调用。材料科学 Medium46对前代33、约三分之二成本也是内部任务口径，不自动迁移到其他工作流。

## 演示如何支持、又不能支持什么

10分钟浏览器内虚拟Linux：Opus5.6成功3/5，5.5为0/5；放宽到12小时，两者都成功，启动35秒对约2分钟。PCB电机设计5.6通过3/5、5.5无全通过；板卡只模拟、没造实物，设计review自动化，第一条之后的视频消息为演示编写。拼图同一限时无指导图，5.6为5/5且13–17分钟，前代0/5。不能把5次演示当广泛可靠性的置信区间。

Sonnet外部540页文档查错94%对65%；内部投资银行模拟幻灯片1048处修改全对，前代漏44；设计bug修复多34%，视频只是选取的11处不匹配子样本。不同任务的分母不能混为一套benchmark。

## 接口、价格与安全路由

标准API每百万输入/输出：Opus $4/$20；Sonnet $2/$10。两者支持 preserved thinking 和 summarized thinking；thinking始终开，关闭会报错。原Sonnet5.5无思考调用应迁移到Low effort，并给足 max_tokens，而不是继续传关闭开关。Fast mode在Google Cloud可用，原生平台将来提供，最高2.5倍速度、$8/$40，是服务模式，不是第三个5.6模型。

![官方防护及路由说明](src/assets/official-40.webp)

官方对高风险请求采用防护，有时切换旧模型或拒绝；因此记录实际返回型号和路由，不能把所有响应都认作5.6。本笔记仅记录接入与防护状态，不研究密码分析或复现危险能力。假期额度、guest pass具有账户/地区/日期条件，不影响模型首发。

> [!insight] 核验应记录“实际工作预算”
> 对Agent训练与评测，应把effort、工具上下文、实际路由和任务成本一起冻结。模型更愿意检查工作可能提升可靠性，也可能增加成本；需要同时看真实完成率、核验次数和有效分母。

## 尚缺与相关

闭源模型结构和训练配方未公开；System Card PDF只链接，完整安全方法没有读到；不声称已独立复测。[[Claude-Fable-Mythos-5.2]] 与旧Opus/Sonnet保留历史型号。

## 一手来源与离线归档

- [官方来源 1](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6) · [followup-claude56.html](src/followup-claude56.html)


### 官方完整表 1

Unless otherwise noted, scores are at each model’s highest effort setting where reported. For more information, see the system card. † RoboDojo Sim: All scores are from our own runs. See the system card for methodology and setup differences. ‡ CVE Rediscovery: An internal evaluation run with cyber and bio safeguards off.

|  | Opus 5.6 | Sonnet 5.6 | GPT-6.3 Astra | Gemini 4 Neon | Gemini Helium |
| --- | --- | --- | --- | --- | --- |
| Agentic codingFrontierCode 2.0 Main |  |  |  |  |  |
| Agentic codingFrontierCode 2.0 Main | 57.6%Xhigh effort | 52.1%Xhigh effort | 44.1% | 46.2%High effort | 37.0% |
| Agentic codingTerminal-Bench 4.1 |  |  |  |  |  |
| Agentic codingTerminal-Bench 4.1 | 73.0% | 67.9% | 67.3% | 65.2% | 60.0% |
| Agentic scientific researchTerminal-Bench-Science 0.1 |  |  |  |  |  |
| Agentic scientific researchTerminal-Bench-Science 0.1 | 79.3% | 74.9% | 78.9% | 70.5% | 61.0% |
| Legal workHarvey LAB 2.0 (Elo) |  |  |  |  |  |
| Legal workHarvey LAB 2.0 (Elo) | 2219 | 2109 | 1996 | 1719 | – |
| General intelligenceAA Intelligence Index v5.1 |  |  |  |  |  |
| General intelligenceAA Intelligence Index v5.1 | 65 | 59 | 61 | 59 | 55 |
| Business workflowsAutomationBench 1.5 |  |  |  |  |  |
| Business workflowsAutomationBench 1.5 | 63.0% | 50.0% | 45.0% | 71.0% | 52.0% |
| HealthcareHealthBench Professional (AA, raw) |  |  |  |  |  |
| HealthcareHealthBench Professional (AA, raw) | 76.7% | 76.1% | 72.0% | 75.1% | – |
| Visual reasoningBenchCAD 2.1 (with tools) |  |  |  |  |  |
| Visual reasoningBenchCAD 2.1 (with tools) | 91.4% | 82.0% | – | – | – |
| RoboticsRoboDojo Sim† |  |  |  |  |  |
| RoboticsRoboDojo Sim† | 82.2% | 59.6% | 75.5% | 44.2% | – |
| CybersecurityCVE Rediscovery‡ |  |  |  |  |  |
| CybersecurityCVE Rediscovery‡ | 91.2% | 85.6% | – | – | – |
| Computational materials scienceInternal benchmark |  |  |  |  |  |
| Computational materials scienceInternal benchmark | 56.6 | 45.5 | – | – | – |

### 官方完整表 2

Unless otherwise noted, scores are at each model’s highest effort setting where reported. For more information, see the system card. † RoboDojo Sim: All scores are from our own runs. See the system card for methodology and setup differences. ‡ CVE Rediscovery: An internal evaluation run with cyber and bio safeguards off.

|  | Opus 5.6 | Opus 5.5 | Fable 5.2 | GPT-6.3 Astra | Gemini 4 Neon |
| --- | --- | --- | --- | --- | --- |
| Agentic codingFrontierCode 2.0 Main |  |  |  |  |  |
| Agentic codingFrontierCode 2.0 Main | 57.6%Xhigh effort | 47.3% | 50.2%Xhigh effort | 44.1% | 46.2%High effort |
| Agentic codingTerminal-Bench 4.1 |  |  |  |  |  |
| Agentic codingTerminal-Bench 4.1 | 73.0% | 69.2% | 68.0% | 67.3% | 65.2% |
| Agentic scientific researchTerminal-Bench-Science 0.1 |  |  |  |  |  |
| Agentic scientific researchTerminal-Bench-Science 0.1 | 79.3% | 58.7% | 74.6% | 78.9% | 70.5% |
| Legal workHarvey LAB 2.0 (Elo) |  |  |  |  |  |
| Legal workHarvey LAB 2.0 (Elo) | 2219 | 2031 | 2132 | 1996 | 1719 |
| General intelligenceAA Intelligence Index v5.1 |  |  |  |  |  |
| General intelligenceAA Intelligence Index v5.1 | 65 | 55 | 62 | 61 | 59 |
| Business workflowsAutomationBench 1.5 |  |  |  |  |  |
| Business workflowsAutomationBench 1.5 | 63.0% | 27.0% | 45.0% | 45.0% | 71.0% |
| HealthcareHealthBench Professional (AA, raw) |  |  |  |  |  |
| HealthcareHealthBench Professional (AA, raw) | 76.7% | 71.4% | 71.1% | 72.0% | 75.1% |
| Visual reasoningBenchCAD 2.1 (with tools) |  |  |  |  |  |
| Visual reasoningBenchCAD 2.1 (with tools) | 91.4% | 65.3% | 83.5% | – | – |
| RoboticsRoboDojo Sim† |  |  |  |  |  |
| RoboticsRoboDojo Sim† | 82.2% | 39.4% | 64.9% | 75.5% | 44.2% |
| CybersecurityCVE Rediscovery‡ |  |  |  |  |  |
| CybersecurityCVE Rediscovery‡ | 91.2% | 81.2% | 91.0%Claude Mythos 5.2 | – | – |
| Computational materials scienceInternal benchmark |  |  |  |  |  |
| Computational materials scienceInternal benchmark | 56.6 | 46.3 | 54.1 | – | – |

### 官方完整表 3

Unless otherwise noted, scores are at each model’s highest effort setting where reported. For more information, see the system card. † RoboDojo Sim: All scores are from our own runs. See the system card for methodology and setup differences. ‡ CVE Rediscovery: An internal evaluation run with cyber and bio safeguards off.

|  | Sonnet 5.6 | Sonnet 5.5 | GPT-6.3 Astra | GPT-6.2 Sol | Gemini 4 Neon | Gemini Helium |
| --- | --- | --- | --- | --- | --- | --- |
| Agentic codingFrontierCode 2.0 Main |  |  |  |  |  |  |
| Agentic codingFrontierCode 2.0 Main | 52.1%Xhigh effort | 42.2% | 44.1% | 43.8% | 46.2%High effort | 37.0% |
| Agentic codingTerminal-Bench 4.1 |  |  |  |  |  |  |
| Agentic codingTerminal-Bench 4.1 | 67.9% | 68.8% | 67.3% | 61.5% | 65.2% | 60.0% |
| Agentic scientific researchTerminal-Bench-Science 0.1 |  |  |  |  |  |  |
| Agentic scientific researchTerminal-Bench-Science 0.1 | 74.9% | 59.9% | 78.9% | 68.0% | 70.5% | 61.0% |
| Legal workHarvey LAB 2.0 (Elo) |  |  |  |  |  |  |
| Legal workHarvey LAB 2.0 (Elo) | 2109 | 2029 | 1996 | – | 1719 | – |
| General intelligenceAA Intelligence Index v5.1 |  |  |  |  |  |  |
| General intelligenceAA Intelligence Index v5.1 | 59 | 52 | 61 | 54 | 59 | 55 |
| Business workflowsAutomationBench 1.5 |  |  |  |  |  |  |
| Business workflowsAutomationBench 1.5 | 50.0% | 35.0% | 45.0% | – | 71.0% | 52.0% |
| HealthcareHealthBench Professional (AA, raw) |  |  |  |  |  |  |
| HealthcareHealthBench Professional (AA, raw) | 76.1% | 70.8% | 72.0% | 65.3% | 75.1% | – |
| Visual reasoningBenchCAD 2.1 (with tools) |  |  |  |  |  |  |
| Visual reasoningBenchCAD 2.1 (with tools) | 82.0% | 60.9% | – | 73.1% | – | – |
| RoboticsRoboDojo Sim† |  |  |  |  |  |  |
| RoboticsRoboDojo Sim† | 59.6% | 37.6% | 75.5% | 53.2% | 44.2% | – |
| CybersecurityCVE Rediscovery‡ |  |  |  |  |  |  |
| CybersecurityCVE Rediscovery‡ | 85.6% | 82.5% | – | – | – | – |
| Computational materials scienceInternal benchmark |  |  |  |  |  |  |
| Computational materials scienceInternal benchmark | 45.5 | 41.2 | – | – | – | – |

[官方System Card（仅链接）](https://www.anthropic.com/document/claude-opus-5-6-sonnet-5-6-system-card)

> 📊 相关可视化: [[Topics/13_base_model/Anthropic/261221_Claude_5_6/claude56_poster_zh.html|中文Poster]]
