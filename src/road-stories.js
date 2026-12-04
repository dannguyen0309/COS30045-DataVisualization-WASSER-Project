// GenAI-assisted. Four additional road-user stories; story.js retains the original.
import {
  bars,
  lines,
  escape,
  number,
  lineStyleKey,
  actionArrow,
} from "./charts.js";
import {
  stacked,
  dumbbell,
  countDumbbell,
  dots,
  pedestrianHeat,
} from "./road-story-charts.js";
import {
  YEARS,
  AGES,
  GROUPS,
  COUNTERPARTIES,
  count,
  trend,
  share,
  ageProfile,
  motorcycleProfile,
  bedSummary,
  changePercent,
} from "./road-story-data.js";
import { referenceBlock, citationLinks } from "./apa-references.js";
import { roadIcon, storySuggestions } from "./site-navigation.js";

export const STORY_TABS = {
  story: "The story",
  car: "Car occupants",
  cyclist: "Pedal cyclists",
  motorcyclist: "Motorcyclists",
  pedestrian: "Pedestrians",
};
export const ROAD_CONTEXTS = [
  "ru-trend",
  "ru-car-stack",
  "ru-car-age",
  "ru-cycle-index",
  "ru-cycle-change",
  "ru-cycle-younger",
  "ru-cycle-older",
  "ru-cycle-selected",
  "ru-moto-incidents",
  "ru-moto-age",
  "ru-ped-heat",
];
export const ROAD_ACTIONS = {
  car: {
    id: "VICP1",
    title: "The probationary kit",
    type: "Victorian licence rules",
    author: "Transport Victoria",
    url: "https://transport.vic.gov.au/road-and-active-transport/registration-and-licensing/licences/probationary-licence/the-probationary-kit",
    action:
      "Before a trip with a P1 driver, check the current peer-passenger rules. In Victoria, P1 drivers generally cannot carry more than one peer passenger aged 16 to under 22; exceptions apply.",
    limits:
      "Victoria example only. These data do not record licence status, peer relationships or whether a restriction applied. The age profile does not demonstrate the effect of this rule.",
  },
  cyclist: {
    id: "NSWCYCLE",
    title: "Cycleway Design Toolbox",
    type: "Design guidance · page 8",
    author: "Transport for NSW",
    url: "https://www.transport.nsw.gov.au/system/files?file=media%2Fdocuments%2F2022%2FCycleway-Design-Toolbox-Web_0.pdf#page=8",
    action:
      "Councils can assess routes used by children and adults, identify conflicts with motor traffic, and assess dedicated, protected cycling space. The toolbox recommends avoiding encounters with motor traffic through separation in time or space.",
    limits:
      "Choosing a route requires local travel, street and crash information. National age counts do not identify where a protected lane is needed or estimate its effect.",
  },
  motorcyclist: {
    id: "VICMEMS",
    title: "Motorcycle enhanced maintenance scheme route trial",
    type: "Maintenance trial · announced 2023",
    author: "Transport Victoria",
    url: "https://transport.vic.gov.au/news-and-resources/projects/motorcycle-enhanced-maintenance-scheme-route-trial",
    action:
      "Road managers can use local crash records to identify repeated incidents, then assess surface defects, debris and skid resistance. Victoria’s Dargo Road trial is an example of enhanced inspections and maintenance.",
    limits:
      "Non-collision does not identify a road-surface cause. The source describes a trial scheduled to finish in April 2025; it does not establish a verified outcome or a national hospitalisation reduction.",
  },
  pedestrian: {
    id: "WACROSS",
    title:
      "Safer road crossings for pedestrians including older pedestrians and pedestrians with disabilities",
    type: "Research review · recommendations 4 and 6",
    author: "Michelle Fraser and Lynn Meuleners · C-MARC · 2018",
    url: "https://www.wa.gov.au/system/files/2021-08/SaferRoadCrossingsPedestriansOlderPedestriansDisabilities_1.PDF",
    action:
      "Councils and road authorities can assess whether crossing times meet older pedestrians’ needs, then evaluate longer signal phases or pedestrian detection. This Australian review recommends research on signal timing and trials of phase-extension technology.",
    limits:
      "The review recommends evaluation; it does not prove a local benefit. Hospital stay data contain no crossing timings or crossing locations. Longer stays do not by themselves establish injury severity.",
  },
};
const fmtPct = (v) => (v === null ? "No data" : `${v.toFixed(1)}%`);
const unitNote =
  "Hospitalisations are recorded admissions, not unique people or crashes. Counts do not measure individual risk.";
const source =
  "BITRE National workbook · Traffic only · September 2023 publication";
const recording =
  "Recording changes affect comparisons: Victoria from 2012 and NSW from 2017. No adjustment is inferred; see Sources & methods before comparing across these breaks.";
const sourceLink = citationLinks(["BITRE23"]);
const actions = (id) =>
  `<div class="chart-actions"><button data-context="${id}">Check the evidence</button><button data-table="${id}">Read the data</button></div>`;
const selectYear = (key, value) =>
  `<label for="${key}">Year <select id="${key}" data-road-story-field="${key}">${YEARS.map((y) => `<option ${y === value ? "selected" : ""}>${y}</option>`).join("")}</select></label>`;
export function roadActionSources() {
  return `<div class="road-action-sources">${Object.values(ROAD_ACTIONS)
    .map(
      (a) =>
        `<article><h3>${escape(a.title)}</h3><p class="evidence-type">${escape(a.type)}</p><p>${escape(a.action)}</p><p class="source-note">${escape(a.limits)}</p>${referenceBlock([a.id])}</article>`,
    )
    .join("")}</div>`;
}
function actionCard(view, observation) {
  const a = ROAD_ACTIONS[view];
  if (!a)
    return `<section class="evidence-ending" id="what-can-be-done"><div><h2>Follow a road-user story.</h2><p>The national total hides different patterns. Choose a group above to investigate who was hospitalised and what the evidence supports.</p></div><div><button data-view="explore">Explore more comparisons</button><button data-view="methods" data-method-section="research">Read the research</button></div></section>`;
  return `<section class="road-action" id="what-can-be-done" tabindex="-1" aria-labelledby="road-action-title"><p class="road-chapter-label">Evidence for action</p><h2 id="road-action-title">What can be done?</h2><dl><dt>What the data shows</dt><dd>${escape(observation)} ${citationLinks(["BITRE23"])}</dd><dt>Who can act, and how?</dt><dd>${escape(a.action)} ${citationLinks([a.id])}</dd><dt>What supports this?</dt><dd><a href="${escape(a.url)}" target="_blank" rel="noopener noreferrer">${escape(a.title)}</a><p class="source-note">${escape(a.author)} · ${escape(a.type)}</p></dd></dl><section class="action-limits" aria-labelledby="road-action-limits-title"><h3 id="road-action-limits-title">Scope, evidence and limitations</h3><p>${escape(a.limits)}</p>${referenceBlock([a.id])}<p class="source-note">Source checked 2 December 2026. This evidence is separate from the historical hospitalisation counts.</p></section></section>`;
}
export function renderRoadStories(
  host,
  analysis,
  detail,
  status,
  state,
  change,
  inspect,
) {
  const view = state.view,
    label = STORY_TABS[view],
    group = GROUPS[view];
  host.style.setProperty("--road-color", group.color);
  const questions = {
    car: "Does the age profile change between drivers and passengers?",
    cyclist: "Which age groups contributed most to the increase?",
    motorcyclist: "What kinds of incidents led to hospitalisation?",
    pedestrian: "Who is hospitalised most, and who stays longest?",
  };
  const descriptors = {},
    charts = [];
  function section(
    id,
    title,
    guide,
    finding,
    render,
    headers,
    csv,
    controls = "",
    context = "The finding is calculated from the same national Traffic records. It is an observation, not a causal explanation.",
    limits = unitNote,
  ) {
    descriptors[id] = {
      title,
      finding,
      headers,
      csv,
      context,
      limits,
      referenceIds: ["BITRE23", "DICT23"],
      native:
        id === "ru-ped-heat"
          ? "pedestrian-bed-days.csv"
          : "road-user-story-detail.csv",
      topic: "national",
      eventSources: [
        {
          title: "BITRE hospitalised injury",
          url: "https://www.bitre.gov.au/resource/road-safety/hospitalised-injury",
          locator: "National workbook, raw/T1/T2",
          accessedAt: "2026-12-02",
        },
      ],
    };
    charts.push({ id, title, guide, finding, render, controls });
  }
  const inspectRow = (id, r) =>
    inspect(
      id,
      r.age
        ? `${r.age}${r.year ? ` | ${r.year}` : ""}`
        : r.label || String(r.year),
    );
  const annual = group
    ? analysis.nationalBreakdowns["road-user"]
        .filter((r) => group.users.includes(r.group))
        .reduce((a, r) => {
          a.set(r.year, (a.get(r.year) || 0) + r.total);
          return a;
        }, new Map())
    : new Map(analysis.series.school.map((r) => [r.year, r.total]));
  const annualRows = YEARS.map((year) => ({ year, total: annual.get(year) }));
  const milestone = `${number(annual.get(2019))} in 2019; ${number(annual.get(2020))} in 2020; ${number(annual.get(2021))} in 2021.`;
  const annualRender = (id) => (h) =>
    lines(
      h,
      [
        {
          label: group?.label || "All road users",
          rows: annualRows,
          color: group?.color,
        },
      ],
      `${label}: annual hospitalisations, 2011–2021`,
      {
        breaks: true,
        height: 320,
        selectedYear: 2020,
        showFirstPoint: view === "motorcyclist",
        showFirstValue: view !== "motorcyclist",
        select: (r) => inspect(id, String(r.year)),
        valueLabel: (r) => `${r.year}: ${number(r.total)} hospitalisations`,
      },
    );
  if ((view !== "car" && view !== "cyclist") || !detail)
    section(
      "ru-trend",
      view === "story"
        ? "Hospitalisations fell in 2020, then rose in 2021."
        : `${label}: a fall in 2020, followed by an increase.`,
      "Hospitalisations · Australia · 2011–2021",
      milestone,
      annualRender("ru-trend"),
      ["Year", "Hospitalisations"],
      annualRows.map((r) => [r.year, r.total]),
      `${view === "motorcyclist" ? lineStyleKey(group.color) : ""}<p class="source-note">${recording}</p>`,
      recording,
      `${unitNote} ${recording}`,
    );
  let actionObservation = milestone;
  if (detail && view === "car") {
    const year = state.carYear;
    const rows = YEARS.map((year) => ({
      year,
      driver: count(detail, { year, user: "Car driver" }),
      passenger: count(detail, { year, user: "Car passenger" }),
      unknown: count(detail, { year, user: "Car unknown position" }),
    }));
    const d = ageProfile(detail, year, "Car driver"),
      p = ageProfile(detail, year, "Car passenger");
    const topD = [...d].sort((a, b) => b.total - a.total)[0],
      topP = [...p].sort((a, b) => b.total - a.total)[0];
    const selected = rows.find((r) => r.year === year);
    section(
      "ru-car-stack",
      "Who was in the car?",
      "Hospitalisations by seating position · Australia · 2011–2021",
      `${year}: ${number(selected.driver)} drivers, ${number(selected.passenger)} passengers and ${number(selected.unknown)} unknown position. Does age differ between drivers and passengers?`,
      (h) =>
        stacked(
          h,
          rows,
          "Car occupants by seating position, 2011–2021",
          (year) => change({ carYear: year, context: "", item: "" }),
          year,
        ),
      ["Year", "Driver", "Passenger", "Unknown position"],
      rows.map((r) => [r.year, r.driver, r.passenger, r.unknown]),
      `<p class="chart-key"><span>● Driver</span><span>■ Passenger</span><span>Unknown position: grey</span></p><p class="source-note">${recording}</p><p class="chart-scroll-hint">Scroll across to see all ${YEARS.length} years, or select Read the data.</p>`,
      recording,
      `${unitNote} Unknown position stays in the total. ${recording}`,
    );
    actionObservation = `In ${year}, ages ${topD.age} had the largest driver share (${fmtPct(topD.value)}); ages ${topP.age} had the largest passenger share (${fmtPct(topP.value)}).`;
    section(
      "ru-car-age",
      `Different roles, different age profiles in ${year}.`,
      "Share of hospitalisations within each role (%) · Australia",
      actionObservation,
      (h) =>
        dumbbell(h, d, p, `Driver and passenger age shares, ${year}`, (r) =>
          inspect("ru-car-age", `${r.age} | ${r.user}`),
        ),
      [
        "Age group",
        "Role",
        "Hospitalisations",
        "Role denominator",
        "Share (%)",
      ],
      AGES.flatMap((age) =>
        [d, p].map((rs) => {
          const r = rs.find((r) => r.age === age);
          return [
            age,
            r.user,
            r.total,
            r.denominator,
            r.value === null ? "No data" : r.value.toFixed(2),
          ];
        }),
      ),
      `${selectYear("carYear", year)}<p class="chart-key"><span>● Driver: ${number(d[0].denominator)}</span><span>■ Passenger: ${number(p[0].denominator)}</span></p>`,
    );
  }
  if (detail && view === "cyclist") {
    const national = trend(detail),
      cycling = trend(detail, GROUPS.cyclist.users);
    const sets = [
      { label: "Pedal cyclists", rows: cycling, color: GROUPS.cyclist.color },
      { label: "All road users", rows: national, color: "#677183" },
    ].map((s) => ({
      ...s,
      rows: s.rows
        .filter((r) => r.year >= 2019)
        .map((r) => ({
          ...r,
          actual: r.total,
          total: (100 * r.total) / s.rows.find((r) => r.year === 2019).total,
        })),
    }));
    const nChange = changePercent(national[8].total, national[9].total),
      cChange = changePercent(cycling[8].total, cycling[9].total);
    section(
      "ru-cycle-index",
      "Cyclist hospitalisations rose while the national total fell.",
      "Index: 2019 = 100 · Australia · 2019–2021",
      `From 2019 to 2020, all road users changed ${fmtPct(nChange)}; pedal cyclists changed +${fmtPct(cChange)}. Which ages contributed most?`,
      (h) =>
        lines(h, sets, "Cyclists and all road users, index 2019 = 100", {
          domain: [2019, 2021],
          sharedBaseline: true,
          height: 320,
          select: (r, s) => inspect("ru-cycle-index", `${s.label} | ${r.year}`),
          valueLabel: (r, s) =>
            `${s.label}, ${r.year}: index ${r.total.toFixed(1)} (2019=100); ${number(r.actual)} hospitalisations`,
        }),
      ["Series", "Year", "Hospitalisations", "Index (2019=100)"],
      sets.flatMap((s) =>
        s.rows.map((r) => [s.label, r.year, r.actual, r.total.toFixed(2)]),
      ),
      '<p class="chart-key cycle-key"><span>Solid teal: Pedal cyclists</span><span>Dashed grey: All road users</span></p>',
      "Each series is divided by its own 2019 total and multiplied by 100. An index is not the percentage of people injured.",
    );
    const changes = AGES.map((age) => {
      const before = count(detail, { year: 2019, user: "Pedal cyclist", age }),
        after = count(detail, { year: 2020, user: "Pedal cyclist", age });
      return {
        label: age,
        before,
        after,
        difference: after - before,
        percent: changePercent(before, after),
      };
    });
    const combined = changes
        .filter((r) => ["8-16", "40-64"].includes(r.label))
        .reduce((n, r) => n + r.difference, 0),
      net = cycling[9].total - cycling[8].total;
    section(
      "ru-cycle-change",
      "Two age groups accounted for most of the increase.",
      "Cyclist hospitalisations by age · 2019 versus 2020. Each row joins the two counts; labels on the right show the change. Select an age group to follow its trend.",
      `Ages 40–64 and 8–16 contributed ${number(combined)} of the net increase of ${number(net)} hospitalisations (${fmtPct(share(combined, net))}). Did both keep rising?`,
      (h) =>
        countDumbbell(
          h,
          changes,
          "Cyclist hospitalisation changes by age, 2019–2020",
          {
            baseline: 2019,
            comparison: 2020,
            compactLabels: false,
            showChange: true,
            selected: state.cyclistAge,
            select: (r) =>
              change({ cyclistAge: r.label, context: "", item: "" }),
          },
        ),
      ["Age group", "2019", "2020", "Change"],
      changes.map((r) => [r.label, r.before, r.after, r.difference]),
      '<p class="chart-key"><span>○ 2019 (baseline)</span><span>■ 2020 (comparison)</span></p>',
    );
    const max = Math.max(
      ...["8-16", "40-64", state.cyclistAge].flatMap((age) =>
        [2019, 2020, 2021].map((year) =>
          count(detail, { year, user: "Pedal cyclist", age }),
        ),
      ),
    );
    for (const [age, id] of [
      ["8-16", "ru-cycle-younger"],
      ["40-64", "ru-cycle-older"],
      ...(!["8-16", "40-64"].includes(state.cyclistAge)
        ? [[state.cyclistAge, "ru-cycle-selected"]]
        : []),
    ]) {
      const rows = [2019, 2020, 2021].map((year) => ({
        year,
        total: count(detail, { year, user: "Pedal cyclist", age }),
      }));
      const last = rows[2].total - rows[1].total;
      section(
        id,
        `Ages ${age}: ${last >= 0 ? "continued rising" : "fell back"} in 2021.`,
        "Cyclist hospitalisations · Australia · 2019–2021 · Shared count scale",
        `${rows.map((r) => `${r.year}: ${number(r.total)}`).join("; ")}.`,
        (h) =>
          lines(
            h,
            [{ label: `Ages ${age}`, rows, color: GROUPS.cyclist.color }],
            `Cyclist hospitalisations, ages ${age}, 2019–2021`,
            {
              max,
              domain: [2019, 2021],
              height: 260,
              select: (r) => inspect(id, String(r.year)),
            },
          ),
        ["Year", "Age group", "Hospitalisations"],
        rows.map((r) => [r.year, age, r.total]),
      );
    }
    actionObservation = `Ages 40–64 and 8–16 contributed ${fmtPct(share(combined, net))} of the 2019–2020 net increase. The younger group fell back in 2021 while ages 40–64 continued rising.`;
  }
  if (detail && view === "motorcyclist") {
    const year = state.motorcycleYear,
      selected = state.motorcycleCounterparty;
    const denominator = count(detail, { year, user: "Motorcyclist" });
    const rows = COUNTERPARTIES.map((label) => ({
      label,
      value: count(detail, { year, user: "Motorcyclist", counterparty: label }),
    })).sort((a, b) => b.value - a.value);
    const allShare = share(
        rows.find((r) => r.label === selected).value,
        denominator,
      ),
      profile = motorcycleProfile(detail, year, selected);
    actionObservation = `In ${year}, ${rows[0].label.toLowerCase()} accounted for ${number(rows[0].value)} of ${number(denominator)} motorcycle hospitalisations (${fmtPct(share(rows[0].value, denominator))}).`;
    section(
      "ru-moto-incidents",
      `Non-collision and collisions are distinct categories.`,
      `Motorcycle hospitalisations by recorded counterparty · Australia · ${year}`,
      `${actionObservation} Select an incident type to compare its share across ages.`,
      (h) =>
        bars(
          h,
          rows,
          `Motorcycle incident categories, ${year}`,
          (r) =>
            change({ motorcycleCounterparty: r.label, context: "", item: "" }),
          {
            color: GROUPS.motorcyclist.color,
            actionLabel:
              "Activate to compare this incident type across age groups.",
          },
        ),
      [
        "Counterparty",
        "Hospitalisations",
        "All motorcycle hospitalisations",
        "Share (%)",
      ],
      rows.map((r) => [
        r.label,
        r.value,
        denominator,
        fmtPct(share(r.value, denominator)),
      ]),
      `${selectYear("motorcycleYear", year)}<label for="motorcycleCounterparty">Incident type <select id="motorcycleCounterparty" data-road-story-field="motorcycleCounterparty">${COUNTERPARTIES.map((c) => `<option ${c === selected ? "selected" : ""}>${escape(c)}</option>`).join("")}</select></label><details><summary>What do these incident labels mean?</summary><p>Non-collision transport accident records an incident without a collision. It does not specify a surface defect, loss of control, speed or fault. Counterparty identifies a recorded collision counterpart; other and unspecified cases remain included.</p></details>`,
    );
    section(
      "ru-moto-age",
      `Does the share differ across ages?`,
      `${selected} · ${year} · Share of motorcycle hospitalisations within each age group (%)`,
      `Dashed reference: ${fmtPct(allShare)} across all ages in ${year}. Each dot uses its own age-group denominator.`,
      (h) =>
        dots(h, profile, allShare, `Age shares for ${selected}, ${year}`, (r) =>
          inspectRow("ru-moto-age", r),
        ),
      [
        "Age group",
        "Selected incident hospitalisations",
        "All motorcycle hospitalisations in age group",
        "Share (%)",
      ],
      profile.map((r) => [r.age, r.total, r.denominator, fmtPct(r.value)]),
      "",
      "Within-age shares use selected-incident hospitalisations divided by all motorcycle hospitalisations in that age group. The reference uses all ages in the same year.",
    );
  }
  if (detail && view === "pedestrian") {
    const metric = state.pedestrianMetric;
    const rows = detail.beds.map((r) => {
      const b = bedSummary([r]);
      return {
        ...r,
        numerator: b.numerator,
        value: metric === "days" ? b.value : r.total,
      };
    });
    const summary = AGES.map((age) => {
      const b = bedSummary(detail.beds.filter((r) => r.age === age));
      return {
        age,
        year: null,
        ...b,
        value: metric === "days" ? b.value : b.total,
      };
    });
    const top = [...summary].sort(
      (a, b) => (b.value ?? -1) - (a.value ?? -1),
    )[0];
    const older = bedSummary(detail.beds.filter((r) => r.age === "75+")),
      middle = bedSummary(detail.beds.filter((r) => r.age === "40-64"));
    actionObservation = `Across 2011–2021, ages 40–64 had ${number(middle.total)} hospitalisations and ${middle.value.toFixed(1)} average bed days per case. Ages 75+ had ${number(older.total)} and ${older.value.toFixed(1)} days per case.`;
    section(
      "ru-ped-heat",
      metric === "days"
        ? "The oldest group stayed longer on average."
        : "The largest count is not the longest stay.",
      `${metric === "days" ? "Average bed days per case" : "Hospitalisations"} · Pedestrians · Australia · 2011–2021`,
      `Across the full period, ages ${top.age} rank highest on this measure. ${actionObservation} Change the measure to see how the conclusion changes.`,
      (h) =>
        pedestrianHeat(
          h,
          rows,
          summary,
          metric,
          "Pedestrian age by year and whole-period summary",
          (r) => inspect("ru-ped-heat", `${r.age} | ${r.year || "2011–2021"}`),
        ),
      [
        "Age group",
        "Year",
        "Hospitalisations",
        "Bed days excluding deaths in care",
        "Average bed days per case",
      ],
      [...rows, ...summary].map((r) => [
        r.age,
        r.year || "2011–2021",
        r.total,
        r.numerator,
        r.total > 0 ? (r.numerator / r.total).toFixed(2) : "No data",
      ]),
      `<div class="unit-controls" role="group" aria-label="Pedestrian heatmap measure"><button data-pedestrian-metric="count" aria-pressed="${metric === "count"}">Hospitalisations</button><button data-pedestrian-metric="days" aria-pressed="${metric === "days"}">Average bed days per case</button></div><p class="source-note">Arrow keys move between heatmap cells. On narrow screens, scroll the chart or use Read the data.</p>`,
      "Average bed days per case = (SUM(Bed days) − SUM(Died_bed_days)) / SUM(Hospitalisations). The whole-period summary recomputes this from additive sums, never an average of yearly means.",
      `${unitNote} Hospital stay length does not establish injury severity or identify a crossing-design cause.`,
    );
  }
  const chapterNames = {
    "ru-trend": "The national trend",
    "ru-car-stack": "Seating position",
    "ru-car-age": "The age profile",
    "ru-cycle-index": "A different direction",
    "ru-cycle-change": "Inside the increase",
    "ru-cycle-younger": "Two age groups",
    "ru-cycle-selected": "Your selected age",
    "ru-moto-incidents": "The incident types",
    "ru-moto-age": "Differences by age",
    "ru-ped-heat": "Counts or hospital stays?",
  };
  const plotTitles = {
    "ru-trend": `${label} · 2011–2021`,
    "ru-car-stack": "Hospitalisations by seating position",
    "ru-car-age": `Age distribution by role · ${state.carYear}`,
    "ru-cycle-index": "Cyclists and all road users",
    "ru-cycle-change": "Hospitalisations by age · 2019 versus 2020",
    "ru-cycle-younger": "Ages 8–16",
    "ru-cycle-older": "Ages 40–64",
    "ru-moto-incidents": "Hospitalisations by recorded incident",
    "ru-moto-age": "Share of the selected incident by age",
    "ru-ped-heat":
      state.pedestrianMetric === "days"
        ? "Average bed days per case"
        : "Hospitalisations by age and year",
  };
  const descriptions = {
    car: "Compare who was driving and who was travelling as a passenger.",
    cyclist:
      "Look past the national fall to see which ages moved in a different direction.",
    motorcyclist:
      "Separate collision and non-collision incidents, then compare ages.",
    pedestrian:
      "See how the answer changes when you measure hospital stays instead of counts.",
  };
  const chapters = charts.filter((c) => c.id !== "ru-cycle-older");
  const plot = (c, compact = false) =>
    `<${compact ? "h4" : "h3"}>${escape(plotTitles[c.id] || c.title)}</${compact ? "h4" : "h3"}><p class="chart-guide">${escape(c.guide)}</p><div class="road-local-controls">${c.controls}</div><div class="chart road-story-chart" id="${c.id}-chart"></div><p class="source-note">${source} · ${sourceLink}</p>${actions(c.id)}`;
  host.innerHTML =
    `<div class="reading-header road-story-intro"><div class="intro-copy"><p class="road-chapter-label">${roadIcon(view)} ${escape(label)} · A road-user story</p><h1>${questions[view]}</h1><p class="intro-deck">${descriptions[view]}</p><p class="intro-scope">Australia · 2011–2021 · Hospitalisations, not individual risk.</p></div></div><div class="road-reading"><nav class="chapter-nav story-chapter-nav road-chapter-nav" aria-label="${escape(label)} chapters"><p class="chapter-rail-title">In this story</p>${chapters.map((c, i) => `<a href="#${c.id}" data-road-section="${c.id}"><span class="chapter-index" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span><span>${chapterNames[c.id] || "Your selected age"}</span></a>`).join("")}${detail || view === "story" ? `<a href="#what-can-be-done" data-road-section="what-can-be-done"><span class="chapter-index" aria-hidden="true">${String(chapters.length + 1).padStart(2, "0")}</span><span>What can be done?</span></a>` : ""}</nav><div class="road-chapter-content">` +
    (!detail && view !== "story"
      ? `<p class="road-data-status" role="${status === "error" ? "alert" : "status"}">${status === "error" ? "Detailed data could not be validated. Available annual counts remain visible; no detailed findings are shown. Reload to retry." : "Loading verified detailed data…"}</p>`
      : "") +
    chapters
      .map((c, i) => {
        const paired =
          c.id === "ru-cycle-younger" &&
          charts.find((c) => c.id === "ru-cycle-older");
        const title = paired ? "Did both age groups keep rising?" : c.title;
        const cycleCount = (year, age) =>
          number(count(detail, { year, user: "Pedal cyclist", age }));
        const finding = paired
          ? `Ages 8–16 fell from ${cycleCount(2020, "8-16")} to ${cycleCount(2021, "8-16")} in 2021. Ages 40–64 rose from ${cycleCount(2020, "40-64")} to ${cycleCount(2021, "40-64")}.`
          : c.finding;
        const next = chapters[i + 1];
        return `<section class="story-section road-story-section" id="${c.id}" tabindex="-1"><div class="story-copy"><p class="road-chapter-label">${String(i + 1).padStart(2, "0")} · ${chapterNames[c.id] || label}</p><h2>${escape(title)}</h2><p>${escape(finding)} ${citationLinks(["BITRE23"])}</p>${next ? `<a class="next-section" href="#${next.id}" data-road-section="${next.id}">Next: ${chapterNames[next.id] || "Your selected age"} ${actionArrow}</a>` : `<a class="next-section" href="#what-can-be-done" data-road-section="what-can-be-done">What can be done? ${actionArrow}</a>`}</div><div class="story-figure">${paired ? `<div class="cycle-pair"><article>${plot(c, true)}</article><article id="ru-cycle-older" tabindex="-1">${plot(paired, true)}</article></div>` : plot(c)}</div></section>`;
      })
      .join("") +
    (detail || view === "story" ? actionCard(view, actionObservation) : "") +
    "</div></div>" +
    (view === "pedestrian"
      ? '<section class="extra-exploration"><h2>Explore more pedestrian detail.</h2><p>Inspect recorded sex by age, collision classifications and residential remoteness.</p><button data-screen="pedestrian-detail">Open extra detail</button></section>'
      : "") +
    storySuggestions(view) +
    `<div class="road-story-ending"><p>${escape(unitNote)}</p><a href="#view=explore" data-view="explore">Explore data</a> · <a href="#view=methods" data-view="methods">Sources & methods</a></div>`;
  for (const c of charts) c.render(host.querySelector(`#${c.id}-chart`));
  return descriptors;
}
