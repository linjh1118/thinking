# Official text extraction

Source: https://huggingface.co/nvidia/EgoHand-v2-EA

nvidia/EgoHand-v2-EA · Hugging Face
Hugging Face
Search models, datasets, users...
Ctrl K
Models
Datasets
Spaces
Buckets
Docs
Enterprise
Pricing
More
Website
Tasks
HuggingChat
Container Repos
Kernels
Collections
Organizations
Community
Blog
Posts
Daily Papers
Hardware
Learn
Discord
Forum
GitHub
Solutions
Team & Enterprise
Hugging Face PRO
Enterprise Support
Inference Providers
Inference Endpoints
Storage Buckets
Log In
Sign Up
nvidia
/
EgoHand-v2-EA
Like
3
Follow
NVIDIA
80.3k
License:
nvidia-software-and-model-evaluation-license
Model card
Files
Files and versions
Xet
More actions
Copy to bucket
You need to agree to share your Hugging Face information to access this model
This repository is publicly accessible, but
you have to accept the conditions to access its files and content
.
Log in
or
Sign Up
to review the conditions and access this model content.
EgoHand v2 Overview
Description:
License/Terms of Use:
Deployment Geography:
Use Case:
Release Date:
Model Architecture:
EgoHand-v2-mono
EgoHand-v2-stereo
Input:
EgoHand-v2-mono
EgoHand-v2-stereo
Output:
EgoHand-v2-mono
EgoHand-v2-stereo
Software Integration:
Model Version(s):
Training Dataset:
Testing Dataset:
Evaluation Dataset:
Inference:
Ethical Considerations:
EgoHand v2 Overview
Description:
EgoHand v2 is a family of two egocentric hand reconstruction models developed by NVIDIA as part of EgoHand:
EgoHand-v2-mono
takes monocular video as input and uses a Cosmos3-Nano backbone to predict SOMA-Hand parameters (hand pose and shape) and the camera-frame translation of both hands for every frame.
EgoHand-v2-stereo
takes stereo inputs, runs both views through a DINOv3 (self‑supervised Vision Transformer) backbone, and fuses features from the paired images to predict 3D hand poses and meshes in the SOMA format.
This model is ready for early access testing purposes only.
License/Terms of Use:
Use of the associated models is governed by the
NVIDIA Software and Model Evaluation License
. Commercial use is not permitted.
Deployment Geography:
Global
Use Case:
EgoHand v2 could be used by researchers and engineers working on egocentric hand pose estimation to produce accurate 3D hand poses and SOMA hand meshes from egocentric video. Use the monocular model when only a single camera stream is available, and the stereo model when paired camera views are available (e.g., stereo head-mounted cameras). The resulting 3D hand pose data serves as a training signal for downstream robotics applications — particularly robotic foundation models and manipulation policy training, where accurate hand trajectories from human demonstration video are needed to supervise or bootstrap policy learning.
Release Date:
Hugging Face 12/18/2026 via
https://huggingface.co/nvidia/EgoHand-v2-EA
Model Architecture:
EgoHand-v2-mono
Input:
Monocular video and camera intrinsics.
Architecture Type:
Transformer
Network Architecture:
Other: Cosmos3-Nano video model, fine-tuned with LoRA (Low-Rank Adaptation) (rank 64) + Learned-token decoder followed by a 2-layer refiner. Spatial and temporal attention across the frames of an 81-frame window.
This model was developed based on Cosmos3-Nano.
Number of model parameters:
~10B
EgoHand-v2-stereo
Input:
Synchronized stereo videos. Per-hand 256×256 perspective crops are taken from each view, with stereo calibration.
Architecture Type:
Transformer
Network Architecture:
Other: DINOv3 Vision Transformer, shared between the left and right views + Transformer-decoder head regressing SOMA-Hand parameters, plus 2D-keypoint heads for each view.
This model was developed based on DINOv3.
Number of model parameters:
~900M
Input:
EgoHand-v2-mono
Input Type(s):
Video
Other: Camera intrinsics
Input Format(s):
Video: RGB (Red-Green-Blue) frames
Camera intrinsics: Float
Input Parameters:
Video: Three-Dimensional (3D) (time × height × width)
Camera intrinsics: Other: 3x3 matrix (focal length + principal point)
Other Properties Related to Input:
Monocular egocentric RGB video.
EgoHand-v2-stereo
Input Type(s):
Image (stereo pair)
Other: Camera intrinsics
Input Format(s):
Image: RGB (Red-Green-Blue)
Camera intrinsics: Float
Input Parameters:
Image: Two-Dimensional (2D), one per view
Camera intrinsics: Other: 3x3 matrix per camera (focal length + principal point)
Other Properties Related to Input:
Paired images from a stereo camera.
Output:
EgoHand-v2-mono
Output Type(s):
Other: 3D hand pose and shape in the SOMA hand format
Output Format:
3D hand pose and shape: Float
Output Parameters:
3D hand pose and shape: Other: parameter vector (pose rotations + shape/scale coefficients)
Other Properties Related to Output:
3D hand joints and mesh
EgoHand-v2-stereo
Output Type(s):
Other: 3D hand pose and shape in the SOMA hand format
Output Format:
3D hand pose and shape: Float
Output Parameters:
3D hand pose and shape: Other: parameter vector (pose rotations + shape/scale coefficients)
Our AI models are designed and/or optimized to run on NVIDIA GPU-accelerated systems. By leveraging NVIDIA's hardware (e.g. GPU cores) and software frameworks (e.g., CUDA libraries), the models achieve faster training and inference times compared to CPU-only solutions.
Software Integration:
Runtime Engine(s):
PyTorch
Supported Hardware Microarchitecture Compatibility:
NVIDIA Ampere
Supported Operating System(s):
Linux
The integration of foundation and fine-tuned models into AI systems requires additional testing using use-case-specific data to ensure safe and effective deployment. Following the V-model methodology, iterative testing and validation at both unit and system levels are essential to mitigate risks, meet technical and functional requirements, and ensure compliance with safety and ethical standards before deployment.
Model Version(s):
EgoHand-v2-mono:
takes monocular video as input and uses a Cosmos3-Nano backbone to predict 3D hand poses and meshes in the SOMA format.
EgoHand-v2-stereo:
takes stereo inputs, runs them through a DINOv3 backbone, and fuses features from paired images to predict 3D hand poses and meshes in the SOMA format.
Training Dataset:
Data Modality:
Image
Video
Image Training Data Size:
1 Million to 1 Billion Images (~9M in-the-wild and MOCAP (Motion Capture) data; ~5M synthetic)
Video Training Data Size:
1 Hundred to 1 Thousand Hours of Video
Data count:
~14M images
Data Collection Method by dataset:
Hybrid: Automatic/Sensors, Synthetic, Manually-Collected
Labeling Method by dataset:
Hybrid: Automatic/Sensors, Synthetic, Manually-Labeled
Properties (Quantity, Dataset Descriptions, Sensor(s)):
The model is trained on a mix of synthetic and real-world hand motion image/video data, annotated with 3D hand keypoints and camera pose. No text content included in the dataset.
In-house purchased real-world egocentric hand data: RGB image/video of hand motion captured with head-mounted egocentric cameras, sourced from 3rd-party data vendors.
Synthetic data generated via the in-house RigPlay/DigitalHuman rendering pipeline: photorealistic renders of hand motion with exact ground-truth 3D keypoints, MHR/SOMA parameters, and camera pose.
In-house purchased motion capture data: real hand motion captured with a multi-camera, marker-based (reflective-marker) motion-capture rig for high-precision ground-truth 3D hand keypoints and pose. ~16 hours total across two capture formats: 1360×1360 at 30 FPS (Frames Per Second) and 2464×2064 at 60 FPS.
Testing Dataset:
Data Collection Method by dataset:
Manually-Collected
Labeling Method by dataset:
Automatic/Sensors
Image Evaluation Data Size:
100K Images
Properties (Quantity, Dataset Descriptions, Sensor(s)):
The testing dataset comprises 1 hour of video (≈180,000 frames at 30 FPS) captured with RGB and stereo cameras. It contains visual hand‑movement and gesture content recorded in realistic assembly and cleaning tasks, with no personal or textual data. No linguistic content is present.
Evaluation Dataset:
EgoHand-v2-mono
Data Collection Method:
Hybrid: Automatic/Sensors, Manually-Collected
Labeling Method:
Hybrid: Automatic/Sensors, Manually-Labeled
Image Evaluation Data Size:
367K Images
Properties (Quantity, Dataset Descriptions, Sensor(s)):
Three public egocentric hand benchmarks, totaling approximately 3.4 hours of video at 30 frames per second (FPS), were used for evaluation. None were included in the training data, and none contain linguistic content:
HOT3D: 9 subjects, 1.5K clips, 227K frames. Real-world egocentric dataset for 3D hand and object tracking, recorded with Meta Project Aria glasses (RGB + monochrome cameras) and Meta Quest 3 headsets (stereo monochrome cameras). Ground-truth 3D hand poses (UmeTrack) were captured with a marker-based motion-capture system and a custom 3D hand scanner per subject.
H2O: 4 subjects, 184 clips, 114K frames. Real-world egocentric dataset of two hands manipulating objects, recorded indoors with synchronized multi-view RGB-D (Red-Green-Blue plus Depth) cameras including a head-mounted egocentric camera. Ground-truth 3D hand poses (with MANO fits for left/right hands) were derived via markerless multi-view triangulation.
ARCTIC: egocentric RGB video of dexterous bimanual hand-object manipulation, ~0.23 hours.
EgoHand-v2-stereo
Data Collection Method:
Hybrid: Automatic/Sensors, Manually-Collected
Labeling Method:
Hybrid: Automatic/Sensors, Manually-Labeled
Image Evaluation Data Size:
748K Images (374K synchronized stereo pairs)
Properties (Quantity, Dataset Descriptions, Sensor(s)):
Two public egocentric hand benchmarks were used for evaluation, totaling approximately 3.46 hours of video at 30 frames per second (FPS). Evaluation uses synchronized, calibrated left/right images. None were included in the training data, and none contain linguistic content:
HOT3D — Quest 3: 133 sequences, 1,288 clips, 193,200 stereo frames / 386,400 images, approximately 1.79 hours at 30 FPS. Real-world egocentric dataset of hand–object interactions, recorded using Meta Quest 3 stereo monochrome cameras at 1280 × 1024 resolution. The dataset provides UmeTrack and MANO hand annotations, supported by motion capture and subject-specific hand models.
AssemblyHands: 16 sequences, 180,951 stereo frames / 361,902 images. Real-world egocentric dataset of bimanual assembly and disassembly activities, captured using four synchronized head-mounted monochrome cameras at 640 × 480 resolution and eight external RGB cameras. Ground-truth 3D hand annotations are generated through multiview reconstruction and refinement.
Inference:
Acceleration Engine:
Other: None
Test Hardware:
NVIDIA Lovelace L40
NVIDIA Lovelace L40s
NVIDIA Hopper H100
NVIDIA Blackwell RTX 5090
Ethical Considerations:
NVIDIA believes Trustworthy AI is a shared responsibility and we have established policies and practices to enable development for a wide array of AI applications.  Developers should work with their internal model team to ensure this model meets requirements for the relevant industry and use case and addresses unforeseen product misuse.
Please make sure you have proper rights and permissions for all input image and video content; if image or video includes people, personal health information, or intellectual property, the image or video generated will not blur or maintain proportions of image subjects included.
Please report model quality, risk, security vulnerabilities or NVIDIA AI Concerns
here
.
Downloads last month
-
Downloads are not tracked for this model.
How to track
Inference Providers
NEW
This model isn't deployed.
🙋
Ask for provider support
Model tree for
nvidia/EgoHand-v2-EA
Base model
nvidia/Cosmos3-Nano
Finetuned
(
61
)
this model
System theme
Company
TOS
Privacy
About
Careers
Website
Models
Datasets
Spaces
Pricing
Docs
