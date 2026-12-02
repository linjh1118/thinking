---
# Languages of the visual training data: the 22 modality-alignment languages plu
# Portuguese from the synthetic retrieval queries. Queries also inherit the enhanced-support
# languages of granite-embedding-311m-multilingual-r2.
language:
  - ar
  - bn
  - de
  - en
  - es
  - fr
  - gu
  - hi
  - it
  - ja
  - kn
  - ko
  - ml
  - mr
  - or
  - pa
  - pt
  - ru
  - sa
  - ta
  - te
  - th
  - zh
library_name: sentence-transformers
license: apache-2.0
pipeline_tag: visual-document-retrieval
base_model: ibm-granite/granite-embedding-311m-multilingual-r2
tags:
  - granite
  - embeddings
  - multimodal
  - multilingual
  - vidore
  - visual-document-retrieval
  - multi-vector
  - late-interaction
  - colbert
  - sentence-transformers
---

# Granite-Embedding-748M-Vision-R2

**Model Summary:** Granite-Embedding-748M-Vision-R2 is a 748M parameter multimodal embedding model from the Granite Embeddings collection for retrieving document pages directly from their images. Given a text query, it finds the relevant pages of reports, slide decks, scanned forms, financial statements or manuals without an OCR, layout-analysis or chunking pipeline, and it remains a capable text retriever. One checkpoint produces two kinds of embedding from a single forward pass: a **768-dimensional single vector** per query or page for fast first-stage search, and **128-dimensional multi-vectors** (one per token) scored with late interaction (MaxSim) for high-accuracy search and reranking. The language backbone is [granite-embedding-311m-multilingual-r2](https://huggingface.co/ibm-granite/granite-embedding-311m-multilingual-r2), so queries can be written in many languages. All training data passed IBM's data clearance process, with technical, business and governance review.

> Granite-Embedding-748M-Vision-R2 averages **0.721** nDCG over eight visual document retrieval benchmarks while encoding **35.3 page images per second** on one NVIDIA H200. It stores 128 dimensions per token and about 600 vectors per page, for a multi-vector index of about **147 KiB per page**.

### Key Features

- **One model, two searches:** a single-vector head for cheap approximate-nearest-neighbor search and a multi-vector head for late-interaction scoring, from the same forward pass, so the single vector can shortlist pages for the multi-vector head to rerank.
- **Compact index:** 128 dimensions per token and about 600 vectors per page, about 147 KiB per page.
- **Flexible index size:** both outputs shrink at index time without retraining. The single vector can be truncated (Matryoshka) to 512, 384, 256 or 128 dimensions, and at 384 it loses only 0.004 nDCG on visual and 0.001 on text retrieval for half the storage; the multi-vectors can be token-pooled to a chosen number per page, and 128 per page keep 98.8% of quality with a 78% smaller index, halved again by int8 storage at no measurable cost (see [Index Size Options](#index-size-options)).
- **Fast encoding:** 35.3 page images per second on one H200; 748M parameters, of which the 22-layer ModernBERT trunk is 110M. The NaFlex vision tower reads each page at close to its native aspect ratio.
- **Multilingual queries:** built on the Granite Embedding Multilingual R2 text encoder, which was trained on many more languages, and aligned with page images in 22 languages.
- **Text passages too:** text passages and page images can share one index; for text-only collections, granite-embedding-311m-multilingual-r2 is about as accurate at well under half the size.
- **Enterprise-ready:** trained on governance-reviewed data and released under Apache 2.0.

## Model Details

- **Developed by:** Granite Embedding Team, IBM
- **Repository:** [ibm-granite/granite-embedding-models](https://github.com/ibm-granite/granite-embedding-models)
- **Project Page:** [IBM Granite](https://www.ibm.com/granite)
- **Technical report:** [Granite Embedding Vision R2](https://arxiv.org/abs/2611.35217) covers the model architecture, training, and comparisons with other visual document retrievers on accuracy, encoding speed, and index size.
- **Modalities:** Text queries; page images and text documents
- **Language(s):** The text encoder comes from [granite-embedding-311m-multilingual-r2](https://huggingface.co/ibm-granite/granite-embedding-311m-multilingual-r2), which supports 200+ languages, with enhanced support for 52, far more than the visual data covers, so queries can be written in any of them. The retrieval training data has PDF pages with queries in 22 languages, synthetic queries in German, English, Spanish, French, Italian and Portuguese, rendered MIRACL passages in 16 languages and image captions in 10. Modality alignment also used PDF pages in the same 22 languages: English, Spanish, French, German, Italian, Hindi, Marathi, Sanskrit, Kannada, Telugu, Tamil, Malayalam, Chinese, Japanese, Korean, Arabic, Bengali, Gujarati, Odia, Punjabi, Russian and Thai.
- **Release Date:** November 30, 2026
- **License:** [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0)

### When to Use This Model

- **Use granite-embedding-748m-vision-r2** to search collections of PDFs, scans, slides or any documents whose meaning lives in tables, charts and layout as well as in text, without building an OCR and chunking pipeline.
- **Use [granite-embedding-311m-multilingual-r2](https://huggingface.co/ibm-granite/granite-embedding-311m-multilingual-r2) or [granite-embedding-97m-multilingual-r2](https://huggingface.co/ibm-granite/granite-embedding-97m-multilingual-r2)** for collections that contain only text. They are smaller and need only one vector per passage.

## Usage

[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/ibm-granite/granite-embedding-models/blob/main/code/granite_embedding_748m_vision_r2_examples.ipynb) **Try it in a notebook:** multi-vector, single-vector and hybrid search, queries in other languages, where each query word lands on the page, text and pages in one index, index compression, and encoding speed.

**Intended Use:** The model embeds text queries and document pages (as images or as text) so that relevant pages can be retrieved with MaxSim over the multi-vectors, with cosine similarity over the single vectors, or with single-vector search followed by multi-vector reranking.

**Usage with Sentence Transformers:**

The model is a sentence-transformers [`MultiVectorEncoder`](https://www.sbert.net/docs/multi_vector_encoder/usage/usage.html) and needs sentence-transformers 6 or later and transformers 5.4.0 or later. Load it with `MultiVectorEncoder`, not `SentenceTransformer`, which would drop the multi-vector head.

```shell
pip install -U "sentence-transformers>=6" "transformers>=5.4.0" pillow
```

**Multi-vector search (MaxSim).** Each query and page becomes a variable-length sequence of 128-dimensional vectors (the images are available [here](https://huggingface.co/spaces/ibm-granite/granite-embedding-748m-vision-r2/blob/main/images.zip) ):

```python
import torch
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder(
    "ibm-granite/granite-embedding-748m-vision-r2",
    trust_remote_code=True,
    model_kwargs={"dtype": torch.bfloat16},
)

queries = [
    "How much did revenue grow in the third quarter?",  # English query
    "Quel est le plafond pour l'hôtel ?",                # French query
]
# Page images: file paths or PIL images
pages = ["quarterly_report_page_3.png", "travel_policy_page_1.png"]

query_embeddings = model.encode_query(queries)
page_embeddings = model.encode_document(pages)
print(query_embeddings[0].shape, page_embeddings[0].shape)
# (query tokens, 128) and (page tokens, 128): token counts vary with the query and the page size

# MaxSim scores, shape (num_queries, num_pages)
scores = model.similarity(query_embeddings, page_embeddings)
```

**Single-vector search (cosine).** Request the raw outputs and read the `sentence_embedding` of each input, the L2-normalized 768-dimensional `[CLS]` embedding:

```python
query_features = model.encode_query(queries, output_value=None)
page_features = model.encode_document(pages, output_value=None)

query_vectors = torch.stack([f["sentence_embedding"] for f in query_features]).float()
page_vectors = torch.stack([f["sentence_embedding"] for f in page_features]).float()
scores = query_vectors @ page_vectors.T  # cosine similarity, vectors are normalized
```

Each output also contains `token_embeddings`, so a single call to `encode_document(..., output_value=None)` gives both the single vector to put in an approximate-nearest-neighbor index and the multi-vectors to store for reranking.

**Text documents.** Text passages are encoded the same way:

```python
text_embeddings = model.encode_document([
    "Revenue grew 17% in Q3, to $5.6M.",
    "Hotel stays are capped at $250 per night.",
])
scores = model.similarity(query_embeddings, text_embeddings)
```

A single `encode_document` call must contain one modality: encode page images and text passages in separate calls.

## Evaluation Results

### Visual Document Retrieval

We evaluate both heads on eight visual document retrieval benchmarks using nDCG@10 on ViDoRe v3 and nDCG@5 on the others. The number of tasks is in parentheses.

| Model                                  | Parameters | Dims / token | ViDoRe v1 (10) | ViDoRe v2 (4) | ViDoRe v3 (8) | Real-MM-RAG (4) | JinaVDR (43) | M3DR (23) | VisRAG (6) | VisDocOOD (4) | **Avg.**  |
| -------------------------------------- | ---------- | ------------ | -------------- | ------------- | ------------- | --------------- | ------------ | --------- | ---------- | ------------- | --------- |
| **granite-embedding-748m-vision-r2**, multi-vector   | **748M**   | **128**      | 0.864          | 0.629         | 0.561         | 0.859           | 0.747        | 0.548     | 0.857      | 0.704         | 0.721     |
| granite-embedding-748m-vision-r2, single vector | 748M | 768 (single) | 0.745     | 0.542         | 0.443         | 0.648           | 0.635        | 0.422     | 0.738      | 0.638         | 0.601     |
| granite-embedding-748m-vision-r2, single vector, 384-d | 748M | 384 (single) | 0.742 | 0.537       | 0.438         | 0.643           | 0.631        | 0.419     | 0.729      | 0.636         | 0.597     |

The multi-vector head keeps 94% of the quality of its 4B teacher (0.769). Truncated to its first 384 dimensions, the single vector loses 0.004 for half the storage.

### Encoding Speed

Page images encoded per second on one NVIDIA H200 in bf16, over the 14 tasks of ViDoRe v1 and v2. Both heads come from the same forward pass, so they encode at the same speed.

| Head | Pages/s | ViDoRe v1–v3 | Avg. (8) |
| ---- | ------- | ------------ | -------- |
| Multi-vector (MaxSim) | 35.3 | 0.684 | 0.721 |
| Single vector (cosine) | 35.3 | 0.577 | 0.601 |

This throughput is with the model's default image processor, which preprocesses pages on the GPU, and FlashAttention-2, which the model uses when it is installed. At this rate one GPU encodes a million pages in about eight hours.

### Text Retrieval

nDCG@10 averaged over the retrieval tasks of MTEB(eng, v2) and MTEB(Multilingual, v2), number of tasks in parentheses. These are retrieval-only scores, not the overall MTEB averages. The granite-embedding-311m-multilingual-r2 scores are from the MTEB leaderboard.

| Model                                  | MTEB Retrieval, English (10) | MTEB Retrieval, Multilingual (18) |
| -------------------------------------- | ---------------------------- | --------------------------------- |
| **granite-embedding-748m-vision-r2, multi-vector** | 0.509 | 0.656 |
| **granite-embedding-748m-vision-r2, single vector** | 0.478 | 0.629 |
| **granite-embedding-748m-vision-r2, single vector, 384-d** | 0.477 | 0.628 |
| [granite-embedding-311m-multilingual-r2](https://huggingface.co/ibm-granite/granite-embedding-311m-multilingual-r2) (text only) | 0.526 | 0.652 |

This model is built for page images; it keeps text retrieval so that text passages and pages can share one index. On the MTEB retrieval tasks, its multi-vector head is slightly ahead of granite-embedding-311m-multilingual-r2 on multilingual text (0.656 against 0.652) and trails it on English (0.509 against 0.526). For text-only collections, the 311m model gives about the same accuracy with well under half the parameters and one vector per passage. The single vector can also be truncated to 384 dimensions, halving its size, at a cost of 0.001 on each (0.477 and 0.628). Single vectors from this model are also compatible with granite-embedding-311m-multilingual-r2 on text, as long as queries are encoded with this model: in our tests on all 25 MTEB retrieval tasks of the English and multilingual suites, its queries searched a granite-embedding-311m-multilingual-r2 text index at least as well as its own, so an existing granite-embedding-311m-multilingual-r2 index can stay as it is when you add pages. The other direction, granite-embedding-311m-multilingual-r2 queries against this model's index, also works on most tasks but loses up to 0.05 on a few, so encode queries with this model.

### Index Size Options

Both outputs can be shrunk at index time without retraining. The single vector can be truncated (Matryoshka), measured on the eight visual document retrieval benchmarks and on MTEB retrieval:

| Single vector | Storage per page (fp16) | At 1M pages | Visual avg. (8) | MTEB Retrieval, English (10) | MTEB Retrieval, Multilingual (18) |
| --- | --- | --- | --- | --- | --- |
| 768-d (default) | 1.5 KiB | 1.4 GiB | 0.601 | 0.478 | 0.629 |
| 384-d (Matryoshka) | 0.75 KiB | 0.7 GiB | 0.597 | 0.477 | 0.628 |

The multi-vectors can be token-pooled and stored in int8, measured with exhaustive MaxSim on ViDoRe v1 and v2 (nDCG@5):

| Multi-vector | Storage per page | At 1M pages | Avg. | Retained |
| --- | --- | --- | --- | --- |
| Unpooled (about 600 vectors), fp16 | 147 KiB | 140 GiB | 0.746 | — |
| Pooled to 256 vectors | 64 KiB | 61 GiB | 0.743 | 99.6% |
| Pooled to 128 vectors | 32 KiB | 31 GiB | 0.737 | 98.8% |
| Pooled to 32 vectors | 8.3 KiB | 7.9 GiB | 0.717 | 96.1% |
| 128 vectors, int8 | 16 KiB | 15 GiB | 0.737 | 98.8% |
| 32 vectors, int8 | 4.1 KiB | 3.9 GiB | 0.716 | 96.0% |

## Model Architecture and Key Features

A page image is encoded by a SigLIP2 NaFlex vision tower, which splits it into 16×16 patches at close to its native aspect ratio instead of resizing it to fixed tiles, and a one-layer window Q-Former connector compresses each 4×4 window of patches into learned queries, cutting the number of visual tokens by 4×, and maps them into the text encoder's 768-dimensional input space. The connector also adds a learned 2D position embedding and a newline embedding at the end of each row of patches, which help the text encoder recover the layout of the page. The ModernBERT text encoder from granite-embedding-311m-multilingual-r2 reads the visual and text tokens with bidirectional attention. Two heads read its final hidden states: the `[CLS]` token gives the single vector, and a linear projection of every token gives the multi-vectors.

| Feature                    | granite-embedding-748m-vision-r2                        |
| :------------------------- | :------------------------------------------------------ |
| Vision encoder             | SigLIP2 so400m NaFlex, patch 16, 27 layers, width 1,152, 16 heads, no pooling head (417.1M) |
| Image input                | Native aspect ratio, 576 to 2,880 patches of 16×16 px per page (about 0.15 to 0.74 megapixels) |
| Connector                  | 1-layer window Q-Former (BLIP-2 style, hidden size 1,152, 18 heads) over 4×4 patch windows, 4× fewer visual tokens, 2D position and row-newline embeddings, 1,152→768 output projection (19.4M) |
| Text encoder               | granite-embedding-311m-multilingual-r2: 22 layers, hidden size 768 (110.3M) |
| Vocabulary                 | 262,152 tokens (201.4M)                                 |
| Single-vector embedding    | 768 dimensions, `[CLS]` pooling, cosine similarity; Matryoshka, truncatable to 128, 256, 384 or 512 |
| Multi-vector embedding     | 128 dimensions per token (768→128 linear projection, no bias), MaxSim; 144 to 720 visual tokens per page, about 600 vectors in total; pooling-aware, poolable to 32–300 vectors |
| Max. sequence length       | 2,048 tokens                                            |
| # Parameters               | 748.3M (1.50 GB in bf16)                                |

## Training and Optimization

The model is trained in two stages and then merged with granite-embedding-311m-multilingual-r2:

1. **Modality alignment.** The vision tower, initialized from granite-vision-5.0-4b, and the connector are aligned with the text encoder by masked language modeling on document question-answering data, with distillation from the frozen granite-embedding-311m-multilingual-r2 to keep its text embeddings in place.
2. **Multi-teacher distillation.** The distillation proceeds in two phases: a text warm-up followed by multimodal training. Both heads learn to reproduce the rankings of two teachers: a 4B multi-vector retriever built on Granite Vision 4.1 for page images (0.769 average on the eight benchmarks above) and an 8B text retriever built on granite-4.1-8b for text. Training is pooling-aware and Matryoshka, so both outputs can be shrunk at index time.
3. **Merge.** The text encoder is merged with granite-embedding-311m-multilingual-r2 (weight 0.1) to recover text retrieval.

See the technical report for more information on training.

<details>
<summary>Hyperparameters</summary>


| Distillation | Text warm-up | Multimodal |
| :-- | --: | --: |
| Steps  | 10,000  | 258,159 |
| Learning rate | 2e-5 | 8e-5 |
| Warm-up ratio | 0.05 | 0.05 |
| Batch size (per GPU × GPUs) | 8 × 8 = 64 | 8 × 8 = 64 |
| Max. sequence length | 1,024 | 2,048 |
| Passages per query | 2 | 2 |
| Distillation temperature | 0.02 | 0.02 |
| Dataset sampling temperature | 2 | 2 |
| LoRA rank / alpha / dropout | 32 / 32 / 0.1 | 32 / 32 / 0.1 |

| Modality alignment | Step 1 | Step 2 | Step 3 |
| :-- | --: | --: | --: |
| Steps | 5,500 | 2,500 | 2,500 |
| Max. patches per page | 2,880 | 5,760 | 2,880 |
| Image-view distillation | no | yes | yes |
| Learning rate | 1e-4 | 1e-4 | 5e-5 |
| Global batch size | 2,048 | 2,048 | 2,048 |
| DoRA rank / alpha | 32 / 32 | 32 / 32 | 32 / 32 |

Both stages use bf16. Alignment uses AdamW (β1 = 0.9, β2 = 0.999), weight decay 0.1, gradient clipping 1.0, a warmup–stable–decay schedule, an MLM masking probability of 0.5 and a maximum sequence length of 5,500 tokens.

</details>

## Data Collection

All training data went through IBM's data clearance process, subject to technical, business, and governance review. This process captures critical information about the data, including its content description, ownership, intended use, data classification, licensing information, usage restrictions, how the data will be acquired, and an assessment of sensitive information (e.g., personal information).

The training data falls into six groups:

1. Document and image question-answering data for modality alignment (subsets of The Cauldron released under commercially permissive licenses, Docmatix, Molmo2-SynMultiImageQA, IBM-generated question-answer pairs for IBM document collections, and question-answer pairs and long descriptions for PDF pages in 22 languages from FinePDFs), generated and verified with open-weight language models
2. Query–page retrieval pairs from document collections, with mined hard negatives, including translated queries and documents
3. Chart and table question-answering and reasoning data, including translations into six languages, chart captions and financial tables
4. IBM-generated synthetic queries for scientific papers, reports, financial documents and code images, in English and translated into German, Spanish, French, Italian and Portuguese
5. Multilingual page retrieval: rendered passages in 16 languages, image–caption pairs in 10 languages, multi-page PDF retrieval in six languages, and FinePDFs pages in 22 languages
6. Multilingual text retrieval triples from the Granite Embedding Multilingual R2 training data, to keep text retrieval strong

## Infrastructure

We trained granite-embedding-748m-vision-r2 on IBM's computing cluster, BlueVela, which is outfitted with NVIDIA H100 80GB and H200 GPUs. This cluster provides a scalable and efficient infrastructure for training our models over multiple GPUs. Speed numbers in this card were measured separately, on one NVIDIA H200.

## Ethical Considerations and Limitations

The model retrieves pages from their visual appearance, so retrieval quality depends on legibility: low-resolution scans, very dense pages or very small print may be retrieved less reliably, since each page is read as at most 2,880 patches of 16×16 pixels. Performance varies across languages: languages represented in the visual training data generally retrieve better than languages the model handles only through the multilingual text encoder. When the same document exists in several languages, the model finds the right page but not always its version in the query's language. It does best for scripts used by a single language, such as Thai, Gurmukhi, Japanese and Chinese; Latin-script pages often lose to the English version of the same page, and for Indic languages the English version usually ranks first. If each page's language is known, filtering the results by the query's language avoids this: within one language, the right version ranks first 97% of the time. Synthetic training data, while effective for improving coverage, may introduce distributional biases not present in naturally occurring queries. The multi-vector index is much larger than a single-vector index: about 147 KiB per page against 1.5 KiB. For collections that contain only text, the Granite Embedding Multilingual R2 text models are the better choice: they are smaller, need one vector per passage, and are more accurate on English.

Granite Embedding Vision R2 is optimized for visual document retrieval. The model is not trained to mitigate demographic biases or harmful visual-text associations, particularly when the model is applied outside its intended domain.

This model is not intended for assessments of individuals. Users should evaluate retrieval behavior and potential representational harms in their specific application before deployment.

## Resources

- Learn about the latest updates with Granite: https://www.ibm.com/granite
- Get started with tutorials, best practices, and prompt engineering advice: https://www.ibm.com/granite/docs/
- Learn about the latest Granite learning resources: https://ibm.biz/granite-learning-resources

## Citation

```
@misc{awasthy2026graniteembeddingvisionr2,
      title={Granite Embedding Vision R2},
      author={Parul Awasthy and Yahan Yang and Aashka Trivedi and Ken Barker and Yushu Yang and Martin Franz and Yulong Li and Bhavani Iyer and Todd Ward and Radu Florian},
      year={2026},
      eprint={2611.35217},
      archivePrefix={arXiv},
      primaryClass={cs.IR},
      url={https://arxiv.org/abs/2611.35217},
}
```
