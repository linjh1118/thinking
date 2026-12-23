---
title: "Kimi K3.2 · Flash"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, kimi32]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# Kimi K3.2 · Flash

> [!tldr] 把更小的多模态模型放到高频执行位
> K3.2 Flash 的定位是速度与成本，而不是把 K3.1 Pro 全面淘汰。官方明确 Pro 在困难任务上仍强，Flash 与前沿模型仍有差距。现阶段产品入口可用；API 和开放权重是未来数周的计划。

## 发布与家族位置

官方发布博客的 JSON-LD `datePublished` 为 **2026-12-22**，只有日级，未给时区或小时；不将抓取、修改时间换成首发时间。采用 K3.2 family 主干节点，Flash 是其中首个已发布型号，不为未来大小尺寸预建条目。此前 K3.1 Pro 的首发和目录保持独立。

博客列出 Kimi Work、Kimi Code、网页和移动端，当天逐步推出，可能需 12 小时覆盖。`/model` 是 Kimi Code 的选择入口。**未来 API 价格不代表当前已开放 API，开放权重承诺也不等于当前可下载。** 本轮公开 HF 组织清单没有取得 K3.2 权重卡。

![手绘定位与可用性](src/assets/handdrawn-kimi32.png)

## 能力与技术证据

支持 1M 上下文、原生图像和视频输入。官方说这是第一次尝试面向日常使用的更小模型，但未公布参数量、总/激活参数、层数、专家数、训练 token、预训练/后训练数据比例、完整训练预算和系统吞吐。不能借用 K3 或 K3.1 的架构补齐。

RL 证据是不同训练阶段 checkpoint 对同一个 Godot 4 交互花园任务的输出：所有视觉素材由程序生成，后期场景几何、材质折射、灯光与粒子和游戏状态的同步更好。这支持训练中视觉编码能力出现定性变化，不能证明是哪一项数据或奖励造成改善，也不是带误差条的受控消融。

官方称适配华为 Ascend 950DT 与平头哥真武 M890，保持模型质量；未提供两种芯片之间的同条件 token/s、延迟和成本表。不要从“已适配”推断所有环境等价快。

## 结果如何读

![官方完整基准及脚注](src/assets/official-6.webp)

下面保留原图的完整数字转录，模型顺序固定，`—` 为未报，不能按零分计算。所有成绩为厂商报告，本轮未调用模型或复跑。原图使用 Max effort，Flash temperature=1.0、top-p=.95，编码 benchmark 使用 Claude Code harness。SWE-sweep 中 MiniMax/GPT/Claude 成绩取自 MiniMax M4 博客，可能采用 mini-SWE，不能把 Flash 13.8 对 11.6 当作控制变量实验。Physical-Engineering’s Last Exam 使用 29 题 dev set，judge 是 K3.1 Pro Max。

Flash 的 APEX-Agents 76.2、GDP.pdf 49.0、AutomationBench-AA 76.0 有优势；但 Terminal-Bench 60.6、Science 47.1、HLE 39.0、BenchCAD 42.3 明显不等于旗舰上限。Science Index 53.2 还低于 DeepSeek54.0，OSWorld82.1低于83.3，不能只挑蓝色胜项。内部 Coding Bench、SWE/RSI/Science/Finance Index 与公共基准分别标识。

## 价格与适用工作流

![官方未来API价格](src/assets/official-8.webp)

按每百万 token：输入 $0.30、输出 $1.20、缓存读取 $0.006；5分钟写缓存 $0.30、1小时 $0.60。缓存读取相对未缓存输入便宜98%，这个比例不是整项任务省98%。仍需计缓存写入、未命中、输出、工具与并行重试成本；没有已验 API 可用性或服务 SLA。

规划与执行可分工：Pro 做任务分解和代码审查，Flash 并行探索代码、执行修改、测试。文档处理、信息抽取、分类、重复浏览器操作也是官方建议。科学和投资研究、视频剪辑案例展示的是工作流用途，不构成准确率或财务收益证明。原生视觉输入也不意味着模型直接生成视频像素。

## 局限与我的判断

官方列出过度解释、Max 过度思考和偶尔超出任务目录范围探索。日常建议 Low 或 High，Max 是小模型推理扩展的早期尝试，最高 effort 并非成本最优。格式/长度约束、明确 AGENTS 边界，以及实际目录权限、sandbox、审批控制需共同约束；单独写提示不能当文件隔离。

> [!insight] 对 Agent Training 的启发
> 这个发布给出的可检验问题是：相同验证器和预算下，小模型负责执行、强模型负责规划，能否比单旗舰降低每个有效完成任务的成本？需要保存每轮工具轨迹、路由、失败、验证与费用，不能用产品分工图替代证据。训练阶段花园示例可以启发视觉反馈数据设计，但尚不足以复现奖励与课程。

## 明确资料不足

尚缺开放权重和完整模型卡、训练报告、复现配方、严格延迟/吞吐曲线及跨芯片可比实测。上述未知不是模型没有这些能力。相关：[[Kimi-K3.1]]、[[Kimi-K3]]。

## 一手来源与离线归档

- [官方来源 1](https://www.kimi.com/en/blog/kimi-k3-2-flash) · [followup-kimi32.html](src/followup-kimi32.html)


### 官方完整表 1

官方完整成绩图人工转录；*脚注见正文与原图

| Benchmark | K3.2 Flash | DeepSeek V4.1 Flash1214 | MiniMax M4 | GPT6.2 Sol | Opus5.5 |
| --- | --- | --- | --- | --- | --- |
| Terminal-Bench4.1 | 60.6 | 61.1 | 56.6 | 61.5 | 66.4 |
| Terminal-Bench-Science0.1 | 47.1 | 46.5 | 42.9 | 67.1 | 63.3 |
| FrontierSWEv2 | 46.2 | 39.7 | 38.8 | 48.8 | 62.3 |
| SWE-Marathonv1.2 | 48.3 | 46.7 | 44.0 | 69.2 | 72.5 |
| SWE-sweep* | 13.8 | 13.1 | 3.9 | 11.6 | 10.1 |
| ProgramBench | 54.5 | 52.0 | 40.0 | 66.0 | 65.0 |
| Physical-Engineering’s Last Exam* | 48.8 | 43.7 | 40.2 | 47.7 | 49.3 |
| BenchCAD2.1 | 42.3 | 35.6 | 32.1 | 73.1 | 65.3 |
| Kimi Coding Bench3.3b internal | 74.0 | 70.6 | 62.6 | — | — |
| Kimi SWE-Index internal | 48.0 | 45.6 | 40.4 | 71.5 | 68.9 |
| Kimi RSI-Index internal | 56.8 | 53.5 | 43.4 | 54.2 | 70.1 |
| Kimi Science-Index internal | 53.2 | 54.0 | 24.0 | 69.9 | 79.7 |
| AA-Briefcasev1.1 Elo | 1747 | 1634 | 1625 | 1607 | 1789 |
| APEX-Agents | 76.2 | 74.0 | — | 66.6 | 73.5 |
| APEX-Agents Pro public tasks | 42.9 | 29.0 | — | 47.7 | 47.5 |
| Agents’ Last Exam | 42.1 | 41.8 | 37.7 | 41.8 | 43.4 |
| AutomationBench-AA | 76.0 | 75.8 | 71.4 | 68.9 | 64.7 |
| BioMystery | 80.0 | 78.2 | 79.3 | 82.2 | 81.9 |
| GDP.pdfv1.1-AA | 49.0 | 38.8 | 35.6 | 44.8 | 39.4 |
| OfficeQA Prov2 | 56.7 | 48.0 | 50.0 | 62.2 | 62.2 |
| OSWorldv2.1 | 82.1 | 83.3 | 80.0 | 77.1 | 81.8 |
| OWEBench CPU only | 21.7 | 14.0 | 16.4 | 59.3 | 45.3 |
| Chartography with python | 88.4 | 83.6 | 77.4 | 89.2 | 89.0 |
| ZeroBench_main with python avg@5/pass@5 | 45.6 / 60.0 | 38.0 / 54.0 | 31.6 / 49.0 | 58.2 / 63.0 | 55.8 / 65.0 |
| Kimi Expert Bench internal | 41.7 | 42.2 | 33.4 | 54.1 | — |
| Kimi Finance Bench Excel Modeling internal | 61.0 | 54.1 | — | 75.0 | — |
| Kimi Finance Bench Research internal | 61.7 | 37.0 | — | 49.1 | — |
| HLE-Diamond | 39.0 | 33.1 | 43.7 | 64.0 | 67.9 |
| GPQA-Diamond | 93.2 | 92.2 | 91.0 | 96.2 | 94.1 |
| Chartography | 59.6 | 24.6 | 28.6 | 74.6 | 64.4 |
| ZeroBench_main avg@5/pass@5 | 31.8 / 40.0 | 16.0 / 26.0 | 16.6 / 28.0 | 40.0 / 50.0 | 35.0 / 43.0 |
| MMMU-Pro | 83.9 | 82.3 | 81.3 | 87.6 | 87.7 |
| PerceptionBench | 68.3 | 59.3 | 59.6 | 81.7 | 72.1 |

> 📊 相关可视化: [[Topics/13_base_model/Moonshot_Kimi/261222_Kimi_K3_2/kimi32_poster_zh.html|中文Poster]]
