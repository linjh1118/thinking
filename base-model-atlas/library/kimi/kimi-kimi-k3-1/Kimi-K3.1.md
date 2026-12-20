---
title: "Kimi K3.1 Pro — 多域联合 RL、长程交付与事实可靠性"
type: model-note
html_tabs: true
updated: 2026-12-20
authors: ["Moonshot AI / Kimi Team"]
year: 2026
venue: "Kimi Tech Blog"
url: "https://www.kimi.com/en/blog/kimi-k3-1-pro"
tags: [model-note, kimi, agent-training, reinforcement-learning, long-context]
status: read
rating: 4
created: 2026-10-24
related: ["[[Kimi-K3]]", "[[Kimi-K2.6]]"]
---

# Kimi K3.1 Pro

> [!tldr]
> 这次最值得研究的不是“又大了多少参数”，而是**沿用 K3 做更大规模后训练，把数百领域的联合 RL、长上下文执行、沙箱与环境质量检查一起扩展**。官方在长程编码、CAD、金融和事实准确性上给出了结果与大量评测脚注；但没有披露可复现的 K3.1 训练 recipe。Pro 与 Highspeed 合并为 K3.1 family，不把加速服务当另一代。

> [!warning] 原始资料不足：当前不能达到完整技术报告精读深度
> 本笔记已逐段阅读官方博客、全部评测脚注并保存八张官方图。**现已核到官方 HF 模型卡、配置、许可证和权重文件列表，独立 K3.1 Tech Report 仍待核**，因此无法达到 K3 原报告那种架构、训练超参数、数据比例、消融与复现审计的深度。这里明确承认资料不足，不用 K3 的旧报告填成 K3.1 的新增事实。发布博客承诺在 11 月 4 日前开放；11 月 5 日巡检核见官方 HF 仓库。11 月 2 日是仓库初始提交时间，公开可见时间尚待独立证实。

![Kimi K3.1 Pro 官方主视觉](src/assets/hero.webp)

## 12/20服务变体与路由合同

12/20官方Kimi Code合同补充：K3.1 Pro Highspeed与Pro能力相同，官方称约2–3倍速度、约2倍额度消耗，未给匹配负载的独立测速，合回K3.1而非新正代。Pro/Highspeed均仅thinking，关闭返回400；无模型或1M权限返回403，超窗返回400。错误模型ID可能静默回退K2.8 Preview非思考，必须核对响应model与实际请求。原生Responses/chat completions/messages优先，跨协议代理可能改变行为。换模型或effort建议新会话，避免旧推理链干扰与cache失效。

## 发布、模型与服务：三个概念分开

> [!tldr]
> 10月24日是服务首发，Pro与Highspeed属于同一family；服务速度、开放权重与训练方法分别核验。

| 项目 | 本轮确认 | 不应误读为 |
|---|---|---|
| 首次服务发布 | 官方 Research 索引明确 2026-10-24；正文写当日上线 | 图片 URL 中的 20261023 不是首发日 |
| K3.1 定位 | K3 的后训练升级，3T-class，1M-token context | 新预训练架构、精确 3T 总参数或 3T 激活参数 |
| Pro Highspeed | 同时推出，官方称速度为 Pro 的 2–3 倍 | 独立新正代，或同等预算下所有任务端到端固定快 3 倍 |
| 服务渠道 | Kimi.com、移动端、Kimi Work、Kimi Code、API | 每个账号、地区与企业默认都已打开 |
| 开放权重 | 官方 HF 卡、配置、许可证和权重分片列表已核到 | 精确公开日、实际部署成本、Highspeed 同预算对照仍需证据 |

API 模型名为 `kimi-k3.1-pro` / `kimi-k3.1-pro-highspeed`。企业管理员在首发时需要主动启用，默认关闭；Kimi Work 要求 3.1.0 或更新版。API 的 Zero Data Retention 是服务选项，不是“所有产品永不保存数据”的普遍承诺。本轮没有调用服务、提交私有数据或下载权重。

## 一、能力从哪里来：联合 RL 的系统边界

> [!tldr]
> 已知沿用K3扩展多域联合RL，环境质量控制与失败诊断是关键；完整训练配方尚未公开。

博客明确说 K3.1 Pro 在 K3 上增加后训练算力，联合优化数百个下游领域。为维持可预测的算力收益，改进横跨 RL 框架、长上下文推理、训练效率、沙箱、rollout 调度与统一环境质量检查平台。

**我的判断：环境吞吐和环境可信度已经是模型训练方案的一部分。** 长任务的训练成本不是生成多少 token 就结束：工具调用、沙箱恢复、错误反馈和最终验收都会改变训练信号。没有公开配比、reward 实现和训练曲线，不能由一句“联合 RL”反推出具体用 GRPO、PPO、哪种 teacher 或多少条样本。

当前能确认“延续 K3 的能力基础”，不能确认 K3.1 修改了多少 KDA/MLA 层、专家数、视觉编码器或上下文并行策略。旧版结构见 [[Kimi-K3]]；两者证据边界分开记录。

## 二、长程编码：从完成单题到诊断整个系统

> [!tldr]
> 长程编码成绩受harness、硬件与judge设置影响，应单列系统诊断和任务完成证据。

![官方编码、科研与知识工作评测总图；完整保留，不裁掉不利指标](src/assets/benchmark-overview.webp)

| 评测 | K3.1 Pro | 对照或变化 | 关键口径 |
|---|---:|---|---|
| Terminal-Bench 4.0 | 65.7 | Opus 5.5：66.4；GPT-6 Astra：58.2 | Kimi 用 Claude-Code；他模取博客/官方榜较高者 |
| Terminal-Bench Science 0.1 | 38.1 | GPT-6 Astra：68.1；Opus 5.5：63.3 | 科学任务仍有明显距离，不写成全面领先 |
| SWE-Marathon v1.1 | 51.7 | Opus 5.5：46.3；DS-1017：40.0 | Kimi 与 DS 使用 Claude-Code；其余来自榜单 |
| 内部 Kimi Code Bench 3.0 Long-horizon | 61.2 | K3：55.95，提升 5.25 个百分点 | 内部集，未公开完整可复现任务与 grader |
| Agents’ Last Exam v1.1 | 43.2 | Opus 5.5：42.6 | 122 题含 86 CLI；违背任务要求的捷径计零 |

人类行走控制器案例比单张榜单更能说明训练目标：基于 human-atlas，167 次 mission、420 次独立 review，把仿真人体从很快倒下改到交替步行 11.2 秒；发现 reward shaping 不能改善手臂动作后，改做开环动力学探测，修正 36 处肩部肌肉力臂错误再重训。

这里的“独立 review”是官方案例中的检查轮次，**不等于 420 名独立人类评审，也不是通用机器人成功率**。11.2 秒是一个仿真案例结果，不证明真实人体/机器人控制迁移。研究价值在于：失败可能来自环境模型，而不总是策略不够强；继续调 reward 可能只是在补偿错误 simulator。

## 三、CAD：工具收益和模型单次生成能力拆开

> [!tldr]
> CAD的有工具与无工具评测分别解释，不能把外部工具收益归入单次生成能力。

![官方 BenchCAD：同一图中保留有工具与无工具](src/assets/benchcad.webp)

BenchCAD 是从多视角渲染重建 CAD 代码，指标为 Voxel IoU；Kimi 对开放模型使用从 17,900 个案例中随机抽取的 1,000-case 子集、最高 effort。带工具使用 Claude Code，无工具则用官方 prompt/scoring 单次生成。闭源对照部分引用其 system card，不保证完全同一采样子集与执行预算。

| 模型 | 有工具 | 无工具 |
|---|---:|---:|
| Claude Opus 5.5 | 96.2 | 73.0 |
| GPT-6 Astra | 95.9 | 未报告，不补零 |
| Kimi K3.1 Pro | 92.7 | 72.8 |
| Claude Fable 5.1 | 92.6 | 60.6 |
| DeepSeek-V4.1-Flash-1017 | 81.6 | 41.2 |

Kimi 的有/无工具差为 **19.9 个百分点**，是这个评测条件下的系统收益，不是隔离了所有因素的工具因果消融。调用 Blender/CAD 脚本不要求一定有 MCP connector；connector 形式不是模型能否使用工具的定义。3D Make 是同轮产品入口，不能另立一个基模正代。

## 四、金融：可审计交付比“看起来专业”更重要

> [!tldr]
> 金融任务关注文件、引用和计算过程可核验，内部评测不等于独立真实业务验证。

![官方金融外部评测](src/assets/finance.webp)

OfficeQA Pro v2 为 64.4，Frontier Finance 为 58.6。后者 Fable 5.1 为 60.8，仍高于 Kimi；不能把一项第一推广成金融全面第一。OfficeQA 的文档输入刻意仅提供渲染后的页图、没有机器可读文本；部分外部模型上网取得参考答案的轨迹被计零。这既影响分数，也说明“工具是否按要求使用”是评测契约。

![官方内部金融对照；内部集不等于独立外部复测](src/assets/internal-finance.webp)

| 内部任务 | K3 | K3.1 Pro | 变化 |
|---|---:|---:|---|
| 金融建模 | 50.4 | 57.6 | +7.2 个百分点；公式联动、财务逻辑与工作簿质量 |
| 金融研究 | 58.8 | 70.4 | +11.6 个百分点；证据可审计与时间截点约束 |
| 商业经营模拟 | 8.9 | 37.0 | 约 4.16 倍；不是绝对成功率提升 4.2 个百分点 |

## 五、事实性：claim-level 与 response-level 不能混写

> [!tldr]
> 事实性按声明与回答分别计量；子集、工具和判定规则需要随结果保留。

![官方事实性图：普通无工具与 Hard 有工具是不同设置](src/assets/hallucination.webp)

内部 Hallu Bench Hard 的 claim-level 错误率从 K3 的 23.4% 降至 8.3%；绝对下降 15.1 个百分点、相对下降约 64.5%。而“含至少一处事实错误的回答占比”变成旧版的 42.4%，是**另一个 response-level 指标**，不是错误率等于 42.4%。

![依据原数值的相对降幅，MathJax离线渲染；不是训练目标](src/assets/relative-reduction.svg)

这是依据官方数字的算术核验，不是 Kimi 公开的训练目标。Hard 有工具图里 GPT-6 Astra 为 5.5、Kimi 为 8.3；普通无工具图中二者为 4.2/5.4。两图难度、工具条件不同，不把 5.4→8.3 当“使用工具导致幻觉上升”的消融。该集合刻意压测容易出错的问题，不能当日常使用错误率，更不能当金融投资可靠性保证。

## 六、安全评估：同时改中训练数据与 RL 环境

> [!tldr]
> 风险过滤同时影响中训练与RL环境；pass@3、单次成功率及高token开销不能混用。

![官方 xdev-bench-hard 结果；harness 与 token 消耗同时保留](src/assets/cyber.webp)

官方在一般 mid-training 语料与 RL 环境混合里发现 cyber 能力相关来源，对两阶段分别过滤，并保留通用编码任务。在内部 xdev-bench-hard，未做风险削减的 checkpoint 为 90.5% pass@3，最终版为 81.0%；K3 为 33.3%。过滤降低了该条件下的能力，但并未消除通用编码向安全研究的迁移。

这个集合不是普遍安全认证：不同模型使用 Kimi Code、Claude Code 或 Codex；pass@3 与单次平均成功率不同，且没有硬时限和输出 token 上限。最终版单次平均成功率为 64.5%，不能用 81.0 代替；每成功轨迹约 159.8M input / 546K output tokens 也反映昂贵的上下文重复处理，不是上下文窗口大小。我们只记录防御与风险评估结论，不复现攻击过程。

## 七、博客脚注里最值得保留的评测条件

> [!tldr]
> 每项benchmark固定effort、工具、judge、硬件与预算，不能笼统称所有对比完全同条件。

默认 K3.1 用 max effort、temperature 1.0、top-p 0.95；BrowseComp 是例外，top-p 1.0，200K 触发压缩、最多 500 步。不同 benchmark 的 harness、judge 和预算不能被统一概括为“完全公平”。

| 评测类别 | 需要跟随结果保存的条件 |
|---|---|
| Terminal-Bench Science | DS-1017 内测 9.3，但图采用旧 DS-V4.1-Flash 榜单 15.7；不是同一 checkpoint |
| PostTrainBench v1.2 | Kimi/DS 内测使用 H20 而非 H100；judge 改为 DS-1017 max，与官方 GPT-5.6-Terra 不同 |
| ProgramBench | 单题原始成绩 ≥95% 才计 1，否则 0；二值通过率不是原始均分 |
| BioMysteryBench v11 | judge 为 K3；Kimi/Kimi Code、DS/GLM/Claude Code、GPT/Codex，闭源部分引用 system card |
| GDP.pdf | 页图最长边 1152 并穿插 Docling 文本；Gemini-3.5-Flash Medium grader；strict pass |
| GDP.pdf with python | PDF 进入沙箱，允许 IPython；五次运行，task-macro rubric mean；和上一行不是同指标 |
| MCP Atlas | 公共 500 题、100-turn 限制、Gemini 3.1 Pro judge |
| DECK-Arena / Design Bench | 多种生成工具加搜索/图生图，自动 grader 在 10K+ 人类判断上校准；不是原生单次文本模型分数 |

## 八、对 Agent Training 的启发与下一步

> [!tldr]
> 优先复现环境质量与终态验证机制，固定六类条件后再判断训练收益。

> [!insight]
> **我对这次升级的判断：最值得借鉴的是“环境质量平台 + 多域 RL + 终态交付”这条闭环，不是照搬宣传榜单。** 应把模型权重、harness、工具、judge、预算和任务合规性作为六个独立字段保存。先固定它们，再比较训练是否让长程失败恢复、事实引用和产物可用性更好。

可以转成三个实验，但本轮没有执行或伪造结果：

- 用可执行终态 verifier 区分“完成任务”与“网上找到答案”，单列捷径违规率，避免奖励错误的成功。
- 对 simulator/task 失败先做环境诊断：固定模型，检查工具、状态与 oracle；不能把坏环境反馈直接变成偏好或 RL 负奖励。
- 固定任务与工具，分别记录 claim-level factuality、最终产物质量、pass@1/pass@k、总 token、工具调用和 wall time；Highspeed 是否降低每成功任务成本需要实际对照，不从 2–3× 服务宣传外推。

待补：独立技术报告、后训练样本/奖励/采样比例与消融、同预算 Highspeed 质量/时延、权重首次公开的精确时点。

## 来源与关联

> [!tldr]
> 优先阅读官方博客及脚注；历史模型关联只作对照，不替代本代独立证据。

- [S1 · 官方 Tech Blog 与全部 Footnotes](https://www.kimi.com/en/blog/kimi-k3-1-pro)；离线原文 `src/tech_blog.html`，八张图统一保存在 `src/assets/`。
- [S2 · 官方 Research 索引](https://www.kimi.com/en/blog/)；本轮证据 `src/release_watch_evidence/2026-10-24/0934/blog-kimi.html` 明确日期。
- [[Kimi-K3]]：上一代架构、长上下文与后训练基线；不替代 K3.1 专属资料。
- [[Kimi-K2.6]]：从执行密集任务到更长程交付的历史对照。

> 📊 相关可视化: [[kimi_k3_1_poster_zh.html|Kimi K3.1 中文研究 Poster]]

## 11 月 5 日核见官方权重仓库

> [!tldr]
> 官方权重补足架构、配置与许可；首次公开精确时点和完整训练超参数仍待核。

[Moonshot 官方 HF 模型卡](https://huggingface.co/moonshotai/Kimi-K3.1-Pro)列出 2.8T 总参数、104B 激活参数、93 层、1,048,576 token 上下文、MoonViT-V2 视觉编码器，以及 QAT 的 MXFP4 权重和 MXFP8 激活。69 层 KDA 搭配 24 层 Gated DSA；后者替换 K3 的全注意力 Gated MLA，索引 Top-K 为 2,048。稀疏索引选择的是注意力候选，上下文窗口是可接受的输入范围，两者不是同一限制。

这一披露补足了博客中缺失的架构和权重信息。保留 10 月 24 日服务首发日期。官方仓库的 [提交历史](https://huggingface.co/moonshotai/Kimi-K3.1-Pro/commits/main)记录 11 月 2 日初始提交；本轮只核验文件清单，未下载权重。发布使用专用 [Kimi K3.1 Pro License](https://huggingface.co/moonshotai/Kimi-K3.1-Pro/blob/main/LICENSE)。后训练样本比例、具体 RL 超参数和长上下文延迟仍无完整证据。

## 11月12日核见NVIDIA NVFP4量化分发（不新增代际）

> [!tldr]
> NVIDIA NVFP4属于已有K3.1的量化分发，保留完整对照及配置边界，不重复计为新发布。

[NVIDIA官方模型卡](https://huggingface.co/nvidia/Kimi-K3.1-Pro-NVFP4)明确称其为Moonshot K3.1 Pro的量化版本，并标注分发日11/10/2026。保留10月24日家族服务首发，不用新观察到仓库的时间替代首发，也不在30天表重复计数。模型卡同时要求NVIDIA Open Model Agreement和底座专用许可；不能由“commercial use”一句话推断无附加义务。

ModelOpt v0.48.0将路由专家由MXFP4转为NVFP4，input scales设1.0；共享专家与KDA使用MXFP8、动态学习激活scale，MLA保持BF16。主KV/indexer cache FP8、SSM state FP32。卡称vLLM、Blackwell GB300，示例TP8；这些是声明配置，不是本站吞吐、显存或端到端成本实测。

| 卡内对照 | MXFP4 | NVFP4 |
| --- | ---: | ---: |
| GPQA Diamond | 93.97 | 93.84 |
| AA-LCR | 81.69 | 82.06 |
| IFBench | 73.40 | 73.40 |
| MMMU Pro | 81.68 | 81.79 |
| SciCode | 59.52 | 59.47 |
| Terminal-Bench 2.1 | 88.20 | 87.78 |

| KVV卡内对照 | Moonshot | NVIDIA NVFP4 |
| --- | ---: | ---: |
| OCRBench | 87.20 | 86.70 |
| MMMU-Pro | 84.10 | 84.10 |
| ToolCall | 97.20 | 97.40 |
| BEAM 1M | 39.20 | 38.70 |
| DeepSWE | 75.50 | 77.40 |

第一张表标temperature1.0、top-p0.95；KVV卡称沿用官方thinking/repeats/harness设置，但本轮未独立审计KVV全套配置或运行。表中的MMMU-Pro 81.79与84.10来自不同评测设置，不能相互覆盖。数值含正负变化，不能概括为量化后全项提升或无损；未下载权重、执行示例命令或实际复测。

11月12日午间官方NVFP4卡新增SGLang nightly示例（TP8），量化配置、对照数值和11/10分发声明未变。只记录部署文档变化，未运行镜像或命令。
