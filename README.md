# WASSER — Australian Road Injury Explorer

COS30045 student project. WASSER v1.6 From Data to Action editorial data story using vanilla JavaScript, D3, Leaflet and Vite.

## Run locally

Requires Node.js 22.20 or newer within the Node 22 release line.

```powershell
npm ci
npm run dev
```

Open **http://127.0.0.1:5173/**. Browser-ready data is included; running the KNIME workflow is not required to start the website. The optional OpenStreetMap basemap requires Internet access and retains its attribution. Core data exploration works without an API key.

```powershell
npm run build
npm run preview
```

Preview serves the compiled frontend only. The dev server also returns HTTP 410 `AI_RETIRED` at `/api/brief`. AI briefs have been retired; no key or environment file is loaded and no provider is imported.

The opening explains the project before showing a chart. Story follows the 2011–2021 trend, same-month differences and jurisdiction differences. Select a jurisdiction to open its history in Explore. Explore shows one topic at a time, with national breakdowns, First Nations composition and the separate Victoria case study. Sources & methods contains provenance, research and the optional publication-version comparison. First-time visitors can choose a purpose in a skippable dialog; the remembered reading path can be changed from the header.

Comparison years, selected month/year, independent Explore filters and optional versions survive URL reload/history. Keyboard/touch activation, reduced motion, exact tables and native CSV downloads support inspection. Primary breakdowns default to 2021; Victoria defaults to 2025, All areas and non-fatal injuries. Victoria's module/data load only when requested.

## Repository layout

```text
Project/
|-- src/                  Browser JavaScript and CSS
|-- api/                  Retired API endpoint (HTTP 410)
|-- public/data/          Browser JSON, boundaries and native CSV downloads
|-- public/fonts/         Self-hosted fonts and their OFL licences
|-- public/media/         Credited source visuals, diagrams and cartoon sprites
|-- knime/final/
|   +-- Group_WASSER.knwf  Single workflow submission
|-- index.html
|-- package.json
|-- package-lock.json
|-- vite.config.js
|-- vercel.json
|-- .vercelignore
|-- .gitattributes
|-- .gitignore
|-- LICENSE
+-- README.md
```

Git uses an allowlist. Raw datasets, old workflows, scripts, tests, course documents, planning, evidence, participant records, environment files, caches and dependencies stay local. The web assets and KNIME package contain the data needed to use this distribution. Do not use git add -f to bypass the boundary. Local preparation paths retain their existing locations for reproducibility.

## KNIME submission

Import `knime/final/Group_WASSER.knwf` into KNIME, then execute all nodes. The updated archive preserves the original 244 nodes and adds two parallel three-node native branches (Row Filter → GroupBy → CSV Writer; nodes #245–250). The original 14 exports are unchanged. On 27 November 2026 the original 244-node archive was reportedly re-executed; this does not certify the extended archive. The two new detail CSVs were independently generated from the embedded national workbook, with all 276 original road-user-by-sex/year rows reconciled. The extended archive was structurally checked but NOT executed in KNIME; import and Execute All before submission. Verify the new CSVs by sorted key/value comparison (KNIME row order and numeric serialization may differ). Browser detail JSON is derived from these two independent CSVs. Participant evaluation and final submission review remain incomplete.

Current package SHA256:

```text
a2ae3ad4d01554cceab06929875788a54d5545c85f08cfeb190a182330df82e7
```

## Reading the data

Primary BITRE 2011–2021 (September 2023 publication) and Data Hub comparison 2017–2023 (downloaded 21 November 2026) are separate hospitalisation series. Victoria contains police-recorded injuries and crashes, a different measure. Do not splice or sum the series. Counts are not population or individual risk. Suppression stays unavailable; recording changes and partial-year coverage are identified in the interface.

Existing production website (unchanged by this draft): [WASSER](https://wasser-cos30045.vercel.app). Deployed to Vercel on 27 November 2026 with Node 22, `npm ci`, `npm run build` and output `dist`. Three live browser scenarios passed at desktop/mobile widths; data endpoints and the retired API were checked. `.vercelignore` excludes internal preparation, environment files and KNWF from deployment.

Motion update: the opening uses illustrative cartoon cars on a vertical curved road; scroll reveals the story and final chart geometry once. System reduced motion provides a static reading path. The manual motion toggle has been removed. Hover/focus supplies a stable tooltip; activation opens a desktop evidence sidebar or mobile sheet. Buttons provide subtle hover/press feedback and labelled X close controls. Locally hosted source visuals include Philip Mallis's Melbourne lockdown photograph (CC BY-SA 2.0) and an unchanged Jamieson Trauma Institute Queensland figure (CC BY-ND 4.0). Captions identify their dates, scope, sources and licences; they are separate from the primary D3 data charts. Full asset provenance is in public/media/credits.json.

Sources and attribution are available in the website. Original source: [BITRE Hospitalised Injury](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury). Source JavaScript includes GenAI assistance declarations; the team must review its code and interpretation.

## Before committing

From this Project folder, inspect git status --short and git diff --cached --stat. Stage only the runtime, README/LICENSE, Git rules and the final workflow shown above. Removing a historical file from the current Git tree does not erase its prior commits. The user authorised production deployment and publication to GitHub main. README is the only Markdown document included; other project documentation remains local.

Evidence illustration update: the local media register now contains six external visuals (five photographs and one published research figure), plus two original explanatory diagrams. Methods includes ten expandable event/research entries. Victoria includes an introductory street photograph; About this chart/map opens the existing evidence panel. Dates and geographic scope accompany illustrative photographs.

Final refinement (27 November 2026): first-time visitors can choose a purpose or Skip; the preference is remembered and can be changed in the header. Each audience receives three reading steps and linked destinations. Methods separates published action guidance from intervention-review evidence and local applicability. First-year values are labelled without restoring the removed left-edge dot. System reduced motion remains automatic. Victoria evidence uses police-data sources and restores keyboard focus correctly. Real usability interviews remain deferred; technical completion does not guarantee a grade.

## Pedestrian and Vehicle extension (30 November 2026)

Two new top-level views reuse the existing editorial two-column story sections and D3 charts. Each has six charts: annual trend, sex or category breakdown, national share or year comparison, age, counterparty, and remoteness. Detail-year selection is independent and URL-persistent. All charts include exact data tables and evidence inspection. Sources & methods adds APA-style references directly under the existing evidence entries. The new pages do not mix BITRE with Victoria police data or the revised Data Hub series.

**Review before deployment:** JavaScript syntax and data reconciliation were checked locally. The required Node 22.20+ and Vite dependencies were not available in the editing environment; run `npm ci`, `npm run build` and inspect desktop/mobile navigation, filters, dialogs and CSV downloads. The modified KNWF has not been imported or executed in KNIME. The GitHub repository and deployed Vercel site have not been changed.

## v1.4 refinements — keep the editorial theme

- The Story includes a 2019–2021 road-user comparison (count or index, 2019 = 100).
- Pedestrian and Vehicle each have seven chart sections when detail loads. Independent year controls update summary figures and selected-year breakdowns. Trends and heatmap retain their full series. Pedestrian share is a percentage line; age × recorded sex uses mirrored bars; vehicle heatmap uses counts or change from 2019, and category drill-down preserves original road-user labels.
- All added visualisations use the existing CSV exports, with an additional age × sex rollup in road-user-detail.json. No new KNIME node is necessary for these browser-level aggregations. The previously extended 250-node workflow is unchanged. In the website-only ZIP, copy the separately supplied workflow into knime/final/Group_WASSER.knwf before submitting the full repository.
- Existing theme, fonts and images are retained. New summary typography, chapter links, sticky desktop year control, and related reading paths reuse the original stylesheet. Grouped bar hit targets no longer overlap.
- Sources & Methods includes evidence classification, structured interpretation and limitations, a workflow schematic (not an execution screenshot), and APA-style citation updates. The WHO pedestrian safety manual is contextual guidance, not proof of an Australian local intervention effect.
- Verification: syntax checks, independent CSV/hash and selected-year reconciliation, and template/data tests with stub chart renderers. Actual D3 browser rendering and npm build could not be verified in the editing environment because npm registry DNS failed and Node 22.16 is below the required 22.20. KNIME execution and usability testing remain pending. No GitHub or Vercel changes were made.

To distinguish this version from earlier local servers, stop older servers and run `npm.cmd run dev -- --port 5176` in the WASSER_V14 folder on Windows (add the portable Node directory to PATH if necessary). Check the URL printed by Vite.

## v1.5 linked story flow

Pedestrian: annual trend → age × recorded sex → counterparty → residential remoteness. Select a year or age band to update the subsequent views (age focus includes all recorded sexes). Vehicle: annual trend → group × year heatmap → age/original road-user category toggle → collision counterparty. Heatmap selection updates year and vehicle group; residential remoteness is available under Explore data. All included admissions KPIs remain explicitly unfiltered by subgroup. References are nested under Source and interpretation to preserve the reading flow. The new sidecar marginal aggregations are derived from the existing detail CSVs, not extra KNIME nodes; native execution is still pending verification.

## v1.6 — From Data to Action (1 December 2026)

- Each road-user story retains its four linked charts and adds an Implications chapter (no extra charts). It distinguishes historical observations, issues for investigation, supporting guidance, proposed actions and evaluation requirements. A selected year and age/vehicle focus update the relevant conclusion; national historical context remains labelled separately. Each finding and recommendation links back to its supporting chart. Missing or invalid detail is not interpreted as zero; subgroup recommendations are withheld.
- Shared Safe System recommendations are sourced from the Australian National Road Safety Strategy, WHO pedestrian, speed and powered two-/three-wheeler safety manuals, and the Australian vehicle-safety and priority-area fact sheets. Visible in-text citations and expandable APA 7 references appear under recommendations; Sources & methods contains corresponding evidence entries. These are options for local assessment, not estimated intervention effects or claims about 2026 road conditions.
- All original and linked detail data, chart modules, routing, fonts, assets and KNIME workflow remain unchanged. The website ZIP does not include the KNWF; use the existing separately supplied `Group_WASSER_V14_Validation.knwf` after local native execution verification.
- Run on a distinct port to avoid opening an old instance: `npm.cmd run dev -- --port 5178`. Test the Implications link, change year and subgroup, expand APA references, follow chart links and inspect the mobile layout.
- Verification here covers JavaScript syntax, all year/subgroup template cases with stub chart renderers, and byte equality of data/assets. Real browser rendering/build remains unverified: the local Node version is 22.16 and Vite is not cached. KNIME native execution is not verified in this release. No GitHub push or Vercel deployment was performed.
