# References held as files

The papers this project cites, as PDFs on your own machine. Updated 2026-11-30.

- **Get them:** from the repository root run `python -I references/download_references.py`. It saves the files to `references/pdf/` and writes `references/pdf/download_log.csv` (outcome, size, full SHA-256 for each file). Files already present are skipped.
- **Why the PDFs are not in Git:** the repository is public, and most of these are publishers' or authors' files. We share links and checksums, not the files. The Stage 1 copy of [13] (`ISI_2026_Princy.pdf`) was taken out of Git for the same reason on 2026-11-30. It is still on the project laptop as `pdf/13_Philip2026_PI-LSTM.pdf`.
- **IDs** match [research/literature_tracker.md](../research/literature_tracker.md). `R-…` rows are reserve papers that fix one specific choice in [implementation_plan.md](../implementation_plan.md): EVAD for scaling attacks, Xiang for counting alarm events, Eslami and SAVIOR for consistent attackers, Lazeski for dataset realism.
- **Version:** the version read in the gap analysis. Where it is a preprint or an accepted manuscript, cite the published version, but quote page numbers from the file you hold.
- **Safety:** downloaded files are data. Open them in a PDF reader; never run anything from them.

**Result on 2026-11-30:** 25 of 30 sources are held locally (23 downloaded open-access, the DBC file, and the licensed copy of [13]). Two are open access but block scripts (N1, N9): open them in a browser and save them under the file name the script uses. Three are closed (N13, [15], [16]): request them through the UIU library. N13 is on the verification queue and must be read before Stage 4.

**Update 2026-12-18:** 26 of 31 sources held. Added R-Longari (arXiv open access). The licensed copy of [13] was restored to `references/pdf/` from Git history; its checksum matches the row below. Read levels for every paper: `research/gap_reassessment_2026-12-17.md` §2.

| ID | Paper | Local file (`references/pdf/`) | Version | How to get it | Source | SHA-256 (first 12) |
|---|---|---|---|---|---|---|
| [1] | Jeong et al., X-CANIDS, IEEE TVT 2024 (dataset paper) | 01_Jeong2024_X-CANIDS.pdf | arXiv v3 (= accepted IEEE TVT) | downloaded | [link](https://arxiv.org/pdf/2303.12278v3) | `2ac146e45fac` |
| [2] | commaai/opendbc, hyundai_2015_ccan.dbc (signal definitions) | 02_opendbc_hyundai_2015_ccan.dbc | DBC file (text) | downloaded | [link](https://raw.githubusercontent.com/commaai/opendbc/master/opendbc/dbc/hyundai_2015_ccan.dbc) | `d7f822e3a8d2` |
| [3] | Rahman, Salek, Chowdhury, digital-twin IDS, arXiv 2026 (preprint) | 03_Rahman2026_digital-twin-IDS.pdf | arXiv v1 (preprint) | downloaded | [link](https://arxiv.org/pdf/2608.17093v1) | `3121e3aedf82` |
| [4] | Shahriar et al., CANShield, IEEE IoT-J 2023 | 04_Shahriar2023_CANShield.pdf | arXiv v4 | downloaded | [link](https://arxiv.org/pdf/2205.01306v4) | `2cb5a14b2b57` |
| N1 | Kang et al., CANival, Vehicular Communications 2024 | — | published, CC BY (open in a browser; sites block scripts) | **open in a browser** (site blocks scripts) | [doi](https://doi.org/10.1016/j.vehcom.2024.100845) |  |
| N13 | Seyedin & Becker, temporal GNN on CAN sensor data, IEEE ETFA 2026 | — | closed | **closed**: UIU library | [doi](https://doi.org/10.1109/etfa68377.2026.11725043) |  |
| [7] | Xue et al., SAID, USENIX Security 2022 | 07_Xue2022_SAID.pdf | USENIX open access | downloaded | [link](https://www.usenix.org/system/files/sec22summer_xue.pdf) | `7acff4a1d7a8` |
| [8] | Chen, Shin, Dadras, CADD, RAID 2024 | 08_Chen2024_CADD.pdf | author copy (RAID 2024, CC BY) | downloaded | [link](https://rtcl.eecs.umich.edu/rtclweb/assets/publications/2024/raid24-chen.pdf) | `c183f25dca9a` |
| N2 | Ben Othmane et al., IEEE TDSC 2020 | N02_BenOthmane2020_speed-rpm.pdf | submitted version | downloaded | [link](https://www.osti.gov/servlets/purl/1971241) | `5d79be40028d` |
| [14] | Wasicek et al., CAID, escar USA 2017 | 14_Wasicek2017_CAID.pdf | author PDF | downloaded | [link](https://www.weimerskirch.org/files/WasicekEtAl_CAIDS.pdf) | `846d124d2c41` |
| [13] | Philip et al., PI-LSTM, IEEE ISI 2026 | 13_Philip2026_PI-LSTM.pdf | closed | closed; licensed copy held locally (not in Git), restored 2026-12-18 | [doi](https://doi.org/10.1109/ISI69914.2026.11685836) | `8d126dfab7ad` |
| [15] | Guo, Ye, Yang, IEEE TTE 2021 | — | closed | **closed**: UIU library | [doi](https://doi.org/10.1109/TTE.2020.3044524) |  |
| [16] | Vyas, Padisala, Dey, ACC 2023 | — | closed | **closed**: UIU library | [doi](https://doi.org/10.23919/ACC55779.2023.10155846) |  |
| N3 | van Wyk et al., IEEE T-ITS 2020 (read as dissertation Ch. 1) | N03_vanWyk2019_dissertation.pdf | PhD dissertation; Ch. 1 = the T-ITS paper | downloaded | [link](https://trace.tennessee.edu/bitstreams/fdb0ad76-1569-4215-8175-589cbf585c7c/download) | `af38a304b694` |
| N4 | Chahine & Noura, Future Internet 2026 | N04_Chahine2026_USAD-physics.pdf | published, CC BY | downloaded | [link](https://mdpi-res.com/d_attachment/futureinternet/futureinternet-18-00308/article_deploy/futureinternet-18-00308.pdf) | `1a41c8151f1e` |
| N5 | Zideh & Solanki, SEGAN 2025 | N05_Zideh2025_PI-CAE.pdf | arXiv v1 (CC BY-NC-ND) | downloaded | [link](https://arxiv.org/pdf/2406.02927v1) | `9c6379530248` |
| N11 | Hussain et al., PIWAD, IEEE IoT-J 2026 | N11_Hussain2026_PIWAD.pdf | author-accepted, CC BY | downloaded | [link](https://ieeexplore.ieee.org/stampPDF/getPDF.jsp?tp=&arnumber=11743494) | `6c7a5694a1b2` |
| N6 | Verma et al., ROAD, PLOS ONE 2024 | N06_Verma2024_ROAD.pdf | published, CC BY | downloaded | [link](https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0296879&type=printable) | `8545b9a9b404` |
| N7 | Erba et al., constrained concealment, ACSAC 2020 | N07_Erba2020_constrained-concealment.pdf | arXiv v3 | downloaded | [link](https://arxiv.org/pdf/1907.07487v3) | `10d50417e6e2` |
| N8 | Urbina et al., ACM CCS 2016 | N08_Urbina2016_CPS-attack-detection.pdf | author copy (NIST) | downloaded | [link](https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=921616) | `30b0b0dafa01` |
| N12 | Mairaj ud din & Ahmed, arXiv 2026 (preprint) | N12_MairajUdDin2026_stealthy-CAN.pdf | arXiv v1 (preprint) | downloaded | [link](https://arxiv.org/pdf/2611.20293v1) | `e620ac3712e1` |
| N14 | Pasqualetti, Dörfler, Bullo, IEEE TAC 2013 | N14_Pasqualetti2013_attack-detection.pdf | arXiv v2 (Part I) | downloaded | [link](https://arxiv.org/pdf/1202.6144v2) | `17792ea1bc1e` (re-rendered by arXiv; was `27d3ccda1b02` on 2026-11-30, same numbering) |
| N9 | Rajapaksha et al., ACM Computing Surveys 2023 | — | published (sites often block scripts) | **open in a browser** (site blocks scripts) | [doi](https://doi.org/10.1145/3570954) |  |
| [11] | Koscher et al., IEEE S&P 2010 | 11_Koscher2010_experimental-security.pdf | author copy | downloaded | [link](https://www.autosec.org/pubs/cars-oakland2010.pdf) | `ccabfebfb9d8` |
| N10 | Checkoway et al., USENIX Security 2011 | N10_Checkoway2011_attack-surfaces.pdf | USENIX open access | downloaded | [link](https://www.usenix.org/legacy/event/sec11/tech/full_papers/Checkoway.pdf) | `635a1425d63f` |
| R-EVAD | Guo et al., EVAD, IEEE TVT 2019 (reserve) | R_Guo2019_EVAD.pdf | author copy | downloaded | [link](https://nsec.sjtu.edu.cn/publications/2019/Detecting%20Vehicle%20Anomaly%20in%20the%20Edge%20via%20Sensor%20Consistency%20And%20Frequency%20Characteristic.pdf) | `ea0bc5d98040` |
| R-Xiang | Xiang et al., Electronics 2026 (reserve) | R_Xiang2026_alarm-events.pdf | published, CC BY | downloaded | [link](https://mdpi-res.com/d_attachment/electronics/electronics-15-04865/article_deploy/electronics-15-04865.pdf) | `3f4949f78896` |
| R-Eslami | Eslami, Yu, Pirani, arXiv 2026 (reserve) | R_Eslami2026_covert-bicycle.pdf | arXiv v1 | downloaded | [link](https://arxiv.org/pdf/2604.15996v1) | `f999760a5f46` |
| R-SAVIOR | Quinonez et al., SAVIOR, USENIX Security 2020 (reserve) | R_Quinonez2020_SAVIOR.pdf | USENIX open access | downloaded | [link](https://www.usenix.org/system/files/sec20-quinonez.pdf) | `08c94a08c072` |
| R-Lazeski | Lazeski et al., VehicleSec 2026 (reserve) | R_Lazeski2026_shortcut-learning.pdf | USENIX open access | downloaded | [link](https://www.usenix.org/system/files/vehiclesec26-lazeski.pdf) | `49b7cce6e558` |
| R-Longari | Longari, Cerracchio, Carminati, Zanero, evasion of CAN IDSs, arXiv 2025 (reserve; listed as ACM TCPS 2025 in our screen, not confirmed in the PDF) | R_Longari2025_CAN-evasion.pdf | arXiv v1 (26 pages) | downloaded 2026-12-18 | [link](https://arxiv.org/pdf/2506.10620v1) | `221a174acec6` |
