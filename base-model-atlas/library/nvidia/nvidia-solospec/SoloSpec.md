---
title: "SoloSpec — 共享主干的投机解码：Qwen、DiffusionGemma 与 Lightning"
type: model-note
tags: [model, speculative-decoding, lora, nvidia]
created: 2026-12-12
updated: 2026-12-13
status: read
---

# SoloSpec：一个目标、两种前向，三条适配器路线

> [!tldr] 核心判断
> SoloSpec 把冻结目标模型临时变成双向草稿模型，再关闭 LoRA、用原目标因果验证候选。三条目标适配器共享方法，却有不同权重、树头、训练阶段和运行时。12/13 更新合并进既有 family：Qwen 的 rank-128 + LiteTree 已公开；DiffusionGemma、Nemotron Lightning 首次 HF 公开。它们都是加速专项支线，不另造通用基模正代。

> [!warning] 资料与实测边界
> 本文亲读官方三份模型卡、训练/使用/固定版本运行指南、manifest/config、原始 CSV 与项目 HTML。官方报告现已提供 PDF 链接；按现行约定未抓 PDF，不能称全文精读。以下成绩、张量一致性和运行日志均为官方披露，本轮未下载权重、执行厂商代码或付费推理。训练来源仍有未说明部分，有限回归检查不能证明全部输入上的一致性。

![三条目标分支与验证边界](src/assets/solospec-family-20261213.png)

## 发布沿革：实际开放事件与 family 日期分开

|事件|北京时间|证据与处理|
|---|---|---|
|Qwen 早期 rank-512 仓库开放|12/12 01:09:02|官方 HF publish，昨日已登记|
|Qwen 配对 rank-128 + LiteTree 权重发布|12/12 23:36:53|提交 `2e1c77c5e46b2553cb15bafde6ea8a33852eb879` 明确 release matched pair；不是拿 lastModified 当发布|
|DiffusionGemma 仓库开放|12/13 01:01:19|HF publish UTC 12/12 17:01:19.026|
|Lightning 仓库开放|12/13 01:05:18|HF publish UTC 12/12 17:05:18.705|

新卡写“December 12, 2026”，未给时区，保留其官方日历日；表中北京日只表示已证实的 HF 开放事件。12/4 是未公开草稿引用，不足以认证全局首次公告，family 继续保守记 2026-12。12/13 的文档固定版本与 stop handling 更新不再算模型发布。昨日原卡/图保留为历史快照；其中“rank128 未发布”“代码 member-only”“论文 forthcoming”已由本次新来源更正。

## 为什么能共用目标模型

独立 draft 模型通常增加权重、KV 和部署成本。SoloSpec 的草稿前向启用 LoRA，在已知前缀和候选块之间允许双向信息；验证前向关闭 LoRA，恢复目标的因果分布，检查接受前缀并在分歧处纠正。共享的是主干资产，草稿状态与验证状态仍须由运行时正确管理，不能因为参数共享就随意复用不兼容的 mask 或缓存。

LiteTree 负责选择较可能被接受的候选树，而非替目标判定正确性。链式草稿、从 logits 构造的无头树、学习式 LiteTree 是三种配置，不能混称。真正吞吐取决于草稿/验证成本、树宽和深度、接受长度、内存流量及调度；每轮接受更多 token 不必然有更低端到端延迟。

![官方双前向机制图](src/assets/official-solospec-two-pass.png)

## 三条公开权重的契约

|项目|Qwen3.8-27B|DiffusionGemma 26B-A4B|Nemotron 3.5 Lightning 30B-A3B|
|---|---|---|---|
|当前 LoRA|r128 / alpha256|r512 / alpha1024|r512 / alpha1024，step5K|
|适配器 FP32 参数 / tensors|92,274,688 / 128|367,656,960 / 230|292,651,008 / 140|
|配对学习头|8,279,929 / 17|论文 4.7M 头尚未公开|4,505,176 / 19，litetree-v2|
|合计额外参数|100,554,617|仅上述 adapter；不含未公开头|297,156,184|
|目标结构|64层：16 attention + 48 GDN|25.2B 总 / 3.8B active；30 attention 层|52层，约30B总 / 3B active，Mamba2+attention+MoE|
|关键区别|SVD 后继续训练，匹配头不可任意替换|验证因果 decoder，不是原生 block diffusion 采样分布|草稿40层与共享专家路由；验证全部52层及原生路由|

### Qwen：从早期 r512 到当前配对 r128

早期 r512/alpha1024 使用 FP8 目标、thinking-off、50K 在线训练；约 2.19M prompt 的历史配方仍有参考意义，但不能当作当前权重全部训练过程。当前从 r512 做 SVD 到 r128，再针对去量化 FP8 目标继续 120K 步，混合 thinking-on/off；112K—120K 每500步共17个检查点作加权 LoRA 因子合并。这是因子空间合并，不能未经说明等同于直接合并稠密权重。

新混合比例：Nemotron PostTraining v2 四域各5%（合20%）、Cascade2 标注非代码35%、代码35%、额外工具/Agent10%。最后10%的上游来源未解决；代码池13,712/1,010,074行的来源也未完整说明。池内存在某行不代表该行实际被采样，更不等于我们完成了训练集去重或污染审计。

训练使用目标在线生成：草稿块→验证→最长贪心匹配前缀与纠正；目标兼顾预期接受长度，以及接受位置和首个分歧位置的交叉熵。公开 BF16 PyTorch walkthrough 每步重建前缀状态，和优化服务实现不同；两步有限梯度与9 token 贪心 parity 是 smoke test。

LiteTree 训练时冻结主干 embedding 与 adapter，只优化 head。每节点20候选加“其他”共21类，把 verifier top-k20/top-p.95 分布投影到此空间，交叉熵按 verifier 到达节点概率加权。采集首先建立32节点树，保存 verifier top64 ID/logprob；训练105,089块、每块至多31行，batch128、AdamW、clip1、warmup500后cosine。epoch2起平均 epoch末权重；8,086块 replay 早停，最优 epoch5；独立保留集8,920/8,974块。单步小批量 walkthrough 不是完整原始训练的等价复现。

服务默认32块位置、每位置20候选、branch-k8；head 配置 depth31，d_embed/d_h5120、hid512、m_h32、r512。匹配 head 是对继续训练后的 adapter/NVFP4采集，不是任意 r128 LoRA 均可套用。自训 adapter 应重训头，指纹校验拒绝不匹配是必要约束。

固定版本：公开运行代码 `00587be20057173fef664dbca2a4c138f0c5285e`；NVFP4 目标 `482ca0f3832238542f8f5295dde86b5f22711d80`；adapter/head `2e1c77c5e46b2553cb15bafde6ea8a33852eb879`；BF16演示目标 `1d4bf0f2ff6012fd82039f2fa52739d0dd7c60c0`。卡上的 NVFP4 部署标签不能替代实际训练 dtype。

### DiffusionGemma：因果验证器的边界决定“lossless”范围

r512 在 BF16 DiffusionGemma decoder 训练，模型卡称657个因果 decoder tensor 与目标逐字节相同；这是官方验证结果，我们未下载权重复验。模块键从 `model.decoder.layers` 映射到 `model.language_model.layers`。30q、30k、25v、30o，共115个投影；5个全局 attention 没有独立 v_proj，不能用简单“30×4”猜参数。

训练30K步、LR3e−5，四域各5%+40%非代码+40%代码；代码来源同样有未决部分。目标仓库是 NVFP4，训练却是 BF16。原生 DiffusionGemma 的 block diffusion 采用另一采样分布；SoloSpec 保持的是所选因果 decoder 验证目标，不能宣传为对原生 DLM 采样无损。

BF16 PyTorch 链含 pending token +31个mask（ID4），top8加权embedding carry；草稿使用向后1024前缀与整个块，验证因果窗口1024含当前位置，EOS1/turn-end106停止，thinking-off。SGLang GB200 NVFP4 可用 chain 或32节点无头树（branch8/carry10），树来自草稿 logits，**不是论文学习式 LiteTree**。

官方 GB300 Fibonacci 96 token 贪心9轮与 AR 全一致，采样96 token/11轮在自身重复请求中一致；GB200短编码32 token/3轮也有有限 parity。反例同样重要：1088 token histogram prompt 的 AR 与块验证在第9输出发生 frequency(7132) / identical(15779) 分歧，chain/tree 第24输出不同；将已验证8 token移入prefill又恢复7132。冻结 AR 自己在改变prefill切分后也变化，提示数值/运行时敏感性，不能用短样例承诺任意长提示 parity，也不能直接据此否定抽象采样算法定理。

### Lightning：省草稿成本，同时保持完整 verifier

公开 r512 是 step5K。draft 跳过12层，以40/52层运行；15个 draft MoE 层在8输入行间共享 top6 experts。verifier 保留全部52层、23个 MoE 层的原生逐 token routing。官方报告6,243个 verifier tensor（6,197 BF16、46 FP32 router）与训练 base 对齐；把草稿共享路由错误套到 verifier 会改变目标。

配对 litetree-v2 head 为 safetensors，深度7、每位置20候选，实际8节点含 pending root；block_size32不代表实际有31草稿 token。训练针对去量化 NVFP4 的 BF16 目标，209,859条 thinking-off 贪心对话；代码91,788条中2,400条来源未解决，head 在记录的 verifier 决策上训练。PyTorch base 加载峰值64.15GB不含 adapter/head/训练activation，不能报成整套训练或服务显存。

测试运行是 vLLM `0.35.0rc1.dev376+g899943466` wheel 加 shared-worker `272c94a3`、tree `40bf9672`、shared-routing `f49c23c6` 的组合；PR71391/71888/71887并不等于 stock upstream 已支持。HF固定配对 README ref 为 `f9c7def3ab037179d21803b6bc9315cfd827008f`。新建 rank8 跑3步再继续1步只是训练 smoke test，不是发布权重训练配方复现。

GB200 Fibonacci28 token learned-tree贪心/采样均与 AR ID一致，24/28草稿被接受/4轮；chain贪心28/28、采样27/28。48 token station prompt（seed1246）某未追踪 worker 第3 token在1256/1065间变化，即使关闭prefix cache、maxseq1并预热仍出现；跟踪 worker和一组control重复48 token一致，另一预热control暂时不同后恢复。官方保留反例，因此不作通用 seeded reproducibility 保证。18 head forwards/17 proposals/17 learned accept callbacks与调度16轮来自不同计数层；另一次tree17轮30/119 vs chain23轮25/161不是全局吞吐基准。

## 成绩：发布服务、论文配置和端到端分开

Qwen 公开配对在71条 SPEEDBench Qual coding prompt，batch1、temp1、top-k20、top-p.95、上限1024、thinking-off、逐prompt递增seed。

|硬件/运行时|seed|API输出token|轮数|token/轮|decode TPS|端到端 TPS|
|---|---|---|---|---|---|---|
|RTX PRO6000 Blackwell MaxQ研究|1234|29,589|3,087|9.59|296.49|未报|
|RTX 同配置|4321|27,890|3,019|9.24|283.76|未报|
|GB200研究参考|1234|28,005|2,735|10.24|546.78|未报|
|GB200普通 SGLang AR|1234|27,133|—|—|168.29|155.65|
|GB200 patch GPU1|1234|28,005|2,735|10.24|541.88|403.55|
|GB200 patch GPU2|1234|28,005|2,735|10.24|540.00|402.51|

公开 patch decode 为3.22×/3.21×，端到端约2.59×。RTX合并290.17 TPS、9.41 API token/轮。服务接受29,795/3,087=9.652与API29,589/3,087=9.59不同，EOS/输出上限可截断，必须注明分母。patch与研究参考71条文本一致、2,735棵树全部用head；但 AR与SoloSpec同seed的71条文本全部不同。保持目标分布不要求消耗相同随机数，不能把此差异写成质量回退或逐字一致。256 token请求跨两次启动及夹入其他请求检查一致；更早32 token样例重启后变化，有限seed检查不能外推所有运行条件。

论文 Qwen 几何decode加速为RTX3.07×/GB3002.45×/DGXSpark3.32×，NVFP4、batch1、temp1、decode-only，硬件与工作负载混合不同，不能和上表GB200单独coding协议直接排名。

![Qwen官方研究速度图](src/assets/qwen-20261213-speedup_rtx.png)
![Qwen官方接受长度图](src/assets/qwen-20261213-accepted_length_rtx.png)

DiffusionGemma 论文 GB300 2.52×（Qual16K/32K/128K几何平均），对应 r512 +未公开的4.7M学习头；DGXSpark1.86×；scorer额外收益8.6%/2.3%。RTX论文用r128且thinking mixture不同，不能归给当前r512。原生DLM的GB3002.76×采用不同采样分布，缺质量对齐条件时不作同口径优胜结论。

Lightning 论文1.31×RTX、1.88×GB300，batch1/temp1/Qual16K/32K/128K，128K两卡平均接受4.6。研究用step70K、RTX另用r256，不是当前step5K r512的已证实速度。

![DiffusionGemma论文速度](src/assets/diffusiongemma-paper-speedup.png)
![DiffusionGemma论文接受长度](src/assets/diffusiongemma-paper-accepted-length.png)
![Lightning论文速度](src/assets/lightning-paper-speedup.png)
![Lightning论文接受长度](src/assets/lightning-paper-accepted-length.png)

### 官方 CSV 全量行（未重新测量）

#### DiffusionGemma

| paper_table | hardware | method | workload | decode_speedup_over_ar | accepted_tokens_per_verified_block | tokens_per_native_denoising_pass |
| --- | --- | --- | --- | --- | --- | --- |
| 4 | RTX PRO 6000 | Native diffusion (lossy) | Qual | 2.05 |  | 12.9 |
| 4 | RTX PRO 6000 | Native diffusion (lossy) | 16K | 1.79 |  | 9.1 |
| 4 | RTX PRO 6000 | Native diffusion (lossy) | 32K | 1.28 |  | 6.5 |
| 4 | RTX PRO 6000 | Native diffusion (lossy) | 128K | 1.14 |  | 7.9 |
| 4 | RTX PRO 6000 | Native diffusion (lossy) | Geometric mean | 1.52 |  |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | Qual | 1.63 | 5.9 |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | 16K | 2.13 | 7.8 |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | 32K | 1.59 | 5.8 |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | 128K | 1.94 | 6.9 |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | Geometric mean | 1.81 |  |  |
| 5 | GB300 | Native diffusion (lossy) | Qual | 3.88 |  | 12.9 |
| 5 | GB300 | Native diffusion (lossy) | 16K | 3.32 |  | 8.6 |
| 5 | GB300 | Native diffusion (lossy) | 32K | 2.42 |  | 6.6 |
| 5 | GB300 | Native diffusion (lossy) | 128K | 1.86 |  | 5.1 |
| 5 | GB300 | Native diffusion (lossy) | Geometric mean | 2.76 |  |  |
| 5 | GB300 | SoloSpec two-pass | Qual | 2.19 | 6.9 |  |
| 5 | GB300 | SoloSpec two-pass | 16K | 2.76 | 8.4 |  |
| 5 | GB300 | SoloSpec two-pass | 32K | 2.21 | 6.8 |  |
| 5 | GB300 | SoloSpec two-pass | 128K | 3.03 | 9.4 |  |
| 5 | GB300 | SoloSpec two-pass | Geometric mean | 2.52 |  |  |
| 6 | DGX Spark | Native diffusion (lossy) | Coding | 2.79 |  | 18.8 |
| 6 | DGX Spark | Native diffusion (lossy) | 16K | 1.75 |  | 11.6 |
| 6 | DGX Spark | Native diffusion (lossy) | 32K | 1.21 |  | 6.4 |
| 6 | DGX Spark | Native diffusion (lossy) | 128K | 1.28 |  | 5.7 |
| 6 | DGX Spark | Native diffusion (lossy) | Geometric mean | 1.39 |  |  |
| 6 | DGX Spark | SoloSpec two-pass | Coding | 2.25 | 8.7 |  |
| 6 | DGX Spark | SoloSpec two-pass | 16K | 1.92 | 7.0 |  |
| 6 | DGX Spark | SoloSpec two-pass | 32K | 1.58 | 5.5 |  |
| 6 | DGX Spark | SoloSpec two-pass | 128K | 2.13 | 6.3 |  |
| 6 | DGX Spark | SoloSpec two-pass | Geometric mean | 1.86 |  |  |

#### Lightning

| paper_table | hardware | method | workload | decode_speedup_over_ar | accepted_tokens_per_verified_block | tokens_per_native_denoising_pass |
| --- | --- | --- | --- | --- | --- | --- |
| 4 | RTX PRO 6000 | DSpark | Qual | 1.1 | 2.9 |  |
| 4 | RTX PRO 6000 | DSpark | 16K | 0.92 | 2.4 |  |
| 4 | RTX PRO 6000 | DSpark | 32K | 0.96 | 2.5 |  |
| 4 | RTX PRO 6000 | DSpark | 128K | 1.23 | 3.3 |  |
| 4 | RTX PRO 6000 | DSpark | Geometric mean | 1.05 |  |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | Qual | 1.28 | 4.2 |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | 16K | 1.34 | 4.4 |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | 32K | 1.27 | 4.3 |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | 128K | 1.35 | 4.6 |  |
| 4 | RTX PRO 6000 | SoloSpec two-pass | Geometric mean | 1.31 |  |  |
| 5 | GB300 | DSpark | Qual | 1.42 | 2.9 |  |
| 5 | GB300 | DSpark | 16K | 1.13 | 2.4 |  |
| 5 | GB300 | DSpark | 32K | 1.23 | 2.6 |  |
| 5 | GB300 | DSpark | 128K | 1.43 | 3.0 |  |
| 5 | GB300 | DSpark | Geometric mean | 1.3 |  |  |
| 5 | GB300 | SoloSpec two-pass | Qual | 1.86 | 4.2 |  |
| 5 | GB300 | SoloSpec two-pass | 16K | 2.03 | 4.9 |  |
| 5 | GB300 | SoloSpec two-pass | 32K | 1.81 | 4.4 |  |
| 5 | GB300 | SoloSpec two-pass | 128K | 1.84 | 4.6 |  |
| 5 | GB300 | SoloSpec two-pass | Geometric mean | 1.88 |  |  |
| 6 | DGX Spark | DSpark | Coding | 1.51 | 4.3 |  |
| 6 | DGX Spark | DSpark | 16K | 1.02 | 2.1 |  |
| 6 | DGX Spark | DSpark | 32K | 1.06 | 2.6 |  |
| 6 | DGX Spark | DSpark | 128K | 1.32 | 3.1 |  |
| 6 | DGX Spark | DSpark | Geometric mean | 1.13 |  |  |
| 6 | DGX Spark | SoloSpec two-pass | Coding | 1.63 | 5.5 |  |
| 6 | DGX Spark | SoloSpec two-pass | 16K | 1.26 | 4.0 |  |
| 6 | DGX Spark | SoloSpec two-pass | 32K | 1.41 | 4.5 |  |
| 6 | DGX Spark | SoloSpec two-pass | 128K | 1.47 | 4.6 |  |
| 6 | DGX Spark | SoloSpec two-pass | Geometric mean | 1.38 |  |  |

## 许可、复现缺口与研究启发

Qwen adapter 采用 NVIDIA Open Model Agreement；DiffusionGemma adapter 为 Apache2，目标另受 Gemma/NVIDIA 条款；Lightning 为 OpenMDW1.1。代码 NVIDIA 原创部分 MIT，上游第三方许可须保留。家族同名不代表许可可互换。

> [!insight] 对 Agent Training 的启发
> 草稿的训练目标直接对齐“能被目标接受的连续进度”，比只模仿静态下一词更接近系统效益；树头按到达概率加权，避免低概率分支占据预算。可设计同目标、同硬件、同任务与相同调度预算的研究，分别测接受长度、decode、端到端和正确率，再消融数据混合、rank、树宽与路由。工具任务还须把首错位置与执行状态纳入验证，不能把 token parity 替代最终任务成功率。

**仍缺的证据：** 全局首次公告的精确时间；报告PDF全文审计；Qwen额外10%工具数据及代码池、Lightning2,400行来源；DiffusionGemma论文配对学习头；thinking-on GPQA/LCB与图像输入的当前adapter收益；跨硬件数值一致性与完整独立吞吐复现。目标模型支持的长上下文/图像/视频能力，不自动成为适配器已测能力。独立完整训练 recipe和逐行来源未审计，资料不足保持显著标注。

## 原始资料与相关笔记

- [Qwen 模型卡](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec)；[实际配对权重提交](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec/commit/2e1c77c5e46b2553cb15bafde6ea8a33852eb879)
- [DiffusionGemma 模型卡](https://huggingface.co/nvidia/diffusiongemma-26B-A4B-it-NVFP4-SoloSpec)；[Lightning 模型卡](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-SoloSpec)
- [官方项目与报告链接](https://nvlabs.github.io/SoloSpec/)；[固定版本源码与指南](https://github.com/NVlabs/SoloSpec/tree/00587be20057173fef664dbca2a4c138f0c5285e)
- 当前卡、训练指南、使用说明、config/manifest与CSV保存在同级src/20261213-*；历史src/model-card.md与旧机制图仅代表12/12早期状态。所有官方实验图保存在src/assets；手绘解释图由内置ImageGen生成，不作为测量证据。
- 相关目标：[[Topics/13_base_model/Alibaba_Qwen/2608_Qwen3_8/Qwen3.8-Family]]；相近专项 [[Topics/13_base_model/Cohere_Command/Variants/2612_North_Mini_Code_DSpark/North-Mini-Code-DSpark]]。

> 📊 相关可视化: [[solospec_poster_zh.html|SoloSpec 中文 Poster]]
