/* ===================== [SHORE TREES 16] BEGIN · owner claudeA · HH.shoreTrees16 =====================
   Jessie, 31 Dec 2026, about the trees and plants of the shore and the wood behind it: "I trust your recommendations. Take out anything and add anything."; "I would rather have quality over quantity because I want
   you to be able to like make it in different seasons. Um, and have it connected to the weather system as well, like the flowers are."

   Out near the sea: Canary pine, tree heath and laurel. They do not stand on a beach [S: pine wood 800-2,000 m, down to about 500 m; heath and laurel in the cloud belt; docs/research/SHORE-AND-WOOD-PLANTS.md].
   In: tama16  tarajal, the tamarisk (Tamarix canariensis): a broad dome of feathers down to the ground on many leaning trunks, at ravine mouths and behind the beach [S]. Grey-green twigs of scale leaves on red-brown
               wood; white and pink spikes, most of them from June to October; browner and thinner in the cold months. It sweats salt.
       faya16  faya (Morella faya): in the wet wood and among the pines where the cloud reaches [S]. Dark narrow leaves with their widest part near the tip, in rosettes at the twig ends; yellow catkins in March to May,
               red to black berries from July to November, which were dried and ground.
   Between them near the sea: junipers, palms and dragon trees, which the island already has [S: thermophilous wood].

   How: real trees in the tree system (036 islandSp119, 054 plDressTree): one fells them, a body stops at their trunks, they throw a shadow, bend in the wind like the others, and wear what the month brings. Their twigs are
   painted into the sheet of the shore plants (055zzzzzzzzk2). Three shapes each, near, middle and far.
   Cost: no work of its own in a frame. Off: ?shoretrees=off. Test: tests/shore-plants.cjs */
HH.shoreTrees16 = (() => {
  const G = HH.shorePlants16, M = { on: !/[?&]shoretrees=off\b/.test(location.search), err: null, n: {} }; if (!G || !G.on || !M.on || typeof islandSp119 !== 'function') return M;
  const { sin, cos, sqrt, pow, floor, abs, max, min, PI, hypot } = Math, GA = 2.39996, CE = G.cells;

  /* ---------- 1. the twigs, eight pictures in the free rows of the sheet ---------- */
  ['taT', 'taT2', 'taF', 'taB', 'faL', 'faL2', 'faF', 'faB'].forEach((n, i) => { CE[n] = [i * 256, 768, 256, 256]; });
  (G.more = G.more || []).push((K, B, cell) => {
    const { R, nz, ad, tone, curve, at, round, W, blade, cord, ball } = K, mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    /* tamarisk: a red-brown twig, thin side twigs, each a feather of threads: the leaves are scales, too small to see */
    const feather = (seed, g1, g2, o) => () => { o = o || {}; const tips = [], frond = (p, d, L, r, m, wood) => { const P = curve(p, d, L, [(R() - .5) * .8, .5, 0], .45, 8); cord(P, r, r * .5, wood, { three: 1, kd: 2 }); for (let i = 0; i < m; i++) { const t = .12 + .88 * (i + .5 * R()) / m, z = at(P, t), e = round(z.d, i * GA + seed), v = nz(ad(ad([0, 0, 0], z.d, 1), e, .62 + .3 * R())), l = (14 + 19 * R()) * (1.15 - .5 * t), q = curve(z.p, v, l, nz(ad(z.d, [0, 1, 0], .4)), .5, 4); cord(q, 1.15, .7, tone(g1, g2, R(), .6), { kd: 2, k: .62 + .5 * R() });
        for (let k = 0; k < 4; k++) { const y = at(q, .22 + .2 * k), f = round(y.d, i + k * 2.6); cord([y.p, ad(ad(y.p, y.d, 7.5), f, 5)], .9, .55, tone(g1, g2, R(), .6), { kd: 2, k: .7 + .5 * R() }); } } tips.push(P); return P; };
      const P = curve([0, -4, 0], [.05, 1, 0], 178, [seed % 2 ? 1 : -1, .2, 0], .35, 10); cord(P, 2.0, .9, [.31, .24, .20], { three: 1, kd: 2 }); const N = o.n || 21; for (let i = 0; i < N; i++) { const t = .05 + .93 * i / N, z = at(P, t), g = i % 2 ? 1 : -1; frond(z.p, nz([g * (1.10 - .5 * t) + z.d[0] * .4, .62 + .4 * R(), (R() - .5) * .9]), (112 - 50 * t) * (.8 + .4 * R()), .95, 17, tone([.32, .23, .18], [.50, .38, .30], R(), .5)); } frond(at(P, 1).p, [0, 1, 0], 62, .9, 14, [.42, .31, .24]);
      if (o.spike) for (const T of tips) for (let k = 0; k < 3; k++) { if (R() < .22) continue; const z = at(T, .45 + .26 * k), v = nz(ad(ad([0, 0, 0], z.d, .8), round(z.d, k * 2.1 + R() * 3), .8)), L = 24 + 15 * R(), q = curve(z.p, v, L, [0, 1, 0], .35, 6); for (let j = 0; j < 17; j++) { const y = at(q, (j + .5) / 17), e = round(y.d, j * GA); ball(ad(y.p, e, 1.9), 1.75, tone([.72, .52, .54], [.96, .89, .88], R(), .5), { m: 5, kd: 3, k: .8 + .3 * R() }); } } };
    const TG = [.27, .36, .31], TH = [.50, .59, .49];
    cell('taT', 401, 0, feather(1, TG, TH)); cell('taT2', 402, 0, feather(4, [.31, .39, .29], [.55, .61, .44], { n: 19 })); cell('taF', 403, 0, feather(3, TG, TH, { n: 18, spike: 1 })); cell('taB', 404, 0, feather(2, [.31, .30, .24], [.49, .47, .37], { n: 15 }));
    /* faya: leaves widest near their end, a few teeth there, in rosettes at the ends of the twigs */
    const sprig = (seed, o) => () => { o = o || {}; const D1 = [.17, .27, .15], D2 = [.35, .46, .26], young = [.40, .50, .22], ends = [], arm = (p, d, L, r, m) => { const P = curve(p, d, L, [0, 1, 0], .4, 7); cord(P, r, r * .6, tone([.27, .20, .14], [.42, .32, .22], R(), .5), { three: 1, kd: 2 }); for (let i = 0; i < m; i++) { const end = i >= m - 8, t = end ? .88 + .12 * (i - m + 8) / 8 : .12 + .76 * i / (m - 8), z = at(P, t), e = round(z.d, i * GA + seed), v = nz(ad(ad([0, 0, 0], e, 1), z.d, end ? .55 + .5 * R() : .5)), l = (end ? 40 : 36) * (.75 + .45 * R()), c = i > m - 3 ? mix(D2, young, .7) : tone(D1, D2, R(), .5); blade(z.p, v, nz(ad(z.d, e, .25)), l, l * .19, c, { seg: 6, w: t => .24 + .76 * pow(sin(PI * pow(.03 + .93 * t, 1.45)), .8), fold: .22, bend: .35 + .3 * R(), kd: 3, k: .78 + .38 * R(), rib: [.52, .56, .34] }); } ends.push(P); return P; };
      const P = arm([0, -4, 0], [.03, 1, 0], 200, 2.2, 26); for (let i = 0; i < 12; i++) { const g = i % 2 ? 1 : -1, z = at(P, .04 + .80 * i / 12); arm(z.p, nz([g * (1.05 - .5 * i / 12), .55 + .5 * R(), (R() - .5) * 1.1]), 96 - 4.5 * i, 1.4, 19); }
      if (o.cat) for (const Q of ends) for (let k = 0; k < 5; k++) { if (R() < .45) continue; const z = at(Q, .42 + .10 * k), v = nz(ad(ad([0, 0, 0], z.d, .7), round(z.d, k * GA), 1)); for (let j = 0; j < 7; j++) ball(ad(ad(z.p, v, 3 + j * 1.7), round(v, j * GA), 1.7), 1.6, tone([.50, .40, .14], [.76, .64, .30], R(), .5), { m: 5, kd: 3, k: .8 + .3 * R() }); }
      if (o.ber) for (const Q of ends) for (let k = 0; k < 4; k++) { if (R() < .4) continue; const z = at(Q, .40 + .13 * k), e = round(z.d, k * GA), c = ad(z.p, e, 6); for (let j = 0; j < 5; j++) { const b = ad(c, nz([cos(j * GA), sin(j * GA) * .8, .5]), 4.2), ripe = R(); ball(b, 2.7, ripe < .3 ? [.50, .10, .10] : ripe < .45 ? [.62, .24, .20] : tone([.05, .035, .05], [.16, .09, .13], R(), .5), { m: 7, kd: 3 }); } } };
    cell('faL', 405, 0, sprig(1)); cell('faL2', 406, 0, sprig(5)); cell('faF', 407, 0, sprig(2, { cat: 1 })); cell('faB', 408, 0, sprig(3, { ber: 1 }));
  });

  /* ---------- 2. the shapes ---------- */
  const card = (s, c, root, up, side, H, o) => { o.at = CE[c]; o.box = G.box[c]; card16(s, c, root, up, side, H, o); };
  /* what the tools of the living plants (055zzzzz4) draw with a name of this sheet comes out of this sheet */
  const mine = fn => { const was = card16; card16 = function (s, c, root, up, side, H, o) { if (CE[c] && c.length < 5 && /^(ta|fa)/.test(c)) { o.at = CE[c]; o.box = G.box[c]; } return was(s, c, root, up, side, H, o); }; try { fn(); } finally { card16 = was; } };
  /* tamarisk, four metres: seven or eight trunks lean out of one foot, some lie almost on the ground; the feathers begin at the knee and hang over at the edge */
  function tama(s, v, look, l) {
    const sd = [.23, .52, .81][v], R = rng16(sd + 71), Rc = rng16(sd * 7 + 72 + l), H = 4, W = [2.5, 2.9, 2.3][v], r = .085, stems = [8, 7, 9][v], n = [330, 130, 46][l], cs = [.90, 1.42, 2.35][l], low = .30, mid = [0, 1.7, 0], open = crown16(mid, W * 1.05, 1.9, .26), E = [];
    for (let i = 0; i < stems; i++) { const a = i / stems * 6.28 + R() * .7 + sd * 5, k = (i < 2 ? .25 : .55 + .30 * R()) * W, e = [cos(a) * k, H * (i < 2 ? .78 : .42 + .26 * R()), sin(a) * k], b = [cos(a) * r * 2, -.45, sin(a) * r * 2], m = [b[0] + (e[0] - b[0]) * (.42 + .3 * R()) + (R() - .5) * .3, H * (.13 + .15 * R()), b[2] + (e[2] - b[2]) * (.42 + .3 * R()) + (R() - .5) * .3], ph = R(); E.push([b, m, e, ph]);
      limb16(s, path119(b, m, e, [7, 4, 2][l], r * (.7 + .5 * R()), r * .22), { seg: [8, 5, 3][l], rep: 2, tile: .4, sh: p => (.5 + .5 * sm16(0, .5, p[1])) * (.45 + .4 * open(p)), w0: 0, w1: .35, ph, rf: l ? null : (a, t) => 1 + .14 * sin(a * 2 + t * 9 + i) + .05 * sin(a * 5 + t * 21) });
      if (l < 2) for (let g = 0; g < (l ? 1 : 3); g++) { const f = .42 + .17 * g, B = bez119(b, m, e, f), c = a + (g % 2 ? .9 : -.8), L = W * (.34 + .2 * R()); limb16(s, path119(B, [B[0] + cos(c) * L * .5, B[1] + .28, B[2] + sin(c) * L * .5], [B[0] + cos(c) * L, B[1] + .5 + .5 * R(), B[2] + sin(c) * L], l ? 2 : 4, r * .32, .010), { seg: l ? 3 : 5, rep: 1, tile: .4, sh: .5, w1: .5, ph }); } }
    for (let i = 0; i < n; i++) { const S1 = E[i % stems], u = (i + .5) / n, y = low + (H - low) * (1 - pow(1 - u, .75)) * .86, a = i * GA + Rc() * .5, prof = sqrt(max(0, 1 - pow(max(0, y - .55) / (H - .35), 2))) * (1 + .16 * sin(a * 3 + sd * 9)), lay = .55 + .45 * sqrt(Rc()), B = bez119(S1[0], S1[1], S1[2], .55 + .4 * Rc()), q = prof * W * lay, root = [B[0] * .22 + cos(a) * q * .78, y - .1, B[2] * .22 + sin(a) * q * .78], o1 = q / W, up = nrm82([cos(a) * (.35 + .85 * o1), 1 - .55 * o1 * (y < 1.6 ? 1.2 : .7), sin(a) * (.35 + .85 * o1)]), H1 = cs * (.78 + .44 * Rc()), tip = at16(root, up, H1 * .8), o = open(tip), z = Rc();
      card(s, look === 'f' && z < .62 ? 'taF' : look === 'b' && z < .38 ? 'taB' : z < .8 ? 'taT' : 'taT2', root, up, side16(up, Rc() * 6.28), H1, { n: nrm82([cos(a) * .8 * o1, .75, sin(a) * .8 * o1]), nk: .85, s0: o * .40, s1: o, w0: .3 + .3 * u, w1: 1, ph: S1[3], dr: Rc() * .9, fold: l ? 0 : .14, seg: l ? 1 : 2, droop: .10 + .16 * o1 }); }
  }
  /* faya, six metres: two or three trunks, a dense round crown */
  function faya(s, v, look, l) {
    const sd = [.23, .52, .81][v], H = [6, 5.6, 6.4][v]; crownTree16(s, { sd, H: 6, r: .15, fork: 1.5, W: [2.2, 2.5, 2.0][v], puffs: 15, pr: 1.02, n: [[340, 330, 350][v], 146, 58], heart: [13, 8, 5], cs: [.92, 1.32, 1.95], cells: [look === 'f' ? 'faF' : look === 'b' ? 'faB' : 'faL', 'faL', 'faL2'], stems: 2 + v % 2, tile: .5, dark: .30, rf: (a, t) => 1 + .09 * sin(a * 4 + t * 6 + sd * 9) * (1 - t) }, l);
  }
  const KIND = { tama16: { key: 'tama', H: 4, fn: tama, sway: .22, near: 17 }, faya16: { key: 'faya', H: 6, fn: faya, sway: .13, near: 16 } };
  try {
    PLANT16.tama = { mv: [.9, 1.7, 0, .26], ls: [.40, .05, 12, .10], ln: .5, sp: .22, dry: '#8E7750', yg: '#A3AE7C', bk: { s: [.35, .65, 0, 0], a: '#35322f', b: '#827d76', r: .022, m: .18 } };
    PLANT16.faya = Object.assign({}, PLANT16.laurel, { dry: '#97793F', yg: '#93A758', bk: { s: [.25, .15, .6, 0], a: '#3f362d', b: '#857664', r: .024, m: .7 } });
    WKEY16.tama = 'heath'; WKEY16.faya = 'laurel'; if (typeof HAUNT16 !== 'undefined') { HAUNT16.add('tama'); HAUNT16.add('faya'); }
    { const was = plWindKey; plWindKey = function (n) { return /^tama16/.test(n) ? 'heath' : /^faya16/.test(n) ? 'laurel' : was.apply(this, arguments); }; }
    Object.assign(TSP, { tama16: { n: 'Tamarisk', cost: 2, h: [3, 5], bark: [.42, .33, .26], tw: .6, sap: .5, ev: 1, soft: 1, pal: [[.36, .45, .32], [.38, .45, .32], [.40, .43, .30], [.42, .42, .29]] }, faya16: { n: 'Faya', cost: 3, h: [5, 7], bark: [.38, .32, .26], tw: .9, sap: .35, ev: 1, pal: [[.16, .27, .12], [.17, .28, .12], [.16, .26, .12], [.15, .25, .12]] } });
    for (const k of ['tama16', 'faya16']) { ISL119.add(k); if (!ITEMS['sap_' + k]) defI('sap_' + k, TSP[k].n + ' Sapling', 'mat'); } if (typeof MAP8_TREE !== 'undefined') { MAP8_TREE.tama16 = [110, 122, 92]; MAP8_TREE.faya16 = [54, 82, 40]; }
  } catch (e) { M.err = 'tables ' + e; }
  for (const k in KIND) for (let v = 0; v < 3; v++) for (const look of ['g', 'f', 'b']) for (const [suf, l] of [['', 0], ['M', 1], ['L', 2]]) {
    const K = KIND[k], name = k + look + v + suf; ib82Def(name, () => {}, l ? { yaw: true, sway: K.sway, H: K.H, push: [0, 0, 1, .45], near: 0 } : { yaw: true, sway: K.sway, H: K.H, push: [0, 0, 1, .45], near: K.near * 1.5, mid: K.near * 3.6 });
    const m = IB82.M[name]; m.near0 = l ? 0 : K.near; m.leaf16 = { key: K.key, base: k + look + v, lv: l, rec: null, sheet: G };
    m.build = m.b16 = s => { try { if (G.ok || G.bake()) mine(() => K.fn(s, v, look, l)); } catch (e) { M.err = M.err || name + ' ' + String(e && e.stack || e).slice(0, 300); } if (!s.V.length) for (let i = 0; i < 3; i++) corner16(s, [0, 0, 0], U16, 0, 0, 0, 1, 0, 1, 0); leaf16Sort(m, s); }; if (typeof LP16 !== 'undefined') LP16.made[name] = 1;
  }

  /* ---------- 3. where: near the sea nothing of the mountain. How far the sea is comes from the shore plants' own map ---------- */
  { const was = islandSp119; islandSp119 = function (tr) {
      const sp = was.apply(this, arguments); let d = 99; try { d = G.sea(tr.x, tr.z); } catch (_) {} const r = hash81(floor(tr.x * 3), floor(tr.z * 3), 2350), wild = sp === 'islpine' || sp === 'heath' || sp === 'laurel';
      if (d < 36) { if (wild) return r < (d < 20 ? .62 : .34) ? 'tama16' : r < .80 ? 'sabina119' : d < 16 ? 'palm119' : r < .90 ? 'palm119' : 'dragon'; if (d < 18 && r < .30 && sp !== 'dragonold') return 'tama16'; return sp; }
      if (sp === 'laurel' && r < .34 || sp === 'heath' && r < .20) return 'faya16'; if (sp === 'islpine' && r < .16) { const Z = zone119(tr.x, tr.z); if (Z.wet > .5 && Z.alt < 1500) return 'faya16'; } return sp; }; }

  /* ---------- 4. what it wears this month, how tall it stands, its trunk and its shadow. Shares of the months from the dated sightings [S for when, G for how many] ---------- */
  const FL = { tama16: [.05, .08, .16, .24, .34, .62, .80, .86, .74, .50, .20, .06], faya16: [.05, .20, .55, .60, .35, .08, 0, 0, 0, 0, 0, .02] }, BE = { tama16: [.55, .50, .32, .12, .04, 0, 0, .04, .10, .20, .34, .50], faya16: [.05, 0, 0, 0, .05, .30, .60, .75, .70, .50, .30, .12] };
  const month = () => { const F = HH.flowers16; if (F && F.month != null) return F.month + 11.5; return (typeof LW16 !== 'undefined' && LW16.y || 0) * 12 + 13.65; };   /* 0 is the middle of January */
  M.look = (sp, h) => { const m = month() % 12, a = floor(m), t = m - a, f = FL[sp][a] + (FL[sp][(a + 1) % 12] - FL[sp][a]) * t, b = BE[sp][a] + (BE[sp][(a + 1) % 12] - BE[sp][a]) * t; return h < f ? 'f' : 1 - h < b ? 'b' : 'g'; };
  { const was = plDressTree; plDressTree = function (tr, sp) {
      if (!KIND[sp]) return was.apply(this, arguments); const h = hash81(floor(tr.x * 5), floor(tr.z * 5), 2351), g = hash81(floor(tr.x * 5), floor(tr.z * 5), 2352), v = floor(h * 2.999), k = sp === 'tama16' ? .74 + .42 * g : .80 + .45 * g, w = k * (.92 + .2 * h); const mesh = sp + M.look(sp, g) + v;
      tr._vh = KIND[sp].H * k; tr._rad = (sp === 'tama16' ? .34 : .30) * k; tr._crown = (sp === 'tama16' ? 2.6 : 2.3) * k; tr._phase = 'live'; tr._sy = k; const tint = .94 + ((tr.seed || 0) * 7.13 % 1) * .12; PL.dress = { sp, mesh, sx: w, sy: k, sz: w, tint }; return tr._lk = mesh + ':' + k.toFixed(2); }; }
  { const was = shExtra831; shExtra831 = function (B, N, sd, near) { was.apply(this, arguments); for (const t of treeCanopies) { if (!KIND[t.sp] || t._fell || !near(t.x, t.z)) continue; const T = t.sp === 'tama16', h = t._vh || 4, R = h * (T ? .60 : .36), n = T ? 9 : 7; for (let i = 0; i < n; i++) { const a = i * GA + (t.seed || 0) * 10, d = R * sqrt((i + .5) / n); shCast(B, N, t.x + cos(a) * d, t.z + sin(a) * d, R * .32, R * .32, h * (T ? .18 : .5), h * (1 - .3 * (i + .5) / n), sd, T ? 105 : 120); } } }; }
  /* ---------- 5. no meadow on the beach: tufts, meadow flowers, broom and fern are taken off sand and shingle near the sea. Once each time the scatter or the edges are made anew ---------- */
  const beach = (x, z) => { try { if (G.sea(x, z) > 36) return false; const t = G119.A && g119At(x, z); return !!t && max(t.sand, t.black, t.pebble * .9) > .42 && !(t.grass > .5); } catch (_) { return false; } };
  M.beach = beach; M.swept = [0, 0]; const SOFT = new Set(['tuft', 'flw', 'broom', 'shrub']);   /* what does not come up through a mat of needles */
  { let seen = null; const was = scatterBuild82; scatterBuild82 = function () { const r = was.apply(this, arguments); if (seen !== SC82.items && SC82.items && G119.A) { const keep = q => q.k === 'rock' || !beach(q.x, q.z) && !(SOFT.has(q.k) && M.needle(q.x, q.z) > .42 && hash81(floor(q.x * 7), floor(q.z * 7), 2377) > .08), n = SC82.items.length; SC82.items = SC82.items.filter(keep); for (const g of SC82.grid.values()) g.items = g.items.filter(keep); M.swept[0] = n - SC82.items.length; seen = SC82.items; } return r; }; }
  { const was = l116EdgeBuild; l116EdgeBuild = function () { const r = was.apply(this, arguments); let n = 0; try { for (const c of EDGE116.cells.values()) { const it = c.it; let w = 0; for (let i = 0; i < it.length; i++) { if (beach(it[i][1], it[i][3]) || M.needle(it[i][1], it[i][3]) > .45) { n++; continue; } it[w++] = it[i]; } it.length = w; } EDGE116.n -= n; } catch (e) { M.err = 'edge ' + e; } M.swept[1] = n; return r; }; }

  /* ---------- 6. the pine wood's floor: a mat of needles under every wild pine and a little beyond its crown (the ground's own shader draws it, 038 g9needle), and hardly a tuft in it. [S] 5.7 cm of litter in a Canary pine wood
     (Molina and others, 2016); needles in threes, 20 to 30 cm long. The amount lies in the ground map's second channel, which on land was always nothing. Worked out again when the trees or the map are others, not in a picture ---------- */
  let nB = null, nT = null, nN = -1; M.litter = 0;
  M.needles = (B, X, Z) => { nB = B; nT = treeCanopies; nN = treeCanopies.length; let n = 0; const A = G119.A;
    for (const t of treeCanopies) { if (spOf(t) !== 'islpine' || t.planted) continue; const h = hash81(floor(t.x * 5), floor(t.z * 5), 2371), r = 3.6 + 2.0 * h, cx = t.x + .5 * (h - .3), cz = t.z + .9; n++;
      for (let z = max(0, floor(cz - r)); z <= min(Z - 1, cz + r); z++) for (let x = max(0, floor(cx - r)); x <= min(X - 1, cx + r); x++) { const i = (x + z * X) * 4; if (A && (A[i] > 60 || A[i + 1] > 60)) continue; if (terrainHeights[x + z * X] <= SEA) continue; const d = hypot(x + .5 - cx, z + .5 - cz) / r, w = min(1, max(0, 1.35 * (1 - d) + .12)) * (d < 1 ? 1 : 0); B[i + 1] = max(B[i + 1], w * 255 | 0); } }
    M.litter = n; };
  M.needle = (x, z) => { const B = G119.B; if (!B || x < 0 || z < 0 || x >= SX || z >= SZ) return 0; const i = floor(x) + floor(z) * SX; return terrainHeights[i] > SEA ? B[i * 4 + 1] / 255 : 0; };
  /* the trees are often planted after the ground was painted */
  const again = () => { if (!G119.B || !G119.up || nB === G119.B && nT === treeCanopies && nN === treeCanopies.length) return; try { M.needles(G119.B, SX, SZ); G119.up(1, G119.B); gl.activeTexture(gl.TEXTURE0); SC82.key = null; } catch (e) { M.err = 'needles ' + e; } };
  { const was = scatterDraw82; scatterDraw82 = function () { again(); return was.apply(this, arguments); }; }

  /* for whoever changes a twig or a shape with the studio open */
  M.again = () => { M.err = null; for (const k in KIND) for (let v = 0; v < 3; v++) for (const look of ['g', 'f', 'b']) for (const f of ['', 'M', 'L']) { const m = IB82.M[k + look + v + f]; if (m && m.buf) { gl.deleteBuffer(m.buf); m.buf = null; m.P = null; } } return G.again(); };
  M.kinds = KIND; M.mine = mine; return M;
})();
/* ===================== [SHORE TREES 16] END ===================== */
