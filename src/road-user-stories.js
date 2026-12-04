// Derived from the existing verified KNIME road-user export; no additional joins.
import { bars, escape, number } from "./charts.js";
import { pyramid, heatmap, ageSort } from "./road-user-charts.js";
import { referenceBlock, citationLinks } from "./apa-references.js";
export const STORY_IDS = {
  pedestrian: [
    "pedestrian-age-sex",
    "pedestrian-counterparty",
    "pedestrian-remoteness",
  ],
  vehicle: ["vehicle-comparison", "vehicle-breakdown", "vehicle-counterparty"],
};
export const MOTOR_GROUPS = {
  "Car occupants": ["Car driver", "Car passenger", "Car unknown position"],
  Motorcyclists: ["Motorcyclist"],
  "Heavy transport occupants": [
    "Heavy transport driver",
    "Heavy transport passenger",
    "Heavy transport unknown position",
  ],
  "Bus occupants": ["Bus occupant"],
  "Pick-up truck or van occupants": ["Pick-up truck or van occupant"],
};
const sum = (rows) => rows.reduce((n, r) => n + r.total, 0);
const change = (a, b) =>
  a
    ? `${b >= a ? "+" : ""}${(((b - a) / a) * 100).toFixed(1)}%`
    : "undefined (zero baseline)";
const note =
  "BITRE (2023) · National hospitalisation episodes, 2011–2021. Counts are not exposure-adjusted risk. Recording changes: Victoria in 2012 and NSW in 2017.";
export function roadStoryData(data, year = 2021) {
  const road = data.nationalBreakdowns["road-user"],
    sex = data.nationalBreakdowns["road-user-sex"];
  const years = data.series.school.map((r) => r.year);
  const count = (year, groups) =>
    sum(road.filter((r) => r.year === year && groups.includes(r.group)));
  const ped = years.map((year) => ({
    year,
    total: count(year, ["Pedestrian"]),
  }));
  const vehicle = years.map((year) => ({
    year,
    total: count(year, Object.values(MOTOR_GROUPS).flat()),
  }));
  const types = Object.entries(MOTOR_GROUPS)
    .map(([label, groups]) => ({ label, value: count(year, groups) }))
    .sort((a, b) => b.value - a.value);
  const pedSex = sex
    .filter((r) => r.group === "Pedestrian" && r.year === year)
    .map((r) => ({
      label: String(r.year),
      series:
        r.sex === "intersex or indeterminate or missing"
          ? "Intersex/indeterminate/missing"
          : r.sex,
      value: r.total,
    }));
  const share = ped.map((r) => ({
    label: String(r.year),
    value:
      (100 * r.total) / data.series.school.find((s) => s.year === r.year).total,
    total: r.total,
    denominator: data.series.school.find((s) => s.year === r.year).total,
  }));
  const compare = Object.entries(MOTOR_GROUPS).flatMap(([label, groups]) =>
    [2019, 2020, 2021].map((year) => ({
      label,
      series: String(year),
      value: count(year, groups),
    })),
  );
  return { ped, vehicle, types, pedSex, share, compare, count, years };
}
export function validateRoadDetail(detail) {
  for (const view of ["pedestrian", "vehicle"])
    for (const field of ["age", "counterparty", "remoteness"]) {
      const rows = detail?.[view]?.[field];
      if (
        !Array.isArray(rows) ||
        !rows.length ||
        rows.some(
          (r) =>
            !Number.isInteger(r.year) ||
            r.year < 2011 ||
            r.year > 2021 ||
            typeof r.label !== "string" ||
            !Number.isInteger(r.value) ||
            r.value < 0,
        )
      )
        throw new Error("Invalid road-user detail");
      if (new Set(rows.map((r) => `${r.year}:${r.label}`)).size !== rows.length)
        throw new Error("Duplicate road-user detail");
    }
  for (const view of ["pedestrian", "vehicle"]) {
    const rows = detail[view].ageSex;
    if (
      !Array.isArray(rows) ||
      rows.some(
        (r) =>
          !Number.isInteger(r.year) ||
          r.year < 2011 ||
          r.year > 2021 ||
          typeof r.label !== "string" ||
          typeof r.series !== "string" ||
          !Number.isInteger(r.value) ||
          r.value < 0,
      ) ||
      new Set(rows.map((r) => `${r.year}:${r.label}:${r.series}`)).size !==
        rows.length
    )
      throw new Error("Invalid age-sex detail");
    for (const a of detail[view].age)
      if (
        rows
          .filter((r) => r.year === a.year && r.label === a.label)
          .reduce((n, r) => n + r.value, 0) !== a.value
      )
        throw new Error("Age-sex detail does not reconcile");
  }
  return detail;
}
export const AGE_GROUPS = [
  "0-7",
  "8-16",
  "17-25",
  "26-39",
  "40-64",
  "65-74",
  "75+",
  "Missing",
];
export function linkedRows(detail, view, field, year, selection = "All") {
  const scope = detail?.[view];
  const rows =
    selection === "All"
      ? scope?.[field]
      : scope?.[view === "pedestrian" ? "byAge" : "byVehicle"]?.[selection]?.[
          field
        ];
  return (rows || [])
    .filter((r) => r.year === year)
    .sort((a, b) =>
      field === "age"
        ? ageSort(a.label, b.label)
        : b.value - a.value || a.label.localeCompare(b.label),
    );
}
const validatedPairs = new WeakMap();
export function reconcileLinked(detail, data) {
  if (validatedPairs.get(detail) === data) return detail;
  const d = roadStoryData(data);
  for (const y of d.years) {
    for (const [view, selection, expected, fields] of [
      ...AGE_GROUPS.map((a) => [
        "pedestrian",
        a,
        detail.pedestrian.age.find((r) => r.year === y && r.label === a)
          ?.value || 0,
        ["counterparty", "remoteness"],
      ]),
      ...Object.entries(MOTOR_GROUPS).map(([g, users]) => [
        "vehicle",
        g,
        d.count(y, users),
        ["age", "counterparty", "remoteness"],
      ]),
    ]) {
      for (const field of fields) {
        const rows = linkedRows(detail, view, field, y, selection);
        if (
          rows.reduce((n, r) => n + r.value, 0) !== expected ||
          rows.some((r) => !Number.isInteger(r.value) || r.value < 0) ||
          new Set(rows.map((r) => r.label)).size !== rows.length
        )
          throw new Error(
            "Linked detail does not reconcile: " +
              view +
              " " +
              selection +
              " " +
              y +
              " " +
              field,
          );
      }
    }
    for (const [view, annual] of [
      ["pedestrian", d.ped],
      ["vehicle", d.vehicle],
    ])
      for (const field of ["age", "counterparty", "remoteness"])
        if (
          linkedRows(detail, view, field, y).reduce(
            (n, r) => n + r.value,
            0,
          ) !== annual.find((r) => r.year === y).total
        )
          throw new Error("Detail total does not reconcile");
  }
  validatedPairs.set(detail, data);
  return detail;
}
const DATA_REFS = ["BITRE23", "DICT23"];
const TREND_REFS = [...DATA_REFS, "ABS20", "LIM24", "MUARC366"];
const trendContext =
  "ABS motor-vehicle travel estimates and Victorian hospitalisation-claim research give pandemic-period context; MUARC describes different road-user patterns in Victoria. These populations differ from the national hospital data and cannot establish its causal effect.";
const detailNote =
  "Native KNIME detail export; independently reconciled against the National workbook on 2 December 2026.";
const total = (rows) => rows.reduce((n, r) => n + r.value, 0);
const topText = (rows) =>
  rows.length
    ? `${rows[0].label}: ${number(rows[0].value)} of ${number(total(rows))} admissions (${total(rows) ? ((100 * rows[0].value) / total(rows)).toFixed(1) : "0"}%).`
    : "No published rows for this selection.";
const options = (values, selected, allLabel = "All groups") =>
  values
    .map(
      (v) =>
        `<option value="${escape(v)}" ${v === selected ? "selected" : ""}>${escape(v === "All" ? allLabel : v)}</option>`,
    )
    .join("");
const yearSelect = (view, years, year, id = `${view}-year`) =>
  `<label for="${id}">Selected year <select id="${id}" data-road-year="${view}">${options(years, year)}</select></label>`;
const evidence = (s) =>
  `<details class="evidence-note" id="proof-${s.id}"><summary>Source and interpretation</summary><p>${escape(s.context)} ${citationLinks(s.refs)}</p><details class="road-reference-disclosure" id="refs-${s.id}"><summary>References (APA 7)</summary>${referenceBlock(s.refs)}</details></details>`;
const descriptor = (s) => ({
  title: s.chart,
  finding: s.finding,
  context: s.context,
  limits: s.limits,
  headers: s.headers,
  csv: s.csv,
  native: s.native || "bitre-road-users.csv",
  referenceIds: s.refs,
  preview: !!s.native,
});
function barSection(
  id,
  title,
  chart,
  rows,
  finding,
  limits,
  context,
  refs = DATA_REFS,
  native,
) {
  return {
    id,
    title,
    chart,
    rows,
    finding,
    limits,
    context,
    refs,
    native,
    kind: "bar",
    headers: ["Category", "Hospitalisations"],
    csv: rows.map((r) => [r.label, r.value]),
  };
}
export function renderRoadStory(
  host,
  data,
  view,
  inspect,
  detail,
  year = 2021,
  detailError = false,
  state = {},
  update = () => {},
) {
  const d = roadStoryData(data, year),
    pedestrian = view === "pedestrian",
    annual = pedestrian ? d.ped : d.vehicle,
    get = (y) => annual.find((r) => r.year === y).total;
  const group = Object.hasOwn(MOTOR_GROUPS, state.vehicleGroup)
    ? state.vehicleGroup
    : "All";
  const age = AGE_GROUPS.includes(state.pedestrianAge)
    ? state.pedestrianAge
    : "All";
  const metric = state.vehicleMetric === "percent" ? "percent" : "count";
  const scope = pedestrian ? age : group;
  const scopeLabel =
    scope === "All"
      ? pedestrian
        ? "All pedestrian ages"
        : "All motor-vehicle groups"
      : scope;
  const native = `${view}-story-detail.csv`;
  let valid = !!detail && !detailError;
  if (valid)
    try {
      reconcileLinked(detail, data);
    } catch {
      valid = false;
    }
  const patch = (extra) => update({ ...extra, context: "", item: "" });
  const sections = [];
  if (pedestrian && valid) {
    const rows = detail.pedestrian.ageSex
      .filter((r) => r.year === year)
      .sort(
        (a, b) => ageSort(a.label, b.label) || a.series.localeCompare(b.series),
      );
    const other = total(
      rows.filter((r) => !["Male", "Female"].includes(r.series)),
    );
    const ranked = linkedRows(detail, "pedestrian", "age", year).sort(
      (a, b) => b.value - a.value,
    );
    const peak = ranked.find((r) => r.label !== "Missing");
    sections.push({
      id: "pedestrian-age-sex",
      chapter: "Who",
      title: "Different ages. Different experiences.",
      chart: `Pedestrian admissions by age and recorded sex · ${year}`,
      guide:
        "Select either side of an age band to focus both following charts on that age (all recorded sexes). The full comparison remains visible.",
      finding: `${peak ? `${peak.label} was the largest known age band (${number(peak.value)} admissions).` : "No known age band is available."} ${number(other)} admissions in other/indeterminate/missing recorded sex are retained in the table and downstream totals.`,
      limits:
        "Unequal age bands and walking exposure prevent risk comparisons.",
      context:
        "The same workbook records age and sex together. The two-sided chart displays Male and Female; the table retains every recorded category.",
      refs: DATA_REFS,
      kind: "pyramid",
      rows,
      headers: ["Age group", "Recorded sex", "Hospitalisations"],
      csv: rows.map((r) => [r.label, r.series, r.value]),
      native,
      next: "What was recorded in those collisions?",
    });
    for (const [field, chapter, title, chart, limits, context, refs, next] of [
      [
        "counterparty",
        "What",
        "When walking meets road traffic.",
        "Recorded collision counterparties",
        "The classification does not establish fault or the speed of a vehicle.",
        "The WHO pedestrian safety manual offers guidance on safer street design and speed management. These records do not measure crossing design or intervention effects.",
        [...DATA_REFS, "pedestrian-guidance"],
        "Where do the selected pedestrians live?",
      ],
      [
        "remoteness",
        "Where",
        "An uneven residential burden.",
        "Residential remoteness",
        "Residence is not crash location; counts are not population-adjusted rates.",
        "The ABS residence classification describes where admitted people usually live; missing information remains visible.",
        DATA_REFS,
        "",
      ],
    ]) {
      const r = linkedRows(detail, view, field, year, scope);
      sections.push({
        ...barSection(
          `pedestrian-${field}`,
          title,
          `${chart} · ${year} · ${scopeLabel}`,
          r,
          `${scopeLabel}, ${year}: ${topText(r)}`,
          limits,
          context,
          refs,
          native,
        ),
        chapter,
        guide: `Filtered by the year and age selection above. ${field === "counterparty" ? "Includes the published collision classifications." : "Includes missing residence where recorded."}`,
        next,
      });
    }
  }
  if (!pedestrian) {
    const rows = Object.entries(MOTOR_GROUPS).flatMap(([label, users]) =>
      d.years.map((y) => ({
        label,
        series: String(y),
        value:
          metric === "percent"
            ? d.count(2019, users)
              ? (100 * (d.count(y, users) - d.count(2019, users))) /
                d.count(2019, users)
              : null
            : d.count(y, users),
      })),
    );
    const car = MOTOR_GROUPS["Car occupants"],
      van = MOTOR_GROUPS["Pick-up truck or van occupants"];
    sections.push({
      id: "vehicle-comparison",
      chapter: "Which",
      title: "Not every vehicle followed the same pattern.",
      chart: "Motor-vehicle groups across 2011–2021",
      guide:
        "Select a cell to choose a group and year for the detail charts below.",
      finding: `Between 2019 and 2020, car occupants changed ${change(d.count(2019, car), d.count(2020, car))}, while pick-up/van occupants changed ${change(d.count(2019, van), d.count(2020, van))}. The overall decline hides different trajectories.`,
      limits:
        "Counts and changes do not rank vehicle safety without exposure data.",
      context: trendContext,
      refs: TREND_REFS,
      kind: "heat",
      rows,
      percent: metric === "percent",
      headers: [
        "Vehicle group",
        "Year",
        metric === "percent" ? "Change from 2019 (%)" : "Hospitalisations",
      ],
      csv: rows.map((r) => [
        r.label,
        r.series,
        r.value === null
          ? "Unavailable"
          : metric === "percent"
            ? r.value.toFixed(2)
            : r.value,
      ]),
      controls: `<div class="unit-controls" role="group" aria-label="Heatmap measure"><button data-road-metric="count" aria-pressed="${metric === "count"}">Count</button><button data-road-metric="percent" aria-pressed="${metric === "percent"}">Change from 2019 (%)</button></div>`,
      next: "Who is represented within the selected group?",
    });
    if (valid) {
      const positions = state.vehicleBreakdown === "position";
      const rows = positions
        ? Object.values(MOTOR_GROUPS)
            .flat()
            .filter((u) => group === "All" || MOTOR_GROUPS[group].includes(u))
            .map((label) => ({ label, value: d.count(year, [label]) }))
            .sort((a, b) => b.value - a.value)
        : linkedRows(detail, "vehicle", "age", year, group);
      const ranked = [...rows].sort((a, b) => b.value - a.value);
      sections.push({
        ...barSection(
          "vehicle-breakdown",
          "Who is represented within each group?",
          `${positions ? "Original road-user categories" : "Age groups"} · ${year} · ${scopeLabel}`,
          rows,
          `${scopeLabel}, ${year}: ${topText(ranked)}`,
          positions
            ? "Seating position is only available for the published car and heavy transport subcategories; it does not establish fault."
            : "Age-band widths and travel exposure differ; counts cannot rank individual risk.",
          "The linked selection uses the same national workbook and retains the original road-user categories.",
          DATA_REFS,
          positions ? undefined : native,
        ),
        chapter: "Who",
        guide:
          "Switch between age and original road-user categories. Both use the vehicle group and year selected above.",
        controls: `<div class="unit-controls" role="group" aria-label="Breakdown"><button data-vehicle-breakdown="age" aria-pressed="${!positions}">Age</button><button data-vehicle-breakdown="position" aria-pressed="${positions}">Road-user category</button></div>`,
        next: "What circumstances were recorded for this group?",
      });
      const r = linkedRows(detail, view, "counterparty", year, group);
      sections.push({
        ...barSection(
          "vehicle-counterparty",
          "Different collision circumstances.",
          `Recorded collision counterparties · ${year} · ${scopeLabel}`,
          r,
          `${scopeLabel}, ${year}: ${topText(r)}`,
          "Collision and non-collision classifications do not identify who caused a crash.",
          "Speed-management guidance can help frame local investigation, but these records contain no measured vehicle speed or intervention effect.",
          [...DATA_REFS, "speed-guidance"],
          native,
        ),
        chapter: "What",
        guide:
          "Same year and vehicle group as the previous chapter. Non-collision and unspecified cases remain visible.",
      });
    }
  }
  const detailCount =
    scope === "All"
      ? get(year)
      : pedestrian
        ? valid
          ? total(linkedRows(detail, view, "counterparty", year, scope))
          : null
        : d.count(year, MOTOR_GROUPS[group]);
  const controls = pedestrian
    ? `<label for="ped-age">Age focus <select id="ped-age" data-pedestrian-age>${options(["All", ...AGE_GROUPS], age, "All ages")}</select></label>`
    : `<label for="vehicle-group">Vehicle focus <select id="vehicle-group" data-vehicle-group>${options(["All", ...Object.keys(MOTOR_GROUPS)], group)}</select></label>`;
  host.innerHTML = `${pedestrian ? '<p class="explore-intro">Inspect recorded sex by age, collision classifications and residential remoteness. Counts do not measure individual risk.</p>' : ""}<div class="road-controls">${yearSelect(view, d.years, year)}${controls}<button data-road-reset="${view}">Clear focus</button><span role="status">${escape(scopeLabel)} · ${year} · ${number(detailCount)} admissions in focus</span></div>${!valid ? `<p role="status" class="road-status">${detailError || detail ? "Detailed data could not be validated." : "Loading detailed data…"} Filters and source links remain available.</p>` : ""}${sections.map((s) => (s.kind === "heat" ? `<section class="comparison-overview" id="section-${s.id}"><header><h3>${escape(s.chart)}</h3><p class="chart-guide">${escape(s.guide)}</p>${s.controls}</header><p class="source-note heatmap-scroll-hint">Scroll the chart sideways on a narrow screen. Every cell can be selected with keyboard or touch.</p><div class="chart" id="${s.id}"></div><p class="finding">${escape(s.finding)} ${citationLinks(["BITRE23"])}</p><p class="source-note">${escape(s.limits)} ${escape(note)}</p><div class="chart-actions"><button data-context="${s.id}">Check the evidence</button><button data-table="${s.id}">Read the data</button></div></section>` : `<section class="story-section road-story-section" id="section-${s.id}" tabindex="-1"><div class="story-copy"><h2>${escape(s.title)}</h2><p>${escape(s.finding)} ${citationLinks(["BITRE23"])}</p><p>${escape(s.limits)}</p>${evidence(s)}</div><div class="story-figure"><h3>${escape(s.chart)}</h3><p class="chart-guide">${escape(s.guide || "")}</p>${s.controls || ""}<div class="chart" id="${s.id}"></div><p class="source-note">${escape(note)}${s.native ? " " + escape(detailNote) : ""} ${citationLinks(["BITRE23"])}</p><div class="chart-actions"><button data-context="${s.id}">Check the evidence</button><button data-table="${s.id}">Read the data</button></div></div></section>`)).join("")}<div class="ending-actions"><button data-view="${pedestrian ? "pedestrian" : "story"}">${pedestrian ? "Back to the Pedestrians story" : "Back to the national story"}</button><button data-view="methods" data-method-section="provenance">Sources & methods</button></div>`;
  if (!pedestrian) {
    const comparison = host.querySelector(".comparison-overview");
    comparison.insertAdjacentElement(
      "afterend",
      host.querySelector(".road-controls"),
    );
    comparison.insertAdjacentHTML(
      "afterend",
      '<h2 class="details-heading">Inspect a group and year</h2>',
    );
  }
  const descriptors = {};
  for (const s of sections) {
    const target = host.querySelector("#" + s.id),
      inspectRow = (r) =>
        inspect(s.id, r.label + (r.series ? " | " + r.series : ""));
    if (s.kind === "pyramid")
      pyramid(
        target,
        s.rows,
        s.chart,
        (r) => patch({ pedestrianAge: r.label }),
        age,
      );
    else if (s.kind === "heat")
      heatmap(
        target,
        s.rows,
        s.chart,
        (r) => patch({ vehicleGroup: r.label, vehicleYear: Number(r.series) }),
        s.percent,
        { group, year },
      );
    else bars(target, s.rows, s.chart, inspectRow);
    descriptors[s.id] = descriptor(s);
  }
  return descriptors;
}
export function renderVehicleResidence(host, data, detail, state, inspect) {
  const year = state.vehicleYear,
    group = Object.hasOwn(MOTOR_GROUPS, state.vehicleGroup)
      ? state.vehicleGroup
      : "All";
  const rows = linkedRows(detail, "vehicle", "remoteness", year, group),
    id = "vehicle-residence";
  host.innerHTML = `<p class="explore-intro">Compare residential remoteness within the selected motor-vehicle group. This is usual residence, not crash location.</p><div class="control-row">${yearSelect(
    "vehicle",
    data.series.school.map((r) => r.year),
    year,
    "vehicle-residence-year",
  )}<label>Vehicle group <select data-vehicle-group>${options(["All", ...Object.keys(MOTOR_GROUPS)], group)}</select></label></div><article class="card full"><header><h2>Residential remoteness · ${year} · ${escape(group === "All" ? "All motor-vehicle groups" : group)}</h2><button data-context="${id}">Check the evidence</button><button data-table="${id}">Read the data</button></header><div class="chart" id="${id}"></div><p class="finding">${escape(topText(rows))}</p><p class="source-note">${escape(note)} ${escape(detailNote)} ${citationLinks(DATA_REFS)}</p></article><button data-view="vehicle">Back to group comparisons</button>`;
  const s = barSection(
    id,
    "Residential remoteness",
    "Motor-vehicle admissions by residential remoteness",
    rows,
    topText(rows),
    "Residence is not crash location; no exposure denominator.",
    "Published BITRE residence classification.",
    DATA_REFS,
    "vehicle-story-detail.csv",
  );
  bars(host.querySelector("#" + id), rows, s.chart, (r) =>
    inspect(id, r.label),
  );
  return { [id]: descriptor(s) };
}
