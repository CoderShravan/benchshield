# BenchShield repo guide for agents

Two static sites show a caller agent network and a peer agent network working together under the Open Agentic Web MVP profile.

- `sites/benchshield/` - caller site. Network `benchshield_desk`, front agent `safety_advisor` plus `compatibility_chemist`. It owns the bench inventory, deterministic compatibility engine and storage labels, and calls the partner for waste pickup.
- `sites/ehs-pickup/` - partner site. Network `harbor_ehs_pickup`, front agent `pickup_coordinator`. It shares accepted waste streams, pickup windows and a pickup-request write window through its action bridge.
- `tools/agentify/` - vendored copies of the `build_network.mjs`, `serve_site.mjs` and `check_partner.mjs` scripts from `cognizant-ai-labs/agentic-web` (Apache-2.0). See `THIRD_PARTY_NOTICES.md`.
- `sites/*/runtime/` - the browser runtime copied unchanged from the same repo. Never edit it.

## Commands

Run from the repo root:

```sh
npm run build:networks      # regenerate *.network.json, agent-mcp.json, .well-known/, bridge manifests
npm test                    # Node tests for both sites (Node 22+)
npm run check:networks      # build_network.mjs --check for both sites
npm run serve:caller        # http://127.0.0.1:8080
npm run serve:peer          # http://localhost:8081
npm run check:partners      # check_partner.mjs both directions (servers must be running)
```

## Hard rules

- Do not hand-edit generated files: `sites/*/*.network.json`, `agent-mcp.json`, `sites/*/.well-known/*`, `sites/*/bridge/action-bridge.html`, `sites/*/bridge/agent-manifest.json`. Change the `.hocon`, manifest or actions module and rebuild. The generated action bridge manifests are rewritten too; only `bridge/bridge-actions.js`, `bridge/pickup-window.js` and `js/*` are hand-written.
- Do not edit `sites/*/runtime/`.
- Agent instructions and published JSON are public: no keys, tokens or personal data in them.
- Local action writes return `{ok: false, reason, field}` and change nothing on refusal; unexpected failures throw (the runtime reports "unknown").
- An irreversible action on a local page must have a read-only check and a confirmation dialog. Currently the only irreversible write is the partner's `request_pickup`, confirmed in the partner's own window.
- Any helper added in `site-actions.js` wraps the page's own method; no business rules duplicated there.
- When changing URLs or origins, edit `sites/*/js/site-config.js` and the network/manifest through `scripts/set_origins.mjs`, then run `npm run build:networks`.

## Agents and skills

- `.opencode/agents/code-optimizer.md` - trims dead code, duplication and fluff without changing behavior. Run after implementation changes.
- `.opencode/agents/test-engineer.md` - runs the test suite, network/partner checks, browser conformance if available, and reports gaps without editing source.
- `.opencode/agents/desloppy.md` - finds sloppy/template-generated UI patterns and redesigns sections using the reference-informed design system.
- `.opencode/agents/frontend-polish.md` - baselines screenshots, improves the rendered UI, keeps only measurable improvements, and verifies tests + conformance.
- `.opencode/agents/ui-reviewer.md` - read-only reviewer for UI changes: runs Playwright, inspects 360/768/1440 screenshots when possible, checks the `Never change` list and reports PASS/FAIL/INCOMPLETE. Requires Playwright setup (Phase 0.5 of the redesign) before its test step can pass.
- `.opencode/agents/ui-redesigner.md` - primary lead for the phased BenchShield UI redesign under `benchshield-ui` (audit, safety net, foundations, layout, copy, verification) with user approval checkpoints.

Skills live in `.opencode/skills/`: `frontend-design` (tokens, type, section recipes), `design-reference-analysis` (translate references, do not copy), `ux-heuristics-audit`, `accessibility-audit`, `responsive-performance`, `benchshield-ui`, and `web-design-guidelines` (Vercel Web Interface Guidelines review snapshot).

**`benchshield-ui` is the owner-supplied product design system and guardrail for BenchShield UI, CSS, layout and copy changes.** For BenchShield visual work it takes precedence over the broader editorial direction in `frontend-design`/`docs/DESIGN.md`; the icon/illustration, state, accessibility, "Never change" and copy rules are hard constraints. The `ui-redesign` branch migrates both sites to this system (HTML, CSS, bundled fonts, docs, screenshots and tests together). The live Render deployment keeps the previous design until the branch is approved and deployed, so do not apply partial benchshield-ui restyles outside that migration. `design-reference-analysis`, `ux-heuristics-audit`, `accessibility-audit` and `responsive-performance` remain in force. Fonts currently bundled locally are Barlow Semi Condensed, IBM Plex Sans and IBM Plex Mono under each site's `fonts/` folder (OFL, see `THIRD_PARTY_NOTICES.md`).
