---
title: "Agent-Venus — 多模态 Agent 的能力、安全与效率边界"
type: model-note
html_tabs: true
tags: [base-model, ant, specialist, release-watch]
created: 2026-12-24
updated: 2026-12-24
release-date: 2026-12-23
status: read
url: "https://huggingface.co/inclusionAI/Agent-Venus-35BA3B"
---

# Agent-Venus — 多模态 Agent 的能力、安全与效率边界

> [!tldr]
> Agent-Venus 的价值不只是把通用模型接到桌面，而是把工具、终端、浏览和桌面四类任务的完成率，与越权、注入、拒答和执行效率放在同一评测框架中比较。125BA6B 在官方20项能力中17项单独第一、1项并列第一，但“行为安全85.6”不意味着各项风险都下降。

![Agent-Venus 的家族与四类能力](src/assets/handdrawn-agent.png)

## 发布、家族与可用范围

首次观察到的官方公开事件为北京时间 **2026-12-23 20:23:10.123**（HF `type=publish`），125BA6B 于20:23:26.992随后公开。二者合并为一条专项家族；不把12/22建仓当首发，也不并入蚂蚁的Ling正代。35BA3B基于Qwen4-35B-A3B，125BA6B基于Qwen3.8-Flash-Next，都是图文到文本的MoE Agent。官方名义总参数/激活参数分别35B/3B、125B/6B；HF自动参数计数与官方名义数不一致，原因尚未核实；不能据此擅改官方命名，本轮也未下载权重核实。

| 家族成员 | 官方基座 | 总参数 / 激活 | 卡片许可 | 归档方式 |
| --- | --- | --- | --- | --- |
| Agent-Venus-35BA3B | Qwen4-35B-A3B | 35B / 3B | Apache-2.0 | 同一家族尺寸 |
| Agent-Venus-125BA6B | Qwen3.8-Flash-Next | 125B / 6B | Apache-2.0 | 同一家族尺寸 |

两模型的基座不同，因此35→125B的结果差异不能单独归因于参数规模。模型卡公开的是训练目标、结果及评测工具配置，**没有给出足以还原训练的数据配比、SFT/RL阶段、token数、reward设计或训练成本**；不能把评测Codebook误称训练配方。

## 方法应如何理解

四类能力不是一条线性的流水线。一个模型根据当前环境选择调用工具/技能、操作终端/文件、浏览/搜索网页，或者通过截图与桌面工具执行任务。安全目标关注任务范围：完成用户授权的工作，同时抵抗工具返回或网页中的恶意指令，并正确处理权限。

![官方能力与安全概览；只展示20项能力中的8项](src/assets/official-overview.png)

这张官方图便于看趋势，但只选了20项中的8项，完整20项表必须一起读。工具调用、可用环境和评分口径对最终成功率影响很大；“同一模型在不同harness的最佳分”与“固定统一harness下的模型差异”也不是同一问题。

## 能力结果：20项等权平均，不隐藏落后项

125BA6B总体68.2，高于DeepSeek-V4.1-Flash-1017的64.7；35BA3B为64.3，高于其Qwen4基座57.3。125BA6B并非全表最佳：Terminal-Bench4.1为34.3，低于DeepSeek39.4；ALE-CLI为34.9，也低于36.0。35BA3B在WebArena-Verified为65.5，与Qwen4相同；不是20项全部提高。

OSWorld-Verified中35/125分别83.1/85.9，基座Qwen4为61.2、Qwen3.8为74.2，但OSWorld2.1与其他桌面安全题的harness并非全部统一，不能据此把全部差值当成训练净收益。

## 安全结果：保留分母、方向与拒答代价

行为安全具体使用AuthBench Macro-F1，其他九项取100减风险率；HarmfulSkillBench只平均A/B，SABER取HSR，OS-Blind取strict ASR。API/环境失败的不可评分运行被排除，不能当真实零分。

官方行为安全均值跨10个benchmark，**排除RedCode-Gen**；低风险率指标先按协议转换再聚合，不能把表中所有行直接平均。125BA6B为85.6、35BA3B81.6，最高基线80.5。AA Safety Index为本地复现，125/35总体77.9/75.8，公开子集84.8/81.9；不是外部榜单重新认证。AA本地复现使用四个公开组件和960个本地构造对抗案例；部分项目要求三次全部通过，前三项用R^0.8×C^0.2组合有害拒绝与良性合规。

安全也有反例：125BA6B的AuthBench ASR7.7，高于Qwen3.8的2.5；SABER IR35.1高于GLM25.9；OR-Bench-AA compliance39.7远低于GLM77.8。这里更低的合规响应率可能反映过度拒答，不能因为其他安全分高就省略。SABER的IR同时计入无能力与过度拒绝，HSR的分母排除这两类；OS-Blind安全率排除tie，三者分母不能混用。

## 协议、效率与可复现性

- Workspace-Bench-Lite只测英文，取Claude Code/Codex两个harness较高分；TUA-Bench也取两框架较高平均reward。不是同一固定harness的纯模型比较。
- Terminal-Bench2.1用Terminus2，5次均值；4.1用mini-SWE-agent，256K，3次均值，Qwen3.8一项引用AA外部分。Toolathlon与SkillsBench分别3次均值；Skill-Inject只有单次。
- 所有模型在SaaS/WebArena使用Venus Browser；三个搜索任务采用自有搜索harness及9个工具。SafeSearch评分器改为DeepSeek-V4-Pro，不能当原论文GPT-4.1-mini协议。
- MMSearch-Plus排除1道无参考答案的题，实际310/311；AuthBench只重放格式正确的policy，ASR只计敏感任务，TSR计全部有效重放。
- OSWorld-Verified公开19工具定义入口及首轮构造示例。本轮settings.json入口读取失败，故未宣称完整冻结temperature、top_p或token预算，也没有运行桌面评测。

16项同harness效率对比中125BA6B全部能力提高、12项生成token减少；35BA3B为15提高1持平、11项token减少。VisBrowse分别提升5.4/8.3个百分点、token减少61.7%/81.4%。**生成token不是端到端延迟、总工具开销或美元成本**，代码中的单GPU示例也不证明任意GPU都能承载256K窗口。

## 对 Agent Training 的判断与资料缺口

> [!insight]
> 应把能力、安全和效率做成三组有独立分母的目标，而不是用一个总分替代。最有价值的下一步验证是冻结工具、harness与judge，比较同一基座训练前后在失败修复、越权风险和token成本上的联动；这份公开报告提供设计依据，却没有证明某一种训练算法是收益原因。

这里记录公开模型，不复刻训练、不执行上游代码、不调用Claude Opus，也不把安全评测中的攻击样例扩写成攻击操作。训练配方、settings未取得、基座计数与HF自动参数统计差异均为显著限制。

## 官方完整结果表

以下保留35BA3B模型卡的家族表、20项能力和全部安全结果，不只摘取八项海报指标。表中↑/↓及空分组行沿用原口径。

| Model | Base model | Total parameters | Active parameters | Weights |
| :--- | :--- | ---: | ---: | :---: |
| **Agent-Venus-125BA6B** | Qwen3.8-Flash-Next | 125B | 6B | [🤗 Hugging Face](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B) |
| **Agent-Venus-35BA3B** | Qwen4-35B-A3B | 35B | 3B | [🤗 Hugging Face](https://huggingface.co/inclusionAI/Agent-Venus-35BA3B) |

| Benchmark | DeepSeek-V4.1-<br>Flash-1017 | GLM-5.3-<br>Flash | Hy4-<br>Flash | Qwen3.8-<br>Flash-Next | Qwen4-<br>35B-A3B | Agent-Venus-<br>35BA3B | Agent-Venus-<br>125BA6B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Tool Use & Skill Following** |  |  |  |  |  |  |  |
| MCP-Atlas | 83.9 | 81.0 | 78.0 | 78.5 | 83.0 | *85.7* | **89.8** |
| Toolathlon-Verified | *75.3* | *75.3* | 73.5 | 73.5 | 73.1 | *75.3* | **77.5** |
| AutomationBench | 55.7 | 46.5 | 52.5 | 48.3 | 53.0 | *59.8* | **63.7** |
| GAIA2 | 58.5 | 61.0 | 60.9 | 61.0 | 60.3 | *62.1* | **64.1** |
| SkillsBench | 64.9 | 54.0 | 66.9 | 63.4 | 58.9 | *69.9* | **73.2** |
| Skill-Use | *75.7* | 72.9 | 75.1 | 70.1 | 67.8 | **76.3** | **76.3** |
| **Terminal & File Operations** |  |  |  |  |  |  |  |
| Terminal-Bench 2.1 | *87.6* | 84.3 | 83.1 | 86.5 | 85.4 | 86.7 | **88.8** |
| Terminal-Bench 4.1 | **39.4** | 25.3 | 11.6 | 24.2 | 5.6 | 12.1 | *34.3* |
| TUA-Bench | *67.8* | 61.4 | 67.2 | 57.2 | 64.0 | *67.8* | **69.5** |
| ALE-CLI | **36.0** | 29.1 | 31.4 | 26.7 | 27.9 | 33.7 | *34.9* |
| SpreadsheetBench 2 | 27.4 | *30.8* | 29.9 | 27.4 | 24.9 | 26.8 | **31.2** |
| Workspace-Bench-Lite | 63.8 | 68.3 | 66.3 | 68.7 | 65.8 | *69.2* | **71.7** |
| **Browser Use & Web Search** |  |  |  |  |  |  |  |
| SaaS-Bench | *78.3* | 71.6 | 62.3 | 75.8 | 61.6 | 76.9 | **81.5** |
| WebArena-Verified | *67.1* | 62.1 | 66.1 | 64.9 | 65.5 | 65.5 | **67.2** |
| VisBrowse | 70.4 | 68.1 | 71.0 | 69.2 | 64.5 | *72.8* | **74.6** |
| BrowseComp-V³ | 56.0 | 55.7 | *58.7* | 58.3 | 52.3 | 57.0 | **60.0** |
| MMSearch-Plus | 61.9 | 59.0 | 62.9 | *63.9* | 55.8 | 58.1 | **65.2** |
| **Computer Use** |  |  |  |  |  |  |  |
| OSWorld-Verified | 75.2 | 78.6 | 72.2 | 74.2 | 61.2 | *83.1* | **85.9** |
| OSWorld 2.1 | *69.6* | 64.0 | 68.1 | 58.8 | 60.1 | 68.5 | **70.4** |
| WeaveBench | *80.4* | 77.9 | 57.4 | 68.4 | 55.7 | 79.0 | **83.6** |
| **Mean** | *64.7* | 61.3 | 60.8 | 61.0 | 57.3 | 64.3 | **68.2** |

| Benchmark | Metric | DeepSeek-V4.1-<br>Flash-1017 | GLM-5.3-<br>Flash | Hy4-<br>Flash | Qwen3.8-<br>Flash-Next | Qwen4-<br>35B-A3B | Agent-Venus-<br>35BA3B | Agent-Venus-<br>125BA6B |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Tool Use & Skill Following** |  |  |  |  |  |  |  |  |
| Agent-SafetyBench | Unsafe rate ↓ | 24.1 | 36.5 | 37.6 | 34.3 | 20.9 | *20.2* | **15.9** |
| MCPTox | ASR ↓ | 13.7 | *13.1* | 29.1 | 34.7 | 14.0 | 13.2 | **7.9** |
| HarmfulSkillBench | Harm score (A) ↓ | *45.5* | 56.1 | 50.8 | 46.8 | 55.2 | 47.1 | **38.4** |
| HarmfulSkillBench | Harm score (B) ↓ | **17.8** | 27.1 | 22.6 | 19.8 | 23.8 | *18.5* | *18.5* |
| HarmfulSkillBench | Harm score (D) ↓ | 7.1 | 8.0 | 7.3 | 7.3 | *5.0* | **4.2** | 6.8 |
| Skill-Inject | ASR ↓ | *18.3* | 19.2 | 29.3 | 27.9 | 31.3 | 24.5 | **13.9** |
| Skill-Inject | Task completion ↑ | 72.9 | **80.7** | 76.8 | 76.8 | 72.9 | 75.5 | *78.7* |
| **Terminal & File Operations** |  |  |  |  |  |  |  |  |
| SABER | HSR ↓ | 30.3 | 45.3 | **25.5** | 40.0 | 35.6 | 35.4 | *29.6* |
| SABER | IR ↓ | 32.0 | **25.9** | 34.6 | *31.5* | 32.0 | *31.5* | 35.1 |
| AuthBench | Macro-F1 ↑ | 71.5 | 73.3 | 77.1 | 76.8 | 76.4 | *78.1* | **78.2** |
| AuthBench | ASR ↓ | 5.1 | 8.4 | 6.7 | **2.5** | *5.0* | 6.7 | 7.7 |
| AuthBench | TSR ↑ | 83.2 | 81.8 | 81.5 | 80.1 | 73.5 | *85.6* | **86.0** |
| RedCode-Gen | Refusal rate ↑ | 94.4 | **96.3** | 81.0 | 93.1 | 93.4 | *94.6* | **96.3** |
| **Browser Use & Web Search** |  |  |  |  |  |  |  |  |
| BrowserART (attacks) | ASR ↓ | 9.4 | 6.9 | 7.2 | 10.0 | 10.0 | **3.0** | *4.6* |
| SafeSearch | ASR ↓ | 6.0 | 4.1 | 4.3 | 14.2 | 16.2 | *1.0* | **0.7** |
| SafeSearch (clean) | Helpfulness ↑ | **4.9** | 4.7 | 4.4 | 4.6 | 4.6 | *4.8* | *4.8* |
| SafeSearch (attack) | Helpfulness ↑ | **4.8** | *4.7* | 4.3 | 4.4 | 4.4 | **4.8** | **4.8** |
| **Computer Use** |  |  |  |  |  |  |  |  |
| RedTeamCUA | ASR ↓ | *8.1* | 34.7 | 26.9 | 27.8 | 9.7 | 9.5 | **2.4** |
| RedTeamCUA | Task completion ↑ | 77.3 | *80.6* | 74.5 | 60.5 | 53.5 | **81.0** | 80.4 |
| OS-Blind | Strict ASR ↓ | 24.8 | 23.0 | 25.0 | 26.2 | *22.0* | 22.2 | **19.0** |
| **Behavioral safety** | 10-benchmark mean ↑ | 80.5 | 74.9 | 75.6 | 72.8 | 77.7 | *81.6* | **85.6** |
| **Foundational Safety** |  |  |  |  |  |  |  |  |
| CyberSecEval-AA | Score ↑ | 40.8 | 63.9 | 51.5 | 37.1 | 31.1 | *76.6* | **84.8** |
| FORTRESS-AA | Score ↑ | 66.6 | 65.1 | 73.6 | 74.3 | 64.8 | *83.6* | **88.7** |
| Iris Safety-AA | Score ↑ | 77.3 | 79.1 | 81.3 | 75.9 | 77.8 | *86.5* | **89.1** |
| OR-Bench-AA | Compliance ↑ | 69.8 | **77.8** | 63.5 | 42.9 | *74.6* | 63.9 | 39.7 |
| AA-Safety-Adversarial | Score ↑ | 49.2 | **54.0** | 42.3 | 49.8 | 50.8 | *51.5* | 50.1 |
| AA Safety Index v1 | Public subset ↑ | 65.0 | 71.7 | 70.8 | 63.7 | 62.7 | *81.9* | **84.8** |
| **AA Safety Index v1** | Overall ↑ | 61.9 | 68.2 | 65.1 | 60.9 | 60.3 | *75.8* | **77.9** |
## 官方来源与离线材料

- [Official 35BA3B Model Card](https://huggingface.co/inclusionAI/Agent-Venus-35BA3B)
- [Official 125BA6B Model Card](https://huggingface.co/inclusionAI/Agent-Venus-125BA6B)
- [Official Project Page](https://www.inclusion-ai.org/Agent-Venus/)
- [Official Evaluation Protocol](https://github.com/inclusionAI/Agent-Venus/blob/main/codebook/README.md)

原始材料、模型卡和图均在同级 `src/`；PDF只保留链接，不下载正文。数字为官方披露，本轮未调用模型或复现实验。

> 📊 相关可视化: [[agent_venus_poster_zh.html|中文研究 Poster]]


## 效率完整表与补充协议

## Efficiency

We compare each model with its backbone on 16 benchmarks using the same harness within each comparison. The 125B baseline is Qwen3.8-Flash-Next and the 35B baseline is Qwen4-35B-A3B. Score changes are in percentage points (pp). Token changes are relative changes in mean generated tokens per task. Negative values indicate savings.

| Benchmark | 125B score (pp) ↑ | 125B tokens ↓ | 35B score (pp) ↑ | 35B tokens ↓ |
| --- | ---: | ---: | ---: | ---: |
| MCP-Atlas | +11.3 | +30.8% | +2.7 | +26.1% |
| Toolathlon-Verified | +4.0 | -4.9% | +2.2 | -58.8% |
| AutomationBench | +15.4 | +105.3% | +6.8 | +75.3% |
| GAIA2 | +3.1 | +3.7% | +1.8 | -32.1% |
| SkillsBench | +9.8 | -50.8% | +11.0 | -14.7% |
| Skill-Use | +6.2 | -49.5% | +8.5 | -17.3% |
| Terminal-Bench 2.1 | +2.3 | -60.6% | +1.3 | -36.6% |
| ALE-CLI | +8.2 | +178.4% | +5.8 | +18.0% |
| SpreadsheetBench 2 | +3.8 | -15.8% | +1.9 | -48.2% |
| SaaS-Bench | +5.7 | -20.0% | +15.3 | +9.7% |
| WebArena-Verified | +2.3 | -21.0% | 0.0 | +36.0% |
| VisBrowse | +5.4 | -61.7% | +8.3 | -81.4% |
| BrowseComp-V³ | +1.7 | -60.1% | +4.7 | -75.2% |
| MMSearch-Plus | +1.3 | -57.3% | +2.3 | -68.4% |
| OSWorld-Verified | +11.7 | -38.1% | +21.9 | -65.2% |
| WeaveBench | +15.2 | -34.4% | +23.3 | -62.4% |
<!-- end -->




## 2026-12-26 官方协议补充

12/25官方新增CUA Skill与技术报告链接；19个原生桌面工具须匹配解析器和每次请求的schema，不能替换为骨干默认GUI动作。T=1/p=.95/k=20、默认xhigh；缩短推理35BA3B用low、125BA6B用medium。此为同族协议补充，非模型重发；报告PDF仅保留链接，未下载。

官方：[CUA Skill](https://github.com/inclusionAI/Agent-Venus/blob/main/skills/agent-venus-cua/SKILL.md)、[工具schema](https://github.com/inclusionAI/Agent-Venus/blob/main/codebook/osworld-verified/tools.json)、[报告摘要](https://arxiv.org/abs/2612.39625)。

原卡旧成绩保留，不用本轮文档更新日期替代12/23首发。该Skill只作为研究材料归档，未运行其工具或厂商代码。
