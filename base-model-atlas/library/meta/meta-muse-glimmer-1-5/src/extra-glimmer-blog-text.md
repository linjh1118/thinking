# Official static text

Source: https://research.meta.ai/blog/muse-glimmer-1-5

Muse Glimmer 1.5: Pushing the Frontier of Local Agentic Models
Skip to main content
AI Research
Overview
Projects
Resources & Tools
Publications
GitHub
AI Developers
AI Research
AI Research
Overview
Projects
Resources & Tools
Publications
GitHub
AI Developers
Try Muse
Muse Glimmer 1.5:
Pushing the Frontier of Local Agentic Models
December 18, 2026
·
4 minute read
Today, we’re introducing Muse Glimmer 1.5, a 30-billion-parameter dense multimodal language model that achieves best-in-class agentic and coding performance on a Mac or PC with a single consumer GPU. It’s the same efficient architecture as Muse Glimmer 1.0, but delivers performance previously only possible with hundreds of billions of parameters. Muse Glimmer 1.5 marks a major leap in agentic and coding capability, reasons more efficiently with fewer tool calls, and runs faster on local hardware, making it the best locally deployable model of its size. Because Muse Glimmer 1.5 runs locally, you can access its capabilities whenever you need them, with or without an internet connection.
Muse Glimmer 1.5 is available now on
dev.meta.ai
and
Hugging Face
in full precision, plus two quantized variants and DFlash-2 drafters. We’re also releasing
muse-inference on GitHub
, an open source package optimized for running Muse Glimmer 1.5 locally. Muse Glimmer 1.5 is supported across a variety of runtimes, including llama.cpp and ExecuTorch, and can be served at-scale with vLLM and SGLang, and fine-tuned with TorchTitan.
Download Muse Glimmer 1.5
Finance Dashboard
Fitness Tracker
Expense Audit
Parallel Build
2D Chess
Neon Breaker
Finance Dashboard
Play Muse Glimmer 1.5 building a single-file personal finance dashboard from 271 CSV rows with subscription tracking and a Keep / Revert / Cancel simulator.
Play
Muse Glimmer 1.5 building a single-file personal finance dashboard from 271 CSV rows with subscription tracking and a Keep / Revert / Cancel simulator.
playback position
0:00
of
0:00
00:00
/
00:00
Contents
Agentic Intelligence and Token Efficiency
Agentic Intelligence and Token Efficiency
Optimized For Local Deployment
Safety and Preparedness
Get Started With Muse Glimmer 1.5 Today
Agentic Intelligence and Token Efficiency
Muse Glimmer 1.5 reliably handles complex coding tasks, multi-step agentic workflows, and knowledge work, delivering strong performance across a broad range of benchmarks. It’s natively multimodal, accepting image and video inputs for richer understanding and interaction, and carries over controllable reasoning effort from low to xhigh, plus scaffold and harness compatibility from Muse Glimmer 1.0.
Muse Glimmer 1.5 evaluation results
Muse Glimmer 1.5 evaluation results: Evaluation results
Evaluation results
Featured model.
Muse Glimmer 1.5 (xhigh)
Muse Glimmer 1.0 (high)
Inkling 2 Mini (xhigh)
Qwen 3.8-27B (xhigh)
Qwen4-35B-A3B (xhigh)
Agents
AA-Briefcase v1.1
Elo
Best result.
1,547
480
1,263
1,391
1,485
GDP.pdf-AA
Best result.
26.8
10.0
16.8
16.4
15.6
AutomationBench-AA
Best result.
65.0
6.8
41.8
48.2
57.9
Terminal-Bench-Science 0.1-AA
Best result.
18.1
0.0
1.4
0.5
5.2
Agents’ Last Exam (ALE v1.1)
Best result.
39.7
13.2
20.7
24.8
28.9
Coding
DeepSWE v1.1
Best result.
74.1
4.4
48.2
49.1
63.0
FrontierCode-AA 2.0
Best result.
26.2
1.3
15.1
14.9
16.1
Terminal-Bench 4.1-AA
Best result.
34.9
0.5
5.6
5.6
21.2
Multimodal
OSWorld v2.1
Best result.
32.1
1.9
10.0
22.4
17.2
ScreenSpot Pro
original / with Python
72.6
/ 83.9
60.4
/ 53.7
Best result.
76.5
/ 87.7
60.2
/ 43.3
70.0
/ 71.4
Chartography
original / with Python
Best result.
29.8
/ 78.0
13.0
/ 13.5
22.1
/ 72.5
14.5
/ 51.2
20.5
/ 67.7
VideoMME v2
Best result.
66.0
52.3
56.6
61.1
62.8
Multilingual
Omnilingual GAIA
en / non-en
Best result.
84.0
/ 73.0
73.2
/ 62.4
72.2
/ 59.0
72.2
/ 61.3
78.3
/ 63.9
Multiloko (with search)
avg EM / gap EM (↓)
Best result.
74.9
/ 46.4
58.9
/ 72.4
73.1
/ 49.2
60.7
/ 68.8
46.3
/ 66.0
Reasoning
HLE Diamond-AA
Best result.
24.7
9.1
15.2
15.3
11.1
AA-Omniscience v1.1
-5.9
-32.0
-9.0
-6.0
Best result.
2.0
MLCR-AA
Best result.
23.3
—
—
22.8
5.6
For more detail, see our
evaluation methodology report
.
Muse Glimmer 1.5 doesn’t just generate tokens quickly, it also needs fewer tokens to solve tasks. By generating shorter reasoning traces with fewer tool calls, it pushes the open frontier for efficiency and intelligence.
Artificial Analysis Intelligence Index vs. Output Tokens
Higher index and fewer output tokens is better. Scatter plot of Artificial Analysis Intelligence Index v5.0.2 score versus total output tokens used across Muse Glimmer 1.5 (xhigh: 34 at 88.65M output tokens) and 15 open-weights models.
Artificial Analysis Intelligence Index vs. Output Tokens
Higher index and fewer output tokens is better
40M
80M
120M
160M
200M
240M
0
10
20
30
40
50
Output Tokens Used
Artificial Analysis Intelligence Index
Pareto frontier
Muse Glimmer (high)
Muse Spark Open (xhigh)
Qwen3.8-27B (xhigh)
Qwen4-35B-A3B (xhigh)
Kimi K3.1 Pro
DeepSeek V4.1 Flash (max)
Mistral Large 4 (high)
Mistral 5 Nano (max)
Inkling 2 Small
Inkling 2 Mini
Amazon Ergo
GLM-5.3 (low)
Tencent Hy4 Flash
Nemotron 3.5 Super VL
Beam 1.0
Muse Glimmer 1.5 (xhigh)
Artificial Analysis
Intelligence Index vs. Output
Tokens
Higher index and fewer output tokens is better
40M
80M
120M
160M
200M
240M
0
10
20
30
40
50
Output Tokens Used
Artificial Analysis Intelligence Index
Pareto frontier
Muse Glimmer (high)
Muse Spark Open (xhigh)
Qwen3.8-27B (xhigh)
Qwen4-35B-A3B (xhigh)
Kimi K3.1 Pro
DeepSeek V4.1 Flash (max)
Mistral Large 4 (high)
Mistral 5 Nano (max)
Inkling 2 Small
Inkling 2 Mini
Amazon Ergo
GLM-5.3 (low)
Tencent Hy4 Flash
Nemotron 3.5 Super VL
Beam 1.0
Muse Glimmer 1.5 (xhigh)
Pareto frontier
Muse Glimmer (high)
Muse Spark Open (xhigh)
Qwen3.8-27B (xhigh)
Qwen4-35B-A3B (xhigh)
Kimi K3.1 Pro
DeepSeek V4.1 Flash (max)
Mistral Large 4 (high)
Mistral 5 Nano (max)
Inkling 2 Small
Inkling 2 Mini
Amazon Ergo
GLM-5.3 (low)
Tencent Hy4 Flash
Nemotron 3.5 Super VL
Beam 1.0
Muse Glimmer 1.5 (xhigh)
Artificial Analysis Intelligence Index vs. Output Tokens: AA Intelligence Index vs. Output Tokens
Series
Measurement
Value
Meta
Output tokens
39.5M
Meta
AA Intelligence Index
6
Meta
Output tokens
90.6M
Meta
AA Intelligence Index
25
Alibaba
Output tokens
127.8M
Alibaba
AA Intelligence Index
20
Alibaba
Output tokens
174.6M
Alibaba
AA Intelligence Index
25
Moonshot
Output tokens
113.2M
Moonshot
AA Intelligence Index
47
DeepSeek
Output tokens
193.0M
DeepSeek
AA Intelligence Index
41
Mistral
Output tokens
107.1M
Mistral
AA Intelligence Index
26
Mistral
Output tokens
154.1M
Mistral
AA Intelligence Index
36
Thinking Machines
Output tokens
154.4M
Thinking Machines
AA Intelligence Index
31
Thinking Machines
Output tokens
160.6M
Thinking Machines
AA Intelligence Index
20
Amazon
Output tokens
171.5M
Amazon
AA Intelligence Index
38
Z.ai
Output tokens
63.3M
Z.ai
AA Intelligence Index
23
Tencent
Output tokens
73.9M
Tencent
AA Intelligence Index
24
NVIDIA
Output tokens
119.4M
NVIDIA
AA Intelligence Index
14
Reflection
Output tokens
53.7M
Reflection
AA Intelligence Index
18
Meta
Output tokens
88.7M
Meta
AA Intelligence Index
34
Scores and total output tokens used to run the Artificial Analysis Intelligence Index v5.0.2 suite across open-weights models, as reported by Artificial Analysis.
Optimized For Local Deployment
Muse Glimmer 1.5 is built to run on the device you already have. We’re releasing two quantized checkpoints (INT4 and NVFP4) that reduce the model's memory footprint while closely preserving its original quality. With 4-bit KV-cache quantization, 32 GB of RAM is enough for a million tokens of context, so you can keep large codebases, long histories, and multi-step agent runs in memory. Muse Glimmer 1.5 delivers best-in-class speed across several devices leveraging quantized activations and DFlash-2 speculative-decoding drafters that ship with all the checkpoints.
Muse Glimmer 1.5 quantization overview
Muse Glimmer 1.5 quantization overview: Quantization
Quantization
INT4
NVFP4
Quantization
Target Hardware
Apple Silicon, pre-Blackwell NVIDIA, AMD and Intel GPUs, CPUs
NVIDIA Blackwell+ GPUs (e.g., RTX 50-series)
Memory for weights + 1M KV cache*
~22.1 GiB
~21.8 GiB
% Degradation**
2.0%
1.3%
* Excludes runtime compute and activation buffers (~2.5–3.5 GiB). 24 GiB GPUs fit 512K context or 1M with vision encoder CPU offloading.
** Degradation measured using an average of accuracy metrics across 16 diverse benchmarks.
Our new inference package,
muse-inference
, enables you to run Muse Glimmer 1.5 efficiently on local hardware, including Apple Silicon, NVIDIA, and AMD GPUs. We’re releasing
muse-inference
as an open source inference engine leveraging PyTorch, ExecuTorch, and Helion for runtime and kernels.
Inference Throughput by Device
Prefill and decode throughput in tokens per second across context lengths from 128 to 128K tokens on NVIDIA RTX 5090 (NVFP4 and INT4), NVIDIA A100, AMD MI300X, and Apple M5 Max.
Inference Throughput by Device
Prefill
128
512
2K
8K
32K
128K
0
2K
4K
6K
8K
10K
12K
14K
Input Tokens (log scale)
Prefill (tok/s)
Decode
128
512
2K
8K
32K
128K
0
50
100
150
200
250
300
Input Tokens (log scale)
Decode (tok/s)
RTX 5090 (NVFP4)
RTX 5090 (INT4)
A100
AMD MI300X
Apple M5 Max
Inference Throughput by Device
Prefill
128
512
2K
8K
32K
128K
0
2K
4K
6K
8K
10K
12K
14K
Input Tokens (log scale)
Prefill (tok/s)
Decode
128
512
2K
8K
32K
128K
0
50
100
150
200
250
300
Input Tokens (log scale)
Decode (tok/s)
RTX 5090 (NVFP4)
RTX 5090 (INT4)
A100
AMD MI300X
Apple M5 Max
Inference Throughput by Device: Inference throughput by device
Series
Measurement
Value
RTX 5090 (NVFP4)
Input tokens
128
RTX 5090 (NVFP4)
Throughput (tok/s)
4.0K
RTX 5090 (NVFP4)
Input tokens
512
RTX 5090 (NVFP4)
Throughput (tok/s)
10.4K
RTX 5090 (NVFP4)
Input tokens
2K
RTX 5090 (NVFP4)
Throughput (tok/s)
12.9K
RTX 5090 (NVFP4)
Input tokens
8K
RTX 5090 (NVFP4)
Throughput (tok/s)
11.6K
RTX 5090 (NVFP4)
Input tokens
32K
RTX 5090 (NVFP4)
Throughput (tok/s)
10.0K
RTX 5090 (NVFP4)
Input tokens
128K
RTX 5090 (NVFP4)
Throughput (tok/s)
6.8K
RTX 5090 (INT4)
Input tokens
128
RTX 5090 (INT4)
Throughput (tok/s)
5.4K
RTX 5090 (INT4)
Input tokens
512
RTX 5090 (INT4)
Throughput (tok/s)
8.5K
RTX 5090 (INT4)
Input tokens
2K
RTX 5090 (INT4)
Throughput (tok/s)
9.7K
RTX 5090 (INT4)
Input tokens
8K
RTX 5090 (INT4)
Throughput (tok/s)
8.8K
RTX 5090 (INT4)
Input tokens
32K
RTX 5090 (INT4)
Throughput (tok/s)
7.8K
RTX 5090 (INT4)
Input tokens
128K
RTX 5090 (INT4)
Throughput (tok/s)
5.4K
A100
Input tokens
128
A100
Throughput (tok/s)
3.2K
A100
Input tokens
512
A100
Throughput (tok/s)
5.1K
A100
Input tokens
2K
A100
Throughput (tok/s)
5.4K
A100
Input tokens
8K
A100
Throughput (tok/s)
5.2K
A100
Input tokens
32K
A100
Throughput (tok/s)
4.7K
A100
Input tokens
128K
A100
Throughput (tok/s)
3.4K
AMD MI300X
Input tokens
128
AMD MI300X
Throughput (tok/s)
2.3K
AMD MI300X
Input tokens
512
AMD MI300X
Throughput (tok/s)
2.9K
AMD MI300X
Input tokens
2K
AMD MI300X
Throughput (tok/s)
3.1K
AMD MI300X
Input tokens
8K
AMD MI300X
Throughput (tok/s)
2.9K
AMD MI300X
Input tokens
32K
AMD MI300X
Throughput (tok/s)
2.3K
AMD MI300X
Input tokens
128K
AMD MI300X
Throughput (tok/s)
1.1K
Apple M5 Max
Input tokens
128
Apple M5 Max
Throughput (tok/s)
1.4K
Apple M5 Max
Input tokens
512
Apple M5 Max
Throughput (tok/s)
1.5K
Apple M5 Max
Input tokens
2K
Apple M5 Max
Throughput (tok/s)
1.4K
Apple M5 Max
Input tokens
8K
Apple M5 Max
Throughput (tok/s)
1.3K
Apple M5 Max
Input tokens
32K
Apple M5 Max
Throughput (tok/s)
1.2K
Apple M5 Max
Input tokens
128K
Apple M5 Max
Throughput (tok/s)
812.0
RTX 5090 (NVFP4)
Input tokens
128
RTX 5090 (NVFP4)
Throughput (tok/s)
258.6
RTX 5090 (NVFP4)
Input tokens
512
RTX 5090 (NVFP4)
Throughput (tok/s)
258.5
RTX 5090 (NVFP4)
Input tokens
2K
RTX 5090 (NVFP4)
Throughput (tok/s)
254.5
RTX 5090 (NVFP4)
Input tokens
8K
RTX 5090 (NVFP4)
Throughput (tok/s)
245.6
RTX 5090 (NVFP4)
Input tokens
32K
RTX 5090 (NVFP4)
Throughput (tok/s)
226.7
RTX 5090 (NVFP4)
Input tokens
128K
RTX 5090 (NVFP4)
Throughput (tok/s)
162.1
RTX 5090 (INT4)
Input tokens
128
RTX 5090 (INT4)
Throughput (tok/s)
271.8
RTX 5090 (INT4)
Input tokens
512
RTX 5090 (INT4)
Throughput (tok/s)
257.5
RTX 5090 (INT4)
Input tokens
2K
RTX 5090 (INT4)
Throughput (tok/s)
246.7
RTX 5090 (INT4)
Input tokens
8K
RTX 5090 (INT4)
Throughput (tok/s)
251.6
RTX 5090 (INT4)
Input tokens
32K
RTX 5090 (INT4)
Throughput (tok/s)
230.3
RTX 5090 (INT4)
Input tokens
128K
RTX 5090 (INT4)
Throughput (tok/s)
182.7
A100
Input tokens
128
A100
Throughput (tok/s)
218.8
A100
Input tokens
512
A100
Throughput (tok/s)
216.7
A100
Input tokens
2K
A100
Throughput (tok/s)
212.3
A100
Input tokens
8K
A100
Throughput (tok/s)
202.1
A100
Input tokens
32K
A100
Throughput (tok/s)
175.3
A100
Input tokens
128K
A100
Throughput (tok/s)
114.9
AMD MI300X
Input tokens
128
AMD MI300X
Throughput (tok/s)
160.0
AMD MI300X
Input tokens
512
AMD MI300X
Throughput (tok/s)
159.8
AMD MI300X
Input tokens
2K
AMD MI300X
Throughput (tok/s)
144.3
AMD MI300X
Input tokens
8K
AMD MI300X
Throughput (tok/s)
134.7
AMD MI300X
Input tokens
32K
AMD MI300X
Throughput (tok/s)
117.8
AMD MI300X
Input tokens
128K
AMD MI300X
Throughput (tok/s)
81.1
Apple M5 Max
Input tokens
128
Apple M5 Max
Throughput (tok/s)
55.6
Apple M5 Max
Input tokens
512
Apple M5 Max
Throughput (tok/s)
54.8
Apple M5 Max
Input tokens
2K
Apple M5 Max
Throughput (tok/s)
50.0
Apple M5 Max
Input tokens
8K
Apple M5 Max
Throughput (tok/s)
50.0
Apple M5 Max
Input tokens
32K
Apple M5 Max
Throughput (tok/s)
49.8
Apple M5 Max
Input tokens
128K
Apple M5 Max
Throughput (tok/s)
45.8
* Prefill and decode numbers reported for batch size 1. Decode uses Dflash2, with acceptance rates averaged from reasoning/agentic benchmark traces. The target model verifies 8 tokens per step on M5 Max (1 anchor + 7 drafted) and 16 tokens on the other devices. We used AMD MI300X as a proxy for AMD Desktop GPUs.
muse-inference
starts a local HTTP server on your computer so you can point your existing AI applications at it. It supports features such as tool calling and multi-sessions. With three lines of command, you can try it today via
muse-inference on GitHub
.
Try muse-inference locally:
uv
pip
install
muse-inference
muse-inference
pull
glimmer_1_5
muse-inference
serve
Play Real screen recording of Muse Glimmer 1.5 running locally via muse-inference and Pi on a MacBook Pro (M5 Max, 64 GB) with Wi-Fi off, building a Neural Network Playground in Safari.
Play
Real screen recording of Muse Glimmer 1.5 running locally via muse-inference and Pi on a MacBook Pro (M5 Max, 64 GB) with Wi-Fi off, building a Neural Network Playground in Safari.
playback position
0:00
of
0:00
00:00
/
00:00
Muse Glimmer 1.5 runs on a wide range of GPUs, enabling flexible deployment across many types of environments.
Support for 4-bit Quantized Deployment
Support for 4-bit Quantized Deployment: 4-bit quantized deployment support
Model
24 GB
RTX 4090,
RX 7900 XTX,
Arc Pro B60
32 GB
Mac M4/M5,
RTX 5090,
Radeon AI PRO R9700,
Arc Pro B70
80 GB
H100
96 GB
RTX PRO 6000
288 GB
B300
1.1 TB
8 × H200
2.3 TB
8 × B300
Muse Glimmer 1.5
✓
✓
✓
✓
✓
✓
✓
Inkling 2 Mini
✓
✓
✓
✓
✓
✓
✓
Qwen4-35B-A3B
✓
✓
✓
✓
✓
✓
✓
Mistral 5 Nano
—
—
✓
✓
✓
✓
✓
DeepSeek V4.1 Flash
—
—
—
—
—
✓
✓
Muse Spark Open
—
—
—
—
—
✓
✓
Amazon Ergo
—
—
—
—
—
✓
✓
Kimi K3.1 Pro
—
—
—
—
—
—
✓
Single GPU (or a single 8-GPU node), with 4-bit weights fully in GPU memory (excluding engram lookup tables) and no other CPU or SSD offloading. Allow extra memory for context.
Safety and Preparedness
American open source AI can help entrepreneurs build the next generation of businesses by lowering barriers to entry, giving developers more control over deployment, and enabling wider scrutiny of the models they build on.
Open-weights releases help put personal superintelligence within reach for everyone, while giving the wider field more ways to study, test, and improve model safety. They also carry their
own considerations
. Muse Glimmer 1.5 was post-trained to meet a strong safety bar. We evaluated the model in line with our
Meta Superintelligence Scaling Framework
, covering the most severe risks, and it met the thresholds our framework requires for release. Detailed results are in the
Muse Glimmer 1.5 model card
.
Get Started With Muse Glimmer 1.5 Today
We’re releasing Muse Glimmer 1.5 under Apache 2.0. As always, we welcome feedback from the community and can’t wait to see what developers build with this open-weights model.
Developer Docs
: Setup guides, quantization details, and recommended sampling settings
Hugging Face
: Full-precision, INT4, and NVFP4 weights, DFlash-2 drafters, and model card
muse-inference on GitHub
: Open-source local inference engine
Download Muse Glimmer 1.5
Play Offline commercial spot: Muse washed up on a desert island.
Play
Mute
Offline commercial spot: Muse washed up on a desert island.
playback position
0:00
of
0:00
00:00
/
00:00
Products
Muse
Meta AI Assistant
Media Generation
Developers
Build with Muse
Muse Code
Muse Spark Open
Muse Glimmer
Models
Muse Wonder
Muse Spark
Muse Ember
Muse Image
Muse Video
Muse Voice Transcribe
Muse Spark Open
Muse Glimmer
Social
Facebook
Threads
X
YouTube
GitHub
Privacy Policy
Terms
Cookies
Meta © 2026
