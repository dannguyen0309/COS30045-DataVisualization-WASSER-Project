// GenAI-assisted. Shared deterministic calculations keep charts and AI facts consistent.
export const MODES = {
  government: {
    label: "Government & Councils",
    short: "Government",
    title: "Where should road safety focus next?",
    intro:
      "Understand the national picture. Investigate Victoria. Build an evidence-led brief.",
    action: "Create policy brief",
    brief: "Policy options for investigation",
  },
  analysts: {
    label: "Analysts & Researchers",
    short: "Research",
    title: "Follow the evidence. Question the pattern.",
    intro:
      "Compare recorded outcomes, inspect the denominators, and test what the data can support.",
    action: "Create analytical brief",
    brief: "Interpretation & next analyses",
  },
  community: {
    label: "Community",
    short: "Community",
    title: "Understand the roads around you.",
    intro:
      "Explore the national picture and recorded injuries in your part of Victoria.",
    action: "Explain these findings",
    brief: "Your community summary",
  },
};
MODES.government.description =
  "Investigate recorded injury patterns and consider local audits or pilots.";
MODES.analysts.description =
  "Compare groups and trends. Inspect sources, definitions and denominators.";
MODES.community.description =
  "Understand recorded injuries in your area, with plain-language explanations.";
export const DEFAULT_FILTERS = {
  year: "2025",
  lga: "All",
  roadUser: "All",
  severity: "nonfatal",
  lighting: "All",
};
export const LIGHTING = {
  1: "Daylight",
  2: "Dusk / dawn",
  3: "Darkness",
  4: "Darkness",
  5: "Darkness",
  6: "Darkness",
  9: "Unknown",
};
export const format = (n) => new Intl.NumberFormat("en-AU").format(n);

// GenAI-assisted: keep source-series URL state and completeness checks testable without DOM.
export function analysisSelection(data, hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  const version =
    params.get("analysisSeries") === "updated" ? "updated" : "school";
  const years = data.series[version].map((r) => r.year),
    wanted = Number(params.get("analysisYear"));
  return {
    version,
    year: years.includes(wanted)
      ? wanted
      : version === "school"
        ? 2020
        : years.at(-1),
  };
}

export function validateAnalysis(data) {
  for (const [version, start, end] of [
    ["school", 2011, 2021],
    ["updated", 2017, 2023],
  ]) {
    const rows = data?.series?.[version];
    if (
      !Array.isArray(rows) ||
      rows.length !== end - start + 1 ||
      rows.some(
        (r, i) =>
          r.year !== start + i || !Number.isInteger(r.total) || r.total < 0,
      )
    )
      throw new Error("Invalid national series.");
  }
  if (
    !data.version ||
    !Array.isArray(data.state) ||
    data.state.length !== 88 ||
    new Set(data.state.map((r) => `${r.year}:${r.state}`)).size !== 88 ||
    data.state.some(
      (r) =>
        !Number.isInteger(r.total) ||
        r.total < 0 ||
        r.year < 2011 ||
        r.year > 2021,
    ) ||
    data.firstNations?.annual?.length !== 11
  )
    throw new Error("Invalid school scope.");
  for (const [i, row] of data.firstNations.annual.entries()) {
    if (
      row.year !== 2011 + i ||
      ["total", "firstNations", "nonIndigenous"].some(
        (k) => !Number.isInteger(row[k]) || row[k] < 0,
      ) ||
      row.total !== data.series.school[i].total ||
      row.firstNations + row.nonIndigenous > row.total
    )
      throw new Error("Invalid status control.");
  }
  for (const name of ["remoteness", "age", "road-user"]) {
    const rows = data.firstNations.breakdowns?.[name];
    if (!Array.isArray(rows) || !rows.length)
      throw new Error("Missing school breakdown.");
    for (const row of rows)
      if (
        !Number.isInteger(row.suppressed) ||
        row.suppressed < 0 ||
        row.suppressed > 0 !== (row.total === null) ||
        (row.total !== null && (!Number.isInteger(row.total) || row.total < 0))
      )
        throw new Error("Suppression was lost.");
  }
  return data;
}

export function filterRecords(records, filters) {
  return records.filter(
    (r) =>
      (filters.year === "All" || r.year === Number(filters.year)) &&
      (filters.lga === "All" || r.lga === filters.lga) &&
      (filters.roadUser === "All" || r.roadUser === filters.roadUser) &&
      (filters.severity === "all" ||
        (filters.severity === "serious"
          ? r.injury === 2
          : [2, 3].includes(r.injury))) &&
      (filters.lighting === "All" || r.lighting === filters.lighting),
  );
}

export function groupCounts(rows, key) {
  const groups = new Map();
  for (const row of rows) groups.set(row[key], (groups.get(row[key]) || 0) + 1);
  return [...groups]
    .map(([label, value]) => ({ label, value }))
    .sort(
      (a, b) =>
        b.value - a.value || String(a.label).localeCompare(String(b.label)),
    );
}

export function summarize(rows) {
  // One pass shares the same selected population across the linked views.
  const crashes = new Map(),
    groups = {
      roadUser: new Map(),
      lga: new Map(),
      lighting: new Map(),
      year: new Map(),
    };
  let serious = 0;
  const fields = Object.keys(groups);
  for (const row of rows) {
    if (!crashes.has(row.crash)) crashes.set(row.crash, row);
    if (row.injury === 2) serious++;
    for (const key of fields)
      groups[key].set(row[key], (groups[key].get(row[key]) || 0) + 1);
  }
  const counts = (key) =>
    [...groups[key]]
      .map(([label, value]) => ({ label, value }))
      .sort(
        (a, b) =>
          b.value - a.value || String(a.label).localeCompare(String(b.label)),
      );
  const locations = [...crashes.values()];
  return {
    persons: rows.length,
    crashes: crashes.size,
    serious,
    notMapped: locations.filter((r) => r.lat === null || r.lng === null).length,
    roadUsers: counts("roadUser"),
    areas: counts("lga"),
    lighting: counts("lighting"),
    years: counts("year").sort((a, b) => a.label - b.label),
    locations,
  };
}

export function geographicCounts(locations) {
  const groups = new Map();
  for (const row of locations) {
    const label = row.lga || "Unknown LGA";
    const group = groups.get(label) || {
      label,
      crashes: 0,
      mapped: 0,
      unmapped: 0,
    };
    group.crashes++;
    group[row.lat === null || row.lng === null ? "unmapped" : "mapped"]++;
    groups.set(label, group);
  }
  return [...groups.values()].sort(
    (a, b) => b.crashes - a.crashes || a.label.localeCompare(b.label),
  );
}

export function makeFacts(rows, filters) {
  const result = summarize(rows);
  return [
    {
      id: "F1",
      label: "Recorded injured persons matching selection",
      value: result.persons,
      sourceId: "VIC",
    },
    {
      id: "F2",
      label: "Distinct crashes involving those injured persons",
      value: result.crashes,
      sourceId: "VIC",
    },
    {
      id: "F3",
      label: "Persons classified as seriously injured within selection",
      value: result.serious,
      sourceId: "VIC",
    },
    {
      id: "F4",
      label:
        "Selected crashes not mapped because location is unavailable or ambiguous",
      value: result.notMapped,
      sourceId: "VIC",
    },
    ...result.roadUsers.slice(0, 4).map((g, i) => ({
      id: `R${i + 1}`,
      label: `${g.label}: recorded injured persons`,
      value: g.value,
      sourceId: "VIC",
    })),
  ];
}

export function validateFilters(input, records) {
  if (!input || typeof input !== "object" || Array.isArray(input))
    throw new Error("Filters must be an object.");
  const filters = { ...DEFAULT_FILTERS, ...input };
  const allowed = {
    year: ["All", ...new Set(records.map((r) => String(r.year)))],
    lga: ["All", ...new Set(records.map((r) => r.lga))],
    roadUser: ["All", ...new Set(records.map((r) => r.roadUser))],
    severity: ["nonfatal", "serious", "all"],
    lighting: ["All", "Daylight", "Darkness", "Dusk / dawn", "Unknown"],
  };
  for (const key of Object.keys(filters))
    if (!allowed[key]?.includes(filters[key]))
      throw new Error(`Invalid ${key} filter.`);
  return filters;
}

export function encodeState(mode, filters) {
  return `#${new URLSearchParams({ mode, ...filters })}`;
}

export function decodeState(hash) {
  const values = Object.fromEntries(
    new URLSearchParams(hash.replace(/^#/, "")),
  );
  const mode = Object.hasOwn(MODES, values.mode) ? values.mode : "government";
  delete values.mode;
  const filters = { ...DEFAULT_FILTERS };
  for (const key of Object.keys(filters))
    if (Object.hasOwn(values, key)) filters[key] = values[key];
  return { mode, filters };
}
