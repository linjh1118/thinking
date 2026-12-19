---
title: "LongCat 2.6 Flash Preview：独立上线与接口边界"
type: model-note
release: "2026-12-18"
year: 2026
topic: "13_base_model"
status: read
html_tabs: true
tags: [model-note, base-model, official-source, agent-training]
created: 2026-12-19
updated: 2026-12-19
---

# LongCat 2.6 Flash Preview：独立上线与接口边界

> [!tldr]
> 官方确实宣布了新的2.6Preview型号，但公开资料主要是产品定位与API合同。能确认上下文、输出和思考参数；不能据“旗舰性能、Flash速度”补造架构、训练配方或吞吐榜。

> [!warning] 材料不足
> 官方更新日志明确2026-12-18上线，日级无时区/小时；它与2.5分为独立型号，不按页面lastModified定日期。已读更新日志、模型参数页及列表接口文档。未找到对应开放权重、专属技术报告、训练数据或标准数值评测；本页为带显著缺口的型号笔记，不冒充完整技术报告精读。

## 已知信息与未知机制

![手绘：左右是证据边界，不是虚构训练流水线](src/assets/handdrawn-20261219.png)

官方定位为LongCat-2.6-Flash-Preview，强调旗舰级表现和更快响应、推理速度，以及ClaudeCode、Hermes、OpenClaw、OpenCode、KiloCode等开发环境适配。**Harness兼容性不等于新模型由这些工具训练，也不等于在这些工具上均有独立评测。** 不继承旧LongCat2.0“万亿参数”、2.5多模态训练或其他型号MoE配置作为2.6已证事实。

## 上下文、采样与错误处理

参数对照页将2.5和2.6Preview并列：最大总窗1048576，含输入和输出；max_tokens上限262144，只限制输出，不含输入。总窗1M和输出256K要同时满足，不能计算成输入1M再额外输出256K。

思考开启temperature固定1.0，关闭固定.7；传其他数值会被覆盖而非报错。thinking_budget固定65536，传其他值被忽略。top_p默认.95范围(0,1]；top_k默认−1范围[−1,100]；repetition_penalty默认1范围[1,1.5]。后三者以及max_tokens越界返回400/invalid_parameter。比较任务时只看客户端发送参数可能误判实际设置，应同时保存服务端返回与实际生效值。

thinking对象type=enabled/disabled。生成达到输出上限时finish_reason=length，不能当成任务成功完成。模型列表与详情页是接口文档，不是本轮已认证请求回执；没有创建APIkey或发送模型请求。

## 如何验收“Flash更快”

> [!insight]
> 在同一任务、输入长度、工具权限和思考预算下比较2.5与2.6，分开报告TTFT、输出速度、总墙钟、成功率、重试、工具等待和成本。若temperature或thinking_budget被服务覆盖，必须按实际值解释结果。

Preview说明可用性阶段，不是速度或安全认证。本轮没有架构图、官方技术原图或量化成绩，图为证据范围示意；完整技术材料不足这一缺口不会用旧代数据填平。后续官方公开报告再原地补齐，保持本族稳定入口。

## 完整官方表格

> [!tldr]
> 下列表保留全部已读原始数值与空缺，均为官方报告成绩，非本轮复测。不同协议和分母分别解释。

### 官方参数页表1

|  | LongCat-2.5 | LongCat-2.6-Flash-Preview |
| --- | --- | --- |
| 上下文长度 | 1,048,576（1M） | 1,048,576（1M） |
| max_tokens 上限 | 262,144（256K） | 262,144（256K） |

### 官方参数页表2

| 参数 | 类型 | 默认值 | 范围 / 约束 |
| --- | --- | --- | --- |
| temperature | number | 1.0（开启思考）0.7（关闭思考） | 固定值，传入其他值将被覆盖 |
| top_p | number | 0.95 | (0, 1] |
| top_k | integer | -1 | [-1, 100] |
| repetition_penalty | number | 1 | [1, 1.5] |
| thinking_budget | integer | 65536 | 固定值，传入其他值会忽略 |

## 官方来源与关联

- [官方原件 · ChangeLog.html](https://longcat.chat/platform/docs/zh/ChangeLog.html)
- [官方原件 · model-params](https://longcat.chat/platform/docs/zh/api/model-params)
- [官方原件 · models](https://longcat.chat/platform/docs/zh/api/models)

关联：[[Topics/13_base_model/Meta_Llama/Variants/261217_Muse_Realtime_Voice/Muse-Realtime-Voice|实时前台与后台协议]]；[[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_SoloSpec/SoloSpec|草稿核验与分母]]。

> 📊 相关可视化: [[longcat26_poster_zh.html|中文 Poster]]
