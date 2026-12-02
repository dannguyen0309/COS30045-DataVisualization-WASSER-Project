# WASSER — Australian Road Injury Explorer

A COS30045 Data Visualisation group project at Swinburne University of Technology. WASSER is an interactive website for exploring Australian road injury data, understanding historical injury patterns and identifying evidence-informed directions for road safety improvement.

## Overview

This contribution extends the existing WASSER website with dedicated Pedestrian and Vehicle analysis pages, connected interactive visualisations, clearer data storytelling and evidence-based recommendations. The original editorial theme, national analysis, Explore Data views and Victoria case study are retained.

The objective is not to increase the number of charts, but to ensure that each visualisation answers a meaningful question and contributes to the overall narrative: **understand the trend, investigate the people and circumstances involved, identify issues, and consider potential responses.**

## Contributions and improvements

### 1. Pedestrian analysis

A dedicated page explores pedestrian hospitalisations in Australia from 2011 to 2021 through four connected visualisations:

- **Annual trend:** identifies changes in recorded hospitalisations over time.
- **Age × recorded sex:** compares the demographic composition of pedestrian admissions.
- **Collision counterparty:** identifies the types of counterparties recorded in pedestrian injury data.
- **Residential remoteness:** examines the distribution of admissions by usual area of residence.

Selecting a year updates the detailed charts. Selecting an age band focuses the counterparty and remoteness charts on that age band across all recorded sexes.

### 2. Vehicle analysis

A dedicated page examines hospitalisations among motor-vehicle road users through four connected visualisations:

- **Annual trend:** shows historical changes in motor-vehicle road-user admissions.
- **Vehicle × year heatmap:** compares vehicle groups using counts or percentage change from the 2019 baseline.
- **Age / road-user breakdown:** explores age groups or the original road-user categories within the selected vehicle group.
- **Collision counterparty:** examines recorded collision and non-collision circumstances.

Selecting a heatmap cell updates both the year and vehicle group for the following charts. Vehicle residential remoteness is available separately in Explore Data.

### 3. Connected storytelling and interaction

- Added a road-user comparison to The Story for 2019–2021, with absolute counts or an index based on 2019 = 100.
- Organised the new pages around a sequence of analytical questions rather than independent charts.
- Implemented cross-filtering and coordinated multiple views to connect selected years, age bands and vehicle groups with relevant downstream charts.
- Added chapter navigation, summary indicators, explanatory transitions and links between related analyses.
- Retained exact data tables, CSV downloads and chart evidence inspection.
- Preserved the original visual identity, typography, two-column editorial layout and motion design.

### 4. Problem identification and evidence-based recommendations

Each road-user page concludes with an **Implications** chapter that connects chart findings to road safety issues and potential responses. Conclusions and relevant recommendations adapt to the selected year and subgroup, with links back to the supporting charts.

The pedestrian page considers safer crossings, pedestrian infrastructure, speed management and inclusive street design. The vehicle page considers occupant protection, motorcycle-specific safety, vehicle safety technologies and road or roadside conditions.

Recommendations draw on Australia's National Road Safety Strategy and relevant World Health Organization guidance, using the Safe System approach as a common framework. Each recommendation explains its rationale, supporting evidence, proposed action, limitations and evaluation requirements. These are evidence-informed options for investigation, not interventions proven effective by the WASSER dataset.

### 5. Research transparency and data preparation

- Expanded Sources & Methods with structured evidence, interpretation, limitations and APA 7 references.
- Added expandable citations and references alongside charts and recommendations to maintain a clear reading flow.
- Planned two additional native KNIME branches for pedestrian and motor-vehicle detail. The supplied final workflow retains its verified 244 nodes; implementing and executing the additional native exports remains pending.
- Added two detailed data exports supporting linked visualisations while retaining the original website data.
- Reconciled the new aggregated data independently against the source workbook.

## Website structure

| Section | Purpose |
| --- | --- |
| The Story | Introduces national trends, comparisons and historical context. |
| Pedestrian | Investigates pedestrian injury patterns, circumstances and safety implications. |
| Vehicle | Compares motor-vehicle road-user groups and their injury patterns. |
| Explore Data | Supports independent exploration of national, jurisdictional, First Nations, Victoria and vehicle residence data. |
| Sources & Methods | Documents data provenance, research evidence, methods and limitations. |

## Technology stack

- **Vanilla JavaScript, HTML and CSS** — website interface and interaction.
- **D3.js** — interactive data visualisations.
- **Leaflet** — geographic visualisations.
- **KNIME Analytics Platform** — data preparation and aggregation.
- **Vite** — local development and production build.
- **Vercel** — hosting platform used by the existing website.

Local refinement, 29 November 2026: the approved Stark audit repairs are implemented for review. Grouped-bar targets no longer overlap; mobile categories sit above wider plots. Fixed story findings and custom year comparisons have separate scope labels. Evidence precedes optional illustrations, and the remembered reading guide is collapsible. Victoria uses fixed-size, keyboard-accessible count badges and a geographic table of distinct crashes; lighting counts and serious-fraction tables remain separate. These local changes have not yet been pushed or deployed.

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

JavaScript syntax, data reconciliation and filter/template logic were checked during development. Full browser interaction and production build verification, native execution of the extended KNIME workflow and usability evaluation should be confirmed before final deployment. Review the existing source-code GenAI assistance declarations and retain original project attribution and licensing.

## Project aim

WASSER connects data exploration with meaningful interpretation and evidence-informed road safety discussions. The added features support a coherent journey from historical observations to issues for investigation and potential solutions, while preserving the existing team's work.
