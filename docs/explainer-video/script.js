// The film's single source: narration (one string per beat) + on-screen widgets per scene.
// Widget `at` / `until`: beat index + fraction of that beat (1.5 = halfway through beat 1). Timings scale with real audio.
// Facts come from README.md, implementation_plan.md, research/gap_analysis/gap_analysis.md,
// decisions.md and research/full_text_review_2026-12-14.md (as of 2026-12-15).

export const PACE = { wps: 2.35, gap: 0.45, head: 0.6, tail: 0.9 };   // ~141 words/min

const R = (at, x, y, w, id, name, meta, take, o) => ({ k: 'ref', at, x, y, w, id, name, meta, take, ...o });
const X = (at, x, y, w, text, o) => ({ k: 'text', at, x, y, w, text, ...o });
const C = (at, x, y, w, label, value, unit, detail, o) => ({ k: 'card', at, x, y, w, label, value, unit, detail, ...o });
const P = (at, x, y, w, label, detail, o) => ({ k: 'chip', at, x, y, w, label, detail, ...o });
const B = (at, x, y, w, title, lines, o) => ({ k: 'box', at, x, y, w, title, lines, ...o });
const L = (at, parts, tag, o) => ({ k: 'lock', at, parts, tag, ...o });
const G = (at, x, y, w, h, mode, label, o) => ({ k: 'plot', at, x, y, w, h, mode, label, ...o });
const S = (at, x, y, w, items, o) => ({ k: 'seg', at, x, y, w, items, ...o });
const LB = (at, until, x, y, w, h, tag) => ({ k: 'lockbox', at, until, x, y, w, h, tag });

export const SCENES = [
{ id: 'S01', mode: 'BRIEFING', title: '', nohead: true, view: 'car', car: { yaw: 0.5, pitch: 0.28, dist: 4.1, cx: 1260, cy: 600, orbit: 0.012, scan: true },
  beats: [
    'This video walks through our Computer Security research project, CSE 4531, from start to finish, in plain words.',
    'The project is called: Where should physics go? Physics-informed intrusion detection on real-car CAN data.',
    'By the end you should know what problem we are solving, which papers we read, what we took from each one, what we will build and test, and where the project stands today.',
  ],
  w: [
    X(0.1, 110, 250, 700, 'CSE 4531 · COMPUTER SECURITY · UIU · FALL 2026', { mono: 1, size: 22, col: 'dim' }),
    X(1, 110, 300, 760, 'WHERE SHOULD PHYSICS GO?', { size: 84, weight: 300, col: 'hi' }),
    X(1.3, 110, 510, 700, 'Physics-informed intrusion detection on real-car CAN data', { size: 36 }),
    X(2, 110, 650, 720, '01 PROBLEM · 02 PAPERS · 03 METHOD · 04 TESTS · 05 STATUS', { mono: 1, size: 22 }),
  ] },

{ id: 'S02', mode: 'THREAT MODEL', title: 'A CAR IS A COMPUTER NETWORK', view: 'car', car: { yaw: 0.35, pitch: 0.32, dist: 4.4, cx: 700, cy: 610, orbit: 0.01, spin: 1 },
  beats: [
    'A modern car is a network of small computers called ECUs, electronic control units. One runs the engine, one the gearbox, one the brakes and stability control, and one the instrument cluster that shows your speed.',
    'They all talk over one shared pair of wires called the CAN bus. Every message is broadcast to every unit. A message carries an ID and a few bytes of data, but nothing that proves who sent it.',
    'In 2010, Koscher and colleagues showed that anyone who can put messages on this bus can fake readings, and even control the brakes and the engine. In 2011, Checkoway and colleagues showed that attackers can reach the bus remotely, for example through Bluetooth, the cellular unit or the CD player.',
    'So we assume an attacker who can send messages on the bus. Our job is to notice when the data is lying.',
  ],
  w: [
    L(0.3, ['ems'], 'ECU · ENGINE', { until: 0.47, lead: [1222, 272] }), P(0.33, 1240, 260, 540, 'ENGINE ECU', 'EMS11 · engine speed, throttle', { until: 2 }),
    L(0.47, ['tcu'], 'ECU · GEARBOX', { until: 0.64, lead: [1222, 387] }), P(0.5, 1240, 375, 540, 'GEARBOX ECU', 'TCU12, TCU13 · gear, speed', { until: 2 }),
    L(0.64, ['esp'], 'ECU · BRAKES / STABILITY', { until: 0.81, lead: [1222, 502] }), P(0.67, 1240, 490, 540, 'BRAKES / STABILITY', 'ESP12 · yaw rate, acceleration', { until: 2 }),
    L(0.81, ['clu'], 'ECU · CLUSTER', { until: 1, lead: [1222, 617] }), P(0.84, 1240, 605, 540, 'INSTRUMENT CLUSTER', 'CLU11 · speed shown to the driver', { until: 2 }),
    L(1.02, ['bus'], 'CAN BUS', { until: 2 }),
    X(1.15, 1240, 730, 560, 'ID + DATA · BROADCAST · NO SENDER CHECK', { mono: 1, size: 22, col: 'hi', until: 2 }),
    R(2.05, 1200, 260, 600, '[11]', 'KOSCHER ET AL.', 'IEEE S&P 2010', 'on the bus, an attacker can fake readings and control brakes and engine', { until: 3 }),
    R(2.5, 1200, 470, 600, 'N10', 'CHECKOWAY ET AL.', 'USENIX SECURITY 2011', 'the bus can be reached remotely: Bluetooth, cellular, CD player', { until: 3 }),
    X(3.05, 1200, 300, 600, 'ASSUME', { mono: 1, size: 22, col: 'dim' }),
    X(3.1, 1200, 335, 620, 'The attacker can send messages on the CAN bus.', { size: 42, col: 'hi' }),
    X(3.45, 1200, 500, 600, 'GOAL', { mono: 1, size: 22, col: 'dim' }),
    X(3.5, 1200, 535, 620, 'Notice when the data is lying.', { size: 42, col: 'hi' }),
  ] },

{ id: 'S03', mode: 'THREAT MODEL', title: 'THE ATTACK WE CARE ABOUT', view: 'board',
  beats: [
    'Some attacks are easy to see. They flood the bus, or send messages at the wrong rhythm. A detector that watches timing and IDs catches those.',
    'The harder kind keeps the timing perfect and changes only the value inside. The message arrives exactly on time, but the wheel speed it reports is false. This is called a masquerade, or value-tampering attack.',
    'A detector that only watches timing is blind to this. You have to look at the values themselves. X-CANIDS, CANShield and CADD all make this point, and it is why our project works on decoded signal values.',
    'We test three basic shapes of lie. An offset adds a fixed amount. A drift adds an amount that grows slowly. A freeze holds the signal at one value while the car keeps moving.',
  ],
  w: [
    G(0, 100, 250, 1720, 470, 'ticks', 'MESSAGE TIMING · ONE MESSAGE ID', { until: 1 }),
    G(1, 100, 250, 1100, 480, 'offset', 'WHEEL SPEED · TIMING NORMAL, VALUE FALSE', { until: 3 }),
    C(1.35, 1300, 270, 480, 'MASQUERADE', 'ON TIME', '', 'the rhythm is perfect; only the number lies', { big: 90, until: 2 }),
    R(2.05, 1300, 250, 520, '[1]', 'X-CANIDS', 'JEONG ET AL. · IEEE TVT 2024', 'value-based detection is needed for timing-preserving attacks', { until: 3 }),
    R(2.3, 1300, 445, 520, '[4]', 'CANSHIELD', 'SHAHRIAR ET AL. · IEEE IOT-J 2023', 'signal-level detection with autoencoders', { until: 3 }),
    R(2.55, 1300, 640, 520, '[8]', 'CADD', 'CHEN, SHIN, DADRAS · RAID 2024', 'physics checks on decoded values', { until: 3 }),
    G(3.1, 100, 260, 540, 360, 'offset', 'OFFSET · + FIXED AMOUNT'),
    G(3.35, 690, 260, 540, 360, 'drift', 'DRIFT · GROWS SLOWLY'),
    G(3.6, 1280, 260, 540, 360, 'freeze', 'FREEZE · STUCK VALUE'),
  ] },

{ id: 'S04', mode: 'BACKGROUND', title: 'TWO WAYS TO CATCH A LIE', view: 'board',
  beats: [
    'There are two families of value-based detectors. The first one learns what normal driving looks like.',
    'The usual tool is an autoencoder. It squeezes a short window of signals into a small code, then tries to rebuild the window. Trained only on normal driving, it rebuilds normal data well. When the rebuild error is large, something is unusual.',
    'X-CANIDS, the dataset paper we use, does exactly this on a real car. CANShield and CANival do it too, and Rahman and colleagues learn relations between signals with a digital twin.',
    'The second family uses physics. Some signals must agree because of how a car moves. If all four wheels say sixty kilometres per hour, the speedometer cannot say ninety.',
    'SAID, CADD, CAID, EVAD, and Ben Othmane\'s check of speed against engine RPM work this way. Physics checks are precise and easy to explain, but each one only covers the signals its equations name.',
  ],
  w: [
    B(0, 100, 250, 820, 'FAMILY 1 · LEARNED', ['learns what normal looks like'], { until: 3 }),
    { k: 'ae', at: 1, x: 100, y: 390, w: 820, h: 410, until: 3 },
    R(2.05, 1000, 250, 400, '[1]', 'X-CANIDS', 'IEEE TVT 2024', 'autoencoder on a real car', { until: 3 }),
    R(2.3, 1420, 250, 400, '[4]', 'CANSHIELD', 'IEEE IOT-J 2023', 'conv autoencoder design', { until: 3 }),
    R(2.55, 1000, 430, 400, 'N1', 'CANIVAL', 'VEH. COMMUN. 2024', 'threshold on normal data', { until: 3 }),
    R(2.8, 1420, 430, 400, '[3]', 'RAHMAN ET AL.', 'ARXIV 2026', 'learned signal relations', { until: 3 }),
    B(3, 100, 250, 820, 'FAMILY 2 · PHYSICS', ['signals that must agree']),
    G(3.3, 100, 390, 820, 410, 'relation', 'WHEELS vs SPEEDOMETER · THE LIE SHOWS IN THE RESIDUAL'),
    R(4.05, 1000, 250, 400, '[7]', 'SAID', 'USENIX SEC 2022', 'vehicle-dynamics rules'),
    R(4.2, 1420, 250, 400, '[8]', 'CADD', 'RAID 2024', 'fitted physics models'),
    R(4.35, 1000, 430, 400, '[14]', 'CAID', 'ESCAR USA 2017', 'physics models proposed'),
    R(4.5, 1420, 430, 400, 'R-EVAD', 'EVAD', 'IEEE TVT 2019', 'sensor consistency'),
    R(4.65, 1000, 610, 400, 'N2', 'BEN OTHMANE ET AL.', 'IEEE TDSC 2020', 'speed vs engine RPM'),
  ] },

{ id: 'S05', mode: 'BACKGROUND', title: 'PHYSICS + LEARNING ALREADY EXISTS', view: 'board',
  beats: [
    'Combining physics with learning is not new. Philip and colleagues added physics to an LSTM for a vehicle platoon, in simulation. Vyas and colleagues built a physics-informed network for platoons. Guo and colleagues added physics features for electric vehicles.',
    'Outside cars, PIWAD did it for water systems, Zideh and Solanki for power grids, Chahine and Noura for industrial control, and van Wyk and colleagues for car sensors, comparing a Kalman filter, a neural network and a hybrid.',
    'But look at where the physics goes. Some papers feed physics in as extra inputs. Some add it as a penalty during training. Some add a separate physics score at the end. Several mix these together, so nobody can tell which part helped.',
  ],
  w: [
    R(0.1, 100, 250, 520, '[13]', 'PHILIP ET AL. · PI-LSTM', 'IEEE ISI 2026', 'closest vehicle work: physics in loss and score, simulated platoon', { until: 2 }),
    R(0.4, 700, 250, 520, '[16]', 'VYAS ET AL.', 'ACC 2023', 'physics-informed network for platoons, simulation', { until: 2 }),
    R(0.7, 1300, 250, 520, '[15]', 'GUO ET AL.', 'IEEE TTE 2021', 'physics features for electric vehicles', { until: 2 }),
    R(1.05, 100, 470, 400, 'N11', 'PIWAD', 'IEEE IOT-J 2026', 'water: inputs, loss, score and fusion at once', { until: 2 }),
    R(1.25, 530, 470, 400, 'N5', 'ZIDEH & SOLANKI', 'SEGAN 2025', 'power grid: physics loss in an autoencoder', { until: 2 }),
    R(1.45, 960, 470, 400, 'N4', 'CHAHINE & NOURA', 'FUTURE INTERNET 2026', 'industrial control: physics features', { until: 2 }),
    R(1.65, 1390, 470, 400, 'N3', 'VAN WYK ET AL.', 'IEEE T-ITS 2020', 'car sensors: CNN, Kalman, hybrid', { until: 2 }),
    { k: 'place', at: 2, x: 100, y: 250, w: 1720, h: 470, seq: 1, note: 'MIXED IN ONE MODEL → NOBODY CAN TELL WHICH PART HELPED' },
  ] },

{ id: 'S06', mode: 'LITERATURE REVIEW', title: 'WHAT THE REVIEW FOUND', view: 'board', glitchAt: 1,
  beats: [
    'Our first proposal, presented on the 22nd of November, claimed four gaps. Then we screened 136 abstracts, read 22 papers in full, and checked every claim against the actual text.',
    'Two of the four gaps fell. A physics-only detector compared with learned ones already exists: CADD does it for cars, and PIWAD for water. Setting the alarm threshold on attack-free data, at a fixed false-alarm budget, is also already done, by X-CANIDS, CANival and others.',
    'One motivation claim fell too. We had said that learned detectors have high false-alarm rates. That came from a single paper with no fixed budget. The honest version is: false alarms depend on how the threshold is set, so detectors must be compared at the same budget.',
    'Three gaps survived, in a narrower form.',
    'Gap A is the main one. No paper we read compares physics as inputs, as a training penalty, and as a separate fused score inside one detector. PIWAD comes closest, but it has no loss-only version, and its fusion needs attack labels.',
    'Gap B: nobody puts hand-written vehicle equations into a learned detector on public real-car CAN data. Gap C: nobody tests an attacker who keeps the physics consistent by editing a whole group of related signals in recorded CAN data.',
    'These gaps are limited to what we read. Before the final paper, we still need a library search in IEEE Xplore and Scopus.',
  ],
  w: [
    C(0.25, 100, 270, 460, 'ABSTRACTS SCREENED', '136', '', '', { until: 3 }),
    C(0.6, 640, 270, 460, 'READ IN FULL', '22', 'PAPERS', '', { until: 3 }),
    P(1.1, 1240, 260, 580, 'G2 · PHYSICS-ONLY BASELINE', 'already exists: CADD (cars), PIWAD (water)', { value: 'FALLS', until: 3 }),
    P(1.5, 1240, 380, 580, 'G3 · NORMAL-DATA THRESHOLD', 'already exists: X-CANIDS, CANival, Xiang, CITA', { value: 'FALLS', until: 3 }),
    P(2.1, 1240, 500, 580, 'C2 · "HIGH FALSE ALARMS"', 'one paper, no fixed budget', { value: 'FALLS', until: 3 }),
    X(2.45, 100, 580, 1060, 'False alarms depend on how the threshold is set → compare every detector at the same budget.', { size: 38, col: 'hi', until: 3 }),
    B(3.1, 100, 270, 540, 'GAP A · WHERE PHYSICS GOES', ['inputs vs training penalty', 'vs fused score, in ONE detector', 'MAIN CONTRIBUTION']),
    B(3.4, 690, 270, 540, 'GAP B · EQUATIONS, REAL CAR', ['hand-written vehicle equations', 'in a learned detector', 'on public real-car CAN data']),
    B(3.7, 1280, 270, 540, 'GAP C · CONSISTENT ATTACKER', ['edits a whole group of', 'related signals together', 'in recorded CAN data']),
    LB(4, 5, 100, 270, 540, 188, 'MAIN'), LB(5, 5.45, 690, 270, 540, 188, 'GAP B'), LB(5.45, 6, 1280, 270, 540, 188, 'GAP C'),
    X(4.3, 100, 510, 1700, 'PIWAD (WATER) IS CLOSEST: NO LOSS-ONLY ARM, AND ITS FUSION NEEDS ATTACK LABELS', { mono: 1, size: 22, until: 5 }),
    X(6.05, 100, 510, 1700, 'BOUNDED TO WHAT WE READ · LIBRARY SEARCH (IEEE XPLORE, SCOPUS) STILL TO DO', { mono: 1, size: 22, col: 'dim' }),
  ] },

{ id: 'S07', mode: 'QUESTION', title: 'THE RESEARCH QUESTION', view: 'board',
  beats: [
    'So the question became this. On a public real-car dataset, at one false-alarm budget fixed on normal driving, does adding physics to an autoencoder catch more tampering attacks, and does it matter where the physics goes?',
    'Research question one: does physics help at all? We compare each physics version with the same autoencoder without physics.',
    'Question two: where should the physics go? As inputs, as a training penalty, or as a fused score?',
    'Question three: is physics alone enough? We compare the physics-only detector with the best learned one.',
    'Question four: what can no physics-using detector see? For that we use attackers who keep the physics consistent.',
    'And a result of no gain is a valid answer. We are measuring, not trying to prove that physics wins.',
  ],
  w: [
    X(0.05, 100, 250, 1720, 'On a public real-car CAN dataset, at one false-alarm budget fixed on normal driving, does adding physics to an autoencoder catch more tampering, and does it matter WHERE the physics goes?', { size: 42, weight: 300, col: 'hi' }),
    B(1.05, 100, 470, 820, 'RQ1 · DOES PHYSICS HELP AT ALL?', ['D3, D4, D5 each vs D2 (same model, no physics)']),
    B(2.05, 1000, 470, 820, 'RQ2 · WHERE SHOULD IT GO?', ['D3 inputs vs D4 training penalty vs D5 fused score']),
    B(3.05, 100, 610, 820, 'RQ3 · IS PHYSICS ALONE ENOUGH?', ['D1 (physics only) vs the best learned detector']),
    B(4.05, 1000, 610, 820, 'RQ4 · WHAT CAN NONE OF THEM SEE?', ['full-group and partial-group consistent attacks']),
    X(5.05, 100, 760, 1720, '"NO GAIN" IS A VALID ANSWER', { mono: 1, size: 26, col: 'acc' }),
  ] },

{ id: 'S08', mode: 'DATA', title: 'X-CANIDS: ONE REAL CAR', view: 'board',
  beats: [
    'Now the data. We use X-CANIDS, by Jeong and colleagues, published in IEEE Transactions on Vehicular Technology in 2024. It was recorded from one real car, and decoded into 107 named signals.',
    'Its signal version has seven normal recordings, called dump 1 to dump 7, plus 126 attack files. The download is 1.19 gigabytes, and it is already on our machine and checked.',
    'We keep the same split as X-CANIDS and CANival, so results stay comparable. Dumps 1 to 4, about 117 minutes of driving, are for training. Dump 5 is for validation and for setting thresholds. Dump 6 is the test recording. Dump 7, with the car idle, is for counting false alarms.',
    'Why not just use the dataset\'s own attacks? Because they are too easy. X-CANIDS detects them with an F1 score of at least 0.99 on most signals. In our own check, a faked wheel speed jumps to 511.97 kilometres per hour. No detector needs physics to catch that.',
    'So we inject our own, smaller and more realistic attacks into dump 6.',
    'The signal names and step sizes come from an open file called a DBC, from the commaai opendbc project. It says where each value sits inside each message.',
  ],
  w: [
    C(0.3, 100, 270, 520, 'X-CANIDS · ONE REAL CAR', '107', 'SIGNALS', 'Jeong et al., IEEE TVT 2024', { until: 2 }),
    C(1.1, 700, 270, 520, 'NORMAL RECORDINGS', '7', 'DUMPS', 'plus 126 attack files', { until: 2 }),
    C(1.5, 1300, 270, 520, 'DOWNLOAD', '1.19', 'GB', 'on our machine, checked', { until: 2 }),
    S(2.05, 100, 260, 1720, [{ t: 'DUMP 1', s: 'TRAIN' }, { t: 'DUMP 2', s: 'TRAIN' }, { t: 'DUMP 3', s: 'TRAIN' }, { t: 'DUMP 4', s: 'TRAIN' }, { t: 'DUMP 5', s: 'VALIDATION · THRESHOLDS', st: 'line' }, { t: 'DUMP 6', s: 'TEST · OUR ATTACKS', st: 'hi' }, { t: 'DUMP 7', s: 'IDLE · FALSE ALARMS', st: 'line' }]),
    X(2.35, 100, 405, 1700, 'TRAINING: DUMP 1–4 ≈ 117 MIN OF DRIVING · SAME SPLIT AS X-CANIDS AND CANIVAL', { mono: 1, size: 22, col: 'dim' }),
    C(3.3, 100, 480, 680, 'BUILT-IN ATTACK · WHEEL SPEED', '511.97', 'KM/H', 'an impossible value; the built-in attacks score F1 ≥ 0.99 on most streams'),
    X(4.05, 900, 480, 900, 'So we inject our own smaller, realistic attacks into dump 6.', { size: 40, col: 'hi' }),
    R(5.05, 900, 610, 760, '[2]', 'COMMAAI OPENDBC', 'HYUNDAI_2015_CCAN.DBC', 'signal names, positions, step sizes and legal ranges'),
  ] },

{ id: 'S09', mode: 'METHOD · PHYSICS', title: 'FIVE PHYSICAL RELATIONS', view: 'car', car: { yaw: 0.3, pitch: 0.36, dist: 4.8, cx: 840, cy: 620, orbit: 0.008, spin: 1 },
  beats: [
    'Now the physics. We wrote five simple relations between signals that should hold on any normal drive. The constants in each one are fitted on the training recordings.',
    'R1 is speed. The average of the four wheel speeds should match the speed shown on the instrument cluster, and the gearbox\'s speed, up to a scale factor.',
    'R2 is acceleration. How fast the wheel speed changes should match the longitudinal acceleration measured by the stability unit.',
    'R3 is turning. The yaw rate, how fast the car rotates, should match the difference between the right and left rear wheel speeds, because in a turn the outer wheel travels further. None of the detectors we read used this one.',
    'R4: sideways acceleration should equal speed times yaw rate.',
    'R5: engine speed in RPM should equal road speed times a fixed ratio for each gear, for gears three to seven.',
    'Then comes a gate. On the validation recording, a relation is kept only if it explains at least eighty percent of the variation, an R squared of 0.8, with no unexplained drift. If none pass, we stop and talk to the instructor.',
  ],
  w: [
    C(0.25, 1260, 260, 540, 'PHYSICS RELATIONS', '5', '', 'constants fitted on dump 1–4, rows with speed ≥ 5 km/h', { until: 1 }),
    L(1.05, ['wfl', 'wfr', 'wrl', 'wrr', 'clu', 'tcu'], 'R1 · SPEED', { until: 2, lead: [1236, 262] }),
    C(1.1, 1260, 260, 540, 'R1 · SPEED', 'v ≈ k·v_wheels + b', '', 'cluster speed and gearbox speed ≈ mean of the four wheel speeds', { big: 64, until: 2 }),
    P(1.9, 96, 250, 350, 'SPEED', 'wheels ↔ cluster, gearbox', { value: 'R1' }),
    L(2.05, ['esp', 'wfl', 'wrl'], 'R2 · ACCELERATION', { until: 3, lead: [1236, 262] }),
    C(2.1, 1260, 260, 540, 'R2 · ACCELERATION', 'dv/dt ≈ k·a_x + b', '', 'change in wheel speed ≈ longitudinal acceleration (ESP12)', { big: 64, until: 3 }),
    P(2.9, 96, 350, 350, 'ACCELERATION', 'wheel speed ↔ LONG_ACCEL', { value: 'R2' }),
    L(3.05, ['wrl', 'wrr', 'esp'], 'R3 · TURNING', { until: 4, lead: [1236, 262] }),
    C(3.1, 1260, 260, 540, 'R3 · TURNING', 'yaw ≈ k·(RR − RL) + b', '', 'yaw rate ≈ right minus left rear wheel speed', { big: 64, until: 4 }),
    P(3.9, 96, 450, 350, 'TURNING', 'YAW_RATE ↔ rear wheels', { value: 'R3' }),
    L(4.05, ['esp'], 'R4 · SIDEWAYS', { until: 5, lead: [1236, 262] }),
    C(4.1, 1260, 260, 540, 'R4 · SIDEWAYS', 'a_y ≈ k·v·yaw + b', '', 'lateral acceleration ≈ speed × yaw rate', { big: 64, until: 5 }),
    P(4.85, 96, 550, 350, 'SIDEWAYS', 'LAT_ACCEL ↔ speed × yaw', { value: 'R4' }),
    L(5.05, ['ems', 'tcu'], 'R5 · ENGINE', { until: 6, lead: [1236, 262] }),
    C(5.1, 1260, 260, 540, 'R5 · ENGINE', 'N ≈ k_gear·v', '', 'engine rpm ≈ speed × gear ratio, one ratio per gear (3–7)', { big: 64, until: 6 }),
    P(5.85, 96, 650, 350, 'ENGINE', 'rpm ↔ speed, per gear', { value: 'R5' }),
    C(6.1, 1260, 260, 540, 'GATE · VALIDATION (DUMP 5)', 'R² ≥ 0.8', '', 'keep a relation only if it fits; none kept → stop and see the instructor', { big: 90 }),
  ] },

{ id: 'S10', mode: 'METHOD · DETECTORS', title: 'FIVE DETECTORS', view: 'board',
  beats: [
    'We build five detectors and compare them fairly.',
    'D1 uses physics only. For each relation it measures the gap between the two sides, called the residual. It scales each residual by its normal spread, takes the largest one, and averages it over one second. This follows CADD, Ben Othmane, and SAID.',
    'D2 uses no physics at all. It is a small one-dimensional convolutional autoencoder that reads one-second windows: fifty time steps of about fourteen signals. Its design follows CANShield and X-CANIDS, kept small enough for our laptop\'s processor.',
    'D3 is D2 with the physics residuals added as extra input channels, the way PIWAD and Chahine and Noura add physics features.',
    'D4 keeps D2\'s inputs, but adds a physics penalty during training, so the rebuilt signals must obey the relations, as in Zideh and Solanki and in Philip and colleagues. Then we score it by rebuild error only, so any gain comes from the training penalty alone.',
    'D5 fuses two scores without labels. It divides D1\'s score by D1\'s threshold, and D2\'s score by D2\'s threshold, and raises an alarm on the larger one. PIWAD\'s fusion needed attack labels to set its weights. Ours does not.',
    'One correction from our full-text review. In X-CANIDS, the convolutional autoencoder had the highest error of six designs, and a BiLSTM had the lowest. So before training, we will check our small convolutional model against a small GRU on validation data.',
  ],
  w: [
    { k: 'place', at: 0, x: 100, y: 236, w: 1720, h: 310, hi: { 1: 'phys', 2: 'ae', 3: 'in', 4: 'loss', 5: 'score' }, until: 6 },
    B(1.05, 100, 575, 320, 'D1 · PHYSICS ONLY', ['residual ÷ normal spread', 'max over relations', '1 s average', 'CADD · N2 · SAID'], { small: 1 }),
    B(2.05, 450, 575, 320, 'D2 · NO PHYSICS', ['1D conv autoencoder', 'window 50 × ~14', 'CANShield · X-CANIDS'], { small: 1 }),
    B(3.05, 800, 575, 320, 'D3 · PHYSICS INPUTS', ['D2 + residual channels', 'PIWAD · N4'], { small: 1 }),
    B(4.05, 1150, 575, 320, 'D4 · PHYSICS PENALTY', ['in training only', 'score = rebuild error', 'N5 · Philip [13]'], { small: 1 }),
    B(5.05, 1500, 575, 320, 'D5 · FUSED SCORE', ['max(D1/τ1, D2/τ2)', 'no labels needed'], { small: 1 }),
    X(6.05, 100, 270, 1720, 'CORRECTION (14 DEC) · In X-CANIDS, Conv1D had the HIGHEST validation error of six layer types; BiLSTM the lowest.', { size: 36, col: 'hi' }),
    X(6.4, 100, 410, 1720, '→ Check our Conv1D against a small GRU on dump 5 before training.', { size: 36 }),
    LB(6.2, 99, 450, 575, 320, 194, 'CHECK'),
  ] },

{ id: 'S11', mode: 'METHOD · ATTACKS', title: 'THE ATTACKS WE INJECT', view: 'board',
  beats: [
    'Next, the attacks we inject into dump 6. Each attack lasts ten seconds, placed at moments when the car is moving. Every attack set uses the same time slots, so every comparison is paired.',
    'Single-signal attacks hit one target: one wheel speed, the cluster speed, longitudinal acceleration, yaw rate, engine RPM, and engine temperature, which has no physics relation and serves as a control. The offset shape comes from CADD and Philip; drift and freeze from Rahman, CANShield and Philip.',
    'Attack sizes are three, ten and thirty times each signal\'s normal short-term noise. In our pilot, even a two kilometre per hour offset was caught every time, so sizes based on a signal\'s full range would be far too easy.',
    'Every edited value is rounded to the signal\'s real step size from the DBC file. Lazeski and colleagues showed that values no real unit could send give learned detectors an unfair shortcut.',
    'The whole-message attack changes all four wheel speeds together, like the correlated attack in the ROAD dataset. It does not keep the physics consistent.',
    'The full-group attack is the hardest. The attacker scales every signal in the kept relations by the same factor, two, five or ten percent, and sideways acceleration by that factor squared, so every equation still holds. Pasqualetti, Dörfler and Bullo showed, for linear systems, that an attack which keeps the outputs consistent cannot be detected from them. Erba and colleagues showed such attacks working against autoencoders in industrial control systems.',
    'The partial-group attack is the same, but leaves the gearbox speed untouched, as in Erba and colleagues and the appendix of CADD. One honest signal should be enough to give it away.',
    'In total that makes 55 attack sets.',
  ],
  w: [
    G(0, 100, 236, 1720, 210, 'slots', 'DUMP 6 · 10 s ATTACK SLOTS · SAME SLOTS FOR EVERY SET'),
    X(1.05, 100, 470, 1720, 'TARGETS · WHL_SPD_FL · CF_Clu_Vanz · LONG_ACCEL · YAW_RATE · N · TEMP_ENG (control)', { mono: 1, size: 22, until: 2 }),
    G(1.3, 100, 515, 540, 290, 'offset', 'OFFSET · CADD, PHILIP', { until: 2 }),
    G(1.5, 690, 515, 540, 290, 'drift', 'DRIFT · RAHMAN, CANSHIELD', { until: 2 }),
    G(1.7, 1280, 515, 540, 290, 'freeze', 'FREEZE · CANSHIELD, PHILIP', { until: 2 }),
    C(2.05, 100, 490, 760, 'SIZE · TIMES SHORT-TERM NOISE', '3 · 10 · 30', '×σ', 'pilot: a 2 km/h offset was caught 30 out of 30 times', { big: 96, until: 3 }),
    P(2.3, 1000, 495, 420, 'WHEEL SPEED NOISE', '', { value: '0.133', unit: 'km/h', until: 3 }),
    P(2.45, 1000, 595, 420, 'LONG. ACCEL NOISE', '', { value: '0.083', unit: 'm/s²', until: 3 }),
    P(2.6, 1000, 695, 420, 'ENGINE RPM NOISE', '', { value: '4.40', unit: 'rpm', until: 3 }),
    R(3.05, 100, 500, 860, 'R-LAZESKI', 'LAZESKI ET AL.', 'VEHICLESEC 2026', 'values off the DBC grid give detectors a shortcut → round every edit to the DBC step, then clip', { until: 4 }),
    G(4.05, 100, 480, 820, 330, 'whole', 'WHOLE MESSAGE · 4 WHEELS EDITED, CLUSTER NOT', { until: 5 }),
    R(4.3, 1000, 500, 760, 'N6', 'ROAD DATASET', 'VERMA ET AL. · PLOS ONE 2024', 'correlated four-wheel attack, not physics-consistent', { until: 5 }),
    G(5.05, 100, 480, 820, 330, 'consistent', 'FULL GROUP · ALL SCALED BY f · RESIDUAL STAYS FLAT', { until: 6 }),
    R(5.35, 1000, 480, 760, 'N14', 'PASQUALETTI, DÖRFLER, BULLO', 'IEEE TAC 2013', 'an attack that keeps the outputs consistent is undetectable from them', { until: 6 }),
    R(5.7, 1000, 672, 760, 'N7', 'ERBA ET AL.', 'ACSAC 2020', 'constrained concealment fools autoencoders in industrial control', { until: 6 }),
    G(6.05, 100, 480, 820, 330, 'partial', 'PARTIAL GROUP · GEARBOX SPEED LEFT HONEST', { until: 7 }),
    X(6.3, 1000, 500, 780, 'One untouched signal breaks the consistency → D1 should see it.', { size: 38, col: 'hi', until: 7 }),
    C(7.05, 100, 490, 900, 'CORE ATTACK SETS', '55', '', '36 offset/drift · 6 freeze · 7 whole-message · 3 full-group · 3 partial-group'),
  ] },

{ id: 'S12', mode: 'METHOD · EVALUATION', title: 'A FAIR TEST', view: 'board',
  beats: [
    'To compare fairly, every detector gets the same false-alarm budget. Its threshold is the 99.9th percentile of its scores on normal validation data, dump 5. For reference, X-CANIDS used the 99.3rd percentile, and Erba and colleagues the 99.5th.',
    'Thresholds are frozen and saved with a git tag before any test score exists. Nothing is ever tuned on the test recording.',
    'We then report three things: whether each attack was detected, how long it took to the first alarm, and false alarms, counted as events per hour, with alarms less than a second apart merged into one, as Xiang and colleagues and Urbina and colleagues recommend.',
    'The learned detectors are trained with five random seeds. A gain only counts as real if its 95 percent bootstrap interval, paired over attack slots, excludes zero, and the gain is larger than the spread between seeds. Because there are several comparisons, we also apply Holm\'s correction.',
  ],
  w: [
    G(0, 100, 250, 1100, 480, 'threshold', 'DETECTOR SCORE · THRESHOLD SET ON NORMAL DUMP 5', { until: 2 }),
    C(0.35, 1300, 260, 500, 'THRESHOLD', '99.9', 'TH PCT', 'of normal dump 5 scores · X-CANIDS 99.3 · Erba 99.5', { until: 2 }),
    P(1.1, 1300, 620, 500, 'FROZEN BEFORE TESTING', 'git tag: thresholds-frozen', { until: 2 }),
    C(2.05, 100, 260, 520, 'DETECTED?', 'YES / NO', '', 'per attack instance, at the frozen threshold', { big: 72 }),
    C(2.35, 700, 260, 520, 'DELAY', '1ST', 'ALARM', 'time from attack start to first alarm', { big: 72 }),
    C(2.6, 1300, 260, 520, 'FALSE ALARMS', 'EVENTS', '/ HOUR', 'alarms < 1 s apart merged · Xiang, Urbina', { big: 72 }),
    C(3.05, 100, 570, 520, 'LEARNED DETECTORS', '5', 'SEEDS', 'D2, D3, D4 each'),
    X(3.3, 700, 580, 1100, 'A GAIN IS REAL ONLY IF the 95% bootstrap interval (paired over attack slots) excludes 0, AND the gain is larger than the spread across seeds. Holm correction for several comparisons.', { size: 32, col: 'hi' }),
  ] },

{ id: 'S13', mode: 'EXPECTATIONS', title: 'WHAT THE PAPERS SUGGEST', view: 'board',
  beats: [
    'Here is what the papers suggest we might see. These are not predictions we defend. The paper will simply say whether they held.',
    'D1 should be strong on single-signal edits of related signals, as in CADD and PIWAD.',
    'D3 may beat D2. In PIWAD, on water-system data, adding physics inputs raised the F1 score from 0.754 to 0.824. Physics alone reached 0.912, and their labelled fusion 0.928.',
    'D4 may add little, because a penalty used only during training does nothing to a tampered input at test time. That is PIWAD\'s own argument, and we test it.',
    'The full-group attack should get past D1 by construction, and past the learned detectors only if every channel they see is edited consistently. The partial-group attack should not get past D1.',
  ],
  w: [
    X(0.05, 100, 250, 1720, 'EXPECTATIONS FROM THE LITERATURE · TESTS, NOT PREDICTIONS WE DEFEND', { mono: 1, size: 24, col: 'dim' }),
    B(1.05, 100, 330, 820, 'D1 · STRONG ON SINGLE-SIGNAL EDITS', ['as in CADD and PIWAD']),
    { k: 'bars', at: 2.05, x: 1000, y: 330, w: 820, key: 1, items: [['PLAIN AUTOENCODER', 0.754], ['AE + PHYSICS INPUTS', 0.824], ['PHYSICS ONLY', 0.912], ['FUSION (LABELLED)', 0.928]], cap: 'PIWAD (N11) TABLE VI · F1 ON BATADAL WATER DATA' },
    B(3.05, 100, 460, 820, 'D4 · MAY ADD LITTLE', ['a training penalty does not act on a tampered test input']),
    B(4.05, 100, 590, 820, 'FULL GROUP → GETS PAST D1', ['by construction (Pasqualetti); past D2–D5 only if all channels edited']),
    B(4.5, 100, 720, 820, 'PARTIAL GROUP → CAUGHT BY D1', ['one honest signal (Erba; CADD App. C.4)']),
  ] },

{ id: 'S14', mode: 'CLAIMS', title: 'WHAT WE MAY AND MAY NOT CLAIM', view: 'board',
  beats: [
    'So what can we claim at the end? A controlled comparison, on a public real-car CAN dataset, of three placements of explicit vehicle physics in one autoencoder detector, against physics-only and data-only baselines, at one false-alarm budget, with a consistent attacker built on recorded data.',
    'What we may not claim: the first physics-informed CAN detector, the first physics-only baseline, the first fixed-budget threshold, that physics helps mainly when conditions change, any result for other cars, or a physics-informed neural network in the strict sense.',
  ],
  w: [
    B(0.05, 100, 260, 820, 'WE MAY CLAIM', ['a controlled comparison of 3 placements', 'of explicit vehicle physics in ONE autoencoder', 'on a public real-car CAN dataset', 'vs physics-only and data-only baselines', 'at one false-alarm budget', 'with a consistent attacker on recorded data'], { stagger: 1.6 }),
    B(1.05, 1000, 260, 820, 'WE MAY NOT CLAIM', ['first physics-informed CAN detector', 'first physics-only baseline', 'first fixed-budget threshold', 'physics helps mainly under changing conditions', 'results for other cars', 'a PINN in the strict sense'], { stagger: 1.3, dim: 1 }),
  ] },

{ id: 'S15', mode: 'STATUS · 15 DEC 2026', title: 'WHERE THE PROJECT STANDS', view: 'board',
  beats: [
    'Where are we today, on the 15th of December? Stage one, the proposal, was presented on the 22nd of November. Stage two, the literature review and the locked method, is done.',
    'On the 14th of December we re-read 15 papers in full, corrected eight statements about our sources, and found 15 problems in the plan. Ten of them are already fixed.',
    'The dataset is downloaded and checked. The implementation plan and the method sheets are written. But no detector is built yet, and no experiment has run.',
    'Five choices are still open, and must be decided before we fit the physics: how D2 to D4 turn errors into one score, the false-alarm percentile, the comparison for question three, whether D2 gets three extra context signals, and whether to check the backbone against a GRU.',
    'After that, the plan runs over about five weeks: collect the data facts and set up, fit the physics and pass the gate, build the attack injector and D1, train D2 to D4, freeze the thresholds, test, and analyse. Stage three needs preliminary results. Stage four is the paper and the viva. We still need the exact dates from the instructor.',
  ],
  w: [
    S(0.05, 100, 250, 1720, [{ t: 'STAGE 1 · PROPOSAL', s: 'DONE · 22 NOV', st: 'line' }, { t: 'STAGE 2 · LITERATURE + METHOD', s: 'DONE', st: 'line' }, { t: 'STAGE 3 · BUILD + RESULTS', s: 'NEXT', st: 'hi' }, { t: 'STAGE 4 · PAPER + VIVA', s: 'LATER' }]),
    C(1.05, 100, 420, 520, 'PAPERS RE-READ IN FULL', '15', '', '14 Dec full-text review', { big: 90, until: 2 }),
    C(1.35, 700, 420, 520, 'SOURCE STATEMENTS CORRECTED', '8', '', 'in every document that carried them', { big: 90, until: 2 }),
    C(1.65, 1300, 420, 520, 'PLAN PROBLEMS FIXED', '10/15', '', '5 left for the team to decide', { big: 90, until: 2 }),
    P(2.05, 100, 430, 760, 'DATASET', 'downloaded and checked (inventory matches)', { value: 'READY', until: 3 }),
    P(2.2, 1000, 430, 760, 'PLAN + METHOD SHEETS', 'implementation plan, figures, sheets', { value: 'DONE', until: 3 }),
    P(2.45, 100, 570, 760, 'DETECTORS', 'only the data inventory script exists', { value: 'NONE YET', until: 3 }),
    P(2.6, 1000, 570, 760, 'EXPERIMENTS', 'no fitting, training or test scoring yet', { value: 'NOT RUN', until: 3 }),
    B(3.05, 100, 420, 1720, 'OPEN · DECIDE BEFORE WP2 (RECOMMENDED OPTION FIRST)', ['1 · D2–D4 score: per-signal maximum, or mean error', '2 · false-alarm budget: 99.9th percentile with intervals, or 99.5th', '3 · RQ3 comparison: D1 vs D5, or D1 vs each detector', '4 · D2 inputs: add SAS_Angle, TPS, BRAKE_ACT as context, or not', '5 · backbone: one-seed check of Conv1D vs a small GRU on dump 5'], { until: 4, stagger: 2.2 }),
    S(4.05, 100, 420, 1720, [{ t: 'WEEK 1', s: 'WP0–2 · facts, setup, physics gate' }, { t: 'WEEK 2', s: 'WP3–4 · attacks, D1' }, { t: 'WEEK 3', s: 'WP5 · train D2–D4' }, { t: 'WEEK 4', s: 'WP6–7 · freeze, test' }, { t: 'WEEK 5', s: 'WP9 · analysis → STAGE 3', st: 'hi' }, { t: 'WEEK 6+', s: 'paper, viva → STAGE 4' }], { h: 130, stagger: 0.6 }),
    X(4.75, 100, 600, 1720, 'STAGE 3 AND STAGE 4 DATES: ASK THE INSTRUCTOR (TASK 0.4)', { mono: 1, size: 24, col: 'acc' }),
  ] },

{ id: 'S16', mode: 'RECAP', title: '', nohead: true, view: 'car', car: { yaw: 0.45, pitch: 0.28, dist: 4.2, cx: 1300, cy: 600, orbit: 0.02, solidAt: 0.6, spin: 1 },
  beats: [
    'In one sentence: we take one real car\'s CAN data, write down five physical relations, put them into the same autoencoder in three different places, attack it with lies big and small, including lies that keep the physics true, and measure fairly which placement, if any, actually helps.',
    'Everything in this video comes from the project\'s own documents: the gap analysis, the implementation plan, the decisions log, and the full-text review. Thanks for watching.',
  ],
  w: [
    X(0.05, 110, 260, 760, 'ONE CAR · FIVE RELATIONS · THREE PLACEMENTS · ONE FAIR TEST', { mono: 1, size: 22, col: 'dim' }),
    X(0.1, 110, 310, 760, 'WHERE SHOULD PHYSICS GO?', { size: 80, weight: 300, col: 'hi' }),
    X(1.05, 110, 560, 740, 'SOURCES · research/gap_analysis/gap_analysis.md · implementation_plan.md · decisions.md · research/full_text_review_2026-12-14.md', { mono: 1, size: 20, col: 'dim' }),
  ] },
];

// Scene and beat times. audioDur = { S01: seconds, … } when real narration exists; beats then stretch to fit it.
export function timeline(audioDur = {}) {
  let t0 = 0;
  return SCENES.map((s, si) => {
    const words = s.beats.map(b => b.split(/\s+/).length);
    const est = words.map(n => n / PACE.wps + PACE.gap);
    const sum = est.reduce((a, b) => a + b, 0);
    const k = audioDur[s.id] ? audioDur[s.id] / sum : 1;
    let acc = PACE.head;
    const beats = est.map((d, i) => { const b = { t: acc, d: d * k, text: s.beats[i], gap: PACE.gap * k }; acc += d * k; return b; });
    const sc = { ...s, si, t0, dur: acc + PACE.tail, beats };
    t0 += sc.dur;
    return sc;
  });
}
