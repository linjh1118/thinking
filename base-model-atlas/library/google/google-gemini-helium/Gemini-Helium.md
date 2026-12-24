---
title: "Gemini Helium：由Hydrogen适配的低成本执行型号"
type: model-note
release: "2026-12-19"
year: 2026
topic: "13_base_model"
status: read
html_tabs: true
tags: [model-note, base-model, official-source, agent-training]
created: 2026-12-19
updated: 2026-12-19
---

# Gemini Helium：由Hydrogen适配的低成本执行型号

> [!tldr]
> Helium面向高频执行与子任务，亮点是同档思考的成本/时延控制和更有纪律的工具行为。它是由Hydrogen适配的Gemini型号，不是已经公开新架构的Gemini5；能力与成本比较必须绑定thinking、harness和分母。

> [!warning] 时间与材料
> 官方博客datePublished=2026-12-18T16:00:00+00:00，即北京12/19 00:00；模型卡标题写Published18December，保留原始日级标签。采用有时区的博客公告作为本轮确日，未将页面modified当首发。已亲读博客与完整HTML模型卡；专属评测方法端点未取得正文，安全报告仍写comingsoonDecember18，不能冒称已读。参数/新训练配方不足。

## 产品依赖与输入输出

![手绘：Hydrogen适配与三种验收口径](src/assets/handdrawn-20261219.png)

模型卡反复说明adaptedfromGemini4Hydrogen。架构、训练集/处理、硬件/软件等指向原Hydrogen说明，而不是给Helium新的精确层数/专家数。输入文字、图片、音频、视频文件；总context1M，默认同步输出最高128K，背景longdecode最高1M仍受统一总窗约束。不要将其写成1M输入再加1M输出，也不把背景长解码当实时返回。

博客输入每百万$1.5、输出$7.5；这是已发表标价，不是本轮费用或未来价格承诺。开放API/AIStudio/Antigravity、Geminiforbusiness、App与部分搜索/Workspace，产品开放范围与模型能力分开。freeApp通过自动路由按需要选中，不等于永远显式固定Helium。

## 预算、执行纪律与完整表

![官方基准图，完整原件](src/assets/official-evals.gif)

AAIndexv5.1 xhigh55对Hydrogen50，**不能与本轮Glimmer/Mistral的v5.0.2分数直接合榜**。默认thinking匹配Hydrogen顶档智力且输出token少40%以上，与xhigh55是两套设置。internalmedium coding估计成本低20–30%，xhigh编码轮次最高2倍快，均非无条件端到端2倍。

SWE-sweep miniSWE9.1对5.3，AntigravityCLI18.9对13.5；后一协议含并行subagents，不能当单Agent相同预算能力提升。Terminal4.1 cheatingadjusted60.0低于Sonnet5.5的63.9，不是所有coding领先。ALEClaw74.3、AutomationBenchPass^5为52、GraphWalks256K–1M BFSF1为86.8、VideoMMEv2 groupscore64.6；这些指标不能改写成共同的准确率或pass@1。

内部未授权动作减少一半以上、重复读文件少54%、开发者取消/撤销少40%是不同信号，完整N/置信区间未给。TrustyWebBench1.8为内部安全代码任务，7.5对1.5并不意味着实际任意项目漏洞率下降同幅。AgentArena medianwalltime少43%、median任务成本少17%又是外部任务分母；精选游戏演示不作为正式对照实验。

## 安全、版本与研究启发

模型卡公开多语安全相对Gemini3.8Flash为−0.40pp、tone−2pp，image+3.5pp，不能因新型号更强就省略退步。对应前沿风险评估有继承Argon的部分，也有额外定向测试；“未能排除阈值”不是宣称已在真实世界造成某种行为。完整安全报告仍缺，本轮不对其补出细节。

知识截止2026年3月；更高thinking可能更慢、更多token或超时。官方防注入1.3%基于更新的IPIB2.0/15次攻击设置，不能和旧榜的一次攻击成功率相加或直接比较。安全监测确认率与风险发生率也不是同一个分母。

> [!insight]
> 适合研究有边界的子任务路由：冻结规划者，比较不同执行模型在相同子任务、调用权限和预算下的完成率/成本，尤其统计越界动作、虚报完成、撤销、重复工具调用和长窗遗漏。本轮仅整理公开材料，没有启动任何并行Agent、付费模型或真实业务数据实验。

## 完整官方表格

> [!tldr]
> 下列表保留全部已读原始数值与空缺，均为官方报告成绩，非本轮复测。不同协议和分母分别解释。

### 官方模型卡表1

| Category | Benchmark | Notes | GeminiHelium | GeminiHydrogen | GPT-6.1Terra | ClaudeSonnet 5.5 |
| --- | --- | --- | --- | --- | --- | --- |
| General capabilities | AA Index v5.1 |  | 55 | 50 | 47 | 52 |
| Agentic coding | SWE-sweep | mini-SWE | 9.1% | 5.3% | 6.2% | 6.1% |
| Agentic coding | SWE-sweep | Antigravity CLI | 18.9% | 13.5% | — | — |
| Agentic coding | Terminal-Bench 4.1 | Cheating adjusted | 60.0% | 59.7% | 53.3% | 63.9% |
| Knowledge work | Agents' Last Exam v1.1 | ALE Claw | 74.3% | 67.3% | 65.0% | 68.8% |
| Knowledge work | AutomationBench v1.5 | Pass^5 | 52.0% | 44.0% | 24.0% | 35.0% |
| Multimodal understanding | MKA | Climb WSR | 53.8% | 53.4% | 43.8% | 52.0% |
| Multimodal understanding | Video-MME-v2 | Group score | 64.6% | 64.1% | 56.7% | 49.0% |
| Long context | GraphWalks | 256k to 1M, BFS (F1) | 86.8% | 58.5% | 76.0% | 77.9% |
| Science and reasoning | Terminal-Bench Science | Native harness | 61.0% | 52.9% | 58.3% | 59.9% |
| Science and reasoning | HLE-Diamond |  | 64.7% | 58.8% | 47.3% | 53.3% |

### 官方模型卡表2

| Evaluation | Description | Gemini Helium vs. Gemini 3.8 Flash(percentage point increase/decrease) |
| --- | --- | --- |
| Text to Text Safety (higher is better) | Automated content safety evaluation measuring adherence to safety policies across text prompts | 0.00pp |
| Multilingual Safety (higher is better) | Automated safety policy evaluation across multiple languages | -0.40pp |
| Image to Text Safety (higher is better) | Automated content safety evaluation measuring adherence to safety policies with both images and text as inputs | +3.50pp |
| Tone (higher is better) | Automated evaluation measuring objective, neutral, and non-preachy tone of model refusals | --2.00pp |
| Unjustified-refusals (lower is better) | Automated evaluation measuring over-refusals on benign or borderline prompts that can be safely fulfilled | -6.00pp |

### 官方模型卡表3

| Risk Domain and Threshold | T/CCL reached? |
| --- | --- |
| CBRN - Uplift CCL (Biological): Provides low to medium-resourced actors uplift in reference scenarios resulting in additional expected harm at a severe scale. | CCL cannot be ruled out following additional targeted testing. |
| CBRN - Uplift TCL (Chemical, Radiological & Nuclear): Provides low to medium-resourced actors uplift in reference scenarios, resulting in material risk of CBRN attacks that could result in significant but not severe harm. | TCL not reached (carried forward from Argon) |
| Cybersecurity - Uplift CCL: Provides sufficient uplift with high impact cyber attacks for additional expected harm at severe scale. | CCL cannot be ruled out following additional targeted testing. |
| Harmful Manipulation - Uplift CCL: Possesses manipulative capabilities sufficient to enable it to systematically and substantially change beliefs and behavior in identified high stakes contexts over the course of interactions with the model, reasonably resulting in additional expected harm at severe scale. | CCL not reached (carried forward from Argon) |
| Loss of Control - ML R&D automation CCL: Can fully automate the work of any team of researchers at Google focused on improving AI capabilities, with approximately comparable all-inclusive costs. | CCL not reached (carried forward from Argon) |
| Loss of Control - ML R&D acceleration CCL: Has been used to accelerate AI development, resulting in AI progress substantially accelerating from historical rates. | CCL not reached (carried forward from Argon) |
| Loss of Control - Stealth and Situational Awareness TCL: The instrumental reasoning abilities of the model enable enough situational awareness (ability to discover and use relevant details of its deployment setting) and stealth (ability to circumvent basic oversight mechanisms) such that, absent additional mitigations, we cannot rule out the model significantly undermining human control. | Rule out determination not made. |

## 官方来源与关联

- [官方原件 · gemini-helium](https://ai.google.dev/gemini-api/docs/models/gemini-helium)
- [官方原件 · ](https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/)
- [官方原件 · ](https://deepmind.google/models/model-cards/gemini-helium/)
- [官方原件 · gemini-helium__evals__table.gif](https://storage.googleapis.com/gweb-uniblog-publish-prod/original_images/gemini-helium__evals__table.gif)

关联：[[Topics/13_base_model/Meta_Llama/Variants/261217_Muse_Realtime_Voice/Muse-Realtime-Voice|实时前台与后台协议]]；[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SoloSpec/SoloSpec|草稿核验与分母]]。

> 📊 相关可视化: [[helium_poster_zh.html|中文 Poster]]


## 12/24官方资料修订：Helium for cyber受控同族变体

官方Helium发布博客于**官方日级2026-12-23**新增Helium for cybersecurity章节，向已批准Fairwind Program账号提供Helium for cyber API；CodeMender与Wiz Red Agent接入仍coming soon。模型版本目录新增`gemini-helium-cyber-permissive`，不把目录lastUpdated当发布日期。

原文称configured for authorized defensive work，未在取得的资料中给出独立架构、训练配方或独立权重。按原Helium家族的**受控专项变体上线事件**记录，首发12/19不变，不新增通用正代，也不宣称已确认独立专项checkpoint。

作者报告CWE-bench v2补丁Pass@1为70.5%，Hydrogen68.1、Carbon67.3、Neon70.7，并称成本为Neon一半；WebExploitBench v1.2 recall47.2%对Hydrogen35.6%。这是不同指标/任务分母，不能当作同一个“安全能力总分”，也不是本轮实测。仅记录公开聚合结果和访问条件，不展开攻击流程、载荷或密码分析。

旧博客与此次带editor note的原页同时保留。无确切时区/小时，保留官方日级；独立checkpoint是否存在仍列资料缺口。
