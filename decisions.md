# Decisions and findings log

Every change to an "Our choice" setting, every dropped relation and every surprise in the data goes here, with the reason. Newest at the bottom.

## 2026-11-16: Data download and steps 2 to 3

**Data**
- Downloaded the signal version (`signal.zip`, 1,186,800,785 bytes) and `ReadMe.md` from IEEE DataPort. Zip integrity check passed. 134 entries (133 parquet files and the `signal/` folder) unzipped to `data/signal/`.
- Contents: `dump1` to `dump7` (normal) plus 126 attack files built from dump6 (34 targets for each of fabrication, masquerade and suspension; 17 fuzzing rates; 4 replay windows).
- Licence: the dataset page says files are open access to logged-in users, and the ReadMe asks users to cite the dataset and the X-CANIDS paper. No other licence terms were found in the ReadMe. Do not redistribute the data.

**Inventory (`results/inventory.csv`)**
- Every file has 690 columns: 688 signals + `label` + the `timestamp` index. The ReadMe says 688 signals + label, and that matches.
- Every file is on an exact 5 ms grid (min = median = max step = 5 ms). Signals hold the last received value. Step 4's resampling is not needed.
- Lengths: dump1 23.9 min, dump2 31.6, dump3 24.7, dump4 36.4, dump5 22.3, dump6 32.7, dump7 36.9. Driving total (dump1 to 6) about 171 min.
- **dump7 is the idling recording:** mean wheel speed never exceeds 2.1 km/h and the gear lever reads P or R. dump1 to dump6 spend 76% to 91% of the time above 5 km/h.
- All 126 attack files have exactly dump6's length (392,387 rows).
- Normal files have label 0 everywhere, as the ReadMe states.

**Signals (`results/signal_check.csv`, `results/signal_check.md`, `results/plots/`)**
- All needed signals exist with the expected `AID_SignalName` names and have no missing values in any normal recording.
- **`112_CUR_GR` is text (P/R/D), the lever position, not a gear number.** It is replaced for R5 by `113_CF_Tcu_TarGr` (target gear, values 1 to 7; `111_GEAR_TYPE` = 7 is consistent with a 7-speed gearbox). Note this is the *target* gear, which may lead the actual gear during shifts.
- Found `113_SLOPE_TCU`, a road-slope estimate from the gearbox unit. It is a candidate correction for R2 (gravity on slopes). Its unit is not given in the DBC.
- A second engine-speed column exists, `080_N` (message EMS_DCT11). We use `316_N`, as planned.
- `4F1_CF_Clu_Vanz` (dashboard speed) reads about 7% higher than the wheel speeds (max 100 vs 93.7 km/h in dump1). This is normal speedometer over-reading; R1's fitted scale `k` absorbs it.
- `220_YAW_RATE` reaches 40.95, the top of its DBC range, during a sharp low-speed turn at the end of dump1. Treat values at the range limit as saturated, not as real readings.
- `TEMP_ENG` (control signal) varies slowly between 81.75 and 96.75 with 21 distinct values.

**First-look relation strength (Pearson r, rows above 5 km/h, before any fitting or masking)**

| Relation | r range over dump1 to dump6 |
|---|---|
| R1 wheels vs CF_Clu_Vanz / VS / VS_TCU | 0.999 to 0.9999 |
| R2 d(speed)/dt vs LONG_ACCEL | 0.90 to 0.92 |
| R3 YAW_RATE vs (RR − RL) | 0.75 to 0.91 |
| R4 LAT_ACCEL vs speed × YAW_RATE | 0.77 to 0.87 |
| R5 N / speed within gear | gears 3 to 7: narrow (e.g. gear 6 median 21.9, IQR 21.8 to 22.1, same in every recording); gears 1 and 2: wide (pull-away and clutch slip) |

What this means for the gate in step 5 (not yet decided):
- R1 and R5 (gears 3 to 7) look strong.
- R2, R3 and R4 are clearly real relations, but raw r of 0.75 to 0.92 means R² of about 0.56 to 0.85, below the step-5 keep rule of R² ≥ 0.9. That rule was our own arbitrary choice. Step 5 must fit them properly (scale, offset, slope correction, masks for saturation and slip) and then decide. If the rule is changed, the change and reason go here **before** fitting.

**Test-data caution**
- These first-look numbers were computed on all recordings, including dump6, which is the test recording. To keep step 5 honest, keep or drop decisions and all fitted constants will use training and validation recordings only. dump6 numbers above are not used for any decision.

## 2026-11-16: Is the data usable? Feasibility trial

**Trial (not a result; code in `src/scratch/pilot_feasibility.py`).** Crude physics check: each wheel speed compared with the mean of the other three, averaged over 1 s, rows above 5 km/h. Threshold = 99.9th percentile of the deviation on dump1. Scored on dump2 with our own 10 s edits on `386_WHL_SPD_FL`, 30 random placements each. dump6 not used.

| Edit on one wheel | Detected |
|---|---|
| offset 0.5 / 1 / 2 / 5 km/h | 0/30, 1/30, 30/30, 30/30 |
| drift to 0.5 / 1 / 2 / 5 km/h | 1/30, 0/30, 28/30, 30/30 |
| freeze | 30/30 |

On normal dump2, 0.041% of moving rows were above the threshold. Conclusion: the injection approach works on this data, and results are not all-or-nothing, so there is room for detectors to differ. These numbers must not be quoted as findings.

**Dataset's own attacks, wheel-speed message (386h), compared with normal dump6:**
- Masquerade and fabrication: during 480 to 1440 s all four wheel speeds alternate between 0 and 511.97 km/h (payload all-zero / all-one bits). Only 2 distinct values. Trivially detectable; confirms the plan to use our own edits as the main test.
- Suspension: wheel speeds read 0 in the signal file while the message is missing.
- Replay (0 to 120 s): earlier values replayed into the window; 44% of window rows differ from normal.
- No row outside 480 to 1440 s is altered in any of these files.
- **Label pitfall:** in the signal files `label = 1` marks only 5 ms rows where an attack frame arrived (about 12% for 386h), but about 96 to 98% of window rows carry altered values. For the step 12 side check, use the 480 to 1440 s window as the attack interval, not the per-row label.

**Design fix from the threat model (step 6).** An attacker who masquerades message 386h controls all four wheel speeds at once, so editing one wheel only is the weakest attacker, and the wheel-vs-wheel check alone would miss a whole-message edit. Added a "whole message" attack (all four wheels edited together, other units' speed signals untouched) to step 6. Cross-message relations (wheels vs `VS`, `VS_TCU`, `CF_Clu_Vanz`, which come from other control units) are what catch it.

## 2026-11-22: Novelty claim revised after supervisor feedback

**Trigger.** At the proposal presentation the supervisor questioned our claim that physics-based intrusion detection had not been done. She was right. The slides split earlier work into "learned detectors" and "physics rule checkers" and implied nobody had combined the two.

**What we checked** (17 sources, about 12 targeted web searches; not a systematic review; read levels are in `project_proposal.md` section 13):
- Physics rule checkers on real cars exist: SAID [7], CADD [8].
- Physics combined with learning exists: CAID for in-car signals [14], EV powertrain [15], platoons [13][16].
- **Closest prior work: Philip et al. [13]** (`references/ISI_2026_Princy.pdf`, read in full). Same LSTM with and without a physics loss, trained on normal data only. Physics raised overall F1 from 93.86% to 95.74% and AUROC from 97.29% to 98.33%. Data: truck simulator plus brake hardware rig (platoon V2V states, not in-car CAN). Threshold: F1-optimal on validation data that contains attacks. No physics-only baseline, no physics-consistent attacker.
- Nothing physics-informed was found on X-CANIDS [1]. Zhao et al. [17] say "physical semantics" but mean signal meaning, not physics equations.

**Decision.** The research questions, data, four detectors and evaluation rules stay as they are. Only the framing changes:
- The contribution is now: test whether the physics gain reported in [13] carries over to a public real-car CAN dataset, with a physics-only baseline, thresholds fixed on normal driving only, and a physics-consistent attacker.
- Removed claims: "first physics-informed CAN detector", "physics-based detection has not been done", "first with/without-physics comparison". Listed under "May not claim" in `project_proposal.md` section 14.
- D4 is described as the same idea as [13] (physics penalty in training), applied to an autoencoder. Our choice to keep the autoencoder (same family as [1][4]) instead of switching to [13]'s forecasting LSTM; a forecasting variant is a possible extension only.
- Our attack shapes map to [13]'s names: offset = bias, drift = ramp, freeze = freeze, replay = replay, consistent group = scaling of all related signals. We do not use their sinusoidal, FDI or composite attacks (our choice, to keep the core small).

**Still to confirm before citing:** the venue of [13] (the PDF does not print it; "ISI 2026" is only the file name); year and venue of [14]; [16] is known only through [13]'s description.

**Documents.** New: `proposal/proposal_v2.md` (2 to 3 page revised proposal) and `proposal/figures/methodology_flowchart.*` (built with the `ihmorol/methodology-flowchart` skill from steps 2 to 14 of the implementation guide). The Stage 1 slides, speech and Q&A in `presentation/` were already presented and are left unchanged as a record; their "two groups" framing is superseded by this entry.

## 2026-11-23: Literature review draft; CADD row corrected

**Trigger.** Writing the Stage 2 literature-review section (`literature_review.md`) meant re-reading the key passages of [1], [3], [4], [6], [7] and [8] (open-access PDFs) alongside [13]. Page and table locators in that file are PDF pages of the consulted versions.

**Correction.** `project_proposal.md` section 5 said CADD [8] had "no learned-detector comparison". That was wrong. CADD's authors reimplemented an LSTM-based detector (PID-Piper) and a correlation detector (EVAD) on the same training data, in CarSim with varied road slope and friction. PID-Piper caught under 30.7% of attacks at a false-positive rate near CADD's (about 4%) and went above 90% false positives when tuned to CADD's detection rate ([8] PDF p. 12, Fig. 11). With extra slope training data it still had a 66.95% false-positive rate (PDF p. 19, Table 11). The authors read this as learning without physics failing when conditions change (PDF p. 12).

**What changed.** The [8] row in `project_proposal.md` section 5, the physics-only bullet in section 6, the [8] read level in section 13, and gap item 2 in `proposal/proposal_v2.md`. The gap itself stands: [8] has no physics-informed learner and tests its learned baseline only in simulation. Its result supports our expectation that physics matters most when test conditions differ from training.

**Other findings from the re-read (no design change yet):**
- [13] uses its physics residuals in the anomaly score at inference as well as in the training loss (PDF p. 4, §IV-D). Its reported gain cannot be credited to the training loss alone. D4 adds physics only to the training loss, so D4 is not an exact copy of [13]. Decide whether to say so or add a residual-scoring variant.
- [13] gives no false-positive rate in the text and no spread across training runs (Table III, one value per cell).
- The other numbers quoted for [1], [3], [7] and [8] in section 5 matched the papers.

## 2026-11-23: Systematic literature screen; source list reset to a 20-paper core

**Trigger.** Request to replace the 17-source corpus with a systematic search of recent, peer-reviewed, high-impact work, screening at least 50 to 60 abstracts, and to keep only the most relevant papers.

**What was done.** Five topic streams (signal-level learned IDS; physics and vehicle-dynamics detection; physics-informed ML detection; datasets, evaluation and surveys; stealthy and physics-consistent attacks). 136 distinct records screened on abstract (83 include, 11 uncertain, 42 exclude); 23 more found without a retrievable abstract. Screening was by AI agents, one per stream, abstract level only; OpenAlex was the main database; Scopus, IEEE Xplore and Google Scholar were not queried directly. PRISMA-informed, not PRISMA-compliant. Full report: `reports/CAN IDS systematic literature review.md`; notes: `research_notes/CAN IDS systematic literature review/`.

**Decision.**
- Core set: [1], [2], [3], [4], [7], [8], [11], [13], [14], [15], [16] kept; N1 to N10 added (register in `research/literature_tracker.md`).
- [5], [6], [17] moved to a reserve list. [9] ATHENA (preprint only) and [10] JESA (no physical relation in its abstract) dropped. [12] Miller and Valasek (white paper) replaced by Checkoway et al., USENIX Security 2011 (N10).
- Venues confirmed: [13] IEEE ISI 2026, pp. 144 to 149, doi:10.1109/ISI69914.2026.11685836 (closes the open item of 2026-11-22); [4] IEEE IoT-J 10(24), 2023; [6] JISA 98:104392, 2026.

**Effect on the gap claim.** Two of the four candidate gap points already exist elsewhere: a physics-only baseline in the same study (N2, N3, [8]) and a threshold fixed on normal data at a fixed false-alarm rate (timing-only CAN detectors; N8). The claim becomes a combination claim: no screened study puts explicit physical relations into a learned detector on a public real-car decoded CAN dataset, compares inputs vs loss against both a physics-only and a data-only detector at one false-alarm budget fixed on normal data, and tests a physics-consistent attacker. Before Stage 2 calls it a gap, read Gao et al. (KBS 2025) and Luo et al. (IJAT 2025), whose abstracts could not be retrieved.

**Not yet changed.** `literature_review.md` still covers only the 7 earlier full-text sources and needs a rewrite around the new core; `proposal/proposal_v2.md` section 3 should adopt the narrower gap wording.

## 2026-11-30: Full-text gap analysis; research narrowed to "where should physics go"

**Trigger.** Request to read the main papers in full, check every gap and claim, and narrow the project to what holds and is feasible. Full analysis: `research/gap_analysis/gap_analysis.md`; evidence notes with locators: `research/gap_analysis/extractions/`.

**What was read.** 22 papers in full text (or a stated close substitute) and 10 by abstract only, plus a bounded fresh search (11 queries, about 113 titles). One AI reader per group; no second reader.

**Claim verdicts.**
- Falls: G2 (physics-only baseline in the same study exists: CADD, PIWAD, van Wyk, Ben Othmane); G3 as a gap (normal-data thresholds at a fixed budget exist: [1] uses the 99.3rd percentile on dump5; CANival, Xiang, CITA, Urbina); C2 as general motivation (high false-alarm rates are specific to [3]'s threshold rule).
- Narrowed: G1 (to explicit hand-written equations on public real-car CAN; learned "physical" relations exist in [3] on HCRL data and in Seyedin & Becker on X-CANIDS); G4 (to whole relation groups on recorded CAN data; consistent attackers exist in ICS, simulation and CADD App. C.4); C6 ([13] is the closest in vehicles only; PIWAD, N4, N5 are controlled comparisons elsewhere); M1 ([1] found a fully connected autoencoder worse than BiLSTM).
- Untested: C7 second half (that physics helps mainly under shift). Removed from all documents.
- Stands: G5 (no inputs vs loss vs score comparison in one detector), G6 (R3 unused; minor), C1, C3 (for X-CANIDS), C4, C5, M2, M3.
- [3] uses the public HCRL Car-Hacking log, not X-CANIDS (full text). [13]'s physics enters loss and score; N5 likewise.

**Decisions (all made before any relation fitting, training or test scoring).**
1. Main question becomes: does explicit physics help an autoencoder CAN detector at one false-alarm budget fixed on normal driving, and where should it enter (inputs, training penalty, fused score)? RQ2 is now the placement comparison D3 vs D4 vs D5.
2. New detector D5: late fusion, score = max(D1 score / D1 threshold, D2 score / D2 threshold), with its own 99.9th-percentile threshold on dump5. Label-free.
3. D4: physics only in the loss; scored by reconstruction error only. λ grid {0.1, 0.3, 1, 3} on MAD-scaled residuals; pick the largest λ whose dump5 reconstruction error is within 10% of D2's; ramp the physics weight in over the first 20% of epochs (as [13] ramps its weights).
4. Backbone for D2 to D4: small 1D convolutional autoencoder (replaces fully connected), windows of 1 s subsampled to 20 ms.
5. Split: train dump1 to dump4, validation dump5, test dump6 (the split used by [1] and CANival). dump7 (idle) is an extra false-alarm check.
6. Gate: keep a relation if validation R² ≥ 0.8 after masks (speed ≥ 5 km/h, saturated yaw, gear changes) and its residual shows no unexplained drift. Replaces R² ≥ 0.9. Reason: first-look r of 0.75 to 0.92 for R2 to R4 suggests real relations that a 0.9 cut would drop; the gate's job is to drop relations that do not hold.
7. Attack sizes: 3×, 10×, 30× the target's short-term noise (1.4826 × MAD of the signal minus its own 1 s moving average, on training data). Replaces multiples of the signal's overall spread, which would make every attack trivial.
8. Attacks: offset, drift, freeze, replay on single targets; whole message (all four wheel speeds); full group (every signal in the kept relations edited consistently: speeds, `N`, `LONG_ACCEL`, `YAW_RATE` × f and `LAT_ACCEL` × f², f ∈ {1.02, 1.05, 1.10}); partial group (same, with `VS_TCU` left untouched).
9. Targets: `WHL_SPD_FL`, `CF_Clu_Vanz`, `LONG_ACCEL`, `YAW_RATE`, `N`, control `TEMP_ENG`. `SAS_Angle` only if R6 is added (extension).
10. "Real gain" rule: paired bootstrap 95% CI over attack instances excludes zero, and the mean gain exceeds the standard deviation across seeds. 5 seeds in the core.
11. Alarm event: rows above threshold merged across gaps under 1 s; an alarm overlapping an attack's rows (or ending within 2 s after it) is a hit, not a false alarm.
12. Extensions only: R6 (steering vs yaw), a CUSUM version of D1 (Urbina), rotating the test recording, recurrent backbones, sensitivity checks.
13. Documents: all working documents rewritten to this scope. `proposal/proposal_v2.md` renamed to `proposal_v3.md` and rewritten. Stage 1 presentation files marked as a historical record.

## 2026-11-30: One-page methodology figure rebuilt; outdated documents removed

**Figure.** `proposal/figures/methodology_flowchart.*` rebuilt from a new spec with the `methodology-flowchart` skill (its builder's checks pass: 20 shapes, 22 arrows, 4 groups). The page now opens with the question and the gap, shows the four phases with the five detectors and their decision points, and ends with what the study delivers (evidence on where physics helps a CAN detector and which attacks it cannot see). Build note: on Windows the builder must run with `PYTHONUTF8=1` and absolute paths (`python build_diagram.py <abs>/methodology_flowchart.json --out <abs folder>`), otherwise `×` is mis-read as a dash and the browser cannot write the PDF.

**Removed (still in Git history):**
- `presentation/` (Stage 1 slides, speeches, Q&A, term sheets): their gap framing and four-detector design are superseded.
- `research/methodology_feasibility.md`: every recommendation was decided on 2026-11-30 (entry above); the compute estimate moved to `implementation_guide.md` step 1.
- `reports/CAN IDS systematic literature review.md`: its core list, keep/drop and gap verdicts were superseded. The still-valid parts (method, flow counts, records without abstracts, the 136-record screening log) moved to `research/screening/literature_screening_record.md`; the per-stream notes moved from `research_notes/` to `research/screening/stream_notes/`.

References are unchanged: the current register is `research/literature_tracker.md`.

## 2026-11-30: Implementation plan, local references, analysis fixed before results

**Plan.** `implementation_plan.md` replaces `implementation_guide.md` (removed; in Git history). Every step of the guide is kept as a work package (WP0–WP11). New: an evidence-to-design table (§2), the pipeline with stages, code layout and data contracts (§4), leakage and freeze guards built into the code (§4.5), a test plan (§7), a schedule (§8) and an analysis plan (§6).

**New choices (all before any relation fitting, training or test scoring):**
1. Attack placement: one fixed seed (`20261130`); **the same slots are used for every attack set**, so all comparisons are paired across detectors, sizes and shapes.
2. Primary analysis: detection pooled over single-signal attacks (offset, drift, freeze; all sizes) on targets that keep a relation after the gate. Per-instance detection is averaged over the 5 seeds; the 95% CI comes from a bootstrap over attack slots (10,000 resamples). The "real gain" rule is unchanged (CI excludes zero and mean gain > seed SD); Holm's correction across the three RQ1 contrasts. Per-set results are descriptive only. Reason: about 40–49 instances per set gives a CI half-width of about ±0.13 (calculated, §6.3), too wide for single-set claims.
3. Test scoring re-scores only the windows an attack touches and splices them into the normal dump6 scores; a test checks equality with full re-scoring.
4. Leakage guard in code: dump6 loads only for `test`, and only when `work/thresholds.json` is committed; thresholds commit is tagged `thresholds-frozen`.
5. Training rule for D2–D4: Adam, early stopping on dump5 reconstruction error (patience 10). D3's first layer shrunk if needed so its weight count is within 5% of D2's.
6. Full-group consistency check (T2.6): fitted intercepts break exact consistency by (f − 1)·b. If any kept residual moves by more than 0.5 robust spreads on dump5, add an "oracle" group variant that propagates the wheel edit through the fitted relations.
7. Minimum viable Stage 3 if time runs short: D1, D2, D3, D5; offset and drift; 3 seeds.

**References.** Open-access copies of the core papers and five reserve papers downloaded with `references/download_references.py` to `references/pdf/` (25 of 30 held; N1 and N9 need a browser; N13, [15], [16] closed). PDFs are kept out of Git because the repository is public; `references/README.md` lists links, versions and checksums. `references/ISI_2026_Princy.pdf` ([13], IEEE) was taken out of Git for the same reason; the local copy is kept.

**Removed (still in Git history):** `implementation_guide.md` (superseded by the plan); `research/screening/stream_notes/` (their shortlists and rankings were superseded by the gap analysis; their exact search-log tables were copied into Appendix B of `research/screening/literature_screening_record.md`).

**Data location.** This workspace has no `data/` folder; the 2026-11-16 copy is on another drive. WP1 copies it here.

## 2026-12-03: Method explainer sheets generated

**Sheets (`docs/sheets/`).** Generated the four printable A4 explainer sheets using `method-sheets` and `methodology-flowchart`:
- `can-pinn-overview.{pdf,svg,html,png,json}`: 18-step end-to-end overview flowchart (24 shapes, 26 arrows, 4 groups; all layout checks pass).
- `can-pinn-equations.{pdf,html,png,json}`: 2-page equations, fixed/planned values, direct answers and glossary (page 1: 61% height, page 2: 71%).
- `can-pinn-terms.{pdf,html,png,json}`: 1-page reading-aloud guide (symbols, names, plain terms; 74% height).
- `can-pinn-answers.{pdf,html,png,json}`: 2-page examiner Q&A keyed to overview boxes 1 to 18 with evidence lines, a pilot detection plot (`src/scratch/pilot_feasibility.py`), and a prior-work placement table (page 1: 71%, page 2: 77%).

**Checks run during generation.**
- Verified `results/inventory.csv` totals (`133` files = `7` normal + `126` attack; `1 397 929` train rows / `116.49 min`, `171.46 min` driving total, exact `5.0 ms` grid, `0` NaNs in `results/signal_check.csv`).
- Recomputed exact planned window count (`69 858` 1 s windows at 0.1 s stride, `0.196 GB` float32 for `50 × 14`), core attack set count (`36 + 6 + 7 + 3 + 3 = 55`), and single-set CI half-width (`1.96 × √(0.2/45) = ±0.1307`).
- Re-ran `src/scratch/pilot_feasibility.py` (`dump1`/`dump2` only): reproduced `1.741 km/h` threshold, `0.0410%` normal `dump2` exceedance, and `0/30, 1/30, 30/30, 30/30` (offset) / `1/30, 0/30, 28/30, 30/30` (drift) / `30/30` (freeze).
- Note: `data/signal/` (133 parquet files) is present in this workspace (`results/inventory.csv` matches); no detector code (`src/canids/`), relation fitting, training, or `dump6` scoring has run yet.

## 2026-12-14: Full-text review; plan fixes; open decisions

**Trigger.** Request to pull every change from GitHub, re-read the papers in full, analyse the research, clear out problems, and build the methodology diagrams and sheets in the layout of our other research projects. Full report: `research/full_text_review_2026-12-14.md`.

**What was done.** Confirmed all eight PRs merged and local `main` = `origin/main`. Re-downloaded the open-access papers (23 PDFs + DBC; N14's arXiv file was re-rendered, new checksum, same theorem numbers). Read 15 papers in full and four more for the passages we cite. Computed the attack-size unit σ_s for every target on dump1–4 and looked up every DBC step. dump6 was not opened.

**Corrections to what we said about sources** (all made in the documents that carry them):
- [1] Fig. 6: the BiLSTM autoencoder had the lowest validation error; the fully connected and **1D convolutional** ones had the highest (Conv1D highest). We had cited [1] for "fully connected weakest" to justify Conv1D. The 2026-11-30 entry above (item 4) rested on that reading.
- [8] the LSTM baseline was also run on 13 real traces, where it came close to CADD (AUC 0.87–0.88 vs 0.90–0.92); the collapse is in CarSim. The 2026-11-23 entry above said "only in simulation". CADD's FPR < 0.5% needs a 50-sample alarm filter.
- [3] uses 10 decoded signals (17 input features) from about 6.5 minutes of one drive.
- N2 locator: Tables 3–5, not Table 2; its correlation is one r per whole log.
- N11 Table VI already compares no physics (0.754), physics inputs only (0.824), physics only (0.912) and a fusion (0.928). Gap A narrowed: the new part is the loss-only arm and a label-free score fusion at one normal-data budget.
- RQ4 expectation: a full-group attack evades D1 by construction; D2–D5 only if every channel they see is edited consistently (N11 Table XIII).

**Plan changes applied (all before any fitting, training or test scoring):**
1. σ_s = max(1.4826 × MAD of signal − centred 1 s moving mean, DBC step). Without the floor `TEMP_ENG` has σ_s = 0 and its attacks are empty.
2. Every edited value is rounded to the signal's DBC step, then clipped.
3. If R2 keeps a slope term, the group attack leaves the gravity part of `LONG_ACCEL` unscaled.
4. D1 is read at window end times (every 0.1 s).
5. dump7 false alarms reported for D2–D4 only (D1 is masked there); chance-hit rate reported next to every detection rate.
6. Holm's correction applied through Holm-adjusted bootstrap p-values.
7. WP0 item I1 answered from [1] Table II (10 ms and 20 ms periods); still to confirm on dump1.

**Open: to decide before WP2** (review §6, with recommendations): D2–D4 score (per-channel maximum as in [1], [4], N12); primary percentile (99.9 kept with intervals, or 99.5); RQ3 comparator (D1 vs D5); D2 context channels (`SAS_Angle`, `TPS`, `BRAKE_ACT`); a dump5 check of Conv1D against a small GRU.

**Documents.** New `docs/methodology/` (index, Mermaid flowcharts, one-page methodology, overview, detector architecture, four detailed phase pages, and the explainer sheets moved here from `docs/sheets/`). README status updated.

## 2026-12-15: The open choices decided; explainer video in the README

**Trigger.** Request to put the explainer video in the README, say what the next stage is, ask a questionnaire on the open choices and fix the gaps. The team answered eight questions. All answers come before any relation fitting, training or test scoring.

**The five choices left open by the full-text review (§6):**
1. **D2 to D4 score (P11): worst signal.** Each input channel's window error is divided by its limit (mean + 3 SD of its window error on training data) and the score is the largest ratio, as in [1] Eqs. 6–7, [4] and N12. Window MSE is kept as a secondary score. D3's residual channels are rebuilt but not scored, so physics reaches D3's score only through its inputs (our choice, same reason D4 is scored by reconstruction only).
2. **Primary budget (P4): the 99.9th percentile of dump5 is kept**, with the block-bootstrap interval of τ and of realised false alarms per hour reported. The 99.5th stays a sensitivity check.
3. **RQ3 comparator (P3): D1 vs D5.** "Best of D2–D5" is dropped because it would be chosen after seeing results. D1 next to D2–D4 is descriptive only.
4. **D2 inputs (P14): three context channels added**, `SAS_Angle` (SAS11), `TPS` and `BRAKE_ACT` (EMS12). They are never attacked, and the full-group attacker does not control their messages. Inputs become about 17 channels (the plan's compute estimate is updated: about 0.24 GB of training windows).
5. **Backbone (P12): Conv1D kept without the GRU check.** This is the team's choice against the review's recommendation, to save the time. The justification is CPU cost and independence from signal order, not [1]. The paper states as a limitation that [1] found Conv1D the weakest of six layer types. A recurrent backbone stays an extension (WP10).

**Three further choices:**
6. **Framing: a comparison study.** The contribution is presented as a controlled comparison of where physics goes, with the new parts listed within what we read: the loss-only placement (D4) next to inputs (D3) and a label-free score fusion (D5) at one normal-data budget on real-car data; relation R3; the consistent attacker on recorded CAN data. D5 is not presented as "our proposed detector", because then a D5 that does not beat D1 would make the paper look weak, whereas in a comparison every result is a finding.
7. **Gao et al. (KBS 2025) and N13 (Seyedin & Becker, ETFA 2026) are read before any code**, through the UIU library (moved from the verification queue to WP0 items I11–I12). If either already compares physics placements on CAN data, the project is repositioned as a replication before WP1.
8. **Schedule: run the full plan.** No early cut to the minimum version. The minimum in plan §8 stays as the fallback, and I9 (ask the instructor for the dates) stays open.

**Changed:** `implementation_plan.md` (§1 RQ table, §2 evidence table, compute estimate, WP0, T4.2, T5.1, T6.2, WP11, §6.2, §10), `project_proposal.md` (RQ3, D2 row, risks, FAQ), `proposal/proposal_v3.md` (risks, unread papers), `research/full_text_review_2026-12-14.md` (statuses, §6), `research/literature_tracker.md` (queue), `glossary.md` (a table of codes; worst-signal score, context signals, Holm, GRU), `README.md`, `docs/methodology/` text files. **Not yet redrawn:** the PDF and PNG figures and sheets in `docs/methodology/figures/` still show these choices as open (the answers sheet, the detector architecture and detail page 3).

**Video.** The 18-minute explainer `docs/explainer-video/where-should-physics-go.mp4` is re-encoded at 720p (28 MB, from a 251 MB render) so it fits in Git, and it is linked at the top of the README with a poster frame. The render output folder `docs/explainer-video/out/` is ignored in Git. The video's status scene (S15) is dated 15 December and still lists the five choices as open.

## 2026-12-17: Figures redrawn for the 15 December choices; leftover wording

The text of the figure and sheet specs, `flowcharts.md` and `methodology.md` still showed the choices as open. The specs were corrected and the changed PDFs, SVGs and PNGs rebuilt (this closes the "not yet redrawn" note above). Three sentences that claimed nobody had done something now say "within what we read" or name the question. No method choice changed. The video was not re-rendered: scene S15 still lists the five choices as open, and its narration still says "nobody" in places; both are left for a later render.

## 2026-12-17: Security framing approved (attacker-knowledge ladder); gaps re-checked

**Trigger.** CSE 4531 is a computer security course, so the gaps were re-checked with security as the main contribution: a literature review of the 30 papers in the set (20 read in full, 3 in part, 7 not held), a short 2024 to 2026 web screen, a knowledge graph and a Notion paper table. Full record: `research/gap_reassessment_2026-12-17.md`. The team approved its option 1 the same day, before any detector code.

**Gap verdicts.** Gap A (where physics goes) holds, narrower. Gap B (hand-written equations on public real-car CAN) is now the setting, not a claim. Gap C (consistent attacker on recorded CAN) holds, narrower. New Gap D: what each physics placement costs the attacker, measured so far only for physics-only detectors outside CAN (Urbina N8, SAVIOR).

**Decision.** Frame the study as a security comparison of where physics goes, against attackers who know more at each step:
- Threat model with knowledge levels L0 (no physics knowledge: offset, drift, freeze, replay), L1 (message layout: whole message), L2 (which signals are related: partial group), L3 (the relations R1 to R5: full group), L4 (the detector's score and frozen threshold: largest hidden size by bisection).
- RQ4 reworded (which level evades each placement); RQ5 added (how large an attack stays hidden under each placement at L4).
- New task T7.5 (L4 search, after the freeze, query access only, about 60,000 window scorings on the CPU); new outputs `hidden_size.csv` and the expected time between false alarms.
- Detectors D1 to D5, data, split, budget and the existing 55 attack sets are unchanged; each set gets a level label.

**Why.** It puts a threat model, an adaptive attacker, attacker cost and the detection vs false-alarm trade-off at the centre without new detectors. The other options were weaker (one attacker level only; no adaptive attacker) or too heavy for a laptop CPU (gradient evasion, kept as future work).

**Citation fixes.** N3 removed as "physics plus learning" and as a physics-only baseline (its Kalman filter uses single values per sensor, Ch. 1 PDF p.33). EVAD removed as a replay precedent (it splices samples from other trips). SAVIOR's stealthy attacks are on the drone only (tracker). Xiang asks for at least 100 calibration blocks, not "independent" ones (review 2026-12-14). Not changed, noted for the paper: N5's text and Table III disagree on the Riverside F1 (quote only the 123-bus figures); CAID's venue is not printed in its PDF; CANShield's +0.02 to 0.03 AUROC (Fig. 7) was not re-read.

**Changed:** `project_proposal.md` (§1, threat model, §6, RQs, expectations, attack table, §11, §14, §16), `implementation_plan.md` (§1, RQ table, WP3, WP7 T7.5, §6.1, §6.6), `research/gap_analysis/gap_analysis.md` (update note, N3 rows, Gap D, RQs), `literature_review.md` (hidden-attack paragraph, open point 4, N3), `research/literature_tracker.md` (SAVIOR row), `research/full_text_review_2026-12-14.md` (Xiang wording). **New:** `research/gap_reassessment_2026-12-17.md`, `research/knowledge_graph/`. **Not yet updated:** `proposal/proposal_v3.md`, `glossary.md`, the README status table and the figures in `docs/methodology/`. **Still to read before coding:** N13 and Gao et al. (UIU library), and Longari et al. (open access) before the threat model is written up.

## 2026-12-18: Longari read; option 1 carried into the short proposal and glossary

**Trigger.** Longari et al. (arXiv 2506.10620) and the licensed copy of [13] are now in `references/pdf/`. The reassessment said Longari must be read before the threat model is written.

**Longari.** Read in full (result tables spot-read). Gradient evasion (BIM, DeepFool) of six learned CAN detectors on ReCAN and Car Hacking, at white, grey and black-box knowledge. Average detection drop up to 30.88% in the white box, about 10% in the grey and black box (Table 11, PDF p.20); the autoencoder CANdito resisted best; evasion often made the forged signal normal again, so the attack lost its point (§7.5). No physics, single-field edits, detection rate only.
- **Gap C:** unchanged (no physics-consistent group edit).
- **Gap D:** narrower. Knowledge levels against learned CAN detectors exist (Longari), measured as a drop in detection rate. Still open in the papers we read: the size of attack that stays hidden, in physical units, under each physics placement at one false-alarm budget. The threat model cites Longari for detector-knowledge levels; our levels add physics knowledge.
- **[13]:** restored copy matches the checksum; quoted numbers re-checked (F1 95.74%, p.1). Not re-read end to end.

**Changed:** `proposal/proposal_v3.md` (gap 4, RQ4, RQ5, attack levels, evaluation, two references, N3 removed), `glossary.md` (codes L0 to L4, RQ5, Gap D; attacker level, threshold-aware attacker, largest hidden attack size, expected time between false alarms), `README.md` (status), `references/README.md` (R-Longari row, [13] restored), `research/literature_tracker.md` (Longari row, change log), `research/gap_reassessment_2026-12-17.md` (§2 counts, Gap C and D), `literature_review.md` (Longari sentence). Method figures in `docs/methodology/` are left for a GitHub issue.

## 2026-12-18: Implementation plan synced with the GitHub issues

**Trigger.** Implementation was split into vertical-slice issues #10 to #25 (epic #25). Writing them showed gaps or ambiguities in `implementation_plan.md` that a coding agent would otherwise fill by guessing. They were first written into the issues; this entry moves them into the plan so the plan and the issues agree. All of them come before any code, fitting or test scoring.

**Corrections and choices now in the plan:**
- **Guard exception (§4.5):** `purpose="placement"` may read dump6, but only the four wheel-speed columns. WP3 must place attacks at ≥ 5 km/h and I7 must count slots before the freeze; the old guard blocked dump6 until the freeze, so the plan contradicted itself. Wheel speed alone reveals nothing a detector is tuned on.
- **`index.csv` (§4.3):** gains the `level` column (L0 to L3) that WP3 already required.
- **CI (T1.5):** a GitHub Actions workflow runs `pytest`; data-dependent tests skip without `data/`.
- **Whole-message attack (WP3):** one Δ for all four wheels, size_mult × σ_s of `WHL_SPD_FL` (our choice).
- **Context channel (T4.2):** the brake channel is `329_BRAKE_ACT` (EMS12). The data also has `081_BRAKE_ACT`, which is not the one decided on 2026-12-15.
- **D2 layers (T5.1):** fixed layer sizes, batch 256, at most 200 epochs (our choice, from [4]'s 32-16-16-32 filters), so every seed and placement uses the same network.
- **D4 (T5.3):** the penalty mask comes from the input window; early stopping waits until the λ ramp is complete (our choice).
- **AUROC (T7.4):** a window is positive if any of its rows is attacked (our choice).
- **L4 search (T7.5):** explicit handling of an alarm already present before the edit (`baseline_alarm`, excluded), no alarm up to 30 × σ_s (`censored`), and an alarm at the smallest step (0); the output columns are fixed.

**Also recorded:** the laptop's package versions (installed 2026-12-18) in §3, for `requirements.txt`.

**Effect on the issues:** the slices no longer need their own `decisions.md` entries for these items; the "corrects the plan" notes in #12, #15 and #20 are now covered here.

