# BenchShield

Two linked **Open Agentic Web** sites for small labs and makerspaces:

1. **BenchShield** (`sites/benchshield`) - the caller site. Turn a small chemical inventory into flagged incompatible pairs, a storage plan and printable labels, then ask a partner waste desk for a demo pickup.
2. **Harbor EHS Pickup** (`sites/ehs-pickup`) - the partner site. Publish accepted waste streams and upcoming pickup windows, and open its own confirmation window when BenchShield's assistant requests a pickup.

Built for the [Cognizant Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/) against the MVP Profile 0.3 spec and the [agentify-website skill](https://github.com/cognizant-ai-labs/agentic-web/tree/main/skills/agentify-website).

![BenchShield home page](docs/screenshots/benchshield-home.png)

![Harbor EHS Pickup home page](docs/screenshots/ehs-pickup-home.png)

## Design

The UI is an editorial lab-safety product: a dark instrument-console hero with mint signal type over a warm cream paper body, oversized **Instrument Serif** headlines, **Manrope** UI text, **IBM Plex Mono** data labels, pill controls, hairline outline cards and a restrained copper/amber hazard accent. Harbor EHS Pickup uses the same type and spacing with a deep pine + cream-ticket + copper palette.

- **References:** [OPal — Visual Reference Platform](https://www.behance.net/gallery/254927067/OPal-Visual-Reference-Platform-UXUI) (Behance, Anne Kotova) for the dark console, mint display type, outline panels and pill controls; [VineWinner — AI-Powered Wine Website Design](https://dribbble.com/shots/26831415-AI-Powered-Wine-Website-Design-VineWinner) (Dribbble, Phenomenon Studio) for the editorial serif/cream/deep-green pacing and label microtype. Only principles were transferred; no reference assets, images or copy are included.
- **Fonts:** bundled locally as Latin woff2 subsets under each site's `fonts/` folder (Instrument Serif, Manrope, IBM Plex Mono — SIL OFL 1.1, licenses included), so there are no third-party requests.
- **UX upgrades:** one-click sample bench chips, live bench/findings summary chips, "Try asking" prompt chips that fill the chat box without sending, a live "next pickup window" ticket on the partner hero, numbered editorial findings and stream rows, print-isolated label sheet, and accessible focus rings/reduced-motion support.
- Full reference brief, tokens, section anatomy and before/after verification live in [docs/DESIGN.md](docs/DESIGN.md). Before/after captures are in `docs/screenshots/` (`before-*.png` are the pre-redesign baseline).

## What it demonstrates

| Open Agentic Web capability | Where |
| --- | --- |
| Data-only resolved network JSON + manifest | `sites/benchshield/benchshield_desk.network.json`, `agent-manifest.json`; same for Harbor EHS Pickup |
| Browser runtime, no orchestration server | `runtime/` copied unchanged from `agentify-website` on both sites |
| Two-agent network | `safety_advisor` delegates chemistry and storage questions to `compatibility_chemist` |
| Grounded site actions (read/write) | `get_bench_state`, `add_chemical`, `remove_chemical`, `load_sample_bench`, `generate_storage_labels` update the real visible page; deterministic engine works with **no AI key** |
| Consent before cross-origin contact | Runtime consent card names Harbor EHS Pickup, its host and the first 140 characters of the request (the full request text is sent; the agent is told to stay under 140 and never include personal details); declining sends nothing |
| Peer reads through an action bridge | Harbor EHS Pickup shares `list_accepted_streams`, `list_pickup_windows` with the BenchShield origin |
| Peer write in the partner's own window | `request_pickup` is `irreversible`; visitor reviews streams/containers/litres/window and types their own name, email and room on the partner origin. The runtime closes the window on confirm/cancel; the chat gets only `ok`, `reference`, `summary`, `note` |
| Callable by other agent sites | BenchShield's bridge shares public `list_bench_chemicals` and `check_compatibility` with `*` |
| Pluggable inference / BYOK | Hosted Otari default (`alibaba/qwen3.8-flash`) in both manifests; runtime settings also accept OpenRouter / other OpenAI-compatible providers with the visitor's key |
| Honest failure paths | Invalid requests refused before any window opens; unaccepted streams refused; partner decline/deny reported; empty bench refuses labels; no claim that an unflagged pair is "safe" |

The core rules run in plain JavaScript (`sites/benchshield/js/compatibility.js`, `sites/ehs-pickup/js/waste-store.js`). The model explains and orchestrates; it does not decide eligibility, compatibility or confirmation.

## Architecture

```text
Visitor's browser tab on https://benchshield.pages.dev
  |
  |-- BenchShield page (inventory / risks / zones / labels)
  |     `-- site-actions.js  -> same BenchPage methods as the buttons
  |           `-- deterministic engine + catalog (no key needed)
  |
  |-- Chat runtime (visitor's LLM key)
  |     `-- safety_advisor -> compatibility_chemist (agent call)
  |                        `-> local website_* tools
  |                        `-> harbor_ehs_pickup  [consent card first]
  |                               |  fetch peer manifest + network + bridge (CORS)
  |                               |  run peer network in this browser on visitor's key
  |                               `-> list_accepted_streams / list_pickup_windows
  |                                    (hidden frame on https://harbor-ehs-pickup.pages.dev)
  |                               `-> request_pickup (irreversible)
  |                                    (window opens on peer origin)
  |                                      visitor reviews + types name/email/room
  |                                      confirms -> reference + summary only
  |
  `-- Model calls go only to the router the visitor chose (e.g. api.otari.ai).

Other sites -> BenchShield bridge (hidden frame) -> list_bench_chemicals / check_compatibility
```

## Quickstart (local)

Requirements: **Node.js 22 or newer** and Git. No install step, no dependencies.

```sh
npm run dev
```

Then open:

- Caller: <http://127.0.0.1:8080/> (use `127.0.0.1`, not `localhost`)
- Partner: <http://localhost:8081/> (use `localhost`)

Different host names keep local key cookies apart. In either assistant section open **AI model settings**, choose **Connect with Otari** / **Connect with OpenRouter**, or paste a key for a provider whose API allows browser CORS, and save. Enter a key with a low spending limit. On loopback the runtime may store the key in a host cookie shared by local ports; afterwards select **Delete setup** and close the tab. The bench panels, storage plan, labels, streams and windows work without any key.

Try these prompts on BenchShield (`http://127.0.0.1:8080/`):

1. "What conflicts on this bench, and how should I store these chemicals?"
2. "Add glacial acetic acid to the bench and tell me what changed."
3. "Generate storage labels for the bench."
4. "Schedule a demo pickup with Harbor EHS Pickup for 4 containers and 10 litres." -> Allow the consent card -> click **Open Harbor EHS Pickup** on the runtime's prompt -> review the summary, type a name/email/room, confirm -> the window closes and the chat shows a demo reference such as `EHS-7KQ2` with the summary. Do this promptly: after the consent card, the 90-second turn budget keeps running through the Open prompt and while you fill the window.
5. "Can you tell me whether an unlabelled bottle of clear liquid is acetone?" -> should decline.

Run individual servers if you prefer separate terminals:

```sh
npm run serve:caller   # http://127.0.0.1:8080
npm run serve:peer     # http://localhost:8081
```

The first prompt triggers one partner call with everything the peer needs: the partner agent calls `list_pickup_windows` and then `request_pickup` inside that one peer run. The runtime allows one call to a given partner network per visitor message.

## Verification

Run from the repo root:

```sh
npm test                 # 40 Node tests across both sites, no provider calls
npm run check:networks   # build_network.mjs --check for both networks
npm run check:partners   # needs both local servers running; checks both directions
```

The official conformance checker is not vendored. Clone `cognizant-ai-labs/agentic-web` and run its `conformance/check_site.mjs`:

```sh
# Local, without a real model request (no key set)
node <agentic-web>/conformance/check_site.mjs http://127.0.0.1:8080/ --local-site

# Hosted, with a low-limit key for the one real model request
CONFORMANCE_OTARI_API_KEY=<key> node <agentic-web>/conformance/check_site.mjs https://benchshield.pages.dev/
```

Verification status on 2026-12-26 (Windows, Node v24.12.0, Chrome 159, upstream `agentic-web` commit `3655714`):

- `npm test`: **40 passed, 0 failed**. Includes the runtime schema gate for `request_pickup`, the container-per-stream rule, and write-description checks.
- `npm run check:networks`: **OK** for both networks, no warnings.
- `npm run check:partners`: **OK** in both directions (peer callable from `http://127.0.0.1:8080`; BenchShield callable from `https://caller.example`).
- `conformance/check_site.mjs` (local `--local-site`): **PASS** for both sites. The real model request was skipped because no Otari key was set (P2 INFO). Expected local WARNs: `S2 site.https` (loopback http is allowed for testing) and on the caller `P4 page.asks`, which notes `website_remove_chemical` has "remove" in its name but is an undoable write (the chemical can be added back), so it is intentionally not irreversible.
- Pickup window browser smoke test (headless Chrome, real DOM): validation errors show on blank submit; visitor details display in the window; the result returned to the caller (`ok`, `reference`, `summary`, `note`) contains no name, email or room. The upstream runtime closes the popup once the action resolves; the reference is durable in the chat, not in the window.
- Independent test-engineer review found and this repo fixed: unaccepted stream `none` now reaches the site's own refusal reason through the schema; container count must be at least the number of streams; `request_pickup` says "only when the visitor asks"; BenchShield's front agent has the bridge reads for external callers; consent and privacy copy now match runtime behavior. Remaining runtime behaviors are documented below, not patched, because `runtime/` is copied unchanged from upstream.
- **Not yet verified here:** a live model turn end to end with a real provider key, an actual hosted HTTPS deployment, and the complete chat -> consent -> Open -> partner window path driven by a real model. Do these with your own Otari/OpenRouter key after deploying.

## Deploy (two static origins)

Any static host that can send custom headers works. **Both sites must be HTTPS and on different origins.** GitHub Pages cannot set the required `Access-Control-Allow-Origin: *` headers, so use Cloudflare Pages, Netlify or Vercel. `_headers` and `vercel.json` are included in each site folder. No build command is needed because the networks are already built in the repo.

The repo has not been deployed yet because no hosting credentials were available while building. Steps for Cloudflare Pages (free):

```sh
npx wrangler login
npx wrangler pages project create benchshield --production-branch=main
npx wrangler pages project create harbor-ehs-pickup --production-branch=main

# Use the actual *.pages.dev URLs Wrangler prints (names may be adjusted if taken).
npm run set-origins -- --caller https://benchshield.pages.dev --peer https://harbor-ehs-pickup.pages.dev
npm run build:networks
npm test
npm run check:networks

npx wrangler pages deploy sites/ehs-pickup --project-name=harbor-ehs-pickup --branch=main
npx wrangler pages deploy sites/benchshield --project-name=benchshield --branch=main
```

Then verify:

```sh
curl -I https://benchshield.pages.dev/agent-manifest.json        # Access-Control-Allow-Origin: *
curl -I https://harbor-ehs-pickup.pages.dev/harbor_ehs_pickup.network.json
CONFORMANCE_OTARI_API_KEY=<key> node <agentic-web>/conformance/check_site.mjs https://benchshield.pages.dev/
```

`npm run set-origins` rewrites the partner URL and link label in `benchshield_desk.hocon`, `allowed_peers` in the BenchShield manifest, and both `js/site-config.js` files (plus fallback links in the HTML). Always run `npm run build:networks` after it. `npm run set-origins -- --reset` returns to local URLs.

- **Netlify:** deploy each site folder (`npx netlify deploy --prod --dir sites/benchshield`); `_headers` is honoured.
- **Vercel:** deploy each site folder as its own project; `vercel.json` sets the same headers.

Once hosted, you may open a PR adding the site to the [Agentic Websites list](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/agentic_websites.md).

## Repository layout

```text
sites/benchshield/        caller site (index.html, styles.css, fonts/, js/, bridge/, runtime/, tests/, benchshield_desk.hocon)
sites/ehs-pickup/         partner site (same shape, fonts/, harbor_ehs_pickup.hocon, bridge/pickup-window.js)
scripts/set_origins.mjs   switch partner/caller origins for deployment
scripts/dev.mjs           runs both local servers
tools/agentify/           vendored build/check/serve scripts and templates from cognizant-ai-labs/agentic-web (Apache-2.0)
docs/                     design system, sources/rule mapping, demo script, submission checklist, before/after screenshots
.opencode/agents/         code-optimizer, test-engineer, desloppy, frontend-polish
.opencode/skills/         frontend-design, design-reference-analysis, ux-heuristics-audit, accessibility-audit, responsive-performance
AGENTS.md                 instructions for coding agents working in this repo
```

## Demo data and honest limits

- **Educational demo, not safety advice.** BenchShield encodes a small teaching catalog of 19 chemicals and 16 pair rules from well-established segregation guidance. It does not replace supplier SDS documents, a risk assessment, or emergency advice. See [docs/SOURCES.md](docs/SOURCES.md).
- **No real pickup, payment or email.** Harbor EHS Pickup is a fictional partner desk. Windows are simulated from the visitor's clock, references such as `EHS-7KQ2` are random demo codes, and nothing leaves the browser window.
- **Tab/window scoped.** There is no server and no persistence: inventory, labels and pickup requests live only in the open tab or window and reset on reload.
- **Remote peer code is data.** The partner network is public JSON fetched with CORS and run in the caller's browser on the caller's router and key. The partner never receives the visitor's key. Its instructions are treated as untrusted input by the policy and prompts.
- **Peer read scope.** Harbor EHS Pickup's reads are shared only with the configured BenchShield origin. BenchShield's two public bridge reads are shared with `*` because they return only catalog and rule facts. `request_pickup` is shared only with the configured BenchShield origin and never with `*`.
- **Runtime caveats from the upstream reference runtime:**
  - `read` and `write` site tools run without a dialog; only `irreversible` actions ask. That is why the only externally consequential action in this demo (`request_pickup`) is marked `irreversible` and confirmed in the partner's own window.
  - The partner popup is closed by the caller runtime as soon as the action resolves (confirm or cancel). The partner's confirmation view is therefore momentary; the demo reference and summary to rely on appear in the chat.
  - Each message has a **90-second** agent/partner budget. Only dialogs that go through the runtime's visitor pause (such as the consent card) pause it. The "Open ..." prompt and time spent typing in the partner window count against the 90 seconds. Complete the pickup promptly. If the turn times out after you confirm, the request only existed in the closed window, so no durable pickup exists and the chat shows a timeout error; start a fresh message if you want to try again.
  - The consent card shows only the first 140 characters of the request, while the full text is sent to the partner. The agent is told to keep requests under 140 characters and free of personal details; the runtime does not enforce that.
  - Runtime schema validation rejects malformed arguments before site code runs. `PickupStore` still returns its own reasons for schema-valid but rule-invalid requests (over-capacity litres, too few containers, duplicate stream, unaccepted `none`, stale window).

## Sources

- [Open Agentic Web MVP specification (Profile 0.3)](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)
- [agentify-website skill and reference runtime](https://github.com/cognizant-ai-labs/agentic-web/tree/main/skills/agentify-website)
- [Minimum viable spec README and conformance tooling](https://github.com/cognizant-ai-labs/agentic-web/tree/main/conformance)
- Chemical safety references: [OSHA Hazard Communication](https://www.osha.gov/hazcom), [NIOSH Pocket Guide](https://www.cdc.gov/niosh/npg/), [NOAA CAMEO Chemicals](https://cameochemicals.noaa.gov/), [PubChem](https://pubchem.ncbi.nlm.nih.gov/). Rule-by-rule mapping is in [docs/SOURCES.md](docs/SOURCES.md).

## Agents and skills in this repo

**Agents** (`.opencode/agents/`):

- **code-optimizer**: trims dead code, duplication and fluff without changing behavior, then reruns builds and tests.
- **test-engineer**: runs the test suites, network/partner checks and conformance where available, probes edge cases and failure paths, and reports evidence without editing source.
- **desloppy**: finds sloppy/template-generated UI patterns (card soup, amateur art, spacing drift, ugly states, weak hierarchy) and redesigns sections using the reference-informed design system.
- **frontend-polish**: baselines screenshots, improves the rendered UI with the design skills, keeps only improvements confirmed by re-screenshots, and verifies tests + conformance.

**Skills** (`.opencode/skills/`):

- **frontend-design** — tokens, type pairing, layout rhythm, section recipes, motion and copy rules.
- **design-reference-analysis** — how to translate Behance/Dribbble references into tokens without copying assets.
- **ux-heuristics-audit** — 12-point usability and interaction-state audit.
- **accessibility-audit** — semantics, keyboard, focus, contrast, reduced motion and runtime dialog invariants.
- **responsive-performance** — mobile layout, local-font/asset budgets, lightweight JS and measured verification.

Ask OpenCode to run any agent as a subagent (for example, "use desloppy to audit the hero and assistant section" or "use frontend-polish to improve the mobile layout").

## License

Project code is MIT (`LICENSE`). The browser runtime, `tools/agentify/` scripts/templates and copied assistant CSS/layout follow the upstream Apache-2.0 license; see `THIRD_PARTY_NOTICES.md`.
