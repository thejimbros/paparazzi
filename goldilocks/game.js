/* Goldilocks: 100 people were asked. Find the answer exactly 50 of them gave. */
(() => {
const $ = s => document.querySelector(s), KEY = 'goldilocks-50', LINK = 'https://thejimbros.github.io/paparazzi/goldilocks/', FIRST = 20812, PER = 5;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const today = () => { const d = new Date; return Math.max(FIRST, Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5)) };

/* ---------- questions ---------- */
const L = GOLD.trim().split('\n'), Q = []; for (let i = 0; i < L.length; i += 2) Q.push({ q: L[i], raw: L[i + 1] });
const load = q => { if (!q.a) q.a = q.raw.split(';').map(s => { const i = s.lastIndexOf('~'), n = s.slice(0, i).split('='); return { n, p: +s.slice(i + 1) } }); return q };
const setFor = d => { const days = Q.length / PER | 0, i = (d - FIRST) % days; return Q.slice(i * PER, i * PER + PER).map(load) };
// the answer closest to 50 is always worth 100, and every person further away than that costs 2, so any day can reach 500
const off = p => Math.abs(50 - p), gap = q => q.g ??= Math.min(...load(q).a.map(a => off(a.p))), points = (q, p) => Math.max(0, 100 - 2 * Math.max(0, off(p) - gap(q)));
const side = p => p > 55 ? 'hot' : p < 45 ? 'cold' : 'right', kind = (q, p) => points(q, p) >= 90 ? 'right' : p > 50 ? 'hot' : 'cold';
const nearest = (q, not) => q.a.filter(a => a !== not).sort((a, b) => off(a.p) - off(b.p) || b.p - a.p).slice(0, 3);

/* ---------- reading what someone typed ---------- */
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9@]+/g, '');
const index = q => { if (!q.x) { q.x = new Map; for (const a of q.a) for (const n of a.n) for (const k of [norm(n), norm(n.replace(/^the /i, ''))]) if (k && !q.x.has(k)) q.x.set(k, a) } return q.x };
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9; let p2, p = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1) } p2 = p; p = r }
  return p[b.length];
}
const forms = s => { const out = [norm(s), norm(s.replace(/^\s*(the|a|an|some|my|your|go|to|have|having|going|playing|play|doing|do)\s+/i, ''))]; for (const t of [...out]) if (t.length > 3) { if (t.endsWith('ves')) out.push(t.slice(0, -3) + 'f', t.slice(0, -3) + 'fe'); if (t.endsWith('ies')) out.push(t.slice(0, -3) + 'y'); if (t.endsWith('es')) out.push(t.slice(0, -2)); if (t.endsWith('s')) out.push(t.slice(0, -1)); else out.push(t + 's', t + 'es', t.replace(/y$/, 'ies')) } return out };
// hit is certain, maybe is a few worth asking about, neither means it isn't on the list
function judge(q, text) {
  const x = index(q), s = String(text).trim(), k = norm(s); if (!k) return {}; for (const t of forms(s)) if (x.has(t)) return { hit: x.get(t) };
  const noun = norm(q.q.split(' ').pop()).replace(/s$/, ''), m = s.match(/^(.+?)\s+(\S+)$/); if (m && norm(m[2]).replace(/s$/, '') === noun) for (const t of forms(m[1])) if (x.has(t)) return { hit: x.get(t) };
  if (k.length > 3) { const max = k.length > 12 ? 3 : k.length > 6 ? 2 : 1; let best = 9, who = new Set; for (const [n, a] of x) { if (n.length < 4) continue; const d = dist(k, n, max); if (d < best) { best = d; who = new Set([a]) } else if (d === best) who.add(a) } if (best <= max && who.size < 4) return { maybe: [...who] } }
  const w = s.split(/[\s-]+/); for (let i = 1; i < w.length; i++) for (const part of [w.slice(i), w.slice(0, -i)]) if (part.join('').length > 2) for (const t of forms(part.join(' '))) if (x.has(t)) return { maybe: [x.get(t)] };
  return {};
}

/* ---------- what this device remembers: { day: [[answer, number, points], ...] } ---------- */
let store = {}; try { const s = JSON.parse(localStorage[KEY]); if (s && typeof s === 'object' && !Array.isArray(s)) for (const d in s) if (/^\d+$/.test(d) && Array.isArray(s[d]) && s[d].length <= PER && s[d].every(x => Array.isArray(x) && x[1] >= 0 && x[1] <= 100)) store[d] = s[d] } catch (e) { }
const save = () => { try { localStorage[KEY] = JSON.stringify(store) } catch (e) { } };
// points are kept as they were scored, so later changes to the questions never touch an old day
for (const d in store) store[d].forEach((x, i) => { if (!(x[2] >= 0 && x[2] <= 100)) x[2] = points(setFor(+d)[i], x[1]) });
const total = d => (store[d] || []).reduce((n, x) => n + x[2], 0), finished = d => (store[d] || []).length === PER;

/* ---------- screens ---------- */
let day = today(), set = setFor(day), timer = 0;
const page = (h, c) => { cancelAnimationFrame(timer); document.body.className = c; $('main').innerHTML = h; scrollTo(0, 0) };
const top = s => `<header><span class="logo">Goldilocks</span><span>${s}</span></header>`;
const cols = l => `<div class="cols" aria-hidden="true">${l.map(([p, k]) => `<div class="col ${k}" style="--p:${p}"><i></i><b>${p}</b></div>`).join('')}</div>`;

function start() { day = today(); set = setFor(day); const n = (store[day] || []).length; n === PER ? done() : n ? ask() : home() }
function home() {
  page(`<section><h1>Goldilocks</h1><p class="big">100 people were asked the same question. Find the answer exactly 50 of them gave.</p><button class="btn" id="go">Play today’s five</button></section>
  <section class="how"><h2>Name something in a pencil case</h2>${cols([[91, 'hot'], [50, 'right'], [8, 'cold']])}<div class="caps"><div><b>Pencil</b><span>Too common</span></div><div><b>Ruler</b><span>Just right</span></div><div><b>Protractor</b><span>Too rare</span></div></div>
  <p>The closest answer to 50 scores 100. Every person further away costs 2 points. You get one answer per question.</p><p class="small">The 100 people are imaginary. Each one listed every answer they could think of, and the numbers are estimates, not a survey.</p></section>`, 'home');
  $('#go').onclick = ask;
}
function ask() {
  const i = (store[day] || []).length; if (i >= PER) return done(); const q = set[i];
  page(`${top(`${i ? total(day) + ' points, ' : ''}${i + 1} of ${PER}`)}<form autocomplete="off"><h1>Name ${esc(q.q)}</h1><input id="a" aria-label="Your answer" placeholder="Your answer" maxlength="44" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"><button class="btn">Lock it in</button></form><div class="msg" role="status"></div>`, 'ask');
  const box = $('#a'), msg = $('.msg'); box.focus({ preventScroll: true }); box.oninput = () => msg.innerHTML = '';
  $('form').onsubmit = e => {
    e.preventDefault(); const s = box.value.trim(); if (!norm(s)) return box.focus(); const r = judge(q, s); if (r.hit) return lock(q, r.hit);
    if (!r.maybe) { msg.innerHTML = `<p>“${esc(s)}” isn’t on the list. Try something else, it’s free.</p>`; return box.select() }
    const one = r.maybe.length === 1; msg.innerHTML = `<p>Did you mean ${one ? esc(r.maybe[0].n[0]) + '?' : 'one of these?'}</p>${r.maybe.map(a => `<button type="button" class="y">${one ? 'Yes, lock it in' : esc(a.n[0])}</button>`).join('')}<button type="button" id="n">No</button>`;
    msg.querySelectorAll('.y').forEach((b, i) => b.onclick = () => lock(q, r.maybe[i])); $('#n').onclick = () => { msg.innerHTML = ''; box.select(); box.focus() }; $('.y').focus();
  };
}
// falls from 100, always hesitates around 50, then either stops or drops away
function path(p) {
  const out = t => 1 - (1 - t) ** 3, legs = p > 55 ? [[100, p, 900 + (100 - p) * 26, out]] : p >= 45 ? [[100, 62, 850, t => t], [62, p, 1700, out]] : [[100, 62, 850, t => t], [62, 46, 1150, t => t], [46, p, 500 + (46 - p) * 16, out]];
  return ms => { for (const [a, b, len, f] of legs) { if (ms < len) return a + (b - a) * f(ms / len); ms -= len } return null };
}
function lock(q, a) {
  const l = store[day] = store[day] || [], i = l.length; if (i >= PER || set[i] !== q) return; const pts = points(q, a.p); l.push([a.n[0], a.p, pts]); save();
  const near = nearest(q, a).filter(x => off(x.p) < off(a.p)), best = pts === 100, last = l.length === PER;
  page(`<div class="reveal"><div class="stage hot"><div class="fill"></div>${[10, 20, 30, 40, 60, 70, 80, 90].map(n => `<div class="tick" style="bottom:${n}%"></div>`).join('')}<div class="tick mid" style="bottom:50%"><b>50</b></div><div class="num" aria-hidden="true">100</div></div><div class="panel" aria-live="polite"><p class="wait">Name ${esc(q.q)}<b>${esc(a.n[0])}</b></p></div></div>`, 'drop');
  const stage = $('.stage'), fill = $('.fill'), num = $('.num'), show = v => { fill.style.top = 100 - v + '%'; num.textContent = Math.round(v); stage.className = 'stage ' + side(Math.round(v)) };
  let over = false; const end = () => {
    if (over) return; over = true; cancelAnimationFrame(timer); show(a.p); stage.className = `stage still ${kind(q, a.p)}${best ? ' best' : ''}`; try { navigator.vibrate && navigator.vibrate(best ? [30, 60, 30] : 20) } catch (e) { }
    $('.panel').innerHTML = `<div class="after"><div class="ver"><h2>${best ? 'Just right' : `${pts >= 90 ? 'Just ' : ''}${a.p > 50 ? 'too common' : 'too rare'}`.replace(/^./, c => c.toUpperCase())}</h2><b>${pts} points</b></div><div class="near"><p>${a.p} of 100 people said ${esc(a.n[0])}. ${best ? 'Nothing was closer to 50.' : 'These were closer to 50:'}</p>${best ? '' : `<ul>${near.map(x => `<li><span>${esc(x.n[0])}</span><b>${x.p}</b></li>`).join('')}</ul>`}</div><button class="btn">${last ? 'See your score' : 'Next question'}</button></div>`;
    $('.panel .btn').onclick = last ? done : ask; $('.panel .btn').focus({ preventScroll: true });
  };
  show(100); if (matchMedia('(prefers-reduced-motion:reduce)').matches) return end();
  const f = path(a.p), t0 = performance.now(); const tick = t => { const v = f(Math.max(0, t - t0)); if (v === null) return end(); show(v); timer = requestAnimationFrame(tick) }; timer = requestAnimationFrame(tick); stage.onclick = end;
}
// every answer to one question, commonest first, with a line at 50
const board = (q, mine) => { const l = q.a.filter(a => a.p > 4 || a.n[0] === mine).sort((a, b) => b.p - a.p); let cut = false; return `<ol>${l.map(a => { const line = !cut && a.p < 50; cut ||= line; return `<li class="${kind(q, a.p)}${line ? ' line' : ''}${a.n[0] === mine ? ' me' : ''}" style="--p:${a.p}"><span>${esc(a.n[0])}</span><b>${a.p}</b></li>` }).join('')}</ol>` };
const left = () => { const d = new Date, m = Math.max(1, Math.ceil((new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1) - d) / 6e4)); return m > 59 ? `${m / 60 | 0}h ${m % 60}m` : `${m}m` };
function done() {
  const l = store[day], n = total(day), all = Object.keys(store).filter(finished).map(Number), sum = all.map(total); let run = 0; for (let d = day; finished(d); d--) run++;
  const lean = l.reduce((s, x) => s + (x[2] < 90 ? Math.sign(x[1] - 50) : 0), 0);
  page(`${top('No. ' + (day - FIRST + 1))}<h1>${n}<small>/ 500</small></h1><p class="big">${n === 500 ? 'Perfect. All five just right.' : n >= 450 ? 'Nearly perfect.' : lean > 2 ? 'You go too obvious.' : lean < -2 ? 'You go too obscure.' : n >= 350 ? 'You read people well.' : 'All over the place.'}</p>${cols(l.map((x, i) => [x[1], kind(set[i], x[1])]))}
  <button class="btn" id="share">Share your score</button><div class="sent" role="status"></div>
  <section class="list"><p>Tap a question to see every answer.</p>${l.map((x, i) => { const b = nearest(set[i])[0]; return `<details><summary><span>Name ${esc(set[i].q)}</span><b>${esc(x[0])}</b><b>${x[1]}</b><span>${x[2]} points. ${x[2] < 100 ? `Best was ${esc(b.n[0])}, ${b.p}.` : 'Nothing was closer.'}</span></summary>${board(set[i], x[0])}</details>` }).join('')}</section>
  <div class="fact"><div><b>${run}</b> in a row</div><div><b>${all.length}</b> played</div><div><b>${Math.round(sum.reduce((a, b) => a + b, 0) / sum.length)}</b> average</div><div><b>${Math.max(...sum)}</b> best</div></div><p class="big">Next five in <span id="left">${left()}</span></p>`, 'done');
  $('#share').onclick = async () => {
    const text = `Goldilocks ${day - FIRST + 1}: ${n}/500\n${l.map((x, i) => ({ hot: '🔴', right: '🟡', cold: '🔵' })[kind(set[i], x[1])] + x[1]).join(' ')}\n${LINK}`, say = $('.sent');
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { return await navigator.share({ text }) } catch (e) { if (e.name === 'AbortError') return } }
    try { await navigator.clipboard.writeText(text); say.textContent = 'Copied. Paste it anywhere.' } catch (e) { say.innerHTML = `Copy this:<textarea readonly aria-label="Your score">${esc(text)}</textarea>`; $('textarea').select() }
  };
}
const fresh = () => { if (document.hidden) return; if (today() !== day && /home|done/.test(document.body.className)) start(); else if ($('#left')) $('#left').textContent = left() };
document.addEventListener('visibilitychange', fresh); setInterval(fresh, 2e4);
self.G50 = { judge, Q, load, points, nearest, path, setFor, gap, kind };
start();
})();
