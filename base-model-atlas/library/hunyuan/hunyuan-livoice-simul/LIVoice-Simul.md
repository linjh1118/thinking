---
title: "LIVoice-Simul：流式翻译中的等待策略与语音双路径"
type: model-note
release: "2026-12-15"
year: 2026
url: "https://huggingface.co/tencent/LIVoice-Simul-4B"
tags: [model-note, base-model, hunyuan, specialist]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-16
updated: 2026-12-16
---

# LIVoice-Simul：流式翻译中的等待策略与语音双路径

> [!tldr]
> LIVoice-Simul 把“什么时候开始译”和“译成什么”放进同一 Thinker，再让文本语义及隐藏状态共同驱动 Talker。1920ms 是默认输入块，不是全链首音承诺；4B 只命名 Thinker，公开元数据中的整个系统约 6.318B。

> [!warning] 发布与材料边界
> 官方 HF publish 北京 12/15 14:09:47，首次发布日按 12/15。HF 网页模型卡可公开阅读，但 raw README / commits 返回401；没有登录、接受 gate 或下载权重。亲读公开网页卡、GitHub README、LICENSE 与三张图。Technical Report 只提供 PDF，遵照约定仅保留链接，训练数据、损失与完整配方不足。

## 从声音到文本与语音

> [!tldr]
> 流式声学感知、语言决策、语音合成是不同模块，不能把4B当成系统参数总数。

![手绘概念图；文字由Thinker生成，图右为两类交付的汇总，非由vocoder生成文本](src/assets/handdrawn-livoice-20261216.png)

Voxtral Mini 4B Realtime 2602 的 audio tower / projector 接入 Thinker Qwen3.5-4B；后者约4.21B、32层，24 Gated DeltaNet +8 attention、hidden2560。Dual-Path Gating Bridge 把语言隐状态与语义路径送往基于 Qwen3-0.6B 架构的 Talker（约0.47B、28层），再经 CosyVoice3 Flow / HiFT 输出24kHz语音。声纹来自 CampPlus 与源说话人声学条件，不能据此推断可任意使用他人声音。

![官方系统架构](src/assets/architecture.png)

输入按640 /1280 /1920 /2560ms分块，默认1920。Thinker 选择 WAIT 或 WRITE，不是每块都必须翻译。中英方向采用 argmax 策略，其余方向 WRITE 阈值0.2；不能把0.2写为所有方向的统一门限。

## 十个方向与实际服务接口

> [!tldr]
> 四语言不等于十二个有向组合；发布支持五对语言，日语与韩语之间未列入。

中文、英文、日文、韩文涵盖中英、中日、中韩、英日、英韩，双向共10方向。README 的离线文件示例虽然分块读取整段输入，但在句尾一次性合成语音；它不能证明真实会话中持续输出音频。

WebSocket 实时路径按100ms输入16kHz mono PCM16，每帧3200字节；模型聚合到默认1920ms再判断。输出是24kHz mono PCM16。ready 应在 CUDA Graph 预热后返回；默认一GPU一会话，实际 slot、并发、断流与取消行为均需服务实测，本轮没有启动服务。

## 结果：首音、质量与计算口径

> [!tldr]
> 官方 FLEURS 比较有本地计算时延与云端端到端时延的不对称，不能直接当同硬件性能排行。

![官方FLEURS全局结果](src/assets/fig1-fleurs-overview.png)

对手快照标2026-11-03，不能写成截至今日所有产品的实时榜单。中英方向4B首音中位数4.369s，其他8方向4.808s。Qwen在10方向的COMET质量最高；本模型质量高于GPT、低于Qwen，在7/10方向比GPT更早开始。这是图表里的质量—时延取舍，不是全指标领先。

![官方分方向图，保留弱项及对手缺测](src/assets/fig4-fleurs-by-direction.png)

GAP 为每100字符的秒数，越低越好；4B在韩语1.464最好，Qwen在中英日更优。Seed仅给中英2.4967 /0.7761，不能把其缺失方向填零后参加总平均。LIVoice 本地计算感知计时与竞品网络+服务器端到端计时不同，4.369s不是所有部署可复现的承诺。

## 训练、许可与研究判断

> [!insight]
> 可以把 WAIT/WRITE 当可训练策略，在同一源音频、分块预算和服务条件下共同测首音、译文稳定性、漏译、COMET与语音可懂度；只追首音容易提前猜测，应该保留修订代价与说话人授权。

未读PDF报告，不能补出预训练小时数、SFT/RL配方、损失权重、数据泄漏控制或训练成本。引用中出现0.6B与4B不证明独立0.6B公开发布，本Atlas合并该专项族。

仓库标Apache2.0，但LICENSE另含EU不适用/不面向使用的文字及上游组件约束，须连同原文核对，不能只依据首页标签断言所有地域/组件均无额外边界。本笔记不作法律结论。系统训练、跨语言声音迁移和真实并发尚未独立验证。

## 官方来源与关联

> [!tldr]
> 下列为一手材料；本地src保留原件与来源映射，报告PDF只链接，不下载正文。

- [new-livoice-page.html](https://huggingface.co/tencent/LIVoice-Simul-4B)
- [new-livoice-readme.md](https://raw.githubusercontent.com/Tencent/LIVoice-Simul/main/README.md)
- [new-livoice-license.md](https://raw.githubusercontent.com/Tencent/LIVoice-Simul/main/LICENSE)
- [candidate-tencent--LIVoice-Simul-4B-metadata.json](https://huggingface.co/api/models/tencent/LIVoice-Simul-4B)
- [official-publish-evidence.json](https://huggingface.co/organizations/tencent/activity/all)

> 📊 相关可视化: [[Topics/13_base_model/Tencent_Hunyuan/Variants/261215_LIVoice_Simul/livoice_poster_zh.html|中文 Poster]]


- [官方报告 · PDF仅链接](https://github.com/Tencent/LIVoice-Simul/blob/main/docs/LIVoice-Simul_Technical_Report.pdf)
