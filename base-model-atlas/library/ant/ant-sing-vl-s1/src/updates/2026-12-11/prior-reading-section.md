## 2026-12-02 本轮核验与更新

27B每问题一次完整前向，full-attention双向而GDN仍causal，最后输入位置读取候选token logits；不生成解释文本。Choice/Noul/Score和最多4图沿用，Score期望仍用零起始等级，不是校准置信度。当前公共协议Scheme1v2、BF16 SDPA、原始顺序、T1；文本65536/带图10000 tokens，单图面积65536–1806336。这与4B旧像素上限分别记录。

Decision Index 0.3：Text **74.50**，140178完成/0错误；Vision **84.2976**，12210完成/0错误。零错误指执行覆盖，不是答案全对。完整表含11视觉/43文本行，七项†独立报告且排除Text Index，不能把全部43项简单平均。HLE13.17、其Skill0.00，MMMU-Pro61.39、R-BenchM63.16说明弱项仍存在。训练loss/详细数据及独立复测仍缺。

文本可按question batching，图像顺序与标记一一对应；无标记时前插。80GB是短示例建议，不能保证65K长输入显存。量化分发和27B不同尺寸都合并原家族。候选softmax随候选定义改变，不直接等于现实事件概率。

关联 [[singvl_27b_poster_zh.html|27B中文Poster]]。以下是本轮原卡完整表，**列名与Skill列原样保留**：

| Panel | Public Index | Completed requests | Inference errors |
| --- | ---: | ---: | ---: |
| Text | **74.50** | 140,178 | 0 |
| Vision | **84.2976** | 12,210 | 0 |



| Benchmark | Accuracy | Skill |
| --- | ---: | ---: |
| CV-Bench | 90.09 | 83.65 |
| BLINK | 89.18 | 83.25 |
| RealWorldQA | 88.62 | 81.41 |
| CharXiv | 88.91 | 85.21 |
| InfographicVQA | 99.18 | 98.91 |
| Mind2Web | 95.68 | 94.24 |
| Winoground | 95.50 | 91.00 |
| KIE (CORD+FUNSD) | 96.47 | 94.19 |
| Moderation (Hateful Memes) | 85.08 | 70.16 |
| R-Bench-M | 63.16 | 55.78 |
| MMMU-Pro vision | 61.39 | 55.71 |



| Benchmark | Original metric | Raw | Skill |
| --- | --- | ---: | ---: |
| BFCL | case exact accuracy | 97.40 | 96.49 |
| ToolRet | nDCG@10 | 73.01 | 68.84 |
| API-Bank | accuracy | 86.81 | 86.56 |
| BANKING77 | macro-F1 | 94.79 | 94.72 |
| CLINC150+OOS | macro-F1 | 96.93 | 96.91 |
| RouterBench † | selected quality (quality objective) | 79.64 | 52.26 |
| Home appliance simulator | case exact accuracy | 100.00 | 100.00 |
| SGD/SGD-X † | macro-F1 | 60.41 | 34.13 |
| ContractNLI | macro-F1 | 86.67 | 80.72 |
| ANLI | macro-F1 | 81.98 | 73.01 |
| BPoMP | accuracy | 99.50 | 99.01 |
| Humicroedit | accuracy | 68.84 | 37.67 |
| POP909-CL | accuracy | 84.83 | 84.71 |
| cfcolor | accuracy | 74.10 | 48.21 |
| MMLU † | accuracy | 89.80 | 86.40 |
| GPQA Diamond | accuracy | 64.29 | 52.38 |
| ARC-Easy † | accuracy | 99.41 | 99.21 |
| ARC-Challenge † | accuracy | 97.35 | 96.47 |
| WinoGrande | accuracy | 95.74 | 91.48 |
| HellaSwag | accuracy | 98.48 | 97.97 |
| ChessBench | accuracy | 29.62 | 23.35 |
| MuSR | accuracy | 95.08 | 92.18 |
| SATA-Bench | case exact accuracy | 54.55 | 53.95 |
| SimpleBench † | accuracy | 70.00 | 64.00 |
| BRIGHT | nDCG@10 | 49.39 | 42.74 |
| Amazon ESCI | macro-F1 | 63.45 | 54.15 |
| ACOS | per-review F1 | 64.49 | 63.35 |
| FinEntity | macro-F1 | 93.65 | 90.66 |
| iSarcasmEval | Sarcasm F1 · track A, English | 70.61 | 62.19 |
| VAST | macro-F1 | 82.37 | 73.56 |
| NLI4CT | macro-F1 | 88.48 | 77.59 |
| CRUXEval | accuracy | 91.05 | 85.80 |
| CLadder | accuracy | 96.30 | 92.60 |
| HLE | accuracy | 13.17 | 0.00 |
| Habermas Machine | accuracy | 64.56 | 48.56 |
| GSM8K | accuracy | 84.84 | 82.01 |
| PhishNChips phishing decisions | accuracy | 80.25 | 60.50 |
| MMLU-Pro | accuracy | 80.20 | 77.73 |
| BBH fixed-option tasks | accuracy | 93.21 | 90.16 |
| RAGTruth response-level hallucination | F1 on hallucinated class | 85.12 | 69.15 |
| HoVer claim verification | accuracy | 90.77 | 81.54 |
| When2Call MCQ | accuracy | 90.42 | 87.23 |
| New Yorker caption matching | accuracy | 88.45 | 85.56 |

