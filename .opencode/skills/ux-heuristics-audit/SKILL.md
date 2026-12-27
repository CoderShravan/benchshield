---
name: ux-heuristics-audit
description: Audit BenchShield and Harbor EHS Pickup for usability, information hierarchy, interaction states, error prevention, copy clarity, trust and conversion. Use after any layout change or before a release.
---

# UX heuristics audit

Score each dimension 1–5, list concrete evidence with screenshots/DOM, then fix the weakest two before touching polish.

## Checklist

1. **First-screen clarity (5s test)** — Can a newcomer tell what the site does, who it is for, and the next action without scrolling? Is there one primary CTA and one secondary CTA?
2. **Information hierarchy** — Is there one H1 per page, scannable section headings, lead-in sentences under 2 lines, and clear numbered section eyebrows? Avoid orphan headings and walls of equal-weight cards.
3. **Progressive disclosure** — Is the default view useful immediately (sample bench loaded, concrete findings shown) while the full catalog stays one select away? No empty first impression.
4. **Action labels and feedback** — Buttons name the result ("Add to bench", "Request this demo pickup"). After every action the page shows a visible notice or updated numbers/lists near the control, with `role="status"` / `aria-live` where appropriate.
5. **Forms and controls** — Visible labels or `aria-label`s; disabled Print until labels exist; select resets after add; preset samples are one click; no dead-end dropdowns.
6. **Error prevention and recovery** — Invalid add/remove is refused with the site's reason; partner window validates name/email/room inline; unaccepted waste streams explain why. Never silently reset state.
7. **Trust and honesty** — Demo/safety limits, sources, privacy boundaries (what is sent, what stays local) and the 140-char/90-second runtime caveats are stated in plain language near the relevant action, not buried only in README.
8. **Consistency** — Same radius, spacing, caps label style, button order, icon/arrow usage and color roles across both sites. Text case consistent (sentence case headings, uppercase mono eyebrows only).
9. **Navigation** — Sticky header with 4–5 in-page anchors; visible focus; skip link; no link labeled "click here"; assistant anchor reachable from every section in one click.
10. **Accessibility** — Keyboard-operable interactive chips, focus-visible rings, 4.5:1 body contrast, reduced-motion support, screen-reader labels on icon-only/visual elements. Full audit in `accessibility-audit`.
11. **Mobile** — At 390px: no horizontal scroll, controls stack, tap targets ≥ 40px, type never below 12px for meta and 15px for body, hero art not pushing the H1 below the fold.
12. **Tone and copy** — Short, concrete, active voice. No lorem ipsum, no marketing superlatives, no inconsistent product names.

## Interaction tests to run in a browser

- Add a chemical from the select; duplicate add; remove a row; load each sample chip; generate labels; change inventory and confirm labels clear; Print button enables/disables.
- Click "Try asking" chips: they fill `#ns-input` and focus it, without sending.
- Partner page: windows load from today's clock, caller link correct, stream rows readable at 390px.
- Keyboard-only pass: skip link → nav → controls → labels → assistant settings.

## Output format

A table: dimension | score | evidence (file:line or screenshot) | fix (specific). Then implement the fixes, re-run tests, and re-screenshot. Do not rewrite the whole site for a 3/5 on one dimension.
