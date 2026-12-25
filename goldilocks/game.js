/* Goldilocks: 100 people were asked. Find the answer exactly 50 of them gave. */
(() => {
const $ = s => document.querySelector(s), KEY = 'goldilocks-50', LINK = 'https://thejimbros.github.io/paparazzi/goldilocks/', FIRST = 20805, LAUNCH = 20812, PER = 5;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const today = () => { const d = new Date; return Math.max(LAUNCH, Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5)) };

const dateOf = d => new Date(d * 864e5), iso = d => dateOf(d).toISOString().slice(0, 10), MONTHS = 'January February March April May June July August September October November December'.split(' ');
const short = d => `${dateOf(d).getUTCDate()} ${MONTHS[dateOf(d).getUTCMonth()].slice(0, 3)}`, long = d => `${'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[dateOf(d).getUTCDay()]} ${short(d)}`;

/* ---------- questions: "# Theme" starts a day, then five pairs of lines. A theme ending in ! belongs to its date and is skipped when the days come round again ---------- */
const Q = [], DAYS = []; { const l = GOLD.trim().split('\n'); for (let i = 0; i < l.length; i++) if (l[i].startsWith('# ')) DAYS.push({ name: l[i].slice(2).replace(/!$/, ''), once: l[i].endsWith('!'), qs: [] }); else { const q = { q: l[i], raw: l[++i] }; Q.push(q); DAYS[DAYS.length - 1].qs.push(q) } }
const LOOP = DAYS.filter(x => !x.once), plan = d => DAYS[d - FIRST] || LOOP[(d - FIRST - DAYS.length) % LOOP.length], full = q => /\?$/.test(q.q) ? q.q : 'Name ' + q.q;
const load = q => { if (!q.a) q.a = q.raw.split(';').map(s => { const i = s.lastIndexOf('~'), n = s.slice(0, i).split('='); return { n, p: +s.slice(i + 1) } }); return q };
const setFor = d => plan(d).qs.map(load);
// the answer closest to 50 is always worth 100, and every person further away than that costs 2, so any day can reach 500
const off = p => Math.abs(50 - p), gap = q => q.g ??= Math.min(...load(q).a.map(a => off(a.p))), points = (q, p) => Math.max(0, 100 - 2 * Math.max(0, off(p) - gap(q)));
const side = p => p > 55 ? 'hot' : p < 45 ? 'cold' : 'right', kind = (q, p) => points(q, p) >= 90 ? 'right' : p > 50 ? 'hot' : 'cold';
const nearest = (q, not) => q.a.filter(a => a !== not).sort((a, b) => off(a.p) - off(b.p) || b.p - a.p).slice(0, 3);

/* ---------- reading what someone typed ---------- */
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9@]+/g, '');
const index = q => { if (!q.x) { q.x = new Map; for (const a of q.a) for (const n of a.n) for (const k of [norm(n), norm(n.replace(/^the /i, ''))]) if (k && !q.x.has(k)) q.x.set(k, [a, n]) } return q.x };
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9; let p2, p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1) } p2 = p; p = r }
  return p[b.length];
}
const forms = s => { const out = [norm(s), norm(s.replace(/^\s*(the|a|an|some|my|your|go|to|have|having|going|playing|play|doing|do)\s+/i, ''))]; for (const t of [...out]) if (t.length > 3) { if (t.endsWith('ves')) out.push(t.slice(0, -3) + 'f', t.slice(0, -3) + 'fe'); if (t.endsWith('ies')) out.push(t.slice(0, -3) + 'y'); if (t.endsWith('es')) out.push(t.slice(0, -2)); if (t.endsWith('s')) out.push(t.slice(0, -1)); else out.push(t + 's', t + 'es', t.replace(/y$/, 'ies')) } return out };
// "scroll through my phone" and "phone": compare the words that matter, whatever their ending
const SAME = { loo: 'toilet', telly: 'tv', television: 'tv', movie: 'film', trash: 'rubbish', garbage: 'rubbish', vacuum: 'hoover', couch: 'sofa', mom: 'mum', pajama: 'pyjama', sneaker: 'trainer', bike: 'bicycle' };
const stem = w => { w = norm(w); if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3).replace(/([^aeiouls])\1$/, '$1'); else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1); w = SAME[w] || w; return w.length > 3 ? w.replace(/e$/, '').replace(/y$/, 'i') : w };
const words = s => String(s).replace(/['’]/g, '').split(/[^\p{L}\p{N}]+/u).map(stem).filter(Boolean), DULL = new Set('the a an some any my your their our his her its i id im we they people you would will just really someone somebody something thing'.split(' ').map(stem)), LINK_WORDS = new Set('to of it in on at for up with and go do have get be by from out off down make take put more about is are was too so then them if when use lot'.split(' ').map(stem));
const plain = s => words(s).filter(w => !DULL.has(w)), core = s => plain(s).filter(w => !LINK_WORDS.has(w));
const loose = q => { if (!q.w) { q.w = new Map; q.c = []; for (const a of q.a) for (const n of a.n) { const k = plain(n).join(' '), c = core(n); if (k && !q.w.has(k)) q.w.set(k, [a, n]); if (c.length) q.c.push([c, a, n]) } } return q };
// hit is certain, maybe is a few worth asking about, neither means it isn't on the list. "as" is the wording that matched, so people see the answer they gave
function judge(q, text) {
  const x = index(q), s = String(text).trim(), k = norm(s), yes = ([a, n]) => ({ hit: a, as: n }), ask = l => ({ maybe: l.map(e => e[0]), as: l.map(e => e[1]) }); if (!k) return {}; for (const t of forms(s)) if (x.has(t)) return yes(x.get(t));
  const noun = norm(q.q.split(' ').pop()).replace(/s$/, ''), m = s.match(/^(.+?)\s+(\S+)$/); if (m && norm(m[2]).replace(/s$/, '') === noun) for (const t of forms(m[1])) if (x.has(t)) return yes(x.get(t));
  const say = plain(s).join(' '); if (say && loose(q).w.has(say)) return yes(q.w.get(say));
  if (k.length > 3) { const max = k.length > 12 ? 3 : k.length > 6 ? 2 : 1; let best = 9, who = new Map; for (const [n, e] of x) { if (n.length < 4) continue; const d = dist(k, n, max); if (d < best) { best = d; who = new Map([e]) } else if (d === best && !who.has(e[0])) who.set(...e) } if (best <= max && who.size < 4) return ask([...who]) }
  const t = core(s), found = new Map; if (t.length) for (const [c, a, name] of loose(q).c) { const n = c.filter(x => t.includes(x)).length, v = n - Math.abs(c.length - t.length) / 10; if (n && (n === c.length || n === t.length) && !(found.get(a)?.[1] >= v)) found.set(a, [name, v]) }
  if (found.size) return ask([...found].sort((a, b) => b[1][1] - a[1][1] || b[0].p - a[0].p).slice(0, 3).map(([a, [n]]) => [a, n]));
  const w = s.split(/[\s-]+/); for (let i = 1; i < w.length; i++) for (const part of [w.slice(i), w.slice(0, -i)]) if (part.join('').length > 2) for (const t of forms(part.join(' '))) if (x.has(t)) return ask([x.get(t)]);
  return {};
}
// near misses of the main name (plurals, common misspellings) show the main name
const shown = (a, n) => { const m = a.n[0], k = norm(n), j = norm(m); return !n || k === j || k[0] === j[0] && k.length > 5 && dist(k, j, 2) <= 2 ? m : n.replace(/^./, c => c.toUpperCase()) };

/* ---------- what this device remembers: { day: [[answer, number, points], ...] } ---------- */
let store = {}; try { const s = JSON.parse(localStorage[KEY]); if (s && typeof s === 'object' && !Array.isArray(s)) for (const d in s) if (/^\d+$/.test(d) && +d >= FIRST && Array.isArray(s[d]) && s[d].length <= PER && s[d].every(x => Array.isArray(x) && x[1] >= 0 && x[1] <= 100)) store[d] = s[d] } catch (e) { }
const save = () => { try { localStorage[KEY] = JSON.stringify(store) } catch (e) { } };
// points are kept as they were scored, so later changes to the questions never touch an old day
for (const d in store) store[d].forEach((x, i) => { if (!(x[2] >= 0 && x[2] <= 100)) x[2] = points(setFor(+d)[i], x[1]) });
// days first played after their date, which don't count towards days in a row
let late = []; try { const l = JSON.parse(localStorage[KEY + '-late']); if (Array.isArray(l)) late = l.filter(Number.isInteger) } catch (e) { }
const total = d => (store[d] || []).reduce((n, x) => n + x[2], 0), finished = d => (store[d] || []).length === PER, colour = x => x[2] >= 90 ? 'right' : x[1] > 50 ? 'hot' : 'cold';
const stats = () => { const all = Object.keys(store).map(Number).filter(finished), sum = all.map(total), on = d => finished(d) && !late.includes(d); if (!all.length) return ''; let run = 0, d = today(); if (!on(d)) d--; for (; on(d); d--) run++; return `<div class="fact"><div><b>${run}</b> in a row</div><div><b>${all.length}</b> played</div><div><b>${Math.round(sum.reduce((a, b) => a + b, 0) / sum.length)}</b> average</div><div><b>${Math.max(...sum)}</b> best</div></div>` };

/* ---------- screens ---------- */
let day = today(), set = setFor(day), seen = day, timer = 0;
const page = (h, c) => { cancelAnimationFrame(timer); document.body.className = c; $('main').innerHTML = h; scrollTo(0, 0) };
const top = s => `<header><a class="logo" href="#">Goldilocks</a><span>${s}</span></header>`;
const cols = l => `<div class="cols" aria-hidden="true">${l.map(([p, k]) => `<div class="col ${k}" style="--p:${p}"><i></i><b>${p}</b></div>`).join('')}</div>`;

// the address picks the screen: nothing is today, #days is the archive, #2026-12-19 is that day
const clean = go => { try { history[go ? 'pushState' : 'replaceState'](null, '', location.pathname + location.search) } catch (e) { } };
function route() {
  const h = location.hash.slice(1), d = /^\d{4}-\d\d-\d\d$/.test(h) ? Date.parse(h) / 864e5 : 0; seen = today(); if (h === 'days') return days();
  const known = d >= FIRST && d <= seen; if (h && !known) clean(); day = known ? d : seen; set = setFor(day); const n = (store[day] || []).length; n === PER ? done() : n || day !== seen && Object.keys(store).length ? ask() : home();
}
function home() {
  const live = day === today(), n = (store[day] || []).length;
  page(`<section><h1>Goldilocks</h1><p class="big">100 people were asked the same question. Find the answer exactly 50 of them gave.</p><p class="theme">${live ? 'Today' : long(day)}<b>${esc(plan(day).name)}</b></p><button class="btn" id="go">${n === PER ? 'See your score' : n ? 'Carry on' : live ? 'Play today’s five' : 'Play these five'}</button><a class="btn two" href="${live ? '#days' : '#'}">${live ? 'Play an earlier day' : 'Play today’s instead'}</a></section>
  <section class="how"><h2>Name something in a pencil case</h2>${cols([[91, 'hot'], [50, 'right'], [8, 'cold']])}<div class="caps"><div><b>Pencil</b><span>Too common</span></div><div><b>Ruler</b><span>Just right</span></div><div><b>Protractor</b><span>Too rare</span></div></div>
  <p>The closest answer to 50 scores 100. Every person further away costs 2 points. You get one answer per question.</p><p class="small">The 100 people are imaginary. Each one listed every answer they could think of, and the numbers are estimates, not a survey.</p></section>`, 'home');
  $('#go').onclick = n === PER ? done : ask;
}
// the archive, newest first
function days() {
  let month = '', h = ''; for (let d = today(); d >= FIRST; d--) {
    const m = `${MONTHS[dateOf(d).getUTCMonth()]} ${dateOf(d).getUTCFullYear()}`, l = store[d] || [], over = finished(d); if (m !== month) { h += `${month ? '</ul>' : ''}<h2>${month = m}</h2><ul>`; }
    h += `<li><a href="#${d === today() ? '' : iso(d)}"><b>${esc(plan(d).name)}</b><span>${long(d)}${d === today() ? ', today' : ''}</span>${over ? `<i aria-hidden="true">${l.map(x => `<u class="${colour(x)}" style="--p:${x[1]}"></u>`).join('')}</i>` : ''}<strong>${over ? total(d) : l.length ? `${l.length} of ${PER}` : 'Play'}</strong></a></li>`;
  }
  page(`${top('')}<h1>Every day so far</h1>${stats()}<div class="all">${h}</ul></div>`, 'days');
}
function ask() {
  const i = (store[day] || []).length; if (i >= PER) return done(); const q = set[i];
  page(`${top(`${i ? total(day) + ' points, ' : ''}${i + 1} of ${PER}`)}<form autocomplete="off"><p class="theme">${esc(plan(day).name)}</p><h1${q.q.length > 38 ? ' class="lots"' : ''}>${esc(full(q))}</h1><input id="a" aria-label="Your answer" placeholder="Your answer" maxlength="44" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="btn">Lock it in</button></form><div class="msg" role="status"></div>`, 'ask');
  const box = $('#a'), msg = $('.msg'); box.focus({ preventScroll: true }); box.oninput = () => msg.innerHTML = '';
  $('form').onsubmit = e => {
    e.preventDefault(); const s = box.value.trim(); if (!norm(s)) return box.focus(); const r = judge(q, s); if (r.hit) return lock(q, r.hit, shown(r.hit, r.as)); const names = r.maybe && r.maybe.map((a, i) => shown(a, r.as[i]));
    if (!r.maybe) { msg.innerHTML = `<p>“${esc(s)}” isn’t on the list. Try something else, it’s free.</p>`; return box.select() }
    const one = r.maybe.length === 1; msg.innerHTML = `<p>Did you mean ${one ? esc(names[0]) + '?' : 'one of these?'}</p>${names.map(n => `<button type="button" class="y">${one ? 'Yes, lock it in' : esc(n)}</button>`).join('')}<button type="button" id="n">No</button>`;
    msg.querySelectorAll('.y').forEach((b, i) => b.onclick = () => lock(q, r.maybe[i], names[i])); $('#n').onclick = () => { msg.innerHTML = ''; box.select(); box.focus() }; $('.y').focus();
  };
}
// falls from 100, always hesitates around 50, then either stops or drops away
function path(p) {
  const out = t => 1 - (1 - t) ** 3, legs = p > 55 ? [[100, p, 900 + (100 - p) * 26, out]] : p >= 45 ? [[100, 62, 850, t => t], [62, p, 1700, out]] : [[100, 62, 850, t => t], [62, 46, 1150, t => t], [46, p, 500 + (46 - p) * 16, out]];
  return ms => { for (const [a, b, len, f] of legs) { if (ms < len) return a + (b - a) * f(ms / len); ms -= len } return null };
}
function lock(q, a, name) {
  const l = store[day] = store[day] || [], i = l.length; if (i >= PER || set[i] !== q) return; const pts = points(q, a.p); if (today() > day + (i ? 1 : 0) && !late.includes(day)) { late.push(day); try { localStorage[KEY + '-late'] = JSON.stringify(late) } catch (e) { } } l.push([name, a.p, pts]); save();
  const near = nearest(q, a).filter(x => off(x.p) < off(a.p)), best = pts === 100, last = l.length === PER;
  page(`<div class="reveal"><div class="stage hot"><div class="fill"></div>${[10, 20, 30, 40, 60, 70, 80, 90].map(n => `<div class="tick" style="bottom:${n}%"></div>`).join('')}<div class="tick mid" style="bottom:50%"><b>50</b></div><div class="num" aria-hidden="true">100</div></div><div class="panel" aria-live="polite"><p class="wait">${esc(full(q))}<b>${esc(name)}</b></p></div></div>`, 'drop');
  const stage = $('.stage'), fill = $('.fill'), num = $('.num'), show = v => { fill.style.top = 100 - v + '%'; num.textContent = Math.round(v); stage.className = 'stage ' + side(Math.round(v)) };
  let over = false; const end = () => {
    if (over) return; over = true; cancelAnimationFrame(timer); show(a.p); stage.className = `stage still ${kind(q, a.p)}${best ? ' best' : ''}`; try { navigator.vibrate && navigator.vibrate(best ? [30, 60, 30] : 20) } catch (e) { }
    $('.panel').innerHTML = `<div class="after"><div class="ver"><h2>${best ? 'Just right' : `${pts >= 90 ? 'Just ' : ''}${a.p > 50 ? 'too common' : 'too rare'}`.replace(/^./, c => c.toUpperCase())}</h2><b>${pts} points</b></div><div class="near"><p>${a.p} of 100 people said ${esc(name)}. ${best ? 'Nothing was closer to 50.' : 'These were closer to 50:'}</p>${best ? '' : `<ul>${near.map(x => `<li><span>${esc(x.n[0])}</span><b>${x.p}</b></li>`).join('')}</ul>`}</div><button class="btn">${last ? 'See your score' : 'Next question'}</button></div>`;
    $('.panel .btn').onclick = last ? done : ask; $('.panel .btn').focus({ preventScroll: true });
  };
  show(100); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return end();
  const f = path(a.p), t0 = performance.now(); const tick = t => { const v = f(Math.max(0, t - t0)); if (v === null) return end(); show(v); timer = requestAnimationFrame(tick) }; timer = requestAnimationFrame(tick); stage.onclick = end;
}
// every answer to one question, commonest first, with a line at 50
const board = (q, mine) => { const me = q.a.find(a => a.n[0] === mine) || q.a.find(a => a.n.some(n => shown(a, n) === mine)), l = q.a.filter(a => a.p > 4 || a === me).sort((a, b) => b.p - a.p); let cut = false; return `<ol>${l.map(a => { const line = !cut && a.p < 50; cut ||= line; return `<li class="${kind(q, a.p)}${line ? ' line' : ''}${a === me ? ' me' : ''}" style="--p:${a.p}"><span>${esc(a === me ? mine : a.n[0])}</span><b>${a.p}</b></li>` }).join('')}</ol>` };
const left = () => { const d = new Date, m = Math.max(1, Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4)); return m > 59 ? `${m / 60 | 0}h ${m % 60}m` : `${m}m` };
function done() {
  const l = store[day], n = total(day), live = day === today(), name = plan(day).name;
  const lean = l.reduce((s, x) => s + (x[2] < 90 ? Math.sign(x[1] - 50) : 0), 0);
  page(`${top(long(day))}<p class="theme">${esc(name)}</p><h1>${n}<small>/ 500</small></h1><p class="big">${n === 500 ? 'Perfect. All five just right.' : n >= 450 ? 'Nearly perfect.' : lean > 2 ? 'You go too obvious.' : lean < -2 ? 'You go too obscure.' : n >= 350 ? 'You read people well.' : 'All over the place.'}</p>${cols(l.map(x => [x[1], colour(x)]))}
  <button class="btn" id="share">Share your score</button><div class="sent" role="status"></div><a class="btn two" href="#days">${live ? 'Play an earlier day' : 'Play another day'}</a>
  <section class="list"><p>Tap a question to see every answer.</p>${l.map((x, i) => { const b = nearest(set[i])[0]; return `<details><summary><span>${esc(full(set[i]))}</span><b>${esc(x[0])}</b><b>${x[1]}</b><span>${x[2]} points. ${x[2] < 100 ? `Best was ${esc(b.n[0])}, ${b.p}.` : 'Nothing was closer.'}</span></summary>${board(set[i], x[0])}</details>` }).join('')}</section>
  ${stats()}${live ? `<p class="theme next">Tomorrow<b>${esc(plan(day + 1).name)}</b>Ready in <span id="left">${left()}</span></p>` : ''}`, 'done');
  $('#share').onclick = async () => {
    const text = `Goldilocks, ${short(day)}\n${name}: ${n}/500\n${l.map(x => ({ hot: '🔴', right: '🟡', cold: '🔵' })[colour(x)] + x[1]).join(' ')}\n${LINK}${live ? '' : '#' + iso(day)}`, say = $('.sent');
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { return await navigator.share({ text }) } catch (e) { if (e.name === 'AbortError') return } }
    try { await navigator.clipboard.writeText(text); say.textContent = 'Copied. Paste it anywhere.' } catch (e) { say.innerHTML = `Copy this:<textarea readonly aria-label="Your score">${esc(text)}</textarea>`; $('textarea').select() }
  };
}
const fresh = () => { if (document.hidden) return; const c = document.body.className; if (today() !== seen && (c === 'days' || day === seen && /home|done/.test(c))) route(); else if ($('#left')) $('#left').textContent = left() };
document.addEventListener('visibilitychange', fresh); setInterval(fresh, 2e4); addEventListener('hashchange', route);
// the name at the top always goes to the front page
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.logo') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); clean(location.hash.length > 1); day = seen = today(); set = setFor(day); home() } });
self.G50 = { judge, Q, load, points, nearest, path, setFor, gap, kind, DAYS, plan, FIRST, today, shown };
route();
})();
