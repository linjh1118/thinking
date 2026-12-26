---
title: "Ling-3.3-flash — 混合线性MoE与可比性边界"
type: model-note
tags: [model, ling, agent-training]
created: 2026-12-26
updated: 2026-12-26
html_tabs: true
---


> [!tldr] 我的判断
> Ling-3.3-flash延续560B总参数、25B激活的多模态MoE规模，在官方AA Intelligence Index v5.1.1由30到41。更值得研究的是Agent/文档任务与事实可靠性，但评测含自修任务、rubric和专用harness，不能直接搬到原榜。它不是所有代码或专业任务都领先。本轮不运行模型，数字均为官方报告。

## 首发、家族与原始证据

官方inclusionAI组织publish事件为UTC2026-12-25T12:08:06.018Z，即北京时间12月25日20:08:06.018。建仓12/24不是首次公开日期，lastModified也不用作首发。主模型作为Ling3.3主干代际收录；独立训练、专用目标的DSpark另列专项支线，而不是把草稿参数混到目标模型参数里。DSpark只见12/25 update事件，首次公开日未核；其支线保留月级日期和显著缺口。

src保存官方模型卡、HF metadata/config、SGLang cookbook HTML与publish activity。训练内容摘要PDF只保留官方链接，没有下载PDF、权重或执行厂商代码。主卡标MIT，但独立LICENSE文件和猜测的GitHub README端点未取得，不冒称已核对完整许可证原文。官方Intelligence Index图托管在intranetproxy.alipay.com，未取得；保留来源URL，不绕过访问。完整35项比较原图已本地化，可点击原图查看所有九列。

![机制与边界](src/assets/handdrawn-ling33.png)

## 结构：同规模下的混合注意力与稀疏专家

原生接收文本、图像和视频，输出文本。1M精确配置为1,048,576；它是容量声明，不等于任意1M任务都有效。72层主干中63层KDA、9层CSA，7:1组合；配置layer_group_size每8层有一CSA。前4层dense，其余稀疏专家层；512路由专家取8，另有共享专家。hidden4096、64 attention heads、expert intermediate1280、dense10240、vocab157184。CSA indexer32头、压缩比4、top-k2048。

KDA用于低成本线性状态传播，CSA补充稀疏长程访问；不同层承担不同计算，不能把整个模型都称作线性时间、或把top-k当生成上限。架构信息与Ling3.2同规模对照并不能单独归因后训练收益：数据、训练协议和harness可能同时变化，尚缺可复现消融。

配置是BailingMoeV3VLForConditionalGeneration。视觉配置27层、hidden1152、16头、patch16、temporal_patch2；多模态输入并不意味着独立声学或视频生成输出。当前目标仓量化配置明确FP8，并排除视觉、embedding、LM head与部分indexer等模块；不能从一个整体标签推断所有张量同精度，更不能与DSpark发布BF16混为一谈。

## 结果：改进相对前代不等于横向全面领先

模型卡报告：AA指数30→41（+11点）；Terminal-Bench-Science19.1→39.0（+19.9pp）；HLE Diamond18.5→37.1（+18.6）；AutomationBench64.4→78.7（+14.3）。GDP.pdf严格满足所有要求任务比例24.8%→38.0%（+13.2pp），不是按单项rubric平均。

AA-Omniscience幻觉率34.7%→20.8%，减少13.9个百分点、相对约40%；准确率31.8%→34.0%，只提高2.2pp。幻觉率下降不能替代知识覆盖或准确率提升，需同时看拒答/不确定性分布，当前未给完整样本级数据。

![完整官方九模型35项对照](src/assets/benchmark.png)

原图中的反例：FrontierCode-AA2.0为23.9，低于MiniMax32.9与Claude46.9；NL2Repo56.2低于MiniMax71.5；SWE-Marathon36.7低于DeepSeek46.7；APEX63.3低于Gemini82.9；GDP.pdf38.0低于Kimi50.6。缺值是未报告，不当零分。GDPVal-AA1708和AA-Briefcase1633属于各自评价尺度，不能当百分比，也不与其他行算总平均。

## 评测协议：哪些改变阻止直接复用原榜

- FrontierCode-AA2.0由AA评估，不能把所有其他自测项都标成AA独立成绩。
- ProgramBench v1.2.5共200任务，仅官方oracle binary测试：Claude Code下Almost Solved，pass@1且测试通过≥95%记1；它不是所有测试100%通过。SWE-Marathon1.2要求测试100%才记resolved，两个二值分母不可互换。FrontierSWE v2按官方默认指标，使用Claude Code。
- SkillsBench原87题中改32题：19题改rubric，其余13题改指令、教程或材料。Toolathlon108题中改28题，含环境、评分、指令和参考答案修正，并加入防benchmark hacking措施。需冻结修订diff和任务包，各模型在相同修订版重跑后才可比较；不能把这组成绩直接与原版榜单拼表。
- BrowseComp为single-agent pass@1，200k token阈值压缩上下文；在Claude Opus5系统卡blocklist上扩展封锁HF/GitHub全站及镜像，搜索用Perplexity Search API。93.0的有效性依赖检索权限、搜索时间和压缩版本，不能只写“1M上下文”。本轮未调用Claude或任何模型。
- OfficeQAPro v2所有模型使用Claude Code2.1.152，给完整PDF corpus，同时给PDF逐页图像与官方预解析JSON，禁止在线取参考答案。68.2是在这种Workspace形态下，不是原始PDF-only独立解析能力证明。
- Chartography_with_tools取五次平均，未给逐次方差和CI；其他表内w/CI标签沿原名保留，不自行展开其含义。

## 部署与公开资料不足

推荐temperature1.0/top_p0.95/top_k20；默认thinking，可按请求enable_thinking=false。SGLang ling3.3专用镜像，原卡提供8×141GB级GPU标准1M方案；4×GB300需TP4与特定BF16 GEMM后端。vLLM示例需匹配当前实现。镜像tag/配方不是所有硬件均可运行的承诺；正式评测须固定commit/digest、硬件、并发、真实工具协议和解析器，本轮不拉镜像、不调用模型。

资料不足：未给训练token量、数据配比、SFT/RL各阶段细节、reward设计、全量harness revision与逐题答卷。训练内容摘要PDF仍只是官方链接，不能把未读摘要当训练配方。独立MIT license文本缺口保留。

> [!insight] 对Agent Training的启发
> 同时记录真实交付成功、事实可靠性和工作任务成本，避免用单个混合指数替代研究问题。比较Ling3.2/3.3应冻结同一修订任务包、Workspace、工具、搜索与预算；对专门修过的32/28题另做分层，不把环境修复收益误写成模型能力收益。DSpark实验独立控制解码开关，在同任务与生成分布下观察AL、真实延迟、吞吐与最终答卷质量。

## 全部Ling列转录与架构原表

下面转录35项Ling列，完整九模型对照以上方原图为准，不用省略号替代数据。单位沿benchmark原尺度，幻觉率越低越好。

| Benchmark | Ling-3.3-flash 官方值 |
|---|---:|
|Terminal-Bench4.1|61.1|
|SWE-Atlas QnA|65.6|
|DeepSWE v1.1|74.3|
|FrontierCode-AA2.0|23.9|
|NL2Repo|56.2|
|ProgramBench|43.3|
|SWE-Marathon1.2|36.7|
|CWE-Bench|63.0|
|DeepsecBench|35.4|
|FrontierSWE v2|33.2|
|CyberGym-E2E|82.4|
|AutomationBench-AA1.5|78.7|
|SkillsBench|78.2|
|Toolathlon|77.2|
|DocOps|61.3|
|BrowseComp|93.0|
|Draco|86.0|
|OfficeQAPro v2|68.2|
|EvolvingResearch-QUP|83.5|
|APEX-Agents1.1|63.3|
|Harvey LAB-AA1.1|18.1|
|Terminal-Bench-Science0.1|39.0|
|AA-Omniscience1.1 Accuracy|34.0|
|AA-Omniscience1.1 Hallucination Rate↓|20.8|
|MMMU-Pro|81.6|
|BabyVision w/CI|92.0|
|ZeroBench w/CI|58.0|
|HLE-Diamond|37.1|
|MedXpertQA-MM|80.3|
|Chartography_with_tools|76.0|
|GDP.pdf AA1.1|38.0|
|JobBench|65.6|
|GDPVal-AA2.1|1708.0|
|AA-Briefcase1.1|1633.0|
|BlenderWorld|67.3|

<table align="center" style="display: table; width: auto; margin: 0 auto;">
  <thead>
    <tr><th>Architecture</th><th>Hybrid-linear MoE</th></tr>
  </thead>
  <tbody>
    <tr><td>Parameter Scale</td><td>Total 560B, Activated 25B</td></tr>
    <tr><td>Number of Transformer Layers</td><td>72</td></tr>
    <tr><td>Attention Layer Composition</td><td>63 KDA + 9 CSA (7:1)</td></tr>
    <tr><td>Number of Dense Layers</td><td>4</td></tr>
    <tr><td>Number of Routed Experts</td><td>512</td></tr>
    <tr><td>Number of Shared Experts</td><td>1</td></tr>
    <tr><td>Number of Activated Experts</td><td>8</td></tr>
    <tr><td>Number of Indexer Heads</td><td>32</td></tr>
    <tr><td>Indexer Compression Ratio</td><td>4</td></tr>
    <tr><td>Indexer Top-k</td><td>2048</td></tr>
    <tr><td>Number of Attention Heads</td><td>64</td></tr>
    <tr><td>Hidden Size</td><td>4096</td></tr>
    <tr><td>Expert Intermediate Size</td><td>1280</td></tr>
    <tr><td>Dense Intermediate Size</td><td>10240</td></tr>
    <tr><td>Vocabulary Size</td><td>157184</td></tr>
  </tbody>
</table>

## 相关记录与可视化

[[Ling-3.2-Flash|Ling3.2]] · [[Ling-3.3-DSpark|独立草稿支线]] · [[ling33_poster_zh.html|中文Poster]]
