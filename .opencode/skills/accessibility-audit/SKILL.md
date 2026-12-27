---
name: accessibility-audit
description: Audit and fix accessibility for BenchShield and Harbor EHS Pickup using semantic HTML, keyboard support, contrast, focus management, reduced motion and the reference runtime's consent/dialog patterns. Use before shipping any UI change.
---

# Accessibility audit (WCAG 2.2 AA target)

## Semantics and structure

- One `<h1>` per page; headings in order (`h2` sections, `h3` cards). Decorative SVGs get `aria-hidden="true"`; informative SVGs get `role="img"` + `aria-label`.
- Landmarks: `<header>`, `<nav aria-label="Main navigation">`, `<main id="main">`, `<section aria-labelledby>`, `<footer>`.
- Skip link is first focusable element and becomes visible on focus.
- Buttons are `<button type="button">` unless submitting a form. Links have hrefs. Never put a button inside a link.
- Lists are real `ul/ol`; stats use `dl/dt/dd`; steps use `<ol>`.

## Keyboard and focus

- Every control is reachable and operable with Tab/Enter/Space; no positive `tabindex`.
- Visible `:focus-visible` ring with ≥ 3:1 contrast against adjacent background (`outline: 3px solid var(--signal); outline-offset: 3px`).
- Runtime consent card and dialogs keep their existing focus behavior: `site.js` focuses the card title, leaves page-form focus alone, restores focus to chat. Do not break `AssistantMount.consent/focusConsentCard/keepFocusInChat`.
- Dynamic lists (inventory, findings, zones, labels) update in place without moving focus. The assistant actions must not call `.focus()` or `.reset()` (see AGENTS.md).
- `role="status"` / `aria-live="polite"` on `#bench-message`; error text sets `hidden=false` and stays adjacent to the control.

## Color and contrast

- Body text ≥ 4.5:1 on its background; large display text ≥ 3:1; placeholders and meta text still ≥ 4.5:1 if they carry meaning.
- Never rely on color alone: danger/caution findings include a text badge and title; storage zones include sign labels; grade with numbers/words.
- Check both palettes: light paper and dark ink/mint. Amber text on cream is usually below 4.5:1 — use the darker copper/amber ink for small text and bright amber only on dark.
- Focus ring must remain visible on both dark and light fields.

## Motion and media

- `@media (prefers-reduced-motion: reduce)` disables scroll behavior, reveal transitions and hover transforms.
- Scroll reveal must start visible if IntersectionObserver is missing, and never hide content permanently without JS (use `.js .reveal` gating).
- No autoplaying audio/video, no flashing content. Decorative background patterns stay below text with a scrim.

## Forms and the partner window

- Inputs have programmatic `<label for>`; errors are linked via `aria-describedby`, marked `aria-invalid="true"`, and focus moves to the first invalid field on submit.
- Required fields are marked; max lengths match validation.
- The pickup window renders as a standalone document with its own title, header and form; keep field order, error summary and confirmation.

## Responsive and zoom

- 200% text zoom and 390px viewport must not cause horizontal scrolling or clipped controls.
- Touch targets ≥ 40×40px with ≥ 8px spacing; min body/meta font sizes 15px/12px.

## Verification

- Manual keyboard pass + screenshots at 1440 and 390.
- Browser check for contrast using computed styles if available; otherwise compute manually and record ratios in the audit notes.
- `npm test`, `npm run check:networks`, local conformance (`P1` page runs, `P3` grounded, `P5` partner consent, `P6` key) must stay green.
- Report violations with file:line and the fix applied; never claim an audit you did not run.
