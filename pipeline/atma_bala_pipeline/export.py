"""Export the SQLite source of truth to committed per-city crime.json in ../data/.
The static web app reads these files; there is no runtime DB. Places files are
built by places.py and are never written here."""

from __future__ import annotations

import json
import sqlite3
from datetime import date
from pathlib import Path

from .db import PIPELINE_DIR

DATA_DIR = PIPELINE_DIR.parent / "data"
def export_crime(conn: sqlite3.Connection) -> dict:
    """Write per-city crime.json (real NCRB totals + rate + per-head split) + cities.json.

    Data-integrity rules baked in here:
      * rate/lakh is NCRB's published figure where a volume prints it (2022-2024),
        else cases / 2011 female population. Base stays 2011.
      * charge-sheet is emitted ONLY for the years NCRB actually publishes it; missing
        years are simply absent (the UI shows "not available", never a copied value).
      * the per-head split (crime_stat) is emitted per year it exists; "Other offences"
        is the PRINCIPAL-OFFENCE remainder = city total - sum(listed heads), which is
        real (NCRB counts one head per FIR). A head we have no value for is omitted from
        `items` here only if truly absent; the UI marks such heads "not available".
    """
    POP_NOTE = (
        "Rate = reported cases per 1,00,000 women, on the Census-2011 female population. "
        "2022 to 2024 rates are NCRB's published figures. 2020 and 2021 are worked out from "
        "NCRB's case counts and its rounded population figure. NCRB still uses the 2011 "
        "population, so a city that has grown since then would show a lower rate on today's."
    )
    SOURCE = ("NCRB Crime in India, Volume I, Table 3B.1 (2022, 2023 and 2024): metro-city "
              "totals, rate and charge-sheeting rate. ncrb.gov.in")
    HEAD_SOURCE = ("NCRB Crime in India, Volume I: Table 3B.2 (2022 to 2024) and Table 1B.4 "
                   "(2022 and 2023), metropolitan cities.")
    REGIME = ("2022 and 2023 use IPC sections. 2024 also includes the new BNS sections (in "
              "force from 1 July 2024). We map both to one set of names. Offences not listed "
              "here are in 'Other offences'.")
    SCOPE_NOTE = ("These groups are by type of offence. NCRB does not record where it "
                  "happened.")
    PRINCIPAL = ("NCRB counts each FIR once, under the offence with the highest punishment. "
                 "So the listed offences plus 'Other offences' equal the city total.")
    last_reviewed = date.today().isoformat()

    head_meta = {r["id"]: r for r in conn.execute("SELECT * FROM crime_head")}

    cities = conn.execute(
        "SELECT DISTINCT c.id, c.name, c.is_live,"
        " (SELECT s.name FROM state s WHERE s.id=c.state_id) state"
        " FROM city c JOIN crime_city_year y ON y.city_id=c.id ORDER BY c.name"
    ).fetchall()

    index = []
    written = 0
    for c in cities:
        rows = conn.execute(
            "SELECT year, cases, population_lakh, rate_per_lakh, chargesheet_rate"
            " FROM crime_city_year WHERE city_id=? ORDER BY year", (c["id"],)
        ).fetchall()
        if not rows:
            continue
        pop = next((r["population_lakh"] for r in rows if r["population_lakh"]), None)
        totals = {str(r["year"]): r["cases"] for r in rows}
        rate = {str(r["year"]): r["rate_per_lakh"] for r in rows}
        cs = {str(r["year"]): r["chargesheet_rate"] for r in rows if r["chargesheet_rate"] is not None}

        # Per-head split per year, from crime_stat (measure='cases').
        by_year: dict[str, dict] = {}
        for r in conn.execute(
            "SELECT year, head_id, value FROM crime_stat WHERE city_id=? AND measure='cases'",
            (c["id"],),
        ):
            by_year.setdefault(str(r["year"]), {})[r["head_id"]] = int(r["value"])
        heads_by_year = {}
        for y, hmap in by_year.items():
            items = [{"id": hid, "name": head_meta[hid]["display_name"],
                      # offence TYPE, never a place
                      "scope": "home" if head_meta[hid]["scope"] == "domestic" else "other",
                      "isChild": bool(head_meta[hid]["is_child"]), "cases": v}
                     for hid, v in sorted(hmap.items(),
                                          key=lambda kv: head_meta[kv[0]]["display_order"])]
            total_y = totals.get(y)
            other = (total_y - sum(hmap.values())) if total_y is not None else None
            heads_by_year[y] = {"total": total_y, "items": items, "otherCases": other}

        payload = {
            "city": c["id"], "cityName": c["name"], "state": c["state"] or "",
            "years": [r["year"] for r in rows],
            "totals": totals,
            "populationLakh": pop, "populationBaseYear": 2011,
            "ratePerLakh": rate,
            "chargesheetRate": cs,
            "populationBaseNote": POP_NOTE,
            "source": SOURCE,
            "lastUpdated": "NCRB Crime in India 2024",
            "lastReviewed": last_reviewed,
            "heads": {
                "unit": "cases", "source": HEAD_SOURCE, "regimeNote": REGIME,
                "scopeNote": SCOPE_NOTE, "principalOffenceNote": PRINCIPAL,
                "availableYears": sorted(int(y) for y in heads_by_year),
                "byYear": heads_by_year,
            },
        }
        out = DATA_DIR / c["id"]
        out.mkdir(parents=True, exist_ok=True)
        (out / "crime.json").write_text(json.dumps(payload, ensure_ascii=False, indent=1))
        written += 1
        has_help = (DATA_DIR / c["id"] / "places.json").exists()
        index.append({"id": c["id"], "name": c["name"], "state": c["state"] or "",
                      "isLive": bool(c["is_live"]), "hasCrime": True, "hasHelp": has_help})

    (DATA_DIR / "shared").mkdir(parents=True, exist_ok=True)
    (DATA_DIR / "shared" / "cities.json").write_text(json.dumps(
        {"cities": index, "comingSoon": False,
         "note": "Crime data (NCRB) available for all listed metros; Get-help map currently Bengaluru only."},
        ensure_ascii=False, indent=1))
    return {"cities": written}


def verify(conn: sqlite3.Connection) -> list[str]:
    """Assert the review trail: nothing user-facing ships without provenance."""
    problems: list[str] = []
    checks = [
        ("station", "last_verified", "source_id"),
        ("helpline", "last_verified", "source_id"),
        ("legal_claim", "last_reviewed", "source_id"),
        ("form_outcome", "last_reviewed", None),
        ("crime_stat", None, "source_id"),
    ]
    for table, date_col, src_col in checks:
        conds = []
        if date_col:
            conds.append(f"({date_col} IS NULL OR {date_col}='')")
        if src_col:
            conds.append(f"{src_col} IS NULL")
        if not conds:
            continue
        n = conn.execute(
            f"SELECT COUNT(*) c FROM {table} WHERE {' OR '.join(conds)}"
        ).fetchone()["c"]
        if n:
            problems.append(f"{table}: {n} row(s) missing source/review date")
    return problems
