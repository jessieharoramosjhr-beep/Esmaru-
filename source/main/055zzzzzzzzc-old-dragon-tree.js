/* ===================== [OLD DRAGON TREE 16] BEGIN · owner claudeA · HH.oldDragon16 =====================
   Jessie, 30 Dec 2026, about the sacred dragon tree in Lisuna's village: "it's looking like shit, low key", then "if it's unsavable, just make a new one", with
   photographs of the thousand-year-old tree at Icod and of others to look at (for the look only: nothing of them is in the game). Then: "if you work on something
   that's within the village and it just so happens to be something that is also outside the village, go ahead and replace that", and "make sure any models you make
   has proper collision built alongside it".

   The tree before this one (055zzb) was a scan whose trunk was one smooth funnel, with no branches under its leaves and the leaves baked into a skin. It could not be mended.

   What it is now, after the tree at Icod (docs/research/DRAGON-TREE.md):
     trunk    a bundle. [S] Clusters of aerial roots start at the lowest branches, grow down the trunk, cling to it and become part of it. So every great limb
              runs on down through the trunk to the ground as its own fold, with thinner roots wandering over them, and the furrows between them are dark.
     base     the folds flare and run out into the ground like wax that has melted.
     waist    narrowest a bit under half way up; there nine limbs leave together.
     crown    each limb forks, and each fork forks again, five times over, into five hundred ends: from below a net, from the side an umbrella as wide as the tree is tall.
     leaves   only at the ends: one rosette of sword leaves each, a thin cap over the net. Its berries stand in it in late summer and autumn.
     bark     055zzzzz5 (uBr.w 2): the scars of the leaves, brown and ringed on young limbs, silver and nearly smooth on the old trunk.
   It keeps the place, the name of its mesh, its sway, its haunting, its shadow, the cutting and the strips for the dead. The strips are tied to its real limbs.

   The island's other dragon trees get the same bark and the same leaves (kin). Their five ages, sizes and shapes are those of 055zzzzz4.

   Collision comes from the same skeleton as the mesh: how far the wood reaches at 40 turns and 9 heights (reach). The others are as thick to walk into as they are drawn.

   Cost: three levels from one skeleton. Near 86,000 triangles up to 34 m (the scan had 68,000 at every distance; a phone gets 50,000 up to 15 m), then 16,000, beyond 80 m
   4,000. The near one and the collision are worked out a little in every picture once you are within 75 m, and never on the rest of the island; until the near one is ready
   the middle one is drawn. Nothing is loaded for it (the scan was 1.1 MB). Off with ?oldtree=scan. */
const OLDDRAGON16 = { on: true, err: null, ms: 0, tris: {}, ends: 0 };
HH.oldDragon16 = (() => {
  const M = OLDDRAGON16; if (typeof limb16 !== 'function' || typeof card16 !== 'function' || !IB82.M.dragold82 || /[?&]oldtree=scan/.test(location.search)) { M.on = false; return M; }
  /* the world stretches the old tree as it draws it (054): the mesh is made for that, so what is written here is metres on the island */
  const K = [.90, 1.15, .90], H = 14.6, W = 7.3, N = 500, LIMBS = 9, WAIST = 5.1, FORK = 6.3;
  const TW = 6.2832, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mixv = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], len = v => Math.hypot(v[0], v[1], v[2]) || 1;
  const world = s => ({ v(x, y, z, nx, ny, nz, c) { const l = Math.hypot(nx, ny, nz) || 1, a = nx * K[0], b = ny * K[1], d = nz * K[2], k = l / (Math.hypot(a, b, d) || 1); s.v(x / K[0], y / K[1], z / K[2], a * k, b * k, d * k, c); } });
  let SK = null;
  /* ---------- the skeleton: the ends on their dome, then every fork gathers the nearest ends under it, the way boughs share a load ---------- */
  function skeleton() {
    if (SK) return SK; const R = rng16(6.17), ends = [];
    for (let i = 0; i < N; i++) {
      const q = Math.sqrt((i + .5) / N), az = i * 2.39996 + (R() - .5) * .5, edge = 1 + .07 * Math.sin(az * 3 + 1.1) + .05 * Math.sin(az * 5 + 4), low = 1 + .32 * Math.sin(az + 2.1) + .16 * Math.sin(az * 2 + .5), r = W * q * edge * (.95 + .09 * R());
      ends.push([Math.cos(az) * r, H - .55 - 1.35 * q * q - 2.9 * low * Math.pow(q, 5) + .42 * vn82(Math.cos(az) * r * .55 + 9, 3, Math.sin(az) * r * .55 + 5) - R() * .22, Math.sin(az) * r]);
    }
    const foot = [0, FORK - .5, 0], pull = [[.905, .875], [.79, .745], [.655, .60], [.50, .455], [.30, .27]], count = [235, 112, 52, 23, LIMBS]; let kids = ends.map(p => ({ p, n: 1, k: null, lv: -1 }));
    count.forEach((n, L) => {
      let C = []; if (L < 4) for (let i = 0; i < n; i++) C.push({ p: kids[Math.floor((i + .5) / n * kids.length)].p.slice(), k: [] });
      else for (let i = 0; i < n; i++) { const inner = i >= n - 3, a = inner ? i * 2.1 + .4 : i / (n - 3) * TW + .2, r = inner ? 1.1 : 3.6; C.push({ p: [Math.cos(a) * r, FORK + 4.5, Math.sin(a) * r], k: [] }); }
      for (let it = 0; it < 6; it++) { for (const c of C) c.k = []; for (const e of kids) { let b = C[0], bd = 1e9; for (const c of C) { const d = (c.p[0] - e.p[0]) ** 2 + ((c.p[1] - e.p[1]) * .7) ** 2 + (c.p[2] - e.p[2]) ** 2; if (d < bd) { bd = d; b = c; } } b.k.push(e); } for (const c of C) if (c.k.length) for (let a = 0; a < 3; a++) c.p[a] = c.k.reduce((m, e) => m + e.p[a], 0) / c.k.length; }
      C = C.filter(c => c.k.length); const f = pull[L];
      for (const c of C) { c.n = c.k.reduce((m, e) => m + e.n, 0); c.lv = L; const j = .16 + .1 * L; c.at = [foot[0] + (c.p[0] - foot[0]) * f[0] / (L ? pull[L - 1][0] : 1) + (R() - .5) * j, foot[1] + (c.p[1] - foot[1]) * f[1] / (L ? pull[L - 1][1] : 1) + (R() - .5) * j, foot[2] + (c.p[2] - foot[2]) * f[0] / (L ? pull[L - 1][0] : 1) + (R() - .5) * j]; c.p = c.at; }
      kids = C;
    });
    /* each limb goes on down the trunk: its fold sits on the side the limb leaves by. On the side of the steps (east and a little north) the foot is drawn in */
    kids.sort((a, b) => Math.atan2(a.p[2], a.p[0]) - Math.atan2(b.p[2], b.p[0])); const n = kids.length, folds = [];
    kids.forEach((c, i) => { const az = Math.atan2(c.p[2], c.p[0]), even = -Math.PI + (i + .5) / n * TW; let d = az - even; while (d > Math.PI) d -= TW; while (d < -Math.PI) d += TW; const a = even + d * .35, tw = .10 + .22 * R(), deep = 1 + (R() - .55) * .26, P = [];
      const wide = 1 - .30 * Math.pow(Math.max(0, Math.cos(a - tw + .5)), 2), fat = .80 + .46 * R(), rows = [[-.9, 2.5, .52], [-.1, 2.08, .56], [.3, 1.74, .54], [.9, 1.42, .52], [1.7, 1.17, .49], [2.6, 1.0, .46], [3.5, .88, .44], [4.4, .79, .43], [WAIST, .76, .42], [5.7, .82, .41], [FORK, .98, .39]];
      for (const [y, rho, r] of rows) { const h = clamp(y / FORK, 0, 1), inn = 1 - (1 - clamp(Math.hypot(c.p[0], c.p[2]) / 1.15, .2, 1)) * sm16(2.4, FORK - .4, y), b = a - tw * (1 - h) * .9 + .11 * Math.sin(y * 1.1 + i * 2.1) + .06 * Math.sin(y * 2.7 + i * 5), q = rho * inn * (1 + (deep - 1) * clamp(1.25 - y / FORK, 0, 1)) * (1 + .05 * Math.sin(y * 1.9 + i * 3.3)) * (y < 1.6 ? wide + (1 - wide) * clamp(y / 1.6, 0, 1) : 1); P.push({ p: [Math.cos(b) * q + .10 * Math.sin(y * .9), y, Math.sin(b) * q + .08 * Math.sin(y * .7 + 1)], r: r * fat * (1 + .13 * Math.sin(y * 1.7 + i * 1.7) + .06 * Math.sin(y * 4.1 + i * 2.9)) }); }
      c.fold = P; folds.push(P); });
    /* thinner roots that wander over the folds, some split in two on the way down, some end in the air */
    const roots = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TW + (R() - .5) * .3, top = 2.2 + 4.2 * R(), end = i % 5 === 2 ? top - 1.4 - R() : -.8, tw = (R() - .5) * .5, r0 = .06 + .1 * R() * R() + (i % 4 ? 0 : .06), P = [], m = 12;
      for (let j = 0; j <= m; j++) { const y = top + (end - top) * j / m, b = a - tw * (top - y) / 6 + .2 * Math.sin(y * 1.9 + i) + .06 * Math.sin(y * 5.3 + i * 3), wide = 1 - .30 * Math.pow(Math.max(0, Math.cos(b + .5)), 2) * clamp(1 - y / 1.6, 0, 1); P.push({ a: b, y, wide, up: sm16(0, .24, j / m) /* it starts thin, out of the bark: with its whole thickness at the top it looked like a board nailed to the trunk (31 Dec 2026) */, r: r0 * (.10 + .90 * sm16(0, .24, j / m)) * (end > 0 ? 1 - .75 * Math.pow(j / m, 3) : 1 + .7 * Math.pow(clamp(1 - y / 1.5, 0, 1), 2)) * (.86 + .28 * Math.sin(y * 4 + i * 2.7) * .5 + .14) }); }
      roots.push(P); }
    /* how far the bundle reaches at a height and an angle: the roots lie on it */
    const near = (p, P) => { let d = 9; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (p[1] < a.p[1] - .9 || p[1] > b.p[1] + .9) continue; const u = [b.p[0] - a.p[0], b.p[1] - a.p[1], b.p[2] - a.p[2]], v = [p[0] - a.p[0], p[1] - a.p[1], p[2] - a.p[2]], t = clamp((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (u[0] * u[0] + u[1] * u[1] + u[2] * u[2]), 0, 1), q = Math.hypot(v[0] - u[0] * t, v[1] - u[1] * t, v[2] - u[2] * t) - (a.r + (b.r - a.r) * t); if (q < d) d = q; } return d; };
    const bundle = p => { let d = 9; for (const P of folds) { const q = near(p, P); if (q < d) d = q; } return d; };
    for (const P of roots) for (const q of P) { let lo = .3, hi = 3.6; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (bundle([Math.cos(q.a) * m * q.wide, q.y, Math.sin(q.a) * m * q.wide]) < 0) lo = m; else hi = m; } const m = lo + q.r * .28 - (1 - q.up) * .07; q.p = [Math.cos(q.a) * m * q.wide, q.y, Math.sin(q.a) * m * q.wide]; }
    const toes = []; for (let i = 0; i < 17; i++) { const a = i / 17 * TW + (R() - .5) * .25, east = Math.pow(Math.max(0, Math.cos(a + .5)), 2), w = 1 - .34 * east, k = (.55 + .9 * R()) * (1 - .75 * east), b = a + (R() - .5) * .8, r = .2 + .17 * R();
      toes.push([[1.35, 1.25, .5], [1.75, .52, .95], [2.15, .16, 1], [2.45, -.06, .8], [2.75, -.34, .5]].map(([q, y, f], j) => { const t = Math.max(0, j - 1) / 3 * k; return { p: [Math.cos(a) * (j < 2 ? q : 1.75 + (q - 1.75) * k) * w + Math.cos(b) * t * .4, y, Math.sin(a) * (j < 2 ? q : 1.75 + (q - 1.75) * k) * w + Math.sin(b) * t * .4], r: r * f }; })); }
    return SK = { ends, limbs: kids, folds, roots, toes, bundle, near };
  }
  /* dark in the furrows: how much of the way out of the bundle is shut by its neighbours */
  const furrow = (own, p, d) => { let o = 0; for (const P of SK.folds) { if (P === own) continue; const q = SK.near([p[0] + d[0] * .16, p[1], p[2] + d[2] * .16], P); if (q < .22) o = Math.max(o, 1 - Math.max(0, q + .1) / .32); } return 1 - .82 * clamp(o, 0, 1); };
  /* what the builders do piece by piece: done at once, or written down to be done a few at a time */
  let jobs = null; const tube = (s, P, o) => { if (jobs) jobs.push(() => limb16(s, P, o)); else limb16(s, P, o); }, piece = f => { if (jobs) jobs.push(f); else f(); }, lite = () => S.phone1202 === true;
  function wood(s, l) {
    const S = skeleton(), top = p => .5 + .5 * sm16(.35, 1.02, Math.hypot(p[0], p[2]) / W * .85 + (H - p[1]) / H * .55), foot = p => .55 + .45 * sm16(0, .5, p[1]);
    /* a limb's own skin: folded and swollen, more so low on the trunk */
    const skin = (i, k) => l === 2 ? null : (a, f) => { const m = Math.pow(1 - f, .7) * k; return 1 + m * (.12 * Math.sin(a * 2 + i * 1.9 + f * 5) + .10 * Math.sin(a * 4 - f * 9 + i) + .07 * Math.sin(a * 7 + f * 17 + i * 3) + .035 * Math.sin(a * 11 - f * 31 + i * 5)) + .035 * Math.sin(f * 60 + i * 2 + Math.sin(a * 2) * 1.5); };
    S.limbs.forEach((c, i) => {
      const P = c.fold.map(q => ({ p: q.p, r: q.r })), e = P[P.length - 1], d0 = nrm82(sub119(e.p, P[P.length - 2].p)), L = len(sub119(c.p, e.p)), m = [e.p[0] + d0[0] * L * .36 + (c.p[0] - e.p[0]) * .22, e.p[1] + d0[1] * L * .36 + (c.p[1] - e.p[1]) * .2, e.p[2] + d0[2] * L * .36 + (c.p[2] - e.p[2]) * .22], r1 = rad(c.n);
      const n = l === 2 ? 2 : l ? 3 : 6; for (let j = 1; j <= n; j++) { const t = j / n, p = bez119(e.p, m, c.p, t); P.push({ p, r: e.r + (r1 * 1.05 - e.r) * Math.pow(t, .8) }); } c.dir = nrm82(sub119(c.p, bez119(e.p, m, c.p, .9))); knuckle(P, c.p, c.dir, r1 * 1.05, l);
      const Q = l === 2 ? P.filter((q, j) => !(j % 3) || j > P.length - 2) : l ? P.filter((q, j) => !(j % 2) || j > P.length - 3) : fine(P, 2), own = c.fold;
      tube(s, Q, { seg: [16, 9, 5][l], rep: 3, tile: .62, v0: i * .37, w0: 0, w1: .05, ph: i * .13, tip: [-.25, young(c.n) + .1], rf: skin(i, 1), sh: p => { if (p[1] > FORK + .7) return top(p); const a = Math.atan2(p[2] - axisAt(own, p[1], 2), p[0] - axisAt(own, p[1], 0)); return foot(p) * furrow(own, p, [Math.cos(a), 0, Math.sin(a)]); } });
    });
    tube(s, [[-.9, 1.7], [.2, 1.42], [1, 1.08], [2.6, .82], [4.4, .66], [5.6, .66], [FORK + .1, .5], [FORK + .5, .1]].map(([y, q]) => ({ p: [0, y, 0], r: q })), { seg: [12, 7, 5][l], rep: 4, tile: .62, ph: .5, sh: .2 });
    if (l < 2) S.roots.forEach((P, i) => { if (l && i % 2) return; tube(s, (l ? P.filter((q, j) => !(j % 2)) : P).slice().reverse(), { seg: l ? 4 : 7, rep: 1, tile: .34, v0: i * .3, rf: l ? null : (a, f) => 1 + .16 * Math.sin(a * 2 + f * 17 + i) + .08 * Math.sin(f * 41 + i), sh: p => foot(p) * (.55 + .45 * sm16(-.04, .12, S.bundle(p))) }); });
    /* the toes: the folds run out over the ground and under it */
    if (l < 2) S.toes.forEach((P, i) => { if (l && i % 2) return; tube(s, l ? P : fine(P, 2), { seg: l ? 4 : 7, rep: 1, tile: .4, v0: i * .31 % 1, rf: l ? null : (q, f) => 1 + .14 * Math.sin(q * 3 + f * 9 + i), sh: p => .4 + .6 * sm16(0, .55, p[1]) }); });
    /* the forks. [S] A branch grows some ten years, flowers and forks: each length is a little sausage, thin where it starts, thick where it ends */
    const draw = (from, r0, dir, c, depth) => { const r1 = rad(c.n), d = sub119(c.p, from), L = len(d), m = [from[0] + dir[0] * L * .24 + d[0] * .32, from[1] + dir[1] * L * .24 + d[1] * .25, from[2] + dir[2] * L * .24 + d[2] * .32], e = nrm82(sub119(c.p, m)), thin = l === 2 && r1 < .1, P = [];
      if (!thin) { const n = l === 2 ? 1 : c.k ? (l ? 2 : c.lv > 1 ? 5 : c.lv ? 4 : 3) : l ? 1 : L > 1 ? 2 : 1, rs = Math.min(r0 * .8, r1 * 1.12);
        for (let j = 0; j <= n; j++) { const t = j / n; P.push({ p: bez119(from, m, c.p, t), r: (rs * (1 - t) + r1 * t) * (l || n < 2 ? 1 : .90 + .19 * Math.sin(Math.PI * Math.pow(t, 1.5) * .8) + (n > 3 && j === 2 ? -.055 : 0)) }); }
        if (c.k && (l ? r1 > .14 : r1 > .11)) knuckle(P, c.p, e, r1, l);
        tube(s, P, { seg: l === 2 ? 3 : l ? (r1 > .14 ? 5 : 3) : r1 > .24 ? 9 : r1 > .13 ? 7 : r1 > .09 ? 6 : c.k ? 5 : 4, rep: r1 > .28 ? 3 : r1 > .13 ? 2 : 1, tile: .42, v0: Math.abs(c.p[0] * 3.1 + c.p[2] * 1.7) % 1, w0: .05 * depth, w1: .05 * depth + .05, ph: (c.p[0] * .7 + c.p[2] * 1.3 + 40) % 1, tip: [young(c.n * 1.5), young(c.n)], sh: top }); }
      if (c.k) for (const q of c.k) draw(at16(c.p, e, -r1 * .35), r1, e, q, depth + 1); else c.up = e; };
    for (const c of S.limbs) for (const q of c.k) draw(at16(c.p, c.dir, -rad(c.n) * .3), rad(c.n), c.dir, q, 1);
  }
  const rad = n => .062 * Math.pow(n, .46), young = n => clamp(1.12 - Math.log(n) / 4.4, 0, 1);
  const axisAt = (P, y, k) => { for (let i = 0; i < P.length - 1; i++) if (y <= P[i + 1].p[1]) { const t = clamp((y - P[i].p[1]) / (P[i + 1].p[1] - P[i].p[1]), 0, 1); return P[i].p[k] + (P[i + 1].p[k] - P[i].p[k]) * t; } return P[P.length - 1].p[k]; };
  /* where a limb hands over to its forks it ends in a round knuckle, not a cut pipe */
  function knuckle(P, p, d, r, l) { if (l || r < .16) { P.push({ p: at16(p, d, r * .7), r: r * .55 }); return; } P.push({ p: at16(p, d, r * .42), r: r * .90 }); P.push({ p: at16(p, d, r * .74), r: r * .62 }); P.push({ p: at16(p, d, r * .92), r: r * .2 }); }
  /* more rows along a tube, on a smooth curve through the ones it has */
  function fine(P, m) { const O = []; for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; for (let j = 0; j < m; j++) { const t = j / m, h = (x, y, z, w) => .5 * (2 * y + (z - x) * t + (2 * x - 5 * y + 4 * z - w) * t * t + (3 * y - x - 3 * z + w) * t * t * t); O.push({ p: [h(a.p[0], b.p[0], c.p[0], d.p[0]), h(a.p[1], b.p[1], c.p[1], d.p[1]), h(a.p[2], b.p[2], c.p[2], d.p[2])], r: h(a.r, b.r, c.r, d.r) }); } } O.push(P[P.length - 1]); return O; }
  /* ---------- the leaves ----------
     Near, every leaf is a blade of its own: a strip bent in the middle, skinned with a clean piece of the sword leaf in the sheet (055zzzzz3), so it takes the
     sun through it, the gloss and the rain like every other leaf. [S] 40 to 60 cm long, 3 to 4 cm wide, stiff, blue-green; the inner ones stand up,
     the outer ones sweep out and hang, and the dead ones hang on for a while under them. Further off a rosette is a few cards of the same leaf */
  const STRIP = [[122, 128, 472], [132, 138, 486], [124, 129, 460], [130, 136, 498]];
  function leafBlade(s, root, d, az, t, L, w, bend, o) {
    const a = side16(d, az), dir = q => nrm82([d[0] * Math.cos(q) + a[0] * Math.sin(q), d[1] * Math.cos(q) + a[1] * Math.sin(q), d[2] * Math.cos(q) + a[2] * Math.sin(q)]), u0 = dir(t), u1 = dir(t + bend); u1[1] -= .22 * bend; const u2 = nrm82(u1), sv = nrm82(cross82(u0, d)), C = STRIP[o.k & 3];
    const p0 = at16(root, u0, .03), p1 = at16(p0, u0, L * .48), p2 = at16(p1, u2, L * .52), f0 = nrm82(cross82(sv, u0)), f1 = nrm82(cross82(sv, u2)), up = n => { const k = n[0] * d[0] + n[1] * d[1] + n[2] * d[2] + n[1] * .5 < 0 ? -1 : 1; return [n[0] * k * .62 + o.n[0] * .5, n[1] * k * .62 + o.n[1] * .5, n[2] * k * .62 + o.n[2] * .5]; }, n0 = up(f0), n1 = up(f1);
    const V = (p, n, g, u, v, sh, sw) => corner16(s, g ? at16(p, sv, g) : p, n, sw, u, v, sh, o.dr, 1, o.ph), A = [p0, n0, -w * .34, C[0], 634, o.s0, .2], B = [p0, n0, w * .34, C[1], 634, o.s0, .2], D = [p1, n0, -w * .5, C[0], 560, o.s0 * .35 + o.s1 * .65, .5], E = [p1, n0, w * .5, C[1], 560, o.s0 * .35 + o.s1 * .65, .5], T = [p2, n1, 0, (C[0] + C[1]) / 2, C[2] + 4, o.s1, .95];
    V(...A); V(...B); V(...E); V(...A); V(...E); V(...D); V(...D); V(...E); V(...T);
  }
  const tilt = [.12, .62, 1.02, 1.32, .84, 1.5];
  function rosettes(s, l) {
    const S = skeleton(), R = rng16(4.4 + l), n = [0, 4, 3][l], sz = [0, .84, 1.24][l]; let at = -1;
    const few = !l && lite(); for (const e of S.ends) { const i = ++at; if (l === 2 && i % 2) continue; piece(() => {
      const q = Math.hypot(e[0], e[2]) / W, d = nrm82([e[0] / W * 1.05 * q, 1, e[2] / W * 1.05 * q]), ph = (e[0] * .7 + e[2] * 1.3 + 40) % 1, open = .62 + .38 * sm16(.1, .8, q + .4), az0 = R() * TW, k = .86 + .28 * R();
      if (!l) { const m = few ? q < .45 ? 10 : 14 : q < .45 ? 18 : 25, o = { n: d, ph, k: 0, dr: 0, s0: .16, s1: 1 }; for (let j = 0; j < m; j++) { const f = (j + .5) / m, t = .14 + 1.62 * Math.pow(f, .82) + (R() - .5) * .16; o.k = i + j; o.dr = R() * .86; o.s0 = open * (.36 - .14 * f); o.s1 = open * (1 - .15 * f); leafBlade(s, at16(e, d, .07 - .16 * f), d, az0 + j * 2.39996, t, (.80 + .18 * R() - .12 * f) * k, (few ? .118 : .080) + .02 * R(), .30 + .5 * f + .3 * R(), o); }
        /* the dead ones under it */
        for (let j = i % 3; j < 4; j++) { o.k = j; o.dr = .97 + .03 * R(); o.s0 = .3; o.s1 = .55; leafBlade(s, at16(e, d, -.1), d, az0 + j * 1.7, 2.0 + .5 * R(), .42 + .2 * R(), .042, .5 * R(), o); } return; }
      for (let j = 0; j < n; j++) { const az = az0 + j * 2.39996, t = l === 2 ? .5 + .4 * j : tilt[(j + i) % 6], a = side16(d, az), up = nrm82([d[0] * Math.cos(t) + a[0] * Math.sin(t), d[1] * Math.cos(t) + a[1] * Math.sin(t), d[2] * Math.cos(t) + a[2] * Math.sin(t)]), sv = nrm82(cross82(up, d)), nn = nrm82([d[0] * .45 + up[0] * .4, d[1] * .45 + .45, d[2] * .45 + up[2] * .4]);
        card16(s, i % 5 === 0 && t > 1.1 ? 'swordD' : 'sword', at16(e, d, -.05), up, sv, sz * k * (t < .3 ? .92 : 1), { n: nn, nk: .55, s0: open * .4, s1: open, w0: .24, w1: .62, ph, dr: R() * .86, seg: 1 }); } }); }
  }
  /* [S] pale panicles, then orange berries, standing over the leaves in late summer and autumn. A mesh of its own, drawn in its season */
  function fruit(s, l) { const S = skeleton(), R = rng16(8.8); S.ends.forEach((e, i) => { if (i % 4 !== 1 || l === 2 && i % 8 !== 1) return; const q = Math.hypot(e[0], e[2]) / W, up = nrm82([e[0] / W * .7 + (R() - .5) * .3, 1, e[2] / W * .7 + (R() - .5) * .3]); for (let j = 0; j < (l ? 1 : 2); j++) card16(s, 'panic', at16(e, up, .12), up, side16(up, R() * TW), .62 + .2 * R(), { n: up, nk: .7, s0: .8, s1: 1, w0: .24, w1: .7, ph: (e[0] * .7 + e[2] * 1.3 + 40) % 1, dr: .2 + .3 * R() }); }); }
  /* ---------- it takes the old tree's name ---------- */
  /* ---------- the near one, a little in every picture ----------
     It is 86,000 triangles: made in one picture it stopped the game for a fifth of a second on a fast computer. The wood is written first and the leaves after it, straight
     into one long list, so nothing has to be sorted or copied at the end; then it goes to the graphics chip in slices */
  let SINK = null, J = 0, woodJobs = 0, near = null, sent = 0; const SLICE = 27 * 4000;
  let made = null; function begin() { if (near) return; if (made && made.w) { rosettes(world(SINK), 0, jobs = made); jobs = null; near = made; made = null; J = 0; M.wood = 0; return; } if (SINK) return; SINK = { n: 0, V: new Float32Array(27 * (lite() ? 56000 : 92000)), v(x, y, z, a, b, c, k) { let V = this.V, n = this.n; if (n + 9 > V.length) { const G = new Float32Array(V.length + 27 * 8000); G.set(V); this.V = V = G; } V[n] = x; V[n + 1] = y; V[n + 2] = z; V[n + 3] = a; V[n + 4] = b; V[n + 5] = c; V[n + 6] = k[0]; V[n + 7] = k[1]; V[n + 8] = k[2]; this.n = n + 9; } };
    made = jobs = []; try { wood(world(SINK), 0); woodJobs = made.length; made.w = true; } finally { jobs = null; } }
  function step() { if (J >= near.length) return true; if (J === woodJobs) M.wood = SINK.n; near[J++](); return J >= near.length; }
  function done(m) { m.n0 = M.wood / 9; M.tris.dragold82 = SINK.n / 27; M.ready = true; m.near0 = 34; m.mid0 = 80; F119.lod(); SINK = near = made = null; }
  /* the list, its corners (as ib82Mesh keeps them) and the buffer, slice by slice; true when it can be drawn */
  function send(m) { const V = SINK.V, n = SINK.n; if (!sent) { m.old16b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.old16b); gl.bufferData(gl.ARRAY_BUFFER, n * 4, gl.STATIC_DRAW); m.P = new Int16Array(n / 3); m.k = 15 / 32767; } else gl.bindBuffer(gl.ARRAY_BUFFER, m.old16b);
    const e = Math.min(n, sent + SLICE); gl.bufferSubData(gl.ARRAY_BUFFER, sent * 4, V.subarray(sent, e)); for (let i = sent, o = sent / 3; i < e; i += 9) { m.P[o++] = Math.round(V[i] / m.k); m.P[o++] = Math.round(V[i + 1] / m.k); m.P[o++] = Math.round(V[i + 2] / m.k); }
    sent = e; if (e < n) return false; sent = 0; m.n = n / 9; m.buf = m.old16b; m.old16b = null; done(m); return true; }
  let old = null, oldAt = null, oldN = -1, oldI = 0; const sacred = () => { if (oldAt !== treeCanopies || oldN !== treeCanopies.length || old && (treeCanopies[oldI] !== old || !old.sacred81)) { oldAt = treeCanopies; oldN = treeCanopies.length; old = null; for (let i = 0; i < oldN; i++) if (treeCanopies[i] && treeCanopies[i].sacred81) { old = treeCanopies[i]; oldI = i; break; } } return old; };
  function ahead() {
    if (!M.on || !running || M.ready && REACH) return; const t = sacred(); if (!t || (camEx - t.x) ** 2 + (camEz - t.z) ** 2 > 75 * 75 || HH.slow16 && HH.slow16.busy && HH.slow16.busy()) return;
    const m = IB82.M.dragold82, t0 = performance.now(), end = t0 + (S.phone1202 === true ? 1.6 : 2.5);
    if (!REACH) { while (performance.now() < end && !reachStep()); return; }
    if (m.buf) { M.ready = true; return; } if (!LW16.ready || !leaf16Bake()) return;
    if (!near) { begin(); M.most = Math.max(M.most || 0, performance.now() - t0); return; } while (J < near.length) { step(); if (performance.now() > end) { M.most = Math.max(M.most || 0, performance.now() - t0); return; } } send(m); M.most = Math.max(M.most || 0, performance.now() - t0); }
  /* the background maker of meshes (036) leaves it to us */
  if (typeof warm119 === 'function') { const old = warm119; let out = false; warm119 = function () { if (!out && F119.warm && M.on) { const i = F119.warm.indexOf('dragold82'); if (i >= 0) F119.warm.splice(i, 1); out = true; } return old.apply(this, arguments); }; }
  if (F119.lod) { const old = F119.lod; F119.lod = function () { const r = old.apply(this, arguments); if (M.on && !M.ready && IB82.M.dragold82) IB82.M.dragold82.near = .01; return r; }; }
  HH.on('render:before', function () { try { ahead(); } catch (e) { M.err = String(e && e.stack || e).slice(0, 300); M.ready = true; } }, { id: 'olddragon16', owner: 'claudeA' });

  function install() {
    const t0 = performance.now(), D = IB82.M, o = { sway: .05, H: 12.7, yaw: false, push: [0, 0, 1, 0], gloss: 0 };
    PLANT16.dragold = Object.assign({}, PLANT16.dragon, { yg: '#A9B59A', g: 1.55 /* was 2.45, with half the sky's sheen: see others() below */, ls: [.22, .2, 18, .15], bk: { s: [.12, .46, .42, 0], a: '#4b4541', b: '#b3aaa2', r: .05, k: 2 } }); YEAR16.dragold = { yg: [0, .8, .5, .8] }; if (WKEY16) WKEY16.dragold = 'dragonold'; HAUNT16.add('dragold');
    for (const [suf, l] of [['', 0], ['M', 1], ['L', 2]]) for (const [name, fn] of [['dragold82', (s, l) => { wood(s, l); rosettes(s, l); }], ['dragold82fr', fruit]]) {
      const id = name + suf, was = D[id]; if (was) for (const b of ['buf', 'ibuf']) if (was[b]) { try { gl.deleteBuffer(was[b]); } catch (_) {} was[b] = null; }
      ib82Def(id, s => s, o); const m = D[id]; m.P = null; m.V = m.I = null; m.scan1500 = false; m.old16 = true; m.leaf16 = { key: 'dragold', base: name, lv: l, rec: null };
      m.build = m.b16 = s => { if (!leaf16Bake()) { m.leaf16 = null; return; } if (id === 'dragold82') { while (!near) begin(); while (!step()); s.V = SINK.V.subarray(0, SINK.n); done(m); return; } fn(world(s), l); leaf16Sort(m, s); M.tris[id] = s.V.length / 27; }; if (!suf) { m.near = m.near0 = 34; m.mid = m.mid0 = 80; } }
    M.ready = false; SINK = jobs = near = made = null; J = sent = 0; D.dragold82.near = .01; F119.lod();
    M.ends = skeleton().ends.length; cloth(); tips(); M.ms = performance.now() - t0;
  }
  /* the strips for the dead (013). The old ones are tied to limbs, the oldest highest. The new ones, for those who die in this story, are where a hand can reach:
     round the roots that run down the trunk, at the height of a chest or a head, away from the steps. Each point is [x, y, z, turn, share of its length] */
  function tips() {
    const S = skeleton(), all = [], low = [], turn = (x, z) => Math.atan2(x, z), pt = (p, y, a, k) => [p[0] / K[0], y / K[1], p[2] / K[2], a, k]; const walk = c => { if (!c.k) return; if (c.lv < 3) all.push(c); c.k.forEach(walk); }; S.limbs.forEach(walk); all.sort((a, b) => a.p[1] - b.p[1]);
    const T = []; for (let i = 0; i < 60; i++) { const c = all[Math.floor(i / 60 * all.length)]; T.push(pt(c.p, c.p[1] - rad(c.n) * .9, i * 2.4, 1)); }
    for (const P of S.roots) { const q = P.reduce((m, q) => Math.abs(q.y - 2.1) < Math.abs(m.y - 2.1) ? q : m), a = Math.atan2(q.p[2], q.p[0]); if (Math.abs(q.y - 2.1) > .5 || Math.cos(a + .5) > .72) continue; const o = q.r + .07; low.push(pt([q.p[0] + Math.cos(a) * o, 0, q.p[2] + Math.sin(a) * o], q.y, turn(Math.cos(a), Math.sin(a)), .62)); }
    M.tips = T; M.low = low; LOOK831.tips = T; LOOK831.tied = true; LOOK831.tipsLow = low.length > 3 ? low : T.slice(0, 20); LOOK831.tipsHigh = T.slice(30);
  }
  /* what is tied there: soft goatskin, no cloth. [S] the islanders had neither wool nor looms; a chronicle has the first men of an island in goatskins dyed yellow and red, and the reds tried out for it are pine bark, the root of tasaigo
     (Rubia fruticosa) and dragon's blood (docs/research/DRAGON-TREE.md, 31 Dec 2026). [G] so the dead are given a thong dyed with the tree's own blood. Cut with a stone blade: one width all the way, its edge paler where the dye did not
     go in, stiff enough to keep a curl, and the grain of the skin in darker creases. It was a flat red ribbon with two tails */
  function cloth() {
    ib82Def('strip831', s => { const n = 9, V = (p, m, c) => s.v(p[0], p[1], p[2], m[0], m[1], m[2], c), R = [];
      for (let i = 0; i <= n; i++) { const t = i / n, y = 1 - t, w = .44 * (.50 + .50 * sm16(0, .14, t)) * (1 + .07 * Math.sin(t * 13 + 1)) * (1 - .22 * sm16(.90, 1, t)), tw = 1.15 * Math.sin(t * 2.3) * t, x = .20 * Math.sin(t * 4.2), z = .50 * t + .16 * Math.sin(t * 5.4) + .34 * sm16(.70, 1, t) ** 2, c = Math.cos(tw), q = Math.sin(tw), cup = .13 * (1 - .5 * t), k = .62 + .30 * vn82(t * 7, 3, 1) + .14 * t;
        R.push([[x - w * c - q * cup, y, z + w * q * .5 + c * cup], [x, y, z], [x + w * c - q * cup, y, z - w * q * .5 + c * cup], [q - .45 * c, .12, c], [q, .1, c], [q + .45 * c, .12, c], k]); }
      const C = (r, e) => e ? [r[6] * 1.22 + .06, r[6] * 1.5 + .16, r[6] * 1.5 + .16] : [r[6] * .86, r[6] * .82, r[6] * .82];
      for (let i = 0; i < n; i++) { const a = R[i], b = R[i + 1]; for (const e of [0, 1]) { const A = C(a, e === 0), B = C(a, e === 1), D = C(b, e === 0), E = C(b, e === 1); V(a[e], a[3 + e], A); V(b[e], b[3 + e], D); V(b[e + 1], b[4 + e], E); V(a[e], a[3 + e], A); V(b[e + 1], b[4 + e], E); V(a[e + 1], a[4 + e], B); } }
      /* the knot, and its short other end */
      for (let k = 0; k < 6; k++) { const a = k * 1.0472, b = a + 1.0472, P = (q, y, r) => [Math.cos(q) * .34 * r, y, Math.sin(q) * .30 * r], o = q => nrm82([Math.cos(q), .25, Math.sin(q)]), d = [.58, .55, .55], l = [.80, .78, .78]; for (const [y0, r0, y1, r1] of [[.955, .7, .985, 1], [.985, 1, 1.02, .9], [1.02, .9, 1.045, .3]]) { V(P(a, y0, r0), o(a), d); V(P(b, y0, r0), o(b), d); V(P(b, y1, r1), o(b), l); V(P(a, y0, r0), o(a), d); V(P(b, y1, r1), o(b), l); V(P(a, y1, r1), o(a), l); } }
      { const a = [[.10, .985, .2], [.30, .975, .26], [.52, .885, .42], [.36, .865, .44]], m = nrm82([.3, .4, 1]), c = [.8, .84, .84]; for (const i of [0, 2, 1, 0, 3, 2]) V(a[i], m, c); } }, { sway: 0, H: 1 });
    /* the dye goes brown with the years, and the skin under it grey (013 stripLook831: who each of them is for stays as it was) */
    const old = stripLook831; stripLook831 = function (i) { const q = old.apply(this, arguments), age = q.low ? -1 : 1 - i / LOOK831.PAST_DEAD, v = q.r2 * .2 - .1; q.w *= .62; q.c = q.low ? [.36 + v * .2, .070, .040] : age > .66 ? [.300 + v * .3, .232 + v * .3, .182 + v * .3] : age > .33 ? [.265 + v * .3, .132 + v * .2, .088 + v * .2] : [.300 + v * .3, .088, .054]; return q; };
    /* heavier than cloth: by day the wind moves it less */
    if (typeof stripFlutter831 === 'function') { const was = stripFlutter831; stripFlutter831 = function () { const n = LOOK831.n || 0; return was.apply(this, arguments) * (.55 + .45 * Math.min(1, n)); }; }
  }

  /* ---------- the island's other dragon trees (Jessie, 30 Dec: what is remade for the village and also stands outside it is replaced there too) ----------
     The same five ages, sizes and shapes as before (055zzzzz4 dragon16), with this skin on their limbs and, near, every leaf a blade */
  function rosette(s, p, d, sz, open, dead, m, R, ph, l) {
    if (card16.keep16 === 0) return; /* a dead one stands without leaves (055zzzzzzzzk6): its blades stayed on as strips of bark a hand and a half wide */
    if (l) { const n = l === 2 ? Math.max(3, m >> 3) : Math.max(3, m >> 2); for (let i = 0; i < n; i++) { const az = i / n * TW + R() * .5, t = i % 3 === 2 && n > 3 ? .3 : i % 2 ? .8 : 1.15, a = side16(d, az), up = nrm82([d[0] * Math.cos(t) + a[0] * Math.sin(t), d[1] * Math.cos(t) + a[1] * Math.sin(t) + .1, d[2] * Math.cos(t) + a[2] * Math.sin(t)]), sv = nrm82(cross82(up, d)), N = nrm82([d[0] * .5 + up[0] * .3, d[1] * .5 + .5, d[2] * .5 + up[2] * .3]); card16(s, dead && i % 3 === 1 ? 'swordD' : 'sword', at16(p, d, -.03), up, sv, sz * (.9 + .25 * R()), { n: N, nk: .6, s0: open * .45, s1: open, w0: 0, w1: .8, ph, dr: R() * .9, seg: 1 }); } return; }
    const o = { n: d, ph, k: 0, dr: 0, s0: .16, s1: 1 }, az0 = R() * TW, wide = .072 + .05 * sz * .4; for (let j = 0; j < m; j++) { const f = (j + .5) / m, t = .12 + 1.6 * Math.pow(f, .85) + (R() - .5) * .16; o.k = j; o.dr = R() * .86; o.s0 = open * (.36 - .14 * f); o.s1 = open * (1 - .15 * f); leafBlade(s, at16(p, d, .06 - .14 * f), d, az0 + j * 2.39996, t, sz * (.98 + .24 * R() - .14 * f), wide * (.9 + .2 * R()), .28 + .5 * f + .3 * R(), o); }
    if (dead) for (let j = 0; j < 4; j++) { o.k = j; o.dr = .97 + .03 * R(); o.s0 = .3; o.s1 = .55; leafBlade(s, at16(p, d, -.08), d, az0 + j * 1.7, 2.0 + .5 * R(), sz * (.55 + .25 * R()), wide * .6, .5 * R(), o); }
  }
  /* limbs that gather the ends (as forks16 does), each length a sausage, its skin younger the thinner it is */
  function arms(s, ends, foot, lv, o) {
    let kids = ends.map(p => ({ p, n: 1 })); const l = o.l;
    lv.forEach((n, L) => { const f = o.pull[L]; let C = []; for (let i = 0; i < n; i++) C.push({ p: kids[Math.floor((i + .5) / n * kids.length)].p.slice(), k: [] });
      for (let it = 0; it < 4; it++) { for (const c of C) c.k = []; for (const e of kids) { let b = null, bd = 1e9; for (const c of C) { const d = (c.p[0] - e.p[0]) ** 2 + (c.p[1] - e.p[1]) ** 2 + (c.p[2] - e.p[2]) ** 2; if (d < bd) { bd = d; b = c; } } b.k.push(e); } for (const c of C) if (c.k.length) for (let a = 0; a < 3; a++) c.p[a] = c.k.reduce((m, e) => m + e.p[a], 0) / c.k.length; }
      C = C.filter(c => c.k.length); for (const c of C) { c.n = c.k.reduce((m, e) => m + e.n, 0); c.p = [foot[0] + (c.p[0] - foot[0]) * f[0], foot[1] + (c.p[1] - foot[1]) * f[1], foot[2] + (c.p[2] - foot[2]) * f[0]]; } kids = C; });
    const N = ends.length, wide = n => Math.max(.05, o.r * Math.pow(n / N, .42)), yg = n => clamp(.98 - .5 * Math.log(n) / Math.log(N), 0, 1);
    const draw = (from, r0, dir, c, first) => { const r1 = wide(c.n), d = sub119(c.p, from), L = len(d), rs = Math.min(r0 * .94, r1 * (first ? 1.7 : 1.1)), m = dir ? [from[0] + dir[0] * L * .24 + d[0] * .3, from[1] + dir[1] * L * .24 + d[1] * .22, from[2] + dir[2] * L * .24 + d[2] * .3] : [from[0] + d[0] * .56, from[1] + d[1] * .40, from[2] + d[2] * .56], e = nrm82(sub119(c.p, m));
      if (r1 >= o.min) { const n = l ? (c.k ? 2 : 1) : c.k ? 5 : 3, P = []; for (let j = 0; j <= n; j++) { const t = j / n; P.push({ p: bez119(from, m, c.p, t), r: (rs * (1 - t) + r1 * t) * (l ? 1 : .92 + .15 * Math.sin(Math.PI * Math.pow(t, 1.5) * .8)) }); } if (c.k) knuckle(P, c.p, e, r1, l);
        limb16(s, P, { seg: l === 2 ? 4 : l ? 5 : r1 > .2 || card16.keep16 === 0 ? 9 : r1 > .11 ? 7 : 5, rep: r1 > .28 ? 3 : r1 > .15 ? 2 : 1, tile: .42, v0: Math.abs(from[0] * 3 + from[2]) % 1, ph: (c.p[0] * .7 + c.p[2] * 1.3 + 40) % 1, tip: [first ? .42 : yg(c.n * 1.6), yg(c.n)], sh: o.sh, cap: !c.k && card16.keep16 === 0 ? 1 : 0 /* no leaves hide the end of a dead arm */ }); }
      for (const q of c.k || []) draw(at16(c.p, e, -r1 * .3), r1, e, q, false); };
    for (const c of kids) draw(foot, o.r * 1.02, null, c, true);
  }
  function kin(s, st, l, sd) {
    const R = rng16(sd + 21);
    if (st === 0) { rosette(s, [0, .02, 0], U16, .78, 1, false, 30, R, R(), l); return; }
    if (st === 1) { limb16(s, [{ p: [0, -.5, 0], r: .15 }, { p: [0, .12, 0], r: .115 }, { p: [.01, .55, .01], r: .082 }, { p: [.02, 1.22, 0], r: .088 }], { seg: [10, 6, 4][l], rep: 1, tile: .42, tip: [.5, .95], sh: p => .6 + .4 * sm16(0, .3, p[1]) }); rosette(s, [.02, 1.22, 0], U16, .8, 1, true, 38, R, R(), l); return; }
    const H = [0, 0, 3.4, 5.2, 8.2][st], N = [0, 0, 9, 42, 74][st], fork = [0, 0, 1.75, 1.9, 2.5][st], W = [0, 0, .95, 2.15, 3.55][st], r = [0, 0, .16, .36, .62][st], sz = [0, 0, .72, .56, .56][st] * (l === 2 && st > 2 ? 1.6 : l ? 1.15 : 1), ends = [], leaf = .34;
    for (let i = 0; i < N; i++) { const q = Math.sqrt((i + .5) / N), az = i * 2.39996 + R() * .35, y = H - leaf - (H - fork) * (st === 2 ? .22 : .36) * Math.pow(q, 2.2) - R() * .02 * H; ends.push([Math.cos(az) * W * q * (.92 + .14 * R()), y, Math.sin(az) * W * q * (.92 + .14 * R())]); }
    const foot = [0, fork, 0], k5 = 5 + Math.floor(sd * 3), root = (a, t) => 1 + (.05 + .1 * (1 - t)) * Math.sin(a * k5 + sd * 9 + t * 2.2 + .6 * Math.sin(a * 2)) + .045 * Math.sin(a * 11 + t * 6) + .03 * Math.sin(a * 17 - t * 9), age = [0, 0, .34, .16, .02][st];
    const open = p => .5 + .5 * sm16(.3, .95, Math.hypot(p[0], p[2]) / W * .8 + (p[1] - fork) / (H - fork) * .5), b = p => .56 + .30 * sm16(fork, H, p[1]);
    if (!l) roots16(s, rng16(sd + 72), [0, 0, 0], r * 1.1, st === 4 ? 7 : 5, [0, 0, .3, .55, .8][st], { rep: 3, tile: .55, tip: [0, 0] });
    limb16(s, [{ p: [0, -.8, 0], r: r * 1.75 }, { p: [0, .05, 0], r: r * 1.36 }, { p: [.01, .1 + r * .9, .01], r: r * 1.08 }, { p: [.02, fork * .55, .02], r: r * .97 }, { p: [0, fork - r * 1.05, 0], r: r * .97 }, { p: [0, fork - r * .4, 0], r: r * 1.0 }, { p: [0, fork, 0], r: r * .9 }, { p: [0, fork + r * .34, 0], r: r * .62 }, { p: [0, fork + r * .55, 0], r: r * .12 }], { seg: [26, 11, 6][l], rep: st > 3 ? 6 : st > 2 ? 4 : 2, tile: .52, tip: [age - .12, Math.max(.5, age + .2)], sh: p => (.55 + .45 * sm16(0, .5, p[1])) * (.6 + .4 * sm16(fork * 1.05, fork * .4, p[1])), rf: l === 2 ? null : root });
    if (card16.ends16) ends.splice(0, ends.length, ...card16.ends16(ends)); /* arms of a dead one have broken off */ arms(s, ends, [0, fork - r * .85, 0], st === 2 ? [3] : st === 3 ? [16, 6] : [26, 10, 5], { pull: st === 2 ? [[.55, .5]] : st === 3 ? [[.72, .72], [.6, .5]] : [[.78, .8], [.68, .66], [.55, .42]], r: r * .82, l, sh: b, min: l === 2 ? r * .2 : 0 });
    const each = st === 2 ? 1 : [st === 4 ? 4 : 3, 2, 1][l], gap = W / Math.sqrt(N) * .62, m = st === 2 ? 34 : l ? 16 : 16;
    ends.forEach((e, i) => { const ph = R(); for (let j = 0; j < each; j++) { const a = j / each * TW + R() * 1.2, k = each > 1 ? gap * (.55 + .45 * R()) : 0, p = [e[0] + Math.cos(a) * k, e[1] - k * .18 + (R() - .4) * .14, e[2] + Math.sin(a) * k], o = nrm82([p[0] / W * .8 + Math.cos(a) * .25, 1, p[2] / W * .8 + Math.sin(a) * .25]); if (l === 0 && j && card16.keep16 !== 0) limb16(s, [{ p: at16(e, o, -.24), r: .044 }, { p, r: .036 }], { seg: 4, rep: 1, tile: .42, tip: [.95, 1], ph, sh: .62 }); rosette(s, p, o, sz, open(p), (i + j) % 3 === 0, m, R, ph, l); }
      if (st > 2 && l < 2 && i % 7 === 3) { const up = nrm82([e[0] / W * .5, 1, e[2] / W * .5]); card16(s, 'panic', at16(e, up, .05), up, side16(up, R() * 6), .5, { n: up, s0: .7, s1: 1, w0: 0, w1: .6, ph: R(), dr: .3 }); } });
  }
  function others() { if (typeof dragon16 === 'function') dragon16 = kin; PLANT16.dragon.bk = { s: [0, .42, .5, 0], a: '#4f4a45', b: '#b0a89f', r: .035, k: 2.5 /* 2.5: the arms of the others are grey and tan, as in pictures from all over the islands; from afar they looked like red coral (31 Dec 2026) */ }; PLANT16.dragon.g = 1.4; /* was 2.2: every crown stood lighter than its own stem, pale turquoise from twenty metres off. In 24 photographs of them in the islands it is the other way round: a dark grey-green roof on a pale grey stem (1 Jan 2027) */ PLANT16.dragon.yg = '#A9B59A'; YEAR16.dragon = Object.assign({}, YEAR16.dragon, { yg: [0, .8, .5, .8] }); PLANT16.dragon.ls = [.22, .18, 18, .13]; /* .45 of the sky's sheen on every blade was the other half of it: a leaf with a dull bloom does not mirror the sky */
    /* the trunk that stops you is the one you see: 054 went by the age alone, and the drawn one was up to a hand thicker */
    if (typeof plDressTree === 'function') { const old = plDressTree, wide = [.1, .115, .19, .41, .8]; plDressTree = function (tr) { const k = old.apply(this, arguments); if (tr && k && tr._phase === 'live' && k.startsWith('dragS')) { const q = k.split(':'), a = wide[+k[5]] * Math.max(+q[1], +q[3]); if (a > tr._rad) tr._rad = a; } return tr && k && k !== 'gone' && tr.sacred81 && ripe() ? k + ':ripe' : k; }; }
    { const old = treeModel; treeModel = function (sp) { const r = old.apply(this, arguments); if (sp !== 'dragonold' || !ripe() || !r || r.length !== 1 || r[0][0] !== 'dragold82') return r; const f = r[0].slice(); f[0] = 'dragold82fr'; return [r[0], f]; }; } }
  const ripe = () => LW16.y > .60 && LW16.y < .94;

  /* ---------- it stands in the way as it looks (Jessie, 30 Dec: "make sure any models you make has proper collision built alongside it") ----------
     How far the wood reaches at each of 40 turns and 9 heights, measured once from the same skeleton the mesh is made of, roots and toes with it. Roots lower than a hand are stepped over */
  const HTS = [.26, .7, 1.2, 1.8, 2.5, 3.3, 4.2, 5.1, 6], NA = 40; let REACH = null;
  let RT = null, ri = 0;
  function reachStep() { const S = skeleton(), all = S.folds.concat(S.roots, S.toes); if (!RT) { RT = new Float32Array(HTS.length * NA); ri = 0; }
    for (let k = 0; k < 4 && ri < RT.length; k++, ri++) { const y = HTS[Math.floor(ri / NA)], a = ri % NA / NA * TW, c = Math.cos(a), q = Math.sin(a), p = [0, y, 0]; let t = 3.6; for (let k = 0; k < 40 && t > .5; k++) { let d = 9; p[0] = c * t; p[2] = q * t; for (const P of all) { const e = S.near(p, P); if (e < d) d = e; } if (d < .015) break; t -= Math.max(.02, Math.min(d, .5)); } RT[ri] = t; }
    if (ri < RT.length) return false; REACH = RT; RT = null; return true; }
  function reach() { while (!REACH) reachStep(); return REACH; }
  /* does something hw wide with its feet at y touch the wood? It is tested at its feet and up to a man's height, for a trunk that leans out over it */
  M.touches = (t, x, y, z, hw) => {
    const dx = x - t.x, dz = z - t.z, d = Math.hypot(dx, dz); if (d > 4.4 + hw) return false; const T = reach(), I = typeof DRAGON_TREE !== 'undefined' && DRAGON_TREE.inst, yaw = I && I.yaw || 0; let a = (Math.atan2(dz, dx) + yaw) / TW * NA; a = (a % NA + NA) % NA; const i = Math.floor(a) % NA, j = (i + 1) % NA, f = a - Math.floor(a), y0 = y - t.y; if (y0 > HTS[HTS.length - 1] || y0 < -1.2) return false;
    for (let h = 0; h < HTS.length; h++) { if (HTS[h] < y0 + .1 && h < HTS.length - 1 && HTS[h + 1] < y0 + .1) continue; if (HTS[h] > y0 + 1.7) break; const b = h * NA; if (d < T[b + i] * (1 - f) + T[b + j] * f + hw) return true; }
    return false; };
  M.reach = reach;
  if (typeof plTrunkHit === 'function') { const old = plTrunkHit; plTrunkHit = function (x, y, z, hw) {
    if (!M.on) return old.apply(this, arguments);
    const tree = sacred();
    if (!tree || Math.abs(x - tree.x) > 5 || Math.abs(z - tree.z) > 5 || tree._phase && tree._phase !== 'live') return old.apply(this, arguments);
    const was = tree._rad; tree._rad = 0; try { if (old.apply(this, arguments)) return true; } finally { tree._rad = was; } return M.touches(tree, x, y, z, (hw || .3) + .12); }; }

  try { others(); install(); } catch (e) { M.err = String(e && e.stack || e).slice(0, 500); M.on = false; try { console.error('old dragon tree', M.err); } catch (_) {} }
  M.skeleton = skeleton; M.redo = () => { SK = REACH = RT = null; install(); };
  return M;
})();
window.OLDDRAGON16 = OLDDRAGON16;
/* ===================== [OLD DRAGON TREE 16] END ===================== */
