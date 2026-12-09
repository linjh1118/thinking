---
title: "Magenta RealTime 3｜全双工音乐伴奏与提前预测"
type: model-note
release: "2026-12-08"
year: 2026
url: "https://magenta.withgoogle.com/magenta-realtime-3"
tags: [model-note, base-model, agent-training]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-09
updated: 2026-12-09
---

# Magenta RealTime 3：把现场演奏作为连续控制输入

> [!tldr]
> MRT3把音乐生成从“先写风格提示再播放”推进到**边听现场音频、边生成互补伴奏**。2.3B因果encoder–decoder以40ms帧持续工作，用320ms提前预测补偿采集、编码、推理和播放延迟。真正值得关注的是如何让自回归模型继续听别人，而不是只沿着自己的历史输出演奏。

> [!warning] 资料与验证深度
> 已亲读官方博客、HF原卡、Python A2A文档、硬件说明和配置源码；保存原始HTML/MD/代码及官方交互图源码。MRT2/3技术报告与完整定量评测仍是forthcoming，未虚构客观音质、人评胜率、消融、训练步数或端到端延迟实测。没有下载权重、安装App、录音或执行推理。

## 日期、任务与家族位置

官方博客明确标注**Dec8,2026并称today introducing**。HF公开publish事件为2026-12-07T21:28:37.620Z，换算北京时间**12月8日05:28**；仓库创建与lastModified都更早，均不作为首发。作为音乐专项支线登记，不在Gemini通用正代线上新增节点。

| 家族 | 控制方式 | 帧步长 | 主模型规模 | 官方运行定位 |
| --- | --- | --- | --- | --- |
| MRT1 | 文本/音频风格 | 2秒 | 760M / 220M | TPU/GPU |
| MRT2 | MIDI＋文本/音频风格 | 40ms | 2.4B / 230M | 本地Apple Silicon |
| MRT3 | **现场音频＋风格＋角色** | 40ms | 2.3B | 本地实时伴奏 |

这里的2.3B是流式LLM规模，不是包含MusicCoCa、SpectroStream在内的完整进程显存。MRT3不是语音ASR/TTS，也没有证据表明它是通用语音助手。HelloA2A是官方配套App；插件入口显示Coming Soon，不能把预告写成插件已验收。

![手绘：现场输入、条件编码与伴奏输出](src/assets/method_20261209.png)

## 架构：音频流如何进入自回归生成

| 组件 | 公开结构 | 作用 |
| --- | --- | --- |
| SpectroStream | 输入8层RVQ；输出12层RVQ | 波形与离散音频token互转 |
| MusicCoCa | 12个风格token | 将文字或音频例子映射到风格空间 |
| 因果编码器 | 10层，hidden3072 | 读现场音频、风格、角色与guidance条件 |
| temporal decoder | 10层，hidden3072 | 读自身过去输出，并cross-attend编码器 |
| depth decoder | 6层，hidden1024 | 每个时间帧内生成12个RVQ层token |

codec以25Hz工作，一帧40ms，解码为48kHz立体声音频。encoder与temporal decoder的自/交叉注意力各回看50帧、即2秒；多层传播后的最大感受野是过去输入40秒、过去输出20秒。**单层滑窗、模型感受野、可持续流长是三个量**，不能把2秒理解成全部记忆，也不能把持续流误称为无限全局注意力。

角色包括bass、drums、other及其组合，也可以masked。文本提示“flute”描述音色，不自动意味着角色就是bass或某条音轨。输入音频、风格与角色是并行条件；不是先把音频转文字，再调用一个文本音乐模型。

## 为什么提前320ms，怎样避免忽略现场输入

在第i帧生成输出xi时，只看现场输入到i−8帧；8×40ms＝320ms。这是**训练对齐中的提前预测与固定延迟预算**，不是生成一帧耗时320ms，也不是端到端低至40ms。官方推理管线将采集、编码、模型、解码四阶段流水化，使用约160ms，另外160ms容纳设备I/O与校准；这些是官方设计说明，未在本机测量。

普通teacher forcing给了模型很强的自身历史：上一小节已经暴露速度、和声和音色，模型可能主要依赖temporal self-attention，cross-attention退化。官方以互不重叠的stem对训练，并加入目标角色token，避免只模仿输入；再用两项训练机制提升对现场的响应：

- **decoder noise injection**：扰动自身解码历史，削弱完美teacher-forced轨迹的捷径。
- **Distance-Aware Dropout**：距离越远的历史生成帧，自注意力越可能被丢弃；现场输入cross-attention保持不动。推理时关闭dropout，不是在线随机丢听到的音符。

博客还观察到3072维残差流中的两个二维、近正交“时钟”子空间，分别跟踪输入和输出节奏。图示是机制可解释性证据，不能直接推出网络自带确定的节拍检测器、全部音乐流派都可靠，或训练机制已获完整因果消融验证。

![官方发布演示缩略图；是演示材料，不是本地性能结果](src/assets/official-hero.jpg)

## 训练、流式接口与硬件边界

训练沿用MRT2约7.1万小时、以器乐为主的stock music，用TPU、JAX、Sequence Layers。完整数据授权清单、筛选、优化器、训练步数、DAD概率函数、噪声参数与质量评测尚未完整披露；不能补成可复现配方。

| A2A参数 | 官方推荐起点 |
| --- | --- |
| temperature / top-k | 1.0 / 30 |
| style guidance | 1.4 |
| input-audio guidance | 0.6 |
| role guidance | 3.6 |
| style_rvq_levels | 6；后面的风格RVQ层被mask，None则保留12层 |
| forced_silence_sec | 0.0 |

Python `generate(track, style, role, state)`返回波形与A2AStreamState；把state传回可延续流，chunk之间允许改prompt、role、CFG。文档声称切块与一次输入整轨等价，并指出波形接口因codec编码器延迟会落后一帧；这与App利用提前预测补偿设备延迟属于**不同层次的接口说明**，不能合成“所有输入输出零延迟”。

实时运行使用C++/MLX、固定KV窗口、8bit量化和single-pass CFG蒸馏，将四路guidance推理合成一路。GitHub硬件表确认M2Max、M3Max、M4Pro、M5Max支持mrt3_base实时；M2Pro/M1Pro和列出的Air不支持实时。产品页写M2Max/M3Pro或更高，实际仍应按设备与推理后端验证；离线Python推理可用于Apple Silicon或NVIDIA GPU，不等于NVIDIA后端已验证实时I/O。

## 局限、研究判断与来源

代码Apache2.0，权重CC-BY4.0，附使用条款；输出不等于没有版权责任。以器乐为主，仍可能出现非词汇人声；流派覆盖与MRT1类似，歌词语义与歌曲长程规划不属于已证明强项。官方没有公开完整评测成绩，所以本笔记没有“超过某音乐模型”的排行榜。

> [!insight]
> 对Agent Training，最可迁移的想法是让训练显式制造“只依赖自身历史会失败”的情况，再要求模型持续使用外部观测。DAD是一个受控注意力干预，不等于给任意LLM加dropout就能解决工具反馈忽略；需要在真实交互轨迹、固定延迟预算和相同工具协议下验证观测使用率与恢复行为。

- [S1 Tech Blog](https://magenta.withgoogle.com/magenta-realtime-3)：首发、提前预测、训练机制与推理设计。
- [S2 HF Model Card](https://huggingface.co/google/magenta-realtime-3)：层数、输入输出、训练素材、报告待发状态。
- [S3 Official Source / A2A Guide](https://github.com/magenta/magenta-realtime/blob/main/docs/audio_to_audio.md)：流式state与接口条件。
- [S4 Official Repository](https://github.com/magenta/magenta-realtime)：硬件表、后端与App，不执行其中安装命令。
- [S5 前代报告，仅链接](https://arxiv.org/abs/2508.04651)：不能冒称MRT3新技术报告。
- 中文Poster：[[magenta_realtime3_poster_zh.html]]；相关：[[Topics/13_base_model/Cohere/Variants/261207_Transcribe_2/Cohere-Transcribe-2]]。
