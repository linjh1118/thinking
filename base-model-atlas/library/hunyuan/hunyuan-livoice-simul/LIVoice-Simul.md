---
title: "LIVoice-Simul：让翻译开始得早，也让播放连续"
type: model-note
release: "2026-12-15"
year: 2026
url: "https://huggingface.co/tencent/LIVoice-Simul-4B"
tags: [model-note, base-model, hunyuan, specialist]
topic: "13_base_model"
status: read
html_tabs: true
created: 2026-12-16
updated: 2026-12-20
---

# LIVoice-Simul：让翻译开始得早，也让播放连续

> [!tldr]
> 这项工作的关键是把“何时提交译文”与“声学上何时停顿”解耦：Thinker 的 WAIT/WRITE 学习不可撤回的翻译提交，Talker 的 FILL 交还控制，多短语联合合成监督维持韵律。0.6B 起得早，4B 播放更连续；只看首音会把这两个目标混在一起。

> [!warning] 本轮纠正与证据精度
> 12/20已亲读技术报告 HTML v1 全文（含训练、运行、全部7表和消融），纠正原笔记“只有PDF、训练资料不足”的过时表述。模型首发仍采用官方 HF publish 北京12/15 14:09:47；arXiv 12/16报告不改模型日期。报告讨论0.6B/4B两个尺寸，本Atlas继续合族；本轮没有独立证实0.6B权重首次公开时刻，不以报告宣称代替工件可得性。4B raw README曾401，不绕过gate，未下载权重、运行厂商代码或调用模型。PDF仅链接。

## 一个提交边界连接三种节奏

> [!tldr]
> 翻译决策、语音单元生成和真实播放不同步；1920ms是4B输入决策块，不是端到端首音承诺。

![既有ImageGen手绘：Thinker产生文字，右侧为文本与语音两类交付汇总，非vocoder产生文字](src/assets/handdrawn-livoice-20261216.png)

Voxtral Realtime因果声学encoder以640ms为基块，经projector进入Thinker。0.6B用Qwen3-0.6B，4B用Qwen3.5-4B混合full-attention/Gated DeltaNet。模型名只指Thinker，不含Talker、音频塔及声学后端；公开4B元数据约6.318B系统参数，报告把Talker近似记为0.6B，不能把两个近似口径硬合成精确总数。

Bridge只在已提交文字的位置传递信息。它以投影后的Thinker隐状态为残差主干，再按门值加入独立词嵌入的投影，最后RMSNorm；WAIT、音频和控制位置的commit mask为0，不送给Talker。隐状态提供跨语言上下文，词嵌入提供明确词身份。这里是有监督的提交桥接，报告没有把它写成训练时在线RL。

Talker预测FSQ单码本语音单元，不规定固定单元/词比例；非最终片段用FILL结束当前语音单元并把控制交回Thinker，EOS仅用于源输入结束。因果Fun-CosyVoice3 Flow Matching与HiFT根据已经到达的源语音参考生成声音。WAIT不等于插入静音，WRITE提交文字也不要求声学上重启一句。声音相似性是评测目标，不构成使用他人声音的授权。

![报告Fig.2，官方流式架构原图](src/assets/report-streaming_architecture.svg)

## 训练数据：先做对，再做成连续轨迹

> [!tldr]
> 16,000小时流式轨迹来自离线翻译重写、最小源前缀和强制对齐；多短语一起合成后再映射回commit，而不是逐短语各做一次TTS。

原始来源包括公开、网页收集和合成音频。流水线先去噪、归一化响度、分说话人，再让多个ASR独立转写并以一致性/质量过滤保留样本；多个MT候选交叉核对得到S2TT。S2ST在目标文本上以源说话人参考进行跨语言合成，编码为FSQ单元，并加入同语种对与噪声对应空译文的样本。没有公开逐来源许可与去重完整账本，不能据“多模型交叉检查”认定无误。

|数据池|报告规模|使用阶段|边界|
|---|---|---|---|
|多语言TTS|约191,000小时|1与3|四语言朗读/对话，转16kHz mono并编码FSQ|
|离线S2TT|约170,000小时|2|十方向，约比S2ST小时多10%|
|离线S2ST|约154,000小时/88M句对|4|日/韩相关八方向72%，中英28%，另含同语言/噪声样例|
|流式轨迹|约16,000小时/10.1M句对|5|640ms基础窗、源音频/目标文字/连续语音单元|

以上池有复用关系，不相加宣称531,000小时独立去重语料。报告没有逐数据池精确重叠量。

LLM将离线译文改写成可同传的短语，标注每短语所需的最小源前缀；强制对齐映射到640ms窗，短语已具备足够源信息时标WRITE，否则WAIT。相邻短语在同一合成run中产生连续韵律，再将语音单元归到各commit；后续run以此前目标语音为锚，推理声学后端仍直接依赖已到达的源参考。轨迹按内容、时长、起始对齐筛选。这是教师构造的轨迹质量链，其错误会传给策略，作者未提供完整逐例审计。

![报告Fig.3，官方离线数据生产图](src/assets/report-data_pipeline.svg)

## 五阶段课程：训练与冻结的对象要分开

> [!tldr]
> 最后一阶段训练的是Thinker/Talker的LoRA、Bridge与流式控制token，优化action/text/speech-unit交叉熵之和；没有证据可以把它写成RL奖励训练。

|阶段|输入与目标|实际更新|冻结或继承|
|---|---|---|---|
|1 TTS预训练|文字到FSQ目标单元|Talker|其他模块未联合翻译训练|
|2 离线S2TT|源音频到目标文字|音频projector与Thinker|独立于阶段1的语音合成训练|
|3 Bridge对齐|TTS文字/单元|先Bridge warmup，再Bridge+Talker|Thinker与projector冻结|
|4 离线S2ST|源音频/目标文字/单元三元组|先Bridge warmup，再projector+Thinker+Bridge+Talker|继承已对齐模块|
|5 流式适配|WAIT/WRITE、增量文字、FSQ与FILL|Thinker/Talker LoRA、Bridge、控制token嵌入|projector及骨干权重冻结|

五阶段始终冻结Voxtral encoder、Talker的独立lexical embedding与Fun-CosyVoice3声学后端。0.6B只用中英子集，4B用十方向。阶段5联合监督三个预测序列，报告给出交叉熵之和；学习率、LoRA rank、各阶段steps、完整样本清单和算力成本仍未给到可直接独立复现的程度。

## 异步队列与RelayCache：无界会话不等于无限历史

> [!tldr]
> RelayCache仅用于混合4B，两个buffer共享权重；shadow从固定system prefix和近期轮次预热，在句界且决策步之间切换，不在WRITE中途切换。

四个异步阶段分别负责连续输入、突发短语翻译、语音单元生成和连续波形播放；阶段间队列吸收速率不匹配。前端VAD去前导静音，按640ms整数倍聚块；下游语音最初用短hop以减首音，后续大hop维持播放。异步并不证明任意并发下无欠载，队列、硬件和服务协议仍须实测。

Qwen3.5-4B的循环状态压缩了整个前缀，不能像attention KV一样直接删掉中间旧token。RelayCache保持active与shadow两套共享权重的Thinker状态：active继续解码，shadow从system prompt锚点初始化，镜像新近轮次而省略陈旧内部历史；active接近容量后，只在句界、决策步之间原子交换并重锚位置索引。纯Transformer 0.6B不使用RelayCache。它约束的是缓存和循环状态范围，不是声称完整永久记忆；作者未报告长会话丢失旧信息的受控消融、实际峰值显存与buffer切换尾延迟。

Talker同样维持有前缀锚点的有界本地缓存；Flow/HiFT使用局部声学窗与直接源参考，避免目标mel不断自反馈。README离线示例句末一次合成不能替代报告的连续队列实现验证；WebSocket以100ms、16kHz mono PCM16输入，输出24kHz mono PCM16，一GPU一会话等公开服务约束继续保留，未在本轮启动服务。

## 评测：质量、首音、持续滞后和停顿位置

> [!tldr]
> 数据集×方向是一个subset；FluentS2STBench共13个，不是13种语言。四语言十方向不含日韩互译。

RealSI中英双向、ACL60/60英到中，加FLEURS十方向构成13个subset。0.6B、SimulS2ST-Omni和Seed只覆盖五个中英subset，不进入十方向总平均；其他横线是不支持或缺测，均不能填零。报告以Qwen3-ASR转写中/日/韩目标音频，Whisper转写英语，再计ASR-BLEU/ASR-COMET。它们包含识别误差，不是直接人工听感准确率。

主实验0.6B输入640ms；4B输入1920ms，中英五subset用argmax决策，日/韩八个FLEURS方向用WRITE阈值0.2。十方向宏平均每个方向等权，不按语句数量加权。Qwen语音克隆模式/默认speaker detection阈值0.5与静默2500ms；Seed走火山接口。它们是报告指定快照，不是运行日实时产品榜。

首音是从源起点到首个保留译音片段；LAAL-BOW按词开始时刻衡量持续滞后；completion offset是目标播放结束减源结束。这三者不互相替代。LIVoice计本地计算：0.6B逐chunk在线vocoder，4B把utterance总vocoder时长按单元数分摊；API竞品计网络+服务器端到端。**4B的4.808s均值不能当同硬件端到端领先证明或线上SLA。**

GAP排除开头等待与结尾静音，按停顿所在句法位置给容忍：词内0.15s、紧密语法单元内0.30s、短语/分句边界0.50s、句间1.00s。0.8s停顿若在词内计0.65s超额，分句边界计0.30s，句间计0。汇总有效语句超额静音，再除以它们所有非空白字符数并乘100；无超额停顿语句也进入分母。这不是每句GAP简单平均。汉字/字母单位不同，跨语言绝对值不直接排名，作者也要求按subset比较。人工听感相关性仍待listener study。

音色SIM-o用wavlm-base-plus-sv，16kHz mono、每段至多前30s。韵律AutoPCP Δ用Stopes/XLSR-53第9层，两种pair顺序平均，比较匹配源—目标与固定异talk错配源的差值。先拼接输出、移除播放等待间隔，故它测声音/韵律而非GAP；两者不能作为同一个连续性分数。

## 完整结果与保留的弱项

> [!tldr]
> 4B十方向ASR-BLEU23.17/COMET0.8356均高于报告GPT基线，低于Qwen25.51/0.8568。0.6B五中英subset首音最短，但4B五者GAP都更低。

中英RealSI英到中，4B COMET0.7785领先，但BLEU27.13低于Seed28.98；RealSI中到英COMET0.7475低于Qwen0.7774和Seed0.7634。FLEURS中英两方向4B均排在Qwen和Seed之后。韩到英BLEU18.25比Qwen23.89少5.64，不能概括成质量全面领先。

4B在13subset的GAP中12个排前二，英到中FLEURS只第三（2.5975，落后Qwen1.0732、Seed2.4967）；英/中到韩两者最低1.4324/1.4946。此前正文1.464是这两值平均，当前完整表保留每方向。FLEURS中到英0.6B首音3.196s更快于4B4.516s，但GAP1.8067高于4B0.6876，恰好说明“开始早”与“持续流畅”不同。

日/韩八方向4B首音七个最快，例外日到英6.881s慢于GPT6.854s；LAAL-BOW六个最优，尾端completion八个最优，均受本地/API计时不对称限制。AutoPCP Δ三个subset都最高，但RealSI中到英0.549对Qwen0.548仅差0.001，没有置信区间；SIM-o仅ACL英到中最高，其他两个不领先。不能据微差宣称稳定音色优势。

![官方Fig.1，FLEURS质量/时延与GAP总览](src/assets/fig1-fleurs-overview.png)

以下完整保留报告表1–7所有系统、方向与缺测；表4单格依次为首音/LAAL-BOW/完成offset（秒），不是三个模型分数。表3包含BLEU与COMET两个panel。

### 报告表1

| Model | Thinker / Talker | Supported directions |
| --- | --- | --- |
| 0.6B | 0.6B / approx. 0.1B | zh↔en (2 directions) |
| 4B | 4B / approx. 0.6B | zh↔en, zh↔ja, zh↔ko, en↔ja, en↔ko (10 directions) |

### 报告表2

| System | RealSI en→zh ASR-BLEU | RealSI en→zh ASR-COMET | RealSI zh→en ASR-BLEU | RealSI zh→en ASR-COMET | ACL en→zh ASR-BLEU | ACL en→zh ASR-COMET |
| --- | --- | --- | --- | --- | --- | --- |
| LIVoice-Simul 0.6B | 23.90 | 0.7446 | 15.40 | 0.7142 | 40.22 | 0.7648 |
| LIVoice-Simul 4B | 27.13 | 0.7785 | 19.44 | 0.7475 | 43.08 | 0.8094 |
| SimulS2ST-Omni | 25.24 | 0.7126 | 20.44 | 0.7340 | 46.47 | 0.7670 |
| Qwen3.8-LiveTranslate | 25.69 | 0.7716 | 21.00 | 0.7774 | 44.21 | 0.8202 |
| GPT-Realtime-Translate | 23.13 | 0.7014 | 15.43 | 0.7229 | 34.01 | 0.7274 |
| Seed LiveInterpret 2.0 | 28.98 | 0.7769 | 22.38 | 0.7634 | 47.74 | 0.8041 |

### 报告表3

| Direction | LIVoice 0.6B | LIVoice 4B | SimulS2ST-Omni | Qwen3.8-LiveTranslate | GPT-Realtime-Translate | Seed2.0 |
| --- | --- | --- | --- | --- | --- | --- |
| (a) ASR-BLEU ↑ |  |  |  |  |  |  |
| en→zh | 30.18 | 35.47 | 34.91 | 38.78 | 25.20 | 40.23 |
| zh→en | 14.35 | 17.85 | 16.33 | 23.86 | 16.97 | 22.41 |
| en→ja | — | 25.39 | — | 26.39 | 16.64 | — |
| en→ko | — | 23.40 | — | 23.13 | 11.68 | — |
| zh→ja | — | 20.27 | — | 20.60 | 15.12 | — |
| zh→ko | — | 16.86 | — | 17.99 | 10.31 | — |
| ja→zh | — | 27.07 | — | 28.00 | 19.97 | — |
| ja→en | — | 19.28 | — | 21.13 | 15.12 | — |
| ko→zh | — | 27.90 | — | 31.31 | 21.23 | — |
| ko→en | — | 18.25 | — | 23.89 | 17.86 | — |
| Ten-direction mean | — | 23.17 | — | 25.51 | 17.01 | — |
| (b) ASR-COMET ↑ |  |  |  |  |  |  |
| en→zh | 0.7591 | 0.8254 | 0.7789 | 0.8388 | 0.6429 | 0.8327 |
| zh→en | 0.7589 | 0.8123 | 0.7665 | 0.8492 | 0.7882 | 0.8338 |
| en→ja | — | 0.8572 | — | 0.8871 | 0.7277 | — |
| en→ko | — | 0.8640 | — | 0.8787 | 0.6666 | — |
| zh→ja | — | 0.8570 | — | 0.8780 | 0.7596 | — |
| zh→ko | — | 0.8474 | — | 0.8636 | 0.6930 | — |
| ja→zh | — | 0.8224 | — | 0.8314 | 0.6963 | — |
| ja→en | — | 0.8288 | — | 0.8493 | 0.7835 | — |
| ko→zh | — | 0.8169 | — | 0.8331 | 0.6923 | — |
| ko→en | — | 0.8245 | — | 0.8583 | 0.8008 | — |
| Ten-direction mean | — | 0.8356 | — | 0.8568 | 0.7251 | — |

### 报告表4

| Dataset / direction | LIVoice 0.6B | LIVoice 4B | SimulS2ST-Omni | Qwen3.8-LiveTranslate | GPT-Realtime-Translate | Seed2.0 |
| --- | --- | --- | --- | --- | --- | --- |
| RealSI en→zh | 1.333 2.258 3.407 | 2.487 3.144 3.895 | 3.531 3.780 4.350 | 4.420 4.521 6.231 | 2.428 2.924 4.312 | 2.798 2.644 2.556 |
| RealSI zh→en | 1.376 2.378 3.846 | 2.522 2.984 3.972 | 3.622 3.737 4.447 | 4.099 4.459 6.253 | 2.460 2.812 3.627 | 2.572 2.511 2.601 |
| ACL en→zh | 1.282 2.145 2.858 | 2.425 2.951 3.421 | 3.450 3.725 4.199 | 4.481 4.452 5.422 | 2.464 2.778 3.472 | 2.758 2.818 2.698 |
| FLEURS en→zh | 2.075 3.011 3.175 | 4.221 4.028 3.767 | 3.494 4.084 3.729 | 5.344 5.335 5.361 | 3.329 3.764 3.728 | 4.446 4.180 3.849 |
| FLEURS zh→en | 3.196 4.143 4.466 | 4.516 4.406 3.269 | 5.427 6.199 6.434 | 5.455 5.194 4.435 | 4.412 3.785 2.439 | 5.169 4.184 2.667 |

### 报告表5

| Direction | LIVoice-Simul 4B | Qwen3.8-LiveTranslate | GPT-Realtime-Translate |
| --- | --- | --- | --- |
| en→ja | 2.800 / 4.480 / 5.275 | 5.532 / 5.867 / 8.235 | 5.299 / 5.848 / 7.380 |
| en→ko | 4.723 / 5.163 / 5.353 | 5.418 / 5.641 / 6.763 | 5.145 / 5.713 / 6.498 |
| zh→ja | 4.368 / 4.401 / 3.557 | 5.535 / 5.559 / 6.306 | 5.529 / 5.164 / 4.718 |
| zh→ko | 4.792 / 4.829 / 3.554 | 5.877 / 5.414 / 4.566 | 5.205 / 4.661 / 3.763 |
| ja→zh | 6.141 / 4.878 / 2.181 | 6.878 / 5.783 / 3.663 | 7.445 / 7.396 / 5.855 |
| ja→en | 6.881 / 6.432 / 3.953 | 7.031 / 6.283 / 4.391 | 6.854 / 6.655 / 5.078 |
| ko→zh | 4.351 / 3.822 / 1.320 | 6.212 / 5.259 / 3.309 | 6.208 / 6.159 / 3.833 |
| ko→en | 4.407 / 4.321 / 2.315 | 6.434 / 5.800 / 4.002 | 7.239 / 7.419 / 6.656 |

### 报告表6

| Dataset / direction | LIVoice 0.6B | LIVoice 4B | SimulS2ST-Omni | Qwen3.8-LiveTranslate | GPT-Realtime-Translate | Seed2.0 |
| --- | --- | --- | --- | --- | --- | --- |
| RealSI en→zh | 3.4155 | 2.8562 | 3.7166 | 1.5011 | 4.1300 | 3.6690 |
| RealSI zh→en | 1.9268 | 1.0283 | 1.5789 | 0.7452 | 1.6200 | 1.8555 |
| ACL en→zh | 3.8957 | 3.7804 | 5.3504 | 2.2796 | 4.3100 | 4.3028 |
| FLEURS en→zh | 3.2787 | 2.5975 | 4.1969 | 1.0732 | 4.6302 | 2.4967 |
| FLEURS zh→en | 1.8067 | 0.6876 | 0.9584 | 0.3572 | 1.2656 | 0.7761 |
| FLEURS en→ja | — | 1.9570 | — | 1.0166 | 6.1409 | — |
| FLEURS en→ko | — | 1.4324 | — | 1.5538 | 7.4358 | — |
| FLEURS zh→ja | — | 1.4843 | — | 1.3843 | 3.7010 | — |
| FLEURS zh→ko | — | 1.4946 | — | 1.5153 | 4.1685 | — |
| FLEURS ja→zh | — | 3.5877 | — | 2.3027 | 8.5115 | — |
| FLEURS ja→en | — | 0.7584 | — | 0.5423 | 2.7723 | — |
| FLEURS ko→zh | — | 2.9375 | — | 2.7295 | 8.0358 | — |
| FLEURS ko→en | — | 1.1443 | — | 0.5618 | 3.5447 | — |

### 报告表7

| System | RealSI en→zh SIM-o | RealSI en→zh AutoPCP Δ | RealSI zh→en SIM-o | RealSI zh→en AutoPCP Δ | ACL en→zh SIM-o | ACL en→zh AutoPCP Δ |
| --- | --- | --- | --- | --- | --- | --- |
| LIVoice-Simul 4B | 0.790 | 0.594 | 0.853 | 0.549 | 0.946 | 0.631 |
| Qwen3.8-LiveTranslate | 0.727 | 0.462 | 0.860 | 0.548 | 0.924 | 0.470 |
| GPT-Realtime-Translate | 0.730 | 0.255 | 0.657 | 0.100 | 0.857 | 0.206 |
| Seed LiveInterpret 2.0 | 0.812 | 0.582 | 0.854 | 0.523 | 0.934 | 0.627 |

## 固定权重的两项消融

> [!tldr]
> 阈值0.2让八方向首音均值由8.010s降到4.808s（−40.0%），代价是BLEU23.51→22.30与COMET0.8494→0.8398；这是推理工作点选择，不是免费训练收益。

输入块m=1/2/3对应640/1280/1920ms。固定4B权重与argmax，11个subset的BLEU跨度0.13–1.19，增大块在三个RealSI/ACL subset降GAP，却不是每方向都变好：韩到中4.8069→4.4370，英到日0.5406→1.2717反而上升。图5/6各panel纵轴范围不同，不能按线条高度横比绝对差。

![报告Fig.5，固定权重输入块大小与ASR-BLEU](src/assets/report-ablation_chunk_quality.svg)

![报告Fig.6，输入块与GAP，保留变差方向](src/assets/report-ablation_chunk_fluency_en.svg)

WRITE概率归一为p(WRITE)/(p(WRITE)+p(WAIT))，超过阈值才提交；阈值越小越早。固定m=3，对比argmax、0.3、0.2。0.2相对argmax八方向首音下降3.1%–61.3%、LAAL-BOW下降13.3%–52.8%，但平均质量同步损失；相对0.3又快1.073s（18.2%），BLEU少0.70、COMET少0.0055。不能只在Poster写“首音降40%”而删代价。

![报告Fig.7，三种提交策略的质量—首音取舍](src/assets/report-ablation_write_threshold.svg)

## 对Agent训练的判断与仍未解决的问题

> [!insight]
> 可迁移的是训练“等更多证据还是提交不可撤销行动”的策略，并把最终行动质量、等待成本和持续执行断点联合评估。先构造最小充分前缀和相邻动作连贯轨迹，再对齐提交桥接；推理阈值只是同一策略的工作点，不能冒称再训练提分。

我最关注三件事：教师最小前缀是否真实充分、commit之间是否造成下游资源空转、有限记忆handoff是否丢失关键历史。复现实验应冻结同一音频/硬件/流式arrival timeline，记录完整WAIT/WRITE/FILL、队列与音频时间戳，同时报告质量、首音、持续滞后、GAP和漏译。需要人工听感、噪声/长尾语言、长会话记忆及置信区间；未公开的recipe不补造。报告已有训练规模和五阶段细节，不能继续笼统写“训练资料全无”，但也不能称已可一键训练复现。

许可仍以仓库实际LICENSE及上游组件各自条款核对：元数据Apache2.0与LICENSE中的地域文字并存，不只依据标签承诺所有地域/组件无限制。本笔记不作法律结论。

## 官方来源与关联

> [!tldr]
> HTML报告与官方图保存到同级src，PDF只保留原链接；原始页面、逐文件哈希和读取日期可追溯。

- [技术报告HTML v1 · 本轮亲读全文](https://arxiv.org/html/2612.26159v1)
- [报告版本与提交记录](https://arxiv.org/abs/2612.26159)
- [公开模型卡 · 4B](https://huggingface.co/tencent/LIVoice-Simul-4B)
- [官方代码README · 只读接口](https://github.com/Tencent/LIVoice-Simul)
- [Technical Report PDF · 仅链接](https://github.com/Tencent/LIVoice-Simul/blob/main/docs/LIVoice-Simul_Technical_Report.pdf)

关联：[[Topics/13_base_model/Tencent_Hunyuan/Variants/2610_Hy_SimulMT/Hy-SimulMT|Hy SimulMT]] · [[Topics/13_base_model/Tencent_Hunyuan/Variants/2610_DSpine/DSpine|DSpine]]。前者同样涉及提交时序，后者是验证接受长度；两类延迟与训练目标不能混作一个排行榜。

> 📊 相关可视化: [[Topics/13_base_model/Tencent_Hunyuan/Variants/261215_LIVoice_Simul/livoice_poster_zh.html|中文 Poster]]
