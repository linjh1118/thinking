---
title: "GPT-6.2 Cyber"
type: model-note
html_tabs: true
tags: [model, base-model-atlas, cyber62]
created: 2026-12-23
updated: 2026-12-23
status: read
---

# GPT-6.2 Cyber

> [!tldr] 基于6.2 Astra的受控安全专项，独立收录支线
> 这是面向Daybreak合格客户的专门模型型号。一般模型放宽某些安全任务拒绝边界属于访问策略变化，不能把这些变化又算作三款新正代。

## 首发与接入范围

官方公告 **2026-12-21**，日级无时区/小时。GPT-6.2 Cyber在select Daybreak Red客户提供，包括Amazon Bedrock；同一公告还给Red客户开放较少拒绝的GPT6.3 Astra，并给Blue客户试用较少拒绝的GPT6 Astra/6.1 Sol。后三者的基座首发不变。

![手绘专项与接入边界](src/assets/handdrawn-cyber62.png)

Cyber基于GPT6.2 Astra的编码、修补与对齐能力，用于受控安全研究与修复验证。它不等于公开普适API、开源权重或任何人获准的安全测试权限；没有在本轮申请账户、运行模型或执行安全测试。

## 结果记录的边界

博客报告多个安全评估的汇总成绩和二进制分析/修补案例。它们证明厂商对专项能力做了测量，但该发布追踪仅记录公开型号、汇总性能及可用性，不复现漏洞利用链、攻击步骤或密码分析。

ExploitBench Plus 为已知Chrome renderer漏洞评估，汇总82.7%，对Gemini Titanium63.5、Mythos5.2 36.5，官方称输出token少于Gemini五倍以上；token比值不是整个任务的费用或吞吐比。RemoteExploitBench Max下Cyber100%对Astra0%，公告明确两者允许行为不同；这个差距不能被解释成等权限、等策略下的基础智力差。

对物理设备/固件修补的案例，未给公开可复现设备集合、样本分母、负样本和完整人工参与账本，不据此推断通用成功率。生产服务的账户安全、监测和访问控制与离线能力测量分开。原始模型卡HTML已归档，完整参数/训练配方仍未公开。

![官方发布封面](src/assets/official-4.webp)

## 防护与限制

Daybreak采用资格验证、账户安全、使用监测和高风险活动限制，逐步扩大接入。厂商报告的Critical分类是框架内风险评估，不等于可不受限制部署。官方案例由厂商协调披露，不表示本笔记提供任何未经许可的研究授权。

> [!insight] 安全任务的模型对照必须先核对可执行范围
> 受控专项与一般模型的拒绝策略、工具权限、预算、验证条件不同。评测报告应分别列能力、可执行范围与防护，而不把拒绝直接计作技术失败。实际安全工程可以优先看修补的功能正确性与回归验证。

## 资料不足

没有公开参数、权重、完整训练数据、费用、全部复现任务与生产配置。本轮仅做型号资料整理和可用性核验，未开展攻击或密码分析。相关：[[GPT-6-Cyber]]、[[GPT-6.2-ChatGPT-Nov23]]、[[GPT-6.3-Astra]]。

## 一手来源与离线归档

- [官方来源 1](https://openai.com/index/introducing-gpt-6-2-cyber/) · [followup-cyber62.html](src/followup-cyber62.html)


> 📊 相关可视化: [[Topics/13_base_model/OpenAI/Variants/261221_GPT_6_2_Cyber/cyber62_poster_zh.html|中文Poster]]
