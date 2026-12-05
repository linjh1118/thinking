---
title: "Nemotron Bolt E2B：同族小模型的在策略蒸馏与量化保持率"
type: model-note
year: 2026
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-05
updated: 2026-12-05
release-date: "2026-12-04（同族尺寸阶段）"
url: "https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E2B-BF16"
tags: [model-note, base-model, official-source, agent-training]
---

# Nemotron Bolt E2B：同族小模型的在策略蒸馏与量化保持率


> [!tldr]
> E2B以Gemma4-E2B-it为学生、Bolt E4B为教师做on-policy distillation，并按学生奖励重配环境数据；是Nemotron3.5族的尺寸/训练派生，BF16与Q4_K_M合并，不能算两个新通用代。输入是文本，“语音助手用途”不代表原生音频。

> [!warning] 阅读范围
> 已亲读官方BF16卡的训练、全部21行结果表、运行模板、两阶段budget和异步工具说明，以及2GB卡差异、官方图。长训练来源清单只核对其范围提示，不逐源审计；“>20T”inventory并非本次OPD token数。引用PDF是E4B报告，本轮仅链接未读，无E2B完整训练日志/数据比例/计算量、同机复测或权重下载。

## 同族、规模与开放日期

> [!tldr]
> Release Date/GA明确12/4/2026；主家族10/15、E4B阶段历史保留，2GB是权重/格式口径。

![手绘：E4B教师与E2B学生的OPD关系](src/assets/handdrawn-e2b.png)

卡报5B total/2B effective，Gemma4-E2B结构，text→text，输入最高64K与输出最高64K不解释成可同时装下128K；serve max-model-len65536。OpenMDW1.1与基础Gemma4 Apache2分别核对。BF16主要用于定制、后训练和研究评测；“singleH100能启动”不是最小运行内存证明。

## 训练与工具协议

> [!tldr]
> OPD与E4B的GRPO使用同一环境集合，但学生数据blend重做reward profiling；没有证据说学生也原样跑了同一次GRPO。

NeMoRL与NeMoGym提供后训练环境，教师NVIDIA-Nemotron-3.5-Bolt-E4B-BF16。语料inventory超过20T仅范围清单，所列ModelDates2025/12–2026/5与cutoff2026/5是数据/模型说明，不覆盖12/4权重首发。完整OPD量、温度、损失、筛选与compute未披露，不能从通用训练库反推。

vLLM0.31.0示例开启gemma4 tool-call/reasoning parsers，禁image/video/audio输入；采样1/.95，thinking可开关，conversational_mode为简洁文本而非TTS。所谓runtime budget是客户端两阶段：先截thinking token预算，再把reasoning与partialcontent作为assistant continuation回传，保留相同tools并以剩余token生成；不是修改权重或把max_tokens额外叠加。可能中句截断，需测工具参数完整性。

异步工具示例先立即tool pending回执，然后未来结果用结构化user消息TOOL UPDATE补回，以绕开模板stray tool restriction。这是该模型示例约定，不是平台原生工具协议的可随意替代授权；训练/评测应冻结实际harness与工具schema，不能拿此格式冒充其他Agent原生trace。

## 官方完整结果与负面项

> [!tldr]
> BF16多数任务改善，但Tau2低于Qwen2B、EQ略低基础；量化后有些工具收益明显损失。

|任务|E2B BF16|Gemma E2B BF16|Qwen3.5 2B BF16|E2B Q4|Gemma Q4|Qwen Q4|
|---|---:|---:|---:|---:|---:|---:|
|MultiChallenge|36.13|29.09|26.99|33.69|28.76|30.16|
|RoleBench Custom|39.56|39.35|18.93|39.45|35.66|28.10|
|RoleMRC|74.68|69.99|61.73|73.12|68.43|59.97|
|EQBench3|33.19|33.62|15.98|29.56|31.50|15.41|
|Brevity|81.10|79.88|66.30|78.81|79.95|66.89|
|BFCL3|62.69|60.33|65.33|62.26|59.74|56.41|
|When2Call MultiTurn|61.50|61.29|39.21|58.27|61.38|40.25|
|ToolSandbox|49.60|44.20|45.47|47.22|41.05|44.72|
|Tau2|31.27|27.78|61.48|32.83|25.42|35.85|
|IHEval|75.13|59.89|47.34|72.97|57.97|42.51|
|AgentIF|20.83|19.48|16.69|20.37|19.02|15.91|
|StructEvalT|80.12|79.88|54.64|79.13|79.50|49.75|
|IFBench|49.08|37.50|41.75|49.83|35.88|46.04|
|InverseIFEval|38.49|34.64|13.59|38.31|31.10|10.60|
|RULER64K|80.57|79.25|90.65|79.18|77.92|92.02|
|LongMemEval|56.77|55.20|32.58|54.60|50.98|33.05|
|LongBench2 48K|41.56|40.89|32.12|37.42|37.25|28.64|
|SysBench|63.85|62.71|54.86|65.27|62.28|55.20|
|GaRAGe|32.94|27.37|15.74|29.49|25.48|16.56|
|RAGTruth|70.27|68.21|73.24|69.88|65.40|73.77|
|RelyTool nativeFC|37.73|26.39|23.64|29.98|22.24|11.28|

除RoleBenchCustom、EQBench3、RULER64K外都在reasoningmode；RoleBenchCustom是对Gemma4-E4B-it的win%，不是对表内E2B胜率。不能把21种指标求一个通用准确率。RelyTool37.73→29.98、When2Call61.50→58.27提示量化的长链协议风险；Tau2 Q4反而32.83高于BF1631.27，需方差与配置审计，不能预设量化总单调下降。

![官方Smart and Fast图：56.2为代表基准平均，硬件/预算须随原卡读取，非通用成功率](src/assets/bolt-e2b.png)

图中圆大小是VRAM区间，横轴TTFT而非任务耗时；E2B56.2与E4B70.2明显取舍，不能单凭“小且快”说完整替代。没有本轮同机测量，也不目测补不存在的置信区间。

## 研究判断与来源

> [!insight]
> 最可迁移的是在同一环境集里按学生能力重新配置数据，而不是一味复制大教师的任务频率。

固定官方harness与数据版本，比较原Gemma、等量SFT、OPD、重profile OPD，测工具/schema/长窗各子集、无效调用和每成功任务时延。量化后做相同budget复测而不是只读平均分；将nativeFC和异步user回传协议分列，避免协议变动掩盖蒸馏收益。

关联：[[Nemotron-3.5-Super-Bolt|原Nemotron3.5主家族]]；[[Topics/13_base_model/Alibaba_Qwen/261111_Qwen4/Qwen4-35B-A3B|Qwen4工具类型与tokenID合同]]。

来源：[BF16完整官方卡](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E2B-BF16)、[2GB官方卡](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Bolt-E2B-2GB)、[E4B博客](https://research.nvidia.com/labs/nemotron/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB/)、[E4B技术报告PDF仅链接](https://research.nvidia.com/labs/nemotron/files/NVIDIA-Nemotron-3.5-Bolt-E4B-4GB-Technical-Report.pdf)。


> 📊 相关可视化: [[nemotron_bolt_e2b_poster_zh.html|中文 Poster]]
