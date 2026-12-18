# EmbeddingGemma for Biomedicine

EmbeddingGemma for biomedicine is a domain-specialized, open-weights multimodal
biomedical embedding model in the
[Health AI Developer Foundations (HAI-DEF)](https://developers.google.com/health-ai-developer-foundations)
collection. Built on EmbeddingGemma 2, it maps medical images, clinical notes,
longitudinal electronic health records (EHRs), biomedical literature, clinical
guidelines, and single-cell gene expression profiles into a shared
768-dimensional embedding space (supporting Matryoshka Representation Learning
at 768d, 512d, and 256d) with an 8,192-token context window.

EmbeddingGemma for biomedicine is designed for non-generative healthcare and
life-sciences developer workflows such as multimodal search, clinical
retrieval-augmented generation (RAG), zero-shot classification, and linear
probing. For generative medical applications,
[MedGemma](https://developers.google.com/health-ai-developer-foundations/medgemma)
is recommended.

## Get started

*   Explore the [notebooks](./notebooks) in this repository for quick-start
    inference, fine-tuning, zero-shot classification, linear probing, and
    multimodal clinical retrieval examples using Hugging Face and
    Sentence Transformers.
*   Read the
    [Health AI Developer Foundations documentation](https://developers.google.com/health-ai-developer-foundations)
    for developer guides and model cards.

## Contributing

We are open to bug reports, pull requests (PR), and other contributions. See
[CONTRIBUTING](CONTRIBUTING.md) and the
[community guidelines](https://developers.google.com/health-ai-developer-foundations/community-guidelines)
for details.

## License

While the model weights are licensed under the
[Health AI Developer Foundations Terms of Use](https://developers.google.com/health-ai-developer-foundations/terms),
everything in this repository is licensed under the Apache 2.0 license; see
[LICENSE](LICENSE).

## Security

Eligibility for the
[Google Open Source Software Vulnerability Rewards Program](https://bughunters.google.com/open-source-security)
is determined by the
[Google Open Source Software Vulnerability Reward Program Rules](https://bughunters.google.com/about/rules/open-source/google-open-source-software-vulnerability-reward-program-rules).
