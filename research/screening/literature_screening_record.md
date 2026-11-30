# Literature screening record

How the papers in this project were found and screened (2026-11-23). This is the search and screening record only: which papers were kept, what they show, and the gaps are in `research/literature_tracker.md` (current register) and `research/gap_analysis/gap_analysis.md` (full-text analysis, 2026-11-30). The exact search queries for each stream are in Appendix B.

Summary: five topic streams, 153 abstract-level screenings, 136 distinct records after removing duplicates (83 include, 11 uncertain, 42 exclude), 23 further records with no retrievable abstract. PRISMA-informed, not PRISMA-compliant: one AI screener per stream, abstract level, OpenAlex as the main database.

## Method and limits

**Review questions.** The screen asked which recent, peer-reviewed, high-impact papers bear on four research questions. RQ1: does adding known physical relations to a learned anomaly detector improve detection of signal tampering on X-CANIDS decoded signals at the same false-alarm budget? RQ2: do physics residuals work better as input features (D3) or as a training-loss penalty (D4)? RQ3: how does a physics-only detector (D1) compare with learned detectors? RQ4: which attacks can physics not see, including a "consistent group" attacker who keeps the modelled relations satisfied? The screen also asked which of the project's existing sources [1]–[17] to keep.

**Eligibility.** The screen used five streams, each with its own topic criterion (I3):

- **A, signal-level learned IDS:** learned detectors that model decoded CAN signal or payload values.
- **B, physics and vehicle-dynamics detection:** explicit physics, vehicle dynamics or physical cross-signal consistency on road vehicles.
- **C, physics-informed ML detection:** explicit physics combined with a learned detector. A non-vehicle paper was kept only if it had a controlled with-vs-without-physics comparison or a clearly reusable design.
- **D, datasets, evaluation and surveys:** CAN datasets, benchmarks, evaluation methodology and surveys for in-vehicle networks.
- **E, stealthy and physics-consistent attacks:** attacks that evade physics-based or learned detectors in vehicles or cyber-physical systems.

Two criteria applied to every stream. **I1** required peer review, with a Scopus-indexed venue preferred; preprints were kept only if exceptionally relevant, and then flagged. **I2** required publication between 2019 and 2026; older seminal works were allowed but flagged. Exclusion codes depended on the stream: timing-only or ID-only detectors (A), purely data-driven detectors (B, C), physics-only rule checkers (C), non-automotive work (A, B, D), fault detection only (B), PINNs with no detection task (C), single detector papers with no dataset or methodology contribution (D), and generic adversarial ML with no cyber-physical link (E). Relevance was scored 0–3.

**Sources and search failures.**

- **OpenAlex** was the primary engine: keyword search with a 2019+ date filter (stream C), the forward-citation search of X-CANIDS (stream A, 89 citing works), and DOI lookups.
- **Semantic Scholar keyword search** returned HTTP 429 (rate limit) for every query in all five streams. Its `paper/batch` endpoint did work in streams A, B and C, and was used to cross-check abstracts, venues and citation counts.
- **Other routes:** Crossref returned metadata but no Elsevier or Springer abstracts. The arXiv API supplied preprint abstracts and publication-status checks. A general web search and direct fetches of publisher and author pages were also used. ScienceDirect and SpringerLink pages returned HTTP 403; ACM DL also returned 403.
- **Not queried directly:** Scopus, IEEE Xplore and Google Scholar.

**Search strings.** These are summarised in the table below. The search date was **2026-11-23**, and all citation counts were retrieved that day.

| Stream | Representative search strings (OpenAlex unless noted) | Title-level rows inspected |
|---|---|---|
| A | forward citations of X-CANIDS (`cites:W4387918052`); "CANShield deep learning signal-level intrusion detection"; "lightweight unsupervised online IDS masquerade attacks CAN"; "vehicle dynamics physical consistency CAN bus intrusion detection signals"; "physics-informed anomaly detection in-vehicle CAN" | 89 citing titles plus top hits of 12 searches (count not recorded) |
| B | S2: "physical consistency in-vehicle network intrusion detection" (top 20); web: "vehicle dynamics model in-vehicle network attack detection CAN signals physical consistency", "bicycle model yaw rate steering attack detection CAN", "Kalman filter sensor anomaly detection automated vehicles wheel speed GPS IMU" | ≈183 (S2 top 20 plus 17 web searches of 9–10 links) |
| C | 28 queries, e.g. "physics-informed cyberattack detection", "physics-constrained autoencoder anomaly detection cyber-physical", "physics-informed CAN bus intrusion detection", "kinematic consistency anomaly detection vehicle CAN signals" | ≈450 |
| D | 23 queries, e.g. "ROAD real OEM automotive dataset CAN intrusion detection", "survey intrusion detection in-vehicle networks", "CAN intrusion detection evaluation pitfalls benchmark", "CAN intrusion detection data leakage train test split" | ≈186 |
| E | about 20 queries, e.g. "evasion attacks CAN automotive intrusion detection", "Limiting the impact of stealthy attacks on industrial control systems", "masquerade attack CAN signal detection", plus 9 known-item title searches | ≈180 |

**Limits of the process.** These limits bound every conclusion below.

- **Who screened.** Screening was done by AI research agents, with **one reviewer per stream** and no independent second screener. Records were not adjudicated across streams except in this synthesis.
- **What was read.** Almost every decision rests on the **abstract alone**. Full-text keyword searches were run only for a handful of records: SAID, CADD, EVAD, Ganesan, ROAD and the X-CANIDS DataPort page.
- **Scopus status** is a judgement about the venue, never a check in Scopus.
- **Citation counts** are OpenAlex (OA) or Semantic Scholar (S2) counts dated 2026-11-23. The two often disagree (X-CANIDS: OA 89 vs S2 68).
- **Title-level counts** in the table above are approximate, overlap across streams, and were reconstructed from the "top-k inspected" entries in the search logs.

The process is therefore **PRISMA-informed**, not PRISMA-compliant: it borrows the flow and the eligibility discipline, but not the dual screening, the registered protocol or the bibliographic-database coverage.

## Flow: 153 screenings, 136 distinct records

Seventeen screenings were duplicates, because key papers fell inside more than one stream's scope. **CANShield** and **ATHENA** were each screened three times. **X-CANIDS, CANet, CANival, ETFIDS, Moriano et al., ROAD, the digital-twin preprint, Philip et al., van Wyk et al., Wang et al. (FISTS), PCADS, Vyas et al. and AVMON** were each screened twice. Duplicates were matched by DOI, or by title where no DOI existed. CADD, SAVIOR and the Eslami preprint each appear in one stream's "not screened" list but were screened in another stream, so they count once, as screened.

| Stage | A | B | C | D | E | Total |
|---|---|---|---|---|---|---|
| Records screened on abstract (stream level) | 30 | 28 | 33 | 36 | 26 | **153** |
| Included / uncertain / excluded (stream level) | 17 / 4 / 9 | 14 / 4 / 10 | 20 / 3 / 10 | 27 / 0 / 9 | 15 / 2 / 9 | 93 / 13 / 47 |
| Found, no abstract retrieved (stream level) | 6 | 5 | 3 | 6 | 7 | 27 |
| Cross-stream duplicate screenings removed | | | | | | **−17** |
| **Distinct records screened on abstract** | 30 | 25 new | 28 new | 29 new | 24 new | **136** |
| Distinct records with no abstract (none screened elsewhere) | 6 | 4 | 2 | 6 | 5 | **23** |

**Stream E's own tally does not match its table.** Its prose reports 14 included and 10 excluded, but its table rows give **15 included and 9 excluded**. This report uses the table.

**Resolving stream disagreements.** Where the streams decided differently on the same record, the synthesis resolved the conflict as follows:

- **Kept as included:** CANShield and CANival were included in A but excluded as out of scope in D and E. Wang et al. (FISTS 2020) was included in B but excluded in C as physics-only.
- **Moved to excluded:** ETFIDS was uncertain in A and excluded in B. It was resolved to exclude, because it has no physics and its learned status is unclear.
- **Moved to uncertain:** PCADS was included in B but uncertain in C. It was resolved to uncertain, because the abstract does not say how physics enters and its results are preliminary.
- **Kept uncertain:** ATHENA was rated 3, 2 and 1 across three streams and stays uncertain as a preprint.

After resolution, the flow reads:

1. **Title level:** about 1,100 result rows were inspected across the streams (approximate; overlapping, not deduplicated).
2. **Abstract level:** 159 distinct records were sought. **136 were screened** and 23 had no retrievable abstract.
3. **Decisions:** of the 136 screened, **42 were excluded, 11 left uncertain and 83 included**.
4. **Carried forward:** the included records were narrowed to a small core and a reserve list. After the full-text analysis (2026-11-30) the core holds 24 papers; see `research/literature_tracker.md`.

## Records found without a retrievable abstract


| Stream | Records |
|---|---|
| A (6) | Gao KBS 2025; Liu, C&S 2025; DGIDS, C&S 2024; Luo, IJAT 2025; CANdito, LNCS 2023; Nahannu, JSA 2026 |
| B (4) | UKF + ML, SciTePress 2024; velocity-consistency GNSS spoofing (venue unknown); Biron et al., T-ITS 2018; LiU MSc thesis (yaw-rate plausibility) |
| C (2) | Massaoudi & Ez Eddin, SEGAN 2026; industrial-robot digital twin, Neurocomputing (the DOI resolves to a different title in S2) |
| D (6) | Lokman, EURASIP JWCN 2019; Luo, PeerJ CS 2023; Yang, C&S 2022; Engelen 2021; Apruzzese, TNSM 2022; Hellemans, T-ITS 2025 |
| E (5) | Longari, LNCS 2023; Choi & Kim, LNCS 2021; Jia, IJCIP 2021; arXiv 2602.02781; ABS wheel-speed spoofing chapter, Springer 2013 |


## Appendix A: consolidated screening log (136 distinct records)

Legend: inc = include, unc = uncertain, exc = exclude. Rel. is relevance (0–3, the highest rating across streams). RecIDs list every stream that screened the record. "n.r." means the authors were not recorded. Core or reserve roles in the reason column are as of 2026-11-23; current roles are in `research/literature_tracker.md`.

| RecID(s) | Short title | First author | Year | Venue | Decision | Rel. | Reason |
|---|---|---|---|---|---|---|---|
| A01, D13 | X-CANIDS | Jeong | 2024 | IEEE TVT | inc | 3 | Dataset and baseline; CORE [1] |
| A02, D31, E19 | CANShield | Shahriar | 2023 | IEEE IoT-J | inc (exc in D, E: scope) | 3 | D2 reference; CORE [4] |
| A03, D14 | CANet / SynCAN | Hanselmann | 2020 | IEEE Access | inc | 3 | Most-cited signal-level IDS; origin of SynCAN |
| A04 | CANnolo | Longari | 2020 | IEEE TNSM | inc | 2 | Precedent for LSTM-AE reconstruction error |
| A05 | INDRA | Kukkala | 2020 | IEEE TCAD | unc | 2 | Whether it models signals or bits is unclear |
| A06, D32 | CANival | Kang | 2024 | Veh. Commun. | inc (exc in D: scope) | 3 | X-CANIDS numbers; CORE N1 |
| A07 | KG-ID | Sun | 2025 | IEEE T-ITS | inc | 2 | Knowledge-graph domain knowledge |
| A08, B26 | ETFIDS | n.r. | 2025 | IEEE IoT-J | exc (unc in A) | 2 | No physics; learned status unclear |
| A09 | MKF-ADS | n.r. | 2025 | IEEE TVT | inc | 2 | Prediction-error detector; "controllable false alarms" |
| A10 | StatGraph | n.r. | 2025 | IEEE TMC | inc | 2 | Supervised GCN on masquerade |
| A11 | DriveShield | n.r. | 2025 | JKSU-CIS | inc | 2 | Adversarial AE comparable to D2 |
| A12 | Masquerade graph ML | Marfo | 2025 | IEEE TIFS | inc | 2 | Masquerade detection on ROAD |
| A13, D16 | Lightweight online IDS for masquerade | Moriano | 2026 | JISA | inc | 2 | Online evaluation; RESERVE [6] |
| A14, D01 | ROAD dataset guide | Verma | 2024 | PLOS ONE | inc | 3 | Dataset critique; CORE N6 |
| A15, B12, D33 | ATHENA | Wang | 2025 | arXiv | unc | 3 | Preprint; physics-refined rules; DROP [9] |
| A16, B13 | Digital-twin powertrain IDS | Rahman | 2026 | arXiv | inc (preprint) | 3 | Closest real-car competitor; CORE [3] |
| A17, C01 | PI-LSTM platoon | Philip | 2026 | IEEE ISI | inc | 3 | Closest prior work; CORE [13] |
| A18 | PSEAD | Zhao | 2024 | Electronics | inc | 3 | "Physical semantics" on CAN-FD; RESERVE [17] |
| A19 | LGOVAD | Xu | 2025 | Alexandria Eng. J. | inc | 3 | Learned inter-signal dependencies; RESERVE |
| A20 | U-CAN | n.r. | 2022 | COMPSAC | exc | 1 | Supervised; FPR figure internally inconsistent |
| A21 | Adaptive AE, single threshold | n.r. | 2025 | Sensors | exc | 1 | Threshold uses attack data |
| A22 | CITA | Zhan | 2026 | IoTAIEE | exc | 1 | Timing-only; fixed 10⁻³ FAR protocol noted |
| A23 | Target-adaptive residual IDS | Xiang | 2026 | Electronics | unc | 1 | Whether residuals use payload values is unclear |
| A24 | CA-CANet | n.r. | 2026 | ICSIP | inc | 2 | Recent X-CANIDS numbers |
| A25 | IMAT redefinition | n.r. | 2026 | ICUFN | exc | 1 | Timing-only; uses X-CANIDS |
| A26 | AutoGuard-CAN | n.r. | 2026 | ICoICI | exc | 1 | Frame-level fusion; low-tier venue |
| A27 | IWSHAP-X | n.r. | 2026 | JBCS | exc | 1 | Supervised feature selection |
| A28 | NL-based explainable IDS | n.r. | 2026 | JBCS | exc | 1 | Supervised XAI |
| A29 | XAI CAN IDS (Portuguese) | n.r. | 2024 | SBSeg | exc | 1 | National venue; XAI only |
| A30 | PIPD UAV | n.r. | 2025 | IEEE RA-L | exc | 2 | Not automotive; method reference only |
| B01 | Heterogeneous sensor consistency | Ganesan | 2017 | SAE Tech. Paper | inc (seminal) | 3 | Origin of "natural redundancy"; RESERVE [5] |
| B02 | CAID | Wasicek | 2017 | escar USA | inc (seminal) | 2 | Novelty risk; CORE [14] |
| B03 | SAID | Xue | 2022 | USENIX Security | inc | 3 | Explicit dynamics models; CORE [7] |
| B04 | CADD | Chen | 2024 | RAID | inc | 3 | Physics vs LSTM; CORE [8] |
| B05 | EVAD | Guo | 2019 | IEEE TVT | inc | 3 | Cross-sensor consistency on real logs; RESERVE |
| B06, C05 | Sensor anomaly detection in automated vehicles | van Wyk | 2020 | IEEE T-ITS | inc | 3 | Hybrid vs KF-only vs CNN-only; CORE N3 |
| B07, C07 | Augmented-state EKF anomaly detection | Wang | 2020 | IEEE FISTS | inc (exc in C: physics-only) | 2 | Observer residual on real connected-vehicle data |
| B08 | Control invariants for robotic vehicles | Choi | 2018 | ACM CCS | exc | 1 | Robotic vehicles; pre-2019 |
| B09 | RAIDS | Jiang | 2019 | ICICS (LNCS) | exc | 1 | Context learned from perception; no physics model |
| B10 | GPS-IDS | Abrar | 2024 | arXiv | unc | 2 | Preprint; bicycle model |
| B11 | GPS attack detection via lane/map | Chen | 2023 | arXiv | exc | 1 | Preprint; perception vs GPS |
| B14 | Stealthy attacks on lateral dynamics | Eslami | 2026 | arXiv | unc | 2 | Preprint; RQ4 must-check |
| B15 | Event-triggered secure control | Mousavi | 2025 | arXiv | exc | 1 | Preprint; control focus |
| B16 | ACC with ML IDS | Ben Othmane | 2026 | arXiv | exc | 1 | Preprint; control integration |
| B17 | Detecting fabricated CAN messages | Ben Othmane | 2020 | IEEE TDSC | inc | 3 | Speed–RPM correlation vs ML on a real vehicle; CORE N2 |
| B18 | J1939 control-level IDS | Jichici | n.v. | unknown | unc | 2 | Venue and year unknown |
| B19, C08 | PCADS tele-driving | Ghosh | 2025 | IEEE Access | unc (inc in B) | 2 | How physics enters is unclear; preliminary |
| B20 | Sliding-mode observer, platoons | Keijzer | 2021 | ECC | inc | 2 | Undetectable attack classes (simulation) |
| B21 | Subtle ACC attacks, GAN | Li | 2025 | IEEE OJ-ITS | exc | 1 | Purely data-driven |
| B22, C03 | PINN platoon detection | Vyas | 2023 | ACC | inc | 3 | Physics in the loss; CORE [16] |
| B23 | Survey from the dynamics and control view | Ju | 2022 | IEEE T-IV | inc | 1 | Background survey; snowball source |
| B24 | GNSS/INS/odometer spoofing detection | Broumandan | 2018 | Sensors | inc (seminal) | 2 | Odometry vs external speed (R1 pattern) |
| B25 | SoK: CAN security | Serag | 2025 | arXiv / NDSS 2027? | exc | 1 | General SoK |
| B27 | Energy-Truth IDS | n.r. | 2026 | ISAA | exc | 0 | IoT/ICS, not automotive |
| B28 | Attack-aware INS/GNSS integration | n.r. | 2017 | IEEE SMC | exc | 1 | Pre-2019, not seminal; simulation |
| C02 | Physics-guided ML for EV attacks | Guo | 2021 | IEEE TTE | inc | 3 | Physics as inputs in a vehicle; CORE [15] |
| C04 | Homomorphic-encryption cPINN CAN IDS | Senthilkumar | 2026 | JESA | exc | 1 | No physical relation stated; DROP [10] |
| C06 | Sensor anomaly detection and recovery in CAVs | Wang | 2021 | IEEE T-ITS | inc | 2 | Adaptive EKF + OCSVM hybrid |
| C09 | Physics Joins AI (V2X) | Ghiro | 2026 | Computer Commun. | inc | 2 | Physics in score fusion; simulated V2X |
| C10 | Physics-informed edge IDS, IoV | Bourouis | 2026 | Vehicles | inc | 2 | Feature ablation (D3 analogue); simulated |
| C11, E25 | AVMON | Abdo | 2024 | VehicleSec | inc | 3 | Hybrid beats physics-only defences; RESERVE |
| C12 | PID-Piper | Dash | 2021 | IEEE/IFIP DSN | exc | 1 | No explicit physics; recovery focus |
| C13 | Cy-Phy ADS (EV charging) | Mavikumbure | 2024 | IEEE TTE | exc | 1 | No explicit physical law |
| C14 | PI-KAN autoencoder | Li | 2026 | IEEE TTE | inc | 2 | Controlled physics-loss AE (D4 analogue) |
| C15 | Physics-guided contrastive learning, drives | Yang | 2026 | IEEE APEC | inc | 2 | Physics-weighted loss |
| C16 | Physics-informed ConvAE (grid) | Zideh | 2024 | IEEE PESGM | inc | 3 | D4 template; companion of N5 |
| C17 | Multivariate PI-ConvAE (grid) | Zideh | 2025 | SEGAN | inc | 3 | D4 template on a real feeder; CORE N5 |
| C18 | Features over Architecture (ICS) | Chahine | 2026 | Future Internet | inc | 3 | D3 template; CORE N4 |
| C19 | PIWAD (water) | Hussain | 2026 | IEEE IoT-J | inc | 3 | Score fusion; adaptive attackers; now core N11 |
| C20 | Temporal differential consistency AE | Somma | 2025 | CNSM | inc | 2 | Loss on time derivatives |
| C21 | PI-LSTM for DC-DC converter | Moon | 2025 | Applied Sciences | inc | 2 | D4 design; μ + 3σ threshold |
| C22 | Hybrid PINN for DC-DC converter | Machina | 2024 | IEEE TIA | exc | 1 | No controlled comparison |
| C23 | Federated PI-LSTM (VSM) | Khaleghi | 2025 | Fractal Fract. | unc | 1 | With/without claim but no numbers |
| C24 | Physics-informed hybrid (grid) | Sharifi | 2026 | IEEE TIA | exc | 1 | No physics ablation |
| C25 | CLDPhy | Nafees | 2022 | SmartGridComm | inc | 2 | With vs without context gain |
| C26 | PICL (grid) | Lu | 2026 | IEEE Access | inc | 2 | Paired physics vs AE comparison with CI |
| C27 | Physics-informed LFC DoS detection | Sheida | 2026 | IEEE TPEC | inc | 2 | Hybrid vs plain AE (AUC) |
| C28 | Design plus ML (water plants) | Gauthama Raman | 2024 | Electronics | unc | 1 | No with/without-physics ablation |
| C29 | Physics residual + PSO (UAV GPS) | Ma | 2025 | Sensors | inc | 2 | Residuals as features (D3) on real data |
| C30 | VAE physics-informed CPS | Aftabi | 2023 | arXiv | exc | 1 | Preprint |
| C31 | PIML for grid anomaly review | Zideh | 2024 | IEEE Access | exc | 1 | Review, not primary |
| C32 | Platoon detection-isolation in SUMO | Ghosh | 2025 | ACC | exc | 1 | Model-based only |
| C33 | Change-point models (CV) | Comert | 2022 | IEEE T-ITS | exc | 0 | Statistical only |
| D02 | can-train-and-test (journal) | Lampe | 2024 | Computers & Security | inc | 2 | Multi-vehicle dataset; held-out testing |
| D03 | can-train-and-test (conference) | Lampe | 2023 | IEEE VTC-Fall | exc | 1 | Superseded by D02 |
| D04 | can-sleuth (conference) | Lampe | 2024 | EICC | exc | 1 | Superseded by D05 |
| D05 | can-sleuth (journal) | Lampe | 2025 | IJIS | inc | 2 | Train-test interdependence |
| D06 | CAN We Trust Your Results? | Koltai | 2026 | IEEE EuroS&PW | inc | 3 | Cross-dataset comparability; RESERVE |
| D07 | Real-world applicability of CAN IDS (WIP) | Lazeski | 2026 | USENIX VehicleSec | inc | 3 | Shortcut learning; domain knowledge; RESERVE |
| D08 | Benchmarking CAN IDS review | Sharmin | 2024 | J. Computer Security | inc | 3 | Evaluation design space; RESERVE |
| D09 | Analysis of automotive IDS datasets | Lee | 2023 | CMC | inc | 2 | Dataset bias metrics |
| D10 | CAN NIDS evaluation framework | Dupont | 2019 | IEEE ICCVE | inc | 2 | Meaning-aware evaluation |
| D11 | CrySyS CAN dataset | Gazdag | 2023 | Scientific Data | inc | 2 | Signal-level attack dataset |
| D12 | CAN-MIRGU | Rajapaksha | 2024 | VehicleSec | inc | 2 | Moving-vehicle dataset |
| D15 | DCNN IDS (HCRL Car-Hacking) | Song | 2020 | Veh. Commun. | inc | 1 | Provenance of the Car-Hacking dataset |
| D17 | AI-based in-vehicle IDS survey | Rajapaksha | 2023 | ACM CSUR | inc | 3 | Survey; CORE N9 |
| D18 | Automotive IDS review | Lampe | 2023 | IEEE COMST | inc | 2 | Survey |
| D19 | DL automotive IDS survey | Lampe | 2023 | ESWA | inc | 2 | Survey of evaluation practice |
| D20 | IVN intrusion detection survey | Wu | 2019 | IEEE T-ITS | inc | 2 | Most-cited survey (OA 449) |
| D21 | Intra-vehicle IDS review | Al-Jarrah | 2019 | IEEE Access | inc | 1 | Older survey |
| D22 | Deep Learning in the Fast Lane | Almehdhar | 2024 | IEEE OJVT | inc | 1 | Method-centred survey |
| D23 | Learning-based IVN IDS survey | Althunayyan | 2026 | Computer Networks | inc | 2 | Metrics for safety-critical requirements |
| D24 | Intra- and inter-vehicle IDS/IPS survey | El-Fatyany | 2026 | IEEE COMST | inc | 2 | Most recent COMST survey |
| D25 | Vehicular IDS for CAN survey and evaluation | Liu | 2025 | IEEE T-ITS | inc | 2 | Survey + evaluation |
| D26 | Cyber-physical vehicle IDS taxonomy | Loukas | 2019 | Ad Hoc Networks | inc | 3 | Only survey framing physics; RESERVE |
| D27 | Survey of surveys, meta-taxonomy | Karopoulos | 2022 | Electronics | inc | 1 | Coverage only |
| D28 | Experimental security analysis of an automobile | Koscher | 2010 | IEEE S&P | inc (seminal) | 3 | Threat background; CORE [11] |
| D29 | Automotive attack surfaces | Checkoway | 2011 | USENIX Security | inc (seminal) | 3 | Replaces [12]; CORE N10 |
| D30 | CAHOOTv2 | Micale | 2024 | IJIS | exc | 1 | Detector on simulated data |
| D34 | Deep learning CAN IDS | Rai | 2025 | Scientific Reports | exc | 0 | Saturated-benchmark example |
| D35 | Physics-based detection survey (NIST) | Urbina | 2016 | NIST GCR | exc | 1 | Technical report; non-automotive |
| D36 | Automotive Ethernet IDS concept | Lindwall | 2020 | Lund thesis | exc | 0 | Thesis |
| E01 | Limiting the impact of stealthy attacks | Urbina | 2016 | ACM CCS | inc (seminal) | 3 | False-alarm-bounded evaluation; CORE N8 |
| E02 | Attack detection and identification in CPS | Pasqualetti | 2013 | IEEE TAC | inc (seminal) | 2 | Undetectability theory; RESERVE |
| E03 | Secure control framework | Teixeira | 2015 | Automatica | inc (seminal) | 2 | Attacker resource taxonomy |
| E04 | Performance degradation under stealthy attacks | Mo | 2015 | IEEE TAC | inc (seminal) | 2 | Stealthy attacks vs χ² detector |
| E05 | Revealing stealthy attacks | Teixeira | 2012 | Allerton | exc | 2 | Pre-2019; covered by E03 |
| E06 | Vulnerability under stealthy attacks | Sui | 2020 | IEEE TAC | unc | 2 | Definitions only; overlaps E02 and E04 |
| E07 | Comparison of stealthy sensor attacks | Hashemi | 2018 | ACC | exc | 1 | Pre-2019, not seminal |
| E08 | Constrained concealment attacks | Erba | 2020 | ACSAC | inc | 3 | Consistent-group analogue; CORE N7 |
| E09 | Generic concealment attacks | Erba | 2022 | ACSAC | inc | 3 | Attacks that target a consistency |
| E10 | Out of control: robotic vehicles | Dash | 2019 | ACSAC | inc | 3 | Evading physics-model IDS; RESERVE |
| E11 | Stealthy attacks on robotic vehicles (journal) | Dash | 2021 | ACM DTRAP | inc | 2 | Companion of E10 |
| E12 | SAVIOR | Quinonez | 2020 | USENIX Security | unc | 2 | Stealthy-attacker evaluation not in the abstract |
| E13 | Black-box stealthy GPS attacks | Khazraei | 2024 | IEEE CDC | inc | 2 | Single-channel stealth despite sensor fusion |
| E14 | DUET voltage-IDS evasion | Bhatia | 2021 | NDSS | inc | 2 | Masquerade threat model |
| E15 | Evasion attacks on automotive IDS | Cerracchio | 2024 | VehicleSec | inc | 2 | Gradient evasion against CAN IDS |
| E16 | Resilience of automotive IDS | Longari | 2025 | ACM TCPS | inc | 3 | Most complete CAN-IDS evasion study; RESERVE |
| E17 | Adversarial attacks on IVN IDS | Aloraini | 2024 | Sensors | inc | 2 | Black-box adversarial frames |
| E18 | CAN masquerade via signal clustering | Moriano | 2022 | NDSS AutoSec | inc | 2 | Masquerade breaks inter-signal correlations |
| E20 | Cross-domain adversarial attacks (V2X) | Hasan | 2025 | IEEE VTC-Spring | exc | 1 | No physics; network features |
| E21 | Real-time evasion detection, tree ensembles | Colaco | 2025 | IEEE VNC | exc | 1 | ML-evasion defence only |
| E22 | PASAD | Aoudi | 2018 | ACM CCS | exc | 1 | Pre-2019 detector |
| E23 | Stealthy attacks on nonlinear CPS | Zhang | 2021 | IEEE TAC | exc | 1 | Redundant with E02–E04 |
| E24 | Shared Reality | Quinonez | 2021 | CPSIoTSec | exc | 1 | No adaptive-attacker evaluation |
| E26 | Kalman-filter FDI detection (grid) | Manandhar | 2014 | IEEE TCNS | exc | 1 | Pre-2019; smart grid |

## Appendix B: search logs per stream (exact queries)

Copied verbatim from the per-stream working notes on 2026-11-30, when those notes were removed (their shortlists and rankings were superseded by the full-text gap analysis; the full notes remain in Git history at commit b93bd89). Hit counts are as the tools reported them on 2026-11-23.

### Stream A: signal level learned ids


| # | Date | Database / tool | Query / operation | Hits (where visible) | Notes |
|---|---|---|---|---|---|
| S1 | 2026-11-23 | Semantic Scholar Graph API `/paper/search` | `X-CANIDS signal-level intrusion detection CAN`, then `X-CANIDS explainable intrusion detection` | none (HTTP 429 rate limit, twice) | Unauthenticated search endpoint was rate-limited |
| S2 | 2026-11-23 | OpenAlex `/works?search=` | `X-CANIDS` | 18,661 (fuzzy full-text match; first hit = X-CANIDS, W4387918052) | Used only to resolve the X-CANIDS work ID |
| S3 | 2026-11-23 | OpenAlex `/works?filter=cites:W4387918052` (forward citation search of X-CANIDS), sorted by citations | all citing works, 2 pages of 50 | **89 citing works** | All 89 titles screened; all available abstracts searched for "X-CANIDS", "physic", "dynamics", "Hyundai", "Sonata" (see section 2b) |
| S4 | 2026-11-23 | OpenAlex search | `CANShield deep learning signal-level intrusion detection` | 43 | Gave CANShield (IoT-J) |
| S5 | 2026-11-23 | OpenAlex search | `CANet structured neural network intrusion detection controller area network` | count not recorded | Gave CANet, U-CAN, Rec-CNN, TL-IDS |
| S6 | 2026-11-23 | OpenAlex search | `lightweight unsupervised online IDS masquerade attacks CAN` | count not recorded | Gave Moriano (JISA 2026), ROAD, Marfo (TIFS 2025) |
| S7 | 2026-11-23 | OpenAlex search | `Digital Twin-Based Intrusion Detection Vehicle Powertrain CAN` | count not recorded | Gave Rahman et al. (arXiv only) |
| S8 | 2026-11-23 | OpenAlex search | `ATHENA CAN intrusion detection` | count not recorded | Gave ATHENA (arXiv only) |
| S9 | 2026-11-23 | OpenAlex search | `road dataset real controller area network masquerade` | count not recorded | Gave ROAD (PLoS ONE) and ICSCA 2023 comparison |
| S10 | 2026-11-23 | OpenAlex search | `INDRA intrusion detection recurrent autoencoders automotive` | 48 | Gave INDRA (TCAD), Sensors 2025 adaptive AE |
| S11 | 2026-11-23 | OpenAlex search | `CANnolo LSTM autoencoder controller area network` | 79 | Gave CANnolo (TNSM), CANdito (LNCS) |
| S12 | 2026-11-23 | OpenAlex search | `vehicle dynamics physical consistency CAN bus intrusion detection signals` | 1,205 | Top hits were CANet, Rahman DT, generic ML; no explicit vehicle-dynamics IDS on X-CANIDS |
| S13 | 2026-11-23 | OpenAlex search | `physics-informed anomaly detection in-vehicle CAN` | 10,460 | Gave Philip et al. (IEEE ISI 2026) and PIPD (RA-L 2025, UAV) |
| S14 | 2026-11-23 | OpenAlex DOI lookup | `doi:10.3390/electronics13020377` | 1 | Resolved existing source [17] |
| S15 | 2026-11-23 | Semantic Scholar `/paper/batch` (POST) | 11 IDs (DOIs/arXiv of X-CANIDS, CANShield, ATHENA, Rahman DT, Moriano, KBS 2025, C&S 2025, DGIDS, CA-GCN, CANdito) | 9 returned, 2 null (CA-GCN, CANdito) | The batch endpoint worked, but S2 had no abstracts for the Elsevier records |
| S16 | 2026-11-23 | Crossref REST `/works/{doi}` | 5 DOIs (KBS 2025, C&S 2025 x2, IJAT 2025, LNCS 2023) | 5 records, **0 abstracts** | Elsevier and Springer do not deposit abstracts here |
| S17 | 2026-11-23 | Web search | `"Signal-relationship-aware explainable intrusion detection" graph transformers ...` | 10 links | Only the DBLP record (KBS 328:114237) was found; no abstract |
| S18 | 2026-11-23 | Web search | `"X-CANIDS dataset" intrusion detection signal` | 10 links | IEEE DataPort dataset page and the arXiv version of X-CANIDS |
| S19 | 2026-11-23 | WebFetch ScienceDirect / SpringerLink | KBS 2025, IJAT 2025, LNCS 2023 pages | 403 / login redirect | Publisher pages blocked automated access |

Not queried: Google Scholar ("cited by"), IEEE Xplore, ACM DL and Scopus. None of them were reachable with the tools available. The OpenAlex forward-citation search (S3) took the place of Google Scholar's "cited by" for X-CANIDS.

---


### Stream B: physics vehicle dynamics detection


| # | Date | Database / tool | Search string | Hits visible | Notes |
|---|---|---|---|---|---|
| S1 | 2026-11-23 | Semantic Scholar Graph API `paper/search` | `vehicle dynamics model attack detection CAN bus` | n/a | HTTP 429 (rate-limited); no result |
| S2 | 2026-11-23 | Semantic Scholar Graph API `paper/search` | `physical consistency in-vehicle network intrusion detection` | total = 339; top 20 inspected | Mostly pure data-driven / ECU fingerprinting (E1). ETFIDS and Energy-Truth were screened (B26, B27) |
| S3-S8 | 2026-11-23 | Semantic Scholar `paper/search` | `physical consistency...`, `sensor spoofing detection vehicle dynamics observer`, `state-aware injection attack in-vehicle network`, `context-aware anomaly detection vehicle dynamics`, `heterogeneous sensors consistency vehicle anomaly detection`, `Kalman filter residual attack detection connected vehicle`, `physics-informed anomaly detection vehicle CAN` | n/a | All HTTP 429. Switched to web search plus S2 `paper/batch` by DOI / arXiv ID |
| W1 | 2026-11-23 | Web search (extended) | `vehicle dynamics model in-vehicle network attack detection CAN signals physical consistency` | 9 links | Found the Digital-Twin powertrain IDS (B13), the UKF+ML SciTePress 2024 paper (not screened, see section 5) and SoK (B25) |
| W2 | 2026-11-23 | Web search | `Wasicek Pese Weimerskirch Burakova Singh "Context-aware Intrusion Detection in Automotive Control Systems"` | 10 links | Author PDF found at weimerskirch.org |
| W3 | 2026-11-23 | Web search | `Chen Shin Dadras "Context-Aware Anomaly Detection Using Vehicle Dynamics" RAID 2024` | 10 links | RAID 2024 PDF and DOI |
| W4 | 2026-11-23 | Web search | `"Context-aware Intrusion Detection in Automotive Control Systems" escar 2017` | 10 links | Venue known only from a citing paper's reference list |
| W5 | 2026-11-23 | Web search | `Ganesan Rao Shin "Exploiting Consistency Among Heterogeneous Sensors for Vehicle Anomaly Detection" SAE 2017` | 10 links | SAE Mobilus page, UMich PDF, and Guo et al. TVT 2019 (B05) |
| W6 | 2026-11-23 | Web search | `SAID state-aware defense injection attacks in-vehicle network USENIX Security 2022 Xue` | 10 links | USENIX page and PDF |
| W7 | 2026-11-23 | Web search (extended) | `Kalman filter sensor anomaly detection automated vehicles wheel speed GPS IMU attack T-ITS` | 9 links | van Wyk (B06), Wang AEKF (B07), Chen GPS (B11) |
| W8 | 2026-11-23 | Web search (extended) | `bicycle model yaw rate steering attack detection CAN false data injection vehicle observer` | 9 links | Eslami (B14), Mousavi (B15), GPS-IDS (B10). An LiU MSc thesis on yaw-rate plausibility was not screened (thesis, I1) |
| W9 | 2026-11-23 | Web search (extended) | `physics-informed intrusion detection in-vehicle CAN signals vehicle dynamics 2025` | 9 links | PCADS tele-driving (B19), Digital-Twin (B13), Ben Othmane ACC-IDS (B16) |
| W10 | 2026-11-23 | Web search | `Philip 2026 physics-informed LSTM platoon cyber attack detection` | 10 links | Philip et al. 2026 NOT found. Found Vyas et al. ACC 2023 PINN platoon (B22) and Keijzer SMO (B20) |
| W11 | 2026-11-23 | Web search | `survey attack detection resilience connected automated vehicles vehicle dynamics and control perspective IEEE TIV` | 10 links | Ju et al. TIV 2022 (B23) |
| W12 | 2026-11-23 | Web search (extended) | `GNSS spoofing detection road vehicle wheel speed odometry IMU consistency journal` | 9 links | Broumandan & Lachapelle, Sensors 2018 (B24) |
| W13 | 2026-11-23 | Web search | `"A Physics-Informed Neural Network Approach Towards Cyber Attack Detection in Vehicle Platoons"` | 10 links | DBLP confirms ACC 2023 |
| W14 | 2026-11-23 | Web search | `"Physics-Informed Context-Aware Approach for Anomaly Detection in Tele-Driving Operations" false data injection` | 10 links | arXiv 2410.13962, accepted at IEEE Access |
| W15 | 2026-11-23 | Web search (extended) | `CAN bus signal injection detection kinematic model wheel speed yaw rate real vehicle data intrusion detection journal` | 9 links | Ben Othmane et al. TDSC (B17), Jichici/Groza J1939 (B18) |
| W16 | 2026-11-23 | Web search (extended) | `Philip physics-informed long short-term memory vehicle platoon false data injection detection 2026 journal` | 9 links | Philip et al. 2026 still not found |
| W17 | 2026-11-23 | Web search | `"Detecting Attacks Against Robotic Vehicles: A Control Invariant Approach" abstract quadrotor rover` | 10 links | Author PDF at cs.purdue.edu (B08) |
| A1 | 2026-11-23 | arXiv API `export.arxiv.org/api/query?id_list=` | 2004.09496, 2405.08359, 2310.05407, 2503.17067, 2608.17093, 2604.15996, 1908.00732, 2511.15925, 2603.01173, 2410.13962, 2104.03798, 2310.17091 | 12 records | Abstracts plus journal_ref / DOI / comment fields used for preprint-to-publication checks |
| P1 | 2026-11-23 | S2 `paper/batch` and `paper/search/match` | DOIs / arXiv IDs / exact titles of B01-B27 | most records returned | Some title-match calls stayed rate-limited (Jichici J1939, Ben Othmane TDSC); their citations are "not checked" |

Databases not reachable or not used: Scopus (no access), IEEE Xplore and ACM DL (ACM DL returned HTTP 403), Google Scholar (not tried, to avoid blocking), SAE Mobilus full text (not needed; the UMich author PDF was used).

---


### Stream C: physics informed ml detection


### Databases and tools
- **Semantic Scholar Graph API, search endpoint** (`/graph/v1/paper/search`). All 8 keyword queries returned HTTP 429 (rate limit, no API key). **No hits came from S2 search.** The queries tried were: "physics-informed cyberattack detection"; "physics-guided machine learning cyberattack detection electric vehicles"; "physics-informed neural network attack detection vehicle platoon"; "physics-informed anomaly detection autoencoder cyber-physical"; "physics-informed false data injection detection"; "physics-informed intrusion detection CAN bus"; "physics-informed LSTM anomaly detection"; "physics-constrained autoencoder anomaly detection".
- **Semantic Scholar Graph API, batch endpoint** (`/paper/batch`). Used after the search endpoint failed, only to cross-check citation counts and venues by DOI and to fetch abstracts that OpenAlex lacked. It worked on the 1st call and on a retried 3rd call.
- **OpenAlex works API** (`api.openalex.org/works?search=...&filter=from_publication_date:2019-01-01`). This was the main search engine. For each query the first 12 to 25 results were inspected by title. Abstracts were then fetched for candidates by DOI.
- **Web search** (general): one query on the Scopus status of JESA (IIETA).
- IEEE Xplore, Google Scholar, ScienceDirect and Scopus were **not** queried directly. Venue and DOI data come from OpenAlex and S2 metadata.

### OpenAlex queries (filter: published 2019-01-01 or later; the hit count is OpenAlex `meta.count` for relevance-ranked full-text search, so it is very inflated)
| # | Query string | Hits | Inspected |
|---|---|---|---|
| 1 | physics-informed cyberattack detection | 2,658 | top 25 |
| 2 | physics-guided machine learning cyberattack detection | 3,060 | top 25 |
| 3 | physics-informed neural network attack detection platoon | 249 | top 25 |
| 4 | physics-informed anomaly detection autoencoder | 6,443 | top 25 |
| 5 | physics-informed false data injection attack detection | 2,237 | top 25 |
| 6 | physics-informed intrusion detection vehicle | 2,962 | top 25 |
| 7 | physics-informed LSTM attack detection | 3,687 | top 25 |
| 8 | physics-constrained autoencoder anomaly detection cyber-physical | 1,797 | top 25 |
| 9 | physics-informed anomaly detection unmanned aerial vehicle attack | 772 | top 25 |
| 10 | physics-informed machine learning industrial control system attack detection | 7,350 | top 25 |
| 11 | physics-informed CAN bus intrusion detection | 1,103 | top 15 |
| 12 | homomorphic encryption conservative physics-informed neural network CAN | 67 | top 15 |
| 13 | sensor anomaly detection automated vehicles Kalman filter convolutional neural network | 2,897 | top 15 |
| 14 | physics-informed anomaly detection connected autonomous vehicles sensor | 3,648 | top 15 |
| 15 | vehicle dynamics model deep learning anomaly detection in-vehicle network | 32,437 | top 15 |
| 16 | hybrid model-based data-driven attack detection vehicle | 38,054 | top 15 |
| 17 | physics-informed machine learning vehicle sensor spoofing detection | 830 | top 15 |
| 18 | kinematic consistency anomaly detection vehicle CAN signals | 2,796 | top 15 |
| 19 | physics-informed autoencoder attack detection water treatment | 479 | top 15 |
| 20 | physics-informed attack detection electric vehicle battery powertrain | 138 | top 15 |
| 21 | physics-informed deep learning cyberattack connected vehicles | 1,097 | top 12 |
| 22 | Dey cyber attack detection platoon physics | 76 | top 12 |
| 23 | Guo Ye cyberattack electric vehicle drive detection | 347 | top 12 |
| 24 | SAVIOR robust physical invariants autonomous vehicles | 82 | top 12 |
| 25 | PID-Piper robotic vehicles attack recovery | 29 | top 12 |
| 26 | physics-informed attack detection electric motor drive | 964 | top 12 |
| 27 | physics-informed neural network anomaly detection in-vehicle network signals | 6,574 | top 12 |
| 28 | physics-based features machine learning attack detection automotive sensor | 2,842 | top 12 |

Title-filter step: about 450 result rows were inspected. Titles that were plainly off-topic were dropped (high-energy physics, video, medical, PDE solvers, surveys with no detection method, energy management). Candidates then went to abstract retrieval. **33 distinct records were screened on their abstracts** (C01 to C33). Three further candidates could not be screened because no abstract could be retrieved (listed in section 5).

### Other lookups
- Web search: `"Journal Européen des Systèmes Automatisés" Scopus indexed IIETA coverage discontinued`. Results were IIETA's own journal pages ([IIETA JESA page](https://www.iieta.org/journals/jesa)).

---


### Stream D: datasets evaluation surveys


| # | Database / tool | Search string (exact) | Hits visible | Notes |
|---|---|---|---|---|
| S1-S7 | Semantic Scholar Graph API `/paper/search` | "ROAD real oem automotive dataset CAN intrusion detection"; "X-CANIDS signal-aware explainable intrusion detection"; "SynCAN signal-level CAN intrusion detection CANet"; "can-train-and-test CAN intrusion detection datasets"; "survey in-vehicle network intrusion detection"; "systematic literature review in-vehicle intrusion detection"; "CAN intrusion detection datasets evaluation critique" | none returned | All seven calls returned HTTP 429 "Too Many Requests" (no API key). Later single-paper DOI lookups on S2 worked and were used for abstracts/counts. |
| O1 | OpenAlex works search | ROAD real OEM automotive dataset CAN intrusion detection | 253 | top 5 inspected with abstracts |
| O2 | OpenAlex | X-CANIDS signal-aware explainable intrusion detection | 80 | top 5 with abstracts |
| O3 | OpenAlex | can-train-and-test CAN intrusion detection | 99,413 (keyword OR-matching, mostly noise) | top 5 with abstracts |
| O4 | OpenAlex | CANet SynCAN intrusion detection | 45 | top 5 with abstracts |
| O5 | OpenAlex | survey intrusion detection in-vehicle networks | 40,330 | top 10 titles, then abstracts of relevant ones |
| O6 | OpenAlex | systematic literature review controller area network intrusion detection | 11,131 | top 10 titles |
| O7 | OpenAlex | AI-based intrusion detection systems in-vehicle networks survey | 21,026 | top 10 titles |
| O8 | OpenAlex | CAN intrusion detection dataset | 133,913 | top 10 titles |
| O9 | OpenAlex | CAN bus attack dataset moving vehicles | 7,099 | top 10 titles |
| O10 | OpenAlex | evaluation automotive intrusion detection false positive realistic | 1,971 | top 10 titles |
| O11 | OpenAlex | CAN intrusion detection evaluation pitfalls benchmark | 2,564 | top 10 titles |
| O12 | OpenAlex | real-world applicability automotive CAN intrusion detection | 5,633 | top 8 titles |
| O13 | OpenAlex | CrySyS dataset CAN traffic logs fabrication masquerade | 20 | top 8 titles (found Koltai et al. 2026) |
| O14 | OpenAlex | in-vehicle network intrusion detection deep convolutional neural network Song | 6,449 | top 8 titles |
| O15 | OpenAlex | assessment method automotive intrusion detection system performance | 8,023 | top 8 titles |
| O16 | OpenAlex | evaluation framework network intrusion detection in-vehicle CAN | 41,593 | top 8 titles |
| O17 | OpenAlex | signal-level CAN dataset physical attack verification | 68,384 | top 8 titles (mostly noise) |
| O18 | OpenAlex | CAN intrusion detection data leakage train test split | 6,853 | top 8 titles; **no automotive-specific leakage paper found** |
| O19 | OpenAlex | taxonomy and survey of cyber-physical intrusion detection approaches for vehicles | 6,445 | top 2 |
| O20 | OpenAlex | physics-based context-aware intrusion detection vehicle CAN signals survey | 3,415 | top 6 with abstracts |
| O21 | OpenAlex | physical invariants intrusion detection vehicle sensor CAN | 2,451 | top 6 titles |
| O22 | OpenAlex | Comprehensive experimental analyses of automotive attack surfaces | 8,600 | top 3 |
| O23 | OpenAlex | Remote exploitation of an unaltered passenger vehicle | 1,028 | top 3; **Miller & Valasek white paper not indexed as a work** |
| W1 | WebSearch | "On the Real-World Applicability of Automotive CAN Intrusion Detection Systems" | 10 | found USENIX VehicleSec '26 paper |
| W2 | WebSearch | X-CANIDS dataset IEEE DataPort Hyundai Sonata signal | 10 | found DataPort record |
| F1-F6 | Direct fetches | PLOS ONE full text of ROAD paper; USENIX pages (Lazeski 2026, Checkoway 2011); athene-center.de listing; IEEE DataPort node/12755; GitHub API `commaai/opendbc` contents | n/a | used for full-text facts and source-status checks |

DOI lookups (OpenAlex `works/doi:` and S2 `paper/DOI:`) were used to retrieve full abstracts for every included record.

---


### Stream E: stealthy consistent attacks


| # | Date | Database / tool | Search string (exact) | Hits shown by source | Records inspected | Notes |
|---|---|---|---|---|---|---|
| S0 | 2026-11-23 | Semantic Scholar Graph API `/paper/search` | 10 queries (CAN adversarial, CAN evasion, Urbina title, Mo & Sinopoli, Teixeira, Pasqualetti, signal-level CAN adversarial, vehicle sensor spoofing, CAN masquerade, multi-signal stealthy) | n/a | 0 | All calls returned HTTP 429 (rate limited, no API key). No Semantic Scholar data was used. |
| S1 | 2026-11-23 | OpenAlex `/works?search=` | `evasion attacks CAN automotive intrusion detection` | 660 | top 8 | |
| S2 | 2026-11-23 | OpenAlex | `adversarial attack in-vehicle network intrusion detection` | 12,206 | top 8 | Many hits are generic network IDS (E1) |
| S3 | 2026-11-23 | OpenAlex | `Limiting the impact of stealthy attacks on industrial control systems` | 3,142 | top 8 | |
| S4 | 2026-11-23 | OpenAlex | `false data injection attacks control systems Kalman filter detector` | 1,531 | top 8 | Mostly smart-grid / NCS FDI variants (low relevance) |
| S5 | 2026-11-23 | OpenAlex | `secure control framework resource-limited adversaries` | 49,087 | top 8 | Only the Teixeira paper was relevant |
| S6 | 2026-11-23 | OpenAlex | `attack detection identification cyber-physical systems` | 65,789 | top 8 | |
| S7 | 2026-11-23 | OpenAlex | `masquerade attack CAN signal detection` | 7,282 | top 8 | |
| S8 | 2026-11-23 | OpenAlex | `stealthy attack vehicle sensor spoofing dynamics` | 929 | top 8 | |
| S9 | 2026-11-23 | OpenAlex | `adversarial CAN message generation intrusion detection` | 11,662 | top 8 | Mostly GAN-for-IDS (E1/E2) |
| S10 | 2026-11-23 | OpenAlex | `physics-based attack detection CPS adaptive attacker evaluation` | 3,115 | top 8 | |
| S11 | 2026-11-23 | OpenAlex | `context-aware intrusion detection vehicle signals adversarial` | 6,418 | top 8 | Mostly detector papers and surveys |
| S12 | 2026-11-23 | OpenAlex (known-item / title search) | `SAVIOR securing autonomous vehicles robust physical invariants`; `Constrained concealment attacks against reconstruction-based anomaly detectors industrial control systems`; `Stealthy Attacks against Robotic Vehicles Protected by Control-based Intrusion Detection`; `Shared Reality detecting stealthy attacks autonomous vehicles`; `Detecting CAN Masquerade Attacks with Signal Clustering Similarity`; `Black-box Stealthy GPS Attacks on Unmanned Aerial Vehicles`; `On the performance degradation of cyber-physical systems under stealthy integrity attacks`; `revealing stealthy attacks in control systems`; `CANShield deep learning intrusion detection signal-level` | 89 / 132 / 864 / 1,060 / 1,580 / 172 / 2,713 / 7,323 / 43 | top 8 each | Two more title queries (`Evading Voltage-Based...`, `CASAD...`) returned HTTP 429. Abstracts were taken from other sources instead (see S15). |
| S13 | 2026-11-23 | Web search (general engine) | `adversarial attack CAN bus intrusion detection evasion signal-level` | 10 results | 10 | Found arXiv 2506.10620, NDSS VehicleSec 2024 paper, arXiv 2602.02781 (preprint), CANShield, Moriano |
| S14 | 2026-11-23 | Web search | `stealthy sensor attack vehicle dynamics consistent wheel speed spoofing detection` | 10 results | 10 | Found arXiv 2604.15996 (preprint, lateral dynamics), ABS wheel-speed spoofing chapter (Springer, 2013) and RAID 2024 dynamics IDS (Chen, Shin, Dadras). Abstracts were not retrieved for these, so they were not screened. |
| S15 | 2026-11-23 | Publisher and preprint pages fetched directly | usenix.org (SAVIOR abstract); ndss-symposium.org (DUET abstract); arxiv.org/abs/1212.0226 (Teixeira abstract); arxiv.org/abs/2506.10620 (Longari abstract); Crossref API (metadata for 10.1016/j.automatica.2014.10.067, 10.1145/3419474, 10.14722/ndss.2021.23013) | n/a | n/a | Used for verbatim abstracts and venue checks |

Citation counts come from OpenAlex `cited_by_count`, retrieved 2026-11-23, unless stated otherwise. Crossref `is-referenced-by-count` is given where it was checked. Google Scholar was not used, and Scopus could not be queried. All Scopus statements are venue-level judgements only.

---

