# Literature review: where physics enters learned detectors of CAN signal tampering

Stage 2 draft, revised 30 November 2026 after full-text reading. Source IDs follow `project_proposal.md` §13. Locators are PDF pages, sections or tables of the versions named in `research/gap_analysis/extractions/`, where each claim is backed by a verbatim quote.

## Scope and how to read this section

This review covers the papers that bear on four questions: whether value-based learned detectors work on real CAN data, how physics-based detectors compare with learned ones, where earlier work puts physics inside learned detectors, and how detectors fare against attackers who keep physical relations consistent. It draws on 22 papers read in full (or a stated close substitute) and 10 read by abstract only. They were selected by a five-stream, PRISMA-informed screen of 136 abstracts (`research/screening/literature_screening_record.md`) and a bounded fresh search on 30 November. The screen was run by AI readers, one per stream, mainly on OpenAlex; Scopus and IEEE Xplore were not searched directly. Statements of absence below mean "not found in what we read". "Reports" marks a result in a source, "argues" an author's interpretation, and "we read" our own.

## Value-based learned detectors work on real CAN data, but their numbers depend on the threshold rule

A masquerade attacker silences a control unit and sends forged values at the expected times, so timing-based detectors cannot see it [1, §VII-B p.16][4, abstract]. Learned detectors therefore model decoded signal values. X-CANIDS trains a BiLSTM autoencoder on 107 signals of a 2017 Hyundai Sonata, sets its threshold at the 99.3rd percentile of reconstruction error on attack-free validation recording dump5, and reports F1 ≥ 0.99 for fabrication and masquerade on all but four streams [1, §III-D2 p.5; Table V p.10]. It is weak on suspension (average F1 0.408), which needs timing information [1, p.9]. CANival, also on X-CANIDS, reports a true-positive rate of 0.960 at a true-negative rate of 0.997 by combining timing and signal analyzers [N1, abstract]. CANShield's convolutional autoencoder ensemble works at false-positive caps of 0.1–1% and reaches only 0.43–0.69 true-positive rate on SynCAN masquerade [4, §V-B2 p.9; Table III p.12]. Its authors chose a data-driven approach because "there are neither explicitly defined states of the vehicle, nor any analytical model" [4, §IV-C p.6].

Reported false-alarm levels vary by orders of magnitude: precision above 0.998 in [1] (p.9) against false-positive rates of 17.5% to 39.6% in a digital-twin detector on the public HCRL Hyundai log [3, Table 4 p.13]. We do not read this as a contradiction. [3] uses a 3σ residual rule with no false-alarm budget and counts false positives inside attacked blocks, where its twin "tends to remain in closed-loop mode even after passing the attack region" [3, p.13]. The lesson for us is that detectors can only be compared at one fixed false-alarm budget.

Two further points matter for our design. First, [1] found a fully connected autoencoder worse than its BiLSTM variant [1, §V-A1 p.7], so a fully connected baseline could be a weak strawman. Second, a model trained on stationary data dropped from AUC 0.9929 to 0.61 [1, §V-D p.11], so learned detectors depend on how well training covers driving conditions.

The built-in attacks of public datasets are easy. [1] reaches F1 ≥ 0.99 on X-CANIDS's fabrication and masquerade; ROAD's authors say public datasets usually contain "attacks that are too easily detectable to truly test the method" [N6, abstract]; and Lazeski et al. show that attack frames in several datasets are separable by ID and payload alone [Lazeski, §3.2]. Lazeski et al. add that X-CANIDS "may better reflect realistic attack characteristics" but did not test it [§4]. Our own check found that X-CANIDS's masquerade on the wheel-speed message flips values between 0 and 511.97 km/h (`decisions.md`, 16 Nov), so we inject our own attacks.

## Physics-based detectors are accurate within a narrow, hand-built scope

SAID rejects injected commands whose predicted roll, yaw or acceleration would cross safety limits [7, §3.1, Table 1]. It needs a DBC file and the vehicle's geometry, and its authors note that injections that stay below the thresholds are not refused [7, §3.2, §7]. CADD fits physics-structured models of longitudinal motion, with coefficients from ridge regression, and reports recall above 96% at a false-positive rate below 0.5% once 50 consecutive alarms are required (about 4% without that filter) [8, abstract; §5.2; App. B; Table 7]. It covers longitudinal motion only and "cannot detect a full-scale data manipulation" [8, §8.2]. Ben Othmane et al. show on a real moving van that one speed–RPM correlation per log separates normal from injected logs (r = 0.85 against −0.013 and 0.33), while k-means and an HMM give high false-positive rates [N2, Tables 3–5]; their correlation check has no window or threshold, so it is evidence for the relation rather than a deployable detector. EVAD uses physics only to choose which sensor pairs to correlate [EVAD, §III.B.1]. CAID proposes physical reference models but implements an autoencoder [14, §3.3].

None of these papers relates yaw rate to the difference between the rear wheel speeds (our R3). SAID uses yaw rate only inside its slip-angle formula [7, Eq. 18], and EVAD treats the left–right wheel difference as noise.

## Does learning without physics fail? Only under shift, and the test is one-sided

CADD gives the strongest evidence. On its 13 real traces the reimplemented LSTM detector (PID-Piper) came close to CADD (AUC 0.87–0.88 against 0.90–0.92) [8, Fig. 9]. In CarSim with varied road slope and friction it reached under 30.7% true positives at a false-positive rate near 4%, and still had 66.95% false positives at matched detection when trained on ten road slopes [8, §7.3.2; App. C.3]. The authors argue that learning without physics "will be ineffective when operating in a constantly changing environment" [8, §7.3.2]. But every CADD comparison is under a change of road conditions; none is without one, so the claim that physics helps *mainly* under shift is untested there. PIWAD's time-ordered "concept drift" protocol, in water systems, shows thresholded F1 collapsing for every method, physics-informed or not [N11, §VI]. We therefore claim only that learned detectors degrade when test conditions differ from training [1][8], and our single-car study does not test shift.

## Where earlier work puts physics inside learned detectors

This is the question our project answers. Earlier work uses three placements.

- **Physics as input features.** Guo et al. feed physics-guided features to a classifier for electric-vehicle attacks on a hardware-in-the-loop rig [15, abstract]. Chahine and Noura replace raw SCADA channels with physics features in the same detector (USAD) and report PA-F1 rising from 0.6687 to 0.7343, but pointwise F1 only from 0.5581 to 0.5810, with thresholds picked by maximising PA-F1 on the evaluation split [N4, §5.2, §5.4, Table 4].
- **Physics in the training loss.** Vyas et al. train a physics-informed neural network for platoon attack detection in simulation [16, abstract]. Zideh and Solanki add physical-law terms, computed on the reconstructed signals, to a 1D convolutional autoencoder's loss, the same structure as our D4; F1 rose from 37.66% to 94.00% on a 123-bus grid [N5, Eqs. 6–9; §IV-G]. But their anomaly score also adds physics residuals [N5, Eq. 13], so the gain cannot be credited to the loss.
- **Physics in the anomaly score or a fused decision.** Philip et al. add spacing, velocity and force-balance residuals to an LSTM's loss and to its anomaly score; physics raised F1 from 93.86% to 95.74% on simulated platoons, with an F1-optimal threshold chosen on validation data that contains attacks [13, §IV-D p.4; Table III p.5]. van Wyk et al. combine a CNN with a Kalman filter in a decision cascade on real Safety Pilot data with injected anomalies; the hybrid beat each part alone by about 0.4 to 2.2 F1 points, the Kalman filter won on bias anomalies and the CNN on gradual drift [N3, Tables 1.1–1.6; dissertation version].

PIWAD, in water distribution, is the closest design to ours. It compares sixteen label-free detectors including a physics-only reference, a plain autoencoder, an autoencoder with physics features, and its own fusion, over ten seeds [N11, Table VI]. On BATADAL the physics-only reference reached F1 0.912 against 0.928 for the full fusion, 0.824 for the autoencoder with physics features and 0.754 for the plain autoencoder. So PIWAD already compares no physics, physics as inputs only, physics only and a fusion on one dataset; what it lacks is a loss-only arm and a threshold set without labels. Its full model puts physics in the input, the loss weighting, a score stream and the fusion at once. Removing the physics input changed F1 by 0 to 1.6 points, and varying the physics loss weight moved F1 between 0.916 and 0.926, both within its seed spread [N11, Tables X–XI]. Its thresholds and fusion weights are tuned with attack labels [N11, §IV-F].

We read this evidence as showing that each placement can help somewhere, that the size of the gain depends heavily on the baseline and the threshold rule, and that no study has compared the placements one at a time on the same detector, data and false-alarm budget. Two observations shape our expectations. PIWAD's physics-only reference nearly matched its fusion, so a physics-only detector may be hard to beat. And because a training penalty only shapes what the model learns from normal data, it may not change the score of a tampered input at test time, which predicts that a loss-only placement may add little.

On real-car CAN data specifically, learned detectors use relations learned from data, not written equations: the digital twin learns "predictive physical relationships among signals" of 10 decoded powertrain signals from about 6.5 minutes of one drive [3, p.5, Table 1, p.9], and Seyedin and Becker add a learned graph-smoothness loss on X-CANIDS [N13, abstract]. We found no learned detector with hand-written vehicle equations on a public real-car CAN dataset.

## Attackers who keep the physics consistent

Theory says such attackers cannot be seen by a detector that checks only those relations: an attack is undetectable exactly when its output matches some normal operating condition [N14, Lemma 4.1, Thm 4.3]. Urbina et al. show the same for attackers who know the model and threshold, and argue that detectors should be compared at an equal false-alarm level, reported as time between false alarms [N8, §4]. Empirical tests exist outside cars. Erba et al. cut an autoencoder detector's recall from 0.68 to 0.12 on WADI by editing 4 of 82 sensors in line with learned physical constraints, and show that a replay touching less than 95% of features raises recall through broken correlations [N7, abstract; §5.5]. In vehicles, Mairaj ud din and Ahmed fit an attacker on recorded normal data that keeps five learned CAN detectors at alarm rates of at most 2.4% at a matched 1% budget, in a simulated lane-keeping study with one attacked channel [N12, abstract; Table III]. CADD manipulates all but one quantity to match the normal correlation [8, App. C.4], and Eslami et al. construct covert attacks consistent with the single-track model in CarSim [Eslami, abstract]. ROAD's four-wheel-speed attack, by contrast, uses "four false wheel speed values that are all very different" [N6, §4.1.2 p.21].

We found no attacker that edits a whole relation group in recorded CAN data and is tested against physics-only, data-only and physics-informed detectors together.

## What this set leaves open

Within the 32 papers read:

1. **Placement.** Physics has been added as inputs, as a loss and as a score. [N11] compares no physics, inputs only, physics only and a fusion on one dataset, but has no loss-only arm and sets thresholds with labels; [13] and [N5] mix loss and score so their effects cannot be split. No study compares the loss-only placement with the others at one false-alarm budget.
2. **Explicit vehicle equations on public real-car CAN.** Vehicle studies with explicit physics in a learner use simulated or rig data [13][15][16]; real-car learners use learned relations [3][N13].
3. **A consistent attacker on recorded CAN data,** tested against physics-informed detectors.

Already done, and therefore part of our method rather than our contribution: a physics-only detector next to learned ones [8][N3][N11], and thresholds fixed on attack-free data [1]. Two papers could not be read in full and must be checked before Stage 4: Gao et al. (Knowledge-Based Systems 2025), which learns signal relationships, and [N13].

## Methods at a glance

| Source | Data | Detector | Explicit physics, and where | Threshold set on | Headline result (locator) |
|---|---|---|---|---|---|
| [1] X-CANIDS | Real Hyundai Sonata, X-CANIDS | BiLSTM autoencoder | None | 99.3rd pct, attack-free dump5 | F1 ≥ 0.99 fabrication/masquerade, most streams (Table V) |
| [3] Digital twin (preprint) | Real Hyundai, HCRL log, 10 signals, about 6.5 min | LSTM forecaster | None (learned relations) | 3σ, calibration data | Detection 44.7–94.6%, FPR 17.5–39.6% (Table 4) |
| [4] CANShield | SynCAN, ROAD | CNN autoencoder ensemble | None | Percentile, FPR cap 0.1–1% | SynCAN masquerade TPR 0.43–0.69 (Table III) |
| [7] SAID | Sim, testbed, real vehicles | Dynamics rules | Rules | Safety constants | FN < 5%, no FP on tested messages (Table 8) |
| [8] CADD | 13 real traces + CarSim | Physics-structured fitted models | Model structure | Training error margin | Recall > 96%, FPR < 0.5%; LSTM < 30.7% TPR at ~4% FPR (§7.3.2) |
| [13] Philip et al. | Simulated platoon + brake rig | LSTM vs PI-LSTM | Loss and score | F1-optimal, labelled validation | F1 93.86 → 95.74% (Table III) |
| [N3] van Wyk et al. | Real Safety Pilot data, injected anomalies | CNN, Kalman, cascade | Decision cascade | F1-tuned | Hybrid +0.4 to 2.2 F1 over CNN (Table 1.6, dissertation) |
| [N4] Chahine & Noura | ICS testbed | USAD and others | Inputs | Max PA-F1 on evaluation split | PA-F1 0.6687 → 0.7343 (Table 4) |
| [N5] Zideh & Solanki | Power distribution sim | 1D conv autoencoder | Loss and score | 3σ rule | F1 37.66 → 94.00% (§IV-G) |
| [N11] PIWAD | BATADAL, SWaT, WADI | Autoencoder + physics streams | Input, loss, score, fusion | F1-optimal, labelled | Physics-only 0.912 vs fusion 0.928 (BATADAL, Table VI) |
| [N7] Erba et al. | WADI, BATADAL | Autoencoder | n/a (attack paper) | 99.5th pct, training | Recall 0.68 → 0.12 under constrained attack (abstract) |
| [N12] Mairaj ud din & Ahmed (preprint) | Simulated lane keeping | Five learned CAN IDSs, χ² | None (attack paper) | Matched 1% | Attack alarm rates ≤ 2.4% (abstract) |

## Sources (outside the word count)

Full bibliographic entries, DOIs and read levels: `project_proposal.md` §13 and `research/literature_tracker.md`. Papers cited here without an ID (Lazeski et al., VehicleSec 2026; EVAD, IEEE TVT 2019; Eslami et al., arXiv:2604.15996) are on the tracker's reserve list.
