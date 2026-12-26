"""NCRB "Crime in India" metro-city totals, crimes against women (Table 3B.1).

Read from the official Volume I PDFs (see ncrb_headwise.VOLUMES). The 2022
volume gives 2020-2022 case counts, the 2024 volume 2022-2024. Each volume
publishes the rate and chargesheeting rate for its own year only; 2020 and 2021
rates are worked out here from cases / NCRB's (rounded) 2011 population.

Run: `uv run atmabal ingest-ncrb-metros`.
"""

from __future__ import annotations

import sqlite3
from datetime import date
from pathlib import Path

from .ncrb_headwise import METRO_SLUGS, VOLUMES, open_volume, table_rows

_PAGE = {2022: 316, 2023: 316, 2024: 398}  # 0-based PDF page of Table 3B.1

STATES = {
    "Gujarat": ["ahmedabad", "surat"], "Karnataka": ["bengaluru"],
    "Tamil Nadu": ["chennai", "coimbatore"], "Delhi (NCT)": ["delhi"],
    "Uttar Pradesh": ["ghaziabad", "kanpur", "lucknow"], "Telangana": ["hyderabad"],
    "Madhya Pradesh": ["indore"], "Rajasthan": ["jaipur"], "Kerala": ["kochi", "kozhikode"],
    "West Bengal": ["kolkata"], "Maharashtra": ["mumbai", "nagpur", "pune"], "Bihar": ["patna"],
}
STATE_OF = {slug: state for state, slugs in STATES.items() for slug in slugs}


def fetch_metros(pdf_dir: Path | None = None) -> dict[str, dict]:
    """{slug: {totals:{year:int}, pop, rate:{year:float}, cs:{year:float}}}."""
    cities = {s: {"totals": {}, "pop": None, "rate": {}, "cs": {}} for s in METRO_SLUGS}
    for year in (2022, 2023, 2024):
        rows, total = table_rows(open_volume(year, pdf_dir).pages[_PAGE[year]].extract_text())
        for j in range(3):
            if sum(rows[s][j] for s in range(1, 20)) != total[j]:
                raise ValueError(f"{year} 3B.1: column {j} does not add up to TOTAL CITIES")
        for i, slug in enumerate(METRO_SLUGS):
            *counts, pop, rate, cs = rows[i + 1]
            c = cities[slug]
            for y, n in zip(range(year - 2, year + 1), counts):
                c["totals"][y] = int(n)  # later volumes win (no revisions seen so far)
            c["pop"], c["rate"][year], c["cs"][year] = pop, rate, cs
    for c in cities.values():
        for y, n in c["totals"].items():
            c["rate"].setdefault(y, round(n / c["pop"], 1))
    return cities


def ingest(conn: sqlite3.Connection, pdf_dir: Path | None = None) -> dict:
    from ..db import upsert_source

    today = date.today().isoformat()
    cities = fetch_metros(pdf_dir)
    src = upsert_source(conn, kind="ncrb",
                        title="NCRB Crime in India 2022-2024, Volume I, Table 3B.1",
                        url=VOLUMES[2024], retrieved_on=today)
    n = 0
    for slug, c in cities.items():
        state = STATE_OF[slug]
        state_id = state.lower().replace(" ", "-")
        conn.execute("INSERT OR IGNORE INTO state(id,name) VALUES (?,?)", (state_id, state))
        conn.execute("INSERT OR IGNORE INTO city(id,state_id,name,is_live) VALUES (?,?,?,?)",
                     (slug, state_id, slug.title(), 1 if slug == "bengaluru" else 0))
        for year, cases in sorted(c["totals"].items()):
            conn.execute(
                "INSERT OR REPLACE INTO crime_city_year"
                "(city_id,year,cases,population_lakh,rate_per_lakh,chargesheet_rate,source_id)"
                " VALUES (?,?,?,?,?,?,?)",
                (slug, year, cases, c["pop"], c["rate"][year], c["cs"].get(year), src))
            n += 1
    conn.execute("INSERT INTO ingest_log(dataset,source_id,status,rows_ingested,fetched_at)"
                 " VALUES ('ncrb_metros',?,?,?,?)", (src, "success", n, today))
    conn.commit()
    return {"status": "success", "cities": len(cities), "rows": n}
