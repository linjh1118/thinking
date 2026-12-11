---
title: "LongCat-AudioDiT2：统一 AR / NAR 的无配对后训练与少步蒸馏"
type: model-note
date: 2026-12-10
created: 2026-12-11
updated: 2026-12-11
url: "https://github.com/meituan-longcat/LongCat-AudioDiT2"
tags: [base-model, specialist, release-watch]
status: read
---

# LongCat-AudioDiT2：统一 AR / NAR 的无配对后训练与少步蒸馏

> [!tldr] 判断
> 重点是把 NFT 质量优化和 DMD 少步蒸馏放在同一套语音后训练中，并同时支持 AR 与 NAR。2-step 的吞吐收益很明确，但说话人相似度有损失；“更快且质量不变”不是这张结果表支持的结论。

## 首发与 family

官方 HF 组织 publish 事件给出 NAR 3.5B 于 12/10 03:07:08.649 UTC，AR 2.5B 于 03:07:13.867 UTC，即北京时间 11:07。采用首次取得的真实 publish，而不是仓库创建 / lastModified。未认证比该事件更早的公开公告，后续发现应回溯修正。两架构、NFT / DMDR 子目录是同一次 AudioDiT2 family；不是多个基座正代。前代 LongCat-AudioDiT 是历史背景，不因这里新增 v2 而改日期。

一手材料：[官方 README](https://github.com/meituan-longcat/LongCat-AudioDiT2)、[AR 卡](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B)、[NAR 卡](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-NAR-3.5B)。[技术报告 PDF](https://github.com/meituan-longcat/LongCat-AudioDiT2/blob/main/LongCat-AudioDiT2.pdf) 仅链接，正文未读。

## 核心机制

![统一训练与推理的手绘解释](src/assets/audiodit2-mechanism.png)

给定文本和参考语音，NAR 的 CFM 一次处理整段，AR 的 BCFM 分块生成。输出 24 kHz 单声道语音；文本和参考音频不是一组必须逐句配对的监督样本。后训练从独立文本池与参考音频池抽样，按奖励优化；这不意味着基座预训练不需要数据，也不意味着训练完全无监督。

NFT 从 16-step APG teacher / policy 轨迹提升质量；DMD 学会少步近似。DMDR 将两者联合，公开 NAR preset 先做 1,000 步 DMD 再并入 NFT，实际 schedule 可配。必须区分 teacher 采样步数、训练迭代数与最终两步推理，不能把 1,000 写成推理步数。

![官方联合训练架构](src/assets/audio2-architecture.png)

## 数据、奖励与源码执行契约

训练采用 PEFT LoRA，冻结基座 DiT、文本编码器和 WavVAE；导出时将 policy EMA（若有）合并进 FP32 HF 权重。奖励函数每个候选需返回有限标量。示例拼音奖励使用中文 Paraformer，以 PER 为零给二值通过，也有时长奖励。优化 CER / WER 的可识别性未必改善自然度和声音身份，不能把识别器分数当作全部音质。

亲读 `audio2-train.py` 和 `audio2-nar-dmdr.json`，没有运行。示例默认基于前代 v1 1B，不等于复现论文 2.5B / 3.5B；更换基座、奖励或 rollout 采样必须重新记录。保存发生在请求训练步数完成时，resume 包含优化器、EMA 和步数，`--steps` 表示追加步数；采样 seed / 输入的新抽取也影响续训是否逐样本可重现。公开脚本支持自定义奖励，但它本身不证明任意领域奖励有效。

## Seed-TTS 完整官方表

下表忠实保留 README 所列基线、缺值和所有 family 变体。CER / WER 越低越好，SIM 越高越好；缺值不填零。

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
| Model | RTFx ↑ |
| --- | ---: |
| F5-TTS | 7.49 |
| ZipVoice | 8.36 |
| Qwen3-TTS | 0.89 |
| VoxCPM2 | 2.50 |
| LongCat-AudioDiT2-AR-2.5B-2step-dmdr | 11.46 |
| LongCat-AudioDiT2-NAR-3.5B-2step-dmdr | **33.62** |
| --- | --- | --- |

RTFx 是在单张 H800、Seed-TTS ZH、LoRA 附着条件下的吞吐；不是首包时延。NAR 33.62 / AR 11.46 相较各基线的倍率不同，不能把宣传的 7–20× 写成对所有基线统一成立。例如相对 F5 的 7.49，NAR 为约 4.49×，AR 为约 1.53×。

NAR NFT 的英语 WER 1.31、SIM 0.808；NAR 2-step 的 WER 仍 1.31，但 SIM 降为 0.735。AR NFT 到 2-step，英语 WER 从 1.76 改为 1.58，而 SIM 从 0.786 降为 0.701。中文困难集 NAR 2-step CER 4.72 最好，同样不能抹去声音相似度损失。

## 可用性与不足

权重和代码标注 MIT，捆绑 UMT5 继续遵守 Apache-2.0，不把总仓许可证覆盖所有上游数据。中文 / 英语是当前卡明示范围，未据此扩写多语覆盖。缺 PDF 报告正文、完整训练原始数据和独立主观听评；论文大模型的完整配置对应关系也未验证。

> [!insight] 对 Agent Training 的启发
> 这是“可自动验证的奖励 + 蒸馏预算”的具体取舍：应固定质量约束后测吞吐，而非先选两步再找奖励支持。语音 Agent 可把内容正确、声音身份、自然度、首包与持续吞吐拆开，避免单一识别器奖励诱导易识别但难听的语音。这里没有做本地训练或听测。

## 阅读与材料边界

本笔记由本轮亲读官方卡、博客、报告 HTML/TeX 与有关源码后整理。数字是官方报告值，未下载权重、安装依赖、运行厂商代码或进行付费推理；没有本地复现成绩。原始文件和校验和保存在同级 `src/`，PDF 只保留官方链接。手绘图是方法解释，不能替代官方实验原图。

> 📊 相关可视化：[[Topics/13_base_model/Meituan_LongCat/Variants/261210_LongCat_AudioDiT2/longcat_audiodit2_poster_zh.html|中文 Poster]]
