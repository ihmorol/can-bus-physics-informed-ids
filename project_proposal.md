# Where Should Physics Go? Physics-Informed Intrusion Detection on Real-Car CAN Data

**CSE 4531 Computer Security, UIU. Project understanding and proposal source. Revised 2026-11-30 after the full-text gap analysis.**

Use this file to understand the project and to pull material for the proposal, the Stage 2 update and the paper. The step-by-step work, code design, tests and analysis plan are in [implementation_plan.md](implementation_plan.md). Terms are explained in [glossary.md](glossary.md). Why the scope changed: [research/gap_analysis/gap_analysis.md](research/gap_analysis/gap_analysis.md) and `decisions.md` (2026-11-30).

Every statement about other people's work carries a source ID from section 13, and section 13 says how far each source was read. Nothing here is an experimental result of ours; no detector has been built yet.

---

## 1. The project in three sentences

Attackers who can send messages on a car's internal network can change values such as wheel speed while keeping message timing normal. A car's signals are tied together by physics, so a false value should break those ties, and several earlier studies have added such physics to learned detectors, but each puts the physics in a different place. On public recordings from a real car, we compare the main places physics can go (extra inputs, a training penalty, or a separate check fused with the detector) against a physics-only and a data-only detector, all at one false-alarm budget fixed on normal driving. We test each placement against attackers who know more at each step, up to one who knows the physics and the detector's threshold, and measure how large an attack each placement lets stay hidden.

## 2. Background (plain words)

- **CAN bus.** The network that lets a car's control units (engine, brakes, gearbox) exchange short messages. Messages are not authenticated: a receiver cannot tell who sent one.
- **Signal.** A physical value packed inside a message, for example wheel speed in km/h. A decoding file (DBC) says where each signal sits [1][2].
- **IDS.** Intrusion detection system: software that watches the traffic and raises an alarm on suspected attacks.
- **Attack types** as defined by our dataset's authors [1]: *fuzzing*, *fabrication*, *suspension*, *masquerade* (a unit is silenced and its messages are replaced), *replay*.
- **Physics-informed.** The detector is given known physical relations between signals instead of having to discover every pattern from data.
- **Placement.** Where the physics enters a learned detector: as extra input features, as a penalty in the training loss, or as a separate score combined with the detector's own score.

**Threat model (our assumption; revised 2026-12-17, see `research/gap_reassessment_2026-12-17.md`).**

- **Access.** The attacker can already send frames on the bus, for example through a compromised connected device [11][N10]. How access is gained is not modelled.
- **Capability.** The attacker reads every signal live, can silence one control unit and send false values in its place with normal timing (masquerade [1]; [11] Table V).
- **Defender.** Sees only decoded signal values on the receiving side. Thresholds are frozen before test.
- **Knowledge levels** (each attack is labelled with the least the attacker must know to build it):
  - L0: nothing about the car's physics. Single-signal offset, drift, freeze, replay.
  - L1: the message layout (DBC). Whole-message edit.
  - L2: which signals are related. Partial-group edit (one related signal left alone).
  - L3: the relations R1 to R5 and their constants. Full-group consistent edit.
  - L4: the detector's score and its frozen threshold (query access). The largest attack size that raises no alarm, found by bisection, as in Urbina [N8] and SAVIOR.
- **Out of scope:** physical tampering with sensors or wires, timing-only attacks, gateway and access routes, gradient-based evasion of the networks, and changing the detector itself.

## 3. Motivation

- Detectors that look only at message timing or ID order cannot see an attack that keeps timing normal and changes only values [1, p.16][4][3]. Value-based detection is needed, though not sufficient for every attack type: [1]'s value-based detector is weak on suspension (average F1 0.408, p.9).
- Explicit physics helps detection in several domains: physics raised F1 from 93.86% to 95.74% on simulated platoons [13]; a physics-loss autoencoder reached F1 94.00 vs 37.66 without it on a power grid [N5]; physics features raised USAD's PA-F1 from 0.6687 to 0.7343 in industrial control [N4].
- But each study puts the physics in a different place, and the two that mix placements cannot separate their effects ([13] uses physics in both loss and score; so does [N5]). The closest design, in water systems [N11], compares a plain autoencoder (F1 0.754), the same with physics features as inputs (0.824), physics only (0.912) and a fusion (0.928) on one dataset, with thresholds tuned on attack labels. It has no loss-only arm: its loss weight only weights the physics input channels, and changing it moves F1 by no more than its seed spread. It argues that a training-time penalty cannot act on tampered inputs at test time.
- On real-car CAN data, learned detectors use relations they learn from data, not explicit equations ([3] on the HCRL Hyundai log; [N13] on X-CANIDS). Learned detectors also degrade when test conditions differ from training ([1, p.11]; [8, §7.3.2]).
- So a designer who wants to add physics to a CAN detector has no evidence on where to put it.

## 4. Problem statement

> On decoded CAN signals from a real car, detect value-tampering attacks at a false-alarm budget fixed on normal driving, and determine whether adding explicit physical relations to a learned detector improves detection, and which placement of the physics (inputs, training penalty, fused score) works best.

## 5. Related work

Grouped by what each line of work gives us. Read levels are in section 13.

| ID | Work | What it does | What it leaves open for us |
|---|---|---|---|
| [1] | X-CANIDS (IEEE TVT 2024) | BiLSTM autoencoder on 107 decoded signals of a 2017 Hyundai Sonata; threshold = 99.3rd percentile on attack-free validation dump5; F1 ≥ 0.99 for fabrication and masquerade on most streams. Published the dataset we use | No physics. Found a fully connected autoencoder worse than BiLSTM (p.7). Its train/validation/test split (dump1–4 / dump5 / dump6) is the one we adopt |
| N1 | CANival (Veh. Commun. 2024) | Timing + signal analyzers on X-CANIDS: TPR 0.960, TNR 0.997 | No physics; numeric anchor on our dataset. Abstract and code only |
| [4] | CANShield (IEEE IoT-J 2023) | Ensemble of CNN autoencoders on signals; thresholds capped at 0.1–1% FPR | No analytical model ("we use a data-driven approach", §IV-C). Backbone family we adopt |
| [3] | Digital twin IDS (arXiv 2026, preprint) | LSTM learns relations among 10 decoded powertrain signals (17 input features) from about 6.5 min of the public HCRL Car-Hacking Hyundai log; 3σ threshold; FPR 17.5–39.6% | Learned, not explicit, relations; no physics-only or data-only comparison; one short drive split inside itself |
| N13 | Seyedin & Becker (IEEE ETFA 2026) | Temporal graph network on X-CANIDS with a learned graph-smoothness loss | Closest learner on our dataset; learned prior, not physics. Abstract only |
| [7] | SAID (USENIX Sec 2022) | Rejects injected commands whose predicted roll, yaw or acceleration crosses safety limits | Physics only; misses gradual injections below its limits (§3.2) |
| [8] | CADD (RAID 2024) | Physics-structured longitudinal models with fitted coefficients; recall > 96%, FPR < 0.5% with a 50-sample alarm filter (about 4% without); the LSTM baseline was close to CADD on 13 real traces (AUC 0.87–0.88 vs 0.90–0.92) but fell below 30.7% TPR at ~4% FPR when simulated roads changed | No physics-informed learner; partial consistent attacker in App. C.4; cannot detect full-scale manipulation (§8.2) |
| N2 | Ben Othmane et al. (IEEE TDSC 2020) | Speed–RPM correlation vs k-means and HMM on a real moving van | Crude R5; no learned physics |
| [14] | CAID (escar USA 2017, venue unconfirmed) | Proposes physical reference models; implements an autoencoder on a chip-tuned car | Physics proposed, not implemented |
| N3 | van Wyk et al. (IEEE T-ITS 2020) | CNN, Kalman filter and CNN + Kalman hybrid on real Safety Pilot data with injected anomalies; hybrid best | Three signals, supervised CNN, F1-tuned thresholds |
| [13] | Philip et al. (IEEE ISI 2026) | **Closest in vehicles.** LSTM vs PI-LSTM on simulated platoons; physics in loss and score | Simulated data; F1-optimal threshold with attack labels; placements mixed |
| [16] | Vyas et al. (ACC 2023) | PINN for platoon attack detection (simulation) | Abstract only |
| [15] | Guo, Ye, Yang (IEEE TTE 2021) | Physics-guided features for EV attack detection (HIL) | Abstract only |
| N11 | PIWAD (IEEE IoT-J 2026) | **Closest design.** Water systems: physics-only, autoencoder, autoencoder + physics features and fusion, 10 seeds; physics-only F1 0.912 vs fusion 0.928 (BATADAL) | Not vehicles; thresholds and fusion weights tuned with labels; no loss-only arm |
| N4 | Chahine & Noura (Future Internet 2026) | Same detector (USAD) with physics features vs raw | ICS; single run |
| N5 | Zideh & Solanki (SEGAN 2025) | Convolutional autoencoder with vs without a physics loss | Power grid; physics also in the score |
| N6 | ROAD (PLOS ONE 2024) | Dataset guide; public attacks "too easily detectable" | Its four-wheel-speed attack is inconsistent, not consistent |
| N7 | Erba et al. (ACSAC 2020) | Constrained concealment attack on autoencoder detectors in ICS: recall 0.68 → 0.12 editing 4 of 82 sensors | Not vehicles |
| N12 | Mairaj ud din & Ahmed (arXiv 2026, preprint) | Data-driven stealthy attacker evades five learned CAN IDSs at a matched 1% false-alarm rate (simulation) | Single channel; simulated; detectors data-only |
| N8 | Urbina et al. (ACM CCS 2016) | Evaluate physics detectors against stealthy attackers at a fixed false-alarm bound | ICS |
| N14 | Pasqualetti et al. (IEEE TAC 2013) | An attack is undetectable iff its output matches some normal operating condition | Linear-system theory; our grounding for RQ4 |

## 6. The gap (revised 2026-11-30)

**What is already done, so we must not claim it** (full texts read):

- Physics-based detection for cars [7][8] and physics combined with learning for vehicles [13][15][16] and other plants [N4][N5][N11]. ([N3] was listed here until 2026-12-17: its Kalman filter uses single values per sensor and no vehicle equation, Ch. 1 PDF p.33, so it is a learned plus statistical cascade, not physics.)
- A physics-only detector compared with learned detectors in one study: [8] (cars), [N11] (water).
- Attackers who know the detector and its threshold, measured by the largest hidden attack: Urbina [N8] (ICS) and SAVIOR (drones), both against physics-only detectors.
- Thresholds fixed on attack-free data at a set budget: [1] (99.3rd percentile on dump5), CANival, and timing-based CAN detectors; Urbina [N8] in ICS.
- Attackers who keep correlations or physics consistent: [N7] (ICS), [N12] (simulated vehicle, data-only CAN IDSs), [8] App. C.4 (partial).

**What we did not find** (22 papers in full text, 10 by abstract; bounded, not a systematic review of every database):

1. **Placement (main gap).** No comparison of physics as inputs vs as a training penalty vs as a fused score, each alone, inside one detector family at one false-alarm budget. [N11] comes closest: it compares no physics, physics as inputs, physics only and a fusion (Table VI), but has no loss-only arm, its fusion also carries physics inputs, and its thresholds use attack labels. [13] and [N5] mix loss and score, so their effects cannot be split. (Narrowed 2026-12-14 after the full-text review.)
2. **Explicit vehicle equations on public real-car CAN.** No learned detector with hand-written vehicle relations on X-CANIDS or another public real-car decoded dataset. Real-car learners use learned relations ([3], [N13]).
3. **Consistent attacker on recorded CAN data.** No attacker that edits a whole relation group in recorded CAN data, tested against physics-only, data-only and physics-informed detectors.
4. **Attacker cost of each placement (added 2026-12-17).** No study measures how much knowledge, how many edited signals and how large a hidden attack each placement of physics leaves to the attacker. Urbina [N8] and SAVIOR do this for physics-only detectors outside CAN.

Gap 2 is the setting of the study, not a claim: ATHENA (screened, not read in full) already joins vehicle physics knowledge with rules mined from real-car CAN.

**So the project is** a security comparison of where physics should go in an autoencoder CAN detector, against attackers who know more at each step (L0 to L4), on public real-car data, at one false-alarm budget fixed on normal driving. The physics-only baseline and the normal-data threshold are part of the method, not the contribution.

## 7. Research questions

- **RQ1 (with vs without).** At the same false-alarm budget, does any physics placement (D3, D4, D5) detect more signal-tampering attacks than the data-only detector D2?
- **RQ2 (placement).** Which placement gains most: physics as inputs (D3), as a training penalty (D4) or as a fused score (D5), and on which attacks?
- **RQ3 (physics only).** Does the physics-only detector D1 do as well as D5, which adds the autoencoder on top of it? (Comparator fixed on 2026-12-15, before any result.)
- **RQ4 (attacker level).** Which attacker level (L0 to L3) evades each placement at the frozen budget, and why?
- **RQ5 (hidden attack size).** Against an attacker who knows the detector's score and threshold (L4), how large a manipulation stays hidden under each placement? (RQ4 reworded and RQ5 added 2026-12-17, before any result.)

**Expectations from the literature** (written down now so the paper can report whether they held; "no gain" is an acceptable outcome):

- D1 is strong on single-signal edits of related signals ([N11]: physics-only nearly matched fusion; [8]).
- D4 adds little, because a training penalty does not act on tampered inputs at test time ([N11]'s argument).
- A full-group attack evades D1 by construction [N14]; it evades D2 to D5 only if every channel they see is edited consistently ([N11] caught a consistent attacker through channels it left alone, Table XIII). A partial-group attack does not evade D1 [N7][8].
- At L4, a better model leaves the attacker a smaller hidden attack, but never none ([N8] §4; SAVIOR §6). We expect D1 and D5 to allow the smallest hidden offsets on signals R1 to R5 cover, and no detector to stop L3.

## 8. Scope

**In scope**

- One public dataset from one real car [1]; decoded signals only.
- Signal-level tampering (values changed, timing unchanged).
- Five small detectors compared on identical inputs, seeds and false-alarm budget.
- Offline analysis in Python on a normal laptop (CPU only).

**Out of scope**

- Hardware, simulators, real-vehicle tests, real-time deployment.
- Timing-based attacks as a research target (run once as a side check only).
- Strict equation-solving PINNs, new neural architectures, recurrent backbones (extension only).
- Platoon or vehicle-to-vehicle security; other car models.
- Testing whether physics helps more under distribution shift (we have one car and cannot vary conditions in a controlled way).

## 9. Data

**X-CANIDS dataset** [1], IEEE DataPort (doi 10.21227/epsj-y384), free account required. **Checked by us (16 Nov 2026):**

- Hyundai LF Sonata 2017; 7 recordings, 688 decoded signals each, exact 5 ms grid, no gaps in the signals we need.
- dump1 to dump6 are driving (about 171 min in total); dump7 is idling.
- Built-in attacks exist only for dump6 (seconds 480 to 1440). On the wheel-speed message, masquerade and fabrication flip values between 0 and 511.97 km/h, so they are trivially detectable; [1] reports F1 ≥ 0.99 for those types on most streams (Table V). Our main test uses our own edits.
- **Split (adopted 2026-11-30, the same as [1] and CANival):** train dump1 to dump4, validation dump5, test dump6. dump7 is an extra false-alarm check.

**Physical relations** (signal names from [2]; kept or dropped on validation data only):

| ID | Relation | Signals | First look (not a result) |
|---|---|---|---|
| R1 | Four wheel speeds agree with vehicle speed from three other units | `WHL_SPD_FL/FR/RL/RR`, `CF_Clu_Vanz`, `VS`, `VS_TCU` | r ≥ 0.999 |
| R2 | Rate of change of speed matches forward acceleration | wheel speeds, `LONG_ACCEL` (slope correction `SLOPE_TCU` optional) | r 0.90–0.92 |
| R3 | Turning rate matches the rear-wheel speed difference | `YAW_RATE`, `WHL_SPD_RL`, `WHL_SPD_RR` | r 0.75–0.91 |
| R4 | Sideways acceleration = speed × turning rate | `LAT_ACCEL`, speed, `YAW_RATE` | r 0.77–0.87 |
| R5 | Engine speed ÷ road speed is constant within a gear | `N`, speed, `CF_Tcu_TarGr` | narrow in gears 3–7 |
| R6 | Steering angle vs turning rate (single-track model) | `SAS_Angle`, speed, `YAW_RATE` | **extension only** |

None of the papers we read uses R3 in an attack detector (gap analysis §3.2, G6).

**Gate:** keep a relation if validation R² ≥ 0.8 after masks and its residual shows no unexplained drift. If none is kept, stop and talk to the instructor.

## 10. Method

```
decoded signals ─► split by recording (train 1–4, validation 5, test 6)
                          │
       ┌──────────────────┼────────────────────────┐
       ▼                  ▼                        ▼
 fit relations      train detectors          inject attacks into
 (train), gate      on train, 5 seeds        normal dump6 (fixed seed)
 (validation)             │                        │
       └────────┬─────────┘                        │
                ▼                                  ▼
   freeze one threshold per detector     score, count detections and
   (99.9th pct on normal dump5)          false alarms; compare paired
```

Five detectors, same signals, same 1 s windows:

| | Detector | Physics placement | Answers |
|---|---|---|---|
| D1 | Physics only: largest MAD-scaled residual of the kept relations, averaged over 1 s | Physics is the detector | RQ3 |
| D2 | Data only: small 1D convolutional autoencoder on about 17 signals (the physics signals, `TEMP_ENG`, and three context signals no attack edits: `SAS_Angle`, `TPS`, `BRAKE_ACT`); alarm on its worst signal's reconstruction error, each signal scaled by its normal error level, as in [1] | None | Baseline |
| D3 | D2 with the scaled residuals added as input channels | Inputs | RQ1, RQ2 |
| D4 | D2 with λ × physics penalty in the training loss, computed on the reconstructed signals; scored by reconstruction error only | Training penalty | RQ1, RQ2 |
| D5 | Late fusion: max(D1 score ÷ D1 threshold, D2 score ÷ D2 threshold), with its own threshold | Fused score | RQ1, RQ2 |

**Attacks** (edits to normal dump6; timing untouched; the level is the least the attacker must know):

| Attack | Edit | Precedent |
|---|---|---|
| Offset | Add a constant Δ | Bias [13]; CADD offsets [8] |
| Drift | Add an offset growing from 0 to Δ | Ramp [13]; continuous [3][4] |
| Freeze | Hold the value at attack start | Freeze [13]; plateau [3][4] |
| Replay | Copy the target's own earlier values | [1]; [N7] (EVAD splices samples from other trips, a related edit) |
| Whole message | Same edit on all four wheel speeds (`WHL_SPD11`) | ROAD's correlated-signal attack [N6] (inconsistent edit) |
| Full group | Edit every signal in the kept relations so they still hold (speeds, `N`, `LONG_ACCEL`, `YAW_RATE` × f; `LAT_ACCEL` × f²) | [N7]; [N14] theory |
| Partial group | Full group with `VS_TCU` left untouched | [N7] §5.5; [8] App. C.4 |
| Threshold-aware (L4) | For offset and drift on `WHL_SPD_FL`, `CF_Clu_Vanz` and `LONG_ACCEL`: the largest size (up to 30 × noise) that raises no alarm, found by bisection on each detector's frozen threshold | [N8] §4; SAVIOR §3.4 |

Levels: offset, drift, freeze and replay are L0; whole message L1; partial group L2; full group L3; threshold-aware L4.

Sizes: Δ = 3, 10 and 30 × the target's short-term noise (training data), never less than one DBC step; every edited value is rounded to the signal's DBC step. Full and partial group: f ∈ {1.02, 1.05, 1.10}. Targets: `WHL_SPD_FL`, `CF_Clu_Vanz`, `LONG_ACCEL`, `YAW_RATE`, `N`, and the control signal `TEMP_ENG` (no physics partner).

## 11. Evaluation

- **Split by whole recording** (train 1–4, validation 5, test 6). dump6 and everything derived from it are test only.
- **One false-alarm budget for all detectors:** threshold = 99.9th percentile of scores on normal dump5, frozen before any test scoring. This follows [1]'s practice; it is method, not a contribution.
- **Alarm event:** rows above threshold, merged across gaps under 1 s. An alarm that overlaps an attack (or ends within 2 s of it) is a hit.
- **Reported:** detection rate by attack, size, target and attacker level; the largest hidden attack size per detector at L4, in noise units and in physical units (km/h, m/s²), with bootstrap intervals; expected time between false alarms; false alarms per hour on normal dump6 and on idle dump7 (realised rates side by side, since equal budgets on validation may differ on test); AUROC; time to first alarm; spread over 5 seeds.
- **A gain is real** only if the paired bootstrap 95% CI over attack instances excludes zero and the mean gain exceeds the standard deviation across seeds.
- **Side check:** the dataset's own attacks on dump6, scored on the 480–1440 s window, reported separately.

## 12. Risks and how we handle them

| Risk | Evidence | Handling |
|---|---|---|
| A relation fails on this car (slopes, slip, gear changes, standstill) | [8] estimates slope, slip and mass | Masks; gate on validation; drop failures; R1 alone still allows the study |
| The data-only baseline is weak, inflating the physics gain | [1] Fig. 6: BiLSTM best; fully connected and 1D convolutional autoencoders had the highest validation error. [1], [4] and [N12] score per signal and take the maximum | Score D2 to D4 by the per-signal maximum, as in [1] (decided 2026-12-15); report D2's own results in full. The 1D convolutional backbone is kept for CPU cost without a GRU check (team decision 2026-12-15), and the paper states this as a limitation |
| Physics adds nothing, or only within noise | [N11] saw input-ablation changes within seed spread | Report it; RQ2–RQ4 still give results |
| Attack sizes too large or too small to separate detectors | Pilot: 2 km/h offsets on one wheel caught 30/30 | Sizes in units of short-term noise, three levels, fixed before testing |
| Edited recordings are not real attacks | Same limit as [1][3] | State it; the car does not react; no safety claims |
| False-alarm rates differ between validation and test | Distribution shift ([1] p.11) | Report realised false alarms per hour per detector; never move thresholds |
| One car, community DBC | [1] states this limit | No claim about other vehicles |
| An unread paper already did the placement comparison on CAN | Gao et al. (KBS 2025) and [N13] not read in full | Read both in WP0, before any code (decided 2026-12-15); if so, reposition as a replication |

## 13. Sources and how far each was read

Read levels: **FULL** = whole text read (gap analysis, 2026-11-30, or earlier); **ABS** = abstract only. IDs [1]–[17] are the original numbers (retired: [9], [10], [12]); N-numbers were added by the systematic screen (2026-11-23) and the gap analysis (2026-11-30). DOIs and citation counts: [research/literature_tracker.md](research/literature_tracker.md).

| ID | Source | Read level |
|---|---|---|
| [1] | Jeong, Lee, Lee, Kim. "X-CANIDS: Signal-Aware Explainable Intrusion Detection System for CAN-Based In-Vehicle Network." IEEE TVT 73(3):3230–3246, 2024. Dataset doi 10.21227/epsj-y384 | FULL (arXiv v3) |
| [2] | commaai/opendbc, `hyundai_2015_ccan.dbc` | File checked |
| [3] | Rahman, Salek, Chowdhury. "Digital Twin-Based Intrusion Detection for Vehicle Powertrain CAN Bus Systems." arXiv:2608.17093, 2026 (preprint) | FULL |
| [4] | Shahriar et al. "CANShield." IEEE IoT-J 10(24):22111–22127, 2023 | FULL (arXiv v4) |
| [7] | Xue et al. "SAID." USENIX Security 2022 | FULL |
| [8] | Chen, Shin, Dadras. "Context-Aware Anomaly Detection Using Vehicle Dynamics" (CADD). RAID 2024 | FULL |
| [11] | Koscher et al. "Experimental Security Analysis of a Modern Automobile." IEEE S&P 2010 | ABS |
| [13] | Philip, Rajadurai, Devika K. B., Subramanian. "Physics-Informed Temporal Learning for Cyber Attack Detection in Vehicle Platoons." IEEE ISI 2026, pp. 144–149 | FULL |
| [14] | Wasicek, Pesé, Weimerskirch, Burakova, Singh. "Context-aware Intrusion Detection in Automotive Control Systems." escar USA 2017 (venue from a secondary reference) | FULL (author PDF) |
| [15] | Guo, Ye, Yang. "Cyberattack Detection for Electric Vehicles Using Physics-Guided Machine Learning." IEEE TTE 7(3), 2021 | ABS (paywalled) |
| [16] | Vyas, Padisala, Dey. "A Physics-Informed Neural Network Approach Towards Cyber Attack Detection in Vehicle Platoons." ACC 2023 | ABS (paywalled) |
| N1 | Kang et al. "CANival." Vehicular Communications 50:100845, 2024 | ABS + public code |
| N2 | Ben Othmane et al. "On the Performance of Detecting Injection of Fabricated Messages into the CAN Bus." IEEE TDSC, 2020 | FULL (OSTI copy) |
| N3 | van Wyk, Wang, Khojandi, Masoud. "Real-Time Sensor Anomaly Detection and Identification in Automated Vehicles." IEEE T-ITS 21(3), 2020 | FULL (same-title dissertation chapter; journal version not read) |
| N4 | Chahine, Noura. "Features over Architecture: Physics-Informed Anomaly Detection in Industrial Control Systems." Future Internet 18(6):308, 2026 | FULL |
| N5 | Zideh, Solanki. "Multivariate physics-informed convolutional autoencoder for anomaly detection in power distribution systems..." SEGAN 44:102022, 2025 | FULL (arXiv v1) |
| N6 | Verma et al. "A comprehensive guide to CAN IDS data and introduction of the ROAD dataset." PLOS ONE 19(1), 2024 | FULL |
| N7 | Erba et al. "Constrained Concealment Attacks against Reconstruction-based Anomaly Detectors in Industrial Control Systems." ACSAC 2020 | FULL (arXiv) |
| N8 | Urbina et al. "Limiting the Impact of Stealthy Attacks on Industrial Control Systems." ACM CCS 2016 | FULL |
| N9 | Rajapaksha et al. "AI-Based Intrusion Detection Systems for In-Vehicle Networks: A Survey." ACM Computing Surveys, 2023 | ABS (cite for framing only) |
| N10 | Checkoway et al. "Comprehensive Experimental Analyses of Automotive Attack Surfaces." USENIX Security 2011 | ABS |
| N11 | Hussain, Uddin, Mumtaz, Khan, Shorfuzzaman, Alanazi. PIWAD, physics-informed water anomaly detection. IEEE IoT-J, 2026, doi 10.1109/JIOT.2026.3745593 | FULL (author-accepted version) |
| N12 | Mairaj ud din, Ahmed. "Model-Free Stealthy Attack on Vehicle Systems and Its Implications for ISO/SAE 21434 Risk Assessment." arXiv:2611.20293, 2026 (preprint) | FULL |
| N13 | Seyedin, Becker. "Temporal Graph Neural Network-Based Anomaly Detection in in-Vehicle CAN-Bus Sensor Data." IEEE ETFA 2026 | ABS |
| N14 | Pasqualetti, Dörfler, Bullo. "Attack Detection and Identification in Cyber-Physical Systems." IEEE TAC 58(11), 2013 | FULL (arXiv, Part I) |

Reserve list (cite only if a sentence needs it) and removed sources: [research/literature_tracker.md](research/literature_tracker.md) §2–3.

## 14. What we may and may not claim

**May claim:** a controlled comparison, on a public real-car CAN dataset, of three placements of explicit vehicle physics (inputs, training penalty, fused score) in one autoencoder detector, against physics-only and data-only detectors at one false-alarm budget fixed on normal driving; where physics helped and where it did not, on this car; which attacker level evades each placement, and how large an attack stays hidden under each one at one budget, on this car; a reproducible attack-injection procedure.

**May not claim:** the first physics-informed CAN detector; the first physics-only baseline comparison ([8], [N11]); the first normal-data or fixed-budget threshold ([1], [N8]); the first consistent-attacker evaluation ([N7], [N12]); the first threshold-aware attacker or hidden-attack metric ([N8], SAVIOR); that physics helps mainly under distribution shift (untested); that learned detectors generally have high false-alarm rates; a PINN in the strict sense; attacks carried out on a vehicle; results for other cars; crash prevention; publication.

## 15. Stage plan

| Stage (marks) | Deliverable | Source in this workspace |
|---|---|---|
| 1 Proposal (5) | Done, presented 2026-11-22 (superseded; slides in Git history only) | — |
| 2 Literature review and refined plan (6) | Structured review and locked question and method | `literature_review.md`, this file §6–11, `proposal/proposal_v3.md`, gap analysis |
| 3 Implementation with preliminary results (9) | Core results: work packages WP0–WP7 and WP9 | `implementation_plan.md` §5–§8 |
| 4 Paper and viva (10) | Full paper | `implementation_plan.md` WP11 and §10 |

## 16. Likely questions

- **Physics-informed detection has been done. What is new?** The placement comparison, seen from the attacker. Physics has been added as inputs, as a loss or as a score, in different papers and domains; in the papers we read, these were not compared inside one detector. We compare them on public real-car CAN data at one false-alarm budget, and ask what each one forces the attacker to know and how large an attack it lets stay hidden.
- **Where is the security contribution?** The threat model with five knowledge levels (L0 to L4), the consistent and threshold-aware attackers, and the hidden-attack metric. A placement that only catches L0 attacks protects less than its detection rate suggests.
- **Isn't the physics-only baseline new?** No. CADD [8] and PIWAD [N11] already compare physics-only and learned detectors. We include D1 because RQ3 needs it.
- **Is the normal-data threshold new?** No. X-CANIDS [1] itself sets its threshold on attack-free dump5. We use it so all five detectors are compared at one budget.
- **Is this a PINN?** Not in the strict sense. D4 borrows the PINN idea of a physics penalty in the loss.
- **Why an autoencoder and not a BiLSTM?** CPU budget. [1]'s BiLSTM had the lowest error but is costly; its 1D convolutional and fully connected versions had the highest. We use a small 1D convolutional one (no dependence on signal order, unlike [4]'s 2D version). We decided not to test it against a recurrent one first, and we say so as a limitation; a GRU or BiLSTM backbone is an extension.
- **Are the attacks real?** No. They are edits to recorded normal driving, as in [1] and [3]. The car does not react.
- **Can an attacker beat physics checks?** Yes, by editing every related signal consistently. Theory says so [N14]; we test it and report how large a consistent edit stays below each threshold.
- **What if physics does not help?** We report it. PIWAD [N11] already suggests the gain over physics-only may be small, and its argument predicts D4 may add nothing.
- **Cost?** None. Public data, free software, an ordinary laptop.
