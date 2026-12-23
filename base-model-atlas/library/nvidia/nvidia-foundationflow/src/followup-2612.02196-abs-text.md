# 官方原文静态文字

来源：https://arxiv.org/abs/2612.02196

[2612.02196] FoundationFlow: Simple, Direct, and Zero-Shot Scene Flow Estimation
Skip to main content
Search
Submit
Donate
Log in
Search arXiv
Press Enter to search ·
Advanced search
Computer Science > Computer Vision and Pattern Recognition
arXiv:2612.02196
(cs)
[Submitted on 1 Dec 2026]
Title:
FoundationFlow: Simple, Direct, and Zero-Shot Scene Flow Estimation
Authors:
Tianwei Shen
,
Aleksandr Efitorov
,
Zixi Liu
,
Daniel Zou
,
Soha Pouya
,
Stan Birchfield
,
Bowen Wen
,
Hesam Rabeti
View a PDF of the paper titled FoundationFlow: Simple, Direct, and Zero-Shot Scene Flow Estimation, by Tianwei Shen and 7 other authors
View PDF
HTML (experimental)
Abstract:
Scene flow for embodied systems has to be precise, metric, and generalizable. Currently, no method achieves all three. We present FoundationFlow, a scene-flow model that, trained only on simulated data, performs strongly on out-of-distribution (OOD) benchmarks it was never trained on. To achieve this, we build the recurrent coarse-to-fine refinement over correlation volumes on top of frozen vision foundation models. To close the data gap in the missing regimes, we create the FoundationFlow Synthetic Dataset (FFSD), which covers robot manipulation and moving people. Together, this model and data let FoundationFlow predict each pixel's image motion and depth change directly, instead of the per-pixel rigid-body motion that previous methods estimate. The result is simpler and faster, with no loss in accuracy or generalization. To thoroughly evaluate the generalization of our model, we introduce a benchmark suite that covers domains including egocentric video, autonomous driving, robotics and human motion. Across the existing and additional benchmarks, FoundationFlow achieves leading performance, outperforming previous baselines while running 1.7x faster than MS-RAFT-3D. We will release the code, the model, and the dataset. Project page:
this https URL
Subjects:
Computer Vision and Pattern Recognition (cs.CV)
Cite as:
arXiv:2612.02196
[cs.CV]
(or
arXiv:2612.02196v1
[cs.CV]
for this version)
https://doi.org/10.48550/arXiv.2612.02196
Focus to learn more
arXiv-issued DOI via DataCite (pending registration)
Submission history
From: Tianwei Shen [
view email
]
[v1]
Tue, 1 Dec 2026 16:47:00 UTC (17,373 KB)
Full-text links:
Access Paper:
View a PDF of the paper titled FoundationFlow: Simple, Direct, and Zero-Shot Scene Flow Estimation, by Tianwei Shen and 7 other authors
View PDF
HTML (experimental)
TeX Source
view license
Additional Features
Audio Summary
Current browse context:
cs.CV
< prev
|
next >
new
|
recent
|
2026-12
Change to browse by:
cs
References & Citations
SciX
Google Scholar
Semantic Scholar
export BibTeX citation
Loading...
BibTeX formatted citation
×
loading...
Data provided by:
Bookmark
Bibliographic Tools
Bibliographic and Citation Tools
Bibliographic Explorer Toggle
Bibliographic Explorer
(
What is the Explorer?
)
Connected Papers Toggle
Connected Papers
(
What is Connected Papers?
)
Litmaps Toggle
Litmaps
(
What is Litmaps?
)
scite.ai Toggle
scite Smart Citations
(
What are Smart Citations?
)
Code, Data, Media
Code, Data and Media Associated with this Article
alphaXiv Toggle
alphaXiv
(
What is alphaXiv?
)
Links to Code Toggle
CatalyzeX Code Finder for Papers
(
What is CatalyzeX?
)
DagsHub Toggle
DagsHub
(
What is DagsHub?
)
GotitPub Toggle
Gotit.pub
(
What is GotitPub?
)
Huggingface Toggle
Hugging Face
(
What is Huggingface?
)
ScienceCast Toggle
ScienceCast
(
What is ScienceCast?
)
Demos
Demos
Replicate Toggle
Replicate
(
What is Replicate?
)
Spaces Toggle
Hugging Face Spaces
(
What is Spaces?
)
Spaces Toggle
TXYZ.AI
(
What is TXYZ.AI?
)
Related Papers
Recommenders and Search Tools
Link to Influence Flower
Influence Flower
(
What are Influence Flowers?
)
Core recommender toggle
CORE Recommender
(
What is CORE?
)
Author
Venue
Institution
Topic
About arXivLabs
arXivLabs: experimental projects with community collaborators
arXivLabs is a framework that allows collaborators to develop and share new arXiv features directly on our website.
Both individuals and organizations that work with arXivLabs have embraced and accepted our values of openness, community, excellence, and user data privacy. arXiv is committed to these values and only works with partners that adhere to them.
Have an idea for a project that will add value for arXiv's community?
Learn more about arXivLabs
.
Which authors of this paper are endorsers?
|
Disable MathJax
(
What is MathJax?
)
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
