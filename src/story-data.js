// GenAI-assisted. Prompt: derive descriptive contrasts from validated native exports;
// retain source-version boundaries and do not allocate the jurisdiction residual.
export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
export function contrast(before, after) {
  return { before, after, difference: after-before, percent: before===0 ? null : (after-before)/before*100 };
}
export function monthlyChanges(data, baseline, comparison) {
  const rows=data.nationalBreakdowns.month;
  return MONTHS.map(label=>({ label, ...contrast(rows.find(r=>r.year===baseline&&r.group===label).total,rows.find(r=>r.year===comparison&&r.group===label).total) }));
}
export function stateChanges(data, baseline, comparison) {
  return data.state.filter(r=>r.year===baseline).map(r=>({label:r.state,...contrast(r.total,data.state.find(s=>s.year===comparison&&s.state===r.state).total)})).sort((a,b)=>a.difference-b.difference);
}
