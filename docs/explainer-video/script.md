# Narration script: Where Should Physics Go?

Generated from `script.js` (the single source; edit there, then run `node render.mjs script`). Estimated length at 141 words a minute: **18:51**.

Make **one audio file per scene**, named exactly as in each heading (`S01.mp3`, `S02.mp3`, …), and put them in `docs/explainer-video/audio/`. Then run `node render.mjs video`: the film re-times every scene to your audio and adds the sound.

The text below is already spelled for speech (for example "X-CAN-IDS", "D-3"). Paste each block as it is.

## S01 (≈ 0:31)

```text
This video walks through our Computer Security research project, C-S-E forty-five thirty-one, from start to finish, in plain words.

The project is called: Where should physics go? Physics-informed intrusion detection on real-car CAN data.

By the end you should know what problem we are solving, which papers we read, what we took from each one, what we will build and test, and where the project stands today.
```

## S02 · A car is a computer network (≈ 1:05)

```text
A modern car is a network of small computers called E-C-Us, electronic control units. One runs the engine, one the gearbox, one the brakes and stability control, and one the instrument cluster that shows your speed.

They all talk over one shared pair of wires called the CAN bus. Every message is broadcast to every unit. A message carries an ID and a few bytes of data, but nothing that proves who sent it.

In 2010, Koscher and colleagues showed that anyone who can put messages on this bus can fake readings, and even control the brakes and the engine. In 2011, Checkoway and colleagues showed that attackers can reach the bus remotely, for example through Bluetooth, the cellular unit or the CD player.

So we assume an attacker who can send messages on the bus. Our job is to notice when the data is lying.
```

## S03 · The attack we care about (≈ 0:59)

```text
Some attacks are easy to see. They flood the bus, or send messages at the wrong rhythm. A detector that watches timing and IDs catches those.

The harder kind keeps the timing perfect and changes only the value inside. The message arrives exactly on time, but the wheel speed it reports is false. This is called a masquerade, or value-tampering attack.

A detector that only watches timing is blind to this. You have to look at the values themselves. X-CAN-IDS, CAN-Shield and CADD all make this point, and it is why our project works on decoded signal values.

We test three basic shapes of lie. An offset adds a fixed amount. A drift adds an amount that grows slowly. A freeze holds the signal at one value while the car keeps moving.
```

## S04 · Two ways to catch a lie (≈ 1:08)

```text
There are two families of value-based detectors. The first one learns what normal driving looks like.

The usual tool is an autoencoder. It squeezes a short window of signals into a small code, then tries to rebuild the window. Trained only on normal driving, it rebuilds normal data well. When the rebuild error is large, something is unusual.

X-CAN-IDS, the dataset paper we use, does exactly this on a real car. CAN-Shield and CAN-ival do it too, and Rahman and colleagues learn relations between signals with a digital twin.

The second family uses physics. Some signals must agree because of how a car moves. If all four wheels say sixty kilometres per hour, the speedometer cannot say ninety.

SAID, CADD, CAID, E-VAD, and Ben Othmane's check of speed against engine R-P-M work this way. Physics checks are precise and easy to explain, but each one only covers the signals its equations name.
```

## S05 · Physics + learning already exists (≈ 0:54)

```text
Combining physics with learning is not new. Philip and colleagues added physics to an L-S-T-M for a vehicle platoon, in simulation. Vyas and colleagues built a physics-informed network for platoons. Guo and colleagues added physics features for electric vehicles.

Outside cars, P-I-W-A-D did it for water systems, Zideh and Solanki for power grids, Chahine and Noura for industrial control, and van Wyk and colleagues for car sensors, comparing a Kalman filter, a neural network and a hybrid.

But look at where the physics goes. Some papers feed physics in as extra inputs. Some add it as a penalty during training. Some add a separate physics score at the end. Several mix these together, so nobody can tell which part helped.
```

## S06 · What the review found (≈ 1:44)

```text
Our first proposal, presented on the 22nd of November, claimed four gaps. Then we screened 136 abstracts, read 22 papers in full, and checked every claim against the actual text.

Two of the four gaps fell. A physics-only detector compared with learned ones already exists: CADD does it for cars, and P-I-W-A-D for water. Setting the alarm threshold on attack-free data, at a fixed false-alarm budget, is also already done, by X-CAN-IDS, CAN-ival and others.

One motivation claim fell too. We had said that learned detectors have high false-alarm rates. That came from a single paper with no fixed budget. The honest version is: false alarms depend on how the threshold is set, so detectors must be compared at the same budget.

Three gaps survived, in a narrower form.

Gap A is the main one. No paper we read compares physics as inputs, as a training penalty, and as a separate fused score inside one detector. P-I-W-A-D comes closest, but it has no loss-only version, and its fusion needs attack labels.

Gap B: nobody puts hand-written vehicle equations into a learned detector on public real-car CAN data. Gap C: nobody tests an attacker who keeps the physics consistent by editing a whole group of related signals in recorded CAN data.

These gaps are limited to what we read. Before the final paper, we still need a library search in IEEE Xplore and Scopus.
```

## S07 · The research question (≈ 0:58)

```text
So the question became this. On a public real-car dataset, at one false-alarm budget fixed on normal driving, does adding physics to an autoencoder catch more tampering attacks, and does it matter where the physics goes?

Research question one: does physics help at all? We compare each physics version with the same autoencoder without physics.

Question two: where should the physics go? As inputs, as a training penalty, or as a fused score?

Question three: is physics alone enough? We compare the physics-only detector with the best learned one.

Question four: what can no physics-using detector see? For that we use attackers who keep the physics consistent.

And a result of no gain is a valid answer. We are measuring, not trying to prove that physics wins.
```

## S08 · X-canids: one real car (≈ 1:31)

```text
Now the data. We use X-CAN-IDS, by Jeong and colleagues, published in IEEE Transactions on Vehicular Technology in 2024. It was recorded from one real car, and decoded into 107 named signals.

Its signal version has seven normal recordings, called dump 1 to dump 7, plus 126 attack files. The download is 1.19 gigabytes, and it is already on our machine and checked.

We keep the same split as X-CAN-IDS and CAN-ival, so results stay comparable. Dumps 1 to 4, about 117 minutes of driving, are for training. Dump 5 is for validation and for setting thresholds. Dump 6 is the test recording. Dump 7, with the car idle, is for counting false alarms.

Why not just use the dataset's own attacks? Because they are too easy. X-CAN-IDS detects them with an F-one score of at least 0.99 on most signals. In our own check, a faked wheel speed jumps to 511.97 kilometres per hour. No detector needs physics to catch that.

So we inject our own, smaller and more realistic attacks into dump 6.

The signal names and step sizes come from an open file called a D-B-C, from the comma A-I open D-B-C project. It says where each value sits inside each message.
```

## S09 · Five physical relations (≈ 1:25)

```text
Now the physics. We wrote five simple relations between signals that should hold on any normal drive. The constants in each one are fitted on the training recordings.

R-1 is speed. The average of the four wheel speeds should match the speed shown on the instrument cluster, and the gearbox's speed, up to a scale factor.

R-2 is acceleration. How fast the wheel speed changes should match the longitudinal acceleration measured by the stability unit.

R-3 is turning. The yaw rate, how fast the car rotates, should match the difference between the right and left rear wheel speeds, because in a turn the outer wheel travels further. None of the detectors we read used this one.

R-4: sideways acceleration should equal speed times yaw rate.

R-5: engine speed in R-P-M should equal road speed times a fixed ratio for each gear, for gears three to seven.

Then comes a gate. On the validation recording, a relation is kept only if it explains at least eighty percent of the variation, an R squared of 0.8, with no unexplained drift. If none pass, we stop and talk to the instructor.
```

## S10 · Five detectors (≈ 1:45)

```text
We build five detectors and compare them fairly.

D-1 uses physics only. For each relation it measures the gap between the two sides, called the residual. It scales each residual by its normal spread, takes the largest one, and averages it over one second. This follows CADD, Ben Othmane, and SAID.

D-2 uses no physics at all. It is a small one-dimensional convolutional autoencoder that reads one-second windows: fifty time steps of about fourteen signals. Its design follows CAN-Shield and X-CAN-IDS, kept small enough for our laptop's processor.

D-3 is D-2 with the physics residuals added as extra input channels, the way P-I-W-A-D and Chahine and Noura add physics features.

D-4 keeps D-2's inputs, but adds a physics penalty during training, so the rebuilt signals must obey the relations, as in Zideh and Solanki and in Philip and colleagues. Then we score it by rebuild error only, so any gain comes from the training penalty alone.

D-5 fuses two scores without labels. It divides D-1's score by D-1's threshold, and D-2's score by D-2's threshold, and raises an alarm on the larger one. P-I-W-A-D's fusion needed attack labels to set its weights. Ours does not.

One correction from our full-text review. In X-CAN-IDS, the convolutional autoencoder had the highest error of six designs, and a Bi-L-S-T-M had the lowest. So before training, we will check our small convolutional model against a small G-R-U on validation data.
```

## S11 · The attacks we inject (≈ 2:06)

```text
Next, the attacks we inject into dump 6. Each attack lasts ten seconds, placed at moments when the car is moving. Every attack set uses the same time slots, so every comparison is paired.

Single-signal attacks hit one target: one wheel speed, the cluster speed, longitudinal acceleration, yaw rate, engine R-P-M, and engine temperature, which has no physics relation and serves as a control. The offset shape comes from CADD and Philip; drift and freeze from Rahman, CAN-Shield and Philip.

Attack sizes are three, ten and thirty times each signal's normal short-term noise. In our pilot, even a two kilometre per hour offset was caught every time, so sizes based on a signal's full range would be far too easy.

Every edited value is rounded to the signal's real step size from the D-B-C file. Lazeski and colleagues showed that values no real unit could send give learned detectors an unfair shortcut.

The whole-message attack changes all four wheel speeds together, like the correlated attack in the ROAD dataset. It does not keep the physics consistent.

The full-group attack is the hardest. The attacker scales every signal in the kept relations by the same factor, two, five or ten percent, and sideways acceleration by that factor squared, so every equation still holds. Pasqualetti, Dörfler and Bullo showed, for linear systems, that an attack which keeps the outputs consistent cannot be detected from them. Erba and colleagues showed such attacks working against autoencoders in industrial control systems.

The partial-group attack is the same, but leaves the gearbox speed untouched, as in Erba and colleagues and the appendix of CADD. One honest signal should be enough to give it away.

In total that makes 55 attack sets.
```

## S12 · A fair test (≈ 1:08)

```text
To compare fairly, every detector gets the same false-alarm budget. Its threshold is the 99.9th percentile of its scores on normal validation data, dump 5. For reference, X-CAN-IDS used the 99.3rd percentile, and Erba and colleagues the 99.5th.

Thresholds are frozen and saved with a git tag before any test score exists. Nothing is ever tuned on the test recording.

We then report three things: whether each attack was detected, how long it took to the first alarm, and false alarms, counted as events per hour, with alarms less than a second apart merged into one, as Xiang and colleagues and Urbina and colleagues recommend.

The learned detectors are trained with five random seeds. A gain only counts as real if its 95 percent bootstrap interval, paired over attack slots, excludes zero, and the gain is larger than the spread between seeds. Because there are several comparisons, we also apply Holm's correction.
```

## S13 · What the papers suggest (≈ 0:58)

```text
Here is what the papers suggest we might see. These are not predictions we defend. The paper will simply say whether they held.

D-1 should be strong on single-signal edits of related signals, as in CADD and P-I-W-A-D.

D-3 may beat D-2. In P-I-W-A-D, on water-system data, adding physics inputs raised the F-one score from 0.754 to 0.824. Physics alone reached 0.912, and their labelled fusion 0.928.

D-4 may add little, because a penalty used only during training does nothing to a tampered input at test time. That is P-I-W-A-D's own argument, and we test it.

The full-group attack should get past D-1 by construction, and past the learned detectors only if every channel they see is edited consistently. The partial-group attack should not get past D-1.
```

## S14 · What we may and may not claim (≈ 0:38)

```text
So what can we claim at the end? A controlled comparison, on a public real-car CAN dataset, of three placements of explicit vehicle physics in one autoencoder detector, against physics-only and data-only baselines, at one false-alarm budget, with a consistent attacker built on recorded data.

What we may not claim: the first physics-informed CAN detector, the first physics-only baseline, the first fixed-budget threshold, that physics helps mainly when conditions change, any result for other cars, or a physics-informed neural network in the strict sense.
```

## S15 · Where the project stands (≈ 1:27)

```text
Where are we today, on the 15th of December? Stage one, the proposal, was presented on the 22nd of November. Stage two, the literature review and the locked method, is done.

On the 14th of December we re-read 15 papers in full, corrected eight statements about our sources, and found 15 problems in the plan. Ten of them are already fixed.

The dataset is downloaded and checked. The implementation plan and the method sheets are written. But no detector is built yet, and no experiment has run.

Five choices are still open, and must be decided before we fit the physics: how D-2 to D-4 turn errors into one score, the false-alarm percentile, the comparison for question three, whether D-2 gets three extra context signals, and whether to check the backbone against a G-R-U.

After that, the plan runs over about five weeks: collect the data facts and set up, fit the physics and pass the gate, build the attack injector and D-1, train D-2 to D-4, freeze the thresholds, test, and analyse. Stage three needs preliminary results. Stage four is the paper and the viva. We still need the exact dates from the instructor.
```

## S16 (≈ 0:34)

```text
In one sentence: we take one real car's CAN data, write down five physical relations, put them into the same autoencoder in three different places, attack it with lies big and small, including lies that keep the physics true, and measure fairly which placement, if any, actually helps.

Everything in this video comes from the project's own documents: the gap analysis, the implementation plan, the decisions log, and the full-text review. Thanks for watching.
```
