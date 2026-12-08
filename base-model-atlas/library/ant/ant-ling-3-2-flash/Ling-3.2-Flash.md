---
title: "Ling 3.2 Flash：开放权重后的多模态架构与长工作流证据"
type: model-note
release: 2026-11-05
year: 2026
url: "https://huggingface.co/inclusionAI/Ling-3.2-flash"
license: MIT
tags: [model-note, ant, multimodal, agent, hybrid-attention]
topic: "13_base_model"
html_tabs: true
status: read
created: 2026-11-05
updated: 2026-12-08
---
# Ling 3.2 Flash：从服务规格走向可读的开放模型卡

> [!tldr]
> 11/05 是 Ling 3.2 家族首发；Flash 的官方 HF publish 为 UTC 12/07 16:52:49.401，即北京 **12/08 00:52:49.401**，本次作为同 family 开放权重阶段。560B 总参、25B 激活、图像/视频输入现在有层级配置支撑，但公开能力分数仍是官方评测，不能把同参数规模、长上下文和任务成功率视为同一结论。

![手绘架构与阶段示意，日期按北京时间](src/assets/method_20261208.png)

## 本次补齐了什么

原 11 月笔记只能依据官网服务页，曾标注“HF 未见权重、3.2 层级待披露”。这些是当时的资料状态，已由当前原卡/config/发布活动补齐；原网页材料仍保留。Flash 与 Air 共用家族目录，Air 11/23 开放阶段不被覆盖；Flash 与 Air 不是同一尺寸的镜像。

|维度|Flash 当前原卡与配置|Air 同族资料|
|---|---|---|
|标称总参 / 激活|560B / 25B|124B / 5.5B|
|输入|文本、图像、视频|文本、图像、视频|
|服务/示例上下文|1M，启动例通过 YaRN 设置|当前服务页同样宣传 1M|
|Flash 原始 config|text_config.max_position_embeddings=262144|Air 历史归档配置与当前服务规格分开，见 Air 笔记|
|开放权重阶段|北京 2026-12-08|北京 2026-11-23|
|本轮执行|仅下载卡、配置、官方图，无权重或运行|同样不安装推理环境|

HF 参数计数为 572,572,234,288，与原卡 560B 标称不完全相等；当前没有足够拆分证据将差值归因给视觉、MTP 或其他部件，因此两者并列而不自行配平。卡片明确 MTP 权重包含在 checkpoint，但推理默认关闭。

## 混合注意力如何组织

![官方架构原图](src/assets/1796638586511-cbbd0dd5-b444-40ab-b631-e88827f17471.png)

72 层语言网络由 63 KDA 与 9 Gated MLA 组成，即每组 7 个 KDA、1 个 Gated MLA，共 9 组。前 4 层用 dense FFN；其余 MoE 为 512 routed experts、1 shared expert、每 token 选择 8 个。hidden size 4096，64 attention heads，MoE intermediate 1280，dense intermediate 10240，词表 157184。

config 的视觉部分为 27 层、hidden 1152、16 heads、patch16、temporal patch2、spatial merge2；文本的 mrope_section 为[8,12,12]。官方图标示视觉经 ViT/MLP 接入语言网络、VideoRoPE 与门控 MLA、next-token + MTP 目标。这些是当前模型自身的原图/配置证据，已无需从 3.1 推测；但它们不披露训练数据来源、视频采样 curriculum 或后训练 reward。

线性注意力与低激活 MoE 的作用可以理解为降低长输入持续处理的状态/计算成本；是否在某硬件和输入形态下真正更省，仍需同条件测 prefill、decode、视觉编码和任务成功率。25B 激活不等于只需装载 25B 权重。

## 官方结果：哪些改进大，哪些比较仍需约束

|指标|3.2 Flash|3.1 Flash-1019|当前可支持的判断|
|---|---:|---:|---|
|DeepSWE|72.1%|59.7%|同官方比较中增加 12.4 个百分点|
|Terminal-Bench-Science 0.1|19.1%|4.3%|相对超过四倍，但绝大多数任务仍未通过|
|AA Intelligence Index v5.0.2|33|30|使用此版本，不能混接旧版指数|
|GDP.pdf 全要求通过|24.8%|12.6%|增加 12.2 个百分点；不能写成所有条款独立正确率|
|OmniDocBench 1.5|92.1|卡片未列此处对照|官方称七模型比较中最高，非无限模型集合排名|
|AA-Briefcase v1.1 Elo|1534|本段未提供|卡片比较 GLM-5.3-Flash max effort 为 1448；不是百分比|

![官方语言/Agent benchmark 原图](src/assets/1796640519352-111b8cb2-b345-4754-aa49-aa9bf83d0d66.png)

![官方视觉语言 benchmark 原图](src/assets/1796640534662-7257673f-f631-4e64-95ff-89ddcb881d65.png)

这些结果将关注点从静态视觉 QA 扩展到代码仓修改、科学终端与真实文档产物。但评测 harness、token/时间预算、工具集合、试次数和误差条没有在当前短模型卡中完整给出，不能由两张图证明所有基线均为同条件本轮实测。也不把 GDP.pdf 当作已经下载的报告或本轮测试数据。

## 部署说明与上下文边界

SGLang 原卡给出专用 image 与 cookbook；1M 示例需要覆盖 max_position_embeddings、YaRN factor4、original262144 和 VideoRoPE。推荐示例提及 8×141GB H20-3e/H200 或 4-GPU Blackwell B300/GB300，80GB 卡使用 TP8；具体可用组合仍以当前官方 cookbook 为准，不把样例改写成任何批量/视觉负载下的容量保证。

vLLM 示例从上游 vllm-project/vllm 构建，并指定 ling3 的 tool/reasoning parser；Air 当前卡也从旧 fork 切换到上游链接。默认 thinking 开启，可按请求 enable_thinking=false；推荐 temperature1、top_p0.95、top_k20。记录这些条件是为了可追溯，并没有拉镜像、安装软件或执行 trust_remote_code。

## 资料深度与后续验证

> [!warning]
> 当前已补齐开放模型卡、config、三张官方原图、发布活动。完整训练报告、数据配比/许可、后训练算法与消融、严格同协议评测仍不足；原公众号正文验证门槛也未由这次 HF 开放自动解除。资料深度因此仍不等同 GLM-5.3-Flash/Kimi-K3 的报告级审计。

> [!insight]
> 对 Agent Training 而言，DeepSWE、科学终端与文档全要求通过应是三个独立任务分布。固定工具/预算后分别检查视觉证据定位、失败恢复和最终产物；长上下文的收益必须扣除输入预算差别。仅有 MoE/注意力结构不能说明训练信号已经解决长任务信用分配。

## 一手资料与同族入口

- [官方 Flash 模型卡](https://huggingface.co/inclusionAI/Ling-3.2-flash)、[官方 config](https://huggingface.co/inclusionAI/Ling-3.2-flash/blob/main/config.json)。
- [官方组织 publish](https://huggingface.co/organizations/inclusionAI/activity/all)：UTC 与北京时间分开记录。
- [官方模型页](https://developer.ant-ling.com/en/docs/models/ling)、[发布目录](https://www.ant-ling.com/en)：服务规格与历史日期。
- [[Ling-3.2-Air|Air 同族研读]]：历史 128K config、256K 示例与当前 1M 服务页不能混成同一证据。
- [[Topics/13_base_model/Ant_Ling/260930_Ling_3_1/Ling-3.1-Family|Ling 3.1 家族]]：前代文本模型。

> 📊 相关可视化: [[ling32_poster_zh.html|Ling 3.2 Flash 中文 Poster]]
