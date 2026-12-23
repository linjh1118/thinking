---
title: "Nemotron Labs Dory2.0 · 4B"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, dory]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# Nemotron Labs Dory2.0 · 4B

> [!tldr] 计算深度可调，参数固定；两循环往往比四循环更划算
> Dory2.0让同一个24层块每token重复1–4次，并用高循环的自己教低循环的自己。关键不是“4B比35B强”的单句宣传，而是明确的深度、精度、输出长度和每解成本折中。

## 首发与版本

官方博客 `article:published_time` 为 **2026-12-22T00:00:00-08:00**，换算北京时间 **12/22 16:00**。HF组织BF16首次publish为UTC12/22 17:26:30.107，即北京12/23 01:26:30.107，是后续权重公开。建仓12/20、lastModified均不作首发。BF16、NVFP4和GGUF合一族；Dory1.0保留前代，本型号架构和训练新增明显，列循环语言模型专项支线。

![手绘循环与训练](src/assets/handdrawn-dory.png)

## 架构：重复计算哪些东西

4B稠密混合模型，总计52层（GDP、attention、MLP分别计层）：输入14层、共享循环24层、输出14层。有效访问层数是28+24k，因此k=1为52，k=4为124。23 GDP、6 attention、23 MLP，其中3个attention在循环块。GDP使用固定大小状态，序列长度不让其每token状态增长；attention缓存仍随上下文增长。最大上下文256K。

每次循环重新加上输入块输出，再经共享块得到候选修订。adaptive-delta gate按token与通道控制保留多少修订。循环conditioning同时编码i/k的进度与k/4的总预算，区分“第2/2轮结束”和“第2/4轮中途”，映射到256维向量再调制层。权重共享不意味着每轮没有计算。

![官方完整架构](src/assets/official-dory2_architecture.png)

## 完整训练链

预训练7T Nemotron3 Ultra数据，序列8K：先3.5T仅一循环，后3.5T混合1–4循环；后半段旋转10%数据并行rank固定一循环，其余用共同抽取k，梯度平均。估计层执行成本为全程一循环的1.31倍。再50B token将上下文扩到256K，维持混合深度与一循环override。

SFT用Nemotron3.5 Super文本后训练数据4 epochs、256K packing，含思考和非思考。RL为NeMo RL异步GRPO/RLVR **200 steps**，覆盖代码、Agent、推理、长窗、指令和安全。RL前一循环每候选prompt生成8次，只保留平均奖励严格在0与1之间；循环分配4:1:1:1偏向便宜的一循环，并按难度分位与随机数混合路由（难度权重.3）。同组回答共用k，避免组内不同计算预算污染相对奖励。

最后depth distillation是on-policy：学生以低循环生成，较高循环对相同token给概率，推动学生偏向高循环更认可的token。不另需要教师权重、答案或verifier。它不证明完全摆脱前面RL验证器；只是最后蒸馏阶段不依赖这些标签。

## 成绩与消融

官方13项平均43.3→55.0→57.8→58.6；GDPval进入均值前做(Elo−500)/20转换，不是不同指标直接简单平均。AIME25为74.8→94.6，SWE Verified47.1→65.5；τ³ Banking在k3为20.0，k4回到19.7，Terminal-Bench2.1也从k3的30.8降至k4的30.1。不能把端点改进写成每步必然单调。

![官方完整对照表](src/assets/official-dory_benchmark_table.png)

全部13行、五对手和四循环见文末完整表；卡内是BF16、NeMo Gym/NeMo Evaluator SDK一致harness、每setting单次运行，无重复实验误差条。HLE15.8、GPQA75.6、Terminal30.1、SWE65.5仍落后若干更大模型。最高均分不等于所有知识和代理任务最强。

一循环depth distillation均分38.5→43.3，高低循环差距19.6→15.3；IFBench每循环相对下降0.9%至3.6%，GDPval四循环、Banking一/四循环也退化。保留这些代价，不能只说蒸馏无损提升。

## 推理成本、缓存与自投机

输出token相对一循环，k2/3/4减少34%/42%/44%（跨13项几何均值），不意味着墙钟相同比例下降。每解成本把失败尝试的生成成本也放进分子；两循环13项中10项更低，SciCode/GDPval/TB2.1超过减半；四循环仅6项更低。

last-loop KV选项共享循环attention缓存，每token各循环覆写，后续token看先前token最后循环的KV；attention缓存保持一循环大小。默认逐循环缓存在k4为一循环2.5倍。GDP仍每循环各自固定状态。k4平均约损1.4点（10项），不是完全无损。

自投机以同checkpoint k1逐个草拟4token，k4一起验证，用rejection sampling保持k4分布，输入块KV共享。batch1、1K/8K prompt解码1.73/1.78倍，batch64缩为1.29/1.45倍；平均每pass约4个含bonus。不是额外加入第二套小模型，也不是prefill或整任务普遍1.78倍。

## 部署与资料边界

OpenMDW1.1条款；NVFP4实际混合NVFP4/MXFP8权重与BF16激活，GGUF是BF16导出，不能因扩展名就叫低比特量化。模型卡vLLM支持PR仍review，部署示例只是官方建议，本轮未装包、跑代码或下载权重。完整数据配比、精确随机seed、所有评测请求和独立复测仍缺。

> [!insight] 对Agent训练的启发
> 固定权重内的深度预算提供了可测的训练/推理协同接口。最值得比较的是同预算有效完成任务成本、课程路由和高深度自蒸馏后的跨任务退化，而不是只比较参数量。

相关：[[Dory1.0-4B]]、[[Nemotron-Cascade-3]]。

## 一手来源与离线归档

- [官方来源 1](https://research.nvidia.com/labs/nemotron/dory2.0/) · [followup-dory-blog.html](src/followup-dory-blog.html)
- [官方来源 2](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16/resolve/main/README.md) · [card-nvidia--NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.md](src/card-nvidia--NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.md)
- [官方来源 3](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-NVFP4/resolve/main/README.md) · [card-nvidia--NVIDIA-Nemotron-Labs-Dory2.0-4B-NVFP4.md](src/card-nvidia--NVIDIA-Nemotron-Labs-Dory2.0-4B-NVFP4.md)
- [官方来源 4](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF/resolve/main/README.md) · [card-nvidia--NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF.md](src/card-nvidia--NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF.md)


### 官方完整表 1

官方BF16模型卡完整表

| Category | Benchmark | Dory2.0-4B | Dory2.0-4B | Dory2.0-4B | Dory2.0-4B | Qwen3.5 4B | Qwen3.5 9B | Gemma4 12B | Gemma4 26B-A4B | Qwen3.6 35B-A3B |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Category | Benchmark | K=1 | K=2 | K=3 | K=4 | Qwen3.5 4B | Qwen3.5 9B | Gemma4 12B | Gemma4 26B-A4B | Qwen3.6 35B-A3B |
| Agentic | GDPval (knowledge work, Elo) | 651 | 878 | 941 | 943 | 424 | 546 | 657 | 752 | 987 |
| Agentic | τ³-Banking | 10.7 | 18.4 | 20.0 | 19.7 | 5.0 | 7.2 | 8.6 | 13.7 | 9.5 |
| Agentic | Terminal-Bench 2.1 | 14.5 | 25.8 | 30.8 | 30.1 | 14.9 | 24.2 | 24.6 | 35.1 | 43.4 |
| Knowledge | HLE (Humanity's Last Exam) | 8.5 | 13.7 | 15.7 | 15.8 | 11.3 | 15.4 | 13.7 | 17.8 | 19.2 |
| Knowledge | GPQA (graduate-level science) | 65.7 | 72.5 | 74.6 | 75.6 | 77.7 | 80.9 | 73.4 | 80.4 | 85.4 |
| Math | AIME25 | 74.8 | 91.4 | 93.2 | 94.6 | 78.3 | 86.4 | 80.7 | 88.5 | 92.0 |
| Math | AIME26 | 72.8 | 89.6 | 91.4 | 93.4 | 80.9 | 86.5 | 82.3 | 87.0 | 92.1 |
| Math | IMO-AnswerBench (olympiad math) | 59.2 | 76.6 | 81.4 | 82.8 | 65.5 | 70.7 | 65.6 | 76.0 | 80.4 |
| Coding | SciCode | 20.3 | 32.4 | 35.2 | 35.2 | 25.8 | 28.2 | 37.9 | 40.3 | 37.2 |
| Coding | LiveCodeBench v6 | 57.8 | 72.8 | 76.0 | 77.4 | 56.7 | 66.5 | 76.2 | 79.9 | 79.3 |
| Coding | SWE-bench Verified | 47.1 | 61.5 | 64.1 | 65.5 | 54.7 | 61.0 | 47.3 | 57.5 | 69.9 |
| Instruction following | IFBench | 67.0 | 72.7 | 75.3 | 76.0 | 53.8 | 58.9 | 73.4 | 77.9 | 57.4 |
| Long context | AA-LCR | 57.0 | 69.2 | 72.2 | 73.0 | 64.7 | 68.4 | 58.9 | 64.6 | 68.5 |

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/261222_Dory2_0_4B/dory_poster_zh.html|中文Poster]]
