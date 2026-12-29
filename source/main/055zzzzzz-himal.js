/* ===================== [HIMAL 16] BEGIN · owner claudeA · HH.himal16 =====================
   Jessie, 25 Dec 2026: "Also I feel like that graveyard feels European"; "Save it for later tho just in case the keilan people
   convert"; "Or it's used by the settlers in building". Jessie also sent the page on the necropolis of El Maipés that this is built from.

   Then: "It wouldn't make sense for their graves to be like in the middle of their town. I feel like there should be like a spot in
   specific where they would have it, and it would be like a sacred area to them", and: "the pale ones live in the cave ... a lot of them
   are the ancestors, but because the pale ones are in the caves, they have to change the way that they bury their dead a little bit".

   Three Keilan people who died before anyone landed lay beside the village hearth, under rounded English headstones round a cross of
   white paths. They lie at Himal now (the name was in the island's own list already): high ground above the sea, away from the village
   and from every cave mouth, with one path worn to it. The place is looked for once on each island, and kept in the save.
   Why there (docs/THE-CALLING.md): the dead used to be carried into the caves. Those who had died with the sickness in them got up in there,
   and the Pale have lived there since. The dead can't catch it, and a name does not bring a Pale One back (both Jessie, 25 Dec). So now they sit
   with a body the first night, and whoever lies still is carried here, beside mounds that are older than the sickness.

   What stands there
     the ancestors     three old mounds of broken basalt, oval or round, narrowing to a flat top [S]. One is built in two steps like a
                       small turret, for somebody of standing [S]. The old ones have slumped; lichen is on them.
     the known dead    a low oval of stones the length of a person, slabs on edge round the pit [S], paler and redder stones laid on top
                       [S], a flat slab with cut strokes (Kellan and Sela carve; [G]), a clay cup [G]. Feet to the sea (Game Bible).
     the wall          dry stone, partly fallen, open toward the hearth. People who are not Keilan lie outside it [S for the finding, G for us].
   The churchyard is kept, not removed
     building          settlers still build one from Services; it looks as it did, and their dead go there.
     conversion        when baptism is forced, when most of the village has taken it, or when you told Kellan you would use their ground:
                       a wooden cross goes up beside the wall and the newly baptised get the churchyard's stones. The old mounds stay as they are.
     the open rings    empty rings of stone outside the wall, for family who still walk in the caves. Oswin Reed's place is one too.
   In play
     a stone           stand by a mound and lay a stone on it, once a day. It stays there. Keilan who see it remember.
     stepping on them  Keilan who see it tell you.
   Research (docs/BURIAL.md): El Maipés was in use mostly in the 700s to 900s; pit and slab graves go on to the 1400s. So the big mounds are
   the ancestors', and the recent dead have the small graves.
   Saves: new optional fields on a person's record (way16, stones16, stoneDay16) and himal16 (where it is, how it is turned, its path).
   Old saves load; their dead are sorted when read, and the ground moves out of the village on the first tick. */
const HIMAL16 = { on: true, at: null, yaw: 0, path: [], none: false, asked: 0, trod: -1, ms: 0, last: null, own: null, slots: [], anc: [], chr: null, crossY: 0, cross: null, lay: null, sayT: 0, err: null, rings: [], st: { mounds: 0, heaps: 0, stones: 0, drawn: 0 }, told: null };
HH.himal16 = (() => {
  const H = HIMAL16, rock = HH.common16.rock, h1 = (a, b) => hash81(a, b, 163);
  /* ---------- shapes, baked once ---------- */
  /* the plan is drawn round 0,0 and turned by H.yaw, so that its way in looks down the path; every stone stands on the ground that is really there */
  const pos = (u, v) => { const c = Math.cos(H.yaw), n = Math.sin(H.yaw), o = H.own; return [o.cx + u * c + v * n, o.cz - u * n + v * c]; };
  const lift = (u, v) => { const o = H.own; if (!o) return 0; const q = pos(u, v), y = surf(q[0], q[1]) - o.y; return y > -4 && y < 4 ? y : 0; };
  const sm16 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const grit = (p, n) => { const v = vn82(p[0] * 9, p[1] * 9, p[2] * 9); return mix82([.085, .078, .07], [.2, .18, .155], v); };
  const PALE = [[.62, .59, .53], [.55, .53, .49], [.68, .64, .55]], RED = [[.4, .19, .13], [.46, .24, .16]];
  const base = i => scl82(BASALT82[Math.floor(h1(i, 1) * 6) % 6], .66 + h1(i, 2) * .3);
  function mound(s, o) {
    const cy = Math.cos(o.yaw || 0), sy = Math.sin(o.yaw || 0), T = o.tiers, y0 = (o.y || 0) + (o.old && o.big ? lift(o.x, o.z) : 0), seg = o.seg || 8, ring = o.ring || 5, li = o.old ? .75 : .1, W = o.w || .34;
    const at = (u, v) => [o.x + u * cy + v * sy, o.z - u * sy + v * cy]; let id = Math.floor(o.seed * 97);
    /* the side of a stone that is packed against the others gets no light: dark joints, as in any dry wall */
    const put = (u, v, y, rx, ry, rz, yaw, col, tilt, top) => { const q = at(u, v), l = Math.hypot(u, v) || 1, o2 = top ? q : at(u + u / l, v + v / l), ex = o2[0] - q[0], ez = o2[1] - q[1], Y = y0 + y, c0 = col || stoneCol82(base(id + 1), id + 1, li); id++;
      const c1 = (p, n) => { const d = ((p[0] - q[0]) * ex + (p[2] - q[1]) * ez) * (top ? 0 : .75) / rz + (p[1] - Y) * (top ? .95 : .6) / ry; return scl82(c0(p, n), .34 + .66 * sm16(-.75, .35, d)); };
      rock(s, { x: q[0], y: Y, z: q[1], rx, ry, rz, yaw: yaw + (o.yaw || 0), tilt: tilt || 0, seed: id * 1.37, seg, ring, cuts: 10, edge: 21, col: c1 }); };
    rock(s, { x: o.x, y: y0 + o.h * .32, z: o.z, rx: o.a * .84, ry: o.h * .56, rz: o.b * .84, yaw: o.yaw || 0, seed: o.seed, seg: 16, ring: 8, cuts: 12, edge: 4, col: grit });
    for (let t = 0; t < T; t++) {
      const f = t / T, k = 1 - (o.shrink ?? .42) * f, n = Math.max(6, Math.round(6.2832 * Math.sqrt((o.a * o.a + o.b * o.b) / 2) * k / W));
      for (let i = 0; i < n; i++) {
        const a = (i + (t % 2) * .5 + (h1(i, t + 40) - .5) * .3) / n * 6.2832, g = h1(i * 7 + t, o.seed * 13), out = o.old && g < .1, r = W * (.56 + h1(i, t + 9) * .2), u = Math.cos(a) * o.a * k, v = Math.sin(a) * o.b * k;
        if (out) { const e = 1.12 + h1(i, 77) * .3; put(Math.cos(a) * o.a * e, Math.sin(a) * o.b * e, .03, r * .8, r * .6, r * .9, h1(i, 5) * 6, null, 0); continue; }
        put(u, v, o.h * (f + .42 / T) - (o.old ? .04 + (h1(i, t + 3) - .5) * .09 : 0), W * .5, o.h / T * (.74 + h1(i, t + 21) * .2), r, -a, null, (h1(i, t + 30) - .5) * .5);
      }
    }
    const kt = 1 - (o.shrink ?? .42) * (1 - .5 / T), m = Math.round(o.a * o.b * kt * kt * (o.fill || 27));   /* the flat top */
    for (let i = 0; i < m; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / m) * .86, pale = h1(i, 51) < (o.pale || 0), w = (o.tw || W) * (.42 + h1(i, 52) * .24);
      put(Math.cos(a) * r * o.a * kt, Math.sin(a) * r * o.b * kt, o.h * .9 - (o.dish || 0) * (1 - r * r), w, w * .55, w * (.8 + h1(i, 53) * .5), h1(i, 54) * 6, pale ? stoneCol82((h1(i, 55) < .72 ? PALE : RED)[Math.floor(h1(i, 56) * 2)], i, .12) : null, (h1(i, 57) - .5) * .5, true); }
  }
  /* a flat slab with cut strokes: a count, and the notch of a hearth */
  function slab(s, x, y, z, yaw, tilt, n, seed) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt), K = 11, P = []; for (let i = 0; i < K; i++) { const a = i / K * 6.2832, r = .86 + h1(i, seed + 60) * .22; P.push([Math.cos(a) * .2 * r, Math.sin(a) * .27 * r]); }
    const W = (u, h, v) => { const y1 = h * ct - v * st, v1 = h * st + v * ct; return [x + u * cy + v1 * sy, y + y1, z - u * sy + v1 * cy]; }, N = (u, h, v) => { const y1 = h * ct - v * st, v1 = h * st + v * ct; return [u * cy + v1 * sy, y1, -u * sy + v1 * cy]; };
    const col = stoneCol82([.36, .345, .325], seed * 3, .15), tri = (a, b, c, nn) => { for (const q of [a, b, c]) { const p = W(...q), m = N(...nn); s.v(p[0], p[1], p[2], m[0], m[1], m[2], col(p, m)); } };
    for (let i = 0; i < K; i++) { const a = P[i], b = P[(i + 1) % K], e = nrm82([b[1] - a[1], 0, -(b[0] - a[0])]); tri([0, .045, 0], [b[0], .038, b[1]], [a[0], .038, a[1]], [0, 1, 0]); tri([a[0], .038, a[1]], [b[0], .038, b[1]], [b[0], -.03, b[1]], e); tri([a[0], .038, a[1]], [b[0], -.03, b[1]], [a[0], -.03, a[1]], e); }
    const cut = (u0, v0, u1, v1, w) => { const l = Math.hypot(u1 - u0, v1 - v0), ex = -(v1 - v0) / l * w, ez = (u1 - u0) / l * w, m = N(0, 1, 0), c = [.62, .6, .56]; for (const q of [[u0 + ex, v0 + ez], [u1, v1], [u0 - ex, v0 - ez]]) { const p = W(q[0], .049, q[1]); s.v(p[0], p[1], p[2], m[0], m[1], m[2], c); } };
    for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * .042; cut(u, .1 + h1(i, seed) * .02, u + (h1(i, seed + 1) - .5) * .02, -.01, .007); }
    cut(-.06, -.07, 0, -.15, .008); cut(.06, -.07, 0, -.15, .008); cut(-.06, -.07, .06, -.07, .007);
  }
  /* a small bowl of burnished clay, red where it was rubbed with ochre, smoked toward the foot. Every face looks the way its wall does: seen from the wrong side it was a black hole in the grass */
  function cup(s, x, z, y) { const pr = [[.03, 0], [.062, .012], [.082, .045], [.088, .075], [.08, .078], [.072, .046], [.02, .02]], S = 18, c = p => { const h = Math.min(1, Math.max(0, (p[1] - y) / .078)), n = vn82(p[0] * 30, p[1] * 30, p[2] * 30); return mix82(mix82([.27, .16, .11], [.36, .21, .14], n), mix82([.55, .30, .19], [.66, .40, .26], n), h * h * (3 - 2 * h)); };
    for (let r = 0; r < pr.length - 1; r++) for (let k = 0; k < S; k++) { const o = r < 4 ? 1 : -1, q = (i, j) => { const a = j / S * 6.2832; return [x + Math.cos(a) * pr[i][0], y + pr[i][1], z + Math.sin(a) * pr[i][0], Math.cos(a) * o * .9, r < 1 ? -.4 : r > 3 ? .62 : .3, Math.sin(a) * o * .9]; }, A = q(r, k), B = q(r + 1, k), C = q(r + 1, k + 1), D = q(r, k + 1);
      const tri = (a, b, d) => { const u0 = b[0] - a[0], u1 = b[1] - a[1], u2 = b[2] - a[2], w0 = d[0] - a[0], w1 = d[1] - a[1], w2 = d[2] - a[2], t = (u1 * w2 - u2 * w1) * a[3] + (u2 * w0 - u0 * w2) * a[4] + (u0 * w1 - u1 * w0) * a[5]; for (const p of t < 0 ? [a, d, b] : [a, b, d]) s.v(...p, c(p)); }; tri(A, B, C); tri(A, C, D); } }
  const sticks = (s, h, w, r, y0) => { const col = (p, d, t, a) => mix82([.17, .125, .085], [.34, .27, .19], vn82(p[0] * 40, p[1] * 5, p[2] * 40)), O = { seg: 7, cap: true, col };
    tube82(s, [{ p: [0, -.12, 0], r: r * 1.1 }, { p: [.012, h * .5, .008], r }, { p: [-.006, h, 0], r: r * .82 }], O); tube82(s, [{ p: [-w, y0 - .02, r * 1.3], r: r * .85 }, { p: [0, y0 + .008, r * 1.5], r: r * .95 }, { p: [w, y0 + .015, r * 1.2], r: r * .75 }], O);
    for (let i = 0; i < 5; i++) { const q = (i - 2) * r * .42; tube82(s, [[-1.5, -1.3], [-.2, -1.7], [1.5, -1.3], [1.7, .6], [1.5, 2.6], [0, 2.9], [-1.5, 2.6], [-1.7, .6], [-1.5, -1.3]].map(c => ({ p: [c[0] * r, y0 + (i % 2 ? 1 : -1) * c[0] * r * .8 + q, c[1] * r], r: r * .2 })), { seg: 4, col: p => mix82([.42, .34, .2], [.55, .46, .3], vn82(p[0] * 60, p[1] * 60, 3)) }); } };
  /* ground plan, from the middle of a 9 by 11 yard; the way in looks at the hearth */
  const ANC = [{ x: 1.95, z: -3.05, a: 1.4, b: 1.35, r: 1.2 }, { x: -2.2, z: 3.0, a: 1.35, b: 1.12, r: .95 }, { x: 2.5, z: 3.15, a: 1.1, b: .98, r: .8 }];
  const RX = 4.35, RZ = 5.35, GATE = Math.atan2(-RX * .72, -RZ * .72), rim = a => { const c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), 3.2) + Math.pow(Math.abs(s), 3.2), -1 / 3.2); return [c * k * RX, s * k * RZ]; };
  const gate = p => Math.hypot(p[0] + RX * .74, p[1] + RZ * .74) < 1.25;
  function old(s, far) {
    const q = far ? { seg: 5, ring: 3, w: .62, fill: 5 } : {};
    mound(s, Object.assign({ x: ANC[0].x, z: ANC[0].z, a: 1.4, b: 1.35, h: .56, yaw: .2, tiers: far ? 1 : 3, shrink: .1, seed: 1.3, old: true, big: true }, q)); mound(s, Object.assign({ x: ANC[0].x, y: .48, z: ANC[0].z, a: .92, b: .88, h: .5, yaw: .6, tiers: far ? 1 : 3, shrink: .14, seed: 2.1, old: true, big: true, pale: .55 }, q));
    mound(s, Object.assign({ x: ANC[1].x, z: ANC[1].z, a: 1.35, b: 1.12, h: .62, yaw: .5, tiers: far ? 1 : 3, shrink: .5, dish: .2, seed: 3.7, old: true, big: true, pale: .2 }, q)); mound(s, Object.assign({ x: ANC[2].x, z: ANC[2].z, a: 1.1, b: .98, h: .5, yaw: -.4, tiers: far ? 1 : 3, shrink: .5, dish: .1, seed: 4.9, old: true, big: true, pale: .3 }, q));
    const step = far ? .8 : .4; let a = 0, i = 0;
    while (a < 6.2832) { const p = rim(a), t = rim(a + .02), yaw = -Math.atan2(t[1] - p[1], t[0] - p[0]), g = gate(p), g2 = vn82(p[0] * .55 + 7, 3, p[1] * .55), hgt = g ? 0 : g2 < .34 ? 1 : g2 < .7 ? 2 : 3, ly = lift(p[0], p[1]); i++;
      for (let c = 0; c < Math.min(hgt, far ? 1 : 3); c++) { const w = step * (.5 + h1(i, c + 90) * .1) * (c ? .88 : 1), ry = (far ? .3 : .13 + h1(i, c + 80) * .05) * (c ? .85 : 1); rock(s, { x: p[0] + (h1(i, c + 70) - .5) * .1, y: ly + (far ? .12 : .08 + c * .2), z: p[1] + (h1(i, c + 71) - .5) * .1, rx: w, ry, rz: .17 + h1(i, c + 72) * .07, yaw: yaw + (h1(i, c + 73) - .5) * .4, tilt: (h1(i, c + 74) - .5) * .3, seed: i * 2.3 + c * .7, seg: far ? 5 : 8, ring: far ? 3 : 5, cuts: 10, edge: 21, col: stoneCol82(base(i * 3 + c), i + c * 5, c ? .5 : .75) }); }
      if (!far && !g && hgt < 3 && h1(i, 60) < .5) { const o = 1.05 + h1(i, 61) * .13; rock(s, { x: p[0] * o, y: ly + .03, z: p[1] * o, rx: .13, ry: .09, rz: .16, yaw: h1(i, 62) * 6, seed: i * 1.9 + 300, seg: 6, ring: 4, cuts: 8, col: stoneCol82(base(i + 900), i, .6) }); }
      a += step / Math.hypot((t[0] - p[0]) / .02, (t[1] - p[1]) / .02); }
    if (!far) for (let k = 0; k < 70; k++) { const a2 = h1(k, 31) * 6.2832, r = Math.sqrt(h1(k, 32)) * .94, p = rim(a2), z = .03 + h1(k, 33) * .05; rock(s, { x: p[0] * r, y: lift(p[0] * r, p[1] * r), z: p[1] * r, rx: z, ry: z * .7, rz: z * 1.2, yaw: k, seed: k + 700, seg: 5, ring: 3, cuts: 7, col: stoneCol82(base(k + 60), k, .3) }); }
  }
  ib82Def('himal16old', s => old(s, false), { near: 34 }); ib82Def('himal16oldL', s => old(s, true));
  for (let v = 0; v < 4; v++) { const fresh = v === 3, one = far => s => {
    if (fresh && !far) rock(s, { x: 0, y: -.02, z: 0, rx: 1.22, ry: .07, rz: .8, seed: 9.1, seg: 20, ring: 6, cuts: 14, edge: 3, col: p => mix82([.075, .055, .04], [.17, .125, .09], vn82(p[0] * 7, 2, p[2] * 7)) });
    mound(s, Object.assign({ x: 0, z: 0, a: .98 + (v % 3) * .05, b: .6 - (v % 3) * .03, h: .34 + (v % 2) * .05, tiers: far ? 1 : 2, shrink: .34, w: .25, tw: .2, fill: 96, seed: 11.3 + v * 2.7, old: v === 1, pale: .5 }, far ? { seg: 5, ring: 3, w: .5, tw: .5, fill: 10 } : {})); if (far) return;
    for (let i = 0; i < 9; i++) { const a = (i + .3) / 9 * 6.2832; rock(s, { x: Math.cos(a) * 1.06, y: .06, z: Math.sin(a) * .68, rx: .045, ry: .19 + h1(i, v) * .05, rz: .2, yaw: -a, tilt: (h1(i, v + 4) - .5) * .3, seed: i + v * 20, seg: 7, ring: 5, cuts: 10, edge: 16, col: stoneCol82(base(i + v * 9), i, fresh ? .05 : .5) }); }
    slab(s, -.42, .41, .02, 1.4 + v * .2, .12, 3 + v, v * 7 + 2); };
    ib82Def('himal16m' + v, one(false), { near: 26 }); ib82Def('himal16m' + v + 'L', one(true)); }
  /* An open ring (a grave with nobody in it, kept clear) and a settler's grave (dug earth, a cross of sticks, stones to hold it) are laid stone by stone and
     clod by clod, each on the ground under it (pieces and earth, below): made in one piece they lay level on a slope, half of them inside the hill. */
  for (let v = 0; v < 4; v++) ib82Def('himal16rs' + v, s => rock(s, { x: 0, y: .055, z: 0, rx: .115 + v * .012, ry: .135 + (v % 2) * .04, rz: .19 - v * .012, tilt: (v - 1.5) * .12, seed: v * 9.7 + 50, seg: 10, ring: 7, cuts: 12, edge: 20, col: stoneCol82(v === 3 ? PALE[1] : base(v * 7 + 33), v + 3, .35) }));
  ib82Def('himal16stake', s => { sticks(s, .84, .26, .024, .6); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.2832 + .5; rock(s, { x: Math.cos(a) * .11, y: .025, z: Math.sin(a) * .11, rx: .07, ry: .06, rz: .085, yaw: i * 2, seed: i + 40, seg: 7, ring: 5, cuts: 9, col: stoneCol82(base(i + 30), i, .2) }); } });
  const BIT = ['himal16rs0', 'himal16rs1', 'himal16rs2', 'himal16rs3', 'himal16stake'];
  ib82Def('himal16cross', s => { sticks(s, 2.25, .62, .062, 1.68); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832; rock(s, { x: Math.cos(a) * .2, y: .05, z: Math.sin(a) * .2, rx: .13, ry: .12, rz: .15, yaw: i * 2, seed: i + 80, seg: 7, ring: 5, col: stoneCol82(base(i + 15), i, .1) }); } });
  /* the burial list by the way in lay in a plain box: a folded goatskin leaf on a flat stone now, a pebble on it against the wind (the houses show their leaves the same way, 012) */
  ib82Def('himal16leaf', s => { rock(s, { x: 0, y: .02, z: 0, rx: .37, ry: .085, rz: .3, seed: 6.4, seg: 16, ring: 7, cuts: 14, edge: 6, col: stoneCol82(base(41), 5, .35) });
    const hide = p => mix82([.40, .32, .22], [.60, .51, .37], vn82(p[0] * 22, p[1] * 60, p[2] * 17) * .7 + vn82(p[0] * 90, 3, p[2] * 90) * .3);
    lump82(s, { x: -.01, y: .107, z: .01, rx: .225, ry: .012, rz: .165, yaw: .3, seg: 14, ring: 4, rough: .16, sq: .55, seed: 3, col: hide }); lump82(s, { x: .02, y: .126, z: -.005, rx: .195, ry: .011, rz: .125, yaw: .42, seg: 14, ring: 4, rough: .2, sq: .55, seed: 8, col: hide });
    rock(s, { x: .09, y: .15, z: -.03, rx: .05, ry: .032, rz: .04, yaw: 1, seed: 2.2, seg: 8, ring: 6, cuts: 10, edge: 7, col: stoneCol82([.2, .19, .185], 2, 0) }); });
  { const was = SKIN16.STONE; SKIN16.STONE = { test: n => was.test(n) || /^himal16(old|m\d|peb|rs)/.test(n) }; }   /* the broken basalt of the house walls and boulders (055zzzzz1) */
  ib82Def('himal16cup', s => cup(s, 0, 0, 0)); ib82Def('himal16peb', s => rock(s, { x: 0, y: 0, z: 0, rx: .075, ry: .045, rz: .06, seed: 3.3, seg: 8, ring: 6, cuts: 12, edge: 5, col: stoneCol82([.66, .63, .56], 4, 0) }));

  /* ---------- whose ground is it ---------- */
  const inVillage = p => p.tid === 'graveyard' && Math.hypot(p.x - spawn.cx - 8, p.z - spawn.cz - 8) < 3;
  const founding = p => p.tid === 'graveyard' && (H.at ? p.x === H.at[0] && p.z === H.at[1] : inVillage(p));
  /* a place of its own: high ground close above the sea, open to the sky, out of sight of the village, far from every cave mouth. [S] El Maipés lies apart, on a lava field; [G] the numbers */
  function seek(loose) { const shore = HH.herShore16 && HH.herShore16.at ? HH.herShore16 : null;
    const cx = spawn.cx, cz = spawn.cz, T = terrainHeights, R0 = loose ? 34 : 46, R1 = loose ? 130 : 96, hole = [], out = [], land = [];
    try { for (const c of TC112.caves) hole.push([c.mx, c.mz]); } catch (_) {} try { for (const m of CAVES16.mouths) hole.push([m.x, m.z]); } catch (_) {}
    for (const p of props) if (/dock|landing|pier|canoe/.test(p.tid)) land.push([p.cx, p.cz]); try { const L = HH.shore18.state().land; if (L) land.push([L.x, L.z]); } catch (_) {}
    const far = (A, x, z) => { let d = 1e9; for (const q of A) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); return d; };
    for (let z = Math.max(14, cz - R1 | 0); z < Math.min(SZ - 14, cz + R1); z += 2) for (let x = Math.max(14, cx - R1 | 0); x < Math.min(SX - 14, cx + R1); x += 2) {
      const d = Math.hypot(x - cx, z - cz); if (d < R0 || d > R1 || shore && (shore.near(x, z) || shore.close(x, z) < 15 || HH.fourDoors16 && HH.fourDoors16.yard(x, z, 14))) continue;   /* the way from Lisuna's rock goes past the dead, never over them */
      const h = T[x + z * SX]; if (h < SEA + (loose ? 3 : 5) || h > SEA + 34) continue;
      let lo = h, hi = h, no = false; for (let a = -6; a <= 6 && !no; a += 2) for (let b = -7; b <= 7; b += 2) { const i = x + a + (z + b) * SX, q = T[i]; if (q < lo) lo = q; if (q > hi) hi = q; if (hi - lo > (loose ? 3 : 2) || lotAt[i] || roadG[i]) { no = true; break; } } if (no) continue;
      let sea = 99, open = 0; for (let k = 0; k < 16; k++) { const c = Math.cos(k * .3927), n = Math.sin(k * .3927); for (let r = 6; r <= 30; r += 2) { const X = Math.round(x + c * r), Z = Math.round(z + n * r); if (X < 1 || Z < 1 || X >= SX - 1 || Z >= SZ - 1 || T[X + Z * SX] < SEA) { if (r < sea) sea = r; open++; break; } } } if (sea < 8 || sea > (loose ? 30 : 22)) continue;
      const dc = far(hole, x, z), dl = far(land, x, z); if (dc < (loose ? 26 : 45) || dl < (loose ? 18 : 30)) continue;
      let near = 0; for (const t of treeCanopies) { const q = Math.hypot(t.x - x, t.z - z); if (q < 6.5) { near = 99; break; } if (q < 13) near++; } if (near > 90) continue;
      for (const p of props) if (Math.hypot(p.cx - x, p.cz - z) < 9) { no = true; break; } if (no) continue; try { for (const q of VALE63.structures) if (Math.hypot(q.x + 6 - x, q.z + 6 - z) < 30) { no = true; break; } } catch (_) {} if (no) continue;
      let rock = 0; for (let a = -4; a <= 4; a += 4) for (let b = -4; b <= 4; b += 4) { const g = world[IDX(x + a, T[x + a + (z + b) * SX], z + b)]; if (g !== GRASS && g !== DIRT) rock++; }
      out.push({ x, z, h, s: Math.min(h - SEA, 16) * .2 + open * .28 + Math.min(dc, 140) * .02 + rock * .16 - near * .45 - (hi - lo) * .8 - Math.abs(d - 64) * .035 - Math.abs(sea - 12) * .06 });
    }
    return out.sort((a, b) => b.s - a.s);
  }
  const wayTo = (q, n) => { const y = groundY(q.x, q.z) + 1, a = [Math.floor(spawn.cx), Math.floor(spawn.cz) + 3], ids = findPath(a[0], groundY(a[0], a[1]) + 1, a[1], nearGoal(q.x + .5, q.z + .5, y, 1.6), q.x, y, q.z, n); return ids && ids.length ? ids : null; };
  function settle() {
    const t0 = performance.now(), old = props.find(inVillage); if (H.at || H.none || !old) return false; let best = null, way = null;
    for (const loose of [false, true]) { const L = [], C = seek(loose); for (const q of C) { if (L.some(o => Math.hypot(o.x - q.x, o.z - q.z) < 9)) continue; L.push(q); if (L.length > 9) break; }
      /* the first that a person can walk to without a long search: gravediggers and mourners go there too */
      for (const n of [2600, 30000]) { for (const q of L) { const w = wayTo(q, n); if (w && w.length < 210) { best = q; way = w; break; } } if (best) break; } if (best) break; }
    H.ms = Math.round(performance.now() - t0); if (!best) { H.none = true; return false; }
    const xz = i => [i % SX + .5, Math.floor(i / SX) % SZ + .5], cut = way.findIndex(i => { const q = xz(i); return Math.hypot(q[0] - best.x - .5, q[1] - best.z - .5) < 8.2; }), e = xz(way[cut < 0 ? way.length - 1 : cut]);
    const x = best.x - 4, z = best.z - 5; removeProp(old, false); H.at = [x, z]; H.yaw = Math.atan2(-RZ * .72, -RX * .72) - Math.atan2(e[1] - best.z - .5, e[0] - best.x - .5);
    const p = addProp('graveyard', x, groundY(best.x, best.z) + 1, z, 0, {}); H.own = p; H.path = way.slice(0, cut < 0 ? way.length : cut + 1).map(i => i % (SX * SZ)); { const g = pos(-RX * .74, -RZ * .74), N = 10; for (let k = 1; k <= N; k++) { const X = Math.floor(e[0] + (g[0] - e[0]) * k / N), Z = Math.floor(e[1] + (g[1] - e[1]) * k / N); H.path.push(X + Z * SX); } }
    /* the note that lay by Elin Vale's grave goes with her */
    try { const c = LORE63.sites.find(q => q.id === 'burial'); if (c) { const k = props.find(q => q.tid === 'vale_clue' && q.x === c.x && q.z === c.z); if (k) { const g = pos(-RX * .74 - 1.3, -RZ * .74 + .2), X = Math.floor(g[0]), Z = Math.floor(g[1]), Y = groundY(X, Z) + 1; removeProp(k, false); addProp('vale_clue', X, Y, Z, 0, {}); c.x = X; c.y = Y; c.z = Z; } } } catch (_) {}
    H.trod = -1; H.last = null; CEM63.dirty = true; fresh(); return true;
  }
  /* the shapes that follow the ground are baked again for another island */
  function fresh() { for (const n of ['himal16old', 'himal16oldL']) { const m = IB82.M[n]; if (m && m.buf) { try { gl.deleteBuffer(m.buf); } catch (_) {} m.buf = null; m.V = null; m.n = 0; } } }
  /* people walk there every day, so the way stays bare (the same trodden cells as every other desire line, 055zzy) */
  function tread() { H.trod = dayCount; const A = window.TREAD16; if (!A || !A.add) return; const bare = i => { if (i >= 0 && i < SX * SZ && A.countable(i) && A.tread[i] < 1500) A.add(i, 1500 - A.tread[i]); }; for (const i of H.path) bare(i); /* and the ground inside the open rings is kept clear */ for (const q of H.rings) bare(Math.floor(q.x) + Math.floor(q.z) * SX); }
  { const was = foundTown; foundTown = function () { const r = was.apply(this, arguments); H.at = null; H.none = false; H.path = []; H.asked = 0; try { settle(); } catch (e) { H.err = String(e && e.stack || e); } return r; }; }
  /* sacred: nothing is built on it or close round it */
  { const was = canPlaceProp; canPlaceProp = function (t, x, y, z) { const o = H.own; if (o && H.at && t && (t.coin > 0 || t.svc || t.lot) && Math.hypot(x + (t.w || 1) / 2 - o.cx, z + (t.d || 1) / 2 - o.cz) < 12) return 'This is Himal. The Keilan will have nothing built here.'; return was.apply(this, arguments); }; }
  const baptised = e => { try { const R = p118Of(e); return !!(R && R.faith && R.faith.indexOf('baptized') === 0); } catch (_) { return false; } };
  function christian() {
    try { if (P118.law.faith === 'forced') return 'forced'; } catch (_) {}
    try { const l = ST114.land['orig.kellan-fen']; if (l && l.c === 'kellan.land.charter') return 'taken'; } catch (_) {}
    let n = 0, b = 0; for (const e of ents) if (e.type === 'villager' && e.v && e.v.native63 && !e.dead) { n++; if (baptised(e)) b++; } return n > 3 && b * 2 > n ? 'most' : null;
  }
  /* how a person is buried is settled once, when they are */
  const way = g => g.way16 || (g.way16 = g.native && !g.bap16 && !(H.chr && !g.historic) ? 'mound' : 'church');
  const GT = Object.assign({}, PROP_TYPES.graveyard, { label: 'Himal, the burial ground', desc: 'The Keilan lay their dead here, under stone and open sky, with their feet to the sea.', upkeep: 0, svc: Object.assign({}, PROP_TYPES.graveyard.svc, { r: 170 }), parts: [] });
  const IN16 = [[-1.15, -1.7], [1.45, -.35], [-1.5, .55], [.55, 1.55], [.15, 3.85], [3.25, .95], [-3.2, -.65]], OUT16 = [[6.1, -2.6], [6.2, -.2], [6.1, 2.3], [3.7, 6.7], [1.2, 7.0], [-1.4, 7.0], [6.0, 4.7], [-3.9, 6.6], [8.2, -1.4], [8.2, 1.1], [2.4, 8.6], [-.2, 8.7]];
  const surf = (x, z) => { let y = NaN; try { y = HH.rooted16.at(x, z); } catch (_) {} return y === y && y !== undefined ? y : groundY(Math.floor(x), Math.floor(z)) + 1; };
  const RINGS = [[-6.6, .7], [-6.5, 3.2], [-5.6, 6.3]];
  /* Oswin went into the water and came home Pale (story/cast.json pale.oswin-reed): nobody lies in his place, so it is an open ring */
  const LEAF = Object.assign({}, PROP_TYPES.vale_clue, { parts: [] });
  function list() { H.list = null; if (!H.own || !H.at) return; const c = LORE63.sites.find(q => q.id === 'burial'), k = c && props.find(q => q.tid === 'vale_clue' && q.x === c.x && q.z === c.z); if (!k) return; k.t = LEAF; H.list = k; const t = CLUES63.find(q => q.id === 'burial'); if (t) t.where = 'Himal, by the way in'; }
  /* the pieces of one ring or one settler's grave, six numbers each: which, x, y, z, turn, size. Made once, the first time it is seen */
  function pieces(x, z, yaw, kind) {
    const c = Math.cos(yaw), n = Math.sin(yaw), out = [], sd = Math.floor(Math.abs(x * 7 + z * 13)) % 97, put = (k, u, v, dy, t, f) => { const X = x + u * c + v * n, Z = z - u * n + v * c; out.push(k, X, surf(X, Z) + dy, Z, yaw + t, f); };
    if (kind === 'ring') { for (let i = 0; i < 17; i++) { if (i === 11) continue; const a = (i + (h1(i, sd + 200) - .5) * .4) / 17 * 6.2832; put(i % 6 === 2 ? 3 : (i + sd) % 3, Math.cos(a) * 1.05, Math.sin(a) * .64, 0, -a, .82 + h1(i, sd + 201) * .42); } }
    else { for (let i = 0; i < 11; i++) { const a = (i + .5 + (h1(i, sd + 9) - .5) * .5) / 11 * 6.2832; put(i % 3, Math.cos(a) * 1.16, Math.sin(a) * .62, -.015, i * 1.7, .5 + h1(i, sd + 12) * .3); } put(4, -1.2, 0, 0, Math.PI / 2 + (h1(1, sd) - .5) * .3, 1); }
    return new Float32Array(out);
  }
  /* the earth of a settler's grave: one low heap baked on the ground that is really there, lumpy, dark in the hollows, with loose clods rolled off it. One mesh for each of the
     twelve places outside the wall; a new island frees the old one */
  const EARTH = [];
  function earth(m) {
    const k = m.slot16 || 0, name = 'himal16e' + k, key = m.x + ',' + m.z; if (EARTH[k] === key) return name; EARTH[k] = key; for (const q of [name, name + 'L']) { const was = IB82.M[q]; if (was && was.buf) gl.deleteBuffer(was.buf); }
    const c = Math.cos(m.yaw16), n = Math.sin(m.yaw16), y0 = surf(m.x, m.z), sd = Math.floor(Math.abs(m.x * 7 + m.z * 13)) % 97;
    const lump = (u, v) => (vn82(u * 4.3 + sd, 1, v * 4.3) - .5) * .10 + (vn82(u * 10, 4 + sd, v * 10) - .5) * .075 + (vn82(u * 24, 7, v * 24 + sd) - .5) * .055, rim = a => 1 + .5 * (vn82(Math.cos(a) * 1.6 + sd, 2, Math.sin(a) * 1.6) - .5);
    const hgt = (u, v, q) => { const X = m.x + u * c + v * n, Z = m.z - u * n + v * c; return surf(X, Z) - y0 + (q < 1 ? .27 * Math.pow(1 - q * q, .8) + lump(u, v) * Math.min(1, (1 - q) * 4 + .12) : -.05); };
    const tint = (u, v, w) => { const a = vn82(u * 6 + 9, sd, v * 6), b = vn82(u * 27, sd + 3, v * 27); return scl82(mix82([.105, .073, .05], [.265, .195, .135], a * .45 + b * .55), Math.max(.42, Math.min(1.25, .84 + w * 6))); };
    const build = (R, A, far) => s => {
      const P3 = [], C3 = []; for (let i = 0; i <= R; i++) for (let j = 0; j <= A; j++) { const w = far || !i || i === R ? 0 : .7, a = (j % A + (h1(j % A, i + sd) - .5) * w) / A * 6.2832, q = Math.min(1, (i + (h1(j % A, i + sd + 50) - .5) * w) / R), f = q * rim(a), u = Math.cos(a) * 1.05 * f, v = Math.sin(a) * .55 * f; P3.push([u * c + v * n, hgt(u, v, q), -u * n + v * c]); C3.push(tint(u, v, lump(u, v))); }
      /* broken earth is all small faces: each one has its own light, and is a little drier or damper than the next */
      const id = (i, j) => i * (A + 1) + j % A; let t = 0; const tri = (a, b, d) => { const A3 = P3[a], B3 = P3[b], D3 = P3[d], x1 = B3[0] - A3[0], y1 = B3[1] - A3[1], z1 = B3[2] - A3[2], x2 = D3[0] - A3[0], y2 = D3[1] - A3[1], z2 = D3[2] - A3[2]; let q = nrm82([y1 * z2 - z1 * y2, z1 * x2 - x1 * z2, x1 * y2 - y1 * x2]); if (q[1] < 0) q = [-q[0], -q[1], -q[2]]; const k3 = far ? 1 : .72 + .56 * h1(t++, sd + 60); for (const e of [a, b, d]) s.v(P3[e][0], P3[e][1], P3[e][2], q[0], q[1], q[2], scl82(C3[e], k3)); };
      for (let i = 0; i < R; i++) for (let j = 0; j < A; j++) { const a = id(i, j), b = id(i, j + 1), d = id(i + 1, j), e = id(i + 1, j + 1); if (i) tri(a, b, e); tri(a, e, d); }
      if (!far) for (let i = 0; i < 190; i++) { const a = h1(i, sd + 20) * 6.2832, q = 1.32 * Math.sqrt(h1(i, sd + 21)), f = q * rim(a), u = Math.cos(a) * 1.05 * f, v = Math.sin(a) * .55 * f, w = (.012 + .044 * Math.pow(h1(i, sd + 22), 2.2)) * (q > 1 ? .75 : 1), t3 = tint(u, v, (h1(i, sd + 23) - .35) * .07); rock(s, { x: u * c + v * n, y: hgt(u, v, q) + (q < 1 ? .25 * w : .05 + .5 * w), z: -u * n + v * c, rx: w * 1.3, ry: w * .9, rz: w, yaw: a * 3, tilt: h1(i, 9) - .5, seed: i * 1.3, seg: 5, ring: 3, cuts: 6, col: () => t3 }); }
    }; ib82Def(name, build(20, 84, false), { near: 20 }); ib82Def(name + 'L', build(8, 26, true)); return name;
  }
  const bitsDraw = (b, s, l) => { for (let i = 0; i < b.length; i += 6) ibAdd(BIT[b[i]], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5], b[i + 5], b[i + 5], 1, 1, 1, 1, 0, s, l); };
  const bitsCast = b => { if (b) for (let i = 0; i < b.length; i += 6) l116Add(BIT[b[i]], b[i + 1], b[i + 2], b[i + 3], b[i + 4], b[i + 5], b[i + 5], b[i + 5]); };
  const walks = g => !!g.historic && g.n === 'Oswin Reed';
  function free(x, z, y0) { const X = Math.floor(x), Z = Math.floor(z); if (X < 3 || Z < 3 || X > SX - 4 || Z > SZ - 4) return false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const y = groundY(X + a, Z + b) + 1; if (Math.abs(y - y0) > 1 || world[IDX(X + a, y - 1, Z + b)] === WATER || world[IDX(X + a, y, Z + b)] || pcell.has(IDX(X + a, y, Z + b))) return false; } for (const t of treeCanopies) if (Math.hypot(t.x - x, t.z - z) < 1.6) return false; return true; }
  function toSea(p) { let best = null, bd = 1e9; for (let k = 0; k < 32; k++) { const a = k / 32 * 6.2832, dx = Math.cos(a), dz = Math.sin(a); for (let r = 6; r < 160 && r < bd; r += 3) { const x = Math.floor(p.cx + dx * r), z = Math.floor(p.cz + dz * r); if (x < 0 || z < 0 || x >= SX || z >= SZ || terrainHeights[x + z * SX] < SEA) { bd = r; best = a; break; } } } return best === null ? 0 : -best; }
  /* ---------- everyone in the register gets a place ---------- */
  function arrange() {
    const yards = props.filter(p => p.tid === 'graveyard'), own = H.own = yards.find(founding) || null, big = !!own && own.W >= 7, built = yards.filter(p => p !== own), M = CEM63.markers; H.chr = christian();
    if (own) { if (own.t !== GT) own.t = GT; if (own.sea16 === undefined) own.sea16 = toSea(own); }
    M.length = 0; CEM63.cells.clear(); /* in Lisuna's own days (055zzzzz8 has the settlers' things put away) only the old mounds stand here: the three known dead are still alive, or walking */ const G = window.COMMON16 && COMMON16.hidden ? [] : CEM63.people.filter(g => g.buried && !g.cave16), solid = (x, z, y) => CEM63.cells.set(Math.floor(x) + Math.floor(z) * SX, { x, z, y });
    const st = H.st; st.mounds = st.heaps = st.stones = 0; let bi = 0, ii = 0, oi = 0;
    const kept = G.filter(g => g.at16 && own), clear = (x, z) => { for (const g of kept) if (Math.hypot(g.at16[0] - x, g.at16[1] - z) < 1.7) return false; return true; };
    const slots = []; for (const p of built) { const cols = p.W >= 7 ? [1, 3, p.W - 4, p.W - 2] : [0, p.W - 1], rows = p.D >= 7 ? Array.from({ length: Math.floor((p.D - 2) / 2) }, (_, i) => 1 + i * 2) : [1]; for (const z of rows) for (const x of cols) slots.push([p.x + x + .5, p.z + z + .5, p.y, p]); }
    const outside = () => { while (own && oi < OUT16.length) { const q = OUT16[oi++], w = pos(q[0], q[1]), x = w[0], z = w[1]; if (clear(x, z) && free(x, z, groundY(Math.floor(x), Math.floor(z)) + 1)) return [x, z, groundY(Math.floor(x), Math.floor(z)) + 1, own, oi - 1]; } return null; };
    for (const g of G) {
      const w = way(g); let q = null, kind = '';
      if (g.at16 && own) { const x = g.at16[0], z = g.at16[1]; q = [x, z, groundY(Math.floor(x), Math.floor(z)) + 1, own, 12 + Math.floor(Math.abs(x * 3 + z)) % 6]; kind = w === 'mound' ? 'mound' : 'heap'; }
      else if (w === 'mound' && own) { while (big && ii < IN16.length) { const p2 = pos(IN16[ii][0], IN16[ii][1]); if (clear(p2[0], p2[1])) break; ii++; } if (ii < (big ? IN16.length : 0)) { const i = IN16[ii++], w2 = pos(i[0], i[1]); q = [w2[0], w2[1], groundY(Math.floor(w2[0]), Math.floor(w2[1])) + 1, own]; } else q = outside(); kind = walks(g) ? 'ring' : 'mound'; }
      else if (bi < slots.length) { q = slots[bi++]; kind = 'stone'; }
      else if (own) { q = outside(); kind = w === 'mound' ? 'mound' : H.chr ? 'stone' : 'heap'; }
      if (!q) continue; const m = { x: q[0], z: q[1], y: q[2], p: q[3], g, kind16: kind, slot16: q[4] }; if (kind !== 'stone') m.yaw16 = g.at16 && g.yaw16 !== undefined ? g.yaw16 : (own.sea16 || 0) + (hash81(M.length, 3, 165) - .5) * .16;
      M.push(m); if (kind === 'stone') { solid(m.x, m.z, m.y); st.stones++; } else if (kind === 'heap') st.heaps++; else st.mounds++;
    }
    H.anc.length = 0; H.cross = null; list();
    const gy = (x, z) => groundY(Math.floor(x), Math.floor(z)) + 1;
    if (big) { for (const a of ANC) { const q = pos(a.x, a.z); H.anc.push({ x: q[0], z: q[1], y: gy(q[0], q[1]), r: a.r }); for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) { const X = Math.floor(q[0]) + x + .5, Z = Math.floor(q[1]) + z + .5; if (Math.hypot(X - q[0], Z - q[1]) < a.r) solid(X, Z, gy(X, Z)); } }
      for (let a = 0; a < 6.2832; a += .03) { const p = rim(a); if (!gate(p)) { const q = pos(p[0], p[1]); solid(q[0], q[1], gy(q[0], q[1])); } } }
    H.rings.length = 0; if (big && H.at) for (const q of RINGS) { const w = pos(q[0], q[1]); if (free(w[0], w[1], gy(w[0], w[1]))) H.rings.push({ x: w[0], z: w[1], y: surf(w[0], w[1]), yaw: (own.sea16 || 0) + (hash81(q[1] * 10 | 0, 5, 165) - .5) * .3 }); }
    if (own && H.chr) { const w = pos(-RX * .74 - 1.5, -RZ * .74 + 1.9), x = w[0], z = w[1]; H.cross = { x, z, y: surf(x, z) }; }
  }
  { const was = syncCemetery63; syncCemetery63 = function () { const r = was.apply(this, arguments); if (H.on && CEM63.markers !== H.last) { H.last = CEM63.markers; try { arrange(); } catch (e) { H.err = String(e && e.stack || e); } } return r; }; }
  { const was = personMemory63; personMemory63 = function (e) { const q = was.apply(this, arguments); if (baptised(e)) q.bap16 = 1; return q; }; }
  /* ---------- drawing, and the shadows ---------- */
  function draw() {
    const p = H.own, S = H.st; S.drawn = 0; if (!p && !CEM63.markers.length) return; const fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz, R = HH.rooted16 && HH.rooted16.state; if (R) R.hold++;
    try {
      if (p) { const d = Math.hypot(p.cx - fx, p.cz - fz); if (d > 120) return; if (H.ver !== worldVer) { H.ver = worldVer; p._sun16 = sunFrac(Math.floor(p.cx), p.y + 2, Math.floor(p.cz)); p._bl16 = blight[IDX(clamp(Math.floor(p.cx), 0, SX - 1), clamp(p.y, 0, SY - 1), clamp(Math.floor(p.cz), 0, SZ - 1))] / 10; }
        if (p.W >= 7 && frusSphere(p.cx, p.y + .5, p.cz, 7.5)) { ibAdd('himal16old', p.cx, p.y - .02, p.cz, H.yaw, 1, 1, 1, 1, 1, 1, 1, 0, p._sun16, p._bl16); S.drawn++;
          if (d < 26) for (let i = 0; i < 36; i++) { const a = i * .177 + 3.2, r = i % 3 ? .93 + hash81(i, 1, 166) * .1 : .3 + hash81(i, 2, 166) * .5, q = rim(a); if (gate(q)) continue; const g = pos(q[0] * r, q[1] * r); ibAdd(i % 3 ? 'edgef116' + i % 3 : 'edgeg116' + i % 3, g[0], surf(g[0], g[1]) - .03, g[1], i * 1.7, .7, .55 + hash81(i, 3, 166) * .4, .7, 1, 1, 1, 1, 0, p._sun16, p._bl16); } }
        for (const q of H.rings) if (frusSphere(q.x, q.y, q.z, 1.4)) { bitsDraw(q.bits ??= pieces(q.x, q.z, q.yaw, 'ring'), p._sun16, p._bl16); S.drawn++; }
        if (H.list) ibAdd('himal16leaf', H.list.cx, surf(H.list.cx, H.list.cz) - .015, H.list.cz, H.yaw + .5, 1, 1, 1, 1, 1, 1, 1, 0, p._sun16, p._bl16);
        if (H.cross) ibAdd('himal16cross', H.cross.x, H.cross.y, H.cross.z, .8, 1, 1, 1, 1, 1, 1, 1, 0, p._sun16, p._bl16); }
      for (const m of CEM63.markers) { if (m.kind16 === 'stone') continue; const dx = m.x - fx, dz = m.z - fz; if (dx * dx + dz * dz > 10000 || !frusSphere(m.x, m.y + .2, m.z, 1.4)) continue; const y = m.sy16 ??= surf(m.x, m.z), s = p ? p._sun16 : 1, b = p ? p._bl16 : 0; S.drawn++;
        if (m.kind16 !== 'mound') { if (m.kind16 === 'heap') ibAdd(m.earth16 ??= earth(m), m.x, y, m.z, 0, 1, 1, 1, 1, 1, 1, 1, 0, s, b); bitsDraw(m.bits16 ??= pieces(m.x, m.z, m.yaw16, m.kind16), s, b); continue; }
        const nw = !m.g.historic && dayCount - (m.g.d || 0) < 10, v = nw ? 3 : (m.g.n.length + m.g.n.charCodeAt(0)) % 3; ibAdd('himal16m' + v, m.x, y - .01, m.z, m.yaw16, 1, 1, 1, 1, 1, 1, 1, 0, s, b);
        if (v !== 1 && dx * dx + dz * dz < 500) { const c = Math.cos(m.yaw16), sn = Math.sin(m.yaw16), u = .3 + v * .1, cx = m.x + u * c + .86 * sn, cz = m.z - u * sn + .86 * c; ibAdd('himal16cup', cx, m.cy16 ??= surf(cx, cz), cz, v, 1, 1, 1, 1, 1, 1, 1, 0, s, b); }
        if (m.g.top16 !== undefined && dx * dx + dz * dz < 900) ibAdd('bury16f' + m.g.top16 + '1', m.x + .1 * Math.cos(m.yaw16), y + .43, m.z - .1 * Math.sin(m.yaw16), m.yaw16 + 1, .8, .8, .8, 1, 1, 1, 1, 0, s, b);
        const n = Math.min(9, m.g.stones16 || 0); if (n && dx * dx + dz * dz < 900) for (let i = 0; i < n; i++) { const a = i * 2.4 + 1, r = .1 + i * .035, c = Math.cos(m.yaw16), sn = Math.sin(m.yaw16), u = .12 + Math.cos(a) * r * 1.4, w = Math.sin(a) * r; ibAdd('himal16peb', m.x + u * c + w * sn, y + .415 + (i % 3) * .012, m.z - u * sn + w * c, i * 1.9, 1, 1, 1, 1, 1, 1, 1, 0, s, b); } }
      if (S.drawn > (S.drawnMax || 0)) S.drawnMax = S.drawn;
    } finally { if (R) R.hold--; }
  }
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (H.on && !IN.on) try { draw(); } catch (e) { H.err = String(e && e.stack || e); } return r; }; }
  if (typeof l116Casters === 'function') { const was = l116Casters; l116Casters = function (cx, cz) { const r = was.apply(this, arguments); const p = H.own; if (H.on && p && Math.hypot(p.cx - cx, p.cz - cz) < 60) { if (p.W >= 7) l116Add('himal16oldL', p.cx, p.y - .02, p.cz, H.yaw, 1, 1, 1); if (H.cross) l116Add('himal16cross', H.cross.x, H.cross.y, H.cross.z, .8, 1, 1, 1); for (const m of CEM63.markers) if (m.kind16 === 'mound') l116Add('himal16m0L', m.x, m.sy16 ?? m.y, m.z, m.yaw16, 1, 1, 1); else if (m.kind16 !== 'stone') { if (m.earth16) l116Add(m.earth16 + 'L', m.x, m.sy16, m.z, 0, 1, 1, 1); bitsCast(m.bits16); } for (const q of H.rings) bitsCast(q.bits); } return r; }; }
  /* ---------- a stone for them ---------- */
  const canLay = m => m && m.kind16 === 'mound' && !H.lay && m.g.stoneDay16 !== dayCount;
  function lay(m) { if (!canLay(m)) return false; try { releaseHeldInput(); } catch (_) {} H.lay = { t: 0, dur: 2.8, m, eye: P.eye, done: false }; P.yaw = Math.atan2(-(m.x - P.x), -(m.z - P.z)); return true; }
  const bow = t => { const k = t < .32 ? t / .32 : t > .72 ? (1 - t) / .28 : 1, q = clamp(k, 0, 1); return q * q * (3 - 2 * q); };
  const LINE = { lay: ['Good. A stone, and the name. Every time.', 'You said it out loud. Thank you.', 'Again tomorrow. Nobody here is let go quiet.'], step: ['Not on them. Walk round.', 'There are people under those stones.', 'Round. Always round.'] };
  const seer = r => { let b = null, bd = r; for (const e of ents) if (e.type === 'villager' && e.v && e.v.native63 && !e.dead && !e.hidden && !e.v.sleeping) { const d = Math.hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; b = e; } } return b; };
  /* why they no longer use the caves, told a piece at a time by whoever of the Keilan is near (docs/THE-CALLING.md) */
  const TOLD = ['We used to carry our dead into the cave. My mother’s mother was carried in, sewn in goatskin.', 'She died with the sickness in her, and nobody knew yet what that does. She got up in there. The ones who died without it never moved.', 'So now we sit with them the first night. If they lie still till morning, they’re safe. The dead can’t catch it.', 'The big mounds are older than the sickness. Nobody under them ever got up. That’s why here.', 'Those rings are for the ones still walking. Don’t ask me which is whose.', 'You can say the name to one of them. It doesn’t bring them back. They look at you, and they know. After that they keep away from you.'];
  const nearRing = () => H.rings.find(q => Math.hypot(q.x - P.x, q.z - P.z) < 2.4) || null, nearAnc = () => H.anc.find(q => Math.hypot(q.x - P.x, q.z - P.z) < q.r + 1.7) || null;
  function ask() { const e = seer(12); if (!e) { try { caption(nearRing() ? 'A ring of stones with nobody in it. The grass has been pulled out by hand.' : 'Old stones, sunk in the ground. Nobody left has their names.'); } catch (_) {} return; } const i = H.asked % TOLD.length; H.asked++; npcSay(e, TOLD[i], 5200); try { if (i === TOLD.length - 1) addFriend(e, 1); remember68(e, 'himal16', 'You asked about the burial ground, and listened.'); } catch (_) {} }
  function tick(dt) {
    if (!H.at && !H.none && props.some(inVillage)) { settle(); return; }
    if (H.at && H.path.length && H.trod !== dayCount) tread();
    const L = H.lay;
    if (L) { L.t += dt; const k = L.t / L.dur; P.vx = P.vz = 0; P.sprint = false; P.eye = L.eye - .82 * bow(k) * L.eye / 1.62;
      if (!L.done && k > .52) { L.done = true; const g = L.m.g; g.stones16 = Math.min(99, (g.stones16 || 0) + 1); g.stoneDay16 = dayCount; try { effect112('hitStone', { level: .28 }); } catch (_) {} const e = seer(14); if (e) { try { npcSay(e, LINE.lay[dayCount % 3], 3200); addFriend(e, 1); remember68(e, 'stone16', 'You laid a stone for ' + g.n + '.'); } catch (_) {} } else try { caption('You say it aloud, to nobody: ' + g.n + '.'); } catch (_) {} }
      if (k >= 1) { P.eye = L.eye; H.lay = null; } return; }
    H.sayT -= dt; if (H.sayT > 0 || !H.own || Math.hypot(P.x - H.own.cx, P.z - H.own.cz) > 14) return; H.sayT = .25;
    let on = false; for (const m of CEM63.markers) if (m.kind16 === 'mound') { const c = Math.cos(m.yaw16), s = Math.sin(m.yaw16), dx = P.x - m.x, dz = P.z - m.z, u = (dx * c - dz * s) / .95, w = (dx * s + dz * c) / .55; if (u * u + w * w < 1) on = true; } for (const a of H.anc) if (P.y > a.y + .5 && Math.hypot(P.x - a.x, P.z - a.z) < a.r) on = true;
    if (on && H.stepDay !== dayCount) { const e = seer(11); if (e) { H.stepDay = dayCount; H.st.told = (H.st.told || 0) + 1; try { npcSay(e, LINE.step[dayCount % 3], 3200); } catch (_) {} } }
  }
  HH.on('tick:filter', (r, dt) => { if (H.on && running && !bmOn && !paused) try { tick(dt || 0); } catch (e) { H.err = String(e && e.stack || e); if (H.lay) { P.eye = H.lay.eye; H.lay = null; } } return r; }, { id: 'himal16/tick', owner: 'claudeA', order: 99470 });
  HH.on('poseBones:pose', (A, D, dn) => { const L = H.lay; if (!L || !dn || dn.uid !== playerDNA().uid) return; const k = bow(L.t / L.dur), mix = (a, b) => a + (b - a) * k, r = L.t / L.dur > .4 && L.t / L.dur < .62 ? 1 : .6; if (!A.legs) return; A.P0[0] = mix(A.P0[0] || 0, D.legLen * .55); A.legs = A.legs.map((v, i) => mix(v, [.35, -2.3, 1.55, -1.6][i])); A.T1[0] = mix(A.T1[0] || 0, -.42 * r); if (A.H1) A.H1[0] = mix(A.H1[0] || 0, -.3); if (typeof A.ra === 'number') A.ra = mix(A.ra, .95 * r); }, { id: 'poseBones:pose@himal16', owner: 'claudeA', order: 1330 });
  /* ---------- the words ---------- */
  try { LORE_FOLLOW63.unshift(['The dead and the cave', 'We carried our dead into the cave once, sewn in goatskin. Then the sickness came, and the ones who had died of it got up in there. So nobody carries a body in now. We sit with them the first night, and if they lie still we take them up to Himal, above the sea. If you go up there, walk round them.']); } catch (_) {}
  const churchBuilt = () => props.some(p => p.tid === 'graveyard' && !founding(p)), say16 = s => typeof s !== 'string' || !H.own || H.chr || churchBuilt() || /Place a Churchyard/.test(s) ? s : s.replace('Their name is in the churchyard register.', 'Their name will be said there.').replace(/churchyard register/g, 'count of the dead').replace(/churchyard/g, 'burial ground').replace(/Churchyard/g, 'Burial ground');
  { const was = crier; crier = function (s) { arguments[0] = say16(s); return was.apply(this, arguments); }; } { const was = toast; toast = function (k, s) { arguments[1] = say16(s); return was.apply(this, arguments); }; }
  const words = (a, b) => { const p = scr.querySelector(a); if (p) p.textContent = b(p.textContent); };
  { const was = memorialPanel63; memorialPanel63 = function (g) { const r = was.apply(this, arguments); if (g && way(g) === 'mound') words('.mem63', s => s.replace(/Cause recorded: (\w)/, (_, c) => 'Died of ' + c.toLowerCase()).replace('Died of killed', 'Killed')); return r; }; }
  { const was = cemeteryRegister63; cemeteryRegister63 = function () { const r = was.apply(this, arguments); if (H.own && !churchBuilt() && !H.chr) { words('h2', () => 'Who lies here'); const b = scr.querySelector('[data-mem63]'); if (b) b.textContent = 'Leave them be'; } return r; }; }
  HH.on('actionsFor:filter', function (a) { try { if (!Array.isArray(a) || bmOn || IN.on || !H.on) return a; const m = nearestGrave63();
    if (m && m.kind16 !== 'stone') { const i = a.findIndex(x => x && / headstone$/.test(x.n)); if (i >= 0) a[i].n = 'Stand with ' + m.g.n; if (canLay(m)) a.splice(i >= 0 ? i + 1 : 0, 0, { n: 'Lay a stone for ' + m.g.n, ic: '', fn: () => lay(m) }); }
    if ((nearRing() || nearAnc()) && !a.some(x => x && /^Ask about the/.test(x.n))) { const e = seer(12); a.push({ n: nearRing() ? (e ? 'Ask about the open rings' : 'Look at the open ring') : e ? 'Ask about the old mounds' : 'Look at the old mound', ic: '', fn: ask }); }
    /* the register opens at a churchyard's gate (026); here it is asked at a mound, or by the leaf at the way in */
    if (H.own && H.at && !a.some(x => x && x.fn === cemeteryRegister63) && (m && m.kind16 !== 'stone' || Math.hypot(P.x - pos(-RX * .74, -RZ * .74)[0], P.z - pos(-RX * .74, -RZ * .74)[1]) < 2.4)) a.push({ n: 'Open the churchyard register', ic: '', fn: cemeteryRegister63 });
    if (H.own && !churchBuilt() && !H.chr) for (const x of a) if (x && typeof x.n === 'string') x.n = x.n === 'Open the churchyard register' ? 'Who lies here?' : x.id105 === 'yard.look' ? 'Look over the burial ground' : say16(x.n); } catch (e) { H.err = String(e && e.stack || e); } return a; }, { id: 'himal16/actions', owner: 'claudeA', order: 99470 });
  /* ---------- the day the village turns, said once ---------- */
  const NEWS = { forced: 'A cross stands beside the old mounds. The friar says the newly baptised will lie under it, in rows.', most: 'Most of the village has taken baptism. A cross stands beside the old mounds, and new graves are cut under it.', taken: 'The settlers have put a cross beside the old mounds. Kellan will not look at it.' };
  setInterval(() => { try { if (!H.on || !running || !H.own) return; const c = christian(); if (c !== H.chr) { H.chr = c; CEM63.dirty = true; syncCemetery63(); } if (c && H.told !== c) { H.told = c; crier(NEWS[c]); } } catch (_) {} }, 4000);
  HH.on('extSave:filter', d => { if (H.told || H.at || H.none) d.himal16 = { told: H.told, at: H.at, yaw: H.yaw, path: H.path, none: H.none, asked: H.asked }; return d; }, { id: 'himal16/save', owner: 'claudeA', order: 99470 }); HH.on('extLoad:filter', (r, d) => { const q = d && d.himal16 || {}; H.told = q.told || null; H.at = q.at || null; H.yaw = q.yaw || 0; H.path = q.path || []; H.none = !!q.none; H.asked = q.asked || 0; H.trod = -1; H.own = null; fresh(); H.last = null; CEM63.dirty = true; H.lay = null; H.ver = -1; return r; }, { id: 'himal16/load', owner: 'claudeA', order: 99470 });
  HH.on('startGame:before', () => { H.last = null; H.own = null; H.lay = null; H.told = null; H.ver = -1; H.chr = null; H.cross = null; H.at = null; H.yaw = 0; H.path = []; H.none = false; H.asked = 0; H.trod = -1; H.rings.length = 0; fresh(); }, { id: 'himal16/reset', owner: 'claudeA', order: 1193 });
  const loc = (x, z) => { const c = Math.cos(H.yaw), n = Math.sin(H.yaw), dx = x - H.own.cx, dz = z - H.own.cz; return [dx * c - dz * n, dx * n + dz * c]; };
  return { arrange, draw, lay, loc, pos, settle, seek, ask, wayTo, christian, way, founding, pieces, bitsDraw, earth, state: H, ANC, rim };
})();
/* ===================== [HIMAL 16] END ===================== */
