# R5 - Evaluation protocols and attack design: full-text extractions

Status: COMPLETE. Date of reading: 2026-11-30. Full text read for N6, N7, N8, Pasqualetti (arXiv Part I), Lazeski, Xiang; abstract only for CITA and N9 (see §9).
Claim IDs: C3, G3, G4, M2, M3, RQ4-theory, Pitfalls (see project brief).

**Verdict summary per claim**
- C3: SUPPORTED for the common datasets (Lazeski §3.2, Verma abstract/§1.3) but NARROWED: Lazeski says X-CANIDS "may better reflect realistic attack characteristics" (untested); ROAD subtle attacks are hard for data-only detectors (Xiang §4).
- G3: NARROWED. Normal-only frozen thresholds at a fixed false-alarm budget exist in CAN (CITA, abstract; Xiang §2.1) and ICS (Urbina, Erba); none compares physics-augmented vs data-only CAN detectors.
- G4: NARROWED. Physics/correlation-consistent attackers exist in ICS (Erba, Urbina) and in theory (Pasqualetti); none found against a CAN detector. ROAD's four-wheel-speed attack injects values that are "all very different" (inconsistent).
- M2: SUPPORTED (Erba Q99.5; CITA attack-free quantile; Xiang 1-α quantile + 11.1 events/h; Urbina expected time between false alarms).
- M3: PARTLY SUPPORTED: drift + replay (Verma §3.4 on SynCAN; Erba; Lazeski); offset/freeze not named in these papers.
- RQ4-theory: SUPPORTED conceptually (Pasqualetti Lemma 4.1/Thm 4.3; Urbina §4); approximate relations + noise mean "zero" = "within normal residual spread".
- Pitfalls: SUPPORTED (within-capture splits, timestamp/file shortcuts, mismatched train/test conditions, simulated attacks, post-hoc thresholds, AUC-only ranking).

## 1. N6 - Verma et al., ROAD dataset guide, PLOS ONE 19(1):e0296879, 2024

**Version read:** publisher PDF (printable), https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0296879&type=printable - full text, 32 pp., all sections read via text extraction. Page numbers = PDF page "x / 32".

**Key content**
- Abstract (p.1): public data "usually with attacks that are too easily detectable to truly test the method"; datasets limited to real fabrication attacks and simulated attacks "often in synthetic data, lacking fidelity"; physical effects of attacks "not verified".
- §1.3 Consequences (pp.7-8): cites Rajbahadur et al.: 37/65 papers on simulated data, only 4/65 compare against a baseline. IDSs "often evaluated against inappropriate test data", e.g. works that "use attacks that disrupt timing, then ignore timing in evaluation to test payload-based detection".
- §3.3 HCRL Car Hacking (pp.15-16): transmission gap after attacks; car "was not being driven during the attacks", so "test data fundamentally differs from the training data outside of the injections, making it an unsuitable test set" -> a train/test non-comparability / shortcut pitfall.
- §3.4 SynCAN (pp.16-17): only other signal-level dataset; has "the most nuanced masquerade attacks (e.g., signal values slowly drifting from a real to a target value, or replayed from normal traffic)" (supports M3: drift/replay shapes exist). Drawbacks: "simulated attacks are inherently problematic since their effect on a vehicle cannot be verified"; no ambient test data, so hard to test "an IDS's false positive rate--an attribute of the utmost importance".
- §4.1.2 Correlated Signal attack (p.21): "The single ID communicating the four wheels' speeds (each is a two-byte signal) is injected with four false wheel speed values that are all very different." Effect: accelerator has no effect. Real fabrication + masquerade version created by post-processing. NB: the four values are mutually INCONSISTENT - this is the opposite of our "consistent group" attack; it is closer to our "whole-message" attack.
- §4.2 Obfuscation (pp.22-23): IDs anonymized (priority not preserved), data fields scrambled consistently per ID "in such a way that signals have been preserved"; make/model withheld.
- §4.4 Advantages (p.23): "ROAD provides many examples of attacks that cause discontinuities in signals or discrepancies between normally highly correlated signals." (i.e., ROAD's signal attacks are physics-INconsistent by design.)
- Fig 6 caption (p.25): attacks "more noticeable when the entire message is targeted (e.g., Correlated Signal Attack)"; 1-bit Reverse Light attack "difficult to discern without understanding more complex signal relationships".
- §6.3 (p.27): released signal data has no physical labels/units ("does not include the physical interpretation of the signals"); fabrication captures excluded from signal translation because "easily detected without consulting the frames' data fields".
- §5 Conclusion (p.24): remaining gaps: "real masquerade attack data; more real signal-translated CAN data with attacks"; "outside the scope of this paper to use the dataset to test IDS methods". No threshold or split protocol advice anywhere.

**Claim evidence**

| Claim | Verdict | Locator | Verbatim quote (<=25 words) |
|---|---|---|---|
| C3 | supports | Abstract p.1 | "usually with attacks that are too easily detectable to truly test the method" |
| C3 | supports | §1.3 p.8 | "many promising IDS methods, which are excessive for the easily detectable attacks in currently available data, are never truly evaluated" |
| C3 | narrows | §4.4 p.23 | "ROAD provides blatant to very subtle attacks for development and testing." (ROAD itself claims to partly fix C3 for subtle attacks) |
| G4 | supports (indirect) | §4.4 p.23 | "attacks that cause discontinuities in signals or discrepancies between normally highly correlated signals" |
| G4 | supports (indirect) | §4.1.2 p.21 | "injected with four false wheel speed values that are all very different" |
| M3 | supports (drift, replay) | §3.4 p.16 | "signal values slowly drifting from a real to a target value, or replayed from normal traffic" |
| M2 / G3 | silent | whole paper | no threshold rule; only stresses false-positive testing: "an attribute of the utmost importance" (§3.4 p.17) |
| Pitfalls | supports | §3.3 p.16 | "the test data fundamentally differs from the training data outside of the injections, making it an unsuitable test set" |
| Pitfalls | supports | §1.3 p.8 | "use attacks that disrupt timing, then ignore timing in evaluation to test payload-based detection" |
| Pitfalls | supports | §3.4 p.17 | "simulated attacks are inherently problematic since their effect on a vehicle cannot be verified" |

## 2. N7 - Erba et al., Constrained Concealment Attacks..., ACSAC 2020 (arXiv:1907.07487v3)

**Version read:** arXiv PDF v3 (12 Oct 2020), https://arxiv.org/pdf/1907.07487 - full text incl. appendices; two-column extraction garbled Table 2 cells, so Table 2 numbers below are taken only from the prose that restates them.

**Key content**
- Domain is ICS water distribution (BATADAL simulated, 43 sensors; WADI real testbed, 82 sensors), NOT CAN (§5.1-5.2).
- Detector (§4.1): autoencoder reconstruction-based; alarm if mean squared reconstruction error exceeds a threshold; following [51] "chose [threshold] as 99.5 percentile (Q99.5) of the average reconstruction error over the training set" (training set = normal data). Window parameter over consecutive readings. Also LSTM and CNN reconstruction detectors (§5.6; LSTM FPR = 0.01, CNN FPR = 0.01).
- Attacker model (§3.2): Unconstrained (read/write all features), Partially Constrained (read all, write subset), Fully Constrained (read+write one substation's features); plus Data Constrained (§5.5) - fraction of normal data.
- Attacks (§4.2-4.4): baseline replay (record from same time one day earlier); white-box iterative attack (coordinate descent with detector oracle, pushes highest-error feature until error < threshold); black-box learning-based attack (autoencoder trained on intercepted normal traffic that "translates anomalous data into normal data"). Key design idea: manipulated readings must respect learned correlations ("produce examples that do not violate correlations", §1 contributions).
- Results (prose): Abstract - "Recall drops from 0.68 to 0.12 by manipulating 4 sensors out of 82 in WADI". Unconstrained (§5, "Summary of Unconstrained Attacks findings"): replay of all features drives Recall to zero. Constrained replay (§5.5, Fig 2, Table 7): replaying a subset INCREASES Recall (e.g., WADI topology-based replay Recall 0.64) because of "contextual anomalies"; iterative 0.12, learning-based 0.36 (WADI); BATADAL topology-based: 0.36 replay, 0.34 iterative/learning. Conclusion §7: BATADAL Recall "dropped from 0.60 to 0.14" for both iterative and learning-based.
- No CAN, no vehicle physics, no explicit physical-equation residual detector; the detector learns correlations from data.

**Claim evidence**

| Claim | Verdict | Locator | Verbatim quote (<=25 words) |
|---|---|---|---|
| G4 | narrows (prior art exists in ICS, not CAN) | Abstract | "manipulate a subset of the sensor readings, leveraging learned physical constraints of the system" |
| RQ4-theory | supports (empirical analogue) | §1 contributions | "produce examples that do not violate correlations (outperforming replay attacks in constrained scenarios)" |
| RQ4-theory / design | supports | §5.5 summary | "if the replay attack is constrained to manipulate less the 95% of the features the detector's Recall increases due to contextual anomalies" |
| M2 | supports (ICS) | §4.1 | "chose [threshold] as 99.5 percentile (Q99.5) of the average reconstruction error over the training set" |
| M3 | supports (replay) | §4.2 | "the attacker can replay sensor readings that have been recorded while no anomalies were occurring in the system" |
| G3 | silent | - | Recall reported at a fixed detector threshold, but no physics vs data-only comparison |
| Pitfalls | narrows | §5.1 | rebuilt BATADAL attacks because original data "contained sensor data readings that were manually concealed" |

Note on G4: Erba's attacker keeps learned (statistical) correlations consistent, against a data-driven detector, in ICS. That is the closest prior art to our "consistent group" attack; our novelty is restricted to CAN + explicit vehicle-physics relations.

## 3. N8 - Urbina et al., Limiting the Impact of Stealthy Attacks on ICS, ACM CCS 2016

**Version read:** author-hosted PDF (NIST), https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=921616 (ACM DL PDF blocked to scripts; UCSC copy returned HTML). Full text read via text extraction; section numbers used (page numbers not reliable in extraction).

**Key content**
- §2 Background: physics-based detection = model predicts y^k, residual r_k = |y_k - y^k|. Stateless test: alarm "if yk - y^k = rk > tau" at each k. Stateful test: non-parametric CUSUM S_{k+1} = (S_k + r_k - delta)+, alarm if S_k > tau (persistent deviation).
- §2 survey (Table 1): observes prior physics-based work used different stateless/stateful tests and models but "have not been compared against each other"; most used stateless tests (§1 contribution iii-a).
- §3 Motivating example (pH plant): naive attacks are easily detected; "a sophisticated attacker can spoof deviations that follow relatively close the 'physics' of the system". If attacks are undetected by definition, TPR is always 0, so new metrics needed.
- §4 Stronger adversary model: attacker knows "the physical model we use, the statistical test we use, and the thresholds"; generates stealthy attack where detection statistic stays below threshold (greedy attacks for stateless and CUSUM given).
- §4 New metric: y-axis = maximum deviation imposed by undetected attacks per time unit; x-axis = expected time between false alarms E[T_fa], estimated as T_E / n_FA from attack-free runs, per threshold (Fig 8, Algorithms 1-2). Argues false alarm RATE is misleading (base-rate fallacy; variable decision times).
- §5 Results: "Stateful performs better than stateless detection" (Fig 14 caption); per-signal AR models miss multi-signal correlations; correlated physical models limit impact (§5, AR model discussion).

**Claim evidence**

| Claim | Verdict | Locator | Verbatim quote (<=25 words) |
|---|---|---|---|
| M2 (alarms per time) | supports | §4 "Computing the X-axis" | "telling security analysts that e.g., they should expect a false alarm every hour is a more direct and intuitive metric" |
| M2 (normal-data calibration) | supports | §4 | "counting the number of false alarms nFA for an experiment with a duration TE under normal operation (without attack)" |
| G3 | narrows (ICS precedent for fixed-false-alarm comparison of detectors) | §1 contrib. (iii) | "stateful tests are better in limiting the impact of stealthy attackers (for the same levels of false alarms)" |
| G4 | narrows (ICS precedent; physics-following attacker) | §3 end | "a sophisticated attacker can spoof deviations that follow relatively close the 'physics' of the system" |
| RQ4-theory | supports | §4 | "she generates a stealthy attack, where the detection statistic will always remain below the selected threshold" |
| RQ4-theory | narrows (impact bounded, not zero) | §4 Observation | "by forcing our adversary to remain undetected, we are effectively forcing her to launch attacks that follow closely the physical behavior" |
| Pitfalls (metric choice) | supports | §4 | "ROC curves are not a useful metric against a stealthy and adaptive adversary" (Fig 9 caption) |
| Design (multi-signal) | supports | §5 | "creating correlated physical models will limit the impact of undetected attacks" |

Implication: Urbina is ICS (no CAN), but supplies (a) the alarms-per-time x-axis our FA/h metric echoes, (b) a reason to add a CUSUM (stateful) variant of the physics residual, and (c) the idea that for a physics-consistent attacker detection rate is ~0 by construction, so we should report impact/size of attack that stays under threshold, not only detection rate.

## 4. Pasqualetti, Dorfler, Bullo - Attack Detection and Identification in CPS (IEEE TAC 2013)

**Version read:** arXiv:1202.6144v2, "Part I: Models and Fundamental Limitations" (preprint of the TAC paper), https://arxiv.org/pdf/1202.6144v2 - Sections III-IV read (definitions + detectability results). Numbering below is the arXiv preprint's; the TAC published numbering may differ (not checked - TAC version not accessible).

**Key content (RQ4-theory only)**
- §III Defs 1-3: static monitor (knows C and y only), dynamic monitor (knows E, A, C; "may exploit temporal relations among different measurements"), active monitor. Def 4: attack detected if monitor flag true.
- §III (after Def 5): an attack is undetectable "if it fails to be detected ... by every monitor in the same class".
- §IV Lemma 4.1 (Undetectable attack): attack undetectable by a static monitor iff y(x1, u_K, t) = y(x2, 0, t) for some initial states x1, x2, for all t in N0; if this holds for all real t >= 0 it is also undetectable by a dynamic monitor. Text before it: undetectable "if there exists a normal operating condition of the system under which the output would be the same".
- §IV Theorem 4.3 (static): output attack undetectable iff D_K u_K(t) in Im(C) - i.e. the falsified measurement vector is itself a valid output of some state (residual r(t) = (I - CC^+) D_K u_K(t) vanishes; see proof).
- §IV Theorem 4.5 (dynamic): undetectable iff attack excites only the zero dynamics (invariant zeros); Theorem 4.7: active test signals do not help in worst case; Remark 2: noise lets attackers hide further ("injecting a signal compatible with the noise statistics").

**Claim evidence**

| Claim | Verdict | Locator | Verbatim quote (<=25 words) |
|---|---|---|---|
| RQ4-theory | supports | §IV, text before Lemma 4.1 | "a cyber-physical attack is undetectable if there exists a normal operating condition of the system under which the output would be the same" |
| RQ4-theory | supports (formal) | §IV Lemma 4.1 | "undetectable by a static monitor if and only if y(x1, uK, t) = y(x2, 0, t) for some initial condition x1, x2" |
| RQ4-theory | supports (residual form) | §IV proof of Thm 4.3 | "r(t) = (I - CC†)DK uK(t), and the attack set K is undetectable if and only if DK uK(t) ∈ Im(C)" (pseudo-inverse symbol lost in text extraction; restored) |
| RQ4-theory | narrows | §I Contributions | "static detection procedures are unable to detect any attack affecting the dynamics, and that attacks corrupting the measurements can be easily designed to be undetectable" |
| M3 (replay) | supports | §IV, remark after Thm 4.7 | "replay attacks are not worst-case attacks" |

Mapping to our project: our physics checks are memoryless algebraic relations on measured signals (static-monitor analogue, plus d/dt relation which is a weak dynamic check). Our "consistent group" attack = choosing falsified outputs that lie in the set of outputs consistent with the checked relations (the Im(C) analogue), so residual = 0 by construction and a relation-only detector cannot flag it. Caveat: our relations are approximate (slip, noise, tyre radius), so "zero" is "within normal residual noise" (cf. Remark 2). Our setting is not a linear descriptor system - cite as conceptual grounding, not as a formal proof.

## 5. Lazeski et al., "WIP: On the Real-World Applicability of Automotive CAN IDS", USENIX VehicleSec '26

**Version read:** USENIX open-access PDF, https://www.usenix.org/system/files/vehiclesec26-lazeski.pdf - full text (Proc. pp.135-145, incl. Tables 1-3). Authors: Lazeski, Zohner, Hamborg, Krauss, Wiesmaier.

**Key content**
- Scope (§3.1 Limitations): decision trees only; "scoped exclusively to per-frame, binary intrusion detection". Datasets: Car Hacking, OTIDS, Survival, can-train-and-test, Car Hacking Attack & Defense (§3.2). X-CANIDS and ROAD NOT analysed.
- §3.2 (p.138): DoS uses CAN ID 0x000 with all-zero payload in four datasets; spoofing uses static payloads absent from benign traffic ("classification relies more on memorization than on the detection of semantic inconsistencies"); CT&T speed spoofing uses three fixed values (0, 10, 60 mph).
- §3.3 / Table 1: DTs reach ~100% on DoS and spoofing; replay is hardest (F1 54.7%-76.4%) and models overfit on absolute timestamps.
- §3.4 (pp.140-141): under an adaptive attacker the learned rules are bypassed; "an adversary can observe valid payload ranges and inject within-range values".
- §3.5 (p.141): three limitations - static unique ID/payload combos; incomplete benign coverage; "file-level separation, timestamp discontinuities, and labeling ambiguities introduce structural artifacts" exploited as shortcuts.
- §4 Conclusion (p.141): proposes rule-based (DBC) pre-filtering then ML on residual traffic; "the bottleneck is dataset realism, not model choice". Future work: extend to "X-CANIDS [14] which may better reflect realistic attack characteristics".

**Claim evidence**

| Claim | Verdict | Locator | Verbatim quote (<=25 words) |
|---|---|---|---|
| C3 | supports | Abstract | "many commonly used CAN IDS datasets only include simple and easily distinguishable attacks" |
| C3 | supports | §3.2 p.138 | "attack messages whose CAN ID and payload combinations never occur in benign traffic are trivially easy to classify" |
| C3 | narrows (for OUR dataset) | §4 Future Work p.141 | "X-CANIDS [14] which may better reflect realistic attack characteristics" - X-CANIDS was not tested, so C3 is not demonstrated for X-CANIDS |
| Hypothesis (physics+ML) | supports (opinion) | Abstract | "detection strategies founded upon vehicle specifications and domain knowledge, in combination with ML tools, may offer more transparent and reliable protection" |
| M3 (replay; in-range injection) | supports | §3.4 p.141 | "an adversary can replay a carefully selected frame subset and align timing to the current bus schedule" |
| Pitfalls | supports | §3.5 p.141 | "file-level separation, timestamp discontinuities, and labeling ambiguities introduce structural artifacts that models exploit as shortcuts" |
| Pitfalls | supports | §3.3 / §3.4 | "ML-based IDS models consequently overfit on timestamps, yielding very poor generalization" |
| G3, G4 | silent | - | no thresholds (supervised DTs, FPR/FNR/F1 only), no multi-signal consistent attacker |

## 6a. CITA - Zhan, Qin, Wang, IoTAIEE 2026 (doi 10.1109/IOTAIEE70863.2026.11749388)

**Version read:** NOT ACCESSIBLE in full (OpenAlex: closed access, no repository copy; no arXiv preprint found). **ABSTRACT ONLY** (via OpenAlex), clearly labelled.

**Key content (abstract only)**: timing-only detector (inter-arrival times normalised by base period; eight window statistics; Fisher pooling). Threshold "read from an attack-free quantile"; reports "recall at a 10^-3 false-alarm rate" (0.265 -> 0.318) on four Car-Hacking captures "evaluated after removing every attacker frame". Motivation: detectors "are usually ranked by threshold-free criteria such as AUC, whereas a deployed system operates at a fixed false-alarm budget".

| Claim | Verdict | Locator | Verbatim quote (<=25 words) |
|---|---|---|---|
| M2 | supports | Abstract | "pools them by Fisher's rule under a threshold read from an attack-free quantile" |
| G3 | narrows (protocol exists in CAN, but timing-only, no physics comparison) | Abstract | "a deployed system operates at a fixed false-alarm budget" |
| Pitfalls (AUC-only ranking) | supports | Abstract | "Window-level intrusion detectors are usually ranked by threshold-free criteria such as AUC" |
| C3 | silent/indirect | Abstract | evaluates on Car-Hacking "after removing every attacker frame" (i.e., to remove the trivial injected-frame shortcut) |

Unverified from full text: whether the quantile is taken on a separate attack-free recording or on training data; the exact quantile.

## 6b. Xiang, Yang, So - Target-Adaptive CAN IDS..., Electronics 15(20):4865, 2026 (MDPI)

**Version read:** publisher PDF via mdpi-res.com (electronics-15-04865.pdf), 22 pp., full text (mdpi.com HTML blocked; PDF accessible). Page = "x of 22".

**Key content**
- Features (§2.2, pp.4-5): 12-dim "decoder-free" residuals: byte-level payload deviations (median/MAD per byte), timing, identifier/transition surprise. NOT decoded physical signals.
- Calibration (§1 p.2; §2.1 p.3; §2.3-2.4 pp.6-7): "trusted normal commissioning traffic defines local residual references, fits an anomaly detector, and supplies a separate calibration partition"; "Feature design, model fitting, and threshold selection use normal traffic". Baselines include "Window Percentile" = "empirical 1 - α quantile of calibration-window scores" (p.6). Main rule = empirical block-rank at α = 0.05.
- Split (§2.4 p.6-7): PRIMARY split is chronological WITHIN a capture (first 40% of the clean prefix -> commissioning; remainder + attack stream -> evaluation). Capture-disjoint and leave-one-capture-out are secondary; AUPRC falls 0.622 -> 0.553 / 0.521 (§3, p.16; abstract).
- Alarms per hour (§3 p.11): FPR 0.072 "corresponds to approximately 108 positive benign blocks per hour"; "11.1 merged false-alarm events per hour" (10 s merge, 30 s refractory). Also reports latency, 5 seeds, AUROC/AUPRC/MCC.
- Post-hoc matched-FPR analysis is explicitly flagged as "retrospective" (p.12) - i.e., authors separate it from the frozen primary operating point.
- ROAD replication (§3): targeted fabrication and simulated masquerade "remained below approximately 0.12" AUPRC; Discussion (p.19) explains why and recommends physics-plausibility checks.

| Claim | Verdict | Locator | Verbatim quote (<=25 words) |
|---|---|---|---|
| M2 | supports | §2.1 p.3 | "A disjoint normal calibration partition determines the alarm rule." |
| M2 (FA/h) | supports | §3 p.11 | "The primary evaluation yielded 11.1 merged false-alarm events per hour, with 10 s merging and a 30 s refractory interval." |
| G3 | narrows (normal-only frozen threshold + FA/h already exists for CAN, but payload-byte residuals, no physics vs data-only comparison) | §2.1 p.3 | "Feature design, model fitting, and threshold selection use normal traffic in the clean protocol" |
| Pitfalls (within-recording split) | supports | Abstract; §3 p.16 | "Capture-disjoint and leave-one-capture-out AUPRC values decreased to 0.553 and 0.521." |
| Pitfalls (post-hoc thresholds) | supports | §3 p.12 | "aligned thresholds post hoc to an evaluation-set benign block FPR near 0.05. This retrospective diagnostic" |
| G4 / project motivation | supports | §4 p.19 | "Evaluation should include subtle attacks, benign state changes, and manipulations that retain physically plausible trajectories." |
| Hypothesis | supports | §4 p.19 | "A semantics-aware layer could add decoded-signal plausibility, rates of change, and cross-signal or vehicle-state consistency" |
| C3 | narrows (ROAD masquerade/fabrication are HARD for data-only statistics; AUPRC < ~0.12) | §4 p.19 | "low-rate manipulations can preserve these distributions while altering signal meaning" |

## 7. N9 - Rajapaksha et al., AI-Based IDS for In-Vehicle Networks: A Survey, ACM CSUR 55(11), 2023

**Version read:** NOT ACCESSIBLE in full. ACM DL PDF and the RGU repository copy (https://rgu-repository.worktribe.com/preview/1887297/...) both return HTTP 403 / Cloudflare challenge to scripted access; no arXiv version exists (arXiv API search found none). **ABSTRACT ONLY** (OpenAlex), plus one secondary characterisation.

- Abstract: surveys "AI-based in-vehicle IDS from 2016 to 2022 (August) with a novel taxonomy"; reviews "detection techniques, attack types, features, and benchmark datasets"; "identifies the limitations of existing proposals, and gives recommendations for future research directions".
- Secondary (Lazeski et al. 2026, §2.4): Rajapaksha et al. "highlight inconsistencies in evaluation practices and dataset realism" (Lazeski's wording, not the survey's).

| Claim | Verdict | Locator | Verbatim quote (<=25 words) |
|---|---|---|---|
| C3 / Pitfalls | supports (secondary only) | Lazeski §2.4 | "Rajapaksha et al. [35] both highlight inconsistencies in evaluation practices and dataset realism" |
| G3, G4, M2, M3, physics-aware detection | cannot assess | - | full text not read; no section locators available. Do NOT cite N9 for these claims until full text is read manually. |

## 8. Implications for our evaluation protocol and attack design

- **Do not use X-CANIDS built-in attacks as the main test** - but do not claim they are "too easy" for X-CANIDS specifically: Lazeski (§4) explicitly says X-CANIDS "may better reflect realistic attack characteristics" and did not test it. Frame C3 as "for the widely used datasets (Car Hacking, OTIDS, Survival, CT&T, Car Hacking Challenge) attacks are trivially separable [Lazeski §3.2; Verma §1.3]; we inject our own signal attacks to control type, size and physical consistency". If we use X-CANIDS's attacks, report them as a secondary check.
- **Split by whole recording** - Xiang's primary split is within-capture chronological and AUPRC drops 0.622 -> 0.553/0.521 under capture-disjoint/LOCO; Verma §3.3 shows train/test recorded under different conditions (car not driven) makes test sets invalid; Lazeski §3.5 shows file-level and timestamp shortcuts. -> Our whole-recording split is justified; additionally check that normal-test recordings cover similar driving states to training (else FA/h is inflated) and never feed absolute timestamps or recording IDs as features.
- **Threshold** - percentile on attack-free data is established (Erba §4.1: Q99.5 of training reconstruction error; CITA: attack-free quantile; Xiang: separate normal calibration partition, 1 - α window quantile). Our refinement (99.9th pct on a *separate normal validation recording*, frozen before test, identical rule for physics and data-only detectors) is a protocol choice, not a novelty claim on its own. G3 should be stated narrowly: "no study found compares physics-augmented vs data-only CAN detectors under a frozen normal-only threshold at an equal false-alarm budget".
- **Report FA/h, not only FPR or AUC** - Urbina §4 (expected time between false alarms; FPR is misleading via base-rate fallacy; ROC useless against stealthy adversary); CITA (AUC vs fixed budget); Xiang (blocks/h vs merged events/h). Define the alarm event explicitly (per window vs merged events with refractory period) since Xiang shows 108 blocks/h vs 11.1 events/h for the same FPR.
- **Avoid post-hoc threshold matching** - Xiang labels its matched-FPR comparison "retrospective"; we should only use post-hoc matching as a clearly labelled diagnostic.
- **Add a stateful (CUSUM) variant** of the physics residual - Urbina §5: stateful beats stateless at the same false-alarm level; important for slow drift attacks.
- **Attack shapes (M3)** - drift and replay attested (SynCAN via Verma §3.4; Erba §4.2 replay; Lazeski §3.4 replay/in-range injection; Pasqualetti cites replay). Offset and freeze not found as named shapes in these papers (check other extraction files). Whole-message wheel-speed attack is directly precedented by ROAD's Correlated Signal attack (inconsistent values) - cite it as the "inconsistent group" baseline for our "consistent group" attack.
- **Consistent group attack (G4, RQ4)** - Strong conceptual precedent outside CAN: Pasqualetti Lemma 4.1 / Thm 4.3 (undetectable iff outputs coincide with some normal operating condition; residual vanishes), Urbina §4 (attacker knows model+threshold, keeps statistic below threshold), Erba (constraint-respecting concealment drops recall 0.68 -> 0.12 in WADI; partial replay that breaks correlations raises recall). So G4 must be narrowed to "no CAN/vehicle study found". Expected result for RQ4: the physics detector's detection of the consistent-group attack ~ false-alarm rate; report this as a confirmation of theory, and add (a) Urbina-style impact metric (how large a consistent manipulation stays under threshold), (b) whether the data-only detector still catches it (temporal/learned correlations outside the checked relations).
- **Partial-consistency attacks** - Erba §5.5 suggests a useful intermediate: edit only a subset of the related signals (e.g., 2 of 4 wheel speeds, or speed without acceleration). Expect physics residuals to fire; include as a size/coverage sweep.
- **Noise caveat for RQ4-theory** - our relations are approximate (tyre slip, quantisation, CAN timing); "zero residual" means "within the normal residual distribution" (Pasqualetti Remark 2: attacks can hide within noise statistics).

## 9. Access limits

- N9 Rajapaksha (ACM CSUR 2023): full text blocked (ACM 403; RGU repository Cloudflare); abstract only. Needs manual download in a browser.
- CITA (IoTAIEE 2026): closed access, abstract only; quantile level and calibration data source unverified.
- Pasqualetti et al.: read arXiv Part I preprint (1202.6144v2), not the TAC 2013 version; theorem/lemma numbers may differ in TAC.
- Urbina et al.: read NIST-hosted author PDF; page numbers not recorded (section locators used).
- Erba et al.: Table 2 cells garbled in text extraction; only numbers restated in prose/abstract are used.
- Verma et al.: complete publisher PDF; page numbers from PDF footers (+/- 1 page at page breaks).
- Xiang et al.: complete publisher PDF (mdpi-res.com); mdpi.com HTML and preprints.org blocked.
- Lazeski et al.: complete USENIX PDF.
