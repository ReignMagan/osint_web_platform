# Fieldwork · OSINT practice lab

A solo investigation workbench with two catalogs.

- **Public sources** is the default and contains 50 curated cases across 10 domains and five tiers. Start at [NASA’s Apollo 11 archive](https://www.nasa.gov/mission/apollo-11/). The domains and DNS cases use [IANA’s reserved example.com](https://www.iana.org/help/example-domains). Open sources and real tools from each case and submit the requested finding locally. Public cases open in Study Mode by default. Select **Open step-by-step guide** for the tools, exact copyable inputs, and numbered investigation. Use **Reveal expected finding** when you are ready to check your answer. Some sources offer a second route to the answer if a live tool or archive capture is unavailable.
- **Synthetic lab** contains the previous offline catalog, simulated utilities, and procedural variants. Select it from the Catalog control. The existing database preserves its cases and progress on upgrade.

Fieldwork serves on IPv4 loopback and does no external fetching. Links explicitly opened in your browser use your browser’s network connection.

## Run locally

Requires Node.js 26. No installation step or credentials.

```powershell
node server.mjs
```

Open http://127.0.0.1:8765. The first launch creates and seeds `data/fieldwork.sqlite`. Restart an already running Fieldwork process to add the public catalog to an existing database.

```powershell
node --test
node server.mjs reset
```

Reset regenerates the synthetic fixtures and clears variants, attempts, notes, and pivot boards across both catalogs in one transaction. Reload the browser after resetting. To keep existing work, use **Generate variant** inside a synthetic case.

## Architecture and folder layout

- `public-catalog.mjs` defines the 50 curated public cases, source links, answer formats, hints, and walkthroughs.
- `catalog.mjs` defines the curriculum and generates case-private search records, artifacts, progressive hints, and walkthroughs.
- `server.mjs` serves the workbench and JSON API over IPv4 loopback. It handles answer validation, walkthrough gating, SQLite transactions, and reset.
- `public/` holds the browser UI. All scripts, styles, images, and data load from the local origin.
- `data/` holds SQLite tables for cases, records, artifacts, and personal investigation state. SQLite stores generated image bytes alongside text fixtures.
- `fieldwork.test.mjs` checks the curriculum, solver integrity, browser-facing routes, and persistence.

## Synthetic challenge matrix

| Domain | Beginner | Intermediate | Advanced | Expert | Master |
| --- | --- | --- | --- | --- | --- |
| Search & provenance | Original bulletin | Publisher attribution | Revision lineage | False syndication | Evidence chain |
| Identity & aliases | Directory attribution | Alias collision | Account migration | Ownership dispute | Alias reconciliation |
| Domains & DNS | Registry note | DNS handoff | Certificate timeline | Suffix lookalike | Infrastructure history |
| Images & metadata | Image accession | Export provenance | Capture timeline | Metadata conflict | Image corroboration |
| Geolocation | Grid marker | Landmark crossing | Route reconstruction | Reused location caption | Site triangulation |
| Archives & changes | Snapshot origin | Mirror comparison | Revision chronology | Backdated copy | Version reconstruction |
| Public records | Filing origin | Entity disambiguation | Amendment sequence | Duplicate filing | Controlling record |
| Timelines & logs | Event origin | Clock offset | Session chronology | Replay attribution | Sequence reconciliation |
| Documents & attribution | Document register | Author attribution | Draft sequence | Conflicting properties | Release provenance |
| Networks & relationships | Relationship origin | Shared identifier | Link chronology | Weak association | Relationship graph |

The tiers progress from finding a source to joining evidence fields, checking time and revision scope, excluding contradictory records, and corroborating across independent records. Walkthroughs explain the reasoning and identify real tool families as transfer exercises. Simulated queries run solely against the active synthetic case.

## Implementation and verification

1. Generate a seed for each matrix cell and verify exactly one record matches the evidence.
2. Store cases, fixtures, artifacts, and personal state in SQLite. Verify attempts, variants, and atomic reset.
3. Serve the challenge board, workbench, utilities, hints, notes, and pivot graph. Verify Study and Practice access at the API.
4. Exercise startup, integrity, and browser workflows.

