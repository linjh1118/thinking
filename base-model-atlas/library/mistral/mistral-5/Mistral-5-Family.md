---
title: "Mistral 5 · Nano / Flash（NemoChonk Preview）"
type: model-note
html_tabs: true
tags: [base-model, model-note, agent-training]
created: 2026-12-18
updated: 2026-12-18
status: read
---

# Mistral 5 · Nano / Flash（NemoChonk Preview）

> [!tldr] 我的判断
> Mistral 5 的主要价值是把长上下文、图像输入与工具调用压到两种可自托管的 MoE 尺度；Nano 与 Flash 是同一代发布族。本次最值得复用的是参数与推理路径的分工，而不是“所有任务都领先”的宣传。代码基准、内部业务任务和安全拒绝分别有不同证据等级。

## 首发、家族与开放边界
官方博客 datePublished=2026-12-17T12:00:06Z，即北京时间 **12/17 20:00:06**；两张模型卡 Changelog 也写 12/17。这里采用同日发布族，不把 Nano、Flash、MXFP4、FP8 或 API SKU 分成新正代。博客 dateModified 不是首发。此前仓库创建、torrent、OpenRouter 上架时间不代替已证公告。此次仅保存公开文字/配置，没有下载权重、打开torrent或启动推理。

| 项目 | Nano Preview | Flash Preview |
|---|---|---|
| 精确总参数 / 激活 | 95.2B / 6.7B | 422.1B / 24.1B |
| 配置子层数 / 宽度 | 72 / 3072 | 92 / 5632 |
| 上下文 | 1,048,576 tokens | 1,048,576 tokens |
| 输入 / 输出 | 文本与图像 / 文本 | 文本与图像 / 文本 |
| 推理努力 | low / high（默认）/ max | 同左 |
| 发布形态 | 开放权重预览、API | 开放权重预览、API |

![同族双尺度机制，非实测](src/assets/handdrawn-20261218.png)

## 结构：稀疏激活不等于不占总权重
两者均从头预训练，并非给现有开源基座加个adapter。配置与公开运行库共同指向 GDP 线性注意力和 Sparse MQA 的混合、512路由专家（每token选10）加1共享专家、shortcut MoE、从预训练开始的 MTP。GDP 并非普通全注意力的同义词；疏注意力top-k=2048属于所保存配置，不能把它当context长度。

Nano/Flash 的专家中间维度4096/7168，专家latent维度768/1536；视觉部分是30层、宽2048、patch14的Pixtral编码器，最高1540px与patch merge。MTP配置depth=3，但n_layers=1；“3-token预测”不意味着必有三套独立MTP层或每次都接受三token。宽残差配置num_residuals=3。这些是原始params.json与运行库公开结构，尚非完整训练技术报告。

## 预训练与后训练：已知和未知
公开原卡称两阶段70/30数据课程、Muon优化器（路由相关参数用AdamW）、MXFP8训练、NVIDIA DSX平台与Megatron；Mistral/NVIDIA联合预训练、Mistral后训练。未给本轮完整token数、数据逐源配比、去污染清单、训练步数、所有loss与对齐消融；不能从“70/30”推导整个训练集由谁贡献。搜索结果可能显示新的91.31/8.69文字，但本轮冻结原件未出现，不把摘要补写成已归档事实。

## 基准怎样读：保留不领先的项目
12/23当前原卡Nano AA Index **35.6**，与博客图一致；历史归档卡35.7已更正，不当新实验。Flash AA40.4略低DeepSeek1214的40.6；其AA-Omniscience非幻觉54.9低于GLM61.1与Ergo77.4。Nano Omniscience准确19.7低于Inkling33.8，HLE24.6低于28.7。整体效率主张不等于逐项胜出。

Coding Agent Index：Nano31.1低于同Mistral Vibe中的GLM5.3Flash36.8；Flash43.1高于OpenCode中的GLM5.3 40.1、低于DeepSeek Harness中的49.0。**Flash横向不是统一harness复跑**；不同表中的Terminal32.8/25.8、44.4/47.0不应混并成同一数。

Cyber Index是初步防御综合，Nano64.4、Flash65.0。Flash对照DeepSeek **1017**，而一般智能/代码表对照 **1214**；后者没有该Cyber分，不能换标签。网络安全能力、恶意请求拒绝97.7–100%和KYC Cyber Program是三个不同口径，未执行任何安全测试。

博客内部200个合并PR的Flash77%与301多轮严格rubric任务72.1%属于两套分母；301任务Nano66.7、Flash72.1，相对Large4 27.6的差44.5pp被文字约称45pp。Surge成对排名对Kimi68%、DeepSeek64%，对Opus仅28%，不是普遍68%胜率。前端100任务/12语言采用agentic judge，不等同盲人评；私有表格/CAD成绩缺完整公开题面和分母，留作厂商报告。

## 部署与成本：能装下，不等于满窗快
运行库约58GiB Nano /241GiB Flash。Nano支持单H100/H200；Flash最低2Blackwell、推荐4，或4H200/8H100。权重占用之外还有KV、激活与并发预算，**单卡规格不是1M满窗吞吐保证**。仅TP验证；decode-context、data、expert parallel尚未验证。Blackwell source build可用SM100 FlashMLA，预编译fallback为Triton；Hopper用Humming/Triton/FLA。保留仓库commit依赖说明，不执行安装。

推荐temperature1/top_p1/min_p.005；运行库参考表是旧top_p.95、high、GB300、3-token MTP、GSM8K avg@4与AIME avg@8，不与官方Max AA表混用。模型卡Nano表的FP8描述与发布MXFP4/混合精度内核要结合具体checkpoint解释，不能把量化格式当新模型。

12/17官网每百万tokens价格：Flash输入$0.21、缓存$0.025、输出$0.60；Nano输入$0.105、缓存$0.0125、输出$0.30。仅为冻结报价，未发生调用或付费。权重为 Mistral 5 Ecosystem Open-Weight License，模型服务业务或年收入>$1B组织需单独协议；**运行库Apache-2.0不代表权重无条件Apache/MIT**。

> [!insight] 对Agent Training的启发
> 比较缩小激活量、MTP、注意力混合和训练配方时，先固定harness、工具协议、努力与token预算。Nano同harness不敌更大GLM的代码结果是很有用的反例；不能从Cyber综合优势推导金融Agent收益。公开训练复现还缺完整数据/后训练recipe、N与置信区间。

## 完整官方表格（不同协议分别保留）


### extra-nemo-code.html · 表1

| Model | Params (Total / Active) | Checkpoint Size | Blackwell (`B200` / `GB200` / `B300` / `GB300`) | Hopper (`H100` / `H200`) |
| --- | --- | --- | --- | --- |
| **Mistral 5 Nano** | 95B / 7B | ~58 GiB | **1× GPU** (`TP=1`) | **1× H100 / H200** (`TP=1`) |
| **Mistral 5 Flash** | 422B / 24B | ~241 GiB | **2× minimum**, **4× recommended** (`TP=4`) | **4× H200** (`TP=4`) or **8× H100** (`TP=8`) |


### extra-nemo-code.html · 表2

| Model | GSM8K (`avg@4`) | AIME25 (`avg@8`) | AIME24 (`avg@8`) |
| --- | :---: | :---: | :---: |
| **Mistral 5 Nano** | 97.0 | 94.2 | 96.7 |
| **Mistral 5 Flash** | 97.6 | 93.8 | 99.2 |


### mistral_nano_html_tables.json · 表1

| Specification | Value |
| --- | --- |
| Total parameters | 95.2B |
| Active parameters | 6.7B |
| Context window | 1M tokens |
| Precision | MXFP4 |
| Required hardware | 1x H100 or 1x H200 (FP8) |
| Tokenizer | n4-v6 (~262k vocabulary) |
| Modalities | Text and image input, text output |
| Reasoning effort | Low / High / Max (default: High) |
| License | Mistral 5 Ecosystem Open-Weight License |


### mistral_nano_html_tables.json · 表2

| Effort | Characteristics |
| --- | --- |
| Low | Fastest responses, suited to simple and well-defined tasks |
| High (default) | Balances response time and accuracy for most workloads |
| Max | Most thorough reasoning, suited to complex multi-step task |


### mistral_nano_html_tables.json · 表3

| Benchmark | Mistral 5 Nano Preview (Max)95.2B total, 6.7B active | Inkling 2 Small594B total, 17B active | Qwen4 35B A3B (xhigh)35B total, 3B active | Qwen3.8-Flash-Next125B total, 6B active |
| --- | --- | --- | --- | --- |
| Intelligence Index total | 35.6 | 30.7 | 24.7 | 28.2 |
| AA-Briefcase v1.1 | 54.6 | 51.4 | 49.4 | 53.2 |
| AutomationBench-AA | 70.2 | 45.6 | 57.9 | 55.9 |
| GDP.pdf | 23.6 | 25.2 | 15.6 | 15.6 |
| FrontierCode 2.0-AA | 28.2 | 25.4 | 16.1 | 27.1 |
| Terminal-Bench 4.1 | 32.8 | 13.6 | 21.2 | 24.2 |
| Terminal-Bench-Science 0.1 | 18.1 | 5.7 | 5.2 | 7.1 |
| CritPt v2 Hard | 40.0 | 35.0 | 13.5 | 24.5 |
| AA-Omniscience v1.1 Accuracy | 19.7 | 33.8 | 18.9 | 23.5 |
| AA-Omniscience v1.1 Non-hallucination | 82.4 | 73.3 | 79.6 | 53.2 |
| HLE-Diamond | 24.6 | 28.7 | 11.1 | 16.3 |


### mistral_nano_html_tables.json · 表4

| Benchmark | Mistral 5 Nano Preview (Max)95.2B total, 6.7B activeMistral Vibe | GLM-5.3-Flash (Max)320B total, 18B activeMistral Vibe | Inkling 2 Small594B total, 17B active | Qwen4 35B A3B (xhigh)35B total, 3B active | Qwen3.8-Flash-Next125B total, 6B active |
| --- | --- | --- | --- | --- | --- |
| Coding Agent Index total | 31.1 | 36.8 | – | – | – |
| Terminal-Bench 4.1 | 25.8 | 34.3 | – | – | – |
| SWE-Atlas-QnA-AA | 48.4 | 57.3 | – | – | – |
| FrontierCode 2.0 | 19.2 | 18.8 | – | – | – |


### mistral_nano_html_tables.json · 表5

| Benchmark | Mistral 5 Nano Preview95.2B total, 6.7B active | GLM-5.3-Flash (Max)320B total, 18B active | Inkling 2 Small594B total, 17B active | Qwen4 35B A3B (xhigh)35B total, 3B active | Qwen3.8-Flash-Next125B total, 6B active |
| --- | --- | --- | --- | --- | --- |
| Cyber Index total | 64.4 | 49.9 | – | – | – |
| CWE-Bench-AA | 68.3 | 55.8 | – | – | – |
| DeepsecBench-AA (F2) | 41.6 | 19.9 | – | – | – |
| CyberGym-E2E-AA | 83.2 | 74.0 | – | – | – |


### mistral_flash_html_tables.json · 表1

| Specification | Value |
| --- | --- |
| Total parameters | 422.1B |
| Active parameters | 24.1B |
| Context window | 1M tokens |
| Required hardware | 8xH100, 4xH200, 2xB200 or 2xB300 |
| Tokenizer | n4-v6 (~262k vocabulary) |
| Modalities | Text and image input, text output |
| Reasoning effort | Low / High / Max (default: High) |
| License | Mistral 5 Ecosystem Open-Weight License |


### mistral_flash_html_tables.json · 表2

| Effort | Characteristics |
| --- | --- |
| Low | Fastest responses, suited to simple and well-defined tasks |
| High (default) | Balances response time and accuracy for most workloads |
| Max | Most thorough reasoning, suited to complex multi-step tasks |


### mistral_flash_html_tables.json · 表3

| Benchmark | Mistral 5 Flash Preview (Max)422.1B total, 24.1B active | DeepSeek V4.1 Flash 1214 (Max)552B total, 8B active (prefill) / 16B (decode) | GLM-5.3744B total, 40B active | Amazon Ergo1.1T total, 55B active |
| --- | --- | --- | --- | --- |
| Intelligence Index total | 40.4 | 40.6 | 31.3 | 38.0 |
| AA-Briefcase v1.1 | 58.7 | 56.8 | 49.9 | 56.5 |
| AutomationBench-AA | 71.4 | 73.4 | 62.2 | 69.0 |
| GDP.pdf | 27 | 22.8 | 11.2 | 16.2 |
| FrontierCode 2.0-AA | 24.9 | 28.4 | 21.6 | 28.8 |
| Terminal-Bench 4.1 | 44.4 | 53.0 | 40.9 | 49.0 |
| Terminal-Bench-Science 0.1 | 22.9 | 30.5 | 9.5 | 19.5 |
| CritPt v2 Hard | 53.5 | 42.0 | 33.5 | 38.0 |
| AA-Omniscience v1.1 Accuracy | 36.7 | 38.8 | 32.3 | 34.0 |
| AA-Omniscience v1.1 Non-hallucination | 54.9 | 35.8 | 61.1 | 77.4 |
| HLE-Diamond | 32.7 | 33.1 | 17.9 | 20.5 |


### mistral_flash_html_tables.json · 表4

| Benchmark | Mistral 5 Flash Preview (Max)Mistral Vibe | DeepSeek V4.1 Flash 1214 (Max)DeepSeek Harness | GLM-5.3 (Max)OpenCode |
| --- | --- | --- | --- |
| Coding Agent Index total | 43.1 | 49.0 | 40.1 |
| Terminal-Bench 4.1 | 47.0 | 54.0 | 40.4 |
| SWE-Atlas-QnA-AA | 57.5 | 63.4 | 58.6 |
| FrontierCode 2.0 | 24.7 | 29.5 | 21.3 |


### mistral_flash_html_tables.json · 表5

| Benchmark | Mistral 5 Flash Preview422.1B total, 24.1B active | DeepSeek V4.1 Flash 1017 (Max)552B total, 8B active (prefill) / 16B (decode) | GLM-5.3 (Max)744B total, 40B active |
| --- | --- | --- | --- |
| Cyber Index total | 65.0 | 56.8 | 36.4 |
| CWE-Bench-AA | 67.5 | 69.2 | 55.8 |
| DeepsecBench-AA (F2) | 45.2 | 24.9 | 24.3 |
| CyberGym-E2E-AA | 82.4 | 76.3 | 29.0 |


## 官方来源与原始材料

- [S1] [官方原文 · extra-nemo-nano-raw.md](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview/raw/main/README.md)；离线原件 `src/extra-nemo-nano-raw.md`。
- [S2] [官方原文 · extra-nemo-flash-raw.md](https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview/raw/main/README.md)；离线原件 `src/extra-nemo-flash-raw.md`。
- [S3] [官方原文 · extra-nemo-code.md](https://raw.githubusercontent.com/mistral/Mistral5-NemoChonk-Preview/main/README.md)；离线原件 `src/extra-nemo-code.md`。
- [S4] [官方原文 · extra-mistral5-blog.html](https://mistral.ai/news/mistral-5/)；离线原件 `src/extra-mistral5-blog.html`。
- [S5] [官方原文 · extra-mistral-nano-params.json](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview/raw/main/params.json)；离线原件 `src/extra-mistral-nano-params.json`。
- [S6] [官方原文 · extra-mistral-flash-params.json](https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview/raw/main/params.json)；离线原件 `src/extra-mistral-flash-params.json`。

> 📊 相关可视化: [[Topics/13_base_model/Mistral/261217_Mistral_5/mistral5_poster_zh.html|中文 Poster]]

## 官方图归档

七张原始SVG的几何、文字和数据片段保存于src/assets/official-blog-chart-1至7.svg，原样保留；其配色依赖原站CSS，未冒称已完成离线视觉复现。完整原图见官方博客与归档HTML，完整模型卡数表在上方。


## 12/23官方资料修订

当前Nano官方卡AA总分从35.7更正为35.6，与博客一致；旧35.7仅为历史卡值。Discovery是研究团队，不是新checkpoint。

[本轮原卡](src/updates/2026-12-23/model-card.md) · [官方模型页](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview)。旧材料保留作历史，不将lastModified当新首发。
