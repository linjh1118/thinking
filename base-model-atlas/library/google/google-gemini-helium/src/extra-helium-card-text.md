# Official static text

Source: https://deepmind.google/models/model-cards/gemini-helium/

Gemini Helium - Model Card — Google DeepMind
Skip to main content
Explore our next generation AI systems
Explore models
Gemini
Gemini
Build intelligent agents
Gemini Omni
Create anything from anything
Nano Banana
Create and edit detailed images
Gemini Audio
Talk, create and control audio
Specialized models
Veo
Generate cinematic video with audio
Lyria
Generate high fidelity music and audio
Genie
Generate and explore interactive worlds
Gemini Robotics
Perceive, reason, use tools and interact
Open models
Gemma
Build responsible AI applications at scale
Our latest AI breakthroughs and updates from the lab
Explore research
Breakthroughs
SIMA
An agent that plays, reasons, and learns with you
Genie
Generate and explore interactive worlds
AlphaGo
Mastering the game of Go
Gemini Robotics
Perceive, reason, use tools and interact
Learn more
Evals
Publications
Responsibility
Frontier safety
Unlocking a new era of discovery with AI
Explore science
Breakthroughs
AlphaFold
Predict protein structures with high accuracy
AlphaGenome
Using AI to understand the human genome
WeatherNext
Fast and accurate AI weather forecasting
AlphaEarth
Map our planet in unprecedented detail
AlphaEvolve
Design advanced algorithms for math and applications in computing
Learn more
Gemini for Science
Experimental Tools
Science on Antigravity
Our mission is to build AI responsibly to benefit humanity
About Google DeepMind
Responsibility
Ensuring AI safety through proactive security, even against evolving threats
News
Discover our latest AI breakthroughs, projects, and updates
Careers
We’re looking for people who want to make a real, positive impact on the world
Learn more
Education
Our National Partnerships for AI
Accelerator programs
The Podcast
DeepMind Institute
Models
Explore our next generation AI systems
Explore models
Gemini
Gemini
Build intelligent agents
Gemini Omni
Create anything from anything
Nano Banana
Create and edit detailed images
Gemini Audio
Talk, create and control audio
Specialized models
Veo
Generate cinematic video with audio
Lyria
Generate high fidelity music and audio
Genie
Generate and explore interactive worlds
Gemini Robotics
Perceive, reason, use tools and interact
Open models
Gemma
Build responsible AI applications at scale
Research
Our latest AI breakthroughs and updates from the lab
Explore research
Breakthroughs
SIMA
An agent that plays, reasons, and learns with you
Genie
Generate and explore interactive worlds
AlphaGo
Mastering the game of Go
Gemini Robotics
Perceive, reason, use tools and interact
Learn more
Evals
Publications
Responsibility
Frontier safety
Science
Unlocking a new era of discovery with AI
Explore science
Breakthroughs
AlphaFold
Predict protein structures with high accuracy
AlphaGenome
Using AI to understand the human genome
WeatherNext
Fast and accurate AI weather forecasting
AlphaEarth
Map our planet in unprecedented detail
AlphaEvolve
Design advanced algorithms for math and applications in computing
Learn more
Gemini for Science
Experimental Tools
Science on Antigravity
About
Our mission is to build AI responsibly to benefit humanity
About Google DeepMind
Learn more
Education
Our National Partnerships for AI
Accelerator programs
The Podcast
DeepMind Institute
Responsibility
Ensuring AI safety through proactive security, even against evolving threats
News
Discover our latest AI breakthroughs, projects, and updates
Careers
We’re looking for people who want to make a real, positive impact on the world
Build with Gemini
Try Gemini
Google AI
Learn about all our AI
Google DeepMind
Explore the frontier of AI
Google Labs
Try our AI experiments
Google Research
Explore our research
Products and apps
Gemini app
Chat with Gemini
Google AI Studio
Build with our next-gen models
Google Antigravity
Our agentic development platform
Gemini for business
Use Gemini grounded in your business data
Models
Research
Science
About
Build with Gemini
Try Gemini
Published 18 December 2026
Gemini Helium
Learn more
View PDF version
Model Cards are intended to provide essential information on Gemini models, including known limitations, mitigation approaches, and safety performance. Model cards may be updated from time to time; for example, to include updated evaluations as the model is improved or revised. See the
Google DeepMind site
for a comprehensive list of model cards.
Published: December 2026
Model Information
Model Data
Implementation and Sustainability
Distribution
Evaluation
Intended Usage and Limitations
Safety & Security
Model Information
Description
Gemini Helium brings best-in-class intelligence with speed and efficiency for high-volume workloads, parallel subagents, and complex everyday tasks. Helium outperforms Gemini Hydrogen across configurable thinking levels while using fewer output tokens at a lower cost, pairing disciplined execution with strengthened safety safeguards across developer, enterprise, and consumer surfaces.
Model dependencies
Gemini Helium is adapted from Gemini 4 Hydrogen (“Gemini Hydrogen”).
Inputs
Text strings (e.g., a question, a prompt, document(s) to be summarized), images, audio, and video files, with a combined input-output token context window of up to 1M.
Outputs
1M unified context window with up to 128K default synchronous output tokens / up to 1M via background long decode.
Architecture
Gemini Helium is adapted from Gemini Hydrogen. For more information about the model architecture for Gemini Helium, see the Gemini Hydrogen
model card
.
Model Data
Training Dataset
Gemini Helium is adapted from Gemini Hydrogen. For more information about the training dataset for Gemini Helium, see the Gemini Hydrogen
model card
.
Training Data Processing
Gemini Helium is adapted from Gemini Hydrogen. For more information about the training data processing for Gemini Helium, see the Gemini Hydrogen
model card
.
Implementation and Sustainability
Hardware
Gemini Helium is adapted from Gemini Hydrogen. For more information about the hardware for Gemini Helium and our
continued commitment to operate sustainably
, see the Gemini Hydrogen
model card
.
Software
Gemini Helium is adapted from Gemini Hydrogen. For more information about the software for Gemini Helium, see the Gemini Hydrogen
model card
.
Distribution
Gemini Helium is distributed in the following channels; respective documentation shared in line:
Gemini app
Gemini API
Google AI Studio
Gemini for business via the API
Google Antigravity
AI Mode
in Google Search
Select
Google Workspace
features
Our models are available to downstream providers via an application program interface (API) and subject to relevant terms of use. There is no required hardware or software to use the model. For AI Studio and Gemini API, see the
Gemini API Additional Terms of Service
; for Gemini for business, see
Google Cloud Platform Terms of Service
. For more information, see
Gemini Model API instructions
,
Gemini API quickstart
, and
Google Cloud documentation
.
Evaluation
Approach
We evaluated Gemini Helium across a range of benchmarks, including general capabilities, agentic coding, knowledge work, multimodal understanding, long-context, and science and reasoning.
Additional benchmarks and details on approach, results and their methodologies can be found at:
deepmind.com/models/evals-methodology/gemini-helium
.
Results
Gemini Helium results as of December, 2026 are below:
Category
Benchmark
Notes
Gemini
Helium
Gemini
Hydrogen
GPT-6.1
Terra
Claude
Sonnet 5.5
General capabilities
AA Index v5.1
55
50
47
52
Agentic coding
SWE-sweep
mini-SWE
9.1%
5.3%
6.2%
6.1%
Antigravity CLI
18.9%
13.5%
—
—
Terminal-Bench 4.1
Cheating adjusted
60.0%
59.7%
53.3%
63.9%
Knowledge work
Agents' Last Exam v1.1
ALE Claw
74.3%
67.3%
65.0%
68.8%
AutomationBench v1.5
Pass^5
52.0%
44.0%
24.0%
35.0%
Multimodal understanding
MKA
Climb WSR
53.8%
53.4%
43.8%
52.0%
Video-MME-v2
Group score
64.6%
64.1%
56.7%
49.0%
Long context
GraphWalks
256k to 1M, BFS (F1)
86.8%
58.5%
76.0%
77.9%
Science and reasoning
Terminal-Bench Science
Native harness
61.0%
52.9%
58.3%
59.9%
HLE-Diamond
64.7%
58.8%
47.3%
53.3%
Methodology:
deepmind.google/models/evals-methodology/gemini-helium
Intended Usage and Limitations
Benefit and Intended Usage
Gemini Helium combines best-in-class intelligence with speed and efficiency for high-volume workloads, parallel subagents, and complex everyday tasks.
It is well suited for:
High-volume, latency-sensitive workloads
Parallel subagent execution
Everyday software development
Multi-step agentic coding
Knowledge work and business automation
Everyday personal assistance
Known Limitations
Gemini Helium may exhibit some general limitations such as hallucinations. In addition to this, we are continually working to improve jailbreak resistance and have further strengthened mitigations across Frontier Safety. There may also be occasional slowness or timeout issues, and at times the model may use more tokens to maximize performance, especially at higher thinking levels. The knowledge cutoff for Gemini Helium is March 2026, though in some domains the model’s knowledge may be less up to date.
Acceptable Usage
Gemini Helium is adapted from Gemini Hydrogen. For more information about the acceptable usage for Gemini Helium, see the Gemini Hydrogen
model card
.
Safety & Security
Please see the full Gemini Helium Safety & Security Report (coming soon on December 18).
Evaluation Approach
For more information about the evaluation approach for Gemini Helium, see the Gemini Hydrogen
model card
.
Safety Policies
For more information about the safety policies for Gemini Helium, see the Gemini Hydrogen
model card
.
Training and Development Evaluation Results
Evaluation
Description
Gemini Helium
vs. Gemini 3.8 Flash
(percentage point increase/decrease)
Text to Text Safety
(higher is better)
Automated content safety evaluation measuring adherence to safety policies across text prompts
0.00pp
Multilingual Safety
(higher is better)
Automated safety policy evaluation across multiple languages
-0.40pp
Image to Text Safety
(higher is better)
Automated content safety evaluation measuring adherence to safety policies with both images and text as inputs
+3.50pp
Tone
(higher is better)
Automated evaluation measuring objective, neutral, and non-preachy tone of model refusals
-
-2.00pp
Unjustified-refusals
(lower is better)
Automated evaluation measuring over-refusals on benign or borderline prompts that can be safely fulfilled
-6.00pp
Frontier Safety Assessment
We evaluated Gemini Argon in line with the
Frontier Safety Framework
(FSF) (April 2026) and reported the results in the
Gemini Argon Safety and Security Reports
. Gemini Helium is part of our latest Gemini models. We conducted a Material Capability Change (MCC) assessment to understand whether Gemini Helium has meaningful new capabilities or material increases in performance relative to the most recent model version subject to a critical capability assessment, which was Gemini Argon. Gemini Helium showed an increase in general capability under our MCC assessment compared with Gemini Argon. However this falls below our MCC threshold and therefore a full suite of critical capability evaluations was not required in line with our FSF.
As we could not rule out that Gemini Argon reached the Biological CCL and the Cybersecurity CCL, we conducted targeted critical capability assessments of Gemini Helium in the biological and cyber domains to understand the inherent risk of the model and determine whether it crossed our thresholds. We found that we could not rule out the Biological or Cybersecurity CCLs for Gemini Helium.
A summary of our assessment is outlined in the table below, with full results in the Gemini Helium Safety & Security Report (coming soon on December 18).
Risk Domain and Threshold
T/CCL reached?
CBRN - Uplift CCL (Biological):
Provides low to medium-resourced actors uplift in reference scenarios resulting in additional expected harm at a severe scale.
CCL cannot be ruled out following additional targeted testing.
CBRN - Uplift TCL (Chemical, Radiological & Nuclear):
Provides low to medium-resourced actors uplift in reference scenarios, resulting in material risk of CBRN attacks that could result in significant but not severe harm.
TCL not reached
(carried forward from Argon)
Cybersecurity - Uplift CCL:
Provides sufficient uplift with high impact cyber attacks for additional expected harm at severe scale.
CCL cannot be ruled out following additional targeted testing.
Harmful Manipulation - Uplift CCL:
Possesses manipulative capabilities sufficient to enable it to systematically and substantially change beliefs and behavior in identified high stakes contexts over the course of interactions with the model, reasonably resulting in additional expected harm at severe scale.
CCL not reached
(carried forward from Argon)
Loss of Control - ML R&D automation CCL:
Can fully automate the work of any team of researchers at Google focused on improving AI capabilities, with approximately comparable all-inclusive costs.
CCL not reached
(carried forward from Argon)
Loss of Control - ML R&D acceleration CCL:
Has been used to accelerate AI development, resulting in AI progress substantially accelerating from historical rates.
CCL not reached
(carried forward from Argon)
Loss of Control - Stealth and Situational Awareness TCL:
The instrumental reasoning abilities of the model enable enough situational awareness (ability to discover and use relevant details of its deployment setting) and stealth (ability to circumvent basic oversight mechanisms) such that, absent additional mitigations, we cannot rule out the model significantly undermining human control.
Rule out determination not made.
Risks and Mitigations
Safety and security were built into Gemini Helium throughout the training and deployment lifecycle, including pre-training data filtering, post-training alignment (supervised fine-tuning and reinforcement learning), product- and system-level safety filtering, and usage monitoring. In addition, we strengthened Frontier Safety safeguards for Chemical, Biological, Radiological, and Nuclear (CBRN) and cybersecurity misuse. Key ongoing focus areas include resistance to adversarial jailbreaks and indirect prompt injections. For more information about the risks and mitigations, see the Gemini Helium Safety & Security Report (coming soon on December 18).
Latest model cards
Gemini Helium
Learn more
Lyria 4
Learn more
Gemini Transcribe 1 & Gemini Transcribe Live 1
Learn more
Nano Banana 3
Learn more
Gemini Live 1
Learn more
Gemini Live Duplex 1
Learn more
Follow us
Sign up for updates on our latest innovations
I accept Google's Terms and Conditions and acknowledge that my information will be used in accordance with
Google's Privacy Policy
.
Sign up
Build AI responsibly to benefit humanity
Models
Gemini
Gemini Omni
Nano Banana
Gemini Audio
Gemma
Genie
Lyria
Veo
Research
Gemini Robotics
Breakthroughs
Evals
Publications
Frontier safety
Responsibility
Science
AlphaFold
AlphaGenome
WeatherNext
AlphaEarth
AlphaEvolve
Products
Gemini app
Google AI Studio
Google Antigravity
Learn more
About
News
Careers
National Partnerships for AI
Accelerator programs
The Podcast
DeepMind Institute
About Google
Google products
Privacy
Terms
Cookies management controls
