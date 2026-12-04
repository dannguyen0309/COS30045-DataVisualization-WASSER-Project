import { citationLinks } from "./apa-references.js";
// GenAI-assisted. National, State and First Nations renderers; shell owns navigation.
import { NATIONAL_BREAKDOWNS, nationalRows } from "./dashboard-state.js";
import {
  bars,
  lines,
  number,
  escape,
  colors,
  table,
  chartInfo,
} from "./charts.js";
export function renderSchool(host, data, ledger, state, inspect) {
  const $ = (selector) => host.querySelector(selector),
    descriptors = {};
  function card(id, title, note, full = false) {
    return `<article class="card ${full ? "full" : ""}" id="card-${id}"><header><h2>${escape(title)}</h2>${chartInfo(id)}<button data-table="${id}">Read the data</button></header><div class="chart" id="${id}"></div><p class="finding" id="finding-${id}"></p><p class="source-note">${escape(note)} ${citationLinks(["BITRE23"])}</p></article>`;
  }
  function controls(parts) {
    return `<details class="filters" ${matchMedia("(min-width:701px)").matches ? "open" : ""}><summary>Filters · ${state.screen === "national" ? `${state.schoolYear} · ${NATIONAL_BREAKDOWNS[state.breakdown]}` : state.screen === "states" ? `${state.stateYear} · ${escape(state.jurisdiction)}` : `${state.fnYear} · ${NATIONAL_BREAKDOWNS[state.fnBreakdown]}`}</summary><div class="control-row">${parts.join("")}</div></details>`;
  }
  function select(label, key, values, value) {
    return `<label>${escape(label)}<select data-field="${key}">${values.map(([v, l]) => `<option value="${escape(v)}" ${String(v) === String(value) ? "selected" : ""}>${escape(l)}</option>`).join("")}</select></label>`;
  }
  const years = () => data.series.school.map((r) => [r.year, r.year]);
  function describe(id, description) {
    descriptors[id] = description;
    const finding = $(`#finding-${id}`);
    if (finding) finding.textContent = description.finding;
  }
  function renderNational(host) {
    host.innerHTML =
      '<p class="explore-intro">Which groups account for the recorded hospitalisations? Only road user × sex is a supported joint breakdown. Other tables are explored separately.</p>' +
      controls([
        select("Year", "schoolYear", years(), state.schoolYear),
        select(
          "Compare by",
          "breakdown",
          Object.entries(NATIONAL_BREAKDOWNS),
          state.breakdown,
        ),
      ]) +
      `<div class="chart-grid">${card("national-breakdown", `${NATIONAL_BREAKDOWNS[state.breakdown]} · ${state.schoolYear}`, "BITRE September 2023 · Hospitalisations · zero baseline. Unequal age bands and population sizes mean counts cannot rank individual risk.", true)}</div>`;
    const rows = nationalRows(data, state),
      series = [...new Set(rows.map((r) => r.series).filter(Boolean))];
    bars(
      $("#national-breakdown"),
      rows,
      `BITRE ${state.schoolYear} ${state.breakdown}`,
      (r) =>
        inspect(
          "national-breakdown",
          r.label + (r.series ? " | " + r.series : ""),
        ),
    );
    if (series.length)
      $("#national-breakdown").insertAdjacentHTML(
        "beforebegin",
        `<p class="legend">${series.map((s, i) => `<span style="--series:${colors[i]}">${escape(s)}</span>`).join("")}</p>`,
      );
    if (!rows.length) {
      describe("national-breakdown", {
        title: `BITRE ${state.schoolYear}`,
        topic: "annual",
        finding: "No published rows for this selection.",
        headers: ["Group", "Hospitalisations"],
        csv: [],
      });
      return;
    }
    const leader = rows.reduce((a, b) => (a.value > b.value ? a : b)),
      total = data.series.school.find((r) => r.year === state.schoolYear).total;
    describe("national-breakdown", {
      title: `${NATIONAL_BREAKDOWNS[state.breakdown]} · BITRE ${state.schoolYear}`,
      topic:
        state.breakdown === "age"
          ? "age"
          : state.breakdown === "month"
            ? "month"
            : state.breakdown === "remoteness"
              ? "remoteness"
              : "road-user",
      finding: `${leader.label}${leader.series ? " / " + leader.series : ""}: ${number(leader.value)} hospitalisations. Australia total: ${number(total)}.`,
      headers: ["Group", "Sex / series", "Hospitalisations"],
      csv: rows.map((r) => [r.label, r.series, number(r.value)]),
      native: {
        "road-user": "bitre-road-users.csv",
        "road-user-sex": "bitre-road-users.csv",
        month: "national-month.csv",
        age: "national-age.csv",
        sex: "national-sex.csv",
        remoteness: "national-remoteness.csv",
      }[state.breakdown],
    });
  }
  function renderStates(host) {
    const states = [...new Set(data.state.map((r) => r.state))];
    if (!states.includes(state.jurisdiction)) state.jurisdiction = "Vic";
    const methodNote =
      state.jurisdiction === "Vic"
        ? "BITRE · Hospitalisations by residence. Victoria 2012 recording break: admission inclusion changed from July 2012."
        : state.jurisdiction === "NSW"
          ? "BITRE · Hospitalisations by residence. Dashed 2016–2017: NSW admission definition changed in June 2017; contribution not quantified."
          : "BITRE · Hospitalisations by residence · counts, not population risk.";
    host.innerHTML =
      controls([
        select("Year", "stateYear", years(), state.stateYear),
        select(
          "Selected jurisdiction",
          "jurisdiction",
          states.map((s) => [s, s]),
          state.jurisdiction,
        ),
      ]) +
      `<div class="chart-grid">${card("state-trend", `${state.jurisdiction} · 2011–2021`, methodNote, true)}</div><p id="state-residual" class="finding"></p>`;
    const rows = data.state
      .filter((r) => r.year === state.stateYear)
      .map((r) => ({ label: r.state, value: r.total }))
      .sort((a, b) => b.value - a.value);
    host.insertAdjacentHTML(
      "beforeend",
      `<details id="state-counts"><summary>Read all jurisdiction counts for ${state.stateYear}</summary>${table(
        ["Jurisdiction", "Hospitalisations"],
        rows.map((r) => [r.label, number(r.value)]),
        "Counts by residence",
      )}</details>`,
    );
    const sum = rows.reduce((n, r) => n + r.value, 0),
      national = data.series.school.find(
        (r) => r.year === state.stateYear,
      ).total;
    $("#state-residual").textContent =
      `Eight-jurisdiction sum ${number(sum)} − Australia ${number(national)} = ${number(sum - national)}. This observed residual is not allocated or causally explained.`;
    const selected = data.state.filter((r) => r.state === state.jurisdiction);
    lines(
      $("#state-trend"),
      [{ label: state.jurisdiction, rows: selected }],
      "Selected jurisdiction annual hospitalisations",
      {
        breaks:
          state.jurisdiction === "Vic"
            ? [2012]
            : state.jurisdiction === "NSW"
              ? [2017]
              : [],
        select: (r) => {
          state.stateYear = r.year;
          inspect("state-trend", String(r.year));
        },
      },
    );
    const row = selected.find((r) => r.year === state.stateYear);
    describe("state-bars", {
      title: `Jurisdictions · BITRE ${state.stateYear}`,
      topic: "state",
      media:
        state.jurisdiction === "Qld" && state.stateYear >= 2019
          ? ["queensland"]
          : [],
      finding: $("#state-residual").textContent,
      headers: ["Jurisdiction", "Hospitalisations"],
      csv: rows.map((r) => [r.label, r.value]),
      native: "state-overview-annual.csv",
    });
    describe("state-trend", {
      title: `${state.jurisdiction} · BITRE ${state.stateYear}`,
      topic: "state",
      media:
        state.jurisdiction === "Qld" && state.stateYear >= 2019
          ? ["queensland"]
          : [],
      finding: `${state.jurisdiction}: ${number(row.total)} hospitalisations in ${state.stateYear}. Residence, not crash location.`,
      headers: ["Year", "Hospitalisations"],
      csv: selected.map((r) => [r.year, r.total]),
      native: "state-overview-annual.csv",
    });
  }
  function renderFirst(host) {
    host.innerHTML =
      '<p class="explore-intro">Compare the distribution of hospitalisations within each published status group. Shares use each group’s published annual total; the categories are not renormalised to 100%.</p>' +
      controls([
        select("Year", "fnYear", years(), state.fnYear),
        select(
          "Breakdown",
          "fnBreakdown",
          [
            ["remoteness", "Remoteness"],
            ["age", "Age group"],
            ["road-user", "Road user"],
          ],
          state.fnBreakdown,
        ),
      ]) +
      `<div class="chart-grid">${card("first-bars", `${NATIONAL_BREAKDOWNS[state.fnBreakdown]} · ${state.fnYear}`, "BITRE · Suppression is unavailable, never zero. Shares describe recorded admissions, not population risk.", true)}</div><p id="first-coverage" class="finding"></p>`;
    const labels = ["First Nations peoples", "Non-Indigenous Australians"];
    const raw = data.firstNations.breakdowns[state.fnBreakdown].filter(
      (r) => r.year === state.fnYear,
    );
    const rows = raw.map((r) => ({
      label: r.group,
      value: r.total,
      series: r.status === "First Nations people" ? labels[0] : labels[1],
    }));
    const ageOrder = (r) => parseInt(r.label) || 0;
    if (state.fnBreakdown === "age")
      rows.sort((a, b) => ageOrder(a) - ageOrder(b));
    const total = data.firstNations.annual.find((r) => r.year === state.fnYear),
      control = [total.firstNations, total.nonIndigenous];
    const share =
      state.fnBreakdown === "remoteness" && state.fnUnit !== "count";
    host.querySelector(".control-row").insertAdjacentHTML(
      "beforeend",
      select(
        "Remoteness measure",
        "fnUnit",
        [
          ["share", "Share of published status total"],
          ["count", "Hospitalisation count"],
        ],
        state.fnUnit,
      ),
    );
    if (state.fnBreakdown !== "remoteness")
      host.querySelector("[data-field=fnUnit]").disabled = true;
    bars(
      $("#first-bars"),
      rows.map((r) => ({
        ...r,
        value: share
          ? r.value === null
            ? null
            : (r.value / control[r.series === labels[0] ? 0 : 1]) * 100
          : r.value,
      })),
      "Published status breakdown; unavailable cells preserved",
      (r) => inspect("first-bars", r.label + " | " + r.series),
      { percent: share },
    );
    $("#first-bars").insertAdjacentHTML(
      "beforebegin",
      `<p class="legend">${labels.map((s, i) => `<span style="--series:${colors[i]}">${s}</span>`).join("")}</p>`,
    );
    const coverage = labels
      .map((label, i) => {
        const group = rows.filter((r) => r.series === label);
        return group.some((r) => r.value === null)
          ? `${label}: incomplete breakdown (suppression).`
          : `${label}: listed ${number(group.reduce((n, r) => n + r.value, 0))} / status total ${number(control[i])}; gap ${number(control[i] - group.reduce((n, r) => n + r.value, 0))}.`;
      })
      .join(" ");
    $("#first-coverage").textContent =
      `${coverage} Australia: ${number(total.total)}. Outside the two published status totals: ${number(total.total - total.firstNations - total.nonIndigenous)}. Never add these overlapping populations to National.`;
    describe("first-bars", {
      title: `First Nations ${state.fnBreakdown} · ${state.fnYear}`,
      topic:
        state.fnBreakdown === "age"
          ? "age"
          : state.fnBreakdown === "road-user"
            ? "road-user"
            : "remoteness",
      finding: coverage,
      limits:
        "Status coverage and suppressed cells prevent some totals and proportions. Known partial sums are not complete totals.",
      headers: [
        "Group",
        "Published status",
        "Hospitalisations",
        "Suppressed source cells",
        "Share of published status total",
      ],
      csv: raw.map((r) => [
        r.group,
        r.status,
        number(r.total),
        r.suppressed,
        r.total === null
          ? "Unavailable"
          : (
              (r.total / control[r.status === "First Nations people" ? 0 : 1]) *
              100
            ).toFixed(2) + "%",
      ]),
      native: `first-${state.fnBreakdown}-annual.csv`,
    });
    $("#finding-first-bars").textContent = share
      ? "Each percentage uses its published status total. The categories are not rescaled to 100%; coverage is reported below."
      : "Counts show recorded burden. Suppressed cells remain unavailable; coverage is reported below.";
  }
  ({ national: renderNational, states: renderStates, first: renderFirst })[
    state.screen
  ](host);
  return descriptors;
}
