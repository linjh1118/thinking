---
title: "Granite-Docling-V2：机制、证据与研究判断"
type: model-note
html_tabs: true
tags: [base-model, model-note, doc]
created: 2026-12-01
updated: 2026-12-02
---

> [!important] 2026-12-02 当前资料修订
> 12/2官方卡已统一到10基准20,502页：2B 95.8、500M94.0；旧卡16,205页/96.5等只保留为历史快照。2.2B主体、2.48B含独立输出头、2.68B全checkpoint的参数口径已解释，不代表重新发布权重。


# Granite-Docling-V2

> [!tldr] 核心判断
> Docling V2 的重点是让整页转换在真实生成时保持可解析、完整、少重复。其元素级 GRPO、低温样本与前缀续写直接针对 SFT 暴露不到的失败。500M/2B、MLX 和企业优化版属于同一家族，不能拆成新正代。

> [!warning] 官方材料有实质版本差异
> **2026-11-30** 联合发布博客确认家族发布。HF 卡写 16,205 页/9 基准与 2B 96.5、500M 94.9；报告源码写 20,502 页/10 基准与 95.8、94.0。报告表参数 0.54B/2.2B，卡片按部件计数又有含输出头、MTP 的更大总数。本文分别引用，不拼成一套“最终成绩”。未运行权重，未下载任何 PDF。

## 输出语言与架构

![页面转换与局部奖励](src/assets/handdrawn-overview.png)

DocLang 用 XML 类结构把元素类型、位置、正文和阅读顺序写在同一输出里。四个位置 token 落在 512×512 离散坐标网格，表格使用 OTSL，公式使用 LaTeX，并保留行内格式。它不是自由问答接口。每种标签/坐标成为独立 special token，中文、日文、韩文、阿拉伯字符扩词也降低了长页面的 token 开销。

因此 `skip_special_tokens=False` 是数据合同而非小技巧：把结构 token 全删掉，会使看似可读的文字失去元素和位置。只按官方约定去掉 EOS。任务提示为 `<doclang>` 加指定任务，逗号后的空格也遵守官方格式；页面不存在所请求元素时应返回空 DocLang，不能补造内容。

| 报告结构 | 500M | 2B |
|---|---|---|
| 视觉 | SigLIP2-base/16，12 层 | SigLIP2-so400m/16，27 层 |
| 语言 | Granite4.0 350M，28 层 | Granite4.0 1B，从 40 层剪到 24 层，FFN 扩至 8192 |
| 每 tile token | 通常 64；密集页 256 | 256 |
| 密度路由 | 有，阈值 0.4 | 无 |
| 图像 | 512×512 tile；通常最多 32，跨页可 54，加全局缩略图 | 同左 |
| 上下文/输出 | 32k / 16k；MTP 每步草拟 3 token | 同左 |

2B 剪掉低重要度层，再加宽 FFN 并蒸馏原 40 层模型，目标是在小 batch 文档解码减少串行层数；报告称单 token 解码快约 1.3×。500M 的密度路由读取冻结梯度的视觉特征，判断是否重新以高分辨率连接器编码；误把密集页送粗路线会损失质量，误送细路线主要增加成本，因此阈值低于 0.5。

![官方 DocLang 表示](src/assets/doclang.png)

## 数据与四阶段训练

报告描述约 **76M 页/50 数据集/58B token** 的数据池。这里是池规模，不是每阶段都遍历的独立训练样本数。科学论文约 29%，表单 13%，政府法律与专利各 11%，技术手册 7%；分布偏向文档而非自然图像。公共评测数据来源只使用训练 split，修订评测标签仍须另行检查公开性与泄漏边界。

第一阶段用 FineVision 1.2M caption 对齐，冻结语言模型，训练视觉与连接器，序列 4096。第二阶段全参数文档预训练逐步把 tile 从 4 提到 8/24/32，特殊跨页 54；上下文 4k→8k→16k→32k。格式先学会，再加入密集页，避免一开始就被长序列与稀有符号主导。

第三阶段 15,000 步 SFT，global batch 96、32k context，在清理后的 in-house 数据引入任务子集提示与负例；除交叉熵外加入 token unlikelihood，惩罚重复 n-gram。每 250 步评价，将三个最佳 checkpoint 做逐元素权重均值。这是模型选择流程，应与最终固定测试分离。

第四阶段针对模型自己的生成错误做 GRPO。每步 16 页×16 个 completion，上限 16k；其中 2 个温度 0.3，其余温度 1。原因很具体：SFT checkpoint 低温样本 6.8% 撞长度上限，高温仅 0.8%，只用高温 rollout 看不到实际近贪心解码中的重复失败。

## RL 的三个关键机制

**有效性门。** 未以结束标签收尾、XML 不合法、严格反序列化失败时，除渐进 tag-balance 奖励外其他奖励归零。无效输出仍影响训练，不是简单从数据中删除。37 项奖励分别覆盖召回、精度、重复、表格、公式、布局与长度；不适用奖励采用组均值，避免“无表格给零分”反而鼓励凭空造表格。

**元素级 credit。** 元素框较小者至少 60% 落入大框时建立可能的多对多匹配，再用位置和文本重叠做 NMS，剔除重复解释同一区域的元素。局部分数为 `0.3×框分 + 0.7×文本召回×文本精度`，与组均值之差赋给对应 token；未匹配元素惩罚 0.5，并按同组其他 completion 是否在同处产生内容折扣，缓和标签漏标。过早关闭页面时对关闭 token 惩罚遗漏正文，局部优势系数 8。报告称 step125 比普通 GRPO 高 2.4 点，后期移除下降 0.5–1.0；这些是该训练过程消融，不是对所有任务的普遍提升。

**前缀续写。** 30% 报纸页在真值长度 30%–80% 的元素边界切开，提供正确前缀，只采续写。整页奖励仍看全页，局部 credit 只看续写，避免已知正确前缀吞掉奖励。它把探索放在真实难点的底部列，报告称缺少该机制时训练很快出现大量不可解析报纸页。

优化还包括去掉组标准差归一化、DAPO 非对称 clip 0.2/0.28、采样引擎与训练器逐 token 比值截断 3、KL β=0.01、每 512 步更新参考权重。报告明确未修正 vLLM 概率差异会在约 250 步退化为提前结束；这对长输出 Agent RL 比泛泛“使用 GRPO”更有实践价值。

## 如何读成绩与吞吐

HF 卡主表是九基准 16,205 页的字符加权 `1−NED`；报告另用十基准 20,502 页修订标注。报告给 2B 95.8、500M 94.0，旧 258M 76.7；HF 卡相应为 96.5、94.9、79.4，不能计算跨表差分。报告说明这些分数不与原公共基准榜单直接可比，DocLayNet v2/Creative Layouts 还涉及非公共数据。

报告元素分解比总分更能说明短板：2B 布局 TORE F1 90.9，表格 TEDS 89.8、匹配表比例 70.6%，公式 1−NED 94.6、代码 78.5；Chandra 表格 TEDS 92.1、公式97.2，dots.mocr 代码87.0。TEDS 只在匹配表上算，不能脱离匹配比例解释；也不能把页面文本分当表格结构分。

吞吐也存在版本差异。联合博客约 2B 3.8、500M 6 页/s；HF 卡 MTP 10.1/18.5，未 MTP6.8/14.2；报告峰值2B10.07、500M18.49，企业优化版12.27/23.88。报告/卡片注明单 H100、并发与推测解码配置，不能把企业优化版速度配到开放权重准确率之外再称同一系统无条件最快。

![官方速度与准确率图，保留其原版本](src/assets/accuracy_vs_speed_v4.png)

## 对 Agent Training 的启发与可复现边界

> [!insight] 我的判断
> 文档转换提供了难得的结构化局部真值：同一页内有正确块、重复块和遗漏块，可以把奖励分配到产物元素。迁移到 Agent 时应以可验证产物对象替代任意固定 token 分段，先解决匹配和漏标，再谈局部 credit。

值得独立验证三件事：低温 rollout 是否增加真实失败覆盖；前缀续写是否提升难区域而非仅缩短生成；无效门会否诱导“短而合法”的策略。必须同时报告完整率、可解析率、内容召回、重复率与成本，防止只优化 XML 合法。本文没有启动这些实验。

复现需绑定 processor、DocLang tokenizer、提示空格、解码长度、MTP 和推测采样版本。Transformers>=5.23、vLLM nightly 与官方建议均是当前卡片说明，未在本机安装执行。稀有符号、密集小字、并列表格合并、上下标、手写与低资源文字仍是官方弱点。

## 来源与卡片原表

- [官方联合博客](https://research.ibm.com/blog/new-granite-models-help-agents-put-enterprise-documents-to-work)
- [500M 卡片](https://huggingface.co/ibm-granite/granite-docling-v2-500m)、[2B 卡片](https://huggingface.co/ibm-granite/granite-docling-v2-2b)、[报告](https://arxiv.org/abs/2611.37727)。无 PDF 源码在 src/arxiv-2611.37727/，已阅读架构、数据、训练、结果与限制；未声称所有附录均精读。
- 关联 [[Granite-Vision-5.0]]、[[Granite-Embedding-Vision-R2]]；[[granite_docling_v2_poster_zh.html|中文 Poster]]。

### 原表来源：granite-docling-v2-2b.md

| Prompt | Output |
| --- | --- |
| `<doclang>` | The full page: every element with its type, location and content |
| `<doclang> [<table>]` | Only the tables |
| `<doclang> [<table>, <formula>]` | Only the tables and formulas |
| `<doclang> [<ocr>, <layout>]` | Text with location tokens; without `<layout>` the output has content only |
| `<doclang> [<detailed>]` | The full page plus a generated description of each picture |

| Part | Parameters |
| --- | ---: |
| Vision encoder | 468M |
| Language decoder, with token embeddings | 1,734M |
| Output head (separate from the embeddings) | 274M |
| **Model** | **2.48B** |
| MTP heads (3 layers, 69M each) | 208M |
| **Model + MTP heads** | **2.68B** |

| Model | Params | OmniDocBench 1.6 | DocLayNet v1 | DocLayNet v2† | Creative Layouts† | MDPBench | ParseBench | olmOCR-Bench | RealDocBench | VAREX | **All (16,205 pages)** |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Granite Docling V2 2B** | 2.5B | 96.2 | 98.1 | **95.8** | **97.6** | 86.0 | **96.0** | **98.4** | **91.6** | **97.7** | **96.5** |
| **Granite Docling V2 500M** | 0.54B | 93.6 | 97.3 | 94.7 | 96.9 | 82.8 | 94.4 | 96.9 | 87.5 | 95.7 | 94.9 |
| dots.mocr | 3B | 95.9 | **98.6** | 93.8 | 94.8 | **86.2** | 95.1 | 98.3 | 78.8 | 87.8 | 94.6 |
| MinerU 2.5 Pro | 1.2B | **97.2** | 97.5 | 94.5 | 97.1 | 83.2 | 94.8 | 97.8 | 81.5 | 89.3 | 94.4 |
| Nemotron 3.5 Parse | 0.6B | 92.1 | 96.9 | 93.0 | 97.0 | 81.3 | 93.8 | 95.9 | 78.0 | 87.8 | 92.9 |
| Chandra | 5.3B | 91.5 | 97.8 | 93.5 | 91.6 | 72.4 | 87.9 | 97.7 | 77.1 | 77.9 | 90.3 |
| Unlimited-OCR 2 | 3.3B | 84.8 | 96.4 | 90.4 | 97.5 | 63.2 | 87.3 | 95.4 | 77.2 | 86.9 | 89.4 |
| LightOnOCR 3 | 4B | 76.2 | 93.9 | 90.7 | 97.4 | 61.1 | 91.0 | 94.3 | 71.3 | 86.3 | 87.6 |
| LightOnOCR 3 | 0.8B | 66.0 | 93.2 | 88.3 | 97.2 | 55.4 | 91.3 | 96.5 | 79.5 | 84.0 | 86.0 |
| Granite-Docling 258M | 0.26B | — | — | — | — | — | — | — | — | — | 79.4 |

| Model | Params | Pages / s |
| --- | ---: | ---: |
| **Granite Docling V2 2B** + MTP (3 draft tokens) | 2.7B | 10.1 |
| **Granite Docling V2 2B** | 2.5B | 6.8 |
| Granite Docling V2 500M (density router) + MTP (3 draft tokens) | 0.58B | 18.5 |
| Granite Docling V2 500M (density router) | 0.54B | 14.2 |
| Nemotron 3.5 Parse + DFlash2 (16 draft tokens) | 0.6B | 20.4 |
| Granite-Docling 258M | 0.26B | 12.9 |
| LightOnOCR 3 | 0.8B | 9.8 |
| Unlimited-OCR 2 | 3.3B | 6.1 |
| LightOnOCR 3 | 4B | 4.3 |
| dots.mocr | 3B | 3.2 |
| MinerU 2.5 Pro (two passes per page) | 1.2B | 3.1 |
| Chandra | 5.3B | 1.8 |

### 原表来源：granite-docling-v2-500m.md

| Prompt | Output |
| --- | --- |
| `<doclang>` | The full page: every element with its type, location and content |
| `<doclang> [<table>]` | Only the tables |
| `<doclang> [<table>, <formula>]` | Only the tables and formulas |
| `<doclang> [<ocr>, <layout>]` | Text with location tokens; without `<layout>` the output has content only |
| `<doclang> [<detailed>]` | The full page plus a generated description of each picture |

| Part | Parameters |
| --- | ---: |
| Vision encoder | 157M |
| Language decoder, with token embeddings (shared with the output head) | 387M |
| Density router | 0.1M |
| **Model** | **0.54B** |
| MTP heads (3 layers, 11M each) | 33M |
| **Model + MTP heads** | **0.58B** |

| Model | Params | OmniDocBench 1.6 | DocLayNet v1 | DocLayNet v2† | Creative Layouts† | MDPBench | ParseBench | olmOCR-Bench | RealDocBench | VAREX | **All (16,205 pages)** |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Granite Docling V2 500M** | 0.54B | 93.6 | 97.3 | 94.7 | 96.9 | 82.8 | 94.4 | 96.9 | 87.5 | 95.7 | **94.9** |
| Granite Docling V2 2B | 2.5B | 96.2 | 98.1 | **95.8** | **97.6** | 86.0 | **96.0** | **98.4** | **91.6** | **97.7** | **96.5** |
| dots.mocr | 3B | 95.9 | **98.6** | 93.8 | 94.8 | **86.2** | 95.1 | 98.3 | 78.8 | 87.8 | 94.6 |
| MinerU 2.5 Pro | 1.2B | **97.2** | 97.5 | 94.5 | 97.1 | 83.2 | 94.8 | 97.8 | 81.5 | 89.3 | 94.4 |
| Nemotron 3.5 Parse | 0.6B | 92.1 | 96.9 | 93.0 | 97.0 | 81.3 | 93.8 | 95.9 | 78.0 | 87.8 | 92.9 |
| Chandra | 5.3B | 91.5 | 97.8 | 93.5 | 91.6 | 72.4 | 87.9 | 97.7 | 77.1 | 77.9 | 90.3 |
| Unlimited-OCR 2 | 3.3B | 84.8 | 96.4 | 90.4 | 97.5 | 63.2 | 87.3 | 95.4 | 77.2 | 86.9 | 89.4 |
| LightOnOCR 3 | 4B | 76.2 | 93.9 | 90.7 | 97.4 | 61.1 | 91.0 | 94.3 | 71.3 | 86.3 | 87.6 |
| LightOnOCR 3 | 0.8B | 66.0 | 93.2 | 88.3 | 97.2 | 55.4 | 91.3 | 96.5 | 79.5 | 84.0 | 86.0 |
| Granite-Docling 258M | 0.26B | — | — | — | — | — | — | — | — | — | 79.4 |

| Model | Params | Pages / s |
| --- | ---: | ---: |
| Granite Docling V2 2B + MTP (3 draft tokens) | 2.7B | 10.1 |
| Granite Docling V2 2B | 2.5B | 6.8 |
| **Granite Docling V2 500M** (density router) + MTP (3 draft tokens) | 0.58B | 18.5 |
| **Granite Docling V2 500M** (density router) | 0.54B | 14.2 |
| Nemotron 3.5 Parse + DFlash2 (16 draft tokens) | 0.6B | 20.4 |
| Granite-Docling 258M | 0.26B | 12.9 |
| LightOnOCR 3 | 0.8B | 9.8 |
| Unlimited-OCR 2 | 3.3B | 6.1 |
| LightOnOCR 3 | 4B | 4.3 |
| dots.mocr | 3B | 3.2 |
| MinerU 2.5 Pro (two passes per page) | 1.2B | 3.1 |
| Chandra | 5.3B | 1.8 |


## 2026-12-02 本轮核验与更新

官方本轮卡片的Explorer快照日期为11/26，新增ParseBench v2的4297页，每系统按全部页汇总，不能解析成DocLang的输出计0。主体2.2B含vision414M、connector55M、language1460M和embedding274M；加独立output head274M约2.48B，再加3个MTP heads208M约2.68B。2.2B是报告的口径，而Hub显示全存储权重；尺寸名称和总checkpoint计数均不单独构成新模型。

当前卡片主分与已读报告的95.8/94.0一致，关闭“卡片/报告主表未统一”这一缺口；博客早期吞吐与MTP、企业Flash吞吐仍是不同系统，不能混配。下列为12/2原卡全部表格；上文原卡表为12/1历史快照，保留用于追溯。

| Prompt | Output |
| --- | --- |
| `<doclang>` | The full page: every element with its type, location and content |
| `<doclang> [<table>]` | Only the tables |
| `<doclang> [<table>, <formula>]` | Only the tables and formulas |
| `<doclang> [<ocr>, <layout>]` | Text with location tokens; without `<layout>` the output has content only |
| `<doclang> [<detailed>]` | The full page plus a generated description of each picture |



| Part | Parameters |
| --- | ---: |
| Vision encoder (SigLIP2, 27 layers) | 414M |
| Connector to the language model (pixel shuffle, DeepStack) | 55M |
| Language decoder (Granite 4.0, 24 layers) | 1,460M |
| Token embeddings (133,800 tokens × 2,048) | 274M |
| **Model** | **2.2B** |
| Output head (133,800 × 2,048, not shared with the token embeddings) | 274M |
| MTP heads (3 layers, 69M each) | 208M |
| **All weights in the checkpoint** | **2.68B** |



| Model | Params | OmniDocBench 1.6 | DocLayNet v1 | DocLayNet v2† | Creative Layouts† | MDPBench | ParseBench | ParseBench v2 | olmOCR-Bench | RealDocBench | VAREX | **All (20,502 pages)** |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Granite Docling V2 2B** | 2.2B | 95.6 | 98.2 | **95.8** | **97.7** | **92.5** | **96.5** | **92.6** | 98.2 | **91.3** | **97.7** | **95.8** |
| **Granite Docling V2 500M** | 0.54B | 93.6 | 97.3 | 94.8 | 96.9 | 83.3 | 94.5 | 91.1 | 96.9 | 87.5 | 95.7 | 94.0 |
| dots.mocr | 3B | 96.0 | **98.6** | 93.8 | 94.9 | 92.4 | 95.6 | 88.3 | **98.3** | 78.8 | 87.8 | 93.5 |
| MinerU 2.5 Pro | 1.2B | **97.2** | 97.6 | 94.7 | 97.1 | 89.6 | 94.9 | 86.8 | 97.8 | 81.5 | 89.3 | 93.0 |
| Nemotron 3.5 Parse | 0.6B | 92.1 | 97.0 | 93.2 | 97.0 | 82.1 | 93.8 | 86.6 | 96.5 | 78.0 | 87.8 | 91.6 |
| Chandra | 5.3B | 91.6 | 97.9 | 93.6 | 91.6 | 67.1 | 88.4 | 83.1 | 97.8 | 77.3 | 77.9 | 88.4 |
| Unlimited-OCR 2 | 3.3B | 84.8 | 96.5 | 90.5 | 97.4 | 58.9 | 87.4 | 85.5 | 95.4 | 77.2 | 86.9 | 88.2 |
| LightOnOCR 3 | 4B | 76.3 | 94.0 | 90.9 | 97.3 | 61.0 | 90.8 | 82.0 | 94.5 | 71.4 | 86.3 | 86.3 |
| LightOnOCR 3 | 0.8B | 66.1 | 93.3 | 88.5 | 97.2 | 50.7 | 91.1 | 80.9 | 96.6 | 79.5 | 84.0 | 84.4 |
| Granite-Docling 258M | 0.26B | 67.6 | 91.6 | 77.6 | 81.8 | 51.3 | 78.3 | 67.4 | 90.2 | 49.0 | 68.4 | 76.7 |



| Model | Params | Pages / s |
| --- | ---: | ---: |
| **Granite Docling V2 2B** + MTP (3 draft tokens) | 2.2B | 10.1 |
| **Granite Docling V2 2B** | 2.2B | 6.8 |
| Granite Docling V2 500M (density router) + MTP (3 draft tokens) | 0.54B | 18.5 |
| Granite Docling V2 500M (density router) | 0.54B | 14.2 |
| Nemotron 3.5 Parse + DFlash2 (16 draft tokens) | 0.6B | 20.4 |
| Granite-Docling 258M | 0.26B | 12.9 |
| LightOnOCR 3 | 0.8B | 9.8 |
| Unlimited-OCR 2 | 3.3B | 6.1 |
| LightOnOCR 3 | 4B | 4.3 |
| dots.mocr | 3B | 3.2 |
| MinerU 2.5 Pro (two passes per page) | 1.2B | 3.1 |
| Chandra | 5.3B | 1.8 |

