---
title: "MergeBench-VL — 多模态合并的专家模型与评测分母"
type: model-note
html_tabs: true
tags: [base-model, ant, specialist, release-watch]
created: 2026-12-24
updated: 2026-12-24
release-date: 2026-12-23
status: read
url: "https://huggingface.co/inclusionAI/MergeBench-VL"
---

> [!important] 2026-12-25 官方资料修订
> Gemma六专家36权重分片现已见，Qwen六专家24分片；公开工件缺口部分解除。Qwen官方摘要现69.22→81.48(+12.26)，旧69.22以外的68.89→80.85为12/23历史快照，不与新版混算。校准1k为base错/expert对、3k训练集随机、256为expert生成，Chart19条截断标used_response=false；这些是校准不是held-out评测。



# MergeBench-VL — 多模态合并的专家模型与评测分母

> [!tldr]
> MergeBench-VL值得收录的不是“又一个benchmark名”，而是可下载的独立SFT专家checkpoint。它固定同基座的六种专项，让合并方法同时接受领域吸收与通用保留检验。卡片的80.85/68.70是逐题选择对应专家后的组合摘要，不能宣传成某一个通用模型的成绩。

![两基座六领域与统一评测](src/assets/handdrawn-mergebench.png)

## 首发、工件与明显的资料差异

官方HF公开事件为北京时间 **2026-12-23 22:19:53.241**。按一个专项专家套件节点归档，不拆成12个正代。卡片描述12专家（两个基座×六领域），但本轮HF工件目录只发现 **Qwen3.5-9B六专家的24个权重分片**；没有下载这些分片。Gemma-4-12B-IT已有完整结果表，但模型工件尚未出现在目录，项目README也写coming soon。因此明确区分“已训练/报告结果”与“已公开权重”。

## 专家如何得到

每个基座分别训练Grounding、Chart、VQA、OCR、GUI、Embodied六个SFT专家，只更新语言模型权重，冻结视觉编码器与视觉语言投影层。同基座专家池适合做参数合并，不能把Qwen与Gemma权重直接混在一起。

| 专项 | 公开训练来源 |
| --- | --- |
| Grounding | RefCOCO/+/g、GRefCOCO、Visual Genome、Flickr30k |
| Chart | NVIDIA ChartQA-CoT v3、DVQA、OpenCQA、ChartX QA validation split |
| VQA | GQA、VQAv2、OK-VQA、VizWiz、CogVLM/LLaVA单轮样本 |
| OCR | DocVQA、InfographicVQA、OCRVQA、TextVQA、TextCaps、ST-VQA、SynthDog-en、LLaVAR、DeepForm、Kleister Charity、TabFact |
| GUI | GUI-SD；DeskForge抽10,000例、每episode一次点击 |
| Embodied | VSI-590K静态图、MindCube多视图、LLaVA-3D的20帧QA |

| 专项 | Qwen LR / epochs / max tokens | Gemma LR / epochs / max tokens |
| --- | --- | --- |
| Grounding | 1e-6 / 1 / 10000 | 1e-6 / 1 / 10000 |
| Chart | 1e-5 / 2 / 10000 | 1e-6 / 1 / 39552 |
| VQA | 1e-5 / 2 / 10000 | 1e-6 / 1 / 10000 |
| OCR | 1e-5 / 2 / 16384 | 1e-6 / 1 / 10000 |
| GUI | 2.5e-6 / 1 / 10000 | 2.5e-6 / 1 / 10000 |
| Embodied | 5e-6 / 1 / 10000 | 1e-6 / 1 / 10000 |

Gemma六专家使用AdamW、全局batch64；GUI恒定学习率，其他cosine。卡片未给出同样完整的Qwen优化器/batch细节，不能从Gemma列复制过去。ChartX注明validation split是**训练来源的真实名称**，不静默改成train；是否与对应评测完全无交叠需要进一步核验，不能仅凭来源名称就断言泄漏或无泄漏。

## 指标的三个层级

1. 单域分数是该域所有benchmark等权均值：4 grounding、2 chart、3 VQA、5 OCR、2 GUI、2 embodied，共18项。
2. cross-domain表每行是**同一个checkpoint**在六域及7项通用题的分数；Expert(18)对18项等权，不能对六域均值再简单等权替代。
3. 模型卡摘要逐benchmark选择对应领域专家，因此Qwen68.89→80.85、Gemma55.10→68.70是“领域专家池的对应能力”，不是某一个merged model在全部18项达到这个分数。

## 负迁移比标题更有信息量

Qwen Chart专家在Chart从74.68提高到78.84，但GUI从53.26跌至0.40；其Expert(18)从68.89降到53.90，Common(7)71.69降到67.89。Embodied专家在具身37.73→61.57同时，GUI仅6.10。这样的专家池非常适合检验合并是否真正吸收专项，而不是借基座强项把总分撑高。

Gemma的Chart专家只提高0.25点、GUI专家从4.96到10.65仍很低，不能用相对百分比包装成高可用桌面Agent。Gemma ChartX/ChartQA还有输出上限差异：Base、Chart、Embodied为32768，其他四专家16384；比较时保留预算差异。

UI-Vision按basic/functional/spatial三split等权。四舍五入后的逐项数据重算，可能在最后小数位与作者汇总不同；不为“对齐”而改源数据。

## 使用与启发

套件标Apache-2.0，但Qwen/Gemma及训练数据仍有各自上游约束。这里没有一个新增的通用MoE或新的蚂蚁主干基模，也没有本轮模型推理成绩。本轮只读取卡片、结果与目录，未下载权重、运行SFT或接受新门禁。

> [!insight]
> 合并实验应报告每个独立专家的全域矩阵，再测试合并模型；否则“对应专家成绩平均”很容易被误写成单模型结果。对于Agent能力迁移，特别应把GUI近零、通用能力退化等负迁移作为可解释Finding，而不是只展示训练域提升。

## 官方完整结果表

| Domain | Qwen3.5-9B | Gemma-4-12B-IT |
|:--|--:|--:|
| Grounding | 78.59 → **91.08** (+12.49) | 71.49 → **90.33** (+18.84) |
| Chart | 74.68 → **78.84** (+4.16) | 71.15 → **71.40** (+0.25) |
| VQA | 72.86 → **79.82** (+6.96) | 68.33 → **71.82** (+3.49) |
| OCR | 75.14 → **91.60** (+16.46) | 52.47 → **76.12** (+23.65) |
| GUI | 53.26 → **56.38** (+3.12) | 4.96 → **10.65** (+5.69) |
| Embodied | 37.73 → **61.57** (+23.84) | 43.10 → **57.58** (+14.48) |
| **Average (18)** | 68.89 → **80.85** (+11.96) | 55.10 → **68.70** (+13.60) |

| Expert | Training data |
|:--|:--|
| Grounding | RefCOCO, RefCOCO+, RefCOCOg, GRefCOCO, Visual Genome, Flickr30k |
| Chart | NVIDIA ChartQA-CoT v3, DVQA, OpenCQA, ChartX QA validation split |
| VQA | GQA, VQA v2, OK-VQA, VizWiz, single-turn examples from CogVLM and LLaVA-Instruct |
| OCR | DocVQA, InfographicVQA, OCRVQA, TextVQA, TextCaps, ST-VQA, SynthDog-en, LLaVAR, DeepForm, Kleister Charity, TabFact |
| GUI | GUI-SD and 10,000 DeskForge examples sampled with one click per episode |
| Embodied | Static images from VSI-590K, multiview QA from MindCube and 20-frame QA from LLaVA-3D |

# Cross-domain results

Each row evaluates one checkpoint across all six domains and seven general benchmarks. **Bold** marks each expert’s training domain. Scores are percentages.

Each domain averages its benchmarks equally. **Expert (18)** averages all 18 domain benchmarks for the same checkpoint. **Common (7)** averages the seven general benchmarks separately. The [model card](https://huggingface.co/inclusionAI/MergeBench-VL) uses a different summary across experts, selecting the matching expert for each benchmark.

## Qwen3.5-9B

[Per-benchmark scores (CSV)](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/results/Qwen3.5-9B.csv)

| Checkpoint | Grounding (4) | Chart (2) | VQA (3) | OCR (5) | GUI (2) | Embodied (2) | Expert (18) | Common (7) |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| Base | 78.59 | 74.68 | 72.86 | 75.14 | 53.26 | 37.73 | 68.89 | 71.69 |
| Grounding expert | **91.08** | 76.05 | 70.54 | 76.83 | 53.76 | 35.28 | 71.68 | 70.94 |
| Chart expert | 68.28 | **78.84** | 68.85 | 55.94 | 0.40 | 26.16 | 53.90 | 67.89 |
| VQA expert | 51.20 | 73.38 | **79.82** | 67.83 | 42.06 | 36.84 | 60.44 | 62.40 |
| OCR expert | 46.98 | 73.84 | 66.42 | **91.60** | 46.04 | 38.17 | 64.51 | 63.56 |
| GUI expert | 76.25 | 75.23 | 72.31 | 80.62 | **56.38** | 39.98 | 70.46 | 71.41 |
| Embodied expert | 75.63 | 68.87 | 59.65 | 73.49 | 6.10 | **61.57** | 62.33 | 62.62 |

The Qwen scores follow the paper’s per-benchmark tables, including the original GUI evaluations for the Grounding, Chart, VQA and OCR experts.

## Gemma-4-12B-IT

[Per-benchmark scores (CSV)](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/results/Gemma-4-12B-IT.csv)

| Checkpoint | Grounding (4) | Chart (2) | VQA (3) | OCR (5) | GUI (2) | Embodied (2) | Expert (18) | Common (7) |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| Base | 71.49 | 71.15 | 68.33 | 52.47 | 4.96 | 43.10 | 55.10 | 63.28 |
| Grounding expert | **90.33** | 69.91 | 66.50 | 50.71 | 7.07 | 41.80 | 58.44 | 59.28 |
| Chart expert | 72.04 | **71.40** | 64.15 | 50.70 | 0.44 | 35.57 | 52.72 | 56.08 |
| VQA expert | 64.55 | 68.81 | **71.82** | 48.97 | 1.75 | 40.66 | 52.28 | 57.93 |
| OCR expert | 57.45 | 70.64 | 64.55 | **76.12** | 1.41 | 37.83 | 56.88 | 56.35 |
| GUI expert | 66.06 | 68.13 | 67.14 | 46.09 | **10.65** | 42.38 | 52.13 | 59.66 |
| Embodied expert | 62.74 | 68.82 | 61.81 | 51.44 | 2.18 | **57.58** | 52.82 | 57.85 |

For ChartX and ChartQA, the base model and the Chart and Embodied experts used a 32,768-token output limit. The other four experts used 16,384 tokens. Compare Chart scores across these settings with care.

UI-Vision averages the basic, functional and spatial splits equally. Base and in-domain scores follow the paper’s summary tables. Recomputing averages from rounded benchmark scores can change the last decimal place.

## 官方来源与离线材料

- [Official Expert Suite Model Card](https://huggingface.co/inclusionAI/MergeBench-VL)
- [Official Cross-Domain Results](https://huggingface.co/inclusionAI/MergeBench-VL/blob/main/results/README.md)
- [Official Model Artifact Directory](https://huggingface.co/inclusionAI/MergeBench-VL/tree/main/experts)
- [Official Project and Release Status](https://github.com/inclusionAI/Uni-merge#mergebench-vl)

原始材料、模型卡和图均在同级 `src/`；PDF只保留链接，不下载正文。数字为官方披露，本轮未调用模型或复现实验。

> 📊 相关可视化: [[mergebench_vl_poster_zh.html|中文研究 Poster]]


## 12/25 当前官方表：current_model_card.md

| Domain | Qwen3.5-9B | Gemma-4-12B-IT |
|:--|--:|--:|
| Grounding | 78.59 → **91.08** (+12.49) | 71.49 → **90.33** (+18.84) |
| Chart | 74.68 → **78.84** (+4.16) | 71.15 → **71.40** (+0.25) |
| VQA | 72.86 → **79.82** (+6.96) | 68.33 → **71.82** (+3.49) |
| OCR | 75.14 → **91.60** (+16.46) | 52.47 → **76.12** (+23.65) |
| GUI | 51.69 → **55.85** (+4.16) | 4.96 → **10.65** (+5.69) |
| Embodied | 42.28 → **67.74** (+25.46) | 43.10 → **57.58** (+14.48) |
| **Average (18)** | 69.22 → **81.48** (+12.26) | 55.10 → **68.70** (+13.60) |

| Expert | Training data |
|:--|:--|
| Grounding | RefCOCO, RefCOCO+, RefCOCOg, GRefCOCO, Visual Genome, Flickr30k |
| Chart | NVIDIA ChartQA-CoT v3, DVQA, OpenCQA, ChartX QA validation split |
| VQA | GQA, VQA v2, OK-VQA, VizWiz, single-turn examples from CogVLM and LLaVA-Instruct |
| OCR | DocVQA, InfographicVQA, OCRVQA, TextVQA, TextCaps, ST-VQA, SynthDog-en, LLaVAR, DeepForm, Kleister Charity, TabFact |
| GUI | GUI-SD and 10,000 DeskForge examples sampled with one click per episode |
| Embodied | Static images from VSI-590K, multiview QA from MindCube and 20-frame QA from LLaVA-3D |


## 12/25 当前官方表：current_calibration.md

| Directory | Samples per domain | Total samples | Sampling strategy |
|---|---:|---:|---|
| [1k/](https://huggingface.co/inclusionAI/MergeBench-VL/tree/main/validation_dataset/1k) | 1,024 | 6,144 | Base-wrong, expert-right |
| [3k/](https://huggingface.co/inclusionAI/MergeBench-VL/tree/main/validation_dataset/3k) | 3,000 | 18,000 | Random sampling from training data |
| [qwen_expert_responses_256/](https://huggingface.co/inclusionAI/MergeBench-VL/tree/main/validation_dataset/qwen_expert_responses_256) | 256 | 1,536 | Random sampling from `1k/` with expert-generated responses |


## 12/25 当前官方表：current_results.md

| Checkpoint | Grounding (4) | Chart (2) | VQA (3) | OCR (5) | GUI (2) | Embodied (2) | Expert (18) | Common (7) |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| Base | 78.59 | 74.68 | 72.86 | 75.14 | 51.69 | 42.28 | 69.22 | 71.69 |
| Grounding expert | **91.08** | 76.05 | 70.54 | 76.83 | 53.76 | 41.14 | 72.33 | 70.94 |
| Chart expert | 68.28 | **78.84** | 68.85 | 55.94 | 0.42 | 27.26 | 54.02 | 67.89 |
| VQA expert | 51.20 | 73.38 | **79.82** | 67.83 | 42.22 | 42.49 | 61.09 | 62.40 |
| OCR expert | 46.98 | 73.84 | 66.42 | **91.60** | 45.51 | 43.04 | 65.00 | 63.56 |
| GUI expert | 76.25 | 75.23 | 72.31 | 80.62 | **55.85** | 40.27 | 70.43 | 71.41 |
| Embodied expert | 75.63 | 68.87 | 59.65 | 73.49 | 6.67 | **67.74** | 63.08 | 62.62 |

| Checkpoint | Grounding (4) | Chart (2) | VQA (3) | OCR (5) | GUI (2) | Embodied (2) | Expert (18) | Common (7) |
|:--|--:|--:|--:|--:|--:|--:|--:|--:|
| Base | 71.49 | 71.15 | 68.33 | 52.47 | 4.96 | 43.10 | 55.10 | 63.28 |
| Grounding expert | **90.33** | 69.91 | 66.50 | 50.71 | 7.07 | 41.80 | 58.44 | 59.28 |
| Chart expert | 72.04 | **71.40** | 64.15 | 50.70 | 0.44 | 35.57 | 52.72 | 56.08 |
| VQA expert | 64.55 | 68.81 | **71.82** | 48.97 | 1.75 | 40.66 | 52.28 | 57.93 |
| OCR expert | 57.45 | 70.64 | 64.55 | **76.12** | 1.41 | 37.83 | 56.88 | 56.35 |
| GUI expert | 66.06 | 68.13 | 67.14 | 46.09 | **10.65** | 42.38 | 52.13 | 59.66 |
| Embodied expert | 62.74 | 68.82 | 61.81 | 51.44 | 2.18 | **57.58** | 52.82 | 57.85 |
