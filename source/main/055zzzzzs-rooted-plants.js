/* ===================== [ROOTED PLANTS 16] BEGIN · owner claudeA · HH.rooted16 =====================
   Jessie, 24 Dec 2026: "A lot of the plants I noticed are like floating everywhere and it just looks like wrong."

   What was wrong. Grass, flowers, wild plants and trees were stood on a guess of the ground (surfY, terrainPoint111: the block heights, smoothed), once, and
   often before that piece of ground had been built. The ground you see is another surface: it is rounded, eaten back at a cliff's edge (055zzzzzl) and cut
   round the cave mouths (055zzzzzk). Measured on one island: 4,267 of about 32,000 tufts hung more than 15 cm in the air, some over the sea, and 131 of 1,421
   trees stood partly over a drop.

   What it does. When a piece of ground is built, its highest natural surface is written down every 25 cm, read from the very triangles that are drawn. Every
   plant shape passes through one function on its way to the screen (ib82Add), and there its foot is put on that surface, a little deeper where the ground slopes:
   - a tuft or a flower does not grow on a wall, in the sea, or where the ground has not been drawn yet;
   - a tree at the brink stands back from it, under a metre, so its roots are in the ground.
   A fallen trunk is laid by 055zzzzf.
   [S] A plant holds itself up by its root plate, and on a slope the plate goes into the uphill ground; seedlings do not hold on faces with no soil (docs/PLANTS.md,
   "Where the foot goes"). [G] The angles used.

   What stays. Where each plant grows, what it is called, how it ages and what you can gather are untouched: only the drawn foot moves. Plants that are not on the
   ground keep their place: roof turf (055zzzzz7), the flowers on the roofs (013) and the ring round the spring (055zzzzz8).

   Cost: 8 KB for each piece of ground, worked out once when it is built; a few reads from a table for each plant drawn. Nothing is allocated in a frame. */
const ROOT16 = { on: true, err: null, chunks: 0, ms: 0, hid: 0, hold: 0, under: null };
HH.rooted16 = (() => {
  const M = ROOT16, Q = 4, N = CH * Q + 1, NONE = -32768, K = Object.create(null), A = { y: 0, gx: 0, gz: 0, k: 0, lo: 0 }, F = { x: 0, y: 0, z: 0 };
  /* ---------- the ground as it is drawn ---------- */
  function survey(c, r) {
    const V = r.V, I = r.I, x0 = c.cx * CH, z0 = c.cz * CH, T = c.root16 && c.root16.length === N * N ? c.root16 : new Int16Array(N * N); T.fill(NONE);
    for (let q = 0; q < I.length; q += 3) {
      const a = I[q] * 8, b = I[q + 1] * 8, d = I[q + 2] * 8; if (!(V[a + 3] < 0)) continue;   /* natural ground only: no floors, walls or roofs */
      const ax = (V[a] - x0) * Q, az = (V[a + 2] - z0) * Q, bx = (V[b] - x0) * Q, bz = (V[b + 2] - z0) * Q, dx = (V[d] - x0) * Q, dz = (V[d + 2] - z0) * Q, D = (bx - ax) * (dz - az) - (dx - ax) * (bz - az); if (Math.abs(D) < 1e-5) continue;
      const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, dx) - 1e-3)), i1 = Math.min(N - 1, Math.floor(Math.max(ax, bx, dx) + 1e-3)), k0 = Math.max(0, Math.ceil(Math.min(az, bz, dz) - 1e-3)), k1 = Math.min(N - 1, Math.floor(Math.max(az, bz, dz) + 1e-3)), ay = V[a + 1], by = V[b + 1] - ay, dy = V[d + 1] - ay;
      for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) { const u = ((i - ax) * (dz - az) - (dx - ax) * (k - az)) / D, v = ((bx - ax) * (k - az) - (i - ax) * (bz - az)) / D; if (u < -2e-3 || v < -2e-3 || u + v > 1.002) continue; const h = Math.round((ay + u * by + v * dy) * 200), o = i + k * N; if (h > T[o]) T[o] = h; }
    }
    c.root16 = T; c.rootN16 = ((c.rootN16 || 0) + 1) & 255; M.chunks++;
  }
  { const old = meshChunk; meshChunk = function (c) { const r = old.apply(this, arguments); if (r && r.V && r.I && c) try { const t = performance.now(); survey(c, r); M.ms = Math.max(M.ms, performance.now() - t); } catch (e) { M.err = 'survey ' + (e && e.message); } return r; }; }
  /* 1 on the ground (A.y its height, A.lo the lowest point within 25 cm, A.gx A.gz how steep, A.k how broken: 9 at the very edge of it), 0 no natural ground there, -1 not drawn yet */
  function find(x, z) {
    const X = Math.floor(x / CH), Z = Math.floor(z / CH); if (X < 0 || Z < 0 || X >= NCX) return 0; const c = chunks[X + Z * NCX]; if (!c) return 0; const T = c.root16; if (!T) return c.built ? 0 : -1;
    const u = (x - X * CH) * Q, v = (z - Z * CH) * Q, i = Math.min(N - 2, u | 0), k = Math.min(N - 2, v | 0), f = u - i, g = v - k, o = i + k * N; let a = T[o], b = T[o + 1], d = T[o + N], e = T[o + N + 1]; A.k = Math.abs(a + e - b - d) / 200;
    if (a === NONE || b === NONE || d === NONE || e === NONE) { const m = Math.max(a, b, d, e); if (m === NONE) return 0; A.k = 9; if (a === NONE) a = m; if (b === NONE) b = m; if (d === NONE) d = m; if (e === NONE) e = m; }
    A.lo = Math.min(a, b, d, e) / 200; A.y = (a * (1 - f) * (1 - g) + b * f * (1 - g) + d * (1 - f) * g + e * f * g) / 200; A.gx = ((b - a) * (1 - g) + (e - d) * g) / 200 * Q; A.gz = ((d - a) * (1 - f) + (e - b) * f) / 200 * Q; return 1;
  }
  const at = (x, z) => find(x, z) === 1 ? A.y : NaN;
  /* ---------- a tree at the brink stands back from it ---------- */
  const SH = new Int8Array(SX * SZ * 2), SV = new Int16Array(SX * SZ).fill(-1), RING = []; for (let i = 0; i < 8; i++) RING.push(Math.cos(i * .7854), Math.sin(i * .7854));
  function drop(x, z) { const y = at(x, z); if (y !== y) return 9; let lo = y; for (let i = 0; i < 16; i += 2) { const h = at(x + RING[i] * .5, z + RING[i + 1] * .5); if (h < lo) lo = h; } return y - lo; }
  function stand(x, z) {   /* which way to step back, in hundredths of a metre: worked out once for each tree and each build of its ground */
    const X = Math.floor(x), Z = Math.floor(z), i = X + Z * SX, c = chunks[Math.floor(x / CH) + Math.floor(z / CH) * NCX], v = c ? c.rootN16 : 0; if (SV[i] === v) return i; SV[i] = v; SH[i * 2] = SH[i * 2 + 1] = 0;
    let best = drop(x, z); if (best < .8) return i; for (let s = .3; s < 1; s += .2) { for (let k = 0; k < 16; k += 2) { const d = drop(x + RING[k] * s, z + RING[k + 1] * s) + s * .3; if (d < best - .05) { best = d; SH[i * 2] = Math.round(RING[k] * s * 100); SH[i * 2 + 1] = Math.round(RING[k + 1] * s * 100); } } if (best < .7) break; } return i;
  }
  /* ---------- what is a plant, how wide is its foot, and how steep may it grow ---------- */
  const LIST = [[/^(edge[gfm]116|tuft82|flw82)/, .09, 1.7, 0], [/^(fern820|brack|onion119|cabb119|wheatc119|whea)/, .14, 2.2, 1], [/^(shrub82|broom82|mocan16|lav835|rushb119|vine119)/, .22, 2.6, 1], [/^(card|tab|rush|orch|cane|vineS)/, .24, 9, 1], [/^fall11/, 0, 9, 3],
    [/^(pineS|dragS|palmS|laurS|heathS|sabS|figS|tajS|olivS|olive119|snag11|pine82\d|drag82(?!pdate)|taj9|fig[f9]?|alm|eu3)/, .42, 9, 2]];
  function kind(n) { let k = 0; for (const L of LIST) if (L[0].test(n)) { k = L; break; } return K[n] = k; }
  /* where the foot of this plant goes: F, or false when it is not to be drawn. Dates are not in the list: they hang in the palms */
  /* and nothing grows on the floor of a house somebody lives in: people walk there, and it is dark. One byte a cell, filled when a house is built or falls */
  const FLOOR = new Uint8Array(SX * SZ); let floorSig = '';
  function floors() {
    let L = typeof VALE63 !== 'undefined' && VALE63.structures || []; if (HH.hamlet16 && HH.hamlet16.houses.length) L = L.concat(HH.hamlet16.houses); /* and the kept ones of the villages round the cave mouths (1 Jan 2027): tufts stood round their hearths */ let s = ''; for (let i = 0; i < L.length; i++) { const h = L[i]; if (h && h.style82 && !h.removed && !h.broken81) s += h.x + ',' + h.z + ';'; } if (s === floorSig) return; floorSig = s; FLOOR.fill(0);
    for (const h of L) if (h && h.style82 && !h.removed && !h.broken81) { const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5; for (let z = Math.max(0, Math.floor(cz - 5)); z <= Math.min(SZ - 1, cz + 5); z++) for (let x = Math.max(0, Math.floor(cx - 5)); x <= Math.min(SX - 1, cx + 5); x++) if (Math.hypot(x + .5 - cx, z + .5 - cz) < 4.4) FLOOR[x + z * SX] = 1; }
  }
  let floorT = 0;
  function foot(n, x, y, z, sx) {
    F.x = x; F.y = y; F.z = z; let k = K[n]; if (k === undefined) k = kind(n); if (!k || !M.on || (M.hold && n !== 'lav835')) return true;
    if (--floorT < 0) { floorT = 60000; floors(); } if (x > 0 && z > 0 && x < SX && z < SZ && FLOOR[Math.floor(x) + Math.floor(z) * SX]) { M.hid++; return false; }
    if (M.swept && k[3] < 2 && Math.hypot(x - M.swept.x, z - M.swept.z) < M.swept.r) { M.hid++; return false; }   /* a patch somebody keeps clear to work on (055zzzzzzz4) */
    if (M.under !== null && k[3] < 2 && M.under(x, z)) { M.hid++; return false; }   /* a pot, a basket or a log stands there (055zzzzzzzzd) */
    if (k[3] === 2) { const i = stand(x, z) * 2; if (SH[i] || SH[i + 1]) { x = F.x += SH[i] * .01; z = F.z += SH[i + 1] * .01; } }
    const q = find(x, z); if (q < 0) return false; if (!q) return k[3] !== 0;
    const s = Math.sqrt(A.gx * A.gx + A.gz * A.gz);
    if (k[3] < 2 && (s > k[2] || A.y < SEA + .3) || k[3] === 0 && A.k > .2 || k[3] === 3 && A.y < SEA) { M.hid++; return false; }
    F.y = A.y - (k[3] === 3 ? .02 : .03) - Math.min(k[3] === 2 ? .6 : .3, s * k[1] * Math.min(1.6, sx)); if (k[3] === 2 && F.y > A.lo + .05) F.y = A.lo - (s > 6 ? .22 : -.05);   /* on a face that is almost upright a trunk stands on the lower side of it, and sunk a little: the ground is read every half metre or so, and on a cliff it can lie lower between two readings */
    return true;
  }
  const old = ib82Add, cast = l116Add;
  ib82Add = function (n, x, y, z, yaw, sx, sy, sz, r, g, b, sun, bl) { if (foot(n, x, y, z, sx)) return old.call(this, n, F.x, F.y, F.z, yaw, sx, sy, sz, r, g, b, sun, bl); };
  l116Add = function (n, x, y, z, yaw, sx, sy, sz) { if (foot(n, x, y, z, sx)) return cast.call(this, n, F.x, F.y, F.z, yaw, sx, sy, sz); };   /* and its shadow with it */
  if (typeof treeFoot16 === 'function') { const was = treeFoot16; treeFoot16 = function (t) { const y = M.on ? at(t.x, t.z) : NaN; return y === y ? y - .05 : was(t); }; }
  /* these stand on something that is not the ground */
  const keep = f => function () { M.hold++; try { return f.apply(this, arguments); } finally { M.hold--; } };
  if (typeof valeDetail835 === 'function') valeDetail835 = keep(valeDetail835);
  if (typeof spiralDraw834 === 'function') spiralDraw834 = keep(spiralDraw834);
  for (const o of [HH.homes16, HH.common16]) if (o) for (const f of ['drawGrass', 'draw']) if (typeof o[f] === 'function') o[f] = keep(o[f]);
  return { state: M, at, stand, SH, kind, foot, F };
})();
window.ROOT16 = ROOT16;
/* ===================== [ROOTED PLANTS 16] END ===================== */
