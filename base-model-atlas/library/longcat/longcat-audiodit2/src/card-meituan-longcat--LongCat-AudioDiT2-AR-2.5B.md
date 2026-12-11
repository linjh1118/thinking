---
license: mit
language:
- zh
- en
pipeline_tag: text-to-speech
library_name: transformers
---

# LongCat-AudioDiT2

**Unified Post-Training for Autoregressive and Non-Autoregressive Diffusion TTS**

**This repository contains the block-autoregressive (AR) 2.5B LongCat-AudioDiT2 model.**

Each subfolder contains a complete checkpoint for a different inference schedule.

- [`nft/`](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/tree/main/nft) is the reward-fine-tuned model. It uses 16 denoising steps per block with APG. Select it with `--subfolder nft`.
- [`dmdr/`](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/tree/main/dmdr) is the distilled model. It uses 2 denoising steps per block for faster inference. Select it with `--subfolder dmdr`.

We also provide training code. See the [GitHub repository](https://github.com/meituan-longcat/LongCat-AudioDiT2) for PEFT LoRA training instructions.

<div align="center">
  <img src="https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/resolve/main/assets/LongCat-AudioDiT.svg" width="45%" alt="LongCat-AudioDiT2 logo" />
</div>

<hr />

<!-- Add the v2 paper link when available. -->
<div align="center">
  <img alt="Paper" src="https://img.shields.io/badge/arXiv-Paper-b31b1b" />
  <a href="https://github.com/meituan-longcat/LongCat-AudioDiT2"><img alt="GitHub" src="https://img.shields.io/badge/GitHub-LongCatAudioDiT2-a4b5d5?logo=github&amp;logoColor=white" /></a>
  <a href="https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/blob/main/README_zh.md"><img src="https://img.shields.io/badge/README-%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-0075ca" alt="简体中文" /></a>
</div>

<div align="center">
  <a href="https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-NAR-3.5B"><img alt="Hugging Face NAR 3.5B" src="https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-NAR%203.5B-ffc107" /></a>
  <a href="https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B"><img alt="Hugging Face AR 2.5B" src="https://img.shields.io/badge/%F0%9F%A4%97%20Hugging%20Face-AR%202.5B-ffc107" /></a>
</div>

<div align="center">
  <a href="https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/blob/main/assets/wechat_official_accounts.jpg"><img alt="WeChat" src="https://img.shields.io/badge/WeChat-LongCat-brightgreen?logo=wechat&amp;logoColor=white" /></a>
  <a href="https://x.com/Meituan_LongCat"><img alt="Twitter (X)" src="https://img.shields.io/badge/Twitter-LongCat-555555?logo=x&amp;logoColor=white" /></a>
  <a href="https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/blob/main/LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-f5de53" /></a>
</div>

## Introduction

LongCat-AudioDiT2 builds on [LongCat-AudioDiT](https://github.com/meituan-longcat/LongCat-AudioDiT) by introducing a block-autoregressive variant and a unified post-training framework for both autoregressive (AR) and non-autoregressive (NAR) diffusion TTS. The framework combines few-step distillation with reinforcement learning.

We release Hugging Face-compatible weights and a unified inference API. Negative-aware Fine-Tuning (NFT) uses speech rewards to improve generation. Distribution Matching Distillation (DMD) distills a teacher into a few-step generator. DMDR combines DMD and NFT in a single training run.

In our experiments, simple speech rewards improve robustness and speech quality, while few-step distillation speeds up inference by 7–20×. Adding reinforcement learning during distillation reduces the performance loss, and the full post-training pipeline requires no paired speech supervision. Our ablations show that reinforcing the teacher before distillation yields larger gains than adding reinforcement learning during student distillation, suggesting that teacher quality is the main bottleneck in distillation.

![LongCat-AudioDiT2 overview showing joint DMD and diffusionNFT post-training for NAR and AR models](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/resolve/main/assets/architecture.png)


## Results on the Seed Benchmark

| Model | ZH CER (%) ↓ | ZH SIM ↑ | EN WER (%) ↓ | EN SIM ↑ | ZH-Hard CER (%) ↓ | ZH-Hard SIM ↑ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| AuK | 1.02 | 0.814 | **1.02** | 0.788 | 5.91 | 0.782 |
| Qwen-Audio-3.0-Gen-Preview | 1.06 | 0.819 | 1.61 | 0.805 | 8.25 | **0.808** |
| Seed-DiT | 1.18 | 0.809 | 1.73 | 0.790 | - | - |
| F5R-TTS | 1.37 | 0.754 | - | - | 8.79 | 0.718 |
| ZipVoice | 1.40 | 0.751 | 1.64 | 0.668 | - | - |
| Qwen-Audio-3.0-TTS | **0.84** | 0.792 | 1.54 | 0.762 | 7.00 | 0.768 |
| CosyVoice3.5 | 0.87 | 0.797 | 1.57 | 0.738 | 5.71 | 0.786 |
| VoxCPM2 | 0.97 | 0.795 | 1.84 | 0.753 | 8.13 | 0.753 |
| Seed-ICL | 1.12 | 0.796 | 2.25 | 0.762 | 7.59 | 0.776 |
| Qwen3-TTS | 1.22 | 0.770 | 1.23 | 0.717 | 6.76 | 0.748 |
| **Pretrained** | | | | | | |
| LongCat-AudioDiT-NAR-3.5B-16step | 1.11 | **0.822** | 1.52 | 0.807 | 6.18 | 0.801 |
| LongCat-AudioDiT2-AR-2.5B-16step | 1.36 | 0.809 | 2.34 | 0.779 | 7.04 | 0.788 |
| **Reinforcement learning (NFT)** | | | | | | |
| LongCat-AudioDiT2-NAR-3.5B-NFT | 1.08 | **0.822** | 1.31 | **0.808** | 5.01 | 0.798 |
| LongCat-AudioDiT2-AR-2.5B-NFT | 1.23 | 0.811 | 1.76 | 0.786 | 6.41 | 0.786 |
| **Reinforcement learning + distillation (DMDR)** | | | | | | |
| LongCat-AudioDiT2-AR-2.5B-2step-dmdr | 1.13 | 0.756 | 1.58 | 0.701 | 7.02 | 0.727 |
| LongCat-AudioDiT2-NAR-3.5B-2step-dmdr | 1.29 | 0.793 | 1.31 | 0.735 | **4.72** | 0.761 |

### Inference speed

We measures RTFx on Seed-ZH using one NVIDIA H800, with LoRA adapters attached during evaluation of the post-trained models.

| Model | RTFx ↑ |
| --- | ---: |
| F5-TTS | 7.49 |
| ZipVoice | 8.36 |
| Qwen3-TTS | 0.89 |
| VoxCPM2 | 2.50 |
| LongCat-AudioDiT2-AR-2.5B-2step-dmdr | 11.46 |
| LongCat-AudioDiT2-NAR-3.5B-2step-dmdr | **33.62** |

## Installation

Use Python 3.10 or newer. The examples below use CUDA. Run the commands from the root of the [LongCat-AudioDiT2 code repository](https://github.com/meituan-longcat/LongCat-AudioDiT2).

```bash
python -m pip install .
```

## Inference

### Command line

Set `--model` to the [NAR](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-NAR-3.5B) or [AR](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B) Hugging Face repository ID. Select `nft` or `dmdr` with `--subfolder`. Output audio is mono at 24 kHz.

```bash
MODEL=meituan-longcat/LongCat-AudioDiT2-AR-2.5B
VARIANT=nft

# Text-to-speech
longcat-audiodit infer --model "$MODEL" --subfolder "$VARIANT" \
  --text "雨停以后，我们沿着河边散步。" --output speech.wav

# Voice cloning
longcat-audiodit infer --model "$MODEL" --subfolder "$VARIANT" \
  --text "雨停以后，我们沿着河边散步。" \
  --prompt-audio assets/prompt.wav --prompt-text "小偷却一点也不气馁，继续在抽屉里翻找。" \
  --output cloned.wav

# Batch inference
longcat-audiodit infer --model "$MODEL" --subfolder "$VARIANT" --list meta.lst --output generated
```

For a downloaded checkpoint, pass the local `nft/` or `dmdr/` directory as `--model` and omit `--subfolder`.

The voice-cloning examples use the bundled [reference audio](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/blob/main/assets/prompt.wav) and its transcript. Save the following rows to `meta.lst` in the repository root for batch inference. The list uses the SeedTTS format, `uid|prompt_text|prompt_wav_path|gen_text`. Relative audio paths are resolved from the list's directory. For text-only synthesis, leave both prompt fields empty.

```text
sample-001|小偷却一点也不气馁，继续在抽屉里翻找。|assets/prompt.wav|雨停以后，我们沿着河边散步。
sample-002|||The station is just across the bridge.
```

### Python API

```python
import soundfile as sf
from transformers import AutoTokenizer
from longcat_audiodit import LongCatAudioDiT

source = "meituan-longcat/LongCat-AudioDiT2-AR-2.5B"
variant = "nft"
model = LongCatAudioDiT.from_pretrained(source, subfolder=variant).to("cuda").eval()
model.vae.to_half()
tokenizer = AutoTokenizer.from_pretrained(source, subfolder=variant)

speech = model.synthesize("雨停以后，我们沿着河边散步。", tokenizer=tokenizer, seed=1024)
sf.write("speech.wav", speech.waveform.cpu().numpy(), speech.sample_rate)

cloned = model.synthesize(
    "雨停以后，我们沿着河边散步。",
    tokenizer=tokenizer,
    prompt_audio="assets/prompt.wav",
    prompt_text="小偷却一点也不气馁，继续在抽屉里翻找。",
    seed=1024,
)
sf.write("cloned.wav", cloned.waveform.cpu().numpy(), cloned.sample_rate)
```

The Python API accepts a file path or a mono 24 kHz tensor for `prompt_audio`.

## License

LongCat-AudioDiT2 weights are released under the [MIT License](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/blob/main/LICENSE). The bundled UMT5 components are covered by the [Apache License 2.0](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/blob/main/LICENSE-APACHE-2.0). See the [third-party notices](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B/blob/main/THIRD_PARTY_NOTICES.txt).

## Acknowledgements

We drew on and adapted portions of code from the following projects.

- [LongCat-AudioDiT](https://github.com/meituan-longcat/LongCat-AudioDiT)
  ([MIT](https://github.com/meituan-longcat/LongCat-AudioDiT/blob/main/LICENSE))
- [F5-TTS](https://github.com/SWivid/F5-TTS)
  ([MIT](https://github.com/SWivid/F5-TTS/blob/main/LICENSE))
- [DiffusionNFT](https://github.com/NVlabs/DiffusionNFT)
  ([Apache 2.0](https://github.com/NVlabs/DiffusionNFT/blob/main/LICENSE))

## Contact
Please contact us at <a href="mailto:longcat-team@meituan.com">longcat-team@meituan.com</a> or open an issue if you have any questions.
