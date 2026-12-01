---
language:
- en
- de
- es
- fr
- ja
- pt
- ar
- cs
- it
- ko
- nl
- zh
license: apache-2.0
pipeline_tag: image-text-to-text
library_name: transformers
base_model:
- ibm-granite/granite-4.1-3b
- google/siglip2-so400m-patch16-384
base_model_relation: finetune
tags:
- granite
- granite-vision
- documents
- chart
- table
- extraction
- chart-understanding
- kvp
- docling
datasets:
- ibm-granite/ChartNet
---

# Granite-Vision-5.0-4B

**Model Summary:**
Granite Vision 5.0 4B is a compact vision-language model (VLM) for visual document understanding. It extracts data from charts,
converts complex tables into structured formats, captures fields from forms and invoices, and describes images, figures and diagrams.
It is designed to complement document converters such as [Docling](https://github.com/docling-project/docling): the converter parses the page,
and Granite Vision enriches the result by extracting and summarizing the complex visual elements inside it.

Granite Vision 5.0 is released together with two related models: [Granite Docling v2](https://huggingface.co/ibm-granite/granite-docling-v2-2b) ([2B](https://huggingface.co/ibm-granite/granite-docling-v2-2b), [500M](https://huggingface.co/ibm-granite/granite-docling-v2-500m)), which converts full document pages (text, layout, reading order, formulas and tables), and [Granite Embedding Vision](https://huggingface.co/ibm-granite/granite-embedding-748m-vision-r2), which makes documents searchable across text and images. Granite Docling v2 converts the document, Granite Vision extracts the data in its charts, tables and forms, and Granite Embedding Vision finds the right content.

What it does:

- **Charts:** extracts the underlying data as CSV, writes a summary, or generates Python code that recreates the chart. For multi-panel figures, it extracts each panel's data and summarizes the whole figure. Chart extraction supports 12 languages.
- **Complex tables:** converts cropped tables, including merged cells and complex layouts, to HTML or OTSL.
- **Forms and key-value pairs:** extracts the fields defined by a JSON schema from invoices, receipts, forms and other documents.
- **Images and figures:** describes and summarizes pictures, diagrams and photos, and can answer simple questions about document images.

The model can also extract UI elements (bounding box, class and text) from screenshots of web and desktop applications.

**What's new in 5.0:**

- **Higher accuracy** on chart and KVP extraction, and on par or slightly better on cropped tables, from reworked training data and a new **GRPO post-training stage** with task-specific rewards.
- **Multi-panel charts (new):** extracts data and summaries from figures with several charts.
- **Multilingual charts and tables (new):** charts in 12 languages, and tables in Chinese and Japanese.

The model uses the same architecture as [Granite Vision 4.1 4B](https://huggingface.co/ibm-granite/granite-vision-4.1-4b) and supports all of its tasks with the same prompts, so existing workflows carry over with almost no changes. The one exception is JSON table output (`<tables_json>`), which 5.0 drops in favor of the more compact HTML (`<tables_html>`) and OTSL (`<tables_otsl>`) formats.

Chart and table tasks are activated by a short task tag (`<chart2csv>`, `<chart2summary>`, `<chart2code>`, `<tables_html>`, `<tables_otsl>`) that the chat template expands into the full prompt; the other tasks use plain prompts (see the [usage examples](#usage-with-transformers)).

The language model is initialized from [Granite-4.1-3B](https://huggingface.co/ibm-granite/granite-4.1-3b) and the vision encoder from SigLIP2. The model has a 3.4B LLM and 0.6B of vision encoder and projectors. See
[Model Architecture](#model-architecture) for details.

- **Developer:** IBM Research
- **GitHub Repository:** https://github.com/ibm-granite
- **Demos:** [Granite Vision Document Intelligence](https://huggingface.co/spaces/ibm-granite/granite-vision-document-intelligence), [Granite Vision Document Chat](https://huggingface.co/spaces/ibm-research/Granite-Vision-Document-Chat)
- **Release Date:** November 30, 2026
- **License:** [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0)

## Model Performance

We compare Granite Vision 5.0 against open models from 4B to 24B parameters (including Granite Vision 4.1) and frontier models. Every model runs with the same evaluation code and prompts.

<p align="center"><img src="figures/results/bench_average.png" width="100%"></p>

The average covers 11 benchmarks: PubTables-v2 (cropped and full page), TableVQA-Extract (cropped), Chart2CSV, Chart2Summary and Chart2Code on ChartNet, Chart2CSV on Chinese and Japanese ChartNet, MultiChart2CSV and MultiChart2Summary on multi-panel figures, and VAREX. Tables and the CSV tasks are scored with TEDS, the summary and code tasks with an LLM judge, and VAREX with exact match.

Per-benchmark results for every model are in the collapsed sections below (click to expand), and in an interactive chart in the [blog post](https://huggingface.co/spaces/ibm-granite/granite-vision-5.0-4b).

### Chart Extraction

Evaluated on the human-verified test set of [ChartNet](https://huggingface.co/datasets/ibm-granite/ChartNet). Chart2CSV is scored with [TEDS](https://arxiv.org/abs/1911.10683) between the predicted and reference data tables. Chart2Summary and Chart2Code are scored by an LLM judge (GPT-4o), which sees the chart image, the reference and the prediction, and scores the prediction from 0 to 100: for Chart2Summary, coverage of the key elements, faithfulness to the visual, correctness and numeric accuracy; for Chart2Code, data correctness, chart type and structure, visual styling and code quality.

<details>
<summary><b>Per-benchmark results: Chart2CSV, Chart2Summary, Chart2Code</b></summary>

<p align="center"><img src="figures/results/bench_c2csv.png" width="85%"></p>
<p align="center"><img src="figures/results/bench_c2summary_judge.png" width="85%"></p>
<p align="center"><img src="figures/results/bench_c2code_judge.png" width="85%"></p>

</details>

#### Multilingual Charts

Chart2CSV (TEDS) on 500 Chinese and 500 Japanese charts from [ChartNet](https://huggingface.co/datasets/ibm-granite/ChartNet). The model also supports charts in the other 10 languages, which are not benchmarked here.

<details>
<summary><b>Per-benchmark results: Chinese and Japanese Chart2CSV</b></summary>

<p align="center"><img src="figures/results/bench_c2csv_zh.png" width="85%"></p>
<p align="center"><img src="figures/results/bench_c2csv_ja.png" width="85%"></p>

</details>

#### Multi-Panel Charts

MultiChart2CSV and MultiChart2Summary on 100 multi-panel figures from the ChartNet multi-chart test set. MultiChart2CSV asks for one CSV table per panel (see the [example](#multi-panel-chart-extraction)) and is scored with TEDS; MultiChart2Summary is scored by the same LLM judge as Chart2Summary.

<details>
<summary><b>Per-benchmark results: MultiChart2CSV, MultiChart2Summary</b></summary>

<p align="center"><img src="figures/results/bench_multichart2csv.png" width="85%"></p>
<p align="center"><img src="figures/results/bench_multichart2summary_judge.png" width="85%"></p>

</details>

### Table Extraction

Granite Vision is most useful on tables that a standard document parser struggles with, such as tables with complex layouts or merged cells. Cropped tables, for example tables detected by a document converter, can be sent to Granite Vision with `<tables_html>` or `<tables_otsl>`. Tables are scored with [TEDS](https://arxiv.org/abs/1911.10683) on cropped tables from PubTables-v2 and TableVQA-Extract. The PubTables-v2 full-page and multi-page results show robustness when a table comes with surrounding page content; for full-page conversion, use [Granite Docling v2](https://huggingface.co/ibm-granite/granite-docling-v2-2b).

<details>
<summary><b>Per-benchmark results: PubTables-v2 (cropped, full page, full document), TableVQA-Extract</b></summary>

<p align="center"><img src="figures/results/bench_pubtables_cropped.png" width="85%"></p>
<p align="center"><img src="figures/results/bench_tablevqa.png" width="85%"></p>
<p align="center"><img src="figures/results/bench_pubtables_fullpage.png" width="85%"></p>
<p align="center"><img src="figures/results/bench_pubtables_fulldocs.png" width="85%"></p>

</details>

Frontier models were evaluated on a 500-sample subset of PubTables-v2 (cropped and full page; the first 500 of 7,680 samples) and are marked with `*`. All other models use the full test set.

### KVP Extraction

KVP extraction is scored on [VAREX](https://udibarzi.github.io/varex-bench/): normalized exact match per extracted field, averaged over all fields.

<details>
<summary><b>Per-benchmark results: VAREX</b></summary>

<p align="center"><img src="figures/results/bench_varex.png" width="85%"></p>

</details>

## Setup

Tested with python=3.11

```shell
pip install torch==2.10.0 --index-url https://download.pytorch.org/whl/cu128
pip install "transformers>=5.8.1" accelerate tokenizers pillow pandas lxml
```

Requires `transformers>=5.8.1`. `pandas` and `lxml` are only used by the `display_table` helper in the examples below.

## Usage with Transformers

```python
import re
from io import StringIO

import pandas as pd
import torch
from transformers import AutoProcessor, AutoModelForImageTextToText
from PIL import Image
from huggingface_hub import hf_hub_download

model_id = "ibm-granite/granite-vision-5.0-4b"
device = "cuda" if torch.cuda.is_available() else "cpu"

processor = AutoProcessor.from_pretrained(model_id)
processor.tokenizer.padding_side = "left"  # required for correct batched generation
model = AutoModelForImageTextToText.from_pretrained(
    model_id,
    dtype=torch.bfloat16,
    device_map=device
).eval()


def run_inference(model, processor, images, prompts):
    """Run batched inference on image+prompt pairs (one image per prompt)."""
    conversations = [
        [{"role": "user", "content": [
            {"type": "image"},
            {"type": "text", "text": prompt},
        ]}]
        for prompt in prompts
    ]
    texts = [
        processor.apply_chat_template(conv, tokenize=False, add_generation_prompt=True)
        for conv in conversations
    ]
    inputs = processor(
        text=texts, images=images, return_tensors="pt", padding=True, do_pad=True
    ).to(model.device)
    outputs = model.generate(
        **inputs,
        max_new_tokens=4096,
        use_cache=True
    )
    results = []
    for i in range(len(prompts)):
        gen = outputs[i, inputs["input_ids"].shape[1]:]
        results.append(processor.decode(gen, skip_special_tokens=True))
    return results


def display_table(text):
    """Pretty-print CSV (possibly wrapped in ```csv```) or HTML table content via pandas."""
    m = re.search(r"```csv\s*\n(.*?)```", text, re.DOTALL)
    if m:
        df = pd.read_csv(StringIO(m.group(1)))
        print(df.to_string(index=False))
    elif "<table" in text.lower():
        df = pd.read_html(StringIO(text))[0]
        print(df.to_string(index=False))
    else:
        print(text)
```

### Chart and Table Tasks

You can pass tags and the chat template handles the rest:

```python
chart_path = hf_hub_download(repo_id=model_id, filename="examples/chart.jpg")
table_path = hf_hub_download(repo_id=model_id, filename="examples/table.png")
chart_img = Image.open(chart_path).convert("RGB")
table_img = Image.open(table_path).convert("RGB")

# Batched chart tasks
chart_prompts = ["<chart2csv>", "<chart2summary>", "<chart2code>"]
chart_results = run_inference(model, processor, [chart_img] * len(chart_prompts), chart_prompts)
for prompt, result in zip(chart_prompts, chart_results):
    print(f"{prompt}:")
    display_table(result)
    print()

# Batched table tasks
table_prompts = ["<tables_html>", "<tables_otsl>"]
table_results = run_inference(model, processor, [table_img] * len(table_prompts), table_prompts)
for prompt, result in zip(table_prompts, table_results):
    print(f"{prompt}:")
    display_table(result)
    print()
```

### Multi-Panel Chart Extraction

For figures with several charts, ask for one CSV table per panel, or for a summary of the whole figure. The CSV prompt below asks for a `# Panel N: <title>` line before each panel's table, which makes the output easy to split.

```python
figure_path = hf_hub_download(repo_id=model_id, filename="examples/multi_panel.png")
figure_img = Image.open(figure_path).convert("RGB")
prompts = [
    'Convert each chart in the image into CSV. Output one ```csv block, and start each chart\'s table with a line "# Panel N: <title>".',
    "Summarize this multi-panel figure.",
]
for prompt, result in zip(prompts, run_inference(model, processor, [figure_img] * len(prompts), prompts)):
    print(f"{prompt}\n{result}\n")
```

### Key-Value Pair Extraction (KVP)

For KVP extraction use the [VAREX](https://github.com/udibarzi/varex-bench) prompt format. Provide a JSON Schema describing the fields to extract and the model will return a JSON object with the extracted values.

```python
import json

invoice_path = hf_hub_download(repo_id=model_id, filename="examples/invoice.png")
invoice_img = Image.open(invoice_path).convert("RGB")
schema = {
    "type": "object",
    "properties": {
        "invoice_date": {"type": "string", "description": "The date the invoice was issued"},
        "order_number": {"type": "string", "description": "The unique identifier for the order"},
        "seller_tax_id": {"type": "string", "description": "The tax identification number of the seller"},
    }
}

prompt = f"""Extract structured data from this document.
Return a JSON object matching this schema:

{json.dumps(schema, indent=2)}

Return null for fields you cannot find.
Return ONLY valid JSON.
Return an instance of the JSON with extracted values, not the schema itself."""

result = run_inference(model, processor, [invoice_img], [prompt])[0]
print(result)
```

### Image Description and Document Questions

For a general description of an image, or a question about a document, use a plain prompt:

```python
prompts = [
    "Describe this image.",
    "What is the total amount due on this invoice?",
]
for prompt, result in zip(prompts, run_inference(model, processor, [invoice_img] * len(prompts), prompts)):
    print(f"{prompt}\n{result}\n")
```

## Usage with vLLM

Granite Vision 5.0 is supported natively in vLLM (tested with vLLM 0.32):

```bash
pip install "vllm>=0.32"
```

### Serving

```bash
vllm serve ibm-granite/granite-vision-5.0-4b --host 0.0.0.0 --port 8000
```

### Client example

Query the running server using the OpenAI-compatible API:

```python
import base64
import mimetypes
from openai import OpenAI
from huggingface_hub import hf_hub_download

model_id = "ibm-granite/granite-vision-5.0-4b"
client = OpenAI(base_url="http://localhost:8000/v1", api_key="EMPTY")

def run_inference(client, model_id, image_path, tag):
    with open(image_path, "rb") as f:
        image_b64 = base64.b64encode(f.read()).decode("utf-8")
    mime_type = mimetypes.guess_type(image_path)[0] or "image/png"
    messages = [
        {"role": "user", "content": [
            {"type": "image_url", "image_url": {"url": f"data:{mime_type};base64,{image_b64}"}},
            {"type": "text", "text": tag},
        ]}
    ]
    response = client.chat.completions.create(
        model=model_id, messages=messages, max_tokens=4096, temperature=0,
    )
    return response.choices[0].message.content

chart_path = hf_hub_download(repo_id=model_id, filename="examples/chart.jpg")
for tag in ["<chart2csv>", "<chart2summary>"]:
    print(f"{tag}:\n{run_inference(client, model_id, chart_path, tag)}\n")
```

The same tags and prompts as in the [Transformers examples](#usage-with-transformers) work here.

## Usage with MLX VLM

[MLX VLM](https://github.com/Blaizzy/mlx-vlm) runs Granite Vision 5.0 4B natively on Apple Silicon via the [MLX](https://github.com/ml-explore/mlx) framework.

### Setup

Install from source for the latest features:

```bash
pip install git+https://github.com/Blaizzy/mlx-vlm.git
```

### CLI

```bash
mlx_vlm generate \
         --model ibm-granite/granite-vision-5.0-4b \
         --image https://huggingface.co/ibm-granite/granite-vision-5.0-4b/resolve/main/examples/chart.jpg \
         --prompt "<chart2csv>" \
         --max-tokens 4096 \
         --temperature 0
```

## Usage with Docling

[Docling](https://github.com/docling-project/docling) can use Granite Vision 5.0 inside its standard PDF conversion pipeline. Docling's layout model finds the pictures on each page, and its classifier picks out the bar, line and pie charts. Granite Vision then writes a summary of each chart (`<chart2summary>`), or extracts its data (`<chart2csv>`). In the example below, Docling sends the charts to a Granite Vision [vLLM server](#usage-with-vllm). Tables are handled by Docling's default table model.

### Setup
```shell
pip install "docling>=2.151.0"
vllm serve ibm-granite/granite-vision-5.0-4b --host 0.0.0.0 --port 8000  # see "Usage with vLLM"
```

### Example
```python
from docling.datamodel.base_models import InputFormat
from docling.datamodel.chart_extraction_options import ChartExtractionVlmEngineOptions
from docling.datamodel.pipeline_options import PdfPipelineOptions
from docling.datamodel.vlm_engine_options import ApiVlmEngineOptions, VlmEngineType
from docling.document_converter import DocumentConverter, PdfFormatOption

pipeline_options = PdfPipelineOptions(do_chart_extraction=True, enable_remote_services=True)
pipeline_options.chart_extraction_options = ChartExtractionVlmEngineOptions.from_preset(
    "granite_vision_v4",
    chart2summary=True,
    chart2csv=False,
    engine_options=ApiVlmEngineOptions(
        engine_type=VlmEngineType.API_OPENAI,
        url="http://localhost:8000/v1/chat/completions",
        params={"model": "ibm-granite/granite-vision-5.0-4b"},  # must match the served model name
        concurrency=4,
    ),
)
converter = DocumentConverter(
    format_options={InputFormat.PDF: PdfFormatOption(pipeline_options=pipeline_options)}
)

doc = converter.convert("https://arxiv.org/pdf/2603.11243").document  # local path or URL

# The chart summaries are part of the markdown export...
print(doc.export_to_markdown())

# ...or can be read per picture
for picture in doc.pictures:
    if picture.meta is not None and picture.meta.description is not None:
        print(picture.meta.description.text)
```

Notes:
- `granite_vision_v4` is the name of Docling's Granite Vision chart preset; it works with Granite Vision 5.0. `params={"model": ...}` must match the name the vLLM server serves, otherwise the conversion finishes without chart output (Docling only logs the errors).
- Use Docling 2.151.0 or newer, which sends chart crops at 288 dpi; at lower resolution chart values come out wrong. For the same reason, don't set `generate_picture_images=True` unless you also set `images_scale=4.0`.
- For chart data instead of summaries, set `chart2csv=True` (result in `picture.meta.tabular_chart`); chart-to-code is `chart2code=True` (result in `picture.meta.code`). Docling's local (transformers) chart mode and its Granite Vision table stage still load Granite Vision 4.1, so use a server as shown above.
- More examples: [chart extraction](https://github.com/docling-project/docling/blob/v2.151.0/docs/examples/chart_extraction.py), [picture description](https://docling-project.github.io/docling/_generated/examples/pictures_description/).

## Training

Granite Vision 5.0 is trained in three stages:

1. **Pretraining / alignment:** starts from the Granite-4.1-3B language model and the SigLIP2 vision encoder, and trains the vision-to-LLM projectors and injection layers.
2. **Supervised fine-tuning (SFT)** on the expanded data mix described below. The vision encoder and the LLM are adapted with LoRA, and the projectors and injection layers are fully trained.
3. **GRPO post-training** with task-specific rewards. See [GRPO Post-Training](#grpo-post-training).

### Training Data

The model was trained on a curated mixture of chart, table and document KVP extraction data, supplemented by the general-purpose [Granite Vision instruction-following dataset](https://arxiv.org/abs/2502.09927).

Compared with Granite Vision 4.1, the data was reworked as follows:

- **Better instruction following:** ambiguous prompts were rewritten to state the expected output, and output conventions such as the bounding-box format are varied across samples and specified in the prompt. This makes the model more reliable at following the output format you ask for.
- **Cleaner data:** we audited every source, fixed or removed low-quality samples and inconsistent targets, and removed duplicates across public instruction collections.
- **Image augmentations:** mild, answer-preserving augmentations (rescaling, blur, resampling, JPEG compression, noise, brightness and contrast) improve robustness to real scans and screenshots. There is no cropping, so coordinates in the targets stay valid.

Chart data comes from [ChartNet](https://huggingface.co/datasets/ibm-granite/ChartNet), our million-scale dataset built with a code-guided augmentation pipeline that produces aligned rendering code, chart images, data CSVs and summaries ([paper](https://huggingface.co/papers/2603.27064)). ChartNet now has two new subsets, both used to train this model:

- **Multi-Panel Charts:** figures with several subplots, for data extraction and summarization.
- **Multilingual Charts:** charts translated into 11 languages besides English (about 4.2M samples).

Table data also includes about 217K Chinese and Japanese samples.

### GRPO Post-Training

After SFT, we post-train the model with [GRPO](https://arxiv.org/abs/2402.03300) (Group Relative Policy Optimization).
Instead of a single generic reward, we run GRPO separately for four task families, each with a reward that matches how that task is scored:

| Task family | Reward |
|---|---|
| Charts (Chart2CSV) | [GriTS](https://arxiv.org/abs/2203.12555) between the predicted and reference data tables |
| Tables | GriTS-Con (cell content and structure) |
| JSON / KVP extraction | Field-level match accuracy against the reference JSON |
| UI screens | UI element-matching score, plus bounding-box F1 |

Each task family trains its own LoRA adapter (rank 32, on the LLM attention and MLP projections; vision encoder and projectors frozen) for 50 steps of 512 prompts, with 8 completions per prompt and a KL penalty to the SFT model; groups with no reward variance are filtered out. Each adapter takes about 12 hours on 4 GPUs. The four adapters are then merged into a single rank-128 adapter and folded into the released weights.

**Impact:** averaged over the table, chart and KVP benchmarks in [Model Performance](#model-performance), the SFT model scores 86.8, up from 77.1 for Granite Vision 4.1. The gain comes from the reworked training data and from multi-panel charts, which 4.1 did not support. GRPO then adds another 0.6 points, to 87.4.

<p align="center"><img src="figures/results/bench_average_gv5_vs_sft_vs_gv41.png" width="80%"></p>

## Model Architecture

1. **Vision encoder:** SigLIP2 (`google/siglip2-so400m-patch16-384`). Images are split into 384×384 tiles plus a downscaled global view, and each tile is encoded independently.
2. **Window Q-Former projectors:** compress visual features 4× by reducing each 4×4 patch window to 2×2 tokens via cross-attention, with queries initialized from a downsampled version of the window.
3. **Feature injection:** a variant of [DeepStack](https://arxiv.org/abs/2406.04334) that adds visual features to the LLM hidden states at **8 layers**:
   - *LayerDeepstack:* features from 4 vision encoder depths, each injected into a different LLM layer, in reverse order (the deepest, most semantic features feed the earliest LLM layers).
   - *SpatialDeepstack:* the deepest features at full resolution, split into 4 spatial groups, each injected at a separate later LLM layer for fine-grained spatial detail.
4. **Language model:** Granite-4.1-3B.

The vision encoder and LLM were adapted with LoRA during training (LLM rank 256); the released checkpoint has the adapters merged.

**Supported input:** English prompts and PNG or JPEG images. Document content may be multilingual: the model supports chart extraction in 12 languages (English, German, Spanish, French, Japanese, Portuguese, Arabic, Czech, Italian, Korean, Dutch and Chinese) and table extraction in Chinese and Japanese. [Reported evaluations](#multilingual-charts) cover Chinese and Japanese.

## Infrastructure

Granite Vision 5.0 was trained on IBM's Blue Vela supercomputing cluster, outfitted with
NVIDIA H100 GPUs. Pretraining and supervised fine-tuning ran on 32 GPUs for approximately 200 hours. The compute for GRPO post-training is listed in [GRPO Post-Training](#grpo-post-training).

## Ethical Considerations and Limitations

The use of vision-language models involves certain risks that should be considered before
deployment:

- **Task scope:** The model focuses on extracting and summarizing complex document content: charts,
  tables, key-value pairs and images. It also handles general visual question answering, but open-ended
  tasks are not its focus, and results on them may fall short of general-purpose VLMs.
- **Not a page converter:** the model is not intended for full-page document conversion (layout,
  reading order, full-page transcription). For that, use [Granite Docling v2](https://huggingface.co/ibm-granite/granite-docling-v2-2b), and use Granite Vision
  to enrich the charts, tables, forms and figures it finds.
- **Hallucination:** As with all generative models, outputs should be validated before
  use in automated pipelines, particularly for high-stakes document processing.
- **Language:** Instructions should be in English. Multilingual support covers document
  content for chart extraction (12 languages) and table extraction (Chinese and Japanese). Benchmarks cover
  Chinese and Japanese only. Summaries of non-English charts (`<chart2summary>`) may over-translate, for example writing in Chinese
  or Japanese parts that are better left in English, so for Chinese and Japanese charts we report only Chart2CSV.
  Other languages and other tasks on non-English content may give degraded results.

To enhance safety in enterprise deployments, we recommend using Granite Vision 5.0
alongside [Granite Guardian](https://huggingface.co/ibm-granite/granite-guardian-4.1-8b),
a model designed to detect and flag risks in inputs and outputs across key dimensions
outlined in the IBM AI Risk Atlas.

## Resources

- ⭐️ Learn about the latest updates with Granite: https://www.ibm.com/granite
- 🚀 Get started with tutorials, best practices, and prompt engineering advice: https://www.ibm.com/granite/docs/
- 💡 Granite learning resources: https://ibm.biz/granite-learning-resources
- 📄 Related models: [Granite Docling v2 2B](https://huggingface.co/ibm-granite/granite-docling-v2-2b), [Granite Docling v2 500M](https://huggingface.co/ibm-granite/granite-docling-v2-500m), [Granite Embedding Vision](https://huggingface.co/ibm-granite/granite-embedding-748m-vision-r2)

## Citation

```bibtex
@misc{granite-vision-5.0-4b,
  title={Granite Vision 5.0},
  author={IBM Granite Vision Team},
  year={2026},
  url={https://huggingface.co/ibm-granite/granite-vision-5.0-4b}
}

@article{kondic2026chartnet,
  title={ChartNet: A Million-Scale, High-Quality Multimodal Dataset for Robust Chart Understanding},
  author={Kondic, Jovana and Li, Pengyuan and Joshi, Dhiraj and Sanchez, Isaac and Wiesel, Ben and Abedin, Shafiq and Alfassy, Amit and Schwartz, Eli and Caraballo, Daniel and Cinar, Yagmur Gizem and Scheidegger, Florian and Ross, Steven I. and Weidele, Daniel Karl I. and Hua, Hang and Arutyunova, Ekaterina and Herzig, Roei and He, Zexue and Wang, Zihan and Yu, Xinyue and Zhao, Yunfei and Jiang, Sicong and Liu, Minghao and Lin, Qunshu and Staar, Peter and Lastras, Luis and Oliva, Aude and Feris, Rogerio},
  journal={arXiv preprint arXiv:2603.27064},
  year={2026}
}
```
