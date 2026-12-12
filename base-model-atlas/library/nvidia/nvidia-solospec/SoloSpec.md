---
title: "SoloSpec：共享目标权重与KV的两遍式投机解码"
type: model-note
tags: [base-model, official-source, agent-training]
status: read
created: 2026-12-12
updated: 2026-12-12
release-date: "2026-12"
url: "https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec"
---

# SoloSpec：共享目标权重与KV的两遍式投机解码

> [!tldr]
> SoloSpec不再为投机解码复制一套完整小模型，而是在冻结Qwen3.8-27B上切换LoRA：双向draft先提一块，关闭LoRA后由原模型因果验证。公开rank512适配器与论文rank128+LiteTree研究配置不同，不能把研究吞吐当作发布权重实测。

## 日期与归属

官方HF publish UTC12/11 17:09:02.417换算北京时间2026-12-12 01:09:02。卡引用12/4论文草稿，但报告标forthcoming、GitHub标member access，尚无证据认证草稿当天公开。主family仅登记2026-12月级沿革，12/12单列权重公开阶段；不把草稿日期、仓创建或lastModified当首次公告。它是加速适配器支线，Qwen3.8仍是目标正代，不另造Qwen新代际。

![共享主干与两遍验证](src/assets/mechanisms_handdrawn.png)

## 方法：共享计算与验证分工

Qwen3.8-27B有64层，其中16attention、48GDN。draft在同一冻结目标权重上启用LoRA，用双向块预测候选；verify关闭LoRA，回到原目标的因果计算，接受合法前缀并产生下一token。KV与目标主干共享，避免重复托管整个draft网络。分布保持依赖正确acceptance规则和runtime实现，不能由结构图直接推出所有采样设置已证明一致。

![官方两遍式机制原图](src/assets/official-solospec-two-pass.png)

图示中的“sat on the rug”由验证器接受“sat on the”，并用“mat”替换“rug”，再进入下一轮。目标模型拥有最终验证权，草稿不是新的答案裁决者。

## 已发布训练配置

| 项目 | 发布卡 |
|---|---|
|adapter|rank512、alpha1024；369,098,752个FP32适配参数|
|位置|attention/GDN的output projections|
|训练主干|冻结FP8目标，thinking关闭|
|训练量|在线50Ksteps，约2.19M prompts|
|长度|prompt与continuation各最多4096|
|混合|math/code/chat/STEM各5%，Cascade2非代码40%，code-agent40%|
|监督|目标在线生成response，非直接使用原数据集response|
|隔离|卡称SPEEDBench从训练排除，未独立全量去重|

LoRA训练是在目标生成分布上学习可被接受的块，不是用更短文本替换完整目标SFT。公开服务指南涉及SGLang专门补丁，不能只凭普通LoRA挂载接口就宣布可用；本轮只归档文档，未执行补丁或启动服务。

## 两套结果必须分开

公开rank512在GB200、FP8 target、temp1、seed1234的12个编码prompt上，3709个token全部与目标基线一致，平均9.08tokens/verifier-call。这是有限回归检查，不是对所有prompt与随机分布的形式证明，也不是速度倍数。

![研究配置RTX decode speedup原图](src/assets/official-speedup_rtx.png)
![研究配置每次验证提交token数](src/assets/official-accepted_length_rtx.png)

| 研究硬件 | 几何平均decode加速 |
|---|---:|
|RTX PRO6000|3.07x|
|GB300|2.45x|
|DGX Spark|3.32x|

以上来自12/4草稿的rank128压缩继续训练+LiteTree head研究配置，NVFP4、batch1、temp1，**不含prefill**；此配置未随rank512权重发布。DGX Spark的工作负载混合也与其余硬件不同，不能直接横比硬件排名。tokens/verifier-call的提升不等于等比例wall-clock加速，因为draft、verify、调度和内存都有开销。

## 限制与研究启发

公开证据没有thinking开启、图像输入的接受长度或吞吐测量；长prompt的prefill成本可能吞掉decode收益。高并发batch、不同温度、不同量化与任务分布均需独立比较。目标模型升级后，适配器、tokenizer、KV布局与验收结果都必须重新认证。权重许可按卡的NVIDIA OpenModel Agreement，目标Qwen与运行时代码许可分别保留。

> [!insight]
> 应同时冻结目标checkpoint、量化、采样、prompt混合、batch和harness，报告完整端到端耗时、decode-only耗时、接受率、显存和分布一致性。只有这几项共同成立，才能说明共享权重真正节省部署成本。

## 来源与关联

- [官方模型卡](https://huggingface.co/nvidia/Qwen3.8-27B-SoloSpec)
- [项目主页](https://nvlabs.github.io/SoloSpec/)
- [SGLang执行指南](https://nvlabs.github.io/SoloSpec/serving/sglang_qwen38/)
- 原论文全文与完整训练代码尚未公开取得，不能冒称已精读论文或复现。
- [[Topics/13_base_model/Cohere_Command/Variants/2612_North_Mini_Code_DSpark/North-Mini-Code-DSpark]]；[[Topics/13_base_model/Alibaba_Qwen]]。

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SoloSpec/solospec_poster_zh.html|中文Poster]]
