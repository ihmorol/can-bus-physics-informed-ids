# Graph Report - notes  (2026-12-17)

## Corpus Check
- Corpus is ~29,556 words - fits in a single context window. You may not need a graph.

## Summary
- 91 nodes · 171 edges · 6 communities
- Extraction: 91% EXTRACTED · 9% INFERRED · 0% AMBIGUOUS · INFERRED: 16 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Stealthy and consistent attackers
- Real-car attacks and access
- Physics inside learned detectors
- Physics-only vehicle detectors
- Learned CAN detectors, real data
- Our study, levels and metrics

## God Nodes (most connected - your core abstractions)
1. `Project: where should physics go (X-CANIDS)` - 18 edges
2. `Gap C: consistent attacker on recorded CAN` - 14 edges
3. `Gap B: equations in learned detector on real CAN` - 11 edges
4. `placement: none` - 9 edges
5. `[8] CADD` - 8 edges
6. `Gap A: where physics goes` - 8 edges
7. `N14 Pasqualetti 2013, attack detection limits (Part I)` - 8 edges
8. `placement: physics-only detector` - 7 edges
9. `N6 ROAD` - 7 edges
10. `N7 Erba et al., constrained concealment attacks` - 7 edges

## Surprising Connections (you probably didn't know these)
- `R-Eslami stealthy attacks on the bicycle model` --uses_data--> `data: CarSim`  [EXTRACTED]
  R_Eslami2026_covert-bicycle.md → 08_Chen2024_CADD.md
- `[11] Koscher 2010, experimental security analysis of a car` --precedent_for--> `L0 no physics knowledge`  [INFERRED]
  11_Koscher2010_experimental-security.md → E:/University/12th_trimester/cs/car-security-can-pinn/research/gap_reassessment_2026-12-17.md
- `N7 Erba et al., constrained concealment attacks` --uses_data--> `data: industrial control (SWaT/WADI)`  [EXTRACTED]
  N07_Erba2020_constrained-concealment.md → N04_Chahine2026_USAD-physics.md
- `N14 Pasqualetti 2013, attack detection limits (Part I)` --uses_data--> `data: power grid (DER)`  [EXTRACTED]
  N14_Pasqualetti2013_attack-detection.md → N05_Zideh2025_PI-CAE.md
- `N7 Erba et al., constrained concealment attacks` --precedent_for--> `L2 related signals known`  [INFERRED]
  N07_Erba2020_constrained-concealment.md → E:/University/12th_trimester/cs/car-security-can-pinn/research/gap_reassessment_2026-12-17.md

## Communities (6 total, 0 thin omitted)

### Community 0 - "Stealthy and consistent attackers"
Cohesion: 0.22
Nodes (19): attack: consistent group edit, attack: constrained concealment, attack: covert / zero-dynamics, attack: replay, attack: threshold-aware stealthy attack, data: drone and rover, data: industrial control testbed, Gap C: consistent attacker on recorded CAN (+11 more)

### Community 1 - "Real-car attacks and access"
Cohesion: 0.14
Nodes (17): [11] Koscher 2010, experimental security analysis of a car, [3] Rahman et al., digital-twin IDS, attack: fabrication, attack: inconsistent group edit, attack: remote compromise, attack: silence and spoof sender, attack: whole-message edit, data: HCRL Car-Hacking (+9 more)

### Community 2 - "Physics inside learned detectors"
Cohesion: 0.18
Nodes (17): [13] (not read), [15] (not read), [16] (not read), attack: false data injection, D3 physics as inputs, D4 physics in loss only, data: industrial control (SWaT/WADI), data: power grid (DER) (+9 more)

### Community 3 - "Physics-only vehicle detectors"
Cohesion: 0.14
Nodes (17): [7] SAID, [8] CADD, attack: below-threshold injection, attack: injection, attack: partly consistent group edit, attack: scaling, attack: single-signal drift/offset, D1 physics-only (R1 to R5) (+9 more)

### Community 4 - "Learned CAN detectors, real data"
Cohesion: 0.24
Nodes (14): [14] Wasicek 2017, CAID context-aware IDS, [1] X-CANIDS, [4] CANShield, attack: ECU tuning, attack: masquerade, D2 Conv1D autoencoder, data: real car OBD logs, data: SynCAN (+6 more)

### Community 5 - "Our study, levels and metrics"
Cohesion: 0.29
Nodes (7): attack: partial group edit, D5 label-free fused score, L2 related signals known, metric: detection at frozen 99.9th pct budget, metric: false alarms per hour, placement: fusion, Project: where should physics go (X-CANIDS)

## Knowledge Gaps
- **24 isolated node(s):** `data: SynCAN`, `attack: below-threshold injection`, `data: real OBD-II traces`, `attack: partly consistent group edit`, `attack: silence and spoof sender` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Project: where should physics go (X-CANIDS)` connect `Our study, levels and metrics` to `Stealthy and consistent attackers`, `Real-car attacks and access`, `Physics inside learned detectors`, `Physics-only vehicle detectors`, `Learned CAN detectors, real data`?**
  _High betweenness centrality (0.375) - this node is a cross-community bridge._
- **Why does `Gap C: consistent attacker on recorded CAN` connect `Stealthy and consistent attackers` to `Real-car attacks and access`, `Physics-only vehicle detectors`, `Our study, levels and metrics`?**
  _High betweenness centrality (0.322) - this node is a cross-community bridge._
- **Why does `Gap B: equations in learned detector on real CAN` connect `Learned CAN detectors, real data` to `Real-car attacks and access`, `Physics inside learned detectors`, `Physics-only vehicle detectors`, `Our study, levels and metrics`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._
- **What connects `data: SynCAN`, `attack: below-threshold injection`, `data: real OBD-II traces` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Real-car attacks and access` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._
- **Should `Physics-only vehicle detectors` be split into smaller, more focused modules?**
  _Cohesion score 0.13970588235294118 - nodes in this community are weakly interconnected._