# Glossary: the terms you need for this project

One short paragraph per term: what it is, and what you need to know for our work. Details come later, when you do each step.

**You do not need all of this now.** Read only the terms you need at each stage:

| When | Read these |
|---|---|
| **Now, for Stage 2 (literature review and locked plan)** | CAN bus, control unit, signal, IDS, threat model, attack types, physics-based check, physics-informed, placement, late fusion, PINN, physical relation, residual, autoencoder, consistent attack, training/validation/test data, data leakage, threshold, false alarms per hour, detection rate, candidate gap |
| Steps 2 to 5 (data and relations) | decoding file, the speed signals, accelerations, yaw rate, gear ratio, wheel slip, fitting constants, correlation and R², parquet, 5 ms grid |
| Steps 6 to 9 (attacks and detectors) | signal tampering, window, rescaling, reconstruction error, loss and penalty, trainable parameters, seed |
| Steps 10 to 13 (results) | percentile, alarm event, AUROC, detection delay, precision, median/IQR, spread across seeds, paired bootstrap, baseline, distribution shift, sensitivity check |
| Writing the paper | novelty, preprint/peer review, replication, PI-LSTM |
| **Any time you meet a code like D3, R2, P11, N13 or WP5** | Section 0 below |

---

## 0. Codes and labels used in our documents

Our files use short codes to save space. This table says what each kind means.

| Code | Meaning | Example |
|---|---|---|
| D1 to D5 | The five detectors. D1 physics only; D2 autoencoder, no physics; D3 D2 + physics as inputs; D4 D2 + physics as a training penalty; D5 D1 and D2 fused | "D3 vs D2" asks whether physics inputs help |
| R1 to R5 (R6) | The physical relations (section 3). R6 is an optional extra | R3: turning rate vs rear-wheel speed difference |
| RQ1 to RQ5 | The five research questions (`project_proposal.md` §7). RQ5 added 17 Dec | RQ3: is physics alone enough? RQ5: how large an attack stays hidden? |
| L0 to L4 | Attacker levels: the least the attacker must know to build an attack (section 2) | L3: knows the physical relations |
| Gap A, B, C, D | What is new in our project: A where physics goes; B hand-written car physics in a learned detector on public real-car data (now the setting, not a claim); C an attacker who keeps the physics consistent on recorded data; D what each placement costs the attacker (added 17 Dec) | |
| G1 to G5, C1 to C7, M1 | Labels in the gap analysis for the gaps and claims we checked against the papers | "G2 falls" = that gap already exists in a paper |
| C-1 to C-9, P1 to P15 | Labels in the full-text review (14 Dec): C = a statement about a paper we checked, P = a problem in our plan | P11 = the scoring problem, decided 15 Dec |
| [1], [8], N11 … | Paper numbers in the source register (`research/literature_tracker.md`). [1] is X-CANIDS, our dataset paper | N11 = PIWAD |
| dump1 to dump7 | The seven normal recordings of the dataset. 1 to 4 train, 5 validation, 6 test, 7 idle | |
| WP0 to WP11 | Work packages in `implementation_plan.md` §5: the steps of the build | WP2 = fit the physics and pass the gate |
| T2.4, I7 … | Tasks inside a work package (T) and information items in WP0 (I) | |
| σ_s | A signal's short-term noise: how much it normally wiggles within one second. Attack sizes are 3, 10 and 30 × σ_s | |
| τ (tau) | A detector's alarm threshold | |
| λ (lambda) | How much D4's physics penalty counts during training | |

---

## 1. The car and its network

**CAN bus.** The network inside a car that lets its small computers talk to each other. Every message goes to everyone on the network, and there is no check of who sent it. That missing check is why fake messages are possible, and why our project exists.

**Control unit (ECU).** One of the small computers in the car: engine, brakes (ABS), gearbox, steering, dashboard. Each one sends its own messages. Our physics checks work best when they compare signals that come from *different* control units, because one attacker usually controls only one unit's messages.

**Message and message ID.** A CAN message is a short packet of up to 8 bytes with an ID number (for example `386` in hex for wheel speeds). The ID says what the message is about, not who sent it. In our data, column names start with this ID, e.g. `386_WHL_SPD_FL`.

**Signal.** One physical value packed inside a message, like the front-left wheel speed in km/h. One message can hold several signals (message 386 holds all four wheel speeds). We work only with signals, never with raw bytes.

**Decoding file (DBC).** A text file that says where each signal sits inside a message and how to turn the bits into a number with a unit. Ours is a free community file for Hyundai, not an official one, so we check from the data that each signal behaves like its name.

**Wheel speeds, vehicle speed, dashboard speed.** The brake unit measures four wheel speeds; the engine unit (`VS`), the gearbox (`VS_TCU`) and the dashboard (`CF_Clu_Vanz`) report vehicle speed. They should all agree. The dashboard reads about 7% high, which is normal for cars; the fitted constant absorbs it.

**Longitudinal and lateral acceleration.** Forward/backward acceleration (`LONG_ACCEL`) and sideways acceleration in turns (`LAT_ACCEL`), in m/s². On a slope the sensor also feels gravity, so it reads a little off; that is why relation R2 is not perfect.

**Yaw rate.** How fast the car is turning around its vertical axis (`YAW_RATE`). The unit is not written in the decoding file, probably degrees per second; our straight-line fit sorts out the unit automatically. Values stuck at 40.95 are the sensor's maximum, not real readings.

**Steering angle.** How far the steering wheel is turned (`SAS_Angle`, degrees). Used as a sanity check that the turning signals make sense, and in the optional relation R6 (steering vs turning rate), which is an extension, not part of the core.

**Engine speed and gear ratio.** Engine speed (`N`) is in rpm. In a fixed gear with the clutch closed, engine rpm ÷ road speed is a constant for that gear. This breaks while pulling away and during gear changes. Our gear signal is `CF_Tcu_TarGr` (target gear, 1 to 7).

**Wheel slip.** When a tyre spins or slides, its speed no longer matches the car's speed. It makes some relations fail briefly, especially hard acceleration, braking and sharp turns.

---

## 2. Security terms

**IDS (intrusion detection system).** Software that watches traffic and raises an alarm when something looks like an attack. We build and compare five small IDSs (D1 to D5); we do not block or fix anything.

**Threat model.** A clear statement of what the attacker can and cannot do. Ours: the attacker can already send messages on the bus, can silence one control unit and send false values in its place, and keeps the timing normal. Every security reviewer asks for this first.

**Attack types in the dataset.** *Fuzzing*: random messages flood the bus. *Fabrication*: extra fake messages for one ID. *Suspension*: one unit is silenced. *Masquerade*: one unit is silenced and its messages are replaced with fake ones. *Replay*: old real messages are sent again. Our research focuses on masquerade-style value changes.

**Signal tampering (our attacks).** We edit values in normal recordings to imitate an attacker: *freeze* (hold a value), *drift* (slowly add an error), *offset* (add a constant error), *replay* (copy an earlier part), *whole message* (change all four wheel speeds together), *full group* and *partial group* (see consistent attack). Sizes are 3, 10 and 30 times the signal's short-term noise.

**Consistent attack (full group, partial group).** An attacker who edits every signal in the kept relations so the relations still hold: speeds, engine speed, forward acceleration and turning rate times f, sideways acceleration times f². Theory says no check of those relations alone can see it. A *partial group* edit leaves one signal (`VS_TCU`) untouched, so one relation breaks. Both test the limit of physics honestly (RQ4). The full group needs control of several control units, so it is a strong attacker.

**Attacker level (L0 to L4).** How much the attacker must know to build an attack. L0: nothing about the car's physics (offset, drift, freeze, replay on one signal). L1: the message layout, so all four wheel speeds can be changed at once. L2: which signals are related (partial group). L3: the relations themselves and their constants (full group). L4: the detector's score and its frozen threshold. A detector that stops only L0 attacks protects less than its detection rate suggests.

**Threshold-aware attacker (L4).** An attacker who can ask the detector for its score and knows the threshold. For each attack shape it searches for the largest size that raises no alarm, by halving the search range each try (bisection). It needs no knowledge of how the network works inside. Idea from Urbina et al. (N8) and SAVIOR.

**Physics-based check.** Comparing signals that physics says must agree (for example four wheel speeds vs vehicle speed). If an attacker changes one, the agreement breaks and we notice. It fails if the attacker changes all related signals consistently.

**Attack label.** The column in the data that marks attacked rows (1) and normal rows (0). In this dataset's attack files the label marks only the 5 ms slots where an attack message arrived, so we use the full attack period (480 to 1440 s) instead.

---

## 3. Physics-informed learning

**Physics-informed.** Giving a model known physical rules instead of making it learn everything from data. In our project this means using relations R1 to R5 inside the detectors.

**Placement.** Where the physics enters a learned detector. Three options, one per detector: as extra *inputs* (D3), as a *training penalty* in the loss (D4), or as a separate *score* fused with the detector's own score (D5). Comparing these is the main question of the project, because earlier studies each picked one, or mixed several so their effects could not be separated.

**Late fusion (D5).** Running the physics-only detector D1 and the autoencoder D2 separately and combining their scores at the end: each score is divided by its own threshold and the larger one is taken. It needs no training and no attack labels.

**PINN (physics-informed neural network), strict meaning.** A neural network trained to solve a physics equation, with the equation inside its training loss. We do not do this. Our detector D4 only borrows the idea of adding a physics penalty to training, so we say "physics-informed in the loose sense".

**Physical relation (R1 to R5).** The five rules we use: wheels agree with speed (R1), speed change matches forward acceleration (R2), turning rate matches the left/right wheel difference (R3), sideways acceleration equals speed × turning rate (R4), rpm ÷ speed is fixed within a gear (R5). Each must be tested on normal data before use.

**Residual.** How much a relation is broken at a moment: left side minus right side. Near zero in normal driving; large when something is wrong. Residuals are the core of detector D1.

**Fitting constants (least squares).** Our relations have unknown constants (like the dashboard's 7% over-read). We find them by fitting the straight line that best matches normal training data. Fit only on training recordings, never on test data.

**Correlation (r) and R².** Two numbers for how well a relation holds. r goes from −1 to 1 (1 = perfectly in step). R² is the share of variation the fitted line explains, from 0 to 1; for a simple straight-line fit R² = r². Our keep rule is R² ≥ 0.8 on validation data after masks, which is our own choice (changed from 0.9 on 30 Nov, before any fitting; see `decisions.md`).

---

## 4. Machine learning terms

**Training, validation and test data.** Training data teaches the model. Validation data is used to choose settings and the alarm threshold. Test data is used once, at the end, to measure results. Here they are whole recordings: training is dump1 to dump4, validation is dump5, test is dump6, the same split the X-CANIDS authors use. dump7 (idling) is an extra false-alarm check.

**Splitting by whole recording.** Never put parts of the same drive in both training and test. Neighbouring moments of one drive are almost identical, so mixing them makes results look better than they really are.

**Data leakage.** Any way test data influences training or settings. It makes results look too good and is the most common hidden mistake. Our ground rules exist to prevent it.

**Window.** A short slice of time (for example 1 second) given to the model at once, so it sees how signals change, not just one moment.

**Rescaling (normalisation).** Putting all signals on a similar scale (rpm is in thousands, acceleration is around 1) so no signal dominates. The rescaling numbers come from training data only.

**Autoencoder.** A neural network that squeezes its input through a narrow middle layer and tries to rebuild it. Trained only on normal driving, it rebuilds normal data well and attacked data badly. Detectors D2, D3 and D4 are small 1D convolutional autoencoders (convolution layers slide along time).

**Reconstruction error.** How different the rebuilt output is from the input. Small for normal data, large for unusual data. It is the alarm score for D2 to D4.

**Worst-signal score (per-channel maximum).** How D2 to D4 turn errors into one number. Each signal's rebuild error is divided by its usual error on normal training data, and the alarm score is the largest of these ratios. Averaging over all ~17 signals instead would hide an attack on one signal (its error would count only 1/17), while the physics detector D1 already uses its single worst relation. X-CANIDS and CANShield score the same way.

**Context signals.** Three extra inputs to D2 to D4 that no attack ever edits: steering angle (`SAS_Angle`), throttle position (`TPS`) and brake pedal (`BRAKE_ACT`). They come from messages the consistent attacker does not control, so the autoencoder has something honest to compare against. Without them its miss of the consistent attack would be built into the design.

**LSTM, BiLSTM, CNN (recurrent and convolutional networks).** Network types used in other papers: LSTM/BiLSTM are built for sequences over time, CNN for local patterns. A GRU is a smaller, faster relative of the LSTM. We use a small 1D convolutional (CNN) autoencoder because a recurrent one is slower on a laptop CPU. The X-CANIDS authors found a BiLSTM best and their own 1D convolutional and fully connected versions weakest. We decided (15 Dec) not to test ours against a GRU first, and the paper states this as a limitation.

**Loss and penalty (λ).** The loss is the number training tries to make small (here, reconstruction error). D4 adds a physics penalty: extra loss when the rebuilt signals break the kept relations. λ (lambda) sets how much the penalty counts; we try 0.1, 0.3, 1 and 3 and take the largest whose validation reconstruction error stays within 10% of D2's. D4 is still scored by reconstruction error only, so any gain comes from the training penalty alone.

**Trainable parameters.** The adjustable numbers (weights) inside a network. D2, D3 and D4 should have about the same count, so a difference in results comes from physics, not from a bigger network.

**Seed.** The starting number for randomness (initial weights, random attack positions). Same seed means same result. We train with several seeds and report the average and spread, never just the best one.

---

## 5. Measuring results

**Threshold.** The score above which the detector raises an alarm. We set it once on normal validation data (the 99.9th percentile of scores) and never change it after seeing test results.

**Percentile.** The value below which a given share of the data falls. The 99.9th percentile of normal scores means only 0.1% of normal moments score higher.

**Alarm event.** Consecutive moments above the threshold, merged into one alarm if gaps are under 1 second. We count events, not single rows, so one long alarm counts once.

**False alarm and false alarms per hour.** An alarm during normal driving. Per hour is easier to judge than a percentage: "two false alarms per hour" means more to a driver than "0.04%".

**Detection rate (recall) and precision.** Detection rate: of all attacks, how many were caught. Precision: of all alarms, how many were real attacks. A good detector has both high.

**AUROC.** A threshold-free score from 0.5 (guessing) to 1 (perfect): the chance that a random attacked moment scores higher than a random normal moment. Useful to compare detectors without arguing about thresholds.

**Largest hidden attack size.** At L4, the biggest offset or drift that stays under a detector's threshold, in the signal's own units (km/h, m/s²) and in noise units. Smaller is better for the defender: it says how much harm an attacker who knows the detector can still do without an alarm. RQ5 compares it across placements.

**Expected time between false alarms.** The average time between false alarms on normal driving, for example "one every 2 hours". The same information as false alarms per hour, turned around (N8).

**Detection delay.** Time from the start of an attack to the first alarm. Shorter is better.

**Median, IQR and median absolute deviation.** Ways to describe typical values and spread that are not thrown off by rare spikes. Median: the middle value. IQR: the range covering the middle 50% of values. Median absolute deviation: the typical distance from the median.

**Spread across seeds.** How much results change between training runs. Treat a difference between detectors as real only if it is bigger than this spread and passes the paired bootstrap test.

**Holm's correction.** When you make several comparisons, one can look significant by luck. Holm's method makes the bar stricter for each extra comparison. We use it for the three RQ1 comparisons (D3, D4, D5 each vs D2).

**Paired bootstrap.** All detectors see exactly the same attack instances, so we can compare them instance by instance. Resampling the instances many times gives a 95% interval for the difference in detection rate. If the interval excludes zero, the difference is unlikely to be luck.

**Baseline.** The simple method we compare against. Our main baseline is D2, the data-only detector.

**Distribution shift.** When the test data differs from the training data (another road, other traffic). It raises false alarms. We report it honestly rather than moving the threshold.

**Sensitivity check.** Re-running with one setting changed (window length, threshold) to see whether conclusions hold. Done last and reported as a check, not a main result.

---

## 6. Research terms

**Gap and candidate gap.** A gap is something not yet studied. Ours is a *candidate* gap: we have not found it done, but have not searched everything. The full-text gap analysis (30 Nov, `research/gap_analysis/gap_analysis.md`) narrowed it to the placement comparison; it stays "candidate" until a library search covers IEEE Xplore and Scopus.

**Novelty.** What our work adds that is new. Not physics-informed detection itself, not a physics-only baseline and not a normal-data threshold: all three exist. Ours is comparing *where* physics goes (inputs, training penalty, fused score) in one detector, on public real-car CAN data, at one false-alarm budget, including an attacker who keeps the physics consistent.

**Preprint, arXiv, peer review.** A preprint is a paper posted publicly (often on arXiv) before experts check it. Peer review is that check by experts before a journal or conference publishes it. Preprint numbers are weaker evidence; say so when citing them.

**Replication.** Repeating someone else's study, often on new data. Parts of our project are replications: the physics-only vs learned comparison has been done in cars [8] and water systems [N11]. If someone has also compared placements on CAN data, the whole project becomes a replication, which is still valid coursework.

**PI-LSTM (physics-informed LSTM).** The detector in [13]: an LSTM (a network for sequences) trained to predict the next platoon states, with an extra training penalty when its predictions break vehicle physics, and physics residuals added to its alarm score. Our D4 uses the same kind of penalty on an autoencoder but keeps physics out of the score, so the two effects can be separated.

**Gate (work package WP2).** A planned stop-and-decide point: if the physical relations do not hold on this car, we change plan before building anything else.

---

## 7. Data files and tools

**Parquet file.** A compact table file format. Read with `pandas.read_parquet`, and load only the columns you need to save memory.

**5 ms grid.** Our data has one row every 5 milliseconds; each column holds the latest value its message sent. So all signals are already lined up in time.

**Python libraries.** `pandas` (tables), `numpy` (number arrays), `pyarrow` (reads parquet), `scipy` (maths and fitting), `scikit-learn` (AUROC and simple ML tools), `matplotlib` (plots), `torch` / PyTorch (neural networks). On the project laptop `torch` and `pyarrow` still need installing (implementation guide step 1).
