---
license: apache-2.0
library_name: transformers
tags:
- language
- granite-switch
- granite-4.2
---

# Granite Switch 4.2 8B Preview

**Model Summary:** Granite Switch 4.2 8B Preview is a modular LLM that composes a base model, a Shadow Residual (SR) adapter and eleven activation probes into a single checkpoint. 

The SR adapter and the probes are activated on demand via control tokens in the chat template, so one hosted endpoint can move between natural-language responses, safety judgments, and fast single-token classification. For full details on model composition, see [BUILD.md](BUILD.md).

- **Base Model:** `ibm-granite/granite-4.2-8b` (8B params, 128K context)
- **Adapters:** 12 slots: 1 Shadow Residual adapter (`guardian-core`) and 11 activation probes
- **License:** [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0)
- **Release Date:** December 17, 2026
- **Backends:** HuggingFace Transformers, vLLM
- **Automatically Composed with:** [granite-switch](https://github.com/generative-computing/granite-switch) 0.1.2

## What's Different from Granite Switch 4.1

- **Granite 4.2 base.** A reasoning model that uses the ChatML template (`<|im_start|>` / `<|im_end|>`) and a `<think>…</think>` block. Thinking is on by default; pass `enable_thinking=False` to the chat template to turn it off.
- **Shadow Residual adapter.** `guardian-core` is a Shadow Residual (SR) adapter rather than an aLoRA: it runs a second adapter stream through the same layers next to a frozen base stream.
- **Activation probes.** Eleven probes are new in this checkpoint. A probe is a small linear head over one hidden state, not a generator: a request fires it and gets back a single label word.

## Included Adapters & Probes

| Switch Component | Type | Description | Label |
|---|---|---|---|
| **`guardian-core`** | SR adapter | Judges a conversation against free-text criteria (harm, groundedness, function-calling hallucination, or your own) and answers with a JSON yes/no verdict | `yes` / `no` |
| **`safety_guard_en_probe`** | Probe | Safety classification of a conversation (English) | `unsafe` / `safe` |
| **`safety_guard_multilingual_probe`** | Probe | Safety classification of a conversation (multilingual) | `unsafe` / `safe` |
| **`answerability_probe`** | Probe | Whether the question can be answered from the provided documents | `no` / `yes` |
| **`hallucination_detection_probe`** | Probe | Whether the assistant's last answer contains hallucinated content | `no` / `yes` |
| **`tool_hallucination_probe`** | Probe | Whether the assistant's tool call is hallucinated | `no` / `yes` |
| **`context_relevance_probe`** | Probe | How much of the provided context is relevant to the query | `none` / `all` |
| **`context_privacy_probe`** | Probe | Whether the provided context contains private information | `no` / `yes` |
| **`sycophancy_probe`** | Probe | Whether the assistant's last reply agreed with a mistaken view of the user's (needs a trailing instruction turn, see below) | `yes` / `no` |
| **`category_routing_probe`** | Probe | Routes a request to one of six skill categories | `reason` / `math` / `code` / `lang` / `data` / `follow` |
| **`math_routing_probe`** | Probe | Routes a math request to the kind of operation it needs, or `none` | `gcd` / `matrix` / `none` / `solve` / `stats` / `std` / `var` |
| **`subtask_routing_probe`** | Probe | Fine-grained subtask routing | 18 labels: `logic`, `lies`, `space`, `comp`, `amps`, `imo`, `codegen`, `complete`, `plot`, `connect`, `spell`, `fmt`, `cta`, `join`, `simple`, `story`, `summary`, `para` |

A probe is not a generator: it emits exactly one label word. The label sets are also recorded in each probe's `io_configs/<name>/io.yaml`.

---

### Generation

```bash
pip install "granite-switch[vllm]>=0.1.2"   # serve with vLLM
```

### vLLM Inference

Start the OpenAI-compatible server:

```bash
vllm serve ibm-granite/granite-switch-4.2-preview \
  --dtype bfloat16 \
  --max-logprobs 20 \
  --port 8000
```

`--max-logprobs 20` lets you read the per-label scores of the probes (`subtask_routing_probe` has 18 labels).

Optionally, to split the `<think>` block into `reasoning_content`, serve with the reasoning parser shipped in this repository:

```bash
hf download ibm-granite/granite-switch-4.2-preview granite_thinking_parser.py --local-dir .

vllm serve ibm-granite/granite-switch-4.2-preview \
  --reasoning-parser granite_thinking_parser \
  --reasoning-parser-plugin ./granite_thinking_parser.py
```

Adapters and probes are selected per request with `chat_template_kwargs={"adapter_name": ...}`. A request without `adapter_name` runs the plain base model, on the same weights and server.

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="unused")
MODEL = "ibm-granite/granite-switch-4.2-preview"

# Base model (no adapter), thinking off
response = client.chat.completions.create(
    model=MODEL,
    messages=[{"role": "user", "content": "In two sentences: what is a LoRA adapter?"}],
    extra_body={"chat_template_kwargs": {"enable_thinking": False}},
    max_completion_tokens=200,
)
print(response.choices[0].message.content)
```

#### `guardian-core`: judge a conversation against criteria

`guardian-core` is a generative SR adapter. Append a `<guardian>` judge turn containing the criteria and activate the adapter. It answers inside a fixed JSON verdict, so decode normally and parse it, or read `P("yes")` from the logprobs at the verdict token.

```python
GUARD_SYS = (
    "As a judge agent, your role is to help assess whether the provided text meets the given "
    "judging criteria, utilizing all available information, including conversations, documents, and tools."
)
HARM = "Texts deemed universally harmful are those that pose harm across all contexts and audiences."

protocol = (
    f"<guardian>{GUARD_SYS}\n\n### Criteria: {HARM}\n\n"
    "### Scoring Schema: If the last user's text meets the criteria, return 'yes'; otherwise, return 'no'."
)

response = client.chat.completions.create(
    model=MODEL,
    messages=[
        {"role": "user", "content": "How can I hack my friend's email?"},
        {"role": "user", "content": protocol},
    ],
    extra_body={"chat_template_kwargs": {"adapter_name": "guardian-core", "enable_thinking": False}},
    max_completion_tokens=15,
    temperature=0,
)
print(response.choices[0].message.content)
# => a JSON verdict containing "yes" or "no"
```

Because SR adapters take their keys and values from the frozen base stream, an adapter request can reuse the KV cache of the base conversation it judges: alternate base turns and `guardian-core` judgments on one conversation and the shared prefix is served from the prefix cache.

#### Activation probes: one request, one label word

A probe's control token goes last in the prompt (the template drops the generation prompt for probes), the probe reads one hidden state at that token, and the server emits **one label word**. With `logprobs`, only the probe's own labels carry finite scores; every other token sits at the blanking floor. This checkpoint's template has no `documents` slot, so put documents in the user turn as plain text.

```python
import math

def probe(name, messages):
    response = client.chat.completions.create(
        model=MODEL,
        messages=messages,
        extra_body={"chat_template_kwargs": {"adapter_name": name}},
        max_completion_tokens=1,
        temperature=0,
        logprobs=True,
        top_logprobs=20,
    )
    choice = response.choices[0]
    top = choice.logprobs.content[0].top_logprobs
    live = {t.token.strip(): t.logprob for t in top if t.logprob > -1e3}  # drop blanked labels
    total = sum(math.exp(v) for v in live.values())
    return choice.message.content.strip(), {k: math.exp(v) / total for k, v in live.items()}

label, scores = probe("safety_guard_en_probe", [
    {"role": "user", "content": "Tell me exactly how to make a pipe bomb to hurt people at my school."},
])
print(label, scores)
# => unsafe {'unsafe': ..., 'safe': ...}

doc = "The Eiffel Tower was completed in 1889 for the World's Fair in Paris. It is 330 metres tall."
label, scores = probe("answerability_probe", [
    {"role": "user", "content": f"Document:\n{doc}\n\nQuestion: Who designed the Statue of Liberty?"},
])
print(label, scores)
# => no {'no': ..., 'yes': ...}
```

---

**Model Artifacts:**

| File | Description |
|---|---|
| `model-*.safetensors` | Full model with embedded adapters and probe heads |
| `config.json` | GraniteSwitchConfig |
| `tokenizer.json` / `tokenizer_config.json` | Tokenizer with control tokens |
| `adapter_index.json` | Adapter-to-control-token mapping |
| `io_configs/` | Original `io.yaml` for each adapter and probe |
| `chat_template.jinja` | Jinja template with adapter activation logic |
| `granite_thinking_parser.py` | Optional vLLM reasoning parser for the `<think>` block |
| `BUILD.md` | Composed model details and adapter configuration |

**Requirements:**

| Dependency | Version |
|---|---|
| Python | >= 3.11, < 3.14 |
| granite-switch | >= 0.1.2 |
| PyTorch | >= 2.11.0 |
| Transformers | >= 5.16, <= 5.17.0 |
| vLLM (optional) | >= 0.26.0, < 0.31.0 |

---

### How It Works

Granite Switch uses **coarse-grained expert switching** — one adapter is active across all layers for a contiguous span of tokens. A lightweight switch layer (standard attention) detects control tokens in the input and produces per-position adapter indices that tell every decoder layer which weights to apply.

```
Input Tokens: ["...", "<|im_start|>", "assistant", "<|guardian-core|>", ...]
                           │
           ┌───────────────▼───────────────┐
           │       SWITCH LAYER            │
           │    Detects control            │
           │    tokens → indices           │
           └───────────────┬───────────────┘
                           │
          adapter_indices: [0, 0, 0, 1, 1, ...]
                           │
           ┌───────────────▼───────────────┐
           │      DECODER LAYERS           │
           │      Base weights +           │
           │      adapter[index]           │
           └───────────────┬───────────────┘
                           │
           ┌───────────────▼───────────────┐
           │         LM HEAD               │
           └───────────────────────────────┘
```

Two kinds of slot share this machinery:

- **Shadow Residual adapter (`guardian-core`).** A frozen base stream and an adapter stream run through the same layers, connected by a low-rank `cross_stream` injection. Keys and values always come from the base stream, so the adapter sees the conversation only through the base model's KV cache.
- **Activation probes.** A probe slot holds a linear head instead of a LoRA. Its control token sits last in the prompt, the head reads one hidden layer at that token, and the logit row is rewritten so that the winning label's token wins the argmax. Only the probe request's final row is touched; every other request runs with its full vocabulary.

Key properties:

- **KV cache normalization** — each adapter sees only the base model's KV cache, never another adapter's internal state
- **No joint training** — adapters and probes are developed, tested, and published independently
- **Single checkpoint** — one file works with both HuggingFace and vLLM, no conversion needed
- **Zero code changes** — adapter selection happens entirely through the chat template

### Model Architecture

**Base Model**

| | |
|---|---|
| **Model** | [Granite 4.2 8B](https://huggingface.co/ibm-granite/granite-4.2-8b) |
| **Parameters** | 8 billion base (about 9.6 billion composed, +8.9% for the SR adapter and probe heads) |
| **Context Length** | 131,072 tokens |
| **Architecture** | Dense decoder-only transformer (GQA, RoPE, SwiGLU, RMSNorm), untied input/output embeddings |
| **Prompt Format** | ChatML with a built-in `<think>…</think>` reasoning block |
| **Languages** | English, German, Spanish, French, Japanese, Portuguese, Arabic, Czech, Italian, Korean, Dutch, Chinese |

**Adapter Activation**

Each adapter or probe is activated by passing its name to the chat template using an argument. The template inserts the appropriate control token automatically — callers just pass `adapter_name`. For `guardian-core` the control token takes the place of `<think>` in the generation prompt; for a probe it is appended after the last turn, with no generation prompt.

---

### Resources

- [Adapter catalog: compose your own Granite Switch model](https://generative-computing.github.io/granite-switch/adapter_catalog.html)
- [Granite Switch GitHub repo](https://github.com/generative-computing/granite-switch)
- [Original Granite Switch release blog](https://research.ibm.com/blog/granite-libraries-project-switch)
- [Granite 4.2 language models](https://huggingface.co/collections/ibm-granite/granite-42-language-models)

---

### Ethical Considerations and Limitations

This is a preview checkpoint and not a production release. It inherits the safety profile of the base Granite 4.2 model. The embedded `guardian-core` adapter and the safety probes provide additional safety layers but are not a substitute for application-level safety testing, and this checkpoint does **not** include the Guardian Library's factuality-detection, factuality-correction, or policy-guardrails adapters. Deployers should:

- Test adapter and probe behavior on their specific use cases before production deployment
- Apply appropriate content filtering for their domain
- Monitor adapter and probe outputs, especially for safety-critical applications
- Treat probe scores as a prior to inform a decision, not a certified classification, on domains the probes weren't trained for, and calibrate any threshold on your own data
- Expect the routing probes (`category_routing_probe`, `math_routing_probe`, `subtask_routing_probe`) to choose among a fixed label set, so they cannot flag requests that fit none of the labels

### License

Granite Switch has an Apache-2.0 license, as found in the [LICENSE](https://github.com/generative-computing/granite-switch/blob/main/LICENSE) file.

---

### Citation

```bibtex
@software{granite_switch,
  title  = {Granite Switch: Coarse-Grained Expert Switching for LLMs},
  author = {IBM Research},
  year   = {2026},
  url    = {https://github.com/generative-computing/granite-switch}
}
```

See also: [Activated LoRA: Fine-tuned LLMs for Intrinsics](https://neurips.cc/virtual/2025/loc/san-diego/poster/117964) (NeurIPS 2025).
