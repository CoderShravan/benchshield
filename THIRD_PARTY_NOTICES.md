# Third-party notices

BenchShield's own code and documentation are MIT licensed (see `LICENSE`). Parts of this repository are copied from the open-source [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) repository, which is licensed under the Apache License, Version 2.0.

| Path | Upstream source | Upstream commit | License |
| --- | --- | --- | --- |
| `sites/benchshield/runtime/` | `skills/agentify-website/runtime/` | `3655714f0182f834c561b78ba012a9c604b569c1` | Apache-2.0 (`runtime/LICENSE.txt` included) |
| `sites/ehs-pickup/runtime/` | `skills/agentify-website/runtime/` | `3655714f0182f834c561b78ba012a9c604b569c1` | Apache-2.0 (`runtime/LICENSE.txt` included) |
| `tools/agentify/runtime/` | `skills/agentify-website/runtime/` | `3655714f0182f834c561b78ba012a9c604b569c1` | Apache-2.0 |
| `tools/agentify/scripts/` | `skills/agentify-website/scripts/` | `3655714f0182f834c561b78ba012a9c604b569c1` | Apache-2.0 |
| `tools/agentify/templates/` | `skills/agentify-website/templates/` | `3655714f0182f834c561b78ba012a9c604b569c1` | Apache-2.0 |
| `sites/*/tests/stub_document.mjs`, `stub_element.mjs`, `stub_option.mjs`, `stub_dialog.mjs` | `skills/agentify-website/templates/tests/` | `3655714f0182f834c561b78ba012a9c604b569c1` | Apache-2.0 |
| Assistant CSS layout rules at the end of `sites/*/styles.css` | `skills/agentify-website/templates/assistant.css` | `3655714f0182f834c561b78ba012a9c604b569c1` | Apache-2.0 |

The full Apache License 2.0 text is included at `tools/agentify/LICENSE` and in each `runtime/LICENSE.txt`. The vendored files are unmodified copies except where a template placeholder was filled by this project (none in the paths above).

## Fonts

Both sites bundle local Latin-subset WOFF2 files from Google Fonts under `sites/*/fonts/`, licensed under the SIL Open Font License 1.1. The full license texts are in `sites/*/fonts/licenses/`:

| Font | Files | License |
| --- | --- | --- |
| Barlow Semi Condensed (600, 700) | `barlow-semi-condensed-*-normal.woff2` | SIL OFL 1.1 (`BarlowSemiCondensed-OFL.txt`) |
| IBM Plex Sans (400, 500) | `ibm-plex-sans-*-normal.woff2` | SIL OFL 1.1 (`IBMPlexSans-OFL.txt`) |
| IBM Plex Mono (400, 500) | `ibm-plex-mono-*-normal.woff2` | SIL OFL 1.1 (`IBMPlexMono-OFL.txt`) |

The owner-supplied `benchshield-ui` skill is the current design system (see `docs/DESIGN.md`). Earlier reference notes (Behance OPal project `254927067`, Dribbble VineWinner shot `26831415`) were used for direction at that stage only; no assets, images, logos or copy from them are included.

`.opencode/skills/web-design-guidelines/` is a copy of Vercel's `web-design-guidelines` skill (`SKILL.md` + bundled `references/command.md`, pinned by the skill to `vercel-labs/web-interface-guidelines` commit `434b7f91364665f2f733b310ec54809bf8f37937`) from `vercel-labs/agent-skills`; see the upstream repositories for license/attribution.

No third-party JavaScript libraries, trackers, images or CDN assets are loaded by either site.
