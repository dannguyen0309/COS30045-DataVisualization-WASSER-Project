// GenAI-assisted. Direct D3 marks; shared tooltips read complete accessible labels.
import * as d3 from "d3";
import { number } from "./charts.js";
import { YEARS, AGES, GROUPS } from "./road-story-data.js";

const pct = (n) => (n === null ? "No data" : `${n.toFixed(1)}%`);
function cellTextColor(fill) {
  const { r, g, b } = d3.rgb(fill);
  const linear = [r, g, b]
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const luminance =
    linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  return luminance > 0.179 ? "#000" : "#fff";
}
function frame(host, height, title, minimum = 280) {
  host.replaceChildren();
  const width = Math.max(minimum, host.clientWidth);
  const svg = d3
    .select(host)
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("role", "group")
    .attr("aria-label", title);
  svg.append("title").text(title);
  return { svg, width };
}
function hit(mark, label, select) {
  mark
    .attr("role", "button")
    .attr("tabindex", 0)
    .attr("aria-label", label)
    .on("click", (_, d) => select(d))
    .on("keydown", (e, d) => {
      if (["Enter", " "].includes(e.key)) {
        e.preventDefault();
        select(d);
      }
    });
}
export function countDumbbell(
  host,
  rows,
  title,
  {
    baseline,
    comparison,
    select,
    selected,
    compactLabels = true,
    showChange = false,
  },
) {
  const { svg, width } = frame(host, rows.length * 36 + 80, title);
  const left = width < 420 ? 46 : 82,
    bottom = rows.length * 36 + 30;
  const x = d3
    .scaleLinear()
    .domain([0, d3.max(rows, (r) => Math.max(r.before, r.after)) || 1])
    .nice()
    .range([left, width - (showChange ? 58 : 22)]);
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${bottom})`)
    .call(
      d3
        .axisBottom(x)
        .ticks(width < 420 ? 3 : 5)
        .tickSizeOuter(0)
        .tickFormat(d3.format("~s")),
    );
  svg
    .append("text")
    .attr("x", left)
    .attr("y", bottom + 39)
    .text("Hospitalisations");
  const marks = svg
    .selectAll("g.month-pair")
    .data(rows)
    .join("g")
    .attr("class", "month-pair")
    .attr("data-item", (r) => r.label)
    .attr("transform", (_, i) => `translate(0,${i * 36 + 20})`);
  marks
    .append("text")
    .attr("x", 0)
    .attr("y", 5)
    .text((r) =>
      compactLabels && width < 420 ? r.label.slice(0, 3) : r.label,
    );
  marks
    .append("line")
    .attr("x1", (r) => x(r.before))
    .attr("x2", (r) => x(r.after))
    .attr("y1", 0)
    .attr("y2", 0)
    .attr("stroke", "#929aa7")
    .attr("stroke-width", 2);
  marks
    .append("circle")
    .attr("class", "month-before")
    .attr("cx", (r) => x(r.before))
    .attr("r", 6)
    .attr("fill", "#f6f7f9")
    .attr("stroke", "#3454d1")
    .attr("stroke-width", 2);
  marks
    .append("rect")
    .attr("class", "month-after")
    .attr("x", (r) => x(r.after) - 3.5)
    .attr("y", -3.5)
    .attr("width", 7)
    .attr("height", 7)
    .attr("fill", "#08756e");
  marks
    .append("rect")
    .attr("x", 0)
    .attr("y", -15)
    .attr("width", width)
    .attr("height", 30)
    .attr("fill", "transparent")
    .attr("stroke", (r) => (r.label === selected ? "#677183" : "none"))
    .attr("stroke-dasharray", "3 3");
  if (showChange)
    marks
      .append("text")
      .attr("class", "change-label")
      .attr("x", width - 2)
      .attr("y", 5)
      .attr("text-anchor", "end")
      .text((r) => `${r.difference > 0 ? "+" : ""}${number(r.difference)}`);
  hit(
    marks,
    (r) =>
      `${r.label}: ${baseline} baseline ${number(r.before)}; ${comparison} comparison ${number(r.after)} hospitalisations. Change ${r.difference > 0 ? "+" : ""}${number(r.difference)} (${r.percent === null ? "No data" : r.percent.toFixed(2) + "%"}). Activate to inspect.`,
    select,
  );
}
export { countDumbbell as monthlyDumbbell };
export function stacked(host, rows, title, select, selectedYear) {
  const { svg, width } = frame(host, 340, title, 540);
  const x = d3
    .scaleBand()
    .domain(YEARS)
    .range([52, width - 12])
    .padding(0.24);
  const y = d3
    .scaleLinear()
    .domain([0, d3.max(rows, (r) => r.driver + r.passenger + r.unknown)])
    .nice()
    .range([290, 35]);
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", "translate(52,0)")
    .call(d3.axisLeft(y).ticks(4).tickFormat(d3.format("~s")));
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0,290)")
    .call(d3.axisBottom(x).tickFormat((v) => String(v).slice(2)));
  const keys = ["driver", "passenger", "unknown"],
    names = ["Driver", "Passenger", "Unknown position"],
    colors = [GROUPS.car.color, "#08756e", "#677183"];
  d3.stack()
    .keys(keys)(rows)
    .forEach((layer, i) => {
      const bars = svg
        .append("g")
        .attr("fill", colors[i])
        .selectAll("rect")
        .data(layer)
        .join("rect")
        .attr("data-year", (d) => d.data.year)
        .attr("data-series", names[i])
        .attr("x", (d) => x(d.data.year))
        .attr("y", (d) => y(d[1]))
        .attr("width", x.bandwidth())
        .attr("height", (d) => y(d[0]) - y(d[1]))
        .attr("stroke", (d) =>
          d.data.year === selectedYear ? "#172231" : "none",
        )
        .attr("stroke-width", 1.5);
      hit(
        bars,
        (d) =>
          `${d.data.year}, ${names[i]}: ${number(d.data[keys[i]])} hospitalisations. Activate to compare ages in this year.`,
        (d) => select(d.data.year),
      );
    });
  svg.append("text").attr("x", 52).attr("y", 15).text("Hospitalisations");
  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", 329)
    .attr("text-anchor", "middle")
    .text("Calendar year (2011–2021)");
}
export function dumbbell(host, driver, passenger, title, select) {
  const { svg, width } = frame(host, 370, title);
  const max = Math.max(
    ...driver.map((r) => r.value || 0),
    ...passenger.map((r) => r.value || 0),
  );
  const x = d3
    .scaleLinear()
    .domain([0, Math.ceil(max / 10) * 10 || 10])
    .range([56, width - 42]);
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0,326)")
    .call(
      d3
        .axisBottom(x)
        .ticks(4)
        .tickFormat((v) => v + "%"),
    );
  AGES.forEach((age, i) => {
    const y = 27 + i * 43,
      a = driver[i],
      b = passenger[i];
    svg
      .append("text")
      .attr("x", 0)
      .attr("y", y + 5)
      .text(age);
    if (a.value !== null && b.value !== null)
      svg
        .append("line")
        .attr("x1", x(a.value))
        .attr("x2", x(b.value))
        .attr("y1", y)
        .attr("y2", y)
        .attr("stroke", "#a8afba")
        .attr("stroke-width", 2);
    [a, b].forEach((r, j) => {
      if (r.value === null) return;
      const mark = svg
        .append("g")
        .datum(r)
        .attr("data-item", `${r.age} | ${r.user}`);
      if (j)
        mark
          .append("rect")
          .attr("x", x(r.value) - 5)
          .attr("y", y - 5)
          .attr("width", 10)
          .attr("height", 10)
          .attr("fill", "#08756e");
      else
        mark
          .append("circle")
          .attr("cx", x(r.value))
          .attr("cy", y)
          .attr("r", 5)
          .attr("fill", GROUPS.car.color);
      mark
        .append("circle")
        .attr("cx", x(r.value))
        .attr("cy", y)
        .attr("r", 16)
        .attr("fill", "transparent");
      hit(
        mark,
        `${age}, ${r.user}: ${number(r.total)} / ${number(r.denominator)} hospitalisations = ${pct(r.value)} within this role. Activate for details.`,
        select,
      );
    });
  });
  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", 365)
    .attr("text-anchor", "middle")
    .text("Share within each role (%)");
}
export function dots(host, rows, reference, title, select) {
  const { svg, width } = frame(host, 370, title);
  const x = d3
    .scaleLinear()
    .domain([0, 100])
    .range([56, width - 36]);
  svg
    .append("g")
    .attr("class", "axis")
    .attr("transform", "translate(0,326)")
    .call(
      d3
        .axisBottom(x)
        .ticks(4)
        .tickFormat((v) => v + "%"),
    );
  if (reference !== null)
    svg
      .append("line")
      .attr("x1", x(reference))
      .attr("x2", x(reference))
      .attr("y1", 10)
      .attr("y2", 308)
      .attr("stroke", GROUPS.motorcyclist.color)
      .attr("stroke-dasharray", "5 4");
  rows.forEach((r, i) => {
    const y = 27 + i * 43;
    svg
      .append("text")
      .attr("x", 0)
      .attr("y", y + 5)
      .text(r.age);
    if (r.value === null) {
      svg
        .append("text")
        .attr("x", 60)
        .attr("y", y + 5)
        .text("No data");
      return;
    }
    const mark = svg.append("g").datum(r).attr("data-item", r.age);
    mark
      .append("circle")
      .attr("cx", x(r.value))
      .attr("cy", y)
      .attr("r", 6)
      .attr("fill", GROUPS.motorcyclist.color);
    mark
      .append("circle")
      .attr("cx", x(r.value))
      .attr("cy", y)
      .attr("r", 16)
      .attr("fill", "transparent");
    hit(
      mark,
      `${r.age}: ${number(r.total)} / ${number(r.denominator)} motorcycle hospitalisations = ${pct(r.value)}. All-age reference: ${pct(reference)}. Activate for details.`,
      select,
    );
  });
  svg
    .append("text")
    .attr("x", width / 2)
    .attr("y", 365)
    .attr("text-anchor", "middle")
    .text("Share within each age group (%)");
}
export function pedestrianHeat(host, rows, summary, metric, title, select) {
  const { svg, width } = frame(host, 440, title, 740),
    left = 58,
    summaryWidth = 100,
    gap = 16;
  const cell = (width - left - summaryWidth - gap - 8) / YEARS.length;
  const max = d3.max(rows, (r) => r.value) || 1;
  const color = d3
    .scaleSequential(d3.interpolateRgb("#f5e8de", GROUPS.pedestrian.color))
    .domain([0, max]);
  const format = (v) =>
    v === null ? "No data" : metric === "days" ? v.toFixed(1) : number(v);
  svg
    .append("text")
    .attr("x", left)
    .attr("y", 17)
    .text(metric === "days" ? "Average bed days per case" : "Hospitalisations");
  const defs = svg.append("defs");
  const gradient = defs.append("linearGradient").attr("id", "ped-heat-key");
  gradient.append("stop").attr("offset", "0%").attr("stop-color", color(0));
  gradient.append("stop").attr("offset", "100%").attr("stop-color", color(max));
  svg
    .append("rect")
    .attr("x", left)
    .attr("y", 28)
    .attr("width", 130)
    .attr("height", 10)
    .attr("fill", "url(#ped-heat-key)");
  svg
    .append("text")
    .attr("x", left)
    .attr("y", 55)
    .attr("font-size", 11)
    .text(
      `0 — ${format(max)}${metric === "days" ? " days" : " hospitalisations"} (year cells)`,
    );
  YEARS.forEach((y, j) =>
    svg
      .append("text")
      .attr("x", left + (j + 0.5) * cell)
      .attr("y", 79)
      .attr("text-anchor", "middle")
      .attr("font-size", 11)
      .text(String(y).slice(2)),
  );
  const sx = left + YEARS.length * cell + gap;
  svg
    .append("text")
    .attr("x", sx + summaryWidth / 2)
    .attr("y", 64)
    .attr("text-anchor", "middle")
    .attr("font-size", 11)
    .text("2011–21");
  svg
    .append("text")
    .attr("x", sx + summaryWidth / 2)
    .attr("y", 79)
    .attr("text-anchor", "middle")
    .attr("font-size", 11)
    .text(metric === "days" ? "Weighted mean" : "Total");
  AGES.forEach((age, i) => {
    const y = 90 + i * 45;
    svg
      .append("text")
      .attr("x", 0)
      .attr("y", y + 26)
      .text(age);
    [...YEARS, "All years"].forEach((year, j) => {
      const r = (j === YEARS.length ? summary : rows).find(
        (r) => r.age === age && (j === YEARS.length || r.year === year),
      );
      const px = j === YEARS.length ? sx : left + j * cell,
        w = j === YEARS.length ? summaryWidth : cell - 2;
      const mark = svg
        .append("g")
        .datum(r)
        .attr("data-cell", `${age}|${year}`)
        .attr(
          "data-item",
          `${age} | ${year === "All years" ? "2011–2021" : year}`,
        );
      const fill =
        j === YEARS.length
          ? "#eef0f3"
          : r.value === null
            ? "#ddd"
            : color(r.value);
      mark
        .append("rect")
        .attr("x", px)
        .attr("y", y)
        .attr("width", w)
        .attr("height", 42)
        .attr("fill", fill);
      mark
        .append("text")
        .attr("x", px + w / 2)
        .attr("y", y + 26)
        .attr("text-anchor", "middle")
        .attr("font-size", 11)
        .style("fill", cellTextColor(fill))
        .text(format(r.value));
      hit(
        mark,
        `${age}, ${year}: ${format(r.value)} ${metric === "days" ? "average bed days per case" : "hospitalisations"}; ${number(r.total)} hospitalisations; ${number(r.numerator)} bed days excluding deaths in care. Activate for details.`,
        select,
      );
    });
  });
  svg
    .append("text")
    .attr("x", left)
    .attr("y", 431)
    .attr("font-size", 11)
    .text(
      "Year labels: 11 = 2011. Summary is separate from the yearly colour scale.",
    );
  const cells = svg
    .selectAll("[data-cell]")
    .attr("tabindex", (_, i) => (i === 0 ? 0 : -1));
  cells.on("focus", function () {
    cells.attr("tabindex", -1);
    d3.select(this).attr("tabindex", 0);
  });
  cells.on("keydown.grid", function (e) {
    const shifts = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: 12,
      ArrowUp: -12,
      Home: -999,
      End: 999,
    };
    if (!(e.key in shifts)) return;
    e.preventDefault();
    const nodes = cells.nodes(),
      at = nodes.indexOf(this),
      next = Math.max(0, Math.min(nodes.length - 1, at + shifts[e.key]));
    nodes[next].focus();
  });
}
