// GenAI-assisted. Pure aggregations preserve the joint table and each denominator.
export const YEARS = Array.from({ length: 11 }, (_, i) => 2011 + i);
export const AGES = ["0-7", "8-16", "17-25", "26-39", "40-64", "65-74", "75+"];
export const GROUPS = {
  car: {
    label: "Car occupants",
    users: ["Car driver", "Car passenger", "Car unknown position"],
    color: "#3454d1",
  },
  cyclist: {
    label: "Pedal cyclists",
    users: ["Pedal cyclist"],
    color: "#08756e",
  },
  motorcyclist: {
    label: "Motorcyclists",
    users: ["Motorcyclist"],
    color: "#78528b",
  },
  pedestrian: { label: "Pedestrians", users: ["Pedestrian"], color: "#a24d30" },
};
export const COUNTERPARTIES = [
  "Non-collision transport accident",
  "Car, pick-up truck or van",
  "Fixed or stationary object",
  "2- or 3- wheeled motor vehicle",
  "Heavy transport vehicle or bus",
  "Other and unspecified transport accidents",
  "Pedal cycle",
  "Pedestrian or animal",
  "Other non-motor vehicle",
  "Train",
];
export const sum = (rows) => rows.reduce((n, r) => n + r.total, 0);
export const share = (n, denominator) =>
  denominator > 0 ? (100 * n) / denominator : null;
export const changePercent = (before, after) =>
  before > 0 ? (100 * (after - before)) / before : null;
export function subset(data, filters = {}) {
  return data.rows.filter((r) =>
    Object.entries(filters).every(([key, value]) =>
      Array.isArray(value) ? value.includes(r[key]) : r[key] === value,
    ),
  );
}
export const count = (data, filters = {}) => sum(subset(data, filters));
export function trend(data, users) {
  return YEARS.map((year) => ({
    year,
    total: count(data, { year, ...(users ? { user: users } : {}) }),
  }));
}
export function ageProfile(data, year, user) {
  const denominator = count(data, { year, user });
  return AGES.map((age) => {
    const total = count(data, { year, user, age });
    return { age, user, total, denominator, value: share(total, denominator) };
  });
}
export function motorcycleProfile(data, year, counterparty) {
  return AGES.map((age) => {
    const denominator = count(data, { year, user: "Motorcyclist", age });
    const total = count(data, {
      year,
      user: "Motorcyclist",
      age,
      counterparty,
    });
    return { age, total, denominator, value: share(total, denominator) };
  });
}
export function bedSummary(rows) {
  const total = sum(rows);
  const numerator = rows.reduce((n, r) => n + r.bedDays - r.diedBedDays, 0);
  return { total, numerator, value: total > 0 ? numerator / total : null };
}
export function validateStoryData(data, analysis) {
  if (
    !data ||
    !Array.isArray(data.rows) ||
    !Array.isArray(data.beds) ||
    data.years?.join() !== YEARS.join()
  )
    throw Error("Road story data is unavailable.");
  const keys = new Set();
  for (const r of data.rows) {
    const key = JSON.stringify([r.year, r.user, r.age, r.counterparty]);
    if (
      !YEARS.includes(r.year) ||
      typeof r.user !== "string" ||
      !r.user ||
      ![...AGES, "Missing"].includes(r.age) ||
      typeof r.counterparty !== "string" ||
      !r.counterparty ||
      !Number.isInteger(r.total) ||
      r.total < 0 ||
      keys.has(key)
    )
      throw Error("Road story counts failed validation.");
    keys.add(key);
  }
  for (const r of analysis.series.school)
    if (count(data, { year: r.year }) !== r.total)
      throw Error("Road story annual totals do not reconcile.");
  for (const r of analysis.nationalBreakdowns["road-user"])
    if (count(data, { year: r.year, user: r.group }) !== r.total)
      throw Error("Road-user totals do not reconcile.");
  const bedKeys = new Set();
  for (const r of data.beds) {
    const key = `${r.year}|${r.age}`;
    if (
      !YEARS.includes(r.year) ||
      !AGES.includes(r.age) ||
      bedKeys.has(key) ||
      ![r.total, r.bedDays, r.diedBedDays].every(
        (v) => Number.isInteger(v) && v >= 0,
      ) ||
      r.bedDays < r.diedBedDays ||
      r.total !== count(data, { year: r.year, age: r.age, user: "Pedestrian" })
    )
      throw Error("Pedestrian bed days failed validation.");
    bedKeys.add(key);
  }
  if (bedKeys.size !== YEARS.length * AGES.length)
    throw Error("Pedestrian years or ages are missing.");
  return data;
}
