---
license: mit
library_name: transformers
pipeline_tag: image-text-to-text
language:
- en
base_model:
- Qwen/Qwen3.5-0.8B
tags:
- gui-agent
- mobile-agent
- android
- computer-use
- multimodal
- vision-language
- agent
- sico
---

![Sico](assets/brand.png)

# Sico-GUI-0.8B

[![Paper](https://img.shields.io/badge/Paper-Sico--GUI-B31B1B?logo=arxiv&logoColor=white)](https://github.com/microsoft/Sico/blob/main/docs/papers/sico-gui.pdf)
[![Hugging Face](https://img.shields.io/badge/Hugging%20Face-Sico--GUI-FFD21E?logo=huggingface&logoColor=black)](https://huggingface.co/collections/microsoft/sico-gui-6b1266389a3bc20e7a9c1de4)
[![Harness](https://img.shields.io/badge/Code-Harness-2EA44F?logo=github&logoColor=white)](https://github.com/microsoft/Sico/tree/main/evolution/model-evolver/sico-gui)
[![GitHub](https://img.shields.io/badge/GitHub-Sico-181717?logo=github&logoColor=white)](https://github.com/microsoft/Sico)
[![Microsoft](https://img.shields.io/badge/Microsoft-Research-0078D4?logo=microsoft)](https://www.microsoft.com/en-us/research/publication/agentic-evolution-from-self-improving-agents-to-co-evolving-human-ai-systems/)

**An agent's interaction experience can become training data for a model you own and keep improving.**

In the Sico project, we explore **Data–Model Co-Evolution**—a closed-loop approach in which the model's interactions shape the next round of data, and the updated data refines the model for the next round. Repeating this loop lets data and model evolve together. We validate the approach in the GUI domain ([paper](https://github.com/microsoft/Sico/blob/main/docs/papers/sico-gui.pdf)) and release the **Sico-GUI** family at four sizes: **0.8B, 2B, 4B and 9B**.

Sico-GUI-0.8B is a multimodal **GUI agent for Android**. It observes the phone through screenshots and acts on the user's behalf by emitting structured actions—tap, type, scroll, navigate, answer—to complete tasks end-to-end. It is fine-tuned from Qwen3.5-0.8B over seven rounds of data–model co-evolution.

**Model family:** **Sico-GUI-0.8B** · [Sico-GUI-2B](https://huggingface.co/microsoft/Sico-GUI-2B) · [Sico-GUI-4B](https://huggingface.co/microsoft/Sico-GUI-4B) · [Sico-GUI-9B](https://huggingface.co/microsoft/Sico-GUI-9B)

## Model Details

| | |
|:---|:---|
| **Developer** | Microsoft Sico |
| **Architecture** | Multimodal decoder-only LM (image + text → text) |
| **Parameters** | 0.8B |
| **Context length** | 262,144 tokens |
| **Inputs** | User task (text), current screenshot, summaries of previous steps |
| **Outputs** | Reasoning block and step summary, followed by one tool-call block with a JSON action (XML-tagged) |
| **Training period** | September 2026 – November 2026 |
| **Training compute** | 8 × NVIDIA H20, 1.5 days in total over 7 rounds |
| **Release date** | 4 December 2026 |
| **License** | MIT |
| **Base model** | [Qwen/Qwen3.5-0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B) |

## Data–Model Co-Evolution

<p align="center">
  <img src="assets/data_model_coevolution.png" alt="Sico Data–Model Co-Evolution" width="72%">
</p>

Each training round couples two processes: a stronger model explores further and produces more trajectories, which enrich each app's State Machine Graph (SMG) and yield more tasks and training data for the next round.

| Model Evolution | Data Evolution |
|:---|:---|
| Run tasks → collect trajectories → extract training examples → fine-tune on accumulated data. | Update the State Machine Graph (SMG) from trajectories → generate correction and coverage tasks → synthesize capability data for the next round. |

## Evaluation

Task success rate (%) on [AndroidWorld](https://github.com/google-research/android_world) (116 tasks). Sico-GUI scores are the mean of three evaluation runs of the final checkpoint; Base scores are the mean of three runs.

| Model | Qwen3.5 (Base) | Sico-GUI | Δ |
|:---|---:|---:|---:|
| **Sico-GUI-0.8B** | **12.4** | **29.0** | **+16.7** |
| Sico-GUI-2B | 12.1 | 41.1 | +29.0 |
| Sico-GUI-4B | 37.4 | 54.3 | +17.0 |
| Sico-GUI-9B | 45.4 | 61.5 | +16.1 |

Success rate of Sico-GUI-0.8B on AndroidWorld across the seven training rounds (selected checkpoint of each round):

<img src="assets/tsr_loop1_7.png" alt="Sico-GUI-0.8B AndroidWorld success rate by training round" width="680">

## Quickstart

### Requirements

- Python 3.10+ and a GPU with enough memory for a 0.8B model in bf16
- [vLLM](https://github.com/vllm-project/vllm) 0.24.0 (all reported results use vLLM 0.24.0 with Transformers 5.12.1)

```bash
pip install "vllm==0.24.0"
```

### Download

```bash
hf download microsoft/Sico-GUI-0.8B --local-dir Sico-GUI-0.8B
```

`vllm serve microsoft/Sico-GUI-0.8B` also downloads the weights on first use.

### Serve with vLLM

```bash
vllm serve microsoft/Sico-GUI-0.8B \
  --max-model-len 65536 \
  --limit-mm-per-prompt '{"image": 5, "video": 1}' \
  --default-chat-template-kwargs '{"enable_thinking": true}'
```

This exposes an OpenAI-compatible endpoint at `http://localhost:8000/v1`.

### System prompt

Sico-GUI-0.8B is trained against a specific system prompt. Use the [system prompt template](https://github.com/microsoft/Sico/blob/main/evolution/model-evolver/sico-gui/prompts/system.j2) from the Sico-GUI harness, rendered with the default `scale_factor=1000`, for best results.

### Minimal request

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="EMPTY")
messages = [
    {"role": "system", "content": SYSTEM_PROMPT},  # rendered from the template above
    {"role": "user", "content": [
        {"type": "text", "text": "Task:\nTurn on Wi-Fi\n\nHistory:\n"},
        {"type": "image_url", "image_url": {"url": "data:image/jpeg;base64,<screenshot>"}},
    ]},
]
reply = client.chat.completions.create(model="microsoft/Sico-GUI-0.8B", messages=messages, temperature=0)
print(reply.choices[0].message.content)
# ... <tool_call>{"action_type": "click", "coordinate": [500, 411]}</tool_call>
```

Each reply contains a reasoning block, a step summary and one action; coordinates are normalized to [0, 1000] relative to the screenshot. To run the model end-to-end on an Android device or emulator—ADB setup, action execution and the step-by-step loop, where each step is a single-turn request with the current screenshot and the summaries of previous steps—use the [Sico-GUI harness](https://github.com/microsoft/Sico/tree/main/evolution/model-evolver/sico-gui).

## Training

### Approach

LoRA supervised fine-tuning on top of Qwen3.5-0.8B (rank 16, α 32, all linear layers of the language model; the vision encoder and projector stay frozen). Training runs for seven rounds of three epochs each. Each round continues from the LoRA adapter selected in the previous round on all data accumulated so far, and the adapter for the next round is selected by evaluating candidate checkpoints without assistance on a held-out validation task set.

### Data sources

- **Trajectory data.** The current model attempts the round's training tasks on Android emulators. A rollout assistant reviews each proposed action and intervenes when it departs from the task goal; assisted steps from attempts that a trajectory evaluator classifies as successful become training examples, and execution errors guide new correction tasks.
- **Capability data.** Questions generated from each app's State Machine Graph covering UI understanding (page identity, page description, page structure, icon identity and icon function), element grounding and transition prediction.

### Scale

- 149,400 training examples in the final round (130,718 trajectory examples + 18,682 capability examples)

## Intended Use and Limitations

### Primary use cases

Automating tasks in Android apps from natural-language instructions—setting up device features, entering and editing content, and retrieving information—and research on GUI agents and self-evolving training.

### Out of scope

- Platforms other than Android (desktop, web)
- High-stakes domains (legal, health, financial) where an incorrect action could cause harm
- Devices with access to real accounts, personal data or payment methods without human supervision

### Known limitations

- Evaluated on AndroidWorld only; behavior on other apps and real-world devices has not been benchmarked
- Run-to-run variance on multi-step tasks is non-trivial; reported numbers are averaged over three runs
- Multi-step trajectories accumulate errors, and the model can misread the screen or report a task as complete when it is not

## Responsible AI Considerations

A GUI agent that can tap, type and submit on a real device can also do these things wrong. We recommend:

- **Human-in-the-loop monitoring** with a fast way to stop execution
- **Sandboxed execution** on an emulator or a test device without sensitive accounts or data
- **Output verification** before acting on information the agent reports

### Indirect prompt injection (XPIA)

The model may be influenced by malicious instructions embedded in third-party text or screenshots, potentially leading to disclosure of sensitive information or unauthorized actions. Review model outputs and proposed actions before use.

## About Sico

This model is part of [Sico](https://github.com/microsoft/Sico), an open-source platform for building and evolving Digital Workers, where AI agents and their human operators co-evolve through real work. Follow the [Sico repository](https://github.com/microsoft/Sico) for new evolved models and the model evolution pipeline. The approach is grounded in our survey on [agentic evolution and co-evolving human–AI systems](https://www.microsoft.com/en-us/research/publication/agentic-evolution-from-self-improving-agents-to-co-evolving-human-ai-systems/).

## License

Released under the **MIT License**. Sico-GUI-0.8B is fine-tuned from [Qwen/Qwen3.5-0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B); use of the model is also subject to the base model's license.

## Citation

```bibtex
@misc{hu2026sicogui,
  title        = {Sico-GUI: Training GUI Agents through Data and Model Co-Evolution},
  author       = {Hu, Yong and Hua, Runkai and Hu, Dapeng and Li, Zixin and K{\"o}lker, Stephan Ludger and Zheng, Junhao and Zhang, Kexin and Liang, Shuang and Zhao, Changlin and Tang, Guohua},
  year         = {2026},
  howpublished = {Technical report, Microsoft},
  url          = {https://github.com/microsoft/Sico/blob/main/docs/papers/sico-gui.pdf}
}
```
