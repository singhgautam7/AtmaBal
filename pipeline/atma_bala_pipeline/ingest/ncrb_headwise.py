"""NCRB "Crime in India" per-offence ingestion for the 19 metropolitan cities.

Source: the official Volume I PDFs on ncrb.mha.gov.in (2022, 2023, 2024).

  * Table 3B.2 (crimes against women, offence-wise, metros). 2022 and 2023 use
    the IPC layout, 2024 uses the BNS layout.
  * Table 1B.4 (IPC crimes, offence-wise, metros), 2022 and 2023 only. 3B.2
    prints a single IPC 354 figure that includes sexual harassment (354A) and
    stalking (354D). 2024 (BNS) prints them separately. 1B.4 gives the same
    split for 2022/2023, so the three years mean the same thing per head.

Columns are addressed by NCRB's own printed column number ([105] etc.), never by
position, and every column is checked against NCRB's "TOTAL CITIES" row.
Anything not listed here stays in "Other offences" (export computes it).

Run: `uv run atmabal ingest-ncrb-metros` then `ingest-ncrb-headwise`.
"""

from __future__ import annotations

import io
import re
import sqlite3
from datetime import date
from functools import lru_cache
from pathlib import Path

import httpx

BASE = "https://www.ncrb.mha.gov.in/uploads/"
VOLUMES = {
    2022: BASE + "nationalcrimerecordsbureau/custom/1701607577CrimeinIndia2022Book1.pdf",
    2023: BASE + "files/1CrimeinIndia2023PartI.pdf",
    2024: BASE + "files/11CrimeinIndia2024-VolumeI.pdf",
}

# Rows 1..19 of every metro table, in NCRB's fixed order.
METRO_SLUGS = ["ahmedabad", "bengaluru", "chennai", "coimbatore", "delhi", "ghaziabad",
               "hyderabad", "indore", "jaipur", "kanpur", "kochi", "kolkata", "kozhikode",
               "lucknow", "mumbai", "nagpur", "patna", "pune", "surat"]

# id -> (display, category, db scope, is_child). Order = display order.
HEAD_META = {
    "cruelty": ("Cruelty by husband or relatives", "cruelty_domestic", "domestic", 0),
    "molestation": ("Assault to outrage modesty", "assault_modesty", "public_space", 0),
    "kidnap_abduction": ("Kidnapping & abduction of women", "kidnap_abduction", "either", 0),
    "rape": ("Rape", "sexual_assault", "either", 0),
    "pocso_girls": ("POCSO (girls under 18)", "sexual_assault", "either", 1),
    "trafficking": ("Immoral traffic (ITPA)", "trafficking", "either", 0),
    "sexual_harassment": ("Sexual harassment", "harassment", "public_space", 0),
    "stalking": ("Stalking", "harassment", "public_space", 0),
    "insult_modesty": ("Insult to modesty of women", "assault_modesty", "public_space", 0),
    "cyber": ("Cyber crimes against women", "cyber", "either", 0),
    "dowry_deaths": ("Dowry deaths", "dowry", "domestic", 0),
    "acid_attack": ("Acid attack", "acid_attack", "public_space", 0),
    "dowry_act": ("Dowry Prohibition Act", "dowry", "domestic", 0),
}

# 0-based PDF page ranges and NCRB column numbers (the "cases" column).
_IPC = {"pages": range(317, 333), "total": 162, "cols": {
    "cruelty": 21, "kidnap_abduction": 24, "rape": 63, "pocso_girls": 135, "trafficking": 105,
    "insult_modesty": 90, "cyber": 126, "dowry_deaths": 6, "acid_attack": 15,
    "dowry_act": 102}}
_IPC_354_TOTAL = 81
_1B4 = {"pages": range(131, 135), "cols": {"molestation": 102, "sexual_harassment": 105,
                                          "stalking": 126}, "rest": (120, 123)}
_BNS = {"pages": range(399, 427), "total": 282, "cols": {
    "cruelty": 140, "molestation": 45, "kidnap_abduction": 195, "rape": 5, "pocso_girls": 258,
    "trafficking": 231, "sexual_harassment": 60, "stalking": 105, "insult_modesty": 125,
    "cyber": 252, "dowry_deaths": 135, "acid_attack": 185, "dowry_act": 228}}


@lru_cache(maxsize=3)
def open_volume(year: int, pdf_dir: Path | None = None):
    """Open a volume from `pdf_dir/<year>.pdf` if given, else download it."""
    import pdfplumber

    if pdf_dir:
        return pdfplumber.open(pdf_dir / f"{year}.pdf")
    r = httpx.get(VOLUMES[year], timeout=600, follow_redirects=True)
    r.raise_for_status()
    return pdfplumber.open(io.BytesIO(r.content))


def table_rows(text: str) -> tuple[dict[int, list[float]], list[float]]:
    """City rows 1..19 and the TOTAL CITIES row of one metro-table page."""
    rows: dict[int, list[float]] = {}
    total: list[float] = []
    for line in text.splitlines():
        m = re.match(r"^(\d{1,2}) (?:Delhi City )?((?:\d+(?:\.\d+)? ?)+)$", line.strip())
        if m and 1 <= int(m[1]) <= 19:
            rows[int(m[1])] = [float(x) for x in m[2].split()]
        elif line.startswith("TOTAL CITIES"):
            total = [float(x) for x in line.split()[2:]]
    if len(rows) != 19 or not total:
        raise ValueError(f"metro table: found {len(rows)} city rows, total={bool(total)}")
    return rows, total


def _columns(pdf, pages, wanted: set[int]) -> dict[int, list[int]]:
    out: dict[int, list[int]] = {}
    for p in pages:
        text = pdf.pages[p].extract_text() or ""
        header = next((ln for ln in text.splitlines() if ln.startswith("[1] [2]")), None)
        if header is None:
            continue
        nums = [int(n.strip("[]")) for n in header.split()[2:]]
        hits = wanted.intersection(nums) - out.keys()
        if not hits:
            continue
        rows, total = table_rows(text)
        for n in hits:
            i = nums.index(n)  # first occurrence (2024 repeats 252-254)
            vals = [int(rows[s][i]) for s in range(1, 20)]
            if sum(vals) != int(total[i]):
                raise ValueError(f"page {p} col {n}: {sum(vals)} != TOTAL CITIES {total[i]}")
            out[n] = vals
    if wanted - out.keys():
        raise ValueError(f"columns not found: {sorted(wanted - out.keys())}")
    return out


def fetch_year(year: int, pdf_dir: Path | None = None) -> dict[str, dict[str, int]]:
    pdf = open_volume(year, pdf_dir)
    cfg = _BNS if year == 2024 else _IPC
    wanted = set(cfg["cols"].values()) | {cfg["total"]}
    if year != 2024:
        wanted.add(_IPC_354_TOTAL)
    t = _columns(pdf, cfg["pages"], wanted)
    heads = {h: t[n] for h, n in cfg["cols"].items()}
    if year != 2024:
        sub = _columns(pdf, _1B4["pages"], set(_1B4["cols"].values()) | set(_1B4["rest"]))
        parts = [sub[n] for n in (*_1B4["cols"].values(), *_1B4["rest"])]
        if [sum(c) for c in zip(*parts)] != t[_IPC_354_TOTAL]:
            raise ValueError(f"{year}: 1B.4 sec. 354 parts do not add up to 3B.2 col 81")
        heads |= {h: sub[n] for h, n in _1B4["cols"].items()}
    for i, slug in enumerate(METRO_SLUGS):
        if sum(v[i] for v in heads.values()) > t[cfg["total"]][i]:
            raise ValueError(f"{year} {slug}: listed heads exceed the city total")
    return {slug: {h: v[i] for h, v in heads.items()} for i, slug in enumerate(METRO_SLUGS)}


def ingest(conn: sqlite3.Connection, pdf_dir: Path | None = None) -> dict:
    from ..db import upsert_source
    today = date.today().isoformat()
    total_rows = 0
    for order, (hid, (disp, cat, scope, child)) in enumerate(HEAD_META.items()):
        conn.execute(
            "INSERT OR REPLACE INTO crime_head(id,display_name,category,scope,is_child,display_order)"
            " VALUES (?,?,?,?,?,?)", (hid, disp, cat, scope, child, order))
    for year, url in VOLUMES.items():
        src = upsert_source(conn, kind="ncrb",
                            title=f"NCRB Crime in India {year}, Volume I, Tables 3B.2 and 1B.4",
                            url=url, retrieved_on=today)
        by_city = fetch_year(year, pdf_dir)
        for slug, heads in by_city.items():
            for hid, cases in heads.items():
                conn.execute(
                    "INSERT OR REPLACE INTO crime_stat"
                    "(city_id,year,head_id,measure,value,original_head_label,is_computed,source_id)"
                    " VALUES (?,?,?,?,?,?,0,?)",
                    (slug, year, hid, "cases", float(cases), "BNS" if year == 2024 else "IPC", src))
                total_rows += 1
        conn.execute("INSERT INTO ingest_log(dataset,year,source_id,status,rows_ingested,fetched_at)"
                     " VALUES ('ncrb_headwise',?,?,?,?,?)",
                     (year, src, "success", sum(map(len, by_city.values())), today))
    conn.commit()
    return {"status": "success", "years": list(VOLUMES), "rows": total_rows}
