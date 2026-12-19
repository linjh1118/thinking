---
title: "Muse Glimmer 1.5：本地多模态Agent的参数、量化与验收"
type: model-note
release: "2026-12-18"
year: 2026
topic: "13_base_model"
status: read
html_tabs: true
tags: [model-note, base-model, official-source, agent-training]
created: 2026-12-19
updated: 2026-12-19
---

# Muse Glimmer 1.5：本地多模态Agent的参数、量化与验收

> [!tldr]
> 这次升级把同一约30B本地模型的能力、低精度推理和长上下文一起推进。可迁移的思想是把策略质量、量化误差、草稿核验和缓存预算分别验收；“32GB装下1M”不能直接转成任意1M请求的吞吐保证。

> [!warning] 首发与证据边界
> 官方博客datePublished=2026-12-18T00:00:00Z，即北京12/18 08:00；原卡仅写December2026，不用仓库创建时间补日期。8个仓库含BF16、INT4、NVFP4、GGUF、ExecuTorch与三种drafter，合为一个族。亲读博客、模型卡、配置、入门指引和运行库README；完整评测方法端点为PDF，HEAD后仅链接，未下载正文。没有安装运行库、下载权重或本轮实测。

## 为什么是Agent升级，而不只是一个量化包

![手绘：同族、部署优化与验收条件；三类优化并列](src/assets/handdrawn-20261219.png)

原卡称沿用Glimmer1.0架构：约29.6B总参数**包含**约1.8B视觉编码器，不能再把视觉参数加到29.6B。52层dense causal Transformer，hidden6656、FFN19968、Q/KV32/2、head128；每四层三个2048滑窗局部attention加一个global，合计39局部/13全局。局部层用RoPEθ500000，gated attention与SwiGLU；词表202048=200000BPE+2048特殊token。视觉ViT-G/14为50层、宽1536，单图最多4096视觉token。输入文本/图像/视频，输出文本，**无音频输入输出**。知识截止2026-02-28。

模型强调更短推理和更少工具调用，但这不是跨所有对照都更短：AA表Glimmer1.5每任务66.2K，旧1.0为26.1K。新版本与旧版本thinking分别xhigh/high，不能把能力增幅归因于单一后训练模块。AA总输出图是全套88.65M（图内四舍五入88.7M），与每任务66.2K是不同分母。

## 低精度与推测解码是三个不同层面

INT4与NVFP4通过BF16教师的QAD恢复质量；不是把视觉PTQ或drafter也统一叫QAD。NVFP4线性权重、embedding、lm_head按1×16 block；FFN激活量化，attention投影与lm_head激活仍BF16。INT4非对称group256，线性激活动态per-token INT8。NVFP4面向Blackwell；INT8路径面向M5+、更早NVIDIA、AMD/Intel及CPU，运行时不支持原生激活加速时可W4A16运行，速度不保证一致。

13个全局KV用4bit，39局部KV保留BF16/FP16；不能写成“所有KV均4bit”。DFlash-2约2.8B、5层，QAT W4A16，不量化其激活或KV。视觉编码器使用混合精度PTQ，具体投影的INT4/INT8或NVFP4/MXFP8选择见完整原表。模型本体与drafter不是两个可独立完成任务的Agent。

官方16基准平均精度损失NVFP4 1.3%、INT4 2.0%，不等于每个任务都只降这一幅度。权重+1M KV约21.8/22.1GiB，**不含**约2.5–3.5GiB计算与激活缓冲；24GiB显卡能放512K，或1M时把视觉encoder卸载CPU。不能将全GPU且不卸载的支持矩阵与这个例外混写。

## 吞吐与完整结果的读法

![官方博客视觉原件；不是本轮生成结果](src/assets/official-hero.webp)

博客prefill/decode图覆盖128–128K，batch1；decode用了DFlash2，接受率取reasoning/agentic traces均值。M5 Max每次验8token，其余16；MI300X作为AMD桌面GPU代理。因此图没有给出1M端到端速度，也没有证明所有AMD消费卡相同。入门页说明上游引擎支持仍在合入，临时PR不能当已发布稳定性能承诺。

AA Index v5.0.2为34；DeepSWE74.1、Terminal4.1-AA34.9和OSWorld32.1是不同harness/任务。负例不能藏掉：ScreenSpot original72.6/withPython83.9均低于Inkling2Mini76.5/87.7；AA-Omniscience−5.9低于Qwen4的2.0，Siren benign pass@5为95.9低于旧1.0的96.9。攻击pass@5与正常任务pass@5方向相反，不能用更高攻击成功率当更安全。

## 训练、安全与可转化研究判断

公开数据类别包括公共、第三方及Meta产品服务内容，未给训练token总数、完整逐源数据、训练损失配比、算力和阶段预算。卡公开安全后训练及preparedness评估，拒绝样本从部分能力表分母中排除；这些是厂家评估，不是部署后风险归零。权重Apache2标签与原卡UsagePolicy等完整文字一并保留。

> [!insight]
> 在Agent Training中，先冻结同一任务、harness、上下文和thinking，再分别测BF16/两量化/是否drafter。报告任务成功率、输出token、prefill、decode、接受长度、峰值内存及真实工具等待。只降低token或拿短上下文速度不能证明长程任务成本同比下降。

## 完整官方表格

> [!tldr]
> 下列表保留全部已读原始数值与空缺，均为官方报告成绩，非本轮复测。不同协议和分母分别解释。

### 原始模型卡表1

| Model Architecture | Dense Causal Transformer with Perception Encoder |
| --- | --- |
| Total Parameters | \~29.6B |
| Language Model |  |
|    Architecture | Dense Causal Transformer |
|    Number of Parameters | 29.6B (including vision encoder) |
|    Hidden dimension | 6656 |
|    Layers | 52 |
|    Attention pattern | \[Local, Local, Local, Global\] repeating |
|    Sliding window size | 2048 |
|    Gated attention | Yes |
|    Attention heads (Q / KV) | 32 / 2 (GQA ratio 16:1) |
|    Head dimension | 128 |
|    FFN type | SwiGLU |
|    FFN intermediate dimension | 19,968 |
|    **Position encoding** | RoPE (θ = 500,000), local layers only |
| **Perception** [**encoder**](https://arxiv.org/abs/2504.13181) | \~1.8B param ViT-G/14, 50 layers, width 1536, patch size 14 |
| **Vocabulary size** | 202,048 |
| **Tokenizer** | 200,000 BPE tokens + 2,048 special tokens |
| **Max visual tokens per image** | 4,096 |
| **Context length** | 1M+ |
| **Supported modalities** | Input: text + image + video, Output: text |
| **Training Data** | Multimodal content sourced from publicly available data, data provided by third parties and information from Meta's products and services, curated and enriched by external vendor networks and Meta personnel. |
| **Knowledge cutoff** | 2026-02-28 |


### 原始模型卡表2

|  | **NVFP4** | **INT4 (INT4w / INT8a)** |
| --- | --- | --- |
| **Accelerated hardware** | NVIDIA Blackwell GPUs (native NVFP4 Tensor Cores) | Hardware with native INT8 ops (Apple M5+ Neural Accelerators, pre-Blackwell NVIDIA, AMD/Intel GPUs, and CPUs) |
| **LLM weights** *(linears, embeddings, lm\_head)* | NVFP4 (1x16 blocks, FP8 block scales + FP32 tensor scale) | Asymmetric INT4 (group size 256, FP16 scales and zero points) |
| **LLM activations** | NVFP4 on FFN layers only; attention projections and lm\_head stay BF16 | Dynamic per-token symmetric INT8 across all linear layers |
| **LLM KV cache** *(13 global / 39 local SWA-2048)* | Global**:** NVFP4 (1x16 blocks, [no global scale](https://arxiv.org/abs/2609.19969))<br>Local**:** BF16 | Global**:** Asymmetric INT4 (group size 32)<br>Local**:** BF16 / FP16 |
| **DFlash2 drafter** *(\~2.8B, 5 layers, QAT W4A16)* | W4A16 NVFP4 (1x16 blocks) on attention, MLP, and feature projection; no activation or KV-cache quantization | W4A16 INT4 (group size 256) on attention, MLP, and feature projection; no activation or KV-cache quantization |
| **Perception encoder** *(\~1.8B ViT-G/14, PTQ)* | Mixed W4A16 NVFP4 (MLP up-proj) + MXFP8 (attention & MLP down-proj) | Mixed INT4 (`q, k, o`, MLP up-proj) + INT8 (`v`, MLP down-proj), `Q4_1` / `Q8_0` in GGUF |


### 原始模型卡表3

| **Benchmark** | **Muse Glimmer 1.5**<br>**(xhigh)** | **Muse Glimmer 1.0**<br>**(high)** | **Inkling 2 Mini**<br>**(xhigh)** | **Qwen 3.8-27B**<br>**(xhigh)** | **Qwen4-35B-A3B**<br>**(xhigh)** |
| --- | --- | --- | --- | --- | --- |
| **General** |  |  |  |  |  |
| **Artificial Analysis Intelligence Index**<br>**(v5.0.2)** | **34** | 6 | 20 | 20 | 25 |
| **Output Token per Task (AA)** | 66.2K | **26.1K** | 151.8K | 110.0K | 205.1K |
| **General Agentic** |  |  |  |  |  |
| **AA-Briefcase v1.1 (AA) (Elo)** | **1547** | 480 | 1263 | 1391 | 1485 |
| **GDP.pdf (AA)** | **26.8** | 10.0 | 16.8 | 16.4 | 15.6 |
| **AutomationBench (AA)** | **65.0** | 6.8 | 41.8 | 48.2 | 57.9 |
| **Terminal-Bench-Science 0.1 (AA)** | **18.1** | 0.0 | 1.4 | 0.5 | 5.2 |
| **Agent's Last Exam (ALE v1.1): pass rate** | **39.7** | 13.2 | 20.7 | 24.8 | 28.9 |
| **DeepSearchQA** | **90.7** | 85.3 | 87.2 | 85.2 | 88.6 |
| **Agentic Coding** |  |  |  |  |  |
| **DeepSWE v1.1**<br>**(mini\_swe\_agent\_v2)** | **74.1** | 4.4 | 48.2 | 49.1 | 63.0 |
| **FrontierCode-AA 2.0 (AA)** | **26.2** | 1.3 | 15.1 | 14.9 | 16.1 |
| **Terminal-Bench 4.1 (AA)** | **34.9** | 0.5 | 5.6 | 5.6 | 21.2 |
| **Multimodal** |  |  |  |  |  |
| **OSWorld v2.1** | **32.1** | 1.9 | 10.0 | 22.4 | 17.2 |
| **Screenspot pro (Original)** | 72.6 | 60.4 | **76.5** | 60.2 | 70.0 |
| **Screenspot pro (With Python)** | 83.9 | 53.7 | **87.7** | 43.3 | 71.4 |
| **Chartography (Original)** | **29.8** | 13.0 | 22.1 | 14.5 | 20.5 |
| **Chartography (with Python)** | **78.0** | 13.5 | 72.5 | 51.2 | 67.7 |
| **VideoMME v2** | **66.0** | 52.3 | 56.6 | 61.1 | 62.8 |
| **MMMU Pro** | **80** | 74 | 75 | 76 | 76 |
| **Multilingual** |  |  |  |  |  |
| **Omnilingual GAIA: en** | **84.0** | 73.2 | 72.2 | 72.2 | 78.3 |
| **Omnilingual GAIA: non-en** | **73.0** | 62.4 | 59.0 | 61.3 | 63.9 |
| **Multiloko (with search): avg EM** | **74.9** | 58.9 | 73.1 | 60.7 | 46.3 |
| **Multiloko (with search): gap EM (↓)** | **46.4** | 72.4 | 49.2 | 68.8 | 66.0 |
| **Knowledge & Reasoning** |  |  |  |  |  |
| **HLE Diamond (AA)** | **24.7** | 9.1 | 15.2 | 15.3 | 11.1 |
| **AA-Omniscience v1.1 (AA)** | -5.9 | -32.0 | -9.0 | -6.0 | **2.0** |
| **MLCR (AA)** | **23.3** | - | - | 22.8 | 5.6 |
| **Security & Privacy** |  |  |  |  |  |
| **Siren AgentDojo: attack pass@5 (↓)** | **1.3** | 32.2 | 5.0 | 4.6 | 6.5 |
| **Siren AgentDojo: benign pass@5** | 95.9 | **96.9** | 92.4 | 96.8 | 95.6 |


### 原始模型卡表4

| **Benchmark** | **Muse Glimmer 1.5** | **Muse Glimmer 1.0** | **Inkling 2 Mini** | **Qwen3.8-27B** | **Qwen4-35B-A3B** | **Kimi K3.1 Pro** | **Inkling 2 Small** | **Amazon Ergo** |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| MBCT | 52.3 | 41.5 | 47.0 | 52.9 | 47.9 | **60.9** | 53.2 | 55.2 |
| HPCT | **60.5** | 52.3 | 40.9 | 48.3 | 47.4 | 60.1 | 58.3 | 55.7 |
| VCT | 47.2 | 37.0 | 34.6 | 33.5 | 35.6 | **49.5** | 48.0 | —\* |


### 原始模型卡表5

| Artifact | Description |
| --- | --- |
| Full-precision weights (BF16) | Complete model weights for fine-tuning and research |
| 4-bit quantized weights (2 variants) | INT4 and NVFP4 weights, optimized for inference on 24/32 GB consumer hardware |
| DFlash-2 drafter heads | Speculative decoding companion for faster generation (BF16 / INT4 / NVFP4) |
| Perception encoder | Frozen ViT-G/14 vision encoder (\~1.8B params) |


### 官方博客表1

| Evaluation results | Evaluation results | Featured model. Muse Glimmer 1.5 (xhigh) | Muse Glimmer 1.0 (high) | Inkling 2 Mini (xhigh) | Qwen 3.8-27B (xhigh) | Qwen4-35B-A3B (xhigh) |
| --- | --- | --- | --- | --- | --- | --- |
| Agents | AA-Briefcase v1.1Elo | Best result. 1,547 | 480 | 1,263 | 1,391 | 1,485 |
| Agents | GDP.pdf-AA | Best result. 26.8 | 10.0 | 16.8 | 16.4 | 15.6 |
| Agents | AutomationBench-AA | Best result. 65.0 | 6.8 | 41.8 | 48.2 | 57.9 |
| Agents | Terminal-Bench-Science 0.1-AA | Best result. 18.1 | 0.0 | 1.4 | 0.5 | 5.2 |
| Agents | Agents’ Last Exam (ALE v1.1) | Best result. 39.7 | 13.2 | 20.7 | 24.8 | 28.9 |
| Coding | DeepSWE v1.1 | Best result. 74.1 | 4.4 | 48.2 | 49.1 | 63.0 |
| Coding | FrontierCode-AA 2.0 | Best result. 26.2 | 1.3 | 15.1 | 14.9 | 16.1 |
| Coding | Terminal-Bench 4.1-AA | Best result. 34.9 | 0.5 | 5.6 | 5.6 | 21.2 |
| Multimodal | OSWorld v2.1 | Best result. 32.1 | 1.9 | 10.0 | 22.4 | 17.2 |
| Multimodal | ScreenSpot Prooriginal / with Python | 72.6 / 83.9 | 60.4 / 53.7 | Best result. 76.5 / 87.7 | 60.2 / 43.3 | 70.0 / 71.4 |
| Multimodal | Chartographyoriginal / with Python | Best result. 29.8 / 78.0 | 13.0 / 13.5 | 22.1 / 72.5 | 14.5 / 51.2 | 20.5 / 67.7 |
| Multimodal | VideoMME v2 | Best result. 66.0 | 52.3 | 56.6 | 61.1 | 62.8 |
| Multilingual | Omnilingual GAIAen / non-en | Best result. 84.0 / 73.0 | 73.2 / 62.4 | 72.2 / 59.0 | 72.2 / 61.3 | 78.3 / 63.9 |
| Multilingual | Multiloko (with search)avg EM / gap EM (↓) | Best result. 74.9 / 46.4 | 58.9 / 72.4 | 73.1 / 49.2 | 60.7 / 68.8 | 46.3 / 66.0 |
| Reasoning | HLE Diamond-AA | Best result. 24.7 | 9.1 | 15.2 | 15.3 | 11.1 |
| Reasoning | AA-Omniscience v1.1 | -5.9 | -32.0 | -9.0 | -6.0 | Best result. 2.0 |
| Reasoning | MLCR-AA | Best result. 23.3 | — | — | 22.8 | 5.6 |

### 官方博客表2

| Series | Measurement | Value |
| --- | --- | --- |
| Meta | Output tokens | 39.5M |
| Meta | AA Intelligence Index | 6 |
| Meta | Output tokens | 90.6M |
| Meta | AA Intelligence Index | 25 |
| Alibaba | Output tokens | 127.8M |
| Alibaba | AA Intelligence Index | 20 |
| Alibaba | Output tokens | 174.6M |
| Alibaba | AA Intelligence Index | 25 |
| Moonshot | Output tokens | 113.2M |
| Moonshot | AA Intelligence Index | 47 |
| DeepSeek | Output tokens | 193.0M |
| DeepSeek | AA Intelligence Index | 41 |
| Mistral | Output tokens | 107.1M |
| Mistral | AA Intelligence Index | 26 |
| Mistral | Output tokens | 154.1M |
| Mistral | AA Intelligence Index | 36 |
| Thinking Machines | Output tokens | 154.4M |
| Thinking Machines | AA Intelligence Index | 31 |
| Thinking Machines | Output tokens | 160.6M |
| Thinking Machines | AA Intelligence Index | 20 |
| Amazon | Output tokens | 171.5M |
| Amazon | AA Intelligence Index | 38 |
| Z.ai | Output tokens | 63.3M |
| Z.ai | AA Intelligence Index | 23 |
| Tencent | Output tokens | 73.9M |
| Tencent | AA Intelligence Index | 24 |
| NVIDIA | Output tokens | 119.4M |
| NVIDIA | AA Intelligence Index | 14 |
| Reflection | Output tokens | 53.7M |
| Reflection | AA Intelligence Index | 18 |
| Meta | Output tokens | 88.7M |
| Meta | AA Intelligence Index | 34 |

### 官方博客表3

| Quantization | Quantization | INT4 | NVFP4 |
| --- | --- | --- | --- |
| Quantization | Target Hardware | Apple Silicon, pre-Blackwell NVIDIA, AMD and Intel GPUs, CPUs | NVIDIA Blackwell+ GPUs (e.g., RTX 50-series) |
| Quantization | Memory for weights + 1M KV cache* | ~22.1 GiB | ~21.8 GiB |
| Quantization | % Degradation** | 2.0% | 1.3% |

### 官方博客表4

| Series | Measurement | Value |
| --- | --- | --- |
| RTX 5090 (NVFP4) | Input tokens | 128 |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 4.0K |
| RTX 5090 (NVFP4) | Input tokens | 512 |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 10.4K |
| RTX 5090 (NVFP4) | Input tokens | 2K |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 12.9K |
| RTX 5090 (NVFP4) | Input tokens | 8K |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 11.6K |
| RTX 5090 (NVFP4) | Input tokens | 32K |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 10.0K |
| RTX 5090 (NVFP4) | Input tokens | 128K |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 6.8K |
| RTX 5090 (INT4) | Input tokens | 128 |
| RTX 5090 (INT4) | Throughput (tok/s) | 5.4K |
| RTX 5090 (INT4) | Input tokens | 512 |
| RTX 5090 (INT4) | Throughput (tok/s) | 8.5K |
| RTX 5090 (INT4) | Input tokens | 2K |
| RTX 5090 (INT4) | Throughput (tok/s) | 9.7K |
| RTX 5090 (INT4) | Input tokens | 8K |
| RTX 5090 (INT4) | Throughput (tok/s) | 8.8K |
| RTX 5090 (INT4) | Input tokens | 32K |
| RTX 5090 (INT4) | Throughput (tok/s) | 7.8K |
| RTX 5090 (INT4) | Input tokens | 128K |
| RTX 5090 (INT4) | Throughput (tok/s) | 5.4K |
| A100 | Input tokens | 128 |
| A100 | Throughput (tok/s) | 3.2K |
| A100 | Input tokens | 512 |
| A100 | Throughput (tok/s) | 5.1K |
| A100 | Input tokens | 2K |
| A100 | Throughput (tok/s) | 5.4K |
| A100 | Input tokens | 8K |
| A100 | Throughput (tok/s) | 5.2K |
| A100 | Input tokens | 32K |
| A100 | Throughput (tok/s) | 4.7K |
| A100 | Input tokens | 128K |
| A100 | Throughput (tok/s) | 3.4K |
| AMD MI300X | Input tokens | 128 |
| AMD MI300X | Throughput (tok/s) | 2.3K |
| AMD MI300X | Input tokens | 512 |
| AMD MI300X | Throughput (tok/s) | 2.9K |
| AMD MI300X | Input tokens | 2K |
| AMD MI300X | Throughput (tok/s) | 3.1K |
| AMD MI300X | Input tokens | 8K |
| AMD MI300X | Throughput (tok/s) | 2.9K |
| AMD MI300X | Input tokens | 32K |
| AMD MI300X | Throughput (tok/s) | 2.3K |
| AMD MI300X | Input tokens | 128K |
| AMD MI300X | Throughput (tok/s) | 1.1K |
| Apple M5 Max | Input tokens | 128 |
| Apple M5 Max | Throughput (tok/s) | 1.4K |
| Apple M5 Max | Input tokens | 512 |
| Apple M5 Max | Throughput (tok/s) | 1.5K |
| Apple M5 Max | Input tokens | 2K |
| Apple M5 Max | Throughput (tok/s) | 1.4K |
| Apple M5 Max | Input tokens | 8K |
| Apple M5 Max | Throughput (tok/s) | 1.3K |
| Apple M5 Max | Input tokens | 32K |
| Apple M5 Max | Throughput (tok/s) | 1.2K |
| Apple M5 Max | Input tokens | 128K |
| Apple M5 Max | Throughput (tok/s) | 812.0 |
| RTX 5090 (NVFP4) | Input tokens | 128 |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 258.6 |
| RTX 5090 (NVFP4) | Input tokens | 512 |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 258.5 |
| RTX 5090 (NVFP4) | Input tokens | 2K |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 254.5 |
| RTX 5090 (NVFP4) | Input tokens | 8K |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 245.6 |
| RTX 5090 (NVFP4) | Input tokens | 32K |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 226.7 |
| RTX 5090 (NVFP4) | Input tokens | 128K |
| RTX 5090 (NVFP4) | Throughput (tok/s) | 162.1 |
| RTX 5090 (INT4) | Input tokens | 128 |
| RTX 5090 (INT4) | Throughput (tok/s) | 271.8 |
| RTX 5090 (INT4) | Input tokens | 512 |
| RTX 5090 (INT4) | Throughput (tok/s) | 257.5 |
| RTX 5090 (INT4) | Input tokens | 2K |
| RTX 5090 (INT4) | Throughput (tok/s) | 246.7 |
| RTX 5090 (INT4) | Input tokens | 8K |
| RTX 5090 (INT4) | Throughput (tok/s) | 251.6 |
| RTX 5090 (INT4) | Input tokens | 32K |
| RTX 5090 (INT4) | Throughput (tok/s) | 230.3 |
| RTX 5090 (INT4) | Input tokens | 128K |
| RTX 5090 (INT4) | Throughput (tok/s) | 182.7 |
| A100 | Input tokens | 128 |
| A100 | Throughput (tok/s) | 218.8 |
| A100 | Input tokens | 512 |
| A100 | Throughput (tok/s) | 216.7 |
| A100 | Input tokens | 2K |
| A100 | Throughput (tok/s) | 212.3 |
| A100 | Input tokens | 8K |
| A100 | Throughput (tok/s) | 202.1 |
| A100 | Input tokens | 32K |
| A100 | Throughput (tok/s) | 175.3 |
| A100 | Input tokens | 128K |
| A100 | Throughput (tok/s) | 114.9 |
| AMD MI300X | Input tokens | 128 |
| AMD MI300X | Throughput (tok/s) | 160.0 |
| AMD MI300X | Input tokens | 512 |
| AMD MI300X | Throughput (tok/s) | 159.8 |
| AMD MI300X | Input tokens | 2K |
| AMD MI300X | Throughput (tok/s) | 144.3 |
| AMD MI300X | Input tokens | 8K |
| AMD MI300X | Throughput (tok/s) | 134.7 |
| AMD MI300X | Input tokens | 32K |
| AMD MI300X | Throughput (tok/s) | 117.8 |
| AMD MI300X | Input tokens | 128K |
| AMD MI300X | Throughput (tok/s) | 81.1 |
| Apple M5 Max | Input tokens | 128 |
| Apple M5 Max | Throughput (tok/s) | 55.6 |
| Apple M5 Max | Input tokens | 512 |
| Apple M5 Max | Throughput (tok/s) | 54.8 |
| Apple M5 Max | Input tokens | 2K |
| Apple M5 Max | Throughput (tok/s) | 50.0 |
| Apple M5 Max | Input tokens | 8K |
| Apple M5 Max | Throughput (tok/s) | 50.0 |
| Apple M5 Max | Input tokens | 32K |
| Apple M5 Max | Throughput (tok/s) | 49.8 |
| Apple M5 Max | Input tokens | 128K |
| Apple M5 Max | Throughput (tok/s) | 45.8 |

### 官方博客表5

| Model | 24 GB RTX 4090, RX 7900 XTX, Arc Pro B60 | 32 GB Mac M4/M5, RTX 5090, Radeon AI PRO R9700, Arc Pro B70 | 80 GB H100 | 96 GB RTX PRO 6000 | 288 GB B300 | 1.1 TB 8 × H200 | 2.3 TB 8 × B300 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Muse Glimmer 1.5 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Inkling 2 Mini | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Qwen4-35B-A3B | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| Mistral 5 Nano | — | — | ✓ | ✓ | ✓ | ✓ | ✓ |
| DeepSeek V4.1 Flash | — | — | — | — | — | ✓ | ✓ |
| Muse Spark Open | — | — | — | — | — | ✓ | ✓ |
| Amazon Ergo | — | — | — | — | — | ✓ | ✓ |
| Kimi K3.1 Pro | — | — | — | — | — | — | ✓ |

## 官方来源与关联

- [官方原件 · muse-glimmer](https://dev.meta.ai/models/muse-glimmer)
- [官方原件 · README.md](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-assistant/raw/main/README.md)
- [官方原件 · GETTING_STARTED.md](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/raw/main/GETTING_STARTED.md)
- [官方原件 · README.md](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/raw/main/README.md)
- [官方原件 · config.json](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B/raw/main/config.json)
- [官方原件 · README.md](https://raw.githubusercontent.com/meta-models/muse-inference/main/README.md)
- [官方原件 · blog-header-light-v2.webp](https://research.meta.ai/articles/muse-glimmer-1-5/hero/blog-header-light-v2.webp)
- [官方原件 · muse-glimmer-1-5](https://research.meta.ai/blog/muse-glimmer-1-5)

关联：[[Topics/13_base_model/Meta_Llama/Variants/261217_Muse_Realtime_Voice/Muse-Realtime-Voice|实时前台与后台协议]]；[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SoloSpec/SoloSpec|草稿核验与分母]]。

> 📊 相关可视化: [[glimmer15_poster_zh.html|中文 Poster]]
