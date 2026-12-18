# Official text extraction

Source: https://research.meta.ai/blog/muse-realtime-voice

Introducing Muse Realtime Voice
Skip to main content
AI Research
Overview
Projects
Resources & Tools
Publications
GitHub
AI Developers
AI Research
AI Research
Overview
Projects
Resources & Tools
Publications
GitHub
AI Developers
Try Muse
Introducing
Muse Realtime Voice
December 17, 2026
·
3 minute read
We're introducing Muse Realtime Voice, a speech-to-speech model that powers fluid and expressive conversations with your AI agent.
Muse Realtime Voice delivers top-tier performance on agentic voice tasks at a lower cost. Asynchronous delegation keeps the conversation going while a Muse text model or your own agent performs work in the background. Developers can also steer which queries get delegated, how quickly the model responds after the user stops speaking, and its personality, speaking style, wording, and voice.
It already powers voice capabilities in
Muse
and is now available to developers through the Meta Model API.
Contents
Agentic Voice and Conversational Quality
Agentic Voice and Conversational Quality
Built for Real-Time Speech
Delegation
Fast Thinking
Customization
Languages
Powering Muse Voice
Agentic Voice and Conversational Quality
We evaluate reasoning, task execution, and conversational behavior using
EVA-Bench
, τ-Voice 2.0, and the
Artificial Analysis Speech-to-Speech Index
. Muse Realtime Voice shows strong performance on agentic tasks and conversational dynamics at low cost.
AA Speech-to-Speech Index vs. Cost
Higher index and lower cost is better. Scatter plot of Artificial Analysis Speech-to-Speech Index versus cost per hour of input audio across Muse Realtime Voice ($1.41/hr, 87) and 15 competing models.
AA Speech-to-Speech Index vs. Cost
Higher index and lower cost is better
$0
$2
$4
$6
$8
$10
$12
60
70
80
90
Cost per Hour of Input Audio (USD)
AA Speech-to-Speech Index
Pareto frontier
Phonic 1.1 (High)
Phonic 1 (High)
Gemini 4 Live (High)
Gemini 3.8 Live ET (High)
Gemini 3.8 Live
Gemini 3.1 Flash Live (High)
Gemini 3.1 Flash Live (Min)
Gemini Live Duplex 1 (Med)
Gemini Live 1 (High)
Grok Voice 3.0
GPT-Live-1 (Astra, med)
GPT-Live-1 (Sol, low)
GPT-Realtime-2.1 (High)
GPT-Realtime-2 (High)
GPT-Realtime-2 (Min)
Muse Realtime Voice
Muse
Phonic
Gemini
Grok
GPT
AA Speech-to-Speech Index vs.
Cost
Higher index and lower cost is better
$0
$2
$4
$6
$8
$10
$12
60
70
80
90
Cost per Hour of Input Audio (USD)
AA Speech-to-Speech Index
Pareto frontier
Phonic 1.1 (High)
Phonic 1 (High)
Gemini 4 Live (High)
Gemini 3.8 Live ET (High)
Gemini 3.8 Live
Gemini 3.1 Flash Live (High)
Gemini 3.1 Flash Live (Min)
Gemini Live Duplex 1 (Med)
Gemini Live 1 (High)
Grok Voice 3.0
GPT-Live-1 (Astra, med)
GPT-Live-1 (Sol, low)
GPT-Realtime-2.1 (High)
GPT-Realtime-2 (High)
GPT-Realtime-2 (Min)
Muse Realtime Voice
Muse
Phonic
Gemini
Grok
GPT
Pareto frontier
Phonic 1.1 (High)
Phonic 1 (High)
Gemini 4 Live (High)
Gemini 3.8 Live ET (High)
Gemini 3.8 Live
Gemini 3.1 Flash Live (High)
Gemini 3.1 Flash Live (Min)
Gemini Live Duplex 1 (Med)
Gemini Live 1 (High)
Grok Voice 3.0
GPT-Live-1 (Astra, med)
GPT-Live-1 (Sol, low)
GPT-Realtime-2.1 (High)
GPT-Realtime-2 (High)
GPT-Realtime-2 (Min)
Muse Realtime Voice
AA Speech-to-Speech Index vs. Cost: AA Speech-to-Speech Index vs. Cost
Series
Measurement
Value
Phonic
Cost / hr
$4.20
Phonic
AA S2S Index
90
Phonic
Cost / hr
$4.20
Phonic
AA S2S Index
89
Gemini
Cost / hr
$4.15
Gemini
AA S2S Index
87
Gemini
Cost / hr
$3.50
Gemini
AA S2S Index
79
Gemini
Cost / hr
$0.84
Gemini
AA S2S Index
76
Gemini
Cost / hr
$1.75
Gemini
AA S2S Index
71
Gemini
Cost / hr
$1.50
Gemini
AA S2S Index
63
Gemini
Cost / hr
$8.12
Gemini
AA S2S Index
91
Gemini
Cost / hr
$3.59
Gemini
AA S2S Index
90
Grok
Cost / hr
$4.80
Grok
AA S2S Index
86
GPT
Cost / hr
$5.83
GPT
AA S2S Index
84
GPT
Cost / hr
$4.47
GPT
AA S2S Index
83
GPT
Cost / hr
$10.75
GPT
AA S2S Index
73
GPT
Cost / hr
$4.14
GPT
AA S2S Index
72
GPT
Cost / hr
$3.07
GPT
AA S2S Index
64
Muse
Cost / hr
$1.41
Muse
AA S2S Index
87
Competitor index and cost per hour of input audio (question audio only) from the Artificial Analysis Speech-to-Speech leaderboard as of Dec 16, 2026.
Muse Realtime Voice (Muse Ember 1.0 Max backend) scored 87 at $1.41/hr ($1.20 for voice plus $0.21 for Ember 1.0 tokens), as reported by Artificial Analysis.
Speech-to-Speech Benchmarks
AA Speech-to-Speech Index
τ-Voice 2.0
EVA-A
EVA-X
AA Speech-to-Speech Index
Overall speech-to-speech performance · Higher is better. Four tabbed horizontal bar charts comparing Muse Realtime Voice against competing speech-to-speech models on Artificial Analysis Speech-to-Speech Index, τ-Voice 2.0, EVA-A, and EVA-X.. Model
Speech-to-Speech Benchmarks: AA Speech-to-Speech Index
Overall speech-to-speech performance · Higher is better
0
25
50
75
100
Gemini Live Duplex 1 (Medium)
Phonic 1.1 (High)
Gemini Live 1 (High)
Phonic 1 (High)
Muse Realtime Voice
Gemini 4 Live (High)
Grok Voice 3.0
GPT-Live-1 (Astra, medium)
GPT-Live-1 (Sol, low)
Gemini 3.8 Live Extended Thinking (High)
Gemini 3.8 Live
GPT-Realtime-2.1 (High)
GPT-Realtime-2 (High)
Gemini 3.1 Flash Live (High)
GPT-Realtime-2 (Minimal)
Gemini 3.1 Flash Live (Minimal)
AA Speech-to-Speech Index
91
90
90
89
87
87
86
84
83
79
76
73
72
71
64
63
Speech-to-Speech Benchmarks: AA
Speech-to-Speech Index
Overall speech-to-speech performance · Higher is better
0
25
50
75
100
Gemini Live Duplex 1 (Medium)
Phonic 1.1 (High)
Gemini Live 1 (High)
Phonic 1 (High)
Muse Realtime Voice
Gemini 4 Live (High)
Grok Voice 3.0
GPT-Live-1 (Astra, medium)
GPT-Live-1 (Sol, low)
Gemini 3.8 Live Extended
Thinking (High)
Gemini 3.8 Live
GPT-Realtime-2.1 (High)
GPT-Realtime-2 (High)
Gemini 3.1 Flash Live (High)
GPT-Realtime-2 (Minimal)
Gemini 3.1 Flash Live
(Minimal)
AA Speech-to-Speech Index
91
90
90
89
87
87
86
84
83
79
76
73
72
71
64
63
Speech-to-Speech Benchmarks: AA Speech-to-Speech Index
Series
Measurement
Value
Gemini Live Duplex 1 (Medium)
Model
Gemini Live Duplex 1 (Medium)
Gemini Live Duplex 1 (Medium)
AA Speech-to-Speech Index
91
Phonic 1.1 (High)
Model
Phonic 1.1 (High)
Phonic 1.1 (High)
AA Speech-to-Speech Index
90
Gemini Live 1 (High)
Model
Gemini Live 1 (High)
Gemini Live 1 (High)
AA Speech-to-Speech Index
90
Phonic 1 (High)
Model
Phonic 1 (High)
Phonic 1 (High)
AA Speech-to-Speech Index
89
Muse Realtime Voice
Model
Muse Realtime Voice
Muse Realtime Voice
AA Speech-to-Speech Index
87
Gemini 4 Live (High)
Model
Gemini 4 Live (High)
Gemini 4 Live (High)
AA Speech-to-Speech Index
87
Grok Voice 3.0
Model
Grok Voice 3.0
Grok Voice 3.0
AA Speech-to-Speech Index
86
GPT-Live-1 (Astra, medium)
Model
GPT-Live-1 (Astra, medium)
GPT-Live-1 (Astra, medium)
AA Speech-to-Speech Index
84
GPT-Live-1 (Sol, low)
Model
GPT-Live-1 (Sol, low)
GPT-Live-1 (Sol, low)
AA Speech-to-Speech Index
83
Gemini 3.8 Live Extended Thinking (High)
Model
Gemini 3.8 Live Extended Thinking (High)
Gemini 3.8 Live Extended Thinking (High)
AA Speech-to-Speech Index
79
Gemini 3.8 Live
Model
Gemini 3.8 Live
Gemini 3.8 Live
AA Speech-to-Speech Index
76
GPT-Realtime-2.1 (High)
Model
GPT-Realtime-2.1 (High)
GPT-Realtime-2.1 (High)
AA Speech-to-Speech Index
73
GPT-Realtime-2 (High)
Model
GPT-Realtime-2 (High)
GPT-Realtime-2 (High)
AA Speech-to-Speech Index
72
Gemini 3.1 Flash Live (High)
Model
Gemini 3.1 Flash Live (High)
Gemini 3.1 Flash Live (High)
AA Speech-to-Speech Index
71
GPT-Realtime-2 (Minimal)
Model
GPT-Realtime-2 (Minimal)
GPT-Realtime-2 (Minimal)
AA Speech-to-Speech Index
64
Gemini 3.1 Flash Live (Minimal)
Model
Gemini 3.1 Flash Live (Minimal)
Gemini 3.1 Flash Live (Minimal)
AA Speech-to-Speech Index
63
Muse Realtime Voice results use the Muse Ember 1.0 (Max) backend.
AA Speech-to-Speech Index averages four evaluations (including Big Bench Audio and τ-Voice 2.0). Muse Realtime Voice scored 87 in Artificial Analysis private evaluation; competitor baselines from the Artificial Analysis Speech-to-Speech leaderboard as of Dec 16, 2026.
Built for Real-Time Speech
Delegation
For deeper reasoning or agentic tasks, the speech-to-speech model emits a delegation to the text backend, such as Muse text models or your own agent, to parallelize tasks. This allows the model to continue a natural conversation with the user while tasks process in the background.
As delegation results are returned, responses enter the conversation in the next response so the model doesn’t talk over the user.
Support Call
Plan It While We Talk
Support Call
Play Airline support call where Muse Realtime Voice delegates fare rules, flight search, and rebooking while keeping the conversation going.
Play
Mute
Airline support call where Muse Realtime Voice delegates fare rules, flight search, and rebooking while keeping the conversation going.
playback position
0:00
of
0:00
00:00
/
00:00
Fast Thinking
Before speaking, the model performs simple reasoning to boost intelligence while keeping responses fast. Research experiments showed gains in reasoning, long-context instruction following, and multilingual reasoning.
Customization
Muse Realtime Voice provides developers with a range of customization options.
Developer Instructions.
Define personality, style, and application policies within the system's identity and safety rules. New developer context applies to subsequent turns. Populate conversation history from previous sessions to keep the conversation going across sessions.
Voice.
Choose from more than 200 expressive preset voices.
Delegation.
Specify which queries the speech-to-speech model answers directly and which it hands off to the backend, such as account lookups or multi-constraint planning, while it keeps the conversation going.
Response timing.
Choose from several endpointing settings to find the optimal response latency, balancing fast responses with room for users to pause mid-thought.
Socratic Science Tutor
Tabletop Game Master
No-Nonsense Assistant
Socratic Science Tutor
Play Socratic Science Tutor persona guiding an adult learner through the Nancy Grace Roman Space Telescope with an everyday analogy and concise follow-up questions.
Play
Mute
Socratic Science Tutor persona guiding an adult learner through the Nancy Grace Roman Space Telescope with an everyday analogy and concise follow-up questions.
playback position
0:00
of
0:00
00:00
/
00:00
Languages
Muse Realtime Voice is trained with 70+ languages, of which 11 are extensively verified. In the initial release, we recommend building with these validated languages.
Spanish
French
German
Italian
Portuguese
Mandarin
Japanese
Korean
Hindi
Malay
English: “The rain should clear up around noon, so if you still want to go for a walk later, this afternoon looks great.”
Powering Muse Voice
Muse Realtime Voice already powers millions of conversations between people and their Muse, helping them get more done together.
Our voice models run on Meta’s real-time AI inference platform, built from the ground up to deliver natural voice responses in a few hundred milliseconds at Meta scale.
Play In-product Muse call powered by Muse Realtime Voice and the customized Pumpkin avatar walking a caller through saving a wool rug from an espresso spill.
Play
Mute
In-product Muse call powered by Muse Realtime Voice and the customized Pumpkin avatar walking a caller through saving a wool rug from an espresso spill.
playback position
0:00
of
0:00
00:00
/
00:00
Muse Realtime Voice is also available starting today through our partners
LiveKit
and
Pipecat
.
Products
Muse
Meta AI Assistant
Media Generation
Developers
Build with Muse
Muse Code
Muse Spark Open
Muse Glimmer
Models
Muse Wonder
Muse Spark
Muse Ember
Muse Image
Muse Video
Muse Voice Transcribe
Muse Spark Open
Muse Glimmer
Social
Facebook
Threads
X
YouTube
GitHub
Privacy Policy
Terms
Cookies
Meta © 2026
