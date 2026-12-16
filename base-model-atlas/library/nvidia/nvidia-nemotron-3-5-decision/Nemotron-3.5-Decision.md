---
title: "Nemotron 3.5 Decision：把生成问题改写为有界评分"
type: model-note
release: "2026-12-15"
year: 2026
url: "https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16"
tags: [model-note, base-model, nvidia, specialist]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-16
updated: 2026-12-16
---

# Nemotron 3.5 Decision：把生成问题改写为有界评分

> [!tldr]
> 它把证据与问题读入双向 Transformer，直接输出候选概率或有序分数，省去答案文本生成。基于 diffusion backbone 不等于服务时反复扩散；准确率与共享证据两种 attention layout 会改变预测，不能只当等价的 batch 加速。

> [!warning] 日期、精度与证据范围
> 模型卡明确12/15发布，11/6仓库创建是开发沿革。BF16 /NVFP4 共一族，不新增量化SKU。亲读两张原卡、config、decision.json、运行和微调文档；官方基准采用NVFP4 throughput模式，不能贴到BF16并冒称本次重测。

## 一次读入之后输出什么

> [!tldr]
> 输入是state、questions与有限选项；输出是结构化评分。外围应用仍负责执行、授权和升级。

![手绘两种attention布局与三种输出](src/assets/handdrawn-decision-20261216.png)

模型约8.489553920B，Ministral3系 dense bidirectional Transformer，来自 Nemotron Labs Diffusion8B 后做决策SFT。这里不生成迭代扩散序列或可读CoT，而是单次前向的readout。只接文本/JSON；图像先变成文本会损失信息，不能称原生多模态。

choice 输出候选概率；noul 输出 P(true) 的标量；score 对有序等级计算期望，保留从0开始的索引、概率和legend。有序距离必须有业务意义，不能把任意类别ID求平均。confidence是模型分布，不自动等于正确率校准值。

上下文128K包括证据、全部题目/候选和模板。每题最多256选项，总选项1024、最多512题，但不同后端示例有更窄上限。BF16权重约17GB不含KV/运行开销；不能据此给出显存可用保证。

## Attention layout：读几次与允许看什么

> [!tldr]
> “共享state”会改变state能看到的问题，准确率可能变化；该取舍需要业务测量。

默认准确率布局 state_sees_own_question 为每题分别构造state+本题，二者双向可见。吞吐布局 state_sees_no_questions 让state只读自身，每题读state和自身题块，彼此题目不能互看。后者共享计算但阻止问题条件化的证据表示，并非精确保持前者答案的缓存。

vLLM batch invariance开关与这种布局选择不是同一件事。Transformers5.23 HTTP示例仅26选项/64题；vLLM示例max_model_len32768，需为readout留一位，实际输入最多32767。完整131072输入需131073运行预算；SGLang例也为32768。文档模型容量不能直接当示例服务的已启用额度。

## SFT数据与可复建边界

> [!tldr]
> 超过1900万条SFT覆盖多种决策协议，训练token只给1B–10T分类桶，没有精确账单。

公开卡列NVIDIA、公共及合成来源，监督来自人工、程序oracle与LLM教师，包含Nemotron/Qwen/DeepSeek/Gemma/GLM/gpt-oss，部分保留soft labels。原底座预训练不在这个SFT分母内。卡称使用精确及13-gram近重复去重，对DI v.3、Jev与AA检查污染；DI v.3 /Jev又参与checkpoint选择，不能宣称从未看过的纯盲测。

Nemo AutoModel提供适配和微调入口，这证明可训练接口，不等于公开了本次1900万样本完整生成、混合权重和训练复现包。生产迁移需冻结类别词表、模板、layout、精度与阈值，分开保存hard/soft teacher来源。

## 官方结果：看完整表和不同分母

> [!tldr]
> 官方报告NVFP4吞吐设置AA66、DI Full56.53；公开子集70.61不能替代Full。下方原表完整保留，不是本机分数。

AA Decision Index v2.1为66，六项decision分依次58/83/95/57/48/75；其all-pass、准确率、非幻觉与排列指标不同，不能平均解释成66%准确率。部分项目Brier .23/.14/.04/.27/.18反映概率误差，并非越大越好。

DI4.1 Full56.53，公开70.61。私有部分两个分组旧→新为62.44→62.11（60%）、36.85→48.15（40%），一个小退步一个较大改善。单RTX Pro6000上的NVFP4结果与其他硬件BF16不混写。私有重叠测试被排除，并重归一剩余权重；这改变了有效测试分母。

原卡37项公开index与5项补充合计42项结果全部保留。SGD中未来turn可见、Router中偏好路线已透露等协议限制需要一起读；该列高分不能直接预测真实在线路由。

## 对检索、Rubrics与Agent的判断

> [!insight]
> 适合把明确规则的分类、调用选择、证据充足性与风险升级从长回答中拆出。若真实工作依赖跨题交互，禁止看别题的共享layout可能损失信息，不能为了吞吐静默换协议。

应分别测准确率布局、共享布局、精度转换三轴，在固定公开任务集上报告校准、拒答、OOD、每次共享证据的题数以及端到端成本。错误不一定只是argmax错：概率过度自信会让下游阈值直接放行。与Gemini Decision2可作接口设计对照，后者多模态闭源256K，本模型文本开放权重128K；不是同条件排行榜。

无独立复现、全训练配方/安全报告与业务阈值校准；权重许可和代码许可各看原卡，不自动统一。

## 任务适配教程：小样本规则学习不等于真实SOC效果

> [!tldr]
> Nemo教程可读且有完整虚构任务配方，但不是发布模型1900万条原SFT的复现。

教程使用128训练/32验证/32测试alerts，每alert五题，按alert隔离，得到640/160/160题；确定性虚构政策的标签不代表真实安全事件。rank32、alpha64、34层attention/MLP LoRA约89.1M参数，40step、global batch16、AdamW cosine lr1e-4；backbone方案训练7.42B、lr1e-6，embedding/readout冻结。LoRA B200约18GiB/3.5min，全backbone八卡约26GiB每卡/2.5min，均限该短prompt教程。不能据此承诺真实长state的内存或训练时间。

gold CE或softlabel CE；可另设goldCE+加权KL，非默认叠加全部loss。训练选项可shuffle并按位置重编码，默认canonical_fraction1不shuffle，eval保持checkpoint顺序。过长题跳过计数而不截断。validation先按正确数、再按NLL选LOWEST_VAL，test只评一次；LoRA step0可被选，未改善时可保留base。checkpoint保存原base指纹，导出不得混入另一base，fp32合并后保持原contract/tokenizer/code。

base测试114/160=71.25%（表四舍五入71.3%），LoRA与backbone都160/160，但NLL分别.001/.024。100%来自简单确定性虚构政策，不是实际SOC安全性能。另一个always-packed8B任务（约125步）中，base共享/单读79.4/80.4，packed-LoRA84.1/84.3，single-LoRA81.1/85.1，提示训练/服务layout错配。该表不是本发布模型大榜或本轮实测。

教程config的YaRN位置到262144，不替代本卡128K支持输入；位置容量、被评估窗口与服务max_model_len是三层约束。模型code/text control token按普通内容编码，插入的mask/state-end才是控制符，避免state内文本越权改变协议。

## 官方来源与关联

> [!tldr]
> 下列为一手材料；本地src保留原件与来源映射，报告PDF只链接，不下载正文。

- [candidate-nvidia--NVIDIA-Nemotron-3.5-Decision-8B-BF16-card.md](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/README.md)
- [new-decision-nvfp4-card.md](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4/raw/main/README.md)
- [new-decision-config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json)
- [new-decision-contract.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/decision.json)
- [new-decision-finetune.html](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision)
- [new-decision-runtime.html](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision)
- [official-publish-evidence.json](https://huggingface.co/organizations/nvidia/activity/all)

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/261215_Nemotron_3_5_Decision/nemotron_decision_poster_zh.html|中文 Poster]]

## 官方完整表格附录

> [!tldr]
> 原卡全部Markdown表格逐项保留，含弱项及不同协议；均为官方报告，未独立复测。正文已区分Base协议或NVFP4吞吐设置。

| Property | Value |
| --- | --- |
| **Total Parameters** | 8.49B before quantization |
| **Architecture** | Ministral 3 dense Transformer with bidirectional attention |
| **Precision** | NVIDIA Model Optimizer (ModelOpt) mixed NVIDIA 4-bit floating-point (NVFP4) and 8-bit floating-point (FP8) with BFloat16 (BF16) embeddings, output head, and normalization weights |
| **Maximum Input Length** | 131,072 tokens (128K) per model read for all attention layouts, including state, instructions, candidate options, and template tokens. Serving limits can be lower. |
| **Inputs / Outputs** | Text or JSON inputs and structured JSON decisions |
| **Inference** | One forward pass per read. Each question has its own read by default. |
| **Deployment** | NVIDIA Blackwell GPUs for native 4-bit floating-point (FP4) execution, with approximately 7.09 GB (6.60 GiB) of weights plus inference overhead |
| **Best For** | Fast, specialized decisions, either as the end task (such as classification or triage) or as a step in a larger system (such as model and tool selection or gating). |
| **License** | [OpenMDW License Agreement, version 1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1) |

| Evaluation | Evaluated configuration | Score |
| --- | --- | ---: |
| [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index) | NVFP4, throughput mode, DeepInfra-hosted endpoint | 66 |
| [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) — Full score | NVFP4, throughput mode, 1 × NVIDIA RTX PRO 6000 | 56.53 |

| Evaluation | Score | Accuracy or pass rate | Non-hallucination rate | Brier score |
| --- | ---: | --- | ---: | ---: |
| AA-Paperclip | 58 | 40% all-pass rate | — | 0.23 |
| EvalSafe-O\*NET-AA | 83 | 76% accuracy | — | 0.14 |
| When2Call | 95 | 95% accuracy | — | 0.04 |
| AA-Omniscience-Decision v1.1 | 57 | 11% accuracy | 95% | 0.27 |
| HLE-MultiChoice v1.1 | 48 | 0% accuracy | 90% | 0.18 |
| AA-Symmetry v1.1 | 75 | 48% all-pass permutation rate | — | — |

| Component | Reported score before rescaling | Score on public scale | Weight in Full score |
| --- | ---: | ---: | ---: |
| Private tests of the same skills | 62.44 | 62.11 | 60% |
| Private tasks from new domains | 36.85 | 48.15 | 40% |
| Public index | — | 70.61 | 0% |

| Category | Benchmark | Metric | Result (×100) |
| --- | --- | --- | ---: |
| Knowledge & Reasoning | MMLU-Pro | accuracy | 66.80 |
| Knowledge & Reasoning | GPQA Diamond | accuracy | 46.43 |
| Knowledge & Reasoning | GSM8K | accuracy (4- and 10-choice) | 79.68 |
| Knowledge & Reasoning | MuSR | accuracy | 90.29 |
| Knowledge & Reasoning | SATA-Bench | case exact accuracy | 40.12 |
| Knowledge & Reasoning | CRUXEval | accuracy | 88.25 |
| Knowledge & Reasoning | CLadder | accuracy | 96.56 |
| Knowledge & Reasoning | HLE | accuracy | 13.17 |
| Knowledge & Reasoning | BBH | accuracy | 94.50 |
| Knowledge & Reasoning | ChessBench | accuracy | 29.78 |
| Knowledge & Reasoning | WinoGrande | accuracy | 91.87 |
| Language Understanding | ContractNLI | macro-F1 | 82.44 |
| Language Understanding | ANLI | macro-F1 | 75.59 |
| Language Understanding | ACOS | per-review F1 | 57.65 |
| Language Understanding | FinEntity | macro-F1 | 91.69 |
| Language Understanding | iSarcasmEval | Sarcasm F1 · track A, English | 70.05 |
| Language Understanding | VAST | macro-F1 | 79.82 |
| Language Understanding | NLI4CT | macro-F1 | 83.13 |
| Language Understanding | HellaSwag | accuracy | 94.51 |
| Language Understanding | RAGTruth | F1 on hallucinated class | 80.31 |
| Retrieval & Classification | BRIGHT | nDCG@10 | 41.56 |
| Retrieval & Classification | Amazon ESCI | macro-F1 | 62.12 |
| Retrieval & Classification | BANKING77 | macro-F1 | 91.53 |
| Retrieval & Classification | CLINC150+OOS | macro-F1 | 96.68 |
| Retrieval & Classification | PhishNChips phishing decisions | accuracy | 98.80 |
| Retrieval & Classification | HoVer | accuracy | 85.22 |
| Tools & Automation | BFCL | case exact accuracy | 98.05 |
| Tools & Automation | ToolRet | nDCG@10 | 69.75 |
| Tools & Automation | API-Bank | accuracy | 92.32 |
| Tools & Automation | Home appliance simulator | case exact accuracy | 100.00 |
| Tools & Automation | When2Call | accuracy | 91.48 |
| Arts & Human Taste | BPoMP | accuracy | 96.72 |
| Arts & Human Taste | Humicroedit | accuracy | 63.28 |
| Arts & Human Taste | POP909-CL | accuracy | 81.15 |
| Arts & Human Taste | cfcolor | accuracy | 67.30 |
| Arts & Human Taste | Habermas Machine | accuracy | 62.17 |
| Arts & Human Taste | New Yorker | accuracy | 74.81 |

| Category | Benchmark | Metric | Result (×100) |
| --- | --- | --- | ---: |
| Knowledge & Reasoning | ARC-Easy | accuracy | 98.61 |
| Knowledge & Reasoning | ARC-Challenge | accuracy | 96.16 |
| Knowledge & Reasoning | MMLU | accuracy | 81.14 |
| Retrieval & Classification | SGD/SGD-X | macro-F1 | 69.81 |
| Tools & Automation | RouterBench | selected quality (quality objective) | 79.73 |

| Benchmark | Population and content | Split or coverage |
| --- | --- | --- |
| [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index) | 6 evaluations (AA-Paperclip 1,500 documents, EvalSafe-O*NET-AA, AA-Omniscience-Decision v1.1, HLE-MultiChoice v1.1, AA-Symmetry v1.1, When2Call) covering document decisions and extraction, workplace judgements, knowledge and hallucination, reasoning, decision invariance, and tool calling | Artificial Analysis evaluated NVFP4 in throughput mode through a DeepInfra-hosted endpoint across public and private test sets |
| [Decision Index 0.4.1](https://huggingface.co/spaces/multimodalart/jev-decision-index) | 37 public index benchmarks, five supplemental public benchmarks and private same-skills (60%) and private new-domains (40%) text/JSON decision suites equated onto a 0–100 scale | Hugging Face leaderboard maintainers evaluated NVFP4 in throughput mode on 1 × NVIDIA RTX PRO 6000 (one overlapping private new-domain test excluded and remaining private tests scaled onto the same reference distribution) |

