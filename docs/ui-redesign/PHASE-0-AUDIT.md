# BenchShield UI redesign — Phase 0 audit

Branch: `ui-redesign` (from `main` at `fbd3149`). No UI code changed in Phase 0.
Skills loaded: `benchshield-ui`, `frontend-design`, `web-design-guidelines`. Where they conflict, `benchshield-ui` wins.
Reference screenshots: `design-refs/` does not exist in this repo, so no reference images were available to view. Images were viewable for screenshots (all before captures were inspected).
Playwright: not installed (`node_modules` absent); not installed in Phase 0. Before screenshots use existing headless Chrome via CDP helper; installing `@playwright/test`, `@axe-core/playwright` and Chromium is deferred to Phase 0.5 pending approval.

## Stack and how to run

- Static, dependency-free web app: HTML + CSS + vanilla ES modules, Node 22 for tests/build scripts only (`package.json` has no dependencies).
- **Caller — BenchShield** (`sites/benchshield/`): `index.html`, `styles.css`, `js/app.js` (`App.page` / `BenchPage`), `js/bench-store.js`, `js/chemical-data.js` (19 chemicals, 9 storage groups, 3 presets, cited sources), `js/compatibility.js` (16 deterministic pair rules), `js/page-dom.js`, `js/site-config.js`; `site.js` mounts the copied reference runtime; `site-actions.js` registers `get_bench_state`, `add_chemical`, `remove_chemical`, `load_sample_bench`, `generate_storage_labels`; `bridge/bridge-actions.js` registers public `list_bench_chemicals`, `check_compatibility`; `benchshield_desk.hocon` builds to `benchshield_desk.network.json` + generated `agent-mcp.json`, `.well-known/`, `bridge/` manifests; local OFL fonts (`Instrument Serif`, `Manrope`, `IBM Plex Mono`); Node tests with DOM stand-ins.
- **Partner — Harbor EHS Pickup** (`sites/ehs-pickup/`): `index.html`, `styles.css`, `js/app.js` (`App.page` / `PickupPage`), `js/waste-data.js` (6 streams, 4 L/container, limits, demo terms, sources), `js/pickup-schedule.js`, `js/waste-store.js`, `js/page-dom.js`, `js/site-config.js`; `site.js` mounts runtime; `site-actions.js` registers `get_pickup_state`; `bridge/bridge-actions.js` registers `list_accepted_streams`, `list_pickup_windows`, and the irreversible `request_pickup` window (`bridge/pickup-window.js`); `harbor_ehs_pickup.hocon` builds its network; tests with DOM stand-ins.
- **Tooling:** `scripts/dev.mjs` runs both local servers; `scripts/set_origins.mjs` rewrites origins/config; `scripts/render_build.mjs` + `render.yaml` deploy both static sites on Render; `tools/agentify/` vendored build/serve/partner-check scripts and templates; `_headers` / `vercel.json`; `AGENTS.md`; tests use `node --test`.
- **Run locally (Node 22+):**
  - `npm run dev` → caller `http://127.0.0.1:8080/`, partner `http://localhost:8081/` (different host names keep local key cookies apart). Or `npm run serve:caller` / `npm run serve:peer`.
  - `npm test` (40 Node tests), `npm run check:networks`, `npm run check:partners` (servers running).
  - Never hand-edit generated files (`*.network.json`, `agent-mcp.json`, `.well-known/*`, `bridge/action-bridge.html`, `bridge/agent-manifest.json`, `runtime/`). Change HOCON/manifest/actions and run `npm run build:networks`.
- Current live deployment: caller `https://benchshield-ryju.onrender.com/`, partner `https://harbor-ehs-pickup-ryju.onrender.com/` (Render Blueprint `exs-dcod2q6k1f9s73bbrb40`).
- Current visual build predates `benchshield-ui`: bundled Instrument Serif + Manrope, mint/copper/cream dark-console editorial styling. This redesign migrates to `benchshield-ui` tokens, fonts and lab-manual direction.

## Before screenshots (full page, headless Chrome, no horizontal scroll at all widths)

- `docs/screenshots/ui-redesign/before-benchshield-360.png` (12092 px tall)
- `docs/screenshots/ui-redesign/before-benchshield-768.png` (8697 px)
- `docs/screenshots/ui-redesign/before-benchshield-1440.png` (6879 px)
- `docs/screenshots/ui-redesign/before-ehs-pickup-360.png` (9250 px)
- `docs/screenshots/ui-redesign/before-ehs-pickup-768.png` (7108 px)
- `docs/screenshots/ui-redesign/before-ehs-pickup-1440.png` (5928 px)

All six: `scrollWidth === innerWidth`, no console errors. Playwright not used.

## Production partner host check

Live DOM (headless Chrome on the deployed sites):
- Caller `#partner-host` = `harbor-ehs-pickup-ryju.onrender.com`, `#partner-link` href = `https://harbor-ehs-pickup-ryju.onrender.com/`.
- Partner `#caller-host` = `benchshield-ryju.onrender.com`, `#caller-link` href = `https://benchshield-ryju.onrender.com/`.

So the production panel does **not** show `localhost:8081` after JS runs: `app.js` derives the host from `SITE_CONFIG.partnerUrl` / `callerUrl`. However the raw HTML fallback text still contains `localhost:8081` (`<code id="partner-host">localhost:8081</code>` in caller HTML); if JS fails or is disabled, stale localhost text is shown. Redesign should remove the hard-coded localhost fallback (e.g. derive at render; default neutral text) while keeping the same JS derivation.

## JavaScript / assistant contract inventory

### Caller `sites/benchshield`

**Element IDs required by `BenchPage.ELEMENTS` (`js/app.js`) — missing id throws at load:**

`stat-chemicals`, `stat-danger`, `stat-caution`, `bench-summary`, `risk-summary`, `chemical-select`, `add-chemical`, `preset-chips`, `bench-message`, `inventory-list`, `compatibility-panel`, `zone-grid`, `generate-labels`, `print-labels`, `label-panel`, `label-count`, `partner-link`, `partner-host`.

**Element IDs used by `site.js` / runtime mount / anchors / ARIA:**

- `assistant-status`, `agent-app`; mount slots need `[data-ns-slot="header"]`, `[data-ns-slot="chat"]`, `[data-ns-slot="agents"]`, `[data-ns-slot="settings"]` inside `#agent-app`.
- Runtime creates and owns `#ns-msgs`, `.ns-msg.bot`, `.ns-consent`, `.ns-consent-title`, `#ns-input`, send/apply controls etc. Do not rename or remove these runtime expectations.
- `site.js` selectors: `#assistant-status`, `.prompt-chip[data-prompt]`, `#ns-input`, `#ns-msgs .ns-msg.bot`, `#ns-msgs .ns-consent`, `.ns-consent-title`. Prompt click writes `input.value`, dispatches `input` event, focuses `#ns-input`.
- Anchor/section IDs: `main`, `top`, `bench`, `plan`, `labels`, `pickup`, `sources`, `assistant`; heading IDs `hero-heading`, `bench-heading`, `plan-heading`, `labels-heading`, `pickup-heading`, `sources-heading`, `assistant-heading`.
- Decorative SVG gradient/filter IDs currently `bs-g1`, `bs-g2`, `bs-g3`, `bs-blur` (only interior SVG references; replaceable during redesign if self-consistent).

**Attributes and ARIA hooks:**

- `label for="chemical-select"`; `#preset-chips role="group" aria-label="Sample benches"`; `#bench-message role="status" aria-live="polite" hidden`; prompt row `role="group" aria-label="Example questions"`; prompt buttons `data-prompt="..."` (three literal prompt strings); `#assistant-status role="status"`; `data-ns-slot` on 4 slots; section `aria-labelledby`; `aria-hidden="true"` on decorative dots/arrows/SVG.
- Dynamic app.js output classes (styling hooks, tests only depend indirectly on list children): inventory rows `.chem-row` > `.chem-index`, `.chem-info` > `.chem-main` (`.chem-name`, `.chem-formula`), `.chem-meta` (`.chip chip-<group>`, `.chem-hazard`), remove `button.button.button-quiet[aria-label="Remove <name>"]`; empty state `li.empty-state > p` (**test asserts `#inventory-list.children[0].children[0].textContent` matches /empty/i**); risk rows `.risk-row.risk-<danger|caution>` > `.risk-index`, `.risk-body` > `.risk-head` (`.risk-badge.risk-badge-<level>`, `.risk-title`), `.risk-pair`, `.risk-guidance`, `.risk-source`; zones `.zone-card.tone-<tone>` > `.zone-top` (`.zone-sign`, `.zone-index`), `.zone-name`, `.zone-guidance`, `.zone-list > li`; labels `.label-card` > `.label-top` (`.label-code`, `.label-zone`), `.label-name`, `.label-formula`, `.label-group`, `.label-hazard`, `.label-bottom` (`.label-barcode`, `.label-foot`). Labels clear on inventory change; disabled state on `#print-labels`.
- Tests directly assert: `#stat-chemicals` `"7"`, `#stat-danger` `"3"`, `#stat-caution` `"0"`, `#bench-message` text, `#label-count` text (`"3 labels ready"`, `"No labels generated yet"`), `#label-panel.children.length` (3 labels / 1 empty-state), `#print-labels.disabled`, `#preset-chips` has 3 buttons with text `"Solvent shelf"`, `#chemical-select.value` resets to `""`, `#inventory-list` first child text, and `#partner-host` text equals `new URL(SITE_CONFIG.partnerUrl).host`.

**Events bound by caller page code:**

- `#add-chemical` click → read `#chemical-select.value` → `App.page.addChemical(id)` → reset select to `""` on success.
- `#generate-labels` click → `App.page.generateLabels()`.
- `#print-labels` click → `window.print()` (guarded).
- Preset chip buttons (created by app.js inside `#preset-chips`) click → `loadSampleBench(presetId)`.
- Dynamic Remove buttons click → `removeChemical(id)`.
- Prompt chip click → fills/focuses `#ns-input` (no auto-send).
- Runtime boot (`site.js` → `boot("#agent-app", { originUrl, sandboxWorkerUrl })`), consent focus handling, runtime-owned dialog/chat events.

**Action/network contracts (never change):** manifest `actions.agentTools` names; `site-actions.js` action names/schemas/effects/descriptions; `bridge/bridge-actions.js` names `list_bench_chemicals`, `check_compatibility`, `callerOrigins: ["*"]`; `SITE_CONFIG` export field names/format (`partnerLabel`, `partnerUrl`, `partnerNetworkUrl`, `demoNote`) because `scripts/set_origins.mjs` regex-rewrites `partnerUrl: "..."`, `partnerNetworkUrl: "..."` and `render_build.mjs` relies on it; HOCON network/front agent names; runtime folder untouched.

### Partner `sites/ehs-pickup`

**Element IDs required by `PickupPage.ELEMENTS` (`js/app.js`):**

`stream-list`, `window-list`, `stream-count`, `window-count`, `next-window-day`, `next-window-date`, `next-window-time`, `next-window-location`, `next-window-slots`, `caller-link`, `caller-host`.

**`site.js` / runtime / anchors:**

- `assistant-status`, `agent-app` with `data-ns-slot` header/chat/agents/settings; runtime `#ns-*` selectors same as caller; `.prompt-chip[data-prompt]` (three prompts).
- Section/anchor IDs: `main`, `top`, `streams`, `windows`, `how`, `limits`, `assistant`; heading IDs `hero-heading`, `streams-heading`, `windows-heading`, `how-heading`, `limits-heading`, `assistant-heading`.
- Attributes: prompt row `role="group" aria-label="Example questions"`; `#assistant-status role="status"`; `data-ns-slot`; `aria-labelledby`; `aria-hidden`.
- Tests assert: `#stream-count` `"6"`, `#window-count` `"4"`, `#stream-list.children.length` `7` (6 streams + not-accepted row), `#window-list.children.length` `4`, `#caller-link` href equals `SITE_CONFIG.callerUrl`, `#caller-host` text equals `new URL(SITE_CONFIG.callerUrl).host`.
- App-generated classes: stream rows `.stream-row` > `.stream-index`, `.stream-head` (`.stream-id`, `.stream-name`, `.stream-examples`), `.stream-rules` (`.stream-rule`, `.stream-note`), last `.stream-row-muted`; window tickets `.window-card[data-window]` > `.window-top` (`.window-day`, `.window-id`), `.window-date`, `.window-time`, `.window-location`, `.window-foot` (`.window-slots`, `.window-stamp`). Hero pass set via the five `next-window-*` IDs.
- Events bound on partner page: `#caller-link` href set on start; prompt chips fill/focus `#ns-input`; runtime boot/chat/consent; no add/remove flow on partner page.
- `SITE_CONFIG` fields (`callerLabel`, `callerUrl`, `callerNetworkUrl`, `demoNote`) rewritten by `set_origins.mjs` — keep exact names/format. Manifest/network/action contracts (`get_pickup_state`, `list_accepted_streams`, `list_pickup_windows`, `request_pickup`, caller origins) unchanged.

**Pickup window (`bridge/pickup-window.js`, generated into popup on partner origin):**

- Dynamic field IDs/names: `pickup-name` (`name`, text, autocomplete `name`), `pickup-email` (`email`, type email, autocomplete email), `pickup-room` (`room`, text, autocomplete off); labels `for` match; `aria-describedby="pickup-<field>-error"`; error `<p>` IDs `pickup-name-error`, `pickup-email-error`, `pickup-room-error` plus a `role="alert"` request error paragraph; `aria-invalid` toggled `"true"/"false"`; focus moves to first invalid field.
- Dynamic structure/classes styled by partner CSS: `body.pickup-window`, `.window-header`, `.brand`, `.brand-mark`, `.window-tag`, `main`, `.window-intro`, `.eyebrow`, `.window-card`, `.window-note`, `.field`, `.field-error`, `.window-actions`, `.button.button-primary` (confirm, text "Request this demo pickup"), `.button.button-secondary` (Cancel), `.window-confirmation`, `.reference`.
- Events: form `submit` → validate/details/store; Cancel button click; promise resolves `{ok:true, reference, summary, note}` or cancel refusal; popup lifecycle/90-second budget belongs to copied runtime and is not changed.

## Copy/behaviour constraints from `benchshield-ui` and prompt

- Keep every safety warning/privacy notice meaning and condition; keep the demo/fictional-pickup clarity; do not remove "Open Agentic Web" wording without asking.
- Never change compatibility rules, chemical data, severity levels, cited sources, consent/partner-window flows, action/tool names/schemas, element ids/data attributes/form names/ARIA hooks used by scripts/agents.
- WCAG 2.2 AA contrast, visible focus, 44px touch targets, full keyboard, severity by text + icon, 360/768/1440 widths, print preview of labels.

## 10 worst visual and usability problems actually visible

1. **Product reads as a luxury editorial landing page, not a lab-safety manual.** Serif display type (`Instrument Serif`), italic accent words ("before", "Harbor EHS."), blurred teal "chemical bloom", glow gradients, rounded pill buttons/chips and mint/cream palette dominate every screen; required `benchshield-ui` tokens (`#14171A`, `#F4F3EE`, `#FFFFFF`, `#D6D4CB`, `#FFCC00`) and type (`Barlow Semi Condensed`, `IBM Plex Sans`, `IBM Plex Mono`) are absent.
2. **Hero is overloaded and off-brief.** It contains a "open agentic web demo · lab safety desk" pill eyebrow, two competing CTAs ("Build the bench ↓" + "Ask the assistant"), the three counters, and a decorative reaction preview with abstract gradient blob; the preview is not framed by the signature thick `--signal` hazard-label frame and the counters belong at the bench.
3. **Header has redundant links and icon-like decoration.** "BS" monogram + 5 nav anchors + duplicate "Ask the bench ↓" action; at 360px it hides the action and makes the nav horizontally scrollable with no visible affordance; arrows are used as icons inside labels/buttons.
4. **The bench is not the center of the page.** The large hero pushes the bench tool down; counters live in the hero instead of above the working panels; on 360px all six inventory rows precede the first finding, so users scroll a long way before seeing any conflict; panels are large rounded cards with shadows instead of calm lab-manual surfaces.
5. **Too much prohibited decoration and numbered eyebrows.** Every section has boxed numbered eyebrows (`01`–`05`) and pill/mono uppercase labels, despite numbers only being meaningful on the pickup sequence; gradients, glows, glass blur, drop shadows and large 18–28px radii repeat across both sites, creating "generated landing page" noise.
6. **Findings severity lacks icons and hierarchy.** Danger/Caution findings use small colored text badges only (no icon), and every finding is a similar dense row; there is no visual scan aid beyond color order; the right column runs much longer than the inventory column at 1440px, leaving a large lopsided empty area.
7. **Storage plan is a generic card grid.** Five identical dark cards with colored top borders (stacked into a long mobile column) read as feature cards, not a cabinet/shelf layout; users cannot map zones to physical cabinets/shelves at a glance, and guidance text is tiny/low contrast.
8. **Labels section is mostly an empty placeholder and lacks real label proportions.** Default state shows a dashed empty box; there is no preview of the actual sticker/label aspect ratio or print layout until generation; label cards are decorative with a barcode graphic and tiny codes; print behavior cannot be judged from the page.
9. **Pickup section is jargon-heavy, dense and buries the key disclosure.** Headings/cards use "Partner site · two origins", "Agentic peer", "02 / HARBOR EHS", "caller site"; long step paragraphs plus a large low-contrast box bury the critical facts (what is sent to the partner vs the LLM provider, request text not filtered) far below the action on mobile. Raw HTML fallback still says `localhost:8081`; production JS does update it to the configured onrender host (verified), but the fallback should be derived/removed.
10. **Assistant is an enormous afterthought with weak setup/error states.** The runtime mount is 540–700px tall with a large blank white chat area and the full provider/key settings form expanded; default state only shows "API key required" plus pills/branding, with no clear setup → conversation → error state overview; at 360px the caller page is 12,092px tall (partner 9,250px) and the assistant sits after a very long scroll; prompt chips add more pill clutter.

The partner site shares the same visual/style problems (serif italic hero, pill eyebrows, numbered labels, glows/gradients, ticket cards, assistant wall); its stream list is clearer than the caller's storage cards.

## Proposed plan (awaiting approval)

- **Phase 0.5 — safety net (after approval):**
  - Install `@playwright/test`, `@axe-core/playwright`, Chromium as dev dependencies (needs npm network; ask before install is satisfied by approval). Move/adjust `tests/ui.spec.js` (already staged from attachment) default URL to `http://127.0.0.1:8080`, add `playwright.config.js` with webServer starting both sites via `scripts/dev.mjs` (or separate webServer entries), reuse existing server.
  - Add behavior tests on the **old** UI: every preset's findings snapshot, add/remove chemical, generate/clear labels, print button state, peer stream/window data and pickup-window validation/confirm/cancel (where runnable), plus existing `npm test`/network checks unchanged. Run full suite and report pre-existing failures (the new visual snapshot test will fail until approved baselines; axe may flag current issues — report honestly).
  - Add `.github/workflows/ui-tests.yml` for pushes/PRs. Note: pushing workflow files previously failed due to GitHub OAuth app missing `workflow` scope; will add the file and flag push permission need rather than bypassing.
- **Phase 1 — foundations:** Replace current tokens/fonts/radii with `benchshield-ui` tokens; bundle OFL woff2 for Barlow Semi Condensed 600/700, IBM Plex Sans 400/500, IBM Plex Mono 400/500 (local, same families as specified Google Fonts, keeps no-third-party-request rule); type scale 14/16/18/24/32/56 (hero 40 mobile), spacing 4/8/12/16/24/32/48/80, radius 4 controls / 8 panels, max-width 1200, 12-col grid, 16px phone gutter; base 16px/Manrope→IBM Plex Sans; button/input/panel/focus styles; remove dead duplicate CSS (current 47KB/40KB stylesheets rewritten).
- **Phase 2 — layout in order:**
  1. Header: wordmark "BenchShield" only (no monogram), four anchors (Bench, Plan, Labels, Pickup) + one action ("Ask the assistant" linking `#assistant`); no arrow glyph icons.
  2. Hero: 2 columns; left headline (Barlow, no italic accent words), one sentence, one primary button; right reaction preview inside the single thick `--signal` hazard-label frame; counters removed from hero.
  3. Bench: counters row on top (chem/danger/caution), inventory left + findings right, danger first, stack on phones; helpful empty state with one-click sample loading; keep all IDs/actions and tests.
  4. Storage plan: cabinet/shelf structure (e.g. labelled bays/shelves grouped by storage group) instead of generic cards.
  5. Labels: true sticker/label proportions, hazard-frame echo, clean print sheet isolation and preview; keep generate/print behavior.
  6. Pickup: compact 3-step sequence beside partner panel; technical detail can sit in a disclosure, but what is sent to partner/LLM and "request text is not filtered" stay visible next to the action; host derived from config, remove stale localhost fallback; replace "caller site/two origins/Agentic peer 02" jargon in headings with plain language; keep demo/fictional-pickup clarity and keep "Open Agentic Web" wording unless you approve removing it.
  7. Assistant: clear setup / conversation / error states around the unchanged runtime mount (heading, short setup guidance, status/errors, styled prompt chips as real buttons, compact settings presentation via existing CSS vars only if safe); keep runtime untouched and all prompt/consent behavior intact.
  8. Sources: plain reference list (no bordered card/arrow decoration).
  9. Apply the same design system to Harbor EHS Pickup (stream list, ticket windows, pickup section, assistant, sources) with its own heading copy in plain language.
- **Phase 3 — copy pass:** plain/specific/short; cut demo jargon in headings; verify production host derivation; never invent claims/numbers; keep all disclaimers, privacy conditions, consent facts and "Open Agentic Web" wording (ask first if removal seems needed).
- **Phase 4 — verify & evidence:** before/after at 360/768/1440; Playwright behavior tests unchanged passing (findings identical for every sample); label generation + print preview (`page.emulateMedia({media:'print'})`/PDF screenshot); assistant tools/consent + Harbor EHS flow with scripted/mocked model (state what cannot be tested without real provider key); keyboard pass, axe/contrast, no console errors, no horizontal scroll; run `web-design-guidelines` review on changed files and fix real findings; run `ui-reviewer` subagent after each phase and fix blockers (stop/ask after two failed rounds); commit after each phase on `ui-redesign`; do **not** push or deploy without explicit approval.

## Open questions before starting Phase 0.5

1. Approve the plan and Playwright dependency install (`@playwright/test`, `@axe-core/playwright`, Chromium)?
2. Confirm keeping "Open Agentic Web" wording (planned in hero meta/footer and page copy; not removing it).
3. For the header's one action: use "Ask the assistant" (links to the assistant section) with four anchors Bench/Plan/Labels/Pickup — okay?
4. Pushing the new GitHub Actions workflow needs `workflow` scope on the GitHub credential (previous workflow push was rejected); do you want to re-auth/allow that, or keep the workflow committed locally only for now?
