---
license: other
license_name: nvidia-open-model-license
license_link: >-
  https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/
library_name: codonfm
language:
- en
tags:
- biology
- genomics
- rna
- dna
- codon
- encodon
- codon-optimization
- synonymous-variants
- variant-effect-prediction
- protein-expression
- translation-efficiency
- mrna-design
- foundation-model
- masked-language-modeling
---

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://huggingface.co/nvidia/CodonFM-Encodon-5B-CDWT-v1/resolve/main/assets/codonfm-wordmark-dark.svg">
    <img src="https://huggingface.co/nvidia/CodonFM-Encodon-5B-CDWT-v1/resolve/main/assets/codonfm-wordmark.svg" width="300" alt="CodonFM">
  </picture>
</p>

<p align="center"><strong>Reading mRNA in its own language, one codon at a time.</strong><br>NVIDIA Biological Sciences</p>

<p align="center">
  <a href="https://github.com/NVIDIA-BioNeMo/CodonFM">Code</a> ·
  <a href="https://research.nvidia.com/labs/dbr/assets/data/manuscripts/nv-codonfm-preprint.pdf">Preprint</a> ·
  <a href="https://huggingface.co/collections/nvidia/codonfm">All CodonFM models</a> ·
  <a href="https://huggingface.co/nvidia/CodonFM-Encodon-5B-v1">CodonFM-5B</a>
</p>

# CodonFM-5B-CDWT

**CodonFM** is a family of open RNA foundation models that read protein-coding sequences at
codon resolution, so synonymous codons, which most protein models treat as interchangeable,
stay distinct. **CodonFM-5B-CDWT** is the 5B model trained with codon-frequency-weighted masking, which weights rare codons more heavily and makes it more sensitive to species-specific codon preference. It is the best model in the family at separating pathogenic from benign synonymous variants in ClinVar. For somatic variants and expression prediction, plain CodonFM-5B is at least as strong.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://huggingface.co/nvidia/CodonFM-Encodon-5B-CDWT-v1/resolve/main/assets/codonfm-overview-dark.svg">
  <img src="https://huggingface.co/nvidia/CodonFM-Encodon-5B-CDWT-v1/resolve/main/assets/codonfm-overview.svg" width="1060" alt="A coding sequence tokenised two ways. Amino-acid models collapse the synonymous codons GAA and GAG into a single token E, losing the distinction. CodonFM keeps each codon as its own token, which feeds codon optimization, variant effect prediction and sequence embeddings.">
</picture>

> **Why codon resolution matters.** `GAA` and `GAG` both encode glutamate. A protein model sees
> one amino acid and stops there. CodonFM sees two different words, and the choice between them
> changes how fast the ribosome reads the transcript, how stable it is, and whether a "silent"
> clinical variant is harmless.

## At a glance

| | Details |
|---|---|
| **Parameters** | 5B |
| **Training objective** | Masked language modelling over codons · codon-frequency-weighted masking |
| **Input** | A protein-coding sequence (CDS) as codons, up to 2,046; longer is truncated |
| **Output** | Per-position codon probabilities, sequence likelihoods, encoder embeddings |
| **License** | Code: Apache-2.0 · Weights: [NVIDIA Open Model License](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-open-model-license/) |

## Where this sits in the family

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://huggingface.co/nvidia/CodonFM-Encodon-5B-CDWT-v1/resolve/main/assets/codonfm-scale-Cdwt-5B-dark.svg">
  <img src="https://huggingface.co/nvidia/CodonFM-Encodon-5B-CDWT-v1/resolve/main/assets/codonfm-scale-Cdwt-5B.svg" width="1060" alt="Bar chart of CodonFM model sizes from 80M to 5B parameters, with CodonFM-5B-CDWT highlighted.">
</picture>

| Model | Params | Masking | Use this one if… |
|---|---|---|---|
| [CodonFM-5B](https://huggingface.co/nvidia/CodonFM-Encodon-5B-v1) ★ | 5B | Random | You want the strongest all-round model for mRNA design, expression prediction and somatic variant analysis |
| **CodonFM-5B-CDWT** ← you are here | 5B | Codon-frequency-weighted | You are scoring **germline** variants. Best in the family on ClinVar synonymous variants; for somatic variants and expression, plain 5B is at least as strong |
| [Encodon-1B](https://huggingface.co/nvidia/NV-CodonFM-Encodon-1B-v1) | 911M | Random | You need the previous flagship, or 5B does not fit your GPU |
| [Encodon-Cdwt-1B](https://huggingface.co/nvidia/NV-CodonFM-Encodon-Cdwt-1B-v1) | 911M | Codon-frequency-weighted | You need germline variant scoring at 1B. Its embeddings lean less on simple features like GC content, which makes it weakest in the family on protein expression; use Encodon-1B there |
| [Encodon-600M](https://huggingface.co/nvidia/NV-CodonFM-Encodon-600M-v1) | 609M | Random | You are trading accuracy for throughput |
| [Encodon-80M](https://huggingface.co/nvidia/NV-CodonFM-Encodon-80M-v1) | 77M | Random | You are testing a pipeline, not making calls, since it is close to chance on variant interpretation |

All of them are in the [CodonFM collection](https://huggingface.co/collections/nvidia/codonfm).

## Quick start

The [CodonFM-5B page](https://huggingface.co/nvidia/CodonFM-Encodon-5B-v1#quick-start) has the
full setup instructions, worked examples for variant scoring and embeddings, benchmarks,
hardware notes and limitations. All of it applies here, at this size.

Follow it as written, changing only the two lines that name the model:

| On the CodonFM-5B page | Use this instead |
|---|---|
| `hf download nvidia/CodonFM-Encodon-5B-v1 --local-dir ./encodon_5b` | `hf download nvidia/CodonFM-Encodon-5B-CDWT-v1 --local-dir ./encodon_5b_cdwt` |
| `model_path="./encodon_5b/CodonFM-Encodon-5B-v1.safetensors"` | `model_path="./encodon_5b_cdwt/CodonFM-Encodon-5B-CDWT-v1.safetensors"` |

It runs on the same code and the same hardware as CodonFM-5B.

> **New to the model family?** Start with the
> [Genomic Analysis Blueprint](https://build.nvidia.com/nvidia/genomics-analysis) for an
> end-to-end walkthrough from sequencing data.

---

## Ethical Considerations

NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications. When downloaded or used in accordance with our terms of service, developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.

For more detailed information on ethical considerations for this model, please see the Model Card++ Bias, Explainability, Safety & Security, and Privacy Subcards.

Users are responsible for ensuring the physical properties of model-generated molecules are appropriately evaluated and comply with applicable safety regulations and ethical standards.

CodonFM optimizes or scores a coding sequence that the user supplies. It does not propose biological payloads, and it provides no guidance on synthesizability or immunogenicity. Determining whether a designed sequence can be manufactured, and how it will behave in a biological system, remains the responsibility of the user.

Users designing sequences for synthesis are encouraged to screen them with [SecureDNA](https://securedna.org/). Two limitations are worth understanding: SecureDNA screens DNA, so RNA sequences must have U converted to T before submission; and it identifies hazards by similarity to known sequences of concern, which makes it least sensitive to novel constructs. This is guidance for users rather than a control that NVIDIA applies to model outputs.

Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns [here](https://www.nvidia.com/en-us/support/submit-security-vulnerability/).
