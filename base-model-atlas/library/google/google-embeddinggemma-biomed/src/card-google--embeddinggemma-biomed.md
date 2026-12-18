---
license: other
license_name: health-ai-developer-foundations
license_link: https://developers.google.com/health-ai-developer-foundations/terms
pipeline_tag: feature-extraction
library_name: transformers
base_model: google/embeddinggemma-2
language:
- multilingual
tags:
- embedding
- feature-extraction
- sentence-transformers
- multimodal-embedding
- multimodal
- vision
- image-feature-extraction
- sentence-similarity
---

<div align="center">
  <img src="https://gemma.ai/assets/embeddinggemma/embeddinggemma_biomed_banner.png" alt="EmbeddingGemma for Biomedicine">
</div>

<p align="center">
    <a href="https://huggingface.co/google/embeddinggemma-biomed" target="_blank">Hugging Face</a> |
    <a href="https://console.cloud.google.com/agent-platform/publishers/google/model-garden/embeddinggemma-biomed" target="_blank">Model Garden</a> |
    <a href="https://github.com/google-health/embeddinggemma-biomed" target="_blank">GitHub</a> |
    <a href="https://blog.google/innovation-and-ai/technology/health/embeddinggemma-biomed" target="_blank">Launch Blog</a> |
    <a href="https://developers.google.com/health-ai-developer-foundations/embeddinggemma-biomed" target="_blank">Documentation</a>
    <br>
    <b>License</b>: <a href="https://developers.google.com/health-ai-developer-foundations/terms" target="_blank">Health AI Developer Foundations Terms of Use</a> | <b>Authors</b>: <a href="https://deepmind.google/" target="_blank">Google DeepMind</a>
</p>

**EmbeddingGemma for Biomedicine** is an open multimodal biomedical embedding model built on [EmbeddingGemma 2](https://ai.google.dev/gemma/docs/embeddinggemma/model_card_2) as part of [Health AI Developer Foundations (HAI-DEF)](https://developers.google.com/health-ai-developer-foundations). It maps 2D and multi-view medical images, clinical notes, longitudinal EHRs, biomedical literature, and serialized single-cell RNA-seq profiles, individually or interleaved, into one 768-dimensional vector space. It runs at 440M active parameters for text and imaging (270M text + 170M vision) or 270M for text-only, packaged inside a 740M unified checkpoint that retains EmbeddingGemma 2's 300M audio encoder unchanged for tooling compatibility.

Built for private, developer-controlled infrastructure from hospital servers to local workstations, EmbeddingGemma for Biomedicine delivers low-latency representations without external API calls. Core workflows include multimodal clinical and literature search, agentic retrieval-augmented generation (RAG) paired with models such as [MedGemma 2](https://developers.google.com/health-ai-developer-foundations/medgemma), data-efficient classification, and cellular clustering.

Built on the bidirectional Gemma 4 and EmbeddingGemma 2 encoder architecture, EmbeddingGemma for Biomedicine provides:

* **Unified biomedical multimodality:** Aligns radiology, mammography, histopathology, ophthalmology, dermatology, scientific figures, clinical EHRs, literature, and single-cell transcriptomics in one 768d space.
* **Multi-view and interleaved fusion:** Encodes multi-view studies (e.g., 4-view mammograms) or interleaved image-and-text inputs in a single 8,192-token sequence.
* **Flexible footprint:** Pairs a 270M text encoder (130M transformer + 140M embedder) with selectively loadable vision (170M) and inherited audio (300M, unadapted) encoders so deployments load only required modalities.
* **Matryoshka Representation Learning (MRL):** Truncates natively to 512d or 256d for up to a **3x reduction** in vector storage with ~0.7 points average biomedical drop (128d is supported but untrained in MRL loss).
* **8K clinical & single-cell context:** An 8,192-token window (128x MedSigLIP's 64-token text limit) fits full radiology reports, longitudinal FHIR records, or up to 2,048 expressed genes per cell in one pass.
* **Task-steered with general retention:** Uses lightweight text prefixes to optimize retrieval, classification, and clustering while retaining EmbeddingGemma 2's general-domain multilingual search quality.

## Model Overview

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

## Benchmark Results

Evaluated across clinical imaging, scientific figures, clinical text, single-cell transcriptomics, end-to-end RAG, multi-view fusion, and multilingual text benchmarks using the full-precision 768d checkpoint unless noted. EmbeddingGemma for Biomedicine wins 32 of 33 primary biomedical tasks over specialist baselines: 26 of 27 over MedSigLIP (800M vs. 440M active) and all 6 human single-cell tasks over scFoundation.

### Overall Evaluation Results (768d)

All columns use single-image encoder inputs (no multi-view sequence fusion) for a direct comparison against EmbeddingGemma 2 and MedSigLIP (800M dual encoder at 448 × 448). Large-pool cross-modal retrieval and longitudinal EHR retrieval report Recall@5, while other benchmarks report Recall@1.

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

**Multi-view study fusion:** Encoding all four bilateral mammogram views in one sequence lifts VinDr-Mammo zero-shot macro AUROC by +11.4 points on BI-RADS (75.29 vs. 63.91; +3.40 over embedding averaging) and +5.2 points on Mass/Calcification (87.65 vs. 82.43 study-level on N=1,000, compared with 87.04 per-image above).

### Single-Cell Transcriptomics Linear Probing (768d)

Single-cell RNA-seq profiles are serialized as up to 2,048 expression-grouped, rank-ordered HGNC gene symbols (≤ 6,400 tokens) and evaluated with linear probes across three human atlases and three out-of-distribution mouse tasks.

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

### End-to-End Clinical and Multimodal RAG (768d)

Frozen retrievers were paired with **MedGemma 2 (26B A4B)** and **Gemma 4 (26B A4B)** on held-out test splits without generator retraining. EmbeddingGemma for Biomedicine improves over closed-book generation on all 10 benchmarks (for Mean Clinical Penalty [MCP], values closer to 0 are better).

*Note: Closed-Book withholds the source abstract (PubMedQA) and patient chart (EHRQA), evaluating bare-question recall without reference context.*

**Generators: MedGemma 2 (26B A4B) & Gemma 4 (26B A4B IT), Held-Out Test Split**

<table>
  <thead>
    <tr>
      <th rowspan="2" align="left">Paradigm</th>
      <th rowspan="2" align="left">Benchmark (Test Split)</th>
      <th rowspan="2" align="left">Metric</th>
      <th colspan="3" align="center">MedGemma 2 (26B A4B)</th>
      <th colspan="3" align="center">Gemma 4 (26B A4B IT)</th>
    </tr>
    <tr>
      <th align="center">Closed-Book</th>
      <th align="center">+ EmbeddingGemma 2</th>
      <th align="center">+ EmbeddingGemma for Biomedicine</th>
      <th align="center">Closed-Book</th>
      <th align="center">+ EmbeddingGemma 2</th>
      <th align="center">+ EmbeddingGemma for Biomedicine</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><em>Text-to-Text</em></td>
      <td>PubMedQA (top-1 abstract)</td>
      <td>Accuracy</td>
      <td align="center">54.80</td>
      <td align="center"><strong>72.00</strong></td>
      <td align="center">71.60</td>
      <td align="center">57.40</td>
      <td align="center"><strong>71.40</strong></td>
      <td align="center">71.20</td>
    </tr>
    <tr>
      <td></td>
      <td>Longitudinal FHIR EHRQA (top-5 FHIR records)</td>
      <td>Accuracy</td>
      <td align="center">10.76</td>
      <td align="center">88.14</td>
      <td align="center"><strong>95.00</strong></td>
      <td align="center">11.01</td>
      <td align="center">83.96</td>
      <td align="center"><strong>89.97</strong></td>
    </tr>
    <tr>
      <td></td>
      <td>BMJ Clinical Guidelines (top-5 chunks)</td>
      <td>MCP (↑)</td>
      <td align="center">-1.006</td>
      <td align="center">-0.976</td>
      <td align="center"><strong>-0.934</strong></td>
      <td align="center">-0.973</td>
      <td align="center">-0.959</td>
      <td align="center"><strong>-0.916</strong></td>
    </tr>
    <tr>
      <td><em>Image-to-Text</em></td>
      <td>CheXpert 5-Condition (top-3 profiles)</td>
      <td>Macro F1</td>
      <td align="center">52.06</td>
      <td align="center">46.44</td>
      <td align="center"><strong>54.26</strong></td>
      <td align="center">43.74</td>
      <td align="center">40.69</td>
      <td align="center"><strong>49.14</strong></td>
    </tr>
    <tr>
      <td></td>
      <td>MIMIC-CXR Report Generation (top-3 studies)</td>
      <td>RadGraph F1</td>
      <td align="center">22.93</td>
      <td align="center">22.44</td>
      <td align="center"><strong>25.79</strong></td>
      <td align="center">14.30</td>
      <td align="center">20.29</td>
      <td align="center"><strong>23.38</strong></td>
    </tr>
    <tr>
      <td></td>
      <td>MIMIC-CXR Exemplar VQA (top-3 cases)</td>
      <td>Macro F1</td>
      <td align="center">89.80</td>
      <td align="center">78.61</td>
      <td align="center"><strong>91.01</strong></td>
      <td align="center">87.68</td>
      <td align="center">79.09</td>
      <td align="center"><strong>90.93</strong></td>
    </tr>
    <tr>
      <td></td>
      <td>Multi-View Screening Mammography (top-3 exams)</td>
      <td>Balanced Acc</td>
      <td align="center">51.14</td>
      <td align="center">51.99</td>
      <td align="center"><strong>56.36</strong></td>
      <td align="center">52.00</td>
      <td align="center">51.43</td>
      <td align="center"><strong>55.24</strong></td>
    </tr>
    <tr>
      <td><em>Image-to-Image</em></td>
      <td>EyePACS Diabetic Retinopathy (top-3 cases)</td>
      <td>Accuracy</td>
      <td align="center">65.64</td>
      <td align="center">58.72</td>
      <td align="center"><strong>74.06</strong></td>
      <td align="center">59.41</td>
      <td align="center">54.29</td>
      <td align="center"><strong>69.38</strong></td>
    </tr>
    <tr>
      <td></td>
      <td>US-DermMCQA (top-3 cases)</td>
      <td>Accuracy</td>
      <td align="center">75.75</td>
      <td align="center">78.51</td>
      <td align="center"><strong>80.61</strong></td>
      <td align="center">69.29</td>
      <td align="center">79.71</td>
      <td align="center"><strong>81.61</strong></td>
    </tr>
    <tr>
      <td></td>
      <td>PathPatch Histopathology MCQA (top-3 tiles)</td>
      <td>Accuracy</td>
      <td align="center">68.89</td>
      <td align="center">62.67</td>
      <td align="center"><strong>69.78</strong></td>
      <td align="center">55.78</td>
      <td align="center">64.22</td>
      <td align="center"><strong>64.89</strong></td>
    </tr>
  </tbody>
</table>

### General-Domain Multilingual Preservation (768d)

EmbeddingGemma for Biomedicine preserves strong multilingual text quality on MTEB (multilingual, v2), supporting hybrid clinical and general search indexes.

| Benchmark Suite | Metric | EmbeddingGemma for Biomedicine (768d) | EmbeddingGemma 2 (768d) |
| :--- | :--- | :---: | :---: |
| MTEB (multilingual, v2; 131 tasks) | Mean (Task) | 59.31 | 61.36 |
| MTEB (multilingual, v2; 131 tasks) | Mean (TaskType) | 51.88 | 53.82 |

### Evaluation Results with Vector Truncation

With MRL, 768d embeddings can be truncated to 512d or 256d and L2 re-normalized in `float32` with minimal loss (\~0.7 points average biomedical drop at 256d (-0.3 on imaging, -1.3 on clinical text, and -1.8 on single-cell) for 3x smaller vectors). Truncation to 128d is supported but untrained in MRL loss and noticeably degrades clinical text retrieval; evaluate before using below 256d. Note: the MRL ablation below evaluates all retrieval tasks at Recall@1 using the earlier N=672 MIMIC-CXR validation subset and global EHRQA pools, so the 768d averages are not directly comparable to the main table above.

| Output Dimension | Compression Ratio | Clinical Imaging *(23-Task Mean)* | Clinical Text *(4-Task R@1)* | Single-Cell *(6-Task AUPR)* | Overall Bio *(33-Task Mean)* |
| :---: | :---: | :---: | :---: | :---: | :---: |
| 768d (Full) | 1:1 | 66.30 | 47.31 | 74.34 | 65.46 |
| 512d | 1:1.5 | 66.18 | 47.39 | 74.07 | 65.33 |
| 256d | 1:3 | 66.01 | 46.04 | 72.59 | 64.78 |
| 128d (untrained) | 1:6 | 62.96 | 39.96 | 68.63 | 61.20 |

## Quick Start

Install the `sentence-transformers` (with image support) and `transformers` libraries:

```bash
pip install -U "sentence-transformers[image]>=6.1.0" transformers
```

Generate clinical text embeddings (load in `bfloat16` where supported):

```python
import torch
from sentence_transformers import SentenceTransformer

MODEL_ID = "google/embeddinggemma-biomed"
dtype = (
    torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float32
)
model = SentenceTransformer(
    MODEL_ID,
    model_kwargs={"dtype": dtype},
    config_kwargs={"audio_config": None},
)

query = "First-line management for stage 1 hypertension"
document = (
    "title: ACC/AHA Hypertension Guideline | text: First-line "
    "agents include thiazide diuretics, CCBs, and ACEi/ARBs."
)
q_emb = model.encode(query, prompt_name="SearchQuery")
d_emb = model.encode(document)
print(model.similarity(q_emb, d_emb))
```

Encode medical images into the same 768d space for cross-modal retrieval:

```python
# Media inputs are passed as a dict keyed by modality
image_emb = model.encode({"image": "chest_xray.png"})
text_emb = model.encode(
    "bilateral pleural effusion with cardiomegaly",
    prompt_name="SearchQuery",
)
print(model.similarity(text_emb, image_emb))
```

## Best Practices

Follow these configurations for optimal embedding quality and runtime efficiency:

### 1. Task Instruction Prefixes

Prepend short task instruction prefixes to text inputs for best precision; omit prefixes for standalone medical images.

Apply prefixes via `prompt_name` in `.encode()` instead of manual string formatting. `prompt_name="Document"` applies `title: none`; format titled documents (e.g., PubMed articles, guidelines, FHIR headers) manually as `title: {title} | text: {content}` (use `title: none` when untitled).

**Prefix Notation & Usage**

Prefixes follow two patterns:

* **Asymmetric tasks (retrieval):** Use a query prefix for queries and a document prefix for indexed items.
* **Symmetric tasks (classification, clustering, similarity):** Apply the same prefix to all compared texts.

| Example Task | Task Type | Prompt Name | Query Task Instruction | Document Task Instruction *(use `none` if no title)* |
| :--- | :--- | :--- | :--- | :--- |
| Literature, guideline & case search | Asymmetric | `SearchQuery` | `task: search result \| query: {clinical query}` | `title: {title} \| text: {content}` |
| EHR & clinical question answering | Asymmetric | `QuestionAnswering` | `task: question answering \| query: {clinical question}` | `title: {title} \| text: {passage}` |
| Clinical claim & evidence verification | Asymmetric | `FactChecking` | `task: fact checking \| query: {clinical claim}` | `title: {title} \| text: {evidence}` |
| Text-to-image / image-to-text search | Asymmetric | `SearchQuery` | `task: search result \| query: {finding description}` *(or raw image)* | `title: {title} \| text: {report}` *(or raw image)* |
| Clinical text or note classification | Symmetric | `Classification` | `task: classification \| query: {clinical text}` | N/A |
| Cell, phenotype & topic clustering | Symmetric | `Clustering` | `task: clustering \| query: {content}` | N/A |
| Clinical semantic similarity / NLI | Symmetric | `SentenceSimilarity` | `task: sentence similarity \| query: {content}` | N/A |

Documents with a real title must be formatted manually:

```python
doc_emb = model.encode(f"title: {title} | text: {document}")
```

**Note:** Prefixes apply to text only, so pass standalone images directly. For patient-summary guideline retrieval, EmbeddingGemma for Biomedicine also supports `task: clinical guideline | query: {summary}`, `task: diagnosis and workup | query: {summary}`, and `task: treatment plan | query: {summary}` (these three are not registered as named `prompt_name` presets; pass them via `prompt=...` in `.encode()`). For single-cell RNA-seq data (e.g., raw count matrices or `.h5ad`/AnnData files), omit all task prefixes and serialize each cell's gene counts into the expected text format before encoding (see Section 5).

### 2. Selective Encoder Loading

The vision (170M) and inherited audio (300M, unadapted) encoders are independent and can be omitted at load time so memory scales with active modalities (\~550 MB text-only, \~880 MB text + vision, or \~1.5 GB unified in `bfloat16`). All configurations emit identical vectors in the same 768d space.

Omit unused modality encoders via `config_kwargs` in Sentence Transformers (each key can be set to `None` independently; skipped encoders save both weight memory and peak allocation):

```python
from sentence_transformers import SentenceTransformer

MODEL_ID = "google/embeddinggemma-biomed"

# Text and medical imaging (440M active; recommended multimodal).
text_vision_model = SentenceTransformer(
    MODEL_ID, config_kwargs={"audio_config": None}
)

# Text only (270M active; EHR, literature, notes, single-cell).
text_only_model = SentenceTransformer(
    MODEL_ID, config_kwargs={"vision_config": None, "audio_config": None}
)

# Text and inherited unadapted EmbeddingGemma 2 audio (570M active).
text_audio_model = SentenceTransformer(
    MODEL_ID, config_kwargs={"vision_config": None}
)

# Full unified checkpoint (740M).
full_model = SentenceTransformer(MODEL_ID)
```

| Active Modalities | Typical Workloads | `config_kwargs` | Effective Size |
| :--- | :--- | :--- | :--- |
| Text only | Clinical notes, FHIR EHRs, literature, serialized single-cell profiles | `{"vision_config": None, "audio_config": None}` | 270M |
| Text and vision (recommended multimodal) | Radiology, mammography, histopathology patches, ophthalmology, dermatology, figures + text | `{"audio_config": None}` | 440M |
| Text and audio (inherited unadapted) | General audio with inherited EmbeddingGemma 2 audio encoder | `{"vision_config": None}` | 570M |
| Full unified checkpoint | All encoders loaded | `{}` | 740M |

### 3. Matryoshka Dimension Truncation

MRL-trained at 768d, 512d, and 256d (128d is supported but untrained). Shorter vectors cut storage and accelerate similarity search.

Runtime guidelines:

* **Re-normalize in `float32`:** Slicing breaks unit length. Always L2-normalize truncated vectors in `float32` before cosine similarity. Skipping this silently degrades ranking without raising an error.
* **Match query and index dimensions:** Queries and indexed documents must share the same dimension.

In Sentence Transformers, pass `truncate_dim` (recommended: 512 or 256) with `normalize_embeddings=True` in `.encode()` (because `truncate_dim` slices after `modules.json`'s `Normalize()` layer), or slice and L2 re-normalize stored 768d vectors in `float32`:

```python
# Pin default truncation dimension at load time (pass normalize_embeddings=True):
model_256 = SentenceTransformer(
    MODEL_ID, truncate_dim=256, config_kwargs={"audio_config": None}
)
emb_256 = model_256.encode([query, document], normalize_embeddings=True)

# Or truncate and re-normalize stored 768d vectors in float32:
import numpy as np

def truncate_and_renormalize(embeddings, dim: int = 256):
    sliced = np.asarray(embeddings[..., :dim], dtype=np.float32)
    norms = np.linalg.norm(sliced, axis=-1, keepdims=True)
    return sliced / np.maximum(norms, 1e-12)

stored_768d = model.encode([query, document])
compact_256d = truncate_and_renormalize(stored_768d, dim=256)
```

### 4. Numerical Precision

Run inference in `bfloat16` or `float32`. Do not use `float16`.

Activations exceed `float16` dynamic range, producing NaNs or silently degraded embeddings.

`bfloat16` matches `float32` dynamic range at half the memory and is the recommended default on supported accelerators (NVIDIA L4/A100/H100 [Ampere+] GPUs, TPUs [v5e/v5p], and Apple Silicon via MLX); use `float32` on CPUs without native `bfloat16` support. Set inference precision through `model_kwargs`:

```python
import torch
from sentence_transformers import SentenceTransformer

MODEL_ID = "google/embeddinggemma-biomed"
dtype = (
    torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float32
)
model = SentenceTransformer(
    MODEL_ID,
    model_kwargs={"dtype": dtype},
    config_kwargs={"audio_config": None},
)
```

**Warning:** Do not use `torch.float16`. When truncating with `truncate_dim`, pass `normalize_embeddings=True`—or slice and L2 re-normalize stored vectors in `float32` (see Section 3).

### 5. Interleaved Multimodal Input

A single 8,192-token input can mix text and medical images, marking each image position with `<|image|>`. Pass a dict to `.encode()` with images keyed by `"image"`, where each `<|image|>` placeholder in `"text"` is filled in order:

* **Multi-view imaging:** Pass bare `<|image|>` placeholders in canonical view order with no per-view text labels (e.g., `<|image|><|image|><|image|><|image|>` in L-CC, L-MLO, R-CC, R-MLO order for 4-view mammograms).

```python
# Multi-view 4-view screening mammogram: bare <|image|> placeholders
# in canonical order (L-CC, L-MLO, R-CC, R-MLO), no view text labels.
mammo_emb = model.encode({
    "text": "<|image|><|image|><|image|><|image|>",
    "image": ["lcc.png", "lmlo.png", "rcc.png", "rmlo.png"],
})
```

* **Single-cell profiles:** Filter to canonical human protein-coding HGNC symbols (for mouse OOD inputs, mouse MGI gene symbols like `Brca1` can be uppercased to `BRCA1` for 1-to-1 symbol matches), apply `norm10k` + `log1p`, prepend a 16-bin fixed-width histogram header (`log1p`, `bin=0.5`, values ≥ 7.5 clamped to 7.5), and serialize up to the top 2,048 expressed genes in descending tiers (≤ 6,400 tokens). Pass the serialized string directly to the text-only configuration (`config_kwargs={"vision_config": None, "audio_config": None}`, `max_seq_length = 6400`, omitting all task prefixes).
  * Example: From raw counts `CD74=120, CD3E=9, CD3D=9, IL7R=4, MS4A1=1, NKG7=1` (filtered to the 18,080-gene `canonical_genes.tsv` list—available in the model repository—before `norm10k` + `log1p`), the serialized input string is: *"Expressed genes: 6. Expression histogram (log1p, bin=0.5): 4.0:2 5.5:1 6.0:2 7.5:1. Genes: 9.03: CD74; 6.44: CD3E, CD3D; 5.63: IL7R; 4.25: MS4A1, NKG7"*

### 6. Context Budget by Modality

All modalities share one 8,192-token context window:

| Modality | Accepted Inputs | Token Cost | Max Single-Modality Input |
| :--- | :--- | :--- | :--- |
| *Text (Notes, FHIR, Literature)* | String (clinical notes, FHIR EHR, literature) | 1 token per subword | 8,192 tokens |
| *Single-Cell Profile* | Serialized HGNC gene string | \~3 tokens per expressed gene + header | Up to 2,048 genes (≤ 6,400 tokens) |
| *Medical Image (2D / Multi-View)* | File path, URL, PIL Image, or 3D numpy/torch tensor | 280 tokens per image *(default)* | \~29 images (up to \~114 at 70-token budget; multi-view medical images were evaluated with up to 4 views) |
| *Audio (inherited unadapted EmbeddingGemma 2)* | File path, URL, or 1D/2D numpy/torch tensor | 25 tokens per second | \~327 seconds |

Each maximum above assumes the entire 8,192-token window is used by that modality alone; mixed-modality inputs (e.g., images + text) share the same 8,192-token total; interleaved inputs draw from the same 8,192-token budget.

**Vision Token Budget**

Each 2D image defaults to 280 soft tokens (configurable from 70 to 1,120). Lower budgets fit more views or tiles; higher budgets capture finer visual detail at higher latency.

## Model Data

Initialized from **EmbeddingGemma 2**, EmbeddingGemma for Biomedicine is fine-tuned with joint contrastive learning (bidirectional InfoNCE with false-negative masking, Debiased Contrastive Learning, MRL across 256/512/768d, Same-Tower Negatives, and Spreadout regularization) across 29 audited public biomedical and de-identified licensed clinical corpora, plus ~5% general-domain data from EmbeddingGemma 2:

* **Histopathology:** H&E/IHC patches from [TCGA](https://www.cancer.gov/tcga), [PathGen-1.6M](https://huggingface.co/datasets/jamessyx/PathGen) (recaptioned with report-blind visual prompting), [CAMELYON16/17](https://camelyon17.grand-challenge.org/) / PatchCamelyon, [NCT-CRC-HE-100K](https://zenodo.org/records/1214456), and de-identified H&E whole-slide and TMA patches from European academic and US commercial biobanks.
* **Radiology & Mammography:** Chest X-rays, bilateral mammograms, and 2D CT/MRI slices from [MIMIC-CXR](https://physionet.org/content/mimic-cxr/2.1.0/), [NIH ChestX-ray14](https://nihcc.app.box.com/v/ChestXray-NIHCC), [VinDr-Mammo](https://physionet.org/content/vindr-mammo/1.0.0/) (train split), de-identified chest X-rays and mammograms licensed from a commercial health data provider, and 2D CT/MRI slices from a US-based outpatient radiology diagnostic network.
* **Ophthalmology & Dermatology:** Retinal fundus photos, clinical skin images, and dermoscopy from de-identified EyePACS, [SCIN](https://github.com/google-research-datasets/scin), [ISIC](https://www.isic-archive.com/), and de-identified teledermatology and dermoscopy datasets across the US, South America, South Africa, and Japan.
* **Literature, Guidelines & EHRs:** Single-panel scientific figures and plot QA from [BIOMEDICA](https://huggingface.co/BIOMEDICA), open-access articles and abstract-query pairs from [PMC Open Access Commercial Subset](https://pmc.ncbi.nlm.nih.gov/tools/openftlist/) and [OpenAlex](https://openalex.org/) / [PubMed](https://pubmed.ncbi.nlm.nih.gov/), [MedNLI](https://physionet.org/content/mednli/1.0.0/), synthetic longitudinal FHIR R4 records via [Synthea](https://github.com/synthetichealth/synthea), licensed clinical practice guidelines and peer-reviewed medical literature, and de-identified outpatient SOAP notes.
* **Single-Cell Transcriptomics:** Class-balanced scRNA-seq profiles serialized as expressed gene sequences paired with cell-type, tissue, disease, and perturbation annotations from [CZ CELLxGENE Discover](https://cellxgene.cziscience.com/), [scBaseCount](https://github.com/ArcInstitute/arc-virtual-cell-atlas/blob/main/scBaseCount/README.md), [Tahoe-100M](https://huggingface.co/datasets/tahoebio/Tahoe-100M), [Virtual Cell Challenge (VCC)](https://virtualcellchallenge.org/2025), and public CRISPR perturbation RNA-seq screens.
* **General-Domain Data:** ~5% upstream EmbeddingGemma 2 multilingual text and multimodal retrieval data to preserve general search quality.

### Data Processing

Key cleaning, privacy, and decontamination measures:

* **De-identification & filtering:** Clinical datasets are anonymized or de-identified, with automated CSAM, SPII, and content quality filtering aligned with [our policies](https://ai.google/static/documents/ai-responsibility-update-published-february-2025.pdf).
* **Patient- and case-level decontamination:** Splits were partitioned at the patient, study, or slide level with zero cross-split leakage. External benchmarks (CheXpert, BreakHis, and CRC-VAL-HE-7K) were held out from fine-tuning.
* **Caption & figure refinement:** PathGen-1.6M captions were regenerated with report-blind visual prompting to remove identifier shortcuts; multi-panel BIOMEDICA figures were decomposed into single-panel crops aligned to individual sub-captions.

### Ethics & Safety

EmbeddingGemma for Biomedicine is a pre-trained discriminative embedding model with no text decoder: it outputs numerical vectors only and cannot generate text (such as clinical advice, patient communications, diagnostic reports, or laboratory protocols). It does not undergo post-training alignment or output moderation; safety mitigations focus on dataset governance, de-identification, SPII/CSAM filtering, and biomedical evaluation aligned with [Google's AI Principles](https://ai.google/principles/).

Because risks arise downstream in how embeddings are used, deployers are responsible for application-level safeguards—including retrieval filtering, clinician oversight, access controls, and subgroup fairness testing.

Deployments must adhere to the [Health AI Developer Foundations Terms of Use](https://developers.google.com/health-ai-developer-foundations/terms) and the [Health AI Developer Foundations Prohibited Use Policy](https://developers.google.com/health-ai-developer-foundations/prohibited-use-policy).

## Usage and Limitations

EmbeddingGemma for Biomedicine has certain limitations that developers should be aware of.

### Intended Usage

EmbeddingGemma for Biomedicine is a machine learning-based software development tool that generates numerical representations from input 2D and multi-view medical images, clinical and scientific text, interleaved image-and-text inputs, and text-serialized single-cell gene expression profiles in a shared representation space. These representations are referred to as embeddings. EmbeddingGemma for Biomedicine is designed for use by software developers and researchers to facilitate the creation and development of third-party healthcare and life sciences applications that involve medical images, clinical and biomedical text, and single-cell data. EmbeddingGemma for Biomedicine itself does not provide any medical functionality, nor is it intended to process or interpret medical data for a medical purpose. EmbeddingGemma for biomedicine is a software development tool and is not a finished product. Developers are responsible for training, adapting, and making meaningful changes to EmbeddingGemma for biomedicine to accomplish their specific intended use.

EmbeddingGemma for Biomedicine is initialized from EmbeddingGemma 2 and trained on a variety of de-identified and open-access datasets of medical images, text, and single-cell transcriptomic data, including chest X-rays, mammography, 2D CT and MRI slices, dermatology images, ophthalmology images, histopathology patches, biomedical literature figures and captions, clinical and scientific text (such as biomedical literature, clinical practice guidelines, de-identified clinical notes, and synthetic electronic health record text), and single-cell RNA sequencing (scRNA-seq) gene expression profiles. EmbeddingGemma for Biomedicine is intended to be used by software developers and researchers, to be adapted for use in multimodal, text-based, and image-based applications across healthcare and life sciences domains such as radiology, pathology, ophthalmology, dermatology, clinical informatics, and biomedical literature discovery.

Representative developer workflows:

* **Clinician-in-the-loop retrieval:** Index institutional imaging, notes, guidelines, and literature to surface similar reference cases and source articles for expert review.
* **Clinical & scientific RAG:** Retrieve longitudinal EHR entries, guidelines, abstracts, or prior exams to ground generative models such as [MedGemma](https://developers.google.com/health-ai-developer-foundations/medgemma).
* **Data-efficient classification:** Train lightweight supervised probes atop frozen embeddings when labeled institutional data is scarce.
* **Phenotype & record clustering:** Group clinical records, imaging archives, or single-cell profiles by semantic similarity for research exploration.

### Limitations

EmbeddingGemma for Biomedicine is not intended to be used without appropriate validation, adaptation, and/or making meaningful modification by developers for their specific use case. The outputs generated by the EmbeddingGemma for Biomedicine model out of the box are not intended to directly inform clinical diagnosis, patient management decisions, treatment recommendations, or any other direct clinical practice applications. Any software application developed using EmbeddingGemma for Biomedicine that is intended for a medical purpose must be independently validated and is subject to its own regulatory requirements.

Key adaptation considerations:

* **Validation bias:** Imaging appearance, disease prevalence, documentation, and hardware vary across institutions. Validate classifiers and indexes across local demographics—including skin tone, age, sex, severity, and device—to detect performance disparities.
* **Public benchmark generalization:** Because training includes broad public corpora, public benchmarks may overestimate clinical generalization; validate adapted systems on private institutional data before deployment.
* **Out-of-scope modalities (v1):** Native 3D volumetric CT/MRI (without 2D slicing), gigapixel whole-slide aggregation (without patching), continuous waveforms (e.g., raw ECG or ICU telemetry), and biomedical audio or video.
* **Task prefixes:** Omitting recommended text prefixes reduces embedding quality.

### Ethical Considerations and Risks

Key ethical considerations:

* **Bias and equity:** Real-world clinical data can encode disparities in access, geography, and labeling. Developers should continuously monitor retrieval recall and classifier calibration across demographic subgroups.
* **Privacy and PHI governance:** Developers who process patient data with the model remain responsible for their input data and resulting embeddings, and must comply with applicable privacy regulations (e.g., HIPAA, GDPR) and security controls (encryption, access controls, tenant isolation, retention policies).
* **Automation bias:** Uncalibrated scores or nearest-neighbor cases without expert oversight risk over-reliance. Developers should include clear source provenance and follow the [Responsible Generative AI Toolkit](https://ai.google.dev/responsible).

### Risks Identified and Mitigations

* **Unvalidated clinical use:** Mitigated via developer-tool positioning, the [Health AI Developer Foundations Terms of Use](https://developers.google.com/health-ai-developer-foundations/terms), and explicit requirements for independent validation and regulatory clearance.
* **Privacy and sensitive data exposure:** Mitigated via de-identified partner datasets, SPII/CSAM filtering, and compact open weights (270M/440M) enabling fully on-premises inference.
* **Bias perpetuation:** Mitigated via multi-geographic training diversity and explicit guidance for local subgroup evaluation.

### Benefits

EmbeddingGemma for Biomedicine unifies clinical imaging, longitudinal EHRs, scientific literature, and single-cell transcriptomics in a compact 440M active image-and-text footprint (270M text-only). Alongside [MedGemma](https://developers.google.com/health-ai-developer-foundations/medgemma) in Health AI Developer Foundations, it enables private, locally hosted biomedical search, classification, and RAG on accessible hardware.

## Release Notes

### 1.0 - EmbeddingGemma for Biomedicine

* Dec 17, 2026: Initial release
