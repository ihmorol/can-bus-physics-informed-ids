# Implementation Plan: Where Should Physics Go?

**Stage 3 working plan, written 2026-11-30.** It turns the narrowed research ([research/gap_analysis/gap_analysis.md](research/gap_analysis/gap_analysis.md) §6) and the one-page method ([proposal/figures/methodology_flowchart.pdf](proposal/figures/methodology_flowchart.pdf)) into work packages, code, data contracts, tests and an analysis plan that is fixed before any result exists. It replaces the earlier `implementation_guide.md`. Every step of that guide is kept here, in the work packages of §5.

Terms: [glossary.md](glossary.md). Why each choice was made: [decisions.md](decisions.md). Papers: [references/README.md](references/README.md) (local PDFs) and [research/literature_tracker.md](research/literature_tracker.md) (register).

**Three kinds of statement. Keep them apart in code comments, logs and the paper:**

- **Known:** checked against a source (with a locator) or against our own data.
- **Check:** not yet seen. The task says how to find out.
- **Our choice:** a setting we picked. You may change it only before test results exist, and you must log the change in `decisions.md`.

---

## 1. The study in one paragraph

On the public X-CANIDS recordings of one real car [1], we compare five detectors at one false-alarm budget fixed on normal driving. D1 uses physics only. D2 is a 1D convolutional autoencoder with no physics. D3 adds physics as inputs, D4 as a training penalty (scored by reconstruction only), and D5 as a fused score. They are tested on value-tampering attacks injected into the held-out recording dump6, including attackers who keep the physics consistent. The contribution is the **placement comparison seen from the attacker** (Gaps A, C and D, framing approved 2026-12-17): attacks are labelled by what the attacker must know (L0 to L4, threat model in `project_proposal.md` §2), and for each placement we measure which level evades it and how large an attack stays hidden at the frozen budget. Real-car data with explicit equations (Gap B) is the setting, not a claim. A physics-only baseline and a normal-data threshold are **not** contributions ([8], N11; [1], N8). "No gain" is a valid result.

| RQ | Contrast | Answers |
|---|---|---|
| RQ1 | D3, D4, D5 each vs D2 | Does physics help at all, at the same budget? |
| RQ2 | D3 vs D4 vs D5 | Where should physics enter? |
| RQ3 | D1 vs D5 (named before any result, 2026-12-15) | Is physics alone enough, or does adding the autoencoder on top catch more? |
| RQ4 | All five, by attacker level L0 to L3 | Which attacker level evades each placement? |
| RQ5 | All five, threshold-aware attacker (L4, T7.5) | How large an attack stays hidden under each placement? |

## 2. Evidence behind each design element

Each row says what we borrow, from where, and what we change. Locators are in the extraction notes under [research/gap_analysis/extractions/](research/gap_analysis/extractions/).

| Design element | Borrowed from (locator) | What we change, and why | Status |
|---|---|---|---|
| Dataset, split dump1–4 / 5 / 6 | [1] §III-D2 p.5; CANival code (N1) | Nothing. Same split keeps results comparable | Known |
| Threshold from attack-free validation scores | [1] 99.3rd pct (p.5); CANival 0.9999 quantile; Erba 99.5th (N7 §4.1) | 99.9th pct of dump5, one per detector and seed, frozen before testing | Our choice |
| Count false alarms as merged events per hour | Xiang §3 p.11 (108 blocks/h = 11.1 events/h); Urbina N8 §4 | Merge alarms closer than 1 s; report events/h on normal dump6 and idle dump7 | Our choice |
| 1D convolutional autoencoder backbone | [1] Fig. 6 p.8: BiLSTM lowest validation error of six layer types, fully connected and **Conv1D highest** (corrected 2026-12-14; we had cited [1] for "fully connected weakest"); [4] conv AE, filters 32-16-16-32, LeakyReLU, Adam 2e-4 (§V-B1 p.9) | Conv1D instead of [4]'s Conv2D (no dependence on signal order), one model, 1 s window, chosen for CPU cost. No check against a GRU beforehand (team decision 2026-12-15, review P12): the possibly weaker backbone is stated as a limitation (WP11), and a recurrent backbone stays an extension (WP10) | Our choice (decided) |
| D2–D4 score: worst signal | [1] Eqs. 6–7 (per-signal limit = training mean + 3σ, then the largest ratio); [4] Alg. 2, Fig. 7; N12 §III-A | Score = maximum over input signal channels of (channel window error ÷ that channel's training limit); window MSE kept as a secondary score. A mean would dilute a one-signal attack about 17 times while D1 takes a maximum (review P11) | Our choice (decided 2026-12-15) |
| Three context channels in D2–D4 | N11 Table XIII (a consistent attacker was still caught through channels it did not edit); [1] uses 107 signals | Add `SAS_Angle` (SAS11), `TPS` and `BRAKE_ACT` (EMS12) as inputs; never attacked. Without them the full-group attacker edits every channel D2–D4 see, so their silence would be built in (review P14) | Our choice (decided 2026-12-15) |
| Training rule | [1] Adam lr 1e-4, early stopping patience 50 (p.7); [4] Adam 2e-4, 100 epochs | Adam 1e-3 start, early stopping on dump5 reconstruction error (patience 10) | Our choice; tune only on dump5 |
| D3: physics residuals as input channels | N11 "AE + Phys. feat." (Table VI); N4 (Table 4); [15] (abstract) | Explicit vehicle equations (R1–R5), not fitted water or ICS invariants | Our choice |
| D4: physics penalty on reconstructed signals | N5 Eq. 6–9 (loss on X̂); [13] §IV-D | **Score by reconstruction only.** N5 and [13] also add physics to the score, so their gain cannot be split | Our choice |
| D4 weight ramp | [13] ramps physics weights in over three epochs | Ramp from 0 to λ over first 20% of epochs; λ ∈ {0.1, 0.3, 1, 3} chosen on dump5 only | Our choice |
| D5: late fusion of D1 and D2 | N11 fusion (Eq. 14–15) uses labelled weights | Label-free: max(D1/τ1, D2/τ2), own threshold | Our choice |
| D1: scaled physics residuals | [8] fitted physics structure; N2 speed–RPM; [7] rules | Robust (MAD) scaling, max over relations, 1 s trailing mean | Our choice |
| Attack shapes | Offset: [8], [13]; drift, freeze: [3], [4], [13]; replay: [1], N7 | Sizes in units of each target's short-term noise (pilot: 2 km/h offsets were all caught, so range units are too easy) | Our choice |
| Whole-message attack | ROAD's correlated four-wheel attack (N6 §4.1.2 p.21), which is inconsistent | Same edit on all four wheel speeds | Our choice |
| Full-group (consistent) attack | Pasqualetti N14 Lemma 4.1, Thm 4.3; Erba N7 | Scale every signal in the kept relations by f (lateral acceleration by f²) on recorded data | Our choice |
| Partial-group attack | Erba N7 §5.5; [8] App. C.4 | Full group with `VS_TCU` left untouched | Our choice |
| Seeds and spread | N11 (10 seeds, mean ± SD); N3 (95% CI over 10 runs) | 5 seeds (CPU budget); paired bootstrap over attack slots | Our choice |
| Expectation for D4 | N11 argues a training-time constraint does not act on tampered test inputs | Stated as a test, not a prediction we defend | Check |

## 3. Constraints and resources

| Item | Value | Status |
|---|---|---|
| Machine | Ryzen 5 5625U, 8 GB RAM, no CUDA | Known (2026-11-23) |
| Software | Python 3.11+ with `pandas`, `pyarrow`, `numpy`, `scipy`, `scikit-learn`, `matplotlib`, `torch` (CPU), `pyyaml`, `pytest` | Installed on the laptop 2026-12-18 (Python 3.13.2): `torch` 2.9.1 CPU, `pyarrow` 25.0.1, `numpy` 2.2.4, `pandas` 2.3.3, `scipy` 1.16.2, `scikit-learn` 1.7.2, `matplotlib` 3.10.1, `PyYAML` 6.0.3, `pytest` 9.0.2 (pin these in `requirements.txt`) |
| Data | X-CANIDS signal version, 7 normal recordings + 126 attack files, 1.19 GB zip, IEEE DataPort | Known. Not in Git. In this workspace under `data/signal/` since 2026-12-03 (`results/inventory.csv` matches) |
| Training data | dump1–4, about 117 min of driving | Known |
| Cost | None (public data, free software) | Known |
| Deadlines | Stage 3 (9 marks): implementation with preliminary results. Stage 4 (10 marks): paper and viva. Dates are not in the course catalogue | **Check** with the instructor |

**Compute estimate (calculated, not measured).** dump1–4 give about 70,000 one-second windows at a 0.1 s step. One window is 50 time steps × about 17 channels = 850 floats, about 0.24 GB in float32 for all training windows. One conv AE epoch over 70,000 small windows takes well under a minute on this CPU (to be measured in T1.3). Core training is D2, D3, D4 × 5 seeds + λ grid (4 values × 5 seeds) = 35 runs × up to ~10 min, roughly 3–6 hours. Scoring is cheap because only windows that touch an attack must be re-scored (§4.4).

## 4. Pipeline design

### 4.1 Stages and artefacts

The pipeline is a chain of stages. Each stage reads committed artefacts and writes new ones. No stage reads a later stage's output.

```
data/signal/*.parquet (raw, read-only)
   │
   ├─ S0 inventory ──────────► results/inventory.csv, signal_check.md        (done)
   ├─ S1 split ──────────────► work/split.json
   ├─ S2 relations ──────────► work/relations.json, results/relations_report.md   ◄─ GATE
   ├─ S3 attack specs ───────► work/attacks/index.csv  (specs, not edited copies)
   ├─ S4 windows + scaling ──► work/scaling.json
   ├─ S5 train D2–D4 × seeds ► work/models/{det}_{seed}.pt + training_log.csv
   ├─ S6 validation scores ──► work/scores/dump5_{det}_{seed}.parquet
   ├─ S7 freeze thresholds ──► work/thresholds.json   (commit before S8)        ◄─ FREEZE
   ├─ S8 test scoring ───────► work/scores/test/…  (normal dump6, dump7, each attack set)
   ├─ S9 evaluation ─────────► results/main_results.csv, false_alarms.csv, instances.parquet
   ├─ S10 side check ────────► results/builtin_attacks.csv            (extension)
   └─ S11 analysis ──────────► results/tables/*.csv, results/figures/*.pdf, results/analysis.md
```

The numbers ①–⑭ in the methodology figure map to these stages: ①② S0–S1, ③ S2, ④⑤ S3, ⑥⑦ S4–S5, ⑧ S6–S7, ⑨ S8, ⑩ S9, ⑪⑬ S11, ⑫ S10, ⑭ the paper.

### 4.2 Code layout

```
config/experiment.yaml      every "our choice" setting, in one file
src/inventory.py            S0 (exists)
src/canids/
    config.py               load experiment.yaml, paths, seeds
    data.py                 load_recording(name, purpose): the leakage guard (§4.5)
    relations.py            fit R1–R5, masks, residuals, gate report
    attacks.py              make specs; apply(spec, frame) -> edited frame + row labels
    windows.py              trailing windows, 20 ms subsampling, scaling
    models.py               ConvAE; D3 input channels; D4 physics penalty
    train.py                train one (detector, seed, λ)
    detectors.py            D1 score, D2–D4 reconstruction score, D5 fusion
    thresholds.py           percentile, block bootstrap, freeze check
    evaluate.py             alarm events, detection, delay, AUROC, false alarms/h
    analysis.py             paired cluster bootstrap, tables, figures
    run.py                  python -m canids.run <stage> [--seed N]
    manifest.py             run manifest (§4.6)
tests/                      pytest (§7)
work/                       small JSON/CSV committed; models and score files not committed
results/                    committed tables, figures and reports
```

### 4.3 Data contracts

| File | Content (columns or keys) |
|---|---|
| `work/split.json` | `{"train": ["dump1",…,"dump4"], "validation": ["dump5"], "test": ["dump6"], "idle": ["dump7"]}` |
| `work/relations.json` | per relation: `formula`, `inputs`, `k`, `b` (or `k_g` per gear), `mask` rule, `train_r2`, `val_r2`, `val_mad`, `kept` (bool), `reason` |
| `work/attacks/index.csv` | `set_id, shape, target, size_mult, size_phys, unit, f, level, start_s[], duration_s, seed, slot_ids[]` (one row per attack set; starts stored as a list) |
| `work/scaling.json` | per signal: `mean`, `std` (train only); per relation: residual `median`, `mad` (train only); per target: `sigma_s` |
| `work/models/training_log.csv` | `det, seed, lambda, epoch, train_loss, val_recon, val_phys, params, wall_s` |
| `work/thresholds.json` | per `(det, seed)`: `tau`, `percentile`, `boot_lo`, `boot_hi`, `n_windows`, `git_commit` |
| `results/instances.parquet` | one row per `(det, seed, set_id, slot_id)`: `detected`, `delay_s`, `max_score_over_tau`, `top_relation` (D1) |
| `results/main_results.csv` | one row per `(det, seed, shape, target, size)`: `detected_frac`, `median_delay_s`, `auroc`, `n` |
| `results/false_alarms.csv` | one row per `(det, seed, recording)`: `events`, `hours`, `events_per_hour`, `row_fpr` |

### 4.4 Scoring attacked copies cheaply

An attack changes rows only inside its window. A trailing 1 s window is affected only if it ends between the attack start and 1 s after the attack ends. So score normal dump6 once per (detector, seed), then for each attack set re-score only the affected windows and splice them into the normal score series. A test (T7.2) checks that the splice equals scoring the whole edited copy, on one set.

### 4.5 Leakage and freeze guards (built into the code, not left to discipline)

1. `data.load_recording(name, purpose)` allows `purpose ∈ {fit, scale, train, select, threshold}` only for dump1–5. dump6 loads only with `purpose="test"`, the dataset's attack files only with `purpose="side_check"`. One exception (added 2026-12-18): `purpose="placement"` may read dump6, but only the four wheel-speed columns `386_WHL_SPD_FL/FR/RL/RR`, to place attacks at ≥ 5 km/h (WP3) and count slots (I7) before the freeze. Any other column with `placement` raises.
2. `purpose="test"` raises an error unless `work/thresholds.json` exists **and** is committed in Git (unchanged against `HEAD`).
3. λ selection, early stopping and scaling read only dump1–5 (`select`, `train`, `scale`).
4. The attacked copy of dump5 used for debugging is created with `purpose="debug"` and its scores cannot be written under `work/thresholds.json` or `results/`.

### 4.6 Reproducibility

- Seeds: `{0, 1, 2, 3, 4}` for models; one fixed seed (`20261130`) for attack placement. Set `numpy`, `random` and `torch` seeds; `torch.use_deterministic_algorithms(True)`; one thread for the final runs if needed.
- Each stage writes `work/runs/<stage>_<timestamp>.json` with the Git commit, the config hash, input file SHA-256 values, package versions and wall time.
- `config/experiment.yaml` is the only place settings live. Code never hard-codes a setting.

### 4.7 Trade-offs taken

| Choice | Alternative | Why this one |
|---|---|---|
| Plain scripts + one package, files as interfaces | Workflow tool (Snakemake, DVC) | Small project, one machine; files and a manifest are enough to reproduce |
| Store attack specs, regenerate edits | Save edited copies | Around 55 sets × 392,387 rows would cost GBs; specs are small and exact |
| Splice re-scored windows | Rescore whole copies | Same result (tested), far less CPU |
| One conv AE family for D2–D4 | Different backbones per placement | A placement comparison needs everything else held fixed |

Revisit if the recurrent backbone extension (§5, WP10) is taken up: training time would then dominate, and caching windows to disk may be needed.

## 5. Work packages

Effort is a planning estimate for one person. "Done when" is the acceptance test. Do the packages in order; WP7 may start once WP3 is done.

### WP0. Information to collect first (1 day, partly parallel)

| # | Item | How | Blocks |
|---|---|---|---|
| I1 | Update interval of each message we use (`WHL_SPD11`, `CLU11`, `EMS11`, `TCU12`, `TCU13`, `ESP12`, `329`) | **Answered from the source:** [1] Table II p.6 gives 10 ms for EMS11, EMS12 (329), TCU12, TCU13, ESP12, SAS11 and 20 ms for WHL_SPD11 and CLU11. Confirm on dump1 | Window subsampling (WP4) |
| I2 | Unit and sign of `SLOPE_TCU` | Plot against d(speed)/dt − `LONG_ACCEL` on dump1 hills; DBC [2] factor | R2 correction |
| I3 | How `VS_TCU` and `VS_TCU_DECIMAL` combine | DBC [2]; compare with wheel mean | R1 |
| I4 | Sign conventions of `YAW_RATE`, `LAT_ACCEL` vs (RR − RL) | Scatter on dump1 turns | R3, R4, group attack |
| I5 | Legal range and factor of each target | DBC [2] | Clipping in WP3 |
| I6 | Time spent in gears 3–7 in dump1–4; shift count | Counts from `CF_Tcu_TarGr` | R5 viability |
| I7 | Seconds of dump6 at ≥ 5 km/h; number of 40 s attack slots | From dump6 speed only (no scores) | Number of attack instances (§6.3) |
| I8 | File names of the dataset's attack files for dump6 | Directory listing | WP8 |
| I9 | Stage 3 and Stage 4 dates; whether the instructor wants a code demo | Ask the instructor | §8 schedule |
| I10 | CANival full text (N1, CC BY) | Open the DOI in a browser; save to `references/pdf/` | Related work wording |
| I11 | Gao et al. (KBS 2025) full text | UIU library; save to `references/pdf/`; note its data, its method, and whether it puts vehicle equations or physics placements into a learned detector | Gap B wording; §9 stop rule (moved here from §10 on 2026-12-15) |
| I12 | Seyedin & Becker (N13, ETFA 2026) full text | UIU library (IEEE Xplore); same notes as I11 | Gap A and B wording; whether its loss is a physics placement on X-CANIDS (moved here from §10 on 2026-12-15) |

Save findings in `results/data_facts.md` and log surprises in `decisions.md`. **Done when** I1–I8 have answers with a number or plot each, and I11–I12 are read and logged in `decisions.md`. If either paper already compares physics placements on CAN data, follow the last row of §9 before writing code. If the library cannot supply one, log that and keep the claim to "within what we read".

### WP1. Set up (half a day)

- T1.1 Create the environment (`requirements.txt` with pinned versions). Install `torch` (CPU) and `pyarrow`.
- T1.2 Copy the data to `data/signal/`; re-run `src/inventory.py` and check that `results/inventory.csv` is unchanged (same row counts and lengths).
- T1.3 Time one epoch of a dummy conv AE on 70,000 random windows; record it in `data_facts.md`.
- T1.4 Create `config/experiment.yaml`, `src/canids/`, `tests/`, and the guards of §4.5 with their tests (T7.1).
- T1.5 Add a GitHub Actions workflow (`.github/workflows/tests.yml`) that runs `pytest` on Python 3.13 with CPU `torch`; tests that need `data/` skip themselves when it is missing.

**Done when** `pytest` passes and the inventory matches.

### WP2. Split and relations: the gate (2–3 days)

- T2.1 Write `work/split.json` (§4.3). Never change it after T2.2 starts.
- T2.2 Fit each relation on train rows with speed ≥ 5 km/h; convert km/h to m/s (÷ 3.6) where a formula mixes them with m/s²:

| ID | Relation | Constants | Masks and trouble spots |
|---|---|---|---|
| R1 | `speed_other ≈ k · mean(four wheels) + b`, for `CF_Clu_Vanz`, `VS`, `VS_TCU` | `k`, `b` each | `VS`, `VS_TCU` have 1 km/h steps; `CF_Clu_Vanz` reads ~7% high (k absorbs it) |
| R2 | `d(mean wheel speed)/dt ≈ k · LONG_ACCEL + b` | `k`, `b` | Smooth speed over 0.5 s before differentiating; try `SLOPE_TCU` (I2) or a slow moving offset, as [13] does for road grade |
| R3 | `YAW_RATE ≈ k · (WHL_SPD_RR − WHL_SPD_RL) + b` | `k`, `b` | Mask `YAW_RATE` at 40.95 (saturation); fails under wheel slip |
| R4 | `LAT_ACCEL ≈ k · speed · YAW_RATE + b` | `k`, `b` | Road camber adds an offset |
| R5 | `N ≈ k_g · speed`, one `k_g` per gear | one per gear | Gears 3–7 only; mask 1 s around target-gear changes |

- T2.3 On dump5 report R², the robust spread (1.4826 × MAD) and a residual-vs-time plot per relation; note where large residuals fall (braking, turns, shifts, slopes).
- T2.4 Apply the gate. **Keep** a relation if validation R² ≥ 0.8 after masks and no unexplained long drift. A relation valid only under a condition is kept and checked only there.
  - Three or more kept: continue as planned.
  - Only R1 kept: continue with R1 alone and say so in the paper.
  - None kept: stop and talk to the instructor.
- T2.5 List which targets lose physics (R2 dropped: `LONG_ACCEL` has none; R3 and R4 dropped: `YAW_RATE` has none).
- T2.6 Check the full-group attack on normal dump5: scale by f = 1.05 and confirm every kept residual stays within 0.5 robust spreads. Intercepts `b` break exact consistency by (f − 1)·b. If any relation fails, add an "oracle" variant that propagates the wheel edit through the fitted relations (keeps each residual exactly) and log it.

**Done when** `results/relations_report.md` has one section per relation (fit, numbers, plot, decision) and `work/relations.json` is committed.

### WP3. Attack injector (2 days)

Edits values only; timing is untouched. Precedents in §2.

| Shape | Edit |
|---|---|
| Offset | Add Δ from attack start |
| Drift | Add an offset growing linearly from 0 to Δ |
| Freeze | Hold the target at its value at attack start |
| Replay | Overwrite the target with its own values from an earlier part of dump6 (extension) |
| Whole message | Offset, drift or freeze on all four wheel speeds; other units untouched. The same Δ for all four: size_mult × σ_s of `WHL_SPD_FL` (our choice, 2026-12-18) |
| Full group | Multiply every speed signal, `N`, `LONG_ACCEL` and `YAW_RATE` by f, `LAT_ACCEL` by f². Final signal list after WP2 |
| Partial group | Full group with `VS_TCU` untouched |

- **Targets** (single-signal shapes): `WHL_SPD_FL`, `CF_Clu_Vanz`, `LONG_ACCEL`, `YAW_RATE`, `N`, control `TEMP_ENG`.
- **Sizes:** Δ = 3, 10, 30 × σ_s, where σ_s = max(1.4826 × MAD of (signal − its centred 1 s moving average) on train data, the signal's DBC step). The floor is needed: without it `TEMP_ENG` has σ_s = 0 and its attacks add nothing (review 2026-12-14, P1). Values on dump1–4 (km/h, m/s², rpm, °C): `WHL_SPD_FL` 0.133, `CF_Clu_Vanz` 0.163, `LONG_ACCEL` 0.083, `YAW_RATE` 0.140, `N` 4.40, `TEMP_ENG` 0 → 0.75. Record Δ in physical units. Group: f ∈ {1.02, 1.05, 1.10}.
- **Grid:** after every edit (single, whole message, group), round each edited value to its DBC step, then clip to the legal range (I5). Values off the DBC grid never occur on the real bus and would give learned detectors a shortcut (Lazeski et al. §3.2–3.4; review P2).
- **Slope term:** if R2 keeps a `SLOPE_TCU` (gravity) term, the group attack scales only the motion part of `LONG_ACCEL`, not the gravity part (review P9).
- **Placement:** read dump6 wheel speeds only, with `purpose="placement"` (§4.5). 10 s attacks; starts drawn once from seed `20261130` among slots where speed ≥ 5 km/h for the whole attack, ≥ 30 s apart, covering ≤ ¼ of dump6. **The same slots are used for every attack set** (common slots make all comparisons paired, also across sizes and shapes).
- The full-group attacker must masquerade `WHL_SPD11`, `CLU11`, `EMS11`, `TCU12` and `ESP12`, i.e. several control units. State this as a strong attacker.
- Core set count (calculated): offset and drift 2 × 6 targets × 3 sizes = 36; freeze 6; whole message 2 × 3 + 1 = 7; full group 3; partial group 3. **55 sets.** Replay (6 sets) is an extension.
- **Attacker level** (a column in `index.csv`): offset, drift, freeze, replay L0; whole message L1; partial group L2; full group L3. L4 is not a fixed set; it is searched per detector in T7.5.

**Done when** the WP3 tests in §7 pass and `work/attacks/index.csv` lists all 55 sets.

### WP4. D1 and windows (1–2 days)

- T4.1 D1: residual per row with WP2 constants, scaled by train MAD; row score = max scaled |residual| over kept relations, trailing 1 s mean; a relation contributes 0 where masked. Save the arg-max relation. Read D1 at the window end times (every 0.1 s) so D1, D2–D4 and D5 score the same instants (review P6).
- T4.2 Windows: trailing 1 s, step 0.1 s, every 4th row (20 ms, confirm with I1). Inputs: the signals of kept relations + `TEMP_ENG` + three context channels that no attack edits, `2B0_SAS_Angle`, `329_TPS` and `329_BRAKE_ACT` (EMS12 = 329; not `081_BRAKE_ACT`) (about 17 channels; review P14, decided 2026-12-15). Scale with train mean and std. Trailing windows mean no alarm can start before an attack.

**Done when** D1 is small and stable on dump5 (plot) and window tensors for dump1–5 fit in memory.

### WP5. D2, D3, D4: train (3–4 days including runs)

- T5.1 **D2:** Conv1D autoencoder, 2–3 conv layers down to a narrow middle, mirrored up; LeakyReLU; MSE. Adam, early stopping on dump5 reconstruction. **Score (review P11, decided 2026-12-15):** for each input signal channel, window error ÷ that channel's limit (mean + 3 SD of its window error on training data, as in [1] Eqs. 6–7); the score is the largest ratio. Save every channel's error and the window MSE (secondary score). The same rule scores D3 and D4. D3's residual channels are rebuilt but left out of the score, so physics reaches D3's score only through its inputs (our choice, for the same reason D4 is scored by reconstruction only). **Layers (our choice, 2026-12-18, from [4]'s 32-16-16-32 filters):** encoder `Conv1d(C→32,k5,p2)`, LeakyReLU(0.01), `Conv1d(32→16,k5,s2,p2)` (50→25 steps), LeakyReLU, `Conv1d(16→8,k5,p2)` (bottleneck 8×25); decoder `Conv1d(8→16,k5,p2)`, LeakyReLU, `ConvTranspose1d(16→32,k4,s2,p1)` (25→50), LeakyReLU, `Conv1d(32→C,k5,p2)` with linear output. Batch 256, at most 200 epochs, patience 10, best weights restored.
- T5.2 **D3:** same, plus the scaled residuals of T4.1 as extra input channels (reconstructed too). If D3 has more weights because of the extra channels, shrink its first layer to match D2 within 5%; note it.
- T5.3 **D4:** loss = reconstruction + λ × mean squared scaled residual of the kept relations computed on the **reconstructed** signals, converted back to physical units (R2 needs a time difference inside the window; skip masked rows). Ramp λ from 0 over the first 20% of epochs. Score by reconstruction error only. The penalty's row mask comes from the **input** window's signals, and early stopping cannot stop before the λ ramp is complete (both our choice, 2026-12-18).
- T5.4 λ selection: train D4 for λ ∈ {0.1, 0.3, 1, 3} × 5 seeds; pick the largest λ whose mean dump5 reconstruction error is within 10% of D2's. Never look at attack results.
- T5.5 Table: params, dump5 reconstruction error and dump5 physics penalty for D2, D3, D4 (mean ± SD over seeds). If D4's penalty equals D2's, that is a finding, not a bug.

**Done when** 15 models (3 × 5 seeds) plus the λ grid are saved with `training_log.csv`.

### WP6. D5 and the freeze (1 day)

- T6.1 D5 score = max(D1/τ1, D2/τ2) with the per-seed τ of D1 and D2. No training, no labels (unlike N11's fusion).
- T6.2 For each detector and seed: score dump5, threshold = 99.9th percentile (primary budget confirmed 2026-12-15, review P4); uncertainty by block bootstrap over 1-minute blocks; report the interval of τ and of realised false alarms per hour. The 99.5th percentile is a sensitivity check (§6.5).
- T6.3 Alarm event: consecutive windows above τ, merged across gaps < 1 s.
- T6.4 Write `work/thresholds.json` and **commit it** before any test scoring. Tag the commit `thresholds-frozen`.

**Done when** the tag exists. **Known:** [13], N3, N4 and N11 choose thresholds with attack labels; we do not.

### WP7. Test scoring and evaluation (2 days)

- T7.1 Score normal dump6 and idle dump7; then each attack set by splicing (§4.4).
- T7.2 An attack is **detected** if an alarm event overlaps it or starts within 2 s after it ends; such alarms are not false alarms. Delay = first alarm − attack start.
- T7.3 False alarms per hour on normal dump6 and dump7 for every detector and seed, side by side, plus the row-level FPR. On dump7 D1 (and the D1 half of D5) is silent by construction, because the car never exceeds the 5 km/h mask; report dump7 for D2–D4 and say so (review P5). Next to every detection rate, report the chance-hit rate = false alarms per hour × 13 s ÷ 3,600 s (review P10).
- T7.4 AUROC per attack set from row labels and raw scores. A window counts as attacked (positive) if **any** of its rows is attacked (our choice, 2026-12-18).
- T7.5 **Threshold-aware attacker (L4).** Runs only after the freeze (WP6). For offset and drift on `WHL_SPD_FL`, `CF_Clu_Vanz` and `LONG_ACCEL`, the first 50 common slots, every detector and seed: find the largest size in [0, 30 × σ_s] that raises no alarm, by bisection on the frozen threshold (about 8 scorings per instance; sizes rounded to the DBC step; stop when the interval is one DBC step). The attacker has query access to the score, not gradients. Bisection assumes detection grows with size; check this on a 10-point size grid for `WHL_SPD_FL` offset and report any instance where it does not. About 2 × 3 × 5 detectors × 5 seeds × 50 × 8 ≈ 60,000 window scorings, minutes on the CPU. Output `results/hidden_size.csv`. **Edge cases (2026-12-18):** if the unedited slot already alarms, mark `baseline_alarm` and leave the instance out of the medians; if even 30 × σ_s stays hidden, mark `censored` and record 30 × σ_s; if the smallest step alarms, record 0. Columns of `hidden_size.csv`: `det, seed, shape, target, slot_id, hidden_sigma, hidden_phys, unit, n_queries, censored, baseline_alarm, monotonic_ok`.

**Done when** `results/instances.parquet`, `main_results.csv`, `false_alarms.csv` and `hidden_size.csv` exist and the counts match §4.3.

### WP8. Side check on the dataset's own attacks (extension, 1 day)

Run all five detectors with the frozen thresholds on the dataset's dump6 attack files. Use 480–1440 s as the attack interval, not the per-row label (it marks only ~12% of altered rows for message 386; `decisions.md` 2026-11-16). Report per attack type in a separate table. **Known:** [1] reports F1 ≥ 0.99 for fabrication and masquerade on most streams and weak suspension results.

### WP9. Analysis (3 days)

Follow §6 exactly. Write `results/analysis.md` where every sentence points to a table row or a figure.

### WP10. Extensions (only after WP9 is saved)

Replay (6 sets) and WP8; R6 (steering vs yaw, single-track model as in SAID [7]) with `SAS_Angle` as a target; CUSUM version of D1 (Urbina N8); rotating the test recording; a GRU or BiLSTM backbone as in [1]; the sensitivity checks of §6.5.

### WP11. Paper and package (Stage 4)

- Sections: abstract, introduction, related work, method, results, discussion, references. Related work from [literature_review.md](literature_review.md), grouped as: learned signal detectors [1][4]N1[3]N13; physics detectors [7][8]N2; physics plus learning and its placement [13][16][15]N3 N4 N5 N11; consistent attackers N7 N12 N14.
- Discussion must state: attacks are edits to recordings; one car; community DBC; relations fitted on the same car; thresholds depend on one validation recording; which relations were dropped; the full-group attacker needs several control units; the Conv1D backbone was not checked against a recurrent one, although [1] found Conv1D the weakest of its six layer types.
- Before writing: close the verification queue (§10).
- Package: code, `split.json`, `relations.json`, `thresholds.json`, seeds, `decisions.md`, results, data download instructions (not the data).

**Done when** someone else can download the data, run `python -m canids.run all` and get the same tables.

## 6. Analysis plan (fixed now, before any result)

### 6.1 Outcomes

- **Primary outcome:** detection (yes/no) of an attack instance at the frozen threshold.
- **Secondary:** delay to first alarm; AUROC per set; false-alarm events per hour on normal dump6 and dump7, also given as expected time between false alarms (Urbina [N8] §4).
- **Security outcome (RQ5):** largest hidden attack size per detector and target at L4 (T7.5), in σ_s units and physical units, median over instances with a bootstrap 95% interval. Smaller is better for the defender. Detection by attacker level (RQ4) is read from the primary outcome grouped by the level column.

### 6.2 Primary contrasts and the "gain is real" rule

- **Primary pool:** single-signal attacks (offset, drift, freeze; all sizes) on the targets that keep at least one relation after the gate.
- **Contrasts:** D3 − D2, D4 − D2, D5 − D2 (RQ1, RQ2); D5 − D1 (RQ3, one contrast; the CI rule applies, without a Holm step).
- **Per instance:** average detection over the 5 seeds (a fraction from 0 to 1); take the paired difference between two detectors.
- **Interval:** 95% bootstrap CI, resampling **attack slots** (clusters: one slot carries the same start time in every set), 10,000 resamples.
- **Rule (our choice, unchanged):** a gain is real only if the CI excludes zero **and** the mean gain exceeds the SD across seeds of the pooled detection rate difference. Apply Holm's correction across the three RQ1 contrasts by using Holm-adjusted bootstrap p-values (equivalently, the CI rule at the Holm-adjusted level) (review P15).
- **RQ3 comparator (review P3, decided 2026-12-15):** D1 vs D5. D5 contains D1, so the contrast asks whether adding the autoencoder on top of physics catches more. "Best of D2–D5" was dropped because it would be chosen after seeing results. D1 next to D2–D4 is reported as descriptive rows only.
- **Secondary breakdowns** (descriptive, no rule applied): by shape, size, target; group attacks; `TEMP_ENG` as the no-physics control.

### 6.3 Precision (calculated, approximate; replace with I7)

dump6 lasts 1,962 s. Each attack uses a 40 s slot (10 s attack + 30 s gap), and at most a quarter of dump6 may be attacked, so a set holds at most about 49 instances; the speed condition lowers this to roughly 40–49. For a paired binary difference with discordant fraction p_d over n instances, the CI half-width is about 1.96·√(p_d/n). With p_d = 0.2: n = 45 gives ±0.13 (one set); the primary pool (up to 35 sets: 5 related targets × 7 shape–size combinations, all on the same slots) gives far fewer independent units than 1,350 because slots repeat, so the cluster bootstrap, not n, sets the width. **Consequence:** single-set differences under ~10 points cannot be resolved; claims rest on the pooled contrast. If I7 gives fewer than 35 slots, consider rotating the test recording (WP10) to gain slots, and log it.

### 6.4 Tables and figures (Stage 3 preliminary results)

1. Detection by shape and size, five detectors side by side, false alarms per hour underneath.
2. Detection by target (physics matters only where the target is in a kept relation; `TEMP_ENG` is the control).
3. Group attacks: full and partial, and the largest f that stays under each threshold.
4. Which relation fired (D1), per target.
5. Primary contrasts with CIs and seed SD (forest plot).
6. Time plots of one detected and one missed attack.

### 6.5 Sensitivity checks (labelled as checks, run last, one at a time)

Threshold percentile (99.5, 99.95); window length (0.5 s, 2 s); dropping one relation at a time from D1; event merge gap (0.5 s, 2 s).

### 6.6 How to write each RQ answer

One paragraph each, only what the tables support. RQ1: compare in words with [13] (F1 +1.88 points on simulated platoons); never in one table. RQ2: say whether N11's expectation (loss-only adds little) held. RQ3: compare with the pattern in N11 and [8]. RQ4: for each level L0 to L3, which detectors still catch it; attacks nobody detected; attacks only non-physics detectors caught; the largest undetected consistent edit. RQ5: rank the placements by hidden attack size at L4 and say how much each placement shrinks what the attacker can hide compared with D2. Compare in words with [N8] and SAVIOR (physics-only, other domains); never in one table.

## 7. Test plan

Tests live in `tests/` and run with `pytest`. Most use small synthetic frames with known physics, so they run in seconds without the dataset.

| Area | Type | What is checked | Example case |
|---|---|---|---|
| Leakage guard | Unit | dump6 refused for `fit`, `scale`, `train`, `select`, `threshold`; attack files refused except `side_check` | `load_recording("dump6","fit")` raises `LeakageError` |
| Freeze guard | Unit | `purpose="test"` refused when `thresholds.json` is missing or differs from `HEAD` | Edit `thresholds.json` without committing → raises |
| Relations | Unit | Fit recovers known k, b on synthetic data; masks drop rows < 5 km/h and saturated yaw; per-gear k_g | `k = 1.07, b = 0.3` recovered within 1e-3 |
| Injector, outside window | Unit | Rows outside the attack are byte-identical | Compare hashes of untouched rows |
| Injector, labels | Unit | Label marks exactly the edited rows | Label sum = 10 s × 200 rows/s per instance |
| Injector, shapes | Unit | Offset adds Δ; drift is linear 0 → Δ; freeze constant; clipping at legal range | Drift at mid-attack = Δ/2 |
| Injector, determinism | Unit | Same seed → identical `index.csv` and edits; different seed → different starts | SHA-256 of output equal across two runs |
| Group consistency | Integration | Full group keeps each kept residual within 0.5 spreads on dump5; partial group breaks R1 for `VS_TCU` | T2.6 |
| Windows | Unit | Trailing only (no future rows); subsampling every 4th row; shapes (50 × C) | Window ending at t uses rows ≤ t |
| Models | Unit | Output shape = input shape; D3/D2 parameter counts within 5%; one batch over-fits to near-zero loss | Loss < 1e-3 after 200 steps on one batch |
| D4 penalty | Unit | Penalty is zero for reconstructions that satisfy the relations exactly; λ ramp values | Ramp at 10% of epochs = λ/2 |
| Training determinism | Integration | Same seed → same weights on CPU | Max weight difference = 0 |
| Thresholds | Unit | Percentile and block bootstrap on known data | 99.9th pct of 0…999 = 998.001 |
| Alarm events | Unit | Merging across gaps < 1 s; detection overlap and 2 s grace; delay; false alarms per hour | Hand-built score series with 3 known events |
| Splice scoring | Integration | Spliced attacked scores equal full re-scoring | One set, all windows equal to 1e-6 |
| AUROC and bootstrap | Unit | AUROC equals `sklearn`; paired cluster bootstrap CI covers a known difference | Toy data with true gain 0.1 |
| End-to-end smoke | E2E | Whole pipeline on a 3-minute synthetic recording finishes in under a minute and writes every artefact | `python -m canids.run all --smoke` |

Coverage target: ≥ 90% of lines in `data.py`, `attacks.py`, `relations.py`, `thresholds.py`, `evaluate.py`, `analysis.py`; shape and over-fit tests for `models.py`. Plotting code is not tested.

## 8. Schedule

Weeks are relative to the start of WP1; replace with real dates once I9 is answered.

| Week | Work | Stage 3 checkpoint |
|---|---|---|
| 1 | WP0, WP1, WP2 | Gate decision logged; `relations_report.md` |
| 2 | WP3, WP4 | Injector tests pass; D1 on dump5 |
| 3 | WP5 | 15 models + λ grid trained |
| 4 | WP6, WP7 | Thresholds frozen (tag); main results files |
| 5 | WP9 (+ WP8 if time) | Preliminary results tables 1–6 (**Stage 3 deliverable**) |
| 6+ | WP10 selected items, verification queue, WP11 | Paper draft and viva (Stage 4) |

Minimum viable Stage 3 if time runs short: D1, D2, D3, D5 (D5 needs no training), offset and drift attacks only, 3 seeds. Say so in the update; D4 and the group attacks follow for Stage 4.

## 9. Risks, contingencies and stop rules

| If you see this | Likely cause | Do this |
|---|---|---|
| Residuals huge at low speed | Relations meaningless there | Mask below 5 km/h everywhere, including D4's penalty |
| R2 residual drifts | Road slope, sensor offset | Try `SLOPE_TCU` or a slow moving offset; if still bad, drop R2 |
| R5 noisy | Shifts, clutch slip | Gears 3–7, mask around shifts; else drop R5 |
| Fewer than three relations kept | Real-car noise | Follow the gate (T2.4); never lower 0.8 after seeing the fit |
| D2–D5 detect everything | Leakage, or sizes too large | Check the guards' tests and σ_s before anything else |
| D2–D5 detect nothing | AE reconstructs anything | Narrow the middle layer; check per-signal errors (on dump5 only) |
| High false alarms/h on dump6 | dump6 differs from dump5; first-look r for R3 and R4 is already lower on dump6 (0.75, 0.77) than elsewhere (review P8) | Report it; never move the threshold |
| τ unstable across seeds or bootstrap | The 99.9th percentile of about 13,350 overlapping dump5 windows rests on about 13 windows, likely one or two events (review P4) | Report the bootstrap interval of τ and of realised false alarms per hour; the 99.5 sensitivity check carries more weight |
| D4 equals D2 | λ too small, or AE already satisfies the relations | Report the dump5 penalty for both; this is a finding |
| Large seed-to-seed spread | Little data, unstable training | Report the spread; never pick the best seed |
| Training too slow | CPU | Fewer λ values for 2 seeds first; reduce channels; never cut D2 seeds |
| A paper already compared placements on CAN | Gap bounded to what we read | Cite it, log it, reposition as a replication |

**What the study cannot establish:** results for other cars or drivers; effects of real attacks on a moving car (the car does not react to our edits); detection under conditions absent from the recordings; that physics helps mainly under distribution shift; a PINN in the strict sense.

## 10. Open verification before the paper

From [gap analysis §7](research/gap_analysis/gap_analysis.md) (Gao et al. and N13 moved to WP0, items I11–I12, on 2026-12-15): open the Rajapaksha survey (N9) in a browser; check van Wyk's journal version against the dissertation (N3); confirm CITA's calibration; run one IEEE Xplore and Scopus search with the gap terms. None blocks WP1–WP9; all block the Stage 4 wording.

## 11. Ground rules (every work package)

1. dump6 and everything derived from it is test data: never used to fit constants, scale, choose λ, stop training or set thresholds. The code enforces this (§4.5).
2. Fix seeds and save them with every result.
3. Log every change of an "our choice" setting, every dropped relation and every data surprise in `decisions.md`.
4. Never write a number in the paper that is not in a saved results file.
5. Do not share the dataset; cite it and [1] as its ReadMe asks.
6. Never write "first" or "not done before".
