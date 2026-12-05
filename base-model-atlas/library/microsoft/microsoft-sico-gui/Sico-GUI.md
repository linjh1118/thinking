---
title: "Sico-GUI：用纠偏轨迹与状态图推动七轮模型共演化"
type: model-note
year: 2026
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-05
updated: 2026-12-05
release-date: "2026-12-04"
url: "https://huggingface.co/microsoft/Sico-GUI-9B"
tags: [model-note, base-model, official-source, agent-training]
---

# Sico-GUI：用纠偏轨迹与状态图推动七轮模型共演化


> [!tldr]
> Sico-GUI最有价值的训练设计，是让当前策略的错误决定下一轮纠错、覆盖与能力数据，再在累计数据上继续SFT。四个尺寸同一Android专项；外部助手参与rollout，不能称完全自主在线自训练。9B三次均值45.4→61.5%，但轮次图R7是60.3%，两种统计分别保存。

> [!warning] 一手阅读与缺口
> 已亲读9B完整模型卡、四尺寸卡差异、Android单文件harness和system模板，以及平台技术说明中训练/评估的实现状态。Sico-GUI实证报告仅有PDF链接，本轮未读取报告正文；平台总报告不等于GUI实证报告。训练管线、助手身份/预算、验证任务隔离和完整受控消融未公开核实。未下载权重、调用推理或控制任何手机。

## 定位、日期与家族

> [!tldr]
> 四卡Release date明确4 December 2026；这是权重开放日，报告是否更早首次公开仍有缺口。

四个checkpoint基于对应Qwen3.5尺寸（0.8B、2B、4B、9B），共用本目录，不拆四个新代。卡写训练期截至2026年11月，不是11月首发证据；外部搜索出现12月1日报告tag，但本轮官方tag返回404，不能据二手索引把首日回填为12月1日。MIT与基础模型条款、代码依赖分别保留。

![手绘：有外部助手介入的数据—模型共演化；不是本轮实测](src/assets/handdrawn-method.png)

## 七轮训练如何形成有效数据

> [!tldr]
> 模型探索与数据选择耦合，但成功轨迹筛选和无辅助验证是两个不同关口。

当前策略在Android模拟器尝试训练任务；rollout assistant审查每个拟议动作，偏离目标时介入。trajectory evaluator认定成功的尝试中，assisted steps被抽成训练样本，执行错误再形成correction tasks。轨迹同时丰富每个app的State Machine Graph：页面、元素与已观察转移，进而生成coverage tasks和能力样本。

能力数据覆盖页面身份、描述、结构、图标身份与功能、元素定位、状态转移预测；这为策略补充低层视觉与动态理解，不能把所有提升都归于长轨迹。最终9B累计89,577条：74,228轨迹、15,349能力。累计条数不等于独立任务数或独立app数量。

9B LoRA rank16、α32，语言模型全部linear层适配，视觉encoder/projector冻结。每轮3epochs，共7轮；继承上一轮被选adapter，训练迄今累计全部数据。候选checkpoint在held-out validation task set上**无助手**评估后选择下一轮。8×H20、共4.5天是9B该次训练声明，不能外推其他尺寸或完整助手推理成本。

![官方原始双循环图：SMG生成任务和能力数据，累计SFT回到模型](src/assets/sico-method.png)

平台technical_report §5.2明确SFT/RL管线及权重更新未包括在开源版本；§6 Evaluation Loop仍planned；默认ExperienceRunner传ground_truth=None。公开系统中的经验记忆与此处已训练的GUI权重是不同产物，不能从平台愿景推断完整训练/归因系统可直接复现。[S1–S4]

## 推理协议与实际执行边界

> [!tldr]
> 每步只有system＋当前任务/历史摘要＋截图的一次请求；动作执行由ADB完成，status不是环境验证。

公开sico_gui.py每步截图转RGB JPEG质量85，原始大小；max_tokens16384、temperature0、thinking=true。它从文本提取summary和tool_call JSON，只累积简短summary，不传整段历史截图/思考。默认50步，每次执行后sleep5秒，因此不能把单次forward时延当整任务速度。

模板要求think→summary→tool_call三个XML块，恰一JSON动作。坐标范围[0,1000]，执行端按width/height映射像素。支持click、double_tap、long_press、drag、input_text、home/back、scroll、wait、keyboard_enter、answer/status。scroll的语义与手指方向不同；input_text走adb shell input text，仅ASCII。模型声称complete/answer会终止脚本，公开单文件脚本没有自动调用AndroidWorld环境成功判定。

卡的架构context262144与serve示例max-model-len65536分别标注；报告成绩vLLM0.24.0/Transformers5.12.1。此harness是推理示例，不等于整套116任务官方评分协议已归档/复跑。真实业务中的发送、购买、账号操作仍须独立授权和最终状态验证，不能沿用模板“无人干预”口号绕过权限。

## 全部尺寸成绩与图表冲突

> [!tldr]
> AndroidWorld116任务，最终checkpoint与base各三次均值；没有置信区间或跨平台泛化证明。

|型号|Qwen3.5 Base %|Sico-GUI %|原表Δ百分点|
|---|---:|---:|---:|
|0.8B|12.4|29.0|+16.7|
|2B|12.1|41.1|+29.0|
|4B|37.4|54.3|+17.0|
|9B|45.4|61.5|+16.1|

0.8B和4B显示值相减与原Δ有0.1差别，可能涉及四舍五入，但原始未舍入值缺失，保留原表、不自行改数。9B轮次曲线R7标60.3而非最终表61.5；卡只称selected checkpoint of each round，没有解释两者统计关系，不能混称同一三次均值。R5还出现回退，不画成单调收益。

![官方9B七轮图，R7=60.3%；不要与表格61.5%合并](src/assets/sico-rounds.png)

## 对Agent Training的判断与来源

> [!insight]
> 最值得复现的是“当前失败→任务分布→数据→策略”的闭环，而不是把assistant辅助成功率与最终独立成功率混成一个指标。

固定AndroidWorld官方harness版本与环境状态，分别比较等预算的静态SFT、只增加轨迹、只增加SMG能力数据、完整循环；报告训练/验证/测试app与任务隔离，助手型号和调用量、人工修正量，以及每条可用轨迹成本。测图元素定位、动作执行、成功检测和失败恢复，不能只看最终均值。公开资料未证明助手质量不影响训练目标，也未证明七轮仍持续改善或真实手机跨app泛化。

关联：[[Topics/13_base_model/Alibaba_Qwen/261111_Qwen4/Qwen4-35B-A3B|Qwen4的原生工具协议]]；[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_FailureGen_YAM/FailureGen-YAM|失败相关数据不等于有效失败标签]]。

来源：[S1官方9B卡](https://huggingface.co/microsoft/Sico-GUI-9B)、[S2官方harness](https://github.com/microsoft/Sico/tree/main/evolution/model-evolver/sico-gui)、[S3系统模板](https://github.com/microsoft/Sico/blob/main/evolution/model-evolver/sico-gui/prompts/system.j2)、[S4平台技术说明§5.2/6](https://github.com/microsoft/Sico/blob/main/docs/technical_report.md)、[GUI技术报告PDF，仅链接未读](https://github.com/microsoft/Sico/blob/main/docs/papers/sico-gui.pdf)。


> 📊 相关可视化: [[sico_gui_poster_zh.html|中文 Poster]]
