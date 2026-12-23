# Benchmark RefineICL-2

| Reviewer guide | Launcher | Results |
|---|---|---|
| [TabArena Lite and full](tabarena/README.md) | [TabArena script](tabarena/evaluate.sh) | [Lite and full leaderboards](tabarena/README.md#find-the-results) |
| [BeyondArena Lite and core2k](beyondarena/README.md) | [BeyondArena script](beyondarena/evaluate.sh) | [Local Lite Elo and core2k leaderboard](beyondarena/README.md#find-the-results) |

[Results and ranks](results.csv) · [Model card](../README.md)

Use the launchers above for a single run. The steps below cover manual installation, shared caches and distributed evaluation.

Choose the **native Model** for a backbone baseline or the **Thinking System** for task-specific search and adaptation. Both use the same two weights. Run the corresponding upstream protocol to reproduce the scores on the [model card](../README.md). The standalone examples are independent smoke tests.

| Benchmark | Native classification | Native regression | Thinking classification | Thinking regression |
|---|---|---|---|---|
| TabArena | [tcm](tabarena/native/registration.patch) | [trm](tabarena/native/registration.patch) | [tcs](tabarena/classification/registration.patch) | [trs](tabarena/regression/registration.patch) |
| BeyondArena core2k | [bcm](beyondarena/native/registration.patch) | [brm](beyondarena/native/registration.patch) | [bcs](beyondarena/classification/registration.patch) | [brs](beyondarena/regression/registration.patch) |

## Reproduce the native Model

From the repository root, with Python 3.12 and uv installed, build into a new directory outside the repository.

```bash
work=$(mktemp -d)
python3.12 -IB benchmarks/prepare.py --native "$work/RefineICL-2-Model"
cd "$work/RefineICL-2-Model"
python3.12 -IB verify.py
```

Follow [the native run instructions](native/README.md), also available as README.md in that new directory. Choose `tcm`, `trm`, `bcm` or `brm` and use `native.sh`. The native package rebuilds two pinned wheels shared across four tasks. It restores the recorded ZIP timestamps and verifies all 500 files against the current manifest. The native TabArena patch includes legacy registrations required by the pinned code. The launcher accepts only Models.

## Reproduce the Thinking System

From the original repository root, prepare a separate directory.

```bash
work=$(mktemp -d)
python3.12 -IB benchmarks/prepare.py "$work/RefineICL-2-System"
cd "$work/RefineICL-2-System"
python3.12 -IB verify.py
```

Follow the README.md in that directory. Choose `tcs`, `trs`, `bcs` or `brs` and use `thinking.sh`. This rebuilds four packages and verifies all 1,018 files against the manifest.

## Compare results

| Arena | Native fit budget | Thinking fit + predict budget | Host memory per split |
|---|---:|---:|---:|
| TabArena | 3,600 s | 3,600 s | 32 GB |
| BeyondArena core2k | 14,400 s | 28,800 s | 180 GB |

Allocate one GPU and two CPU cores per split. Use a separate work directory for each entry. The launchers reuse completed Lite splits for TabArena full and BeyondArena core2k. Read Elo and rank from `upstream.csv` and check the revision, reference methods and split counts in the run records.

## Build environment

We built the packages with CPython 3.12.13 and uv 0.11.16. For offline builds, populate the uv cache and set `UV_OFFLINE=1`. The [native map](native/files.json) and [Thinking map](files.json) restore the source paths and package metadata used to build the benchmark wheels. The build checks the wheel hashes before installation.

Evaluation uses Linux, CUDA, the official datasets and the benchmark caches. The launchers apply the benchmark validation protocol and resource budgets.

[Third-party notices](../THIRD_PARTY_NOTICES.md)
