"""Offline checks on the committed data/<city>/crime.json.

Expected figures are NCRB's own "TOTAL CITIES" rows: Table 3B.1 (totals) and
Tables 3B.2 / 1B.4 (offences), Crime in India 2022, 2023, 2024, Volume I.
"""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from atma_bala_pipeline.ingest.ncrb_headwise import HEAD_META, METRO_SLUGS
from atma_bala_pipeline.models import CrimeData

DATA = Path(__file__).resolve().parents[2] / "data"
CITIES = {
    s: CrimeData(**json.loads((DATA / s / "crime.json").read_text())) for s in METRO_SLUGS
}
YEARS = ("2022", "2023", "2024")

TOTALS = {"2020": 35331, "2021": 43414, "2022": 48755, "2023": 51393, "2024": 50584}
HEADS = {  # offence: 2022, 2023, 2024
    "cruelty": (15877, 15813, 14376), "molestation": (3869, 4103, 4671),
    "kidnap_abduction": (9473, 10532, 10142), "rape": (3633, 3606, 3886),
    "pocso_girls": (6421, 7305, 7508), "trafficking": (303, 514, 480),
    "sexual_harassment": (2094, 2257, 1885), "stalking": (1786, 1976, 1729),
    "insult_modesty": (1718, 1667, 1670), "cyber": (340, 321, 390),
    "dowry_deaths": (381, 392, 341), "acid_attack": (25, 15, 12),
    "dowry_act": (1221, 1165, 1005),
}


def test_all_19_cities_present() -> None:
    found = {p.parent.name for p in DATA.glob("*/crime.json")}
    assert found == set(METRO_SLUGS) and len(found) == 19
    assert all(c.city == slug and c.years == [2020, 2021, 2022, 2023, 2024]
               for slug, c in CITIES.items())


@pytest.mark.parametrize("year", TOTALS)
def test_city_totals_add_up_to_ncrb(year: str) -> None:
    assert sum(c.totals[year] for c in CITIES.values()) == TOTALS[year]


@pytest.mark.parametrize("year", YEARS)
def test_offences_add_up_to_ncrb(year: str) -> None:
    for head, expected in HEADS.items():
        got = sum(i.cases for c in CITIES.values()
                  for i in c.heads.byYear[year].items if i.id == head)
        assert got == expected[YEARS.index(year)], head


def test_every_offence_every_year_with_type_scope() -> None:
    for c in CITIES.values():
        for y in YEARS:
            items = c.heads.byYear[y].items
            assert [i.id for i in items] == list(HEAD_META)
            assert {i.id for i in items if i.scope == "home"} == {
                "cruelty", "dowry_deaths", "dowry_act"}


def test_rates_match_cases_over_population() -> None:
    # NCRB divides by the unrounded population; we only have it to 0.1 lakh.
    for c in CITIES.values():
        for y, rate in c.ratePerLakh.items():
            low = c.totals[y] / (c.populationLakh + 0.05) - 0.05
            high = c.totals[y] / (c.populationLakh - 0.05) + 0.05
            assert low <= rate <= high, f"{c.city} {y}"
        assert set(c.chargesheetRate) == set(YEARS)
        assert all(0 <= v <= 100 for v in c.chargesheetRate.values())
