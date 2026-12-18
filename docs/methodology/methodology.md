# Methodology

**Status (2026-12-17):** the diagrams show the method as `implementation_plan.md` plans it, revised after the [full-text review](../../research/full_text_review_2026-12-14.md). The data are downloaded and checked; no relation is fitted, no detector built, and dump6 has never been scored. The five choices the review left open (§6) were **decided on 2026-12-15** ([decisions.md](../../decisions.md)), and the text files and figures here show them. Where anything differs, `implementation_plan.md` is right.

Every page is A4 landscape. The diagrams are built with the `methodology-flowchart` skill and the sheets with `method-sheets`; each file has its JSON spec next to it, so an edit is a rebuild, not a redraw. Editable Mermaid versions of the flows are in [flowcharts.md](flowcharts.md).

| Page | What it shows | Files |
|---|---|---|
| Methodology, one page | The whole study in four gated phases, from the question to the paper (14 boxes) | [PDF](figures/can-pinn-methodology.pdf), [SVG](figures/can-pinn-methodology.svg), [HTML](figures/can-pinn-methodology.html), [PNG](figures/can-pinn-methodology-preview.png) |
| Overview | The same study in 18 steps, with every planned number | [PDF](figures/can-pinn-overview.pdf), [SVG](figures/can-pinn-overview.svg), [PNG](figures/can-pinn-overview-preview.png) |
| Detector architecture | One 1 s window through D1 to D5, the checks outside the score, and where the physics enters | [PDF](figures/can-pinn-architecture.pdf), [SVG](figures/can-pinn-architecture.svg), [PNG](figures/can-pinn-architecture-preview.png) |
| Detailed, four pages | One page per phase: [1 data and physics gate](figures/detailed/can-pinn-detail-1-data.pdf), [2 attack sets](figures/detailed/can-pinn-detail-2-attacks.pdf), [3 detectors and training](figures/detailed/can-pinn-detail-3-detectors.pdf), [4 thresholds, test and analysis](figures/detailed/can-pinn-detail-4-test.pdf) | `figures/detailed/` (PDF, SVG, HTML, PNG, JSON each) |
| Equations and values, two pages | Every relation, setting and planned number; direct answers and a glossary | [PDF](figures/can-pinn-equations.pdf) |
| Words and symbols, one page | How to say each symbol and what each word means | [PDF](figures/can-pinn-terms.pdf) |
| Questions and answers, four pages | Part 1: examiner questions on the overview's boxes. Part 2: questions raised by the full-text review, with the corrected source statements and the decisions of 2026-12-15 | [PDF](figures/can-pinn-answers.pdf) |

The Stage 2 proposal keeps its own copy of the one-page figure ([proposal/figures/methodology_flowchart.pdf](../../proposal/figures/methodology_flowchart.pdf)) as submitted; this folder holds the current version.

## Rebuild

From the repository root, on Windows with `PYTHONUTF8=1` and absolute paths (the builders misread `×` otherwise):

```bash
export PYTHONUTF8=1
D="$(pwd)/docs/methodology/figures"
uv run --no-project --with fonttools --with pymupdf python <methodology-flowchart>/scripts/build_diagram.py "$D/can-pinn-architecture.json" --out "$D"
uv run --no-project --with fonttools --with pymupdf python <method-sheets>/scripts/build_sheets.py "$D/can-pinn-answers.json" --out "$D"
```

The diagram builder stops if text does not fit, shapes overlap, an arrow crosses a box or a banned word appears; the sheet builder stops if a page spills. Fix the spec, never the builder.

## Methodology, box by box

| Phase | Box | Step | Detail |
|---|---|---|---|
| 1 Data and physics | 1, 2 | X-CANIDS, 2017 Hyundai Sonata, 7 recordings on a 5 ms grid; split by whole recording: train dump1 to 4, validation dump5, test dump6, idle dump7 | [project_proposal §9](../../project_proposal.md), `results/inventory.csv` |
| | 3, diamond | Fit R1 to R5 on train rows ≥ 5 km/h; keep a relation if R² ≥ 0.8 on dump5 with no unexplained drift; none kept: stop | implementation_plan WP2 |
| 2 Attack sets | 4, 5 | Offset, drift, freeze, replay, whole message, full and partial group; sizes 3, 10, 30 × short-term noise, never below one DBC step, rounded to the DBC grid | WP3 |
| 3 Detectors | 6 | D1 physics only, D2 Conv1D autoencoder, D3 with physics inputs, D4 with a physics penalty, D5 fused score | [architecture](figures/can-pinn-architecture.pdf), WP4, WP5 |
| | 7, diamond, 8 | Train D2 to D4 on dump1 to 4 for 5 seeds, λ chosen on dump5; freeze one threshold per detector and seed (99.9th pct of dump5) | WP5, WP6 |
| 4 Test | 9, 10 | Score dump6 once (attack sets by splicing), dump7 for idle false alarms; detection, delay, AUROC, false alarms per hour, chance-hit rate | WP7 |
| | diamond, 11 to 14 | A gain counts only if the slot-bootstrap CI excludes 0 and exceeds the seed SD; placements compared (RQ1, RQ2); D1 vs D5 (RQ3); group attacks (RQ4); "no gain" is reported | implementation_plan §6 |

## Architecture, box by box

| Box | Step |
|---|---|
| 1 | Every 0.1 s, a 1 s trailing window: 50 rows of 20 ms, about 17 signals (3 of them context signals no attack edits), scaled with training mean and standard deviation |
| 2 | Residuals of the kept relations on the raw values, scaled by the median and MAD of training rows |
| 3 | D1: the largest scaled residual, averaged over 1 s, masked below 5 km/h |
| 4 | One Conv1D autoencoder in three versions: D2 with signals only, D3 with the residuals as extra inputs (weights within 5% of D2), D4 with λ × the physics penalty on its rebuilt signals during training only |
| 5 | Reconstruction score for D2 to D4: the worst signal's error over its own limit, as in X-CANIDS (review P11) |
| 6 | D5 = max(D1 ÷ τ₁, D2 ÷ τ₂): no training, no attack labels |
| 7, diamond, 8 | One frozen threshold per detector and seed; windows above it merge into alarm events across gaps under 1 s; an event within 2 s of an attack is a hit |
| Checks | Leakage guard, equal model size, penalty test, splice test (implementation_plan §7) |

## Detailed pages

| Page | Boxes | What it adds to the overview |
|---|---|---|
| [1 Data and physics gate](figures/detailed/can-pinn-detail-1-data.pdf) | 1 to 10 | WP0 facts (message periods from [1] Table II), set-up, code guards, masks, the five relations, the gate and its two failure exits, the group consistency check T2.6 with its oracle fallback |
| [2 Attack sets](figures/detailed/can-pinn-detail-2-attacks.pdf) | 1 to 13 | The noise unit with its DBC floor, slot drawing, the six targets, single-signal, whole-message and group edits, rounding and clipping, the injector tests, the 55 sets and the stated limits |
| [3 Detectors and training](figures/detailed/can-pinn-detail-3-detectors.pdf) | 1 to 12 | Windows, scaling and D1; the dump5-only choices (D3 size match, D4 λ grid; the backbone is fixed); training with the seed loop; what is reported on dump5 |
| [4 Thresholds, test and analysis](figures/detailed/can-pinn-detail-4-test.pdf) | 1 to 10 | Freezing and tagging (the leakage guard refuses the test otherwise), splice scoring, alarm events, the primary pool, paired contrasts, the cluster bootstrap with Holm, the decision rule and the extensions |
