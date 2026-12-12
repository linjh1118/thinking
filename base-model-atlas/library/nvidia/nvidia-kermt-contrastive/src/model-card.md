---
license: other
license_name: nvidia-open-model-agreement
license_link: >-
  https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/
tags:
- molecular-property-prediction
- admet
- drug-discovery
- graph-transformer
- cheminformatics
- bionemo
pipeline_tag: graph-ml
library_name: bionemo
---

> **Source code, training scripts, and inference utilities for this model:**
> **[github.com/NVIDIA-BioNeMo/KERMT](https://github.com/NVIDIA-BioNeMo/KERMT)**
> ([v2.1.0 release tag](https://github.com/NVIDIA-BioNeMo/KERMT/releases/tag/v2.1.0))

# Model Overview

### Description:
Contrastive KERMT (Kinetic GROVER Multi-Task) is a graph-transformer foundation model pretrained to learn chemically meaningful molecular representations for downstream ADMET (absorption, distribution, metabolism, excretion, toxicity) property prediction in drug discovery. The model encodes a 2D molecular graph into a latent representation under a single joint probabilistic objective that combines SMILES reconstruction, in-batch contrastive discrimination, and chemistry-specific self-supervision (atom-context, bond-context, and functional group prediction), all formulated as unit-weighted log-probability factors. The released KERMT v2.1 checkpoint was pretrained from scratch for 100 epochs on a 10,059,020-molecule corpus: a ZINC15 + ChEMBL base pool (following the pretraining-data protocol of Rong et al. 2020) pooled with Biogen ADMET, ExpansionRX, ChEMBL-MT, and three cytochrome P450 (CYP) sources — the OpenADMET CYP challenge training release, PubChem BioAssay AID 1851, and the Carbon-Mangels CYP substrate sets. The validation and test splits of every labelled source were excluded from the pretraining corpus before training, so no downstream evaluation molecule is seen during pretraining. The model is intended as a starting point for downstream multi-task ADMET fine-tuning.<br>

Relative to the v2.0 checkpoint, v2.1 is a new set of weights: it is pretrained on the CYP-extended corpus above, and it is trained with the graph-padding correction (`--zero_pad_row`) enabled, which removes a defect inherited from the original GROVER implementation whereby a molecule's embedding depended on which other molecules shared its batch. The network architecture is unchanged from v2.0; the contextual-property and SMILES vocabularies are larger because they are derived from the larger corpus, and the vocabulary files shipped with this checkpoint are therefore specific to it. Contrastive KERMT was developed by NVIDIA and first released with KERMT v2.0. This model is ready for commercial or non-commercial use.<br>

### License/Terms of Use:

Copyright © 2026, NVIDIA Corporation. All rights reserved.<br>
GOVERNING DOWNLOAD TERMS: Use of the model is governed by the [NVIDIA Open Model Agreement](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-agreement/). Use of the model source code is governed by [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).<br>
ADDITIONAL INFORMATION: [Creative Commons Attribution 4.0 International License (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/legalcode.en)., [Apache License, Version 2.0](https://www.apache.org/licenses/LICENSE-2.0) and [MIT License](https://opensource.org/license/mit).<br>

### Deployment Geography:
Global<br>

### Use Case: <br>
Computational chemistry and machine-learning researchers in drug discovery — particularly those working on ADMET / Drug Metabolism and Pharmacokinetics (DMPK) prediction — who need a pretrained molecular graph encoder that can be fine-tuned on multi-endpoint ADMET datasets, used as a feature extractor for property-prediction pipelines, or studied as a baseline in molecular-representation-learning research. The released checkpoint is a pretrained backbone; users are expected to fine-tune it on their own labeled datasets for specific ADMET endpoints before using predictions in downstream workflows.<br>

### Release Date:  <br>
GitHub 12/11/2026 via https://github.com/NVIDIA-BioNeMo/KERMT/releases/tag/v2.1.0 (KERMT v2.1 source code) <br>
NGC 12/11/2026 via https://catalog.ngc.nvidia.com/orgs/nvidia/teams/clara/models/kermt-contrastive (version 2.1) <br>
Hugging Face 12/11/2026 via https://huggingface.co/nvidia/NV-KERMT-70M-v2-1 <br>

The previous release of this model (KERMT v2.0, a different set of weights) was published on NGC and Hugging Face on 06/10/2026 at https://catalog.ngc.nvidia.com/orgs/nvidia/teams/clara/models/kermt-contrastive (version 2.0) and https://huggingface.co/nvidia/NV-KERMT-70M-v2 . <br>

## References(s):
- Adrian, M., Chung, Y., Boyd, K., Paliwal, S., Veccham, S.P., Cheng, A.C. *Multitask finetuning and acceleration of chemical pretrained models for small molecule drug property prediction.* arXiv:2510.12719 (2025). https://arxiv.org/abs/2510.12719 — KERMT (the v1 baseline this work extends).
- Rong, Y. et al. *Self-Supervised Graph Transformer on Large-Scale Molecular Data.* NeurIPS 33, 12559–12571 (2020). https://papers.nips.cc/paper/2020/hash/3fe230348e9a12c13120749e3f9fa4cd-Abstract.html — GROVER, the underlying graph-transformer architecture.
- Sterling, T., Irwin, J. J. *ZINC 15 – Ligand Discovery for Everyone.* J. Chem. Inf. Model. 55(11), 2324–2337 (2015). DOI: 10.1021/acs.jcim.5b00559 — ZINC15 base corpus.
- Mendez, D. et al. *ChEMBL: towards direct deposition of bioassay data.* Nucleic Acids Research 47(D1), D930–D940 (2019). — ChEMBL base corpus.
- Fang, C., Wang, Y., Grater, R. et al. *Prospective Validation of Machine Learning Algorithms for ADMET Prediction.* J. Chem. Inf. Model. 63(11), 3263–3274 (2023). — Biogen ADMET dataset (in-domain augmentation + finetune benchmark).
- Xue, Y., Veccham, S.P., Paliwal, S., Shimko, T., Livne, M. *Probabilistic Contrastive Pretraining for Multi-task ADME Property Prediction.* arXiv:2606.11508 (2026). https://arxiv.org/abs/2606.11508 — Contrastive KERMT (this model).
- Veith, H. et al. *Comprehensive characterization of cytochrome P450 isozyme selectivity across chemical libraries.* Nature Biotechnology 27, 1050–1055 (2009). PubChem BioAssay AID 1851: https://pubchem.ncbi.nlm.nih.gov/bioassay/1851 — CYP qHTS panel used in the pretraining corpus.
- Carbon-Mangels, M., Hutter, M.C. *Selecting Relevant Descriptors for Classification by Bayesian Estimates: A Comparison with Decision Trees and Support Vector Machines Approaches for Disparate Data Sets.* Molecular Informatics 30(10), 885–895 (2011). Distributed via Therapeutics Data Commons: https://tdcommons.ai/single_pred_tasks/adme/ — CYP substrate sets used in the pretraining corpus.
- OpenADMET CYP inhibition blind challenge data release. https://huggingface.co/datasets/openadmet/cyp-challenge-train-test ; challenge announcement: https://openadmet.ghost.io/announcing-openadmets-cyp-inhibition-blind-challenge/ — CYP inhibition training molecules used in the pretraining corpus.

## Model Architecture:
**Architecture Type:** Transformer (graph-transformer with local message passing + global self-attention) <br>

**Network Architecture:** Other: KERMT graph-transformer encoder (extension of GROVER) with a probabilistic latent head, an in-batch contrastive auxiliary variable, a SMILES-reconstruction transformer decoder, and chemistry-specific vocabulary prediction heads. Encoder: hidden size 800, 6 message-passing-plus-attention layers, 4 attention heads per layer, 1 multi-task (MT) block, PReLU activation, dropout 0.1. Decoder: 3 transformer layers, 8 attention heads, 512 hidden / latent dimension, FFN hidden 2048, rotary positional encoding (RoPE). Latent dimension 512. <br>

**This model was developed based on KERMT** (Adrian et al. 2025, arXiv:2510.12719), in turn based on GROVER (Rong et al. 2020). <br> 

**Number of model parameters:** 7.07 × 10^7 (unique parameters in the released pretraining checkpoint; the encoder used for downstream inference accounts for 4.84 × 10^7 of these) <br>

## Input(s): <br>
**Input Type(s):** Text (SMILES string representing a 2D molecular structure) <br>

**Input Format(s):** UTF-8 SMILES (Simplified Molecular Input Line Entry System) <br>

**Input Parameters:** One-Dimensional (1D) text <br>

**Other Properties Related to Input:** The input is a canonical SMILES string parseable by RDKit (an open-source cheminformatics toolkit); molecules are internally featurized into 2D atom-and-bond graphs prior to encoding. Recommended maximum sequence length for the SMILES decoder is 512 tokens (the value used at pretraining time); molecules whose canonical SMILES exceed this length should be truncated or omitted. Inputs are not text in the natural-language sense and are not subject to natural-language preprocessing (no tokenization in the human-language sense; characters are mapped via a chemistry-specific tokenizer matching the bundled SMILES vocabulary). <br>

## Output(s)

**Output Type(s):** Other: Numerical tensors (molecular embeddings; scalar ADMET property predictions when downstream task-specific heads are present); Text (optional: SMILES strings generated by the pretraining-time SMILES decoder) <br>

**Output Format(s):** <br>
- Molecular embeddings: float tensors of shape (batch_size, hidden_size=800) for atom-level and bond-level readouts; (batch_size, latent_dim=512) for the cMIM projected latent. <br>
- Property predictions (after finetune): float tensors of shape (batch_size, num_endpoints) — values are continuous regression outputs per ADMET endpoint. <br>
- Generated SMILES (pretrain-time decoder only): UTF-8 SMILES string. <br>

**Output Parameters:** One-Dimensional (1D) (numerical tensors: embedding and prediction vectors); One-Dimensional (1D) (text: generated SMILES strings) <br>

**Other Properties Related to Output:** Embeddings are intended as inputs to downstream property-prediction heads, similarity computations, or visualization (PCA / t-SNE / UMAP). Predictions are statistical estimates derived from training data and should not be used as substitutes for experimental measurement in safety-critical drug development decisions.

Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the model achieves faster training and inference times compared to CPU-only solutions. <br> 

## Software Integration:
**Runtime Engine(s):** 
* PyTorch 2.x (the released checkpoint is loadable via the KERMT codebase at https://github.com/NVIDIA-BioNeMo/KERMT) <br>

**Supported Hardware Microarchitecture Compatibility:** <br>
NVIDIA GPU with compute capability 7.0 (Volta) or newer is recommended; at least 32 GB GPU vRAM is recommended for pretraining and fine-tuning workloads (inference uses less). The following microarchitecture families are supported: <br>
* NVIDIA Ampere (e.g., A100, A40, A10) <br>
* NVIDIA Blackwell <br>
* NVIDIA Hopper (e.g., H100) <br>
* NVIDIA Lovelace (e.g., L4, L40) <br>
* NVIDIA Turing (e.g., T4) <br>
* NVIDIA Volta (e.g., V100) <br>

**Supported Operating System(s):**
* Linux <br>

The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment. <br>

## Model Version(s):
**`kermt-contrastive` v2.1 (this model)** — Pretrained Contrastive KERMT checkpoint trained from scratch for 100 epochs on the 10,059,020-molecule CYP-extended corpus described under "Training Dataset" below, with the graph-padding correction (`--zero_pad_row`) enabled. Inference-only release (training-time optimizer state stripped). Shipped together with the vocabulary files derived from this corpus (atom vocabulary 1,439 entries, bond vocabulary 1,893 entries, SMILES vocabulary 245 tokens); these files are specific to this checkpoint and are not interchangeable with the v2.0 vocabularies. <br>

**`kermt-contrastive` v2.0** — The previous Contrastive KERMT checkpoint, trained for 100 epochs on the pooled corpus without the three CYP sources and without the graph-padding correction. It remains published and loadable with the v2.1 code, which reads each checkpoint's own encoder settings. <br>

**KERMT v2.1 (source code)** — Update of the KERMT codebase released alongside this checkpoint. Changes relative to v2.0: <br>
* Faster pretraining and fine-tuning (data loading, featurization, and training-loop optimizations; multi-GPU scaling). <br>
* Encoder corrections, of which the padding-row correction is applied in this checkpoint; the remaining ones (attention across the atoms or bonds of a molecule, use of bond features in atom-view message passing, and a shared dynamic message-passing depth) are optional settings for pretraining a new model. <br>
* Additional fine-tuning options: selectable regression loss (MSE, MAE, Huber, relative absolute error), censored-label loss, per-label loss weighting, and task-affinity grouping of prediction heads. <br>
* Bug fixes in checkpoint resume, readout pooling, feature scaling, and dependency declarations. <br>

The full KERMT v2.1 release includes (a) source code in the public repository at https://github.com/NVIDIA-BioNeMo/KERMT (Apache 2.0), (b) the pretrained checkpoint described here (`kermt_contrastive_v2.1.pt`), and (c) the bundled pretraining vocabulary files (`pretrain_atom_vocab.json`, `pretrain_bond_vocab.json`, `pretrain_smiles_vocab.pkl`) required to reproduce the model's tokenization. <br>

## Training, Testing, and Evaluation Datasets:

## Public Datasets

* **ZINC15** — Free database of commercially-available compounds for virtual screening, assembled by the Irwin & Shoichet lab at UCSF. URL: https://zinc15.docking.org/
* **ChEMBL** — Manually-curated database of bioactive molecules with drug-like properties from EBI. URL: https://www.ebi.ac.uk/chembl/
* **Biogen ADMET** — Public ADMET dataset released alongside Fang et al. 2023 (J. Chem. Inf. Model.) — 3,521 unique molecules across 6 endpoints (HLM-CLint, RLM-CLint, MDR1-MDCK efflux ratio, solubility@pH 6.8 — the 4 endpoints we use — plus PPB-human and PPB-rat). URL: https://github.com/molecularinformatics/Computational-ADME ; mirror at https://polarishub.io/datasets/biogen/adme-fang-v1
* **ExpansionRX** — Public ADMET dataset released by ExpansionRX in January 2026 — 7.6K molecules with 9 endpoints (LogD, kinetic solubility, HLM CLint, mouse LM CLint, mouse PPB, mouse brain PB, mouse Gastrocnemius Muscle Binding, Caco-2 efflux ratio, Caco-2 Papp A>B). URL: https://huggingface.co/datasets/openadmet/openadmet-expansionrx-challenge-data
* **ChEMBL-MT** — Multi-task subset of ChEMBL curated by Adrian et al. 2025 — 114K molecules with 25 ADMET endpoints (24 ADME + 1 toxicity endpoint, hERG inhibition). Data URL: https://figshare.com/articles/dataset/Datasets_for_Multitask_finetuning_and_acceleration_of_chemical_pretrained_models_for_small_molecule_drug_property_prediction_/30350548 ; paper: https://arxiv.org/abs/2510.12719
* **OpenADMET CYP challenge data** — Public CYP inhibition dataset released by OpenADMET for its CYP inhibition blind challenge (2026) — ~4.9K training molecules with pIC50 and time-dependent-inhibition endpoints for CYP1A2, CYP2C9, CYP2D6 and CYP3A4. URL: https://huggingface.co/datasets/openadmet/cyp-challenge-train-test
* **PubChem AID 1851** — Public quantitative high-throughput screen of a five-isozyme cytochrome P450 panel (Veith et al. 2009), the primary source from which the widely used CYP inhibition benchmark sets are derived — ~13K training molecules after filtering to conclusive outcomes. URL: https://pubchem.ncbi.nlm.nih.gov/bioassay/1851
* **Carbon-Mangels CYP substrate** — Public CYP substrate classification sets for CYP2C9, CYP2D6 and CYP3A4 (Carbon-Mangels & Hutter 2011), distributed through Therapeutics Data Commons — ~0.5K training molecules. URL: https://tdcommons.ai/single_pred_tasks/adme/

## Training Dataset:

### Data Modality:
* Other: Molecular SMILES strings (1D text representation of 2D molecular structures)

### Training Data Size: 
**Less than a Billion Tokens** (character-level SMILES tokens; ≈500 MB of SMILES text). **Less than 100 Million Datapoints.** The pretraining corpus contains exactly 10,059,020 unique canonical SMILES strings after pooling, RDKit-based canonicalization and deduplication, and removal of every downstream evaluation holdout: a ZINC15 + ChEMBL base pool (per Rong et al. 2020) plus Biogen ADMET (~2.8K contributed), ExpansionRX (~4.8K contributed), ChEMBL-MT (~70K contributed after holdout exclusion), the OpenADMET CYP challenge training split (~4.9K), PubChem AID 1851 (~13K) and Carbon-Mangels CYP substrate (~0.5K). A separate held-out validation set of 1,000,000 molecules is used for the pretraining loss only. <br>

** Non-Audio, Image, Text Training Data Size: 1.006 × 10^7 molecules (SMILES strings); total on-disk text size ≈ 500 MB as a single-column CSV. <br>

** Data Collection Method by dataset: Hybrid: Automated, Manually-Collected
* ZINC15: Automated (database curation from public vendor catalogs by Irwin & Shoichet lab at UCSF)
* ChEMBL: Manually-Collected (manually curated by EBI from primary literature and direct depositions)
* Biogen ADMET: Manually-Collected (experimental ADMET assay measurements from Biogen's drug-discovery program)
* ExpansionRX: Manually-Collected (experimental ADMET assay measurements from ExpansionRX's drug-discovery program)
* ChEMBL-MT: Hybrid (Manually-Collected, Automated) — manually-collected ChEMBL assay data, automatically aggregated into multi-task splits by Adrian et al.
* OpenADMET CYP challenge data: Manually-Collected (experimental CYP inhibition assay measurements released by OpenADMET)
* PubChem AID 1851: Automated (robotic quantitative high-throughput screen deposited in PubChem)
* Carbon-Mangels CYP substrate: Manually-Collected (literature-curated CYP substrate annotations)

** Labeling Method by dataset: Not Applicable — pretraining is unsupervised and uses no human-provided labels. Targets (atom-context, bond-context, functional groups) are computed on the fly from canonical SMILES using deterministic RDKit-based rules; SMILES-reconstruction targets are the input SMILES themselves.

**Properties:** 10,059,020 molecular SMILES strings; the data are text representations of 2D chemical structures and contain no personal data, copyrighted natural-language content, or human-language linguistic content. All molecules are deduplicated by canonical SMILES. Each labelled source contributes its training split only: the validation and test molecules of Biogen ADMET, ExpansionRX, ChEMBL-MT, the OpenADMET CYP challenge, PubChem AID 1851 and Carbon-Mangels are excluded from the corpus, and the exclusion is applied across sources so that a molecule held out by one dataset cannot enter through another. The blind test set of the OpenADMET CYP challenge is not part of this corpus. The train/val split is scaffold-balanced via Bemis-Murcko scaffolds. <br>

### Testing Dataset:

The testing data are the held-out test splits of the downstream fine-tuning benchmarks listed under Evaluation Dataset, fixed across the 5 fine-tuning seeds. (Pretraining itself is unsupervised; its 1,000,000-molecule held-out validation set is used only to monitor the pretraining loss.)

Data Collection Method by dataset: Hybrid: Manually-Collected, Automated <br>
* Biogen: Manually-Collected (experimental ADMET assay measurements from Biogen's drug-discovery program) <br>
* ExpansionRX: Manually-Collected (experimental ADMET assay measurements from ExpansionRX's drug-discovery program) <br>

Labeling Method by dataset: <br>
* Biogen: Automatic/Sensors (experimental assay measurements) <br>
* ExpansionRX: Automatic/Sensors (experimental assay measurements) <br>

**Properties:** 2,634 molecules in total: Biogen test split, 352 molecules (Bemis-Murcko scaffold split of 3,520 molecules into 2,816 train / 352 validation / 352 test; 4 endpoints) and ExpansionRX test split, 2,282 molecules (temporal split of 7,608 molecules into 4,828 train / 498 validation / 2,282 test; 9 endpoints). All test molecules are excluded from the pretraining corpus. Modality: molecular SMILES strings (text representations of 2D chemical structures) paired with continuous-valued ADMET endpoint measurements. Nature of content: experimental in vitro and in vivo assay results. Linguistic characteristics: none; the data contain no personal data, natural-language or human-linguistic content. <br>

### Evaluation Dataset:

**Benchmark Score:**

Downstream evaluation is performed by fine-tuning the released pretrained checkpoint on independent ADMET benchmarks and reporting Mean Absolute Error (MAE), Pearson correlation coefficient (r), and Spearman correlation coefficient (ρ) per endpoint, averaged over multiple random seeds:

* **Biogen** — 3.5K molecules, 4 endpoints, Bemis-Murcko scaffold split, 5 seeds.
* **ExpansionRX** — 7.6K molecules, 9 endpoints, temporal split, 5 seeds.

Accuracy on these two benchmarks is statistically indistinguishable from the v2.0 checkpoint: the padding-row correction is a correctness fix rather than an accuracy improvement, and the additional CYP molecules are a small fraction of the corpus. The benefit of the corrected checkpoint is that embeddings are reproducible — a molecule's representation no longer depends on the other molecules processed with it.

Data Collection Method by dataset: Hybrid: Manually-Collected, Automated
* Biogen: Manually-Collected (experimental ADMET measurements)
* ExpansionRX: Manually-Collected (experimental ADMET measurements)

Labeling Method by dataset:
* Biogen: Automatic/Sensors (experimental assay measurements)
* ExpansionRX: Automatic/Sensors (experimental assay measurements)

**Properties:** Continuous-valued ADMET endpoint measurements (intrinsic clearance, permeability, solubility, plasma protein binding, etc.) from in vitro and in vivo assays. Data are scalar regression targets per molecule; no images, video, or natural-language content.

## Inference: 
**Acceleration Engine:** PyTorch (the released checkpoint is loadable via the KERMT codebase). <br>
**Test Hardware:** <br>  
* NVIDIA Hopper H100 <br>
* NVIDIA Ampere A100 <br>
* NVIDIA Ada Lovelace L4 <br>

The released v2.1 checkpoint was pretrained on NVIDIA Hopper H100 (8 GPUs, data-parallel); downstream fine-tuning and inference were validated on all three. Minimum hardware requirement: NVIDIA GPU with compute capability 7.0 (Volta) or newer; at least 32 GB GPU vRAM recommended for pretraining and fine-tuning workloads. <br>

## Ethical Considerations:
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse. <br> 

For more detailed information on ethical considerations for this model, please see the [Model Card++ Bias, Explainability, Safety & Security, and Privacy Subcards](https://huggingface.co/nvidia/NV-KERMT-70M-v2-1/tree/main). <br>

Users are responsible for ensuring the molecular property predictions are appropriately evaluated and comply with applicable safety regulations and ethical standards. <br>

Users are responsible for model inputs and outputs. Users are responsible for ensuring safe integration of this model, including implementing guardrails as well as other safety mechanisms, prior to deployment. <br>

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).  <br>
