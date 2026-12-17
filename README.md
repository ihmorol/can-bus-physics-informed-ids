# Where Should Physics Go? Physics-Informed Intrusion Detection on Real-Car CAN Data

CSE 4531 Computer Security research project, UIU, Fall 2026.

## Watch first: the whole project in 18 minutes

[![Explainer video: Where should physics go? (17 min 45 s). Click to play.](docs/explainer-video/poster.jpg)](docs/explainer-video/where-should-physics-go.mp4)

**[▶ Play the explainer video](docs/explainer-video/where-should-physics-go.mp4)** (17:45, 720p, 28 MB MP4). In plain words it covers the problem, the papers we read, the method, the tests and where the project stands. The status in the video is as of 15 December 2026: its status scene (S15) still lists the five choices as open, although they were decided that day ([decisions.md](decisions.md)). Narration text: [script.md](docs/explainer-video/script.md).

**The one question we are answering (revised 2026-11-30):**

> On a public real-car CAN dataset, at one false-alarm budget fixed on normal driving, does adding explicit physical relations to an autoencoder detector catch more signal-tampering attacks, and does it matter whether the physics enters as extra inputs, as a training penalty, or as a separate check fused with the autoencoder?

**Where this sits.** Physics-informed attack detection already exists, in cars, platoons, power grids and water systems. So do physics-only baselines and thresholds set on attack-free data. What we did not find, after reading 22 papers in full, is a comparison of *where* the physics goes inside one detector. That comparison is our contribution, together with an attacker who keeps the physics consistent on recorded CAN data. Reasons and sources: [research/gap_analysis/gap_analysis.md](research/gap_analysis/gap_analysis.md) and [decisions.md](decisions.md).

**The whole method on one page:** [docs/methodology/figures/can-pinn-methodology.pdf](docs/methodology/figures/can-pinn-methodology.pdf). All diagrams and sheets: [docs/methodology/methodology.md](docs/methodology/methodology.md).

## Status (2026-12-18)

| Area | State |
|---|---|
| Stage 1 proposal | Presented 2026-11-22 |
| Stage 2 literature review and locked method | Done: screen of 136 abstracts, 22 papers read in full, gap analysis, research narrowed, method figure |
| Full-text review | Done 2026-12-14: 15 papers re-read in full, 8 statements about sources corrected, 15 plan problems found (10 fixed; the other 5 decided 2026-12-15) ([research/full_text_review_2026-12-14.md](research/full_text_review_2026-12-14.md)) |
| References | 26 of 31 papers held as local PDFs; Longari et al. added and [13] restored 2026-12-18 ([references/README.md](references/README.md)) |
| Gap reassessment and security framing | Done 2026-12-17: 23 held papers reviewed (20 in full), gaps re-checked, framing approved: an attacker-knowledge ladder (L0 to L4) with RQ5 on the largest hidden attack ([research/gap_reassessment_2026-12-17.md](research/gap_reassessment_2026-12-17.md), [knowledge graph](research/knowledge_graph/)) |
| Implementation plan | Done: [implementation_plan.md](implementation_plan.md), revised 2026-12-14 |
| Methodology diagrams and sheets | Done: one-page method, 18-step overview, detector architecture, four detailed phase pages, equations, words, questions and answers ([docs/methodology/](docs/methodology/methodology.md)) |
| Data | Downloaded and checked; in this workspace under `data/signal/` since 2026-12-03 |
| Code | Only the data inventory (`src/inventory.py`). No detector built, no experiment run |
| Open choices | Decided 2026-12-15: the five from the review plus three more (framing, when to read the two unread papers, schedule). See [decisions.md](decisions.md) |
| **Next** | **Stage 3: implementation with preliminary results** (9 marks; tasks below). First: read the two papers that could overlap with us (task 0.6) |

## Next tasks, in order

Each task points to its work package (WP) in [implementation_plan.md](implementation_plan.md), where the details, outputs and acceptance tests are. Weeks are counted from the start of task 1. Ask the instructor for the Stage 3 and Stage 4 dates (task 0.4) and replace the week numbers with dates.

### Week 1: information, setup and the gate

**0. Collect the information the code needs (WP0, 1 day)**
- 0.1 Measure the update interval of each message we use (`WHL_SPD11`, `CLU11`, `EMS11`, `TCU12`, `TCU13`, `ESP12`, `329`) from value changes in dump1. This fixes the 20 ms subsampling.
- 0.2 Find the unit and sign of `SLOPE_TCU`, how `VS_TCU` and `VS_TCU_DECIMAL` combine, the sign conventions of `YAW_RATE` and `LAT_ACCEL`, and each target's legal range. Use the DBC file `references/pdf/02_opendbc_hyundai_2015_ccan.dbc` and plots of dump1.
- 0.3 Count time in gears 3–7 in dump1–4, and the usable 40 s attack slots in dump6 (speed ≥ 5 km/h only, no scores).
- 0.4 Ask the instructor for the Stage 3 and Stage 4 dates, and whether a code demo is expected.
- 0.5 Open CANival (N1) and the Rajapaksha survey (N9) in a browser and save them to `references/pdf/`.
- 0.6 Get Gao et al. (KBS 2025) and Seyedin & Becker (N13, ETFA 2026) through the UIU library and read them. If either already compares where physics goes in a CAN detector, log it in `decisions.md` and reposition the project as a replication (plan WP0 I11–I12, §9) before writing code.
- Output: `results/data_facts.md`.

**1. Set up (WP1, half a day)**
- 1.1 Write `requirements.txt` with pinned versions. Install `torch` (CPU build) and `pyarrow`.
- 1.2 Copy the dataset to `data/signal/`. Re-run `python src/inventory.py` and confirm that `results/inventory.csv` is unchanged.
- 1.3 Time one training epoch of a dummy convolutional autoencoder on 70,000 windows.
- 1.4 Create `config/experiment.yaml`, the package `src/canids/` and `tests/`. Build the leakage and freeze guards first, with their tests (plan §4.5, §7).
- Done when `pytest` passes.

**2. Split and fit the physics: the gate (WP2, 2–3 days)**
- 2.1 Commit `work/split.json`: train dump1–4, validation dump5, test dump6, idle dump7.
- 2.2 Fit R1–R5 on train rows with speed ≥ 5 km/h. Save `work/relations.json`.
- 2.3 On dump5, report R², the robust spread and a residual plot for each relation.
- 2.4 Apply the gate: keep a relation if validation R² ≥ 0.8 and there is no unexplained drift. With none kept, stop and see the instructor.
- 2.5 Check that the full-group attack keeps every kept relation consistent (T2.6).
- Output: `results/relations_report.md`; the decision logged in `decisions.md`.

### Week 2: attacks and the physics-only detector

**3. Attack injector (WP3, 2 days)**
- 3.1 Write `src/canids/attacks.py`: offset, drift, freeze, whole message, full group, partial group.
- 3.2 Draw the attack slots once (seed `20261130`) and use the same slots for all 55 attack sets. Save the specs to `work/attacks/index.csv`.
- 3.3 Pass the injector tests: untouched rows stay identical, labels are exact, the shapes are right, and the same seed gives the same output.

**4. D1 and the windows (WP4, 1–2 days)**
- 4.1 D1 score: robust-scaled residuals, the maximum over relations, a 1 s trailing mean. Record which relation fired.
- 4.2 Build trailing 1 s windows (0.1 s step, 20 ms subsampling) of about 17 signals: the physics signals, `TEMP_ENG`, and the context signals `SAS_Angle`, `TPS` and `BRAKE_ACT`, which no attack edits. Scale with training data only.

### Week 3: train the learned detectors

**5. D2, D3, D4 (WP5, 3–4 days, mostly CPU time)**
- 5.1 D2: the 1D convolutional autoencoder, scored by its worst signal (each signal's error divided by its normal error level, then the largest). D3: D2 plus residual input channels, with the same weight count (within 5%). D4: D2 plus a physics penalty on the reconstructed signals, scored by reconstruction only.
- 5.2 Train 5 seeds each. For D4, also run the λ grid {0.1, 0.3, 1, 3} and choose λ on dump5 only.
- 5.3 Table of dump5 reconstruction error and physics penalty for D2–D4.

### Week 4: freeze, then test

**6. D5 and the frozen thresholds (WP6, 1 day)**
- 6.1 D5 = max(D1/τ1, D2/τ2). It needs no training.
- 6.2 For every detector and seed, set the threshold at the 99.9th percentile of dump5 scores, with a block-bootstrap interval.
- 6.3 Commit `work/thresholds.json` and tag the commit `thresholds-frozen`. **No test scores exist before this tag.**

**7. Score the test data (WP7, 2 days)**
- 7.1 Score normal dump6, idle dump7, and every attack set (re-scoring only the windows an attack touches).
- 7.2 Compute detection, delay, AUROC, and false-alarm events per hour.
- Output: `results/instances.parquet`, `main_results.csv`, `false_alarms.csv`.

### Week 5: analyse, which is the Stage 3 deliverable

**8. Analysis (WP9, 3 days)**
- 8.1 Primary contrasts D3, D4, D5 vs D2, pooled over single-signal attacks on related targets; RQ3 is D1 vs D5. Bootstrap CI over attack slots, seed SD, Holm's correction (plan §6.2).
- 8.2 Tables and figures 1–6 (plan §6.4): by shape and size, by target, group attacks, which relation fired, a forest plot, example time plots.
- 8.3 Answer RQ1–RQ4 in `results/analysis.md`; every sentence points to a table row.
- 8.4 Stage 3 update: method plus preliminary results. If time runs short, the minimum is D1, D2, D3 and D5, offset and drift attacks, and 3 seeds (plan §8).

### Week 6 and after: Stage 4

**9. Extensions, only after task 8 is saved (WP8, WP10)**
- The side check on the dataset's own attacks; replay; R6 (steering vs yaw); CUSUM D1; rotating the test recording; a recurrent backbone; sensitivity checks.

**10. Close the verification queue (plan §10)**
- Check van Wyk's journal version against the dissertation (N3), and confirm CITA's calibration.
- Run one IEEE Xplore and Scopus search with the gap terms. Update the gap wording if anything turns up.

**11. Paper, viva and package (WP11)**
- Write the full paper (abstract, introduction, related work, method, results, discussion, references) and the viva slides.
- Release the code, the configuration, `split.json`, `relations.json`, `thresholds.json`, the seeds, the results and the data download instructions.

## Files

| File | Use it for |
|---|---|
| [implementation_plan.md](implementation_plan.md) | **Doing the project:** the evidence behind each design choice, the pipeline and code layout, the work packages, the analysis plan fixed before any results, tests, schedule and risks. |
| [project_proposal.md](project_proposal.md) | **Understanding the project:** motivation, related work, gap, research questions, scope, data, method, evaluation, sources, and what we may and may not claim. |
| [proposal/proposal_v3.md](proposal/proposal_v3.md) | The 2–3 page proposal for Stage 2 (a short version of the file above). |
| [docs/methodology/](docs/methodology/methodology.md) | **All method diagrams and sheets**, A4, each with its `.json` spec: [one-page method](docs/methodology/figures/can-pinn-methodology.pdf), [18-step overview](docs/methodology/figures/can-pinn-overview.pdf), [detector architecture](docs/methodology/figures/can-pinn-architecture.pdf), four [detailed phase pages](docs/methodology/figures/detailed/), [equations and values](docs/methodology/figures/can-pinn-equations.pdf) (2 pages), [words and symbols](docs/methodology/figures/can-pinn-terms.pdf) (1 page), [questions and answers](docs/methodology/figures/can-pinn-answers.pdf) (4 pages), and [Mermaid flowcharts](docs/methodology/flowcharts.md). Index and box-by-box tables: [methodology.md](docs/methodology/methodology.md). |
| [proposal/figures/methodology_flowchart.pdf](proposal/figures/methodology_flowchart.pdf) | The one-page method as submitted with the Stage 2 proposal (kept as a record; the current version is in `docs/methodology/`). |
| [research/full_text_review_2026-12-14.md](research/full_text_review_2026-12-14.md) | **Full-text review**: what 15 papers really say, corrected statements, problems in the plan with fixes, and the choices it left open (decided 2026-12-15). |
| [literature_review.md](literature_review.md) | The Stage 2 literature review, built from full-text reading. |
| [glossary.md](glossary.md) | Plain explanations of every technical term. Section 0 decodes the short labels (D3, R2, P11, N13, WP5 and so on). |
| [decisions.md](decisions.md) | Log of every data finding and every changed choice, with reasons. |
| [references/README.md](references/README.md) | The papers as local PDFs: download script, versions, links, checksums, and which ones need the library. |
| [research/gap_analysis/gap_analysis.md](research/gap_analysis/gap_analysis.md) | Full-text gap analysis: which claims stand, are narrowed or fall, and the gaps that remain. Evidence notes with page locators are in [extractions/](research/gap_analysis/extractions/). |
| [research/literature_tracker.md](research/literature_tracker.md) (+ `.csv`) | The source register: core set, reserve list, removed sources, read levels, verification queue. |
| [research/screening/literature_screening_record.md](research/screening/literature_screening_record.md) | How the papers were found: method, flow counts, the 136-record screening log, and the exact search queries (Appendix B). |
| [results/](results/) | Data checks so far: file inventory, signal check, signal plots. No detector results yet. |
| [src/](src/) | Code. `inventory.py` checks the data files; `scratch/` holds a rough feasibility test (not a result). |
| [course/](course/) | Course catalogue and marking rubric. |
| `data/` | The dataset (not in Git; download the signal version from IEEE DataPort and unzip it to `data/signal/`). |

If an idea is not in `project_proposal.md` or `implementation_plan.md`, it is out of scope until those files are changed on purpose and the change is logged in `decisions.md`.
