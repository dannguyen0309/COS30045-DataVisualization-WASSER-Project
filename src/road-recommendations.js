// GenAI-assisted: separate descriptive BITRE findings from externally sourced action options.
import { escape, number } from "./charts.js";
import {
  citationText,
  referenceBlock,
  evidenceType,
} from "./apa-references.js";
const DATA = ["BITRE23", "DICT23"];
const sum = (rows) => rows.reduce((n, r) => n + r.value, 0);
const top = (rows) =>
  [...rows].sort(
    (a, b) => b.value - a.value || a.label.localeCompare(b.label),
  )[0];
const share = (n, d) =>
  d > 0 ? `${((100 * n) / d).toFixed(1)}%` : "not available";
const get = (rows, label) => rows.find((r) => r.label === label)?.value ?? 0;
const cite = (ids) => escape(citationText(ids));
const sourced = (text, ids) => `${escape(text)} ${cite(ids)}`;
const ref = (ids) => referenceBlock(ids);
// Guidance is not inferred from counts. All evaluation measures are proposed, not observed outcomes.
export const ROAD_ACTIONS = {
  crossing: {
    title: "Assess pedestrian crossings and separation",
    pillar: "Safe roads",
    refs: ["pedestrian-guidance", "NRSS"],
    basis:
      "The WHO pedestrian manual offers guidance on infrastructure and preventing pedestrian injuries; Australia’s strategy places road design within the Safe System approach.",
    action:
      "Road authorities could audit crossing visibility, crossing demand, refuge islands and opportunities to separate walking from motor traffic. Select sites only after reviewing local crash and walking-exposure data.",
    evaluation:
      "Compare injury outcomes per walking exposure at treated and comparable untreated sites, alongside crossing accessibility and yielding observations.",
  },
  speed: {
    title: "Assess operating speeds and traffic calming",
    pillar: "Safe speeds",
    refs: ["speed-guidance", "NRSS"],
    basis:
      "Published speed-management guidance discusses speed limits, enforcement, road modifications and monitoring. Speed management is part of Australia’s Safe System approach.",
    action:
      "Measure operating speeds and road function before considering context-appropriate limits or traffic calming where pedestrians and vehicles interact.",
    evaluation:
      "Record baseline and follow-up speed distributions, pedestrian exposure and injury outcomes at comparable sites.",
  },
  access: {
    title: "Design for people of different ages and abilities",
    pillar: "Safe roads · Safe road use",
    refs: ["pedestrian-guidance", "NRSS"],
    basis:
      "Pedestrian safety guidance supports safer walking environments; the Australian strategy includes vulnerable road users within its shared safety approach.",
    action:
      "Assess accessibility with pedestrians of different ages and mobility needs, considering crossing time, continuous footpaths and refuge access. Consult residents and accessibility specialists before choosing treatments.",
    evaluation:
      "Measure crossing usability and access for the intended population and compare age-specific injury rates using appropriate exposure denominators.",
  },
  occupants: {
    title: "Review occupant protection and crash avoidance",
    pillar: "Safe vehicles",
    refs: ["vehicle-safety", "NRSS"],
    basis:
      "Australia’s vehicle-safety fact sheet discusses occupant protection and crash-avoidance technology, including restraints, stability control and braking assistance.",
    action:
      "For relevant light or heavy vehicle fleets, assess the availability and use of suitable protection and crash-avoidance features; match the options to the vehicle category and operating conditions.",
    evaluation:
      "Track safety-feature uptake and serious-injury outcomes per vehicle-distance or trip exposure; account for fleet age and changes in use.",
  },
  motorcycles: {
    title: "Assess motorcycle-specific safety measures",
    pillar: "Safe vehicles · Safe road use",
    refs: ["motorcycle-guidance", "NRSS"],
    basis:
      "The WHO powered two- and three-wheeler manual discusses vehicle standards, safer road environments and road-user protection.",
    action:
      "Review motorcycle braking technology, protective equipment and road features relevant to riders. Consult riders and road authorities to identify feasible measures.",
    evaluation:
      "Track rider exposure, safety-feature and protective-equipment use, and injury rates in a defined rider population.",
  },
  roads: {
    title: "Investigate road and roadside hazards",
    pillar: "Safe roads · Safe speeds",
    refs: ["road-priority", "speed-guidance", "NRSS"],
    basis:
      "Australian priority-area guidance describes road treatments for lane-departure crashes; the speed manual explains assessment of speed and road design.",
    action:
      "Use crash-level investigation to assess whether surface condition, roadside hazards, separation or operating speed warrant attention. Do not infer lane departure from a non-collision or fixed-object code alone.",
    evaluation:
      "Track relevant crash types, exposure, operating speed and injury outcomes before and after any selected treatment, using comparable sites.",
  },
  group: {
    title: "Investigate the selected vehicle group",
    pillar: "Safe vehicles · Safe road use",
    refs: ["NRSS", "vehicle-safety"],
    basis:
      "The national strategy treats vehicles, roads and road use as interacting elements, and vehicle-safety guidance distinguishes technologies appropriate to different vehicle classes.",
    action:
      "Obtain fleet composition, use, operating conditions and crash-level data for the selected group; consult operators before assessing relevant vehicle safety and road-use measures.",
    evaluation:
      "Compare group-specific injury outcomes per travel exposure and measure adoption of the chosen safety measures.",
  },
  monitor: {
    title: "Monitor and evaluate with exposure data",
    pillar: "Safe System · Evaluation",
    refs: ["NRSS", "speed-guidance"],
    basis:
      "The strategy establishes a national safety framework and published speed-management guidance includes monitoring of actions.",
    action:
      "Combine current injury surveillance with population or travel exposure and consistent crash-location records; establish a baseline before selecting an intervention.",
    evaluation:
      "Predefine an outcome, denominator, comparison group and follow-up period; report uncertainty and changes in exposure or recording practice.",
  },
};
function option(id, link, observation) {
  return { ...ROAD_ACTIONS[id], id, link, observation };
}
export function makeRoadConclusion({
  view,
  year,
  scope,
  scopeLabel,
  annual,
  detailValid,
  counterparty = [],
  ages = [],
  residence = [],
  types = [],
  selectedCount = null,
  breakdown = "age",
  breakdownRows = [],
}) {
  const ped = view === "pedestrian";
  const at = (y) => annual.find((r) => r.year === y)?.total;
  const baseline = at(2019),
    pandemic = at(2020),
    rebound = at(2021);
  const pct = (a, b) =>
    a > 0 ? `${(((b - a) / a) * 100).toFixed(1)}%` : "not available";
  const temporal = `Across all included ${ped ? "pedestrians" : "motor-vehicle road users"}, admissions changed from ${number(baseline)} in 2019 to ${number(pandemic)} in 2020 (${pct(baseline, pandemic)}), then ${number(rebound)} in 2021. The later increase merits monitoring; it does not establish a continuing trend after 2021.`;
  const n = detailValid ? sum(counterparty) : null;
  const focused = `${year} · ${scopeLabel}`;
  const findings = [{ chapter: "When", id: `${view}-trend`, text: temporal }];
  const actions = [];
  const haveDetail = detailValid && n > 0;
  if (ped) {
    const known = top(ages.filter((r) => r.label !== "Missing"));
    if (detailValid && known)
      findings.push({
        chapter: "Who",
        id: "pedestrian-age-sex",
        text: `Across all pedestrian ages in ${year}, the largest known age-band count was ${known.label} (${number(known.value)} admissions). Unequal band widths and exposure mean this is not a ranking of vulnerability.`,
      });
    if (haveDetail) {
      const cars = get(counterparty, "Car, pick-up truck or van");
      const motor =
        cars +
        get(counterparty, "Heavy transport vehicle or bus") +
        get(counterparty, "2- or 3- wheeled motor vehicle");
      findings.push({
        chapter: "What",
        id: "pedestrian-counterparty",
        text: `In the selected focus, ${number(cars)} of ${number(n)} admissions (${share(cars, n)}) recorded a car, pick-up truck or van as the counterparty; ${number(motor)} (${share(motor, n)}) recorded one of the three named motor-vehicle counterparty categories. This identifies an interaction to investigate, not fault or cause.`,
      });
      const res = top(residence.filter((r) => r.label !== "Missing"));
      if (res)
        findings.push({
          chapter: "Where",
          id: "pedestrian-remoteness",
          text: `${res.label} had the largest known residential count in the selected focus (${number(res.value)} of ${number(n)} admissions). Residence cannot locate the crash or identify an intervention site.`,
        });
      if (motor > 0) {
        actions.push(
          option(
            "crossing",
            "pedestrian-counterparty",
            `${number(motor)} admissions in ${focused} recorded a named motor-vehicle counterparty. Crossing design is not recorded.`,
          ),
        );
        actions.push(
          option(
            "speed",
            "pedestrian-counterparty",
            `The same pedestrian–vehicle interaction motivates speed assessment, not a conclusion that speeding occurred.`,
          ),
        );
      }
      if (known && scope !== "Missing")
        actions.push(
          option(
            "access",
            "pedestrian-age-sex",
            scope === "All"
              ? `The largest known age band was ${known.label}; the age × sex chart describes composition, not risk.`
              : `The age focus is ${scope} in ${year}; its recorded count is ${number(n)}. This is not evidence that this age group is more vulnerable.`,
          ),
        );
    }
  } else {
    const car = get(types, "Car occupants"),
      moto = get(types, "Motorcyclists"),
      all = sum(types);
    if (all > 0)
      findings.push({
        chapter: "Which",
        id: "vehicle-comparison",
        text: `Across all included vehicle groups in ${year}, car occupants (${number(car)}) and motorcyclists (${number(moto)}) together account for ${share(car + moto, all)} of ${number(all)} admissions. Different groups can move in different directions over time; counts do not rank vehicle safety.`,
      });
    if (haveDetail) {
      const peak = top(
        breakdown === "position"
          ? breakdownRows
          : ages.filter((r) => r.label !== "Missing"),
      );
      if (peak)
        findings.push({
          chapter: "Who",
          id: "vehicle-breakdown",
          text:
            breakdown === "position"
              ? `Within ${focused}, the largest original road-user category was ${peak.label} (${number(peak.value)} admissions). The categories describe recorded road users, not fault or individual risk.`
              : `Within ${focused}, the largest known age-band count was ${peak.label} (${number(peak.value)} admissions). Age-band widths and travel exposure differ.`,
        });
      const non = get(counterparty, "Non-collision transport accident"),
        fixed = get(counterparty, "Fixed or stationary object"),
        largest = top(counterparty);
      findings.push({
        chapter: "What",
        id: "vehicle-counterparty",
        text: `${largest.label} was the largest recorded category (${number(largest.value)} of ${number(n)}; ${share(largest.value, n)}). Non-collision and fixed/stationary-object categories together account for ${number(non + fixed)} admissions (${share(non + fixed, n)}). These codes do not establish the underlying crash mechanism.`,
      });
      if (scope === "All" || scope === "Car occupants")
        actions.push(
          option(
            "occupants",
            "vehicle-comparison",
            scope === "All"
              ? `${number(car)} car occupant admissions in ${year} motivate investigating occupant safety; there is no vehicle-equipment information.`
              : `${number(n)} admissions in ${focused} motivate investigating group-appropriate occupant protection, not a finding of equipment failure.`,
          ),
        );
      if (
        [
          "Heavy transport occupants",
          "Bus occupants",
          "Pick-up truck or van occupants",
        ].includes(scope)
      )
        actions.push(
          option(
            "group",
            "vehicle-comparison",
            `${number(n)} admissions in ${focused} motivate a group-specific assessment. The dataset does not identify equipment or operating conditions.`,
          ),
        );
      if (scope === "All" || scope === "Motorcyclists")
        actions.push(
          option(
            "motorcycles",
            "vehicle-comparison",
            `${number(scope === "All" ? moto : n)} motorcyclist admissions in ${year} motivate a separate assessment of rider safety.`,
          ),
        );
      if (non + fixed > 0)
        actions.push(
          option(
            "roads",
            "vehicle-counterparty",
            `${number(non + fixed)} admissions in ${focused} are recorded in non-collision or fixed-object categories. Road design and speed are not measured.`,
          ),
        );
    }
  }
  if (!actions.length)
    actions.push(
      option(
        "monitor",
        `${view}-trend`,
        haveDetail
          ? "The selected composition does not identify a specific intervention."
          : `Detailed evidence for ${focused} is ${detailValid ? "empty" : "unavailable"}; no subgroup-specific intervention is inferred.`,
      ),
    );
  return {
    focused,
    n,
    findings,
    actions,
    haveDetail,
    detailValid,
    scope,
    year,
    selectedCount,
  };
}
export function renderRoadConclusion(model, view) {
  const ped = view === "pedestrian";
  return `<section class="road-conclusion" id="section-${view}-conclusion" tabindex="-1" aria-labelledby="${view}-conclusion-title"><div class="road-conclusion-intro"><p class="road-chapter-label">05 · Implications</p><h2 id="${view}-conclusion-title">${ped ? "Towards safer streets for pedestrians." : "Different vehicles require different approaches."}</h2><p>What the charts identify, what remains uncertain, and which published options merit investigation. These findings describe the historical 2011–2021 dataset, not current road conditions.</p><p class="source-note road-focus-note"><strong>Current detail focus:</strong> ${escape(model.focused)}${model.n !== null ? ` · ${number(model.n)} admission episodes` : ""}. Annual context and all-group comparisons remain explicitly national.</p></div><div class="road-conclusion-content"><h3>Key findings &amp; problem identification</h3>${model.findings.map((f) => `<div class="road-finding"><p class="road-chapter-label">${escape(f.chapter)}</p><p>${sourced(f.text, DATA)}</p><a class="road-backlink" href="#section-${f.id}" data-road-section="section-${f.id}">Revisit the chart <span aria-hidden="true">↑</span></a></div>`).join("")}<details class="road-reference-disclosure" id="${view}-finding-refs"><summary>Data references (APA 7)</summary>${ref(DATA)}</details><h3 class="road-recommendation-heading">Evidence-based recommendations</h3><p>Options for assessment under Australia’s Safe System approach, not interventions demonstrated by this dataset. The approach shares responsibility across roads, speeds, vehicles and road use. ${cite(["NRSS"])}</p>${!model.haveDetail ? '<p class="source-note">Detailed data are unavailable or empty for this focus. Only general monitoring guidance is shown.</p>' : ""}${model.actions.map((a, i) => `<article class="road-recommendation"><p class="road-chapter-label">${String(i + 1).padStart(2, "0")} · ${escape(a.pillar)}</p><h3>${escape(a.title)}</h3><dl><div><dt>Why this matters</dt><dd>${sourced(a.observation, DATA)} <a href="#section-${a.link}" data-road-section="section-${a.link}">View linked chart</a>.</dd></div><div><dt>Supporting evidence</dt><dd>${sourced(a.basis, a.refs)}</dd></div><div><dt>Proposed action</dt><dd>${escape(a.action)}</dd></div><div><dt>How to evaluate</dt><dd>${escape(a.evaluation)}</dd></div></dl><details class="road-reference-disclosure" id="${view}-action-${a.id}-refs"><summary>References (APA 7)</summary>${ref([...DATA, ...a.refs])}</details></article>`).join("")}<aside class="road-evaluation"><h3>Limitations &amp; evaluation</h3><p>Hospitalisations count episodes of admitted care, not unique people, crashes or risk per journey. No vehicle speed, road condition, crash location, intervention uptake or travel exposure is measured here. Do not treat any proposed action as a proven cause, guaranteed benefit or current local priority.</p><p>Before implementation, collect current local data, establish comparable baseline and follow-up measures, and check changes in exposure and recording practice. Evaluate outcomes with uncertainty rather than promising a numerical reduction.</p><button data-view="methods" data-method-section="research">Review the research and methods</button></aside></div></section>`;
}
export function roadActionMethods() {
  const ids = [
    "crossing",
    "speed",
    "access",
    "occupants",
    "motorcycles",
    "roads",
    "group",
    "monitor",
  ];
  return `<div class="action-evidence"><h3>From road-user patterns to action</h3><p>The road-user conclusions use the selected year and subgroup for detailed counts, while historical trend and all-group comparisons retain their stated national scope. Published guidance is independent of BITRE observations. It helps frame options to assess rather than proving their effects.</p><p>Australia’s National Road Safety Strategy provides the common Safe System framework. ${cite(["NRSS"])}</p>${ref(["NRSS"])}${ids
    .map((id) => {
      const a = ROAD_ACTIONS[id];
      return `<details class="action-option" id="road-method-${id}"><summary>${escape(a.title)}</summary><p class="source-note">${escape(a.pillar)} · ${escape([...new Set(a.refs.map(evidenceType))].join(" / "))}</p><p>${sourced(a.basis, a.refs)}</p><p><strong>Application:</strong> ${escape(a.action)}</p><p><strong>Evaluation:</strong> ${escape(a.evaluation)}</p><p class="source-note">No local intervention effect is estimated by the WASSER dataset.</p>${ref(a.refs)}</details>`;
    })
    .join(
      "",
    )}<div class="ending-actions"><button data-view="pedestrian">Pedestrian story</button><button data-view="vehicle">Vehicle story</button></div></div>`;
}
