// GenAI-assisted. D3 owns scales, axes, SVG joins and keyboard/tap hit targets.
import * as d3 from "d3";
export const actionArrow =
  '<svg class="action-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 4v16m-6-6 6 6 6-6"/></svg>';
export const number = (n) =>
  n === null || n === undefined
    ? "Unavailable"
    : new Intl.NumberFormat("en-AU").format(n);
export const escape = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const colors = ["#3454d1", "#08756e", "#78528b"];
export function lineStyleKey(color = colors[0]) {
  return `<p class="chart-key trend-line-key" aria-label="Line styles"><span><svg width="30" height="12" viewBox="0 0 30 12" aria-hidden="true"><path d="M0 6H30" fill="none" stroke="${escape(color)}" stroke-width="2"/></svg>Solid line: annual trend</span><span><svg width="30" height="12" viewBox="0 0 30 12" aria-hidden="true"><path d="M0 6H30" fill="none" stroke="${escape(color)}" stroke-width="2" stroke-dasharray="5 4"/></svg>Dashed line: recording rules changed</span></p>`;
}
export function chartInfo(id, label = "About this chart") {
  return `<button class="chart-info" data-context="${escape(id)}" aria-controls="inspector" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 11v6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="7.5" r="1" fill="currentColor"/></svg><span>${escape(label)}</span></button>`;
}
export function table(headers, rows, caption) {
  return `<div class="table-wrap"><table><caption>${escape(caption)}</caption><thead><tr>${headers.map((h) => `<th scope="col">${escape(h)}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((v, i) => `<${i ? "td" : 'th scope="row"'}>${escape(v)}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function svgFor(host, height, label) {
  host.replaceChildren();
  const width = Math.max(240, host.clientWidth);
  const svg = d3
    .select(host)
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "group")
    .attr("aria-label", label);
  svg.append("title").text(label);
  return { svg, width };
}
function activate(selection, callback, label) {
  selection
    .attr("tabindex", 0)
    .attr("role", "button")
    .attr("aria-label", label)
    .on("click", (_, d) => callback?.(d))
    .on("keydown", (e, d) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        callback?.(d);
      }
    });
}
export function bars(host, rows, label, callback, options = {}) {
  if (!rows.length) {
    host.textContent = "No matching data. Broaden the selection.";
    return;
  }
  const series = [...new Set(rows.map((r) => r.series || ""))],
    labels = [...new Set(rows.map((r) => r.label))];
  const compact = host.clientWidth < 520;
  const step = 32;
  let offset = 0;
  const layout = labels.map((name) => {
    const words = name.split(" "),
      textLines = [""];
    const maxChars = compact ? Math.floor(host.clientWidth / 7) : 27;
    for (const word of words) {
      if (textLines.at(-1) && (textLines.at(-1) + " " + word).length > maxChars)
        textLines.push(word);
      else
        textLines[textLines.length - 1] += (textLines.at(-1) ? " " : "") + word;
    }
    const values = series
      .map((s) => rows.find((r) => r.label === name && (r.series || "") === s))
      .filter(Boolean);
    const labelHeight = compact ? textLines.length * 16 + 8 : 0;
    const result = { name, textLines, values, labelHeight, offset };
    offset +=
      Math.max(textLines.length * 16, labelHeight + values.length * step) + 18;
    return result;
  });
  const height = offset + 40;
  const { svg, width } = svgFor(host, height, label),
    left = compact ? 8 : Math.min(210, width * 0.35),
    right = 76;
  const format = options.percent
    ? (v) => (v === null ? "Unavailable" : v.toFixed(1) + "%")
    : number;
  const x = d3
    .scaleLinear()
    .domain([0, options.percent ? 100 : d3.max(rows, (r) => r.value) || 1])
    .nice()
    .range([left, width - right]);
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - 26})`)
    .call(
      d3
        .axisBottom(x)
        .ticks(width < 400 ? 2 : 4)
        .tickSizeOuter(0)
        .tickFormat(d3.format("~s")),
    );
  const groups = svg
    .selectAll("g.bar-row")
    .data(layout)
    .join("g")
    .attr("class", "bar-row")
    .attr("transform", (d) => `translate(0,${d.offset + 8})`);
  groups.each(function ({ textLines, values, labelHeight }) {
    const group = d3.select(this);
    group
      .append("text")
      .attr("class", "category")
      .selectAll("tspan")
      .data(textLines)
      .join("tspan")
      .attr("x", 0)
      .attr("y", (_, i) => 12 + i * 14)
      .text((d) => d);
    for (const [slot, r] of values.entries()) {
      const s = r.series || "",
        i = series.indexOf(s);
      const mark = group
        .append("g")
        .datum(r)
        .attr("data-item", r.label + (s ? " | " + s : ""))
        .attr("data-series", s)
        .attr("transform", `translate(0,${labelHeight + slot * step + 2})`);
      mark
        .append("rect")
        .attr("class", "data-bar")
        .attr("x", left)
        .attr("width", r.value === null ? 0 : Math.max(0, x(r.value) - left))
        .attr("height", 12)
        .attr("fill", r.color || options.color || colors[i]);
      mark
        .append("text")
        .attr("x", width - 2)
        .attr("y", 11)
        .attr("text-anchor", "end")
        .text(format(r.value));
      mark
        .append("rect")
        .attr("class", "bar-hit")
        .attr("x", left)
        .attr("y", -7)
        .attr("width", width - left)
        .attr("height", 30)
        .attr("fill", "transparent");
      activate(
        mark,
        callback,
        (d) =>
          `${d.label}${s ? ", " + s : ""}: ${format(d.value)}. ${options.actionLabel || "Activate to inspect."}`,
      );
    }
  });
}
export function lines(host, datasets, label, options = {}) {
  const height = options.height || 280;
  const { svg, width } = svgFor(host, height, label),
    margin = { left: 48, right: 22, top: 32, bottom: 37 };
  const all = datasets.flatMap((s) => s.rows),
    years = all.map((r) => r.year);
  if (!all.length) {
    host.textContent = "No matching years.";
    return;
  }
  const domain = options.domain || d3.extent(years);
  // Leave 12px around endpoint markers so the first observation clears the Y axis.
  const padding =
    ((domain[1] - domain[0] || 2) * 12) /
    Math.max(1, width - margin.left - margin.right - 24);
  const x = d3
    .scaleLinear()
    .domain([domain[0] - padding, domain[1] + padding])
    .range([margin.left, width - margin.right]);
  const interior = x
    .ticks(width < 400 ? 3 : 5)
    .filter(
      (year) =>
        Number.isInteger(year) &&
        x(year) - x(domain[0]) >= 40 &&
        x(domain[1]) - x(year) >= 40,
    );
  const ticks = [...new Set([domain[0], ...interior, domain[1]])].sort(
    (a, b) => a - b,
  );
  const y = d3
    .scaleLinear()
    .domain([0, options.max || d3.max(all, (r) => r.total) || 1])
    .nice()
    .range([height - margin.bottom, margin.top]);
  svg
    .append("g")
    .attr("class", "grid")
    .attr("transform", `translate(${margin.left},0)`)
    .call(
      d3
        .axisLeft(y)
        .ticks(4)
        .tickSize(-(width - margin.left - margin.right))
        .tickFormat(""),
    );
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - margin.bottom})`)
    .call(
      d3
        .axisBottom(x)
        .tickValues(ticks)
        .tickFormat(d3.format("d"))
        .tickSizeOuter(0)
        .tickPadding(8),
    );
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(${margin.left},0)`)
    .call(
      d3
        .axisLeft(y)
        .ticks(4)
        .tickFormat(options.percent ? (v) => `${v}%` : d3.format("~s"))
        .tickSizeOuter(0),
    );
  datasets.forEach((set, i) => {
    const full = set.rows.filter((r) => !r.partial),
      boundaries =
        options.breaks === true ? [2012, 2017] : options.breaks || [],
      segments = [];
    for (const row of full) {
      if (!segments.length || boundaries.includes(row.year)) segments.push([]);
      segments.at(-1).push(row);
    }
    const line = d3
      .line()
      .defined((r) => r.total !== null)
      .x((r) => x(r.year))
      .y((r) => y(r.total));
    svg
      .selectAll(`path.series-${i}`)
      .data(segments.filter((rows) => rows.length > 1))
      .join("path")
      .attr("class", `data-line series-${i}`)
      .attr("fill", "none")
      .attr("stroke", set.color || colors[i])
      .attr("stroke-width", 2)
      .attr("stroke-dasharray", i ? "6 3" : null)
      .attr("d", line);
    for (const boundary of boundaries)
      svg
        .append("path")
        .datum(full.filter((r) => [boundary - 1, boundary].includes(r.year)))
        .attr("class", "recording-link")
        .attr("data-break-year", boundary)
        .attr("fill", "none")
        .attr("stroke", set.color || colors[i])
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "5 4")
        .attr("d", line);
    // Preserve the quiet endpoint default; individual charts can expose its marker.
    const points = svg
      .selectAll(`g.point-${i}`)
      .data(
        set.rows.filter(
          (r) =>
            r.total !== null &&
            (options.showFirstPoint ||
              options.selectLabel ||
              r.year !== domain[0] ||
              domain[0] === domain[1]),
        ),
      )
      .join("g")
      .attr("class", `point point-${i}`)
      .attr("data-year", (r) => r.year)
      .attr("data-series", set.label)
      .attr("transform", (r) => `translate(${x(r.year)},${y(r.total)})`);
    points
      .append("circle")
      .attr("r", (r) =>
        r.year === options.selectedYear ? 7 : r.partial ? 5 : 3.5,
      )
      .attr("fill", (r) => (r.partial ? "white" : set.color || colors[i]))
      .attr("stroke", set.color || colors[i]);
    points.append("circle").attr("r", 15).attr("fill", "transparent");
    points
      .filter((r) => r.partial)
      .append("text")
      .attr("class", "partial-label")
      .attr("x", -8)
      .attr("y", -20)
      .attr("text-anchor", "end")
      .text((r) => options.partialLabel || `${r.year} · partial year`);
    const first = set.rows.find(
      (row) => row.year === domain[0] && row.total !== null,
    );
    if (
      first &&
      options.showFirstValue !== false &&
      domain[0] !== domain[1] &&
      !(options.sharedBaseline && i > 0)
    ) {
      svg
        .append("text")
        .attr("class", "endpoint-value")
        .attr("x", x(first.year) + 6)
        .attr("y", Math.max(16, y(first.total) - 26))
        .attr("fill", set.color || colors[i])
        .attr("font-size", 11)
        .text(
          `${first.year}: ${options.percent ? `${first.total.toFixed(1)}%` : number(first.total)}${options.sharedBaseline ? " (both)" : ""}`,
        );
    }

    if (options.select)
      activate(
        points,
        (r) => options.select(r, set),
        (r) =>
          `${options.valueLabel ? options.valueLabel(r, set) : `${set.label}, ${r.year}: ${options.percent ? `${r.total.toFixed(1)}%` : number(r.total)}`}${r.partial ? ", partial year" : ""}. ${options.selectLabel || "Activate for context."}`,
      );
    else
      points
        .attr("role", "img")
        .attr(
          "aria-label",
          (r) =>
            `${set.label}, ${r.year}: ${options.percent ? `${r.total.toFixed(1)}%` : number(r.total)}`,
        );
  });
}

// Both sides share one linear scale. Signed labels preserve meaning without colour.
export function diverging(
  host,
  rows,
  label,
  { unit = "count", select, selected } = {},
) {
  const field = unit === "percent" ? "percent" : "difference",
    height = rows.length * 36 + 46;
  const { svg, width } = svgFor(host, height, label),
    left = width < 420 ? 57 : 90,
    right = width < 420 ? 67 : 90;
  const limit = d3.max(rows, (r) => Math.abs(r[field] ?? 0)) || 1;
  const x = d3
    .scaleLinear()
    .domain([-limit, limit])
    .nice()
    .range([left, width - right]);
  const format = (v) =>
    v === null
      ? "Unavailable"
      : `${v > 0 ? "+" : ""}${unit === "percent" ? v.toFixed(1) + "%" : number(v)}`;
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${height - 25})`)
    .call(
      d3
        .axisBottom(x)
        .ticks(width < 420 ? 3 : 5)
        .tickSizeOuter(0)
        .tickPadding(7)
        .tickFormat((v) => (unit === "percent" ? v + "%" : d3.format("~s")(v))),
    );
  svg
    .append("line")
    .attr("x1", x(0))
    .attr("x2", x(0))
    .attr("y1", 0)
    .attr("y2", height - 25)
    .attr("stroke", "#677183");
  const marks = svg
    .selectAll("g.change-row")
    .data(rows, (r) => r.label)
    .join("g")
    .attr("class", "change-row")
    .attr("data-item", (r) => r.label)
    .attr("transform", (_, i) => `translate(0,${i * 36 + 4})`);
  marks
    .append("text")
    .attr("x", 0)
    .attr("y", 19)
    .text((r) =>
      width < 420 && MONTH_NAMES.has(r.label) ? r.label.slice(0, 3) : r.label,
    );
  marks
    .append("rect")
    .attr("x", (r) => x(Math.min(0, r[field] ?? 0)))
    .attr("width", (r) => Math.abs(x(r[field] ?? 0) - x(0)))
    .attr("y", 5)
    .attr("height", 22)
    .attr("fill", (r) => (r[field] > 0 ? colors[1] : colors[0]))
    .attr("stroke", (r) => (r.label === selected ? "#131b27" : "none"))
    .attr("stroke-width", 2);
  marks
    .append("text")
    .attr("x", width - 2)
    .attr("y", 20)
    .attr("text-anchor", "end")
    .text((r) => format(r[field]));
  marks
    .append("rect")
    .attr("x", 0)
    .attr("width", width)
    .attr("height", 32)
    .attr("fill", "transparent");
  activate(
    marks,
    select,
    (r) =>
      `${r.label}: ${number(r.before)} baseline, ${number(r.after)} comparison; change ${format(r[field])}. Activate to inspect.`,
  );
}
const MONTH_NAMES = new Set([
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
]);
