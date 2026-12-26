# Atma Bal (आत्मबल)

> "Inner strength; the courage to stand for yourself."

[Live link](http://atmabal.in/)

A calm help site for women in India: what to do when she feels unsafe, period and
body help, guided breathing, her rights in plain language, the nearest help on a
map, and what reported-crime numbers do and do not say. **Motivator, not shelter.**
19 cities. English and 12 machine-translated Indian languages, each page marked until a person checks it.

This is **not** an SOS or live-tracking app. See [`CLAUDE.md`](CLAUDE.md) and
[`specs/`](specs/) for the full scope and the safety-critical principles.

## Architecture in one line

A **statically exported** Next.js site. There is **no runtime backend and no
database in production** — a build-time SQLite source of truth exports per-city
JSON that the static site reads. "We store nothing" is therefore an architectural
fact, not a promise: nothing you do in the app is transmitted or stored.

## Repository layout

```
atmabal/
├─ apps/web/        Next.js (App Router) + TypeScript + Tailwind — the site
├─ data/            committed per-city JSON, consumed by the web app
├─ pipeline/        Python (uv): SQLite source of truth, official place lists, JSON exporters
├─ specs/           the definitive scope + safety rules
├─ design.md        design system + data-legibility rules
└─ design-assets/   local-only design references (gitignored)
```

## Getting started

```bash
bun install
bun run dev      # http://localhost:3000  → redirects to /en
```

Other scripts:

```bash
bun run build      # static export to apps/web/out
bun run lint
bun run typecheck
bun run test       # Vitest (unit)
bun run e2e        # Playwright, on the last static export
bun run i18n:check # text files: missing keys, broken placeholders
bun run check:links # opens every source link once, by hand
```

## Safety-critical invariants (do not break)

- No server-side storage of anything a user does; no analytics on behaviour.
- The options form is 100% client-side.
- No legal fact ships without a source + review date.
- No red "danger" maps, no single per-area safety score.
- Get help now on every page.
- Location is read once, after a tap, and never leaves the device unless she sends it.
- Safety-critical pages work offline.

See [`CLAUDE.md`](CLAUDE.md) for the complete list.
