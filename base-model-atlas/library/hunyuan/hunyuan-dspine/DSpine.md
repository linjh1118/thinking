---
title: "DSpine：并行起草，沿深度传递因果条件"
type: model-note
authors: ["Haohui Zhang", "Keyu Chen", "Haocheng Sun", "et al."]
year: 2026
arxiv: "2609.36173"
tags: [model-note, speculative-decoding, inference, agent-training]
html_tabs: true
created: 2026-11-08
updated: 2026-12-19
---

# DSpine · 12/18 DSpine2共族更新

> [!tldr]
> 0.6B草稿共享Qwen4目标的稀疏attentionKV与DeltaNet状态，再用词表桥接和尾部条件修正，提高长上下文接受长度。4.02是每次核验平均接受token，含目标bonus，不是4.02倍实际吞吐。

HF实际publish UTC12/18 06:26:47.263，即北京12/18 14:26:47.263。原DSpine首发仍2026-10且精确日待核；本次新机制/目标适配合回原专项族，不是Qwen4新正代。旧8B/27B论文与结果保留历史，不移植到DSpine2。

![手绘：目标共享记忆、草稿提出、目标核验](src/assets/handdrawn-20261219.png)

官方卡给0.6B草稿、训练序列128K，block8=一个anchor+七个proposal。CLSM从目标QSA KV与GatedDeltaNet状态经学习gate融合互补记忆；SDCB用固定shortlist和动态词表簇传递期望tokenembedding；CausalTailCorrector沿anchor/前驱proposal逐位置重评分。目标仍负责核验；不是八个独立Agent，也不能因草稿均值更长就声称无条件相同吞吐或端任务成功率。

3000prompts、八类任务，0–128K上下文；相同目标Qwen4-35B-A3B、T=.6/top_p=.95/top_k20。各baseline仍用各自公开推荐block，所以并非完全相同核验预算。MeanAcceptedLength含目标bonus，overall4.02，对DMTP3.55、三DFlash2为3.07/3.14/3.22；64–128K为5.12。完整套件与复现脚本仍将发布，不能冒称已拿到3000原题。未给本轮独立GPU吞吐/P95/任务成功率，不用旧27B回放表替代。

示例Python3.11+/SGLang1.0.0、DSPINE2、8drafttoken、TP1、extra_buffer、静态内存.85、context131072、maxrequests32；均为配置非硬件验收，本轮未安装或执行。完整草稿网络/训练损失配比/数据生成/步数GPU预算仍缺。官方上下文原图和任务完整表如下。

![官方上下文分桶接受长度，非吞吐曲线](src/assets/official-context.png)

### DSpine2原卡完整任务表

| Method | Block | Code Gen | Code Editing | Tool Calling | Math | Knowledge QA | Long-Doc QA | JSON & SQL | Chat & Writing | Overall |
| --- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Native MTP | 4 | 2.53 | 2.66 | 2.69 | 2.51 | 2.37 | 2.52 | 2.52 | 2.33 | 2.50 |
| [DFlash2 (RadixArk)](https://huggingface.co/RadixArk/Qwen4-35B-A3B-Dflash2) | 8 | 3.49 | 3.41 | 3.18 | 3.32 | 2.86 | 2.81 | 3.10 | 2.63 | 3.07 |
| [DFlash2 (incoai)](https://huggingface.co/incoai/Qwen4-35B-A3B-DFlash2) | 8 | 3.58 | 3.53 | 3.26 | 3.34 | 2.87 | 2.89 | 3.21 | 2.67 | 3.14 |
| [DFlash2 (dymoo)](https://huggingface.co/dymoo/Qwen4-35B-A3B-DFlash2) | 16 | 3.70 | 3.67 | 3.46 | 3.46 | 2.93 | 2.93 | 3.31 | 2.67 | 3.22 |
| [DMTP (Piggy12)](https://huggingface.co/Piggy12/Qwen4-35B-A3B-dmtp) | 8 | 3.61 | 4.30 | 4.31 | 3.58 | 3.14 | 3.55 | 3.62 | 2.99 | 3.55 |
| **DSpine2** | 8 | **4.11** | **4.82** | **4.73** | **4.19** | **3.56** | **3.96** | **4.02** | **3.37** | **4.02** |


## 12/19来源与研究判断

- [官方原件](https://huggingface.co/tencent/Qwen4-35B-A3B-DSpine2-b8/resolve/main/README.md)
- [官方原件](https://raw.githubusercontent.com/Tencent/DSpine/main/README.md)
- [官方原件](https://huggingface.co/organizations/tencent/activity/all)
- [官方原件](https://huggingface.co/api/models/tencent/Qwen4-35B-A3B-DSpine2-b8)
- [官方原件](https://huggingface.co/tencent/Qwen4-35B-A3B-DSpine2-b8/resolve/main/comparison_by_context.png)

> [!insight]
> 同尺寸/同目标、同数据切分与实际采样预算先固定，再区分接受长度、预测skill、端到端时间与任务成功率；本轮只有一手资料整理，没有模型推理或实验成绩。

## 历史原文（旧快照，不作为当前数字）



# DSpine · 用网络深度承载草稿 token 的依赖

> [!tldr] 我的判断
> DSpine 把“后一个 token 应该知道前一个在预测什么”这件事放进草稿 Transformer 的每一层。位置仍然并行更新，但前驱预测沿网络深度逐步传播；最后用候选转移缓存做条件选择，再交给目标模型核验。它是依附 Qwen 的推理加速草稿模型，不是新的 Qwen 正代，也不是能独立完成 Agent 任务的基础模型。8B 与 27B 目标适配合并在同一支线节点。

> [!warning] 来源、版本与复现边界
> 已读 arXiv v2 的正文和实现、核验、消融附录，两份 HF 原卡、官方 GitHub README、27B 配置与 SPS 调参说明；归档官方图和手绘机制图。论文的 ShareGPT 实验、8B 原卡的 Open-PerfectBlend 实验、27B 原卡的 Agent 回放实验是三套口径，下面分别记录。27B 原卡没有给出充分的硬件与训练细节，不能达到完整端到端复现标准；本次未下载权重、未运行吞吐或任务评测。没有把未读 PDF 当作已精读资料。

## 定位与发布时间

**一句话**　家族首发与这次 27B 适配分开记录，草稿的名字不能冒充目标模型参数量。

| 事件 | 可核实证据 | Atlas 处理 |
|---|---|---|
| 方法论文 | arXiv v1 提交 2026-09-28 19:44 UTC，即北京时间 9 月 29 日；v2 为 10 月 10 日 | 是论文时间，不等同于权重首发 |
| 8B 目标的草稿权重 | HF 权重上传提交为 10 月 16 日 22:55 北京时间；官方 GitHub 初始代码提交为 10 月 17 日 04:35；News 仅写 2026-10 | 家族归到 2026-10；精确首次公开日保留待核，不用仓库创建时间替代 |
| 27B 目标的草稿权重与代码支持 | HF 上传 2026-11-07 22:33 北京时间；GitHub 同日 23:57 发布支持，并链接已发布草稿权重 | 11 月 7 日同族更新，进入近 30 天表；不增加第二个家族叶子 |

`Qwen3-8B-DSpine-b16` 与 `Qwen3.8-27B-DSpine-b16` 中的 8B、27B 是**目标模型**标识。新卡明确为五层草稿模型、block size 16、8,192 token 草稿滑窗；不能据名称说草稿本身有 27B 参数。目标服务示例的 131,072 context 也不等于草稿能看完整 131K 窗口。

## 方法：为什么并行草稿容易断在前缀

**一句话**　便宜地同时预测很多位置，还需要让这些预测形成一致的前缀。

![DSpine 的并行草稿、逐层前驱注入与目标核验](src/assets/handdrawn.png)

普通并行草稿在同一次前向中预测多个位置。每个位置单看都可能合理，组合起来却未必相容；目标模型按前缀接受，前面一个错误会使后续便宜生成的候选失去价值。DSpine 的干预实验发现：浅层的前几个位置已经有可读出的预测信息，而更早得到准确前驱信息，对后继更有帮助。

![DSpine 官方整体机制图](src/assets/official-overview.png)

每一层先更新所有位置，再把当前位置预测的特征写入相邻后继。门控同时看前驱与接收者，控制残差写入的强度。消息使用这一层更新前的共同快照，因此层内并行；影响到下一层再继续向后传播。它没有把草稿计算改成逐 token 的自回归循环。

论文还把所有草稿层改为 block-causal attention。每个位置只看目标上下文和块内不晚于自己的位置，避免训练时注入正确 token 后，信息反向泄漏到更早位置。统一传递空间由目标 LM head 的输出嵌入构造：预测特征和已经确定的 token 都能进入同一条门控通路。

![官方候选转移缓存示意](src/assets/transition-cache.png)

最后一层先得到每个位置的 top-K 候选，再用已选前驱 token 重算最后一次写入，修正后继选择。直接算会形成顺序依赖；transition cache 提前并行计算相邻候选对的分数。**候选分数计算并行，不代表选择过程不存在前驱依赖**。论文采用 K=16；目标模型仍负责最终无损核验。

## 训练与实现：论文能支持什么

**一句话**　只训练草稿，既让候选接近目标分布，也让浅层形成能传递的预测特征。

论文冻结目标模型、共享输入 embedding 与 LM head。草稿的普通输出和最后一次条件修正输出都接受蒸馏监督：token 交叉熵与概率 L1 距离混合，混合系数 0.1。逐层额外对齐正确 token 在紧凑输出嵌入空间的方向，使用 cosine 损失。作者的消融中，逐层全词表 CE 反而差于不加监督，说明“增加中间监督”不是无条件有效。

| 论文 Qwen3-8B 配置 | 记录 |
|---|---|
| 草稿结构 | 5 层、hidden size 4096；融合目标第 1/9/17/25/33 层特征 |
| 消息与候选 | transfer dimension 1024、message dimension 512、K=16；注入新增约 33M 参数，约草稿骨干的 3% |
| 数据 | ShareGPT；由目标重新生成回答，关闭 thinking |
| 预算 | 6 epochs、3,655 步；全局 batch 112，最大序列 3,072；每序列 512 anchors |
| 优化 | AdamW，无 weight decay；峰值学习率 6e-4、4% warm-up（146 步），cosine 降到零；梯度裁剪 1.0 |
| curriculum | 前三层按块替换正确前驱；前 1/6 训练概率 0.5，到 1/3 时线性降为零 |
| 层级监督 | 权重随 backbone CE 自适应，前 146 步逐步提高；位置衰减系数 7 |

这些是论文 8B 实验的设置，不能直接填到 27B 检查点的训练参数栏。官方代码包含融合投影、门控/残差 kernel 与 CUDA graph；SPS 文档要求针对 GPU、并发和任务调核验预算，不能用一个接受长度数字预测任意设备的速度。

## 结果一：论文与 8B 发布卡分别看

**一句话**　同一模型名下的数据、草稿和推理协议变了，数值也会变。

论文 v2 的七任务均值：Qwen3-8B 的 DFlash、DFlash2、DSpine 分别为 **3.77 / 4.39 / 4.82**（T=0），以及 **3.39 / 3.90 / 4.42**（T=1）。对 DFlash 的 27.8% 是接受长度的相对增幅；论文另报服务吞吐平均高 23.3%，两者不是同一个指标。对更强的 DFlash2，8B 服务吞吐平均高 11.1%。

| 8B 论文消融，T=0 | 完整 DSpine | 去最后条件修正 | 再去层内注入 |
|---|---:|---:|---:|
| MATH-500 | 5.49 | 5.11 | 4.93 |
| MBPP | 4.98 | 4.65 | 4.54 |
| MT-Bench | 4.11 | 3.82 | 3.67 |

论文服务实验在同提示、同顺序、BF16/FA3、TP=1、CUDA graph、T=0 下测整体任务 wall time，包含 prefill 与调度；每轮固定 15 个候选草稿，最多输出 2,048 token，并发 2–32。接受长度评测与服务吞吐评测又不是同一运行配置。

下面是**当前 8B 模型卡**的 Open-PerfectBlend 重训练结果，保留两种温度和完整七任务。它不覆盖上面的 ShareGPT 论文结果。

| 8B 原卡任务 | DFlash2 T=0 | DSpine T=0 | DFlash2 T=1 | DSpine T=1 |
|---|---:|---:|---:|---:|
| GSM8K | 10.06 | 10.55 | 9.07 | 9.83 |
| MATH-500 | 10.04 | 10.30 | 8.42 | 8.99 |
| HumanEval | 7.99 | 8.27 | 6.99 | 7.39 |
| MBPP | 7.33 | 7.66 | 6.43 | 6.97 |
| LiveCodeBench | 6.96 | 7.25 | 5.67 | 6.11 |
| MT-Bench | 5.40 | 5.63 | 4.90 | 5.09 |
| Arena-Hard | 5.06 | 5.13 | 4.25 | 4.49 |
| 平均 | 7.55 | 7.83 | 6.53 | 6.98 |

## 结果二：27B 原卡与 Agent 请求回放

**一句话**　观察的是相同目标模型的服务效率，不能把吞吐增幅写成任务成功率增幅。

27B 原卡运行 SGLang 0.5.22、BF16、FA3、并发 8。DSpine block=16，对照的官方 DFlash2 block=8；DSpine 还启用参考 DSpark 的动态核验与 ReplaySSM。这是当前系统组合的比较，不能把全部差额归因于相邻注入模块。

| 27B 通用任务接受长度，xhigh | DFlash2 T=0 | DSpine T=0 | DFlash2 T=1 | DSpine T=1 |
|---|---:|---:|---:|---:|
| GSM8K | 5.69 | 7.20 | 5.45 | 6.31 |
| MATH-500 | 5.49 | 6.49 | 5.27 | 5.66 |
| HumanEval | 4.87 | 5.71 | 4.34 | 4.71 |
| MBPP | 5.04 | 6.14 | 4.79 | 5.41 |
| MT-Bench | 4.11 | 4.48 | 3.89 | 4.03 |

11月9日当前27B原卡进一步明确，WorkBuddy Bench的Code/Web/Office使用CodeBuddy沙箱轨迹；这是评估来源说明补充，未新增模型或改变表中数值。[官方Bench仓库](https://github.com/Tencent/workbuddy-bench)。Agent 数据每个子集 20 段对话，按顺序回放记录好的 tool-decision prefixes，打开 prefix cache；采样 temperature=1、top_p=0.95、top_k=20，最多生成 32,768 token。通用任务的上限则是 4,096。回放吞吐是输出 token 总数除并发回放 wall time，**没有证明真实工具执行、浏览等待、任务成功率或用户体验同比改善**。

| Agent 接受长度 | DFlash2 low | DSpine low | DFlash2 xhigh | DSpine xhigh |
|---|---:|---:|---:|---:|
| WorkBuddy Code | 4.19 | 5.08 | 4.06 | 4.92 |
| WorkBuddy Web | 3.95 | 4.91 | 3.95 | 5.01 |
| WorkBuddy Office | 4.24 | 5.63 | 4.20 | 5.49 |
| SWE-bench Pro | 4.19 | 4.99 | 4.00 | 4.77 |
| τ²-bench | 4.70 | 5.53 | 4.29 | 4.95 |

| 回放吞吐 tokens/s | AR low | DFlash2 low | DSpine low | AR xhigh | DFlash2 xhigh | DSpine xhigh |
|---|---:|---:|---:|---:|---:|---:|
| WorkBuddy Code | 253.35 | 590.27 | 686.23 | 193.00 | 550.40 | 613.55 |
| WorkBuddy Web | 247.40 | 639.74 | 773.19 | 252.26 | 734.04 | 840.14 |
| WorkBuddy Office | 210.03 | 664.77 | 805.53 | 215.05 | 662.34 | 763.83 |
| SWE-bench Pro | 241.86 | 657.71 | 713.41 | 248.17 | 711.60 | 791.30 |
| τ²-bench | 301.39 | 891.37 | 964.30 | 340.39 | 871.98 | 978.39 |

例如 Office low 的 805.53 / 210.03 约为 **3.84× AR**，对 DFlash2 则约为 **1.21×**。它不是“比 DFlash2 快 3.84 倍”，也不是 3.84 倍任务完成率。原卡没有完整硬件与误差条，跨设备外推和统计稳定性仍待验证。

## 部署边界与研究启发

**一句话**　固定目标、草稿、核验器和负载，再看接受长度是否真正转成服务收益。

官方 CUDA 示例使用 Python 3.11+ 与 SGLang 0.5.22；27B 为单 GPU、最多 8 请求、BF16、FA3、`DSPINE`、16 草稿槽、ReplaySSM、SSM float32 和 extra_buffer radix cache。目标 context 配成 131072，静态显存比例 0.80；这些是配置，不是已证明的硬件最低要求。使用代码前应审核自定义执行路径，本次没有安装或运行它。

同一仓库还有 MLX / SGLang-MLX 支持，不能把 CUDA 27B 吞吐表迁移成 Apple Silicon 的成绩。SPS tuning 根据预填充长度、并发和核验预算建表；默认 verify16 只是起点。

> [!insight] 对 Agent Training 的启发
> 更长的前缀接受可以降低同一个策略的推理成本，适合在固定 Agent policy 上单独评价基础设施收益。训练实验应把任务成功率、输出一致性、工具轨迹、每请求时延、吞吐和显存同时记录，并分开控制 prefix caching、采样、block size、动态核验与 ReplaySSM。不能拿加速机制的表替代 Agent 能力提升证据。

## 来源与待补事项

**一句话**　论文、代码和检查点版本都能追溯，首次公开日与完整性能复现仍留边界。

- [HF Model Card · 27B 目标草稿](https://huggingface.co/tencent/Qwen3.8-27B-DSpine-b16) · [HF Model Card · 8B 目标草稿](https://huggingface.co/tencent/Qwen3-8B-DSpine-b16)
- [Tech Report · arXiv v2 HTML](https://arxiv.org/html/2609.36173v2) · [Tech Report · PDF，仅链接](https://arxiv.org/pdf/2609.36173)
- [Project Page](https://dspine-project.github.io) · [官方 GitHub，27B 支持提交](https://github.com/Tencent/DSpine/commit/6450af726375cb3c6bac4de95d98ebc8df99fbd4)
- [27B HF 权重上传提交](https://huggingface.co/tencent/Qwen3.8-27B-DSpine-b16/commit/30de2dad4de18ddf9c66d6a5a3a39b59ea6444fb) · [8B HF 历史](https://huggingface.co/tencent/Qwen3-8B-DSpine-b16/commits/main)
- [本地原始材料清单](src/retrieval_manifest.json) · [27B 原卡](src/hf_model_card.md) · [8B 原卡](src/qwen3_8b_model_card.md)

待补：8B 精确首次公开日、27B 草稿训练配方与完整测试硬件、重复实验与真实闭环 Agent 任务结果。另见 [[Topics/13_base_model/Alibaba_Qwen/2608_Qwen3_8/Qwen3.8-Family|Qwen3.8 家族]]；这里的腾讯草稿适配不改变 Qwen 正代归属。

> 📊 相关可视化 [[dspine_poster_zh.html|DSpine 中文 Poster]]

> 📊 相关可视化: [[dspine_poster_zh.html|中文 Poster]]


## 12/23官方资料修订

当前README主标题从DSpine2改回DSpine、去掉dspine2 tag；仓库ID仍DSpine2-b8，本轮不能由标题编辑推断撤回权重或再发正代。既有性能和12/18工件事件保留。

[本轮原卡](src/updates/2026-12-23/model-card.md) · [官方模型页](https://huggingface.co/tencent/Qwen4-35B-A3B-DSpine2-b8)。旧材料保留作历史，不将lastModified当新首发。


## 2026-12-26 当前官方新增目标工件

DSpine2新增DeepSeek-V4.1-Flash-1214专用B8草稿工件，并入原DSpine支线。SpecDiag匹配B5时Weighted3.88对DSpark3.44；B8 Weighted4.42、Balanced4.13，末槽82.3%是条件接受而非整段存活概率；不是4.42倍加速。实际首发日未核，不采用建仓日期。

| Drafter | `B` | Code & SWE | Agent & Struct. | Math & STEM | RAG & Chat | Multimodal VL | Balanced | Weighted |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Official DSpark | 5 | 3.64 | 3.51 | 3.05 | 3.22 | 3.49 | 3.33 | 3.44 |
| DSpine2 | 5 | 3.85 | 3.89 | 3.41 | 3.69 | 3.71 | 3.69 | 3.88 |
| **DSpine2** | **8** | **4.37** | **4.42** | **3.72** | **4.13** | **4.15** | **4.13** | **4.42** |

| Property | Value |
| --- | --- |
| Target Model | `DeepSeek-V4.1-Flash-1214` |
| Architecture | `DeepseekV4DSpine2DraftModel` (3 MoE layers) |
| Draft Block Size | `B = 8` draft tokens (`--speculative-num-draft-tokens 9` in SGLang) |
| Shared Weights | Target token embeddings and LM head |

原卡配置T=0.6/top_p0.95/top_k20，SGLang B=8对应speculative-num-draft-tokens9；target的128K设置不等于整个模型只支持128K。In-place sparse MLA、Token Spine与Fused Readout三项机制按原卡保存。仅报告聚合性能，不执行模型或下载PDF报告/权重。


### 同日复核：Qwen4目标卡替换了旧版评测口径

当前卡重写为Dual-Path Memory / Token Spine / Fused Readout，checkpoint为5层草稿，B=7 proposals，对应SGLang num-draft-tokens=8（含anchor）。新卡的3000条long-horizon SpecDiag表为4.24 greedy /4.14 sampling；八基准Macro8为4.25 /4.04。它们不能与早期卡4.02整体均值直接相减视为同集增益。Highlights另称4.74跨八基准及最高3.15倍端到端加速；缺少能将4.74与表中Macro8一一对齐的权重和设置，分别保留，不替其消解。

新命令引用tencent/Qwen4-35B-A3B-DSpine2，而本次读取仓库后缀为-b8；示例context-length=8192，不能拿示例直接复现实验的长上下文结论。完整训练预算、硬件/并发/长度分布与质量保证仍需冻结后验证。未执行示例或下载权重。

#### Long-Context & Agentic Acceptance · 当前卡原表

 (`SpecDiag`)

![当前SpecDiag官方图](src/20261226/qwen_assets/specdiag.png)

Mean accepted length across 3,000 long-horizon trajectories in SGLang:

| Model | Code & SWE | Agent & Struct. | Math & STEM | RAG & Chat | Overall (Greedy) | Overall (Sampling) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: |
| Native MTP-617 | 2.76 | 2.74 | 2.55 | 2.54 | 2.67 | 2.60 |
| DFlash2-B | 3.65 | 3.38 | 3.17 | 2.84 | 3.05 | 2.93 |
| DFlash2-C (`B = 15`) | 3.91 | 3.55 | 3.29 | 2.89 | 3.15 | 3.02 |
| DMTP | 4.16 | 4.07 | 3.45 | 3.32 | 3.83 | 3.67 |
| **DSpine2** | **4.56** | **4.43** | **3.84** | **3.60** | **4.24** | **4.14** |


#### Benchmark Acceptance Length · 当前卡原表



Mean accepted length across eight benchmarks (`B = 7` draft tokens). All drafters are trained on the same on-policy data with the same training budget:

| Model | GSM8K | MATH-500 | MBPP | HumanEval | MT-Bench | LongSpec | CodeSpan | LongSWE | Macro-8 (`T = 0 / 1`) |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| DSpark | 3.97 | 4.35 | 3.63 | 3.84 | 2.26 | 2.66 | 2.84 | 3.28 | 3.35 / 3.15 |
| DFlash2 | 4.16 | 4.46 | 3.74 | 4.02 | 2.34 | 2.84 | 3.10 | 3.46 | 3.51 / 3.25 |
| DFly2 | 4.54 | 4.78 | 4.10 | 4.42 | 2.55 | 3.47 | 4.11 | 4.16 | 4.02 / 3.82 |
| **DSpine2** | **4.83** | **5.00** | **4.33** | **4.68** | **2.73** | **3.70** | **4.34** | **4.39** | **4.25 / 4.04** |



![Qwen4与其他骨干接受长度和服务加速](src/20261226/qwen_assets/speedup_overview.png)

**官方图文差异**：Highlights写最高3.15×，当前公开服务图的Qwen4、L=32K、并发1端点标3.12×，并发32为2.80×。该图并不证明3.15×的具体条件；保留差异待核，不替其补推测。图左4.25是Controlled Greedy Macro8 MAL，图右为TPOT加速，不能互换。
