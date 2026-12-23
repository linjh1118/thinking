# 官方原文静态文字

来源：https://nvidia-isaac.github.io/FoundationFlow/

FoundationFlow: Simple, Direct, and Zero-Shot Scene Flow Estimation
Skip to content
FoundationFlow:
Simple, Direct, and
Zero-Shot Scene Flow Estimation
Tianwei Shen
Aleksandr Efitorov
Zixi Liu
Daniel Zou
Soha Pouya
Stan Birchfield
Bowen Wen
Hesam Rabeti
Paper
Code
Model
Dataset
FoundationFlow’s scene flow on a real robot sequence from the
DROID
dataset. The prediction is dense, and the 3D trails show only points sampled on the moving robot arm.
Abstract
Scene flow for embodied systems has to be precise, metric, and generalizable. Currently, no method achieves all three. We present FoundationFlow, a scene-flow model that, trained only on simulated data, performs strongly on out-of-distribution (OOD) benchmarks it was never trained on. To achieve this, we build the recurrent coarse-to-fine refinement over correlation volumes on top of frozen vision foundation models. To close the data gap in the missing regimes, we create the FoundationFlow Synthetic Dataset (FFSD), which covers robot manipulation and moving people. Together, this model and data let FoundationFlow predict each pixel's image motion and depth change directly, instead of the per-pixel rigid-body motion that previous methods estimate. The result is simpler and faster, with no loss in accuracy or generalization. To thoroughly evaluate the generalization of our model, we introduce a benchmark suite that covers domains including egocentric video, autonomous driving, robotics and human motion. Across the existing and additional benchmarks, FoundationFlow achieves leading performance, outperforming previous baselines while running 1.7× faster than MS-RAFT-3D. We release the code, the model, and the dataset.
Zero-Shot Results
Input
Optical flow (FoundationFlow)
3D scene flow (FoundationFlow)
Drag to rotate · scroll to zoom · double-click to reset
Drag to rotate · pinch to zoom · double-tap to reset
Swipe sideways to see all panels →
The 3D view shows each frame’s point cloud, with arrows for the 3D motion of moving points (camera motion removed), coloured by speed. In the depth change,
blue
is motion toward the camera and
red
motion away from it. Gray areas in the ground truth are masked-out regions where the ground truth is low-confidence, such as the region around the robot arm, which keeps the benchmarks precise. Panoptic Studio’s ground truth is sparse tracked points.
Method
Swipe sideways to see all panels →
Given two RGB-D frames (depth from stereo, a depth sensor or a monocular estimator), FoundationFlow predicts the scene flow of each pixel, i.e. its optical flow and inverse-depth change.
Frozen DINOv3
The vision foundation model, with a shallow CNN for finer details, is the feature backbone that feeds the context and matching feature pyramids. Built with
DINOv3
.
Direct recurrent decoder
A coarse-to-fine convolutional GRU directly regresses the optical flow and inverse-depth change, guided by the correlation and a depth-consistency residual.
Rigid-motion prior
At every iteration, the camera ego-motion fitted to the current scene flow is fed back as a prior, filling in hard regions such as occlusions and points that leave the image.
Camera-motion fusion
A training-free step at inference estimates the camera motion from the flow and the first depth map, and pulls the depth change of static points toward it. This removes drift when depth is estimated frame by frame.
Trained in Sim, Generalized on Real
FoundationFlow Synthetic Dataset (FFSD)
Swipe sideways to see all panels →
Robot manipulation (top) and people (bottom), rendered in
NVIDIA Isaac Sim™
.
Other synthetic datasets used in the training
Swipe sideways to see all panels →
Benchmarks
Method
KITTI
SF outliers % ↓
Spring
SF outliers % ↓
ADT-Flow
EPE3D mm ↓
Dyn. Replica
EPE3D mm ↓
Panoptic
EPE3D mm ↓
DROID-Flow
EPE3D mm ↓
Optical flow + depth lifting
SEA-RAFT + depth
25.43
17.36
23.47
3.81
46.42
11.84
WAFT + depth
25.15
19.13
31.54
3.44
40.68
7.22
UFM + depth
23.66
15.98
16.61
4.42
44.06
7.70
Scene flow
RAFT-3D (Things)
21.20
16.50
15.16
6.60
25.86
3.79
MS-RAFT-3D (Things)
14.59
14.52
10.52
4.26
25.21
5.85
MS-RAFT-3D (Spring)
15.75
12.94
11.05
3.64
23.92
3.75
Monocular scene flow and 4D reconstruction
ZeroMSF
62.31
56.96
72.15
21.71
37.21
10.79
Any4D
70.64
93.49
31.11
17.28
35.81
12.22
FoundationFlow (zero-shot)
5.51
13.71
5.77
1.48
24.36
3.26
Swipe the table sideways for every benchmark →
best
second best. † denotes the model is trained with the data in the benchmark. All benchmarks are zero-shot for FoundationFlow.
Applications
We run the zero-shot FoundationFlow checkpoint on more videos, none of them in its training data. It works with different sources of depth: monocular depth from a single video (Depth Anything 3) or a depth sensor (RealSense). Below are a few use cases of its scene flow:
detecting moving objects
,
estimating the camera trajectory
, and
chaining the frame-to-frame scene flow into 3D tracks
. These are qualitative results only, and none of these clips is benchmarked.
Moving objects
Moving points in
orange
3D scene flow
Object motion as arrows
Camera trajectory
Estimated from the scene flow
3D tracks
Points followed over time
Input
Optical flow (FoundationFlow)
3D view (FoundationFlow)
Drag to rotate · scroll to zoom · double-click to reset
Drag to rotate · pinch to zoom · double-tap to reset
Failure cases
FoundationFlow still fails on some videos. In each clip below, orange marks the points it detects as moving, and the white line is the moving object as annotated in
DAVIS
. Orange outside the white line is wrong. Both clips use Depth Anything 3 depth.
Swipe sideways to see all panels →
Motion blur.
When the camera or the object moves fast and the frames blur, the quality of the depth input affects the scene flow estimate. Regions outside the moving object’s silhouette are wrongly marked as moving. Clip from
DAVIS
.
Swipe sideways to see all panels →
Reflections.
Reflections affect both the depth and the flow estimates. Here the flow follows the swan’s reflection and the ripples on the water, so large patches of the pond are wrongly marked as moving. Clip from
DAVIS
.
Citation
Copy
@article{shen2026foundationflow,
  title   = {FoundationFlow: Simple, Direct, and Zero-Shot Scene Flow Estimation},
  author  = {Shen, Tianwei and Efitorov, Aleksandr and Liu, Zixi and Zou, Daniel and Pouya, Soha and Birchfield, Stan and Wen, Bowen and Rabeti, Hesam},
  journal = {arXiv preprint arXiv:2612.02196},
  year    = {2026}
}
Privacy Policy
Manage My Privacy
Do Not Sell or Share My Data
Terms of Service
Accessibility
Corporate Policies
Contact
Copyright © 2026 NVIDIA Corporation
