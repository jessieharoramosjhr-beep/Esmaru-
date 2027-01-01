/* ===================== [LIVING PLANTS 16] BEGIN · owner claudeA · HH.plants16 =====================
   Jessie, 23 Dec 2026: "take a look at the plant brief because it should tell you all the plants that we have, and then you go off
   of that." The brief: docs/PLANTS.md and its 18-page field atlas. Every plant in it is here: island pine, dragon tree, island palm,
   laurel, cardon, sweet tabaiba, tree heath, sabina juniper, bracken, spiny rush, orchil, red tajinaste; fig, vine, olive, almond,
   wheat and barley, sugar cane; and the grass, flowers and shrubs between them.

   What it does: builds each plant at each age out of real wood (tubes in bark) and the leaf sprays of 055zzzzz3, set where that plant
   carries them: a palm's fronds arch from one point, a pine's needles hang from whorled limbs, a sabina streams away from the trade
   wind, a cardon is a clump of bare four-sided arms. It keeps every mesh name, height and distance the game already uses, so what grows
   where, how it ages, what you can gather and what it hides stay exactly as they were (036, 054, plant-life.js).

   Why it is cheaper as well: one full-grown pine close by was 28,500 triangles and 3 MB, a heath 30,800. These are 1,000 to 3,000.
   Three levels: close, middle and far, all from the same skeleton, so a tree does not change shape as you walk up to it.

   What each corner carries, packed into the nine numbers every plant mesh already had: place; the way it faces, whose length says how
   freely it swings (1 fixed to 2 at a frond's tip); and three numbers that hold the spot on the leaf sheet, how much sky reaches it,
   how old the spray is, and which branch it moves with. 055zzzzz5 reads them.

   Sizes: docs/PLANTS.md, "How the shapes were measured" ([S] botany pages, [G] what the game infers). */
const LP16 = { n: 0, made: {}, err: null };
const U16 = [0, 1, 0], PK16 = [0, 0, 0];
const at16 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const aim16 = (az, el) => [Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el)];
const sm16 = (a, b, x) => { const t = cl119((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function rng16(seed) { let a = Math.imul((seed * 9973 | 0) + 7, 2654435761) | 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* square to d, rolled about it */
function side16(d, roll) { const a = Math.abs(d[1]) > .97 ? [1, 0, 0] : nrm82(cross82(d, U16)), b = cross82(a, d), c = Math.cos(roll), s = Math.sin(roll); return nrm82([a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s]); }
/* one corner. w how freely it swings; u v in sheet pixels; sh how open to the sky; dr its age, 1 is dead; ty 0 plain colour, 1 leaf, 2 bark, 3 a frond's other half; ph whose swing it shares */
function corner16(s, p, n, w, u, v, sh, dr, ty, ph) { const k = 1 + cl119(w), l = Math.hypot(n[0], n[1], n[2]) || 1; PK16[0] = Math.max(0, Math.min(2047, Math.round(u))) + cl119(sh) * .96; PK16[1] = Math.max(0, Math.min(1023, Math.round(v))) + cl119(dr) * .96; PK16[2] = ty + (ph - Math.floor(ph)) * .96; s.v(p[0], p[1], p[2], n[0] / l * k, n[1] / l * k, n[2] / l * k, PK16); }
/* wood. pts [{p, r}]; o: seg sides, rep times the bark goes round, tile its height, sh openness (a number or a function of the place),
   w0 w1 the swing at its two ends, ph, tip what the skin should know of the end (cardon), rf shape round the trunk, roll tw how far it is turned and twists */
function limb16(s, pts, o) {
  const n = pts.length, S = o.seg || 6, T = [], R = []; if (n < 2) return; const rep = o.rep || 1, tile = o.tile || .5, sh = typeof o.sh === 'function' ? o.sh : () => o.sh ?? 1;
  for (let i = 0; i < n; i++) T.push(nrm82(sub119(pts[Math.min(n - 1, i + 1)].p, pts[Math.max(0, i - 1)].p)));
  let nv = nrm82(cross82(T[0], Math.abs(T[0][1]) < .9 ? U16 : [1, 0, 0])), v = o.v0 || 0; const V = [v];
  for (let i = 1; i < n; i++) V.push(V[i - 1] + Math.min(2.9, Math.hypot(...sub119(pts[i].p, pts[i - 1].p)) / tile));
  for (let i = 0; i < n; i++) { if (i) { const t = T[i], d = nv[0] * t[0] + nv[1] * t[1] + nv[2] * t[2]; nv = nrm82([nv[0] - t[0] * d, nv[1] - t[1] * d, nv[2] - t[2] * d]); } const bv = cross82(T[i], nv), row = [], f = i / (n - 1);
    for (let k = 0; k <= S; k++) { const a = k / S * 6.2832, a1 = a + (o.roll || 0) + (o.tw || 0) * f, c = Math.cos(a1), q = Math.sin(a1), r = pts[i].r * (o.rf ? o.rf(a, f) : 1), d = [nv[0] * c + bv[0] * q, nv[1] * c + bv[1] * q, nv[2] * c + bv[2] * q], p = at16(pts[i].p, d, r); row.push([p, d, sh(p)]); }
    R.push(row); }
  const w = i => (o.w0 || 0) + ((o.w1 ?? o.w0 ?? 0) - (o.w0 || 0)) * i / (n - 1), tip = i => o.tip ? o.tip[0] + (o.tip[1] - o.tip[0]) * i / (n - 1) : 0;
  for (let i = 0; i < n - 1; i++) { const b = Math.floor(V[i]), v0 = (V[i] - b) * 256, v1 = (V[i + 1] - b) * 256; for (let k = 0; k < S; k++) for (const [j, m] of [[0, k], [1, k], [1, k + 1], [0, k], [1, k + 1], [0, k + 1]]) { const q = R[i + j][m]; corner16(s, q[0], q[1], w(i + j), m / S * rep * 256, j ? v1 : v0, q[2], tip(i + j), 2, o.ph || 0); } }
  if (o.cap) { const i = n - 1, c = pts[i].p, t = T[i]; for (let k = 0; k < S; k++) for (const q of [[c, 0], [R[i][k][0], 1], [R[i][k + 1][0], 1]]) corner16(s, q[0], t, w(i), 128 + q[1] * 60 * Math.cos(k), 128 + q[1] * 60 * Math.sin(k), .8, tip(i), 2, o.ph || 0); }
  return R;
}
/* one spray. root: where its twig leaves the wood; up: the way it grows; side: its width; H: how tall its whole square would stand.
   o: n the way the crown faces here, nk how much of that to use, w0 w1 swing at foot and top, s0 s1 openness, seg rows, fold, droop, pinch how wide a piece of the picture its foot is cut to */
function card16(s, cell, root, up, side, H, o) {
  const c = o.at || CELL16[cell], b = o.box || LEAF16.box[cell] || [c[0], c[1], c[0] + c[2], c[1] + c[3]], k = H / c[3], bot = c[1] + c[3], mid = c[0] + c[2] / 2, seg = o.seg || 1, fold = o.fold || 0, face = cross82(side, up), nk = o.nk ?? .75, N = o.n || U16;
  const sg = face[0] * N[0] + face[1] * N[1] + face[2] * N[2] < 0 ? -1 : 1, X = fold ? [b[0] - mid, 0, b[2] - mid] : [b[0] - mid, b[2] - mid], y0 = bot - b[3], y1 = bot - b[1], dr = o.droop || 0, G = [];
  for (let i = 0; i <= seg; i++) { const y = y0 + (y1 - y0) * i / seg, t = y / c[3], q = at16(root, up, y * k), row = []; q[1] -= dr * H * t * t; if (dr) { const f = 1 - .5 * dr * dr * t * t; q[0] = root[0] + (q[0] - root[0]) * f; q[2] = root[2] + (q[2] - root[2]) * f; }
    for (const x0 of X) { const x = o.pinch ? x0 * (o.pinch + (1 - o.pinch) * Math.min(1, t * 1.15)) : x0, p = at16(at16(q, side, x * k), face, sg * -fold * Math.abs(x) * k), e = fold ? (x < 0 ? -1 : x > 0 ? 1 : 0) * fold * .8 : 0; row.push([p, [N[0] * nk + (face[0] * sg + side[0] * e) * (1 - nk), N[1] * nk + (face[1] * sg + side[1] * e) * (1 - nk), N[2] * nk + (face[2] * sg + side[2] * e) * (1 - nk)], mid + x, bot - 1 - Math.max(0, y - 1), t]); }
    G.push(row); }
  const w0 = o.w0 || 0, w1 = o.w1 ?? w0, a0 = o.s0 ?? 1, a1 = o.s1 ?? a0;
  for (let i = 0; i < seg; i++) for (let j = 0; j < X.length - 1; j++) for (const q of [G[i][j], G[i][j + 1], G[i + 1][j + 1], G[i][j], G[i + 1][j + 1], G[i + 1][j]]) corner16(s, q[0], q[1], w0 + (w1 - w0) * q[4], q[2], q[3], a0 + (a1 - a0) * q[4], o.dr || 0, 1, o.ph || 0);
}
/* a feathered leaf in two halves that meet in a shallow V along its rib. P [{p, side, up}] from stalk to tip; hw the width of a half; lift(t) how far the halves rise */
function frond16(s, cell, P, hw, o) {
  const c = CELL16[cell], n = P.length - 1, bot = c[1] + c[3] - 1, x0 = o.x0 || 0;
  for (const g of [-1, 1]) { const E = P.map((q, i) => { const t = i / n, a = o.lift(t), ca = Math.cos(a) * g, sa = Math.sin(a), d = [q.side[0] * ca + q.up[0] * sa, q.side[1] * ca + q.up[1] * sa, q.side[2] * ca + q.up[2] * sa], nn = [q.up[0] * Math.cos(a) - q.side[0] * sa * g, q.up[1] * Math.cos(a) - q.side[1] * sa * g, q.up[2] * Math.cos(a) - q.side[2] * sa * g]; return { a: q.p, b: at16(q.p, d, hw), n: o.n ? nrm82([nn[0] + o.n[0] * .45, nn[1] + o.n[1] * .45, nn[2] + o.n[2] * .45]) : nn, t }; });
    for (let i = 0; i < n; i++) for (const [j, m] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const q = E[i + j], w = (o.w0 || 0) + (1 - (o.w0 || 0)) * Math.pow(q.t, 1.15); corner16(s, m ? q.b : q.a, q.n, w * (o.w || 1), c[0] + (x0 + (1 - x0) * q.t) * (c[2] - 1), m ? c[1] : bot, (o.s0 + (o.s1 - o.s0) * sm16(0, .5, q.t)) * (m ? 1 : .82), o.dr || 0, g < 0 ? 1 : 3, o.ph || 0); } }
}
/* the curve of a frond that leaves at angle el and is pulled down by its own weight */
function arch16(p, az, el, L, fall, n, roll) {
  const P = [], sd = [-Math.sin(az), 0, Math.cos(az)]; let q = p.slice();
  for (let i = 0; i <= n; i++) { const t = i / n, e = el - fall * Math.pow(t, 1.35), d = aim16(az, e), u = cross82(sd, d), r = (roll || 0) * t, side = nrm82([sd[0] * Math.cos(r) + u[0] * Math.sin(r), sd[1] * Math.cos(r) + u[1] * Math.sin(r), sd[2] * Math.cos(r) + u[2] * Math.sin(r)]); let up = cross82(d, side); if (up[1] < 0 && Math.abs(e) < 1.4) up = mul119(up, -1); P.push({ p: q.slice(), side, up }); q = at16(q, d, L / n); }
  return P;
}
/* sprays round the end of a limb, each growing out from its middle */
function puff16(s, R, C, r, n, H, cells, o) {
  const sq = o.sq || 1, low = o.low ?? 1.5, az0 = R() * 6.28;
  for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * low, q = Math.sqrt(Math.max(0, 1 - y * y)), az = az0 + i * 2.39996 + R() * .8, d = [Math.cos(az) * q, y, Math.sin(az) * q], dep = (o.dep ?? .3) + .3 * R();
    const root = [C[0] + d[0] * r * dep, C[1] + d[1] * r * dep * sq, C[2] + d[2] * r * dep], up = nrm82([d[0] + (R() - .5) * .6, d[1] * .8 + (o.rise ?? .3) + (R() - .5) * .4, d[2] + (R() - .5) * .6]), tip = at16(root, up, H * .8), out = nrm82(sub119(tip, o.mid)), N = nrm82([d[0] * .55 + out[0] * .6, d[1] * .55 + out[1] * .6 + .12, d[2] * .55 + out[2] * .6]), a = o.open(tip) * (.6 + .4 * (d[1] * .5 + .5));
    card16(s, cells[Math.floor(R() * cells.length)], root, up, side16(up, R() * 6.28), H * (.82 + .36 * R()), { n: N, nk: .82, s0: a * .5, s1: a, w0: o.w ?? .5, w1: Math.min(1, (o.w ?? .5) + .3), ph: o.ph || 0, dr: R() * .92, seg: o.seg || 1, fold: o.fold || 0, droop: (o.droop || 0) * (.5 + R()) }); }
}
/* how open to the sky a place in a crown is */
const crown16 = (C, rx, ry, dark) => p => { const x = Math.hypot(p[0] - C[0], p[2] - C[2]) / rx, y = (p[1] - C[1]) / ry, q = Math.hypot(x, y); return (dark ?? .34) + (1 - (dark ?? .34)) * sm16(.3, 1.02, q) * (.68 + .32 * sm16(-.9, .5, y)); };
/* wood that forks: the ends are given, and each level of forks gathers the nearest ends below it, the way boughs share a load */
function forks16(s, ends, foot, lv, o) {
  let kids = ends.map(e => ({ p: e, n: 1 }));
  lv.forEach((n, L) => { const f = o.pull[L], N = []; for (let i = 0; i < n; i++) { const q = kids[Math.floor((i + .5) / n * kids.length)].p; N.push({ p: q.slice(), k: [] }); }
    for (let it = 0; it < 4; it++) { for (const q of N) q.k = []; for (const e of kids) { let b = null, bd = 1e9; for (const q of N) { const d = (q.p[0] - e.p[0]) ** 2 + (q.p[1] - e.p[1]) ** 2 + (q.p[2] - e.p[2]) ** 2; if (d < bd) { bd = d; b = q; } } b.k.push(e); } for (const q of N) if (q.k.length) for (let a = 0; a < 3; a++) q.p[a] = q.k.reduce((m, e) => m + e.p[a], 0) / q.k.length; }
    const G = N.filter(q => q.k.length); for (const q of G) { q.n = q.k.reduce((m, e) => m + e.n, 0); q.p = [foot[0] + (q.p[0] - foot[0]) * f[0], foot[1] + (q.p[1] - foot[1]) * f[1], foot[2] + (q.p[2] - foot[2]) * f[0]]; q.lv = L; } kids = G; });
  /* each limb carries on the way the one before it was going, and swells shut where it hands over to the next */
  const rad = n => o.r * Math.pow(n / ends.length, .42), draw = (a, q, from, dir, fl) => { const r1 = rad(q.n), r0 = Math.min(from * .94, r1 * (fl || 1.2)), d = sub119(q.p, a), L = Math.hypot(d[0], d[1], d[2]), g = [d[0] * .55, d[1] * (o.sag ?? .36), d[2] * .55], m = dir ? [a[0] + g[0] * .5 + dir[0] * L * .24, a[1] + g[1] * .5 + dir[1] * L * .24, a[2] + g[2] * .5 + dir[2] * L * .24] : at16(a, g, 1), e = nrm82(sub119(q.p, m));
    if (o.min === undefined || r1 >= o.min) { const P = path119(a, m, q.p, q.k ? o.n || 3 : o.n1 || 2, r0, r1 * (q.k ? 1.02 : .3)); if (q.k && q.k.length) P.push({ p: at16(q.p, e, r1 * .8), r: r1 * .5 }); limb16(s, P, Object.assign({}, o.bark, { seg: r1 > o.r * .5 ? o.seg : Math.max(3, o.seg - 2), v0: Math.abs(a[0] * 3 + a[2]) % 1 })); }
    for (const c of q.k || []) draw(at16(q.p, e, -r1 * .5), c, r1, e); };
  for (const q of kids) draw(foot, q, o.r * 1.02, o.dir, o.flare);
}

/* the roots a grown tree stands on: a rib comes down the trunk, bends out, thins and is under the ground within a stride. Where the ground falls away it goes on down, steeper and steeper, and is never seen to end: it stopped a metre below
   the foot, a six-sided bar cut off square, and on every slope the ends hung in the air (31 Dec 2026) */
function roots16(s, R, c, r, n, L, o) {
  const small = L < .2, N = small ? 4 : 7, seg = small ? 5 : 8;
  for (let i = 0; i < n; i++) { const a = (i + .7 * R()) / n * 6.2832, k = L * (.8 + .75 * R()), q = r * (.75 + .5 * R()), b = a + (R() - .5) * 1.1, wv = (R() - .5) * .5, deep = 1.5 + 1.3 * k, P = [];
    for (let j = 0; j <= N; j++) { const t = j / N, e = t * t * (3 - 2 * t) * .35 + t * .65, az = a + (b - a) * t + wv * Math.sin(t * 5), m = r * (.40 + .85 * Math.min(1, t * 2.2)) + 1.2 * k * e; P.push({ p: [c[0] + Math.cos(az) * m, c[1] * 0 + r * 1.7 * Math.pow(1 - t, 3.2) - q * .42 * sm16(.12, .5, t) - deep * t * t * t, c[2] + Math.sin(az) * m], r: q * (.50 - .40 * Math.pow(t, .8)) * (1 + .1 * Math.sin(t * 9 + i * 2)) }); }
    limb16(s, P, { seg, rep: o.rep ? Math.max(1, o.rep - 1) : 1, tile: o.tile || .5, sh: p => .5 + .5 * sm16(0, .5, p[1]), tip: o.tip, v0: R(), rf: small ? null : (x, t) => 1 + .09 * Math.sin(x * 3 + t * 6 + i) }); }
}

/* ---------- the trees ---------- */
/* Island palm. [S] a trunk of 60 to 120 cm with diamond scars; 50 to 100 arching fronds up to 4.5 m, about 200 leaflets a side of 20 to 30 cm, set in a V */
function palm16(s, st, l, sd) {
  const R = rng16(sd + 1), T = [.04, .55, 4.75, 8.6, 10.35][st], N = [[12, 32, 72, 124, 118], [9, 20, 42, 66, 62], [7, 13, 22, 34, 32]][l][st], L = [1.25, 2.3, 3.0, 3.5, 3.35][st], hw = [.17, .28, .36, .39, .38][st], r = [.1, .3, .38, .36, .34][st], seg = [[4, 5, 6, 6, 6], [3, 4, 4, 4, 4], [2, 3, 3, 3, 3]][l][st];
  const lean = [(R() - .5) * .3, (R() - .5) * .3], tp = t => [lean[0] * t * t + Math.sin(t * 2.4 + sd * 5) * .05, t * T, lean[1] * t * t];
  if (st) { /* it stands on a cone of its own roots, thick at the ground, and its girth remembers good and bad years */
    const hs = l === 2 ? [0, .7, .5 * T, T] : l ? [0, .3, .9, .4 * T, .7 * T, T] : [0, .16, .42, .85, .2 * T + .5, .34 * T + .4, .5 * T + .2, .64 * T, .78 * T, .9 * T, T], P = [];
    for (const h of hs) { const t = h / T; P.push({ p: tp(t), r: r * (1 + .36 * Math.pow(Math.max(0, 1 - h / .8), 2.2)) * (1 + (st > 2 ? .055 : .03) * Math.sin(h * 1.15 + sd * 7) + .025 * Math.sin(h * 2.7 + sd * 3)) }); } P[0].p[1] = -.8; if (!l && st > 1) roots16(s, rng16(sd + 73), [0, 0, 0], r * 1.12, 11, .14, { rep: 1, tile: .4 });
    limb16(s, P, { seg: l === 2 ? 6 : l ? 9 : 18, rep: 2, tile: .42, rf: l ? null : (a, t) => 1 + .018 * Math.sin(a * 3 + sd * 9 + t * 5) + .012 * Math.sin(a * 7 - t * 23) + (t > .8 ? .03 * Math.sin(a * 5 + t * 70) : 0), sh: p => (.5 + .5 * sm16(0, .5, p[1])) * (.5 + .5 * sm16(0, 2.4, T - p[1])) });
    /* the old leaf feet still on it: a shaggy knob under the crown */
    const b = tp(1), k = Math.min(1.1, T * .5); limb16(s, [{ p: [b[0], T - k, b[2]], r: r * 1.02 }, { p: [b[0], T - k * .45, b[2]], r: r * 1.5 }, { p: [b[0], T + .1, b[2]], r: r * 1.42 }, { p: [b[0], T + .42, b[2]], r: r * .5 }], { seg: l === 2 ? 5 : l ? 7 : 11, rep: 2, tile: .3, sh: .5, tip: [.7, .5] }); }
  const top = tp(1), mid = [top[0], T + .1, top[2]];
  for (let i = 0; i < N; i++) { const f = (i + .3) / N, az = i * 2.39996 + R() * .5, el = 1.5 - Math.pow(f, .8) * (st === 0 ? 1.25 : st < 3 ? 2.05 : 2.42) + (R() - .5) * .3, len = L * (f < .08 ? .72 : .84 + .3 * R()) * (1 - .1 * f), fall = (f < .08 ? .35 : 1.12 + .55 * Math.sin(f * 3.1)) * (el < 0 ? .55 : 1) * (.75 + .5 * R());
    frond16(s, 'palm', arch16(at16(mid, [Math.cos(az), .35 * (1 - f * 1.6), Math.sin(az)], r * .55), az, el, len, fall, seg, (R() - .5) * 1.1), hw * (.9 + .2 * R()), { lift: t => f < .08 ? 1.0 : (.62 - .75 * f) * (1 - .55 * t), s0: .3, s1: .52 + .48 * sm16(-.7, .9, el), n: aim16(az, Math.max(.2, el * .7)), w0: 0, ph: R(), dr: f > .88 ? .7 + .28 * R() : f > .72 && R() < .3 ? .45 + .3 * R() : R() * R() * .5 }); }
  /* last year's fronds hang dry against the trunk until a gale takes them */
  if (st > 1) for (let i = 0; i < [15, 8, 3][l]; i++) { const az = i * 2.1 + R(); frond16(s, 'palm', arch16(at16([top[0], T - .35, top[2]], [Math.cos(az), 0, Math.sin(az)], r * 1.1), az, -.45 - .3 * R(), L * (.6 + .2 * R()), .85, Math.max(2, seg - 2), (R() - .5) * 2), hw * .62, { lift: () => -.35, s0: .3, s1: .5, w: .5, ph: R(), dr: 1 }); }
}
/* its fruit: orange strings of dates on stout yellow stalks. A mesh of its own, so they can be picked (036) */
function dates16(s, T, sd) {
  const R = rng16(sd + 3); for (let i = 0; i < 6; i++) { const az = i / 6 * 6.28 + R() * .6, a = [Math.cos(az) * .42, T + .05, Math.sin(az) * .42], b = [Math.cos(az) * .95, T + .12, Math.sin(az) * .95], c = [Math.cos(az) * 1.15, T - .32, Math.sin(az) * 1.15]; tube82(s, path119(a, b, c, 4, .045, .03), { seg: 4, col: () => [.40, .25, .08] });
    for (let j = 0; j < 3; j++) { const sdv = [Math.cos(az + j * 1.05), 0, Math.sin(az + j * 1.05)]; card16(s, 'dates', c, [0, -1, 0], sdv, 1.2, { n: [Math.cos(az), .2, Math.sin(az)], s0: .55, s1: .85, w0: .12, w1: .3, ph: R(), dr: 0 }); } }
}
/* Island pine. [S] needles in threes, 15 to 28 cm, the long ones drooping; thick scaly bark; young ones narrow cones, old ones open and flat-topped */
function pine16(s, st, l, sd) {
  const R = rng16(sd + 11), Rc = rng16(sd * 3 + 12 + l), H = [.45, 3.1, 10, 10, 10][st], C = ['pine', 'pine', 'pine', 'pine2'];
  if (st === 0) { for (let i = 0; i < [7, 5, 3][l]; i++) { const az = i * 2.4 + R(), up = nrm82([Math.cos(az) * .45, 1, Math.sin(az) * .45]); card16(s, 'pine', [0, -.12, 0], up, side16(up, R() * 6), .62, { n: [up[0], .8, up[2]], s0: .4, s1: 1, w0: 0, w1: .6, ph: R(), dr: R() * .8 }); } return; }
  const g = st === 4 ? 1.1 : .4, lean = [(R() - .5) * g, (R() - .5) * g], tp = t => [lean[0] * t * t + Math.sin(t * 4 + sd * 9) * .07 * g, t * H * .955, lean[1] * t * t + Math.cos(t * 3 + sd * 7) * .07 * g];
  const r0 = [0, .055, .17, .27, .34][st], rr = t => r0 * (1 - t * .84) * (1 + .5 * Math.pow(Math.max(0, 1 - t * 12), 2)) + .012, bark = { rep: st === 1 ? 2 : 4, tile: st === 1 ? .3 : .62 };
  const from = [0, .12, .16, .44, .52][st], wh = [0, 8, 12, 10, 7][st], nb = [0, 4, 4, 4, 4][st], reach = [0, .6, 1.75, 1.85, 2.85][st], mid = [lean[0] * .6, H * (from + 1) * .52, lean[1] * .6], open = crown16(mid, reach * 1.1, H * (1 - from) * .6, .34);
  { const n = l === 2 ? 3 : l ? 6 : 12, P = []; for (let i = 0; i <= n; i++) { const t = i / n; P.push({ p: tp(t), r: rr(t) }); } P[0].p[1] = -1.4; P[0].r *= 1.12; /* it goes straight into the ground, a little wider at the foot: no roots to be seen. [S] pictures of old Canary pines on slopes (docs/research/SHORE-AND-WOOD-PLANTS.md); it stood on five bars like a stool (31 Dec 2026) */ limb16(s, P, Object.assign({ seg: l === 2 ? 5 : l ? 8 : 13, sh: p => (.55 + .45 * sm16(0, .5, p[1])) * (p[1] > H * from ? .78 : 1), rf: l ? null : (a, t) => 1 + .035 * Math.sin(a * 5 + t * 17) + .02 * Math.sin(a * 9 - t * 31) + .09 * Math.max(0, 1 - t * 9) * Math.sin(a * 4 + sd * 9) }, bark)); }
  const cs = [[0, .62, 1.2, 1.3, 1.4], [0, .8, 1.55, 1.75, 1.85], [0, 1.15, 2.3, 2.5, 2.7]][l][st];
  /* a spray lies along its limb like a hand, palm up; some stand, so the limb is thick from the side too */
  const spray = (p, d, out, w, ph, roll, big) => { const up = nrm82([d[0], d[1] + .16 + .3 * Rc(), d[2]]), H1 = cs * (big || 1) * (.8 + .4 * Rc()), a = open(at16(p, up, H1 * .6)); card16(s, C[Math.floor(Rc() * 4)], at16(p, up, -H1 * .3), up, side16(up, roll), H1, { n: nrm82([out[0] * .55 + up[0] * .25, .62, out[2] * .55 + up[2] * .25]), nk: .82, s0: a * .5, s1: a, w0: w, w1: Math.min(1, w + .35), ph, dr: Rc() * .92, droop: .05 + .1 * Rc(), seg: 1 }); };
  for (let w = 0; w < wh; w++) { const k = (w + .3 * R()) / wh, t = from + (1 - from) * k * .95, cone = st <= 2 ? 1.04 - Math.pow(k, 1.1) * .92 : st === 3 ? (.52 + .62 * Math.sin(Math.PI * (.18 + .62 * (1 - k)))) * (1 - .55 * Math.pow(k, 2.2)) : .55 + .52 * Math.sin(Math.PI * (.12 + .74 * (1 - k)));
    for (let b = 0; b < nb; b++) { const az = b / nb * 6.2832 + w * 1.37 + (R() - .5) * .9, L = reach * cone * (st > 2 ? .58 + .62 * R() : .78 + .4 * R()), rise = (st <= 2 ? .22 : st === 3 ? .16 + .3 * k : .12 + .3 * k) + (R() - .5) * .12, B = tp(t), M = [B[0] + Math.cos(az) * L * .55, B[1] + L * rise * .15, B[2] + Math.sin(az) * L * .55], E = [B[0] + Math.cos(az) * L, B[1] + L * rise + .14 * L, B[2] + Math.sin(az) * L], ph = R(), out = [Math.cos(az), 0, Math.sin(az)];
      if (l < 2 || st > 2) limb16(s, path119(B, M, E, l ? 2 : 3, Math.min(rr(t) * .7, .03 + L * .028), .012), Object.assign({ seg: l === 2 ? 3 : l ? 4 : 5, sh: .62, w0: 0, w1: .5, ph }, bark, { rep: 1, tile: .3 }));
      const spots = l === 2 ? [[.62, 1], [1, 2]] : l ? [[.5, 1], [.78, 1], [1, 2]] : st === 1 ? [[.7, 1], [1, 2]] : [[.36, 1], [.58, 1], [.8, 2], [1, 3]];
      for (const [u, m] of spots) { const p = bez119(B, M, E, u), d0 = nrm82(sub119(bez119(B, M, E, Math.min(1, u + .05)), bez119(B, M, E, Math.max(0, u - .05)))); for (let j = 0; j < m; j++) { const f = u > .95 ? (j - (m - 1) / 2) * .75 : (Rc() < .5 ? -1 : 1) * (.7 + .5 * Rc()), c = Math.cos(f), q = Math.sin(f), d = nrm82([d0[0] * c - d0[2] * q, d0[1] + (u < .95 ? .12 : 0), d0[2] * c + d0[0] * q]); spray(p, d, out, .5 * u, ph, (j + w + b) % 2 ? (Rc() - .5) * 1.1 : 1.57 + (Rc() - .5) * 1.1, u > .9 ? 1 : .84); } } } }
  const top = tp(1); for (let i = 0; i < [[0, 5, 7, 9, 7], [0, 3, 4, 5, 4], [0, 2, 2, 3, 3]][l][st]; i++) { const a = i * 2.4, k = st > 2 ? .3 : .06; spray([top[0] + Math.cos(a) * k, top[1] - .2 * (i % 4), top[2] + Math.sin(a) * k], nrm82([Math.cos(a) * (st > 2 ? .8 : .45), .8, Math.sin(a) * (st > 2 ? .8 : .45)]), [Math.cos(a) * .6, .8, Math.sin(a) * .6], .45, R(), R() * 6.28, 1); }
  /* it sprouts again straight from the burnt bark: [S] the one pine here that does */
  if (st > 2 && l < 2) for (let i = 0; i < 4; i++) { const t = .1 + R() * .28, a = R() * 6.28, B = tp(t); spray([B[0] + Math.cos(a) * rr(t), B[1], B[2] + Math.sin(a) * rr(t)], nrm82([Math.cos(a), .4, Math.sin(a)]), [Math.cos(a), .2, Math.sin(a)], .2, R(), R() * 6.28, .42); }
}
/* Dragon tree. [S] a rosette, then one stem, then forks; sword leaves to 60 cm and 4 wide, only at the ends; bark grey, ringed by leaf scars */
function dragon16(s, st, l, sd) {
  const R = rng16(sd + 21), leaves = (p, d, sz, open, dead, m) => { const n = m || [[13, 8, 5], [6, 4, 3]][st > 2 ? 1 : 0][l], ph = R(); for (let i = 0; i < n; i++) { const az = i / n * 6.2832 + R() * .5, t = i % 3 === 2 && n > 3 ? .3 : i % 2 ? .8 : 1.15, a = side16(d, az), up = nrm82([d[0] * Math.cos(t) + a[0] * Math.sin(t), d[1] * Math.cos(t) + a[1] * Math.sin(t) + .1, d[2] * Math.cos(t) + a[2] * Math.sin(t)]), sv = nrm82(cross82(up, d)), N = nrm82([d[0] * .5 + up[0] * .3, d[1] * .5 + .5, d[2] * .5 + up[2] * .3]); card16(s, dead && i % 3 === 1 ? 'swordD' : 'sword', at16(p, d, -.03), up, sv, sz * (.9 + .25 * R()), { n: N, nk: .6, s0: open * .45, s1: open, w0: 0, w1: .8, ph, dr: R() * .9, fold: l || st > 2 ? 0 : .22, seg: 1 }); } };
  if (st === 0) { leaves([0, .02, 0], U16, .78, 1); return; }
  if (st === 1) { limb16(s, [{ p: [0, -.5, 0], r: .15 }, { p: [0, .25, 0], r: .1 }, { p: [.02, 1.22, 0], r: .085 }], { seg: [9, 6, 4][l], rep: 1, tile: .4, sh: p => .6 + .4 * sm16(0, .3, p[1]) }); leaves([.02, 1.22, 0], U16, .8, 1, 1); return; }
  const H = [0, 0, 3.4, 5.2, 8.2][st], N = [0, 0, 9, 42, 74][st], fork = [0, 0, 1.75, 1.9, 2.5][st], W = [0, 0, .95, 2.15, 3.55][st], r = [0, 0, .16, .36, .62][st], sz = [0, 0, .7, .5, .47][st] * (l === 2 && st > 2 ? 1.75 : l ? 1.25 : 1), ends = [], leaf = .34;
  /* the ends stand on a dome, evenly but not in rows */
  for (let i = 0; i < N; i++) { const q = Math.sqrt((i + .5) / N), az = i * 2.39996 + R() * .35, y = H - leaf - (H - fork) * (st === 2 ? .22 : .36) * Math.pow(q, 2.2) - R() * .02 * H; ends.push([Math.cos(az) * W * q * (.92 + .14 * R()), y, Math.sin(az) * W * q * (.92 + .14 * R())]); }
  const foot = [0, fork, 0], b = { rep: 2, tile: .5, sh: p => .58 + .27 * sm16(fork, H, p[1]) }, k5 = 5 + Math.floor(sd * 3), root = (a, t) => 1 + (.05 + .1 * (1 - t)) * Math.sin(a * k5 + sd * 9 + t * 2.2 + .6 * Math.sin(a * 2)) + .045 * Math.sin(a * 11 + t * 6) + .03 * Math.sin(a * 17 - t * 9);
  if (!l) roots16(s, rng16(sd + 72), [0, 0, 0], r * 1.1, st === 4 ? 7 : 5, [0, 0, .3, .55, .8][st], { rep: 3, tile: .55 });
  limb16(s, [{ p: [0, -.8, 0], r: r * 1.75 }, { p: [0, .05, 0], r: r * 1.36 }, { p: [.01, .1 + r * .9, .01], r: r * 1.08 }, { p: [.02, fork * .55, .02], r: r * .97 }, { p: [0, fork - r * 1.05, 0], r: r * .97 }, { p: [0, fork - r * .4, 0], r: r * 1.0 }, { p: [0, fork, 0], r: r * .9 }, { p: [0, fork + r * .34, 0], r: r * .62 }, { p: [0, fork + r * .55, 0], r: r * .12 }], { seg: [26, 11, 6][l], rep: 5, tile: .55, sh: p => (.55 + .45 * sm16(0, .5, p[1])) * (.6 + .4 * sm16(fork * 1.05, fork * .4, p[1])), rf: l === 2 ? null : root });
  forks16(s, ends, [0, fork - r * .85, 0], st === 2 ? [3] : st === 3 ? [16, 6] : [26, 10, 5], { pull: st === 2 ? [[.55, .5]] : st === 3 ? [[.72, .72], [.6, .5]] : [[.78, .8], [.68, .66], [.55, .42]], r: r * .78, seg: [7, 5, 4][l], n: l ? 2 : 4, n1: l ? 1 : 2, sag: .4, flare: 2.1, bark: b, min: l === 2 ? r * .2 : undefined });
  const open = p => .5 + .5 * sm16(.3, .95, Math.hypot(p[0], p[2]) / W * .8 + (p[1] - fork) / (H - fork) * .5);
  /* each bough ends in a handful of rosettes, close together: from the side they make one deep roof, from below a net of grey arms */
  const each = st === 2 ? 1 : [st === 4 ? 4 : 3, 2, 1][l], gap = W / Math.sqrt(N) * .62;
  ends.forEach((e, i) => { for (let j = 0; j < each; j++) { const a = j / each * 6.28 + R() * 1.2, k = each > 1 ? gap * (.55 + .45 * R()) : 0, p = [e[0] + Math.cos(a) * k, e[1] - k * .18 + (R() - .4) * .14, e[2] + Math.sin(a) * k], o = nrm82([p[0] / W * .8 + Math.cos(a) * .25, 1, p[2] / W * .8 + Math.sin(a) * .25]); if (l === 0 && j) limb16(s, [{ p: at16(e, o, -.22), r: .034 }, { p, r: .026 }], { seg: 3, rep: 1, tile: .3, sh: .6 }); leaves(p, o, sz, open(p), (i + j) % 4 === 0); }
    /* [S] a pale spray of flowers, then orange fruit, on some of the ends of a grown tree */
    if (st > 2 && l < 2 && i % 7 === 3) { const up = nrm82([e[0] / W * .5, 1, e[2] / W * .5]); card16(s, 'panic', at16(e, up, .05), up, side16(up, R() * 6), .5, { n: up, s0: .7, s1: 1, w0: 0, w1: .6, ph: R(), dr: .3 }); } });
}
/* a crown on limbs: laurel, fig, olive, almond. ends of the limbs carry puffs of sprays */
function crownTree16(s, o, l) {
  const R = rng16(o.sd + 31), Rc = rng16(o.sd * 5 + 32 + l), { H, r, fork, W } = o, mid = [0, fork + (H - fork) * (o.my ?? .45), 0], open = crown16(mid, W * 1.02, (H - fork) * .62, o.dark ?? .34), P = [], np = o.puffs, pr = o.pr;
  for (let i = 0; i < np; i++) { const f = (i + .5) / np, y = 1 - f * (o.low ?? 1.4), q = Math.sqrt(Math.max(0, 1 - y * y)), az = i * 2.39996 + o.sd * 7 + R() * .6, k = .72 + .42 * R(); P.push([Math.cos(az) * q * (W - pr * .72) * k, mid[1] + y * ((H - fork) * .56 - pr * .55) * k, Math.sin(az) * q * (W - pr * .72) * k, .84 + .36 * R(), R()]); }
  const tilt = [(R() - .5) * .26 * W, (R() - .5) * .26 * W], bk = { rep: 2, tile: o.tile || .5 }, stems = o.stems || 1, wob = r * (o.gnarl ?? .8), T0 = [];
  for (let j = 0; j < stems; j++) { const a = j / stems * 6.28 + o.sd * 3, k = stems > 1 ? 1 : 0, e = k ? [Math.cos(a) * W * .2, fork * (1 + .13 * j), Math.sin(a) * W * .2] : [tilt[0] * .5, fork, tilt[1] * .5], b0 = [Math.cos(a) * r * 1.1 * k, 0, Math.sin(a) * r * 1.1 * k], rr = r * (k ? .74 - .08 * j : 1), m = [(b0[0] + e[0]) * .5 + (R() - .5) * wob, fork * .55, (b0[2] + e[2]) * .5 + (R() - .5) * wob], d = nrm82(sub119(e, m));
    if (!l && fork > .9) roots16(s, rng16(o.sd + 73 + j), b0, rr * 1.15, stems > 1 ? 4 : 6, .35 + r * 1.7, { rep: 2, tile: o.tile || .5 });
    limb16(s, [{ p: at16(b0, U16, -.8), r: rr * 1.8 }, { p: at16(b0, U16, .02), r: rr * 1.45 }, { p: at16(b0, U16, .18 + r * .9), r: rr * 1.12 }, { p: m, r: rr }, { p: e, r: rr * .95 }, { p: at16(e, d, rr * .8), r: rr * .55 }], { seg: [o.seg || 12, 7, 5][l], rep: o.rep || 4, tile: o.tile || .5, sh: p => (.5 + .5 * sm16(0, .5, p[1])) * (.6 + .4 * sm16(fork * 1.1, fork * .3, p[1])), rf: l ? null : o.rf }); T0.push({ e, d, rr, P: [] }); }
  /* every trunk forks and forks again, and carries the share of the crown that is nearest to it */
  for (const p of P) { let b = null, bd = 1e9; for (const t of T0) { const q = Math.hypot(p[0] - t.e[0] * 2.2, p[2] - t.e[2] * 2.2) + t.P.length * W * .06; if (q < bd) { bd = q; b = t; } } b.P.push(p); }
  for (const t of T0) { const m = t.P.length; if (m) forks16(s, t.P, at16(t.e, t.d, -t.rr * .4), m > 12 ? [8, 3] : m > 6 ? [5, 2] : m > 3 ? [3] : [], { pull: m > 6 ? [[.68, .7], [.4, .46]] : [[.5, .55]], r: t.rr * .9, dir: t.d, seg: [7, 5, 3][l], n: l ? 2 : 4, n1: l ? 2 : 4, sag: o.arch ?? .34, flare: 1.35, min: l === 2 ? r * .2 : undefined, bark: Object.assign({ sh: q => .32 + .35 * open(q), rf: l ? null : (a, u) => 1 + .07 * Math.sin(a * 2 + u * 8) }, bk) }); }
  const n = o.n[l], cs = o.cs[l]; for (const p of P) puff16(s, Rc, p, pr * p[3], Math.max(2, Math.round(n / np * p[3])), cs, o.cells, { mid, open, w: .5, ph: p[4], rise: o.rise ?? .3, low: o.plow ?? 1.62, sq: o.sq ?? .82, droop: o.droop || 0, fold: l ? 0 : o.fold ?? .18, dep: o.dep ?? .1 });
  /* the heart of the crown, in its own shade, so you do not see through a dense tree */
  if (o.heart) for (let i = 0; i < o.heart[l]; i++) { const a = i * 2.39996, y = 1 - (i + .5) / o.heart[l] * 1.7, q = Math.sqrt(Math.max(0, 1 - y * y)), up = nrm82([Math.cos(a) * q, y + .5, Math.sin(a) * q]); card16(s, o.cells[0], [mid[0] + Math.cos(a) * q * W * .2, mid[1] + y * (H - fork) * .12, mid[2] + Math.sin(a) * q * W * .2], up, side16(up, Rc() * 6.28), cs * 1.15, { n: up, s0: .22, s1: .42, w0: .4, w1: .6, ph: Rc(), dr: Rc() * .9 }); }
  if (o.more) o.more(P, R, open, mid);
}
/* the shoots a laurel sends up round its own foot (1 Jan 2027; docs/research/SHORE-AND-WOOD-PLANTS.md, "Laurel bark and shoots"): straight, thumb thick, brown, uneven in height, most on one side, a few leaves near the top */
function shoots16(s, l, sd, st) {
  const R = rng16(sd * 9 + 21), n = l ? 6 : st > 3 ? 17 : 12, side = R() * 6.283;
  for (let i = 0; i < n; i++) { const a = side + (R() + R() - 1) * 2.6, d = .42 + .50 * R() + (st > 3 ? .12 : 0), h = .55 + 1.9 * R() * R() + .25 * R(), r = .008 + .007 * h, ox = Math.cos(a), oz = Math.sin(a), lean = .05 + .16 * R(), b = [ox * d, -.25, oz * d], m = [ox * (d + lean * .35) + (R() - .5) * .07, h * .5, oz * (d + lean * .35) + (R() - .5) * .07], e = [ox * (d + lean) + (R() - .5) * .12, h, oz * (d + lean) + (R() - .5) * .12], ph = R();
    limb16(s, path119(b, m, e, l ? 2 : 3, r, r * .35), { seg: l ? 3 : 4, rep: 1, tile: .5, sh: p => .38 + .42 * sm16(0, 1.4, p[1]), tip: [.62, .95], w0: 0, w1: .5, ph });
    for (let j = 0, k = l ? 2 : 3; j < k; j++) { const t = 1 - j * .22, q = bez119(b, m, e, Math.min(1, t)), c = a + j * 2.2 + R(), up = nrm82([Math.cos(c) * .75, .8 - j * .25, Math.sin(c) * .75]); card16(s, 'laurel', q, up, side16(up, R() * 6.28), (l ? .62 : .46) * (.75 + .5 * R()), { n: up, nk: .6, s0: .45, s1: .85, w0: .3, w1: .7, ph, dr: R() }); } }
}
/* Laurel. [S] dense broad crown, leathery leaves dark above, ash-grey bark with moss and lichen. The big ones stand on two or three trunks */
function laurel16(s, st, l, sd) {
  const H = [1.5, 2.8, 5.2, 7, 9][st];
  if (st === 0) { for (let i = 0; i < [6, 4, 3][l]; i++) { const a = i * 2.4, up = nrm82([Math.cos(a) * .4, 1, Math.sin(a) * .4]); card16(s, 'laurel', [0, i * .07, 0], up, side16(up, a), 1.35, { n: [up[0], .7, up[2]], s0: .5, s1: 1, w1: .6, ph: i * .37, dr: i * .13 }); } return; }
  crownTree16(s, { sd, H, r: [0, .06, .12, .19, .27][st], fork: [0, .5, 1.5, 2.3, 2.9][st], W: [0, .85, 1.75, 2.75, 3.7][st], puffs: [0, 5, 10, 17, 22][st], pr: [0, .62, .92, 1.12, 1.34][st], n: [[0, 40, 150, 340, 420][st], [0, 20, 70, 150, 190][st], [0, 9, 30, 64, 80][st]], heart: [[0, 4, 8, 14, 18][st], [0, 3, 6, 9, 12][st], [0, 2, 3, 6, 8][st]], cs: [[0, .8, .85, .9, .98][st], [0, 1.05, 1.2, 1.35, 1.45][st], [0, 1.4, 1.75, 2.0, 2.2][st]], cells: ['laurel'], stems: st > 2 ? 2 + (sd > .5 ? 1 : 0) : 1, tile: .5, rf: (a, t) => 1 + .1 * Math.sin(a * 4 + t * 6 + sd * 9) * (1 - t),
    /* grey-green threads of lichen hang from the limbs, where the trade-wind cloud wets them */
    more: st > 2 && l < 2 ? (P, R2, open, mid) => { shoots16(s, l, sd, st); const R = rng16(sd + 8), n = l ? 6 : 15; for (let i = 0; i < n; i++) { const p = P[(i * 5 + 2) % P.length], k = .5 + .42 * R(), q = [p[0] * k, mid[1] + (p[1] - mid[1]) * k - .12, p[2] * k], a = R() * 6.28; card16(s, 'beard', q, [0, -1, 0], [Math.cos(a), 0, Math.sin(a)], (l ? .95 : .7) * (.7 + .6 * R()), { n: [q[0], .4, q[2]], nk: .7, s0: .45, s1: .7, w0: .1, w1: .8, ph: R(), dr: R() * .6 }); } } : null }, l);
}
/* Fig. [S] smooth pale bark, broad lobed leaves, bare in winter: a wide low tree on crooked grey limbs */
function fig16(s, H, W, l, sd, o) {
  o = o || {}; const bare = o.bare;
  crownTree16(s, { sd, H, r: H * .046, fork: H * .22, W, puffs: H < 1.2 ? 3 : H < 2.2 ? 6 : 10, pr: W * .4, n: H < 1.2 ? [14, 8, 5] : H < 2.2 ? [70, 32, 15] : [210, 90, 38], cs: [H * .23, H * .34, H * .5], cells: [bare ? 'figB' : 'fig'], tile: .6, gnarl: 2.4, arch: .2, rise: .45, low: 1.18, my: .5, dark: bare ? .7 : .32, stems: H > 2 ? 2 : 1, bareFar: 1,
    more: o.fruit && l < 2 ? P => { const R = rng16(sd + 5); for (const p of P) for (let i = 0; i < 3; i++) { const a = R() * 6.28, c = [p[0] + Math.cos(a) * W * .3, p[1] - W * .06 + R() * W * .2, p[2] + Math.sin(a) * W * .3], ripe = R() > .45; lump82(s, { x: c[0], y: c[1], z: c[2], rx: H * .011, ry: H * .015, rz: H * .011, seg: 6, ring: 4, seed: i, col: (q, n) => mix82(ripe ? [.06, .02, .05] : [.13, .2, .05], ripe ? [.16, .06, .13] : [.26, .36, .1], n[1] * .5 + .5) }); } } : null }, l);
}
/* Olive. [S] narrow leaves silver beneath, a gnarled hollow-sided trunk */
function olive16(s, st, l, sd) {
  const H = [.8, 1.6, 2.6, 3.2, 4][st]; crownTree16(s, { sd, H, r: H * [.03, .04, .055, .068, .085][st], fork: H * .32, W: H * .43, puffs: [2, 4, 7, 9, 11][st], pr: H * .19, n: [[16, 40, 110, 170, 200][st], [9, 20, 48, 74, 86][st], [5, 10, 20, 30, 36][st]], cs: [H * .2, H * .29, H * .42], cells: ['olive'], tile: .42, seg: 16, gnarl: 1.8, dark: .5, droop: .14, rf: (a, t) => 1 + .2 * Math.sin(a * 3 + t * 5 + sd * 6) + .09 * Math.sin(a * 7 - t * 9) + .04 * Math.sin(a * 11 + t * 14),
    more: st > 2 && l === 0 ? P => { const R = rng16(sd + 6); for (const p of P) for (let i = 0; i < 4; i++) { const a = R() * 6.28; lump82(s, { x: p[0] + Math.cos(a) * H * .13, y: p[1] - H * .05 + R() * H * .1, z: p[2] + Math.sin(a) * H * .13, rx: .018, ry: .026, rz: .018, seg: 5, ring: 3, seed: i, col: (q, n) => mix82([.035, .03, .03], [.13, .15, .05], n[1] * .5 + .5) }); } } : null }, l);
}
/* Almond. The blossom comes on bare wood at the end of winter, before the leaves */
function almond16(s, l, sd, bloom) { crownTree16(s, { sd, H: 4, r: .14, fork: 1.05, W: 1.7, puffs: 10, pr: .72, n: bloom ? [130, 60, 28] : [180, 78, 32], cs: [.82, 1.15, 1.7], cells: [bloom ? 'almondF' : 'almond'], tile: .4, gnarl: 1.4, dark: bloom ? .75 : .34, droop: bloom ? 0 : .16, rise: .45, bareFar: bloom }, l); }
/* Tree heath. [S] needle leaves in whorls, white bells late winter into spring; many stems from one foot, crown a mass of upright plumes */
function heath16(s, st, l, sd) {
  const R = rng16(sd + 41), Rc = rng16(sd * 7 + 42 + l), H = [.7, 1.6, 3.2, 4.4, 6.2][st], W = [.32, .62, 1.15, 1.55, 2.05][st], r = [.02, .035, .055, .085, .14][st], stems = [1, 3, 5, 6, 5][st], n = [[9, 34, 110, 190, 240], [6, 16, 46, 80, 100], [4, 8, 18, 30, 38]][l][st], cs = [[.55, .72, .95, 1.1, 1.3], [.7, 1, 1.4, 1.65, 1.95], [.8, 1.35, 2.1, 2.5, 3]][l][st], low = [.12, .3, .8, 1.4, 2.5][st], mid = [0, (H + low) * .5, 0], open = crown16(mid, W * 1.05, (H - low) * .58, .32), E = [];
  for (let i = 0; i < stems; i++) { const a = i / stems * 6.28 + R() * .7 + sd * 5, k = (i === 0 ? .15 : .5 + .25 * R()) * W, e = [Math.cos(a) * k, H * (.6 + .16 * R()), Math.sin(a) * k], b = [Math.cos(a) * r * 1.6, -.45, Math.sin(a) * r * 1.6], m = [b[0] + (e[0] - b[0]) * .35 + (R() - .5) * W * .2, H * .32, b[2] + (e[2] - b[2]) * .35 + (R() - .5) * W * .2], ph = R(); E.push([b, m, e, ph]); /* a young heath keeps its stems far away too, or its crown hangs in the air */ limb16(s, path119(b, m, e, [6, 3, 2][l], r * (i ? .8 : 1), r * .25), { seg: [7, 5, 3][l], rep: 2, tile: .34, sh: p => (.5 + .5 * sm16(0, .5, p[1])) * (.5 + .35 * open(p)), w0: 0, w1: .35, ph }); }
  for (let i = 0; i < n; i++) { const S1 = E[i % stems], f = Math.pow(Rc(), .72), B = bez119(S1[0], S1[1], S1[2], .3 + .7 * f), a = i * 2.39996 + Rc(), y = low + (H - low) * (.02 + .8 * f), q = Math.sin(Math.PI * (.16 + .74 * (1 - (y - low) / (H - low)))) * W * (.55 + .45 * Rc()) * (1 + .22 * Math.sin(a * 3 + sd * 9 + f * 4)), root = [B[0] * .35 + Math.cos(a) * q * .72, y, B[2] * .35 + Math.sin(a) * q * .72], out = [Math.cos(a), 0, Math.sin(a)], up = nrm82([out[0] * (.95 - .55 * f), 1, out[2] * (.95 - .55 * f)]), H1 = Math.min(cs * (.8 + .4 * Rc()), (H - y) * 1.15 + .2), tip = at16(root, up, H1 * .8), o = open(tip); card16(s, 'heath', root, up, side16(up, Rc() * 6.28), H1, { n: nrm82([out[0] * .8, .5, out[2] * .8]), nk: .85, s0: o * .42, s1: o, w0: .3 + .3 * f, w1: 1, ph: S1[3], dr: Rc() * .92, fold: l ? 0 : .15 }); }
}
/* Sabina juniper. Built leaning to +x; 036 turns it so it leans away from the north-east trade wind. [S] twisted fibrous trunk, dark scale leaves, crown swept by the wind */
function sabina16(s, st, l, sd) {
  const R = rng16(sd + 51), Rc = rng16(sd * 7 + 52 + l), H = [.7, 1.5, 2.4, 3.6, 4.4][st], X = [.3, .8, 1.5, 2.5, 3.4][st], r = [.025, .06, .11, .18, .27][st], old = st > 2 ? 1 : 0;
  const P = [[-X * .04, st > 1 ? -.6 : -.2, 0], [X * .1, H * .22, (R() - .5) * .16 * H], [X * .42, H * .5, (R() - .5) * .2 * H], [X * .78, H * .74, (R() - .5) * .12 * H]], tp = t => { const a = bez119(P[0], P[1], P[2], Math.min(1, t * 1.5)), b = bez119(P[1], P[2], P[3], Math.max(0, t * 1.5 - .5)); return mix82(a, b, sm16(.15, .85, t)); };
  const tr = [], nt = [9, 5, 3][l]; for (let i = 0; i <= nt; i++) { const t = i / nt; tr.push({ p: tp(t), r: r * (1 - .72 * t) * (1 + .5 * Math.pow(Math.max(0, 1 - t * 6), 2)) }); } limb16(s, tr, { seg: [12, 7, 4][l], rep: 4, tile: .5, sh: p => .5 + .5 * sm16(0, .5, p[1]), rf: l ? null : (a, t) => 1 + .16 * Math.sin(a * 3 + t * 8 + sd * 6) + .06 * Math.sin(a * 7 + t * 13) });
  const pads = [2, 5, 9, 15, 19][st], n = [[4, 7, 9, 13, 14], [3, 4, 5, 6, 6], [2, 2, 2, 3, 3]][l][st], cs = [[.38, .5, .62, .8, .9], [.46, .7, .9, 1.15, 1.3], [.55, .95, 1.3, 1.7, 1.95]][l][st], mid = [X * .6, H * .72, 0];
  for (let i = 0; i < pads; i++) { const t = .3 + .68 * (i + .5) / pads, B = tp(t), sd2 = (i % 2 ? 1 : -1) * (.2 + .8 * R()), L = X * (.24 + .26 * R()) * (1.15 - .5 * t), E = [B[0] + L * (.75 + .4 * R()), Math.min(H * .97, B[1] + H * (.1 + .16 * R()) * (1.1 - .4 * t)), B[2] + sd2 * H * .3 * (1.05 - .4 * t)], ph = R(), pr = H * (.15 + .07 * R()), top = sm16(.35, 1, E[1] / H);
    if (l < 2) limb16(s, path119(B, [B[0] + L * .45, B[1] + (E[1] - B[1]) * .75, B[2] + (E[2] - B[2]) * .4], E, l ? 2 : 4, r * (.42 - .22 * t), .012), { seg: l ? 4 : 5, rep: 2, tile: .4, sh: .55, w1: .4, ph });
    for (let j = 0; j < n; j++) { const a = j * 2.39996 + Rc(), q = Math.sqrt((j + .5) / n), c = [E[0] + Math.cos(a) * pr * q * 1.3 - pr * .3, E[1] + (Rc() - .35) * pr * .34, E[2] + Math.sin(a) * pr * q], up = nrm82([.85 + Math.cos(a) * .3, .34 + .35 * Rc() + .5 * (1 - q), Math.sin(a) * .55]), o = (.42 + .58 * top) * (.68 + .32 * q); card16(s, Rc() < .5 ? 'sabina' : 'sabina2', at16(c, up, -cs * .3), up, side16(up, (Rc() - .5) * 1.7 + 1.57), cs * (.8 + .4 * Rc()), { n: nrm82([Math.cos(a) * q * .5 + .1, .95, Math.sin(a) * q * .5]), nk: .82, s0: o * .55, s1: o, w0: .3, w1: .8, ph, dr: Rc() * .92, droop: .08 }); }
    /* foliage under the pad is thin and dark */
    if (l < 2) { const up = nrm82([.9, .05, sd2 * .3]); card16(s, 'sabina2', at16(E, up, -cs * .5), up, side16(up, 1.57), cs * 1.1, { n: [0, -.6, .2], nk: .5, s0: .25, s1: .4, w0: .3, w1: .6, ph, dr: Rc() * .9 }); } }
  /* dead wood on the windward side, bleached */
  if (old && l < 2) for (let i = 0; i < 4; i++) { const t = .22 + .13 * i, B = tp(t), a = [-.5 - .3 * R(), .55 + .3 * R(), (R() - .5) * 1.2], E = at16(B, a, H * (.1 + .08 * R())); limb16(s, path119(B, at16(B, a, H * .05), E, 2, r * .22, .008), { seg: 4, rep: 1, tile: .4, sh: .9, tip: [1, 1] }); card16(s, 'twig', E, nrm82(a), side16(nrm82(a), R() * 6), H * .2, { n: [-.4, .7, 0], s0: .8, s1: .9, dr: .95, ph: R() }); }
}

/* ---------- the shrubs and herbs ---------- */
/* Cardon, Euphorbia canariensis: a spurge, not a cactus. [S] many upright arms from one woody foot, up to 150 and more, 5 to 8 cm thick, four edges and now and
   then five or six, slightly twisted; pairs of dark spines 5 to 14 mm along the edges; no leaves (docs/PLANTS.md, "The cardon, looked at again").
   Jessie, 28 Dec 2026: "fix the cardon". It was a brush of five-sided pipes in one green. From the photograph in docs/island/refs/07-cardon-scrub.jpg: four broad
   hollow faces, blunt ends, arms that spring off halfway up and turn to the sky, grey-green where they are old and yellow where they are new, the dead ones rust-brown
   and leaning, and spines you only see when you are near. The arms and spines are now close to life size [G: spines a fifth longer] */
function spines16(s, R, rows, out, sc, all, R1, st) {
  const c = CELL16.spine, x0 = c[0] + 64, bot = c[1] + c[3] - 1, W = .017 * sc, tl = .13, less = (S.quality ?? 1) === 0; st = st || 1;
  for (let k = 0; k < rows[0].length - 1; k += st) { const m = rows[2][k][1], f = m[0] * out[0] + m[2] * out[1]; if (f < (all ? -2 : less ? .4 : -.05)) continue;
    for (let j = 1; j < rows.length - 1; j++) { const A = rows[j][k], B = rows[j + 1][k], L = Math.hypot(...sub119(B[0], A[0])); if (L < .02) continue; const ax = nrm82(sub119(B[0], A[0])), n = Math.max(1, Math.round(L / tl)), top = j === rows.length - 2;
      for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, p = mix82(A[0], B[0], a), q = mix82(A[0], B[0], b), d = nrm82(mix82(A[1], B[1], (a + b) / 2)), y = (p[1] + q[1]) / 2; if (y < .1 || all === 2 && y < R1) continue;
        const T = cross82(ax, d), sh = A[2] + (B[2] - A[2]) * a, cut = Math.min(1, L / n / tl), dr = R() * .9;
        for (const g of [-1, 1]) { const w = nrm82([d[0] * .68 + T[0] * g * .73, d[1] * .68 + T[1] * g * .73, d[2] * .68 + T[2] * g * .73]), N = [d[0] - T[0] * g * .8, d[1] - T[1] * g * .8, d[2] - T[2] * g * .8], P = at16(p, d, -.0012), Q = at16(q, d, -.0012), P1 = at16(P, w, W), Q1 = at16(Q, w, W * (top ? .7 : 1)), u = x0 + g * 63, v0 = bot, v1 = bot - 255 * cut;
          for (const e of [[P, x0, v0], [P1, u, v0], [Q1, u, v1], [P, x0, v0], [Q1, u, v1], [Q, x0, v1]]) corner16(s, e[0], N, 0, e[1], e[2], sh, dr, 1, 0); } } } }
}
function cardon16(s, st, l, sd) {
  const R = rng16(sd + 61), Rs = rng16(sd * 3 + 62), H = [.5, 1, 1.7, 2.4, 3.1][st], W = [.16, .36, .8, 1.2, 1.6][st], N = Math.round([5, 16, 44, 76, 104][st] * [1, .74, .42][l]), sr = [.030, .032, .033, .034, .035][st] * (l === 2 ? 1.75 : l ? 1.18 : 1);
  /* one arm along a path of points; young 0..1 is how new its foot is; the end is blunt */
  const arm = (path, r0, young, sh, out, all, y1, dead, plain) => {
    const n = path.length, e = path[n - 1], d = nrm82(sub119(e, path[n - 2])), P = path.map((p, i) => ({ p, r: r0 * (dead ? .7 + .3 * R() : i ? .96 + .08 * R() : .8) }));
    if (!dead && l < 2) { P[n - 1] = { p: at16(e, d, -r0 * 1.5), r: r0 * .97 }; P.push({ p: at16(e, d, -r0 * .5), r: r0 * .74 }, { p: e, r: r0 * .26 }); }
    const five = !l && R() < .1, c = five ? 5 : 4, half = l || plain ? 1 : 2, mid = five ? .7 : .6;
    const row = limb16(s, P, { seg: c * half, rep: five ? 1.25 : 1, tile: .5, sh, tip: dead ? [0, 0] : [.14 + .86 * young, 1], v0: R(), roll: R() * 6.28, tw: (R() - .5) * .9, cap: 1, rf: half < 2 ? null : a => mid + (1 - mid) * Math.abs(Math.cos(a * c / 2)) });
    if (!l && !dead) spines16(s, Rs, row, out, r0 / .034, all, y1, half);
  };
  for (let i = 0; i < N; i++) {
    const q = Math.sqrt((i + .2) / N), a = i * 2.39996 + (R() - .5) * .7, ca = Math.cos(a), sa = Math.sin(a), h = H * (1 - .34 * q * q) * (.62 + .38 * Math.sqrt(R())), x = q * W * (.9 + .2 * R()), dead = st > 1 && Rs() < .08, bend = R() * 6.28, bw = .035 * H * (.4 + R()), lean = dead ? .1 + .3 * R() : 0, la = R() * 6.28, top = dead ? h * (.35 + .5 * R()) : h;
    /* up out of the foot in one long curve, then straight to the light, never quite plumb */
    const at = t => { const y = -.08 + (top + .08) * t, k = Math.min(1, Math.max(0, y) / (.1 * H + .3 * x)), g = x * (.7 + .3 * Math.sin(k * 1.5708)), b = bw * Math.sin(t * 4.2 + bend) * t; return [ca * g - sa * b + Math.cos(la) * lean * y, y, sa * g + ca * b + Math.sin(la) * lean * y]; };
    const dark = .16 + .84 * sm16(.2, .92, q), sh = p => (.22 + .78 * sm16(0, .5, p[1] / H)) * (dark + (1 - dark) * sm16(.42, .86, p[1] / H));
    arm((l === 2 ? [0, .22, 1] : l ? [0, .12, .3, .66, 1] : q < .42 ? [0, .12, .34, .66, 1] : [0, .08, .18, .34, .56, .78, 1]).map(at), sr * (.9 + .2 * R()), 0, sh, [ca, sa], q < .12 ? 1 : q < .5 ? 2 : 0, h * .6, dead, q < .42);
    /* [photograph] about every second arm has thrown another from its side: a narrow joint, out, and up again. Short ones are this year's */
    if (st > 1 && !dead && l < 2 && Rs() < (l ? .3 : .5)) for (let j = Rs() < .3 ? 2 : 1; j; j--) {
      const t0 = .18 + .5 * R(), p = at(t0), b = a + (R() - .5) * (1.2 + 3 * (1 - q)), g = (d, y) => [p[0] + Math.cos(b) * d, p[1] + y, p[2] + Math.sin(b) * d], o = sr * (2.6 + 2.4 * R()), L = Math.max(.14, (h - p[1]) * (.2 + .85 * R() * R())), yo = L < .5 ? .55 + .3 * R() : .3;
      arm(l ? [g(0, -.02), g(o, o * .7), g(o * 1.15, L)] : [g(0, -.03), g(o * .55, o * .12), g(o * .94, o * .75), g(o * 1.08, Math.max(o * 1.7, L * .5)), g(o * 1.12, Math.max(o * 2.4, L))], sr * (.8 + .16 * R()), yo, sh, [Math.cos(b), Math.sin(b)], q < .4 ? 2 : 0, h * .5); }
  }
  /* new arms at the rim leave the foot low, lie along the ground and turn up beyond the others; and what died years ago lies round it */
  if (st > 1 && l < 2) {
    for (let i = 0; i < N * (l ? .14 : .2); i++) { const a = R() * 6.28, x = W * (.9 + .24 * R()), h = H * (.1 + .2 * R()), g = (r, y) => [Math.cos(a) * r, y, Math.sin(a) * r]; arm([g(x * .6, -.05), g(x * .8, .02), g(x * .95, .05 + h * .12), g(x, h * .4), g(x * 1.03, h)], sr * .92, .5, () => .8, [Math.cos(a), Math.sin(a)], 0, 0); }
    for (let i = 0; i < st - 1; i++) { const a = R() * 6.28, b = a + 1 + R(), x = W * (.7 + .5 * R()), L = .18 + .3 * R(), p = [Math.cos(a) * x, .025, Math.sin(a) * x]; arm([p, [p[0] + Math.cos(b) * L * .5, .035, p[2] + Math.sin(b) * L * .5], [p[0] + Math.cos(b) * L, .02, p[2] + Math.sin(b) * L]], sr * .8, 0, () => .6, [1, 0], 0, 0, 1); }
  }
}
/* Sweet tabaiba. [S] a cushion on thick greyish stems; leaves up to 4 cm in small rosettes only at the ends, dropped in the dry season (055zzzzz5 swaps the sprays) */
function tabaiba16(s, st, l, sd) {
  const R = rng16(sd + 71), H = [.3, .55, .75, .9, 1.15][st], W = [.16, .34, .56, .74, 1.0][st], n = [[7, 24, 58, 92, 128], [5, 13, 30, 46, 64], [4, 7, 12, 16, 22]][l][st], cs = [[.26, .34, .38, .4, .44], [.3, .42, .52, .58, .66], [.34, .5, .72, .88, 1.05]][l][st], E = [];
  for (let i = 0; i < n; i++) { const f = (i + .5) / n, y = 1 - f * .82, q = Math.sqrt(1 - y * y), a = i * 2.39996 + R() * .4, d = [Math.cos(a) * q, y, Math.sin(a) * q], tip = [d[0] * W * (.93 + .14 * R()), H * (.42 + .58 * Math.pow(Math.max(0, y), .8)) * (.94 + .08 * R()), d[2] * W * (.93 + .14 * R())], up = nrm82([d[0] * .7, d[1] * .7 + .8, d[2] * .7]), o = .5 + .5 * sm16(.1, .75, y), root = at16(tip, up, -cs * .8); if (i % 2 === 0) E.push(at16(root, up, cs * .1));
    card16(s, 'tabaiba', root, up, side16(up, R() * 6.28), cs * (.92 + .16 * R()), { n: nrm82([d[0], y + .5, d[2]]), nk: .85, s0: o * .35, s1: o, w0: .1, w1: 1, ph: R(), dr: R() * .92, fold: l ? 0 : .22 }); }
  if (!st) return;
  /* [S] thick grey stems that fork and fork again from a short foot, swollen and ringed at every old joint */
  const r = .032 + .034 * st / 4, foot = [0, H * .1, 0], bark = { rep: 1, tile: .16, sh: p => .34 + .42 * sm16(0, H * .75, p[1]) };
  limb16(s, [{ p: [0, -.08, 0], r: r * 1.9 }, { p: [.01, H * .05, 0], r: r * 1.5 }, { p: foot, r: r * 1.25 }], { seg: [9, 6, 4][l], rep: 2, tile: .16, sh: .5 });
  if (l === 2) { for (let i = 0; i < st; i++) { const a = i * 2.39996, q = .5; limb16(s, [{ p: foot, r }, { p: [Math.cos(a) * W * q, H * .5, Math.sin(a) * W * q], r: r * .5 }], Object.assign({ seg: 3 }, bark)); } return; }
  forks16(s, l ? E.filter((e, i) => i % 3 === 0) : E, foot, st === 1 ? [3] : l ? [6, 3] : [Math.round(n / 7), 5], { pull: [[.66, .68], [.42, .44]], r, seg: l ? 4 : 6, n: l ? 2 : 4, n1: l ? 1 : 2, sag: .26, bark: Object.assign({ rf: l ? null : (a, t) => 1 + .13 * Math.pow(Math.abs(Math.sin(t * 9.4)), 6) + .05 * Math.sin(a * 2 + t * 7) }, bark) });
}
/* Spiny rush. [S] stiff round stems 60 to 100 cm, 2 to 5 mm thick, a needle at each end, a small red-brown head near the top */
function rush16(s, H, l, sd, thin) {
  const R = rng16(sd + 81), n = [15, 8, 4][l]; for (let i = 0; i < n; i++) { const a = i * 2.39996 + R() * .5, q = .1 + .55 * Math.sqrt((i + .5) / n), up = nrm82([Math.cos(a) * q, 1, Math.sin(a) * q]), h = H * (1.02 - .2 * q) * (.88 + .2 * R()); card16(s, R() < (thin ? .1 : .55) ? 'rush' : 'rushB', [Math.cos(a) * q * H * .1, -.03, Math.sin(a) * q * H * .1], up, side16(up, R() * 6.28), h * 1.08 * (l === 2 ? 1.05 : 1), { n: nrm82([up[0], .7, up[2]]), nk: .8, s0: .4, s1: 1, w0: 0, w1: .9, ph: R(), dr: R() * .92, seg: l ? 1 : 3, droop: .06 + .12 * q }); }
}
/* a cut bundle, bound twice */
function rushBundle16(s) { const R = rng16(7); for (let i = 0; i < 9; i++) { const a = i * .7, b = [Math.cos(a) * .05, 0, Math.sin(a) * .05], up = nrm82([.38, 1, (R() - .5) * .06]); card16(s, 'rushB', b, up, [Math.cos(a), 0, Math.sin(a)], 1.45, { n: [Math.cos(a), .4, Math.sin(a)], s0: .7, s1: 1, dr: .8 + .2 * R() }); } for (const h of [.4, .95]) tube82(s, [{ p: [.38 * h, h - .02, 0], r: .1 }, { p: [.38 * h + .015, h + .03, 0], r: .1 }], { seg: 9, col: () => [.16, .09, .04] }); limb16(s, [{ p: [.8, 0, -.05], r: .03 }, { p: [.85, 1.5, -.05], r: .024 }], { seg: 5, rep: 1, tile: .4, sh: .9 }); }
/* Bracken (Jessie, 25 Dec 2026, of the old one: "it looks crazy"; it was seven flat combs on sticks). [S] fronds come up one by one from a root that creeps,
   on stiff upright stalks, straw to brown; the blade is a broad triangle cut two or three times over and bent back till it lies almost level (Missouri Dept. of
   Conservation; Tryon 1941); docs/PLANTS.md. Here: stalk, rib, side branches in pairs with light between them, each a small feathered leaf that hangs a little;
   last year's fronds brown on the ground; one or two still rolled. Far away (l 2) a blade is one sheet */
function bracken16(s, st, l, sd, o) {
  o = o || {}; const R = rng16(sd + 91), H = o.H || [.35, .7, 1.05, 1.1, 1.35][st], n = Math.max(2, Math.round((o.n || [3, 5, 8, 9, 11][st]) * [1, .8, .6][l])), pairs = [9, 6, 0][l], az0 = R() * 6.28;
  for (let i = 0; i < n; i++) {
    const a = az0 + i * 2.39996 + (R() - .5) * 1.1, f = a + (R() - .5) * 1.4, q = H * .3 * Math.sqrt((i + .15) / n), b = [Math.cos(f) * q, -.14, Math.sin(f) * q], sh = H * (.46 + .24 * R()) + .14, dr = o.dry ? 1 : .9 * Math.pow(R(), 2.4), old = sm16(.3, .75, dr) * (o.dry ? .5 : 1), el = 1.46 - .34 * R() - .72 * old, k = at16(b, aim16(a, el), sh), L = H * (.74 + .3 * R()), ph = R(), hue = .72 + .28 * R();
    const A = arch16(k, a, .62 - .3 * R() - .5 * old, L, .85 + .45 * R(), l === 2 ? 2 : 10, (R() - .5) * .7), at = t => { const x = Math.min(A.length - 1.001, t * (A.length - 1)), j = Math.floor(x), u = x - j, P = A[j], Q = A[j + 1]; return { p: mix82(P.p, Q.p, u), side: nrm82(mix82(P.side, Q.side, u)), up: nrm82(mix82(P.up, Q.up, u)), d: nrm82(sub119(Q.p, P.p)) }; };
    if (l === 2) { limb16(s, [{ p: b, r: .013 * (H + .3) }, { p: k, r: .009 * (H + .3) }], { seg: 3, rep: 1, tile: .5, sh: .45, w0: 0, w1: .3, ph }); frond16(s, 'bracken', A, L * .5, { lift: t => -.1 - .1 * t, s0: .5, s1: hue, w0: .3, ph, dr, n: [0, .6, 0] }); continue; }
    /* the stalk stands almost straight and turns over into the rib of the blade; one that is dying has let go and leans down among the green ones (old) */
    limb16(s, [{ p: b, r: .0125 * (H + .3) }, { p: at16(mix82(b, k, .55), [Math.cos(a), 0, Math.sin(a)], -.02 * H), r: .0105 * (H + .3) }, { p: k, r: .009 * (H + .3) }, { p: at(.22).p, r: .0075 * (H + .3) }, { p: at(.7).p, r: .004 * (H + .3) }], { seg: l ? 3 : 4, rep: 1, tile: .5, sh: p => .3 + .5 * sm16(0, H * .7, p[1]), w0: 0, w1: .7, ph });
    /* side branches in pairs, the lowest pair longest: the blade is a broad triangle, and light falls through between them */
    for (let j = 0; j < pairs; j++) { const t = .015 + .70 * Math.pow(j / pairs, .92), B = at(t); for (const g of [-1, 1]) {
      const Lp = L * .60 * Math.pow(1 - t, 1.05) * (.84 + .3 * R()), ang = 1.28 - .42 * t + (R() - .5) * .16, up = B.up, lift = .16 - .1 * t + (R() - .5) * .34, P = []; let d = nrm82([0, 1, 2].map(c => B.d[c] * Math.cos(ang) + B.side[c] * g * Math.sin(ang) + up[c] * lift)), p = B.p.slice(); const m = l ? 1 : 3, tw = (R() - .5) * .8;
      for (let z = 0; z <= m; z++) { let sd1 = nrm82(cross82(up, d)); const u1 = cross82(d, sd1), c = Math.cos(tw * z / m), e = Math.sin(tw * z / m); sd1 = nrm82([0, 1, 2].map(x => sd1[x] * c + u1[x] * e)); let u2 = cross82(d, sd1); if (u2[1] < 0) u2 = mul119(u2, -1); P.push({ p: p.slice(), side: sd1, up: u2 }); p = at16(p, d, Lp / m); d = nrm82([d[0], d[1] - .30 / m - .12 * z / m, d[2]]); }
      frond16(s, 'bracken', P, Lp * .235 + .012 * H, { lift: () => -.22 + (R() - .5) * .02, s0: .42 + .2 * t, s1: hue, w0: .35 + .45 * t, w: 1, ph, dr: o.dry ? 1 : Math.min(.92, dr * .8 + R() * .2), n: [0, .7, 0] }); } }
    { const P = []; for (let z = 0; z <= (l ? 1 : 3); z++) P.push(at(.69 + .305 * z / (l ? 1 : 3))); frond16(s, 'bracken', P, L * .17, { lift: () => -.14, s0: .8, s1: hue, w0: .75, ph, dr, n: [0, .7, 0] }); }
  }
  /* last year's fronds lie brown under the green ones */
  if (st > 0 && l < 2) for (let i = 0; i < (l ? 2 : 4); i++) { const a = az0 + 1 + i * 1.7 + R(), b = [Math.cos(a) * H * .1, .02, Math.sin(a) * H * .1], A = arch16(b, a, .34 * R() + .1, H * (.55 + .35 * R()), .55 + .3 * R(), l ? 2 : 4, (R() - .5) * 1.6); for (const q of A) q.p[1] = Math.max(.012 + .02 * i, q.p[1]); frond16(s, 'bracken', A, H * .2, { lift: t => -.35 + .5 * t, s0: .25, s1: .4, w0: 0, w: .15, ph: R(), dr: 1, n: [0, .8, 0] }); }
  /* a new one still rolled up */
  if (!o.dry && l === 0 && st < 4) for (let i = 0; i < 2; i++) { const a = R() * 6.28, b = [Math.cos(a) * H * .2, -.03, Math.sin(a) * H * .2], h = H * (.3 + .16 * R()), P = []; for (let j = 0; j <= 11; j++) { const t = j / 11, c = Math.max(0, t - .55) / .45 * 6.6, r = .042 * H * (1 - .68 * Math.max(0, t - .55) / .45); P.push({ p: t < .55 ? [b[0], t / .55 * h, b[2]] : [b[0] + Math.cos(a) * (r - r * Math.cos(c)), h + r * Math.sin(c), b[2] + Math.sin(a) * (r - r * Math.cos(c))], r: .0085 * H * (1 - .3 * t) + .002 }); } tube82(s, P, { seg: 5, col: () => [.16, .19, .07] }); }
}
/* Orchil. [S] a grey branched lichen a few centimetres high on sea rock; it does not move */
function orchil16(s, l, sd) {
  const R = rng16(sd + 101), rock = { V: s.V, v(x, y, z, nx, ny, nz) { corner16(s, [x, y, z], [nx, ny, nz], 0, 512 + (x + z * .6) * 300, 512 + (y + z * .4) * 300, .55, 0, 2, 0); } }; lump82(rock, { x: 0, y: .16, z: 0, rx: .5, ry: .3, rz: .42, seg: [15, 9, 6][l], ring: [9, 5, 3][l], rough: .42, flat: .4, seed: sd * 7, col: () => [0, 0, 0] });
  const N = [120, 44, 14][l]; for (let i = 0; i < N * 1.12; i++) { const y = i < N ? 1 - (i + .5) / N * 1.12 : 1 - .16 * R(), q = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.39996 + R() * .6, d = [Math.cos(a) * q, y, Math.sin(a) * q], p = [d[0] * .49, .16 + d[1] * .3, d[2] * .41], up = nrm82([d[0] + (R() - .5) * .6, d[1] * .8 + .2, d[2] + (R() - .5) * .6]), h = [.17, .27, .44][l] * (.65 + .7 * R()); if (R() < .12) continue; card16(s, 'orchil', at16(p, up, -.025), up, side16(up, R() * 6.28), h, { n: nrm82([d[0], d[1] + .3, d[2]]), nk: .7, s0: .4, s1: .95, dr: R() * .9 }); }
}
/* Red tajinaste. [S] a rosette of long silver leaves for a year or more; then one tower of small red flowers one to three metres high; then it dies standing.
   v 1: the white and blue kind of the lower slopes */
function taj16(s, st, l, sd, v) {
  const R = rng16(sd + 111), H = [.4, .9, 2.4, 2.8, 2.5][st], dead = st === 4, n = Math.round([[13, 22, 26, 22, 14], [7, 10, 12, 10, 7], [4, 6, 6, 5, 4]][l][st]), rl = [.42, .62, .7, .62, .5][st];
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + R() * .4, el = (dead ? -.1 : .12) + .85 * R() * (st < 2 ? 1 : .75), up = aim16(a, el); card16(s, 'silver', [0, .04, 0], up, side16(up, (R() - .5) * .8 + 1.57), rl * (.85 + .3 * R()), { n: nrm82([up[0] * .5, .9, up[2] * .5]), nk: .7, s0: .35, s1: 1, w0: 0, w1: .7, ph: R(), dr: dead ? 1 : R() * .8, droop: dead ? .4 : .14, seg: l ? 1 : 2 }); }
  if (st < 2) return;
  const k = [0, 0, 1, 1, .62][st], bend = [(R() - .5) * .16, (R() - .5) * .16], P = t => [bend[0] * t * t * H, .06 + t * (H - .06), bend[1] * t * t * H], wd = t => (.2 * k * Math.pow(Math.max(0, 1 - t), .58) * (.66 + .34 * sm16(0, .22, t)) + .012) * (1 + .05 * Math.sin(t * 23 + sd * 9));
  if (dead) limb16(s, [{ p: P(0), r: .04 }, { p: P(.5), r: .028 }, { p: P(1), r: .008 }], { seg: l ? 3 : 5, rep: 1, tile: .4, sh: .6, w0: 0, w1: 1, ph: .03, tip: [1, 1] });
  /* the heart of the tower, the shade between the flowers: plain colour. Its blue number is also whose swing it shares, so it is the same all over */
  const S = [8, 6, 5][l], m = [7, 4, 2][l], c0 = dead ? [.13, .1, .03] : v ? [.1, .11, .03] : [.17, .05, .03], ring = (t, a) => at16(P(t), [Math.cos(a), 0, Math.sin(a)], wd(t) * [.12, .4, .6][l]);
  for (let i = 0; i < m; i++) for (let j = 0; j < S; j++) for (const [f, g] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const t = .04 + .92 * (i + f) / m, a = (j + g) / S * 6.2832, p = ring(t, a), w = 1 + t, q = 1 / Math.hypot(1, .25); s.v(p[0], p[1], p[2], Math.cos(a) * q * w, .25 * q * w, Math.sin(a) * q * w, c0); }
  /* and its flowers, shoot over shoot in a spiral, shorter toward the tip. One of three lies on the stem and hides it, one lies over that like
     a shingle, and the third stands out and draws the edge */
  const N = Math.round([330, 104, 34][l] * (dead ? .5 : 1)), big = [1, 1.6, 2.5][l]; for (let i = 0; i < N; i++) { const t = 1 - Math.pow((i + .3 + .4 * R()) / N, .74) * .955, a = i * 2.39996 + R() * .4, lie = i % 3 > 0, el = lie ? .92 + .3 * t + .22 * (R() - .5) : .26 + .75 * t + .3 * (R() - .5), up = aim16(a, el), w = wd(t), H1 = (w * (lie ? .82 : .74) + .035) * big * (.85 + .3 * R()), root = at16(P(t), [Math.cos(a), 0, Math.sin(a)], w * (lie ? (i % 3 === 1 ? .16 : .54) : .4)), o = .66 + .34 * t;
    card16(s, v ? 'cymeB' : 'cyme', root, up, side16(up, lie ? (R() - .5) * .7 : 1.57 + (R() - .5) * .9), H1, { n: nrm82([Math.cos(a), .4, Math.sin(a)]), nk: .75, s0: o * .6, s1: o, w0: t, w1: Math.min(1, t + .12), ph: .03, dr: dead ? 1 : R() * .86 }); }
}
/* Vine on its stake, bush-pruned as in the first plantings */
function vine16(s, st, l, sd) {
  const R = rng16(sd + 121), H = [.5, .9, 1.3, 1.5, 1.7][st], n = [[4, 8, 13, 17, 21], [3, 5, 7, 9, 11], [2, 3, 4, 5, 6]][l][st]; limb16(s, [{ p: [.05, -.05, 0], r: .024 }, { p: [.05, H, 0], r: .018 }], { seg: 4, rep: 1, tile: .5, sh: .9, tip: [1, 1] });
  const tr = []; for (let i = 0; i <= 5; i++) { const t = i / 5; tr.push({ p: [Math.sin(t * 7) * .06, -.04 + t * H * .62, Math.cos(t * 5) * .05], r: (.018 + .02 * st / 4) * (1 - t * .4) }); } limb16(s, tr, { seg: l ? 4 : 6, rep: 1, tile: .35, sh: .7, rf: (a, t) => 1 + .2 * Math.sin(a * 2 + t * 11) });
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + R(), t = .34 + .3 * R(), up = nrm82([Math.cos(a) * (.5 + .5 * R()), .62 + .5 * R(), Math.sin(a) * (.5 + .5 * R())]), h = H * (l === 2 ? .8 : l ? .66 : .56) * (.8 + .4 * R()); card16(s, 'vine', [Math.cos(a) * .03, H * t, Math.sin(a) * .03], up, side16(up, R() * 6.28), h, { n: nrm82([up[0], .6, up[2]]), nk: .75, s0: .4, s1: .95, w0: .1, w1: 1, ph: R(), dr: R() * .92, droop: .25, seg: l ? 1 : 2 }); }
  if (st > 1) for (let g = 0; g < [5, 3, 0][l]; g++) { const a = g * 1.3 + sd, c = [Math.cos(a) * .13, H * .46 - (g % 2) * .08, Math.sin(a) * .13]; for (let b = 0; b < (l ? 5 : 15); b++) { const r = .038 * (1 - b / 17); lump82(s, { x: c[0] + Math.cos(b * 2.4) * r, y: c[1] - b * .0115 * (l ? 3 : 1), z: c[2] + Math.sin(b * 2.4) * r, rx: l ? .026 : .014, ry: l ? .03 : .015, rz: l ? .026 : .014, seg: 5, ring: 3, seed: b, col: (q, m) => mix82([.03, .012, .035], [.13, .055, .12], Math.max(0, m[1])) }); } }
}
/* Barley and wheat: straws sown in a patch, so the wind can cross it */
function cereal16(s, st, l, sd) {
  const R = rng16(sd + 131), H = [.25, .55, 1, 1.2, .65][st], n = [16, 9, 5][l]; for (let i = 0; i < n; i++) { const a = i * 2.39996 + sd, q = Math.sqrt((i + .5) / n) * .44, y = R() * 3.14, up = nrm82([(R() - .5) * .16, 1, (R() - .5) * .16]); card16(s, st === 4 ? 'stub' : 'cereal', [Math.cos(a) * q, -.02, Math.sin(a) * q], up, [Math.cos(y), 0, Math.sin(y)], H * (st === 4 ? .8 : 1.02) * (.88 + .22 * R()) * (l === 2 ? 1.08 : 1), { n: nrm82([Math.cos(a) * .3, .9, Math.sin(a) * .3]), nk: .85, s0: .35, s1: 1, w0: 0, w1: 1, ph: 0, dr: R() * .92, seg: l ? 1 : 2 }); }
}
/* Sugar cane. Jointed stems; long blades that arch over and whip */
function cane16(s, st, l, sd) {
  const R = rng16(sd + 141), H = [.5, 1.3, 2.2, 3, 3.6][st], n = [[3, 6, 9, 11, 12], [2, 4, 6, 7, 8], [2, 3, 3, 4, 4]][l][st], B = CELL16.blade;
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + sd, q = Math.sqrt((i + .3) / n) * .24, h = H * (.62 + .16 * R()), b = [Math.cos(a) * q, -.04, Math.sin(a) * q], e = [b[0] + Math.cos(a) * .14 * H / 3, h, b[2] + Math.sin(a) * .14 * H / 3], ph = R(); if (st) limb16(s, [{ p: b, r: .022 }, { p: mix82(b, e, .5), r: .021 }, { p: e, r: .012 }], { seg: l === 2 ? 3 : l ? 4 : 6, rep: 1, tile: .24, sh: p => .4 + .5 * sm16(0, H * .6, p[1]), w0: 0, w1: .55, ph });
    const m = [8, 5, 3][l]; for (let j = 0; j < m; j++) { const t = st ? .42 + .58 * (j + .5) / m : .1, az = j * 2.6 + a + R(), L = H * (.3 + .1 * R()) * (l === 2 ? 1.2 : 1), P = arch16(mix82(b, e, t), az, 1.15 - .15 * R(), L, 1.9 + .7 * R(), l === 2 ? 2 : l ? 3 : 4, (R() - .5) * .8), w = (l === 2 ? .05 : .034) * (H / 3 + .4), N1 = P.length - 1, dr = t < .5 ? .7 + .3 * R() : R() * .7;
      for (let k = 0; k < N1; k++) for (const [d, g, y] of l ? [[0, -1, 0], [0, 1, 0], [1, 1, 0], [0, -1, 0], [1, 1, 0], [1, -1, 0]] : [[0, -1, 1], [0, 0, 0], [1, 0, 0], [0, -1, 1], [1, 0, 0], [1, -1, 1], [0, 0, 0], [0, 1, 1], [1, 1, 1], [0, 0, 0], [1, 1, 1], [1, 0, 0]]) { const o = P[k + d], f = (k + d) / N1; corner16(s, at16(at16(o.p, o.side, g * w), o.up, y * w * .45), o.up, .55 * t + (1 - .55 * t) * f, B[0] + 2 + f * 250, B[1] + B[3] / 2 - g * 27, .5 + .5 * t, dr, 1, ph); } } }
}

/* ---------- the dead ---------- */
/* a standing dead tree. [S] pictures of dead and burnt Canary pines: the trunk stays nearly to the top with a stump of a limb every hand or two, whorl over whorl, a few long bare limbs among them that fork and hang, the top snapped to splinters and wood
   without bark, silver, split along the grain. It was a smooth pole with eight pegs, like something for a wire (31 Dec 2026). 6 tall on a foot of .36, as 054 scales it */
function snag16(s, l) {
  const R = rng16(5), wood = { rep: 4, tile: .7, tip: [1, 1] }, tp = y => [.10 * Math.sin(y * .62 + .3) - .03 + .012 * y * y, y, .09 * Math.sin(y * .47 + 1.9) - .085], rr = y => .345 * (1 - y / 6.9) + .02 + .13 * Math.pow(Math.max(0, 1 - y / .8), 2), ys = [[-1.3, 0, .22, .5, .95, 1.6, 2.3, 3.0, 3.7, 4.3, 4.9, 5.35, 5.6], [-1, 0, .5, 1.6, 3, 4.4, 5.6], [-1, .1, 2.6, 5.6]][l];
  if (!l) roots16(s, rng16(74), [0, 0, 0], .30, 4, .45, { rep: 3, tile: .7, tip: [1, 1] });
  limb16(s, ys.map(y => ({ p: tp(y), r: rr(y) * (1 + .05 * Math.sin(y * 3.1)) })), Object.assign({ seg: [14, 7, 5][l], sh: p => .55 + .45 * sm16(0, .6, p[1]), rf: l ? null : (a, t) => 1 + .10 * Math.sin(a * 3 + t * 5) + .05 * Math.sin(a * 7 - t * 4) + .035 * Math.sin(a * 13 + t * 3) }, wood));
  /* the top: long splinters round a hollow, one much the longest */
  { const b = tp(5.5), m = [9, 5, 2][l]; for (let i = 0; i < m; i++) { const a = i * 2.39996 + 1, q = .07 * (i ? .7 + .3 * R() : .3), L = i ? .22 + .34 * R() : 1.0; limb16(s, [{ p: [b[0] + Math.cos(a) * q, 5.38, b[2] + Math.sin(a) * q], r: .062 }, { p: [b[0] + Math.cos(a) * q * 1.3, 5.5 + L * .5, b[2] + Math.sin(a) * q * 1.3], r: .034 }, { p: [b[0] + Math.cos(a) * q * (1.6 + R()), 5.5 + L, b[2] + Math.sin(a) * q * 1.6], r: .005 }], { seg: l ? 3 : 4, rep: 1, tile: .6, sh: .95, tip: [1, 1], v0: R() }); } }
  /* whorls of stubs, and the limbs that are left */
  const W = [11, 7, 4][l]; for (let w = 0; w < W; w++) { const y = 1.25 + 4.0 * (w + .5 * R()) / W, B = tp(y), n = l ? 2 : 2 + (w % 2); for (let i = 0; i < n; i++) { const a = w * 1.9 + i * 6.283 / n + R() * .8, r = rr(y), long = (w * 3 + i) % 5 === 1, L = long ? (1.0 + .9 * R()) * (1.25 - y / 9) : .10 + .28 * R() * R(), up = long ? .10 : .30 * R(), b = [B[0] + Math.cos(a) * r * .55, y, B[2] + Math.sin(a) * r * .55];
      if (!long) { if (l > 1) continue; const e = [b[0] + Math.cos(a) * (r * .5 + L), y + L * up, b[2] + Math.sin(a) * (r * .5 + L)]; limb16(s, [{ p: b, r: r * .22 + .012 }, { p: mix82(b, e, .72), r: r * .15 + .012 }, { p: e, r: .012 + .012 * R() }], { seg: l ? 3 : 5, rep: 1, tile: .6, sh: .85, tip: [1, 1], v0: R(), rf: l ? null : (x, t) => 1 + .3 * t * Math.sin(x * 2 + i) }); continue; }
      const m = [b[0] + Math.cos(a) * L * .55, y + L * .16, b[2] + Math.sin(a) * L * .55], a2 = a + (R() - .5) * .9, e = [m[0] + Math.cos(a2) * L * .6, m[1] - L * (.02 + .2 * R()), m[2] + Math.sin(a2) * L * .6], P = path119(b, m, e, l ? 2 : 5, r * .30, .012); limb16(s, P, { seg: l === 2 ? 3 : l ? 4 : 6, rep: 1, tile: .6, sh: .9, tip: [1, 1], v0: R() });
      for (let j = 0; j < [4, 2, 0][l]; j++) { const u = .42 + .17 * j, q = bez119(b, m, e, u), s1 = j % 2 ? 1 : -1, c = a2 + s1 * (.7 + .5 * R()), k = L * (.42 - .07 * j) * (.7 + .5 * R()), f = [q[0] + Math.cos(c) * k, q[1] + k * (.28 - .5 * R()), q[2] + Math.sin(c) * k], g = [(q[0] + f[0]) / 2, (q[1] + f[1]) / 2 + k * .12, (q[2] + f[2]) / 2]; limb16(s, path119(q, g, f, 2, .02 * (1.2 - u * .6), .004), { seg: 3, rep: 1, tile: .5, sh: .9, tip: [1, 1], v0: R(), w1: .15, ph: R() }); } } }
}
function fall16(s, l) { limb16(s, [{ p: [-.1, .3, 0], r: .3 }, { p: [.4, .27, .02], r: .33 }, { p: [3.1, .24, .08], r: .22 }, { p: [5.1, .2, .12], r: .12 }, { p: [5.5, .19, .13], r: .06 }], { seg: [10, 7, 5][l], rep: 4, tile: .7, sh: p => .55 + .45 * sm16(.05, .5, p[1]), tip: [1, 1], cap: 1, rf: l ? null : (a, t) => 1 + .1 * Math.sin(a * 3 + t * 7) }); if (l < 2) for (let i = 0; i < 5; i++) { const x = 1.4 + i * .8, a = i * 2.2; limb16(s, [{ p: [x, .25, .05], r: .06 }, { p: [x + .2, .3 + .5 * Math.abs(Math.sin(a)), .05 + Math.cos(a) * .7], r: .025 }], { seg: 4, rep: 1, tile: .6, sh: .8, tip: [1, 1], cap: 1 }); }
  /* it went over roots and all: the plate it tore out of the ground stands up at the foot */
  const R = rng16(8), n = [19, 9, 5][l]; limb16(s, [{ p: [.3, .29, 0], r: .3 }, { p: [.04, .3, .01], r: .44 }, { p: [-.12, .3, .02], r: .36 }, { p: [-.2, .3, .02], r: .03 }], { seg: [11, 7, 5][l], rep: 3, tile: .5, sh: .5, tip: [1, .4], rf: l ? null : (a, t) => 1 + .2 * Math.sin(a * 4 + t * 3) + .1 * Math.sin(a * 7) });
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + R() * .5, up = Math.sin(a), L = (.22 + .42 * R()) * (up < -.3 ? .5 : 1), q = .2 + .2 * R(), b = [-.02 - .08 * R(), .3 + up * q, Math.cos(a) * q], c = a + (R() - .5) * 1.5, m = [b[0] - .1 - .1 * R(), b[1] + up * L * .55, b[2] + Math.cos(a) * L * .55], e = [m[0] - .16 * R() + .05, Math.max(-.05, m[1] + Math.sin(c) * L * .6 - .06), m[2] + Math.cos(c) * L * .6]; limb16(s, path119(b, m, e, [4, 2, 1][l], .035 + .05 * R(), .006), { seg: l ? 3 : 5, rep: 1, tile: .5, sh: .55, tip: [1, 1], v0: R() }); } }
/* a palm dies from the top: what stands is a bare column */

/* ---------- the ground between: grass, flowers, shrubs ---------- */
function tuft16(s, v, H, n, flower) { const R = rng16(v * .31 + .7 + (flower ? 9 : 0)), g = flower ? null : [['grass', 'grass', 'grass2'], ['grass', 'grass2', 'grass'], ['seed', 'grass2', 'grass'], ['grass2', 'seed', 'grass2']][v % 4];
  for (let i = 0; i < n; i++) { const a = i * 2.39996 + R() * .6, q = i ? .22 + .4 * R() : 0, o = i ? H * (.08 + .16 * R()) : 0, up = nrm82([Math.cos(a) * q, 1, Math.sin(a) * q]), f = a + 1.5708 + (R() - .5) * 1.3, d = Math.cos(f) * up[0] + Math.sin(f) * up[2], sv = nrm82([Math.cos(f) - up[0] * d, -up[1] * d, Math.sin(f) - up[2] * d]), h = H * (i ? .74 + .34 * R() : 1.04);
    card16(s, flower || g[i % 3], [Math.cos(a) * o, -.02, Math.sin(a) * o], up, sv, h, { n: [Math.cos(a) * q * .7, 1, Math.sin(a) * q * .7], nk: .95, s0: .34, s1: 1, w0: 0, w1: 1, ph: R(), dr: R() * .92, seg: 1 }); } }
function shrub16(s, v, H, n, cells) { const R = rng16(v * .37 + 3.3); for (let i = 0; i < n; i++) { const a = i * 2.39996 + R() * .4, q = i < 2 ? .08 : .3 + .42 * R(), up = nrm82([Math.cos(a) * q, 1, Math.sin(a) * q]), h = H * (1.05 - .3 * q) * (.85 + .25 * R()); card16(s, cells[i % cells.length], [Math.cos(a) * q * H * .25, -.03, Math.sin(a) * q * H * .25], up, side16(up, R() * 6.28), h, { n: nrm82([up[0] * 1.2, .9, up[2] * 1.2]), nk: .85, s0: .3, s1: .92 + .08 * R(), w0: 0, w1: .8, ph: R(), dr: R() * .92, fold: .12 }); } }
/* the berry bush: a young mocan (Visnea mocanera), many stems from one foot and small leathery leaves. [S] Its berry goes green, red, then black
   and was eaten on Gran Canaria, Tenerife and El Hierro. [G] that the game's berry bush is one, and its height */
function mocan16(s, v, l) {
  const R = rng16(v * .43 + 4.1), n = [8, 6, 4][l], berry = (c, k, r) => { const q = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]], a = R() * 1.5, w = q.map(d => [d[0] * Math.cos(a) - d[2] * Math.sin(a), 0, d[0] * Math.sin(a) + d[2] * Math.cos(a)]); for (let i = 0; i < 4; i++) for (const y of [1, -1]) { const A = w[i], B = w[(i + 1) % 4], T = y > 0 ? [A, B, [0, 1.15, 0]] : [B, A, [0, -1.15, 0]]; for (const d of T) s.v(c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r, d[0], d[1], d[2], k); } };
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + R() * .5, q = i ? .26 + .3 * R() : .05, H = i ? .5 + .22 * R() : .78, b = [Math.cos(a) * .05, -.08, Math.sin(a) * .05], e = [Math.cos(a) * q, H, Math.sin(a) * q], m = [e[0] * .4, H * .5, e[2] * .4], ph = R();
    limb16(s, path119(b, m, e, [3, 2, 1][l], .02, .006), { seg: [5, 4, 3][l], rep: 1, tile: .3, sh: p => .35 + .65 * sm16(.05, .55, p[1]), w1: .3, ph });
    const k = [5, 3, 2][l]; for (let j = 0; j < k; j++) { const t = .3 + .7 * j / Math.max(1, k - 1), u = 1 - t, p = [b[0] * u * u + 2 * m[0] * u * t + e[0] * t * t, b[1] * u * u + 2 * m[1] * u * t + e[1] * t * t, b[2] * u * u + 2 * m[2] * u * t + e[2] * t * t], c = a + j * 2.4 + (R() - .5) * .9, up = aim16(c, (j === k - 1 ? 1.05 : .3) + .35 * R()), h = [.44, .5, .66][l] * (.85 + .3 * R());
      card16(s, 'laurel', p, up, side16(up, R() * 6.28), h, { n: nrm82([up[0] * 1.1, .85, up[2] * 1.1]), nk: .72, s0: .4 + .3 * t, s1: .8 + .2 * t, w0: .3 * t, w1: .8, ph, dr: R() * .9, fold: .18, droop: .1 });
      if (l < 2 && (l === 0 || j === k - 1)) for (let g = 0; g < 2; g++) { const o = at16(p, up, h * (.18 + .4 * R())), z = R(), c1 = z > .5 ? [.035, .016, .02] : z > .2 ? [.26, .03, .025] : [.16, .2, .05]; berry([o[0] + (R() - .5) * .05, o[1] - .02, o[2] + (R() - .5) * .05], c1, l ? .017 : .012); } }
  }
}
/* a creeping cushion, pressed to the ground: a low leafy mound with sprays standing out of its rim */
function mat16(s) { const R = rng16(2.2), n = 40; for (let i = 0; i < n; i++) { const f = (i + .5) / n, r = .235 * Math.sqrt(f), a = i * 2.39996 + R() * .4, el = 1.25 - .95 * f + .25 * (R() - .5), up = aim16(a, el), h = (.105 - .02 * f) * (.8 + .45 * R()); card16(s, i % 4 === 3 ? 'scrub2' : 'cushion', [Math.cos(a) * r * 1.1, .048 * (1 - f * f) - .012, Math.sin(a) * r], up, side16(up, (R() - .5) * 1.6), h, { n: [up[0] * .5, 1, up[2] * .5], nk: .82, s0: .36, s1: .9 + .1 * R(), w0: 0, w1: .25, dr: R() * .9, ph: R() }); } }

/* the berry bush was three green lumps in the ground's own mesh (009): it gets meshes of its own. If the leaf sheet cannot be made, a plain clump */
for (let v = 0; v < 2; v++) for (const S of ['', 'M', 'L']) ib82Def('mocan16' + v + S, s => { for (let i = 0; i < 5; i++) { const a = i * 1.9 + v; lump82(s, { x: i ? Math.cos(a) * .3 : 0, y: .36 + (i ? 0 : .2), z: i ? Math.sin(a) * .3 : 0, rx: .32, ry: .32, rz: .32, seg: 7, ring: 4, rough: .35, seed: i + v * 7, col: (p, n) => mix82([.05, .08, .03], [.12, .17, .06], n[1] * .5 + .5) }); } }, Object.assign({ sway: .04, H: 1.1, yaw: true, push: [.35, .8, .5, .3] }, S ? {} : { near: 11, mid: 26 }));
/* the small fern by the homes had one shape at every distance: now it has the three the others have */
{ const F = IB82.M.fern820; if (F && !IB82.M.fern820M) { for (const S of ['M', 'L']) ib82Def('fern820' + S, F.build, { sway: F.sway ?? .1, H: F.H || .9, yaw: true, push: F.push || [.45, .9, .9, .45], gloss: 0 }); F.near = F.near || 9; F.mid = F.mid || 24; } }
/* ---------- every mesh the game asks for, by the name it already has ---------- */
function plants16() {
  /* a mesh keeps its name, height and distances; only the shape inside is new. If the leaf sheet cannot be made, the old shape comes back */
  const put = (name, key, fn, o) => { for (const [suf, l] of [['', 0], ['M', 1], ['L', 2]]) { const M = IB82.M[name + suf]; if (!M || M.scan1500 || M.ibuf) continue; const old = M.build;
    M.build = M.b16 = s => { if (!leaf16Bake()) { M.leaf16 = null; return old(s); } fn(s, l); leaf16Sort(M, s); LP16.n++; };
    if (M.buf) { gl.deleteBuffer(M.buf); M.buf = null; M.P = null; } M.leaf16 = Object.assign({ key, base: name, lv: l, rec: null }, o); LP16.made[name + suf] = 1; } };
  /* the close and middle shapes carry further than the old ones did: they weigh a tenth. By quality, phones least */
  if (!F119.lod16) { F119.lod16 = 1; const old = F119.lod; F119.lod = () => { old(); const q = S.quality ?? 1, k = q >= 2 ? 1 : q === 1 ? .8 : .5; for (const n in LP16.made) { const M = IB82.M[n]; if (!M || !M.leaf16 || M.leaf16.lv || !IB82.M[n + 'L']) continue; const T = /^(palm|islpine|dragon|laurel|heath|sabina|fig|olive|almond|dead)$/.test(M.leaf16.key), b = M.near16 || (M.near16 = Math.max(T ? 13 : 9, M.near0 || M.near || 12)); M.near = b * (T ? 1.5 : 1.2) * k; M.mid = b * (T ? 3.6 : 2.7) * k; } }; }
  for (let st = 0; st < 5; st++) {
    put('palmS' + st, 'palm', (s, l) => palm16(s, st, l, .5)); put('pineS' + st, 'islpine', (s, l) => pine16(s, st, l, .61)); put('dragS' + st, 'dragon', (s, l) => dragon16(s, st, l, .48)); put('laurS' + st, 'laurel', (s, l) => laurel16(s, st, l, .52), { st }); put('heathS' + st, 'heath', (s, l) => heath16(s, st, l, .55), { st });
    put('sabS' + st, 'sabina', (s, l) => sabina16(rot119(s, -2.356), st, l, .5)); put('cardS' + st, 'cardon', (s, l) => cardon16(s, st, l, .5)); put('tabS' + st, 'tabaiba', (s, l) => tabaiba16(s, st, l, .45)); put('rushS' + st, 'rush', (s, l) => rush16(s, [.4, .8, 1.05, 1.3, 1.45][st], l, .4 + st * .1, st < 2)); put('brackS' + st, 'bracken', (s, l) => bracken16(s, st, l, .4)); put('tajS' + st, 'tajinaste', (s, l) => taj16(s, st, l, .7), { st });
    put('figS' + st, 'fig', (s, l) => fig16(s, [.9, 1.8, 2.6, 3.2, 3.8][st], [.4, .85, 1.45, 1.9, 2.35][st], l, .5)); put('olivS' + st, 'olive', (s, l) => olive16(s, st, l, .5)); put('vineS' + st, 'vine', (s, l) => vine16(s, st, l, .4)); put('wheaS' + st, 'cereal', (s, l) => cereal16(s, st, l, .35), { st }); put('caneS' + st, 'cane', (s, l) => cane16(s, st, l, .4));
  }
  for (let v = 0; v < 3; v++) { const a = [.23, .52, .81][v];
    put('drag82palm' + v, 'palm', (s, l) => palm16(s, 3, l, a)); put('pine82' + v, 'islpine', (s, l) => pine16(s, 2 + v, l, a)); put('drag82' + v, 'dragon', (s, l) => dragon16(s, 3, l, a)); put('drag82laur' + v, 'laurel', (s, l) => laurel16(s, 3, l, a)); put('drag82heath' + v, 'heath', (s, l) => heath16(s, 3, l, a)); put('drag82sab' + v, 'sabina', (s, l) => sabina16(rot119(s, -2.356), 3, l, a)); put('card119' + v, 'cardon', (s, l) => cardon16(s, 3, l, a)); put('tab119' + v, 'tabaiba', (s, l) => tabaiba16(s, 3, l, a)); put('rush119' + v, 'rush', (s, l) => rush16(s, 1.3, l, a)); put('brack119' + v, 'bracken', (s, l) => bracken16(s, 3, l, a)); put('brackr119' + v, 'bracken', (s, l) => bracken16(s, 3, l, a, { dry: 1 })); put('orch119' + v, 'orchil', (s, l) => orchil16(s, l, a)); put('olive119' + v, 'olive', (s, l) => olive16(s, 3, l, a));
    put('taj9' + v, 'tajinaste', (s, l) => taj16(s, 3, l, a, v < 2 ? 1 : 0)); put('fig9' + v, 'fig', (s, l) => fig16(s, 2.7, 1.55, l, a)); put('fig1193' + v, 'fig', (s, l) => fig16(s, 4.2, 2.3, l, a), { own: 1 }); put('figf1193' + v, 'fig', (s, l) => fig16(s, 4.2, 2.3, l, a, { fruit: 1 }), { own: 1 }); put('figb1193' + v, 'fig', (s, l) => fig16(s, 4.2, 2.3, l, a, { bare: 1 }), { own: 1 }); put('alm1193' + v, 'almond', (s, l) => almond16(s, l, a)); put('almb1193' + v, 'almond', (s, l) => almond16(s, l, a, 1));
    put('tuft82' + v, 'grass', s => tuft16(s, v, .4, 5)); put('flw82' + v, 'flower', s => tuft16(s, v, .3, 3, ['daisy', 'gold', 'violet'][v])); put('edgeg116' + v, 'grass', s => tuft16(s, v, .5, 7)); put('edgef116' + v, 'flower', s => tuft16(s, v, .34, 3, ['daisy', 'gold', 'violet'][v])); put('edgef116m' + v, 'flower', s => tuft16(s, v, .3, 3, ['daisy', 'gold', 'violet'][v])); }
  for (let v = 0; v < 4; v++) put('edgeg116m' + v, 'grass', s => tuft16(s, v, .46, 6));
  put('fern820', 'bracken', (s, l) => bracken16(s, 2, l, .35, { H: .8, n: 7 })); put('rushb119', 'straw', s => rushBundle16(s)); put('vine119', 'vine', (s, l) => vine16(s, 3, l, .3)); put('wheatc119', 'cereal', (s, l) => cereal16(s, 3, l, .3), { st: 3 }); put('cane119', 'cane', (s, l) => cane16(s, 3, l, .3)); put('drag82pdate', 'dates', s => dates16(s, 8.6, .4)); put('snag11', 'dead', (s, l) => snag16(s, l)); put('fall11', 'dead', (s, l) => fall16(s, l));
  put('shrub820', 'shrub', s => shrub16(s, 0, .92, 9, ['scrub', 'scrub', 'scrub2'])); put('shrub821', 'shrub', s => shrub16(s, 1, .84, 9, ['scrub2', 'scrub2', 'scrub'])); put('broom820', 'broom', s => shrub16(s, 2, .95, 9, ['broom'])); put('edgem116', 'grass', s => mat16(s));
  for (let v = 0; v < 2; v++) put('mocan16' + v, 'mocan', (s, l) => mocan16(s, v, l));
  F119.lod();
}
/* the meadow (055zc) hands its tufts their old builders again whenever it is laid out anew */
function plants16Again() { for (const k in LP16.made) { const M = IB82.M[k]; if (M && M.leaf16 && M.build !== M.b16) M.build = M.b16; } }
window.LP16 = LP16;
/* ===================== [LIVING PLANTS 16] END ===================== */
