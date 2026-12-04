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
updated: 2026-12-04
---

# LemonDecider Preview：单题前向读出与公开评测污染边界

> [!tldr]
> Preview又名LemonJev，不是v3.2换个API名：文本/JSON、单问题完整state一次前向、末非padding token读出，不接受图像/视频。它训练中包含public-evaluation-derived样本，DI0.3公开Index74.20不能当成clean-data v3.1的无污染提升。

> [!warning] 并入原家族，日期与协议分开
> ModelID lemonjev-4b-decision-20261202-v1含日期，但不是实际首发依据；12月归档、具体日待核，不新增确日事件。保留10月家族与v3.1/v3.2的历史笔记和Poster，当前预览协议不能回写成所有历史版本的协议。完整卡已读，训练数据、日志及独立复现缺失。

## 一次前向究竟怎样定义

> [!tldr]
> 每题一次forward，不是把256题联合一次读出；每个state仍可能8192tokens，不能按题数直接断言相对生成式快多少倍。

![手绘：单题独立读出、Score期望与评测污染警示](src/assets/handdrawn-preview.png)

Qwen3.5-4B+decisionhead；full-attention层改非因果，hybridGDN其余因果结构仍在，不可概括为所有层全双向。每题独立构建完整state，最后非padding token接head，不生成自由文本。BF16权重、FP32概率后处理；本包模板和温度已包含，不重复apply。v3.1曾披露的温度.835655不能自动套给当前版本。

|输出|含义|硬限制|
|---|---|---|
|Choice|归一化选项概率|1–255个选项|
|Noul|肯定yes的概率|不是生成yes/no文字|
|Score|有序、从0开始的概率期望|2–255个等级，不是confidence|
|多题|每题各一次完整stateforward|1–256题|
|输入|文本/JSON|图像/视频拒绝；单题8192tokens硬失败，不截断|

以有序等级j从0开始，Score为Σj·p_j；Choice只说明条件概率读出，不保证校准。打包的local model/runtime可加载说明不等于本轮执行过trust_remote_code；这里没有运行或验证实际预测。

## 分数、分母与训练污染必须同列

> [!tldr]
> Raw80.10、Index74.20、Breadth74.06不同；公开评测衍生训练已显式披露，不能称干净泛化。

|DI0.3领域|Index|Raw|
|---|---:|---:|
|Knowledge|77.87|81.86|
|Language|68.71|76.91|
|Retrieval|72.41|78.35|
|Tools|81.54|83.68|
|Arts|69.04|80.74|
|Overall|74.20|80.10|

总140178可评分请求、43benchmark，机会校正与覆盖惩罚，不支持计错；gold1.2在域内加权，领域25.8/25.8/20/18.3/10。不同领域macro不能随意变成所有样本micro。

clean v3.1为Index63.78/Raw72.09、v3为60.07/69.37。Preview包含公开评测衍生样本，+10.42不是可直接解释为未见泛化改进。DI0.3的公开Index只是board20%；Full0.4.x的60%私有同技能+40%私有新领域是另一版定义，不能拼接在一个score解释里。

官方卡全部表格：

| Property | Value |
|---|---|
| Backbone | Qwen3.5-4B hybrid (linear + periodic full attention) |
| Decision head | Linear readout over the final hidden state, up to 255 options |
| Attention | Non-causal full attention on full-attention layers, SDPA |
| Readout position | Final non-padding token |
| Precision | BF16 weights; FP32 probability post-processing |
| Capacity | 8,192 tokens per question (template included); 1–255 options |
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
| Decision Index (public) | **74.20** |
| Raw index | 80.10 |
| Breadth skill | 74.06 |

| Area (weight) | Skill | Raw |
|---|---:|---:|
| Knowledge & Reasoning (25.8%) | 77.87 | 81.86 |
| Language Understanding (25.8%) | 68.71 | 76.91 |
| Retrieval & Classification (20.0%) | 72.41 | 78.35 |
| Tools & Automation (18.3%) | 81.54 | 83.68 |
| Arts & Human Taste (10.0%) | 69.04 | 80.74 |

| Model (Decision Index 0.3, full public suite) | Index | Raw | Knowledge | Language | Retrieval | Tools | Arts |
|---|---:|---:|---:|---:|---:|---:|---:|
| **This model** | **74.20** | **80.10** | **77.87** | 68.71 | 72.41 | **81.54** | **69.04** |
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
