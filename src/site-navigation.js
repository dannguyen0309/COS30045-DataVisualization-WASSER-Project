// GenAI-assisted. One global navigation, scoped sibling tabs, and a short reading index.
import { escape } from "./charts.js";
import { GROUPS } from "./road-story-data.js";

export const ROAD_ORDER = ["car", "cyclist", "motorcyclist", "pedestrian"];
export const ROAD_DESCRIPTIONS = {
  car: "Drivers, passengers and age",
  cyclist: "An increase beneath the national fall",
  motorcyclist: "Incidents and the people involved",
  pedestrian: "Hospitalisations and hospital stays",
};
export function roadIcon(view) {
  if (!ROAD_ORDER.includes(view)) return "";
  // Local UIcons Regular Rounded assets; visible attribution lives in the footer.
  return `<svg class="road-icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><use href="/media/flaticon-${view}.svg#icon"/></svg>`;
}
const chevron =
  '<svg width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 6 5 5 5-5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';

export function siteHeader() {
  return `<header class="site-header"><a class="brand" href="#view=story" data-view="story" aria-label="WASSER home"><span>WASSER<span class="brand-period">.</span></span><span class="brand-caption">Australian road injury<br>2011–2021</span></a><button id="mobile-menu-toggle" class="mobile-menu-toggle" type="button" aria-expanded="false" aria-controls="primary-nav"><span class="menu-glyph" aria-hidden="true"></span><span>Menu</span></button><nav id="primary-nav" aria-label="Main navigation"><button data-view="story">The story</button><details id="road-menu"><summary id="road-menu-toggle">Road users ${chevron}</summary><div class="road-menu-list"><p class="nav-eyebrow">Four groups. Different stories.</p>${ROAD_ORDER.map((view) => `<a href="#view=${view}" data-view="${view}" style="--road-color:${GROUPS[view].color}">${roadIcon(view)}<span><strong>${GROUPS[view].label}</strong><small>${ROAD_DESCRIPTIONS[view]}</small></span><span aria-hidden="true">↗</span></a>`).join("")}</div></details><button data-view="explore">Explore data</button><button data-view="methods">Sources & methods</button><button id="audience-help" aria-haspopup="dialog">Choose your perspective</button></nav></header><nav class="road-story-tabs" aria-label="Road-user stories" hidden><span class="road-tabs-label">Road-user stories</span>${ROAD_ORDER.map((view) => `<a href="#view=${view}" data-view="${view}" style="--road-color:${GROUPS[view].color}">${roadIcon(view)}<span>${GROUPS[view].label}</span></a>`).join("")}</nav>`;
}
export const EXPLORE_GROUPS = [
  [
    "The national picture",
    [
      ["national", "National patterns"],
      ["states", "States & Territories"],
      ["first", "First Nations"],
    ],
  ],
  ["Compare groups", [["vehicle-groups", "Compare motor-vehicle groups"]]],
  ["Separate case study", [["victoria", "Victoria case study"]]],
];
export function exploreNavigation() {
  const labels = {
    national: "National",
    states: "States & territories",
    first: "First Nations",
    "vehicle-groups": "Motor vehicles",
    victoria: "Victoria",
  };
  return `<label class="explore-mobile-picker" for="explore-topic">Explore topic<select id="explore-topic" data-explore-screen><option value="pedestrian-detail" hidden>Pedestrian: extra detail</option>${EXPLORE_GROUPS.map(([group, items]) => `<optgroup label="${group}">${items.map(([id, label]) => `<option value="${id}">${label}</option>`).join("")}</optgroup>`).join("")}</select></label><nav class="explore-nav" aria-label="Explore topics"><div class="explore-topic-switcher" role="group" aria-label="Explore data views">${EXPLORE_GROUPS.flatMap(
    ([, items]) => items,
  )
    .map(
      ([id, name]) =>
        `<button data-screen="${id}" title="${escape(name)}">${labels[id]}${id === "victoria" ? '<small class="source-badge">Police data</small>' : ""}</button>`,
    )
    .join("")}</div></nav>`;
}
export function vehicleExploreNavigation(screen) {
  return `<nav class="explore-subnav" aria-label="Motor-vehicle comparisons">${[
    ["vehicle-groups", "Compare groups"],
    ["vehicle-residence", "Residential remoteness"],
  ]
    .map(
      ([id, label]) =>
        `<button data-screen="${id}" aria-current="${screen === id ? "page" : "false"}">${label}</button>`,
    )
    .join("")}</nav>`;
}
let navigationOrigin;
export function openRoadNavigation(invoker) {
  navigationOrigin = invoker;
  const mobile = matchMedia("(max-width:900px)").matches;
  if (mobile) {
    document.querySelector(".site-header").classList.add("menu-open");
    document
      .getElementById("mobile-menu-toggle")
      .setAttribute("aria-expanded", "true");
  }
  const menu = document.getElementById("road-menu");
  menu.open = true;
  menu.querySelector("a").focus({ preventScroll: true });
}
export function closeSiteNavigation(restoreFocus = false) {
  const header = document.querySelector(".site-header");
  const mobileOpen = header?.classList.contains("menu-open");
  const roadMenu = document.getElementById("road-menu");
  const roadOpen = roadMenu?.open;
  header?.classList.remove("menu-open");
  document
    .getElementById("mobile-menu-toggle")
    ?.setAttribute("aria-expanded", "false");
  if (roadMenu) roadMenu.open = false;
  if (restoreFocus && navigationOrigin?.isConnected)
    navigationOrigin.focus({ preventScroll: true });
  else if (restoreFocus)
    document
      .getElementById(
        mobileOpen ? "mobile-menu-toggle" : roadOpen ? "road-menu-toggle" : "",
      )
      ?.focus();
  navigationOrigin = null;
}
export function initSiteNavigation() {
  const header = document.querySelector(".site-header");
  const toggle = document.getElementById("mobile-menu-toggle");
  toggle.addEventListener("click", () =>
    toggle.setAttribute(
      "aria-expanded",
      String(header.classList.toggle("menu-open")),
    ),
  );
  document.addEventListener("click", (e) => {
    const invoker = e.target.closest("[data-choose-road-user]");
    if (invoker) openRoadNavigation(invoker);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!header.contains(e.target)) closeSiteNavigation();
  });
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "Escape" &&
      !document.querySelector("dialog[open]") &&
      (header.classList.contains("menu-open") ||
        document.getElementById("road-menu").open)
    ) {
      e.preventDefault();
      closeSiteNavigation(true);
    }
  });
  matchMedia("(min-width:901px)").addEventListener("change", () =>
    closeSiteNavigation(),
  );
}

let chapterObserver;
export function refreshChapterNavigation(host) {
  chapterObserver?.disconnect();
  const nav = host?.querySelector(".chapter-nav");
  if (!nav) return;
  const links = [...nav.querySelectorAll("a")];
  const targets = links
    .map((link) => document.getElementById(link.hash.slice(1)))
    .filter(Boolean);
  const select = (id) =>
    links.forEach((link) => {
      const active = link.hash === `#${id}`;
      link.classList.toggle("is-current", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
      if (active && nav.classList.contains("story-chapter-nav")) {
        const bounds = nav.getBoundingClientRect(),
          item = link.getBoundingClientRect();
        if (item.left < bounds.left || item.right > bounds.right)
          nav.scrollLeft += item.left - bounds.left - 16;
      }
    });
  if (links[0]) select(links[0].hash.slice(1));
  chapterObserver = new IntersectionObserver(
    (entries) => {
      const bounds = entries[0]?.rootBounds;
      if (!bounds) return;
      const visible = targets
        .map((target) => {
          const box = target.getBoundingClientRect();
          return {
            target,
            height: Math.max(
              0,
              Math.min(box.bottom, bounds.bottom) -
                Math.max(box.top, bounds.top),
            ),
          };
        })
        .filter((entry) => entry.height > 0)
        .sort((a, b) => b.height - a.height);
      if (visible[0]) select(visible[0].target.id);
    },
    { rootMargin: "-18% 0px -45% 0px", threshold: [0, 0.1, 0.25, 0.5, 1] },
  );
  links.forEach((link) => {
    const target = document.getElementById(link.hash.slice(1));
    if (target) chapterObserver.observe(target);
  });
}

export function storySuggestions(
  current,
  heading = "Choose another road-user story.",
) {
  return `<section class="story-suggestions" aria-label="Road-user story links"><div class="suggestions-heading"><p class="nav-eyebrow">Keep exploring</p><h2>${escape(heading)}</h2><p>One national dataset. A different question for each group.</p></div><div class="suggestion-links">${ROAD_ORDER.filter(
    (view) => view !== current,
  )
    .map(
      (view) =>
        `<a href="#view=${view}" data-view="${view}" style="--road-color:${GROUPS[view].color}">${roadIcon(view)}<span><strong>${GROUPS[view].label}</strong><small>${ROAD_DESCRIPTIONS[view]}</small></span><span aria-hidden="true">↗</span></a>`,
    )
    .join("")}</div></section>`;
}
