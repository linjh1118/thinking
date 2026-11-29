---
title: "InternVideo2-CLIP TAO — 用少量视觉适配做事件检索，保留选点与复现边界"
type: model-note
html_tabs: true
status: read
created: 2026-11-29
updated: 2026-11-29
tags: [model-note, base-model, video-retrieval, contrastive-learning, lora]
---

> [!tldr]
> 这不是新通用基座，而是 NVIDIA 在 InternVideo2-CLIP-L14 上做的事件检索专项：冻结文本塔、只给视觉后半段加 LoRA，用对比学习和保留正则适配领域。官方同图库 mAP 从 54.34% 到 63.12%，但该图库的较早标注曾参与选 checkpoint，因此不能把这张表解释成独立泛化证明；Kinetics Top-1 还下降了 0.92 个百分点。

> [!warning] 日期与阅读范围
> 官方模型卡明确写 Hugging Face Release Date **11/03/2026**，原声明对应 **2026-11-03**，但它在10/24快照中是计划日期；本笔记仅按 **2026-11** 归档，实际首次公开日待核；原卡未给时区和首次公开时刻，未用仓库 10 月创建/修改时间替代。11/29 回查时文件树包含 merged safetensors、TAO checkpoint 和 ONNX 目录，权重 URL 仅 HEAD 核验，不下载权重。此前“11/3 尚在未来”的旧门槛已过时，但日历到期不证明按期发布；本次只确认当前权重可见，转为实际首发日待核的补录，不计11/3或11/29精确日期事件。已读完整原卡、模型配置、数据集卡、TAO overview / training / applications / deploy HTML；未运行官方代码或独立复测。完整专项论文、实际训练运行配置与独立冻结测试仍不足。

## 定位与输入输出：先分清它能交付什么

> [!tldr]
> 输出是 512 维向量与候选排序。它不能直接生成描述、框出对象、识别身份，也没有给出校准后的事件发生概率。

![手绘：视频和文本两条路径在余弦排序处汇合，示例片段不含虚构分数](src/assets/internvideo_retrieval_handdrawn.png)

模型把视频片段与英文文本查询放进同一个向量空间。可以先为视频建索引，查询时只编码短文本，再按余弦相似度回看候选片段；零样本动作分类则把类别写成提示词，在候选类别中排序。异常搜索是在这条检索链路之上增加提示集、阈值和人工复核，不等于训练了一个可直接用于安全决策的概率分类器。

| 项目 | 本版公开口径 | 不能外推为 |
|---|---|---|
|谱系|OpenGVLab InternVideo2-CLIP-L14 的 NVIDIA TAO 领域微调|NVIDIA 新通用视频基座|
|文本塔|冻结、未修改的 Apple MobileCLIP-B-LT|所有 MobileCLIP 版本均可直接替换|
|视频协议|每个裁好的片段均匀取 8 帧，224×224 RGB，bicubic|音频理解、无限长视频或任意分辨率已验证|
|文本协议|CLIP tokenizer，含特殊 token 的 77 token 序列，补齐/截断|支持长篇叙述或多语言质量已验证|
|输出|每塔每样本一个 512 维浮点向量，可 L2 归一化|事件概率、生成字幕、定位框或身份|
|总参数|373,342,467，卡称其中 LoRA 589,824；不含 teacher / optimizer|模型名约 370M 就是完整运行显存|

视频进入 TAO adapter 的张量为 `[B,8,3,224,224]`，骨干内部才换为 channel-first 视频布局。像素先到 `[0,1]`，再用 ImageNet mean `(0.485,0.456,0.406)`、std `(0.229,0.224,0.225)`。替换 resize 或归一化会悄悄改变嵌入分布；应用指南强调这些是协议组成部分，而不只是“图片预处理偏好”。本版评测不输入音轨。

## 结构与训练：约 0.16% 参数适配，不代表无遗忘

> [!tldr]
> 将领域变化限制在视觉 LoRA，并用冻结 teacher 约束几何漂移；文本语义空间保持稳定。泛化损失仍必须实测，不能由“冻结大部分参数”推断不会退化。

视觉塔为 24 个 Transformer blocks、patch14、hidden1024、16 heads，经 projection / alignment 对齐到 512 维。文本塔保持冻结。视觉最后 12 blocks 的 `qkv` 与 `proj` 加 rank8、alpha16、dropout0.05 的 LoRA。589,824 / 373,342,467 约为 0.158%，这个比例描述适配参数，不衡量数据量、训练成本或合并后显存。

官方卡披露 BF16、AdamW、learning rate `1e-3`、cosine schedule、100 warmup steps、有效 batch64，并说从 base 开始训练、用 validation 选择 checkpoint。没有给出本次完整训练步数、epoch、随机种子、实际 teacher loss 权重与逐轮日志，因此不可用工具包示例默认值补成“已完整复现的 recipe”。

TAO training 文档将 preservation 分为三种约束：student / teacher 嵌入的 MSE、同一对嵌入的 cosine 保留、以及两者 image–text similarity matrix 的 MSE。文档示例权重分别为 0.05、0.05、0.10，**它们是当前工具包配置示例，不是已核实的本版运行参数**。可用以下概念式理解：

\[L=L_{contrastive}+\lambda_eL_{embedding}+\lambda_cL_{cosine}+\lambda_sL_{similarity}\]

这里的式子只解释已披露的损失组成；没有补造对比项的全部实现、权重调度或训练预算。保留正则希望在领域特化时少破坏原有几何，但 Kinetics Top-1 的下降已经说明它并非无代价保证。

### merged 与 unmerged 文件要区别加载

仓库 `model_config.yaml` 默认 `peft.enabled:false`、`peft.vision.enabled:false`、`regularization.enabled:false`，对应 **LoRA 已合并**的 `model.safetensors`，注释要求按此构造并严格加载。对 **未合并**的 `model.pth`，配置注释要求开启 PEFT 与 vision LoRA，再用匹配的 experiment spec 恢复。不能看到推理配置为 false 就反推训练没用 LoRA / preservation，也不能对 merged 文件再次注入同一适配。

另外有一处版本边界：模型卡写训练 checkpoint 也存 teacher state，当前 TAO 指南却写 checkpoint 排除 frozen teacher、export 前关闭 regularization。本次没有下载/反序列化 checkpoint，**无法确认实际文件是否包含 teacher**；加载与导出须核对匹配版本，不能静默合并这两种表述。`/models/mobileclip_blt.pt` 是官方样例路径，实际仍需准备具有相应许可的文本塔和 tokenizer。

## 数据与选点：公开数据卡和评测 manifest 尚未对齐

> [!tldr]
> 模型卡给出了训练/测试的具体计数，但当前公开数据集快照是另一套规模且只有 train。图库又参与过选点，这两点都限制了复现与泛化结论。

![官方数据集选样 montage：只展示 NVIDIA 生成的正常和非暴力事件，不是评测结果](src/assets/official_dataset_montage.gif)

| 来源 | 模型卡中的训练 / 测试口径 | 当前公开数据集卡 |
|---|---|---|
|训练|2,743 source videos、6,059 chunks、85,621 caption entries|v1.0 索引 1,612 parent records、3,796 labeled chunks、71,023 captions / queries|
|测试图库|166 source videos 中的 393 trimmed clips|明确标 `train only`，未附 validation / test split|
|检索 queries|3,040 英文事件查询；另 3,000 PAS 不纳入本文领域结果|公开卡覆盖 PAS、general caption、anomaly、action 等不同任务|
|可再分发媒体|模型卡未在本页提供完整评测 manifest|1,486 NVIDIA-generated parents、2,939 packaged chunks；2,919 有保留标签，20 个无标签|

两份一手材料的计数和划分不能直接拼成同一数据版本。不能自行认定这是笔误、认定训练一定污染测试，或声称下载公开 v1.0 即可重建卡片的 393-clip 测试。缺少版本映射、manifest 和 annotation revision 是本次实际复现缺口。

公开数据卡说 CHAD / VAD-R1 媒体未再分发，只保留来源指针和部分标注；部分合成视频来自 Google Veo3，仍受相应条款约束。montage 只展示选样，不提供覆盖率、误报率或安全性证据，也不证明模型检测到了其中事件。

官方模型卡称 train manifest 和 test gallery 无媒体重叠；同时明确 **checkpoint selection 用过同一 gallery 的较早 relevance revision**。前者讨论训练媒体交叉，后者讨论选择偏差，二者可以同时成立。严格测试应再冻结从未用于选点的独立图库，并按 parent-video 或场景划分，避免相邻 chunks 跨集合。

## 完整结果：领域检索增益与通用退化同时看

> [!tldr]
> 领域 mAP 提高 8.78pp；但这不是完全独立测试，Qwen baselines 也没有相同输入处理与 batch。Kinetics 的 Top-1 小幅下降必须保留。

### 事件检索：393 片段、3,040 queries

所有片段已裁剪，均匀取 8 帧，不二次 temporal crop。每条 query 排全部 393 个 clips。mAP 对每条 query 的多个 relevant clips 算 AP 后再平均；**Hit@K 是前 K 至少有一个命中**，不能写成多 relevant 的 Recall@K。重复文本 query 仍逐记录计分；PAS 被排除。

| 模型 | mAP | Hit@1 | Hit@5 |
|---|---:|---:|---:|
|Upstream IV2CLIP-L14 base|54.34%|50.69%|78.49%|
|本版 TAO fine-tune|63.12%|59.11%|87.04%|
|Qwen3-VL-Embedding-2B zero-shot|59.67%|57.40%|84.67%|
|Qwen3-VL-Embedding-8B zero-shot|60.58%|58.03%|85.26%|

IV2CLIP 为 A100、BF16、224px、batch4；Qwen 为自身预处理/分辨率、BF16、video batch1，并分别给文本与视频专用 retrieval instructions。因此这张表能比较提供方记录下的任务分，不能直接证明相同计算预算、公平架构消融或端到端时延优势。

| Query 类别 | 数量 | mAP | Hit@1 | Hit@5 |
|---|---:|---:|---:|---:|
|Anomaly|264|67.77%|75.76%|95.08%|
|Activity|1,369|69.32%|73.70%|91.23%|
|Location|64|99.29%|100.00%|100.00%|
|Precise-moment|1,343|54.16%|39.02%|80.57%|

64 条 location queries 接近满分，不能代表整体；1,343 条 precise-moment 的 Hit@1 只有 39.02%，说明“找对相关片段”与“找准具体瞬间”仍有差距。卡片说从 saved embeddings 重算 native metrics 在 `1e-15` 内一致，这是提供方数值一致性检查，**不是本笔记的独立复测，也不能消除图库选点偏差**。

### Kinetics-400：通用动作分类

共享 400 class names、提示 `A video of a person {label}`、8 帧、cosine ranking。19,881 可用 validation clips 中 4 条解码失败，最终 19,877。各模型自身输入处理仍不同，zero-shot 预训练与 Kinetics 重叠不能排除。

| 模型 | Top-1 | Top-5 |
|---|---:|---:|
|Upstream IV2CLIP-L14 base，同协议存档参考|70.11%|89.60%|
|本版 TAO fine-tune|69.19%|89.64%|
|Qwen3-VL-Embedding-2B|67.62%|88.70%|
|Qwen3-VL-Embedding-8B|69.57%|89.94%|

本版相对 base 的 Top-1 是 **−0.92pp**，Top-5 为 +0.04pp；领域提升不等于通用能力全面提升。卡片说明 Kinetics 路径合并了 24 个 LoRA modules，评测没有再次训练。

## 推理、导出与吞吐：两塔合图不是检索系统总时延

> [!tldr]
> 精度表来自 PyTorch，吞吐来自 TensorRT 10.16；导出后的精度没有同数据集验证。只比较 GPU compute 不能代表视频解码、索引构建和人工复核的总延迟。

| GPU | batch1 clips/s | batch1 compute ms | batch8 clips/s | batch32 clips/s | batch32 compute ms |
|---|---:|---:|---:|---:|---:|
|RTX PRO 6000 Server Edition|101.1|9.89|162.4|157.9|202.7|
|H100 80GB HBM3|152.9|6.54|249.2|257.9|124.1|
|L40S|79.2|12.63|85.9|83.5|383.1|
|GB300 DGX Station|287.2|3.48|511.0|526.8|60.7|

环境为 TAO7.0.1-pyt container、`trtexec` / TensorRT10.16，ModelOpt AutoCast FP16 ONNX、opset23、strongly typed、RMSNorm 保留 FP32，engine 约 0.76GB。一个 clip 定义为一次视频–文本输入对；batch32 compute 是每次 inference call 的 GPU compute 均值，不是每样本 124.1ms 的请求延迟结论。

测量 graph 每次同时运行视频塔和文本塔。真实检索可以离线缓存视频向量、在线只跑文本塔；仓库提供 separate tower ONNX，但**未测 separate-tower 性能**。不能拿合图吞吐直接声称线上可达到同样 QPS，也不能把 A100 评测机型当最低部署要求。

TAO Deploy 指南特别提醒：弱类型 FP16 可能把视觉 RMSNorm reduction 再降精度并导致精度损失；可使用受保护的 mixed-precision strongly typed graph。这里 `data_type:fp32` 可以表示精度已编码在图里，并非整个网络都重新变成 FP32。动态 shape 主要是 batch 轴，不能任意换帧数/分辨率；ONNX 附带的 tokenizer、配置与归一化须一起核对。

### 复现时应固定的实际接口

1. 用匹配版本 TAO `video_clip`，`model.type:internvideo2-clip-l14`、8 帧、224px，准备 base assets、MobileCLIP-B-LT 与 CLIP tokenizer。
2. 明确选择 merged safetensors 或 unmerged TAO checkpoint，按对应 PEFT 设置严格加载，检查 teacher state 差异。
3. 训练 / evaluate / inference / export 分别由 `video_clip` 子任务执行；`gen_trt_engine` 属于 TAO Deploy，不能当同一 train 子命令。
4. 推理分别选择 embedding 或 retrieval；固定 English prompt、截断、frame transform、L2-normalization 与 query/gallery manifest。
5. 导出后先验证任务精度，再测包含解码/传输/索引检索的时延；本次只读资料，以上是待执行流程。

## 许可、缺口与研究判断

> [!tldr]
> 领域检索是清楚的可用方向，独立数据版本、选点隔离、导出等价和许可组合仍是交付门槛；不能仅凭 upstream Apache-2.0 宣称本版可商用。

本版 governing terms 为 NVIDIA Internal Scientific Research and Development Model License，卡片明确 non-commercial research only。InternVideo2 base 为 Apache-2.0；MobileCLIP-B-LT 另有 Apple Research Model License，tokenizer 为 MIT。不同组件许可不能相互覆盖；公开权重不等于商业部署许可，替换文本塔也需要重新验证对齐和性能。

当前缺口包括：实际最早公开时刻/时区；训练 epoch、完整运行 spec、种子及消融；卡片 train/test 与公开 train-only 数据快照映射；完全未用于选点的图库；teacher checkpoint 与当前指南的版本差异；TensorRT 准确率、分塔时延、多语言和跨场景误报/漏报。没有发现专属完整训练报告或官方方法结构图，本文配有明确标注的手绘机制示意与官方选样 montage，不能冒充论文完整精读。

> [!insight] 对 Agent Training 的启发
> 可以把视频检索作为 agent 获取证据的一个工具，再让 agent 回看原片、查上下文并决定是否停止或复核。训练信号应区分“检索命中”“判断正确”和“系统误报成本”，不能奖励把高相似度直接讲成事实。可做 base / LoRA only / 加 preservation 三组，固定从未用于选点的 parent-video holdout，同时测检索 mAP、precise-moment Hit@1、通用 Kinetics、阈值校准与每次有效证据成本；这些是实验建议，不是已经完成的收益。

## 官方来源与关联

- [官方模型卡与权重目录](https://huggingface.co/nvidia/InternVideo2-CLIP-anomaly-detection) · [官方 model_config](https://huggingface.co/nvidia/InternVideo2-CLIP-anomaly-detection/blob/main/model_config.yaml)
- [TAO Overview](https://docs.nvidia.com/tao/tao-toolkit/latest/text/embedding/video_clip/overview.html) · [Training / Evaluation / Export](https://docs.nvidia.com/tao/tao-toolkit/latest/text/embedding/video_clip/training.html)
- [Embedding Applications](https://docs.nvidia.com/tao/tao-toolkit/latest/text/embedding/video_clip/applications.html) · [TAO Deploy](https://docs.nvidia.com/tao/tao-toolkit/latest/text/tao_deploy/video_clip.html)
- [官方数据集卡](https://huggingface.co/datasets/nvidia/PhysicalAI-Event-Videos) · [TAO 源码仓库](https://github.com/NVIDIA/tao_pytorch_backend)

[[WeMM-Video]] · [[Flora]]

> 📊 相关可视化: [[internvideo2_clip_anomaly_poster_zh.html]]
