# R1 Learned baselines: full-text extraction (X-CANIDS, CANival, CANShield, Digital Twin, LGOVAD)

Status: complete (2026-11-30). Full text read for [1], [4], [3]; CANival and LGOVAD only abstract (+ CANival code). Page numbers are PDF page numbers of the version read.

## 1. [1] X-CANIDS (Jeong, Lee, Lee, Kim; IEEE TVT 73(3), 2024)

- **Read:** arXiv:2303.12278v3 (14 Mar 2024, "Accepted version" for IEEE TVT, DOI 10.1109/TVT.2023.3327275), https://arxiv.org/pdf/2303.12278v3. Coverage: FULL (17 pp., all sections, tables I-VIII, Figs 1-9). Page numbers below are the PDF's printed page numbers.
- **Data:** real car, Hyundai LF Sonata 2017, chassis CAN via OBD-II, Kvaser Memorator Pro 2xHS; seven captures M1-M7 (Table I, p. 6). Six driving recordings on urban roads in Seoul (18.7-21.7 km each, 22-37 min), one stationary (M7). Decoded with OpenDBC `hyundai_2015_ccan.dbc`; 62 streams, 688 signal types (p. 6). After dropping static signals and checksum/counter keywords: **107 signals from 35 streams** used (p. 7).
- **Split:** "we selected old datasets M1-M4 as the training set, new dataset M5 as the validation set, and the newest M6 as the test set" (§IV, p. 6). M7 (stationary) is listed as "Training" in Table I but is used only for the ablation curve 4/5 in Fig. 8 (§V-D, p. 11).
- **Signals / physics:** none explicit. No physical relation is coded. The autoencoder sees 107 signals jointly; the window "helps the autoencoder to understand the time series and lateral relationships between the signals" (§III-B4, p. 5). Implicit R1 evidence: in the masquerade on `316 VS`, "other speed-related signals exhibited high error rates simultaneously, including the four wheel speed signals that are defined in stream 386h" (§V-F, p. 12). Wheel speeds (386h WHL_SPD11), yaw rate (220 YAW_RATE), RPM, vehicle speed are among the decoded signals (Fig. 9, p. 13).
- **Detector:** autoencoder on sliding window S (w x 107), sampling Δt; six layer types compared (FC, Conv1D, Conv2D, SepConv1D, LSTM, BiLSTM); BiLSTM best (val MSE 4.686e-4, Fig. 6, p. 8). Final Δt = 0.005 s, w = 150 (§V-A2, p. 8). FCN autoencoder was a tested candidate but worse than BiLSTM (Fig. 6). Physics enters: nowhere.
- **Training data:** attack-free driving only (self-supervised); Adam, lr 1e-4, up to 2,000 epochs, early stopping patience 50 (p. 7).
- **Threshold rule (§III-D2, p. 5):** per-signal scale θ_i = mean + 3·std of signal-wise loss on the *training* set; error rate r_i = l_i/θ_i on the *validation* set (M5); alarm threshold τ = q-th percentile of max(r) over validation, "0.95 ≤ q ≤ 1"; used **q = 0.993, τ = 28.2** (p. 8). How q was chosen is not stated. Note: Δt and w were tuned by AUC on "a test set with six attacks" (p. 8) - i.e., hyper-parameters selected with attack data (possible leakage; the paper does not discuss it).
- **Attacks (§II-D p. 3; §V-B p. 8):** fuzzing, fabrication, suspension, masquerade, replay, all simulated by the authors on M6 in the window 480-1440 s ("label-balanced"). 17 fuzzing sets (10-2,000 msg/s), 105 sets for fabrication/masquerade/suspension (each attack on every stream contributing features), 4 replay sets; 126 experiments total. Payload content of fabrication/masquerade is not specified beyond "arbitrary messages"/"well-crafted"; no offset/drift/freeze shapes, no multi-signal consistent attack.
- **Metrics / key results:** precision, recall, F1 per 5 ms window; AUC for tuning.
  - Fuzzing: recall 0.911 at 10 msg/s, ≈1 above; "precision was always higher than 0.998, indicating a false positive rate of less than 0.002" (Table IV, p. 9 text).
  - Fabrication avg F1 0.962; masquerade avg F1 0.962 (P 0.980, R 0.972); F1 ≈ 0.999 on most streams, but stream **381h missed (recall 0.0406, F1 0.078)** and lower precision on 044h, 5A0h, 5B0h (Table V, p. 10).
  - Suspension avg F1 0.408 (recall 0.329): "X-CANIDS is less effective for suspension attacks" (p. 9).
  - Replay F1 0.996-0.9996 (Table VI, p. 10).
  - ROC AUC 0.9929 vs CANnolo 0.8993 vs CANnolo+BiLSTM 0.9517; trained on stationary M7: 0.6100; M7 without CAN DB: 0.4699 (Fig. 8, p. 10-11).
  - Latency 38.25-73.25 ms on Jetson AGX Xavier, batch 8 (Eq. 9, p. 11).
- **Baselines:** CANnolo (LSTM AE on payload bits), CANnolo+BiLSTM (§V-C).
- **Spread over runs:** none reported (single model, single test drive M6; no seeds/CIs).
- **Stated limitations (§VII-A, p. 15-16):** one vehicle only; weak on suspension attacks (plan to add time-interval features); worst-case latency 73 ms vs 10 ms streams.
- **Are dataset attacks easy?** For this detector, fuzzing/fabrication/masquerade/replay reach F1 ≈ 0.999 on nearly all streams; only suspension and one stream (381h) are hard. Authors' conclusion: method "offers an advantage for masquerade attacks that cannot be detected by time-interval- or sequence-based IDSs" (p. 16).

## 2. [4] CANShield (Shahriar, Xiao, Moriano, Lou, Hou; IEEE IoT-J 2023)

- **Read:** arXiv:2205.01306v4, https://arxiv.org/pdf/2205.01306v4 (header "IEEE INTERNET OF THINGS JOURNAL, VOL. XX, NO. X, AUGUST 2023"; "A version of this paper is accepted by IEEE Internet of Things Journal"). Coverage: FULL text (17 pp.); figure contents (Figs 7-13) seen only as captions/axis text. Locators are section numbers + PDF page.
- **Data:** (a) SynCAN (ETAS; "built on actual CAN traces, emulating the characteristics of the real CAN traffic"; 20 signals; 16.5 h train / 7.5 h test; attacks created by post-processing) (§V-A1, p. 8). (b) ROAD (ORNL, real vehicle, real injections; 3.5 h, 3 h train / 30 min test; decoded with CAN-D) (§V-A2, p. 8). Neither is X-CANIDS. ROAD obtained raw from ORNL (footnote 2, p. 7).
- **Signals / physics:** no explicit physical model. Signals are pre-selected ("m pre-selected high-priority signals") and reordered by Pearson-correlation hierarchical clustering so CNN filters see correlated neighbours (§IV-A, p. 5). Authors justify the data-driven route: "as there are neither explicitly defined states of the vehicle, nor any analytical model for that, we use a data-driven approach" (§IV-C, p. 6). ROAD: 7 attacked signals + 2 highly correlated signals each (§V-A2, p. 8). R1 touched only via the ROAD "Correlated signals" attack (wheel speeds) - detected by learned correlation, not a coded relation.
- **Detector:** forward-filled signal queue → n views at sampling periods T (final: w = 50, T ∈ {1, 5, 10}) → one 2D-CNN autoencoder per view (filters 32-16-16-32-1, LeakyReLU, sigmoid out; Adam lr 2e-4; MSE; 100 epochs; transfer learning between views) → three-step loss analysis → ensemble mean score (§IV-C/D; §V-B1, p. 9; §VI-A1, p. 12). Physics enters: nowhere.
- **Training data:** normal (attack-free) training split of each dataset.
- **Threshold rule (§IV-D, Algorithm 1, p. 6-7; §V-B2, p. 9):** on "a random 10% of the samples from the training data": R_Loss = p-th percentile per signal, R_Time = q-th percentile of per-signal violation counts, R_Signal = r-th percentile of anomaly scores; final p = 95th, q = 99th (§VI-A1, p. 12). But: "We do an extensive grid search with all the combinations of threshold ranging from 90% to 99.99% as p, q, and r ... to evaluate CANShield and maximize detection performance" and "we evaluate different detection scenarios by setting 0.1%, 0.5%, and 1% as the maximum threshold for the false positive rate (FPR)" (§V-B2, p. 9). Text does not state that the FPR cap is enforced on attack-free data only; percentile choice was tuned for detection performance (so not strictly frozen on normal data).
- **Attacks:** SynCAN (Table I, p. 8): flooding, suppress, plateau (constant value), continuous (gradual drift away from true value), playback (replay of recorded values). ROAD masquerades (Table II, p. 8): correlated signals (wheel speeds), max speedometer, max coolant temp, reverse light, (+ RPM per text). Attacks are the datasets' own; none built by the authors. No physics-consistent group attack.
- **Key results (Table III, p. 12):** AUROC CANShield-Ens / CANet: flooding 0.997/0.979, suppress 0.985/0.882, plateau 0.961/0.983, continuous 0.870/0.936, playback 0.948/0.974, avg 0.952/0.951. TPR/FPR (right panel): CANShield-Ens plateau 0.486/0.009, continuous 0.427/0.01, playback 0.689/0.008; CANet plateau 0.955/0.025, continuous 0.765/0.006. ROAD: "detects all the attacks on the ROAD dataset with an AUROC score of ≈ 1.00" (§VI-A2, p. 12); AUPRC ≈ 1.00 (Fig. 11b). SynCAN masquerade AUPRC 0.65-0.88 (§VI-A3, p. 12). Latency ~1 ms laptop, ~10 ms Raspberry Pi (p. 13).
- **Baselines:** CANShield-Base (single AE, mean abs loss), CANet, Reconstructive (per-signal AE), Predictive (per-ID LSTM) (§V-B4, p. 9-10).
- **Spread over runs:** none reported.
- **Stated limitations (§VI-E, p. 14):** need DBC/reverse-engineering; need "very dynamic high-fidelity" training data covering diverse driving. Also: SynCAN attacks "were created in post-processing without any physical verification. Hence, some attacks may align with the actual data and lose the malicious property" (p. 13).
- **Easy attacks?** ROAD masquerades: "As all the attacks in the ROAD dataset are closely aligned with the plateau attack in the SynCAN dataset, both the individual and ensemble models show high performance" (§VI-A2, p. 12). Drift-type (continuous) is the hardest.

## 3. [3] Digital-Twin IDS (Rahman, Salek, Chowdhury; arXiv:2608.17093, 2026)

- **Read:** arXiv:2608.17093 (no version suffix; PDF title page "Submitted 08/01/2026"), https://arxiv.org/pdf/2608.17093. Coverage: FULL (20 pp. incl. refs); Figs 2-4 seen only as captions. Pages = PDF page numbers. Table 4 values verified with a table-mode text extraction.
- **Data - is it X-CANIDS? NO.** "The dataset considered in this study is a real-world Hyundai/Kia CAN log (Seo et al. 2018)" decoded with `hyundai_kia_generic.dbc` and `hyundai_santafe_2007.dbc` (Methods, p. 6). Seo et al. 2018 = GIDS (PST 2018) (ref list, p. 19). (Inference, not stated in paper: that is the HCRL Car-Hacking source, not X-CANIDS.) Only 4 messages used (EMS11 0x316, EMS12 0x329, EMS14 0x545, TCU_Data 0x43F), resampled to a **50 ms grid**; usable session **7,777 rows** (≈6.5 min) (p. 6, 9). Split: 10 blocks, 60/15/25 → 4,660 train / 1,160 calibration / 1,957 attack-substrate rows (p. 9).
- **Signals / physics:** 17 inputs (8 numeric incl. N rpm, TQI, VS, TPS, TEMP_ENG, VB, BAT_Alt_FR_Duty, InputShaftSpeed; one-hot CurrentGear (7), GearSwitch (2)) (Table 1, p. 8). Relations are justified only by Pearson / lagged correlation (e.g., N-InputShaftSpeed r = 0.83, VS-InputShaftSpeed r = 0.77) (p. 7). No equation is coded. Closest to our R5 (rpm vs speed within gear) - learned implicitly, not explicit. R1-R4, R6: absent (no wheel speeds, yaw, accelerations).
- **Detector:** shared-encoder LSTM (hidden 128), 24-step (1.2 s) window, heads: 7-target Huber regression + 2 classification heads; Adam 1e-3, batch 64, 50 epochs; checkpoint by lowest calibration loss (p. 9). "Physics" enters only as the claim that the LSTM learns "physical relationships"; no physics loss, no physics features. Plus "adaptive rollout" (substitute own predictions when violation rate >60% in 20 steps; release at ≤10% over 40; anchor 10 of every 200 steps) (p. 11, Table 3).
- **Threshold rule (p. 10):** per signal, flag "if the absolute residual K exceeds 3 times the standard deviation of the absolute residual observed on calibration data"; categorical: any misclassification. Calibration partition is attack-free and separate from training. No FPR budget / percentile.
- **Attacks (built by authors; p. 9-10, Table 2):** message-level substitution after assumed bus-off of the sender (timing preserved). Plateau (freeze), continuous drift (rate = mean |Δ| from train), playback/"masquerade" (genuine earlier segment of same block), all on N, TQI, VS of EMS11; plus **gear masquerade**: same donor window spliced into InputShaftSpeed, CurrentGear, GearSwitch "simultaneously ... preserving physical coherence among the gear-cluster signals while remaining inconsistent with the vehicle's actual state" (p. 10). Duration 40% of block (~78 steps, 3.9 s). Hardware-in-the-loop replay on Arduino/MCP2515 (p. 11).
- **Key results (Table 4, p. 13; mean ± SD over 10 blocks):** detection % / twin FPR %: plateau 61.8±36.3 / 33.0±27.1; drift 94.6±4.8 / 39.6±24.8; masquerade 89.2±21.5 / 34.5±28.3; gear masquerade 44.7±37.3 / 17.5±16.7. Baseline (Müter range + plausibility): detection 0.0 for all; FPR 0.1-0.3%. Real-time: mean latency 0.68-0.86 ms, max 4.57 ms (Table 5, p. 14).
- **Baselines:** only the non-learned range/plausibility sensors (Müter et al. 2010) (p. 10). No CANShield/X-CANIDS/AE baseline.
- **Spread:** SD over 10 blocks reported (large). Single model/seed.
- **Stated limitations:** "relatively high false positive rate across the board, ranging from 17.5% to 39.6%" (p. 12); "the twin tends to remain in closed-loop mode even after passing the attack region ... This leads to the unfortunate case of the twin having a high overall FPR" (p. 13). Plateau/gear attacks "remained locally plausible" (Conclusions, p. 15). Note: FPR is measured on non-attack steps *inside attacked blocks*, so part of it is post-attack lingering of the rollout, not false alarms on clean driving.

## 4. N1 CANival (Kang, Vo, Kim, Hong; Vehicular Communications 50:100845, 2024)

- **Read:** full text NOT ACCESSIBLE. Paper is open access (CC BY per Semantic Scholar/OpenAlex) but sciencedirect.com returned HTTP 403 to automated fetch; Elsevier API without key refused; UWA repository (https://research-repository.uwa.edu.au/en/publications/b85813ab-80de-4d0f-976a-48ca7e50851a) holds no PDF. Used instead: (a) **abstract** (OpenAlex, reconstructed verbatim); (b) the authors' **code repository** https://github.com/trifle19/CANival (linked from the HCRL site). Code evidence is labelled [code]; it is not the paper and may differ from it.
- **[abstract] Design:** "multimodal analysis framework named CANival, which consists of time interval-based and signal-based analyzers developed by designing a novel Time Interval Likelihood (TIL) model and optimizing an existing model CANet."
- **[abstract] Results:** on "X-CANIDS Dataset and SynCAN, achieving average true positive rates of 0.960 and 0.912, and true negative rates of 0.997 and 0.996, respectively" (i.e., FPR ≈ 0.3% and 0.4%). Motivation: "no IDS has been able to accurately detect all types of attacks against the CAN bus."
- **[code] How X-CANIDS is used:** train = `dump[1-4]`, valid = `dump5`, test = `dump6-*` attack files (CANet Train / TIL notebooks) - same split as [1]. Attack files in the public dataset carry labels fuzz, repl, fabr, susp, masq ("Mas. Switch" in plot labels); results are macro-averaged over per-stream attack files.
- **[code] Signals:** 107 signals (82 continuous + 25 categorical lists) decoded with `hyundai_2015_ccan.dbc`, including WHL_SPD_FL/FR/RL/RR (902), YAW_RATE, LAT_ACCEL, LONG_ACCEL (544), SAS_Angle (688), VS (790), N, CR_Mdps_StrAng - i.e., all inputs for our R1-R6 are present in the public set. Scaling uses DBC min/max (as in [1]).
- **[code] Threshold rule:** CANet MSE threshold = `np.quantile(valid, 0.9999)` on the validation file (dump5) for X-CANIDS (0.999 for SynCAN); TIL threshold = 0.001 quantile of log-likelihood z on validation (0.0001 for SynCAN). So: percentile on attack-free validation data.
- **Physics:** none visible in abstract or code. Data/split/attack details beyond this, per-attack tables, runs/seeds, limitations: unknown (full text not read).

## 5. LGOVAD (Xu, Zhang, Hou; Alexandria Engineering Journal 134:308-320, 2025)

- **Identified via OpenAlex:** "Learnable graph ODE networks for anomaly detection in CAN-FD vehicle networks", doi 10.1016/j.aej.2025.12.020 (published 2025-12-17; gold OA, CC BY).
- **Read:** full text NOT ACCESSIBLE (sciencedirect 403; Elsevier API rate-limited/keyless). **Abstract only** (OpenAlex). Everything below is from the abstract.
- **Data:** "Experiments on real CAN-FD datasets"; cross-domain check on SWaT and WADI. Vehicle/dataset name not given in abstract. (Inference: X-CANIDS is CAN 2.0 chassis data, so LGOVAD's CAN-FD data is probably not X-CANIDS - unverified.)
- **Method:** "The Semantic Extractor decodes interpretable physical signals based on the raw CAN messages. Then the Semantic Relationship Perception module discovers the hidden dependencies between vehicle parameters dynamically by employing a dual-branch graph learning strategy"; then a graph ODE models temporal evolution. Dependencies are learned, not specified physics (no relation equations mentioned).
- **Results:** "LGOVAD achieves F1 scores 1.27-11.51% higher than specialized in-vehicle detectors (CANet, CANShield, PSEAD) and 3.48-16.42% higher than general multivariate temporal methods (GTA, FuGLAD)."
- **Motivation relevant to C2:** "Without the knowledge of the logical relation of messages, models are very likely to produce a large amount of false positives."
- Threshold rule, attacks, FPR, runs, limitations: unknown.

## 6. Claim evidence

Paper keys: XC = X-CANIDS [1]; CS = CANShield [4]; DT = Digital Twin [3]; CV = CANival (abstract/[code]); LG = LGOVAD (abstract). Symbols lost in PDF extraction are shown in [ ]; ASCII hyphens replace en dashes.

| Claim | Verdict | Locator | Short quote (verbatim) |
|---|---|---|---|
| C1 | supports | XC §VII-B p.16 | "offers an advantage for masquerade attacks that cannot be detected by time-interval- or sequence-based IDSs" |
| C1 | supports | CS Abstract p.1 | "advanced attackers can inject false data to the signal/semantic level, while looking innocuous by the pattern/frequency of the CAN messages" |
| C1 | supports | DT Lit. review p.5 | "by design cannot detect an attack that preserves all three while only altering the message payload" |
| C1 | narrows | XC §V-B2 p.9; CV abstract | XC misses suspension (avg F1 0.408) and plans timing features; CV: "no IDS has been able to accurately detect all types of attacks against the CAN bus" (value-based is necessary, not sufficient) |
| C2 | supports (DT only) | DT Results p.12; Table 4 p.13 | "relatively high false positive rate across the board, ranging from 17.5% to 39.6%" |
| C2 | narrows | DT p.13 | "the twin tends to remain in closed-loop mode even after passing the attack region" (FPR counted inside attacked blocks; 3σ rule, no FPR budget) |
| C2 | contradicts (as a general claim) | XC §V-B1 p.9 | "The precision was always higher than 0.998, indicating a false positive rate of less than 0.002." |
| C2 | contradicts (as a general claim) | CS §V-B2 p.9; Table III p.12 | "setting 0.1%, 0.5%, and 1% as the maximum threshold for the false positive rate" (CS-Ens FPR 0.008-0.01, but masquerade TPR only 0.43-0.69) |
| C2 | supports (qualitative) | LG abstract | "models are very likely to produce a large amount of false positives" |
| C3 | supports | XC §V-B2 p.9; Table V p.10 | "outstanding performances with the F1-score [≥] 0.99, except for four streams" (fabrication and masquerade) |
| C3 | supports | CS §VI-A2 p.12 | "all the attacks in the ROAD dataset are closely aligned with the plateau attack in the SynCAN dataset" (AUROC ≈ 1.00) |
| C3 | supports | CV abstract | "average true positive rates of 0.960 and 0.912, and true negative rates of 0.997 and 0.996" |
| C3 | narrows | CS §VI (latency discussion) p.13 | "the attacks were created in post-processing without any physical verification" (SynCAN drift/replay are hard, not easy) |
| C4 | narrows | DT Baseline p.10 | "Location, Correlation, Protocol, and Consistency require multiple bus systems or genuinely redundant sensor sources not present in our dataset." |
| C4 | silent | XC, CS, CV, LG | no physics-only detector evaluated |
| C5 | narrows | DT Lit. review p.5 | "this method learns statistical relationships between signals, whereas our approach learns predictive physical relationships among signals" (no equation is coded) |
| C5 | narrows | CS §IV-C p.6 | "as there are neither explicitly defined states of the vehicle, nor any analytical model for that, we use a data-driven approach" |
| C5 | silent | XC, CV, LG | no explicit physics; LG learns "hidden dependencies between vehicle parameters" |
| C6 | silent | all five | none cites or compares to Philip et al. 2026 |
| C7 | supports (first half) | XC §V-D p.11; Fig. 8 | "the use of the driving dataset significantly improved the detection performance" (stationary-trained AUC 0.6100 vs 0.9929) |
| C7 | supports (first half) | CS §VI-E p.14 | "CANShield is assumed to be trained on a very dynamic high-fidelity dataset, including a diverse range of driving patterns" |
| C7 | silent (second half) | all five | no test of physics under shift |
| G1 | supports | XC; CV [code] | both use X-CANIDS with learned detectors and no physics; no with/without-physics ablation in any of the five |
| G2 | supports / narrows | DT Baseline p.10; abstract | only rule baseline is per-signal range/plausibility: "the baseline detected almost none of the fabricated payload attacks" (not relation residuals) |
| G3 | narrows | XC Fig. 4 caption p.4 | "uses attack-free CAN messages to train the autoencoder and to determine the threshold" (but Δt, w tuned with an attack test set, p.8) |
| G3 | narrows | CS §V-B2 p.9 | "We do an extensive grid search with all the combinations of threshold ranging from 90% to 99.99%" (tuned for detection) |
| G3 | narrows | DT Detection p.10 | "flagged if the absolute residual K exceeds 3 times the standard deviation of the absolute residual observed on calibration data" |
| G3 | narrows | CV [code] | 0.9999 quantile of validation MSE (dump5): normal-only percentile thresholds exist, but no equal-budget cross-detector comparison |
| G4 | narrows | DT Attack Models p.10 | "preserving physical coherence among the gear-cluster signals while remaining inconsistent with the vehicle's actual state" (replayed splice within one message; 44.7% detected) |
| G4 | supports | XC; CS Table II p.8 | CS ROAD "Correlated signals" injects inconsistent wheel speeds; no relation-preserving attacker in any of the five |
| G5 | supports (silent) | all five | no placement comparison; physics never enters a loss or input feature |
| G6 | supports (silent) | XC Fig. 9 p.13; CV [code] | YAW_RATE and WHL_SPD_RL/RR are in the 107-signal set, but no yaw-vs-wheel relation is used |
| M1 | supports | XC §I p.2; §III-D p.5 | "we leverage the signalwise reconstruction error combined with an autoencoder" |
| M1 | narrows | XC §V-A1 p.7; Fig. 6 p.8 | FC autoencoder tested and worse: "The BiLSTM layer enabled the best performance in our experiment" |
| M2 | supports | XC §III-D2 p.5 | "determined by the q-th percentile of max(r) for all rs in the set" (q = 0.993, on validation M5) |
| M2 | supports | CS §IV-D p.7 | "Considering the false-positive requirement of the system, we set rth percentile value of all P s of the considered samples" |
| M3 | supports | CS Table I p.8; DT p.9 | "plateau, in which a signal is frozen at a fixed value for a sustained duration; continuous, in which a signal's value is progressively displaced" |
| M3 | narrows | XC §V-F p.12; CS Table II p.8 | offset appears only as max-value injection (coolant temp, speedometer); XC replay is whole-bus replay |

## 7. Implications for our design

- **Data split:** follow [1] and CANival exactly (dump1-4 train, dump5 validation/threshold, dump6 test). It is the de-facto protocol on X-CANIDS, so results stay comparable.
- **The 107-signal set already contains every R1-R6 input** (4 wheel speeds, VS, VS_TCU, LONG/LAT_ACCEL, YAW_RATE, SAS_Angle, N, CF_Tcu_TarGr) [code]. Reusing the CANival list as D2 input keeps comparability with [1].
- **Do not rely on the dataset's own attacks as the main test:** on X-CANIDS, fabrication/masquerade/replay give F1 ≈ 0.999 for a data-only AE, so any physics gain would hit the ceiling. Small-magnitude offset/drift/freeze and the consistent-group attack are justified by the C3 evidence.
- **D2 choice risk:** [1] found the FC autoencoder worse than BiLSTM (Fig. 6). Either justify FC (simplicity; same backbone for D2-D4) or add [1]'s BiLSTM AE as a reference point.
- **Threshold:** 99.9th percentile on dump5 is in line with [1] (q = 0.993) and CANival (0.9999). Unlike [1], do not tune window/Δt on attack data; freeze everything before test. Report achieved FPR on clean test stretches.
- **C2 wording:** DT's 17.5-39.6% comes from a 3σ residual rule, measured inside attacked blocks and inflated by rollout lag; [1] and [4] report ≤ 1% FPR. Re-word C2 to "FPR depends on the threshold rule; high FPR appears when thresholds are not tied to a false-alarm budget".
- **G4 wording:** DT's gear masquerade is a coherent multi-signal replay within one message. Narrow G4 to "no detector evaluated against an attacker who edits signals across ECUs so that the physical relations still hold".
- **C5 wording:** DT and LGOVAD use "physical" language for learned correlations/graphs. State our novelty as *explicit, equation-based* relations, compared against the same learner without them.
- **Report spread:** [1] and [4] report no seeds/CIs; DT gives SD over blocks only. Multiple seeds and per-attack CIs are an easy rigour gain.
- **Suspension/timing attacks** are out of scope for a value-based detector ([1] avg F1 0.408); say so explicitly.

## 8. Access limits

- X-CANIDS: full text read (arXiv v3 = accepted IEEE TVT version). Figures (Fig. 8 ROC, Fig. 9 heatmap) read only as text labels.
- CANShield: full text read (arXiv v4, with note that a version is accepted by IEEE IoT-J); journal pagination not checked; figures only as captions.
- Digital Twin: full text read (arXiv:2608.17093, no version suffix shown; "Submitted 08/01/2026"); no sign of peer review in the PDF; figures only as captions.
- CANival: full text NOT accessible (open access, but sciencedirect.com returned 403 to automated fetch; Elsevier API keyless request refused). Abstract plus authors' GitHub code only; [code] facts may differ from the paper.
- LGOVAD: full text NOT accessible (same reason). Abstract only; dataset identity, threshold, attacks unknown.
- Next step: download the CANival and LGOVAD PDFs manually in a browser (both CC BY) and complete sections 4-5.
