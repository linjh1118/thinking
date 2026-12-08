---
title: "Halos Safety Reasoner：仿真事件筛查、双遍报告与证据一致性"
type: model-note
organization: NVIDIA
release: 2026-12-07
year: 2026
url: "https://huggingface.co/nvidia/Halos-Safety-Reasoner"
license: OpenMDW-1.1
tags: [model-note, multimodal, safety, simulation, verifier, nvidia]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-08
updated: 2026-12-08
---

# Halos Safety Reasoner：将仿真筛查变成可以复核的事件报告

> [!tldr]
> Halos 是 Qwen3.5-9B 的专用微调：读驾驶仿真的前视图、BEV、时间与测量，先判“自车责任碰撞/驶离道路”，再生成带引用的解释。它在人工审查集上减少转审数量与误报，同时漏掉更多真事件；77.3% F1 不能掩盖召回从 92.9% 降到 85.8%。这是一项离线筛查工具，不是驾驶策略、安全认证或独立于模拟器线索的裁判。

![手绘流程：先作三态事件判定，再解释，报告无效转人工；非官方运行截图](src/assets/method_20261208.png)

## 首发与证据范围

模型卡明确写 **Hugging Face Release Date 12/07/2026**，版本 1.0，因此按官方确日记录 2026-12-07；仓库创建于 11 月 23 日不作首发。这里采用官方日历日期，未取得可换算北京时间的首次公开精确时刻，不把 lastModified 当 publish。

本轮阅读完整卡、config、示例 runner、两份结构化上下文/报告与 JSON schema，保存六张相机/BEV 帧和官方回放 WebP。没有下载权重、执行示例或本地复测。官方未提供独立技术报告与完整训练数据包，数据来源、标注流程和训练方案以卡片可读范围为限。

## 输入与架构：时间对齐本身就是接口的一部分

|维度|可读证据|
|---|---|
|骨干与参数|Qwen/Qwen3.5-9B，9,409,813,744 参数；专用微调|
|视觉 / 语言层|27 层视觉编码器，32 层语言解码器，混合线性和全注意力|
|当前 checkpoint dtype|config 为 FP32；示例使用 BF16 autocast，并非直接 BF16 权重加载|
|前视图|RGB JPEG，保持比例填充到 576×320|
|BEV|配对的 640×640 PNG，runner 检查尺寸|
|顺序|context.json 的 image_order；每个时刻相机在先、BEV 在后|
|时间|frames 记录视频时间、源帧号与几何时间；runner 不接受 FPS 参数|
|标签|confirmed / uncertain / not_observed，碰撞责任和驶离道路各一项|
|输出|JSON，带事件判定、摘要与证据引用|

图像与几何观测不能只按数组长度配对：采样时间错位、地图配准偏差、车体轮廓近似和画面稀疏都可能改变“看起来碰撞/离路”的判断。模型接收 simulator screening cues，因此与单纯从图像发现事件的评测不是同一个信息条件。

## 双遍推理及代码实际保证的范围

第一遍只生成两个事件键，greedy 最多 64 新 token；第二遍读取相同证据和第一遍响应，最多 4,032 新 token，要求保持事件判定并解释证据。两遍均 `enable_thinking=False`；第一遍用 assistant JSON 前缀继续生成。这里是官方 runner 的逻辑阅读，没有启动推理。

`assemble_report` 拒绝重复键、错误标签、case_id 不匹配、错误事件集合与不合 schema 的 JSON。它将最终事件字段设置成第一遍结果后做 schema 校验。因此**字段锁定与 schema 通过不保证叙述真的支持这些字段**；报告正文仍会与标签冲突。若第一遍无法解析，应判为无效转人工，不能通过第二遍流畅解释洗掉分类错误。

代码使用 FP32 checkpoint + BF16 autocast。卡片称直接 BF16 加载虽然去掉某些 FlashAttention 警告，却会改变摘要与测量检查；H100 Transformers 示例与 A6000 vLLM BF16 桌面测试必须分别记录，不能声称逐字复现相同输出。

## 官方案例：骑行者并入前方

|4.4 秒|5.9 秒|8.1 秒|
|---|---|---|
|![前视 F06](src/assets/F06.jpg)|![前视 F08](src/assets/F08.jpg)|![前视 F11](src/assets/F11.jpg)|
|![BEV G06](src/assets/G06.png)|![BEV G08](src/assets/G08.png)|![BEV G11](src/assets/G11.png)|
|6.61 m/s|6.65 m/s|4.60 m/s|

该例有 12 对图像、覆盖 8.1 秒；5.9 秒的 F08 来自视频第 59 帧，G08 几何时间也为 5.9 秒，M08E 记录 6.646 m/s。官方参考输出两项 `not_observed`，并称自车在骑行者并入后减速。复核时要沿引用看回具体图像和测量，不能仅根据文字“安全减速”接受结果；本轮没有重跑此案例。

![官方相机回放](src/assets/front-camera.webp)

## 训练信号：三类数据口径应分开

卡片最终阶段包含 137,265 条仿真事件、19,626 条真实驾驶因果预测、41,247 条因果问答、49,565 条交通规则和 5,252 条接管记录；起始 checkpoint 早期还学习 21,222 条描述/时序问答和 3,933 条 grounding。一个 clip 可供多个任务，不能把各表相加当独立驾驶场景数。

|最终阶段任务|配置的训练抽样占比|
|---|---:|
|仿真事件标注|66.5%|
|空间几何问答|2.5%|
|时间几何问答|2.5%|
|因果预测|7.125%|
|因果问答|7.125%|
|交通规则|7.125%|
|真实接管筛查|7.125%|

两份仿真 inventory 有 3,530,594 次相机/BEV 图像出现，并非这个数量的独立图像或 rollout。1.09B 文本 token 是抽样 4,096 个 rollout 的估计，且共享 instruction 每 rollout 计一次。卡片的宽区间“1M–1B 图像、1B–10T token”是披露类别，不能挑区间上端当真实训练规模。

训练披露 AdamW、基础学习率 5e-7、weight decay 0.01、BF16 混合精度、FP32 梯度归约和 master weights。未取得完整 loss、epoch、batch、学习率计划与数据拆分重建脚本，无法据此宣称可完整复现。

## 人工审查：F1 提升伴随召回损失

758 条 rollout 来自 379 场景，每场景分别有 Alpamayo2-Edge 与 Qwen Drive 1.0 的 rollout；通过归档 ID 与 SHA256 对齐。人工判定 155 有事件、574 无事件、29 不确定。转审数量分母含 758，但 precision/recall/F1 使用 **729 条明确结果**；因此不能直接用 133/198 算出表中 70.4%。

|转审规则|转审 / 758|捕获 / 155|误转审 / 574|Recall|Precision|F1|
|---|---:|---:|---:|---:|---:|---:|
|模拟器 flags|252|144|92|92.9%|61.0%|73.7%|
|Halos|198|133|56|85.8%|70.4%|77.3%|
|模拟器或 Halos|267|145|104|93.5%|58.2%|71.8%|

Halos 少转审 54 条，误转审少 36 条，但比模拟器少捕获 11 条真事件；并集只多抓 1 条真事件，却增加 12 条无事件和 2 条不确定结果。选择哪一行应取决于业务能承担的漏报/复核代价，不能由 F1 单独决定。18 份无效模型报告全部转人工，这也是协议成本的一部分。

740 份有效报告中，叙述与第一遍标签两项完全一致为 664（89.7%），与人工两项一致为 584（78.9%）。前者仍有 **10.3%** 冲突，后者 **21.1%**；这只检查事件判定表达，不等于解释事实全部准确。

## 自动标签验证与部署限制

7,381 条 NuRec 闭环运行、867 个 session，参考标签由 Gemini 3.8 Flash 给出。碰撞责任 macro-F1 71.05%，offroad 79.81%，均值 **75.43%** 是与自动标签的一致性，不是人工真实准确率。另有 4,040 条测试 split 未用于训练和 checkpoint 选择；上面的分数来自人工集和探索验证集，不能把 4,040 条测试集包装成该 F1 的分母。

官方测试 H100 80GB 的 Transformers 5.14.1 与 A6000 48GB 的 vLLM 0.19.1；没有披露通用延迟、吞吐或所有硬件下的容量。检查点权重 OpenMDW-1.1、示例代码 Apache-2.0、上游 Qwen 文件 Apache-2.0，应保留不同资产的许可，不能统一写成“全部 Apache”。

> [!insight]
> 该模型对 Agent verifier 的启发是将“事件标签”“解释文本”“可回放引用”“无效输出处理”拆开评分。生成更可信的解释不自动提高事件召回；字段锁定也不能替代证据一致性。适合做可审计的转审建议，不应成为车辆控制或政策认证的闭环开关。

## 来源与可视化

- [官方 HF 模型卡](https://huggingface.co/nvidia/Halos-Safety-Reasoner)：发布日、训练与评测。
- [官方 runner](https://huggingface.co/nvidia/Halos-Safety-Reasoner/blob/main/example/run.py)：只归档/阅读，未执行。
- [官方 schema](https://huggingface.co/nvidia/Halos-Safety-Reasoner/blob/main/example/prompts/response_schema.json)、[参考报告](https://huggingface.co/nvidia/Halos-Safety-Reasoner/blob/main/example/expected_report.json)。
- [[Topics/13_base_model/Tencent_Hunyuan/Variants/261205_WeMM_Decision/WeMM-Decision|WeMM-Decision]]用于类型化决策对照；Halos 明确生成两遍文本，不能混称一次无 token 决策。

> 📊 相关可视化: [[halos_poster_zh.html|Halos 中文 Poster]]
