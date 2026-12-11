---
title: "VGR-Searcher：视觉约束图合成、工具验证与搜索 Agent 训练"
type: model-note
date: 2026-11-26
created: 2026-12-11
updated: 2026-12-11
url: "https://arxiv.org/html/2611.35691v2"
tags: [base-model, specialist, release-watch]
status: read
---

# VGR-Searcher：视觉约束图合成、工具验证与搜索 Agent 训练

> [!tldr] 判断
> VGR 的关键不是增加视觉问答题量，而是把“必须看图”和“必须组合约束”写进构题过程，再用真实搜索验证题目和训练轨迹。收益既依赖数据，也依赖读图助手、工具服务和终局评分器；不能只归因于 9B 权重。

## 时间与收录

arXiv v1 提交于 2026/11/26 07:38:40 UTC（北京 15:38），v2 为 12/8；12/10 06:14:55 / 56 UTC 官方 HF 组织才出现 SFT / RL publish（北京 14:14）。以早期公开技术报告沿革收录，权重开放作为 12/10 的阶段更新，不能写成 12/10 才首次提出方法。arXiv 提交时间不是精确公告时刻，尚未取得更早项目公开公告的独立时间证明。

[报告 v2](https://arxiv.org/html/2611.35691v2)、[版本记录](https://arxiv.org/abs/2611.35691)、[官方源码](https://github.com/meituan-longcat/VGR-Searcher)、[SFT 卡](https://huggingface.co/meituan-longcat/VGR-Searcher-9B-SFT)、[RL 卡](https://huggingface.co/meituan-longcat/VGR-Searcher-9B)。卡正文很短，方法来自报告而非对卡标题的推断。

## 构题：先让视觉条件不可替代

![构造与训练的手绘机制](src/assets/vgr-mechanism.png)
![官方构造和验证流程](src/assets/vgr-method.png)

文本 Wikipedia 图包含约 762 万实体 / 2.65 亿边，视觉图约 189 万实体 / 513 万 caption links。顺序结构串联实体关系；分支结构让两组条件 C1、C2 各有至少两个候选，交集只留一个答案。移除任一视觉条件后必须仍有多个可能，防止文本捷径。视觉线索用语义相关图，而非在题面暴露名字。

这种唯一性是在构造候选池中检查，不是证明全网只有一个答案。构题先做联合修订，再最多四轮缩窄；13 个领域中，无工具盲答就正确的题会被剔除。构造器知道目标答案以检查可解性，正式解题 Agent 看不到这些构题标签。

## 验证轨迹：何谓可训练

teacher 首次之后最多再试三次、使用同一上下文且不额外给纠错反馈；测试没有这类多次重试。工具有效性控制把正确 teacher 轨迹中的无效调用占比 40.1% 降到 9.8%，不是任务成功率从 40.1% 提到 90.2%。SFT 最终保留 1,984 条完整、长度不超过 128K tokens 的轨迹。teacher 为 DeepSeek V4.1 Flash 1017，监督其推理、工具调用与最终答案，题面和工具观测只作为上下文、不计 loss。

RL 使用另 4,196 题，先采四条仅保留有 1–3 条正确的题；与 SFT 数据分离。从 SFT 权重用 verl GSPO，每题 8 rollout、32 groups 一个更新，共 77 更新。Qwen2.5-32B-Instruct 对最终回答判断正确 / 错误 / 未作答，终局奖励 1 / 0；基础设施或 grader 失败从组统计与 loss 排除，不冒充模型错误。

## 工具与预算也是被评估的系统

七工具是 Search、ScholarSearch、ImageSearch、VisualSearch、ImageRead、ImageZoomIn、LinkReader。读图 / 读网页的辅助模型为 Qwen3.6-35B-A3B，换它会改变观测；不能称全部结果是 9B 单模型无外援完成。

RL / 评测上下文为 262,144，保留 10K tokens 给强制 final-answer prefill。该前缀不计 loss；预算耗尽仍不能有效结束、或前缀后继续调工具的情况按协议处理为失败。异步长搜索可跨越参数更新，逐 token importance weights 修正 rollout / train policy 差异，每次更新同步权重。

## 十基准主结果与消融

![官方十基准完整主表，包含闭源与专用 Agent](src/assets/vgr-main-results.png)

| 阶段 | 同 harness 十基准均值 | MMSearch-Plus | MM-BrowseComp | BrowseComp-V3 |
|---|---:|---:|---:|---:|
| Qwen3.5-9B 基座 | 48.3 | 见完整官方表 | 见完整官方表 | 见完整官方表 |
| VGR SFT | 66.2 | 52.0 | 47.5 | 50.0 |
| VGR RL | 68.9 ± 0.77 | 55.5 | 48.2 | 52.0 |

主表 RL 的十项依次为 88.3、71.6、83.4、90.4、87.0、45.4、55.5、48.2、67.3、52.0；SFT 为 85.7、70.3、80.8、88.2、83.8、42.3、52.0、47.5、61.9、50.0。官方图保留基准名称、所有对照和符号；* / † 的历史报告值、不同 harness 与本次同协议值不能混称复测。Kimi K3.1 Pro 均值 78.5，仍高于 68.9；BrowseComp-V3 对旧专用模型的 14.7pp 优势不等于超过全部通用大模型。

与相同 teacher / harness 的其他构造数据比较，固定题数的混合结构比对照高 4.6 / 10.4 / 9.0pp，但题数匹配不等于训练 token 或轨迹成本完全匹配。顺序与分支混合对三基准比更好的单结构分别只高 0.1 / 0.2 / 0.7pp，不能夸成普遍巨大协同。用 RL 数据继续 SFT 得 53.5 / 45.9 / 48.3，RL 为 55.5 / 48.2 / 52.0；三次运行方差应一起看。

RL 平均奖励 0.432→0.603，同时 turns 63.5→75.9、tool calls 143.4→174.7；34.1% 的预算失败率降到约 1%。学会利用预算不代表调用更省钱。文本搜索 BRIGHT / DeepSearchQA 等也有进步，DeepSearchQA 54.2 仍略低 Neos 54.3。

## 限制与研究判断

公开权重与构造流程能支持进一步核查，但全网唯一性、外部检索可重复性、teacher/grader 偏差与数据污染不能仅靠现有表消除。本轮没有复现工具服务、训练和评分。报告 v2 / 官方卡版本已保存；完整数据资产仍应按官方许可逐项确认，不以仓库开放等同所有网页可任意训练。

> [!insight] 可迁移实验
> 先固定 teacher、工具和 token 预算，分别去掉视觉不可替代检查、分支交集检查、工具有效性过滤，测题目可解性和真实 Agent 提升，再测试 RL 是否增加有效证据而不是纯粹延长轨迹。这能把构题质量、轨迹质量和 policy learning 的贡献拆开。

相关：[[Ant_Ling/Variants/261117_Invoker_Render/Invoker-Render|用可执行状态约束生成内容]]；[[NVIDIA_Nemotron/Variants/2610_ACARe/ACARe|让检索理解搜索上下文]]。

## 阅读与材料边界

本笔记由本轮亲读官方卡、博客、报告 HTML/TeX 与有关源码后整理。数字是官方报告值，未下载权重、安装依赖、运行厂商代码或进行付费推理；没有本地复现成绩。原始文件和校验和保存在同级 `src/`，PDF 只保留官方链接。手绘图是方法解释，不能替代官方实验原图。

> 📊 相关可视化：[[Topics/13_base_model/Meituan_LongCat/Variants/261126_VGR_Searcher/vgr_searcher_poster_zh.html|中文 Poster]]
