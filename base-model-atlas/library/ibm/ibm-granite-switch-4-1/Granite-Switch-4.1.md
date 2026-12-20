---
title: "Granite Switch 4.1 — 在同一主干上切换决策、安全与转写"
type: model-note
html_tabs: true
tags: [base-model, granite, alora, decision, agent-training]
created: 2026-10-16
updated: 2026-12-20
release_date: 2026-10-14
url: "https://huggingface.co/ibm-granite/granite-switch-4.1-30b"
---

# Granite Switch 4.1

> [!tldr] 核心判断
> Switch 是将 Granite 4.1 主干、两个可切换 aLoRA 和 ASR 组合成可复用前缀的系统。值得关注的是专用决策头的概率语义与状态复用，不是把多个组件打包就叫新基模正代。8B、30B 共用一个组合模型支线 family。

> [!warning] 材料与深度
> 已阅读 30B 完整模型卡、官方发布博客和 BUILD 清单，归档 8B 原卡。现有材料足以核对组合方式、推理约束和部分训练目标，但缺少完整训练报告、数据配比与逐组件消融，达不到 GLM / Kimi 完整报告级深度。没有可核实的独立 Tech Report 就不伪造链接。下文手绘机制图依据原卡整理；当前结果采用原卡表值，Poster另附标准绘图，不冒充官方实验图片；本次没有运行权重。


## 12/17同族修订：4.1.2是新Decision权重，不是新4.1首发

> [!tldr] 本轮变化
> 保留4.1首发10/14和原URL。12/17发布4.1.2：Decision重训、七项adapter功能、同checkpoint的七语ASR。4.2 Preview另有SR与11probe结构，不能套到本族。以下原4.1/4.1.1内容保留作历史，当前配置以本节及冻结原卡为准。

![七功能与部署边界，内置ImageGen示意](src/assets/handdrawn-20261218.png)

新训练目标同时鼓励正确选项排首与概率匹配真实置信度；仍未公开完整目标公式、数据/各项权重和训练预算，不把宣传“calibrated”当已完成本地校准。Decision现在直接用普通context user turns + 最后问题turn，**删除旧State:与### DECISION标记**；4.1.1旧样例只用于旧tag。

| 功能 | 类型 | 激活与输出 |
|---|---|---|
| decision | aLoRA | 最后问题user turn触发，读候选标签概率 |
| guardian-core | aLoRA | 指定criteria并生成yes/no JSON |
| answerability | aLoRA | 文档是否可答 |
| query_clarification | aLoRA | 歧义问题澄清 |
| query_rewrite | aLoRA | 将追问改成独立query |
| citations | LoRA | 句子对应支持来源 |
| hallucination_detection | LoRA | 按句检查来源支持 |

不能说七项都共享同一种cache边界：aLoRA只在其应答区间激活，普通LoRA全prompt活跃。Speech仍470M TurboCTC，七语言先转录再给语言模型，非联合音频语言训练。main移动，重现须固定4.1.2-8b/30b tag与granite-switch>=.1.2。

`/v1/systemone`在vLLM.32支持choice（≤26选项）、noul、score，一次多问，context拼为单个文本块；>26选项走chat标签。API变化本身不是模型发布，**本次计更新的证据是新Decision权重及adapter组装**。

### 单卡上下文与基座窗口

12/20部署说明：30B官方vLLM示例用--max-model-len 32768，将运行上下文限制到32768以适配单张80GB GPU；更长上下文需--tensor-parallel-size。128K基座能力不等于该单卡示例已验证128K服务。仅文档补充，不另计新权重或新正代。

### 当前完整分数和版本冲突
原卡完整表为JEV v.3 full public set，Overall chance-corrected；LoRA与aLoRA是两个评测版本，不能只拿更高LoRA分代表本checkpoint的aLoRA。8B完整表aLoRA62.1/LoRA64.4，30B66.2/67.6；headline却写61.9/66.1，与表有0.2/0.1差异，原样保留并待厂商解释。旧4.1.1的46.7/51.3只是旧表，不能继续标“当前”。

AskIBM测试是**定制三adapter**（quick-action/router/guardrail）、约3.5%参数增量，并非公开4.1.2原checkpoint原样部署。1000个heldout真实turn的85%是“与Claude answer-or-route决策一致率”，不是独立正确率；quickaction69%→finetune87%是另任务。3.65秒P50是三adapter完整turn，8.5秒是Claude路由调用单项，约2.33倍跨系统观测，非匹配硬件/等质量的通用加速。

507对话MT-RAG-UN又是独立外部主模型调Switch工具实验；78个歧义对话澄清67/78对31/78（约85.9%对39.7%），不是507都被正确回答或总体成功率提升46pp。博客展示Opus仅为已发表案例；本轮未调用任何Opus或重跑该实验。新adapter的完整训练配方、独立评测、置信区间与业务校准仍缺。

### 4.1.2原卡完整表

#### card-ibm-granite--granite-switch-4.1-8b.md · 表1

| Revision | Tag | Adapters | Speech |
|---|---|---|---|
| **4.1.2** (latest, on `main`) | `granite-switch-4.1.2-8b` | 7: Decision (new), Guardian Core, Answerability, Query Clarification, Query Rewrite, Citations, Hallucination Detection | 7 languages |
| 4.1.1 | `granite-switch-4.1.1-8b` | Guardian Core, Decision | 7 languages |
| 4.1 | `granite-switch-4.1-8b` | Guardian Core, Decision | English |

#### card-ibm-granite--granite-switch-4.1-8b.md · 表2

| Adapter | What it does | Type |
|---|---|---|
| `decision` | Answers a question with labelled options and gives a probability for each option | aLoRA |
| `guardian-core` | Flags safety risks: harm, jailbreaks, profanity, violence, sexual content, social bias, unethical behavior | aLoRA |
| `answerability` | Says whether your documents can answer the question at all | aLoRA |
| `query_clarification` | Spots a vague question and suggests what to ask back | aLoRA |
| `query_rewrite` | Turns a follow-up like "and how many live there?" into a full, standalone question | aLoRA |
| `citations` | Points each sentence of an answer to the document sentences that support it | LoRA |
| `hallucination_detection` | Checks each sentence of an answer against your documents | LoRA |

#### card-ibm-granite--granite-switch-4.1-8b.md · 表3

| Model | Version | Knowledge | Language | Retrieval | Tools | Arts | Overall |
|---|---|---:|---:|---:|---:|---:|---:|
| Decision LoRA, Granite-4.1-30B  | 4.1.2 | 53.2 | 67.9 | 71.4 | 88.1 | 58.6 | **67.6** |
| Decision aLoRA, Granite-4.1-30B | 4.1.2 | 51.8 | 64.9 | 73.6 | 86.0 | 56.3 | **66.2** |
| Decision LoRA, Granite-4.1-30B  | 4.1.1 | 36.0 | 61.0 | 63.9 | 70.9 | 29.8 | 53.8 |
| Decision aLoRA, Granite-4.1-30B | 4.1.1 | 34.8 | 58.5 | 59.8 | 69.0 | 25.9 | 51.3 |
| Jev 1.14 (as of 12/17)   | — | — | — | — | — | — | 60.7 |

#### card-ibm-granite--granite-switch-4.1-8b.md · 表4

| Model | Version | Knowledge | Language | Retrieval | Tools | Arts | Overall |
|---|---|---:|---:|---:|---:|---:|---:|
| Decision LoRA, Granite-4.1-8B  | 4.1.2 | 45.7 | 63.9 | 72.6 | 86.8 | 56.3 | **64.4** |
| Decision aLoRA, Granite-4.1-8B | 4.1.2 | 44.2 | 62.2 | 71.1 | 81.9 | 53.7 | **62.1** |
| Decision LoRA, Granite-4.1-8B  | 4.1.1 | 29.2 | 53.5 | 60.3 | 67.2 | 24.2 | 48.2 |
| Decision aLoRA, Granite-4.1-8B | 4.1.1 | 28.7 | 53.1 | 60.4 | 63.4 | 19.0 | 46.7 |
| Jev 1.14 (as of 12/17)  | — | — | — | — | — | — | 60.7 |

#### card-ibm-granite--granite-switch-4.1-30b.md · 表1

| Revision | Tag | Adapters | Speech |
|---|---|---|---|
| **4.1.2** (latest, on `main`) | `granite-switch-4.1.2-30b` | 7: Decision (new), Guardian Core, Answerability, Query Clarification, Query Rewrite, Citations, Hallucination Detection | 7 languages |
| 4.1.1 | `granite-switch-4.1.1-30b` | Guardian Core, Decision | 7 languages |
| 4.1 | `granite-switch-4.1-30b` | Guardian Core, Decision | English |

#### card-ibm-granite--granite-switch-4.1-30b.md · 表2

| Adapter | What it does | Type |
|---|---|---|
| `decision` | Answers a question with labelled options and gives a probability for each option | aLoRA |
| `guardian-core` | Flags safety risks: harm, jailbreaks, profanity, violence, sexual content, social bias, unethical behavior | aLoRA |
| `answerability` | Says whether your documents can answer the question at all | aLoRA |
| `query_clarification` | Spots a vague question and suggests what to ask back | aLoRA |
| `query_rewrite` | Turns a follow-up like "and how many live there?" into a full, standalone question | aLoRA |
| `citations` | Points each sentence of an answer to the document sentences that support it | LoRA |
| `hallucination_detection` | Checks each sentence of an answer against your documents | LoRA |

#### card-ibm-granite--granite-switch-4.1-30b.md · 表3

| Model | Version | Knowledge | Language | Retrieval | Tools | Arts | Overall |
|---|---|---:|---:|---:|---:|---:|---:|
| Decision LoRA, Granite-4.1-30B  | 4.1.2 | 53.2 | 67.9 | 71.4 | 88.1 | 58.6 | **67.6** |
| Decision aLoRA, Granite-4.1-30B | 4.1.2 | 51.8 | 64.9 | 73.6 | 86.0 | 56.3 | **66.2** |
| Decision LoRA, Granite-4.1-30B  | 4.1.1 | 36.0 | 61.0 | 63.9 | 70.9 | 29.8 | 53.8 |
| Decision aLoRA, Granite-4.1-30B | 4.1.1 | 34.8 | 58.5 | 59.8 | 69.0 | 25.9 | 51.3 |
| Jev 1.14 (as of 12/17)   | — | — | — | — | — | — | 60.7 |

#### card-ibm-granite--granite-switch-4.1-30b.md · 表4

| Model | Version | Knowledge | Language | Retrieval | Tools | Arts | Overall |
|---|---|---:|---:|---:|---:|---:|---:|
| Decision LoRA, Granite-4.1-8B  | 4.1.2 | 45.7 | 63.9 | 72.6 | 86.8 | 56.3 | **64.4** |
| Decision aLoRA, Granite-4.1-8B | 4.1.2 | 44.2 | 62.2 | 71.1 | 81.9 | 53.7 | **62.1** |
| Decision LoRA, Granite-4.1-8B  | 4.1.1 | 29.2 | 53.5 | 60.3 | 67.2 | 24.2 | 48.2 |
| Decision aLoRA, Granite-4.1-8B | 4.1.1 | 28.7 | 53.1 | 60.4 | 63.4 | 19.0 | 46.7 |
| Jev 1.14 (as of 12/17)  | — | — | — | — | — | — | 60.7 |


官方：[4.1.2发布博客](https://huggingface.co/blog/ibm-granite/granite-switch-4-1-2)；两卡与BUILD已原样保存在src/updates/2026-12-18。

---

## 历史研读（4.1首发与4.1.1，保留原证据）


## 日期、模型和组件先分开

HF 模型卡的 Release Date 为 **2026-10-14**，IBM 团队在 HF 发布的博客日期为 **2026-10-15**。Atlas 使用原卡首次发布日期，另记录博客日期；两者只有日级信息，不推测小时和时区。

30B 的主干为 Granite 4.1，dense decoder，GQA / RoPE / SwiGLU / RMSNorm，128K 上下文。BUILD 清单列 64 层、hidden 4096、32 attention heads、vocab 100352。

| 组件 | 明确配置 | 不应误读为 |
|---|---|---|
| 基础模型 | Granite 4.1 8B / 30B | 新训练一套 4.2 主干 |
| decision aLoRA | 30B rank64、alpha128；覆盖注意力与 MLP 投影 | 每 token MoE 路由 |
| guardian-core aLoRA | 30B rank16、alpha64；覆盖 q/k/v/o | 整个 Guardian adapter 库 |
| ASR | Granite Speech 5.0 Turbo CTC，470M | 音频语言端到端联合训练 |
| 权重变化 | 30B base 28,865,728,512 → composed 29,989,814,272 | 两个 rank 本身就解释全部增量 |
| 许可 | Apache-2.0 | 任意业务已有安全认证 |

BUILD 给出的组合增量约 3.89%，还包含打包组件，不能只按 LoRA rank 解释总参数差异。4.1初版ASR先生成英文转写，4.1.1已扩展7语种，仍先转写再进入语言上下文，错误会沿后续决策传递。

![研读绘制：组合与可见的决策边界](src/assets/handdrawn-method.png)

*手绘研读图，依据4.1.1原卡；不是官方消融。*

## 历史4.1.1：同family更新，不改4.1首发

两张当前原卡明确：4.1首发10/14，revision4.1.1为**2026-10-27**。更新了decision aLoRA权重，prompt/invocation/readout接口不变；仍只有decision与guardian-core两个adapter，不是第三个adapter或Granite4.2正代。另同步TurboCTC多语言路径。main跟随最新版本，复现旧版需显式使用`granite-switch-4.1-30b`或`granite-switch-4.1-8b`tag；新版tag为`granite-switch-4.1.1-30b/8b`，不能只固定仓库名。

原卡提供新版Tech Blog链接，但本轮官方URL返回401，网页读取同样失败，未绕过访问限制，也不假装读过。当前变化以两张可公开读取的HF原卡为证据；旧发布博客继续保留，两个版本卡均已归档。

## 历史4.1.1的aLoRA开关有时间边界

检测控制 token 后，系统在一段连续生成跨度内激活对应 adapter，影响所有层。它是一种粗粒度能力切换，不是 MoE 对每个 token 选专家，也不是多个 Agent 各自独立思考。

关键工程机制是 **KV normalization**：切换前的 base 前缀 KV 可共享，并不缓存另一个 adapter 的内部状态。要复用的是相同 base prefix、相同切换边界。不能把 adapter 已经修改过的后缀 KV 当作任意 adapter 都能读取的共享缓存。

当大量候选动作共享长环境描述时，这种设计可能减少重复预填充。但 adapter 路由、音频转写、后缀生成、通信仍有成本；博客所说接近零额外 VRAM，不能解释为整个系统零开销。

## Decision：分数是候选标签上的概率，不是聊天的自信

Decision 训练的是单 token 标签分类，并对候选标签 logits 做 softmax。设候选标签 token 为 t1…tn，正确的条件分布应为：

$$P(t_i\mid x,\{t_j\})=\frac{\exp(z_i)}{\sum_j\exp(z_j)}.$$

第一步检查每个标签确实是**一个独立 token**，且不同选项不映射到同一个 token。获取这些 token 的 logprob 后，要在候选集合内重新归一化。不能把全词表概率直接称为选项概率，也不能靠重复采样答案频次替代这个接口。

vLLM 的 logprob_token_ids 最多一次请求 128 个 token。选项多时，保持完全相同 prompt / decoding 条件，分块取得各 token 的全词表 logprob，再在完整候选集上统一 softmax；不能每块各自归一化后直接拼接。

安全 adapter 则可以输出含 score 的 JSON，如 yes/no 结果；它不是同一个 decision label 分布。历史4.1.1打包只有 guardian-core 与 decision，不自动包含其他库里的 factuality、correction、policy 等 adapter。

## Decision Index：能比较什么，不能比较什么

10/29冻结卡标明4.1.1在Jev Decision Index v0.3上的结果。旧4.1卡为public fast 1,068样本；新卡删除了这一样本量说明，并改称Overall为chance-corrected weighted aggregate。因此保留旧数值作历史，不能直接相减宣称纯adapter增益。

| 项目 | 历史30B / 4.1.1 | 历史8B / 4.1.1 | 旧30B / 4.1历史快照 |
|---|---:|---:|---:|
| Overall | 51.33 | 46.72 | 50.1 |
| Knowledge | 34.8 | 28.7 | 32.4 |
| Language | 58.5 | 53.1 | 58.6 |
| Retrieval | 59.8 | 60.4 | 49.8 |
| Tools | 69.0 | 63.4 | 76.5 |
| Arts | 25.9 | 19.0 | 26.4 |

当前30B并非每一分项都高于8B，例如Retrieval 59.8低于60.4；不以总分替代任务适配。旧卡local / hosted约0.6points的一致性观察仅适用旧测试，不能套到新版。旧数据图仍保存在原始历史材料，本次正文以当前表为准，不再展示过时柱图。

原卡评测部分提到固定 decision-engine system prompt，而使用指引强调无 system prompt 以共享 prefix。两条配方不能自动视为同一个评测设置；复现前应确认具体 benchmark 配置，不把“删 system prompt 仍能复现全部成绩”当已证实事实。

博客的 Doom 60–100 decisions/s 和另一方案约 10/s 是演示配置，不是完整匹配硬件、任务与客户端的通用对照；本笔记不将它作为固定倍数收益。

## 部署与失败传播

4.1.1当前卡建议Python≥3.11且<3.14、granite-switch≥0.1.1、torch≥2.11、transformers≥5.16且≤5.17.0、vLLM≥0.26且<0.31。版本边界是发布时说明，升级后需重新验收控制 token、adapter 载入与概率接口。

4.1.1的TurboCTC路径现支持英、法、德、西、葡、意、日7语种，输出标点与大小写并从音频检测语言；旧4.1的英文、小写无标点限制不再代表当前版本。但它仍是ASR级联，未与LLM或adapter联合训练，也不支持任意decode-time steering，不能称为端到端音频理解升级。录音中的否定词、数值或实体识别错，后续 Decision 仍可能给出很尖锐的概率分布；“很确定地理解错”必须被单列。

Mellea 的 Guardian intrinsic 已有使用路径，Decision intrinsic 当时仍是计划，不能写成全部已上线。基座、adapter、ASR 与 SDK 要分别锁定 revision。

> [!insight] 对 Agent Training 的启发
> 将环境长前缀交给共享 base、在决策点切专用 adapter，是降低重复推理成本的一种路线。奖励不应只看动作选中率，还要比较候选集变化后的校准、拒答阈值、上游转写错误与最终状态。共享缓存是工程前提，决策可靠性是独立实验问题。

## 来源与导航

- [HF Model Card · 30B](https://huggingface.co/ibm-granite/granite-switch-4.1-30b)；[[src/granite-switch-4.1-30b-model-card|本地原卡]]
- [HF Model Card · 8B](https://huggingface.co/ibm-granite/granite-switch-4.1-8b)
- [Tech Blog · IBM 官方团队](https://huggingface.co/blog/ibm-granite/granite-switch-4-1)
- [Tech Blog · 4.1.1（本轮401，未读）](https://huggingface.co/blog/ibm-granite/granite-switch-4-1-1)
- [[src/BUILD|30B 组合清单]]
- [[Topics/13_base_model/IBM_Granite/260429_Granite_4_1/Granite-4.1|Granite 4.1 主干]]

> 📊 相关可视化：[[granite_switch41_poster_zh.html|中文 Poster]]
