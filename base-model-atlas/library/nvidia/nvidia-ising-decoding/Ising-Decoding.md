---
title: "Ising Decoding：局部神经纠错与全局解码的组合"
type: model-note
release: "2026-04-14（家族；Ultra首发日待核）"
year: 2026
url: "https://github.com/NVIDIA/Ising-Decoding"
tags: [model-note, base-model, nvidia, quantum, neural-decoder]
topic: "13_base_model"
status: reading
html_tabs: true
created: 2026-12-03
updated: 2026-12-03
---

# Ising Decoding：局部神经纠错与全局解码的组合

> [!tldr]
> 这是量子纠错专项 CNN，不是语言模型。网络预测局部物理纠正、稀疏化 syndrome，全局 PyMatching 或 Chromobius 再决定逻辑结果。Ultra 的23×改进针对普通 PyMatching；同一测点换更强 correlated PyMatching 基线，只约1.44×。只报23×会掩盖比较对象。

> [!warning] 证据与首发边界
> 已亲读两份 Ultra 模型卡、旧 Fast/Accurate 卡的概览/日期/有效范围以及仓库方法/配置相关章节。两份 Ultra 卡完整表保留下方。旧 Surface 卡明确4/14发布，Color Fast明确7/21；这是历史补录。Ultra写Expected12/1，不能直接计入实际发布日。报告仅链接、未精读全文；HF图多次401，保留缺图说明，不绕过权限。未下载权重/执行量子仿真。

## 系统合同与同族版本

> [!tldr]
> Surface / Color 是不同量子码；Fast / Accurate / Ultra 是同一神经预解码专项下的预算版本，合为一个家族，不按参数量拆代。

![手绘机制：局部纠正后按量子码走不同全局解码器](src/assets/handdrawn-method.png)
![官方pipeline原图](src/assets/predecoder_pipeline.png)

输入 B×4×T×d×d 的二进制时空检测 syndrome；3D CNN 输出四通道纠正 logits，阈值化后产生残余 syndrome，再经全局解码。Surface用PyMatching，Color用Chromobius，不能把它们串成同一推理流水线。距离d描述量子码，不是语言token或模型层数。

| 分支 | 已知规模 / 日期 | 权利与范围 |
|---|---|---|
| Surface Fast | 约0.91M，官方卡4/14 | NVIDIA Open Model License |
| Surface Accurate | 约1.8M，官方卡4/14 | 同左 |
| Color Fast | 官方卡7/21 | OpenMDW1.1 |
| 两个Experimental Ultra | 各25,397,764参数，Expected12/1，实际首日待核 | OpenMDW1.1，代码Apache2 |

Ultra 为stem4→1024、11个残差bottleneck块（inner256）、输出4、SiLU/BN，receptive field25；config 的12包含初始stage，不能说12个残差块。FP32 master、BF16训练，Surface有16个BN running variance超过FP16数值范围，直接cast权重不安全；官方TensorRT FP16引擎从FP32构建并作检查，不能推广为任何FP16转存都等价。

## 训练与噪声分布

> [!tldr]
> 约3.36B是400×8,388,608次在线生成样本，不是保存下来的真实设备数据集。

两个Ultra训练均400epoch、global batch8192、16GB200、Lion1e−5；Surface在d=T19、约p.006；Color在d=T17、p.004、superdense Z feed-forward。单合成 circuit-level噪声分布不自动迁移真实设备或其他电路布局。仓库允许25参数Pauli噪声，默认从一个p映射；训练会在稀疏时放大有效channel概率至Surface.006/Color.004，而eval保留原噪声。重新训练必须记录是否关闭upscaling。

Fully convolutional 支持改变空间/时间尺寸，但不能凭此宣称任意码距和噪声都泛化。结构性DEM/frame可以在只改变概率时复用；改变电路、basis、方向或距离要重新核对。训练recommendation和公开config默认模型也不能自动等同本次Ultra的实际训练配置。

## 准确率、统计误差与延迟

> [!tldr]
> LER是逻辑错误率，越低越好；gain为基线LER/组合LER，不能写成吞吐速度。Ultra端到端运行时间与LER的联合测量仍缺。

Surface d19,p.004：普通PyMatching2.74e−4、correlated1.73e−5、Ultra+普通1.20e−5，分别23×和1.44±.08×；402个Ultra错误事件。d13,p.002仅30事件，误差约18%，相对强基线2.7±.4×；不把小样本极低错误率当精确常数。旧Accurate列是另一次同电路采样，不是全部列都共享完全相同shots。

Color d17,p.002：Chromobius1.92e−3→2.34e−5，82×，49事件约±14%。d11,p.001只有12事件±29%，d13同p11事件±30%。卡中论文是另行训练的同结构结果，不能将论文checkpoint和当前checkpoint数表混用。

| 单shot GB200 TensorRT，仅神经预解码 ms | d9 | d13 | 最大测点 |
|---|---:|---:|---:|
| Surface FP32 | 0.63 | 0.71 | d19 1.21 |
| Surface FP16 | 0.39 | 0.46 | d19 0.75 |
| Color FP32 | 0.64 | 0.77 | d17 1.27 |
| Color FP16 | 0.41 | 0.52 | d17 0.76 |

这些数字不含global decoder、host传输和完整纠错回路；不能拿.39ms与逻辑错误率gain作一个“实时可部署”认证。

## 判断与来源

> [!insight]
> 对可验证学习系统，值得借鉴的是“可学习局部模块＋有确定合同的全局算法”。先冻结噪声、电路和全局decoder，再在相同shots比较误差与完整时延，才能量化神经模块的独立贡献。更强基线可能大幅压缩headline收益，这比扩大模型本身更值得优先检查。

真实设备分布、噪声标定误差、长期漂移、end-to-end deadline和功耗尚缺。建议以相同shots、含correlated强基线、带错误事件置信区间和全链时延作验收，不把模拟提升外推为设备容错保证。

- [S1 官方仓库](https://github.com/NVIDIA/Ising-Decoding)
- [S2 Surface Ultra卡](https://huggingface.co/nvidia/Ising-Decoder-SurfaceCode-Experimental-Ultra)
- [S3 Color Ultra卡](https://huggingface.co/nvidia/Ising-Decoder-ColorCode-Experimental-Ultra)
- [S4 Surface报告：仅链接](https://arxiv.org/abs/2604.12841)
- [S5 Color报告：仅链接](https://arxiv.org/abs/2607.10058)

## 相关研究与可视化

> [!insight]
> 模型权重、调用它的工具协议、外围工作流和最终业务结果需要分别验收。发布与参数变化只能证明交付范围，不能代替同条件的训练前后比较。

关联：[[Topics/13_base_model/ByteDance_Seed/Variants/260829_GenFirst/GenFirst|GenFirst]] · [[Topics/13_base_model/Ant_Ling/Variants/2612_UBTree/UBTree-Family|UBTree]]。这些是方法对照，不暗示同一任务或可直接比较分数。

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/2604_Ising_Decoding/ising_decoding_poster_zh.html|中文 Poster]]

## 官方完整表格附录

> [!tldr]
> 以下保留所读一手材料的全部Markdown表格，包含较差结果。表格是官方报告，未独立复测；当前checkpoint、旧版本和协议差异按正文解释。

### SurfaceCode-Experimental-Ultra.md

| d  | p     | PyMatching alone | Correlated PyMatching alone | SurfaceCode-1-Accurate + PyMatching | Ultra + PyMatching | Gain vs PyMatching | Gain vs correlated PyMatching | Ultra vs Accurate |
|----|-------|---|---|---|---|---|---|---|
| 5 | 0.002 | 1.49e-3 | 9.08e-4 | 8.17e-4 | 7.71e-4 | 1.9x | 1.2x | 1.06x |
| 5 | 0.003 | 4.72e-3 | 3.05e-3 | 2.79e-3 | 2.56e-3 | 1.8x | 1.2x | 1.09x |
| 5 | 0.004 | 1.03e-2 | 6.92e-3 | 6.62e-3 | 5.95e-3 | 1.7x | 1.2x | 1.11x |
| 5 | 0.005 | 1.88e-2 | 1.31e-2 | 1.26e-2 | 1.15e-2 | 1.6x | 1.1x | 1.10x |
| 7 | 0.002 | 5.06e-4 | 2.00e-4 | 2.36e-4 | 1.27e-4 | 4.0x | 1.6x | 1.85x |
| 7 | 0.003 | 2.50e-3 | 1.08e-3 | 1.23e-3 | 7.74e-4 | 3.2x | 1.4x | 1.59x |
| 7 | 0.004 | 7.24e-3 | 3.58e-3 | 3.92e-3 | 2.59e-3 | 2.8x | 1.4x | 1.51x |
| 7 | 0.005 | 1.62e-2 | 8.63e-3 | 9.41e-3 | 6.41e-3 | 2.5x | 1.3x | 1.47x |
| 9 | 0.002 | 1.55e-4 | 3.65e-5 | 8.96e-5 | 2.36e-5 | 6.6x | 1.5x | 3.8x |
| 9 | 0.003 | 1.16e-3 | 3.67e-4 | 6.51e-4 | 2.13e-4 | 5.5x | 1.7x | 3.1x |
| 9 | 0.004 | 4.58e-3 | 1.58e-3 | 2.52e-3 | 9.30e-4 | 4.9x | 1.7x | 2.7x |
| 9 | 0.005 | 1.24e-2 | 5.12e-3 | 7.27e-3 | 3.16e-3 | 3.9x | 1.6x | 2.3x |
| 11 | 0.002 | 4.56e-5 | 7.58e-6 | 3.43e-5 | 3.81e-6 | 12x | 2.0x | 9.0x |
| 11 | 0.003 | 5.18e-4 | 1.05e-4 | 3.23e-4 | 5.02e-5 | 10x | 2.1x | 6.4x |
| 11 | 0.004 | 2.66e-3 | 6.66e-4 | 1.61e-3 | 3.56e-4 | 7.5x | 1.9x | 4.5x |
| 11 | 0.005 | 9.27e-3 | 2.91e-3 | 5.46e-3 | 1.59e-3 | 5.8x | 1.8x | 3.4x |
| 13 | 0.002 | 1.22e-5 | 1.27e-6 | 1.10e-5 | 4.77e-7 | 26x | 2.7x | 23x |
| 13 | 0.003 | 2.10e-4 | 2.86e-5 | 1.58e-4 | 1.33e-5 | 16x | 2.2x | 12x |
| 13 | 0.004 | 1.57e-3 | 2.91e-4 | 9.45e-4 | 1.41e-4 | 11x | 2.1x | 6.7x |
| 13 | 0.005 | 6.79e-3 | 1.57e-3 | 3.86e-3 | 7.84e-4 | 8.7x | 2.0x | 4.9x |
| 15 | 0.004 | 8.77e-4 | 1.10e-4 | 5.44e-4 | 5.34e-5 | 16x | 2.1x | 10x |
| 15 | 0.005 | 5.00e-3 | 8.75e-4 | 2.67e-3 | 4.35e-4 | 11x | 2.0x | 6.1x |
| 15 | 0.006 | 1.82e-2 | 4.34e-3 | 9.88e-3 | 2.22e-3 | 8.2x | 2.0x | 4.5x |
| 17 | 0.004 | 4.91e-4 | 4.69e-5 | 2.80e-4 | 2.31e-5 | 21x | 2.0x | 12x |
| 17 | 0.005 | 3.50e-3 | 4.68e-4 | 1.79e-3 | 2.46e-4 | 14x | 1.9x | 7.3x |
| 17 | 0.006 | 1.57e-2 | 2.98e-3 | 8.06e-3 | 1.60e-3 | 9.8x | 1.9x | 5.0x |
| 19 | 0.004 | 2.74e-4 | 1.73e-5 | 1.62e-4 | 1.20e-5 | 23x | 1.4x | 14x |
| 19 | 0.005 | 2.51e-3 | 2.27e-4 | 1.18e-3 | 1.53e-4 | 16x | 1.5x | 7.7x |
| 19 | 0.006 | 1.34e-2 | 2.01e-3 | 6.44e-3 | 1.19e-3 | 11x | 1.7x | 5.4x |

### ColorCode-Experimental-Ultra.md

| Checkpoint                            | Stem                 | num_blocks | Embedding width | Bottleneck ratio | Kernel size | Receptive field |
|---------------------------------------|----------------------|------------|-----------------|------------------|-------------|-----------------|
| ColorCode-Experimental-Ultra (d=17) * | plain Conv3d 4->1024 | 12         | 1024            | 4                | 3x3x3       | R = 25          |
| ColorCode-1-Fast (d=13)               | plain Conv3d 4->512  | 6          | 512             | 4                | 3x3x3       | R = 13          |

| d | p | Chromobius alone | Ultra + Chromobius | Gain vs Chromobius | Fast + Chromobius | Ultra vs Fast |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | 0.001 | 4.22e-3 | 8.92e-4 | 4.9x | 1.63e-3 | 1.8x |
| 5 | 0.002 | 1.97e-2 | 6.77e-3 | 2.9x | 1.04e-2 | 1.5x |
| 5 | 0.003 | 4.77e-2 | 2.16e-2 | 2.2x | 2.98e-2 | 1.4x |
| 7 | 0.001 | 1.79e-3 | 1.40e-4 | 12.7x | 5.52e-4 | 3.9x |
| 7 | 0.002 | 1.53e-2 | 2.39e-3 | 6.4x | 6.26e-3 | 2.6x |
| 7 | 0.003 | 4.96e-2 | 1.27e-2 | 3.9x | 2.55e-2 | 2.0x |
| 9 | 0.001 | 7.11e-4 | 1.72e-5 | 43x | 1.75e-4 | 10.1x |
| 9 | 0.002 | 1.07e-2 | 7.53e-4 | 14.4x | 3.54e-3 | 4.7x |
| 9 | 0.003 | 4.85e-2 | 6.84e-3 | 7.1x | 1.97e-2 | 2.9x |
| 11 | 0.001 | 2.58e-4 | 2.86e-6 | 90x | 5.27e-5 | 18.4x |
| 11 | 0.002 | 7.18e-3 | 2.52e-4 | 28.5x | 1.68e-3 | 6.7x |
| 11 | 0.003 | 4.63e-2 | 3.81e-3 | 12.2x | 1.40e-2 | 3.7x |
| 13 | 0.001 | 8.67e-5 | 1.05e-6 | 83x | 2.40e-5 | 23x |
| 13 | 0.002 | 4.80e-3 | 1.41e-4 | 35.5x | 8.81e-4 | 6.2x |
| 13 | 0.003 | 4.43e-2 | 2.31e-3 | 19.0x | 9.59e-3 | 4.2x |
| 17 | 0.002 | 1.92e-3 | 2.34e-5 | 82x | 1.54e-4 | 6.6x |
| 17 | 0.003 | 3.98e-2 | 7.36e-4 | 54x | 4.06e-3 | 5.5x |
