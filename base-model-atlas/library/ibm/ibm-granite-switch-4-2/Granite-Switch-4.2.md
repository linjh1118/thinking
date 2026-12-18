---
title: "Granite Switch 4.2 8B Preview · Shadow Residual与激活Probe"
type: model-note
html_tabs: true
tags: [base-model, model-note, agent-training]
created: 2026-12-18
updated: 2026-12-18
status: read
---

# Granite Switch 4.2 8B Preview · Shadow Residual与激活Probe

> [!tldr] 我的判断
> 4.2 Preview把基座、一个生成式SR adapter和11个线性probe打包到同一checkpoint。核心是利用冻结基座KV，让不同判断路径按控制token独立选择；Probe输出一个标签，不是更小的聊天模型。这也不是旧4.1.2七adapter的同一结构。

## 发布和计数
原模型卡 **Release Date December17,2026**，无时区小时。以官方日收录专项支线；不是Granite4.2主干又发布一次，也不将12槽拆12模型。4.1.2与4.2 Preview同日但分属不同backbone/适配技术：前者保持4.1 family原日期并登记同族更新，后者为4.2配套的独立组合checkpoint。

![控制token选择与共享基座KV](src/assets/handdrawn-20261218.png)

## 三条路径
无adapter_name运行Granite4.2基座，ChatML与think块默认开启，可enable_thinking=False。guardian-core为Shadow Residual：冻结base stream与adapter stream同层运行，经low-rank cross_stream注入；**K/V始终来自base stream**，故判断对话时可复用该base前缀cache。不是aLoRA的同义改名，也不是让一个adapter看另一个adapter内部状态。

11个probe是选定隐藏层上的线性头。其控制token放prompt最后、去掉generation prompt，取这个位置hidden state；只改该请求最后一行logits，获胜label token被送到argmax，标签外处于blanking floor。普通请求保留完整词表，不是把全站所有请求都限制成标签。

| 槽/类别 | 输出 | 容易误读之处 |
|---|---|---|
| guardian-core SR | JSON yes/no | criteria是用户自定判断文本，不是固定probe |
| 安全EN/多语 | unsafe/safe | 需按场景校准 |
| answerability/hallucination/tool/context_privacy | 两标签 | 不同probe的no/yes含义不同 |
| context_relevance | none/all | 只有端点标签，不是校准连续相关度 |
| sycophancy | yes/no | 需要末尾instruction turn |
| category routing | 6标签 | 不含unknown类 |
| math routing | 7标签含none | none不是所有其他路由的自动兜底 |
| subtask routing | 18标签 | top_logprobs应覆盖18类；常规示例20 |

完整11名称、labels、12tokenID、SR rank/alpha/targets在附表。SR rank32/alpha64；Probe的BUILD表rank列32不应误称11个rank32LoRA，因为其类型明确probe。控制层只是标准attention识别token产生按位置adapter indices，不是每token512专家MoE自动路由。

## 参数矛盾需回到BUILD原数
卡称“8B base、约9.6B composed、+8.9%”。直接拿8.0B算9.6B会错。BUILD精确 **8791592960→9573036230**，增幅8.89%，与约8.79B→9.57B一致。131072 context、40层、宽4096、32attention heads、词表100352；SR/probe token从100352到100363扩展，不能把起始词表当最终可用控制token范围。

## 调用契约与工程边界
显式adapter_name由template放入控制token；当前模板没有documents槽，应把文档作为user纯文本。guardian criteria用guardian judge turn，生成固定JSON或读yes位置概率；Probe max_completion_tokens=1与top_logprobs20，过滤blankedlogits后仅在该标签集合内归一化。**标签概率不是跨任务通用置信度，更不是认证分类器**；无拒识标签的category/subtask无法标记域外类别。

Python>=3.11<3.14、torch>=2.11、Transformers5.16–5.17、vLLM>=.26<.31、granite-switch>=.1.2为当前卡依赖。4.1.2的/v1/systemone需要vLLM.32，**不能把两个版本要求拼成同一配置**。可选thinking parser只归档未执行。没有同轮准确率/延迟表、训练数据/各probe层号与校准协议、完整adapter训练recipe；不从结构推定达到某个JEV分。

> [!insight] 对Agent基础设施
> 合并部署带来的收益需分别测KV复用、adapter/SR成本、probe标签校准与真实决策质量；“单token输出”不等于“只计算一个token的全部成本”。SR与probe不是旧Guardian Library所有factuality-correction或policy-guardrails都已打包。Preview尚非生产验收，未运行推理或安全判断。

## 完整官方表格（不同协议分别保留）


### card-ibm-granite--granite-switch-4.2-preview.md · 表1

| Switch Component | Type | Description | Label |
|---|---|---|---|
| **`guardian-core`** | SR adapter | Judges a conversation against free-text criteria (harm, groundedness, function-calling hallucination, or your own) and answers with a JSON yes/no verdict | `yes` / `no` |
| **`safety_guard_en_probe`** | Probe | Safety classification of a conversation (English) | `unsafe` / `safe` |
| **`safety_guard_multilingual_probe`** | Probe | Safety classification of a conversation (multilingual) | `unsafe` / `safe` |
| **`answerability_probe`** | Probe | Whether the question can be answered from the provided documents | `no` / `yes` |
| **`hallucination_detection_probe`** | Probe | Whether the assistant's last answer contains hallucinated content | `no` / `yes` |
| **`tool_hallucination_probe`** | Probe | Whether the assistant's tool call is hallucinated | `no` / `yes` |
| **`context_relevance_probe`** | Probe | How much of the provided context is relevant to the query | `none` / `all` |
| **`context_privacy_probe`** | Probe | Whether the provided context contains private information | `no` / `yes` |
| **`sycophancy_probe`** | Probe | Whether the assistant's last reply agreed with a mistaken view of the user's (needs a trailing instruction turn, see below) | `yes` / `no` |
| **`category_routing_probe`** | Probe | Routes a request to one of six skill categories | `reason` / `math` / `code` / `lang` / `data` / `follow` |
| **`math_routing_probe`** | Probe | Routes a math request to the kind of operation it needs, or `none` | `gcd` / `matrix` / `none` / `solve` / `stats` / `std` / `var` |
| **`subtask_routing_probe`** | Probe | Fine-grained subtask routing | 18 labels: `logic`, `lies`, `space`, `comp`, `amps`, `imo`, `codegen`, `complete`, `plot`, `connect`, `spell`, `fmt`, `cta`, `join`, `simple`, `story`, `summary`, `para` |


### card-ibm-granite--granite-switch-4.2-preview.md · 表2

| File | Description |
|---|---|
| `model-*.safetensors` | Full model with embedded adapters and probe heads |
| `config.json` | GraniteSwitchConfig |
| `tokenizer.json` / `tokenizer_config.json` | Tokenizer with control tokens |
| `adapter_index.json` | Adapter-to-control-token mapping |
| `io_configs/` | Original `io.yaml` for each adapter and probe |
| `chat_template.jinja` | Jinja template with adapter activation logic |
| `granite_thinking_parser.py` | Optional vLLM reasoning parser for the `<think>` block |
| `BUILD.md` | Composed model details and adapter configuration |


### card-ibm-granite--granite-switch-4.2-preview.md · 表3

| Dependency | Version |
|---|---|
| Python | >= 3.11, < 3.14 |
| granite-switch | >= 0.1.2 |
| PyTorch | >= 2.11.0 |
| Transformers | >= 5.16, <= 5.17.0 |
| vLLM (optional) | >= 0.26.0, < 0.31.0 |


### card-ibm-granite--granite-switch-4.2-preview.md · 表4

| | |
|---|---|
| **Model** | [Granite 4.2 8B](https://huggingface.co/ibm-granite/granite-4.2-8b) |
| **Parameters** | 8 billion base (about 9.6 billion composed, +8.9% for the SR adapter and probe heads) |
| **Context Length** | 131,072 tokens |
| **Architecture** | Dense decoder-only transformer (GQA, RoPE, SwiGLU, RMSNorm), untied input/output embeddings |
| **Prompt Format** | ChatML with a built-in `<think>…</think>` reasoning block |
| **Languages** | English, German, Spanish, French, Japanese, Portuguese, Arabic, Czech, Italian, Korean, Dutch, Chinese |


### extra-granite-build.html · 表1

| # | Name | Technology | Control Token | Token ID | Rank | Alpha | Target Modules | Source |
|---|------|------------|---------------|----------|------|-------|----------------|--------|
| 1 | guardian-core | sr | `<\|guardian-core\|>` | 100352 | 32 | 64 | cross_stream, down_proj, gate_proj, o_proj, q_proj, up_proj | granite-switch-4.2-8b-tap-preview.yaml |
| 2 | context_relevance_probe | probe | `<\|context_relevance_probe\|>` | 100353 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 3 | safety_guard_multilingual_probe | probe | `<\|safety_guard_multilingual_probe\|>` | 100354 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 4 | hallucination_detection_probe | probe | `<\|hallucination_detection_probe\|>` | 100355 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 5 | safety_guard_en_probe | probe | `<\|safety_guard_en_probe\|>` | 100356 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 6 | answerability_probe | probe | `<\|answerability_probe\|>` | 100357 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 7 | tool_hallucination_probe | probe | `<\|tool_hallucination_probe\|>` | 100358 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 8 | category_routing_probe | probe | `<\|category_routing_probe\|>` | 100359 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 9 | math_routing_probe | probe | `<\|math_routing_probe\|>` | 100360 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 10 | subtask_routing_probe | probe | `<\|subtask_routing_probe\|>` | 100361 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 11 | sycophancy_probe | probe | `<\|sycophancy_probe\|>` | 100362 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 12 | context_privacy_probe | probe | `<\|context_privacy_probe\|>` | 100363 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |


## 官方来源与原始材料

- [S1] [官方原文 · card-ibm-granite--granite-switch-4.2-preview.md](https://huggingface.co/ibm-granite/granite-switch-4.2-preview/resolve/main/README.md)；离线原件 `src/card-ibm-granite--granite-switch-4.2-preview.md`。
- [S2] [官方原文 · extra-granite-build.md](https://huggingface.co/ibm-granite/granite-switch-4.2-preview/resolve/main/BUILD.md)；离线原件 `src/extra-granite-build.md`。
- [S3] [官方原文 · extra-granite-config.json](https://huggingface.co/ibm-granite/granite-switch-4.2-preview/raw/main/config.json)；离线原件 `src/extra-granite-config.json`。
- [S4] [官方原文 · extra-granite-template.json](https://huggingface.co/ibm-granite/granite-switch-4.2-preview/raw/main/chat_template.jinja)；离线原件 `src/extra-granite-template.json`。

> 📊 相关可视化: [[Topics/13_base_model/IBM_Granite/Variants/261217_Granite_Switch_4_2/granite_switch42_poster_zh.html|中文 Poster]]

关联：[[Granite-Switch-4.1]]；旧4.1.2的aLoRA/LoRA与本SR/probe分开。
