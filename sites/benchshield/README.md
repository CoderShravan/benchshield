# BenchShield (caller site)

BenchShield is the main site in this repo: a chemical safety desk for small labs and makerspaces. The visitor reviews and edits a small bench inventory, sees flagged incompatible pairs with guidance and sources, gets a storage-zone plan and printable labels, and can ask the assistant to request a demo waste pickup from the Harbor EHS Pickup partner site.

## Run locally

From the repo root (`npm run dev` serves both sites):

```sh
npm run serve:caller
```

Open <http://127.0.0.1:8080/>. The bench, plan and labels work with no key. For the assistant, open **AI model settings** and connect Otari/OpenRouter or paste a provider key with browser CORS. On loopback the runtime may keep the key in a host cookie shared across local ports; afterwards use **Delete setup** and close the tab. Keep keys low-limit.

## Files

```text
index.html                    page markup, prompt chips and assistant mount
styles.css                    design tokens, site styles + assistant layout/overrides
fonts/                        bundled Barlow Semi Condensed, IBM Plex Sans, IBM Plex Mono (OFL, licenses included)
site.js                       mounts the assistant, consent-card focus handling and prompt chips
site-actions.js               page action definitions wrapping App.page
js/app.js                     App.page, DOM rendering and control handlers
js/bench-store.js             inventory, version, label state and rules
js/chemical-data.js           19 chemicals, 9 storage groups, 3 samples, sources
js/compatibility.js           deterministic pair rules and zone grouping
js/page-dom.js                small DOM builder
js/site-config.js             partner URL/label rewritten by scripts/set_origins.mjs
benchshield_desk.hocon        source for the network
benchshield_desk.network.json generated: do not edit
agent-manifest.json           public manifest (network, router, peer policy, actions)
agent-mcp.json                generated discovery copy
links.json                    empty link map
.well-known/                  generated discovery files
bridge/bridge-actions.js      public reads shared with other sites
bridge/action-bridge.html     generated: other sites load this in a hidden frame
bridge/agent-manifest.json    generated
runtime/                      browser runtime copied unchanged from agentify-website
tests/                        Node tests and DOM stand-ins
_headers, vercel.json         static-host CORS/CSP headers
favicon.svg
```

## Network

- Name: `benchshield_desk`; local network URL: `http://127.0.0.1:8080/benchshield_desk` (folder holding `agent-manifest.json`, then the network name).
- Front agent: `safety_advisor`.
- Specialist: `compatibility_chemist`, called for chemistry/storage explanations.
- Default model hint: `alibaba/qwen3.8-flash` on hosted Otari (`https://api.otari.ai/api/v1`). The visitor's chosen router/model/key takes precedence.

### Actions

| Action | Effect | Wraps | Notes |
| --- | --- | --- | --- |
| `get_bench_state` | read | `App.page.getState()` | Inventory, analysis, zones, labels, catalog, presets, today, page facts |
| `add_chemical` | write | `App.page.addChemical(id)` | Catalog enum; duplicate add is a no-op with a message; clears stale labels |
| `remove_chemical` | write | `App.page.removeChemical(id)` | Refuses when not on the bench; undoable by adding it back or loading a sample |
| `load_sample_bench` | write | `App.page.loadSampleBench(preset)` | Replaces the bench with a sample preset; clears labels |
| `generate_storage_labels` | write | `App.page.generateLabels()` | Refuses on an empty bench; updates the visible label sheet |
| `list_bench_chemicals` | read (bridge only) | pure `ChemicalData.catalog()` | Shared with `*`: public catalog and rule sources only |
| `check_compatibility` | read (bridge only) | pure `Compatibility.analyze(ids)` | Shared with `*`: public deterministic check for 2-14 catalog ids |

The assistant's visible chat is not the only way to use the site: every button calls the same `App.page` methods. The page stays fully usable if the assistant fails to boot.

## Linked site: Harbor EHS Pickup

- Partner network URL (local): `http://localhost:8081/harbor_ehs_pickup`
- `allowed_peers`: `["http://localhost:8081"]`, `peer_policy.mode: "closed"`
- Consent card: shows "Harbor EHS Pickup", host `localhost:8081`, the first 140 characters of the request, a token estimate and Allow / Always allow / Decline. Always allow covers that host until the page reloads. Declining sends nothing. The full request text is sent if allowed, so the agent is told to keep it under 140 characters and free of personal details; the runtime does not enforce that.
- Request contents: short text the model writes, intended to carry stream ids, total container count (at least one per stream), total litres (at most 4 L per container) and a pickup window id or "next available window". It must not contain names, emails, rooms or other personal details. The visitor should read the visible prefix on the card.
- What the partner can reach: two bridge reads, `list_accepted_streams` and `list_pickup_windows`, shared only with this origin, plus the irreversible `request_pickup` write. The partner network runs in this browser on the visitor's router/key; the key is never sent to the partner origin.
- `request_pickup` opens after Allow and a click on **Open Harbor EHS Pickup**, in a window on the partner origin (`http://localhost:8081`). The visitor reviews the summary, types name/email/room there and confirms or cancels. The caller runtime closes that window as soon as the action resolves, so the reference to rely on is the one in the chat: `{ok: true, reference, summary, note}` or a cancel refusal. A call costs more than the card's token estimate (the card counts only the request).
- Time budget: one call per partner per visitor message, at most 4 partner calls per message, 90 s of message budget. Only the consent card pauses the budget; the "Open" prompt and typing in the partner window count against the 90 seconds. Complete pickup promptly; if the turn times out after confirming, nothing durable was recorded. A partner that never answers leaves the chat waiting; reload the page.

The partner URL is local-only until you run `npm run set-origins -- --caller <caller origin> --peer <peer origin>` and rebuild. The tool name derived from the URL is `harbor_ehs_pickup`; keep the "How to work" line in the hocon and `link_labels` in sync with the new URL.

## Callable by others

- BenchShield's bridge shares `list_bench_chemicals` and `check_compatibility` with every origin (`["*"]`) because they return only public catalog facts and encoded rules.
- Both `safety_advisor` and `compatibility_chemist` list those bridge reads, and the front agent is told that an external call gives it those reads instead of the page tools. It cannot change a caller's page.
- A calling site's visitor may also receive a consent card for Harbor EHS Pickup if the BenchShield network it loads tries to call its own partner (each hop repeats the consent check).
- Check this site as a caller would:

```sh
node tools/agentify/scripts/check_partner.mjs http://127.0.0.1:8080/benchshield_desk --origin https://caller.example
```

## What the assistant can and cannot do

It can read and edit the catalog bench, load sample benches, explain flagged pairs and storage zones (via `compatibility_chemist`), generate labels, and ask Harbor EHS Pickup for a demo pickup. It declines to identify unknown chemicals, read full SDS documents, give medical advice, guarantee safety, buy chemicals, arrange real disposal or keep data after the tab closes. If someone is exposed or gas is released, it is instructed to tell the visitor to leave, call emergency services and contact poison control.

## Test

From the repo root:

```sh
npm test
npm run check:networks
npm run check:partners   # both servers running
```

Last local results (2026-12-26, after fixes from the test-engineer review): 40 tests passed across both sites; network checks OK with no warnings; partner checks OK both directions; local conformance `PASS` with the real model request skipped (no Otari key set) and expected local WARNs: `S2 site.https` (loopback http) and `P4 page.asks` because `remove_chemical` is an undoable write whose name contains "remove". Live model behavior and the hosted HTTPS run have not been tested in this repo.

## Limits and privacy

- Static hosting only. Inventories, labels and page state live in the tab and reset on reload.
- Everything in the network file and instructions is public. No keys or personal data belong in it.
- The visitor's BYOK key stays in this browser and goes only to the chosen router. On loopback it may be mirrored to a host cookie; use a low-limit key and delete the setup afterwards.
- `read` and `write` site tools run without a dialog; the only irreversible action (`request_pickup`) is confirmed in the partner's own window on the partner origin. The runtime closes that window once the action resolves; the chat carries the reference.
- The 90-second message budget keeps running while the action-window prompt and the partner pickup window are open (the consent card pauses it). If the turn times out after confirming, the demo request lived only in the closed window and the chat shows a timeout error instead of a reference.
- The consent card shows only the first 140 characters; the full request text is sent. Keep requests short and check the card.
- Demo safety content: 19 chemicals, 16 rules, sourced in `docs/SOURCES.md`; not a substitute for SDS/EHS review or emergency advice.
- Host the two sites on different origins and serve `agent-manifest.json`, `benchshield_desk.network.json`, `links.json`, `agent-mcp.json` and the `.well-known/` files with `Access-Control-Allow-Origin: *`. Do not block framing for `bridge/`. `_headers` and `vercel.json` already do this.
