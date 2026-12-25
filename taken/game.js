{
const $ = (s, r = document) => r.querySelector(s), main = $('#main');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const FIRST = 20812, GOES = 5, KEY = 'taken-v1', HOME = 'https://thejimbros.github.io/paparazzi/taken/';

/* ---------- questions ---------- */
const norm = s => String(s).toLowerCase().replace(/[øłæđßıœðþ$]/g, c => ({ 'ø': 'o', 'ł': 'l', 'æ': 'ae', 'đ': 'd', 'ß': 'ss', 'ı': 'i', 'œ': 'oe', 'ð': 'd', 'þ': 'th', '$': 's' }[c])).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '');
const QS = self.TAKEN_Q.trim().split(/\n(?=@)/).map(b => { const [h, l] = b.split('\n'), [q, n, f] = h.slice(1).split('|'); return { q, n, f, l } });
const qOn = day => QS[(((day - FIRST) % QS.length) + QS.length) % QS.length];
function index(q) {
  if (q.x) return q.x;
  const full = new Map(), last = new Map(), byKey = new Map();
  for (const r of q.l.split(';')) {
    const parts = r.split('='), e = { name: parts[0], k: norm(parts[0]).slice(0, 60) };
    if (byKey.has(e.k)) continue; byKey.set(e.k, e);
    e.also = parts;
  }
  for (const e of byKey.values()) if (!full.has(norm(e.name))) full.set(norm(e.name), e);
  for (const e of byKey.values()) for (const p of e.also) {
    for (const k of [norm(p), norm(p.replace(/^the /i, '')), norm(p.replace(/ (jr|sr)\.?$/i, ''))]) if (k && !full.has(k)) full.set(k, e);
    if (q.f === 's') { const w = p.replace(/ (jr|sr|ii|iii|iv)\.?$/i, '').split(/[\s-]+/).map(norm).filter(Boolean); if (w.length > 1) { const k = w[w.length - 1]; if (k.length > 2) (last.get(k) || last.set(k, new Set()).get(k)).add(e) } }
  }
  return q.x = { full, last, byKey };
}
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9;
  let p2, p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const r = [i]; let lo = i; for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1); r[j] = v; if (v < lo) lo = v } if (lo > max) return 9; p2 = p; p = r }
  return p[b.length];
}
// {hit} is certain, {maybe} is a likely misspelling to confirm, {say} needs more, {} is not on the list
function judge(q, text) {
  const x = index(q), s = String(text).trim(), k = norm(s); if (!k) return {};
  const tries = [k, norm(s.replace(/^(the|a|an) /i, ''))]; for (const t of [...tries]) { if (t.length > 3) { if (t.endsWith('ves')) tries.push(t.slice(0, -3) + 'f'); if (t.endsWith('ies')) tries.push(t.slice(0, -3) + 'y'); if (t.endsWith('es')) tries.push(t.slice(0, -2)); if (t.endsWith('s')) tries.push(t.slice(0, -1)); else tries.push(t + 's') } }
  for (const t of tries) if (x.full.has(t)) return { hit: x.full.get(t) };
  const l = x.last.get(k); if (l) return l.size === 1 ? { hit: [...l][0] } : { say: `More than one answer ends in “${s}”. Type the full name.` };
  if (k.length > 3) { const max = k.length > 12 ? 3 : k.length > 7 ? 2 : 1; let best = 9, who = new Set(); for (const [n, e] of x.full) { if (n.length < 4) continue; const d = dist(k, n, max); if (d < best) { best = d; who = new Set([e]) } else if (d === best && d < 9) who.add(e) } if (best <= max && who.size === 1) return { maybe: [...who][0] } }
  return {};
}
const cap = s => s[0].toUpperCase() + s.slice(1);
const nameOf = (q, k) => { const e = index(q).byKey.get(k); return e ? cap(e.name) : cap(k) };

/* ---------- days, people, storage ---------- */
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) };
const dayName = d => new Date(d * 864e5).toLocaleDateString(undefined, { weekday: 'long', timeZone: 'UTC' });
const at = t => new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const rid = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');
let store = {}; try { store = JSON.parse(localStorage.getItem(KEY) || '{}') } catch {}
store = { me: '', name: '', groups: [], pub: null, past: {}, ...store }; if (!store.me) store.me = rid(10);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)) } catch {} }; save();
const A1 = 'Salty Sandy Sunny Sleepy Breezy Lucky Sneaky Mighty Dizzy Jolly Cosmic Velvet Golden Silver Minty Peppery Fizzy Toasty Chilly Zesty Rusty Dusty Speedy Mellow Plucky Quirky Noisy Quiet Brave Clever'.split(' '), A2 = 'Mango Pretzel Biscuit Teapot Sandal Lemon Waffle Pickle Kettle Button Pebble Rocket Muffin Banjo Cactus Bagel Compass Lantern Noodle Marble Anchor Radish Trumpet Pancake Coconut Umbrella Domino Walnut Magnet Snorkel'.split(' ');
const pubName = n => A1[n % 30] + ' ' + A2[(n / 30 | 0) % 30];
const num = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0 };
const isPub = r => /^pub\d+$/.test(r), showName = (r, n) => isPub(r) ? pubName(+n || 0) : n, myName = r => r === 'practice' ? 'You' : isPub(r) ? String(num(store.me) % 900) : store.name;

/* ---------- practice: the same game against computer players, kept on this device ---------- */
const PRACTICE = 'practice', solo = r => r === PRACTICE, BOTS = ['Bot Ada', 'Bot Gus', 'Bot Kit', 'Bot Lou'], src = r => solo(r) ? LOCAL : DB;
const LOCAL = {
  add(t) { store.prac.tries.push(t); save() },
  bot(when) { // they mostly go for the well-known answers near the top of each list
    const P = store.prac, used = BOTS.map((_, i) => P.tries.filter(t => t.p === 'bot' + i).length), free = BOTS.map((_, i) => i).filter(i => used[i] < GOES); if (!free.length) return false;
    const i = free[Math.random() * free.length | 0], keys = [...index(QS[P.q]).byKey.keys()], own = P.tries.filter(t => t.p === 'bot' + i).map(t => t.k); let k; do k = keys[Math.min(keys.length - 1, Math.floor(9 * (Math.pow(keys.length / 9 + 1, Math.random()) - 1)))]; while (own.includes(k));
    this.add({ id: 'bot' + i + '_' + used[i], p: 'bot' + i, k, n: BOTS[i], hit: !P.tries.some(t => t.hit && t.k === k), t: new Date(when).toISOString() }); return true },
  deal() { const n = QS.length, off = 14 + Math.random() * (n - 21) | 0; store.prac = { q: ((today() - FIRST + off) % n + n) % n, tries: [], day: today() }; boards.delete(today() + '-' + PRACTICE); for (let i = 9; i > 0; i--) this.bot(Date.now() - i * 3e5 - Math.random() * 2e5) },
  async tries(g, since) { const P = store.prac, l = P.tries.filter(t => t.p !== store.me).pop(); if (Date.now() - Date.parse(l.t) > 15e3 + Math.random() * 1e4 && P.tries.some(t => t.p === store.me)) this.bot(Date.now()); return P.tries.filter(t => t.t > since) },
  async take(g, id, k, n) { if (store.prac.tries.some(t => t.hit && t.k === k)) throw { code: 403 }; this.add({ id, p: store.me, k, n, hit: true, t: new Date().toISOString() }) },
  async miss(g, id, k, n) { this.add({ id, p: store.me, k, n, hit: false, t: new Date().toISOString() }) }
};

/* ---------- a game: one group on one day ---------- */
const boards = new Map(); // "day-room" -> Map of tries
const BLOCK = 10, worth = gone => 10 + (gone / 4 | 0); // one more for every four gone, so playing early or late is about even
const rank = tries => { // who owns what, and what each is worth. A blocked guess pays the owner
  const all = [...tries].sort((a, b) => a.t < b.t ? -1 : a.t > b.t ? 1 : a.id < b.id ? -1 : 1), owns = new Map(), ppl = new Map(); let n = 0;
  for (const t of all) { const p = ppl.get(t.p) || ppl.set(t.p, { p: t.p, n: t.n, pts: 0, own: 0, used: 0, i: ppl.size }).get(t.p); p.n = t.n; p.used++; if (t.hit) { const v = worth(n++); p.pts += v; p.own++; owns.set(t.k, { ...t, v }) } else { const o = owns.get(t.k), w = o && ppl.get(o.p); if (w) w.pts += BLOCK } }
  return { all, owns, n, ppl: [...ppl.values()].sort((a, b) => b.pts - a.pts || b.own - a.own || a.i - b.i) };
};
async function pull(day, room, fresh) {
  const g = day + '-' + room, m = boards.get(g) || boards.set(g, new Map()).get(g);
  let since = ''; for (const t of m.values()) if (t.t > since) since = t.t;
  const got = await src(room).tries(g, since && !fresh ? new Date(Date.parse(since) - 4000).toISOString() : ''), before = m.size;
  for (const t of got) m.set(t.id, t); return { m, news: m.size - before };
}
async function past(day, room) { // finished days never change, so keep them
  const g = day + '-' + room; if (store.past[g]) return store.past[g];
  const { m } = await pull(day, room), a = [...m.values()]; if (day < today() - 1) { store.past[g] = a; for (const k in store.past) if (+k.split('-')[0] < today() - 9) delete store.past[k]; save() } return a;
}

/* ---------- drawing ---------- */
const INK = '#0b2f3a', TOWEL = [['#e8402f', '#fff'], ['#1f5fc4', '#fff'], ['#ffc22e', '#e8402f'], ['#1b8a5a', '#fff'], ['#ff7fa8', '#8a1f4f'], ['#0b2f3a', '#ffc22e'], ['#fff', '#1f5fc4'], ['#ff8a1f', '#0b2f3a'], ['#7fd1c4', '#0b2f3a'], ['#b5305a', '#ffc22e'], ['#9cc93b', '#1b5a3a'], ['#5a7be0', '#ffe9a8']];
const bed = `<rect x="3" y="3" width="54" height="104" rx="7" fill="#fff"/><rect x="3" y="3" width="54" height="104" rx="7" fill="none" stroke="#c9d6d8" stroke-width="2"/>${[34, 44, 54, 64, 74, 84, 94].map(y => `<path d="M8 ${y}H52" stroke="#dfe8e9" stroke-width="3"/>`).join('')}<rect x="10" y="9" width="40" height="17" rx="6" fill="#e6eeef"/>`;
const towel = (i, me) => { const [a, b] = TOWEL[i % 12], s = i % 3; return `<g class="tw"><rect x="8" y="${s === 1 ? 26 : 22}" width="44" height="80" rx="2" fill="${a}"/>${s === 0 ? [30, 46, 62, 78, 94].map(y => `<rect x="8" y="${y}" width="44" height="6" fill="${b}"/>`).join('') : s === 1 ? [14, 27, 40].map(x => `<rect x="${x}" y="26" width="6" height="80" fill="${b}"/>`).join('') : `<rect x="8" y="30" width="44" height="5" fill="${b}"/><rect x="8" y="38" width="44" height="3" fill="${b}"/><rect x="8" y="92" width="44" height="5" fill="${b}"/><rect x="8" y="86" width="44" height="3" fill="${b}"/>`}${me ? `<circle cx="30" cy="64" r="12" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M24 64l4.500 5 8-10" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</g>` };
const thing = h => ['', `<g transform="translate(16 72) rotate(-14)"><rect width="20" height="26" rx="2" fill="#7c4a2d"/><rect x="2" width="17" height="24" fill="#ffe9a8"/><path d="M5 7h10M5 12h7" stroke="#7c4a2d" stroke-width="2"/></g>`, `<g transform="translate(22 78)"><ellipse cx="3" cy="8" rx="5" ry="10" fill="${INK}"/><ellipse cx="16" cy="10" rx="5" ry="10" fill="${INK}"/><path d="M0 6l3-4 3 4M13 8l3-4 3 4" fill="none" stroke="#fff" stroke-width="1.500"/></g>`, '', `<g transform="translate(30 48)"><circle r="15" fill="#f2d79a"/><circle r="15" fill="none" stroke="#d9b566" stroke-width="2"/><circle r="8" fill="#e8c678"/><circle r="8" fill="none" stroke="#e8402f" stroke-width="3"/></g>`, `<g transform="translate(14 56)" fill="none" stroke="${INK}" stroke-width="3"><circle cx="8" cy="8" r="6.500" fill="${INK}"/><circle cx="25" cy="8" r="6.500" fill="${INK}"/><path d="M14 7q2.500-3 5 0"/></g>`][h % 6];
const SKIN = ['#f1c5a2', '#d79a6c', '#a86a42', '#74462a'];
const lounger = (o = {}) => `<svg viewBox="0 0 60 110" class="${o.c || ''}" aria-hidden="true"><rect x="6" y="8" width="54" height="102" rx="7" fill="#e59a80" opacity=".55"/>${bed}${o.i == null ? '' : towel(o.i, o.me) + (o.me ? '' : thing(o.h || 0))}</svg>`;
const sleeper = (i, h) => { const s = SKIN[h % 4], w = TOWEL[(i + 5) % 12][0]; return `<svg viewBox="0 0 60 110" class="sleep" aria-hidden="true"><rect x="6" y="8" width="54" height="102" rx="7" fill="#e59a80" opacity=".55"/>${bed}${towel(i)}<g class="zz"><path d="M20 40Q6 46 12 60M40 40q14 4 9 19" fill="none" stroke="${s}" stroke-width="6" stroke-linecap="round"/><path d="M25 68L23 100M35 68l3 32" stroke="${s}" stroke-width="7.500" stroke-linecap="round"/><path d="M19 36q11-5 22 0l-2 22h-18z" fill="${s}"/><path d="M20 54h20l1 17h-9l-2-7-2 7h-9z" fill="${w === '#fff' ? '#e8402f' : w}"/><circle cx="30" cy="22" r="16" fill="#f2d79a"/><circle cx="30" cy="22" r="16" fill="none" stroke="#d9b566" stroke-width="2"/><circle cx="30" cy="22" r="8.500" fill="#e8c678" stroke="${INK}" stroke-width="3"/></g></svg>` };
const water = `<svg class="water" aria-hidden="true"><defs><pattern id="w" width="150" height="92" patternUnits="userSpaceOnUse"><path d="M0 22Q37.500 4 75 22T150 22M0 64Q37.500 82 75 64T150 64M38 13Q54 40 36 73M112 31Q92 42 114 55M75 64Q62 90 75 114M75 -28Q62 -2 75 22M0 64Q16 92 0 114M0 -28Q16 0 0 22M150 64Q166 92 150 114M150 -28Q166 0 150 22" fill="none" stroke="#fff" stroke-width="3" opacity=".17"/></pattern></defs><rect width="120%" height="120%" fill="url(#w)"/></svg>`;
const colours = b => { const ids = [...new Set(b.all.map(t => t.p))], used = new Set(), m = new Map(); for (const p of ids) { let c = num(p) % 12, n = 0; while (used.has(c) && n++ < 12) c = (c + 1) % 12; used.add(c); m.set(p, c) } return m };
const swatch = i => `<svg class="sw" viewBox="8 22 44 44" aria-hidden="true">${towel(i)}</svg>`;

/* ---------- screens ---------- */
let room = null, tick = 0, seen = 0, busy = false, last = null, typed = '', draft = null, shown = 0, quiet = 0;
const say = s => { const e = $('#say'); if (e) e.innerHTML = s };
const route = () => { const h = location.hash.slice(1); clearTimeout(tick); last = null; typed = ''; draft = null; busy = false; shown = today(); scrollTo(0, 0);
  if (h === 'practice') { room = PRACTICE; if (!store.prac || store.prac.day !== today()) LOCAL.deal(); return enter() } if (h === 'public') return openPublic(); const m = h.match(/^g-([a-z0-9]{4,12})$/); if (m && !isPub(m[1])) return openGroup(m[1]); room = null; home() };
const bar = right => `<header><button class="logo" id="home">Taken</button><span>${right || ''}</span></header>`;
const fail = (again) => { main.innerHTML = bar() + `<section class="card solo"><h2>Can’t reach the game</h2><p>Check your connection and try again. No guesses have been used.</p><button class="btn" id="again">Try again</button></section>`; $('#home').onclick = goHome; $('#again').onclick = again };
const goHome = () => { if (location.hash) location.hash = ''; else route() };

function home() {
  const q = qOn(today()), row = [null, 0, 9, null, 3, null, 2, 1, null, 4, 7, null, 6, null];
  main.innerHTML = `<section class="cover"><div class="pool">${water}<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="54" cy="56" r="33" fill="none" stroke="#0a7f93" stroke-width="24" opacity=".35"/><circle cx="50" cy="50" r="33" fill="none" stroke="#fff" stroke-width="24"/><circle cx="50" cy="50" r="33" fill="none" stroke="#e8402f" stroke-width="24" stroke-dasharray="26 25.8"/></svg><h1>Taken</h1><p class="lede">Say it first and it’s yours. Say it second and you’ve wasted a guess.</p></div><div class="beds">${row.map((i, n) => i == null ? lounger({ c: 'b' + n }) : n === 7 ? sleeper(i, 1) : lounger({ i, h: n * 5 + 1, c: 'b' + n })).join('')}</div></section>
  <section class="wrap"><div class="starts">${DB.ready ? '' : '<p class="note-bar">Playing with friends opens soon. You can practice now.</p>'}<button class="btn" id="new">Start a group</button><button class="btn alt" id="pub">Play the public game</button><button class="btn alt" id="prac">Practice against the computer</button></div>
  ${store.groups.length ? `<div class="mine"><h2>Your groups</h2><ul>${store.groups.map(g => `<li><a href="#g-${esc(g.id)}"><b>${esc(g.who && g.who.length ? 'You, ' + g.who.slice(0, 3).join(', ') + (g.who.length > 3 ? ` and ${g.who.length - 3} more` : '') : 'Just you so far')}</b><span>${g.day === today() ? g.used >= GOES ? 'All five guesses used' : `${GOES - g.used} guess${GOES - g.used === 1 ? '' : 'es'} left today` : 'New question waiting'}</span></a></li>`).join('')}</ul></div>` : ''}
  <div class="how"><h2>How it works</h2><ol><li><b>One question a day.</b> Everyone in your group gets the same one, like “Name an animal”, and five guesses to use any time before midnight.</li><li><b>First to say it owns it.</b> If someone got there before you, you lose the guess and find out who.</li><li><b>Obvious or obscure?</b> A name is worth 10 points, and a little more as others go. You can see how many are gone, but not which. Every time someone tries a name you own, you get 10 more.</li></ol></div></section>`;
  $('#new').onclick = () => { location.hash = 'g-' + rid(7) }; $('#pub').onclick = () => { location.hash = 'public' }; $('#prac').onclick = () => { location.hash = PRACTICE }; if (!DB.ready) { $('#new').remove(); $('#pub').remove(); $('#prac').classList.remove('alt') }
}
function openGroup(id) {
  room = id; const known = store.groups.find(g => g.id === id);
  if (known && store.name) return enter();
  main.innerHTML = bar() + `<section class="card solo"><h2 id="jh">Join this group</h2><p id="jp">Looking for who’s here…</p><form id="join"><label for="nm">Your name</label><div class="row"><input id="nm" maxlength="14" autocomplete="nickname" value="${esc(store.name)}" required><button class="btn">Play</button></div></form><p class="small">Everyone in the group sees this name.</p></section>`;
  $('#home').onclick = goHome;
  $('#join').onsubmit = e => { e.preventDefault(); const v = $('#nm').value.replace(/\s+/g, ' ').trim().slice(0, 14); if (!v) return; store.name = v; if (!store.groups.some(g => g.id === id)) store.groups.unshift({ id, who: [], used: 0, day: 0 }); save(); enter() };
  if (!DB.ready) { $('#jp').textContent = 'The game isn’t open yet.'; return }
  Promise.all([pull(today(), id), past(today() - 1, id).catch(() => [])]).then(([{ m }, y]) => { if (room !== id || !$('#jp')) return; const who = [...new Map([...y, ...m.values()].map(t => [t.p, t.n])).values()]; $('#jh').textContent = who.length ? 'Join the group' : 'Start your group'; $('#jp').textContent = who.length ? `${list(who.slice(0, 6))} ${who.length === 1 ? 'is' : 'are'} already playing.` : 'You’re the first one here. Pick a name, then invite everyone else.' }).catch(() => { if ($('#jp')) $('#jp').textContent = 'Pick a name to play.' });
}
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
async function openPublic() {
  main.innerHTML = bar('Public game') + '<section class="card solo"><p>Finding you a spot…</p></section>'; $('#home').onclick = goHome;
  if (!DB.ready) { $('.solo p').textContent = 'The public game isn’t open yet.'; return }
  try { const d = today(); if (!store.pub || store.pub.day !== d) { let n = 1; while (n < 40 && await DB.count(d + '-pub' + n) >= 90) n++; store.pub = { day: d, n }; save() } if (location.hash !== '#public') return; room = 'pub' + store.pub.n; enter() } catch { if (location.hash === '#public') fail(route) }
}
async function enter() {
  const r = room; if (!DB.ready && !solo(r)) { main.innerHTML = bar() + '<section class="card solo"><h2>Nearly there</h2><p>The game isn’t open yet. Check back soon.</p></section>'; $('#home').onclick = goHome; return }
  main.innerHTML = bar() + '<section class="card solo"><p>Laying out the towels…</p></section>'; $('#home').onclick = goHome;
  try { await pull(today(), r, true) } catch { if (room === r) fail(enter); return } if (room !== r) return; seen = Date.now(); quiet = 0; play(); poll(); side();
}
const now = () => { const g = today() + '-' + room, b = rank((boards.get(g) || new Map()).values()), mine = b.all.filter(t => t.p === store.me); return { g, b, mine, left: GOES - mine.length, q: solo(room) ? QS[store.prac.q] : qOn(today()) } };
const beds = (b, col) => { const o = [...b.owns.values()], n = Math.max(20, Math.ceil((o.length + 4) / 10) * 10); return o.map(t => lounger({ i: col.get(t.p), me: t.p === store.me, h: num(t.k), c: Date.now() - Date.parse(t.t) < 6000 ? 'new' : '' })).join('') + lounger().repeat(n - o.length) };
function play() {
  const { b, mine, left, q } = now(), done = left <= 0;
  main.innerHTML = bar(solo(room) ? 'Practice against the computer' : isPub(room) ? `Public game. You’re ${esc(pubName(+myName(room)))}` : `<button class="btn small" id="inv">Invite friends</button>`) + `<div class="play"><section class="ask"><div class="pool">${water}<div class="in"><p class="when">${solo(room) ? 'Practice round' : esc(dayName(today()))}</p><h1>${esc(q.q)}</h1><p class="what">${esc(q.n)}</p>
    <div id="act">${done ? '' : `<form id="f"><input id="in" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="60" aria-label="${esc(q.q)}" placeholder="Type your answer"><button class="btn">Take it</button></form><p id="say" role="status"></p>`}</div></div></div>
    <div class="deck"><div class="tally"><p id="gone"></p><ol id="goes" aria-label="Your guesses"></ol></div><div id="res"></div><div class="grid" id="grid" aria-hidden="true"></div></div></section>
    <aside><section class="card" id="mineBox"></section><section class="card" id="ppl"></section><section class="card" id="yday" hidden></section></aside></div>`;
  $('#home').onclick = goHome; const inv = $('#inv'); if (inv) inv.onclick = () => share(false);
  const f = $('#f'); if (f) { const i = $('#in'); i.value = typed; i.oninput = () => { typed = i.value; draft = null; say(''); awake() }; f.onsubmit = e => { e.preventDefault(); submit(i.value) }; if (matchMedia('(pointer:fine)').matches) i.focus({ preventScroll: true }) }
  paint();
}
function paint() {
  const { b, mine, left, q } = now(), col = colours(b), done = left <= 0; if (!$('#grid')) return;
  $('#gone').innerHTML = b.n ? `<b>${b.n}</b> ${done ? (b.n === 1 ? 'name' : 'names') + ' gone' : `gone. The next is worth <b>${worth(b.n)}</b>`}` : 'None gone yet. The first is worth <b>10</b>';
  $('#goes').innerHTML = Array.from({ length: GOES }, (_, i) => { const t = mine[i]; return `<li class="${t ? t.hit ? 'yes' : 'no' : ''}"><span class="sr">${t ? t.hit ? 'Yours' : 'Wasted' : 'Not used'}</span>${t ? t.hit ? '✓' : '✕' : ''}</li>` }).join('');
  const sig = [...b.owns.keys()].join(); if ($('#grid').dataset.s !== sig) { $('#grid').innerHTML = beds(b, col); $('#grid').dataset.s = sig }
  $('#res').innerHTML = last ? last.html : '';
  const pts = (b.ppl.find(p => p.p === store.me) || { pts: 0 }).pts, blocks = b.all.filter(t => !t.hit && t.p !== store.me && b.owns.get(t.k) && b.owns.get(t.k).p === store.me);
  $('#mineBox').innerHTML = `<h2>${mine.length ? `You have ${pts} point${pts === 1 ? '' : 's'}` : 'Your answers'}</h2>${mine.length ? `<ul class="ans">${mine.map(t => { const o = b.owns.get(t.k); return `<li class="${t.hit ? '' : 'x'}"><b>${esc(nameOf(q, t.k))}</b><span>${t.hit ? '+' + o.v : o ? `${esc(showName(room, o.n))} had it` : 'taken'}</span></li>` }).join('')}</ul>` : `<p>Nothing yet. You have five guesses${solo(room) ? '' : ' and until midnight to use them'}.</p>`}${blocks.length ? `<h3>People you beat to it</h3><ul class="ans">${blocks.slice(-8).reverse().map(t => `<li><b>${esc(showName(room, t.n))} tried ${esc(nameOf(q, t.k))}</b><span>+${BLOCK}</span></li>`).join('')}</ul>` : ''}${done ? `<button class="btn wide" id="shr">${solo(room) ? 'Play another round' : 'Share your result'}</button>` : ''}`;
  const sb = $('#shr'); if (sb) sb.onclick = () => { if (!solo(room)) return share(true); LOCAL.deal(); route() };
  $('#ppl').innerHTML = `<h2>${solo(room) ? 'This round' : isPub(room) ? 'Today at the pool' : 'Your group today'}</h2>${b.ppl.length ? `<ul class="tab">${b.ppl.slice(0, 12).map(p => `<li class="${p.p === store.me ? 'me' : ''}">${swatch(col.get(p.p))}<b>${p.p === store.me ? 'You' : esc(showName(room, p.n))}</b><span>${p.used >= GOES ? 'Done' : `${GOES - p.used} left`}</span><i>${p.pts}</i></li>`).join('')}</ul>${b.ppl.length > 12 ? `<p class="small">And ${b.ppl.length - 12} more.</p>` : ''}` : '<p>Nobody’s played yet today.</p>'}${!isPub(room) && b.ppl.filter(p => p.p !== store.me).length === 0 ? `<p>It’s only fun with other people. Send them the link.</p><button class="btn wide" id="inv2">Invite friends</button>` : ''}<div id="week"></div>`;
  const i2 = $('#inv2'); if (i2) i2.onclick = () => share(false); week();
  if (done && !$('#all')) { $('#act').innerHTML = `<p class="done">That’s your five. ${solo(room) ? 'Go again as often as you like' : `Come back tomorrow for a new question${isPub(room) ? '' : ', or check in later to see who you’ve blocked'}`}.</p>`; const d = document.createElement('section'); d.id = 'all'; d.className = 'deck-list'; $('.deck').append(d) }
  if (done) $('#all').innerHTML = `<h2>Everything taken so far</h2>${wall(b, q, col, room)}`;
  const g = store.groups.find(g => g.id === room); if (g) { const who = b.ppl.filter(p => p.p !== store.me).map(p => p.n); g.who = [...new Set([...who, ...(g.who || [])])].slice(0, 12); g.used = mine.length; g.day = today(); save() }
}
const wall = (b, q, col, r) => b.n ? `<ol class="wall">${[...b.owns.values()].map(t => `<li class="${t.p === store.me ? 'me' : ''}">${swatch(col.get(t.p))}<b>${esc(nameOf(q, t.k))}</b><span>${t.p === store.me ? 'You' : esc(showName(r, t.n))}</span></li>`).join('')}</ol>` : '<p>Nothing was taken.</p>';
let weekData = null;
function week() { const e = $('#week'); if (!e || !weekData || weekData.room !== room) return; const { b } = now(), m = new Map(weekData.m); for (const p of b.ppl) { const o = m.get(p.p) || { n: p.n, pts: 0 }; m.set(p.p, { n: p.n, pts: o.pts + p.pts }) } if (!weekData.days || !m.size) return; const l = [...m].sort((x, y) => y[1].pts - x[1].pts).slice(0, 8); e.innerHTML = `<h3>This week, since Monday</h3><ol class="wk">${l.map(([p, o]) => `<li class="${p === store.me ? 'me' : ''}"><b>${p === store.me ? 'You' : esc(o.n)}</b><i>${o.pts}</i></li>`).join('')}</ol>` }
async function side() { // yesterday's board, and this week's table for groups
  const r = room, d = today(); weekData = null; if (solo(r)) return; try {
    const y = isPub(r) ? [] : await past(d - 1, r); if (room !== r) return;
    if (y.length) { const b = rank(y), w = b.ppl[0], q = qOn(d - 1), box = $('#yday'), tie = b.ppl.filter(p => p.pts === w.pts); if (box) { box.hidden = false; box.innerHTML = `<h2>Yesterday</h2><p>${esc(q.q)}. ${w.pts ? `${tie.length > 1 ? esc(list(tie.map(p => p.p === store.me ? 'you' : p.n))).replace(/^you/, 'You') + ' tied' : w.p === store.me ? 'You won' : esc(w.n) + ' won'} with ${w.pts}.` : 'Nobody scored.'}</p><details><summary>See who had what</summary>${wall(b, q, colours(b), r)}</details>` } }
    if (!isPub(r)) { const back = (new Date(d * 864e5).getUTCDay() + 6) % 7, m = new Map(); let days = 0; for (const x of await Promise.all(Array.from({ length: back }, (_, i) => past(d - 1 - i, r)))) { if (x.length) days++; for (const p of rank(x).ppl) { const o = m.get(p.p) || { n: p.n, pts: 0 }; m.set(p.p, { n: o.n, pts: o.pts + p.pts }) } } if (room !== r) return; weekData = { room: r, m, days }; week() }
  } catch {}
}
const awake = () => { seen = Date.now() };
function poll() { // checks often while you're playing, and eases off when you're not
  clearTimeout(tick); if (!room) return; const idle = Date.now() - seen, wait = idle < 6e4 ? 8e3 : idle < 3e5 ? 2e4 : 6e4;
  tick = setTimeout(async () => { const r = room; if (today() !== shown) return route(); if (!document.hidden && !busy) try { const n = now().b.n, had = new Set((boards.get(today() + '-' + r) || new Map()).keys()), { news } = await pull(today(), r); if (room !== r) return; if (news && !busy) { paint(); const { b, q } = now(), m = b.n - n, hit = b.all.find(t => !had.has(t.id) && !t.hit && t.p !== store.me && b.owns.get(t.k) && b.owns.get(t.k).p === store.me); if (hit) { last = { html: `<div class="res yes">${lounger({ i: colours(b).get(store.me), me: 1 })}<div role="status"><h2>${esc(showName(r, hit.n))} just tried ${esc(nameOf(q, hit.k))}</h2><p>It’s yours, so you get 10 points.</p></div></div>` }; paint() } else if (m > 0 && now().left > 0 && !draft && !$('#say').textContent) say(m === 1 ? 'Someone just took one.' : `${m} more just went.`) } } catch {} if (room === r) poll() }, wait);
}
async function submit(text) {
  if (busy || !text.trim()) return; awake(); if (today() !== shown) return route();
  const { q, b, mine } = now(), j = draft && norm(text) === draft.t ? { hit: draft.e } : judge(q, text);
  if (j.say) return say(esc(j.say));
  if (j.maybe) { draft = { t: norm(text), e: j.maybe }; say(`Did you mean <b>${esc(cap(j.maybe.name))}</b>? <button class="btn small" id="yes">Yes, take it</button>`); $('#yes').onclick = () => submit(text); return }
  if (!j.hit) return say(`“${esc(text.trim())}” isn’t on our list. That didn’t cost you a guess.`);
  const e = j.hit, r = room, g = today() + '-' + r, own = mine.find(t => t.k === e.k); if (own) return say(own.hit ? `You already own ${esc(cap(e.name))}.` : `You’ve tried ${esc(cap(e.name))}. It’s still taken.`);
  busy = true; draft = null; const go = $('#f button'), inp = $('#in'); go.disabled = inp.readOnly = true; say('Checking…');
  try {
    await pull(today(), r); const id = store.me + '_' + now().mine.length, n = myName(r), have = () => boards.get(g).get(id); if (now().left <= 0) throw 0;
    const attempt = async fn => { try { await fn() } catch (x) { await pull(today(), r, true); if (!have()) throw x } };
    if (now().b.owns.has(e.k)) await attempt(() => src(r).miss(g, id, e.k, n));
    else try { await attempt(() => src(r).take(g, id, e.k, n)) } catch (x) { if (!now().b.owns.has(e.k)) throw x; await attempt(() => src(r).miss(g, id, e.k, n)) }
    await pull(today(), r, !have()); if (room !== r) return; const t = have(); if (!t) throw 0;
    const s = now().b, o = s.owns.get(t.k), col = colours(s); typed = '';
    last = { html: t.hit ? `<div class="res yes">${lounger({ i: col.get(store.me), me: 1, c: 'new' })}<div role="status"><h2>${esc(cap(e.name))} is yours</h2><p>${o.v} points, and 10 more every time someone else tries it.</p></div></div>` : `<div class="res no">${sleeper(col.get(o.p), num(o.p))}<div role="status"><h2>Taken by ${esc(showName(r, o.n))}</h2><p>${esc(cap(e.name))} went at ${at(o.t)}. Your guess is gone, and they get 10 points.</p></div></div>` };
    if (inp.isConnected) { inp.value = ''; say('') } paint(); $('#res').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  } catch { if (room === r) say(now().left <= 0 ? 'You’ve used all five guesses today.' : 'That didn’t go through, so your guess is safe. Try again.'); if (room === r) paint() }
  finally { busy = false; if (go.isConnected) { go.disabled = inp.readOnly = false; if (matchMedia('(pointer:fine)').matches) inp.focus({ preventScroll: true }) } }
}
async function share(result) {
  const { b, mine, q } = now(), pts = (b.ppl.find(p => p.p === store.me) || { pts: 0 }).pts, url = HOME + (isPub(room) ? '#public' : '#g-' + room), low = q.q[0].toLowerCase() + q.q.slice(1);
  const text = result ? `Taken: ${q.q}\n${mine.map(t => t.hit ? '✅' : '❌').join('')} ${pts} points\n${b.n} names gone. Is yours one of them?\n${url}` : `Play Taken with me. Today: ${low}. If I say it first, you can’t have it.\n${url}`;
  if (navigator.share && matchMedia('(pointer:coarse)').matches) try { return await navigator.share({ text }) } catch (e) { if (e.name === 'AbortError') return }
  const btn = $(result ? '#shr' : '#inv') || $('#inv'); try { await navigator.clipboard.writeText(text); const was = btn.textContent; btn.textContent = 'Copied. Paste it to your friends'; setTimeout(() => { if (btn.isConnected) btn.textContent = was }, 2500) } catch { prompt('Copy this and send it to your friends', text.replace(/\n/g, ' ')) }
}
addEventListener('hashchange', route);
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (today() !== shown) return route(); if (room && $('#grid')) { awake(); pull(today(), room).then(({ news }) => { if (news && !busy) paint(); poll() }).catch(() => {}) } });
if (self.TAKEN_TEST) self.TAKEN_TEST({ QS, qOn, judge, index, norm, worth });
route();
}
