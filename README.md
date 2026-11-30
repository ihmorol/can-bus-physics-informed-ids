# Where Should Physics Go? Physics-Informed Intrusion Detection on Real-Car CAN Data

CSE 4531 Computer Security research project, UIU, Fall 2026.

**The one question we are answering (revised 2026-11-30):**

> On a public real-car CAN dataset, at one false-alarm budget fixed on normal driving, does adding explicit physical relations to an autoencoder detector catch more signal-tampering attacks, and does it matter whether the physics enters as extra inputs, as a training penalty, or as a separate check fused with the autoencoder?

**Where this sits.** Physics-informed attack detection exists, in cars, platoons, power grids and water systems. So do physics-only baselines and thresholds set on attack-free data. What we did not find, after reading 22 papers in full, is a comparison of *where* the physics goes inside one detector. That comparison is our contribution, together with an attacker who keeps the physics consistent on recorded CAN data. Reasons and sources: [research/gap_analysis/gap_analysis.md](research/gap_analysis/gap_analysis.md) and [decisions.md](decisions.md) (2026-11-30).

## Working files (source of truth)

| File | Use it for |
|---|---|
| [project_proposal.md](project_proposal.md) | Understanding the project: motivation, related work, gap, research questions, scope, data, method, evaluation, risks, sources and read levels, claims we may and may not make. |
| [proposal/proposal_v3.md](proposal/proposal_v3.md) | The 2–3 page proposal for Stage 2 (short version of the file above). |
| [proposal/figures/methodology_flowchart.pdf](proposal/figures/methodology_flowchart.pdf) | The whole method on one page. Also `.svg`, `.html`, `-preview.png`, and the `.json` spec. |
| [literature_review.md](literature_review.md) | The Stage 2 literature review, built from full-text reading. |
| [implementation_guide.md](implementation_guide.md) | Doing the project: fourteen steps from setup to final results, with core and extensions. |
| [glossary.md](glossary.md) | Plain explanations of every technical term. |
| [decisions.md](decisions.md) | Log of every data finding and every changed choice, with reasons. |

If an idea is not in `project_proposal.md` or `implementation_guide.md`, it is out of scope until those files are changed on purpose and the change is logged in `decisions.md`.

## Research record

| Path | What it is |
|---|---|
| [research/gap_analysis/gap_analysis.md](research/gap_analysis/gap_analysis.md) | Full-text gap analysis (2026-11-30): which claims stand, are narrowed or fall, the gaps that remain, and how the project was narrowed. |
| [research/gap_analysis/extractions/](research/gap_analysis/extractions/) | Evidence notes from the full-text reading, with page locators and verbatim quotes (five reading groups). |
| [research/literature_tracker.md](research/literature_tracker.md) (+ `.csv`) | The current source register: core set, reserve list, removed sources, read levels, verification queue. |
| [research/methodology_feasibility.md](research/methodology_feasibility.md) | Stage-by-stage feasibility review of the method, with which recommendations were adopted. |
| [reports/CAN IDS systematic literature review.md](reports/CAN%20IDS%20systematic%20literature%20review.md) | The systematic screen of 136 abstracts (2026-11-23) that chose the papers to read. Its gap verdicts are superseded by the gap analysis. |
| `research_notes/` | Per-stream search logs and screening tables behind that screen. |
| [results/](results/) | Data checks so far: file inventory, signal check, signal plots. No detector results yet. |
| [src/](src/) | Code. `inventory.py` checks the data files; `scratch/` holds a rough feasibility test (not a result). |
| [references/](references/) | Papers we hold as files. `ISI_2026_Princy.pdf` is Philip et al. [13], IEEE ISI 2026. |
| [course/](course/) | Course catalogue and marking rubric. |
| `data/` | The dataset (not in Git; download from IEEE DataPort, see implementation guide). |

## Stage 1 presentation (historical record)

[presentation/](presentation/) holds the Stage 1 slides, speech, Q&A and term sheets as presented on 2026-11-22. They are **not** updated: their gap framing ("nobody combined learned detectors and physics") and their four-detector design are superseded. Each Markdown file there carries a note saying so. Use `project_proposal.md` for the current position.

## Status

- Stage 1 proposal: presented.
- Literature: systematic screen of 136 abstracts (2026-11-23), then full-text reading of 22 papers and a gap analysis (2026-11-30). Research question narrowed to the placement comparison; all working documents updated.
- Data: downloaded and checked (steps 2 and 3 done; see `decisions.md` 2026-11-16 and `results/`).
- **Next:** step 1 on the experiment machine (install `torch` and `pyarrow`, copy the data), then steps 4 and 5 (write `work/split.json`, fit the relations, apply the gate).
- Before Stage 4: read Gao et al. (Knowledge-Based Systems 2025) and Seyedin & Becker (ETFA 2026) in full (gap analysis §7).
- No detector has been built and no experiment has been run.
