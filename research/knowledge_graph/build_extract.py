"""Build a graphify extraction JSON from the paper notes and the gap reassessment.
Edges come from note fields and the labels fixed in the reassessment (EXTRACTED),
plus a few INFERRED links from our method to its precedents."""
import json, re, sys
from pathlib import Path

NOTES = Path(sys.argv[1])
REASSESS = sys.argv[2]
OUT = Path(sys.argv[3])

# ref -> (note stem or None, placement, gaps, datasets, attacks, read)
P = {
 "[1]":  ("01_Jeong2024_X-CANIDS", "none", "B", ["X-CANIDS"], ["masquerade", "fabrication"], "full"),
 "[3]":  ("03_Rahman2026_digital-twin-IDS", "none", "B", ["HCRL Car-Hacking"], ["single-signal drift/offset"], "full"),
 "[4]":  ("04_Shahriar2023_CANShield", "none", "none", ["SynCAN", "ROAD"], ["masquerade"], "full"),
 "[7]":  ("07_Xue2022_SAID", "physics-only detector", "C", ["simulated vehicle"], ["below-threshold injection"], "full"),
 "[8]":  ("08_Chen2024_CADD", "physics-only detector", "BC", ["real OBD-II traces", "CarSim"], ["single-signal drift/offset", "partly consistent group edit"], "full"),
 "[11]": ("11_Koscher2010_experimental-security", "background", "C", ["real car bench tests"], ["silence and spoof sender"], "full"),
 "[14]": ("14_Wasicek2017_CAID", "none", "B", ["real car OBD logs"], ["ECU tuning"], "full"),
 "N2":   ("N02_BenOthmane2020_speed-rpm", "physics-only detector", "B", ["HCRL Car-Hacking"], ["injection"], "full"),
 "N3":   ("N03_vanWyk2019_dissertation", "none", "none", ["Safety Pilot"], ["single-signal drift/offset"], "partial"),
 "N4":   ("N04_Chahine2026_USAD-physics", "inputs", "A", ["industrial control (SWaT/WADI)"], [], "full"),
 "N5":   ("N05_Zideh2025_PI-CAE", "mixed", "A", ["power grid (DER)"], ["false data injection"], "full"),
 "N6":   ("N06_Verma2024_ROAD", "background", "C", ["ROAD"], ["masquerade", "inconsistent group edit", "fabrication"], "partial"),
 "N7":   ("N07_Erba2020_constrained-concealment", "attack paper", "CD", ["industrial control (SWaT/WADI)"], ["constrained concealment", "replay"], "full"),
 "N8":   ("N08_Urbina2016_CPS-attack-detection", "physics-only detector", "CD", ["industrial control testbed"], ["threshold-aware stealthy attack"], "full"),
 "N10":  ("N10_Checkoway2011_attack-surfaces", "background", "C", ["real car bench tests"], ["remote compromise"], "full"),
 "N11":  ("N11_Hussain2026_PIWAD", "mixed", "A", ["water (BATADAL)"], ["consistent group edit"], "full"),
 "N12":  ("N12_MairajUdDin2026_stealthy-CAN", "attack paper", "C", ["simulated vehicle"], ["threshold-aware stealthy attack"], "full"),
 "N14":  ("N14_Pasqualetti2013_attack-detection", "attack paper", "CD", ["power grid (DER)"], ["consistent group edit", "replay", "covert / zero-dynamics"], "partial"),
 "R-EVAD": ("R_Guo2019_EVAD", "physics-only detector", "C", ["real car driving logs"], ["single-signal drift/offset", "scaling"], "full"),
 "R-Eslami": ("R_Eslami2026_covert-bicycle", "attack paper", "CD", ["CarSim"], ["covert / zero-dynamics", "replay"], "full"),
 "R-SAVIOR": ("R_Quinonez2020_SAVIOR", "physics-only detector", "CD", ["drone and rover"], ["threshold-aware stealthy attack"], "full"),
 "R-Lazeski": ("R_Lazeski2026_shortcut-learning", "background", "none", ["HCRL Car-Hacking", "ROAD"], ["replay"], "full"),
 "R-Xiang": ("R_Xiang2026_alarm-events", "background", "none", ["HCRL Car-Hacking"], [], "full"),
 "[13]": (None, "mixed", "A", ["simulated vehicle"], [], "not read"),
 "[15]": (None, "inputs", "AB", ["simulated vehicle"], [], "not read"),
 "[16]": (None, "loss", "AB", ["simulated vehicle"], [], "not read"),
 "N13":  (None, "none", "AB", ["X-CANIDS"], [], "not read"),
 "Gao2025": (None, "none", "B", [], [], "not read"),
 "N1":   (None, "none", "B", ["X-CANIDS"], [], "not read"),
 "N9":   (None, "background", "none", [], [], "not read"),
}
GAPS = {"A": "Gap A: where physics goes", "B": "Gap B: equations in learned detector on real CAN",
        "C": "Gap C: consistent attacker on recorded CAN", "D": "Gap D: attacker cost per placement"}
OURS = {  # detector -> placement
 "D1 physics-only (R1 to R5)": "physics-only detector", "D2 Conv1D autoencoder": "none",
 "D3 physics as inputs": "inputs", "D4 physics in loss only": "loss", "D5 label-free fused score": "fusion"}
LEVELS = {"L0 no physics knowledge": "single-signal drift/offset", "L1 message layout": "whole-message edit",
          "L2 related signals known": "partial group edit", "L3 relations known": "consistent group edit",
          "L4 detector and threshold known": "threshold-aware stealthy attack"}
PRECEDENT = {"N11": "D3 physics as inputs", "N4": "D3 physics as inputs", "N5": "D4 physics in loss only",
             "[8]": "D1 physics-only (R1 to R5)", "N2": "D1 physics-only (R1 to R5)", "[1]": "D2 Conv1D autoencoder",
             "[4]": "D2 Conv1D autoencoder", "N8": "L4 detector and threshold known",
             "R-SAVIOR": "L4 detector and threshold known", "N14": "L3 relations known",
             "R-Eslami": "L3 relations known", "N7": "L2 related signals known", "N6": "L1 message layout",
             "[11]": "L0 no physics knowledge"}

def nid(s): return re.sub(r"[^a-z0-9]+", "_", s.lower()).strip("_")
nodes, edges = {}, []
def node(label, ft, src, **kw):
    i = nid(label); nodes.setdefault(i, dict(id=i, label=label, file_type=ft, source_file=src, source_location=None,
        source_url=None, captured_at=None, author=None, contributor=None, **kw)); return i
def edge(a, b, rel, src, conf="EXTRACTED", score=1.0, loc=None):
    edges.append(dict(source=a, target=b, relation=rel, confidence=conf, confidence_score=score,
                      source_file=src, source_location=loc, weight=1.0))

def cell(text, key):
    m = re.search(rf"^- {key}:\s*(.+)$", text, re.M); return m.group(1).strip() if m else None

for ref, (stem, plc, gaps, data, attacks, read) in P.items():
    src = str(NOTES / f"{stem}.md") if stem else str(NOTES / "_not_read_and_screen.md")
    text = Path(src).read_text(encoding="utf-8") if stem else ""
    title = (re.search(r"^# (.+)$", text, re.M).group(1) if stem else ref)
    p = node(f"{ref} {title.split(':',1)[-1].strip()}" if stem else f"{ref} (not read)", "paper", src,
             ref_id=ref, read_status=read, headline=cell(text, "headline_result"),
             what_we_take=cell(text, "what_we_take"), main_limit=cell(text, "main_limit"))
    edge(p, node(f"placement: {plc}", "concept", REASSESS), "uses_placement", src)
    for g in gaps if gaps != "none" else []:
        edge(p, node(GAPS[g], "rationale", REASSESS), "narrows_gap", src)
    for d in data: edge(p, node(f"data: {d}", "concept", src), "uses_data", src)
    for a in attacks: edge(p, node(f"attack: {a}", "concept", src), "studies_attack", src)
    if ref in PRECEDENT:
        edge(p, nid(PRECEDENT[ref]) if False else node(PRECEDENT[ref], "concept", REASSESS), "precedent_for", REASSESS, "INFERRED", 0.85)

proj = node("Project: where should physics go (X-CANIDS)", "rationale", REASSESS)
edge(proj, node("data: X-CANIDS", "concept", REASSESS), "uses_data", REASSESS)
for g in GAPS.values(): edge(proj, node(g, "rationale", REASSESS), "addresses_gap", REASSESS)
for d, plc in OURS.items():
    edge(proj, node(d, "concept", REASSESS), "compares", REASSESS)
    edge(nid(d), node(f"placement: {plc}", "concept", REASSESS), "uses_placement", REASSESS)
for lv, att in LEVELS.items():
    edge(node(lv, "concept", REASSESS), node(f"attack: {att}", "concept", REASSESS), "performs", REASSESS)
    edge(proj, nid(lv), "tests_attacker_level", REASSESS)
for m in ["metric: detection at frozen 99.9th pct budget", "metric: largest hidden attack size", "metric: false alarms per hour"]:
    edge(proj, node(m, "concept", REASSESS), "reports", REASSESS)
for r in ["N8", "R-SAVIOR"]:
    edge(nodes[[k for k, v in nodes.items() if v.get("ref_id") == r][0]]["id"], nid("metric: largest hidden attack size"), "precedent_for", REASSESS, "INFERRED", 0.85)
edge(nid("Gap D: attacker cost per placement"), nid("metric: largest hidden attack size"), "measured_by", REASSESS)
edge(nid("Gap C: consistent attacker on recorded CAN"), nid("attack: consistent group edit"), "concerns", REASSESS)

OUT.write_text(json.dumps(dict(nodes=list(nodes.values()), edges=edges, hyperedges=[], input_tokens=0, output_tokens=0),
                          indent=1, ensure_ascii=False), encoding="utf-8")
print(len(nodes), "nodes", len(edges), "edges")
