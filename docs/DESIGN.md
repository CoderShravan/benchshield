# Design system and reference brief

BenchShield is an editorial lab-safety product, not a generic SaaS dashboard. The redesign translates two references into a shared design language for the caller site and a sibling palette for the partner site.

## References and what was taken

| Reference | Observed | Adopted here | Rejected |
| --- | --- | --- | --- |
| **OPal — Visual Reference Platform** (Behance project `254927067`, UX/UI by Anne Kotova; viewed via its embed cover and public description) | Near-black/charcoal canvas, oversized mint/sage display lettering, thin-outline rounded UI panels, pill toggles, calm density, muted organic marbling | Dark console hero, mint signal type, outline cards in the dark storage-plan band, pill buttons and chips, abstract chemical-bloom SVG preview, layered dark cards with hairline borders | Full-dark UI everywhere, accordion-heavy navigation, hiding safety guidance inside collapsed panels |
| **VineWinner — AI-Powered Wine Website Design** (Dribbble shot `26831415`, Phenomenon Studio; page is bot-protected, direction observed from the shot's search/directory write-ups) | Oversized classical serif display, cream paper against deep green/burgundy, wine-label microtype, restrained metallic accent, layered product hero | Instrument Serif headlines with italic emphasis words, warm cream canvas, deep ink/pine fields, copper/amber caution accents, label cards with mono codes and barcode strips, ticket-style pickup pass | Wine/product photography, luxury-only language, photo-led scrolling |

No external images, logos or screenshots from the references are used. All art is inline SVG/CSS.

## Tokens

Both sites share type, spacing, radius and button language; the palettes differ by brand role.

| Role | BenchShield (caller) | Harbor EHS Pickup (partner) |
| --- | --- | --- |
| Dark field / ink | `#0c1716` (`--ink-900`), `#081210` deep, `#1b3531` hover | `#0b2622` (`--pine-900`), `#061714` deep, `#1a4a42` hover |
| Paper canvas | `#f2ecdf` (`--paper`), `#faf7f0` cards, `#e7dfcf` tint | `#f3eee3` (`--paper`), `#fbf8f1` cards, `#e6dfd0` tint |
| Signal | `#b8e6d8` mint on dark, `#176055` ink on paper | `#c7e7d6` sage on dark, `#155e4a` ink on paper |
| Warm accent | Copper `#d98a3a`, amber `#f2b544`, danger `#c2412d` | Copper `#d98a3a`, gold `#f0c88b` on dark, danger `#b43725` |
| Text | `#0c1716` primary, `#586560` muted | `#0b2622` primary, `#5a6761` muted |

Shape: 24–28px dark card radius, 18–20px panels, 10–12px controls, pill buttons/chips, hairline borders (`rgba(16,28,27,.13)` / `rgba(255,255,255,.12)`). Elevation comes from planes and a single soft card shadow, not stacked drop shadows.

Type (bundled locally under each site's `fonts/`, Latin woff2 subsets, OFL):

- **Instrument Serif** 400 regular + italic — display/headlines only, `clamp(2.15rem, 4.1vw, 3.5rem)` section heads, up to ~5.5rem hero.
- **Manrope** 400–800 variable — body 15.5px, UI controls 12–14px, buttons 13.5px/700.
- **IBM Plex Mono** 400–600 — eyebrows, formulas, codes, meta labels, uppercase tracking 0.1–0.15em.

## Page anatomy

**BenchShield (caller):** dark sticky header → dark hero with console reaction preview + live stats → cream paper chapter 01 inventory + findings (preset chips replace the old dropdown+button) → dark chapter 02 storage plan (outline zone cards) → chapter 03 labels (printable label cards with barcode strip) → dark chapter 04 partner handoff with steps rail and glass partner card → sources → tinted chapter 05 assistant with "Try asking" prompt chips → dark footer.

**Harbor EHS Pickup (partner):** dark pine header → dark hero with cream ticket "Next demo window" (live date from `PickupSchedule`) and hero stats → editorial stream rows (numbered, two-column rules) → tinted window tickets → dark "How it links" steps + caller glass card → demo terms and sources → tinted assistant section with prompt chips → dark footer.

## UX improvements over the previous build

- Preset sample benches are one-click chips with tooltips instead of a second select + Load button; the chemical select stays for catalog adds.
- Live summary chips (`bench-summary`, `risk-summary`) replace the hard-coded "Sample bench loaded" label.
- "Try asking" prompt chips fill `#ns-input` and focus it without sending, so visitors can edit before pressing Send.
- Partner hero shows the actual next pickup window instead of static cards.
- Numbered editorial findings and stream rows remove card-soup repetition; empty and refusal states keep explicit next actions.
- Focus rings, footer/meta contrast, zone sign text and 140-character/90-second/privacy copy were corrected alongside the visual work.

## Verification

- `npm test` — 40 passed, 0 failed.
- `npm run check:networks` — both networks OK, no warnings.
- Official local conformance check — PASS on both sites (real model request skipped without a key).
- Real-browser checks via headless Chrome CDP: no horizontal overflow at 390px (`scrollWidth == 390`) or 1440px; preset chip click updates counts/findings; label generation renders 6 labels and enables Print; prompt chips fill `#ns-input`; partner windows render 4 tickets and the hero pass shows the next window; no JS console errors.
- Before/after screenshots: `docs/screenshots/before-*.png` (pre-redesign) vs `benchshield-home.png`, `benchshield-full.png`, `benchshield-mobile.png`, `benchshield-labels.png`, `ehs-pickup-home.png`, `ehs-pickup-full.png`, `ehs-pickup-mobile.png`.
- Production-origin round trip tested in a temp copy: `set_origins --caller https://benchshield.pages.dev --peer https://harbor-ehs.pages.dev`, rebuild, `npm test` (40 pass) and `check:networks` OK with the production URLs.
- Live Render deployment (27 Dec 2026): https://benchshield-ryju.onrender.com/ and https://harbor-ehs-pickup-ryju.onrender.com/ are live; official conformance check on the deployed caller URL returned **PASS** (real model request skipped without a key), with CORS headers present and bridge pages frameable.
