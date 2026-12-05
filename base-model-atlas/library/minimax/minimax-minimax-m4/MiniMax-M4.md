---
title: "MiniMax M4：稀疏注意力、SSD缓存与多教师强化学习协同"
type: model-note
release: "2026-12（实际首日待核）"
year: 2026
url: "https://www.minimax.io/blog/m4"
tags: [model-note, base-model, m4]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-04
updated: 2026-12-04
---

> [!note] 2026-12-05日级公告/API日期补证
> 当前官方上架日志明确12月4日M4服务，博客同日已可读；Atlas现记12月4日公告/API阶段，不推断精确首发时刻。下文“20:00为未来”是12月4日08:00检查的历史现场，保留其证据；README至本轮仍weights soon，不当权重开放。


# MiniMax M4：稀疏注意力、SSD缓存与多教师强化学习协同

> [!tldr]
> M4 的主线是把模型稀疏化、缓存分层和后训练成本一起优化：2.74T 总参数、66B 激活、1M 上下文，68 层 MSA2 配合 MFlashKV；28 个领域专家分别做 RL，再通过 MOPD 汇入一个模型。它是新的通用主干家族，不把未来 Cyber 版拆成已经发布的专项。

> [!warning] 日期与开放状态
> 本轮可读取官方博客与 GitHub README；但博客 JSON-LD 的 datePublished/dateModified=2026-12-04T12:00:00.000Z，即北京 12/4 20:00，在本次约08:00巡检之后。实际首次公开日因此暂不确认，不用当前发现时间、未来元数据或仓库创建时间替代。README 明确 weights soon，不能把图中 Open Weights 栏当成本次已经下载可用的权重。报告只保存 PDF 链接，未抓取或阅读。

## 为什么要同时改模型和推理系统

> [!tldr]
> 长上下文的成本除了算力，还包括缓存容量和搬运。稀疏注意力减少访问量，分层缓存决定这些访问怎样落到硬件上。

![手绘机制，推理缓存和离线RL两条路线分开；不是测量图](src/assets/handdrawn-method.png)

MSA2 使用 KV 共享的 MQA、细粒度块稀疏、压缩多头索引及两层前瞻。官方相对旧版本报告每 token KV 降低4倍、prefill加速4.48倍、decode加速8倍；这些不是本轮同机重测，也不是对任何上下文、batch和硬件都成立的常数。

MFlashKV 将大部分 KV 放 SSD，HBM 保留热块与索引。两层前瞻提前判断下一层需要的块，让 SSD 读取与当前层计算重叠。必须同时测缓存命中、预取失败、SSD带宽与尾延迟；不能把“可用SSD”解释成没有I/O代价，也不能把4倍缓存下降再机械乘8倍decode得出32倍全系统加速。[S1]

官方在 Huawei950DT 的100TPS点对比 KimiK3.1/GB300，称吞吐3倍，且HBM为50%、计算为13%。这是跨硬件和跨来源的系统声明（Kimi数据来自SemiAnalysis），不是相同硬件、软件与预算的模型效率消融。

![官方相对成本及基准概览，图中文字不等于已开放权重](src/assets/official-1.jpg)
![官方950DT跨系统比较，不能当同硬件对照](src/assets/official-3.jpg)

## 后训练：并行专家与统一交付之间的桥

> [!tldr]
> 28是RL领域专家数量，不是本文确认的推理MoE专家数。最终对外仍是一个M4。

CISPO 用于RL稳定训练；各领域专家独立扩展，再用多教师 on-policy distillation（MOPD）向统一模型转移。这样可以减少领域之间优化干扰，但蒸馏是否保留每个专家的长尾能力仍需逐域评价。官方说RL计算约为预训练的20%；另说RL和Eval占总研发的30–40%，两者分母不同，不能相加或互相替换。

M4在自身研发中使用的推理计算约为总研发15%，预/中训练后约50天。这里的RSI主要是辅助代码、实验与工程；材料没有证明一次在线推理就自动修改自身权重并获得可控改进。未来RL投入50%是计划，不能写成本轮已发生。

## 能力表：保留完整原图与全部脚注

> [!tldr]
> Max thinking、不同harness、内部和外部得分混用，决定了这张图能支持的比较范围。未标数值的曲线不目测补数。

![官方完整29项能力表与逐项脚注；点击放大阅读](src/assets/official-2.png)

| 指标 | M4 | 对照与解释 |
|---|---:|---|
| FrontierCode-AA2.0 |33.0|Kimi25.5、DeepSeek28.2，Fable48.8；并非全部模型领先|
| TerminalBench4.1 |56.6|Kimi68.2、Neon65.2；不同竞品harness有差异|
| SWE-Marathon1.2 |44.0|Fable73.3、Opus72.5；长程工程仍有差距|
| PosttrainBench1.2 |38.2|Kimi36.5、Fable44.6；M4内部按官方配置|
| OSWorld2.1 |80.0|Fable89.3为Offline Set，不能与M4 Full Set直接比较|
| FinanceAgentv2 |66.7|Fable69.5、Neon68.6；Vals提供|
| ValsFinanceIndex |63.7|Neon68.3、Opus65.3；不要用单榜断言金融可靠性|
| FrontierFinance |64.1|LangChain重实现、M3.1-Flash三次评审多数票|

完整表含29行、8模型以及空缺值，原图全部保留。特别是Code++为50任务×8次，Neon用Antigravity、Sol用Codex、其余ClaudeCode；CodeArena中M4为AutoEval、竞品为人类投票；PMPP-Hard为每题一次同工具内部评估；AnalogDesign的M4三次、Fable一次；YC-Bench为seed1/2/3均值并保留末20轮。它们不是统一成功率或统一算力预算。[S1图脚注]

浏览器演示中的24小时、4000调用、120K Rust等是精选案例，不能证明任意项目质量。接口标价输入$0.80/输出$3.10/cache$0.05每百万token只是本轮网页报价，未调用API、未验证计费与地区资格。

## 对Agent Training的判断与待验证问题

> [!tldr]
> 最可迁移的是领域RL→统一蒸馏的实验设计，以及把吞吐预算与成功率并列测量。

建议固定同一Pi或官方任务harness、工具schema、上下文和预算，比较统一RL、分域专家及蒸馏三者；报告每域与跨域保持率，而不是只看均分。缓存试验按长短上下文和batch分别画成功率/吞吐/尾延迟，并计SSD能耗与预取失败。完整训练数据、精确消融、报告正文与安全外部审计仍缺；本文不能证明抗幻觉、网络安全或科研任务全部领先。

来源：[S1官方博客](https://www.minimax.io/blog/m4)；[S2官方README](https://github.com/MiniMax-AI/MiniMax-M4)；[S3技术报告PDF，仅链接](https://github.com/MiniMax-AI/MiniMax-M4/blob/main/docs/MiniMax_M4_Technical_Report.pdf)。原HTML与README保存在src，未执行其中代码。

## 相关研究与可视化

> [!insight]
> 固定模型版本、输入合同、外围工具、采样预算和最终状态验证，才能比较训练是否带来收益。以下只整理第一手材料，没有下载权重、执行远程模型代码或独立复测。

关联：[[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/LemonDecider-Preview|LemonDecider Preview]] · [[Topics/13_base_model/Google_Gemini/Variants/261204_MedGemma_2/MedGemma-2|MedGemma 2]]。比较的是证据边界与工作流，不把不同任务的分数直接相减。

> 📊 相关可视化: [[Topics/13_base_model/MiniMax/2612_MiniMax_M4/minimax_m4_poster_zh.html|中文 Poster]]
