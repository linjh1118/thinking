---
title: "WeMM-Decision：多模态一次前向决策与受限证据边界"
type: model-note
year: 2026
release: "2026-12-05（官方组织公开阶段）"
url: "https://huggingface.co/tencent/WeMM-Decision-35B-A3B"
tags: [model-note, base-model, decision, multimodal, hunyuan]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-06
updated: 2026-12-08
---

# WeMM-Decision：多模态一次前向决策与受限证据边界

> [!tldr]
> 腾讯公开了一族类型化决策模型，12/8 当前卡的输入声明为文本和图像（原卡的视频声明已撤回）：给定状态与问题，直接返回选择概率、肯定概率或有序评分，模型卡声明一次前向、不生成自由文本。4B、9B、27B、35B-A3B是同一个专项 family，合并成一个支线节点。当前最值得研究的是“把多模态判断变成稳定的类型化接口”，公开资料尚不足以证明校准、速度或任务准确率优势。

> [!warning] 资料不足：卡可读，代码与示例图未取得
> 四份官方卡已逐份阅读，主要差异是尺寸、骨干、资源建议和定位。HF metadata显示四仓均为manual gated；推理README、建模源码、发票图片和commit历史返回401。本轮没有申请访问、下载权重、执行trust_remote_code或实测模型。未取得技术报告、训练数据、损失、校准方法、基准表、上下文长度与同机延迟；下文将模型卡声明与可核验证据分开。两张图是本人根据卡片制作的手绘示意，不能冒充官方实验图。

## 发布日期与 family 归属

> [!tldr]
> 采用官方组织活动中的publish事件，记北京时间12月5日公开阶段；不用11月20日仓库创建时间，也不用12月5日lastModified推断首次发布日期。更早的同名个人仓库或外部榜单是否同一checkpoint未核，不能拼接成绩。

HF官方组织活动HTML含结构化事件（原HTML及抽取JSON在src保存）：

|官方仓库|publish UTC|北京时间|
|---|---|---|
|WeMM-Decision-27B|2026-12-05 15:09:34.109Z|2026-12-05 23:09:34.109|
|WeMM-Decision-35B-A3B|2026-12-05 15:15:32.920Z|2026-12-05 23:15:32.920|
|WeMM-Decision-9B|2026-12-05 15:25:44.564Z|2026-12-05 23:25:44.564|
|WeMM-Decision-4B|2026-12-05 15:29:10.599Z|2026-12-05 23:29:10.599|

这证明官方tencent组织在该日公开四仓，不能由此断言训练完成日、全网最早论文日或权重无门槛开放。README的Apache-2.0标签与HF人工审批门槛并存：许可证声明不等于当前匿名用户能取得全部文件。

WeMM-Ecom、WeMM-Video与本族任务接口不同，保留各自专项分支；本族也不构成新的HY通用主干代际。骨干是Qwen，发布组织是Tencent，两者不能混成同一团队的新主干。

## 一次前向的接口究竟返回什么

> [!tldr]
> 三种输出是不同合同：choice在候选中选，noul输出肯定概率，score按有序rubric给期望分。输出token为0并不消除长输入、视觉编码、运行时处理和传输成本。

![手绘机制：多模态状态与问题经一次前向返回三种决策；仅为官方卡声明示意](src/assets/method_20261208.png)

官方Python入口为`AutoModel.from_pretrained(..., trust_remote_code=True, dtype=torch.bfloat16, attn_implementation="sdpa", device="cuda:0")`，随后调用`model.system_one(state=..., questions=..., images=...)`并用`model.close()`释放资源。这里仅转录接口，不执行这些命令。与普通聊天不同，示例没有messages往返、逐token答案或回答文字解析。

|字段或输出|官方卡明确内容|仍未核实的内容|
|---|---|---|
|state|自由文本或结构化JSON状态|序列化、截断与最大长度规则|
|images|当前卡声明文本和图像；max_pixels=1,638,400，默认 PP-OCRv6_small|原视频声明已撤回；源码/视觉处理执行未核|
|questions|按问题名组织；每题指定type和instructions|多题是否共享骨干前向、批处理与调度方式|
|choice|最多255选项；当前卡声明FP32 255-way code readout|读出位置、并列处理、校准温度与代码实现仍未核|
|noul|肯定答案概率，范围[0,1]|业务阈值、拒绝区间、未知情况如何表达|
|score|2–10级有序rubric；期望连续分、每级分布、confidence|等级索引与分数范围、confidence计算公式|
|single pass|卡片称一次forward，output_tokens=0，无自由文本生成|准确的前向边界、图像编码次数、吞吐与端到端延迟|

“deterministic structured decisions”和“calibrated”都是官方卡用词，当前没有跨运行一致性、ECE/Brier、置信度可靠性图或校准集披露，不能写成已验证结论。score的连续期望不等于整数等级，也不等于confidence；对阈值或等级的业务映射应固定在评测协议中，不能事后选择最优解释。

12/8 当前官方卡已明确 BF16 骨干、noncausal_full_attention 与 FP32 255路读出，相关证据从“文件名线索”升级为卡片明确声明；源码仍受限，末token位置、每题独立forward和实际执行逻辑不能照搬LemonDecider。HF文件列表有`readout.safetensors`、engine/runtime/fast/kernels/server及OCR目录，只能证明这些名称出现在仓库清单，不能替代源码阅读。


> [!note] 2026-12-07安装说明修订，非新模型
> 四份当前官方卡只补充安装路径：CUDA12.8/12.9主机可先装cu128的PyTorch2.11.0/torchvision0.26.0；CUDA13.0+主机按卡称可用默认PyPI cu130。requirements之后单独安装causal-conv1d1.7.0，原命令临时移除三个pip/NVIDIA环境约束并使用no-build-isolation/no-deps。这里只归档官方说明，不在用户环境执行、不修改训练依赖；未证实新权重、校准或能力变化，12/5官方publish日与四尺寸合族不变。原卡与新卡分别保留，manual gated及源码/原图缺口继续保留。


> [!note] 2026-12-08：架构披露修订，不推断新 checkpoint
> 最新四卡明确默认 OCR 在 PyTorch/Transformers 进程内运行，图像上限 1,638,400 pixels，chars≥100 且 alnum≥4 时将 OCR 文本注入提示；不需要安装 PaddlePaddle。27B 默认 Depth-Recurrent Loop 将64个物理层执行为88次层调用，重复[24,36)与[36,48)两段，alpha=0.25，可开关；“一次forward”因此不意味着每个物理层只调用一次。四尺寸默认batch分别8/8/8/4，Decision Index引擎声明max_batch_tokens8192。当前只核对卡片，未取得loop/OCR源码、校准与基准结果；不能把这些新披露当作已证权重更新或性能提升，不新增发布事件。12/5首次公开阶段保持。

## 四个尺寸与资源建议

> [!tldr]
> 35B-A3B的3B是活跃参数标称，不是总驻留权重；官方仍建议至少80GB显存。下表权重大小与VRAM均来自模型卡，未经本轮加载验证，不能当成不同序列长度与并发下的容量保证。

|模型|卡片骨干|架构标称|卡片权重大小|推荐VRAM|
|---|---|---|---:|---:|
|WeMM-Decision-4B|Qwen/Qwen3.5-4B|Dense 4B|约9.1GB|≥16GB|
|WeMM-Decision-9B|Qwen/Qwen3.5-9B|Dense 9B|约16.8GB|≥24GB|
|WeMM-Decision-27B|Qwen/Qwen3.5-27B|Dense 27B|约52.2GB|≥60GB|
|WeMM-Decision-35B-A3B|Qwen/Qwen3.6-35B-A3B|MoE 35B，3B active|约69.3GB|≥80GB|

4B定位低延迟高吞吐，9B强调精度效率平衡，27B定位高精度dense，35B-A3B强调大容量与稀疏活跃计算。这些定位不是四尺寸实测排名。HF公开参数计数分别为4,539,265,536、8,392,695,024、26,085,330,160、34,598,622,576；与名称里的4/9/27/35B并不完全一致，分母组成未披露，保留两种口径，不自行补齐视觉/OCR/readout归因。

依赖声明为Python3.10+，在Python3.12/CUDA12.x测试。卡片举例4B可用L4/A10/4090，9B可用L4/4090，27B与35B举A800/H20/H100。不能据此断言某张卡在任意多图或高并发下都不OOM。官方推荐的`inference/quickstart.sh`、`run_infer.py --demo`及HTTP/CLI完整用法链接目前401；没有为跑通它们修改用户机器环境。

## 三个官方示例与使用场景

> [!tldr]
> 卡片给出操作、票据与摘要评分示例，展示的是请求形式；没有给实际返回概率和标准答案评测，因此不能把示例写成成功案例或模型成绩。

![手绘案例：三个独立请求的输入与返回类型，不填写虚构预测](src/assets/handdrawn-cases.png)

|示例|输入与问题|输出语义|能据此证明什么|
|---|---|---|---|
|操作选择|payment-api的p99_latency_ms=4820、db_pool=100/100；回滚同步锁部署或等待24小时|choice及完整选项概率|接口可表达故障处置选择，不证明诊断因果正确或执行安全|
|发票核验|检查所附发票的TOTAL DUE是否超过1000美元|noul肯定概率|接口可表达视觉数值阈值判断；发票原图401，不能自行填金额或预测|
|摘要质量|关键指标准确、遗漏一条次要脚注；Poor/Fair/Good/Excellent四级|期望score、等级分布、confidence|可表达有序rubric；无输出、无校准或一致性验证|

卡片另外列出Agent路由/技能选择/行动门控、文档与图表核验、模型裁判、内容审核、风险分流等场景。这是目标用途清单，不能变成已部署客户事实。尤其行动门控场景中，“输出一项选择”与“执行该动作”应分离；概率高也不替代后续权限和结果验证。

## 训练、评测与可复现性缺口

> [!tldr]
> 当前没有可归因的训练配方或基准分数。值得探索多模态决策训练，但不足以判断它比通用VLM加JSON输出更准确、更便宜或更可靠。

|维度|当前能取得的证据|缺口及后果|
|---|---|---|
|训练|Qwen骨干及任务定位|无数据规模、来源许可、SFT/RL损失、蒸馏teacher、训练预算与消融|
|校准|卡片声称概率校准|无校准集、方法、温度、分布迁移可靠性与拒答曲线|
|准确率|没有benchmark结果表|不能引用外部同名榜单给此checkpoint补分；跨尺寸优劣未知|
|效率|单次forward、无生成token的声明|无同机batch/输入长度/图像帧数与生成式基线，不能换算速度倍数|
|部署|四个manual gated仓与公开文件名清单|源码、OCR资产、运行文档、示例图未取得，匿名冷启动未验证|
|完整报告|卡片未给可核对技术报告|不虚构arXiv ID；本轮没有PDF正文归档|

对Agent Training的直接启发是把状态、问题和候选描述作为明确训练接口，输出分布可用于路由、verifier或偏好比较。但要建立独立材料上的评测：固定骨干/模板/视觉处理与预算，分别测选择正确率、有序一致性、概率校准、端到端时延、长输入与帧数扩展；对未支持模态和边界输入检查显式失败。这里只提出实验设计，没有运行或计入任何Bench成绩，也不将测试题、答案或逐题rubrics变成训练数据。

## 一手来源、关联与可视化

> [!tldr]
> 目录保留四卡、metadata、原始模型页、官方组织活动HTML与publish事件；手绘图和提示词单列。缺失的代码/原图有失败记录，资料不足显著保留。

- [官方模型卡·4B](https://huggingface.co/tencent/WeMM-Decision-4B)、[9B](https://huggingface.co/tencent/WeMM-Decision-9B)、[27B](https://huggingface.co/tencent/WeMM-Decision-27B)、[35B-A3B](https://huggingface.co/tencent/WeMM-Decision-35B-A3B)：接口、骨干、尺寸与资源声明。
- [官方组织发布活动](https://huggingface.co/organizations/tencent/activity/all)：publish事件日期依据；提取记录`src/publish-events.json`。
- [官方推理README·当前401](https://huggingface.co/tencent/WeMM-Decision-4B/blob/main/inference/README.md)：保留入口，不冒称已读。

关联：[[Topics/13_base_model/Ant_Ling/Variants/2610_LemonDecider/LemonDecider-Preview|LemonDecider Preview]]同属类型化决策，但文本限定、score等级上限和源码可读性不同；不能混用协议或把其公开评测污染分数当本族成绩。[[Topics/13_base_model/Tencent_Hunyuan/Variants/261120_WeMM_Video/WeMM-Video|WeMM-Video]]为同组织视频专项，实际目录以Atlas节点为准。

> 📊 相关可视化: [[Topics/13_base_model/Tencent_Hunyuan/Variants/261205_WeMM_Decision/wemm_decision_poster_zh.html|WeMM-Decision 中文Poster]]


## 12/23官方资料修订

27B当前接入合同：score允许2–13个有序等级（原说明2–10为旧版）；CLI相对图片根按输入文件目录，Python默认工作目录，HTTP只接受dataURL/命名base64且questions必需。video不支持，loop/OCR默认开；kernel启动probe失败回退PyTorch并报警，--torch-only跳过扩展，缺核心依赖/指定GPU不可用则停止。首次--install会改环境，未在本轮运行。

[本轮原卡](src/updates/2026-12-23/model-card.md) · [官方模型页](https://huggingface.co/tencent/WeMM-Decision-27B)。旧材料保留作历史，不将lastModified当新首发。
