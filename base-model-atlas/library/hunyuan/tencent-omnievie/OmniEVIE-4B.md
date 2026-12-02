---
title: "OmniEVIE-4B"
type: model-note
html_tabs: true
status: read
topic: "13_base_model"
release: 2026-11-24
year: 2026
tags: [base-model, agent-training]
created: 2026-11-25
updated: 2026-12-02
---

> [!important] 2026-12-02 当前资料修订
> 本轮官方模型卡更正CPU查询延迟：1M为55.0ms、5M104.9ms；约251×仅相对同表full-int8基线。旧报告54.2/120.2ms等保留为此前快照，不能当当前卡片值。模型首发日仍11/24，非新版本发布。


# OmniEVIE-4B — 让检索返回证据的位置，而非只返回文档ID

> [!tldr]
> 我的判断：它把多向量表示、压缩索引和定位读出放进同一检索链。对Agent记忆最有用的是“为什么这页/这秒相关”能追到局部证据。MMEB排名是检索量尺，不能写成Agent端到端成功率；毫秒级数字仅指已编码索引的查询。

> [!warning] 资料边界
> 已读官方HF卡、配置、GitHub README及三阶段索引源码，归档官方完整图；报告目前给PDF链接，按约定不抓PDF。训练配方、完整训练数据及独立复测仍不足。日期以可核实官方公开材料为准，未用lastModified作首发。

![翻译与检索的方法分工](src/assets/retrieval_handdrawn.png)

## 表示、压缩与位置保留

> [!tldr]
> 全序列高维向量与压缩表示是同一模型的不同运行配置，不是不同模型族；压缩后精度与内存需要一起看。

Qwen3.5-4B骨干、实际4.54B参数，周期性full-attention改双向；配置保留linear/full混合层，因此不是把所有层机械替换成全注意力。Prefix-MRL共用一个投影头，可取64/128/256/512/1024/2048维前缀。ST-HAC按时空约束做Ward层次聚类，把文档/视频token合并为至多128个簇，球面重归一化后定标int8；簇位置对应页面框或视频时间，late interaction的argmax可回溯到证据。学习到的query saliency gate让有信息的query token权重更高，另有噪声底修正，不能把所有token匹配等价相加。

| 配置 | 官方索引占用 | 含义与边界 |
|---|---|---|
|Full d2048|完整序列多向量|精度上界，非压缩索引内存|
|K128×64D int8|≤9472 bytes/record，8.82GiB/百万|记录布局上界含附加结构；ViDoRe实测表7.87GiB/百万页与此口径不同|
|K32×64D int8|2.15GiB/百万|更省空间，nDCG下降|
|模态|文本、图像、视觉文档、原生视频|不含音频；Agent/Tool/GUI/Memory为检索任务类别|

## 索引源码的实际查询顺序

> [!tldr]
> 先粗筛候选，再对候选精算；“百万库54.2ms”不能包含视频解码、GPU编码或离线建库。

`ThreeStageIndex.search`先按modality或显式candidate限制候选池。第一阶段归一化均值向量点积取N1=5000；第二阶段对符号码做Hamming MaxSim，取N2=1000；第三阶段在int8簇向量上计算每个query token的最佳相似度，再加saliency权重。源码的噪声修正为 \(b(s)=s+2.5\max(s-0.38,0)\)，最终求 \(\sum_i w_i b(\max_j q_i^Td_j)\)。这是当前实现的读出，不是凭空推导训练loss。

源码先过滤零向量、检查每文档1–128向量、拒绝重复doc_id；分块重排避免一次展开全部候选。保存文件包含ids、模态、均值、codes与lengths，load使用weights_only。query_gate另存权重；仅部署backbone会漏掉完整检索契约。该源码本次仅阅读，没有执行。

## 精度、定位与效率

> [!tldr]
> Full的非音频榜首不能掩盖视觉、视频或GUI/Memory子项不全面领先。用压缩省下的字节数应和检索退化同表呈现。

| 模型 / 配置 | MMEB-V3 190任务 | Text | Agent | MMEB-V2 78任务 | ViDoReV3 nDCG@10 |
|---|---:|---:|---:|---:|---:|
|OmniEVIE Full d2048|60.68|52.97|54.14|78.56|64.34|
|OmniEVIE K128 int8 32帧|60.06|51.77|54.03|77.96|62.96|
|OmniEVIE K128 int8 8帧|59.76|51.77|54.03|77.24|62.96|
|OmniEVIE K32 int8|未列|未列|未列|未列|61.16|
|WeMM-Embedding9B|59.33|48.76|50.10|80.58|未列|
|Qwen3VL-Embedding8B|53.50|42.50|38.40|77.82|59.00|

Full的GUI42.00、Memory37.60，低于WeMM9B的43.33/38.65；MMEB-V2图像/视频也非最强。官方截图称非音频模型第1，但全190任务总榜为第2，压缩第4；必须保留排除音频条件。Full→K128在MMEB-V3下降0.62点，在ViDoRe下降1.38点，K32再降1.80点。

| 索引查询单线程CPU ms | 10万 | 100万 | 500万 |
|---|---:|---:|---:|
|完整int8 MaxSim|1657|12781|63892|
|精确单向量d2048|34.6|331.0|1666|
|三阶段N1=5000,N2=1000|41.9|54.2|120.2|

100万下三阶段14.6+19.7+19.9=54.2ms，约236倍于该完整int8基线；10万下仍慢于单向量d2048，不能声称所有规模全面更快。QVHighlights val1083query：peak-in-segment78.0%、span intersection94.3%、平均span占18%，这三者量尺不同，94.3%不是定位IoU或答案正确率。

## 对Agent记忆的判断

> [!insight]
> 可把检索训练目标从“返回正确文件”升级到“返回正确版本、正确页区域/视频时间，并在后续回答使用这段证据”。先冻结语料、索引字节预算、编码与查询延迟分账，再做单向量/Full/K128/K32比较；用目标不存在、跨页近重复、同商品不同SKU和视频短暂动作检验压缩是否丢关键证据。训练RL前先验证定位真的被模型使用，不能用argmax可解释性代替因果证据。

目前没有独立复现这组CPU数字，也未验证新业务数据、索引更新代价、端到端并发和不同机器峰值内存。报告PDF未读不冒充完整论文精读。

## 官方来源与关联资料

- [omni-README.md](https://huggingface.co/tencent/OmniEVIE-4B/resolve/main/README.md)
- [omni-github-README.md](https://raw.githubusercontent.com/Tencent/OmniEVIE/main/README.md)
- [omni-index.py](https://raw.githubusercontent.com/Tencent/OmniEVIE/main/omnievie/index.py)

> 📊 中文Poster：[[Topics/13_base_model/Tencent_Hunyuan/Variants/261124_OmniEVIE/omnievie_poster_zh.html|中文Poster]]

## 官方原图与机制对照

![官方完整图：omni-bbb81060eb.png](src/assets/omni-bbb81060eb.png)

![官方完整图：omni-49d64a4de2.png](src/assets/omni-49d64a4de2.png)
> [!info] 2026-11-26补充
> [[OmniEVIE-Report|正式版/完整报告补充笔记]]已归档；本文的材料限制描述保留为历史检查状态。


## 2026-12-02 本轮核验与更新

当前1M三阶段为14.9+19.9+20.2=55.0ms。0.1M/1M/5M三阶段41.6/55.0/104.9ms；full int8 MaxSim1452/13840/71293ms，1M约251倍。Exact single-vector4096为61.5/613.3/3067ms，2048为36/339.8/1699ms；10万时三阶段仍慢于2048单向量，不能说所有规模更快。

这里只是CPU索引查询，不含输入解码、GPU编码和离线建库；没有独立复测。报告其他窗口、长query实验未随卡片给出统一重测，本次不随意改写。完整当前模型卡在src/updates/20261202/OmniEVIE-4B.md，以下原表保留全部列：

| Feature | Specification |
|---|---|
| **Parameters** | 4.54B (BF16, `model.safetensors`) + `query_gate.safetensors` |
| **Modalities** | Text · Natural Image · Visual Document · Native Video · Agent / Tool / GUI / Memory |
| **Elastic Dimensions** | Prefix-MRL single head: `{64, 128, 256, 512, 1024, 2048}` at runtime |
| **Index Footprint** | **8.82 GiB / 1M records** (`K128×d64 int8`), or **2.15 GiB / 1M** (`K32×d64 int8`) |
| **Search Latency** | **55.0 ms** (1M) / **104.9 ms** (5M) on a single CPU thread |
| **Evidence Localization** | Direct page bounding box & video timestamp interval from retrieval `argmax` |
| **License** | Apache-2.0 (`LICENSE.txt`) |



| Runtime | Included Capabilities | Best For |
|---|---|---|
| **[`omnievie`](#1-using-omnievie-recommended)** *(Recommended)* | ST-HAC `K128×d64 int8` compression · `QueryGate` saliency & noise floor · Three-stage CPU index (55.0 ms / 1M) · Page & video evidence localization | Production retrieval, million-scale indexing, and visual grounding |
| **[`sentence-transformers`](#2-using-sentence-transformers)** | Native `MultiVectorEncoder` (zero custom code) · Uncompressed token embeddings · Prefix-MRL `truncate_dim` · MaxSim scoring | Rapid prototyping and drop-in Sentence Transformers workflows |



| Task / Option | Call Pattern |
|---|---|
| **Elastic MRL prefix** | Pass `truncate_dim=64`, `128`, `256`, `512`, or `1024` to `encode_query` / `encode_document` for shorter renormalized vectors |
| **Image document / query** | Pass PIL images, file paths, URLs, or arrays directly (e.g. `model.encode_document(image)`) |
| **Image + Text query** | `model.encode_query({"image": image, "text": question})` (instruction is auto-selected; pass `prompt="..."` to override) |
| **Text-to-Video query** | `model.encode_query(queries, prompt_name="query_video")` |
| **Pre-sampled video** | `{"video": {"array": frames, "video_metadata": metadata}}` (see [Sentence Transformers Input Formats](https://sbert.net/docs/input_formats.html)) |



| Model | All (190) | Text (53) | T-RR | T-IF | T-LC | T-MC | T-GR | Agent (47) | Tool | GUI | Memory | MCMR |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Qwen3-VL-Embedding-2B | 50.90 | 39.20 | 16.60 | 40.60 | 53.10 | 61.20 | 58.00 | 39.30 | 42.60 | 30.40 | 28.40 | 42.00 |
| Qwen3-VL-Embedding-8B | 53.50 | 42.50 | 18.20 | 44.80 | 58.00 | 61.20 | 61.20 | 38.40 | 41.30 | 33.50 | 22.80 | 38.00 |
| WeMM-Embedding-2B | 55.77 | 45.34 | 26.29 | 49.30 | 61.90 | 59.72 | 58.74 | 44.05 | 46.23 | 38.87 | 35.38 | 42.51 |
| WeMM-Embedding-4B | 57.97 | 47.88 | 30.01 | 52.02 | 62.43 | 60.14 | 61.09 | 48.06 | 50.58 | 41.44 | **39.19** | 41.91 |
| WeMM-Embedding-9B | 59.33 | 48.76 | **31.82** | 52.78 | 64.48 | 58.28 | 61.12 | 50.10 | 52.95 | **43.33** | 38.65 | 49.34 |
| **OmniEVIE-4B (Compressed · `K128×d64 int8`, 8-fr)** | 59.76 | 51.77 | 26.36 | 69.65 | 70.71 | 67.75 | 63.58 | 54.03 | **58.84** | 41.34 | 37.35 | 47.39 |
| **OmniEVIE-4B (Compressed · `K128×d64 int8`, 32-fr)** | 60.06 | 51.77 | 26.36 | 69.65 | 70.71 | 67.75 | 63.58 | 54.03 | **58.84** | 41.34 | 37.35 | 47.39 |
| **OmniEVIE-4B (Full · full-sequence `d=2048`)** | **60.68** | **52.97** | 27.46 | **70.81** | **73.04** | **68.55** | **64.60** | **54.14** | 58.81 | 42.00 | 37.60 | **49.74** |



| Model | All (78) | Image (36) | Video (18) | VisDoc (24) |
|---|---:|---:|---:|---:|
| Qwen3-VL-Embedding-2B | 73.25 | 74.96 | 61.87 | 79.22 |
| Qwen3-VL-Embedding-8B | 77.82 | 80.12 | 67.15 | 82.36 |
| WeMM-Embedding-2B | 77.94 | 79.63 | 70.82 | 80.75 |
| WeMM-Embedding-4B | 79.19 | 80.84 | 72.11 | 82.04 |
| WeMM-Embedding-9B | **80.58** | **81.87** | **74.31** | 83.34 |
| **OmniEVIE-4B (Compressed · `K128×d64 int8`, 8-fr)** | 77.24 | 78.09 | 66.49 | 84.02 |
| **OmniEVIE-4B (Compressed · `K128×d64 int8`, 32-fr)** | 77.96 | 78.09 | 69.62 | 84.02 |
| **OmniEVIE-4B (Full · full-sequence `d=2048`)** | 78.56 | 78.70 | 70.08 | **84.70** |



| Model | Index Representation | Mean | CS | Energy | Fin (EN) | Fin (FR) | HR | Industrial | Pharma | Physics |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Nemotron-ColEmbed-V2-8B | Full multi-vector | 63.76 | 79.35 | 70.05 | 67.72 | 51.50 | **66.92** | 56.81 | 67.39 | 50.31 |
| Qwen3-VL-Embedding-8B | Single-vector | 59.00 | 75.86 | 64.47 | 60.88 | 44.70 | 58.88 | 47.78 | 66.05 | 48.31 |
| **OmniEVIE-4B (Full · full-sequence `d=2048`)** | Prefix-MRL upper bound | **64.34** | **79.89** | **71.25** | **67.76** | **53.45** | 66.33 | **57.03** | **68.11** | **50.87** |
| **OmniEVIE-4B (Compressed · `K128×d64 int8`)** | 7.87 GiB / 1M pages | 62.96 | 78.73 | 69.94 | 66.01 | 52.52 | 64.68 | 55.08 | 66.47 | 50.28 |
| **OmniEVIE-4B (Compressed · `K32×d64 int8`)** | 2.15 GiB / 1M pages | 61.16 | 78.13 | 68.61 | 64.52 | 49.43 | 60.90 | 51.73 | 65.73 | 50.22 |



| Method | 100K | 1M | 5M | Speedup vs. Full `int8` (1M) |
|---|---:|---:|---:|---:|
| Full `int8` MaxSim | 1,452 | 13,840 | 71,293 | 1.0× |
| Exact Single-Vector (`d=4096`) | 61.5 | 613.3 | 3,067 | 22.6× |
| Exact Single-Vector (`d=2048`) | 36.0 | 339.8 | 1,699 | 40.7× |
| **OmniEVIE-4B Three-Stage (`N1=5000, N2=1000`)** | **41.6** | **55.0** | **104.9** | **251×** |



| File | Description |
|---|---|
| `model.safetensors` | `OmniEVIE-4B` backbone and Prefix-MRL projection weights (BF16, 4.54B params) |
| `query_gate.safetensors` | Learned query saliency gate (`salience_v1`) |
| `config.json` | Model configuration (`head_dims: [64, 128, 256, 512, 1024, 2048]`, `is_causal: false`) |
| `processor_config.json` | Image and video processor configuration |
| `tokenizer.json`, `tokenizer_config.json` | Tokenizer files |
| `modules.json`, `chat_template.jinja`, `1_Dense/`, `2_Normalize/`, `3_MultiVectorMask/`, `*_config.json` | Sentence Transformers `MultiVectorEncoder` pipeline and projection weights |
| `SHA256SUMS` | SHA-256 checksums for core weight and configuration files |
| `LICENSE.txt`, `NOTICE` | Apache-2.0 license and third-party notices |

