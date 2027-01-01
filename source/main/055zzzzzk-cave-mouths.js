/* ===================== [CAVE MOUTHS 16] BEGIN · owner claudeA · HH.mouths16 =====================
   Jessie, 24 Dec 2026: "finish the cave, cliff and terrain work", and 23 Dec: "we are going for realism".

   What was wrong: where a lava tube (055zzr) comes out of the hillside its ground was still drawn as blocks. Seen from outside there were square
   black openings, pale squares of plain stone hanging in the air, and slits where the sky showed through the hill.

   What this does: round each mouth and fallen skylight the hillside is one closed rock surface, made from the same blocks the caves are cut from: how
   solid each half metre is, blurred, roughened by the same lava beds the cliff shader paints, and cut into triangles (surface nets). It is drawn by the
   island's own ground shader, so sun, lamps, wet rock, blood and fog fall on it as on the cliff beside it. Its outer metre sinks under the hillside, so the
   two meet along a natural line. Boulders that have come off the lip lie on both sides of the way in, never on it.

   Research (docs/CAVES.md, docs/CAVES-PLAN.md): [S] a lava tube opens to the air where its roof has broken down, and the pieces lie below the opening.
   [G] how many, how big, how thick the lip.

   Walking is unchanged: the blocks underneath are the same. Baked into the chunk once; the boulders are a fixed list of instances, skipped beyond 60 m. */
const MOUTH16 = { on: true, tris: 0, dropped: 0, err: null, list: [] };
HH.mouths16 = (() => {
  const M = MOUTH16, H = .5, R = 5.6, RO = 8.6; let key = '', mask = null;
  const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }, sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const vn = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); let u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w); const l = (a, b, t) => a + (b - a) * t; return l(l(l(h3(i, j, k), h3(i + 1, j, k), u), l(h3(i, j + 1, k), h3(i + 1, j + 1, k), u), v), l(l(h3(i, j, k + 1), h3(i + 1, j, k + 1), u), l(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), u), v), w); };
  const GREEN = new Set(['log', 'leaves', 'bush'].map(n => BID[n]).filter(Boolean)), rock = b => b && b !== WATER && TC_GROUND112.has(b);
  const solidB = (x, y, z) => x < 0 || z < 0 || x >= SX || z >= SZ ? false : y < 0 ? true : y >= SY ? false : rock(world[IDX(x, y, z)]);
  /* 31 Dec 2026: the mouths of the sea caves too (054k). Over each stood a strip three metres wide in another rock, in steps, with yellow and orange stripes like a painted sign, and slits beside it where the sea showed through.
     The lip and the cliff over it are made here now, by the island's own cliff paint; the cave's own rock begins a metre inside (c.lip16) and this one draws back behind it. The black sand in front stays the island's */
  const seas = () => typeof TC112 === 'undefined' ? [] : TC112.caves.filter(c => c.sea && !c.closed && !c.river);
  const seaLip = c => typeof scLip112 === 'function' ? scLip112(c) : null;
  function scan() {
    const C = typeof CAVES16 !== 'undefined' && CAVES16.on ? CAVES16 : null, W = seas(), k = SEED + ':' + (C ? C.gen : '') + ':' + W.length; if (k === key) return !!mask; key = k; mask = null; M.list = []; M.tris = 0;
    for (const c of W) { const k = seaLip(c); if (k !== null) M.list.push({ x: c.mx + c.dx * k, z: c.mz + c.dz * k, f: c.g, dx: -c.dx, dz: -c.dz, sky: 0, sea: c }); }
    if (C) for (const m of C.mouths) M.list.push({ x: m.x + .5, z: m.z + .5, f: m.f, dx: m.dx, dz: m.dz, sky: 0 }); if (C) for (const s of C.skies) M.list.push({ x: s.x, z: s.z, f: s.y1 - 1, dx: 0, dz: 0, sky: 1, hall: s.hall | 0 });
    if (!M.list.length) return false; mask = new Uint8Array(SX * SZ); M.list.forEach((m, i) => { for (let z = Math.floor(m.z - R); z <= m.z + R; z++) for (let x = Math.floor(m.x - R); x <= m.x + R; x++) if (x > 1 && z > 1 && x < SX - 2 && z < SZ - 2 && Math.hypot(x + .5 - m.x, z + .5 - m.z) < R) mask[x + z * SX] = i + 1; });
    return true;
  }
  /* a column whose ground somebody else draws: the level sand of the beach (the island) and the floor of the sea cave (054k). One question for both, or there is a hole where one leaves it to the other */
  const beach = (X, Z) => { if (X < 1 || Z < 1 || X >= SX - 1 || Z >= SZ - 1) return false; const j = X + Z * SX; if (TC112.cells.has(j)) return TC112.floorAt.has(j); const h = terrainHeights[j]; if (world[IDX(X, h, Z)] !== SAND || !natCol(X, Z)) return false; let lo = 1e9, hi = -1e9; for (let e = 0; e < 4; e++) { const y = naturalCornerY(X + (e & 1), Z + (e >> 1), h + 1); if (y < lo) lo = y; if (y > hi) hi = y; } return hi - lo < 1.15; };
  /* under that ground this rock dips out of sight instead of ending at it: a net that is cut open there shows the sea through the cut */
  const drawn = (x, z, h) => { const y = terrainPoint111(x, z); return y === null || !Number.isFinite(y) || Math.abs(y - h) > 1.6 ? h : y; };
  const way = (x, z) => { for (let e = 0; e < 4; e++) if (!TC112.cells.has(Math.floor(x + (e & 1 ? .45 : -.45)) + Math.floor(z + (e & 2 ? .45 : -.45)) * SX)) return false; return true; };
  const dip = (x, y, z, up) => { const X = Math.floor(x), Z = Math.floor(z); /* no rock of the lip in the middle of the way in: a spike stood there (31 Dec 2026) */ if (way(x, z)) { const f = TC112.floorAt.get(X + Z * SX); if (f !== undefined && y < f + 1.25) return Math.min(y, f - .2); } if (up < .35) return y; if (!beach(X, Z)) return y; const j = X + Z * SX, f = TC112.cells.has(j) ? TC112.floorAt.get(j) : drawn(x, z, terrainHeights[j] + 1); return y > f - .16 && y < f + .95 ? y - (y - f + .16) * sm(.35, .7, up) : y; };
  /* how far inside the mouth a place is, as the tube's own rock measures it (055zzs, inward) */
  const into = (x, y, z, inn) => { const d = typeof CAVEROCK16 !== 'undefined' && CAVEROCK16.inward ? CAVEROCK16.inward(x, y, z) : null; return d === null ? inn : d; };
  /* one mouth's rock, worked out once: vertices in the chunk's own format, triangles sorted into the chunks they stand in */
  function build(m) {
    const X0 = Math.floor(m.x - RO) - 1, Z0 = Math.floor(m.z - RO) - 1, X1 = Math.ceil(m.x + RO) + 1, Z1 = Math.ceil(m.z + RO) + 1; let top = 0, low = SY;
    for (let z = Math.max(0, Z0); z <= Math.min(SZ - 1, Z1); z++) for (let x = Math.max(0, X0); x <= Math.min(SX - 1, X1); x++) { const h = terrainHeights[x + z * SX]; top = Math.max(top, h); low = Math.min(low, h); }
    /* dug or built on since? then it is cut again */ let sum = 7; for (let y = Math.max(0, low - 2); y <= Math.min(SY - 1, top + 3); y++) for (let z = Math.max(0, Z0); z <= Math.min(SZ - 1, Z1); z++) for (let x = Math.max(0, X0); x <= Math.min(SX - 1, X1); x++) sum = Math.imul(sum ^ (rock(world[IDX(x, y, z)]) ? 1 : 0), 16777619) | 0;
    if (m.by && m.sum === sum) return m.by; if (m.by) { M.tris = 0; try { markBox(X0, Y0a(low), Z0, X1, SY - 1, Z1); } catch (_) {} } m.sum = sum;
    const Y0 = Math.max(0, low - 2), Y1 = Math.min(SY - 1, Math.max(top, m.f + 6) + 3), nx = (X1 - X0) / H + 1, ny = (Y1 - Y0) / H + 1, nz = (Z1 - Z0) / H + 1, I3 = (i, j, k) => i + nx * (j + ny * k), A = new Float32Array(nx * ny * nz), T = new Float32Array(A.length);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) A[I3(i, j, k)] = solidB(Math.floor(X0 + i * H + .25), Math.floor(Y0 + j * H + .25), Math.floor(Z0 + k * H + .25)) ? 1 : 0;
    /* blur: two passes of a five-wide window each way, so a metre block loses its edges but a two-metre wall keeps its heart */
    const W = [.12, .24, .28, .24, .12], ax = [1, nx, nx * ny], nn = [nx, ny, nz];
    for (let p = 0; p < 2; p++) for (let a = 0; a < 3; a++) { for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = [i, j, k][a], n = nn[a], q = I3(i, j, k); let s = 0; for (let d = -2; d < 3; d++) { const e = Math.max(0, Math.min(n - 1, c + d)); s += A[q + (e - c) * ax[a]] * W[d + 2]; } T[q] = s; } A.set(T); }
    /* the lava beds stand proud and are eaten back; the last metre sinks under the hillside */
    const F = T; for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = X0 + i * H, y = Y0 + j * H, z = Z0 + k * H, q = I3(i, j, k), r = Math.hypot(x - m.x, z - m.z), rough = (vn(x * .8, y * 1.5, z * .8) - .5) * .30 + (vn(x * 2.1 + 9, y * 2.6, z * 2.1) - .5) * .16, bed = (vn(4.2, y * .9 + vn(x * .12, 0, z * .12) * 3, 1.3) - .5) * .26;
      const inn = -((x - m.x) * m.dx + (z - m.z) * m.dz), lat = Math.abs((x - m.x) * m.dz - (z - m.z) * m.dx); /* how far into the hill, and how far beside the way in */
      F[q] = A[q] + (rough + bed) * sm(0, .3, A[q]) * sm(1, .7, A[q]) * 1.6 + (m.sky ? m.hall ? -.34 * sm(m.f - .2, m.f - 1.3, y) /* the hall's own lining comes forward there (055zzs, throat) */ : 0 : m.sea ? -.36 * sm(1, 2.5, inn) * sm(m.f + 6.6, m.f + 4.8, y) : .05 * sm(-2, 0, inn) - .50 * sm(1.5, 2.8, into(x, y, z, inn)) * sm(m.f + 6.8, m.f + 5, y) * sm(m.f - 4.2, m.f - 3, y) * sm(7.4, 6, lat)) - .34 * sm(R + 1.6, RO - .2, r); }
    const vid = new Int32Array(F.length).fill(-1), P = [], iso = .5, S1 = 1 / H;
    const D = (i, j, k) => F[I3(Math.max(0, Math.min(nx - 1, i)), Math.max(0, Math.min(ny - 1, j)), Math.max(0, Math.min(nz - 1, k)))];
    const N = []; for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      let n = 0, sx = 0, sy = 0, sz = 0; const v = CUB; for (let c = 0; c < 8; c++) v[c] = F[I3(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))] - iso;
      for (const [a, b] of EDG) if (v[a] > 0 !== v[b] > 0) { const t = v[a] / (v[a] - v[b]); sx += (a & 1) + ((b & 1) - (a & 1)) * t; sy += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; sz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
      if (!n) continue; const x = i + sx / n, y = j + sy / n, z = k + sz / n; vid[I3(i, j, k)] = P.length / 3; P.push(X0 + x * H, Y0 + y * H, Z0 + z * H);
      let gx = D(i + 1, j, k) - D(i, j, k) + D(i + 1, j + 1, k + 1) - D(i, j + 1, k + 1), gy = D(i, j + 1, k) - D(i, j, k) + D(i + 1, j + 1, k + 1) - D(i + 1, j, k + 1), gz = D(i, j, k + 1) - D(i, j, k) + D(i + 1, j + 1, k + 1) - D(i + 1, j + 1, k); const l = Math.hypot(gx, gy, gz) || 1; N.push(-gx / l, -gy / l, -gz / l); }
    /* each vertex: the island's rock, its share of sky, and how shut in it is */
    const nv = P.length / 3, V = new Float32Array(nv * 8); if (m.sea) for (let v = 0; v < nv; v++) P[v * 3 + 1] = dip(P[v * 3], P[v * 3 + 1], P[v * 3 + 2], N[v * 3 + 1]); for (let v = 0; v < nv; v++) { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2], ax = N[v * 3], ay = N[v * 3 + 1], az = N[v * 3 + 2]; let occ = 0; for (let s = 1; s < 4; s++) { const i = Math.round((x + ax * s * .55 - X0) * S1), j = Math.round((y + (ay + .35) * s * .55 - Y0) * S1), k = Math.round((z + az * s * .55 - Z0) * S1); occ += Math.min(1, A[I3(Math.max(0, Math.min(nx - 1, i)), Math.max(0, Math.min(ny - 1, j)), Math.max(0, Math.min(nz - 1, k)))]); }
      let sf = 0; for (const [a, b] of SUNQ) sf += sunFrac(Math.floor(x + ax * .7 + a), Math.floor(y + Math.max(.35, ay) * .8), Math.floor(z + az * .7 + b)); sf /= SUNQ.length; /* daylight that comes in at the mouth and dies away inside */ if (!m.sky) { const inn = -((x - m.x) * m.dx + (z - m.z) * m.dz); sf = Math.max(sf, m.sea ? .62 * (1 - sm(-1, 5.5, inn)) : .9 * (1 - sm(.3, 6, into(x, y, z, inn)))); } const o = v * 8;
      V[o] = x; V[o + 1] = y; V[o + 2] = z; V[o + 3] = -3; V[o + 4] = gEnc(x, z, 1, 1); V[o + 5] = sf; V[o + 6] = 0; V[o + 7] = Math.max(.34, 1.02 - occ * .30) * (.82 + .18 * Math.max(0, ay)); }
    const by = new Map(), put = (a, b, c) => { const x = (P[a * 3] + P[b * 3] + P[c * 3]) / 3, y = (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3, z = (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3; if (Math.hypot(x - m.x, z - m.z) > RO - .3) return; if (m.hall && y < m.f - 1.5) return; /* a hole in the roof of a hall: below its rim the cave's own rock (055zzs) takes over, or this one hung under the ceiling in rags */ const inn = -((x - m.x) * m.dx + (z - m.z) * m.dz); if (m.sea && (inn > 3.4 && y < m.f + 5.5 && Math.abs((x - m.x) * m.dz + (z - m.z) * m.dx) < 3.6)) return;
      /* well inside the lip the tube's own shell (055zzs) takes over. Until 1 Jan 2027 this began at 6.6 m, and slabs of the cliff stood through the tube's wall between the two; now this skin lies half a metre behind that one from 2.8 m on (above), and ends out of sight */
      if (!m.sky && (m.sea ? inn > 3.2 : into(x, y, z, inn) > 3.6) && CAVES16.openAll) { let far = 0; for (let e = .5; e < 1.4; e += .4) { const X = Math.floor(x + N[a * 3] * e), Y = Math.floor(y + N[a * 3 + 1] * e), Z = Math.floor(z + N[a * 3 + 2] * e); if (inB(X, Y, Z) && CAVES16.openAll.has(IDX(X, Y, Z)) && Y < topAny[X + Z * SX]) far++; } if (far > 1) return; }
      const c0 = Math.floor(x / CH) + Math.floor(z / CH) * NCX; let L = by.get(c0); if (!L) by.set(c0, L = []); L.push(a, b, c); M.tris++; };
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = F[I3(i, j, k)] - iso; for (let d = 0; d < 3; d++) { const b = F[I3(i + (d === 0), j + (d === 1), k + (d === 2))] - iso; if (a > 0 === b > 0) continue;
        const u = d === 0 ? [0, 1, 0] : d === 1 ? [0, 0, 1] : [1, 0, 0], w = d === 0 ? [0, 0, 1] : d === 1 ? [1, 0, 0] : [0, 1, 0], q0 = vid[I3(i - u[0] - w[0], j - u[1] - w[1], k - u[2] - w[2])], q1 = vid[I3(i - w[0], j - w[1], k - w[2])], q2 = vid[I3(i, j, k)], q3 = vid[I3(i - u[0], j - u[1], k - u[2])]; if (q0 < 0 || q1 < 0 || q2 < 0 || q3 < 0) continue;
        if (a > 0) { put(q0, q1, q2); put(q0, q2, q3); } else { put(q0, q2, q1); put(q0, q3, q2); } } }
    m.V = V; m.by = by; m.seat = (x, y, z) => { const i = Math.round((x - X0) * S1), k = Math.round((z - Z0) * S1); if (i < 1 || k < 1 || i >= nx - 1 || k >= nz - 1) return NaN; for (let j = Math.min(ny - 2, Math.round((y + 1.4 - Y0) * S1)), e = Math.max(1, Math.round((y - 1.6 - Y0) * S1)); j >= e; j--) { const a = F[I3(i, j, k)] - iso, b = F[I3(i, j + 1, k)] - iso; if (a > 0 && b <= 0) return Y0 + (j + a / (a - b)) * H; } return NaN; }; return by;
  }
  const Y0a = l => Math.max(0, l - 2), CUB = new Float32Array(8), EDG = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], SUNQ = [[0, 0], [.6, 0], [-.6, 0], [0, .6], [0, -.6]];
  /* the island's own faces in those columns go, unless something was built there */
  function cull(r) { const V = r.V, I = r.I, K = []; for (let q = 0; q < I.length; q += 6) { let lo = Infinity; for (let t = 0; t < 6; t++) if (I[q + t] < lo) lo = I[q + t]; const o = lo * 8; if (o + 31 >= V.length) { for (let t = 0; t < 6; t++) K.push(I[q + t]); continue; }
      let sx = 0, sy = 0, sz = 0; for (let t = 0; t < 4; t++) { sx += V[o + t * 8]; sy += V[o + t * 8 + 1]; sz += V[o + t * 8 + 2]; } sx /= 4; sy /= 4; sz /= 4; const own = (x, z) => { const X = Math.floor(x), Z = Math.floor(z); return X >= 0 && Z >= 0 && X < SX && Z < SZ ? mask[X + Z * SX] : 0; };
      const side = Math.abs(V[o] - V[o + 8]) + Math.abs(V[o] - V[o + 16]) < 1e-3 || Math.abs(V[o + 2] - V[o + 10]) + Math.abs(V[o + 2] - V[o + 18]) < 1e-3; const me = own(sx, sz); let drop = side ? !!(own(sx - .02, sz - .02) && own(sx + .02, sz + .02)) : !!me; if (drop && M.list[(me || own(sx - .02, sz - .02)) - 1].sea) { if (!side) { if (beach(Math.floor(sx), Math.floor(sz))) drop = false; } else if (beach(Math.floor(sx - .02), Math.floor(sz - .02)) && beach(Math.floor(sx + .02), Math.floor(sz + .02))) drop = false; }
      if (drop) { const Y = Math.floor(sy - .5), X = Math.floor(sx), Z = Math.floor(sz); let built = false; for (let e = 0; e < 2 && !built; e++) { const y = Y + e; if (y >= 0 && y < SY) { const b = world[IDX(X, y, Z)]; if (b && b !== WATER && !TC_GROUND112.has(b) && !GREEN.has(b)) built = true; } } if (built) drop = false; }
      if (drop) { M.dropped++; continue; } for (let t = 0; t < 6; t++) K.push(I[q + t]); }
    r.I = K; }
  function dress(r, c) {
    if (!M.on || !r || !r.V || !r.I || !scan()) return; const x0 = c.cx * CH, z0 = c.cz * CH; let hit = null;
    for (const m of M.list) if (m.x > x0 - RO - 1 && m.x < x0 + CH + RO + 1 && m.z > z0 - RO - 1 && m.z < z0 + CH + RO + 1) (hit = hit || []).push(m); if (!hit) return;
    cull(r); r.q16 = r.I.length; /* from here on the triangles stand alone (055zzzzzl reads it) */ for (const m of hit) { const L = build(m).get(c.cx + c.cz * NCX); if (!L) continue; const map = new Map(), V = r.V; for (const v of L) { let n = map.get(v); if (n === undefined) { n = V.length / 8; map.set(v, n); for (let e = 0; e < 8; e++) V.push(m.V[v * 8 + e]); } r.I.push(n); } }
  }
  /* the side of a hill behind a bush, a trunk or a crown was still drawn as a flat pale square in front of the real slope, all over the island: gone.
     Ore that the hill has laid bare was a pale square too: it is a few dark or rusty lumps set in the rock now */
  const ORE = new Map([[BID.coal_ore, [.30, .30, .32]], [BID.iron_ore, [.95, .56, .38]]].filter(q => q[0]));
  function ores(r, c) { const V = r.V, I = r.I, W = typeof TC112 !== 'undefined' && TC112.snap && TC112.snap.w; if (!W) return; let K = null, L = null; for (let q = 0; q < I.length; q += 6) { let lo = Infinity; for (let t = 0; t < 6; t++) if (I[q + t] < lo) lo = I[q + t]; const o = lo * 8; let drop = false;
      if (V[o + 3] >= 0 && o + 31 < V.length) { const ax = V[o + 8] - V[o], ay = V[o + 9] - V[o + 1], az = V[o + 10] - V[o + 2], bx = V[o + 16] - V[o], by = V[o + 17] - V[o + 1], bz = V[o + 18] - V[o + 2]; let X = ay * bz - az * by, Y = az * bx - ax * bz, Z = ax * by - ay * bx; const l = Math.hypot(X, Y, Z) || 1; X /= l; Y /= l; Z /= l;
        const x = (V[o] + V[o + 8] + V[o + 16] + V[o + 24]) / 4, y = (V[o + 1] + V[o + 9] + V[o + 17] + V[o + 25]) / 4, z = (V[o + 2] + V[o + 10] + V[o + 18] + V[o + 26]) / 4;
        for (let s = 1; s > -2 && !drop; s -= 2) { const a = Math.floor(x - X * s * .5), b = Math.floor(y - Y * s * .5), d = Math.floor(z - Z * s * .5); if (!inB(a, b, d)) continue; const i = IDX(a, b, d), B = world[i], T = ORE.get(B); if (!T && !NATB.has(B) || W[i] !== B || !natCol(a, d)) continue; const a1 = Math.floor(x + X * s * .5), b1 = Math.floor(y + Y * s * .5), d1 = Math.floor(z + Z * s * .5); if (!inB(a1, b1, d1) || b1 <= terrainHeights[a1 + d1 * SX]) continue; const O = world[IDX(a1, b1, d1)]; if (!(GREEN.has(O) || T && O === AIR)) continue; drop = true; M.panes = (M.panes || 0) + 1; if (!T) continue;
          for (let n = 0; n < 2; n++) { let px = x + (h3(i, n, 1) - .5) * .9 * (1 - Math.abs(X)), py = y + (h3(i, n, 2) - .5) * .9 * (1 - Math.abs(Y)), pz = z + (h3(i, n, 3) - .5) * .9 * (1 - Math.abs(Z)), ok = false; for (let e = 0; e < 14; e++) { const g = surfaceY(px, pz), w = HH.crags16 ? HH.crags16.seatAt(px, pz, g) : g; if (w === w && py < w) { ok = w - py < 1.2; break; } px -= X * s * .12; py -= Math.max(.05, Y * s * .12); pz -= Z * s * .12; } if (ok) (L = L || []).push(px, py - .08, pz, h3(i, n, 4) * 6.28, .10 + .13 * h3(i, n, 5), T); } } }
      if (drop && !K) { K = []; for (let t = 0; t < q; t++) K.push(I[t]); } if (!drop && K) for (let t = 0; t < 6; t++) K.push(I[q + t]); }
    if (K) r.I = K; c.ore16 = L; }
  /* a tuft over a mouth is seated on this rock as it is drawn: 055zzzzzs */
  /* ---------- what has come off the lip ---------- */
  /* each boulder lies on the rock you see, where that is nearly level, a third of it sunk in; where it would hang or stand on a wall there is none */
  function rubble(m) {
    if (m.rb) return m.rb; if (m.sky) return m.rb = []; if (!m.by) build(m); const L = [], px = -m.dz, pz = m.dx;
    for (let i = 0; i < 34; i++) {
      const a = h3(m.x, i, 1), b = h3(m.x, i, 2), c = h3(m.x, i, 3), sd = i & 1 ? 1 : -1, s = .16 + .75 * c * c * c, out = -.2 + a * 5.6, sw = sd * (1.75 + s * .9 + b * b * 3.4), x = m.x + m.dx * out + px * sw, z = m.z + m.dz * out + pz * sw; if (Math.hypot(x - m.x, z - m.z) > R - .4) continue;
      const g = surfaceY(x, z); if (!Number.isFinite(g) || g < SEA + .3 || Math.abs(g - m.f - 1) > 3.5) continue; const y = m.seat(x, g, z); if (y !== y) continue;
      let lo = y, hi = y, ok = true; for (let k = 0; k < 4 && ok; k++) { const q = m.seat(x + (k === 0 ? s : k === 1 ? -s : 0) * .8, y, z + (k === 2 ? s : k === 3 ? -s : 0) * .8); if (q !== q) ok = false; else { lo = Math.min(lo, q); hi = Math.max(hi, q); } } if (!ok || hi - lo > s * .75) continue;
      const h = s * (.75 + .5 * h3(m.x, i, 5)); L.push([x, (lo + y) / 2 + h * .10, z, h3(m.x, i, 4) * 6.28, s, h, i % 3]); }
    return m.rb = L; }
  const ROCKS = ['rock820', 'rock821', 'rock822'];
  function stones() { if (!M.on) return; for (const c of chunks) { const L = c && c.ore16; if (!L) continue; const dx = c.cx * CH + CH / 2 - camEx, dz = c.cz * CH + CH / 2 - camEz; if (dx * dx + dz * dz > 2600) continue; for (let i = 0; i < L.length; i += 6) { const T = L[i + 5], s = L[i + 4]; ib82Add(ROCKS[(i / 6 | 0) % 3], L[i], L[i + 1], L[i + 2], L[i + 3], s, s * .8, s * 1.2, T[0], T[1], T[2], 1, 0); } } if (!mask) return; for (const m of M.list) { if ((m.x - camEx) ** 2 + (m.z - camEz) ** 2 > 3600) continue; for (const q of rubble(m)) ib82Add(ROCKS[q[6]], q[0], q[1], q[2], q[3], q[4], q[5], q[4], .46, .46, .47, sunFrac(Math.floor(q[0]), Math.floor(q[1] + 1), Math.floor(q[2])), 0); } }
  /* The tube's lining (055zzs) used to run out over the hillside as a black sheet. At the mouths it draws back into the rock by itself now (rim in 055zzs, 1 Jan 2027), so nothing has to be cut there; at a hole in a roof it is cut here, over the middle of the rim */
  { const old = mkProg; mkProg = function (vs, fs) { if (typeof fs === 'string' && fs.includes('/* nolight116: the cave rock is lit here')) { const a = 'void main(){if(vP.y<uClip)discard;vec3 p=vP;'; /* must be the first line of 055zzs's shader, word for word: from 31 Dec to 1 Jan it was not, and the black sheet was back. M.lining says whether it is */ if (fs.includes(a)) { fs = fs.replace(a, 'uniform vec4 uSky[2];' + a + 'for(int i=0;i<2;i++){vec4 q=uSky[i];vec2 d=p.xz-q.xy;if(q.w>.5&&dot(d,d)<81.&&p.y>q.z+.18*sin(d.x*2.1+d.y*1.3)+.12*sin(d.y*3.7-d.x))discard;}'); M.lining = true; } } return old.apply(this, [vs, fs].concat([].slice.call(arguments, 2))); }; }
  /* a tree whose hill was dug away under it by a mouth or a fallen roof hung in the air over the way in: it is not there any more */
  /* nor does one stand in the way into a sea cave: the surf reaches there */
  function shoreTrees() { for (const c of seas()) { const k0 = seaLip(c); if (k0 === null) continue; for (let t = treeCanopies.length - 1; t >= 0; t--) { const T = treeCanopies[t]; if (T.planted) continue; const k = (T.x - c.mx) * c.dx + (T.z - c.mz) * c.dz, s = (T.x - c.mx) * c.dz + (T.z - c.mz) * c.dx; if (k > k0 - 6 && k < k0 + 2.5 && Math.abs(s) < 3.4 && T.y < c.g + 5) { grdFellTree(t); M.trees = (M.trees || 0) + 1; } } } }
  function orphans() { const C = typeof CAVES16 !== 'undefined' && CAVES16.on ? CAVES16 : null; if (!C || !C.openAll) return; const L = C.mouths.concat(C.skies); for (let t = treeCanopies.length - 1; t >= 0; t--) { const T = treeCanopies[t]; if (T.planted || !L.some(m => Math.abs(m.x - T.x) < 9 && Math.abs(m.z - T.z) < 9)) continue; const X = Math.floor(T.x), Z = Math.floor(T.z); let y = Math.floor(T.y); while (y > 1 && GREEN.has(world[IDX(X, y, Z)])) y--; let gap = 0; while (y > 1 && world[IDX(X, y, Z)] === AIR) { y--; gap++; } if (gap < 1 || !C.openAll.has(IDX(X, y + 1, Z))) continue;
      grdFellTree(t); M.trees = (M.trees || 0) + 1; } }
  /* the tubes were cut through older air pockets in the hill that nothing lines, so one looked out through them at the sky. Three metres of each now belong
     to the tube (055zzs lines them); beyond that the rock has closed. Never in the way: nothing within three metres of the tube is filled */
  function pockets() { const C = typeof CAVES16 !== 'undefined' && CAVES16.on ? CAVES16 : null; if (!C || !C.openAll) return; const N = SX * SZ, D6 = [1, -1, SX, -SX, N, -N], under = i => { const y = (i / N) | 0; return y > 0 && y < SY - 1 && y < terrainHeights[i - y * N]; }; let front = [...C.openAll], kin = [], n = 0; const cols = new Set();
    for (let k = 0; k < 3; k++) { const next = []; for (const i of front) for (const d of D6) { const j = i + d; if (j < 0 || j >= world.length || world[j] !== AIR || C.openAll.has(j) || !under(j)) continue; C.openAll.add(j); if (C.open) C.open.add(j); next.push(j); kin.push(j); } front = next; }
    for (const i of kin) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const j = i + dx + dz * SX + dy * N; if (j < 0 || j >= world.length || world[j] !== AIR || C.openAll.has(j) || !under(j)) continue; world[j] = STONE; n++; cols.add(j % N); }
    const W = typeof TC112 !== 'undefined' && TC112.snap; for (const c of cols) { try { recalcCol(c % SX, (c / SX) | 0); } catch (_) {} if (W && W.w) for (let y = 0; y < SY; y++) W.w[c + y * N] = world[c + y * N]; } M.lined = kin.length; M.shut = n; }
  /* the sea caves had the same fault: an old hollow in the hill opened into the side of the passage. The sea cuts one passage in along a crack and nothing beside it (docs/research/SEA-CAVE-MOUTHS.md),
     so what is not the passage's own column (TC112.cells) is rock again, as far as the cave's own rock is made (scBox112). 31 Dec 2026 */
  function seaPockets() { if (typeof TC112 === 'undefined' || !TC112.caves) return; const N = SX * SZ, C = typeof CAVES16 !== 'undefined' && CAVES16.on ? CAVES16.openAll : null, W = TC112.snap, cols = new Set(); let n = 0;
    for (const c of TC112.caves) { const b = scBox112(c, 0); for (let z = Math.max(1, b.z0 - 1); z <= Math.min(SZ - 2, b.z1 + 1); z++) for (let x = Math.max(1, b.x0 - 1); x <= Math.min(SX - 2, b.x1 + 1); x++) { const j = x + z * SX, h = terrainHeights[j]; if (TC112.cells.has(j)) continue;
      for (let y = 2; y < h; y++) { const i = j + y * N; if (world[i] !== AIR || C && C.has(i)) continue; world[i] = STONE; n++; cols.add(j); } } }
    for (const j of cols) { try { recalcCol(j % SX, (j / SX) | 0); } catch (_) {} if (W && W.w) for (let y = 0; y < SY; y++) W.w[j + y * N] = world[j + y * N]; } M.seaShut = n; }
  { const old = generate; generate = function () { const r = old.apply(this, arguments); try { pockets(); seaPockets(); orphans(); shoreTrees(); } catch (e) { M.err = 'trees ' + (e && e.message); } return r; }; }
  const US = new Float32Array(8); let told = '';   /* US: the holes in a roof. Over the middle of their rim the island's rock (build, above) takes over from the lining */
  function tell() { const pr = CAVEROCK16.prog; if (!pr || !M.on || !mask && !told) return; const k = key + (pr.__m16 ? '' : '!'); if (k === told) return; US.fill(0); let n = 0; for (const m of M.list) if (m.sky && n < 2) { US[n * 4] = m.x; US[n * 4 + 1] = m.z; US[n * 4 + 2] = m.f + (m.hall ? .30 : -.75); US[n * 4 + 3] = 1; n++; }
    const was = gl.getParameter(gl.CURRENT_PROGRAM), at = gl.getUniformLocation(pr.p, 'uSky[0]') || gl.getUniformLocation(pr.p, 'uSky'); if (at) { gl.useProgram(pr.p); gl.uniform4fv(at, US); gl.useProgram(was); } pr.__m16 = 1; told = key; }
  { const old = scatterDraw82; scatterDraw82 = function () { const q = old.apply(this, arguments); try { if (typeof CAVEROCK16 !== 'undefined') tell(); stones(); } catch (e) { M.err = 'stones ' + (e && e.message); } return q; }; }
  { const old = meshChunk; meshChunk = function (c) { const r = old.apply(this, arguments); try { if (M.on && r && r.V && r.I) ores(r, c); dress(r, c); } catch (e) { M.err = 'mesh ' + (e && e.message); } return r; }; }
  return { state: M, build, scan };
})();
window.MOUTH16 = MOUTH16;
/* ===================== [CAVE MOUTHS 16] END ===================== */
