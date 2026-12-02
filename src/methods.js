// GenAI-assisted. Prompt: make provenance, evidence strength and version differences
// inspectable without mixing revised counts or presenting policies as proven effects.
import { evidenceMedia, eventImages, sourceImages } from "./evidence-media.js";
import { actionEvidence, ACTION_EVIDENCE } from "./action-evidence.js";
import { EVENT_KINDS } from "./context.js";
import { lines, escape, number, table } from "./charts.js";
const exportLabels = {
  "bitre-annual.csv": "Primary national annual totals, 2011–2021",
  "bitre-road-users.csv": "National road user and sex counts",
  "comparison-year-school.csv":
    "Primary publication: selected comparison years",
  "comparison-year-updated.csv":
    "Data Hub publication: selected comparison years",
  "first-t1.csv": "Published status-group annual control totals",
  "first-age-annual.csv": "Status groups by age and year",
  "first-remoteness-annual.csv": "Status groups by remoteness and year",
  "first-road-user-annual.csv": "Status groups by road user and year",
  "national-age.csv": "National counts by age and year",
  "national-month.csv": "National counts by month and year",
  "national-remoteness.csv": "National counts by residence remoteness and year",
  "national-sex.csv": "National counts by sex and year",
  "state-overview-annual.csv": "Annual jurisdiction counts by residence",
  "update-annual.csv": "Separate Data Hub annual totals, 2017–2023",
};
export function renderMethods(host, data, research, ledger, state) {
  const sources = [
    ...new Map(
      [
        ...(research?.sources || []),
        ...(ledger?.sources || []),
        ...ACTION_EVIDENCE.map((item, index) => ({
          id: index ? "speed-camera-review" : "speed-guidance",
          title: item.title,
          url: item.source,
          locator: item.author,
          accessedAt: "2026-11-27",
        })),
      ].map((s) => [s.url, s]),
    ).values(),
  ];
  host.innerHTML = `<div class="reading-header"><h1>Follow the evidence.</h1><p>What the numbers measure, how they reached the charts, and how far an explanation can go.</p></div>
  <div class="methods-layout"><nav aria-label="Methods sections"><a href="#measure">The measure</a><a href="#provenance">Data journey</a><a href="#versions">Dataset versions</a><a href="#research">Research & action</a><a href="#references">Sources</a></nav><div>
  <section id="measure"><h2>Hospitalisations are episodes of care.</h2><p>The primary dataset is BITRE’s September 2023 publication for calendar years 2011–2021, sourced from AIHW hospital records. It covers confirmed admissions for road traffic injury, excluding in-hospital deaths under the published inclusion rules.</p><p>Counts are not crashes, unique people, population-adjusted rates or risk per journey. State and remoteness refer to residence. Age bands have unequal widths. First Nations suppression and incomplete coverage remain visible.</p><p>Victoria’s separate case study uses police-recorded injured persons and distinct crashes, not confirmed admissions. Its 2026 snapshot ends on 28 March. Its map is supplementary and never added to BITRE totals.</p><p>Recording changes affect comparability: Victoria from July 2012; NSW from June 2017. The primary line leaves the 2012 connector absent and marks the 2016–2017 connector as dashed.</p></section>
  <section id="provenance"><h2>From source to screen.</h2><ol class="data-journey"><li><strong>Published workbooks.</strong> National, jurisdiction and First Nations tables retain their own dimensions and definitions.</li><li><strong>Native KNIME workflow.</strong> The preserved 244-node workflow contains source data, processing and exports.</li><li><strong>Verified CSV exports.</strong> Fourteen export hashes are checked against the browser sidecar. No unsupported joins or imputed suppressed values.</li><li><strong>D3 charts.</strong> Browser calculations are descriptive differences and explicitly defined proportions. Values can be checked in chart tables and native downloads.</li></ol><details id="native-downloads"><summary>Download the native CSV exports</summary><ul class="native-exports">${
    data
      ? Object.keys(data.sourceHashes)
          .map(
            (name) =>
              `<li><a href="/data/v12/${escape(name)}" download>${escape(exportLabels[name] || name)}</a><small>${escape(name)}</small></li>`,
          )
          .join("")
      : "<li>Data is still loading or unavailable. Reload to retry.</li>"
  }</ul></details><p>Absolute change = comparison − baseline. Percentage change = (comparison − baseline) / baseline × 100. A zero baseline has no defined percentage change.</p><p class="source-note">Workbook-specific redistribution terms remain under review. Source links and attribution are retained; this project does not assert a new licence over source data.</p></section>
  <section id="versions"><h2>Two publications. Two series.</h2><p><strong>Primary:</strong> BITRE hospitalisations · 2011–2021 · September 2023 publication. This is the course dataset used throughout Story and the hospitalisation explorer.</p><p><strong>Comparison:</strong> Data Hub hospitalisations · 2017–2023 · downloaded 21 November 2026. Revised values are kept separate; they do not extend the primary line.</p><p>For 2021, the primary total is 39,505 and the comparison total is 38,959. That difference is a version issue, not a change that occurred between two years. No reviewed revision notice reconciles the exact difference.</p><label class="checkbox-label"><input id="version-toggle" type="checkbox" ${state.showVersions ? "checked" : ""}> Show the optional version comparison</label><div id="version-charts" ${state.showVersions ? "" : "hidden"}></div></section>
  <section id="research"><h2>Observation, context, explanation.</h2><p><strong>Observation:</strong> a calculation from the displayed dataset. <strong>Context:</strong> an independently documented event in a relevant period. <strong>Research:</strong> a study testing or describing the relationship, with its own population and method.</p><p>Source-checked does not mean expert-approved. The project’s explanations are reasoned interpretations of evidence. Observational associations do not isolate an exact national causal effect. Protests and bushfires were screened, but the reviewed material did not establish effects on these monthly road-traffic admission counts; they are not used as causal chart labels.</p>${actionEvidence()}<h3>Where evidence can inform action</h3>${evidenceMedia(["speed"])}<p>The WHO-hosted <a href="https://www.who.int/publications/m/item/speed-management--a-road-safety-manual-for-decision-makers-and-practitioners.-2nd-edition/" target="_blank" rel="noopener noreferrer">Speed management manual, second edition (2023)</a>, edited by the Global Road Safety Partnership / IFRC, provides published guidance on speed limits, enforcement, road design and evaluation.</p><p>It is a separate evidence resource for decision-makers investigating road trauma. Our counts do not measure speed, establish a local speed problem, or predict the benefit of an intervention. No numerical effectiveness claim or project-endorsed intervention is presented here.</p><h3>Events, studies and recording changes</h3><p>Open an entry to see its explanation, illustration and original sources. Each entry retains its own geography, period and dataset scope. Illustrative photographs are labelled separately from research figures.</p>${
    (ledger?.events || [])
      .map(
        (e) =>
          `<details class="event-entry" id="event-${escape(e.id)}" data-event="${escape(e.id)}"><summary>${escape(e.title)}</summary><p class="source-note">${escape(e.date)} &middot; ${escape(e.jurisdiction)} &middot; ${escape(EVENT_KINDS[e.kind])}<br>Dataset scope: ${e.versions.map((v) => (v === "school" ? "Primary BITRE 2011&ndash;2021" : "Data Hub comparison 2017&ndash;2023")).join("; ")}</p>${evidenceMedia([eventImages[e.id]])}<p>${escape(e.summary)}</p><p class="source-note">${escape(e.caveat)}</p><p>${ledger.sources
            .filter((s) => e.sourceIds.includes(s.id))
            .map(
              (s) =>
                `<a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)}</a>`,
            )
            .join(" &middot; ")}</p></details>`,
      )
      .join("") || "<p>Event research is unavailable. Reload to retry.</p>"
  }</section>
  <section id="references"><h2>Read the original sources.</h2><p>Research passages were checked on 25 November 2026; earlier source access dates are preserved below. Sources retain their original measures and periods.</p>${sources.length ? `<ul class="source-index">${sources.map((s) => `<li class="reference"><a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)}</a><p class="source-note">${escape(s.locator)} &middot; accessed ${escape(s.accessedAt)}</p>${s.populationMeasure ? `<p class="source-note">${escape(s.geography)} &middot; ${escape(s.period)} &middot; ${escape(s.populationMeasure)}</p>` : ""}<details><summary>Related illustration and credits</summary>${evidenceMedia([sourceImages[s.id]])}</details></li>`).join("")}</ul>` : "" || "<p>Research sources are unavailable. Numeric charts can still be explored. Reload to retry.</p>"}<p><a href="https://discover.data.vic.gov.au/dataset/crash-stats-data-extract" target="_blank" rel="noopener noreferrer">Victoria crash statistics</a> · ABS ASGS 2021 boundary attribution: CC BY 4.0 · optional OpenStreetMap basemap attribution is shown on the map.</p></section>
  <section><h2>About this project</h2><p>WASSER · COS30045 Data Visualisation · Nguyen Ngoc Lam Dan and Pham Tran Anh Duy. GenAI assisted coding, research and drafting; source values are checked against native outputs. No AI-generated advice runs on this website. Accessibility includes keyboard and touch selection, tables, visible focus and reduced motion.</p></section></div></div>`;
  if (data && state.showVersions) {
    const target = host.querySelector("#version-charts");
    target.innerHTML =
      '<h3>Primary · 2011–2021</h3><div id="primary-version"></div><h3>Data Hub comparison · 2017–2023</h3><div id="comparison-version"></div>';
    const max = Math.max(
      ...data.series.school.map((r) => r.total),
      ...data.series.updated.map((r) => r.total),
    );
    for (const [key, id] of [
      ["school", "primary-version"],
      ["updated", "comparison-version"],
    ])
      lines(
        target.querySelector("#" + id),
        [
          {
            label: key === "school" ? "Primary" : "Comparison",
            rows: data.series[key],
          },
        ],
        "Independent publication series",
        { domain: [2011, 2023], max, breaks: key === "school" },
      );
    target.insertAdjacentHTML(
      "beforeend",
      table(
        [
          "Year",
          "Primary BITRE",
          "Data Hub comparison",
          "Comparison minus primary",
        ],
        data.series.school
          .filter((r) => r.year >= 2017)
          .map((r) => {
            const other = data.series.updated.find((s) => s.year === r.year);
            return [
              r.year,
              number(r.total),
              number(other.total),
              number(other.total - r.total),
            ];
          }),
        "Overlapping years, kept as separate versions",
      ),
    );
  }
}
