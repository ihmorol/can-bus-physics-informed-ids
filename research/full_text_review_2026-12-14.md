# Full-text review and problem list

Written 2026-12-14, after the Stage 2 work (gap analysis 2026-11-30, implementation plan, explainer sheets 2026-12-03) and before any detector code. It re-reads the papers the project leans on, checks every number and claim we quote against the full texts, checks the plan against our own data, and lists what has to change before Stage 3 starts. Nothing here is an experimental result: no relation was fitted, no detector trained, dump6 was not opened.

Plain-language terms: [glossary.md](../glossary.md). Earlier steps: [gap_analysis/gap_analysis.md](gap_analysis/gap_analysis.md), [literature_tracker.md](literature_tracker.md).

## 1. What was done

- **Repository.** All eight pull requests on GitHub are merged; local `main` equals `origin/main` (1238b8c). The branch `docs/method-sheets` holds one commit with the four explainer sheets that was never pushed.
- **Papers.** `references/download_references.py` fetched 23 PDFs and the DBC file into `references/pdf/` (not in Git). Every checksum matches `references/README.md` except N14: arXiv now serves a re-rendered file (`17792ea1bc1e`, was `27d3ccda1b02`). Lemma 4.1 and Theorem 4.3 keep their numbers, so the locators still hold. N1 and N9 still refuse scripts; N13, [13], [15] and [16] are closed. The licensed copy of [13] is not on this machine, so [13] was not re-read.
- **Read in full this time (15):** [1] X-CANIDS, N11 PIWAD, [8] CADD, N5 Zideh & Solanki, N4 Chahine & Noura, [4] CANShield, N7 Erba et al., N8 Urbina et al., N12 Mairaj ud din & Ahmed, Lazeski et al., Xiang et al., [3] Rahman et al., N2 Ben Othmane et al., [7] SAID, N6 ROAD (body through §4.1; the rest skimmed).
- **Read for the cited passages only:** N14 Pasqualetti (§I to IV), EVAD (§III), [14] CAID (§1 to 3), N3 van Wyk (Ch. 1, Tables 1.5 to 1.6).
- **Data checks** (training recordings dump1 to dump4 only, rows with mean wheel speed ≥ 5 km/h): the attack-size unit σ_s for every target, and the DBC step of every signal we edit.

## 2. Result in brief

1. **The project stands, and the contribution is narrower than written.** PIWAD's main table already compares a plain autoencoder (F1 0.754), the same autoencoder with physics features as inputs (0.824), physics alone (0.912) and a fusion (0.928) on one dataset [N11, Table VI p.8]. So "inputs vs none vs physics-only" exists, in water systems, with thresholds tuned on labels. Within what we read, we found no **loss-only** arm, a **score-only** fusion, and and no comparison of all placements at **one normal-data budget**, in vehicles. Gap A survives in that form.
2. **One plan defect makes a test empty.** The control target `TEMP_ENG` has σ_s = 0 on training data, so its offset and drift attacks would add exactly nothing (Section 4, P1).
3. **The data-only baseline is scored in a weaker way than every comparable paper.** The plan scores D2 to D4 by mean squared error over about 14 channels. X-CANIDS, CANShield and the five detectors in Mairaj ud din & Ahmed all normalise errors per signal and alarm on the maximum (or a per-signal count). A mean dilutes a one-signal attack about 14 times, while D1 already takes a maximum over relations. Left as is, the comparison favours physics for a reason that has nothing to do with physics (P11).
4. **One design justification is the reverse of the source.** We cite X-CANIDS for "fully connected autoencoder weakest" to justify a 1D convolutional one. In [1] Fig. 6 the 1D convolutional autoencoder has the highest validation error of the six tried (P12).
5. **Seven smaller citation errors** are listed in Section 3, with fixes. All of them are in documents we hand in.

## 3. Claims checked against the full texts

"Stands" means the paper says what we say. "Fix" gives the corrected wording. Locators are to the versions in `references/README.md`.

| # | Our claim (where) | What the paper says | Verdict | Fix |
|---|---|---|---|---|
| C-1 | "[1] found a fully connected autoencoder weakest" (implementation_plan §2, gap_analysis M1 and §5, project_proposal §12 and §16, proposal_v3 §risks, glossary, answers sheet) | Fig. 6 p.8: validation MSE ends near 5e-4 BiLSTM, about 1e-3 LSTM, Conv2D and SepConv1D, about 2.2e-3 fully connected, about **3.5e-3 Conv1D**. Text: BiLSTM best, "followed by the LSTM and Conv2D" (§V-A1 p.7) | **Wrong** | "In [1] the BiLSTM autoencoder had the lowest validation error of six layer types; the fully connected and 1D convolutional ones had the highest (Fig. 6). We use a small 1D convolutional autoencoder for CPU cost and because, unlike CANShield's 2D version, it does not depend on signal order; its adequacy is checked on dump5 (P12)." |
| C-2 | "[1] threshold = 99.3rd percentile on dump5" (several files) | Two steps: per-signal limit θ_i = mean + 3σ of training error; then Θ = 99.3rd percentile of the **maximum** normalised error on dump5; Θ = 28.2 (§III-D2 p.5, §V-A3 p.8) | Stands, incomplete | Add "of the largest per-signal error ratio" where the rule is described |
| C-3 | "[8] tests its learned baseline only in simulation" (decisions.md 2026-11-23) | E1 uses 13 real OBD-II traces; there PID-Piper reaches AUC 0.87 to 0.88 against CADD 0.90 to 0.92, "a similar TPR as CADD (5–10% difference)" (§7.2.3, Fig. 9 p.10). The collapse we quote is the CarSim E2 setting (Tables 10 to 11) | **Wrong** | "On real traces the LSTM baseline came close to CADD; it failed when simulated road slope and friction changed." |
| C-4 | "[8] recall > 96%, FPR < 0.5%" (project_proposal §5, literature_review table) | Abstract, yes; but < 0.5% needs the 50-sample consecutive-alarm filter (App. B, Fig. 14). Without it FPR is about 4% (Table 7) | Stands, needs its condition | Add "with a 50-sample alarm filter" |
| C-5 | "[3] learns relations among 17 powertrain signals" (project_proposal §5, literature_review) | 10 decoded signals (8 numeric, 2 categorical), 17 input features after one-hot coding (Table 1 p.8). Whole usable session 7,777 rows at 50 ms, about 6.5 min, split in interleaved blocks inside that one session (p.9) | **Imprecise** | "10 decoded powertrain signals (17 input features) from about 6.5 minutes of one HCRL drive" |
| C-6 | "[N2, Table 2]" for the speed–RPM correlation (literature_review, tracker) | Table 2 lists the datasets. Correlation is Table 3 (0.85 normal, −0.013 and 0.33 attacked), k-means Table 4, HMM Table 5. The correlation is one Pearson r per whole log, with no window or threshold | **Wrong locator** | "[N2, Tables 3–5]"; describe it as "a whole-log speed–RPM correlation separates normal from injected logs" |
| C-7 | PIWAD "never tests one placement alone" (gap_analysis G5 and §4 Gap A) | "AE + Phys. feat." in Table VI is physics as inputs only, next to a plain AE and physics only, on the same three datasets. Its λ_p (called β_p in our notes) weights the physics **input channels** inside the reconstruction loss (Eq. 12); it is not a penalty on outputs | **Narrowed** | "PIWAD already compares no physics, physics as inputs, physics only and a fusion on water data (Table VI), with thresholds and fusion weights tuned on labels. No study has the loss-only placement, a label-free score-only fusion, or all placements at one normal-data budget." |
| C-8 | Pasqualetti cited as "Lemma 4.1, Thm 4.3" | Still correct in the re-rendered file | Stands | Update the checksum in `references/README.md` |
| C-9 | Expectation "a full-group attack evades D1, D3 and D5 by construction [N14]" (project_proposal §7, gap_analysis §6, proposal_v3) | Lemma 4.1 covers a check of the relations themselves, so D1. D3 and D5 contain an autoencoder that the attack can still upset. PIWAD's attacker who kept every tank residual at zero was still caught in 100% of step episodes through other channels (Table XIII p.12) | **Overstated** | "evades D1 by construction; evades D2 to D5 only if every channel they see is edited consistently" (see P14) |

Numbers that **stand** as quoted after the full read: [1] F1 ≥ 0.99 for fabrication and masquerade on all but four streams, suspension average F1 0.408, stationary-trained AUC 0.61; CANShield SynCAN masquerade TPR 0.43 to 0.69 and FPR caps 0.1 to 1%; CADD PID-Piper ≤ 30.7% TPR at 3.6% FPR and 66.95% FPR with slope training, App. C.4 partial consistent attack, §8.2 full-scale limit; PIWAD 0.912 / 0.928 / 0.824 / 0.754, input ablation 0 to 1.6 points, λ_p sweep 0.916 to 0.926, labelled thresholds; N5 F1 37.66 → 94.00 with physics in loss and score; N4 PA-F1 0.6687 → 0.7343 with thresholds chosen on the evaluation split; Erba recall 0.68 → 0.12 and the < 95% replay effect; N12 alarm rates ≤ 2.4% at a matched 1%; Xiang 108 blocks/h = 11.1 events/h; ROAD's four "very different" wheel speeds; SAID's thresholds and its blind spot below them; Lazeski's remark that X-CANIDS "may better reflect realistic attack characteristics" (future work, untested).

New facts from the papers that the plan can use:

- **Message periods** ([1] Table II p.6): ESP12 (220h), EMS11 (316h), EMS12 (329h), TCU12 (112h), TCU13 (113h) and SAS11 (2B0h) every 10 ms; WHL_SPD11 (386h) and CLU11 (4F1h) every 20 ms. This answers WP0 item I1 from the source; a check on dump1 is still cheap.
- **[1] tuned its window and sampling interval** by AUC on a test set with attacks (§V-A2, Fig. 7). Its settings are not neutral defaults to copy.
- **Per-signal scoring is standard**: [1] Eqs. 6–7, [4] Algorithm 2 and Fig. 7 (+0.02 to 0.03 AUROC over the plain mean on masquerade), N12 §III-A.
- **Serial dependence limits how far into the tail a validation set can calibrate**: Xiang requires at least 100 calibration blocks, with the block length set by Eq. 9, to resolve a 1% tail (Table 1; "independent" corrected 2026-12-17).

## 4. Problems in the method and plan

Ordered by how much they could distort a result. "Applied" means this review changed the plan and logged it in `decisions.md`; "decide" means the team must choose before WP2 starts. Choices marked "our choice" may change only before test results exist (implementation plan, ground rule).

| # | Problem | Evidence | Fix | Status |
|---|---|---|---|---|
| P1 | **Control attacks are empty.** σ_s = 1.4826 × MAD(signal − 1 s moving mean) is **0** for `TEMP_ENG` (66% of its 1 s deviations are exactly zero; 21 distinct values per drive). Δ = 3, 10, 30 × 0 = 0 | dump1–4, this review | Floor σ_s at the signal's DBC step: `TEMP_ENG` step 0.75 °C gives Δ = 2.25, 7.5, 22.5 °C. PIWAD floors its scales the same way (§IV-A p.4) | Applied |
| P2 | **Edits leave the DBC grid.** The plan clips edits to the legal range but never rounds them. `VS` and `VS_TCU` take whole km/h, `CF_Clu_Vanz` steps of 0.5 km/h, `N` 0.25 rpm, accelerations 0.01. A 0.49 km/h offset on `CF_Clu_Vanz` creates values the real car never sends, which a learned detector can spot without any physics | DBC [2]; Lazeski §3.2–3.4 (detectors learn values absent from normal traffic); Erba §4.4 rounds its forged values | After every edit (single, whole message, group), round to the signal's DBC step, then clip | Applied |
| P11 | **D2 to D4 scored by mean MSE.** A one-signal attack is diluted about 14 times; D1 takes a maximum | [1] Eqs. 6–7; [4] Alg. 2, Fig. 7; N12 §III-A | Score D2 to D4 like [1]: per-channel window error divided by that channel's training limit (mean + 3 SD of its training error), maximum over channels; keep mean MSE as a secondary score | Decided 2026-12-15: per-channel maximum (§6) |
| P12 | **Backbone justified by a misread figure** (C-1). Conv1D was the weakest layer type in [1] Fig. 6 | [1] Fig. 6 p.8 | Keep Conv1D only if a dump5-only check shows its reconstruction error is not far above a small GRU or SepConv1D autoencoder (one seed each, before thresholds are frozen); otherwise switch. Rewrite the justification | Decided 2026-12-15: keep Conv1D, no check; stated as a limitation (§6) |
| P14 | **The full-group test is decided by D2's inputs, not by physics.** D2 to D4 see only the about 14 channels the group attack edits consistently, so their silence is built in. PIWAD's consistent attacker was caught through channels it did not edit | N11 Table XIII; [1] uses 107 signals | Add three context channels from messages the group attacker does not control (`SAS_Angle` in SAS11; `TPS` and `BRAKE_ACT` in EMS12; all vary on dump1, checked), never attacked; or keep the inputs and state the limit in RQ4. Not `TQI`: it shares EMS11 with `N` and `VS` | Decided 2026-12-15: add the three channels (§6) |
| P4 | **The 99.9th percentile is past what dump5 can resolve.** dump5 is 1,336 s, about 13,350 overlapping 1 s windows; the top 0.1% is about 13 windows, likely one or two driving events. With serial dependence, a 0.1% tail needs on the order of 1,000 independent blocks | Xiang Eq. 9; dump5 length | Keep 99.9 and report the block-bootstrap interval of τ and of the realised false alarms per hour (already planned), or move the primary budget to 99.5 (Erba's level) and keep 99.9 as a sensitivity check | Decided 2026-12-15: keep 99.9 with intervals (§6) |
| P3 | **RQ3 compares D1 with "the best of D2 to D5"**, a comparator picked after seeing test results | implementation_plan §6.2 | Name the comparator now: D1 vs D5 (the fused detector that contains it), or D1 vs each of D2 to D5 with Holm's correction | Decided 2026-12-15: D1 vs D5 (§6) |
| P13 | **Gap A is narrower** than written (C-7) | N11 Table VI | Reword Gap A and the contribution; the loss-only arm and the one-budget rule carry the novelty | Applied (wording) |
| P5 | **dump7 cannot test D1.** D1 is masked below 5 km/h and dump7 never exceeds 2.1 km/h, so D1 and the D1 half of D5 are silent there by construction | decisions 2026-11-16 | Report dump7 false alarms for D2 to D4 only, and say why | Applied (reporting rule) |
| P6 | **D1 and the window detectors run on different clocks.** D1 is a row-level 1 s trailing mean; D2 to D4 score a window every 0.1 s. D5 needs both at the same instants | implementation_plan WP4, WP6 | Sample D1 at window end times, every 0.1 s | Applied (spec) |
| P10 | **Chance hits.** An alarm within 13 s of an attack counts as a hit; at a few false alarms per hour some hits are luck | §6.1 hit rule | Report the chance-hit rate, false alarms per hour × 13 s / 3,600 s, next to detection | Applied (reporting rule) |
| P9 | **Group attack vs a slope term.** If R2 gains a `SLOPE_TCU` term, scaling `LONG_ACCEL` by f breaks it (the gravity part should not scale) | CADD §2.2 (θ from a_X − dv/dt) | If R2 keeps a slope term, leave the gravity part unscaled in the group attack; T2.6 checks it | Applied (note in WP3) |
| P15 | **Holm and a bootstrap CI together** are not specified (Holm adjusts p-values, the rule uses a CI) | §6.2 | Use Holm-adjusted bootstrap p-values, or 98.3% intervals (Bonferroni, three contrasts) | Applied (spec) |
| P8 | **dump6 already looks harder for R3 and R4** (first-look r 0.75 and 0.77 vs 0.88 to 0.91 elsewhere). Seen before the split rule, not used for any choice | signal_check.md | Pre-state: if R3 is kept, D1 may exceed its dump5 false-alarm budget on dump6. Report, never move τ | Applied (expectation) |
| P7 | **Stale status.** README and implementation_plan §3 say there is no `data/` folder; it has been here since 2026-12-03 | decisions 2026-12-03 | Update both | Applied |

## 5. Novelty after this review

- **Gap A (placement).** Narrowed again (C-7). What is new, within what we read: the loss-only placement (D4) next to inputs (D3) and a label-free score fusion (D5), on one backbone, data, seeds and normal-data budget, in vehicles. The PIWAD result that input-only physics beat a plain autoencoder (0.754 → 0.824) is the expectation D3 tests.
- **Gap B (explicit vehicle equations on public real-car CAN).** Unchanged. Still at risk from N13 (Seyedin & Becker, ETFA 2026, on X-CANIDS) and Gao et al. (KBS 2025), both unread. These remain the first two items of the verification queue.
- **Gap C (consistent attacker on recorded CAN).** Unchanged. CADD's App. C.4 attack runs on CarSim data built from real profiles, not on recorded data. P14 decides whether the result says something about physics or only about which channels D2 sees.

## 6. Decisions the team needs to make

Recommended answers first. Each one changes `implementation_plan.md` and gets a `decisions.md` entry; all must be made before WP2.

**Decided 2026-12-15** (`decisions.md`): 1 per-channel maximum; 2 keep the 99.9th percentile with intervals; 3 D1 vs D5; 4 add the three context channels; 5 keep Conv1D **without** the GRU check (the team chose this against the recommendation; the paper states it as a limitation). Also decided: present the work as a comparison study, and read Gao et al. and N13 before coding.

1. **D2 to D4 score (P11):** per-channel maximum as in [1] (recommended), or keep mean MSE.
2. **Primary false-alarm budget (P4):** keep the 99.9th percentile with intervals reported (recommended, the plan already budgets for it), or 99.5th as primary.
3. **RQ3 comparator (P3):** D1 vs D5 (recommended: the question "is physics alone enough" is about whether fusing learning on top adds anything), or D1 vs each detector with Holm.
4. **D2 inputs (P14):** add three untouched context channels (recommended), or keep the about 14 channels and narrow the RQ4 claim.
5. **Backbone (P12):** a one-seed dump5 check of Conv1D against a small GRU before WP5 (recommended), or keep Conv1D on cost alone.

## 7. Limits of this review

One reader, no second check. [13] could not be re-read on this machine. N13, Gao et al., [15], [16], N1 and N9 are still not read in full. Fig. 6 of [1] was read from the rendered page, so the end values are approximate; the ranking is clear. σ_s used a centred 1 s moving mean; the plan does not say centred or trailing (a trailing mean gives slightly larger values; the zero for `TEMP_ENG` does not change).
