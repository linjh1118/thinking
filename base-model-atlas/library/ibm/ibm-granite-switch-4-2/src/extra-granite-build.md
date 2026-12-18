# Granite Switch Composed Model

## Base Model

- Identifier: ibm-granite/granite-4.2-8b
- Model type: granite
- Architectures: GraniteForCausalLM
- Hidden size: 4096
- Hidden layers: 40
- Attention heads: 32
- Vocab size: 100352

## Embedded Adapters

Total adapters: **12**

| # | Name | Technology | Control Token | Token ID | Rank | Alpha | Target Modules | Source |
|---|------|------------|---------------|----------|------|-------|----------------|--------|
| 1 | guardian-core | sr | `<\|guardian-core\|>` | 100352 | 32 | 64 | cross_stream, down_proj, gate_proj, o_proj, q_proj, up_proj | granite-switch-4.2-8b-tap-preview.yaml |
| 2 | context_relevance_probe | probe | `<\|context_relevance_probe\|>` | 100353 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 3 | safety_guard_multilingual_probe | probe | `<\|safety_guard_multilingual_probe\|>` | 100354 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 4 | hallucination_detection_probe | probe | `<\|hallucination_detection_probe\|>` | 100355 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 5 | safety_guard_en_probe | probe | `<\|safety_guard_en_probe\|>` | 100356 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 6 | answerability_probe | probe | `<\|answerability_probe\|>` | 100357 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 7 | tool_hallucination_probe | probe | `<\|tool_hallucination_probe\|>` | 100358 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 8 | category_routing_probe | probe | `<\|category_routing_probe\|>` | 100359 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 9 | math_routing_probe | probe | `<\|math_routing_probe\|>` | 100360 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 10 | subtask_routing_probe | probe | `<\|subtask_routing_probe\|>` | 100361 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 11 | sycophancy_probe | probe | `<\|sycophancy_probe\|>` | 100362 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |
| 12 | context_privacy_probe | probe | `<\|context_privacy_probe\|>` | 100363 | 32 |  |  | granite-switch-4.2-8b-tap-preview.yaml |

## Composition Details

- base_param_count: 8,791,592,960
- composed_param_count: 9,573,036,230
- Param delta: +8.89%
- compose_settings:
  - adapter_substitute_token_ids:
    - 100274
    - 100256
    - 100256
    - 100256
    - 100256
    - 100256
    - 100256
    - 100256
    - 100256
    - 100256
    - 100256
    - 100256
  - target_model: "granite-4.2-8b"
- adapter_sources:
  - "/proj/comodel/antonp/models/yaml_recepies/granite-switch-4.2-8b-tap-preview.yaml": "e08906b912a03e0f0e327ddfb8c3f1d1dee36ede"
