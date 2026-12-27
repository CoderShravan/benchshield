# Harbor EHS Pickup (partner site)

Harbor EHS Pickup is the peer agentic website in this repo. It publishes the waste streams it accepts and the next four demo pickup windows, and shares reads plus one irreversible pickup-request write through its action bridge. It is a fictional demo desk: no container is collected, no fee is charged and no email or text is sent.

## Run locally

From the repo root (`npm run dev` serves both sites):

```sh
npm run serve:peer
```

Open <http://localhost:8081/>. Use the host name `localhost` while the caller uses `127.0.0.1`: the two origins keep local cookie-scoped keys apart. The streams and windows work without a key; the assistant needs a key in **AI model settings** as on the caller site.

## Files

```text
index.html                    page markup, prompt chips and assistant mount
styles.css                    design tokens, site styles, pickup-window layout, assistant overrides
fonts/                        bundled Barlow Semi Condensed, IBM Plex Sans, IBM Plex Mono (OFL, licenses included)
site.js                       mounts the assistant, consent-card focus handling and prompt chips
site-actions.js               local page action (get_pickup_state)
js/app.js                     App.page, DOM rendering of streams and windows
js/waste-data.js              6 accepted streams, limits, demo terms, sources
js/pickup-schedule.js         upcoming Tue/Thu windows from the visitor's clock
js/waste-store.js             request validation, detail validation, demo reference
js/page-dom.js                small DOM builder and date helpers
js/site-config.js             caller URL/labels rewritten by scripts/set_origins.mjs
harbor_ehs_pickup.hocon       source for the network
harbor_ehs_pickup.network.json generated: do not edit
agent-manifest.json           public manifest
agent-mcp.json                generated discovery copy
links.json                    empty link map
.well-known/                  generated discovery files
bridge/bridge-actions.js      shared reads + registers the pickup write
bridge/pickup-window.js       the pickup request form and confirmation window
bridge/action-bridge.html     generated
bridge/agent-manifest.json    generated
runtime/                      browser runtime copied unchanged from agentify-website
tests/                        Node tests and DOM stand-ins
_headers, vercel.json         static-host CORS/CSP headers
favicon.svg
```

## Network

- Name: `harbor_ehs_pickup`; local network URL: `http://localhost:8081/harbor_ehs_pickup`
- Front agent: `pickup_coordinator` (one agent; it uses the local page read for its own visitors and the bridge tools when BenchShield calls).
- Default model hint: `alibaba/qwen3.8-flash` on hosted Otari.
- `allowed_peers`: `[]`; this partner calls no other agent network.

### Actions

| Action | Effect | Availability | Shared with | Wraps |
| --- | --- | --- | --- | --- |
| `get_pickup_state` | read | local-only | nobody (page only) | `App.page.getState()` |
| `list_accepted_streams` | read | bridge | BenchShield origin only | `WasteData.list()` + limits |
| `list_pickup_windows` | read | bridge | BenchShield origin only | `PickupSchedule.upcoming(now)` |
| `request_pickup` | irreversible, `confirmsInWindow: true` | bridge | BenchShield origin only | `PickupWindow.start()` -> `PickupStore` rules |

`bridge/bridge-actions.js` and `bridge/pickup-window.js` read the caller origin from `js/site-config.js` (`SITE_CONFIG.callerUrl`), so changing origins with `scripts/set_origins.mjs` updates the caller allow-list without editing bridge code.

### `request_pickup` request and confirmation

- Input: `streams` (1-6 ids from the accepted streams, each once; the schema also allows `none` so the site's own refusal reason reaches the model), `containerCount` (1-12 and at least the number of streams), `totalLitres` (schema 0.5-48, at most 4 L per container), `windowId` (from `list_pickup_windows`). No visitor details are accepted from the caller.
- The calling runtime's schema validation rejects malformed arguments (unknown stream id, container count outside 1-12 or non-integer, litres below 0.5 or above 48, extra fields) before this site's code runs. Missing required fields are schema-invalid. Schema-valid requests that break the site's rules (unaccepted `none`, duplicate stream, fewer containers than streams, litres over `4 x containerCount`, a past or unknown window id) return `{ok: false, reason}` before any window opens.
- A valid request opens a window on this origin showing the streams, containers, litres, window, location and demo terms. The visitor types name, email and room there. Blank/invalid fields show errors under each field and focus the first invalid input. The form notes that the calling chat's 90-second turn budget keeps running while the window is open.
- On confirm, the window briefly renders a confirmation with a reference such as `EHS-7KQ2`, the summary and the typed details. The calling runtime closes the popup as soon as the action resolves, so in practice the durable reference is the one shown in the caller's chat. The calling assistant receives only `{ok: true, reference, summary, note}`. Name, email and room stay in the window and are never in the result, so they do not reach the caller's model or page.
- On Cancel, the result is `{ok: false, reason: "The visitor cancelled in Harbor EHS Pickup's window. Nothing was requested."}` and the popup closes.
- Requests live only for the open window; nothing is sent to a server or real EHS office. If the caller's 90-second turn budget runs out after the visitor confirms, the popup is closed and the request is not persisted anywhere.

## Calling BenchShield

This site calls no partner network at runtime. Its page does not need an `allowed_peers` entry. BenchShield's own bridge is callable from elsewhere: it shares `list_bench_chemicals` and `check_compatibility` with all origins. See `sites/benchshield/README.md`.

## Test

From the repo root:

```sh
npm test
npm run check:networks
npm run check:partners   # both servers running
```

Last local results (2026-12-26, after fixes from the test-engineer review): 40 tests passed across both sites, including the runtime schema gate and the container-per-stream rule; network checks OK with no warnings; local conformance check on this page `PASS` with expected local WARN `S2 site.https` and the real model request skipped (no key set); a headless-Chrome smoke test of `bridge/pickup-window.js` confirmed blank-submit errors show, the visitor name appears in the confirmation window, the result has `ok: true` with a generated reference and contains no name, email or room. The popup lifecycle (caller runtime closes it) and the 90-second budget are upstream runtime behaviors, tested by code reading, not patched here.

## Limits and privacy

- Demo data only; static hosting with no server, no persistence beyond the open window and no real pickup, payment or email.
- Water-reactive metals, unknown chemicals and streams not listed are refused; see `js/waste-data.js` and `Streams` on the page.
- Shared reads/writes use exact caller origins, never `*`. The partner never receives the caller's API key, chat history, bench inventory or visitor details.
- The runtime's per-message partner budget means BenchShield calls this network at most once per visitor message; the partner agent performs `list_pickup_windows` and `request_pickup` inside that single run.
- Host with the same headers as the caller: `_headers` / `vercel.json` already set `Access-Control-Allow-Origin: *` on public agent files and keep `bridge/` frameable.
