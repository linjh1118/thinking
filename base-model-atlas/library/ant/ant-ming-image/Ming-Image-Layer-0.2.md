---
title: "Ming-Image Layer 0.2：从整张设计图到可编辑RGBA部件"
type: model-note
release: "2026-09家族／0.2首次公开日待核"
year: 2026
url: "https://huggingface.co/inclusionAI/Ming-Image-0.2-Design-Layer"
tags: [model-note, base-model, ant, image-generation, layers]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-03
updated: 2026-12-03
---

# Ming-Image Layer 0.2：从整张设计图到可编辑RGBA部件

> [!tldr]
> Layer0.2新增角色部件分解和框指导分解。前者生成供下游rigging使用的语义部件与遮挡顺序，后者按归一化xyxy框直接提取重叠对象；输出仍是RGBA图层，不能当作自动完成骨骼绑定、可编辑文字或原生PPT对象。

> [!warning] 资料不足显著保留
> 已亲读当前官方HF卡、仓库相关合同和示例，三张官方0.2图已归档。公众号发布页返回验证挑战，未取得正文且未绕过；没有完整训练报告、数据配比、受控数值对照或正式首次公开日期。这里只更新原Ming Image家族，不新增通用正代或精确日事件；Design0.2榜单不能作为Layer0.2性能证明。未实际运行。

## 三种输入方式与输出合同

> [!tldr]
> 先决定层计划，再执行分解；bbox模式直接提供框，不需要PE。外部提示改写模型的能力不归给6B DiT本身。

![手绘三种分解路线；示意图不代表实际输出质量](src/assets/handdrawn-layer02.png)

| 模式 | 输入与规划 | 输出 / 限制 |
|---|---|---|
| 通用设计 | 展平图+逐层说明，可用外部PE | 独立RGBA图层；检查漏层、边缘、透明度和重组误差 |
| 角色部件 | 头发、面部、肢体、衣服等语义部件，按前后遮挡排列 | 为下游2D动画准备素材，不生成骨骼或运动约束 |
| bbox指导 | 0–999归一化xyxy坐标，在1000尺度；不做PE | 按框提取重叠前景对象；不是原图像素坐标 |

若文本prompt声明层数，其数量优先于num_layers；输入计划与参数不同会改变实际输出数量。角色示例使用11层计划，不能理解为模型固定只能11层。PE可调用Ling3.2Flash或Qwen3.8等服务，按当前卡例子为准；旧README一般文生图仍写Ling3.0，不混成同一个版本保证。

![官方通用设计分解原图](src/assets/ming-image-0.2-design-layer-poster.webp)
![官方角色部件分解原图](src/assets/ming-image-0.2-design-layer-rigging.webp)
![官方bbox指导分解原图](src/assets/ming-image-0.2-design-layer-bbox.webp)

## 推理配置与产品族边界

> [!tldr]
> 同族Design负责生成，Layer负责分解；不能把文生图2048默认分辨率搬到Layer的512/1024工作桶，也不能把6B DiT说成全系统总参数。

| 配置 | Layer0.2 | 应避免的外推 |
|---|---|---|
| DiT | 6B | 外部LLM、文本编码和其他组件另计 |
| 采样 | 12steps、CFG2、BF16 | 与Design CFG1不同 |
| 尺寸 | 512或1024工作桶，保持输入纵横比 | 不是任意高分辨率无损切层 |
| 验证硬件 | 单卡至少80GiB端到端验证 | 不能推断低显存部署已通过 |
| 代码 | 0.1和0.2共用infer接口；immutable HF snapshot | 相同接口不等于相同权重或质量 |
| attention | CLI eager或可选FA2，DiT内部SDPA | 给LLM指定sdpa会fail closed |
| 权重 | 当前卡MIT | 上游素材/数据权利分别核对 |

0.2普通Design的AA-Image-T2I v2.1 11/25快照是生成模型榜单，Layer任务没有相应受控数表。PPT/UI skills是独立工作流；将像素中的文字转原生文本、生成可编辑图表、重建幻灯片布局都不由Layer一项自动完成。

## 怎样评价可编辑性

> [!insight]
> 应从“像不像一张图”转向“编辑一次是否破坏其他部件”：固定原图，分别测图层重组误差、alpha边界、遮挡重建、一次移动/换色后的泄漏和文字保留。角色任务再单独测试关节连接、被遮挡部位和动画稳定性；这些不应由好看的分层示例代替。

对Agent Training，可把图层计划作为中间动作并用最终编辑结果验证，防止只模仿PE长提示而没有学会对象归属。需隔离规划器与分解器：相同计划分别跑不同checkpoint，再固定checkpoint比较人工/PE计划。当前缺少这种消融、训练集来源、失败率与真实编辑用户研究。

- [S1 官方模型卡](https://huggingface.co/inclusionAI/Ming-Image-0.2-Design-Layer)
- [S2 官方代码](https://github.com/inclusionAI/Ming-Image)
- [S3 官方发布文章：本轮验证挑战，正文未取得](https://mp.weixin.qq.com/s/fOt8GVj06-r3Srjf3-2fTg)
- 原家族：[[Topics/13_base_model/Ant_Ling/Variants/2609_Ming_Image/Ming-Image-Family|Ming Image family]]

## 相关研究与可视化

> [!insight]
> 模型权重、调用它的工具协议、外围工作流和最终业务结果需要分别验收。发布与参数变化只能证明交付范围，不能代替同条件的训练前后比较。

关联：[[Topics/13_base_model/ByteDance_Seed/Variants/260829_GenFirst/GenFirst|GenFirst]] · [[Topics/13_base_model/Ant_Ling/Variants/2612_UBTree/UBTree-Family|UBTree]]。这些是方法对照，不暗示同一任务或可直接比较分数。

> 📊 相关可视化: [[Topics/13_base_model/Ant_Ling/Variants/2609_Ming_Image/ming_image_layer_02_poster_zh.html|中文 Poster]]
