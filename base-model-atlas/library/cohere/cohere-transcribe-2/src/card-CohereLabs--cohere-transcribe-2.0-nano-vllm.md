---
license: apache-2.0
language:
- ar
- de
- el
- en
- es
- fr
- it
- ja
- ko
- nl
- pl
- pt
- vi
- zh
pipeline_tag: automatic-speech-recognition
library_name: vllm
base_model: CohereLabs/cohere-transcribe-2.0-nano
base_model_relation: quantized
tags:
- audio
- speech-recognition
- transcription
- word-timestamps
---
# Cohere Transcribe 2 Nano for vLLM

This repository holds [Cohere Transcribe 2 Nano](https://huggingface.co/CohereLabs/cohere-transcribe-2.0-nano) with the same weights, repackaged in the layout vLLM reads. For the full model card, benchmark results, technical report, and `transformers` usage, see [`CohereLabs/cohere-transcribe-2.0-nano`](https://huggingface.co/CohereLabs/cohere-transcribe-2.0-nano).

## Use with vLLM

Start the server using vLLM's Docker image for Cohere Transcribe 2:

```bash
IMAGE=vllm/vllm-openai:cohere-asr-v2
MODEL=CohereLabs/cohere-transcribe-2.0-nano-vllm

docker run -d --name cohere-asr --gpus all --ipc host -p 8000:8000 \
  -v ~/.cache/huggingface:/root/.cache/huggingface \
  -e VLLM_USE_V2_MODEL_RUNNER=1 -e VLLM_MAX_AUDIO_PREPROCESS_WORKERS=3 \
  -e VLLM_MAX_AUDIO_DECODE_DURATION_S=4000 -e VLLM_MAX_AUDIO_CLIP_FILESIZE_MB=700 \
  -e VLLM_MAX_AUDIO_DECODE_BYTES=536870912 \
  $IMAGE $MODEL --served-model-name cohere --trust-remote-code \
  --max-num-seqs 1024 --max-num-batched-tokens 16384 --gpu-memory-utilization 0.9 \
  --kernel-config '{"ir_op_priority":{"rms_norm":["vllm_c","native"],"fused_add_rms_norm":["vllm_c","native"]}}' \
  --compilation-config '{"custom_ops":["none","+rotary_embedding","+silu_and_mul"],"max_cudagraph_capture_size":1024,"decode_cudagraph_capture_request_sizes":[1,2,4,8,16,24,32,48,64,96,128,192,256,384,512,768,1024]}'

docker logs -f cohere-asr     # ready at "Application startup complete"
```

Transcribe a file, then the same file with word timestamps:

```bash
curl -s localhost:8000/v1/audio/transcriptions -F model=cohere -F language=en -F file=@speech.wav

curl -s localhost:8000/v1/audio/transcriptions -F model=cohere -F language=en -F file=@speech.wav \
  -F response_format=verbose_json -F 'timestamp_granularities[]=word'
```

The server flags are tuned for throughput with many concurrent requests: up to 1,024 sequences, 3 audio preprocessing workers, a 16,384-token budget per step, vLLM's C kernels for RMSNorm, RoPE, and SiLU-and-mul, and CUDA graphs up to batch size 1,024. Drop them to use vLLM's defaults. Stop the server with `docker rm -f cohere-asr`.

## License

The model is released under the Apache 2.0 license. For errors or questions, contact [labs@cohere.com](mailto:labs@cohere.com).
