/* Talks to Firestore over plain HTTP. A guess is "tries/<player>_<0-4>"; the first guess at an
   answer also creates "claims/<answer>", and firestore.rules makes sure that can only happen once. */
self.DB = (() => {
const c = self.TAKEN_DB, root = 'projects/' + c.project + '/databases/(default)/documents', base = (c.url || 'https://firestore.googleapis.com/v1/') + root;
async function call(path, body) {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000);
  try {
    const r = await fetch(base + path + (c.key ? '?key=' + c.key : ''), { method: 'POST', body: JSON.stringify(body), signal: stop.signal });
    const j = await r.json().catch(() => ({}));
    if (r.ok) return j;
    const e = Array.isArray(j) ? j[0] && j[0].error : j.error;
    throw Object.assign(new Error(e && e.message || 'HTTP ' + r.status), { code: r.status });
  } finally { clearTimeout(t) }
}
const val = v => typeof v === 'boolean' ? { booleanValue: v } : { stringValue: v };
const make = (path, f, stamp) => ({
  update: { name: root + '/games/' + path, fields: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, val(v)])) },
  ...(stamp ? { updateTransforms: [{ fieldPath: 't', setToServerValue: 'REQUEST_TIME' }] } : {}),
  currentDocument: { exists: false }
});
const commit = async writes => {
  for (let i = 0; ; i++) try { return await call(':commit', { writes }) } catch (e) { if (e.code !== 409 || i > 2) throw e; await new Promise(r => setTimeout(r, 150 + Math.random() * 300)) }
};
return {
  ready: !!c.project,
  take: (game, id, k, n) => commit([make(`${game}/tries/${id}`, { k, n, hit: true }, 1), make(`${game}/claims/${k}`, { by: id })]),
  miss: (game, id, k, n) => commit([make(`${game}/tries/${id}`, { k, n, hit: false }, 1)]),
  // every guess in a game, or only those since a time
  async tries(game, since) {
    const q = { from: [{ collectionId: 'tries' }], orderBy: [{ field: { fieldPath: 't' } }], limit: 600 };
    if (since) q.where = { fieldFilter: { field: { fieldPath: 't' }, op: 'GREATER_THAN', value: { timestampValue: since } } };
    const r = await call('/games/' + game + ':runQuery', { structuredQuery: q });
    return r.filter(x => x.document).map(({ document: d }) => { const id = d.name.split('/').pop(), f = d.fields; return { id, p: id.slice(0, 10), k: f.k.stringValue, n: f.n.stringValue, hit: f.hit.booleanValue, t: f.t.timestampValue } });
  },
  async count(game) {
    const r = await call('/games/' + game + ':runAggregationQuery', { structuredAggregationQuery: { structuredQuery: { from: [{ collectionId: 'tries' }] }, aggregations: [{ alias: 'n', count: {} }] } });
    return +r[0].result.aggregateFields.n.integerValue;
  }
};
})();
