# WASSER

Interactive road crash hospitalisation stories for COS30045, Swinburne University of Technology.

**[Open the website](https://wasser-cos30045.vercel.app/)**

## Run locally

Requires Node.js **22.20+ within Node 22**.

```bash
npm ci
npm run dev
```

Open the URL printed by Vite. Production commands:

```bash
npm run build
npm run preview
```

Browser-ready data is included. No API key or KNIME installation is needed to run the website. The OpenStreetMap basemap requires internet access.

## Explore

- **The story:** national changes and monthly comparisons.
- **Road users:** independent stories for car occupants, cyclists, motorcyclists and pedestrians.
- **Explore data:** national, state, First Nations and vehicle comparisons, plus the Victoria police-data case study.
- **Sources & methods:** definitions, calculations, research evidence and CSV downloads.

Built with vanilla JavaScript, D3, Leaflet and Vite; hosted on Vercel. Chart controls support keyboard use, with readable data alternatives and reduced-motion support.

## Data and interpretation

The main series uses [BITRE hospitalised injury data](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury), **2011–2021**, prepared in KNIME. The portable workflow is [knime/final/Group_WASSER.knwf](knime/final/Group_WASSER.knwf); browser exports are in `public/data/`.

Hospitalisations are recorded episodes, not necessarily unique people or crashes. Counts do not measure individual risk or establish causes. The newer Data Hub comparison and Victoria police records use separate scopes and must not be combined with the main series. Source definitions, formulas, limitations and linked APA references appear beside relevant findings and in Sources & methods.

## Repository and credits

`src/` contains application code; `public/` contains data, fonts and media. Only runtime files, this README and the final KNIME workflow are distributed. Raw sources, development scripts, tests, Design Book files, evaluation records and credentials stay local.

GenAI assisted development, copy and documentation; outputs were checked against source data and technical tests. Human usability evaluation remains pending. The project does not use an AI service at runtime.

Visual attribution is recorded in [public/media/credits.json](public/media/credits.json). Road-user icons are **Uicons by Flaticon**, under their [separate licence](public/media/flaticon-LICENSE.txt). Font licences are included in `public/fonts/`; the code licence is in [LICENSE](LICENSE).
