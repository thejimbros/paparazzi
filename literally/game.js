/* Literally: one picture, twelve everyday things, each drawn as what the words say. */
(() => {
const $ = s => document.querySelector(s), HOME = 'https://thejimbros.github.io/paparazzi/literally/', KEY = 'literally-v1';
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
let save = {}; try { save = JSON.parse(localStorage[KEY]) || {} } catch (e) { }
const keep = () => { try { localStorage[KEY] = JSON.stringify(save) } catch (e) { } };
// reading order: rows of three, left to right
for (const q of PICTURES) { const s = q.things.slice().sort((a, b) => a.at[1] - b.at[1]); q.things = [0, 3, 6, 9].flatMap(i => s.slice(i, i + 3).sort((a, b) => a.at[0] - b.at[0])) }

/* ---------- guesses ---------- */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9 ]+/g, '').trim().replace(/^the\s+/, '').replace(/\s+/g, '');
const dist = (a, b) => { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = r } return p[b.length] };
const exact = g => q.things.findIndex(t => t.a.some(a => norm(a) === g));
// for sayings: “a cat has got your tongue” is still the cat one
const loose = s => norm(s.toLowerCase().replace(/[’']/g, '').replace(/\b(the|a|an|your|my|his|her|their|you|its|it|is|of|in|on|to|when|has|have|got|get|getting|been|theres|there)\b/g, ' ').replace(/s\b/g, ''));
const close = g => { let best = -1, bd = 9; q.things.forEach((t, i) => t.a.forEach(a => { const n = norm(a), d = dist(g, n), ok = n.length > 9 ? 2 : n.length > 4 ? 1 : 0; if (d <= ok && d < bd) { bd = d; best = i } })); return best };
const rough = s => { const k = loose(s); let best = -1, bd = 9; if (k.length > 4) q.things.forEach((t, i) => t.a.forEach(a => { const n = loose(a), d = dist(k, n); if (d <= (n.length > 8 ? 2 : n.length > 4 ? 1 : 0) && d < bd) { bd = d; best = i } })); return best };

/* ---------- one picture ---------- */
let q, st, on = -1;
const worth = i => st.hints.includes(i) ? Math.ceil(q.things[i].pts / 2) : q.things[i].pts, total = () => st.got.reduce((s, i) => s + worth(i), 0), over = () => st.quit || st.got.length === q.things.length;
const lines = s => { if (s.length < 14) return [s]; const w = s.split(' '); let best = [s], m = 99; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), n = Math.max(a.length, b.length); if (n < m) { m = n; best = [a, b] } } return best };
function tag(t, i, missed) {
  const ls = lines(t.a[0]), w = Math.max(...ls.map(x => x.length)) * 18.5 + 36, h = ls.length * 36 + 14, [x, y] = t.at, cx = Math.max(w / 2 + 8, Math.min(992 - w / 2, x)), top = y - h - 8;
  return `<g transform="translate(${cx} ${top}) rotate(${i % 2 ? 2 : -2.5})"><g class="tag"><rect x="${-w / 2}" y="0" width="${w}" height="${h}" rx="13" fill="${missed ? '#ffe1dc' : '#fff'}"/>${ls.map((s, k) => `<text y="${36 + k * 36}" font-size="34" text-anchor="middle" stroke="none" fill="${missed ? '#c3241f' : '#20202c'}" font-weight="700" font-family="Gabarito,Arial,sans-serif">${esc(s)}</text>`).join('')}</g></g>`;
}
function draw() {
  $('#art').innerHTML = `<svg class="pic still" viewBox="0 0 1000 1250" stroke="#20202c" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" role="group" aria-label="A picture with ${q.things.length} ${q.kind} in it"><g class="scene">${q.scene}</g>${q.things.map((t, i) => `<g class="t" data-i="${i}" role="button" tabindex="0" aria-label="${esc(t.d)}"><g transform="translate(${t.at[0]} ${t.at[1]}) scale(${t.at[2]})"><g class="in">${t.art}</g></g></g>`).join('')}<g id="tags"></g></svg>`;
  document.querySelectorAll('.t').forEach(g => { const b = g.getBBox(), r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); for (const [k, v] of Object.entries({ class: 'hit', x: b.x, y: b.y, width: b.width, height: b.height, rx: 16, fill: 'transparent', stroke: 'none' })) r.setAttribute(k, v); g.append(r) });
  tags();
}
const tags = () => { $('#tags').innerHTML = q.things.map((t, i) => st.got.includes(i) ? tag(t, i) : over() ? tag(t, i, true) : '').join('') };
function pick(i, focus) {
  on = i; $('.pic').classList.toggle('sel', i >= 0); document.querySelectorAll('.t').forEach((g, k) => g.classList.toggle('on', k === i));
  say(''); const box = $('#pick'); box.hidden = i < 0; if (i < 0) return;
  const t = q.things[i], used = st.hints.includes(i);
  box.innerHTML = `<p>${used ? `Hint: ${esc(t.h)}. Now worth ${worth(i)}.` : `${esc(t.d[0].toUpperCase() + t.d.slice(1))}. Worth ${t.pts}.`}</p>${used ? '' : '<button type="button" class="btn" id="hint">Hint, for half the points</button>'}<button type="button" class="btn" id="ask">Ask a friend</button>`;
  if (!used) $('#hint').onclick = () => { st.hints.push(i); keep(); pick(i, true) };
  $('#ask').onclick = () => send(`What ${q.one} is ${t.d}? I’m stuck.\n${HOME}#${q.id}-${i + 1}`, m => say(m));
  if (focus) $('#in').focus({ preventScroll: true });
  if (innerWidth < 900) { const g = document.querySelectorAll('.t')[i].getBoundingClientRect(); scrollBy({ top: g.top - $('#bar').offsetHeight - 10, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }) }
}
const say = m => { $('#say').textContent = m || (on < 0 ? 'Stuck on one? Tap it for a hint.' : '') };
function got(i) {
  const t = q.things[i]; st.got.push(i); keep(); $('.pic').classList.add('still'); tags(); $('.pic').classList.remove('still');
  const all = $('#tags').children, me = st.got.length && [...q.things.keys()].filter(k => st.got.includes(k)).indexOf(i); [...all].forEach((g, k) => { if (k !== me) g.firstChild.style.animation = 'none' });
  document.querySelectorAll('.t')[i].classList.add('got'); pick(-1); $('#in').value = ''; say(`${t.a[0]}! +${worth(i)}. ${t.w}`); score(); if (over()) { finish(); if (innerWidth < 900) setTimeout(() => scrollTo({ top: $('#after').offsetTop - 200, behavior: 'smooth' }), 1300) }
}
function guess(g, sure) {
  const n = norm(g); if (!n) return; let i = exact(n); if (!sure && i >= 0) { const full = norm(q.things[i].a[0]); if (full !== n && full.startsWith(n)) return } // “Big Bang”: they’re still typing
  if (i < 0 && sure) { i = close(n); if (i < 0) i = rough(g) }
  if (i >= 0 && !st.got.includes(i)) return got(i); if (!sure) return;
  say(i >= 0 ? `You already have ${q.things[i].a[0]}.` : `${g.trim()} isn’t in this picture.`); $('#in').select(); const f = $('#form'); f.classList.remove('shake'); void f.offsetWidth; f.classList.add('shake');
}
const score = () => { $('#score').innerHTML = `${total()} <small>of 100 points</small>` };

/* ---------- the end ---------- */
function result() {
  const best = Math.max(0, ...st.got.map(worth)), sq = q.things.map((_, i) => st.got.includes(i) ? st.hints.includes(i) ? '🟨' : '🟩' : '⬛'), rows = [0, 3, 6, 9].map(i => sq.slice(i, i + 3).join('')).join('\n'), miss = q.things.map((t, i) => [t, i]).filter(([, i]) => !st.got.includes(i)).sort((a, b) => a[0].pts - b[0].pts)[0];
  return `Literally: ${q.kind}\n${total()}/100, ${st.got.length} of ${q.things.length}\n${rows}\n${best ? `Best find: ${best} points\n` : ''}${miss ? `I couldn’t get ${miss[0].d}\n` : ''}${HOME}#${q.id}`;
}
async function send(text, done) {
  if (navigator.share && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ text }); return } catch (e) { if (e.name === 'AbortError') return } }
  try { await navigator.clipboard.writeText(text); done('Copied. Paste it to a friend.') } catch (e) { done('Couldn’t copy that on this browser.') }
}
function finish() {
  $('#bar').hidden = true; pick(-1); tags(); score(); const n = st.got.length, all = n === q.things.length, best = st.got.slice().sort((a, b) => worth(b) - worth(a))[0];
  const next = PICTURES.filter(p => p !== q);
  $('#after').innerHTML = `<section class="end"><h2>${all ? `All ${n}. ${total()} points` : `${n} of ${q.things.length}. ${total()} points`}</h2>${n ? `<p>Your best find was ${esc(q.things[best].a[0])}, worth ${worth(best)}.</p>` : ''}
  <div class="under"><button class="btn main" id="shr">Share your score</button>${next.map(p => `<button class="btn" data-go="${p.id}">Play ${p.kind}</button>`).join('')}<p id="copied" role="status"></p></div>
  <ul>${q.things.map((t, i) => [t, i]).sort((a, b) => b[0].pts - a[0].pts).map(([t, i]) => `<li class="${st.got.includes(i) ? '' : 'no'}"><b>${esc(t.a[0])}</b><span>${st.got.includes(i) ? '+' + worth(i) : 'missed'}</span><i>${esc(t.w)}</i></li>`).join('')}</ul></section>`;
  $('#shr').onclick = () => send(result(), m => { $('#copied').textContent = m });
  document.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => { location.hash = b.dataset.go; scrollTo(0, 0) } });
}
function open() {
  const [id, n] = location.hash.slice(1).split('-'); q = PICTURES.find(p => p.id === id) || PICTURES.find(p => { const s = save[p.id]; return !s || !s.quit && s.got.length < p.things.length }) || PICTURES[0];
  st = save[q.id] = save[q.id] || { got: [], hints: [], quit: false }; on = -1; document.documentElement.style.setProperty('--page', q.page);
  $('#intro').textContent = `There are ${q.things.length} ${q.kind} in this picture, all drawn literally. ${q.eg} Harder ones are worth more.`;
  $('#in').placeholder = `Name ${/^[aeiou]/.test(q.one) ? 'an' : 'a'} ${q.one}`; $('#in').setAttribute('aria-label', `Name ${/^[aeiou]/.test(q.one) ? 'an' : 'a'} ${q.one}`); $('#in').value = ''; say(''); $('#pick').hidden = true; $('#bar').hidden = false; draw(); score();
  if (over()) return finish();
  $('#after').innerHTML = '<div class="under"><button class="btn" id="quit">Give up and see the answers</button></div>'; let sure = false;
  $('#quit').onclick = e => { if (!sure) { sure = true; e.target.textContent = 'Tap again to give up'; setTimeout(() => { sure = false; if ($('#quit')) $('#quit').textContent = 'Give up and see the answers' }, 3500); return } st.quit = true; keep(); finish(); $('#after').scrollIntoView({ block: innerWidth < 900 ? 'start' : 'nearest' }) };
  if (n && q.things[n - 1] && !st.got.includes(n - 1)) requestAnimationFrame(() => pick(n - 1)); else if (innerWidth >= 900) $('#in').focus();
}
$('#form').onsubmit = e => { e.preventDefault(); guess($('#in').value, true) };
$('#in').oninput = e => { say(''); guess(e.target.value) };
$('#art').onclick = e => { if (over()) return; const g = e.target.closest('.t'), i = g ? +g.dataset.i : -1; pick(i < 0 || i === on || st.got.includes(i) ? -1 : i, true) };
$('#art').onkeydown = e => { const g = e.target.closest('.t'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!over() && !st.got.includes(+g.dataset.i)) pick(+g.dataset.i, true) } };
addEventListener('hashchange', open); open();
})();
