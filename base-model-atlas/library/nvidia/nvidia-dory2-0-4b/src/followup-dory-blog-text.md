# 官方原文静态文字

来源：https://research.nvidia.com/labs/nemotron/dory2.0/

Dory2.0 4B: A Looped Language Model That Teaches Itself - NVIDIA Nemotron
NVIDIA Nemotron
Projects
NVIDIA
Follow
Dory2.0 4B: A Looped Language Model That Teaches Itself
Published:
December 22, 2026
Faisal Ladhak*, Shantanu Acharya*, Adi Renduchintala, Brian Chmiel, Santiago Akle Serano, Simeng Sun, Krishna C Puvvada, Boris Ginsburg
* Equal contribution.
Paper
Model Weights:
BF16
NVFP4
GGUF
We introduce Nemotron-Labs Dory2.0 4B, a looped language model whose accuracy improves with inference compute as the loop count increases, allowing a single checkpoint to serve multiple compute budgets. Going from one to four loops, AIME25 rises from 74.8 to 94.6 and SWE-bench Verified from 47.1 to 65.5. With four loops, this 4B model competes with models several times its size.
Rather than relying only on longer reasoning traces, Dory2.0 also runs a shared block of layers up to four times per token, refining its hidden state before it predicts the next token. Every loop reuses the same weights, so looping adds compute but no parameters. At one loop, Dory2.0 costs the same to serve as a standard 4B model.
Figure 1:
Average score over the 13 benchmarks in Figure 2 at one to four loops. Dashed lines mark the average of each baseline. GDPval enters the average as $(\mathrm{Elo}-500)/20$.
Dory2.0 is a hybrid model that combines attention layers with Gated DeltaProduct (GDP) layers, which mix tokens through a fixed-size state whose cost and memory do not grow with context length. It supports one to four loops and contexts of up to 256K tokens. It succeeds
Dory1.0
and comes with open weights in BF16, NVFP4 and GGUF formats.
Highlights
Elastic Inference Compute:
Set the loop count per request to trade compute for accuracy, from one checkpoint.
Strong Accuracy at 4B:
At four loops, the best score in our comparison on math, long context and τ³-Banking, against models up to 35B total params.
Depth Distillation:
The model learns from its deeper self, raising the one-loop average from 38.5 to 43.3.
Token-Efficient Reasoning:
44% fewer output tokens at four loops than at one, with higher accuracy.
Lower Cost Per Solved Task:
At two loops, cheaper per solved task than one loop on 10 of 13 benchmarks.
Memory-Efficient Looping:
Last-loop KV caching keeps attention KV memory at its one-loop size for any loop count.
Self-Speculative Decoding:
Draft at one loop, verify at four, for up to 1.78× faster decoding without a separate draft model.
Results
Benchmark Accuracy
Accuracy improves on every benchmark from one loop to four, with most of the gain coming from the second loop. The 13-benchmark average rises from 43.3 at one loop to 55.0, 57.8 and 58.6 at two, three and four. At four loops, Dory2.0 4B has the highest average of any model we evaluated and the best score on all three math benchmarks, τ³-Bench Banking and AA-LCR.
Figure 2:
Accuracy measured by NVIDIA for all models with a consistent harness (NeMo Gym / NeMo Evaluator SDK). Bold marks the best score in each row.
Token Efficiency and Cost
Extra loops add compute to every token, but they reduce the number of tokens the model needs to solve a task. Compared with one loop, Dory2.0 generates 34% fewer output tokens at two loops and 44% fewer at four, with most of the saving coming from the second loop.
Figure 3:
Output tokens relative to one loop, geometric mean over 13 benchmarks.
Shorter outputs and higher solve rates can offset the extra compute from looping. We estimate the cost per solved task as the generation cost of all attempts, including failures, divided by the number that pass. At two loops, this cost is lower than at one loop on 10 of 13 benchmarks, and less than half on SciCode, GDPval and Terminal-Bench 2.1. At four loops, it is lower on six benchmarks. Two loops therefore improve both accuracy and cost per solved task on most benchmarks, while four loops give the highest average accuracy.
Figure 4:
Estimated cost per solved task at two and four loops, relative to one loop. The cost of each attempt is computed from its prompt and output tokens and the per-token cost measured at each loop count.
What’s New in Dory2.0
Compared with
Dory1.0
, Dory2.0 changes its layer architecture and how it loops, and adds a new post-training stage built for looped models:
Hybrid GDP-Attention layers
.
Dory2.0 combines Gated DeltaProduct (GDP) layers with full attention layers. Dory1.0 used sliding window and full attention.
Adaptive-delta loop update
.
Instead of passing each loop’s output straight to the next loop, Dory2.0 learns, for each token, how far to move the hidden state toward that output.
Loop conditioning
.
Dory2.0 adds loop conditioning, which tells each layer of the recurrent block where it is within the requested loop budget.
Depth distillation
.
Dory2.0 adds a post-training stage in which the model at a higher loop count teaches the same model at a lower one, narrowing the accuracy gap between one and four loops.
Architecture
Dory2.0 is a 4B-parameter dense hybrid model with 52 layers, counting each GDP, attention and MLP layer separately. The layers form three blocks: an input block $\mathcal{I}$ with 14 layers, a shared recurrent block $\mathcal{R}_\theta$ with 24, and an output block $\mathcal{O}$ with 14. A request with loop count $k \in \lbrace 1,2,3,4\rbrace$ runs the input and output blocks once and the recurrent block $k$ times.
Figure 5:
Dory2.0 architecture. Each loop reruns the 24-layer shared recurrent block. Loop conditioning tells the block where it is in the computation, and an adaptive-delta update decides how much of each loop’s revision to keep.
Each additional loop adds 24 layer visits per token but no parameters. A token passes through
\[D_{\mathrm{eff}}(k) = 14 + 24k + 14 = 28 + 24k \notag\]
layers in total, which is 52 at one loop and 124 at four.
The 52 layers are 23 GDP layers, 6 attention layers and 23 MLP layers. A GDP layer mixes tokens through a fixed-size state per head, so its cost and memory per token do not grow with context length. Only three of the six attention layers sit in the recurrent block, so most of the computation that looping repeats runs in GDP and MLP layers.
The Loop Update
Given token embeddings $x$, the input block computes $h^{\mathrm{in}}=\mathcal{I}(x)$, and the loop state starts at $s_0=h^{\mathrm{in}}$. At every loop $i$, the model adds this saved representation to the current state, giving the recurrent block direct access to the input-block output:
\[\tilde{s}_i=s_{i-1}+h^{\mathrm{in}} \notag\]
The recurrent block processes this combined state, with the loop conditioning described below, to produce the block output $r_i$. Dory1.0 took the normalized block output as the new state. Dory2.0 instead uses an
adaptive-delta
update that learns how far to move along the proposed revision $r_i-s_{i-1}$:
\[s_i=s_{i-1}+\hat{\beta}_i\odot(r_i-s_{i-1}) \notag\]
Here $\odot$ denotes elementwise multiplication. The step size $\hat{\beta}_i$ combines a learned gate for each token and channel, computed from $\tilde{s}_i$, with a loop-dependent exit gate. A token that is already settled can take a small step, and a token that needs more work can take a large one. The block weights and the gate are shared across loops. After $k$ loops, the output block and the LM head map the final state $s_k$ to logits.
Loop Conditioning
Dory2.0 tells the recurrent block where it is in the computation, using two quantities. Progress $\tau_i$ is the current loop as a fraction of the requested loops, and budget $\kappa$ is the requested loops as a fraction of the training maximum $K=4$. Together they separate cases that the loop index alone would merge. The second loop of a two-loop request ($\tau=1$, $\kappa=0.5$) is the last step, while the second loop of a four-loop request ($\tau=0.5$, $\kappa=1$) is the halfway point. An MLP, the loop conditioner, maps sinusoidal embeddings $\phi$ of the two quantities to a 256-dimensional conditioning vector $c_i$:
\[\tau_i = i/k, \qquad \kappa = k/K, \qquad
c_i = \mathrm{MLP}\big(\mathrm{concat}[\phi(\tau_i),\phi(\kappa)]\big) \notag\]
Each layer of the recurrent block receives $c_i$, and each layer of the output block receives $c_k$. The input block runs without conditioning. Inside a conditioned layer, $c_i$ scales and shifts the normalized layer input, applies a gated low-rank correction, and scales the layer output before the residual addition. Each layer has its own conditioning weights, shared across loops, so only $c_i$ changes from one loop to the next.
Conditioning also shapes how the state enters and leaves the block. From the second loop onward, entry modulation renormalizes the state and re-injects $h^{\mathrm{in}}$ with a loop-dependent weight. At the exit, a loop-dependent exit gate sets the scaling factor in $\hat{\beta}_i$.
At initialization, conditioning changes nothing. Layer modulation is the identity, the first loop runs as it would without conditioning, and later loops leave the state unchanged. Conditioning can therefore be added to a checkpoint trained at one loop while initially preserving its outputs at every loop count. Because $c_i$ depends only on $(i,k)$, the conditioning vectors and the per-layer modulation parameters derived from them can be precomputed for inference.
Training Recipe
Pretraining
Dory2.0 was pretrained on 7T tokens of the
Nemotron 3 Ultra
pretraining data at a sequence length of 8K. Its loop schedule follows the recipe from
One Model to Loop Them All
and has two parts, followed by a short stage that extends the context length to 256K.
Delayed mixed depth.
Dory2.0 is trained at one loop for the first 3.5T tokens and with mixed loop counts for the remaining 3.5T. Only the second half incurs the extra compute from looping, so the estimated layer-execution cost is about 1.31× that of pretraining at one loop throughout. The
loop-conditioning
was added at the switch with zero initialization, so the mixed phase started by reproducing the one-loop checkpoint’s outputs at every loop count.
One-loop rank override.
In the mixed phase, each microbatch drew one loop count $k$ uniformly from $\lbrace 1,2,3,4\rbrace$, shared by all data-parallel ranks. Uniform sampling alone improves accuracy at $k>1$ but lowers it at one loop. To preserve accuracy at one loop, a rotating 10% of the data-parallel ranks ran exactly one loop on every microbatch, while the remaining ranks ran the sampled $k$. Gradients were averaged across ranks before each optimizer step, so every update with $k>1$ also included gradients from one loop.
Long-context extension.
A further 50B tokens of training extended the context length from 8K to 256K tokens, keeping the mixed-depth schedule and the one-loop override.
Supervised Fine-Tuning (SFT)
Starting from the long-context checkpoint, Dory2.0 was fine-tuned for four epochs on the text-only
Nemotron 3.5 Super
post-training data, packed into 256K-token sequences. The data mixes thinking and non-thinking responses, so the model supports both modes. SFT kept the loop schedule of the mixed-depth
pretraining
phase, with loop counts drawn uniformly from $\lbrace 1,2,3,4\rbrace$ and the 10% one-loop rank override.
Reinforcement Learning (RL)
Starting from the SFT checkpoint, Dory2.0 was trained for 200 steps of reinforcement learning with verifiable rewards (RLVR), using asynchronous GRPO (Group Relative Policy Optimization) in NeMo RL. The environments cover coding, agentic tasks, reasoning, long-context question answering, instruction following and safety. Before RL, the SFT checkpoint generated eight responses per candidate prompt at one loop. Only prompts with an average reward strictly between zero and one were kept, which removes prompts the model always or never solves.
Loop sampling.
Each rollout worker ran a fixed loop count. Every prompt was assigned one loop count, shared by all rollouts in its GRPO group, and prompts were split across $k=1,2,3,4$ in a 4:1:1:1 ratio. This favors rollouts at one loop, which are the fastest to generate.
Difficulty-aware loop curriculum.
Harder prompts, those with lower average rewards before RL, were more likely to be assigned more loops. Each prompt $j$ received a routing score that mixes its difficulty rank with a random draw:
\[\rho_j = \alpha q_j + (1-\alpha)u_j \notag\]
Here $q_j$ is the quantile of the prompt’s average reward before RL within the batch, $u_j \sim \mathrm{Uniform}(0,1)$ and $\alpha=0.3$. Prompts with the lowest scores filled the slots with more loops first, so the 4:1:1:1 split is preserved while much of the assignment stays random.
Depth Distillation
After RL, Dory2.0 at one loop trailed Dory2.0 at four loops by almost 20 points, averaged over 13 benchmarks. Depth distillation narrows this gap by having the model at a higher loop count teach the same model at a lower one.
On-policy distillation.
Depth distillation is a form of on-policy distillation (OPD), in which a student learns from answers it generates itself. A teacher scores every token of the student’s answer, and the student is pushed toward the tokens the teacher rates higher than it does. The teacher’s token scores provide the training signal, so no verifier, reward model or reference answer is needed.
The model as its own teacher.
OPD typically uses a separate, larger teacher, which has to run alongside training and usually needs the same tokenizer as the student. A looped model already contains a stronger teacher, which is the same model run with more loops. Let $p^{(k)}$ be the model’s next-token distribution at loop count $k$. For a prompt $q$, the student samples an answer $y$ at loop count $k$, and a teacher at loop count $k^{\prime} > k$ scores each token:
\[\delta^{(k)}_t = \log p^{(k^{\prime})}(y_t \mid q, y_{<t}) - \log p^{(k)}(y_t \mid q, y_{<t}) \notag\]
The student takes a policy-gradient step with $\delta^{(k)}_t$ as each token’s advantage, and no gradient flows through the teacher’s scores.
Depth ladder.
Dory2.0 trained students at $k=1,2,3$, each taught by the next loop count up, so $k^{\prime}=k+1$. The teachers at $k^{\prime}=2$ and $k^{\prime}=3$ use the current weights and evolve with the student during training, while the $k^{\prime}=4$ teacher is frozen at the starting weights and anchors the ladder.
Figure 6:
Depth distillation raises the average benchmark score at every loop count, most at one loop, and narrows the gap between one and four loops from 19.6 to 15.3 points. Parentheses show gains from depth distillation.
We trained the depth ladder on math and code prompts only, then evaluated Dory2.0 before and after depth distillation on 13 benchmarks covering agentic tasks, tool use, coding, knowledge, instruction following, long context, science and math. Each model is evaluated as in the accuracy table above. Each cell shows the score before and after depth distillation, with the relative change in parentheses.
Figure 7:
Scores before and after depth distillation, trained on math and code prompts only, and their relative change in percent. GDPval is an Elo rating and enters the 13-benchmark average as $(\mathrm{Elo}-500)/20$.
Depth distillation lifts the average at every loop count
, by 12.5% at one loop and by 0.9% at four loops, which was never a student. All loop counts share the same weights, so what the students learn carries over. The gap between one and four loops narrows from 19.6 to 15.3 points. The largest relative gains come at one loop, where AIME 2025, AIME 2026, IMO-AnswerBench, Terminal-Bench 2.1 and HLE rise by 21% to 31%, and SWE-bench Verified by 15%. Relative changes are largest where scores start low, as on HLE and Terminal-Bench 2.1. The gains also extend beyond math and code, with Terminal-Bench 2.1, GPQA Diamond, HLE and AA-LCR improving at every loop count. IFBench declines by 0.9% to 3.6% at every loop count, GDPval declines at four loops, and τ³-Bench Banking declines at one and four loops.
Inference Optimization
Last-Loop KV Caching
By default, each of the three attention layers in the recurrent block keeps a separate KV cache for every loop, so attention KV memory at four loops is 2.5× that at one loop. Dory2.0 keeps Dory1.0’s last-loop KV caching as an inference option, in which all loops share one cache. While a token is decoded, each loop overwrites that token’s keys and values, so later tokens attend to earlier ones through the keys and values of their final loop.
Attention KV memory therefore stays at its one-loop size for any loop count, with no retraining. At four loops, the option retains most of the gains from looping, with a small accuracy cost (about 1.4 points on average over the 10 benchmarks below). GDP layers still keep one state per loop, but each state has a fixed size that does not grow with context length.
Figure 8:
Accuracy at four loops with per-loop and last-loop KV caching. Δ is last-loop minus per-loop. Output lengths change by at most 4% on 8 of the 10 benchmarks.
Self-Speculative Decoding
Speculative decoding usually pairs a smaller draft model with a larger verifier. Dory2.0 uses the same checkpoint for both roles. It drafts four tokens one at a time at one loop, then checks all four together at four loops. When sampling, the verifier accepts or corrects the drafts via rejection sampling, so the output distribution is the same as in four-loop decoding without speculation.
The drafter and the verifier also share memory. The input block runs without
loop conditioning
, so it computes the same result at every loop count, and the verifier reads the drafter’s KV caches for the input block instead of keeping its own.
Drafting and verification run in sequence, so the speedup comes from verifying several tokens in one pass. Each pass yields about four tokens on average, including the one the verifier adds itself. At batch size one, decode throughput reaches 1.73× that of four-loop decoding without speculation for 1K-token prompts and 1.78× for 8K-token prompts. The gains shrink as the batch grows, to 1.29× and 1.45× at batch size 64.
Share on
Twitter
Facebook
LinkedIn
Previous
Next
Privacy Policy
Your Privacy Choices
Terms of Service
Accessibility
Corporate Policies
Contact
© 2026 NVIDIA. Powered by
Jekyll
&
AcademicPages
, a fork of
Minimal Mistakes
.
