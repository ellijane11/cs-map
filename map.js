/* Draws the chart: land, ink scenery, emblems, roads, places and the painted border. No libraries. */
const W = 3200, H = 2320, CW = 320, CH = 290, EDGE = 216;
const gridRef = p => 'ABCDEFGH'[Math.min(7, Math.floor(p.y / CH))] + (Math.min(9, Math.floor(p.x / CW)) + 1);
const rng = s => () => ((s = Math.imul(s ^ s >>> 15, s | 1), s ^= s + Math.imul(s ^ s >>> 7, s | 61), (s ^ s >>> 14) >>> 0) / 4294967296);
const R1 = n => Math.round(n * 10) / 10;

/* ---------- land: distance fields turned into coastlines and borders ---------- */
const TERRAIN = (() => {
  const G = 16, nx = W / G + 1, ny = H / G + 1, rand = rng(90210);
  const lat = Array.from({ length: 40 * 40 }, rand);
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - i), v = s(y - j);
    const q = (a, b) => lat[((b + 400) % 40) * 40 + (a + 400) % 40];
    return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v - .5;
  };
  const pts = REALMS.map(r => [...r.places.map(p => [p.x, p.y]), [r.emblem[1], r.emblem[2] - 40], [r.label[0] - 60, r.label[1]], [r.label[0] + 60, r.label[1]]]);
  const land = new Float32Array(nx * ny), own = REALMS.map(() => new Float32Array(nx * ny));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const X = i * G, Y = j * G, c = j * nx + i;
    const x = X + noise(X / 130, Y / 130) * 62 + noise(X / 48 + 9, Y / 48) * 22, y = Y + noise(X / 130 + 20, Y / 130 + 7) * 62 + noise(X / 48, Y / 48 + 15) * 22;
    let a = 1e9, b = 1e9, w = 0;
    pts.forEach((ps, r) => { let m = 1e9; for (const p of ps) { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < m) m = d; } m = Math.sqrt(m); own[r][c] = m; if (m < a) { b = a; a = m; w = r; } else if (m < b) b = m; });
    const rim = Math.min(X, Y, W - X, H - Y);
    land[c] = Math.min(118 - a + noise(X / 90 + 3, Y / 90) * 46, rim - 14);
    for (let r = 0; r < pts.length; r++) own[r][c] = Math.min(land[c], ((r === w ? b : a) - own[r][c]) / 2);
  }
  const T = 0, R = 1, B = 2, L = 3, TABLE = [[], [[L, B]], [[B, R]], [[L, R]], [[R, T]], [[L, B], [R, T]], [[B, T]], [[L, T]], [[T, L]], [[T, B]], [[T, L], [B, R]], [[T, R]], [[R, L]], [[R, B]], [[B, L]], []];
  const contour = (f, lv) => {
    const next = new Map(), pos = new Map();
    for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const c = j * nx + i, tl = f[c] - lv, tr = f[c + 1] - lv, bl = f[c + nx] - lv, br = f[c + nx + 1] - lv;
      for (const [a, b] of TABLE[(tl > 0) * 8 + (tr > 0) * 4 + (br > 0) * 2 + (bl > 0)]) {
        const k = e => {
          const key = e === T ? c * 2 : e === B ? (c + nx) * 2 : e === L ? c * 2 + 1 : (c + 1) * 2 + 1;
          if (!pos.has(key)) { const m = (p, q) => p / (p - q); pos.set(key, e === T ? [i + m(tl, tr), j] : e === B ? [i + m(bl, br), j + 1] : e === L ? [i, j + m(tl, bl)] : [i + 1, j + m(tr, br)]); }
          return key;
        };
        next.set(k(a), k(b));
      }
    }
    let d = '';
    while (next.size) {
      const s = next.keys().next().value, loop = []; let k = s;
      while (next.has(k)) { const n = next.get(k); next.delete(k); loop.push(pos.get(k)); k = n; }
      if (loop.length < 9) continue;
      const q = loop.map(p => [p[0] * G, p[1] * G]), mid = (a, b) => R1((a[0] + b[0]) / 2) + ' ' + R1((a[1] + b[1]) / 2);
      d += 'M' + mid(q[q.length - 1], q[0]) + q.map((p, i) => `Q${R1(p[0])} ${R1(p[1])} ${mid(p, q[(i + 1) % q.length])}`).join('') + 'Z';
    }
    return d;
  };
  const at = (f, x, y) => f[Math.round(y / G) * nx + Math.round(x / G)];
  return { coast: contour(land, 0), waves: [-11, -25, -43].map(l => contour(land, l)), realm: own.map(f => contour(f, 1.5)), band: own.map(f => contour(f, 9)), landAt: (x, y) => at(land, x, y), ownAt: (r, x, y) => at(own[r], x, y) };
})();

/* ---------- roads ---------- */
const ROADS = [];
{ const rand = rng(77);
  for (const p of Object.values(PLACES)) for (const n of p.needs) {
    const q = PLACES[n], dx = p.x - q.x, dy = p.y - q.y, len = Math.hypot(dx, dy), b = (rand() - .5) * (q.realm === p.realm ? .34 : .22);
    const cx = (p.x + q.x) / 2 - dy * b, cy = (p.y + q.y) / 2 + dx * b, at = t => [(1 - t) ** 2 * q.x + 2 * t * (1 - t) * cx + t * t * p.x, (1 - t) ** 2 * q.y + 2 * t * (1 - t) * cy + t * t * p.y];
    const [ax, ay] = at(Math.min(.3, 24 / len)), [bx, by] = at(1 - Math.min(.3, 24 / len));
    ROADS.push({ from: n, to: p.id, cross: q.realm !== p.realm, at, d: `M${R1(ax)} ${R1(ay)}Q${R1(cx)} ${R1(cy)} ${R1(bx)} ${R1(by)}` });
  } }

/* ---------- pen kit for the emblems; light comes from the left ---------- */
const pa = (d, c = 'n') => `<path class="${c}" d="${d}"/>`;
const hatch = (x, y, w, h, n = 4) => pa(Array.from({ length: n }, (_, i) => `M${R1(x + w * .15)} ${R1(y - h + (i + .8) * h / n)}l${R1(w * .8)} ${R1(-h / n * .45)}`).join(''), 'h');
const box = (x, y, w, h, c = 'w') => pa(`M${x} ${y}v${-h}h${w}v${h}Z`, c) + pa(`M${x + w * .66} ${y}v${-h}h${w * .34}v${h}Z`, c + 's') + hatch(x + w * .66, y, w * .34, h, Math.max(3, Math.round(h / 8)));
const cone = (x, y, w, h) => pa(`M${x - 4} ${y}Q${x + w * .42} ${y - h * .5} ${x + w / 2} ${y - h}Q${x + w * .58} ${y - h * .5} ${x + w + 4} ${y}Q${x + w / 2} ${y + 5} ${x - 4} ${y}Z`, 'r') + pa(`M${x + w / 2} ${y - h}Q${x + w * .58} ${y - h * .5} ${x + w + 4} ${y}Q${x + w * .8} ${y + 3} ${x + w * .6} ${y + 2.5}Z`, 'rs');
const roof = (x, y, w, h, i = 8) => pa(`M${x - 5} ${y}L${x + i} ${y - h}H${x + w - i}L${x + w + 5} ${y}Z`, 'r') + pa(Array.from({ length: 5 }, (_, k) => `M${x + i + 4 + k * (w - 2 * i) / 5} ${y - h + 3}l${-3 + k} ${h - 6}`).join(''), 'h');
const gable = (x, y, w, h) => pa(`M${x - 4} ${y}L${x + w / 2} ${y - h}L${x + w + 4} ${y}Z`, 'r') + pa(`M${x + w / 2} ${y - h}L${x + w + 4} ${y}H${x + w * .62}Z`, 'rs');
const door = (x, y, w, h) => pa(`M${x - w / 2} ${y}V${y - h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}Z`, 'k');
const cren = (x, y, w, n) => { const u = w / (2 * n - 1); return pa(`M${x} ${y}v-8` + Array.from({ length: 2 * n - 1 }, (_, i) => `h${R1(u)}` + (i < 2 * n - 2 ? (i % 2 ? 'v-5' : 'v5') : '')).join('') + 'v8Z', 'w'); };
const flag = (x, y, s = 1) => pa(`M${x} ${y}v${-20 * s}`) + pa(`M${x} ${y - 20 * s}q${7 * s} ${-4 * s} ${14 * s} 0t${9 * s} 1l${-6 * s} ${5 * s}q${-8 * s} 3 ${-17 * s} ${3 * s}Z`, 'a');
const ground = w => pa(`M${-w} 1q${w / 2} -4 ${w} 0t${w} 0M${-w * .7} 7h${w * .4}M${w * .1} 8h${w * .5}M${-w * .2} 12h${w * .3}`, 'h');
const water = (w, y = 6) => pa(`M${-w} ${y}q7 -6 14 0t14 0 14 0 14 0M${-w + 30} ${y + 8}q7 -6 14 0t14 0 14 0 14 0M${w - 60} ${y}q7 -6 14 0t14 0 14 0`, 'b');
const puff = (x, y, r, c = 'g') => pa(`M${x - r} ${y}a${r * .55} ${r * .55} 0 0 1 ${r * .35} ${-r * .8}a${r * .6} ${r * .6} 0 0 1 ${r * 1.15} ${-r * .05}a${r * .55} ${r * .55} 0 0 1 ${r * .5} ${r * .85}a${r * .5} ${r * .5} 0 0 1 ${-r * .7} ${r * .45}a${r * .6} ${r * .5} 0 0 1 ${-r * .75} 0a${r * .45} ${r * .45} 0 0 1 ${-r * .55} ${-r * .45}Z`, c) + pa(`M${x + r * .15} ${y + r * .1}q${r * .4} 0 ${r * .5} ${-r * .4}M${x} ${y + r * .32}q${r * .5} .5 ${r * .75} ${-r * .3}`, 'h');
const star = (x, y, r, c = 'y') => pa('M' + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - 1.57, q = i % 2 ? r * .42 : r; return R1(x + q * Math.cos(a)) + ' ' + R1(y + q * Math.sin(a)); }).join('L') + 'Z', c);

const EMBLEM = {
  lighthouse: () => water(58, 10) + pa('M-34 8q4 -14 18 -13q8 -8 20 -4q16 -3 20 8l12 9Z', 'ws') + pa('M-14 -6L-9 -84H9L14 -6Z', 'w') + pa('M4 -6L3 -84H9L14 -6Z', 'ws') + pa('M-12.600 -26L-11.500 -44H11.500L12.600 -26ZM-10.300 -62L-9.400 -78H9.400L10.300 -62Z', 'r') + pa('M-15 -84h30v-5h-30Z', 'w') + pa('M-8 -89v-14h16v14Z', 'y') + pa('M-11 -103Q0 -124 11 -103Z', 'r') + pa('M-16 -98l-26 -8M-16 -93l-30 2M16 -98l26 -8M16 -93l30 2M0 -118v-8') + door(-2, -6, 8, 14),
  forge: () => ground(54) + box(12, 0, 34, 26) + roof(12, -26, 34, 16, 4) + box(-44, 0, 56, 34) + roof(-44, -34, 56, 26) + box(-34, -44, 13, 34) + pa('M-28 -84q-12 -10 2 -18t-2 -20M-22 -84q10 -12 2 -20') + door(-24, 0, 14, 22) + pa('M-4 -14h10v-10h-10ZM-4 -19h10M1 -14v-10') + pa('M24 0h16l-4 -6h6q4 -3 6 -7h-26q0 4 6 7Z', 'k'),
  temple: () => ground(62) + pa('M-56 0h112v-6h-112ZM-50 -6h100v-6h-100Z', 'w') + [-42, -23, -4, 15, 34].map(x => pa(`M${x} -12v-40h9v40Z`, 'w') + pa(`M${x + 5.500} -12v-40h3.500v40Z`, 'ws')).join('') + pa('M-50 -52h100v-8h-100Z', 'w') + pa('M-56 -60L0 -88L56 -60Z', 'r') + pa('M0 -88L56 -60H22Z', 'rs') + pa('M-9 -66L0 -79L9 -66Z', 'y'),
  mill: () => box(-46, 0, 54, 42) + roof(-46, -42, 54, 26) + door(-30, 0, 13, 22) + pa('M-12 -20h10v-12h-10Z', 'k') + pa('M24 8m-34 -30a34 34 0 1 0 68 0a34 34 0 1 0 -68 0Z', 'r') + pa('M24 8m-25 -30a25 25 0 1 0 50 0a25 25 0 1 0 -50 0Z', 'w') + pa(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `M24 -22L${R1(24 + 37 * Math.cos(a))} ${R1(-22 + 37 * Math.sin(a))}`; }).join('')) + pa('M20 -22a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z', 'k') + water(62, 10),
  tree: () => ground(50) + pa('M-7 2Q-3 -20 -5 -34Q-18 -42 -28 -56l4 -3Q-12 -46 0 -44Q12 -46 24 -59l4 3Q18 -42 6 -34Q3 -20 9 2Z', 'r') + [[-40, -62, 17], [-18, -72, 16], [40, -62, 17], [18, -72, 16], [0, -92, 20], [-30, -90, 15], [30, -90, 15]].map(a => puff(...a)).join('') + [[-40, -64], [-14, -76], [38, -64], [22, -78], [2, -96], [-30, -94], [30, -92]].map(a => pa(`M${a[0] - 3.500} ${a[1]}a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0Z`, 'y')).join(''),
  windmill: () => ground(44) + pa('M-20 0L-12 -56H12L20 0Z', 'w') + pa('M6 0L4 -56H12L20 0Z', 'ws') + hatch(6, 0, 11, 54, 8) + pa('M-15 -56Q0 -82 15 -56Z', 'r') + door(-2, 0, 11, 18) + pa('M-6 -34h7v-9h-7Z', 'k') + [18, 108, 198, 288].map(a => `<g transform="translate(0 -62) rotate(${a})">` + pa('M0 0V-50') + pa('M0 -12h13v-38h-13Z', 'w') + pa('M0 -21h13M0 -31h13M0 -40h13M6.500 -12v-38', 'h') + '</g>').join('') + pa('M-4 -62a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z', 'k'),
  tower: () => ground(44) + box(-32, 0, 22, 52) + cone(-32, -52, 22, 34) + pa('M-16 0V-84H16V0Z', 'w') + pa('M5 0V-84H16V0Z', 'ws') + hatch(5, 0, 11, 84, 11) + pa('M-20 -84h40v-8h-40Z', 'w') + cone(-18, -92, 36, 52) + pa('M-6 -60h8v-13h-8ZM-6 -32h8v-13h-8ZM-24 -30h6v-10h-6Z', 'k') + door(-2, 0, 12, 20) + pa('M0 -146v-10') + pa('M6 -168a9 9 0 1 0 5 15a8 8 0 1 1 -5 -15Z', 'y'),
  babel: () => ground(64) + [[58, 0, 26, 6], [45, -26, 24, 5], [33, -50, 22, 4], [21, -72, 18, 2]].map(([w, y, h, n]) => pa(`M${-w} ${y}L${-w + 5} ${y - h}H${w - 5}L${w} ${y}Q0 ${y + 9} ${-w} ${y}Z`, 'w') + pa(`M${w * .4} ${y + 4}L${w * .36} ${y - h}H${w - 5}L${w} ${y}Q${w * .7} ${y + 4} ${w * .4} ${y + 4}Z`, 'ws') + Array.from({ length: n }, (_, i) => door(-w + 12 + i * (2 * w - 24) / (n - 1), y, 8, h * .62)).join('') + pa(`M${-w + 5} ${y - h}Q0 ${y - h + 7} ${w - 5} ${y - h}`, 'n')).join('') + pa('M-12 -90L-9 -100L-2 -96L4 -104L12 -90Z', 'r') + flag(2, -98, .9),
  castle: () => ground(66) + box(-22, -20, 44, 52) + cren(-25, -72, 50, 5) + flag(0, -79) + box(-58, 0, 116, 30) + cren(-58, -30, 116, 9) + [-66, 44].map(x => box(x, 0, 24, 52) + cone(x, -52, 24, 34)).join('') + door(0, 0, 22, 25) + pa('M-12 -50h7v-12h-7ZM6 -50h7v-12h-7ZM-57 -30h5v-10h-5ZM53 -30h5v-10h-5Z', 'k'),
  church: () => ground(62) + box(-30, 0, 66, 32) + roof(-30, -32, 66, 24, 3) + box(-54, 0, 26, 58) + cone(-54, -58, 26, 52) + [-14, 4, 21].map(x => door(x, -7, 9, 18)).join('') + door(-41, 0, 12, 20) + pa('M-45 -36h8v-13h-8Z', 'k') + pa('M46 0V-84M46 -84L8 -74M46 -84L62 -76V-66M46 -66L26 -79M14 -75V-60') + pa('M9 -60h10v8h-10Z', 'y'),
  granary: () => ground(60) + [[-36, 0, 44], [36, 0, 44], [0, 6, 62]].map(([x, y, h]) => pa(`M${x - 22} ${y}v${-h}h44v${h}q-22 9 -44 0Z`, 'w') + pa(`M${x + 8} ${y + 4}v${-h}h14v${h - 4}q-8 4 -14 4Z`, 'ws') + [.33, .66].map(t => pa(`M${x - 22} ${y - h * t}q22 9 44 0`)).join('') + pa(`M${x - 26} ${y - h}Q${x - 4} ${y - h - 14} ${x} ${y - h - 26}Q${x + 4} ${y - h - 14} ${x + 26} ${y - h}Q${x} ${y - h + 9} ${x - 26} ${y - h}Z`, 'r')).join('') + door(-2, 9, 13, 20),
  bridge: () => water(74, 12) + pa('M-76 4V-22Q0 -52 76 -22V4H62A17 21 0 0 0 28 4H19A19 27 0 0 0 -19 4H-28A17 21 0 0 0 -62 4Z', 'w') + pa('M-76 -22Q0 -52 76 -22V-29Q0 -60 -76 -29Z', 'r') + pa('M28 4A17 21 0 0 1 34 -10M-19 4A19 27 0 0 1 -12 -16M-62 4A17 21 0 0 1 -56 -11', 'n') + box(-9, -44, 18, 30) + cone(-9, -74, 18, 24) + door(0, -46, 7, 14),
  tents: () => ground(62) + [[-30, 0, 30, 50], [26, 4, 34, 62]].map(([x, y, w, h]) => pa(`M${x - w * .8} ${y}L${x - w} ${y - h * .5}L${x} ${y - h}L${x + w} ${y - h * .5}L${x + w * .8} ${y}Z`, 'w') + pa(`M${x - w} ${y - h * .5}L${x} ${y - h}L${x - w * .5} ${y - h * .44}ZM${x} ${y - h * .42}L${x} ${y - h}L${x + w * .5} ${y - h * .44}Z`, 'r') + pa(`M${x - w} ${y - h * .5}q${w * .25} 10 ${w * .5} 3q${w * .25} 8 ${w * .5} 1q${w * .25} 8 ${w * .5} -1q${w * .25} 6 ${w * .5} -3`) + pa(`M${x - 8} ${y}Q${x} ${y - h * .2} ${x} ${y - h * .36}Q${x} ${y - h * .2} ${x + 8} ${y}Z`, 'k') + flag(x, y - h, .8)).join(''),
  gate: () => ground(60) + box(-30, 0, 60, 50) + cren(-30, -50, 60, 5) + pa('M-16 0V-22a16 16 0 0 1 32 0V0Z', 'k') + pa('M-10 0V-34M-3 0V-37M4 0V-37M11 0V-33M-16 -10H16M-16 -20H16', 'l') + [-54, 28].map(x => box(x, 0, 26, 66) + cren(x - 2, -66, 30, 4) + pa(`M${x + 8} -34h5v-14h-5Z`, 'k')).join('') + flag(-41, -74, .9) + flag(41, -74, .9),
  observatory: () => ground(54) + box(-38, 0, 76, 34) + pa('M-42 -34h84v-7h-84Z', 'w') + pa('M-34 -41A34 36 0 0 1 34 -41Z', 'r') + pa('M10 -41Q14 -62 4 -77A34 36 0 0 1 34 -41Z', 'rs') + pa('M-12 -41Q-12 -64 -2 -77L6 -76Q-2 -60 0 -41Z', 'k') + pa('M-8 -54L-42 -84L-36 -91L-1 -62Z', 'y') + door(0, 0, 14, 22) + pa('M-28 -12h9v-11h-9ZM18 -12h9v-11h-9Z', 'k') + star(22, -94, 6) + star(44, -78, 4) + star(2, -104, 4),
  mountain: () => pa('M-96 6L-58 -54L-44 -44L-26 -76L4 6Z', 'w') + pa('M-26 -76L4 6H-32Z', 'ws') + pa('M100 6L62 -50L46 -38L30 -60L0 6Z', 'w') + pa('M62 -50L100 6H66Z', 'ws') + pa('M-54 8L-22 -62L-12 -56L8 -108L26 -70L36 -74L70 8Z', 'w') + pa('M8 -108L26 -70L36 -74L70 8H22L10 -40Z', 'ws') + pa('M8 -108L-6 -72L0 -78L6 -68L12 -80L18 -70L26 -70Z', 'y') + pa('M16 -66l8 16M22 -46l12 22M30 -62l10 24M36 -28l10 20M-30 -60l6 18M-20 -40l8 18M66 -38l8 14M74 -22l9 16', 'h') + ground(84),
  beacons: () => [[-44, 2, .8], [0, -8, 1.1], [44, 4, .85]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">` + ground(20) + pa('M-11 0L-8 -52H8L11 0Z', 'w') + pa('M3 0L2 -52H8L11 0Z', 'ws') + pa('M-12 -52h24v-5h-24Z', 'w') + pa('M-8 -57h16l-3 -7h-10Z', 'k') + pa('M-7 -64Q-10 -76 0 -90Q10 -76 7 -64Z', 'r') + pa('M-3 -64Q-4 -72 0 -78Q4 -72 3 -64Z', 'y') + door(0, 0, 8, 14) + '</g>').join('') + pa('M-38 -46Q-20 -28 -8 -60M8 -60Q24 -28 38 -46') + pa('M-32 -41l3 8l4 -6ZM-21 -40l5 7l2 -9ZM16 -43l3 8l4 -5ZM27 -39l4 7l3 -8Z', 'a'),
  pavilion: () => ground(58) + box(-48, 0, 96, 36) + pa('M-53 -36h106v-6h-106Z', 'w') + [-36, -18, 18, 36].map((x, i) => pa(`M${x - 6} 0V-18a6 8 0 0 1 12 0V0Z`, ['a', 'y', 'g', 'r'][i])).join('') + door(0, 0, 16, 28) + pa('M-13 -42h26v-10h-26Z', 'w') + pa('M-13 -52Q-34 -70 -12 -86Q-3 -92 0 -106Q3 -92 12 -86Q34 -70 13 -52Z', 'r') + pa('M2 -52Q20 -72 3 -96Q8 -89 12 -86Q34 -70 13 -52Z', 'rs') + [-40, 40].map(x => pa(`M${x - 7} -42Q${x - 15} -52 ${x} -66Q${x + 15} -52 ${x + 7} -42Z`, 'a') + pa(`M${x} -66v-8`)).join('') + pa('M0 -106v-10') + star(0, -120, 6),
  stones: () => ground(60) + [[-42, 0, 1], [40, 2, .95], [0, 10, 1.25]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">` + pa('M-18 0L-16 -38L-6 -39L-5 0ZM6 0L7 -38L17 -39L19 0Z', 'w') + pa('M-10 0L-9 -38L-6 -39L-5 0ZM13 0L13 -38L17 -39L19 0Z', 'ws') + pa('M-22 -38L-20 -50L20 -51L22 -39Z', 'w') + pa('M8 -39L8 -50L20 -51L22 -39Z', 'ws') + '</g>').join('') + star(0, -84, 8) + star(-30, -74, 4) + star(30, -78, 4)
};

/* ---------- painted border: a rinceau scroll that fits any length ---------- */
const DEFS = `<defs>
<g id="leaf"><path class="lf" d="M0 0C4 -10 11 -13 15 -9C16 -18 25 -21 29 -13C32 -20 41 -18 43 -10C50 -13 56 -6 62 0C55 1 52 5 47 5C45 13 36 14 32 8C28 15 18 14 16 7C10 10 3 6 0 0Z"/><path class="lg" d="M0 0C16 3 40 4 62 0C55 1 52 5 47 5C45 13 36 14 32 8C28 15 18 14 16 7C10 10 3 6 0 0Z"/><path class="li" d="M2 0Q30 1 54 0M15 -8Q18 -2 24 0M30 -12Q32 -4 38 0"/></g>
<g id="lily"><path class="lf" d="M0 0C10 -5 22 -8 30 -26C33 -17 37 -14 49 -18C44 -9 46 -5 58 0C46 5 44 9 49 18C37 14 33 17 30 26C22 8 10 5 0 0Z"/><path class="lg" d="M0 0C16 3 30 4 58 0C46 5 44 9 49 18C37 14 33 17 30 26C22 8 10 5 0 0Z"/><path class="li" d="M12 0Q30 -2 46 0M22 -5Q30 -10 32 -20M22 5Q30 9 32 18"/><path class="st" d="M44 -4l14 -7M46 0h18M44 4l14 7"/></g>
</defs>`;
const use = (id, c, x, y, a, s, f = 1) => `<use href="#${id}" class="${c}" transform="translate(${R1(x)} ${R1(y)}) rotate(${Math.round(a)}) scale(${R1(s * 10) / 10} ${R1(s * f * 10) / 10})"/>`;
const scroll = (len, seed, step = 224) => {
  const n = Math.max(1, Math.round(len / step)), s = len / n, rand = rng(seed), amp = s * .16, deg = 57.296;
  let stem = `M0 0`, twig = '', leaves = '';
  for (let i = 0; i < n; i++) {
    const f = i % 2 ? -1 : 1, x0 = i * s, cx = x0 + s * .53, cy = f * s * .03;
    stem += `C${R1(x0 + s * .22)} ${R1(-f * amp * 1.45)} ${R1(x0 + s * .78)} ${R1(-f * amp * 1.45)} ${R1(x0 + s)} 0`;
    const P = t => { const a = t * 1.28 * 2 * Math.PI, r = s * (.3 - .22 * t ** .8); return [cx + r * Math.cos(a), cy + f * r * Math.sin(a) * .8]; };
    let d = ''; for (let t = 0; t <= 1.001; t += .05) { const p = P(t); d += (d ? 'L' : 'M') + R1(p[0]) + ' ' + R1(p[1]); } twig += d;
    const ang = t => { const a = P(t), b = P(t + .02); return Math.atan2(b[1] - a[1], b[0] - a[0]) * deg; };
    const hue = ['ochre', 'sage', 'ochre', 'lapis'][Math.floor(rand() * 4)], u = s / 236;
    [.1, .27, .44, .62].forEach((t, k) => { const p = P(t); leaves += use('leaf', k === 1 ? hue : 'ochre', p[0], p[1], ang(t) - f * (36 + 10 * k), (k < 2 ? 1.12 : .72) * u, -f); });
    const e = P(1); leaves += i % 2 ? use('lily', rand() < .3 ? 'rust' : 'lapis', e[0], e[1], ang(.97), 1.05 * u) : use('leaf', hue === 'lapis' ? 'sage' : hue, e[0], e[1], ang(.97), .9 * u, f);
    leaves += use('leaf', 'sage', x0 + s * .34, -f * amp * 1.02, -f * 28, .8 * u, f) + use('leaf', 'ochre', x0 + s * .6, -f * amp * 1.02, f * 8, .62 * u, f);
  }
  return `<path class="vo" d="${twig}${stem}"/><path class="vi" d="${twig}${stem}"/>${leaves}`;
};
const tile = s => `<g transform="scale(${s / 100})"><rect class="tl" width="100" height="100"/><rect class="tg" x="7" y="7" width="86" height="86"/><path class="fil" d="M50 50C50 22 22 18 20 34S40 44 36 32M50 50C78 50 82 22 66 20S56 40 68 36M50 50C50 78 78 82 80 66S60 56 64 68M50 50C22 50 18 78 34 80S44 60 32 64"/>${star(50, 50, 17, 'gs')}</g>`;

/* ---------- assemble the chart ---------- */
const buildMap = svg => {
  const rand = rng(4242), all = Object.values(PLACES), used = [];
  const near = REALMS.map(() => ({ tree: '', peak: '', ink: '' }));
  const inner = ROADS.flatMap(r => r.cross ? [] : [.15, .3, .45, .6, .75, .9].map(r.at));
  for (let i = 0; i < 5200; i++) {
    const x = 40 + rand() * (W - 80), y = 60 + rand() * (H - 100);
    if (TERRAIN.landAt(x, y) < 24 || all.some(p => Math.abs(p.x - x) < 66 && y - p.y > -44 && y - p.y < 82) || REALMS.some(r => (Math.abs(r.label[0] - x) < r.name.length * 15 + 16 && Math.abs(r.label[1] - 14 - y) < 46) || (Math.abs(r.emblem[1] - x) < 88 && y > r.emblem[2] - 130 && y < r.emblem[2] + 34))) continue;
    if (used.some(u => (u[0] - x) ** 2 + ((u[1] - y) * 1.5) ** 2 < 1250) || inner.some(u => (u[0] - x) ** 2 + (u[1] - y + 6) ** 2 < 620)) continue;
    const k = REALMS.findIndex((r, n) => TERRAIN.ownAt(n, x, y) > 14); if (k < 0) continue;
    used.push([x, y, k]);
  }
  used.sort((a, b) => a[1] - b[1]).forEach(([x, y, k]) => {
    const z = near[k], id = REALMS[k].id, s = .85 + rand() * .4, m = { theory: .75, dl: .9, quant: .8, gfx: .45, math: .5, dist: .5, sec: .4, arch: .35 }[id] || .12, q = (a, b) => `${R1(x + a * s)} ${R1(y + b * s)}`;
    if (rand() < m) { z.peak += `M${q(-20, 0)}L${q(-7, -22)}L${q(-2, -20)}L${q(4, -32)}L${q(21, 0)}Z`; z.ink += `M${q(6, -24)}L${q(12, -4)}M${q(10, -18)}L${q(16, -3)}M${q(3, -20)}L${q(7, -5)}`; }
    else if (rand() < .42) { for (const o of [-9, 8]) { const h = o > 0 ? 1 : .78; z.tree += `M${q(o - 8, -3)}L${q(o - 3, -14 * h)}L${q(o - 6, -13 * h)}L${q(o, -31 * h)}L${q(o + 6, -13 * h)}L${q(o + 3, -14 * h)}L${q(o + 8, -3)}Z`; z.ink += `M${q(o, -3)}L${q(o, 3)}M${q(o + 1, -22 * h)}L${q(o + 5, -15 * h)}M${q(o + 1, -13 * h)}L${q(o + 6, -5)}M${q(o + 1, -8 * h)}L${q(o + 4, -4)}`; } }
    else { z.tree += `M${q(-15, -3)}C${q(-23, -8)} ${q(-17, -17)} ${q(-11, -15)}C${q(-11, -25)} ${q(4, -27)} ${q(6, -18)}C${q(14, -22)} ${q(22, -10)} ${q(14, -4)}C${q(9, 0)} ${q(5, -2)} ${q(2, -2)}C${q(-4, 1)} ${q(-10, 0)} ${q(-15, -3)}Z`; z.ink += `M${q(-1, -2)}L${q(-2, 5)}M${q(2, -2)}L${q(3, 5)}M${q(6, -18)}C${q(5, -14)} ${q(3, -13)} ${q(1, -13)}M${q(6, -6)}L${q(14, -9)}M${q(5, -9)}L${q(13, -13)}M${q(-11, -15)}L${q(-8, -13)}M${q(-12, 5)}L${q(16, 5)}`; }
  });
  const letters = 'ABCDEFGH', ruler = [];
  for (let i = 0; i < 20; i++) ruler.push(`M${i * 160} ${i % 2 ? -18 : -9}h160v9h-160ZM${i * 160} ${i % 2 ? H : H + 9}h160v9h-160Z`);
  for (let i = 0; i < 16; i++) ruler.push(`M${i % 2 ? -18 : -9} ${i * 145}h9v145h-9ZM${i % 2 ? W : W + 9} ${i * 145}h9v145h-9Z`);
  const bx = 136, ring = (o, c) => `<rect class="${c}" x="${-o}" y="${-o}" width="${W + 2 * o}" height="${H + 2 * o}"/>`;
  svg.innerHTML = DEFS + `<g id="world">
<rect class="leafpage" x="${-EDGE}" y="${-EDGE}" width="${W + 2 * EDGE}" height="${H + 2 * EDGE}"/>
<clipPath id="inband"><path clip-rule="evenodd" d="M${-EDGE + 12} ${-EDGE + 12}H${W + EDGE - 12}V${H + EDGE - 12}H${-EDGE + 12}ZM-67 -67V${H + 67}H${W + 67}V-67Z"/></clipPath><g class="vine" clip-path="url(#inband)">
<g transform="translate(0 ${-bx})">${scroll(W, 5)}</g><g transform="translate(${W} ${H + bx}) rotate(180)">${scroll(W, 8)}</g>
<g transform="translate(${-bx} ${H}) rotate(-90)">${scroll(H, 11)}</g><g transform="translate(${W + bx} 0) rotate(90)">${scroll(H, 14)}</g></g>
${ring(EDGE - 8, 'f1')}${ring(64, 'f2')}${ring(56, 'f3')}${ring(18, 'f4')}
${[[-206, -206], [W + 64, -206], [-206, H + 64], [W + 64, H + 64]].map(([x, y]) => `<g transform="translate(${x} ${y})">${tile(142)}</g>`).join('')}
<rect class="sea" width="${W}" height="${H}"/>
<path class="rule" d="${Array.from({ length: 9 }, (_, i) => `M${(i + 1) * CW} 0V${H}`).join('')}${Array.from({ length: 7 }, (_, i) => `M0 ${(i + 1) * CH}H${W}`).join('')}"/>
<path class="ink" d="${ruler.join('')}"/>
<g class="coord">${Array.from({ length: 10 }, (_, i) => `<text x="${(i + .5) * CW}" y="-28">${i + 1}</text><text x="${(i + .5) * CW}" y="${H + 48}">${i + 1}</text>`).join('')}${Array.from({ length: 8 }, (_, i) => `<text x="-37" y="${(i + .5) * CH + 10}">${letters[i]}</text><text x="${W + 37}" y="${(i + .5) * CH + 10}">${letters[i]}</text>`).join('')}</g>
${TERRAIN.waves.map((d, i) => `<path class="wave w${i}" d="${d}"/>`).join('')}
<path class="cliff" d="${TERRAIN.coast}" transform="translate(5 9)"/><path class="land" d="${TERRAIN.coast}"/>
${REALMS.map((r, i) => `<g class="realm" data-realm="${r.id}"><path class="wash" d="${TERRAIN.realm[i]}"/><path class="band" d="${TERRAIN.band[i]}"/><path class="peak" d="${near[i].peak}"/><path class="tree" d="${near[i].tree}"/><path class="tick" d="${near[i].ink}"/><path class="border" d="${TERRAIN.realm[i]}"/></g>`).join('')}
<path class="shore" d="${TERRAIN.coast}"/>
${SEA}
<g id="roads">${ROADS.map((r, i) => `<path class="road" data-i="${i}" d="${r.d}"/>`).join('')}</g>
${REALMS.map(r => `<g class="emblem" data-realm="${r.id}" transform="translate(${r.emblem[1]} ${r.emblem[2]}) scale(1.05)">${EMBLEM[r.emblem[0]]()}</g>`).join('')}
<g id="places">${all.map(p => `<g class="place" data-id="${p.id}" transform="translate(${p.x} ${p.y})"><circle class="hit" r="38"/><g class="m"><circle class="halo" r="25"/><circle class="dot" r="6"/><path class="cross" d="M-9 -9L9 9M9 -9L-9 9"/><g class="hut"><path class="hw" d="M-14 13V-3H14V13Z"/><path class="hs" d="M5 13V-3H14V13Z"/><path class="hr" d="M-18 -2L-9 -15H9L18 -2Z"/><path class="hd" d="M-4 13V6a4 4 0 0 1 8 0v7Z"/><path class="hp" d="M9 -15V-32"/><path class="hf" d="M9 -32q7 -4 12 0t8 1l-5 5q-8 3 -15 2Z"/></g><g class="num"><circle r="15" cx="-20" cy="-18"/><text x="-20" y="-12"></text></g></g><text class="name">${wrap(p.name)}</text></g>`).join('')}</g>
<g id="names">${REALMS.map(r => `<text class="rname" data-realm="${r.id}" x="${r.label[0]}" y="${r.label[1]}"><tspan class="cap">${r.name[0]}</tspan>${r.name.slice(1)}</text>`).join('')}</g></g>`;
};
const wrap = n => {
  if (n.length < 15 || !n.includes(' ')) return `<tspan x="0">${n}</tspan>`;
  const w = n.split(' '); let best = 1, d = 99;
  for (let i = 1; i < w.length; i++) { const k = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (k < d) { d = k; best = i; } }
  return `<tspan x="0">${w.slice(0, best).join(' ')}</tspan><tspan x="0" dy="1.02em">${w.slice(best).join(' ')}</tspan>`;
};

/* compass, ship and sea serpent */
const SEA = (() => {
  const pt = (a, r) => { const t = (a - 90) / 57.296; return R1(r * Math.cos(t)) + ' ' + R1(r * Math.sin(t)); };
  const ray = (a, r, b, c1, c2) => pa(`M0 0L${pt(a - b, r * .26)}L${pt(a, r)}Z`, c1) + pa(`M0 0L${pt(a + b, r * .26)}L${pt(a, r)}Z`, c2);
  const compass = `<g class="sea-art" transform="translate(1660 238)"><circle class="cw" r="104"/><circle class="cl" r="97"/><circle class="cl" r="60"/><path class="n" d="${Array.from({ length: 48 }, (_, i) => `M${pt(i * 7.5, 97)}L${pt(i * 7.5, i % 6 ? 91 : 84)}`).join('')}"/>${[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(a => ray(a, 60, 22, 'cw', 'cs')).join('')}${[45, 135, 225, 315].map(a => ray(a, 80, 30, 'cy', 'co')).join('')}${[0, 90, 180, 270].map(a => ray(a, 120, 40, a ? 'cb' : 'cr', a ? 'cd' : 'cx')).join('')}<circle class="cy" r="9"/><g class="clab"><text y="-132">Frontier</text><text y="152">Basics</text><text x="-132" y="6" text-anchor="end">Theory</text><text x="132" y="6" text-anchor="start">Machine</text></g></g>`;
  const ship = (x, y, s) => `<g class="sea-art" transform="translate(${x} ${y}) scale(${s})">${pa('M-40 0Q-34 24 -18 26H24Q40 20 48 -8L34 -2Q0 6 -28 -4L-46 -14Z', 'sh')}${pa('M-26 10Q4 18 40 8')}${pa('M0 2V-84M-26 -4V-52M26 0V-58')}${pa('M-20 -74Q0 -80 20 -74Q28 -48 22 -26Q0 -18 -22 -26Q-12 -50 -20 -74Z', 'sl')}${pa('M-7 -77Q2 -52 -6 -22L8 -21Q14 -50 7 -77Z', 'sr')}${pa('M-38 -50Q-26 -54 -16 -50Q-12 -34 -16 -20Q-28 -16 -38 -20Q-32 -36 -38 -50Z', 'sl')}${pa('M26 -56L50 -14L27 -8Z', 'sl')}${pa('M0 -84q9 -5 18 0l-5 5q-7 2 -13 1Z', 'sr')}${pa('M-64 26q8 -7 16 0t16 0 16 0 16 0 16 0 16 0 16 0M-44 36q8 -7 16 0t16 0M10 37q8 -7 16 0t16 0', 'sw')}</g>`;
  const hump = (x, w, h) => pa(`M${x - w} 0C${x - w} ${-h * 1.35} ${x + w} ${-h * 1.35} ${x + w} 0H${x + w - 24}C${x + w - 26} ${-h * .7} ${x - w + 26} ${-h * .7} ${x - w + 24} 0Z`, 'sg') + pa(`M${x - w + 8} ${-h * .5}l-11 -6l13 -5l-4 -12l14 4l2 -13l12 9l7 -12l8 12l12 -8l2 13l13 -3l-3 12l12 5l-10 5`, 'sf') + pa(`M${x - w * .5} ${-h * .86}q6 4 4 12M${x - w * .1} ${-h * .98}q5 5 3 13M${x + w * .35} ${-h * .92}q5 4 2 12`, 'h');
  const serpent = `<g class="sea-art" transform="translate(1180 250)">${hump(84, 40, 52)}${hump(164, 30, 36)}${pa('M208 0Q214 -26 232 -34L228 -22L240 -18Q226 -14 224 0Z', 'sg')}${pa('M-26 0C-34 -34 8 -52 -4 -82C-8 -92 -20 -92 -28 -86L-60 -78Q-70 -80 -66 -90L-38 -104C-20 -124 14 -118 22 -92C30 -62 -6 -42 4 0Z', 'sg')}${pa('M-14 -112L-18 -130L-2 -116L4 -132L12 -110L26 -118L23 -98L36 -96L25 -84L36 -74L22 -70L28 -56L14 -56', 'sf')}${pa('M-60 -84L-34 -90M-24 -100m-3.500 0a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0', 'n')}${pa('M-66 -84l-16 3l-8 -5M-82 -81l-7 6', 'sr')}${pa('M6 -78q-8 4 -14 1M4 -64q-9 2 -14 -3M-6 -48q-9 0 -13 -6M-13 -34q-8 -2 -11 -8M-12 -18q-9 1 -14 -3', 'h')}${pa('M-56 4q8 -7 16 0t16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0 16 0M-20 14q8 -7 16 0t16 0M90 15q8 -7 16 0t16 0 16 0', 'sw')}</g>`;
  return compass + serpent + ship(2790, 270, 1.15) + ship(120, 1690, .9) + ship(3050, 2130, 1);
})();
