# Hackathon submission checklist

Fill every **TODO** before submitting. This file is a working checklist, not the Devpost form itself.

## Required by the challenge

- [x] **Public site URL:** https://benchshield-ryju.onrender.com/
- [x] Public conforming JSON network file: https://benchshield-ryju.onrender.com/benchshield_desk.network.json
- [x] Public manifest: https://benchshield-ryju.onrender.com/agent-manifest.json
- [x] Runtime file that runs the network in the browser: `runtime/index.js` and supporting files under `https://benchshield-ryju.onrender.com/runtime/`
- [x] Interface for users/agents to interact with the network: the BenchShield page and **Ask BenchShield** section, plus the partner Harbor EHS Pickup page at https://harbor-ehs-pickup-ryju.onrender.com/
- [ ] Optional LLM/key configuration interface: reference runtime **AI model settings** (BYOK via Otari, OpenRouter or another OpenAI-compatible provider)
- [ ] Agent network can interact with the website: inventory, compatibility findings, storage zones, labels change on the page through site actions
- [ ] Agent network interacts with another agentic website: Harbor EHS Pickup reads and `request_pickup` write, after consent and in the partner's window
- [ ] Called by another agentic website: BenchShield's bridge shares `list_bench_chemicals` and `check_compatibility` with `*`; Harbor EHS Pickup shares reads/write with the BenchShield origin only
- [ ] **Text description:** paste the short description from `README.md` or write a fresh 150–250 word summary covering the problem, what works, the two linked sites, and demo limits
- [ ] **YouTube video:** `TODO: https://youtu.be/<id>` - Public, under 2 minutes, browser footage, your own voice explaining the project, no copyrighted music/trademarks
- [ ] **Screenshots:** at least one; add deployed screenshots under `docs/screenshots/` and upload them to Devpost
- [ ] **Otari account email (if used):** `TODO: you@example.com`
- [ ] **Otari feedback (if used):** `TODO: one or two sentences on a real problem you hit and how Otari could improve`

## Verification evidence to attach or mention

- [ ] `npm test` passes (40 tests) - paste the summary line
- [ ] `npm run check:networks` passes with no warnings
- [ ] `npm run check:partners` passes both directions (with local servers on the production origins or after `set-origins`)
- [x] Conformance check on the deployed caller URL (no key set): **PASS** via `node <agentic-web>/conformance/check_site.mjs https://benchshield-ryju.onrender.com/`; live CORS headers confirmed on manifests/network files and no `X-Frame-Options` on bridge pages. Re-run with `CONFORMANCE_OTARI_API_KEY=<low-limit key>` to confirm the one real model request.
- [ ] One real live chat turn with your own key: conflict explanation, label generation, and pickup with consent card -> partner window -> reference
- [ ] Declining the consent card sends nothing and the assistant says no pickup was requested
- [ ] Optional community tool/service: `TODO: link + description if you publish the rule table / partner kit separately`

## Suggested submission text (adapt before pasting)

**Title:** BenchShield - a chemical safety desk that hands waste pickup to a partner agent site

**Short description:** BenchShield is a two-site Open Agentic Web demo for small labs and makerspaces. The caller site turns a 19-chemical bench into flagged incompatible pairs, a storage plan and printable labels using a deterministic engine that needs no AI key. Its two-agent network (`safety_advisor` and `compatibility_chemist`) runs in the visitor's browser on the visitor's model and key, and changes the visible page only through registered site actions. For waste pickup, it asks a second agentic website on another origin, Harbor EHS Pickup, after the visitor approves a consent card. The partner shares its accepted streams and pickup windows as bridge reads, and its irreversible `request_pickup` opens a confirmation window on the partner origin where the visitor types their own name, email and room. The chat receives only a demo reference and summary, never those details or the visitor's key. BenchShield also exposes its public catalog and compatibility check so other agentic sites can call it. Everything is static HTML, CSS, JavaScript and resolved network JSON, with demo data and clear limits: it is a teaching aid, not a substitute for SDS documents, EHS review or emergency advice.

## Known limits to state honestly

- Demo data only: no real disposal, payment, email or persistent storage.
- Compatibility rules cover 19 chemicals and 16 pair rules; they are not a complete safety assessment.
- The hosted URLs must be HTTPS on two different origins, and `npm run set-origins` must be run before building for production.
- Upstream reference runtime behavior, not patched here: the partner popup closes as soon as the visitor confirms/cancels, so the reference to rely on is the one in the chat; the 90-second per-message budget keeps running through the Open prompt and partner window (only the consent card pauses it), so complete pickup promptly; the consent card shows the first 140 characters while the full request text is sent, so keep requests short.
- A full live model turn and hosted conformance run still need your own provider key and hosting account.
