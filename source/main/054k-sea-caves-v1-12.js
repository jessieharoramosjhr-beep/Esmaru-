/* ===================== [SEA CAVES v1.12] =====================
   The time caves are sea caves: cut by the waves into layered rock at the shore, after the reference photographs of
   coastal sea caves and arches. What is drawn over the carved blocks:
   - the rock: a smooth arched liner inside (no block steps), and a cliff face over the blocks round the mouth, both
     lit by their own shader: horizontal strata of tan, cream, ochre and grey with dark grooves between the beds and
     ledges where a bed stands out, honeycomb weathering (tafoni) in some beds, fine grain, rain streaks, a dark wet
     band and a green algae line at the foot where the sea reaches, a salt bloom just above it, wet rock catching the sun;
   - fallen blocks on the sand, half buried; a wooden ladder up through the skylight; grass hanging over the edges;
   - the light: a shaft of sun through the skylight, slanting with the hour, motes drifting in it, a pool of light on the sand.
   The cliff face and the liner keep to the air side of the blocks, so nothing of the blocks shows through. */

const SC112 = { key: '', rock: null, rockN: 0, prop: null, propN: 0, prog: null, sprog: null, sbuf: null, shafts: [] };
TC112.rock = new Set();

/* the same gentle warp of the beds in the shader and here, so the ledges in the shape and the grooves in the colour agree */
const scWarp112 = (x, z) => .45 * Math.sin(x * .11 + Math.sin(z * .07) * 1.7) + .3 * Math.sin(z * .13 - x * .05) + .12 * Math.sin((x + z) * .37);
function scVN112(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const h = (a, b, c) => tcHash112(xi + a, (yi + b) + (zi + c) * 4099, 113), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w); }
const scFbm112 = (x, y, z) => scVN112(x * .9, y * .9, z * .9) * .58 + scVN112(x * 2.1 + 7, y * 2.1, z * 2.1) * .3 + scVN112(x * 4.7, y * 4.7 + 3, z * 4.7) * .12;
/* a bed that stands out: a lip at the top of each bed */
const scLedge112 = (x, y, z) => { const t = (y + scWarp112(x, z)) * 1.05, f = t - Math.floor(t), h = tcHash112(Math.floor(t), 5, 77); return (h < .55 ? .16 : .05) * Math.max(0, Math.min(1, (f - .72) / .22)); };

/* ---------- the rock mesh: position, facet normal, occlusion ---------- */
function scRM112() { const V = [];
  return { V, tri(a, b, c, ao, hint) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-7) return; nx /= l; ny /= l; nz /= l;
      if (hint && nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      V.push(a[0], a[1], a[2], nx, ny, nz, ao[0], b[0], b[1], b[2], nx, ny, nz, ao[1], c[0], c[1], c[2], nx, ny, nz, ao[2]); },
    quad(a, b, c, d, ao, hint) { this.tri(a, b, c, [ao[0], ao[1], ao[2]], hint); this.tri(a, c, d, [ao[0], ao[2], ao[3]], hint); } };
}

/* ---------- one cave ---------- */
function scCave112(c, rm, M, R) {
  const { x, z, d, g, len } = c, dx = c.dx, dz = c.dz;
  const W = (k, s, y) => [c.mx + dx * k + (dx ? 0 : s), y, c.mz + dz * k + (dx ? s : 0)];
  const blk = (kk, ss, y) => { const [a, b] = tcCell112(x, z, d, kk, ss); return inB(a, y, b) ? world[IDX(a, y, b)] : STONE; };
  /* only the island's own ground counts as rock: a wall, a house or a tree on the cliff top is not the cliff */
  const air = (kk, ss, y) => !TC_GROUND112.has(blk(kk, ss, y));
  /* the carved space, cell by cell: how wide each way, and the ceiling over each column */
  const cell = [];
  for (let kk = 0; kk <= len; kk++) { const o = { T: {}, sky: {} };
    for (let ss = -3; ss <= 3; ss++) { if (!air(kk, ss, g + 1)) continue; let y = g + 1; while (y < g + 14 && air(kk, ss, y + 1)) y++; o.T[ss] = y + 1; if (y >= g + 14) o.sky[ss] = true; }
    let wl = 0, wr = 0; while (wl < 3 && o.T[-(wl + 1)] !== undefined) wl++; while (wr < 3 && o.T[wr + 1] !== undefined) wr++; o.wl = wl; o.wr = wr; cell.push(o); }
  /* the mouth is where the rock first closes overhead: the cells in front of it are open to the sky (the cliff has fallen back) */
  let kF = 0; while (kF < len - 2 && (cell[kF].T[0] === undefined || cell[kF].sky[0])) kF++; if (cell[kF].T[0] === undefined || cell[kF].sky[0]) return; c.kF = kF;
  const slice = k => { const a = cell[Math.max(0, Math.min(len, Math.floor(k)))], b = cell[Math.max(0, Math.min(len, Math.ceil(k)))], wl = Math.min(a.wl, b.wl), wr = Math.min(a.wr, b.wr);
    const T = ss => { ss = Math.max(-wl, Math.min(wr, ss)); const ta = a.sky[ss] ? g + 6.2 : a.T[ss], tb = b.sky[ss] ? g + 6.2 : b.T[ss]; return Math.min(ta === undefined ? g + 2 : ta, tb === undefined ? g + 2 : tb); };
    const s0 = -(wl + .5), s1 = wr + .5, sc = (s0 + s1) / 2, hw = (s1 - s0) / 2, hs = Math.max(g + 1.7, Math.min(T(-wl), T(wr)) - .4), yc = Math.max(hs + .3, T(Math.round(sc)) - .12);
    const yv = s => Math.min(hs + (yc - hs) * (1 - Math.pow(Math.min(1, Math.abs(s - sc) / hw), 1.5)), T(Math.round(s)) - .06);
    return { s0, s1, sc, hs, yc, yv, T }; };
  /* the liner narrows and lowers smoothly where the space does (a 5 m arch into a 3 m gallery): each slice takes the tightest of the
     slices within a metre, then they are averaged over half a metre; both keep it inside the open space, with no step */
  const ks = []; for (let k = kF; k <= len; k += .5) ks.push(k); ks.unshift(kF - .5); ks.push(len + .5);
  const RAW = ks.map(k => slice(Math.max(kF, Math.min(len, k))));
  const tight = RAW.map((_, i) => { const o = { s0: -1e9, s1: 1e9, hs: 1e9, yc: 1e9 }; for (let j = Math.max(0, i - 2); j <= Math.min(RAW.length - 1, i + 2); j++) { const q = RAW[j]; o.s0 = Math.max(o.s0, q.s0); o.s1 = Math.min(o.s1, q.s1); o.hs = Math.min(o.hs, q.hs); o.yc = Math.min(o.yc, q.yc); } return o; });
  const SL = RAW.map((q, i) => { const o = { s0: 0, s1: 0, hs: 0, yc: 0 }; let n = 0; for (let j = Math.max(0, i - 1); j <= Math.min(RAW.length - 1, i + 1); j++) { for (const f in o) o[f] += tight[j][f]; n++; } for (const f in o) o[f] /= n;
    o.s0 = Math.max(o.s0, q.s0); o.s1 = Math.min(o.s1, q.s1); o.hs = Math.min(o.hs, q.hs); o.yc = Math.max(o.hs + .3, Math.min(o.yc, q.yc)); o.sc = (o.s0 + o.s1) / 2; const hw = (o.s1 - o.s0) / 2;
    o.yv = sv => Math.min(o.hs + (o.yc - o.hs) * (1 - Math.pow(Math.min(1, Math.abs(sv - o.sc) / hw), 1.5)), q.T(Math.round(sv)) - .06); return o; });
  const front = SL[0];
  const gullyAt = (k, side) => c.gully && Math.sign(c.gully) === side && k <= 1.6;
  const NV = 12, prof = (sl, k) => { const P = [], ybL = gullyAt(k, -1) ? SEA - .4 : g + .85, ybR = gullyAt(k, 1) ? SEA - .4 : g + .85;
    const sh = [0, 0, .1, .3];   /* the shoulders round into the roof above head height */
    for (let j = 0; j < 4; j++) { const y = ybL + (sl.hs - ybL) * j / 4; P.push([sl.s0 + (y > g + 2.3 ? sh[j] : 0), y]); }
    for (let i = 0; i <= NV; i++) { const s = sl.s0 + (sl.s1 - sl.s0) * i / NV; P.push([s, i === 0 || i === NV ? sl.hs : sl.yv(s)]); }
    for (let j = 3; j >= 0; j--) { const y = ybR + (sl.hs - ybR) * j / 4; P.push([sl.s1 - (y > g + 2.3 ? sh[j] : 0), y]); } return P; };
  const sky = c.sky ? { k0: len - 1.5, k1: len - .5, s0: -.5, s1: 1.5, k: len - 1, s: .5 } : null;
  const aoAt = (k, s, y) => { let a = 1 - .62 * Math.min(1, Math.max(0, k) / (len + .5)); if (sky) a += .6 * Math.exp(-((k - sky.k) ** 2 + (s - sky.s) ** 2) / 3.2); a *= .7 + .3 * Math.min(1, Math.max(0, (y - g - 1) / 1.2)); return Math.max(.16, Math.min(1, a)); };
  /* the liner: slices every half metre, each point pushed a little into the air: rough walls, beds standing out */
  const rows = ks.map((k, ri) => { const sl = SL[ri], P = prof(sl, k), ay = g + 1.4, taper = Math.max(0, Math.min(1, (k - kF + .5) / .9));
    return P.map(([s, y]) => { let ds = sl.sc - s, dy = ay - y; const l = Math.hypot(ds, dy) || 1; ds /= l; dy /= l; const w = W(k, s, y);
      /* where a body can reach (below 2.2 m over the floor) the rock stays within a hand of the true wall, so nobody walks into it; overhead it swells and hangs */
      const reach = Math.min(1, Math.max(0, (y - g - 2.2) / .9)), m = ((.04 + .1 * scFbm112(w[0] * .8, w[1] * .8, w[2] * .8)) * (1 - reach) + (.08 + .28 * scFbm112(w[0] * .8, w[1] * .8, w[2] * .8) + .3 * scVN112(w[0] * .3, w[1] * .3, w[2] * .3)) * reach + scLedge112(w[0], w[1], w[2]) * (.4 + .6 * reach)) * taper; const s2 = s + ds * m, y2 = y + dy * m;
      return { p: W(k, s2, y2), k, s: s2, y: y2, ao: aoAt(k, s2, y2) }; }); });
  for (let r = 0; r + 1 < rows.length; r++) { const A = rows[r], Bq = rows[r + 1];
    for (let j = 0; j + 1 < A.length; j++) { const p = [A[j], A[j + 1], Bq[j + 1], Bq[j]], mk = (p[0].k + p[2].k) / 2, ms = (p[0].s + p[1].s + p[2].s + p[3].s) / 4, my = (p[0].y + p[1].y + p[2].y + p[3].y) / 4;
      if (sky && mk > sky.k0 && mk < sky.k1 && ms > sky.s0 && ms < sky.s1 && my > slice(mk).hs - .2) continue;
      const ax = W(mk, slice(Math.max(kF, Math.min(len, mk))).sc, g + 1.4), hint = [ax[0] - (p[0].p[0] + p[2].p[0]) / 2, ax[1] - (p[0].p[1] + p[2].p[1]) / 2, ax[2] - (p[0].p[2] + p[2].p[2]) / 2];
      rm.quad(p[0].p, p[1].p, p[2].p, p[3].p, [p[0].ao, p[1].ao, p[2].ao, p[3].ao], hint); } }
  /* the cut in front of the mouth, open to the sky (the cliff foot carved through): its two walls are rock too, rolled over at the top */
  if (kF > 0) { const wallRow = (k, side) => { const kk = Math.max(0, Math.min(kF - 1, Math.round(k))), o = cell[kk], ss = side < 0 ? -(o.wl + 1) : o.wr + 1, [a, b] = tcCell112(x, z, d, kk, ss);
      const top = inB(a, 0, b) ? terrainHeights[a + b * SX] + 1 : g + 2, sw = side < 0 ? -(o.wl + .5) : o.wr + .5, yb0 = gullyAt(k, side) ? SEA - .4 : g + .85, P = [];
      for (let j = 0; j <= 6; j++) { const y = yb0 + (top - yb0) * j / 6, w = W(k, sw, y), m = (.03 + .1 * scFbm112(w[0] * .8, w[1] * .8, w[2] * .8) + scLedge112(w[0], w[1], w[2]) * .5) * Math.min(1, (top - y) / .5 + .1);
        P.push({ p: W(k, sw - side * m, y), ao: .85 + .15 * j / 6 }); }
      P.push({ p: W(k, sw + side * .2, top + .12), ao: 1 }, { p: W(k, sw + side * .55, top + .03), ao: 1 }); return { P, top }; };
    for (const side of [-1, 1]) { const R0 = []; for (let k = -.5; k <= kF - .5 + 1e-6; k += .5) R0.push(wallRow(k, side));
      for (let r = 0; r + 1 < R0.length; r++) { const A = R0[r].P, Bq = R0[r + 1].P; if (R0[r].top < g + 1.6 && R0[r + 1].top < g + 1.6) continue;
        for (let j = 0; j + 1 < A.length; j++) rm.quad(A[j].p, A[j + 1].p, Bq[j + 1].p, Bq[j].p, [A[j].ao, A[j + 1].ao, Bq[j + 1].ao, Bq[j].ao], dx ? [0, j >= A.length - 3 ? 1 : 0, -side] : [-side, j >= A.length - 3 ? 1 : 0, 0]); } } }
  { const L = rows[rows.length - 1], k = len + .15, sl = slice(len), C = W(k, sl.sc, (g + 1 + sl.hs) / 2), cao = aoAt(k, sl.sc, g + 2);
    for (let j = 0; j + 1 < L.length; j++) rm.tri(C, L[j].p, L[j + 1].p, [cao, L[j].ao, L[j + 1].ao], [-dx, 0, -dz]); }
  /* the skylight shaft, lined up to the ground above; grass hangs over its lip */
  if (sky) { let top = g + 2; for (let kk = len - 2; kk <= len; kk++) for (let ss = -1; ss <= 2; ss++) { const [a, b] = tcCell112(x, z, d, kk, ss); if (inB(a, 0, b)) top = Math.max(top, terrainHeights[a + b * SX] + 1); }
    const y0 = g + 2.6, per = [], N = 20; for (let i = 0; i < N; i++) { const t = i / N * 4, e = Math.floor(t), f = t - e; const kq = [sky.k0, sky.k1, sky.k1, sky.k0][e], sq = [sky.s0, sky.s0, sky.s1, sky.s1][e], kn = [sky.k1, sky.k1, sky.k0, sky.k0][e], sn = [sky.s0, sky.s1, sky.s1, sky.s0][e]; per.push([kq + (kn - kq) * f, sq + (sn - sq) * f]); }
    const ring = y => per.map(([k, s]) => { const w = W(k, s, y), ck = (sky.k0 + sky.k1) / 2, cs = (sky.s0 + sky.s1) / 2, l = Math.hypot(ck - k, cs - s) || 1, m = (.05 + .22 * scFbm112(w[0], w[1] * .7, w[2]) + scLedge112(w[0], w[1], w[2])) * Math.min(1, (top - y) / .6 + .15);
      return { p: W(k + (ck - k) / l * m, s + (cs - s) / l * m, y), a: Math.min(1, .45 + .55 * (y - y0) / Math.max(1, top - y0)) }; });
    const ys = []; for (let y = y0; y < top; y += .5) ys.push(y); ys.push(top + .04); const rs = ys.map(ring), C = W((sky.k0 + sky.k1) / 2, (sky.s0 + sky.s1) / 2, 0);
    for (let r = 0; r + 1 < rs.length; r++) for (let i = 0; i < N; i++) { const a = rs[r][i], b = rs[r][(i + 1) % N], cc = rs[r + 1][(i + 1) % N], dd = rs[r + 1][i];
      rm.quad(a.p, b.p, cc.p, dd.p, [a.a, b.a, cc.a, dd.a], [C[0] - a.p[0], 0, C[2] - a.p[2]]); }
    for (let i = 0; i < N; i++) { const q = rs[rs.length - 1][i].p; scGrass112(M, q[0], q[1], q[2], C[0] - q[0], C[2] - q[2], R, 3); }
    c.shaft = { x: C[0], z: C[2], top, floor: g + 1, hk: Math.abs(sky.k1 - sky.k0) * .42, hs: Math.abs(sky.s1 - sky.s0) * .42 };
    /* the ladder: two weathered poles lashed with rungs, from the sand up against the far lip */
    /* the ladder: two weathered poles lashed with rungs. Its foot stands on the sand; it leans until a pole meets the far wall of the
       shaft (the wall as drawn, bumps and all), so it touches without passing into the rock, and it rises half a metre past the lip */
    const lip = (() => { let h = g + 1; for (const ss of [0, 1]) { const [a, b] = tcCell112(x, z, d, len, ss); if (inB(a, 0, b)) h = Math.max(h, terrainHeights[a + b * SX] + 1); } return h; })();
    const wallK = (y, s) => { const k = sky.k1, ck = (sky.k0 + sky.k1) / 2, cs = (sky.s0 + sky.s1) / 2, l = Math.hypot(ck - k, cs - s) || 1, w = W(k, s, y);
      const m = (.05 + .22 * scFbm112(w[0], w[1] * .7, w[2]) + scLedge112(w[0], w[1], w[2])) * Math.min(1, (top - y) / .6 + .15); return k + (ck - k) / l * m; };
    const r0 = .05, sR = [.26, .74], yb = g + 1; let best = null;
    for (let kb = len - 3.4; kb <= len - 1.6; kb += .1) { const free = (k, s, y) => { for (const [ok, os] of [[0, 0], [.4, 0], [-.4, 0], [0, .4], [0, -.4]]) if (!air(Math.round(k + ok), Math.round(s + os), Math.floor(y))) return false; return true; };
      let t = 1e9; for (let y = Math.max(yb + .5, slice(len - 1).hs); y <= lip; y += .1) for (const s of sR) t = Math.min(t, (wallK(y, s) - r0 - kb) / (y - yb));
      if (!(t > 0 && t < 2)) continue; let ok = true, margin = 9;
      for (let y = yb + .1; y <= lip && ok; y += .2) { const k = kb + (y - yb) * t; for (const s of sR) { if (y < lip - .6 && !free(k, s, y)) ok = false; if (y > slice(len - 1).hs - .3 && k < sky.k0 + .45) ok = false; } margin = Math.min(margin, sky.k1 - k); }
      if (ok && (!best || Math.abs(t - .3) < Math.abs(best.t - .3))) best = { kb, t }; }
    if (best) { const { kb, t } = best, ax = dx ? [0, 0, 1] : [1, 0, 0], wood = [.43, .33, .23], dark = [.25, .2, .15], yTop = lip + .55, b0 = W(kb, .5, yb - .04), b1 = W(kb + (yTop - yb) * t, .5, yTop);
      c.ladder = { b0, b1 };
      for (const o of [-.24, .24]) scPole112(M, [b0[0] + ax[0] * o, b0[1], b0[2] + ax[2] * o], [b1[0] + ax[0] * o, b1[1], b1[2] + ax[2] * o], .045, wood);
      const L = Math.hypot(b1[0] - b0[0], b1[1] - b0[1], b1[2] - b0[2]);
      for (let tt = .32; tt < L - .2; tt += .31) { const f = tt / L, p = [b0[0] + (b1[0] - b0[0]) * f, b0[1] + (b1[1] - b0[1]) * f, b0[2] + (b1[2] - b0[2]) * f];
        scPole112(M, [p[0] - ax[0] * .27, p[1], p[2] - ax[2] * .27], [p[0] + ax[0] * .27, p[1], p[2] + ax[2] * .27], .028, tcJit112(wood, .92 + R() * .16));
        for (const o of [-.24, .24]) M.blob(p[0] + ax[0] * o, p[1], p[2] + ax[2] * o, .055, .04, .055, dark, 0, 5); } } }
  /* the cliff face over the blocks round the mouth: each block face that looks out to sea, a little proud of it */
  const SW = 8, KM = 6, face = new Map(), key = (s, y) => s * 512 + y;
  const inArch = (s, y) => s > front.s0 && s < front.s1 && y < (s < front.s0 + .02 || s > front.s1 - .02 ? front.hs : front.yv(s));
  for (let ss = -SW; ss <= SW; ss++) for (let y = SEA - 2; y <= g + 18; y++) {
    if (ss >= -cell[kF].wl && ss <= cell[kF].wr && y >= g + 1 - (c.gully && Math.sign(ss) === Math.sign(c.gully) && Math.abs(ss) === 2 ? g + 1 - SEA : 0) && y < (cell[kF].T[ss] || g + 1)) { face.set(key(ss, y), { k: kF, arch: true }); continue; }
    for (let kk = -3; kk <= KM; kk++) { if (air(kk, ss, y)) continue; if (kk > -3 && air(kk - 1, ss, y)) face.set(key(ss, y), { k: kk }); break; } }
  c.dbgFaces = TC_QA112 ? [...face].map(([kq, f]) => [Math.round(kq / 512), kq - Math.round(kq / 512) * 512, f.k, f.arch ? 1 : 0]) : null;
  const kRaw = (sv, yv) => { let m = 1e9, arch = false; for (const s2 of [sv - .5, sv + .5]) for (const y2 of [yv - 1, yv]) { const f = face.get(key(s2, y2)); if (f) { if (f.k < m) m = f.k; if (f.arch) arch = true; } } return m === 1e9 ? null : { k: m - .5, arch }; };
  /* the face is smoothed so it hangs clear in front of every step of the blocks: the nearest-to-sea of the corners two metres round,
     then averaged over two metres (each average is of values no deeper than this corner, so it never cuts into the rock);
     the corners of the arch stay where they are, to meet the liner */
  const CK = new Map(), ck = (sv, yv) => Math.round((sv + 50.5) * 1024 + yv);
  for (let sv = -SW - .5; sv <= SW + .5; sv++) for (let yv = SEA - 2; yv <= g + 20; yv++) { const r = kRaw(sv, yv); if (r) CK.set(ck(sv, yv), { r, sv, yv }); }
  const MN = new Map(); for (const [kk, { r, sv, yv }] of CK) { let m = r.k; if (!r.arch) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const q = CK.get(ck(sv + a, yv + b)); if (q && !q.r.arch) m = Math.min(m, q.r.k); } MN.set(kk, m); }
  const SMK = new Map(); for (const [kk, { r, sv, yv }] of CK) { if (r.arch) { SMK.set(kk, r.k); continue; } let t = 0, n = 0;
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const j = ck(sv + a, yv + b), q = MN.get(j), qr = CK.get(j); if (q !== undefined && !qr.r.arch) { t += q; n++; } } SMK.set(kk, Math.min(r.k, n ? t / n : r.k)); }
  const kAt = (sv, yv) => { const v = SMK.get(ck(sv, yv)); return v === undefined ? null : v; };
  const arcD = (s, y) => { const F = prof(front, kF - .5); let m = 9; for (let i = 0; i + 1 < F.length; i++) { const [ax, ay] = F[i], [bx, by] = F[i + 1], ex = bx - ax, ey = by - ay, t = Math.max(0, Math.min(1, ((s - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1))); m = Math.min(m, Math.hypot(s - ax - ex * t, y - ay - ey * t)); } return m; };
  const tops = new Map();
  /* only the steep face: where the ground steps back more than two metres from the foot of the cliff, the hill above is the island's own */
  for (let ss = -SW; ss <= SW; ss++) { let km = 1e9; for (let y = SEA - 2; y <= g + 18; y++) { const f = face.get(key(ss, y)); if (f && !f.arch) km = Math.min(km, f.k); }
    for (let y = SEA - 2; y <= g + 18; y++) { const f = face.get(key(ss, y)); if (f && !f.arch && f.k > km + 2) face.delete(key(ss, y)); } }
  for (let ss = -SW; ss <= SW; ss++) for (let y = SEA - 2; y <= g + 18; y++) { const f = face.get(key(ss, y)); if (!f) continue;
    if (!f.arch) { const [a, b] = tcCell112(x, z, d, f.k, ss); if (inB(a, 0, b)) { TC112.rock.add(a + b * SX); const [a2, b2] = tcCell112(x, z, d, f.k + 1, ss); if (inB(a2, 0, b2)) TC112.rock.add(a2 + b2 * SX); } }
    if (!face.get(key(ss, y + 1))) tops.set(ss, Math.max(tops.get(ss) || -1e9, y + 1));
    const c4 = [kAt(ss - .5, y), kAt(ss + .5, y), kAt(ss + .5, y + 1), kAt(ss - .5, y + 1)]; if (c4.some(v => v === null)) continue;
    const N = f.arch || Math.abs(ss) <= 3 ? 6 : 3, pt = (u, v) => { const s = ss - .5 + u, yy = y + v, k0 = (c4[0] * (1 - u) + c4[1] * u) * (1 - v) + (c4[3] * (1 - u) + c4[2] * u) * v, w = W(k0, s, yy);
        const t = Math.min(1, arcD(s, yy) / .8), m = (.04 + .3 * scFbm112(w[0] * .7, w[1] * .7, w[2] * .7) + scLedge112(w[0], w[1], w[2])) * t * Math.min(1, Math.max(0, (yy - (SEA - 1.5)) / 1.2) + .3);
        const ao = (.8 + .2 * Math.min(1, Math.max(0, (yy - g - 1) / 1.5))) * (f.arch ? .78 + .22 * t : 1); return { p: W(k0 - m, s, yy), s, y: yy, ao, k: k0 - m }; };
    /* the foot of the face runs on down into the sand, so the cliff never stands on the beach with a gap under it */
    if (!f.arch && !face.get(key(ss, y - 1))) { const a = pt(0, 0), b = pt(1, 0), da = [a.p[0], a.p[1] - 1.2, a.p[2]], db = [b.p[0], b.p[1] - 1.2, b.p[2]]; rm.quad(da, db, b.p, a.p, [.6, .6, b.ao, a.ao], [-dx, 0, -dz]); }
    const G = []; for (let j = 0; j <= N; j++) { const r = []; for (let i = 0; i <= N; i++) r.push(pt(i / N, j / N)); G.push(r); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = G[j][i], b = G[j][i + 1], cc = G[j + 1][i + 1], dd = G[j + 1][i];
      for (const tr of [[a, b, cc], [a, cc, dd]]) { const ms = (tr[0].s + tr[1].s + tr[2].s) / 3, my = (tr[0].y + tr[1].y + tr[2].y) / 3; if (f.arch && inArch(ms, my)) continue;
        rm.tri(tr[0].p, tr[1].p, tr[2].p, [tr[0].ao, tr[1].ao, tr[2].ao], [-dx, .15, -dz]); } }
    /* the top edge rolls over onto the ground above, so no square corner of a block shows: rock for half a metre, then the grass */
    if (!face.get(key(ss, y + 1)) && y + 1 >= g + 2) { const T0 = G[N].map(q => ({ p: W(q.k + .2, q.s, q.y + .13), ao: 1 })), T1 = G[N].map(q => ({ p: W(q.k + .55, q.s, q.y + .03), ao: 1 }));
      for (let i = 0; i < N; i++) { rm.quad(G[N][i].p, G[N][i + 1].p, T0[i + 1].p, T0[i].p, [G[N][i].ao, G[N][i + 1].ao, 1, 1], [-dx * .5, 1, -dz * .5]); rm.quad(T0[i].p, T0[i + 1].p, T1[i + 1].p, T1[i].p, [1, 1, 1, 1], [0, 1, 0]); } } }
  /* grass and scrub over the top edge of the cliff */
  for (const [ss, yt] of tops) { if (yt < g + 2) continue; for (let u = -.5; u < .5; u += .16) { const s = ss + u, k = kAt(Math.round(s - .5) + .5, yt); if (k === null) continue; const p = W(k - .04, s, yt); scGrass112(M, p[0], p[1], p[2], -dx, -dz, R, 1); }
    if (R() < .35) { const p = W((kAt(ss - .5, yt) ?? 0) + .6, ss, yt), gy = scGround112(p[0], p[2], yt), ry = .3 + R() * .2; M.blob(p[0], gy + ry * .55, p[2], .45 + R() * .35, ry, .45 + R() * .35, tcJit112([.2, .27, .13], .85 + R() * .3), 0, 7); } }
  /* fallen blocks: bedded in the sand (the lowest part of each sits below the ground under it, so none floats), never into a wall,
     the cliff, the ladder's foot or one another, and off the walking line */
  const footK = ss => { let m = 1e9; for (let y = SEA - 2; y <= g + 18; y++) { const f = face.get(key(Math.round(ss), y)); if (f && !f.arch) { m = f.k - .5; break; } } return m; };
  const placed = c.ladder ? [{ x: c.ladder.b0[0], z: c.ladder.b0[2], r: .9 }] : [];
  const nb = 7 + Math.floor(R() * 4); for (let i = 0, tries = 0; i < nb && tries < 60; tries++) { const inside = i < nb * .55;
    const r = inside ? .22 + R() * .4 : .3 + R() * .75, sx = r * (1 + R() * .5), sz = r * (.8 + R() * .4), sy = r * (.55 + R() * .3), rh = Math.max(sx, sz) * 1.15;
    let k, s, yaw;
    if (inside) { k = kF + .8 + R() * (len - kF - 1.8); const sl = slice(Math.max(kF, Math.min(len, k))), side = R() < .5 ? -1 : 1; if (sl.s1 - sl.s0 < 2 * rh + 1.6) continue;
      s = side < 0 ? sl.s0 + rh + .08 : sl.s1 - rh - .08; yaw = 0; if (c.gully && Math.sign(s) === Math.sign(c.gully) && k < 1.6) continue; }
    else { k = kF - 1.4 - R() * 5; s = (R() - .5) * 11; if (Math.abs(s) < 1.2 + rh) continue; if (footK(s - rh) < k + rh + .1 || footK(s + rh) < k + rh + .1 || footK(s) < k + rh + .1) continue; yaw = R() * 6.28; }
    const p0 = W(k, s, 0); if (placed.some(q => Math.hypot(q.x - p0[0], q.z - p0[2]) < q.r + rh + .05)) continue;
    /* the ground under it, as drawn: its centre goes in so the block's foot is below the lowest of it */
    let lo = 1e9, hi = -1e9; for (const [ox, oz] of [[0, 0], [rh, 0], [-rh, 0], [0, rh], [0, -rh]]) { const gq = inside ? g + 1 : scGround112(p0[0] + ox, p0[2] + oz, g + 1); lo = Math.min(lo, gq); hi = Math.max(hi, gq); }
    if (lo <= SEA + .55 || hi - lo > sy * 1.2) continue;
    scBoulder112(rm, p0[0], lo + sy * .25, p0[2], sx, sy, sz, yaw, inside ? aoAt(k, s, g + 1.5) : 1); placed.push({ x: p0[0], z: p0[2], r: rh }); i++; }
  /* a bleached log washed up at the tide line: it lies on the sand, resting on the highest of it, sunk a little */
  for (let tries = 0; tries < 12; tries++) { const k = kF - 2.5 - R() * 3, s = (R() < .5 ? -1 : 1) * (2.2 + R() * 3), p = W(k, s, 0), a = R() * 3.1, L = 1.6 + R() * 1.4, r = .11;
    const A = [p[0] - Math.cos(a) * L / 2, p[2] - Math.sin(a) * L / 2], Bq = [p[0] + Math.cos(a) * L / 2, p[2] + Math.sin(a) * L / 2];
    if (placed.some(q => Math.hypot(q.x - p[0], q.z - p[2]) < q.r + L / 2 + .1)) continue;
    const gs = []; for (let i = 0; i <= 6; i++) { const f = i / 6; gs.push(scGround112(A[0] + (Bq[0] - A[0]) * f, A[1] + (Bq[1] - A[1]) * f, g + 1)); }
    if (Math.min(...gs) <= SEA + .6 || footK(s) < k + L / 2) continue;
    let y0 = gs[0] + r * .6, y1 = gs[6] + r * .6; for (let i = 1; i < 6; i++) { const f = i / 6, need = gs[i] + r * .6 - (y0 + (y1 - y0) * f); if (need > 0) { y0 += need; y1 += need; } }
    scPole112(M, [A[0], y0, A[1]], [Bq[0], y1, Bq[1]], r, [.66, .62, .55]); placed.push({ x: p[0], z: p[2], r: L / 2 }); break; }
}
/* the ground as it is drawn and walked; at generation, before it can be asked, the top of the blocks */
function scGround112(x, z, fb) { try { const v = surfY(x, z); if (Number.isFinite(v)) return v; } catch (_) {} const X = Math.floor(x), Z = Math.floor(z); return X >= 0 && Z >= 0 && X < SX && Z < SZ ? terrainHeights[X + Z * SX] + 1 : fb; }
/* hanging grass: a few blades from a point on an edge, falling out and down; they sway (aE < 0) */
function scGrass112(M, x, y, z, ox, oz, R, n) { const l = Math.hypot(ox, oz) || 1; ox /= l; oz /= l;
  for (let i = 0; i < n; i++) { const L = .25 + R() * .55, sx = (R() - .5) * .14, sz = (R() - .5) * .14, col = R() < .3 ? [.55, .5, .25] : tcJit112([.27, .37, .14], .8 + R() * .35), w = .035;
    const a = [x + sx, y + .02, z + sz], b = [x + sx + ox * L * .35, y - L * .2, z + sz + oz * L * .35], cc = [x + sx + ox * L * .45 + (R() - .5) * .1, y - L, z + sz + oz * L * .45 + (R() - .5) * .1];
    M.tri([a[0] - oz * w, a[1], a[2] + ox * w], [a[0] + oz * w, a[1], a[2] - ox * w], b, col, -1); M.tri([a[0] + oz * w, a[1], a[2] - ox * w], b, cc, tcJit112(col, .85), -1); } }
/* a round pole between two points (rails, rungs, driftwood) */
function scPole112(M, a, b, r, col) { const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], L = Math.hypot(ex, ey, ez) || 1, e = [ex / L, ey / L, ez / L];
  const u0 = Math.abs(e[1]) < .9 ? [0, 1, 0] : [1, 0, 0]; let u = [e[1] * u0[2] - e[2] * u0[1], e[2] * u0[0] - e[0] * u0[2], e[0] * u0[1] - e[1] * u0[0]]; const ul = Math.hypot(...u); u = u.map(q => q / ul); const v = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]];
  const n = 6; for (let i = 0; i < n; i++) { const t0 = i / n * 6.2832, t1 = (i + 1) / n * 6.2832, o0 = [u[0] * Math.cos(t0) + v[0] * Math.sin(t0), u[1] * Math.cos(t0) + v[1] * Math.sin(t0), u[2] * Math.cos(t0) + v[2] * Math.sin(t0)], o1 = [u[0] * Math.cos(t1) + v[0] * Math.sin(t1), u[1] * Math.cos(t1) + v[1] * Math.sin(t1), u[2] * Math.cos(t1) + v[2] * Math.sin(t1)];
    const nn = [(o0[0] + o1[0]) / 2, (o0[1] + o1[1]) / 2, (o0[2] + o1[2]) / 2], k = .85 + .25 * Math.max(0, nn[1]);
    M.quad([a[0] + o0[0] * r, a[1] + o0[1] * r, a[2] + o0[2] * r], [a[0] + o1[0] * r, a[1] + o1[1] * r, a[2] + o1[2] * r], [b[0] + o1[0] * r, b[1] + o1[1] * r, b[2] + o1[2] * r], [b[0] + o0[0] * r, b[1] + o0[1] * r, b[2] + o0[2] * r], tcJit112(col, k), 0, nn); } }
/* a fallen block: a rounded, lumpy box with a flatter top, as the beds break */
function scBoulder112(rm, cx, cy, cz, sx, sy, sz, yaw, aoBase) { const N = 3, ca = Math.cos(yaw), sa = Math.sin(yaw);
  const P = (p) => { const l = Math.hypot(...p) || 1, q = [p[0] * .45 + p[0] / l * .55, p[1] * .6 + p[1] / l * .4, p[2] * .45 + p[2] / l * .55]; let X = q[0] * sx, Y = q[1] * sy, Z = q[2] * sz;
    const wx = cx + X * ca - Z * sa, wz = cz + X * sa + Z * ca, m = 1 + .22 * (scFbm112(wx * 1.3, cy + Y * 1.3, wz * 1.3) - .5); return { p: [cx + (X * ca - Z * sa) * m, cy + Y * m, cz + (X * sa + Z * ca) * m], ao: aoBase * (.5 + .5 * Math.min(1, Math.max(0, (p[1] + .7) / 1.3))) }; };
  const faces = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];
  for (const [ia, ib, ic, sg] of faces) { const G = []; for (let j = 0; j <= N; j++) { const r = []; for (let i = 0; i <= N; i++) { const p = [0, 0, 0]; p[ia] = -1 + 2 * i / N; p[ib] = -1 + 2 * j / N; p[ic] = sg; r.push(P(p)); } G.push(r); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i], m = [(a.p[0] + c.p[0]) / 2 - cx, (a.p[1] + c.p[1]) / 2 - cy, (a.p[2] + c.p[2]) / 2 - cz];
      rm.quad(a.p, b.p, c.p, d.p, [a.ao, b.ao, c.ao, d.ao], m); } }
}

/* ---------- build all the sea caves once per island ---------- */
function scBuild112() { const k = SEED + ':' + TC112.caves.length + ':' + TC112.caves.map(c => c.closed ? 0 : 1).join(''); if (SC112.key === k) return; SC112.key = k;
  const rm = scRM112(), M = tcMB112(); let sd = ((SEED | 0) ^ 0x5ea112) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  for (const c of TC112.caves) { if (c.closed || !c.sea) continue; try { scCave112(c, rm, M, R); } catch (e) { tcErr112('seacave', e); } }
  const up = (buf, arr) => { const b = buf || gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return b; };
  const ra = new Float32Array(rm.V), pa = new Float32Array(M.V); SC112.rock = up(SC112.rock, ra); SC112.rockN = ra.length / 7; SC112.prop = up(SC112.prop, pa); SC112.propN = pa.length / 10;
}
/* the cliff blocks the face covers are drawn as blocks, not smoothed into a ramp in front of it; they are stood on as blocks too */
{ const old = natCol; natCol = function (x, z) { if (TC112.rock.size && x >= 0 && z >= 0 && x < SX && z < SZ && TC112.rock.has(x + z * SX)) return false; return old(x, z); }; }
{ const old = terrainPatch111; terrainPatch111 = function (x, z) { if (TC112.rock.size && TC112.rock.has(x + z * SX)) return null; return old(x, z); }; }
/* which columns: decided when the island is made (before any chunk is meshed), from the same scan */
function scRockCols112() { TC112.rock.clear(); SC112.key = ''; const rm = scRM112(), M = tcMB112(); let sd = 7; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  for (const c of TC112.caves) if (!c.closed && c.sea) try { scCave112(c, rm, M, R); } catch (e) { tcErr112('seacols', e); } }
{ const old = generate; generate = function () { const r = old.apply(this, arguments); try { scRockCols112(); } catch (e) { tcErr112('seacols', e); } return r; }; }

/* ---------- the rock shader ---------- */
function scProg112() { if (SC112.prog) return SC112.prog;
  SC112.prog = mkProg(`attribute vec3 aPos;attribute vec3 aNor;attribute float aAO;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vP,vN;varying float vAO,vD;
void main(){vP=aPos;vN=aNor;vAO=aAO;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uSkyCol,uCam;uniform float uSkyLevel,uAmb,uSea;uniform vec4 uRkSun;varying vec3 vP,vN;varying float vAO,vD;${FOGF}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 cell2(vec3 p){vec3 i=floor(p),f=fract(p);float m1=8.,m2=8.;vec3 d1=vec3(0.);for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 o=vec3(float(x),float(y),float(z));vec3 r=o+vec3(h3(i+o),h3(i+o+17.3),h3(i+o+41.9))*.8+.1-f;float q=dot(r,r);if(q<m1){m2=m1;m1=q;d1=r;}else if(q<m2)m2=q;}return vec3(sqrt(m1),sqrt(m2),d1.y);}
float warp(vec2 q){return .45*sin(q.x*.11+sin(q.y*.07)*1.7)+.3*sin(q.y*.13-q.x*.05)+.12*sin((q.x+q.y)*.37);}
void main(){vec3 p=vP,n=normalize(vN);
 /* the surface is rough at every scale: the facet normal is bent by the slope of a few layers of noise (bump) */
 {float e=.06;vec3 q=p*2.3;float b0=vn(q)+.5*vn(q*2.7),bx=vn(q+vec3(e,0,0))+.5*vn((q+vec3(e,0,0))*2.7),by=vn(q+vec3(0,e,0))+.5*vn((q+vec3(0,e,0))*2.7),bz=vn(q+vec3(0,0,e))+.5*vn((q+vec3(0,0,e))*2.7);
  vec3 gq=vec3(bx-b0,by-b0,bz-b0)/e;n=normalize(n-.16*(gq-n*dot(gq,n)));}
 float sy=(p.y+warp(p.xz))*1.05,bi=floor(sy),bf=fract(sy),h=h1(bi),h2=h1(bi+31.);
 vec3 c=h<.32?vec3(.70,.62,.50):h<.52?vec3(.77,.71,.60):h<.68?vec3(.62,.61,.58):h<.84?vec3(.69,.58,.44):vec3(.73,.70,.65);
 c=mix(c,vec3(.7,.66,.58),.25*vn(p*vec3(.35,1.6,.35)));
 c*=.95+.06*sin(bf*9.42+vn(p*1.1)*3.);
 float gr=smoothstep(0.,.035,bf)*smoothstep(1.,.955,bf);c*=mix(.55,1.,gr);
 c*=.9+.18*vn(p*4.1)+.06*vn(p*9.7);
  /* honeycomb weathering (tafoni): a close network of hollows with thin ridges between them, in patches, more in some beds; each hollow
    is shadowed under its upper lip and lit on its lower floor, and the ridges catch the light */
 float mask=smoothstep(.45,.8,step(.5,h2)*.55+vn(p*.38+3.)*.75-.2);vec3 cq=cell2(p*vec3(7.5,9.,7.5)*(1.+.5*vn(p*.3)));float rid=cq.y-cq.x;
 float hol=smoothstep(.04,.22,rid);float lipd=clamp(cq.z*2.2+.35,0.,1.);
 c*=1.-mask*hol*(.16+.34*lipd);c*=1.+mask*.1*(1.-smoothstep(.0,.05,rid));
 float big=smoothstep(.62,.9,vn(p*.9+11.))*mask;vec3 cb=cell2(p*1.6+5.);c*=1.-big*.35*smoothstep(.05,.3,cb.y-cb.x)*clamp(cb.z*1.6+.5,0.,1.);
 float st=vn(vec3((p.x+p.z)*.9,p.y*.08,(p.x-p.z)*.4));c*=1.-.12*smoothstep(.66,.95,st)*(1.-abs(n.y));
 float hh=p.y-uSea;float wet=1.-smoothstep(.85,2.3,hh+(vn(p*1.4)-.5)*.6);c=mix(c,c*vec3(.38,.4,.42),wet*.88);
 c=mix(c,vec3(.13,.2,.1),wet*smoothstep(.45,0.,abs(hh-1.1+(vn(p*3.)-.5)*.3))*.55);
 c=mix(c,min(c*1.18+.05,vec3(1.)),smoothstep(2.,2.3,hh)*(1.-smoothstep(2.4,3.,hh))*.45*vn(p*4.));
 c=mix(c,vec3(.25,.31,.15),smoothstep(.55,.95,n.y)*smoothstep(.55,.8,vn(p*1.7+9.))*.55*(1.-wet));
 vec3 L3=uRkSun.xyz;float ndl=max(dot(n,L3),0.)*uRkSun.w;vec3 sky=uSkyCol*uSkyLevel,amb=vec3(.80,.88,1.)*uAmb;
 vec3 lit=max(sky,amb)*(.5+.22*n.y+.08*n.x)+vec3(1.,.93,.8)*uSkyLevel*ndl*.8;lit*=vAO;
 vec3 V=normalize(uCam-p),H=normalize(V+L3);float sp=pow(max(dot(n,H),0.),36.)*wet*uRkSun.w*.55*vAO;
 vec3 col=c*lit+vec3(1.,.95,.85)*sp;gl_FragColor=vec4(post(col,vD),1.);}`);
  return SC112.prog; }
/* the shaft of sun through the skylight: added light, brightest at the top, motes drifting */
function scShaftProg112() { if (SC112.sprog) return SC112.sprog;
  SC112.sprog = mkProg(`attribute vec3 aPos;attribute float aA;uniform mat4 uVP;uniform vec3 uCam;varying float vA,vD;varying vec3 vP;void main(){vA=aA;vP=aPos;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;uniform vec3 uCol;uniform float uT,uFar;varying float vA,vD;varying vec3 vP;
float h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
void main(){vec3 q=vP*vec3(7.,5.,7.)+vec3(0.,uT*.35,uT*.12);float m=step(.992,h3(floor(q)))*.9;float f=(1.-smoothstep(uFar*.5,uFar,vD))*smoothstep(1.,3.,vD);gl_FragColor=vec4(uCol*vA*(.82+m)*f,1.);}`);
  return SC112.sprog; }
function scShaftMesh112() { const s = sunDir(), day = clamp(skyDay(), 0, 1); if (s[1] < .12 || day < .15) return 0; const V = [];
  for (const c of TC112.caves) { const S = c.shaft; if (!S || c.closed) continue; const H = S.top - S.floor, ox = clamp(-s[0] / s[1] * H, -2.2, 2.2), oz = clamp(-s[2] / s[1] * H, -2.2, 2.2);
    for (const [w, a0, a1] of [[1, .025, .012], [.62, .05, .022], [.3, .06, .03]]) { const hx = S.hk * w + .05, hz = S.hs * w + .05, ax = c.dx ? hx : hz, az = c.dx ? hz : hx;
      const T = [[S.x - ax, S.top, S.z - az], [S.x + ax, S.top, S.z - az], [S.x + ax, S.top, S.z + az], [S.x - ax, S.top, S.z + az]], Bt = T.map(p => [p[0] + ox, S.floor + .05, p[2] + oz]);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; V.push(...T[i], a0 * day, ...T[j], a0 * day, ...Bt[j], a1 * day, ...T[i], a0 * day, ...Bt[j], a1 * day, ...Bt[i], a1 * day); } }
    /* the pool of sun on the sand */
    const cx = S.x + ox, cz = S.z + oz, r = Math.max(S.hk, S.hs) + .4; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, b = (i + 1) / 14 * 6.2832; V.push(cx, S.floor + .06, cz, .1 * day, cx + Math.cos(a) * r, S.floor + .06, cz + Math.sin(a) * r * .8, 0, cx + Math.cos(b) * r, S.floor + .06, cz + Math.sin(b) * r * .8, 0); } }
  const arr = new Float32Array(V); if (!SC112.sbuf) SC112.sbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.sbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW); return arr.length / 4; }

/* ---------- drawing: in the world, and in a vision of the island's other times ---------- */
function scDraw112(sk, amb, fn, ff, fc, vision) {
  if (!TC112.caves.some(c => c.sea && !c.closed)) return; let near = 1e9; for (const c of TC112.caves) if (c.sea) near = Math.min(near, Math.hypot(c.mx - camEx, c.mz - camEz)); if (near > ff + 40) return;
  scBuild112(); if (!SC112.rockN) return;
  const fog = vision ? tcFogU112 : setFogU;
  { const pr = scProg112(), s = sunDir(), w = clamp((s[1] - .05) * 4, 0, 1) * clamp(skyDay() * 1.4, 0, 1); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aAO); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.rock);
    gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 28, 12); gl.vertexAttribPointer(pr.a.aAO, 1, gl.FLOAT, false, 28, 24);
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uSea, SEA + 1);
    gl.uniform4f(pr.u.uRkSun, s[0], s[1], s[2], w); fog(pr, fn, ff, fc); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, SC112.rockN); }
  if (SC112.propN) { const pr = hsProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aE); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.prop);
    gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(pr.a.aE, 1, gl.FLOAT, false, 40, 36);
    { const uw = gl.getUniformLocation(pr.p, 'uTmV'); if (uw) gl.uniform1f(uw, (performance.now() / 1000) % 1000); }
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uSunF, 1); gl.uniform1f(pr.u.uGlow, 0);
    fog(pr, fn, ff, fc); gl.drawArrays(gl.TRIANGLES, 0, SC112.propN); }
  gl.enable(gl.CULL_FACE);
  { const n = scShaftMesh112(); if (n) { const pr = scShaftProg112(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aA); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.sbuf);
      gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(pr.a.aA, 1, gl.FLOAT, false, 16, 12); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz);
      gl.uniform3f(pr.u.uCol, 1, .9, .72); gl.uniform1f(pr.u.uT, performance.now() / 1000 % 1000); gl.uniform1f(pr.u.uFar, ff);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, n); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); } }
}
{ const old = drawHouses; drawHouses = function (sk, amb, fogNear, fogFar, fogCol) { const r = old.apply(this, arguments); try { if (!TC112.vis) scDraw112(sk, amb, fogNear, fogFar, fogCol, false); } catch (e) { tcErr112('seadraw', e); } return r; }; }
