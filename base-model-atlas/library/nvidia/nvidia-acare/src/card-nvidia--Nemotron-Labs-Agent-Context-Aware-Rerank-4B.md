---
license: cc-by-nc-4.0
base_model:
  - Qwen/Qwen3-Reranker-4B
tags:
  - reranker
  - cross-encoder
library_name: transformers
pipeline_tag: text-ranking
---

# Nemotron-Labs-Agent-Context-Aware-Rerank-4B Overview

## Description:
`Nemotron-Labs-Agent-Context-Aware-Rerank-4B` is a 4B-parameter transformer decoder-only cross-encoder reranker fine-tuned from [Qwen3-Reranker-4B](https://huggingface.co/Qwen/Qwen3-Reranker-4B). It is used for agentic/Deep Research retrieval, conditioning relevance scoring on agent reasoning traces and global task queries to tailor reranking to sub-query goals. Read more details in our [Paper](https://arxiv.org/abs/2610.35840).

_This model is for research and development only._

### License/Terms of Use:

**GOVERNING HOSTING TERMS:** Use of the model is governed by the [Creative Commons Attribution-NonCommercial 4.0 Internal License (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/legalcode).

**ADDITIONAL INFORMATION:** [Apache License, Version 2.0](https://choosealicense.com/licenses/apache-2.0/) for [Qwen3-Reranker-4B](https://huggingface.co/Qwen/Qwen3-Reranker-4B).

### Deployment Geography:
Global

### Use Case:
Researchers building agentic/Deep Research retrieval systems can use `Nemotron-Labs-Agent-Context-Aware-Rerank-4B` to rerank retrieved passages based on the agent-generated sub-query, the agent's reasoning trace when available, and the global question. This improves retrieval accuracy per turn in multi-step agent workflows.

### Release Date:
Hugging Face 12/9/2026 via [nvidia/Nemotron-Labs-Agent-Context-Aware-Rerank-4B](https://huggingface.co/nvidia/Nemotron-Labs-Agent-Context-Aware-Rerank-4B)

## Model Architecture:
**Architecture Type:** Transformer  
**Network Architecture:** This model was developed based on [Qwen3-Reranker-4B](https://huggingface.co/Qwen/Qwen3-Reranker-4B)  
**Number of model parameters:** 4B (4.0*10^9)  

## Input:
**Input Type(s):** Text  
**Input Format(s):** String  
**Input Parameters:** One-Dimensional (1D)  
**Other Properties Related to Input:** Each input is one text query paired with one document. The maximum context length is 32,768 tokens.

## Output:
**Output Type(s):** Floats <br>
**Output Format:** List of Floats <br>
**Output Parameters:** One-Dimensional (1D) <br>
**Other Properties Related to Output:** Each output value corresponds to a single relevance score. The higher the value, the more relevant a document is to a given query.

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions.

## Software Integration:
**Runtime Engine(s):**
* Transformers
* PyTorch

**Supported Hardware Microarchitecture Compatibility:**
* NVIDIA Ampere
* NVIDIA Blackwell
* NVIDIA Hopper

**Supported Operating System(s):** Linux  

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.

## Model Version(s):
`Nemotron-Labs-Agent-Context-Aware-Rerank-4B`

## Training, Testing, and Evaluation Datasets:

## Training Dataset:

**Data Modality:** Text
**Text Training Data Size:** 16.5k samples
**Data Collection Method by dataset:** Synthetic  
**Labeling Method by dataset:** Automated  
**Properties:** Each row pairs a query with one positive and seven negative documents. The query side has three fields: the agent-generated sub-query, the global query it was derived from, and the agent's reasoning trace at the point the sub-query was issued. Sub-queries and reasoning traces come from search-agent trajectory rollouts.

### Testing Dataset:

**Data Collection Method by dataset:** Not Applicable  
**Labeling Method by dataset:** Not Applicable  
**Properties:** Not Applicable. Model quality was assessed using the evaluation benchmark datasets described in the Evaluation Dataset subsection.

### Evaluation Dataset:

| Benchmark | Evaluated subsets | Evaluated queries | Fixed first-stage retriever in main agentic runs |
|---|---|---:|---|
| BrowseComp-Plus (BCP) | One sample, scored against both gold and evidence qrels | 200 | BM25, k1 = 16 and b = 1 |
| BRIGHT | 12 domains | 1,384 | Nemotron-3-Embed-8B |
| Total Recall QA (TRQA) | Wiki1, Wiki2, e-commerce | 569 | AgentIR-4B, with current reasoning when available |

**Benchmark Score:** nDCG@10 and Recall@10 <br>

| Mode | Instruction |
|---|---|
| M0 | Given a web search query, retrieve relevant passages that answer the query |
| M1 | Given a user generated web search query and the user's reasoning trace that motivated the query (when available), retrieve relevant passages that answer the query in light of the reasoning context |
| M2 | Given a user generated query issued during an iterative research session and the original question (global query) that motivated the session, retrieve relevant passages that answer the query in light of the original question |
| M3 | Given a user generated query, the original question (global query), and the user's reasoning trace (when available) that motivated the query, retrieve relevant passages that answer the query in light of the original question and reasoning context |

The table below reports equal-benchmark aggregate quality over BCP, BRIGHT, and TRQA. Qwen3-Reranker-4B uses M0. `Nemotron-Labs-Agent-Context-Aware-Rerank-4B` (ACARe-4B) uses M3 for agents exposing traces and M2 for the other listed agents.

| Agent | Reranker | Mode | nDCG@10 ↑ | Recall@10 ↑ |
|---|---|---|---:|---:|
| Nemotron 3 Ultra NVFP4 | No reranker | — | 48.2 ± 0.4 | 46.3 ± 0.3 |
| Nemotron 3 Ultra NVFP4 | Qwen3-Reranker-4B | M0 | 49.3 ± 0.5 | 48.1 ± 0.6 |
| Nemotron 3 Ultra NVFP4 | ACARe-4B | M3 | 51.2 ± 0.6 | 49.5 ± 0.5 |
| MiniMax M3 | No reranker | — | 51.1 ± 0.3 | 50.2 ± 0.2 |
| MiniMax M3 | Qwen3-Reranker-4B | M0 | 52.5 ± 0.5 | 52.1 ± 0.4 |
| MiniMax M3 | ACARe-4B | M3 | 54.4 ± 0.6 | 53.4 ± 0.6 |
| Gemini 3.6 Flash | No reranker | — | 52.1 ± 0.3 | 49.5 ± 0.2 |
| Gemini 3.6 Flash | Qwen3-Reranker-4B | M0 | 54.6 ± 0.2 | 52.6 ± 0.3 |
| Gemini 3.6 Flash | ACARe-4B | M2 | 56.6 ± 0.1 | 54.5 ± 0.2 |
| GPT-5.6 Terra | No reranker | — | 56.7 ± 0.4 | 54.2 ± 0.4 |
| GPT-5.6 Terra | Qwen3-Reranker-4B | M0 | 57.6 ± 0.2 | 54.9 ± 0.1 |
| GPT-5.6 Terra | ACARe-4B | M2 | 58.5 ± 0.4 | 55.9 ± 0.3 |
| Claude Sonnet 5 | No reranker | — | 52.4 ± 0.2 | 51.5 ± 0.2 |
| Claude Sonnet 5 | Qwen3-Reranker-4B | M0 | 53.1 ± 0.2 | 52.0 ± 0.2 |
| Claude Sonnet 5 | ACARe-4B | M2 | 54.7 ± 0.2 | 53.4 ± 0.2 |

**Data Collection Method by dataset:** Automated, Manually-Collected <br>
**Labeling Method by dataset:** Automated, Manually-Labeled <br>

## Inference:
**Acceleration Engine:** PyTorch <br>
**Test Hardware Set-Up:**
* NVIDIA Ampere (A100 80GB)
* NVIDIA Blackwell (GB200 186GB)
* NVIDIA Hopper (H100 80GB)

## Ethical Considerations:
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.  
Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).

## Citation

```bibtex
@misc{sharifymoghaddam2026acare,
  title = {{ACARe}: Agent-Context-Aware Reranker for Iterative Search},
  author = {Sahel Sharifymoghaddam and Yauhen Babakhin and Reza Esfandiarpoor and Oliver Holworthy and Jimmy Lin and Bo Liu},
  year = {2026},
  eprint = {2610.35840},
  archivePrefix = {arXiv},
  primaryClass = {cs.IR},
  url = {https://arxiv.org/abs/2610.35840}
}
```