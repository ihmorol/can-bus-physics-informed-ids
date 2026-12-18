# Knowledge graph of the literature review

Built 2026-12-17 with graphify, from the per-paper notes and [../gap_reassessment_2026-12-17.md](../gap_reassessment_2026-12-17.md).

- **Open:** `graph.html` in any browser (no server).
- **Read:** `GRAPH_REPORT.md` (hubs, communities, cross-links, suggested questions).
- **Data:** `graph.json` (nodes and edges with their source file).
- **Rebuild:** `build_extract.py` turns the notes into graphify's extraction format. Run it with the notes folder, the reassessment path and an output file, then run graphify's build, cluster and export steps.

## What is in it

- **Nodes (91):** 30 papers (23 held, 7 not read), physics placements (none, inputs, loss, score, fusion, mixed, physics-only detector, attack paper, background), datasets, attack types, Gaps A to D, our detectors D1 to D5, attacker levels L0 to L4, and our metrics.
- **Edges (171):** `uses_placement`, `narrows_gap`, `uses_data`, `studies_attack` come from each note's table cells and the labels set in the reassessment (EXTRACTED). `precedent_for` links a paper to the detector, attacker level or metric of ours it supports (INFERRED, our judgement).
- **Communities (6):** stealthy and consistent attackers; real-car attacks and access; physics inside learned detectors; physics-only vehicle detectors; learned CAN detectors on real data; our study, levels and metrics.

## How it was built

The paper text is not fed to an LLM here. The notes were written from the papers by readers, and the script reads only their structured fields. The graph adds no claim that is not in the notes or the reassessment.

## Where the detail lives

- Per-paper detail: the Notion page "Where should physics go? Literature review", which has one row per paper and a page per row: https://app.notion.com/p/439288c00a4481289ebceaa74dfe652e
- The working notes are outside the repository, in a scratch folder.
