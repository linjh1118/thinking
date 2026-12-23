# 官方原文静态文字

来源：https://arxiv.org/html/2612.11339v1

FineRich: Towards Holistic Fine-Grained Text-Rich Image Understanding via Versatile HTML-Based Synthesis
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
3
FRBench
3.1
Fine-grained Text-rich Image Synthesis
3.2
Task Construction
3.3
Data Statistics
4
Method
4.1
Prefix-guided Region-to-Image OPSD
4.2
Multi-Task GRPO Refinement
5
Experiments
5.1
Benchmarks and Experimental Settings
5.2
Comparison Results
License: CC BY 4.0
arXiv:2612.11339v1 [cs.CV] 07 Dec 2026
FineRich:
Towards Holistic Fine-Grained Text-Rich Image Understanding
via Versatile HTML-Based Synthesis
Beibei Zhang
Affiliation:
Ant Group
Zongyi Li
Affiliation:
Ant Group
Jun Lan
Zhiheng Li
Affiliation:
Institute of Automation, Chinese Academy of Sciences
Huijia Zhu
Affiliation:
Ant Group
Weiqiang Wang
Affiliation:
Ant Group
Affiliation:
State Key Laboratory for Novel Software Technology, Nanjing University
Affiliation:
Zhejiang University
Abstract
Fine-grained Text-rich Image Understanding (Fine-grained TIU) is challenging for multimodal large language models (MLLMs) to accurately perceive and understand textual details from their long visual contexts.
However, existing benchmarks remain limited in scope and cannot comprehensively evaluate these capabilities.
In this paper, we introduce FRBench, a holistic benchmark that systematically covers all 90 combinations of six image types, three granularity levels, and five task domains, enabling a thorough evaluation for fine-grained TIU.
To construct high-quality data, we develop a versatile HTML-based synthesis pipeline that renders diverse text-rich images and derives source-traceable TIU annotations.
Specifically, we convert source images into HTML and edit evidence region related to the query to increase local information density.
Using this pipeline, we further automatically build a 34K training set and propose FineRich, a novel two-stage training method for fine-grained TIU, which includes: 1) a
prefix-guided
region-to-image OPSD stage that first strengthens basic fine-grained text recognition; and 2) a multi-task GRPO training stage further specializes the model across diverse TIU tasks.
Experiments show that FineRich achieves leading performance on FRBench while improving performance on other fine-grained TIU and general OCR benchmarks, demonstrating strong fine-grained capabilities and remarkable generalization.
Our code is available at https://github.com/inclusionAI/FineRich.
*
*
footnotetext:
This work was done during the first author’s internship at Ant Group.
†
Corresponding authors.
Contact: zhangbb@smail.nju.edu.cn, lizongyi.lzy@antgroup.com, yelan.lj@antgroup.com
Figure 1:
Overview of our FRBench, which is a holistic fine-grained text-rich image understanding benchmark across six text-rich image types, three granularity levels, and five task domains for fine-grained regions, covering all 90 <image, granularity, task> combinations.
Benchmark
Image Type
Task Type
Multi
Granularity
All
Combination
Region
Area
Ratio
Region
Annotation
Document
Infographics
Chart
Table
Slide
WebPage
Understanding
Grounding
Recognition
Referring
Parsing
OmniDocBench
ouyang2025omnidocbench
✓
✗
✗
✓
✓
✗
✗
✗
✗
✗
✓
✗
✗
-
Manual + Auto
PureDocBench
li2026puredocbench
✓
✗
✗
✓
✓
✗
✗
✗
✗
✗
✓
✗
✗
-
Auto
TIU-Bench
zhang2025tiubench
✓
✗
✓
✓
✗
✓
✓
✗
✗
✓
✗
✗
✗
-
Manual + Auto
Fox
liu2024fox
✓
✗
✗
✗
✗
✗
✓
✗
✓
✗
✗
✗
✗
7.17%
Auto
OCRBench v2
fu2025ocrbenchv2
✓
✓
✓
✓
✓
✓
✓
✓
✗
✓
✓
✗
✗
4.46%
Manual
DOGR
zhou2025dogr
✓
✗
✓
✗
✗
✗
✓
✓
✗
✓
✗
✗
✗
1.52%
Auto
VisualWebBench
liu2024visualwebbench
✗
✗
✗
✗
✗
✓
✓
✓
✓
✗
✗
✗
✗
1.43%
Manual + Auto
MMDocBench
zhu2026mmdocbench
✓
✓
✓
✓
✗
✗
✓
✓
✓
✗
✗
✗
✗
1.78%
Manual + Auto
FRBench
✓
✓
✓
✓
✓
✓
✓
✓
✓
✓
✓
✓
✓
1.15%
Auto
Table 1:
Comparison between FRBench and other TIU benchmarks. Here,
Multi-Granularity
refers to distinguish different ranges of region sizes,
All Combination
means coverage of all <image, task, granularity> combinations,
Region Area Ratio
is calculated by the average ratio of involved region areas to the full image area of each sample,
Region Annotation
specifically refers to the position of each region in image.
1
Introduction
Though MLLMs have attained strong performance on general OCR tasks
internvl35
;
mimovl7b
;
minicpm45v
;
kimik3
, they still struggle with fine-grained text-rich image understanding, which requires perceiving and understanding texts in small regions of a larger image
qwen25vl
;
qwen3vl
.
Redundant information in the long visual contexts can obscure fine-grained text details, causing MLLMs to overlook or misinterpret key information.
Recent works have sought to evaluate MLLMs on fine-grained TIU tasks
zhu2026mmdocbench
;
fu2025ocrbenchv2
;
liu2024visualwebbench
;
zhou2025dogr
;
liu2024fox
.
Despite their progress, existing fine-grained TIU benchmarks still fall short in:
1) limited image diversity: current benchmarks primarily focus on a few image types, such as documents, whereas text-rich images combine text with various visual elements and exhibit diverse layouts and visual structures across a broader range of image types;
2) incomplete task coverage: existing works tend to emphasize full-image analysis, whereas evaluating fine-grained TIU requires tasks that target local details, such as grounding and recognition within small regions;
and 3) no granularity differentiation: it is necessary to distinguish different granularity levels to reveal how model performance changes from coarse regions to fine details.
To comprehensively evaluate fine-grained TIU capabilities, we introduce FRBench, a holistic benchmark spanning six text-rich image types and five task domains focused on both global layouts and local details.
It distinguishes three granularity levels based on the area ratio of the target region to the full image, which are coarse-grained, fine-grained, and super fine—grained.
FRBench not only includes all these image, task, and granularity types but also covers all 90 combinations of them, enabling joint analysis across multiple dimensions, such as examining how each task difficulty varies with region sizes.
Moreover, as Table
1
shows, FRBench involves the lowest region area ratio among all compared benchmarks, allowing evaluation on finer text details.
Inspired by the diversity and flexibility of HTML, we propose a versatile HTML-based pipeline for synthesizing fine-grained text-rich images and annotations.
We first convert images from diverse sources into HTML
mathew2021docvqa
;
mathew2022infographicvqa
;
masry2022chartqa
;
tanaka2023slidevqa
;
wang2024webquest
;
liu2024visualwebbench
;
kim2024tablevqabench
and use their original question–answer pairs to locate the evidence DOMs.
Then we generate structurally similar but distracting new DOMs and insert them alongside the evidence DOM within its original container in the source HTML.
By increasing local information density, we ultimately obtain fine-grained samples.
Since HTML rendering can directly expose the text contents and region coordinates of DOMs, we can obtain accurate annotations for various region-level tasks, such as local text recognition.
Using this pipeline, we automatically generate 2,500 samples, of which 2,190 pass manual check and constitute FRBench.
It yields a pass rate of 87.6%, demonstrating the robustness of this synthesis pipeline.
We further synthesize 34K samples as training set and propose FineRich, a two-stage training method tailored to fine-grained TIU, which includes:
1) a
prefix-guided
region-to-image OPSD stage that strengthens basic fine-grained text recognition.
In this stage, the student model recognizes text in target region from the full image, while the teacher model’s input is the crop of target region, providing more precise supervision on text details.
Unlike Vision-OPD
(
yuan2026visionopd
)
, we additionally introduce a prefix guide to mitigate noise from the student model during the region-to-image OPSD.
It first compares the first
K
K
output tokens (prefix) of the student and teacher.
A mismatch indicates that the student has perceived incorrect region, where FineRich replaces its prefix with the teacher prefix to guide student to focus on correct regions and gradually optimize its grounding.
When their prefixes match, FineRich will retain the full student rollout to boost its fine-grained recognition;
and 2) a multi-task GRPO stage jointly optimizes multiple fine-grained TIU tasks with various task-specific rewards.
It develops expertise for each task, advancing the model from recognizing local text to understanding its semantic contents.
We evaluate both open-source and closed-source MLLMs on FRBench across all task, image, granularity types and their combinations, providing a comprehensive assessment of existing MLLMs on fine-grained TIU.
Experiments show that FineRich can substantially improve fine-grained TIU and achieves leading performance on our FRBench, where even the trained 4B model can outperform existing hundred-billion-parameter MLLMs.
It is worth noting that, FineRich also achieves gains on other fine-grained TIU benchmarks and general OCR benchmarks, suggesting its remarkable generalization.
Comprehensive ablations are conducted to demonstrate the contribution of the synthesized training data and components of the proposed FineRich training recipe, respectively.
2
Related Work
General OCR Benchmarks.
Existing OCR benchmarks cover diverse image types and tasks.
DocVQA
mathew2021docvqa
and InfographicVQA
mathew2022infographicvqa
evaluate document and infographic QA, while ChartQA
masry2022chartqa
, CharXiv
wang2024charxiv
, MMTab
zheng2024mmtab
, and TableVQA-Bench
kim2024tablevqabench
target charts and tables.
SlideVQA
tanaka2023slidevqa
, MMLongBench-Doc
ma2024mmlongbenchdoc
, WebSRC
chen2021websrc
, WebQuest
wang2024webquest
, and SeedBench2Plus
li2024seed
extend coverage to slides, multi-page documents, webpages, and maps.
Beyond QA, OCRBench
liu2024ocrbench
covers recognition and information extraction, while OmniDocBench
ouyang2025omnidocbench
and PureDocBench
li2026puredocbench
assess document parsing.
These benchmarks primarily emphasize overall recognition and understanding, whereas FRBench targets local textual details across image and task types.
Fine-grained Text-rich Image Understanding.
Recent benchmarks increasingly target local details.
Fox
liu2024fox
evaluates region-level recognition, DOGR
zhou2025dogr
examines document grounding and referring, and VisualWebBench
liu2024visualwebbench
assesses webpage elements.
MMDocBench
zhu2026mmdocbench
combines grounding, recognition, and QA with supporting-region annotations, while OCRBench v2
fu2025ocrbenchv2
includes text localization and handwritten content extraction.
TIU-Bench
zhang2025tiubench
broadens coverage through text reading and structured parsing.
However, image and task coverage remains uneven, with limited granularity differentiation.
FRBench instead covers all combinations of six image types, five tasks, and three granularity levels.
MLLMs for Fine-grained Text-rich Image Understanding.
Recent MLLMs emphasize text-rich image understanding through broad general OCR evaluations
internvl35
;
minicpm45v
;
mimovl7b
;
vteam2025glm45v
;
kimik3
;
qwen3.6-27b
;
qwen35
;
gpt55
;
gemini36
;
kimik26
, but dedicated fine-grained TIU evaluation remains limited.
Some MLLMs include benchmarks such as OCRBench v2
fu2025ocrbenchv2
, yet their reported results reveal persistent fine-grained challenges despite strong general OCR capabilities
qwen3vl
;
qwen25vl
;
qwen38
.
We systematically evaluate open-source and closed-source MLLMs of varying sizes across fine-grained dimensions.
We also introduce FineRich, a tailored two-stage training method that improves fine-grained perception and understanding, outperforming the evaluated MLLM baselines.
3
FRBench
Figure 2:
Overview of our HTML-based data synthesis pipeline.
We convert source images into HTMLs and then generate and insert new HTML DOMs to increase information density of local regions.
Via HTML rendering, we can obtain accurate DOM contents and coordinates as annotations for various TIU tasks.
3.1
Fine-grained Text-rich Image Synthesis
Inspired by diversity and flexibility of HTML,
which can simulate various types of text-rich images and allow modification of their visual appearance through DOM editing,
we propose a versatile HTML-based pipeline to synthesize annotations for fine-grained TIU.
Convert Image to HTML.
As shown in Figure
2
, we first collect diverse types of text-rich images from existing text recognition and understanding test sets
mathew2021docvqa
;
mathew2022infographicvqa
;
masry2022chartqa
;
tanaka2023slidevqa
;
kim2024tablevqabench
;
liu2024visualwebbench
;
wang2024webquest
.
We then use an MLLM
M
I
​
2
​
H
M_{I2H}
to convert these images into HTML.
Since this conversion may introduce information loss or structural distortions, we render the resulting HTML into images using Playwright
playwright
and compare them with the source images.
The similarity score
s
i
s_{i}
between source image
p
i
o
p_{i}^{o}
and HTML-rendered image
p
i
h
p_{i}^{h}
of the
i
i
-th sample is calculated as the average of three metrics: CLIP visual similarity, SSIM structure similarity and BLEU similarity between image texts extracted by EasyOCR
easyocr
.
Only samples with similarity scores above
T
s
T_{s}
are retained.
Obtain Evidence DOM and Generate New DOMs.
Then we leverage MLLM
M
L
M_{L}
to locate the evidence DOM in the generated HTML that support the question–answer pair associated with the source image.
Based on the evidence DOM, we use
M
L
M_{L}
to generate
n
i
n_{i}
new DOMs with similar structures but different contents.
To prevent generating too many new doms to cause excessive information density,
where final texts cannot be read, we dynamically determine
n
i
n_{i}
based on the original density of the evidence DOM container
c
i
c_{i}
.
In particular, if
c
i
c_{i}
contains sibling DOMs, it is considered moderately content-dense, and
n
i
n_{i}
will be set to
n
s
n_{s}
, where
n
s
n_{s}
denotes the number of existing DOMs in
c
i
c_{i}
.
Otherwise,
n
i
n_{i}
is set to
N
n
N_{n}
to ensure sufficient DOM expansion.
To prevent generated new doms from invalidating the source question–answer annotation, we additionally ask
M
L
M_{L}
to answer the source question based on evidence DOM and all generated new DOMs.
Only when the resulting answer matches the source answer will we retain the new DOMs.
Insert New DOMs.
Finally, we gather all existing DOMs in evidence DOM container together with generated new DOMs and calculate the scaling factor required to fit them within the container.
We apply CSS styles to keep container size fixed and scale all these DOMs during HTML rendering, thereby increasing local information density.
After converting this edited HTML into image via Playwright, we finally obtain fine-grained text-rich image.
3.2
Task Construction
We reuse the source question–answer pair for the synthesized image
p
f
p_{f}
to construct the understanding task.
From the rendered HTML, we obtain the evidence DOM text
t
r
t_{r}
and coordinates
b
r
b_{r}
for three region-centric tasks (Figure
2
).
Grounding requires predicting
b
r
b_{r}
given the question.
Recognition requires reading
t
r
t_{r}
from region-labeled image
p
f
′
p_{f}^{\prime}
, where the bounding box
b
r
b_{r}
is drawn on
p
f
p_{f}
.
Referring instead provides
b
r
b_{r}
as textual coordinates and asks for
t
r
t_{r}
, assessing visual perception and text–visual alignment.
We use
M
L
M_{L}
to generate OmniDocBench-format annotations
ouyang2025omnidocbench
from the HTML of
p
f
p_{f}
, requiring structured text recognition outputs.
For parsing, we further design fine-grained metrics to assess local detail preservation during full-image parsing.
3.3
Data Statistics
FRBench.
We synthesize 2,500 samples and perform multi-round manual verification: each sample is checked by at least one annotator, uncertain cases are reviewed by another, and a final random spot check covers 10% of samples.
We retain 2,190 samples, yielding an 87.6% acceptance rate.
FRBench comprises 876 images across six text-rich image types and five task domains, with distributions detailed in Appendix
.
Based on the evidence region-to-image area ratio
r
r
, we define three granularity levels: super fine-grained (
0
<
r
≤
0.2
%
0<r\leq 0.2\%
), fine-grained (
0.2
%
<
r
≤
2
%
0.2\%<r\leq 2\%
), and coarse-grained (
2
%
<
r
≤
100
%
2\%<r\leq 100\%
).
FRBench covers all 90 <image, task, granularity> combinations for holistic fine-grained TIU evaluation.
Its average
r
r
is 1.15%, a 59.79% reduction from the source HTML-rendered images and lower than those of the compared benchmarks (Table
1
), enabling finer-grained evaluation.
Training Data.
Using the same pipeline and images from existing training sets
mathew2021docvqa
;
mathew2022infographicvqa
;
masry2022chartqa
, we synthesize 14K samples across all five task domains for multi-task GRPO and 20K recognition samples for OPSD.
Only Image-to-HTML conversion requires a powerful MLLM and subsequent steps process limited-length HTML text.
We therefore replace
M
L
M_{L}
with a lightweight model
M
L
′
M_{L}^{\prime}
to reduce synthesis costs.
A manual spot check of 200 training samples yields an 83.5% acceptance rate, supporting cost-effective data synthesis.
4
Method
Figure 3:
Overview of FineRich. We first transfer crop-level recognition through prefix-guided region-to-image OPSD, then apply multi-task GRPO to refine recognition, referring, grounding, understanding, and parsing.
4.1
Prefix-guided Region-to-Image OPSD
Region-to-Image Transfer.
Fine-grained text regions are often small and difficult to locate and read amid dense surrounding content.
Given image
x
x
, instruction
q
q
, and evidence box
b
b
, the student reads the full image, while a frozen copy of its initial checkpoint serves as the teacher and reads the target crop.
The crop isolates local text, providing clearer supervision for fine-grained recognition.
Both score a response
z
z
under the same preceding text but different visual inputs:
P
S
,
t
=
π
θ
(
⋅
∣
x
,
q
,
z
<
t
)
,
P
T
,
t
=
π
T
(
⋅
∣
crop
(
x
,
b
)
,
q
b
,
z
<
t
)
,
P_{S,t}=\pi_{\theta}(\cdot\mid x,q,z_{<t}),\qquad P_{T,t}=\pi_{T}(\cdot\mid\operatorname{crop}(x,b),q_{b},z_{<t}),
(1)
where
q
b
q_{b}
requests transcription of the cropped text.
Building on this formulation, FineRich incorporates teacher-guided
prefix detection and correction, sparse token selection with
history-based reliability weighting, and subsequent multi-task
GRPO refinement.
Prefix Guidance and Correction.
An unreliable beginning can lead the student to continue reading the wrong content.
For recognition and referring, we check the first
K
K
tokens of a student rollout
y
y
against the teacher’s top-
k
k
candidate sets
𝒱
T
,
t
(
k
)
\mathcal{V}_{T,t}^{(k)}
, evaluated under the same student history
y
<
t
y_{<t}
.
If any token falls outside its candidate set, the teacher generates a replacement prefix
p
1
:
K
p_{1:K}
from the crop using its own history
p
<
t
p_{<t}
.
The student then regenerates the continuation:
z
=
{
p
1
:
K
⊕
y
^
>
K
,
if
​
∃
t
≤
K
:
y
t
∉
𝒱
T
,
t
(
k
)
,
y
,
otherwise
,
y
^
>
K
∼
π
θ
(
⋅
∣
x
,
q
,
p
1
:
K
)
,
z=\begin{cases}p_{1:K}\oplus\hat{y}_{>K},&\text{if }\exists\,t\leq K:\ y_{t}\notin\mathcal{V}_{T,t}^{(k)},\\
y,&\text{otherwise},\end{cases}\qquad\hat{y}_{>K}\sim\pi_{\theta}(\cdot\mid x,q,p_{1:K}),
(2)
where
⊕
\oplus
denotes concatenation.
The teacher prefix guides the student toward the target text while leaving the continuation student-generated.
The teacher re-scores
z
z
, and a prefix loss trains the student to reproduce the supplied beginning.
Sparse Refinement.
We focus KL supervision on uncertain or disputed tokens, while reducing supervision after unreliable generated text.
Let
𝒞
\mathcal{C}
contain response positions excluding supplied prefixes.
We rank them by
s
t
=
[
1
−
(
1
−
h
t
)
​
(
1
−
d
t
)
]
​
w
t
s_{t}=[1-(1-h_{t})(1-d_{t})]w_{t}
, where
h
t
h_{t}
is student entropy min–max normalized over
𝒞
\mathcal{C}
with denominator floor
10
−
6
10^{-6}
, and
d
t
=
JSD
⁡
(
P
~
T
,
t
,
P
~
S
,
t
)
/
log
⁡
2
d_{t}=\operatorname{JSD}(\widetilde{P}_{T,t},\widetilde{P}_{S,t})/\log 2
.
The distributions
P
~
\widetilde{P}
use the teacher’s top-100 tokens plus residual probability mass.
Reliability is
w
t
=
η
t
​
exp
⁡
[
clip
⁡
(
1
4
​
∑
i
∈
𝒞
,
i
<
t
v
i
,
−
4
,
0
)
]
w_{t}=\eta_{t}\exp[\operatorname{clip}(\frac{1}{4}\sum_{i\in\mathcal{C},i<t}v_{i},-4,0)]
,
where
v
i
=
clip
⁡
(
log
⁡
P
T
,
i
​
(
z
i
)
−
log
⁡
P
S
,
i
​
(
z
i
)
,
−
5
,
5
)
v_{i}=\operatorname{clip}(\log P_{T,i}(z_{i})-\log P_{S,i}(z_{i}),-5,5)
on teacher-supported tokens and zero otherwise.
We set
η
t
=
0
\eta_{t}=0
if any preceding candidate token falls outside the teacher’s top-100 support, and one otherwise.
Selecting the top
⌈
0.25
​
|
𝒞
|
⌉
\lceil 0.25|\mathcal{C}|\rceil
positions and removing zero weights gives
𝒮
\mathcal{S}
.
We minimize
ℒ
OPSD
=
𝔼
[
1
N
∑
t
∈
𝒮
w
t
KL
(
P
~
T
,
t
∥
P
~
S
,
t
)
+
λ
ℒ
prefix
]
,
\mathcal{L}_{\mathrm{OPSD}}=\mathbb{E}\!\left[\frac{1}{N}\sum_{t\in\mathcal{S}}w_{t}\operatorname{KL}(\widetilde{P}_{T,t}\|\widetilde{P}_{S,t})+\lambda\mathcal{L}_{\mathrm{prefix}}\right],
(3)
where
N
=
max
⁡
(
1
,
|
𝒞
|
)
N=\max(1,|\mathcal{C}|)
,
λ
=
0.1
\lambda=0.1
, and
ℒ
prefix
=
−
K
−
1
∑
t
=
1
K
log
π
θ
(
p
t
∣
x
,
q
,
p
<
t
)
\mathcal{L}_{\mathrm{prefix}}=-K^{-1}\sum_{t=1}^{K}\log\pi_{\theta}(p_{t}\mid x,q,p_{<t})
on corrected responses and zero otherwise.
Losses are averaged over responses; teacher targets and selection weights are detached.
At inference, only the student is needed.
4.2
Multi-Task GRPO Refinement
Starting from OPSD, we optimize five task domains, with Parsing split into document and table configurations.
Understanding, Recognition, and Referring use ANLS-style similarity; Grounding uses IoU.
Understanding and Grounding scores are multiplied by
0.9
+
0.1
​
f
0.9+0.1f
, where
f
f
indicates valid output format.
Document parsing averages normalized text edit similarity and table TEDS over available element types; table parsing uses TEDS alone.
For each input, the rollout policy samples
G
G
responses with rewards
R
i
R_{i}
.
GRPO
(
shao2024grpo
)
uses group-relative advantages and a token-averaged objective:
A
i
=
R
i
−
R
¯
σ
R
+
10
−
6
,
ℒ
GRPO
=
−
∑
i
,
t
[
ℓ
clip
​
(
r
i
,
t
,
A
i
)
−
β
​
D
^
i
,
t
]
∑
i
|
y
i
|
.
A_{i}=\frac{R_{i}-\bar{R}}{\sigma_{R}+10^{-6}},\qquad\mathcal{L}_{\mathrm{GRPO}}=-\frac{\sum_{i,t}[\ell_{\mathrm{clip}}(r_{i,t},A_{i})-\beta\widehat{D}_{i,t}]}{\sum_{i}|y_{i}|}.
(4)
Here
R
¯
\bar{R}
and
σ
R
\sigma_{R}
are the group reward mean and sample standard deviation, and
r
i
,
t
r_{i,t}
is the current-to-rollout token probability ratio.
The surrogate is
min
⁡
{
r
​
A
,
clip
⁡
(
r
,
0.8
,
1.2
)
​
A
}
\min\{rA,\operatorname{clip}(r,0.8,1.2)A\}
, floored at
3
​
A
3A
when
A
<
0
A<0
.
We use
β
=
0.01
\beta=0.01
and the sampled reference penalty
D
^
=
e
δ
−
δ
−
1
\widehat{D}=e^{\delta}-\delta-1
, where
δ
\delta
is the reference-to-current log-probability ratio. The reference remains frozen at the OPSD checkpoint.
5
Experiments
5.1
Benchmarks and Experimental Settings
Table 2:
Comparison results across five fine-grained TIU tasks. Here, the best results are in
bold
and the second-best results are
underlined
,
TxE
,
TDS
,
CDS
,
ROE
refer to TextEdit, Table TEDS, Chart TEDS and ReadOrderEdit, respectively.
Models
Params
Understanding
Grounding
Recognition
Referring
Parsing
ANLS
↑
\uparrow
EM
↑
\uparrow
IoU
↑
\uparrow
ANLS
↑
\uparrow
EM
↑
\uparrow
ANLS
↑
\uparrow
EM
↑
\uparrow
TxE
↓
\downarrow
TDS
↑
\uparrow
CDS
↑
\uparrow
ROE
↓
\downarrow
RTM
↑
\uparrow
RROD
↓
\downarrow
AVG
↑
\uparrow
Overall
↑
\uparrow
Closed-Source Models
GPT5.5
-
80.04
63.93
24.51
95.56
84.70
57.09
43.15
0.50
50.40
64.48
0.51
54.03
0.54
54.85
59.57
Gemini3.6
-
81.05
67.58
35.33
92.10
78.54
87.82
75.11
0.28
82.56
61.38
0.33
70.22
0.38
71.42
72.75
Open-Source Models
Qwen3-VL Series
Qwen3-VL-2B
2B
58.25
42.24
11.78
39.32
25.11
14.67
10.50
0.30
66.87
55.08
0.36
65.03
0.42
64.29
47.65
Qwen3-VL-4B
4B
74.73
58.45
15.95
73.85
51.83
35.44
21.00
0.22
67.77
56.63
0.31
64.67
0.40
66.83
58.41
Qwen3-VL-8B
8B
78.55
62.10
18.00
73.96
53.42
37.74
21.69
0.25
70.69
60.68
0.34
68.25
0.41
68.55
60.31
Qwen3-VL-235B
235B/22B
81.76
68.49
17.81
84.98
67.12
68.39
49.09
0.25
69.09
62.84
0.33
66.70
0.40
68.37
65.80
Qwen3.5 Series
Qwen3.5-2B
2B
65.01
49.77
6.88
25.29
9.59
9.42
3.88
0.43
49.69
51.55
0.44
50.67
0.55
52.18
39.41
Qwen3.5-4B
4B
70.28
54.57
9.84
70.21
45.43
14.42
6.85
0.39
61.51
34.29
0.38
53.42
0.48
52.51
46.85
Qwen3.5-9B
9B
80.19
66.89
13.47
78.65
55.48
24.95
12.79
0.36
65.78
58.33
0.40
58.82
0.49
61.78
55.55
Qwen3.5-27B
27B
81.91
65.98
19.56
88.06
69.18
51.96
30.37
0.30
67.00
56.46
0.34
62.37
0.42
63.86
62.11
Qwen3.5-122B
122B/10B
81.93
66.44
17.46
84.12
60.27
30.84
15.30
0.30
70.70
54.48
0.35
63.03
0.42
64.56
59.08
Qwen3.5-397B
397B/17B
82.19
67.58
20.79
87.63
71.92
39.08
22.15
0.35
57.02
54.27
0.38
52.72
0.53
57.20
57.31
Qwen3.8 Series
Qwen3.8-27B
27B
81.06
64.61
25.12
84.84
61.19
55.94
32.65
0.26
73.21
69.49
0.32
62.78
0.38
69.77
65.76
Qwen3.8-Flash
125B/6B
80.95
65.07
17.66
92.23
71.00
53.24
33.33
0.33
68.12
51.88
0.37
56.24
0.48
60.78
60.90
Others
MiMo-VL-7B-RL
7B
17.62
13.70
5.06
65.08
38.81
7.01
3.88
0.34
39.21
0.00
0.51
54.08
0.43
39.86
31.78
InternVL3.5-8B
8B
58.82
38.13
7.96
40.42
16.89
17.67
4.57
0.34
63.98
58.25
0.36
55.64
0.52
61.09
46.15
MiniCPM-V-4.5
9B
56.85
43.15
9.81
53.12
26.94
19.98
6.16
0.27
61.95
56.40
0.34
56.52
0.48
62.04
48.49
Qwen3.6-27B
27B
81.76
67.12
16.92
90.13
67.81
52.92
35.16
0.31
69.45
53.86
0.35
57.34
0.46
62.40
61.42
Qwen2.5-VL-72B
72B
65.61
49.54
10.58
81.92
59.59
51.95
30.82
0.31
69.86
59.23
0.38
60.34
0.50
64.54
58.53
GLM-4.6V
109B
68.77
54.79
26.05
67.28
41.55
60.11
38.13
0.34
65.75
28.74
0.37
61.81
0.49
55.59
55.57
GLM-5.3-Flash
320B/18B
79.18
64.38
9.20
90.34
69.18
16.50
5.71
0.35
69.20
48.51
0.39
59.84
0.50
60.74
54.77
Kimi-K2.6
1T/32B
80.71
65.75
27.61
73.41
39.95
40.66
19.41
0.30
77.78
46.87
0.35
64.22
0.45
64.80
60.20
Kimi-K3
2.8T/104B
77.74
63.47
13.67
89.09
68.72
20.68
10.96
0.32
80.58
57.50
0.35
63.31
0.49
67.34
58.82
Our Models
FineRich-4B (Ours)
4B
77.43
62.79
42.22
86.26
68.26
86.87
70.09
0.18
66.72
54.50
0.31
67.57
0.40
67.59
70.39
FineRich-8B (Ours)
8B
80.05
62.10
38.54
85.93
69.86
80.65
64.84
0.20
70.38
66.48
0.32
71.22
0.37
72.12
71.71
FineRich-27B (Ours)
27B
88.33
79.22
60.25
96.31
85.16
88.39
75.57
0.16
74.58
65.26
0.28
66.98
0.26
72.82
78.07
Benchmarks.
For fine-grained TIU, except for our FRBench, we also evaluate FineRich on Fox
liu2024fox
, DOGR
zhou2025dogr
, OCRBench v2
fu2025ocrbenchv2
, MMDocBench
zhu2026mmdocbench
, and VisualWebBench
liu2024visualwebbench
.
For general text recognition, we evaluate FineRich on OCRBench
liu2024ocrbench
, CC-OCR
yang2025ccocr
, SeedBench2Plus
li2024seed
, SlideVQA
tanaka2023slidevqa
and OmniDocBench
ouyang2025omnidocbench
.
Metrics.
For FRBench, we report
ANLS
↑
\uparrow
and
EM
↑
\uparrow
for understanding, recognition, and referring, and
IOU
↑
\uparrow
for grounding.
For parsing, we adopt
TextEdit
↓
\downarrow
,
Table TEDS
↑
\uparrow
, and
ReadOrderEdit
↓
\downarrow
from OmniDocBench
ouyang2025omnidocbench
, and
Chart TEDS
↑
\uparrow
from OCRBench v2
fu2025ocrbenchv2
.
We further introduce
Region Text Match (RTM
↑
\uparrow
)
and
Region Reading Order Distance (RROD
↓
\downarrow
)
to assess local detail preservation during full-image parsing (Appendix
).
Parsing
AVG
↑
\uparrow
averages four metrics:
1
−
TextEdit
1-\mathrm{TextEdit}
, Table TEDS, Chart TEDS, and RTM.
Following the metric-level aggregation protocol of OCRBench v2,
Overall
averages eight normalized metrics: these four parsing metrics, the three task-specific ANLS scores, and grounding IOU.
Here, since parsing comprises four distinct and important subtasks: text recovery, table parsing, chart parsing, and local evidence preservation, we retain their corresponding metrics when computing Overall.
Implementation Details.
For data synthesis, we leverage Kimi-K2.6
kimik26
as
M
I
​
2
​
H
M_{I2H}
to convert images into HTML.
For the following synthesis steps, we leverage Kimi-K2.6
kimik26
and Qwen3.8-27B as
M
L
M_{L}
and
M
L
′
M_{L}^{\prime}
for test and training data construction, respectively.
The image similarity score threshold
T
s
T_{s}
is 0.6 and the RTM threshold
T
R
​
T
​
M
T_{RTM}
during evaluation is 0.3.
The number of new DOMs to generate
N
n
N_{n}
is 3.
For training, we initialize FineRich-4B and FineRich-8B from Qwen3-VL-4B and Qwen3-VL-8B, respectively.
FineRich-27B is initialized from Qwen3.6-27B. We implement training in veRL.
For both training stages, we train the 4B and 27B models for one epoch and the 8B model for two epochs, with a learning rate of
1
×
10
−
6
1\times 10^{-6}
.
For OPSD, we use a frozen teacher, a prefix length of
K
=
4
K=4
, teacher top-100 token distributions, and a sparse token selection ratio of 25%.
The student and teacher are initialized from the same backbone.
Prefix checking uses the teacher’s top-1 prediction at each of the first four positions, i.e., a candidate-set size of
k
=
1
k=1
.
The prefix loss weight is set to
λ
=
0.1
\lambda=0.1
.
GRPO starts from the OPSD checkpoint, with a clipping range of
[
0.8
,
1.2
]
[0.8,1.2]
and a KL coefficient of
β
=
0.01
\beta=0.01
.
Each rollout batch contains 64 prompts with eight responses per prompt, divided into two actor minibatches of 256 responses each.
The maximum prompt and response lengths are 8,192 and 4,096 tokens, respectively.
For evaluation, we access closed-source models through APIs and deploy open-source models using vLLM on eight NVIDIA A100 GPUs.
For vLLM inference, we set temperature and top-
p
p
to 1.0 and allow up to 8,192 generated tokens.
Images are loaded at their stored resolutions, with an average width of 1,871 pixels and an average height of 2,103 pixels.
Models.
We conduct evaluation experiments with 21 open-source and 2 closed-source MLLMs on the proposed FRBench.
We select those open-source models with strong text-rich image understanding capabilities,
including Qwen2.5-VL
qwen25vl
, Qwen3-VL
qwen3vl
, Qwen3.5
qwen35
, Qwen3.6
qwen3.6-27b
and Qwen3.8
qwen38
series at different scales,
MiMo-VL-7B-RL
mimovl7b
, MiniCPM-V-4.5
minicpm45v
, InternVL3.5-8B
internvl35
, GLM-4.6V
vteam2025glm45v
, Kimi-K2.6
kimik26
and Kimi-K3
kimik3
.
For closed-source models, we evaluate recent GPT5.5
gpt55
and Gemini3.6
gemini36
.
5.2
Comparison Results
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
