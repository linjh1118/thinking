# 官方原文静态文字

来源：https://arxiv.org/html/2612.11348v2

GroovaScore: A Benchmark for Music Aesthetic Evaluation of Human-Created and AI-Generated Vocal and Instrumental Music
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
Music Aesthetic Benchmark
3.1
Music Aesthetic Evaluation Framework
3.2
Dataset Design and Construction
3.2.1
Overall Design
3.2.2
Human-Created Music Collection
3.2.3
AI-Generated Music Collection
3.2.4
Data Distribution Statistics
3.3
Annotation Protocol and Quality Control
3.3.1
Annotator Recruitment and Screening
3.3.2
Annotation Procedure
3.3.3
Inter-Annotator Agreement and Aesthetic Score Distributions
4
Experimental Results and Analysis
4.1
Track-level Music Aesthetic Evaluation Baselines
4.2
System-level Ranking Alignment with Human Experts
4.3
Effectiveness of Feedback-Guided Revision
4.4
Correlations Between Aesthetic Dimensions
5
Conclusion
6
Limitations and Future Work
7
Acknowledgments
References
8
Annotator Backgrounds
9
Annotation Interfaces
10
Prompt Template for Lyrics
11
Use of LLMs
License: arXiv.org perpetual non-exclusive license
arXiv:2612.11348v2 [cs.SD] 10 Dec 2026
GroovaScore
: A Benchmark for Music Aesthetic Evaluation of Human-Created and AI-Generated Vocal and Instrumental Music
Xinda Wu
1
Haoyu Wang
1
Fangqing Teng
Zhiyu Cui
Chenyang Yang
Yiyuan Peng
Lifang Wang
Guobin Ma
Guochen Yu
Yuan Zhou
Jinjie Gu
Huan Wang
*
Pengcheng Zhu
*
Groova Team, Ant Group
1
Equal contribution.
*
Corresponding authors (
{huan.wh, anling.zpc}@antgroup.com
)
Abstract
Automatic music aesthetic evaluation aims to algorithmically estimate human aesthetic judgments of music.
However, existing benchmarks remain heavily skewed toward AI-generated and vocal music, which constrains model generalization to human-created and instrumental music.
To address this, we introduce GroovaScore, a balanced benchmark spanning human-created and AI-generated music across both vocal and instrumental categories.
GroovaScore contains 10,532 annotated tracks (5,335 human-created and 5,197 AI-generated), comprising 7,844 vocal and 2,688 instrumental recordings balanced across diverse genres.
We further propose a six-dimensional evaluation framework covering five fine-grained aspects: lyrics, melody, arrangement, singing, and mixing, plus an overall quality score. Unlike prior acoustic-centric approaches, our framework explicitly incorporates lyric quality evaluation for vocal music.
Given the diversity of musical content and the subjectivity of aesthetic judgments, we establish a three-stage protocol to obtain reliable human annotations across these aesthetic dimensions.
The protocol comprises independent scoring with textual rationales, score-blind revision using peer rationales, and expert adjudication.
Extensive experiments demonstrate that our annotation protocol yields high correlation with expert ratings.
Github:
The code will be released as open source soon.
Figure 1
:
Ranking Agreement Between Music Aesthetic Evaluators and Human Experts
1
Introduction
The rapid proliferation of human-created and AI-generated music demands automatic aesthetic evaluation to support music selection, production workflows
(
Yao et al., 2025
;
Liu et al., 2025
)
, and generative model optimization
(
Cideron et al., 2024
)
.
Such evaluation must capture both overall quality and fine-grained perceptual attributes.
However, conventional audio quality metrics
(
Kilgour et al., 2019
;
Chinen et al., 2020
)
and general-purpose evaluators
(
Tjandra et al., 2025
;
Saeki et al., 2022
)
fail to capture the aesthetic dimensions of music
(
Yao et al., 2025
;
Wu et al., 2026
)
.
Developing reliable music aesthetic evaluators therefore calls for benchmarks with diverse musical content, well-defined evaluation dimensions, and high-quality human annotations.
Recent studies have made valuable progress in music aesthetic evaluation.
Audiobox Aesthetics
(
Tjandra et al., 2025
)
defines four general audio dimensions spanning speech, music, and sound, but lacks fine-grained musical dimensions.
SongEval
(
Yao et al., 2025
)
evaluates 2,399 full-length songs across five perceptual dimensions, while SongBench
(
Wu et al., 2026
)
expands this to 11,717 samples across seven musical dimensions.
However, both collections are predominantly AI-generated, leaving human-created music underrepresented.
MSAF-HiGIA
(
Lv et al., 2026
)
addresses this imbalance with 1,569 primarily human-created popular songs rated on five dimensions, yet mirrors the source skew in the opposite direction.
More recently, MADB
(
Zhang et al., 2026
)
broadens coverage to 9,999 tracks spanning both origins, with ten perceptual dimensions, one overall score, and textual rationales, each sample receiving approximately ten ratings.
Nevertheless, its genre distribution remains concentrated in popular styles, its AI-generated subset draws from only two generation systems, and it still overlooks instrumental music and explicit lyric assessment.
Despite these advances, three gaps persist.
First, existing benchmarks remain skewed in terms of musical sources, genres, or forms (e.g., vocal versus instrumental).
Second, no benchmark explicitly evaluates lyric quality as an independent dimension alongside acoustic attributes.
Third, existing annotation protocols lack rationale-driven feedback loops, offering no clear mechanisms to inspect disagreement causes, conduct targeted re-evaluation, and separate scoring errors from genuine aesthetic differences.
To address these gaps, we introduce GroovaScore, a large-scale benchmark comprising 10,532 samples spanning vocal and instrumental music with balanced coverage across sources (human-created vs. AI-generated) and diverse genres. For the human-created subset, we combine genre-balanced sampling, aesthetic quality stratification informed by large language model (LLM) score estimates, and expansion to diverse non-studio recordings (including covers, live performances, demos, remixes, and user-generated karaoke recordings [UGC]). For the AI-generated subset, we synthesize tracks using multiple commercial platforms and open-source models across different versions to capture broad variation in generative capabilities.
To evaluate such diverse musical content comprehensively, we define a six-dimensional evaluation framework comprising five fine-grained dimensions (lyrics, melody, arrangement, singing, and mixing) together with an overall aesthetic score.
Specifically, the lyrics dimension assesses textual quality across narrative coherence, poetic rhyme, emotional expressiveness, and singability.
For instrumental tracks, lyrics and singing are omitted as inapplicable.
For reliable annotations across these dimensions, we establish a three-stage protocol comprising independent annotation, feedback-guided revision, and expert adjudication. Each track is first rated independently by three annotators with textual rationales. Tracks with rating disagreements enter a targeted revision round where annotators re-rate the tracks using consolidated peer rationales as reference, while peer numerical scores are withheld to prevent conformity bias, followed by expert adjudication for persistent disputes.
Our main contributions are summarized as follows:
•
A balanced and diverse music aesthetic benchmark.
We construct GroovaScore, comprising 10,532 tracks spanning vocal and instrumental music with balanced coverage across sources (human-created vs. AI-generated) and diverse genres. The human-created subset combines genre-balanced sampling, aesthetic quality stratification, and varied non-studio recordings, while the AI-generated subset spans multiple commercial platforms and open-source model versions.
•
A six-dimensional evaluation framework incorporating lyric assessment.
We define five fine-grained dimensions (lyrics, melody, arrangement, singing, and mixing) alongside an overall aesthetic score. Unlike prior acoustic-centric benchmarks, our framework explicitly evaluates lyric quality while adapting flexibly to instrumental tracks.
•
A feedback-guided three-stage annotation protocol.
To improve annotation quality without introducing conformity bias, we establish a consensus workflow combining independent scoring with rationales, score-blind revision using anonymized peer rationales, and expert adjudication.
•
Extensive empirical validation and an open-source aesthetic evaluator.
Through comprehensive experiments on GroovaScore, we demonstrate that our evaluator outperforms existing baselines in track-level scoring and achieves strong system-level ranking alignment with human experts. Moreover, our analyses verify the utility of fine-grained feedback in guiding iterative music revision and uncover key inter-dimensional aesthetic correlations. We release our trained evaluator as an open-source tool to facilitate future research.
2
Related Work
Table 1
:
Comparison of music aesthetic benchmarks across music diversity, aesthetic granularity, and annotation reliability.
Benchmark
#Samples
Human / AI
Vocal / Inst.
#Dims
Lyric Dim.
Raters(
N
/
k
N/k
)
Adjudication
AES-Natural
(
Tjandra et al., 2025
)
1,000
1,000 / 0
–
/
–
4
–
–
/ 10
–
SongEval
(
Yao et al., 2025
)
2,399
≈
100
{\approx}100
/ 2,299
2,399 / 0
5
–
16 / 4
–
MSAF-HiGIA
(
Lv et al., 2026
)
1,569
1,459 /
≈
110
{\approx}110
1,569 / 0
5
–
4 / 4
Supplementary Expert Rating
SongBench
(
Wu et al., 2026
)
11,717
≤
1
​
K
{\leq}1\text{K}
/
≥
10.7
​
K
{\geq}10.7\text{K}
11,717 / 0
7
–
10 /
≥
3
{\geq}3
Expert Secondary Review & Exclusion
MADB
(
Zhang et al., 2026
)
9,999
≥
4.4
​
K
{\geq}4.4\text{K}
/
≥
2.8
​
K
{\geq}2.8\text{K}
≈
9
​
K
{\approx}9\text{K}
/
≈
1
​
K
{\approx}1\text{K}
11
–
30 / 9–11
Expert Secondary Review
*
GroovaScore (Ours)
10,532
5,335 / 5,197
7,844 / 2,688
6
✓
\checkmark
175 / 3
Feedback Revision & Expert Adjudication
Notes.
Human/AI: human-created / AI-generated. Vocal/Inst.: vocal / instrumental. Lyric Dim.: dedicated lyrical aesthetic evaluation. Raters (N/k): total annotators / ratings per sample. —: not reported or not applicable.
*Correspondence with the authors indicates that the expert secondary review in MADB involves batch-level rework upon failed quality checks.
Automatic music aesthetic evaluation aims to model human aesthetic judgments across fine-grained dimensions, going beyond conventional metrics of acoustic fidelity and objective similarity
(
Kilgour et al., 2019
;
Tjandra et al., 2025
)
. As music generation advances, such benchmarks become indispensable for evaluating generative models and aligning their outputs with human perception
(
Liu et al., 2025
;
Yao et al., 2025
;
Wu et al., 2026
;
Zhang et al., 2026
)
. To this end, we present a systematic taxonomy of existing benchmarks along three core axes: music diversity, aesthetic granularity, and annotation reliability (summarized in Table
1
).
AES-Natural
(
Tjandra et al., 2025
)
contains 1,000 music clips of 20–50 seconds, each rated by 10 trained annotators across four general acoustic dimensions. To move beyond short clips, SongEval
(
Yao et al., 2025
)
targets full-length vocal music with 2,399 songs evaluated by 16 annotators across five perceptual dimensions, though the collection remains heavily skewed toward AI-generated content. Also targeting full-length AI-generated music, SongBench
(
Wu et al., 2026
)
advances granularity by expanding evaluation to seven fine-grained dimensions, with 11,717 samples each rated by at least three of ten calibrated experts. MSAF-HiGIA
(
Lv et al., 2026
)
likewise evaluates full-length music but draws predominantly from human-created sources, comprising 1,569 popular songs each rated by up to four music experts across five music-specific dimensions.
More recently, MADB
(
Zhang et al., 2026
)
broadens coverage to 9,999 human-created and AI-generated music samples, including instrumental music, with ten perceptual dimensions and one overall score. Each sample receives approximately ten ratings from a pool of 30 annotators, accompanied by textual rationales justifying the scores.
Crucially, given the highly subjective nature of music aesthetics, these benchmarks deploy various adjudication mechanisms to forge reliable perceptual consensus, transitioning from unadjudicated ratings in early works
(
Tjandra et al., 2025
;
Yao et al., 2025
)
to supplementary expert assessments
(
Lv et al., 2026
)
and secondary expert reviews
(
Wu et al., 2026
;
Zhang et al., 2026
)
.
Despite this progress, existing benchmarks still face three fundamental challenges. First, musical diversity remains unevenly represented. Human-created music needs broader sampling across styles and quality levels. AI-generated collections need to keep pace with rapidly evolving generation models. Existing benchmarks also predominantly focus on vocal music, with limited coverage of instrumental music.
Second, lyrics are integral to vocal music, yet lyric quality is rarely assessed as a dedicated dimension. Explicit lyric evaluation is therefore needed both to capture this component and to examine its correlations with other aesthetic dimensions.
Third, the inherent subjectivity of music aesthetics complicates the acquisition of reliable annotations. Existing benchmarks improve consistency through training and calibrating annotators, multiple independent ratings, and expert quality-control reviews
(
Yao et al., 2025
;
Wu et al., 2026
;
Zhang et al., 2026
)
. A key challenge is to reconcile divergent aesthetic judgments under shared evaluation criteria and establish reliable perceptual consensus.
3
Music Aesthetic Benchmark
3.1
Music Aesthetic Evaluation Framework
Producing a song generally involves five key stages, namely lyric writing, melody composition, instrumental arrangement, vocal recording, and audio mixing
(
Gibson, 2019
)
.
Inspired by this standardized pipeline, we propose a multi-dimensional music aesthetic evaluation framework consisting of five local dimensions, each corresponding to one of the aforementioned production stages, and one global dimension for the overall quality:
•
Lyrics:
Evaluates lyrical quality in terms of narrative coherence, poetic rhyme, emotional expressiveness, and singability.
•
Melody:
Evaluates the melodic line in terms of pitch contour, rhythmic flow, structural progression, and memorability.
•
Arrangement:
Evaluates instrumental orchestration, texture layering, section transitions, and how well the accompaniment supports the main melody or lead vocal.
•
Singing:
Evaluates vocal delivery across pitch and rhythm accuracy, breath control, articulation clarity, vocal naturalness, and timbral expressiveness.
•
Mixing:
Evaluates post-production audio quality, focusing on vocal-instrumental balance, dynamic control, spectral clarity, and overall sonic cleanliness.
•
Overall:
Evaluates the holistic listening experience beyond individual aspects, judging cross-element harmony, stylistic consistency, and overall emotional impact.
For instrumental pieces without vocals, the
Lyrics
and
Singing
dimensions are omitted from the evaluation. This stage-aligned design enables rapid issue localization and targeted feedback for iterative optimization.
3.2
Dataset Design and Construction
3.2.1
Overall Design
GroovaScore is designed for the comprehensive aesthetic evaluation of both human-composed and AI-generated music, spanning vocal and instrumental tracks as core evaluation targets. Grounded in cultural context and the linguistic backgrounds of its Chinese- and English-speaking annotators, the benchmark focuses on mainstream Western and Chinese musical styles, with vocal tracks primarily featuring English and Chinese. To ensure balanced representation and prevent style bias, it further applies balanced sampling across these genres.
3.2.2
Human-Created Music Collection
We construct the human-created subset to cover diverse musical styles, production conditions, and aesthetic quality levels. Samples are drawn primarily from an internal music corpus through four stages: metadata-based sampling, sample screening, aesthetic stratification, and coverage expansion.
First, candidate tracks are randomly sampled across genres via metadata tags.
Second, these candidates are filtered by our music data processing pipeline to remove
samples with mismatched lyrics, profanity, and incorrect language or genre labels.
Third, stratified sampling is performed using preliminary Overall scores generated by
Gemini
(
Google DeepMind, 2026
)
to ensure balanced coverage across score intervals;
these scores serve solely as a sampling aid rather than ground-truth annotations.
Finally, to equip models for diverse real-world evaluation scenarios, GroovaScore goes
beyond standard studio releases by incorporating covers, live performances, demos,
remixes, and user-generated karaoke recordings. Because these tracks naturally excel in certain aspects while falling short in others, exposure to such varied audio enables models to assess each aesthetic dimension independently rather than relying on holistic impressions, fostering fine-grained discernment and strong generalization.
3.2.3
AI-Generated Music Collection
We construct the AI-generated subset to capture diversity in both music quality and acoustic characteristics. Samples are synthesized using multiple commercial platforms and open-source models in different versions to mitigate aesthetic distribution bias from over-reliance on a few sources. The collection consists of three stages: user request construction, prompt formulation, and music generation.
Figure 2
:
Overview of the GroovaScore Benchmark.
Qwen3.8-Max
(
Qwen Team, 2026
)
is used to construct realistic user requests covering
attributes such as vocal gender, genre, mood, instrumentation, usage scenario, and theme,
and to convert them into model-compatible style descriptions. These descriptions, along with generated lyrics for vocal tracks (left blank for instrumental ones), are then fed to the selected systems to produce music. At each stage of the construction process, automated filtering and manual spot checks are applied to remove samples exhibiting semantic contradictions, duplication, textual errors, or audio-prompt mismatches.
In total, 10 proprietary commercial model versions and 5 open-source models are utilized to synthesize music for both the In-Distribution (ID) dataset and the Out-of-Distribution (OOD) test set. The commercial systems comprise Suno (V5.5, V6)
(
Suno, 2026
)
, Mureka (V9, V9.5)
(
Mureka, 2026
)
, MiniMax (V2.5, V2.6)
(
MiniMax, 2026
)
, Lyria (3.5, 3 Pro)
(
Google DeepMind, 2026
)
, StepAudio 3 Music
(
StepFun, 2026
)
, and HappyShrimp 1.0 (Latest)
(
HappyShrimp, 2026
)
, while the open-source models include MiniMax-Music 3
(
MiniMax, 2026
)
, YuE 2
(
Yuan et al., 2026
)
, ACE-Step 1.5
(
Gong et al., 2026
)
, LeVo
(
Lei et al., 2025
)
, and DiffRhythm 2
(
Jiang et al., 2025
)
.
3.2.4
Data Distribution Statistics
GroovaScore contains 10,532 tracks: 5,335 human-created and 5,197 AI-generated, of which 7,844 are vocal and 2,688 are instrumental. The total duration is 569.8 hours, averaging 3.25 minutes per track. Chinese-language vocals, English-language vocals, and instrumentals account for 38.1%, 36.4%, and 25.5%, respectively.
Figure
2
illustrates the data distributions of the 9,828-track ID dataset. In addition, the OOD test sets comprise 416 vocal tracks (
4
​
tracks
×
8
​
genres
×
13
​
systems
4\text{ tracks}\times 8\text{ genres}\times 13\text{ systems}
, equally split between Chinese and English) and 288 instrumental tracks (
4
​
tracks
×
12
​
genres
×
6
​
systems
4\text{ tracks}\times 12\text{ genres}\times 6\text{ systems}
), with detailed specifications of the synthesis systems provided in Section
4.2
.
Figure
2
shows 10 vocal genres, with Pop being the largest. The seven largest genres contain 703–851 tracks each, with generally comparable human and AI counts. Latin, Country, and Chinese styles have smaller volumes, constrained by linguistic and regional limitations, as well as by a limited internal music library. Another 960 human-created vocal tracks are reported separately as Cover, Live, Demo, Remix, and UGC. The ID instrumental collection covers 12 genres, each containing 100 human-created and 100 AI-generated tracks.
Figure
2
also shows the proportion of tracks synthesized by each AI music system across vocal and instrumental music, with each system generating a nearly uniform number of tracks across genres.
3.3
Annotation Protocol and Quality Control
3.3.1
Annotator Recruitment and Screening
To support large-scale music aesthetic annotation, we recruited 487 candidates through crowdsourcing. After guideline training, candidates were screened via a rule-comprehension test and trial annotation on an expert-verified reference set. Only those whose ratings closely matched the reference with no abnormal patterns were retained. This yielded 175 qualified annotators (35.9% pass rate). Annotator backgrounds are summarized in
Appendix
8
.
3.3.2
Annotation Procedure
Music aesthetic evaluation is inherently subjective. Research on subjective annotation suggests that disagreements can contain informative differences in perspective rather than merely reflecting annotation errors
(
Anand et al., 2024
)
. Discarding tracks solely because of inconsistent ratings could distort the intended genre distribution and waste completed annotation work. Therefore, we adopt a three-stage procedure comprising independent annotation, feedback-guided revision, and expert adjudication. The annotation interfaces are illustrated in
Appendix
9
.
Stage 1: Independent annotation.
Each track is independently rated by three randomly assigned qualified annotators across all aesthetic dimensions on a 1.0–5.0 scale with 0.5-point increments. Annotatorsare also required to provide brief textual rationales that focus primarily on perceived musical shortcomings. These rationales are intended to encourage deliberate judgments, help identify misunderstood criteria or low-quality annotations, and support subsequent revision and adjudication.
For each dimension, we define the score range as the maximum minus the minimum across the three ratings. If any dimension’s range reaches 1.5 or above, the entire track is flagged and all applicable dimensions are submitted for revision. During the initial annotation, 63.95% of tracks were flagged according to this criterion, with disagreement spanning 1–2 dimensions in 4,036 tracks, 3–4 in 1,935, and 5–6 in 764, revealing widespread rating divergence among qualified annotators.
Figure 3
:
Vocal and Instrumental Music Aesthetic Score Distributions.
Stage 2: Feedback-guided revision.
For each flagged track, the rationales from all three annotators are consolidated and returned to the corresponding annotators together with their own previous scores. Other annotators’ numerical scores are withheld to discourage direct copying and reduce conformity-driven shifts in the rating distribution. By providing case-specific feedback beyond the guidelines alone, this stage helps annotators reconsider their judgments and reduces cases requiring expert adjudication. After revision, disagreements persisted for nearly 2,000 tracks, which were referred to Stage 3 for adjudication.
Stage 3: Expert adjudication.
Tracks with unresolved disagreements are escalated to in-house experts for final adjudication. Each track is assigned to one expert, who determines the final aesthetic scores by considering the audio, annotation guidelines, and the three annotators’ ratings and rationales. Cases that remain unclear are resolved through discussion among experts. For all other approved tracks, the final score per dimension is the mean of the accepted annotator ratings.
3.3.3
Inter-Annotator Agreement and Aesthetic Score Distributions
Inter-annotator agreement is assessed via Krippendorff’s
α
\alpha
(
Krippendorff, 2018
)
, which captures individual-level consistency, and Intraclass Correlation Coefficient (
ICC
⁡
(
1
,
3
)
\mathrm{ICC}(1,3)
)
(
Koo and Li, 2016
)
, which measures the reliability of three-annotator averaged scores. Both metrics are computed separately for each aesthetic dimension on all ratings collected after feedback-guided revision but prior to expert adjudication.
Across dimensions,
α
\alpha
ranged from 0.584 to 0.686, indicating moderate agreement among annotators. This likely reflects the diverse difficulty of GroovaScore’s samples and variation in annotators’ aesthetic preferences. While
ICC
⁡
(
1
,
3
)
\mathrm{ICC}(1,3)
ranged from 0.831 to 0.886, confirming good reliability of the averaged scores
(
Koo and Li, 2016
)
.
After annotation, the resulting ratings (Figure
3
) are approximately normal for all dimensions (six for vocal, four for instrumental), peaking around 3.5. Scores span the entire 1–5 range, ensuring coverage across quality levels.
Table 2
:
In-Distribution evaluation results across aesthetic dimensions on AI-generated and human-created music.
Dimension
AI-Generated Music
Human-Created Music
MAE
↓
\downarrow
LCC
↑
\uparrow
SRCC
↑
\uparrow
KTAU
↑
\uparrow
MAE
↓
\downarrow
LCC
↑
\uparrow
SRCC
↑
\uparrow
KTAU
↑
\uparrow
Results on Vocal Music:
Lyrics
0.4702
0.7741
0.7726
0.5976
0.4492
0.7543
0.7565
0.5858
Melody
0.2855
0.8245
0.7051
0.5541
0.2998
0.6752
0.6269
0.4868
Arrangement
0.2887
0.8311
0.7113
0.5620
0.3093
0.7154
0.6228
0.4852
Singing
0.2975
0.8399
0.7129
0.5614
0.3933
0.7556
0.6904
0.5413
Mixing
0.2748
0.8457
0.7175
0.5666
0.3051
0.7322
0.6232
0.4817
Overall
0.2882
0.8585
0.7458
0.5935
0.3735
0.7852
0.6700
0.5268
Overall (SongBench)
0.6937
0.5315
0.4436
0.3099
0.6958
0.4240
0.3560
0.2600
Musicality (SongEval)
0.8486
0.6343
0.4896
0.3480
0.7170
0.3810
0.3441
0.2444
Results on Instrumental Music:
Melody
0.3116
0.8643
0.8613
0.7212
0.2721
0.7831
0.7652
0.6304
Arrangement
0.3240
0.8618
0.8567
0.7162
0.2806
0.7681
0.7287
0.6008
Mixing
0.3578
0.7743
0.7646
0.6138
0.2150
0.6526
0.6243
0.5070
Overall
0.2863
0.8826
0.8854
0.7485
0.2346
0.7818
0.7604
0.6364
4
Experimental Results and Analysis
4.1
Track-level Music Aesthetic Evaluation Baselines
To establish foundational baselines on our benchmark, we evaluate existing music evaluation models alongside a SongEval model retrained on our dataset. Specifically, we adopt SongEval and SongBench as our baselines and assess the alignment between their predictions and expert annotations at the track level.
Datasets and Implementation Details.
We hierarchically partition the 9,828 in-distribution tracks into four subsets, namely Vocal-Human, Vocal-AI, Instrumental-Human, and Instrumental-AI, and perform an 8:1:1 stratified random split by genre and generation system within each subset. For training, we adopt the pre-trained MuQ
(
Zhu et al., 2025
)
as the self-supervised backbone to extract musical representations. All training runs are conducted on 2 NVIDIA A100 GPUs with a batch size of 4, using the AdamW optimizer and a
CosineAnnealingLR
scheduler with an initial learning rate of
1
×
10
−
4
1\times 10^{-4}
.
For the aesthetic evaluation of lyrics, Qwen3.8-Max is directly employed in its thinking mode to perform reasoning-based prediction, with representative reasoning examples provided in Appendix
10
.
Evaluation Metrics.
We report four standard metrics: Mean Absolute Error (MAE) to measure absolute prediction error, Pearson Linear Correlation Coefficient (LCC)
(
Sedgwick, 2012
)
to assess linear correlation, and Spearman’s Rank Correlation Coefficient (SRCC)
(
Sedgwick, 2014
)
along with Kendall’s Tau (KTAU)
(
McLeod, 2005
)
to evaluate rank-order consistency.
Results and Analysis.
Table
2
reports the in-distribution results. Our model consistently achieves strong agreement with expert annotations across all aesthetic dimensions, with overall LCC/SRCC of 0.86/0.75 on AI-generated vocal music and 0.88/0.89 on AI-generated instrumental music, while keeping MAE below 0.36 in all settings. On human-created music, performance remains solid but degrades systematically: overall LCC/SRCC fall to 0.79/0.67 on vocal tracks and 0.78/0.76 on instrumental ones. The degradation is most pronounced on vocal tracks, where MAE rises from 0.29 to 0.37 and LCC falls from 0.86 to 0.79, with the largest dimension-level gaps on Singing (0.84 vs. 0.76) and Melody (0.82 vs. 0.68).
By contrast, on instrumental music human-created tracks yield a lower MAE (0.23) than AI-generated ones (0.29) yet also lower LCC/SRCC (0.78/0.76 vs. 0.88/0.89), suggesting that predictions on human-created instrumentals cluster closer to the mean and therefore rank less well.
Across dimensions, performance is fairly uniform on AI-generated vocal music, with LCC ranging from 0.77 (Lyrics) to 0.85 (Mixing); on human-created music the spread widens, with Melody exhibiting the largest AI/human gap on vocal tracks (0.82 vs. 0.68) and Mixing on instrumental tracks (0.77 vs. 0.65). Overall, these patterns suggest greater aesthetic variance in human-created music that is harder to capture at the ordinal level.
Finally, existing baselines show constrained cross-benchmark generalization, as SongBench and SongEval achieve an overall LCC of 0.53 and 0.63 on AI-generated vocal music, respectively, falling notably short of our model. This performance gap indicates that current evaluators are prone to performance degradation under emerging generative models and struggle even further when generalizing to human-composed music compared to AI-generated music.
Table 3
:
System-level ranking alignment with human experts on the OOD test set.
Rank
System
Samples
Expert
GroovaScore
Δ
\Delta
Rank
SongBench
Δ
\Delta
Rank
SongEval
Δ
\Delta
Rank
Results on the OOD vocal test set:
1
Suno V5.5
32
4.3688
3.6126
+
1
+1
6.4692
+
3
+3
4.3335
+
4
+4
2
Suno V6
32
3.9281
3.5209
+
2
+2
6.2841
+
5
+5
4.3441
+
2
+2
3
Mureka V9.5
32
3.8906
3.7489
−
2
-2
6.4105
+
3
+3
4.2986
+
4
+4
4
Lyria 3.5
32
3.7125
3.4452
+
1
+1
6.5109
−
1
-1
4.3266
+
2
+2
5
Lyria 3 Pro
32
3.6906
3.5701
−
2
-2
6.6741
−
4
-4
4.4118
−
3
-3
6
MiniMax V2.6
32
3.5500
3.4399
0
0
6.1918
+
3
+3
4.1196
+
3
+3
7
StepAudio 3 Music
32
3.5312
3.4159
0
0
6.5773
−
5
-5
4.3797
−
4
-4
8
MiniMax-Music 3
32
3.4781
3.3722
+
1
+1
5.9269
+
2
+2
4.1465
+
2
+2
9
HappyShrimp 1.0
32
3.4500
3.3245
+
1
+1
6.2309
−
1
-1
4.5388
−
8
-8
10
YuE2
32
3.3531
3.3773
−
2
-2
6.3229
−
5
-5
4.2695
−
2
-2
11
ACE-Step 1.5
32
2.9469
2.7125
0
0
5.8279
0
0
3.7208
0
0
12
LeVo
32
2.5781
2.4528
0
0
5.5241
0
0
3.6478
0
0
13
DiffRhythm 2
32
2.5156
2.1553
0
0
5.1123
0
0
3.5754
0
0
MAE
↓
\downarrow
0.9231
2.4615
2.6154
SRCC
↑
\uparrow
0.9451
0.6593
0.5989
KTAU
↑
\uparrow
0.8462
0.4872
0.4615
Results on the OOD instrumental test set:
1
Mureka V9.5
48
4.1693
3.9079
0
0
–
–
–
–
2
Suno V6
48
3.9219
3.7942
0
0
–
–
–
–
3
Lyria 3 Pro
48
3.9011
3.7731
0
0
–
–
–
–
4
Stable Audio 3
48
3.0209
3.1025
+
1
+1
–
–
–
–
5
MiniMax V2.5
48
2.9245
3.1233
−
1
-1
–
–
–
–
6
ACE-Step 1.5
48
2.4167
2.5233
0
0
–
–
–
–
MAE
↓
\downarrow
0.3333
–
–
SRCC
↑
\uparrow
0.9429
–
–
KTAU
↑
\uparrow
0.8667
–
–
Notes.
Scores are system-level averages on each evaluator’s original scale.
Δ
​
Rank
=
r
evaluator
−
r
expert
\Delta\mathrm{Rank}=r_{\mathrm{evaluator}}-r_{\mathrm{expert}}
;
positive values indicate that an evaluator ranks a system below the experts.
4.2
System-level Ranking Alignment with Human Experts
Beyond track-level scoring, a key application of automatic aesthetic evaluators is ranking music generation systems as a scalable proxy for human listening tests. For each evaluator, systems are ranked by the average score across all aesthetic dimensions. On the OOD vocal subset, unseen models absent from the ID data (such as YuE2, StepAudio 3 Music, MiniMax-Music 3, and HappyShrimp 1.0) are incorporated to evaluate generalization to novel systems. Across all 13 vocal systems, we compare the system rankings of GroovaScore against SongBench and SongEval relative to human expert ratings. Since both baselines are restricted to vocal music, ranking alignment on the 6 instrumental systems is evaluated solely for GroovaScore against human experts.
Results and Analysis.
Table
3
reports results for 13 vocal systems with 32 tracks per system and six instrumental systems with 48 tracks per system. On the vocal subset, GroovaScore achieves an SRCC of 0.95 and KTAU of 0.85, outperforming SongBench (0.66 and 0.49) and SongEval (0.60 and 0.46), while lowering the mean absolute rank difference to 0.92 compared with 2.46 and 2.62. GroovaScore’s largest absolute rank difference is two positions, compared with five for SongBench and eight for SongEval.
For the four highlighted unseen vocal systems, GroovaScore exactly recovers StepAudio 3 Music’s seventh place and differs from experts by one position for MiniMax-Music 3 and HappyShrimp 1.0, and by two for YuE2. In contrast, SongBench ranks StepAudio 3 Music second, while SongEval ranks HappyShrimp 1.0 first rather than ninth. In absolute rank difference, GroovaScore matches or improves upon both baselines for each of these four systems. These results demonstrate that GroovaScore generalizes reliably when ranking the unseen systems on the OOD test set. In contrast, systems such as StepAudio 3 Music and HappyShrimp 1.0 appear to have undergone post-training optimization using existing evaluation metrics, yielding noticeably higher ratings under those evaluators, whose rankings diverge from human expert rankings.
On the instrumental subset, GroovaScore obtains an SRCC of 0.94, KTAU of 0.87, and mean absolute rank difference of 0.33. It exactly matches four of six expert ranks, including the top three systems and ACE-Step 1.5 in last place. The only mismatch is an adjacent swap between Stable Audio 3 Medium and MiniMax V2.5. These instrumental results provide additional evidence of agreement with expert preferences beyond the vocal setting.
4.3
Effectiveness of Feedback-Guided Revision
In this subsection, we evaluate the effectiveness of Stage 2, the feedback-guided revision step designed to refine initial ratings by incorporating peer rationales. Specifically, we compare several feedback-guided revision strategies and examine annotation quality before and after Stage 2. This analysis verifies whether incorporating peer feedback genuinely improves both inter-annotator agreement and alignment with expert ground truth, rather than merely inducing superficial consensus.
Table 4
:
Comparison of annotation consistency and error metrics across different feedback configurations during the review process.
Group
Feedback Configuration
Stage 1
Stage 2
MAE
𝚫
\mathbf{\Delta}
MAE
Krippendorff’s
α
\alpha
ICC(1,3)
Rubric
Self-S
Self-R
Oth-S
Oth-R
LLM
(Residual/Total)
Indiv.
Group
Indiv.
Group
R1
✓
✓
✓
×
×
×
63
40/63 (63%)
0.760
0.566
−
0.139
-0.139
−
0.066
-0.066
−
0.094
-0.094
−
1.792
-1.792
R2
✓
✓
✓
×
✓
×
21
1/21 (5%)
0.468
0.452
−
0.342
-0.342
−
0.008
-0.008
+
0.252
+0.252
+
0.520
+0.520
R3
✓
✓
✓
✓
✓
×
49
6/49 (12%)
0.442
0.374
−
0.293
-0.293
+
0.007
+0.007
+
0.277
+0.277
+
0.577
+0.577
R4
✓
✓
✓
✓
✓
✓
107
23/107 (21%)
0.936
0.625
−
0.215
-0.215
−
0.013
-0.013
+
0.334
+0.334
+
0.585
+0.585
Notes.
The Stage 1 column reports the number of aesthetic dimensions with remaining rating disagreements after the initial independent annotation, whereas the Stage 2 column indicates the number of disputed dimensions remaining after applying different feedback-guided revision strategies.
Setup.
We randomly sample 50 high-disagreement tracks from Stage 1, each involving three disputed dimensions (score range
≥
1.5
\geq 1.5
), to evaluate four Stage 2 revision strategies.
Each strategy is assigned to a separate group of six annotators, preserving the Stage 1 setting of three annotations per track.
As shown in Table
4
, these strategies differ in peer information visibility and LLM assistance, selectively exposing five reference cues during revision:
the annotator’s own initial score (Self-S) and rationale (Self-R),
peers’ initial scores (Oth-S) and rationales (Oth-R),
and LLM-generated feedback guidance (LLM) based on the evaluation rubric (Rubric) and annotators’ initial scores and rationales.
We measure alignment with expert-adjudicated ground truth using individual- and group-level MAE (and
Δ
​
MAE
\Delta\mathrm{MAE}
), and inter-annotator agreement using
ICC
⁡
(
1
,
3
)
\mathrm{ICC}(1,3)
and Krippendorff’s
α
\alpha
.
Results and Analysis.
As shown in Table
4
, all four Stage 2 strategies reduce individual-level MAE (
Δ
​
MAE
<
0
\Delta\mathrm{MAE}<0
), confirming the overall effectiveness of second-stage revision on high-disagreement tracks.
However, performance varies considerably across reference configurations, with
R2
(withholding peer scores while providing anonymized peer rationales) achieving the largest individual MAE reduction, outperforming variants that expose peer numerical scores or incorporate LLM assistance. We attribute this to three factors. First, revealing exact peer ratings induces a strong anchoring effect that fosters blind conformity and spurious consensus rather than genuine error correction, whereas rationale-only feedback prompts annotators to re-listen and re-evaluate musical details against the evaluation guidelines.
Second, LLM-generated feedback proves less effective than purely human peer rationales (
R2
), suggesting that current LLMs still lag behind human experts in fine-grained musical aesthetic judgment and may introduce distracting bias during revision.
Third, although
R1
(self-information only) lowers the group-mean MAE, its post-revision
ICC
⁡
(
1
,
3
)
\mathrm{ICC}(1,3)
and Krippendorff’s
α
\alpha
remain negative, with a residual disagreement rate of 63% (range
≥
1.5
\geq 1.5
). This indicates that self-reflection alone fails to resolve inter-annotator disagreements, leaving group averages statistically unreliable.
In contrast,
R2
reduces both individual- and group-level errors, shifts
ICC
⁡
(
1
,
3
)
\mathrm{ICC}(1,3)
and
α
\alpha
from negative to positive, and lowers the residual disagreement to 5%, demonstrating that rationale-only revision with human peer feedback yields synergistic gains in accuracy and consistency.
4.4
Correlations Between Aesthetic Dimensions
Figure 4
:
Correlations between music aesthetic dimensions.
We examine the relationships between aesthetic score axes and compare their correlation patterns across AI-generated and human-created music. We compute pairwise Pearson correlations separately for vocal and instrumental music. Vocal music is evaluated along six axes: Lyrics, Melody, Arrangement, Singing, Mixing, and Overall. Instrumental music includes four axes: Melody, Arrangement, Mixing, and Overall.
As shown in Figure
4
, all score axes are positively correlated. For vocal music, the strongest correlation with Overall is observed for Melody in AI-generated music (
r
=
0.894
r=0.894
) and Singing in human-created music (
r
=
0.844
r=0.844
). For instrumental music, Arrangement is most strongly correlated with Overall in both AI-generated (
r
=
0.915
r=0.915
) and human-created music (
r
=
0.838
r=0.838
).
Across both vocal and instrumental music, AI-generated music exhibits higher correlations for every corresponding pair of axes. Human-created music shows more differentiated correlation patterns, particularly for Lyrics in vocal music and Mixing in instrumental music. For example, the Lyrics–Overall correlation is
0.347
0.347
for human vocal music, compared with
0.670
0.670
for AI vocal music. Similarly, the Melody–Mixing correlation is
0.452
0.452
for human instrumental music and
0.769
0.769
for AI instrumental music. These findings indicate stronger covariation among aesthetic ratings for AI-generated music, while some dimensions are less closely coupled in human-created music.
5
Conclusion
We introduced GroovaScore, a benchmark comprising 10,532 annotated tracks spanning human-created and AI-generated music in both vocal and instrumental forms. Its six-dimensional framework covers lyrics, melody, arrangement, singing, mixing, and overall quality, explicitly incorporating lyric assessment for vocal music. To improve annotation reliability, a three-stage protocol was developed that includes independent scoring with textual rationales, revision using peer rationales without access to peer scores, and expert adjudication. Our experiments show that the resulting annotations strongly correlate with expert ratings. We will release the accompanying evaluation toolkit to support the development and comparison of models for music aesthetic evaluation.
6
Limitations and Future Work
GroovaScore
has several limitations that highlight key challenges for future work:
Context-dependent scoring criteria.
GroovaScore’s six-dimensional rubric may be interpreted differently across genres and cultural contexts. Future work should examine score comparability and develop context-specific scoring anchors.
Limited scale and coverage.
GroovaScore remains limited in scale and in its coverage of musical themes and subgenres. Future work should expand this coverage through targeted sampling and incorporate outputs from newer music generation systems.
Limited temporal and diagnostic detail.
Whole-track scores and textual rationales provide limited temporal localization of musical problems. Future work should introduce section-level ratings, inter-section coherence assessments, and timestamped evidence to enable finer-grained diagnosis.
Limited evaluation of novelty and creative expression.
GroovaScore does not evaluate creative novelty as a separate dimension. Future work should develop style-conditioned criteria that distinguish meaningful creative variation from arbitrary deviations and unproductive repetition.
7
Acknowledgments
We would like to express our sincere gratitude to the Senior Expert Annotation Project Team at Ant Group for their invaluable support in our music aesthetics evaluation task.
References
Liu et al. (2025)
Cheng Liu, Hui Wang, Jinghua Zhao, et al.
MusicEval: A generative music dataset with expert ratings for automatic text-to-music evaluation.
In
Proceedings of the IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)
, pages 1–5, 2025.
10.1109/ICASSP49660.2025.10890307
.
URL
https://doi.org/10.1109/ICASSP49660.2025.10890307
.
Cideron et al. (2024)
Geoffrey Cideron, Sertan Girgin, Mauro Verzetti, et al.
MusicRL: Aligning music generation to human preferences.
In
Proceedings of the 41st International Conference on Machine Learning
, volume 235 of
Proceedings of Machine Learning Research
, pages 8968–8984, 2024.
URL
https://proceedings.mlr.press/v235/cideron24a.html
.
Kilgour et al. (2019)
Kevin Kilgour, Mauricio Zuluaga, Dominik Roblek, et al.
Fréchet Audio Distance: A reference-free metric for evaluating music enhancement algorithms.
In
Proceedings of Interspeech 2019
, pages 2350–2354, 2019.
10.21437/Interspeech.2019-2219
.
URL
https://www.isca-archive.org/interspeech_2019/kilgour19_interspeech.html
.
Chinen et al. (2020)
Michael Chinen, Felicia S. C. Lim, Jan Skoglund, et al.
ViSQOL v3: An open source production ready objective speech and audio metric.
In
Proceedings of the 12th International Conference on Quality of Multimedia Experience (QoMEX)
, pages 1–6, 2020.
10.1109/QoMEX48832.2020.9123150
.
URL
https://doi.org/10.1109/QoMEX48832.2020.9123150
.
Saeki et al. (2022)
Takaaki Saeki, Detai Xin, Wataru Nakata, et al.
UTMOS: UTokyo-SaruLab system for VoiceMOS Challenge 2022.
In
Proceedings of Interspeech 2022
, pages 4521–4525, 2022.
10.21437/Interspeech.2022-439
.
URL
https://www.isca-archive.org/interspeech_2022/saeki22c_interspeech.html
.
Tjandra et al. (2025)
Andros Tjandra, Yi-Chiao Wu, Baishan Guo, et al.
Meta Audiobox Aesthetics: Unified automatic quality assessment for speech, music, and sound.
arXiv preprint arXiv:2502.05139
, 2025.
10.48550/arXiv.2502.05139
.
URL
https://arxiv.org/abs/2502.05139
.
Yao et al. (2025)
Jixun Yao, Guobin Ma, Huixin Xue, et al.
SongEval: A benchmark dataset for song aesthetics evaluation.
arXiv preprint arXiv:2505.10793
, 2025.
10.48550/arXiv.2505.10793
.
URL
https://arxiv.org/abs/2505.10793
.
Wu et al. (2026)
Dapeng Wu, Shun Lei, Wei Tan, et al.
SongBench: A fine-grained multi-aspect benchmark for song quality assessment.
arXiv preprint arXiv:2604.25937
, 2026.
10.48550/arXiv.2604.25937
.
URL
https://arxiv.org/abs/2604.25937
.
Lv et al. (2026)
Yishan Lv, Jing Luo, Boyuan Ju, et al.
Song aesthetics evaluation with multi-stem attention and hierarchical uncertainty modeling.
arXiv preprint arXiv:2601.12222
, 2026.
10.48550/arXiv.2601.12222
.
URL
https://arxiv.org/abs/2601.12222
.
Zhang et al. (2026)
Sirui Zhang, Tianle Wang, Xinyi Tong, et al.
MADB: A large-scale music aesthetic dataset with professional and multi-dimensional annotations.
arXiv preprint arXiv:2607.06929
, 2026.
10.48550/arXiv.2607.06929
.
URL
https://arxiv.org/abs/2607.06929
.
Gibson (2019)
David Gibson.
The Art of Mixing: A Visual Guide to Recording, Engineering, and Production
.
Routledge, 3rd edition, 2019.
ISBN 9780815369493.
10.4324/9781351252225
.
URL
https://doi.org/10.4324/9781351252225
.
Anand et al. (2024)
Abhishek Anand, Negar Mokhberian, Prathyusha Kumar, et al.
Don’t blame the data, blame the model: Understanding noise and bias when learning from subjective annotations.
In
Proceedings of the 1st Workshop on Uncertainty-Aware NLP (UncertaiNLP 2024)
, pages 102–113, 2024.
10.18653/v1/2024.uncertainlp-1.11
.
URL
https://aclanthology.org/2024.uncertainlp-1.11/
.
Koo and Li (2016)
Terry K. Koo and Mae Y. Li.
A guideline of selecting and reporting intraclass correlation coefficients for reliability research.
Journal of Chiropractic Medicine
, 15(2):155–163, 2016.
10.1016/j.jcm.2016.02.012
.
Zhu et al. (2025)
Haina Zhu, Yizhi Zhou, Hangting Chen, et al.
MuQ: Self-supervised music representation learning with mel residual vector quantization.
IEEE Transactions on Audio, Speech and Language Processing
, 2025.
Sedgwick (2012)
Philip Sedgwick.
Pearson’s correlation coefficient.
BMJ
, 345, 2012.
Sedgwick (2014)
Philip Sedgwick.
Spearman’s rank correlation coefficient.
BMJ
, 349, 2014.
McLeod (2005)
A. Ian McLeod.
Kendall rank correlation and Mann–Kendall trend test.
R package Kendall
, 602:1–10, 2005.
Krippendorff (2018)
Klaus Krippendorff.
Content Analysis: An Introduction to Its Methodology
.
SAGE Publications, 4th edition, 2018.
Ma et al. (2026)
Guobin Ma, Yuxuan Xia, Jixun Yao, et al.
The ICASSP 2026 automatic song aesthetics evaluation challenge.
In
2026 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP)
, pages 21726–21728. IEEE, 2026.
Mureka (2026)
Mureka.
Mureka official website.
2026.
URL
https://www.mureka.ai/
.
Suno (2026)
Suno.
Suno official website.
2026.
URL
https://www.suno.ai/
.
Google DeepMind (2026)
Google DeepMind.
Lyria music generation model.
2026.
URL
https://deepmind.google/models/lyria/
.
StepFun (2026)
StepFun.
StepAudio music generation system.
2026.
URL
https://www.stepfun.com/
.
MiniMax (2026)
MiniMax.
MiniMax audio and music generation platform.
2026.
URL
https://www.minimax.io/audio/music
.
HappyShrimp (2026)
HappyShrimp.
HappyShrimp official platform.
2026.
URL
https://www.happyshrimp.ai/
.
Jiang et al. (2025)
Yuepeng Jiang, Huakang Chen, Ziqian Ning, et al.
DiffRhythm 2: Efficient and high fidelity song generation via block flow matching.
arXiv preprint arXiv:2510.22950
, 2025.
URL
https://arxiv.org/abs/2510.22950
.
Gong et al. (2026)
Junmin Gong, Yulin Song, Wenxiao Zhao, et al.
ACE-Step 1.5: Pushing the boundaries of open-source music generation.
arXiv preprint arXiv:2602.00744
, 2026.
URL
https://arxiv.org/abs/2602.00744
.
Lei et al. (2026)
Shun Lei, Huaicheng Zhang, Dapeng Wu, et al.
LeVo 2: Stable and melodious song generation via hierarchical representation modeling and progressive post-training.
arXiv preprint arXiv:2606.30642
, 2026.
URL
https://arxiv.org/abs/2606.30642
.
Evans et al. (2026)
Zach Evans, Julian D. Parker, Matthew Rice, et al.
Stable Audio 3.
arXiv preprint arXiv:2605.17991
, 2026.
URL
https://arxiv.org/abs/2605.17991
.
Yuan et al. (2026)
Ruibin Yuan, Jiahao Pan, Junyan Jiang, et al.
YuE2: Unifying symbolic and audio music generation at frontier quality.
arXiv preprint arXiv:2609.33757
, 2026.
URL
https://arxiv.org/abs/2609.33757
.
Google DeepMind (2026)
Google DeepMind.
Gemini 3.1 Pro Preview.
Model card, February 2026.
Model identifier:
gemini-3.1-pro-preview
.
URL
https://deepmind.google/models/model-cards/gemini-3-1-pro/
.
Qwen Team (2026)
Qwen Team.
Qwen3.8-Max: A new bar for coding and cowork.
Blog post, August 2026.
URL
https://qwen.ai/blog?id=qwen3.8
.
MiniMax (2026)
MiniMax.
MiniMax Music 3.0: Next-generation open-weights, production-ready & versatile music model.
Blog post, August 2026.
URL
https://www.minimax.io/blog/minimax-music-3-0-next-generation-open-weights-production-ready-versatile-music-model
.
Gong et al. (2026)
Junmin Gong, Yulin Song, Wenxiao Zhao, et al.
ACE-Step 1.5: Pushing the boundaries of open-source music generation.
arXiv preprint arXiv:2602.00744
, 2026.
10.48550/arXiv.2602.00744
.
URL
https://arxiv.org/abs/2602.00744
.
Lei et al. (2025)
Shun Lei, Yaoxun Xu, Zhiwei Lin, et al.
LeVo: High-quality song generation with multi-preference alignment.
arXiv preprint arXiv:2506.07520
, 2025.
10.48550/arXiv.2506.07520
.
URL
https://arxiv.org/abs/2506.07520
.
\beginappendix
8
Annotator Backgrounds
Figure 5
:
Annotator screening and background profiles: (a) screening outcomes and respondent demographics; (b) educational background; (c) years of musical experience; and (d) professional roles (multiple selections allowed).
To ensure reliable multi-dimensional music aesthetic evaluation, we implemented a rigorous screening process combining qualification assessments and trial annotations. From an initial pool of 487 applicants, 175 qualified annotators were selected (overall pass rate: 35.93%).
As summarized in Fig.
5
, the selected annotators form a highly qualified and diverse team. Demographically, the majority are young professionals (93.26% aged 20–29). More importantly, they possess strong musical credentials: 92.2% have formal music education (e.g., 68.64% hold a bachelor’s degree), and nearly 70% have at least three years of musical experience. Professionally, the team includes a mix of instrumentalists/vocalists (49.44%), music producers (34.83%), composers/arrangers (32.58%), and audio engineers (20.22%).
9
Annotation Interfaces
Figures
6
and
7
illustrate the interfaces
for independent annotation and feedback-guided revision,
respectively. The former collects dimension-specific scores
and brief textual rationales. The latter presents each
annotator’s previous scores and the consolidated rationales
from all three annotators to support rating revision, while
withholding other annotators’ numerical scores.
Figure 6
:
Interface for independent annotation (Stage 1).
Figure 7
:
Interface for feedback-guided revision (Stage 2).
10
Prompt Template for Lyrics
The following prompt is used to predict lyric quality scores from text alone.
Task.
You are a professional lyric quality reviewer specializing in music AI benchmarks.
Rate lyric quality using only the supplied lyrics. The audio, genre,
performer, creation source, and other raters’ scores and rationales
are unavailable. Assess singability from the wording and phrasing.
Criteria.
•
Songwriting craft
covers natural phrasing and rhyme,
concision, consistent register, and clear section roles.
•
Literary quality
covers thematic and narrative coherence,
imagery, emotional depth, and originality.
•
Memorability and emotional impact
cover the chorus hook,
ease of recall, and emotional resonance.
Score anchors.
•
5
: Polished, distinctive lyrics with coherent imagery and a
memorable hook.
•
4
: Strong lyrics with minor weaknesses.
•
3
: Coherent lyrics with noticeable weaknesses in phrasing,
structure, or expression.
•
2
: Substantial weaknesses impair clarity, coherence, or
singability.
•
1
: Pervasive problems undermine meaning or structure.
Select an integer anchor that accounts for structural weaknesses.
Adjust it by
±
0.5
\pm 0.5
if a specific strength or weakness warrants
the change. Keep the overall score between 1 and 5.
Input.
Key: {key}
Lyrics: {lyrics}
Output.
Return one JSON object on a single line. Copy the input key, give a
single numeric score, and write a reason of 80--150 Chinese
characters. Identify the relevant criterion or score anchor and
explain any half-point adjustment.
{"key":"...", "score":3.5, "reason":"..."}
11
Use of LLMs
The authors used generative AI tools, including large language models (LLMs), solely to improve the language, readability, structure, and formatting of the manuscript and its tables. These tools were not used to generate research ideas, experimental data, or technical contributions, or to develop methods, design or conduct experiments, analyze data, or interpret results.
All conceptual contributions, experimental designs, and findings are the authors’ own. The authors made all final decisions on content, wording, and presentation. All authors reviewed and approved the final manuscript and take full responsibility for its content and integrity.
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
