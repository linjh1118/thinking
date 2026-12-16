---
title: "ReaSyn v3：从Edit Flow回到单一自回归路径模型"
type: model-note
release: "2026-12-16"
year: 2026
url: "https://huggingface.co/nvidia/NV-ReaSyn-142M-v3"
tags: [model-note, base-model, nvidia, specialist]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-16
updated: 2026-12-16
---

# ReaSyn v3：从Edit Flow回到单一自回归路径模型

> [!tldr]
> v3 的公开变化是移除v2的Edit Flow，保留轻量encoder-decoder自回归路径表示，并改进KV缓存/BF16推理。官方没有披露v3数值增益；当前HF目录只见卡片，没有权重，不能写成已可下载运行。

> [!warning] 日期与可得性
> 卡片Release Date为12/16，HF publish UTC12/15 23:01:48→北京12/16 07:01:48。11/5开发提交不作发布。亲读原卡、公开仓库README、分支列表和元数据；默认代码仍reasyn_v2，main抓到的是历史v1内容，没有确认v3代码分支。未下载PDF/模型或执行化学推理。

## 任务接口与结构

> [!tldr]
> 它预测抽象的分子路径序列，结果需要外部规则与实验验证，不是已成功的合成方案。

![手绘仅解释模型与核验边界，不含可操作化学步骤](src/assets/handdrawn-reasyn-20261216.png)

142.9M参数，encoder6 /decoder10层，hidden768、16heads、FF4096。输入SMILES最多192token，输出路径表示最多256token。CoR路径可按top-down或bottom-up遍历；精确目标不可满足时可提出可合成analog，analog必须另标，不能算目标完全命中。

v2是AR+Edit Flow，v3改为单一AR。轻量KV-cache与BF16属于推理路径变化，没有公开确定倍数，不能写成“提升若干倍”或架构简化必然提升质量。

## 训练和评测披露到哪里

> [!tldr]
> 模板/构件库、测试集名称和量级有披露，v3成功率、显著性和完整训练步骤没有。

卡列115个SynFormer templates与211220个Enamine US Oct2023构件，训练token落在1B–10T分类桶，不是精确训练账单。测试列ChEMBL1000与EnamineREAL1000，没有v3各项数值成功率或与v2同条件对照。

公开关联论文2509.16084的历史v1题目Rethinking…、后续Exploring…版本是路径模型研究沿革，不等于新v3独立实验。旧README中的500k步/16A100、1kRL或v2 EditFlow训练都不归到v3。保存历史原件用于追溯，正文明确版本。

## 可得性、许可与使用边界

> [!tldr]
> “模型卡已公开”与“模型权重和v3代码都可运行”是三个不同状态。

本轮HF元数据siblings只有README和.gitattributes，没有权重文件；downloads0不能单独证明从未有人下载，但当前目录不能证明可得。默认仓库为reasyn_v2，分支表没有v3，不据此断言永久不开放，只记录检查时状态。代码Apache2与模型NVIDIA Open Model License分别核对，不从代码许可推出权重许可。

路径模型输出只是研究候选；结构合法、规则可执行、实验可实现和安全性是不同关卡。本笔记不提供具体反应物、操作条件或实验步骤。

## 研究判断与后续验收

> [!insight]
> 精简生成过程能降低部署复杂度，但需要冻结构件库、模板、遍历方向、输出预算和失败定义再比较质量。analog命中、目标命中、语法失败、规则失败应分别统计，不能用一个成功率盖住。

后续只在v3权重与代码实际可得后验证接口，再做同条件v2/v3对照；目前不启动推理。参数小、公开卡完整和独立性能证据是不同维度，当前资料不足以达到GLM/Kimi完整训练报告的深度，已显著保留缺口。

## 官方来源与关联

> [!tldr]
> 下列为一手材料；本地src保留原件与来源映射，报告PDF只链接，不下载正文。

- [candidate-nvidia--NV-ReaSyn-142M-v3-card.md](https://huggingface.co/nvidia/NV-ReaSyn-142M-v3/raw/main/README.md)
- [candidate-nvidia--NV-ReaSyn-142M-v3-metadata.json](https://huggingface.co/api/models/nvidia/NV-ReaSyn-142M-v3)
- [candidate-nvidia--NV-ReaSyn-142M-v3-commits.json](https://huggingface.co/api/models/nvidia/NV-ReaSyn-142M-v3/commits/main)
- [new-reasyn-readme.md](https://raw.githubusercontent.com/NVIDIA-BioNeMo/ReaSyn/main/README.md)
- [github-reasyn-metadata.json](https://github.com/NVIDIA-BioNeMo/ReaSyn)
- [official-publish-evidence.json](https://huggingface.co/organizations/nvidia/activity/all)

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/261216_ReaSyn_v3/reasyn_v3_poster_zh.html|中文 Poster]]


- [历史关联报告 · 非v3独立实验](https://arxiv.org/abs/2509.16084)
