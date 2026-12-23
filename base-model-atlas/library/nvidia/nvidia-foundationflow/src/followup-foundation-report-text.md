# 官方原文静态文字

来源：https://arxiv.org/html/2612.02196v1

FoundationFlow: Simple, Direct, and Zero-Shot Scene Flow Estimation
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
Scene flow estimation.
Rigid-motion priors.
Generalizable models of dynamic scenes.
3D point tracking.
Foundation backbones.
3
Method
Problem setting.
Overview.
3.1
Shared foundation features
Context pyramid.
Matching pyramid.
3.2
Direct recurrent regression
Notation.
Recurrent update.
Depth consistency.
3.3
Rigid-motion prior
Rigid residuals as evidence.
3.4
Supervision
3.5
Camera-motion fusion at inference
4
Training and Evaluation Data
4.1
The FoundationFlow Synthetic Dataset (FFSD)
FFSD-Robotics.
FFSD-Human.
4.2
Evaluation benchmarks
ADT-Flow.
Dynamic Replica.
Panoptic Studio.
DROID-Flow.
5
Experiments
5.1
Setup
Implementation.
Baselines.
Metrics.
5.2
Zero-shot accuracy across benchmarks
One checkpoint for all.
Gains on non-rigid motion.
Real people and robots.
Qualitative comparison.
5.3
Ablations
Data.
Direct regression and non-rigid motion.
Rigid prior.
Camera-motion fusion.
5.4
Runtime
Limitations.
6
Conclusion
References
A
Architecture details
A.1
Feature pyramids
Feature levels.
Context pyramid.
Matching pyramid.
A.2
Correlation kernel
The lookup.
The RAFT kernel.
Foundational correlation kernel.
Speed.
A.3
Camera-motion fusion
Method.
Step 1. Camera motion.
Step 2. Camera estimates.
Step 3. Soft switch.
Empirical study on KITTI.
Limitations.
B
FFSD details
FFSD-Robotics.
FFSD-Human.
Ground truth.
C
Evaluation benchmarks
C.1
Metrics
Outlier rates (KITTI and Spring).
Endpoint errors (other benchmarks).
C.2
KITTI 2015
What it tests.
Pairs.
Input.
Metrics.
Camera matrix.
Effect of the camera matrix.
C.3
Spring
What it tests.
Pairs.
Input.
Metrics.
C.4
ADT-Flow
What it tests.
Pairs.
Filtering wrong human labels.
Corrections to the raw data.
Input and ground truth.
Accuracy.
Metrics.
C.5
Dynamic Replica
What it tests.
Pairs.
Ground truth.
Input and metrics.
C.6
Panoptic Studio
What it tests.
Pairs.
Ground truth.
Input and metrics.
C.7
DROID-Flow
Episodes and pairs.
Ground truth.
Depth.
Valid pixels and pairs.
Accuracy.
Metrics.
D
Baseline evaluation details
One evaluation script for every method.
Shared input depth.
Input variants.
Runtime.
D.1
MS-RAFT-3D
D.2
RAFT-3D
D.3
CamLiRAFT
D.4
WAFT + depth
D.5
SEA-RAFT + depth
D.6
UFM + depth
D.7
ZeroMSF
ZeroMSF with its own depth.
D.8
Any4D
D.9
FoundationFlow
E
Failure cases
Fast motion.
Reflections.
Predicted depth on KITTI.
License: CC BY 4.0
arXiv:2612.02196v1 [cs.CV] 01 Dec 2026
FoundationFlow: Simple, Direct, and Zero-Shot Scene Flow Estimation
Tianwei Shen
Aleksandr Efitorov
Zixi Liu
Daniel Zou
Soha Pouya
Affiliation:
Stan Birchfield
Bowen Wen
Hesam Rabeti
Affiliation:
NVIDIA
Abstract
Scene flow for embodied systems has to be precise, metric, and generalizable. Currently, no method
achieves all three. We present FoundationFlow, a scene-flow model that, trained only on simulated data, performs
strongly on out-of-distribution (OOD) benchmarks it was never trained on. To achieve this, we build
the recurrent coarse-to-fine refinement over correlation volumes on top of frozen vision foundation models.
To close the data gap in the missing regimes, we create the
FoundationFlow Synthetic Dataset (FFSD), which covers robot manipulation and moving people. Together, this model and data
let FoundationFlow predict each pixel’s image motion and depth change directly, instead of the per-pixel
rigid-body motion that previous methods estimate. The result is simpler and faster, with no loss
in accuracy or generalization. To thoroughly evaluate the generalization of our model,
we introduce a benchmark suite that covers domains including egocentric video, autonomous driving, robotics and human motion.
Across the existing and additional benchmarks, FoundationFlow achieves leading performance, outperforming previous baselines while
running
1.7
×
1.7\times
faster than MS-RAFT-3D. We will release the code, the model, and the dataset.
Figure 1
:
FoundationFlow works across domains.
Top left:
a real
DROID
[
22
]
scene at the start, 1 s, and 4 s later, with the robot arm’s 3D
motion concatenated from the predicted scene flow.
Top right:
each method’s error (scene-flow
outliers on KITTI and Spring, EPE3D elsewhere) relative to
FoundationFlow
, whose error is
the ring at radius one.
Bottom:
zero-shot prediction on unseen datasets (only the 2D optical flow shown). Project page:
nvidia-isaac.github.io/FoundationFlow
.
1
Introduction
Scene flow
is the dense 3D motion of every visible surface point between two observations of
a dynamic scene
[
58
]
, the 3D counterpart of optical flow. Autonomous vehicles
use it to separate independently moving traffic from their own
motion
[
36
,
1
]
, robots use it to predict how objects move under
manipulation
[
5
,
11
,
70
]
, and dynamic scene
reconstruction uses it to tie geometry together over time
[
26
]
. In many of these
settings depth is already available from a depth sensor or a stereo pair, so the problem reduces to
estimating a per-pixel 3D motion field. Some geometric components like depth have generalizable
solutions. Stereo foundation models
[
61
,
18
]
are trained
once on large and diverse data and transfer zero-shot to new domains.
Scene flow has no single model that takes two RGB frames with
accurate depth and returns precise scene flow in every domain. Image-based
scene-flow methods
[
54
,
50
]
reach high accuracy on
KITTI
[
36
]
and Spring
[
35
]
by fine-tuning on each benchmark’s
training data, so every result is a separate checkpoint specialized to one domain. Recent large
feed-forward models of dynamic
scenes
[
28
,
43
,
73
,
21
]
take the opposite route
and predict geometry and motion zero-shot from casual video. Their motion inherits the errors of
the predicted geometry and lacks the dense, pixel-level matching that precise motion needs.
Neither route yet gives scene flow what stereo now has—one model that is both precise and general.
Building such a model requires two ingredients: a large and diverse dataset, and a suitable representation to capture
the motion of any scene.
On data, dense ground-truth scene flow is available only for
synthetic object clutter
[
34
]
, animation
[
4
,
35
]
,
and driving scenarios
[
36
,
6
]
, while many applications need accurate
scene flow for moving people and robots.
With diverse data, the remaining question is how to represent the motion.
State-of-the-art methods
[
54
,
50
]
build rigidity into the output as a dense field of per-pixel rigid motions. This is a strong prior
for rigid scenes, but one that does not fit deformable and articulated motion. We argue that the
representation should be as general as possible, and that rigidity belongs in
the input, as evidence rather than a constraint.
We propose FoundationFlow, which regresses optical flow and depth change directly and gives the decoder
the camera motion implied by its own estimate. Trained on diverse data, it learns when to follow this
camera motion and when the scene departs from it. To provide that data, we introduce the
FoundationFlow Synthetic Dataset (FFSD), a dense scene-flow dataset for robot manipulation and moving
people. Trained only on synthetic data, FoundationFlow is the best zero-shot method, with performance
approaching models fine-tuned on these benchmarks, and runs
1.7
×
1.7\times
faster than the previous best
method
[
50
]
.
Our contributions are:
•
Zero-shot accuracy from one model.
FoundationFlow does not use benchmark datasets for finetuning
or checkpoint selection, yet it achieves leading zero-shot performance and shows sim-to-real generalization
on a variety of real-world domains.
•
Direct scene-flow regression.
FoundationFlow regresses optical flow and inverse-depth
change directly instead of a dense field of rigid motions. Trained on the same data, it beats
the previous best method on non-rigid motion.
•
Data and benchmarks.
We create FFSD, dense
scene-flow supervision for robot manipulation and moving people,
17
×
17\times
larger than all public sources combined.
We also build four OOD benchmarks from real data: ADT-Flow from real egocentric
video
[
41
]
, DROID-Flow from real robot manipulation
[
22
]
, the scene-flow version
of Dynamic Replica
[
20
]
and Panoptic Studio
[
19
,
24
]
.
2
Related Work
Figure 2
:
FoundationFlow overview.
Frozen DINOv3 features feed a context pyramid (state
𝐡
\mathbf{h}
, context
𝐜
\mathbf{c}
) and a matching pyramid. A ConvGRU
iteratively updates the scene flow
𝐟
k
\mathbf{f}^{k}
from the correlation
C
C
and the depth residual
r
k
r^{k}
, encoded by
ϕ
C
\phi_{C}
and
ϕ
M
\phi_{M}
, through the head
ψ
\psi
. An ego-motion prior from a rigid fit to
𝐟
k
\mathbf{f}^{k}
(residual
𝐞
\mathbf{e}
, weight
w
w
) enters via
ϕ
R
\phi_{R}
.
Camera-motion fusion refines
Δ
​
ρ
\Delta\rho
at inference.
Scene flow estimation.
Early methods estimate scene flow from stereo by combining disparity and optical flow
networks
[
16
,
49
]
. RAFT-3D
[
54
]
lifts the
recurrent all-pairs design of RAFT
[
53
]
to RGB-D input and represents motion as a
dense field of SE(3) transforms, softly grouped by learned embeddings and updated by a
differentiable Gauss–Newton layer with bi-Laplacian smoothing. MS-RAFT-3D
[
50
]
makes this coarse-to-fine and is the best method on KITTI
[
36
]
and
Spring
[
35
]
. CamLiRAFT
[
30
]
fuses image and point-cloud
branches. These methods have strong performance but the result is a checkpoint
fine-tuned for its benchmark. FoundationFlow keeps their recurrent refinement, replaces the dense SE(3)
solve with direct regression, and is evaluated zero-shot on these benchmarks.
Another line of work estimates scene flow on sparse LiDAR point
clouds
[
31
,
62
,
25
,
57
,
74
]
. Instead, we
focus on image-space scene flow and exclude them for comparison.
Rigid-motion priors.
Most scenes are largely rigid, and scene-flow methods utilize this by construction. They segment
the scene into rigid instances
[
33
,
66
]
, cluster flow into SE(3)
motions
[
52
]
, expand optical flow under local rigidity
[
65
]
,
or, in RAFT-3D and MS-RAFT-3D, solve for a dense SE(3) field. LiDAR methods do the same with
rigid-body grouping
[
14
]
. In each case rigidity is a constraint on the output.
The constraint suits driving, where a static background and a few vehicles explain nearly every
point. However, it suits robot manipulation and human motion poorly: hands, articulated and deformable
objects, and people are not rigid. We address this in FoundationFlow by treating rigidity as a useful heuristic
rather than a constraint.
Generalizable models of dynamic scenes.
There are other lines of work that address the generalization issue in dynamic scene estimation.
Monocular scene-flow methods estimate scene flow and geometry from two frames of a single camera
(ZeroMSF
[
28
]
, Flow4R
[
43
]
), and dynamic 4D reconstruction methods
such as Any4D
[
21
]
predict per-pixel 3D positions over
time
[
73
,
32
]
. These models generalize by training large
transformers on many data sources to regress the geometry of the whole scene, where motion is one
of the outputs. However, this motion inherits the errors of the predicted geometry and lacks dense
matching, which limits its precision. FoundationFlow instead treats motion as the primary output and
estimates it by dense matching on frozen foundation features and given depth, which keeps it
precise while generalizing across domains.
3D point tracking.
As a closely related problem, 3D point trackers
[
37
,
64
,
72
,
17
]
estimate long-horizon 3D point trajectories, compared to scene flow’s per-pixel estimation from adjacent pairwise frames.
The two problems are complementary. This work focuses on dense, per-pixel evaluation on
two-frame scene-flow benchmarks, and not the long-horizon point tracking benchmarks.
Foundation backbones.
In monocular depth, stereo, and matching, mixed-domain training on foundation backbones has
produced single models that transfer zero-shot
[
67
,
29
,
61
,
8
,
75
]
. A common pattern
among them is pairing frozen foundation features
[
40
,
51
]
with a side channel
that recovers fine detail
[
8
,
61
]
, which achieves high accuracy while keeping the generality of the
backbone. FoundationFlow follows the same principle.
3
Method
Problem setting.
Given two RGB frames
I
1
,
I
2
I_{1},I_{2}
with depth maps
D
1
,
D
2
D_{1},D_{2}
, and the same intrinsics
K
=
(
f
x
,
f
y
,
c
x
,
c
y
)
K=(f_{x},f_{y},c_{x},c_{y})
, we estimate
3D scene flow
, a per-pixel vector field of the motion from frame 1 to frame 2.
𝐟
⁡
(
𝐱
)
=
(
Δ
​
u
,
Δ
​
v
,
Δ
​
ρ
)
,
ρ
=
1
/
D
,
\mathbf{f}(\mathbf{x})=\big(\Delta u,\ \Delta v,\ \Delta\rho\big),\qquad\rho=1/D,
(1)
i.e
.
the optical flow and the change of inverse depth
[
54
]
. Metric 3D flow follows
by back-projecting
𝐱
\mathbf{x}
at depth
D
1
D_{1}
and
𝐱
+
(
Δ
​
u
,
Δ
​
v
)
\mathbf{x}+(\Delta u,\Delta v)
at depth
1
/
(
ρ
1
+
Δ
​
ρ
)
1/(\rho_{1}+\Delta\rho)
. Depth may come from stereo, a sensor, or a monocular estimator.
Overview.
FoundationFlow has four stages (
Fig.
2
). A frozen DINOv3 encoder
[
51
]
feeds a context and a matching pyramid (
Sec.
3.1
). A coarse-to-fine recurrent decoder
regresses the scene flow directly (
Sec.
3.2
), with the
rigid prior
, one rigid motion
fitted to the current estimate, as extra input to extrapolate the camera motion where matching fails (
Sec.
3.3
). At inference, a
training-free camera-motion fusion refines the inverse-depth change (
Sec.
3.5
).
3.1
Shared foundation features
A frozen DINOv3 encoder extracts features of both frames, and two light decoders turn its
intermediate layers into a context and a matching pyramid with levels at strides
16
,
8
,
4
,
2
16,8,4,2
(
Fig.
2
).
Context pyramid.
A DPT-style decoder
[
44
]
builds the context pyramid from the frame-1 features of
DINOv3 layers
23
,
17
,
11
,
4
23,17,11,4
[
67
]
(0-indexed), upsampled bilinearly from
stride 16. Shallow layers keep local detail and feed the fine levels, while deep layers carry global
context and feed the coarse ones (layer 4 at stride 2, layer 23 at stride 16). Each level is split
into the initial recurrent state
𝐡
0
\mathbf{h}^{0}
(256 channels) and the context input
𝐜
\mathbf{c}
(768 channels,
Sec.
3.2
).
Matching pyramid.
Correlation needs features that match across frames. We follow the common
practice
[
61
,
18
,
9
]
of combining foundation
features with a shallow CNN that keeps the sub-patch detail DINOv3 lacks. Following
[
9
]
,
the DINOv3 stream reads only layers 17 and 11, and its share of channels shrinks as the resolution
grows while the CNN share grows (
Fig.
2
).
Figure 3
:
Direct recurrent decoder.
(a) Coarse-to-fine schedule, with upsampling
(
↑
2
\uparrow 2
) between levels. (b) One update of the dashed box in (a). See
Sec.
3.2
for notation
3.2
Direct recurrent regression
Notation.
Let
ρ
1
=
1
/
D
1
\rho_{1}=1/D_{1}
and
ρ
2
=
1
/
D
2
\rho_{2}=1/D_{2}
be the inverse-depth maps of the two frames. At recurrent
iteration
k
k
the decoder holds a scene-flow estimate
𝐟
k
=
(
𝐟
u
​
v
k
,
Δ
​
ρ
k
)
\mathbf{f}^{k}=(\mathbf{f}^{k}_{uv},\Delta\rho^{k})
at every pixel
𝐱
\mathbf{x}
of frame 1. Its optical-flow part
𝐟
u
​
v
k
=
(
Δ
​
u
,
Δ
​
v
)
\mathbf{f}^{k}_{uv}=(\Delta u,\Delta v)
matches
𝐱
\mathbf{x}
to the point
𝐱
+
𝐟
u
​
v
k
\mathbf{x}+\mathbf{f}^{k}_{uv}
of frame 2, and
Δ
​
ρ
k
\Delta\rho^{k}
is
its inverse-depth change.
Recurrent update.
As shown in
Fig.
3
, the decoder runs coarse to fine over the four levels at strides
16
,
8
,
4
,
2
16,8,4,2
, with
4
,
5
,
5
,
6
4,5,5,6
recurrent
iterations, in the style of recurrent flow estimators
[
53
,
50
]
. Its
state is the scene flow itself, and each iteration regresses an additive update.
𝐡
k
+
1
\displaystyle\mathbf{h}^{k+1}
=
GRU
⁡
(
𝐡
k
,
𝐜
,
ϕ
C
​
(
C
⁡
(
𝐱
+
𝐟
u
​
v
k
)
)
,
ϕ
M
​
(
𝐦
k
)
)
,
\displaystyle=\mathrm{GRU}\big(\mathbf{h}^{k},\mathbf{c},\phi_{C}(C(\mathbf{x}+\mathbf{f}^{k}_{uv})),\phi_{M}(\mathbf{m}^{k})\big),
𝐟
k
+
1
\displaystyle\mathbf{f}^{k+1}
=
𝐟
k
+
ψ
⁡
(
𝐡
k
+
1
)
.
\displaystyle=\mathbf{f}^{k}+\psi(\mathbf{h}^{k+1}).
(2)
Here
𝐡
k
\mathbf{h}^{k}
is the hidden state of a convolutional GRU
[
53
]
, initialized with
𝐡
0
\mathbf{h}^{0}
from the context pyramid, and
𝐜
\mathbf{c}
is the context input.
C
⁡
(
𝐱
+
𝐟
u
​
v
k
)
C(\mathbf{x}+\mathbf{f}^{k}_{uv})
correlates the frame-1 matching feature at
𝐱
\mathbf{x}
with the
frame-2 matching features in a window of radius 4 around the current match, at the two levels of a
correlation pyramid.
𝐦
k
\mathbf{m}^{k}
is the motion input defined below.
ϕ
C
\phi_{C}
and
ϕ
M
\phi_{M}
are
small convolutional encoders, and the head
ψ
\psi
outputs the update of all three components of
𝐟
\mathbf{f}
. A second head predicts the weights for convex upsampling
[
53
]
, which
carries the state to the next finer level. There the pixel displacement is multiplied by two, while
the inverse-depth change does not depend on resolution and is kept.
Depth consistency.
The motion input
𝐦
k
\mathbf{m}^{k}
contains the current estimate
𝐟
k
\mathbf{f}^{k}
and a
depth-consistency residual
:
r
k
​
(
𝐱
)
=
ρ
2
​
(
𝐱
+
𝐟
u
​
v
k
)
−
(
ρ
1
​
(
𝐱
)
+
Δ
​
ρ
k
​
(
𝐱
)
)
.
r^{k}(\mathbf{x})=\rho_{2}\big(\mathbf{x}+\mathbf{f}^{k}_{uv}\big)-\big(\rho_{1}(\mathbf{x})+\Delta\rho^{k}(\mathbf{x})\big).
(3)
The first term is the observed inverse depth of frame 2 at the match, sampled bilinearly, and the
second term is the current predicted inverse depth for the same point. Their difference tells the decoder how far its inverse-depth change from the observed depth. We set
r
k
=
0
r^{k}=0
for off-image matches or invalid depth.
Nothing in the update forces nearby pixels to share a rigid motion, so articulated and deforming
surfaces (people, hands, cloth) can be equally represented as rigid objects.
3.3
Rigid-motion prior
Direct regression has no inductive bias where pixels lack reliable matches,
e.g
.
occluded,
textureless, or out-of-frame regions. RAFT-3D
[
54
]
addresses this with a dense field
of per-pixel SE(3) motions. We observe that the dominant rigid motion is usually the camera’s,
whether it moves or not. We therefore fit it at every iteration and give it to the network as input, not as a constraint, so the network can depart from it on moving or deformable
surfaces.
Rigid residuals as evidence.
At every iteration we fit one rigid motion
(
R
,
𝐭
)
(R,\mathbf{t})
per image to the current estimate. Each
pixel
𝐱
\mathbf{x}
with valid depth is back-projected to
𝐗
=
D
1
​
(
𝐱
)
​
K
−
1
​
𝐱
~
\mathbf{X}=D_{1}(\mathbf{x})K^{-1}\tilde{\mathbf{x}}
and moved to
𝐗
′
=
R
​
𝐗
+
𝐭
\mathbf{X}^{\prime}=R\mathbf{X}+\mathbf{t}
. Its residual compares this rigid prediction with
the current estimate,
𝐞
(
𝐱
)
=
(
π
(
𝐗
′
)
−
(
𝐱
+
𝐟
u
​
v
)
,
λ
f
x
(
1
/
Z
′
−
(
ρ
1
+
Δ
ρ
)
)
)
,
\mathbf{e}(\mathbf{x})=\Big(\pi(\mathbf{X}^{\prime})-(\mathbf{x}+\mathbf{f}_{uv}),\ \ \lambda f_{x}\big(1/Z^{\prime}-(\rho_{1}+\Delta\rho)\big)\Big),
(4)
where
𝐱
~
\tilde{\mathbf{x}}
is
𝐱
\mathbf{x}
in homogeneous coordinates,
π
\pi
is the projection,
Z
′
Z^{\prime}
is the depth of
𝐗
′
\mathbf{X}^{\prime}
, and
λ
=
0.1
\lambda=0.1
scales the
inverse-depth term to pixels. We minimize these residuals by a few steps of Gauss–Newton, weighting
each pixel by the Geman–McClure weight
[
13
,
3
]
w
=
(
1
+
‖
𝐞
‖
2
/
σ
2
)
−
2
∈
[
0
,
1
]
w=(1+\|\mathbf{e}\|^{2}/\sigma^{2})^{-2}\in[0,1]
, with
σ
=
1.5
\sigma=1.5
px. A pixel whose residual is
large has a weight near zero and little effect on the fit, so pixels whose motion is not explained
by the camera motion do not affect the ego-motion estimate.
Together with the log-compressed current flow and the distance of the match beyond the image
border,
𝐞
\mathbf{e}
and
w
w
enter the update through a separate encoder
ϕ
R
\phi_{R}
(
Fig.
3
). Small residuals mark pixels that move with the camera, while large ones are from the scene motion
itself. The network learns when to follow the rigid prediction, for example where the
match left the image, and when to discount it, so a wrong fit is not passed on to every pixel.
3.4
Supervision
All
N
=
20
N=20
iterations across levels are upsampled to full resolution and supervised with
exponentially decaying weights
γ
N
−
i
\gamma^{N-i}
,
γ
=
0.8
\gamma=0.8
[
53
]
, so the last
iterations, at the finest level, weigh most. Flow and inverse-depth errors use separate Euclidean norms,
ℒ
=
∑
i
=
1
N
γ
N
−
i
​
(
β
​
‖
𝐟
u
​
v
i
−
𝐟
u
​
v
gt
‖
+
‖
λ
ρ
​
(
Δ
​
ρ
i
−
Δ
​
ρ
gt
)
‖
)
,
\mathcal{L}=\sum_{i=1}^{N}\gamma^{N-i}\Big(\beta\,\big\|\mathbf{f}^{i}_{uv}-\mathbf{f}^{\mathrm{gt}}_{uv}\big\|+\big\|\lambda_{\rho}\,(\Delta\rho^{i}-\Delta\rho^{\mathrm{gt}})\big\|\Big),
(5)
averaged over valid pixels, with
λ
ρ
=
250
\lambda_{\rho}=250
and
β
=
1.2
\beta=1.2
. Separate norms keep a unit flow
gradient at every valid pixel, which a joint norm over
(
Δ
​
u
,
Δ
​
v
,
λ
ρ
​
Δ
​
ρ
)
(\Delta u,\Delta v,\lambda_{\rho}\Delta\rho)
would shrink wherever the depth error dominates.
3.5
Camera-motion fusion at inference
In the proposed model design, the decoder sees the frame-2 depth through the depth-consistency residual (
Eq.
3
),
therefore its inverse-depth change
Δ
​
ρ
\Delta\rho
still tends to follow that depth.
When
D
1
D_{1}
and
D
2
D_{2}
are estimated independently, e.g. with monocular depth input, their errors differ from frame to frame.
Δ
​
ρ
\Delta\rho
inherits this difference which would cause drift even for static points.
To address the potential inaccuracy in real-world depth input, we design a training-free fusion that runs at inference.
It has three steps. First, we estimate the camera motion
(
R
,
𝐭
)
(R,\mathbf{t})
from the optical flow and
D
1
D_{1}
alone: the motion that best moves the 3D points from
D
1
D_{1}
onto the flow endpoints, robustly
ignoring moving pixels;
D
2
D_{2}
only seeds the fit. Second, it gives each pixel the inverse-depth change
Δ
​
ρ
cam
\Delta\rho^{\mathrm{cam}}
of a static point. Third, we blend the two estimates per pixel,
Δ
​
ρ
fused
=
Δ
​
ρ
^
+
κ
⁡
(
Δ
​
ρ
cam
−
Δ
​
ρ
^
)
,
κ
=
v
/
(
v
+
b
2
)
.
\Delta\rho^{\mathrm{fused}}=\widehat{\Delta\rho}+\kappa\,\big(\Delta\rho^{\mathrm{cam}}-\widehat{\Delta\rho}\big),\quad\kappa=v/(v+b^{2}).
(6)
The weight
κ
\kappa
follows the standard rule for averaging two noisy estimates by their variances,
both estimated from the image, as in empirical Bayes
[
10
]
.
v
v
is the network’s noise: the robust (MAD) variance of
Δ
​
ρ
^
−
Δ
​
ρ
cam
\widehat{\Delta\rho}-\Delta\rho^{\mathrm{cam}}
on the static background.
b
2
b^{2}
is the pixel’s own motion: how far its flow
𝐟
u
​
v
\mathbf{f}_{uv}
departs from the camera’s flow
𝐟
cam
\mathbf{f}^{\mathrm{cam}}
, beyond the background flow noise, converted to
inverse depth assuming equal motion in depth and sideways (see the appendix).
4
Training and Evaluation Data
We train on five public scene-flow sources, FlyingThings3D, Monkaa, and
Driving
[
34
]
, Virtual KITTI 2
[
6
]
, and
Sintel
[
4
]
(
Tab.
1
). They miss the two domains where scene flow matters
most, robot manipulation and moving people. We therefore render the
FoundationFlow Synthetic
Dataset
(FFSD) in Isaac Sim
[
38
]
, with one track for each,
FFSD-Robotics
and
FFSD-Human
. No real image is used.
Dataset
Domain
Pairs
Weight
Training (all rendered)
FlyingThings3D
[
34
]
objects
68,096
2
Monkaa
[
34
]
animation
17,232
1
Driving
[
34
]
driving
8,768
1
Virtual KITTI 2
[
6
]
driving
21,210
1
Sintel
[
4
]
animation
1,041
1
FFSD-Robotics
manipulation
1,651,816
5
FFSD-Human
people
423,495
2
Evaluation only (OOD)
KITTI 2015
[
36
]
driving / real
43
–
Spring
[
35
]
animation / sim
90
–
ADT-Flow
†
[
41
]
egocentric / real
536
–
Dynamic Replica
†
[
20
]
indoor dynamic / sim
600
–
Panoptic
†
[
19
,
24
]
human motion / real
1,590
–
DROID-Flow
†
[
22
]
robotics / real
355
–
Table 1:
Training and evaluation data.
†
marks the benchmarks where scene flow GT is derived from the given GT.
“Weight” is the relative draw weight. FFSD-Robotics totals its three robots (Franka 39,110, wheeled humanoid 1,388,268, and
AgiBot 224,438 pairs, with weights 2, 2, and 1).
4.1
The FoundationFlow Synthetic Dataset (FFSD)
Figure 4
:
FFSD samples.
Top: FFSD-Robotics, with a Franka arm at a table and a wheeled
dual-arm humanoid seen from its head and wrist cameras. Bottom: FFSD-Human, with its static, follow,
and egocentric cameras. Each panel shows frame 1 with its ground-truth optical flow inset (white: no motion, hue: direction).
FFSD-Robotics.
We render three embodiments to cover different robot bodies and camera
placements (
Fig.
4
, top). A Franka arm performs ten pick-and-place tasks of
RoboLab
[
68
]
, seen from a fixed table camera and a moving wrist camera. Two wheeled
dual-arm humanoids, Galbot and AgiBot, perform 12 two-handed household tasks with cameras on the head
and both wrists (plus an external one for Galbot), each episode in its own room from the
Holodeck-generated
[
69
]
scenes of MolmoSpaces
[
23
]
.
We train on 80 Franka, 135 Galbot, and 50 AgiBot episodes, and validate the humanoids on held-out tasks in unseen rooms.
FFSD-Human.
We generate human motion with Kimodo
[
46
]
, a motion
diffusion model on the SOMA skeleton
[
48
]
. Each motion chains walking, jogging, and
turns, mostly with one acrobatic move, and drives a skinned SDG-SynHuman
[
39
]
character in a furnished room from SAGE-10K
[
63
]
, IDEAL-Scenes
[
7
]
,
or MolmoSpaces
[
23
]
. A
static
, a
follow
, and an
egocentric
head camera give different motion (
Fig.
4
, bottom). The renderer’s motion vectors miss
skinning, so we label each pixel by moving its ray hit on the skinned mesh from frame 1 to frame 2.
We train on 600 episodes with 598 characters in 600 rooms.
KITTI
[
36
]
Spring
[
35
]
ADT-Flow
[
41
]
Dynamic Replica
[
20
]
Panoptic
[
19
,
24
]
DROID-Flow
[
22
]
Driving
Animation
Egocentric
Indoor dynamic
Human motion
Robotics
Method
D2
↓
\downarrow
Fl
↓
\downarrow
SF
↓
\downarrow
D2
↓
\downarrow
Fl
↓
\downarrow
SF
↓
\downarrow
EPE2D
↓
\downarrow
EPE3D
↓
\downarrow
<
<
1px (%)
↑
\uparrow
EPE2D
↓
\downarrow
EPE3D
↓
\downarrow
<
<
1px (%)
↑
\uparrow
EPE2D
↓
\downarrow
EPE3D
↓
\downarrow
<
<
1px (%)
↑
\uparrow
EPE2D
↓
\downarrow
EPE3D
↓
\downarrow
<
<
1px (%)
↑
\uparrow
Zero motion
54.44
93.84
94.08
15.91
60.35
63.11
18.889
176.96
7.17
10.099
29.55
21.67
6.884
47.73
18.01
22.976
15.51
0.00
Optical flow + depth lifting
SEA-RAFT
[
60
]
+ depth
18.52
19.22
25.43
11.81
8.85
17.36
1.609
23.47
59.66
0.604
3.81
90.31
1.556
46.42
63.60
4.419
11.84
26.99
WAFT
[
59
]
+ depth
19.90
15.27
25.15
11.89
10.60
19.13
2.208
31.54
71.25
0.563
3.44
90.37
1.310
40.68
68.65
2.901
7.22
37.92
UFM
[
75
]
+ depth
16.38
21.23
23.66
11.48
6.96
15.98
0.987
16.61
74.91
0.722
4.42
83.77
1.387
44.06
64.71
2.422
7.70
37.19
Scene flow
RAFT-3D
[
54
]
(Things)
11.12
20.04
21.20
10.29
10.49
16.50
1.922
15.16
60.14
0.905
6.60
77.01
1.793
25.86
55.53
3.237
3.79
30.05
RAFT-3D (KITTI)
3.67
§
3.84
§
4.93
§
11.36
15.76
20.94
2.815
24.97
67.81
4.288
18.43
50.91
3.248
34.90
37.38
9.763
8.40
20.31
CamLiRAFT
[
30
]
(Things)
7.73
20.70
22.53
29.32
47.05
53.42
2.861
37.95
58.82
1.185
5.62
83.43
1.689
25.74
62.56
5.890
5.18
35.96
CamLiRAFT (KITTI)
5.09
§
4.21
§
7.83
§
28.22
60.53
62.81
4.318
42.13
51.12
3.992
13.99
60.02
2.976
30.05
51.44
11.579
7.83
20.51
MS-RAFT-3D
[
50
]
(Things)
9.73
13.47
14.59
10.06
8.34
14.52
1.565
10.52
74.77
0.586
4.26
93.78
1.282
25.21
70.11
4.331
5.85
31.76
MS-RAFT-3D (KITTI)
3.75
§
3.80
§
4.92
§
10.96
10.44
16.66
3.700
40.30
68.15
1.225
13.81
87.23
1.697
31.02
66.25
3.669
4.73
36.04
MS-RAFT-3D (Spring)
10.07
14.55
15.75
9.86
§
6.39
§
12.94
§
1.409
11.05
75.92
0.600
3.64
94.12
1.238
23.92
70.52
3.913
3.75
34.39
Monocular scene flow
ZeroMSF
[
28
]
17.50
61.15
62.31
14.72
§
53.96
§
56.96
§
5.921
72.15
28.02
3.825
⋄
\diamond
21.71
⋄
\diamond
43.28
⋄
\diamond
3.813
37.21
33.75
8.204
10.79
8.83
FoundationFlow (ZeroMSF depth)
7.60
11.32
14.24
12.91
8.36
16.20
1.135
11.75
70.84
0.424
27.47
93.70
1.244
48.56
70.36
2.661
14.70
39.46
FoundationFlow (DA3 depth)
4.57
12.03
13.63
12.53
8.00
15.44
0.976
⋄
\diamond
9.05
⋄
\diamond
76.90
⋄
\diamond
0.410
19.49
93.88
1.179
31.57
71.44
2.619
17.72
38.51
Dynamic 4D reconstruction
Any4D
[
21
]
14.54
69.49
70.64
11.68
93.24
93.49
3.198
31.11
24.47
5.299
⋄
\diamond
17.28
⋄
\diamond
30.26
⋄
\diamond
4.484
35.81
13.66
15.458
12.22
1.64
FoundationFlow (zero-shot)
3.87
4.23
5.51
9.97
7.28
13.71
0.760
5.77
83.54
0.347
1.48
95.27
1.148
24.36
71.75
2.611
3.26
42.04
Table 2:
Scene flow on six benchmarks.
The main result of FoundationFlow is the last row, which shows the zero-shot performance that uses the same depth as the baselines.
We compare it against with different groups of baselines: 1) optical flow + depth lifting,
2) 3D scene flow with checkpoints trained/finetuned on different benchmarks,
3) monocular scene flow, and 4) dynamic 4D reconstruction.
The DA3-depth row is marked
⋄
\diamond
on ADT-Flow because DA3 is trained on Aria Digital Twin
[
41
]
.
Notation.
⋄
\diamond
method trained on the train split of this benchmark
§
method trained on the evaluation data
best
second best
4.2
Evaluation benchmarks
We evaluate on six benchmarks that FoundationFlow never trains on (
Tab.
1
). KITTI 2015
[
36
]
and Spring
[
35
]
score their test sets only on their servers, so we use KITTI training
pairs 157–199 and 9 of Spring’s 37 training scenes, with frozen FoundationStereo depth.
To cover egocentric video, people, and robots, we build scene-flow benchmarks from four datasets not originally
made for scene flow. None of them provides scene flow, but each records the 3D geometry and
motion that allows us to derive the GT scene flow.
The construction methods and accuracy checks are in the appendix.
ADT-Flow.
Aria Digital Twin
[
41
]
is an egocentric dataset for 3D object
and scene understanding, with a digital twin of every room and object. We move the twin’s static
scene and objects by their recorded poses and project them into the camera, which gives exact flow
for those pixels. People follow the motion-capture skeleton, which is less precise, so their pixels
serve as a diagnostic only.
Dynamic Replica.
Dynamic Replica
[
20
]
is a synthetic stereo
dataset of animated people and animals, made for temporally consistent depth. Its renderer exports
the camera poses and the animated meshes. We lift each pixel to 3D with the rendered depth, keep
static points fixed and move points on a character with its mesh, then project them into the second
camera.
Panoptic Studio.
Panoptic Studio
[
19
]
films people in a multi-view
dome, and TAPVid-3D
[
24
]
reconstructs 3D point tracks from it for point
tracking. We take the change of each track between two frames as sparse scene flow. In absence of depth
GT, models receive monocular MegaSaM
[
27
]
depth, so this is the one benchmark
with real non-rigid motion and estimated depth.
DROID-Flow.
DROID
[
22
]
is a large robot manipulation dataset for
policy learning, with calibrated stereo cameras and joint states but no motion labels. We pose a
model of the robot at the recorded joint states and project it into the calibrated cameras, so the
robot’s flow comes from its kinematics rather than from images.
5
Experiments
5.1
Setup
Figure 5
:
Qualitative comparison
on one pair per benchmark, all OOD for FoundationFlow. Per
benchmark, the upper row is 2D flow (white: no motion, hue: direction) and the lower row the depth
change
z
2
−
z
1
z_{2}-z_{1}
(blue: towards the camera, red: away), each on the color scale of its GT. Sparse
GT (KITTI, Panoptic Studio) is drawn over the faded frame. MS-RAFT-3D: released FlyingThings3D checkpoint.
Implementation.
We use DINOv3 ViT-L as the frozen backbone. We train
from scratch on the public sources and FFSD (
Tab.
1
) for 500k steps with
AdamW (learning rate
10
−
4
10^{-4}
, one-cycle schedule), batch 8, and
352
×
768
352\times 768
crops, on 8xH100
GPUs for about 550 GPU-hours. we apply photometric augmentations (brightness, contrast and saturation perturbation) and spatial augmentations (rescale,
resize and random crop per pair of input)
In addition, we blur the input inverse
depth to mimic stereo depth error. We report the last checkpoint, with no checkpoint selection and no
per-benchmark fine-tuning, so all six benchmarks are out of domain.
Baselines.
Every method on a benchmark receives the same input depth: frozen FoundationStereo on KITTI and
Spring, rendered depth on ADT-Flow and Dynamic Replica, scaled MegaSaM on Panoptic, and frozen FoundationStereo on DROID-Flow. We compare
four categories of baselines: 1) optical flow (SEA-RAFT
[
60
]
, WAFT
[
59
]
, UFM
[
75
]
)
lifted to scene flow by sampling the frame-2 depth at the flow endpoint,
2) 3D scene flow methods (RAFT-3D
[
54
]
, CamLiRAFT
[
30
]
, and MS-RAFT-3D
[
50
]
),
3) monocular scene flow (ZeroMSF
[
28
]
), and
4) dynamic 4D reconstruction (Any4D
[
21
]
).
We run a few input variants of each baseline, with one resize rule per method, and report the best
(all variants in the appendix). For
RGB-only input, we also run FoundationFlow on the depth of ZeroMSF and of Depth
Anything 3
[
29
]
.
Metrics.
On KITTI and Spring we report the outlier rates D1, D2, Fl, and SF, where SF counts a pixel that is
an outlier in any of the three (KITTI:
>
3
>3
px and
>
5
%
>5\%
, Spring:
>
1
>1
px, left-camera forward
flow). On KITTI every method receives the rectified camera matrix (see the appendix).
Elsewhere we report EPE2D (px), EPE3D (mm), and the share of points with EPE2D below 1 px, on rigid
pixels for ADT-Flow, dynamic pixels for Dynamic Replica, and moving robot pixels for DROID-Flow. A
zero-motion row shows each benchmark’s motion scale, and
⋄
\diamond
marks a held-out split of a method’s
own training data.
5.2
Zero-shot accuracy across benchmarks
Table
2
compares one zero-shot FoundationFlow checkpoint with baselines that receive the same input
depth. Three observations stand out.
One checkpoint for all.
Fine-tuned baselines win only their own domain.
MS-RAFT-3D fine-tuned on KITTI is the best model on KITTI, but its ADT-Flow error is
4.9
×
4.9\times
that of FoundationFlow. Without in-domain training or finetuning, FoundationFlow has the lowest error across the board except where a specialist was fine-tuned on it. On KITTI it comes within 0.6 points
(5.51 vs. 4.92% SF) of models (RAFT-3D-KITTI, MS-RAFT-3D-KITTI) whose training frames include the evaluation split.
Gains on non-rigid motion.
The margin is widest where motion is not rigid and
depth is exact. On the people and animals of Dynamic Replica, FoundationFlow’s EPE3D is
2.3
×
2.3\times
lower
than the best baseline. Methods that lift 2D flow or fit rigid motions lose accuracy on deforming
surfaces, which FoundationFlow regresses directly (
Sec.
5.3
).
Real people and robots.
FoundationFlow leads on both real
benchmarks of people and robots. UFM has the lowest DROID-Flow EPE2D (2.42 vs. 2.61 px), but lifted with depth its EPE3D is
2.4
×
2.4\times
that of FoundationFlow. Accurate 2D flow does not give accurate 3D motion when depth change is
not estimated jointly. MS-RAFT-3D fine-tuned on Spring has the lowest Panoptic Studio EPE3D, but
1.5
×
1.5\times
the DROID-Flow EPE2D of FoundationFlow.
Qualitative comparison.
In
Fig.
5
, lifting optical flow with depth breaks at occlusions, ZeroMSF largely
misses the depth change, and MS-RAFT-3D and WAFT add motion to the static background, while
FoundationFlow follows the GT on the people, animal, and robot arm.
5.3
Ablations
KITTI
Spring
ADT-Flow (px)
Dyn. Replica (mm)
Panoptic
DROID
Training mix
SF
SF-1px
rigid
human
dyn.
static
EPE2D
EPE2D
Public sources only (5)
6.37
14.57
1.102
5.07
1.76
0.91
1.230
4.279
+ FFSD (Robotics and Human)
6.43
14.06
0.879
4.57
2.44
0.55
1.287
3.129
Table 3:
Data ablation.
Training FoundationFlow from scratch with and without FFSD.
Data.
Table
3
shows the impact of the proposed FFSD using a
reduced 100k-step training schedule.
FFSD helps most on the real benchmarks DROID-Flow (robotics) and ADT-Flow (egocentric). It cuts the DROID-Flow error by 27%,
and the ADT-Flow rigid and human errors by 20% and 10% (
Tab.
3
). It also helps
on Spring and does not change KITTI.
On Panoptic Studio and the dynamic pixels of Dynamic Replica, the gain does not appear at this short schedule.
KITTI
Spring
ADT-Flow (px)
Dyn. Replica (mm)
Panoptic
DROID
Model
SF
SF-1px
rigid
human
dyn.
static
EPE2D
EPE2D
FoundationFlow architectural ablations
Direct regression
9.68
14.96
1.080
4.80
2.55
1.41
1.228
3.167
+ rigid prior (FoundationFlow)
6.43
14.06
0.879
4.57
2.44
0.55
1.287
3.129
Dense SE(3) field
MS-RAFT-3D
7.96
13.88
1.531
4.99
5.44
0.37
1.546
3.066
Table 4:
Architecture ablation.
Every row is trained from scratch with the same 100k-step schedule, so every benchmark
here is zero-shot. The first two rows share backbone and decoder.
KITTI
Spring
ADT-Flow
Dyn. Replica
Panoptic
DROID
Depth
Fusion
SF
SF-1px
EPE3D (mm)
Shared (
Tab.
2
)
–
5.80
14.59
6.21
1.47
25.1
3.32
✓
5.51
13.71
5.77
1.48
24.4
3.26
ZeroMSF
–
16.53
27.00
57.75
51.98
82.4
17.44
✓
14.24
16.20
11.75
27.47
48.6
14.70
DA3
–
13.81
20.91
15.11
⋄
\diamond
26.02
40.0
21.21
✓
13.63
15.44
9.05
⋄
\diamond
19.49
31.6
17.72
Table 5:
Camera-motion fusion
on the final checkpoint, without and with the fusion, for
three input depths. KITTI and Spring use SF outliers (%) and others benchmarks use EPE3D (mm).
Direct regression and non-rigid motion.
Trained on the same data and schedule
(
Tab.
4
), FoundationFlow performs better than MS-RAFT-3D on KITTI (SF 6.43 vs. 7.96%), ADT-Flow rigid EPE2D (0.879 vs. 1.531 px), and Panoptic Studio EPE2D (1.287 vs. 1.546 px). The gap is largest where motion is not rigid: 2.44 vs. 5.44 mm on Dynamic
Replica’s characters and 4.57 vs. 4.99 px on ADT people.
Rigid prior.
Pure regression cannot extrapolate camera motion to pixels without
correspondence. Feeding the rigid fit as input cuts KITTI SF from 9.68 to 6.43%
(
Tab.
4
), mostly where the flow leaves the image (Fl 23.8 to 7.7%, against 4.80 to
4.28% in frame). It also helps on moving characters, people, and robot arms (
e.g
.
Dynamic Replica dynamic EPE3D 2.55 to 2.44 mm), so the network is not bound to it. Only Panoptic EPE2D rises (1.228 to 1.287 px).
Camera-motion fusion.
The fusion needs no training, so
Tab.
5
measures it on
the final checkpoint. It changes only the inverse-depth change, and its gain grows with the
disagreement between the two depth maps. With the shared depth, it lowers KITTI SF from 5.80 to
5.51% and Spring SF-1px from 14.59 to 13.71%, and it is neutral on the consistent rendered depth of
Dynamic Replica. We observe that it improves the temporally inconsistent depth of ZeroMSF the most
(Spring SF-1px from 27.0 to 16.2%, ADT-Flow EPE3D from 57.7 to 11.8 mm), and the jointly
predicted depth of Depth Anything 3 less. It costs 21% of the
inference time on KITTI and 12% on Spring.
5.4
Runtime
FoundationFlow takes 0.55 s per frame pair on KITTI and 4.11 s on Spring,
1.7
×
1.7\times
and
1.8
×
1.8\times
faster than MS-RAFT-3D (
Fig.
6
). RAFT-3D is faster at lower accuracy. The single-pass
ZeroMSF and Any4D are faster too, but at Spring’s resolution ZeroMSF takes 3.14 s and 19.0 GiB,
against 15.2 GiB for FoundationFlow. The recurrent decoder takes about half of FoundationFlow’s time.
Figure 6
:
Runtime and peak memory
per frame pair on one RTX 6000 Ada (median after
warm-up). All methods take the same full-resolution frames. Parentheses give parameter counts,
frozen ones included. Colors split FoundationFlow’s runtime by stage.
Limitations.
The rigid prior is an input, not a constraint, so it does not force nearby pixels to share a rigid
motion. This makes it a good inductive bias for deformable and articulated motion. On largely rigid
scenes, however, FoundationFlow is slightly worse than the previous best method,
MS-RAFT-3D
[
50
]
, whose dense SE(3) field enforces soft rigidity
(
Tab.
4
). In exchange, FoundationFlow is
4.6
×
4.6\times
faster per training step and
1.7
×
1.7\times
faster at inference (
Fig.
6
).
6
Conclusion
We propose FoundationFlow, a simple, direct, and zero-shot scene flow method that achieves state-of-the-art performance on different domains.
To train this foundation scene flow model, we create FFSD, a dense scene-flow dataset to augment the performance for robotics and moving people.
We believe the same dataset will advance the development of related tasks such as point tracking and dynamic scene reconstruction.
Scene flow understanding is a crucial step in many domains including autonomous driving, robotics and human motion analysis.
A promising future direction is to utilize the accurate, dense, short-horizon correspondence learned from FoundationFlow for long-horizon point tracking and dynamic scene reconstruction.
References
[1]
Aseem Behl, Omid Hosseini Jafari, Siva Karthik Mustikovela, Hassan Abu Alhaija, Carsten Rother, and Andreas Geiger.
Bounding boxes, segmentations and object coordinates: How important is recognition for 3D scene flow estimation in autonomous driving scenarios?
In
ICCV
, 2017.
[2]
Christopher M. Bishop.
Pattern Recognition and Machine Learning
.
Springer, 2006.
[3]
Michael J. Black and Anand Rangarajan.
On the unification of line processes, outlier rejection, and robust statistics with applications in early vision.
IJCV
, 19(1):57–91, 1996.
[4]
Daniel J. Butler, Jonas Wulff, Garrett B. Stanley, and Michael J. Black.
A naturalistic open source movie for optical flow evaluation.
In
ECCV
, 2012.
[5]
Arunkumar Byravan and Dieter Fox.
SE3-Nets: Learning rigid body motion using deep neural networks.
In
ICRA
, 2017.
[6]
Yohann Cabon, Naila Murray, and Martin Humenberger.
Virtual KITTI 2.
arXiv preprint arXiv:2001.10773
, 2020.
[7]
Yuening Cai, Junwei Zhou, Youran Qu, and Yu-Wing Tai.
IDEAL-Bench: Indoor dataset and evaluation suite for analyzing 3D layout reasoning.
arXiv preprint arXiv:2607.03614
, 2026.
[8]
Johan Edstedt, Qiyu Sun, Georg Bökman, Mårten Wadenbäck, and Michael Felsberg.
RoMa: Robust dense feature matching.
In
CVPR
, 2024.
[9]
Johan Edstedt, David Nordström, Yushan Zhang, Georg Bökman, Jonathan Astermark, Viktor Larsson, Anders Heyden, Fredrik Kahl, Mårten Wadenbäck, and Michael Felsberg.
RoMa v2: Harder better faster denser feature matching.
In
ECCV
, 2026.
[10]
Bradley Efron and Carl Morris.
Stein’s estimation rule and its competitors—an empirical bayes approach.
Journal of the American Statistical Association
, 68(341):117–130, 1973.
[11]
Ben Eisner, Harry Zhang, and David Held.
FlowBot3D: Learning 3D articulation flow to manipulate articulated objects.
In
Robotics: Science and Systems (RSS)
, 2022.
[12]
Martin A. Fischler and Robert C. Bolles.
Random sample consensus: A paradigm for model fitting with applications to image analysis and automated cartography.
Communications of the ACM
, 24(6):381–395, 1981.
[13]
Stuart Geman and Donald E. McClure.
Statistical methods for tomographic image reconstruction.
Bulletin of the International Statistical Institute
, 52(4):5–21, 1987.
[14]
Zan Gojcic, Or Litany, Andreas Wieser, Leonidas J. Guibas, and Tolga Birdal.
Weakly supervised learning of rigid 3D scene flow.
In
CVPR
, 2021.
[15]
Klaus Greff, Francois Belletti, Lucas Beyer, Carl Doersch, Yilun Du, Daniel Duckworth, David J. Fleet, et al.
Kubric: A scalable dataset generator.
In
CVPR
, 2022.
[16]
Eddy Ilg, Tonmoy Saikia, Margret Keuper, and Thomas Brox.
Occlusions, motion and depth boundaries with a generic network for disparity, optical flow or scene flow estimation.
In
ECCV
, 2018.
[17]
Ayush Jain, Sreeharsha Paruchuri, Ishita Gupta, Fan Zhang, Tanner Schmidt, Jakob Engel, Katerina Fragkiadaki, and Adam W. Harley.
TrackEverything: Long horizon dense tracking via de-duplicating 3D scene representations.
arXiv preprint arXiv:2609.30222
, 2026.
[18]
Hualie Jiang, Zhiqiang Lou, Laiyan Ding, Rui Xu, Minglang Tan, Wenjie Jiang, and Rui Huang.
DEFOM-Stereo: Depth foundation model based stereo matching.
In
CVPR
, 2025.
[19]
Hanbyul Joo, Hao Liu, Lei Tan, Lin Gui, Bart Nabbe, Iain Matthews, Takeo Kanade, Shohei Nobuhara, and Yaser Sheikh.
Panoptic studio: A massively multiview system for social motion capture.
In
ICCV
, 2015.
[20]
Nikita Karaev, Ignacio Rocco, Benjamin Graham, Natalia Neverova, Andrea Vedaldi, and Christian Rupprecht.
DynamicStereo: Consistent dynamic depth from stereo videos.
In
CVPR
, 2023.
[21]
Jay Karhade, Nikhil Keetha, Yuchen Zhang, Tanisha Gupta, Akash Sharma, Sebastian Scherer, and Deva Ramanan.
Any4D: Unified feed-forward metric 4D reconstruction.
In
CVPR
, 2026.
[22]
Alexander Khazatsky, Karl Pertsch, Suraj Nair, Ashwin Balakrishna, Sudeep Dasari, Siddharth Karamcheti, Soroush Nasiriany, Mohan Kumar Srirama, Lawrence Yunliang Chen, Kirsty Ellis, et al.
DROID: A large-scale in-the-wild robot manipulation dataset.
In
Robotics: Science and Systems (RSS)
, 2024.
[23]
Yejin Kim, Wilbert Pumacay, Omar Rayyan, Max Argus, Winson Han, Eli VanderBilt, Jordi Salvador, Abhay Deshpande, Rose Hendrix, Snehal Jauhri, Shuo Liu, Nur Muhammad Mahi Shafiullah, Maya Guru, Ainaz Eftekhar, Karen Farley, Donovan Clay, Jiafei Duan, Arjun Guru, Piper Wolters, Alvaro Herrasti, Ying-Chun Lee, Georgia Chalvatzaki, Yuchen Cui, Ali Farhadi, Dieter Fox, and Ranjay Krishna.
MolmoSpaces: Large-scale open ecosystem for robot manipulation and navigation.
In
Robotics: Science and Systems (RSS)
, 2026.
[24]
Skanda Koppula, Ignacio Rocco, Yi Yang, Joe Heyward, João Carreira, Andrew Zisserman, Gabriel Brostow, and Carl Doersch.
TAPVid-3D: A benchmark for tracking any point in 3D.
In
NeurIPS
, 2024.
[25]
Xueqian Li, Jhony Kaesemodel Pontes, and Simon Lucey.
Neural scene flow prior.
In
NeurIPS
, 2021a.
[26]
Zhengqi Li, Simon Niklaus, Noah Snavely, and Oliver Wang.
Neural scene flow fields for space-time view synthesis of dynamic scenes.
In
CVPR
, 2021b.
[27]
Zhengqi Li, Richard Tucker, Forrester Cole, Qianqian Wang, Linyi Jin, Vickie Ye, Angjoo Kanazawa, Aleksander Holynski, and Noah Snavely.
MegaSaM: Accurate, fast, and robust structure and motion from casual dynamic videos.
In
CVPR
, 2025.
[28]
Yiqing Liang, Abhishek Badki, Hang Su, James Tompkin, and Orazio Gallo.
Zero-shot monocular scene flow estimation in the wild.
In
CVPR
, 2025.
[29]
Haotong Lin, Sili Chen, Jun Hao Liew, Donny Y. Chen, Zhenyu Li, Guang Shi, Jiashi Feng, and Bingyi Kang.
Depth anything 3: recovering the visual space from any views.
arXiv preprint arXiv:2511.10647
, 2025.
[30]
Haisong Liu, Tao Lu, Yihui Xu, Jia Liu, and Limin Wang.
Learning optical flow and scene flow with bidirectional camera-LiDAR fusion.
IEEE TPAMI
, 46(4):2378–2395, 2024.
[31]
Xingyu Liu, Charles R. Qi, and Leonidas J. Guibas.
FlowNet3D: Learning scene flow in 3D point clouds.
In
CVPR
, 2019.
[32]
Jiahao Lu, Jiayi Xu, Wenbo Hu, Ruijie Zhu, Chengfeng Zhao, Sai-Kit Yeung, Ying Shan, and Yuan Liu.
Track4World: Feedforward world-centric dense 3D tracking of all pixels.
In
ECCV
, 2026.
[33]
Wei-Chiu Ma, Shenlong Wang, Rui Hu, Yuwen Xiong, and Raquel Urtasun.
Deep rigid instance scene flow.
In
CVPR
, 2019.
[34]
Nikolaus Mayer, Eddy Ilg, Philip Häusser, Philipp Fischer, Daniel Cremers, Alexey Dosovitskiy, and Thomas Brox.
A large dataset to train convolutional networks for disparity, optical flow, and scene flow estimation.
In
CVPR
, 2016.
[35]
Lukas Mehl, Jenny Schmalfuss, Azin Jahedi, Yaroslava Nalivayko, and Andrés Bruhn.
Spring: A high-resolution high-detail dataset and benchmark for scene flow, optical flow and stereo.
In
CVPR
, 2023.
[36]
Moritz Menze and Andreas Geiger.
Object scene flow for autonomous vehicles.
In
CVPR
, 2015.
[37]
Tuan Duc Ngo, Peiye Zhuang, Chuang Gan, Evangelos Kalogerakis, Sergey Tulyakov, Hsin-Ying Lee, and Chaoyang Wang.
DELTA: Dense efficient long-range 3D tracking for any video.
In
ICLR
, 2025.
[38]
NVIDIA.
Isaac Sim.
https://developer.nvidia.com/isaac/sim
, 2024.
[39]
NVIDIA.
SDG-SynHuman: Synthetic digital human scenes.
https://huggingface.co/datasets/nvidia/PhysicalAI-WorldModel-Synthetic-Digital-Human-Scenes
, 2026.
[40]
Maxime Oquab, Timothée Darcet, Théo Moutakanni, Huy Vo, Marc Szafraniec, Vasil Khalidov, Pierre Fernandez, Daniel Haziza, Francisco Massa, Alaaeldin El-Nouby, Mahmoud Assran, Nicolas Ballas, Wojciech Galuba, Russell Howes, Po-Yao Huang, Shang-Wen Li, Ishan Misra, Michael Rabbat, Vasu Sharma, Gabriel Synnaeve, Hu Xu, Hervé Jégou, Julien Mairal, Patrick Labatut, Armand Joulin, and Piotr Bojanowski.
DINOv2: Learning robust visual features without supervision.
TMLR
, 2024.
[41]
Xiaqing Pan, Nicholas Charron, Yongqian Yang, Scott Peters, Thomas Whelan, Chen Kong, Omkar Parkhi, Richard Newcombe, and Carl Yuheng Ren.
Aria digital twin: A new benchmark dataset for egocentric 3D machine perception.
In
ICCV
, 2023.
[42]
Jordi Pont-Tuset, Federico Perazzi, Sergi Caelles, Pablo Arbeláez, Alexander Sorkine-Hornung, and Luc Van Gool.
The 2017 DAVIS challenge on video object segmentation.
arXiv preprint arXiv:1704.00675
, 2017.
[43]
Shenhan Qian, Ganlin Zhang, Shangzhe Wu, and Daniel Cremers.
Flow4R: Unifying 4D reconstruction and tracking with scene flow.
In
ECCV
, 2026.
[44]
René Ranftl, Alexey Bochkovskiy, and Vladlen Koltun.
Vision transformers for dense prediction.
In
ICCV
, 2021.
[45]
Nikhila Ravi, Valentin Gabeur, Yuan-Ting Hu, Ronghang Hu, Chaitanya Ryali, Tengyu Ma, Haitham Khedr, Roman Rädle, Chloe Rolland, Laura Gustafson, et al.
SAM 2: Segment anything in images and videos.
In
ICLR
, 2025.
[46]
Davis Rempe, Mathis Petrovich, Ye Yuan, Haotian Zhang, Xue Bin Peng, Yifeng Jiang, Tingwu Wang, Umar Iqbal, David Minor, Michael de Ruyter, Jiefeng Li, Chen Tessler, Edy Lim, Eugene Jeong, Sam Wu, Ehsan Hassani, Michael Huang, Jin-Bey Yu, Chaeyeon Chung, Lina Song, Olivier Dionne, Jan Kautz, Simon Yuen, and Sanja Fidler.
Kimodo: Scaling controllable human motion generation.
arXiv preprint arXiv:2603.15546
, 2026.
[47]
Peter J. Rousseeuw and Christophe Croux.
Alternatives to the median absolute deviation.
Journal of the American Statistical Association
, 88(424):1273–1283, 1993.
[48]
Jun Saito, Jiefeng Li, Michael de Ruyter, Miguel Guerrero, Edy Lim, Ehsan Hassani, Roger Blanco Ribera, Hyejin Moon, Magdalena Dadela, Marco Di Lucca, Qiao Wang, Xueting Li, Jan Kautz, Simon Yuen, and Umar Iqbal.
SOMA: Unifying parametric human body models.
arXiv preprint arXiv:2603.16858
, 2026.
[49]
Rohan Saxena, René Schuster, Oliver Wasenmüller, and Didier Stricker.
PWOC-3D: Deep occlusion-aware end-to-end scene flow estimation.
In
IEEE Intelligent Vehicles Symposium
, 2019.
[50]
Jakob Schmid, Azin Jahedi, Noah Berenguel Senn, and Andrés Bruhn.
MS-RAFT-3D: A multi-scale architecture for recurrent image-based scene flow.
In
ICIP
, 2025.
[51]
Oriane Siméoni, Huy V. Vo, Maximilian Seitzer, Federico Baldassarre, Maxime Oquab, Cijo Jose, Vasil Khalidov, Marc Szafraniec, Seungeun Yi, Michaël Ramamonjisoa, Francisco Massa, Daniel Haziza, Luca Wehrstedt, Jianyuan Wang, Timothée Darcet, Théo Moutakanni, Leonel Sentana, Claire Roberts, Andrea Vedaldi, Jamie Tolan, John Brandt, Camille Couprie, Julien Mairal, Hervé Jégou, Patrick Labatut, and Piotr Bojanowski.
DINOv3.
arXiv preprint arXiv:2508.10104
, 2025.
[52]
Leonhard Sommer, Philipp Schröppel, and Thomas Brox.
SF2SE3: Clustering scene flow into SE(3)-motions via proposal and selection.
In
GCPR
, 2022.
[53]
Zachary Teed and Jia Deng.
RAFT: Recurrent all-pairs field transforms for optical flow.
In
ECCV
, 2020.
[54]
Zachary Teed and Jia Deng.
RAFT-3D: Scene flow using rigid-motion embeddings.
In
CVPR
, 2021.
[55]
Emanuel Todorov, Tom Erez, and Yuval Tassa.
MuJoCo: A physics engine for model-based control.
In
IROS
, 2012.
[56]
Shinji Umeyama.
Least-squares estimation of transformation parameters between two point patterns.
IEEE TPAMI
, 13(4):376–380, 1991.
[57]
Kyle Vedder, Neehar Peri, Nathaniel Chodosh, Ishan Khatri, Eric Eaton, Dinesh Jayaraman, Yang Liu, Deva Ramanan, and James Hays.
ZeroFlow: Scalable scene flow via distillation.
In
ICLR
, 2024.
[58]
Sundar Vedula, Simon Baker, Peter Rander, Robert Collins, and Takeo Kanade.
Three-dimensional scene flow.
In
ICCV
, 1999.
[59]
Yihan Wang and Jia Deng.
WAFT: Warping-alone field transforms for optical flow.
In
ICLR
, 2026.
[60]
Yihan Wang, Lahav Lipson, and Jia Deng.
SEA-RAFT: Simple, efficient, accurate RAFT for optical flow.
In
ECCV
, 2024.
[61]
Bowen Wen, Matthew Trepte, Joseph Aribido, Jan Kautz, Orazio Gallo, and Stan Birchfield.
FoundationStereo: Zero-shot stereo matching.
In
CVPR
, 2025.
[62]
Wenxuan Wu, Zhi Yuan Wang, Zhuwen Li, Wei Liu, and Li Fuxin.
PointPWC-Net: Cost volume on point clouds for (self-)supervised scene flow estimation.
In
ECCV
, 2020.
[63]
Hongchi Xia, Xuan Li, Zhaoshuo Li, Qianli Ma, Jiashu Xu, Ming-Yu Liu, Yin Cui, Tsung-Yi Lin, Wei-Chiu Ma, Shenlong Wang, Shuran Song, and Fangyin Wei.
SAGE: Scalable agentic 3D scene generation for embodied AI.
In
CVPR
, 2026.
[64]
Yuxi Xiao, Jianyuan Wang, Nan Xue, Nikita Karaev, Yuri Makarov, Bingyi Kang, Xing Zhu, Hujun Bao, Yujun Shen, and Xiaowei Zhou.
SpatialTrackerV2: Advancing 3D point tracking with explicit camera motion.
In
ICCV
, 2025.
[65]
Gengshan Yang and Deva Ramanan.
Upgrading optical flow to 3D scene flow through optical expansion.
In
CVPR
, 2020.
[66]
Gengshan Yang and Deva Ramanan.
Learning to segment rigid motions from two frames.
In
CVPR
, 2021.
[67]
Lihe Yang, Bingyi Kang, Zilong Huang, Zhen Zhao, Xiaogang Xu, Jiashi Feng, and Hengshuang Zhao.
Depth anything V2.
In
NeurIPS
, 2024a.
[68]
Xuning Yang, Rishit Dagli, Alex Zook, Hugo Hadfield, Ankit Goyal, Stan Birchfield, Fabio Ramos, and Jonathan Tremblay.
RoboLab: A high-fidelity simulation benchmark for analysis of task generalist policies.
In
Robotics: Science and Systems (RSS)
, 2026.
[69]
Yue Yang, Fan-Yun Sun, Luca Weihs, Eli VanderBilt, Alvaro Herrasti, Winson Han, Jiajun Wu, Nick Haber, Ranjay Krishna, Lingjie Liu, Chris Callison-Burch, Mark Yatskar, Aniruddha Kembhavi, and Christopher Clark.
Holodeck: Language guided generation of 3D embodied AI environments.
In
CVPR
, 2024b.
[70]
Chengbo Yuan, Chuan Wen, Tong Zhang, and Yang Gao.
General flow as foundation affordance for scalable robot learning.
In
CoRL
, 2024.
[71]
Kevin Zakka, Yuval Tassa, and MuJoCo Menagerie Contributors.
MuJoCo Menagerie: A collection of high-quality simulation models for MuJoCo.
https://github.com/google-deepmind/mujoco_menagerie
, 2022.
[72]
Bowei Zhang, Lei Ke, Adam W. Harley, and Katerina Fragkiadaki.
TAPIP3D: Tracking any point in persistent 3D geometry.
In
NeurIPS
, 2025a.
[73]
Junyi Zhang, Charles Herrmann, Junhwa Hur, Varun Jampani, Trevor Darrell, Forrester Cole, Deqing Sun, and Ming-Hsuan Yang.
MonST3R: A simple approach for estimating geometry in the presence of motion.
In
ICLR
, 2025b.
[74]
Qingwen Zhang, Yi Yang, Heng Fang, Ruoyu Geng, and Patric Jensfelt.
DeFlow: Decoder of scene flow network in autonomous driving.
In
ICRA
, 2024.
[75]
Yuchen Zhang, Nikhil Keetha, Chenwei Lyu, Bhuvan Jhamb, Yutian Chen, Yuheng Qiu, Jay Karhade, Shreyas Jha, Yaoyu Hu, Deva Ramanan, Sebastian Scherer, and Wenshan Wang.
UFM: A simple path towards unified dense correspondence with flow.
In
NeurIPS
, 2025c.
[76]
Yang Zheng, Adam W. Harley, Bokui Shen, Gordon Wetzstein, and Leonidas J. Guibas.
PointOdyssey: A large-scale synthetic dataset for long-term point tracking.
In
ICCV
, 2023.
Supplementary Material
Table of Contents
1
Introduction
2
Related Work
3
Method
3.1
Shared foundation features
3.2
Direct recurrent regression
3.3
Rigid-motion prior
3.4
Supervision
3.5
Camera-motion fusion at inference
4
Training and Evaluation Data
4.1
The FoundationFlow Synthetic Dataset (FFSD)
4.2
Evaluation benchmarks
5
Experiments
5.1
Setup
5.2
Zero-shot accuracy across benchmarks
5.3
Ablations
5.4
Runtime
6
Conclusion
References
A
Architecture details
A.1
Feature pyramids
A.2
Correlation kernel
A.3
Camera-motion fusion
B
FFSD details
C
Evaluation benchmarks
C.1
Metrics
C.2
KITTI 2015
C.3
Spring
C.4
ADT-Flow
C.5
Dynamic Replica
C.6
Panoptic Studio
C.7
DROID-Flow
D
Baseline evaluation details
D.1
MS-RAFT-3D
D.2
RAFT-3D
D.3
CamLiRAFT
D.4
WAFT + depth
D.5
SEA-RAFT + depth
D.6
UFM + depth
D.7
ZeroMSF
D.8
Any4D
D.9
FoundationFlow
E
Failure cases
Appendix A
Architecture details
This section lists the sizes of the two feature pyramids, describes the correlation kernel we
implement, and explains the camera-motion fusion in detail.
A.1
Feature pyramids
Feature levels.
Both pyramids of
Sec.
3.1
have four levels with strides 16, 8, 4, and 2. A stride of
s
s
means that one feature vector covers an
s
×
s
s\times s
block of input pixels, so a
W
×
H
W\times H
image
yields a
W
/
s
×
H
/
s
W/s\times H/s
feature map. Stride 16 is the coarsest level and stride 2 the finest.
DINOv3 ViT-L uses
16
×
16
16\times 16
pixel patches, so all its layers output features at stride 16. For the
finer levels, these features are upsampled bilinearly.
Context pyramid.
Each level takes one DINOv3 layer, deeper layers for coarser levels (
Tab.
S1
),
projects it to 256 channels, and fuses it with the level above, as in DPT
[
44
]
. Each
level outputs the initial GRU state
𝐡
0
\mathbf{h}^{0}
and the context input
𝐜
\mathbf{c}
.
Matching pyramid.
A CNN with four strided convolutions extracts image features at strides 2, 4, 8, and 16. At each level,
they are concatenated with projected DINOv3 features and refined by one convolution.
Stride
16
8
4
2
Context pyramid
DINOv3 layer
23
17
11
4
Matching pyramid
DINOv3 layer
17
17
11
11
DINOv3 channels
128
80
32
8
CNN channels
32
48
64
56
Total channels
160
128
96
64
Table S1:
Feature pyramids.
DINOv3 layer (of 24, counted from 0) and channels at each level. Every context level outputs 256 channels for
𝐡
0
\mathbf{h}^{0}
and 768 for
𝐜
\mathbf{c}
.
A.2
Correlation kernel
We implement a new CUDA kernel for the correlation lookup. It returns the same values as the RAFT kernel
and is 13–25
×
\times
faster (
Tab.
S2
).
The lookup.
For each pixel, a lookup computes the correlation between its frame-1 feature and the frame-2
features on a
9
×
9
9\times 9
grid (radius 4) around its current match. This is done on the frame-2
feature map and on its
2
×
2
2\times 2
average-pooled version. The decoder makes one lookup per iteration,
so one forward pass with
4
,
5
,
5
,
6
4,5,5,6
iterations makes 20 lookups.
The RAFT kernel.
RAFT
[
53
]
and MS-RAFT-3D
[
50
]
use the same CUDA kernel. In it,
every pixel reads its own
9
×
9
9\times 9
window from GPU global memory. Neighboring pixels have nearby
matches, so their windows overlap, and the same frame-2 features are read from slow global memory
many times.
Foundational correlation kernel.
FoundationFlow processes a tile of
4
×
8
4\times 8
pixels together. It loads the frame-2 features that the
tile needs into fast on-chip memory once, and every pixel of the tile reads its window from there.
If the matches of a tile are too far apart to fit, the tile reads from global memory as before. The
lookups match the RAFT kernel, and the lookups and gradients match a double-precision computation, up
to floating-point rounding.
Speed.
Table
S2
compares the two kernels on an RTX 6000 Ada with a smooth synthetic flow field.
The worst case for our kernel is a random match for every pixel, where it is still 3.7
×
\times
faster. All MS-RAFT-3D runs in this paper also use our kernel, so the runtime comparison in
Fig.
6
compares the architectures and not the correlation code.
Setting
Pass
RAFT
Ours
Speed-up
KITTI,
1248
×
304
1248{\times}304
fwd
80.1
3.2
25.2
×
25.2\times
Spring,
1920
×
1088
1920{\times}1088
fwd
254.5
17.2
14.8
×
14.8\times
Training,
8
×
768
×
352
8{\times}768{\times}352
fwd
260.5
17.3
15.1
×
15.1\times
fwd + bwd
1010.1
77.2
13.1
×
13.1\times
Random matches,
fwd
105.2
28.7
3.7
×
3.7\times
1248
×
304
1248{\times}304
fwd + bwd
344.1
61.8
5.6
×
5.6\times
Table S2:
Correlation kernel speed.
Time in ms for all 20 lookups of one decoder pass
(
4
,
5
,
5
,
6
4,5,5,6
iterations) on an RTX 6000 Ada. “RAFT” is the released RAFT kernel. “Training” is a
batch of eight crops.
A.3
Camera-motion fusion
In this section, we detail the training-free camera-motion fusion of
Sec.
3.5
.
Method.
Each pixel has two estimates of the inverse-depth change. The network’s estimate
Δ
​
ρ
^
\widehat{\Delta\rho}
follows the frame-2 depth
D
2
D_{2}
, so it inherits the errors of
D
2
D_{2}
. The camera
estimate
Δ
​
ρ
cam
\Delta\rho^{\mathrm{cam}}
is the change the pixel would have if only the camera moved. It
uses only
D
1
D_{1}
and the camera motion, so it is exact for static pixels but wrong for moving ones. The
flow tells the two apart, since a static pixel moves in the image exactly as the camera motion
predicts. The fusion therefore takes the camera estimate where the flow agrees with the camera
motion, and keeps the network’s estimate elsewhere. The optical flow itself is not changed.
Step 1. Camera motion.
We fit one rigid camera motion
(
R
,
𝐭
)
(R,\mathbf{t})
to the network’s final flow and
D
1
D_{1}
. This is the robust
Gauss–Newton fit of
Sec.
3.3
, with the Geman–McClure
weight
[
13
,
3
]
, run at full resolution for 25 steps. Pixels that move on
their own get a low inlier weight
w
w
and do not affect the fit. The fit of
Eq.
4
also compares the motion with the inverse depth
ρ
1
+
Δ
​
ρ
^
\rho_{1}+\widehat{\Delta\rho}
, which is the value the
fusion corrects. We set the weight of that term to
λ
=
10
−
4
\lambda=10^{-4}
instead of 0.1, so the final fit
depends almost only on the flow and
D
1
D_{1}
. Gauss–Newton started from zero motion can miss large
rotations, such as those of a head-worn camera. We therefore estimate the camera motion in two ways:
with Gauss–Newton from zero motion, and with RANSAC
[
12
]
over
N
=
1,024
N=1{,}024
random three-point rigid alignments
[
56
]
, whose best alignment is then refined
with Gauss–Newton. We keep the estimate that explains the most pixels.
Step 2. Camera estimates.
Each pixel
𝐱
\mathbf{x}
is back-projected with
D
1
D_{1}
and moved by the camera motion,
𝐗
′
=
R
​
D
1
​
(
𝐱
)
​
K
−
1
​
𝐱
~
+
𝐭
\mathbf{X}^{\prime}=R\,D_{1}(\mathbf{x})K^{-1}\tilde{\mathbf{x}}+\mathbf{t}
. This yields the camera estimate
Δ
​
ρ
cam
=
1
/
Z
′
−
ρ
1
\Delta\rho^{\mathrm{cam}}=1/Z^{\prime}-\rho_{1}
, where
Z
′
Z^{\prime}
is the depth of
𝐗
′
\mathbf{X}^{\prime}
, and the camera flow
𝐟
u
​
v
cam
=
π
⁡
(
𝐗
′
)
−
𝐱
\mathbf{f}^{\mathrm{cam}}_{uv}=\pi(\mathbf{X}^{\prime})-\mathbf{x}
. The difference between the network’s flow and the
camera flow,
𝐞
f
=
𝐟
u
​
v
−
𝐟
u
​
v
cam
\mathbf{e}_{f}=\mathbf{f}_{uv}-\mathbf{f}^{\mathrm{cam}}_{uv}
, measures how much the pixel moves on its own.
Step 3. Soft switch.
The fused value switches softly between the two estimates,
Δ
​
ρ
fused
=
Δ
​
ρ
^
+
κ
⁡
(
Δ
​
ρ
cam
−
Δ
​
ρ
^
)
,
κ
=
v
v
+
b
2
.
\Delta\rho^{\mathrm{fused}}=\widehat{\Delta\rho}+\kappa\,\big(\Delta\rho^{\mathrm{cam}}-\widehat{\Delta\rho}\big),\qquad\kappa=\frac{v}{v+b^{2}}.
(S1)
A pixel with
κ
≈
1
\kappa\approx 1
takes the camera estimate, and a pixel with
κ
≈
0
\kappa\approx 0
keeps the
network’s estimate. The weight compares the error variances of the two estimates.
v
v
is the
error variance of the network’s estimate.
It is one number per image pair, measured on the
background pixels
, which are the pixels with
valid depth whose match lies inside the image and whose inlier weight is
w
>
0.5
w>0.5
. On these pixels both
estimates should agree, so
v
v
is the squared spread of
Δ
​
ρ
^
−
Δ
​
ρ
cam
\widehat{\Delta\rho}-\Delta\rho^{\mathrm{cam}}
.
b
2
b^{2}
is the error variance of the camera estimate. It comes from the pixel’s own motion, expressed
as a change of inverse depth,
b
2
=
ρ
1
2
2
​
f
2
​
max
⁡
(
‖
𝐞
f
‖
2
−
2
​
σ
f
2
,
0
)
,
b^{2}=\frac{\rho_{1}^{2}}{2f^{2}}\max\big(\|\mathbf{e}_{f}\|^{2}-2\sigma_{f}^{2},\ 0\big),
(S2)
where
f
f
is the focal length in pixels and
σ
f
\sigma_{f}
is the standard deviation of the flow error in
each of
x
x
and
y
y
, measured on the background pixels. Noise alone makes
‖
𝐞
f
‖
2
\|\mathbf{e}_{f}\|^{2}
about
2
​
σ
f
2
2\sigma_{f}^{2}
, so only the flow difference beyond that shows how far the point moves sideways. We
assume that a moving point moves as much in depth as sideways, and convert this motion to a change of
inverse depth, which leads to
Eq.
S2
. With this choice,
Eq.
S1
weights each estimate by the inverse of its error variance, the usual rule for combining two noisy
estimates
[
2
]
. Both noise levels are measured with the median absolute value,
which moving pixels barely affect, rescaled to a standard deviation
[
47
]
. If a
pixel’s match leaves the image, its flow is not a measurement, and we set
κ
=
w
\kappa=w
.
Empirical study on KITTI.
Table
S3
splits the scored KITTI pixels into the background and the cars, using
KITTI’s object masks. On the background, 79% of the pixels get
κ
>
0.9
\kappa>0.9
and take the camera
estimate. On the cars, which mostly move, 85% of the pixels get
κ
<
0.1
\kappa<0.1
and keep the network’s
estimate. Using the camera estimate everywhere would be wrong on the cars (60% outliers) and worse
than the network even on the background. The fused result is better than both estimates in both
regions.
D2 outliers (%)
Share of pixels
Region
Network
Camera
Fused
κ
>
0.9
\kappa>0.9
κ
<
0.1
\kappa<0.1
Background
3.77
5.31
3.52
79%
3%
Cars
5.78
60.27
5.67
6%
85%
Table S3:
Camera-motion fusion on KITTI
(frames 157–199, final model, shared depth). D2
outliers of the network’s estimate, the camera estimate alone, and the fusion, with the share of
pixels whose weight
κ
\kappa
is near 1 or near 0. Background and cars come from KITTI’s object masks.
Limitations.
The fusion is a heuristic, not an optimal estimator. It detects motion only through the flow, so it
misses motion that does not change the flow. For example, a person walking straight towards the
camera stays at the same place in the image, so their flow matches the camera flow. The fusion then
treats them as static and replaces their depth change with the camera’s. If moving objects cover most of the image, the camera fit can lock onto the wrong motion. The
fusion has no learned parameters.
Appendix B
FFSD details
This section describes how the FoundationFlow Synthetic Dataset (FFSD) is rendered, labeled, and
split. All of it is rendered in Isaac Sim
[
38
]
.
Table
S4
summarizes
its two parts, FFSD-Robotics with three robots and FFSD-Human, and
Tab.
S5
compares FFSD with other synthetic datasets that
provide dense motion labels. To our knowledge, FFSD is the only one with robot manipulation and cameras
mounted on the robot’s head and wrists.
Figure
S1
shows samples with their labels.
FFSD-Robotics
FFSD-Human
Franka
Galbot
AgiBot
Scenes
RoboLab tables
Holodeck rooms
Holodeck rooms
SAGE-10K, IDEAL, MolmoSpaces
Cameras
table (fixed), wrist
head, two wrists, external
head, two wrists
static, follow, egocentric
Frame rate
15 Hz
10 or 20 Hz
10 or 20 Hz
30 Hz
Pair gap
1 frame
0.1, 0.25, 0.5 s
0.1, 0.25, 0.5 s
1 frame
Training episodes
80 (10 tasks)
135 (9 tasks)
50 (10 tasks)
600
Held-out episodes
20 (same tasks)
15 (3 unseen tasks)
6 (2 unseen tasks)
30 (unseen rooms, characters)
Training pairs
39,110
1,388,268
224,438
423,495
Table S4:
FFSD statistics.
Held-out episodes are used only for validation during training.
Galbot and AgiBot episodes each use their own room, so held-out episodes are also in unseen rooms.
Dataset
Content
Size
Depth
Flow
Scene flow
Characters
Robots
Body cam.
FlyingThings3D
[
34
]
rigid objects
21.8K frames
✓
\checkmark
✓
\checkmark
✓
\checkmark
–
–
–
Virtual KITTI 2
[
6
]
cars
21.3K frames
✓
\checkmark
✓
\checkmark
✓
\checkmark
–
–
–
Sintel
[
4
]
characters
1.1K frames
✓
\checkmark
✓
\checkmark
derived
✓
\checkmark
–
–
Spring
[
35
]
characters
5K frames
✓
\checkmark
✓
\checkmark
✓
\checkmark
✓
\checkmark
–
–
Kubric MOVi-F
[
15
]
rigid objects
∼
\sim
234K frames
✓
\checkmark
✓
\checkmark
–
–
–
–
PointOdyssey
[
76
]
people, animals
166K frames
✓
\checkmark
tracks
derived
✓
\checkmark
–
✓
\checkmark
Dynamic Replica
[
20
]
people, animals
145K frames
✓
\checkmark
✓
\checkmark
derived
✓
\checkmark
–
–
FFSD (ours)
robots, objects, people
1.09M frames
✓
\checkmark
✓
\checkmark
✓
\checkmark
✓
\checkmark
✓
\checkmark
✓
\checkmark
Table S5:
FFSD and other synthetic datasets with dense motion labels.
Size is the number of
frames in each dataset’s training split. “Derived” scene flow is not released but can be computed
from depth and flow or 3D tracks. “Body cam.” means cameras on the moving person or robot.
Figure S1
:
FFSD samples with their labels.
Depth: bright is near. Optical flow: white is no
motion. Depth change: blue is toward the camera, red is away. Pixels without a label are white.
FFSD-Robotics.
The Franka arm runs ten pick-and-place tasks of
RoboLab
[
68
]
at a table. We keep failed attempts, since their
motion is labeled just as well. Galbot and AgiBot replay two-handed household demonstrations, such
as putting an apple in a pot or a toy in a box. Each episode is placed in its own room from the
Holodeck-generated scenes of MolmoSpaces
[
23
]
, and only successful episodes are
kept. The cameras that move with the robot follow its joints, so the camera motion is exact.
FFSD-Human.
Kimodo
[
46
]
generates a motion that chains walking,
jogging, and turns. In 501 of the 600 training episodes it includes one acrobatic move, such as a
flip, a cartwheel, or a flying kick. The motion drives one of 598 SDG-SynHuman
characters
[
39
]
in one of 600 rooms (SAGE-10K
[
63
]
,
IDEAL
[
7
]
, and MolmoSpaces). The
static
camera is placed once per episode
where it sees the person well. The
follow
camera moves with the person and keeps them in view
and unoccluded. The
egocentric
camera is mounted on the head and sees at most the person’s own arms.
Ground truth.
Every pair has the rendered depth of both frames, the optical flow, and the
depth of each pixel at its match in frame 2. In FFSD-Robotics everything is rigid. Every pixel
belongs to a part whose pose is known in every frame, as is the camera pose. A pixel’s 3D point moves with its
part, and projecting it into frame 2 yields its flow. This works for any time gap. In FFSD-Human, people are not
rigid, and the renderer’s motion vectors miss the skinning. We therefore find the triangle and the
point on it that each pixel sees, and move that point to its place on the deformed mesh of frame 2.
In both cases a pixel has no label if its match leaves the image or is hidden behind something
in frame 2.
Appendix C
Evaluation benchmarks
For each benchmark, this section describes the source data, the image pairs, the ground truth, and what
is scored, with a figure of one example pair.
Table
S6
summarizes them. Every method
receives the same input depth (
Appendix
D
).
Benchmark
Data
Pairs
Gaps
Input depth
Scored pixels
Main metric
KITTI 2015
real, driving
43
1 frame
FoundationStereo
all with ground truth
SF
Spring
rendered film
90
1 frame
FoundationStereo
all with ground truth
SF
ADT-Flow
real, egocentric
536
33, 100, 200 ms
rendered
static scene, rigid objects
EPE2D
Dynamic Replica
rendered, indoor
600
1, 3, 6 frames
rendered
people and animals
EPE3D
†
Panoptic Studio
real, static camera
1,590
1, 3, 6 frames
MegaSaM, scaled
visible 3D tracks
EPE2D
‡
DROID-Flow
real, robot
355
1, 3, 6 frames
FoundationStereo
moving robot
EPE2D
Table S6:
Evaluation benchmarks.
No benchmark is used in training. Metrics are averaged over scored pixels, except
†
per pair and then per sequence, and
‡
per video.
C.1
Metrics
We use three main metrics, and lower is better for all of them.
EPE2D
(2D end-point error)
measures how far the predicted optical flow lands from the true position in the image, in pixels.
EPE3D
(3D end-point error) measures how far the predicted 3D motion of a surface point is from
its true 3D motion, in millimeters.
SF
(scene-flow outliers) is used on KITTI and Spring. It
is the percentage of pixels where the frame-1 depth, the frame-2 depth, or the optical flow is clearly
wrong. The definitions follow.
Let
𝒫
\mathcal{P}
be the scored pixels
𝐱
\mathbf{x}
of frame 1. At each pixel, the prediction is the
optical flow
𝐟
u
​
v
\mathbf{f}_{uv}
and the inverse-depth change
Δ
​
ρ
\Delta\rho
. Ground-truth values are
marked with
∗
, and
[
⋅
]
[\cdot]
is 1 if the condition holds and 0 otherwise.
Outlier rates (KITTI and Spring).
These follow the KITTI 2015 benchmark
[
36
]
. Depth is compared as disparity, with the
focal length
f
f
and the stereo baseline
B
B
. The three per-pixel errors are
e
D1
\displaystyle e_{\mathrm{D1}}
=
|
δ
1
−
δ
1
∗
|
,
\displaystyle=|\delta_{1}-\delta_{1}^{*}|,
δ
1
\displaystyle\delta_{1}
=
f
​
B
​
ρ
1
,
\displaystyle=fB\,\rho_{1},
(S3)
e
D2
\displaystyle e_{\mathrm{D2}}
=
|
δ
2
−
δ
2
∗
|
,
\displaystyle=|\delta_{2}-\delta_{2}^{*}|,
δ
2
\displaystyle\delta_{2}
=
f
​
B
​
(
ρ
1
+
Δ
​
ρ
)
,
\displaystyle=fB\,(\rho_{1}+\Delta\rho),
e
Fl
\displaystyle e_{\mathrm{Fl}}
=
‖
𝐟
u
​
v
−
𝐟
u
​
v
∗
‖
.
\displaystyle=\|\mathbf{f}_{uv}-\mathbf{f}_{uv}^{*}\|.
δ
2
\delta_{2}
is the disparity of the point after it moves, stored at the frame-1 pixel. A pixel is an
outlier in
k
∈
{
D1
,
D2
,
Fl
}
k\in\{\mathrm{D1},\mathrm{D2},\mathrm{Fl}\}
if
o
k
=
{
[
e
k
>
3
px
∧
e
k
>
0.05
m
k
∗
]
KITTI
,
[
e
k
>
1
px
]
Spring
,
o_{k}=\begin{cases}\big[e_{k}>3\,\mathrm{px}\ \wedge\ e_{k}>0.05\,m_{k}^{*}\big]&\text{KITTI},\\
\big[e_{k}>1\,\mathrm{px}\big]&\text{Spring},\end{cases}
(S4)
where
m
k
∗
m_{k}^{*}
is the ground-truth magnitude,
|
δ
1
∗
|
|\delta_{1}^{*}|
,
|
δ
2
∗
|
|\delta_{2}^{*}|
, or
‖
𝐟
u
​
v
∗
‖
\|\mathbf{f}_{uv}^{*}\|
.
The rates are the percentages of outlier pixels,
k
=
100
|
𝒫
|
​
∑
𝐱
∈
𝒫
o
k
,
SF
=
100
|
𝒫
|
​
∑
𝐱
∈
𝒫
max
⁡
(
o
D1
,
o
D2
,
o
Fl
)
.
k=\frac{100}{|\mathcal{P}|}\sum_{\mathbf{x}\in\mathcal{P}}o_{k},\qquad\mathrm{SF}=\frac{100}{|\mathcal{P}|}\sum_{\mathbf{x}\in\mathcal{P}}\max\big(o_{\mathrm{D1}},o_{\mathrm{D2}},o_{\mathrm{Fl}}\big).
(S5)
SF is the main scene-flow metric. All methods receive the same input depth, so they share the same D1.
Endpoint errors (other benchmarks).
Each pixel is back-projected in frame 1 and, after its motion, in frame 2,
𝐗
=
ρ
1
−
1
​
K
−
1
​
𝐱
~
\mathbf{X}=\rho_{1}^{-1}K^{-1}\tilde{\mathbf{x}}
and
𝐗
′
=
(
ρ
1
+
Δ
​
ρ
)
−
1
​
K
−
1
​
(
𝐱
~
+
𝐟
~
u
​
v
)
\mathbf{X}^{\prime}=(\rho_{1}+\Delta\rho)^{-1}K^{-1}(\tilde{\mathbf{x}}+\tilde{\mathbf{f}}_{uv})
, where
𝐟
~
u
​
v
=
(
𝐟
u
​
v
,
0
)
\tilde{\mathbf{f}}_{uv}=(\mathbf{f}_{uv},0)
. The 3D motion is
Δ
​
𝐗
=
𝐗
′
−
𝐗
\Delta\mathbf{X}=\mathbf{X}^{\prime}-\mathbf{X}
. Then
EPE2D
\displaystyle\mathrm{EPE2D}
=
1
|
𝒫
|
∑
𝐱
∈
𝒫
∥
𝐟
u
​
v
−
𝐟
u
​
v
∗
∥
(
px
)
,
\displaystyle=\frac{1}{|\mathcal{P}|}\sum_{\mathbf{x}\in\mathcal{P}}\|\mathbf{f}_{uv}-\mathbf{f}_{uv}^{*}\|\quad(\mathrm{px}),
(S6)
EPE3D
\displaystyle\mathrm{EPE3D}
=
1
|
𝒫
|
∑
𝐱
∈
𝒫
∥
Δ
𝐗
−
Δ
𝐗
∗
∥
(
mm
)
,
\displaystyle=\frac{1}{|\mathcal{P}|}\sum_{\mathbf{x}\in\mathcal{P}}\|\Delta\mathbf{X}-\Delta\mathbf{X}^{*}\|\quad(\mathrm{mm}),
1 px
\displaystyle\text{1\,px}
=
100
|
𝒫
|
∑
𝐱
∈
𝒫
[
∥
𝐟
u
​
v
−
𝐟
u
​
v
∗
∥
<
1
px
]
.
\displaystyle=\frac{100}{|\mathcal{P}|}\sum_{\mathbf{x}\in\mathcal{P}}\big[\|\mathbf{f}_{uv}-\mathbf{f}_{uv}^{*}\|<1\,\mathrm{px}\big].
Each benchmark’s subsection states which pixels form
𝒫
\mathcal{P}
and whether the mean is taken over
all pixels or first per pair or video.
C.2
KITTI 2015
K
02
K_{02}
(raw sensor)
P
02
rect
P^{\mathrm{rect}}_{02}
(rectified)
Method
D2
Fl
SF
D2
Fl
SF
Δ
\Delta
SF
RAFT-3D
[
54
]
(Things)
11.68
19.80
21.23
11.12
20.04
21.20
−
0.03
-0.03
RAFT-3D (KITTI)
§
3.70
3.83
4.93
3.67
3.84
4.93
0.00
CamLiRAFT
[
30
]
(Things)
7.94
17.99
20.29
7.73
20.70
22.53
+
2.24
+2.24
CamLiRAFT (KITTI)
§
10.97
18.54
21.00
5.09
4.21
7.83
−
13.17
\mathbf{-13.17}
MS-RAFT-3D
[
50
]
(Things)
9.49
12.72
13.85
9.73
13.47
14.59
+
0.74
+0.74
MS-RAFT-3D (KITTI)
§
3.78
3.76
4.93
3.75
3.80
4.92
−
0.01
-0.01
MS-RAFT-3D (Spring)
9.52
13.04
14.16
10.07
14.55
15.75
+
1.59
+1.59
FoundationFlow (ZeroMSF depth)
7.35
10.62
13.75
7.60
11.32
14.24
+
0.49
+0.49
FoundationFlow (DA3 depth)
4.99
12.23
14.14
4.57
12.03
13.63
−
0.51
-0.51
FoundationFlow (zero-shot)
3.88
4.27
5.55
3.87
4.23
5.51
−
0.04
-0.04
Table S7:
KITTI under the two camera matrices
(outlier rates in %, frames 157–199, frozen
FoundationStereo depth). D1 is shared by all methods (2.83%) and omitted.
Δ
\Delta
SF is green where the
rectified matrix improves SF and red where it worsens it.
§
marks checkpoints fine-tuned on KITTI.
What it tests.
Real driving from a moving car. The motion is large and mostly rigid. It is
dominated by the camera motion, and other cars move on their own.
Pairs.
The 200 public training pairs of KITTI 2015
[
36
]
have sparse
ground truth for disparity at both frames and for optical flow, from LiDAR. The test set can only be
scored by the benchmark server, so we evaluate on training frames 157–199. No KITTI frame is used
in training.
Input.
Depth for both frames comes from frozen FoundationStereo
[
61
]
run on the full-resolution stereo pair. The top 80 image rows, which are mostly sky, are not scored.
Each method runs on the full frame or on the frame without these rows (
Tab.
S8
). Every method receives the rectified camera matrix
P
02
rect
P^{\mathrm{rect}}_{02}
, as explained at the end of this subsection.
Metrics.
We report D1, D2, Fl, and SF (
Sec.
C.1
) over all pixels with
ground truth. The main metric is SF. Pixels whose ground-truth match lies outside
the next image are also scored. They are common near the image borders of a car driving forward
(
Fig.
S2
). These numbers are on our validation frames, not the official test set.
Figure S2
:
KITTI 2015.
(a) The top 80 rows, mostly sky, are not scored. (b) Ground truth is sparse. It comes from LiDAR points, with fitted car models on vehicles. (c) On this pair, 26% of the scored pixels have an endpoint outside the next frame, mostly at the borders as the car drives forward.
Camera matrix.
The KITTI 2015 scene-flow images are rectified, and their camera matrix is
P
02
rect
P^{\mathrm{rect}}_{02}
.
Each calibration file also lists
K
02
K_{02}
, the matrix of the raw sensor image before rectification,
which does not describe these images.
The KITTI loader of RAFT-3D
[
54
]
, also used by MS-RAFT-3D
[
50
]
,
reads
K
02
K_{02}
, and their KITTI checkpoints were fine-tuned with it. CamLiRAFT
[
30
]
reads
P
02
rect
P^{\mathrm{rect}}_{02}
. We use
P
02
rect
P^{\mathrm{rect}}_{02}
for every method, because it is the correct
matrix for these images.
Effect of the camera matrix.
With
K
02
K_{02}
, the focal length is about a third too long, so the 3D points are too far away and the
camera motion is no longer exactly rigid.
Table
S7
runs every method that uses the
camera matrix with both matrices. Only CamLiRAFT fine-tuned on KITTI, which was trained with
P
02
rect
P^{\mathrm{rect}}_{02}
, changes much: its SF drops from 21% to 8% with the correct matrix. FoundationFlow is
almost unaffected.
C.3
Spring
What it tests.
Fine detail at high resolution, such as thin structures, hair, and non-rigid
characters in a rendered film. Outliers are counted at a 1 px threshold.
Pairs.
Spring
[
35
]
is a rendered animation at
1920
×
1080
1920\times 1080
pixels
with ground truth at twice that resolution. Its test ground truth is not public, so we evaluate on
nine training scenes,
1
1
1
Scenes 12, 15, 17, 24, 26, 27, 32, 39, and 44.
with ten evenly
spaced frames per scene. We score the left-camera forward flow, the ground truth that is publicly available. No
Spring frame is used in training.
Input.
Depth for both frames comes from frozen FoundationStereo run at half resolution.
The disparity is resized back to
1920
×
1080
1920\times 1080
and multiplied by two. Methods run at full
resolution, except the resized inputs of
Tab.
S8
.
Metrics.
D1, D2, Fl, and SF as for KITTI, with Spring’s 1 px threshold. We score at image
resolution, using every second ground-truth sample in each direction. The benchmark server scores
all ground-truth samples on the test scenes, so our numbers cannot be compared with the Spring
leaderboard. The main metric is SF. Because every method receives the same input disparity, all share
the same D1, and SF can never be lower than D1 (
Fig.
S3
).
Figure S3
:
Spring.
(b) The shared input depth from frozen FoundationStereo. (c) Its D1 outliers (
>
1
>1
px against the ground-truth disparity), 23% of pixels on this dark, fast shot. Every method inherits them, so SF cannot fall below D1.
C.4
ADT-Flow
What it tests.
Egocentric indoor video. A head-worn camera moves through cluttered
rooms while people handle objects. The benchmark has exact ground truth for rigid objects and the static scene
over time gaps of up to 200 ms.
Pairs.
ADT-Flow is built from Aria Digital Twin
[
41
]
(
Sec.
4
). It uses
seven recordings, all in the same digital-twin scene. FoundationFlow is never trained on ADT, so ADT-Flow is out of distribution for it.
Filtering wrong human labels.
The people in ADT move with a body model driven by the
motion-capture skeleton. In some frames this pose is clearly wrong, mostly for arms and hands close
to the camera, so the labeled flow of the person does not follow the image. We warp frame 2 with the
ground-truth flow and remove a pair if the person still differs much more from frame 1 than the
rigid pixels do, or more than without warping. We also remove pairs in which people cover a large
part of the image. The whole pair is removed, including its rigid pixels. This leaves 536 of the 630
pairs.
Corrections to the raw data.
The raw ADT data also needs four fixes, or the ground truth is
silently wrong. We keep a pair only if its ground-truth samples are within 5 ms of the image times.
We rotate the camera pose together with the images, which are stored rotated by
90
∘
90^{\circ}
. We use the
depth and segmentation maps that include people, and we treat zero depth as missing.
Input and ground truth.
Models receive the rendered depth of both frames. The static
scene and the rigid objects move by their recorded pose change, so their ground-truth flow is exact
up to the accuracy of the digital twin. A pixel is valid only if its match lands on the same object
and its depth agrees with the rendered frame-2 depth within
max
⁡
(
3
​
cm
,
2
%
)
\max(3\,\text{cm},2\%)
. This removes
matches that are hidden in frame 2.
Accuracy.
We check the ground truth with brightness constancy, which does not use the
digital twin. Warping frame 2 with the ground-truth flow removes about half of the intensity change
on the static scene and on rigid objects, but only a third on people, whose labels come from the less
precise motion-capture skeleton. Adding known errors to the rigid ground truth gives the same drop at
about 1.3 px, which we take as the error of the human labels.
Metrics.
The main metric is EPE2D on the rigid pixels (static scene and rigid objects),
averaged over all valid rigid pixels, with EPE3D and the share of pixels within 1 px. Because
of the 1.3 px label error, the human region is reported only as a diagnostic (
Fig.
S4
).
Figure S4
:
ADT-Flow.
(b) The regions of one pair. The static scene and moving objects form the scored rigid region, with flow exact up to the digital-twin fit. People have less precise labels from the motion-capture skeleton and are only a diagnostic. Pixels whose match is hidden or on another object are rejected. (c) Ground-truth flow, here dominated by the head-mounted camera’s motion.
C.5
Dynamic Replica
What it tests.
Non-rigid motion of people and animals with exact input depth, so the 3D
error measures the motion estimate and not the depth error.
Pairs.
Dynamic Replica
[
20
]
renders animated people and animals
in indoor scenes, seen from a moving camera. We use all 20 left-camera sequences of its
valid
split, with ten evenly spaced first frames per sequence and gap, not selected by
motion. None of our training data contains Dynamic Replica.
Ground truth.
For static pixels, we back-project the rendered depth and move the points
with the ground-truth camera poses. For pixels on a character, we add the 3D motion of the nearby
mesh vertices, spread smoothly over the character. At gap 1, this ground truth agrees with the
renderer’s own optical flow to under 0.1 px (median). A pixel is scored only if its match is visible
in frame 2 and it is not on an object boundary or a depth discontinuity.
Input and metrics.
Models receive the rendered depth of both frames at
1280
×
720
1280\times 720
. The
main metric is EPE3D on dynamic pixels, averaged first per pair and then per sequence, so that long
sequences do not dominate. EPE2D and the share within 1 px are reported on the same pixels
(
Fig.
S5
).
Figure S5
:
Dynamic Replica.
(b) Ground-truth flow. The static scene moves with the camera, and the man and the sheep move with their mesh vertices. (c) Dynamic pixels are scored. Thin bands at instance boundaries and depth discontinuities are rejected.
C.6
Panoptic Studio
What it tests.
Real non-rigid human motion seen by a static camera, with input depth from
a monocular depth estimator instead of a sensor or a renderer.
Pairs.
We use all 106 Panoptic Studio
[
19
]
videos of the
TAPVid-3D
[
24
]
full split, filmed by static cameras in a multi-camera dome,
with five evenly spaced first frames per video and gap. None of our training data contains Panoptic
Studio.
Ground truth.
TAPVid-3D provides 3D point tracks reconstructed from the many cameras of
the dome. The ground-truth scene flow is the change of each 3D track point between the two frames,
and the optical flow is the change of its projection. We score only points that are visible and
inside the image in both frames.
Input and metrics.
No depth sensor or rendering is available, so models receive
MegaSaM
[
27
]
depth. It is scaled once per video by the median ratio of track depth to
MegaSaM depth. The main metric is EPE2D, averaged per video, which does not depend on this scale.
EPE3D depends on it and is reported as well (
Fig.
S6
).
Figure S6
:
Panoptic Studio.
(b) Input depth is MegaSaM, scaled once per video. (c) Scored points are the tracks visible in both frames, drawn from frame 1 to frame 2 and colored by motion. The 244 tracks of this pair cover only the person.
C.7
DROID-Flow
DROID-Flow is a real-robot benchmark built from DROID
[
22
]
, a manipulation
dataset recorded with a Franka arm in many labs. It tests the motion of an articulated arm at close
range, with motion blur and camera setups that differ between labs. The ground truth of the robot comes
from its measured joint states and the calibrated cameras, not from the images, so it does not depend
on any evaluated method. No evaluated model is trained on DROID.
Episodes and pairs.
Each DROID episode has two external stereo cameras and a stereo camera on the wrist, with joint states
and DROID’s camera calibration. We use successful episodes whose calibration matches the robot in the
image well, with one episode per scene and at most 15 per lab, excluding the episodes used to develop
the pipeline. This leaves 61 episodes from 9 labs. For each external camera, we form up to one pair per gap,
starting at a random frame where the robot moves visibly.
Ground truth.
We pose the Franka FR3 arm and Robotiq 2F-85 gripper of MuJoCo Menagerie
[
71
]
with MuJoCo
[
55
]
at the measured joint states, interpolated to each image’s capture
time. The wrist ZED Mini is modeled as a box of its datasheet size. Each robot pixel of frame 1 is
ray-cast onto the posed mesh, and the mesh point it hits is moved to its pose at frame 2. Its projection
determines the 2D flow, and its depth the depth change. The mount of the wrist camera is not modeled,
so wrist-camera pixels are labeled with SAM 2
[
45
]
masks, or with the box when the
mask’s size is implausible (23% of pairs), and move rigidly with the gripper. The static scene has zero motion (
Fig.
S7
).
Figure S7
:
Robot model aligned to a DROID-Flow frame.
The arm, gripper, and wrist ZED Mini
are posed at the measured joint states and the frame’s capture time, and ray-cast through the
calibrated camera (b). The zoom (c) shows the wrist camera box and its SAM 2 mask, which label the
wrist camera. On robot pixels, the model depth differs from FoundationStereo depth by a median of
4.5 mm, and by 2.4 mm on the wrist camera (d). (e) The same posed mesh from another viewpoint.
Depth.
Depth for both frames comes from frozen FoundationStereo
[
61
]
on the rectified
stereo pair, with the camera’s factory baseline. It is the input of every method and the reference for
the checks below.
Valid pixels and pairs.
A robot pixel is scored only if its model depth agrees with the stereo depth, within
max
⁡
(
2
​
cm
,
2
%
)
\max(2\,\text{cm},2\%)
, and its frame-2 match is inside the image and visible. A background pixel
is scored only if its intensity and depth stay the same, which rejects objects moved by the robot or a
person, and if it is away from the robot, which excludes the unmodeled mount and cables. Of the robot
pixels, 82% pass (
Fig.
S8
). We drop pairs whose camera calibration disagrees
with stereo on the robot or that have too few valid moving robot pixels, which leaves 355 of 360.
Figure S8
:
DROID-Flow validity.
(b) Rejected pixels by check, on the pair of
Fig.
S7
. The checks reject the band around the robot that covers the unmodeled mount and cables, background whose intensity or depth changes, robot pixels whose model depth disagrees with stereo, and matches that are hidden or outside the image. (c) Ground-truth flow on valid robot pixels, with the scored moving region outlined.
Accuracy.
Real video has no independent scene-flow ground truth, so we check ours in three ways:
•
The robot model’s depth agrees with the stereo depth to about 6 mm (median).
•
Warping frame 2 with the ground-truth flow removes about two thirds of the intensity change on
moving robot pixels. The rest includes reflections, motion blur, and image noise.
•
Four methods of different design (FoundationFlow, UFM, WAFT, and SEA-RAFT) agree with each other to
about half a pixel, and their median agrees with the ground truth to about 1.2 px.
We therefore treat differences between methods below about half a pixel as ties. The remaining
error sources are calibration error, the rolling shutter, and the unmodeled wrist mount.
Metrics.
The scored region is the robot, wrist camera included, on valid pixels that move at least 2 pixels.
We report EPE2D, EPE3D, and the share within 1 px, averaged over all scored pixels. The robot
moves by roughly 10, 30, and 50 pixels at the three gaps (median of each pair’s largest motion).
Appendix D
Baseline evaluation details
KITTI
Spring
ADT-Flow
Dyn. Replica
Panoptic
DROID-Flow
Variant
SF (%)
SF-1px (%)
EPE2D (px)
EPE3D (mm)
EPE2D (px)
EPE2D (px)
ZeroMSF
demo resize
512
×
384
512{\times}384
(rule)
62.31
56.96
5.921
21.71
3.813
8.204
demo resize
512
×
384
512{\times}384
, cropped
70.35
–
–
–
–
–
aspect, long side 512
73.52
53.12
8.205
21.64
4.347
–
aspect, long side 768
88.91
88.25
–
–
–
–
aspect, long side 1024
97.42
99.87
–
–
–
–
aspect, native resolution
97.01
99.99
–
–
–
–
Any4D
long side 518 (rule), images
70.64
93.49
3.924
17.28
4.908
15.458
long side 518, + rays
74.88
96.89
3.198
19.45
4.772
15.570
long side 518, + rays + depth
–
98.27
14.883
20.17
4.484
17.577
long side 770, images
71.33
95.58
–
–
–
–
long side 1022, images
78.89
95.32
–
–
–
–
native resolution, images
83.20
98.99
–
–
–
–
WAFT + depth
full frame
25.15
–
–
–
–
–
cropped
26.18
–
–
–
–
–
SEA-RAFT + depth
native resolution
25.43
18.14
1.628
3.81
1.556
7.455
half resolution
34.41
17.36
1.609
7.21
1.952
4.419
native resolution, cropped
25.76
–
–
–
–
–
half resolution, cropped
34.51
–
–
–
–
–
UFM + depth
UFM-Refine
23.98
19.58
1.071
9.01
1.387
2.680
UFM-Refine-980
24.42
15.98
0.987
4.42
1.684
2.422
UFM-Refine
, cropped
23.66
–
–
–
–
–
UFM-Refine-980
, cropped
23.94
–
–
–
–
–
CamLiRAFT (Things)
median depth 15 m
22.78
53.42
2.861
5.62
1.689
5.890
metric depth
22.53
73.44
7.121
10.67
1.985
17.128
CamLiRAFT (KITTI)
median depth 15 m
7.85
62.81
4.318
13.99
2.976
11.579
metric depth
7.83
80.15
6.098
15.66
3.491
18.898
Table S8:
Input variants
of the external baselines. “(rule)” marks the one resize rule that
ZeroMSF and Any4D use on every benchmark. Bold marks the values reported in
Tab.
2
. Each
column is the benchmark’s main metric, and lower is better. “Cropped” is the benchmark’s prepared input
(KITTI without its top 80 rows). “Full frame” runs on the whole image and removes those rows
afterwards. Spring numbers are on our validation scenes, not the official test set. Cropped and
full-frame variants apply only to KITTI, and resolution sweeps were run on KITTI and Spring. A dash
means not applicable or not run (
Appendix
D
).
This section describes how every row of
Tab.
2
was produced, so that each number can be
reproduced.
One evaluation script for every method.
External methods are scored by the same benchmark scripts as FoundationFlow, not by a reimplementation. For
each benchmark, we first record every pair exactly as the script prepares it for our model (images
after the benchmark’s crop, intrinsics, and pair order). We then run the external method on these
pairs in its own released environment, and feed its saved output back through the unchanged script.
The pairs, valid pixels, input depth, and metrics are therefore identical for all rows. We use only
released weights and only the metrics each benchmark defines.
Shared input depth.
On each benchmark, every method receives the same depth. It is frozen FoundationStereo on KITTI,
Spring, and DROID-Flow, rendered depth on ADT-Flow and Dynamic Replica, and MegaSaM, scaled per
video, on Panoptic Studio. A method’s 3D flow is computed from its 2D flow and its inverse-depth change
Δ
​
ρ
\Delta\rho
on this depth, exactly as for FoundationFlow.
Input variants.
ZeroMSF and Any4D run on resized images, with one resize rule on all benchmarks. On KITTI and Spring,
both are most accurate at their training resolution and mostly worse at larger input sizes
(
Tab.
S8
). For ZeroMSF we use its demo resize to
512
×
384
512{\times}384
, which is better than
an aspect-preserving resize on three of five benchmarks. Other input choices are made per benchmark by
its main metric. These are SEA-RAFT’s resolution, UFM’s checkpoint, CamLiRAFT’s depth scaling, Any4D’s
optional inputs, and, on KITTI, the full frame or the crop. Two cells of
Tab.
S8
are not run. ZeroMSF’s aspect-preserving resize on DROID-Flow cannot change a
reported number, since ZeroMSF always uses the demo resize. Any4D with rays and depth on KITTI is
unlikely to help, since rays already make it worse there and adding depth made it worse again on four
of five benchmarks.
Runtime.
Figure
6
times the forward pass and the conversion to 3D flow, with
inputs already on the GPU, on five KITTI and five Spring pairs at full resolution. We report the median
over 25 calls on KITTI and 15 on Spring, after warm-up. Peak memory includes the weights. The stages of
FoundationFlow are timed in separate calls, and their shares are scaled to the total time.
D.1
MS-RAFT-3D
We evaluate the three released checkpoints of MS-RAFT-3D
[
50
]
, trained on
FlyingThings3D, KITTI, and Spring. They run with their released update operator, a dense SE(3) field
with bi-Laplacian smoothing, and their iteration schedule of
4
,
5
,
5
,
6
4,5,5,6
. On
KITTI, depth is passed as
0.1
​
f
x
/
d
0.1f_{x}/d
for disparity
d
d
, as in its own code. The released KITTI and Spring checkpoints were fine-tuned on all KITTI and Spring training
data, which includes our validation frames and scenes, so their KITTI and Spring results are marked
as trained on the evaluation data.
D.2
RAFT-3D
We evaluate RAFT-3D
[
54
]
with its released FlyingThings3D (bi-Laplacian) and KITTI
checkpoints. It runs 16 iterations as in its own evaluation, at native resolution padded to a multiple
of 8, with the shared depth in the same units as for MS-RAFT-3D. Its bi-Laplacian smoothing is solved on the GPU instead of
with the CPU solver CHOLMOD. Optical flow and depth change are computed from its estimated per-pixel
SE(3) motion. The KITTI checkpoint was fine-tuned on KITTI training data that includes our validation
frames.
D.3
CamLiRAFT
We evaluate CamLiRAFT
[
30
]
with its released FlyingThings3D and KITTI checkpoints.
It runs 20 iterations on images at native resolution. Its point clouds are computed from the shared depth
and the benchmark intrinsics, with 8,192 random points per frame, all closer than
35 m. Its 3D flow is interpolated to every pixel from the three nearest points, weighted by inverse
distance, and its depth ratio is applied to the shared depth as for ZeroMSF. Depth is passed either
in meters or scaled so that the median frame-1 depth is 15 m, within the 5–35 m range its authors recommend. Metric depth
is better on KITTI and the median scaling on the other benchmarks (
Tab.
S8
). The
KITTI checkpoint was fine-tuned on KITTI training data that includes our validation frames.
D.4
WAFT + depth
We evaluate WAFT
[
59
]
with its Depth Anything V2 backbone and its released zero-shot
checkpoint, trained on FlyingChairs and FlyingThings3D. It runs with its own inference code and
released settings, without tiling. Its Spring checkpoint was trained on Spring scenes that include our validation scenes,
so we do not use it. Its optical flow
𝐟
\mathbf{f}
is converted to scene flow with the shared depth,
Δ
​
ρ
​
(
𝐱
)
=
ρ
2
​
(
𝐱
+
𝐟
⁡
(
𝐱
)
)
−
ρ
1
​
(
𝐱
)
,
\Delta\rho(\mathbf{x})=\rho_{2}\big(\mathbf{x}+\mathbf{f}(\mathbf{x})\big)-\rho_{1}(\mathbf{x}),
(S7)
with
ρ
2
\rho_{2}
sampled bilinearly, and
Δ
​
ρ
=
0
\Delta\rho=0
where the match leaves the image or lands on
invalid depth. On KITTI, WAFT is more accurate on the full frame, with the top 80 rows removed after
inference (SF 25.15%, against 26.18% on the cropped input).
D.5
SEA-RAFT + depth
We evaluate SEA-RAFT
[
60
]
with its zero-shot checkpoint
Tartan-C-T432x960-M
, trained on TartanAir, FlyingChairs, and FlyingThings3D. Its other checkpoints are fine-tuned on KITTI or Spring
training data and are not used. It runs with its released inference settings (four iterations), at
native resolution or, as in its own Spring evaluation, at half resolution. Native resolution is
better on KITTI, Dynamic Replica, and Panoptic Studio, and half resolution on Spring, ADT-Flow, and
DROID-Flow (
Tab.
S8
). Its optical flow is converted to scene flow with the shared depth,
as for WAFT.
D.6
UFM + depth
We evaluate UFM
[
75
]
with its released
UFM-Refine
and
UFM-Refine-980
checkpoints, which resize the input internally to
560
×
420
560{\times}420
and
980
×
644
980{\times}644
and return flow at the input
resolution.
UFM-Refine-980
is better on Spring, ADT-Flow, Dynamic Replica, and DROID-Flow, and
UFM-Refine
on KITTI (on the cropped input) and Panoptic Studio (
Tab.
S8
). Its
optical flow is converted to scene flow with the shared depth, as for WAFT.
Figure S9
:
Failure cases.
Blue: the point comes closer. Red: it moves away. (a–d) Fast
camera motion with motion blur. (e–h) Reflections on water. (c, g) Depth change implied by the
input depth (grey: no match in frame 2). (d, h) Depth change predicted by FoundationFlow. The color range
is
±
20
%
\pm 20\%
in (c, d) and
±
2
%
\pm 2\%
in (g, h). (i–l) A KITTI pair with Depth Anything 3 depth.
(j) Error of its depth change, from accurate (dark) to 5% or more (light). (k, l) Flow outliers
with stereo depth and with Depth Anything 3 depth.
D.7
ZeroMSF
We evaluate ZeroMSF
[
28
]
with its released checkpoint
adap_241106
, run in its
own environment.
It is a monocular method. From two images it predicts the frame-1 points
X
1
X_{1}
and their 3D motion
F
F
,
up to an unknown scale.
•
Input.
ZeroMSF’s demo preprocessing, which resizes the whole image to
512
×
384
512\times 384
, on
every benchmark. Aspect-preserving resizes with a long side of 512, 768, or 1024 pixels, or the
native resolution, rounded to multiples of 16, are compared in
Tab.
S8
. Outputs are
upsampled bilinearly to the input resolution.
•
Optical flow.
ZeroMSF’s own conversion, which projects
X
1
X_{1}
and
X
1
+
F
X_{1}+F
with the focal
length the network predicts. The true intrinsics would distort the flow, because the image is
resized differently along the two axes.
•
Depth change.
The depth ratio
z
1
/
z
fwd
z_{1}/z_{\mathrm{fwd}}
, where
z
1
z_{1}
is the depth of
X
1
X_{1}
and
z
fwd
z_{\mathrm{fwd}}
that of
X
1
+
F
X_{1}+F
, does not depend on the unknown scale. We apply it to the shared
depth,
Δ
​
ρ
=
ρ
1
​
(
z
1
/
z
fwd
−
1
)
\Delta\rho=\rho_{1}\,(z_{1}/z_{\mathrm{fwd}}-1)
, so that ZeroMSF and FoundationFlow use the same
metric depth.
Unlike FoundationFlow, ZeroMSF was trained on SHIFT, Dynamic Replica, Spring, VKITTI2, Kubric, and PointOdyssey. Our
Spring scenes come from Spring’s training split, so its Spring results may include training data. Our
Dynamic Replica pairs come from the
valid
split of a dataset it trains on. Both are marked in
Tab.
2
.
ZeroMSF with its own depth.
To check that the shared depth does not put ZeroMSF at a disadvantage, we also score it on KITTI with
its own predicted depth, aligned per pair to the ground truth with ZeroMSF’s own median rule. FoundationFlow receives the same depth.
ZeroMSF reaches SF 66.1% and FoundationFlow 23.3% (D2 26.9 vs. 18.0%, Fl 61.1 vs. 11.5%).
D.8
Any4D
We evaluate Any4D
[
21
]
with its released checkpoint
any4d_4v_combined
, run
in its own environment. The two frames form a two-view input, with frame 1 as the reference view. It predicts the
frame-1 points, the pose of camera 2, and the scene flow from frame 1 to frame 2, all in the frame-1
camera coordinates.
•
Input.
Images resized to a long side of 518 pixels, its training resolution. Larger
sizes are compared in
Tab.
S8
. Any4D accepts images only, images with ray directions
from the benchmark intrinsics, or both of these with the shared depth. Since the benchmarks store
depth in different units, we pass it as non-metric depth and use only outputs that do not depend on
scale.
•
Optical flow.
The frame-1 points are moved by the scene flow and transformed into
camera 2 with the predicted pose. The flow is the difference between their projections before and
after the motion, both with the intrinsics Any4D predicts, as for ZeroMSF.
•
Depth change.
The ratio of the frame-1 depth to the depth of the moved point in camera 2,
applied to the shared depth as for ZeroMSF.
Any4D was trained on VKITTI2, Waymo, Kubric, Dynamic Replica, and PointOdyssey, among others, so
Dynamic Replica is in its training data. Most of its error comes from its scene flow, not its pose.
On a static camera of FFSD-Robotics, replacing its predicted pose by the true pose lowers the EPE2D of Any4D with rays only
from 0.74 to 0.64 px.
D.9
FoundationFlow
We use one checkpoint for all benchmarks. It runs the trained schedule of
4
,
5
,
5
,
6
4,5,5,6
recurrent
iterations at strides
16
,
8
,
4
,
2
16,8,4,2
, followed by the camera-motion fusion of
Sec.
3.5
. Inputs are the benchmark’s
prepared images at native resolution (Spring at
1920
×
1080
1920\times 1080
, and KITTI without its top 80 rows). There is no per-benchmark setting, no test-time adaptation, and no scale tuning.
The rows with other depth sources use the same checkpoint and fusion, but feed it predicted depth for
both frames instead of the shared depth. ZeroMSF depth takes frame 1 from its forward pass and frame 2 from a second pass with the frames swapped, rescaled to the first through ZeroMSF’s own correspondences. Depth Anything 3 (DA3)
depth comes from
DA3NESTED-GIANT-LARGE
, run on the two frames together as one two-view input
(RGB only, long side 504, upsampled bilinearly), so that both frames have the same scale. Both depths
are scaled per pair by the median ratio of the benchmark’s frame-1 input depth to the predicted
frame-1 depth, and then scored as for ZeroMSF. DA3 is trained on Aria Digital Twin, so its ADT-Flow
results are marked as in its training data.
Appendix E
Failure cases
Figure
S9
shows three failure cases. In all three, the two input depth maps disagree, so
they imply a depth change that did not happen. FoundationFlow corrects part of this error but not all of
it. Two are DAVIS 2017
[
42
]
videos without ground
truth, with Depth Anything 3
[
29
]
depth estimated over the whole video. The
third is a KITTI pair with ground truth.
Fast motion.
In
Fig.
S9
(a–d), the camera pans quickly to follow the rider, and the background is
blurred. The input depth is wrong on these blurred frames: it shows the static background coming much
closer between the two frames (c). FoundationFlow ignores most of this error, but follows it in some
patches, such as the lower background (d).
Reflections.
In
Fig.
S9
(e–h), the water mirrors the swan. The input depth places the reflection
on the water surface, and its depth change says the water comes much closer (g). FoundationFlow then predicts that the water
below the swan comes closer as much as the swan does (
−
1.1
%
-1.1\%
against
−
0.8
%
-0.8\%
in the median), while
the bank stays still (h). From two frames alone, a reflection looks like a real surface.
Predicted depth on KITTI.
Figure
S9
(i–l) runs one KITTI pair twice: with stereo depth, and with Depth Anything 3
depth predicted from the two images. The two predicted depth maps do not agree with each other: the
depth change they imply is off by 2.4% in the median (j), about a sixth of the true change of 15%.
Here the error reaches the flow, not only the depth change. FoundationFlow uses the frame-2 depth to guide
the flow, so a wrong frame-2 depth pulls the flow off the true match. Flow outliers rise from 8.7%
with stereo depth (k) to 28.3% with Depth Anything 3 depth (l), mostly where the depth error is
large and where points leave the frame. The camera-motion fusion corrects only the depth change, not
the flow, so it cannot undo this. Over all 43 KITTI pairs, Fl rises from 4.23% to 12.03%
(
Tab.
S7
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
