---
title: "Nano Banana 3｜可迭代图像编辑与测量边界"
type: model-note
release: "2026-12-08"
year: 2026
url: "https://deepmind.google/models/model-cards/nano-banana-3/"
tags: [model-note, base-model, agent-training]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-09
updated: 2026-12-09
---

# Nano Banana 3：图像可以拆层、局部编辑与继续修改

> [!tldr]
> 12月8日发布的Nano Banana3强调对设计对象的持续控制：局部选中/涂画/拖动、拆层、文字与色彩控制，以及API/Flow的可编辑分层SVG。它是基于Gemini3.6 Flash的图像专项模型，某些扩展能力还由其他Gemini模型支持；不能把整套产品工作流都归因于一个已公开的内部网络。

> [!warning] 当前材料深度
> 已读官方HTML模型卡、具体产品页、全部能力表与限制，归档网页和官方示例图。没有公开权重、参数、完整训练/后训练配方、评测集和标注协议；没有调用API或独立复测。PDF版本仅保留官方链接，不下载。案例图是Google的生成展示，不能当真实物理现象或本地测试。

## 首发、依赖与输入输出

模型卡明确写**Published8December2026**，且完整模型专页已出现；这比聚合目录的Updated时间有更直接的首发依据。沿独立图像支线收录Nano Banana3，保留2.1旧节点，不将其当Gemini通用旗舰新正代。没有把API功能菜单或上线地域另建节点。

| 项目 | 官方披露 | 应如何理解 |
| --- | --- | --- |
| 基础依赖 | adapted from Gemini3.6 Flash | 不推测参数/内部attention或diffusion结构 |
| 扩展能力 | 例如Gemini4 Hydrogen支持部分新能力 | 产品能力不一定单模型独立完成 |
| 输入 | text64K tokens＋images，context最高1M | 64K文本限制与总context分别记录 |
| 输出 | image4K tokens；text64K tokens | 图像token预算不等于4K像素分辨率 |
| 产品页分辨率 | 2K /4K /8K输出 | 分辨率选择与token预算不是同一单位 |
| 分发 | Gemini、AI Studio/API、Flow等 | 渠道可用是官方声明，非逐账号验收 |

![手绘能力与边界；没有虚构内部架构](src/assets/method_20261209.png)

## 交互编辑到底增加了什么

局部编辑允许用户选中、划线或拖动目标，避免每次重新生成整图；拆层把背景、主体与文字分别暴露为可操作对象，支持透明背景导出。API与Google Flow还可请求分层SVG，文字可继续编辑，图层可调整前后关系、光照、反射/折射、阴影与表面贴图。

这些是**官方功能/工作流描述**，不是对光学规律准确模拟、任意复杂设计文件语义或全部图层永久一致性的证明。SVG产出也不等于公开了模型的可编辑权重。普通raster图、模型产出SVG、产品交互系统三层应分别验收。

| 场景 | 具体控制 | 验证重点 |
| --- | --- | --- |
| 海报迭代 | 只改标题/局部，保留排版 | 未选区域是否变化、长文本错误 |
| 品牌视觉 | hex颜色、字体风格、参考图 | 色值与字形是否精确而非“像” |
| 产品/角色一致性 | 多角度、多次修改保持细节 | 稳定身份、logo、材质与部件 |
| 分层素材 | 背景/主体/文字独立导出 | alpha边缘、遮挡、可编辑文本 |
| 场景控制 | 草图/深度/分割、光照和布局 | 几何与左右空间关系 |

## 官方完整能力结果与落后项

T2I与editing使用内部多能力集合。Elo来自side-by-side人评，factuality/text/transparency等来自单侧AutoRater；多轮与回归测试另有集合。以下照录模型卡2026年12月表值，**未把Elo、比例、AutoRater汇总为一个总分，也未获得完整prompt/样本量**。

| T2I指标 | Nano Banana3 Thinking | 2.1 Thinking | GPT-Image2.5 Sunburst |
| --- | --- | --- | --- |
| Visual Design | 1015±19.5 | 993±13.0 | 1012±13.0 |
| Color Control | 1033±20.5 | 879±14.5 | **1146±17.0** |
| Font Control | 1034±19.5 | 926±15.0 | **1045±14.0** |
| World Knowledge | 0.776 | 0.600 | 0.738 |
| Text Rendering | 0.716 | 0.592 | 0.652 |
| Transparency | 0.930 | 0.429 | 0.922 |
| Agentic Thinking | 0.601 | 0.201 | 0.450 |
| Layered SVG | 1093±14 | 未列 | 994±18 |

| Editing指标 | Nano Banana3 Thinking | 2.1 Thinking | GPT-Image2.5 Sunburst |
| --- | --- | --- | --- |
| Character Consistency | 1053±14 | 960±20 | 1016±9 |
| Mask/Ink-Based Editing | 1072±16 | 972±14 | 1065±16 |
| Layer Decomposition | 1109±24 | 未列 | 997±17 |
| Product Consistency | 1053±15 | 979±12 | 1003±11 |
| Stylization | 1040±17.5 | **1098±13.0** | 970±11.5 |
| Precise Edit | 0.824 | 0.701 | 0.794 |

有些误差区间明显重叠，不能只因点估计略高就宣布统计显著胜出。新模型在Color/Font Control仍低于Sunburst，Stylization低于旧2.1；“全部设计能力提升”“所有任务第一”都不成立。1.0基准回归检查也只是官方所列使用集合，不是全场景无回归保证。

## 官方案例、限制与安全信息

![官方产品页的折射生成示例，非真实照片验证集](src/assets/banana-official-example-3.jpg)

![官方产品页的磁场生成示例；图像逼真不替代科学正确性检查](src/assets/banana-official-example-4.jpg)

产品页把真实世界知识、微观图像与信息图用于演示；这些图应看作生成案例，不能把看起来像实验照片解释为模型验证了物理定律。把“准确事实”与“准确渲染”分开测：内容审校、文字逐字对照、局部未编辑区差分、图层可编辑性与透明边缘应分别打分。

已知限制包括1K输出中的小字模糊、长段落/整页文字、角色一致性偶发漂移、mask/ink指令不完全遵循、编辑时原始姿态残留、左右定位混淆、复杂世界知识/3D推理/事实错误，以及慢响应或超时。API返回图像不代表每次都满足字数、分辨率与复杂布局要求。

模型卡依赖多个版本的安全材料：架构和训练指向3.6Flash；部分frontier风险论证引用3.1Pro/3.7Flash，扩展能力引用4Hydrogen。这里保留原文交叉引用，不能自行统一版本，也不能把间接风险评估说成本模型所有能力均被独立完整重测。官方使用生产过滤、红队、SynthID与C2PA，仍不是无越狱、无幻觉或可用于任意高风险决策的证明。

## 对研究与交付的判断

> [!insight]
> 这次更值得研究的是“反复修改时保留正确部分”的能力，而不是只比较一张图是否好看。可以固定起始素材与编辑序列，分别测局部指令满足、非目标区域稳定、文字准确率、分层文件有效性和每个正确交付物的成本。单张成图偏好不能替代整个设计工作流成功率。

- [S1 Official Model Card](https://deepmind.google/models/model-cards/nano-banana-3/)：首发、完整结果表、依赖与限制；PDF版本只保留链接。
- [S2 Official Model Page](https://deepmind.google/models/nano-banana/nano-banana-3/)：编辑、分层SVG与示例。
- [S3 Family Page](https://deepmind.google/models/nano-banana/)：3/2.1/2Lite分别保留，不重复尺寸与渠道。
- 中文Poster：[[nano_banana3_poster_zh.html]]；相关：[[Topics/13_base_model/Google_DeepMind/Variants/261006_Nano_Banana_2_1/Nano-Banana-2.1]]。
