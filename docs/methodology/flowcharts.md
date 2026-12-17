# Flowcharts

Editable Mermaid text versions of the method, matching the PDFs in [methodology.md](methodology.md) as of 2026-12-15. GitHub renders them.

## The study

Same numbers as the [one-page methodology](figures/can-pinn-methodology.pdf).

```mermaid
flowchart TD
  D1[1. X-CANIDS: 7 recordings, 5 ms grid] --> D2[2. Split: train 1 to 4, val 5, test 6, idle 7]
  D2 --> D3[3. Fit R1 to R5 on train rows at 5 km/h or more]
  D3 --> G{R2 at least 0.8 on dump5?}
  G -->|NO for all| STOP[Stop and re-plan]
  G -->|YES: kept relations| DET[6. Five detectors, same inputs]
  D2 -->|recording 6| ATK[4. Attack injector: 55 sets]
  ATK --> COP[5. Attacked copies: 3, 10, 30 x noise, on DBC grid]
  DET --> TR[7. Train D2 to D4 on 1 to 4]
  TR --> S{All 5 seeds done?}
  S -.->|NO: next seed| TR
  S -->|YES| TH[8. Freeze thresholds: 99.9th pct of dump5]
  TH -->|frozen thresholds| SC[9. Score dump6 once, dump7 idle]
  COP -->|attacked copies| SC
  SC --> M[10. Detection, delay, AUROC, false alarms per hour]
  M --> GN{Gain is real?}
  GN -->|YES| PL[11. Compare placements: D3, D4, D5 vs D2]
  GN -->|NO| NG[No gain found: reported]
  PL --> LIM[13. D1 vs D5; group attacks]
  NG --> LIM
  LIM --> P[14. Paper and design guidance]
```

## One window

Text version of the [detector architecture](figures/can-pinn-architecture.pdf).

```mermaid
flowchart TD
  W[1. Window: 1 s, 50 x about 17 signals, train scaling] --> R[2. Residuals of kept relations, MAD scaled]
  R --> S1[3. D1: largest scaled residual, 1 s mean]
  W --> AE[4. One Conv1D autoencoder]
  R -->|D3: extra inputs| AE
  R -->|D4: penalty in training loss only| AE
  AE --> RS[5. Reconstruction score: worst signal over its limit]
  RS -->|D2| D5[6. D5 = max of D1 over tau1, D2 over tau2]
  S1 --> D5
  RS --> T[7. Frozen threshold per detector and seed]
  D5 --> T
  T --> A{Score above threshold?}
  A -->|YES| E[8. Alarm event: merge gaps under 1 s, hit within 2 s]
  A -->|NO| N[Next window, 0.1 s later]
```

The test recording never enters training, scaling, λ selection or thresholds: `load_recording` refuses dump6 until `work/thresholds.json` is committed and tagged `thresholds-frozen`, and a test checks it.

## Attack sets

```mermaid
flowchart LR
  U[Noise unit: MAD around 1 s mean, at least one DBC step] --> SL[Slots: 10 s, at 5 km/h or more, 30 s apart, seed 20261130]
  SL --> SG[Single signal: offset, drift, freeze x 6 targets x 3 sizes]
  SL --> WM[Whole message: four wheels]
  SL --> FG[Full group: speeds, rpm, accel, yaw x f; lateral x f squared]
  FG --> PG[Partial group: VS_TCU untouched]
  SG --> RC[Round to DBC step, clip]
  WM --> RC
  FG --> RC
  PG --> RC
  RC --> SP[index.csv: 55 sets on the same slots]
```

## Decision rules after the test

```mermaid
flowchart TD
  I[Per attack instance: detection averaged over 5 seeds] --> C[Paired difference vs D2]
  C --> B[Bootstrap over attack slots, 10 000 resamples]
  B --> H[Holm-adjusted p-values over three contrasts]
  H --> R{CI excludes 0 and gain above seed SD?}
  R -->|YES| G[Real gain for that placement]
  R -->|NO| N[No gain: reported as a result]
```
