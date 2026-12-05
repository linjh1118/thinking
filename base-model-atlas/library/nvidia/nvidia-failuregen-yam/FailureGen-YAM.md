---
title: "FailureGen YAM：失败相关动作迁移与推理包的证据边界"
type: model-note
year: 2026
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-05
updated: 2026-12-05
release-date: "2026-12（实际首日待核）"
url: "https://huggingface.co/nvidia/failure-gen-yam-bimanual-inference"
tags: [model-note, base-model, official-source, agent-training]
---

# FailureGen YAM：失败相关动作迁移与推理包的证据边界


> [!tldr]
> 这是已适配Cosmos3-Nano的YAM双臂forward-dynamics checkpoint，不是仅文档或量化镜像，独立收录专项。它把供体中与失败相关的动作迁移到宿主观察，预测视频续段；动作与失败相关不等于生成事件必然失败，三固定示例更不能证明下游检测器提分。

> [!warning] 资料不足与日期
> 本轮亲读完整模型卡、release.json及资产清单，归档Cosmos当前README/Cookbook。卡没有实际首次发布日期，12月仅归档月份，不进确日表；不以createdAt/lastModified或checkpoint1243作首日。卡所称accompanying recipe未给可解析直接链接，当前Cosmos导航也未找到FailureGen入口，完整训练与run-validation guide尚缺。没有下载63.6GB资产、视频或执行代码，不声称读过完整报告。

## 输入、输出与因果边界

> [!tldr]
> 已适配checkpoint读宿主观察、迁移动作和中性任务文字，输出世界续段，而非机器人控制策略或“失败”的确定标签。

![手绘：输入动作与最终发生事件分别核验](src/assets/handdrawn-method.png)

三类演示为handover drop、pickup miss、pickup slip；供体/宿主窗口42/79、40/43、61/46，均seed0。文字保持中性，不能用“必定掉落”等提示把期望标签泄漏到输入，再宣称发现失败。适配只对应一个YAM bimanual reel-transfer设置，不支持从三个示例推断跨机器人/任务能力。

输出约束17帧、5FPS、960×960；帧率是媒体播放率，不是生成吞吐。模型/硬件不同输出字节和事件可变；同seed不保证跨版本逐位相同。生成续段应和donor/host原视频对比，保留动作、normalization、框架、seed与checkpoint引用，场景一致性与实际失败事件分开判定。[S1]

## 推理包到底包含什么

> [!tldr]
> 80 episode是元数据范围，实际只给六episode、18路视频与六状态档；不含结果标签或完整训练集。

|组件|已声明内容|不能推断|
|---|---|---|
|checkpoint|iter1243；809 regular tensors；四个DCP shard存FP32|没有EMA、optimizer/trainerstate，不能断点续训|
|compute|配置BF16|存储FP32不等于全链FP32推理|
|源记录|40/42/43/46/61/79，三视角各六=18MP4|80条元数据不等于80视频齐全|
|动作|六状态档，20-D EEF observations/actions与timing|不是完整LeRobot episode Parquet|
|依赖|Wan2.2 VAE；Qwen3VL8B tokenizer/config七文件|不表示主模型是8B或VAE已本轮下载|
|标签|inference manifest排除outcome annotations/文档引用|不能据文件名恢复真实成功/失败标签|

release.json固定tokenizer revision0c351dd01ed87e9c1b53cbc748cba10e6187ff3b与framework cf5d68c00d97ccd2480a2320ed652b92dec63102。hash清单用于包内匹配，非证明语义标注正确；它不hash自身或.gitattributes。整个下载约63.6GB是资产包，不是仅模型权重大小或峰值显存。[S2]

## 运行合同与公开材料缺口

> [!tldr]
> 参考配置四张GB200同节点，其他硬件未验证；默认推理不训练，注释适配块却依赖包外材料。

公开卡要求兼容Cosmos-framework revision、PyTorch/CUDA/FFmpeg，使用failuregen.release.materialize_run解析VAE和tokenizer路径。没有读取到完整recipe就不提供猜测脚本路径或声称一键复现。注释FD/ID adaptation需要额外annotations和EEF exports，当前紧凑包未提供；不能把推理包等价为可重训数据交付。

没有Synthetic outputs随卡发布，不能把供体原片、预览或手绘图冒充本轮生成。也没有下游failure detector收益、完整训练量、消融或独立闭环机器人评价。因此只收录“独立适配专项、推理包公开”，不宣称新Cosmos主干或已经证明负样本增强有效。

## 许可、研究判断与来源

> [!insight]
> 若用于失败数据构造，至少需要“生成是否发生目标事件”与“事件是否真能改善检测/策略”两级验收，前者不能替代后者。

把固定动作迁移、随机动作扰动和自然失败真实数据作为不同来源，按任务/场景/episode隔离训练验证，记录每例生成失败/拒收率、事件标签一致性，再在独立真实失败集测检测器/策略。不要用测试失败轨迹回流训练后仍称未见泛化；环境与行为分布变更需要独立评价。

NVIDIA收集的视频、遥测、元数据和prepared actions为CCBY4，署名并标改动；Cosmos3Nano为OpenMDW1.1，Qwen tokenizer与WanVAE为Apache2，代码与文档条款分别查。不能把数据CCBY4扩展为整个63.6GB所有组件统一许可。

关联：[[Topics/13_base_model/Microsoft_Phi/Variants/261204_Sico_GUI/Sico-GUI|有助手介入的纠错数据]]；原Cosmos基础族保持既有日期，本支线不冒充新通用正代。

来源：[S1官方完整模型卡](https://huggingface.co/nvidia/failure-gen-yam-bimanual-inference)、[S2官方release metadata](https://huggingface.co/nvidia/failure-gen-yam-bimanual-inference/blob/main/release.json)、[S3兼容框架revision](https://github.com/NVIDIA/cosmos-framework/commit/cf5d68c00d97ccd2480a2320ed652b92dec63102)、[S4当前Cosmos导航](https://github.com/NVIDIA/cosmos)。recipe直接入口与实际首发日待后续补证。


> 📊 相关可视化: [[failuregen_yam_poster_zh.html|中文 Poster]]
