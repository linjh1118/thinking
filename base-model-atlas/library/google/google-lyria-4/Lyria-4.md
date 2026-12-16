---
title: "Lyria 4：歌曲计划与局部编辑形成的迭代接口"
type: model-note
release: "2026-12-16（北京时间）"
year: 2026
url: "https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/"
tags: [model-note, base-model, google, specialist]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-16
updated: 2026-12-16
---

# Lyria 4：歌曲计划与局部编辑形成的迭代接口

> [!tldr]
> 相比一次“抽卡”出整首歌，Lyria4把段落、BPM、乐器与歌词组织成时间戳计划，再围绕片段或音轨修改。产品能力不能全部套到API：当前API只允许器乐音频上传，人声上传仍未开放。

> [!warning] 首发与资料不足
> 两份官方原始HTML的datePublished均为UTC12/15 18:00（北京12/16 02:00）；页面可见日期12/15是UTC公告日，Model Card只标December，采用明确首次发布时间换算北京日期。亲读DeepMind/GoogleLabs公告和模型卡，保存HTML、官方song plan图与手绘。未下载音频/PDF或调用服务；参数量、数据规模、完整损失、量化偏好胜率和置信区间未披露。

## 从意图到可修改的计划

> [!tldr]
> 计划是用户可理解的控制层，不代表已公开完整内部训练架构。

![手绘产品流程；图中的toy歌曲计划仅为解释示例，不是实验结果](src/assets/handdrawn-lyria-20261216.png)

文字或有权使用的音频参考→timestamped song plan，明确intro、verse、chorus、bridge、outro、BPM、乐器、风格与歌词→音乐。可针对片段inpaint、音轨swap、genre flip，或保持旋律改写/翻译歌词。三个编辑入口是可选择操作，不是必须连续经过的流水线。

![官方Cool Right Down歌曲计划，48秒/92BPM是该示例](src/assets/official-lyria.webp)

输出48kHz，长度45秒到约5分钟，默认最多3分钟。不能把不同时长档拆成新模型SKU。支持本人的录音与5–20秒style clip；已有音频、声音相似性和许可仍需核对，不把可上传等价于有使用权。

## 已披露的训练线索

> [!tldr]
> 模型卡描述latent diffusion与条件训练阶段，但没有公开到可独立复建的程度。

在temporal audio latents上做latent diffusion，TPU训练、JAX与ML Pathways。音频及caption经过去重、质量与安全筛选；卡列条件预训练、SFT及来自人类/critic的RL。但没有明确参数、每阶段样本量、优化日程、奖励形式或受控消融，不能把产品的“先计划后渲染”直接断言为某种训练损失结构。

## 可用产品与未开放能力

> [!tldr]
> 分产品、地区、用户资格核对，不能把未来能力写成已经全量上线。

| 入口 | 本次官方状态 | 边界 |
|---|---|---|
| Flow Music | 已推出，按地区/资格 | 编辑能力以入口实际开放为准 |
| GeminiAPI /AIStudio | 可用；器乐上传 | 当前不允许人声上传，coming soon不作已交付 |
| 企业 | private preview | 不作全量可用 |
| Gemini app | 合资格AIUltra早期预览 | 音频升级不等于编辑已开放，编辑仍后续 |
| YouTube Shorts | rollout | Studio能力仍后续 |

生成及编辑音频含SynthID。水印帮助来源识别，不证明质量、权利归属或每个检测都无误。模型卡用Gemini3系列的前沿安全框架，引用3.1Pro/3.7Flash的继承评估，不据此把音乐结果改称Gemini4通用能力。

## 评测：定性收益与未公开数字

> [!tldr]
> 官方称相对Lyria3.5有更好的偏好、保真和连贯性，没有给可核算的胜率/N/区间。

专家评测包含in-distribution和OOD的prompt概念，考察指令跟随、保真、结构与长段连贯。公告称减少幻觉和发音错误；没有样本N、winrate或置信区间，因此本页不画自造百分比柱图。密集混音的细小局部修改、精细mix、复杂拍号和跨语言发音仍有限制。

局部编辑是否真正保留未选部分、歌词是否保持旋律、stem是否引入串扰，应在相同输入音频和固定编辑位置上测量。生成一首好听的例子与可控性总体提升是不同证据。

## 对可训练Agent的判断

> [!insight]
> 用户可读的中间计划让编辑变成有状态的选择：锁定不变区域、只改目标属性、检查约束。这个思想可迁移到长文档/报告Agent，但音乐产品演示不证明通用Agent规划能力。

研究设计应同时记录计划满足率、局部改动范围、保留部分的变化、听评盲测和失败类别。当前公开资料适合做接口与能力边界笔记，达不到完整训练论文精读深度，不能用漂亮Poster掩盖这点。

## 官方来源与关联

> [!warning] 首次发布时间与时区
> 官方原始HTML datePublished=2026-12-15T18:00:00+00:00，北京时间2026-12-16T02:00:00+08:00；页面可见12/15为UTC公告日期，不用dateModified。


> [!tldr]
> 下列为一手材料；本地src保留原件与来源映射，报告PDF只链接，不下载正文。

- [new-lyria-blog.html](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/)
- [new-lyria-flow-blog.html](https://blog.google/innovation-and-ai/models-and-research/google-labs/introducing-lyria-4/)
- [new-lyria-card.html](https://deepmind.google/models/model-cards/lyria-4/)
- [official-publish-evidence.json](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/lyria-4/)

> 📊 相关可视化: [[Topics/13_base_model/Google_Gemini/Variants/261216_Lyria_4/lyria4_poster_zh.html|中文 Poster]]

