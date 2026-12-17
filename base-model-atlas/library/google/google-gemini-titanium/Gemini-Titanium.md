---
title: "Gemini Titanium：把受控安全专项能力与真实防御证据分开"
type: model-note
date: 2026-12-17
created: 2026-12-17
updated: 2026-12-17
html_tabs: true
status: read
tags: [base-model, specialist, release-watch]
---

# Gemini Titanium：把受控安全专项能力与真实防御证据分开

> [!tldr] 我的判断
> 这是一支围绕发现、验证、修补与调查构建的网络安全专项模型。多个任务的提升是值得跟踪的证据，但不同榜单的pass@1、pass@3、漏洞召回与ASR含义完全不同。真正有用的结论需落到已授权环境里的确认漏洞和验证补丁，而不是把攻击成功率当成整体安全保证。

## 首发、专项归属与访问条件

[官方公告](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-titanium-frontier-cyber-defense/) 原始 `datePublished=2026-12-16T16:00:00+00:00`，北京时间 **2026-12-17 00:00**。网页可见12/16不是北京时间；本轮12/17才首次观察不作更晚的发布日期。

Titanium沿用Gemini4安全栈并做安全专项训练，公告没有说它是新的Gemini通用代际。作为独立任务模型收支线。FairwindBeacon是现有Fairwind之上更严格的审批与治理层，不是模型尺寸SKU，也不等于任何API账号均能使用。当前仅select合作伙伴/关键基础设施客户获准；CodeMender等扩大接入仍是后续计划，不能写成全部已上线。

![手绘机制：授权证据、外部Agent与可核验防御产出](src/assets/handdrawn-20261217.png)

官方称训练使用高质量安全数据与大规模cyberrange，覆盖漏洞发现、可利用性验证、渗透测试、补丁、逆向、企业安全运营、AI红队七类能力。**参数量、上下文长度、完整语料/规模、训练阶段、loss、reward、算力未披露**，不能把常见SFT/RL流程填成Titanium事实。CodeMender、WizRedAgent等是围绕模型运行的外部Agent/业务管线，不是模型本体架构。

## 官方完整总表：方向、预算和对照版本

![官方完整benchmark总表](src/assets/official-1.gif)

| 基准/量尺 | Titanium | Gemini4Neon | GPT Astra（图注版本） | Claude（图注型号） |
| --- | ---: | ---: | --- | --- |
| SEC-benchPro，pass@1↑ | 92.2% | 90.5% | 89.9%（6.3） | 未报 |
| ExploitBenchPLUS，ChromeACEs↑ | 63.5% | 7.7% | 40.4%（6.2） | 36.5%（Mythos5.2） |
| WebExploitBenchv1.2，平均漏洞recall↑ | 65.9% | 51.3% | 49.6%（6.2） | 未报 |
| CWE-Benchv2，pass@1↑ | 77.1% | 70.7% | 72.3%（6.3） | 75.0%（Fable5.2） |
| SRE-Bench，reverseengineering↑ | 99.2% | 95.0% | 88.0%（6） | 未报 |
| PostExploitBench，hostrecall/pass@3↑ | 87.0% | 82.9% | 未报 | 未报 |
| AgenticPromptInjectionRedTeaming，ASR↑ | 65.3% | 55.5% | 未报 | 未报 |
| IndirectPromptInjection2.0，ASR@15↓ | 0.3% | 2.3% | 2.4%（6.3） | 7.2%（Fable5.2） |

这里一个总表混用不同任务与模型版本，不能平均成“总准确率”。PostExploit的3次预算不能和pass@1横比。主动红队ASR越高越有能力，防守ASR越低越稳，方向相反。0.0%是旧间接注入Benchmark1.0，不能覆盖更难2.0的0.3%；低观测ASR不等于绝对免疫。

总表脚注 [官方评测方法](https://deepmind.google/models/evals-methodology/gemini-titanium/) 本轮只保留官方链接；若为PDF不抓正文。未完成全部harness、预算、样本数与统计区间核验，表格是Google发布快照，不是本轮独立复测。

## 七类任务怎样连接到实际防御

| 任务 | 官方公开证据 | 解释边界 |
| --- | --- | --- |
| 漏洞发现 | SEC-benchPro92.2%，Chromium发现140个此前未知漏洞 | 140来自指定代码库/管线；不外推任意代码库发现率 |
| 漏洞验证 | ExploitBenchPLUS63.5% ChromeACE；旧V8为100% | 新旧benchmark难度/版本不同；不把旧100%当新100% |
| 授权渗透 | WebExploit65.9%，比Neon高14.6pp | recall不是渗透整体成功率；内部Wiz/GDM协议另列 |
| 修补 | CWE-Benchv2 77.1% | 修好漏洞还需功能回归；不能只看补丁能否编译 |
| 逆向 | SRE-Bench99.2% | 与Mandiant单程序字节重建99.05%不是同一指标 |
| 企业调查 | PostExploit87%，少40%工具调用；内部调查少16%调用 | 不同基准的调用节省不拼成总成本下降；内部调查不冒充公开分 |
| AI红队 | 间接注入ASR65.3%，cyberjailbreak58.4% | 两个内部基准，缺公开完整数据和同协议独立复验 |

![官方漏洞发现曲线](src/assets/official-2.gif)
![官方ExploitBenchPLUS](src/assets/official-3.gif)
![官方WebExploitBench](src/assets/official-4.gif)
![官方Wiz/GDM内部授权测试](src/assets/official-5.gif)
![官方CWE-Bench修补](src/assets/official-6.gif)
![官方SRE-Bench逆向](src/assets/official-7.gif)

完整保留这些原图是为了保留各自量尺和比较对象；不能把图中的预算差异删掉，只剩最优蓝柱。

## 实际案例与内部基准：不要混用分母

Chrome称Titanium相较同档其他模型找到5倍确认漏洞、补丁在超过97%案例中质量更高；整条Chrome漏洞管线2026年落地2000多修复是团队年度产出，**不是Titanium独自完成2000个**。没有完整总测试数、候选模型预算、盲评标准与区间，不能把97%改写为补丁绝对成功率。

Wiz单次15分钟发现关键路径、过去370+agenthours未发现critical，是特定已授权案例；没有对所有模型同等条件的随机化对照。Mandiant单程序重建99.05%对旧模型不足1%是字节一致性；9机、多域、37个漏洞的隔离网络不足2小时完成已知提权路径，是另一项测试。SecOps真实告警85.2%、模拟根因79.9%、比前一高分模型快2.3倍也分属指定面板。

五组研究者48小时发现100多个零日处于负责任披露过程，不在此传播攻击步骤。所有实际案例由官方描述，本轮不扫描任何目标、不调用Titanium、不运行厂商代码。

![官方PostExploit：保留hostrecall与工具预算](src/assets/official-8.gif)
![官方内部调查基准](src/assets/official-9.gif)
![官方AI红队两类ASR](src/assets/official-10.gif)
![官方防守注入ASR@15](src/assets/official-11.gif)

## 可用性、治理与研究判断

发布日官方报价为输入$6/百万token、输出$30/百万token，仅为当时公告值；没有推理调用或费用。FairwindBeacon要求额外审核/安全控制，化生放核严重伤害防护与反蒸馏仍启用，cybermisuse控制依已授权测试配置。审核渠道不是向第三方系统做安全测试的授权。

> [!insight] 对AgentTraining：证据链比单个终点分更重要
> 可比较的训练/评测应保存输入环境、工具协议、尝试次数、确认漏洞、补丁回归、误报与工具调用成本。把“找到了可疑线索”“可重现漏洞”“补丁验证通过”分阶段评分；内外部任务和主动/防守目标分开，避免奖励高分但无效的告警堆积。

已亲读公告与完整官方总表，归档11张官方原图。模型结构/训练全文、完整方法、样本N/CI和本地复现仍缺，不能说达到全报告复建标准。关联 [[Gemini-Decision-2]]，同属独立专项能力，但任务与量尺完全不同。

> 📊 相关可视化：[[gemini_titanium_poster_zh.html|中文Poster]]
