// GenAI-assisted. Prompt summary: replace dashboard-first arrival with Story/Explore/
// Methods; preserve source isolation, URL state, native exports and accessible dialogs.
import "./dashboard.css";
import "./motion.css";
import "./editorial.css";
import "./explore.css";
import "./story-reading.css";
import {
  siteHeader,
  exploreNavigation,
  vehicleExploreNavigation,
  closeSiteNavigation,
  initSiteNavigation,
  refreshChapterNavigation,
} from "./site-navigation.js";
import { initMotion, refreshMotion, playPanel } from "./motion.js";
import { evidenceMedia, topicImages } from "./evidence-media.js";
import { initChartTooltip } from "./tooltip.js";
import { renderSchool } from "./school.js";
import { renderStory } from "./story.js";
import {
  renderRoadStories,
  STORY_TABS,
  ROAD_CONTEXTS,
} from "./road-stories.js";
import { validateStoryData } from "./road-story-data.js";
import { renderMethods } from "./methods.js";
import {
  renderRoadStory,
  STORY_IDS,
  validateRoadDetail,
  renderVehicleResidence,
  reconcileLinked,
} from "./road-user-stories.js";
import {
  AUDIENCES,
  audiencePreference,
  audienceRoute,
  audienceGuide,
} from "./audience.js";
import { validateAnalysis } from "./data.js";
import {
  decodeDashboard,
  encodeDashboard,
  SCREENS,
} from "./dashboard-state.js";
import { escape, table } from "./charts.js";
import { referenceBlock, citationLinks } from "./apa-references.js";
import { validateLedger, validateResearch } from "./context.js";

const $ = (s) => document.querySelector(s);
const closeIcon =
  '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
let state = decodeDashboard(location.hash),
  data,
  research,
  roadDetail,
  storyDetail,
  storyDetailInput,
  storyDetailStatus = "loading",
  roadDetailError = false,
  ledger,
  victoria,
  loadingVictoria,
  descriptors = {},
  returnFocus,
  returnSelector,
  currentTable;
let savedAudience = null;
try {
  savedAudience = audiencePreference(localStorage);
} catch {
  /* Storage is optional. */
}
if (!new URLSearchParams(location.hash.slice(1)).has("mode"))
  state.mode =
    savedAudience && savedAudience !== "skip" ? savedAudience : "community";
let showReadingPath =
  Boolean(savedAudience && savedAudience !== "skip") ||
  new URLSearchParams(location.hash.slice(1)).has("mode");
$("#app").innerHTML = `${siteHeader()}
<main id="main" tabindex="-1"><section id="story-screen" aria-label="The data story"><p role="status" class="loading-message">Loading verified hospitalisation data…</p></section>
<section id="explore-view" hidden><div class="explore-heading"><h1>Explore data</h1><p id="explore-scope">BITRE hospitalisations</p></div><div class="explore-layout">${exploreNavigation()}<div class="explore-content"><div class="page-title"><h2 id="screen-title" tabindex="-1"></h2><button id="reset-screen">Reset this view</button></div><div id="workspace"><section id="school-screen" aria-label="BITRE hospitalisations"><p role="status">Loading native KNIME aggregates…</p></section><section id="victoria-screen" hidden aria-label="Victoria police injury case study"></section></div><p class="page-note">Primary dataset: BITRE · 2011–2021 · September 2023 publication. Version comparison is in Sources & methods. Victoria uses a separate police injury measure.</p></div></div></section>
<section id="road-story-screen" hidden aria-label="Road-user data story"><p role="status">Loading verified hospitalisation data…</p></section><section id="methods-screen" hidden aria-label="Sources and methods"></section><p id="research-status" role="status" hidden></p></main>
<footer class="site-footer"><a class="brand" href="#view=story" data-view="story">WASSER</a><p>Making recorded road injury easier to understand.<br>COS30045 · Team WASSER · Historical data, 2011–2021<br>Uicons by <a href="https://www.flaticon.com/uicons" target="_blank" rel="noopener noreferrer">Flaticon</a></p><button data-view="methods">Sources, methods & attribution</button></footer>
<dialog id="inspector" aria-labelledby="context-title"><div class="inspector-heading"><button id="close-context" class="dialog-close" aria-label="Close evidence">${closeIcon}</button><h2 id="context-title" tabindex="-1" aria-live="polite"></h2></div><div id="context-content"></div></dialog>
<dialog id="audience-dialog" aria-labelledby="audience-title"><button class="dialog-close" data-close="audience-dialog" aria-label="Close reading guide">${closeIcon}</button><h2 id="audience-title">Where shall we start?</h2><p>Explore Australian road injury hospitalisations. Choose a starting point; all data stays available.</p><button type="button" id="skip-audience" class="text-button">Skip and read the story</button><form id="audience-form"><fieldset><legend>Your purpose</legend>${Object.entries(
  AUDIENCES,
)
  .map(
    ([key, m]) =>
      `<label class="audience-option"><input type="radio" name="audience" value="${key}" required><span><strong>${escape(m.goal)}</strong><span>${escape(m.label)} &middot; ${escape(m.preview)}</span></span></label>`,
  )
  .join(
    "",
  )}</fieldset><button type="submit" class="primary">Start with this perspective</button></form></dialog>
<dialog id="data-dialog" aria-labelledby="data-title"><button class="dialog-close" data-close="data-dialog" aria-label="Close data table">${closeIcon}</button><h2 id="data-title"></h2><div id="data-content"></div><button id="download-data">Download table CSV</button></dialog>`;
const hideChartTooltip = initChartTooltip();
initMotion();
initSiteNavigation();
function updateHeaderOffset() {
  const height = Math.ceil($(".site-header").getBoundingClientRect().height);
  const tabsHeight = $(".road-story-tabs").hidden
    ? 0
    : $(".road-story-tabs").getBoundingClientRect().height;
  document.documentElement.style.setProperty(
    "--masthead-height",
    `${height}px`,
  );
  document.documentElement.style.setProperty(
    "--header-offset",
    `${height + tabsHeight + 20}px`,
  );
}
new ResizeObserver(updateHeaderOffset).observe($(".site-header"));

let panelEpoch = 0;
async function json(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Unavailable: ${url}`);
  return r.json();
}
function change(patch, save = true) {
  if (patch.view === "vehicle")
    patch = { ...patch, view: "explore", screen: "vehicle-groups" };
  if (patch.view || patch.screen) closeSiteNavigation();
  const viewChanged = patch.view && patch.view !== state.view;
  if (viewChanged || patch.context === "") panelEpoch++;
  state = { ...state, ...patch };
  if (save) history.pushState(null, "", encodeDashboard(state));
  render();
  if (viewChanged) {
    scrollTo(0, 0);
    $("#main").focus({ preventScroll: true });
  }
}
function inspect(key, item = "") {
  panelEpoch++;
  returnFocus = document.activeElement;
  const chartId = returnFocus?.closest(".chart")?.id || key;
  returnSelector = returnFocus?.dataset?.year
    ? `#${CSS.escape(chartId)} [data-year="${CSS.escape(returnFocus.dataset.year)}"][data-series="${CSS.escape(returnFocus.dataset.series)}"]`
    : returnFocus?.dataset?.item
      ? `#${CSS.escape(chartId)} [data-item="${CSS.escape(returnFocus.dataset.item)}"]`
      : null;
  // Existing Explore renderers update their selected year before inspection.
  state = { ...state, context: key, item };
  history.pushState(null, "", encodeDashboard(state));
  render();
  refreshContext();
  if (matchMedia("(min-width:701px)").matches) {
    const anchor =
      (returnSelector && document.querySelector(returnSelector)) ||
      document.getElementById(key);
    anchor?.scrollIntoView({ block: "center", inline: "nearest" });
  }
}
function descriptor(key) {
  return key.startsWith("vic-") ? victoria?.descriptor(key) : descriptors[key];
}
function refreshContext() {
  const d = descriptor(state.context),
    dialog = $("#inspector");
  if (!d) {
    if (dialog.open) dialog.close();
    return;
  }
  const topic = research?.topics[d.topic];
  const sources = [
    ...new Map(
      [
        ...(topic
          ? research.sources.filter((s) => topic.sourceIds.includes(s.id))
          : []),
        ...(d.eventSources || []),
        ...(research?.sources || []).filter((s) =>
          d.referenceIds?.includes(s.id),
        ),
      ].map((s) => [s.url, s]),
    ).values(),
  ];
  const chosen =
    state.item &&
    d.csv?.find(
      (r) =>
        String(r[0]) === state.item.split(" | ")[0] &&
        (!state.item.includes(" | ") ||
          String(r[1]) === state.item.split(" | ")[1]),
    );
  $("#context-title").textContent = d.title;
  const illustrations = d.media?.length
    ? d.media
    : [
        d.topic === "road-user" &&
        chosen &&
        !/^(Pedal cyclist|Bicyclist)/i.test(String(chosen[0]))
          ? "measure"
          : topicImages[d.topic],
      ];
  $("#context-content").innerHTML =
    `<h3>${chosen ? "Your selection" : "What the data shows"}</h3>${chosen ? `<dl class="selection-details">${chosen.map((v, i) => `<div><dt>${escape(d.headers[i] || "Value")}</dt><dd>${escape(v)}</dd></div>`).join("")}</dl>` : `<p class="inspector-finding">${escape(d.finding)}</p>`}<h3>Evidence and interpretation</h3><p>${escape(d.context || topic?.context || "Research context is unavailable. Chart values remain traceable to the native export.")}${d.referenceIds ? " " + citationLinks(d.referenceIds) : ""}</p><h3>How far this applies</h3><p>${escape(d.limits || topic?.limits || "Counts are descriptive; they do not establish individual risk or an intervention effect.")}</p><h3>Original sources</h3>${sources.map((s) => `<div class="panel-source"><a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)}</a><p class="source-note">${escape(s.locator)} · accessed ${escape(s.accessedAt)}${s.period ? `<br>${escape(s.geography)} · ${escape(s.period)} · ${escape(s.populationMeasure)}` : ""}</p></div>`).join("")}${d.referenceIds ? referenceBlock(d.referenceIds) : ""}<details class="related-illustration"><summary>View related illustration and credits</summary>${evidenceMedia(illustrations)}</details>`;
  const presentation = matchMedia("(min-width:701px)").matches
    ? "sidebar"
    : "sheet";
  if (dialog.open && dialog.dataset.presentation !== presentation)
    dialog.close();
  dialog.dataset.presentation = presentation;
  dialog.setAttribute("aria-modal", String(presentation === "sheet"));
  if (!dialog.open) {
    if (presentation === "sheet") dialog.showModal();
    else dialog.show();
    playPanel(dialog);
    $("#context-title").focus({ preventScroll: true });
  }
}
function render() {
  hideChartTooltip();
  const active = document.activeElement;
  const storyControlId = active?.matches("[data-road-story-field]")
    ? active.id
    : null;
  const storyMetric = active?.dataset?.pedestrianMetric;
  const field = active?.dataset?.field,
    storyField = active?.dataset?.storyField;
  const point = active?.dataset?.year
    ? {
        parent: active.closest(".chart")?.id,
        year: active.dataset.year,
        series: active.dataset.series,
      }
    : null;
  const mark = active?.dataset?.item
    ? { parent: active.closest(".chart")?.id, item: active.dataset.item }
    : null;
  const disclosures = [...document.querySelectorAll("details[id][open]")].map(
    (el) => el.id,
  );
  const filtersOpen = $("#school-screen .filters")?.open;
  if (data && storyDetailInput && storyDetailStatus === "loading") {
    try {
      storyDetail = validateStoryData(storyDetailInput, data);
      storyDetailStatus = "ready";
    } catch {
      storyDetailStatus = "error";
      storyDetail = null;
    }
  }
  const legacyStory = state.view === "story";
  const contexts =
    Object.hasOwn(STORY_TABS, state.view) && !legacyStory
      ? ROAD_CONTEXTS
      : state.view === "story"
        ? [
            "story-trend",
            "story-months",
            "story-states",
            "story-road-comparison",
          ]
        : state.view === "explore"
          ? {
              national: ["national-breakdown"],
              states: ["state-bars", "state-trend"],
              first: ["first-bars"],
              victoria: ["vic-map", "vic-breakdown", "vic-trend"],
              "vehicle-residence": ["vehicle-residence"],
              "vehicle-groups": STORY_IDS.vehicle,
              "pedestrian-detail": STORY_IDS.pedestrian,
            }[state.screen]
          : STORY_IDS[state.view] || [];
  if (!contexts.includes(state.context)) state.context = "";
  document.body.classList.toggle(
    "story-view",
    Object.hasOwn(STORY_TABS, state.view),
  );
  $(".road-story-tabs").hidden =
    !Object.hasOwn(STORY_TABS, state.view) || state.view === "story";
  $("#road-menu").dataset.active = String(
    Object.hasOwn(STORY_TABS, state.view) && state.view !== "story",
  );
  $("#explore-topic").value =
    state.screen === "vehicle-residence" ? "vehicle-groups" : state.screen;
  $("#explore-scope").textContent =
    state.screen === "victoria"
      ? "Victoria police injury data · Separate case study"
      : "BITRE · Hospitalisations · 2011–2021";
  $("#road-story-screen").hidden =
    !Object.hasOwn(STORY_TABS, state.view) || state.view === "story";
  if (state.view === "story" || !Object.hasOwn(STORY_TABS, state.view))
    $("#road-story-screen").replaceChildren();
  document.body.classList.toggle(
    "evidence-open",
    Boolean(state.context) && matchMedia("(min-width:701px)").matches,
  );
  $("#story-screen").hidden = state.view !== "story";
  $("#explore-view").hidden = state.view !== "explore";
  $("#methods-screen").hidden = state.view !== "methods";
  document.querySelectorAll("[data-view]").forEach((b) => {
    if (b.closest(".site-header nav"))
      b.setAttribute(
        "aria-current",
        b.dataset.view === state.view ? "page" : "false",
      );
  });
  document
    .querySelectorAll(".road-story-tabs [data-view]")
    .forEach((b) =>
      b.setAttribute(
        "aria-current",
        b.dataset.view === state.view ? "page" : "false",
      ),
    );
  document
    .querySelectorAll("[data-screen]")
    .forEach((b) =>
      b.setAttribute(
        "aria-current",
        b.dataset.screen === state.screen ||
          (b.closest(".explore-nav") &&
            b.dataset.screen === "vehicle-groups" &&
            state.screen === "vehicle-residence")
          ? "page"
          : "false",
      ),
    );
  document.title = `WASSER — ${STORY_TABS[state.view] || (state.view === "methods" ? "Sources & methods" : SCREENS[state.screen])}`;
  descriptors = {};
  if (legacyStory && data)
    descriptors = renderStory(
      $("#story-screen"),
      data,
      ledger,
      state,
      change,
      inspect,
    );
  if (Object.hasOwn(STORY_TABS, state.view) && !legacyStory && data)
    descriptors = renderRoadStories(
      $("#road-story-screen"),
      data,
      storyDetail,
      storyDetailStatus,
      state,
      change,
      inspect,
    );
  if (state.view === "methods")
    renderMethods($("#methods-screen"), data, research, ledger, state);
  if (state.view === "explore") {
    $("#screen-title").textContent =
      state.screen === "national"
        ? "Who is represented in the counts?"
        : state.screen === "states"
          ? "Inspect a jurisdiction over time"
          : state.screen === "first"
            ? "Compare the published status groups"
            : state.screen === "vehicle-groups"
              ? "Compare motor-vehicle groups"
              : state.screen === "pedestrian-detail"
                ? "Explore pedestrian details"
                : state.screen === "vehicle-residence"
                  ? "Where do motor-vehicle road users live?"
                  : "A separate police-recorded injury case study";
    const isVic = state.screen === "victoria";
    $("#school-screen").hidden = isVic;
    $("#victoria-screen").hidden = !isVic;
    if (isVic) {
      if (victoria) victoria.update();
      else if (!loadingVictoria)
        loadingVictoria = import("./victoria.js")
          .then(({ mountVictoria }) =>
            mountVictoria(
              $("#victoria-screen"),
              () => state,
              change,
              inspect,
              viewData,
            ),
          )
          .then((v) => {
            victoria = v;
            if (state.view === "explore" && state.screen === "victoria")
              v.update();
            refreshContext();
          })
          .catch((e) => {
            $("#victoria-screen").setAttribute("aria-busy", "false");
            $("#victoria-screen").innerHTML =
              `<p role="alert">${escape(e.message)}</p><button id="retry-victoria">Retry Victoria</button>`;
            $("#retry-victoria").onclick = () => {
              loadingVictoria = null;
              render();
            };
          });
    } else if (["vehicle-groups", "pedestrian-detail"].includes(state.screen)) {
      const view = state.screen === "vehicle-groups" ? "vehicle" : "pedestrian";
      if (data)
        descriptors = renderRoadStory(
          $("#school-screen"),
          data,
          view,
          inspect,
          roadDetail,
          state[`${view}Year`],
          roadDetailError,
          state,
          change,
        );
    } else if (state.screen === "vehicle-residence") {
      if (data && roadDetail && !roadDetailError) {
        try {
          reconcileLinked(roadDetail, data);
          descriptors = renderVehicleResidence(
            $("#school-screen"),
            data,
            roadDetail,
            state,
            inspect,
          );
        } catch {
          $("#school-screen").innerHTML =
            '<p role="alert">Linked data could not be validated.</p>';
        }
      } else
        $("#school-screen").innerHTML =
          '<p role="status">Residential detail is loading or unavailable.</p>';
    } else if (data) {
      descriptors = renderSchool(
        $("#school-screen"),
        data,
        ledger,
        state,
        inspect,
      );
      if (filtersOpen !== undefined && $("#school-screen .filters"))
        $("#school-screen .filters").open = filtersOpen;
    }
  }
  if (
    state.view === "explore" &&
    ["vehicle-groups", "vehicle-residence"].includes(state.screen)
  )
    $("#school-screen").insertAdjacentHTML(
      "afterbegin",
      vehicleExploreNavigation(state.screen),
    );
  for (const id of disclosures) {
    const el = document.getElementById(id);
    if (el) el.open = true;
  }
  document
    .querySelectorAll(".audience-path")
    .forEach((element) => element.remove());
  $("#audience-help").textContent = showReadingPath
    ? `Your perspective: ${AUDIENCES[state.mode]?.label || "Community"}`
    : "Choose your perspective";
  if (showReadingPath && state.view === "explore") {
    const target =
      state.view === "story"
        ? $("#story-screen .chapter-nav")
        : $(
            `#${state.view === "explore" ? "explore-view" : Object.hasOwn(STORY_TABS, state.view) ? "road-story-screen" : `${state.view}-screen`} .reading-header`,
          );
    target?.insertAdjacentHTML("afterend", audienceGuide(state.mode));
    if (disclosures.includes("reading-path")) $("#reading-path").open = true;
    $("#reading-path-title")?.setAttribute("tabindex", "-1");
  }
  updateHeaderOffset();
  const selectedTab = $(".road-story-tabs [aria-current=page]");
  if (selectedTab) {
    const nav = selectedTab.parentElement;
    if (
      selectedTab.offsetLeft < nav.scrollLeft ||
      selectedTab.offsetLeft + selectedTab.offsetWidth >
        nav.scrollLeft + nav.clientWidth
    )
      nav.scrollLeft = selectedTab.offsetLeft - nav.offsetLeft;
  }
  refreshMotion();
  refreshChapterNavigation(
    $(
      state.view === "story"
        ? "#story-screen"
        : state.view === "explore"
          ? "#school-screen"
          : state.view === "methods"
            ? "#methods-screen"
            : "#road-story-screen",
    ),
  );
  refreshContext();
  if (storyControlId)
    document.getElementById(storyControlId)?.focus({ preventScroll: true });
  if (storyMetric)
    document
      .querySelector(`[data-pedestrian-metric="${storyMetric}"]`)
      ?.focus({ preventScroll: true });
  if (field)
    document
      .querySelector(`[data-field="${CSS.escape(field)}"]`)
      ?.focus({ preventScroll: true });
  if (active?.hasAttribute("data-pedestrian-age"))
    document
      .querySelector("#school-screen [data-pedestrian-age]")
      ?.focus({ preventScroll: true });
  if (active?.dataset?.vehicleBreakdown)
    document
      .querySelector(
        `[data-vehicle-breakdown="${CSS.escape(active.dataset.vehicleBreakdown)}"]`,
      )
      ?.focus({ preventScroll: true });
  if (active?.dataset?.roadMetric)
    document
      .querySelector(
        `[data-road-metric="${CSS.escape(active.dataset.roadMetric)}"]`,
      )
      ?.focus({ preventScroll: true });
  if (active?.dataset?.comparisonUnit)
    document
      .querySelector(
        `[data-comparison-unit="${CSS.escape(active.dataset.comparisonUnit)}"]`,
      )
      ?.focus({ preventScroll: true });
  if (active?.hasAttribute("data-vehicle-group"))
    document
      .querySelector(
        state.view === "explore"
          ? "#school-screen [data-vehicle-group]"
          : "#school-screen [data-vehicle-group]",
      )
      ?.focus({ preventScroll: true });
  if (active?.dataset?.roadYear)
    document
      .querySelector(
        `${state.view === "explore" ? "#school-screen" : "#" + state.view + "-screen"} [data-road-year="${CSS.escape(active.dataset.roadYear)}"]`,
      )
      ?.focus({ preventScroll: true });
  if (storyField)
    document
      .querySelector(`[data-story-field="${CSS.escape(storyField)}"]`)
      ?.focus({ preventScroll: true });
  const canRestoreChartFocus = !$("#inspector").open;
  if (point?.parent && canRestoreChartFocus)
    document
      .querySelector(
        `#${CSS.escape(point.parent)} [data-year="${CSS.escape(point.year)}"][data-series="${CSS.escape(point.series)}"]`,
      )
      ?.focus({ preventScroll: true });
  if (mark?.parent && canRestoreChartFocus)
    document
      .querySelector(
        `#${CSS.escape(mark.parent)} [data-item="${CSS.escape(mark.item)}"]`,
      )
      ?.focus({ preventScroll: true });
}
function viewData(key) {
  const d = descriptor(key);
  if (!d) return;
  currentTable = d;
  $("#data-title").textContent = d.title;
  $("#data-content").innerHTML =
    (d.tableNote ? `<p class="table-note">${escape(d.tableNote)}</p>` : "") +
    table(d.headers, d.csv, d.title) +
    (d.extraTables || [])
      .map(
        (extra, i) =>
          table(extra.headers, extra.rows, extra.title) +
          `<button data-extra-download="${i}">Download fraction table CSV</button>`,
      )
      .join("") +
    (d.native
      ? `<p><a download href="/data/v12/${escape(d.native)}">Download original native KNIME CSV</a></p>`
      : "");
  $("#data-dialog").showModal();
}
$("#download-data").onclick = () => {
  if (!currentTable) return;
  downloadTable(currentTable.headers, currentTable.csv, "wasser-selection.csv");
};
$("#data-content").addEventListener("click", (event) => {
  const button = event.target.closest("[data-extra-download]");
  const extra =
    button && currentTable?.extraTables?.[Number(button.dataset.extraDownload)];
  if (extra) downloadTable(extra.headers, extra.rows, "wasser-fractions.csv");
});
function downloadTable(headers, rows, filename) {
  const quote = (v) => '"' + String(v).replaceAll('"', '""') + '"';
  const csv = [headers, ...rows]
    .map((r) => r.map(quote).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$("#school-screen").addEventListener("change", (e) => {
  if (e.target.dataset.field)
    change({
      [e.target.dataset.field]: ["schoolYear", "stateYear", "fnYear"].includes(
        e.target.dataset.field,
      )
        ? Number(e.target.value)
        : e.target.value,
      item: "",
      context: "",
    });
});
$("#story-screen").addEventListener("change", (e) => {
  if (e.target.dataset.storyField)
    change({ [e.target.dataset.storyField]: Number(e.target.value) });
});
$("#school-screen").addEventListener("change", (e) => {
  if (
    !["vehicle-residence", "vehicle-groups", "pedestrian-detail"].includes(
      state.screen,
    )
  )
    return;
  if (e.target.hasAttribute("data-pedestrian-age"))
    change({ pedestrianAge: e.target.value, context: "", item: "" });
  if (e.target.hasAttribute("data-vehicle-group"))
    change({ vehicleGroup: e.target.value, context: "", item: "" });
  if (e.target.dataset.roadYear === "vehicle")
    change({ vehicleYear: Number(e.target.value), context: "", item: "" });
  if (e.target.dataset.roadYear === "pedestrian")
    change({ pedestrianYear: Number(e.target.value), context: "", item: "" });
});
document.addEventListener("change", (e) => {
  if (e.target.hasAttribute("data-explore-screen")) {
    change({ view: "explore", screen: e.target.value, context: "", item: "" });
    return;
  }
  const key = e.target.dataset.roadStoryField;
  if (!key) return;
  const value = ["overviewYear", "carYear", "motorcycleYear"].includes(key)
    ? Number(e.target.value)
    : e.target.value;
  change({ [key]: value, context: "", item: "" });
});
document.addEventListener("click", (e) => {
  const metric = e.target.closest("[data-pedestrian-metric]");
  if (metric) {
    change({
      pedestrianMetric: metric.dataset.pedestrianMetric,
      context: "",
      item: "",
    });
    return;
  }
  const roadSection = e.target.closest("[data-road-section]");
  if (roadSection) {
    e.preventDefault();
    const el = document.getElementById(roadSection.dataset.roadSection);
    el?.scrollIntoView({ block: "start" });
    el?.focus({ preventScroll: true });
    return;
  }
  const roadReset = e.target.closest("[data-road-reset]");
  if (roadReset) {
    change({
      [roadReset.dataset.roadReset === "pedestrian"
        ? "pedestrianAge"
        : "vehicleGroup"]: "All",
      context: "",
      item: "",
    });
    document
      .querySelector("#school-screen [data-road-reset]")
      ?.focus({ preventScroll: true });
    return;
  }
  const breakdown = e.target.closest("[data-vehicle-breakdown]");
  if (breakdown) {
    change({
      vehicleBreakdown: breakdown.dataset.vehicleBreakdown,
      context: "",
      item: "",
    });
    return;
  }
  const roadMetric = e.target.closest("[data-road-metric]");
  if (roadMetric) {
    change({
      vehicleMetric: roadMetric.dataset.roadMetric,
      context: "",
      item: "",
    });
    return;
  }
  const comparisonUnit = e.target.closest("[data-comparison-unit]");
  if (comparisonUnit) {
    change({
      roadComparisonUnit: comparisonUnit.dataset.comparisonUnit,
      context: "",
      item: "",
    });
    return;
  }
  const methodLink = e.target.closest("#methods-screen nav a");
  if (methodLink) {
    e.preventDefault();
    const id = methodLink.getAttribute("href").slice(1);
    change({ methodSection: id });
    document.getElementById(id)?.focus({ preventScroll: true });
    document.getElementById(id)?.scrollIntoView();
    return;
  }
  if (e.target.closest(".skip")) {
    e.preventDefault();
    $("#main").focus();
    return;
  }
  const view = e.target.closest("[data-view]"),
    screen = e.target.closest("[data-screen]"),
    chapter = e.target.closest("[data-chapter]"),
    ctx = e.target.closest("[data-context]"),
    t = e.target.closest("[data-table]"),
    close = e.target.closest("[data-close]"),
    unit = e.target.closest("[data-change-unit]");
  if (view) {
    e.preventDefault();
    change({
      view: view.dataset.view,
      ...(["pedestrian", "vehicle"].includes(view.dataset.view) &&
      view.dataset.carryRoadYear
        ? {
            [`${view.dataset.view}Year`]: Number(view.dataset.carryRoadYear),
            [view.dataset.view === "pedestrian"
              ? "pedestrianAge"
              : "vehicleGroup"]: "All",
          }
        : {}),
      chapter: view.hasAttribute("data-story-compare") ? "road-comparison" : "",
      methodSection: view.dataset.methodSection || "",
      context: "",
      item: "",
    });
    if (view.hasAttribute("data-story-compare"))
      document
        .getElementById("road-comparison")
        ?.scrollIntoView({ block: "start" });
    if (view.dataset.methodSection)
      document
        .getElementById(view.dataset.methodSection)
        ?.scrollIntoView({ block: "start" });
  }
  if (screen)
    change({
      view: "explore",
      screen: screen.dataset.screen,
      context: "",
      item: "",
    });
  if (chapter) {
    e.preventDefault();
    change({ view: "story", chapter: chapter.dataset.chapter, context: "" });
    document
      .getElementById(chapter.dataset.chapter)
      ?.scrollIntoView({ block: "start" });
    document
      .getElementById(chapter.dataset.chapter)
      ?.focus({ preventScroll: true });
  }
  if (ctx) inspect(ctx.dataset.context);
  if (t) viewData(t.dataset.table);
  if (close) $(`#${close.dataset.close}`).close();
  if (unit) {
    change({ changeUnit: unit.dataset.changeUnit });
    document
      .querySelector(`[data-change-unit="${unit.dataset.changeUnit}"]`)
      ?.focus({ preventScroll: true });
  }
  if (e.target.closest("[data-story-reset]")) {
    change({ baseline: 2019, comparison: 2020 });
    document
      .querySelector("[data-story-reset]")
      ?.focus({ preventScroll: true });
  }
});
async function closeEvidence() {
  const key = state.context,
    epoch = ++panelEpoch;
  const animation = playPanel($("#inspector"), true);
  if (animation) await animation.finished.catch(() => {});
  if (epoch !== panelEpoch) return;
  state = { ...state, context: "", item: "" };
  history.pushState(null, "", encodeDashboard(state));
  $("#inspector").close();
  render();
  const target =
    (returnSelector && document.querySelector(returnSelector)) ||
    (returnFocus?.isConnected && returnFocus) ||
    document.querySelector(
      `[data-context="${CSS.escape(key)}"],[data-ctx="${CSS.escape(key)}"]`,
    );
  target?.focus({ preventScroll: true });
  if (matchMedia("(min-width:701px)").matches)
    target?.scrollIntoView({ block: "center", inline: "nearest" });
}
$("#close-context").onclick = closeEvidence;
$("#inspector").addEventListener("cancel", (e) => {
  e.preventDefault();
  closeEvidence();
});
document.addEventListener("keydown", (e) => {
  if (
    e.key === "Escape" &&
    $("#inspector").open &&
    !document.querySelector("dialog:modal")
  ) {
    e.preventDefault();
    closeEvidence();
  }
});
$("#reset-screen").onclick = () => {
  const defaults = decodeDashboard("");
  const keys = {
    national: ["schoolYear", "breakdown", "annualSchoolYear"],
    states: ["stateYear", "jurisdiction"],
    first: ["fnYear", "fnBreakdown", "fnUnit"],
    victoria: ["filters", "vicBreakdown"],
    "vehicle-residence": ["vehicleYear", "vehicleGroup"],
    "vehicle-groups": [
      "vehicleYear",
      "vehicleGroup",
      "vehicleMetric",
      "vehicleBreakdown",
    ],
    "pedestrian-detail": ["pedestrianYear", "pedestrianAge"],
  }[state.screen];
  change(
    Object.fromEntries([
      ...keys.map((k) => [k, defaults[k]]),
      ["context", ""],
      ["item", ""],
    ]),
  );
};
function rememberAudience(value) {
  try {
    localStorage.setItem("wasser-audience-v1", value);
  } catch {
    /* The current visit still works. */
  }
}
function openAudience() {
  $("#audience-form").elements.audience.value = state.mode;
  $("#audience-dialog").showModal();
}
function skipAudience() {
  rememberAudience("skip");
  showReadingPath = false;
  $("#audience-dialog").close();
  render();
}
$("#audience-help").onclick = openAudience;
$("#skip-audience").onclick = () => {
  skipAudience();
  change({ view: "story", chapter: "", context: "", item: "" });
};
$("#audience-dialog").addEventListener("cancel", (event) => {
  event.preventDefault();
  skipAudience();
});
$("#audience-dialog [data-close]").addEventListener("click", skipAudience);
$("#audience-form").onsubmit = (event) => {
  event.preventDefault();
  const mode = event.target.elements.audience.value;
  if (!Object.hasOwn(AUDIENCES, mode)) return;
  rememberAudience(mode);
  showReadingPath = true;
  $("#audience-dialog").close();
  change(audienceRoute(mode));
  const guide =
    $("#reading-path > summary") ||
    document.getElementById(state.chapter || "screen-title");
  guide?.scrollIntoView({ block: "start" });
  guide?.focus({ preventScroll: true });
};
document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-reading-path]");
  if (!button) return;
  const route = audienceRoute(state.mode, Number(button.dataset.readingPath));
  change(route);
  const target = document.getElementById(
    route.chapter || route.methodSection || "screen-title",
  );
  if (target) {
    target.setAttribute("tabindex", "-1");
    target.scrollIntoView({ block: "start" });
    target.focus({ preventScroll: true });
  }
});
addEventListener("popstate", () => {
  closeSiteNavigation();
  state = decodeDashboard(location.hash);
  render();
  const id =
    state.view === "story"
      ? state.chapter
      : state.view === "methods"
        ? state.methodSection
        : "";
  if (id) document.getElementById(id)?.scrollIntoView();
});
let timer;
addEventListener("resize", () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    if (state.view === "explore" && state.screen === "victoria")
      victoria?.resize();
    else render();
  }, 150);
});
window.wasserMapState = () => victoria?.mapState();
render();
Promise.allSettled([
  json("/data/road-stories.json")
    .then((d) => {
      storyDetailInput = d;
      render();
    })
    .catch(() => {
      storyDetailStatus = "error";
      render();
    }),
  json("/data/analysis-v12.json")
    .then((d) => {
      data = validateAnalysis(d);
      render();
      const id =
        state.view === "story"
          ? state.chapter
          : state.view === "methods"
            ? state.methodSection
            : "";
      if (id) document.getElementById(id)?.scrollIntoView();
    })
    .catch(() => {
      for (const id of ["story-screen", "school-screen", "road-story-screen"])
        $("#" + id).innerHTML =
          '<div class="loading-message" role="alert"><h2>Hospitalisation data could not load.</h2><p>Reload to retry. Sources & methods and the separate Victoria case study remain available.</p><button class="reload-data">Reload data</button></div>';
      document
        .querySelectorAll(".reload-data")
        .forEach((b) => (b.onclick = () => location.reload()));
    }),
  json("/data/road-user-detail.json")
    .then((d) => {
      roadDetail = validateRoadDetail(d);
      render();
    })
    .catch(() => {
      roadDetailError = true;
      render();
    }),
  json("/data/context-v12.json")
    .then((d) => {
      research = validateResearch(d);
      render();
    })
    .catch(() => {
      $("#research-status").hidden = false;
      $("#research-status").textContent =
        "Research context could not load. Numeric charts remain available; reload to retry sources.";
    }),
  json("/data/events.json")
    .then((d) => {
      ledger = validateLedger(d);
      render();
    })
    .catch(() => {
      $("#research-status").hidden = false;
      $("#research-status").textContent =
        "Year-specific research could not load. Numeric values are unaffected; reload to retry.";
    }),
]);

if (!savedAudience && !location.hash) openAudience();
