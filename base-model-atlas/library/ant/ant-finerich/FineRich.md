---
title: "FineRich · 4B / 8B / 27B"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, fine]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# FineRich · 4B / 8B / 27B

> [!tldr] 先用局部教师校正整图学生，再学有区域证据的多任务
> FineRich将HTML合成、区域对齐自蒸馏和多任务GRPO连成一条细粒度读图训练链。4B/8B/27B共族，FRBench是评测集，不把模型成绩和数据集覆盖率混为一谈。

## 日期与可用性

官方论文v1日级 **2026-12-07**，不把提交小时当公开小时。HF公开activity：27B北京12/21 18:01:59.500，4B18:25:52.468，8B18:25:56.681；12/17建仓不是公开权重时刻。论文披露在先、权重公开在后，以两阶段记录。基座分别为Qwen3-VL4B/8B和Qwen3.6-27B；属于文档/细粒度视觉专项支线。

![手绘数据与训练](src/assets/handdrawn-fine.png)

## 为什么长视觉上下文会掩盖小字

同一张文档中，主体布局容易理解，但回答所需的小标签、精确一行或区域框可能被大量无关内容淹没。FRBench交叉六图像类型（文档/信息图/图表/表格/幻灯片/网页）、五任务（理解/定位/识别/指代/解析）、三个区域粒度共90组合。粒度按目标区域占整图面积：≤.2%、.2–2%、>2%。876张图、2190样本，不是2190独立原图；平均区域占比1.15%。2500候选经人工检查留下2190，87.6%是构建接受率，不是模型准确率。

## HTML合成：追溯标签如何得到

先用Kimi K2.6把来源图像转HTML，渲染后按CLIP/SSIM/识别文本BLEU平均相似度>.6筛选。定位支持原问答的evidence DOM，构造结构相似但内容不同的干扰DOM，插入同容器并缩放，容器不变而局部更密。生成后重新回答原问题校验，避免改动破坏原答案；渲染DOM提供文字和位置标签。

训练来自已有训练集，评测来自测试集，后续DOM生成模型分别用Qwen3.8-27B与Kimi K2.6，不能把所有来源当同一训练集。20K识别用于OPSD、14K五任务用于GRPO，共34K。

![官方合成流程](src/assets/official-framework.png)

## Prefix-guided region-to-image OPSD

教师是初始模型冻结副本，看目标crop；学生看完整图像。比较前K=4个token，如果学生与教师top1不一致，用教师prefix引导回正确区域；匹配时保留学生完整rollout。只挑25%稀疏token、teacher top100分布、prefix loss权重.1，降低错误区域rollout对训练的噪声。不是把教师看局部的成绩当学生整图成绩。

![官方两阶段方法](src/assets/official-method.png)

## 多任务GRPO与参数

OPSD之后按不同任务reward：理解/识别/指代ANLS，定位IoU，理解/定位另加格式有效性调节；文档/表格解析各按内容计算TextEdit/表TEDS。reference冻结在OPSD checkpoint。veRL，学习率1e-6，4B/27B两阶段各1epoch，8B各2epoch；GRPO clip .8–1.2、KL .01，64prompts×8responses，分2个256response actor minibatch，prompt8192/output4096。推理使用8A100、temperature/top-p1.0、最大8192输出、原存储分辨率（均宽1871/高2103）。这些是论文设置，本轮没有执行。

## 成绩与边界

FRBench Overall为70.39/71.71/78.07；相应Qwen3VL4B58.41、8B60.31、Qwen3.6-27B61.42。Overall是八个归一化指标平均（四解析项、三ANLS与定位IoU），不等于五任务等权准确率。27B理解ANLS88.33、定位IoU60.25、识别96.31、指代88.39；完整23对手及模型三尺寸、所有指标在文末表。

27B不是每项最佳：TableTEDS74.58低于Gemini3.6的82.56，ChartTEDS65.26也低于Qwen3.8-27B69.49。4B定位42.22高于8B38.54，尺寸增加不是逐项单调。论文说还测试外部OCR基准并有消融，但**当前HTML在5.2开头结束，相关后续数表没有取得**；不据概述补造外部成绩或消融数值。官方GitHubREADME当前抓取失败，但HF三卡和HTML已保存。

> [!insight] 对Agent数据的启发
> HTML保留可计算证据位置，适合训练“找到支持答案的小区域”，并生成可验证扰动。迁移到工具Agent时，应分别测证据定位和最终任务完成；混用训练和测试来源会损坏结论，不能为了自动合成规模而忽略隔离。

## 局限

渲染过滤不保证与真实扫描文档同分布；DOM标签不自动消除生成答案错误，人工样本筛选与source split需保留。原卡未完整说明三个权重的独立许可，不能由基座许可推导所有分发许可。未做独立复测，首公开小时待核。相关：[[ArmorOCR]]、[[Qwen3.6-Family]]。

## 一手来源与离线归档

- [官方来源 1](https://arxiv.org/html/2612.11339v1) · [followup-finerich-report.html](src/followup-finerich-report.html)
- [官方来源 2](https://arxiv.org/abs/2612.11339) · [followup-2612.11339-abs.html](src/followup-2612.11339-abs.html)
- [官方来源 3](https://huggingface.co/inclusionAI/finerich_4B/resolve/main/README.md) · [card-inclusionAI--finerich_4B.md](src/card-inclusionAI--finerich_4B.md)
- [官方来源 4](https://huggingface.co/inclusionAI/finerich_8B/resolve/main/README.md) · [card-inclusionAI--finerich_8B.md](src/card-inclusionAI--finerich_8B.md)
- [官方来源 5](https://huggingface.co/inclusionAI/finerich_27B/resolve/main/README.md) · [card-inclusionAI--finerich_27B.md](src/card-inclusionAI--finerich_27B.md)


### 官方完整表 1

Table 1: Comparison between FRBench and other TIU benchmarks. Here, Multi-Granularity refers to distinguish different ranges of region sizes, All Combination means coverage of all <image, task, granularity> combinations, Region Area Ratio is calculated by the average ratio of involved region areas to the full image area of each sample, Region Annotation specifically refers to the position of each region in image.

| Benchmark | Image Type | Image Type | Image Type | Image Type | Image Type | Image Type | Task Type | Task Type | Task Type | Task Type | Task Type | Multi Granularity | All Combination | Region Area Ratio | Region Annotation |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Benchmark | Document | Infographics | Chart | Table | Slide | WebPage | Understanding | Grounding | Recognition | Referring | Parsing | Multi Granularity | All Combination | Region Area Ratio | Region Annotation |
| OmniDocBench ouyang2025omnidocbench | ✓ | ✗ | ✗ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | - | Manual + Auto |
| PureDocBench li2026puredocbench | ✓ | ✗ | ✗ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✗ | - | Auto |
| TIU-Bench zhang2025tiubench | ✓ | ✗ | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ | ✗ | ✓ | ✗ | ✗ | ✗ | - | Manual + Auto |
| Fox liu2024fox | ✓ | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✗ | ✓ | ✗ | ✗ | ✗ | ✗ | 7.17% | Auto |
| OCRBench v2 fu2025ocrbenchv2 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✗ | ✓ | ✓ | ✗ | ✗ | 4.46% | Manual |
| DOGR zhou2025dogr | ✓ | ✗ | ✓ | ✗ | ✗ | ✗ | ✓ | ✓ | ✗ | ✓ | ✗ | ✗ | ✗ | 1.52% | Auto |
| VisualWebBench liu2024visualwebbench | ✗ | ✗ | ✗ | ✗ | ✗ | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | 1.43% | Manual + Auto |
| MMDocBench zhu2026mmdocbench | ✓ | ✓ | ✓ | ✓ | ✗ | ✗ | ✓ | ✓ | ✓ | ✗ | ✗ | ✗ | ✗ | 1.78% | Manual + Auto |
| FRBench | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 1.15% | Auto |

### 官方完整表 2

Table 2: Comparison results across five fine-grained TIU tasks. Here, the best results are in bold and the second-best results are underlined, TxE, TDS, CDS, ROE refer to TextEdit, Table TEDS, Chart TEDS and ReadOrderEdit, respectively.

| Models | Params | Understanding | Understanding | Grounding | Recognition | Recognition | Referring | Referring | Parsing | Parsing | Parsing | Parsing | Parsing | Parsing | Parsing |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  | Params | ANLS↑ | EM↑ | IoU↑ | ANLS↑ | EM↑ | ANLS↑ | EM↑ | TxE↓ | TDS↑ | CDS↑ | ROE↓ | RTM↑ | RROD↓ | AVG↑ | Overall↑ |
| Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models | Closed-Source Models |
| GPT5.5 | - | 80.04 | 63.93 | 24.51 | 95.56 | 84.70 | 57.09 | 43.15 | 0.50 | 50.40 | 64.48 | 0.51 | 54.03 | 0.54 | 54.85 | 59.57 |
| Gemini3.6 | - | 81.05 | 67.58 | 35.33 | 92.10 | 78.54 | 87.82 | 75.11 | 0.28 | 82.56 | 61.38 | 0.33 | 70.22 | 0.38 | 71.42 | 72.75 |
| Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models | Open-Source Models |
| Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series | Qwen3-VL Series |
| Qwen3-VL-2B | 2B | 58.25 | 42.24 | 11.78 | 39.32 | 25.11 | 14.67 | 10.50 | 0.30 | 66.87 | 55.08 | 0.36 | 65.03 | 0.42 | 64.29 | 47.65 |
| Qwen3-VL-4B | 4B | 74.73 | 58.45 | 15.95 | 73.85 | 51.83 | 35.44 | 21.00 | 0.22 | 67.77 | 56.63 | 0.31 | 64.67 | 0.40 | 66.83 | 58.41 |
| Qwen3-VL-8B | 8B | 78.55 | 62.10 | 18.00 | 73.96 | 53.42 | 37.74 | 21.69 | 0.25 | 70.69 | 60.68 | 0.34 | 68.25 | 0.41 | 68.55 | 60.31 |
| Qwen3-VL-235B | 235B/22B | 81.76 | 68.49 | 17.81 | 84.98 | 67.12 | 68.39 | 49.09 | 0.25 | 69.09 | 62.84 | 0.33 | 66.70 | 0.40 | 68.37 | 65.80 |
| Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series | Qwen3.5 Series |
| Qwen3.5-2B | 2B | 65.01 | 49.77 | 6.88 | 25.29 | 9.59 | 9.42 | 3.88 | 0.43 | 49.69 | 51.55 | 0.44 | 50.67 | 0.55 | 52.18 | 39.41 |
| Qwen3.5-4B | 4B | 70.28 | 54.57 | 9.84 | 70.21 | 45.43 | 14.42 | 6.85 | 0.39 | 61.51 | 34.29 | 0.38 | 53.42 | 0.48 | 52.51 | 46.85 |
| Qwen3.5-9B | 9B | 80.19 | 66.89 | 13.47 | 78.65 | 55.48 | 24.95 | 12.79 | 0.36 | 65.78 | 58.33 | 0.40 | 58.82 | 0.49 | 61.78 | 55.55 |
| Qwen3.5-27B | 27B | 81.91 | 65.98 | 19.56 | 88.06 | 69.18 | 51.96 | 30.37 | 0.30 | 67.00 | 56.46 | 0.34 | 62.37 | 0.42 | 63.86 | 62.11 |
| Qwen3.5-122B | 122B/10B | 81.93 | 66.44 | 17.46 | 84.12 | 60.27 | 30.84 | 15.30 | 0.30 | 70.70 | 54.48 | 0.35 | 63.03 | 0.42 | 64.56 | 59.08 |
| Qwen3.5-397B | 397B/17B | 82.19 | 67.58 | 20.79 | 87.63 | 71.92 | 39.08 | 22.15 | 0.35 | 57.02 | 54.27 | 0.38 | 52.72 | 0.53 | 57.20 | 57.31 |
| Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series | Qwen3.8 Series |
| Qwen3.8-27B | 27B | 81.06 | 64.61 | 25.12 | 84.84 | 61.19 | 55.94 | 32.65 | 0.26 | 73.21 | 69.49 | 0.32 | 62.78 | 0.38 | 69.77 | 65.76 |
| Qwen3.8-Flash | 125B/6B | 80.95 | 65.07 | 17.66 | 92.23 | 71.00 | 53.24 | 33.33 | 0.33 | 68.12 | 51.88 | 0.37 | 56.24 | 0.48 | 60.78 | 60.90 |
| Others | Others | Others | Others | Others | Others | Others | Others | Others | Others | Others | Others | Others | Others | Others | Others | Others |
| MiMo-VL-7B-RL | 7B | 17.62 | 13.70 | 5.06 | 65.08 | 38.81 | 7.01 | 3.88 | 0.34 | 39.21 | 0.00 | 0.51 | 54.08 | 0.43 | 39.86 | 31.78 |
| InternVL3.5-8B | 8B | 58.82 | 38.13 | 7.96 | 40.42 | 16.89 | 17.67 | 4.57 | 0.34 | 63.98 | 58.25 | 0.36 | 55.64 | 0.52 | 61.09 | 46.15 |
| MiniCPM-V-4.5 | 9B | 56.85 | 43.15 | 9.81 | 53.12 | 26.94 | 19.98 | 6.16 | 0.27 | 61.95 | 56.40 | 0.34 | 56.52 | 0.48 | 62.04 | 48.49 |
| Qwen3.6-27B | 27B | 81.76 | 67.12 | 16.92 | 90.13 | 67.81 | 52.92 | 35.16 | 0.31 | 69.45 | 53.86 | 0.35 | 57.34 | 0.46 | 62.40 | 61.42 |
| Qwen2.5-VL-72B | 72B | 65.61 | 49.54 | 10.58 | 81.92 | 59.59 | 51.95 | 30.82 | 0.31 | 69.86 | 59.23 | 0.38 | 60.34 | 0.50 | 64.54 | 58.53 |
| GLM-4.6V | 109B | 68.77 | 54.79 | 26.05 | 67.28 | 41.55 | 60.11 | 38.13 | 0.34 | 65.75 | 28.74 | 0.37 | 61.81 | 0.49 | 55.59 | 55.57 |
| GLM-5.3-Flash | 320B/18B | 79.18 | 64.38 | 9.20 | 90.34 | 69.18 | 16.50 | 5.71 | 0.35 | 69.20 | 48.51 | 0.39 | 59.84 | 0.50 | 60.74 | 54.77 |
| Kimi-K2.6 | 1T/32B | 80.71 | 65.75 | 27.61 | 73.41 | 39.95 | 40.66 | 19.41 | 0.30 | 77.78 | 46.87 | 0.35 | 64.22 | 0.45 | 64.80 | 60.20 |
| Kimi-K3 | 2.8T/104B | 77.74 | 63.47 | 13.67 | 89.09 | 68.72 | 20.68 | 10.96 | 0.32 | 80.58 | 57.50 | 0.35 | 63.31 | 0.49 | 67.34 | 58.82 |
| Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models | Our Models |
| FineRich-4B (Ours) | 4B | 77.43 | 62.79 | 42.22 | 86.26 | 68.26 | 86.87 | 70.09 | 0.18 | 66.72 | 54.50 | 0.31 | 67.57 | 0.40 | 67.59 | 70.39 |
| FineRich-8B (Ours) | 8B | 80.05 | 62.10 | 38.54 | 85.93 | 69.86 | 80.65 | 64.84 | 0.20 | 70.38 | 66.48 | 0.32 | 71.22 | 0.37 | 72.12 | 71.71 |
| FineRich-27B (Ours) | 27B | 88.33 | 79.22 | 60.25 | 96.31 | 85.16 | 88.39 | 75.57 | 0.16 | 74.58 | 65.26 | 0.28 | 66.98 | 0.26 | 72.82 | 78.07 |

> 📊 相关可视化: [[Topics/13_base_model/Ant_Ling/Variants/261207_FineRich/fine_poster_zh.html|中文Poster]]
