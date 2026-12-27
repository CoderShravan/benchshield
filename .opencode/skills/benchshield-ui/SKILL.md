---
name: benchshield-ui
description: Design system and guardrails for any UI, CSS, layout or copy change to the BenchShield lab-safety website.
---

# BenchShield UI

## Who and what
Students, lab and makerspace users checking which chemicals must not be stored or mixed.
The page's one job: add chemicals, see conflicts, act on them.
Feel: a well-made lab safety manual and hazard signage. Calm, exact, readable.

## Tokens (define once as CSS custom properties)
--ink #14171A          text, dark bands
--paper #F4F3EE        page background
--surface #FFFFFF      working panels
--line #D6D4CB         1px borders
--muted #55595E        secondary text
--signal #FFCC00       brand accent: fills and frames only, never text on light
--danger #B3261E       danger findings only
--caution #8A5300      caution findings only
--ok #1E6B45           confirmed-safe states only

Type (Google Fonts): Barlow Semi Condensed 600/700 for headings, IBM Plex Sans 400/500
for body, IBM Plex Mono for formulas, rule ids and quantities only.
Scale: 14, 16, 18, 24, 32, 56px (hero 40px on phones). Body 16px minimum.
Spacing: 4, 8, 12, 16, 24, 32, 48, 80px. Radius: 4px controls, 8px panels.
Max width 1200px, 12 columns, 16px side gutter on phones.

## Signature element
One "hazard label frame": a thick --signal rule around the live reaction preview in the
hero, echoed on printable labels. Use it nowhere else.

## Do not
- Gradients, glass blur, glows, blobs, drop shadows on every card
- Rows of identical icon-title-text cards
- Pill eyebrows, italic accent words in headings, emoji or arrow glyphs as icons
- Numbered section labels except on a real sequence (the pickup steps)
- Stock or AI-generated imagery, fake logos, testimonials, metrics or certifications
- Animation beyond 150-200ms state feedback; respect prefers-reduced-motion

## Never change
- js/compatibility.js rules, chemical data, severity levels, cited sources
- Consent flow, partner-window flow, assistant tool/action names and schemas
- Element ids, data attributes, form names and ARIA hooks that scripts or agents use
- The meaning of any safety warning, privacy notice or disclaimer (keep every condition)

## Accessibility and states
WCAG 2.2 AA contrast, visible focus, 44px touch targets, full keyboard use.
Severity is shown by text and icon, never colour alone.
Design empty, loading, error and success states for bench, plan, labels and assistant.
Check 360, 768 and 1440px widths, plus print preview of labels.
