---
name: responsive-performance
description: Keep BenchShield and Harbor EHS Pickup fast, responsive and layout-stable across desktop and mobile using local fonts, CSS-only art, lightweight JS and measured verification. Use when adding visuals, fonts, animations or layout rules.
---

# Responsive layout and web performance

## Responsive rules

- Build mobile-first or verify 390×844, 768×1024 and 1440×1000. No horizontal overflow at any width.
- Fluid type: `clamp(min, preferred vw, max)`. Display headline must not exceed ~3 lines at 390px; reduce clamp minimum rather than shrinking body copy.
- Grids collapse deliberately: two-column workspace → one column at ≤ 920px; header nav wraps or scrolls horizontally without clipping; stat rows stack cleanly.
- Use `minmax(0, 1fr)` on grid/flex children and `min-width: 0` on selects/text so long chemical names do not blow out layouts.
- Hero art stacks above or below copy (never behind text without scrim); decorative SVGs are `aria-hidden`, `pointer-events: none`, and scale with `width: min(100%, …)`.
- Tap targets ≥ 40px; chip rows scroll or wrap; sticky header height stays under ~64px and gets `scroll-margin-top` on anchor sections.
- Print: `@media print` isolates `#label-panel` only; everything else hidden.

## Performance budget

- No third-party requests: fonts, CSS, JS, icons and art are local. No CDN, analytics, tracker or external image.
- Fonts: 3 families max, latin subset woff2 only, `font-display: swap`, preload only the display face (`<link rel="preload" as="font" type="font/woff2" crossorigin href="fonts/instrument-serif-400-normal.woff2">`) and italic only if used above the fold. Current budget: Instrument Serif ~43 KB, Manrope ~25 KB, IBM Plex Mono ~45 KB per site.
- Art is inline SVG or CSS gradients; no large raster images, no video, no canvas. Target page transfer under ~500 KB and LCP under 2 s locally.
- JS stays vanilla ES modules; avoid per-frame work, layout thrashing and large scroll listeners. IntersectionObserver reveal only; unobserve after reveal.
- Prefer CSS transitions on `transform`/`opacity` only. No animated blur/filter/large shadows.

## Verification

- Headless Chrome screenshots at 1440 and 390; inspect for overflow, clipped text, overlapping controls, unbalanced columns.
- Run a quick console check (`--dump-dom` or CDP) for JS errors. The assistant failing to boot must leave page content and panels fully usable.
- `npm test`, `npm run check:networks`, local conformance must pass after CSS/JS changes.
- Record measured facts (file sizes, viewport checks, Lighthouse if available) instead of vague "looks fast" claims.
