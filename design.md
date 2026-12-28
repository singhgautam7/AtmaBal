# design.md — Design system & data legibility

> The UI is how people get in; the honest, maintained data is what keeps the site
> alive and trustworthy. Modern design is necessary but it is the *copyable*
> part — do not let polish paper over the interpretation rules below.

## v3 comes first, then v2

The v3 handoff in `specs/design/atma-bal-v3-visual-handoff/` (pictures, shorter
pages) comes first. Where it says nothing, the v2 handoff in
`specs/design/atma-bal-v2-handoff/` (`HANDOFF.md`, `COPY.md`, screenshots, motion
files) is the source of truth for look, words and motion. Safety rules in
`CLAUDE.md` win over both (`specs/v3-decisions.md`). Where the older sections
below differ, the handoffs win. In short:

- Tokens: `apps/web/src/styles/tokens.css`, light and dark. No raw colours in components.
- Home leads with "What do you need right now?". The crime page is "View crime stats", not the lead, and opens on "Before you look".
- One header everywhere. Phones: a 63 px row that stays on top with menu, flame, name and a dark "Get help now" pill; language, search and theme are in the menu. Malayalam, Telugu, Tamil and Kannada leave the name out. Desktop: one floating row with the name, the navigation pill (four pages, search, theme, globe and language) and the same pill at the end. No floating corner button. No pill on "I feel unsafe". Light is the default theme, whatever the device uses.
- "Take a moment" (grounding) is now **Calm**, with a full-screen breathing player.
- Offences are grouped as "By husband or family" and "All other types", never "public" and "domestic".
- Health, Calm, Near me and numbers pages have real titles. Sensitive pages keep a neutral title.

### Motion

Short, once, never looping, `transform` and `opacity` only. Same feel as Kuber web.

| What | Motion |
|---|---|
| Any link is tapped | At once: a line along the top, the tab lit. After 90 ms the page's outline covers the old page until the new one is ready (`layout/nav-loading.tsx`) |
| City list and calendar (`ui/pop-sheet.tsx`) | Phones: slides up from the bottom, 260 ms, `cubic-bezier(.22,1,.36,1)`. Wide screens: a panel fades in under its button |
| Next step in a form, menu, sheet, toast, and content that changes after a choice (city, year, filter, phase, size, results, language list, breathing screen) | `.rise`: fade in and up 8 px, 260 ms, `cubic-bezier(0.2, 0, 0, 1)`. Page text never waits: it is visible on first paint |
| Six teaching pictures (first pad, no pad, front to back, pad dials, FIR sheet, refused path) | once, when half in view, with "Play again"; no loop, no sound (`styles/motion.css`, `ui/play-once.tsx`). With reduced motion, without JavaScript and in print only the finished still picture shows |
| Fold opens | height, 260 ms, where the browser supports it |
| Choice, chip or tile picked | colour only, 150 ms |
| Theme switch | one 240 ms cross-fade of the page |
| Press, map sheet, cycle ring, breathing | as in `HANDOFF.md` section 8 |

No motion on the menu, the emergency card or "I feel unsafe" (class `still`). With
reduced motion nothing moves.

## Design references

Before building UI, check **``design-assets/``** (placeholder — the owner will
drop mockups / Figma export / brand tokens there). If present, it is the source
of truth for visual design and you derive the Tailwind theme from it. If empty,
build against this document and keep everything cleanly themeable via centralized
tokens, so reconciliation later is cheap. Never scatter raw colors/spacing across
components.

## Brand & voice
- **Name:** Atm Bala (आत्मबल / ಆತ್ಮಬಲ) — "inner strength; the courage to stand
  for yourself." The hero section explains the meaning and the intent: this is a
  tool to help her stand for herself, **motivator not shelter**.
- **Say plainly it's for women — on the hero.** The hero must state this is a
  place for women in India. Naming the audience is safe on a marketing hero and
  builds trust.
- **But keep the plumbing discreet (safety).** Being obviously a
  women's-crime-and-safety tool is itself a risk on a monitored device. So:
  neutral `<title>`, neutral favicon, neutral URL/share preview — nothing in the
  browser chrome that flags the subject to someone looking over her shoulder or
  through her history.
- **Scope, not identity: multi-city from the start.** Bengaluru is the launch
  city, not the brand. Include a **city selector** (Bengaluru live; others
  "coming soon") and copy like "starting with Bengaluru."
- **Tone:** calm, capable, respectful, non-alarmist. Never fear-mongering
  (fear-based safety UI is exactly what we're improving on), never
  condescending.

## The single most important rule: lead with a sentence, not a chart
Every data view **opens with one plain-language sentence**; the chart sits
underneath as supporting evidence. Most people never decode a chart; nearly
everyone reads one sentence.

> e.g. "Reported harassment in public spaces in Bengaluru rose ~18% from 2019 to
> 2024, while overall reporting also increased — so part of this reflects more
> women coming forward, not only more incidents."

## Crime view = an analytics dashboard
Treat this page like a real analytics platform, not a single chart.
- **Design to the real NCRB structure.** Chapter 3B is metro-city level, so
  Bengaluru is covered, across multiple years. Each crime head carries THREE
  measures — **cases registered, number of victims, rate per lakh women** — so
  charts must offer a **measure toggle** between the three. Rate is the honest
  cross-year comparison.
- **Crime heads (rape IS included — do not omit sexual violence):** rape,
  molestation (assault/outrage of modesty), insult to modesty, kidnapping &
  abduction, cruelty by husband/relatives (498A), dowry deaths, acid attack &
  attempt, abetment to suicide, trafficking, cyber crimes against women,
  POCSO/child rape, immoral traffic, dowry prohibition. Heads sparse at city
  level should degrade gracefully, not render empty charts.
- **Lands on the FULL dashboard** — all charts visible at once, with a
  plain-language headline sentence at the top summarising the key trend.
- **Multiple chart types:** line (trends over time), bar/grouped bar (year or
  category comparison), pie or stacked bar (composition/share by crime head),
  plus "big number" stat cards (total, rate, YoY change, most-common head).
- **Multiple years:** include a year slider / range selector so the whole
  dashboard moves across all available years, not just the latest.
- **Multiple filters** across the top: crime head/category (multi-select), year
  range, and a **Public spaces / Domestic / All** filter that **defaults to
  All** — this is now just ONE filter among several, NOT the top-level frame.
  (Keep it because it stops the travel use-case from being swamped by
  domestic-cruelty cases, which are ~42% of the total — but it no longer
  dominates the page.)
- **The "what happens after / justice" data is a SECTION of this dashboard**
  (chargesheeting, conviction vs acquittal, pending trial), framed as system
  accountability, city figures provisional (see below).
- Every chart carries the reporting caveat. Colour-blind-safe; legible at 360px;
  no red heat-maps; no city-vs-city comparison; no single "safety score".
- **Transparency (trust):** dashboard footer cites the **data source** (NCRB
  "Crime in India" + Bengaluru city police open data) with a **"Data last
  updated: <month year>"** date; a one-line **"how to read this"** note; a
  plain-language **Methodology** link (crime-head mapping + population base); and
  a small per-chart **download/share** affordance so figures can be cited.

## The "what happens after" panel (justice / disposal) — v1
NCRB disposal tables let us show not just how many cases are filed but what
filing leads to: chargesheeting rate, **conviction vs acquittal**, cases pending
investigation, cases pending trial. (Karnataka 2023: ~92% of disposed cases
ended in acquittal; tens of thousands pending trial.)
- **Framing is everything:** present as **system accountability** — "this is how
  the system is performing, which is why steps like preserving evidence and
  getting legal aid matter" — NEVER as "don't bother reporting." It's an argument
  for support, not for silence.
- **Granularity caveat:** conviction/pendency is cleanest at STATE level. Whether
  NCRB breaks it to Bengaluru-city per-category must be verified at parse time;
  until then, label city-level disposal figures **provisional** and fall back to
  Karnataka-state framing where city data isn't available.

## Data-legibility rules (non-negotiable — tie to `data-pipeline.md`)
1. **No red danger maps.** No choropleth painting wards red; no single "safety
   score" per area. These trigger both the stigma trap and the reporting-bias
   trap. Use **trend direction** and **comparison-to-average** instead of an
   absolute heat scale.
2. **Always show an anchor.** Every number sits next to a reference: this area vs
   city average, or this year vs 5-year trend. A bare number is meaningless to a
   non-specialist.
3. **Reporting caveat inline**, right next to the number — not in a footer.
4. **Public-space vs domestic kept visually separate.** Travel view defaults to
   public-space offences.
5. **No cross-city comparison.** NCRB explicitly warns that crime rates of
   different states/metros are NOT comparable (different reporting practices,
   population bases). Compare **Bengaluru to itself over time only** — never
   Bengaluru vs Delhi/Mumbai.
6. **Use the official reporting-bias framing.** On the 2023 release, Karnataka
   police and activists publicly attributed the ~40% rise in crimes against
   women (2021→2023) to greater awareness and reporting, not a real surge. State
   this in-product, near the trend line — it's the clearest, source-backed way to
   make "numbers up ≠ danger up" land.

## Layout & responsiveness
- **Mobile-first, designed at 360px.** Desktop is the enhancement, not the base.
- **Charts must work at 360px** — legible labels, no horizontal scroll, no
  reliance on hover (touch has no hover).
- Safety-critical actions (call, directions) reachable one-handed.

## Accessibility (not optional — users may be one-handed, at night, stressed)
- Colour-blind-safe palettes; **never encode meaning by colour alone** (pair with
  label/shape/text).
- **44px minimum tap targets.**
- Real screen-reader labels on every control and data point.
- Sufficient contrast; respects reduced-motion.

## Key UI elements
- **Global city dropdown in the header on EVERY page** (Bengaluru only for now;
  must visibly show **"More cities coming soon"**; built for multiple cities).
  It's a site-wide control, not a maps-only one.
- **Map / "Get help near you" page:** nearest police station, nearest Mahila
  thana, and helplines. Client-side location (never leaves device), MapLibre +
  free tiles, "Directions" deep-links to Google Maps on tap. Filter by type
  (police station / mahila thana / helpline).
## No Quick exit
The owner removed Quick exit and its Escape key on 26 December 2026. Escape only closes
what is open: a list, a sheet, the menu, the fake call or the breathing screen. A short,
honest note about browser history stays in the menu and the footer. The handoff still
draws the button; ignore it there.

## Performance
- Perf budget for a **low-end Android on 3G.** Ship minimal JS; static pages;
  subset fonts; lazy-load the map. The user is not on a flagship phone.
