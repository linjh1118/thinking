---
title: "Nemotron Cascade 3：把环境规模转成Agent后训练收益"
type: model-note
release: "2026-12-18"
year: 2026
topic: "13_base_model"
status: read
html_tabs: true
tags: [model-note, base-model, official-source, agent-training]
created: 2026-12-19
updated: 2026-12-20
---

# Nemotron Cascade 3：把环境规模转成Agent后训练收益

> [!tldr]
> Cascade3最值得关注的是在同一个Nemotron3Nano基座上扩展Agent环境与任务，再用Cascade RL和MOPD后训练；它并没有宣称重做一代预训练基座。公开表支持部分代码任务优势，同时保留明显推理和跨协议弱项。

> [!warning] 首次公开日期
> 12/20原卡新加官方Blog链接，博客明确Published: December18,2026，未提供时区/小时。首发字段修正为官方日级12/18，不伪造北京时间小时；HF组织type=publish UTC12/18 23:09:44.782→北京12/19 07:09:44.782仅作为后续权重公开时刻，不能继续替代最早公告。建仓12/18 05:31:50Z仍不作发布证据。模型为专项支线，非Nemotron通用新正代。原卡、config、官方发布事件及结果图已归档；未找到新的完整技术报告链接，训练细节不足显式保留。

## 基座与方法定位

![手绘：相同基座、后训练、分协议验收](src/assets/handdrawn-20261219.png)

基座是NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16，与Cascade2相同。checkpoint index精确总参数31,577,937,344，约3B激活是型号口径，不是整个checkpoint只有3B。52层=23Mamba+23MoE+6attention，hidden2688，128路由专家每token选6个，另1shared；Q/KV32/2，词表131072。配置context1048576是容量上限，不是显存最低要求或满窗吞吐。

官方称近1M环境与任务，涵盖SWE、终端、前端、网络安全与3D创建；**环境与任务的合计描述不等于1M互相独立可运行环境**。采用CascadeRL与多领域on-policy distillation，但没有发布本轮分域采样、教师身份、reward、MOPD loss权重、调度阶段/步数和训练GPU预算。不能把Cascade2历史完整配方直接复制成3代已知事实。

## 推理与harness协议

SWE用mini-swe-agent2.1.0；terminal用mini-swe-agent2.4.6及ClaudeCode2.1.332。T=1/top_p=.95。它支持多个harness不表示每行都用同一个；本轮没有启动ClaudeCode、Opus或任何推理。运行示例vLLM≥.25.1、nano_v3自定义reasoning parser、qwen3_coder工具parser、MambaSSM cache float32；这些仅作为原始配置归档，不执行trust_remote_code。

ChatML边界，思考模式prompt以think开始，非思考模式为闭合空思考段。默认保留历史reasoning，truncate_history_thinking可移除最近用户前的assistant reasoning而保留最终回答；做多轮对照必须冻结该选项和工具模板。

## 完整结果与不领先的地方

![官方完整结果图](src/assets/official-benchmarks.png)

SWEVerified75.7低于InklingMini79.2与旧MuseGlimmer76；Multilingual73.1低于73.7；SWEProV1为59.4低于Qwen3.8的61.7。DeepSWE55.4低于Qwen4的61.8；Terminal4.1为18.5低于21.2。SWEProV2的95.3缺少匹配对手行，不能据此推断全域第一。

NL2Repo55.6高于表中Qwen4的51.7；CyberGym74.5与BrowseComp70.5也不是全套Agent成功率。Tau3为72.9低于75.5；GPQA84.8低于89.2，HLE无工具15.4低于表中Qwen3.8的30。原表MuseGlimmer-30B是旧命名，不能替换成本轮Glimmer1.5后宣称直接击败新模型。

## 对研究的启发与缺口

> [!insight]
> 同基座升级适合隔离“环境覆盖、反馈质量、蒸馏与计算预算”的作用；真正复现需要固定harness、工具协议和拒绝/超时分母，再做分域消融。公开卡不足以证明近1M规模本身造成全部收益。

许可证OpenMDW1.1，与旧Apache/其他NVIDIA许可不同，保留原链接。没有权重下载、厂商脚本执行、训练或独立bench；参数量来自元数据，性能来自原卡，不能称本轮实测。完整训练报告、数据与误差条仍缺。

## 完整官方表格

> [!tldr]
> 下列表保留全部已读原始数值与空缺，均为官方报告成绩，非本轮复测。不同协议和分母分别解释。

### Cascade3原卡表1

| Benchmark | Qwen3.6 35B-A3B | Qwen3.8 27B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B (loop) | Qwen4 35B-A3B | Nemotron-Labs-Cascade-3-30B-A3B |
| --- | --- | --- | --- | --- | --- | --- |
| Agentic Coding |  |  |  |  |  |  |
| SWE Verified | 73.4 | — | 76.0 | 79.2 | — | 75.7 |
| SWE Multilingual | 67.2 | — | 66.9 | 73.7 | — | 73.1 |
| SWE Pro V1 | 49.5 | 61.7 | 51.2 | — | — | 59.4 |
| SWE Pro V2 | — | — | — | — | — | 95.3 |
| SWE Pro V2 (Hard) | — | — | — | 77.9 | — | 79.2 |
| DeepSWE v1.1 | — | 42.2 | — | 48.2 | 61.8 | 55.4 |
| Terminal Bench 2.1 | 44.9 | 73.0 | 51.7 | 71.6 | 85.7 | 85.3 |
| Terminal Bench 4.0 | 0 | 3.3 | — | 5.6 | 19.9 | 19.1 |
| Terminal Bench 4.1 | 0 | — | — | — | 21.2 | 18.5 |
| NL2Repo | 29.4 | 42.3 | — | — | 51.7 | 55.6 |
| CyberGym | 38.5 | 73.6 | — | — | — | 74.5 |
| General Agent |  |  |  |  |  |  |
| BrowseComp | 66.0 | 70.5 | — | — | — | 70.5 |
| Tau3 | 67.2 | 75.5 | — | — | — | 72.9 |
| STEM & Reasoning |  |  |  |  |  |  |
| AIME26 | 92.7 | — | 94.7 | — | — | 93.8 |
| LiveCodeBench v6 | 80.4 | 90.3 | — | — | — | 84.2 |
| GPQA-Diamond | 86.0 | 89.2 | 83.5 | — | — | 84.8 |
| HLE (no tool) | 21.4 | 30.0 | 22.0 | — | — | 15.4 |

### Cascade3原卡表2

| Property | Value |
| --- | --- |
| Architecture | `NemotronHForCausalLM` (`nemotron_h`) |
| Total parameters | 31,577,937,344 (approximately 30B; checkpoint index metadata) |
| Activated parameters | Approximately 3B (model designation) |
| Layers | 52: 23 Mamba, 23 MoE, 6 attention |
| Hidden size | 2,688 |
| Routed experts | 128; 6 selected per token |
| Shared experts | 1 |
| Attention heads / KV heads | 32 / 2 |
| Vocabulary size | 131,072 |
| Model configuration context limit | 1,048,576 tokens |

## 官方来源与关联

- [官方原件 · Nemotron-Labs-Cascade-3-30B-A3B](https://huggingface.co/api/models/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)
- [官方原件 · README.md](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B/raw/main/README.md)
- [官方原件 · config.json](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B/raw/main/config.json)
- [官方原件 · nemotron-cascade-3-results.png](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B/resolve/main/fig/nemotron-cascade-3-results.png)
- [官方原件 · all](https://huggingface.co/organizations/nvidia/activity/all)

关联：[[Topics/13_base_model/Meta_Llama/Variants/261217_Muse_Realtime_Voice/Muse-Realtime-Voice|实时前台与后台协议]]；[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SoloSpec/SoloSpec|草稿核验与分母]]。

> 📊 相关可视化: [[cascade3_poster_zh.html|中文 Poster]]


## 12/20官方博客与首发勘误

[官方发布博客](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/)已亲读全文；Published为12/18日级、时区不明。技术报告仍明确will be released soon，并未补出完整训练配方。现有261219目录保留作最初归档路径，不代表首发日。近1M是环境与任务合计；博客未给独立新数表，原卡完整结果及弱项不变。


## 12/23官方资料修订

当前卡在官方对照表补入FrontierCode-AA2.0一行，完整新版原卡归档；不是新checkpoint。原12/18博客首发保留，不能混成FrontierCode其他版本。

[本轮原卡](src/updates/2026-12-23/model-card.md) · [官方模型页](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)。旧材料保留作历史，不将lastModified当新首发。
