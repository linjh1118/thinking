---
title: "Muse Ember家族｜1.1效率更新与同条件测量"
type: model-note
release: "2026-11-09"
year: 2026
url: "https://research.meta.ai/blog/muse-ember-1-1"
tags: [model-note, base-model, agent-training]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-09
updated: 2026-12-09
---

# Muse Ember 1.1：原家族中的能力与效率更新

> [!tldr]
> Meta于12月8日发布Muse Ember1.1，在原1.0家族上提高Agent、编码与多模态指标，同时降低输入/输出与缓存价格、取消长提示溢价。应把能力、服务算力效率和定价三件事分别评估；官方仍未给出可复现参数/架构与训练配方，不能只因任务更便宜就称通用能力全面领先。

> [!warning] 证据深度与历史保存
> 已读完整官方发布页、所有表格/图注/脚注，原始HTML、文本和官方SVG已归档。Evaluation methodology指向PDF，现行只保留链接，不下载。没有调用API、运行模型或独立复测。原11/9首发不变，1.1只登记12/8同族事件；1.0旧笔记完整保存在[[Muse-Ember-1.0]]，旧评测不被新表覆盖冒充同次结果。

## 发布、用途与成本口径

API模型名muse-ember-1.1；官方定位仍是高频工具、代码子任务、长文档和视觉细节。用Wonder规划、Ember执行大量子任务是建议用途，未公开固定路由实现或部署算法。1M上下文、最多512K输出；闭源API产品，没有HF开放权重卡，不造下载按钮。

| 每百万token | 1.0历史常规价格 | 1.1发布后价格 | 官方变化 |
| --- | --- | --- | --- |
| 新输入 | $0.10 | $0.07 | 降30% |
| 输出 | $0.50 | $0.35 | 降30% |
| 缓存输入 | $0.004 | $0.002 | 降50% |
| 长提示 | 1.0超过200K有更高阶梯 | 1.1所有长度同价 | 取消premium |

官方宣布免费到12/15，随后按表计价；这是12/8发布声明，未核验任意账号额度。不要把短期免费当永久价格。博客称每任务成本约减半，但精确AA点$0.077对1.0max$0.136约降43.4%，对xhigh$0.116约降33.6%；必须说明比较effort与任务集。

![手绘：用途、效率与测量边界](src/assets/method_20261209.png)

## 全部官方结果与比较条件

下表为12/8发布页当前值，不替换11/9旧表。AA Index使用v5.0.2；图中1.1max40.8/$0.077、1.0xhigh34.2/$0.116、1.0max36.1/$0.136。历史AA版本与当前版本有差异，不能拿旧35.8直接计算本轮能力涨幅。

| 指标 | Ember1.1max | Ember1.0max | Haiku5.5max | GPT6Lunamax |
| --- | --- | --- | --- | --- |
| AutomationBench-AA | 42.2 | 37.8 | 13.9 | 20.2 |
| Agents’ Last Exam | 66.4 | 61.6 | 57.0 | 57.1 |
| Personal Superintelligence Index | 50.6 | 46.7 | 36.1 | 37.8 |
| Agent Arena Index | 1125 | 1098 | 1103(high) | 1100 |
| Terminal-Bench4.1-AA | 54.0 | 41.9 | 33.3 | 12.6 |
| Coding Agent Index-AA | 46 | 40 | 30 | 26 |
| FrontierCode2.0.1-AA | 29.7 | 27.0 | **34.9** | 25.2 |
| Arena3D Elo | 1690 | 1577 | 1630(high) | 1586 |
| GDP.pdf-AA | 27.4 | 22.8 | 20.8 | 22.8 |
| OSWorld2.1partial | 75.7 | 69.5 | 68.9 | 50.5 |
| OSWorld2.1binary | 39.1 | 33.8 | 27.8 | 17.0 |
| AA Index（取整） | 41 | 36 | 37 | 28 |
| Vals Index | 61.7 | 58.1 | 57.0 | 50.3 |

TB4.1本轮都用mini-swe-agent；Coding Agent Index分别使用MuseCode、ClaudeCode、Codex。Haiku在AgentArena和Arena3D用high而非max。PSI由ALE、AutomationBench、FocusBench、JobBench、OfficeQAProV2、GDP.pdf、GDP.xlsx、VBT组成，不能把50.6当50.6%所有真实工作流成功率。OSWorldpartial与binary不同，39.1不能与其他模型partial成绩比较。FrontierCode仍低于Haiku5.2点，不能写全项领先。

![官方12/8原生SVG：AA Intelligence Index与每任务成本](src/assets/official-ember11-cost-frontier.svg)

## 长上下文效率与架构披露边界

官方称1.1在256K上下文的每生成token成本约等于1.0在48K的成本；服务吞吐估算的相对成本曲线以1.0在32K＝1为基准，decode最高15ms/token，并非每个请求的端到端延迟或普遍SLA。

| context | 1.0prefill | 1.1prefill | 1.0decode | 1.1decode |
| --- | --- | --- | --- | --- |
| 32K | 1.0 | 0.8 | 1.0 | 0.8 |
| 48K | 1.2 | 0.9 | 1.2 | 0.8 |
| 64K | 1.3 | 0.9 | 1.3 | 0.8 |
| 128K | 2.1 | 0.9 | 2.2 | 0.9 |
| 256K | 3.5 | 1.0 | 3.8 | 1.2 |
| 512K | 6.6 | 1.2 | 6.9 | 2.2 |
| 1M | 11.9 | 1.9 | 13.1 | 3.5 |

这是**每GPU服务吞吐推导的算力成本**，不是API美元费率，也不是cache hit后的完整业务账单。博客只说采用更高效架构；没有公布参数、层数、attention/state-space设计或蒸馏目标，不能将曲线拟合成某种确定的线性注意力实现。

## 安全、研究判断与来源

Meta称按其Superintelligence Scaling Framework评估化学生物、网络与失控风险，经mitigation低于各类high-risk阈值，并沿用API系统guardrails。完整方法报告未读，不把这个声明扩成零风险、无提示注入或授权所有外部写操作。

> [!insight]
> 1.1有意义的实验是固定工具协议、任务集、上下文、缓存命中、effort和失败修复策略，记录每个正确产物成本；将路由正确率、升级到强模型比例和重复工具调用列为独立指标。公开表显示模型更便宜且多项变强，但具体训练机制和真实业务收益仍待同条件验证。

- [S1 Tech Blog](https://research.meta.ai/blog/muse-ember-1-1)：12/8日期、全表、图注、价格与脚注。
- [S2 Evaluation methodology（PDF仅链接，未读）](https://research.meta.ai/static/muse-ember-1-1-evaluation-methodology)。
- [S3 原1.0发布](https://research.meta.ai/blog/muse-ember)；[[Muse-Ember-1.0]]保存历史价格、旧AA版本与原harness。
- 中文Poster：[[muse_ember_poster_zh.html]]。
