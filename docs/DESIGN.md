# Design system

BenchShield follows the owner-supplied **`benchshield-ui`** skill (`.opencode/skills/benchshield-ui/SKILL.md`). Where other design notes disagree, `benchshield-ui` wins.

## Feel and purpose

Students, lab and makerspace users checking which chemicals must not be stored or mixed. The page's one job: add chemicals, see conflicts, act on them. Feel: a well-made lab safety manual and hazard signage — calm, exact, readable. The earlier editorial reference exercise (OPal / VineWinner) is archived in git history; the live visual direction is now this lab-safety system.

## Tokens (defined once per site's `styles.css`)

| Token | Value | Use |
| --- | --- | --- |
| `--ink` | `#14171A` | text, header/footer bands, control borders |
| `--paper` | `#F4F3EE` | page background, quiet fills |
| `--surface` | `#FFFFFF` | working panels, labels, form fields |
| `--line` | `#D6D4CB` | 1px borders and dividers |
| `--muted` | `#55595E` | secondary text and meta |
| `--signal` | `#FFCC00` | brand accent: fills and frames only, never text on light |
| `--danger` | `#B3261E` | danger findings and errors only |
| `--caution` | `#8A5300` | caution findings only |
| `--ok` | `#1E6B45` | confirmed-safe/success states only |

Type (bundled locally as Latin-subset OFL WOFF2 under `sites/*/fonts/`; same families as the skill's Google Fonts list, with no third-party requests):

- **Barlow Semi Condensed** 600/700 — headings
- **IBM Plex Sans** 400/500 — body and UI (16px minimum)
- **IBM Plex Mono** 400/500 — formulas, rule ids, quantities, meta labels

Scale: 14, 16, 18, 24, 32, 56px (hero 40px on phones). Spacing: 4, 8, 12, 16, 24, 32, 48, 80px. Radius: 4px controls, 8px panels. Max width 1200px, 12-column grid, 16px phone gutter.

## Signature element and prohibitions

- One **hazard label frame** — a thick `--signal` rule around the live reaction preview in the BenchShield hero, echoed as the thick border on printable labels. Used nowhere else. The hero preview updates from the current bench's first (danger-first) finding.
- No gradients, glass blur, glows, blobs, drop shadows on every card, rows of identical icon-title-text cards, pill eyebrows, italic accent words in headings, emoji/arrow glyph icons, stock/AI imagery, fake claims or extra animation beyond 160ms state feedback.

## Page anatomy (BenchShield caller)

1. **Header** — "BenchShield" wordmark, four anchors (Bench, Plan, Labels, Pickup), one action ("Ask the assistant"). No monogram.
2. **Hero** — two columns: headline, one sentence, one primary button; live reaction preview in the yellow hazard-label frame. Counters moved out.
3. **Bench** — counters row, inventory panel left and findings panel right, danger findings first with icon + text severity labels, plain refusal/empty notes; stacked on phones.
4. **Storage plan** — a bordered cabinet grid with labelled compartments (shelf-line list), not feature cards.
5. **Labels** — 7:5 sticker-proportion cards with yellow frame, printable via isolated print stylesheet at 100% scale.
6. **Pickup** — compact 3-step sequence beside the Harbor EHS Pickup panel; visible disclosure of what is sent to the partner and LLM provider, that request text is not filtered, and what is typed only in the partner window; timing/limits in a disclosure. Partner host is derived from configured URL (no localhost fallback).
7. **Sources** — plain reference list.
8. **Assistant** — setup/conversation/error explanation beside the unchanged runtime mount; prompt starters fill `#ns-input` without sending.
9. **Footer** — ink band with wordmark, "Open Agentic Web demo" wording, network id and demo disclaimer.

Harbor EHS Pickup uses the same tokens/fonts with its own plain list of accepted streams, schedule rows, pickup steps, limits and assistant states.

## Protected contracts

Unchanged: `js/compatibility.js` rules, chemical data, severity levels, cited sources; consent and partner-window flows; assistant action/tool names and schemas; element ids, `data-*` hooks, form names and ARIA hooks used by scripts/agents; every safety warning, privacy notice and disclaimer condition; "Open Agentic Web" wording.

## Verification (latest)

- `npm test` — 40 passed.
- `npm run check:networks` — OK both networks; partner checks OK.
- Playwright + axe + Node behavior tests — see `docs/ui-redesign/PHASE-4-VERIFICATION.md`.
- Local conformance (`check_site.mjs --local-site`) — PASS on both sites (real model request skipped without a key; expected P4/S2 local warnings).
- Screenshots: `docs/screenshots/ui-redesign/before-*.png` (pre-redesign) and `after-*.png` / `after-benchshield-labels.png` at 360, 768, 1440.
- Visual snapshot baselines are created only after the owner approves the new look.
