---
title: "LemonDecider Preview：单题前向读出与公开评测污染边界"
type: model-note
release: "2026-12（Preview首日待核；原族2026-10）"
year: 2026
url: "https://huggingface.co/inclusionAI/LemonDecider-4B-preview"
tags: [model-note, base-model, lemon]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-04
updated: 2026-12-06
---

> [!note] 2026-12-06：当前输入合同与成绩修订，非新权重
> 当前原卡将输入门限从8192开放至262144 tokens（含模板），并明确权重未变、最终SFT输入≤8192。合成262100-token单题前向在96GiB PPU上156.300秒、整卡峰值95795MiB，仅证容量和有限归一化概率，不能证明长上下文准确率或校准。公开Index从74.20修订74.16、Raw80.10→80.07、Breadth74.06→74.02，本文表格采用当前原卡；旧src原卡保留。下方12/4手绘图为旧8192门限现场，当前合同以此提示和新表为准。

# LemonDecider Preview：单题前向读出与公开评测污染边界

> [!tldr]
> Preview又名LemonJev，不是v3.2换个API名：文本/JSON、单问题完整state一次前向、末非padding token读出，不接受图像/视频。它训练中包含public-evaluation-derived样本，DI0.3公开Index74.16不能当成clean-data v3.1的无污染提升。

> [!warning] 并入原家族，日期与协议分开
> ModelID lemonjev-4b-decision-20261202-v1含日期，但不是实际首发依据；12月归档、具体日待核，不新增确日事件。保留10月家族与v3.1/v3.2的历史笔记和Poster，当前预览协议不能回写成所有历史版本的协议。完整卡已读，训练数据、日志及独立复现缺失。

## 256K部署核查与文档冲突

> [!tldr]
> 256K是门限与容量验证，没有新模型权重证据。不能用功能8/8冒烟或合成重复文本容量测试替代独立长文语义任务。

新增官方`DEPLOYMENT.md`包版本v1.1-256k：Python3.12、PyTorch2.10+、Transformers5.8+；在PPU-ZW810E单卡96GiB测试。服务提供/health、/v1/models、/v1/systemone，输入不静默截断，超262144返回400；每题独立forward，usage.input_tokens按各题输入求和。当前release校验声明23文件，但本轮未下载权重或运行校验。PPU部署文档提醒保留vendor PyTorch，不能据此替换用户训练环境。

|单题输入tokens|官方部署延迟|整卡峰值MiB|证明范围|
|---:|---:|---:|---|
|10085|1.733s|12550|返回有限归一化概率|
|60085|15.626s|33351|重复合成文本容量|
|262100|156.300s|95795|接近98304MiB整卡上限|

延迟含HTTP和推理、不含首次加载；显存包括常驻和工作区。部署指引日期写12/4，当前12/6取得，不据此补造新发布日。8道功能题choice3/noul2/score3全部通过，只是少量语义明确的冒烟。DEPLOYMENT仍写旧公开分74.20，而当前README已改74.16，二者冲突原样归档；本文以当前README的完整评测表为准，不把部署文档的容量测试当DI成绩。本轮没有重启服务、执行这些测试或停止任何任务。

来源：[官方部署说明](https://huggingface.co/inclusionAI/LemonDecider-4B-preview/blob/main/DEPLOYMENT.md)，原文在src/updates/20261206保存。


## 一次前向究竟怎样定义

> [!tldr]
> 每题一次forward，不是把256题联合一次读出；每个state仍可能262144tokens，不能按题数直接断言相对生成式快多少倍。

![手绘：单题独立读出、Score期望与评测污染警示](src/assets/handdrawn-preview.png)

Qwen3.5-4B+decisionhead；full-attention层改非因果，hybridGDN其余因果结构仍在，不可概括为所有层全双向。每题独立构建完整state，最后非padding token接head，不生成自由文本。BF16权重、FP32概率后处理；本包模板和温度已包含，不重复apply。v3.1曾披露的温度.835655不能自动套给当前版本。

|输出|含义|硬限制|
|---|---|---|
|Choice|归一化选项概率|1–255个选项|
|Noul|肯定yes的概率|不是生成yes/no文字|
|Score|有序、从0开始的概率期望|2–255个等级，不是confidence|
|多题|每题各一次完整stateforward|1–256题|
|输入|文本/JSON|图像/视频拒绝；单题262144tokens硬上限，不截断|

以有序等级j从0开始，Score为Σj·p_j；Choice只说明条件概率读出，不保证校准。打包的local model/runtime可加载说明不等于本轮执行过trust_remote_code；这里没有运行或验证实际预测。

## 分数、分母与训练污染必须同列

> [!tldr]
> Raw80.07、Index74.16、Breadth74.02不同；公开评测衍生训练已显式披露，不能称干净泛化。

|DI0.3领域|Index|Raw|
|---|---:|---:|
|Knowledge|77.65|81.69|
|Language|68.77|76.94|
|Retrieval|72.33|78.28|
|Tools|81.61|83.72|
|Arts|69.09|80.83|
|Overall|74.16|80.07|

总140178可评分请求、43benchmark，机会校正与覆盖惩罚，不支持计错；gold1.2在域内加权，领域25.8/25.8/20/18.3/10。不同领域macro不能随意变成所有样本micro。

clean v3.1为Index63.78/Raw72.09、v3为60.07/69.37。Preview包含公开评测衍生样本，+10.38不是可直接解释为未见泛化改进。DI0.3的公开Index只是board20%；Full0.4.x的60%私有同技能+40%私有新领域是另一版定义，不能拼接在一个score解释里。

官方卡全部表格：

| Property | Value |
|---|---|
| Backbone | Qwen3.5-4B hybrid (linear + periodic full attention) |
| Decision head | Linear readout over the final hidden state, up to 255 options |
| Attention | Non-causal full attention on full-attention layers, SDPA |
| Readout position | Final non-padding token |
| Precision | BF16 weights; FP32 probability post-processing |
| Capacity | 262,144 tokens per question (template included); 1–255 options |
| Modalities | Text and structured JSON only; no images or video |
| Loader | `modeling_lemondecider.LemonDeciderForDecisionClassification`, `trust_remote_code=True` |

| File | Purpose |
|---|---|
| `model-00001-of-00002.safetensors`, `model-00002-of-00002.safetensors` | BF16 weights |
| `model.safetensors.index.json` | Weight index |
| `config.json`, `configuration_lemondecider.py` | Model configuration and loader |
| `modeling_lemondecider.py` | Inference architecture |
| `decision_runtime.py` | Protocol rendering and probability post-processing |
| `model.py` | Python API and CLI |
| `tokenizer.json`, `tokenizer_config.json`, `chat_template.jinja`, `processor_config.json` | Tokenizer and processor |
| `decision_config.json` | Protocol summary |
| `example.json` | Runnable three-type example |
| `SHA256SUMS`, `verify.py` | Integrity manifest and checker |
| `LICENSE`, `LICENSE.code`, `NOTICE` | Licenses and attribution |

| Headline | Score |
|---|---:|
| Decision Index (public) | **74.16** |
| Raw index | 80.07 |
| Breadth skill | 74.02 |

| Area (weight) | Skill | Raw |
|---|---:|---:|
| Knowledge & Reasoning (25.8%) | 77.65 | 81.69 |
| Language Understanding (25.8%) | 68.77 | 76.94 |
| Retrieval & Classification (20.0%) | 72.33 | 78.28 |
| Tools & Automation (18.3%) | 81.61 | 83.72 |
| Arts & Human Taste (10.0%) | 69.09 | 80.83 |

| Model (Decision Index 0.3, full public suite) | Index | Raw | Knowledge | Language | Retrieval | Tools | Arts |
|---|---:|---:|---:|---:|---:|---:|---:|
| **This model** | **74.16** | **80.07** | **77.65** | 68.77 | 72.33 | **81.61** | **69.09** |
| LemonDecider 4B v3.1 | 63.78 | 72.09 | 46.39 | **70.04** | **73.14** | 72.99 | 57.01 |
| LemonDecider 4B v3 | 60.07 | 69.37 | 40.61 | 68.00 | 68.24 | 74.38 | 47.41 |

## 对训练与使用的判断

> [!tldr]
> 真正需要的是新的独立来源、私有任务与领域外验证，且不把测试集转成训练题。

Preview可用于探索typed决策接口，但评分模型与业务效益要分开。先冻结模板、选项数、token上限与分数类型，在独立材料上测选择正确率、校准、拒绝/硬失败、上下文增长与wallclock；与生成式模型应计相同输入、batch和后处理，而非只比输出token数。训练不得导入Bench具体题目、答案或逐题rubrics；当前公开分仅描述该bench-track能力。

代码/底座Apache2、协议DenisYarats MIT分别保留。来源：[官方Preview完整卡](https://huggingface.co/inclusionAI/LemonDecider-4B-preview)。原卡SHA在src/retrieval_manifest.json；旧包、v3.1/v3.2原材料与结果保持历史版本，不覆盖成Preview分数。

## 相关研究与可视化

> [!insight]
> 固定模型版本、输入合同、外围工具、采样预算和最终状态验证，才能比较训练是否带来收益。以下只整理第一手材料，没有下载权重、执行远程模型代码或独立复测。

关联：[[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/LemonDecider-Preview|LemonDecider Preview]] · [[Topics/13_base_model/Google_Gemini/Variants/261204_MedGemma_2/MedGemma-2|MedGemma 2]]。比较的是证据边界与工作流，不把不同任务的分数直接相减。

> 📊 相关可视化: [[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/lemondecider_preview_poster_zh.html|中文 Poster]]


## 2026-12-08 官方资料修订（非新正代）

> [!note]
> 当前原卡删除两处“public-evaluation-derived / benchmark-track”解释文字，不能据此证明 checkpoint 或训练语料变干净。原11/4、12/6归档证据及评测污染边界继续保留；不补写clean-data结论，不新建发布事件。
