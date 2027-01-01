/* ===================== [TIME CAVES v1.12] =====================
   Eight caves, carved at the shore when a world is made (054k draws them as sea caves). Near one: a faint hum and
   thick fog. Walk in and the cave mouth shows itself in another time for six seconds: you stand where you stood,
   looking out, and only the time is different:
   - NOW (2026): in the game's history the island was colonised and is part of the United States by 2026, and it is
     both, the way Puerto Rico is: American roads (yellow centre lines, white lane lines, US crosswalks and signals on
     mast arms, utility poles, the traffic) with the signs in Spanish (PARE, CEDA, NO ESTACIONE; speed limits in mph,
     distances in km), in a Canary resort city (its buildings, plazas, palms and street life), after the reference
     photographs (Las Palmas, Puerto de la Cruz, Santa Cruz):
     ochre, beige, salmon and white slab towers striped with balcony bands, the twin grey towers with their
     vertical window strips and white crowns, the round tower ringed with balconies under a blue sign band,
     mid-rise blocks with rooftop tanks and dishes, hotels with blue pools, gold sand beaches (Saharan sand, shipped in since 1973) and breakwater,
     palm plazas, parking lots, street lamps, cars and the yellow bus moving, tourists with phones, a crane turning.
   - TWO MILLION YEARS AGO: the same ground with no people at all. Laurel forest and Canary pine were already
     on the older islands (Anderson et al. 2009, fossil floras of Gran Canaria); giant tortoises (Centrochelys)
     and giant lizards (Gallotia) lived there; a volcano smokes inland. No giant rats: genetic work puts their
     ancestors' arrival at about 650,000 years ago.
   - FAR FUTURE: the island has gone under. You tread water in open ocean; dolphins, a whale, shearwaters.
   Saves: optional field timeCaves112 (how many visions, of which kind). Old saves load unchanged.
   Hook for later parts: HH.run('timecave:vision', {era, cave}) when a vision starts. */
const TC112 = { cells: new Set(), mouth: new Set(), caves: [], err: '', fog: 0, rk: 0, vis: null, seen: 0, eras: { now: 0, past: 0, future: 0 }, hum: null, amb: null, lit: null, sbuf: null, dbuf: null, ov: null, cool: 0, verts: 0, built: 0, ms: {}, terr: [], solid: [] };
const TC_QA112 = (() => { try { return !!(window.__HH_TEST || /[?&]qa\b/.test(location.search)); } catch (_) { return false; } })();
function tcErr112(w, e) { TC112.err = w + ': ' + ((e && e.message) || e); try { logErr(TC112.err, 'timecaves112'); } catch (_) {} }

/* ---------- the caves ---------- */
const TC_D112 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const TC_N112 = 4, TC_STACKS112 = false, TC_SKY112 = false;
/* the towns, camps and villages founded later keep away from the caves (p118Site, tw3Site, nc3Site, bg9Site ask this) */
function tcKeepOut112(x, z, r) { try { return TC112.caves.some(c => Math.hypot(c.mx - x, c.mz - z) < (r || 45)); } catch (_) { return false; } }
const tcCell112 = (x, z, d, k, s) => { const [dx, dz] = TC_D112[d]; return dx ? [x + dx * k, z + s] : [x + s, z + dz * k]; };
function tcPlace112() {
  /* the landing, if it was chosen before the caves (the society can choose it at generation): no cave in sight of the ships */
  const dockAt = (() => { try { const S = typeof society72 === 'function' ? society72() : null; return S && S.dock72; } catch (_) { return null; } })(), nearDock = (x, z) => !!dockAt && Math.hypot(dockAt.x - x, dockAt.z - z) < 60;
  const caves = TC112.caves; caves.length = 0; TC112.diag = []; TC112.cells.clear(); TC112.mouth.clear();
  let sd = ((SEED | 0) * 2654435761 + 0x7c112) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const hA = (x, z) => (x < 0 || z < 0 || x >= SX || z >= SZ) ? 0 : terrainHeights[x + z * SX];
  /* the founding vale is levelled after the island is made (expandVale63 and the town), so no cave may sit in or near it */
  const sp = (typeof spawn !== 'undefined' && spawn && Number.isFinite(spawn.cx)) ? spawn : null;
  const inVale = (x, z) => sp && x > sp.cx - 38 && x < sp.cx + 40 && z > sp.cz - 33 && z < sp.cz + 40;
  /* hidden, as an easter egg should be (playtest: "so obvious and in the open"): at most four, only where the sea has cut into a
     real cliff, far from the town (its landing is within 90 m of the hall) and from each other; no rock stacks or knolls are raised
     for them any more, and a cave never goes into an open hillside */
  const N = TC_N112, hall = (typeof town !== 'undefined' && town.hall) ? [town.hall.cx, town.hall.cz] : sp ? [sp.cx, sp.cz] : [SX / 2, SZ / 2], far = (x, z) => Math.hypot(x - hall[0], z - hall[1]);
  /* sea caves first: a mouth on the shore, a beach or the surf in front of it, a cliff over the tunnel (the coastal caves of
     the islands: wave-cut arches in layered rock, a skylight where the roof has fallen in) */
  const ocean = new Uint8Array(SX * SZ); { const q = []; const add = (x, z) => { const i = x + z * SX; if (!ocean[i] && terrainHeights[i] <= SEA) { ocean[i] = 1; q.push(i); } };
    for (let x = 0; x < SX; x++) { add(x, 0); add(x, SZ - 1); } for (let z = 0; z < SZ; z++) { add(0, z); add(SX - 1, z); }
    while (q.length) { const i = q.pop(), x = i % SX, z = (i / SX) | 0; if (x > 0) add(x - 1, z); if (x < SX - 1) add(x + 1, z); if (z > 0) add(x, z - 1); if (z < SZ - 1) add(x, z + 1); } }
  TC112.ocean = ocean;
  const free = (x, z, d) => { for (let k = -4; k <= -1; k++) for (let s = -2; s <= 2; s++) { const [a, b] = tcCell112(x, z, d, k, s); if (!inB(a, 0, b)) return false; const h = hA(a, b), j = a + b * SX; if (lotAt[j] > 0 || roadT[j]) return false;
      for (let y = h + 1; y <= h + 3; y++) { const i = IDX(a, y, b), w = world[i]; if (psolid[i] || (w !== AIR && w !== WATER && w !== LEAVES && w !== LOG && B[w] && B[w].solid)) return false; } } return true; };
  for (const roof of [6, 5, 4]) { if (caves.length >= N) break; const cand = [];
    for (let z = 10; z < SZ - 10; z++) for (let x = 10; x < SX - 10; x++) { const g = hA(x, z); if (g < SEA + 1 || g > SEA + 3) continue;
      for (let d = 0; d < 4; d++) { let ok = false, sc = 0, n = 0;
        for (let k = -1; k >= -7 && !ok; k--) { const [a, b] = tcCell112(x, z, d, k, 0); if (inB(a, 0, b) && ocean[a + b * SX]) ok = true; }
        for (let k = -2; k <= -1 && ok; k++) for (let s = -1; s <= 1 && ok; s++) { const [a, b] = tcCell112(x, z, d, k, s); if (hA(a, b) > g) ok = false; }
        for (let s = -2; s <= 2 && ok; s++) { const [a, b] = tcCell112(x, z, d, 0, s); if (hA(a, b) < g) ok = false; }
        for (let k = 3; k <= 8 && ok; k++) for (let s = -2; s <= 2 && ok; s++) { const [a, b] = tcCell112(x, z, d, k, s), h = hA(a, b); if (h < g + (Math.abs(s) < 2 ? roof : roof - 1)) ok = false; sc += h - g; n++; }
        if (ok && !free(x, z, d)) ok = false;
        if (ok) { const [ex, ez] = tcCell112(x, z, d, 8, 0); if (inVale(x, z) || inVale(ex, ez) || far(x, z) < 85 || nearDock(x, z) || HH.herShore16?.near?.(x, z)) ok = false; }
        if (ok) cand.push({ x, z, d, g, len: 8, wide: true, sea: true, sc: sc / n + far(x, z) * .05 + R() * 2 }); } }
    cand.sort((a, b) => b.sc - a.sc); TC112.diag.push('sea' + roof + ':' + cand.length);
    for (const c of cand) { if (caves.length >= N) break; if (caves.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 60)) continue; caves.push(c); } }
  /* too few sea cliffs: a rock stack rises from the beach and the sea has cut its cave into it */
  if (TC_STACKS112) for (let z = 14; z < SZ - 14 && caves.length < 8; z += 2) for (let x = 14; x < SX - 14 && caves.length < 8; x += 2) { const g = hA(x, z); if (g < SEA + 1 || g > SEA + 2) continue;
    for (let d = 0; d < 4 && caves.length < 8; d++) { const [dx, dz] = TC_D112[d], cx = x + dx * 7, cz = z + dz * 7;
      if (caves.some(o => Math.hypot(o.x - x, o.z - z) < 30) || inVale(x, z) || inVale(cx, cz)) continue;
      let ok = false; for (let k = -1; k >= -6 && !ok; k--) { const [a, b] = tcCell112(x, z, d, k, 0); if (inB(a, 0, b) && ocean[a + b * SX]) ok = true; }
      if (!ok || !free(x, z, d)) continue;
      for (let j = -8; j <= 8 && ok; j++) for (let i = -8; i <= 8 && ok; i++) { const xx = cx + i, zz = cz + j; if (!inB(xx, 0, zz)) { ok = false; break; } if (Math.hypot(i, j) > 7.5) continue; const h = hA(xx, zz);
        if (h > g + 6 || lotAt[xx + zz * SX] > 0 || roadT[xx + zz * SX]) ok = false;
        for (let y = h + 1; y <= h + 12 && ok; y++) { const ii = IDX(xx, y, zz), w = world[ii]; if (psolid[ii] || treeTrunkCells.has(ii) || (w !== AIR && w !== WATER && w !== LEAVES && B[w] && B[w].solid)) ok = false; } }
      if (!ok) continue;
      const RR = 7.5, H = 9 + Math.floor(R() * 3);
      for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const xx = cx + i, zz = cz + j, r = Math.hypot(i, j) / RR; if (r >= 1) continue;
        const nh = g + Math.round(H * Math.pow(1 - Math.pow(r, 4), .5) + (tcHash112(xx, zz, 7) - .5) * 1.2); const h0 = hA(xx, zz); if (nh <= h0) continue;
        for (let y = h0 + 1; y <= nh; y++) world[IDX(xx, y, zz)] = y === nh ? GRASS : STONE;
        terrainHeights[xx + zz * SX] = nh; try { recalcCol(xx, zz); } catch (_) {} }
      caves.push({ x, z, d, g, len: 7, wide: true, sea: true, stack: true }); } }
  /* the deepest, highest-roofed caves first; gentler hillsides only if the island has too few cliffs */
  const tiers = [{ len: 8, roof: 5, side: 2, tol: 2, minD: 40 }, { len: 7, roof: 4, side: 1, tol: 2, minD: 30 }, { len: 6, roof: 4, side: 1, tol: 3, minD: 20 }, { len: 5, roof: 4, side: 1, tol: 3, minD: 12 }];
  for (const T of tiers) { if (caves.length >= 1) break; const cand = []; /* only on an island with no sea cliff at all: one cave, in the steepest hillside */
    for (let z = 10; z < SZ - 10; z += 2) for (let x = 10; x < SX - 10; x += 2) {
      const g = hA(x, z); if (g <= SEA + 1 || g > SY - 12) continue;
      for (let d = 0; d < 4; d++) {
        let ok = true, roof = 0, n = 0;
        for (let s = -1; s <= 1 && ok; s++) { const [a, b] = tcCell112(x, z, d, 0, s), h = hA(a, b); if (h < g || h > g + T.tol) ok = false; }
        for (let k = -3; k <= -1 && ok; k++) { const [a, b] = tcCell112(x, z, d, k, 0), h = hA(a, b); if (h > g + 1 || h <= SEA) ok = false; }
        for (let k = 3; k <= T.len && ok; k++) for (let s = -T.side; s <= T.side && ok; s++) { const [a, b] = tcCell112(x, z, d, k, s), h = hA(a, b); if (h < g + T.roof) ok = false; roof += h - g; n++; }
        /* nothing built in front of the mouth (walls, props); trees there are felled once the cave is chosen */
        for (let k = -4; k <= -1 && ok; k++) for (let s = -1; s <= 1 && ok; s++) { const [a, b] = tcCell112(x, z, d, k, s), h = hA(a, b); if (lotAt[a + b * SX] > 0) ok = false;
          for (let y = h + 1; y <= h + 3 && ok; y++) { const i = IDX(a, y, b), w = world[i]; if (psolid[i] || (w !== AIR && w !== LEAVES && w !== LOG && B[w] && B[w].solid)) ok = false; } }
        if (ok) { const [ex, ez] = tcCell112(x, z, d, T.len, 0); if (inVale(x, z) || inVale(ex, ez)) ok = false; }
        if (ok) cand.push({ x, z, d, g, len: T.len, wide: T.side >= 2, sc: roof / n + R() * 3 });
      }
    }
    cand.sort((a, b) => b.sc - a.sc); TC112.diag.push('tier' + T.len + ':' + cand.length);
    for (const c of cand) { if (caves.length >= 1) break; if (far(c.x, c.z) < 60) continue; caves.push(c); } }
  /* still short (a flat island): raise a small basalt knoll on open, level ground and cut the cave into its face */
  if (TC_STACKS112) for (let z = 14; z < SZ - 14 && caves.length < 8; z += 3) for (let x = 14; x < SX - 14 && caves.length < 8; x += 3) {
    const g = hA(x, z); if (g <= SEA + 2 || g > SY - 16) continue; const d = Math.floor(R() * 4), [dx, dz] = TC_D112[d], cx = x + dx * 6, cz = z + dz * 6;
    if (caves.some(o => Math.hypot(o.x - x, o.z - z) < 34) || inVale(x, z) || inVale(cx, cz)) continue;
    /* open, roughly level ground: grass, flowers and leaves may be buried, but no trunk, wall or anything built */
    let ok = true; for (let j = -8; j <= 8 && ok; j++) for (let i = -8; i <= 8 && ok; i++) {
      const xx = cx + i, zz = cz + j; if (!inB(xx, 0, zz)) { ok = false; break; } const h = hA(xx, zz); if (Math.abs(h - g) > 2 || h <= SEA) ok = false;
      if (lotAt[xx + zz * SX] > 0 || roadT[xx + zz * SX]) ok = false;
      for (let y = h + 1; y <= h + 11 && ok; y++) { const w = world[IDX(xx, y, zz)]; if (w !== AIR && w !== LEAVES && (B[w] && B[w].solid) || treeTrunkCells.has(IDX(xx, y, zz))) ok = false; } }
    for (let k = -3; k <= -1 && ok; k++) { const h = hA(x + dx * k, z + dz * k); if (h > g + 1 || h <= SEA) ok = false; }
    if (!ok) { TC112.diag.k = (TC112.diag.k || 0) + 1; continue; }
    const RR = 7.5, H = 8 + Math.floor(R() * 3);
    for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const xx = cx + i, zz = cz + j, r = Math.hypot(i, j) / RR; if (r >= 1) continue;
      const nh = g + Math.round(H * Math.pow(1 - r * r, .8) + (tcHash112(xx, zz, 7) - .5) * 1.4); const h0 = hA(xx, zz); if (nh <= h0) continue;
      for (let y = h0 + 1; y <= nh; y++) world[IDX(xx, y, zz)] = y === nh && r > .55 ? GRASS : STONE;
      terrainHeights[xx + zz * SX] = nh; try { recalcCol(xx, zz); } catch (_) {} }
    caves.push({ x, z, d, g, len: 6, wide: false, knoll: true }); }
  caves.forEach(c => { const pts = [tcCell112(c.x, c.z, c.d, -1, -2), tcCell112(c.x, c.z, c.d, c.len + 1, 2)]; tcFell112(Math.min(pts[0][0], pts[1][0]), Math.min(pts[0][1], pts[1][1]), Math.max(pts[0][0], pts[1][0]) + 1, Math.max(pts[0][1], pts[1][1]) + 1, c.g + 5); const q = [tcCell112(c.x, c.z, c.d, -4, -2), tcCell112(c.x, c.z, c.d, 0, 2)]; /* playtest: a palm stood in the mouth itself */ tcFell112(Math.min(q[0][0], q[1][0]), Math.min(q[0][1], q[1][1]), Math.max(q[0][0], q[1][0]) + 1, Math.max(q[0][1], q[1][1]) + 1, c.g + 5); });
  caves.forEach((c, i) => { tcCarve112(c); const [dx, dz] = TC_D112[c.d]; Object.assign(c, { id: i, dx, dz, mx: c.x + .5, mz: c.z + .5, yaw: Math.atan2(dx, dz), armed: true }); });
}
/* fell the trees rooted in a box below a height (the approach and the tunnel; trees up on the hill above stay) */
function tcFell112(x0, z0, x1, z1, below) {
  for (let k = treeCanopies.length - 1; k >= 0; k--) { const t = treeCanopies[k]; if (t.x < x0 || t.x > x1 || t.z < z0 || t.z > z1 || t.y >= below) continue; const tx = Math.floor(t.x), tz = Math.floor(t.z);
    for (let y = Math.max(1, t.y + 1); y <= Math.min(SY - 1, t.y + t.h + 4); y++) for (let z = tz - 2; z <= tz + 2; z++) for (let x = tx - 2; x <= tx + 2; x++) { if (!inB(x, y, z)) continue; const i = IDX(x, y, z), b = world[i];
      if (b === LOG && x === tx && z === tz) { world[i] = AIR; treeTrunkCells.delete(i); } else if (b === LEAVES && !treeCanopies.some((o, j) => j !== k && Math.abs(Math.floor(o.x) - x) <= 2 && Math.abs(Math.floor(o.z) - z) <= 2)) world[i] = AIR; }
    for (let z = tz - 2; z <= tz + 2; z++) for (let x = tx - 2; x <= tx + 2; x++) if (inB(x, 0, z)) try { recalcCol(x, z); } catch (_) {}
    treeCanopies.splice(k, 1); }
}
function tcCarve112(c) {
  const { x, z, d, g, len, wide } = c;
  if (c.sea) { tcCarveSea112(c); return; }
  for (let k = 0; k <= len; k++) { const w = wide && k >= len - 3 ? 2 : 1;
    for (let s = -w; s <= w; s++) { const [a, b] = tcCell112(x, z, d, k, s); if (!inB(a, 0, b)) continue;
      const h0 = terrainHeights[a + b * SX], top = h0 >= g + 5 && k >= 3 ? g + 4 : g + 3;   /* a taller chamber only under a thick roof */
      for (let y = g + 1; y <= top; y++) world[IDX(a, y, b)] = AIR;
      const open = h0 <= top; TC112.cells.add(a + b * SX);
      if (open) { terrainHeights[a + b * SX] = g; TC112.mouth.add(a + b * SX); }
      world[IDX(a, g, b)] = open && k <= 1 ? GRASS : k > 2 ? STONE : DIRT;
      try { recalcCol(a, b); } catch (_) {} } }
}
/* a sea cave: an arch at the shore, five wide and five high in the middle; a narrower gallery; a round chamber at the back under
   a skylight where the roof has fallen through; a sand floor the tide has laid, and a gully the surf runs up into */
function tcCarveSea112(c) {
  const { x, z, d, g, len } = c, mouth = [0, 2, 3, 2, 0], arch = [3, 4, 5, 4, 3], gal = [0, 3, 4, 3, 0], ch = len - 3; /* a low crack of a mouth, three wide, that opens out inside */
  const sk = []; c.sky = null;
  for (let k = 0; k <= len; k++) for (let s = -2; s <= 2; s++) {
    const prof = k <= 1 ? mouth : k >= ch ? arch : gal, up = prof[s + 2]; if (!up) continue;
    const [a, b] = tcCell112(x, z, d, k, s); if (!inB(a, 0, b)) continue; const j = a + b * SX, h0 = terrainHeights[j];
    /* keep two blocks of roof where the cliff allows (playtest: a one-block roof was smoothed away to a hole in the grass above): where the cliff is thin the arch is lower */
    /* the mouth needs two blocks of roof over two of headroom; where the cliff is lower than that it is a cleft open to the sky */
    const top = k <= 1 ? (h0 - g < 4 ? h0 : Math.min(g + up, h0 - 2)) : Math.min(g + up, Math.max(g + 2, h0 - 2));
    for (let y = g + 1; y <= top; y++) world[IDX(a, y, b)] = AIR;
    TC112.cells.add(j); if (h0 <= top) { terrainHeights[j] = g; TC112.mouth.add(j); }
    world[IDX(a, g, b)] = SAND; if (world[IDX(a, g - 1, b)] === AIR) world[IDX(a, g - 1, b)] = STONE;
    if (k === len - 1 && Math.abs(s) <= 1 && s >= 0) sk.push([a, b, top]);
    try { recalcCol(a, b); } catch (_) {} }
  /* playtest (controller): one mouth stood two blocks over a pool of sea water and could not be climbed into. In front of every
     mouth the sand is banked into a shelf that steps down a block at a time, so the mouth can be walked up to from the shore */
  for (let k = -1; k >= -4; k--) for (let s = -1; s <= 1; s++) { const [a, b] = tcCell112(x, z, d, k, s); if (!inB(a, 0, b)) continue; const j = a + b * SX, want = g + 1 + k;
    if (want <= SEA - 1 || terrainHeights[j] >= want) continue; for (let y = Math.max(1, terrainHeights[j] + 1); y <= want; y++) world[IDX(a, y, b)] = SAND;
    terrainHeights[j] = want; TC112.mouth.add(j); try { recalcCol(a, b); } catch (_) {} }
  /* the skylight: where the roof is thin enough, it has fallen in; open to the sky */
  const thin = TC_SKY112 && sk.length && sk.every(([a, b, top]) => terrainHeights[a + b * SX] - top <= 7); /* no hole in the cliff top: it gave the cave away from above */
  if (thin) { for (const [a, b, top] of sk) { const j = a + b * SX, h0 = terrainHeights[j]; for (let y = top + 1; y <= h0; y++) world[IDX(a, y, b)] = AIR; terrainHeights[j] = g; TC112.mouth.add(j); try { recalcCol(a, b); } catch (_) {} }
    const [a0, b0] = sk[0], [a1, b1] = sk[sk.length - 1]; c.sky = { x: (a0 + a1) / 2 + .5, z: (b0 + b1) / 2 + .5, y0: Math.max(...sk.map(q => q[2])) + 1, y1: Math.max(...sk.map(([a, b]) => c.g)) }; }
  /* the gully: sea water runs up the beach and under the arch on one side, level with the sea */
  if (TC_SKY112 && g <= SEA + 2 && TC112.ocean) { const side = (tcHash112(x, z, 31) < .5 ? -1 : 1) * 2; let met = false;
    for (let k = 1; k >= -8 && !met; k--) { const [a, b] = tcCell112(x, z, d, k, side); if (!inB(a, 0, b)) break; const j = a + b * SX; if (TC112.ocean[j]) { met = true; break; }
      if (terrainHeights[j] > g) break;
      for (let y = SEA + 1; y <= g + 3; y++) if (world[IDX(a, y, b)] !== AIR && y > SEA) world[IDX(a, y, b)] = y <= SEA ? WATER : AIR;
      world[IDX(a, SEA, b)] = WATER; world[IDX(a, SEA - 1, b)] = SAND; terrainHeights[j] = SEA - 1; if (k >= 0) TC112.mouth.add(j); TC112.cells.add(j); try { recalcCol(a, b); } catch (_) {} }
    c.gully = met ? side : 0; } else c.gully = 0; /* no channel cut beside the mouth: it widened the opening again */
}
/* the walked ground is a smooth sheet over the heightmap (terrainPatch111); in a tunnel the heightmap is the roof, so inside a cave
   the body stands on the blocks instead, and the open mouth is drawn as blocks, not as a ramp blended up into the roof */
{ const old = terrainPatch111; terrainPatch111 = function (x, z) { if (TC112.cells.size && TC112.cells.has(x + z * SX)) return null; return old(x, z); }; }
{ const old = natCol; natCol = function (x, z) { if (TC112.mouth.size && x >= 0 && z >= 0 && x < SX && z < SZ && TC112.mouth.has(x + z * SX)) return false; return old(x, z); }; }
/* the island as it was made, before anyone built on it: taken when generation ends, or just before the first man-made
   features are laid at generation (the dry-stone walls, terraces and quay of [PARKOUR v119]); the caves are carved into it too.
   Every start, a loaded save included, makes the island from its seed first, so this is always the untouched island. */
function tcSnap112() { TC112.snap = { w: world.slice(), th: terrainHeights.slice(), seed: SEED }; }
if (typeof pkw119Build === 'function') { const old = pkw119Build; pkw119Build = function () { try { if (!TC112.snap) tcSnap112(); } catch (_) {} return old.apply(this, arguments); }; }
{ const old = generate; generate = function () { TC112.snap = null; const r = old.apply(this, arguments);
    let W1 = null, H1 = null; try { if (!TC112.snap) tcSnap112(); W1 = world.slice(); H1 = terrainHeights.slice(); } catch (_) { TC112.snap = null; }
    try { tcPlace112(); } catch (e) { tcErr112('place', e); TC112.caves.length = 0; }
    try { const S0 = TC112.snap; if (S0 && W1) { for (let i = 0; i < world.length; i++) if (world[i] !== W1[i]) S0.w[i] = world[i]; for (let i = 0; i < H1.length; i++) if (terrainHeights[i] !== H1[i]) S0.th[i] = terrainHeights[i]; } } catch (_) { TC112.snap = null; }
    return r; }; }

/* where the player is against a cave: distance to the tunnel line, depth inside, side offset */
function tcRel112(c, x, z) { const ox = x - c.mx, oz = z - c.mz, t = ox * c.dx + oz * c.dz, s = ox * c.dz - oz * c.dx; const tc = Math.max(0, Math.min(c.len || 8, t)); return { t, s, d: Math.hypot(t - tc, s) }; }
function tcNearest112() { let best = null, bd = 1e9; for (const c of TC112.caves) { if (c.closed) continue; const r = tcRel112(c, P.x, P.z); if (r.d < bd) { bd = r.d; best = { c, r }; } } return best; }

/* ---------- fog and hum ---------- */
function tcFogTarget112() { if (!TC112.caves.length || bmOn || IN.on) return 0; const n = tcNearest112(); if (!n) return 0; const dy = Math.abs(P.y - n.c.g - 1); return (1 - smooth(3, 13, n.r.d)) * (1 - smooth(6, 14, dy)); }
{ const old = setFogU; setFogU = function (p, near, far, col) { const k = TC112.rk; if (k > .01) { const day = skyDay(), g = .2 + .62 * day, fc = [g * .96, g * .98, g]; near = near * (1 - .9 * k) + .5 * k; far = far * (1 - k) + 15 * k; col = [col[0] + (fc[0] - col[0]) * k, col[1] + (fc[1] - col[1]) * k, col[2] + (fc[2] - col[2]) * k]; } return old.call(this, p, near, far, col); }; }
{ const old = skyState; skyState = function () { const s = old.apply(this, arguments); const k = TC112.rk; if (k > .01 && s) { const day = skyDay(), g = .2 + .62 * day, m = (a) => a ? [a[0] + (g * .96 - a[0]) * k, a[1] + (g * .98 - a[1]) * k, a[2] + (g - a[2]) * k] : a; return Object.assign({}, s, { top: m(s.top), hor: m(s.hor) }); } return s; }; }
function tcHum112(k, swell) {
  if (!AC || !master) return; let H = TC112.hum;
  if (!H) { try { H = TC112.hum = { g: AC.createGain() }; H.g.gain.value = 0; H.g.dry16 = true; H.g.connect(master);
    for (const [f, ty, v] of [[55, 'sine', .55], [82.6, 'sine', .32], [110.4, 'triangle', .12], [164.9, 'sine', .05]]) { const o = AC.createOscillator(), gg = AC.createGain(); o.type = ty; o.frequency.value = f; gg.gain.value = v; o.connect(gg); gg.connect(H.g); o.start(); }
    const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = .13; lg.gain.value = .25; l.connect(lg); lg.connect(H.g.gain); l.start(); } catch (e) { tcErr112('hum', e); return; } }
  const want = S.volume > 0 ? Math.min(.16, .045 * k + (swell || 0)) : 0; try { H.g.gain.setTargetAtTime(want, AC.currentTime, .4); } catch (_) {}
}
/* a soft bed of sound for each vision, from the game's own noise buffer */
function tcAmb112(era) {
  if (!AC || !master || !noiseBuffer) return; tcAmbStop112();
  try { const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), t = AC.currentTime; src.buffer = noiseBuffer; src.loop = true;
    if (era === 'now') { f.type = 'lowpass'; f.frequency.value = 520; } else if (era === 'future') { f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .6; } else { f.type = 'highpass'; f.frequency.value = 1800; }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(era === 'past' ? .05 : .11, t + .8); src.connect(f); f.connect(g); g.connect(master); src.start();
    let lfo = null; if (era === 'future') { lfo = AC.createOscillator(); const lg = AC.createGain(); lfo.frequency.value = .16; lg.gain.value = .06; lfo.connect(lg); lg.connect(g.gain); lfo.start(); }
    TC112.amb = { src, g, lfo }; } catch (e) { tcErr112('amb', e); }
}
function tcAmbStop112() { const A = TC112.amb; if (!A) return; TC112.amb = null; try { const t = AC.currentTime; A.g.gain.cancelScheduledValues(t); A.g.gain.setTargetAtTime(0, t, .15); A.src.stop(t + .8); if (A.lfo) A.lfo.stop(t + .8); } catch (_) {} }

/* ---------- mesh building: position, normal, colour, e (e<0 sways, e>=1 a window that may light at night) ---------- */
function tcMB112() {
  const V = [];
  const M = { V,
    /* sun: the vision's own sun baked into each face (lit side warm and bright, far side cool and dark, undersides dark);
       vg: a building's height shading, darker at the foot where light is boxed in, and a deeper shadow in the first metres */
    sun: null, vg: null, sky: [.55, .68, .82],   /* sun = [x, strength, z] */
    tri(a, b, c, col, e, n) { if (!n) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; n = [nx / l, ny / l, nz / l]; if (n[1] < 0) n = [-n[0], -n[1], -n[2]]; }
      const cs = Array.isArray(col[0]) ? col : null; let ks = 1, kc = 0;
      if (M.sun) { if (n[1] < -.5) ks = .58; else if (Math.abs(n[1]) < .6) { const d = n[0] * M.sun[0] + n[2] * M.sun[2]; ks = d > 0 ? 1 + d * .2 * M.sun[1] : 1 + d * .3 * M.sun[1]; kc = d * .05 * M.sun[1]; } }
      const vg = M.vg; let i = 0;
      for (const p of [a, b, c]) { const cc = cs ? cs[i++] : col; let k = ks;
        if (vg) { const t = Math.max(0, Math.min(1, (p[1] - vg[0]) / (vg[1] - vg[0]))), f = (p[1] - vg[0]) / 2.6; k *= vg[2] + (vg[3] - vg[2]) * t; if (f < 1) k *= .6 + .4 * Math.max(0, f); }
        V.push(p[0], p[1], p[2], n[0], n[1], n[2], cc[0] * k + kc, cc[1] * k + kc * .5, cc[2] * k - kc * .4, e || 0); } },
    quad(a, b, c, d, col, e, n) { if (Array.isArray(col[0])) { M.tri(a, b, c, [col[0], col[1], col[2]], e, n); M.tri(a, c, d, [col[0], col[2], col[3]], e, n); } else { M.tri(a, b, c, col, e, n); M.tri(a, c, d, col, e, n); } },
    /* glass: the sky caught in the top of each pane, darker toward the sill */
    refl(col) { const b = [col[0] * .72, col[1] * .74, col[2] * .78], t = tcMix112(col, M.sky, .5); return [b, b, t, t]; },
    /* a soft shadow strip: dark at the top edge, fading into what is below */
    shade(col, k) { const t = [col[0] * k, col[1] * k, col[2] * k]; return [col, col, t, t]; },
    /* an axis box; faces carry their own normals so the sun falls right */
    box(x0, y0, z0, x1, y1, z1, col, e, noTop, under) { const sh = (k) => [col[0] * k, col[1] * k, col[2] * k];
      if (!noTop) M.quad([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], col, e, [0, 1, 0]);
      if (under) M.quad([x0, y0, z0], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0], Array.isArray(under) ? under : sh(.8), e, [0, -1, 0]);
      M.quad([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], sh(.94), e, [0, 0, -1]); M.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], sh(.94), e, [0, 0, 1]);
      M.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], sh(.88), e, [-1, 0, 0]); M.quad([x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0], sh(.88), e, [1, 0, 0]); },
    /* a face panel standing just off a wall: axis 'x' faces run along x (normal +-z), 'z' along z */
    panel(axis, at, n, u0, u1, y0, y1, col, e) { if (axis === 'x') M.quad([u0, y0, at], [u1, y0, at], [u1, y1, at], [u0, y1, at], col, e, [0, 0, n]); else M.quad([at, y0, u0], [at, y0, u1], [at, y1, u1], [at, y1, u0], col, e, [n, 0, 0]); },
    cyl(cx, cz, y0, y1, r, n, col, e, r2, noTop) { r2 = r2 === undefined ? r : r2; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, m = (a + b) / 2, nn = [Math.cos(m), 0, Math.sin(m)];
        M.quad([cx + Math.cos(a) * r, y0, cz + Math.sin(a) * r], [cx + Math.cos(b) * r, y0, cz + Math.sin(b) * r], [cx + Math.cos(b) * r2, y1, cz + Math.sin(b) * r2], [cx + Math.cos(a) * r2, y1, cz + Math.sin(a) * r2], col, e, nn);
        if (!noTop && r2 > .01) M.tri([cx, y1, cz], [cx + Math.cos(a) * r2, y1, cz + Math.sin(a) * r2], [cx + Math.cos(b) * r2, y1, cz + Math.sin(b) * r2], col, e, [0, 1, 0]); } },
    /* a flat annulus slab, for the round tower's balcony rings */
    ring(cx, cz, y0, y1, ri, ro, n, col, e, under) { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), m = (a + b) / 2, nn = [Math.cos(m), 0, Math.sin(m)];
        M.quad([cx + ca * ri, y1, cz + sa * ri], [cx + ca * ro, y1, cz + sa * ro], [cx + cb * ro, y1, cz + sb * ro], [cx + cb * ri, y1, cz + sb * ri], col, e, [0, 1, 0]);
        M.quad([cx + ca * ro, y0, cz + sa * ro], [cx + cb * ro, y0, cz + sb * ro], [cx + cb * ro, y1, cz + sb * ro], [cx + ca * ro, y1, cz + sa * ro], [col[0] * .9, col[1] * .9, col[2] * .9], e, nn);
        if (under) M.quad([cx + ca * ri, y0, cz + sa * ri], [cx + cb * ri, y0, cz + sb * ri], [cx + cb * ro, y0, cz + sb * ro], [cx + ca * ro, y0, cz + sa * ro], [col[0] * .8, col[1] * .8, col[2] * .8], e, [0, -1, 0]); } },
    /* a rounded lump: canopies, shells, smoke */
    blob(cx, cy, cz, rx, ry, rz, col, e, n) { n = n || 6; const ring = (y, s) => { const o = []; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; o.push([cx + Math.cos(a) * rx * s, cy + y * ry, cz + Math.sin(a) * rz * s]); } return o; };
      const lo = ring(-.55, .8), mid = ring(.05, 1), hi = ring(.6, .72), top = [cx, cy + ry, cz], bot = [cx, cy - ry * .85, cz], lt = [col[0] * 1.1, col[1] * 1.1, col[2] * 1.06], dk = [col[0] * .78, col[1] * .78, col[2] * .78];
      for (let i = 0; i < n; i++) { const k = (i + 1) % n; M.quad(lo[i], lo[k], mid[k], mid[i], dk, e); M.quad(mid[i], mid[k], hi[k], hi[i], col, e); M.tri(hi[i], hi[k], top, lt, e); M.tri(lo[i], lo[k], bot, dk, e); } } };
  return M;
}

/* ---------- the ground as it was or will be: the island's own natural shape, with nothing anyone built ---------- */
function tcH112(x, z) { if (x < 1 || z < 1 || x >= SX - 2 || z >= SZ - 2) return SEA - 6; const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0, G = TC112.hg, h = G ? (a, b) => G[a + b * (SX + 1)] : (a, b) => terrainHeights[a + b * SX] + 1;
  return (h(x0, z0) * (1 - fx) + h(x0 + 1, z0) * fx) * (1 - fz) + (h(x0, z0 + 1) * (1 - fx) + h(x0 + 1, z0 + 1) * fx) * fz; }
const tcSlope112 = (x, z) => Math.hypot(tcH112(x + 1, z) - tcH112(x - 1, z), tcH112(x, z + 1) - tcH112(x, z - 1)) / 2;
function tcGround112(M, cx, cz, R, st, colAt) { const sun = M.sun; M.sun = null;   /* the ground takes the shader's own light; a baked sun stripes the steep facets */
  const x0 = Math.floor((cx - R) / st) * st, z0 = Math.floor((cz - R) / st) * st, N = Math.ceil(2 * R / st);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const xa = x0 + i * st, za = z0 + j * st, xb = xa + st, zb = za + st;
    if (Math.hypot(xa + st / 2 - cx, za + st / 2 - cz) > R) continue;
    const ha = tcH112(xa, za), hb = tcH112(xb, za), hc = tcH112(xb, zb), hd = tcH112(xa, zb); if (Math.max(ha, hb, hc, hd) < SEA - .5) continue;
    const col = colAt(xa + st / 2, za + st / 2, (ha + hb + hc + hd) / 4, Math.max(Math.abs(ha - hc), Math.abs(hb - hd)) / st);
    M.quad([xa, ha, za], [xb, hb, za], [xb, hc, zb], [xa, hd, zb], col, 0); }
  /* the sea, out to the horizon */
  tcSea112(M, cx, cz, SEA + .88, [.06, .27, .4], 1800); M.sun = sun;
}
const tcHash112 = (a, b, c) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const tcMix112 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const tcJit112 = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

/* ---------- NOW: the city, from the reference photographs ---------- */
const TC_PAL112 = {
  ochre: { body: [.8, .58, .3], band: [.9, .78, .55], rail: [.95, .93, .88], glass: [.16, .2, .27] },
  beige: { body: [.86, .78, .6], band: [.94, .9, .8], rail: [.97, .96, .92], glass: [.18, .22, .28] },
  white: { body: [.9, .9, .88], band: [.97, .97, .95], rail: [.62, .66, .7], glass: [.2, .24, .3] },
  salmon: { body: [.86, .56, .44], band: [.95, .86, .78], rail: [.96, .95, .92], glass: [.18, .2, .26] },
  red: { body: [.62, .24, .2], band: [.86, .8, .74], rail: [.94, .93, .9], glass: [.16, .18, .22] },
  cream: { body: [.92, .86, .7], band: [.97, .95, .88], rail: [.9, .9, .88], glass: [.2, .22, .28] },
  yellow: { body: [.9, .76, .38], band: [.96, .92, .8], rail: [.95, .94, .9], glass: [.18, .2, .26] },
  terra: { body: [.76, .46, .3], band: [.9, .8, .68], rail: [.93, .9, .86], glass: [.16, .18, .24] } };
const TC_CARCOL112 = [[.92, .92, .9], [.75, .77, .8], [.12, .12, .14], [.7, .12, .1], [.15, .25, .55], [.88, .88, .86], [.4, .42, .45], [.85, .8, .7]];
function tcWin112(r) { return 2 + Math.floor(r * 250); }
/* a slab tower (photo 2): stacked balcony bands on the long faces, punched windows on the ends, rooftop clutter */
function tcSlab112(M, x0, z0, x1, z1, yb, floors, P_, R, detail) {
  const FH = 3, GF = 4.4, yt = yb + GF + floors * FH, alongX = (x1 - x0) >= (z1 - z0); M.vg = [yb, yt, .78, 1.04];
  M.box(x0, yb - 2, z0, x1, yt, z1, P_.body);
  /* ground floor: shop glass, a sign band, awnings */
  const sg = [[.72, .1, .1], [.1, .3, .6], [.15, .45, .25], [.85, .55, .1]][Math.floor(R() * 4)];
  for (const [ax, at, n, u0, u1] of [['x', z0 - .02, -1, x0, x1], ['x', z1 + .02, 1, x0, x1], ['z', x0 - .02, -1, z0, z1], ['z', x1 + .02, 1, z0, z1]]) {
    const SG = [.14, .2, .24], we = tcWin112(R()), rf = M.refl(SG), gAt = y => tcMix112(rf[0], rf[2], clamp((y - yb - .3) / 2.8, 0, 1));
    M.panel(ax, at, n, u0 + .4, u1 - .4, yb + .3, yb + 3.1, rf, we);
    /* the shopfront frame: a dark kick plate, a transom bar, mullions, and a door with a push bar */
    const FR = [.2, .2, .21], fo = at + n * .025; M.panel(ax, fo, n, u0 + .4, u1 - .4, yb + .3, yb + .58, [.16, .16, .17]); M.panel(ax, fo, n, u0 + .4, u1 - .4, yb + 2.5, yb + 2.6, FR);
    const nm = Math.max(2, Math.round((u1 - u0 - .8) / 1.9)), dw = (u1 - u0 - .8) / nm, door = Math.floor(R() * nm);
    for (let k = 0; k <= nm; k++) { const u = u0 + .4 + k * dw; M.panel(ax, fo, n, u - .05, u + .05, yb + .3, yb + 3.1, FR); }
    { const da = u0 + .4 + door * dw + .12, db = da + dw - .24; M.panel(ax, fo + n * .005, n, da, db, yb + .3, yb + 2.45, tcMix112(SG, [0, 0, 0], .35), we);
      M.panel(ax, fo + n * .012, n, da + .15, db - .15, yb + 1.12, yb + 1.18, [.75, .76, .78]); M.panel(ax, fo + n * .012, n, (da + db) / 2 - .03, (da + db) / 2 + .03, yb + .3, yb + 2.45, FR); }
    M.panel(ax, at + n * .02, n, u0 + .3, u1 - .3, yb + 3.2, yb + 4.1, sg);
    M.panel(ax, at + n * .021, n, u0 + .3, u1 - .3, yb + 3.2, yb + 3.32, tcJit112(sg, .55));                              /* the sign's lower edge */
    if (detail) for (let u = u0 + 1.2; u < u1 - 2.4; u += 2.2 + R() * 2) if (R() < .5) M.panel(ax, at + n * .04, n, u, u + 1.6, yb + 3.4, yb + 3.9, [.97, .97, .95]);
    /* awnings over some shopfronts, striped, throwing a shadow on the glass */
    if (detail) for (let u = u0 + 1; u < u1 - 3; u += 3.4 + R() * 3) if (R() < .45) { const ac = [[.85, .2, .15], [.15, .45, .3], [.2, .3, .6], [.9, .7, .2]][Math.floor(R() * 4)], o = at + n * 1.3;
      for (let k = 0; k < 6; k++) { const ua = u + k * .4, ub = ua + .4, cc = k % 2 ? [.96, .95, .92] : ac;
        if (ax === 'x') M.quad([ua, yb + 3.05, at], [ub, yb + 3.05, at], [ub, yb + 2.45, o], [ua, yb + 2.45, o], cc, 0, [0, .9, n * .45]); else M.quad([at, yb + 3.05, ua], [at, yb + 3.05, ub], [o, yb + 2.45, ub], [o, yb + 2.45, ua], cc, 0, [n * .45, .9, 0]);
        M.panel(ax, o, n, ua, ub, yb + 2.18, yb + 2.45, tcJit112(cc, .92)); }                                              /* the hanging valance */
      for (const ue of [u, u + 2.4]) { const sd = ue === u ? -1 : 1, cc = tcJit112(ac, .8);                                   /* the side cheeks */
        if (ax === 'x') M.tri([ue, yb + 3.05, at], [ue, yb + 2.45, o], [ue, yb + 2.18, o], cc, 0, [sd, 0, 0]); else M.tri([at, yb + 3.05, ue], [o, yb + 2.45, ue], [o, yb + 2.18, ue], cc, 0, [0, 0, sd]); }
      /* its shadow on the glass: soft, darkest under the awning, fading into the glass */
      const y0 = yb + 2.05, y1 = yb + 3.05, sb = gAt(y0), st = gAt(y1).map(c => c * .42); M.panel(ax, at + n * .03, n, u, u + 2.4, y0, y1, [sb, sb, st, st], we); } }
  for (let f = 0; f < floors; f++) { const y = yb + GF + f * FH;
    if (alongX) { for (const [zf, n] of [[z0, -1], [z1, 1]]) { const zo = zf + n * 1.1;
        M.box(x0 + .2, y - .05, Math.min(zf, zo), x1 - .2, y + .2, Math.max(zf, zo), P_.band, 0, false, true);                  /* the balcony slab: the light line, dark beneath */
        if (detail) { M.panel('x', zf + n * .03, n, x0 + .3, x1 - .3, y + .2, y + 2.95, M.shade(tcJit112(P_.glass, .8), .45), 0);     /* the recessed wall behind, in the slab's shadow */
          for (let u = x0 + .4; u < x1 - 1; u += 1.9) { M.panel('x', zf + n * .05, n, u, u + 1.6, y + .4, y + 2.5, M.refl(tcJit112(P_.glass, .9 + R() * .25)), tcWin112(R()));
            M.panel('x', zf + n * .06, n, u, u + .07, y + .4, y + 2.5, P_.rail); M.panel('x', zf + n * .06, n, u + .78, u + .84, y + .4, y + 2.5, P_.rail); M.panel('x', zf + n * .06, n, u, u + 1.6, y + 2.43, y + 2.5, P_.rail); }
          M.panel('x', zf + n * .07, n, x0 + .3, x1 - .3, y + 2.5, y + 2.95, M.shade(tcJit112(P_.body, .7), .4));            /* the shadow line under the slab above */
          M.panel('x', zo, n, x0 + .2, x1 - .2, y + .2, y + 1.15, M.shade(P_.rail, .86));                                    /* the railing: the second line */
          M.box(x0 + .2, y + 1.15, Math.min(zo, zo - n * .08), x1 - .2, y + 1.22, Math.max(zo, zo - n * .08), P_.band);
          for (let u = x0 + 3.5; u < x1 - 1; u += 3.8) M.box(u, y + .2, Math.min(zf, zo), u + .16, y + FH - .05, Math.max(zf, zo), P_.band); } } }
    else { for (const [xf, n] of [[x0, -1], [x1, 1]]) { const xo = xf + n * 1.1;
        M.box(Math.min(xf, xo), y - .05, z0 + .2, Math.max(xf, xo), y + .2, z1 - .2, P_.band, 0, false, true);
        if (detail) { M.panel('z', xf + n * .03, n, z0 + .3, z1 - .3, y + .2, y + 2.95, M.shade(tcJit112(P_.glass, .8), .45), 0);
          for (let u = z0 + .4; u < z1 - 1; u += 1.9) { M.panel('z', xf + n * .05, n, u, u + 1.6, y + .4, y + 2.5, M.refl(tcJit112(P_.glass, .9 + R() * .25)), tcWin112(R()));
            M.panel('z', xf + n * .06, n, u, u + .07, y + .4, y + 2.5, P_.rail); M.panel('z', xf + n * .06, n, u + .78, u + .84, y + .4, y + 2.5, P_.rail); M.panel('z', xf + n * .06, n, u, u + 1.6, y + 2.43, y + 2.5, P_.rail); }
          M.panel('z', xf + n * .07, n, z0 + .3, z1 - .3, y + 2.5, y + 2.95, M.shade(tcJit112(P_.body, .7), .4));
          M.panel('z', xo, n, z0 + .2, z1 - .2, y + .2, y + 1.15, M.shade(P_.rail, .86));
          M.box(Math.min(xo, xo - n * .08), y + 1.15, z0 + .2, Math.max(xo, xo - n * .08), y + 1.22, z1 - .2, P_.band);
          for (let u = z0 + 3.5; u < z1 - 1; u += 3.8) M.box(Math.min(xf, xo), y + .2, u, Math.max(xf, xo), y + FH - .05, u + .16, P_.band); } } }
    /* the narrow ends: punched windows */
    if (detail) { const ends = alongX ? [['z', x0 - .02, -1, z0, z1], ['z', x1 + .02, 1, z0, z1]] : [['x', z0 - .02, -1, x0, x1], ['x', z1 + .02, 1, x0, x1]];
      for (const [ax, at, n, u0, u1] of ends) for (let u = u0 + 1.2; u < u1 - 1.6; u += 2.6) { M.panel(ax, at, n, u - .08, u + 1.18, y + .62, y + 2.28, tcJit112(P_.body, .66)); M.panel(ax, at + n * .01, n, u, u + 1.1, y + .7, y + 2.2, M.refl(P_.glass), tcWin112(R()));
          M.panel(ax, at + n * .02, n, u - .12, u + 1.22, y + .55, y + .66, P_.band); } } }
  /* the stair core rising past the roof, a parapet, tanks, aerials, dishes */
  const cx0 = alongX ? x1 - 4 : x0 + 1, cz0 = alongX ? z0 + 1 : z1 - 4; M.box(cx0, yt, cz0, cx0 + 3, yt + 3.2, cz0 + 3, tcJit112(P_.body, .92));
  M.box(x0, yt, z0, x1, yt + .9, z0 + .25, P_.band); M.box(x0, yt, z1 - .25, x1, yt + .9, z1, P_.band); M.box(x0, yt, z0, x0 + .25, yt + .9, z1, P_.band); M.box(x1 - .25, yt, z0, x1, yt + .9, z1, P_.band);
  if (detail) { for (let k = 0; k < 2 + R() * 4; k++) { const tx = x0 + 1.5 + R() * (x1 - x0 - 3), tz = z0 + 1.5 + R() * (z1 - z0 - 3); M.cyl(tx, tz, yt, yt + 1.3, .55, 8, [.94, .94, .92]); }
    for (let k = 0; k < 3 + R() * 6; k++) { const ax = x0 + 1 + R() * (x1 - x0 - 2), az = z0 + 1 + R() * (z1 - z0 - 2); M.box(ax, yt, az, ax + .08, yt + 2 + R() * 3, az + .08, [.3, .3, .32]); }
    for (let k = 0; k < 2 + R() * 5; k++) { const ax = x0 + 1 + R() * (x1 - x0 - 2), az = z0 + 1 + R() * (z1 - z0 - 2); M.cyl(ax, az, yt + .9, yt + 1.05, .5, 8, [.92, .92, .9]); M.box(ax - .04, yt, az - .04, ax + .04, yt + .9, az + .04, [.5, .5, .5]); } }
  M.vg = null; return yt;
}
/* the twin towers of Santa Cruz (photos 3 and 4): grey, vertical window strips, a white crown, one mast */
function tcTwin112(M, cx, cz, yb, R, mast) {
  const W = 13, D = 11, floors = 34, FH = 3.2, yt = yb + 6 + floors * FH, x0 = cx - W / 2, x1 = cx + W / 2, z0 = cz - D / 2, z1 = cz + D / 2;
  const grey = [.4, .44, .5], pier = [.56, .58, .62], glass = [.17, .22, .3], crown = [.93, .93, .92]; M.vg = [yb, yt, .8, 1.04];
  M.box(x0 - 2, yb - 2, z0 - 2, x1 + 2, yb + 6, z1 + 2, [.82, .82, .8]);                                                      /* podium and lobby */
  M.panel('x', z0 - 2.02, -1, x0, x1, yb + .3, yb + 5, [.16, .22, .26], 1); M.panel('x', z1 + 2.02, 1, x0, x1, yb + .3, yb + 5, [.16, .22, .26], 1);
  M.box(x0, yb + 6, z0, x1, yt, z1, grey);
  for (const [ax, at, n, u0, u1] of [['x', z0, -1, x0, x1], ['x', z1, 1, x0, x1], ['z', x0, -1, z0, z1], ['z', x1, 1, z0, z1]]) {
    for (let u = u0 + .4; u < u1 - .8; u += 2.15) { /* a pier, then a full-height strip of glass, floor by floor */
      if (ax === 'x') M.box(u, yb + 6, Math.min(at, at + n * .25), u + .5, yt - 4, Math.max(at, at + n * .25), pier); else M.box(Math.min(at, at + n * .25), yb + 6, u, Math.max(at, at + n * .25), yt - 4, u + .5, pier);
      for (let f = 0; f < floors - 1; f++) { const y = yb + 6 + f * FH; M.panel(ax, at + n * .03, n, u + .6, u + 2.05, y + .25, y + FH - .2, M.refl(tcJit112(glass, .9 + R() * .3)), tcWin112(R()));
        M.panel(ax, at + n * .04, n, u + .6, u + 2.05, y + FH - .2, y + FH + .25, tcJit112(grey, .78)); M.panel(ax, at + n * .04, n, u + 1.3, u + 1.36, y + .25, y + FH - .2, tcJit112(grey, .7)); } }
    /* the white crown band and the dark slot under it */
    M.panel(ax, at + n * .3, n, u0 - .3, u1 + .3, yt - 4, yt - 2.8, [.12, .14, .17]);
    M.panel(ax, at + n * .32, n, u0 - .3, u1 + .3, yt - 2.8, yt + .6, crown); }
  M.box(x0 - .35, yt - 2.85, z0 - .35, x1 + .35, yt - 2.8, z1 + .35, crown, 0, true, [.36, .38, .4]);                        /* the crown's lip, its shadow beneath */
  M.box(x0 + 2, yt, z0 + 2, x1 - 2, yt + 2.4, z1 - 2, [.7, .72, .74]);
  if (mast) { M.cyl(cx, cz, yt + 2.4, yt + 26, .35, 6, [.86, .86, .86], 0, .12); M.cyl(cx, cz, yt + 26, yt + 26.6, .3, 6, [1, .3, .2], 1); }
  M.vg = null; }
/* the round tower (photo 1): a balcony ring on every floor, the glazed drum behind, a wider crown with a blue sign band */
function tcRound112(M, cx, cz, yb, R) {
  const floors = 22, FH = 3, y0 = yb + 22, yt = y0 + floors * FH, r = 7.6;
  const tan = [.66, .44, .3], drum = [.82, .72, .56], glass = [.16, .2, .26]; M.vg = [yb, yt, .8, 1.04];
  /* the podium block it stands on: cream, ribbon windows, a red sign strip with white letters */
  const px0 = cx - 18, px1 = cx + 18, pz0 = cz - 11, pz1 = cz + 11; M.box(px0, yb - 2, pz0, px1, y0, pz1, [.86, .8, .62]);
  for (const [ax, at, n, u0, u1] of [['x', pz0 - .02, -1, px0, px1], ['x', pz1 + .02, 1, px0, px1], ['z', px0 - .02, -1, pz0, pz1], ['z', px1 + .02, 1, pz0, pz1]]) {
    for (let f = 0; f < 6; f++) { const y = yb + 4 + f * 3; M.panel(ax, at, n, u0 + .5, u1 - .5, y + .9, y + 2.3, M.refl(glass), tcWin112(R())); M.panel(ax, at + n * .005, n, u0 + .5, u1 - .5, y + 2.3, y + 2.5, [.7, .64, .5]); for (let u = u0 + 3; u < u1 - 1; u += 3) M.panel(ax, at + n * .01, n, u, u + .18, y + .9, y + 2.3, [.86, .8, .62]); }
    M.panel(ax, at, n, u0 + .3, u1 - .3, yb + .3, yb + 2.9, [.14, .2, .24], tcWin112(R()));
    M.panel(ax, at + n * .02, n, u0 + 1, u1 - 1, yb + 3, yb + 3.8, [.78, .1, .1]); for (let u = u0 + 2; u < u0 + 2 + (u1 - u0) * .35; u += .7) M.panel(ax, at + n * .04, n, u, u + .45, yb + 3.15, yb + 3.65, [.98, .98, .96]); }
  M.cyl(cx, cz, y0, yt, r, 24, drum);
  for (let f = 0; f < floors; f++) { const y = y0 + f * FH;
    M.ring(cx, cz, y - .1, y + .22, r - .1, r + 1.5, 24, tan, 0, true);                               /* the balcony ring: the bold horizontal line, dark beneath */
    M.ring(cx, cz, y + .22, y + 1.15, r + 1.35, r + 1.5, 24, [.56, .36, .24]);                         /* its parapet */
    for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * 6.2832, ca = Math.cos(a), sa = Math.sin(a), w = .55, rr = r + .03, n = [ca, 0, sa], tx = -sa, tz = ca;
      M.quad([cx + ca * rr - tx * w, y + .5, cz + sa * rr - tz * w], [cx + ca * rr + tx * w, y + .5, cz + sa * rr + tz * w], [cx + ca * rr + tx * w, y + 2.6, cz + sa * rr + tz * w], [cx + ca * rr - tx * w, y + 2.6, cz + sa * rr - tz * w], M.refl(tcJit112(glass, .9 + R() * .3)), tcWin112(R()), n);
      const r3 = r + .05; M.quad([cx + ca * r3 - tx * .65, y + 2.6, cz + sa * r3 - tz * .65], [cx + ca * r3 + tx * .65, y + 2.6, cz + sa * r3 + tz * .65], [cx + ca * r3 + tx * .65, y + 2.95, cz + sa * r3 + tz * .65], [cx + ca * r3 - tx * .65, y + 2.95, cz + sa * r3 - tz * .65], M.shade(tcJit112(drum, .85), .5), 0, n); } }
  /* the crown: wider, a blue band with white letters, white trim, a little top house */
  M.cyl(cx, cz, yt, yt + 4.6, r + 2.2, 24, [.94, .94, .92]);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832, b = (i + 1) / 24 * 6.2832, rr = r + 2.25, n = [Math.cos((a + b) / 2), 0, Math.sin((a + b) / 2)];
    M.quad([cx + Math.cos(a) * rr, yt + 1.2, cz + Math.sin(a) * rr], [cx + Math.cos(b) * rr, yt + 1.2, cz + Math.sin(b) * rr], [cx + Math.cos(b) * rr, yt + 3.6, cz + Math.sin(b) * rr], [cx + Math.cos(a) * rr, yt + 3.6, cz + Math.sin(a) * rr], [.2, .4, .7], 0, n);
    if (i % 2 === 0) { const m = (a + b) / 2, r2 = rr + .03, w = .35; M.quad([cx + Math.cos(m - .07) * r2, yt + 1.6, cz + Math.sin(m - .07) * r2], [cx + Math.cos(m + .07) * r2, yt + 1.6, cz + Math.sin(m + .07) * r2], [cx + Math.cos(m + .07) * r2, yt + 3.2, cz + Math.sin(m + .07) * r2], [cx + Math.cos(m - .07) * r2, yt + 3.2, cz + Math.sin(m - .07) * r2], [.98, .98, .98], 1, n); void w; } }
  M.cyl(cx, cz, yt + 4.6, yt + 7, 3.2, 12, [.84, .84, .82]);
  for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28; M.box(cx + Math.cos(a) * 7.5, yt + 4.6, cz + Math.sin(a) * 7.5, cx + Math.cos(a) * 7.5 + .1, yt + 9, cz + Math.sin(a) * 7.5 + .1, [.4, .4, .42]); }
  M.ring(cx, cz, yt - .05, yt, r, r + 2.2, 24, [.94, .94, .92], 0, true); M.vg = null; }
/* a mid-rise block (photos 2 and 4): punched windows with small balconies, rooftop tanks and dishes */
function tcMid112(M, x0, z0, x1, z1, yb, floors, P_, R, detail) {
  const FH = 3, yt = yb + 3.6 + floors * FH; M.vg = [yb, yt, .8, 1.04]; M.box(x0, yb - 2, z0, x1, yt, z1, P_.body);
  for (const [ax, at, n, u0, u1] of [['x', z0 - .02, -1, x0, x1], ['x', z1 + .02, 1, x0, x1], ['z', x0 - .02, -1, z0, z1], ['z', x1 + .02, 1, z0, z1]]) {
    M.panel(ax, at, n, u0 + .5, u1 - .5, yb + .3, yb + 3, [.15, .2, .24], tcWin112(R()));
    if (!detail) { for (let f = 0; f < floors; f++) { const y = yb + 3.6 + f * FH; M.panel(ax, at, n, u0 + .6, u1 - .6, y + .8, y + 2.2, tcMix112(P_.glass, P_.body, .35), tcWin112(R())); } continue; }
    const bal = R() < .6;
    for (let f = 0; f < floors; f++) { const y = yb + 3.6 + f * FH;
      for (let u = u0 + 1; u < u1 - 1.6; u += 2.7) { M.panel(ax, at, n, u - .1, u + 1.4, y + .5, y + 2.5, tcJit112(P_.body, .68)); M.panel(ax, at + n * .01, n, u, u + 1.3, y + .6, y + 2.4, M.refl(P_.glass), tcWin112(R()));
        M.panel(ax, at + n * .02, n, u - .15, u + 1.45, y + .45, y + .56, P_.band); M.panel(ax, at + n * .02, n, u + .62, u + .68, y + .6, y + 2.4, P_.rail);
        if (bal && (Math.floor((u - u0) / 2.7) + f) % 2 === 0) { const o = at + n * .9; if (ax === 'x') M.box(u - .3, y + .1, Math.min(at, o), u + 1.6, y + .3, Math.max(at, o), P_.band, 0, false, true); else M.box(Math.min(at, o), y + .1, u - .3, Math.max(at, o), y + .3, u + 1.6, P_.band, 0, false, true);
          M.panel(ax, o, n, u - .3, u + 1.6, y + .3, y + 1.2, P_.rail); } } } }
  M.box(x0, yt, z0, x1, yt + .7, z0 + .2, P_.band); M.box(x0, yt, z1 - .2, x1, yt + .7, z1, P_.band);
  if (detail) { for (let k = 0; k < 1 + R() * 3; k++) { const tx = x0 + 1.5 + R() * (x1 - x0 - 3), tz = z0 + 1.5 + R() * (z1 - z0 - 3); M.cyl(tx, tz, yt, yt + 1.2, .5, 8, [.93, .93, .9]); }
    for (let k = 0; k < 2 + R() * 4; k++) { const ax = x0 + 1 + R() * (x1 - x0 - 2), az = z0 + 1 + R() * (z1 - z0 - 2); M.cyl(ax, az, yt + .8, yt + .95, .45, 8, [.9, .9, .88]); M.box(ax - .04, yt, az - .04, ax + .04, yt + .8, az + .04, [.5, .5, .5]); }
    if (R() < .3) M.box(x0 + 1, yt, z0 + 1, x0 + 4, yt + 2.6, z0 + 3.5, [.2, .3, .6]); /* a solar water panel rack */ }
  M.vg = null; return yt;
}
/* small white houses climbing a slope (the backdrop of photos 3 and 4) */
function tcHillHouse112(M, x, z, R) { const w = 4 + R() * 4, d = 4 + R() * 3, g = Math.min(tcH112(x, z), tcH112(x + w, z), tcH112(x, z + d), tcH112(x + w, z + d)), top = Math.max(tcH112(x, z), tcH112(x + w, z), tcH112(x, z + d), tcH112(x + w, z + d));
  const cols = [[.93, .92, .88], [.94, .9, .78], [.9, .84, .74], [.86, .82, .8], [.95, .85, .7]], c = cols[Math.floor(R() * cols.length)], yt = top + 3 + Math.floor(R() * 3) * 3;
  M.vg = [g, yt, .85, 1.02]; M.box(x, g - 1, z, x + w, yt, z + d, c); M.vg = null; M.panel('x', z - .02, -1, x + 1, x + 2, yt - 2.4, yt - 1.2, [.2, .22, .26], tcWin112(R())); M.panel('z', x - .02, -1, z + 1, z + 2, yt - 2.4, yt - 1.2, [.2, .22, .26], tcWin112(R()));
  M.box(x, yt, z, x + w, yt + .5, z + .15, tcJit112(c, .95)); }
/* the city's palms are the island's own animated palm (palm119, drawn and swayed by the game's tree renderer, see v.trees) */
function tcLamp112(M, x, z, gy) { const g = gy === undefined ? tcH112(x, z) : gy; M.box(x - .08, g, z - .08, x + .08, g + 6, z + .08, [.3, .32, .34]); M.box(x - .08, g + 5.8, z - .08, x + 1.3, g + 5.95, z + .08, [.3, .32, .34]); M.box(x + .9, g + 5.6, z - .2, x + 1.4, g + 5.8, z + .2, [.95, .9, .7], 1); (M.lamps || (M.lamps = [])).push(gy === undefined ? [x + 1.15, z] : [x + 1.15, z, gy]); }
/* a parked car: noted with the city and drawn as one of the city's smooth cars (54o), nose in or out of its bay */
function tcCarStatic112(M, x, z, alongX, col, gy) { const g = gy === undefined ? bcGround112(x, z) : gy, kinds = ['hatch', 'hatch', 'city', 'suv', 'suv', 'jeep', 'van', 'pickup'];
  (M.cars || (M.cars = [])).push({ x, z, g, yaw: (alongX ? Math.PI / 2 : 0) + (tcHash112(x * 3, z * 3, 9) < .5 ? 0 : Math.PI), kind: kinds[Math.floor(tcHash112(x * 13, z * 13, 5) * kinds.length)], col: col || MW_CARCOL112[Math.floor(tcHash112(x * 7, z * 7, 6) * MW_CARCOL112.length)] }); }

/* The city the island becomes. It is one city, not a new one each time: every block is laid on the island's own 24 m
   grid in world coordinates and draws its dice from its own place and the island's seed, so every cave and every visit
   looks onto the same streets and towers. It stands on the island's real ground (the emptied island, see tcAlt112);
   parks, steep slopes and the shore stay natural ground with the game's own trees and grass on them. U marks every
   metre that is paved or built on, where the island's trees, grass and stones are left out. */
function tcCityStatic112(M) { TC112.terr = []; TC112.solid = [];
  const G = ST112.G, U = new Uint8Array(SX * SZ), S0 = SEED | 0, sites = [];
  const rng = (a, b, k) => { let sd = (tcHash112(a, b, S0 + k) * 4294967296) >>> 0 || 7; return () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; }; };
  const mark = (x0, z0, x1, z1) => { for (let z = Math.max(0, Math.floor(z0)); z < Math.min(SZ, Math.ceil(z1)); z++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(SX, Math.ceil(x1)); x++) U[x + z * SX] = 1; };
  const mouths = TC112.caves.filter(c => !c.closed).map(c => { const kc = (c.kF || 0) - 1.2; return { x: c.mx + c.dx * kc, z: c.mz + c.dz * kc, yaw: c.yaw, deck: typeof cbNeedsDeck113 === 'function' && cbNeedsDeck113(c) }; });
  const nearMouth = (x, z, r) => mouths.some(m => Math.hypot(x - m.x, z - m.z) < r);
  const nearSea = (x, z) => { for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8], [16, 0], [-16, 0], [0, 16], [0, -16]]) if (tcH112(x + dx, z + dz) < SEA + .9) return true; return false; };
  /* the blocks between the roads, and what each one is */
  const blocks = [];
  for (let gx = 0; gx < SX; gx += G) for (let gz = 0; gz < SZ; gz += G) {
    const x0 = gx + ST112.RW + .4, z0 = gz + ST112.RW + .4, x1 = Math.min(gx + G - .4, SX - 3), z1 = Math.min(gz + G - .4, SZ - 3), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; if (x1 - x0 < 8 || z1 - z0 < 8) continue;
    let lo = 1e9, hi = -1e9; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const h = tcH112(x0 + (x1 - x0) * i / 4, z0 + (z1 - z0) * j / 4); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    if (hi < SEA + .5) continue;
    const b = { gx, gz, x0, z0, x1, z1, mx, mz, lo, hi, sea: nearSea(mx, mz), R: rng(gx, gz, 112) };
    b.kind = nearMouth(mx, mz, 20) ? 'park' : b.lo < SEA + 2.4 ? 'beach' : b.hi - b.lo > 5 ? 'hill' : null; blocks.push(b); }
  /* the two landmarks stand on flat blocks the island's seed picks: the twin towers, and the round tower at least 50 m off */
  const flat = blocks.filter(b => !b.kind).sort((a, b) => tcHash112(a.gx, a.gz, S0 + 7) - tcHash112(b.gx, b.gz, S0 + 7));
  const tw = flat[0]; if (tw) tw.kind = 'twin'; const rt = flat.find(b => b !== tw && (!tw || Math.hypot(b.mx - tw.mx, b.mz - tw.mz) > 50)); if (rt) rt.kind = 'round';
  for (const b of blocks) if (!b.kind) { const r = b.R(); b.kind = b.sea && r < .4 ? 'hotel' : r < .34 ? 'slab' : r < .66 ? 'mid' : r < .76 ? 'parking' : r < .86 ? 'plaza' : 'park'; }
  const paved = { twin: 1, round: 1, hotel: 1, slab: 1, mid: 1, parking: 1, plaza: 1 };
  const blockAt = (x, z) => { const gx = Math.floor(x / G) * G, gz = Math.floor(z / G) * G; return blocks.find(b => b.gx === gx && b.gz === gz && x >= b.x0 && x <= b.x1 && z >= b.z0 && z <= b.z1); };
  /* the buildings */
  let crane = null; const trees = [];
  /* the streets, their sidewalks, parked cars and street furniture (54p) */
  stCity112(M, mark, trees);
  for (const b of blocks) { const R = b.R, detail = true;
    if (b.kind === 'twin') { tcTwin112(M, b.mx - 4.5, b.mz - 3, b.hi, R, true); tcTwin112(M, b.mx + 6, b.mz + 4, b.hi, R, false); sites.push({ kind: 'twin', x: b.mx + .75, z: b.mz + .5, yb: b.hi, top: b.hi + 115, w: 26 }); continue; }
    if (b.kind === 'round') { tcRound112(M, b.mx, b.mz, b.hi, R); sites.push({ kind: 'round', x: b.mx, z: b.mz, yb: b.hi, top: b.hi + 95, w: 36 }); continue; }
    if (b.kind === 'park') { /* the island's own ground and trees, a path of benches through it */ continue; }
    if (b.kind === 'beach') { for (let k = 0; k < 10; k++) { const x = b.x0 + R() * (b.x1 - b.x0), z = b.z0 + R() * (b.z1 - b.z0), h = tcH112(x, z); if (h < SEA + 1.1 || h > SEA + 2.5) continue;
        const uc = [[.9, .2, .2], [.1, .5, .8], [.95, .8, .2], [.95, .95, .95]][Math.floor(R() * 4)]; M.box(x - .04, h, z - .04, x + .04, h + 2.2, z + .04, [.8, .8, .8]); M.cyl(x, z, h + 2.1, h + 2.5, 1.3, 8, uc, 0, .1, true);
        M.quad([x + .6, h + .05, z - .5], [x + 2.3, h + .05, z - .5], [x + 2.3, h + .05, z + .5], [x + .6, h + .05, z + .5], [[.9, .4, .5], [.3, .7, .9], [.95, .9, .4]][Math.floor(R() * 3)], 0, [0, 1, 0]); } continue; }
    if (b.kind === 'hill') { for (let k = 0; k < 6; k++) { const x = b.x0 + R() * (b.x1 - b.x0 - 6), z = b.z0 + R() * (b.z1 - b.z0 - 6); if (nearMouth(x + 3, z + 3, 16) || tcH112(x, z) < SEA + 3) continue; tcHillHouse112(M, x, z, R); mark(x - 1, z - 1, x + 9, z + 8); } continue; }
    /* every built block stands on a level terrace of pale stone, its retaining walls down to the lowest ground */
    M.box(b.x0, b.lo - 1, b.z0, b.x1, b.hi + .12, b.z1, [.66, .63, .57]); mark(b.x0, b.z0, b.x1, b.z1); b.hi += .12; TC112.terr.push([b.x0, b.z0, b.x1, b.z1, b.hi]);
    const pal = TC_PAL112[['ochre', 'beige', 'white', 'salmon', 'red', 'cream', 'yellow', 'terra'][Math.floor(R() * 8)]];
    if (b.kind === 'hotel') { const yt = tcSlab112(M, b.x0, b.z0, b.x1, b.z0 + 9, b.hi, 9 + Math.floor(R() * 10), pal, R, detail); sites.push({ kind: 'hotel', x: b.mx, z: b.mz, yb: b.hi, top: yt, w: b.x1 - b.x0 });
      const py = b.hi - .3, pz0 = b.z0 + 11, pz1 = b.z1 - 1.5; M.box(b.x0 + 2, b.lo - 1, pz0, b.x1 - 2, py + .3, pz1, [.92, .92, .9]); M.quad([b.x0 + 3, py + .34, pz0 + 1], [b.x1 - 3, py + .34, pz0 + 1], [b.x1 - 3, py + .34, pz1 - 1], [b.x0 + 3, py + .34, pz1 - 1], [.25, .7, .86], 0, [0, 1, 0]);
      for (let u = b.x0 + 3; u < b.x1 - 3; u += 1.6) M.box(u, py + .3, pz1 - .9, u + .7, py + .55, pz1 - .1, [.96, .96, .95]);
      trees.push({ x: b.x0 + 1, z: b.z1 - 1, y: b.hi, sp: 'palm119', h: 7 + R() * 6, seed: R() }, { x: b.x1 - 1, z: b.z1 - 1, y: b.hi, sp: 'palm119', h: 7 + R() * 6, seed: R() }); continue; }
    if (b.kind === 'slab') { const along = R() < .5, w = along ? b.x1 - b.x0 : 10 + R() * 4, d = along ? 9 + R() * 3 : b.z1 - b.z0; const x0 = along ? b.x0 : b.x0 + R() * (b.x1 - b.x0 - w), z0 = along ? b.z0 + R() * (b.z1 - b.z0 - d) : b.z0;
      const yt = tcSlab112(M, x0, z0, x0 + w, z0 + d, b.hi, 10 + Math.floor(R() * 13), pal, R, detail); sites.push({ kind: 'slab', x: x0 + w / 2, z: z0 + d / 2, yb: b.hi, top: yt, w: Math.max(w, d) });
      if (!crane && R() < .5) crane = { x: b.x1 - 2, z: b.z1 - 2, g: b.hi, h: 60 + R() * 20 }; continue; }
    if (b.kind === 'mid') { const split = R() < .5; if (split) { tcMid112(M, b.x0, b.z0, b.x1, b.z0 + 8, b.hi, 4 + Math.floor(R() * 5), pal, R, detail); tcMid112(M, b.x0, b.z1 - 8, b.x1, b.z1, b.hi, 4 + Math.floor(R() * 5), TC_PAL112[['white', 'cream', 'salmon', 'yellow'][Math.floor(R() * 4)]], R, detail); }
      else tcMid112(M, b.x0, b.z0, b.x1, b.z1, b.hi, 5 + Math.floor(R() * 5), pal, R, detail); sites.push({ kind: 'mid', x: b.mx, z: b.mz, yb: b.hi, top: b.hi + 22, w: b.x1 - b.x0 }); continue; }
    if (b.kind === 'parking') { /* a parking lot shaded by a row of the island's own trees */
      for (let u = b.x0 + 1; u < b.x1 - 2; u += 2.6) for (const zz of [b.z0 + 1.5, b.z0 + 7, b.z1 - 7, b.z1 - 1.5]) { const h = b.hi; M.quad([u, h + .02, zz - 2.4], [u + .1, h + .02, zz - 2.4], [u + .1, h + .02, zz + 2.4], [u, h + .02, zz + 2.4], [.92, .92, .9], 0, [0, 1, 0]); if (R() < .78) tcCarStatic112(M, u + 1.3, zz, false, null, h); }
      for (let u = b.x0 + 3; u < b.x1; u += 6) trees.push({ x: u, z: (b.z0 + b.z1) / 2, y: b.hi, sp: 'beech', h: 6, seed: R() }); continue; }
    /* a plaza: palms, a pool with a fountain, benches, a red bin, lamps, and plane trees from the island's own kinds */
    const g = b.hi; M.box(b.x0, b.lo - 1, b.z0, b.x1, g + .15, b.z1, [.74, .7, .64]); TC112.terr.push([b.x0, b.z0, b.x1, b.z1, g + .15]);
    for (let u = b.x0 + 1; u < b.x1; u += 2) M.quad([u, g + .17, b.z0], [u + .08, g + .17, b.z0], [u + .08, g + .17, b.z1], [u, g + .17, b.z1], [.6, .56, .5], 0, [0, 1, 0]);
    const pw = 7, pcx = b.mx, pcz = b.mz; M.box(pcx - pw, g + .15, pcz - pw / 2, pcx + pw, g + .6, pcz + pw / 2, [.85, .85, .83]); M.quad([pcx - pw + .3, g + .55, pcz - pw / 2 + .3], [pcx + pw - .3, g + .55, pcz - pw / 2 + .3], [pcx + pw - .3, g + .55, pcz + pw / 2 - .3], [pcx - pw + .3, g + .55, pcz + pw / 2 - .3], [.28, .72, .82], 0, [0, 1, 0]);
    for (const [px, pz] of [[b.x0 + 2, b.z0 + 2], [b.x1 - 2, b.z0 + 2], [b.x0 + 2, b.z1 - 2], [b.x1 - 2, b.z1 - 2]]) trees.push({ x: px, z: pz, y: g + .15, sp: 'palm119', h: 9 + R() * 5, seed: R() });
    for (const [px, pz] of [[b.mx, b.z0 + 1.5], [b.mx, b.z1 - 1.5]]) trees.push({ x: px, z: pz, y: g + .15, sp: 'poplar', h: 7, seed: R() });
    for (let k = 0; k < 4; k++) { const bx = b.x0 + 3 + k * 4, bz = b.z1 - 4; M.box(bx, g + .15, bz, bx + 1.8, g + .6, bz + .5, [.5, .34, .2]); }
    M.cyl(b.x0 + 1.2, b.mz, g + .15, g + 1.1, .3, 8, [.85, .1, .1]); tcLamp112(M, b.x0 + 1, b.z0 + 6, g + .15); tcLamp112(M, b.x1 - 1, b.z1 - 6, g + .15);
  }
  /* the promenade: palms in a row along the top of the beach */
  for (let z = 4; z < SZ - 4; z += 2) for (let x = 4; x < SX - 4; x += 2) { const h = tcH112(x, z); if (h > SEA + 2.6 && h < SEA + 3.4 && tcHash112(x, z, S0 + 9) < .07 && !nearMouth(x, z, 8)) { trees.push({ x, z, sp: 'palm119', h: 8 + tcHash112(z, x, S0) * 4, seed: tcHash112(x, z, S0 + 31) }); mark(x - 1, z - 1, x + 2, z + 2); } }
  /* each cave's mouth is a mirador now: a railing six metres out */
  for (const m of mouths) { if (m.deck) continue;   /* where the mirador would stand in water it is a deck (055zf) */ const fx = -Math.sin(m.yaw), fz = -Math.cos(m.yaw), sx = Math.cos(m.yaw), sz = -Math.sin(m.yaw), g0 = tcH112(m.x + fx * 6, m.z + fz * 6);
    for (let s = -6; s <= 6; s += 1.5) { const x = m.x + fx * 6 + sx * s, z = m.z + fz * 6 + sz * s; M.box(x - .06, g0, z - .06, x + .06, g0 + 1.05, z + .06, [.25, .28, .3]); }
    M.quad([m.x + fx * 6 - sx * 6, g0 + 1.05, m.z + fz * 6 - sz * 6], [m.x + fx * 6 + sx * 6, g0 + 1.05, m.z + fz * 6 + sz * 6], [m.x + fx * 6 + sx * 6, g0 + 1.15, m.z + fz * 6 + sz * 6], [m.x + fx * 6 - sx * 6, g0 + 1.15, m.z + fz * 6 - sz * 6], [.25, .28, .3], 0, [fx, 0, fz]); }
  for (const t of trees) mark(t.x - 1.5, t.z - 1.5, t.x + 1.5, t.z + 1.5);
  for (const q of sites) mark(q.x - q.w / 2 - 2, q.z - q.w / 2 - 2, q.x + q.w / 2 + 2, q.z + q.w / 2 + 2);
  return { crane, sites, U, trees };
}
/* things that move in the city: cars and the yellow bus on the roads, walkers on the pavements, tourists at the
   railing with their phones, a tower crane slowly turning, a plane crossing high up */
function tcNowSetup112(v, R) { const cam = v.cam, G = 24, cars = [], people = []; v.ox = cam.x; v.oz = cam.z;
  for (let k = 0; k < 70; k++) { const alongX = R() < .5, line = Math.round((alongX ? cam.z : cam.x) / G + (R() - .5) * 10) * G + (R() < .5 ? 2.2 : 3.8), dir = (line % G) < 3 ? 1 : -1;
    cars.push({ alongX, line, s: (R() - .5) * 280, v: (7 + R() * 7) * dir, col: MW_CARCOL112[Math.floor(R() * MW_CARCOL112.length)], kind: ['hatch', 'hatch', 'hatch', 'city', 'suv', 'suv', 'jeep', 'van', 'pickup'][Math.floor(R() * 9)], bus: R() < .06 }); }
  /* the people are the game's own MakeHuman bodies, in the clothes of 2026 */
  for (let k = 0; k < 48; k++) { const alongX = R() < .5, line = Math.round((alongX ? cam.z : cam.x) / G + (R() - .5) * 6) * G + (R() < .5 ? .6 : 5.4);
    people.push({ alongX, line, s: (R() - .5) * 140, v: (1.1 + R() * .5) * (R() < .5 ? 1 : -1), dn: tcModernDNA112(R), phone: R() < .3 }); }
  const yaw = cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw);
  const tour = [{ x: cam.x + fx * 4.6 + sx * 2.4, z: cam.z + fz * 4.6 + sz * 2.4, face: yaw + Math.PI, phone: true }, { x: cam.x + fx * 5 - sx * 2, z: cam.z + fz * 5 - sz * 2, face: yaw, point: true }, { x: cam.x + fx * 5.2 - sx * 3.4, z: cam.z + fz * 5.2 - sz * 3.4, face: yaw + Math.PI * .8, phone: true }];
  for (const p of tour) p.dn = tcModernDNA112(R);
  Object.assign(v, { cars, people, tour, plane: { a: R() * 6.28, y: SEA + 260 } });
}
/* someone living here in 2026. Most of the island's people are of European descent or mixed, some darker: skin is
   0 lightest to 1 darkest on the game's own ramp. Summer clothes: t-shirts, jeans or chinos, skirts and dresses, shoes. */
function tcModernDNA112(R) { const fem = R() < .5, u = R(), skin = u < .55 ? .04 + R() * .24 : u < .9 ? .32 + R() * .23 : .6 + R() * .25;
  const d = randomDNA(fem ? 'f' : 'm', { skin }); if (d.hair.style === 'tonsure') d.hair.style = 'short';
  const out = mwOutfit112(fem, R); if (out.mod.older) { d.hair.col = R() < .6 ? 11 : d.hair.col; }
  d.out = { everyday: out, work: out, feast: out, sleep: out, cold: out }; return d; }
/* where each of them is this moment, for the MakeHuman pass */
function tcPeople112(v, t) { const cam = v.cam, out = [];
  const ox = v.ox ?? cam.x, oz = v.oz ?? cam.z;
  for (const p of v.people) { const c = p.alongX ? cam.x - ox : cam.z - oz; let s = p.s + p.v * t; s = c + ((s - c + 70) % 140 + 140) % 140 - 70; const x = p.alongX ? ox + s : p.line, z = p.alongX ? p.line : oz + s; if (tcH112(x, z) < SEA + 2.4 || tcSlope112(x, z) > .55) continue;
    out.push({ dn: p.dn, x, z, y: bcGround112(x, z) + .01, yaw: p.alongX ? (p.v > 0 ? -Math.PI / 2 : Math.PI / 2) : (p.v > 0 ? Math.PI : 0), anim: Math.abs(p.s + p.v * t) * 2.6, mvf: 1, o: p.phone ? { talk: true } : {} }); }
  for (const p of v.tour) out.push({ dn: p.dn, x: p.x, z: p.z, y: bcGround112(p.x, p.z) + .01, yaw: p.face + Math.sin(t * .8) * .15, anim: 0, mvf: 0, o: { talk: true } });
  return out; }
function tcNowDyn112(M, v, t) { const cam = v.cam, ox = v.ox ?? cam.x, oz = v.oz ?? cam.z; v.ccDyn = [];
  for (const c of v.cars) { const cc = c.alongX ? cam.x - ox : cam.z - oz; let s = c.s + c.v * t; s = cc + ((s - cc + 150) % 300 + 300) % 300 - 150; const x = c.alongX ? ox + s : c.line, z = c.alongX ? c.line : oz + s, g = tcH112(x, z);
    if (v.clear && v.clear(x, z)) continue; if (g < SEA + 3.6 || tcSlope112(x, z) > .55) continue;
    if (!c.bus) { if (Math.hypot(x - cam.x, z - cam.z) < 160) v.ccDyn.push({ c, x, z, d: Math.abs(c.v) * t }); continue; }   /* drawn by 54o */
    const L = c.bus ? 6 : 2.15, W = c.bus ? 1.25 : .9, H = c.bus ? 3.1 : 1.05, a = c.alongX ? L : W, b = c.alongX ? W : L, col = c.bus ? [.97, .8, .08] : c.col;
    M.box(x - a, g + .35, z - b, x + a, g + H, z + b, col); if (c.bus) { M.box(x - a - .02, g + 1.5, z - b - .02, x + a + .02, g + 2.5, z + b + .02, [.15, .2, .26], 1); } else { const ca = c.alongX ? a * .55 : a, cb = c.alongX ? b : b * .55; M.box(x - ca, g + H, z - cb, x + ca, g + H + .55, z + cb, [.16, .2, .26]); }
    const hd = Math.sign(c.v), fx = c.alongX ? x + hd * (a + .02) : x, fz = c.alongX ? z : z + hd * (b + .02); if (c.alongX) M.panel('z', fx, hd, z - b + .1, z + b - .1, g + .6, g + .85, [1, .95, .8], 1); else M.panel('x', fz, hd, x - a + .1, x + a - .1, g + .6, g + .85, [1, .95, .8], 1); }
  if (v.crane) { const c = v.crane, g = c.g, a = t * .12; M.box(c.x - .6, g, c.z - .6, c.x + .6, g + c.h, c.z + .6, [.95, .78, .1]); const ca = Math.cos(a), sa = Math.sin(a), y = g + c.h;
    M.quad([c.x - ca * 10, y, c.z - sa * 10], [c.x + ca * 34, y, c.z + sa * 34], [c.x + ca * 34, y + 1.2, c.z + sa * 34], [c.x - ca * 10, y + 1.2, c.z - sa * 10], [.95, .78, .1], 0, [-sa, 0, ca]);
    M.box(c.x - ca * 9 - .9, y - 1.5, c.z - sa * 9 - .9, c.x - ca * 9 + .9, y, c.z - sa * 9 + .9, [.55, .55, .55]); const hx = c.x + ca * 22, hz = c.z + sa * 22; M.box(hx - .03, y - 18, hz - .03, hx + .03, y, hz + .03, [.2, .2, .2]); M.box(hx - .6, y - 19, hz - .6, hx + .6, y - 18, hz + .6, [.5, .4, .3]); }
  { const pl = v.plane, a = pl.a, d = -220 + t * 60, x = cam.x + Math.cos(a) * d, z = cam.z + Math.sin(a) * d, ca = Math.cos(a), sa = Math.sin(a), y = pl.y;
    M.box(x - 3, y - .8, z - 3, x + 3, y + .8, z + 3, [.96, .96, .97]); M.quad([x - sa * 14, y, z + ca * 14], [x + sa * 14, y, z - ca * 14], [x + sa * 14 + ca * 3, y, z - ca * 14 + sa * 3], [x - sa * 14 + ca * 3, y, z + ca * 14 + sa * 3], [.9, .9, .92], 0, [0, 1, 0]);
    M.quad([x - ca * 3, y + .4, z - sa * 3], [x - ca * 80, y + .4, z - sa * 80], [x - ca * 80, y + 1.4, z - sa * 80], [x - ca * 3, y + 1.4, z - sa * 3], [.98, .98, 1], 0, [0, 1, 0]); }
}

/* ---------- TWO MILLION YEARS AGO ---------- */
/* the island itself, with nothing anyone built and the game's own trees and grass on it (tcAlt112); what was different
   then is added: the volcano smoking on the island's highest ground */
function tcPastStatic112(M, cam, R) {
  /* the volcano: a cone inland, its crater glowing; the plume rises in the moving pass */
  /* always the same place: the island's highest ground on a fixed sample, not where it would bury the cave */
  let best = null; for (let k = 0; k < 400; k++) { const x = 20 + tcHash112(k, 1, SEED | 0) * (SX - 40), z = 20 + tcHash112(k, 2, SEED | 0) * (SZ - 40), h = tcH112(x, z); if (Math.hypot(x - cam.x, z - cam.z) > 45 && (!best || h > best.h)) best = { x, z, h }; }
  const vx = best ? best.x : cam.x + 80, vz = best ? best.z : cam.z + 80, vy = best ? best.h : SEA + 20; M.cyl(vx, vz, vy - 6, vy + 26, 34, 14, [.24, .21, .2], 0, 7, true);
  M.cyl(vx, vz, vy + 25.5, vy + 26.2, 6.8, 14, [.95, .35, .08], 1); return { volcano: [vx, vy + 26, vz] };
}
function tcPastSetup112(v, R) { const cam = v.cam, beasts = [];
  for (let k = 0; k < 26; k++) { const a = R() * 6.28, d = 8 + R() * 50, x = cam.x + Math.sin(a) * d, z = cam.z + Math.cos(a) * d; if (tcH112(x, z) < SEA + 2.6 || tcSlope112(x, z) > .6) continue;
    beasts.push({ kind: R() < .45 ? 'tortoise' : 'lizard', x, z, face: R() * 6.28, sp: .15 + R() * .2, ph: R() * 6.28, size: .8 + R() * .5 }); }
  /* make sure one of each stands close, in view */
  const yaw = cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw);
  beasts.push({ kind: 'tortoise', x: cam.x + fx * 7 + sx * 2, z: cam.z + fz * 7 + sz * 2, face: yaw + 1.2, sp: .2, ph: 0, size: 1.15 }, { kind: 'lizard', x: cam.x + fx * 5.5 - sx * 2.2, z: cam.z + fz * 5.5 - sz * 2.2, face: yaw + Math.PI - .4, sp: 0, ph: 1, size: 1.2 });
  const birds = []; for (let k = 0; k < 7; k++) birds.push({ a: R() * 6.28, r: 30 + R() * 60, y: 25 + R() * 30, w: .1 + R() * .15 }); Object.assign(v, { beasts, birds });
}
function tcPastDyn112(M, v, t) { const cam = v.cam;
  for (const b of v.beasts) { const face = b.face + Math.sin(t * .3 + b.ph) * .3, fx = -Math.sin(face), fz = -Math.cos(face), x = b.x + fx * b.sp * t, z = b.z + fz * b.sp * t, g = tcH112(x, z), s = b.size, sx = Math.cos(face), sz = -Math.sin(face);
    if (b.kind === 'tortoise') { /* a giant tortoise: a high domed shell with scute ridges, a slow head and stumpy legs */ const st = Math.sin(t * 2.2 + b.ph) * .08 * s;
      M.blob(x, g + .55 * s, z, .75 * s, .5 * s, .95 * s, [.36, .32, .24], 0, 8); for (let k = -1; k <= 1; k++) M.blob(x + sx * k * .35 * s, g + .95 * s, z + sz * k * .35 * s, .25 * s, .12 * s, .25 * s, [.44, .39, .28], 0, 6);
      M.blob(x + fx * (1.05 * s + st), g + .45 * s, z + fz * (1.05 * s + st), .2 * s, .18 * s, .26 * s, [.42, .38, .3], 0, 6);
      for (const [f, q] of [[.55, .55], [.55, -.55], [-.55, .55], [-.55, -.55]]) M.blob(x + fx * f * s + sx * q * s, g + .16 * s, z + fz * f * s + sz * q * s, .16 * s, .18 * s, .16 * s, [.4, .36, .28], 0, 5); }
    else { /* a giant Gallotia lizard: dark, long tail curling, head lifted, basking */ const tl = Math.sin(t * 1.5 + b.ph) * .35, hb = Math.max(0, Math.sin(t * 2.4 + b.ph)) * .08 * s;
      M.blob(x, g + .16 * s, z, .2 * s, .13 * s, .45 * s, [.2, .19, .16], 0, 6); M.blob(x + fx * .55 * s, g + .2 * s + hb, z + fz * .55 * s, .12 * s, .1 * s, .2 * s, [.24, .22, .17], 0, 6);
      for (let k = 1; k <= 4; k++) { const bend = tl * k * .25; M.blob(x - fx * (.35 + k * .22) * s + sx * bend, g + .09 * s, z - fz * (.35 + k * .22) * s + sz * bend, (.1 - k * .018) * s, .06 * s, .14 * s, [.22, .2, .15], 0, 5); }
      for (const [f, q] of [[.25, .22], [.25, -.22], [-.2, .22], [-.2, -.22]]) M.blob(x + fx * f * s + sx * q * s, g + .05 * s, z + fz * f * s + sz * q * s, .07 * s, .05 * s, .07 * s, [.3, .27, .2], 0, 4);
      for (let k = 0; k < 3; k++) M.blob(x + sx * .16 * s + fx * (k * .15 - .1) * s, g + .18 * s, z + sz * .16 * s + fz * (k * .15 - .1) * s, .04 * s, .03 * s, .04 * s, [.55, .45, .2], 0, 4); } }
  if (v.volcano) { const [vx, vy, vz] = v.volcano; for (let k = 0; k < 14; k++) { const ph = (t * .08 + k / 14) % 1, r = 6 + ph * 22, y = vy + ph * 90, dr = ph * 30; M.blob(vx + dr * .8 + Math.sin(k) * 3, y, vz + dr * .3 + Math.cos(k) * 3, r, r * .7, r, tcMix112([.42, .4, .4], [.82, .82, .84], ph), 0, 7); } }
  for (const b of v.birds) { const a = b.a + t * b.w, x = cam.x + Math.cos(a) * b.r, z = cam.z + Math.sin(a) * b.r, y = SEA + b.y + Math.sin(t + b.r) * 2, fl = Math.sin(t * 6 + b.r) * .4, ca = -Math.sin(a), sa = Math.cos(a);
    M.tri([x, y, z], [x - sa * 1.2, y + fl, z + ca * 1.2], [x + ca * .4, y, z + sa * .4], [.2, .2, .22]); M.tri([x, y, z], [x + sa * 1.2, y + fl, z - ca * 1.2], [x + ca * .4, y, z + sa * .4], [.2, .2, .22]); }
}

/* ---------- FAR FUTURE: open ocean ---------- */
function tcFutureStatic112(M, cam) { tcSea112(M, cam.x, cam.z, SEA + .2, [.04, .2, .34], 2500); return {}; }
/* The sea as a grid near the eye and wide skirts beyond. Fog is worked out per vertex, so one huge quad took the fog colour
   at all four far corners and the whole sea looked like sky. Cells grow with distance; a faint swell tints them. */
function tcSea112(M, cx, cz, y, col, S0) {
  const edges = []; for (let d = 0; d <= 560; d += d < 120 ? 20 : d < 300 ? 40 : 65) edges.push(d); const E = edges[edges.length - 1], ax = [...edges.slice(1).reverse().map(d => -d), ...edges];
  const tint = (x, z) => { const w = .5 + .5 * Math.sin(x * .043 + z * .029) * Math.sin(z * .037 - x * .017); return [col[0] * (.92 + .12 * w), col[1] * (.93 + .12 * w), col[2] * (.94 + .1 * w)]; };
  for (let i = 0; i < ax.length - 1; i++) for (let j = 0; j < ax.length - 1; j++) { const x0 = cx + ax[i], x1 = cx + ax[i + 1], z0 = cz + ax[j], z1 = cz + ax[j + 1];
    if (Math.hypot((x0 + x1) / 2 - cx, (z0 + z1) / 2 - cz) > 15 && Math.max(tcH112((x0 + x1) / 2, (z0 + z1) / 2), tcH112(x0, z0), tcH112(x1, z1)) > y + 3) continue; /* well under land: skip */
    M.quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], tint((x0 + x1) / 2, (z0 + z1) / 2), 0, [0, 1, 0]); }
  for (const [a, b, c, d] of [[-S0, -S0, S0, -E], [-S0, E, S0, S0], [-S0, -E, -E, E], [E, -E, S0, E]]) M.quad([cx + a, y, cz + b], [cx + c, y, cz + b], [cx + c, y, cz + d], [cx + a, y, cz + d], col, 0, [0, 1, 0]);
}
function tcFutureSetup112(v, R) { const cam = v.cam, yaw = cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw), dol = [];
  for (let k = 0; k < 5; k++) dol.push({ x: cam.x + fx * (16 + k * 3) + sx * (-8 + k * 3.5), z: cam.z + fz * (16 + k * 3) + sz * (-8 + k * 3.5), ph: k * .7 + R(), dir: [sx, sz] });
  const birds = []; for (let k = 0; k < 5; k++) birds.push({ a: R() * 6.28, r: 15 + R() * 30, y: 2 + R() * 6, w: .2 + R() * .2 });
  Object.assign(v, { dol, birds, whale: { x: cam.x + fx * 60 - sx * 25, z: cam.z + fz * 60 - sz * 25 }, fish: { x: cam.x + fx * 10 + sx * 6, z: cam.z + fz * 10 + sz * 6, dir: [sx, sz] } });
}
const tcWave112 = (x, z, t) => .32 * Math.sin(x * .19 + t * 1.3) + .22 * Math.sin(z * .23 - t * 1.1) + .12 * Math.sin((x + z) * .41 + t * 2.1);
function tcFutureDyn112(M, v, t) { const cam = v.cam, st = 2.5, N = 36, base = SEA + .55, x0 = Math.floor(cam.x / st) * st - N / 2 * st, z0 = Math.floor(cam.z / st) * st - N / 2 * st;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const xa = x0 + i * st, za = z0 + j * st, xb = xa + st, zb = za + st, a = tcWave112(xa, za, t), b = tcWave112(xb, za, t), c = tcWave112(xb, zb, t), d = tcWave112(xa, zb, t), hm = (a + b + c + d) / 4;
    const col = hm > .35 ? [.55, .7, .78] : tcMix112([.04, .2, .34], [.1, .34, .48], (hm + .6) / 1.2); M.quad([xa, base + a, za], [xb, base + b, za], [xb, base + c, zb], [xa, base + d, zb], col, 0); }
  for (const d of v.dol) { const ph = ((t * .5 + d.ph) % 2.2) / 2.2; if (ph > .5) continue; const k = ph / .5, x = d.x + d.dir[0] * (t * 4), z = d.z + d.dir[1] * (t * 4), arc = Math.sin(k * Math.PI), y = base - .6 + arc * 1.6, ax = x + d.dir[0] * (k - .5) * 3, az = z + d.dir[1] * (k - .5) * 3;
    M.blob(ax, y, az, .55, .42, .55, [.36, .4, .46], 0, 7); M.blob(ax + d.dir[0] * .9, y - .1 + (.5 - k) * .5, az + d.dir[1] * .9, .35, .3, .35, [.4, .44, .5], 0, 6); M.blob(ax - d.dir[0] * .9, y - .15 - (.5 - k) * .5, az - d.dir[1] * .9, .3, .25, .3, [.34, .38, .44], 0, 6);
    M.tri([ax, y + .3, az], [ax - d.dir[0] * .4, y + .75, az - d.dir[1] * .4], [ax - d.dir[0] * .3, y + .3, az - d.dir[1] * .3], [.3, .34, .4]); }
  { const w = v.whale, ph = (t % 6) / 6, up = Math.sin(Math.min(1, ph * 1.6) * Math.PI); M.blob(w.x, base - 1.6 + up * 1.5, w.z, 4, 1.4, 9, [.2, .22, .26], 0, 9);
    if (ph > .15 && ph < .55) for (let k = 0; k < 6; k++) { const q = (ph - .15) / .4; M.blob(w.x + Math.sin(k) * .6, base + 1 + k * 1.2 * q, w.z - 6 + Math.cos(k) * .6, .8 + k * .25 * q, .7, .8 + k * .25 * q, [.92, .95, .97], 0, 6); } }
  { const f = v.fish, ph = (t % 2.5) / 2.5; if (ph < .4) { const k = ph / .4, x = f.x + f.dir[0] * k * 12, z = f.z + f.dir[1] * k * 12, y = base + Math.sin(k * Math.PI) * 1.2; M.blob(x, y, z, .12, .08, .3, [.5, .6, .7], 0, 5); M.tri([x - .5, y, z], [x + .5, y, z], [x, y + .05, z + .2], [.7, .8, .9]); } }
  for (const b of v.birds) { const a = b.a + t * b.w, x = cam.x + Math.cos(a) * b.r, z = cam.z + Math.sin(a) * b.r, y = SEA + b.y + Math.sin(t * .7 + b.r) * 1.2, ca = -Math.sin(a), sa = Math.cos(a), tilt = Math.sin(t * 1.3 + b.r) * .3;
    M.tri([x, y, z], [x - sa * 1.1, y + tilt, z + ca * 1.1], [x + ca * .35, y, z + sa * .35], [.25, .23, .22]); M.tri([x, y, z], [x + sa * 1.1, y - tilt, z - ca * 1.1], [x + ca * .35, y, z + sa * .35], [.92, .92, .9]); }
}

/* ---------- running a vision ---------- */
function tcOverlay112(a) { let o = TC112.ov; if (!o) { o = TC112.ov = document.createElement('div'); o.id = 'tc112'; o.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:60;opacity:0;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.98),rgba(205,222,240,.92) 60%,rgba(150,170,195,.9));transition:none'; document.body.appendChild(o); } o.style.opacity = String(Math.max(0, Math.min(1, a))); o.style.display = a > .001 ? 'block' : 'none'; }
function tcLitTex112() { if (TC112.lit) return TC112.lit; const d = new Uint8Array(256 * 4); let s = 9; for (let i = 0; i < 256; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const on = i === 0 || (s >>> 8) % 100 < 46 ? 255 : 0; d[i * 4] = on; d[i * 4 + 3] = 255; }
  const tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return (TC112.lit = tx); }
/* ---------- the time lens: the same island, drawn by the game's own renderer, at another time ----------
   Nothing is moved and nothing is recreated. The island's own chunk meshes (terrain, cliffs, sand, the grass blades,
   flowers and stones on them, the shore water) are built once more by the game's own mesher from a copy of the world
   with everything anyone built taken out: walls, floors and roofs go, paths and fields go back to grass, the ground
   under a house closes over as grass. Roads, lots, house skins, levelled pads and road banks are lifted for the
   rebuild. The island's own trees are drawn by the game's own tree pass, the sea by its own water. The live world is
   put back exactly as it was before the frame ends; only the copies stay, as GPU buffers. */
const TC_KEEP112 = new Set(['grass', 'dirt', 'stone', 'sand', 'water', 'leaves', 'coal_ore', 'iron_ore', 'bush'].map(n => BID[n]).filter(Boolean));
const TC_SOIL112 = new Set(['path', 'cpath', 'farm0', 'farm1', 'farm2', 'farm3'].map(n => BID[n]).filter(Boolean));
const TC_GROUND112 = new Set([GRASS, DIRT, STONE, SAND, BID.coal_ore, BID.iron_ore]);
function tcEmpty112(fn) {
  const W = world.slice(), TH = terrainHeights.slice(), TO = topOpq.slice(), TA = topAny.slice(), RT = roadT.slice(), RG = roadG.slice(), RFt = roadFoot.slice(), LA = lotAt.slice(); let changed = -1;
  const sk = skinCells, rfw = RF.w, wv = worldVer, lotsS = lots.splice(0), L12 = HH.life1205, wh = L12 && L12.worldHomes, N = SX * SZ, cols = new Set();
  try {
    const S0 = TC112.snap && TC112.snap.seed === SEED ? TC112.snap : null;
    if (S0) { /* the island as it was made; a felled tree's trunk goes with the tree (the trees are drawn from today's) */
      const MH = [...TC112.mouth].map(i => [i, terrainHeights[i]]); let n = 0; changed = -1; for (let i = 0; i < world.length; i++) { let b = S0.w[i]; if (b === LOG && !treeTrunkCells.has(i)) b = AIR; if (world[i] !== b) n++; world[i] = b; }
      terrainHeights.set(S0.th); for (const [i, h] of MH) terrainHeights[i] = h; for (let z = 0; z < SZ; z++) for (let x = 0; x < SX; x++) recalcCol(x, z); changed = n; }
    else for (let i = 0; i < world.length; i++) { const b = world[i]; if (!b || TC_KEEP112.has(b) || (b === LOG && treeTrunkCells.has(i))) continue; world[i] = TC_SOIL112.has(b) ? GRASS : AIR; cols.add(i % N); }
    if (!S0) for (const ci of cols) { const x = ci % SX, z = (ci / SX) | 0; let top = -1; for (let y = SY - 1; y >= 0; y--) if (TC_GROUND112.has(world[IDX(x, y, z)])) { top = y; break; }
      if (top >= 0) { if (world[IDX(x, top, z)] === DIRT && world[IDX(x, top + 1, z)] === AIR) world[IDX(x, top, z)] = GRASS; terrainHeights[ci] = top; } recalcCol(x, z); }
    roadT.fill(0); roadG.fill(0); roadFoot.fill(0); lotAt.fill(0); skinCells = null; RF.w = null; worldVer = -112000 - (TC112.built | 0) - 1;
    if (L12 && wh) try { L12.worldHomes = () => []; } catch (_) {}
    return fn(changed >= 0 ? changed : cols.size);
  } finally {
    world.set(W); terrainHeights.set(TH); topOpq.set(TO); topAny.set(TA); roadT.set(RT); roadG.set(RG); roadFoot.set(RFt); lotAt.set(LA); skinCells = sk; RF.w = rfw; worldVer = wv; lots.push(...lotsS);
    if (L12 && wh) try { L12.worldHomes = wh; } catch (_) {}
  }
}
/* the emptied island's ground height at every block corner, as the game's own smoothing draws it */
function tcGrid112() { const key = SEED + ':' + worldVer + ':' + TC112.caves.length; if (TC112.hgKey === key && TC112.hg) return;
  const t0 = performance.now(); TC112.hg = null;
  const hg = tcEmpty112(n => { TC112.cleared = n; const g = new Float32Array((SX + 1) * (SZ + 1)); for (let vz = 0; vz <= SZ; vz++) for (let vx = 0; vx <= SX; vx++) { const cx = Math.min(SX - 1, vx), cz = Math.min(SZ - 1, vz); g[vx + vz * (SX + 1)] = naturalCornerY(vx, vz, terrainHeights[cx + cz * SX] + 1); } return g; });
  TC112.hg = hg; TC112.hgKey = key; TC112.ms.grid = Math.round(performance.now() - t0); }
function tcAltFree112() { const A = TC112.alt; if (!A) return; TC112.alt = null;
  for (const c of A.ch) for (const m of [c.op, c.wt, c.vg, c.deco, c.lod, ...c.rocks, ...c.flowers]) if (m && m.vb) { gl.deleteBuffer(m.vb); if (m.ib) gl.deleteBuffer(m.ib); } }
/* the chunk meshes of the emptied island; for 2026, U (the city's paved and built ground) drops the grass and stones there */
function tcAlt112(era, U) { const key = era + ':' + TC112.hgKey; if (TC112.alt && TC112.alt.key === key) return TC112.alt;
  tcAltFree112(); const t0 = performance.now(), A = { key, ch: [] };
  tcEmpty112(() => { TC112.altU = U || null; try { for (const c of chunks) { const q = { cx: c.cx, cz: c.cz, op: null, wt: null, vg: null, rocks: [null, null, null], flowers: [null, null, null], built: false }; buildChunkNow(q); A.ch.push(q); } } finally { TC112.altU = null; } });
  TC112.ms.alt = Math.round(performance.now() - t0); return (TC112.alt = A); }
{ const old = meshChunk; meshChunk = function (c) { const r = old.apply(this, arguments), U = TC112.altU;
    if (U && c._dv && c._di && c._di.length) { const V = c._dv, I = c._di, keep = []; for (let k = 0; k < I.length; k += 3) { const p = I[k] * 10, x = Math.floor(V[p]), z = Math.floor(V[p + 2]); if (x >= 0 && z >= 0 && x < SX && z < SZ && U[x + z * SX]) continue; keep.push(I[k], I[k + 1], I[k + 2]); } c._di = new I.constructor(keep); }
    return r; }; }
/* the city, built once for the island (and again only when the ground under it or the light changes) */
function tcCity112() { const key = TC112.hgKey + ':' + Math.round(phaseOf(tod) * 16); let C = TC112.city; if (C && C.key === key) return C;
  const t0 = performance.now(), M = tcLight112(tcMB112()), r = tcCityStatic112(M), arr = new Float32Array(M.V);
  if (!TC112.cbuf) TC112.cbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.cbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
  /* each street lamp throws (at night; faded in with the dark when drawn) a warm pool on the ground, drawn as added light */
  const L = tcMB112(), RR = [0, 1.2, 2.5, 3.8, 5.2, 6.6, 8], KK = [1, .86, .6, .36, .17, .06, 0], SEG = 20;
  for (const [lx, lz, ly] of M.lamps || []) { const pt = (rr, a) => { const x = lx + Math.sin(a) * rr, z = lz + Math.cos(a) * rr; return [x, (ly === undefined ? tcH112(x, z) + .1 : ly) + .3, z]; }, col = k => [.62 * k, .42 * k, .2 * k];
    for (let i = 0; i < RR.length - 1; i++) for (let j = 0; j < SEG; j++) { const a0 = j / SEG * 6.2832, a1 = (j + 1) / SEG * 6.2832;
      L.quad(pt(RR[i], a0), pt(RR[i], a1), pt(RR[i + 1], a1), pt(RR[i + 1], a0), [col(KK[i]), col(KK[i]), col(KK[i + 1]), col(KK[i + 1])], 0, [0, 1, 0]); } }
  const pa = new Float32Array(L.V); if (!TC112.pbuf) TC112.pbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.pbuf); gl.bufferData(gl.ARRAY_BUFFER, pa, gl.STATIC_DRAW);
  C = TC112.city = Object.assign(r, { key, n: arr.length / 10, pn: pa.length / 10, parked: M.cars || [] }); TC112.ms.city = Math.round(performance.now() - t0); return C; }
/* the people's bodies are built before the vision opens, while the light is still white */
function tcWarm112(v) { const base = HU.res; try { for (const p of v.people) { HU.res = Math.max(.3, base * .6); meshFor(p.dn, 30, 'everyday', null); } for (const p of v.tour) { HU.res = base; meshFor(p.dn, 30, 'everyday', null); } } finally { HU.res = base; } }
/* drawing the island: the game's own passes, with the island's moods (dread fog, sea fog) and anything built held back */
function tcHold112(fn, U, era, fog) {
  const sf = setFogU, F = typeof FOG119 !== 'undefined' ? FOG119 : null, fon = F && F.on;
  const tc = treeCanopies.slice(), ts = treeSaplings.splice(0), segs = net.segs.splice(0), pr = props.splice(0), sci = SC82.items;
  setFogU = function (p) { tcFogU112(p, fog[0], fog[1], fog[2]); }; if (F) F.on = false;
  if (U) { treeCanopies.length = 0; for (const t of tc) { const x = Math.floor(t.x), z = Math.floor(t.z); if (!(x >= 0 && z >= 0 && x < SX && z < SZ && U[x + z * SX])) treeCanopies.push(t); } }
  if (era === 'now') SC82.items = [];   /* the vale's wild scatter would poke through the paving */
  try { return fn(); } finally { setFogU = sf; if (F) F.on = fon; treeCanopies.length = 0; treeCanopies.push(...tc); treeSaplings.push(...ts); net.segs.push(...segs); props.push(...pr); SC82.items = sci; }
}
function tcLand112(v, sk, amb, fn, ff, fc, far) { const A = v.lens; if (!A) return [];
  const vis = []; for (const c of A.ch) { const x0 = c.cx * CH, z0 = c.cz * CH; if (frusBox(x0, -2, z0, x0 + CH, SY, z0 + CH)) vis.push(c); }
  const drawM = m => { gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.vertexAttribPointer(progT.a.aPos, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(progT.a.aUV, 2, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(progT.a.aL, 3, gl.FLOAT, false, 32, 20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.drawElements(gl.TRIANGLES, m.n, m.idx32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); };
  tcHold112(() => {
    gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK); gl.frontFace(gl.CCW);
    gl.useProgram(progT.p); enableAttrs(progT.a.aPos, progT.a.aUV, progT.a.aL); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniformMatrix4fv(progT.u.uVP, false, mVP); gl.uniform3f(progT.u.uCam, camEx, camEy, camEz); gl.uniform1i(progT.u.uTex, 0);
    /* the sand is gold only in 2026: the resort beaches' Saharan sand; before, the island's shores are black basalt sand */
    if (progT.u.uG9Gold) gl.uniform1f(progT.u.uG9Gold, v.era === 'now' ? 1 : 0);
    gl.uniform3fv(progT.u.uSkyCol, sk.sc); gl.uniform1f(progT.u.uSkyLevel, sk.lvl); gl.uniform1f(progT.u.uAmb, amb); gl.uniform1f(progT.u.uAlpha, 1); gl.uniform1f(progT.u.uCut, .5); gl.uniform4f(progT.u.uClip, 0, 0, 0, 999);
    tcFogU112(progT, fn, ff, fc); if (typeof SHD !== 'undefined' && SHD.on) gl.uniform1f(SHD.on, 0); if (progT.u.uDbgP) gl.uniform1f(progT.u.uDbgP, 0);
    const X = TC112.dbg || {}; if (!X.noTerrain) { for (const c of vis) if (c.op) drawM(c.op); try { seaFloor(drawM); } catch (_) {} }
    if (progT.u.uG9Gold) gl.uniform1f(progT.u.uG9Gold, 0);
    /* grass blades, flowers and stones */
    const pr = vProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aW); gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform1f(pr.u.uTime, (performance.now() / 1000) % 600); gl.uniform1f(pr.u.uWind, windNow()); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz);
    gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uSunF, .9); tcFogU112(pr, fn, ff, fc); gl.disable(gl.CULL_FACE);
    for (const c of vis) { const m = X.noDeco ? null : c.deco; if (!m) continue; const mx = c.cx * CH + 8 - camEx, mz = c.cz * CH + 8 - camEz; if (mx * mx + mz * mz > 90 * 90) continue;
      gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(pr.a.aW, 1, gl.FLOAT, false, 40, 36);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.drawElements(gl.TRIANGLES, m.n, m.idx32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); }
    gl.enable(gl.CULL_FACE);
    /* the island's own trees; in 2026, also the city's street trees, of the same kinds and drawn the same way */
    if (!X.noTrees) drawTreesI(far, sk, amb, fn, ff, fc);
    if (v.trees && v.trees.length) { const now = performance.now() / 1000, season = treeSeason();
      for (const t of v.trees) { const dx = t.x - camEx, dz = t.z - camEz; if (dx * dx + dz * dz > far * far || !frusSphere(t.x, (t.y || 0) + t.h * .5, t.z, t.h)) continue;
        const k = season + ':' + t.sp + ':' + t.h; if (!t._mc || t._mc.k !== k) t._mc = { k, P: treeModel(t.sp, t.h, t.seed, season) }; treeInst(t._mc.P, t.x, t.y === undefined ? tcH112(t.x, t.z) : t.y, t.z, 0, 1, 0, now); }
      ibFlush({ sk, amb, fogNear: fn, fogFar: ff, fogCol: fc, noCull: true }); }
  }, v.era === 'now' && TC112.city ? TC112.city.U : null, v.era, [fn, ff, fc]);
  return vis; }
function tcWater112(vis, sk, amb, fn, ff, fc) {
  const drawM = m => { gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.vertexAttribPointer(progT.a.aPos, 3, gl.FLOAT, false, 32, 0); gl.vertexAttribPointer(progT.a.aUV, 2, gl.FLOAT, false, 32, 12); gl.vertexAttribPointer(progT.a.aL, 3, gl.FLOAT, false, 32, 20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.drawElements(gl.TRIANGLES, m.n, m.idx32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0); };
  gl.useProgram(progT.p); enableAttrs(progT.a.aPos, progT.a.aUV, progT.a.aL); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniformMatrix4fv(progT.u.uVP, false, mVP); gl.uniform3f(progT.u.uCam, camEx, camEy, camEz);
  gl.uniform3fv(progT.u.uSkyCol, sk.sc); gl.uniform1f(progT.u.uSkyLevel, sk.lvl); gl.uniform1f(progT.u.uAmb, amb); tcFogU112(progT, fn, ff, fc); if (typeof sea16Water === 'function') sea16Water(sk, ff);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(progT.u.uAlpha, .66); gl.uniform1f(progT.u.uCut, 0);
  if (progT.uT) gl.uniform1f(progT.uT, (performance.now() / 1000) % 600); if (progT.uCamF) gl.uniform3f(progT.uCamF, camEx, camEy, camEz);
  for (const c of vis) if (c.wt) drawM(c.wt); try { seaRing(drawM); } catch (_) {}
  gl.depthMask(true); gl.disable(gl.BLEND); }
/* the people of 2026, the game's own MakeHuman bodies */
function tcCrowd112(v, t, sk, amb, fn, ff, fc, nightK) { if (S.people === false || !v.people) return;
  const list = tcPeople112(v, t).map(p => (p.d2 = (p.x - camEx) * (p.x - camEx) + (p.z - camEz) * (p.z - camEz), p)).filter(p => p.d2 < 60 * 60 && frusSphere(p.x, p.y + .9, p.z, 1.2)).sort((a, b) => a.d2 - b.d2).slice(0, 32);
  const base = HU.res, sf = setFogU; setFogU = function (p) { tcFogU112(p, fn, ff, fc); };
  try { for (const p of list) { HU.res = p.d2 < 49 ? base : Math.max(.3, base * .6);
      drawHumanMesh(p.dn, 30, 'everyday', null, p.x, p.y, p.z, p.yaw, p.anim, p.mvf, t + (p.dn.uid % 100), p.o, { vp: mVP, sc: sk.sc, lvl: sk.lvl, amb, sunF: 1, bl: .35 * nightK, fogNear: fn, fogFar: ff, fogCol: fc, a: 1 }); }
    TC112.drawn = list.length; } finally { HU.res = base; setFogU = sf; restoreProgE(); } }
function tcStart112(c, era) {
  if (TC112.vis) return false; if (!era && TC112.next) { era = TC112.next; TC112.next = null; } era = era || ['now', 'past', 'future'][Math.floor(Math.random() * 3)];
  /* you stand where you stood, at the mouth of the cave, looking out: only the time is different */
  const kc = (c.kF || 0) - 1.2, x = c.mx + c.dx * kc, z = c.mz + c.dz * kc, yaw = c.yaw;
  const v = TC112.vis = { c, era, t0: performance.now(), px: P.x, py: P.y, pz: P.z, show: false, built: false, cam: { x, z, yaw, y: 0 }, seed: (Math.random() * 1e9) | 0, n: 0, hold: !!TC112.holdNext }; TC112.holdNext = false;
  P.yaw = yaw; P.pitch = era === 'future' ? -.05 : era === 'now' ? -.02 : -.12; v.vy = P.yaw; v.vp = P.pitch; try { tcMist112(0); } catch (_) {}
  TC112.seen++; TC112.eras[era] = (TC112.eras[era] || 0) + 1; tcHum112(1, .12);
  if (era === 'future') tcMapHold112(true);
  try { HH.run('timecave:vision', { era, cave: c.id }); } catch (_) {}
  return true;
}
/* the light of the hour the vision opens on: the sun by day, the moon (weaker) by night, and the sky the glass reflects */
function tcLight112(M) { const a = phaseOf(tod) * 6.28318, day = Math.sin(a) > -.05, sx = day ? Math.cos(a) : -Math.cos(a), sz = day ? .3 : -.3, l = Math.hypot(sx, sz) || 1, dd = clamp(skyDay(), 0, 1);
  M.sun = [sx / l, day ? 1 : .45, sz / l]; M.sky = tcMix112([.07, .09, .15], [.58, .7, .84], dd); return M; }
/* what a vision needs, made while the white light holds: the emptied island, the city on it (2026), the volcano (the
   past) or the open sea (the far future), and the moving things. Moving things (cars, walkers, beasts) are new each visit. */
function tcBuild112(v) {
  let sd = v.seed >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const cam = v.cam; v.lens = null; v.n = 0; v.pn = 0; v.trees = null;
  if (v.era !== 'future') tcGrid112();
  cam.y = v.era === 'future' ? SEA + 1.35 : tcH112(cam.x, cam.z) + 1.62;
  if (v.era === 'now') { const C = tcCity112(); v.crane = C.crane; v.sites = C.sites; v.trees = C.trees; v.pn = C.pn; tcNowSetup112(v, R); v.lens = tcAlt112('now', C.U); tcWarm112(v); }
  else { const M = tcLight112(tcMB112());
    if (v.era === 'past') { const extra = tcPastStatic112(M, cam, R); tcPastSetup112(v, R); v.volcano = extra.volcano; v.lens = tcAlt112('past', null); }
    else { tcFutureStatic112(M, cam); tcFutureSetup112(v, R); }
    const arr = new Float32Array(M.V); if (!TC112.sbuf) TC112.sbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.sbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); v.n = arr.length / 10; }
  TC112.verts = v.era === 'now' ? TC112.city.n : v.n; TC112.built++; v.built = true;
}
/* the far future has no map: the corner map is put away (and not drawn) while it plays, and the full map will not open */
function tcMapHold112(on) { try { if (on) MM111.hold.add('timecave-future'); else MM111.hold.delete('timecave-future'); } catch (_) {} }
if (typeof map8Open === 'function') { const _mo = map8Open; map8Open = function () { if (TC112.vis && TC112.vis.era === 'future') return; return _mo.apply(this, arguments); }; }
function tcStop112() { const v = TC112.vis; if (!v) return; TC112.vis = null; tcMapHold112(false); tcOverlay112(0); tcAmbStop112(); if (v.c) v.c.armed = false; TC112.cool = performance.now() + 15000; }
/* the clock of a vision: a white flash in, six seconds there, a flash out. The making happens inside the white and its
   time is not taken from the six seconds. */
function tcTick112() {
  const v = TC112.vis; if (!v) return; if (v.hold && v.show) v.t0 = performance.now() - 3000; const t = (performance.now() - v.t0) / 1000;
  if ((!running || paused || inMenu) && !v.hold) { tcStop112(); return; }
  P.x = v.px; P.y = v.py; P.z = v.pz; P.vx = P.vy = P.vz = 0;
  /* the view is the vision's: a story event that turns the player (a landing, a cutscene) does not swing it; the sticks do */
  if (v.vy !== undefined && (Math.abs(P.pitch - v.vp) > .3 || Math.abs(Math.atan2(Math.sin(P.yaw - v.vy), Math.cos(P.yaw - v.vy))) > .45)) { P.yaw = v.vy; P.pitch = v.vp; }
  v.vy = P.yaw; v.vp = P.pitch;
  if (t < .45) tcOverlay112(t / .45);
  else if (t < 6.9) { if (!v.show) { const b0 = performance.now(); try { tcBuild112(v); } catch (e) { tcErr112('build', e); tcStop112(); return; } v.buildMs = performance.now() - b0; v.t0 += v.buildMs; v.show = true; tcAmb112(v.era); tcHum112(0); tcOverlay112(1); return; }
    tcOverlay112(t < .95 ? 1 - (t - .45) / .5 : t > 6.45 ? (t - 6.45) / .45 : 0); }
  else if (t < 7.4) { if (v.show) { v.show = false; tcAmbStop112(); tcHum112(1, .08); } tcOverlay112(1 - (t - 6.9) / .5); }
  else tcStop112();
}
/* The vision's fog, set straight on the program. setFogU is wrapped by the island's own moods (the night dread pulls the
   fog in to a few dozen metres, sea fog thickens it, flying stretches it); none of them belong to another time. */
function tcFogU112(p, near, far, col) { const u = p.u; gl.uniform3f(u.uFogCol, col[0], col[1], col[2]); gl.uniform1f(u.uFogNear, near); gl.uniform1f(u.uFogFar, far);
  if (u.uSat) gl.uniform1f(u.uSat, S.soft); if (u.uLk) gl.uniform4f(u.uLk, 0, 0, 0, 0); if (u.uLush) gl.uniform1f(u.uLush, 0); if (u.uShd) gl.uniform1f(u.uShd, 0); }
function tcRender112() {
  const v = TC112.vis, W = cv.width, H = cv.height; gl.viewport(0, 0, W, H);
  /* the island's own sun shadows (light116) are a map of the present-day world: they must not fall on another time */
  try { if (typeof l116SetOff === 'function' && typeof L116 !== 'undefined') { l116SetOff(); L116.lastOn = 0; L116.active = false; } } catch (_) {}
  /* the island's sea-fog weather is not the vision's: the sky is read with it off */
  let sk; { const F = typeof FOG119 !== 'undefined' ? FOG119 : null, on = F && F.on; if (F) F.on = false; try { sk = skyState(); } finally { if (F) F.on = on; } }
  const t = (performance.now() - v.t0) / 1000, cam = v.cam, far = v.era === 'future' ? 420 : 300, fogCol = sk.hor;
  const bob = v.era === 'future' ? tcWave112(cam.x, cam.z, t) * .8 : 0, CY = P.yaw, CP = P.pitch + (v.era === 'future' ? Math.sin(t * 1.1) * .03 : 0);
  camEx = cam.x; camEy = cam.y + bob; camEz = cam.z;
  const asp = W / H, fovy = camFovY(asp); persp(mProj, fovy, asp, .08, 2600); const vb = viewM(mView, camEx, camEy, camEz, CY, CP); mmul(mVP, mProj, mView); frusUpdate(mVP); viewM(mVr, 0, 0, 0, CY, CP); mmul(mVPs, mProj, mVr);
  gl.clearColor(fogCol[0], fogCol[1], fogCol[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.depthMask(true);
  /* sky, sun, moon and stars, as the game draws them */
  gl.disable(gl.DEPTH_TEST); gl.useProgram(progS.p); enableAttrs(progS.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.vertexAttribPointer(progS.a.aQ, 2, gl.FLOAT, false, 0, 0);
  gl.uniform3fv(progS.u.uF, vb.f); gl.uniform3fv(progS.u.uR, vb.r); gl.uniform3fv(progS.u.uU, vb.u); gl.uniform1f(progS.u.uTan, Math.tan(fovy / 2)); gl.uniform1f(progS.u.uAsp, asp); gl.uniform3fv(progS.u.uTop, sk.top); gl.uniform3fv(progS.u.uHor, sk.hor); if (typeof sea16Sky === 'function') sea16Sky(sk, 1); gl.drawArrays(gl.TRIANGLES, 0, 6);
  gl.useProgram(progP.p); enableAttrs(progP.a.aDir); gl.uniformMatrix4fv(progP.u.uVP, false, mVPs); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const nightA = 1 - smooth(-.05, .2, sk.s); if (nightA > .02) { gl.bindBuffer(gl.ARRAY_BUFFER, starBuf); gl.vertexAttribPointer(progP.a.aDir, 3, gl.FLOAT, false, 0, 0); gl.uniform1f(progP.u.uSize, Math.min(maxPt, Math.max(1.5, 2 * rScale))); gl.uniform4f(progP.u.uCol, 1, 1, .92, nightA * .85); gl.drawArrays(gl.POINTS, 0, 170); }
  const a = phaseOf(tod) * 6.28318, sd = [Math.cos(a), Math.sin(a), .3], sl = Math.hypot(...sd); sd[0] *= 100 / sl; sd[1] *= 100 / sl; sd[2] *= 100 / sl; gl.bindBuffer(gl.ARRAY_BUFFER, pointBuf); gl.vertexAttribPointer(progP.a.aDir, 3, gl.FLOAT, false, 0, 0);
  if (sd[1] > -8) { gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sd), gl.DYNAMIC_DRAW); gl.uniform1f(progP.u.uSize, Math.min(maxPt, 60 * rScale)); gl.uniform4f(progP.u.uCol, 1, .95, .8, 1); gl.drawArrays(gl.POINTS, 0, 1); }
  if (sd[1] < 8) { gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-sd[0], -sd[1], -sd[2]]), gl.DYNAMIC_DRAW); gl.uniform1f(progP.u.uSize, Math.min(maxPt, 42 * rScale)); gl.uniform4f(progP.u.uCol, .86, .9, 1, .95); gl.drawArrays(gl.POINTS, 0, 1); }
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  const nightK = 1 - clamp(skyDay(), 0, 1), amb = Math.max(.09 + S.bright * .34, v.era === 'now' ? .28 * nightK : .14 * nightK), fn = far * (.45 + .3 * nightK), ff = far * (1 + .5 * nightK);
  /* the island itself: its ground, grass, trees, from the emptied copy */
  const vis = tcLand112(v, sk, .09 + S.bright * .34, fn, ff, fogCol, far);
  if (v.era !== 'future') try { scDraw112(sk, .09 + S.bright * .34, fn, ff, fogCol, true); } catch (e) { tcErr112('seadraw', e); }
  /* what this time adds: the still part once, the moving part every frame */
  const M = tcLight112(tcMB112()); if (v.era === 'now') tcNowDyn112(M, v, t); else if (v.era === 'past') tcPastDyn112(M, v, t); else tcFutureDyn112(M, v, t);
  if (!TC112.dyn || TC112.dyn.length < M.V.length) TC112.dyn = new Float32Array(Math.ceil(M.V.length * 1.3)); TC112.dyn.set(M.V); const dyn = TC112.dyn.subarray(0, M.V.length);   /* one list for the whole look: a new one each picture was 135 MB in six seconds (31 Dec 2026) */
  if (!TC112.dbuf) TC112.dbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.dbuf); gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
  const pr = hsProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aE);
  { const uw = gl.getUniformLocation(pr.p, 'uTmV'); if (uw) gl.uniform1f(uw, (performance.now() / 1000) % 1000); }
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uSunF, 1);
  gl.uniform1f(pr.u.uGlow, clamp(1 - skyDay() * 1.7, 0, 1)); gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, tcLitTex112()); gl.uniform1i(pr.u.uLit, 4); gl.uniform1f(pr.u.uTm, (performance.now() / 1000) % 600); gl.activeTexture(gl.TEXTURE0);
  tcFogU112(pr, fn, ff, fogCol); gl.disable(gl.CULL_FACE);
  const draw = (buf, n) => { if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(pr.a.aE, 1, gl.FLOAT, false, 40, 36); gl.drawArrays(gl.TRIANGLES, 0, n); };
  /* the paving lies on the real ground: pulled a little toward the eye so the ground does not show through it */
  if (v.era === 'now') { gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2); if (!(TC112.dbg && TC112.dbg.noCity)) draw(TC112.cbuf, TC112.city.n); gl.disable(gl.POLYGON_OFFSET_FILL); } else draw(TC112.sbuf, v.n);
  draw(TC112.dbuf, dyn.length / 10);
  if (v.pn && nightK > .03) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.uniform1f(pr.u.uAmb, nightK); gl.uniform1f(pr.u.uSunF, 0); gl.uniform1f(pr.u.uGlow, 0);
    tcFogU112(pr, 1e5, 2e5, [0, 0, 0]); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-1, -2);
    draw(TC112.pbuf, v.pn); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); }
  gl.enable(gl.CULL_FACE);
  if (v.era === 'now') tcCrowd112(v, t, sk, .09 + S.bright * .34, fn, ff, fogCol, nightK);
  if (vis.length) tcWater112(vis, sk, .09 + S.bright * .34, fn, ff, fogCol);
}
{ const old = render; render = function () {
    const v = TC112.vis; if (v && v.show && v.built) { try { tcRender112(); return; } catch (e) { tcErr112('render', e); tcStop112(); } }
    const target = TC112.vis ? 0 : tcFogTarget112(); TC112.fog += (target - TC112.fog) * .05; TC112.rk = TC112.fog < .005 ? 0 : TC112.fog;
    try { tcMist112(inMenu || TC112.vis ? 0 : TC112.fog * .62); } catch (_) {}
    try { return old.apply(this, arguments); } finally { TC112.rk = 0; } }; }

/* once the game is running: anything that reshaped the ground after the island was made (a levelled plot, a path) may have
   filled a cave. Plain earth and rock is cleared again; a cave with anything built in it is left closed. */
function tcCheck112() {
  if (TC112.checked === SEED) return; TC112.checked = SEED; const soil = new Set([DIRT, STONE, GRASS, SAND, LEAVES]); /* leaves: one twig of a tree over the mouth left the whole cave closed (1 Jan 2027, island 513465036) */
  for (const c of TC112.caves) { const cells = [];
    for (let k = 0; k <= c.len; k++) for (let s = -1; s <= 1; s++) { const [a, b] = tcCell112(c.x, c.z, c.d, k, s); for (let y = c.g + 1; y <= c.g + 3; y++) { const w = world[IDX(a, y, b)]; if (w !== AIR) cells.push([a, y, b, w]); } }
    if (!cells.length) continue;
    if (cells.some(q => !soil.has(q[3]) || psolid[IDX(q[0], q[1], q[2])])) { c.closed = true; continue; }
    for (const [a, y, b] of cells) setBlock(a, y, b, AIR, false);
    for (let k = 0; k <= c.len; k++) { const [a, b] = tcCell112(c.x, c.z, c.d, k, 0); if (terrainHeights[a + b * SX] > c.g && world[IDX(a, c.g + 1, b)] === AIR && k <= 1) { terrainHeights[a + b * SX] = c.g; TC112.mouth.add(a + b * SX); try { recalcCol(a, b); } catch (_) {} } }
    c.reopened = true; }
}
/* ---------- the caves themselves: rough basalt round the mouth, along the walls and roof, drips; a drifting mist ---------- */
function tcDress112() {
  const M = tcMB112(); let sd = ((SEED | 0) ^ 0x5eed112) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const pal = [[.36, .37, .4], [.31, .32, .35], [.4, .4, .42], [.34, .34, .36], [.29, .3, .33], [.38, .37, .38]], moss = [.26, .34, .18];
  for (const c of TC112.caves) { if (c.closed || c.sea) continue;
    const at = (k, s, y) => c.dx ? [c.mx + c.dx * k, y, c.mz + s] : [c.mx + s, y, c.mz + c.dz * k];
    const ceil = k => { const [a, b] = tcCell112(c.x, c.z, c.d, Math.max(0, Math.round(k)), 0); return world[IDX(a, c.g + 4, b)] === AIR ? c.g + 5 : c.g + 4; };
    const half = k => c.wide && k >= c.len - 3 ? 2.5 : 1.5;
    const lump = (k, s, y, r, f, flat) => { const p = at(k, s, y), col = tcJit112(pal[Math.floor(R() * 6)], (.88 + R() * .2) * f); M.blob(p[0], p[1], p[2], r * (.85 + R() * .3), r * (flat || (.85 + R() * .3)), r * (.85 + R() * .3), col, 0, 8); };
    /* the mouth: a broken lintel and jambs, mossy where the light reaches */
    const c0 = ceil(0);
    for (let s = -2.3; s <= 2.3; s += .42) { lump(-.25 + R() * .2, s, c0 + .35 + R() * .3, .62 + R() * .3, .8); if (R() < .4) { const p = at(-.75, s, c0 + .95 + R() * .2); M.blob(p[0], p[1], p[2], .45, .3, .45, moss, 0, 6); } }
    for (const sg of [-1, 1]) for (let y = c.g + .9; y < c0 + .2; y += .45 + R() * .2) lump(-.2 + R() * .3, sg * (1.85 + R() * .15), y, .55 + R() * .25, .8);
    /* inside: the walls bulge, the roof hangs low in places, drips, rubble at the foot; darker the deeper it goes */
    for (let k = 0; k <= c.len + .4; k += .7 + R() * .3) { const f = Math.max(.28, 1 - Math.max(0, k) / (c.len + 1) * .78), W = half(k), cy = ceil(k);
      for (const sg of [-1, 1]) { lump(k, sg * (W + .28 + R() * .1), c.g + 1.3 + R() * (cy - c.g - 2.2), .6 + R() * .25, f * .8); if (R() < .6) lump(k + .3, sg * (W + .05), c.g + 1, .38 + R() * .15, f * .7, .6); }
      lump(k, (R() - .5) * 2 * (W - .6), cy + .3, .62 + R() * .25, f * .75, .7);
      if (R() < .55) { const p = at(k + R() * .4, (R() - .5) * 2 * (W - .4), cy), L = .25 + R() * .55; M.cyl(p[0], p[2], cy, cy - L, .1 + R() * .06, 5, tcJit112(pal[2], f), 0, .01, true); } }
    /* the back wall, ragged */
    for (let s = -half(c.len); s <= half(c.len); s += .5) for (let y = c.g + 1.2; y < c.g + 4; y += .9) lump(c.len + .75, s, y + R() * .3, .6 + R() * .2, .25); }
  const arr = new Float32Array(M.V); if (!TC112.dbufC) TC112.dbufC = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.dbufC); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
  TC112.dressN = arr.length / 10; TC112.dressFor = SEED + ':' + TC112.caves.length;
}
{ const old = drawHouses; drawHouses = function (sk, amb, fogNear, fogFar, fogCol) { const r = old.apply(this, arguments);
    try { if (TC112.caves.length && !TC112.vis) { const n = tcNearest112(); if (n && n.r.d < 70) {
        if (TC112.dressFor !== SEED + ':' + TC112.caves.length) tcDress112();
        if (TC112.dressN) { const pr = hsProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aE); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.dbufC);
          gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(pr.a.aE, 1, gl.FLOAT, false, 40, 36);
          gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb); gl.uniform1f(pr.u.uSunF, 1); gl.uniform1f(pr.u.uGlow, 0);
          setFogU(pr, fogNear, fogFar, fogCol); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, TC112.dressN); gl.enable(gl.CULL_FACE); } } } } catch (e) { tcErr112('dress', e); }
    return r; }; }
/* the mist: a soft pale veil at the edges of sight that thickens near a cave and drifts */
function tcMist112(a) { let o = TC112.mist; if (!o) { o = TC112.mist = document.createElement('div'); o.id = 'tcmist112';
    o.style.cssText = 'position:fixed;inset:-10%;pointer-events:none;z-index:0;opacity:0;display:none;background:radial-gradient(ellipse at 30% 60%,rgba(225,230,236,.0) 0,rgba(225,230,236,.55) 55%,rgba(210,216,224,.8) 100%),radial-gradient(ellipse at 75% 40%,rgba(235,238,242,.35) 0,rgba(235,238,242,0) 45%);';
    document.body.appendChild(o); }
  const t = performance.now() / 1000; o.style.transform = 'translate(' + (Math.sin(t * .13) * 3).toFixed(2) + '%,' + (Math.cos(t * .09) * 2).toFixed(2) + '%) scale(' + (1.04 + Math.sin(t * .21) * .03).toFixed(3) + ')';
  o.style.opacity = String(Math.max(0, Math.min(.7, a))); o.style.display = a > .01 ? 'block' : 'none'; }
/* walking in: a vision fires deep inside, once per visit */
HH.on('tick:after', function () {
  TC112.ticks = (TC112.ticks || 0) + 1;
  try { if (TC112.vis) { tcTick112(); return; } if (!running || paused || inMenu || !TC112.caves.length) { if (TC112.hum) tcHum112(0); return; }
    if (TC112.checked !== SEED) tcCheck112();
    const n = tcNearest112(); if (!n) return; tcHum112(TC112.fog);
    const r = n.r, c = n.c; if (r.t < .5 || Math.abs(r.s) > 2.6) c.armed = true;
    if (c.armed && r.t > Math.min(3, c.len - 2) && r.t < c.len + 1 && Math.abs(r.s) < 2.4 && Math.abs(P.y - c.g - 1) < 2.2 && !P.flying && performance.now() > TC112.cool) tcStart112(c);
  } catch (e) { tcErr112('tick', e); } }, { id: 'timecaves112-tick', owner: 'claudeA', order: 212000 });
HH.on('extSave:filter', function (d) { try { if (d && TC112.seen) d.timeCaves112 = { seen: TC112.seen, eras: TC112.eras }; } catch (_) {} return d; }, { id: 'timecaves112-save', owner: 'claudeA', order: 212000 });
HH.on('extLoad:filter', function (r, d) { try { const q = d && d.timeCaves112; TC112.seen = (q && q.seen) | 0; TC112.eras = Object.assign({ now: 0, past: 0, future: 0 }, q && q.eras); } catch (_) {} return r; }, { id: 'timecaves112-load', owner: 'claudeA', order: 212000 });
if (TC_QA112) window.__tc112 = { caves: () => TC112.caves.map(c => ({ id: c.id, x: c.x, z: c.z, g: c.g, dx: c.dx, dz: c.dz, len: c.len, knoll: !!c.knoll, closed: !!c.closed, reopened: !!c.reopened })), state: () => ({ ticks: TC112.ticks | 0, menu: !!(inMenu || paused), fogT: +tcFogTarget112().toFixed(3), vis: TC112.vis && { era: TC112.vis.era, show: TC112.vis.show, n: TC112.vis.n }, fog: +TC112.fog.toFixed(3), seen: TC112.seen, eras: TC112.eras, verts: TC112.verts, err: TC112.err, hum: !!TC112.hum, inside: (() => { const n = tcNearest112(); return n && { id: n.c.id, t: +n.r.t.toFixed(2), s: +n.r.s.toFixed(2), d: +n.r.d.toFixed(2) }; })() }),
  sites: () => (TC112.vis && TC112.vis.sites || []).map((q, i) => Object.assign({ i }, q)),
  hold: on => { if (TC112.vis) TC112.vis.hold = !!on; return !!TC112.vis; },
  /* the photograph camera: stand off a building at a distance and height, a turn round it, and look at a point on it */
  frame: (i, dist, turn, h, lookH) => { const v = TC112.vis, q = v && v.sites && v.sites[i]; if (!q) return false; const c0 = v.cam0 || (v.cam0 = { x: v.cam.x, z: v.cam.z, y: v.cam.y });
    const ty = q.yb + lookH, base = Math.atan2(c0.x - q.x, c0.z - q.z) + (turn || 0);
    /* a stand-off point with a clear line to the building: no other recorded building in the way, and not standing inside one */
    const clear = (x, y, z) => { for (let k = 0; k <= 24; k++) { const f = k / 24, px = x + (q.x - x) * f * .92, pz = z + (q.z - z) * f * .92, py = y + (ty - y) * f;
        for (const o of v.sites) { if (o === q) continue; const hw = o.w / 2 + 1.5; if (Math.abs(px - o.x) < hw && Math.abs(pz - o.z) < hw && py < o.top + 2) return false; } } return true; };
    let best = null; for (const d of [0, .3, -.3, .6, -.6, .9, -.9, 1.3, -1.3, 1.8, -1.8, 2.4, -2.4, 3.14]) { const a = base + d, x = q.x + Math.sin(a) * dist, z = q.z + Math.cos(a) * dist, y = Math.max(tcH112(x, z) + 1.7, q.yb + h);
      if (clear(x, y, z)) { best = { x, y, z }; break; } if (!best && d === 0) best = { x, y, z, blocked: true }; }
    v.cam.x = best.x; v.cam.z = best.z; v.cam.y = best.y; P.yaw = Math.atan2(-(q.x - best.x), -(q.z - best.z)); P.pitch = Math.atan2(ty - best.y, Math.hypot(q.x - best.x, q.z - best.z)); v.vy = P.yaw; v.vp = P.pitch; return !best.blocked; },
  look: (yaw, pitch) => { const v = TC112.vis; P.yaw = yaw; P.pitch = pitch; if (v) { v.vy = yaw; v.vp = pitch; } },
  vision: (i, era) => { const c = TC112.caves[i | 0]; return !!c && tcStart112(c, era); }, stop: tcStop112, ev: s => eval(s) };
/* [TIME CAVES v1.12] END */
