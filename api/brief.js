// GenAI-assisted. Retired endpoint intentionally imports no provider or data.
export default function brief(req, res) {
  res.statusCode = 410;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ code: 'AI_RETIRED', error: 'AI briefs were retired following project feedback.' }));
}
