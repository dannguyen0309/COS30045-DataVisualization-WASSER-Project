# WASSER — Australian Road Injury Explorer

COS30045 student project. WASSER v1.3 data story using vanilla JavaScript, D3, Leaflet and Vite.

Local refinement, 29 November 2026: the approved Stark audit repairs are implemented for review. Grouped-bar targets no longer overlap; mobile categories sit above wider plots. Fixed story findings and custom year comparisons have separate scope labels. Evidence precedes optional illustrations, and the remembered reading guide is collapsible. Victoria uses fixed-size, keyboard-accessible count badges and a geographic table of distinct crashes; lighting counts and serious-fraction tables remain separate. These local changes have not yet been pushed or deployed.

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

Git uses an allowlist. Raw datasets, old workflows, scripts, tests, course documents, planning, evidence, participant records, environment files, caches and dependencies stay local. README is the only Markdown document included. The web assets and KNIME package contain the data needed to use this distribution. Git preserves native data and original SVG bytes for provenance checks. Do not use git add -f to bypass the boundary. Local preparation paths retain their existing locations for reproducibility.

## KNIME submission

Import `knime/final/Group_WASSER.knwf` into KNIME, then execute all nodes. The submission includes the preserved, validated 244-node native workflow, embedded sources/exports and matching website data. The v1.3 interface reuses the verified v1.2 sidecars and exports. On 27 November 2026, an isolated native re-execution completed all 244 nodes and reproduced all 14 website CSVs byte-for-byte; the submission archive remains reset and unchanged. Participant evaluation and final submission review remain incomplete.

Current package SHA256:

```text
38dc72fd42f2db8c10ef16670be39db376ef15470469041d58d74c3cab702d9b
```

## Reading the data

Primary BITRE 2011–2021 (September 2023 publication) and Data Hub comparison 2017–2023 (downloaded 21 November 2026) are separate hospitalisation series. Victoria contains police-recorded injuries and crashes, a different measure. Do not splice or sum the series. Counts are not population or individual risk. Suppression stays unavailable; recording changes and partial-year coverage are identified in the interface.

Production website: [WASSER](https://wasser-cos30045.vercel.app). Deployed to Vercel on 27 November 2026 with Node 22, `npm ci`, `npm run build` and output `dist`. Three live browser scenarios passed at desktop/mobile widths; data endpoints and the retired API were checked. `.vercelignore` excludes internal preparation, environment files and KNWF from deployment.

Motion update: the opening uses illustrative cartoon cars on a vertical curved road; scroll reveals the story and final chart geometry once. System reduced motion provides a static reading path. The manual motion toggle has been removed. Hover/focus supplies a stable tooltip; activation opens a desktop evidence sidebar or mobile sheet. Buttons provide subtle hover/press feedback and labelled X close controls. Locally hosted source visuals include Philip Mallis's Melbourne lockdown photograph (CC BY-SA 2.0) and an unchanged Jamieson Trauma Institute Queensland figure (CC BY-ND 4.0). Captions identify their dates, scope, sources and licences; they are separate from the primary D3 data charts. Full asset provenance is in public/media/credits.json.

Sources and attribution are available in the website. Original source: [BITRE Hospitalised Injury](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury). Source JavaScript includes GenAI assistance declarations; the team must review its code and interpretation.

## Before committing

From this Project folder, inspect git status --short and git diff --cached --stat. Stage only the runtime, README/LICENSE, Git rules and the final workflow shown above. Removing a historical file from the current Git tree does not erase its prior commits. The user authorised production deployment and publication to GitHub main. README is the only Markdown document included; other project documentation remains local.

Evidence illustration update: the local media register now contains six external visuals (five photographs and one published research figure), plus two original explanatory diagrams. Methods includes ten expandable event/research entries. Victoria includes an introductory street photograph; About this chart/map opens the existing evidence panel. Dates and geographic scope accompany illustrative photographs.

Final refinement (27 November 2026): first-time visitors can choose a purpose or Skip; the preference is remembered and can be changed in the header. Each audience receives three reading steps and linked destinations. Methods separates published action guidance from intervention-review evidence and local applicability. First-year values are labelled without restoring the removed left-edge dot. System reduced motion remains automatic. Victoria evidence uses police-data sources and restores keyboard focus correctly. Real usability interviews remain deferred; technical completion does not guarantee a grade.
