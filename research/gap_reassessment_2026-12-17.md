# Gap reassessment, with security at the centre

Written 2026-12-17, before any detector code. It re-checks Gaps A, B and C against the papers we hold, adds the security side of each paper, and proposes how to frame the project as a computer security contribution for CSE 4531. Nothing here is an experimental result.

**Status: approved 2026-12-17.** The team approved option 1 (Section 4). The changes in Section 5 are applied to `project_proposal.md`, `implementation_plan.md`, `research/gap_analysis/gap_analysis.md` and `literature_review.md`, and logged in `decisions.md`.

Related files: [full_text_review_2026-12-14.md](full_text_review_2026-12-14.md) (C-1 to C-9, P1 to P15), [gap_analysis/gap_analysis.md](gap_analysis/gap_analysis.md), [knowledge_graph/](knowledge_graph/). Per-paper notes are summarised in the Notion paper table: https://app.notion.com/p/439288c00a4481289ebceaa74dfe652e

## 1. Result in brief

- **Gap A (where physics goes) holds, in the narrow form set on 2026-12-14.** In the papers we read, no study runs a loss-only arm next to an inputs arm and a label-free score fusion, at one normal-data budget, on vehicle data. On its own it is a machine learning design question, not a security one.
- **Gap B (hand-written vehicle equations in a learned detector on public real-car CAN) is narrower and weak.** One of its supports was wrong (N3 is not physics, see C-10). ATHENA (screened only) already puts vehicle physics knowledge into data-mined rules on real-car CAN. Gap B should become a setting, not a claim.
- **Gap C (an attacker who keeps the physics consistent on recorded CAN) holds, narrower, and it is the strongest security part.** Consistent and threshold-aware attackers are well studied in theory, industrial control, drones and vehicle simulation. In the papers we read, none edits a related group of signals in recorded real-car CAN and tests it against physics-only, data-only and physics-informed learned detectors at one budget.
- **A new, security-first gap (Gap D) comes out of the reading.** Urbina (N8) and SAVIOR measure how large an undetected attack can be at a given false-alarm level, for physics-only detectors. Longari et al. (read 2026-12-18) evade learned CAN detectors at three knowledge levels, but measure the drop in detection rate, without physics. In the papers we read, nobody measures the size of hidden attack for learned or physics-informed learned detectors on CAN data. This turns "where should physics go" into "what does each physics placement cost the attacker".
- **Recommendation: Option 1, the attacker-knowledge ladder (Section 4).** It keeps all five detectors and almost all attacks, relabels the attacks by what the attacker must know, adds one cheap threshold-aware attack, and adds the "largest hidden attack" metric. It puts a threat model and attacker cost at the centre.

## 2. What was read

| Group | Papers | Count |
|---|---|---|
| Read in full | [1], [3], [4], [7], [8], [11], [14], N2, N4, N5, N7, N8, N10, N11, N12, R-EVAD, R-Eslami, R-SAVIOR, R-Lazeski, R-Xiang; added 2026-12-18: R-Longari (prose in full, result tables spot-read) and [13] (read in full in Stage 1; restored copy, numbers re-checked) | 22 |
| Read in part | N14 (§I to V and conclusion line by line, proofs skimmed); N3 (Ch. 1 of the dissertation in full, which is the cited T-ITS paper); N6 (body through §4.1 in full, rest skimmed) | 3 |
| Not read (not held) | N13 Seyedin & Becker; Gao et al. KBS 2025; [15]; [16]; N1 CANival; N9 survey | 6 |

- [11], [14], N10, R-EVAD, R-Eslami and R-SAVIOR were read in full this time. N14 and N3 were read further than before.
- The other 14 of the 2026-12-14 set have notes rebuilt from that review and the repo extractions, with every quoted number re-checked in the text.
- **Critical unread papers: N13 and Gao et al.** Only the UIU library can supply them. N13 uses X-CANIDS with a learned graph model. Gao et al. learn a signal-relation graph. If either adds explicit physics or compares placements, Gaps A and B shrink further. Gap C and Gap D do not depend on them, as far as their abstracts show.
- **Web screen (2024 to 2026), screened, not read in full:**
  - ATHENA (arXiv 2503.17067): physics knowledge refines data-mined rules on real-car CAN; aimed at masquerade attacks.
  - Longari et al. (arXiv 2506.10620): white, grey and black-box evasion of CAN detectors. Read in full on 2026-12-18; see Gap D.
  - arXiv 2602.02781 (2026): protocol-compliant payload edits on ROAD cause both false alarms and missed attacks.
  - PCADS (IEEE Access 2025): physics-informed detector for tele-operated steering, not CAN.
  - No screened paper compares physics placements on CAN, or attacks a physics-using CAN detector with a consistent group edit. Longari was then read in full (2026-12-18).

## 3. Gap verdicts

### Gap A: where physics should enter. Verdict: **holds, narrower** (unchanged since 2026-12-14)

- **Evidence:**
  - PIWAD compares a plain autoencoder (F1 0.754), physics as inputs (0.824), physics only (0.912) and a fusion (0.928) on water data, with labelled thresholds [N11, Table VI, p.8].
  - N5 mixes loss and score [N5, Eq. 13]. N4 puts physics in the features only.
  - No paper we read has a loss-only arm, a label-free score fusion, or all placements at one normal-data budget in vehicles.
  - The 2024 to 2026 screen found none either.
- **Security weakness:** as framed, Gap A asks which placement detects more of our fixed attacks. That is detector design. It becomes a security question only if the attacks change with what the attacker knows (Option 1).
- **Risk:** N13 and Gao et al. are unread.

### Gap B: explicit vehicle equations in a learned detector on public real-car CAN. Verdict: **narrower, demote to a setting**

- **Evidence:**
  - **C-10 (new correction):** N3 is not physics plus learning. Its Kalman filter has single-value A and H per sensor and uses no vehicle equation (N3 Ch. 1, PDF p.33). `project_proposal.md` (lines 76 to 77) and `gap_analysis.md` (lines 28, 49, 57) cite N3 as physics combined with learning in cars. That is wrong.
  - The remaining vehicle physics-plus-learning papers ([13], [15], [16]) use simulated or hardware-in-the-loop data and are unread or closed here.
  - Real-car physics without learning exists: CADD on real OBD-II traces [8, §7.2.3]. So does N2's speed and rpm correlation [N2, Tables 3 to 5].
  - Real-car learned relations without explicit physics exist: [3] on HCRL; N13 on X-CANIDS.
  - ATHENA (screened) joins vehicle physics knowledge with data-mined rules on real-car CAN.
- **What is left:** hand-written relations inside a learned detector, on X-CANIDS. This is a gap in setting, not in idea. It should be stated as the setting of the study, not as a contribution.

### Gap C: physics-consistent attacker on recorded CAN. Verdict: **holds, narrower; the core of the security contribution**

- **Evidence that consistent or stealthy attackers exist elsewhere:**
  - Theory: undetectable exactly when the attacked output matches some normal output. Smallest edit set from the sparsity of C x [N14, Lemma 4.1 p.4, Thm 4.3 p.5]. A trusted measurement removes the attack [N14, §VI-B, p.11].
  - Industrial control: constraint-respecting concealment drops recall from 0.68 to 0.12 [N7]. Urbina's attacker knows the model, test and threshold and keeps the statistic under it [N8, §4, p.5].
  - Drones: SAVIOR's white-box attacker holds the CUSUM statistic at the threshold, one sensor at a time [R-SAVIOR, §3.4, p.8].
  - Vehicle simulation: covert and zero-dynamics attacks on the bicycle model. Measuring both yaw rate and lateral acceleration removes the zero-dynamics attack [R-Eslami, p.4]. N12's data-driven stealthy attacker beats five learned CAN detectors at a matched 1% false-alarm rate, on simulated data, one channel.
  - CAN: CADD App. C.4 is partly consistent, on CarSim data built from real profiles. ROAD's correlated-signal attack edits four wheel speeds inconsistently [N6, §4.1.2, p.21].
  - Longari (read 2026-12-18) evades six learned CAN detectors by perturbing single payload fields; no physics constraint and no multi-signal consistency (§6, §7.2.1, PDF p.6 to 11). **Gap C is unchanged.**
- **What is left, in the papers we read:** a group edit that keeps explicit vehicle relations consistent, injected into recorded real-car CAN, tested against physics-only, data-only and physics-informed learned detectors at one false-alarm budget.
- **C-9 refined:** Lemma 4.1 covers any deterministic monitor. D2 to D5 are evaded only if the whole attacked trace matches a normal one on every channel they see. The theory is linear and noise-free and has no thresholds, so on real data the real question is how large a consistent edit stays below each threshold.

### Gap D (new): attacker cost of each physics placement. Verdict: **new gap, security-first**

- **Evidence:**
  - Urbina argues that against a stealthy, adaptive attacker an ROC curve shows 0% detection, so they measure the largest undetected deviation per unit time against expected time between false alarms [N8, §4, p.5 to 6].
  - SAVIOR uses the same damage against time-to-false-alarm view and finds a better physics model forces smaller injections [R-SAVIOR, p.13 to 14].
  - Both measure physics-only detectors outside CAN.
  - Pasqualetti gives the "how many signals must be edited" axis [N14, Thm 4.3].
  - Eslami gives the "what must the attacker know" axis (replay needs no model, covert needs the model and write access to both channels) [R-Eslami, p.5 to 8].
- **Longari et al. (read 2026-12-18) narrow this gap.** They attack six learned CAN detectors (two autoencoders, four LSTM or GRU predictors) on ReCAN and Car Hacking at three knowledge levels: white box (model and data), grey box (training data only), black box (a surrogate trained on a similar car) (Table 1, PDF p.5).
  - Average detection drop: 7.76%, 20.13% and 30.88% in the white box (Decay BIM, L2 BIM, DeepFool); about 1% to 10% in the grey and black box (Table 11, PDF p.20). Up to 85% for one detector (§8, PDF p.23).
  - The more complex autoencoder (CANdito) resisted best; in the grey and black box some perturbations even raised detection (§1 p.2; Table 12 p.21).
  - Evasion often pushed the forged signal back toward normal values, so the attack lost its meaning (§7.5, PDF p.22). Checking that evasive attacks keep their intent is their stated future work (§8, PDF p.24).
  - They report only detection rate, because the attack does not touch normal traffic; false alarms are not studied (§7.1, PDF p.10).
- **The gap after Longari:** knowledge levels against learned CAN detectors exist, measured as a drop in detection rate, without physics. In the papers we read, nobody measures how large a hidden attack, in physical units, each placement of physics leaves to an attacker who knows the physics or the detector, at one false-alarm budget. Our L4 metric measures exactly the attack size that survives, which is the intent question Longari leave open. **Gap D holds, narrower.**

## 4. Framing options

All four keep the dataset, split, detectors D1 to D5 and the one false-alarm budget. They differ in what the paper claims.

### Option 1: attacker-knowledge ladder (recommended)

- **Claim:** a security comparison of where physics goes, against attackers who know more at each step, on recorded real-car CAN. Gaps A, C and D in one question.
- **Question:** what must an attacker know and edit to evade each placement, and how large a manipulation stays hidden at one false-alarm budget?
- **Attacker levels** (all assume bus access: read every signal live, silence a sender, send in its place [11, p.7 and Table V p.10]; reached as in N10):

  | Level | Knows | Attack (already in the plan unless marked) |
  |---|---|---|
  | L0 | nothing about the car's physics | single-signal offset, drift, freeze |
  | L1 | message layout (DBC) | whole-message edit |
  | L2 | which signals are related | partial-group edit (one related signal left alone) |
  | L3 | the relations R1 to R5 and their constants | full-group consistent edit |
  | L4 (new) | the detector's score and frozen threshold (query access) | for each shape, the largest size that raises no alarm, found by bisection |

- **Metrics:** detection at the frozen budget (as planned); **largest hidden attack size** per detector and level, in σ_s and in physical units (km/h, m/s²), with bootstrap intervals; false alarms per hour and expected time between false alarms; time to detection.
- **Why it fits security:** a threat model with explicit capabilities, an adaptive attacker, attacker cost, and the detection vs false-alarm trade-off are all present. Every outcome is a finding, including "no placement stops L3".
- **Cost:** L4 needs about 10 to 15 detector scorings per attack instance; on a subset (for example 50 instances per shape) this is minutes on a CPU. No gradients.

### Option 2: consistent attacker first

- **Claim:** how physics-using detectors fare against a consistent group attacker on real-car CAN (Gap C), with the placement comparison as a secondary result.
- **Change:** RQ4 becomes the main question; the rest stays.
- **For:** smallest change. **Against:** a single attacker level gives no cost axis. It reads as one more attack, and the security story ends at "consistent edits evade physics checks", which N14 already predicts.

### Option 3: operating-point and false-alarm framing

- **Claim:** which placement gives the best detection vs false-alarm trade-off for a deployable in-car detector.
- **Change:** report curves over several budgets (99, 99.5, 99.9th percentile), false alarms per hour on dump5 to dump7, and time to detection.
- **For:** cheap, honest, close to Urbina and Xiang. **Against:** no attacker who adapts. Mostly evaluation rigour, which the review already said is not a contribution on its own.

### Option 4: adversarial evasion of the learned detectors

- **Claim:** does physics make a learned CAN detector harder to evade with gradient-based edits (as in Longari, who did this without physics on six learned detectors)?
- **Change:** a differentiable attack on D2 to D4, constrained to the DBC grid.
- **For:** a strong security topic. **Against:** heavy new code; D1 and D5 are not differentiable in the same way; risk of missing the deadline on a laptop CPU. Better as future work.

### Recommendation: Option 1

It answers the course's question (what does the attacker need, and what does the defender gain) with the detectors and most of the attacks already planned. It also gives a reason to report results that would otherwise look like failures. If L3 evades every detector, the ladder shows where each placement stops working and how much damage stays hidden. Option 3's metrics are folded in at no extra cost.

## 5. What Option 1 changes in the plan (after approval)

- **Research questions:**
  - RQ1 to RQ3: unchanged.
  - RQ4 becomes: "Which attacker level (L0 to L3) evades each placement at the frozen budget?"
  - New RQ5: "Against an attacker who knows the detector's score and threshold (L4), how large a manipulation stays hidden under each placement?"
- **Threat model:** a new short section in the proposal. Bus access as in [11] and N10. The attacker reads all signals live and can silence a sender and send in its place. Knowledge levels as in the table. Out of scope: physical sensor spoofing, timing-only attacks, gateway and access routes.
- **Attacks:** label every existing attack with its level (no new code). Add the L4 size search for the offset and drift shapes on one wheel speed, `CF_Clu_Vanz` and `LONG_ACCEL`, per detector. Sizes are capped at 30 σ_s, rounded to the DBC step and clipped as in P2.
- **Detectors:** unchanged. A CUSUM version of D1 (Urbina §5, SAVIOR) stays an optional extension, not core.
- **Metrics:** add the largest hidden size and the expected time between false alarms. Keep detection at the budget, the chance-hit rate (P10) and the bootstrap rules (P15).
- **Claims:**
  - Contribution: "a comparison of three physics placements against attackers of rising knowledge, with the largest hidden attack measured at one false-alarm budget, on recorded real-car CAN, within the papers we read".
  - Gap B is stated as the setting.
  - Never "first" or "not done before".
- **Citations to fix** (in the same approved change):
  - C-10: drop N3 as physics plus learning (proposal lines 76 to 77; gap_analysis lines 28, 49, 57).
  - EVAD splices samples from other trips; it does not call this replay (proposal line 176).
  - SAVIOR's stealthy-attack figures are on the drone; the rover appears only in the ROC and camera-bias tests (tracker line 58).
  - CAID's venue "escar USA 2017" is not printed in the PDF; keep it marked unconfirmed.
  - Xiang asks for at least 100 calibration blocks, with the block length set by Eq. 9. The 2026-12-14 review (P4) says "independent blocks"; drop "independent".
  - N5 is not consistent with itself: the Riverside real-feeder F1 is 97.09% in Table III (PDF p.7), but the text on PDF p.9 gives "84.37% to 95.12". Quote only the 123-bus figures (F1 37.66% to 94.00%).
  - CANShield's per-signal gain of +0.02 to 0.03 AUROC (Fig. 7) was not re-read this time. The text gives only +6.40% overall (PDF p.15).
- **Reading before coding:** N13 and Gao et al. (already WP0 I11 to I12). Longari was read on 2026-12-18; cite it in the threat model for the white, grey and black-box levels, and say our levels add physics knowledge, which theirs do not.

## 6. What is still unverified

- N13 and Gao et al.: unread; the main novelty risk for Gaps A and B.
- [15], [16], N1, N9: not read in this review. [13] was not re-read end to end; only its quoted numbers were re-checked (2026-12-18).
- The screened papers (ATHENA, arXiv 2602.02781, PCADS): abstracts and search summaries only. Longari's result tables (Tables 4 to 10) were spot-read, not checked cell by cell.
- The 14 notes rebuilt from the 2026-12-14 review rely on that one reader's full read, with numbers re-checked but the text not re-read end to end.
- Paper notes were written by reader subagents; their headline numbers were spot-checked against the extracted text, not every line.
- Field-wide novelty: no IEEE Xplore or Scopus search was run. All "none found" statements mean "in the papers we read".
