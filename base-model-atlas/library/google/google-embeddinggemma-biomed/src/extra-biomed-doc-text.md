# Official text extraction

Source: https://developers.google.com/health-ai-developer-foundations/embeddinggemma-biomed

EmbeddingGemma for Biomedicine  |  Health AI Developer Foundations  |  Google for Developers
Skip to main content
Health AI Developer Foundations
Home
Docs
Developer Forum
Blog
Showcase
Shortcuts
/
English
Deutsch
Español
Français
Indonesia
Português – Brasil
Русский
中文 – 简体
日本語
한국어
Sign in
Health AI Developer Foundations
Home
Docs
Developer Forum
Blog
Showcase
Shortcuts
Can I help?
Home
Products
Health AI Developer Foundations
Stay organized with collections
Save and categorize content based on your preferences.
Embedding
Gemma
for Biomedicine: open, specialized embeddings for health AI developers
EmbeddingGemma for biomedicine brings the compact, multimodal architecture of
EmbeddingGemma 2
(built on
Gemma 4
) to healthcare. It maps medical images, clinical text, and single-cell gene expression profiles into a single shared embedding space so developers can build private, local search, classification, and grounded retrieval workflows.
Read the model card
Get started
What's inside
Performance
Choose a configuration
Use cases
One lightweight model for every clinical environment
Healthcare data spans chest X-rays, screening mammograms, histopathology slides,
longitudinal electronic health records (EHRs), clinical guidelines, and
single-cell transcriptomics. EmbeddingGemma for biomedicine bridges these silos
in a compact open-weight footprint that runs inside hospital networks,
workstations, or private cloud environments without sending sensitive records to
external servers.
hub
Unified multimodal space
Encodes 2D and multi-view medical images (radiology, mammography, dermatology, ophthalmology, histopathology), clinical text (EHRs, notes, guidelines, biomedical literature), and serialized single-cell profiles into one shared 768-dimensional vector space.
view_module
Modular by design
Load only the encoders your workload needs: 270M active parameters for text only or 440M for text and vision (packaged inside the 740M unified checkpoint), all projecting into the same compatible embedding space.
article
8,192-token context window
Large enough to embed a full radiology report, a multi-resource
FHIR
patient summary, a clinical practice guideline section, or a 4-view screening mammogram in a single pass.
lock
Local, private, and compact
Uses ~550 MB of active memory for text only and ~880 MB for text and images in
bfloat16
. Supports
Matryoshka Representation Learning
truncation from 768d down to 512d or 256d for up to 3× smaller vector indexes.
Performance highlights
EmbeddingGemma for biomedicine delivers strong standalone representation quality
across medical imaging, clinical text, and single-cell biology, while also
serving as a verifiable retrieval layer for local RAG workflows with generative
models like
MedGemma
.
Broad biomedical signal:
Wins 32 of 33 primary biomedical tasks over
specialist baselines: outperforms MedSigLIP (nearly twice its active
image-and-text size) on 26 of 27 imaging and clinical text benchmarks, and
outperforms scFoundation across all 6 human single-cell linear-probe
benchmarks.
Multi-view study fusion:
Encoding all 4 views of a bilateral screening
mammogram together raises zero-shot BI-RADS classification AUROC on
VinDr-Mammo by 11.4 points over a single view (75.29 versus 63.91).
End-to-end clinical and multimodal RAG:
Improves MedGemma 2 26B A4B over
closed-book baselines across all 10 clinical and multimodal RAG benchmarks,
reaching 95.0% accuracy on synthetic longitudinal FHIR EHRQA using only the
top-5 retrieved records, while also boosting medical imaging tasks,
including ophthalmology and dermatology.
For full evaluation protocols and benchmark tables, see the
EmbeddingGemma for Biomedicine model card
.
Choose a configuration
EmbeddingGemma for biomedicine ships as a single unified checkpoint whose
encoders load selectively at runtime across Hugging Face Transformers, Sentence
Transformers, vLLM, and SGLang, alongside pre-converted quantized bundles for
on-device execution with
LiteRT-LM
.
Text and single-cell workloads
Text only (270M)
~550 MB active memory in
bfloat16
. Ideal for clinical notes, longitudinal FHIR records, practice guidelines, biomedical literature, and serialized single-cell RNA-seq profiles.
Loading config
Get started
Imaging and multimodal RAG
Text + Vision (440M)
~880 MB active memory in
bfloat16
. Recommended for single-view and multi-view medical images, cross-modal image-text search, linear probing, and multimodal RAG.
Loading config
Get started
Default unified checkpoint
Full unified (740M)
Includes the biomedical text and vision encoders plus EmbeddingGemma 2's inherited 300M audio encoder (unadapted for biomedical audio) for tooling compatibility. Compatible out of the box with Hugging Face Transformers, Sentence Transformers, vLLM, and SGLang.
Model card
Get started
EmbeddingGemma for biomedicine is available through
Hugging Face
,
Kaggle
, and
Google Cloud Model Garden
,
with supporting code and notebooks on
GitHub
, ready to run
locally or deploy inside your own Virtual Private Cloud (VPC) as online
endpoints or batch prediction jobs.
Common use cases
The following sections present some common use cases for the model. You're free
to pursue any use case, as long as it adheres to the
Health AI Developer Foundations terms of use
.
search
Semantic search and multimodal retrieval
Search across clinical notes, longitudinal EHRs, practice guidelines, biomedical literature, and medical images by text, image, or combined inputs, or retrieve grounded context for generative models like
MedGemma
.
category
Data-efficient classification
Compute embeddings once and train lightweight linear probes or classifiers with minimal labeled data across radiology, mammography, ophthalmology, dermatology, histopathology patches, clinical text, and single-cell gene expression profiles.
label
Zero-shot classification
Score medical images directly against natural-language clinical prompts without additional training data, useful when labeled examples are scarce.
tune
Fine-tuning and adaptation
Adapt EmbeddingGemma for biomedicine to institutional terminology, new imaging protocols, or specialized retrieval and classification domains with Hugging Face and PyTorch fine-tuning recipes.
Explore the
Colab notebooks on GitHub
and try the 4 interactive
demo apps
(chest X-ray classification, similar case search, clinical guideline search, and
digital pathology outlier detection and classification).
While its baseline performance is strong compared to similar models,
EmbeddingGemma for biomedicine isn't clinical-grade and requires further
adaptation. Developers should validate their adapted model's performance and
make necessary improvements before deploying in a production environment.
Next steps
Read the EmbeddingGemma for Biomedicine model card
Get started with EmbeddingGemma for Biomedicine
Explore reference implementations and the HAI-DEF Cookbook
Except as otherwise noted, the content of this page is licensed under the
Creative Commons Attribution 4.0 License
, and code samples are licensed under the
Apache 2.0 License
. For details, see the
Google Developers Site Policies
. Java is a registered trademark of Oracle and/or its affiliates.
Last updated 2026-12-17 UTC.
[[["Easy to understand","easyToUnderstand","thumb-up"],["Solved my problem","solvedMyProblem","thumb-up"],["Other","otherUp","thumb-up"]],[["Missing the information I need","missingTheInformationINeed","thumb-down"],["Too complicated / too many steps","tooComplicatedTooManySteps","thumb-down"],["Out of date","outOfDate","thumb-down"],["Samples / code issue","samplesCodeIssue","thumb-down"],["Other","otherDown","thumb-down"]],["Last updated 2026-12-17 UTC."],[],[]]
Engage
Google AI Forum
Google Developer Program
Google Developer Groups
Google Developer Experts
Accelerators
Google Cloud & NVIDIA
Connect
Blog
Bluesky
Instagram
LinkedIn
X (Twitter)
YouTube
Build
Android
Chrome
Firebase
Google AI Studio
Google Antigravity
Google Cloud
Google Play
View all
Android
Chrome
Firebase
Google Cloud Platform
Google AI
All products
Terms
Privacy
Manage cookies
English
Deutsch
Español
Français
Indonesia
Português – Brasil
Русский
中文 – 简体
日本語
한국어
