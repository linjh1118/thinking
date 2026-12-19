# Official static text

Source: https://longcat.chat/platform/docs/zh/api/models

模型列表 | LongCat API Docs
Docs
使用指南
快速开始
Token资源包
API按量付费
常见问题
更新日志
API 文档
API 概述
视觉理解
对话接口
POST
OpenAI Chat Completion API
POST
OpenAI Responses API
POST
Anthropic API
参数参考
模型参数参考
模型接口
GET
模型列表
GET
模型详情
工具
AI 工具总览
Claude Code 配置
Codex 配置
OpenCode 配置
CatPaw 配置
Cline 配置
Kilo Code 配置
Cherry Studio 配置
Chatbox 配置
CodeBuddy 配置
OpenClaw 配置
Hermes Agent 配置
CC Switch 配置
WorkBuddy 配置
DeepSeek Harness 配置
Pi 配置
定价
LongCat-2.5
English
API开放平台 ↗
Docs
搜索文档
⌘K
简体中文
English
简体中文
API开放平台
使用指南
API 文档
工具
定价
API 概述
视觉理解
对话接口
POST
OpenAI Chat Completion API
POST
OpenAI Responses API
POST
Anthropic API
参数参考
模型参数参考
模型接口
GET
模型列表
GET
模型详情
模型列表
复制
列出 LongCat 当前可用的模型，并提供相关模型的基本信息。支持
OpenAI
与
Anthropic
两个端点。
GET
https://api.longcat.chat/openai/v1/models
Authorizations
Authorization
string
header
必选
身份验证密钥，需以
Bearer YOUR_API_KEY
形式置于请求头。
端点
/openai/v1/models
GET
可选
OpenAI 端点下获取模型列表。
/anthropic/v1/models
GET
可选
Anthropic 端点下获取模型列表。
请求示例
cURL
OpenAI
bash
curl
--location
'https://api.longcat.chat/openai/v1/models'
\
--header
'Authorization: Bearer YOUR_API_KEY'
\
--header
'Content-Type: application/json'
响应示例
200
json
{
"object"
:
"list"
,
"data"
: [
{
"id"
:
"LongCat-2.5"
,
"object"
:
"model"
,
"owned_by"
:
"LongCat"
},
{
"id"
:
"LongCat-2.6-Flash-Preview"
,
"object"
:
"model"
,
"owned_by"
:
"LongCat"
}
]
}
上一页
模型参数参考
下一页
模型详情
