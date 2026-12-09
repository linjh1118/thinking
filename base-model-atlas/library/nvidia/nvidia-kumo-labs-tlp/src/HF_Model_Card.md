---
license: openmdw-1.1
base_model:
- nvidia/Kumo-Tabular
- nvidia/NVIDIA-Nemotron-3-Nano-4B-BF16
base_model_relation: merge
pipeline_tag: tabular-classification
tags:
- tabular-foundation-model
- structured-data-models
---

# Kumo Labs Tabular Language Predictor

Kumo Labs Tabular Language Predictor is NVIDIA's pretrained tabular-language foundation model empowering [Nemotron 3 Nano](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-4B-BF16) with [Kumo Tabular](https://huggingface.co/nvidia/Kumo-Tabular) in-context learning for classification.
The paper is available on [arXiv](https://arxiv.org/abs/2612.11190).

## Getting Started

Install [`structured-data-models`](https://github.com/NVIDIA/structured-data-models) for inference:

```bash
pip install structured-data-models
```

To make predictions with TLP, it is important to provide descriptions alongside examples using the `description` and `column_descriptions` keyword-arguments to the model. Describe the table and every column, and use a few labeled examples as context to predict class probabilities for new data:

```python
import torch
from sklearn.datasets import load_iris

import sdm

iris = load_iris(as_frame=True)
df = iris.frame.sample(frac=1, random_state=0)
df["target"] = iris.target_names[df["target"]]
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

table = sdm.TableTensor.from_pandas(
    df=df,
    stypes=sdm.infer_stypes(df, overrides={"target": "categorical"}),
    device=device,
)
model = sdm.models.kumo.KumoLabsTLP(device=device)

probs = model(
    x_context=table[:15].drop_columns("target"),
    y_context=table[:15, "target"],
    x_query=table[15:47].drop_columns("target"),
    description="Flower measurements of iris plants",
    column_descriptions={
        "sepal length (cm)": "Length of the sepal in centimeters",
        "sepal width (cm)": "Width of the sepal in centimeters",
        "petal length (cm)": "Length of the petal in centimeters",
        "petal width (cm)": "Width of the petal in centimeters",
        "target": "Iris species",
    },
)

print(probs)
```

To learn more, visit [structured-data-models](https://github.com/NVIDIA/structured-data-models).

## Results

Kumo-Labs TLP was evaluated against its component TFM (Kumo Tabular) and LLM (Nemotron 3 Nano) on 31 datasets compiled from those tables from the popular tabular benchmarks TabArena, BeyondArena & STRABLE, which are designed for classification on up to 8 classes, and support up to 8192 context rows.
For each of these tables, text descriptions were written agentically to minimize prediction error on a held-out validation split.

![image](./figure.png)

We observe that at low context row sizes Kumo-Labs TLP outperforms both the TFM and LLM on binary classification AUROC (higher is better). We note that the TFM required 64-256 context rows to match TLP’s performance on just 2 rows.
In general, at low context sizes, TLP improves on AUROC vs. the TFM by up to 22%, and on the LLM by 12%.

At higher context sizes, the LLM runs out of context and degrades in performance far below the TFM.
Kumo-Labs TLP stays ahead or within error of its component TFM, with the gap narrowing as the row count increases.
On multiclass classification datasets, we measure negative log-likelihood (lower is better) and see a similar pattern, except that the LLM performance is below the TFM at every context size.

In (c), we compare runtimes of Kumo-Labs TLP vs. its components (lower is better).
The TFM runtime is a strict lower bound, since it is a subsection of the Kumo-Labs TLP architecture.
At low numbers of rows, the LLM forward-pass dominates inference runtime cost, but since Kumo-Labs TLP’s prompt length does not increase with row count,
it stays roughly constant. At the largest context size where the LLM still runs, Kumo-Labs TLP demonstrates 15x faster inference.


## License and Third-Party Notice

Governing Terms: Use of this model is governed by the OpenMDW License Agreement, version 1.1 (see [LICENSE](LICENSE)), except for the Nemotron-derived components described below.

The language model (`lm/`) and tokenizer (`tokenizer/`) are fine-tuned from [NVIDIA Nemotron 3 Nano 4B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-4B-BF16), which is governed by its own license, the [NVIDIA Nemotron Open Model License](https://www.nvidia.com/en-us/agreements/enterprise-software/nvidia-nemotron-open-model-license/). The encoder, projector, and prompt weights (`tabular.safetensors`) are fine-tuned from [Kumo Tabular](https://huggingface.co/nvidia/Kumo-Tabular) and are released under OpenMDW 1.1.