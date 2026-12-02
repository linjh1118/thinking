---
title: "Mistral-Multimodal-Embed：机制、证据与研究判断"
type: model-note
html_tabs: true
tags: [base-model, model-note, clip]
created: 2026-12-01
updated: 2026-12-02
---

> [!important] 2026-12-02 当前资料修订
> 官方报告链接已明确为arXiv:2611.40240，并新增Sentence Transformers用法；不计新发布。


# Mistral-Multimodal-Embed

> [!tldr] 核心判断
> Clipstral（Mistral Multimodal Embed）用独立图片、短视频和文本编码得到同一 1024 维空间。真正值得比较的是在相同输入像素、视频帧数和预处理下的检索质量；官方跨 37 个基准的主表采用每个数据集最佳分辨率/变换，不能直接读成固定预算优势。

> [!warning] 证据范围
> 官方新闻日期 **2026-11-30**；本轮读取新闻、HF 模型卡与 GitHub README。报告链接为官方给出的 alphaxiv 页面，尚未取得完整报告源码；没有运行模型或复测基准。

## 定位与结构

这是嵌入专项，放在 Mistral 的 Variants，同一 1B 权重和 Clipstral 名称不拆成两个模型。输出用于相似度检索与分类，不生成答案；自然图片和短视频是主要场景，OCR 文档和代码并非目标领域。

![独立编码与共享向量空间](src/assets/handdrawn-overview.png)

| 部件 | 官方结构 | 参数 |
|---|---|---:|
| 视觉塔 | 24 层，宽度 1024，patch 14，2D RoPE，2×2 patch merge 与平均池化 | 409M |
| 视频时序层 | 4 层，3D RoPE，对所有帧的 patch 联合建模 | 50M |
| 文本塔 | 14 层，宽度 1792，因果注意力与 RoPE，EOS pooling | 783M |
| 总计与输出 | 总参数约 1.24B；1024 维，float32 L2 归一化 | 1.24B |

图片不需要经过视频时序层；视频先产生逐帧视觉特征，再由时序层编码时间关系。文本塔独立编码查询。这一结构支持图搜文、文搜图和文搜视频，但当前接口不支持一次把“图片＋文字”作为联合输入编码。把两个向量做 late fusion 是下游选择，并非已提供的联合条件模型。

模型卡把文本位置机制描述为没有固定上下文上限。这是结构陈述，实际长度仍受显存、计算和经过验证的输入范围约束，不能表述成无限上下文。视频训练与主要评价使用 16 帧、约一分钟的短视频，也不能据此宣称长视频理解。

## 输入预处理是模型合同的一部分

默认 keep_ratio 把长边缩到 448，边长取 28 的倍数，使用 OpenCV INTER_AREA，并采用卡片指定的 CLIP 均值与标准差。squash 和 center crop 是另外的选择。即便最终尺寸相同，PIL 与 OpenCV 的像素插值差异也会改变输入，所以只写“分辨率 448”不足以复现。

模型示例依赖自定义代码。本轮只保存、阅读 README，不执行 trust_remote_code、不安装其依赖、不下载权重。部署时还应冻结 tokenizer、图像变换、抽帧方式、长度截断与向量归一化；把不同预处理生成的向量混在同一索引会使相似度失去明确含义。

## 官方结果与比较口径

主表包含 6 个图片检索、18 个图片分类、5 个视频检索、8 个视频分类任务，共 37 个。图片以 224、336、672、1036 等尺寸和三种变换评估，然后取每数据集最佳配置。这个选择过程增加计算与调参空间，不能与只用单一分辨率的基线直接换算性价比。

官方四类平均分别为 **80.2 / 79.2 / 64.0 / 57.0**。对照 Qwen 多模态嵌入 8B 的 **82.7 / 72.9 / 66.2 / 61.7**，Clipstral 的优势集中在此口径的图片分类，图片/视频检索与视频分类并非全部领先。不同维度不可压成一个未定义的总榜第一。

![官方性能图，保留原始坐标与口径](src/assets/yO7LgHa-aUUQ0-tXS4LQh.png)

长描述检索 R@1 均值 71.2，对照 Qwen 2B 69.8、EmbeddingGemma2 69.7；这些是另一组任务。XM3600 的 36 语言总体均值 59.7，英语 57.8、35 个非英语语言均值 59.7；35 是语言数量，不是检索分数。应保留均值与语言覆盖的区别。下方原表完整保留。

分辨率消融中视频检索约 62.9–63.8，说明增加像素并非单调、巨大收益。吞吐依赖分辨率、帧数、硬件与批量；当前资料不足以给出与所有基线等预算的速度排序。

## 对 Agent 检索的意义

> [!insight] 我的判断
> 紧凑的共享空间适合作为多媒体记忆的第一阶段召回，而不是承担完整证据核验。检索相似画面与理解某张表格里的精确数值，是不同任务；将自然图像嵌入直接当金融文档检索器，需要新的验证。

可把同一查询的图片/视频/文本结果分别记录，再测试融合是否提升任务成功，而不是只报告离线 Recall。对时序任务要构造只交换事件顺序、保留视觉对象的反事实样本，否则模型可能凭静态帧获得高分。固定 16 帧与实际总像素后再比较，能判断时序层而非更大视觉预算的贡献。

对比 [[Granite-Embedding-Vision-R2]]：后者为页面图像训练、带单向量与 MaxSim 双头，预算焦点是文档索引体积；Clipstral 的主要对象是自然图片与短视频，二者不能以参数量直接互相替代。

## 来源与完整表格

- [官方新闻](https://mistral.ai/news/mistral-multimodal-embed)、[官方模型卡](https://huggingface.co/mistralai/Mistral-Multimodal-Embed-1B)、[官方代码](https://github.com/mistralai/mistral-multimodal-embed)。Apache-2.0。
- [官方报告链接](https://www.alphaxiv.org/abs/2611.clipstral-mistral-multimodal-embed-1b)：保留链接，不编造 arXiv 编号。
- [[clipstral_poster_zh.html|中文 Poster]]。下列原表是第一手数据转录，分析见前述口径，未独立复测。

### 原表来源：Mistral-Multimodal-Embed-1B.md

| Model                               |  Params | Image retrieval | Image classification | Video retrieval | Video classification |
| ----------------------------------- | ------: | --------------: | -------------------: | --------------: | -------------------: |
| **Clipstral**                       |   1.24B |        **80.2** |      <ins>79.2</ins> |        **64.0** |      <ins>57.0</ins> |
| PE-Core-L                           |   0.67B |            67.9 |                 78.8 |            55.4 |                 52.5 |
| PE-Core-G                           |   2.42B |            71.0 |             **81.6** |            60.9 |                 55.1 |
| MetaCLIP 2-H                        |   1.86B |            74.0 |                 76.2 |            46.0 |                 48.1 |
| MetaCLIP 2-bigG                     |   3.63B |            75.5 |                 79.1 |            46.6 |                 49.7 |
| SigLIP2-So400m                      |   1.14B |            73.1 |                 77.9 |            46.7 |                 49.3 |
| SigLIP2-g                           |   1.87B |            73.4 |                 78.4 |            47.4 |                 50.0 |
| TIPSv2-L                            |   0.49B |            60.1 |                 67.4 |            43.6 |                 39.2 |
| TIPSv2-g                            |   1.53B |            62.3 |                 69.7 |            47.4 |                 41.2 |
| VideoPrism-LvT-L                    |   0.58B |               – |                    – |            58.5 |                 51.5 |
| EmbeddingGemma 2                    |   0.44B |            75.8 |                 69.0 |            61.0 |                 49.9 |
| C-RADIOv4-So400m                    |   1.15B |            75.1 |                 76.1 |            46.4 |                 46.8 |
| C-RADIOv4-H                         |   1.37B |            75.6 |                 77.3 |            47.5 |                 47.6 |
| Qwen3-VL-Embedding-2B               |   2.13B | <ins>77.5</ins> |                 69.5 | <ins>61.9</ins> |             **57.8** |
| *Qwen3-VL-Embedding-8B (reference)* | *8.14B* |          *82.7* |               *72.9* |          *66.2* |               *61.7* |

| File | Purpose |
| --- | --- |
| `model.safetensors`, `config.json` | Weights and model configuration |
| `modeling_mistral_contrastive.py`, `configuration_mistral_contrastive.py` | Model code, loaded by `AutoModel` |
| `image_processing_mistral_contrastive.py`, `image_transforms.py` | Image processor, loaded by `AutoImageProcessor` |
| `preprocessor_config.json` | Default transform and resolution |
| `tokenizer.json`, `tokenizer_config.json`, `special_tokens_map.json` | Tokenizer |


## 2026-12-02 本轮核验与更新

[官方报告](https://arxiv.org/abs/2611.40240)取代原占位alphaxiv地址。本轮没有精读该完整报告。SentenceTransformer可按输入识别text/image/video并生成1024维L2向量，仍需冻结自定义代码和预处理。
