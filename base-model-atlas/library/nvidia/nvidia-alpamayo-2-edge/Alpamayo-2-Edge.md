---
title: "Alpamayo 2 Edge — 轨迹、解释与实际观测预算"
type: model-note
html_tabs: true
status: reading
tags: [model-note, base-model, alpamayo]
created: 2026-11-11
updated: 2026-12-15
---

> [!tldr]
> Alpamayo 2 Edge是基于Cosmos3 Edge的驾驶VLA：六相机历史、导航指令和自车位姿输入，生成每候选独立的驾驶解释与6.4秒轨迹。最有价值的不是“2B”和解释文本，而是公开了22帧观测、坐标系、best-of-6开环指标、闭环场景统计及显存负载；它们才是复现接口。

> [!warning] 日期与资料深度
> HF卡明确Release Date 11/10/2026，记录为官方11/10声明日；未给具体时区/首次开放时刻，不按createdAt换算成另一首发日。已读原卡、官方推理README与架构图，未下载权重、未接受数据条款或运行驾驶系统。独立完整训练报告、RL消融和Thor实测尚未取得，不能称完整GLM/Kimi级报告精读。

## 2026-12-15 公开阶段：Alpamayo2-Edge-DFlash2

> [!tldr]
> 447M DFlash2 草稿器附着原 Alpamayo 2 Edge，**加速动作专家之前的推理文本**。它从目标模型多层特征提出16-token块，再由原目标验证；没有换驾驶基座或动作专家。Atlas合入本驾驶family，以“配套草稿器权重公开”记录日期事件，不造新的通用正代，也不与12/1独立训练的 Robotics 导航支线混合。

> [!warning] 首次公开与开发时间不同；资料不足
> 官方 HF activity 的 `publish` 事件为 **UTC2026-12-14 22:27:33.120 → 北京12/15 06:27:33**。仓库 createdAt11/20、初次加入草稿器提交11/20、12/12卡片修订均是开发历史，不作为先前公开证明；12/14 23:07 README update也不是首发。已读原模型卡、配置、嵌入使用例及固定 SpecForge 源码，训练数据、优化配方/消融与端到端计时未披露，**达不到 GLM/Kimi 完整训练报告级深度**。本轮只阅读，没有下载权重或运行驾驶/仿真代码。

### 配对契约：447M 不包括共享词表头

| 字段 | 官方配置/模型卡 |
|---|---|
| 固定目标 | `nvidia/Alpamayo2-Edge`，revision `aaaa32c66af38a40aaeabb55effb44858c15e79d` |
| 草稿网络 | 5层 Qwen3-style Transformer；hidden2048，16 attention heads / 8 KV heads，head_dim128，MLP9216 |
| 参数与精度 | 447,325,440 BF16参数（HF metadata）；447M为四舍五入，**不含与目标共享的 token embedding/LM head** |
| 块长 | 16：1个 target anchor + 15个草稿 token；不是每次都接受16 |
| 目标特征 | 28层目标中的1/7/13/19/25层；示例通过 `hidden_states[layer+1]`取层后状态 |
| selector | top-k16，rank256；grouped conv kernel2/group16 |
| 特殊标记 | mask999；推理停止 `<\|traj_future_start\|>`，卡声明ID135084；草稿时屏蔽轨迹 token |
| 软件 | SpecForge `bc5d8451aa5e7d30aa971dba93d1b7d0c61b83c1`，`DFlash2DraftModel`；配置Transformers5.17 |
| 许可 | 草稿权重 OpenMDW1.1；不把基座代码Apache2.0写成权重许可 |

配置的 `max_position_embeddings=131072` 是模块位置容量，不能当新驾驶观测窗口或保证128K路测输入；实际仍遵循下方原模型的相机/位姿与预算。草稿器不是独立可驾驶模型，HF `inference:false` 也不是独立在线推理服务。

![DFlash2草稿与验证边界](src/assets/alpamayo-dflash2-handdrawn-20261215.png)

### 从整块草拟到动作：逐步读官方使用例

1. 目标先对**一个无padding驾驶prompt**预填充，取得KV缓存、五层特征及经原 `logits_processor` 后的贪心 anchor。示例显式拒绝batch>1或有padding的输入。
2. 创建16位块，第1位放anchor，其余mask；草稿器用目标特征与共享embedding进行一次非因果前向。固定源码用低秩候选选择器，沿每位top16候选求一条贪心路径，不能称穷举所有16^15组合。
3. 原目标因果验证整块；其 `logits_processor` 仍在每位置施加基座轨迹token约束。接受长度由anchor加**从头连续一致**的草稿前缀决定，而不是挑选任意相同位置。
4. 拒绝后缀从 target cache 裁掉，draft cache也撤销未提交块；下一轮用验证给出的新anchor和已接受目标特征继续。缓存裁剪是语义正确性的一部分，不能只记录平均接受长度。
5. 遇到轨迹起始标记或输出上限停止推理。**示例只生成一条贪心推理链**，之后把已验证KV cache复制给六个轨迹候选，仍由原动作专家采样。

“整块草稿”与“后续动作扩散”是两个不同模块。DFlash2 的非因果草稿不修改目标最终因果分布；卡片称贪心验证的推理文本匹配目标greedy，轨迹可有小数值差异。这个边界并不等于任意sampled实现、跨硬件、跨seed逐token或逐轨迹完全一致。**展示代码只有greedy链，不能凭卡中sampling成绩宣称本轮已复现采样校正算法。**

### 完整公开评测：质量与解码统计分表

以下全部来自该草稿器当前卡的**本次重评基线**，不要与下方11月基座旧卡15.15±0.04直接相减。

| 驾驶协议 | Base | Base+DFlash2 | 解释 |
|---|---:|---:|---|
| Closed-loop sampled km/at-fault incident |13.33±0.61|13.12±1.64|875个AlpaSim场景、每场景3组rollout；均值±组间SD；略低且波动更大，不称提高安全 |
| Closed-loop greedy km/at-fault incident |13.07±1.68|14.36±2.41|同口径下数值较高，但未给显著性检验 |
| Open-loop sampled minADE_6@5s，m↓ |0.5194|0.5253|六轨迹，每轨迹单独sampled reasoning；有小幅退化 |
| Open-loop greedy minADE_6@5s，m↓ |0.5494|0.5504|一条greedy reasoning共享给六轨迹；不与上一行跨模式比较 |

闭环事件定义为离路或己方责任碰撞，来自PhysicalAI-AV-NuRec场景。minADE_6是六选一最优距离，不是在线策略实际选中轨迹误差，也不是实车安全认证。轨迹小差异存在，不能把“lossless decoding”表述扩大成所有下游输出完全相同。

| 解码统计 | Sampling | Greedy |
|---|---:|---:|
| 每次验证平均推进推理token |6.22|8.36|
| 每个decode phase平均轮数 |2.06|1.48|

这些是AlpaSim内统计，**8.36 token/verification不等于8.36倍加速**。缺少同硬件计时、prefill/草稿/验证/动作专家分项、显存与P95延迟，不能计算端到端速度。GPU占用、kernel效率、共享推理链策略也会改变实际收益。

| VQA（本卡重评） | Base | DFlash2 |
|---|---:|---:|
| LingoQA Lingo-Judge |75.8|75.8|
| Ego3D accuracy / RMSE m↓ |84.95 / 5.78|85.07 / 5.78|
| VLADBench |69.82|69.84|
| SURDS |85.81|85.83|
| WaymoQA safety-critical / all |71.55 / 74.23|71.50 / 74.29|
| KITScenes scene |89.16|89.16|

既有基座原卡的 nuReasoning、KITScenes motion、AUTOPILOT-VQA没有在本草稿器表重评，不能抄为新增结果。细微变化没有重复方差，不能称草稿器增强了模型知识。

### 训练缺口与可转化研究判断

原卡只给推理和评测，不披露草稿训练语料、教师输出、loss、步数、mask/噪声调度、selector训练或优化器。配置层名与源码不能替代完整训练方法；不得把11月基座115000小时/370万CoC样本自动归给草稿器训练。原DFlash2方法博客和SpecForge是外部方法/实现线索，与NVIDIA这份447M checkpoint的实际训练账本分开。

> [!insight]
> 对Agent轨迹压缩，好的评价单元应是“已经验证、能驱动后继动作的前缀”，而不是提案token数。把草稿拒绝/重试、验证成本及后继动作质量一起记录；对推理链共享做独立变量，防止六候选性能改善来自改变采样策略。驾驶family不增加训练能力声称，实际实验仍需固定目标/草稿revision、软件commit、随机性、数据和场景，并由环境判最终行为。

- [HF草稿器原卡](https://huggingface.co/nvidia/Alpamayo2-Edge-DFlash2) · [官方HF公开事件](https://huggingface.co/organizations/nvidia/activity/all)
- [SpecForge固定源码 · 仅读取](https://github.com/sgl-project/SpecForge/blob/bc5d8451aa5e7d30aa971dba93d1b7d0c61b83c1/specforge/modeling/draft/dflash2.py)
- [[src/updates/2026-12-15/HF-Model-Card|原卡与使用例]] · 配置、公开事件与只读源码随同归档。没有独立新报告可抓；相关PDF继续仅保留链接。


## 任务、谱系与公开边界

> [!tldr]
> 作为独立驾驶专项收录，不把它当Cosmos量化SKU或新通用语言代际。“2B”是产品称呼，公开组件参数之和约2.65B。

![官方架构](src/assets/alpamayo2edge_arch.webp)

| 字段 | 已核实内容 |
|---|---|
| 骨干 |Cosmos3 Edge的Nemotron系VLM；不是GR00T动作模型|
| 规模 |骨干2.45B=语言1.96B+视觉SigLIP2 0.41B+projector0.08B；action expert0.2B|
| 精度 |BF16|
| 结构 |VLM加diffusion动作解码器；默认10步Euler flow matching|
| 输出 |每候选独立reasoning+64个未来pose，0.1–6.4s、间隔0.1s|
| 权重 / 代码许可 |OpenMDW1.1 / Apache2.0，分开说明|

官方称支持DRIVE AGX Thor车载部署，但公开本卡验证硬件是H10080GB；不能把愿景当Thor端到端延迟测量。数据集另有访问条款，本轮没有申请或下载。

## 方法、观测与训练材料

> [!tldr]
> 轨迹输入22帧、VQA输入24帧，历史位姿不能混入未来。生成的因果解释不是实际因果识别证据，必须与轨迹行为分别验收。

| 任务 | 相机与采样 |
|---|---|
| 轨迹：前广角/前长焦 |各5帧，−2、−1、−0.5、−0.1、0s|
| 轨迹：左/右交叉、左/右后视 |各3帧，−1、−0.1、0s；合计22帧|
| 自车历史 |20pose，−1.9至0s，每0.1s；变换到查询时刻ego系|
| 自由VQA |六相机×4帧=24；不能沿用轨迹22帧预算|

传感器采集时间可能抖动，输入应保留实际capture timestamp、相机ID、图像顺序、各相机pixel budget和processor归一化。模板使用enable_thinking=False，但驾驶prompt末尾显式空think块，模型随后输出驾驶reasoning；不能把模板开关解读为完全不推理。

动作专家预测逐步加速度与曲率，单轨模型在course-heading空间积分；z固定于查询高度，yaw-only旋转估计body heading。因后轴侧偏，车身朝向与路径切线可以不同，不应把两者相等作为错误验证器。输出3×3旋转矩阵不意味着模型规划任意三维飞行动作。

官方披露约115000小时多相机驾驶视频及约370万条CoC解释轨迹，含导航/VQA、传感器数据及合成解释；未给完整去重、采样配比、后训练loss与reward公式。adaptive reasoning是官方定位，公开推理接口采样每候选reasoning并接动作流匹配，不自补一个未公开的动态计算控制算法。

## 评测、复现与Agent启发

> [!tldr]
> 开环best-of-6不等于单轨迹控制效果；闭环每事故公里数也不是实车安全认证。输入预算、候选数、harness、显存和失败都应同表报告。

| 指标 | 官方数值 | 必要协议 |
|---|---|---|
| LingoQA |75.2|Lingo-Judge score|
| AlpaSim闭环 |15.15±0.04 km/at-fault incident|875场景×3组rollout；三组均值±标准差，不是置信区间|
| 开环minADE_6@5s |0.52m|1392样本，6候选取最优；非单候选平均|
| H100显存进程峰值 |12.06GiB|22图、3236prompt tokens、BF16/FA2、batch1、6候选|
| PyTorch分配/预留峰值 |8.40/11.38GiB|不能与进程峰值混用；16GB为该配置建议，不是所有GPU已测|

| VQA benchmark | 数值 |
|---|---|
|Ego3D accuracy / RMSE m↓|84.94 / 5.97|
|VLADBench|69.94|
|SURDS|86.50|
|WaymoQA safety-critical / all|71.09 / 75.77|
|nuReasoning choice / numeric|78.58 / 48.67|
|KITScenes scene / motion|89.46 / 70.00|
|AUTOPILOT-VQA private score×100|55.71|

没有同预算完整前代/竞品对照表，不凭单组分数声称领先。软件README固定Python3.12、Torch2.8/torchvision0.23、Transformers5.17；SDPA默认，FA2可选且加速路径需要。compile/CUDA Graph有静态shape限制，图像分辨率、prompt bucket或候选数改变可能重编译，不能把稳态速度当冷启动。

> [!insight]
> 驾驶Agent轨迹把观测时间、位姿坐标、reasoning、采样seed、每候选轨迹与闭环终态同时记录。解释可作为诊断，不直接当正确reward；验证碰撞/离路应由环境计算。训练比较固定总候选与推理预算，分别报告single、best-of-6与实际策略选中的轨迹，避免用oracle选择带来的优势替代策略能力。

- [HF官方卡](https://huggingface.co/nvidia/Alpamayo2-Edge)
- [官方推理源码与README](https://github.com/NVlabs/alpamayo2-edge)
- [官方Alpamayo平台](https://www.nvidia.com/en-us/solutions/autonomous-vehicles/alpamayo/)

> 📊 相关可视化: [[alpamayo_2_edge_poster_zh.html|中文Poster]]
