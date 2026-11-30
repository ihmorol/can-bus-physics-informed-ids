# R4 — Novelty risks: full-text reads of threatening papers + bounded fresh search (2024-2026)

Search date: 2026-11-30. Gap under test: "No study puts explicit physical relations into a learned detector on a public real-car decoded CAN dataset, compares input vs loss placement against both a physics-only and a data-only detector at one false-alarm budget fixed on normal data, and tests a physics-consistent attacker." Sub-gaps G1 (physics-informed learner on public real-car decoded CAN / X-CANIDS), G4 (physics-consistent multi-signal attacker vs a CAN detector), G5 (placement comparison inputs vs loss vs score).

## Paper-by-paper extraction

### P1 Gao et al. 2025, Knowledge-Based Systems 328:114237
- Metadata (confirmed): "Signal-relationship-aware explainable intrusion detection in controller area networks using graph transformers"; Fei Gao, Jinshuo Liu, Chengzhe Li, Zhenhai Gao, Rui Zhao. OpenAlex: closed access, no repository full text — [OpenAlex](https://api.openalex.org/works/doi:10.1016/j.knosys.2025.114237). Semantic Scholar: abstract elided by publisher — [S2](https://api.semanticscholar.org/graph/v1/paper/DOI:10.1016/j.knosys.2025.114237).
- Coverage: NO abstract or full text obtained. ScienceDirect blocked (HTTP 403 / Cloudflare error page); S2 abstract elided by publisher; OpenAlex and Crossref carry no abstract; no arXiv preprint found (arXiv API, title words + author). Content below comes ONLY from web-search engine summaries of the ScienceDirect landing page (extended WebSearch, 2026-11-30) — paraphrase, NOT verbatim, treat as provisional — [ScienceDirect](https://www.sciencedirect.com/science/article/abs/pii/S095070512501278X); [dblp](https://dblp.org/rec/journals/kbs/GaoLLGZ25).
- Method (snippet-level): model named "SEID"; converts frame-based CAN logs to a multi-signal format, then graph structure learning (each signal a node, dependencies as edges, learned from signal node features), then Graph Transformer detection on a "dynamic multivariate signal series"; signal-level interpretability from signal dependencies.
- Relations: LEARNED graph structure (per snippet). No indication of explicit physical equations.
- Datasets (snippet-level): Car-Hacking Dataset (HCRL; raw CAN IDs/payloads, Hyundai Sonata — signals would have to be extracted) and a "CAN-Injection Dataset". X-CANIDS NOT named in any snippet. Unverified.
- Threshold rule / attacks beyond dataset attacks / numbers: NOT obtainable.
- Group context: Rui Zhao and Fei Gao also co-author P2b (PSEAD, Electronics 2024) and are cited by P2; the lineage is "physical semantics" = decoded signal meaning, learned by LSTM/GNN, not equations.
- Verdicts (provisional, abstract not seen): G1 partially overlaps at most — learned signal-relationship graph on decoded/extracted signals of a Hyundai car, but no explicit physical relations and apparently not X-CANIDS. G4 does not overlap (no evidence of consistent/adaptive attacker). G5 does not overlap.
- Quote: none available verbatim (access limit). The best paraphrase is "GNN to model relationships among signals ... each signal as a node" (search-engine summary, not author text).

### P2 Luo et al. 2025, Int. J. Automotive Technology 27:609-624
- Metadata (confirmed): "Anomaly Detection in Vehicular Networks Using Causality-Aware Graph Convolutional Networks (CA-GCN)"; Feng Luo, Cheng Luo, Jiajia Wang, Zhihao Li, Zeqi Liao, Qin Liu. Crossref vol 27, pp 609-624; OpenAlex: closed — [Crossref](https://api.crossref.org/works/10.1007/s12239-025-00305-w).
- Coverage: ABSTRACT + KEYWORDS + REFERENCE LIST + data-availability statement only (Springer preview; full text paywalled) — [Springer](https://link.springer.com/article/10.1007/s12239-025-00305-w). Received 11 Apr 2025, published 18 Jul 2025, issue Apr 2026.
- Relations: LEARNED, not physical equations. Abstract: "the causality-aware module evaluates causal relationships between semantics using Normalized Transfer Entropy (NTE), filters redundant relationships via Conditional Mutual Information (CMI)" (Abstract). The motivation does invoke physics: existing methods "fail to account for semantic relationships at the physical mechanism level" (Abstract) — but the mechanism is information-theoretic graph learning.
- Dataset: "experiments on real-world CAN-FD datasets" plus SWaT and WADI (Abstract). Dataset name not given in the abstract. X-CANIDS (Jeong et al. 2023, TVT) is in the reference list, so it may be a baseline or a dataset — unresolved. Data availability: "available from the corresponding author upon reasonable request" (Data availability) — suggests at least one non-public CAN-FD dataset. Inference only.
- Threshold rule / attacks / numbers: NOT obtainable (paywalled). Abstract mentions only "attack messages causing semantic temporal anomalies".
- Lineage: cites Zhao, Luo, Gao et al. 2024, "Application-layer anomaly detection leveraging time-series physical semantics in CAN-FD vehicle networks", Electronics 13(2):377 — same group as P1 (Rui Zhao, Fei Gao). Read as P2b below.
- Verdicts: G1 does not overlap (relations learned via NTE/CMI, no explicit equations; dataset likely not public). G4 does not overlap (no consistent/adaptive attacker mentioned in abstract — unverified for full text). G5 does not overlap (single architecture; no input-vs-loss placement study evident).

### P2b Zhao, Luo, Gao et al. 2024, "Application-Layer Anomaly Detection Leveraging Time-Series Physical Semantics in CAN-FD Vehicle Networks", Electronics 13(2):377 (found via P2 reference list)
- Coverage: ABSTRACT ONLY (OpenAlex abstract index; MDPI HTML/PDF returned 403; Brunel repository copy bura.brunel.ac.uk/handle/2438/28415 refused connection) — [OpenAlex](https://api.openalex.org/works/W4390906415); [MDPI](https://doi.org/10.3390/electronics13020377).
- Method: PSEAD; "extracts and standardizes the genuine physical meaning features present in the message data fields"; LSTM + self-attention, unsupervised (Abstract). "Physical semantics" = decoded signal values, not physical equations.
- Attacks: replay, DoS, fuzzing, spoofing; "0.64% misclassification rate for challenging-to-detect replay attacks and zero misclassifications for DoS, fuzzing, and spoofing attacks" (Abstract). No consistent attacker.
- Dataset: CAN-FD (name/public status not in abstract).
- Verdicts: G1 does not overlap (no explicit relations; CAN-FD, not X-CANIDS). G4 does not overlap. G5 does not overlap.

### P3 Eslami, Yu, Pirani 2026, "Stealthy Cyber-Attacks on Vehicle Lateral Dynamics: A System-Theoretic Analysis", arXiv:2604.15996v1 (17 Apr 2026; submitted to IEEE T-IV)
- Coverage: FULL TEXT read (arXiv PDF v1, 13 pp., pdftotext) — [arXiv](https://arxiv.org/abs/2604.15996v1).
- What it is: control-theoretic attack analysis on the 2-DOF bicycle model (yaw rate, lateral accel, nonlinear longitudinal accel outputs); replay, zero-dynamics (ZDA) and covert attacks; actuator/tire saturation (Sec. II-IV). NOT a detector evaluation and NOT on CAN data.
- Data: simulation only — "simulation case studies are conducted by using CarSim-Simulink co-simulation" (Abstract); Fig. 6 = "class-C 2017 hatchback vehicle ... in CarSim". No real-car or CAN dataset.
- Stealthiness definition is detector-agnostic: "An attack signal is stealthy if the output received at the controller under attack ... is the same as the output in normal, attack-free scenarios" (Definition 1, Sec. II). No learned IDS, no threshold, no false-alarm budget.
- Detection left to future work: "developing detection and mitigation strategies by taking into account the resources and impact of each type of attack is an important research direction" (Sec. VIII).
- Related: cites Shaaban, ..., Pirani 2025 (Eur. J. Control) on ZDA vs lateral dynamics [21] — also model/simulation level (per Eslami's Remark 2; not read).
- Verdicts: G1 does not overlap. G4 PARTIALLY OVERLAPS — it formalises physics-consistent (covert/ZDA) multi-channel attacks on yaw rate/lateral accel, the same relations the project uses, but attacks a model-based output check in simulation, not a CAN detector on real data. Should be cited as the theoretical basis for the project's consistent attacker. G5 does not overlap.

### P4 Quinonez et al., "SAVIOR: Securing Autonomous Vehicles with Robust Physical Invariants", USENIX Security 2020
- Coverage: FULL TEXT read (USENIX PDF sec20-quinonez.pdf, 18 pp.) — [USENIX](https://www.usenix.org/system/files/sec20-quinonez.pdf).
- Platforms/data: PX4 on jMAVSim, Intel Aero drone, and a small autonomous car "built on top of a Traxxas Ford Fiesta ST Rally chassis" (BARC project) (Fig. 7, Sec. 4). No passenger-car CAN, no public dataset.
- Physics: explicit nonlinear invariants (quadcopter / ground-vehicle equations) whose parameters are learned via system identification, EKF prediction, CUSUM on residuals (Sec. 3; Sec. 6 lists "(1) use of well-known physical invariants, (2) ... offline system identification, (3) ... CUSUM"). Physics-ONLY detector — no neural/data-driven learner.
- Threshold: fixed CUSUM thresholds; "We select fixed detection thresholds for each detector" (Sec. 5.1); compared via ROC and via "expected time for false alarms" (Sec. 5.1.3, Fig. 20).
- Stealthy attacker: YES, threshold-aware. "inject a sequence of false sensor readings ... to maximize the deviation ... maintaining S(k) below the alarm threshold" (Sec. 3.4, Eq. 7-8); optimal CUSUM-hugging attack from Urbina et al. CCS 2016. Applied to gyroscope, GPS, altitude on the drone (Sec. 5.1.3, Figs. 17-20). The attacker is single-signal and detector-score-aware; it is not framed as keeping a set of inter-signal relations consistent.
- Key results: NLC detects with "probability close to 1 while having a false alarm rate (below 2%)", LTW "around 40%" (Sec. 5.1, Fig. 15 right); stealthy altitude attack crashes the drone under LTW, not under NLC (Fig. 19).
- Verdicts: G1 does not overlap (no learner; no CAN; no public car dataset). G4 PARTIALLY OVERLAPS — evaluates a worst-case stealthy attacker against a physics-based detector at fixed threshold, the methodological precedent the project should follow, but on drones/RC car, single sensor, no learned detector, no CAN. G5 does not overlap.

## Fresh search (bounded, 2024-2026) — log
Run 2026-11-30. OpenAlex (filter from_publication_date:2024-01-01, top 12 by relevance) and arXiv API (abstract field, newest first, top 12). Semantic Scholar not used for search (DOI lookups only).

| # | Source | Query | Hits | Screened | Kept for reading |
|---|---|---|---|---|---|
| 1 | OpenAlex | physics-informed intrusion detection CAN bus | 832 | 12 | none (smart grid/PV/CubeSat PINN IDS — off-domain) |
| 2 | OpenAlex | vehicle dynamics constraints autoencoder CAN intrusion | 1870 | 12 | "Digital Twin-Based Intrusion Detection for Vehicle Powertrain CAN Bus Systems" (arXiv 2608.17093) |
| 3 | OpenAlex | X-CANIDS | 5122 (mostly zoology "canids") | 12 | "Temporal Graph Neural Network-Based Anomaly Detection in in-Vehicle CAN-Bus Sensor Data" (ETFA 2026) |
| 4 | OpenAlex | kinematic consistency CAN anomaly detection | 6912 | 12 | none (video/human kinematics; PIML review ESWA 2024 noted as background) |
| 5 | OpenAlex | physics-guided in-vehicle network anomaly detection | 9629 | 12 | none (surveys; GPS-IDS 2405.08359 = GPS spoofing, not CAN — excluded) |
| 6 | OpenAlex | physics-consistent attack in-vehicle network | 10759 | 12 | none (PHANTOM = EV-charging FL; 3D object recovery = perception) |
| 7 | arXiv | abs:CAN AND abs:intrusion AND abs:physics | 231 | 12 | none (off-topic; "CAN" matches the verb) |
| 8 | arXiv | abs:"in-vehicle" AND abs:physics AND abs:anomaly | 56 | 12 | none (radar, railway doors, UAV, RL drift detector 2607.08373 = microservices) |
| 9 | arXiv | abs:CAN AND abs:"vehicle dynamics" AND abs:attack | 4 | 4 | "Model-Free Stealthy Attack on Vehicle Systems ... ISO/SAE 21434" (2611.20293); 2608.17093 (dup); Shaaban et al. ZDA 2411.05999 (= Eslami ref [21]) |
| 10 | arXiv | abs:"X-CANIDS" | 1 | 1 | X-CANIDS itself (known) |
| 11 | arXiv | abs:CAN AND abs:stealthy AND abs:signal AND abs:detector | 21 | 12 | none (power-grid / vision / LLM) |
Total screened ~113 titles; ~6 abstracts read; 3 new papers kept (F1-F3 below). Bounded: no Google Scholar, no IEEE Xplore full-text search.

## Fresh-search papers read

### F1 Rahman, Salek, Chowdhury 2026, "Digital Twin-Based Intrusion Detection for Vehicle Powertrain CAN Bus Systems", arXiv:2608.17093v1 (17 Aug 2026; under review TRB/TRR) — HIGHEST NEW RISK
- Coverage: FULL TEXT read (arXiv PDF v1, 20 pp.) — [arXiv](https://arxiv.org/abs/2608.17093v1).
- Dataset: "a real-world Hyundai/Kia CAN log (Seo et al. 2018) decoded using the Python cantools library" with opendbc-style DBCs (hyundai_kia_generic.dbc, hyundai_santafe_2007.dbc) (Methods, "Dataset, Signal Decoding"). Seo et al. 2018 = GIDS / HCRL Car-Hacking data (ref. list). NOT X-CANIDS. Powertrain only: EMS11, EMS12, EMS14, TCU_Data; 17 decoded signals (Table 1) — no wheel speeds, yaw, lateral accel.
- Physics: LEARNED, not explicit equations. Shared-encoder LSTM "digital twin" predicts 7 numeric + 2 gear signals (Methods, "DT Architecture"); claim: "none explicitly models the joint physical dynamics governing multiple decoded vehicle signals. Our DT-based approach [addresses] this gap by learning these relationships directly" (Related Work). No physics loss, no residual inputs, no physics-only detector (baseline is Müter 2010 range + plausibility sensors).
- Threshold: "flagged if the absolute residual ... exceeds 3 times the standard deviation of the absolute residual observed on calibration data" (Methods, "Attack Detection") — fixed on attack-free calibration partition, but FPR NOT matched across detectors.
- Attacks: SynCAN-style plateau, continuous drift, masquerade (playback), gear masquerade on N, TQI, VS (Methods, "Attack Models"; Table 2). No physics-consistent / adaptive attacker. Future work: "improve robustness against attacks that closely mimic nominal vehicle behavior" (Conclusions).
- Results (Table 4): twin detection % plateau 61.8 ± 36.3, drift 94.6 ± 4.8, masquerade 89.2 ± 21.5, gear masquerade 44.7 ± 37.3; twin FPR % 33.0 ± 27.1 / 39.6 ± 24.8 / 34.5 ± 28.3 / 17.5 ± 16.7; baseline detection ~0.
- Verdicts: G1 PARTIALLY OVERLAPS (strongest yet) — learned cross-signal "physical relationship" model on a public real Hyundai decoded CAN log; differs in no explicit equations, powertrain-only, different dataset, no data-only vs physics comparison. G4 does not overlap. G5 does not overlap. Must be cited; the project's "first to model physical relations among decoded signals on a real public Hyundai log" claim would FALL — the novelty must rest on explicit equations + placement comparison + matched FPR + consistent attacker.

### F2 Mairaj ud din & Ahmed 2026, "Model-Free Stealthy Attack on Vehicle Systems and Its Implications for ISO/SAE 21434 Risk Assessment", arXiv:2611.20293v1 (15 Nov 2026) — HIGH RISK for G4
- Coverage: FULL TEXT read (arXiv PDF v1) — [arXiv](https://arxiv.org/abs/2611.20293v1).
- Setup: SIMULATION. "The plant ... is instantiated on a benchmark electric-vehicle model [22] ... discretized at Ts = 1 ms" (Sec. IV, Scenario); single-track lateral model, Kalman filter + LQR lane keeping. No real-car data, no public CAN dataset.
- Attacker: data-driven (VARX on recorded nominal data, steering + yaw rate as exogenous inputs) builds injections "within a data-calibrated residual envelope" (Abstract); writes ONE channel (lateral offset) while using yaw rate as context (Sec. II-B). Relation-consistent in spirit, but single-signal.
- Detectors: five learned IDSs — CANet, INDRA, NeuroCAN, DL-LSTM, DL-CNNLSTM — plus chi-squared residual monitor and liveness monitor, all "trained on nominal traffic of the two training maneuvers only" (Sec. IV, Detectors) and compared "at the 1% nominal false-alarm operating point" (Table III caption).
- Results: model-free attack alarm rates "stay below 2.4 % across five learning-based intrusion detection systems" vs "66-100 % for conventional baselines" (Abstract); CANet 2.1 %, INDRA 1.6 % (Sec. V, Table III); lateral displacement 1.25 m, 9.21 s outside lane (Abstract).
- Verdicts: G1 does not overlap (simulation; no physics-informed learner). G4 PARTIALLY OVERLAPS — strongest precedent: relation-aware stealthy attacker vs learned CAN IDSs at a matched 1 % false-alarm budget. Differs: simulated plant, single attacked channel, detectors are data-only (no physics-informed detector), lateral loop only. G5 does not overlap.

### F3 Seyedin & Becker 2026, "Temporal Graph Neural Network-Based Anomaly Detection in in-Vehicle CAN-Bus Sensor Data", IEEE ETFA 2026, doi 10.1109/etfa68377.2026.11725043
- Coverage: ABSTRACT ONLY (OpenAlex) — [OpenAlex/DOI](https://doi.org/10.1109/etfa68377.2026.11725043).
- Uses "a proprietary CAN dataset and the public X-CANIDS benchmark" (Abstract); TGDN = GDN + LSTM/Conv1D; "a graph smoothness regularizer to encourage consistency among related sensors during prediction" (Abstract) — a LEARNED-relation loss term, not physical equations. Baselines AE, LSTM-VAE, GDN. Ensemble over X-CANIDS normal subsets.
- Verdicts: G1 PARTIALLY OVERLAPS — learned relation-consistency regulariser on X-CANIDS (the project's dataset); no explicit physics. G4 does not overlap (no evidence). G5 does not overlap (only one placement — loss — of a learned graph prior), but it is the nearest "loss-placement on X-CANIDS" precedent. Threshold rule unknown.

## Verdict matrix

| Paper | Coverage | Data (X-CANIDS?) | Explicit physics? | Learner? | Matched FA budget? | Consistent attacker? | G1 | G4 | G5 |
|---|---|---|---|---|---|---|---|---|---|
| P1 Gao 2025 KBS (SEID) | search snippets only | Car-Hacking + "CAN-Injection" (unverified); not X-CANIDS | No (learned graph) | Graph Transformer | unknown | none seen | partial (weak) | no | no |
| P2 Luo 2025 IJAT (CA-GCN) | abstract + refs | real CAN-FD (unnamed, on request) + SWaT/WADI | No (NTE/CMI) | GCN | unknown | none seen | no | no | no |
| P2b Zhao 2024 Electronics (PSEAD) | abstract | CAN-FD | No | LSTM+attn | unknown | no | no | no | no |
| P3 Eslami 2026 arXiv | full | CarSim only | Yes (bicycle model) | No | n/a | Yes (covert/ZDA, theory) | no | partial | no |
| P4 SAVIOR 2020 | full | drone / RC car | Yes (invariants + sysID) | No | fixed thresholds, ROC | Yes (CUSUM-hugging, single sensor) | no | partial | no |
| F1 Rahman 2026 arXiv | full | HCRL Car-Hacking (Hyundai) decoded; not X-CANIDS | No (learned "physical relationships") | LSTM twin | 3σ on calibration; FPR not matched | no | partial (strong) | no | no |
| F2 Mairaj ud din 2026 arXiv | full | simulated EV lane keeping | plant model yes; detectors data-only | 5 learned IDSs + χ² | Yes, 1 % | Yes (data-driven, single channel) | no | partial (strong) | no |
| F3 Seyedin 2026 ETFA | abstract | X-CANIDS + proprietary | No (graph smoothness reg.) | TGDN | unknown | no | partial | no | no |

## Overall verdict on the candidate gap
**STANDS, BUT MUST BE NARROWED.** No paper found combines (a) explicit, hand-specified vehicle-physics relations inside a learned detector, (b) on a public real-car decoded CAN dataset, (c) with an input-vs-loss(-vs-score) placement comparison against both physics-only and data-only detectors, (d) at one false-alarm budget fixed on normal data, and (e) a physics-consistent multi-signal attacker. Each piece has a precedent, so the claim must be stated as the combination and the components must be defended individually:
1. G1 → narrow to "EXPLICIT physical equations (kinematic/dynamic relations among wheel speeds, vehicle speed, accelerations, yaw rate, steering) as inputs/loss of a learned detector on X-CANIDS". Do NOT claim "first to exploit physical relationships among decoded signals of a real Hyundai log" — F1 (learned LSTM twin, HCRL Car-Hacking) and F3 (learned graph-smoothness regulariser on X-CANIDS) already do the learned version; P1/P2 motivate with "physical mechanism"/"signal relationships" too.
2. G4 → narrow to "a MULTI-signal attacker that keeps the explicit physical relations consistent, evaluated on REAL CAN data against both physics-only and physics-informed learned detectors". F2 already shows a relation-aware, data-calibrated stealthy attacker beating five learned CAN IDSs at a matched 1 % false-alarm rate (simulation, single channel); P3 formalises physics-consistent covert/ZDA attacks on the bicycle model (simulation, no detector); P4 evaluates threshold-hugging stealthy attacks on physics-based detectors (drones/RC car). Cite all three; position the project's attacker as the real-data, multi-signal, detector-comparison version.
3. G5 → STANDS as found: no paper compares placement of physics (inputs vs loss vs score/late fusion) within one detector. F3 is the nearest (loss-side learned-graph prior on X-CANIDS) but has one placement and no physics.
4. "Same false-alarm budget fixed on normal data" is not novel on its own (F2 does it; F1 calibrates on attack-free data) — present it as methodological rigour, not a contribution.
Expected-result caution: F2's finding (data-driven stealthy attack evades learned CAN IDSs at 1 % FA) and F1's high FPR (17.5-39.6 %) suggest the project should report FPR-matched comparisons and treat the consistent attacker as likely to defeat ALL detectors — a valid, publishable negative result.

## Access limits
- P1 (Gao, KBS 2025): no abstract or full text — ScienceDirect 403/Cloudflare; S2 abstract elided; OpenAlex/Crossref no abstract; no preprint. Content is search-engine paraphrase only; dataset claim (Car-Hacking + CAN-Injection, not X-CANIDS) unverified. Recommend library access to confirm dataset, threshold, attacks.
- P2 (Luo, IJAT 2025): Springer paywall; abstract, keywords, reference list, data-availability statement only. Dataset name, threshold, attacks, numbers unknown.
- P2b (Zhao, Electronics 2024): MDPI returned 403 to automated fetch; Brunel repository refused connection; abstract only (OpenAlex). It is open access — a manual browser download should work.
- F3 (Seyedin & Becker, ETFA 2026): abstract only; IEEE Xplore not attempted. Worth reading in full: it is the only other 2026 learner evaluated on X-CANIDS found, and its threshold/attack set matter for baseline comparability.
- Shaaban et al. 2024/2025 ZDA on lateral dynamics (arXiv 2411.05999; Eur. J. Control) — identified via P3 and arXiv query 9, NOT read; per P3 Remark 2 it is a linear-output ZDA analysis (simulation level).
- Fresh search was bounded (11 queries, ~113 titles); Google Scholar, IEEE Xplore and ACM DL were not searched; papers not indexed by OpenAlex/arXiv as of 2026-11-30 could be missed. A reader-proxy route to blocked publisher pages was denied by the permission system and was not pursued.
