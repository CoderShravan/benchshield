# Phase 4 verification record

Branch: `ui-redesign` (now merged into `main`). Phase 4 commits: `d2bd946` (round-2 fixes and refreshed evidence), `0b41bc0` (round-3 peer styling fixes and refreshed peer screenshots), `bb32e9c` (verification record), and `9bf3264` (the deployed `main` commit; identical tree minus `.github/workflows/ui-tests.yml`).

## Evidence artifacts

- Before screenshots (pre-redesign): `docs/screenshots/ui-redesign/before-benchshield-{360,768,1440}.png` and `before-ehs-pickup-{360,768,1440}.png`.
- After screenshots (redesigned, refreshed after the final CSS fixes): `docs/screenshots/ui-redesign/after-benchshield-{360,768,1440}.png`, `after-ehs-pickup-{360,768,1440}.png`.
- Labels: `after-benchshield-labels.png` (screen) and `after-benchshield-print.png` (print media emulation, isolated label sheet).
- Redesign audit: `docs/ui-redesign/PHASE-0-AUDIT.md`.
- Automated suite: `tests/ui.spec.js` (console/overflow, axe, visual snapshot placeholder), `tests/benchshield.spec.js` (old-UI behaviour baseline + print + assistant setup), `tests/ehs-pickup.spec.js` (peer content, pickup window confirm/cancel).

## Commands run and results

| Check | Command | Result |
| --- | --- | --- |
| Node unit tests | `npm test` | **40 passed, 0 failed** |
| Network manifests | `npm run check:networks` | **OK** both networks, files up to date |
| Partner bridges | `npm run check:partners` | **OK** both directions (local servers running) |
| Playwright, non-visual | `npx playwright test --grep-invert "looks like the approved screenshot"` | **24 passed** |
| Full Playwright | `npx playwright test` | **24 passed; 3 expected snapshot failures** — baselines intentionally not committed until the owner approves the new look |
| Local conformance | `check_site.mjs <url> --local-site` | **PASS** on both sites; expected local warnings (`S2 site.https`, caller `P4 page.asks`); real model request skipped without an API key |

Playwright non-visual breakdown: 9 BenchShield behaviour/assistant tests, 3 Harbor EHS Pickup tests, and 12 UI checks (console errors + horizontal overflow, and axe WCAG A/AA) covering **both sites at 360, 768 and 1440 px**.

Behaviour coverage preserves the pre-redesign baseline: default bench, all three sample presets with the recorded counts/finding order/pairs, add/refuse/remove chemical, empty bench recovery, label generation/clearing, print-media isolation, assistant setup state and prompt starters, peer streams/windows/host, pickup window validation/confirm (no visitor details returned), and pickup window cancel.

## What was verified

### Layout, copy and protected contracts

- Tokens, bundled local OFL fonts (Barlow Semi Condensed, IBM Plex Sans, IBM Plex Mono), 4/8 px radii, 1200 px container and spacing scale applied on both sites. No gradients, blur, glows, card shadows, pill eyebrows, decorative number labels or arrow/emoji glyphs.
- Hazard-label frame appears only on the BenchShield hero preview and printable labels. Severity is shown with both text and SVG icons (SVG namespace `http://www.w3.org/2000/svg`, 20×20 px, visible on findings).
- Header: BenchShield wordmark and Harbor EHS Pickup wordmark (no monogram), four anchors and one action. At 360 px all four peer nav links fit on one row; all visible links/buttons/inputs measure at least 44 px.
- Pickup disclosure stays visible beside the partner panel: full request text is sent to the partner and is **not filtered**, name/email/room are typed only in the partner origin window and are not returned to the page/assistant/model, 90-second turn budget and demo terms are visible. Partner/caller hosts are derived from `SITE_CONFIG`; a simulated Render build replaced localhost links with the configured onrender hosts and left no `localhost:8081` fallback.
- Unchanged: `sites/*/runtime/`, `js/compatibility.js`, `js/chemical-data.js`, `js/waste-store.js`, `bridge/pickup-window.js`, bridge action names/schemas, generated network/bridge manifests, element IDs, `data-*` hooks, consent flow and all safety/privacy/disclaimer conditions. `site.js` only adds `accessibleConversation()` (`#ns-msgs` gets `tabindex="0"` and `aria-label="Conversation"` after runtime boot).
- Copy scan confirmed no “caller site”, “two origins” or “Agentic peer 02” headings; “Open Agentic Web” wording was kept.

### Keyboard, contrast, console and overflow

- Manual Tab pass on both sites at 360 and 1440 px: skip link → wordmark → section anchors → header action → hero button; every stop has a visible 3 px focus outline. No visible interactive target below 44 px.
- Axe WCAG 2 A/AA/2.1/2.2 scan reports **0 violations** on both sites at all three widths (12 tests).
- No console errors or page errors; `document.documentElement.scrollWidth <= innerWidth` at all widths on both sites.
- `prefers-reduced-motion` disables transitions/animations; transitions list explicit properties only; no `outline: none`, `transition: all` or `user-scalable=no`. Tap highlight set intentionally and modal dialogs use `overscroll-behavior: contain`.

### Labels and print

- Generating labels creates six 7:5 label cards (`width / height = 1.4`), with chemical name, formula, hazard class, guidance, cabinet/shelf and demo notice.
- In print media the site header and footer are hidden (`visibility: hidden`), only the label sheet is shown, and the print preview screenshot confirms six clean sticker-proportion labels. This was tested with media emulation, not a physical printer/PDF export.

### Assistant and Harbor EHS flow

- Tested: runtime mounts with its no-key setup state; prompt starter chips fill `#ns-input` without sending or changing the conversation; `#ns-msgs` is keyboard-focusable with a label.
- Tested: Harbor EHS Pickup window opened from the real `PickupWindow.start()` module validates empty fields inline and focuses the first invalid field, confirms a valid request returning only `{ ok, reference, summary, note }` with no visitor name/email/room, and Cancel returns `{ ok: false, reason: /cancelled/i }` with “Nothing was requested.” The window has no overflow at 1280 or 360 px.
- Partner bridge checks pass in both directions; pickup window flow uses the configured caller origin.

### Could not test here (honest gaps)

- **Real LLM turn with a provider/API key**: no key is available in this environment, so a live model call, the runtime's consent-card Allow/Decline interaction, and the runtime auto-closing the Harbor EHS popup after a real `request_pickup` tool result were **not** exercised end-to-end. The underlying deterministic checks, pickup window module and partner bridge were tested separately; local conformance explicitly reported that it skipped the real model request.
- **Physical printing / PDF output**: only print-media emulation and screenshot inspection.
- **Physical screen reader, touch-device gestures**: automated axe/keyboard checks and 44 px target measurements only.
- **Other browsers/screen readers**: checked in Chromium via Playwright/axe and keyboard only; Firefox/Safari and real screen-reader sessions were not run.
- **Live Render deployment**: the new UI has not been pushed or deployed (per instruction); production build was simulated locally only.

## Reviews run

- `ui-reviewer` round 1 at `16658eb`: **FAIL** — 1 blocker (peer privacy notice wording) + 10 minor. Fixed in `e2960f0`.
- `ui-reviewer` round 2 at `e2960f0`: **FAIL** — 1 blocker (self-referential CSS custom properties) + 5 minor. Fixed in `d2bd946`.
- `ui-reviewer` round 3 at `d2bd946`: **FAIL** — 1 blocker (peer `gap: var(--space-2)` used an undefined custom property) + 2 minor (peer header wrapped awkwardly at 768 px; pickup-window field errors were overridden by a stronger ink selector). Fixed in `0b41bc0`: peer detail summaries use `gap: 8px`, the peer two-row header breakpoint is 860 px, and field errors compute to danger red at 16 px; peer 360/768/1440 screenshots recaptured. Remaining doc placeholder noted and fixed in this commit.
- `ui-reviewer` round 4 at `213dade`: **PASS** — 0 blockers; 1 minor (this verification record still had the round-3 placeholder line, fixed in this commit). Playwright: 24 passed, 3 expected missing-baseline snapshot failures; 40 Node tests pass; networks and partners OK; Never-change diff clean; fresh 360/768/1440 screenshots and pickup-window error state inspected.
- `web-design-guidelines` self-review on the changed files: applied real findings (visible focus, 44 px targets, `touch-action`, tap highlight, reduced motion, explicit transitions, semantic buttons/links, labeled inputs, `aria-live`/`role="alert"` updates, theme-color, native select colors, skip link, no `outline: none`/`transition: all`/zoom blocking). Runtime-owned files were not edited per repo rules.

## Deployment and pending items

- **Render deployment (27 Dec 2026):** both static services (`benchshield-ryju` and `harbor-ehs-pickup-ryju`) were deployed and are **live** from commit `9bf3264` (now `origin/main`). Live checks confirm both pages show the redesigned UI, CSS contains the `benchshield-ui` tokens/fonts, no `localhost:8081`/`127.0.0.1:8080` links remain, and live `check_site.mjs` reports **PASS** on both sites (expected `P4 page.asks` warning; real model request skipped without a key).
- **Workflow file scope blocker:** the stored GitHub OAuth credential lacks `workflow` scope, so `.github/workflows/ui-tests.yml` could not be pushed. The deployed commit `9bf3264` therefore contains everything except that workflow file; `.github/workflows/ui-tests.yml` is in the local follow-up commit on `main` (ahead of `origin/main` by one commit). Once the credential has `workflow` scope (or from an account/UI with permission), run `git push origin main` from this repo to add the workflow; Render will re-deploy the same UI from `main`.
- Visual snapshot baselines under `tests/ui.spec.js-snapshots/` are **not** committed. Approve the new look first, then generate/commit baselines from a settled page capture.
