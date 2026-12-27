---
name: frontend-design
description: Design and build distinctive, editorial-quality static web pages for BenchShield and Harbor EHS Pickup using the project's design tokens, bundled fonts, layout system and section recipes. Use when adding or restyling any page, section or component.
---

# Frontend design: BenchShield studio direction

This project is not a generic SaaS dashboard. It is a editorial lab-safety product: **dark instrument console at the top, warm paper body below, precise mono data, large serif display type, mint signal accent, amber/copper caution accent**. The two sites share type and spacing but have distinct brand palettes.

## Reference direction (translated, not copied)

- **OPal (Behance, Anne Kotova)** → near-black panels, oversized condense-feel display lettering, mint/sage signal color, thin 1px outline cards, pill controls, muted organic visuals, calm density, generous rounded corners on dark surfaces.
- **VineWinner (Dribbble, Phenomenon Studio)** → premium editorial pacing: oversized high-contrast serif headlines, italic emphasis words, cream paper canvas, deep green/ink fields, restrained warm metal accent, wine-label-style microtype, layered hero card.

Do not copy logos, screenshots, proprietary layouts or exact brand assets. Transfer principles: contrast, type pairing, restraint, rhythm, depth through planes rather than heavy shadows.

## Design tokens

Source of truth for both sites is the `:root` block at the top of each `styles.css`. Keep these roles, even if values are tuned:

- **Ink / console**: `#0c1514`, `#122220`, `#1a302d` (dark fields, hero, storage plan, footer)
- **Paper**: `#f4efe5`, `#fbf8f1`, `#e9e2d4` (page body, cards, tint bands)
- **Signal mint**: `#b8e6d8` on dark, `#1d6b61` on light (primary brand accent, links, focus rings)
- **Hazard amber / copper**: `#f2b544`, `#c2412d` (danger), `#b16a17` (caution)
- **Text**: `#101c1b` primary, `#4f5d59` muted, `#dfe9e5` on dark

Type (bundled locally in `fonts/`, OFL):

- Display: **Instrument Serif** 400 + italic — headlines only, 2.4–5.5rem, line-height 0.96–1.08, letter-spacing -0.01em to -0.02em.
- UI/body: **Manrope** 400–800 — body 15–17px, line-height 1.55, buttons/labels 600–700.
- Data/labels: **IBM Plex Mono** 400–600 — eyebrows, formula, codes, meta, table labels; uppercase tracking 0.1–0.14em.

## Layout and shape

- Max content width 1180px, gutters `clamp(18px, 4vw, 40px)`.
- Section rhythm: `clamp(44px, 7vw, 96px)` vertical padding. Hero can be 90–110px.
- Radii: dark panels 24–28px, cards 16–18px, controls 999px (pills) or 10–12px, labels 6–8px. Never mix arbitrary radii.
- Borders: hairlines on paper (`1px solid var(--line)`); on dark use `1px solid rgba(255,255,255,.12)`. Avoid drop shadows except one soft elevation on primary dark cards; depth comes from overlap of dark plane over paper.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80.

## Section recipes

1. **Hero**: dark full-bleed field, mint display headline with italic accent, short lede, pill primary + outline secondary buttons, 3 live stats or a product preview card. Decorative layer: abstract chemical/organic SVG or CSS gradient bloom at low opacity, never behind text without a scrim.
2. **Workspace**: paper canvas. One primary interactive panel (inventory) and one findings panel. Controls use a labeled select, primary pill button, and preset chip row. Findings are editorial rows, not a stack of identical shadow cards.
3. **Dark mid-section** (storage plan / pickup handoff): dark field, mint eyebrows, outline cards with colored top signals, numbered steps rail.
4. **Labels**: paper section, white label cards with 2px ink border, mono code, serif name, hazard-group stamp, playful barcode/edge strip. Print CSS must isolate `#label-panel`.
5. **Assistant**: paper section, editorial heading, "Try asking" prompt chips that fill `#ns-input` and focus it, runtime mount unchanged in structure.
6. **Footer**: dark ink, small mono meta, no link farm.

## Motion

- 160–220ms ease for hovers/focus; transform only on buttons/cards (`translateY(-2px)` max).
- Scroll reveal via `.reveal` + IntersectionObserver in `site.js`, 500–650ms, opacity + 12px rise, never layout shift. Must respect `prefers-reduced-motion: reduce`.
- No looping animation, no parallax, no carousels.

## Copy and states

- Headlines: short, concrete, one italic emphasis word. No "revolutionize", "unlock", "seamless".
- Buttons: verb + object ("Add to bench", "Generate labels", "Open Harbor EHS Pickup").
- Every panel needs empty, loading/notice, success and refusal states. Use the existing `setMessage` patterns; do not add new state only for show.
- Keep the demo/safety disclaimers visible and accurate. Never claim a chemical is safe.

## Workflow

1. Read this skill, `AGENTS.md` and the page's HTML/CSS/JS. Baseline with screenshots at 1440 wide and 390 wide.
2. Change tokens/layout/components; keep all element IDs, action contracts, runtime mounts and tests working unless tests are deliberately updated.
3. Re-screenshot the same viewports and inspect the images, not just the code.
4. Run `npm test`, `npm run check:networks` and the local conformance check.
5. Report what changed and show before/after evidence.
