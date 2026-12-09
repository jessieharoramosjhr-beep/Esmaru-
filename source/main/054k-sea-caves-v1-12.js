/* ===================== [SEA CAVES v1.12] =====================
   The time caves are sea caves: cut by the waves into layered rock at the shore, after the reference photographs of coastal
   sea caves and arches, and after what is known of real ones (docs/SEA-CAVES.md, with sources). Drawn over the carved blocks:
   - the rock: a liner inside (no block steps) and a cliff face round the mouth. The beds are one function in the shape and in
     the colour: dark basalt that stands out in ledges and breaks along the vertical joints of its columns, yellow tuff cut
     back into alcoves and honeycomb, pale ignimbrite with flecks of pumice. Above the surf the walls are broken into chunky
     plucked facets; where the surf reaches they are ground smooth;
   - the bands of the shore by height over the sea: red crusts and brown weed at the foot (the weed only in the light of the
     mouth), barnacles, the black lichen band, a salt bloom, orange lichen and grey tufts of orchil on the sunny cliff;
   - the light, from where it can come: the sky through the mouth and the skylight (each point knows how much of them it sees
     and which way), the sun only where a line to it passes through no rock (traced, and traced again as the sun moves), warm
     light bounced off the sunlit sand, and over the water blue-green light from below with moving caustic lines;
   - fallen slabs of the beds on the sand, rounded cobbles where the sea reaches, limpets at the waterline, a ladder up
     through the skylight, grass over the edges, a shaft of sun with motes;
   - the sea in the gully: the swell on its 9.5 s period in groups, each wave running in as a foaming bore, slamming into
     the head under the roof, throwing spray and draining back; the big ones boom;
   - the life: red rock crabs on the rock and sand (mostly black, the odd larger red one), seals hauled out in a cave once
     the colony hunts them. The cliff face and the liner keep to the air side of the blocks, so no block shows through. */

const SC112 = { key: '', parts: [], prog: null, sprog: null, wprog: null, fprog: null, sbuf: null, wbuf: null, fbuf: null, job: null, fx: [], lt: 0, lateT: 0 };
TC112.rock = new Set(); TC112.floorAt = new Map();

/* ---------- shared with the shader: the same numbers on both sides, so shape and colour agree ---------- */
const scWarp112 = (x, z) => .45 * Math.sin(x * .11 + Math.sin(z * .07) * 1.7) + .3 * Math.sin(z * .13 - x * .05) + .12 * Math.sin((x + z) * .37);
const scFr112 = v => v - Math.floor(v);
function scHws112(x, y, z) { let a = scFr112(x * .1031), b = scFr112(y * .1031), c = scFr112(z * .1031); const d = a * (c + 31.32) + b * (b + 31.32) + c * (a + 31.32); a += d; b += d; c += d; return scFr112((a + b) * c); }
/* the beds: thickness from about 0.7 to 2.2 m; each bed is basalt (0), ignimbrite (1) or tuff (2) */
const scBedU112 = (x, y, z) => { const t = (y + scWarp112(x, z)) * .95; return t + .4 * Math.sin(t * 1.3); };
const scBedT112 = bi => { const h = scFr112(.6180339 * bi + .0137 * bi * bi + .31); return h < .24 ? 0 : h < .4 ? 1 : 2; };
/* the columns of a basalt flow, seen from above: how far a point is from a joint between two columns */
function scVor2112(x, z) { const xi = Math.floor(x), zi = Math.floor(z); let m1 = 9, m2 = 9;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = xi + a, Z = zi + b, px = X + .1 + .8 * scHws112(X, Z, 7), pz = Z + .1 + .8 * scHws112(X, Z, 13), q = (px - x) ** 2 + (pz - z) ** 2; if (q < m1) { m2 = m1; m1 = q; } else if (q < m2) m2 = q; }
  return Math.sqrt(m2) - Math.sqrt(m1); }

function scVN112(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const h = (a, b, c) => tcHash112(xi + a, (yi + b) + (zi + c) * 4099, 113), l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h(0, 0, 0), h(1, 0, 0), u), l(h(0, 1, 0), h(1, 1, 0), u), v), l(l(h(0, 0, 1), h(1, 0, 1), u), l(h(0, 1, 1), h(1, 1, 1), u), v), w); }
const scFbm112 = (x, y, z) => scVN112(x * .9, y * .9, z * .9) * .58 + scVN112(x * 2.1 + 7, y * 2.1, z * 2.1) * .3 + scVN112(x * 4.7, y * 4.7 + 3, z * 4.7) * .12;
/* the nearest of a scatter of points: the pieces the waves pluck out */
function scVor112(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z); let m1 = 9, m2 = 9, id = 0;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) { const X = xi + a, Y = yi + b, Z = zi + c, j = Y * 7919 + Z * 131;
    const px = X + .1 + .8 * tcHash112(X, j, 31), py = Y + .1 + .8 * tcHash112(X, j, 47), pz = Z + .1 + .8 * tcHash112(X, j, 59), q = (px - x) ** 2 + (py - y) ** 2 + (pz - z) ** 2;
    if (q < m1) { m2 = m1; m1 = q; id = tcHash112(X, j, 71); } else if (q < m2) m2 = q; }
  return [Math.sqrt(m1), Math.sqrt(m2), id]; }

/* how far the rock stands out into the air at a point of the wall. free: 0 where a body can reach (it stays within a hand of
   the true wall, so nobody walks into it), 1 overhead (it swells and hangs). Never less than 3 cm, so no block face shows. */
const scRel0112 = t => t === 0 ? .2 : t === 1 ? .09 : .05;
function scRelief112(x, y, z, free) {
  const u = scBedU112(x, y, z), bi = Math.floor(u), f = u - bi, ty = scBedT112(bi);
  let bed = scRel0112(ty); if (f < .07) bed += (scRel0112(scBedT112(bi - 1)) - bed) * .5 * (1 - f / .07); else if (f > .93) bed += (scRel0112(scBedT112(bi + 1)) - bed) * .5 * (1 - (1 - f) / .07);
  const surf = Math.max(0, Math.min(1, (y - SEA - 1.6) / 1.2));
  let m = .03 + bed * (.45 + .55 * surf) + .06 * scFbm112(x * .8, y * .8, z * .8) * (.4 + .6 * surf);
  if (surf > 0) { const [d1, d2, id] = scVor112(x * 1.25, y * 1.5, z * 1.25); m += (id - .35) * .13 * Math.min(1, (d2 - d1) / .2) * surf; }
  if (ty === 2) m -= .18 * Math.max(0, Math.min(1, (scVN112(x * .8 + 11, y * 1.2, z * .8) - .55) / .25)) * surf;
  if (ty === 0) m -= .06 * Math.max(0, 1 - scVor2112(x * 1.6, z * 1.6) / .12);
  m += .26 * Math.max(0, scVN112(x * .3, y * .3, z * .3) - .3) * free;
  return Math.min(Math.max(.03, m), .14 + .5 * free); }

/* ---------- the rock mesh: position, facet normal, occlusion, the sky it sees (direction x amount), water light, bed ---------- */
function scRM112() { const V = [];
  const rm = { V, env: null, mat: 0, cand: null,
    tri(a, b, c, ao, hint) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-7) return; nx /= l; ny /= l; nz /= l;
      if (hint && nx * hint[0] + ny * hint[1] + nz * hint[2] < 0) { nx = -nx; ny = -ny; nz = -nz; }
      let i = 0; for (const p of [a, b, c]) { const e = rm.env ? rm.env(p) : [0, 1, 0, 0]; V.push(p[0], p[1], p[2], nx, ny, nz, ao[i++], e[0], e[1], e[2], e[3], rm.mat); }
      if (rm.cand && Math.abs(ny) < .55) { const y = (a[1] + b[1] + c[1]) / 3 - SEA - .9; if (y > .12 && y < .95) rm.cand.push([(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3, nx, ny, nz]); } },
    quad(a, b, c, d, ao, hint) { rm.tri(a, b, c, [ao[0], ao[1], ao[2]], hint); rm.tri(a, c, d, [ao[0], ao[2], ao[3]], hint); } };
  return rm;
}
const scW112 = (c, k, s, y) => [c.mx + c.dx * k + (c.dx ? 0 : s), y, c.mz + c.dz * k + (c.dx ? s : 0)];

/* ---------- one cave ---------- */
function scCave112(c, rm, M, R) {
  const { x, z, d, g, len } = c, dx = c.dx, dz = c.dz, clamp01 = v => Math.max(0, Math.min(1, v));
  const W = (k, s, y) => scW112(c, k, s, y), kOf = p => dx ? (p[0] - c.mx) * dx : (p[2] - c.mz) * dz, sOf = p => dx ? p[2] - c.mz : p[0] - c.mx;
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
  /* the liner narrows and lowers smoothly where the space does (a 5 m arch into a 3 m gallery): each half-metre slice takes the
     tightest of the slices within a metre, then they are averaged over half a metre; both keep it inside the open space */
  const ks5 = []; for (let k = kF; k <= len; k += .5) ks5.push(k); ks5.unshift(kF - .5); ks5.push(len + .5);
  const RAW = ks5.map(k => slice(Math.max(kF, Math.min(len, k))));
  const tight = RAW.map((_, i) => { const o = { s0: -1e9, s1: 1e9, hs: 1e9, yc: 1e9 }; for (let j = Math.max(0, i - 2); j <= Math.min(RAW.length - 1, i + 2); j++) { const q = RAW[j]; o.s0 = Math.max(o.s0, q.s0); o.s1 = Math.min(o.s1, q.s1); o.hs = Math.min(o.hs, q.hs); o.yc = Math.min(o.yc, q.yc); } return o; });
  const SL = RAW.map((q, i) => { const o = { s0: 0, s1: 0, hs: 0, yc: 0 }; let n = 0; for (let j = Math.max(0, i - 1); j <= Math.min(RAW.length - 1, i + 1); j++) { for (const f in o) o[f] += tight[j][f]; n++; } for (const f in o) o[f] /= n;
    o.s0 = Math.max(o.s0, q.s0); o.s1 = Math.min(o.s1, q.s1); o.hs = Math.min(o.hs, q.hs); o.yc = Math.max(o.hs + .3, Math.min(o.yc, q.yc)); return o; });
  /* any k between: the two half-metre slices round it, blended, and kept inside the space there */
  const slAt = k => { let i = 0; while (i + 2 < ks5.length && ks5[i + 1] <= k) i++; const A = SL[i], B = SL[i + 1], t = clamp01((k - ks5[i]) / ((ks5[i + 1] - ks5[i]) || 1)), q = slice(Math.max(kF, Math.min(len, k))), o = {};
    for (const f of ['s0', 's1', 'hs', 'yc']) o[f] = A[f] + (B[f] - A[f]) * t; o.s0 = Math.max(o.s0, q.s0); o.s1 = Math.min(o.s1, q.s1); o.hs = Math.min(o.hs, q.hs); o.yc = Math.max(o.hs + .3, Math.min(o.yc, q.yc));
    o.sc = (o.s0 + o.s1) / 2; const hw = (o.s1 - o.s0) / 2; o.yv = sv => Math.min(o.hs + (o.yc - o.hs) * (1 - Math.pow(Math.min(1, Math.abs(sv - o.sc) / hw), 1.5)), q.T(Math.round(sv)) - .06); return o; };
  const front = slAt(kF - .5);
  /* the gully: the strip of sea up one side, from where it meets the ocean to its head under the arch */
  if (c.gully) { let k0 = 1; for (let kk = 1; kk >= -9; kk--) { const [a, b] = tcCell112(x, z, d, kk, c.gully); if (!inB(a, SEA, b) || world[IDX(a, SEA, b)] !== WATER) break; k0 = kk; if (TC112.ocean && TC112.ocean[a + b * SX]) break; } c.gul = { k0: k0 - .5, k1: 1.5, s: c.gully }; } else c.gul = null;
  const gullyAt = (k, side) => c.gully && Math.sign(c.gully) === side && k <= 1.6;
  const NW = 8, NV = 24, prof = (sl, k) => { const P = [], ybL = gullyAt(k, -1) ? SEA - .4 : g + .85, ybR = gullyAt(k, 1) ? SEA - .4 : g + .85;
    /* the walls lean in toward the roof above head height */
    const sh = y => y > g + 2.3 ? .32 * Math.pow(Math.min(1, (y - g - 2.3) / Math.max(.3, sl.hs - g - 2.3)), 1.5) : 0, shH = sh(sl.hs);
    for (let j = 0; j < NW; j++) { const y = ybL + (sl.hs - ybL) * j / NW; P.push([sl.s0 + sh(y), y]); }
    for (let i = 0; i <= NV; i++) { const s = sl.s0 + (sl.s1 - sl.s0) * i / NV, sd = sl.s0 + shH + (sl.s1 - sl.s0 - 2 * shH) * i / NV; P.push([sd, i === 0 || i === NV ? sl.hs : sl.yv(s)]); }
    for (let j = NW - 1; j >= 0; j--) { const y = ybR + (sl.hs - ybR) * j / NW; P.push([sl.s1 - sh(y), y]); } return P; };
  const sky = c.sky ? { k0: len - 1.5, k1: len - .5, s0: -.5, s1: 1.5, k: len - 1, s: .5 } : null;
  /* occlusion: only the close crease where wall meets floor; how much light reaches a point is the openings' business (env) */
  const aoAt = (k, s, y) => .62 + .38 * clamp01((y - g - .9) / 1.4);

  /* ----- what each point sees of the openings, and of the water ----- */
  const mouthO = W(kF - .4, front.sc, g + 1 + (front.yc - g - 1) * .5), mouthA = Math.max(2, (front.s1 - front.s0) * (front.yc - g - 1) * .85);
  const skyO = sky ? W(sky.k, sky.s, slAt(len - 1).hs + .4) : null;
  const gul = c.gul;
  rm.env = p => { const k = kOf(p), s = sOf(p), out = clamp01(((kF - .2) - k) / 1.4);
    let bx = 0, by = 0, bz = 0, om = 0;
    const add = (o, n, A) => { const vx = o[0] - p[0], vy = o[1] - p[1], vz = o[2] - p[2], d2 = vx * vx + vy * vy + vz * vz, dd = Math.sqrt(d2) || 1, cs = Math.max(0, (vx * n[0] + vy * n[1] + vz * n[2]) / dd), w = A * (.15 + .85 * cs) / (d2 + A * .25);
      bx += vx / dd * w; by += vy / dd * w; bz += vz / dd * w; om += w; };
    add(mouthO, [-dx, 0, -dz], mouthA); if (skyO) add(skyO, [0, 1, 0], 2.2);
    const l = Math.hypot(bx, by, bz) || 1, open = Math.min(1, om / Math.PI * 1.3);
    let ex = bx / l * open * (1 - out), ey = by / l * open * (1 - out) + out, ez = bz / l * open * (1 - out);
    let wat = 0; const hh = p[1] - SEA - .9;
    if (hh > -.5 && hh < 5) { if (gul) { const dk = Math.max(0, k - gul.k1, gul.k0 - k), ds = Math.max(0, Math.abs(s - gul.s) - .5), dh = Math.hypot(dk, ds); wat += Math.exp(-dh * dh / 1.2); }
      if (TC112.ocean) for (const dd of [1, 2.5, 4]) { const X = Math.floor(p[0] - dx * dd), Z = Math.floor(p[2] - dz * dd); if (X >= 0 && Z >= 0 && X < SX && Z < SZ && TC112.ocean[X + Z * SX]) wat += .45 / (1 + dd * .3); }
      wat = Math.min(1, wat) * clamp01(1 - hh / 5); }
    return [ex, ey, ez, wat]; };
  rm.cand = [];

  /* ----- the liner: a slice every 20 cm, each point pushed into the air by the relief of the bed it is in ----- */
  const ks = []; for (let k = kF; k <= len + 1e-6; k += .2) ks.push(k); ks.unshift(kF - .5); ks.push(len + .5);
  const rows = ks.map(k => { const sl = slAt(k), P = prof(sl, k), ay = g + 1.4, taper = clamp01((k - kF + .5) / .9);
    return P.map(([s, y]) => { let ds = sl.sc - s, dy = ay - y; const l = Math.hypot(ds, dy) || 1; ds /= l; dy /= l; const w = W(k, s, y), m = scRelief112(w[0], w[1], w[2], clamp01((y - g - 2.2) / .9)) * taper;
      const s2 = s + ds * m, y2 = y + dy * m; return { p: W(k, s2, y2), k, s: s2, y: y2, ao: aoAt(k, s2, y2) }; }); });
  for (let r = 0; r + 1 < rows.length; r++) { const A = rows[r], Bq = rows[r + 1];
    for (let j = 0; j + 1 < A.length; j++) { const p = [A[j], A[j + 1], Bq[j + 1], Bq[j]], mk = (p[0].k + p[2].k) / 2, ms = (p[0].s + p[1].s + p[2].s + p[3].s) / 4, my = (p[0].y + p[1].y + p[2].y + p[3].y) / 4;
      if (sky && mk > sky.k0 && mk < sky.k1 && ms > sky.s0 && ms < sky.s1 && my > slice(mk).hs - .2) continue;
      const ax = W(mk, slAt(mk).sc, g + 1.4), hint = [ax[0] - (p[0].p[0] + p[2].p[0]) / 2, ax[1] - (p[0].p[1] + p[2].p[1]) / 2, ax[2] - (p[0].p[2] + p[2].p[2]) / 2];
      rm.quad(p[0].p, p[1].p, p[2].p, p[3].p, [p[0].ao, p[1].ao, p[2].ao, p[3].ao], hint); } }
  /* the back wall: rings closing in to the middle, with relief, meeting the last slice at its edge */
  { const L = rows[rows.length - 1], kc = len + .5, sl = slAt(len), C = [sl.sc, (g + 1 + sl.hs) / 2];
    const ring = t => L.map(q => { const s = C[0] + (q.s - C[0]) * t, y = C[1] + (q.y - C[1]) * t, w = W(kc, s, y), m = t > .999 ? 0 : scRelief112(w[0], w[1], w[2], clamp01((y - g - 2.2) / .9)) * Math.min(1, (1 - t) * 5); return { p: W(kc - m, s, y), ao: aoAt(kc, s, y) }; });
    const Rg = [1, .82, .64, .46, .28, .1, 0].map(ring);
    for (let r = 0; r + 1 < Rg.length; r++) for (let j = 0; j + 1 < L.length; j++) rm.quad(Rg[r][j].p, Rg[r][j + 1].p, Rg[r + 1][j + 1].p, Rg[r + 1][j].p, [Rg[r][j].ao, Rg[r][j + 1].ao, Rg[r + 1][j + 1].ao, Rg[r + 1][j].ao], [-dx, 0, -dz]); }
  /* the cut in front of the mouth, open to the sky (the cliff foot carved through): its two walls are rock too, rolled over at the top */
  if (kF > 0) { const wallRow = (k, side) => { const kk = Math.max(0, Math.min(kF - 1, Math.round(k))), o = cell[kk], ss = side < 0 ? -(o.wl + 1) : o.wr + 1, [a, b] = tcCell112(x, z, d, kk, ss);
      const top = inB(a, 0, b) ? terrainHeights[a + b * SX] + 1 : g + 2, sw = side < 0 ? -(o.wl + .5) : o.wr + .5, yb0 = gullyAt(k, side) ? SEA - .4 : g + .85, P = [];
      for (let j = 0; j <= 10; j++) { const y = yb0 + (top - yb0) * j / 10, w = W(k, sw, y), m = scRelief112(w[0], w[1], w[2], clamp01((y - g - 2.2) / .9)) * Math.min(1, (top - y) / .5 + .1);
        P.push({ p: W(k, sw - side * m, y), ao: .85 + .15 * j / 10 }); }
      P.push({ p: W(k, sw + side * .2, top + .12), ao: 1 }, { p: W(k, sw + side * .55, top + .03), ao: 1 }); return { P, top }; };
    for (const side of [-1, 1]) { const R0 = []; for (let k = -.5; k <= kF - .5 + 1e-6; k += .25) R0.push(wallRow(k, side));
      for (let r = 0; r + 1 < R0.length; r++) { const A = R0[r].P, Bq = R0[r + 1].P; if (R0[r].top < g + 1.6 && R0[r + 1].top < g + 1.6) continue;
        for (let j = 0; j + 1 < A.length; j++) rm.quad(A[j].p, A[j + 1].p, Bq[j + 1].p, Bq[j].p, [A[j].ao, A[j + 1].ao, Bq[j + 1].ao, Bq[j].ao], dx ? [0, j >= A.length - 3 ? 1 : 0, -side] : [-side, j >= A.length - 3 ? 1 : 0, 0]); } } }
  /* the skylight shaft, lined up to the ground above; grass hangs over its lip */
  if (sky) { let top = g + 2; for (let kk = len - 2; kk <= len; kk++) for (let ss = -1; ss <= 2; ss++) { const [a, b] = tcCell112(x, z, d, kk, ss); if (inB(a, 0, b)) top = Math.max(top, terrainHeights[a + b * SX] + 1); }
    const y0 = g + 2.6, per = [], N = 24, ck0 = (sky.k0 + sky.k1) / 2, cs0 = (sky.s0 + sky.s1) / 2;
    for (let i = 0; i < N; i++) { const t = i / N * 4, e = Math.floor(t), f = t - e; const kq = [sky.k0, sky.k1, sky.k1, sky.k0][e], sq = [sky.s0, sky.s0, sky.s1, sky.s1][e], kn = [sky.k1, sky.k1, sky.k0, sky.k0][e], sn = [sky.s0, sky.s1, sky.s1, sky.s0][e]; per.push([kq + (kn - kq) * f, sq + (sn - sq) * f]); }
    /* the shaft is narrow: its relief is held to 20 cm a side, or it would close */
    const shM = (k, s, y) => { const w = W(k, s, y); return Math.min(.2, scRelief112(w[0], w[1], w[2], 1)) * Math.min(1, (top - y) / .6 + .15); };
    const ring = y => per.map(([k, s]) => { const l = Math.hypot(ck0 - k, cs0 - s) || 1, m = shM(k, s, y);
      return { p: W(k + (ck0 - k) / l * m, s + (cs0 - s) / l * m, y), a: Math.min(1, .45 + .55 * (y - y0) / Math.max(1, top - y0)) }; });
    const ys = []; for (let y = y0; y < top; y += .3) ys.push(y); ys.push(top + .04); const rs = ys.map(ring), C = W(ck0, cs0, 0);
    for (let r = 0; r + 1 < rs.length; r++) for (let i = 0; i < N; i++) { const a = rs[r][i], b = rs[r][(i + 1) % N], cc = rs[r + 1][(i + 1) % N], dd = rs[r + 1][i];
      rm.quad(a.p, b.p, cc.p, dd.p, [a.a, b.a, cc.a, dd.a], [C[0] - a.p[0], 0, C[2] - a.p[2]]); }
    for (let i = 0; i < N; i++) { const q = rs[rs.length - 1][i].p; scGrass112(M, q[0], q[1], q[2], C[0] - q[0], C[2] - q[2], R, 3); }
    c.shaft = { x: C[0], z: C[2], top, floor: g + 1, hk: Math.abs(sky.k1 - sky.k0) * .42, hs: Math.abs(sky.s1 - sky.s0) * .42 };
    /* the ladder: two weathered poles lashed with rungs. Its foot stands on the sand. It leans until a pole meets the far wall of
       the shaft (the wall as drawn, bumps and all), so it touches without passing into the rock; it clears the near rim of the
       hole on its way up, and rises half a metre past the lip */
    const lip = (() => { let h = g + 1; for (const ss of [0, 1]) { const [a, b] = tcCell112(x, z, d, len, ss); if (inB(a, 0, b)) h = Math.max(h, terrainHeights[a + b * SX] + 1); } return h; })();
    const roofY = slAt(len - 1).hs, farK = (y, s) => y < y0 ? len + .5 : sky.k1 - shM(sky.k1, s, y), nearK = (y, s) => sky.k0 + shM(sky.k0, s, y);
    const r0 = .05, sR = [.26, .74], yb = g + 1; let best = null;
    for (let kb = len - 3.6; kb <= len - .9; kb += .05) { let t = 1e9; for (let y = yb + .5; y <= lip; y += .1) for (const s of sR) t = Math.min(t, (farK(y, s) - r0 - kb) / (y - yb));
      if (!(t > .08 && t < .75)) continue; let ok = true;
      for (let y = yb + .1; y <= lip + .5 && ok; y += .1) { const k = kb + (y - yb) * t; for (const s of sR) { if (y > roofY - .4 && y < lip && k < nearK(y, s) + r0 + .04) ok = false; if (y < roofY - .4 && !air(Math.round(k), Math.round(s), Math.floor(y))) ok = false; } }
      if (ok && (!best || Math.abs(t - .3) < Math.abs(best.t - .3))) best = { kb, t }; }
    c.ladder = null;
    if (best) { const { kb, t } = best, ax = dx ? [0, 0, 1] : [1, 0, 0], wood = [.43, .33, .23], dark = [.25, .2, .15], yTop = lip + .55, b0 = W(kb, .5, yb - .04), b1 = W(kb + (yTop - yb) * t, .5, yTop);
      c.ladder = { b0, b1, t };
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
    const N = f.arch || Math.abs(ss) <= 4 ? 6 : 4, pt = (u, v) => { const s = ss - .5 + u, yy = y + v, k0 = (c4[0] * (1 - u) + c4[1] * u) * (1 - v) + (c4[3] * (1 - u) + c4[2] * u) * v, w = W(k0, s, yy);
        const t = Math.min(1, arcD(s, yy) / .8), m = scRelief112(w[0], w[1], w[2], clamp01((yy - g - 2.4) / .9)) * t;
        const ao = (.8 + .2 * clamp01((yy - g - 1) / 1.5)) * (f.arch ? .78 + .22 * t : 1); return { p: W(k0 - m, s, yy), s, y: yy, ao, k: k0 - m }; };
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
  const cand = rm.cand; rm.cand = null;
  /* fallen slabs: bedded in the sand (the lowest part of each sits below the ground under it, so none floats), never into a
     wall, the cliff, the ladder's foot or one another, and off the walking line. A slab is of the bed it fell from: the roof
     fails bed by bed, so it is flat and angular, its corners worn */
  const footK = ss => { let m = 1e9; for (let y = SEA - 2; y <= g + 18; y++) { const f = face.get(key(Math.round(ss), y)); if (f && !f.arch) { m = f.k - .5; break; } } return m; };
  const placed = c.ladder ? [{ x: c.ladder.b0[0], z: c.ladder.b0[2], r: .9 }] : [];
  const bedOver = (p) => scBedT112(Math.floor(scBedU112(p[0], g + 2.5 + R() * 3, p[2])));
  const nb = 7 + Math.floor(R() * 4); for (let i = 0, tries = 0; i < nb && tries < 60; tries++) { const inside = i < nb * .55;
    const r = inside ? .25 + R() * .4 : .3 + R() * .75, sx = r * (1.1 + R() * .5), sz = r * (.8 + R() * .4), sy = r * (.35 + R() * .25), rh = Math.max(sx, sz) * 1.15;
    let k, s, yaw;
    if (inside) { k = kF + .8 + R() * (len - kF - 1.8); const sl = slAt(Math.max(kF, Math.min(len, k))), side = R() < .5 ? -1 : 1; if (sl.s1 - sl.s0 < 2 * rh + 1.6) continue;
      s = side < 0 ? sl.s0 + rh + .08 : sl.s1 - rh - .08; yaw = (R() - .5) * .5; if (c.gully && Math.sign(s) === Math.sign(c.gully) && k < 1.6) continue; }
    else { k = kF - 1.4 - R() * 5; s = (R() - .5) * 11; if (Math.abs(s) < 1.2 + rh) continue; if (footK(s - rh) < k + rh + .1 || footK(s + rh) < k + rh + .1 || footK(s) < k + rh + .1) continue; yaw = R() * 6.28; }
    const p0 = W(k, s, 0); if (placed.some(q => Math.hypot(q.x - p0[0], q.z - p0[2]) < q.r + rh + .05)) continue;
    /* the ground under it, as drawn: its centre goes in so the block's foot is below the lowest of it */
    let lo = 1e9, hi = -1e9; for (const [ox, oz] of [[0, 0], [rh, 0], [-rh, 0], [0, rh], [0, -rh]]) { const gq = inside ? g + 1 : scGround112(p0[0] + ox, p0[2] + oz, g + 1); lo = Math.min(lo, gq); hi = Math.max(hi, gq); }
    if (lo <= SEA + .55 || hi - lo > sy * 1.2) continue;
    rm.mat = bedOver(p0) + 1; scBlock112(rm, p0[0], lo + sy * .3, p0[2], sx, sy, sz, yaw, inside ? .85 : 1, .22, 3); rm.mat = 0; placed.push({ x: p0[0], z: p0[2], r: rh }); i++; }
  /* cobbles where the sea reaches: rounded and grey, ground smooth by the surf that throws them (they do the scouring) */
  const nc = 30 + Math.floor(R() * 24); for (let i = 0, tries = 0; i < nc && tries < 260; tries++) {
    const k = kF - 4.5 + R() * 6.2, s = (R() - .5) * 9, r = .05 + R() * R() * .2, sx = r * (1 + R() * .4), sz = r * (.8 + R() * .3), sy = r * (.55 + R() * .3), rh = Math.max(sx, sz) * 1.1, inside = k > kF - .45, p0 = W(k, s, 0);
    if (inside) { const sl = slAt(Math.max(kF, Math.min(len, k))); if (s - rh < sl.s0 + .06 || s + rh > sl.s1 - .06) continue; } else if (footK(s - rh) < k + rh + .05 || footK(s + rh) < k + rh + .05) continue;
    const nearGully = gul && Math.abs(s - gul.s) < 1.7 && k < gul.k1 + .8;
    let lo = 1e9, hi = -1e9; for (const [ox, oz] of [[0, 0], [rh, 0], [-rh, 0], [0, rh], [0, -rh]]) { const gq = inside ? g + 1 : scGround112(p0[0] + ox, p0[2] + oz, g + 1); lo = Math.min(lo, gq); hi = Math.max(hi, gq); }
    if (lo < SEA + .78 || (lo > SEA + 2.1 && !nearGully) || hi - lo > sy * 1.1) continue;
    if (placed.some(q => Math.hypot(q.x - p0[0], q.z - p0[2]) < q.r + rh)) continue;
    rm.mat = R() < .8 ? 1 : 3; scBlock112(rm, p0[0], lo + sy * .4, p0[2], sx, sy, sz, R() * 6.28, 1, .78, 2); rm.mat = 0; placed.push({ x: p0[0], z: p0[2], r: rh }); i++; }
  /* limpets at the waterline, on the wet rock as drawn: each a low cone, its rim pressed to the rock */
  for (let i = 0, n = Math.min(cand.length, 26); i < n; i++) { const q = cand[Math.floor(R() * cand.length)], rr = .018 + R() * .014, hgt = rr * (.55 + R() * .2);
    scLimpet112(M, q, rr, hgt, R); }
  /* a bleached log washed up at the tide line: it lies on the sand, resting on the highest of it, sunk a little */
  for (let tries = 0; tries < 12; tries++) { const k = kF - 2.5 - R() * 3, s = (R() < .5 ? -1 : 1) * (2.2 + R() * 3), p = W(k, s, 0), a = R() * 3.1, L = 1.6 + R() * 1.4, r = .11;
    const A = [p[0] - Math.cos(a) * L / 2, p[2] - Math.sin(a) * L / 2], Bq = [p[0] + Math.cos(a) * L / 2, p[2] + Math.sin(a) * L / 2];
    if (placed.some(q => Math.hypot(q.x - p[0], q.z - p[2]) < q.r + L / 2 + .1)) continue;
    const gs = []; for (let i = 0; i <= 6; i++) { const f = i / 6; gs.push(scGround112(A[0] + (Bq[0] - A[0]) * f, A[1] + (Bq[1] - A[1]) * f, g + 1)); }
    if (Math.min(...gs) <= SEA + .6 || footK(s) < k + L / 2) continue;
    let y0 = gs[0] + r * .6, y1 = gs[6] + r * .6; for (let i = 1; i < 6; i++) { const f = i / 6, need = gs[i] + r * .6 - (y0 + (y1 - y0) * f); if (need > 0) { y0 += need; y1 += need; } }
    scPole112(M, [A[0], y0, A[1]], [Bq[0], y1, Bq[1]], r, [.66, .62, .55]); placed.push({ x: p[0], z: p[2], r: L / 2 }); break; }
  rm.env = null;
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
/* a loose stone: a box whose corners are rounded by `round` (a fallen slab ~.2, a sea-worn cobble ~.8), lumpy, darker toward the
   ground it rests on */
function scBlock112(rm, cx, cy, cz, sx, sy, sz, yaw, aoBase, round, N) { const ca = Math.cos(yaw), sa = Math.sin(yaw), lump = .24 * (1 - round * .7);
  const P = (p) => { const l = Math.hypot(...p) || 1, q = [p[0] * (1 - round) + p[0] / l * round, p[1] * (1 - round * .8) + p[1] / l * round * .8, p[2] * (1 - round) + p[2] / l * round]; let X = q[0] * sx, Y = q[1] * sy, Z = q[2] * sz;
    const wx = cx + X * ca - Z * sa, wz = cz + X * sa + Z * ca, m = 1 + lump * (scFbm112(wx * 1.3 / Math.max(.3, sx), cy + Y * 1.3, wz * 1.3 / Math.max(.3, sz)) - .5); return { p: [cx + (X * ca - Z * sa) * m, cy + Y * m, cz + (X * sa + Z * ca) * m], ao: aoBase * (.45 + .55 * Math.min(1, Math.max(0, (p[1] + .7) / 1.3))) }; };
  const faces = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];
  for (const [ia, ib, ic, sg] of faces) { const G = []; for (let j = 0; j <= N; j++) { const r = []; for (let i = 0; i <= N; i++) { const p = [0, 0, 0]; p[ia] = -1 + 2 * i / N; p[ib] = -1 + 2 * j / N; p[ic] = sg; r.push(P(p)); } G.push(r); }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i], m = [(a.p[0] + c.p[0]) / 2 - cx, (a.p[1] + c.p[1]) / 2 - cy, (a.p[2] + c.p[2]) / 2 - cz];
      rm.quad(a.p, b.p, c.p, d.p, [a.ao, b.ao, c.ao, d.ao], m); } }
}
/* a limpet: a ribbed low cone, grey-brown, its rim set a few millimetres into the rock so no gap shows */
function scLimpet112(M, q, r, h, R) { const n = [q[3], q[4], q[5]], u0 = Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
  let u = [n[1] * u0[2] - n[2] * u0[1], n[2] * u0[0] - n[0] * u0[2], n[0] * u0[1] - n[1] * u0[0]]; const ul = Math.hypot(...u) || 1; u = u.map(v => v / ul); const v = [n[1] * u[2] - n[2] * u[1], n[2] * u[0] - n[0] * u[2], n[0] * u[1] - n[1] * u[0]];
  const base = [q[0] - n[0] * .004, q[1] - n[1] * .004, q[2] - n[2] * .004], tip = [q[0] + n[0] * h, q[1] + n[1] * h, q[2] + n[2] * h], col = tcJit112([.5, .46, .4], .8 + R() * .35), K = 9;
  for (let i = 0; i < K; i++) { const a0 = i / K * 6.2832, a1 = (i + 1) / K * 6.2832, P0 = [base[0] + (u[0] * Math.cos(a0) + v[0] * Math.sin(a0)) * r, base[1] + (u[1] * Math.cos(a0) + v[1] * Math.sin(a0)) * r, base[2] + (u[2] * Math.cos(a0) + v[2] * Math.sin(a0)) * r];
    const P1 = [base[0] + (u[0] * Math.cos(a1) + v[0] * Math.sin(a1)) * r, base[1] + (u[1] * Math.cos(a1) + v[1] * Math.sin(a1)) * r, base[2] + (u[2] * Math.cos(a1) + v[2] * Math.sin(a1)) * r];
    M.tri(P0, P1, tip, [col, tcJit112(col, .75), tcJit112(col, 1.15)], 0); } }

/* ---------- build every sea cave once per island: a part per cave, drawn only when near ---------- */
function scBuild112() { const k = SEED + ':' + TC112.caves.length + ':' + TC112.caves.map(c => c.closed ? 0 : 1).join(''); if (SC112.key === k) return; SC112.key = k;
  for (const pt of SC112.parts) for (const b of [pt.rock, pt.prop, pt.sbuf]) if (b) gl.deleteBuffer(b); SC112.parts = []; SC112.job = null;
  let sd = ((SEED | 0) ^ 0x5ea112) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  for (const c of TC112.caves) { if (c.closed || !c.sea) continue; const rm = scRM112(), M = tcMB112();
    try { scCave112(c, rm, M, R); } catch (e) { tcErr112('seacave', e); continue; } if (!rm.V.length) continue;
    const up = arr => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return b; };
    const ra = new Float32Array(rm.V), pa = new Float32Array(M.V), n = ra.length / 12;
    /* the points the sun is traced from: one per distinct position (to 5 cm), with the mean of the facet normals there */
    const vi = new Uint32Array(n), map = new Map(), U = [];
    for (let i = 0; i < n; i++) { const o = i * 12, kk = (Math.round(ra[o] * 20) * 8192 + Math.round(ra[o + 2] * 20)) * 2048 + Math.round(ra[o + 1] * 20); let u = map.get(kk);
      if (u === undefined) { u = U.length / 6; map.set(kk, u); U.push(ra[o], ra[o + 1], ra[o + 2], 0, 0, 0); } U[u * 6 + 3] += ra[o + 3]; U[u * 6 + 4] += ra[o + 4]; U[u * 6 + 5] += ra[o + 5]; vi[i] = u; }
    const Uf = new Float32Array(U); for (let u = 0; u < Uf.length; u += 6) { const l = Math.hypot(Uf[u + 3], Uf[u + 4], Uf[u + 5]) || 1; Uf[u + 3] /= l; Uf[u + 4] /= l; Uf[u + 5] /= l; }
    let ymax = 0; for (let a = -18; a <= 18; a++) for (let b = -18; b <= 18; b++) { const X = Math.floor(c.mx) + a, Z = Math.floor(c.mz) + b; if (X >= 0 && Z >= 0 && X < SX && Z < SZ) ymax = Math.max(ymax, terrainHeights[X + Z * SX] + 1); }
    SC112.parts.push({ c, rock: up(ra), rockN: n, prop: pa.length ? up(pa) : null, propN: pa.length / 10, U: Uf, nU: Uf.length / 6, vi, vis: null, sDone: null, sbuf: gl.createBuffer(), ymax: ymax + 6 }); }
}
/* is there rock (or a tree) between this point and the sun? Ground stops the light; leaves let some through */
function scSunRun112(pt, s, out, from, to) { const U = pt.U, ym = pt.ymax;
  for (let u = from; u < to; u++) { const o = u * 6, nx = U[o + 3], ny = U[o + 4], nz = U[o + 5]; if (nx * s[0] + ny * s[1] + nz * s[2] < -.3) { out[u] = 0; continue; }
    const x = U[o] + nx * .12, y = U[o + 1] + ny * .12, z = U[o + 2] + nz * .12; let v = 1;
    for (let t = .35; t < 34; t += .3) { const Y = Math.floor(y + s[1] * t); if (Y > ym) break; const X = Math.floor(x + s[0] * t), Z = Math.floor(z + s[2] * t); if (X < 0 || Z < 0 || X >= SX || Z >= SZ || Y < 0) break;
      const b = world[IDX(X, Y, Z)]; if (TC_GROUND112.has(b) || b === LOG) { v = 0; break; } if (b === LEAVES) { v *= .6; if (v < .2) { v = 0; break; } } }
    out[u] = v; } }
function scSunUp112(pt) { const a = new Float32Array(pt.rockN), vi = pt.vi, vis = pt.vis; for (let i = 0; i < a.length; i++) a[i] = vis[vi[i]]; gl.bindBuffer(gl.ARRAY_BUFFER, pt.sbuf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); }
/* traced again as the sun moves (over a degree), a few thousand points a frame; a cave come into view is traced at once */
function scSunTick112(s) {
  for (const pt of SC112.parts) if (pt.near && !pt.vis) { const v = new Float32Array(pt.nU); scSunRun112(pt, s, v, 0, pt.nU); pt.vis = v; pt.sDone = s.slice(); scSunUp112(pt); }
  let job = SC112.job;
  if (!job) { let best = null; for (const pt of SC112.parts) { if (!pt.near || !pt.sDone) continue; const dd = 1 - (pt.sDone[0] * s[0] + pt.sDone[1] * s[1] + pt.sDone[2] * s[2]); if (dd > 2e-4 && (!best || dd > best.dd)) best = { pt, dd }; }
    if (best) job = SC112.job = { pt: best.pt, s: s.slice(), u: 0, out: new Float32Array(best.pt.nU) }; }
  if (!job) return; const pt = job.pt, n = Math.min(pt.nU, job.u + 3500); scSunRun112(pt, job.s, job.out, job.u, n); job.u = n;
  if (n >= pt.nU) { pt.vis = job.out; pt.sDone = job.s; scSunUp112(pt); SC112.job = null; } }

/* the cliff blocks the face covers are drawn as blocks, not smoothed into a ramp in front of it; they are stood on as blocks too */
{ const old = natCol; natCol = function (x, z) { if (TC112.rock.size && x >= 0 && z >= 0 && x < SX && z < SZ && TC112.rock.has(x + z * SX)) return false; return old(x, z); }; }
{ const old = terrainPatch111; terrainPatch111 = function (x, z) { if (TC112.rock.size && TC112.rock.has(x + z * SX)) return null; return old(x, z); }; }
/* which columns, and the floors under the roofs: decided when the island is made (before any chunk is meshed), from the same scan */
function scRockCols112() { TC112.rock.clear(); TC112.floorAt.clear(); SC112.key = ''; const rm = scRM112(), M = tcMB112(); let sd = 7; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  for (const c of TC112.caves) if (!c.closed && c.sea) { try { scCave112(c, rm, M, R); } catch (e) { tcErr112('seacols', e); }
    for (let kk = 0; kk <= c.len; kk++) for (let ss = -3; ss <= 3; ss++) { const [a, b] = tcCell112(c.x, c.z, c.d, kk, ss); if (inB(a, c.g + 1, b) && world[IDX(a, c.g + 1, b)] === AIR && world[IDX(a, c.g, b)] !== AIR && world[IDX(a, c.g, b)] !== WATER) TC112.floorAt.set(a + b * SX, c.g + 1); } } }
{ const old = generate; generate = function () { const r = old.apply(this, arguments); try { scRockCols112(); } catch (e) { tcErr112('seacols', e); } return r; }; }

/* ---------- the rock shader ---------- */
function scProg112() { if (SC112.prog) return SC112.prog;
  const der = !!gl.getExtension('OES_standard_derivatives');
  SC112.prog = mkProg(`attribute vec3 aPos,aNor,aB;attribute float aAO,aW,aM,aS;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vP,vN,vB;varying float vAO,vD,vW,vM,vS;
void main(){vP=aPos;vN=aNor;vB=aB;vAO=aAO;vW=aW;vM=aM;vS=aS;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
(der ? '#extension GL_OES_standard_derivatives : enable\n' : '') + `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uSkyCol,uCam;uniform float uSkyLevel,uAmb,uSea,uT;uniform vec4 uRkSun;varying vec3 vP,vN,vB;varying float vAO,vD,vW,vM,vS;${FOGF}
float FW;
float hws(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hws(i),hws(i+vec3(1,0,0)),f.x),mix(hws(i+vec3(0,1,0)),hws(i+vec3(1,1,0)),f.x),f.y),mix(mix(hws(i+vec3(0,0,1)),hws(i+vec3(1,0,1)),f.x),mix(hws(i+vec3(0,1,1)),hws(i+vec3(1,1,1)),f.x),f.y),f.z);}
float aa(float q){return 1.-smoothstep(.18,.5,FW*q);}
float cell(vec3 p,out vec3 d1,out float f2){vec3 i=floor(p),f=fract(p);float m1=8.,m2=8.;d1=vec3(0.);
 for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 o=vec3(float(x),float(y),float(z)),c=i+o;vec3 r=o+vec3(hws(c),hws(c+17.3),hws(c+41.9))*.8+.1-f;float q=dot(r,r);if(q<m1){m2=m1;m1=q;d1=r;}else if(q<m2)m2=q;}
 f2=sqrt(m2);return sqrt(m1);}
float vor2(vec2 p){vec2 i=floor(p),f=fract(p);float m1=8.,m2=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(float(x),float(y)),c=i+o;vec2 r=o+vec2(hws(vec3(c,7.)),hws(vec3(c,13.)))*.8+.1-f;float q=dot(r,r);if(q<m1){m2=m1;m1=q;}else if(q<m2)m2=q;}return sqrt(m2)-sqrt(m1);}
float warp(vec2 q){return .45*sin(q.x*.11+sin(q.y*.07)*1.7)+.3*sin(q.y*.13-q.x*.05)+.12*sin((q.x+q.y)*.37);}
float bedU(vec3 p){float t=(p.y+warp(p.xz))*.95;return t+.4*sin(t*1.3);}
float bedT(float b){float h=fract(.6180339*b+.0137*b*b+.31);return h<.24?0.:h<.4?1.:2.;}
/* light off moving water gathers into bright lines that shift: two scales of a cell network moving through time */
float caus(vec3 p,float t){vec3 d;float f2;float f1=cell(vec3(p.x*1.2+p.y*.35,p.z*1.2-p.y*.25,t*.5),d,f2);float a=1.-smoothstep(0.,.07,f2-f1);
 f1=cell(vec3(p.x*2.1-p.y*.2+5.,p.z*2.1+p.y*.3,t*.7+3.),d,f2);return max(a,.6*(1.-smoothstep(0.,.08,f2-f1)));}
void main(){vec3 p=vP,n=normalize(vN);
 FW=${der ? 'max(length(fwidth(p)),vD*.0006)' : 'vD*.0022'};
 float hh=p.y-uSea,surf=clamp((hh-.7)/1.2,0.,1.);
 float u=bedU(p),bi=floor(u),bf=fract(u),ty=vM>.5?floor(vM-.5):bedT(bi);
 vec3 c;
 if(ty<.5){ /* basalt: dark grey-brown, rusty where it weathers, its columns' joints, gas bubbles */
  c=vec3(.25,.24,.23)*(.82+.36*vn(p*vec3(.9,2.2,.9)));c=mix(c,vec3(.40,.29,.20),.4*smoothstep(.5,.85,vn(p*.6+5.)));
  if(vM<.5){float jd=vor2(p.xz*1.6);c*=mix(1.,mix(.35,1.,smoothstep(0.,.05,jd)),aa(8.));}
  vec3 d;float f2;float v1=cell(p*13.,d,f2);c*=1.-.45*(1.-smoothstep(.12,.2,v1))*aa(13.);
 }else if(ty<1.5){ /* ignimbrite: pale, pinkish cream, flecked with pumice and dark stone */
  c=vec3(.76,.70,.61)*(.9+.14*vn(p*1.3));c=mix(c,vec3(.80,.66,.58),.3*vn(p*.4+2.));
  c=mix(c,vec3(.42,.36,.31),smoothstep(.74,.8,vn(p*9.))*aa(9.)*.8);c=mix(c,vec3(.9,.88,.82),smoothstep(.76,.82,vn(p*7.+9.))*aa(7.)*.6);
 }else{ /* palagonite tuff: yellow-ochre, thinly laminated */
  c=mix(vec3(.64,.50,.32),vec3(.73,.61,.42),vn(p*vec3(.5,1.8,.5)));c=mix(c,vec3(.58,.46,.33),.35*vn(p*.25+7.));
  c*=.95+.07*sin(bf*40.+vn(p*1.5)*4.)*aa(10.);
 }
 if(vM<.5){float gr=smoothstep(0.,.025,bf)*smoothstep(1.,.975,bf);c*=mix(1.,mix(.5,1.,gr),aa(30.));}
 c*=.92+.16*vn(p*4.)*aa(4.)+.1*(vn(p*11.)-.5)*aa(11.);
 /* honeycomb and tafoni: in the tuff, above the surf; each pit lit as a hollow (its floor faces the light, its upper rim shades it) */
 if(ty>1.5){float mask=smoothstep(.45,.72,vn(p*.4+3.))*surf;
  if(mask>.01){vec3 d1;float f2;float f1=cell(p*vec3(6.,7.5,6.)*(1.+.35*vn(p*.3)),d1,f2);float rid=f2-f1,a=aa(7.);
   float pit=smoothstep(.03,.22,rid)*mask*a;vec3 t=d1-n*dot(d1,n);n=normalize(n+t*1.4*pit);
   c*=1.-pit*.2;c*=1.+.14*mask*a*(1.-smoothstep(0.,.05,rid));}}
 /* rough at every scale: the normal bent by the slope of the noise */
 {float e=.05;vec3 q=p*2.6;float b0=vn(q),bx=vn(q+vec3(e,0,0)),by=vn(q+vec3(0,e,0)),bz=vn(q+vec3(0,0,e));vec3 gq=vec3(bx-b0,by-b0,bz-b0)/e;n=normalize(n-.12*aa(2.6)*(gq-n*dot(gq,n)));}
 float st=vn(vec3((p.x+p.z)*1.1,p.y*.07,(p.x-p.z)*.5));c*=1.-.14*smoothstep(.62,.92,st)*(1.-abs(n.y));
 /* the bands of the shore, by height over the sea; the living ones fade with the light into the cave */
 float O=length(vB),life=clamp(O*1.4,0.,1.),rag=(vn(p*vec3(1.1,.3,1.1))-.5)*.7;
 float wet=1.-smoothstep(.9,1.6,hh+rag*.5);c=mix(c,c*vec3(.42,.43,.45),wet*.85);
 float low=1.-smoothstep(.15,.5,hh+rag*.3);
 c=mix(c,vec3(.58,.38,.42),low*smoothstep(.35,.6,vn(p*2.3))*.75*life);
 c=mix(c,vec3(.24,.22,.10),low*smoothstep(.55,.75,vn(p*3.1+4.))*.8*smoothstep(.6,.9,life));
 float bar=smoothstep(.15,.3,hh+rag*.3)*(1.-smoothstep(.85,1.1,hh+rag*.4));
 c=mix(c,vec3(.66,.66,.62),bar*smoothstep(.7,.78,vn(p*26.))*aa(26.)*.85*(.5+.5*life));
 float blk=smoothstep(.8,1.,hh+rag)*(1.-smoothstep(1.8+.6*life,2.1+.6*life,hh+rag*1.2));
 c=mix(c,vec3(.075,.075,.07),blk*smoothstep(.25,.45,vn(p*2.7+1.))*.88*(.45+.55*life));
 float salt=smoothstep(1.8,2.1,hh)*(1.-smoothstep(2.6,3.4,hh));c=mix(c,min(c*1.16+.06,vec3(1.)),salt*.4*vn(p*3.5));
 float sunny=clamp((vB.y-.6)*3.,0.,1.)*smoothstep(.85,1.,O);
 float org=smoothstep(2.2,2.8,hh)*(1.-smoothstep(4.5,6.,hh))*sunny;
 c=mix(c,vec3(.86,.5,.13),org*smoothstep(.66,.74,vn(p*5.3))*smoothstep(.4,.6,vn(p*.8+2.))*.9);
 float gry=smoothstep(4.,5.,hh)*sunny;c=mix(c,vec3(.74,.75,.69),gry*smoothstep(.7,.78,vn(p*4.1+6.))*.7);
 c=mix(c,vec3(.24,.30,.14),smoothstep(.6,.95,n.y)*smoothstep(.55,.8,vn(p*1.7+9.))*.55*(1.-wet)*sunny);
 /* light: the sky through the openings, the sun where it gets in, warm light off the sunlit sand, blue-green light off the water */
 vec3 Ld=O>1e-4?vB/O:vec3(0.,1.,0.);vec3 sky=max(uSkyCol*uSkyLevel,vec3(.80,.88,1.)*uAmb);float sw=uRkSun.w;
 vec3 E=sky*(O*(.4+.6*max(dot(n,Ld),0.))+.035);
 float ndl=max(dot(n,uRkSun.xyz),0.)*sw*vS;E+=vec3(1.,.93,.8)*uSkyLevel*ndl*.95;
 E+=vec3(.95,.8,.6)*uSkyLevel*sw*O*.2*clamp(.3-.7*n.y,0.,1.);
 if(vW>.01){float ca=caus(p,uT)*aa(2.);E+=vec3(.32,.62,.64)*uSkyLevel*sw*vW*clamp(.2-.8*n.y,0.,1.)*(.3+1.6*ca)*.5;}
 E*=vAO;vec3 col=c*E;
 vec3 V=normalize(uCam-p),H=normalize(V+uRkSun.xyz);col+=vec3(1.,.95,.85)*pow(max(dot(n,H),0.),40.)*wet*ndl*.6+sky*wet*O*.05*pow(1.-max(dot(n,V),0.),3.);
 gl_FragColor=vec4(post(col,vD),1.);}`);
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
  if (!TC112.caves.some(c => c.sea && !c.closed)) return; scBuild112(); if (!SC112.parts.length) return;
  let any = false; for (const pt of SC112.parts) { pt.near = Math.hypot(pt.c.mx - camEx, pt.c.mz - camEz) < ff + 30; any = any || pt.near; } if (!any) return;
  const s0 = sunDir(), sl = Math.hypot(s0[0], s0[1], s0[2]) || 1, s = [s0[0] / sl, s0[1] / sl, s0[2] / sl];
  try { scSunTick112(s); } catch (e) { tcErr112('seasun', e); }
  const fog = vision ? tcFogU112 : setFogU, w = clamp((s[1] - .05) * 4, 0, 1) * clamp(skyDay() * 1.4, 0, 1);
  { const pr = scProg112(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aAO, pr.a.aB, pr.a.aW, pr.a.aM, pr.a.aS);
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uSea, SEA + .88);
    gl.uniform1f(pr.u.uT, (performance.now() / 1000) % 1000); gl.uniform4f(pr.u.uRkSun, s[0], s[1], s[2], w); fog(pr, fn, ff, fc); gl.disable(gl.CULL_FACE);
    for (const pt of SC112.parts) { if (!pt.near || !pt.vis) continue; gl.bindBuffer(gl.ARRAY_BUFFER, pt.rock);
      gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(pr.a.aAO, 1, gl.FLOAT, false, 48, 24);
      gl.vertexAttribPointer(pr.a.aB, 3, gl.FLOAT, false, 48, 28); gl.vertexAttribPointer(pr.a.aW, 1, gl.FLOAT, false, 48, 40); gl.vertexAttribPointer(pr.a.aM, 1, gl.FLOAT, false, 48, 44);
      gl.bindBuffer(gl.ARRAY_BUFFER, pt.sbuf); gl.vertexAttribPointer(pr.a.aS, 1, gl.FLOAT, false, 4, 0); gl.drawArrays(gl.TRIANGLES, 0, pt.rockN); } }
  { const pr = hsProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aE);
    { const uw = gl.getUniformLocation(pr.p, 'uTmV'); if (uw) gl.uniform1f(uw, (performance.now() / 1000) % 1000); }
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uSunF, 1); gl.uniform1f(pr.u.uGlow, 0); fog(pr, fn, ff, fc);
    for (const pt of SC112.parts) { if (!pt.near || !pt.propN) continue; gl.bindBuffer(gl.ARRAY_BUFFER, pt.prop);
      gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(pr.a.aE, 1, gl.FLOAT, false, 40, 36);
      gl.drawArrays(gl.TRIANGLES, 0, pt.propN); } }
  gl.enable(gl.CULL_FACE);
  { const n = scShaftMesh112(); if (n) { const pr = scShaftProg112(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aA); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.sbuf);
      gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(pr.a.aA, 1, gl.FLOAT, false, 16, 12); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz);
      gl.uniform3f(pr.u.uCol, 1, .9, .72); gl.uniform1f(pr.u.uT, performance.now() / 1000 % 1000); gl.uniform1f(pr.u.uFar, ff);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, n); gl.enable(gl.CULL_FACE); gl.depthMask(true); gl.disable(gl.BLEND); } }
}
{ const old = drawHouses; drawHouses = function (sk, amb, fogNear, fogFar, fogCol) { const r = old.apply(this, arguments); try { if (!TC112.vis) scDraw112(sk, amb, fogNear, fogFar, fogCol, false); } catch (e) { tcErr112('seadraw', e); } return r; }; }

/* ---------- the sea in the gully ---------- */
/* the swell: a wave every 9.5 s, in groups (every fifth or sixth the big one); in the gully each runs in as a bore at about
   sqrt(g x depth) plus its own height, slams into the head, throws spray and drains back */
function scSurge112(c, t) { const g = c.gul, L = g.k1 - g.k0, T = 9.5, tt = t + tcHash112(c.x, c.z, 9) * T, n = Math.floor(tt / T), tr = tt - n * T;
  const env = Math.pow(.5 + .5 * Math.sin(n * 1.047 + c.x), 2), A = .16 + .56 * env * (.7 + .6 * tcHash112(n, c.x, 5)), v = 2.6 + 2.2 * A, tHit = L / v;
  return { L, n, A, front: Math.min(L, tr * v), th: tr - tHit }; }
function scWaterProg112() { if (SC112.wprog) return SC112.wprog;
  SC112.wprog = mkProg(`attribute vec3 aPos;attribute vec3 aF;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vF,vP;varying float vD;void main(){vF=aF;vP=aPos;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;uniform vec3 uSkyCol;uniform float uSkyLevel,uAmb,uT,uSun;varying vec3 vF,vP;varying float vD;${FOGF}
float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*45758.5453);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float foam=vF.x,eta=vF.y,al=vF.z;vec2 q=vec2(al*2.2,vP.x*3.1+vP.z*3.1);
 float str=smoothstep(.35,.75,n2(q*vec2(1.,1.3)+vec2(uT*.3,0.))*.6+n2(q*3.+vec2(0.,uT*.5))*.4);
 float fo=clamp(foam*(.45+.75*str),0.,1.);
 vec3 lv=max(uSkyCol*uSkyLevel,vec3(.8,.88,1.)*uAmb);vec3 wc=vec3(.10,.30,.31)*(.35+.65*lv)+vec3(.05,.12,.1)*uSun;vec3 fc=vec3(.93,.95,.95)*(.3+.7*lv)*(.85+.15*uSun);
 float a=clamp(fo*.95+clamp(eta/.12,0.,1.)*.5,0.,1.);if(a<.01)discard;gl_FragColor=vec4(post(mix(wc,fc,fo),vD),a);}`);
  return SC112.wprog; }
function scSprayProg112() { if (SC112.fprog) return SC112.fprog;
  SC112.fprog = mkProg(`attribute vec4 aP;attribute float aA;uniform mat4 uVP;uniform float uPx;varying float vA;void main(){vec4 q=uVP*vec4(aP.xyz,1.);gl_Position=q;gl_PointSize=clamp(aP.w*uPx/max(q.w,.1),1.,90.);vA=aA;}`,
`precision mediump float;uniform vec3 uCol;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=dot(d,d)*4.;float a=(1.-r)*vA;if(a<=.004)discard;gl_FragColor=vec4(uCol,a);}`);
  return SC112.fprog; }
/* the boom of a big wave sealing the head of the gully: a low thud more felt than heard, the crash, then the hiss of the spray */
function scBoom112(dist, A, big) { if (!AC || !master || !(S.volume > 0)) return; const v = Math.min(.5, A * .75 / (1 + dist / 7)); if (v < .008) return;
  try { const t = AC.currentTime;
    if (big) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(29, t + .6);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .025); g.gain.exponentialRampToValueAtTime(.0008, t + 1.4); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.5); }
    if (noiseBuffer) { const n1 = AC.createBufferSource(), f1 = AC.createBiquadFilter(), g1 = AC.createGain(); n1.buffer = noiseBuffer; f1.type = 'lowpass'; f1.frequency.value = big ? 300 : 700;
      g1.gain.setValueAtTime(0, t); g1.gain.linearRampToValueAtTime(v * (big ? .9 : .5), t + .03); g1.gain.exponentialRampToValueAtTime(.0008, t + (big ? 1 : .7)); n1.connect(f1); f1.connect(g1); g1.connect(master); n1.start(t); n1.stop(t + 1.1);
      const n2 = AC.createBufferSource(), f2 = AC.createBiquadFilter(), g2 = AC.createGain(); n2.buffer = noiseBuffer; f2.type = 'highpass'; f2.frequency.value = 2400;
      g2.gain.setValueAtTime(0, t + .05); g2.gain.linearRampToValueAtTime(v * .35, t + .25); g2.gain.exponentialRampToValueAtTime(.0008, t + 2.2); n2.connect(f2); f2.connect(g2); g2.connect(master); n2.start(t + .05); n2.stop(t + 2.4); } }
  catch (e) { tcErr112('boom', e); } }
function scHit112(c, A, dist) { if (A < .26) return; const g = c.gul, head = scW112(c, g.k1 - .2, g.s, SEA + .95), roofed = g.k1 > (c.kF || 0) - .5, top = roofed ? c.g + 3.2 : 1e9;
  const N = Math.round(24 + 170 * (A - .26)); for (let i = 0; i < N; i++) { const ang = Math.random() * 6.2832, sp = .3 + Math.random() * 1.5;
    SC112.fx.push({ x: head[0] + (Math.random() - .5) * .7, y: head[1], z: head[2] + (Math.random() - .5) * .7, vx: Math.cos(ang) * sp - c.dx * Math.random() * 1.2, vy: 1.6 + Math.random() * 7 * A, vz: Math.sin(ang) * sp - c.dz * Math.random() * 1.2, t: 0, life: .8 + Math.random() * 1.1, s: .1 + Math.random() * .3, top }); }
  scBoom112(dist, A, A > .45); }
/* drawn after the island's water, so the foam and spray sit on it rather than under it */
function scLate112(sk, amb, fn, ff, fc) { const now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - (SC112.lt || now))); SC112.lt = now;
  const lv = sk.lvl, sunW = clamp(skyDay() * 1.3, 0, 1), V = [];
  for (const c of TC112.caves) { if (!c.gul || c.closed) continue; const dist = Math.hypot(c.mx - camEx, c.mz - camEz); if (dist > 80) continue;
    const S2 = scSurge112(c, now), g = c.gul; if (S2.th >= 0 && c.hitN !== S2.n) { c.hitN = S2.n; scHit112(c, S2.A, Math.hypot(c.mx - P.x, c.mz - P.z)); }
    const row = a => { const behind = S2.front - a; let eta = 0, foam = 0;
      if (a <= S2.front + 1e-6) { if (S2.th < 0) { eta = S2.A * (.55 + .45 * Math.exp(-behind / 1.5)); foam = Math.max(Math.exp(-behind / .45), .45 * Math.exp(-behind / 3)); } else { eta = S2.A * Math.exp(-S2.th / 1.6) * (.35 + .65 * a / S2.L); foam = .7 * Math.exp(-S2.th / 2.4); } }
      const k = g.k0 + a, y = SEA + .93 + eta; return [scW112(c, k, g.s - .47, y), scW112(c, k, g.s + .47, y), foam, eta, a]; };
    let prev = row(0); for (let a = .25; a <= S2.L + 1e-6; a += .25) { const cur = row(a);
      const P0 = prev[0], P1 = prev[1], Q0 = cur[0], Q1 = cur[1], f0 = [prev[2], prev[3], prev[4]], f1 = [cur[2], cur[3], cur[4]];
      V.push(...P0, ...f0, ...P1, ...f0, ...Q1, ...f1, ...P0, ...f0, ...Q1, ...f1, ...Q0, ...f1); prev = cur; } }
  if (V.length) { const pr = scWaterProg112(), arr = new Float32Array(V); if (!SC112.wbuf) SC112.wbuf = gl.createBuffer(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aF); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.wbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(pr.a.aF, 3, gl.FLOAT, false, 24, 12);
    gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, lv); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uT, now % 1000); gl.uniform1f(pr.u.uSun, sunW); setFogU(pr, fn, ff, fc);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, arr.length / 6); }
  /* spray: thrown up, slowed by the air, falling back; what reaches the roof splashes off it */
  const F = SC112.fx; for (const f of F) { f.t += dt; f.vy -= 9.8 * dt; const dr = Math.pow(.35, dt); f.vx *= dr; f.vz *= dr; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (f.y > f.top) { f.y = f.top; f.vy = -Math.abs(f.vy) * .25; } f.s += dt * .25; }
  SC112.fx = F.filter(f => f.t < f.life && f.y > SEA + .7);
  if (SC112.fx.length) { const pr = scSprayProg112(), A = []; for (const f of SC112.fx) A.push(f.x, f.y, f.z, f.s, Math.min(1, (1 - f.t / f.life) * 1.6) * .55);
    const arr = new Float32Array(A); if (!SC112.fbuf) SC112.fbuf = gl.createBuffer(); gl.useProgram(pr.p); enableAttrs(pr.a.aP, pr.a.aA); gl.bindBuffer(gl.ARRAY_BUFFER, SC112.fbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(pr.a.aP, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(pr.a.aA, 1, gl.FLOAT, false, 20, 16); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform1f(pr.u.uPx, gl.drawingBufferHeight * .75);
    const k = .35 + .65 * Math.max(lv, amb); gl.uniform3f(pr.u.uCol, .92 * k, .95 * k, .96 * k);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, arr.length / 5); }
  gl.depthMask(true); gl.enable(gl.CULL_FACE); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); }
{ const old = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) { const now = performance.now();
    if (!TC112.vis && !IN.on && sk && now - SC112.lateT > 4) { SC112.lateT = now; try { scLate112(sk, amb, fogNear, fogFar, fogCol); } catch (e) { tcErr112('sealate', e); } }
    return old.apply(this, arguments); }; }

/* ---------- life in and round the caves (the sea's own creatures, [SEA v119]) ---------- */
/* under a roof the sea's creatures stand on the cave floor, not on the cliff top over it */
if (typeof sea119Bed === 'function') { const old = sea119Bed; sea119Bed = function (x, z) { if (TC112.floorAt.size) { const f = TC112.floorAt.get(Math.floor(x) + Math.floor(z) * SX); if (f !== undefined) return f; } return old(x, z); }; }
/* the red rock crab of the Canaries is mostly black; the red form is larger and scarce (Grapsus adscensionis) */
if (typeof seaCrab === 'function' && typeof SEA119K !== 'undefined') { const red = seaCrab; SEA119K.crabR = [6];
  seaCrab = function () { const m = red(); for (let i = 0; i < m.v.length; i += 11) { const r = m.v[i + 6], g = m.v[i + 7], b = m.v[i + 8], top = r > .6; m.v[i + 6] = top ? .13 : .1; m.v[i + 7] = top ? .12 : .085; m.v[i + 8] = top ? .1 : .07;
      if (!top && (i / 11) % 5 === 0) { m.v[i + 6] = .45; m.v[i + 7] = .42; m.v[i + 8] = .3; } void g; void b; } return m; };
  if (typeof sea119Mesh === 'function') { const old = sea119Mesh; sea119Mesh = function (name) { if (name === 'crabR' && !SEA119.mesh.crabR) { const m = red(), buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW); SEA119.mesh.crabR = { buf, n: m.v.length / 11 }; } return old(name); }; }
  /* the red ones behave as crabs; they are only drawn with the red mesh */
  if (typeof sea119Live === 'function') { const old = sea119Live; sea119Live = function (dt) { const A = SEA119.agents || []; for (const a of A) if (a.type === 'crabR') a.type = 'crab';
      /* a seal startled inside a cave humps out along it to the mouth, not through the rock; out of it, the sea's own code takes it to the water */
      for (const a of A) { if (!a.cave112 || a.type !== 'seal') continue; const inC = TC112.floorAt.has(Math.floor(a.x) + Math.floor(a.z) * SX);
        if (a.st === 'flee' && inC) a.st = 'cflee';
        if (a.st === 'cflee') { if (!inC) { a.st = 'flee'; continue; } const st = (dt || 0) * 1.3; a.yaw = Math.atan2(a.cdir[0], a.cdir[1]); a.x += a.cdir[0] * st; a.z += a.cdir[1] * st; a.y = sea119Bed(a.x, a.z); a.f = 1.4; a.am = 1; a.t = (a.t || 0) + (dt || 0); } }
      try { return old.apply(this, arguments); } finally { for (const a of A) if (a.red) a.type = 'crabR'; } }; } }
function scLife112() { const A = SEA119.agents; if (!A) return; const era = sea119Era(); let sd = ((SEED | 0) ^ 0xc4ab) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  for (let i = A.length - 1; i >= 0; i--) if (A[i].cave112) A.splice(i, 1);
  const caves = TC112.caves.filter(c => c.sea && !c.closed && c.kF !== undefined);
  for (const c of caves) { const n = 3 + Math.floor(R() * 3);
    for (let i = 0, tries = 0; i < n && tries < 30; tries++) { const k = c.kF - 2.5 + R() * 4, s = (R() < .5 ? -1 : 1) * (.8 + R() * 2.8), p = scW112(c, k, s, 0), y = sea119Bed(p[0], p[2]);
      if (y < SEA + .95 || y > c.g + 1.5) continue; const red = R() < .12; A.push(sea119Agent(red ? 'crabR' : 'crab', p[0], y, p[2], { home: [p[0], p[2]], scale: red ? 1.25 + R() * .25 : .85 + R() * .35, still: 1, red, cave112: 1 })); i++; } }
  /* the seals: in the Originals' time they lie on the open beaches; once the colony hunts them, the few left haul out in a sea
     cave (as the species does now, wherever it is persecuted); in the heir's time there are none */
  if (era === 1) { const cv = caves.filter(c => c.len - c.kF >= 4).sort((a, b) => (b.len - b.kF) - (a.len - a.kF))[0];
    if (cv) { for (let i = A.length - 1; i >= 0; i--) if (A[i].type === 'seal') A.splice(i, 1);
      for (let i = 0; i < 2 + Math.floor(R() * 2); i++) { const k = cv.kF + 1.3 + i * 1.5, s = i % 2 ? .6 : -.6, p = scW112(cv, k, s, 0);
        A.push(sea119Agent('seal', p[0], sea119Bed(p[0], p[2]), p[2], { home: [p[0], p[2]], scale: 2.1 + R() * .4, f: .25, am: .4, st: 'haul', yaw: Math.atan2(-cv.dx, -cv.dz) + (R() - .5) * .6, cdir: [-cv.dx, -cv.dz], cave112: 1 })); } } } }
if (typeof sea119Spawn === 'function') { const old = sea119Spawn; sea119Spawn = function () { const r = old.apply(this, arguments); try { scLife112(); } catch (e) { tcErr112('life', e); } return r; }; }
