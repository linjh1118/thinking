---
title: "Gemini Decision 2：多模态证据的一次读取与概率决策"
type: model-note
release: "2026-12-16（北京时间）"
year: 2026
url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/"
tags: [model-note, base-model, google, specialist]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-16
updated: 2026-12-16
---

# Gemini Decision 2：多模态证据的一次读取与概率决策

> [!tldr]
> 新模型把文本、图片、声音、视频和PDF共同作为证据，一次prefill回答多个有界问题，不生成答案token。它适合做Agent的决策部件，执行动作、权限与阈值仍由应用负责；120–170ms是公告条件，不是任意256K输入的延迟保证。

> [!warning] 发布与证据
> 官方UTC12/15 21:00（北京12/16 05:00）首次发布新模型，模型ID gemini-decision-2；不是把新API功能误算为权重正代。亲读首发博客、模型文档与Decisions开发指南，保留原HTML和官方完整结果图。闭源模型没有公开参数、训练数据和配方，未独立运行API。

## 证据共享与三类输出

> [!tldr]
> 共享证据只读一次，但问题、选项和模板同样占输入预算。

![手绘接口解释，不冒充未公开内部架构](src/assets/handdrawn-gemini-20261216.png)

原生支持文字、图像、音频、视频及PDF。最多262144输入token和1–1000个问题，窗口包含所有输入及模板；输出token为0，是评分readout而非没有计算成本。noul给真假概率、choice给候选分布、score给有序等级期望。给类别编号强加次序会改变score含义。

官方称非自回归、共享一次prefill，不公开内部层数/注意力结构，不能画成已知的某个Transformer实现。每次请求共享输入计费一次，问题也计token；公布输入价$0.10/1M、输出$0属于发布时价格，不作永久收费承诺。

## 模型能力、API与产品状态分开

> [!tldr]
> 它不提供聊天、思考链或工具执行，模型输出的判断需应用接管。

AIStudio /GeminiAPI可用，GoogleCloud /Gemini for business为Preview。只走DecisionsAPI；不支持Thinking、system instruction、GenerateContent、chat completions、context caching、function calling或computer-use工具。能判断截图中的状态不等于能自己点击网页。

音频路由不要求外部ASR；但流式、文件预处理、上传与网络时延仍在应用链上。证据被修改、问题集合变化或业务OOD时，概率需要重新校准，不能因官方称calibrated就免做Brier/ECE与阈值验证。

## 官方完整结果与反例

> [!tldr]
> AA指数79，相对Decision1的66提高13分；并不是所有单项领先。

![官方全表：保留RewardBench、WhenCall与Amazon等落后项](src/assets/official-gemini.webp)

| 指标 | Decision2 | Decision1 | 表中更高的竞品（如有） |
|---|---:|---:|---|
| AA Decision Index | 79 | 66 | 表内最高79 |
| AA-Omniscience Decision | 79 | 66 | 表内最高79 |
| MMLU-Pro | 82.8% | 71.5% | 表内最高82.8% |
| LongBench v2 | 64.0% | 55.5% | 表内最高64.0% |
| RewardBench2六子集 | 84.0% | 76.4% | Liquid85.5% |
| Global-MMLU-Lite非英语 | 89.4% | 86.0% | 表内最高89.4% |
| WhenCall | 91.8% | 80.8% | Liquid92.9% |
| Amazon ESCI Macro-F1 | 61.6% | 58.7% | Perplexity62.8% |
| BRIGHT listwise nDCG@10 | 52.3 | 48.7 | 表内最高52.3 |
| MMMU-Pro | 70.9% | 58.5% | 表内最高70.9% |
| MMSI-Bench | 42.3% | 32.9% | 表内最高42.3% |
| Video-MME无字幕 | 84.0% | 79.7% | 其他三列缺测，不能填零 |

除明确标注的F1/nDCG/指数外，官方图称其余为accuracy。博客“ties frontier”是官方表述，不扩展成所有模型/场景的SOTA。本表是官方值，不是本轮独立成绩。

## 延迟演示与可迁移结论

> [!tldr]
> 公告API120–170ms、文档演示和大批量吞吐是不同分母。

示例100份PDF协议判断签署状态，97签署/3未签署，小于1秒；视频2330次decisions、每段10checks共9.7秒。这些是演示案例，不是固定输入长度、硬件与并发的可复现延迟分布；未披露条件时不能对任意256K /1000题承诺同一延迟。

与Nemotron3.5Decision对照：后者文本/JSON、128K、开放权重并有两种layout；Gemini原生多模态、256K、闭源API。AA79 vs66虽引用同一指数体系，精度、服务和数据条件仍不同，不能冒称我们的同条件对测。

## 对Agent训练与Rubrics的判断

> [!insight]
> 先把可核对的局部判断拆为有界问题，让生成模型只处理真正需要开放推理的部分。若rubric自身含糊或证据不足，快速概率不会自动修好标准，应显式设置升级/人工复核。

训练数据隔离、泄漏审查、校准、假阳性与漏检代价、证据模态缺失、共享题数和实际端到端成本都须独立测量。当前内部结构、参数、完整后训练与独立安全材料不足，不编造loss、样本规模或消融。

## 官方来源与关联

> [!warning] 首次发布时间与时区
> 官方原始HTML datePublished=2026-12-15T21:00:00+00:00，北京时间2026-12-16T05:00:00+08:00；页面可见12/15为UTC公告日期，不用dateModified。


> [!tldr]
> 下列为一手材料；本地src保留原件与来源映射，报告PDF只链接，不下载正文。

- [new-gemini-decision-blog.html](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/)
- [new-gemini-decision-doc.html](https://docs.cloud.google.com/gemini-enterprise-agent-platform/models/gemini/decision)
- [new-gemini-decisions-guide.html](https://docs.cloud.google.com/gemini/platform/models/capabilities/decisions/developer-guide)
- [official-publish-evidence.json](https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-decision-2/)

> 📊 相关可视化: [[Topics/13_base_model/Google_Gemini/Variants/261216_Gemini_Decision_2/gemini_decision2_poster_zh.html|中文 Poster]]

