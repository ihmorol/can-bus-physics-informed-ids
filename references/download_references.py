"""Download the open-access copies of the papers this project cites.

Usage (from the repository root):  python -I references/download_references.py

PDFs go to references/pdf/, which Git ignores: the repository is public, so we
share links, not publishers' files. The script writes
references/pdf/download_log.csv with size, SHA-256 and outcome per file.
Closed-access papers are listed with status "closed": get them through the
UIU library. Downloaded files are data only; never run anything from them.
"""
import csv
import hashlib
import re
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "pdf"
UA = {"User-Agent": "Mozilla/5.0 (reference-downloader)"}

# (id, file stem, version we rely on, candidate URLs; the first that returns a PDF wins)
SOURCES = [
    ("[1]", "01_Jeong2024_X-CANIDS", "arXiv v3 (= accepted IEEE TVT)",
     ["https://arxiv.org/pdf/2303.12278v3"]),
    ("[2]", "02_opendbc_hyundai_2015_ccan", "DBC file (text)",
     ["https://raw.githubusercontent.com/commaai/opendbc/master/opendbc/dbc/hyundai_2015_ccan.dbc",
      "https://raw.githubusercontent.com/commaai/opendbc/master/hyundai_2015_ccan.dbc"]),
    ("[3]", "03_Rahman2026_digital-twin-IDS", "arXiv v1 (preprint)",
     ["https://arxiv.org/pdf/2608.17093v1"]),
    ("[4]", "04_Shahriar2023_CANShield", "arXiv v4",
     ["https://arxiv.org/pdf/2205.01306v4"]),
    ("N1", "N01_Kang2024_CANival", "published, CC BY (open in a browser; sites block scripts)",
     ["https://research-repository.uwa.edu.au/en/publications/b85813ab-80de-4d0f-976a-48ca7e50851a"]),
    ("N13", "N13_Seyedin2026_temporal-GNN", "closed", []),
    ("[7]", "07_Xue2022_SAID", "USENIX open access",
     ["https://www.usenix.org/system/files/sec22summer_xue.pdf"]),
    ("[8]", "08_Chen2024_CADD", "author copy (RAID 2024, CC BY)",
     ["https://rtcl.eecs.umich.edu/rtclweb/assets/publications/2024/raid24-chen.pdf"]),
    ("N2", "N02_BenOthmane2020_speed-rpm", "submitted version",
     ["https://www.osti.gov/servlets/purl/1971241",
      "https://dr.lib.iastate.edu/server/api/core/bitstreams/a5bb1dc2-99ce-4a4d-9688-d961e51f0235/content"]),
    ("[14]", "14_Wasicek2017_CAID", "author PDF",
     ["https://www.weimerskirch.org/files/WasicekEtAl_CAIDS.pdf"]),
    ("[13]", "13_Philip2026_PI-LSTM", "closed", []),  # IEEE Xplore; a licensed copy is kept locally only
    ("[15]", "15_Guo2021_EV-physics-features", "closed", []),
    ("[16]", "16_Vyas2023_PINN-platoon", "closed", []),
    ("N3", "N03_vanWyk2019_dissertation", "PhD dissertation; Ch. 1 = the T-ITS paper",
     ["https://trace.tennessee.edu/bitstreams/fdb0ad76-1569-4215-8175-589cbf585c7c/download"]),
    ("N4", "N04_Chahine2026_USAD-physics", "published, CC BY",
     ["https://mdpi-res.com/d_attachment/futureinternet/futureinternet-18-00308/article_deploy/futureinternet-18-00308.pdf",
      "https://www.mdpi.com/1999-5903/18/6/308/pdf"]),
    ("N5", "N05_Zideh2025_PI-CAE", "arXiv v1 (CC BY-NC-ND)",
     ["https://arxiv.org/pdf/2406.02927v1"]),
    ("N11", "N11_Hussain2026_PIWAD", "author-accepted, CC BY",
     ["https://ieeexplore.ieee.org/stampPDF/getPDF.jsp?tp=&arnumber=11743494"]),
    ("N6", "N06_Verma2024_ROAD", "published, CC BY",
     ["https://journals.plos.org/plosone/article/file?id=10.1371/journal.pone.0296879&type=printable"]),
    ("N7", "N07_Erba2020_constrained-concealment", "arXiv v3",
     ["https://arxiv.org/pdf/1907.07487v3"]),
    ("N8", "N08_Urbina2016_CPS-attack-detection", "author copy (NIST)",
     ["https://tsapps.nist.gov/publication/get_pdf.cfm?pub_id=921616"]),
    ("N12", "N12_MairajUdDin2026_stealthy-CAN", "arXiv v1 (preprint)",
     ["https://arxiv.org/pdf/2611.20293v1"]),
    ("N14", "N14_Pasqualetti2013_attack-detection", "arXiv v2 (Part I)",
     ["https://arxiv.org/pdf/1202.6144v2"]),
    ("N9", "N09_Rajapaksha2023_survey", "published (sites often block scripts)",
     ["https://dl.acm.org/doi/pdf/10.1145/3570954",
      "https://rgu-repository.worktribe.com/preview/1887297/RAJAPAKSHA%202023%20AI-based%20intrusion%20%28VOR%29.pdf"]),
    ("[11]", "11_Koscher2010_experimental-security", "author copy",
     ["https://www.autosec.org/pubs/cars-oakland2010.pdf"]),
    ("N10", "N10_Checkoway2011_attack-surfaces", "USENIX open access",
     ["https://www.usenix.org/legacy/event/sec11/tech/full_papers/Checkoway.pdf"]),
    # Reserve papers that fix a specific design choice in the implementation plan
    ("R-EVAD", "R_Guo2019_EVAD", "author copy",
     ["https://nsec.sjtu.edu.cn/publications/2019/Detecting%20Vehicle%20Anomaly%20in%20the%20Edge%20via%20Sensor%20Consistency%20And%20Frequency%20Characteristic.pdf"]),
    ("R-Xiang", "R_Xiang2026_alarm-events", "published, CC BY",
     ["https://mdpi-res.com/d_attachment/electronics/electronics-15-04865/article_deploy/electronics-15-04865.pdf"]),
    ("R-Eslami", "R_Eslami2026_covert-bicycle", "arXiv v1",
     ["https://arxiv.org/pdf/2604.15996v1"]),
    ("R-SAVIOR", "R_Quinonez2020_SAVIOR", "USENIX open access",
     ["https://www.usenix.org/system/files/sec20-quinonez.pdf"]),
    ("R-Lazeski", "R_Lazeski2026_shortcut-learning", "USENIX open access",
     ["https://www.usenix.org/system/files/vehiclesec26-lazeski.pdf"]),
]


def fetch(url):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read(), r.headers.get("Content-Type", "")


def pdf_link_in(html, base):
    for pat in (r'href="([^"]+viewcontent\.cgi[^"]+)"', r'href="([^"]+\.pdf[^"]*)"'):
        m = re.search(pat, html)
        if m:
            return urllib.request.urljoin(base, m.group(1).replace("&amp;", "&"))
    return None


def main():
    OUT.mkdir(exist_ok=True)
    rows = []
    for sid, stem, version, urls in SOURCES:
        ext = ".dbc" if sid == "[2]" else ".pdf"
        target = OUT / (stem + ext)
        status = "closed" if version == "closed" else "not found"
        used = ""
        if target.exists():
            status, used = "already present", ""
        elif sid == "[13]":
            local = ROOT / "ISI_2026_Princy.pdf"
            if local.exists():
                target.write_bytes(local.read_bytes())
                status, used = "copied", local.name
        for url in urls:
            if target.exists():
                break
            try:
                data, ctype = fetch(url)
                if ext == ".pdf" and not data.startswith(b"%PDF") and b"<html" in data[:3000].lower():
                    link = pdf_link_in(data.decode("utf-8", "replace"), url)
                    if link:
                        data, ctype = fetch(link)
                        url = link
                if ext == ".pdf" and not data.startswith(b"%PDF"):
                    status = "not a PDF (" + ctype.split(";")[0] + ")"
                    continue
                target.write_bytes(data)
                status, used = "ok", url
            except Exception as e:  # network errors are recorded, not fatal
                status = ("failed: " + type(e).__name__ + " " + str(getattr(e, "code", ""))).strip()
            time.sleep(1)
        have = target.exists()
        rows.append({
            "id": sid,
            "file": target.name if have else "",
            "version": version,
            "status": status,
            "source_url": used or (urls[0] if urls else ""),
            "bytes": target.stat().st_size if have else "",
            "sha256": hashlib.sha256(target.read_bytes()).hexdigest() if have else "",
        })
        print(f"{sid:10} {status:30} {target.name if have else ''}")
    with open(OUT / "download_log.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0]))
        w.writeheader()
        w.writerows(rows)
    return 0


if __name__ == "__main__":
    sys.exit(main())
