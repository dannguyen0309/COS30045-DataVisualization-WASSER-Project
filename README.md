# COS30045 Data Visualisation — WASSER Project

Interactive D3 visualisations of hospitalised injuries from road crashes in Australia, using BITRE data for 2011–2021.

## Project files

- `data/raw/`: original datasets.
- `data/processed/`: validated KNIME exports used by the website.
- `knime/`: KNIME workflow exports, including their data.
- `requirements/`: project requirement notes.
- `standup-1/`: presentation slides and progress evidence.

The repository currently contains a Stand-up 1 KNIME export and the initial folder structure. Analysis and visualisations still require validation.

Source: [BITRE Hospitalised Injury](https://www.bitre.gov.au/resource/road-safety/hospitalised-injury).

## Git workflow

Run Git commands from this folder, which is a separate repository from the surrounding course workspace.

```powershell
git pull --ff-only
git switch -c feature/your-task
# Make and verify changes, then stage the relevant files.
git add path/to/file
git commit -m "Describe the change"
git push -u origin feature/your-task
```

Open a pull request to `main` for team review. Keep Canvas PDFs and personal planning notes local; `.gitignore` excludes `project_pdf/` and `PLAN.md`.
