# Literature tracker

**Current register, updated 2026-11-30 after the full-text gap analysis.** How the papers were chosen: the systematic screen of 136 abstracts ([screening/literature_screening_record.md](screening/literature_screening_record.md), 2026-11-23). What they show: [gap_analysis/gap_analysis.md](gap_analysis/gap_analysis.md) and the evidence notes in [gap_analysis/extractions/](gap_analysis/extractions/). A machine-readable copy of the register is in [literature_tracker.csv](literature_tracker.csv). Local PDFs, download links and checksums: [../references/README.md](../references/README.md).

**IDs.** Original sources keep their numbers [1]–[16]; retired numbers ([9], [10], [12]) are not reused. N1–N10 were added by the screen (2026-11-23) and N11–N14 by the gap analysis (2026-11-30).

**How to use this file.** Update a row when its read level changes or a number is re-checked. Log changes to the core set in `decisions.md`.

| Read level | Meaning |
|---|---|
| FULL | Whole text read, locators recorded (gap analysis 2026-11-30, or earlier for [13]) |
| FULL* | Read in a stated close substitute (arXiv or accepted version, dissertation chapter) |
| ABS | Abstract only (paywalled or blocked) |

**Limits.** One AI reader per group; no second reader. "Scopus" below is a judgement about the venue, not a Scopus check. Citation counts: OA = OpenAlex, S2 = Semantic Scholar, retrieved 2026-11-23.

---

## 1. Core set (24 papers + 1 data file)

| ID | Group | Short citation | Venue · year | Peer reviewed / Scopus (venue) | Citations | Read | Role in our paper | RQs |
|---|---|---|---|---|---|---|---|---|
| [1] | a Dataset & learned | Jeong et al., X-CANIDS · [doi](https://doi.org/10.1109/TVT.2023.3327275) | IEEE TVT 73(3):3230–3246, 2024 | Yes / journal | OA 89, S2 68 | FULL* (arXiv v3 = accepted) | Dataset; split; 99.3rd-pct normal threshold; FC autoencoder weaker than BiLSTM | RQ1 |
| [2] | a | commaai/opendbc `hyundai_2015_ccan.dbc` | GitHub | Data file | n/a | File checked | Signal names, units | all |
| [3] | a | Rahman, Salek, Chowdhury, digital-twin IDS | arXiv:2608.17093, 2026 | **No (preprint)** | 0 | FULL | Learned "physical relationships" on the public HCRL Hyundai log; 3σ threshold; FPR 17.5–39.6% | RQ1 |
| [4] | a | Shahriar et al., CANShield · [doi](https://doi.org/10.1109/JIOT.2023.3303271) | IEEE IoT-J 10(24):22111–22127, 2023 | Yes / journal | OA 98, S2 79 | FULL* (arXiv v4) | Convolutional autoencoder family for D2; FPR-capped thresholds | RQ1 |
| N1 | a | Kang et al., CANival · [doi](https://doi.org/10.1016/j.vehcom.2024.100845) | Veh. Commun. 50:100845, 2024 | Yes / journal | OA 55 | ABS + public code | X-CANIDS numbers; same split as [1] | RQ1 |
| N13 | a | Seyedin & Becker, temporal GNN on CAN sensor data · [doi](https://doi.org/10.1109/etfa68377.2026.11725043) | IEEE ETFA 2026 | Yes / proceedings | 0 | ABS | Only other 2026 learner on X-CANIDS; learned graph-smoothness loss | gap B |
| [7] | b Physics-only | Xue et al., SAID | USENIX Security 2022, pp. 1921–1938 | Yes / uncertain | S2 24 | FULL | Physics rules; misses sub-threshold injections | RQ3 |
| [8] | b | Chen, Shin, Dadras, CADD · [doi](https://doi.org/10.1145/3678890.3678895) | RAID 2024 | Yes / likely | S2 8 | FULL | Physics vs LSTM under shift; partial consistent attacker (App. C.4) | RQ1, RQ3, RQ4 |
| N2 | b | Ben Othmane et al. · [doi](https://doi.org/10.1109/TDSC.2020.2990192) | IEEE TDSC, 2020 | Yes / journal | not checked | FULL* (OSTI) | Speed–RPM correlation vs k-means/HMM on a real van | RQ3 |
| [14] | b | Wasicek et al., CAID | escar USA 2017 (secondary reference) | Probably / probably not | S2 51 | FULL (author PDF) | Physics proposed, autoencoder implemented | background |
| [13] | c Physics + learning | Philip et al., PI-LSTM · [doi](https://doi.org/10.1109/ISI69914.2026.11685836) | IEEE ISI 2026, pp. 144–149 | Yes / likely | 0 | FULL | Closest in vehicles; physics in loss and score | RQ1, RQ2 |
| [15] | c | Guo, Ye, Yang · [doi](https://doi.org/10.1109/TTE.2020.3044524) | IEEE TTE 7(3):2010–2022, 2021 | Yes / journal | OA 71, S2 51 | ABS (paywalled) | Physics as inputs, EV HIL | RQ2 |
| [16] | c | Vyas, Padisala, Dey · [doi](https://doi.org/10.23919/ACC55779.2023.10155846) | ACC 2023, pp. 4537–4542 | Yes / likely | OA 12, S2 9 | ABS (paywalled) | Physics in the loss (PINN), simulation | RQ2 |
| N3 | c | van Wyk et al. · [doi](https://doi.org/10.1109/TITS.2019.2906038) | IEEE T-ITS 21(3):1264–1276, 2020 | Yes / journal | OA 413, S2 304 | FULL* (dissertation chapter) | CNN vs Kalman vs cascade on real Safety Pilot data | RQ1, RQ3 |
| N4 | c | Chahine & Noura · [doi](https://doi.org/10.3390/fi18060308) | Future Internet 18(6):308, 2026 | Yes / believed | OA 3 | FULL | Physics as inputs, same detector (USAD) | RQ2 |
| N5 | c | Zideh & Solanki · [doi](https://doi.org/10.1016/j.segan.2025.102022) | SEGAN 44:102022, 2025 | Yes / journal | OA 30, S2 14 | FULL* (arXiv v1) | Physics loss on reconstructed signals (as D4), but also in score | RQ2 |
| N11 | c | Hussain et al., PIWAD · [doi](https://doi.org/10.1109/JIOT.2026.3745593) | IEEE IoT-J, 2026 | Yes / journal | not checked | FULL* (author-accepted) | **Closest design:** physics-only, AE, AE + physics features, fusion, 10 seeds; adaptive attackers | RQ1–RQ4 |
| N6 | d Evaluation | Verma et al., ROAD · [doi](https://doi.org/10.1371/journal.pone.0296879) | PLOS ONE 19(1):e0296879, 2024 | Yes / journal | OA 180 | FULL | Dataset critique; inconsistent four-wheel attack | protocol |
| N7 | e Consistent attacks | Erba et al. · [doi](https://doi.org/10.1145/3427228.3427660) | ACSAC 2020 | Yes / likely | OA 125 | FULL* (arXiv) | Constrained concealment; partial-feature replay | RQ4 |
| N8 | e | Urbina et al. · [doi](https://doi.org/10.1145/2976749.2978388) | ACM CCS 2016 (seminal) | Yes / proceedings | OA 459 | FULL* (NIST copy) | Equal false-alarm comparison; stealthy attacker; CUSUM | RQ4, protocol |
| N12 | e | Mairaj ud din & Ahmed | arXiv:2611.20293, 2026 | **No (preprint)** | 0 | FULL | Stealthy attacker evades five learned CAN IDSs at matched 1% (simulation) | RQ4 |
| N14 | e | Pasqualetti, Dörfler, Bullo · [doi](https://doi.org/10.1109/TAC.2013.2266831) | IEEE TAC 58(11), 2013 (seminal) | Yes / journal | OA 2,425 | FULL* (arXiv Part I) | Undetectable-attack theory | RQ4 |
| N9 | f Survey & threat | Rajapaksha et al. · [doi](https://doi.org/10.1145/3570954) | ACM Computing Surveys, 2023 | Yes / journal | OA 317 | ABS (blocked) | Introduction framing only; no section claims yet | intro |
| [11] | f | Koscher et al. · [doi](https://doi.org/10.1109/SP.2010.34) | IEEE S&P 2010 (seminal) | Yes / likely | OA 2,263 | ABS | Threat model | intro |
| N10 | f | Checkoway et al. | USENIX Security 2011 (seminal) | Yes / unknown | OA 1,984 | ABS | Remote compromise is feasible (replaces [12]) | intro |

## 2. Reserve list (cite only if a specific sentence needs it)

| ID | Paper | Read | Why reserve |
|---|---|---|---|
| [5] | Ganesan, Rao, Shin, SAE 2017 (seminal) | ABS+ | Origin of "natural redundancy"; covered by [8], EVAD |
| [6] | Moriano et al., JISA 98:104392, 2026 | KEY (arXiv) | Masquerade motivation covered elsewhere; cite the JISA version if used |
| [17] | Zhao et al., PSEAD, Electronics 2024 | ABS | "Physical semantics" ≠ physics; CAN-FD |
| — | EVAD, Guo et al., IEEE TVT 68(6):5618–5628, 2019 | FULL* (accepted manuscript) | Physics picks sensor pairs; correlation detector; CADD's baseline |
| — | Eslami, Yu, Pirani, arXiv:2604.15996, 2026 | FULL | Covert attacks consistent with the single-track model (CarSim, theory) |
| — | SAVIOR, Quinonez et al., USENIX Security 2020 | FULL | Worst-case stealthy attacker vs physics detector (stealthy attacks on the drone; the rover only in ROC and camera-bias tests) |
| — | Xiang et al., Electronics 2026 | FULL | Normal-only calibration; 11.1 alarm events per hour; within-recording split pitfall |
| — | Lazeski et al., VehicleSec 2026 (WIP) | FULL | Shortcut learning on easy datasets; X-CANIDS possibly more realistic |
| — | CITA, IoTAIEE 2026 | ABS | Fixed 10⁻³ false-alarm budget for a timing-based CAN IDS |
| — | Luo et al., CA-GCN, IJAT 2025 | ABS + refs | Learned causal signal links; no physics; no overlap |
| — | Gao et al., Knowledge-Based Systems 328:114237, 2025 | Search summaries only | Learned signal-relationship graph; reportedly not X-CANIDS; **must be read** |
| — | LGOVAD, Xu, Zhang, Hou, AEJ 134:308–320, 2025 | ABS | Learned graph ODE on CAN-FD |
| — | Longari et al., arXiv 2506.10620, 2025 (ACM TCPS 2025 per screen) | FULL (2026-12-18; result tables spot-read) | Gradient evasion of six learned CAN IDSs at white, grey and black-box knowledge; average detection drop up to 30.88% (white box, DeepFool), about 10% grey and black (Table 11 p.20). Main prior work for our threat model |
| — | Dash et al., ACSAC 2019 | ABS | Evasion of physics-model IDS (robots) |
| — | Koltai et al., EuroS&PW 2026; Sharmin et al., JCS 2024; Loukas et al., Ad Hoc Netw. 2019 | ABS | Evaluation critique and surveys |

## 3. Removed from the source list

| Old ID | Paper | Reason |
|---|---|---|
| [9] | ATHENA, arXiv:2503.17067 | Preprint only; rule mining on ROAD bits |
| [10] | Senthilkumar & Anbalagan, JESA 2026 | No physical relation in its abstract; indexing only by publisher claim |
| [12] | Miller & Valasek, Black Hat 2015 | White paper; replaced by N10 |

---

## 4. Evidence matrix (core papers read in full)

| | Data | Physics, and where | Threshold rule | Physics-only arm? | Spread over runs | Key result (locator) |
|---|---|---|---|---|---|---|
| [1] | X-CANIDS, real | None | 99.3rd pct, attack-free dump5 | No | not reported | F1 ≥ 0.99 fabrication/masquerade, most streams (Table V) |
| [3] | HCRL Hyundai, real | None (learned) | 3σ calibration | Range rule only | ± over 10 blocks | Detection 44.7–94.6%; FPR 17.5–39.6% (Table 4) |
| [4] | SynCAN, ROAD | None | Percentile, FPR cap 0.1–1% | No | not reported | SynCAN masquerade TPR 0.43–0.69 (Table III) |
| [7] | Sim, testbed, real | Rules | Safety constants | Is one | not reported | FN < 5%, no FP on tested messages (Table 8) |
| [8] | Real traces + CarSim | Fitted physics structure | Training-error margin | Is one, vs EVAD and LSTM | not reported | LSTM < 30.7% TPR at ~4% FPR (§7.3.2) |
| N2 | Real moving van | Speed–RPM correlation (one r per log) | none (no window or threshold) | Is one, vs k-means/HMM | not reported | Correlation separates logs (Table 3); k-means/HMM false alarms (Tables 4–5) |
| [13] | Sim platoon + rig | Loss and score | F1-optimal, labelled | No | not reported | F1 93.86 → 95.74% (Table III) |
| N3 | Real Safety Pilot, injected | Decision cascade | F1-tuned | Yes (Kalman) | 95% CI, 10 runs | Hybrid +0.4 to 2.2 F1 over CNN (Table 1.6, dissertation) |
| N4 | ICS testbed | Inputs | Max PA-F1, evaluation split | MaxZ-only row | single run | PA-F1 0.6687 → 0.7343 (Table 4) |
| N5 | Grid simulation | Loss and score | 3σ rule | No | single run | F1 37.66 → 94.00% (§IV-G) |
| N11 | BATADAL, SWaT, WADI | Input, loss, score, fusion | F1-optimal, labelled | Yes | 10 seeds | Physics-only 0.912 vs fusion 0.928 (Table VI) |
| N7 | WADI, BATADAL | n/a (attack) | 99.5th pct, training | n/a | n/a | Recall 0.68 → 0.12 (abstract) |
| N12 | Simulated lane keeping | n/a (attack) | Matched 1% | n/a | n/a | Attack alarm rates ≤ 2.4% (abstract, Table III) |

## 5. Gap coverage after full-text reading

| Gap point | Status | Evidence |
|---|---|---|
| Placement (inputs vs loss vs score, each alone, one detector) | **Not found — main gap** | Separate: [15], N4 (inputs); [16], N5 (loss); [13], N11 (score/fusion). Mixed: [13], N5, N11 |
| Explicit vehicle equations in a learner on public real-car CAN | **Not found (narrowed)** | Learned relations only: [3] (HCRL), N13 (X-CANIDS) |
| Consistent attacker on recorded CAN vs physics-informed detectors | **Not found (narrowed)** | Exists in ICS (N7), simulation (N12, Eslami), partly [8] App. C.4 |
| Physics-only baseline alongside learners | **Exists** | [8], N3, N11 |
| Normal-data threshold at a fixed budget | **Exists** | [1], N1 (code), Xiang, CITA, N8 |
| R3 in an attack detector | Not found (minor) | None of [1], [4], [7], [8], N1, N2, EVAD, [14] |

## 6. Attack-name crosswalk

| Our name | [13] | [3] / [4] | Other |
|---|---|---|---|
| Offset | Bias | — | CADD offsets 0.05–0.30 g [8] |
| Drift | Ramp | Continuous | SynCAN |
| Freeze | Freeze | Plateau | SynCAN |
| Replay | Replay | Playback | [1]; EVAD; N7 |
| Whole message | — | — | ROAD correlated-signal attack (inconsistent values) [N6] |
| Full group | Scaling (all related signals) | — | Constrained concealment [N7] |
| Partial group | — | — | Replay of < 95% of features [N7 §5.5]; [8] App. C.4 |

## 7. Verification queue

| # | Item | Why | Status |
|---|---|---|---|
| 1 | Gao et al., KBS 2025, through a library | Last unread novelty risk on learned signal relations | Open; moved before coding (WP0 I11), 2026-12-15 |
| 2 | N13 Seyedin & Becker full text | Only other learner on X-CANIDS; closest loss-side prior | Open; moved before coding (WP0 I12), 2026-12-15 |
| 3 | N9 Rajapaksha survey in a browser | Needed before citing any section | Open |
| 4 | N3 journal version vs dissertation table values | Values came from a scrambled PDF layer | Open |
| 5 | CITA calibration data and level | Abstract only | Open |
| 6 | [15], [16] full text through a library | Paywalled; abstract-level only | Open |
| 7 | One IEEE Xplore / Scopus search with the gap-analysis terms | Field-wide novelty unverified | Open (before Stage 4) |
| 8 | Metadata: N1 authors; N2 volume and year; [14] venue | Citations | Open |
| 9 | N14 arXiv file re-rendered (new SHA-256 `17792ea1bc1e`); Lemma 4.1 and Thm 4.3 numbers unchanged | Locators | Checked 2026-12-14 |

## 8. Change log

| Date | Change |
|---|---|
| 2026-11-23 | Tracker created from the 17 project sources; [13] rechecked against the local PDF. |
| 2026-11-23 | Systematic screen of 136 abstracts. Core reset to 20 papers + DBC; [9], [10] dropped, [12] replaced by N10, [5], [6], [17] to reserve. |
| 2026-11-30 | Full-text gap analysis: 22 papers read in full or close substitute, 10 by abstract. Added to core: N11 PIWAD (from reserve), N12 Mairaj ud din & Ahmed (new), N13 Seyedin & Becker (new), N14 Pasqualetti et al. (from reserve). Read levels updated. Confirmed [3] uses the HCRL log, not X-CANIDS. Gap coverage rewritten. |
| 2026-12-14 | Full-text review ([full_text_review_2026-12-14.md](full_text_review_2026-12-14.md)): 15 papers re-read in full. Corrected: [1] Fig. 6 (Conv1D, not fully connected, weakest); [3] uses 10 signals from about 6.5 min; [8] FPR < 0.5% needs a 50-sample filter and its LSTM baseline was also run on real traces; N2 locator Tables 3–5; N11 Table VI already compares physics inputs alone with no physics. |
| 2026-12-17 | Gap reassessment ([gap_reassessment_2026-12-17.md](gap_reassessment_2026-12-17.md)): 23 held papers reviewed; N3 is not physics; framing changed to an attacker-knowledge ladder (approved). |
| 2026-12-18 | Longari et al. read in full and moved to reserve as FULL; [13] restored to `references/pdf/`, its numbers re-checked (F1 95.74%, p.1). |
| 2026-11-30 | Downloaded the open-access copies of the core and five reserve papers to `references/pdf/` (not in Git; manifest in `references/README.md`). 25 of 30 held; N1 and N9 need a browser; N13, [15], [16] closed. |
