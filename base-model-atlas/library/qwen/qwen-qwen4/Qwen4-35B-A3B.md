---
title: "Qwen4-35B-A3B：开放权重、混合注意力与真实工具协议"
type: model-note
year: 2026
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-05
updated: 2026-12-09
release-date: "2026-12-04（同族开放阶段）"
url: "https://huggingface.co/Qwen/Qwen4-35B-A3B"
tags: [model-note, base-model, official-source, agent-training]
---

# Qwen4-35B-A3B：开放权重、混合注意力与真实工具协议


> [!tldr]
> 35B-A3B是原Qwen4家族12月4日新增的开放尺寸，BF16/FP8合并，不增加一个主干代。核心结构是3:1线性/稀疏注意力、稀疏MoE、四路残差与额外n-gram表；“35B”不等于整个checkpoint总参数。工具schema和原生token编码也是模型合同的一部分。

> [!warning] 读取范围与冲突
> 亲读Qwen官方卡/README、config、tokenizer说明、官方完整结果原图及HF合作发布博文中结构和推理协议。未执行trust_remote_code、下载权重或调用API。原卡主体35B/激活3B＋ngram20B＋MTP2B，与HF合作文主体约35B/激活3.8B＋PLE20.5B/约56B总口径不完全一致；不强行合成一个“精确总量”。引用的Qwen3.8报告不是Qwen4完整新训练报告，训练混合/消融仍不足。

## 日期、家族与参数口径

> [!tldr]
> 官方Qwen4 README News明确2026-12-04权重开放，百炼上架日志同日；家族首次Preview2026-11-11保留。

![手绘：主体与附加表分开，原生协议不可省略](src/assets/handdrawn-35b.png)

原生text/image/video→text，Apache2。35B为language-body近似口径，另有约20B n-gram embedding与2B MTP组件；视觉encoder是否包含在某一统计分母未在该表说清。HF仓库自动57B与合作博客约56B也不直接当新规格。CPU/SSD卸载取决于实际引擎，20B表移出加速器不表示没有host memory、SSD或I/O代价。

## 结构的真实数据流

> [!tldr]
> 局部状态压缩与稀疏全局读取结合；稀疏度不等于所有token和所有上下文的固定加速倍数。

40层、hidden2048、padded vocab248320；10×[3 GatedDeltaNet→MoE＋1 QwenSparseAttention→MoE]。DeltaNet32V/16QK heads、128维；QSA Q16/KV2、256维、rotary64。小indexer4Q/1共享K、128维，把四token key平均成block，选择最多512block=2048selected tokens，末尾未满block额外最多三token。非“每次只看2048总上下文”，DeltaNet与residual仍承载历史状态。

MoE256 routed、选8，加1shared，FFN512。四路2048残差流经gate混合输入，每个流加入同一block输出但不同缩放；bottleneck256。第2decoder层的PLE含bigram/trigram hash表：各8lookups共16行，再门控/短卷积混合，约10M条目的近似计数与20B参数分母分开。1层MTP草稿有约2B参数，是否启用由引擎配置，不能把MTP速度当默认所有客户端性能。

原生1,048,576context不是最大生成长度，thinking推荐262144、answer推荐131072仍受总窗口和服务限制。视觉patch16×16，2×2合并为一个视觉token；video默认2FPS、相邻帧配对等来自processor实现，长视频限额与decode开销仍需实测。[S1–S4]

## Tokenizer与工具调用为何影响可比性

> [!tldr]
> 相同可见字符串不保证相同tokenIDs；工具参数保留字符串还是转数值，也依赖schema和解析器版本。

原生tiktoken＋Qwen4 Chat Encoding要求apply_chat_template tokenize=True，parse_assistant_response_ids区分content、reasoning与toolcalls。用户内容里的<think>按普通文本编码，assistant协议delimiter却是专用ID；compat Jinja即使渲染字符串相同仍可能不同tokenIDs，sanitize_control_tokens也不是完全修复。不要拿兼容模板输出作为训练原编码逐位等价。

compat response parser在测试Transformers5.24.0支持tools=按schema类型转换，string保留“75001”，integer才转换；旧5.13.0或无schema参数保留字符串，失败转换保留raw交下游验证。tool结果只有全text且每条有匹配显式tool_call_id才按assistant调用顺序排序；含媒体或未知ID保留原顺序，不能无条件重排导致媒体placeholder错位。这里的parse/ordering规则是公开合同，未执行远程代码验证。

reasoning_effort=xhigh/high/low/off，默认high、preserve_thinking=true；enable_thinking=false对应off。非off也可能直接回答。thinking采样1/.95/topk20，off .7/.8/topk20、presence1.5，比较时分别冻结。每轮thinking少不保证整个Agent任务时延低，重试和工具错误可能增加总成本。云API的内置tools/服务资格与开放权重能力分开。

## 全部官方成绩与弱项

> [!tldr]
> 官方12项原图全部保留；35B较旧27B有进步，但Terminal、FrontierCode、GPQA、Work360等仍落后Flash-Next。

![官方完整12项结果，图例与每组分母保持原样](src/assets/qwen-score.png)

|指标|Qwen4 35B|Qwen3.8 Flash-Next|Qwen3.8 27B|Inkling2 Mini|
|---|---:|---:|---:|---:|
|DeepSWE v1.1|61.8|58.7|42.2|48.2|
|TerminalBench4.1|21.2|24.2|5.6|5.6|
|FrontierCode-AA2|16.1|27.1|14.9|15.1|
|NL2Repo|51.7|48.1|42.3|41.8|
|Work360|42.9|43.7|37.1|30.4|
|APEX Agents1.1|59.0|61.0|47.5|50.9|
|AA Briefcase1.1 Elo|1486|1567|1391|1263|
|AutomationBench-AA|57.9|55.9|48.2|41.8|
|HealthBench Professional|47.4|34.8|29.8|45.7|
|GPQA|86.9|91.7|89.2|86.9|
|Chartography|27.8|24.6|27.8|22.1|
|VideoIndex|52.9|51.4|51.9|44.0|

Work360为内部评测；AA几项由ArtificialAnalysis提供、APEX来自Mercor，不能统称本轮同harness结果。Chartography min_pixels=4096×32×32；图像预算会影响比较。Briefcase为Elo不是百分成功率，HealthBench数值不是临床可用证明。未披露的竞品预算/采样不能凭图补造。

HF合作文的H200141GB、BF16＋低精度KV/MTP两草稿设置：vLLM单请求约330tok/s、TTFT90ms，64并发2660outputtok/s；SGLang约260、80ms、2180。这些是合作文该配置声明，非1M填满时吞吐，也非本轮实测；AppleM5 Q4草稿3的+22%属于另一套设置，不拼接成统一速度结论。

## 研究判断、旧入口与来源

> [!insight]
> 评测至少同时冻结编码器、视觉预算、reasoning、工具parser与总任务预算，再比较模型成功率和每成功任务成本。

可以固定官方任务harness，对原生encoder/compat、PLE卸载/MTP、short/1Mcontext做控制实验，分别记录字段类型错误、媒体对齐、吞吐尾延迟和长链工具失败。原生ID协议不兼容造成的退化应先诊断再归咎训练。HF的TRL cyber-defense adapter是使用范例，不是Qwen4原始后训练方法或本轮新checkpoint证据。

关联：[[Qwen4-Max-Preview|原Preview/Max服务合同与11月首发历史]]；[[Topics/13_base_model/NVIDIA_Nemotron/261015_Nemotron_3_5_Super_Bolt/Nemotron-Bolt-E2B|另一种OPD小模型路线]]。

来源：[S1官方卡](https://huggingface.co/Qwen/Qwen4-35B-A3B)、[S2官方README发布记录](https://github.com/QwenLM/Qwen4)、[S3原生Tokenizer协议](https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/README-tokenizer.md)、[S4官方config](https://huggingface.co/Qwen/Qwen4-35B-A3B/blob/main/config.json)、[S5 HF合作发布文](https://huggingface.co/blog/qwen4)。


> 📊 相关可视化: [[qwen4_35b_poster_zh.html|中文 Poster]]


## 2026-12-08 官方资料修订（非新正代）

> [!note]
> 两份35B-A3B BF16/FP8卡声明仅更新MTP辅助模块改善生成速度，主模型权重不变、质量预期不受影响；本轮无独立速度实测，不增正代或尺寸叶。百炼全球部署/缓存价/限流是服务变化；HappyWan仅证实12/7百炼上新，其底层族与原始首发待核，暂不当作新基座发布。

## 2026-12-09资料修订：MTP更新明确日期

12/9复核BF16/FP8卡，为既有MTP说明补上Update(2026/12/07)。卡仍明确主模型权重不变、只更新辅助预测模块；不新增12/7正代，也不把速度更新写成输出质量实测提升。
