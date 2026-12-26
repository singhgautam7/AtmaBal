"""Pydantic models mirroring the committed JSON shapes and validating rows
before they enter SQLite. A row that fails validation fails the build — it is
never silently dropped (specs/data-pipeline.md).

Keep these in lock-step with apps/web/src/data/types.ts.
"""

from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field, model_validator

Scope = Literal["home", "other"]  # offence type, never a place


class CrimeHeadItem(BaseModel):
    id: str
    name: str
    scope: Scope
    isChild: bool
    cases: Optional[int] = Field(ge=0)  # None = not published; never a zero


class CrimeHeadYear(BaseModel):
    total: int = Field(ge=0)
    items: list[CrimeHeadItem]
    otherCases: int = Field(ge=0)

    @model_validator(mode="after")
    def sums(self) -> "CrimeHeadYear":
        if sum(i.cases or 0 for i in self.items) + self.otherCases != self.total:
            raise ValueError("heads + other must equal the total")
        return self


class CrimeHeads(BaseModel):
    unit: str
    source: str
    regimeNote: str
    scopeNote: str
    principalOffenceNote: str
    availableYears: list[int]
    byYear: dict[str, CrimeHeadYear]


class CrimeData(BaseModel):
    city: str
    cityName: str
    state: str
    years: list[int]
    totals: dict[str, int]
    populationLakh: float = Field(gt=0)
    populationBaseYear: int
    ratePerLakh: dict[str, float]
    chargesheetRate: dict[str, float]
    populationBaseNote: str
    source: str
    lastUpdated: str
    lastReviewed: str
    heads: CrimeHeads

    @model_validator(mode="after")
    def aligned(self) -> "CrimeData":
        years = {str(y) for y in self.years}
        if set(self.totals) != years or set(self.ratePerLakh) != years:
            raise ValueError("totals and ratePerLakh must cover every year")
        for y, h in self.heads.byYear.items():
            if h.total != self.totals[y]:
                raise ValueError(f"{y}: head total differs from city total")
        if sorted(map(int, self.heads.byYear)) != self.heads.availableYears:
            raise ValueError("availableYears must match byYear")
        return self
