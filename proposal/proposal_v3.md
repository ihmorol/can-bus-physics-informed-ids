# Where Should Physics Go in a CAN Intrusion Detector? A Controlled Comparison on Real-Car Data

**CSE 4531 Computer Security, UIU. Revised proposal (Stage 2), 30 November 2026.** Theme T4: Machine Learning for Threat Detection.

> **What changed since the 22 November version.** We read the core papers in full. Two of our four gap points already exist: a physics-only detector compared with learned ones (CADD [8], PIWAD [N11]) and thresholds fixed on attack-free data at a set budget (X-CANIDS [1] itself). We also found that every study puts physics in a different place, and none compares the places. The project now centres on that comparison. Details: `research/gap_analysis/gap_analysis.md`.

> **Updated 18 December 2026: security framing.** The comparison is now made against attackers who know more at each step (levels L0 to L4), and we measure how large an attack stays hidden under each placement (RQ5). Approved 17 December; details in `research/gap_reassessment_2026-12-17.md`.

## 1. Problem

A car's control units talk over the CAN bus, which has no message authentication. An attacker who can send frames can silence a unit and send false values in its place while keeping message timing normal (masquerade) [1]. Timing-based detectors cannot see this; value-based detectors can [1][4].

A car's signals obey physics: the four wheel speeds agree with vehicle speed, turning rate matches the rear-wheel speed difference, and so on. Several studies add such physics to learned detectors and report gains: F1 +1.88 points on simulated platoons [13], 37.66 → 94.00 on a power grid [N5], PA-F1 0.67 → 0.73 in industrial control [N4]. But each puts physics in a different place: extra inputs [15][N4], a training penalty [16][N5], or the anomaly score [13][N11]. Two mix places and cannot tell which one helped [13][N5].

**Problem statement.** On decoded CAN signals from a real car, at one false-alarm budget fixed on normal driving, does explicit physics improve a learned detector, and where should it go?

## 2. What is already done

| Line of work | Examples | Explicit physics? | Learned? | Real in-car CAN? | Placement compared? |
|---|---|---|---|---|---|
| Signal-level learned IDS | X-CANIDS [1], CANShield [4], CANival [N1] | No | Yes | Yes (X-CANIDS for [1], [N1]) | n/a |
| Learned "physical relations" | Digital twin [3] (HCRL log), Seyedin & Becker [N13] (X-CANIDS) | No (learned) | Yes | Yes | No |
| Physics rule checkers | SAID [7], CADD [8] | Yes | No / fitted | Yes, own vehicles | n/a |
| Physics + learning, vehicles | Philip et al. [13], Vyas [16], Guo [15] | Yes | Yes | No (sim, HIL) | No |
| Physics + learning, other plants | PIWAD [N11], Zideh & Solanki [N5], Chahine & Noura [N4] | Yes | Yes | No | Inputs alone vs none vs physics only in [N11] Table VI, with labelled thresholds; no loss-only arm |

**Also already done, so not claimed:** physics-only vs learned detectors in one study [8][N11]; thresholds from attack-free data [1]; attackers that keep relations consistent, in industrial control [N7] and simulation [N12].

## 3. Gap (within the 32 papers read)

1. **Placement.** No comparison of physics as a training penalty alone against physics as inputs and as a fused score inside one detector, at one false-alarm budget ([N11] compares inputs alone with no physics, but has no loss-only arm and uses labelled thresholds).
2. **Explicit vehicle equations on public real-car CAN.** Learners on real Hyundai logs use learned relations only [3][N13].
3. **Consistent attacker on recorded CAN data.** Consistent attackers have been tested in ICS [N7] and simulation [N12], not on recorded CAN against physics-informed detectors.
4. **What each placement costs the attacker.** The largest attack that stays hidden from an attacker who knows the detector has been measured for physics-only detectors outside CAN [N8]. Evasion of learned CAN detectors at three knowledge levels has been measured as a drop in detection rate, with no physics [Longari]. How large a hidden attack each physics placement allows has not, in the papers we read.

Point 2 is the setting of the study, not a claim.

Gao et al. (KBS 2025) and [N13] could not be read in full; both are read before any code is written.

## 4. Research questions

- **RQ1.** At the same false-alarm budget, does any physics placement detect more tampering than the data-only detector?
- **RQ2.** Which placement gains most: inputs, training penalty or fused score?
- **RQ3.** Does the physics-only detector match the best learned one?
- **RQ4.** Which attacker level (L0 to L3) evades each placement, and why?
- **RQ5.** Against an attacker who knows the detector's score and threshold (L4), how large a manipulation stays hidden under each placement?

Expectations from the literature, to be checked rather than defended: physics-only is strong [N11][8]; a training penalty adds little because it cannot act on tampered test inputs [N11]; a fully consistent attack evades the physics-only check by construction [N14], and evades the learned detectors only if every channel they see is edited consistently [N11]; against L4, a better model shrinks the hidden attack but does not remove it [N8]. "No gain" is an acceptable result.

## 5. Data

X-CANIDS signal dataset [1]: a 2017 Hyundai Sonata recorded through the diagnostic port, decoded with a public DBC [2]. **Checked by us:** 7 recordings (6 driving, about 171 min, and 1 idling), 688 signals, exact 5 ms grid, no gaps in the signals we need. Built-in attacks exist only in recording 6; on the wheel-speed message they flip between 0 and 511.97 km/h, so our main test uses our own edits. Split as in [1]: train recordings 1–4, validation 5, test 6.

Relations, fitted on training data and kept if validation R² ≥ 0.8:

| ID | Relation |
|---|---|
| R1 | Four wheel speeds agree with vehicle speed from three other units |
| R2 | Rate of change of speed matches forward acceleration |
| R3 | Turning rate matches the rear-wheel speed difference |
| R4 | Sideways acceleration = speed × turning rate |
| R5 | Engine speed ÷ road speed is constant within a gear |

## 6. Method

Figure 1 (`proposal/figures/methodology_flowchart.pdf`) shows the process. Five detectors see the same signals and 1 s windows:

| | Detector | Physics placement |
|---|---|---|
| D1 | Physics only: scaled violation of the kept relations | Is the detector |
| D2 | Data only: small 1D convolutional autoencoder | None (baseline) |
| D3 | D2 + violations as extra inputs | Inputs |
| D4 | D2 + λ × physics penalty in training; scored by reconstruction only | Training penalty |
| D5 | Late fusion of D1 and D2 scores (label-free rule) | Fused score |

**Attacks** (edits to recording 6; timing unchanged): offset, drift, freeze and replay on single signals; all four wheel speeds together; a **full group** edit that keeps every kept relation true; and a **partial group** edit that misses one signal. Sizes are 3, 10 and 30 times each signal's short-term noise. Each attack is labelled by the least the attacker must know: L0 nothing about the physics (single-signal edits), L1 the message layout (all four wheel speeds), L2 which signals are related (partial group), L3 the relations themselves (full group). L4 knows the detector's score and frozen threshold and searches, by bisection, for the largest offset or drift that raises no alarm. Targets: one wheel speed, dashboard speed, forward acceleration, turning rate, engine speed, and engine temperature as a control with no physics partner.

## 7. Evaluation

- Split by whole recording; recording 6 is test only.
- One threshold per detector: the 99.9th percentile of scores on normal recording 5, frozen before testing (the practice of [1]).
- Report detection rate per attack, size, target and attacker level; the largest hidden attack size per detector at L4, in physical units; false alarms per hour on normal recording 6 and idle recording 7; AUROC; time to first alarm; spread over 5 seeds.
- A gain counts only if its paired bootstrap 95% interval excludes zero and it exceeds the spread across seeds.
- Side check: the dataset's own attacks, reported separately.

## 8. Risks and limits

| Risk | Handling |
|---|---|
| A relation fails on this car | Masks for slopes, slip, gear changes and low speed; drop failures; R1 alone still allows the study |
| Weak baseline inflates the physics gain | Per-signal error scoring as in [1]; a small 1D convolutional autoencoder kept for CPU cost and stated as a limitation ([1] found its BiLSTM best and its 1D convolutional version weakest) |
| Physics adds nothing | Report it; RQ2–RQ4 still give results |
| Edited recordings are not real attacks | Stated as a limit, as in [1][3] |
| One car, community DBC | No claim about other vehicles |
| An unread paper did the same | Read Gao et al. and [N13] before coding; reposition as replication if needed |

**Out of scope:** hardware, simulators, real-time deployment, strict PINNs, testing physics under distribution shift. **Cost:** none (public data, free software, CPU laptop).

## 9. Deliverables

Code, fitted relations, frozen thresholds, the decisions log, one results table per research question, and the Stage 4 paper.

## References

IDs follow `project_proposal.md` §13, which gives read levels; DOIs are in `research/literature_tracker.md`.

[1] Jeong et al., "X-CANIDS," IEEE TVT 73(3), 2024; dataset on IEEE DataPort.
[2] commaai/opendbc, `hyundai_2015_ccan.dbc`.
[3] Rahman, Salek, Chowdhury, "Digital Twin-Based Intrusion Detection for Vehicle Powertrain CAN Bus Systems," arXiv:2608.17093, 2026 (preprint).
[4] Shahriar et al., "CANShield," IEEE IoT-J 10(24), 2023.
[7] Xue et al., "SAID," USENIX Security 2022.
[8] Chen, Shin, Dadras, "Context-Aware Anomaly Detection Using Vehicle Dynamics" (CADD), RAID 2024.
[13] Philip et al., "Physics-Informed Temporal Learning for Cyber Attack Detection in Vehicle Platoons," IEEE ISI 2026.
[15] Guo, Ye, Yang, "Cyberattack Detection for Electric Vehicles Using Physics-Guided Machine Learning," IEEE TTE 7(3), 2021.
[16] Vyas, Padisala, Dey, "A Physics-Informed Neural Network Approach Towards Cyber Attack Detection in Vehicle Platoons," ACC 2023.
[N1] Kang et al., "CANival," Vehicular Communications 50, 2024.
[N3] van Wyk et al., "Real-Time Sensor Anomaly Detection and Identification in Automated Vehicles," IEEE T-ITS 21(3), 2020.
[N4] Chahine, Noura, "Features over Architecture," Future Internet 18(6), 2026.
[N5] Zideh, Solanki, "Multivariate physics-informed convolutional autoencoder...," SEGAN 44, 2025.
[N7] Erba et al., "Constrained Concealment Attacks against Reconstruction-based Anomaly Detectors in ICS," ACSAC 2020.
[N8] Urbina et al., "Limiting the Impact of Stealthy Attacks on Industrial Control Systems," ACM CCS 2016.
[N11] Hussain et al., PIWAD, IEEE IoT-J, 2026.
[N12] Mairaj ud din, Ahmed, "Model-Free Stealthy Attack on Vehicle Systems...," arXiv:2611.20293, 2026 (preprint).
[N13] Seyedin, Becker, "Temporal Graph Neural Network-Based Anomaly Detection in in-Vehicle CAN-Bus Sensor Data," IEEE ETFA 2026.
[Longari] Longari, Cerracchio, Carminati, Zanero, "Assessing the Resilience of Automotive Intrusion Detection Systems to Adversarial Manipulation," arXiv:2506.10620, 2025.
[N14] Pasqualetti, Dörfler, Bullo, "Attack Detection and Identification in Cyber-Physical Systems," IEEE TAC 58(11), 2013.
