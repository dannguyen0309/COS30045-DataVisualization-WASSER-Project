// GenAI-assisted. Prompt summary: a three-part, source-led story using only native
// BITRE exports; keep external research distinct from calculated chart values.
import {
  lines,
  diverging,
  number,
  escape,
  lineStyleKey,
  actionArrow,
} from "./charts.js";
import { monthlyDumbbell } from "./road-story-charts.js";
import { storySuggestions } from "./site-navigation.js";
import { contrast, monthlyChanges, stateChanges } from "./story-data.js";
import { evidenceMedia, eventIllustrations } from "./evidence-media.js";
import { roadStoryData } from "./road-user-stories.js";
import { referenceBlock, citationLinks } from "./apa-references.js";
import { eventsForYear } from "./context.js";

const actions = (id) =>
  `<div class="chart-actions"><button data-context="${id}">Check the evidence</button><button data-table="${id}">Read the data</button></div>`;
const next = (chapter, label) =>
  `<a class="next-section" href="#${chapter}" data-chapter="${chapter}">${label} ${actionArrow}</a>`;
const percent = (n) =>
  n === null ? "unavailable" : `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;

export function renderStory(host, data, ledger, state, change, inspect) {
  const opening = host.querySelector(".opening");
  const annual = data.series.school,
    year = annual.find((r) => r.year === state.storyYear);
  const previous = annual.find((r) => r.year === state.storyYear - 1);
  const selected = previous ? contrast(previous.total, year.total) : null;
  const months = monthlyChanges(data, state.baseline, state.comparison);
  const states = stateChanges(data, state.baseline, state.comparison);
  const national = contrast(
    annual.find((r) => r.year === state.baseline).total,
    annual.find((r) => r.year === state.comparison).total,
  );
  const largest = months.reduce((a, b) =>
    Math.abs(a.difference) > Math.abs(b.difference) ? a : b,
  );
  const month = months.find((r) => r.label === state.storyMonth) || largest;
  const increases = states.filter((r) => r.difference > 0).length;
  const defaultContrast = state.baseline === 2019 && state.comparison === 2020;
  const yearControl = (label, key, value) =>
    `<label>${label}<select data-story-field="${key}">${annual.map((r) => `<option value="${r.year}" ${r.year === value ? "selected" : ""}>${r.year}</option>`).join("")}</select></label>`;
  const comparisons = `<p class="scope-label comparison-scope">Your comparison · ${state.baseline} → ${state.comparison}</p><div class="compare-controls">${yearControl("Baseline year", "baseline", state.baseline)}${yearControl("Comparison year", "comparison", state.comparison)}<button data-story-reset>Reset to 2019–2020</button></div><p class="comparison-help">Change the years to test another comparison. The story finding and its research context remain about 2019–2020.</p>`;
  const rd = roadStoryData(data),
    comparisonUnit = state.roadComparisonUnit === "count" ? "count" : "index";
  const compGroups = [
    { label: "Pedestrian", rows: rd.ped },
    { label: "Motor-vehicle road users", rows: rd.vehicle },
  ];
  const base = 2019,
    compRows = compGroups.map((g) => ({
      ...g,
      rows: g.rows
        .filter((r) => r.year >= 2019)
        .map((r) => ({
          year: r.year,
          total:
            comparisonUnit === "index"
              ? (100 * r.total) / g.rows.find((x) => x.year === base).total
              : r.total,
        })),
    }));
  const contrasts = compGroups.map((g) =>
    contrast(
      g.rows.find((r) => r.year === 2019).total,
      g.rows.find((r) => r.year === 2020).total,
    ),
  );
  const compFinding = `Pedestrian admissions changed ${percent(contrasts[0].percent)} in 2020 compared with ${percent(contrasts[1].percent)} among included motor-vehicle road users. The groups differ greatly in size; indexing makes relative change comparable.`;
  const compRefs = ["BITRE23", "DICT23", "ABS20", "LIM24", "MUARC366"];
  host.innerHTML = `
  <section class="opening" aria-labelledby="story-title">
    <div class="opening-inner"><div class="opening-text"><p class="nav-eyebrow">A national road injury story</p><h1 id="story-title">What changed on Australia’s roads?</h1>
    <p class="opening-deck">A road crash can lead to a hospital stay. This story follows those recorded hospitalisations across Australia, from 2011 to 2021.</p>
    <p class="opening-note">Hospitalisations fell nationally in 2020. Did every place follow?</p>
    <div class="opening-actions"><a class="primary-link" href="#trend" data-chapter="trend">Start the story ${actionArrow}</a><button class="text-button" data-choose-road-user aria-controls="road-menu">Choose a road user ${actionArrow}</button></div>
    <p class="reading-path">The trend <span aria-hidden="true">/</span> The differences <span aria-hidden="true">/</span> The evidence</p></div>
    <figure class="hero-scene" aria-hidden="true">
      <svg class="road-stage" viewBox="0 0 360 500" role="img" aria-label="Top-down cars follow a vertical curved road and collide">
        <defs><linearGradient id="road-surface" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#28364a"/><stop offset="1" stop-color="#344359"/></linearGradient></defs>
        <path class="road-edge" d="M268 520 C268 365 92 350 92 250 S270 140 236 -30" fill="none" stroke="#61718b" stroke-width="96"/>
        <path class="road-route" id="hero-route" d="M268 520 C268 365 92 350 92 250 S270 140 236 -30" fill="none" stroke="url(#road-surface)" stroke-width="92"/>
        <path d="M268 520 C268 365 92 350 92 250 S270 140 236 -30" fill="none" stroke="#bec8d7" stroke-width="2" stroke-dasharray="16 15" opacity=".7"/>
        <g class="moving-car" data-distance="0.58">
          <animateMotion dur="3.8s" begin="indefinite" fill="freeze" rotate="auto" calcMode="linear" keyPoints="0.06;0.565;0.58;0.58" keyTimes="0;0.78;0.86;1"><mpath href="#hero-route"/></animateMotion>
          <g class="car-jolt"><g transform="rotate(90)"><image href="/media/car-blue.png" x="-32" y="-48" width="64" height="96"/></g></g>
        </g>
        <g class="stopped-car" data-distance="0.705" data-reverse="true">
          <animateMotion dur="3.8s" begin="indefinite" fill="freeze" rotate="auto-reverse" calcMode="linear" keyPoints="0.95;0.718;0.705;0.705" keyTimes="0;0.78;0.86;1"><mpath href="#hero-route"/></animateMotion>
          <g class="car-jolt"><g transform="rotate(90)"><image href="/media/car-silver.png" x="-32" y="-48" width="64" height="96"/></g></g>
        </g>
        <g class="collision-effects" aria-hidden="true">
          <circle class="impact-ring" r="22" fill="none" stroke="#f4d59a" stroke-width="2"/>
          <path class="impact-burst" d="M0 -25L6 -11L19 -20L13 -5L27 0L12 6L21 21L5 13L0 28L-6 12L-21 20L-13 5L-28 0L-12 -6L-19 -21L-5 -12Z" fill="#efb85d" stroke="#fff0c8" stroke-width="1.5"/>
          <g class="impact-sparks" stroke="#f4d59a" stroke-width="3" stroke-linecap="round"><path d="M-29 -15L-39 -22 M27 -16L38 -24 M-21 28L-29 39 M27 26L38 35"/></g>
          <g class="impact-dust" fill="#b2bdcf"><circle cx="-15" cy="15" r="13"/><circle cx="3" cy="22" r="16"/><circle cx="21" cy="10" r="11"/></g>
        </g>
      </svg>
    </figure></div>
    <p class="opening-source">Australia · 2011–2021 · BITRE September 2023 publication<br>Hospitalisations, not crashes or population-adjusted risk.</p>
  </section>
  <nav class="chapter-nav story-chapter-nav" aria-label="Story chapters"><p class="chapter-rail-title">In this story</p><a href="#trend" data-chapter="trend"><span class="chapter-index" aria-hidden="true">01</span>The trend</a><a href="#months" data-chapter="months"><span class="chapter-index" aria-hidden="true">02</span>The months</a><a href="#states" data-chapter="states"><span class="chapter-index" aria-hidden="true">03</span>The places</a><a href="#road-comparison" data-chapter="road-comparison"><span class="chapter-index" aria-hidden="true">04</span>Road users</a><a href="#evidence" data-chapter="evidence"><span class="chapter-index" aria-hidden="true">05</span>What it means</a></nav>
  <section class="story-section" id="trend" tabindex="-1" aria-labelledby="trend-title">
    <div class="story-copy"><p class="scope-label">The national trend · 2011–2021</p><h2 id="trend-title">A fall in 2020.<br>A rise in 2021.</h2><p>After consecutive annual increases from 2012 to 2019, the recorded national total fell in 2020. It rose again the following year. ${citationLinks(["BITRE23"])}</p><p>The annual total shows the direction. It does not show when within the year the change happened.</p>${next("months", "Look inside the year")}</div>
    <div class="story-figure"><h3>Road crash injury hospitalisations in Australia</h3><p class="chart-guide">Each point is one year. Select a point or choose a year to read its exact count.</p>${lineStyleKey()}<div id="story-trend" class="chart"></div>
    <ol class="trend-milestones" aria-label="Three years at the centre of the story">${[2019, 2020, 2021].map((y) => `<li><span>${y}</span><strong>${number(annual.find((r) => r.year === y).total)}</strong><span>hospitalisations</span></li>`).join("")}</ol><div class="selection-line">${yearControl("Inspect year", "storyYear", state.storyYear)}<p id="story-year-readout" aria-live="polite"><strong>${year.year}: ${number(year.total)}</strong> hospitalisations${selected ? `<br>${number(selected.difference)} (${percent(selected.percent)}) versus ${previous.year}` : ""}</p></div>
    <p class="source-note">Zero baseline. Dashed 2011–2012: Victoria recording change. Dashed 2016–2017: NSW admission-definition change; its contribution is not quantified. ${citationLinks(["BITRE23", "DICT23"])}</p>${actions("story-trend")}</div>
  </section>
  <section class="story-section" id="months" tabindex="-1" aria-labelledby="months-title">
    <div class="story-copy"><p class="scope-label">Story finding · 2019 → 2020</p><h2 id="months-title">The biggest shift was in April.</h2><p>In April 2020, Australia recorded <strong>2,357 hospitalisations</strong>, down 32.43% from April 2019. But September, November and December each increased. ${citationLinks(["BITRE23"])}</p><p>The annual decline did not mean every month fell.</p><details class="evidence-note" id="proof-month"><summary>What was happening then?</summary><p>Restrictions on travel began in March 2020. ABS measured lower vehicle travel in March–June. ${citationLinks(["ABS20"])} A Victorian study also found fewer TAC claims involving hospitalisation during lockdown. ${citationLinks(["LIM24"])}</p><p>Together, these support reduced travel as a plausible contributor. They do not estimate how much of the national decline it explains.</p><p class="source-note">Research window: 2020. ABS uses four-month periods; TAC claims differ from BITRE admissions.</p></details>${next("states", "Did every place follow?")}</div>
    <div class="story-figure"><h3>Which months moved the total?</h3><p class="chart-guide">Each row compares the same month in two years. The line joins the two counts; a point further right means more hospitalisations.</p>${comparisons}<p class="comparison-caption">Monthly hospitalisations · ${state.baseline} versus ${state.comparison}</p><p class="chart-key" aria-label="Year symbols"><span>○ ${state.baseline} (baseline)</span><span>■ ${state.comparison} (comparison)</span></p><div id="story-months" class="chart"></div><p class="finding" id="month-selection" aria-live="polite">${escape(largest.label)}: ${number(largest.before)} to ${number(largest.after)}; change ${number(largest.difference)} (${percent(largest.percent)}).</p><p class="source-note">Selected-year comparison: ${number(national.difference)} (${percent(national.percent)}) nationally. All 12 month differences reconcile to this total. Counts are not adjusted for travel exposure. ${citationLinks(["BITRE23"])}</p>${actions("story-months")}</div>
  </section>
  <section class="story-section" id="states" tabindex="-1" aria-labelledby="states-title">
    <div class="story-copy"><p class="scope-label">Story finding · 2019 → 2020</p><h2 id="states-title">One national total.<br>Different local directions.</h2><p>In 2020, the national total fell, yet <strong>five of eight jurisdictions increased</strong>. A national total can hide a different local experience. ${citationLinks(["BITRE23"])}</p><p>Select a place to open its full history in Explore.</p><details class="evidence-note" id="proof-states"><summary>Why compare places and groups?</summary><p>MUARC’s hospital-record analysis found different 2020 patterns for car occupants, cyclists and regional motorcyclists within Victoria. ${citationLinks(["MUARC366"])} Queensland’s public-hospital report describes another timeline around easing restrictions. ${citationLinks(["JTI23"])}</p><p>These studies help interpret differences within their own settings; their populations cannot be pooled with BITRE counts.</p></details>${next("road-comparison", "Compare road-user groups")}</div>
    <div class="story-figure"><h3>Did every jurisdiction move together?</h3><p class="chart-guide">Same years as the monthly comparison. These are places of residence, not crash locations.</p><div class="unit-controls" role="group" aria-label="Change measure"><button data-change-unit="count" aria-pressed="${state.changeUnit === "count"}">Count change</button><button data-change-unit="percent" aria-pressed="${state.changeUnit === "percent"}">Percentage change</button></div><p class="comparison-caption">${state.comparison} minus ${state.baseline} · ${state.changeUnit === "percent" ? "percentage change relative to baseline" : "hospitalisations"}</p><div id="story-states" class="chart"></div><p class="finding" aria-live="polite">For your selected years: ${increases} jurisdictions increased${state.baseline === state.comparison ? " (same-year comparison)" : ""}.</p><p class="source-note">The eight jurisdictions do not sum to Australia. Their combined change is ${number(states.reduce((n, r) => n + r.difference, 0))}; national change is ${number(national.difference)}. The difference is retained, not allocated. ${citationLinks(["BITRE23"])}</p>${actions("story-states")}</div>
  </section>
  <section class="story-section" id="road-comparison" tabindex="-1"><div class="story-copy"><h2>Different road users.<br>Different changes.</h2><p>${escape(compFinding)} ${citationLinks(["BITRE23"])}</p><p>Motor-vehicle groups exclude pedestrians, pedal cyclists and other/unknown users. Counts do not measure travel exposure or individual risk.</p><details class="evidence-note" id="proof-road-comparison"><summary>Evidence behind the comparison</summary><p>ABS vehicle-travel estimates and Victorian studies provide context, not a national causal estimate. ${citationLinks(compRefs)}</p>${referenceBlock(compRefs)}</details>${next("evidence", "What can we conclude?")}</div><div class="story-figure"><h3>Pedestrian versus motor-vehicle hospitalisations</h3><p class="chart-guide">2019–2021 · Choose absolute counts or index each group to its own 2019 count = 100.</p><div class="unit-controls" role="group" aria-label="Comparison measure"><button data-comparison-unit="index" aria-pressed="${comparisonUnit === "index"}">Relative change (2019 = 100)</button><button data-comparison-unit="count" aria-pressed="${comparisonUnit === "count"}">Hospitalisations</button></div><p class="source-note"><span style="color:#3454d1">● Pedestrian</span> · <span style="color:#08756e">● Motor-vehicle road users</span></p><div id="story-road-comparison" class="chart"></div><p class="source-note">Same BITRE publication. Index values below 100 indicate fewer recorded admissions than in 2019; they are not percentages of people injured. ${citationLinks(["BITRE23"])}</p>${actions("story-road-comparison")}<div class="ending-actions"><button data-view="pedestrian" data-carry-road-year="2020">Follow Pedestrian in 2020</button><button data-view="vehicle" data-carry-road-year="2020">Follow Vehicle in 2020</button></div></div></section>
  <section class="evidence-ending" id="evidence" tabindex="-1" aria-labelledby="ending-title"><div><h2 id="ending-title">A national fall.<br>Different local stories.</h2><p>From 2019 to 2020, national hospitalisations fell, but five of the eight listed jurisdictions increased. April had the largest monthly decrease. The national total is only the start of the story.</p><p>Travel restrictions and hospital research support an explanation for part of that pattern. These data do not isolate a single cause or measure individual injury risk.</p><div class="ending-actions"><button class="primary-link" data-view="explore">Find your own comparison</button><button data-view="methods" data-method-section="research">Read evidence for action</button></div></div><div class="reading-notes"><h3>Where to go next</h3><p><strong>Community:</strong> explore a year, age group or road user.</p><p><strong>Government:</strong> compare recorded burden and read the evidence before considering action.</p><p><strong>Analysts:</strong> inspect denominators, native exports and version differences.</p><p class="source-note">One set of facts. Different questions.</p></div></section>`;
  // Keep the hero instance alive while sources or chart selections update.
  if (opening) host.querySelector(".opening").replaceWith(opening);
  host.insertAdjacentHTML(
    "beforeend",
    storySuggestions(null, "Every road user has a different story."),
  );
  const proof = host.querySelector("#proof-month");
  proof.insertAdjacentHTML("afterend", evidenceMedia(["lockdown"]));
  lines(
    host.querySelector("#story-trend"),
    [{ label: "BITRE", rows: annual }],
    "Australia annual traffic hospitalisations, 2011–2021",
    {
      breaks: true,
      height: 340,
      selectedYear: state.storyYear,
      showFirstPoint: true,
      showFirstValue: false,
      select: (r) => {
        state.storyYear = r.year;
        inspect("story-trend", String(r.year));
      },
    },
  );
  host.querySelector("#month-selection").textContent =
    `${month.label}: ${number(month.before)} to ${number(month.after)}; change ${number(month.difference)} (${percent(month.percent)}).`;
  monthlyDumbbell(
    host.querySelector("#story-months"),
    months,
    `Monthly hospitalisations: ${state.baseline} versus ${state.comparison}`,
    {
      baseline: state.baseline,
      comparison: state.comparison,
      selected: month.label,
      select: (r) => {
        state.storyMonth = r.label;
        inspect("story-months", r.label);
      },
    },
  );
  diverging(
    host.querySelector("#story-states"),
    states,
    "Jurisdiction changes in hospitalisations",
    {
      unit: state.changeUnit,
      select: (r) =>
        change({
          view: "explore",
          screen: "states",
          jurisdiction: r.label,
          stateYear: state.comparison,
          context: "",
          item: "",
        }),
    },
  );
  lines(
    host.querySelector("#story-road-comparison"),
    compRows,
    "Pedestrian and motor-vehicle hospitalisations, 2019–2021",
    {
      height: 340,
      sharedBaseline: comparisonUnit === "index",
      select: (r, set) =>
        inspect("story-road-comparison", `${r.year} | ${set.label}`),
    },
  );
  // Continue only after the evidence in DOM order, including on narrow screens.
  host
    .querySelectorAll(".story-section")
    .forEach((section) =>
      section
        .querySelector(".story-figure")
        .append(...section.querySelectorAll(".next-section")),
    );
  host
    .querySelector("#states .unit-controls")
    .insertAdjacentHTML(
      "beforebegin",
      `<p class="scope-label comparison-scope">Your comparison · ${state.baseline} → ${state.comparison}</p>`,
    );
  const events = ledger ? eventsForYear(ledger, state.storyYear, "school") : [];
  const headers = [
    "Group",
    "Baseline total",
    "Comparison total",
    "Absolute change",
    "Percentage change",
  ];
  const csv = (rows) =>
    rows.map((r) => [
      r.label,
      r.before,
      r.after,
      r.difference,
      r.percent === null ? "Unavailable" : r.percent.toFixed(2) + "%",
    ]);
  return {
    "story-road-comparison": {
      title: "Pedestrian versus motor-vehicle hospitalisations",
      finding: compFinding,
      context:
        "ABS travel data and Victorian studies support further investigation of changes in travel activity, but do not quantify a national causal effect.",
      limits:
        "Counts are admissions, not risk. Index = current count / 2019 count × 100. These groups do not exhaust the national total.",
      headers: ["Year", "Group", "Hospitalisations", "Index (2019 = 100)"],
      csv: compGroups.flatMap((g) =>
        g.rows
          .filter((r) => r.year >= 2019)
          .map((r) => [
            r.year,
            g.label,
            r.total,
            (
              (100 * r.total) /
              g.rows.find((x) => x.year === 2019).total
            ).toFixed(2),
          ]),
      ),
      native: "bitre-road-users.csv",
      referenceIds: compRefs,
    },
    "story-trend": {
      title: `BITRE · ${state.storyYear}`,
      topic: "annual",
      media: eventIllustrations(events),
      finding: `${number(year.total)} hospitalisations in ${year.year}.`,
      context: events.length
        ? events.map((e) => `${e.title}. ${e.summary} ${e.caveat}`).join(" ")
        : "Read the full series with its recording changes. Year-to-year counts describe change; they do not identify a cause.",
      eventSources: ledger?.sources.filter((s) =>
        events.some((e) => e.sourceIds.includes(s.id)),
      ),
      headers: ["Year", "Hospitalisations"],
      csv: annual.map((r) => [r.year, r.total]),
      native: "bitre-annual.csv",
    },
    "story-months": {
      title: `Monthly comparison · ${state.baseline}–${state.comparison}`,
      topic: "month",
      media: [state.baseline, state.comparison].includes(2020)
        ? ["lockdown"]
        : [],
      finding: `National change: ${number(national.difference)} (${percent(national.percent)}).`,
      headers,
      csv: csv(months),
      native: "national-month.csv",
    },
    "story-states": {
      title: `Jurisdiction comparison · ${state.baseline}–${state.comparison}`,
      topic: "state",
      media: defaultContrast ? ["queensland"] : [],
      finding: `${increases} of eight jurisdictions increased in the selected comparison.`,
      headers,
      csv: csv(states),
      native: "state-overview-annual.csv",
    },
  };
}
