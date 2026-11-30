# Implementation Guide: From Data to Final Results

Companion to [project_proposal.md](project_proposal.md). Terms are explained in [glossary.md](glossary.md). The whole process on one page: [proposal/figures/methodology_flowchart.pdf](proposal/figures/methodology_flowchart.pdf) (edit its `.json` spec when a step changes). **Revised 2026-11-30** after the gap analysis; every change from the earlier version is logged in `decisions.md` (2026-11-30).

**Position of this work.** Physics-informed attack detection is not new [7][8][13][N3][N11]. A physics-only baseline [8][N3][N11] and a threshold fixed on attack-free data [1] are not new either. What we test is **where physics should enter a learned CAN detector**: as inputs (D3), as a training penalty (D4) or as a fused score (D5), against physics-only (D1) and data-only (D2) detectors, at one false-alarm budget, on public real-car data, including a consistent attacker. Never write "first" or "not done before" in any document.

Do the steps in order. Each says what to do, what you must have at the end, and when it is done. Do not start a step until the previous one is done.

**Three kinds of statement below. Keep them apart:**

- **Known:** checked against a source or our own data.
- **Check:** something not yet seen. The step says how to find out.
- **Our choice:** a setting we picked. You may change it only before looking at test results, and you must log the change in `decisions.md`.

---

## Ground rules (every step)

1. **Recording 6 (dump6) is test data.** The dataset's attack files were made from it [1]. dump6 and everything derived from it must never be used for training, fitting constants, scaling, choosing λ or setting thresholds.
2. **Nothing is tuned on test data.** Constants, scaling numbers, model settings, λ and thresholds come from dump1 to dump5 only.
3. **Fix random seeds** and save them with every result.
4. **Log every change** of an "Our choice" setting, every dropped relation and every data surprise in `decisions.md`.
5. **Never write a result into the paper that is not in a saved results file.**
6. **Do not share the dataset files.** The ReadMe asks users to cite the dataset and [1].

Layout (our choice):

```
data/        raw downloads, never edited, not in Git
work/        split, fitted constants, trained models, thresholds
results/     tables and figures for the paper
src/         code
decisions.md
```

---

## Step 1. Set up tools

**Do**
- Python 3.11+ with `pandas`, `pyarrow`, `numpy`, `scipy`, `scikit-learn`, `matplotlib`, `torch` (CPU build).
- **Known (2026-11-23):** on the project laptop (Ryzen 5 5625U, 8 GB RAM, no CUDA) `torch` and `pyarrow` are missing; install them. Copy the dataset to `data/signal/` on the machine that runs the experiments.

**Resources (estimate, not measured).** Training data is about 117 min (dump1–4), about 70,000 one-second windows at a 0.1 s step. With 14 signals and 20 ms subsampling a window holds 700 values, about 0.2 GB for all windows in float32, so 8 GB RAM is enough if only the needed columns are loaded. A small convolutional autoencoder trains in minutes per run on this CPU; the core (D2 to D4 × 5 seeds, plus the λ grid) is a few hours. D1 and D5 need no training. Store attack specifications, not edited copies of dump6.

**Done when** a script imports all of these and reads one parquet file.

## Step 2. Data and inventory — **done (2026-11-16)**

**Known:** 7 recordings, 688 signals + `label`, exact 5 ms grid, no gaps; dump7 is idling; all 126 attack files are built from dump6 (attack window 480–1440 s). Results: `results/inventory.csv`, `decisions.md` 2026-11-16.

## Step 3. Signals and their meaning — **done (2026-11-16)**

**Known:** all needed signals exist with no missing values. `112_CUR_GR` is the lever position (text), so R5 uses `113_CF_Tcu_TarGr` (target gear 1–7). `YAW_RATE` saturates at 40.95. `CF_Clu_Vanz` reads about 7% high. Results: `results/signal_check.md`, `results/plots/`.

| Signal | Message | Used in |
|---|---|---|
| `WHL_SPD_FL`, `_FR`, `_RL`, `_RR` | `WHL_SPD11` (386) | R1, R2, R3, R4, R5 |
| `CF_Clu_Vanz` | `CLU11` (4F1) | R1 |
| `VS`, `N` | `EMS11` (316) | R1, R5 |
| `VS_TCU` | `TCU12` | R1 |
| `CF_Tcu_TarGr`, `SLOPE_TCU` | `TCU13` | R5, R2 (optional slope correction) |
| `LONG_ACCEL`, `LAT_ACCEL`, `YAW_RATE` | `ESP12` (220) | R2, R3, R4 |
| `SAS_Angle` | `SAS11` | R6 (extension only) |
| `TEMP_ENG` | `329` | control signal, no relation |

## Step 4. Split the recordings

**Known:** the signal files are already on one 5 ms grid; no resampling is needed.

**Do**
- Write `work/split.json` (our choice, adopted 2026-11-30, the same split as [1] and CANival):
  - **train:** dump1, dump2, dump3, dump4 (about 117 min of driving)
  - **validation:** dump5 (22.3 min)
  - **test:** dump6 (normal version plus our edits; the dataset's own attack files for the side check)
  - **extra false-alarm check:** dump7 (idling)
- Never change the split after step 5 starts.

**Done when** `split.json` is committed.

## Step 5. Fit and test the relations (the gate)

Fit on **train**, judge on **validation**. Convert km/h to m/s (÷ 3.6) where a formula mixes them with m/s².

| ID | Relation to fit | Constants | Masks and trouble spots |
|---|---|---|---|
| R1 | `speed_other ≈ k · mean(four wheels) + b`, separately for `CF_Clu_Vanz`, `VS`, `VS_TCU` | `k`, `b` each | `VS`, `VS_TCU` have 1 km/h steps |
| R2 | `d(mean wheel speed)/dt ≈ k · LONG_ACCEL + b` | `k`, `b` | Smooth speed over 0.5 s before differentiating; try `SLOPE_TCU` as a gravity correction, or a slowly varying offset (as [13] does for road grade) |
| R3 | `YAW_RATE ≈ k · (WHL_SPD_RR − WHL_SPD_RL) + b` | `k`, `b` | Mask `YAW_RATE` at its range limit; fails under wheel slip |
| R4 | `LAT_ACCEL ≈ k · speed · YAW_RATE + b` | `k`, `b` | Road camber adds an offset |
| R5 | `N ≈ k_g · speed`, one `k_g` per gear | one per gear | Gears 3–7 only; mask 1 s around target-gear changes (target gear leads actual gear) |

**Do**
- Use only rows with speed ≥ 5 km/h (our choice).
- Save constants to `work/relations.json`.
- On dump5 report R², the residual's robust spread (1.4826 × median absolute deviation), and a residual-vs-time plot. Note where large residuals fall (braking, turns, gear changes, slopes).

**Keep or drop (our choice, 2026-11-30):** keep a relation if validation R² ≥ 0.8 after masks and the residual shows no long drift you cannot explain. A relation that holds only under a condition is kept and checked only where the condition holds.

**Done when** `results/relations_report.md` has one section per relation (fit, validation numbers, plot, decision).

**Gate**
- Three or more kept: continue as planned.
- Only R1 kept: continue with R1 alone and say so in the paper.
- None kept: stop and talk to the instructor.

**Note which targets lose physics:** if R2 is dropped, `LONG_ACCEL` has no relation; if R3 and R4 are dropped, `YAW_RATE` has none. Those targets then behave like the control signal for D1.

## Step 6. Build the attack injector

The injector takes a normal recording and returns an edited copy plus a per-row label. It changes values only; timing is untouched.

**Attack shapes**

| Name | Edit | Precedent |
|---|---|---|
| Offset | Add a constant Δ from attack start | Bias [13]; CADD offsets [8] |
| Drift | Add an offset growing linearly from 0 to Δ | Ramp [13]; continuous [3][4] |
| Freeze | Hold the target at its value at attack start | Freeze [13]; plateau [3][4] |
| Replay | Overwrite the target with its own values from an earlier part of dump6 | [1]; [N7] |
| Whole message | Same offset/drift/freeze on all four wheel speeds (`WHL_SPD11`); other units untouched | ROAD's correlated-signal attack [N6] |
| Full group | Multiply every speed signal, `N`, `LONG_ACCEL` and `YAW_RATE` by f, and `LAT_ACCEL` by f², so every kept relation still holds. Write the exact signal set after step 5 | [N7]; [N14] |
| Partial group | Full group with `VS_TCU` left untouched | [N7] §5.5; [8] App. C.4 |

The full-group attacker must masquerade `WHL_SPD11`, `CLU11`, `EMS11`, `TCU12` and `ESP12`, i.e. several control units. Say so: it is a strong attacker.

**Targets** (single-signal shapes): `WHL_SPD_FL`, `CF_Clu_Vanz`, `LONG_ACCEL`, `YAW_RATE`, `N`, and the control `TEMP_ENG`.

**Sizes** (our choice, 2026-11-30): Δ = 3, 10 and 30 × the target's short-term noise σ_s, where σ_s = 1.4826 × MAD of (signal − its own 1 s moving average) on training data. Record each Δ in physical units. Clip to the signal's legal range. Group attacks: f ∈ {1.02, 1.05, 1.10}. Freeze and replay have no size.

**Placement** (our choice): 10 s attacks, random starts from a fixed seed, only where speed ≥ 5 km/h, at least 30 s apart, covering at most a quarter of dump6.

**Do**
- Write the injector and three self-checks: rows outside the attack are unchanged; the label marks exactly the edited rows; the same seed gives the same output.
- Store attack **specifications** (shape, target, size, start times, seed) in `work/attacks/index.csv` and regenerate edited copies on the fly; saving ~70 full copies of dump6 is unnecessary.
- Generate a small attacked copy of dump5 for debugging only. Never use it to choose settings.

**Done when** the self-checks pass and the index file lists every attack set.

## Step 7. Detector D1: physics only

**Do**
- For each kept relation, compute the residual per row with the step 5 constants.
- Scale by its robust spread on training data.
- Score per row = the largest scaled absolute residual across relations, averaged over a trailing 1 s window. A relation contributes zero where its mask is off.
- Save which relation gave the largest value (used to explain detections).

**Done when** D1 produces a score for any recording and is small and stable on dump5.

## Step 8. Detector D2: data only

**Do**
- Inputs: the signals used by the kept relations plus `TEMP_ENG`. Scale with training means and spreads.
- Windows: trailing 1 s windows stepping 0.1 s; keep every 4th row inside a window (20 ms), since `WHL_SPD11` and `CLU11` update every 20 ms [1]. Trailing windows mean no alarm can start before an attack.
- Model (our choice, 2026-11-30): a small 1D convolutional autoencoder (two or three convolution layers down to a narrow middle, mirrored up). [1] found a fully connected autoencoder weakest (p.7); [4] uses convolutional autoencoders.
- Train on dump1–4; stop when dump5 reconstruction error stops improving.
- Score per window = mean squared reconstruction error; keep per-signal errors too.
- Train 5 seeds.

**Done when** five saved models exist and dump5 scores are stable.

## Step 9. Detectors D3, D4 and D5

Keep everything identical to D2 (signals, windows, layers, training rule, seeds) except the one change named.

**D3: physics as inputs.** Append the scaled residuals from step 7 as extra input channels; the model reconstructs signals and residual channels.

**D4: physics as a training penalty** (the idea of [13] and [N5], but with physics only in the loss)
- Loss = reconstruction error + λ × physics penalty. The penalty is the mean squared scaled residual of the kept relations computed on the **reconstructed** signals, converted back to physical units. R2 needs a time difference inside the window; skip rows where a relation's mask is off.
- **Score by reconstruction error only.** This isolates the effect of the loss; [13] and [N5] also add physics to the score, so their gain cannot be split.
- λ ∈ {0.1, 0.3, 1, 3} (our choice). Pick the largest λ whose dump5 reconstruction error is within 10% of D2's. Ramp the penalty weight from 0 to λ over the first 20% of epochs ([13] ramps its physics weights in over three epochs). Never look at attack results to choose λ.

**D5: physics as a fused score** (no training)
- Score = max(D1 score ÷ τ1, D2 score ÷ τ2), where τ1, τ2 are D1's and D2's thresholds from step 10.
- D5 gets its own threshold in step 10, the same way as the others, so all five share one false-alarm budget. Unlike PIWAD [N11], no attack labels are used to fuse.

**Check:** D2, D3 and D4 have nearly the same number of trainable weights. If D3 is larger because of the extra channels, shrink its first layer to match and note it.

**Done when** five seeds of D3 and D4 are saved, and a table shows dump5 reconstruction error and physics penalty for D2, D3 and D4.

## Step 10. Freeze the thresholds

**Do**
- For each detector and seed, compute scores on normal dump5.
- Threshold = the 99.9th percentile of those scores (our choice; [1] uses the 99.3rd percentile of attack-free validation scores, so this is standard practice, not a contribution).
- Report each threshold's uncertainty with a block bootstrap over 1-minute blocks of dump5.
- Alarm event: consecutive rows above threshold, merged across gaps under 1 s.
- Save to `work/thresholds.json` and commit **before** any test score is computed.

**Known:** [13], [N3], [N4] and [N11] pick thresholds with attack labels (F1-optimal). We deliberately do not.

**Done when** the file is committed.

## Step 11. Run the main evaluation

**Do**, for each detector, seed and attack set:
- Score dump6 with the edits; apply the frozen threshold.
- An attack is **detected** if an alarm event overlaps its rows or ends within 2 s after it; such alarms are not false alarms.
- Record detection and delay (attack start to first alarm).

On **normal dump6** and **idle dump7**: count alarm events per hour for each detector (the realised false-alarm rates, shown side by side).

Also compute AUROC per attack set from row labels and raw scores.

**Done when** `results/main_results.csv` has one row per (detector, seed, shape, target, size) with detected fraction, median delay and AUROC, and `results/false_alarms.csv` has one row per (detector, seed, recording).

## Step 12. Side check on the dataset's own attacks

**Do** run all five detectors with the same thresholds on the dataset's attack files of dump6. Use the 480–1440 s window as the attack interval, not the per-row label, which marks only about 12% of altered rows for message 386 (`decisions.md` 2026-11-16). Report per attack type in a separate table.

**Known:** [1] reports F1 ≥ 0.99 for fabrication and masquerade on most streams and weak suspension results; low suspension scores are expected for value-based detectors.

**Done when** `results/builtin_attacks.csv` exists and the paper calls it a side check.

## Step 13. Analyse and answer the research questions

Build from the results files, over seeds, with the spread:

1. **Main table:** detection rate by attack shape and size, five detectors side by side, with realised false alarms per hour underneath.
2. **By target:** physics should matter only where the target is in a kept relation; `TEMP_ENG` shows the no-physics case.
3. **Group attacks:** full and partial group on their own, plus the largest f that stays under each threshold.
4. **Which relation fired** (D1) for each target.
5. One time plot of a detected and one of a missed attack.

**Paired comparison rule (our choice, fixed now):** for D3, D4 and D5 vs D2 (and D1 vs the best of D2–D5), compute the per-instance difference in detection on the same attack instances, with a bootstrap 95% CI over instances, per seed. A gain is real only if the CI excludes zero **and** the mean gain exceeds the standard deviation across seeds.

Then answer, one paragraph each, only what the tables support:

- **RQ1:** D3, D4, D5 vs D2. Compare in words with [13] (F1 +1.88 points on simulated platoons); never put their numbers and ours in one table.
- **RQ2:** D3 vs D4 vs D5. Say whether the expectation from [N11] (loss-only adds little) held.
- **RQ3:** D1 vs the best of D2–D5.
- **RQ4:** attacks nobody detected, attacks only non-physics detectors caught, and how large a consistent edit stays undetected.

**Sensitivity checks** (last, one at a time, labelled as checks): threshold percentile; window length; dropping one relation at a time from D1.

**Done when** every sentence in the results section points to a row or figure in `results/`.

## Step 14. Write up and package

**Paper sections** (Stage 4): abstract, introduction, related work, method, results, discussion, references.

- Related work: `literature_review.md`, organised as learned signal detectors [1][4][N1][3][N13]; physics detectors [7][8][N2]; physics plus learning and where it is placed [13][16][15][N3][N4][N5][N11]; consistent attackers [N7][N12][N14].
- Method: steps 4–10. Results: steps 11–13.
- Discussion must state: attacks are edits to recordings; one car; community DBC; relations fitted on the same car; thresholds depend on one validation recording; which relations were dropped; the full-group attacker needs several control units.
- Before writing: read Gao et al. (KBS 2025) and [N13] in full (gap analysis §7).

**Package:** code, `split.json`, `relations.json`, `thresholds.json`, seeds, `decisions.md`, results files, and data download instructions (not the data).

**Done when** someone else could download the data, run the code and get the same tables.

---

## Core and extensions

**Core (Stage 3 preliminary results)**
- Steps 1–11 and 13.
- All five detectors (D5 needs no training), 5 seeds.
- Attacks: offset, drift, freeze, whole message, full group, partial group; all six targets; all sizes.

**Extensions (only after the core results are saved)**
- Replay attacks and step 12 (dataset's own attacks).
- R6 (steering vs turning rate, single-track model as in SAID [7]) and `SAS_Angle` as a target.
- A CUSUM version of D1 (Urbina [N8] found stateful tests limit stealthy attacks better at the same false-alarm level).
- Rotating the test recording (repeat with each driving recording as test) for more test hours.
- A recurrent (GRU or BiLSTM) backbone, as in [1].
- Sensitivity checks.

## What can go wrong, and what to do

| If you see this | Likely cause | Do this |
|---|---|---|
| Residuals huge at low speed or standstill | Relations meaningless there | Mask below 5 km/h everywhere, including D4's penalty |
| R2 residual drifts slowly | Road slope, sensor offset | Try `SLOPE_TCU` or a slow moving offset; if still bad, drop R2 |
| R5 noisy | Gear changes, clutch slip | Gears 3–7 only, mask around changes; if still bad, drop R5 |
| D2–D5 detect everything, even the smallest attacks | Leakage, or sizes too large | Recheck ground rule 1 and the scaling numbers before anything else |
| D2–D5 detect nothing | Model reconstructs anything, or one noisy signal dominates | Narrow the middle layer; check per-signal errors |
| False alarms per hour very high on dump6 | dump6 differs from dump5 | Report it; never move the threshold |
| D4 equals D2 | λ too small, or the model already satisfies the relations | Report dump5 physics penalty for both; this is a finding |
| Results change a lot between seeds | Too little data or unstable training | Report the spread; never pick the best seed |
| A paper turns up that already compared placements on CAN | The gap was bounded to what we read | Cite it, log it, reposition as a replication |

## What you will hold at the end

- `results/inventory.csv`, `signal_check.md`, `relations_report.md`: the data and physics are sound.
- `results/main_results.csv`, `false_alarms.csv`, `builtin_attacks.csv`: the numbers.
- Tables and figures traceable to those files.
- `decisions.md`: every choice and change, which is what you defend in the viva.
