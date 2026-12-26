"""Pipeline tests: models validate the committed JSON, and migrations build the
schema. Run with `uv run pytest`."""

from __future__ import annotations

import json
import sqlite3
from pathlib import Path

from atma_bala_pipeline import db as dbmod
from atma_bala_pipeline.models import CrimeData

REPO = Path(__file__).resolve().parents[2]
DATA = REPO / "data" / "bengaluru"


def test_crime_json_validates() -> None:
    data = json.loads((DATA / "crime.json").read_text())
    model = CrimeData(**data)
    # Sums and year alignment are enforced by the model.
    assert model.heads.availableYears == [2022, 2023, 2024]


def test_migrations_build_schema(tmp_path: Path) -> None:
    conn = sqlite3.connect(tmp_path / "t.db")
    conn.row_factory = sqlite3.Row
    ran = dbmod.migrate(conn)
    assert ran, "expected at least one migration to apply"
    tables = {r["name"] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    for expected in ("state", "city", "crime_stat", "station", "helpline", "ingest_log", "source"):
        assert expected in tables


def test_migrations_are_idempotent(tmp_path: Path) -> None:
    conn = sqlite3.connect(tmp_path / "t.db")
    conn.row_factory = sqlite3.Row
    dbmod.migrate(conn)
    assert dbmod.migrate(conn) == []  # nothing new the second time
