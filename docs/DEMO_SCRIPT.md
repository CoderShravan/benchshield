# Under-two-minute demo video plan

Requirements from the hackathon: under 2 minutes, shows the project running in a browser, includes the entrant explaining the project in their own voice (not AI-generated narration), public on YouTube, no third-party trademarks or copyrighted music unless permitted. Judges are not required to watch past 2 minutes.

This is a storyboard and prompt sheet. Write the final narration in your own words and record your own voice.

## Before recording (10 minutes)

1. Use the deployed HTTPS URLs (see README deploy section). If deployment is not ready, record on localhost with both servers running, but the submission must point to the public site.
2. Run `npm test`, `npm run check:networks` and the conformance check once more. Take fresh screenshots.
3. Have a low-limit Otari (or OpenRouter) key ready. Do not show the key or paste it on camera. The settings panel masks it.
4. Pre-open three browser tabs/windows:
   - Tab A: BenchShield caller site (`https://<caller>/`).
   - Tab B: Harbor EHS Pickup partner site (`https://<peer>/`).
   - Tab C: GitHub repo or README (optional, for 5 seconds).
5. Clear any previous local key/setup if you do not want your saved token to appear; remember the assistant only answers after you save a key.
6. Close notifications, bookmarks bar and unrelated tabs. Mute system sounds. Do **not** add music.
7. Do one full dry run: ask about conflicts, generate labels, request pickup, allow consent, click **Open Harbor EHS Pickup**, fill and confirm in the partner window. With the sample bench there are four waste streams, so say **"4 containers and 10 litres"** (at least one container per stream, at most 4 L per container). Watch the clock: the chat turn has a 90-second budget that keeps running through the Open prompt and the partner form. Only the consent card pauses it. Type quickly; if the chat shows a timeout after you confirm, start a fresh message. The partner popup closes as soon as you confirm, so the reference to show on camera is the one in the chat.

## Storyboard (target 1 minute 45 seconds)

| Time | Picture | What you say / do (write your own words) |
| --- | --- | --- |
| 0:00–0:10 | BenchShield hero page, sample bench loaded | "Small labs and makerspaces often keep chemicals in the same cupboard when they should not. BenchShield is an open agentic website that checks a bench and plans waste pickup." |
| 0:10–0:30 | Scroll to inventory + compatibility panel. Load the "Bleach + acid + ammonia" sample, then back to the makerspace starter. Point at a few findings: toxic chlorine gas, oxidizer with flammable, acid-base neutralization. | "The page is plain HTML, CSS and JavaScript. I can add or remove chemicals, and a deterministic rule engine flags harmful pairs and groups everything into storage zones. No model is needed for this part, and the same logic is exposed as site actions for an agent." |
| 0:30–0:45 | Under **Labels**, click **Generate labels**. Point at the label sheet. | "Every chemical gets a zone, hazard group and hazard text label, ready to print. Inventory changes clear old labels so nothing out of date is printed." |
| 0:45–1:00 | Open **Ask BenchShield**. In settings show the provider field briefly (do not reveal the key). Ask: "What conflicts on this bench, and how should I store it?" Show the reply citing the flagged pairs. | "The assistant runs in my browser on the model and key I choose; the site never pays for or stores a key. It can only call the actions the page registered, and it treats a missing flag as 'not checked', not as safe." |
| 1:00–1:20 | Ask: "Generate storage labels for the bench." Show the page update. Then ask: "Schedule a demo pickup with Harbor EHS Pickup for 4 containers and 10 litres." The consent card appears. Pause on it. Click **Allow**, then click **Open Harbor EHS Pickup** on the next prompt. | "Site actions change the visible page directly. For waste pickup, BenchShield calls a separate agentic website, Harbor EHS Pickup, on another origin. Nothing is fetched until I approve this card, which names the site, the host and the first part of the request. The full request is short and has no personal details. My API key is never sent to the partner." |
| 1:20–1:40 | Partner window opens in a popup/new window. Show the summary (streams, 4 containers, 10 L, next window), type a demo name/email/room quickly and click **Request this demo pickup**. The window closes and the chat shows the reference, e.g. `EHS-7KQ2`, plus the summary. Point at the chat. | "The partner's network runs in my browser, and its request window opens on its own origin. I check the streams, containers and window, then type my details here. The window closes and the chat gets only the reference and summary; my name, email and room never go back to the model. This is a demo, so no real pickup is scheduled. The chat turn has a 90-second budget, so I keep form-filling quick." |
| 1:40–1:45 | Quickly show the Harbor EHS Pickup page (streams and upcoming windows) and that BenchShield's own bridge is callable. End on the repo README title. | "Both sites publish a manifest and a resolved agent network, share reads and one confirmed write through action bridges, and the code is open in this repository." |

If a real model call is slow, cut the second label-generation ask before cutting the consent card and partner window; those are the core open-agentic-web story.

## After recording

1. Trim to strictly under 2:00 (aim for 1:45 or less). Check the audio is your own voice and no music or third-party logo appears.
2. Upload to YouTube as **Public** (not unlisted/private). Title it clearly, e.g., "BenchShield - Open Agentic Web Challenge demo".
3. Paste the link into the Devpost form and into `docs/SUBMISSION.md`.
4. Take at least four screenshots from the deployed site (hero/workspace, risks, labels, partner window) and add them to the submission.

## Optional shot list for extra screenshots

- Desktop 1440 px: BenchShield hero + workspace with makerspace starter bench.
- BenchShield "Bleach + acid + ammonia" sample showing three danger findings.
- Label sheet after **Generate labels**.
- Consent card while it waits (before clicking Allow).
- Harbor EHS Pickup pickup window summary and confirmation page (use demo details).
- Harbor EHS Pickup page stream cards and pickup windows.
- Mobile 390 px width of the BenchShield page.

## Otari feedback notes (fill after using it)

The submission asks for the email on your Otari account and one or two sentences about a problem you faced using Otari and how it could improve. Only write something you actually experienced, for example model availability on hosted Otari, CORS/error message clarity, documentation for browser BYOK, or credit/voucher redemption. Write it in your own words; do not invent friction you did not hit.
