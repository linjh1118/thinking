# Nemotron-Labs-VisualCreation harness

Create images, webpages, vector graphics, slides, and documents from a prompt.
The harness coordinates planning, generation, visual review, and refinement.

The image server uses
[Nemotron-Labs-Image-30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Image-30B-A3B).

## Before you start

You need a Linux host and access to the required model services.

| Component | What it does | Requirements |
| --- | --- | --- |
| Controller | Runs the harness, browser interface, and worker | Python 3.10+, Node.js 18+, Chromium, LibreOffice, and Bubblewrap |
| Image server | Loads Image-30B-A3B and generates images | A separate Python 3.12/CUDA environment; the reference setup uses four H100 GPUs |
| Planning and review services | Plan tasks, write code, and inspect results | Compatible model endpoints and your own credentials |

The example configuration uses Ultra for planning, Super-VL for routing, and GPT for coding and review.
You can [switch models by role](examples/README.md#switch-models-by-role).

## 1. Download the harness

```bash
python3 -m pip install huggingface_hub
hf download nvidia/Nemotron-Labs-Image-30B-A3B \
  --include 'assets/harness/**' --local-dir ./visualcreation
cd visualcreation/assets/harness
```

If you already downloaded the repository, enter its `assets/harness/` directory.
Run the remaining commands from there.

## 2. Install the two environments

Follow the commands in [Installation and service setup](INSTALLATION.md):

1. [Install the controller](INSTALLATION.md#install-the-controller), including the browser and document tools.
2. [Install the image server](INSTALLATION.md#install-the-image-server) on your GPU host and download the checkpoint.

Keep these Python environments separate. See [SANDBOX.md](SANDBOX.md) if an isolation check fails.

## 3. Configure your model services

Copy the example configuration outside the repository:

```bash
mkdir -p "$HOME/.config/visualcreation"
cp config.roles.example.env "$HOME/.config/visualcreation/config.env"
chmod 600 "$HOME/.config/visualcreation/config.env"
```

Edit `~/.config/visualcreation/config.env` with your service details:

| Role | Settings |
| --- | --- |
| Planner | `PLANNER_URL`, `PLANNER_MODEL`, `PLANNER_API_KEY` |
| Artifact router | `ROUTER_URL`, `ROUTER_MODEL`, `ROUTER_API_KEY` |
| Coding and review | `CODER_URL`, `CODER_MODEL`, `CODER_API_KEY` |
| Image generation | `IMAGE_URL` |
| Search | `SEARCH_URL` |

Set each role's endpoint, served model name, and key.
The example file includes compatibility mappings for the existing harness; keep that block unchanged.

Start the planner, Super-VL, and coding/review services through your model provider or
serving system. The harness connects to these services; it does not start them.
The GPT service must support Chat Completions and Responses for the roles used here.
`local-service` in the example file is a placeholder, not a provider key.
Keep the completed configuration private.

For endpoint requirements, Super-VL, Qwen, and the dual-coder configuration,
see [Configure model services](INSTALLATION.md#configure-model-services).

## 4. Start the services

Keep the image server running using the command from the installation guide.
On the controller host, open three terminals in `harness/`.
Activate the controller environment in **each** terminal:

```bash
. .venv/bin/activate
```

**Terminal A — search service:**

```bash
python launch.py --env-file "$HOME/.config/visualcreation/config.env" search
```

Install the search dependencies listed in the installation guide before starting this service. Reference-image search also needs a search-provider key.
Choose `none` for reference search if you have not configured that provider.

**Terminal B — check the configuration, then start the worker:**

```bash
python launch.py --env-file "$HOME/.config/visualcreation/config.env" doctor --live
python launch.py --env-file "$HOME/.config/visualcreation/config.env" worker
```

**Terminal C — browser interface and Jobs API:**

```bash
python launch.py --env-file "$HOME/.config/visualcreation/config.env" api
```

Open <http://127.0.0.1:8090/>. If the controller runs remotely, forward port 8090
through SSH. Keep the raw services private; use authenticated access for remote deployment.

## 5. Run your first task

Choose from the supported options below. Configure the service for each model you select.

| Control | Available options |
| --- | --- |
| Brain / Planning | Nemotron 3 Ultra; GPT-5.6-Sol |
| Artifact router | Nemotron-3.5-Super-VL; GPT-5.6-Sol |
| Coder | Dual coder: Nemotron 3 Ultra + Nemotron-3.5-Super-VL; single coder: GPT-5.6-Sol |
| Visual reasoning / judge | Nemotron-3.5-Super-VL; GPT-5.6-Sol; Qwen3.8-27B |
| Best-checkpoint selector | GPT-5.6-Sol; Nemotron-3.5-Super-VL |
| Image-to-code | Auto; Nemotron-3.5-Super-VL; GPT-5.6-Sol; Qwen3.8-27B |
| Image generation | Nemotron-Labs-Image-30B-A3B (fixed in the supplied image server) |
| Reference search | `auto`; `search`; `none` |

The configuration above is one example, not the only supported combination.
For that example, use Ultra planning, Super-VL routing, single-coder mode,
and GPT coding/review. Qwen visual review requires single-coder mode.
For dual-coder setup, additional endpoints, and API option names, see
[Switch models by role](examples/README.md#switch-models-by-role) and
[Configure model services](INSTALLATION.md#configure-model-services).

Choose a task from the table below, enter a prompt, and submit it.
Review the preview and download the final artifact.

| Desired result | `artifact_mode` | `output_format` | Example prompt |
| --- | --- | --- | --- |
| PNG image | `natural_image` | `html` | A red fox in a snowy forest at dawn. |
| Webpage | `auto` | `html` | Create an editable HTML webpage for a community garden. |
| Vector graphic | `auto` | `svg` | Create an editable SVG diagram of the water cycle. |
| Slides | `auto` | `pptx` | Create a three-slide PowerPoint about coastal resilience. |
| Document | `auto` | `docx` | Create a two-page Word DOCX briefing about urban trees. |

For PNG output, select **Direct image generation** in the interface
(`artifact_mode: natural_image`). Keep `output_format: html`; this route produces
an image directly. `png` is not a valid value for that API field.
For SVG, PPTX, and DOCX, request the selected format explicitly in the prompt.

## Run image-generation benchmarks

Use the **raster image route** for benchmarks such as GenEval and LongTextBench.
It generates PNG images directly. HTML, SVG, and document tasks use different routes.

The [benchmark guide](examples/README.md#run-raster-benchmark-datasets) explains
input files, commands, seeds, output layout, and official scoring.
The batch runner uses v2.3.10; the browser and Jobs API use v2.4.2.

## More options

- [Custom API requests and format settings](examples/README.md#submit-a-custom-task)
- [Switch models for individual roles](examples/README.md#switch-models-by-role)
- [Run all ten supplied examples](examples/README.md#run-the-supplied-examples)
- [Full API and MCP documentation](adapters/mcp-html/README.md)
- [Execution isolation](SANDBOX.md)

## License

Use is governed by [LICENSE](LICENSE) and the terms of separately obtained models and services.
