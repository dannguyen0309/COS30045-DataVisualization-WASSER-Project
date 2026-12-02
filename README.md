# WASSER — Australian Road Injury Explorer

A COS30045 Data Visualisation group project at Swinburne University of Technology. WASSER explores recorded road crash injury hospitalisations in Australia, 2011–2021.

## Read a story, then explore

The original Story is preserved, with its second chart changed to a monthly dumbbell at the user's request following teacher feedback. Four new independently accessible road-user tabs add questions, connected D3 charts, interactive comparisons and scoped Australian action evidence:

| Story | Question and interaction |
| --- | --- |
| The Story (preserved) | National trend, monthly and jurisdiction comparisons, road-user comparison and existing research. |
| Car occupants | How do driver and passenger age profiles differ? Select a year; inspect separate role denominators. |
| Pedal cyclists | Which ages contributed to the 2020 increase? Select an age group and compare its 2019–2021 path. |
| Motorcyclists | Which incident types account for admissions? Select a counterparty and compare within-age shares. |
| Pedestrians | Who has the largest count and longest stay? Toggle counts and weighted average bed days. |

Deep links use `#view=story`, `#view=car`, `#view=cyclist`, `#view=motorcyclist` and `#view=pedestrian`. Filter state survives reload and browser Back/Forward. Legacy `#view=vehicle` links open the retained **Explore → Compare vehicle groups** analysis. The earlier pedestrian sex, counterparty and residence analysis remains under **Explore → Pedestrian detail**. State, First Nations, national and Victoria explorers remain available.

Community can follow the default narrative. Analysts can inspect values, denominators, formulas and native CSVs. Government can inspect actor-specific actions and their source limitations. No audience changes the shared facts.

## Data and evidence

The main source is the BITRE National workbook, September 2023 publication, covering calendar years 2011–2021. National raw is filtered to `Cause of injury = Traffic`; hospitalisations are summed and reconciled against T1 and T2. Car occupants include unknown seating position. Age percentages use the relevant role or age-group denominator.

Average bed days per case = `(SUM(Bed days) - SUM(Died_bed_days)) / SUM(Hospitalisations)`. Period summaries recompute additive totals. Bed-day-only rows remain included. Blank death-bed-day cells contribute zero only after verification against death/case fields; other missing and suppressed values remain protected. A zero denominator displays **No data**.

The final KNIME workflow has **256 native nodes**, all executed during local verification on 2 December 2026. Four new native exports support the stories and retained detailed analyses; all 14 original website export hashes remain unchanged. The distribution contains one portable workflow at `knime/final/Group_WASSER.knwf`, with sources, exports, website sidecars and execution evidence. Disposable table caches are omitted and the archive is reset for reexecution.

One proposed checkpoint was corrected against T2: **Other road users in 2021 = 1,586**, so the five groups sum to 39,505.

Actions link to Transport Victoria's probationary kit, TfNSW's Cycleway Design Toolbox, Victoria's motorcycle maintenance trial, and Fraser and Meuleners' Australian pedestrian crossing review. The website distinguishes rules, design guidance, trials and research recommendations. These are not causal explanations or effects estimated from the hospitalisation data. Existing research and citations remain available in Sources & methods.

## Technology stack

- **Vanilla JavaScript, HTML and CSS** — website interface and interaction.
- **D3.js** — interactive data visualisations.
- **Leaflet** — geographic visualisations.
- **KNIME Analytics Platform** — data preparation and aggregation.
- **Vite** — local development and production build.
- **Vercel** — hosting platform used by the existing website.

Local refinement, 29 November 2026: the approved Stark audit repairs are implemented for review. Grouped-bar targets no longer overlap; mobile categories sit above wider plots. Fixed story findings and custom year comparisons have separate scope labels. Evidence precedes optional illustrations, and the remembered reading guide is collapsible. Victoria uses fixed-size, keyboard-accessible count badges and a geographic table of distinct crashes; lighting counts and serious-fraction tables remain separate. These refinements are retained in the current release.

## Run locally

Requires Node.js 22.20 or newer within the Node 22 release line. From the repository root:

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://127.0.0.1:5173/`). Browser-ready data is included, so KNIME execution is not required to start the website. The optional OpenStreetMap basemap requires internet access. No API key is required for core data exploration.

To build and preview the production frontend:

```bash
npm run build
npm run preview
```

## Repository layout

```text
.
├── src/                   # JavaScript and CSS
├── api/                   # Retired API endpoint
├── public/
│   ├── data/              # Browser-ready datasets and CSV downloads
│   ├── fonts/             # Self-hosted fonts and licences
│   └── media/             # Visual assets and attribution
├── knime/final/           # Final KNIME workflow (full repository)
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
├── vercel.json
├── LICENSE
└── README.md
```

Git uses an allowlist. Raw datasets, old workflows, scripts, tests, course documents, planning, evidence, participant records, environment files, caches and dependencies stay local. README is the only Markdown document included. The web assets and KNIME package contain the data needed to use this distribution. Git preserves native data and original SVG bytes for provenance checks. Do not use git add -f to bypass the boundary. Local preparation paths retain their existing locations for reproducibility.

## Data sources and limitations

The main analysis uses BITRE hospitalised injury data for 2011–2021. The separate Data Hub comparison for 2017–2023 and Victoria police-recorded injury data must not be combined with the main hospitalisation series.

Hospitalisation counts represent recorded episodes, not necessarily unique individuals, crashes or vehicles. They do not establish individual risk without exposure data. Residential remoteness refers to residence rather than crash location; collision counterparty does not establish fault. Historical observations do not establish causation or describe current road conditions. Missing or suppressed data should not be treated as zero.

Primary supporting sources:

- [BITRE — Hospitalised injury](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury)
- [WHO — Pedestrian safety manual](https://www.who.int/publications/i/item/9789240072497)
- [Australian National Road Safety Strategy](https://www.roadsafety.gov.au/nrss)

Full citations, methodological notes and visual asset attribution are available within the website and `public/media/credits.json`.

## Validation and review

Local validation covers source reconciliation, native KNIME execution, JavaScript tests, five-tab browser interactions, responsive layout, invalid/unavailable data, legacy analysis access and the Vite production build. Tests, preparation scripts, screenshots and Design Book files stay local under the Git allowlist. Real participant evaluation, physical-device testing and human screen-reader review remain incomplete. No Excellent grade is claimed.

Production website: [wasser-cos30045.vercel.app](https://wasser-cos30045.vercel.app/). The website needs no AI service or API key.

## Project aim

WASSER connects data exploration with meaningful interpretation and evidence-informed road safety discussions. The added features support a coherent journey from historical observations to issues for investigation and potential solutions, while preserving the existing team's work.
