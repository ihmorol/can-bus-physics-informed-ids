# R3 Physics + learning: full-text extraction for gap analysis (C5, C6, C7, G1, G2, G3, G5, D4)

Status: COMPLETE. Extracted 2026-11-30. Sections appear in reading order (P6, P2, P3, P1, P4, P5); P-numbers map to the brief: P1=N3, P2=N4, P3=N5, P4=[16], P5=[15], P6=PIWAD.

## Per-paper extraction


### P6. PIWAD — Hussain, Uddin, Mumtaz, Khan, Shorfuzzaman, Alanazi, IEEE IoT-J 2026, doi 10.1109/JIOT.2026.3745593
- **Version read:** author-accepted version (CC BY 4.0, "accepted for publication ... not fully edited"), 14 pp, via IEEE Xplore stamp PDF arnumber 11743494 (https://ieeexplore.ieee.org/document/11743494). **Coverage: full text, Sections I-X incl. Tables VI-XIV.**
- **Data:** real testbeds, public: BATADAL (C-Town; hourly SCADA; a simulated network, competition data), SWaT (physical plant, 2015), WADI (physical, 2019), plus unlabelled SWaT 2026 transfer (Sec. V-A, Table IV). Water domain, not vehicles.
- **Physics:** mass-conservation continuity operator per tank + pump on/off and operating-band invariants + pressure-flow invariants, all *fitted by ridge regression on attack-free data* ("discovered"), not hand-specified (Sec. IV-B, Eqs. 2-10).
- **Where physics enters (three places at once):** (a) INPUT: residual vector p_t concatenated to sensors -> augmented state z_t fed to temporal AE (Sec. IV-B f, IV-C a); (b) LOSS: AE loss is a physics-weighted reconstruction, channel weight β_p on physics channels (Eq. 12) — this is "reconstruct the residual channels harder", not a physics-consistency penalty on reconstructed signals; (c) SCORE: separate physics-energy stream E_t + Mahalanobis on z_t, late-fused with reconstruction stream by simplex-constrained weights (Eq. 14-15).
- **Learned model:** small fully-connected temporal (windowed) AE, NumPy, hidden 160, code 24 (Table V).
- **With/without physics design:** 16 label-free detectors incl. **"Physics energy only" reference (physics-only baseline)**, plain AE, "AE + Phys. feat." (AE with physics input), and PIWAD fusion (Table VI). Plus 11-config ablation A0-A10 (Table X) isolating each stream, physics input to AE (A8 "sensors-only AE"), pressure invariants (A9).
- **Key numbers (F1, Table VI, stratified protocol / BATADAL files):** BATADAL: PIWAD 0.928; physics-only 0.912; AE+phys feat 0.824; plain Autoencoder 0.754. SWaT: 0.868 / 0.799 / 0.780 / 0.752. WADI: 0.597 / 0.334 / 0.454 / 0.450.
  - So physics-as-input to an AE: +7.0 F1 (BATADAL), +2.8 (SWaT), +0.4 (WADI) over the plain AE. Fusion over physics-only: +1.6 (BATADAL, "learned streams add +1.6 F1", Sec. VI-A a), +6.9 (SWaT), +26.3 (WADI, where physics is weak).
  - Ablation (Table X): physics input removed from AE (A8 vs A6): BATADAL F1 0.908 vs 0.924, SWaT 0.812 vs 0.813, WADI 0.547 vs 0.553 — "lowers AUC by about one point" on BATADAL, "change nothing" elsewhere (Sec. VII a iii).
- **Loss-weight (D4-relevant):** β_p swept {0.5,1,2,3} -> F1 0.917/0.924/0.926/0.916 (Table XI), all within ~1 seed std; selected β_p=1 i.e. "equal-weight inputs, and larger β_p degrades ranking quality because the autoencoder then spends capacity reconstructing noisy residual channels" (Sec. IV-C a). No ramping/schedule.
- **Spread:** 10 seeds, mean±std; PIWAD F1 std 0.007 / <0.001 / 0.014; AE baselines std up to 0.031 / 0.008 / 0.064 (Table VI footnote); ablation F1 std up to 0.033/0.013/0.048 (Table X note). Block bootstrap CIs: BATADAL PIWAD F1 [0.859, 0.962] (Sec. VI-H). => The +1.6 F1 fusion-over-physics gain on BATADAL is **within** seed/bootstrap spread; the A8 physics-input effect (≈0-1.6 F1) is within spread; the AE vs AE+phys feat gap on BATADAL (7 F1) exceeds reported AE std (≤0.031).
- **Threshold rule:** "threshold τ is chosen on D2 to maximise F1" (Sec. IV-F); D2 is partially labelled and contains attacks; fusion weights also tuned on labelled D2. NOT normal-only. Exception: 2026 SWaT transfer uses "a false-alarm budget of 0.5% with uniform fusion weights" on an attack-free day (Sec. VIII-E) — but no F1 there (no timestamps).
- **Protocol / shift:** stratified (calibration and test share attack episodes) for SWaT/WADI; also episode-disjoint (Table VII) and contiguous time-ordered "concept drift" protocol: thresholded F1 "collapses" for every method (PIWAD 0.225 SWaT); "On SWaT the physics-energy reference has the best AUC (0.897) followed by PIWAD (0.817)" (Sec. VIII-D b).
- **Adaptive attacker:** yes, "residual-aware adaptive attacker": naive / continuity-aware / fully aware (also spoofs pressures), step and ramp, injected into BATADAL normal stretches (Sec. VIII-C, Table XIII). Compensated attacks still caught 81-100% of episodes because compensation pushes flows out of pump bands and raises Mahalanobis distance; physics-stream-alone detection 0.00-0.43. Blind spot: naive slow ramp (0-24%).
- **Limitations stated:** slow uncompensated drift below noise floor; minute-scale attacks on slow tanks; day-to-day drift breaks thresholds; benign regime change flagged by geometric stream (Sec. IX-A).
- **Relevance:** domain differs (water), but it is the closest existing *multi-placement* design: physics as input + physics-weighted loss + physics score stream + late fusion + physics-only baseline + adaptive attacker. Its ablation isolates *input* placement and *score/fusion* placement, but there is **no arm with physics only in the loss** and no physics-consistency penalty on reconstructions.

### P2 (N4). Chahine & Noura, "Features over Architecture: Physics-Informed Anomaly Detection in ICS", Future Internet 18(6):308, 2026, doi 10.3390/fi18060308
- **Version read:** MDPI published VoR PDF, 27 pp (CC BY), via mdpi-res.com article_deploy PDF (mdpi.com HTML returned 403 to automated fetch). **Coverage: full text.**
- **Data:** HAI 21.03 and HAI 23.05 (public; HIL testbed emulating a power plant: boiler, turbine, water treatment) (Sec. 3). Not vehicles.
- **Physics:** 34-41 engineered PID control-loop features: tracking error |r-y|, its derivative, valve mismatch |u-v|, derivative, sensor liveness (rolling std), 3 cross-loop features incl. an energy-balance deviation, watchdog counts (Sec. 4.2-4.4).
- **Where physics enters:** INPUT FEATURES only (physics features *replace* raw SCADA as the model input). No physics loss, no separate physics score stream. Score = 0.6·IsolationForest + 0.4·MaxZ (Sec. 5.2) — MaxZ on physics features is close to a residual-threshold detector but always fused.
- **Learned models:** Isolation Forest (Stage 1); bi-GRU cascade (Stage 2); baselines LSTM-AE, 3 GNN variants, USAD, ConvBiLSTM-AE, TranAD (Table 4).
- **With/without physics design (the only controlled one):** USAD on 86 raw SCADA channels vs USAD on 41 physics features, same split (Sec. 5.4, Table 4). PA-F1 0.6687 -> 0.7343 (+6.6 pp); **pointwise F1 0.5581 -> 0.5810 (+2.3 pp)**; AUROC 0.7953 -> 0.8542. The headline "+23 PA-F1 points" is IsoForest-on-physics vs deep raw baselines, i.e. confounds model and features; on **pointwise F1** Physics+IsoForest (0.5731) is *below* the raw LSTM-AE (0.5775) (Table 4) — the gap is mostly a PA-F1 artefact.
- **Physics-only baseline:** none in the sense of thresholded residuals without learning (MaxZ-only α=0.0 row of Table 2 is the closest: PA-F1 0.8897 on HAI 23.05 vs 0.9210 fused, pointwise F1 0.6003 vs 0.5731 — i.e. MaxZ-only is *higher* on pointwise F1).
- **Threshold rule:** "Anomaly score thresholds are chosen by maximizing PA-F1 on the evaluation split" (Sec. 5.2); authors concede "absolute scores should be read as optimistic point estimates" (Sec. 3.5). NOT normal-only, NOT fixed-FPR. Reported FPRs are a by-product (0.44%, 0.66%).
- **Spread:** Stage 1 deterministic-ish single run; USAD raw/physics single run (no seeds reported); only Stage 2 has 5 seeds (0.8530 ± 0.0307, Sec. 6.4). The +6.6 PA-F1 USAD gain has **no run-to-run spread** to compare against; the 5-seed std of a comparable deep model on this split is ≈3 pp.
- **Shift / adaptive attacker:** none. Generalisation only across HAI versions (Sec. 8.5).
- **Limitations stated:** single testbed family; requires observable SP and CV; PA-F1 vs eTaPR tension (10 of 15 detected windows <10% coverage); thresholds selected on evaluation split (Secs. 3.5, 8.4, 8.5).
- **Relevance:** supports the D3-type idea (physics residuals as model inputs help a reconstruction model), and warns that the metric (PA-F1 vs pointwise) can manufacture the physics gain.

### P3 (N5). Zideh & Solanki, "Multivariate physics-informed convolutional autoencoder ... DERs", SEGAN 44:102022, 2025 (+ IEEE PESGM 2024 companion)
- **Versions read:** arXiv:2406.02927v1 (5 Jun 2024), 11 pp, full text (https://arxiv.org/abs/2406.02927) — the green-OA preprint OpenAlex links to the SEGAN DOI. **The SEGAN 2025 VoR itself was NOT read** (Elsevier; may differ, e.g. OpenAlex/listing wording mentions "nodal power balance"). Also skimmed PESGM companion arXiv:2312.04758v1 (13-bus/123-bus, Secs. III-IV).
- **Data:** IEEE 123-bus simulated in OpenDSS with real San Diego solar/wind/temperature profiles (simulated grid); and **real µPMU data** from a Riverside, CA feeder (1 hour, 120 Hz) with **synthetic attacks injected** (additive/deductive FDIA, stealth, replay, ramp, DoS) (Secs. II, IV-A). The Riverside data are not stated to be public.
- **Physics:** Kirchhoff/power relation P = VI cos(δ-θ), Q = VI sin(δ-θ) per bus (Eqs. 3-4, 8-9).
- **Where physics enters:** LOSS: L_T = λ_d L_data + λ_phy (L_phyP + L_phyQ), physics terms computed **on reconstructed signals** X̂ (Eq. 6, 8-9) — structurally identical to our D4. AND SCORE: anomaly score = reconstruction error + two physics-residual scores on test data (Eqs. 10-13). So PIConvAE = physics in loss AND score.
- **Learned model:** 1D conv AE (Conv64-Conv32-Dense120 enc.), window 100, 800 epochs (Sec. IV-C, Table I).
- **Lambda (D4):** "The choice of data-driven and physics-based coefficients is an open area and their values are found based on trial and error ... λ_d = λ_phy = 1" (Sec. III-C). No ramp/schedule, no sensitivity table.
- **With/without physics design:** ConvAE = "purely data-driven version ... trained to minimize the reconstruction-based loss function ... same specifications" (Sec. IV-G). F1: 123-bus 37.66% -> 94.00%; Riverside 84.37% -> "95.12" in text (the PIConvAE F1 in Table III is 97.09%; 95.12% is its precision — an internal inconsistency in the preprint) (Sec. IV-G, Table III). Accuracy 93.65% -> 99.21% (123-bus).
- **Confound (critical):** the paper does not say the ConvAE baseline also used the physics-residual score terms; PIConvAE's score adds physics residuals (Eq. 13). The gain therefore cannot be attributed to the loss term alone. **No arm isolates loss-only vs score-only.** PESGM companion likewise: "both reconstruction and physics-based errors are employed to find the anomaly score" (2312.04758, Sec. IV-B).
- **Physics-only baseline:** none (the physics residual score alone is never evaluated).
- **Threshold rule:** "The threshold is applied based on the three-sigma rule" (Sec. IV-E); the reference distribution is not specified. Not labelled-attack tuning, but no fixed FPR target is reported. Other baselines "selected such that the maximum detection results are achieved" (Sec. IV-G) — i.e. tuned on results.
- **Spread:** single run, no seeds, no CIs. Data-scarcity study (10/30/50% training) reports F1 93.21/93.18/95.17% (Sec. IV-F) — only for PIConvAE, not for ConvAE, so it does not test "physics helps more when data are scarce".
- **Shift / adaptive attacker:** none; stealth FDIA bounded by BDD threshold, not physics-aware w.r.t. the detector.
- **Limitations stated:** essentially none; future work on inverter-based resources (Sec. V).

### P1 (N3). van Wyk, Wang, Khojandi, Masoud, "Real-Time Sensor Anomaly Detection and Identification in Automated Vehicles", IEEE T-ITS 21(3):1264-76, 2020
- **Version read:** the T-ITS VoR is closed (OpenAlex: closed; no arXiv — arXiv:1911.01531 is a *different* paper by Wang/Masoud/Khojandi). Read instead **Chapter 1 of F. van Wyk's PhD dissertation (Univ. of Tennessee, 2019), titled identically to the article**, https://trace.tennessee.edu/utk_graddiss/5664/ (PDF bitstream). Coverage: full Ch. 1 (Secs. 1.1-1.6). Numbers/locators below are dissertation locators; the journal version may differ slightly. The abstract (Semantic Scholar) matches the chapter's claims.
- **Data: REAL vehicle data, anomalies SIMULATED.** "The data for this study is obtained from the research data exchange (RDE) database for the Safety Pilot Model Deployment (SPMD) program" (Sec. 1.3). Only **one test vehicle, one trip of 2,980 s**, 10 Hz, three signals: in-vehicle speed, GPS speed, in-vehicle acceleration (Sec. 1.3). SPMD is public via RDE (now ITS DataHub). Not decoded CAN of a modern car; no CAN-ID context.
- **Anomaly injection:** four types — instant (c·N(0,0.01), c∈{25..10,000}, one 100 ms epoch), constant (U(0,c), c∈{1,3,5}, d∈{3,5,10} epochs), gradual drift (linspace(0,c) m/s, c∈{2,4}, d∈{10,20}), bias (U(0,c), d∈{3,5,10}); rate 5% or 1%; random onset, random sensor, independent across sensors (Sec. 1.3, Alg. 1, Sec. 1.4.1). No physics-consistent/adaptive attacker; authors explicitly exclude "systemic cyber attacks".
- **"Physics" used:** sensor redundancy (two speed sensors + acceleration that "can be used to infer speed") and a per-sensor scalar adaptive Kalman filter with χ² innovation test (A, H "simply single values", Sec. 1.4.1). This is a model-based residual detector but with a trivial dynamics model — weak physics; the cross-sensor relation is learned by the CNN, not encoded.
- **Where physics enters:** DECISION-LEVEL CASCADE: supervised CNN first excludes flagged sensors, then KF+χ² checks the remaining sensors; a reading is anomalous if either flags (Sec. 1.2.3, Fig. 1.1). Not input/loss/score fusion.
- **Learned model:** **supervised** CNN (3 conv + 2 FC, binary cross-entropy on labelled injected anomalies), one model per sensor, OR across sensors (Sec. 1.2.2).
- **Physics-only (KF) vs CNN vs hybrid numbers:**
  - Single-type, 5% rate (Tables 1.1-1.4): bias type — KF beats CNN in every row (e.g. U(0,5), d=10: F1 KF 96.6 vs CNN 95.4 vs CNN-KF 96.7); small bias U(0,1): 86.9 / 86.8 / 90.0. Gradual drift: CNN > KF in all rows (e.g. linspace(0,2), d=20: 86.7 / 95.3 / 95.9). Instant, smallest magnitude: 48.5 / 66.0 / 67.4.
  - Mixed types, 5% rate, 10 runs, 95% CI (Table 1.6), F1 by sensor 1/2/3: KF 93.1±0.7 / 93.2±0.8 / 86.9±1.4; CNN 96.3±0.4 / 94.4±0.4 / 89.8±0.8; CNN-KF 96.7±0.3 / 95.5±0.4 / 92.0±0.8 (my reading of a column-scrambled PDF table; ordering KF, CNN, CNN-KF rows confirmed by text). Hybrid-over-CNN gain = +0.4 to +2.2 F1, comparable to the CI half-widths; authors report paired t-test/ANOVA p<0.05 for all pairs.
  - 1% rate, 20 test sets (Table 1.7): same ordering (partially legible).
- **Threshold rule:** χ² gate τ chosen by grid search {1..50} "resulting in the highest F1 score" (Sec. 1.2.1) — tuned with labels; CNN uses supervised labels. NOT normal-only.
- **Shift:** Table 1.5 — CNN trained on one anomaly type, tested on all types: F1 drops to 61-90%; the authors note KF "do not require much effort for training and they generalize well" (Sec. 1.4.2). This is the only shift-type evidence (attack-type shift, not operating-condition shift).
- **Limitations stated:** no public CAV dataset with labelled anomalies, hence simulation; independent-onset assumption; imbalanced training (Secs. 1.3, 1.4.2).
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
| C3 | narrows | CS §VI-C p.13 | "the attacks were created in post-processing without any physical verification" (SynCAN drift/replay are hard, not easy) |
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
