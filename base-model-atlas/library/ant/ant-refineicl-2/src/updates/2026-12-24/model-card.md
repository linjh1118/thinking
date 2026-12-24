---
library_name: refineicl
license: other
license_name: mitnc-1.0
license_link: LICENSE
language:
- en
tags:
- tabular-classification
- tabular-regression
- tabular-foundation-model
- in-context-learning
- pytorch
- safetensors
---

# RefineICL-2 · Thinking in Two Spaces

RefineICL-2 is a **general-purpose tabular foundation model for classification and regression**. Give it a table of labeled examples and it predicts class probabilities or continuous values for new rows. The **Thinking System** adapts features and combines predictions using training data. The **native Model** uses the same frozen checkpoint with `thinking=False`. Thinking is enabled by default.

[**Run TabArena**](benchmarks/tabarena/README.md) · [**Run BeyondArena**](benchmarks/beyondarena/README.md) · [**Results CSV**](benchmarks/results.csv) · [Python quick start](#quick-start) · [Technical report](refineicl-2-technical-report.pdf)

## Benchmark evaluation

For upstream integration, [install the unified package and register the four Thinking entries](integrations/tabarena/README.md). For the reported scores, use the pinned launchers below.

Both benchmarks take tables directly. The examples below run Thinking classification. Choose a code from the table for a different task or mode and use a separate work directory for each entry.

| Guide | Thinking classification / regression | Native classification / regression | Lite splits (C / R) | Leaderboard splits (C / R) |
|---|---|---|---:|---:|
| [TabArena](benchmarks/tabarena/README.md) | `tcs` / `trs` | `tcm` / `trm` | 38 / 13 | full 594 / 222 |
| [BeyondArena](benchmarks/beyondarena/README.md) | `bcs` / `brs` | `bcm` / `brm` | 98 / 44 | core2k 1446 / 554 |

Run from the repository root with both checkpoints, Linux, Python 3.12, uv, a CUDA 12.8 compatible driver and official data access. Check the linked guide for resources, especially temporary storage for BeyondArena regression. Adjust GPU and CPU IDs to your allocation.

### TabArena

```bash
export CUDA_VISIBLE_DEVICES=0 CPUSET=0,1
ta=$(mktemp -d)
bash benchmarks/tabarena/evaluate.sh tcs lite "$ta"
```

Open **`$ta/comparison/tcs_lite/upstream.csv`** for Lite Elo and rank. [Continue to full](benchmarks/tabarena/README.md#run-the-full-grid) with `bash benchmarks/tabarena/evaluate.sh tcs full "$ta"`.

### BeyondArena

```bash
export CUDA_VISIBLE_DEVICES=0 CPUSET=0,1
ba=$(mktemp -d)
bash benchmarks/beyondarena/evaluate.sh bcs core2k "$ba"
```

Open **`$ba/comparison/bcs/upstream.csv`** for core2k Elo and rank. For a shorter first pass, [start with Lite](benchmarks/beyondarena/README.md#run-lite) and reuse those splits for core2k. The [parallel instructions](benchmarks/beyondarena/README.md#parallel-evaluation) cover distributing large runs across GPUs.

## Results

We evaluated Native and Thinking separately on the same reference pool using [TabArena b43f499](https://github.com/autogluon/tabarena/tree/b43f4990856110825842ad238f8f0274f456ef21). Each local leaderboard includes one RefineICL-2 entry.

[All 16 results (CSV)](benchmarks/results.csv) · [Protocols and budgets](benchmarks/README.md#compare-results) · [Evaluation notes](#evaluation-notes)

| Benchmark | Task | Splits | Native Elo | Native rank | Thinking Elo | Thinking rank |
|---|---|---:|---:|---:|---:|---:|
| TabArena full | Classification | 594 | 1942.1 | 6/128 | **1999.5** | 2/128 |
| TabArena full | Regression | 222 | 2329.6 | 7/125 | **2449.4** | 3/125 |
| BeyondArena core2k | Classification | 1446 | 1420.3 | 5/55 | **1471.6** | 4/55 |
| BeyondArena core2k | Regression | 554 | 1440.5 | 6/54 | **1556.7** | 4/54 |
| TabArena Lite | Classification | 38 | 2021.6 | 3/128 | **2058.6** | 2/128 |
| TabArena Lite | Regression | 13 | 2446.1 | 9/125 | **2584.5** | 7/125 |
| BeyondArena Lite | Classification | 98 | 1439.6 | 5/55 | **1530.0** | 4/55 |
| BeyondArena Lite | Regression | 44 | 1468.7 | 6/54 | **1543.4** | 5/54 |

**BeyondArena Lite** uses the first split of each dataset from the core2k runs. [Recompute Lite Elo](benchmarks/beyondarena/README.md#score-lite-locally) with the bundled references.

The Thinking release candidate ranks second on the same 594 TabArena classification splits in both comparisons. It scores 2012.69 Elo against the report's 122 references and 1999.5 against the 127 references in revision `b43f499`.

## Quick start

For standalone inference, use Python 3.12. The benchmark launcher manages its own environment. Start at the root of a local copy of this repository with the actual safetensors files present. The editable install keeps the package next to its weights.

```bash
python3.12 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt -e .
```

| Mode | Classification | Regression |
|---|---|---|
| Native Model · `thinking=False` | [Classification with accuracy and log loss](examples/native_classification.py) | [Regression with RMSE and MAE](examples/native_regression.py) |
| Thinking System · default | [Classification](examples/classification.py) | [Regression](examples/regression.py) |

Use a pandas DataFrame or a two-dimensional numeric array. Keep the same columns in the same order for training and prediction. Encode text and timestamps first. The model treats unseen categories as missing values.

### Native Model

For a first prediction with the frozen backbone, choose the estimator for your target. Both use eight internal estimators with the supplied checkpoint. The examples below assume an independent train/test split.

```python
from refineicl import RefineICLClassifier

model = RefineICLClassifier(thinking=False)
model.fit(X_train, y_train)
probabilities = model.predict_proba(X_test)
labels = model.classes_[probabilities.argmax(axis=1)]
```

```python
from refineicl import RefineICLRegressor

model = RefineICLRegressor(thinking=False)
model.fit(X_train, y_train)
predictions = model.predict(X_test)
```

With `thinking=False`, both estimators keep the fitted context across serialization by default. Reloading uses the same checkpoint from `model_dir`. Set `cache_context=False` before fitting to reduce the storage required for a fitted model. This option recomputes the support during prediction. Keep fitted models private because they contain training data.

Run these two examples for a local evaluation on generated data. Each uses the actual weights and scores a held-out test set. Only the metric functions receive test labels.

```bash
python examples/native_classification.py
python examples/native_regression.py
```

For TabArena or BeyondArena, use [the native Model benchmark guide](benchmarks/README.md#reproduce-the-native-model). TabArena uses eight validation folds followed by one full-data refit. BeyondArena uses its task-dependent validation protocol.

### Thinking System

Run `fit` with gradients enabled. For classification, supply the training data and a one-dimensional vector of labels. The probability columns follow `model.classes_`.

```python
from refineicl import RefineICLClassifier

model = RefineICLClassifier(thinking=True)
model.fit(X_train, y_train)
probabilities = model.predict_proba(X_test)
labels = model.classes_[probabilities.argmax(axis=1)]
```

For regression, pass a numeric target. The dual search runs during `predict`. Send the query rows together to avoid repeating that work.

```python
from refineicl import RefineICLRegressor

model = RefineICLRegressor()
model.fit(X_train, y_train)
predictions = model.predict(X_test)
```

Run `python examples/classification.py` or `python examples/regression.py` with the supplied weights and generated data. Both modes use CUDA when available and CPU otherwise. Use one visible GPU per process. Fit on labeled training rows and pass only features to prediction. Fitted estimators retain support data.

### Load just one checkpoint

Use `from_pretrained` with a local directory or a Hugging Face model ID. It loads the selected task’s configuration and weights. The Python code comes from the installed package.

```python
# Local repository root. No network access.
from refineicl import RefineICLRegressor

model = RefineICLRegressor.from_pretrained(".", local_files_only=True, thinking=False)
```

To load Thinking classification from the Hub, set `REFINEICL_REVISION` to the repository commit you want to reproduce.

```python
import os
from refineicl import RefineICLClassifier

model = RefineICLClassifier.from_pretrained(
    "inclusionAI/LingSante-Pulse-RefineICL-2",
    revision=os.environ["REFINEICL_REVISION"],
)
```

A non-editable Python wheel contains code only. You can also set `model_dir` to the directory containing the appropriate `config.json` and `model.safetensors`. Loading checks the tensor file against a task-specific SHA-256 digest.

## Verify a checkout

Run these checks from the repository root after installation. Use `shasum -a 256 -c SHA256SUMS` on macOS.

```bash
sha256sum -c SHA256SUMS
python -m unittest discover -s tests -v
```

The offline tests exercise both native checkpoints, label handling, input validation and task-specific download selection. The native examples print held-out metrics. The Thinking examples print predictions. They use generated data and need no benchmark downloads.

## What Thinking does

- [**Classification**](refineicl/thinking/classification/system.py) constructs transformed feature views, learns a context adjustment on training-only splits, and fits a readout using held-out training rows. The paired configuration fixes the native feature views and calibration folds. The estimator seed controls the context search.
- [**Regression**](refineicl/thinking/regression/stable.py) evaluates two four-member searches on each of three feature views, realigns training rows and aggregates the predictions. The task-specific computation is included in prediction cost. Above 200,000 support rows the standalone regressor switches to its [large-table policy](refineicl/thinking/regression/large9.py).
- **Benchmark integrations** keep the separately tested TabArena and BeyondArena policies, preprocessing, seed handling, and resource accounting. BeyondArena has dedicated routes for structured and large tables. See the [four Model and four System entries](benchmarks/README.md).

| Checkpoint | Parameters | Format | Files |
|---|---:|---|---|
| Classification · step 1,214,000 | 163,344,602 | FP32 safetensors | [Config](weights/classification/config.json) · [Weights](weights/classification/model.safetensors) |
| Regression · Stage 3 step 3,000 | 165,359,543 | FP32 safetensors | [Config](weights/regression/config.json) · [Weights](weights/regression/model.safetensors) |

## Optional LingSante-Pulse integration

RefineICL-2 is a companion to [LingSante-Pulse](https://huggingface.co/inclusionAI/LingSante-Pulse-1.0). The models have separate weights. For downstream prediction using signal representations, see [the Pulse feature example](examples/lingsante-pulse.md).

## Evaluation notes

Each split used one 96 GiB PPU and two CPU cores. BeyondArena classification reserved up to 95.5 GiB of device memory. BeyondArena allows four hours per split for Native fitting and eight hours for Thinking fitting and prediction combined.

On the technical report’s TabArena classification leaderboard, Thinking ranked second after changing the seed (2007.24 Elo), the column order (2006.64), or both (2002.55).

## License

The [TabArena registration layer](integrations/tabarena/) uses the [MIT License](integrations/tabarena/LICENSE). The original RefineICL-2 runtime, classification and regression checkpoints, technical report, documentation and our evaluation results use the [MIT + NO CLAUDE license (MITNC-1.0)](LICENSE). This source-available license permits inference, evaluation and publication of results subject to its terms. See [Third-party notices](THIRD_PARTY_NOTICES.md) for upstream code and benchmark reference data.
