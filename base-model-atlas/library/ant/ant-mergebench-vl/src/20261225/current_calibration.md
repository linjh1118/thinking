# Validation Dataset

We provide two calibration datasets and a set of expert-generated responses for each of the six domains: Grounding, Chart, VQA, OCR, GUI, and Embodied.

## Dataset Construction

| Directory | Samples per domain | Total samples | Sampling strategy |
|---|---:|---:|---|
| [1k/](https://huggingface.co/inclusionAI/MergeBench-VL/tree/main/validation_dataset/1k) | 1,024 | 6,144 | Base-wrong, expert-right |
| [3k/](https://huggingface.co/inclusionAI/MergeBench-VL/tree/main/validation_dataset/3k) | 3,000 | 18,000 | Random sampling from training data |
| [qwen_expert_responses_256/](https://huggingface.co/inclusionAI/MergeBench-VL/tree/main/validation_dataset/qwen_expert_responses_256) | 256 | 1,536 | Random sampling from `1k/` with expert-generated responses |

### 1K — Base-Wrong, Expert-Right

We select 1,024 samples per domain where the Qwen3.5-9B base model answers incorrectly and the corresponding fine-tuned expert answers correctly. This subset focuses on capabilities acquired through expert fine-tuning. The source pool is named `sampling1024_base_wrong_expert_right`.

### 3K — Random Sampling

We randomly sample 3,000 examples from the training data of each expert, preserving the original questions, images, and ground-truth responses. Since these samples come from training data, use them for calibration rather than held-out evaluation.

### Qwen Expert Responses — 256

We randomly sample 256 examples from each domain's 1K subset using a fixed random seed of 42. We then generate responses using the corresponding Qwen3.5-9B expert checkpoint. The `source_row_0_based` field identifies the original row in the domain's 1K file.

The `expert_raw_response` field contains the original generated output. Responses truncated by the generation length limit are marked with `used_response=false`. This affects 19 of the 256 Chart responses.

## Images

All three subsets share a single [image.zip](https://huggingface.co/inclusionAI/MergeBench-VL/resolve/main/validation_dataset/image.zip) archive containing 31,771 unique images across all six domains. Paths in the `images` field are relative to `validation_dataset/`.

Download the archive and run the following command **from the `validation_dataset/` directory** with Python 3 and ZIP64 support.

```bash
python -m zipfile -e image.zip .
```

The archive already contains the top-level `image/` directory. Extract it directly into `validation_dataset/` to get paths such as `image/chart/000001.png`. No changes to the JSONL files are needed. For multi-image samples, load the images in the order listed in the record.
