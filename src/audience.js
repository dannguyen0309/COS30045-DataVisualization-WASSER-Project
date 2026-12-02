// GenAI-assisted. Prompt: goal-based reading paths with shared facts and safe storage.
import { escape } from "./charts.js";

export const AUDIENCES = {
  community: {
    label: "Community",
    preview: "Follow the story, then explore people and places.",
    goal: "Understand the story",
    description:
      "Read the national pattern, then explore a group or place that interests you.",
    steps: [
      "Start with the annual trend.",
      "Look inside 2020 and compare places.",
      "Check what the counts can and cannot tell you.",
    ],
    links: [
      ["Read the story", "story", "trend"],
      ["Explore road users", "explore", "national"],
      ["Understand the measure", "methods", "measure"],
    ],
  },
  analysts: {
    label: "Analysts",
    preview: "Compare values, calculations and original sources.",
    goal: "Explore and verify the data",
    description:
      "Compare supported groups, inspect denominators and reproduce the displayed calculations.",
    steps: [
      "Choose a supported comparison in Explore.",
      "Open Read the data and inspect the native CSV.",
      "Check definitions, recording breaks and publication versions.",
    ],
    links: [
      ["Explore the data", "explore", "national"],
      ["Inspect data provenance", "methods", "provenance"],
      ["Compare publications", "methods", "versions"],
    ],
  },
  government: {
    label: "Government",
    preview: "Investigate road users and inspect published action evidence.",
    goal: "Connect findings with evidence",
    description:
      "Investigate road-user patterns, compare places and distinguish published action evidence from local effectiveness.",
    steps: [
      "Follow a road-user story and inspect its action evidence.",
      "Inspect the geographic and measurement limits.",
      "Read published options and the evidence needed for local assessment.",
    ],
    links: [
      ["Compare places", "story", "states"],
      ["Inspect a jurisdiction", "explore", "states"],
      ["Review action evidence", "methods", "research"],
    ],
  },
};

export function audiencePreference(storage) {
  try {
    const value = storage.getItem("wasser-audience-v1");
    return value === "skip" || Object.hasOwn(AUDIENCES, value) ? value : null;
  } catch {
    return null;
  }
}

export function audienceRoute(mode, destination = 0) {
  const entry = Object.hasOwn(AUDIENCES, mode)
    ? AUDIENCES[mode]
    : AUDIENCES.community;
  const [, view, section] = entry.links[destination] || entry.links[0];
  return {
    mode: Object.hasOwn(AUDIENCES, mode) ? mode : "community",
    view,
    chapter: view === "story" ? section : "",
    methodSection: view === "methods" ? section : "",
    ...(view === "explore" ? { screen: section } : {}),
    context: "",
    item: "",
  };
}

export function audienceGuide(mode) {
  const entry = Object.hasOwn(AUDIENCES, mode)
    ? AUDIENCES[mode]
    : AUDIENCES.community;
  return `<details class="audience-path" id="reading-path"><summary><h2 id="reading-path-title">${escape(entry.goal)}</h2><span>Your three-step reading guide</span></summary><div class="audience-path-body"><div><p>${escape(entry.description)}</p><ol>${entry.steps.map((step) => `<li>${escape(step)}</li>`).join("")}</ol></div><nav aria-label="Suggested reading path">${entry.links.map(([label], index) => `<button class="text-button" data-reading-path="${index}">${escape(label)}</button>`).join("")}</nav></div></details>`;
}
