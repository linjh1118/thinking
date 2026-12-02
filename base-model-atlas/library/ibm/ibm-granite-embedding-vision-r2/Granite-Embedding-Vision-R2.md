---
title: "Granite-Embedding-Vision-R2：机制、证据与研究判断"
type: model-note
html_tabs: true
tags: [base-model, model-note, embed]
created: 2026-12-01
updated: 2026-12-02
---

> [!important] 2026-12-02 当前资料修订
> 模型卡补充transformers≥5.4.0依赖，不是权重或评测更新。


# Granite-Embedding-Vision-R2

> [!tldr] 核心判断
> Granite Embedding 748M Vision R2 在一次前向中同时给单向量召回和多向量精排。其价值是页面检索的速度、质量与索引体积折中，而非只比一个平均分。128维是每token向量宽度，768维是单向量，两者不可混淆。

> [!warning] 核验范围
> 官方联合发布博客 **2026-11-30**；模型卡和报告2611.35217无PDF源码已保存。已读架构、训练、检索设计和关键结果；未运行权重或复测，报告中注释掉的候选方案不作为已发布事实。

## 一次编码怎样得到两种索引

![双头召回与精排机制](src/assets/handdrawn-overview.png)

![报告官方架构原图](src/assets/official-architecture.png)

视觉塔是417.1M的SigLIP2 NaFlex，27层、patch16、宽1152、16heads，保持原始长宽比，576–2880patch约0.15–0.74MP。19.4M单层窗口Q-Former对4×4窗口压缩4倍，并加入二维位置与行换行信息，得到144–720视觉token。

ModernBERT文本编码器22层、宽768，主体110.3M，262152词表嵌入201.4M，总计748.3M；序列上限2048。最后隐藏态分两头：CLS给768维cosine单向量，token给128维MaxSim多向量。因为两头在同一编码器末端分叉，单向量召回与多向量精排可共享编码成本。

单向量适合先找候选；多向量对查询token逐一寻找最匹配页面token，再聚合。它保留局部文字和版式线索，代价是更多索引空间与打分计算。既可预存多向量，也可只存页面和单向量、查询时对短名单重新编码。后者省盘却增加在线计算，不能只宣传较小索引而略去延迟。

## 对齐、蒸馏与文本能力恢复

报告第一阶段6.3M样本，用MLM掩掉问答文字的一半，从图像和剩余文字重建。冻结的文本R2提供文本视图和图像视图CLS目标；图像视图先中心化，使模态对齐不完全牺牲原文本空间。三步对齐分辨率2880→5760→2880patch，最后扩至22语言页面。5760是训练高分辨率阶段，不能写成默认推理上限。

第二阶段7.3M多模态训练行，对应4.0M独立页面/图像，另加入文本三元组；“行数”与“页面数”不可互换。多模态4B教师和文本8B教师分别提供排序分布，候选含跨设备batch negatives和每query一个hard negative，温度0.02。双头同时学习同一教师排序；冻结视觉、连接器与基础文本参数，只训语言rank32 LoRA及多向量投影。

压缩能力在训练中准备：文档向量用Ward层次聚类，预算从32/64/128/300随机抽；query不池化，文档已少于预算就不压。聚类归属反向视为固定，梯度经归一化质心传播。多向量损失包括原始KD和权重0.5的池化KD，单向量Matryoshka监督128/256/384/512/768维；总损失2×多向量＋单向量。

训练还把多模态学生的文本encoder以alpha0.1线性混回原文本R2。论文对候选合并存在注释性历史记录，本页只引用正文描述的发布方案；不能把所有探索过的model soup都写成最终发布模型。

## 质量、速度与体积

八个视觉检索基准多向量平均 **0.721**，单向量768维 **0.601**，384维 **0.597**。4B教师平均0.769，0.721/0.769约94%是相对比例，不是94%的绝对准确率。下面保留完整官方主表与压缩表，均非本轮复测。

单H200、BF16、GPU预处理和FA2的编码吞吐35.3页/s，百万页约8小时；这是建库吞吐，不是在线query延迟。报告混合检索在特定ViDoRe配置下与全量MaxSim差约0.001nDCG@5、增加约1.5ms；短名单k=10即时重编码约0.2–0.4秒。这些结论不自动适用于任意语料、磁盘和并发。

| 存储配置 | 单页大致体积 | 百万页 | 相关质量口径 |
|---|---:|---:|---|
| 单向量768，FP16 | 1.5KiB | 1.4GiB | 八基准0.601 |
| 单向量384，FP16 | 0.75KiB | 0.7GiB | 八基准0.597 |
| 多向量约600，FP16 | 147KiB | 140GiB | 压缩子集0.746 |
| 多向量128，FP16 | 32KiB | 31GiB | 同子集0.737 |
| 多向量32，INT8 | 4.1KiB | 3.9GiB | 同子集0.716 |

压缩表仅ViDoRe v1/v2，不能把0.737直接与八基准0.721比较后声称压缩提高质量。页面向量数量随页面变化，上述均是官方估计，不含数据库索引与元数据额外开销。

## 语言与兼容性边界

MTEB这里是retrieval子任务，非整个MTEB榜单。多向量英语0.509低于旧文本311M的0.526，多语0.656略高于0.652，说明视觉扩展仍有英语文字回归。旧文本索引兼容验证的是“新模型query→旧311M索引”方向，反向可损失约0.05，不能称双向无损互换。

语言过滤的97%条件是已知道查询应匹配哪种语言并限制候选，不能当无条件跨语言成功率。训练偏英语、低资源文字、低清密集小字仍有限制；特定语言成绩应保留原表方向和候选集。

## 对 Agent Training 与文档系统的启发

> [!insight] 我的判断
> 双头设计使“先找可能页面，再核查局部证据”有明确成本接口。Agent的检索轨迹可以记录召回遗漏与精排错误，分别训练；只在最终答案错时给统一负分，很难区分页面根本没被找到还是读错。

建议固定语料、页面渲染、top-k和延迟预算，对比单向量、存储多向量、即时重编码三条路径，报告任务成功与全成本。引入索引版本迁移时先测两个编码方向，避免只验证新query兼容旧库就批量替换旧query服务。[[Mistral-Multimodal-Embed]]是自然多媒体对照，不是同文档分布基线。

## 来源与完整官方原表

[官方模型卡](https://huggingface.co/ibm-granite/granite-embedding-748m-vision-r2) · [报告](https://arxiv.org/abs/2611.35217) · [联合博客](https://research.ibm.com/blog/new-granite-models-help-agents-put-enterprise-documents-to-work)。Apache-2.0。[[granite_embedding_vision_r2_poster_zh.html|中文Poster]]。

### 原表来源：granite-embedding-748m-vision-r2.md

| Model                                  | Parameters | Dims / token | ViDoRe v1 (10) | ViDoRe v2 (4) | ViDoRe v3 (8) | Real-MM-RAG (4) | JinaVDR (43) | M3DR (23) | VisRAG (6) | VisDocOOD (4) | **Avg.**  |
| -------------------------------------- | ---------- | ------------ | -------------- | ------------- | ------------- | --------------- | ------------ | --------- | ---------- | ------------- | --------- |
| **granite-embedding-748m-vision-r2**, multi-vector   | **748M**   | **128**      | 0.864          | 0.629         | 0.561         | 0.859           | 0.747        | 0.548     | 0.857      | 0.704         | 0.721     |
| granite-embedding-748m-vision-r2, single vector | 748M | 768 (single) | 0.745     | 0.542         | 0.443         | 0.648           | 0.635        | 0.422     | 0.738      | 0.638         | 0.601     |
| granite-embedding-748m-vision-r2, single vector, 384-d | 748M | 384 (single) | 0.742 | 0.537       | 0.438         | 0.643           | 0.631        | 0.419     | 0.729      | 0.636         | 0.597     |

| Head | Pages/s | ViDoRe v1–v3 | Avg. (8) |
| ---- | ------- | ------------ | -------- |
| Multi-vector (MaxSim) | 35.3 | 0.684 | 0.721 |
| Single vector (cosine) | 35.3 | 0.577 | 0.601 |

| Model                                  | MTEB Retrieval, English (10) | MTEB Retrieval, Multilingual (18) |
| -------------------------------------- | ---------------------------- | --------------------------------- |
| **granite-embedding-748m-vision-r2, multi-vector** | 0.509 | 0.656 |
| **granite-embedding-748m-vision-r2, single vector** | 0.478 | 0.629 |
| **granite-embedding-748m-vision-r2, single vector, 384-d** | 0.477 | 0.628 |
| [granite-embedding-311m-multilingual-r2](https://huggingface.co/ibm-granite/granite-embedding-311m-multilingual-r2) (text only) | 0.526 | 0.652 |

| Single vector | Storage per page (fp16) | At 1M pages | Visual avg. (8) | MTEB Retrieval, English (10) | MTEB Retrieval, Multilingual (18) |
| --- | --- | --- | --- | --- | --- |
| 768-d (default) | 1.5 KiB | 1.4 GiB | 0.601 | 0.478 | 0.629 |
| 384-d (Matryoshka) | 0.75 KiB | 0.7 GiB | 0.597 | 0.477 | 0.628 |

| Multi-vector | Storage per page | At 1M pages | Avg. | Retained |
| --- | --- | --- | --- | --- |
| Unpooled (about 600 vectors), fp16 | 147 KiB | 140 GiB | 0.746 | — |
| Pooled to 256 vectors | 64 KiB | 61 GiB | 0.743 | 99.6% |
| Pooled to 128 vectors | 32 KiB | 31 GiB | 0.737 | 98.8% |
| Pooled to 32 vectors | 8.3 KiB | 7.9 GiB | 0.717 | 96.1% |
| 128 vectors, int8 | 16 KiB | 15 GiB | 0.737 | 98.8% |
| 32 vectors, int8 | 4.1 KiB | 3.9 GiB | 0.716 | 96.0% |

| Feature                    | granite-embedding-748m-vision-r2                        |
| :------------------------- | :------------------------------------------------------ |
| Vision encoder             | SigLIP2 so400m NaFlex, patch 16, 27 layers, width 1,152, 16 heads, no pooling head (417.1M) |
| Image input                | Native aspect ratio, 576 to 2,880 patches of 16×16 px per page (about 0.15 to 0.74 megapixels) |
| Connector                  | 1-layer window Q-Former (BLIP-2 style, hidden size 1,152, 18 heads) over 4×4 patch windows, 4× fewer visual tokens, 2D position and row-newline embeddings, 1,152→768 output projection (19.4M) |
| Text encoder               | granite-embedding-311m-multilingual-r2: 22 layers, hidden size 768 (110.3M) |
| Vocabulary                 | 262,152 tokens (201.4M)                                 |
| Single-vector embedding    | 768 dimensions, `[CLS]` pooling, cosine similarity; Matryoshka, truncatable to 128, 256, 384 or 512 |
| Multi-vector embedding     | 128 dimensions per token (768→128 linear projection, no bias), MaxSim; 144 to 720 visual tokens per page, about 600 vectors in total; pooling-aware, poolable to 32–300 vectors |
| Max. sequence length       | 2,048 tokens                                            |
| # Parameters               | 748.3M (1.50 GB in bf16)                                |

| Distillation | Text warm-up | Multimodal |
| :-- | --: | --: |
| Steps  | 10,000  | 258,159 |
| Learning rate | 2e-5 | 8e-5 |
| Warm-up ratio | 0.05 | 0.05 |
| Batch size (per GPU × GPUs) | 8 × 8 = 64 | 8 × 8 = 64 |
| Max. sequence length | 1,024 | 2,048 |
| Passages per query | 2 | 2 |
| Distillation temperature | 0.02 | 0.02 |
| Dataset sampling temperature | 2 | 2 |
| LoRA rank / alpha / dropout | 32 / 32 / 0.1 | 32 / 32 / 0.1 |

| Modality alignment | Step 1 | Step 2 | Step 3 |
| :-- | --: | --: | --: |
| Steps | 5,500 | 2,500 | 2,500 |
| Max. patches per page | 2,880 | 5,760 | 2,880 |
| Image-view distillation | no | yes | yes |
| Learning rate | 1e-4 | 1e-4 | 5e-5 |
| Global batch size | 2,048 | 2,048 | 2,048 |
| DoRA rank / alpha | 32 / 32 | 32 / 32 | 32 / 32 |


## 2026-12-02 本轮核验与更新

MultiVectorEncoder仍需sentence-transformers≥6；普通SentenceTransformer会丢多向量head。仅阅读示例，未执行remote code。
