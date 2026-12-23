---
title: "GNM Prediction / v4 组件族 · 从二维证据到参数头模"
type: model-note
html_tabs: true
tags: [base-model, model-note, agent-training]
created: 2026-12-18
updated: 2026-12-18
status: read
---

# GNM Prediction / v4 组件族 · 从二维证据到参数头模

> [!tldr] 我的判断
> 新发布的是围绕GNM Head的感知与优化工具栈：回归给初值，几何拟合保约束，语义映射接动画。不能把GLR/GMR/OpenXR和参数头模当四个通用基模正代；也不能把纯Mapper的CPU速度当整条视频系统FPS。

## 日期和边界
Google官方仓库News明确 **2026-12-17** 为GNM Prediction首次发布。GNM Head旧报告为7/28，此次四个v4 HF仓库是同一生态配套材料。该News只有日级时间，未给UTC/BJT小时；采用官方日，保留精度缺口。**Prediction技术报告仍Coming soon**，没有把7月旧头模报告冒充本次感知栈完整训练报告。Apache2源码与原卡权重，未执行from_remote、未下载TFLite/npz。

![回归、拟合与语义输出](src/assets/handdrawn-20261218.png)

## 组件怎样组合
| 组件 | 输入 | 输出 | 必须保留的区别 |
|---|---|---|---|
| GLR Small/Large | 448×448单人脸ROI | 729二维点及方差 | 663脸+66舌；不是729语义表情 |
| GMR Head | 252×252ROI；可选ROI相机内参 | identity253、expression383、4关节旋转、camera translation3 | 回归初值，不自带时序平滑 |
| Fitter | 二维点+不确定性+初值 | 约束优化后GNM参数 | JAX重投影/先验/碰撞/时序，不是又一份网络权重 |
| OpenXR Mapper | 383维PCA表达 | 68[0,1] blendshape | 63脸+5舌，8个eyes_look通道固定0 |

GLR-Large为TIPSv2预训练ViT-L，Small为从头训练ViT Edge XXS；TFLite fp32静态batch1，约1.59GB/33MB。GLR输出像素坐标而非归一化0–1；点可超出裁剪，方差单位pixel²，Python包装sigmas是开方后的标准差。没有全图多人检测或内置时序平滑。

GMR的ViT-L(TIPSv2)+cross-attention专用token头，输出rotation原张量4×3×3矩阵，Python包装可能变axis-angle4×3，不能认为schema矛盾。无内参inference与有ROI内参inference_with_camera_to_image是两套signature，不能传全图内参冒充裁剪内参。

Fitter四场景：单图、同人多图共享identity、独立批图、同人视频共享identity+时序；PnP可warmstart，未标定输入可估内参。GLR不确定性跟踪器减少逐帧检测；Fitter时序项与独立回归网络能力分开。OpenXR Mapper约2.58MiB MLP无SignatureDef；任意前导batch由包装处理，不等于TFLite原图动态图batch。眼动需专门传感器或眼球关节，不能用8个常0通道驱动视线。

![官方流程原图](src/assets/official-pipeline.png)

## 数据与公平性：同一个7282也可能不是同一种单位
公开数据来自同意的多视图studio与合成头部render。GLR/GMR：149人（75女/74男）、7282序列、52283帧；Mapper：149人、7282 **样本**、91表达step，训练203852帧加合成OpenXR/舌数据。不得把所有7282都写成视频数或把性别类别当覆盖所有现实人群。

GLR女/男mean px：Small2.36/2.40，Large1.79/1.81；Large各切片均较低但仍需业务分布外复核。GMR按序列MPPE女/男6.72/6.81px（p=.1379），按帧3D root-aligned MPVE6.00mm、neutral-pose3.06mm，三者协议不同不能平均。

Mapper全头17821顶点RMSE mean1.442mm/median1.156；女/男subject mean1.38/1.47（p=.276），样本median1.123/1.192。没有显著差异不是公平性证明；MIA低记忆风险没有完整公开攻击预算。全部年龄/族群/肤色范围在附表保留。

## 延迟：只是Mapper内核
EPYC7B13、C++LiteRT/XNNPACK、≥100warmup/2000计时，4线程median.046ms/21739FPS最佳，64线程反降.356ms/2809FPS；建议1–4线程。**不含Python包装、图像检测、GLR/GMR、JAX拟合与渲染**，不能宣传整条数字人链路2万FPS。GLR和GMR没有本轮可比端到端速度表。

![官方输入/拟合/角色示例，非本轮结果](src/assets/official-teaser.png)

> [!insight] 可转化的技术判断
> 将不确定性、共享identity、碰撞与时序约束保留为可审计优化步骤，比把视觉回归当最终真值更可控。做Agent可操作数字人/数据标注时，应分别检查schema、坐标系、单位和事件同步，不能只比较一个mesh误差。完整Prediction训练配方、公开复现集和误差置信区间仍缺。

## 完整官方表格（不同协议分别保留）


### card-google--glr-v4.md · 表1

| Variant | Backbone | Format & Approx. Size | Best For |
| :--- | :--- | :--- | :--- |
| **GLR-Small** (`glr_head_small_v4_0`) | ViT Edge XXS (from scratch) | TFLite fp32 (~33 MB) | Low-latency CPU and resource-constrained inference |
| **GLR-Large** (`glr_head_large_v4_0`) | ViT-L (TIPSv2 pre-trained) | TFLite fp32 (~1.59 GB) | High-fidelity tracking and offline fitting |


### card-google--glr-v4.md · 表2

| Direction | Key | Shape | Dtype | Description |
| :--- | :--- | :--- | :--- | :--- |
| Input | `image` | `[1, 448, 448, 3]` | `uint8` | Single cropped RGB face image, values in `[0, 255]` (static batch size 1) |
| Output | `landmarks_pixel` | `[1, 729, 2]` | `float32` | Unnormalized `(x, y)` ROI pixel coordinates (origin top-left; out-of-frame points may fall outside the crop) for `dense_663_with_tongue` |
| Output | `landmarks_variances` | `[1, 729, 1]` | `float32` | Positive isotropic variance in pixel space (`pixels^2`); lower is more confident |


### card-google--glr-v4.md · 表3

| Slice | GLR-Small (ViT Edge XXS) | GLR-Large (ViT-L TIPSv2) |
| :--- | :--- | :--- |
| **Gender (Female vs. Male)** | Mean 2.36 vs. 2.40 px | Mean 1.79 vs. 1.81 px |
| **Ethnicity × Gender (16 groups)** | Means 2.16-2.78 px | Means 1.64-2.05 px |
| **Age × Gender (8 groups)** | Means 2.26-2.66 px | Means 1.73-2.08 px |
| **Skin Tone (MST 1-10)** | Means 2.25-2.87 px | Means 1.74-2.19 px |


### card-google--gmr-v4.md · 表1

| Variant | Backbone | Format & Approx. Size | Best For |
| :--- | :--- | :--- | :--- |
| **GMR Head** (`gmr_head_v4_0`) | ViT-L (TIPSv2 pre-trained) | TFLite fp32 (~1.87 GB) | High-fidelity 3D face reconstruction and offline fitting |


### card-google--gmr-v4.md · 表2

| Direction | Key | Shape | Dtype | Description |
| :--- | :--- | :--- | :--- | :--- |
| Input | `color_image` | `[1, 252, 252, 3]` | `uint8` | Single cropped RGB face image, values in `[0, 255]` (static batch size 1) |
| Input | `camera_to_image` | `[1, 3, 3]` | `float32` | 3 × 3 pinhole intrinsics matrix in ROI-crop pixel space (required for `inference_with_camera_to_image`; unused in `inference`) |
| Output | `identity.coefficients` | `[1, 253]` | `float32` | Predicted GNM v4.0 head identity shape PCA basis coefficients |
| Output | `expression.coefficients` | `[1, 383]` | `float32` | Predicted GNM v4.0 head facial expression PCA basis coefficients |
| Output | `rotations.rotmats` | `[1, 4, 3, 3]` | `float32` | Orthonormal 3 × 3 rotation matrices for the 4 GNM head kinematic joints (`ROTMATS`) |
| Output | `translation.camera` | `[1, 3]` | `float32` | Predicted 3D root translation `(x, y, z)` in camera space (meters) |


### card-google--gmr-v4.md · 表3

| Slice | GMR Head (ViT-L TIPSv2) |
| :--- | :--- |
| **Gender (Female vs. Male)** | Mean 6.72 vs. 6.81 px; median 6.43 vs. 6.62 px (p = 0.1379) |
| **Ethnicity × Gender (16 groups)** | Medians 5.91-7.03 px (means 6.13-7.52 px) |
| **Age × Gender (8 groups)** | Medians 6.32-7.61 px (means 6.53-7.71 px) |
| **Skin Tone (MST 1-10)** | Medians 6.07-7.24 px (means 6.31-7.49 px) |


### card-google--gnm-expression-mapper-v4.md · 表1

| Model | Architecture | Format & Size | Best For |
| :--- | :--- | :--- | :--- |
| **GNM v4.0 OpenXR Expression Mapper** | MLP | TFLite fp32 (2.58 MiB) | Low-latency CPU and on-device real-time animation |


### card-google--gnm-expression-mapper-v4.md · 表2

| Direction | Tensor Name | Shape | Dtype | Description |
| :--- | :--- | :--- | :--- | :--- |
| Input | `input_expression` | `[1, 383]` | `float32` | Full GNM v4.0 `HEAD` PCA expression coefficients (unbounded; typical range -3 to +3) |
| Output | `Identity` (default TFLite output name) | `[1, 68]` | `float32` | OpenXR `XR_ANDROID_face_tracking` blendshape parameters in `[0.0, 1.0]` following `XrFaceParameterIndicesANDROID` order (indices 0-62 facial, 63-67 tongue; 8 `eyes_look_*` gaze channels masked to `0.0`) |


### card-google--gnm-expression-mapper-v4.md · 表3

| Slice | GNM v4.0 OpenXR Expression Mapper (Vertex RMSE) |
| :--- | :--- |
| **Gender (Female vs. Male)** | Subject-level mean 1.38 vs. 1.47 mm (p = 0.276); per-sample median 1.123 vs. 1.192 mm |
| **Ethnicity × Gender (16 groups)** | Medians 0.96-1.35 mm across all 8 ethnicity categories |
| **Age × Gender (8 groups)** | Medians 1.06-1.31 mm across all 4 age brackets |
| **Skin Tone (MST 1-10)** | Medians 1.00-1.34 mm with no monotonic trend across skin tones |


### card-google--gnm-expression-mapper-v4.md · 表4

| Threads | Median Latency (ms) | Mean Latency (ms) | P95 Latency (ms) | Throughput (FPS) |
| :---: | :---: | :---: | :---: | :---: |
| 1 | 0.058 | 0.060 | 0.069 | 17,241 |
| 2 | 0.049 | 0.052 | 0.063 | 20,408 |
| 4 | 0.046 | 0.051 | 0.060 | 21,739 |
| 8 | 0.047 | 0.053 | 0.066 | 21,277 |
| 16 | 0.051 | 0.058 | 0.074 | 19,608 |
| 32 | 0.184 | 0.202 | 0.311 | 5,435 |
| 64 | 0.356 | 0.385 | 0.500 | 2,809 |


### card-google--gnm-v4.md · 表1

| Model File | Variant | Version | SHA-256 Checksum |
| :--- | :--- | :---: | :--- |
| `gnm_head.npz` | Head | 4.0 | `89bfb586614cf9baf7afbbe552877d6e96ea9d1877117fb8d01ebca0b0a2fc44` |
| `gnm_openxr_head.npz` | OpenXR Head | 4.0 | `92b12b276fa9612c529ff58ff68847691ba31ec3551f498f8f7e32a5dc544229` |


### extra-gnm-prediction.html · 表1

| Model | Preset | Target Shape | Input ROI | Format | Size | Default Signature | Output |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| GLR | `vit_large` | GNM v4 Head | 448 × 448 | TFLite | ~1.6 GB | `serving_default` | 729 landmarks + sigmas |
| GLR | `edge_xxs` | GNM v4 Head | 448 × 448 | TFLite | ~33 MB | `serving_default` | 729 landmarks + sigmas |
| GMR | `vit_large` | GNM v4 Head | 252 × 252 | TFLite | ~1.9 GB | `inference` | `identity` (253), `expression` (383), `rotations` (4 × 3), `translation` (3) |


### extra-gnm-prediction.html · 表2

| Scenario | Preset | Parameter Sharing |
| :--- | :--- | :--- |
| `SINGLE_PERSON_IMAGE` | `single_image_preset()` | One person, one frame |
| `SINGLE_PERSON_IMAGES` | `same_person_preset()` | Shared identity, per-image expression and pose |
| `INDEPENDENT_IMAGES` | `independent_images_preset()` | Unrelated people fitted in one batch |
| `SINGLE_PERSON_VIDEO` | `video_preset()` | Shared identity with temporal smoothing |


### extra-gnm-prediction.html · 表3

| Input | Task | Script | Default Output |
| :--- | :--- | :--- | :--- |
| Image | Predict 2D landmarks (GLR) | [run_landmarks_on_image.py](https://raw.githubusercontent.com/google/GNM/main/gnm/prediction/examples/run_landmarks_on_image.py) | `landmarks.png` |
| Image | Predict initial GNM Head parameters (GMR) | [run_gmr_on_image.py](https://raw.githubusercontent.com/google/GNM/main/gnm/prediction/examples/run_gmr_on_image.py) | `gmr.png` |
| Image | Fit 3D GNM Head (GLR + GMR + Fitter) | [fit_gnm_to_image.py](https://raw.githubusercontent.com/google/GNM/main/gnm/prediction/examples/fit_gnm_to_image.py) | `fit.png` |
| Video | Track face and predict 2D landmarks (GLR) | [run_landmarks_on_video.py](https://raw.githubusercontent.com/google/GNM/main/gnm/prediction/examples/run_landmarks_on_video.py) | `landmarks.mp4` |
| Video | Track face and predict initial GNM Head parameters (GMR) | [run_gmr_on_video.py](https://raw.githubusercontent.com/google/GNM/main/gnm/prediction/examples/run_gmr_on_video.py) | `gmr.mp4` |
| Video | Track face and fit 3D GNM Head (GLR + GMR + Fitter) | [fit_gnm_to_video.py](https://raw.githubusercontent.com/google/GNM/main/gnm/prediction/examples/fit_gnm_to_video.py) | `fit.mp4` |


## 官方来源与原始材料

- [S1] [官方原文 · card-google--gmr-v4.md](https://huggingface.co/google/gmr-v4/resolve/main/README.md)；离线原件 `src/card-google--gmr-v4.md`。
- [S2] [官方原文 · card-google--glr-v4.md](https://huggingface.co/google/glr-v4/resolve/main/README.md)；离线原件 `src/card-google--glr-v4.md`。
- [S3] [官方原文 · card-google--gnm-expression-mapper-v4.md](https://huggingface.co/google/gnm-expression-mapper-v4/resolve/main/README.md)；离线原件 `src/card-google--gnm-expression-mapper-v4.md`。
- [S4] [官方原文 · card-google--gnm-v4.md](https://huggingface.co/google/gnm-v4/resolve/main/README.md)；离线原件 `src/card-google--gnm-v4.md`。
- [S5] [官方原文 · extra-gnm-repo.md](https://raw.githubusercontent.com/google/GNM/main/README.md)；离线原件 `src/extra-gnm-repo.md`。
- [S6] [官方原文 · extra-gnm-prediction.md](https://raw.githubusercontent.com/google/GNM/main/gnm/prediction/README.md)；离线原件 `src/extra-gnm-prediction.md`。
- [S7] [官方原文 · extra-gnm-shape.md](https://raw.githubusercontent.com/google/GNM/main/gnm/shape/README.md)；离线原件 `src/extra-gnm-shape.md`。
- [S8] [官方原文 · extra-gnm-project.html](https://google.github.io/GNM/)；离线原件 `src/extra-gnm-project.html`。

> 📊 相关可视化: [[Topics/13_base_model/Google_Gemini/Variants/261217_GNM_Prediction/gnm_prediction_poster_zh.html|中文 Poster]]


## 12/23官方资料修订

当前卡新增GNM Body preview：body/hands/face一张mesh，用GNMVariant.BODY；bone-aligned rotations和独立identity basis，Head identity系数不可复用。Body4.0新工件列有SHA，尚未确证首次公开日，不当新正代。

[本轮原卡](src/updates/2026-12-23/model-card.md) · [官方模型页](https://huggingface.co/google/gnm-v4)。旧材料保留作历史，不将lastModified当新首发。
