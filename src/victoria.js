import { citationLinks } from "./apa-references.js";
// GenAI-assisted. Stark audit: equivalent geographic tables, explicit map counts,
// partial-year labels and shared summaries preserve the original data definitions.
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  DEFAULT_FILTERS,
  filterRecords,
  summarize,
  groupCounts,
  geographicCounts,
  validateFilters,
} from "./data.js";
import { evidenceMedia } from "./evidence-media.js";
import { bars, lines, escape, number, table, chartInfo } from "./charts.js";

export async function mountVictoria(host, getState, change, inspect, viewData) {
  host.setAttribute("aria-busy", "true");
  host.innerHTML = '<p role="status">Loading the local Victoria snapshot…</p>';
  const response = await fetch("/data/victoria.json");
  if (!response.ok)
    throw new Error(
      "Victoria data unavailable. Other screens remain available.",
    );
  const data = await response.json();
  let state = getState(),
    map,
    markers,
    lgaLayer,
    selectedKey,
    selectedRows,
    selectedSummary,
    trendKey,
    trendYears;
  const $ = (selector) => host.querySelector(selector);
  const fields = {
    year: "Year",
    lga: "Local government area",
    roadUser: "Road user",
    severity: "Injury classification",
    lighting: "Light condition",
  };
  const severityLabels = {
    nonfatal: "Non-fatal injuries",
    serious: "Serious injuries",
    all: "All injury classifications",
  };
  host.innerHTML = `<p class="source-note">Victoria police-recorded injured persons · ${escape(data.dateRange.join(" to "))} · ${data.partialYear} is partial. Different measure from BITRE hospitalisations. ${citationLinks(["VIC"])}</p>
    <section class="case-context" id="victoria-context" aria-labelledby="victoria-about-title"><h2 id="victoria-about-title">About this case study and its illustration</h2><div class="victoria-intro"><div><h3>From the national trend to recorded locations.</h3><p>This separate case study explores where police recorded crashes involving injured people in Victoria. Use the map, road-user comparison and timeline together.</p><p class="source-note">The photograph illustrates Melbourne. Filters update the data, not the photograph.</p></div>${evidenceMedia(["victoria"])}</div></section><section class="filters" id="vic-filters" aria-labelledby="victoria-filters-title"><h2 id="victoria-filters-title">Filters</h2><p id="vic-selection"></p><form id="filters">${Object.entries(
      fields,
    )
      .map(
        ([key, label]) =>
          `<label>${label}<select id="${key}" name="${key}"></select></label>`,
      )
      .join(
        "",
      )}<label>Breakdown<select name="vicBreakdown"><option value="road-user">Road user</option><option value="lighting">Lighting comparison</option></select></label><button type="reset">Reset Victoria</button></form></section>
    <div id="vic-active-filters" class="active-filters" aria-label="Active filters"></div><p id="vic-summary" class="finding" role="status" hidden></p><div class="chart-grid"><article class="card"><header><h2>Recorded crashes by location</h2>${chartInfo("vic-map", "About this map")}<button data-data="vic-map">Read the data</button></header><div class="map-toolbar"><button id="all-areas">All areas</button><button id="fit-map">Fit selection</button><label><input type="checkbox" id="street-tiles"> Street basemap</label></div><div id="vic-map" aria-label="Victoria map of distinct recorded crashes"></div><p id="map-scale-note" class="source-note"></p><p id="map-coverage" class="source-note"></p></article>
    <article class="card"><header><h2 id="vic-break-title">Recorded injured persons by road user</h2>${chartInfo("vic-breakdown", "About this chart")}<button data-data="vic-breakdown">Read the data</button></header><div id="road-user-chart" class="chart"></div><div id="lighting-fractions"></div><p class="source-note">Counts are not exposure-adjusted risk. Select a bar to toggle its filter.</p></article>
    <article class="card full"><header><h2>Injured persons across recorded years</h2>${chartInfo("vic-trend", "About this chart")}<button data-data="vic-trend">Read the data</button></header><div id="victoria-trend" class="chart"></div><p class="source-note">Year filter relaxed for this trend; other filters apply. Partial final year is an unconnected point.</p></article></div>`;
  const options = {
    year: [
      "All",
      ...[...new Set(data.records.map((r) => String(r.year)))].sort().reverse(),
    ],
    lga: ["All", ...[...new Set(data.records.map((r) => r.lga))].sort()],
    roadUser: [
      "All",
      ...[...new Set(data.records.map((r) => r.roadUser))].sort(),
    ],
    severity: ["nonfatal", "serious", "all"],
    lighting: ["All", "Daylight", "Darkness", "Dusk / dawn", "Unknown"],
  };
  for (const [key, values] of Object.entries(options))
    $(`#${key}`).innerHTML = values
      .map(
        (v) =>
          `<option value="${escape(v)}">${key === "severity" ? severityLabels[v] : v === "All" ? { year: "All years", lga: "All areas", roadUser: "All road users", lighting: "All light conditions" }[key] : escape(v)}${key === "year" && Number(v) === data.partialYear ? " (partial)" : ""}</option>`,
      )
      .join("");
  const applyFilters = (patch) =>
    change({ filters: { ...getState().filters, ...patch } });
  $("#filters").addEventListener("change", (e) =>
    e.target.name === "vicBreakdown"
      ? change({ vicBreakdown: e.target.value })
      : applyFilters({ [e.target.name]: e.target.value }),
  );
  $("#filters").addEventListener("reset", (e) => {
    e.preventDefault();
    change({ filters: { ...DEFAULT_FILTERS }, vicBreakdown: "road-user" });
  });
  host.addEventListener("click", (e) => {
    const clear = e.target.closest("[data-clear-filter]");
    if (clear) {
      applyFilters({ [clear.dataset.clearFilter]: "All" });
      $("#" + clear.dataset.clearFilter).focus({ preventScroll: true });
    }
    const d = e.target.closest("[data-data]");
    if (d) viewData(d.dataset.data);
  });
  const normalizeLga = (name) =>
    name
      .toUpperCase()
      .replace(/\s*\([^)]*\)/g, "")
      .replace(/^GREATER\s+/, "")
      .trim();
  function fitSelection(fitAll = false) {
    if (state.filters.lga === "All" && !fitAll) {
      map.stop().setView([-37.3, 144.8], 7, { animate: false });
      return;
    }
    const area = lgaLayer
      ?.getLayers()
      .find(
        (layer) =>
          normalizeLga(layer.feature.properties.lga_name_2021 || "") ===
          normalizeLga(state.filters.lga),
      );
    const points = (selectedSummary?.locations || []).filter(
      (r) => r.lat !== null && r.lng !== null,
    );
    const bounds =
      area?.getBounds() ||
      (points.length
        ? L.latLngBounds(points.map((r) => [r.lat, r.lng]))
        : lgaLayer?.getBounds());
    if (bounds?.isValid())
      map
        .stop()
        .fitBounds(bounds, { maxZoom: 12, padding: [25, 25], animate: false });
  }
  map = L.map("vic-map", {
    preferCanvas: true,
    scrollWheelZoom: false,
    zoomAnimation: false,
  }).setView([-37.3, 144.8], 7);
  map.attributionControl.addAttribution("ABS ASGS 2021 · CC BY 4.0");
  markers = L.layerGroup().addTo(map);
  try {
    const r = await fetch("/data/victoria-lga.geojson");
    if (!r.ok) throw new Error("Outlines unavailable");
    lgaLayer = L.geoJSON(await r.json(), {
      style: {
        color: "#8b96a8",
        weight: 0.7,
        fillColor: "#edf1f9",
        fillOpacity: 0.5,
      },
      onEachFeature(feature, layer) {
        const name =
          feature.properties.lga_name_2021 || "Local government area";
        layer.bindTooltip(name);
        layer.on("click", () => {
          const option = [...$("#lga").options].find(
            (o) => normalizeLga(o.value) === normalizeLga(name),
          );
          if (option) applyFilters({ lga: option.value });
        });
      },
    })
      .addTo(map)
      .bringToBack();
  } catch {
    $("#map-coverage").textContent =
      "LGA outlines unavailable; recorded point locations remain available.";
  }
  const streets = L.tileLayer(
    "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    {
      maxZoom: 18,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    },
  );
  $("#street-tiles").addEventListener("change", (e) =>
    e.target.checked
      ? streets.addTo(map).bringToBack()
      : map.removeLayer(streets),
  );
  $("#fit-map").addEventListener("click", () => fitSelection(true));
  $("#all-areas").addEventListener("click", () => {
    applyFilters({ lga: "All" });
    fitSelection();
  });
  // Restore the reviewed circular map from ad90d5a; keep the shared crash summary.
  const pointRenderer = L.svg();
  function drawPoints(locations) {
    markers.clearLayers();
    const bins = new Map(),
      visible = map.getBounds();
    for (const row of locations) {
      if (
        row.lat === null ||
        row.lng === null ||
        !visible.contains([row.lat, row.lng])
      )
        continue;
      const p = map.latLngToContainerPoint([row.lat, row.lng]);
      const key = `${Math.floor(p.x / 23)},${Math.floor(p.y / 23)}`;
      const bin = bins.get(key) || { lat: 0, lng: 0, count: 0 };
      bin.lat += row.lat;
      bin.lng += row.lng;
      bin.count++;
      bins.set(key, bin);
    }
    for (const bin of bins.values()) {
      const label = `${number(bin.count)} distinct recorded crashes in this screen-space group`;
      const circle = L.circleMarker(
        [bin.lat / bin.count, bin.lng / bin.count],
        {
          renderer: pointRenderer,
          className: "crash-circle",
          radius: 3 + Math.min(12, Math.sqrt(bin.count)),
          fillColor: "#2456d6",
          color: "#fff",
          weight: 1,
          fillOpacity: 0.75,
          title: label,
        },
      )
        .bindTooltip(
          `${number(bin.count)} recorded crashes in this screen-space group`,
        )
        .bindPopup(
          `${label}. Its centre is a group average, not an individual crash site. Use Read the data for counts by recorded LGA.`,
          { autoPan: false },
        );
      circle.on("add", () => {
        const element = circle.getElement();
        element.setAttribute("tabindex", "0");
        element.setAttribute("role", "button");
        element.setAttribute("aria-label", label);
        element.setAttribute("data-count", bin.count);
        element.addEventListener("focus", () => circle.openTooltip());
        element.addEventListener("blur", () => circle.closeTooltip());
        element.addEventListener("keydown", (event) => {
          if (!["Enter", " "].includes(event.key)) return;
          L.DomEvent.stop(event);
          circle.closeTooltip();
          circle.openPopup();
        });
      });
      circle.addTo(markers);
    }
    $("#map-scale-note").textContent =
      "Circle radii are capped at 4–15px. Area is not proportional to count; tooltips show exact distinct crashes. Centres are group averages, not individual crash sites.";
  }
  map.on("moveend zoomend", () => drawPoints(selectedSummary?.locations || []));
  let lastArea,
    descriptors = {};
  function update() {
    state = getState();
    // Correct only invalid URL fields; retain the user's other valid selections.
    for (const [key, values] of Object.entries(options))
      if (!values.includes(state.filters[key]))
        state.filters[key] = DEFAULT_FILTERS[key];
    state.filters = validateFilters(state.filters, data.records);
    for (const [key, value] of Object.entries(state.filters))
      $(`#${key}`).value = value;
    $("#filters [name=vicBreakdown]").value = state.vicBreakdown;
    const key = JSON.stringify(state.filters);
    if (key !== selectedKey) {
      selectedRows = filterRecords(data.records, state.filters);
      selectedSummary = summarize(selectedRows);
      selectedKey = key;
    }
    const rows = selectedRows,
      summary = selectedSummary;
    const trendFilters = { ...state.filters, year: "All" },
      nextTrendKey = JSON.stringify(trendFilters);
    if (trendKey !== nextTrendKey) {
      trendYears = groupCounts(
        filterRecords(data.records, trendFilters),
        "year",
      ).sort((a, b) => a.label - b.label);
      trendKey = nextTrendKey;
    }
    const allLabel = {
      year: "All years",
      lga: "All areas",
      roadUser: "All road users",
      lighting: "All light conditions",
    };
    const selection = Object.entries(state.filters)
      .map(([key, value]) =>
        key === "severity"
          ? severityLabels[value]
          : value === "All"
            ? allLabel[key]
            : value,
      )
      .join(" · ");
    $("#vic-selection").textContent = selection;
    $("#vic-active-filters").innerHTML = Object.entries(state.filters)
      .filter(([key, value]) => key !== "severity" && value !== "All")
      .map(
        ([key, value]) =>
          `<button class="filter-chip" data-clear-filter="${key}" aria-label="Clear ${fields[key]}: ${escape(value)}">${fields[key]}: ${escape(value)} <span aria-hidden="true">×</span></button>`,
      )
      .join("");
    const finding = `${number(summary.persons)} recorded injured persons in ${number(summary.crashes)} distinct crashes; ${number(summary.serious)} serious. ${selection}.`;
    $("#vic-summary").hidden = summary.persons > 0;
    $("#vic-summary").textContent = summary.persons
      ? ""
      : "No matching records. Broaden the filters.";
    $("#map-coverage").textContent =
      `${number(summary.crashes - summary.notMapped)} of ${number(summary.crashes)} selected crashes have usable locations. ${lgaLayer ? "" : "LGA outlines unavailable. "}Map groups crashes, not persons or risk.`;
    lgaLayer?.setStyle((feature) => ({
      color:
        normalizeLga(feature.properties.lga_name_2021 || "") ===
        normalizeLga(state.filters.lga)
          ? "#2456d6"
          : "#8b96a8",
      weight:
        normalizeLga(feature.properties.lga_name_2021 || "") ===
        normalizeLga(state.filters.lga)
          ? 2
          : 0.7,
    }));
    const lighting = state.vicBreakdown === "lighting",
      chartRows = (lighting ? summary.lighting : summary.roadUsers).map(
        (g) => ({ label: g.label, value: g.value }),
      );
    $("#vic-break-title").textContent = lighting
      ? "Recorded injuries by light condition"
      : "Recorded injuries by road user";
    bars(
      $("#road-user-chart"),
      chartRows,
      "Victoria recorded injured persons",
      (r) =>
        applyFilters({
          [lighting ? "lighting" : "roadUser"]:
            state.filters[lighting ? "lighting" : "roadUser"] === r.label
              ? "All"
              : r.label,
        }),
      { actionLabel: "Activate to toggle this filter." },
    );
    const nonfatal = !lighting
      ? []
      : state.filters.severity === "nonfatal" &&
          state.filters.lighting === "All"
        ? rows
        : filterRecords(data.records, {
            ...state.filters,
            severity: "nonfatal",
            lighting: "All",
          });
    const fractions = ["Daylight", "Darkness"].map((label) => {
      const group = nonfatal.filter((r) => r.lighting === label);
      return {
        label,
        n: group.length,
        serious: group.filter((r) => r.injury === 2).length,
      };
    });
    $("#lighting-fractions").innerHTML = lighting
      ? fractions
          .map(
            (g) =>
              `<p><strong>${g.label}: ${g.n ? ((100 * g.serious) / g.n).toFixed(1) + "%" : "Unavailable"}</strong> · ${number(g.serious)} serious / ${number(g.n)} non-fatal injured persons</p>`,
          )
          .join("") +
        '<p class="source-note">Year, area and road-user filters apply. Classification resets to non-fatal and lighting to All for these fractions. Dusk/dawn and unknown excluded. No adjusted causal claim.</p>'
      : "";
    const trend = trendYears.map((g) => ({
      year: g.label,
      total: g.value,
      partial: g.label === data.partialYear,
    }));
    lines(
      $("#victoria-trend"),
      [{ label: "Victoria", rows: trend }],
      "Victoria timeline; final year is partial",
      {
        selectedYear: Number(state.filters.year),
        partialLabel: `${data.partialYear} · partial through 28 Mar`,
        select: (r) => {
          applyFilters({ year: String(r.year) });
          inspect("vic-trend", String(r.year));
        },
      },
    );
    const limits = `Police-recorded injury is not confirmed hospital admission. ${data.partialYear} is partial through ${data.dateRange[1]}. Counts do not measure personal risk. One crash may include multiple persons. ${data.quality.note}`;
    const base = {
      media: ["victoria"],
      finding,
      topic: "victoria-police",
      eventSources: [
        {
          id: "VIC-POLICE",
          title:
            "Victoria Road Crash Data (police-recorded crash and injury records)",
          url: "https://discover.data.vic.gov.au/dataset/crash-stats-data-extract",
          locator:
            "Crash, person and location tables; preserved local snapshot through 28 March 2026",
          accessedAt: "2026-11-21",
        },
        {
          id: "ABS-BOUNDARIES",
          title: "ABS Australian Statistical Geography Standard, Edition 3",
          url: "https://www.abs.gov.au/statistics/standards/australian-statistical-geography-standard-asgs-edition-3/jul2021-jun2026",
          locator:
            "Local Government Areas, 2021 boundaries; geographic context only",
          accessedAt: "2026-11-21",
        },
      ],
      context:
        "Victoria police-recorded data; ABS ASGS 2021 provides geographic context. Historical boundaries are not reconstructed.",
      limits,
      csv: summary.roadUsers.map((g) => [g.label, g.value]),
      headers: ["Road user", "Recorded injured persons"],
    };
    descriptors = {
      "vic-map": {
        ...base,
        title: "Victoria crash map",
        finding: $("#map-coverage").textContent,
        headers: [
          "Recorded LGA",
          "Distinct crashes",
          "With usable locations",
          "Location unavailable",
        ],
        csv: geographicCounts(summary.locations).map((g) => [
          g.label,
          g.crashes,
          g.mapped,
          g.unmapped,
        ]),
        tableNote:
          "All selected crashes, counted once by recorded LGA. The map shows only usable locations within its current viewport. Map groups change with zoom; LGA table groups do not. Missing locations remain in the table.",
      },
      "vic-breakdown": {
        ...base,
        title: $("#vic-break-title").textContent,
        finding: lighting
          ? finding +
            " " +
            fractions
              .map((g) => `${g.label}: ${g.serious}/${g.n} serious/non-fatal`)
              .join("; ")
          : finding,
        csv: chartRows.map((g) => [g.label, g.value]),
        headers: [
          lighting ? "Light condition" : "Road user",
          "Recorded injured persons",
        ],
        extraTables: lighting
          ? [
              {
                title:
                  "Serious fractions — non-fatal classification, all light conditions",
                headers: [
                  "Light condition",
                  "Serious",
                  "Non-fatal denominator",
                ],
                rows: fractions.map((g) => [g.label, g.serious, g.n]),
              },
            ]
          : [],
        tableNote: lighting
          ? "The first table matches the chart and all selected filters. The separate fraction table retains year, area and road user, but resets classification to non-fatal and lighting to All; dusk/dawn and unknown are excluded from those fractions."
          : "All selected filters apply.",
      },
      "vic-trend": {
        ...base,
        title: "Victoria timeline",
        finding:
          "Other selected filters apply; year filter is relaxed. " + finding,
        csv: trend.map((r) => [
          r.year,
          r.total,
          r.partial ? "Partial" : "Full",
        ]),
        headers: ["Year", "Recorded injured persons", "Coverage"],
      },
    };
    map.invalidateSize({ pan: false });
    if (lastArea !== state.filters.lga) {
      lastArea = state.filters.lga;
      fitSelection();
    }
    drawPoints(summary.locations);
    return descriptors;
  }
  update();
  host.setAttribute("aria-busy", "false");
  return {
    update,
    descriptor: (key) => descriptors[key],
    mapState: () => ({
      center: map.getCenter(),
      zoom: map.getZoom(),
      radii: markers.getLayers().map((m) => m.getRadius()),
      groups: markers.getLayers().map((m) => ({
        lat: m.getLatLng().lat,
        lng: m.getLatLng().lng,
        label: m.options.title,
      })),
    }),
    resize: () => {
      map.invalidateSize({ pan: false });
      update();
    },
  };
}
