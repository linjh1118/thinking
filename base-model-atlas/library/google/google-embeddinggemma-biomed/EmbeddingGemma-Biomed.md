---
title: "EmbeddingGemma for Biomedicine · 医学多模态统一表征"
type: model-note
html_tabs: true
tags: [base-model, model-note, agent-training]
created: 2026-12-18
updated: 2026-12-18
status: read
---

# EmbeddingGemma for Biomedicine · 医学多模态统一表征

> [!tldr] 我的判断
> 这不是会看病的生成模型，而是将文本、医学二维图像和序列化单细胞数据放入同一向量空间的检索层。可迁移价值在选择性加载、跨模态融合与严格输入协议；性能与收益必须和对照、检索池及生成器绑定。

## 首发精度与证据
原始模型卡Release Notes明确 **2026-12-17 Initial release**（无时区/小时）；官网发布博客17:00Z对应北京**12/18 01:00**。Atlas保留较早原卡12/17日级日期，另记博客北京日，**无法证明卡当日具体北京时刻**。不把HF仓库11/20 createdAt或12/17 lastModified当首次开放时间。官网和GitHub为同一专项，不计量化版、按需加载或托管平台为新模型。

![按模态加载与共同表征](src/assets/handdrawn-20261218.png)

## 参数：封装、激活与向量维度分开
| 模块 | 参数/设置 | 含义 |
|---|---|---|
| 文本路径 | 270M=130M Transformer+140M embedder | 文本、FHIR、基因字符串 |
| 视觉 | 170M | 医学适配；与文本合440M |
| 音频 | 300M | 继承EmbeddingGemma2，**未医学适配/评测** |
| 完整checkpoint | 740M | 不要求每任务全加载 |
| 主体 | Gemma4双向编码器/24层/宽512/FFN2048 | GQA/MQA，local:global=5:1，local窗1024 |
| 输出 | mean pool + L2 norm；512→768投影 | 无文本decoder |
| 总context | 8192 tokens | 所有模态共享，并非每模态独享 |

图文bf16约880MB、文本约550MB是选择性活跃模型估计，不是含所有框架/峰值/并发的内存保证。原卡还支持570M text+audio与740M全加载；相同已用模态配置投到兼容空间，保留音频不能推导医学语音能力。

## 数据与训练
从EmbeddingGemma2初始化，29个审计公共/去标识许可语料加约5%通用数据。联合对比学习包含双向InfoNCE、假负例mask、Debiased Contrastive、256/512/768维MRL、same-tower negatives与Spreadout。不是生成式医疗SFT/RL。原卡详列影像、病理patch、临床文本、文献图与单细胞来源；患者/检查/切片级划分，PathGen重写caption时不读报告、BIOMEDICA多panel拆成单panel，外部CheXpert/BreakHis/CRC-VAL留作外测。

完整逐样本许可、epoch/学习率/总计算、各loss权重、全部训练源码和独立去污染审计仍未取得。数据已去标识不意味着部署时向量不含隐私；本轮只保存公开模型材料，未取患者数据。

## 输入细节决定能否复现
图像默认280 soft tokens（70–1120可配），不是所有原图都固定448×448。四视图乳腺按L-CC/L-MLO/R-CC/R-MLO裸image占位符排同一序列，**不加视图文本标签**。这与四张图向量取均值是不同方法。原生3D体积、超大整张病理切片、连续ECG、医学音频/视频不属已验证输入；需要二维切片或patch，不说直接支持完整体积。

单细胞不是把原始h5ad直接喂文本编码器：过滤canonical HGNC蛋白编码基因→norm10k/log1p→16桶宽.5直方图（≥7.5截断）→按表达分层排最多2048基因、≤6400tokens，不加task prefix。小鼠OOD仅可作一对一符号大写映射，不能当完成跨物种验证所有场景。

检索非对称query/document前缀，分类/聚类/相似度对称前缀；有标题文档手动title格式，不能把prompt_name Document默认为真实标题。仅bf16/fp32，**fp16可能NaN或悄悄失真**。截断至512/256之后必须在fp32重新L2归一化且query/index维度一致；128维虽能运行但未纳入MRL训练。

## 结果与反例
官方32/33主任务领先专项baseline，分母是27图像/临床文本与6人单细胞，**不含额外3个鼠OOD或10套端到端RAG**。VinDr密度linear probe86.00低于MedSigLIP87.10就是一项反例。通用MTEB任务均值59.31低于基础61.36；“保留强能力”不等于零回退。

多视图BI-RADS AUROC75.29对单视图63.91（+11.38≈11.4pp），不是主表Mass/Calc的87.04。Mass/Calc研究级N=1000，四视图87.65对82.43；不要把study/per-image分母混用。

冻结retriever配MedGemma2 26B A4B或Gemma4 26B A4B，无生成器重训。FHIR top5达到95.00/89.97，相对closed-book10.76/11.01；这是合成FHIR基准，不代表真实医院95%正确。所有10基准高于closed-book，却并非全优于通用retriever：PubMedQA用MedGemma的71.60低于EmbeddingGemma2的72.00，Gemma路径71.20低于71.40。MCP负值越靠近0越好，不能按绝对值比较。

MRL256维33任务均值64.78对768维65.46，下降.68；但MRL子表采用较早MIMIC N=672、Recall@1及global EHR池，**不可与主表Recall@5/within-patient直接相减**。临床文本128维明显下降至39.96，对768的47.31。全部表格保留在下方，不只摘最优分。

![官方模型介绍图，非本轮实验](src/assets/official-banner.png)

> [!insight] 对研究的启发
> 把检索质量、下游生成、向量压缩与隐私部署分别做消融；固定生成器和top-k后，才判断医学专门表征的增益。输出向量不构成医疗功能，不将这些公开bench结果转成个人诊疗建议。权重遵HAI-DEF条款，源码Apache-2.0并不覆盖权重许可；未下载受限权重或接受协议。

## 完整官方表格（不同协议分别保留）


### card-google--embeddinggemma-biomed.md · 表1

| | | |
| :--- | :--- | :--- |
| **Parameters** | **Total** | 740M (440M active text + vision, 270M text-only) |
| | **Backbone** | 130M |
| | **Embedder** | 140M |
| | **Modality Encoders** | *Vision:* 170M (biomedical-adapted)<br>*Audio:* 300M (inherited unchanged from EmbeddingGemma 2) |
| **Architecture** | **Base Model** | EmbeddingGemma 2 (Gemma 4 bidirectional encoder) |
| | **Layers** | 24 |
| | **Model Dimension** | 512 |
| | **Hidden Dimension** | 2048 |
| | **Sliding Window** | 1024 tokens |
| | **Vocabulary Size** | 262,144 |
| | **# Heads** | 4 |
| | **# KV-Heads (Local/Global)** | 2/1 |
| | **Local:Global** | 5:1 |
| | **Attention** | Bidirectional GQA/MQA |
| | **Activation** | Gated FFN with GELU |
| | **Pooling** | Mean Pooling + L2 Normalization |
| | **Projection Layer** | 512 → 768 |
| **Input/Output** | **Supported Modalities** | Text (clinical notes, FHIR EHRs, literature, serialized single-cell gene sequences), Images (single-view and multi-view 2D medical images), Audio (inherited unadapted from EmbeddingGemma 2; general audio only, not medically adapted or evaluated) |
| | **Default Image Tokenization** | Aspect-ratio-preserving variable resolution up to ~645K pixels (2,520 patches with 16×16 patches and 3×3 pooling; 280 soft tokens default, configurable 70–1,120) |
| | **Context Window** | 8,192 tokens |
| | **Native Output Dimension** | 768 |
| | **MRL Truncation Dimensions** | 512, 256 (128 also supported; not part of MRL training loss) |


### card-google--embeddinggemma-biomed.md · 表2

| Domain | Evaluation Type | Benchmark | Metric | EmbeddingGemma for Biomedicine | EmbeddingGemma 2 | MedSigLIP |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| *Radiology* | Zero-Shot (I2T) | CheXpert | Macro AUROC | **88.80** | 49.26 | 87.17 |
| | Retrieval (I2T) | CheXpert | Recall@5 | **44.02** | 3.85 | 38.46 |
| | Retrieval (T2I) | CheXpert | Recall@5 | **47.44** | 4.70 | 42.74 |
| | Linear Probe | CheXpert | Macro AUROC | **90.98** | 75.05 | 89.66 |
| | Zero-Shot (I2T) | NIH ChestX-ray14 | Macro AUROC | **81.56** | 52.63 | 70.20 |
| | Linear Probe | NIH ChestX-ray14 | Macro AUROC | **82.95** | 61.41 | 81.14 |
| | Retrieval (I2T) | MIMIC-CXR (Test) | Recall@5 | **49.96** | 0.55 | 13.66 |
| | Retrieval (T2I) | MIMIC-CXR (Test) | Recall@5 | **44.27** | 0.44 | 11.29 |
| *Mammography* | Zero-Shot (I2T) | VinDr-Mammo (Mass/Calc) | Macro AUROC | **87.04** | 66.35 | 68.83 |
| | Zero-Shot (I2T) | VinDr-Mammo (Density) | Accuracy | **78.10** | 51.20 | 13.40 |
| | Linear Probe | VinDr-Mammo (Mass/Calc) | Macro AUROC | **88.96** | 78.82 | 82.78 |
| | Linear Probe | VinDr-Mammo (Density) | Accuracy | 86.00 | 85.30 | **87.10** |
| *Ophthalmology* | Zero-Shot (I2T) | EyePACS Diabetic Retinopathy | Macro AUROC | **86.52** | 57.28 | 75.78 |
| | Retrieval (I2T) | EyePACS Diabetic Retinopathy | Recall@1 | **51.40** | 10.20 | 28.20 |
| | Linear Probe | EyePACS Diabetic Retinopathy | Macro AUROC | **86.83** | 75.15 | 85.69 |
| *Histopathology* | Linear Probe | NCT-CRC-HE-100K (CRC-VAL-7K) | Balanced Acc | **96.11** | 86.79 | 93.70 |
| | Linear Probe | PatchCamelyon (PCam) | Balanced Acc | **90.89** | 83.96 | 89.63 |
| | Linear Probe | BreakHis (40x) | Balanced Acc | **78.78** | 59.26 | 78.35 |
| *Dermatology* | Zero-Shot (I2T) | US-DermMCQA (79 conditions) | Macro AUROC | **90.42** | 78.94 | 85.23 |
| | Retrieval (I2T) | US-DermMCQA (144 conditions) | Recall@5 | **77.96** | 48.25 | 39.08 |
| | Linear Probe | SCIN | Macro AUROC | **83.60** | 77.03 | 81.19 |
| *Scientific Figures* | Retrieval (I2T) | BiomedFlickr | Recall@5 | **11.32** | 5.30 | 7.10 |
| | Retrieval (T2I) | BiomedFlickr | Recall@5 | **12.03** | 3.99 | 6.46 |
| *Clinical & Bio Text* | Retrieval (T2T) | MedNLI | Recall@1 | **18.36** | 15.98 | 10.37 |
| | Retrieval (T2T) | Longitudinal FHIR EHRQA (Within-patient) | Recall@5 | **98.49** | 87.55 | 62.19 |
| | Retrieval (T2T) | PubMed Synthetic QA | Recall@1 | **88.03** | 79.28 | 16.21 |
| | Retrieval (T2T) | BMJ Clinical Guidelines QA | Recall@1 | **47.44** | 31.00 | 11.14 |


### card-google--embeddinggemma-biomed.md · 表3

| Atlas | Task | Metric | EmbeddingGemma for Biomedicine | EmbeddingGemma 2 | scFoundation / GenePT-style (Mouse) |
| :--- | :--- | :--- | :---: | :---: | :---: |
| *CZ CELLxGENE (Human)* | Cell Type (608 classes) | Macro AUPR | **86.07** | 50.27 | 77.71 |
| | Disease Status (91 classes) | Macro AUPR | **91.42** | 38.56 | 84.68 |
| | Tissue of Origin (230 classes) | Macro AUPR | **91.88** | 50.80 | 85.73 |
| *Tahoe-100M* | Cancer Cell Line (5 classes) | Macro AUPR | **99.94** | 99.61 | 99.91 |
| | Pharmacological Perturbagen (380 drugs) | Macro AUPR | **30.27** | 1.56 | 17.42 |
| *Virtual Cell Challenge 2025* | CRISPRi Target Gene (31 targets) | Macro AUPR | **46.45** | 21.97 | 41.60 |
| *CZ CELLxGENE (Mouse OOD)* | Mouse Cell Type (359 classes) | Macro AUPR | **88.29** | 67.49 | 82.24 |
| | Mouse Developmental Stage (49 classes) | Macro AUPR | **78.93** | 55.48 | 78.01 |
| | Mouse Tissue (87 classes) | Macro AUPR | **84.89** | 64.86 | 81.76 |


### card-google--embeddinggemma-biomed.md · 表4

| Benchmark Suite | Metric | EmbeddingGemma for Biomedicine (768d) | EmbeddingGemma 2 (768d) |
| :--- | :--- | :---: | :---: |
| MTEB (multilingual, v2; 131 tasks) | Mean (Task) | 59.31 | 61.36 |
| MTEB (multilingual, v2; 131 tasks) | Mean (TaskType) | 51.88 | 53.82 |


### card-google--embeddinggemma-biomed.md · 表5

| Output Dimension | Compression Ratio | Clinical Imaging *(23-Task Mean)* | Clinical Text *(4-Task R@1)* | Single-Cell *(6-Task AUPR)* | Overall Bio *(33-Task Mean)* |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 768d (Full) | 1:1 | 66.30 | 47.31 | 74.34 | 65.46 |
| 512d | 1:1.5 | 66.18 | 47.39 | 74.07 | 65.33 |
| 256d | 1:3 | 66.01 | 46.04 | 72.59 | 64.78 |
| 128d (untrained) | 1:6 | 62.96 | 39.96 | 68.63 | 61.20 |


### card-google--embeddinggemma-biomed.md · 表6

| Example Task | Task Type | Prompt Name | Query Task Instruction | Document Task Instruction *(use `none` if no title)* |
| :--- | :--- | :--- | :--- | :--- |
| Literature, guideline & case search | Asymmetric | `SearchQuery` | `task: search result \| query: {clinical query}` | `title: {title} \| text: {content}` |
| EHR & clinical question answering | Asymmetric | `QuestionAnswering` | `task: question answering \| query: {clinical question}` | `title: {title} \| text: {passage}` |
| Clinical claim & evidence verification | Asymmetric | `FactChecking` | `task: fact checking \| query: {clinical claim}` | `title: {title} \| text: {evidence}` |
| Text-to-image / image-to-text search | Asymmetric | `SearchQuery` | `task: search result \| query: {finding description}` *(or raw image)* | `title: {title} \| text: {report}` *(or raw image)* |
| Clinical text or note classification | Symmetric | `Classification` | `task: classification \| query: {clinical text}` | N/A |
| Cell, phenotype & topic clustering | Symmetric | `Clustering` | `task: clustering \| query: {content}` | N/A |
| Clinical semantic similarity / NLI | Symmetric | `SentenceSimilarity` | `task: sentence similarity \| query: {content}` | N/A |


### card-google--embeddinggemma-biomed.md · 表7

| Active Modalities | Typical Workloads | `config_kwargs` | Effective Size |
| :--- | :--- | :--- | :--- |
| Text only | Clinical notes, FHIR EHRs, literature, serialized single-cell profiles | `{"vision_config": None, "audio_config": None}` | 270M |
| Text and vision (recommended multimodal) | Radiology, mammography, histopathology patches, ophthalmology, dermatology, figures + text | `{"audio_config": None}` | 440M |
| Text and audio (inherited unadapted) | General audio with inherited EmbeddingGemma 2 audio encoder | `{"vision_config": None}` | 570M |
| Full unified checkpoint | All encoders loaded | `{}` | 740M |


### card-google--embeddinggemma-biomed.md · 表8

| Modality | Accepted Inputs | Token Cost | Max Single-Modality Input |
| :--- | :--- | :--- | :--- |
| *Text (Notes, FHIR, Literature)* | String (clinical notes, FHIR EHR, literature) | 1 token per subword | 8,192 tokens |
| *Single-Cell Profile* | Serialized HGNC gene string | \~3 tokens per expressed gene + header | Up to 2,048 genes (≤ 6,400 tokens) |
| *Medical Image (2D / Multi-View)* | File path, URL, PIL Image, or 3D numpy/torch tensor | 280 tokens per image *(default)* | \~29 images (up to \~114 at 70-token budget; multi-view medical images were evaluated with up to 4 views) |
| *Audio (inherited unadapted EmbeddingGemma 2)* | File path, URL, or 1D/2D numpy/torch tensor | 25 tokens per second | \~327 seconds |


### biomed_html_tables.json · 表1

| Paradigm | Benchmark (Test Split) | Metric | MedGemma 2 (26B A4B) | MedGemma 2 (26B A4B) | MedGemma 2 (26B A4B) | Gemma 4 (26B A4B IT) | Gemma 4 (26B A4B IT) | Gemma 4 (26B A4B IT) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Paradigm | Benchmark (Test Split) | Metric | Closed-Book | + EmbeddingGemma 2 | + EmbeddingGemma for Biomedicine | Closed-Book | + EmbeddingGemma 2 | + EmbeddingGemma for Biomedicine |
| Text-to-Text | PubMedQA (top-1 abstract) | Accuracy | 54.80 | 72.00 | 71.60 | 57.40 | 71.40 | 71.20 |
|  | Longitudinal FHIR EHRQA (top-5 FHIR records) | Accuracy | 10.76 | 88.14 | 95.00 | 11.01 | 83.96 | 89.97 |
|  | BMJ Clinical Guidelines (top-5 chunks) | MCP (↑) | -1.006 | -0.976 | -0.934 | -0.973 | -0.959 | -0.916 |
| Image-to-Text | CheXpert 5-Condition (top-3 profiles) | Macro F1 | 52.06 | 46.44 | 54.26 | 43.74 | 40.69 | 49.14 |
|  | MIMIC-CXR Report Generation (top-3 studies) | RadGraph F1 | 22.93 | 22.44 | 25.79 | 14.30 | 20.29 | 23.38 |
|  | MIMIC-CXR Exemplar VQA (top-3 cases) | Macro F1 | 89.80 | 78.61 | 91.01 | 87.68 | 79.09 | 90.93 |
|  | Multi-View Screening Mammography (top-3 exams) | Balanced Acc | 51.14 | 51.99 | 56.36 | 52.00 | 51.43 | 55.24 |
| Image-to-Image | EyePACS Diabetic Retinopathy (top-3 cases) | Accuracy | 65.64 | 58.72 | 74.06 | 59.41 | 54.29 | 69.38 |
|  | US-DermMCQA (top-3 cases) | Accuracy | 75.75 | 78.51 | 80.61 | 69.29 | 79.71 | 81.61 |
|  | PathPatch Histopathology MCQA (top-3 tiles) | Accuracy | 68.89 | 62.67 | 69.78 | 55.78 | 64.22 | 64.89 |


## 官方来源与原始材料

- [S1] [官方原文 · card-google--embeddinggemma-biomed.md](https://huggingface.co/google/embeddinggemma-biomed/resolve/main/README.md)；离线原件 `src/card-google--embeddinggemma-biomed.md`。
- [S2] [官方原文 · extra-biomed-blog.html](https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed)；离线原件 `src/extra-biomed-blog.html`。
- [S3] [官方原文 · extra-biomed-doc.html](https://developers.google.com/health-ai-developer-foundations/embeddinggemma-biomed)；离线原件 `src/extra-biomed-doc.html`。
- [S4] [官方原文 · extra-biomed-repo.md](https://raw.githubusercontent.com/google-health/embeddinggemma-biomed/main/README.md)；离线原件 `src/extra-biomed-repo.md`。
- [S5] [官方原文 · extra-biomed-info.json](https://huggingface.co/api/models/google/embeddinggemma-biomed)；离线原件 `src/extra-biomed-info.json`。

> 📊 相关可视化: [[Topics/13_base_model/Google_Gemini/Variants/261217_EmbeddingGemma_Biomed/embeddinggemma_biomed_poster_zh.html|中文 Poster]]
