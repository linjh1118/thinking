---
title: "NeuralMTI"
type: model-note
html_tabs: true
created: 2026-12-02
updated: 2026-12-02
tags: [base-model, specialist]
---

# NeuralMTI

> [!tldr] 核心判断
> NeuralMTI 是 1.35M 参数的仿真雷达杂波抑制模型。它通过只减不增的残差让移动目标更易检出，但这种约束并不保证弱目标不被抹去；训练链与公开 SDK 的物理预处理仍有差异。

> [!warning] 日期与材料边界
> 官方卡称 Hugging Face 发布 11/27/2026，但库存元数据、历史检查与公开时刻未闭合。本页以 **2026-11 月份待核**归档，不用发现日、createdAt 或卡片计划日期代替实际首发日。已读模型卡与 SDK README，没有实采、部署或独立复测；early access v0.1.0。

## 任务与结构

> [!tldr] 本节要点
> 这是 NVIDIA Aerial ISAC 的感知专项，独立于语言主干。

这是 NVIDIA Aerial ISAC 的感知专项，独立于语言主干。输入为 float32 的 `[B,7,D,R]`，当前训练网格 D=128、R=107；输出为杂波抑制后的距离–多普勒图。网络 1,351,841 参数，U-Net 基宽 40、两次 AvgPool 下采样、转置卷积上采样和 skip，瓶颈为两个 dim160、window8、4 heads 的 Swin 块，CellNorm 只沿通道归一化。

![NeuralMTI的输入与抑制机制](src/assets/handdrawn-overview.png)

输出头用 `-softplus(h)` 残差，加到输入通道0，故 dB 域 `y ≤ x₀`。这限制网络凭空增强能量，但不能推出保真、目标召回不下降或物理无偏。

## 七通道与物理合同

> [!tldr] 本节要点
> 保留本轮官方原始表格的全部行与列；指标、分组和误差口径分别阅读，未独立复测。

| 通道 | 内容 |
|---|---|
| 0 | 当前 rank-1 SVD 抑制图 |
| 1 | 当前原始图 |
| 2、3 | 最近8个 CPI、shear 对齐的抑制图均值/标准差 |
| 4、5 | 同一历史窗原始图均值/标准差 |
| 6 | 实际有效历史比例 |

图值为相对当前噪声底的 dB，噪声底取零多普勒之外中位数，裁到 −10…50。历史按链路严格时序组织，起始处零填充并标记有效比例；不能随机混合其他链路来填满历史。

训练约定 4 接收天线、3.625GHz，SRS 272PRB/1632 tones comb2，slot rate400/s，每 CPI40 slots=100ms、每125ms重复。range FFT4096/Hann、Doppler FFT128/Blackman，range间隔2.49m，速度间隔0.79m/s，速度范围约±8.27m/s。R107对应单基地等效64.7m、SDK总路径长约130m；超范围检测会被丢弃。

## 训练与 SDK 差异

> [!tldr] 本节要点
> 数据来自 Sionna RT 的旧金山一个场景、8 sites，约1m金属球目标直线运动，距离2–30m，方位锥±30°；fast3–8.4m/s、slow0.5–2m/s。

数据来自 Sionna RT 的旧金山一个场景、8 sites，约1m金属球目标直线运动，距离2–30m，方位锥±30°；fast3–8.4m/s、slow0.5–2m/s。总31,188个 CPI、352 runs，但实际训练样本为12,178，包含280 base及72 slow runs、每4个抽取一次，不能把全量CPI都称训练样本。

每条 run 内连续切10%验证、10%测试，之间2个 guard CPI；不是 leave-scene-out，也不是跨真实环境验证。模拟接收不理想项包含 timing/phase/CFO 与 clutter decorrelation；本次不把这种合成多样性写成真实硬件覆盖。

SDK 检查 FFT、窗、spacing、SVD/CPI 等形状条件，但训练用天线幅度均值及 timing/phase correction，SDK simulated链用功率求和且无这些校正。**形状一致不代表单位、天线合成与校正一致**。卡片数字来自训练处理链，不能直接承诺 `detect-simulated` 的端到端同等表现；统一处理与重训仍属计划。

## 官方结果与范围

> [!tldr] 本节要点
> 官方图与解释图分别标注；示意及精选案例不代替受控实验。

![官方距离多普勒比较](src/assets/neural_mti_rd_comparison.png)

| 单场景site00目标 | SVD2 TCR/dB | NeuralMTI TCR/dB |
|---|---:|---:|
| fast sphere | 9.5 | 21.7 |
| fast UAV-small | −0.2 | 13.2 |
| slow sphere | 7.9 | 22.5 |
| slow human two-point | 12.0 | 26.5 |

UAV/human 是未训练的 TR38.901 合成签名，不是真实采集。Pd=0.9 时 false objects/window，sphere2.10→0.60、TR1.33→0.25；no-mover peak37.6→27.4，均需保持同一检测定义。50窗口 pooled sphere TCR23.8 对SVD2的19.0，但 pooled TR22.8 对22.3只增0.5dB；不能只拿单run的大幅提升概括所有目标。

## 对训练与验证的判断

> [!tldr] 本节要点
> 本节保留研究判断及限制，建议实验尚未执行，不把计划写成结果。

> [!insight] 环境合同应覆盖物理含义，而不仅是 tensor shape
> 训练轨迹和评测环境即使工具名、shape一致，只要单位或前处理不同，就可能失去分布对齐。验证前先核对数据的实际含义，再谈指标迁移。

需要实采、跨场景和不同轨迹测试，单列弱目标漏检与杂波虚警；本次没有相关结果。OpenMDW1.1，早期模型，不作通用感知可靠性保证。关联 [[CodonFM-Family]] 的分布外限制与 [[UBTree-Family]] 的训练/发布runtime差异。

## 官方来源与完整原表

> [!tldr] 本节要点
> 本节给出第一手来源与本地归档/Poster入口；原材料与本人分析分开保存。

- [HF模型卡](https://huggingface.co/nvidia/aerial-isac-neural-mti)、[Aerial ISAC SDK](https://github.com/NVIDIA/aerial-isac-sdk)。
- [[neuralmti_poster_zh.html|中文 Poster]]；完整原卡在 src/，下方保留全部官方Markdown表格。


## 完整官方模型卡表格

> [!tldr] 本节要点
> 保留本轮官方原始表格的全部行与列；指标、分组和误差口径分别阅读，未独立复测。

| Variable | Meaning | Set by | v0.1.0 value |
|---|---|---|---|
| B | Batch size | Caller | Any |
| C | Number of input channels | `train_config` | 7 |
| K | Preceding CPIs used for the temporal channels | `train_config` | 8 |
| D | Doppler bins (Doppler FFT size, Blackman taper) | `dsp_config` | 128 |
| R | Range bins kept from the range FFT | `dsp_config` | 107 (0 to 64.7 m monostatic-equivalent, about 0 to 130 m of path length in the SDK) |
| N_rFFT | Range FFT size (Hann taper) | `dsp_config` | 4096 |
| N_rx | Receive antennas | `dsp_config` | 4 |
| f_slot | Slot rate (at the subcarrier spacing below) | `dsp_config` | 400 slots/s (30 kHz subcarrier spacing) |
| N_PRB | Physical resource blocks carrying SRS (comb 2) | `dsp_config` | 272 (1632 tones) |
| N_slot | Slots per CPI | `dsp_config` | 40 (100 ms) |
| T_CPI | CPI repetition period | `dsp_config` | 125 ms |
| Δr | Range resolution | `dsp_config` | 2.49 m |
| Δv | Velocity resolution | `dsp_config` | 0.79 m/s |
| v_max | Velocity span (±) | `dsp_config` | 8.27 m/s |
| f_c | Carrier frequency | `dsp_config` | 3.625 GHz |

| Channel | Content |
|---|---|
| 0 | Suppressed map, rank-1 SVD over slow time. This is what a detector uses without the network, and the map the output corrects |
| 1 | Raw map, before clutter suppression. It still holds the mover energy that SVD removes near zero Doppler |
| 2 | Temporal mean (suppressed) over the last K CPIs, each shifted in range by its Doppler row's velocity times the elapsed time (shear-aligned), so a constant-velocity mover adds up and noise averages down |
| 3 | Temporal standard deviation (suppressed) of the same aligned stack, low on movers and high on clutter residue, which the shear moves |
| 4, 5 | Temporal mean and standard deviation (raw), the same two over the raw maps |
| 6 | Real-predecessor count, the share of the K preceding CPIs that exist, lower at the start of a run |



| run | target | SVD k=2 TCR | NeuralMTI TCR |
|---|---|---|---|
| fast mover, 3.8 m/s | sphere (trained on) | +9.5 dB | **+21.7 dB** |
| fast mover, 3.8 m/s | TR 38.901 UAV-small (not trained on) | −0.2 dB | **+13.2 dB** |
| slow mover, 0.6 m/s | sphere (trained on) | +7.9 dB | **+22.5 dB** |
| slow mover, 0.6 m/s | TR 38.901 human model 2 (not trained on) | +12.0 dB | **+26.5 dB** |

