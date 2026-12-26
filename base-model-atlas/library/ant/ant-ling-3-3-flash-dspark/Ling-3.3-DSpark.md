---
title: "Ling-3.3-DSpark — 并行草稿与接受长度的边界"
type: model-note
tags: [model, ling, agent-training]
created: 2026-12-26
updated: 2026-12-26
html_tabs: true
---


> [!tldr] 核心判断
> DSpark是为Ling3.3专门训练的3层MoE草稿器，非新的通用LLM正代。最多并行提出5token，目标模型验证后才输出。官方给15项Token Micro接受长度，但接受长度包含bonus token，不能把AL直接当速度倍数或token接受概率。

## 日期与收录边界

官方card和BF16权重仓已可见；官方组织activity仅找到UTC2026-12-25T15:34:02.277Z的update，非publish。首次公开日仍待核，不采用12/24建仓或12/25修改日期；本记录暂用2026-12月级日期。它独立训练且有专用结构，收录专项支线，与目标Ling3.3的560B/25B分开。资料不足不等于模型未发布，也不编造首发小时。

## 从目标隐藏状态到草稿再到验证

![协同机制](src/assets/handdrawn-ling33.png)

输入为目标最后三个CSA层的隐藏状态，三层MoE Transformer各用SWA访问最多2048个此前token。每token选128路由专家中的4个。排除共享token embeddings和LM head后，官方报约6.43B总参数、0.58B激活。这个分母与目标总参数不是同口径，不能直接把两者相加或比较参数效率。

low-rank Markov head描述同一block中token依赖；confidence head估计逐token接受概率，用于adaptive verification。并行提出候选不等于五个位置完全独立，也不等于草稿未经验证就进入用户答案。草稿质量、验证计算、batch/缓存行为和硬件共同决定端到端收益；公开卡没有足够训练目标、loss与验证算法细节，不能补写未披露公式或声称已证明特定实现无偏。

## 训练精度、上下文与配置陷阱

训练混合text-only/VL数据，FP8 mixed precision，512K token序列；发布BF16，可再量化FP8用于推理。训练精度与发布精度分别记录。目标1M容量不等于草稿已在1M序列训练，AL的长上下文任务也不能证明任意长度上的质量保持。

仓中config包含目标72层BailingMoeV3VL等骨架信息，而README描述3层草稿器。部署由专用DSpark运行时解释，不能因配置有72层就把草稿器写成72层或套用普通通用模型加载。目标与草稿必须对应版本、tokenizer/共享张量及专用parser，本轮未执行remote code或加载权重。

## 完整接受长度：15项，不是加速率

统一5个speculative tokens、temperature1.0/top_p0.95/top_k20。AL定义为每验证轮平均生成token数，包含bonus token，按benchmark全部请求Token Micro聚合，不是每请求平均后再平均。最大可出现额外bonus，因此不能简单AL/5当接受率。只有相同调度与硬件下的真实wall-clock/吞吐测试才能回答加速多少。

| Group | Benchmark | Acceptance Length (5 draft tokens) |
| :--- | :--- | ---: |
| NLP | GSM8K | 4.616 |
|  | MATH-500 | 4.624 |
|  | AIME 2025 | 4.332 |
|  | HumanEval | 4.671 |
|  | MBPP | 4.608 |
|  | LiveCodeBench | 4.129 |
|  | MT-Bench | 3.334 |
|  | Alpaca | 3.103 |
|  | Arena-Hard-v2 | 3.306 |
| VL | MMMU-Pro | 3.563 |
|  | MathVision | 3.704 |
|  | CharXiv | 4.289 |
| Long context | AA-LCR | 4.346 |
|  | HLE-NLP | 3.676 |
|  | HLE-VL | 3.469 |

HumanEval4.671、MATH5004.624、GSM8K4.616相对高；Alpaca3.103、Arena-Hard3.306和MT-Bench3.334较低，领域差异不能用单个均值遮蔽。HLE-NLP3.676和HLE-VL3.469分开，未给其精确上下文长度。没有不开草稿的延迟基线、接受率方差、验证开销及多并发吞吐，不声称“4倍加速”。

## 使用与复现边界

SGLang配置DSpark block4而请求5draft tokens；这两个参数名不应机械等同。vLLM示例num_speculative_tokens5，指定TRITON_MLA和triton MoE；与目标卡及实际后端版本一并冻结。使用推理需额外资源，本轮仅整理材料，无模型调用或Opus费用。

模型卡license标MIT，但独立许可证原文未取得；以完整许可文件为待补证据。技术报告、训练配方/数据量、AL样本数/CI、准确性保持和真实延迟均不足。官方目标模型训练内容PDF仅链接，无PDF下载。

> [!insight] 分开检验两个命题
> “草稿器更会猜”与“系统更快”分别需要接受长度与延迟/吞吐证据。先冻同目标、同采样、同Workspace与harness，再比较开关/草稿长度/并发；终端答案与工具行为也要回归核对。当前没有本轮实测，不把官方AL表作自身实验结果。

## 相关文档

[[Ling-3.3-Family|目标主干]] · [[ling33_dspark_poster_zh.html|中文Poster]]
