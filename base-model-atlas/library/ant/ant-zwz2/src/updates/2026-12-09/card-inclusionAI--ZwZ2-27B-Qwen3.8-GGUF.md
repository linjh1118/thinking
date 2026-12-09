---
base_model: inclusionAI/ZwZ2-27B-Qwen3.8
base_model_relation: quantized
datasets:
- inclusionAI/ZwZ2-RL-VQA
language:
- en
license: apache-2.0
library_name: gguf
pipeline_tag: image-text-to-text
tags:
- gguf
- zwz2
- vision-language
---

**ZwZ2-27B-Qwen3.8-GGUF**

<p align="center">
  🏠 <a href="https://github.com/inclusionAI/Zooming-without-Zooming-v2">Project</a> | 🤗 <a href="https://huggingface.co/collections/inclusionAI/zooming-without-zooming-v2">Collection</a>
</p>

GGUF-format weights for [ZwZ2-27B-Qwen3.8](https://huggingface.co/inclusionAI/ZwZ2-27B-Qwen3.8),
part of Zooming without Zooming v2. This variant starts from **Qwen3.8-27B** and uses the same ZwZ2 training data and method as the original Qwen3.6-27B-based ZwZ2-27B.
The model is split into two components:

- **Language model:** FP16, Q8_0, Q4_K_M.
- **Vision encoder and projector (`mmproj`):** FP16, Q8_0, Q4_K_M.

Choose a language model and a matching vision component from this repository.
Different precision levels can be combined. Quantization can affect accuracy;
see the original model page for the published evaluation results.

## 📊 Performance


![Eight representative benchmark results](assets/zwz2_performance_highlights.png)

![Results on the 25-benchmark suite](assets/zwz2_qwen38_27b_results.png)

Results below are from the original [ZwZ2-27B-Qwen3.8](https://huggingface.co/inclusionAI/ZwZ2-27B-Qwen3.8) model, before GGUF conversion and quantization. Accuracy (%) on 25 benchmarks. Domain averages and Overall are unweighted means within each domain and across all 25 benchmarks, respectively. Reference-model scores follow [Table 1 of the ZwZ2 paper](https://arxiv.org/html/2610.37037v1). MMLongBench* uses the visual-core subset (25 non-Counting tasks). AgentVista uses all 209 tasks, with API failures counted as incorrect: **11.96%** for Qwen3.8-27B and **21.05%** for ZwZ2-27B-Qwen3.8.

## Available Files

| Precision | Language model | Vision encoder and projector |
| --- | --- | --- |
| FP16 | [ZwZ2-Qwen3.8-27B-F16.gguf](ZwZ2-Qwen3.8-27B-F16.gguf) | [mmproj-ZwZ2-Qwen3.8-27B-F16.gguf](mmproj-ZwZ2-Qwen3.8-27B-F16.gguf) |
| Q8_0 | [ZwZ2-Qwen3.8-27B-Q8_0.gguf](ZwZ2-Qwen3.8-27B-Q8_0.gguf) | [mmproj-ZwZ2-Qwen3.8-27B-Q8_0.gguf](mmproj-ZwZ2-Qwen3.8-27B-Q8_0.gguf) |
| Q4_K_M | [ZwZ2-Qwen3.8-27B-Q4_K_M.gguf](ZwZ2-Qwen3.8-27B-Q4_K_M.gguf) | [mmproj-ZwZ2-Qwen3.8-27B-Q4_K_M.gguf](mmproj-ZwZ2-Qwen3.8-27B-Q4_K_M.gguf) |

## How to Use

Use a recent [llama.cpp](https://github.com/ggml-org/llama.cpp) build with Qwen3.5
multimodal support.

### CLI Inference (`llama-mtmd-cli`)

For example, to run ZwZ2-27B-Qwen3.8 with a Q8_0 vision encoder and Q8_0 quantized LLM:

```bash
llama-mtmd-cli \
  -m ZwZ2-Qwen3.8-27B-Q8_0.gguf \
  --mmproj mmproj-ZwZ2-Qwen3.8-27B-Q8_0.gguf \
  --image /path/to/image.jpg \
  -p "Describe this image." \
  --temp 0 -n 2048
```

### Web Chat (using `llama-server`)

To serve ZwZ2-27B-Qwen3.8 via an OpenAI-compatible API with a web UI:

```bash
llama-server \
  -m ZwZ2-Qwen3.8-27B-Q8_0.gguf \
  --mmproj mmproj-ZwZ2-Qwen3.8-27B-Q8_0.gguf \
  --host 127.0.0.1 --port 8080
```

Replace `Q8_0` with `F16` (FP16) or `Q4_K_M` to use the other weights. For image input, always
provide the corresponding `mmproj` component.

## Citation

```bibtex
@article{wei2026zoomingv2,
  title={Zooming without Zooming v2: From Seeing Details to Connecting Evidence for Generalizable Multimodal Perception},
  author={Wei, Lai and Li, Yatai and He, Liangbo and Lan, Jun and Gu, Renjie and Cao, Linhan and Lin, Junkai and Zhu, Huijia and Wang, Weiqiang and Kong, Linghe and Wang, Yue and Zhang, Zhuosheng and Huang, Weiran},
  journal={arXiv preprint arXiv:2610.37037},
  year={2026}
}
```

## License

This model follows the Apache 2.0 License.
