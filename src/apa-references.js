import { escape } from "./charts.js";
// Bibliographic metadata follows the exact source used in the evidence ledger.
const bitre =
  "https://www.bitre.gov.au/resource/road-safety/hospitalised-injury";
const dict =
  "https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf";
const abs =
  "https://www.abs.gov.au/articles/sub-annual-motor-vehicle-use-estimates-july-2019-june-2020";
const R = {
  VICP1: [
    "Transport Victoria. (n.d.).",
    "The probationary kit",
    ".",
    "https://transport.vic.gov.au/road-and-active-transport/registration-and-licensing/licences/probationary-licence/the-probationary-kit",
  ],
  NSWCYCLE: [
    "Transport for NSW. (2020, December).",
    "Cycleway design toolbox: Designing for cycling and micromobility",
    ".",
    "https://www.transport.nsw.gov.au/system/files?file=media%2Fdocuments%2F2022%2FCycleway-Design-Toolbox-Web_0.pdf",
  ],
  VICMEMS: [
    "Transport Victoria. (2023, November).",
    "Motorcycle enhanced maintenance scheme route trial",
    ".",
    "https://transport.vic.gov.au/news-and-resources/projects/motorcycle-enhanced-maintenance-scheme-route-trial",
  ],
  WACROSS: [
    "Fraser, M., & Meuleners, L. (2018, December).",
    "Safer road crossings for pedestrians including older pedestrians and pedestrians with disabilities",
    "(Report No. RR18-07). Curtin–Monash Accident Research Centre.",
    "https://www.wa.gov.au/system/files/2021-08/SaferRoadCrossingsPedestriansOlderPedestriansDisabilities_1.PDF",
  ],
  BITRE23: [
    "Bureau of Infrastructure and Transport Research Economics. (2023b, September 22).",
    "Hospitalised injury",
    "[Data set].",
    bitre,
  ],
  DICT23: [
    "Bureau of Infrastructure and Transport Research Economics. (2023a, September).",
    "Hospitalised injury data dictionary",
    ".",
    dict,
  ],
  ABS20: [
    "Australian Bureau of Statistics. (2020, December 21).",
    "Sub-annual motor vehicle use estimates, July 2019 to June 2020",
    ".",
    abs,
  ],
  AIHW26: [
    "Australian Institute of Health and Welfare. (2026b, November 27).",
    "Transport accidents",
    ".",
    "https://www.aihw.gov.au/reports/injury/transport-accidents",
  ],
  LIM24: [
    "Lim, A. (2024). Post-lockdown burden of road injury involving hospitalisation in Victoria, Australia: A statewide, population-based time series analysis.",
    "Emergency Medicine Australasia, 36",
    "(5), 716–725.",
    "https://doi.org/10.1111/1742-6723.14422",
  ],
  MUARC366: [
    "D’Elia, A., Newstead, S., & Petering, S. (2022).",
    "Measuring the impact of the COVID-19 pandemic on road safety outcomes in Victoria, Australia",
    "(Report No. 366). Monash University.",
    "https://doi.org/10.26180/23552010.v1",
  ],
  JTI23: [
    "Jamieson Trauma Institute. (2023, July).",
    "Road trauma-related hospitalisations in Queensland public acute hospitals: 01 Jan 2019 to 31 Dec 2022",
    ".",
    "https://metronorth.health.qld.gov.au/jamieson-trauma-institute/qti/qti-0624",
  ],
  NRSS: [
    "Commonwealth of Australia. (2021).",
    "National Road Safety Strategy 2021–30",
    ".",
    "https://www.roadsafety.gov.au/nrss",
  ],
  ACTION: [
    "Australian Government. (2023).",
    "National Road Safety Action Plan 2023–25",
    ".",
    "https://www.roadsafety.gov.au/action-plan/national-road-safety-action-plan-2023-25",
  ],
  AIHWCONTEXT: [
    "Australian Institute of Health and Welfare. (2026a, November 27).",
    "Injury in Australia: Injury trends",
    ".",
    "https://www.aihw.gov.au/reports/injury/injury-in-australia/contents/injury-trends",
  ],
  DATAHUB: [
    "National Road Safety Data Hub. (n.d.).",
    "Hospitalised injuries from road crashes",
    "[Data set]. Retrieved November 21, 2026, from",
    "https://datahub.roadsafety.gov.au/reporting/hospitalised-injuries-road-crashes",
  ],
  "speed-guidance": [
    "Global Road Safety Partnership, & International Federation of Red Cross and Red Crescent Societies. (2023).",
    "Speed management: A road safety manual for decision-makers and practitioners",
    "(2nd ed.).",
    "https://www.who.int/publications/m/item/speed-management--a-road-safety-manual-for-decision-makers-and-practitioners.-2nd-edition/",
  ],
  "speed-camera-review": [
    "Wilson, C., Willis, C., Hendrikz, J. K., Le Brocque, R., & Bellamy, N. (2010). Speed cameras for the prevention of road traffic injuries and deaths.",
    "Cochrane Database of Systematic Reviews",
    "(11), Article CD004607.",
    "https://doi.org/10.1002/14651858.CD004607.pub3",
  ],
  "pedestrian-guidance": [
    "World Health Organization. (2023, May 2).",
    "Pedestrian safety: A road safety manual for decision-makers and practitioners",
    "(2nd ed.).",
    "https://www.who.int/publications/i/item/9789240072497/",
  ],
  "motorcycle-guidance": [
    "World Health Organization. (2022, October 9).",
    "Powered two- and three-wheeler safety: A road safety manual for decision-makers and practitioners",
    "(2nd ed.).",
    "https://www.who.int/publications/i/item/9789240060562",
  ],
  "road-priority": [
    "Australian Government. (n.d.-a).",
    "Fact sheet: Evidence supporting the priority focus areas",
    ".",
    "https://www.roadsafety.gov.au/nrss/fact-sheets/priority-focus-areas",
  ],
  "vehicle-safety": [
    "Australian Government. (n.d.-b).",
    "Fact sheet: Vehicle safety",
    ".",
    "https://www.roadsafety.gov.au/nrss/fact-sheets/vehicle-safety",
  ],
  VIC: [
    "Department of Transport and Planning. (n.d.).",
    "Crash stats data extract",
    "[Data set].",
    "https://discover.data.vic.gov.au/dataset/crash-stats-data-extract",
  ],
};
R.DICT = R.DICT23;
R.ABS2020 = R.ABS20;
function referenceOrder(a, b) {
  const parts = (id) => {
    const text = R[id]?.[0] || id;
    const match = text.match(/^(.*?) \(([^)]+)\)/);
    return match
      ? [match[1], match[2].startsWith("n.d.") ? "" : match[2]]
      : [text, ""];
  };
  const x = parts(a),
    y = parts(b);
  return (
    x[0].localeCompare(y[0]) ||
    x[1].localeCompare(y[1]) ||
    (R[a]?.[1] || a).localeCompare(R[b]?.[1] || b)
  );
}
export const evidenceType = (id) =>
  ({
    BITRE23: "Official dataset",
    DICT23: "Data dictionary",
    DICT: "Data dictionary",
    ABS20: "Government statistics",
    ABS2020: "Government statistics",
    AIHW26: "Government statistics",
    AIHWCONTEXT: "Government statistics",
    LIM24: "Peer-reviewed study",
    MUARC366: "Research report",
    JTI23: "Government hospital report",
    NRSS: "Policy strategy",
    ACTION: "Policy plan",
    DATAHUB: "Official dataset",
    VIC: "Police-recorded dataset",
    "speed-guidance": "Practice guidance",
    "speed-camera-review": "Systematic review",
    "pedestrian-guidance": "Practice guidance",
    "motorcycle-guidance": "Practice guidance",
    "road-priority": "Policy evidence summary",
    "vehicle-safety": "Policy evidence summary",
  })[id] || "Source document";
export function referenceBlock(items) {
  const ids = [
    ...new Set(
      items
        .map((x) => (typeof x === "string" ? x : x.id))
        .map((id) => ({ DICT: "DICT23", ABS2020: "ABS20" })[id] || id),
    ),
  ].sort(referenceOrder);
  return `<div class="apa-references"><strong>${ids.length === 1 ? "Reference (APA 7)" : "References (APA 7)"}</strong>${ids
    .map((id) => {
      const r = R[id];
      if (!r) {
        const s = items.find((x) => x?.id === id);
        return `<p class="source-note">${escape(s?.title || id)}. Bibliographic metadata requires verification. ${s?.url ? `<a href="${escape(s.url)}">Original source</a>` : ""}</p>`;
      }
      return `<p>${escape(r[0])} <cite>${escape(r[1])}</cite>${r[2] === "." ? "." : " " + escape(r[2])} <a href="${escape(r[3])}" target="_blank" rel="noopener noreferrer">${escape(r[3])}</a></p>`;
    })
    .join("")}</div>`;
}

const C = {
  VICP1: "Transport Victoria, n.d.",
  NSWCYCLE: "Transport for NSW, 2020",
  VICMEMS: "Transport Victoria, 2023",
  WACROSS: "Fraser & Meuleners, 2018",
  BITRE23: "Bureau of Infrastructure and Transport Research Economics, 2023b",
  DICT23: "Bureau of Infrastructure and Transport Research Economics, 2023a",
  ABS20: "Australian Bureau of Statistics, 2020",
  AIHW26: "Australian Institute of Health and Welfare, 2026b",
  LIM24: "Lim, 2024",
  MUARC366: "D’Elia et al., 2022",
  JTI23: "Jamieson Trauma Institute, 2023",
  NRSS: "Commonwealth of Australia, 2021",
  ACTION: "Australian Government, 2023",
  AIHWCONTEXT: "Australian Institute of Health and Welfare, 2026a",
  DATAHUB: "National Road Safety Data Hub, n.d.",
  "speed-guidance":
    "Global Road Safety Partnership & International Federation of Red Cross and Red Crescent Societies, 2023",
  "speed-camera-review": "Wilson et al., 2010",
  "pedestrian-guidance": "World Health Organization, 2023",
  "motorcycle-guidance": "World Health Organization, 2022",
  "road-priority": "Australian Government, n.d.-a",
  "vehicle-safety": "Australian Government, n.d.-b",
  VIC: "Department of Transport and Planning, n.d.",
};
C.DICT = C.DICT23;
C.ABS2020 = C.ABS20;
export function citationText(ids) {
  return (
    "(" +
    [...new Set(ids.map((id) => C[id]).filter(Boolean))].sort().join("; ") +
    ")"
  );
}
// Link author–date citations to the same source used by the full reference list.
export function citationLinks(ids) {
  const canonical = [
    ...new Set(
      ids.map((id) => ({ DICT: "DICT23", ABS2020: "ABS20" })[id] || id),
    ),
  ]
    .filter((id) => C[id] && R[id])
    .sort(referenceOrder);
  if (!canonical.length) return "";
  return `<span class="inline-citation">(${canonical.map((id) => `<a href="${escape(R[id][3])}" target="_blank" rel="noopener noreferrer" title="${escape(R[id][1])}">${escape(C[id])}</a>`).join("; ")})</span>`;
}
export function allReferences() {
  return referenceBlock(Object.keys(R));
}
