// GenAI-assisted. URL validation keeps each source and screen's filters independent.
import { DEFAULT_FILTERS, MODES } from "./data.js";
import { MONTHS } from "./story-data.js";
import { COUNTERPARTIES } from "./road-story-data.js";
export const SCREENS = {
  national: "National",
  states: "States & Territories",
  first: "First Nations",
  victoria: "Victoria",
  "vehicle-residence": "Vehicle residence",
  "vehicle-groups": "Compare motor-vehicle groups",
  "pedestrian-detail": "Pedestrian detail",
};
export const NATIONAL_BREAKDOWNS = {
  "road-user": "Road user",
  "road-user-sex": "Road user × sex",
  month: "Month",
  age: "Age group",
  remoteness: "Remoteness",
  sex: "Sex",
};
export function decodeDashboard(hash = "") {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const old = {
    explore: "victoria",
    "brief-section": "victoria",
    analysis: "national",
    "national-breakdown": "national",
  };
  const legacy = p.get("section") || hash.replace(/^#/, "");
  const year = (key, fallback, start = 2011, end = 2021) => {
    const n = Number(p.get(key));
    return Number.isInteger(n) && n >= start && n <= end ? n : fallback;
  };
  const filters = Object.fromEntries(
    Object.keys(DEFAULT_FILTERS).map((k) => [
      k,
      p.get(k) || DEFAULT_FILTERS[k],
    ]),
  );
  if (!["nonfatal", "serious", "all"].includes(filters.severity))
    filters.severity = "nonfatal";
  if (
    !["All", "Daylight", "Darkness", "Dusk / dawn", "Unknown"].includes(
      filters.lighting,
    )
  )
    filters.lighting = "All";
  return {
    view:
      p.get("view") === "vehicle"
        ? "explore"
        : [
              "story",
              "car",
              "cyclist",
              "motorcyclist",
              "explore",
              "pedestrian",
              "methods",
            ].includes(p.get("view"))
          ? p.get("view")
          : p.has("screen") || old[legacy]
            ? "explore"
            : "story",
    chapter: [
      "trend",
      "months",
      "states",
      "road-comparison",
      "evidence",
    ].includes(p.get("chapter"))
      ? p.get("chapter")
      : "",
    methodSection: [
      "measure",
      "provenance",
      "calculations",
      "versions",
      "research",
      "exports",
      "events",
      "references",
    ].includes(p.get("methodSection"))
      ? p.get("methodSection")
      : "",
    roadComparisonUnit:
      p.get("roadComparisonUnit") === "count" ? "count" : "index",
    vehicleMetric: p.get("vehicleMetric") === "percent" ? "percent" : "count",
    vehicleGroup: [
      "All",
      "Car occupants",
      "Motorcyclists",
      "Heavy transport occupants",
      "Bus occupants",
      "Pick-up truck or van occupants",
    ].includes(p.get("vehicleGroup"))
      ? p.get("vehicleGroup")
      : "All",
    pedestrianAge: [
      "All",
      "0-7",
      "8-16",
      "17-25",
      "26-39",
      "40-64",
      "65-74",
      "75+",
      "Missing",
    ].includes(p.get("pedestrianAge"))
      ? p.get("pedestrianAge")
      : "All",
    vehicleBreakdown:
      p.get("vehicleBreakdown") === "position" ? "position" : "age",
    pedestrianYear: year("pedestrianYear", 2021),
    vehicleYear: year("vehicleYear", 2021),
    carYear: year("carYear", 2021),
    motorcycleYear: year("motorcycleYear", 2021),
    motorcycleCounterparty: COUNTERPARTIES.includes(
      p.get("motorcycleCounterparty"),
    )
      ? p.get("motorcycleCounterparty")
      : "Non-collision transport accident",
    cyclistAge: [
      "0-7",
      "8-16",
      "17-25",
      "26-39",
      "40-64",
      "65-74",
      "75+",
    ].includes(p.get("cyclistAge"))
      ? p.get("cyclistAge")
      : "8-16",
    pedestrianMetric: p.get("pedestrianMetric") === "days" ? "days" : "count",
    storyYear: year("storyYear", 2020),
    baseline: year("baseline", 2019),
    comparison: year("comparison", 2020),
    storyMonth: MONTHS.includes(p.get("storyMonth"))
      ? p.get("storyMonth")
      : "April",
    changeUnit: p.get("changeUnit") === "percent" ? "percent" : "count",
    showVersions: p.get("showVersions") === "true",
    screen:
      p.get("view") === "vehicle"
        ? "vehicle-groups"
        : Object.hasOwn(SCREENS, p.get("screen"))
          ? p.get("screen")
          : old[legacy] || "national",
    mode: Object.hasOwn(MODES, p.get("mode")) ? p.get("mode") : "government",
    schoolYear: year("schoolYear", 2021),
    stateYear: year("stateYear", 2021),
    fnYear: year("fnYear", 2021),
    annualSchoolYear: year(
      "annualSchoolYear",
      p.get("analysisSeries") === "school" ? year("analysisYear", 2021) : 2021,
    ),
    annualUpdatedYear: year(
      "annualUpdatedYear",
      p.get("analysisSeries") === "updated"
        ? year("analysisYear", 2023, 2017, 2023)
        : 2023,
      2017,
      2023,
    ),
    breakdown: Object.hasOwn(NATIONAL_BREAKDOWNS, p.get("breakdown"))
      ? p.get("breakdown")
      : "road-user",
    fnBreakdown: ["remoteness", "age", "road-user"].includes(
      p.get("fnBreakdown"),
    )
      ? p.get("fnBreakdown")
      : "remoteness",
    fnUnit: p.get("fnUnit") === "count" ? "count" : "share",
    jurisdiction: p.get("jurisdiction") || "Vic",
    context: p.get("context") || "",
    item: p.get("item") || "",
    vicBreakdown:
      p.get("vicBreakdown") === "lighting" ? "lighting" : "road-user",
    filters,
  };
}
export function encodeDashboard(s) {
  const { filters, ...rest } = s;
  return "#" + new URLSearchParams({ ...rest, ...filters });
}
export function nationalRows(data, s) {
  const rows = data.nationalBreakdowns[s.breakdown].filter(
    (r) => r.year === s.schoolYear,
  );
  const order =
    s.breakdown === "month"
      ? [
          "January",
          "February",
          "March",
          "April",
          "May",
          "June",
          "July",
          "August",
          "September",
          "October",
          "November",
          "December",
        ]
      : null;
  return rows
    .map((r) => ({ label: r.group, value: r.total, series: r.sex || "" }))
    .sort((a, b) =>
      order
        ? order.indexOf(a.label) - order.indexOf(b.label)
        : s.breakdown === "age"
          ? parseInt(a.label) - parseInt(b.label)
          : b.value - a.value,
    );
}
