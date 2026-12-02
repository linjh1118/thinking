---
title: "CodonFM-Family：机制、证据与研究判断"
type: model-note
html_tabs: true
tags: [base-model, model-note, codon]
created: 2026-12-01
updated: 2026-12-02
---

> [!important] 2026-12-02 当前资料修订
> CDWT卡片改写任务建议，弱化旧卡中的绝对最优与接近随机表述；不是新checkpoint。


# CodonFM-Family

> [!tldr] 核心判断
> CodonFM在密码子而非单碱基上建模，把蛋白序列中“同义替换”保留成可学习差异。5B与CDWT是原家族的扩容/掩码目标变体，不建立两个新正代；本次是历史家族补档和当前变体研读。

> [!warning] 日期与证据
> 后续重试已取得旧1B官方卡，明确GitHub、HF与NGC均于 **2025-10-27** 发布，家族据此补档；不是用NGC创建时间推断。旧博客2025-10-28T20:00Z是后续介绍。5B新博客本轮抓取仍失败，实际首发日待核，不能把新仓库日期当11/30首发。报告仅PDF链接，遵照约定未抓PDF。

## 模型解决什么问题

同一种氨基酸可由不同密码子编码；同义替换不改蛋白序列，却可能改变翻译效率、RNA稳定性与调控。按氨基酸建模会把这些区别消掉，按碱基建模又不显式体现三碱基阅读框。CodonFM用密码子token和双向掩码语言模型学习CDS上下文。

![同一家族的输入、目标与输出](src/assets/handdrawn-overview.png)

这里的输入是DNA字母ACGT形式的CDS，非直接包含U的RNA字符串。必须大写、长度能被3整除，保留阅读框；上下文2048token含特殊符号，实际2046密码子。长转录本截断，UTR、内含子和非编码RNA不在任务范围。

| 家族变体 | 官方实际规模/目标 | 主要定位 |
|---|---|---|
| 80M |约77M；随机掩码|低成本适配|
| 600M |约609M；随机掩码|较小规模|
| 1B |约911M；随机/CDWT|较小checkpoint与微调|
| 5B |约4.85B；随机掩码|表达、体细胞变异与通用表征|
| 5B-CDWT |约4.85B；按类群密码子频率掩码|物种偏好与生殖系变异|

CDWT是按物种分类组的使用频率调整掩码抽样，稀有密码子更常被隐藏；不是简单把所有罕见碱基的loss加权。随机版和CDWT适用任务有差异，不能只按一个ClinVar图选所有场景的默认模型。

## 两种输出与分数含义

模型给每位置密码子概率和隐藏表征。变异打分比较参考/替代密码子的对数似然；卡片约定更大的正值表示替代更不被上下文支持。这个分数没有直接给出表达增加/减少，也不是临床致病概率，不能把阈值跨基因、物种、任务直接搬用。

冻结表征可以接随机森林等下游预测器。“冻结”只说明基础编码器不微调，下游预测器仍用监督数据训练，不能把最终相关系数说成完全零样本的端到端表达预测。

从VCF到CDS还需要基因组版本、转录本与阅读框映射，链方向和坐标约定必须一致；示例中的codon索引从0开始。模型上下文正确但变异投错转录本，分数仍会毫无生物学意义。官方还提供Parabricks小示例，不是已经验证的大规模队列流程；本轮没有运行容器或分析任何个体数据。

## 扩容证据与评价边界

![官方验证损失与规模](src/assets/fig1-validation-loss.png)

验证损失图显示5B与小模型分离，不能从损失下降直接推出临床效用。密码子混淆热图在多数氨基酸上随规模改善，证明学到更细的同义使用差别，但不证明因果机制已被解释。

![官方ClinVar图，保留误差和基线](src/assets/fig3-clinvar-auroc.png)

官方卡说明ClinVar有129,384同义变异，5B-CDWT区分pathogenic/benign最强。图上约0.67等只属示意读数，本页不重新写成精确无误差表。COSMIC对gnomAD有1,471个匹配变异；其AUROC和Mann-Whitney检验的负log p值不是同一种效果量，小p值也不说明对每个变异都可靠。

模型卡另述三组de novo疾病队列，其中42,607 autism case、2,871先心病probands。这些样本量与ClinVar任务不相加，不把不同群体作为一个统一测试集。未取得原论文完整源码，匹配细节、split和混杂控制仍需报告核验。

![官方冻结表征的下游表达结果](src/assets/fig5-te-expression.png)

翻译效率任务来自3,819个ribosome profiling数据、140+人/鼠细胞类型；表达任务为1,459个同义CDS变体的E.coli读数。跨物种和测量对象不同，Spearman相关不等于表达量绝对误差。对应原图全部保留，不对隐藏基线名称作猜测。

## 使用合同与剩余缺口

5B FP32权重本身约19.4GB，官方建议40GB或更大GPU；这不是实测显存峰值。官方测试A100、指定容器与Python版本，加载器要求具体.safetensors文件和配套config，不能仅传文件夹。本文只保存文本、官方图片和链接，未下载权重、未执行模型代码。

旧博客描述130M+CDS、22k物种的家族背景，本次5B卡未给出完整可核对的重新训练清单，不能默认所有尺寸完全相同数据顺序、token预算与算力。CDS外效应、长序列截断、物种偏倚和训练数据覆盖仍限制使用。所有计算输出均是待实验验证的研究假设。

## 对 Agent Training 的启发

> [!insight] 我的判断
> 这不是通用对话模型，但很好地说明表示单位应与下游可验证变量一致。Agent轨迹中若把语义等价的表述混为相同动作，可能丢掉工具参数、坐标与状态变化；需要保留会改变结果的细粒度单位，同时避免把细粒度相关性误称因果解释。

可借鉴的是分离预训练目标与下游任务选择：随机版与CDWT版各在独立任务测，而不是按一个任务最高分推广。对应到工具Agent，应分别报告训练分布上的步骤预测和完整环境成功率，并冻结环境映射合同。此为研究类比，未声称CodonFM用于Agent训练。

## 来源与完整原表

[当前5B卡](https://huggingface.co/nvidia/CodonFM-Encodon-5B-v1) · [CDWT卡](https://huggingface.co/nvidia/CodonFM-Encodon-5B-CDWT-v1) · [官方代码](https://github.com/NVIDIA-BioNeMo/CodonFM) · [2025原始博客](https://developer.nvidia.com/blog/introducing-the-codonfm-open-model-for-rna-design-and-analysis/) · [NGC模型页](https://catalog.ngc.nvidia.com/orgs/nvidia/teams/clara/models/nv_codonfm_encodon)。模型/代码许可按各卡原文分别检查，不把第三方依赖自动归于同一许可。

[报告PDF链接，仅链接未下载](https://research.nvidia.com/labs/dbr/assets/data/manuscripts/nv-codonfm-preprint.pdf)。[[codonfm_poster_zh.html|中文Poster]]。新5B首发日期与完整报告是显著缺口，不计本轮精确日期发布。

### 原表来源：CodonFM-Encodon-5B-v1.md

| If you want to | Go to |
|---|---|
| Run something now | [Quick start](#quick-start) |
| Choose between the two 5B models | [Which model should I use?](#which-model-should-i-use) |
| Score variants starting from sequencing data | [From a sequencer to scored variants](#from-a-sequencer-to-scored-variants) |
| Know exactly what the model takes and returns | [What are the inputs and outputs for the model?](#what-are-the-inputs-and-outputs-for-the-model) |
| See the evidence that scale helps | [What scaling to 5B buys you](#what-scaling-to-5b-buys-you) |

| Model Name | Parameters |
|---|---|
| Encodon-80M | 7.68 × 10⁷ |
| Encodon-600M | 6.09 × 10⁸ |
| Encodon-1B | 9.11 × 10⁸ |
| Encodon-Cdwt-1B | 9.11 × 10⁸ |
| Encodon-5B | 4.85 × 10⁹ |
| Encodon-5B-CDWT | 4.85 × 10⁹ |

| Model | Params | Masking | Benefits |
|---|---|---|---|
| [CodonFM-5B](https://huggingface.co/nvidia/CodonFM-Encodon-5B-v1) ★ | 5B | Random | Best for zero-shot prediction valuable for codon optimization and mRNA design, expression prediction and somatic variant analysis |
| [CodonFM-5B-CDWT](https://huggingface.co/nvidia/CodonFM-Encodon-5B-CDWT-v1) | 5B | Codon-frequency-weighted | Valuable for species-specific differences and **germline** variants. |
| [Encodon-1B](https://huggingface.co/nvidia/NV-CodonFM-Encodon-1B-v1) | 911M | Random | Smaller model needed for fine-tuning or post-training |
| [Encodon-Cdwt-1B](https://huggingface.co/nvidia/NV-CodonFM-Encodon-Cdwt-1B-v1) | 911M | Codon-frequency-weighted | Smaller model needed for fine-tuning or post-training and more valuable for species-specific differences |
| [Encodon-600M](https://huggingface.co/nvidia/NV-CodonFM-Encodon-600M-v1) | 609M | Random | Smaller model for fine-tuning or post-training |
| [Encodon-80M](https://huggingface.co/nvidia/NV-CodonFM-Encodon-80M-v1) | 77M | Random | Smallest model for fine-tuning or post-training |

| Stage | What happens |
|---|---|
| 1. Variant calling | Raw Illumina FASTQ reads aligned to the human reference with Parabricks BWA, then variants called with DeepVariant |
| 2. Gene annotation | GENCODE processed to pull out protein-coding sequences, and the called variants mapped onto genes and transcripts |
| 3. Effect prediction | Each variant scored with CodonFM, synonymous ones included |

| If you want to | Go here |
|---|---|
| Run CodonFM on your own sequencing data | [From a sequencer to scored variants](#from-a-sequencer-to-scored-variants), above |
| Reproduce the benchmarks above | The [evaluation notebooks](https://github.com/NVIDIA-BioNeMo/CodonFM/tree/main/notebooks): zero-shot variant scoring, translation efficiency, expression and stability |
| Understand the method | The [preprint](https://research.nvidia.com/labs/dbr/assets/data/manuscripts/nv-codonfm-preprint.pdf) |
| Use a smaller or earlier model | The [CodonFM collection](https://huggingface.co/collections/nvidia/codonfm) |
| Read the background | The [original CodonFM blog](https://developer.nvidia.com/blog/introducing-the-codonfm-open-model-for-rna-design-and-analysis/) |

| | |
|---|---|
| **GPU memory** | The checkpoint is FP32, so the weights alone occupy 19.4 GB before activations. Plan for a 40 GB card or larger |
| **Tested on** | NVIDIA A100. Supported microarchitecture compatibility: NVIDIA Ampere and NVIDIA Hopper |
| **Base image** | `nvcr.io/nvidia/pytorch:26.09-py3`, pinned by digest in the repository's Dockerfile. Python 3.12 |
| **OS** | Linux |

### 原表来源：CodonFM-Encodon-5B-CDWT-v1.md

| | Details |
|---|---|
| **Parameters** | 5B |
| **Training objective** | Masked language modelling over codons · codon-frequency-weighted masking |
| **Input** | A protein-coding sequence (CDS) as codons, up to 2,046; longer is truncated |
| **Output** | Per-position codon probabilities, sequence likelihoods, encoder embeddings |
| **License** | Code: Apache-2.0 · Weights: [NVIDIA Open Model License](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/) |

| Model | Params | Masking | Use this one if… |
|---|---|---|---|
| [CodonFM-5B](https://huggingface.co/nvidia/CodonFM-Encodon-5B-v1) ★ | 5B | Random | You want the strongest all-round model for mRNA design, expression prediction and somatic variant analysis |
| **CodonFM-5B-CDWT** ← you are here | 5B | Codon-frequency-weighted | You are scoring **germline** variants. Best in the family on ClinVar synonymous variants; for somatic variants and expression, plain 5B is at least as strong |
| [Encodon-1B](https://huggingface.co/nvidia/NV-CodonFM-Encodon-1B-v1) | 911M | Random | You need the previous flagship, or 5B does not fit your GPU |
| [Encodon-Cdwt-1B](https://huggingface.co/nvidia/NV-CodonFM-Encodon-Cdwt-1B-v1) | 911M | Codon-frequency-weighted | You need germline variant scoring at 1B. Its embeddings lean less on simple features like GC content, which makes it weakest in the family on protein expression; use Encodon-1B there |
| [Encodon-600M](https://huggingface.co/nvidia/NV-CodonFM-Encodon-600M-v1) | 609M | Random | You are trading accuracy for throughput |
| [Encodon-80M](https://huggingface.co/nvidia/NV-CodonFM-Encodon-80M-v1) | 77M | Random | You are testing a pipeline, not making calls, since it is close to chance on variant interpretation |

| On the CodonFM-5B page | Use this instead |
|---|---|
| `hf download nvidia/CodonFM-Encodon-5B-v1 --local-dir ./encodon_5b` | `hf download nvidia/CodonFM-Encodon-5B-CDWT-v1 --local-dir ./encodon_5b_cdwt` |
| `model_path="./encodon_5b/CodonFM-Encodon-5B-v1.safetensors"` | `model_path="./encodon_5b_cdwt/CodonFM-Encodon-5B-CDWT-v1.safetensors"` |


## 2026-12-02 本轮核验与更新

当前官方推荐随机mask5B用于零样本、表达与somatic任务，CDWT用于物种差异和germline；小尺寸侧重fine-tuning。历史具体结果仍是原实验，不能把推荐文案改写理解为受控新成绩。
