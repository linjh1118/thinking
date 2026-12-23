# 官方原文静态文字

来源：https://arxiv.org/html/2609.18685v2

WeaveRL: Weaving Reconstruction into Scene-Aware Fabrics for Perceptive Reinforcement Learning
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
I
Introduction
II
Related Work
Batchable 3D Reconstruction for RL
Environment Representations for Structured Control
Reactive Neural Motion Policies
III
Method
III-A
Parallelized 3D Reconstruction for Batched Environments
III-B
Collision-Dense Manipulation with Scene-Aware Fabrics
IV
Results
IV-A
Batched 3D Reconstruction
Memory and Runtime Performance
Reconstruction Accuracy
IV-B
Manipulation Under Geometric Constraints
IV-B
1
Experimental Setup and Training Strategy
IV-B
2
Baseline Methods
IV-B
3
Teacher Training Evaluation
IV-B
4
Robustness Evaluation
IV-B
5
Real-Robot Deployment Evaluation
IV-B
6
Qualitative Real-Robot Case Studies
IV-B
7
Training Timings Breakdown
V
Future work, Limitations and Conclusion
References
A
Supplemental Material
A-A
Tabletop Reconstruction Dataset
License: CC BY 4.0
arXiv:2609.18685v2 [cs.RO] 03 Nov 2026
WeaveRL: Weaving Reconstruction into Scene-Aware Fabrics for Perceptive Reinforcement Learning
Remo Steiner
*
Vikram Ramasamy
*
David Tingdahl
Sam Mady
Karl Van Wyk
Affiliation:
Nathan Ratliff
,
David Recasens
,
Soha Pouya
,
Tuur Stuyck
,
Alexander Millane
Affiliation:
NVIDIA Corporation. Zurich, Seattle and Santa Clara.
Affiliation:
*Equal Contribution
Abstract
Reinforcement learning allows robots to acquire complex skills, but producing policies for geometrically complex manipulation remains difficult. A promising approach is to learn on top of collision-avoidant controllers, such as geometric fabrics. However, these approaches have relied on static, hand-specified representations of the scene.
Integrating active, online 3D perception into massively parallel RL training has so far been inaccessible.
We introduce a GPU-accelerated method that reconstructs the scene as a collection of surfels across thousands of parallel simulation instances during active rollouts. This lets policies operate over sensor-derived, rather than hand-specified, geometry. On a suite of collision-dense manipulation tasks, our surfel fabrics enable policies to tackle geometrically complex scenes where primitive-based baselines fail, while maintaining sim-to-real transfer. Furthermore, policies learned with a scene-aware fabric are more robust to the introduction of novel geometry at test time, improving collision-free task completion under unseen obstacles from 35% to 61%. We release our reconstruction system, training code and test dataset to spur research in this direction
1
1
1
https://weave-rl.github.io
.
I
Introduction
As robots are deployed into complex, unstructured environments like factories, homes, and hospitals, the ability to reason about scene geometry becomes critical. In recent years, Reinforcement Learning (RL) has produced state-of-the-art results for acquiring complex skills, revolutionizing robotic locomotion. RL is now expanding into complex manipulation tasks, which require vision-based sensing for policies to reason about the world they interact with. Building world representations that are sufficiently efficient for robot learning remains an open question.
The dominant paradigm in perceptive RL is to learn end-to-end visuomotor policies that map raw observations (e.g. pixels or pointclouds) directly to low-level control commands
[
9
,
6
,
14
]
. While flexible, these architectures conflate visual perception, geometric reasoning, and motor control into a single model.
An alternative line of work decouples control from spatial awareness, pairing a higher-level learned policy with structured control frameworks such as geometric fabrics
[
23
]
and explicit environment geometry.
These approaches, however, face significant limitations.
They either represent the world as hand-engineered geometric primitives (e.g., bounding spheres or cuboids) that fail to capture complex, real-world scenes, or consume pre-computed, static environment maps that do not react to changes in the scene.
This presents a trade-off between these two paradigms: rely directly on raw sensor measurements and end-to-end learning, or use an explicit 3D map with limited expressivity and reactivity. In this work, we alleviate this trade-off.
We present a GPU-accelerated reconstruction pipeline designed for batched execution across parallel simulation instances.
By performing reconstruction during active RL rollouts, our method provides explicit, high-fidelity geometric representations of sensed environments that can be used by the policy for collision avoidance, without sacrificing the computational throughput necessary for modern RL.
We demonstrate the efficacy of our approach by extending the DextrAH framework
[
10
,
18
]
and replacing primitive-based world models with our real-time reconstructions.
We show that training time reconstruction is both possible with modest computational costs and that this approach generates policies that extend to complex tasks and are more robust to test time variations.
In summary, our key contributions are:
•
Parallelized, GPU-Accelerated 3D Reconstruction:
A
tensorized surfel reconstruction pipeline, which enables high-throughput mapping across
thousands of parallel environments during active RL rollouts.
•
Reconstruction-in-the-Loop RL System:
To our
knowledge, the first RL framework where policies are trained,
distilled, and deployed using a shared, real-time 3D
reconstruction.
•
Scene-Aware Geometric Fabrics:
We extend the collision-avoidant behavior of geometric fabrics to cluttered scenes by replacing
hand-engineered primitives with dynamic, sensor-derived geometry.
•
Enhanced Policy Robustness and Generalization:
Policies trained with our method are more resilient
to test time variations than baseline methods.
II
Related Work
We present a unified framework that tightly couples a novel, batched 3D reconstruction pipeline with geometric fabrics to train, distill, and deploy manipulation policies over a live spatial representation. Below, we situate our approach within prior work on batchable reconstruction, structured control, and perceptive policies.
Batchable 3D Reconstruction for RL
Constructing a world model from raw sensory inputs at the scale required for RL training remains a fundamental bottleneck, and existing representations address this challenge only partially.
Pointcloud policies
[
28
]
react to a 3D world representation, but only at the current instant, with no memory of what is occluded, leading to surprising limitations in state-of-the-art models
[
21
]
.
Mapping libraries have used surfels
[
25
]
, distance fields
[
11
,
12
]
, pointclouds
[
29
]
, and occupancy grids
[
5
]
to accumulate geometry over time, but were built for deployment: a single robot in a single scene, outside any training loop.
By contrast, our system is batchable across the thousands of environments that RL runs in parallel.
This allows, for the first time, reconstructions to be built and queried online inside large-scale RL training.
Environment Representations for Structured Control
In structured control, a learned policy steers an underlying controller that exposes a safe action space whose geometry encodes constraints (e.g., collisions), allowing the policy to focus on task completion rather than low-level motion generation and obstacle avoidance. The most developed controllers of this kind, such as RMPs, RMPflow, and geometric fabrics
[
15
,
4
,
23
,
22
]
, compose behaviors into stable, reactive motion. A critical limitation of these frameworks lies in how the environment’s geometry is provided. Traditionally, this geometry must be explicitly hand-specified as geometric primitives. For example, DextrAH
[
10
,
18
]
and SafePBDS
[
26
]
demonstrate the strength of this recipe for dexterous and certifiably safe grasping, yet they rely on a hand-crafted world.
Spahn et al.
[
20
]
show that geometric fabrics can instead operate on online, sensor-derived scene representations including signed distance fields (SDFs) and raw pointclouds. However, their experiments use manually specified goal-attraction, rather than training an RL policy to provide task-level commands through the fabric. In related recent work, CSSDF-Net
[
3
]
pre-trains a model to predict configuration-space collision distance and gradient from obstacle points for use in online optimization/MPC. In contrast, we train an RL policy to control a fabric over live, sensor-derived geometry that is batched across parallel environments during both training and deployment.
Reactive Neural Motion Policies
Another approach is to learn policies end-to-end that
map sensor observations directly to motion commands, folding
perception, geometry, and control into a single model. Flow Motion
Policy
[
19
]
is an open-loop neural motion planner that samples
candidate paths with flow matching, collision checks them after generation,
and selects the first collision-free trajectory. However, a finite sample
set cannot guarantee a collision-free candidate. Deep Reactive
Policy
[
28
]
requires pretraining an end-to-end pointcloud policy
on over 10 million expert trajectories, followed by distillation from a
geometric fabric teacher for static obstacle avoidance. In contrast, our
method retains the same geometric fabric throughout RL training and
deployment, and is trained from scratch without pre-training.
III
Method
Fig. 2:
WeaveRL Architecture.
At each control step, the policy receives a batch of images from the environment and computes targets for the geometric fabric, which emits joint commands
q
,
q
˙
q,\dot{q}
. Batched depth frames
ℱ
t
batched
\mathcal{F}_{t}^{\mathrm{batched}}
are fused into surfel maps
𝒮
t
batched
\mathcal{S}_{t}^{\mathrm{batched}}
, which the fabric queries on the next step for collision avoidance. Batched reconstruction across parallel environments enables the same perception–control loop during teacher RL training, student distillation, and deployment.
We present a GPU-accelerated, batched 3D vision pipeline for high-fidelity surfel reconstruction across parallel instances (Sec.
III-A
), and integrate it with geometric fabrics by feeding the resulting live, sensor-derived geometry into the fabric at each control step (Sec.
III-B
). Fig.
2
provides an overview.
III-A
Parallelized 3D Reconstruction for Batched Environments
We build upon the surfel (surface element) representation, originally introduced as a zero-connectivity rendering primitive
[
13
]
and later adapted for dense, point-based spatial fusion by systems such as ElasticFusion
[
25
]
and scalable CPU reconstruction pipelines
[
24
]
. At time
t
t
, the active spatial state of an environment is defined by a continuous map of oriented discs,
𝒮
t
=
{
𝐬
i
=
(
𝐩
i
,
𝐧
i
,
r
i
)
}
\mathcal{S}_{t}=\{\mathbf{s}_{i}=(\mathbf{p}_{i},\mathbf{n}_{i},r_{i})\}
, where
𝐩
i
∈
ℝ
3
\mathbf{p}_{i}\in\mathbb{R}^{3}
is the center,
𝐧
i
∈
𝕊
2
\mathbf{n}_{i}\in\mathbb{S}^{2}
is the unit normal, and
r
i
r_{i}
is the radius. Our primary contribution is an architectural redesign that makes this process fast, batchable, and differentiable.
To support reconstruction during
N
b
N_{b}
parallel RL rollouts simultaneously, we define a batched spatial state
𝒮
t
batched
=
{
𝒮
t
(
b
)
}
b
=
1
N
b
\mathcal{S}_{t}^{\text{batched}}=\{\mathcal{S}_{t}^{(b)}\}_{b=1}^{N_{b}}
. Rather than maintaining dynamic, heterogeneous lists for each environment, which introduces memory fragmentation and branching, we encapsulate the entire batched map within fixed-shape tensors. Each geometric attribute is allocated as a tensor of shape
[
N
b
,
C
,
F
]
[N_{b},C,F]
, where
C
C
represents the preallocated surfel capacity and
F
F
denotes the attribute dimensionality (e.g.,
𝐏
∈
ℝ
N
b
×
C
×
3
\mathbf{P}\in\mathbb{R}^{N_{b}\times C\times 3}
for surfel centers). A corresponding boolean mask matrix
𝐁
∈
{
0
,
1
}
N
b
×
C
\mathbf{B}\in\{0,1\}^{N_{b}\times C}
tracks occupancy of valid surfels within the block, keeping tensor shapes fixed across parallel maps so the full fusion pipeline can be compiled into fused GPU kernels. If a map outgrows its current capacity, we reallocate with a expansion factor to reduce the frequency of resizing and kernel compilation.
Given a batch of incoming RGB-D sensor observations
ℱ
t
batched
=
{
ℱ
t
(
b
)
}
b
=
1
N
b
\mathcal{F}_{t}^{\text{batched}}=\{\mathcal{F}_{t}^{(b)}\}_{b=1}^{N_{b}}
, unprojection, data association, and state updates are executed via vectorized operations along the batch dimension. We maintain a compacted layout where valid surfels occupy indices
[
0
,
N
valid
)
[0,N_{\mathrm{valid}})
, so newly observed geometry can be appended efficiently at
[
N
valid
,
N
valid
+
N
new
)
[N_{\mathrm{valid}},\,N_{\mathrm{valid}}+N_{\mathrm{new}})
via pointer arithmetic. Furthermore, implementing the fusion and surface rendering directly in standard deep learning frameworks renders the pipeline fully differentiable, enabling potential end-to-end gradient flow from the spatial representation back to upstream perception modules (e.g., image encoders and sensor models).
III-B
Collision-Dense Manipulation with Scene-Aware Fabrics
The ability to simultaneously maintain thousands of independent, high-fidelity spatial states across parallel environments unlocks novel capabilities. We build upon the geometric fabric formulation (refer to Appendix B in
[
8
]
for a more complete description), a family of second-order reactive controllers that synthesize independent task behaviors into a stable, collision-aware dynamical system. We substitute the hand-crafted spatial priors of prior fabric-guided
policies with the live, sensor-derived batched spatial state described in Sec.
III-A
.
Consider a highly articulated robotic manipulator tasked with producing collision-free, goal-driven motion within an unstructured, actively perceived environment. Let
q
∈
𝒞
q\in\mathcal{C}
denote the robot’s configuration in joint space, with
q
˙
\dot{q}
and
q
¨
\ddot{q}
representing its instantaneous velocity and acceleration, respectively. At each discrete control step
t
t
, the batched reconstruction pipeline provides an updated surfel map
𝒮
t
=
{
𝐬
i
=
(
𝐩
i
,
𝐧
i
,
r
i
)
}
\mathcal{S}_{t}=\{\mathbf{s}_{i}=(\mathbf{p}_{i},\mathbf{n}_{i},r_{i})\}
. To synthesize the obstacle repulsion task, the fabric requires a continuous Euclidean distance field
Φ
t
:
ℝ
3
→
ℝ
\Phi_{t}:\mathbb{R}^{3}\rightarrow\mathbb{R}
and its corresponding spatial gradient
∇
Φ
t
\nabla\Phi_{t}
. The robot’s physical volume is conservatively approximated by a set of bounding spheres attached along its kinematic chain, with forward-kinematic centers
𝐱
k
​
(
q
)
\mathbf{x}_{k}(q)
and radii
ρ
k
\rho_{k}
. For a query point
𝐱
∈
ℝ
3
\mathbf{x}\in\mathbb{R}^{3}
and a specific surfel
s
i
s_{i}
, we define the orthogonal distance to the surfel’s tangent plane as
h
i
​
(
𝐱
)
=
𝐧
i
⊤
​
(
𝐱
−
𝐩
i
)
h_{i}(\mathbf{x})=\mathbf{n}_{i}^{\top}(\mathbf{x}-\mathbf{p}_{i})
and the in-plane radial offset as
ρ
i
​
(
𝐱
)
=
∥
(
𝐱
−
𝐩
i
)
−
h
i
​
(
𝐱
)
​
𝐧
i
∥
\rho_{i}(\mathbf{x})=\lVert(\mathbf{x}-\mathbf{p}_{i})-h_{i}(\mathbf{x})\mathbf{n}_{i}\rVert
. The Euclidean distance
d
i
​
(
𝐱
)
d_{i}(\mathbf{x})
from the query point to the bounded surfel disc is given by:
d
i
​
(
𝐱
)
=
{
|
h
i
​
(
𝐱
)
|
,
ρ
i
​
(
𝐱
)
≤
r
i
,
h
i
​
(
𝐱
)
2
+
(
ρ
i
​
(
𝐱
)
−
r
i
)
2
,
ρ
i
​
(
𝐱
)
>
r
i
.
d_{i}(\mathbf{x})=\begin{cases}|h_{i}(\mathbf{x})|,&\rho_{i}(\mathbf{x})\leq r_{i},\\[2.0pt]
\sqrt{h_{i}(\mathbf{x})^{2}+\big(\rho_{i}(\mathbf{x})-r_{i}\big)^{2}},&\rho_{i}(\mathbf{x})>r_{i}.\end{cases}
(1)
The global distance field of the reconstructed environment is defined as the point-wise minimum across all valid surfels,
Φ
t
​
(
𝐱
)
=
min
i
⁡
d
i
​
(
𝐱
)
\Phi_{t}(\mathbf{x})=\min_{i}d_{i}(\mathbf{x})
. To determine the direction of retreat, we compute the spatial gradient,
∇
Φ
t
​
(
𝐱
)
\nabla\Phi_{t}(\mathbf{x})
, defined as the unit vector originating from the closest point on the nearest surfel pointing toward the query point. Because both
Φ
t
\Phi_{t}
and
∇
Φ
t
\nabla\Phi_{t}
admit closed-form, differentiable solutions per surfel, the field can be highly vectorized and evaluated at every collision sphere center with limited computational overhead (see Sec
IV-B7
).
The obstacle avoidance task is constructed independently for each collision sphere, driven directly by the geometric relationship to the nearest surfel. We evaluate the free distance
d
k
=
Φ
t
​
(
𝐱
k
)
−
ρ
k
d_{k}=\Phi_{t}(\mathbf{x}_{k})-\rho_{k}
and the retreat direction
𝐮
^
k
=
∇
Φ
t
​
(
𝐱
k
)
\hat{\mathbf{u}}_{k}=\nabla\Phi_{t}(\mathbf{x}_{k})
. The fabric is subsequently supplied with a repulsive acceleration
𝐱
¨
k
r
​
e
​
p
=
α
⁡
(
d
k
)
​
𝐮
^
k
\ddot{\mathbf{x}}_{k}^{rep}=\alpha(d_{k})\hat{\mathbf{u}}_{k}
, where the distance-based activation function
α
⁡
(
d
)
\alpha(d)
equals
k
r
d
2
\frac{k_{r}}{d^{2}}
for
d
<
d
m
​
a
​
x
d<d_{max}
, and 0 otherwise. Here,
k
r
k_{r}
represents a tunable repulsion gain and
d
m
​
a
​
x
d_{max}
defines the spatial activation margin beyond which the obstacle exerts no influence.
During the RL training phase, the policy
π
θ
\pi_{\theta}
is optimized, while the online surfel reconstruction and the geometric fabric are non-trainable components. At each step, the surfel map is updated from the incoming RGB-D observation, the distance field and gradient are queried at the current sphere centers, the repulsive accelerations are assembled, and the fabric resolves the policy-driven attraction and the sensor-driven repulsion into a safe, configuration-space acceleration
q
¨
\ddot{q}
. By offloading the complexity of real-time obstacle avoidance entirely to the geometric fabric, the RL agent can focus its capacity exclusively on complex task completion.
IV
Results
In this section, we validate our claims.
Section
IV-A
validates the computational efficiency and reconstruction quality of our method, demonstrating its viability for both RL training loops and real-time policy inference.
Section
IV-B
evaluates our contributions in the context of collision-rich manipulation tasks. We show that integrating our reconstruction system during both training and deployment allows policies to tackle geometrically complex tasks, enhances robustness against train-test shifts, and allows sim-to-real deployment with improved collision avoidance.
IV-A
Batched 3D Reconstruction
We evaluate our batched reconstruction method (Sec.
III-A
) in terms of GPU memory, per-step runtime,
and reconstruction quality. To support this evaluation, we generate a tabletop manipulation dataset in
Isaac Lab Arena
2
2
2
https://github.com/isaac-sim/IsaacLab-Arena
featuring a robot arm in a cluttered tabletop workspace, with an orbiting camera, a setup typical of manipulation-focused RL training.
Memory and Runtime Performance
We evaluate computational efficiency by comparing our method to the widely used, real-time but non-batched
nvblox
[
11
]
.
We compute reconstructions for increasing numbers of parallel environments.
All experiments run on a single NVIDIA L40 GPU using 500 frames per environment on the tabletop dataset (each environment is a copy of the same sequence), with RGB-D frames downsampled to
80
×
60
80{\times}60
(matching teacher training; see Sec.
IV-B7
).
To measure parallel reconstruction performance, we run
nvblox
sequentially across environments, while our method integrates all environments in a single batched GPU workload.
To capture different points of the speed-accuracy tradeoff, we run
nvblox
at 1 and 5 cm voxel sizes.
Fig.
3
reports integration times and GPU memory averaged over 500 frames as the number of parallel environments increases from 1 to 1024.
Our method surpasses
nvblox
(5 cm) in throughput for environment counts above 32 and
nvblox
(1 cm) above 8 environments. At 1024 environments, it delivers 3.3
×
\times
higher throughput than
nvblox
(5 cm) and 12.1
×
\times
higher throughput than
nvblox
(1 cm), while using 10.6 GB of GPU memory compared to 15.7 GB for
nvblox
(1 cm) and 0.75 GB for
nvblox
(5 cm).
This scaling advantage arises because batching all environments into a single GPU workload is substantially more efficient than looping, which causes runtime to increase linearly with environment count.
The efficiency of our system at high environment counts enables in-training reconstruction, as we shall see.
Fig. 3:
Scaling comparison of
nvblox
(non-batched; looped over environments) and our approach (batched) as the number of parallel environments increases, showing that batched mapping is substantially more efficient at larger environment counts.
Reconstruction Accuracy
Table
I
reports reconstruction quality on
the dataset described above, using the same camera trajectory,
ground-truth depth, and identical reconstruction
settings as in the scaling evaluation. We compare against
nvblox
and report
a
​
c
​
c
​
u
​
r
​
a
​
c
​
y
accuracy
and
c
​
o
​
m
​
p
​
l
​
e
​
t
​
i
​
o
​
n
completion
at a
3
​
cm
3\,\mathrm{cm}
threshold, computed against the ground-truth mesh.
For
a
​
c
​
c
​
u
​
r
​
a
​
c
​
y
accuracy
, we measure the point-to-surface distance from each reconstruction point (surfel center for ours; mesh vertex for
nvblox
) to the ground-truth mesh. For
c
​
o
​
m
​
p
​
l
​
e
​
t
​
i
​
o
​
n
completion
, we measure the distance from each ground-truth mesh vertex to its nearest reconstructed surface element (nearest surfel disk for ours; nearest mesh vertex for
nvblox
).
Compared to
nvblox
at 5 cm and 1 cm voxel size, our surfel reconstruction achieves the highest accuracy (
99.8
%
99.8\%
) with a completion ratio (
85.4
%
85.4\%
) that lies between the two
nvblox
baselines (
66.9
%
66.9\%
at 5 cm;
93.3
%
93.3\%
at 1 cm). Overall, our method achieves reconstruction quality comparable to that of
nvblox
, while achieving the performance required for highly batched RL environments.
TABLE I:
Static reconstruction performance on the
Isaac Lab Arena
tabletop dataset. Metrics are reported as fractions at a
3
​
cm
3\,\mathrm{cm}
threshold (higher is better).
Method
Accuracy
Completion
nvblox
(5 cm)
66.7 %
66.9 %
nvblox
(1 cm)
99.4 %
93.3
%
Surfel (Ours)
99.8
%
85.4 %
IV-B
Manipulation Under Geometric Constraints
In this section, we aim to validate our claims that a) we can train policies that utilize reconstruction during training and transfer sim-to-real, b) this approach produces policies that can be applied to novel, collision-dense tasks where other approaches fail, and c) that these policies are more robust to test time variation.
IV-B
1
Experimental Setup and Training Strategy
Following
[
10
,
18
]
, we employ a teacher-student distillation framework.
To ensure robust sim-to-real transfer, the teacher training utilizes Automatic Domain Randomization (ADR)
[
1
]
. ADR progressively expands the randomization bounds for target objects, fixtures (e.g., shelves and boxes), and clutter based on policy success thresholds. Following convergence, the privileged teacher is distilled into a stereo-RGB student policy via DAgger
[
17
]
.
To prevent the robot or the manipulated object from registering as obstacles, we mask RGB-D images before they’re fused into the map. In simulation, we use ground-truth segmentations for this masking. In the real world, target objects are masked using Florence-2
[
27
]
combined with SAM2
[
16
]
, and the robot is masked by projecting its forward-kinematic collision spheres into the images.
Robot setup:
The platform consists of a Franka arm with a
Robotiq gripper (similar to DROID
[
7
]
; see Fig.
). The
setup provides stereo RGB images, which are provided to the deployed
policy, and stereo depth images are used to perform the reconstruction
passed to geometric fabrics.
Evaluation environments:
We evaluate policies on four environments in simulation (see Fig.
4
), which we also replicate in the real world. These environments are progressively geometrically complex and require obstacle avoidance for success. We compare the capability and robustness of policies with and without the surfel fabric:
•
Pick from Tabletop:
A baseline task requiring no collision avoidance: pick a target object (a cube, in our experiments) from a table and lift it to a goal pose.
•
Pick from Cluttered Tabletop:
As above, but with additional
distractor objects cluttering the tabletop. The policy must
navigate around clutter while grasping the target.
•
Place in Box:
Pick the target object and
place it into a box. Success requires collision
avoidance both during grasping and during insertion.
•
Place in Shelf:
Similar to the box
task, but the target must be placed into an open shelf.
Across tasks, the poses of the cube and any present clutter or fixture (box and shelf) are randomized.
Pick from Tabletop
Pick from Cluttered Tabletop
Place in Box
Place in Shelf
Fig. 4:
Evaluation environments.
Four simulated manipulation scenes used to evaluate policies on progressively geometrically constrained tasks that require obstacle avoidance. We also replicate these scenes/tasks in the real world.
IV-B
2
Baseline Methods
We compare surfel fabrics against a set of baselines that vary in what scene information is available to the teacher and/or the student.
Common setup:
All methods use the same task definitions and rewards. During teacher training, the teacher policy receives proprioception and ground-truth target object and goal poses (no vision observations), and we distill these ground-truth pose signals to the student via auxiliary losses following
[
18
]
. The deployed student receives proprioception and stereo RGB only.
•
(i) Primitive fabric:
No additional scene geometry beyond stereo RGB.
•
(ii) Primitive fabric with ground-truth obstacle/fixture poses:
Teacher additionally receives ground-truth poses of clutter objects and fixtures (shelf/box), distilled to the student via auxiliary losses (no ground-truth pose available to the student at test time).
•
(iii) Policy with pointcloud observation and primitive fabric:
Teacher and student policies additionally observe the scene as a pointcloud: depth images are unprojected, cropped to the workspace, and subsampled to 512 points, which a small PointNet-style encoder
[
2
]
embeds into a 64-dimensional policy input. Scene geometry influences behavior only through the learned policy, not through the fabric.
•
(iv) Surfel fabric (ours):
Collision avoidance is handled by the scene-aware fabric interface, queried from our surfel reconstruction (the policy receives no explicit obstacle observations).
In the following subsections, we evaluate teacher-training success, evaluate robustness to unseen obstacles, report real-robot deployment, and analyze training times.
IV-B
3
Teacher Training Evaluation
We evaluate teacher training for each method’s ability to produce policies that complete the tasks. We use ADR to progressively increase scene difficulty via fixture/obstacle randomization:
ADR
=
0
\mathrm{ADR}=0
is the easiest setting (no randomization), and
ADR
=
50
\mathrm{ADR}=50
is the maximum randomization. We treat making progress beyond
ADR
>
0
\mathrm{ADR}>0
as a proxy for the teacher starting to learn the task, and reaching
ADR
=
50
\mathrm{ADR}=50
as a proxy for finishing learning with a policy that succeeds under full randomization. Both measurements therefore indicate learning success on the task. For each method–task pair, we run 5 different teacher training seeds and report how many seeds reach
ADR
>
0
\mathrm{ADR}>0
and
ADR
=
50
\mathrm{ADR}=50
in Table
II
.
Table
II
shows that our proposed method is the only method in which the teacher policy is able to successfully learn the behaviors to complete all 4 tasks.
In particular, for the last two tasks,
Place-in-Box
and
Place-in-Shelf
, no other methods complete teacher training.
Primitive fabrics do not complete training on these tasks that include complex collision geometry: without ground-truth supervision or vision observation, the teacher has no scene information (no clutter or fixture state).
We also find that adding ground-truth scene information does not help. This aligns with intuition; the policy only receives obstacle/fixture poses but not geometry, so it still lacks the geometric context needed for reliable collision avoidance as randomization increases. As a result, primitive fabrics fail to reach
ADR
=
50
\mathrm{ADR}=50
.
Pointcloud-based policies, which observe the scene geometry, also fail at the geometrically complex tasks.
Success in this case would require the policy to learn to interpret a pointcloud to enable obstacle avoidance under sparse rewards.
In contrast, surfel fabrics do not have this requirement; the fabric provides collision avoidance, and the policy only needs to learn the goal-directed behavior.
We also observe that surfel fabrics succeed in fewer seeds on the tasks requiring no (
Pick-from-Tabletop
) or only limited (
Pick-from-Cluttered-Tabletop
) obstacle avoidance; this is a matter for future investigation, and we hypothesize that our current fabric tuning better supports avoidance of larger obstacles (e.g., shelves and boxes) than navigation around small, densely packed clutter.
TABLE II:
Teacher training success across 5 seeds. Each cell reports the number of seeds reaching
ADR
>
0
\mathrm{ADR}>0
/
ADR
=
50
\mathrm{ADR}=50
as “
n
/
m
n/m
” (out of 5). Our method is the only one to reach
ADR
=
50
\mathrm{ADR}=50
on all tasks (i.e. to successfully learn the behaviors).
Task
Primitive (no-GT)
Primitive (GT)
Pointcloud
Surfel (Ours)
Pick from Tabletop
2/2
2/2
3
/
2
2/1
Pick from Cluttered Tabletop
2/2
2/2
4
/
3
1/1
Place in Box
0/0
0/0
0/0
3
/
2
Place in Shelf
1/0
1/0
0/0
2
/
2
IV-B
4
Robustness Evaluation
In this section we evaluate our claim that surfel fabric-based policies are more robust to changing scene geometry, by introducing an obstacle that is absent during training.
Starting from policies trained on
Pick-from-Tabletop
, we introduce a cylindrical obstacle at test time and vary its radius (5–20 cm), height (10–50 cm), and clearance to the target cube (5–20 cm) (see Fig.
5
). Averaged over obstacle randomizations, the surfel fabric achieves 61% collision-free success, compared to 35% for primitive fabrics and 6% for a pointcloud-observation policy, a 1.7
×
\times
improvement over primitives and an 10
×
\times
improvement over pointcloud observations. The advantage also survives distillation. The surfel student reaches 36% collision-free success, compared to 21% for the primitive student (1.7
×
\times
), and below 1% for the pointcloud student.
Fig. 5:
Robustness to an unseen obstacle at test time. A cylinder is placed in the workspace at varying clearances from the target object. The policies were trained on the
Pick-from-Tabletop
task with no such obstacle. We plot collision-free success as a function of clearance. Surfel fabrics are consistently more robust than primitive fabrics.
Overall, these results suggest that policies based on surfel fabrics are more robust to changes in scene geometry at test time. This aligns with intuition: collision avoidance is induced by an explicit, test time scene representation, rather than relying on obstacle-specific avoidance being learned during training from sparse rewards.
IV-B
5
Real-Robot Deployment Evaluation
In this section, we aim to validate our claim that our method allows extension of geometry fabric-based policies to real-world tasks involving complex scene geometry.
We deploy the surfel fabric student policy on our DROID-based robot across all four tasks and observe successful deployments in all cases. Table
III
reports the real-robot success rate over 10 trials per task (see Fig.
6
for an image sequence from a rollout of the
Place-in-Shelf
task).
A main failure mode is cube pickup failure (and, in
Place-in-Box
, early cube release), which we believe is addressable via reward tuning and not primarily due to surfel fabrics.
These real-world experiments show that our system is effective at enabling sim-to-real deployment for tasks in which the baseline methods fail.
TABLE III:
Real-robot success rates for surfel fabric policies (10 trials per task).
Task
Success rate
Pick from Tabletop
70 %
Pick from Cluttered Tabletop
60 %
Place in Box
30 %
Place in Shelf
100 %
Fig. 6:
Place in Shelf Deployment.
Frames showing a successful placement of a cube into the shelf on our real-robot setup (
left-to-right
). Repulsion from the scene-aware fabric allows the policy to direct the robot into the confined shelf compartment without collision.
IV-B
6
Qualitative Real-Robot Case Studies
Beyond the success rates reported in Table
III
, we present two qualitative real-robot experiments.
Generalization to unseen obstacles on real-robot.
We deploy a
Pick-from-Tabletop
student policy with surfel fabrics and introduce a physical obstacle absent from training, mirroring the simulated unseen obstacle experiment of Fig.
5
. The policy completes the pickup task while the fabric steers the arm around the obstacle, with no retraining or obstacle specific reward shaping (see Fig.
7
).
Fig. 7:
Unseen obstacle at deployment.
A cardboard box, absent from training, blocks the path to the target cube. Without surfel fabrics, the gripper collides with the box (
left
). With surfel fabrics, the task succeeds (
middle
); the end-effector goal predicted by the policy (shown as coordinate frame) is converted into a collision-avoidant trajectory by repulsive forces (red arrows) from the reconstruction (
right
).
Collision avoidance with accumulated vs. per-frame reconstruction.
To test surfel fabric’s repulsion mechanism in isolation, we remove the learned policy and command a fixed point-to-point motion. We test two reconstruction modes. Firstly, a per-frame reconstruction, which has no memory of previously seen geometry, and secondly, our method, which accumulates a reconstruction over time. Our experiments show that with our method the fabric retains currently-unseen geometry and repels the arm around it, while with an instantaneous view the arm can collide with objects that have left the camera’s field of view (see Fig.
8
).
Fig. 8:
Collision avoidance under occlusion.
Our accumulated reconstruction retains an obstacle (a stack of cubes) even while it is temporarily occluded by the robot gripper (
left
), generating repulsive forces (red arrows) that steer the arm around it during a point-to-point command through the obstacles. With instantaneous per-frame reconstruction, the obstacle is forgotten once out of view (
middle
), removing repulsive geometry and causing collision (
right
).
IV-B
7
Training Timings Breakdown
To keep teacher training fast, we use a low input resolution (80
×
\times
60) for surfel mapping and use two cameras to maximize workspace coverage. Teacher training takes 385 ms per environment step (measured on a single GPU with 1024 parallel environments), and is dominated by three similarly costly components: rendering (98 ms), mapping (93 ms), and image masking (90 ms). The reported times are averaged over 1 hour of training. Total GPU memory usage is 23.5 GB, split across the primitive baseline fabric (9.5 GB), rendering (7.6 GB), and surfel fabrics (6.5 GB). Total host RAM usage is 88 GB, and is largely driven by rendering (75.6 GB).
Across all runs, we use 8192 environments in total. On
Pick-from-Tabletop
and
Pick-from-Cluttered-Tabletop
, primitive fabrics reach full task randomization at
ADR
=
50
\mathrm{ADR}=50
in 16–24 h (6.5–6.6k rollouts), the pointcloud-observation baseline in 39–50 h (7.7–7.8k), and surfel fabrics in 32–38 h (7.6–8.0k). On
Place-in-Box
and
Place-in-Shelf
, only surfel fabrics successfully learn, reaching
ADR
=
50
\mathrm{ADR}=50
in 37–39 h (7.9–8.1k rollouts). Due to increased memory consumption from rendering and perception, surfel fabrics and the pointcloud policy use 8 NVIDIA L40 GPUs (1024 environments per GPU), whereas primitive fabrics run on a single GPU. Overall, surfel fabrics train in a comparable number of steps to primitive fabrics, but require more wall-clock time due to rendering and mapping overhead. We expect this gap to narrow with further optimizations to rendering and mapping.
V
Future work, Limitations and Conclusion
Our method integrates real-time reconstruction into massively parallel reinforcement learning to enable learning on top of scene-aware controllers. We extend geometric fabrics by replacing static, hand-crafted geometric primitives with a real-time, sensor-derived map, and enable collision avoidance without compromising the high computational throughput required for modern RL training. Empirical evaluations across complex, collision-dense manipulation tasks demonstrate that policies trained with our method exhibit superior success in completing complex tasks compared to primitive-based baselines, are more robust to the introduction of novel geometry at test time, and show successful sim-to-real transfer.
A current limitation is that we only evaluate static cameras where persistent occlusions can remain unmapped. Looking ahead, we aim to study dynamic cameras (e.g., head and wrist-mounted). We also plan to leverage the fully differentiable nature of the tensorized method for end-to-end gradient flow from the representation to upstream perception modules (e.g., image encoders).
By eliminating reliance on manual world modeling in favor of dynamic spatial representations, our contributions provide a scalable foundation for deploying collision-aware robotic control in unstructured, real-world environments.
References
[1]
I. Akkaya, M. Andrychowicz, M. Chociej, M. Litwin, B. McGrew, A. Petron, A. Paino, M. Plappert, G. Powell, R. Ribas,
et al.
(2019)
Solving rubik’s cube with a robot hand
.
arXiv preprint arXiv:1910.07113
.
Cited by:
§IV-B1
.
[2]
R. Q. Charles, H. Su, M. Kaichun, and L. J. Guibas
(2017)
PointNet: deep learning on point sets for 3d classification and segmentation
.
In
2017 IEEE Conference on Computer Vision and Pattern Recognition (CVPR)
,
Vol.
,
pp. 77–85
.
External Links:
Document
Cited by:
3rd item
.
[3]
H. Chen, Y. Zhou, Y. Zhou, and H. Wang
(2026)
CSSDF-Net: safe motion planning based on neural implicit representations of configuration space distance field
.
arXiv preprint arXiv:2603.18669
.
Cited by:
§II
.
[4]
C. Cheng, M. Mukadam, J. Issac, S. Birchfield, D. Fox, B. Boots, and N. Ratliff
(2018)
RMPflow: a computational graph for automatic motion policy generation
.
In
Workshop on the Algorithmic Foundations of Robotics (WAFR)
,
Cited by:
§II
.
[5]
A. Hornung, K. M. Wurm, M. Bennewitz, C. Stachniss, and W. Burgard
(2013)
OctoMap: an efficient probabilistic 3d mapping framework based on octrees
.
Autonomous robots
34
(
3
),
pp. 189–206
.
Cited by:
§II
.
[6]
D. Kalashnikov, A. Irpan, P. Pastor, J. Ibarz, A. Herzog, E. Jang, D. Quillen, E. Holly, M. Kalakrishnan, V. Vanhoucke, and S. Levine
(2018)
QT-Opt: scalable deep reinforcement learning for vision-based robotic manipulation
.
In
Conference on Robot Learning (CoRL)
,
pp. 651–673
.
Cited by:
§I
.
[7]
A. Khazatsky, K. Pertsch, S. Nair, A. Balakrishna, S. Dasari, S. Karamcheti, S. Nasiriany, M. K. Srirama, L. Y. Chen, K. Ellis, P. Zachares, S. Reed, H. Liu, P. Mitrano, W. Neill, M. A. Khan, S. Belkhale, N. Erickson, Y. Wu, A. Choudhury, C. Conaway, R. Rivera, A. Mandlekar, R. Martín-Martín, E. Johns, C. Finn, and S. Levine
(2024)
DROID: a large-scale in-the-wild robot manipulation dataset
.
In
Proceedings of Robotics: Science and Systems (RSS)
,
Delft, Netherlands
.
External Links:
Document
Cited by:
§IV-B1
.
[8]
J. Lee, J. Yin, A. Rana, N. Blauch, S. Mady, M. Bhardwaj, N. Fazeli, N. Ratliff, K. Van Wyk, and A. Handa
(2026)
ADEPT: accelerating dexterity via pre-training and post-training using reinforcement learning
.
In
Conference on Robot Learning (CoRL)
,
Cited by:
§III-B
.
[9]
S. Levine, C. Finn, T. Darrell, and P. Abbeel
(2016)
End-to-end training of deep visuomotor policies
.
Journal of Machine Learning Research
17
(
39
),
pp. 1–40
.
Cited by:
§I
.
[10]
T. G. W. Lum, M. Matak, V. Makoviychuk, A. Handa, A. Allshire, T. Hermans, N. D. Ratliff, and K. V. Wyk
(2024)
DextrAH-G: pixels-to-action dexterous arm-hand grasping with geometric fabrics
.
In
8th Annual Conference on Robot Learning
,
Cited by:
§I
,
§II
,
§IV-B1
.
[11]
A. Millane, H. Oleynikova, E. Wirbel, R. Steiner, V. Ramasamy, D. Tingdahl, and R. Siegwart
(2024)
Nvblox: GPU-accelerated incremental signed distance field mapping
.
In
IEEE International Conference on Robotics and Automation (ICRA)
,
pp. 2698–2705
.
Cited by:
§II
,
§IV-A
.
[12]
R. A. Newcombe, S. Izadi, O. Hilliges, D. Molyneaux, D. Kim, A. J. Davison, P. Kohi, J. Shotton, S. Hodges, and A. Fitzgibbon
(2011)
Kinectfusion: real-time dense surface mapping and tracking
.
In
2011 10th IEEE international symposium on mixed and augmented reality
,
pp. 127–136
.
Cited by:
§II
.
[13]
H. Pfister, M. Zwicker, J. van Baar, and M. Gross
(2000)
Surfels: surface elements as rendering primitives
.
In
Proceedings of the 27th Annual Conference on Computer Graphics and Interactive Techniques (SIGGRAPH)
,
pp. 335–342
.
Cited by:
§III-A
.
[14]
Y. Qin, B. Huang, Z. Yin, H. Su, and X. Wang
(2023)
DexPoint: generalizable point cloud reinforcement learning for sim-to-real dexterous manipulation
.
In
Conference on Robot Learning (CoRL)
,
pp. 594–605
.
Cited by:
§I
.
[15]
N. D. Ratliff, J. Issac, D. Kappler, S. Birchfield, and D. Fox
(2018)
Riemannian motion policies
.
arXiv preprint arXiv:1801.02854
.
Cited by:
§II
.
[16]
N. Ravi, V. Gabeur, Y. Hu, R. Hu, C. Ryali, T. Ma, H. Khedr, R. Rädle, C. Rolland, L. Gustafson, E. Mintun, J. Pan, K. V. Alwala, N. Carion, C. Wu, R. Girshick, P. Dollar, and C. Feichtenhofer
(2025)
SAM 2: segment anything in images and videos
.
In
The Thirteenth International Conference on Learning Representations
,
Cited by:
§IV-B1
.
[17]
S. Ross, G. Gordon, and D. Bagnell
(2011)
A reduction of imitation learning and structured prediction to no-regret online learning
.
In
Proceedings of the Fourteenth International Conference on Artificial Intelligence and Statistics
,
Proceedings of Machine Learning Research
,
pp. 627–635
.
Cited by:
§IV-B1
.
[18]
R. Singh, A. Allshire, A. Handa, N. Ratliff, and K. V. Wyk
(2025)
DextrAH-RGB: visuomotor policies to grasp anything with dexterous hands
.
External Links:
2412.01791
,
Link
Cited by:
§I
,
§II
,
§IV-B1
,
§IV-B2
.
[19]
D. Soleymanzadeh, X. Liang, and M. Zheng
(2026)
Flow motion policy: manipulator motion planning with flow matching models
.
arXiv preprint arXiv:2604.07084
.
Cited by:
§II
.
[20]
M. Spahn, S. Bakker, and J. Alonso-Mora
(2025)
Overcoming explicit environment representations with geometric fabrics
.
IEEE Robotics and Automation Letters (RA-L)
.
Cited by:
§II
.
[21]
R. Steiner, A. Millane, D. Tingdahl, C. Volk, V. Ramasamy, X. Yao, P. Du, S. Pouya, and S. Sheng
(2025)
Mindmap: spatial memory in deep feature maps for 3d action policies
.
In
CoRL 2025 Workshop RemembeRL
,
Cited by:
§II
.
[22]
K. Van Wyk, A. Handa, V. Makoviychuk, Y. Guo, A. Allshire, and N. D. Ratliff
(2024)
Geometric fabrics: a safe guiding medium for policy learning
.
arXiv preprint arXiv:2405.02250
.
Cited by:
§II
.
[23]
K. Van Wyk, M. Xie, A. Li, M. Rana, B. Babich, B. Peele, Q. Wan, I. Akinola, B. Sundaralingam, D. Fox, B. Boots, and N. Ratliff
(2022)
Geometric fabrics: generalizing classical mechanics to capture the physics of behavior
.
IEEE Robotics and Automation Letters
7
,
pp. 3202–3209
.
External Links:
Document
Cited by:
§I
,
§II
.
[24]
K. Wang, F. Gao, and S. Shen
(2019)
Real-time scalable dense surfel mapping
.
In
2019 International conference on robotics and automation (ICRA)
,
pp. 6919–6925
.
Cited by:
§III-A
.
[25]
T. Whelan, S. Leutenegger, R. F. Salas-Moreno, B. Glocker, and A. J. Davison
(2015)
ElasticFusion: dense SLAM without a pose graph
.
In
Robotics: Science and Systems (RSS)
,
Cited by:
§II
,
§III-A
.
[26]
A. Wu, R. Bonalli, T. Lew, and C. K. Liu
(2026)
Safe and steerable geometric motion policies for robotic dexterous manipulation
.
arXiv preprint arXiv:2605.21811
.
Cited by:
§II
.
[27]
B. Xiao, H. Wu, W. Xu, X. Dai, H. Hu, Y. Lu, M. Zeng, C. Liu, and L. Yuan
(2024)
Florence-2: advancing a unified representation for a variety of vision tasks
.
In
2024 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)
,
pp. 4818–4829
.
Cited by:
§IV-B1
.
[28]
J. Yang, J. J. Liu, Y. Li, Y. Khaky, and D. Pathak
(2025)
Deep reactive policy: learning reactive manipulator motion planning for dynamic environments
.
9th Annual Conference on Robot Learning
.
Cited by:
§II
,
§II
.
[29]
J. Zhang and S. Singh
(2014)
LOAM: lidar odometry and mapping in real-time
.
In
Proceedings of Robotics: Science and Systems (RSS ’14)
,
Cited by:
§II
.
Appendix A
Supplemental Material
This appendix provides supplemental material that supports the results in
Sec.
IV
, including extended versions of the qualitative figures and an additional
benchmarking breakdown plot. Sec.
A-A
describes the tabletop
reconstruction dataset we generated for benchmarking (see results in
Sec.
IV-A
) and which we release publicly.
A-A
Tabletop Reconstruction Dataset
To support our evaluation, we constructed a tabletop manipulation
reconstruction dataset in simulation using
Isaac Lab Arena
3
3
3
https://github.com/isaac-sim/IsaacLab-Arena
(see Fig.
for example reconstructions).
The scenes feature a robot arm in a cluttered tabletop workspace with
an orbiting camera, a setup typical of manipulation-focused RL
training.
Isaac Lab Arena
’s composable environment layer lets us swap in
different clutter object sets while keeping the tabletop and robot
setup fixed, avoiding the need to hand-author each object
combination as a separate environment. The dataset comprises ten 500-frame sequences
(
5000
5000
RGB-D frames in total,
1200
×
680
1200{\times}680
resolution). Each sequence
places a different cluttered object set (e.g., jars, bowls, mugs, or
food items) on the table. We record the ground-truth camera
trajectory and provide a ground-truth mesh trimmed to the
camera-observed surfaces.
Fig. 10:
Unseen obstacle at deployment
(extended version of Fig.
7
)
.
A cardboard box absent from training blocks the path to the target cube for pickup. Without surfel fabrics (
top
) the gripper collides with the box. With surfel fabrics (
middle
) the policy is repelled and steers around the box and completes the cube-picking task. The reconstruction used by geometric fabrics to enable this behavior is shown at the bottom. No retraining or obstacle-specific reward shaping was used.
Fig. 11:
Motion under occlusion
(extended version of Fig.
8
)
.
Identical commanded point-to-point motion under two reconstruction modes (two cameras view the workspace from opposite sides). Rows alternate between workspace view and the surfel map queried by the fabric; the dashed ellipse marks a block tower that must be avoided.
Top:
with per-frame reconstruction the tower is mapped only while directly visible and vanishes as soon as the arm occludes it, leaving no geometry to repel from, and the arm collides with the stack.
Bottom:
accumulated reconstruction retains the tower even while occluded (red arrows show the resulting repulsion), steering the arm around it and leaving the stack intact.
Fig. 12:
Timing and memory breakdown
(extending results in Sec.
IV-B7
)
.
Step time of teacher training is dominated by rendering, surfel mapping, and image masking. GPU memory is split across the primitive baseline fabric, rendering, and surfel fabrics, while host RAM is largely driven by rendering.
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
