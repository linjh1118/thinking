---
title: "MedGemma 2：医疗多模态与工具推理，两尺寸同一家族"
type: model-note
release: "2026-12-04（北京时间）"
year: 2026
url: "https://huggingface.co/google/medgemma-2-E4B-it"
tags: [model-note, base-model, med]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-04
updated: 2026-12-04
---

# MedGemma 2：医疗多模态与工具推理，两尺寸同一家族

> [!tldr]
> MedGemma2 的关键变化是把医学后训练与通用工具能力结合，而不是在每个医疗模态上都重新预训练一个编码器。E4B支持音频，26B-A4B不支持；两款都验证128K，且部分影像成绩低于MedGemma1.5。FHIR/SQL查询和Python计算在模型之外执行。

> [!warning] 阅读范围与用途
> 已亲读两张官方卡的架构、全部结果表、接口、训练概要、限制及发布说明，以及Google发布和研究博客、开发者文档。长参考数据清单未作逐条许可/语料审计，NatureMedicine引用对应早期MedGemma研究，不假称是2代完整新报告。未下载权重或接触患者数据；模型是开发研究起点，不能直接据本文部署临床诊断。

## 日期、尺寸与资源合同

> [!tldr]
> 官方博客UTC12/3 17:00转换为北京时间12/4 01:00；模型卡写Dec3是源站日历，不直接用于北京每日表。

![手绘：两个尺寸与受控工具流程](src/assets/handdrawn-method.png)

|项目|E4B|26B-A4B|
|---|---|---|
|参数|约8B含PLE；effective4.5B|25.2B总/3.8B激活|
|结构|dense42层|MoE30层，128专家选8+共享1|
|局部窗口|512|1024|
|视觉编码器|150M|550M|
|音频|300M编码器；16kHz、最长30秒clip|不支持|
|架构上下文|128K|256K|
|官方验证上下文|128K|128K|
|输出|文本及结构化工具调用；最高128K仍受共享预算约束|同左|

沿用Gemma4架构，无模型结构改造；局部/全局5:1，global pRoPE比例.25，global/local频率1M/10K。没有像早期MedGemma那样另做医学视觉预训练，而是使用Gemma4原生视觉后做医疗适配。数据来自去标识/许可的公开、私有与合成材料，不能视为训练数据已完全开源。[S1–S4]

官方BF16资源建议26B约58GB、单80GB及以上；E4B约18GB、24GB及以上。移动4/8bit约4–5GB不代表128K总显存保证，更不代表本轮验收过。HAI-DEF条款独立于通用代码，社区量化需重新验证。

## 医疗输入与工具怎样进入任务

> [!tldr]
> 模型能输出工具请求与代码，数据库权限、代码执行和答案校验由外部系统负责。

视觉token预算70/140/280默认/560/1120；单2D图评测用1120，3D多切片训练多用70，官方建议70/140。CT可用三个HU窗口映射RGB；切片次序、间距、视野与预算必须记录，不能随意堆图。E4B音频是30秒clip，不是已经具备实时全双工采集链。

![官方能力范围示意，不代表每个模态都有新评测](src/assets/official-1.png)
![官方MedCalc示例：同一completion含解释和代码，harness提取并在沙箱计算；不是临床指导](src/assets/official-2.png)

MedAgentBench通过FHIR查询与订单工具，AgentEHR通过SQL，MedCalc通过沙箱Python；basic ReAct与无互联网ClinSeek等条件都属于评测合同。MedCalc示例仅说明外部计算41.0mL/min对应参考范围，不是模型权重内部执行Python，也不是给真实患者的建议。

建议Transformers≥5.15使用前缀解析；基础支持始于5.10.1。temperature1/top_p.95/top_k64；thinking依赖正确模板。历史思考通常移除，工具调用所在轮有保留规则；图像放文本前、音频放后，协议错误不能当能力下降。输出引用仍可能捏造，FHIR写入等有副作用操作需业务授权与审计。

## 结果为什么不能只看平均提升

> [!tldr]
> 工具基准有所改善，但AgentEHR仍只有约30F1；同尺寸E4B的多项图像和病程生成指标下降。

![官方四个Agent基准及其条件](src/assets/official-3.png)

MedAgentBench E4B53.3对基础Gemma4 48.7，26B86.3对81.3；MedCalc59.1/72.8对37.9/66.2。AgentEHR常见27.7/30.7、罕见23.3/26.5，绝对值仍有限。Grounded内部94.8/95.6不能当公开基准；EHRQA约97与基础模型相近。Discharge病程E4B7.08低于基础7.09，26B7.29低于7.31，不隐藏退步。

与Med1.5相比，E4B的MIMIC影像86.3低于89.5、Path63.3低于70、Derm68.5低于73.5、MS65.1低于65.7；文本MedQA82.3高于69.1。因此应按业务选择，而非假定新代全面替换。音频五组WER10.6/11.9/15.9/17.6/7.3，专用MedASR5.4/7.3/9.5/10.2/5.2更低；一个多模态模型并非每项都胜专模。[S1]

DischargeMe使用2000例、三LLM评委的事实性/grounding/清晰度及长度相似度，不是BioNLP2024的同名旧score。训练包含的CT、MRI、WSI、基因、ECG、内镜、超声和乳腺图，不等于新卡均提供受控评测。以下完整保留两卡所有Markdown表；不同评委、指标、分母不合并成一列总准确率。


## E4B官方完整表格

> [!tldr]
> 以下为原卡的事实表，保留所有对照与弱项；详细定义以src原卡为准。

| Property | MedGemma 2 4B (E4B) | MedGemma 2 26B MoE (A4B) |
| :---- | :---- | :---- |
| **Model type** | Decoder-only Transformer architecture, see the Gemma 4 technical report. 4B: dense (E4B). | 26B: Mixture-of-Experts (A4B, ~4B active parameters per token). |
| **Total Parameters** | ~8B including per-layer embeddings ‡ | 25.2B ‡ |
| **Effective / Active Parameters** | 4.5B effective ‡ | 3.8B active ‡ |
| **Layers** | 42 ‡ | 30 ‡ |
| **Sliding Window** | 512 tokens ‡ | 1,024 tokens ‡ |
| **Context Length** | Supports long context, validated at 128K tokens for both sizes. | Supports long context, validated at 128K tokens for both sizes. |
| **Vocabulary Size** | 262K ‡ | 262K ‡ |
| **Expert Count** | N/A (dense) | 8 active / 128 total and 1 shared ‡ |
| **Input modalities** | Text, vision (images, volumes, video), and audio. | Text and vision (images, volumes, video). |
| **Output modality** | Text only | Text only |
| **Vision Encoder Parameters** | ~150M ‡ | ~550M ‡ |
| **Audio Encoder Parameters** | ~300M ‡ | N/A |
| **Key publication** | Sellergren, Andrew, et al. "An open vision-language model for diverse medical applications." Nature Medicine (2026): 1-10. | Sellergren, Andrew, et al. "An open vision-language model for diverse medical applications." Nature Medicine (2026): 1-10. |
| **Model version** | 2.0.0 | 2.0.0 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B | MedGemma 2 26B MoE | Gemma 4 26B |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **2D image classification** |  |  |  |  |  |  |
| MIMIC-CXR\*\* | Macro F1 (top 5 conditions) | 86.3 | **89.5** | 74.2 | **89.8** | 84.9 |
| CheXpert CXR | Macro F1 (top 5 conditions) | **48.8** | 48.2 | 34.9 | **51.2** | 49.3 |
| PathMCQA\* (histopathology) | Accuracy | 63.3 | **70.0** | 42.7 | **68.0** | 49.6 |
| US-DermMCQA\* | Accuracy | 68.5 | **73.5** | 62.0 | **77.2** | 70.2 |
| **Disease progression classification (longitudinal)** |  |  |  |  |  |  |
| MS-CXR-T | Macro accuracy | 65.1 | **65.7** | 62.1 | **65.7** | 63.0 |
| **Region of interest detection** |  |  |  |  |  |  |
| Chest ImaGenome: Anatomy bounding box detection | Intersection over union | **53.7** | 38.0 | 21.5 | **54.2** | 34.1 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B |
| :---- | :---- | :---- | :---- | :---- |
| **Medical knowledge and reasoning** |  |  |  |  |
| MedQA (4-op) | Accuracy | **82.3** | 69.1 | 74.0 |
| MedMCQA | Accuracy | **63.8** | 59.8 | 62.6 |
| PubMedQA | Accuracy | **78.6** | 67.6 | 73.0 |
| MMLU Med | Macro accuracy | **81.6** | 69.6 | 79.0 |
| AfriMed-QA | Accuracy | **68.3** | — | 66.9 |
| MedCaseReasoning | Accuracy | **23.2** | — | 20.7 |
| MedCase (MCQA) | Accuracy | **44.6** | — | 38.7 |

| Task / Dataset | Metric | MedGemma 2 4B | Gemma 4 E4B | MedGemma 2 26B MoE | Gemma 4 26B |
| :---- | :---- | :---- | :---- | :---- | :---- |
| MedAgentBench | Success rate | **53.3** | 48.7 | **86.3** | 81.3 |
| AgentEHR (common) | F1 | **27.7** | 10.2 | **30.7** | 23.5 |
| AgentEHR (rare) | F1 | **23.3** | 7.1 | **26.5** | 22.5 |
| ClinSeek-Bench\* | F1 | **44.0** | 33.5 | **49.1** | 47.2 |
| MedCalc-Bench Verified | Accuracy | **59.1** | 37.9 | **72.8** | 66.2 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B | MedGemma 2 26B MoE | Gemma 4 26B |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| Grounded Clinical QA\* | Accuracy | **94.8** | 13.1 | 85.2 | **95.6** | 90.8 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B | MedGemma 2 26B MoE | Gemma 4 26B |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **EHR question answering** |  |  |  |  |  |  |
| EHRQA\* (text) | Accuracy | **97.4** | 89.6 | 97.1 | **97.7** | 97.0 |
| EHRQA\* (FHIR) | Accuracy | **95.6** | 58.0 | 94.6 | **95.2** | 94.7 |
| EHRNoteQA | Accuracy | **93.7** | 80.4 | 92.1 | **95.0** | 94.3 |
| **Clinical summarization** |  |  |  |  |  |  |
| DischargeMe\*\* (course summary) | Composite score (0–10) | 7.08 | 5.93 | **7.09** | 7.29 | **7.31** |
| DischargeMe\*\* (discharge summary) | Composite score (0–10) | **7.35** | 4.59 | 7.26 | **7.58** | 7.49 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B |
| :---- | :---- | :---- | :---- | :---- |
| **PDF-to-JSON structured extraction** |  |  |  |  |
| EHR Dataset 2\* (raw PDF lab reports to JSON) | Macro F1 | **94.0** | 91.0 | 93.4 |
|  | Micro F1 | **92.6** | 88.0 | 92.5 |
| EHR Dataset 3\* (raw PDF lab reports to JSON) | Macro F1 | **85.0** | 71.0 | 78.6 |
|  | Micro F1 | **85.9** | 70.0 | 78.7 |
| Prescription Dataset 1\* (prescriptions to JSON) | Macro F1 | **83.3** | — | **83.3** |
|  | Micro F1 | **83.8** | — | 83.7 |

| Task / Dataset | Metric | MedGemma 2 4B | Gemma 4 E4B | MedASR |
| :---- | :---- | :---- | :---- | :---- |
| **Medical dictation transcription** |  |  |  |  |
| Audio Dataset 1\* (radiology dictation) | WER (%) ↓ | 10.6 | 27.2 | **5.4** |
| Audio Dataset 1\* (family medicine dictation) | WER (%) ↓ | 11.9 | 28.4 | **7.3** |
| Audio Dataset 1\* (general and internal medicine dictation) | WER (%) ↓ | 15.9 | 29.5 | **9.5** |
| Audio Dataset 1\* (internal medicine dictation) | WER (%) ↓ | 17.6 | 43.2 | **10.2** |
| Eye Gaze (chest X-ray dictation) | WER (%) ↓ | 7.3 | 24.2 | **5.2** |

## 26B-A4B官方完整表格

> [!tldr]
> MoE规模、验证上下文和每个任务单位分别读取，不与E4B硬件预算混用。

| Property | MedGemma 2 4B (E4B) | MedGemma 2 26B MoE (A4B) |
| :---- | :---- | :---- |
| **Model type** | Decoder-only Transformer architecture, see the Gemma 4 technical report. 4B: dense (E4B). | 26B: Mixture-of-Experts (A4B, ~4B active parameters per token). |
| **Total Parameters** | ~8B including per-layer embeddings ‡ | 25.2B ‡ |
| **Effective / Active Parameters** | 4.5B effective ‡ | 3.8B active ‡ |
| **Layers** | 42 ‡ | 30 ‡ |
| **Sliding Window** | 512 tokens ‡ | 1,024 tokens ‡ |
| **Context Length** | Supports long context, validated at 128K tokens for both sizes. | Supports long context, validated at 128K tokens for both sizes. |
| **Vocabulary Size** | 262K ‡ | 262K ‡ |
| **Expert Count** | N/A (dense) | 8 active / 128 total and 1 shared ‡ |
| **Input modalities** | Text, vision (images, volumes, video), and audio. | Text and vision (images, volumes, video). |
| **Output modality** | Text only | Text only |
| **Vision Encoder Parameters** | ~150M ‡ | ~550M ‡ |
| **Audio Encoder Parameters** | ~300M ‡ | N/A |
| **Key publication** | Sellergren, Andrew, et al. "An open vision-language model for diverse medical applications." Nature Medicine (2026): 1-10. | Sellergren, Andrew, et al. "An open vision-language model for diverse medical applications." Nature Medicine (2026): 1-10. |
| **Model version** | 2.0.0 | 2.0.0 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B | MedGemma 2 26B MoE | Gemma 4 26B |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **2D image classification** |  |  |  |  |  |  |
| MIMIC-CXR\*\* | Macro F1 (top 5 conditions) | 86.3 | **89.5** | 74.2 | **89.8** | 84.9 |
| CheXpert CXR | Macro F1 (top 5 conditions) | **48.8** | 48.2 | 34.9 | **51.2** | 49.3 |
| PathMCQA\* (histopathology) | Accuracy | 63.3 | **70.0** | 42.7 | **68.0** | 49.6 |
| US-DermMCQA\* | Accuracy | 68.5 | **73.5** | 62.0 | **77.2** | 70.2 |
| **Disease progression classification (longitudinal)** |  |  |  |  |  |  |
| MS-CXR-T | Macro accuracy | 65.1 | **65.7** | 62.1 | **65.7** | 63.0 |
| **Region of interest detection** |  |  |  |  |  |  |
| Chest ImaGenome: Anatomy bounding box detection | Intersection over union | **53.7** | 38.0 | 21.5 | **54.2** | 34.1 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B |
| :---- | :---- | :---- | :---- | :---- |
| **Medical knowledge and reasoning** |  |  |  |  |
| MedQA (4-op) | Accuracy | **82.3** | 69.1 | 74.0 |
| MedMCQA | Accuracy | **63.8** | 59.8 | 62.6 |
| PubMedQA | Accuracy | **78.6** | 67.6 | 73.0 |
| MMLU Med | Macro accuracy | **81.6** | 69.6 | 79.0 |
| AfriMed-QA | Accuracy | **68.3** | — | 66.9 |
| MedCaseReasoning | Accuracy | **23.2** | — | 20.7 |
| MedCase (MCQA) | Accuracy | **44.6** | — | 38.7 |

| Task / Dataset | Metric | MedGemma 2 4B | Gemma 4 E4B | MedGemma 2 26B MoE | Gemma 4 26B |
| :---- | :---- | :---- | :---- | :---- | :---- |
| MedAgentBench | Success rate | **53.3** | 48.7 | **86.3** | 81.3 |
| AgentEHR (common) | F1 | **27.7** | 10.2 | **30.7** | 23.5 |
| AgentEHR (rare) | F1 | **23.3** | 7.1 | **26.5** | 22.5 |
| ClinSeek-Bench\* | F1 | **44.0** | 33.5 | **49.1** | 47.2 |
| MedCalc-Bench Verified | Accuracy | **59.1** | 37.9 | **72.8** | 66.2 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B | MedGemma 2 26B MoE | Gemma 4 26B |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| Grounded Clinical QA\* | Accuracy | **94.8** | 13.1 | 85.2 | **95.6** | 90.8 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B | MedGemma 2 26B MoE | Gemma 4 26B |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **EHR question answering** |  |  |  |  |  |  |
| EHRQA\* (text) | Accuracy | **97.4** | 89.6 | 97.1 | **97.7** | 97.0 |
| EHRQA\* (FHIR) | Accuracy | **95.6** | 58.0 | 94.6 | **95.2** | 94.7 |
| EHRNoteQA | Accuracy | **93.7** | 80.4 | 92.1 | **95.0** | 94.3 |
| **Clinical summarization** |  |  |  |  |  |  |
| DischargeMe\*\* (course summary) | Composite score (0–10) | 7.08 | 5.93 | **7.09** | 7.29 | **7.31** |
| DischargeMe\*\* (discharge summary) | Composite score (0–10) | **7.35** | 4.59 | 7.26 | **7.58** | 7.49 |

| Task / Dataset | Metric | MedGemma 2 4B | MedGemma 1.5 4B | Gemma 4 E4B |
| :---- | :---- | :---- | :---- | :---- |
| **PDF-to-JSON structured extraction** |  |  |  |  |
| EHR Dataset 2\* (raw PDF lab reports to JSON) | Macro F1 | **94.0** | 91.0 | 93.4 |
|  | Micro F1 | **92.6** | 88.0 | 92.5 |
| EHR Dataset 3\* (raw PDF lab reports to JSON) | Macro F1 | **85.0** | 71.0 | 78.6 |
|  | Micro F1 | **85.9** | 70.0 | 78.7 |
| Prescription Dataset 1\* (prescriptions to JSON) | Macro F1 | **83.3** | — | **83.3** |
|  | Micro F1 | **83.8** | — | 83.7 |

| Task / Dataset | Metric | MedGemma 2 4B | Gemma 4 E4B | MedASR |
| :---- | :---- | :---- | :---- | :---- |
| **Medical dictation transcription** |  |  |  |  |
| Audio Dataset 1\* (radiology dictation) | WER (%) ↓ | 10.6 | 27.2 | **5.4** |
| Audio Dataset 1\* (family medicine dictation) | WER (%) ↓ | 11.9 | 28.4 | **7.3** |
| Audio Dataset 1\* (general and internal medicine dictation) | WER (%) ↓ | 15.9 | 29.5 | **9.5** |
| Audio Dataset 1\* (internal medicine dictation) | WER (%) ↓ | 17.6 | 43.2 | **10.2** |
| Eye Gaze (chest X-ray dictation) | WER (%) ↓ | 7.3 | 24.2 | **5.2** |

## 对研究的启发与来源

> [!tldr]
> 可借鉴的是把证据检索、代码计算和回答grounding拆开评分；当前证据仍不足以确认真实临床效益。

金融等Agent任务也应分别测检索命中、输入字段完整性、公式选择、代码执行、最终答案与引用，使用相同工具环境训练前后比较。不要用额外Python的计算精度掩盖模型选错公式或错取字段。应加跨机构/设备、英语之外语言、少数群体、长上下文与量化保持率，以及可拒绝/可升级人工处理的条件。当前未完成这些验证。

来源：[S1 E4B官方卡](https://huggingface.co/google/medgemma-2-E4B-it)、[S2 26B官方卡](https://huggingface.co/google/medgemma-2-26B-A4B-it)、[S3研究博客](https://research.google/blog/introducing-medgemma-2-our-most-capable-open-model-for-health-ai-developers)、[S4发布博客](https://blog.google/innovation-and-ai/technology/health/medgemma-2)、[S5开发者文档](https://developers.google.com/health-ai-developer-foundations/medgemma)、[S6代码](https://github.com/google-health/medgemma)。

## 相关研究与可视化

> [!insight]
> 固定模型版本、输入合同、外围工具、采样预算和最终状态验证，才能比较训练是否带来收益。以下只整理第一手材料，没有下载权重、执行远程模型代码或独立复测。

关联：[[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/LemonDecider-Preview|LemonDecider Preview]] · [[Topics/13_base_model/Google_Gemini/Variants/261204_MedGemma_2/MedGemma-2|MedGemma 2]]。比较的是证据边界与工作流，不把不同任务的分数直接相减。

> 📊 相关可视化: [[Topics/13_base_model/Google_Gemini/Variants/261204_MedGemma_2/medgemma2_poster_zh.html|中文 Poster]]
