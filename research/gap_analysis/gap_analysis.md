# Gap analysis and claim check

Written 2026-11-30. Based on full-text reading of the core and novelty-risk papers. Evidence notes with page locators and verbatim quotes: [extractions/](extractions/) (R1 to R5). Earlier steps: the systematic screen (`research/screening/literature_screening_record.md`) and the source register (`research/literature_tracker.md`).

> **Update 2026-12-17.** The gaps were re-checked with security as the main contribution in [../gap_reassessment_2026-12-17.md](../gap_reassessment_2026-12-17.md), and the team approved its option 1 (attacker-knowledge ladder). Changes here: N3 is no longer counted as physics plus learning (its Kalman filter uses single values per sensor, Ch. 1 PDF p.33); Gap B is the setting, not a claim; Gap D (attacker cost of each placement) is added; RQ4 is reworded and RQ5 added. The rest of this file is the 2026-11-30 record.

## 1. Result in brief

The project survives, but its claim has to shrink. Two of the four gap points in the 22 November proposal already exist elsewhere:

- a physics-only detector compared with learned detectors in the same study (CADD in cars; PIWAD in water systems);
- thresholds fixed on attack-free data at a fixed false-alarm budget (X-CANIDS itself; CANival; Xiang et al.; CITA).

Three points survive in narrowed form, within the papers we read:

1. **Where physics goes (G5).** No paper compares physics as input features, as a training penalty and as a separately fused score inside one detector family. This is now the main contribution.
2. **Explicit vehicle equations in a learned detector on public real-car CAN data (G1, narrowed).** Learned "physical relationships" exist on real Hyundai logs (Rahman et al., HCRL data; Seyedin & Becker on X-CANIDS), but nobody puts hand-written vehicle equations into a learned detector on X-CANIDS.
3. **A physics-consistent attacker on recorded CAN data (G4, narrowed).** Consistent attackers exist in water and industrial plants (Erba et al.), in simulation (Mairaj ud din & Ahmed; Eslami et al.), and partly in CADD's appendix. None edits a whole relation group in recorded CAN data and tests it against physics-only, data-only and physics-informed detectors.

The research is therefore reshaped around one question: **where should physics enter an autoencoder CAN detector, and does it help at all, at one false-alarm budget fixed on normal driving?** Section 6 gives the narrowed design.

## 2. What was read

Full text means the whole paper (or the stated substitute) was read by an AI reader with locators recorded. Each note file lists exact versions and access limits.

| Group | Full text | Abstract (or partial) only |
|---|---|---|
| Learned CAN detectors (R1) | [1] X-CANIDS (arXiv v3 = accepted TVT version); [4] CANShield (arXiv v4); [3] Rahman et al. digital twin (arXiv) | N1 CANival (abstract + authors' public code); LGOVAD (abstract) |
| Physics detectors (R2) | [7] SAID; [8] CADD; N2 Ben Othmane (OSTI copy); [14] CAID (author PDF); EVAD (accepted manuscript) | none |
| Physics + learning (R3) | PIWAD (author-accepted); N4 Chahine & Noura; N5 Zideh & Solanki (arXiv v1); N3 van Wyk (same-title dissertation chapter, not the journal version; not physics, see the 2026-12-17 update); [13] Philip et al. (local PDF, read earlier) | [16] Vyas et al.; [15] Guo et al. (both paywalled) |
| Novelty risks (R4) | Eslami, Yu, Pirani (arXiv 2604.15996); SAVIOR (USENIX Sec 2020); Mairaj ud din & Ahmed (arXiv 2611.20293) | Gao et al. KBS 2025 (search summaries only, publisher blocked); Luo et al. IJAT 2025 (abstract + references); Seyedin & Becker ETFA 2026 (abstract); Zhao et al. 2024 (abstract) |
| Evaluation and attacks (R5) | N6 ROAD; N7 Erba et al. (arXiv); N8 Urbina et al. (NIST copy); Pasqualetti et al. (arXiv, Part I); Lazeski et al. (VehicleSec 2026); Xiang et al. (Electronics 2026) | CITA (abstract); N9 Rajapaksha survey (abstract; blocked) |

Totals: 22 papers in full text or close substitute, 10 by abstract only. A bounded fresh search (11 queries, about 113 titles, 2026-11-30) added three papers: Mairaj ud din & Ahmed, Seyedin & Becker, and Rahman et al. confirmed as using HCRL data.

**Limits.** One AI reader per group, no second reader. Gao et al. is the least certain item: its dataset and method come from search summaries only. Google Scholar, IEEE Xplore and Scopus were not searched. Statements of absence below mean "not found in what we read", not "never studied".

## 3. Claim register

Every claim made in the 22 November proposal, the literature review, the glossary and the Stage 1 slides, checked against the full texts. Verdicts: **stands**, **narrowed** (true only in a smaller form), **falls** (remove it), **untested** (no evidence either way; do not claim).

### 3.1 Background and motivation claims

| ID | Claim as written | Verdict | Evidence (locators in extraction files) | Wording from now on |
|---|---|---|---|---|
| C1 | Timing-preserving masquerade attacks are invisible to timing/ID detectors, so value-based detection is needed | **Stands, narrowed** | [1] §VII-B p.16; [4] abstract; [3] p.5; [8] §1; [14] §2.5. But value-based detectors miss suspension ([1] avg F1 0.408, p.9), and CANival combines both | "Value-based detection is needed for timing-preserving attacks; it is not sufficient for all attack types" |
| C2 | Signal-level learned detectors have high false-alarm rates (17.5–39.6% [3]) | **Falls as a general claim** | Only [3] reports this, under a 3σ rule with no budget and alarms counted inside attacked blocks (p.13). [1] reports precision > 0.998 (p.9); [4] works at 0.1–1% FPR caps (p.9) | Drop from motivation. Say instead: "false-alarm levels depend on how the threshold is set, so detectors must be compared at one budget" |
| C3 | Public datasets' built-in attacks are too easy, so we inject our own | **Stands for our dataset, narrowed** | [1] F1 ≥ 0.99 on all but four streams (Table V); CANival TPR 0.960 / TNR 0.997 (abstract); our data check: wheel-speed masquerade flips 0 ↔ 511.97 km/h (decisions 2026-11-16); ROAD abstract; Lazeski §3.2. Caveat: Lazeski §4 calls X-CANIDS possibly more realistic (untested) | "On X-CANIDS the built-in fabrication and masquerade attacks are detected at F1 ≥ 0.99 on most streams [1], and on the wheel-speed message they take out-of-range values (our check)" |
| C4 | Physics-only detectors are accurate but narrow and need named signals plus a model per relation | **Stands** | SAID assumes a DBC and vehicle geometry, misses gradual injections below its safety thresholds (§3.2, §7); CADD is longitudinal only and cannot see full-scale manipulation (§8.2) | Keep |
| C5 | Physics combined with learning for vehicle attack detection already exists | **Stands, but thin** | Explicit physics inside a learned detector for vehicles: [13] (platoon, sim), [16] (platoon PINN, sim, abstract), [15] (EV features, HIL, abstract). CADD fits physics-structured models with ridge regression. CAID proposes physics models but implements only an autoencoder (§3.3) | Keep; describe CAID accurately |
| C6 | [13] is the closest (or only) controlled with/without-physics comparison | **Narrowed** | Controlled comparisons also exist: PIWAD (water; 16 detectors, 10 seeds), N5 (power grid; CAE with vs without physics loss, F1 37.66 → 94.00), N4 (ICS; USAD raw vs physics features, PA-F1 0.6687 → 0.7343). (van Wyk, cars, CNN vs Kalman vs hybrid, was listed here; its Kalman filter is not physics, 2026-12-17) | "[13] is the closest in the vehicle domain; controlled comparisons also exist for water [PIWAD], power grids [N5] and industrial control [N4]" |
| C7 | Learning without physics fails under changing conditions; physics helps mainly under shift | **First half stands, second half untested** | CADD: PID-Piper < 30.7% TPR at ~4% FPR; 66.95% FPR even with slope data (§7.3.2, App. C.3), but every CADD comparison is under shift. [1]: a stationary-trained model drops to AUC 0.61 (p.11). PIWAD: under time-ordered drift, fixed thresholds collapse for every method, physics included | Keep only "learned detectors degrade when test conditions differ from training [1][8]". Do not claim physics helps mainly under shift |

### 3.2 Gap claims

| ID | Gap as written on 22 Nov | Verdict | What exists | What we did not find |
|---|---|---|---|---|
| G1 | No with/without-physics comparison on a public real-car decoded CAN dataset | **Stands, narrowed** | Learned "physical relationships" on a real Hyundai log: Rahman et al. (HCRL Car-Hacking, preprint, no equations); learned graph-smoothness loss on X-CANIDS: Seyedin & Becker (ETFA 2026, abstract); physics-structured fitted models on own car data: CADD | Hand-written vehicle equations inside a learned detector on X-CANIDS (or any public real-car decoded dataset), compared with the same detector without them |
| G2 | No physics-only detector in the same comparison | **Falls** | PIWAD: physics-only F1 0.912 vs fusion 0.928 on BATADAL (Table VI); CADD vs EVAD vs LSTM (§7.1); Ben Othmane: correlation vs k-means/HMM | n/a. D1 stays in the design, but as a required baseline, not a contribution |
| G3 | No threshold fixed on normal data only, at a fixed false-alarm budget | **Falls as a gap** | [1] 99.3rd percentile on validation dump5 (§III-D2 p.5); CANival 0.9999 quantile on dump5 (code); Xiang §2.1 normal calibration + 11.1 alarm events/h; CITA fixed 10⁻³ budget; Urbina §4; Mairaj ud din matched 1% | It stays as **method** ("all detectors compared at one budget"), not as a contribution. Contrast with [13], [PIWAD], [N4] and van Wyk, which all pick thresholds with attack labels |
| G4 | No test against an attacker who keeps the physics consistent | **Stands, narrowed** | Erba (ICS, autoencoder detector, recall 0.68 → 0.12 editing 4 of 82 sensors); CADD App. C.4 (all but one quantity manipulated); Mairaj ud din (simulated lane keeping, evades 5 data-only CAN IDSs at matched 1%, single channel); Eslami (bicycle-model covert attacks, theory, CarSim); SAVIOR (worst-case single-sensor attacker vs physics detector) | An attacker who edits a whole relation group in **recorded** CAN data, tested against physics-only, data-only and physics-informed detectors at one budget |
| G5 | (new) No comparison of where physics enters a detector | **Stands** | Placements exist separately: inputs ([15], N4, PIWAD's "AE + Phys. feat."), loss ([16], N5, [13]), score ([13], N5, PIWAD fusion). PIWAD puts physics in input, loss weighting, a score stream and fusion at once; its ablations remove the physics input (F1 0.908 vs 0.924 on BATADAL, no change elsewhere; Table X) and sweep the loss weight λ_p, which weights the physics input channels inside the reconstruction loss (Eq. 12; F1 0.916–0.926, within one seed SD; Table XI). **Corrected 2026-12-14:** its main table (Table VI) does compare one placement alone: plain AE 0.754, AE with physics inputs 0.824, physics only 0.912, fusion 0.928, with labelled thresholds. No arm puts physics in the loss alone, and its fusion also carries physics inputs. [13] and N5 mix loss and score, so their gain cannot be split | Loss-only physics next to inputs-only and a label-free score-only fusion, in one detector family on the same data and one normal-data budget |
| G6 | R3 (yaw rate vs rear-wheel speed difference) unused in attack detection | **Stands (minor)** | None of SAID, CADD, EVAD, Ben Othmane, CAID, [1], [4], CANival uses it; SAID uses yaw only in its slip angle (Eq. 18); EVAD treats the left/right wheel difference as noise | Report as a detail, not a headline |

### 3.3 Method claims

| ID | Claim | Verdict | Evidence | Consequence |
|---|---|---|---|---|
| M1 | A plain autoencoder with a reconstruction-error threshold is a standard design | **Narrowed** | Standard: [1] §III-D, [4]. But [1] tested six layer types: "The BiLSTM layer enabled the best performance" (§V-A1 p.7). **Corrected 2026-12-14:** in Fig. 6 p.8 the fully connected and the 1D convolutional autoencoders have the highest validation error, Conv1D the highest. [1], [4] and N12 also score per signal and take the maximum, not the mean | A weak baseline would inflate the physics gain. Use a small 1D convolutional autoencoder (cheap on a CPU, no signal-order dependence), check it on dump5 against a small GRU, and decide the per-signal maximum score ([full-text review](../full_text_review_2026-12-14.md) P11, P12) |
| M2 | A percentile threshold on attack-free data is standard; false alarms per hour is used | **Stands** | [1] 99.3rd pct; Erba 99.5th pct (§4.1); Xiang alarm events/h; Urbina time between false alarms | Keep; cite [1] and Urbina. Define an alarm event exactly (Xiang: the same FPR gave 108 alarm blocks/h but 11.1 merged events/h) |
| M3 | Offset, drift, freeze and replay are standard attack shapes | **Stands, narrowed** | Freeze ("plateau") and drift ("continuous") in SynCAN/[4] and [3]; replay in [1], EVAD, Erba; offset in CADD (0.05–0.30 g); scaling in EVAD | Keep; cite per shape |
| M4 | (Theory for RQ4) A consistent attack gives zero residual for detectors that check only those relations | **Stands as a concept** | Pasqualetti Lemma 4.1 / Thm 4.3 (linear systems); Urbina §4 | Our relations are approximate, so "zero" means "within normal residual spread". Report how large a consistent edit stays under each threshold |

## 4. The gaps that remain

Bounded to the papers read (section 2). Field-wide novelty is **unverified** until a library search covers IEEE Xplore and Scopus.

### Gap A: where physics should enter (G5). Main contribution.

- **Type:** unanswered question; design limitation in prior work.
- **Evidence:** each placement exists alone (inputs: [15], N4; loss: [16], N5; score: [13], N5, PIWAD). Studies that mix placements cannot separate them ([13] §IV-D p.4; N5 adds residuals to its score, Eq. 13; PIWAD uses input, loss weighting, score and fusion together). PIWAD's ablations remove the physics input (0–1.6 F1 points, within seed spread; Table X) and vary the loss weight (within one seed SD; Table XI), but never test one placement alone. PIWAD also argues that a training-time constraint does not penalise tampered inputs at test time, which predicts that loss-only physics may not help.
- **Why it matters:** anyone adding physics to a detector must choose a placement; the literature gives no comparison, and the one argument available predicts that the most popular choice (physics loss, as in PINNs) may add nothing.
- **What resolves it:** D3 (inputs), D4 (loss only, scored by reconstruction only) and D5 (fused score), all on the same backbone, data, seeds and false-alarm budget.
- **Verify by searching:** "physics-informed autoencoder ablation input loss", "physics residual feature vs physics loss anomaly detection", "hybrid model-based data-driven fusion placement".

### Gap B: explicit vehicle equations in a learned detector on public real-car CAN (G1, narrowed).

- **Type:** untested extension across settings.
- **Evidence:** vehicle physics-informed learners use simulated or HIL data ([13], [16], [15]). Real-car learners use learned relations only ([3] on HCRL; Seyedin & Becker on X-CANIDS; LGOVAD on CAN-FD). [1] and CANival use X-CANIDS without physics; the signals R1 to R5 need are in [1]'s 107-signal set (Fig. 9 p.13).
- **Why it matters:** physics gains reported on simulated platoons ([13]: F1 +1.88 points) may not carry over to noisy real signals with slopes, slip and gear changes.
- **What resolves it:** D2 vs D3/D4/D5 on X-CANIDS with fitted relations R1 to R5.
- **Verify by searching:** "X-CANIDS" citing works after 2026-11; "Seyedin Becker temporal graph CAN" full text; "physics-informed CAN intrusion detection 2026".

### Gap C: physics-consistent attacker on recorded CAN data (G4, narrowed).

- **Type:** untested extension; measurement limitation of current evaluations.
- **Evidence:** consistent or constraint-aware attackers exist for ICS (Erba), simulated vehicles (Mairaj ud din; Eslami), drones (SAVIOR), and partly CADD App. C.4. ROAD's correlated-signal attack edits four wheel speeds *inconsistently* (§4.1.2 p.21).
- **Why it matters:** physics checks are blind to a fully consistent edit by construction (Pasqualetti). Without that test, any physics gain overstates protection.
- **What resolves it:** a full-group attack (every signal in the kept relations edited consistently) and a partial-group attack (one cross-unit signal left untouched, as in Erba §5.5 and CADD App. C.4), on dump6, against all five detectors.

### Gap D: attacker cost of each physics placement (added 2026-12-17)

- **Type:** unanswered security question.
- **Evidence:** Urbina [N8 §4] and SAVIOR (§3.4, §6) measure the largest attack that stays hidden from an attacker who knows the model and threshold, for physics-only detectors in industrial control and drones. Pasqualetti gives the number of signals that must be edited [N14, Thm 4.3]; Eslami et al. give what each attack needs the attacker to know. In the papers we read, no study does this for learned or physics-informed learned detectors, or on CAN data.
- **What resolves it:** attacks labelled by attacker level L0 to L3, and a threshold-aware search (L4) for the largest hidden attack under each of D1 to D5 at the frozen budget (RQ4, RQ5).

### Points that are no longer gaps

- **Physics-only baseline** (G2): exists. Keep D1 because RQ3 needs it and PIWAD found physics-only nearly as good as fusion.
- **Normal-data threshold at a fixed budget** (G3): exists. Keep it as the evaluation rule.
- **R3** (G6): unused in what we read, but too small to headline.

## 5. What changes in the project

| Area | Before (22 Nov) | After (30 Nov) | Why |
|---|---|---|---|
| Main question | Does physics help, at the same false-alarm budget? | Does physics help, **and where should it enter** (inputs, loss, fused score)? | Gap A is the only clean contribution |
| Claimed novelty | Real-car test of [13] + physics-only baseline + normal-only threshold + consistent attacker | Placement comparison (A) on public real-car CAN with explicit equations (B), plus a consistent attacker on recorded data (C) | G2 and G3 fell |
| Detectors | D1–D4 | D1–D5; D5 = late fusion of D1 and D2 with a label-free rule | Score placement was missing; PIWAD fusion needs labels, ours must not |
| D4 | Loss + reconstruction score | Loss only; scored by reconstruction error only; λ ∈ {0.1, 0.3, 1, 3}; weight ramped in | Isolates the loss effect, unlike [13] and N5 |
| Backbone | Fully connected autoencoder | Small 1D convolutional autoencoder | CPU cost; [1]'s BiLSTM was best (corrected 2026-12-14: [1]'s Conv1D, not its fully connected version, had the highest error; adequacy checked on dump5) |
| Split | "One other recording" for validation | Train dump1–4, validation dump5, test dump6 (the split [1] and CANival use) | Comparability with [1] and CANival |
| Gate | Keep if R² ≥ 0.9 | Keep if validation R² ≥ 0.8 after masks, with no unexplained drift | 0.9 would likely drop R2–R4 (first-look r 0.75–0.92); rule set before fitting |
| Attack sizes | 0.5×, 2×, 5× of the signal's spread | 3×, 10×, 30× of the target's short-term noise | Signal-range units would make every attack trivial (pilot: 2 km/h already 30/30) |
| Group attack | Scale seven speed signals | Full group (all kept relations consistent; lateral accel scales with f²) and partial group | The old version broke R2, R4, R5 and was not consistent |
| Targets | 7 incl. `SAS_Angle` | 6: one wheel speed, `CF_Clu_Vanz`, `LONG_ACCEL`, `YAW_RATE`, `N`, control `TEMP_ENG` | `SAS_Angle` has no relation unless R6 is added (extension) |
| "Real gain" rule | Larger than seed spread | Paired bootstrap 95% CI over attack instances excludes 0 **and** mean gain > seed SD | Few seeds; paired design is stronger |
| Motivation | High FPR of learned detectors | Value-based detection needed; budgets must be equal for a fair comparison | C2 fell |
| RQ3 framing | Novel physics-only test | Replicates a pattern seen in water (PIWAD) and cars (CADD) on X-CANIDS | G2 fell |

## 6. The narrowed study

**Title.** Where should physics go? Explicit vehicle relations as inputs, training penalty or fused score in an autoencoder CAN intrusion detector on real-car data.

**Question.** On the public X-CANIDS dataset, at one false-alarm budget fixed on normal driving, does adding explicit physical relations to an autoencoder detector catch more signal-tampering attacks, and does it matter whether physics enters as extra inputs, as a training penalty, or as a separate check fused with the autoencoder?

- **RQ1 (with vs without).** Does D3, D4 or D5 detect more attacks than D2 at the same budget?
- **RQ2 (placement).** Which of D3 (inputs), D4 (loss) and D5 (fused score) gains most, and on which attacks?
- **RQ3 (physics only).** Does D1 alone match the best of D2 to D5?
- **RQ4 (limits).** Which attacks evade every physics-using detector? Tested with full-group and partial-group consistent attacks. (Reworded 2026-12-17: which attacker level, L0 to L3, evades each placement.)
- **RQ5 (added 2026-12-17).** Against an attacker who knows the detector's score and threshold, how large a manipulation stays hidden under each placement?

**Expectations from the literature** (stated so the paper can say whether they held; not predictions we defend): D1 strong on single-signal edits of related signals (PIWAD, CADD); D3 beats D2 (PIWAD: physics inputs 0.824 vs plain AE 0.754); D4 adds little because a training penalty does not act on tampered test inputs (PIWAD's argument); full-group attacks evade D1 by construction (Pasqualetti) and evade D2 to D5 only if every channel they see is edited consistently (PIWAD Table XIII); partial-group attacks do not evade D1 (Erba; CADD App. C.4). "No gain" remains an acceptable result.

**Contribution we may claim.** A controlled comparison, on a public real-car CAN dataset, of three placements of explicit vehicle physics in one autoencoder detector, against physics-only and data-only baselines at one false-alarm budget fixed on normal driving, with a consistent attacker built on recorded data.

**May not claim.** First physics-informed CAN detector; first physics-only baseline; first normal-data or fixed-budget threshold; that physics helps mainly under distribution shift; that learned detectors generally have high false-alarm rates; results for other cars; a PINN in the strict sense.

**Feasibility.** CPU only (Ryzen 5 5625U, 8 GB RAM, no CUDA). Estimated a few hours of training in total (D2 to D4 × 5 seeds, plus the λ grid); D1 and D5 need no training. Details: `implementation_plan.md` §3.

## 7. Verification still needed

| # | Item | Why | Blocks |
|---|---|---|---|
| 1 | Get Gao et al. (KBS 2025) through a library | Only search summaries were read; it is the last unread novelty risk on learned signal relations | Final wording of Gap B |
| 2 | Read Seyedin & Becker (ETFA 2026) full text | Only other 2026 learner on X-CANIDS; its loss is a learned smoothness prior, closest to D4 on our data | Gap A and B wording; baseline comparability |
| 3 | Read Rajapaksha survey (N9) in a browser | No section-level claims may be cited from it yet | Introduction |
| 4 | Check van Wyk's journal version against the dissertation chapter | Table values came from a scrambled PDF text layer | Any number quoted from N3 |
| 5 | Confirm CITA's calibration data and level | Abstract only | Citing it for G3 |
| 6 | One library search in IEEE Xplore and Scopus with the terms in section 4 | Field-wide novelty is unverified | Stage 4 paper |
