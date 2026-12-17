---
title: "LongCat-AudioDiT2：统一 AR / NAR 的无配对后训练与少步蒸馏"
type: model-note
html_tabs: true
date: 2026-12-10
created: 2026-12-11
updated: 2026-12-17
url: "https://github.com/meituan-longcat/LongCat-AudioDiT2"
tags: [base-model, specialist, release-watch]
status: read
---

# LongCat-AudioDiT2：统一 AR / NAR 的无配对后训练与少步蒸馏

> [!tldr] 判断
> 最有价值的结论是“先改善教师，比只在蒸馏时加奖励更重要”。AR 的时长奖励和 Self-Forcing 分别处理奖励投机与历史分布偏移；两步学生更快，但说话人相似度下降。一部分快速客观分数会掩盖单步声音伪影。

## 首发与 family

官方 HF 组织 publish 事件给出 NAR 3.5B 于 12/10 03:07:08.649 UTC，AR 2.5B 于 03:07:13.867 UTC，即北京时间 11:07。采用首次取得的真实 publish，而不是仓库创建 / lastModified。未认证比该事件更早的公开公告，后续发现应回溯修正。两架构、NFT / DMDR 子目录是同一次 AudioDiT2 family；不是多个基座正代。前代 LongCat-AudioDiT 是历史背景，不因这里新增 v2 而改日期。

一手材料：[官方 README](https://github.com/meituan-longcat/LongCat-AudioDiT2)、[AR 卡](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-AR-2.5B)、[NAR 卡](https://huggingface.co/meituan-longcat/LongCat-AudioDiT2-NAR-3.5B)。[技术报告 HTML v1](https://arxiv.org/html/2612.16022v1) 已于 12/17 亲读方法、算法、全部四表与消融；[报告摘要与版本](https://arxiv.org/abs/2612.16022) 和 [PDF](https://github.com/meituan-longcat/LongCat-AudioDiT2/blob/main/LongCat-AudioDiT2.pdf) 保留官方链接，不抓 PDF。报告显示 12/10，尚未取得比 HF 首发更早的确证时间，因此日期保持原值。本轮补充精读不是新发布。

## 从 NAR 到分块 AR：为什么需要两种后训练修复

![已有手绘机制解释，不作为实测证据](src/assets/audiodit2-mechanism.png)

NAR 使用条件流匹配，一次为整段连续语音 latent 预测速度场，每个 DiT block 用 cross-attention 对齐文本。AR 不是把音频离散成语言 token：它去掉 cross-attention，把文本前置，再把连续语音切成等长块，施加块因果 mask。训练时拼接文本、干净历史与带噪块，每块独立采样噪声时间；推理逐块 Euler 去噪，把已生成块放入 KV cache。AR 参数更少正来自 cross-attention 的移除：小档 0.75B 对 1B，大档 2.5B 对 3.5B，不能据参数差直接判断架构优劣。

![报告 Figure 2：BCFM 训练与推理](src/assets/report-bcfm.png)

AR 还需自己决定何时结束。报告为 WavVAE 的近标准高斯 latent 设计一半 +1、一半 −1 的 `<EOP>` 帧，保持零均值、单位方差，同时区别于真实语音。训练末尾补 EOP 至整块，推理任一帧与模板的 L1 距离低于默认 0.2 即停止。这个终止阈值与下文时长容忍度 0.2 含义不同。

分块 AR 原本需顺序解多个 ODE，约多出块数倍计算，少步蒸馏因此是实时化的关键；RTFx 仍是吞吐，不是第一包时延。

## diffusionNFT：正负样本和时长投机

NFT 是 Negative-aware Fine-Tuning。它不计算扩散模型的难解 likelihood，不直接套离散 LLM 的 policy gradient；以旧采样策略和当前策略的线性组合构成隐式正策略与负策略，奖励归一到 [0,1]，分别加权速度回归误差。梯度包含靠近旧策略的正则项与奖惩项。旧策略用 EMA 更新，β 越大通常更稳但更慢；不能把组内标准化就称为原版 GRPO。

报告奖励包括 WER/PER、说话人 SIM、UTMOS、DNSMOS，各先归一后相加，再按组均值/标准差归一并裁剪。中文把目标文本与 ASR 结果轻度规范化、转换为带声调拼音，以 PER=0 给二值通过。同音异字可以等价，但声调仍区分；数字读法归一不意味着任意数学语义等价。

NAR 同组样本长度预先给定；AR 可自主延长，说得异常慢反而更易让 ASR 识别正确，因此奖励上升也可能使听感变差。时长奖励先用参考音频时长 × 目标文本长度 / 参考文本长度估计目标时长，再检查生成时长是否落在 ±20% 内。它需要参考文本的对应长度，不能当作任意无转录音频都可套用的保证。

![报告 Figure 3：有无 duration reward 的分布，官方原 SVG](src/assets/report-duration.svg)

Figure 3 是分布图，没有给置信区间或人听胜率；它支持抑制异常拉长，不证明所有音质问题已解决。

## D-DMD、Self-Forcing 与联合优化的实际近似

DMD 匹配学生输出分布与教师分布的反向 KL，用冻结教师估计 real score、交替更新的 fake model 估计学生分布；不是逐条蒸馏配对教师答案。采用 D-DMD 将分布匹配与 CFG 项分开，前者全时间采样，后者只在学生尚未解决的噪声区间采样，默认 guidance scale 4.0。

AR 如果一直用干净真值历史训练，会与推理时自己的不完美历史错位。Self-Forcing 让学生在自己生成的历史上训练，每块随机一个时间步保留梯度，写入 KV cache 前 detach，避免沿所有块反传。这是截断梯度与内存/稳定性的取舍，并非对整条轨迹无偏求梯度。

![报告 Figure 1：统一 DMD + diffusionNFT 后训练](src/assets/report-overview.png)

Algorithm 1 的顺序是生成一组学生样本、用 stop-gradient 样本训练 fake model、冷启动后解码并计算奖励、对全组计算 D-DMD 与 NFT、更新学生和 EMA 采样策略。默认联合权重 NFT=1.0、DMD=0.1。DMD 先冷启动，已有开源 NAR preset 为 1,000 个优化步；它不是推理去噪步数。

严格的 off-policy NFT 应由旧策略采样，而联合实现直接复用当前学生的样本，依赖 EMA 旧策略接近当前策略来节省双重采样。这是明确的分布近似，不应宣传为完全严格的同一采样协议。逻辑上维护 teacher、student、fake、sampling policy 四份角色，但用一份冻结全参底座加三个 LoRA adapter 降低显存；adapter 覆盖 DiT attention 与 FFN 线性投影。

## 数据与复现契约

| 阶段 | 报告公开内容 | 不能替代的缺口 |
| --- | --- | --- |
| 预训练 | 中英内部语音 100K 小时，扩大模型时扩到 1M 小时 | 原语料与完整预训练复建不公开 |
| 后训练 | 900 条内部困难文本，含复杂读音、重复词、code-switching；随机抽参考音频 | 无配对目标语音，不等于预训练无数据；900句未在本文验证为开放全集 |
| 音频 | 24 kHz，训练最长裁到 60 秒 | 不把裁剪长度当产品最大生成长度 |
| 模型 | NAR 1B/3.5B、AR 0.75B/2.5B | 小档研究消融不是本轮独立首发 SKU |
| 训练 | 先 NFT 强化 teacher，再 DMDR 学生；组大小16，默认2步；小/大 LoRA rank128/256 | 示例默认前代1B，不能称已复现2.5B/3.5B |
| 优化 | AdamW β1=.9、β2=.95；冻结底座、文本编码器与 WavVAE | 论文说明不足代替完整配置、seed、训练资源与数据版本 |
| 评分 | CER/WER、SIM、UTMOSv2、DNSMOS；单H800 Seed-ZH测RTFx | 除UTMOSv2外仍与奖励重叠；不是独立全维度听评 |

亲读已归档 `audio2-train.py` / `audio2-nar-dmdr.json`，本轮不运行。保存、resume、EMA 合并与追加步数沿原脚本契约，公开代码能力不等于论文全流程已复现。MIT 权重/代码与上游 UMT5 的 Apache-2.0 分别保留，不能据仓库许可证替所有训练数据授权。

## 报告完整 Table 1：可识别性与声音身份

以下完整保留 GT、所有基线、四种尺寸及三个阶段。基线部分由历史文献引用、部分由作者测量，不能当作本轮同一代码全部重测。缺失值保持缺失。

| Model | ZH CER (%) ↓ | ZH SIM ↑ | EN WER (%) ↓ | EN SIM ↑ | ZH-Hard CER (%) ↓ | ZH-Hard SIM ↑ |
| --- | --- | --- | --- | --- | --- | --- |

所有四个学生的 SIM 都低于对应 NFT teacher。大 NAR 英语 WER 保持1.31而SIM .808→.735；大 AR 英语 WER 1.76→1.58而SIM .786→.701。困难中文 NAR 4.72 的好分不能抵消声音身份退化。

## 报告完整 Table 2：音质、自然度与速度

| Model | #Params (LoRA附着) | ZH UTMOSv2 ↑ | ZH DNSMOS ↑ | EN UTMOSv2 ↑ | EN DNSMOS ↑ | RTFx ↑ |
| --- | --- | --- | --- | --- | --- | --- |

表内 NFT/DMDR 参数数包含未合并 LoRA，例如3.5B底座显示3.8B，2.5B显示2.9B。合并后无需这些附加矩阵，不把测量时附着参数数误报为新基座尺寸。速度也在附着条件下测量，不能凭合并宣称已实测更高吞吐。

7–20× 是对各自原始预训练版本：小NAR 117.64/6.03≈19.51×，大NAR 33.62/3.53≈9.52×，小AR 14.26/2.03≈7.02×，大AR 11.46/1.31≈8.75×。对F5-TTS 7.49，两个大模型仅约4.49×与1.53×；这些分母不能混用。没有提供首包P95、并发服务压测或本轮独立音频测量。

## 消融：教师质量是主因，单步客观分数有盲区

Table 3，Seed-ZH，比较 DMD/DMDR × 原始/强化教师：

| 训练 | 教师 | CER (%) ↓ | SIM ↑ | UTMOSv2 ↑ | DNSMOS ↑ |
| --- | --- | --- | --- | --- | --- |

使用强化教师的纯 DMD（CER1.30、SIM.778）比原始教师上 DMDR（1.41、.753）更好，支持“先改善教师”。同一强化教师下 DMDR 的 CER/SIM 稍优，但 UTMOSv2 3.19 低于纯DMD的3.20，不能说联合方式所有指标最好。这一结论局限于该消融，不是所有蒸馏任务普遍定律。

Table 4，NAR3.5B步数比较：

| Steps | CER (%) ↓ | SIM ↑ | UTMOSv2 ↑ | DNSMOS ↑ | RTFx ↑ |
| --- | --- | --- | --- | --- | --- |

两步较四步RTFx约1.89×，但UTMOSv2 3.29→3.19下降。一步RTFx62.79、CER1.16看似好，SIM跌到.704，作者实际听到明显伪影；UTMOSv2/DNSMOS仍略高于16步预训练，说明代理分数不足以覆盖听感。人工听辨只是报告说明，未披露N、盲测胜率或置信区间，不能改写成统计显著人评。

报告额外说明：教师与步数消融中的3.5B两步DMDR质量分使用修正后的“按prompt语速缩放”推理时长；其他消融保留原始运行。因此完整保留这条协议注释，不能把表格小差值当无条件公平对照。

## 对 Agent Training 的判断与剩余缺口

> [!insight] 奖励不是结论，分布匹配也不保证保留所有能力
> 语音AR的“故意说慢”是可观测的奖励投机：内容评分变好，任务体验变差。应把内容正确、声音身份、时长、伪影、首包与吞吐分别设约束。教师消融进一步提示：先验证teacher自身提升，再比较在蒸馏阶段额外加奖励的边际收益；同源奖励指标与独立感知评测分开。

本轮已关闭“新报告没有全文精读”的缺口，补齐三张报告原图、四张完整实验表和Algorithm1解释。仍缺内部预训练语料、900句完整获取核验、大模型完整配置与独立主观听评；未下载权重、调用模型、安装依赖或运行厂商代码。没有把12/17资料补全计为新模型或另一个发布日期。

## 阅读与原件

模型卡/README/训练代码与本轮报告原始HTML、原图和哈希均在同级 `src/`。本笔记由Codex亲自阅读一手原件后撰写；PDF只保留链接，所有分数均为官方报告值，手绘为机制解释而非实验图。

> 📊 相关可视化：[[Topics/13_base_model/Meituan_LongCat/Variants/261210_LongCat_AudioDiT2/longcat_audiodit2_poster_zh.html|中文 Poster]]
