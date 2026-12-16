/* State, the side page, and moving around the chart. */
{
const $ = s => document.querySelector(s), svg = $('#map'), sheet = $('#sheet'), KEY = 'cs-map-v1';
const ids = Object.keys(PLACES), calm = matchMedia('(prefers-reduced-motion: reduce)');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/* ---------- what has been learned ----------
   S.p[id] = { s: 'done' | 'study' | '', b: [indexes of basics ticked], t: time of last change } */
const clean = o => {
  const out = { p: {}, dest: PLACES[o?.dest] ? o.dest : '', dt: +o?.dt || 0 };
  for (const id of ids) { const e = o?.p?.[id]; if (e) out.p[id] = { s: ['done', 'study'].includes(e.s) ? e.s : '', b: (Array.isArray(e.b) ? e.b : []).filter(n => Number.isInteger(n) && n >= 0 && n < PLACES[id].basics.length), t: +e.t || 0 }; }
  return out;
};
const merge = (a, b) => {
  const out = clean(a);
  for (const id of ids) if (b.p[id] && b.p[id].t > (out.p[id]?.t ?? -1)) out.p[id] = b.p[id];
  if (b.dt > out.dt) { out.dest = b.dest; out.dt = b.dt; }
  return out;
};
let S; try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S = clean(null); }
const done = id => S.p[id]?.s === 'done';
const status = id => {
  const e = S.p[id]?.s; if (e) return e;
  const miss = PLACES[id].needs.filter(n => !done(n));
  return !miss.length ? 'ready' : miss.every(m => PLACES[m].needs.every(done)) ? 'near' : 'far';
};
const route = id => { // everything unlearned beneath a place, in an order that always works
  const out = [], seen = new Set(), go = i => { if (seen.has(i) || done(i)) return; seen.add(i); [...PLACES[i].needs].sort((a, b) => PLACES[b].y - PLACES[a].y).forEach(go); out.push(i); };
  go(id); return out;
};
const above = {}; { const up = id => above[id] ??= new Set(PLACES[id].opens.flatMap(o => [o, ...up(o)])); ids.forEach(up); }
const unlocks = id => PLACES[id].opens.filter(o => !done(o) && PLACES[o].needs.every(n => n === id || done(n)));
const open = () => ids.filter(i => status(i) === 'ready').sort((a, b) => above[b].size - above[a].size);
const best = () => S.dest && !done(S.dest) ? route(S.dest).find(i => ['ready', 'study'].includes(status(i))) : ids.find(i => S.p[i]?.s === 'study') || open()[0];
const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

/* ---------- colour the chart ---------- */
buildMap(svg);
const world = $('#world'), node = {}, realmEls = {}, roadEls = [...document.querySelectorAll('.road')];
document.querySelectorAll('.place').forEach(e => node[e.dataset.id] = e);
REALMS.forEach(r => realmEls[r.id] = document.querySelectorAll(`[data-realm="${r.id}"]`));
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return `rgb(${p.map((v, i) => Math.round(v + (q[i] - v) * t)).join(' ')})`; };
let sel = '', tab = 'next', naming = false;
const paint = () => {
  const way = S.dest ? route(S.dest) : [], onWay = new Set(way), pick = best(), under = sel && !done(sel) ? new Set(route(sel)) : new Set();
  for (const id of ids) {
    const i = way.indexOf(id), e = node[id];
    e.setAttribute('class', `place ${status(id)}${id === sel ? ' sel' : ''}${id === pick ? ' pick' : ''}${i >= 0 ? ' way' : ''}${under.has(id) ? ' under' : ''}`);
    e.querySelector('.num text').textContent = i + 1 || '';
  }
  ROADS.forEach((r, i) => {
    const walked = done(r.from) && done(r.to);
    let c = 'road' + (r.cross ? ' cross' : '');
    if (under.has(r.to) && (under.has(r.from) || r.to === sel) || r.to === sel) c += ' need';
    else if (r.from === sel) c += ' lead';
    else if (!sel && onWay.has(r.from) && onWay.has(r.to)) c += ' way';
    else if (walked) c += ' walked';
    else if (r.cross) c += ' far';
    roadEls[i].setAttribute('class', c);
  });
  for (const r of REALMS) {
    const n = r.places.filter(p => done(p.id)).length / r.places.length, seen = r.places.some(p => status(p.id) !== 'far') ? .13 : 0, t = n ? .3 + n * .7 : seen;
    const v = { wash: mix('#f4e8cc', r.color, n ? .14 + n * .38 : seen * .5), edge: mix('#e6d5ab', r.color, Math.min(1, t * 1.25)), tree: mix('#efe1bf', '#7f9468', t), peak: mix('#f1e4c4', '#b59a72', t * .8),
      wall: mix('#f7edd5', '#fff3d6', t), walls: mix('#dccba3', '#c9a86c', t), roof: mix('#efdfba', r.color === '#6f8f4e' ? '#b5402a' : r.color, t), roofs: mix('#d3bf92', '#4a2c22', t * .75), gild: mix('#f7edd5', '#e3b64a', t), pen: mix('#efdfba', r.color === '#4a5aa8' ? '#b5402a' : '#3d4c9c', t) };
    realmEls[r.id].forEach(e => { for (const k in v) e.style.setProperty('--' + k, v[k]); });
  }
};

/* ---------- the side page ---------- */
const tickBox = (id, st = status(id)) => `<button class="tick-btn" role="checkbox" data-tick="${id}" aria-checked="${st === 'done' ? 'true' : st === 'study' ? 'mixed' : 'false'}" aria-label="${esc(PLACES[id].name)} learned">${BOX}</button>`;
const BOX = '<svg viewBox="0 0 26 26" aria-hidden="true"><path class="sq" d="M3 3.500L23 2.500L23.500 23L2.500 23.500Z"/><path class="ck" d="M7 13.500L11.500 18.500L20 7"/></svg>';
const item = (id, sub, pre = '') => `<li class="row">${pre || tickBox(id)}<button class="go" data-go="${id}"><b>${PLACES[id].name}</b><span>${sub}</span></button></li>`;
const reason = id => { const u = unlocks(id).length, a = above[id].size; return u ? `Opens ${count(u, 'new place')}. ${a} in all build on it.` : a ? `${count(a, 'later place builds', 'later places build')} on it.` : 'The end of its road.'; };
const GOALS = ['llm', 'cloud', 'compilers', 'tls', 'engine', 'backend', 'npc', 'qalgo'];
let longWay = false, beneath = false;

const steps = (list, full) => {
  const first = list.find(i => ['ready', 'study'].includes(status(i))), show = full ? list : list.slice(0, 6);
  return `<ol class="list">${show.map((id, n) => `<li class="row${id === first ? ' now' : ''}"><span class="step">${n + 1}</span><button class="go" data-go="${id}"><b>${PLACES[id].name}</b><span>${id === first ? 'Study this one now. ' : ''}${PLACES[id].realm.name}, ${gridRef(PLACES[id])}</span></button>${tickBox(id)}</li>`).join('')}</ol>`;
};
const viewNext = () => {
  const n = ids.filter(done).length, study = ids.filter(i => S.p[i]?.s === 'study'), o = open(), way = S.dest ? route(S.dest) : [];
  let h = '';
  if (!n && !study.length) h += `<h2>Start at the southern shore</h2><p>The whole of computer science is here, drawn in ink. Learn a place, mark it, and its realm gets painted in while the roads out of it open. South is the basics and north is the frontier. West leans to theory, east to the machine.</p><p>Already know some of this? Open <button class="link" data-tab="realms" style="padding:0;min-height:0">All realms</button> and tick what you know.</p>`;
  if (study.length) h += `<h2>You’re studying</h2><ul class="list">${study.map(i => item(i, `${S.p[i].b.length} of ${PLACES[i].basics.length} basics ticked`)).join('')}</ul>`;
  if (S.dest) h += `<h3>The road to ${PLACES[S.dest].name.match(/^[A-Z][a-z]/) ? PLACES[S.dest].name[0].toLowerCase() + PLACES[S.dest].name.slice(1) : PLACES[S.dest].name}</h3>` + (way.length ? `<p class="soft">${count(way.length, 'step')} from here, each one ready once those above it are learned.</p>${steps(way, longWay)}<div class="btns">${way.length > 6 ? `<button class="btn" data-do="long">${longWay ? 'Show fewer' : `Show all ${way.length} steps`}</button>` : ''}<button class="btn" data-do="nodest">Choose another destination</button></div>` : `<p>You made it. Every step on this road is learned.</p><button class="btn" data-do="nodest">Choose another destination</button>`);
  if (o.length) h += `<h3>${S.dest ? 'Other open roads' : 'Open to you now'}</h3><ul class="list">${o.filter(i => !way.slice(0, 1).includes(i)).slice(0, 5).map(i => item(i, `${PLACES[i].gist}<span>${reason(i)}</span>`)).join('')}</ul>${o.length > 5 ? `<p class="soft" style="margin-top:8px">${count(o.length - 5, 'more place is', 'more places are')} open. Look for the dashed red rings.</p>` : ''}`;
  else if (n === ids.length) h += `<h2>The whole map is painted</h2><p>All ${ids.length} places learned. There is nothing left here in bare ink.</p>`;
  if (!S.dest) h += `<h3>Or pick where you want to end up</h3><p class="soft">You’ll get every step from here to there, in order.</p><div class="chips">${GOALS.filter(g => !done(g)).map(g => `<button class="chip" data-dest="${g}">${PLACES[g].name}</button>`).join('')}</div>`;
  return h + `<details id="saved"><summary><i style="--c:var(--lapis);--f:100%"></i>Back up your progress<small></small></summary><p class="soft" id="where">${where}</p><textarea id="backup" aria-label="Progress backup text" spellcheck="false">${esc(JSON.stringify(S))}</textarea><div class="btns"><button class="btn" data-do="copy">Copy backup</button><button class="btn" data-do="load">Load text above</button><button class="btn" data-do="wipe">Start over</button></div></details>`;
};
const opened = new Set();
const viewRealms = () => `<h2>All realms</h2><p class="soft">Listed from the basics up. Tick whatever you already know.</p>` + REALMS.map(r => {
  const n = r.places.filter(p => done(p.id)).length;
  return `<details data-r="${r.id}"${opened.has(r.id) ? ' open' : ''}><summary><i style="--c:${r.color};--f:${n / r.places.length * 100}%"></i>${r.name}<small>${n} of ${r.places.length}</small></summary><ul class="list">${r.places.map(p => item(p.id, p.gist)).join('')}</ul><div class="btns" style="padding:0 0 12px 16px"><button class="btn" data-fly="${r.id}">Show on the map</button></div></details>`;
}).join('');
const viewPlace = id => {
  const p = PLACES[id], st = status(id), way = route(id).filter(i => i !== id), b = S.p[id]?.b || [], full = b.length === p.basics.length;
  const mark = i => ({ done: 'Learned', study: 'Studying', ready: 'Open now' })[status(i)] || 'Not yet';
  const rows = l => `<ul class="list">${l.map(i => `<li class="row"><button class="go" data-go="${i}"><b>${PLACES[i].name}</b><span>${PLACES[i].realm.name}</span></button><span class="state">${mark(i)}</span></li>`).join('')}</ul>`;
  return `<button class="link" data-do="back">Back to ${tab === 'realms' ? 'all realms' : 'where next'}</button>
<div class="meta"><span>${p.realm.name}</span><span>Map square ${gridRef(p)}</span></div><h2 style="font-size:32px">${p.name}</h2>
<div class="lede"><svg viewBox="0 0 100 100" aria-hidden="true">${tile(100).replace(star(50, 50, 17, 'gs'), '')}<text class="dc" x="50" y="76">${p.name[0]}</text></svg>${p.gist}</div>
<p class="fit"><b>Where it fits.</b> ${p.fit}</p>
<div class="btns">${st === 'done' ? '<button class="btn" data-set="">Mark as not learned</button>' : `<button class="btn main" data-set="done">Mark as learned</button><button class="btn" data-set="study" aria-pressed="${st === 'study'}">${st === 'study' ? 'Studying' : 'I’m studying this'}</button>`}${st !== 'done' && S.dest !== id ? `<button class="btn" data-dest="${id}">Set as destination</button>` : ''}</div>
${st !== 'done' && way.length ? `<button class="link" data-do="under">I know this and the ${way.length === 1 ? 'place' : way.length + ' places'} beneath it</button>` : ''}
<h3>Basics inside it</h3><p class="soft">${full ? 'All ticked. Mark it as learned when you could explain it to a friend.' : `${b.length} of ${p.basics.length} ticked.`}</p>
<div>${p.basics.map((t, i) => `<div class="basic"><button class="tick-btn" role="checkbox" data-basic="${i}" aria-checked="${b.includes(i)}" aria-label="${esc(t)}">${BOX}</button><span>${esc(t)}</span><a href="https://www.google.com/search?q=${encodeURIComponent(`${t} ${p.name} explained for beginners`)}" target="_blank" rel="noopener" aria-label="Look up ${esc(t)}">Look up</a></div>`).join('')}</div>
<h3>Learn these first</h3>${p.needs.length ? rows(p.needs) : '<p>Nothing. You can start here today.</p>'}
${way.length > 1 ? `<button class="link" data-do="beneath" aria-expanded="${beneath}">${beneath ? 'Fold the full road away' : `Unfold all ${way.length} steps down to the basics`}</button>${beneath ? steps(way, true) : ''}` : ''}
<h3>What it opens</h3>${p.opens.length ? rows(p.opens) + (above[id].size > p.opens.length ? `<p class="soft" style="margin-top:8px">Counting everything further on, ${above[id].size} places build on this.</p>` : '') : '<p>Nothing further on this map. It is a place to arrive at.</p>'}
<h3>Good free guides to ${p.realm.name.toLowerCase()}</h3><ul style="margin:0;padding-left:20px">${p.realm.links.map(l => `<li style="padding:5px 0"><a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a></li>`).join('')}</ul>`;
};
let where = 'Saved in this browser, on this device.';
const render = keep => {
  const y = sheet.scrollTop, n = ids.filter(done).length, bak = $('#saved')?.open, foc = document.activeElement?.closest?.('#sheet') && document.activeElement.dataset;
  const key = foc && Object.entries(foc)[0];
  $('#tally').innerHTML = `${n} of ${ids.length} places learned<div class="bar" aria-hidden="true">${REALMS.map(r => `<i style="--c:${r.color};width:${r.places.filter(p => done(p.id)).length / ids.length * 100}%"></i>`).join('')}</div>`;
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', !sel && b.dataset.tab === tab));
  sheet.innerHTML = sel ? viewPlace(sel) : tab === 'next' ? viewNext() : viewRealms();
  if (bak && $('#saved')) $('#saved').open = true;
  sheet.scrollTop = keep ? y : 0;
  if (keep && key) [...sheet.querySelectorAll(`[data-${key[0]}]`)].find(e => e.dataset[key[0]] === key[1])?.focus({ preventScroll: true });
  paint();
};

/* ---------- changes, undo, saving ---------- */
let toastT, cloud = null;
const toast = (msg, undo) => {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  if (undo) { const b = document.createElement('button'); b.id = 'undo'; b.textContent = 'Undo'; b.onclick = () => { const now = Date.now(); const old = clean(JSON.parse(undo)); for (const i of ids) if (old.p[i] || S.p[i]) old.p[i] = { s: '', b: [], ...old.p[i], t: now }; old.dt = now; S = old; save(); t.hidden = true; render(true); }; t.append(b); }
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 8000);
};
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { where = 'This browser is blocking storage, so copy a backup before you leave.'; } cloud?.(); };
const put = (id, o) => S.p[id] = { s: '', b: [], ...S.p[id], ...o, t: Date.now() };
const setState = (list, s) => {
  const before = JSON.stringify(S), was = new Set(ids.filter(i => status(i) === 'ready')), full = new Set(REALMS.filter(r => r.places.every(p => done(p.id))));
  list.forEach(i => put(i, { s }));
  save(); render(true);
  const p = PLACES[list[list.length - 1]], fresh = ids.filter(i => status(i) === 'ready' && !was.has(i)), gold = REALMS.filter(r => !full.has(r) && r.places.every(q => done(q.id)));
  if (s === 'done') toast(gold.length ? `${gold[0].name} is fully painted.` : `${list.length > 1 ? list.length + ' places' : p.name} learned. ${fresh.length ? (fresh.length < 3 ? 'Now open: ' + fresh.map(i => PLACES[i].name).join(', ') + '.' : `${fresh.length} new places are open.`) : 'No new roads yet.'}`, before);
  else toast(s ? `Studying ${p.name}.` : `${p.name} is back to not learned.`, before);
};

/* ---------- moving around ---------- */
const V = { x: 0, y: 0, k: .3 }; let raf = 0;
const size = () => [svg.clientWidth || 800, svg.clientHeight || 600];
const fitK = () => { const [w, h] = size(); return Math.min(w / (W + 2 * EDGE), h / (H + 2 * EDGE)) * .985; };
const apply = () => {
  const [w, h] = size(), lo = fitK(); V.k = Math.max(lo, Math.min(2.4, V.k));
  const hold = (v, len, a, b) => { const A = a * V.k, B = b * V.k; return B - A <= len ? (len - A - B) / 2 : Math.min(len * .3 - A, Math.max(len * .7 - B, v)); };
  V.x = hold(V.x, w, -EDGE, W + EDGE); V.y = hold(V.y, h, -EDGE, H + EDGE);
  world.setAttribute('transform', `translate(${V.x.toFixed(2)} ${V.y.toFixed(2)}) scale(${V.k.toFixed(4)})`);
  const small = V.k < .46, px = small ? 15 : 14.5;
  svg.style.setProperty('--fs', Math.max(17, px / V.k).toFixed(1) + 'px'); svg.style.setProperty('--k', Math.min(1.9, Math.max(1, .52 / V.k)).toFixed(2)); svg.style.setProperty('--rs', Math.min(104, Math.max(52, 17 / V.k)).toFixed(1) + 'px');
  svg.setAttribute('class', `${small ? 'small' : ''} ${!small ? 'close' : ''} ${naming ? 'naming' : ''} ${drag ? 'drag' : ''}`);
};
const zoomAt = (f, cx, cy) => { const k = Math.max(fitK(), Math.min(2.4, V.k * f)); V.x = cx - (cx - V.x) * k / V.k; V.y = cy - (cy - V.y) * k / V.k; V.k = k; apply(); };
const fly = (x, y, k, ms = 800) => {
  cancelAnimationFrame(raf); const [w, h] = size(), a = { ...V }, b = { x: w / 2 - x * k, y: h / 2 - y * k, k }, t0 = performance.now();
  if (calm.matches || document.hidden) { Object.assign(V, b); return apply(); }
  const step = t => { const u = Math.min(1, (t - t0) / ms), e = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2; V.k = a.k * (b.k / a.k) ** e; const q = Math.abs(b.k - a.k) < .001 ? e : (V.k - a.k) / (b.k - a.k); V.x = a.x + (b.x - a.x) * q; V.y = a.y + (b.y - a.y) * q; apply(); if (u < 1) raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
};
const whole = ms => fly(W / 2, H / 2, fitK(), ms);
const frame = (list, ms) => { const xs = list.map(p => p.x), ys = list.map(p => p.y), [w, h] = size(), x0 = Math.min(...xs) - 130, x1 = Math.max(...xs) + 130, y0 = Math.min(...ys) - 120, y1 = Math.max(...ys) + 130; fly((x0 + x1) / 2, (y0 + y1) / 2, Math.max(fitK(), Math.min(1.1, w / (x1 - x0), h / (y1 - y0))), ms); };
const select = (id, move = true) => { sel = id; beneath = false; render(); if (id && move) { const p = PLACES[id]; fly(p.x, p.y, Math.max(V.k, .85)); } try { history.replaceState(null, '', id ? '#' + id : location.pathname + location.search); } catch {} };
const setDest = id => { S.dest = id; S.dt = Date.now(); longWay = false; save(); sel = ''; tab = 'next'; render(); if (id) frame(route(id).map(i => PLACES[i])); };

const pts = new Map(); let drag = false, moved = 0, pinch = 0;
const local = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
svg.addEventListener('pointerdown', e => { cancelAnimationFrame(raf); if (!pts.size) moved = 0; pts.set(e.pointerId, local(e)); pinch = 0; });
svg.addEventListener('pointermove', e => {
  const a = pts.get(e.pointerId); if (!a) return; const b = local(e);
  if (pts.size === 1) { moved += Math.hypot(b[0] - a[0], b[1] - a[1]); if (moved > 6) { if (!drag) { drag = true; svg.setPointerCapture(e.pointerId); } V.x += b[0] - a[0]; V.y += b[1] - a[1]; apply(); } pts.set(e.pointerId, b); }
  else { pts.set(e.pointerId, b); moved = 99; const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]), cx = (p[0] + q[0]) / 2, cy = (p[1] + q[1]) / 2; if (pinch) { V.x += cx - pinch[1]; V.y += cy - pinch[2]; zoomAt(d / pinch[0], cx, cy); } pinch = [d, cx, cy]; }
});
for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, e => { pts.delete(e.pointerId); pinch = 0; if (!pts.size) { drag = false; apply(); } });
svg.addEventListener('click', e => { if (moved > 6) return; const p = e.target.closest?.('.place'); if (p) select(p.dataset.id, V.k < .6); else if (sel) select('', false); });
svg.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(raf); zoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : e.deltaMode ? .05 : .0016)), ...local(e)); }, { passive: false });
$('#zin').onclick = () => { const [w, h] = size(); zoomAt(1.4, w / 2, h / 2); };
$('#zout').onclick = () => { const [w, h] = size(); zoomAt(1 / 1.4, w / 2, h / 2); };
$('#fit').onclick = () => whole();
$('#fog').onclick = e => { naming = !naming; e.currentTarget.setAttribute('aria-pressed', naming); if (naming && V.k < .5) { const [w, h] = size(); fly((w / 2 - V.x) / V.k, (h / 2 - V.y) / V.k, .5); } else apply(); };

/* ---------- clicks on the page ---------- */
document.querySelector('#page').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tab) { tab = d.tab; select('', false); }
  else if (d.go) select(d.go);
  else if (d.tick) setState([d.tick], done(d.tick) ? '' : 'done');
  else if ('set' in d) setState([sel], d.set === 'study' && S.p[sel]?.s === 'study' ? '' : d.set);
  else if (d.dest) setDest(d.dest);
  else if (d.fly) frame(REALMS.find(r => r.id === d.fly).places);
  else if (d.basic) { const n = +d.basic, c = S.p[sel]?.b || [], nb = c.includes(n) ? c.filter(i => i !== n) : [...c, n]; put(sel, { b: nb, s: S.p[sel]?.s || (nb.length ? 'study' : '') }); save(); render(true); }
  else if (d.do === 'back') select('', false);
  else if (d.do === 'nodest') setDest('');
  else if (d.do === 'long') { longWay = !longWay; render(true); }
  else if (d.do === 'beneath') { beneath = !beneath; render(true); }
  else if (d.do === 'under') setState(route(sel), 'done');
  else if (d.do === 'copy') { const t = $('#backup'); try { await navigator.clipboard.writeText(t.value); b.textContent = 'Copied'; } catch { t.select(); b.textContent = 'Press Ctrl+C to copy'; } }
  else if (d.do === 'load') { try { const before = JSON.stringify(S), o = JSON.parse($('#backup').value); if (!o || typeof o.p !== 'object') throw 0; S = clean(o); const now = Date.now(); for (const i of ids) if (S.p[i]) S.p[i].t = now; save(); render(); toast('Backup loaded.', before); } catch { toast('That text isn’t a backup from this map. Paste the whole thing and try again.'); } }
  else if (d.do === 'wipe') { if (b.dataset.sure) { const before = JSON.stringify(S), now = Date.now(); for (const i in S.p) S.p[i] = { s: '', b: [], t: now }; S.dest = ''; S.dt = now; save(); render(); toast('Everything is back to bare ink.', before); } else { b.dataset.sure = 1; b.textContent = 'Really erase everything?'; } }
});
sheet.addEventListener('toggle', e => { const r = e.target.dataset?.r; if (r) e.target.open ? opened.add(r) : opened.delete(r); }, true);

/* ---------- search, across names and the basics inside them ---------- */
const q = $('#q'), hits = $('#hits'); let at = 0, found = [];
const look = () => {
  const t = q.value.trim().toLowerCase();
  found = !t ? [] : ids.map(id => { const p = PLACES[id], n = p.name.toLowerCase(), b = p.basics.find(x => x.toLowerCase().includes(t)); return { id, b, r: n.startsWith(t) ? 0 : n.includes(t) ? 1 : b ? 2 : p.realm.name.toLowerCase().includes(t) ? 3 : 9 }; }).filter(x => x.r < 9).sort((a, b) => a.r - b.r).slice(0, 7);
  at = 0; hits.hidden = !t; q.setAttribute('aria-expanded', !!t); draw();
};
const draw = () => hits.innerHTML = found.map((f, i) => `<li role="option" id="hit-${i}" aria-selected="${i === at}" data-id="${f.id}">${PLACES[f.id].name}<small>${f.r === 2 ? 'Covers ' + esc(f.b) : PLACES[f.id].realm.name}</small></li>`).join('') || '<li>Nothing by that name. Try a shorter word.</li>';
const take = id => { if (!id) return; q.value = ''; hits.hidden = true; q.setAttribute('aria-expanded', false); q.blur(); select(id); };
q.addEventListener('input', look);
q.addEventListener('keydown', e => { if (e.key === 'Enter') take(found[at]?.id); else if (e.key === 'Escape') { q.value = ''; look(); } else if (found.length && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % found.length; draw(); } q.setAttribute('aria-activedescendant', found.length ? 'hit-' + at : ''); });
hits.addEventListener('pointerdown', e => { e.preventDefault(); take(e.target.closest('li')?.dataset.id); });
q.addEventListener('blur', () => hits.hidden = true); q.addEventListener('focus', () => q.value && look());

/* ---------- begin ---------- */
const sprig = $('#sprig'), grow = () => { const w = sprig.clientWidth; if (w) { sprig.setAttribute('viewBox', `0 -31 ${w} 62`); sprig.innerHTML = scroll(w, 21, 104).replaceAll('class="vo"', 'class="vo" style="stroke-width:4.5"').replaceAll('class="vi"', 'class="vi" style="stroke-width:2.8"'); } };
const start = () => { const id = location.hash.slice(1); if (PLACES[id]) { sel = id; render(); const p = PLACES[id]; fly(p.x, p.y, .85, 1); } else { render(); if (size()[0] < 620) { const b = PLACES[best()] || PLACES.computer; fly(b.x, b.y - 130, .42, 1); } else whole(1); } };
const ro = new ResizeObserver(() => { const was = V.k <= fitK() * 1.02; if (was) V.k = 0; apply(); grow(); }); ro.observe(svg); ro.observe(sprig);
addEventListener('hashchange', () => { const id = location.hash.slice(1); if (PLACES[id] && id !== sel) select(id); });
addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { S = merge(S, clean(JSON.parse(e.newValue))); render(true); } catch {} } });
grow(); start();

/* ---------- on claude.ai the progress also follows your account ---------- */
if (window.claude?.use) (async () => {
  const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]); if (!db || !user) return;
  const me = await user.id(); if (!me) return;
  const doc = db.doc(`data/users/${me}/progress`); let busy = false, again = false, ready = false;
  const push = async () => { if (!ready) return; if (busy) { again = true; return; } busy = true; do { again = false; try { await doc.set(JSON.parse(JSON.stringify(S))); where = 'Saved to your Claude account, so it follows you between devices.'; } catch { where = 'Saved in this browser. Saving to your account didn’t work this time.'; } } while (again); busy = false; const w = $('#where'); if (w) w.textContent = where; };
  let timer; cloud = () => { clearTimeout(timer); timer = setTimeout(push, 500); };
  doc.onSnapshot(snap => {
    if (snap.metadata?.fromCache) return;
    const there = clean(snap.exists ? snap.data() : null), before = JSON.stringify(S), first = !ready; S = merge(S, there); ready = true;
    const now = JSON.stringify(S); if (now !== before) { try { localStorage.setItem(KEY, now); } catch {} render(true); }
    if (first) { where = 'Saved to your Claude account, so it follows you between devices.'; const w = $('#where'); if (w) w.textContent = where; if (now !== JSON.stringify(there)) cloud(); }
  });
})().catch(() => {});
}
