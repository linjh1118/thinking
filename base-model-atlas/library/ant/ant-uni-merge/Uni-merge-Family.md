---
title: "Uni-merge — 六个合并模型与无答案校准的取舍"
type: model-note
html_tabs: true
tags: [base-model, ant, specialist, release-watch]
created: 2026-12-24
updated: 2026-12-24
release-date: 2026-12-23
status: read
url: "https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1"
---

> [!important] 2026-12-25 官方资料修订
> 新增0.8B General/DomainMix，同族共八checkpoint。CalibFlow/ModuleFit分别123.87%/123.81% retention，89.31%/91.73% absorption；Base默认thinking不闭合导致零分，增益混有格式恢复，不是纯推理能力差。原六卡为12/23历史表。CalibFlow论文abs已可访问，尚未取得源码全文，不宣称论文精读完成。



# Uni-merge — 六个合并模型与无答案校准的取舍

> [!tldr]
> Uni-merge将同一基座的多个LLM/MLLM专项权重合成一个checkpoint。六个模型是两个专家池 × 三种尺寸，合为一族；“training-free”指不再做梯度训练，不是零数据、零求解或通用能力无损。最值得关注的是专家吸收与通用保留的可解释取舍，而非把超过100%的相对比值当成准确率。

![同基座专家、校准、可选合并方法与单一模型](src/assets/handdrawn-unimerge.png)

## 发布与家族

HF公开事件最早为北京时间 **2026-12-23 15:27:25.970**，9B DomainMix先公开，其余五个checkpoint约24秒内跟进。项目README只标2026-12，不能据此虚构更早日子。全部六个尺寸/专家池变体共用本目录，不当蚂蚁的新通用正代。

| 变体 | 方法 | 校准样本 / 专家 | General Retention | Specialist Absorption | 16K reasoning均值 |
| --- | --- | --- | --- | --- | --- |
| General 2B | CADS-Flow | 192 | 104.91% | 93.39% | 40.04 |
| General 4B | CADS-Flow | 192 | 113.73% | 95.47% | 57.06 |
| General 9B | CADS-Flow | 192 | 101.62% | 102.71% | 69.73 |
| DomainMix 2B | ModuleFit | 256 | 105.48% | 91.47% | 30.91 |
| DomainMix 4B | CADS-Flow | 256 | 110.62% | 98.35% | 54.30 |
| DomainMix 9B | CalibFlow，λ_gen=1，2-pass | 256 + 独立256 general anchor | 101.15% | 99.33% | 59.63 |

前两列比值不是raw score，最后一列是三个不同测试集均分，也不是873题整体加权正确率。方法、专家数量和校准预算同时改变，不能把General与DomainMix的差异全部归因于某个算法。

## 为什么不能直接平均任意模型

输入专家必须共享相同基座结构。General专家池是5个LLM+5个MLLM；DomainMix增加3个垂直LLM和3个垂直MLLM，合计16个。最终仍是单一基座结构，不新增推理时的多专家路由或模型集成开销；离线收集激活、存储多个专家、求解及导出仍消耗资源。

视觉层是否参与合并，与哪些专家能更新视觉层是两个开关。`with-vision`决定是否处理视觉模块；`exclude_text_only`只允许真正的多模态专家更新这些模块，防止文本专家对视觉权重造成不合理干扰。`without-vision`则保留原视觉塔。

## 三种方法的关系

1. **CADS-Flow**：使用专家激活校准的双子空间谱流，侧重处理不同专项更新的冲突，一次求解。General系列的192样本是发布模型配置，不能与工具默认256混为一谈。
2. **CalibFlow**：在CADS-Flow-IRLS上加入通用域Gram正则，目标是相对Base零更新；先做试探求解估计功能残差，再用有界smooth-tanh权重做第二次求解。冻结Base activation carrier可以跨λ配置复用Gram统计。发布9B DomainMix使用λ_gen=1；工具默认0，需要单独general数据才能开启锚点。
3. **ModuleFit**：按linear、attention、FFN、block层级拟合激活，以FP64线性求解。2B DomainMix使用它；不能画成三个算法依次串联，也不能说它和另两种方法成本相同。

官方横幅旧图写18 baselines，现行README逐项列出17种方法；原图原样保存，正文以现行清单为准，不虚构第18项。

工具箱列出17种方法，包含参数平均/Task Arithmetic等data-free基线与使用激活的sample-dependent方法。方法论文仍标coming soon，没有公开arXiv正文；本笔记不把工具README等同完整论文或自行补公式证明。

## 校准数据与评测隔离

只消费训练split的输入提示和图像，剥离答案、assistant、bbox、参考翻译等字段；校准激活不对参考标签优化。自建JSONL验证只能发现格式、重复和明显参考字段，**不能证明语料没有与评测题重叠**，还需独立数据来源与内容去重。

公共注册表包含reasoning/code/OCR/GUI/grounding/translation/medical/general VQA及general anchor等来源；general anchor默认50%文本、50%视觉。默认seed42确定性抽样，输入图必须有效且占位符数量匹配。不要用MATH-500、ScreenSpot或DocVQA-val等holdout给校准“加料”。本轮只读文档，没有下载题包、校准集、权重或运行合并命令。

## 如何读官方指标

Common-8是4个MLLM和4个LLM benchmark的**逐项Merged/Base相对比值的均值**。因此9B DomainMix raw均值74.50→75.14，不等于直接用这两个均值相除所得的101.15；“比值平均”与“平均值比值”不同。4B General raw68.95→75.68，对应相对均值113.73。

Specialist Absorption取确有专家超过Base的benchmark，再比较Merged/MaxPositiveExpert，分象限与整体报告。没有正迁移的任务仍列出，但不进headline均值。2B DomainMix里FLORES200为45.24，低于Base54.16；HumanEval+48.78低于51.83；不能用91.47%吸收率掩盖负迁移。

General-9B的GPQA/MATH/LCB三项均分69.73高于DomainMix59.63，后者增加垂直专家后不是“更多专家就更强”。2B的General40.04也高于DomainMix30.91。DomainMix更适合看覆盖面的变化，而不是将通用推理单项最大化。

## 许可、部署与研究启发

2B/9B主体声明Apache-2.0，部分上游还需CC-BY-4.0署名；**4B继承llamaindex/OCRia-1的Modified OpenRAIL-M限制**，DomainMix还涉及署名条款，不能统一写“Apache随意商用”。完整上游名单与法律说明在src保留，实际使用需按对应checkpoint及上游条款核对。

README给出的显存、分钟级合并和zero inference overhead是作者说明，不是本轮硬件实测；不据此承诺延迟、成本或无损能力。公开结果未提供多随机种子误差条，且方法/样本预算并不完全匹配。

> [!insight]
> 对Agent Training，合并适合在相同基座的独立能力之间做保留/吸收实验，但不是替代轨迹训练的既成结论。设计上应固定专家池、校准来源、样本预算和评测协议，分别报告通用任务、垂直任务、负迁移、许可与离线成本。

## 官方六模型完整数据表

下方逐卡保留专家名单、逐项通用/专项、负迁移、16K推理与合并规格，未以省略号截断。图是对应卡片原图，表中的结果均为作者报告。


### Uni-Merge-Qwen3.5-2B-DomainMix-16in1

![Uni-Merge-Qwen3.5-2B-DomainMix-16in1 官方概览](src/assets/official-Uni-Merge-Qwen3.5-2B-DomainMix-16in1.png)

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 60.80 | **63.12** | **105.48%** (+2.32 pp) |
| LLM General Absorption (4 owners) | — | — | **91.52%** |
| LLM Vertical Absorption (3 owners) | — | — | **90.37%** |
| MLLM General Absorption (2 owners) | — | — | **78.18%** |
| MLLM Vertical Absorption (4 owners) | — | — | **98.90%** |
| Overall Specialist Absorption (13 owners) | — | — | **91.47%** |
| 16K Thinking Reasoning (3-Bench Avg) | 6.09 | **30.91** | **+24.82 pp** |

| Model | Base | Method | Common-8 Ret. | LLM Gen | LLM Vert | MLLM Gen | MLLM Vert | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Uni-Merge-Qwen3.5-9B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) | Qwen3.5-9B | CalibFlow (λ_gen=1.0, 2-Pass) | **101.15%** | 99.73% | 100.19% | 98.76% | 98.92% | **99.33%** | 59.63% |
| [Uni-Merge-Qwen3.5-4B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) | Qwen3.5-4B | CADS-Flow | **110.62%** | 94.11% | 106.71% | 94.77% | 105.66% | **98.35%** | 54.30% |
| **Uni-Merge-Qwen3.5-2B-DomainMix-16in1** *(this repo)* | Qwen3.5-2B | ModuleFit | **105.48%** | 91.52% | 90.37% | 78.18% | 98.90% | **91.47%** | 30.91% |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [empero-ai/Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | Qwen3.5-2B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [allenai/tmax-2b](https://huggingface.co/allenai/tmax-2b) | Qwen3.5-2B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | Qwen3.5-2B | General | LLM | SQL & Code | HumanEval+ |
| [occ-ai/Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | Qwen3.5-2B | General | LLM | General Reasoning | GSM8K |
| [trl-lab/qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | Qwen3.5-2B | General | LLM | Code & Instruction Following | HumanEval+, IFEval |
| [tencent/WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | Qwen3.5-2B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro |
| [typhoon-ai/typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | Qwen3.5-2B | General | MLLM | Thai & Document OCR | ThaiOCRBench, olmOCR-Bench |
| [AminiTech/Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | Qwen3.5-2B | General | MLLM | Document OCR | olmOCR-Bench |
| [infly/Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | Qwen3.5-2B | General | MLLM | Document Parsing | olmOCR-Bench |
| [moganai/MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | Qwen3.5-2B | General | MLLM | Turkish OCR | TurkishOCR-Bench |
| [IndexTeam/Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | Qwen3.5-2B | Vertical | LLM | Multilingual Translation | FLORES-200 |
| [OpenMed/Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | Qwen3.5-2B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [qvac/TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | Qwen3.5-2B | Vertical | LLM | African Languages | AfriMMLU |
| [OpenMed/Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | Qwen3.5-2B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [Alibaba-DAMO-Academy/RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | Qwen3.5-2B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | Qwen3.5-2B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 59.73 | 56.01 | 61.87 | **62.27** | **104.25%** | 111.19% | 100.65% |
| MMMU | MLLM | 36.00 | 38.16 | 47.11 | **43.44** | **120.67%** | 113.83% | 92.21% |
| MMBench-EN | MLLM | 82.30 | 81.52 | 86.80 | **84.90** | **103.16%** | 104.15% | 97.81% |
| HallusionBench | MLLM | 68.03 | 66.55 | 68.66 | **68.66** | **100.92%** | 103.17% | 100.00% |
| IFEval | LLM | 68.02 | 53.53 | 67.84 | 64.14 | 94.29% | 119.81% | 94.55% |
| C-Eval | LLM | 54.09 | 50.89 | 60.03 | **57.73** | **106.74%** | 113.44% | 96.17% |
| ARC-Challenge | LLM | 80.46 | 78.44 | 83.62 | **81.14** | **100.84%** | 103.44% | 97.03% |
| BBH | LLM | 37.78 | 38.91 | 43.26 | **42.67** | **112.95%** | 109.67% | 98.64% |
| **MLLM-4 Average** | MLLM | 61.52 | 60.56 | 66.11 | **64.82** | **107.25%** | 108.08% | 97.67% |
| **LLM-4 Average** | LLM | 60.09 | 55.44 | 63.69 | **61.42** | **103.71%** | 111.59% | 96.60% |
| **Common-8 Average** | **All-8** | **60.80** | **58.00** | **64.90** | **63.12** | **105.48%** | **109.84%** | **97.13%** |

| Model | Category | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-2B (Base)** | Base | 59.73 | 36.00 | 82.30 | 68.03 | 68.02 | 54.09 | 80.46 | 37.78 | 100.00% |
| **Uni-Merge-Qwen3.5-2B-DomainMix-16in1 (Merged)** | Merged | **62.27** | **43.44** | **84.90** | **68.66** | **64.14** | **57.73** | **81.14** | **42.67** | **105.48%** |
| [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | General | 61.40 | 30.33 | 80.60 | 67.19 | 39.19 | 17.09 | 71.67 | 42.52 | 84.32% |
| [tmax-2b](https://huggingface.co/allenai/tmax-2b) | General | 59.60 | 32.00 | 81.30 | 67.93 | 66.17 | 55.20 | 80.89 | 37.78 | 98.40% |
| [qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | General | 54.60 | 34.56 | 78.80 | 66.98 | 57.30 | 54.53 | 74.74 | 38.52 | 95.19% |
| [Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | General | 61.87 | 37.44 | 82.80 | 68.03 | 67.84 | 54.75 | 81.40 | 40.44 | 102.17% |
| [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | General | 60.60 | 32.56 | 81.00 | 67.82 | 63.22 | 56.61 | 81.74 | 38.96 | 99.04% |
| [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | General | 59.73 | 47.11 | 86.60 | 68.14 | 57.67 | 60.03 | 83.62 | 41.93 | 105.87% |
| [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | General | 58.33 | 44.89 | 83.80 | 67.30 | 63.22 | 58.69 | 81.06 | 43.26 | 104.97% |
| [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | General | 52.67 | 43.44 | 82.50 | 68.66 | 19.78 | 57.13 | 79.61 | 37.04 | 92.71% |
| [Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | General | 58.27 | 45.78 | 84.70 | 65.09 | 52.13 | 55.57 | 80.46 | 42.07 | 101.76% |
| [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | General | 49.00 | 31.78 | 74.20 | 62.15 | 39.37 | 40.94 | 74.32 | 34.07 | 83.49% |
| [Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | Vertical | 39.80 | 23.22 | 73.30 | 62.88 | 40.67 | 41.23 | 68.34 | 32.30 | 77.38% |
| [Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | Vertical | — | — | — | — | — | — | — | — | — |
| [TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | Vertical | — | — | — | — | — | — | — | — | — |
| [Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | Vertical | 53.87 | 46.11 | 83.30 | 67.30 | 63.59 | 56.24 | 81.66 | 37.93 | 102.22% |
| [RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | Vertical | 58.33 | 46.89 | 86.80 | 65.72 | 65.80 | 53.57 | 80.20 | 38.96 | 103.57% |
| [WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | Vertical | — | — | — | — | — | — | — | — | — |

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | General | [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 20.70 | 76.04 | **80.97** | +60.27 pp | **106.48%** |
| MMLU | General | [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 33.47 | 68.07 | **65.33** | +31.86 pp | 95.97% |
| HumanEval+ | General | [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 51.83 | 53.66 | 48.78 | -3.05 pp | 90.91% |
| LiveCodeBench (16K) | General | [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 1.71 | 18.86 | **13.71** | +12.00 pp | 72.70% |
| **LLM General Absorption** | **General** | **4 benchmarks** | — | — | — | — | **91.52%** |
| FLORES-200 | Vertical | [Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | 54.16 | 60.55 | 45.24 | -8.92 pp | 74.72% |
| MedMCQA | Vertical | [Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | 47.80 | 48.50 | **51.50** | +3.70 pp | **106.19%** |
| AfriMMLU | Vertical | [TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | 36.40 | 38.80 | 35.00 | -1.40 pp | 90.21% |
| **LLM Vertical Absorption** | **Vertical** | **3 benchmarks** | — | — | — | — | **90.37%** |
| **LLM Combined Absorption (Positive Owners Mean)** | **All LLM** | **7 benchmarks** | — | — | — | — | **91.03%** |
| IFEval † | General | [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | 68.02 | 63.22 | 64.14 | -3.88 pp | 101.46% |
| MedQA † | Vertical | [Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | 57.11 | 55.46 | 56.17 | -0.94 pp | 101.28% |

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| ThaiOCRBench | General | [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | 28.33 | 60.81 | **42.46** | +14.13 pp | 69.82% |
| TurkishOCR-Bench | General | [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | 79.37 | 93.83 | **81.20** | +1.83 pp | 86.54% |
| **MLLM General Absorption** | **General** | **2 benchmarks** | — | — | — | — | **78.18%** |
| VQA-RAD | Vertical | [Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | 49.67 | 54.32 | **56.32** | +6.65 pp | **103.67%** |
| PathVQA | Vertical | [Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | 32.50 | 42.40 | **39.00** | +6.50 pp | 91.98% |
| EmbSpatial | Vertical | [RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | 64.70 | 69.10 | **68.50** | +3.80 pp | 99.13% |
| Chinese-EcomQA | Vertical | [WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | 69.36 | 72.83 | **73.41** | +4.05 pp | **100.79%** |
| **MLLM Vertical Absorption** | **Vertical** | **4 benchmarks** | — | — | — | — | **98.90%** |
| **MLLM Combined Absorption (Positive Owners Mean)** | **All MLLM** | **6 benchmarks** | — | — | — | — | **91.99%** |
| ScreenSpot-Pro † | General | [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | 24.48 | 22.33 | 24.60 | +0.12 pp | 110.17% |
| olmOCR-Bench † | General | [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | 46.96 | 46.67 | 49.56 | +2.60 pp | 106.19% |

| Expert | Category | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | General | LLM | Math & Reasoning | GSM8K | 20.70 | 76.04 | **80.97** | 106.48% | **101.23%** |
|  |  |  |  | MMLU | 33.47 | 68.07 | **65.33** | 95.97% |  |
| [tmax-2b](https://huggingface.co/allenai/tmax-2b) | General | LLM | Code | HumanEval+ | 51.83 | 53.66 | 48.78 | 90.91% | **81.81%** |
|  |  |  |  | LiveCodeBench (16K) | 1.71 | 18.86 | **13.71** | 72.70% |  |
| [qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | General | LLM | SQL & Code | HumanEval+ † | 51.83 | 37.80 | 48.78 | 129.05% | — † |
| [Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | General | LLM | General Reasoning | GSM8K | 20.70 | 63.08 | **80.97** | 128.36% | **128.36%** |
| [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | General | LLM | Code & Instruction Following | HumanEval+ † | 51.83 | 50.00 | 48.78 | 97.56% | — † |
|  |  |  |  | IFEval † | 68.02 | 63.22 | 64.14 | 101.46% |  |
| [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro † | 24.48 | 22.33 | **24.60** | 110.17% | — † |
| [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | General | MLLM | Thai & Document OCR | ThaiOCRBench | 28.33 | 60.81 | **42.46** | 69.82% | **69.82%** |
|  |  |  |  | olmOCR-Bench † | 46.96 | 44.94 | **49.56** | 110.28% |  |
| [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | General | MLLM | Document OCR | olmOCR-Bench † | 46.96 | 46.67 | **49.56** | 106.19% | — † |
| [Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | General | MLLM | Document Parsing | olmOCR-Bench † | 46.96 | 42.46 | **49.56** | 116.72% | — † |
| [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | General | MLLM | Turkish OCR | TurkishOCR-Bench | 79.37 | 93.83 | **81.20** | 86.54% | **86.54%** |
| [Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | Vertical | LLM | Multilingual Translation | FLORES-200 | 54.16 | 60.55 | 45.24 | 74.72% | **74.72%** |
| [Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | Vertical | LLM | Medical & Clinical | MedQA † | 57.11 | 55.46 | 56.17 | 101.28% | **106.19%** |
|  |  |  |  | MedMCQA | 47.80 | 48.50 | **51.50** | 106.19% |  |
| [TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | Vertical | LLM | African Languages | AfriMMLU | 36.40 | 38.80 | 35.00 | 90.21% | **90.21%** |
| [Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | Vertical | MLLM | Medical Multimodal | VQA-RAD | 49.67 | 54.32 | **56.32** | 103.67% | **97.83%** |
|  |  |  |  | PathVQA | 32.50 | 42.40 | **39.00** | 91.98% |  |
| [RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial | 64.70 | 69.10 | **68.50** | 99.13% | **99.13%** |
| [WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA | 69.36 | 72.83 | **73.41** | 100.79% | **100.79%** |

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 4.55 | **21.21** | **+16.66 pp** |
| MATH-500 | 500 | 12.00 | **57.80** | **+45.80 pp** |
| LiveCodeBench | 175 | 1.71 | **13.71** | **+12.00 pp** |
| **3-Bench Average** | **873** | **6.09** | **30.91** | **+24.82 pp** |

| Item | Value |
| :--- | :--- |
| Release series | Domain-Mix 16-in-1 (5+5 General + 3+3 Vertical Primary Release) |
| Base model | [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 16 (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM) |
| Merge algorithm | ModuleFit (block-wise activation reconstruction merging) |
| Calibration budget | 256 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · Single `model.safetensors` file (4.55 GB, 632 tensors) |
| License | Apache-2.0 |

### Uni-Merge-Qwen3.5-2B-General-10in1

![Uni-Merge-Qwen3.5-2B-General-10in1 官方概览](src/assets/official-Uni-Merge-Qwen3.5-2B-General-10in1.png)

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 60.80 | **62.22** | **104.91%** (+1.42 pp) |
| LLM Specialist Absorption (4 owners) | — | — | **94.76%** |
| MLLM Specialist Absorption (2 owners) | — | — | **90.64%** |
| Overall Specialist Absorption (6 owners) | — | — | **93.39%** |
| 16K Thinking Reasoning (3-Bench Avg) | 6.09 | **40.04** | **+33.95 pp** |

| Model | Base | Method | Common-8 Ret. | LLM Abs. | MLLM Abs. | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Uni-Merge-Qwen3.5-9B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) | Qwen3.5-9B | CADS-Flow | **101.62%** | 108.81% | 98.64% | **102.71%** | 69.73% |
| [Uni-Merge-Qwen3.5-4B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) | Qwen3.5-4B | CADS-Flow | **113.73%** | 94.92% | 96.03% | **95.47%** | 57.06% |
| **Uni-Merge-Qwen3.5-2B-General-10in1** *(this repo)* | Qwen3.5-2B | CADS-Flow | **104.91%** | 94.76% | 90.64% | **93.39%** | 40.04% |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
| [empero-ai/Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | Qwen3.5-2B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [allenai/tmax-2b](https://huggingface.co/allenai/tmax-2b) | Qwen3.5-2B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | Qwen3.5-2B | General | LLM | SQL & Code | HumanEval+ |
| [occ-ai/Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | Qwen3.5-2B | General | LLM | General Reasoning | GSM8K |
| [trl-lab/qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | Qwen3.5-2B | General | LLM | Code & Instruction Following | HumanEval+, IFEval |
| [tencent/WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | Qwen3.5-2B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro |
| [typhoon-ai/typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | Qwen3.5-2B | General | MLLM | Thai & Document OCR | ThaiOCRBench, olmOCR-Bench |
| [AminiTech/Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | Qwen3.5-2B | General | MLLM | Document OCR | olmOCR-Bench |
| [infly/Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | Qwen3.5-2B | General | MLLM | Document Parsing | olmOCR-Bench |
| [moganai/MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | Qwen3.5-2B | General | MLLM | Turkish OCR | TurkishOCR-Bench |

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 59.73 | 57.61 | 61.87 | 59.67 | 99.89% | 103.58% | 96.44% |
| MMMU | MLLM | 36.00 | 37.99 | 47.11 | **48.56** | **134.88%** | 127.81% | 103.07% |
| MMBench-EN | MLLM | 82.30 | 81.63 | 86.60 | **85.80** | **104.25%** | 105.11% | 99.08% |
| HallusionBench | MLLM | 68.03 | 66.93 | 68.66 | **69.72** | **102.47%** | 104.16% | 101.54% |
| IFEval | LLM | 68.02 | 52.59 | 67.84 | 52.31 | 76.90% | 99.47% | 77.11% |
| C-Eval | LLM | 54.09 | 51.05 | 60.03 | **57.21** | **105.77%** | 112.05% | 95.30% |
| ARC-Challenge | LLM | 80.46 | 78.95 | 83.62 | **81.57** | **101.38%** | 103.32% | 97.55% |
| BBH | LLM | 37.78 | 39.66 | 43.26 | **42.96** | **113.73%** | 108.33% | 99.31% |
| **MLLM-4 Average** | MLLM | 61.52 | 61.04 | 66.06 | **65.93** | **110.37%** | 110.17% | 100.03% |
| **LLM-4 Average** | LLM | 60.09 | 55.56 | 63.69 | **58.51** | **99.44%** | 105.79% | 92.32% |
| **Common-8 Average** | **All-8** | **60.80** | **58.30** | **64.87** | **62.22** | **104.91%** | **107.98%** | **96.17%** |

| Model | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-2B (Base)** | 59.73 | 36.00 | 82.30 | 68.03 | 68.02 | 54.09 | 80.46 | 37.78 | 100.00% |
| **Uni-Merge-Qwen3.5-2B-General-10in1 (Merged)** | **59.67** | **48.56** | **85.80** | **69.72** | **52.31** | **57.21** | **81.57** | **42.96** | **104.91%** |
| [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 61.40 | 30.33 | 80.60 | 67.19 | 39.19 | 17.09 | 71.67 | 42.52 | 84.32% |
| [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 59.60 | 32.00 | 81.30 | 67.93 | 66.17 | 55.20 | 80.89 | 37.78 | 98.40% |
| [qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | 54.60 | 34.56 | 78.80 | 66.98 | 57.30 | 54.53 | 74.74 | 38.52 | 95.19% |
| [Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | 61.87 | 37.44 | 82.80 | 68.03 | 67.84 | 54.75 | 81.40 | 40.44 | 102.17% |
| [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | 60.60 | 32.56 | 81.00 | 67.82 | 63.22 | 56.61 | 81.74 | 38.96 | 99.04% |
| [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | 59.73 | 47.11 | 86.60 | 68.14 | 57.67 | 60.03 | 83.62 | 41.93 | 105.87% |
| [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | 58.33 | 44.89 | 83.80 | 67.30 | 63.22 | 58.69 | 81.06 | 43.26 | 104.97% |
| [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | 52.67 | 43.44 | 82.50 | 68.66 | 19.78 | 57.13 | 79.61 | 37.04 | 92.71% |
| [Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | 58.27 | 45.78 | 84.70 | 65.09 | 52.13 | 55.57 | 80.46 | 42.07 | 101.76% |
| [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | 49.00 | 31.78 | 74.20 | 62.15 | 39.37 | 40.94 | 74.32 | 34.07 | 83.49% |

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 20.70 | 76.04 | **79.76** | +59.06 pp | **104.89%** |
| MMLU | [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | 33.47 | 68.07 | **69.82** | +36.35 pp | **102.58%** |
| HumanEval+ | [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 51.83 | 53.66 | 48.17 | -3.66 pp | 89.77% |
| LiveCodeBench (16K) | [tmax-2b](https://huggingface.co/allenai/tmax-2b) | 1.71 | 18.86 | **15.43** | +13.71 pp | 81.82% |
| **LLM Absorption (Positive Owners Mean)** | **4 benchmarks** | — | — | — | — | **94.76%** |
| IFEval † | [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | 68.02 | 63.22 | 52.31 | -15.71 pp | 82.74% |

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| ThaiOCRBench | [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | 28.33 | 60.81 | **49.73** | +21.40 pp | 81.78% |
| TurkishOCR-Bench | [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | 79.37 | 93.83 | **93.37** | +14.00 pp | 99.50% |
| **MLLM Absorption (Positive Owners Mean)** | **2 benchmarks** | — | — | — | — | **90.64%** |
| ScreenSpot-Pro † | [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | 24.48 | 22.33 | 22.33 | -2.15 pp | 99.99% |
| olmOCR-Bench † | [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | 46.96 | 46.67 | 49.15 | +2.19 pp | 105.31% |

| Expert | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | LLM | Math & Reasoning | GSM8K | 20.70 | 76.04 | **79.76** | 104.89% | **103.73%** |
|  |  |  | MMLU | 33.47 | 68.07 | **69.82** | 102.58% |  |
| [tmax-2b](https://huggingface.co/allenai/tmax-2b) | LLM | Code | HumanEval+ | 51.83 | 53.66 | 48.17 | 89.77% | **85.80%** |
|  |  |  | LiveCodeBench (16K) | 1.71 | 18.86 | **15.43** | 81.82% |  |
| [qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | LLM | SQL & Code | HumanEval+ † | 51.83 | 37.80 | 48.17 | 127.44% | — † |
| [Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | LLM | General Reasoning | GSM8K | 20.70 | 63.08 | **79.76** | 126.44% | **126.44%** |
| [qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | LLM | Code & Instruction Following | HumanEval+ † | 51.83 | 50.00 | 48.17 | 96.34% | — † |
|  |  |  | IFEval † | 68.02 | 63.22 | 52.31 | 82.74% |  |
| [WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | MLLM | GUI Grounding & OCR | ScreenSpot-Pro † | 24.48 | 22.33 | 22.33 | 99.99% | — † |
| [typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | MLLM | Thai & Document OCR | ThaiOCRBench | 28.33 | 60.81 | **49.73** | 81.78% | **81.78%** |
|  |  |  | olmOCR-Bench † | 46.96 | 44.94 | **49.15** | 109.36% |  |
| [Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | MLLM | Document OCR | olmOCR-Bench † | 46.96 | 46.67 | **49.15** | 105.31% | — † |
| [Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | MLLM | Document Parsing | olmOCR-Bench † | 46.96 | 42.46 | **49.15** | 115.75% | — † |
| [MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | MLLM | Turkish OCR | TurkishOCR-Bench | 79.37 | 93.83 | **93.37** | 99.50% | **99.50%** |

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 4.55 | **38.89** | **+34.34 pp** |
| MATH-500 | 500 | 12.00 | **65.80** | **+53.80 pp** |
| LiveCodeBench | 175 | 1.71 | **15.43** | **+13.71 pp** |
| **3-Bench Average** | **873** | **6.09** | **40.04** | **+33.95 pp** |

| Item | Value |
| :--- | :--- |
| Release series | General-10in1 (General-Domain Primary Release) |
| Base model | [Qwen/Qwen3.5-2B](https://huggingface.co/Qwen/Qwen3.5-2B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 10 (5 General LLM + 5 General MLLM) |
| Merge algorithm | CADS-Flow (training-free activation-calibrated merging) |
| Calibration budget | 192 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · Single `model.safetensors` file (4.55 GB, 632 tensors) |
| License | Apache-2.0 |

### Uni-Merge-Qwen3.5-4B-DomainMix-16in1

![Uni-Merge-Qwen3.5-4B-DomainMix-16in1 官方概览](src/assets/official-Uni-Merge-Qwen3.5-4B-DomainMix-16in1.png)

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 68.95 | **74.09** | **110.62%** (+5.14 pp) |
| LLM General Absorption (4 owners) | — | — | **94.11%** |
| LLM Vertical Absorption (2 owners) | — | — | **106.71%** |
| MLLM General Absorption (4 owners) | — | — | **94.77%** |
| MLLM Vertical Absorption (2 owners) | — | — | **105.66%** |
| Overall Specialist Absorption (12 owners) | — | — | **98.35%** |
| 16K Thinking Reasoning (3-Bench Avg) | 46.50 | **54.30** | **+7.79 pp** |

| Model | Base | Method | Common-8 Ret. | LLM Gen | LLM Vert | MLLM Gen | MLLM Vert | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Uni-Merge-Qwen3.5-9B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1) | Qwen3.5-9B | CalibFlow (λ_gen=1.0, 2-Pass) | **101.15%** | 99.73% | 100.19% | 98.76% | 98.92% | **99.33%** | 59.63% |
| **Uni-Merge-Qwen3.5-4B-DomainMix-16in1** *(this repo)* | Qwen3.5-4B | CADS-Flow | **110.62%** | 94.11% | 106.71% | 94.77% | 105.66% | **98.35%** | 54.30% |
| [Uni-Merge-Qwen3.5-2B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) | Qwen3.5-2B | ModuleFit | **105.48%** | 91.52% | 90.37% | 78.18% | 98.90% | **91.47%** | 30.91% |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [ccore/Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | Qwen3.5-4B | General | LLM | 3D Code & Reasoning | GSM8K, HumanEval+ |
| [empero-ai/Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | Qwen3.5-4B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [h2oai/h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | Qwen3.5-4B | General | LLM | Structured Output | Jev-Decisions |
| [TokenRhythm/NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | Qwen3.5-4B | General | LLM | Tool Use & Code | HumanEval+ |
| [occ-ai/OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | Qwen3.5-4B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [llamaindex/OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [lightonai/LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [numind/NuExtract3](https://huggingface.co/numind/NuExtract3) | Qwen3.5-4B | General | MLLM | Document Extraction | olmOCR-Bench, HR-Bench-4K |
| [tencent/WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | Qwen3.5-4B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro, olmOCR-Bench |
| [inclusionAI/ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | Qwen3.5-4B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |
| [charcot-ai/crs-4b](https://huggingface.co/charcot-ai/crs-4b) | Qwen3.5-4B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | Qwen3.5-4B | Vertical | LLM | African Languages | AfriMMLU |
| [maritaca-ai/S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | Qwen3.5-4B | Vertical | LLM | Portuguese & Academic | BLUEX |
| [adidukrembzuai/MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | Qwen3.5-4B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [YijiaFan/CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | Qwen3.5-4B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | Qwen3.5-4B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 65.87 | 63.26 | 68.67 | **68.07** | **103.34%** | 107.60% | 99.12% |
| MMMU | MLLM | 40.44 | 45.09 | 56.11 | **56.33** | **139.29%** | 124.93% | 100.40% |
| MMBench-EN | MLLM | 87.50 | 83.77 | 90.30 | **89.90** | **102.74%** | 107.32% | 99.56% |
| HallusionBench | MLLM | 66.14 | 65.19 | 72.45 | **74.34** | **112.40%** | 114.03% | 102.61% |
| IFEval | LLM | 82.26 | 71.98 | 81.52 | 75.23 | 91.46% | 104.51% | 92.29% |
| C-Eval | LLM | 69.69 | 69.96 | 75.04 | **73.25** | **105.12%** | 104.71% | 97.62% |
| ARC-Challenge | LLM | 90.78 | 90.65 | 93.09 | **92.75** | **102.16%** | 102.31% | 99.63% |
| BBH | LLM | 48.89 | 48.98 | 53.78 | **62.81** | **128.48%** | 128.26% | 116.80% |
| **MLLM-4 Average** | MLLM | 64.99 | 64.33 | 71.88 | **72.16** | **114.44%** | 113.47% | 100.42% |
| **LLM-4 Average** | LLM | 72.90 | 70.39 | 75.86 | **76.01** | **106.81%** | 109.95% | 101.58% |
| **Common-8 Average** | **All-8** | **68.95** | **67.36** | **73.87** | **74.09** | **110.62%** | **111.71%** | **101.00%** |

| Model | Category | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-4B (Base)** | Base | 65.87 | 40.44 | 87.50 | 66.14 | 82.26 | 69.69 | 90.78 | 48.89 | 100.00% |
| **Uni-Merge-Qwen3.5-4B-DomainMix-16in1 (Merged)** | Merged | **68.07** | **56.33** | **89.90** | **74.34** | **75.23** | **73.25** | **92.75** | **62.81** | **110.62%** |
| [Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | General | 65.20 | 51.67 | 88.30 | 70.98 | 74.49 | 69.54 | 90.87 | 49.78 | 103.40% |
| [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | General | 68.67 | 53.78 | 88.70 | 68.45 | 71.35 | 71.55 | 91.38 | 51.85 | 104.78% |
| [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | General | 59.33 | 52.67 | 65.00 | 69.72 | 79.11 | 75.04 | 88.99 | 48.59 | 100.16% |
| [NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | General | — | 30.22 | 81.90 | 69.61 | 78.19 | 66.20 | 91.04 | 48.30 | 94.67% |
| [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | General | 62.53 | 33.22 | 83.70 | 63.62 | 80.04 | 68.20 | 90.19 | 48.74 | 95.39% |
| [OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | General | — | — | — | — | — | — | — | — | — |
| [LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | General | 59.20 | 39.56 | 84.70 | 50.37 | 68.39 | 69.02 | 90.53 | 47.85 | 92.55% |
| [NuExtract3](https://huggingface.co/numind/NuExtract3) | General | 60.93 | 51.89 | 78.40 | 45.95 | 73.94 | 71.10 | 91.38 | 49.33 | 96.67% |
| [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | General | 62.80 | 56.11 | 90.30 | 72.45 | 74.31 | 74.07 | 93.09 | 53.78 | 107.00% |
| [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | General | 66.93 | 21.11 | 83.70 | 61.30 | 81.52 | 69.54 | 90.36 | 50.52 | 92.99% |
| [crs-4b](https://huggingface.co/charcot-ai/crs-4b) | Vertical | 66.33 | 50.00 | 88.30 | 69.19 | 64.51 | 71.69 | 90.36 | 48.74 | 101.30% |
| [AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | Vertical | — | — | — | — | — | — | — | — | — |
| [S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | Vertical | — | — | — | — | — | — | — | — | — |
| [MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | Vertical | 61.40 | 48.22 | 85.10 | 68.45 | 59.70 | 63.00 | 88.65 | 44.30 | 95.55% |
| [CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | Vertical | 62.53 | 52.67 | 87.10 | 72.24 | 58.23 | 70.58 | 90.96 | 45.93 | 100.02% |
| [WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | Vertical | — | — | — | — | — | — | — | — | — |

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | General | [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 75.36 | 92.42 | **94.01** | +18.65 pp | **101.72%** |
| HumanEval+ | General | [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 77.44 | 78.66 | 68.90 | -8.54 pp | 87.60% |
| MMLU | General | [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 56.98 | 83.51 | **83.02** | +26.04 pp | 99.41% |
| Jev-Decisions | General | [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | 56.00 | 74.80 | **65.60** | +9.60 pp | 87.70% |
| **LLM General Absorption** | **General** | **4 benchmarks** | — | — | — | — | **94.11%** |
| AfriMMLU | Vertical | [AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | 38.80 | 40.00 | **44.00** | +5.20 pp | **110.00%** |
| BLUEX | Vertical | [S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | 67.60 | 70.20 | **72.60** | +5.00 pp | **103.42%** |
| **LLM Vertical Absorption** | **Vertical** | **2 benchmarks** | — | — | — | — | **106.71%** |
| **LLM Combined Absorption (Positive Owners Mean)** | **All LLM** | **6 benchmarks** | — | — | — | — | **98.31%** |
| LiveCodeBench (16K) † | General | [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 28.00 | 22.86 | 30.86 | +2.86 pp | 135.00% |
| MedQA † | Vertical | [crs-4b](https://huggingface.co/charcot-ai/crs-4b) | 81.38 | 11.86 | 77.14 | -4.24 pp | 650.33% |
| MedMCQA † | Vertical | [crs-4b](https://huggingface.co/charcot-ai/crs-4b) | 65.90 | 6.80 | 66.20 | +0.30 pp | 973.53% |

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| olmOCR-Bench | General | [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 44.51 | 54.85 | **47.89** | +3.38 pp | 87.32% |
| HR-Bench-4K | General | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 72.62 | 76.62 | **75.62** | +3.00 pp | 98.69% |
| ZoomBench | General | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 46.56 | 52.96 | **50.95** | +4.38 pp | 96.20% |
| vstar | General | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 79.58 | 83.25 | **80.63** | +1.05 pp | 96.86% |
| **MLLM General Absorption** | **General** | **4 benchmarks** | — | — | — | — | **94.77%** |
| EmbSpatial | Vertical | [CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | 68.60 | 71.50 | **79.60** | +11.00 pp | **111.33%** |
| Chinese-EcomQA | Vertical | [WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | 72.25 | 79.19 | **79.19** | +6.94 pp | **100.00%** |
| **MLLM Vertical Absorption** | **Vertical** | **2 benchmarks** | — | — | — | — | **105.66%** |
| **MLLM Combined Absorption (Positive Owners Mean)** | **All MLLM** | **6 benchmarks** | — | — | — | — | **98.40%** |
| ScreenSpot-Pro † | General | [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 35.42 | 16.82 | 31.82 | -3.60 pp | 189.15% |
| VQA-RAD † | Vertical | [MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | 54.77 | 49.89 | 56.32 | +1.55 pp | 112.89% |
| PathVQA † | Vertical | [MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | 38.10 | 30.40 | 36.50 | -1.60 pp | 120.07% |

| Expert | Category | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | General | LLM | 3D Code & Reasoning | GSM8K | 75.36 | 88.10 | **94.01** | 106.71% | **106.71%** |
|  |  |  |  | HumanEval+ † | 77.44 | 59.15 | 68.90 | 116.49% |  |
| [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | General | LLM | Math & Reasoning | GSM8K | 75.36 | 92.42 | **94.01** | 101.72% | **100.57%** |
|  |  |  |  | MMLU | 56.98 | 83.51 | **83.02** | 99.41% |  |
| [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | General | LLM | Structured Output | Jev-Decisions | 56.00 | 74.80 | **65.60** | 87.70% | **87.70%** |
| [NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | General | LLM | Tool Use & Code | HumanEval+ | 77.44 | 77.44 | 68.90 | 88.98% | **88.98%** |
| [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | General | LLM | Code | HumanEval+ | 77.44 | 78.66 | 68.90 | 87.60% | **87.60%** |
|  |  |  |  | LiveCodeBench (16K) † | 28.00 | 22.86 | **30.86** | 135.00% |  |
| [OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | General | MLLM | Document OCR | olmOCR-Bench | 44.51 | 47.57 | **47.89** | 100.69% | **100.69%** |
| [LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | General | MLLM | Document OCR | olmOCR-Bench | 44.51 | 50.09 | **47.89** | 95.62% | **95.62%** |
| [NuExtract3](https://huggingface.co/numind/NuExtract3) | General | MLLM | Document Extraction | olmOCR-Bench | 44.51 | 45.06 | **47.89** | 106.29% | **105.03%** |
|  |  |  |  | HR-Bench-4K | 72.62 | 72.88 | **75.62** | 103.77% |  |
| [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro † | 35.42 | 16.82 | 31.82 | 189.15% | **87.32%** |
|  |  |  |  | olmOCR-Bench | 44.51 | 54.85 | **47.89** | 87.32% |  |
| [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | General | MLLM | Spatial Reasoning | ZoomBench | 46.56 | 52.96 | **50.95** | 96.20% | **97.25%** |
|  |  |  |  | vstar | 79.58 | 83.25 | **80.63** | 96.86% |  |
|  |  |  |  | HR-Bench-4K | 72.62 | 76.62 | **75.62** | 98.69% |  |
| [crs-4b](https://huggingface.co/charcot-ai/crs-4b) | Vertical | LLM | Medical & Clinical | MedQA † | 81.38 | 11.86 | 77.14 | 650.33% | — † |
|  |  |  |  | MedMCQA † | 65.90 | 6.80 | **66.20** | 973.53% |  |
| [AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | Vertical | LLM | African Languages | AfriMMLU | 38.80 | 40.00 | **44.00** | 110.00% | **110.00%** |
| [S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | Vertical | LLM | Portuguese & Academic | BLUEX | 67.60 | 70.20 | **72.60** | 103.42% | **103.42%** |
| [MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | Vertical | MLLM | Medical Multimodal | VQA-RAD † | 54.77 | 49.89 | **56.32** | 112.89% | — † |
|  |  |  |  | PathVQA † | 38.10 | 30.40 | 36.50 | 120.07% |  |
| [CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial | 68.60 | 71.50 | **79.60** | 111.33% | **111.33%** |
| [WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA | 72.25 | 79.19 | **79.19** | 100.00% | **100.00%** |

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 61.11 | 53.03 | -8.08 pp |
| MATH-500 | 500 | 50.40 | **79.00** | **+28.60 pp** |
| LiveCodeBench | 175 | 28.00 | **30.86** | **+2.86 pp** |
| **3-Bench Average** | **873** | **46.50** | **54.30** | **+7.79 pp** |

| Item | Value |
| :--- | :--- |
| Release series | Domain-Mix 16-in-1 (5+5 General + 3+3 Vertical Primary Release) |
| Base model | [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 16 (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM) |
| Merge algorithm | CADS-Flow (training-free activation-calibrated dual-subspace spectral flow) |
| Calibration budget | 256 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · 2 sharded `safetensors` files (9.32 GB, 738 tensors) |
| License | Other (Modified OpenRAIL-M from llamaindex/OCRia-1 + CC-BY-4.0 attribution; see License section) |

### Uni-Merge-Qwen3.5-4B-General-10in1

![Uni-Merge-Qwen3.5-4B-General-10in1 官方概览](src/assets/official-Uni-Merge-Qwen3.5-4B-General-10in1.png)

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 68.95 | **75.68** | **113.73%** (+6.74 pp) |
| LLM Specialist Absorption (4 owners) | — | — | **94.92%** |
| MLLM Specialist Absorption (4 owners) | — | — | **96.03%** |
| Overall Specialist Absorption (8 owners) | — | — | **95.47%** |
| 16K Thinking Reasoning (3-Bench Avg) | 46.50 | **57.06** | **+10.56 pp** |

| Model | Base | Method | Common-8 Ret. | LLM Abs. | MLLM Abs. | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Uni-Merge-Qwen3.5-9B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1) | Qwen3.5-9B | CADS-Flow | **101.62%** | 108.81% | 98.64% | **102.71%** | 69.73% |
| **Uni-Merge-Qwen3.5-4B-General-10in1** *(this repo)* | Qwen3.5-4B | CADS-Flow | **113.73%** | 94.92% | 96.03% | **95.47%** | 57.06% |
| [Uni-Merge-Qwen3.5-2B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) | Qwen3.5-2B | CADS-Flow | **104.91%** | 94.76% | 90.64% | **93.39%** | 40.04% |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
| [ccore/Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | Qwen3.5-4B | General | LLM | 3D Code & Reasoning | GSM8K, HumanEval+ |
| [empero-ai/Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | Qwen3.5-4B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [h2oai/h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | Qwen3.5-4B | General | LLM | Structured Output | Jev-Decisions |
| [TokenRhythm/NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | Qwen3.5-4B | General | LLM | Tool Use & Code | HumanEval+ |
| [occ-ai/OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | Qwen3.5-4B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [llamaindex/OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [lightonai/LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [numind/NuExtract3](https://huggingface.co/numind/NuExtract3) | Qwen3.5-4B | General | MLLM | Document Extraction | olmOCR-Bench, HR-Bench-4K |
| [tencent/WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | Qwen3.5-4B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro, olmOCR-Bench |
| [inclusionAI/ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | Qwen3.5-4B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 65.87 | 63.20 | 68.67 | **68.07** | **103.34%** | 107.70% | 99.12% |
| MMMU | MLLM | 40.44 | 43.36 | 56.11 | **60.67** | **150.00%** | 139.92% | 108.12% |
| MMBench-EN | MLLM | 87.50 | 82.74 | 90.30 | **90.20** | **103.09%** | 109.01% | 99.89% |
| HallusionBench | MLLM | 66.14 | 63.61 | 72.45 | **74.03** | **111.92%** | 116.39% | 102.18% |
| IFEval | LLM | 82.26 | 75.70 | 81.52 | 76.89 | 93.48% | 101.57% | 94.33% |
| C-Eval | LLM | 69.69 | 70.47 | 75.04 | **74.52** | **106.93%** | 105.74% | 99.30% |
| ARC-Challenge | LLM | 90.78 | 90.87 | 93.09 | **93.69** | **103.20%** | 103.10% | 100.64% |
| BBH | LLM | 48.89 | 49.86 | 53.78 | **67.41** | **137.88%** | 135.19% | 125.34% |
| **MLLM-4 Average** | MLLM | 64.99 | 63.23 | 71.88 | **73.24** | **117.09%** | 118.25% | 102.33% |
| **LLM-4 Average** | LLM | 72.90 | 71.73 | 75.86 | **78.13** | **110.37%** | 111.40% | 104.90% |
| **Common-8 Average** | **All-8** | **68.95** | **67.48** | **73.87** | **75.68** | **113.73%** | **114.83%** | **103.61%** |

| Model | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-4B (Base)** | 65.87 | 40.44 | 87.50 | 66.14 | 82.26 | 69.69 | 90.78 | 48.89 | 100.00% |
| **Uni-Merge-Qwen3.5-4B-General-10in1 (Merged)** | **68.07** | **60.67** | **90.20** | **74.03** | **76.89** | **74.52** | **93.69** | **67.41** | **113.73%** |
| [Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | 65.20 | 51.67 | 88.30 | 70.98 | 74.49 | 69.54 | 90.87 | 49.78 | 103.40% |
| [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 68.67 | 53.78 | 88.70 | 68.45 | 71.35 | 71.55 | 91.38 | 51.85 | 104.78% |
| [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | 59.33 | 52.67 | 65.00 | 69.72 | 79.11 | 75.04 | 88.99 | 48.59 | 100.16% |
| [NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | — | 30.22 | 81.90 | 69.61 | 78.19 | 66.20 | 91.04 | 48.30 | — |
| [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 62.53 | 33.22 | 83.70 | 63.62 | 80.04 | 68.20 | 90.19 | 48.74 | 95.39% |
| [OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | — | — | — | — | — | — | — | — | — |
| [LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | 59.20 | 39.56 | 84.70 | 50.37 | 68.39 | 69.02 | 90.53 | 47.85 | 92.55% |
| [NuExtract3](https://huggingface.co/numind/NuExtract3) | 60.93 | 51.89 | 78.40 | 45.95 | 73.94 | 71.10 | 91.38 | 49.33 | 96.67% |
| [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 62.80 | 56.11 | 90.30 | 72.45 | 74.31 | 74.07 | 93.09 | 53.78 | 107.00% |
| [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 66.93 | 21.11 | 83.70 | 61.30 | 81.52 | 69.54 | 90.36 | 50.52 | 92.99% |

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 75.36 | 92.42 | **94.24** | +18.88 pp | **101.97%** |
| HumanEval+ | [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 77.44 | 78.66 | 68.29 | -9.15 pp | 86.82% |
| MMLU | [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | 56.98 | 83.51 | **80.35** | +23.37 pp | 96.22% |
| Jev-Decisions | [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | 56.00 | 74.80 | **70.80** | +14.80 pp | 94.65% |
| **LLM Absorption (Positive Owners Mean)** | **4 benchmarks** | — | — | — | — | **94.92%** |
| LiveCodeBench (16K) † | [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | 28.00 | 22.86 | 33.71 | +5.71 pp | 147.50% |

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| olmOCR-Bench | [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 44.51 | 54.85 | **48.87** | +4.36 pp | 89.09% |
| HR-Bench-4K | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 72.62 | 76.62 | **74.25** | +1.62 pp | 96.90% |
| ZoomBench | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 46.56 | 52.96 | **52.96** | +6.40 pp | 100.00% |
| vstar | [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | 79.58 | 83.25 | **81.68** | +2.09 pp | 98.11% |
| **MLLM Absorption (Positive Owners Mean)** | **4 benchmarks** | — | — | — | — | **96.03%** |
| ScreenSpot-Pro † | [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | 35.42 | 16.82 | 33.40 | -2.02 pp | 198.55% |

| Expert | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | LLM | 3D Code & Reasoning | GSM8K | 75.36 | 88.10 | **94.24** | 106.97% | **106.97%** |
|  |  |  | HumanEval+ † | 77.44 | 59.15 | 68.29 | 115.46% |  |
| [Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | LLM | Math & Reasoning | GSM8K | 75.36 | 92.42 | **94.24** | 101.97% | **99.09%** |
|  |  |  | MMLU | 56.98 | 83.51 | **80.35** | 96.22% |  |
| [h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | LLM | Structured Output | Jev-Decisions | 56.00 | 74.80 | **70.80** | 94.65% | **94.65%** |
| [NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | LLM | Tool Use & Code | HumanEval+ | 77.44 | 77.44 | 68.29 | 88.19% | **88.19%** |
| [OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | LLM | Code | HumanEval+ | 77.44 | 78.66 | 68.29 | 86.82% | **86.82%** |
|  |  |  | LiveCodeBench (16K) † | 28.00 | 22.86 | **33.71** | 147.50% |  |
| [OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | MLLM | Document OCR | olmOCR-Bench | 44.51 | 47.57 | **48.87** | 102.73% | **102.73%** |
| [LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | MLLM | Document OCR | olmOCR-Bench | 44.51 | 50.09 | **48.87** | 97.56% | **97.56%** |
| [NuExtract3](https://huggingface.co/numind/NuExtract3) | MLLM | Document Extraction | olmOCR-Bench | 44.51 | 45.06 | **48.87** | 108.45% | **105.16%** |
|  |  |  | HR-Bench-4K | 72.62 | 72.88 | **74.25** | 101.88% |  |
| [WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | MLLM | GUI Grounding & OCR | ScreenSpot-Pro † | 35.42 | 16.82 | 33.40 | 198.55% | **89.09%** |
|  |  |  | olmOCR-Bench | 44.51 | 54.85 | **48.87** | 89.09% |  |
| [ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | MLLM | Spatial Reasoning | ZoomBench | 46.56 | 52.96 | **52.96** | 100.00% | **98.34%** |
|  |  |  | vstar | 79.58 | 83.25 | **81.68** | 98.11% |  |
|  |  |  | HR-Bench-4K | 72.62 | 76.62 | **74.25** | 96.90% |  |

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 61.11 | 57.07 | -4.04 pp |
| MATH-500 | 500 | 50.40 | **80.40** | **+30.00 pp** |
| LiveCodeBench | 175 | 28.00 | **33.71** | **+5.71 pp** |
| **3-Bench Average** | **873** | **46.50** | **57.06** | **+10.56 pp** |

| Item | Value |
| :--- | :--- |
| Release series | General-10in1 (General-Domain Primary Release) |
| Base model | [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 10 (5 General LLM + 5 General MLLM) |
| Merge algorithm | CADS-Flow (training-free activation-calibrated merging) |
| Calibration budget | 192 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · 2 sharded `safetensors` files (9.32 GB, 738 tensors) |
| License | Other (Modified OpenRAIL-M from llamaindex/OCRia-1; see License section) |

### Uni-Merge-Qwen3.5-9B-DomainMix-16in1

![Uni-Merge-Qwen3.5-9B-DomainMix-16in1 官方概览](src/assets/official-Uni-Merge-Qwen3.5-9B-DomainMix-16in1.png)

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 74.50 | **75.14** | **101.15%** (+0.64 pp) |
| LLM General Absorption (4 owners) | — | — | **99.73%** |
| LLM Vertical Absorption (3 owners) | — | — | **100.19%** |
| MLLM General Absorption (6 owners) | — | — | **98.76%** |
| MLLM Vertical Absorption (2 owners) | — | — | **98.92%** |
| Overall Specialist Absorption (15 owners) | — | — | **99.33%** |
| 16K Thinking Reasoning (3-Bench Avg) | 46.05 | **59.63** | **+13.58 pp** |

| Model | Base | Method | Common-8 Ret. | LLM Gen | LLM Vert | MLLM Gen | MLLM Vert | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Uni-Merge-Qwen3.5-9B-DomainMix-16in1** *(this repo)* | Qwen3.5-9B | CalibFlow (λ_gen=1.0, 2-Pass) | **101.15%** | 99.73% | 100.19% | 98.76% | 98.92% | **99.33%** | 59.63% |
| [Uni-Merge-Qwen3.5-4B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-DomainMix-16in1) | Qwen3.5-4B | CADS-Flow | **110.62%** | 94.11% | 106.71% | 94.77% | 105.66% | **98.35%** | 54.30% |
| [Uni-Merge-Qwen3.5-2B-DomainMix-16in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-DomainMix-16in1) | Qwen3.5-2B | ModuleFit | **105.48%** | 91.52% | 90.37% | 78.18% | 98.90% | **91.47%** | 30.91% |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [ornith-ai/Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | Qwen3.5-9B | General | LLM | Code & Reasoning | GSM8K, MMLU, HumanEval+, LiveCodeBench (16K) |
| [empero-ai/Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | Qwen3.5-9B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | Qwen3.5-9B | General | LLM | Instruction Following | IFEval |
| [empero-ai/Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | Qwen3.5-9B | General | LLM | General Reasoning | GSM8K, MMLU, IFEval |
| [Tesslate/OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | Qwen3.5-9B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [microsoft/Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro, vstar, olmOCR-Bench |
| [Cloudflare/clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | Qwen3.5-9B | General | MLLM | Structured Output | Jev-Decisions, ScreenSpot-Pro |
| [tencent/UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | Qwen3.5-9B | General | MLLM | OCR & GUI Grounding | olmOCR-Bench, ScreenSpot-Pro |
| [inclusionAI/VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro |
| [inclusionAI/ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | Qwen3.5-9B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |
| [IndexTeam/Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | Qwen3.5-9B | Vertical | LLM | Multilingual Translation | FLORES-200 |
| [FreedomIntelligence/HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | Qwen3.5-9B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | Qwen3.5-9B | Vertical | LLM | African Languages | AfriMMLU |
| [adidukrembzuai/MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | Qwen3.5-9B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [Alibaba-DAMO-Academy/RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | Qwen3.5-9B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | Qwen3.5-9B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 67.53 | 66.20 | 71.67 | **70.53** | **104.44%** | 106.55% | 98.41% |
| MMMU | MLLM | 57.78 | 57.21 | 60.67 | **60.33** | **104.42%** | 105.46% | 99.44% |
| MMBench-EN | MLLM | 89.90 | 88.93 | 90.50 | **90.60** | **100.78%** | 101.88% | 100.11% |
| HallusionBench | MLLM | 74.24 | 73.01 | 76.66 | 74.13 | 99.86% | 101.53% | 96.70% |
| IFEval | LLM | 82.62 | 76.51 | 85.40 | 79.67 | 96.42% | 104.13% | 93.29% |
| C-Eval | LLM | 77.27 | 75.06 | 79.20 | **77.86** | **100.77%** | 103.73% | 98.31% |
| ARC-Challenge | LLM | 94.20 | 94.08 | 95.39 | **94.20** | **100.00%** | 100.13% | 98.75% |
| BBH | LLM | 52.44 | 52.04 | 57.19 | **53.78** | **102.55%** | 103.34% | 94.04% |
| **MLLM-4 Average** | MLLM | 72.36 | 71.34 | 74.88 | **73.90** | **102.37%** | 103.85% | 98.66% |
| **LLM-4 Average** | LLM | 76.63 | 74.42 | 79.30 | **76.38** | **99.94%** | 102.83% | 96.10% |
| **Common-8 Average** | **All-8** | **74.50** | **72.88** | **77.09** | **75.14** | **101.15%** | **103.34%** | **97.38%** |

| Model | Category | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-9B (Base)** | Base | 67.53 | 57.78 | 89.90 | 74.24 | 82.62 | 77.27 | 94.20 | 52.44 | 100.00% |
| **Uni-Merge-Qwen3.5-9B-DomainMix-16in1 (Merged)** | Merged | **70.53** | **60.33** | **90.60** | **74.13** | **79.67** | **77.86** | **94.20** | **53.78** | **101.15%** |
| [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | General | 70.20 | 49.67 | 88.50 | 71.29 | 66.54 | 52.45 | 93.60 | 50.07 | 90.96% |
| [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | General | 68.80 | 57.89 | 90.20 | 73.29 | 82.07 | 78.16 | 94.45 | 52.15 | 100.16% |
| [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | General | 68.67 | 58.67 | 90.30 | 73.61 | 85.40 | 77.64 | 94.37 | 53.33 | 101.07% |
| [Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | General | 66.53 | 58.78 | 89.80 | 70.66 | 83.55 | 76.30 | 94.28 | 54.52 | 99.90% |
| [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | General | 67.53 | 57.78 | 90.10 | 73.61 | 82.07 | 77.19 | 94.37 | 52.44 | 99.85% |
| [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | General | 68.47 | 55.44 | 90.30 | 75.71 | 81.52 | 77.64 | 93.52 | 51.11 | 99.46% |
| [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | General | 45.27 | 59.89 | 90.50 | 73.71 | 80.59 | 78.97 | 94.88 | 57.19 | 97.52% |
| [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | General | 67.80 | 57.22 | 89.50 | 74.45 | 79.67 | 76.89 | 94.11 | 45.63 | 97.77% |
| [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | General | 68.20 | 59.33 | 80.90 | 73.50 | 78.00 | 77.79 | 94.62 | 50.81 | 98.14% |
| [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | General | 68.20 | 58.78 | 90.30 | 72.98 | 82.62 | 77.34 | 94.37 | 54.67 | 100.75% |
| [Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | Vertical | 59.60 | 51.44 | 86.70 | 67.40 | 65.80 | 67.68 | 90.96 | 47.41 | 89.84% |
| [HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | Vertical | 69.60 | 57.44 | 89.70 | 75.08 | 45.10 | 75.93 | 94.37 | 52.00 | 94.45% |
| [AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | Vertical | — | — | — | — | — | — | — | — | — |
| [MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | Vertical | — | 57.89 | 88.20 | 70.24 | — | 77.64 | 93.77 | 52.15 | 98.73% |
| [RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | Vertical | 71.67 | 60.67 | 90.00 | 76.66 | 81.70 | 79.20 | 95.39 | 55.11 | 102.78% |
| [WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | Vertical | — | — | — | — | — | — | — | — | — |

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | General | [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | 69.75 | 94.54 | **95.38** | +25.63 pp | **100.89%** |
| MMLU | General | [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 67.23 | 83.58 | **84.63** | +17.40 pp | **101.26%** |
| LiveCodeBench (16K) | General | [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 26.86 | 37.14 | **38.29** | +11.43 pp | **103.09%** |
| IFEval | General | [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | 82.62 | 85.03 | 79.67 | -2.95 pp | 93.70% |
| **LLM General Absorption** | **General** | **4 benchmarks** | — | — | — | — | **99.73%** |
| FLORES-200 | Vertical | [Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | 60.55 | 63.35 | **62.13** | +1.58 pp | 98.07% |
| MedQA | Vertical | [HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | 85.15 | 86.49 | 81.54 | -3.61 pp | 94.28% |
| AfriMMLU | Vertical | [AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | 41.80 | 46.20 | **50.00** | +8.20 pp | **108.23%** |
| **LLM Vertical Absorption** | **Vertical** | **3 benchmarks** | — | — | — | — | **100.19%** |
| **LLM Combined Absorption (Positive Owners Mean)** | **All LLM** | **7 benchmarks** | — | — | — | — | **99.93%** |
| HumanEval+ † | General | [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | 82.32 | 78.66 | 71.34 | -10.98 pp | 90.69% |
| MedMCQA † | Vertical | [HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | 71.00 | 70.00 | 68.00 | -3.00 pp | 97.14% |

| Benchmark | Category | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :---: | :--- | ---: | ---: | ---: | ---: | ---: |
| ScreenSpot-Pro | General | [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | 41.75 | 46.43 | **46.87** | +5.12 pp | **100.96%** |
| vstar | General | [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | 81.68 | 82.72 | 80.63 | -1.05 pp | 97.47% |
| olmOCR-Bench | General | [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | 49.62 | 53.08 | **50.40** | +0.78 pp | 94.95% |
| Jev-Decisions | General | [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | 55.40 | 65.80 | **66.50** | +11.10 pp | **101.06%** |
| ZoomBench | General | [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 48.70 | 53.08 | **51.66** | +2.96 pp | 97.32% |
| HR-Bench-4K | General | [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 72.62 | 78.00 | **78.63** | +6.00 pp | **100.81%** |
| **MLLM General Absorption** | **General** | **6 benchmarks** | — | — | — | — | **98.76%** |
| EmbSpatial | Vertical | [RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | 70.40 | 81.00 | **81.60** | +11.20 pp | **100.74%** |
| Chinese-EcomQA | Vertical | [WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | 74.57 | 79.77 | **77.46** | +2.89 pp | 97.11% |
| **MLLM Vertical Absorption** | **Vertical** | **2 benchmarks** | — | — | — | — | **98.92%** |
| **MLLM Combined Absorption (Positive Owners Mean)** | **All MLLM** | **8 benchmarks** | — | — | — | — | **98.80%** |
| VQA-RAD † | Vertical | [MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | 59.42 | 52.99 | 58.54 | -0.88 pp | 110.47% |
| PathVQA † | Vertical | [MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | 36.90 | 33.60 | 37.30 | +0.40 pp | 111.01% |

| Expert | Category | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | General | LLM | Code & Reasoning | GSM8K | 69.75 | 94.24 | **95.38** | 101.21% | **101.85%** |
|  |  |  |  | MMLU | 67.23 | 83.58 | **84.63** | 101.26% |  |
|  |  |  |  | HumanEval+ † | 82.32 | 73.17 | 71.34 | 97.50% |  |
|  |  |  |  | LiveCodeBench (16K) | 26.86 | 37.14 | **38.29** | 103.09% |  |
| [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | General | LLM | Math & Reasoning | GSM8K | 69.75 | 94.54 | **95.38** | 100.89% | **101.76%** |
|  |  |  |  | MMLU | 67.23 | 82.46 | **84.63** | 102.64% |  |
| [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | General | LLM | Instruction Following | IFEval | 82.62 | 85.03 | 79.67 | 93.70% | **93.70%** |
| [Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | General | LLM | General Reasoning | GSM8K | 69.75 | 93.56 | **95.38** | 101.95% | **99.80%** |
|  |  |  |  | MMLU | 67.23 | 82.88 | **84.63** | 102.11% |  |
|  |  |  |  | IFEval | 82.62 | 83.55 | 79.67 | 95.36% |  |
| [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | General | LLM | Code | HumanEval+ † | 82.32 | 78.66 | 71.34 | 90.69% | — † |
|  |  |  |  | LiveCodeBench (16K) † | 26.86 | 26.29 | **38.29** | 145.67% |  |
| [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | General | MLLM | GUI Grounding | ScreenSpot-Pro † | 41.75 | 36.37 | **46.87** | 128.87% | **97.14%** |
|  |  |  |  | vstar | 81.68 | 82.72 | 80.63 | 97.47% |  |
|  |  |  |  | olmOCR-Bench | 49.62 | 52.06 | **50.40** | 96.81% |  |
| [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | General | MLLM | Structured Output | Jev-Decisions | 55.40 | 65.80 | **66.50** | 101.06% | **104.86%** |
|  |  |  |  | ScreenSpot-Pro | 41.75 | 43.14 | **46.87** | 108.65% |  |
| [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | General | MLLM | OCR & GUI Grounding | olmOCR-Bench | 49.62 | 53.08 | **50.40** | 94.95% | **94.95%** |
|  |  |  |  | ScreenSpot-Pro † | 41.75 | 38.01 | **46.87** | 123.31% |  |
| [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | General | MLLM | GUI Grounding | ScreenSpot-Pro | 41.75 | 46.43 | **46.87** | 100.96% | **100.96%** |
| [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | General | MLLM | Spatial Reasoning | ZoomBench | 48.70 | 53.08 | **51.66** | 97.32% | **98.74%** |
|  |  |  |  | vstar | 81.68 | 82.20 | 80.63 | 98.09% |  |
|  |  |  |  | HR-Bench-4K | 72.62 | 78.00 | **78.63** | 100.81% |  |
| [Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | Vertical | LLM | Multilingual Translation | FLORES-200 | 60.55 | 63.35 | **62.13** | 98.07% | **98.07%** |
| [HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | Vertical | LLM | Medical & Clinical | MedQA | 85.15 | 86.49 | 81.54 | 94.28% | **94.28%** |
|  |  |  |  | MedMCQA † | 71.00 | 70.00 | 68.00 | 97.14% |  |
| [AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | Vertical | LLM | African Languages | AfriMMLU | 41.80 | 46.20 | **50.00** | 108.23% | **108.23%** |
| [MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | Vertical | MLLM | Medical Multimodal | VQA-RAD † | 59.42 | 52.99 | 58.54 | 110.47% | — † |
|  |  |  |  | PathVQA † | 36.90 | 33.60 | **37.30** | 111.01% |  |
| [RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial | 70.40 | 81.00 | **81.60** | 100.74% | **100.74%** |
| [WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA | 74.57 | 79.77 | **77.46** | 97.11% | **97.11%** |

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 60.10 | 59.60 | -0.50 pp |
| MATH-500 | 500 | 51.20 | **81.00** | **+29.80 pp** |
| LiveCodeBench | 175 | 26.86 | **38.29** | **+11.43 pp** |
| **3-Bench Average** | **873** | **46.05** | **59.63** | **+13.58 pp** |

| Item | Value |
| :--- | :--- |
| Release series | Domain-Mix 16-in-1 (5+5 General + 3+3 Vertical Primary Release) |
| Base model | [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 16 (5 General LLM + 5 General MLLM + 3 Vertical LLM + 3 Vertical MLLM) |
| Merge algorithm | CalibFlow (2-pass activation-calibrated spectral flow with general anchor, λ_gen=1.0, smooth_tanh IRLS) |
| Calibration budget | 256 samples per expert + 256 general anchor samples (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · 5 sharded `safetensors` files (19.31 GB, 775 tensors) |
| License | Apache-2.0 (includes CC-BY-4.0 upstream attribution; see License section) |

### Uni-Merge-Qwen3.5-9B-General-10in1

![Uni-Merge-Qwen3.5-9B-General-10in1 官方概览](src/assets/official-Uni-Merge-Qwen3.5-9B-General-10in1.png)

| Metric | Base | Merged | Score / Gain |
| :--- | ---: | ---: | ---: |
| General Retention (Common-8) | 74.50 | **75.60** | **101.62%** (+1.11 pp) |
| LLM Specialist Absorption (4 owners) | — | — | **108.81%** |
| MLLM Specialist Absorption (6 owners) | — | — | **98.64%** |
| Overall Specialist Absorption (10 owners) | — | — | **102.71%** |
| 16K Thinking Reasoning (3-Bench Avg) | 46.05 | **69.73** | **+23.68 pp** |

| Model | Base | Method | Common-8 Ret. | LLM Abs. | MLLM Abs. | Overall Abs. | 16K 3-Bench Avg |
| :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| **Uni-Merge-Qwen3.5-9B-General-10in1** *(this repo)* | Qwen3.5-9B | CADS-Flow | **101.62%** | 108.81% | 98.64% | **102.71%** | 69.73% |
| [Uni-Merge-Qwen3.5-4B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-4B-General-10in1) | Qwen3.5-4B | CADS-Flow | **113.73%** | 94.92% | 96.03% | **95.47%** | 57.06% |
| [Uni-Merge-Qwen3.5-2B-General-10in1](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-2B-General-10in1) | Qwen3.5-2B | CADS-Flow | **104.91%** | 94.76% | 90.64% | **93.39%** | 40.04% |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
| [ornith-ai/Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | Qwen3.5-9B | General | LLM | Code & Reasoning | GSM8K, MMLU, HumanEval+, LiveCodeBench (16K) |
| [empero-ai/Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | Qwen3.5-9B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | Qwen3.5-9B | General | LLM | Instruction Following | IFEval |
| [empero-ai/Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | Qwen3.5-9B | General | LLM | General Reasoning | GSM8K, MMLU, IFEval |
| [Tesslate/OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | Qwen3.5-9B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [microsoft/Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro, vstar, olmOCR-Bench |
| [Cloudflare/clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | Qwen3.5-9B | General | MLLM | Structured Output | Jev-Decisions, ScreenSpot-Pro |
| [tencent/UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | Qwen3.5-9B | General | MLLM | OCR & GUI Grounding | olmOCR-Bench, ScreenSpot-Pro |
| [inclusionAI/VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro |
| [inclusionAI/ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | Qwen3.5-9B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |

| Benchmark | Modality | Base | Expert Mean | Best Expert | Merged | Retention (M/B) | Abs. (M/Mean) | Abs. (M/Best) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MMStar | MLLM | 67.53 | 65.97 | 70.20 | **70.80** | **104.84%** | 107.33% | 100.85% |
| MMMU | MLLM | 57.78 | 57.34 | 59.89 | **59.56** | **103.08%** | 103.85% | 99.44% |
| MMBench-EN | MLLM | 89.90 | 89.04 | 90.50 | **90.70** | **100.89%** | 101.86% | 100.22% |
| HallusionBench | MLLM | 74.24 | 73.28 | 75.71 | 73.82 | 99.43% | 100.73% | 97.50% |
| IFEval | LLM | 82.62 | 80.20 | 85.40 | **84.47** | **102.24%** | 105.32% | 98.91% |
| C-Eval | LLM | 77.27 | 75.04 | 78.97 | **78.01** | **100.96%** | 103.96% | 98.78% |
| ARC-Challenge | LLM | 94.20 | 94.26 | 94.88 | **94.28** | **100.09%** | 100.03% | 99.37% |
| BBH | LLM | 52.44 | 52.19 | 57.19 | **53.19** | **101.41%** | 101.90% | 93.00% |
| **MLLM-4 Average** | MLLM | 72.36 | 71.41 | 74.08 | **73.72** | **102.06%** | 103.44% | 99.50% |
| **LLM-4 Average** | LLM | 76.63 | 75.42 | 79.11 | **77.49** | **101.18%** | 102.80% | 97.52% |
| **Common-8 Average** | **All-8** | **74.50** | **73.42** | **76.59** | **75.60** | **101.62%** | **103.12%** | **98.51%** |

| Model | MMStar | MMMU | MMBench-EN | HallusionBench | IFEval | C-Eval | ARC-Challenge | BBH | Retention |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.5-9B (Base)** | 67.53 | 57.78 | 89.90 | 74.24 | 82.62 | 77.27 | 94.20 | 52.44 | 100.00% |
| **Uni-Merge-Qwen3.5-9B-General-10in1 (Merged)** | **70.80** | **59.56** | **90.70** | **73.82** | **84.47** | **78.01** | **94.28** | **53.19** | **101.62%** |
| [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 70.20 | 49.67 | 88.50 | 71.29 | 66.54 | 52.45 | 93.60 | 50.07 | 90.96% |
| [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | 68.80 | 57.89 | 90.20 | 73.29 | 82.07 | 78.16 | 94.45 | 52.15 | 100.16% |
| [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | 68.67 | 58.67 | 90.30 | 73.61 | 85.40 | 77.64 | 94.37 | 53.33 | 101.07% |
| [Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | 66.53 | 58.78 | 89.80 | 70.66 | 83.55 | 76.30 | 94.28 | 54.52 | 99.90% |
| [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | 67.53 | 57.78 | 90.10 | 73.61 | 82.07 | 77.19 | 94.37 | 52.44 | 99.85% |
| [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | 68.47 | 55.44 | 90.30 | 75.71 | 81.52 | 77.64 | 93.52 | 51.11 | 99.46% |
| [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | 45.27 | 59.89 | 90.50 | 73.71 | 80.59 | 78.97 | 94.88 | 57.19 | 97.52% |
| [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | 67.80 | 57.22 | 89.50 | 74.45 | 79.67 | 76.89 | 94.11 | 45.63 | 97.77% |
| [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | 68.20 | 59.33 | 80.90 | 73.50 | 78.00 | 77.79 | 94.62 | 50.81 | 98.14% |
| [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 68.20 | 58.78 | 90.30 | 72.98 | 82.62 | 77.34 | 94.37 | 54.67 | 100.75% |

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| GSM8K | [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | 69.75 | 94.54 | **96.06** | +26.31 pp | **101.60%** |
| MMLU | [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 67.23 | 83.58 | **86.53** | +19.30 pp | **103.53%** |
| LiveCodeBench (16K) | [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | 26.86 | 37.14 | **48.57** | +21.71 pp | **130.77%** |
| IFEval | [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | 82.62 | 85.03 | **84.47** | +1.85 pp | 99.35% |
| **LLM Absorption (Positive Owners Mean)** | **4 benchmarks** | — | — | — | — | **108.81%** |
| HumanEval+ † | [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | 82.32 | 78.66 | 73.78 | -8.54 pp | 93.80% |

| Benchmark | Best Specialist (Owner) | Base | Best Expert | Merged | Δ vs Base | Absorption (M/E) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| ScreenSpot-Pro | [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | 41.75 | 46.43 | **45.67** | +3.92 pp | 98.37% |
| vstar | [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | 81.68 | 82.72 | **83.77** | +2.09 pp | **101.27%** |
| olmOCR-Bench | [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | 49.62 | 53.08 | **52.40** | +2.78 pp | 98.72% |
| Jev-Decisions | [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | 55.40 | 65.80 | **61.00** | +5.60 pp | 92.71% |
| ZoomBench | [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 48.70 | 53.08 | **52.49** | +3.79 pp | 98.88% |
| HR-Bench-4K | [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | 72.62 | 78.00 | **79.50** | +6.88 pp | **101.92%** |
| **MLLM Absorption (Positive Owners Mean)** | **6 benchmarks** | — | — | — | — | **98.64%** |

| Expert | Modality | Domain | Benchmark | Base | Expert | Merged | Bench Abs. (M/E) | Expert Avg Abs. |
| :--- | :---: | :--- | :--- | ---: | ---: | ---: | ---: | ---: |
| [Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | LLM | Code & Reasoning | GSM8K | 69.75 | 94.24 | **96.06** | 101.93% | **112.07%** |
|  |  |  | MMLU | 67.23 | 83.58 | **86.53** | 103.53% |  |
|  |  |  | HumanEval+ † | 82.32 | 73.17 | 73.78 | 100.83% |  |
|  |  |  | LiveCodeBench (16K) | 26.86 | 37.14 | **48.57** | 130.77% |  |
| [Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | LLM | Math & Reasoning | GSM8K | 69.75 | 94.54 | **96.06** | 101.60% | **103.27%** |
|  |  |  | MMLU | 67.23 | 82.46 | **86.53** | 104.94% |  |
| [Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | LLM | Instruction Following | IFEval | 82.62 | 85.03 | **84.47** | 99.35% | **99.35%** |
| [Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | LLM | General Reasoning | GSM8K | 69.75 | 93.56 | **96.06** | 102.67% | **102.72%** |
|  |  |  | MMLU | 67.23 | 82.88 | **86.53** | 104.40% |  |
|  |  |  | IFEval | 82.62 | 83.55 | **84.47** | 101.10% |  |
| [OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | LLM | Code | HumanEval+ † | 82.32 | 78.66 | 73.78 | 93.80% | — † |
|  |  |  | LiveCodeBench (16K) † | 26.86 | 26.29 | **48.57** | 184.78% |  |
| [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | MLLM | GUI Grounding | ScreenSpot-Pro † | 41.75 | 36.37 | **45.67** | 125.56% | **100.96%** |
|  |  |  | vstar | 81.68 | 82.72 | **83.77** | 101.27% |  |
|  |  |  | olmOCR-Bench | 49.62 | 52.06 | **52.40** | 100.65% |  |
| [clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | MLLM | Structured Output | Jev-Decisions | 55.40 | 65.80 | **61.00** | 92.71% | **99.28%** |
|  |  |  | ScreenSpot-Pro | 41.75 | 43.14 | **45.67** | 105.86% |  |
| [UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | MLLM | OCR & GUI Grounding | olmOCR-Bench | 49.62 | 53.08 | **52.40** | 98.72% | **98.72%** |
|  |  |  | ScreenSpot-Pro † | 41.75 | 38.01 | **45.67** | 120.15% |  |
| [VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | MLLM | GUI Grounding | ScreenSpot-Pro | 41.75 | 46.43 | **45.67** | 98.37% | **98.37%** |
| [ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | MLLM | Spatial Reasoning | ZoomBench | 48.70 | 53.08 | **52.49** | 98.88% | **100.91%** |
|  |  |  | vstar | 81.68 | 82.20 | **83.77** | 101.91% |  |
|  |  |  | HR-Bench-4K | 72.62 | 78.00 | **79.50** | 101.92% |  |

| Benchmark | Samples | Base | Merged | Δ vs Base |
| :--- | ---: | ---: | ---: | ---: |
| GPQA-Diamond | 198 | 60.10 | **73.23** | **+13.13 pp** |
| MATH-500 | 500 | 51.20 | **87.40** | **+36.20 pp** |
| LiveCodeBench | 175 | 26.86 | **48.57** | **+21.71 pp** |
| **3-Bench Average** | **873** | **46.05** | **69.73** | **+23.68 pp** |

| Item | Value |
| :--- | :--- |
| Release series | General-10in1 (General-Domain Primary Release) |
| Base model | [Qwen/Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) |
| Architecture | `Qwen3_5ForConditionalGeneration` |
| Merged experts | 10 (5 General LLM + 5 General MLLM) |
| Merge algorithm | CADS-Flow (training-free activation-calibrated merging) |
| Calibration budget | 192 samples per expert (vision + language; text-only experts excluded from vision modules) |
| Precision & weights | BF16 · 5 sharded `safetensors` files (19.31 GB, 775 tensors) |
| License | Apache-2.0 |

## 官方来源与离线材料

- [Official Domain-Mix Model Card](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-DomainMix-16in1)
- [Official General Model Card](https://huggingface.co/inclusionAI/Uni-Merge-Qwen3.5-9B-General-10in1)
- [Official Project Page](https://www.inclusion-ai.org/Uni-merge/)
- [Official Toolkit and Method Documentation](https://github.com/inclusionAI/Uni-merge)

原始材料、模型卡和图均在同级 `src/`；PDF只保留链接，不下载正文。数字为官方披露，本轮未调用模型或复现实验。

> 📊 相关可视化: [[uni_merge_poster_zh.html|中文研究 Poster]]


## 12/25 当前官方表：card-inclusionAI--Uni-Merge-Qwen3.5-2B-DomainMix-16in1.md

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMMU | 36.00 | **43.44** | **+7.44** |
| BBH | 37.78 | **42.67** | **+4.89** |
| C-Eval | 54.09 | **57.73** | **+3.64** |
| MMBench-EN | 82.30 | **84.90** | **+2.60** |
| MMStar | 59.73 | **62.27** | **+2.54** |
| ARC-Challenge | 80.46 | **81.14** | **+0.68** |
| HallusionBench | 68.03 | **68.66** | **+0.63** |
| **Common-8 Improved Avg (7 benchmarks)** | **59.77** | **62.97** | **+3.20** |

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 20.70 | **80.97** | **+60.27** |
|  | MMLU | 33.47 | **65.33** | **+31.86** |
| **LLM Vertical** | MedMCQA | 47.80 | **51.50** | **+3.70** |
| **MLLM General** | ThaiOCRBench | 28.33 | **42.46** | **+14.13** |
|  | olmOCR-Bench | 46.96 | **49.56** | **+2.60** |
|  | TurkishOCR-Bench | 79.37 | **81.20** | **+1.83** |
|  | ScreenSpot-Pro | 24.48 | **24.60** | **+0.12** |
| **MLLM Vertical** | VQA-RAD | 49.67 | **56.32** | **+6.65** |
|  | PathVQA | 32.50 | **39.00** | **+6.50** |
|  | Chinese-EcomQA | 69.36 | **73.41** | **+4.05** |
|  | EmbSpatial | 64.70 | **68.50** | **+3.80** |
| **16K Thinking** | MATH-500 | 12.00 | **57.80** | **+45.80** |
|  | GPQA-Diamond | 4.55 | **21.21** | **+16.66** |
|  | LiveCodeBench | 1.71 | **13.71** | **+12.00** |
| **Specialist Improved Avg** | **14 benchmarks** | **36.83** | **51.83** | **+15.00** |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [empero-ai/Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | Qwen3.5-2B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [allenai/tmax-2b](https://huggingface.co/allenai/tmax-2b) | Qwen3.5-2B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | Qwen3.5-2B | General | LLM | SQL & Code | HumanEval+ |
| [occ-ai/Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | Qwen3.5-2B | General | LLM | General Reasoning | GSM8K |
| [trl-lab/qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | Qwen3.5-2B | General | LLM | Code & Instruction Following | HumanEval+, IFEval |
| [tencent/WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | Qwen3.5-2B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro |
| [typhoon-ai/typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | Qwen3.5-2B | General | MLLM | Thai & Document OCR | ThaiOCRBench, olmOCR-Bench |
| [AminiTech/Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | Qwen3.5-2B | General | MLLM | Document OCR | olmOCR-Bench |
| [infly/Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | Qwen3.5-2B | General | MLLM | Document Parsing | olmOCR-Bench |
| [moganai/MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | Qwen3.5-2B | General | MLLM | Turkish OCR | TurkishOCR-Bench |
| [IndexTeam/Index-Translate-2B](https://huggingface.co/IndexTeam/Index-Translate-2B) | Qwen3.5-2B | Vertical | LLM | Multilingual Translation | FLORES-200 |
| [OpenMed/Qwen3.5-2B-WSP-Clinical](https://huggingface.co/OpenMed/Qwen3.5-2B-WSP-Clinical) | Qwen3.5-2B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [qvac/TranslatePsy-AfriSLM-2B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-2B) | Qwen3.5-2B | Vertical | LLM | African Languages | AfriMMLU |
| [OpenMed/Qwen3.5-2B-MedVL](https://huggingface.co/OpenMed/Qwen3.5-2B-MedVL) | Qwen3.5-2B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [Alibaba-DAMO-Academy/RynnBrain1.1-2B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-2B) | Qwen3.5-2B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-2B](https://huggingface.co/tencent/WeMM-Ecom-2B) | Qwen3.5-2B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **105.48%** (`60.80 → 63.12`, `+2.32`) |
| **Specialist Benchmarks** | LLM General Absorption | **91.52%** |
|  | LLM Vertical Absorption | **90.37%** |
|  | MLLM General Absorption | **78.18%** |
|  | MLLM Vertical Absorption | **98.90%** |
|  | Overall Specialist Absorption | **91.47%** |


## 12/25 当前官方表：card-inclusionAI--Uni-Merge-Qwen3.5-4B-DomainMix-16in1.md

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMMU | 40.44 | **56.33** | **+15.89** |
| BBH | 48.89 | **62.81** | **+13.92** |
| HallusionBench | 66.14 | **74.34** | **+8.20** |
| C-Eval | 69.69 | **73.25** | **+3.56** |
| MMBench-EN | 87.50 | **89.90** | **+2.40** |
| MMStar | 65.87 | **68.07** | **+2.20** |
| ARC-Challenge | 90.78 | **92.75** | **+1.97** |
| **Common-8 Improved Avg (7 benchmarks)** | **67.04** | **73.92** | **+6.88** |

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | MMLU | 56.98 | **83.02** | **+26.04** |
|  | GSM8K | 75.36 | **94.01** | **+18.65** |
|  | Jev-Decisions | 56.00 | **65.60** | **+9.60** |
| **LLM Vertical** | AfriMMLU | 38.80 | **44.00** | **+5.20** |
|  | BLUEX | 67.60 | **72.60** | **+5.00** |
|  | MedMCQA | 65.90 | **66.20** | **+0.30** |
| **MLLM General** | ZoomBench | 46.56 | **50.95** | **+4.39** |
|  | olmOCR-Bench | 44.51 | **47.89** | **+3.38** |
|  | HR-Bench-4K | 72.62 | **75.62** | **+3.00** |
|  | vstar | 79.58 | **80.63** | **+1.05** |
| **MLLM Vertical** | EmbSpatial | 68.60 | **79.60** | **+11.00** |
|  | Chinese-EcomQA | 72.25 | **79.19** | **+6.94** |
|  | VQA-RAD | 54.77 | **56.32** | **+1.55** |
| **16K Thinking** | MATH-500 | 50.40 | **79.00** | **+28.60** |
|  | LiveCodeBench | 28.00 | **30.86** | **+2.86** |
| **Specialist Improved Avg** | **15 benchmarks** | **58.53** | **67.03** | **+8.50** |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [ccore/Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | Qwen3.5-4B | General | LLM | 3D Code & Reasoning | GSM8K, HumanEval+ |
| [empero-ai/Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | Qwen3.5-4B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [h2oai/h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | Qwen3.5-4B | General | LLM | Structured Output | Jev-Decisions |
| [TokenRhythm/NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | Qwen3.5-4B | General | LLM | Tool Use & Code | HumanEval+ |
| [occ-ai/OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | Qwen3.5-4B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [llamaindex/OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [lightonai/LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [numind/NuExtract3](https://huggingface.co/numind/NuExtract3) | Qwen3.5-4B | General | MLLM | Document Extraction | olmOCR-Bench, HR-Bench-4K |
| [tencent/WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | Qwen3.5-4B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro, olmOCR-Bench |
| [inclusionAI/ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | Qwen3.5-4B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |
| [charcot-ai/crs-4b](https://huggingface.co/charcot-ai/crs-4b) | Qwen3.5-4B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-4B-50Langs-Instruct-v1) | Qwen3.5-4B | Vertical | LLM | African Languages | AfriMMLU |
| [maritaca-ai/S5-nano](https://huggingface.co/maritaca-ai/S5-nano) | Qwen3.5-4B | Vertical | LLM | Portuguese & Academic | BLUEX |
| [adidukrembzuai/MedChain-R1-4B](https://huggingface.co/adidukrembzuai/MedChain-R1-4B) | Qwen3.5-4B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [YijiaFan/CaPtain-4B](https://huggingface.co/YijiaFan/CaPtain-4B) | Qwen3.5-4B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-4B](https://huggingface.co/tencent/WeMM-Ecom-4B) | Qwen3.5-4B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **110.62%** (`68.95 → 74.09`, `+5.14`) |
| **Specialist Benchmarks** | LLM General Absorption | **94.11%** |
|  | LLM Vertical Absorption | **106.71%** |
|  | MLLM General Absorption | **94.77%** |
|  | MLLM Vertical Absorption | **105.66%** |
|  | Overall Specialist Absorption | **98.35%** |


## 12/25 当前官方表：card-inclusionAI--Uni-Merge-Qwen3.5-4B-General-10in1.md

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMMU | 40.44 | **60.67** | **+20.23** |
| BBH | 48.89 | **67.41** | **+18.52** |
| HallusionBench | 66.14 | **74.03** | **+7.89** |
| C-Eval | 69.69 | **74.52** | **+4.83** |
| ARC-Challenge | 90.78 | **93.69** | **+2.91** |
| MMBench-EN | 87.50 | **90.20** | **+2.70** |
| MMStar | 65.87 | **68.07** | **+2.20** |
| **Common-8 Improved Avg (7 benchmarks)** | **67.04** | **75.51** | **+8.47** |

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | MMLU | 56.98 | **80.35** | **+23.37** |
|  | GSM8K | 75.36 | **94.24** | **+18.88** |
|  | Jev-Decisions | 56.00 | **70.80** | **+14.80** |
| **MLLM General** | ZoomBench | 46.56 | **52.96** | **+6.40** |
|  | olmOCR-Bench | 44.51 | **48.87** | **+4.36** |
|  | vstar | 79.58 | **81.68** | **+2.10** |
|  | HR-Bench-4K | 72.62 | **74.25** | **+1.63** |
| **16K Thinking** | MATH-500 | 50.40 | **80.40** | **+30.00** |
|  | LiveCodeBench | 28.00 | **33.71** | **+5.71** |
| **Specialist Improved Avg** | **9 benchmarks** | **56.67** | **68.58** | **+11.92** |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
| [ccore/Qwen3.5-4B-3D-Coder](https://huggingface.co/ccore/Qwen3.5-4B-3D-Coder) | Qwen3.5-4B | General | LLM | 3D Code & Reasoning | GSM8K, HumanEval+ |
| [empero-ai/Qwen3.8-4B-Distill](https://huggingface.co/empero-ai/Qwen3.8-4B-Distill) | Qwen3.5-4B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [h2oai/h2o-lightning-4b](https://huggingface.co/h2oai/h2o-lightning-4b) | Qwen3.5-4B | General | LLM | Structured Output | Jev-Decisions |
| [TokenRhythm/NeoHorse-1-4B](https://huggingface.co/TokenRhythm/NeoHorse-1-4B) | Qwen3.5-4B | General | LLM | Tool Use & Code | HumanEval+ |
| [occ-ai/OCC-4B](https://huggingface.co/occ-ai/OCC-4B) | Qwen3.5-4B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [llamaindex/OCRia-1](https://huggingface.co/llamaindex/OCRia-1) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [lightonai/LightOnOCR-3-4B](https://huggingface.co/lightonai/LightOnOCR-3-4B) | Qwen3.5-4B | General | MLLM | Document OCR | olmOCR-Bench |
| [numind/NuExtract3](https://huggingface.co/numind/NuExtract3) | Qwen3.5-4B | General | MLLM | Document Extraction | olmOCR-Bench, HR-Bench-4K |
| [tencent/WePocketModel1.0-4B](https://huggingface.co/tencent/WePocketModel1.0-4B) | Qwen3.5-4B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro, olmOCR-Bench |
| [inclusionAI/ZoomGain-4B](https://huggingface.co/inclusionAI/ZoomGain-4B) | Qwen3.5-4B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **113.73%** (`68.95 → 75.68`, `+6.73`) |
| **Specialist Benchmarks** | LLM General Absorption | **94.92%** |
|  | MLLM General Absorption | **96.03%** |
|  | Overall Specialist Absorption | **95.47%** |


## 12/25 当前官方表：card-inclusionAI--Uni-Merge-Qwen3.5-2B-General-10in1.md

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMMU | 36.00 | **48.56** | **+12.56** |
| BBH | 37.78 | **42.96** | **+5.18** |
| MMBench-EN | 82.30 | **85.80** | **+3.50** |
| C-Eval | 54.09 | **57.21** | **+3.12** |
| HallusionBench | 68.03 | **69.72** | **+1.69** |
| ARC-Challenge | 80.46 | **81.57** | **+1.11** |
| **Common-8 Improved Avg (6 benchmarks)** | **59.78** | **64.30** | **+4.53** |

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 20.70 | **79.76** | **+59.06** |
|  | MMLU | 33.47 | **69.82** | **+36.35** |
| **MLLM General** | ThaiOCRBench | 28.33 | **49.73** | **+21.40** |
|  | TurkishOCR-Bench | 79.37 | **93.37** | **+14.00** |
|  | olmOCR-Bench | 46.96 | **49.15** | **+2.19** |
| **16K Thinking** | MATH-500 | 12.00 | **65.80** | **+53.80** |
|  | GPQA-Diamond | 4.55 | **38.89** | **+34.34** |
|  | LiveCodeBench | 1.71 | **15.43** | **+13.72** |
| **Specialist Improved Avg** | **8 benchmarks** | **28.39** | **57.74** | **+29.36** |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
| [empero-ai/Qwen3.8-2B-Distill](https://huggingface.co/empero-ai/Qwen3.8-2B-Distill) | Qwen3.5-2B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [allenai/tmax-2b](https://huggingface.co/allenai/tmax-2b) | Qwen3.5-2B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B](https://huggingface.co/AlioLeuchtmann/qwen-3.5-sql-27B-Distill-2B) | Qwen3.5-2B | General | LLM | SQL & Code | HumanEval+ |
| [occ-ai/Qwen3.5-2B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-2B-Unloop) | Qwen3.5-2B | General | LLM | General Reasoning | GSM8K |
| [trl-lab/qwen3.5-2b-grpo-sqale](https://huggingface.co/trl-lab/qwen3.5-2b-grpo-sqale) | Qwen3.5-2B | General | LLM | Code & Instruction Following | HumanEval+, IFEval |
| [tencent/WePocketModel1.0-2B](https://huggingface.co/tencent/WePocketModel1.0-2B) | Qwen3.5-2B | General | MLLM | GUI Grounding & OCR | ScreenSpot-Pro |
| [typhoon-ai/typhoon-ocr2-2b](https://huggingface.co/typhoon-ai/typhoon-ocr2-2b) | Qwen3.5-2B | General | MLLM | Thai & Document OCR | ThaiOCRBench, olmOCR-Bench |
| [AminiTech/Soma-1X-lite](https://huggingface.co/AminiTech/Soma-1X-lite) | Qwen3.5-2B | General | MLLM | Document OCR | olmOCR-Bench |
| [infly/Infinity-Parser2-Flash](https://huggingface.co/infly/Infinity-Parser2-Flash) | Qwen3.5-2B | General | MLLM | Document Parsing | olmOCR-Bench |
| [moganai/MoganOCR-TR](https://huggingface.co/moganai/MoganOCR-TR) | Qwen3.5-2B | General | MLLM | Turkish OCR | TurkishOCR-Bench |

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **104.91%** (`60.80 → 62.22`, `+1.42`) |
| **Specialist Benchmarks** | LLM General Absorption | **94.76%** |
|  | MLLM General Absorption | **90.64%** |
|  | Overall Specialist Absorption | **93.39%** |


## 12/25 当前官方表：card-inclusionAI--Uni-Merge-Qwen3.5-9B-DomainMix-16in1.md

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMStar | 67.53 | **70.53** | **+3.00** |
| MMMU | 57.78 | **60.33** | **+2.55** |
| BBH | 52.44 | **53.78** | **+1.34** |
| MMBench-EN | 89.90 | **90.60** | **+0.70** |
| C-Eval | 77.27 | **77.86** | **+0.59** |
| **Common-8 Improved Avg (5 benchmarks)** | **68.98** | **70.62** | **+1.64** |

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 69.75 | **95.38** | **+25.63** |
|  | MMLU | 67.23 | **84.63** | **+17.40** |
| **LLM Vertical** | AfriMMLU | 41.80 | **50.00** | **+8.20** |
|  | FLORES-200 | 60.55 | **62.13** | **+1.58** |
| **MLLM General** | Jev-Decisions | 55.40 | **66.50** | **+11.10** |
|  | HR-Bench-4K | 72.62 | **78.63** | **+6.01** |
|  | ScreenSpot-Pro | 41.75 | **46.87** | **+5.12** |
|  | ZoomBench | 48.70 | **51.66** | **+2.96** |
|  | olmOCR-Bench | 49.62 | **50.40** | **+0.78** |
| **MLLM Vertical** | EmbSpatial | 70.40 | **81.60** | **+11.20** |
|  | Chinese-EcomQA | 74.57 | **77.46** | **+2.89** |
|  | PathVQA | 36.90 | **37.30** | **+0.40** |
| **16K Thinking** | MATH-500 | 51.20 | **81.00** | **+29.80** |
|  | LiveCodeBench | 26.86 | **38.29** | **+11.43** |
| **Specialist Improved Avg** | **14 benchmarks** | **54.81** | **64.42** | **+9.61** |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [ornith-ai/Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | Qwen3.5-9B | General | LLM | Code & Reasoning | GSM8K, MMLU, HumanEval+, LiveCodeBench (16K) |
| [empero-ai/Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | Qwen3.5-9B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | Qwen3.5-9B | General | LLM | Instruction Following | IFEval |
| [empero-ai/Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | Qwen3.5-9B | General | LLM | General Reasoning | GSM8K, MMLU, IFEval |
| [Tesslate/OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | Qwen3.5-9B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [microsoft/Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro, vstar, olmOCR-Bench |
| [Cloudflare/clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | Qwen3.5-9B | General | MLLM | Structured Output | Jev-Decisions, ScreenSpot-Pro |
| [tencent/UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | Qwen3.5-9B | General | MLLM | OCR & GUI Grounding | olmOCR-Bench, ScreenSpot-Pro |
| [inclusionAI/VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro |
| [inclusionAI/ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | Qwen3.5-9B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |
| [IndexTeam/Index-Translate-9B](https://huggingface.co/IndexTeam/Index-Translate-9B) | Qwen3.5-9B | Vertical | LLM | Multilingual Translation | FLORES-200 |
| [FreedomIntelligence/HuatuoGPT-3-9B](https://huggingface.co/FreedomIntelligence/HuatuoGPT-3-9B) | Qwen3.5-9B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1](https://huggingface.co/McGill-NLP/AfriqueQwen3.5-9B-50Langs-Instruct-v1) | Qwen3.5-9B | Vertical | LLM | African Languages | AfriMMLU |
| [adidukrembzuai/MedChain-R1-9B](https://huggingface.co/adidukrembzuai/MedChain-R1-9B) | Qwen3.5-9B | Vertical | MLLM | Medical Multimodal | VQA-RAD, PathVQA |
| [Alibaba-DAMO-Academy/RynnBrain1.1-9B](https://huggingface.co/Alibaba-DAMO-Academy/RynnBrain1.1-9B) | Qwen3.5-9B | Vertical | MLLM | Embodied Spatial Reasoning | EmbSpatial |
| [tencent/WeMM-Ecom-9B](https://huggingface.co/tencent/WeMM-Ecom-9B) | Qwen3.5-9B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA |

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **101.15%** (`74.50 → 75.14`, `+0.64`) |
| **Specialist Benchmarks** | LLM General Absorption | **99.73%** |
|  | LLM Vertical Absorption | **100.19%** |
|  | MLLM General Absorption | **98.76%** |
|  | MLLM Vertical Absorption | **98.92%** |
|  | Overall Specialist Absorption | **99.33%** |


## 12/25 当前官方表：card-inclusionAI--Uni-Merge-Qwen3.5-0.8B-General-10in1.md

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| ARC-Challenge | 43.43 | **72.27** | **+28.84** |
| MMBench-EN | 62.70 | **81.50** | **+18.80** |
| MMMU | 22.33 | **38.67** | **+16.34** |
| C-Eval | 42.35 | **50.74** | **+8.39** |
| BBH | 31.26 | **38.96** | **+7.70** |
| **Common-8 Improved Avg (5 benchmarks)** | **40.41** | **56.43** | **+16.01** |

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 0.00 | **46.10** | **+46.10** |
|  | MMLU | 3.86 | **37.47** | **+33.61** |
| **MLLM General** | Jev-Decisions | 35.00 | **60.00** | **+25.00** |
|  | HR-Bench-4K | 60.88 | **64.50** | **+3.62** |
|  | vstar | 70.68 | **72.25** | **+1.57** |
|  | ZoomBench | 39.10 | **40.52** | **+1.42** |
| **16K Thinking** | GPQA-Diamond | 0.00 | **20.20** | **+20.20** |
|  | MATH-500 | 0.00 | **12.00** | **+12.00** |
|  | LiveCodeBench | 0.00 | **1.14** | **+1.14** |
| **Specialist Improved Avg** | **9 benchmarks** | **23.28** | **39.35** | **+16.07** |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [occ-ai/Qwen3.5-0.8B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-0.8B-Unloop) | Qwen3.5-0.8B | General | LLM | Instruction & Reasoning | GSM8K, MMLU |
| [apodex/Apodex-1.0-0.8B-SFT](https://huggingface.co/apodex/Apodex-1.0-0.8B-SFT) | Qwen3.5-0.8B | General | LLM | Agent & General SFT | ARC-Challenge, BBH |
| [qvac/BotPsy-0.8B](https://huggingface.co/qvac/BotPsy-0.8B) | Qwen3.5-0.8B | General | LLM | Tool Use & Instruction | IFEval |
| [rahul7star/Qwen3.5-0.8B-Coder-Calude-Full](https://huggingface.co/rahul7star/Qwen3.5-0.8B-Coder-Calude-Full) | Qwen3.5-0.8B | General | LLM | Code & General QA | ARC-Challenge, C-Eval, BBH, HumanEval+ |
| [rilixai/Qwen3.5-0.8B-Beaker-math-all-fixes](https://huggingface.co/rilixai/Qwen3.5-0.8B-Beaker-math-all-fixes) | Qwen3.5-0.8B | General | LLM | Math & Reasoning | GSM8K, MATH-500 (16K) |
| [qvac/VisionPsy2-850M](https://huggingface.co/qvac/VisionPsy2-850M) | Qwen3.5-0.8B | General | MLLM | General Vision & OCR | MMMU, MMStar, HR-Bench-4K, vstar, olmOCR-Bench |
| [Hcompany/Holo-3.1-0.8B](https://huggingface.co/Hcompany/Holo-3.1-0.8B) | Qwen3.5-0.8B | General | MLLM | GUI Grounding & Spatial | ScreenSpot-Pro, ZoomBench |
| [ATH-MaaS/OvisOCR3](https://huggingface.co/ATH-MaaS/OvisOCR3) | Qwen3.5-0.8B | General | MLLM | Document OCR | olmOCR-Bench |
| [internlm/Sage-Decision-1.5-0.8B](https://huggingface.co/internlm/Sage-Decision-1.5-0.8B) | Qwen3.5-0.8B | General | MLLM | Structured Visual Decision | Jev-Decisions |
| [OmniJev/OneJev1.6-0.8B](https://huggingface.co/OmniJev/OneJev1.6-0.8B) | Qwen3.5-0.8B | General | MLLM | Visual Reasoning & Decision | Jev-Decisions |

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **123.87%** (`46.36 → 54.61`, `+8.25`) |
| **Specialist Benchmarks** | LLM General Absorption | **95.06%** |
|  | MLLM General Absorption | **84.99%** |
|  | Overall Specialist Absorption | **89.31%** |


## 12/25 当前官方表：card-inclusionAI--Uni-Merge-Qwen3.5-9B-General-10in1.md

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| MMStar | 67.53 | **70.80** | **+3.27** |
| IFEval | 82.62 | **84.47** | **+1.85** |
| MMMU | 57.78 | **59.56** | **+1.78** |
| MMBench-EN | 89.90 | **90.70** | **+0.80** |
| BBH | 52.44 | **53.19** | **+0.75** |
| C-Eval | 77.27 | **78.01** | **+0.74** |
| ARC-Challenge | 94.20 | **94.28** | **+0.08** |
| **Common-8 Improved Avg (7 benchmarks)** | **74.53** | **75.86** | **+1.32** |

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 69.75 | **96.06** | **+26.31** |
|  | MMLU | 67.23 | **86.53** | **+19.30** |
| **MLLM General** | HR-Bench-4K | 72.62 | **79.50** | **+6.88** |
|  | Jev-Decisions | 55.40 | **61.00** | **+5.60** |
|  | ScreenSpot-Pro | 41.75 | **45.67** | **+3.92** |
|  | ZoomBench | 48.70 | **52.49** | **+3.79** |
|  | olmOCR-Bench | 49.62 | **52.40** | **+2.78** |
|  | vstar | 81.68 | **83.77** | **+2.09** |
| **16K Thinking** | MATH-500 | 51.20 | **87.40** | **+36.20** |
|  | LiveCodeBench | 26.86 | **48.57** | **+21.71** |
|  | GPQA-Diamond | 60.10 | **73.23** | **+13.13** |
| **Specialist Improved Avg** | **11 benchmarks** | **56.81** | **69.69** | **+12.88** |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :--- | :---: | :--- | :--- |
| [ornith-ai/Ornith-1.5-9B](https://huggingface.co/ornith-ai/Ornith-1.5-9B) | Qwen3.5-9B | General | LLM | Code & Reasoning | GSM8K, MMLU, HumanEval+, LiveCodeBench (16K) |
| [empero-ai/Qwen3.8-9B-Distill](https://huggingface.co/empero-ai/Qwen3.8-9B-Distill) | Qwen3.5-9B | General | LLM | Math & Reasoning | GSM8K, MMLU |
| [ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200](https://huggingface.co/ConnorYU/Qwen3.5-9B-GRPO-ifeval-v0-think-step200) | Qwen3.5-9B | General | LLM | Instruction Following | IFEval |
| [empero-ai/Qwythos-9B-v2](https://huggingface.co/empero-ai/Qwythos-9B-v2) | Qwen3.5-9B | General | LLM | General Reasoning | GSM8K, MMLU, IFEval |
| [Tesslate/OmniCoder-9B](https://huggingface.co/Tesslate/OmniCoder-9B) | Qwen3.5-9B | General | LLM | Code | HumanEval+, LiveCodeBench (16K) |
| [microsoft/Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro, vstar, olmOCR-Bench |
| [Cloudflare/clairic-flash](https://huggingface.co/Cloudflare/clairic-flash) | Qwen3.5-9B | General | MLLM | Structured Output | Jev-Decisions, ScreenSpot-Pro |
| [tencent/UI-Mate-9B](https://huggingface.co/tencent/UI-Mate-9B) | Qwen3.5-9B | General | MLLM | OCR & GUI Grounding | olmOCR-Bench, ScreenSpot-Pro |
| [inclusionAI/VISTA-9B](https://huggingface.co/inclusionAI/VISTA-9B) | Qwen3.5-9B | General | MLLM | GUI Grounding | ScreenSpot-Pro |
| [inclusionAI/ZoomGain-9B](https://huggingface.co/inclusionAI/ZoomGain-9B) | Qwen3.5-9B | General | MLLM | Spatial Reasoning | ZoomBench, vstar, HR-Bench-4K |

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **101.62%** (`74.50 → 75.60`, `+1.10`) |
| **Specialist Benchmarks** | LLM General Absorption | **108.81%** |
|  | MLLM General Absorption | **98.64%** |
|  | Overall Specialist Absorption | **102.71%** |


## 12/25 当前官方表：card-inclusionAI--Uni-Merge-Qwen3.5-0.8B-DomainMix-16in1.md

| Benchmark | Base | UniMerge | Δ vs Base |
| :--- | ---: | ---: | ---: |
| ARC-Challenge | 43.43 | **66.30** | **+22.87** |
| MMBench-EN | 62.70 | **80.20** | **+17.50** |
| MMMU | 22.33 | **37.78** | **+15.45** |
| BBH | 31.26 | **38.37** | **+7.11** |
| IFEval | 52.50 | **57.30** | **+4.80** |
| C-Eval | 42.35 | **46.73** | **+4.38** |
| MMStar | 50.20 | **51.93** | **+1.73** |
| **Common-8 Improved Avg (7 benchmarks)** | **43.54** | **54.09** | **+10.55** |

| Specialist Category | Benchmark | Base | UniMerge | Δ vs Base |
| :--- | :--- | ---: | ---: | ---: |
| **LLM General** | GSM8K | 0.00 | **48.98** | **+48.98** |
|  | MMLU | 3.86 | **52.84** | **+48.98** |
| **LLM Vertical** | AfriMMLU | 24.40 | **29.60** | **+5.20** |
|  | MedQA | 38.65 | **41.95** | **+3.30** |
|  | MedMCQA | 38.30 | **40.20** | **+1.90** |
| **MLLM General** | Jev-Decisions | 35.00 | **37.20** | **+2.20** |
|  | ScreenSpot-Pro | 17.58 | **18.72** | **+1.14** |
| **MLLM Vertical** | EmbSpatial | 57.90 | **65.50** | **+7.60** |
|  | ThaiOCRBench | 24.03 | **28.90** | **+4.87** |
|  | Chinese-EcomQA | 67.05 | **69.36** | **+2.31** |
| **16K Thinking** | MATH-500 | 0.00 | **30.60** | **+30.60** |
|  | LiveCodeBench | 0.00 | **6.29** | **+6.29** |
|  | GPQA-Diamond | 0.00 | **4.04** | **+4.04** |
| **Specialist Improved Avg** | **13 benchmarks** | **23.60** | **36.48** | **+12.88** |

| Expert (HF Repo) | Base | Category | Modality | Domain | Evaluation Benchmarks |
| :--- | :--- | :---: | :---: | :--- | :--- |
| [occ-ai/Qwen3.5-0.8B-Unloop](https://huggingface.co/occ-ai/Qwen3.5-0.8B-Unloop) | Qwen3.5-0.8B | General | LLM | Instruction & Reasoning | GSM8K, MMLU |
| [apodex/Apodex-1.0-0.8B-SFT](https://huggingface.co/apodex/Apodex-1.0-0.8B-SFT) | Qwen3.5-0.8B | General | LLM | Agent & General SFT | ARC-Challenge, BBH |
| [qvac/BotPsy-0.8B](https://huggingface.co/qvac/BotPsy-0.8B) | Qwen3.5-0.8B | General | LLM | Tool Use & Instruction | IFEval |
| [rahul7star/Qwen3.5-0.8B-Coder-Calude-Full](https://huggingface.co/rahul7star/Qwen3.5-0.8B-Coder-Calude-Full) | Qwen3.5-0.8B | General | LLM | Code & General QA | ARC-Challenge, C-Eval, BBH, HumanEval+ |
| [rilixai/Qwen3.5-0.8B-Beaker-math-all-fixes](https://huggingface.co/rilixai/Qwen3.5-0.8B-Beaker-math-all-fixes) | Qwen3.5-0.8B | General | LLM | Math & Reasoning | GSM8K, MATH-500 (16K) |
| [qvac/VisionPsy2-850M](https://huggingface.co/qvac/VisionPsy2-850M) | Qwen3.5-0.8B | General | MLLM | General Vision & OCR | MMMU, MMStar, HR-Bench-4K, vstar, olmOCR-Bench |
| [Hcompany/Holo-3.1-0.8B](https://huggingface.co/Hcompany/Holo-3.1-0.8B) | Qwen3.5-0.8B | General | MLLM | GUI Grounding & Spatial | ScreenSpot-Pro, ZoomBench |
| [ATH-MaaS/OvisOCR3](https://huggingface.co/ATH-MaaS/OvisOCR3) | Qwen3.5-0.8B | General | MLLM | Document OCR | olmOCR-Bench |
| [internlm/Sage-Decision-1.5-0.8B](https://huggingface.co/internlm/Sage-Decision-1.5-0.8B) | Qwen3.5-0.8B | General | MLLM | Structured Visual Decision | Jev-Decisions |
| [OmniJev/OneJev1.6-0.8B](https://huggingface.co/OmniJev/OneJev1.6-0.8B) | Qwen3.5-0.8B | General | MLLM | Visual Reasoning & Decision | Jev-Decisions |
| [kurakurai/Luth-2-0.8B](https://huggingface.co/kurakurai/Luth-2-0.8B) | Qwen3.5-0.8B | Vertical | LLM | French Math & Instruction | FLORES-200, IFEval |
| [qvac/TranslatePsy-AfriSLM-0.8B](https://huggingface.co/qvac/TranslatePsy-AfriSLM-0.8B) | Qwen3.5-0.8B | Vertical | LLM | African Languages | AfriMMLU, FLORES-200 |
| [OpenMed/Qwen3.5-0.8B-WSP-Clinical-Direct](https://huggingface.co/OpenMed/Qwen3.5-0.8B-WSP-Clinical-Direct) | Qwen3.5-0.8B | Vertical | LLM | Medical & Clinical | MedQA, MedMCQA |
| [typhoon-ai/typhoon-ocr2-0.8b](https://huggingface.co/typhoon-ai/typhoon-ocr2-0.8b) | Qwen3.5-0.8B | Vertical | MLLM | Thai & Document OCR | ThaiOCRBench, olmOCR-Bench |
| [tencent/WeMM-Ecom-0.8B](https://huggingface.co/tencent/WeMM-Ecom-0.8B) | Qwen3.5-0.8B | Vertical | MLLM | E-Commerce Multimodal | Chinese-EcomQA, EmbSpatial |
| [THUSI-Lab/GameScaling-0.8B-S3](https://huggingface.co/THUSI-Lab/GameScaling-0.8B-S3) | Qwen3.5-0.8B | Vertical | MLLM | Embodied & Interactive World | EmbSpatial |

| Benchmark Group | Category | Score |
| :--- | :--- | ---: |
| **General Benchmarks** | Common-8 Retention | **123.81%** (`46.36 → 55.19`, `+8.83`) |
| **Specialist Benchmarks** | LLM General Absorption | **100.25%** |
|  | LLM Vertical Absorption | **89.85%** |
|  | MLLM General Absorption | **86.39%** |
|  | MLLM Vertical Absorption | **89.40%** |
|  | Overall Specialist Absorption | **91.73%** |
