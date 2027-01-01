/* CAVES16: lava tubes under the island, on three levels, and the cave river under the island's river (Jessie, 16 Dec:
   "an underground network where the Pale ancestors live"; "make sure there's an underground cave river under the
   island river"; new worlds only).
   What, carved once when a world is made, from its seed (so nothing is saved, and the same seed gives the same caves):
     - Level II, the chambers: two or three wide, dry chambers under the massif's thickest rock, with flat floors where
       the smart Pale will build the homes of their past lives (step 4). Tubes join them.
     - Level I, the entrance tubes: from a chamber outward and gently up until the hillside falls to the tube's floor;
       there the tube opens as a mouth in the slope. Where the roof thins to nothing on the way, it has fallen in: a
       skylight (a jameo).
     - Level III, the deep tube and the cave river: from under the first chamber (a rubble slope leads down to it), north
       beneath the village to the river's head, where a shaft of water rises into the river-head pool as the spring, then
       on beneath the river toward the sea, ending in a flooded sump. Water runs in a channel between rock banks.
   Research: docs/CAVES.md. [S] Cueva del Viento's three stacked levels joined by accident; tubes with benches,
   breakdown and skylights (Jessie's photos); dyke-held groundwater coming out as springs. The river under the river and
   the spring shaft are [G].
   Shapes: arched tubes 3 to 6 wide and 3 to 5 tall, one-block benches, breakdown blocks; chambers are low domes.
   Keep-outs: the time caves and the river-head cave's own cells, anything built during generation (walls, terraces),
   mouths away from the village and the river's head, at least 3 blocks of rock under the surface (8 under the river).
   Walking: bodies in a tube are under the ground sheet, so they already use the block physics. Mouths, thin roofs and
   the spring shaft leave the smooth ground sheet (as the time caves do), and the founding of towns keeps away from the
   mouths (tcKeepOut112).
   New worlds only: terrain version 6 (009). An older world keeps its ground. window.__caves16() reports the layout.
   Cost: one pass at generation (tens of thousands of block writes); nothing per frame. */
const CAVES16 = (() => {
  const api = { on: false, chambers: [], tubes: [], mouths: [], skies: [], river: null, spring: null, banks: [], hall: null, cells: new Set(), mouthSet: new Set(), carved: 0, skipped: {}, err: '' };
  const skip = w => { api.skipped[w] = (api.skipped[w] || 0) + 1; };
  const H = (a, b, c) => hash3(a | 0, b | 0, c | 0, (SEED | 0) ^ 0x5ca7e);
  let SNAP = null;                                   /* the untouched island (054i), so nothing built at generation is cut */
  const built = i => !!(SNAP && SNAP.w[i] !== world[i] && world[i] !== AIR && !(typeof NATB !== 'undefined' && NATB.has(world[i])));   /* natural ground that settled after the snapshot is not a building */
  const tcCell = j => (typeof TC112 !== 'undefined' && TC112.cells.has(j)) || (typeof RH113 !== 'undefined' && RH113.keep && RH113.keep.has && RH113.keep.has(j));
  const changed = new Set(), openC = new Set();   /* every cell carved open (air or the river's water) */
  function setB(x, y, z, b) {
    if (!inB(x, y, z) || y < 2) return false; const i = IDX(x, y, z); const j = x + z * SX;
    if (tcCell(j)) { skip('timecave'); return false; } if (built(i)) { skip('built'); return false; }
    if (world[i] === b) return true; if (b === AIR || b === WATER) openC.add(i);   /* only rock that was cut open: not the sky over a mouth */ world[i] = b; changed.add(j); api.carved++; return true;
  }
  /* one cross-section: an arch w wide and h tall over floor f, centred on (x, z), facing along (dx, dz) */
  function arch(x, z, dx, dz, f, w, h, opt) {
    const px = -dz, pz = dx, half = w / 2;
    for (let s = -half; s <= half + .001; s += .5) {
      const a = Math.floor(x + px * s), b = Math.floor(z + pz * s); if (!inB(a, 0, b)) continue;
      const u = Math.min(1, Math.abs(s) / (half + .5)), top = f + Math.max(2, Math.round(h * Math.sqrt(1 - u * u)));
      const edge = Math.abs(s) > half - 1, bench = opt && opt.bench && edge && H(a, f, b) < .7;
      const floor = f + (bench ? 1 : 0) + (opt && opt.channel && !edge ? -1 : 0);
      for (let y = floor + 1; y <= top; y++) setB(a, y, b, opt && opt.water && y <= f && !edge ? WATER : AIR);
      if (opt && opt.water && !edge) { setB(a, f, b, WATER); setB(a, f - 1, b, WATER); setB(a, f - 2, b, STONE); }
      else if (world[IDX(a, floor, b)] === AIR && !(TV7() && openC.has(IDX(a, floor, b)))) setB(a, floor, b, STONE);   /* terrain 7: never floor over space another section already opened */
    }
  }
  /* a tube along a list of points [x, z, floor] */
  function tube(pts, w, h, opt, tag) {
    const T = { tag, n: pts.length, a: pts[0], b: pts[pts.length - 1], w, h, pts };   /* pts: the route (walks, the tunnel map) */
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, z0, f0] = pts[i], [x1, z1, f1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0) || 1, dx = (x1 - x0) / L, dz = (z1 - z0) / L;
      for (let t = 0; t <= L; t += .5) { const k = t / L, f = Math.round(f0 + (f1 - f0) * k), ww = w + (H(x0 + t, z0, 7) < .15 ? 1 : 0);
        arch(x0 + dx * t, z0 + dz * t, dx, dz, f, ww, h, opt); }
    }
    /* breakdown: blocks fallen from the roof, here and there */
    if (!(opt && opt.water)) for (let i = 2; i < pts.length - 2; i += 3) if (H(pts[i][0], pts[i][1], 11) < .35) {
      const [x, z, f] = pts[i]; const q = pts[i + 1], L = Math.hypot(q[0] - x, q[1] - z) || 1, px = -(q[1] - z) / L, pz = (q[0] - x) / L;
      for (let k = 0; k < 3; k++) { let a, b;
        if (TV7()) { const sd = (H(x, k, 3) < .5 ? -1 : 1) * (w / 2 - .5 - H(z, k, 5) * .5), al = (H(x + 1, k, 9) - .5) * 1.5; a = Math.floor(x + px * sd + pz * al); b = Math.floor(z + pz * sd - px * al); }   /* terrain 7: against the walls, off the walking line */
        else { a = Math.floor(x + (H(x, k, 3) - .5) * (w - 2)); b = Math.floor(z + (H(z, k, 5) - .5) * (w - 2)); }
        if (inB(a, f + 1, b) && world[IDX(a, f + 1, b)] === AIR) setB(a, f + 1, b, STONE); } }
    api.tubes.push(T); return T;
  }
  const surf = (x, z) => { x = Math.floor(x); z = Math.floor(z); return x < 0 || z < 0 || x >= SX || z >= SZ ? -1 : terrainHeights[x + z * SX]; };
  const wet = (x, z) => { const g = surf(x, z); return g <= SEA || world[IDX(Math.floor(x), g + 1, Math.floor(z))] === WATER || world[IDX(Math.floor(x), g, Math.floor(z))] === WATER; };
  /* ---------- Level II: chambers under the thickest rock ---------- */
  function placeChambers(riverFloor) {
    const C = [], cand = [];
    for (let z = 24; z < SZ - 24; z += 4) for (let x = 24; x < SX - 24; x += 4) {
      let mn = 99; for (let dz = -10; dz <= 10; dz += 2) for (let dx = -11; dx <= 11; dx += 2) mn = Math.min(mn, surf(x + dx, z + dz));
      const f = Math.max(SEA + 1, riverFloor + 9); if (mn - (f + 8) >= 3) cand.push({ x, z, f, roof: mn - (f + 8) }); }
    cand.sort((a, b) => b.roof - a.roof || a.x - b.x || a.z - b.z);
    for (const c of cand) { if (C.length >= 3) break; if (C.some(o => Math.hypot(o.x - c.x, o.z - c.z) < 26)) continue;
      if (typeof RH113 !== 'undefined' && RH113.cave && Math.hypot(RH113.cave.x - c.x, RH113.cave.z - c.z) < 40) continue; C.push(c); }
    for (const c of C) {
      const rx = 9 + Math.floor(H(c.x, c.z, 1) * 2), rz = 8 + Math.floor(H(c.x, c.z, 2) * 2); Object.assign(c, { rx, rz, top: c.f + 8 });
      for (let dz = -rz; dz <= rz; dz++) for (let dx = -rx; dx <= rx; dx++) { const r = Math.hypot(dx / (rx + .5), dz / (rz + .5)); if (r > 1) continue;
        const a = c.x + dx, b = c.z + dz, top = c.f + Math.max(3, Math.round(8 * Math.sqrt(1 - r * r)));
        for (let y = c.f + 1; y <= top; y++) setB(a, y, b, AIR); setB(a, c.f, b, r > .85 && H(a, b, 9) < .5 ? STONE : DIRT); }
      api.chambers.push(c);
    }
    return C;
  }
  /* ---------- Level I: outward and up until the hillside meets the floor ---------- */
  function entrance(c, keep) {
    let best = null;
    for (let k = 0; k < 16; k++) {
      const ang = (k / 16) * Math.PI * 2 + H(c.x, c.z, 20 + k) * .2, dx = Math.cos(ang), dz = Math.sin(ang);
      let x = c.x + dx * (c.rx - 1), z = c.z + dz * (c.rz - 1), f = c.f, pts = [[x, z, f]], thin = 0, ok = false;
      for (let s = 1; s < 110; s++) {
        const wob = Math.sin(s * .19 + c.x) * .35; x += dx + -dz * wob * .3; z += dz + dx * wob * .3; const g = surf(x, z); if (g < 0) break;
        if (g <= f + 1) { ok = !wet(x, z) && g > SEA + 1; pts.push([x, z, Math.max(f, g)]); break; }    /* the slope has come down to the floor: a mouth */
        if (s % 3 === 0 && g - (f + 4) > 4) f++;                                                       /* climb gently while the roof is thick */
        if (g - (f + 4) < 2) thin++;
        if (s % 2 === 0) pts.push([x, z, f]);
      }
      if (!ok) continue; const m = pts[pts.length - 1];
      if (keep(m[0], m[1])) continue; if (thin > 6) continue;
      const st = TV7() ? steep(m, dx, dz) : 0;                                                         /* terrain 7: how hard the ground outside is to climb */
      const score = pts.length + thin * 6 + (H(m[0], m[1], 31) * 4) + st * 10;
      if (!best || score < best.score) best = { pts, score, m, dx, dz, st };
    }
    return best;
  }
  /* ---------- terrain 7: a mouth you can walk up to ----------
     Version 6 opened a mouth wherever the hillside first came down to the tube floor, even when the ground outside kept
     falling three blocks for every block, so the mouth hung on a cliff out of reach. Version 7 prefers mouths whose
     approach steps down at most a block at a time, and under the rest lays a breakdown apron: rock fallen from the
     mouth's own roof, heaped outside it in a slope a person can climb. Collapse debris at lava tube entrances is the
     ordinary thing [G, from the tube's own breakdown, docs/CAVES-PLAN.md]; its size here is a game choice. */
  const TV7 = () => typeof HH_TV !== 'undefined' && HH_TV >= 7;
  function steep(m, dx, dz) {     /* blocks of drop beyond one per block, over the first five blocks outside */
    let prev = m[2], over = 0; for (let t = 1; t <= 5; t++) { const g = surf(m[0] + dx * t, m[1] + dz * t); if (g < 0) return 9; if (prev - g > 1) over += prev - g - 1; prev = Math.max(g, prev - 1); }
    return over;
  }
  function apron(m, dx, dz) {     /* heap rock so the ground falls at most a block per block for six blocks out, three wide */
    const f = m[2], px = -dz, pz = dx; let n = 0;
    for (let t = 1; t <= 6; t++) for (let s = -1.5; s <= 1.5; s += .5) { const a = Math.floor(m[0] + dx * t + px * s), b = Math.floor(m[1] + dz * t + pz * s); if (!inB(a, 0, b)) continue;
      const g = surf(a, b), want = f - t; if (g < 0 || g >= want || wet(a, b)) continue;
      for (let y = g + 1; y <= want; y++) if (world[IDX(a, y, b)] === AIR && setB(a, y, b, STONE)) n++;
      terrainHeights[a + b * SX] = Math.max(terrainHeights[a + b * SX], want); }
    return n;
  }
  /* terrain 7: along every dry tube's walking line, a block and a half wide, two blocks of headroom over the floor, so
     a crossing tube's floor, a bench or a breakdown block never shuts the way (found walking in on the pad, 16 Dec) */
  function clearWay() {
    for (const T of api.tubes) { if (T.tag === 'river') continue; const pts = T.pts;
      for (let i = 0; i < pts.length - 1; i++) { const [x0, z0, f0] = pts[i], [x1, z1, f1] = pts[i + 1], L = Math.hypot(x1 - x0, z1 - z0) || 1, px = -(z1 - z0) / L, pz = (x1 - x0) / L;
        for (let t = 0; t <= L; t += .5) { const k = t / L, f = Math.round(f0 + (f1 - f0) * k), x = x0 + (x1 - x0) * k, z = z0 + (z1 - z0) * k;
          for (let sd = -.75; sd <= .75; sd += .75) { const a = Math.floor(x + px * sd), b = Math.floor(z + pz * sd);
            for (let y = f + 1; y <= f + 2; y++) { const c = IDX(a, y, b); if (inB(a, y, b) && world[c] !== AIR && world[c] !== WATER) setB(a, y, b, AIR); } } } } }
  }
  function openSky(pts) {      /* where the roof is thinnest, it has fallen in */
    let bi = -1, bt = 99; for (let i = 3; i < pts.length - 3; i++) { const [x, z, f] = pts[i], t = surf(x, z) - (f + 4); if (t >= 1 && t < bt) { bt = t; bi = i; } }
    if (bi < 0 || bt > 3) return null; const [x, z, f] = pts[bi];
    for (let dz = 0; dz <= 1; dz++) for (let dx = 0; dx <= 1; dx++) { const a = Math.floor(x) + dx, b = Math.floor(z) + dz, g = surf(a, b); if (g < 0) continue;
      for (let y = f + 1; y <= g; y++) setB(a, y, b, AIR); const j = a + b * SX; api.cells.add(j); api.mouthSet.add(j); terrainHeights[j] = f; }
    const s = { x: Math.floor(x) + 1, z: Math.floor(z) + 1, y0: f + 1, y1: surf(x, z) }; api.skies.push(s); return s;
  }
  function markMouth(m, f) {
    for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { const a = Math.floor(m[0]) + dx, b = Math.floor(m[1]) + dz; if (!inB(a, 0, b)) continue; const j = a + b * SX;
      api.cells.add(j); if (terrainHeights[j] <= f + 5 && world[IDX(a, f + 1, b)] === AIR) { api.mouthSet.add(j); if (terrainHeights[j] > f) terrainHeights[j] = f; } }
  }
  /* ---------- Level III: the cave river ---------- */
  function riverTube(c0) {
    const R = riverPts(); if (!R || R.length < 6) { skip('noriver'); return null; }
    const head = R[0]; let pool = null;
    for (let r = 0; r <= 9 && !pool; r++) for (let dz = -r; dz <= r && !pool; dz++) for (let dx = -r; dx <= r && !pool; dx++) {
      const a = Math.round(head[0]) + dx, b = Math.round(head[1]) + dz; if (!inB(a, 0, b)) continue; const g = terrainHeights[a + b * SX];
      if (world[IDX(a, g + 1, b)] === WATER && !tcCell(a + b * SX)) pool = { x: a, z: b, g }; }
    const pts = []; const F0 = 9;
    /* from under the first chamber to the head */
    const sx = c0.x, sz = c0.z, hx = pool ? pool.x : head[0], hz = pool ? pool.z : head[1], L0 = Math.hypot(hx - sx, hz - sz), n0 = Math.ceil(L0 / 6);
    for (let i = 0; i <= n0; i++) { const k = i / n0, w = Math.sin(k * Math.PI * 3 + sx) * 5 * Math.sin(k * Math.PI); pts.push([sx + (hx - sx) * k + w * .6, sz + (hz - sz) * k + w * .4, F0 - Math.round(k)]); }
    /* then beneath the river, falling toward the sea; it ends short of the coast in a sump */
    /* rock counted on the world, not the heightmap, across the tube's width and along each step: the river-head cave, the
       river's own bed and anything carved earlier must not leave less than six solid blocks over the tube */
    const rock = (x, z, f) => { x = Math.floor(x); z = Math.floor(z); if (!inB(x, 0, z)) return 0; const g = terrainHeights[x + z * SX]; let n = 0; for (let y = f + 5; y <= g; y++) { const b = world[IDX(x, y, z)]; if (b !== AIR && b !== WATER) n++; } return n; };
    const roofOK = (x0, z0, x1, z1, f) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0))); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, z = z0 + (z1 - z0) * k / n; for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) { if (pool && Math.hypot(x + dx - pool.x, z + dz - pool.z) < 5) continue; /* the spring opens into the pool by design */ if (rock(x + dx, z + dz, f) < 6) return false; } } return true; };
    for (let i = 2; i < R.length - 3; i += 2) { const [x, z] = R[i]; const f = 4, q = pts[pts.length - 1]; if (!roofOK(q[0], q[1], x, z, f)) { skip('riverroof'); break; } pts.push([x, z, f]); }
    const T = tube(pts, 6, 4, { water: true, bench: true }, 'river');
    /* the sump: the last few steps fill to the roof */
    const [ex, ez, ef] = pts[pts.length - 1]; for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) for (let y = ef; y <= ef + 5; y++) { const a = Math.floor(ex) + dx, b = Math.floor(ez) + dz; if (inB(a, y, b) && world[IDX(a, y, b)] === AIR) setB(a, y, b, WATER); }
    /* the spring: a shaft of water from the cave river up into the river-head pool */
    if (pool) { for (let dz = 0; dz <= 1; dz++) for (let dx = 0; dx <= 1; dx++) { const a = pool.x + dx, b = pool.z + dz; if (!inB(a, 0, b)) continue;
        for (let y = F0 - 1; y <= pool.g; y++) setB(a, y, b, WATER); api.cells.add(a + b * SX); }
      api.spring = { x: pool.x + 1, z: pool.z + 1, y0: F0 - 1, y1: pool.g + 1 }; } else skip('nopool');
    /* the rubble slope down from the chamber to the river bank */
    /* it ends on the river's own path, a little way along, on the bank */
    const tgt = pts[Math.min(3, pts.length - 1)], bend = [(c0.x + tgt[0]) / 2 + (tgt[1] - c0.z) * .35, (c0.z + tgt[1]) / 2 - (tgt[0] - c0.x) * .35], sl = [];
    for (let i = 0; i <= 12; i++) { const t = i / 12, u = 1 - t; sl.push([u * u * c0.x + 2 * u * t * bend[0] + t * t * tgt[0], u * u * c0.z + 2 * u * t * bend[1] + t * t * tgt[1], Math.round(c0.f - (c0.f - (tgt[2] + 1)) * t)]); }
    tube(sl, 4, 4, { bench: false }, 'slope');
    api.river = { pts: pts.length, head: pool, end: { x: ex, z: ez, f: ef }, path: pts.map(q => [+q[0].toFixed(1), +q[1].toFixed(1), q[2]]), under: n0 + 1 }; return T;
  }
  /* ---------- terrain 9: banks along the cave river, and a hall beside it (Jessie, 31 Dec 2026: "Would it be possible to add a small village of probably like 3 or 4 houses in that area, or is it completely filled
     with water?") ----------
     The river filled its tube from wall to wall, so there was nowhere to climb out and nowhere for anything to lie. Now the tube widens here and there and the silt has settled on one side, a hand above the water. [S] the
     tubes of Tenerife widen and narrow along their length; [G] the stream, its banks and their sizes.
     The hall: on the last stretch before the spring, where the ground stays as it is (the yards of Lisuna's village are levelled and heaped up when her people build, long after this, and closed the first hole I cut: 1 Jan 2027), a wide chamber opens beside it. Part of its roof has come down: rubble under a hole, and a little daylight. [S] halls and fallen roofs are the
     ordinary thing in Canarian tubes (docs/CAVES.md); [G] this one. */
  const TV9 = () => typeof HH_TV !== 'undefined' && HH_TV >= 9;
  function banks() { const P = api.river.path, n = api.river.under - 1; let last = -9; for (let i = 2; i < n - 1; i++) { if (i - last < 3 || H(P[i][0], P[i][1], 50) < .25) continue; last = i; const [x, z, f] = P[i], a = P[i - 1], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L;
      /* on the inside of the bend, where the water is slow */ const c = (b[0] - x) * (z - a[1]) - (b[1] - z) * (x - a[0]), sd = Math.abs(c) > 1.5 ? Math.sign(c) : H(z, x, 51) < .5 ? 1 : -1, px = -dz * sd, pz = dx * sd, half = 3.2 + H(x, z, 52) * 1.6, wide = 2.3 + H(x, z, 53) * 1.1; let n2 = 0;
      for (let t = -half; t <= half; t += .5) for (let s = 1.5; s <= 2.2 + wide; s += .5) { const e = Math.sqrt(Math.max(0, 1 - (t / (half + .3)) ** 2)), w = 2.0 + wide * e; if (s > w) continue; const A = Math.floor(x + dx * t + px * s), B = Math.floor(z + dz * t + pz * s); if (!inB(A, f, B) || tcCell(A + B * SX)) continue; const top = f + Math.max(2, Math.round(4 * Math.sqrt(Math.max(0, 1 - ((s - 1.2) / (w - .2)) ** 2)))); if (surf(A, B) - top < 4) continue;
        /* at the second bank the silt goes down into the stream: knee-deep water, where something can lie half in it */ const in_ = api.banks.length === 1 && Math.abs(t) < 1.8 && s < 3; setB(A, f - 1, B, STONE); setB(A, f, B, in_ ? WATER : STONE); for (let y = f + 1; y <= top; y++) setB(A, y, B, AIR); n2++; }
      if (n2 > 20) api.banks.push({ x: +(x + px * (1.9 + wide * .5)).toFixed(2), z: +(z + pz * (1.9 + wide * .5)).toFixed(2), f: f + 1, dx: +dx.toFixed(3), dz: +dz.toFixed(3), px: +px.toFixed(3), pz: +pz.toFixed(3), half: +half.toFixed(2), wide: +wide.toFixed(2), i }); } }
  function hall() { const P = api.river.path, n = api.river.under - 1; let best = null;
    const sp = api.spring || { x: P[n][0], z: P[n][1] }; for (const [rx, rz] of [[10, 6.5], [9, 6], [8, 5.5], [7, 5]]) { for (let i = n; i >= Math.max(3, n - 4); i--) for (const sd of [1, -1]) for (const off of [.6, 2, 3, 4, 5]) { const [x, z, f] = P[i], a = P[i - 1], b = P[i + 1] || P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, px = -dz * sd, pz = dx * sd, cx = x + px * (rz + off), cz = z + pz * (rz + off); let ok = Math.hypot(cx - sp.x, cz - sp.z) < 18, thin = 99;
          for (let t = -rx - 1; t <= rx + 1 && ok; t += 1) for (let s = -rz - 1; s <= rz + 1; s += 1) { const u = Math.hypot(t / (rx + 1), s / (rz + 1)); if (u > 1) continue; const A = Math.floor(cx + dx * t + px * s), B = Math.floor(cz + dz * t + pz * s); if (!inB(A, f, B) || tcCell(A + B * SX) || (api.spring && Math.hypot(A + .5 - sp.x, B + .5 - sp.z) < 4.2)) { ok = false; break; } const over = surf(A, B) - (f + 2.4 + 3.6 * Math.sqrt(1 - u * u)); if (over < 3) { ok = false; break; } if (u < .45 && over < thin) thin = over; }
          if (!ok || thin > 14) continue; const sc = thin + Math.hypot(cx - sp.x, cz - sp.z) * .15 + off * .3 + Math.abs(n - 1 - i) * 3; if (!best || sc < best.sc) best = { sc, i, off, x: cx, z: cz, f: f + 1, dx, dz, px, pz, rx, rz, thin }; } if (best) break; }
    if (!best) { skip('nohall'); return; } const { x, z, dx, dz, px, pz, rx, rz } = best, f = best.f - 1; let hx = 0, hz = 0, hg = 999;
    for (let t = -rx * .5; t <= rx * .5; t += 1) for (let s = -rz * .1; s <= rz * .45; s += 1) { const A = Math.floor(x + dx * t + px * s), B = Math.floor(z + dz * t + pz * s); let dry = true; for (let b = -2; b <= 3 && dry; b++) for (let a = -2; a <= 3; a++) if (wet(A + a, B + b) || tcCell(A + a + (B + b) * SX)) { dry = false; break; } const g = surf(A, B) + Math.hypot(A - sp.x, B - sp.z) * .04; if (dry && !built(IDX(A, surf(A, B), B)) && g < hg) { hg = g; hx = A; hz = B; } }
    const cells = []; for (let t = -rx - 1; t <= rx + 1; t += .5) for (let s = -rz - 1; s <= rz + 1; s += .5) { const A = Math.floor(x + dx * t + px * s), B = Math.floor(z + dz * t + pz * s), q = (H(A, B, 54) - .5) * .16, u = Math.hypot(t / rx, s / rz) + q; if (u >= 1 || !inB(A, f, B)) continue; if (world[IDX(A, f, B)] === WATER) { for (let y = f + 1; y <= f + 5; y++) setB(A, y, B, AIR); continue; } /* the river runs along its side */
      const rub = hg < 999 ? Math.hypot(A + .5 - hx - .5, B + .5 - hz - .5) : 99, ter = s > -rz * .22 + (H(A, B, 59) - .5) * 1.3 ? 1 : 0, /* the back of the hall lies a step higher and stays dry: that is where people would live */ lift = ter + (rub < 1.7 || u > .86 && H(A, B, 56) < .45 ? 1 : 0), top = f + Math.max(3 + ter, Math.round(2.4 + 3.6 * Math.sqrt(1 - u * u))); setB(A, f - 1, B, STONE); setB(A, f, B, STONE); for (let y = f + 1; y <= top; y++) setB(A, y, B, y <= f + lift ? STONE : AIR); cells.push(A + B * SX); }
    /* the way in from the stream: the water comes along on one side and ends in a small pool inside, the other side stays dry to walk on */
    const sx = x - px * (rz + best.off), sz = z - pz * (rz + best.off), inl = -2.2, dig = (t, s, wet1, hi) => { const A = Math.floor(sx + dx * t + px * s), B = Math.floor(sz + dz * t + pz * s); if (!inB(A, f, B) || tcCell(A + B * SX) || surf(A, B) - (f + hi) < 3) return; if (wet1) { setB(A, f - 2, B, STONE); setB(A, f - 1, B, WATER); setB(A, f, B, WATER); } else if (world[IDX(A, f, B)] !== WATER) { setB(A, f - 1, B, STONE); setB(A, f, B, STONE); } for (let y = f + 1; y <= f + hi; y++) setB(A, y, B, AIR); };
    for (let s = 1; s <= best.off + 2; s += .5) for (let t = -3.6; t <= 2.6; t += .5) dig(t, s, t < -.6, Math.abs(t + .5) > 2.4 ? 2 : 4);
    const pl = [inl, best.off + 3.2, 2.7]; for (let t = -3; t <= 3; t += .5) for (let s = -3; s <= 3; s += .5) if (Math.hypot(t, s * 1.15) < pl[2] + (H(t * 2 | 0, s * 2 | 0, 58) - .5) * .5) dig(pl[0] + t, pl[1] + s, true, 4);
    if (hg < 999) { const g0 = []; for (let b = -1; b <= 2; b++) for (let a = -1; a <= 2; a++) { const A = hx + a, B = hz + b, c = (a === -1 || a === 2) + (b === -1 || b === 2); if (c > 1 || c === 1 && H(A, B, 57) < .45 || wet(A, B) || tcCell(A + B * SX)) continue; const g = surf(A, B); if (g < 0) continue; for (let y = f + 4; y <= g + 1; y++) setB(A, y, B, AIR); const j = A + B * SX; api.cells.add(j); api.mouthSet.add(j); terrainHeights[j] = f + 2; g0.push(g); } if (g0.length) api.skies.push({ x: hx + 1, z: hz + 1, y0: f + 3, y1: Math.max(...g0), hall: 1 });
      /* an old field wall (040) that ran over the place went down with the roof: a piece of it hung in the air over the hole (1 Jan 2027). A step back from the edge too, where the ground is no longer firm */
      if (BID.cobble) for (let b = -2; b <= 3; b++) for (let a = -2; a <= 3; a++) { const A = hx + a, B = hz + b; if (!inB(A, f, B) || Math.hypot(a - .5, b - .5) > 3) continue; const g = Math.max(...g0); for (let y = g - 2; y <= g + 5; y++) { const i = IDX(A, y, B); if (y < SY && world[i] === BID.cobble) { world[i] = AIR; changed.add(A + B * SX); /* setB leaves alone what was built */ } } } }
    api.hall = { x: +x.toFixed(2), z: +z.toFixed(2), f: f + 1, back: f + 2, rx, rz, dx: +dx.toFixed(3), dz: +dz.toFixed(3), px: +px.toFixed(3), pz: +pz.toFixed(3), i: best.i, thin: +best.thin.toFixed(1), off: best.off, pool: { x: +(sx + dx * pl[0] + px * pl[1]).toFixed(2), z: +(sz + dz * pl[0] + pz * pl[1]).toFixed(2), r: pl[2] }, hole: hg < 999 ? { x: hx + 1, z: hz + 1, y: Math.floor(hg) } : null, n: new Set(cells).size }; }
  function build() {
    if (!(typeof HH_TV !== 'undefined' && HH_TV >= 6 && SX >= 256 && SY >= 64)) return false;
    SNAP = typeof TC112 !== 'undefined' ? TC112.snap : null;
    const C = placeChambers(9); if (!C.length) { skip('nochamber'); return false; }
    const RH = typeof RH113 !== 'undefined' && RH113.cave ? RH113.cave : null;
    const keep = (x, z) => (RH && Math.hypot(RH.x - x, RH.z - z) < 60) || (typeof TC112 !== 'undefined' && TC112.caves.some(c => Math.hypot(c.x - x, c.z - z) < 25)) || api.mouths.some(m => Math.hypot(m.x - x, m.z - z) < 30);
    riverTube(C[0]); if (TV9() && api.river) { banks(); hall(); }
    for (let i = 1; i < C.length; i++) { const a = C[i - 1], b = C[i], n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 5), P2 = [];
      for (let k = 0; k <= n; k++) { const t = k / n, w = Math.sin(t * Math.PI) * 4 * (H(a.x, b.z, 40) - .5); P2.push([a.x + (b.x - a.x) * t + w, a.z + (b.z - a.z) * t - w, Math.round(a.f + (b.f - a.f) * t)]); }
      tube(P2, 5, 4, { bench: true }, 'gallery'); }
    for (let i = 0; i < C.length && api.mouths.length < 3; i++) { const e = entrance(C[i], keep); if (!e) { skip('nomouth'); continue; }
      tube(e.pts, 4, 4, { bench: true }, 'entrance'); const m = e.m; const ap = TV7() && e.st > 0 ? apron(m, e.dx, e.dz) : 0;
      api.mouths.push({ x: Math.floor(m[0]), z: Math.floor(m[1]), f: m[2], chamber: i, dx: +e.dx.toFixed(3), dz: +e.dz.toFixed(3), steep: e.st || 0, apron: ap }); markMouth(m, m[2]); openSky(e.pts); }
    if (TV7()) clearWay();
    for (const j of changed) try { recalcCol(j % SX, (j / SX) | 0); } catch (_) {}
    /* the untouched-island snapshot (054i) learns the caves, so nothing restores the rock */
    try { if (SNAP) for (const j of changed) { const a = j % SX, b = (j / SX) | 0; for (let y = 0; y < SY; y++) { const i = IDX(a, y, b); SNAP.w[i] = world[i]; } SNAP.th[j] = terrainHeights[j]; } } catch (_) {}
    /* the open cells under the rock (not the mouths and skylights, which are under the sky): the rock shell (055zzs) is
       drawn round these, and the block faces that look into them are left out of the chunk meshes */
    api.openAll = new Set(); for (const i of openC) if (world[i] === AIR || world[i] === WATER) api.openAll.add(i);   /* the mouths and skylights too: the rock shell runs out to the daylight */
    api.open = new Set(); for (const i of openC) { const y = (i / (SX * SZ)) | 0, j = i - y * SX * SZ; if (y < terrainHeights[j] && (world[i] === AIR || world[i] === WATER)) api.open.add(i); }
    api.gen = (api.gen | 0) + 1; api.on = true; return true;
  }
  function reset() { api.on = false; api.chambers = []; api.tubes = []; api.mouths = []; api.skies = []; api.river = null; api.spring = null; api.banks = []; api.hall = null; api.cells = new Set(); api.mouthSet = new Set(); api.carved = 0; api.skipped = {}; api.err = ''; changed.clear(); openC.clear(); api.open = null; api.openAll = null; }
  { const old = generate; generate = function () { reset(); const r = old.apply(this, arguments); try { build(); } catch (e) { api.err = String(e && e.message || e); try { logErr('caves16 ' + api.err, 'caves16'); } catch (_) {} } return r; }; }
  /* walking: mouths, skylights and the spring leave the smooth ground sheet; drawing: mouths are drawn as blocks */
  { const old = terrainPatch111; terrainPatch111 = function (x, z) { if (api.on && api.cells.has(x + z * SX)) return null; return old(x, z); }; }
  /* a body in a tube is under the hillside, not on it: the smooth ground sheet of a neighbouring column (its surface
     far overhead) must not count as ground he is inside. Found on the pad, 16 Dec: walking down the first entrance
     he stopped dead where the column ahead had natural soil on top, 10 blocks up (bodyBlocked111 said "under the
     ground"). Inside an open cave cell the block physics decide. */
  { const old = bodyBlocked111; bodyBlocked111 = function (x, y, z, hw, h, smooth) {
      if (smooth && api.on && api.openAll && api.openAll.has(IDX(Math.floor(x), Math.floor(y + .05), Math.floor(z)))) smooth = false;
      return old.call(this, x, y, z, hw, h, smooth); }; }
  { const old = natCol; natCol = function (x, z) { if (api.on && x >= 0 && z >= 0 && x < SX && z < SZ && api.mouthSet.has(x + z * SX)) return false; return old(x, z); }; }
  /* towns and camps founded later keep away from the mouths and skylights */
  /* the spring shaft is not the river's deep water: the river's current (st116InRiver, 030) takes anyone where the ground is
     three below the sea, and the shaft would turn the head pool, a place for wading and drawing water, into a drowning.
     The shaft reads as the pool's own bed; going down it to the cave river is a dive (step 3), not a current */
  if (typeof st116Deep === 'function') { const old = st116Deep; st116Deep = function (x, z) { try { const S = api.on && api.spring, X = Math.floor(x), Z = Math.floor(z); if (S && X >= S.x - 1 && X <= S.x && Z >= S.z - 1 && Z <= S.z) return S.y1 - 1 <= SEA - 3; /* the pool's own bed (pool.g) */ } catch (_) {} return old.apply(this, arguments); }; }
  if (typeof tcKeepOut112 === 'function') { const old = tcKeepOut112; tcKeepOut112 = function (x, z, r) { if (old.apply(this, arguments)) return true; try { return api.on && (api.mouths.some(m => Math.hypot(m.x - x, m.z - z) < (r || 45)) || api.skies.some(s => Math.hypot(s.x - x, s.z - z) < 20)); } catch (_) { return false; } }; }
  /* which level a point is on, for the map and the Pale (steps 2 to 6) */
  api.levelAt = (x, y, z) => { if (!api.on) return 0; const g = surf(x, z); if (y >= g) return 0; if (api.river && y <= 14) return 3; for (const c of api.chambers) if (Math.hypot((x - c.x) / c.rx, (z - c.z) / c.rz) <= 1.1 && y <= c.top + 1) return 2; return 1; };
  window.__caves16 = () => ({ on: api.on, tv: typeof HH_TV !== 'undefined' ? HH_TV : null, carved: api.carved, chambers: api.chambers.map(c => ({ x: c.x, z: c.z, f: c.f, rx: c.rx, rz: c.rz, roof: c.roof })), mouths: api.mouths, skies: api.skies, river: api.river, spring: api.spring, tubes: api.tubes.map(t => ({ tag: t.tag, n: t.n })), skipped: api.skipped, err: api.err });
  return api;
})();

// Split only the exposed, vertical spring quads. Round a common grid
// across chunk boundaries so the surface reads as a falling sheet.
// Leave the submerged shaft and sump cells intact for swimmers.
function riverWaterSkin16(c,r){
  const spring=CAVES16.spring,V=r.WV,I=r.WI;
  if(!spring||!I?.length||!V?.length)return;
  const {hypot,abs,max,min,sin,cos,atan2}=Math;
  if(hypot((c.cx+.5)*CH-spring.x,(c.cz+.5)*CH-spring.z)>CH+3)return;
  const oldLength=I.length;
  for(let j=0;j<oldLength;j+=6){
    const a=I[j]*8,b=I[j+1]*8,d=I[j+5]*8;
    const y=V[a+1];
    if(y<spring.y0||y>=spring.y1-.9)continue;
    if(V[b+1]===y&&V[d+1]===y)continue;
    const x=V[a]-spring.x,z=V[a+2]-spring.z;
    if(max(abs(x),abs(z))!==1)continue;
    const X=V[b]-V[a],Z=V[b+2]-V[a+2],u=V[d]-V[a],v=V[d+2]-V[a+2];
    if(!(x*(X+u)===0 && abs(x)===1 || z*(Z+v)===0 && abs(z)===1))continue;
    if(max(abs(x+X+u),abs(z+Z+v))>1)continue;
    const n=5,base=V.length/8;
    if(!u32&&base+36>65000)break;
    for(let h=0;h<=n;h++)for(let w=0;w<=n;w++){
      const A=w/n,B=h/n;
      const yy=y+(V[b+1]-y)*A+(V[d+1]-y)*B;
      const dx=x+X*A+u*B,dz=z+Z*A+v*B,angle=atan2(dz,dx);
      const taper=min(1,max(0,(yy-spring.y0-1)*.93));
      const radius=1.03-taper*.21+.064*cos(yy*2.7)+.085*sin(angle*7+yy*.94)+.052*cos(13*angle-yy*2);
      const scale=radius/hypot(dx,dz);
      V.push(spring.x+dx*scale+.075*sin(yy*2.32),yy,spring.z+dz*scale+.091*cos(yy*1.8));
      for(let k=3;k<8;k++){
        const q=V[a+k]+(V[b+k]-V[a+k])*A+(V[d+k]-V[a+k])*B;
        V.push(k===5?q*(.35+.1*cos(angle*6+yy)):q);
      }
      if(h<n&&w<n){
        const id=base+h*(n+1)+w;
        if(h||w)I.push(id,id+1,id+n+2,id,id+n+2,id+n+1);
        else {I[j]=id;I[j+1]=id+1;I[j+2]=id+n+2;I[j+3]=id;I[j+4]=id+n+2;I[j+5]=id+n+1;}
      }
    }
  }
}
{
  const make=meshChunk;
  meshChunk=function(c){const r=make.apply(this,arguments);riverWaterSkin16(c,r);return r;};
}
