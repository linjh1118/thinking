---
title: "ASENA-VLN：固定策略权重与可演化机器人工作区"
type: model-note
release: "2026-09（方法月份；checkpoint首发日待核）"
year: 2026
url: "https://huggingface.co/nvidia/asenavln-4b"
tags: [model-note, base-model, nvidia, navigation, embodied-agent]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-03
updated: 2026-12-03
---

# ASENA-VLN：固定策略权重与可演化机器人工作区

> [!tldr]
> ASENA 的自改进对象是 Coding Agent 的代码、技能和经验，不是在线更新 VLN 权重。ASENA-VLN-4B 是可选导航工具：把指令与稀疏视觉历史变成局部 waypoint，再交给独立检查、操作者批准和控制器。模型分数和整套工作区反复练习的收益不能混合。

> [!warning] 日期和实验缺口
> 已亲读 HF README、独立 MODEL_CARD、官方项目页正文及相关静态脚本。方法报告为 9 月，当前 checkpoint 的实际首次公开日没有闭合；12/2 UTC 的仓库创建仅线索，不计本日发布。报告正文未精读，只保留链接。未下载权重、执行机器人或独立复测。

## 输入输出合同与家族定位

> [!tldr]
> 基座是 Qwen3-VL-4B-Instruct，实际总参数 4.44B；新增 1343 个导航 token，不是一个新的通用语言模型正代。

![手绘系统关系：可选 VLN 与其他工具并列，独立检查与批准后才执行](src/assets/handdrawn-method.png)

| 合同 | 已知内容 | 常见误读 |
|---|---|---|
| 输入 | 指令 JSON goal / quality=5；当前图像及至多 7 张稀疏历史图，共至多 8 帧 | 不是连续完整录像 |
| 摄像机 | 720×720，水平 FOV120°，高度0.88m | 改视角后不保证可迁移 |
| 视觉 token | 最多4096；后期观察分配更多 | 与8192总序列预算分开 |
| 总 token | 8192 combined cap | 不可套用通用基座更长上下文 |
| 新词表 | 660 trajectory + 683 pixel-goal =1343 | 不等于1343个动作 |
| 输出 | pixel goal + heading，或 fallback action / pg_stop；最多8个累计 body-frame x,y,yaw 位姿 | 并非直接电机控制 |
| 解码 | greedy，最多48个新 token | 不是无约束自然语言计划 |
| 运行 | BF16、Transformers4.57.1；必须匹配 processor 和 token decoder | 9.67GB磁盘大小不是峰值显存 |

官方独立卡给出的验证硬件是 A100 80GB；它不能证明最低部署显存。NVIDIA 单向非商业许可和上游 Qwen 的 Apache2 条件分别适用，不能将上游许可推广至新权重或训练语料。

## 数据构建与局部导航评测

> [!tldr]
> 37,549,503 是可用训练样例池，不是实际消费量，更不是独立图像总数。val_unseen 名字也不自动构成未见场景保证。

池由28,421,932 navigation windows 与9,127,571 QA 组成。R2R、RxR、ScaleVLN 轨迹与其他 QA 来源合成训练合同；团队生成的 reasoning 使用 GPT5.1，这是官方记录的数据来源，本次未调用。采样、窗口重叠和实际训练消费量应另记。验证为20K val_unseen windows，但部分 ObjectNav / 基础导航源包含 val_unseen 场景，因此有场景重叠风险。

| 单策略局部验证 | 官方值 | 解释 |
|---|---:|---|
| R2R 评测 episodes | 100 | 小样本，不代表完整 benchmark |
| Success rate | 69.0% | 该策略/配置下成功 |
| SPL | 64.90% | 成功并考虑路径效率 |
| Oracle success | 76.0% | 轨迹曾接近目标，不是实际终止成功 |
| Navigation error | 3.049m | 越低越好 |
| 训练验证 loss | 0.39066 | 不等价于现实导航成功率 |

三张官方历史观察用于说明帧采样，保留原图，不当作本次机器人执行证据。

![官方历史观察早帧](src/assets/history-0.jpg)
![官方历史观察中帧](src/assets/history-1.jpg)
![官方历史观察末帧](src/assets/history-2.jpg)

## 系统演化实验为什么不能与69%直接相减

> [!tldr]
> 项目页用反复出现的100个任务、10轮回放衡量“经验累积后的工作区”，不是把同一个导航策略从69%训练到98%。

16个并行、独立私有工作区尝试工具代码和技能，再合并、测试、裁剪。基础模型和导航策略权重固定。物理动作通过独立安全检查与操作者批准，不能从动画推断完全无人监督。

| 项目页整套系统（带VLN） | 初始成功率 | 演化后 | 口径 |
|---|---:|---:|---|
| R2R | 72% | 98% | 100个反复出现任务，10轮 |
| RxR | 65% | 89% | 同类反复练习设置 |
| Claude Sonnet5工具调用减少 | 59.2% | 62.5%（另一任务） | R2R / RxR，不能相加 |
| GPT6 Astra工具调用减少 | 46.9% | 51.0%（另一任务） | R2R / RxR |

这些百分比没有给出全新任务冻结测试、随机种子和置信区间，不能作通用记忆迁移结论。项目页的脚本是图示动画与回放索引，不是训练或评测 harness；没有运行其代码。

## 对 Agent Training 的判断与来源

> [!insight]
> 它提出了一个有价值的对照轴：同一冻结模型，在无记忆、经验文档、可执行技能、共享合并四种条件下，用冻结新任务测成功率与总工具成本。这样才能区分“工作区变好”和“模型学会”。并行尝试还须计算全部候选成本，不能只报最终一条成功路径。

建议锁定相机标定、历史采样、token codec、controller和任务预算，记录越界、拒绝动作、人工批准次数；数据隔离按场景而不只按轨迹名。缺少完整报告精读、首次权重公开时刻、真机长尾统计与受控工作区消融，当前结论限于官方卡与页面。

- [S1 HF 模型页](https://huggingface.co/nvidia/asenavln-4b)
- [S2 独立 MODEL_CARD](https://huggingface.co/nvidia/asenavln-4b/blob/main/MODEL_CARD.md)
- [S3 官方项目](https://research.nvidia.com/labs/gear/asena/)
- [S4 方法报告：链接，未精读全文](https://arxiv.org/abs/2609.39207)

## 相关研究与可视化

> [!insight]
> 模型权重、调用它的工具协议、外围工作流和最终业务结果需要分别验收。发布与参数变化只能证明交付范围，不能代替同条件的训练前后比较。

关联：[[Topics/13_base_model/ByteDance_Seed/Variants/260829_GenFirst/GenFirst|GenFirst]] · [[Topics/13_base_model/Ant_Ling/Variants/2612_UBTree/UBTree-Family|UBTree]]。这些是方法对照，不暗示同一任务或可直接比较分数。

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/2609_ASENA_VLN/asena_vln_poster_zh.html|中文 Poster]]
