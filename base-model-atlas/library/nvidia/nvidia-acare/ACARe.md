---
title: "ACARe 4B：面向 Agent 上下文的文档重排"
type: model-note
date: 2026-10
created: 2026-12-11
updated: 2026-12-11
url: "https://arxiv.org/html/2610.35840v1"
tags: [base-model, specialist, release-watch]
status: read
---

# ACARe 4B：面向 Agent 上下文的文档重排

> [!tldr] 判断
> 普通 reranker 只看短搜索词，ACARe 同时利用全局问题与发起搜索时的已有推理，学习这一轮到底缺什么证据。独立上下文 dropout 让一个检查点兼容四种输入模式。收益主要来自检索相关性；高分文档不保证真实、安全或无偏。

## 日期：旧论文，本次开放阶段

arXiv v1 提交为 10/26 17:53:30 UTC，即北京 10/27 01:53，但提交时刻不能单独认证最早公开公告。Atlas 先使用 2026-10 月级沿革，避免伪造精确第一天。官方 HF 卡声明 Huggingface release 12/9/2026；本轮作为 12/9 开放阶段记录。HF 仓 9/4 创建 / 上传历史不能证明当时公开，lastModified 12/9 也不作为新模型日期。首次公开 HF publish 的精确事件还待补。

[官方卡](https://huggingface.co/nvidia/Nemotron-Labs-Agent-Context-Aware-Rerank-4B)、[报告 HTML](https://arxiv.org/html/2610.35840v1)、[版本沿革](https://arxiv.org/abs/2610.35840)。权重 CC BY-NC 4.0；Qwen3-Reranker-4B 的 Apache-2.0 不替代新权重的非商业限制。

## 方法：上下文是条件，不是再调用一次大模型

![四模式上下文重排，手绘解释](src/assets/acare-mechanism.png)

当前搜索 q、候选文档 d、全局任务 Q、当前推理 trace 拼进 Qwen3-Reranker-4B cross-encoder；用 yes/no logit 差的 sigmoid 评分，不生成长分析。M0 只有 q；M1 加 trace；M2 加 Q；M3 两者都加。已有推理直接来自 Agent 的调用上下文，不额外调用 LLM 提取，但输入变长与逐文档 cross-encoding 仍有成本。

训练对 Q 与 trace 分别以 0.5 丢弃，当两字段原本都存在时四模式各约 1/4；原字段缺失时分布不同。每组 1 个正例加同一搜索轮次的 7 个负例，局部 contrastive cross-entropy，训练温度 0.5；没有 in-batch negatives。

## 数据与完整训练设置

从 DR-Synth 的 500 个 WebShaper seed questions 扩展，保留 Tongyi DeepResearch 30B-A3B rollout 与 GLM-4.6 oracle，换第二检索器重新标注并新 rollout。5,104 个旧实例（去 NYT）+ 5,219 个重挖实例 + 6,278 个新增实例 = 16,601，涉及 54,838 distinct passages。249 条旧 / 276 条新轨迹，重挖中 15.7% malformed trace 按缺上下文处理。oracle 看得到答案用于训练标签，推理不会传入 gold answer。

| 设置 | 官方训练值 |
|---|---|
| 初始化 / 更新 | Qwen3-Reranker-4B；全参数 BF16，无 LoRA / 新参数 |
| 框架 / 硬件 | NeMo Automodel，FSDP2 + activation checkpointing；8×A100 80GB |
| 输入上限 | 5,120 tokens；Q≤2,048，trace≤512，q≤256，document 用剩余；从字段末尾截断 |
| 优化器 | AdamW，weight decay .01，LR 5e-6，20 warmup 后 cosine，global clip 1.0 |
| batch / 时长 | 全局 32 groups，device 1 group × accumulation4；1 epoch约519 updates，约10小时 |
| seed | 42，同时控制顺序与 context dropout |
| 超参开发 | 10% 按原问题分组验证；选定 recipe 后全池训练一次，不保留验证集 |

架构最大序列 32,768、论文训练 5,120、论文主实验推理 8,192 是三个不同数字。只看到 config 的 32K 就宣称实验用满 32K 会改变结论。

## 评测条件和完整主卡汇总

BCP 200 题，TRQA 569 题来自 BRIGHT 的 1,384 题；不同 corpus 使用 BM25 / Nemotron3Embed8B / AgentIR4B 等首检索器。取 Top100 重排返回 Top10，主比较五种 Agent，每种五次，下面“retrieval / answer”按两基准等权平均、0–100；不是全部单题简单汇总。完整逐基准均值与标准差见归档卡 / 报告。

| Agent | 无重排 R / A | Qwen3 重排 R / A | ACARe R / A |
|---|---:|---:|---:|
| Nemotron | 48.2 / 46.3 | 49.3 / 48.1 | 51.2 / 49.5 |
| MiniMax | 51.1 / 50.2 | 52.5 / 52.1 | 54.4 / 53.4 |
| Gemini | 52.1 / 49.5 | 54.6 / 52.6 | 56.6 / 54.5 |
| GPT | 56.7 / 54.2 | 57.6 / 54.9 | 58.5 / 55.9 |
| Claude | 52.4 / 51.5 | 53.1 / 52.0 | 54.7 / 53.4 |

Gemini 使用 M2，其余按官方选择模式。一个 Agent / BCP 的 context control 中，M0/M1/M2/M3 nDCG 为70.8/71.9/72.1/72.6；这是输入上下文消融，不是另训四个 checkpoint 的训练消融。

![官方相关性与搜索次数图](src/assets/acare-official-0.svg)
![官方延迟与重排深度图](src/assets/acare-official-1.svg)
![官方Agent大小/成本图](src/assets/acare-official-2.svg)

## 成本、延迟与外推边界

论文成本只算 Agent API，不包括检索器和 reranker 的托管。Gemini ACARe 13.2 cents，高于 Qwen baseline 12.9；GPT 25.2 高于25.0。减少 API 消耗的总体趋势不能改成每种 Agent 都降低总服务成本。ACARe 相对普通 Qwen 重排系统可快约7–8%，两种重排仍比不重排慢。

Piika 的 Pi-based end-answer 评估与主表 retrieval harness 分开：ClimbMix 57题、6 runs，Luna accuracy62.9→71.1(Qwen)→71.1(ACARe)，precision20.4→21.3→24.8，search28→24.8→22.8；不能说 ACARe 比 Qwen 答案准确率更高。Lightning accuracy10.2→18.7→19.3，方差大，不能据小差值承诺稳定收益。不同缓存与服务商条件下没有可信统一 dollar 比较。

> [!warning] 局限
> 训练 seed、teacher 与 oracle 仍较固定；两套固定语料不等于实时全网效果。oracle 监督可能引入偏差，相关性不保证事实正确。小 Agent 接近 4B 时，重排器成本会更显著，需测总成本和尾延迟；本轮没有任何本地评测。

> [!insight] 对训练设计
> 可以把“这轮缺什么证据”作为可训练状态，而不是只微调搜索词。先用固定候选集合验证 Q / trace 各自贡献，再接到真实搜索闭环；严格排除 gold answer 与未来轨迹泄漏，测证据正确性和最终答案，不能用 oracle 重排成绩充当部署成绩。

## 阅读与材料边界

本笔记由本轮亲读官方卡、博客、报告 HTML/TeX 与有关源码后整理。数字是官方报告值，未下载权重、安装依赖、运行厂商代码或进行付费推理；没有本地复现成绩。原始文件和校验和保存在同级 `src/`，PDF 只保留官方链接。手绘图是方法解释，不能替代官方实验原图。

> 📊 相关可视化：[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2610_ACARe/acare_poster_zh.html|中文 Poster]]
