---
title: "GPT-Ada · Voyager preview"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, ada]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# GPT-Ada · Voyager preview

> [!tldr] Voyager 是接入计划，Ada 是其中第一个模型
> GPT-Ada 以企业受邀预览方式提供，面向软件、工程、机器人等复杂任务。不能将 Voyager 合作项目名当新模型，也不能把若干“Voyager候选模型”的成绩全部归给 Ada。

## 日期与模型身份

官方 Voyager 公告和 GPT-Ada System Card 都标 **2026-12-21**，仅日级，无可确定的发布小时或时区。System Card 形式是 GPT-6.3 Astra 的 addendum，但明确命名新模型 Ada；保留独立预览型号，不将其重命名为GPT7或猜测新参数代际。

通过OpenAI及云合作方给少量可信企业邀请预览，需资格、地区和额外preview条款。不是公开给所有人的标准API，也没有开放权重、公开价格或完整SLA。System Card 明确输入为文本/图像/音频，输出文本。视频作品由软件/渲染工具生成，不代表原生视频输出。

![手绘模型与接入计划](src/assets/handdrawn-ada.png)

## 训练与评测口径

System Card 描述多源数据过滤个人信息，以及通过RL训练推理、反思与改进策略；未披露参数、层数、训练token或完整RL配方。对旧模型的对照可能采用后来版本，和首发时分数不同。安全评估中的最高观察值、Persistent模拟时间预算、不同scaffold和关闭生产防护的测试，都不能当作普通产品的默认表现。

本轮亲读公告与System Card的模型、输入输出、评估口径和可靠性相关内容，保留完整HTML作第一手来源。对高风险专业评估只记录官方风险分级与防护状态，不提供操作性复现。GPT-Ada被官方评为Cyber Critical、Bio/Chem High、AI Self-Improvement High；这是厂商框架内评估，不是独立认证或风险为零的保证。

## 工程结果及关键分母

64位RISC-V核设计使用RV64GC规范、固定面积上限，EDA估算性能，Spike仿真检查行为。Max时90%设计满足三项条件，**通过设计**平均估计吞吐为参考核5.0倍，GPT6.3 Astra通过设计2.1倍、6.2 Astra1.6倍。没有把失败设计纳入同一个吞吐均值，也不是制造后硅片实测。GDPx芯片部分Ada Persistent37.1，对Fable5.2的15.6；对照预算与推理模式不同。

![官方CPU仿真画面](src/assets/official-14.webp)

内核优化官方说提高Codex中GPT6.3 Astra吞吐超过30%而延迟相近。Kimi K3.1 Pro优化分别使用GB300 NVL72（每架72GPU）与MI355X（每台8GPU），AgentX1.0相对当时公开实现，保持模型质量，由SemiAnalysis验证。把$100M硬件降到最低$28M是依赖目标生成速度的估算，不是任意部署都省72%。

## 长项目案例：完成复杂任务并非没有资源代价

工程师指定safe Rust、无标准库/外部依赖、可保存恢复与隔离要求，再由约70个同时活跃Ada agents协作两天，累计约3000 agent-hours、12000 vCPU-hours、近50000 RAM-GiB-hours；平均约270CPU和超过1TiB RAM。代码和测试超过375000非空行，选定JS测试超过98%通过。工程师先做初版2130词/88消息，全部产出4157词/178消息。

这些数字支持“大规模多代理编排实现定制系统”的案例，不支持“一个提示、零人工、零资源完成生产引擎”。选定conformance测试不等完整JavaScript语义覆盖，后续准备生产也不等已全面上线。

## 机器人、预测与归因边界

机器人公告使用50个相同任务，在真实平台和仿真中报告改进。打印机取花瓶视频将四段会话约73分钟（包含连接中断）压成58秒；不能用视频长度当端到端耗时。钢琴例从59音符错12到全对是在反馈与仿真试验后，不是一次零样本成功率。

![官方机器人演示静态图](src/assets/official-26.webp)

ForecastBench是824题、9轮、所有五模型知识截止之后，检索限于截止前网页归档，Brier误差相对市场/社区共识减少14.5%；公告这里写的是**Voyager候选模型**，不是清楚可锁定Ada的公开固定版本。Mazda阻力降低9.3%同样是候选模型的仿真结果。动画拉力车、物理工程和代码到视频等混合了Ada和在研候选能力，逐项保留归属，不能合为Ada单模型benchmark。

> [!insight] 训练数据应保留“验证器与预算”
> 这份公告最有用的信号是复杂工作由外部可计算反馈推进：EDA、编译测试、仿真与任务验收。只有模型名没有工具、资源、人工介入和失败尝试，无法复现这类能力，也不能算同条件成绩。

## 局限与资料不足

没有公开权重、标准API价格、参数和完整训练账本；企业邀请预览资格尚未实际申请，本轮未推理调用。机器人长期安全和跨硬件可靠性仍需更高标准。公告还谈在研能力，厂商演示不能证明开放世界普适可靠。相关：[[GPT-6.3-Astra]]。

## 一手来源与离线归档

- [官方来源 1](https://openai.com/index/voyager/) · [followup-voyager.html](src/followup-voyager.html)
- [官方来源 2](https://deploymentsafety.openai.com/gpt-ada) · [followup-ada-system.html](src/followup-ada-system.html)


> 📊 相关可视化: [[Topics/13_base_model/OpenAI/261221_GPT_Ada/ada_poster_zh.html|中文Poster]]


## 12/24官方资料修订：Animating worlds是Ada案例，非新模型

OpenAI于官方日级2026-12-23发布[Animating worlds](https://openai.com/index/animating-worlds/)，介绍Voyager中GPT-Ada配合代码与专业3D工具制作可编辑动画。角色、场景、材质、摄像机可分别修改，艺术家反复提示或接手编辑；不能说成一条prompt自动交付的无人工电影，更不能据此新增一个世界模型节点。

例子包括围巾连续布料模拟；水下9百万网格单元与玻璃两表面的光路；露滴0.14毫米尺度、重力/表面张力和风对叶片的影响；四种刚度/阻力不同纤维；闪电照亮云层的超过1200万条模拟光路。数字描述所展示模拟，不是模型训练分辨率、模型参数、速度、物理真实性或跨任务成功率。

从同一3D场景衍生可玩游戏，以及改变恐龙光照、天气、外观的11步例子，体现代码产物可编辑性；官方没有提供盲测分母、失败率、艺术家耗时或公平基线。下方两张静态原图是展示素材，本轮未下载或播放影片/音轨。

![官方动画展示静态素材1](src/assets/official-animation-1.webp)

![官方动画展示静态素材2](src/assets/official-animation-2.webp)

Sound音效能力另有专用文本到音频模型系统卡；不能因Ada演示调用声音工具就把二者混为一个底层模型。[[OpenAI/Variants/261223_Sound/Sound|Sound专项笔记]]单列其数据、安全、溯源及信息不足。
