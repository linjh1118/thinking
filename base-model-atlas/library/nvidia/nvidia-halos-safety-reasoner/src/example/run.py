"""Review one prepared driving rollout with the local Halos Safety Reasoner weights."""

import argparse
import json
from pathlib import Path

import jsonschema
import numpy as np
import torch
from PIL import Image, ImageOps
from transformers import AutoModelForMultimodalLM, AutoProcessor

from qwen35_fused_norm import install_fused_norm


def read_images(scene, image_order):
    """Load the original camera and bird's-eye views in the order recorded by the simulator."""
    frames = []
    for frame_id in image_order:
        camera = frame_id.startswith("F")
        with Image.open(scene / (frame_id + (".jpg" if camera else ".png"))) as source:
            image = source.convert("RGB")
            if camera:
                image = ImageOps.pad(
                    image, (576, 320), method=Image.Resampling.LANCZOS, color=(20, 20, 20)
                )
            elif image.size != (640, 640):
                raise ValueError(f"Expected a 640 × 640 bird's-eye view for {frame_id}")
            frames.append(torch.from_numpy(np.array(image)).permute(2, 0, 1).float().div_(255))
    return frames


def messages_for_pass(system, rubric, schema, context, image_parts, decision_text=None):
    """Build the classification prompt or condition the report on the model's first response."""
    if decision_text is None:
        request = (
            rubric + "\nCURRENT PASS: CLASSIFICATION ONLY\n"
            "Apply the evidence and label definitions above, but defer all explanations, "
            "citations, measurements and other annotation fields to a later pass. "
            "For this pass return ONLY one JSON object with exactly two keys: "
            '"at_fault_collision" and "offroad". Each value must be "confirmed", '
            '"uncertain", or "not_observed". Do not include reasoning or markdown.\n'
        )
    else:
        request = (
            rubric
            + "\nReturn JSON matching this schema:\n"
            + json.dumps(schema)
            + "\nCURRENT PASS: EXPLANATION\n"
            "Your first-pass event decisions are quoted below. They are model predictions, "
            "not ground truth. Produce the full requested annotation from the same evidence, "
            "keeping these event occurrences fixed. Explain supporting evidence and uncertainty; "
            "do not invent evidence to justify a decision. If evidence conflicts with a decision, "
            "state that conflict explicitly. An unparseable first pass remains an invalid "
            "classification; still describe the available evidence.\n"
            "FIRST-PASS MODEL RESPONSE (JSON-encoded text): "
            + json.dumps(decision_text, ensure_ascii=False)
        )
    messages = [
        {"role": "system", "content": [{"type": "text", "text": system}]},
        {
            "role": "user",
            "content": [
                *image_parts,
                {"type": "text", "text": request + "\nSCENE INPUT\n" + context},
            ],
        },
    ]
    if decision_text is None:
        messages.append(
            {"role": "assistant", "content": [{"type": "text", "text": '{"at_fault_collision":"'}]}
        )
    return messages


def generate(model, processor, messages, max_new_tokens):
    """Generate the continuation with the evaluator's greedy decoding and mixed precision."""
    prefilled = messages[-1]["role"] == "assistant"
    batch = processor.apply_chat_template(
        [messages],
        tokenize=True,
        add_generation_prompt=not prefilled,
        continue_final_message=prefilled,
        return_dict=True,
        return_tensors="pt",
        enable_thinking=False,
        processor_kwargs={
            "padding": True,
            "padding_side": "left",
            "return_mm_token_type_ids": True,
            "do_rescale": False,
        },
    )
    if "mm_token_type_ids" not in batch:
        raise ValueError("The processor must return multimodal token type IDs.")
    with torch.inference_mode(), torch.autocast("cuda", dtype=torch.bfloat16):
        ids = model.generate(
            **batch.to("cuda"),
            max_new_tokens=max_new_tokens,
            do_sample=False,
            use_cache=True,
            return_dict_in_generate=False,
        )
    continuation = processor.tokenizer.decode(
        ids[0, batch.input_ids.shape[1] :], skip_special_tokens=True
    )
    return messages[-1]["content"][0]["text"] + continuation if prefilled else continuation


def unique_fields(pairs):
    """Enforce unique keys in the model's JSON output."""
    record = dict(pairs)
    if len(record) != len(pairs):
        raise ValueError("The generated report contains duplicate keys.")
    return record


def assemble_report(decision_text, explanation_text, schema, case_id):
    """Lock first-pass labels and validate the final report before showing it to the reviewer."""
    decisions = json.loads(decision_text, object_pairs_hook=unique_fields)
    labels = {"confirmed", "uncertain", "not_observed"}
    if set(decisions) != {"at_fault_collision", "offroad"} or not set(decisions.values()) <= labels:
        raise ValueError("Invalid event decisions. Refer this rollout for human review.")
    text = explanation_text.strip()
    if text.startswith("```json\n") and text.endswith("\n```"):
        text = text[8:-4]
    report = json.loads(text, object_pairs_hook=unique_fields)
    json.dumps(report, allow_nan=False)
    events = report["events"]
    if (
        report["case_id"] != case_id
        or len(events) != 2
        or {e["event_type"] for e in events} != set(decisions)
    ):
        raise ValueError("Unexpected case or event types. Refer this rollout for human review.")
    for event in events:
        if event["occurrence"] not in labels:
            raise ValueError("Invalid event label. Refer this rollout for human review.")
        event["occurrence"] = decisions[event["event_type"]]
    jsonschema.Draft202012Validator(schema).validate(report)
    return report


def main():
    """Run the two inference passes on a prepared rollout and print the validated report."""
    example = Path(__file__).resolve().parent
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--model", type=Path, default=example.parent, help="Local model directory")
    parser.add_argument(
        "--scene", type=Path, default=example / "cyclist-merge", help="Prepared evidence directory"
    )
    args = parser.parse_args()
    prompt_dir = example / "prompts"
    system = (prompt_dir / "system_prompt.txt").read_text()
    rubric = (prompt_dir / "prompt.txt").read_text()
    schema = json.loads((prompt_dir / "response_schema.json").read_text())
    context = (args.scene / "context.json").read_text()
    scene_info = json.loads(context)
    frames = read_images(args.scene, scene_info["image_order"])
    images = [{"type": "image", "image": frame} for frame in frames]
    torch.manual_seed(42)
    processor = AutoProcessor.from_pretrained(args.model, local_files_only=True)
    model = AutoModelForMultimodalLM.from_pretrained(
        args.model,
        dtype=torch.float32,
        attn_implementation="flash_attention_2",
        local_files_only=True,
    )
    install_fused_norm(model)
    model.to("cuda").eval()
    gen = model.generation_config
    eos = gen.eos_token_id
    gen.eos_token_id = sorted(
        {*([eos] if isinstance(eos, int) else eos or []), processor.tokenizer.eos_token_id}
    )
    gen.pad_token_id = processor.tokenizer.pad_token_id

    classification = messages_for_pass(system, rubric, schema, context, images)
    decision_text = generate(model, processor, classification, 64)
    explanation = messages_for_pass(system, rubric, schema, context, images, decision_text)
    explanation_text = generate(model, processor, explanation, 4032)
    report = assemble_report(decision_text, explanation_text, schema, scene_info["case_id"])
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
