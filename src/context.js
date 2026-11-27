// GenAI-assisted. Prompt summary: validate sourced event context, retain evidence
// gaps and restrict annotations to their reviewed year and dataset version.
export const EVENT_KINDS = { method: 'Recording change', context: 'Temporal context', policy: 'Policy timeline', gap: 'Evidence gap' };

export function validateLedger(ledger) {
  if (!ledger?.version || !Array.isArray(ledger.sources) || !Array.isArray(ledger.events)) throw new Error('Invalid context ledger.');
  const ids = new Set(ledger.sources.map(s => s.id));
  if (ids.size !== ledger.sources.length || new Set(ledger.events.map(e => e.id)).size !== ledger.events.length) throw new Error('Duplicate context identifiers.');
  for (const source of ledger.sources) {
    const url = new URL(source.url);
    if (url.protocol !== 'https:' || !source.title || !source.locator || !source.excerpt || !source.accessedAt) throw new Error('Incomplete context source.');
  }
  for (const event of ledger.events) {
    if (!Object.hasOwn(EVENT_KINDS, event.kind) || !event.title || !event.summary || !event.caveat || !event.jurisdiction || !event.date
      || !Array.isArray(event.years) || !event.years.length || event.years.some(y => !Number.isInteger(y) || y < 2011 || y > 2030)
      || !Array.isArray(event.versions) || !event.versions.length || event.versions.some(v => !['school', 'updated'].includes(v))
      || !Array.isArray(event.sourceIds) || !event.sourceIds.length || event.sourceIds.some(id => !ids.has(id))) throw new Error('Invalid or unsupported context event.');
  }
  return ledger;
}

export function eventsForYear(ledger, year, version) {
  return ledger.events.filter(e => e.years.includes(Number(year)) && e.versions.includes(version));
}

// Reject malformed research metadata before it can break unrelated chart views.
export function validateResearch(research) {
  if(!research || !Array.isArray(research.sources) || !research.topics || typeof research.topics!=='object')throw new Error('Invalid research context.');
  const ids=new Set(research.sources.map(s=>s.id));
  if(ids.size!==research.sources.length)throw new Error('Duplicate research source.');
  for(const s of research.sources)if(new URL(s.url).protocol!=='https:'||!s.id||!s.title||!s.locator||!s.accessedAt)throw new Error('Invalid research source.');
  for(const t of Object.values(research.topics))if(!t.context||!t.limits||!Array.isArray(t.sourceIds)||t.sourceIds.some(id=>!ids.has(id)))throw new Error('Invalid research topic.');
  return research;
}

// National events must not be portrayed as causes of an arbitrary local selection.
export function briefContext(ledger, filters, dateRange) {
  const year = /^\d{4}$/.test(filters.year || '') ? Number(filters.year) : null;
  const events = year === null ? [] : ledger.events.filter(e => e.years.includes(year));
  return { evidenceVersion: ledger.version, reviewedAt: ledger.reviewedAt, generatedFor: new Date().toISOString().slice(0, 10),
    selectionScope: { ...filters }, recordedDateRange: dateRange,
    freshness: 'Historical snapshot, not current or real-time conditions. A selected year is not a trend.',
    applicability: 'National timeline context is not evidence that an event caused the selected Victoria outcomes.',
    decisionBoundary: 'Project evidence boundary: these data do not demonstrate intervention effectiveness. Any intervention requires local assessment and current evidence.',
    events: events.map(e => ({ id: e.id, kind: e.kind, title: e.title, summary: e.summary, caveat: e.caveat, jurisdiction: e.jurisdiction, sourceIds: e.sourceIds })),
    sources: ledger.sources.filter(s => events.some(e => e.sourceIds.includes(s.id))) };
}
