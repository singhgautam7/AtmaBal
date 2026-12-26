# `data/`: committed, generated per-city JSON

Output of `pipeline/`. The web app reads these files at build time. Committing them means a bad
parse shows up as a reviewable git diff.

| file | contents |
|------|----------|
| `<city>/crime.json` | NCRB "Crime in India": totals 2020 to 2024, rate, charge-sheet rate, and the split by offence for 2022 to 2024. `scope` is `home` (by husband or relatives, dowry) or `other`; it is not a place |
| `<city>/places.json` | police, women's police, One Stop Centres, hospitals, washrooms, pharmacies. `status: verified` was matched to an official page; `community` comes from OpenStreetMap (ODbL) and is unchecked |
| `bengaluru/justice.json` | what happens after, Karnataka, NCRB 2023 |
| `shared/cities.json` | city list and map centres |
| `shared/places-meta.json` | coverage of each city (`verified` or `basic`) and counts |

Official facts typed by hand, each with its source and date: `pipeline/official/*.json`.
Research and corrections: `specs/v2-data-review.md`.
