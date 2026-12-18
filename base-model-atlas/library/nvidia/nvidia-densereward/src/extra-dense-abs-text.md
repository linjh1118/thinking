# Official text extraction

Source: https://arxiv.org/abs/2612.26930

[2612.26930] Improving Video Generation with Learned Dense Rewards
Skip to main content
Search
Submit
Donate
Log in
Search arXiv
Press Enter to search ·
Advanced search
Computer Science > Computer Vision and Pattern Recognition
arXiv:2612.26930
(cs)
[Submitted on 16 Dec 2026]
Title:
Improving Video Generation with Learned Dense Rewards
Authors:
Hongchi Xia
,
Zhonghao Wang
,
Xiang Li
,
Akash Gokul
,
Jinwei Gu
,
Chen-Hsuan Lin
,
Ming-Yu Liu
,
Qianli Ma
View a PDF of the paper titled Improving Video Generation with Learned Dense Rewards, by Hongchi Xia and 7 other authors
View PDF
HTML (experimental)
Abstract:
Reinforcement learning (RL) improves video generation, but a single clip-level reward provides little guidance about when and where errors occur. We introduce DenseReward, a framework that learns regional quality preferences and uses them to guide video post-training. We first study clip-level, temporal, and spatiotemporal credit assignment, demonstrating the benefits of preserving spatial and temporal quality differences during optimization. Then, we train a dense reward model from aligned short-window video comparisons to score both temporal windows and spatial crops. Finally, we propose spatiotemporal credit assignment methods tailored to DPO, DiffusionNFT, and reward-weighted DMD covering multiple post-training stages including offline preference optimization, on-policy RL, and reward-guided distillation. Experiments on Cosmos 3 Nano show that spatiotemporal credit assignment outperforms clip-level and temporal-only supervision across all three paradigms, achieving higher VBench T2V total scores and higher overall quality scores in GPT-6 Astra based evaluations on 346 difficult prompts.
Subjects:
Computer Vision and Pattern Recognition (cs.CV)
Cite as:
arXiv:2612.26930
[cs.CV]
(or
arXiv:2612.26930v1
[cs.CV]
for this version)
https://doi.org/10.48550/arXiv.2612.26930
Focus to learn more
arXiv-issued DOI via DataCite (pending registration)
Submission history
From: Hongchi Xia [
view email
]
[v1]
Wed, 16 Dec 2026 16:44:51 UTC (8,479 KB)
Full-text links:
Access Paper:
View a PDF of the paper titled Improving Video Generation with Learned Dense Rewards, by Hongchi Xia and 7 other authors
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
