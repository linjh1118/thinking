---
title: "GroovaScore · 四种音乐评估checkpoint"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, groova]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# GroovaScore · 四种音乐评估checkpoint

> [!tldr] 区分论文六维评测与四个音频打分器
> GroovaScore预测音乐美感，不生成音乐。音频checkpoint对人声输出5维、器乐4维；论文的歌词维度由独立文本模型评估，不能宣称音频模型会评歌词或会检测音频是否AI生成。

## 日期、型号与许可

论文v1 **2026-12-07**，v2 **12/10**；均是官方论文版本日级记录，不冒称精确公开时刻。HF组织权重publish UTC12/20 07:55:35.429→北京12/20 15:55:35.429，12/17建仓/修改不是最早公开。真人/AI、人声/器乐四checkpoint共族，独立收录音乐审美评估支线。

**GroovaScore Academic Research License只允许非商业学术研究，禁止商业使用和生产部署**；再分发需版权及完整许可。MuQ另有上游许可。权重开给研究者不等于任意商用，本轮原许可全文一并保存。

![手绘四路评分与边界](src/assets/handdrawn-groova.png)

## 基准与标注机制

10532 tracks：真人5335、AI5197，人声7844、器乐2688；这只是两个独立边际分布，不能误乘成四格相同大小。六维为歌词、旋律、编曲、演唱、混音、总体；器乐无歌词/演唱。原始人评1–5分、.5步长，模型输出连续值，不是精确测量所有文化下的普适美感。

487候选经规则训练/测试/专家参考筛到175标注员，35.9%通过。每曲3人独立评分并给不足的文字理由，任一维max-min≥1.5即整曲进入修订，初轮63.95%被标记。修订只看匿名同伴理由、不看别人分数，仍争议再专家裁决。这个设计试图区分标准误解与真实审美分歧；不能把一致性提高自动当审美真值更客观。

![官方标注流程](src/assets/official-stage1_independent_annotation.png)

## 模型与训练

9828个in-distribution tracks按真人/AI与人声/器乐分四组，组内按genre/generation system分层8:1:1训练/验证/测试。MuQ预训练音乐表征作主干，2A100、batch4、AdamW、CosineAnnealingLR、初始lr1e-4。歌词另用Qwen3.8-Max thinking，本轮未调用它；四音频权重不包含此文本评估能力。

## 分数与反例

AI人声Overall LCC/SRCC .86/.75，真人.79/.67；AI器乐.88/.89，真人.78/.76。真人器乐MAE .23更低于AI .29，但相关更低，提示预测可能向均值收缩，不能用低绝对误差单独判断排序更好。真人人声MAE .37高于AI .29；不要概括所有设置都小于.36，原文概述和具体数表的这一差别以明细为准。

OOD共13个人声系统每个32曲、6个器乐系统每个48曲，GroovaScore排序SRCC .9451/.9429；人声rank MAE .9231、器乐.3333。这是系统均分排序，不是单曲正确率94%。对手原尺度不同，只比较排序与相关，不将SongBench6分和GroovaScore3分当相同美感尺度。完整4张表（基准比较、track级、system级、反馈消融）在文末。

![官方系统排序](src/assets/official-GroovaScore_Ranking.png)

## 使用合同

使用者需指定`-s human|ai`与`-f vocal|instrumental`选择对应checkpoint，系统不自动判断源自真人还是AI。人声预测旋律/编曲/演唱/混音/整体，器乐少演唱；歌词单独评。保存每曲、两类平均三个JSON，文件名去扩展后须唯一；每次运行覆盖逐曲文件、追加平均文件，汇总时不可把重跑追加当新样本。

本轮仅归档原卡，不下载MuQ/评估器、不运行代码。论文数据来自内部语料和多生成器，原始版权和再分发许可不由评估器许可证自动覆盖。

> [!insight] 对Verifier数据的启发
> 原因盲分修订与专家仲裁可用于降低rubric误解，但仍需保留分歧和原始分数。用模型做reward前应检查来源/风格偏差、整体分的均值收缩和优化后的reward hacking，不能把高系统级排序相关直接当逐样本训练信号可靠性。

## 明确不足

文化/题材覆盖有限，整曲分缺时间定位，不独立评创意新颖性；评估器对真人音乐系统性退化。完整原始训练数据、长期迭代泛化与独立复测仍缺。相关：[[Groova-Music]]、[[ArmorOCR]]。

## 一手来源与离线归档

- [官方来源 1](https://arxiv.org/html/2612.11348v2) · [followup-groova-report.html](src/followup-groova-report.html)
- [官方来源 2](https://arxiv.org/abs/2612.11348) · [followup-2612.11348-abs.html](src/followup-2612.11348-abs.html)
- [官方来源 3](https://huggingface.co/inclusionAI/GroovaScore/resolve/main/LICENSE.txt) · [followup-groova-license.txt](src/followup-groova-license.txt)
- [官方来源 4](https://huggingface.co/inclusionAI/GroovaScore/resolve/main/README.md) · [card-inclusionAI--GroovaScore.md](src/card-inclusionAI--GroovaScore.md)


### 官方完整表 1

Table 1: Comparison of music aesthetic benchmarks across music diversity, aesthetic granularity, and annotation reliability.

| Benchmark | #Samples | Human / AI | Vocal / Inst. | #Dims | Lyric Dim. | Raters(N/k) | Adjudication |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AES-Natural(Tjandra et al., 2025) | 1,000 | 1,000 / 0 | – / – | 4 | – | – / 10 | – |
| SongEval (Yao et al., 2025) | 2,399 | ≈100 / 2,299 | 2,399 / 0 | 5 | – | 16 / 4 | – |
| MSAF-HiGIA (Lv et al., 2026) | 1,569 | 1,459 / ≈110 | 1,569 / 0 | 5 | – | 4 / 4 | Supplementary Expert Rating |
| SongBench (Wu et al., 2026) | 11,717 | ≤1​K / ≥10.7​K | 11,717 / 0 | 7 | – | 10 / ≥3 | Expert Secondary Review & Exclusion |
| MADB (Zhang et al., 2026) | 9,999 | ≥4.4​K / ≥2.8​K | ≈9​K / ≈1​K | 11 | – | 30 / 9–11 | Expert Secondary Review* |
| GroovaScore (Ours) | 10,532 | 5,335 / 5,197 | 7,844 / 2,688 | 6 | ✓ | 175 / 3 | Feedback Revision & Expert Adjudication |

### 官方完整表 2

Table 2: In-Distribution evaluation results across aesthetic dimensions on AI-generated and human-created music.

| Dimension | AI-Generated Music | AI-Generated Music | AI-Generated Music | AI-Generated Music | Human-Created Music | Human-Created Music | Human-Created Music | Human-Created Music |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Dimension | MAE ↓ | LCC ↑ | SRCC ↑ | KTAU ↑ | MAE ↓ | LCC ↑ | SRCC ↑ | KTAU ↑ |
| Results on Vocal Music: | Results on Vocal Music: | Results on Vocal Music: | Results on Vocal Music: | Results on Vocal Music: | Results on Vocal Music: | Results on Vocal Music: | Results on Vocal Music: | Results on Vocal Music: |
| Lyrics | 0.4702 | 0.7741 | 0.7726 | 0.5976 | 0.4492 | 0.7543 | 0.7565 | 0.5858 |
| Melody | 0.2855 | 0.8245 | 0.7051 | 0.5541 | 0.2998 | 0.6752 | 0.6269 | 0.4868 |
| Arrangement | 0.2887 | 0.8311 | 0.7113 | 0.5620 | 0.3093 | 0.7154 | 0.6228 | 0.4852 |
| Singing | 0.2975 | 0.8399 | 0.7129 | 0.5614 | 0.3933 | 0.7556 | 0.6904 | 0.5413 |
| Mixing | 0.2748 | 0.8457 | 0.7175 | 0.5666 | 0.3051 | 0.7322 | 0.6232 | 0.4817 |
| Overall | 0.2882 | 0.8585 | 0.7458 | 0.5935 | 0.3735 | 0.7852 | 0.6700 | 0.5268 |
| Overall (SongBench) | 0.6937 | 0.5315 | 0.4436 | 0.3099 | 0.6958 | 0.4240 | 0.3560 | 0.2600 |
| Musicality (SongEval) | 0.8486 | 0.6343 | 0.4896 | 0.3480 | 0.7170 | 0.3810 | 0.3441 | 0.2444 |
| Results on Instrumental Music: | Results on Instrumental Music: | Results on Instrumental Music: | Results on Instrumental Music: | Results on Instrumental Music: | Results on Instrumental Music: | Results on Instrumental Music: | Results on Instrumental Music: | Results on Instrumental Music: |
| Melody | 0.3116 | 0.8643 | 0.8613 | 0.7212 | 0.2721 | 0.7831 | 0.7652 | 0.6304 |
| Arrangement | 0.3240 | 0.8618 | 0.8567 | 0.7162 | 0.2806 | 0.7681 | 0.7287 | 0.6008 |
| Mixing | 0.3578 | 0.7743 | 0.7646 | 0.6138 | 0.2150 | 0.6526 | 0.6243 | 0.5070 |
| Overall | 0.2863 | 0.8826 | 0.8854 | 0.7485 | 0.2346 | 0.7818 | 0.7604 | 0.6364 |

### 官方完整表 3

Table 3: System-level ranking alignment with human experts on the OOD test set.

| Rank | System | Samples | Expert | GroovaScore | ΔRank | SongBench | ΔRank | SongEval | ΔRank |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Results on the OOD vocal test set: | Results on the OOD vocal test set: | Results on the OOD vocal test set: | Results on the OOD vocal test set: | Results on the OOD vocal test set: | Results on the OOD vocal test set: | Results on the OOD vocal test set: | Results on the OOD vocal test set: | Results on the OOD vocal test set: | Results on the OOD vocal test set: |
| 1 | Suno V5.5 | 32 | 4.3688 | 3.6126 | +1 | 6.4692 | +3 | 4.3335 | +4 |
| 2 | Suno V6 | 32 | 3.9281 | 3.5209 | +2 | 6.2841 | +5 | 4.3441 | +2 |
| 3 | Mureka V9.5 | 32 | 3.8906 | 3.7489 | −2 | 6.4105 | +3 | 4.2986 | +4 |
| 4 | Lyria 3.5 | 32 | 3.7125 | 3.4452 | +1 | 6.5109 | −1 | 4.3266 | +2 |
| 5 | Lyria 3 Pro | 32 | 3.6906 | 3.5701 | −2 | 6.6741 | −4 | 4.4118 | −3 |
| 6 | MiniMax V2.6 | 32 | 3.5500 | 3.4399 | 0 | 6.1918 | +3 | 4.1196 | +3 |
| 7 | StepAudio 3 Music | 32 | 3.5312 | 3.4159 | 0 | 6.5773 | −5 | 4.3797 | −4 |
| 8 | MiniMax-Music 3 | 32 | 3.4781 | 3.3722 | +1 | 5.9269 | +2 | 4.1465 | +2 |
| 9 | HappyShrimp 1.0 | 32 | 3.4500 | 3.3245 | +1 | 6.2309 | −1 | 4.5388 | −8 |
| 10 | YuE2 | 32 | 3.3531 | 3.3773 | −2 | 6.3229 | −5 | 4.2695 | −2 |
| 11 | ACE-Step 1.5 | 32 | 2.9469 | 2.7125 | 0 | 5.8279 | 0 | 3.7208 | 0 |
| 12 | LeVo | 32 | 2.5781 | 2.4528 | 0 | 5.5241 | 0 | 3.6478 | 0 |
| 13 | DiffRhythm 2 | 32 | 2.5156 | 2.1553 | 0 | 5.1123 | 0 | 3.5754 | 0 |
| MAE ↓ | MAE ↓ | MAE ↓ | MAE ↓ | 0.9231 |  | 2.4615 |  | 2.6154 |  |
| SRCC ↑ | SRCC ↑ | SRCC ↑ | SRCC ↑ | 0.9451 |  | 0.6593 |  | 0.5989 |  |
| KTAU ↑ | KTAU ↑ | KTAU ↑ | KTAU ↑ | 0.8462 |  | 0.4872 |  | 0.4615 |  |
| Results on the OOD instrumental test set: | Results on the OOD instrumental test set: | Results on the OOD instrumental test set: | Results on the OOD instrumental test set: | Results on the OOD instrumental test set: | Results on the OOD instrumental test set: | Results on the OOD instrumental test set: | Results on the OOD instrumental test set: | Results on the OOD instrumental test set: | Results on the OOD instrumental test set: |
| 1 | Mureka V9.5 | 48 | 4.1693 | 3.9079 | 0 | – | – | – | – |
| 2 | Suno V6 | 48 | 3.9219 | 3.7942 | 0 | – | – | – | – |
| 3 | Lyria 3 Pro | 48 | 3.9011 | 3.7731 | 0 | – | – | – | – |
| 4 | Stable Audio 3 | 48 | 3.0209 | 3.1025 | +1 | – | – | – | – |
| 5 | MiniMax V2.5 | 48 | 2.9245 | 3.1233 | −1 | – | – | – | – |
| 6 | ACE-Step 1.5 | 48 | 2.4167 | 2.5233 | 0 | – | – | – | – |
| MAE ↓ | MAE ↓ | MAE ↓ | MAE ↓ | 0.3333 |  | – |  | – |  |
| SRCC ↑ | SRCC ↑ | SRCC ↑ | SRCC ↑ | 0.9429 |  | – |  | – |  |
| KTAU ↑ | KTAU ↑ | KTAU ↑ | KTAU ↑ | 0.8667 |  | – |  | – |  |

### 官方完整表 4

Table 4: Comparison of annotation consistency and error metrics across different feedback configurations during the review process.

| Group | Feedback Configuration | Feedback Configuration | Feedback Configuration | Feedback Configuration | Feedback Configuration | Feedback Configuration | Stage 1 | Stage 2 | MAE | MAE | 𝚫MAE | 𝚫MAE | Krippendorff’s α | ICC(1,3) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Group | Rubric | Self-S | Self-R | Oth-S | Oth-R | LLM | Stage 1 | (Residual/Total) | Indiv. | Group | Indiv. | Group | Krippendorff’s α | ICC(1,3) |
| R1 | ✓ | ✓ | ✓ | × | × | × | 63 | 40/63 (63%) | 0.760 | 0.566 | −0.139 | −0.066 | −0.094 | −1.792 |
| R2 | ✓ | ✓ | ✓ | × | ✓ | × | 21 | 1/21 (5%) | 0.468 | 0.452 | −0.342 | −0.008 | +0.252 | +0.520 |
| R3 | ✓ | ✓ | ✓ | ✓ | ✓ | × | 49 | 6/49 (12%) | 0.442 | 0.374 | −0.293 | +0.007 | +0.277 | +0.577 |
| R4 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | 107 | 23/107 (21%) | 0.936 | 0.625 | −0.215 | −0.013 | +0.334 | +0.585 |

> 📊 相关可视化: [[Topics/13_base_model/Ant_Ling/Variants/261207_GroovaScore/groova_poster_zh.html|中文Poster]]
