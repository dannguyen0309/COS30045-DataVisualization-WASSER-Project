// GenAI-assisted. Accessible D3 multivariate charts, reusing WASSER's palette.
import * as d3 from "d3";
import { colors, number } from "./charts.js";
const ageOrder = [
  "0-7",
  "8-16",
  "17-25",
  "26-39",
  "40-64",
  "65-74",
  "75+",
  "Missing",
];
export const ageSort = (a, b) =>
  (ageOrder.includes(a) ? ageOrder.indexOf(a) : 99) -
    (ageOrder.includes(b) ? ageOrder.indexOf(b) : 99) || a.localeCompare(b);
function frame(host, height, label, minWidth = 280) {
  host.replaceChildren();
  const width = Math.max(minWidth, host.clientWidth);
  const svg = d3
    .select(host)
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "group")
    .attr("aria-label", label);
  svg.append("title").text(label);
  return { svg, width };
}
function hit(mark, label, click) {
  mark
    .attr("tabindex", 0)
    .attr("role", "button")
    .attr("aria-label", label)
    .on("click", click)
    .on("keydown", (e) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        click();
      }
    });
}
export function pyramid(host, rows, label, select, selectedAge = "All") {
  const ages = [...new Set(rows.map((r) => r.label))].sort(ageSort).reverse();
  const sexes = ["Male", "Female"];
  const h = ages.length * 38 + 65;
  const { svg, width } = frame(host, h, label);
  const center = width / 2,
    gap = width < 400 ? 35 : 48,
    span = center - gap - 12;
  const max =
    d3.max(
      rows.filter((r) => sexes.includes(r.series)),
      (r) => r.value,
    ) || 1;
  const x = d3.scaleLinear().domain([0, max]).nice().range([0, span]);
  svg
    .append("text")
    .attr("x", center - gap - span / 2)
    .attr("y", 17)
    .attr("text-anchor", "middle")
    .attr("fill", colors[0])
    .text("Male");
  svg
    .append("text")
    .attr("x", center + gap + span / 2)
    .attr("y", 17)
    .attr("text-anchor", "middle")
    .attr("fill", colors[1])
    .text("Female");
  ages.forEach((age, i) => {
    const y = 30 + i * 38;
    svg
      .append("text")
      .attr("x", center)
      .attr("y", y + 17)
      .attr("text-anchor", "middle")
      .attr("class", "category")
      .text(age);
    sexes.forEach((sex, j) => {
      const row = rows.find((r) => r.label === age && r.series === sex);
      if (!row) return;
      const w = x(row.value),
        base = center + (j ? gap : -gap);
      const g = svg.append("g").attr("data-item", `${age} | ${sex}`);
      g.append("rect")
        .attr("x", j ? base : base - w)
        .attr("y", y)
        .attr("width", w)
        .attr("height", 22)
        .attr("fill", colors[j])
        .attr(
          "opacity",
          selectedAge === "All" || age === selectedAge ? 1 : 0.45,
        );
      g.attr("aria-pressed", String(age === selectedAge));
      g.append("rect")
        .attr("x", j ? base : base - span)
        .attr("y", y)
        .attr("width", span)
        .attr("height", 28)
        .attr("fill", "transparent");
      hit(
        g,
        `${age}, ${sex}: ${number(row.value)} hospitalisations. Activate to select age for the following charts.`,
        () => select(row),
      );
    });
  });
  const bottom = h - 24;
  for (const side of [-1, 1]) {
    const base = center + side * gap;
    const scale = d3
      .scaleLinear()
      .domain([0, x.domain()[1]])
      .range([base, base + side * span]);
    svg
      .append("g")
      .attr("class", "axis")
      .attr("transform", `translate(0,${bottom})`)
      .call(
        d3
          .axisBottom(scale)
          .ticks(3)
          .tickSizeOuter(0)
          .tickFormat(d3.format("~s")),
      );
  }
}
export function heatmap(
  host,
  rows,
  label,
  select,
  percent = false,
  selection = {},
) {
  const groups = [...new Set(rows.map((r) => r.label))],
    years = [...new Set(rows.map((r) => r.series))];
  const cellH = 52,
    h = groups.length * cellH + 85;
  const left = 156;
  const { svg, width } = frame(host, h, label, left + years.length * 62 + 12);
  host.classList.toggle("heatmap-scroll", width > host.clientWidth + 1);
  // Keep labels at their actual size; narrow screens scroll only this chart.
  svg.style("width", `${width}px`).style("max-width", "none");
  const w = (width - left - 12) / years.length;
  const max = d3.max(rows, (r) => Math.abs(r.value)) || 1;
  const fill = percent
    ? d3
        .scaleLinear()
        .domain([-max, 0, max])
        .range(["#a34f42", "#f2f4f7", "#08756e"])
    : d3.scaleLinear().domain([0, max]).range(["#eef1f9", "#3454d1"]);
  years.forEach((year, i) => {
    if (w >= 34 || i === 0 || i === years.length - 1 || i % 2 === 0)
      svg
        .append("text")
        .attr("x", left + (i + 0.5) * w)
        .attr("y", 18)
        .attr("text-anchor", "middle")
        .attr("font-size", 12)
        .text(year);
  });
  groups.forEach((group, i) => {
    const y = 29 + i * cellH;
    const words = group.split(" "),
      parts = [""];
    for (const word of words) {
      if (
        (parts.at(-1) + " " + word).length >
          Math.max(10, Math.floor(left / 7)) &&
        parts.at(-1)
      )
        parts.push(word);
      else parts[parts.length - 1] += (parts.at(-1) ? " " : "") + word;
    }
    const t = svg.append("text").attr("class", "category");
    parts.forEach((p, k) =>
      t
        .append("tspan")
        .attr("x", 0)
        .attr("y", y + 13 + k * 13)
        .text(p),
    );
    years.forEach((year, j) => {
      const r = rows.find((r) => r.label === group && r.series === year);
      if (!r) return;
      const g = svg.append("g").attr("data-item", `${group} | ${year}`);
      g.append("rect")
        .attr("x", left + j * w + 3)
        .attr("y", y)
        .attr("width", Math.max(1, w - 6))
        .attr("height", cellH - 6)
        .attr("rx", 2)
        .attr("fill", r.value === null ? "#ddd" : fill(r.value))
        .attr(
          "stroke",
          selection.group === group && String(selection.year) === year
            ? "#172231"
            : "none",
        )
        .attr("stroke-width", 3);
      g.attr(
        "aria-pressed",
        String(selection.group === group && String(selection.year) === year),
      );
      if (w >= 48)
        g.append("text")
          .attr("x", left + (j + 0.5) * w)
          .attr("y", y + 26)
          .attr("text-anchor", "middle")
          .attr("font-size", 12)
          .style("font-variant-numeric", "tabular-nums")
          .style("fill", () => {
            const c = d3.rgb(r.value === null ? "#ddd" : fill(r.value));
            const linear = [c.r, c.g, c.b]
              .map((v) => v / 255)
              .map((v) =>
                v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
              );
            return linear[0] * 0.2126 +
              linear[1] * 0.7152 +
              linear[2] * 0.0722 >
              0.179
              ? "#000"
              : "#fff";
          })
          .text(
            r.value === null
              ? "N/A"
              : percent
                ? `${r.value.toFixed(0)}%`
                : number(r.value),
          );
      hit(
        g,
        `${group}, ${year}: ${r.value === null ? "Unavailable" : percent ? r.value.toFixed(1) + "%" : number(r.value)}. Activate to select group and year.`,
        () => select(r),
      );
    });
  });
  const ly = h - 20;
  svg
    .append("text")
    .attr("y", ly)
    .attr("font-size", 10)
    .text(percent ? "Decrease" : "Lower");
  for (let i = 0; i < 6; i++)
    svg
      .append("rect")
      .attr("x", left + (i * (width - left - 60)) / 6)
      .attr("y", ly - 10)
      .attr("width", (width - left - 60) / 6 + 1)
      .attr("height", 10)
      .attr("fill", fill(percent ? -max + (i * 2 * max) / 5 : (i * max) / 5));
  svg
    .append("text")
    .attr("x", width - 3)
    .attr("y", ly)
    .attr("text-anchor", "end")
    .attr("font-size", 10)
    .text(percent ? "Increase" : "Higher");
  const format = (v) => (percent ? v.toFixed(0) + "%" : number(v));
  for (const [f, v] of [
    [0, percent ? -max : 0],
    [0.5, percent ? 0 : max / 2],
    [1, max],
  ])
    svg
      .append("text")
      .attr("x", left + f * (width - left - 60))
      .attr("y", ly + 13)
      .attr("text-anchor", f === 0 ? "start" : f === 1 ? "end" : "middle")
      .attr("font-size", 10)
      .text(format(v));
}
