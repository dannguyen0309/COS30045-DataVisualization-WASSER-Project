// GenAI-assisted. Prompt: report published action evidence, never predict local benefits.
import { escape } from "./charts.js";
import {
  referenceBlock,
  citationText,
  evidenceType,
} from "./apa-references.js";

export const ACTION_EVIDENCE = [
  {
    title: "Manage speeds through limits and road design",
    author: "Global Road Safety Partnership / IFRC, 2023; hosted by WHO",
    source:
      "https://www.who.int/publications/m/item/speed-management--a-road-safety-manual-for-decision-makers-and-practitioners.-2nd-edition/",
    evidence:
      "The manual supplies case studies and implementation guidance on speed limits, enforcement, road modifications and monitoring. It is practice guidance, not a single pooled effectiveness estimate.",
    applies:
      "Road authorities and practitioners assessing a defined road network and its operating conditions.",
    limits:
      "Our hospitalisation counts contain no speed measurements or road-design assessment. They cannot identify a local speed problem or predict an intervention benefit.",
    connection:
      "The uneven change across jurisdictions motivates local investigation. Establish local speeds, exposure and road conditions before choosing an option.",
  },
  {
    title: "Assess speed-camera enforcement",
    author: "Wilson et al., Cochrane Injuries Group systematic review, 2010",
    source: "https://doi.org/10.1002/14651858.CD004607.pub3",
    evidence:
      "The review reports consistent reductions across included speed and crash studies, while judging their overall quality as moderate at best. It does not establish one transferable local effect size.",
    applies:
      "Locations and enforcement programmes comparable to those studied, subject to current local law, implementation and monitoring.",
    limits:
      "The review is historical. Study settings and methods differ; a recorded national decline does not show that cameras caused it.",
    connection:
      "This is external intervention evidence, separate from our descriptive counts. A local assessment needs current evidence, baseline speeds and crash or injury outcomes.",
  },
];

export function actionEvidence() {
  return `<div class="action-evidence"><h3>Published options for local assessment</h3><p>National counts identify patterns to investigate. Intervention evidence answers a separate question: what has been studied as a way to reduce harm?</p>${ACTION_EVIDENCE.map(
    (item, index) =>
      `<details id="action-option-${index}" class="action-option"><summary>${escape(item.title)}<span class="source-note">${escape(item.author)}</span></summary><p class="source-note">${escape(evidenceType(index ? "speed-camera-review" : "speed-guidance"))} &middot; source checked 27 November 2026</p><dl>${[
        ["Evidence", item.evidence],
        ["Who and where", item.applies],
        ["Limits", item.limits],
        ["Connection to this project", item.connection],
      ]
        .map(
          ([label, text]) =>
            `<div><dt>${label}</dt><dd>${escape(text)}${label === "Evidence" ? " " + escape(citationText([index ? "speed-camera-review" : "speed-guidance"])) : ""}</dd></div>`,
        )
        .join(
          "",
        )}</dl><a href="${item.source}" target="_blank" rel="noopener noreferrer">Read the original evidence</a>${referenceBlock([index ? "speed-camera-review" : "speed-guidance"])}</details>`,
  ).join(
    "",
  )}<p class="source-note">These are published options to assess, not a project-endorsed local intervention or a forecast of hospitalisations prevented.</p></div>`;
}
