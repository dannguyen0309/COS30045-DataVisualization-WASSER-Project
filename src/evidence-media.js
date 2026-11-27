// GenAI-assisted: source visuals accompany evidence; they do not establish causation.
import { escape } from './charts.js';

export const evidenceImages = {
  cycling: {
    file: 'cycling-melbourne-2012.jpg', width: 960, height: 540,
    alt: 'Two cyclists alongside motor traffic in central Melbourne in March 2012.',
    caption: 'Melbourne, March 2012. Road-user illustration only; this is not a lockdown photograph or evidence of a change in cycling injuries.',
    credit: 'Savio Sebastian / Wikimedia Commons',
    source: 'https://commons.wikimedia.org/wiki/File:Cycling_in_Melbourne_2012.jpg',
    licence: 'CC BY 2.0', licenceUrl: 'https://creativecommons.org/licenses/by/2.0/',
    changes: 'Publisher thumbnail; no crop or colour edits.'
  },
  rural: {
    file: 'australian-countryside-2017.jpg', width: 960, height: 720,
    alt: 'Open countryside beside a road in New South Wales, photographed in July 2017.',
    caption: 'New South Wales, July 2017. Geographic illustration only; the photograph does not establish an ABS remoteness category or represent First Nations communities.',
    credit: 'Ramneet007 / Wikimedia Commons',
    source: 'https://commons.wikimedia.org/wiki/File:Australian_Countryside.jpg',
    licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    changes: 'Publisher thumbnail; no crop or colour edits.'
  },
  speed: {
    file: 'adelaide-speed-advisory.jpg', width: 960, height: 1280,
    alt: 'A yellow 35 km/h advisory speed sign above a keep-left sign in North Adelaide.',
    caption: 'Historical North Adelaide road-sign illustration. An advisory speed sign, not a regulatory speed limit or a photograph of the national strategy rollout. It does not demonstrate intervention effectiveness.',
    credit: 'Alex Sims / Wikimedia Commons',
    source: 'https://commons.wikimedia.org/wiki/File:Australian_Speed_Advisory_Sign.jpg',
    licence: 'CC BY-SA 2.5', licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.5/',
    changes: 'Publisher thumbnail; no crop or colour edits. Exact capture year is uncertain: source description and camera metadata differ.'
  },
  measure: {
    file: 'counts-and-risk.svg', width: 640, height: 430,
    alt: 'Explanation: hospitalisations are episodes of care. Comparing risk requires a matched population or exposure denominator, which these count charts do not supply.',
    caption: 'Project explanation of the measure. This diagram contains no estimated effects or additional observations.',
    credit: 'Team WASSER, based on BITRE definitions',
    source: 'https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf',
    licence: '', licenceUrl: '', changes: 'Original explanatory diagram; no source graphic copied.'
  },
  recording: {
    file: 'recording-changes.svg', width: 640, height: 430,
    alt: 'Recording changes: Victoria admission inclusion changed in July 2012 and New South Wales in June 2017. Their contribution to count changes is not quantified.',
    caption: 'Project explanation based on BITRE Data Notes, page 4. The dates identify recording changes, not estimated injury effects.',
    credit: 'Team WASSER, based on BITRE Data Notes',
    source: 'https://www.bitre.gov.au/sites/default/files/documents/hospitalised-injury-data-dictionary-september-2023.pdf',
    licence: '', licenceUrl: '', changes: 'Original explanatory diagram; no source graphic copied.'
  },
  victoria: {
    file: 'victoria-melbourne-street-2017.jpg', width: 960, height: 720,
    alt: 'Melbourne city street with cars, pedestrians and tram infrastructure, photographed in August 2017.',
    caption: 'Melbourne, August 2017. An illustration of the urban road environment; not a recorded crash, a risk ranking or the selected year and area.',
    credit: 'Qianzhang08557 / Wikimedia Commons',
    source: 'https://commons.wikimedia.org/wiki/File:Melbourne_city_street.jpg',
    licence: 'CC BY-SA 4.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
    changes: 'Publisher thumbnail; no crop or colour edits.'
  },
  lockdown: {
    file: 'melbourne-lockdown-2020.jpg', width: 960, height: 720,
    alt: 'Empty pedestrian area at Bourke Street Mall, Melbourne, during lockdown in October 2020.',
    caption: 'Melbourne, October 2020. A visual record of lockdown, not an explanation of the national April change.',
    credit: 'Philip Mallis / Wikimedia Commons',
    source: 'https://commons.wikimedia.org/wiki/File:Empty_Bourke_Street_Mall_on_a_Friday_night_during_COVID-19_lockdown,_Melbourne_(50515989772).jpg',
    licence: 'CC BY-SA 2.0', licenceUrl: 'https://creativecommons.org/licenses/by-sa/2.0/',
    changes: 'Publisher thumbnail; no crop or colour edits.'
  },
  queensland: {
    file: 'queensland-trauma-2019-2022.png', width: 1340, height: 793,
    alt: 'Original Jamieson Trauma Institute figure comparing monthly Queensland public acute hospitalisations in 2019, 2020, 2021 and 2022. The 2020 series dips in April and rises later in the year.',
    caption: 'Separate Queensland evidence, 2019–2022. Public acute hospital episodes differ from BITRE national totals; 2022 is outside our main dataset.',
    credit: '© State of Queensland (Metro North Hospital and Health Service), Jamieson Trauma Institute',
    source: 'https://metronorth.health.qld.gov.au/jamieson-trauma-institute/qti/qti-0624',
    licence: 'CC BY-ND 4.0', licenceUrl: 'https://metronorth.health.qld.gov.au/copyright',
    changes: 'Original website figure, reproduced without alteration.'
  }
};

export function evidenceMedia(ids = []) {
  return ids.map(id => {
    const m = evidenceImages[id];
    if (!m) return '';
    return `<figure class="evidence-media" data-media="${id}"><a class="evidence-image-link" href="/media/${m.file}" target="_blank" rel="noopener noreferrer" aria-label="Open full-size image: ${escape(m.alt)}"><img src="/media/${m.file}" width="${m.width}" height="${m.height}" loading="lazy" decoding="async" alt="${escape(m.alt)}"></a><figcaption>${escape(m.caption)}<span class="media-credit"><a href="${escape(m.source)}" target="_blank" rel="noopener noreferrer">${escape(m.credit)}</a>${m.licence?` · <a href="${m.licenceUrl}" target="_blank" rel="noopener noreferrer">${m.licence}</a>`:''}. ${escape(m.changes)} Open image for detail.</span></figcaption></figure>`;
  }).join('');
}

export const topicImages = {'road-user':'cycling',age:'measure',state:'victoria',remoteness:'rural',month:'measure',annual:'measure'};
export const eventImages = {
  'vic-admission-2012':'recording','nsw-admission-2017':'recording',
  'travel-context-2020':'lockdown','strategy-2021':'speed','health-context-2022':'measure',
  'action-plan-2023':'speed','unexplained-rebound-2023':'measure',
  'vic-lockdown-admissions-study-2020':'lockdown','vic-lockdown-road-user-patterns-2020':'cycling',
  'queensland-reopening-context-2021':'queensland'
};
export const sourceImages = {'speed-guidance':'speed','speed-camera-review':'speed',BITRE23:'measure',DICT:'recording',DICT23:'recording',ABS20:'lockdown',ABS2020:'lockdown',LIM24:'lockdown',MUARC366:'cycling',JTI23:'queensland',AIHW26:'measure',AIHWCONTEXT:'measure',NRSS:'speed',ACTION:'speed',DATAHUB:'measure'};

export function eventIllustrations(events) {
  return [...new Set(events.map(e=>eventImages[e.id]).filter(Boolean))];
}
