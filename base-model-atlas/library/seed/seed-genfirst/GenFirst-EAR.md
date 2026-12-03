---
title: "GenFirst EAR：连续自回归分支现已开放"
type: model-note
release: "2026-08-29家族／2026-12-02权重开放阶段"
year: 2026
url: "https://huggingface.co/ByteDance-Seed/GenFirst"
tags: [model-note, base-model, seed, autoregressive, latent-model]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-03
updated: 2026-12-03
---

# GenFirst EAR：连续自回归分支现已开放

> [!tldr]
> 12/2官方提交明确新增EAR-L checkpoint与f16d16 VAE，纠正“EAR尚未公开”。与EiT需要冻结VAE后重训扩散先验不同，EAR的GMM给出精确归一化似然，联合训练得到的prior和VAE直接用于评价。这个区别决定训练成本和结果归因。

> [!warning] 本轮阅读与限制
> 已读当前HF卡、GitHub README、docs/EAR.md，以及generate/train源码的接口与配置相关片段；完整原训练实现未逐行审计、没有运行。原家族报告笔记仍保留A/B和guidance矛盾。权重只用HEAD核验200，未下载。代码MIT；权重CC BY-NC4.0，第三方组件另有非商业限制，不能称整个包可商用。

## 日期、开放物与家族关系

> [!tldr]
> 家族首次日期仍8/29。12/2是有明确新增文件提交支持的同族开放事件，不是把lastModified或发现时间改写为新正代。

![手绘对照：EiT与EAR是两种并列prior；非本次复测](src/assets/handdrawn-ear.png)

HF提交5a2fdd943c444e2b019cab922e0391bf8f9163c3，标题明确“Add GenFirst-EAR ImageNet-256 checkpoint and f16d16 VAE (#2)”，时间2026-12-02T05:27:30Z，即北京13:27。checkpoint与独立VAE的HEAD均200。它证明该阶段公开文件，不能倒推其他早期权重的首发日。

单.pt含model、EMA、VAE、discriminator及优化器状态，可用于采样/评测或恢复；独立VAE包用于重建评测。训练数据仍按ImageNet目录或HDF5合同，checkpoint不是diffusers pipeline，也不是可对话基座模型。

## 连续自回归与生成优先课程

> [!tldr]
> EAR-L在16维连续latent上作256位置的自回归密度建模；64分量GMM不是离散视觉token分类器。

24层、宽1024、16heads、2D RoPE、约312M；f16d16将256×256图压至16×16=256连续token。GMM的精确loglikelihood允许联合模型直接评价，无额外KL、无独立prior-only重训。该结论不能推广到EiT的surrogate denoising loss。

\[
\mathcal L=\mathcal L_{\ell_1}+\mathcal L_{\rm LPIPS}+0.1\mathcal L_{\rm GAN}+\lambda_p\mathcal L_{\rm GMM}-\lambda_h H(q_\phi(z\mid x)).
\]

两阶段从头训练VAE与prior：0–500epoch两个lambda为1.0，500–640为.25，恢复时保留模型/EMA/discriminator/optimizer状态。不是EiT的0.1→.01，也不是统一“十倍下降”。官方全局batch512，16GPU为示例，学习率按sqrt(batch/512)缩放；不能由此认定本次部署或实际耗时。

## 完整结果与采样口径

> [!tldr]
> gFID2.10属于带guidance的50K生成评价；无guidance为6.10。精确似然方便训练，不意味着生成质量在所有量尺上优于扩散分支。

| EAR-L 500+140 E2E epoch / ImageNet256 | gFID↓ | IS↑ |
|---|---:|---:|
| unguided：CFG0、var_scale1 | 6.10 | 138.4 |
| likelihood-ratio importance-resampling CFG1.5 | 2.10 | 246.7 |

| f16d16重建：验证集50K posterior mean | rFID↓ | PSNR↑ | SSIM↑ | LPIPS↓ |
|---|---:|---:|---:|---:|
| 联合从头训练VAE | 1.26 | 21.93 | .58 | .17 |

官方eval脚本按1000类每类50张生成50K，8GPU示例，使用adm_in256_stats与torch-fidelity；这是EAR文档专属合同。HF卡里通用“250步SDE+autoguidance”的段落来自扩散分支，不能套到EAR。低温var_scale.8是可选配置，不与var_scale1的表分数混用。EiT800epoch无guidance1.45、guided.969对应不同prior/VAE和训练预算，不能当控制变量比较。

## 研究判断与来源

> [!insight]
> 这次开放让“精确密度prior是否减少重训阶段”成为可复现的问题。应在相同VAE初始条件、总训练FLOPs、采样预算和guidance调参预算下比较EAR与EiT，并同时报生成、重建和单样本成本；只比最终FID会遗漏第二阶段训练与采样开销。

课程权重的变化应记录为优化路径，不把累计epoch当独立数据量。仍缺首次旧权重时刻、独立复测、完整训练数据配比、采样墙钟与不确定度。单.pt包含pickle对象，本文仅记录合同、没有加载。

- [S1 官方当前模型卡](https://huggingface.co/ByteDance-Seed/GenFirst)
- [S2 EAR官方说明](https://github.com/ByteDance-Seed/GenFirst/blob/main/docs/EAR.md)
- [S3 明确新增EAR的提交](https://huggingface.co/ByteDance-Seed/GenFirst/commit/5a2fdd943c444e2b019cab922e0391bf8f9163c3)
- [[Topics/13_base_model/ByteDance_Seed/Variants/260829_GenFirst/GenFirst|原家族报告精读]]

## 相关研究与可视化

> [!insight]
> 模型权重、调用它的工具协议、外围工作流和最终业务结果需要分别验收。发布与参数变化只能证明交付范围，不能代替同条件的训练前后比较。

关联：[[Topics/13_base_model/ByteDance_Seed/Variants/260829_GenFirst/GenFirst|GenFirst]] · [[Topics/13_base_model/Ant_Ling/Variants/2612_UBTree/UBTree-Family|UBTree]]。这些是方法对照，不暗示同一任务或可直接比较分数。

> 📊 相关可视化: [[Topics/13_base_model/ByteDance_Seed/Variants/260829_GenFirst/genfirst_ear_poster_zh.html|中文 Poster]]
