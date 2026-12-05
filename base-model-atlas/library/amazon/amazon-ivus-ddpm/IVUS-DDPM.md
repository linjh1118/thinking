---
title: "Porcine IVUS DDPM：小样本血管内超声无条件生成"
type: model-note
release: "2026-12（实际首日待核）"
year: 2026
url: "https://huggingface.co/amazon/ivus_ddpm_generation"
tags: [model-note, base-model, ivus]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-04
updated: 2026-12-04
---

> [!note] 2026-12-05运行依赖文档修订，非新权重
> 原卡明确最低依赖主要为Python3.10兼容；Python≥3.11建议Pillow≥13.0.0。仅归档当前官方说明，未安装或执行；首发日期和16样本验证边界仍待核。


# Porcine IVUS DDPM：小样本血管内超声无条件生成

> [!tldr]
> 一个从头训练的113.7M像素U-Net生成256²灰度猪血管IVUS。贡献更接近可追溯的专域生成基线与推理合同；只有16张生成样本的亮度/近邻检查，不能证明真实临床、跨设备或高保真分布覆盖。

> [!warning] 日期与资料不足
> 卡没有明确实际首发日，HF createdAt/lastModified不作发布日期，暂以12月归档并从确日表排除。已亲读完整模型卡；缺完整论文、FID/KID、读片研究和人体数据评价，未下载或运行权重。仅研究用途，不是获批临床生成系统。

## 模型与训练数据怎样定义

> [!tldr]
> 9次独立采集才是划分单位；D4增强不会产生更多独立受试对象或采集。

![手绘研究流程，示意图不是本轮合成或临床图](src/assets/handdrawn-method.png)

30MHz旋转导管的porcine IVUS，Open-H-RF的mosaic-nuevosono子集：9次in-vivo采集、1010帧。按采集7/1/1划成760训练、100验证、150测试，不随机把相邻帧打散。D4旋转/翻转用于训练，不更改独立采集数。数据CCBY4、权重Apache2、代码MIT各自适用。[S1]

U-Net通道128/128/256/256/512/512，六层级、16²注意力，113.7M参数。无条件像素扩散，不接受病变标签、分割图或解剖条件；输出不是已经带有可验证病理真值的数据增强题。

## v-prediction和采样时间必须匹配

> [!tldr]
> trailing与leading的调度差异会造成明显错误，不能把任意diffusers默认配置当等价推理。

训练v-prediction、cosine零终端SNR、EMA.9999。DDIM默认100步、eta0、trailing timesteps、不clip；步数需整除1000。40K更新、batch8约420epoch，AdamW1e−4、500warmup后cosine、clip1、dropout.1、BF16；A10G24GB约7.3小时为官方该次训练报告。

公开MONAI训练配置只在小网络端到端测试，不是原始113.7M权重的逐位复现。diffusers权重与脚本可等价推理的声明仍需受控误差验收；本文未执行trust_remote_code或下载模型。

## 有限验证到底说明什么

> [!tldr]
> 近邻比例.90来自16样本，不是无记忆证明。训练与测试亮度分布本身不同。

![官方16张DDIM100示例，不是本轮模型输出](src/assets/samples_ddim100.png)

|量尺|生成|真实对照|边界|
|---|---:|---|---|
|整图亮度均值|18.9|train17.6/test25.8|不能据均值判医学可用|
|FOV内亮度|28.1|前16张test37.6|小子集，不是全test|
|FOV外亮度|0.9|前16张test0.8|背景匹配不等于组织结构正确|
|最近邻记忆比例|0.90|n=16，seed0|没有大样本泄漏审计|

原卡全部表格：

| | Whole image | Inside field of view | Outside field of view |
|---|---|---|---|
| Generated (16 frames) | 18.9 | 28.1 | 0.9 |
| Real training frames | 17.6 | | |
| Real test frames | 25.8 | | |
| Real test frames (first 16) | | 37.6 | 0.8 |

## 对数据构建的判断与来源

> [!tldr]
> 只有先验证结构与标签一致性，合成图才可能用于下游训练；不能把视觉像真当成诊断真值。

应按动物/采集/设备隔离，增加多seed、样本量、频谱与伪影统计、真实外部集、近邻与成员推断分析；再用独立分割/测量任务检验是否增加真实泛化。未发布的早期epsilon模型曾过亮，是训练迭代背景，不作本次最终模型的竞争基线。当前没有FID/KID或reader study，不能补造。

来源：[S1官方完整模型卡](https://huggingface.co/amazon/ivus_ddpm_generation)。原卡、官方样例及来源SHA见src/retrieval_manifest.json；如后续找到明确发布公告，只更新日期原记录，不再新增一个家族。

## 相关研究与可视化

> [!insight]
> 固定模型版本、输入合同、外围工具、采样预算和最终状态验证，才能比较训练是否带来收益。以下只整理第一手材料，没有下载权重、执行远程模型代码或独立复测。

关联：[[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/LemonDecider-Preview|LemonDecider Preview]] · [[Topics/13_base_model/Google_Gemini/Variants/261204_MedGemma_2/MedGemma-2|MedGemma 2]]。比较的是证据边界与工作流，不把不同任务的分数直接相减。

> 📊 相关可视化: [[Topics/13_base_model/Amazon_Nova/Variants/2612_IVUS_DDPM/ivus_ddpm_poster_zh.html|中文 Poster]]
