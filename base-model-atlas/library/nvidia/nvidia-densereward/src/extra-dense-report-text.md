# Official text extraction

Source: https://arxiv.org/html/2612.26930v1

Improving Video Generation with Learned Dense Rewards
Skip to main content
Report GitHub Issue
×
Title:
Content selection saved. Describe the issue below:
Description:
Submit without GitHub
Submit in GitHub
Why HTML?
Report Issue
Back to Abstract
Download PDF
Contents
Reading mode
Colour theme
Abstract
1
Introduction
2
Related Work
Flow-Matching Video Generation and Distillation.
Reinforcement Learning for Video Generation.
Video Reward Modeling and Fine-Grained Credit Assignment.
3
Method
3.1
Overview and Preliminaries
Video representation and regional partition.
3.2
Dense Reward Modeling
Learning temporal video preferences.
Spatiotemporal dense reward inference.
3.3
Reinforcement Learning with Dense Reward
Latent-level credit assignment.
Dense-credit DPO.
Dense-credit DiffusionNFT.
Dense-credit reward-weighted DMD.
4
Experiments
4.1
Dense Reward Learning
Setup.
Results.
4.2
Dense Reward for Video Post-training
Setup.
Quantitative Results.
Qualitative Results.
5
Conclusion
References
A
Additional Evaluation
A.1
Human Preference Study
A.2
Reward Preference Evaluation
Evaluation pairs.
Video inputs.
Pairwise scores.
Preference accuracy.
A.3
Generator Quality Evaluation
Astra evaluation.
Astra scoring rubric.
VBench T2V evaluation.
B
Reward Model Details
B.1
Preference Data and Annotation
Annotation procedure.
B.2
Training Objective and Optimization
B.3
Multi-Granularity Reward Inference
Inference at three scales.
Score calibration and global reward.
C
Generator Post-Training Details
C.1
Training Setup
DPO candidate pairs.
DiffusionNFT prompt groups.
DMD captioned data.
DPO and DiffusionNFT optimization.
DMD optimization.
C.2
Temporal and Spatial Sampling
C.3
Latent Region Mapping
C.4
Dense-Credit DPO
Regional preferences.
Regional aggregation.
C.5
Dense-Credit DiffusionNFT
From rewards to optimality weights.
Combining global and local feedback.
C.6
Dense-Credit Reward-Weighted DMD
Global weighting and local adjustments.
Generator objective.
D
Derivations
D.1
Information Advantage of Dense Rewards
Finer rewards can improve regional credit estimates.
D.2
DPO: Local Preference Alignment
DPO can better align updates with regional preferences.
D.3
DiffusionNFT: Local Optimality Weights
DiffusionNFT can reduce excess reconstruction loss.
D.4
DMD: Local Gradient Reweighting
Reward-weighted DMD redistributes regional gradients.
D.5
Summary
License: arXiv.org perpetual non-exclusive license
arXiv:2612.26930v1 [cs.CV] 16 Dec 2026
Improving Video Generation with Learned Dense Rewards
Hongchi Xia
1
1
footnotemark:
1
Zhonghao Wang
 Xiang Li
 Akash Gokul
Affiliation:
NVIDIA
Affiliation:
University of Illinois Urbana-Champaign
Jinwei Gu
 Chen-Hsuan Lin
 Ming-Yu Liu
 Qianli Ma
Affiliation:
NVIDIA
Abstract
Reinforcement learning (RL) improves video generation, but a single clip-level reward provides little guidance about when and where errors occur. We introduce DenseReward, a framework that learns regional quality preferences and uses them to guide video post-training. We first study clip-level, temporal, and spatiotemporal credit assignment, demonstrating the benefits of preserving spatial and temporal quality differences during optimization. Then, we train a dense reward model from aligned short-window video comparisons to score both temporal windows and spatial crops. Finally, we propose spatiotemporal credit assignment methods tailored to DPO, DiffusionNFT, and reward-weighted DMD covering multiple post-training stages including offline preference optimization, on-policy RL, and reward-guided distillation. Experiments on Cosmos 3 Nano show that spatiotemporal credit assignment outperforms clip-level and temporal-only supervision across all three paradigms, achieving higher VBench T2V total scores and higher overall quality scores in GPT-6 Astra based evaluations on 346 difficult prompts.
Project Page
.
Figure 1
:
DenseReward localizes video failures in time and space.
Top left: five frames use a
2
×
2
2\times 2
grid, with zero-based coordinates
(
t
,
h
,
w
)
(t,h,w)
denoting one-second window, row, and column. At
(
1
,
1
,
1
)
(1,1,1)
, melting hands receive low temporal and patch rewards despite a high clip-level score. Colors range from
red
(low) through
yellow
to
green
(high). Top right: bars compare clip-level and dense-credit gains over original generators. Bottom: matched-prompt, matched-seed comparisons show corrections after dense-credit DPO.
0
0
footnotetext:
This work was done while Hongchi Xia was an intern at NVIDIA.
1
Introduction
Recent video generation models
[
44
,
29
,
5
,
37
,
1
,
23
]
synthesize high-quality videos from text and images, yet localized artifacts, motion inconsistencies, and prompt mismatches persist
[
17
,
5
]
.
Reinforcement learning (RL) and preference optimization improve generation through reward-guided post-training
[
18
,
17
,
42
,
48
]
.
Existing reward models
[
7
,
17
,
40
]
, however, typically score each quality dimension at the clip level, compressing temporal and spatial differences into uniform supervision and limiting targeted feedback.
For instance, Fig.
1
illustrates hand deformation within one temporal window and spatial patch despite a high clip-level reward.
Figure 2
:
Spatiotemporal reward localization.
For the video in Fig.
1
, columns index one-second windows and rows flatten the
2
×
2
2\times 2
grid as
(
0
,
0
)
,
(
0
,
1
)
,
(
1
,
0
)
,
(
1
,
1
)
(0,0),(0,1),(1,0),(1,1)
. Colors follow the same reward scale. The low reward at
(
1
,
1
,
1
)
(1,1,1)
identifies deformed hands; regional scores guide corresponding latent updates in Fig.
3
.
Recent studies explore finer-grained video preference optimization. HALO
[
32
]
learns rewards for spatial patches spanning the clip and combines patch-wise and video-level DPO losses, while DenseDPO
[
39
]
uses preferences between aligned, full-frame temporal segments for segment-wise optimization as shown in Fig.
3
. However, three limitations remain. First, neither uses a reward model specifically designed and optimized to assess localized spatiotemporal preferences. Second, they lack supervision at the joint spatial and temporal granularity needed to target regions responsible for preference differences. Third, they demonstrate effectiveness only within offline DPO, leaving their benefits in other important post-training paradigms, including on-policy RL and reward-guided distillation, unvalidated. These gaps motivate reusable spatiotemporal reward modeling and precise regional credit assignment across complementary video post-training paradigms.
To this end, we introduce
DenseReward
, a framework that learns dense rewards for localized video post-training. We first curated 28k comparisons between aligned short video windows and adapt a pretrained reward model on the curated dataset. The adapted model scores both temporal windows and broad spatial crops within each window, preserving event context without requiring additional crop-preference training. Low crop scores help identify localized defects (Fig.
2
). We then propose credit assignment methods that translate these scores into updates to corresponding latent regions while retaining global supervision. For DPO
[
18
]
, local rewards determine the preferred video within each region; for DiffusionNFT
[
48
]
, they control positive and negative update weights. For reward-weighted DMD, inspired by RTDMD
[
9
]
, they weight regional distribution-matching updates to train a four-step generator.
Our contributions are therefore threefold:
•
Establishing the importance of spatiotemporal credit assignment.
We systematically study reward granularity through clip-level, temporal, and spatiotemporal video post-training. Preserving spatial and temporal quality differences during optimization consistently improves overall generation quality.
•
Learning a reusable dense reward model for localized supervision.
DenseReward learns to score each short window from 28k curated preference pairs and applies the same model to spatial crops. It improves multi-scale preference accuracy and maps spatiotemporal reward scores to latent regions for video post-training.
•
Validating dense credit across complementary post-training paradigms.
We develop regional supervision methods for offline DPO, on-policy DiffusionNFT, and reward-weighted DMD distillation. On Cosmos 3 Nano
[
1
]
, combining spatial and temporal credit yields gains over both clip-level and temporal-only feedback for every algorithm. These gains appear in VBench T2V total scores and overall quality ratings from GPT-6 Astra evaluations on 346 difficult prompts.
Figure 3
:
Unified spatiotemporal reward modeling and dense credit assignment.
(a) Clip-level methods assign uniform latent credit.
(b) Existing local approaches provide temporal-only or spatial-only supervision for specific objectives.
(c) DenseReward combines global, temporal, and spatial rewards into region-aligned credit, using the example in Fig.
1
and the spatial ordering and reward colors in Fig.
2
. The highlighted
(
1
,
1
,
1
)
(1,1,1)
cell maps the hand deformation to its latent region, enabling localized DPO, DiffusionNFT, and reward-weighted DMD optimization without changing generator architectures.
2
Related Work
Flow-Matching Video Generation and Distillation.
Diffusion transformers
[
26
]
and flow-matching objectives
[
15
,
19
]
have advanced the development of video generation.
CogVideoX
[
44
]
and Pyramid Flow
[
12
]
demonstrated scalable synthesis and efficient flow-based generation, followed by HunyuanVideo
[
37
]
, Open-Sora 2.0
[
49
]
, Wan
[
29
]
, and Seedance
[
5
]
.
Cosmos 3
[
1
]
and MiniMax-H3
[
23
]
further expand multimodal capabilities.
Distribution matching distillation (DMD) methods
[
46
,
45
]
enable few-step generation from pretrained diffusion models.
T2V-Turbo
[
14
]
and DOLLAR
[
3
]
combine video distillation with reward optimization, followed by phased distribution matching
[
4
]
, score-gradient matching
[
38
]
, and transition matching
[
24
]
for efficient generation.
Based on these advances, our work is to improve pretrained and distilled generators through fine-grained reward supervision during post-training.
Reinforcement Learning for Video Generation.
RL and preference optimization offer diverse strategies for improving video generation.
InstructVideo
[
47
]
, VADER
[
27
]
, and Reward Forcing
[
20
]
use reward-guided optimization.
For preference optimization, VideoDPO
[
18
]
and Flow-DPO
[
17
]
extend DPO to diffusion and flow-based video models, while Flow-GRPO
[
16
]
and DanceGRPO
[
41
]
introduce GRPO for them.
Other approaches explore different forms of reward feedback: VideoRLVR
[
50
]
uses verifiable rewards, and DiffusionNFT
[
48
]
incorporates positive and negative feedback into forward-process training.
For few-step generators, RTDMD
[
9
]
adds reward maximization, while TDM-R1
[
21
]
optimizes non-differentiable rewards.
Building on these methods, our work improves reward supervision through localized credit assignment across DPO, DiffusionNFT, and reward-weighted DMD.
Video Reward Modeling and Fine-Grained Credit Assignment.
Reliable reward models underpin human preference alignment.
VideoScore
[
7
,
8
]
and VideoReward
[
17
]
learn multidimensional quality assessments.
MJ-Video
[
28
]
uses MoE reward modeling.
UnifiedReward
[
34
]
and VisionReward
[
40
]
explore unified and interpretable assessment.
These methods primarily provide video-level judgments.
Recent work explores fine-grained quality assessment and localized optimization.
For fine-grained assessment, CaC
[
30
]
localizes spatiotemporal anomalies, while WorldReward
[
36
]
learns action-aligned chunk preferences for world models.
For localized DPO, HALO
[
32
]
combines patch and video rewards, DenseDPO
[
39
]
uses aligned temporal-segment preferences, and LocalDPO
[
11
]
pairs real and locally corrupted videos for region-aware optimization.
Other approaches
[
22
,
43
]
guide localized updates through geometric feedback, or reward gradients for token-level credit
[
35
]
.
To connect local quality assessment with region-specific optimization, our DenseReward learns a general reusable reward model from temporal preferences and applies it to temporal windows and spatial crops without crop-preference training.
It maps these scores to corresponding latent regions across DPO, DiffusionNFT, and reward-weighted DMD to guide localized updates.
3
Method
3.1
Overview and Preliminaries
We introduce
DenseReward
, a framework connecting fine-grained video-quality assessment with localized generator optimization.
To obtain local quality scores, we adapt a pretrained reward model using short-window preferences and apply it to temporal windows and spatial patches.
To turn these scores into training supervision, we map them to corresponding video latent regions and combine them with global reward feedback to guide DPO, DiffusionNFT, and reward-weighted DMD.
This assignment preserves regional quality differences while retaining whole-video guidance.
All integrations can still preserve the generator architectures.
Fig.
3
summarizes our framework, highlighting its extension of clip-level and single-axis supervision to joint spatiotemporal credit assignment.
Video representation and regional partition.
Given a text prompt
c
c
, a flow-based generator produces a clean video latent
z
0
z_{0}
, decoded into an RGB video
x
x
. During training, it predicts a velocity field
v
θ
​
(
z
t
,
t
,
c
)
v_{\theta}(z_{t},t,c)
from noisy latent states
z
t
z_{t}
[
19
]
.
To associate rewards with video content, we divide each video into
K
K
non-overlapping temporal windows, each containing
P
P
spatial patches.
We use approximately one-second windows and a
2
×
2
2\times 2
spatial grid, denoting the resulting video regions by
x
k
x_{k}
and
x
k
,
p
x_{k,p}
.
These map to the latent grid according to the video autoencoder’s downsampling structure.
Let
𝒰
\mathcal{U}
contain all valid latent positions and
𝒰
k
,
p
\mathcal{U}_{k,p}
contain those assigned to patch
(
k
,
p
)
(k,p)
:
𝒰
=
⨆
k
,
p
𝒰
k
,
p
,
π
Ω
=
|
Ω
|
|
𝒰
|
.
\mathcal{U}=\bigsqcup_{k,p}\mathcal{U}_{k,p},\qquad\pi_{\Omega}=\frac{|\Omega|}{|\mathcal{U}|}.
(1)
Here
π
Ω
\pi_{\Omega}
measures the coverage of a latent region
Ω
\Omega
.
A temporal region is
𝒰
k
=
⋃
p
𝒰
k
,
p
\mathcal{U}_{k}=\bigcup_{p}\mathcal{U}_{k,p}
, with coverage
π
k
\pi_{k}
, while
π
k
,
p
\pi_{k,p}
denotes patch coverage.
We write
⟨
f
⟩
Ω
=
|
Ω
|
−
1
​
∑
u
∈
Ω
f
⁡
(
u
)
\langle f\rangle_{\Omega}=|\Omega|^{-1}\sum_{u\in\Omega}f(u)
for regional averages.
Regional losses are computed from full-video forward passes, so localized supervision preserves the generator’s access to complete video context.
3.2
Dense Reward Modeling
Learning temporal video preferences.
We learn localized quality assessment from short-window video preferences.
For each prompt
c
c
, two generated videos
(
x
A
,
x
B
)
(x^{A},x^{B})
are divided at the same temporal boundaries into corresponding one-second windows.
An external multimodal judge compares sampled frames from each window pair independently along visual quality (VQ), motion quality (MQ), and text alignment (TA).
We aggregate judgments from A/B and B/A orders to reduce positional bias and remove invalid judgments separately for each dimension.
For
d
∈
𝒟
=
{
VQ
,
MQ
,
TA
}
d\in\mathcal{D}=\{\mathrm{VQ},\mathrm{MQ},\mathrm{TA}\}
, the resulting dataset is
𝒫
d
=
{
(
c
,
a
,
b
,
y
)
}
\mathcal{P}_{d}=\{(c,a,b,y)\}
, where
a
,
b
a,b
are video windows and
y
y
indicates whether A, B, or neither is preferred.
We initialize DenseReward from VideoReward
[
17
]
, which provides a separate reward head
r
ϕ
d
r_{\phi}^{d}
for each dimension, and optimize
ℒ
RM
=
1
|
𝒟
|
​
∑
d
∈
𝒟
𝔼
(
c
,
a
,
b
,
y
)
∼
𝒫
d
​
[
ℓ
BTT
​
(
r
ϕ
d
​
(
a
,
c
)
−
r
ϕ
d
​
(
b
,
c
)
,
y
)
]
.
\mathcal{L}_{\mathrm{RM}}=\frac{1}{|\mathcal{D}|}\sum_{d\in\mathcal{D}}\mathbb{E}_{(c,a,b,y)\sim\mathcal{P}_{d}}\left[\ell_{\mathrm{BTT}}\left(r_{\phi}^{d}(a,c)-r_{\phi}^{d}(b,c),y\right)\right].
(2)
The tie-aware Bradley–Terry loss
ℓ
BTT
\ell_{\mathrm{BTT}}
encourages higher scores for preferred windows while accommodating ties between comparable windows
[
2
]
.
We update the adapters, reward heads, and visual merger while keeping the vision tower frozen.
This adaptation teaches the model to distinguish short-window quality differences, and the resulting reward model is frozen for downstream RL.
Spatiotemporal dense reward inference.
We score videos at three granularities to capture global quality and local variations.
For each dimension
d
d
, we obtain whole-video scores
q
whole
d
q_{\mathrm{whole}}^{d}
from the frozen pretrained VideoReward model at 2 fps.
The adapted model scores eight frames per one-second window to obtain temporal scores
q
k
d
q_{k}^{d}
, resolving short motion events.
Spatial scores
q
k
,
p
d
q_{k,p}^{d}
use the same adapted model on four crops arranged in a
2
×
2
2\times 2
grid at matching timestamps.
Each crop preserves the window’s motion sequence and broad spatial context, enabling regional assessment without patch-preference training.
All scores are normalized using fixed offsets and scales specified in the supp. material.
We combine the normalized whole-video and temporal rewards as
q
G
d
=
q
whole
d
+
1
K
​
∑
k
q
k
d
.
q_{G}^{d}=q_{\mathrm{whole}}^{d}+\frac{1}{K}\sum_{k}q_{k}^{d}.
(3)
Whole-video preference evaluation uses
q
G
d
q_{G}^{d}
, while one-second and spatial-crop evaluations use
q
k
d
q_{k}^{d}
and
q
k
,
p
d
q_{k,p}^{d}
directly.
Together, these rewards provide multi-granularity feedback for downstream post-training.
Figure 4
:
Qualitative visualizations of dense MQ rewards in time and space.
Each example compares two videos from the same prompt. Left: Sample B’s limb and body fusion coincides with lower one-second temporal MQ. Right: enlarged crops show its unsupported phone and lower patch MQ.
Colored blocks mark the reward of windows or patches from
red
(low) through
yellow
to
green
(high).
Table 1
:
Quantitative results of video preference evaluations.
Colored values in parentheses indicate percentage-point differences from Random.
Best and second-best results are bolded and underlined, respectively.
DenseReward leads
Overall
preference accuracy on whole videos, one-second windows, and spatial crops, and leads patch-level MQ and TA accuracy.
Whole-video results for DenseReward use the combined global score in Eq. (
3
).
Overall
Visual Quality (VQ)
Motion Quality (MQ)
Text Alignment (TA)
Reward model
w/ ties
w/o ties
w/ ties
w/o ties
w/ ties
w/o ties
w/ ties
w/o ties
Whole-video preference evaluation
Random
41.30
49.98
40.55
49.91
40.18
50.09
46.23
49.71
VideoScore
[
7
]
27.55
(-13.75)
33.23
(-16.75)
24.96
(-15.59)
30.11
(-19.80)
39.67
(-0.51)
33.64
(-16.45)
35.69
(-10.54)
38.13
(-11.58)
LiFT
[
33
]
33.12
(-8.18)
56.27
(+6.29)
26.92
(-13.63)
53.85
(+3.94)
39.67
(-0.51)
52.12
(+2.03)
13.59
(-32.64)
55.25
(+5.54)
VisionReward
[
40
]
53.95
(+12.65)
61.13
(+11.15)
57.40
(+16.85)
65.93
(+16.02)
49.91
(+9.73)
60.61
(+10.52)
60.14
(+13.91)
62.26
(+12.55)
VideoReward
[
17
]
54.59
(+13.29)
65.99
(+16.01)
59.89
(+19.34)
73.19
(+23.28)
41.50
(+1.32)
48.79
(-1.30)
55.25
(+9.02)
58.95
(+9.24)
DenseReward
63.91
(+22.61)
76.80
(+26.82)
71.30
(+30.75)
84.40
(+34.49)
50.27
(+10.09)
72.73
(+22.64)
67.03
(+20.80)
71.79
(+22.08)
One-second preference evaluation
Random
41.60
50.03
42.76
49.99
39.70
49.99
46.51
49.96
VideoScore
[
7
]
37.07
(-4.53)
44.36
(-5.67)
40.84
(-1.92)
47.41
(-2.58)
40.52
(+0.82)
41.47
(-8.52)
41.61
(-4.90)
44.67
(-5.29)
LiFT
[
33
]
28.15
(-13.45)
53.62
(+3.59)
21.16
(-21.60)
52.47
(+2.48)
44.35
(+4.65)
52.69
(+2.70)
10.36
(-36.15)
50.57
(+0.61)
VisionReward
[
40
]
50.14
(+8.54)
56.10
(+6.07)
57.33
(+14.57)
61.81
(+11.82)
52.52
(+12.82)
58.19
(+8.20)
51.02
(+4.51)
52.70
(+2.74)
VideoReward
[
17
]
55.14
(+13.54)
66.28
(+16.25)
58.07
(+15.31)
67.74
(+17.75)
41.92
(+2.22)
50.46
(+0.47)
62.54
(+16.03)
67.00
(+17.04)
DenseReward
61.89
(+20.29)
74.42
(+24.39)
67.42
(+24.66)
78.64
(+28.65)
52.32
(+12.62)
71.68
(+21.69)
69.59
(+23.08)
74.66
(+24.70)
Spatial-crop preference evaluation
Random
43.34
50.01
46.73
49.82
38.33
50.24
47.91
50.10
VideoScore
[
7
]
37.69
(-5.65)
42.96
(-7.05)
41.85
(-4.88)
44.59
(-5.23)
39.85
(+1.52)
40.76
(-9.48)
41.18
(-6.73)
42.84
(-7.26)
LiFT
[
33
]
40.00
(-3.34)
58.05
(+8.04)
25.88
(-20.85)
58.57
(+8.75)
42.11
(+3.78)
55.09
(+4.85)
20.45
(-27.46)
57.75
(+7.65)
VisionReward
[
40
]
59.36
(+16.02)
67.99
(+17.98)
73.43
(+26.70)
77.76
(+27.94)
52.52
(+14.19)
66.67
(+16.43)
61.82
(+13.91)
64.31
(+14.21)
VideoReward
[
17
]
61.91
(+18.57)
71.57
(+21.56)
68.42
(+21.69)
72.90
(+23.08)
37.81
(-0.52)
45.08
(-5.16)
77.11
(+29.20)
80.59
(+30.49)
DenseReward
66.37
(+23.03)
76.54
(+26.53)
70.47
(+23.74)
75.21
(+25.39)
56.07
(+17.74)
74.78
(+24.54)
79.46
(+31.55)
83.04
(+32.94)
Figure 5
:
Qualitative comparisons of DiffusionNFT post-trained video generation under different credit granularity.
All rows use the
same
prompt and seed.
While the base model and VideoReward both encounter some local motion defects related to object integrity and event completion, the post-trained model with spatiotemporal dense-credit from DenseReward avoids those in the generated videos.
Figure 6
:
Qualitative comparisons of reward-weighted DMD (4-step) video generation.
(a) DenseReward helps generated videos reduce motion artifacts. While base DMD turns the doctor’s arm into cloth, VideoReward splits his hand into two, ours keeps one intact hand.
(b) During DMD convergence from blurry outputs, VideoReward scores fall despite improving quality, potentially misguiding reward weighting. DenseReward scores track quality gains, providing better-aligned feedback.
3.3
Reinforcement Learning with Dense Reward
We incorporate the learned multi-granularity rewards into DPO, DiffusionNFT, and reward-weighted DMD through localized credit assignment to guide generator updates.
All three algorithms use motion-quality (MQ) rewards, since motion defects often occur in specific temporal windows or spatial regions
[
20
]
.
This shared reward dimension enables a consistent assessment of localized credit assignment across algorithms.
We omit the MQ superscript below.
Latent-level credit assignment.
We assign the global reward from Eq. (
3
) and the local scores to corresponding video latent regions.
At latent position
u
u
, the feedback is
Q
G
​
(
u
)
=
q
G
Q_{G}(u)=q_{G}
,
Q
T
​
(
u
)
=
q
k
⁡
(
u
)
Q_{T}(u)=q_{k(u)}
, and
Q
S
​
(
u
)
=
q
k
⁡
(
u
)
,
p
⁡
(
u
)
Q_{S}(u)=q_{k(u),p(u)}
, where
k
⁡
(
u
)
k(u)
and
p
⁡
(
u
)
p(u)
identify its temporal window and spatial patch.
The global reward provides uniform whole-video supervision, while temporal and spatial rewards preserve regional quality differences for localized optimization.
We express the benefit of local observations through regional credit estimation. Let
A
U
A_{U}
be an ideal learning signal at a randomly sampled position
U
U
, and let
A
^
G
\hat{A}_{G}
and
A
^
D
\hat{A}_{D}
be its optimal squared-error estimates using global and dense feedback. Since dense feedback includes the global observations,
𝔼
​
‖
A
U
−
A
^
D
‖
2
2
≤
𝔼
​
‖
A
U
−
A
^
G
‖
2
2
.
\mathbb{E}\|A_{U}-\hat{A}_{D}\|_{2}^{2}\leq\mathbb{E}\|A_{U}-\hat{A}_{G}\|_{2}^{2}.
(4)
The inequality is strict when local observations change the optimal regional prediction. We use this additional information as regional preference signs in DPO, optimality weights in DiffusionNFT, and generator-loss weights in DMD. All reward-derived labels and weights remain fixed during generator updates. The estimation result and algorithm-specific analysis are derived in the supplementary material.
Dense-credit DPO.
VideoDPO
[
18
]
trains on video pairs using a single clip-level preference.
We extend this supervision to temporal windows and spatial patches.
We first construct offline pairs
(
A
,
B
)
(A,B)
by selecting preferred and dispreferred videos from multiple same-prompt candidates according to the global reward in Eq. (
3
).
Within each pair, windows and patches are matched by their temporal intervals and grid coordinates, and each region is scored independently for motion quality.
Differences in
q
G
q_{G}
,
q
k
q_{k}
, and
q
k
,
p
q_{k,p}
determine the preference sign
s
Ω
s_{\Omega}
for the whole video, each temporal window, and each spatial patch, respectively.
For video
i
∈
{
A
,
B
}
i\in\{A,B\}
, let
e
θ
i
​
(
u
)
e_{\theta}^{i}(u)
and
e
ref
i
​
(
u
)
e_{\mathrm{ref}}^{i}(u)
denote the per-position flow-matching errors of the trainable policy and frozen reference. We define regional improvement and its preference loss as
D
θ
Ω
​
(
i
)
\displaystyle D_{\theta}^{\Omega}(i)
=
⟨
e
ref
i
−
e
θ
i
⟩
Ω
,
\displaystyle=\langle e_{\mathrm{ref}}^{i}-e_{\theta}^{i}\rangle_{\Omega},
(5)
L
Ω
\displaystyle L_{\Omega}
=
ℓ
DPO
​
(
s
Ω
​
[
D
θ
Ω
​
(
A
)
−
D
θ
Ω
​
(
B
)
]
)
,
\displaystyle=\ell_{\mathrm{DPO}}\left(s_{\Omega}[D_{\theta}^{\Omega}(A)-D_{\theta}^{\Omega}(B)]\right),
where larger
D
θ
Ω
​
(
i
)
D_{\theta}^{\Omega}(i)
indicates greater improvement over the reference. The sign
s
Ω
s_{\Omega}
comes from A’s reward minus B’s. Positive and negative signs favor A and B, respectively, while zero gives no preference gradient. The logistic loss
ℓ
DPO
\ell_{\mathrm{DPO}}
encourages greater improvement for the regionally preferred video, allowing local preferences to differ from the global winner. We aggregate these losses as
ℒ
DPO
dense
=
∑
Ω
∈
ℛ
ω
Ω
​
L
Ω
,
∑
Ω
∈
ℛ
ω
Ω
=
1
,
\mathcal{L}_{\mathrm{DPO}}^{\mathrm{dense}}=\sum_{\Omega\in\mathcal{R}}\omega_{\Omega}L_{\Omega},\qquad\sum_{\Omega\in\mathcal{R}}\omega_{\Omega}=1,
(6)
where
ℛ
\mathcal{R}
includes the whole video, temporal windows, and spatial patches.
The normalized weights
ω
Ω
\omega_{\Omega}
account for latent coverage and local reward gap. The objective retains global supervision and supports multi-granularity dense credit. Removing both local branches recovers clip-level DPO.
Weighting and loss scaling are detailed in the supplementary material.
Dense-credit DiffusionNFT.
DiffusionNFT
[
48
]
uses reward feedback to balance positive and negative flow-matching reconstruction for sampled videos.
Both velocity predictors are defined relative to the rollout policy.
The positive predictor follows the change toward the trainable policy, while the negative predictor reverses that change.
Let
ℓ
u
+
\ell_{u}^{+}
and
ℓ
u
−
\ell_{u}^{-}
denote their squared reconstruction errors against the forward-process velocity target at latent position
u
u
.
An optimality weight
o
⁡
(
u
)
∈
[
0
,
1
]
o(u)\in[0,1]
assigns weight
o
⁡
(
u
)
o(u)
to positive reconstruction and
1
−
o
⁡
(
u
)
1-o(u)
to negative reconstruction.
We construct region-specific weights from dense rewards by separately normalizing
q
G
q_{G}
, each
q
k
q_{k}
, and each
q
k
,
p
q_{k,p}
across videos sampled for the same prompt, then mapping the results into
[
0
,
1
]
[0,1]
.
This yields a video-wide weight
o
G
o_{G}
and local weights
o
T
​
(
u
)
o_{T}(u)
and
o
S
​
(
u
)
o_{S}(u)
for the window and patch containing
u
u
.
We combine them at each position:
o
⁡
(
u
)
=
ω
G
​
o
G
+
ω
T
​
o
T
​
(
u
)
+
ω
S
​
o
S
​
(
u
)
,
o(u)=\omega_{G}o_{G}+\omega_{T}o_{T}(u)+\omega_{S}o_{S}(u),
(7)
where
ω
G
,
ω
T
,
ω
S
≥
0
\omega_{G},\omega_{T},\omega_{S}\geq 0
sum to one, ensuring
o
⁡
(
u
)
∈
[
0
,
1
]
o(u)\in[0,1]
.
Using this position-specific weight, we average the reconstruction losses over all valid latent positions:
ℒ
NFT
dense
=
𝔼
⁡
[
⟨
o
⁡
(
u
)
​
ℓ
u
+
+
(
1
−
o
⁡
(
u
)
)
​
ℓ
u
−
⟩
𝒰
]
+
ℛ
ref
,
\mathcal{L}_{\mathrm{NFT}}^{\mathrm{dense}}=\mathbb{E}\left[\left\langle o(u)\ell_{u}^{+}+(1-o(u))\ell_{u}^{-}\right\rangle_{\mathcal{U}}\right]+\mathcal{R}_{\mathrm{ref}},
(8)
where
ℛ
ref
\mathcal{R}_{\mathrm{ref}}
retains the original weighted base-model regularizer.
Each region therefore receives its own balance of positive and negative reconstruction, informed by both global and local quality.
Setting
ω
G
=
1
\omega_{G}=1
gives
o
⁡
(
u
)
=
o
G
o(u)=o_{G}
throughout the video and recovers clip-level DiffusionNFT.
Weight construction and regional reconstruction analysis appear in the supplementary material.
Dense-credit reward-weighted DMD.
Distribution matching distillation (DMD) trains few-step generators to match a pretrained teacher
[
45
]
.
Inspired by reward-tilted distribution matching
[
9
]
, we introduce reward weighting into the generator loss and extend it to individual latent regions.
Let
g
g
denote the clipped exponential transformation, with
w
G
=
g
⁡
(
q
G
)
w_{G}=g(q_{G})
. For a temporal window or spatial patch
Ω
\Omega
with reward
q
Ω
q_{\Omega}
, we compute its adjustment as
δ
Ω
∝
g
⁡
(
q
Ω
)
−
b
Ω
,
\delta_{\Omega}\propto g(q_{\Omega})-b_{\Omega},
(9)
where
b
Ω
b_{\Omega}
is the coverage-weighted mean of transformed rewards over windows in the same video or patches in the same window, respectively. Above-average regions receive positive adjustments, while below-average regions receive negative adjustments.
These centered adjustments increase weights for above-average regions and decrease them for below-average regions.
The resulting regional weight is
w
k
,
p
=
w
G
+
δ
k
+
δ
k
,
p
.
w_{k,p}=w_{G}+\delta_{k}+\delta_{k,p}.
(10)
We scale these centered adjustments to keep weights nonnegative and bounded while preserving their coverage-weighted mean as
w
G
w_{G}
.
Let
ℓ
DMD
,
u
\ell_{\mathrm{DMD},u}
denote the per-position DMD generator surrogate.
We optimize
ℒ
ReDMD
dense
=
𝔼
⁡
[
⟨
sg
⁡
(
w
k
⁡
(
u
)
,
p
⁡
(
u
)
)
​
ℓ
DMD
,
u
⟩
𝒰
]
,
\mathcal{L}_{\mathrm{ReDMD}}^{\mathrm{dense}}=\mathbb{E}\left[\left\langle\mathrm{sg}(w_{k(u),p(u)})\ell_{\mathrm{DMD},u}\right\rangle_{\mathcal{U}}\right],
(11)
where
sg
\mathrm{sg}
stops gradients through reward weights.
Local feedback thus redistributes regional gradient contributions while retaining the global weighting scale.
Setting both adjustments to zero recovers uniform clip-level weighting.
Fake-score model updates remain unchanged.
The supplementary material details weight construction and analyzes when this redistribution improves the update direction.
4
Experiments
Table 2
:
Quantitative results on GPT-6 Astra-based video quality evaluations.
DenseReward improves the
Overall
video quality through localized dense-credit.
Colored values indicate score differences relative to the original base generator.
Scores are averaged across three video-generation seeds per prompt.
Methods
Overall
Dynamism
Event
Completion
Object
Integrity
Physical
Plausibility
Temporal
Stability
DPO
Cosmos 3 Nano (original base)
5.391
5.182
4.042
5.901
5.159
6.672
VideoReward (clip-level supervision)
5.427
(+0.036)
5.189
(+0.008)
4.169
(+0.127)
5.912
(+0.011)
5.172
(+0.013)
6.693
(+0.021)
DenseReward (clip-level supervision)
5.404
(+0.013)
5.193
(+0.011)
4.121
(+0.079)
5.870
(-0.031)
5.150
(-0.009)
6.684
(+0.013)
DenseReward (temporal-only dense-credit)
5.432
(+0.041)
5.266
(+0.084)
4.141
(+0.099)
5.881
(-0.020)
5.165
(+0.007)
6.707
(+0.036)
DenseReward (spatiotemporal dense-credit)
5.461
(+0.070)
5.459
(+0.277)
4.305
(+0.263)
5.747
(-0.154)
5.129
(-0.030)
6.667
(-0.005)
DiffusionNFT
Cosmos 3 Nano (original base)
5.391
5.182
4.042
5.901
5.159
6.672
VideoReward (clip-level supervision)
5.437
(+0.046)
5.229
(+0.048)
4.151
(+0.109)
5.903
(+0.002)
5.206
(+0.047)
6.697
(+0.025)
DenseReward (clip-level supervision)
5.445
(+0.054)
5.225
(+0.044)
4.132
(+0.091)
5.926
(+0.024)
5.218
(+0.059)
6.722
(+0.050)
DenseReward (temporal-only dense-credit)
5.470
(+0.079)
5.303
(+0.121)
4.158
(+0.117)
5.917
(+0.016)
5.236
(+0.077)
6.738
(+0.067)
DenseReward (spatiotemporal dense-credit)
5.498
(+0.107)
5.322
(+0.141)
4.186
(+0.145)
5.953
(+0.052)
5.272
(+0.113)
6.758
(+0.086)
Reward-weighted DMD (4-step)
Cosmos 3 Nano + DMD (original base)
5.394
5.800
4.585
5.394
4.901
6.289
VideoReward (clip-level supervision)
5.226
(-0.167)
5.507
(-0.293)
4.402
(-0.183)
5.240
(-0.154)
4.748
(-0.153)
6.234
(-0.055)
DenseReward (clip-level supervision)
5.395
(+0.001)
5.567
(-0.233)
4.482
(-0.103)
5.534
(+0.140)
4.935
(+0.034)
6.456
(+0.167)
DenseReward (temporal-only dense-credit)
5.414
(+0.020)
5.756
(-0.044)
4.552
(-0.033)
5.421
(+0.028)
4.919
(+0.018)
6.422
(+0.133)
DenseReward (spatiotemporal dense-credit)
5.440
(+0.047)
5.720
(-0.080)
4.548
(-0.037)
5.504
(+0.111)
4.955
(+0.055)
6.475
(+0.186)
Table 3
:
Quantitative results on VBench T2V evaluations.
Across DPO, DiffusionNFT, and reward-weighted DMD, spatiotemporal credit (ST dense)
achieves the highest
Total
score, improving over temporal-only credit (T dense),
both clip-level reward baselines, and the original base generator.
Methods
Total
Quality
Score
Semantic
Score
Aesthetic
Quality
Imaging
Quality
Subject
Consistency
Background
Consistency
Motion
Smoothness
Dynamic
Degree
DPO
Cosmos 3 Nano
82.46
83.28
79.16
63.80
68.12
91.47
93.46
97.28
56.94
VideoReward (clip-level)
82.53
83.14
80.05
63.82
67.64
92.16
93.20
97.20
55.56
DenseReward (clip-level)
82.32
83.13
79.09
63.81
67.15
91.30
93.46
97.43
56.94
DenseReward (T dense)
82.69
83.46
79.63
63.65
67.26
91.92
93.62
97.49
59.72
DenseReward (ST dense)
82.87
83.51
80.30
64.05
67.17
92.18
93.49
97.42
59.72
DiffusionNFT
Cosmos 3 Nano
82.46
83.28
79.16
63.80
68.12
91.47
93.46
97.28
56.94
VideoReward (clip-level)
82.64
83.42
79.52
64.00
68.17
91.58
93.33
97.24
58.33
DenseReward (clip-level)
82.64
83.52
79.13
64.00
67.96
91.50
93.54
97.30
59.72
DenseReward (T dense)
82.68
83.60
79.02
63.78
68.35
91.40
93.40
97.21
61.11
DenseReward (ST dense)
82.79
83.55
79.74
63.90
67.82
91.40
93.58
97.14
61.11
Reward-weighted DMD (4-step)
Cosmos 3 Nano + DMD
82.37
83.19
79.08
63.04
63.87
89.91
92.33
97.30
75.00
VideoReward (clip-level)
82.55
83.51
78.71
63.09
65.61
90.92
92.44
97.74
70.83
DenseReward (clip-level)
82.50
83.27
79.39
62.94
64.17
90.73
93.23
97.68
69.44
DenseReward (T dense)
82.71
83.56
79.33
62.87
63.76
90.68
92.68
97.47
76.39
DenseReward (ST dense)
82.89
83.79
79.29
62.97
63.68
90.46
92.90
97.55
79.17
We evaluate multi-granularity reward accuracy and localized feedback across three generator objectives.
4.1
Dense Reward Learning
Setup.
We adapt VideoReward
[
17
]
with 28,175 aligned one-second preference pairs from Cosmos 3
[
1
]
, Veo 3
[
6
]
, and Omni
[
13
]
for visual quality (VQ), motion quality (MQ), and text alignment (TA) video preference reward model training.
Baselines include VideoScore
[
7
]
, LiFT
[
33
]
, VisionReward
[
40
]
, and VideoReward, each using its default inference protocol.
Evaluations comprise 1,056 whole-video, 5,280 one-second, and 1,280 spatial-crop pairs, with prompts and videos held out from reward training.
One multimodal VLM, distinct from the training annotator, provides reference labels across all scales.
Overall is annotated independently of VQ, MQ, and TA.
Results.
Across all three scales, DenseReward improves Overall, VQ, MQ, and TA accuracy over its VideoReward initialization (Tab.
1
), leading every whole-video and most one-second settings.
On crops, VisionReward has higher VQ accuracy, while DenseReward performs substantially better on MQ and TA and leads Overall with and without ties.
VisionReward may emphasize appearance over motion and text alignment, motivating independently annotated Overall as our balanced summary.
Crop evaluations match the regional views used for spatial credit, demonstrating window-to-spatial transfer without crop-preference training.
Better window and crop MQ discrimination supports downstream regional RL feedback.
In Fig.
4
, temporal scores identify player limb fusion, while crop scores identify a phone floating without hand support.
4.2
Dense Reward for Video Post-training
Setup.
We evaluate MQ-based dense credit on Cosmos 3 Nano using DPO, DiffusionNFT, and four-step reward-weighted DMD, comparing original generators, clip-level VideoReward, and clip-level, temporal, and spatiotemporal DenseReward variants.
Within each objective, DenseReward variants share the starting generator, data, reward source, and update budget, isolating credit granularity.
We use GPT-6 Astra, recommended by OpenAI as a strong LLM judge
[
25
]
, to assess five fine-grained video-quality dimensions on 346 shared prompts.
Overall is the mean of five quality dimensions. For each checkpoint, we generate videos with three inference seeds per prompt and average their Astra scores.
We also report VBench T2V
[
10
]
metrics and a complementary human study.
Training and evaluation details and the human-study protocol and results appear in the supplement.
Quantitative Results.
Localized credit improves aggregate quality across all three objectives (Tabs.
2
and
3
).
Temporal dense-credit of DenseReward improves the Astra-based evaluation overall score and the VBench T2V evaluation total score over the original generators, while adding spatial credit on top raises both further across all three objectives.
DPO gains most in dynamism and event completion, with reduced object integrity suggesting a dynamism–integrity trade-off specifically in DPO.
In contrast, in DiffusionNFT, the spatial credit can improve all five judged dimensions over temporal credit and the base generator.
For four-step DMD, spatial credit improves object integrity and physical plausibility over temporal credit and achieves the highest overall score.
Spatial credit also raises VBench semantic score for DPO and DiffusionNFT and dynamic degree for DMD relative to temporal credit.
These gains support localized feedback across preference optimization, on-policy training, and distillation, with metric-specific trade-offs observed in specific algorithms.
Qualitative Results.
Dense credit improves object behavior and interactions in DPO (Fig.
1
), showing that local improvements coexist with its aggregate object integrity trade-off.
With prompts and seeds fixed, DiffusionNFT illustrates how dense credit feedback maintains objects and participants and corrects regional artifacts (Fig.
5
).
Four-step DMD also exhibits fewer motion artifacts with dense credit (Fig.
6
(a)).
During DMD convergence from blurry outputs, DenseReward scores rise with evaluated quality while VideoReward scores decline, supporting better-aligned distillation feedback (Fig.
6
(b)).
The VideoReward mismatch may misguide reward weighting and help explain why its final overall score remains below base DMD (Tab.
2
).
5
Conclusion
We presented DenseReward, a framework for dense video reward learning and localized credit assignment.
Short-window training improves whole-video, window, and crop preference prediction.
Temporal credit improves aggregate quality over base generators, while spatial credit raises it further across DPO, DiffusionNFT, and reward-weighted DMD.
Qualitative results show fewer brief motion errors and local artifacts.
Future work will explore adaptive reward granularity and joint optimization of multiple rewards and video quality aspects to avoid trade-offs in single-objective reinforcement learning.
References
[1]
Niket Agarwal, Arslan Ali, Jon Allen, Martin Antolini, Adeline Aubame, Alisson Azzolini, Junjie Bai, Maciej Bala, Yogesh Balaji, Josh Bapst, et al.
Cosmos 3: Omnimodal world models for physical ai.
arXiv preprint arXiv:2606.02800
, 2026.
[2]
Roger R. Davidson.
On extending the bradley-terry model to accommodate ties in paired comparison experiments.
Journal of the American Statistical Association
, 65(329):317–328, 1970.
[3]
Zihan Ding, Chi Jin, Difan Liu, Haitian Zheng, Krishna Kumar Singh, Qiang Zhang, Yan Kang, Zhe Lin, and Yuchen Liu.
Dollar: Few-step video generation via distillation and latent reward optimization.
In
2025 IEEE/CVF International Conference on Computer Vision (ICCV)
, pages 17961–17971. IEEE, 2025.
[4]
Xiangyu Fan, Zesong Qiu, Zhuguanyu Wu, Fanzhou Wang, Zhiqian Lin, Tianxiang Ren, Dahua Lin, Ruihao Gong, and Lei Yang.
Phased dmd: Few-step distribution matching distillation via score matching within subintervals.
In
Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition
, pages 41667–41676, 2026.
[5]
Yu Gao, Haoyuan Guo, Tuyen Hoang, Weilin Huang, Lu Jiang, Fangyuan Kong, Huixia Li, Jiashi Li, Liang Li, Xiaojie Li, et al.
Seedance 1.0: Exploring the boundaries of video generation models.
arXiv preprint arXiv:2506.09113
, 2025.
[6]
Google DeepMind.
Veo: A text-to-video generation system.
Technical report, Google DeepMind, 2025.
Veo 3 Technical Report.
[7]
Xuan He, Dongfu Jiang, Ge Zhang, Max Ku, Achint Soni, Sherman Siu, Haonan Chen, Abhranil Chandra, Ziyan Jiang, Aaran Arulraj, et al.
Videoscore: Building automatic metrics to simulate fine-grained human feedback for video generation.
In
Proceedings of the 2024 Conference on Empirical Methods in Natural Language Processing
, pages 2105–2123, 2024.
[8]
Xuan He, Dongfu Jiang, Ping Nie, Minghao Liu, Zhengxuan Jiang, Mingyi Su, Wentao Ma, Junru Lin, Chun Ye, Yi Lu, et al.
Videoscore2: Think before you score in generative video evaluation.
arXiv preprint arXiv:2509.22799
, 2025.
[9]
Yushi Huang, Xiangxin Zhou, Ruoyu Wang, Chi Zhang, Jun Zhang, and Tianyu Pang.
Reinforcing few-step generators via reward-tilted distribution matching.
arXiv preprint arXiv:2605.26108
, 2026a.
[10]
Ziqi Huang, Yinan He, Jiashuo Yu, Fan Zhang, Chenyang Si, Yuming Jiang, Yuanhan Zhang, Tianxing Wu, Qingyang Jin, Nattapol Chanpaisit, et al.
Vbench: Comprehensive benchmark suite for video generative models.
In
2024 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)
, pages 21807–21818. IEEE, 2024.
[11]
Zitong Huang, Kaidong Zhang, Yukang Ding, Chao Gao, Rui Ding, Ying Chen, and Wangmeng Zuo.
Mind the generative details: Direct localized detail preference optimization for video diffusion models.
arXiv preprint arXiv:2601.04068
, 2026b.
[12]
Yang Jin, Zhicheng Sun, Ningyuan Li, Kun Xu, Hao Jiang, Nan Zhuang, Quzhe Huang, Yang Song, Yadong Mu, and Zhouchen Lin.
Pyramidal flow matching for efficient video generative modeling.
In
International Conference on Learning Representations
, pages 23378–23402, 2025.
[13]
Koray Kavukcuoglu.
Introducing Gemini Omni.
Google Blog, 2026.
[14]
Jiachen Li, Weixi Feng, Tsu-Jui Fu, Xinyi Wang, Sugato Basu, Wenhu Chen, and William Y Wang.
T2v-turbo: Breaking the quality bottleneck of video consistency model with mixed reward feedback.
Advances in neural information processing systems
, 37:75692–75726, 2024.
[15]
Yaron Lipman, Ricky TQ Chen, Heli Ben-Hamu, Maximilian Nickel, and Matt Le.
Flow matching for generative modeling.
arXiv preprint arXiv:2210.02747
, 2022.
[16]
Jie Liu, Gongye Liu, Jiajun Liang, Yangguang Li, Jiaheng Liu, Xintao Wang, Pengfei Wan, Di Zhang, and Wanli Ouyang.
Flow-grpo: Training flow matching models via online rl.
Advances in neural information processing systems
, 38:40783–40818, 2026a.
[17]
Jie Liu, Gongye Liu, Jiajun Liang, Ziyang Yuan, Xiaokun Liu, Mingwu Zheng, Xiele Wu, Qiulin Wang, Menghan Xia, Xintao Wang, et al.
Improving video generation with human feedback.
Advances in Neural Information Processing Systems
, 38:82155–82192, 2026b.
[18]
Runtao Liu, Haoyu Wu, Ziqiang Zheng, Chen Wei, Yingqing He, Renjie Pi, and Qifeng Chen.
Videodpo: Omni-preference alignment for video diffusion generation.
In
2025 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)
, pages 8009–8019. IEEE, 2025.
[19]
Xingchao Liu, Chengyue Gong, and Qiang Liu.
Flow straight and fast: Learning to generate and transfer data with rectified flow.
arXiv preprint arXiv:2209.03003
, 2022.
[20]
Yunhong Lu, Yanhong Zeng, Haobo Li, Hao Ouyang, Qiuyu Wang, Ka Leong Cheng, Jiapeng Zhu, Hengyuan Cao, Zhipeng Zhang, Xing Zhu, et al.
Reward forcing: Efficient streaming video generation with rewarded distribution matching distillation.
In
Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition
, pages 34385–34397, 2026.
[21]
Yihong Luo, Tianyang Hu, Weijian Luo, and Jing Tang.
Tdm-r1: Reinforcing few-step diffusion models with non-differentiable reward.
arXiv preprint arXiv:2603.07700
, 2026.
[22]
Ziqi Ma, Shreya Sharma, Mohamed El Banani, Katja Schwarz, Chongjie Ye, Chao-Yuan Wu, Li Fei-Fei, Ben Mildenhall, Georgia Gkioxari, Justin Johnson, et al.
Logo: Local-global rewards for consistent long-horizon video generation.
arXiv preprint arXiv:2610.03636
, 2026.
[23]
MiniMax.
MiniMax-H3.
Hugging Face model repository.
[24]
Weili Nie, Julius Berner, Nanye Ma, Chao Liu, Saining Xie, and Arash Vahdat.
Transition matching distillation for fast video generation.
arXiv preprint arXiv:2601.09881
, 2026.
[25]
OpenAI.
Evaluation best practices.
https://developers.openai.com/api/docs/guides/evaluation-best-practices
.
Accessed: November 11, 2026.
[26]
William Peebles and Saining Xie.
Scalable diffusion models with transformers.
In
2023 IEEE/CVF International Conference on Computer Vision (ICCV)
, pages 4172–4182. IEEE, 2023.
[27]
Mihir Prabhudesai, Russell Mendonca, Zheyang Qin, Katerina Fragkiadaki, and Deepak Pathak.
Video diffusion alignment via reward gradients.
arXiv preprint arXiv:2407.08737
, 2024.
[28]
Haibo Tong, Zhaoyang Wang, Zhaorun Chen, Haonian Ji, Shi Qiu, Siwei Han, Kexin Geng, Zhongkai Xue, Yiyang Zhou, Peng Xia, et al.
Mj-video: Fine-grained benchmarking and rewarding video preferences in video generation.
arXiv preprint arXiv:2502.01719
, 2025.
[29]
Team Wan, Ang Wang, Baole Ai, Bin Wen, Chaojie Mao, Chen-Wei Xie, Di Chen, Feiwu Yu, Haiming Zhao, Jianxiao Yang, et al.
Wan: Open and advanced large-scale video generative models.
arXiv preprint arXiv:2503.20314
, 2025.
[30]
Jiyuan Wang, Huan Ouyang, Jiuzhou Lin, Chunyu Lin, Dewen Fan, Boheng Zhang, Haonan Fan, Fei Zuo, Jia Sun, Huaiqing Wang, et al.
Cac: Advancing video reward models via hierarchical spatiotemporal concentrating.
arXiv preprint arXiv:2605.11723
, 2026a.
[31]
Peng Wang, Shuai Bai, Sinan Tan, Shijie Wang, Zhihao Fan, Jinze Bai, Keqin Chen, Xuejing Liu, Jialin Wang, Wenbin Ge, et al.
Qwen2-vl: Enhancing vision-language model’s perception of the world at any resolution.
arXiv preprint arXiv:2409.12191
, 2024a.
[32]
Shuting Wang, Haihong Tang, Zhicheng Dou, and Chenyan Xiong.
Harness local rewards for global benefits: Effective text-to-video generation alignment with patch-level reward models.
arXiv preprint arXiv:2502.06812
, 2025a.
[33]
Yibin Wang, Zhiyu Tan, Junyan Wang, Xiaomeng Yang, Cheng Jin, and Hao Li.
Lift: Leveraging human feedback for text-to-video model alignment.
arXiv preprint arXiv:2412.04814
, 2024b.
[34]
Yibin Wang, Yuhang Zang, Hao Li, Cheng Jin, and Jiaqi Wang.
Unified reward model for multimodal understanding and generation.
arXiv preprint arXiv:2503.05236
, 2025b.
[35]
Yifan Wang, Gordon Guocheng Qian, Yanyu Li, Anil Kag, and Yun Fu.
Token-level video reinforcement learning.
arXiv preprint arXiv:2610.01973
, 2026b.
[36]
Yibin Wang, Zehan Wang, Junshu Tang, Zhimin Li, Yujie Zhou, Jiazi Bu, Pengyang Ling, Feng Han, Zhixiong Zhang, Long Xing, et al.
Worldreward: Reward modeling for camera-conditioned world models.
arXiv preprint arXiv:2609.03952
, 2026c.
[37]
Bing Wu, Chang Zou, Changlin Li, Duojun Huang, Fang Yang, Hao Tan, Jack Peng, Jianbing Wu, Jiangfeng Xiong, Jie Jiang, et al.
Hunyuanvideo 1.5 technical report.
arXiv preprint arXiv:2511.18870
, 2025.
[38]
Zhuguanyu Wu, Ruihao Gong, Yang Yong, Yushi Huang, Xiangyu Fan, Lei Yang, Dahua Lin, and Xianglong Liu.
Sgmd: Score gradient matching distillation for few-step video diffusion distillation.
arXiv preprint arXiv:2605.30116
, 2026a.
[39]
Ziyi Wu, Anil Kag, Ivan Skorokhodov, Willi Menapace, Ashkan Mirzaei, Igor Gilitschenski, Sergey Tulyakov, and Aliaksandr Siarohin.
Densedpo: Fine-grained temporal preference optimization for video diffusion models.
Advances in Neural Information Processing Systems
, 38:171632–171668, 2026b.
[40]
Jiazheng Xu, Yu Huang, Jiale Cheng, Yuanming Yang, Jiajun Xu, Yuan Wang, Wenbo Duan, Shen Yang, Qunlin Jin, Shurun Li, et al.
Visionreward: Fine-grained multi-dimensional human preference learning for image and video generation.
In
Proceedings of the AAAI Conference on Artificial Intelligence
, pages 11269–11277, 2026.
[41]
Zeyue Xue, Jie Wu, Yu Gao, Fangyuan Kong, Lingting Zhu, Mengzhao Chen, Zhiheng Liu, Wei Liu, Qiushan Guo, Weilin Huang, et al.
Dancegrpo: Unleashing grpo on visual generation.
arXiv preprint arXiv:2505.07818
, 2025.
[42]
Zeyue Xue, Siming Fu, Jie Huang, Shuai Lu, Haoran Li, Yijun Liu, Yuming Li, Xiaoxuan He, Mengzhao Chen, Haoyang Huang, et al.
A systematic post-train framework for video generation.
arXiv preprint arXiv:2604.25427
, 2026.
[43]
Tianyi Yan, Wencheng Han, Xueyang Zhang, Kun Zhan, Cheng-Zhong Xu, Jianbing Shen, et al.
Rlgf: Reinforcement learning with geometric feedback for autonomous driving video generation.
Advances in Neural Information Processing Systems
, 38:128659–128684, 2026.
[44]
Zhuoyi Yang, Jiayan Teng, Wendi Zheng, Ming Ding, Shiyu Huang, Jiazheng Xu, Yuanming Yang, Wenyi Hong, Xiaohan Zhang, Guanyu Feng, et al.
Cogvideox: Text-to-video diffusion models with an expert transformer.
In
International Conference on Learning Representations
, pages 83048–83077, 2025.
[45]
Tianwei Yin, Michaël Gharbi, Taesung Park, Richard Zhang, Eli Shechtman, Fredo Durand, and William T Freeman.
Improved distribution matching distillation for fast image synthesis.
Advances in neural information processing systems
, 37:47455–47487, 2024a.
[46]
Tianwei Yin, Michaël Gharbi, Richard Zhang, Eli Shechtman, Fredo Durand, William T Freeman, and Taesung Park.
One-step diffusion with distribution matching distillation.
In
2024 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)
, pages 6613–6623. IEEE, 2024b.
[47]
Hangjie Yuan, Shiwei Zhang, Xiang Wang, Yujie Wei, Tao Feng, Yining Pan, Yingya Zhang, Ziwei Liu, Samuel Albanie, and Dong Ni.
Instructvideo: Instructing video diffusion models with human feedback.
In
2024 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)
, pages 6463–6474. IEEE, 2024.
[48]
Kaiwen Zheng, Huayu Chen, Haotian Ye, Haoxiang Wang, Qinsheng Zhang, Kai Jiang, Hang Su, Stefano Ermon, Jun Zhu, and Ming-Yu Liu.
Diffusionnft: Online diffusion reinforcement with forward process.
In
International Conference on Learning Representations
, pages 134129–134150, 2026.
[49]
Zangwei Zheng, Xiangyu Peng, Yuxuan Lou, Chenhui Shen, Tom Young, Xinying Guo, Binluo Wang, Hang Xu, Hongxin Liu, Mingyan Jiang, et al.
Open-sora 2.0: Training a commercial-level video generation model in $200k.
arXiv preprint arXiv:2503.09642
, 2025.
[50]
Tinghui Zhu, Sheng Zhang, James Y Huang, Selena Song, Xiaofei Wen, Yuankai Li, Hoifung Poon, and Muhao Chen.
Video models can reason with verifiable rewards.
arXiv preprint arXiv:2605.15458
, 2026.
Supplementary Material
Appendix A
Additional Evaluation
We compare spatiotemporal variants with their base and temporal-only counterparts in a blinded human study. We also describe the reward preference, Astra, and VBench evaluation protocols.
A.1
Human Preference Study
We randomly sampled 90 same-prompt video pairs from a general-scope prompt set, divided evenly among six comparisons of spatiotemporal variants with their base and temporal-only counterparts (Tab.
1
). All 32 participants judged every pair with method identities hidden and with randomized comparison order and left/right placement. For each pair, participants chose one video for visual quality, motion quality, text alignment, and overall quality, with no tie option. All participants provided informed consent. No formal ethics review was conducted because the study consisted solely of pairwise preference judgments on non-sensitive generated videos.
Comparison
VQ
MQ
TA
Overall
DPO
Spatiotemporal vs. base
63.1%
67.7%
65.8%
66.3%
Spatiotemporal vs. temporal-only
60.0%
66.9%
66.5%
65.0%
DiffusionNFT
Spatiotemporal vs. base
57.7%
58.5%
56.5%
56.9%
Spatiotemporal vs. temporal-only
51.7%
56.0%
57.3%
55.8%
Reward-weighted DMD
Spatiotemporal vs. base
58.5%
58.5%
57.9%
59.4%
Spatiotemporal vs. temporal-only
54.8%
55.0%
56.0%
56.0%
All (mean)
57.6%
60.5%
60.0%
59.9%
Table 1
:
Human pairwise preferences for generated videos.
Percentages show how often participants chose the spatiotemporal variant for visual quality (VQ), motion quality (MQ), text alignment (TA), and Overall. Base denotes Cosmos 3 Nano for DPO and DiffusionNFT and base DMD for reward-weighted DMD. The final row averages the six comparisons.
In all six blinded comparisons, the spatiotemporal variant receives more votes for Overall quality than its base or temporal-only counterpart.
A.2
Reward Preference Evaluation
Evaluation pairs.
We evaluate 1,056 whole-video pairs, 5,280 one-second pairs, and 1,280 spatial-crop pairs. Their prompts and source videos are held out from DenseReward adaptation. Crop pairs come from one-second, 24-frame segments. A separate multimodal judge, distinct from the training annotator, provides VQ, MQ, TA, and independently annotated Overall preferences at all three scales. The crop evaluation measures pairwise preference accuracy on matching grid cells from two videos. Figs.
2
and
4
in the main paper illustrate regional scores on example videos.
Video inputs.
We compare reward models on the same evaluation pairs at each scale using their respective inference protocols (Tab.
2
). For spatial-crop pairs, we extract the same cell of the
2
×
2
2\times 2
grid from both one-second segments before each model samples and preprocesses its input frames.
Model
Video input
Random
No video input.
VideoScore
[
7
]
16 uniformly sampled frames with the model’s standard image preprocessing.
LiFT
[
33
]
Eight uniformly sampled frames with the image preprocessing released for LiFT-Critic-40b-lora on VILA1.5-40B.
VisionReward
[
40
]
Frame nearest each integer second, yielding six frames per five-second video and two per one-second input.
VideoReward
[
17
]
Approximately 2 fps with the published image preprocessing.
DenseReward
Whole videos at 2 fps for pretrained VideoReward. Eight uniformly sampled frames per window or crop for the adapted model. Both use VideoReward’s image preprocessing.
Table 2
:
Video inputs for reward preference evaluations.
Each learned model samples frames from the supplied whole video, window, or crop.
Pairwise scores.
The random baseline averages 100 trials, reusing the same random score difference for VQ, MQ, TA, and Overall within each pair. VideoScore averages its five outputs after rounding each to three decimals, and VisionReward combines its answers to 29 questions into a weighted score. Each uses its resulting score for all four metrics. LiFT maps fidelity, motion, and semantic consistency to VQ, MQ, and TA, respectively, encoding Bad, Normal, and Good as
1
1
,
2
2
, and
3
3
. VideoReward uses its normalized VQ, MQ, and TA heads, and DenseReward uses the calibrated scores in Sec.
B.3
. LiFT, VideoReward, and DenseReward predict Overall by averaging their three scores.
Preference accuracy.
We follow VideoAlign’s pairwise accuracy protocol
[
17
]
. For “w/ ties,” we select the threshold on the absolute score difference that maximizes three-class accuracy on the evaluated pairs for each method, scale, and metric. “W/o ties” reports binary preference accuracy on pairs with a decisive reference label. We exclude undecidable reference judgments from both metrics.
A.3
Generator Quality Evaluation
Astra evaluation.
All checkpoints are evaluated on the same set of 346 text prompts, which is not publicly released due to data-use restrictions. The prompts are disjoint from reward-model adaptation and generator post-training. We sample frames at 2 fps and resize them so the shorter side is at least 480 pixels. Given the original prompt and temporally ordered frames, GPT-6 Astra assigns each of five quality dimensions an integer score from 1 to 10. Overall is the mean of these five scores. We average each metric over three generation seeds per prompt, then across prompts. We use Astra judgments only for evaluation.
Astra scoring rubric.
The rubric separates action quality from visual consistency. Dynamism measures sustained, naturally paced action with preparation and follow-through and penalizes still or slowed motion. Event completion checks requested actions, contacts, repetitions, and outcomes. Object integrity tracks the shapes, colors, and identities of objects, tools, and limbs. Physical plausibility covers gravity, inertia, collisions, friction, cloth, fluids, and material conservation. Temporal stability captures flicker, texture drift, warped backgrounds, ghosting, abrupt cuts, freezes, and reverse motion. Scores of 1–2 indicate clear failure, 5–6 broadly correct behavior with evident flaws, and 9–10 quality approaching real footage.
VBench T2V evaluation.
For VBench T2V
[
10
]
, each variant generates five videos per prompt for 944 augmented prompts using independent seeds. We evaluate all 16 benchmark dimensions and follow its score aggregation. Quality and Semantic combine seven and nine normalized dimensions, respectively, and Total is
(
4
​
Quality
+
Semantic
)
/
5
(4\,\mathrm{Quality}+\mathrm{Semantic})/5
.
Appendix B
Reward Model Details
B.1
Preference Data and Annotation
The training pairs draw on videos generated by Cosmos 3
[
1
]
, Veo 3
[
6
]
, and Omni
[
13
]
. For each prompt, we compare two videos at matching one-second intervals, sampling eight frames per window. Preferences cover visual quality (VQ), motion quality (MQ), and text alignment (TA), with ties allowed in each dimension. The window-trained model is later applied to spatial crops without crop-preference training.
Annotation procedure.
To reduce positional bias, a proprietary multimodal language model judges each dimension from the generation prompt and displayed frames in a randomly selected A/B order and its reverse. We retain a label only when the judgments agree after reversing the order. Disagreements and unreadable responses are excluded for the affected dimension. The resulting training set contains 28,175 window pairs.
B.2
Training Objective and Optimization
We initialize DenseReward from VideoReward
[
17
]
, built on Qwen2-VL-2B-Instruct
[
31
]
. Each quality head uses the standard Davidson tie-aware Bradley–Terry (BTT) likelihood
[
2
]
. For score difference
Δ
=
r
ϕ
d
​
(
a
,
c
)
−
r
ϕ
d
​
(
b
,
c
)
\Delta=r_{\phi}^{d}(a,c)-r_{\phi}^{d}(b,c)
and tie parameter
θ
\theta
, its outcome probabilities are
(
p
A
,
p
B
,
p
tie
)
\displaystyle(p_{A},p_{B},p_{\mathrm{tie}})
=
(
e
Δ
/
2
,
e
−
Δ
/
2
,
θ
)
e
Δ
/
2
+
e
−
Δ
/
2
+
θ
.
\displaystyle=\frac{(e^{\Delta/2},e^{-\Delta/2},\theta)}{e^{\Delta/2}+e^{-\Delta/2}+\theta}.
(12)
We average the Davidson negative log-likelihood over valid labels within each dimension, then average the three dimension losses. We update the language-model LoRA adapters, visual merger, reward heads, and embeddings of three special reward tokens. The main visual encoder stays frozen, and we freeze the adapted model for generator post-training.
Setting
Value
Training duration
One epoch
Hardware
Eight NVIDIA H100 GPUs
Optimizer
Fused AdamW
Learning rate
3
×
10
−
7
3\times 10^{-7}
Effective batch size
32
Schedule
Constant after 5% warmup
Precision
BF16
Gradient clipping
1.0
Weight decay
0
LoRA rank / alpha
64 / 128
LoRA dropout
0.05
Tie parameter
θ
=
5
\theta=5
LoRA targets
q_proj, k_proj, v_proj, o_proj, gate_proj, up_proj, down_proj
Table 3:
Reward-model training settings.
The visual encoder remains frozen during adaptation.
B.3
Multi-Granularity Reward Inference
Inference at three scales.
Pretrained VideoReward scores full videos at 2 fps. The adapted model scores eight uniformly sampled frames per one-second window and uses the same timestamps to score four crops on a
2
×
2
2\times 2
grid. Each crop spans half the frame height and width. All inputs use VideoReward’s image preprocessing.
Score calibration and global reward.
We calibrate each reward head using a fixed mean and standard deviation. For a raw prediction
q
~
d
\widetilde{q}^{d}
, we use
q
d
=
(
q
~
d
−
μ
d
)
/
σ
d
q^{d}=(\widetilde{q}^{d}-\mu_{d})/\sigma_{d}
, where
d
∈
{
VQ
,
MQ
,
TA
}
d\in\{\mathrm{VQ},\mathrm{MQ},\mathrm{TA}\}
. We estimate these statistics from raw reward-head outputs on videos generated from 1,000 randomly sampled general-scope prompts. Tab.
4
lists separate statistics for pretrained whole-video scores and adapted window and crop scores. We keep them fixed during generator training. Denote the calibrated scores by
q
whole
d
q_{\mathrm{whole}}^{d}
,
q
k
d
q_{k}^{d}
, and
q
k
,
p
d
q_{k,p}^{d}
. The global reward combines the whole-video score with the mean window score:
q
G
d
=
q
whole
d
+
1
K
​
∑
k
q
k
d
.
q_{G}^{d}=q_{\mathrm{whole}}^{d}+\frac{1}{K}\sum_{k}q_{k}^{d}.
(13)
Our generated videos contain
K
=
5
K=5
windows. DenseReward’s whole-video preference evaluation uses
q
G
d
q_{G}^{d}
, while one-second and spatial-crop evaluations use the calibrated scores
q
k
d
q_{k}^{d}
and
q
k
,
p
d
q_{k,p}^{d}
directly. At each scale, predicted Overall is the mean of the calibrated VQ, MQ, and TA scores. Generator training uses the MQ head, whose superscript we omit below.
Whole video
Short-window / Crop
VQ
MQ
TA
VQ
MQ
TA
Mean
μ
\mu
3.6757
1.1646
2.8105
2.8846
−
1.4910
-1.4910
3.9144
Std.
σ
\sigma
2.2476
1.3811
2.5121
2.4173
1.0318
2.9380
Table 4:
Calibration statistics for reward-model scores.
Appendix C
Generator Post-Training Details
C.1
Training Setup
Frozen MQ scores provide regional preference signs for DPO, reconstruction weights for DiffusionNFT, and generator-loss weights for four-step reward-weighted DMD. Within each objective, the DenseReward variants share the starting generator, candidate pairs or prompt stream, reward source, and update budget. All three integrations preserve the generator architecture.
DPO candidate pairs.
DPO starts from a shared pool of 4,000 candidates. For each of 500 prompts, the base-model teacher generates eight 121-frame videos at 24 fps with 35-step UniPC sampling and classifier-free guidance scale 6. All DenseReward variants use the same global MQ score
q
G
q_{G}
from Eq. (
13
) to select pairs. The VideoReward baseline applies the same selection rule to the shared pool using its own video-level MQ score. For each prompt, we rank all
(
8
2
)
=
28
\binom{8}{2}=28
pairs by score gap and retain up to 10 with a gap of at least 0.10. A video can appear in multiple pairs. We pair windows by time interval and crops by grid position within each window. We score the two views independently and use their MQ score difference to determine the regional preference.
DiffusionNFT prompt groups.
DiffusionNFT uses 500 randomly sampled general-scope text prompts, sampling 16 videos per prompt during training and evaluating their rewards as a group.
DMD captioned data.
Reward-weighted DMD samples captioned examples online from general-scope video datasets with a fixed data seed. All DMD variants use the same caption stream and teacher–student configuration as the base-DMD control.
Setting
DPO
DiffusionNFT
Reward-weighted DMD
Trainable generator
Cosmos 3 Nano
Cosmos 3 Nano
Four-step DMD student
Training input
Offline preferred pairs
Online prompt groups
Base-DMD distillation data
Global batch
32
64
64
Base learning rate
10
−
4
10^{-4}
10
−
4
10^{-4}
Student
2
×
10
−
5
2\times 10^{-5}
, critic
4
×
10
−
6
4\times 10^{-6}
Optimizer
AdamW
AdamW
Separate FusedAdam optimizers
LoRA rank / alpha
16 / 32
16 / 32
16 / 32 (student and critic)
Training budget
2,000 updates
2,000 updates
2,000 iterations
Video format
480p, 121 frames at 24 fps
Table 5
:
Generator post-training settings.
All methods update LoRA adapters, with separate student and fake-score critic adapters for reward-weighted DMD. A 2,000-iteration run on 32 NVIDIA A100 GPUs takes approximately four days in our setup.
DPO and DiffusionNFT optimization.
DPO and DiffusionNFT use AdamW with
β
=
(
0.9
,
0.95
)
\beta=(0.9,0.95)
, weight decay 0, and
ϵ
=
10
−
6
\epsilon=10^{-6}
. Their LoRA scaling factor is
α
/
r
=
2
\alpha/r=2
, with adapters on the query, key, value, and output projections of the generative MoE attention blocks. DiffusionNFT uses 20-step guided rollouts and refreshes its samples during training. Both methods use the original generator sampler at evaluation.
DMD optimization.
The Cosmos 3 Nano teacher remains frozen, while the student and fake-score critic start from its weights and train rank-16, alpha-32 LoRA adapters on the four MoE attention projections above. Separate FusedAdam optimizers use
β
=
(
0
,
0.999
)
\beta=(0,0.999)
and zero weight decay. Without warmup, we update the student every fifth iteration and the critic otherwise, yielding approximately 400 student and 1,600 critic updates over 2,000 iterations. The student uses SDE time points
(
1
,
0.9375
,
0.8333
,
0.625
)
(1,0.9375,0.8333,0.625)
and trains on one- to four-step prefixes from pure noise, backpropagating only through the final step. At evaluation, we use the full four-step student with guidance scale one.
C.2
Temporal and Spatial Sampling
Each 121-frame video is divided into five approximately one-second windows. The first contains 25 frames, including the initial frame, and the remaining four contain 24 frames each. We uniformly sample eight frames from each window and reuse those timestamps for spatial scoring.
DPO, DiffusionNFT, and DMD use four disjoint crops per window on a
2
×
2
2\times 2
grid. Each crop spans half the frame height and width. This gives five window scores and 20 crop scores per video with spatial credit.
C.3
Latent Region Mapping
We use the video autoencoder’s temporal and spatial downsampling structure to match decoded windows and crops to their corresponding regions on the latent grid, excluding padded positions. Let
𝒰
\mathcal{U}
contain all valid latent positions,
𝒰
k
\mathcal{U}_{k}
those in window
k
k
, and
𝒰
k
,
p
\mathcal{U}_{k,p}
those in spatial patch
p
p
of that window. Their coverage weights are
π
k
,
p
=
|
𝒰
k
,
p
|
/
|
𝒰
|
\pi_{k,p}=|\mathcal{U}_{k,p}|/|\mathcal{U}|
and
π
k
=
∑
p
π
k
,
p
\pi_{k}=\sum_{p}\pi_{k,p}
. We also use within-window coverage
π
p
|
k
=
π
k
,
p
/
π
k
\pi_{p\mid k}=\pi_{k,p}/\pi_{k}
and regional mean
⟨
f
⟩
Ω
=
|
Ω
|
−
1
​
∑
u
∈
Ω
f
⁡
(
u
)
\langle f\rangle_{\Omega}=|\Omega|^{-1}\sum_{u\in\Omega}f(u)
.
At position
u
u
, the global, temporal, and spatial feedback is
q
G
q_{G}
,
q
k
⁡
(
u
)
q_{k(u)}
, and
q
k
⁡
(
u
)
,
p
⁡
(
u
)
q_{k(u),p(u)}
, where
k
⁡
(
u
)
k(u)
and
p
⁡
(
u
)
p(u)
identify its window and patch. Crops are used for reward inference, while regional losses are computed from full-video generator forward passes. Localized supervision therefore retains full-video context during optimization.
Reward-derived signs and weights remain fixed during generator updates. Each temporal-only variant keeps the temporal coefficient of its spatiotemporal counterpart and sets the spatial coefficient to zero. This comparison tests the effect of adding the spatial branch under each objective’s aggregation rule, including joint normalization of the branch weights in DPO and DiffusionNFT.
C.4
Dense-Credit DPO
Regional preferences.
For a pair
(
A
,
B
)
(A,B)
and region
Ω
\Omega
, define
Δ
​
q
Ω
=
q
Ω
A
−
q
Ω
B
\Delta q_{\Omega}=q_{\Omega}^{A}-q_{\Omega}^{B}
and
s
Ω
=
sign
⁡
(
Δ
​
q
Ω
)
s_{\Omega}=\operatorname{sign}(\Delta q_{\Omega})
. The regional reward
q
Ω
q_{\Omega}
is
q
G
q_{G}
,
q
k
q_{k}
, or
q
k
,
p
q_{k,p}
for the whole video, a temporal window, or a spatial patch, respectively. Positive and negative signs favor A and B, while a tie produces no preference gradient. For video
i
∈
{
A
,
B
}
i\in\{A,B\}
, let
e
θ
i
​
(
u
)
e_{\theta}^{i}(u)
and
e
ref
i
​
(
u
)
e_{\mathrm{ref}}^{i}(u)
be the per-position flow-matching errors of the trainable policy and frozen reference. Regional improvement and its preference loss are
D
θ
Ω
​
(
i
)
\displaystyle D_{\theta}^{\Omega}(i)
=
⟨
e
ref
i
−
e
θ
i
⟩
Ω
,
\displaystyle=\langle e_{\mathrm{ref}}^{i}-e_{\theta}^{i}\rangle_{\Omega},
(14)
L
Ω
\displaystyle L_{\Omega}
=
ℓ
DPO
​
(
s
Ω
​
[
D
θ
Ω
​
(
A
)
−
D
θ
Ω
​
(
B
)
]
)
,
\displaystyle=\ell_{\mathrm{DPO}}\bigl(s_{\Omega}[D_{\theta}^{\Omega}(A)-D_{\theta}^{\Omega}(B)]\bigr),
where
ℓ
DPO
​
(
m
)
=
log
⁡
(
1
+
exp
⁡
(
−
β
​
m
)
)
\ell_{\mathrm{DPO}}(m)=\log(1+\exp(-\beta m))
and
β
>
0
\beta>0
is the standard preference scale. Larger
D
θ
Ω
​
(
i
)
D_{\theta}^{\Omega}(i)
indicates greater improvement over the reference, so the loss encourages greater improvement for the regionally preferred video.
Regional aggregation.
Let
ℛ
\mathcal{R}
contain the whole-video region, temporal windows, and spatial patches. Temporal and spatial contributions account for latent coverage. Spatial patches additionally use the clipped reward gap
γ
k
,
p
=
clip
⁡
(
|
Δ
​
q
k
,
p
|
,
0
,
1
)
\gamma_{k,p}=\operatorname{clip}(|\Delta q_{k,p}|,0,1)
, reducing the influence of nearly tied patch preferences. With nonnegative branch coefficients
λ
T
\lambda_{T}
and
λ
S
\lambda_{S}
, define
C
=
∑
k
,
p
π
k
,
p
​
γ
k
,
p
C=\sum_{k,p}\pi_{k,p}\gamma_{k,p}
. The normalized weights are
ℒ
DPO
dense
\displaystyle\mathcal{L}_{\mathrm{DPO}}^{\mathrm{dense}}
=
∑
Ω
∈
ℛ
ω
Ω
​
L
Ω
,
\displaystyle=\sum_{\Omega\in\mathcal{R}}\omega_{\Omega}L_{\Omega},
(15)
ω
𝒰
\displaystyle\omega_{\mathcal{U}}
=
1
Z
,
ω
𝒰
k
=
λ
T
​
π
k
Z
,
\displaystyle=\frac{1}{Z},\qquad\omega_{\mathcal{U}_{k}}=\frac{\lambda_{T}\pi_{k}}{Z},
ω
𝒰
k
,
p
\displaystyle\omega_{\mathcal{U}_{k,p}}
=
λ
S
​
π
k
,
p
​
γ
k
,
p
Z
,
\displaystyle=\frac{\lambda_{S}\pi_{k,p}\gamma_{k,p}}{Z},
Z
\displaystyle Z
=
1
+
λ
T
+
λ
S
​
C
.
\displaystyle=1+\lambda_{T}+\lambda_{S}C.
These weights sum to one and retain global supervision. Setting both local coefficients to zero recovers clip-level DPO. We use
β
=
500
\beta=500
,
λ
T
=
1
\lambda_{T}=1
, and
λ
S
=
0.5
\lambda_{S}=0.5
for spatiotemporal DPO.
C.5
Dense-Credit DiffusionNFT
From rewards to optimality weights.
DiffusionNFT normalizes video-level rewards and rewards for each temporal window and spatial patch separately within same-prompt groups. For a group of
N
=
16
N=16
videos with scores
{
q
i
}
i
=
1
N
\{q_{i}\}_{i=1}^{N}
, let
μ
\mu
and
σ
\sigma
be the mean and sample standard deviation. With clipping bound
κ
=
5
\kappa=5
, the normalized score
A
i
A_{i}
and optimality weight
o
i
o_{i}
are
σ
\displaystyle\sigma
=
∑
i
=
1
N
(
q
i
−
μ
)
2
N
−
1
,
\displaystyle=\sqrt{\frac{\sum_{i=1}^{N}(q_{i}-\mu)^{2}}{N-1}},
(16)
A
i
\displaystyle A_{i}
=
q
i
−
μ
σ
+
10
−
4
,
o
i
=
clip
⁡
(
A
i
,
−
κ
,
κ
)
+
κ
2
​
κ
.
\displaystyle=\frac{q_{i}-\mu}{\sigma+10^{-4}},\qquad o_{i}=\frac{\operatorname{clip}(A_{i},-\kappa,\kappa)+\kappa}{2\kappa}.
Higher relative rewards produce larger optimality weights. If all group scores are equal, every video has
A
i
=
0
A_{i}=0
and
o
i
=
0.5
o_{i}=0.5
. For each video, this procedure yields a video-wide weight
o
G
o_{G}
and local weights
o
T
​
(
u
)
o_{T}(u)
and
o
S
​
(
u
)
o_{S}(u)
assigned to the window and patch containing
u
u
.
Combining global and local feedback.
We combine the three weights at each latent position as
o
⁡
(
u
)
\displaystyle o(u)
=
ω
G
​
o
G
+
ω
T
​
o
T
​
(
u
)
+
ω
S
​
o
S
​
(
u
)
,
\displaystyle=\omega_{G}o_{G}+\omega_{T}o_{T}(u)+\omega_{S}o_{S}(u),
(17)
(
ω
G
,
ω
T
,
ω
S
)
\displaystyle(\omega_{G},\omega_{T},\omega_{S})
=
(
1
,
λ
T
,
λ
S
)
1
+
λ
T
+
λ
S
.
\displaystyle=\frac{(1,\lambda_{T},\lambda_{S})}{1+\lambda_{T}+\lambda_{S}}.
Nonnegative branch coefficients ensure that the weights sum to one and
o
⁡
(
u
)
∈
[
0
,
1
]
o(u)\in[0,1]
. Let
ℓ
u
+
\ell_{u}^{+}
and
ℓ
u
−
\ell_{u}^{-}
denote the squared reconstruction errors of DiffusionNFT’s positive and negative velocity predictors against the forward-process target. The objective is
ℒ
NFT
dense
\displaystyle\mathcal{L}_{\mathrm{NFT}}^{\mathrm{dense}}
=
𝔼
⁡
[
⟨
o
⁡
(
u
)
​
ℓ
u
+
+
(
1
−
o
⁡
(
u
)
)
​
ℓ
u
−
⟩
𝒰
]
\displaystyle=\mathbb{E}\left[\left\langle o(u)\ell_{u}^{+}+(1-o(u))\ell_{u}^{-}\right\rangle_{\mathcal{U}}\right]
(18)
+
ℛ
ref
,
\displaystyle+\mathcal{R}_{\mathrm{ref}},
where
ℛ
ref
\mathcal{R}_{\mathrm{ref}}
retains the original weighted base-model regularizer. The expectation covers generated videos, forward-process noise, and time. The weight
o
⁡
(
u
)
o(u)
sets each region’s balance of positive and negative reconstruction using both global and local quality. Setting
ω
G
=
1
\omega_{G}=1
recovers clip-level DiffusionNFT. We use
λ
T
=
2
\lambda_{T}=2
and
λ
S
=
1.25
\lambda_{S}=1.25
for spatiotemporal DiffusionNFT, with the original predictors and regularizer.
C.6
Dense-Credit Reward-Weighted DMD
Global weighting and local adjustments.
We use the same clipped exponential transformation for global and local MQ rewards:
g
⁡
(
q
)
=
min
⁡
{
exp
⁡
(
q
/
τ
)
,
w
max
}
,
w
G
=
g
⁡
(
q
G
)
,
g(q)=\min\{\exp(q/\tau),w_{\max}\},\qquad w_{G}=g(q_{G}),
(19)
where
τ
>
0
\tau>0
controls the transformation and
w
max
w_{\max}
bounds the multiplier. We center transformed window rewards around
b
T
=
∑
k
π
k
​
g
​
(
q
k
)
b_{T}=\sum_{k}\pi_{k}g(q_{k})
and crop rewards around
b
S
,
k
=
∑
p
π
p
|
k
​
g
​
(
q
k
,
p
)
b_{S,k}=\sum_{p}\pi_{p\mid k}g(q_{k,p})
. These coverage-weighted means are the temporal and spatial baselines
b
Ω
b_{\Omega}
, respectively. The adjustments and regional weights are
δ
k
\displaystyle\delta_{k}
=
ρ
T
​
α
T
​
[
g
⁡
(
q
k
)
−
b
T
]
,
\displaystyle=\rho_{T}\alpha_{T}\bigl[g(q_{k})-b_{T}\bigr],
(20)
δ
k
,
p
\displaystyle\delta_{k,p}
=
ρ
S
​
α
S
​
[
g
⁡
(
q
k
,
p
)
−
b
S
,
k
]
,
\displaystyle=\rho_{S}\alpha_{S}\bigl[g(q_{k,p})-b_{S,k}\bigr],
w
k
,
p
\displaystyle w_{k,p}
=
w
G
+
δ
k
+
δ
k
,
p
.
\displaystyle=w_{G}+\delta_{k}+\delta_{k,p}.
Here
α
T
,
α
S
≥
0
\alpha_{T},\alpha_{S}\geq 0
control local contributions, and
ρ
T
,
ρ
S
∈
[
0
,
1
]
\rho_{T},\rho_{S}\in[0,1]
enforce the weight bounds. We first choose the largest common
ρ
T
\rho_{T}
that keeps all temporal weights
w
G
+
δ
k
w_{G}+\delta_{k}
in
[
0
,
w
max
]
[0,w_{\max}]
. Holding those weights fixed, we choose the largest common
ρ
S
\rho_{S}
that keeps all final patch weights in the same range. If the bounds force
ρ
S
=
0
\rho_{S}=0
, each crop retains its window weight
w
G
+
δ
k
w_{G}+\delta_{k}
. This common rescaling retains the centered form and preserves
∑
k
,
p
π
k
,
p
​
w
k
,
p
=
w
G
\sum_{k,p}\pi_{k,p}w_{k,p}=w_{G}
. We use
α
T
=
α
S
=
0.75
\alpha_{T}=\alpha_{S}=0.75
,
τ
=
1
\tau=1
, and
w
max
=
10
w_{\max}=10
for spatiotemporal DMD.
Generator objective.
Let
ℓ
DMD
,
u
\ell_{\mathrm{DMD},u}
denote the per-position generator surrogate from the masked base-DMD loss, and let
w
u
=
w
k
⁡
(
u
)
,
p
⁡
(
u
)
w_{u}=w_{k(u),p(u)}
. We optimize
ℒ
ReDMD
dense
=
𝔼
⁡
[
⟨
sg
⁡
(
w
u
)
​
ℓ
DMD
,
u
⟩
𝒰
]
,
\mathcal{L}_{\mathrm{ReDMD}}^{\mathrm{dense}}=\mathbb{E}\left[\left\langle\mathrm{sg}(w_{u})\ell_{\mathrm{DMD},u}\right\rangle_{\mathcal{U}}\right],
(21)
where
sg
\mathrm{sg}
stops gradients through reward weights. The expectation covers the samples and noise used by the base-DMD generator update. Local feedback changes the detached regional multiplier while retaining the underlying loss and fake-score model updates. Setting both local adjustments to zero recovers uniform clip-level weighting.
Appendix D
Derivations
A clip-level MQ score provides uniform feedback across the latent grid. Temporal credit allows feedback to vary across windows, and spatiotemporal credit further distinguishes regions within each window. We first show when these two steps improve regional credit estimates, then analyze how DPO, DiffusionNFT, and reward-weighted DMD use the finer feedback. Regional averages use latent coverage, and reward-derived signs and weights remain fixed during generator updates.
D.1
Information Advantage of Dense Rewards
For a uniformly sampled valid latent position
U
U
, let
A
U
A_{U}
denote an ideal regional learning signal with a finite second moment. The clip-level observations are
I
G
=
(
U
,
q
G
)
I_{G}=(U,q_{G})
. Temporal feedback adds the corresponding window score, giving
I
T
=
(
I
G
,
q
k
⁡
(
U
)
)
I_{T}=(I_{G},q_{k(U)})
. Spatiotemporal feedback adds the crop score, giving
I
D
=
(
I
T
,
q
k
⁡
(
U
)
,
p
⁡
(
U
)
)
I_{D}=(I_{T},q_{k(U),p(U)})
. For
X
∈
{
G
,
T
,
D
}
X\in\{G,T,D\}
, let
A
^
X
=
𝔼
⁡
[
A
U
∣
I
X
]
\hat{A}_{X}=\mathbb{E}[A_{U}\mid I_{X}]
denote the optimal squared-error estimate.
Write
A
U
−
A
^
G
=
(
A
U
−
A
^
D
)
+
(
A
^
D
−
A
^
G
)
A_{U}-\hat{A}_{G}=(A_{U}-\hat{A}_{D})+(\hat{A}_{D}-\hat{A}_{G})
. The two terms are orthogonal in expectation because
𝔼
⁡
[
A
U
−
A
^
D
∣
I
D
]
=
0
\mathbb{E}[A_{U}-\hat{A}_{D}\mid I_{D}]=0
and both estimates are functions of
I
D
I_{D}
. Expanding the squared norm gives
𝔼
​
‖
A
U
−
A
^
G
‖
2
2
−
𝔼
​
‖
A
U
−
A
^
D
‖
2
2
\displaystyle\mathbb{E}\|A_{U}-\hat{A}_{G}\|_{2}^{2}-\mathbb{E}\|A_{U}-\hat{A}_{D}\|_{2}^{2}
(22)
=
𝔼
​
‖
A
^
D
−
A
^
G
‖
2
2
≥
0
.
\displaystyle=\mathbb{E}\|\hat{A}_{D}-\hat{A}_{G}\|_{2}^{2}\geq 0.
Applying the same decomposition to
I
G
I_{G}
and
I
T
I_{T}
, and then to
I
T
I_{T}
and
I
D
I_{D}
, gives the ordering of optimal errors
ℰ
X
=
𝔼
​
‖
A
U
−
A
^
X
‖
2
2
\mathcal{E}_{X}=\mathbb{E}\|A_{U}-\hat{A}_{X}\|_{2}^{2}
:
ℰ
D
≤
ℰ
T
≤
ℰ
G
.
\mathcal{E}_{D}\leq\mathcal{E}_{T}\leq\mathcal{E}_{G}.
Finer rewards can improve regional credit estimates.
A clip score gives every region the same quality feedback. Window scores let the credit estimate respond to changes over time, and crop scores let it respond to differences within a window. Each refinement strictly reduces expected squared error when the added scores change the optimal regional estimate with positive probability.
D.2
DPO: Local Preference Alignment
A video preferred under
q
G
q_{G}
can score lower in a matched window or crop. Dense-credit DPO uses the local MQ difference to set that region’s preference sign.
We compare clip-level and coverage-weighted local branches at initialization, treating regional coordinates as independently adjustable. The clipped patch gap and shared generator parameters enter the full DPO update but are outside this comparison. Consider disjoint regions with coverage weights
π
j
>
0
\pi_{j}>0
summing to one. For a pair
(
A
,
B
)
(A,B)
, let
Δ
​
q
j
=
q
j
A
−
q
j
B
\Delta q_{j}=q_{j}^{A}-q_{j}^{B}
,
s
j
=
sign
⁡
(
Δ
​
q
j
)
s_{j}=\operatorname{sign}(\Delta q_{j})
, and
s
G
∈
{
−
1
,
0
,
+
1
}
s_{G}\in\{-1,0,+1\}
be the global preference sign. Define
d
j
=
D
θ
𝒰
j
​
(
A
)
−
D
θ
𝒰
j
​
(
B
)
d_{j}=D_{\theta}^{\mathcal{U}_{j}}(A)-D_{\theta}^{\mathcal{U}_{j}}(B)
as the regional difference in policy improvement over the reference. The clip-level and coverage-weighted local losses are
L
clip
\displaystyle L_{\mathrm{clip}}
=
ℓ
DPO
​
(
s
G
​
∑
j
π
j
​
d
j
)
,
\displaystyle=\ell_{\mathrm{DPO}}\left(s_{G}\sum_{j}\pi_{j}d_{j}\right),
(23)
L
local
\displaystyle L_{\mathrm{local}}
=
∑
j
π
j
​
ℓ
DPO
​
(
s
j
​
d
j
)
.
\displaystyle=\sum_{j}\pi_{j}\ell_{\mathrm{DPO}}(s_{j}d_{j}).
At
d
j
=
0
d_{j}=0
,
ℓ
DPO
′
(
0
)
=
−
β
/
2
\ell_{\mathrm{DPO}}^{\prime}(0)=-\beta/2
, so the negative gradients share a positive factor
β
/
2
\beta/2
. Removing it gives
h
j
,
clip
=
π
j
​
s
G
h_{j,\mathrm{clip}}=\pi_{j}s_{G}
and
h
j
,
local
=
π
j
​
s
j
h_{j,\mathrm{local}}=\pi_{j}s_{j}
. Measure alignment with local quality by
𝒜
⁡
(
𝐝
)
=
∑
j
π
j
​
Δ
​
q
j
​
d
j
\mathcal{A}(\mathbf{d})=\sum_{j}\pi_{j}\Delta q_{j}d_{j}
. The difference in initial alignment is
∑
j
π
j
​
Δ
​
q
j
​
(
h
j
,
local
−
h
j
,
clip
)
\displaystyle\sum_{j}\pi_{j}\Delta q_{j}(h_{j,\mathrm{local}}-h_{j,\mathrm{clip}})
(24)
=
∑
j
π
j
2
​
|
Δ
​
q
j
|
​
(
1
−
s
G
​
s
j
)
≥
0
.
\displaystyle=\sum_{j}\pi_{j}^{2}|\Delta q_{j}|(1-s_{G}s_{j})\geq 0.
Since
Δ
​
q
j
=
|
Δ
​
q
j
|
​
s
j
\Delta q_{j}=|\Delta q_{j}|s_{j}
, tied regions contribute zero. The same comparison applies within a temporal window, using its preference sign as the shared sign and normalizing crop coverage within the window.
DPO can better align updates with regional preferences.
Temporal credit gives DPO a preference sign for each window. Spatial credit lets a crop favor a different video from its parent window. Therefore, with independently adjustable regions and positive weight on the local branch, DPO improves initial alignment with predicted regional quality when a nonzero local sign differs from the shared clip or window sign.
D.3
DiffusionNFT: Local Optimality Weights
A video-level optimality weight gives every latent position the same balance of positive and negative reconstruction. The dense field in Eq. (
17
) adjusts that balance with window and crop scores while retaining the reference regularizer.
We analyze reconstruction at one latent position while setting aside the coupling from shared parameters and regularization. DiffusionNFT’s reconstruction loss is affine in
o
⁡
(
u
)
o(u)
, so Eq. (
17
) is equivalent to combining global, temporal, and spatial reconstruction branches with the same weights. For a fixed training sample and position
u
u
, write the two velocity predictors as
v
±
​
(
u
)
=
v
old
​
(
u
)
±
d
u
v^{\pm}(u)=v_{\mathrm{old}}(u)\pm d_{u}
, where
v
old
v_{\mathrm{old}}
is the rollout policy and
d
u
d_{u}
includes the original predictor scaling. Let
v
∗
​
(
u
)
v^{\ast}(u)
be the forward-process velocity target and
t
u
=
v
∗
​
(
u
)
−
v
old
​
(
u
)
t_{u}=v^{\ast}(u)-v_{\mathrm{old}}(u)
. For an optimality weight
o
∈
[
0
,
1
]
o\in[0,1]
, the local loss is
f
u
​
(
d
,
o
)
=
o
​
‖
d
−
t
u
‖
2
2
+
(
1
−
o
)
​
‖
d
+
t
u
‖
2
2
.
f_{u}(d,o)=o\|d-t_{u}\|_{2}^{2}+(1-o)\|d+t_{u}\|_{2}^{2}.
(25)
For fixed
o
o
,
f
u
​
(
d
,
o
)
=
‖
d
−
(
2
​
o
−
1
)
​
t
u
‖
2
2
+
4
​
o
​
(
1
−
o
)
​
‖
t
u
‖
2
2
f_{u}(d,o)=\|d-(2o-1)t_{u}\|_{2}^{2}+4o(1-o)\|t_{u}\|_{2}^{2}
, so its unrestricted minimizer is
d
u
∗
​
(
o
)
=
(
2
​
o
−
1
)
​
t
u
d_{u}^{\ast}(o)=(2o-1)t_{u}
. Let
o
u
∗
∈
[
0
,
1
]
o_{u}^{\ast}\in[0,1]
be a target regional optimality weight. Using a different weight
o
o
gives the excess loss
f
u
​
(
d
u
∗
​
(
o
)
,
o
u
∗
)
−
f
u
​
(
d
u
∗
​
(
o
u
∗
)
,
o
u
∗
)
\displaystyle f_{u}(d_{u}^{\ast}(o),o_{u}^{\ast})-f_{u}(d_{u}^{\ast}(o_{u}^{\ast}),o_{u}^{\ast})
(26)
=
4
​
‖
t
u
‖
2
2
​
(
o
−
o
u
∗
)
2
.
\displaystyle=4\|t_{u}\|_{2}^{2}(o-o_{u}^{\ast})^{2}.
DiffusionNFT can reduce excess reconstruction loss.
Temporal weights give each window its own balance of positive and negative reconstruction. Spatial weights adapt that balance to the crop score within each window. Therefore, with independently adjustable outputs, DiffusionNFT reduces expected excess reconstruction loss exactly when finer weights have lower expected
‖
t
u
‖
2
2
\|t_{u}\|_{2}^{2}
-weighted squared error to the targets
o
u
∗
o_{u}^{\ast}
than the coarser weights (Eq. (
26
)).
D.4
DMD: Local Gradient Reweighting
Centered window and crop adjustments shift DMD generator-loss weight toward relatively higher-scoring regions while preserving its video-wide mean. RTDMD instead adds an explicit reward-maximization gradient
[
9
]
.
Condition on one generated video and its current training sample, and let
u
u
be uniformly sampled from valid latent positions. The centered adjustments in Eq. (
20
) satisfy
∑
k
π
k
​
δ
k
=
0
\sum_{k}\pi_{k}\delta_{k}=0
and
∑
p
π
p
|
k
​
δ
k
,
p
=
0
\sum_{p}\pi_{p\mid k}\delta_{k,p}=0
. Consequently, they preserve the mean multiplier:
𝔼
u
​
[
w
u
]
=
w
G
.
\mathbb{E}_{u}[w_{u}]=w_{G}.
(27)
Let
g
u
=
∇
θ
ℓ
DMD
,
u
g_{u}=\nabla_{\theta}\ell_{\mathrm{DMD},u}
be the regional generator-gradient contribution. With stopped reward weights and fixed score targets, the clip-level and dense gradients are
G
clip
=
w
G
​
𝔼
u
​
[
g
u
]
G_{\mathrm{clip}}=w_{G}\mathbb{E}_{u}[g_{u}]
and
G
dense
=
𝔼
u
​
[
w
u
​
g
u
]
G_{\mathrm{dense}}=\mathbb{E}_{u}[w_{u}g_{u}]
. Their difference is
G
dense
−
G
clip
\displaystyle G_{\mathrm{dense}}-G_{\mathrm{clip}}
=
𝔼
u
​
[
(
w
u
−
w
G
)
​
g
u
]
\displaystyle=\mathbb{E}_{u}[(w_{u}-w_{G})g_{u}]
(28)
=
Cov
u
⁡
(
w
u
,
g
u
)
.
\displaystyle=\operatorname{Cov}_{u}(w_{u},g_{u}).
For the same video and score targets, let
G
T
G_{T}
be the gradient with temporal weights
w
G
+
δ
k
⁡
(
u
)
w_{G}+\delta_{k(u)}
. Centering across windows and within windows gives the two successive changes:
G
T
−
G
clip
\displaystyle G_{T}-G_{\mathrm{clip}}
=
Cov
u
⁡
(
δ
k
⁡
(
u
)
,
g
u
)
,
\displaystyle=\operatorname{Cov}_{u}(\delta_{k(u)},g_{u}),
G
dense
−
G
T
\displaystyle G_{\mathrm{dense}}-G_{T}
=
∑
k
π
k
​
Cov
u
|
k
⁡
(
δ
k
,
p
⁡
(
u
)
,
g
u
)
,
\displaystyle=\sum_{k}\pi_{k}\operatorname{Cov}_{u\mid k}(\delta_{k,p(u)},g_{u}),
where
Cov
u
|
k
\operatorname{Cov}_{u\mid k}
is taken over positions in window
k
k
. The corresponding batch gradient difference averages these terms across videos.
Reward-weighted DMD redistributes regional gradients.
Temporal weights redistribute gradient contributions across windows while preserving the mean weight per video. Spatial weights further redistribute contributions within each window while preserving its mean weight. Therefore, with centered local weights, reward-weighted DMD can strengthen the generator’s descent component for a downstream loss when the corresponding batch-averaged covariance projects positively onto that loss gradient.
D.5
Summary
Localized credit lets generator updates respond to quality differences across windows and crops while retaining clip-level supervision. Across DPO, DiffusionNFT, and reward-weighted DMD, generators trained with spatiotemporal credit score higher on Astra Overall and VBench Total than their clip-level and temporal-only DenseReward counterparts (Tabs.
2
and
3
in the main paper). In the blinded study, the spatiotemporal variant also receives more Overall preference votes than the temporal-only variant for each objective (Tab.
1
).
Experimental support, please
view the build logs
for errors. Generated by
L
A
T
E
xml
.
Instructions for reporting errors
We are continuing to improve HTML versions of papers, and your feedback helps enhance accessibility and mobile
      support. To report errors in the HTML that will help us improve conversion and rendering, choose any of the
      methods listed below:
Click the "Report Issue"
(
)
button, located in the page header.
Tip:
You can select the relevant text first, to include it in your report.
Our team has already identified
the following issues
. We appreciate your time reviewing and reporting rendering errors we
      may not have found yet. Your efforts will help us improve the HTML versions for all readers, because disability
      should not be a barrier to accessing research. Thank you for your continued support in championing open access for
      all.
Have a free development cycle? Help support accessibility at arXiv! Our collaborators at LaTeXML maintain a
list of packages that need conversion
, and welcome
developer contributions
.
We gratefully acknowledge support from our
major funders
,
member institutions
,
,
        and all contributors.
About
·
Help
·
Contact
·
Subscribe
·
Copyright
·
Privacy
·
Accessibility
·
Operational Status
(opens in new tab)
