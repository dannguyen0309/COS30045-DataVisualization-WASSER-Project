// GenAI-assisted. Prompt: make provenance, evidence strength and version differences
// inspectable without mixing revised counts or presenting policies as proven effects.
import { evidenceMedia, sourceImages } from "./evidence-media.js";
import { ACTION_EVIDENCE } from "./action-evidence.js";
import { EVENT_KINDS } from "./context.js";
import { lines, escape, number, table } from "./charts.js";
import {
  referenceBlock,
  allReferences,
  citationLinks,
} from "./apa-references.js";
import { ROAD_ACTIONS } from "./road-stories.js";

function actionSourceIndex() {
  const entries = [
    [
      "car",
      "Car occupants",
      "Victoria P1 peer-passenger rules.",
      "Victoria only. BITRE does not record licence status or establish the rule’s effect.",
    ],
    [
      "cyclist",
      "Pedal cyclists",
      "NSW guidance on protected cycleway design.",
      "Selecting routes and assessing effects requires local travel, street and crash data.",
    ],
    [
      "motorcyclist",
      "Motorcyclists",
      "A Victorian trial of enhanced road maintenance.",
      "Non-collision does not identify a surface cause. A verified trial outcome is not established here.",
    ],
    [
      "pedestrian",
      "Pedestrians",
      "An Australian review of crossing time for older pedestrians.",
      "Local evaluation is needed. Bed days do not identify crossing conditions or an intervention effect.",
    ],
  ];
  return `<ul class="action-source-index">${entries.map(([view, label, purpose, limit]) => `<li><a href="#view=${view}" data-view="${view}">${label}<span>Read the story</span></a><div><p>${escape(purpose)} ${citationLinks([ROAD_ACTIONS[view].id])}</p><p class="source-note"><strong>Limit:</strong> ${escape(limit)}</p></div></li>`).join("")}</ul>`;
}

// One reading order, with technical detail visible and repeated bibliographies collected at the end.
function structureMethods(host) {
  const get = (id) => host.querySelector("#" + id);
  const makeSection = (id, title, introduction) => {
    const section = document.createElement("section");
    section.id = id;
    section.innerHTML = `<h2>${title}</h2><p class="method-intro">${introduction}</p>`;
    return section;
  };
  // Shared evidence helpers also serve other tabs, so disclosure changes stay local to Methods.
  host.querySelectorAll("details").forEach((details) => {
    const article = document.createElement("article");
    for (const attribute of details.attributes)
      if (attribute.name !== "open")
        article.setAttribute(attribute.name, attribute.value);
    const summary = details.querySelector(":scope > summary");
    const heading = document.createElement("h3");
    if (summary) {
      heading.append(...summary.childNodes);
      summary.replaceWith(heading);
    }
    article.append(...details.childNodes);
    details.replaceWith(article);
  });
  const calculations = makeSection(
    "calculations",
    "How the comparisons are calculated.",
    "Check the baseline, denominator and unit before interpreting a change.",
  );
  const downloads = makeSection(
    "exports",
    "Check or download the data.",
    "Use Read the data beside a chart, or download the native CSV exports below.",
  );
  const library = makeSection(
    "events",
    "The evidence library.",
    "Check the period, dataset and limits of the sources used in the stories. Read the original source for the full study or event record.",
  );
  const research = get("research");
  const measure = get("measure");
  const scope = document.createElement("dl");
  scope.className = "method-scope-facts";
  scope.innerHTML =
    "<div><dt>Period</dt><dd>2011–2021</dd></div><div><dt>Measure</dt><dd>Hospitalisations</dd></div><div><dt>Coverage</dt><dd>Australia</dd></div>";
  measure.querySelector("h2").after(scope);
  const measureParagraphs = measure.querySelectorAll(":scope > p");
  measureParagraphs[0].innerHTML = `BITRE’s September 2023 publication uses AIHW hospital records. It covers confirmed admissions for road traffic injury, excluding in-hospital deaths under the published inclusion rules. ${citationLinks(["BITRE23", "DICT23"])}`;
  for (const [index, title] of [
    [1, "What the counts cannot tell us"],
    [2, "Why Victoria stays separate"],
    [3, "Where recording rules changed"],
  ]) {
    const heading = document.createElement("h3");
    heading.textContent = title;
    measureParagraphs[index].before(heading);
  }
  const moveGroup = (title, destination) => {
    const heading = [...research.children].find(
      (e) => e.tagName === "H3" && e.textContent === title,
    );
    if (!heading) return;
    let node = heading;
    do {
      const next = node.nextElementSibling;
      destination.append(node);
      node = next;
    } while (node && node.tagName !== "H3");
  };
  moveGroup("Road-user story calculations", calculations);
  const calculationText = calculations.querySelectorAll(":scope > p");
  const roadRules = document.createElement("dl");
  roadRules.className = "calculation-rules";
  roadRules.innerHTML =
    "<div><dt>Source and filters</dt><dd>All five stories use National raw, filtered to Cause of injury = Traffic, summed by Hospitalisations. Each row is an aggregate group, not an individual.</dd></div><div><dt>Car occupants</dt><dd>Include driver, passenger and unknown position. Driver and passenger age shares use separate same-role, same-year denominators.</dd></div><div><dt>Motorcyclists</dt><dd>For each age group, divide the selected counterparty count by all motorcycle hospitalisations in that age group and year. The reference line uses all ages in the same year.</dd></div><div><dt>Pedal cyclists</dt><dd>Index each group to its own 2019 count. Age contributions use the net increase from 2019 to 2020.</dd></div><div><dt>Pedestrian bed days</dt><dd>(SUM(Bed days) − SUM(Died_bed_days)) / SUM(Hospitalisations). Recompute whole-period summaries from additive sums, not yearly averages. A zero denominator shows No data.</dd></div>";
  calculationText[1].replaceWith(roadRules);
  calculationText[2].remove();
  for (const [paragraph, title] of [
    [calculationText[3], "Missing values and bed-day-only rows"],
    [calculationText[4], "Keep each table’s dimensions"],
  ]) {
    const heading = document.createElement("h3");
    heading.textContent = title;
    paragraph.before(heading);
  }
  const formula = [...get("provenance").children].find(
    (e) => e.tagName === "P" && e.textContent.startsWith("Absolute change"),
  );
  if (formula) {
    const rules = document.createElement("dl");
    rules.className = "calculation-rules";
    rules.innerHTML =
      "<div><dt>Absolute change</dt><dd>Comparison count − baseline count</dd></div><div><dt>Percentage change</dt><dd>(Comparison count − baseline count) / baseline count × 100</dd></div><div><dt>Indexed comparison</dt><dd>Current count / same-group 2019 count × 100</dd></div>";
    calculations.children[1].after(rules);
    formula.textContent =
      "A zero baseline has no defined percentage change. Vehicle heatmap percentage change uses each group’s own 2019 baseline. Age × sex bars use equal absolute scales; the combined other/missing sex category stays in the table.";
    rules.after(formula);
  }
  const native = get("native-downloads");
  const licence = native.nextElementSibling;
  downloads.append(native);
  if (licence?.classList.contains("source-note")) downloads.append(licence);
  moveGroup("Events and research by period", library);
  library.querySelector(":scope > h3")?.remove();
  get("provenance").after(calculations);
  research.after(downloads, library);

  const references = get("references").querySelector(".apa-references");
  const seen = new Set(
    [...references.querySelectorAll(":scope > p")].map((e) =>
      e.textContent.trim(),
    ),
  );
  host.querySelectorAll(".apa-references").forEach((block) => {
    if (block === references) return;
    const links = document.createElement("p");
    links.className = "method-source-links";
    const inlineURLs = new Set(
      [...block.parentElement.querySelectorAll(".inline-citation a")].map(
        (a) => a.href,
      ),
    );
    for (const paragraph of block.querySelectorAll(":scope > p")) {
      const original = paragraph.querySelector("a");
      if (original && !inlineURLs.has(original.href)) {
        const link = original.cloneNode(true);
        const text = paragraph.textContent.trim(),
          end = text.indexOf(")");
        link.textContent =
          end >= 0 ? text.slice(0, end + 1) : original.textContent;
        if (links.childNodes.length) links.append("; ");
        links.append(link);
      }
      if (!seen.has(paragraph.textContent.trim())) {
        seen.add(paragraph.textContent.trim());
        references.append(paragraph.cloneNode(true));
      }
    }
    if (links.childNodes.length) block.replaceWith(links);
    else block.remove();
  });
  // An illustration and its credit need appear only once in this reading guide.
  const images = new Set();
  host.querySelectorAll("figure.evidence-media").forEach((figure) => {
    const src = figure.querySelector("img")?.getAttribute("src");
    if (src && images.has(src)) figure.remove();
    else if (src) {
      images.add(src);
      figure.classList.add("method-image-credit");
      figure
        .querySelector("img")
        .replaceWith(document.createTextNode("View illustration"));
    }
  });
  host.querySelectorAll("article").forEach((article) => {
    if (
      article.children.length === 1 &&
      article.firstElementChild.tagName === "H3"
    )
      article.remove();
  });
  const chapters = [
    ["measure", "Data scope"],
    ["provenance", "Data journey"],
    ["calculations", "Calculations"],
    ["versions", "Dataset versions"],
    ["research", "Evidence for action"],
    ["exports", "Data downloads"],
    ["events", "Evidence library"],
    ["references", "Sources & credits"],
  ];
  const nav = host.querySelector(".methods-layout > nav");
  nav.className = "chapter-nav story-chapter-nav methods-chapters";
  nav.innerHTML = `<p class="method-nav-label">Reading guide</p>${chapters.map(([id, label], i) => `<a href="#${id}"><span aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>${label}</a>`).join("")}`;
  for (const [id, label] of chapters) {
    const section = get(id);
    section.classList.add("method-chapter");
    section.tabIndex = -1;
    const heading = section.querySelector("h2");
    heading.id ||= id + "-title";
    section.setAttribute("aria-labelledby", heading.id);
    const number = document.createElement("p");
    number.className = "method-chapter-label";
    number.textContent = `${String(chapters.findIndex((c) => c[0] === id) + 1).padStart(2, "0")} · ${label}`;
    heading.before(number);
  }
  host.querySelector(".reading-header p").textContent =
    "Start with what the data means. Follow its journey, check the calculations, then read the evidence and sources.";
}
const exportLabels = {
  "road-user-story-detail.csv": "Native road-user joint counts for all stories",
  "pedestrian-bed-days.csv":
    "Native pedestrian additive hospitalisations and bed days",
  "bitre-annual.csv": "Primary national annual totals, 2011–2021",
  "bitre-road-users.csv": "National road user and sex counts",
  "pedestrian-story-detail.csv":
    "Additional pedestrian detail by year and recorded categories",
  "vehicle-story-detail.csv":
    "Additional motor-vehicle detail by year and recorded categories",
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
        ...Object.values(ROAD_ACTIONS).map((a) => ({
          ...a,
          locator: a.type,
          accessedAt: "2026-12-02",
        })),
        ...(ledger?.sources || []),
        {
          id: "pedestrian-guidance",
          title: "WHO pedestrian safety manual (second edition)",
          url: "https://www.who.int/publications/i/item/9789240072497/",
          locator:
            "Published guidance; focus on low- and middle-income countries",
          accessedAt: "2026-11-30",
        },
        {
          id: "motorcycle-guidance",
          title:
            "WHO powered two- and three-wheeler safety manual (second edition)",
          url: "https://www.who.int/publications/i/item/9789240060562",
          locator:
            "Overview: safer roads, vehicle standards and safer mobility",
          accessedAt: "2026-12-01",
        },
        {
          id: "road-priority",
          title:
            "National Road Safety Strategy: evidence supporting priority focus areas",
          url: "https://www.roadsafety.gov.au/nrss/fact-sheets/priority-focus-areas",
          locator: "Infrastructure planning and investment; road treatments",
          accessedAt: "2026-12-01",
        },
        {
          id: "vehicle-safety",
          title: "National Road Safety Strategy: vehicle safety",
          url: "https://www.roadsafety.gov.au/nrss/fact-sheets/vehicle-safety",
          locator:
            "Occupant protection, crash avoidance and vehicle safety technology",
          accessedAt: "2026-12-01",
        },
        {
          id: "VIC",
          title: "Victoria crash stats data extract",
          url: "https://discover.data.vic.gov.au/dataset/crash-stats-data-extract",
          locator:
            "Separate police-recorded data; not hospital admission episodes",
          accessedAt: "Original project snapshot",
        },
        ...ACTION_EVIDENCE.map((item, index) => ({
          id: index ? "speed-camera-review" : "speed-guidance",
          title: item.title,
          url: item.source,
          locator: item.author,
          accessedAt: "2026-11-27",
        })),
      ].map((s) => [s.url, s]),
    ).values(),
  ].sort((a, b) => citationLinks([a.id]).localeCompare(citationLinks([b.id])));
  host.innerHTML = `<div class="reading-header"><h1>Follow the evidence.</h1><p>What the numbers measure, how they reached the charts, and how far an explanation can go.</p></div>
  <div class="methods-layout"><nav aria-label="Methods sections"><a href="#measure">The measure</a><a href="#provenance">Data journey</a><a href="#versions">Dataset versions</a><a href="#research">Research & action</a><a href="#references">Sources</a></nav><div>
  <section id="measure"><h2>Hospitalisations are episodes of care.</h2><p>The primary dataset is BITRE’s September 2023 publication for calendar years 2011–2021, sourced from AIHW hospital records. It covers confirmed admissions for road traffic injury, excluding in-hospital deaths under the published inclusion rules. ${citationLinks(["BITRE23", "DICT23"])}</p><p>Counts are not crashes, unique people, population-adjusted rates or risk per journey. State and remoteness refer to residence. Age bands have unequal widths. First Nations suppression and incomplete coverage remain visible.</p><p>Victoria’s separate case study uses police-recorded injured persons and distinct crashes, not confirmed admissions. Its 2026 snapshot ends on 28 March. Its map is supplementary and never added to BITRE totals. ${citationLinks(["VIC"])}</p><p>Recording changes affect comparability: Victoria from July 2012; NSW from June 2017. Dashed connectors mark the recording changes between 2011–2012 and 2016–2017. ${citationLinks(["DICT23"])}</p>${referenceBlock(["BITRE23", "DICT23", "VIC"])}</section>
  <section id="provenance" aria-labelledby="provenance-title">
    <h2 id="provenance-title">From source to screen.</h2>
    <p class="journey-intro">Follow the data from the published workbooks to the values in each chart.</p>
    <ol class="data-journey" aria-label="Four stages from source to chart">
      <li><strong>Published workbooks</strong><p>Start with the National, State and First Nations tables. Keep each table's scope and definitions.</p></li>
      <li><strong>KNIME processing</strong><p>Filter and group the source data in the native workflow. Keep the processing steps traceable.</p></li>
      <li><strong>Verified CSV exports</strong><p>Check the outputs against the source tables. Preserve the exports used by the website.</p></li>
      <li><strong>Interactive D3 charts</strong><p>Display counts and defined comparisons. Use each chart's data table to check its values.</p></li>
    </ol>
    <details class="processing-details"><summary>Processing and validation details</summary>
      <div class="processing-details-body"><p><strong>Published workbooks.</strong> National, jurisdiction and First Nations tables retain their own dimensions and definitions.</p><p><strong>Native KNIME workflow.</strong> The final workflow has 256 native nodes. All nodes were executed and the four new exports were reconciled against the National raw table and published T1/T2 controls on 2 December 2026. The portable archive includes sources and exports and is reset for reexecution; the executed local workflow and validation record are retained.</p><p><strong>Verified CSV exports.</strong> Fourteen original export hashes are preserved. The additional all-road-user, pedestrian, motor-vehicle and pedestrian-bed-day CSVs are native KNIME outputs. An independent source check confirms every joint count and additive pedestrian total. No unsupported joins or imputed suppressed values.</p><p><strong>D3 charts.</strong> Browser calculations are descriptive differences and explicitly defined proportions. Values can be checked in chart tables and native downloads.</p>
      <h3>Native road-user processing</h3>
      <ol class="method-flow">
        <li><strong>Embedded national workbook</strong><span>Traffic selection (existing preparation, node #12).</span></li>
        <li><strong>Road-user Row Filters</strong><span>Pedestrian and included motor-vehicle categories.</span></li>
        <li><strong>GroupBy</strong><span>Group by year, recorded sex, road user, age, counterparty and residence; sum hospitalisations.</span></li>
        <li><strong>CSV Writers</strong><span>Write four verified detail and additive source tables.</span></li>
        <li><strong>Browser JSON &amp; D3</strong><span>Age &times; sex aggregation, selected-year breakdowns, shares, indexed comparisons and heatmap.</span></li>
      </ol>
      <p class="source-note">These steps are implemented and executed. The browser sums only dimensions present in the native joint table; no unsupported cross-tabulation is inferred.</p>
      </div>
    </details>
    <details id="native-downloads"><summary>Download native exports and additional detail CSVs</summary><ul class="native-exports">${
      data
        ? [
            ...Object.keys(data.sourceHashes),
            "pedestrian-story-detail.csv",
            "vehicle-story-detail.csv",
            "road-user-story-detail.csv",
            "pedestrian-bed-days.csv",
          ]
            .map(
              (name) =>
                `<li><a href="/data/v12/${escape(name)}" download>${escape(exportLabels[name] || name)}</a><small>${escape(name)}</small></li>`,
            )
            .join("")
        : "<li>Data is still loading or unavailable. Reload to retry.</li>"
    }</ul></details><p>Absolute change = comparison − baseline. Percentage change = (comparison − baseline) / baseline × 100. A zero baseline has no defined percentage change. Indexed comparison = current count / 2019 group count × 100. Vehicle heatmap percentage change uses each group’s own 2019 baseline. Age × sex bars use equal absolute scales; the combined other/missing sex category stays in the table.</p><p class="source-note">Workbook-specific redistribution terms remain under review. Source links and attribution are retained; this project does not assert a new licence over source data.</p>${referenceBlock(["BITRE23", "DICT23"])}</section>
  <section id="versions"><h2>Two publications. Two series.</h2><p><strong>Primary:</strong> BITRE hospitalisations · 2011–2021 · September 2023 publication. This is the course dataset used throughout Story and the hospitalisation explorer.</p><p><strong>Comparison:</strong> Data Hub hospitalisations · 2017–2023 · downloaded 21 November 2026. Revised values are kept separate; they do not extend the primary line.</p><p>For 2021, the primary total is 39,505 and the comparison total is 38,959. ${citationLinks(["BITRE23", "DATAHUB"])} That difference is a version issue, not a change that occurred between two years. No reviewed revision notice reconciles the exact difference.</p><div id="version-charts"></div>${referenceBlock(["BITRE23", "DATAHUB"])}</section>
  <section id="research"><h2>What does the evidence support?</h2>
    <p>Read the full findings and actions in each road-user story. Use this index to check which source supports an action and where its scope ends.</p>
    <dl class="method-evidence-levels"><div><dt>Observation</dt><dd>A calculation from the displayed dataset.</dd></div><div><dt>Context</dt><dd>A documented event in a relevant period.</dd></div><div><dt>Research</dt><dd>A study with its own population and method. Association alone does not establish causation.</dd></div></dl>
    ${actionSourceIndex()}
    <p class="source-note">Source-checked does not mean expert-approved. These sources do not establish an exact national causal effect or guarantee a local intervention benefit.</p>
    <h3>Road-user story calculations</h3><p>All five stories use National raw, filtered to Cause of injury = Traffic, summed by Hospitalisations. Each raw row is an aggregate group, not an individual. Car occupants include driver, passenger and unknown position. Driver and passenger age shares use separate same-role, same-year denominators. The motorcycle age plot divides the selected counterparty count by all motorcycle hospitalisations in that age group and year; its reference divides by all ages in that year.</p><p>Cyclist index = count / same-group 2019 count &times; 100. Age contributions use the net increase from 2019 to 2020. Pedestrian average bed days per case = (SUM(Bed days) &minus; SUM(Died_bed_days)) / SUM(Hospitalisations). Whole-period summaries recompute this from additive sums, not yearly averages. Zero denominators show No data.</p><p>The source includes bed-day-only rows with zero hospitalisations; their bed days are retained. Every Traffic row satisfies cases minus deaths = hospitalisations when the workbook's blank case/death cells contribute zero; all 83,854 blank death-bed-day rows have no positive death count. These verified blank death-bed-day cells contribute zero to the sum. Other missing or suppressed values are not replaced. Missing age remains in the national data, including the Other or unknown category.</p><p>Explore provides cross-group comparisons. Additional pedestrian analyses open from the Pedestrians story; motor-vehicle residence is a local comparison option. Both use the existing native joint CSVs. Remoteness refers to residence, not crash location. State and First Nations tables keep their own dimensions. New stories contain no State ? age ? road-user joins.</p>${referenceBlock(["BITRE23", "DICT23"])}<h3>Events and research by period</h3>
    ${(ledger?.events || []).map((e) => `<article class="event-entry" id="event-${escape(e.id)}" data-event="${escape(e.id)}"><h3>${escape(e.title)}</h3><p class="source-note">${escape(e.date)} &middot; ${escape(e.jurisdiction)} &middot; ${escape(EVENT_KINDS[e.kind])}<br>Series: ${e.versions.map((v) => (v === "school" ? "Primary BITRE 2011&ndash;2021" : "Data Hub comparison 2017&ndash;2023")).join("; ")}</p><p>${escape(e.summary)} ${citationLinks(e.sourceIds)}</p><p class="source-note"><strong>Limit:</strong> ${escape(e.caveat)}</p></article>`).join("") || "<p>Event research is unavailable. Reload to retry.</p>"}
    <p><a href="#view=story" data-view="story">Return to The story</a> for the charts and their related context.</p>
  </section>
  <section id="references"><h2>References.</h2>${allReferences()}<details><summary>Source scope, access dates and illustrations</summary><p>The original research ledger and additional guidance retain their recorded access dates below. Sources retain their original measures, populations and periods.</p>${sources.length ? `<ul class="source-index">${sources.map((s) => `<li class="reference"><a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)}</a><p class="source-note">${escape(s.locator)} &middot; accessed ${escape(s.accessedAt)}</p>${s.populationMeasure ? `<p class="source-note">${escape(s.geography)} &middot; ${escape(s.period)} &middot; ${escape(s.populationMeasure)}</p>` : ""}<details><summary>Related illustration and credits</summary>${evidenceMedia([sourceImages[s.id]])}</details></li>`).join("")}</ul>` : "" || "<p>Research sources are unavailable. Numeric charts can still be explored. Reload to retry.</p>"}</details><p><a href="https://discover.data.vic.gov.au/dataset/crash-stats-data-extract" target="_blank" rel="noopener noreferrer">Victoria crash statistics</a> · ABS ASGS 2021 boundary attribution: CC BY 4.0 · optional OpenStreetMap basemap attribution is shown on the map.</p></section>
  <section><h2>About this project</h2><p>WASSER · COS30045 Data Visualisation · Nguyen Ngoc Lam Dan and Pham Tran Anh Duy. GenAI assisted coding, research and drafting; source values are checked against native outputs. No AI-generated advice runs on this website. Accessibility includes keyboard and touch selection, tables, visible focus and reduced motion.</p></section></div></div>`;
  structureMethods(host);
  if (data) {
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
