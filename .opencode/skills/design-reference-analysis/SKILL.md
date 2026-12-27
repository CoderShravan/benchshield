---
name: design-reference-analysis
description: Extract transferable visual and UX principles from external design references (Behance, Dribbble, Awwwards, live sites) and map them onto BenchShield's design tokens without copying assets. Use before a redesign or when a reference link is provided.
---

# Design reference analysis

## Steps

1. **Capture what the reference actually is.** Name the creator/studio, medium and category. If a page is bot-blocked, use its embed/cover image, search results and directory write-ups; say what was observed versus inferred.
2. **Observe, do not imitate.** Write down only transferable traits:
   - palette roles (ground, surface, ink, accent, hazard)
   - type pairing and scale (display serif vs grotesk vs mono)
   - layout rhythm (editorial asymmetry, dark console, cards vs rows, overlap planes)
   - shape language (radius, hairlines, outlines, pill controls)
   - imagery/illustration treatment (organic texture, mono product shot, abstract gradient)
   - interaction/motion tone (quiet, fast, reveal on scroll)
   - what makes it feel premium rather than template-generated
3. **Filter by product fit.** A wine shop can be luxurious and image-led; a lab-safety tool must stay legible, trustworthy, fast and accessible. Reject traits that hurt clarity or safety (e.g., tiny gray text, decorative-only contrast, auto-playing video, hidden actions).
4. **Map to tokens.** For each accepted trait, name the existing token or component to change in `styles.css` (`--ink`, `--paper`, `--signal`, `--radius-lg`, `.button-primary`, `.section-head`, etc.). One trait → one change.
5. **Write a compact reference brief** at the top of the redesign notes or PR description: reference → observed → adopted → rejected.
6. **Verify with screenshots.** A reference is only absorbed when the rendered desktop and mobile screenshots show the intended traits and all tests/conformance checks still pass.

## Reference log for this project

| Reference | Observed | Adopted | Rejected |
| --- | --- | --- | --- |
| OPal — Visual Reference Platform (Behance, Anne Kotova) | Black/charcoal canvas, mint oversized display lettering, thin-outline rounded panels, pill toggles, accordion details, muted abstract marbling | Dark console hero and storage-plan band, mint signal type, outline cards, pill controls, subtle organic SVG bloom | Full-dark UI everywhere (hurts long-form safety readability), accordion-heavy navigation |
| VineWinner — AI-Powered Wine Website (Dribbble, Phenomenon Studio) | Editorial wine aesthetic, oversized serif display, cream/deep-green contrast, wine-label microtype, layered product hero | Instrument Serif display + italic accents, cream paper body, deep ink-green fields, label-like cards, restrained copper/amber accent, layered hero card | Wine bottle/pour imagery, luxury-only language, photo-heavy scroll |

## Red flags

- Copying a reference's logo, copy, photography or exact page composition.
- Adding textures/gradients that reduce contrast below WCAG AA.
- Using three display typefaces or more than two accent hues.
- "Inspired" changes with no rendered before/after evidence.
