---
title: "DenseReward · 时空奖励与视频后训练信用分配"
type: model-note
html_tabs: true
tags: [base-model, model-note, agent-training]
created: 2026-12-18
updated: 2026-12-18
status: read
---

# DenseReward · 时空奖励与视频后训练信用分配

> [!tldr] 我的判断
> 真正贡献是把“哪里好/哪里坏”落实到三个后训练目标各自的区域更新，而不是单纯把奖励模型切片评分。窗口偏好训练能迁移到裁剪，但局部监督不保证所有质量维度同时改善；DPO完整性下降就是需要保留的反例。

## 日期、模型与报告分开
arXiv v1提交为2026-12-16 16:44:51UTC，换算北京12/17 00:44:51；这是**报告v1提交日期**，不是已证权重首次公开小时。NVIDIA仓库createdAt12/8只能证明建仓，无法证明当时已公开。原卡指向旧hongchix仓库（401）和NVIDIA内部GitLab；未绕过登录。当前**模型首次公开月/日仍未证**，Atlas采用未知首发日期并在近30日另记12/17报告事件，不伪造12/8或12/17为精确权重首发。

这是独立视频奖励专项/框架，不是Cosmos通用新代际。原始HTML报告与附录A–D已读，PDF仅保留链接；公开checkpoint未下载。内部代码、私有346prompts与完整复建仍有缺口。

![时空奖励映射回完整视频latent](src/assets/handdrawn-20261218.png)

## 从窗口监督到空间迁移
初始化VideoReward（Qwen2-VL-2B-Instruct），28,175对**对齐的一秒窗口**来自Cosmos3、Veo3、Omni。训练标注VQ/MQ/TA三维，A/B和反向B/A一致才保留该维标签，允许tie，过滤无效输出。主视觉塔冻结，训练LoRA、visual merger、reward heads与3特殊reward token embeddings；窗口训练不含crop-preference。

BTT为Davidson tie-aware似然，θ=5；LoRA rank64/alpha128/dropout.05，一epoch、8H100、bf16、fusedAdamW、lr3e-7、effective batch32、warmup5%后恒定、clip1、wd0。对齐训练集不是完整原视频pair数量；三维标签可能各有过滤，不能假设每对都三标签齐全。

推理保留冻结旧VideoReward全片2FPS；适配模型对每秒窗口取8帧，对匹配时间戳的2×2宽crop也取8帧。五秒121帧分25+24×4，得到5window+20crop分。用1000个通用prompt生成的视频统计固定每头mean/std；global=旧全片校准分+window均分，**不是简单所有crop平均**。训练generator只用MQ；VQ/TA用于奖励评测，但未多目标优化。

## 官方原图（原始HTML中的图，非本轮结果）

![官方报告图1](src/assets/official-figure-2.png)

![官方报告图2](src/assets/official-figure-3.png)

![官方报告图3](src/assets/official-figure-4.png)

![官方报告图4](src/assets/official-figure-5.png)

![官方报告图5](src/assets/official-figure-6.png)

## 三种目标有三种局部机制
| 目标 | 局部信号 | 保留全局的方式 | 不应推断 |
|---|---|---|---|
| DPO | 各区域reward差的sign，可与全片winner相反 | 全片/窗口/crop loss归一化，latent覆盖和crop gap裁剪 | 不把全片winner标签硬复制每块 |
| DiffusionNFT | 同prompt16视频按各scale分别标准化→[0,1]optimality | global/window/crop凸组合调正负reconstruction | 不是一次global标准化后复制 |
| reward-weighted DMD | exp(MQ/τ)截到10，局部中心化再缩放 | 保非负/有界，coverage均值仍为global权重 | 并非对最低分区域无条件加最大梯度 |

crop只用于reward inference；generator始终完整视频forward，按VAE降采样映射回latent并去padding，保完整上下文。reward-derived signs/weights均stopgradient，模型结构不变。DPO β500、λT1/λS.5；NFT λT2/λS1.25、κ5、σ使用组样本标准差；DMD αT=αS=.75、τ1/wmax10。

DPO500prompts×8候选=4000视频，35-stepUniPC/CFG6，排序28对每prompt最多留10且gap≥.10；视频可重复出现在不同对中。NFT500prompt、每prompt16rollout、20step。DMD共享caption流与teacher配置，2000iterations每5次更新student其余critic，约400/1600更新，不能说student2000步。三目标LoRAr16/a32、480p/121帧24FPS、budget2000；32A100约4天是原论文设置，未在本轮运行。

## 结果、分母与不利事实
奖励评测1056whole、5280window、1280crop对，独立于适配数据，另一个VLM标注；Overall独立标注而非从VQ/MQ/TA平均作reference。whole Overall含tie63.91/不含tie76.80；crop66.37/76.54。crop VQ有VisionReward更高，不能说所有维度最好。含tie阈值在**评测对上逐方法/scale/metric调优**，不能冒称无验证调参的部署阈值。

生成质量是346个未公开受限prompt×3种子，GPT6Astra五维1–10平均，非人类评委；VBench944增广prompt×5视频，16维/Total=(4Quality+Semantic)/5，两套分母不混用。Astra Overall：DPO5.391→5.461；NFT5.391→5.498；4stepDMD5.394→5.440。VBenchTotal82.46→82.87、82.46→82.79、82.37→82.89。均为作者报告，非本轮实测。

**DPO Object Integrity5.901→5.747（−.154）、Physical5.159→5.129、Temporal6.672→6.667**，总分高仍退步；DMD Dynamism5.800→5.720、Event4.585→4.548低于base。NFT五个Astra维度皆高于base/temporal，但VBench各分项仍非全胜。VideoReward加权DMD Overall5.226低于base5.394，其奖励对模糊到清晰过程可能反向，提示reward在蒸馏分布漂移下也需要验收。

人评90pair、6比较各15pair、32人全部看完，约2880pair-person选择；随机左右/顺序、盲方法、无tie。不能当90×32独立prompt。Overall六比较均>50%，均值59.9%；DPO对base66.3、NFT56.9、DMD59.4，与各temporal分别65.0/55.8/56.0。没有CI，不将多数偏好称每维显著。

## 推导证明到哪里
附录D的条件期望投影说明，**最优**区域估计在更多观察下MSE不增；它不保证学到的reward准确，也不保证全网络优化单调。DPO初始梯度分析假设区域可独立调，排除共享参数耦合；NFT降低excess loss还需细权重更接近目标；DMD改善更新方向需要局部权重与目标梯度投影协方差合适。严格区分理论条件、测得总分和通用保证。

> [!insight] 对Agent Training的启发
> 可借鉴“同一条整体轨迹保留全局监督、局部证据决定信用”的设计，但不把视频crop直接当文本工具步骤。要同时验证奖励校准、局部标签翻转、任务成功与副作用，并固定预算。只有部分局部可观测时，多监督不自动避免reward hacking。

## 完整官方表格（不同协议分别保留）


### dense_html_tables.json · 表1

|  | 𝒰=⨆k,p𝒰k,p,πΩ=\|Ω\|\|𝒰\|.\mathcal{U}=\bigsqcup_{k,p}\mathcal{U}_{k,p},\qquad\pi_{\Omega}=\frac{\|\Omega\|}{\|\mathcal{U}\|}. |  | (1) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表2

|  | ℒRM=1\|𝒟\|​∑d∈𝒟𝔼(c,a,b,y)∼𝒫d​[ℓBTT​(rϕd​(a,c)−rϕd​(b,c),y)].\mathcal{L}_{\mathrm{RM}}=\frac{1}{\|\mathcal{D}\|}\sum_{d\in\mathcal{D}}\mathbb{E}_{(c,a,b,y)\sim\mathcal{P}_{d}}\left[\ell_{\mathrm{BTT}}\left(r_{\phi}^{d}(a,c)-r_{\phi}^{d}(b,c),y\right)\right]. |  | (2) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表3

|  | qGd=qwholed+1K​∑kqkd.q_{G}^{d}=q_{\mathrm{whole}}^{d}+\frac{1}{K}\sum_{k}q_{k}^{d}. |  | (3) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表4

|  | Overall | Overall | Visual Quality (VQ) | Visual Quality (VQ) | Motion Quality (MQ) | Motion Quality (MQ) | Text Alignment (TA) | Text Alignment (TA) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Reward model | w/ ties | w/o ties | w/ ties | w/o ties | w/ ties | w/o ties | w/ ties | w/o ties |
| Whole-video preference evaluation | Whole-video preference evaluation | Whole-video preference evaluation | Whole-video preference evaluation | Whole-video preference evaluation | Whole-video preference evaluation | Whole-video preference evaluation | Whole-video preference evaluation | Whole-video preference evaluation |
| Random | 41.30 | 49.98 | 40.55 | 49.91 | 40.18 | 50.09 | 46.23 | 49.71 |
| VideoScore [7] | 27.55 (-13.75) | 33.23 (-16.75) | 24.96 (-15.59) | 30.11 (-19.80) | 39.67 (-0.51) | 33.64 (-16.45) | 35.69 (-10.54) | 38.13 (-11.58) |
| LiFT [33] | 33.12 (-8.18) | 56.27 (+6.29) | 26.92 (-13.63) | 53.85 (+3.94) | 39.67 (-0.51) | 52.12 (+2.03) | 13.59 (-32.64) | 55.25 (+5.54) |
| VisionReward [40] | 53.95 (+12.65) | 61.13 (+11.15) | 57.40 (+16.85) | 65.93 (+16.02) | 49.91 (+9.73) | 60.61 (+10.52) | 60.14 (+13.91) | 62.26 (+12.55) |
| VideoReward [17] | 54.59 (+13.29) | 65.99 (+16.01) | 59.89 (+19.34) | 73.19 (+23.28) | 41.50 (+1.32) | 48.79 (-1.30) | 55.25 (+9.02) | 58.95 (+9.24) |
| DenseReward | 63.91 (+22.61) | 76.80 (+26.82) | 71.30 (+30.75) | 84.40 (+34.49) | 50.27 (+10.09) | 72.73 (+22.64) | 67.03 (+20.80) | 71.79 (+22.08) |
| One-second preference evaluation | One-second preference evaluation | One-second preference evaluation | One-second preference evaluation | One-second preference evaluation | One-second preference evaluation | One-second preference evaluation | One-second preference evaluation | One-second preference evaluation |
| Random | 41.60 | 50.03 | 42.76 | 49.99 | 39.70 | 49.99 | 46.51 | 49.96 |
| VideoScore [7] | 37.07 (-4.53) | 44.36 (-5.67) | 40.84 (-1.92) | 47.41 (-2.58) | 40.52 (+0.82) | 41.47 (-8.52) | 41.61 (-4.90) | 44.67 (-5.29) |
| LiFT [33] | 28.15 (-13.45) | 53.62 (+3.59) | 21.16 (-21.60) | 52.47 (+2.48) | 44.35 (+4.65) | 52.69 (+2.70) | 10.36 (-36.15) | 50.57 (+0.61) |
| VisionReward [40] | 50.14 (+8.54) | 56.10 (+6.07) | 57.33 (+14.57) | 61.81 (+11.82) | 52.52 (+12.82) | 58.19 (+8.20) | 51.02 (+4.51) | 52.70 (+2.74) |
| VideoReward [17] | 55.14 (+13.54) | 66.28 (+16.25) | 58.07 (+15.31) | 67.74 (+17.75) | 41.92 (+2.22) | 50.46 (+0.47) | 62.54 (+16.03) | 67.00 (+17.04) |
| DenseReward | 61.89 (+20.29) | 74.42 (+24.39) | 67.42 (+24.66) | 78.64 (+28.65) | 52.32 (+12.62) | 71.68 (+21.69) | 69.59 (+23.08) | 74.66 (+24.70) |
| Spatial-crop preference evaluation | Spatial-crop preference evaluation | Spatial-crop preference evaluation | Spatial-crop preference evaluation | Spatial-crop preference evaluation | Spatial-crop preference evaluation | Spatial-crop preference evaluation | Spatial-crop preference evaluation | Spatial-crop preference evaluation |
| Random | 43.34 | 50.01 | 46.73 | 49.82 | 38.33 | 50.24 | 47.91 | 50.10 |
| VideoScore [7] | 37.69 (-5.65) | 42.96 (-7.05) | 41.85 (-4.88) | 44.59 (-5.23) | 39.85 (+1.52) | 40.76 (-9.48) | 41.18 (-6.73) | 42.84 (-7.26) |
| LiFT [33] | 40.00 (-3.34) | 58.05 (+8.04) | 25.88 (-20.85) | 58.57 (+8.75) | 42.11 (+3.78) | 55.09 (+4.85) | 20.45 (-27.46) | 57.75 (+7.65) |
| VisionReward [40] | 59.36 (+16.02) | 67.99 (+17.98) | 73.43 (+26.70) | 77.76 (+27.94) | 52.52 (+14.19) | 66.67 (+16.43) | 61.82 (+13.91) | 64.31 (+14.21) |
| VideoReward [17] | 61.91 (+18.57) | 71.57 (+21.56) | 68.42 (+21.69) | 72.90 (+23.08) | 37.81 (-0.52) | 45.08 (-5.16) | 77.11 (+29.20) | 80.59 (+30.49) |
| DenseReward | 66.37 (+23.03) | 76.54 (+26.53) | 70.47 (+23.74) | 75.21 (+25.39) | 56.07 (+17.74) | 74.78 (+24.54) | 79.46 (+31.55) | 83.04 (+32.94) |


### dense_html_tables.json · 表5

|  | 𝔼​‖AU−A^D‖22≤𝔼​‖AU−A^G‖22.\mathbb{E}\\|A_{U}-\hat{A}_{D}\\|_{2}^{2}\leq\mathbb{E}\\|A_{U}-\hat{A}_{G}\\|_{2}^{2}. |  | (4) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表6

|  | DθΩ​(i)\displaystyle D_{\theta}^{\Omega}(i) | =⟨erefi−eθi⟩Ω,\displaystyle=\langle e_{\mathrm{ref}}^{i}-e_{\theta}^{i}\rangle_{\Omega}, |  | (5) |
| --- | --- | --- | --- | --- |
|  | LΩ\displaystyle L_{\Omega} | =ℓDPO​(sΩ​[DθΩ​(A)−DθΩ​(B)]),\displaystyle=\ell_{\mathrm{DPO}}\left(s_{\Omega}[D_{\theta}^{\Omega}(A)-D_{\theta}^{\Omega}(B)]\right), |  | (5) |


### dense_html_tables.json · 表7

|  | ℒDPOdense=∑Ω∈ℛωΩ​LΩ,∑Ω∈ℛωΩ=1,\mathcal{L}_{\mathrm{DPO}}^{\mathrm{dense}}=\sum_{\Omega\in\mathcal{R}}\omega_{\Omega}L_{\Omega},\qquad\sum_{\Omega\in\mathcal{R}}\omega_{\Omega}=1, |  | (6) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表8

|  | o⁡(u)=ωG​oG+ωT​oT​(u)+ωS​oS​(u),o(u)=\omega_{G}o_{G}+\omega_{T}o_{T}(u)+\omega_{S}o_{S}(u), |  | (7) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表9

|  | ℒNFTdense=𝔼⁡[⟨o⁡(u)​ℓu++(1−o⁡(u))​ℓu−⟩𝒰]+ℛref,\mathcal{L}_{\mathrm{NFT}}^{\mathrm{dense}}=\mathbb{E}\left[\left\langle o(u)\ell_{u}^{+}+(1-o(u))\ell_{u}^{-}\right\rangle_{\mathcal{U}}\right]+\mathcal{R}_{\mathrm{ref}}, |  | (8) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表10

|  | δΩ∝g⁡(qΩ)−bΩ,\delta_{\Omega}\propto g(q_{\Omega})-b_{\Omega}, |  | (9) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表11

|  | wk,p=wG+δk+δk,p.w_{k,p}=w_{G}+\delta_{k}+\delta_{k,p}. |  | (10) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表12

|  | ℒReDMDdense=𝔼⁡[⟨sg⁡(wk⁡(u),p⁡(u))​ℓDMD,u⟩𝒰],\mathcal{L}_{\mathrm{ReDMD}}^{\mathrm{dense}}=\mathbb{E}\left[\left\langle\mathrm{sg}(w_{k(u),p(u)})\ell_{\mathrm{DMD},u}\right\rangle_{\mathcal{U}}\right], |  | (11) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表13

| Methods | Overall | Dynamism | Event Completion | Object Integrity | Physical Plausibility | Temporal Stability |
| --- | --- | --- | --- | --- | --- | --- |
| DPO | DPO | DPO | DPO | DPO | DPO | DPO |
| Cosmos 3 Nano (original base) | 5.391 | 5.182 | 4.042 | 5.901 | 5.159 | 6.672 |
| VideoReward (clip-level supervision) | 5.427 (+0.036) | 5.189 (+0.008) | 4.169 (+0.127) | 5.912 (+0.011) | 5.172 (+0.013) | 6.693 (+0.021) |
| DenseReward (clip-level supervision) | 5.404 (+0.013) | 5.193 (+0.011) | 4.121 (+0.079) | 5.870 (-0.031) | 5.150 (-0.009) | 6.684 (+0.013) |
| DenseReward (temporal-only dense-credit) | 5.432 (+0.041) | 5.266 (+0.084) | 4.141 (+0.099) | 5.881 (-0.020) | 5.165 (+0.007) | 6.707 (+0.036) |
| DenseReward (spatiotemporal dense-credit) | 5.461 (+0.070) | 5.459 (+0.277) | 4.305 (+0.263) | 5.747 (-0.154) | 5.129 (-0.030) | 6.667 (-0.005) |
| DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT |
| Cosmos 3 Nano (original base) | 5.391 | 5.182 | 4.042 | 5.901 | 5.159 | 6.672 |
| VideoReward (clip-level supervision) | 5.437 (+0.046) | 5.229 (+0.048) | 4.151 (+0.109) | 5.903 (+0.002) | 5.206 (+0.047) | 6.697 (+0.025) |
| DenseReward (clip-level supervision) | 5.445 (+0.054) | 5.225 (+0.044) | 4.132 (+0.091) | 5.926 (+0.024) | 5.218 (+0.059) | 6.722 (+0.050) |
| DenseReward (temporal-only dense-credit) | 5.470 (+0.079) | 5.303 (+0.121) | 4.158 (+0.117) | 5.917 (+0.016) | 5.236 (+0.077) | 6.738 (+0.067) |
| DenseReward (spatiotemporal dense-credit) | 5.498 (+0.107) | 5.322 (+0.141) | 4.186 (+0.145) | 5.953 (+0.052) | 5.272 (+0.113) | 6.758 (+0.086) |
| Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) |
| Cosmos 3 Nano + DMD (original base) | 5.394 | 5.800 | 4.585 | 5.394 | 4.901 | 6.289 |
| VideoReward (clip-level supervision) | 5.226 (-0.167) | 5.507 (-0.293) | 4.402 (-0.183) | 5.240 (-0.154) | 4.748 (-0.153) | 6.234 (-0.055) |
| DenseReward (clip-level supervision) | 5.395 (+0.001) | 5.567 (-0.233) | 4.482 (-0.103) | 5.534 (+0.140) | 4.935 (+0.034) | 6.456 (+0.167) |
| DenseReward (temporal-only dense-credit) | 5.414 (+0.020) | 5.756 (-0.044) | 4.552 (-0.033) | 5.421 (+0.028) | 4.919 (+0.018) | 6.422 (+0.133) |
| DenseReward (spatiotemporal dense-credit) | 5.440 (+0.047) | 5.720 (-0.080) | 4.548 (-0.037) | 5.504 (+0.111) | 4.955 (+0.055) | 6.475 (+0.186) |


### dense_html_tables.json · 表14

| Methods | Total | Quality Score | Semantic Score | Aesthetic Quality | Imaging Quality | Subject Consistency | Background Consistency | Motion Smoothness | Dynamic Degree |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| DPO | DPO | DPO | DPO | DPO | DPO | DPO | DPO | DPO | DPO |
| Cosmos 3 Nano | 82.46 | 83.28 | 79.16 | 63.80 | 68.12 | 91.47 | 93.46 | 97.28 | 56.94 |
| VideoReward (clip-level) | 82.53 | 83.14 | 80.05 | 63.82 | 67.64 | 92.16 | 93.20 | 97.20 | 55.56 |
| DenseReward (clip-level) | 82.32 | 83.13 | 79.09 | 63.81 | 67.15 | 91.30 | 93.46 | 97.43 | 56.94 |
| DenseReward (T dense) | 82.69 | 83.46 | 79.63 | 63.65 | 67.26 | 91.92 | 93.62 | 97.49 | 59.72 |
| DenseReward (ST dense) | 82.87 | 83.51 | 80.30 | 64.05 | 67.17 | 92.18 | 93.49 | 97.42 | 59.72 |
| DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT |
| Cosmos 3 Nano | 82.46 | 83.28 | 79.16 | 63.80 | 68.12 | 91.47 | 93.46 | 97.28 | 56.94 |
| VideoReward (clip-level) | 82.64 | 83.42 | 79.52 | 64.00 | 68.17 | 91.58 | 93.33 | 97.24 | 58.33 |
| DenseReward (clip-level) | 82.64 | 83.52 | 79.13 | 64.00 | 67.96 | 91.50 | 93.54 | 97.30 | 59.72 |
| DenseReward (T dense) | 82.68 | 83.60 | 79.02 | 63.78 | 68.35 | 91.40 | 93.40 | 97.21 | 61.11 |
| DenseReward (ST dense) | 82.79 | 83.55 | 79.74 | 63.90 | 67.82 | 91.40 | 93.58 | 97.14 | 61.11 |
| Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) | Reward-weighted DMD (4-step) |
| Cosmos 3 Nano + DMD | 82.37 | 83.19 | 79.08 | 63.04 | 63.87 | 89.91 | 92.33 | 97.30 | 75.00 |
| VideoReward (clip-level) | 82.55 | 83.51 | 78.71 | 63.09 | 65.61 | 90.92 | 92.44 | 97.74 | 70.83 |
| DenseReward (clip-level) | 82.50 | 83.27 | 79.39 | 62.94 | 64.17 | 90.73 | 93.23 | 97.68 | 69.44 |
| DenseReward (T dense) | 82.71 | 83.56 | 79.33 | 62.87 | 63.76 | 90.68 | 92.68 | 97.47 | 76.39 |
| DenseReward (ST dense) | 82.89 | 83.79 | 79.29 | 62.97 | 63.68 | 90.46 | 92.90 | 97.55 | 79.17 |


### dense_html_tables.json · 表15

| Comparison | VQ | MQ | TA | Overall |
| --- | --- | --- | --- | --- |
| DPO | DPO | DPO | DPO | DPO |
| Spatiotemporal vs. base | 63.1% | 67.7% | 65.8% | 66.3% |
| Spatiotemporal vs. temporal-only | 60.0% | 66.9% | 66.5% | 65.0% |
| DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT | DiffusionNFT |
| Spatiotemporal vs. base | 57.7% | 58.5% | 56.5% | 56.9% |
| Spatiotemporal vs. temporal-only | 51.7% | 56.0% | 57.3% | 55.8% |
| Reward-weighted DMD | Reward-weighted DMD | Reward-weighted DMD | Reward-weighted DMD | Reward-weighted DMD |
| Spatiotemporal vs. base | 58.5% | 58.5% | 57.9% | 59.4% |
| Spatiotemporal vs. temporal-only | 54.8% | 55.0% | 56.0% | 56.0% |
| All (mean) | 57.6% | 60.5% | 60.0% | 59.9% |


### dense_html_tables.json · 表16

| Model | Video input |
| --- | --- |
| Random | No video input. |
| VideoScore [7] | 16 uniformly sampled frames with the model’s standard image preprocessing. |
| LiFT [33] | Eight uniformly sampled frames with the image preprocessing released for LiFT-Critic-40b-lora on VILA1.5-40B. |
| VisionReward [40] | Frame nearest each integer second, yielding six frames per five-second video and two per one-second input. |
| VideoReward [17] | Approximately 2 fps with the published image preprocessing. |
| DenseReward | Whole videos at 2 fps for pretrained VideoReward. Eight uniformly sampled frames per window or crop for the adapted model. Both use VideoReward’s image preprocessing. |


### dense_html_tables.json · 表17

|  | (pA,pB,ptie)\displaystyle(p_{A},p_{B},p_{\mathrm{tie}}) | =(eΔ/2,e−Δ/2,θ)eΔ/2+e−Δ/2+θ.\displaystyle=\frac{(e^{\Delta/2},e^{-\Delta/2},\theta)}{e^{\Delta/2}+e^{-\Delta/2}+\theta}. |  | (12) |
| --- | --- | --- | --- | --- |


### dense_html_tables.json · 表18

| Setting | Value |
| --- | --- |
| Training duration | One epoch |
| Hardware | Eight NVIDIA H100 GPUs |
| Optimizer | Fused AdamW |
| Learning rate | 3×10−73\times 10^{-7} |
| Effective batch size | 32 |
| Schedule | Constant after 5% warmup |
| Precision | BF16 |
| Gradient clipping | 1.0 |
| Weight decay | 0 |
| LoRA rank / alpha | 64 / 128 |
| LoRA dropout | 0.05 |
| Tie parameter | θ=5\theta=5 |
| LoRA targets | q_proj, k_proj, v_proj, o_proj, gate_proj, up_proj, down_proj |


### dense_html_tables.json · 表19

|  | qGd=qwholed+1K​∑kqkd.q_{G}^{d}=q_{\mathrm{whole}}^{d}+\frac{1}{K}\sum_{k}q_{k}^{d}. |  | (13) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表20

|  | Whole video | Whole video | Whole video | Short-window / Crop | Short-window / Crop | Short-window / Crop |
| --- | --- | --- | --- | --- | --- | --- |
|  | VQ | MQ | TA | VQ | MQ | TA |
| Mean μ\mu | 3.6757 | 1.1646 | 2.8105 | 2.8846 | −1.4910-1.4910 | 3.9144 |
| Std. σ\sigma | 2.2476 | 1.3811 | 2.5121 | 2.4173 | 1.0318 | 2.9380 |


### dense_html_tables.json · 表21

| Setting | DPO | DiffusionNFT | Reward-weighted DMD |
| --- | --- | --- | --- |
| Trainable generator | Cosmos 3 Nano | Cosmos 3 Nano | Four-step DMD student |
| Training input | Offline preferred pairs | Online prompt groups | Base-DMD distillation data |
| Global batch | 32 | 64 | 64 |
| Base learning rate | 10−410^{-4} | 10−410^{-4} | Student 2×10−52\times 10^{-5}, critic 4×10−64\times 10^{-6} |
| Optimizer | AdamW | AdamW | Separate FusedAdam optimizers |
| LoRA rank / alpha | 16 / 32 | 16 / 32 | 16 / 32 (student and critic) |
| Training budget | 2,000 updates | 2,000 updates | 2,000 iterations |
| Video format | 480p, 121 frames at 24 fps | 480p, 121 frames at 24 fps | 480p, 121 frames at 24 fps |


### dense_html_tables.json · 表22

|  | DθΩ​(i)\displaystyle D_{\theta}^{\Omega}(i) | =⟨erefi−eθi⟩Ω,\displaystyle=\langle e_{\mathrm{ref}}^{i}-e_{\theta}^{i}\rangle_{\Omega}, |  | (14) |
| --- | --- | --- | --- | --- |
|  | LΩ\displaystyle L_{\Omega} | =ℓDPO​(sΩ​[DθΩ​(A)−DθΩ​(B)]),\displaystyle=\ell_{\mathrm{DPO}}\bigl(s_{\Omega}[D_{\theta}^{\Omega}(A)-D_{\theta}^{\Omega}(B)]\bigr), |  | (14) |


### dense_html_tables.json · 表23

|  | ℒDPOdense\displaystyle\mathcal{L}_{\mathrm{DPO}}^{\mathrm{dense}} | =∑Ω∈ℛωΩ​LΩ,\displaystyle=\sum_{\Omega\in\mathcal{R}}\omega_{\Omega}L_{\Omega}, |  | (15) |
| --- | --- | --- | --- | --- |
|  | ω𝒰\displaystyle\omega_{\mathcal{U}} | =1Z,ω𝒰k=λT​πkZ,\displaystyle=\frac{1}{Z},\qquad\omega_{\mathcal{U}_{k}}=\frac{\lambda_{T}\pi_{k}}{Z}, |  | (15) |
|  | ω𝒰k,p\displaystyle\omega_{\mathcal{U}_{k,p}} | =λS​πk,p​γk,pZ,\displaystyle=\frac{\lambda_{S}\pi_{k,p}\gamma_{k,p}}{Z}, |  | (15) |
|  | Z\displaystyle Z | =1+λT+λS​C.\displaystyle=1+\lambda_{T}+\lambda_{S}C. |  | (15) |


### dense_html_tables.json · 表24

|  | σ\displaystyle\sigma | =∑i=1N(qi−μ)2N−1,\displaystyle=\sqrt{\frac{\sum_{i=1}^{N}(q_{i}-\mu)^{2}}{N-1}}, |  | (16) |
| --- | --- | --- | --- | --- |
|  | Ai\displaystyle A_{i} | =qi−μσ+10−4,oi=clip⁡(Ai,−κ,κ)+κ2​κ.\displaystyle=\frac{q_{i}-\mu}{\sigma+10^{-4}},\qquad o_{i}=\frac{\operatorname{clip}(A_{i},-\kappa,\kappa)+\kappa}{2\kappa}. |  | (16) |


### dense_html_tables.json · 表25

|  | o⁡(u)\displaystyle o(u) | =ωG​oG+ωT​oT​(u)+ωS​oS​(u),\displaystyle=\omega_{G}o_{G}+\omega_{T}o_{T}(u)+\omega_{S}o_{S}(u), |  | (17) |
| --- | --- | --- | --- | --- |
|  | (ωG,ωT,ωS)\displaystyle(\omega_{G},\omega_{T},\omega_{S}) | =(1,λT,λS)1+λT+λS.\displaystyle=\frac{(1,\lambda_{T},\lambda_{S})}{1+\lambda_{T}+\lambda_{S}}. |  | (17) |


### dense_html_tables.json · 表26

|  | ℒNFTdense\displaystyle\mathcal{L}_{\mathrm{NFT}}^{\mathrm{dense}} | =𝔼⁡[⟨o⁡(u)​ℓu++(1−o⁡(u))​ℓu−⟩𝒰]\displaystyle=\mathbb{E}\left[\left\langle o(u)\ell_{u}^{+}+(1-o(u))\ell_{u}^{-}\right\rangle_{\mathcal{U}}\right] |  | (18) |
| --- | --- | --- | --- | --- |
|  |  | +ℛref,\displaystyle+\mathcal{R}_{\mathrm{ref}}, |  | (18) |


### dense_html_tables.json · 表27

|  | g⁡(q)=min⁡{exp⁡(q/τ),wmax},wG=g⁡(qG),g(q)=\min\{\exp(q/\tau),w_{\max}\},\qquad w_{G}=g(q_{G}), |  | (19) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表28

|  | δk\displaystyle\delta_{k} | =ρT​αT​[g⁡(qk)−bT],\displaystyle=\rho_{T}\alpha_{T}\bigl[g(q_{k})-b_{T}\bigr], |  | (20) |
| --- | --- | --- | --- | --- |
|  | δk,p\displaystyle\delta_{k,p} | =ρS​αS​[g⁡(qk,p)−bS,k],\displaystyle=\rho_{S}\alpha_{S}\bigl[g(q_{k,p})-b_{S,k}\bigr], |  | (20) |
|  | wk,p\displaystyle w_{k,p} | =wG+δk+δk,p.\displaystyle=w_{G}+\delta_{k}+\delta_{k,p}. |  | (20) |


### dense_html_tables.json · 表29

|  | ℒReDMDdense=𝔼⁡[⟨sg⁡(wu)​ℓDMD,u⟩𝒰],\mathcal{L}_{\mathrm{ReDMD}}^{\mathrm{dense}}=\mathbb{E}\left[\left\langle\mathrm{sg}(w_{u})\ell_{\mathrm{DMD},u}\right\rangle_{\mathcal{U}}\right], |  | (21) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表30

|  |  | 𝔼​‖AU−A^G‖22−𝔼​‖AU−A^D‖22\displaystyle\mathbb{E}\\|A_{U}-\hat{A}_{G}\\|_{2}^{2}-\mathbb{E}\\|A_{U}-\hat{A}_{D}\\|_{2}^{2} |  | (22) |
| --- | --- | --- | --- | --- |
|  |  | =𝔼​‖A^D−A^G‖22≥0.\displaystyle=\mathbb{E}\\|\hat{A}_{D}-\hat{A}_{G}\\|_{2}^{2}\geq 0. |  | (22) |


### dense_html_tables.json · 表31

|  | ℰD≤ℰT≤ℰG.\mathcal{E}_{D}\leq\mathcal{E}_{T}\leq\mathcal{E}_{G}. |  |
| --- | --- | --- |


### dense_html_tables.json · 表32

|  | Lclip\displaystyle L_{\mathrm{clip}} | =ℓDPO​(sG​∑jπj​dj),\displaystyle=\ell_{\mathrm{DPO}}\left(s_{G}\sum_{j}\pi_{j}d_{j}\right), |  | (23) |
| --- | --- | --- | --- | --- |
|  | Llocal\displaystyle L_{\mathrm{local}} | =∑jπj​ℓDPO​(sj​dj).\displaystyle=\sum_{j}\pi_{j}\ell_{\mathrm{DPO}}(s_{j}d_{j}). |  | (23) |


### dense_html_tables.json · 表33

|  |  | ∑jπj​Δ​qj​(hj,local−hj,clip)\displaystyle\sum_{j}\pi_{j}\Delta q_{j}(h_{j,\mathrm{local}}-h_{j,\mathrm{clip}}) |  | (24) |
| --- | --- | --- | --- | --- |
|  |  | =∑jπj2​\|Δ​qj\|​(1−sG​sj)≥0.\displaystyle=\sum_{j}\pi_{j}^{2}\|\Delta q_{j}\|(1-s_{G}s_{j})\geq 0. |  | (24) |


### dense_html_tables.json · 表34

|  | fu​(d,o)=o​‖d−tu‖22+(1−o)​‖d+tu‖22.f_{u}(d,o)=o\\|d-t_{u}\\|_{2}^{2}+(1-o)\\|d+t_{u}\\|_{2}^{2}. |  | (25) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表35

|  |  | fu​(du∗​(o),ou∗)−fu​(du∗​(ou∗),ou∗)\displaystyle f_{u}(d_{u}^{\ast}(o),o_{u}^{\ast})-f_{u}(d_{u}^{\ast}(o_{u}^{\ast}),o_{u}^{\ast}) |  | (26) |
| --- | --- | --- | --- | --- |
|  |  | =4​‖tu‖22​(o−ou∗)2.\displaystyle=4\\|t_{u}\\|_{2}^{2}(o-o_{u}^{\ast})^{2}. |  | (26) |


### dense_html_tables.json · 表36

|  | 𝔼u​[wu]=wG.\mathbb{E}_{u}[w_{u}]=w_{G}. |  | (27) |
| --- | --- | --- | --- |


### dense_html_tables.json · 表37

|  | Gdense−Gclip\displaystyle G_{\mathrm{dense}}-G_{\mathrm{clip}} | =𝔼u​[(wu−wG)​gu]\displaystyle=\mathbb{E}_{u}[(w_{u}-w_{G})g_{u}] |  | (28) |
| --- | --- | --- | --- | --- |
|  |  | =Covu⁡(wu,gu).\displaystyle=\operatorname{Cov}_{u}(w_{u},g_{u}). |  | (28) |


### dense_html_tables.json · 表38

|  | GT−Gclip\displaystyle G_{T}-G_{\mathrm{clip}} | =Covu⁡(δk⁡(u),gu),\displaystyle=\operatorname{Cov}_{u}(\delta_{k(u)},g_{u}), |  |
| --- | --- | --- | --- |
|  | Gdense−GT\displaystyle G_{\mathrm{dense}}-G_{T} | =∑kπk​Covu\|k⁡(δk,p⁡(u),gu),\displaystyle=\sum_{k}\pi_{k}\operatorname{Cov}_{u\mid k}(\delta_{k,p(u)},g_{u}), |  |


## 官方来源与原始材料

- [S1] [官方原文 · extra-dense-raw.md](https://huggingface.co/nvidia/DenseReward/raw/main/README.md)；离线原件 `src/extra-dense-raw.md`。
- [S2] [官方原文 · extra-dense-report.html](https://arxiv.org/html/2612.26930v1)；离线原件 `src/extra-dense-report.html`。
- [S3] [官方原文 · extra-dense-abs.html](https://arxiv.org/abs/2612.26930)；离线原件 `src/extra-dense-abs.html`。
- [S4] [官方原文 · extra-dense-official-info.json](https://huggingface.co/api/models/nvidia/DenseReward)；离线原件 `src/extra-dense-official-info.json`。
- [Official Report · PDF，仅链接，未下载](https://arxiv.org/pdf/2612.26930)

> 📊 相关可视化: [[Topics/13_base_model/NVIDIA_Nemotron/Variants/2612_DenseReward/densereward_poster_zh.html|中文 Poster]]
