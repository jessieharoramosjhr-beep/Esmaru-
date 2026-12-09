/* ===================== [TIME CAVES v1.12] =====================
   Eight caves, carved into steep slopes when a world is made. Near one: a faint hum and thick fog.
   Walk in and the spot shows itself in another time for six seconds, usually where you stand, now and then
   somewhere else on the island:
   - NOW (2026): the Canarian resort city, after Jessie's photos (Las Palmas, Puerto de la Cruz, Santa Cruz):
     ochre, beige, salmon and white slab towers striped with balcony bands, the twin grey towers with their
     vertical window strips and white crowns, the round tower ringed with balconies under a blue sign band,
     mid-rise blocks with rooftop tanks and dishes, hotels with blue pools, black sand beach and breakwater,
     palm plazas, parking lots, street lamps, cars and the yellow bus moving, tourists with phones, a crane turning.
   - TWO MILLION YEARS AGO: the same ground with no people at all. Laurel forest and Canary pine were already
     on the older islands (Anderson et al. 2009, fossil floras of Gran Canaria); giant tortoises (Centrochelys)
     and giant lizards (Gallotia) lived there; a volcano smokes inland. No giant rats: genetic work puts their
     ancestors' arrival at about 650,000 years ago.
   - FAR FUTURE: the island has gone under. You tread water in open ocean; dolphins, a whale, shearwaters.
   Saves: optional field timeCaves112 (how many visions, of which kind). Old saves load unchanged.
   Hook for later parts: HH.run('timecave:vision', {era, cave}) when a vision starts. */
const TC112 = { cells: new Set(), mouth: new Set(), caves: [], err: '', fog: 0, rk: 0, vis: null, seen: 0, eras: { now: 0, past: 0, future: 0 }, hum: null, amb: null, lit: null, sbuf: null, dbuf: null, ov: null, cool: 0, verts: 0, built: 0 };
const TC_QA112 = (() => { try { return !!(window.__HH_TEST || /[?&]qa\b/.test(location.search)); } catch (_) { return false; } })();
function tcErr112(w, e) { TC112.err = w + ': ' + ((e && e.message) || e); try { logErr(TC112.err, 'timecaves112'); } catch (_) {} }

/* ---------- the caves ---------- */
const TC_D112 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const tcCell112 = (x, z, d, k, s) => { const [dx, dz] = TC_D112[d]; return dx ? [x + dx * k, z + s] : [x + s, z + dz * k]; };
function tcPlace112() {
  const caves = TC112.caves; caves.length = 0; TC112.diag = []; TC112.cells.clear(); TC112.mouth.clear();
  let sd = ((SEED | 0) * 2654435761 + 0x7c112) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const hA = (x, z) => (x < 0 || z < 0 || x >= SX || z >= SZ) ? 0 : terrainHeights[x + z * SX];
  /* the founding vale is levelled after the island is made (expandVale63 and the town), so no cave may sit in or near it */
  const sp = (typeof spawn !== 'undefined' && spawn && Number.isFinite(spawn.cx)) ? spawn : null;
  const inVale = (x, z) => sp && x > sp.cx - 38 && x < sp.cx + 40 && z > sp.cz - 33 && z < sp.cz + 40;
  /* the deepest, highest-roofed caves first; gentler hillsides only if the island has too few cliffs */
  const tiers = [{ len: 8, roof: 5, side: 2, tol: 2, minD: 40 }, { len: 7, roof: 4, side: 1, tol: 2, minD: 30 }, { len: 6, roof: 4, side: 1, tol: 3, minD: 20 }, { len: 5, roof: 4, side: 1, tol: 3, minD: 12 }];
  for (const T of tiers) { if (caves.length >= 8) break; const cand = [];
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
    for (const c of cand) { if (caves.length >= 8) break; if (caves.some(o => Math.hypot(o.x - c.x, o.z - c.z) < Math.max(T.minD, o.len >= 8 ? 30 : 12))) continue; caves.push(c); } }
  /* still short (a flat island): raise a small basalt knoll on open, level ground and cut the cave into its face */
  for (let z = 14; z < SZ - 14 && caves.length < 8; z += 3) for (let x = 14; x < SX - 14 && caves.length < 8; x += 3) {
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
  caves.forEach(c => { const pts = [tcCell112(c.x, c.z, c.d, -5, -3), tcCell112(c.x, c.z, c.d, c.len + 1, 3)]; tcFell112(Math.min(pts[0][0], pts[1][0]), Math.min(pts[0][1], pts[1][1]), Math.max(pts[0][0], pts[1][0]) + 1, Math.max(pts[0][1], pts[1][1]) + 1, c.g + 5); });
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
  for (let k = 0; k <= len; k++) { const w = wide && k >= len - 3 ? 2 : 1;
    for (let s = -w; s <= w; s++) { const [a, b] = tcCell112(x, z, d, k, s); if (!inB(a, 0, b)) continue;
      const h0 = terrainHeights[a + b * SX], top = h0 >= g + 5 && k >= 3 ? g + 4 : g + 3;   /* a taller chamber only under a thick roof */
      for (let y = g + 1; y <= top; y++) world[IDX(a, y, b)] = AIR;
      const open = h0 <= top; TC112.cells.add(a + b * SX);
      if (open) { terrainHeights[a + b * SX] = g; TC112.mouth.add(a + b * SX); }
      world[IDX(a, g, b)] = open && k <= 1 ? GRASS : k > 2 ? STONE : DIRT;
      try { recalcCol(a, b); } catch (_) {} } }
}
/* the walked ground is a smooth sheet over the heightmap (terrainPatch111); in a tunnel the heightmap is the roof, so inside a cave
   the body stands on the blocks instead, and the open mouth is drawn as blocks, not as a ramp blended up into the roof */
{ const old = terrainPatch111; terrainPatch111 = function (x, z) { if (TC112.cells.size && TC112.cells.has(x + z * SX)) return null; return old(x, z); }; }
{ const old = natCol; natCol = function (x, z) { if (TC112.mouth.size && x >= 0 && z >= 0 && x < SX && z < SZ && TC112.mouth.has(x + z * SX)) return false; return old(x, z); }; }
{ const old = generate; generate = function () { const r = old.apply(this, arguments); try { tcPlace112(); } catch (e) { tcErr112('place', e); TC112.caves.length = 0; } return r; }; }

/* where the player is against a cave: distance to the tunnel line, depth inside, side offset */
function tcRel112(c, x, z) { const ox = x - c.mx, oz = z - c.mz, t = ox * c.dx + oz * c.dz, s = ox * c.dz - oz * c.dx; const tc = Math.max(0, Math.min(c.len || 8, t)); return { t, s, d: Math.hypot(t - tc, s) }; }
function tcNearest112() { let best = null, bd = 1e9; for (const c of TC112.caves) { if (c.closed) continue; const r = tcRel112(c, P.x, P.z); if (r.d < bd) { bd = r.d; best = { c, r }; } } return best; }

/* ---------- fog and hum ---------- */
function tcFogTarget112() { if (!TC112.caves.length || bmOn || IN.on) return 0; const n = tcNearest112(); if (!n) return 0; const dy = Math.abs(P.y - n.c.g - 1); return (1 - smooth(6, 30, n.r.d)) * (1 - smooth(6, 14, dy)); }
{ const old = setFogU; setFogU = function (p, near, far, col) { const k = TC112.rk; if (k > .01) { const day = skyDay(), g = .2 + .62 * day, fc = [g * .96, g * .98, g]; near = near * (1 - .9 * k) + .5 * k; far = far * (1 - k) + 15 * k; col = [col[0] + (fc[0] - col[0]) * k, col[1] + (fc[1] - col[1]) * k, col[2] + (fc[2] - col[2]) * k]; } return old.call(this, p, near, far, col); }; }
{ const old = skyState; skyState = function () { const s = old.apply(this, arguments); const k = TC112.rk; if (k > .01 && s) { const day = skyDay(), g = .2 + .62 * day, m = (a) => a ? [a[0] + (g * .96 - a[0]) * k, a[1] + (g * .98 - a[1]) * k, a[2] + (g - a[2]) * k] : a; return Object.assign({}, s, { top: m(s.top), hor: m(s.hor) }); } return s; }; }
function tcHum112(k, swell) {
  if (!AC || !master) return; let H = TC112.hum;
  if (!H) { try { H = TC112.hum = { g: AC.createGain() }; H.g.gain.value = 0; H.g.connect(master);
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
function tcH112(x, z) { if (x < 1 || z < 1 || x >= SX - 2 || z >= SZ - 2) return SEA - 6; const x0 = Math.floor(x), z0 = Math.floor(z), fx = x - x0, fz = z - z0, h = (a, b) => terrainHeights[a + b * SX] + 1;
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

/* ---------- NOW: the city, from Jessie's photographs ---------- */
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
/* a Canary date palm: a thick trunk ringed with leaf scars, a full crown that moves in the wind */
function tcPalm112(M, x, z, R, h) { const g = tcH112(x, z); h = h || 7 + R() * 6; const lean = (R() - .5) * .8;
  for (let k = 0; k < 6; k++) { const a = g + k / 6 * h, b = g + (k + 1) / 6 * h, ox = lean * k / 6, ox2 = lean * (k + 1) / 6; M.quad([x + ox - .42, a, z], [x + ox + .42, a, z], [x + ox2 + .4, b, z], [x + ox2 - .4, b, z], [.46, .38, .3], 0, [0, 0, 1]); M.quad([x + ox, a, z - .42], [x + ox, a, z + .42], [x + ox2, b, z + .4], [x + ox2, b, z - .4], [.42, .35, .28], 0, [1, 0, 0]); }
  const tx = x + lean, ty = g + h; M.blob(tx, ty - .2, z, .7, .6, .7, [.4, .36, .22], 0, 6);
  const n = 16; for (let i = 0; i < n; i++) { const a = i / n * 6.2832 + R() * .2, L = 3.6 + R() * 1.2, up = (i % 2 ? .25 : .6), dx = Math.cos(a), dz = Math.sin(a), px = -dz * .45, pz = dx * .45;
    const m = [tx + dx * L * .55, ty + up, z + dz * L * .55], e = [tx + dx * L, ty - 1.1 - R() * .8, z + dz * L], c = [.23 + R() * .05, .42 + R() * .06, .18];
    M.tri([tx, ty, z], [m[0] + px, m[1], m[2] + pz], [m[0] - px, m[1], m[2] - pz], c, -1); M.tri([m[0] + px, m[1], m[2] + pz], e, [m[0] - px, m[1], m[2] - pz], tcJit112(c, .9), -1.4); } }
function tcLamp112(M, x, z) { const g = tcH112(x, z); M.box(x - .08, g, z - .08, x + .08, g + 6, z + .08, [.3, .32, .34]); M.box(x - .08, g + 5.8, z - .08, x + 1.3, g + 5.95, z + .08, [.3, .32, .34]); M.box(x + .9, g + 5.6, z - .2, x + 1.4, g + 5.8, z + .2, [.95, .9, .7], 1); (M.lamps || (M.lamps = [])).push([x + 1.15, z]); }
function tcCarStatic112(M, x, z, alongX, col) { const g = tcH112(x, z), L = 2.15, W = .9; const [a, b] = alongX ? [L, W] : [W, L];
  M.box(x - a, g + .35, z - b, x + a, g + 1.05, z + b, col); const ca = alongX ? a * .55 : a, cb = alongX ? b : b * .55; M.box(x - ca, g + 1.05, z - cb, x + ca, g + 1.6, z + cb, [.16, .2, .26]); M.box(x - ca + .05, g + 1.6, z - cb + .05, x + ca - .05, g + 1.65, z + cb - .05, col); }

function tcNowStatic112(M, cam, R) {
  const cx = cam.x, cz = cam.z, Rad = 150, G = 24;
  const roadAt = (x, z) => { const mx = ((x % G) + G) % G, mz = ((z % G) + G) % G; return mx < 6 || mz < 6; };
  const nearSea = (x, z) => { for (const [dx, dz] of [[8, 0], [-8, 0], [0, 8], [0, -8], [16, 0], [-16, 0], [0, 16], [0, -16]]) if (tcH112(x + dx, z + dz) < SEA + .9) return true; return false; };
  tcGround112(M, cx, cz, 190, 2, (x, z, h, sl) => { const r = tcHash112(x * 7, z * 7, 3);
    if (h < SEA + 2.4) return tcJit112([.13, .12, .12], .9 + r * .2);                                     /* black volcanic sand */
    const lf = .5 + .25 * (Math.sin(x * .21 + z * .13) + Math.sin(z * .17 - x * .09));                       /* slow variation, not per-quad noise */
    if (Math.hypot(x - cx, z - cz) < 10) return tcJit112([.7, .66, .58], .96 + r * .05);                    /* the mirador's paving */
    if (sl > .55) return tcJit112(tcMix112([.42, .38, .3], [.34, .36, .24], lf), .96 + r * .06);            /* rock and scrub too steep to build */
    if (h < SEA + 3.6) return [.7, .66, .58];                                                              /* the promenade */
    if (roadAt(x, z)) { const mx = ((x % G) + G) % G, mz = ((z % G) + G) % G, edge = (mx < 6 && (mx < 1 || mx > 5)) || (mz < 6 && (mz < 1 || mz > 5)); return edge ? [.66, .64, .6] : tcJit112([.2, .2, .22], .95 + r * .1); }
    return lf < .45 ? tcJit112([.32, .45, .22], .95 + r * .08) : tcJit112([.62, .6, .55], .96 + r * .06); });
  /* road paint: dashed centre lines and zebra crossings */
  for (let gx = Math.floor((cx - Rad) / G) * G; gx < cx + Rad; gx += G) for (let gz = Math.floor((cz - Rad) / G) * G; gz < cz + Rad; gz += G) {
    for (let k = 7; k < G; k += 4) { const zx = gx + 3, zz = gz + k, h = tcH112(zx, zz); if (h > SEA + 3.6 && tcSlope112(zx, zz) < .55 && Math.hypot(zx - cx, zz - cz) > 10) M.quad([zx - .08, h + .04, zz], [zx + .08, h + .04, zz], [zx + .08, h + .04, zz + 2], [zx - .08, h + .04, zz + 2], [.95, .95, .9], 0, [0, 1, 0]);
      const xx = gx + k, xz = gz + 3, h2 = tcH112(xx, xz); if (h2 > SEA + 3.6 && tcSlope112(xx, xz) < .55 && Math.hypot(xx - cx, xz - cz) > 10) M.quad([xx, h2 + .04, xz - .08], [xx + 2, h2 + .04, xz - .08], [xx + 2, h2 + .04, xz + .08], [xx, h2 + .04, xz + .08], [.95, .95, .9], 0, [0, 1, 0]); }
    for (let s = 0; s < 6; s++) { const x = gx + 6.4 + s * .7, z = gz + 1, h = tcH112(x, z); if (h > SEA + 3.6 && tcSlope112(x, z) < .55) M.quad([x, h + .05, z], [x + .4, h + .05, z], [x + .4, h + .05, z + 4], [x, h + .05, z + 4], [.94, .94, .92], 0, [0, 1, 0]); }
    if (R() < .7) tcLamp112(M, gx + 5.6, gz + 12); if (R() < .7) tcLamp112(M, gx + 12, gz + 5.6); }
  /* blocks: pick the landmarks in front of the viewer first */
  const blocks = [];
  for (let gx = Math.floor((cx - Rad) / G) * G; gx < cx + Rad; gx += G) for (let gz = Math.floor((cz - Rad) / G) * G; gz < cz + Rad; gz += G) {
    const x0 = gx + 6.5, z0 = gz + 6.5, x1 = gx + G - .5, z1 = gz + G - .5, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, dist = Math.hypot(mx - cx, mz - cz); if (dist > Rad || dist < 15) continue;
    let lo = 1e9, hi = -1e9; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) { const h = tcH112(x0 + (x1 - x0) * i / 4, z0 + (z1 - z0) * j / 4); lo = Math.min(lo, h); hi = Math.max(hi, h); }
    const ang = Math.atan2(mx - cx, mz - cz), view = Math.atan2(-Math.sin(cam.yaw), -Math.cos(cam.yaw)), da = Math.abs(((ang - view + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    blocks.push({ x0, z0, x1, z1, mx, mz, dist, lo, hi, da, sea: nearSea(mx, mz) });
  }
  const flat = b => b.lo > SEA + 3.6 && b.hi - b.lo < 5;
  const pickLm = (dmin, dmax) => blocks.filter(b => !b.used && flat(b) && b.dist > dmin && b.dist < dmax).sort((a, b) => a.da - b.da)[0];
  const sites = [];   /* where each building stands, for the photograph check */
  const tw = pickLm(70, 140); if (tw) { tw.used = 'twin'; tcTwin112(M, tw.mx - 4.5, tw.mz - 3, tw.hi, R, true); tcTwin112(M, tw.mx + 6, tw.mz + 4, tw.hi, R, false); sites.push({ kind: 'twin', x: tw.mx + .75, z: tw.mz + .5, yb: tw.hi, top: tw.hi + 115, w: 26 }); }
  const rt = pickLm(40, 110); if (rt) { rt.used = 'round'; tcRound112(M, rt.mx, rt.mz, rt.hi, R); sites.push({ kind: 'round', x: rt.mx, z: rt.mz, yb: rt.hi, top: rt.hi + 95, w: 36 }); }
  let crane = null;
  for (const b of blocks) { if (b.used) continue; const detail = b.dist < 95;
    if (b.lo < SEA + 2.4) { if (b.dist < 110) for (let k = 0; k < 10; k++) { const x = b.x0 + R() * (b.x1 - b.x0), z = b.z0 + R() * (b.z1 - b.z0), h = tcH112(x, z); if (h < SEA + 1.1 || h > SEA + 2.5) continue;
        const uc = [[.9, .2, .2], [.1, .5, .8], [.95, .8, .2], [.95, .95, .95]][Math.floor(R() * 4)]; M.box(x - .04, h, z - .04, x + .04, h + 2.2, z + .04, [.8, .8, .8]); M.cyl(x, z, h + 2.1, h + 2.5, 1.3, 8, uc, 0, .1, true);
        M.quad([x + .6, h + .03, z - .5], [x + 2.3, h + .03, z - .5], [x + 2.3, h + .03, z + .5], [x + .6, h + .03, z + .5], [[.9, .4, .5], [.3, .7, .9], [.95, .9, .4]][Math.floor(R() * 3)], 0, [0, 1, 0]); }
      continue; }
    if (b.hi - b.lo > 5) { if (b.dist < 140) for (let k = 0; k < 6; k++) tcHillHouse112(M, b.x0 + R() * (b.x1 - b.x0 - 6), b.z0 + R() * (b.z1 - b.z0 - 6), R); continue; }
    const r = R(), pal = TC_PAL112[['ochre', 'beige', 'white', 'salmon', 'red', 'cream', 'yellow', 'terra'][Math.floor(R() * 8)]];
    if (b.sea && r < .45) { /* a seafront hotel: a slab tower with a pool, loungers, parasols and palms */
      const yt = tcSlab112(M, b.x0, b.z0, b.x1, b.z0 + 9, b.hi, 9 + Math.floor(R() * 10), pal, R, detail); sites.push({ kind: 'hotel', x: b.mx, z: b.mz, yb: b.hi, top: yt, w: b.x1 - b.x0, dist: b.dist });
      const py = b.lo + .02, pz0 = b.z0 + 11, pz1 = b.z1 - 1.5; M.box(b.x0 + 2, b.lo - 1, pz0, b.x1 - 2, py + .3, pz1, [.92, .92, .9]); M.quad([b.x0 + 3, py + .34, pz0 + 1], [b.x1 - 3, py + .34, pz0 + 1], [b.x1 - 3, py + .34, pz1 - 1], [b.x0 + 3, py + .34, pz1 - 1], [.25, .7, .86], 0, [0, 1, 0]);
      for (let u = b.x0 + 3; u < b.x1 - 3; u += 1.6) { M.box(u, py + .3, pz1 - .9, u + .7, py + .55, pz1 - .1, [.96, .96, .95]); }
      tcPalm112(M, b.x0 + 1, b.z1 - 1, R); tcPalm112(M, b.x1 - 1, b.z1 - 1, R); continue; }
    if (r < .38) { const along = R() < .5, w = along ? b.x1 - b.x0 : 10 + R() * 4, d = along ? 9 + R() * 3 : b.z1 - b.z0; const x0 = along ? b.x0 : b.x0 + R() * (b.x1 - b.x0 - w), z0 = along ? b.z0 + R() * (b.z1 - b.z0 - d) : b.z0;
      const yt = tcSlab112(M, x0, z0, x0 + w, z0 + d, b.hi, 10 + Math.floor(R() * 13), pal, R, detail); if (detail) sites.push({ kind: 'slab', x: x0 + w / 2, z: z0 + d / 2, yb: b.hi, top: yt, w: Math.max(w, d), dist: b.dist }); if (!crane && b.dist > 40 && b.dist < 120) crane = { x: b.x1 - 2, z: b.z1 - 2, g: b.hi, h: 60 + R() * 20 }; continue; }
    if (r < .78) { const split = R() < .5; if (split) { tcMid112(M, b.x0, b.z0, b.x1, b.z0 + 8, b.hi, 4 + Math.floor(R() * 5), pal, R, detail); tcMid112(M, b.x0, b.z1 - 8, b.x1, b.z1, b.hi, 4 + Math.floor(R() * 5), TC_PAL112[['white', 'cream', 'salmon', 'yellow'][Math.floor(R() * 4)]], R, detail); }
      else tcMid112(M, b.x0, b.z0, b.x1, b.z1, b.hi, 5 + Math.floor(R() * 5), pal, R, detail); if (detail) sites.push({ kind: 'mid', x: b.mx, z: b.mz, yb: b.hi, top: b.hi + 22, w: b.x1 - b.x0, dist: b.dist }); continue; }
    if (r < .88) { /* a parking lot under trees, as in photos 3 and 4 */
      for (let u = b.x0 + 1; u < b.x1 - 2; u += 2.6) for (const zz of [b.z0 + 1.5, b.z0 + 7, b.z1 - 7, b.z1 - 1.5]) { const h = tcH112(u, zz); M.quad([u, h + .03, zz - 2.4], [u + .1, h + .03, zz - 2.4], [u + .1, h + .03, zz + 2.4], [u, h + .03, zz + 2.4], [.92, .92, .9], 0, [0, 1, 0]); if (R() < .78) tcCarStatic112(M, u + 1.3, zz, false, TC_CARCOL112[Math.floor(R() * TC_CARCOL112.length)]); }
      for (let u = b.x0 + 3; u < b.x1; u += 6) { const z = (b.z0 + b.z1) / 2, g = tcH112(u, z); M.cyl(u, z, g, g + 2.2, .2, 6, [.38, .3, .22]); M.blob(u, g + 3.2, z, 1.8, 1.3, 1.8, [.2, .4, .18], -.4, 7); } continue; }
    /* a plaza: palms, a pool with a fountain, benches, a red bin, lamps */
    const g = b.hi; M.box(b.x0, b.lo - 1, b.z0, b.x1, g + .15, b.z1, [.74, .7, .64]);
    for (let u = b.x0 + 1; u < b.x1; u += 2) M.quad([u, g + .17, b.z0], [u + .08, g + .17, b.z0], [u + .08, g + .17, b.z1], [u, g + .17, b.z1], [.6, .56, .5], 0, [0, 1, 0]);
    const pw = 7, pcx = b.mx, pcz = b.mz; M.box(pcx - pw, g + .15, pcz - pw / 2, pcx + pw, g + .6, pcz + pw / 2, [.85, .85, .83]); M.quad([pcx - pw + .3, g + .55, pcz - pw / 2 + .3], [pcx + pw - .3, g + .55, pcz - pw / 2 + .3], [pcx + pw - .3, g + .55, pcz + pw / 2 - .3], [pcx - pw + .3, g + .55, pcz + pw / 2 - .3], [.28, .72, .82], 0, [0, 1, 0]);
    for (const [px, pz] of [[b.x0 + 2, b.z0 + 2], [b.x1 - 2, b.z0 + 2], [b.x0 + 2, b.z1 - 2], [b.x1 - 2, b.z1 - 2], [b.mx, b.z0 + 1.5], [b.mx, b.z1 - 1.5]]) tcPalm112(M, px, pz, R, 9 + R() * 5);
    for (let k = 0; k < 4; k++) { const bx = b.x0 + 3 + k * 4, bz = b.z1 - 4; M.box(bx, g + .15, bz, bx + 1.8, g + .6, bz + .5, [.5, .34, .2]); }
    M.cyl(b.x0 + 1.2, b.mz, g + .15, g + 1.1, .3, 8, [.85, .1, .1]); tcLamp112(M, b.x0 + 1, b.z0 + 6); tcLamp112(M, b.x1 - 1, b.z1 - 6);
  }
  /* the promenade: palms in a row, along the edge of the beach */
  for (let a = 0; a < 6.28; a += .02) for (const rr of [30, 60, 90, 120]) { const x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr, h = tcH112(x, z); if (h > SEA + 2.6 && h < SEA + 3.4 && tcHash112(x | 0, z | 0, 9) < .12) tcPalm112(M, x, z, R, 8 + R() * 4); }
  /* the viewpoint railing at the cave mouth, which is now a mirador */
  const yaw = cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw), g0 = tcH112(cx + fx * 6, cz + fz * 6);
  for (let s = -6; s <= 6; s += 1.5) { const x = cx + fx * 6 + sx * s, z = cz + fz * 6 + sz * s; M.box(x - .06, g0, z - .06, x + .06, g0 + 1.05, z + .06, [.25, .28, .3]); }
  M.quad([cx + fx * 6 - sx * 6, g0 + 1.05, cz + fz * 6 - sz * 6], [cx + fx * 6 + sx * 6, g0 + 1.05, cz + fz * 6 + sz * 6], [cx + fx * 6 + sx * 6, g0 + 1.15, cz + fz * 6 + sz * 6], [cx + fx * 6 - sx * 6, g0 + 1.15, cz + fz * 6 - sz * 6], [.25, .28, .3], 0, [fx, 0, fz]);
  return { crane, sites };
}
/* things that move in the city: cars and the yellow bus on the roads, walkers on the pavements, tourists at the
   railing with their phones, a tower crane slowly turning, a plane crossing high up */
function tcNowSetup112(v, R) { const cam = v.cam, G = 24, cars = [], people = [];
  for (let k = 0; k < 70; k++) { const alongX = R() < .5, line = Math.round((alongX ? cam.z : cam.x) / G + (R() - .5) * 10) * G + (R() < .5 ? 2.2 : 3.8), dir = (line % G) < 3 ? 1 : -1;
    cars.push({ alongX, line, s: (R() - .5) * 280, v: (7 + R() * 7) * dir, col: R() < .06 ? [.96, .8, .1] : TC_CARCOL112[Math.floor(R() * TC_CARCOL112.length)], bus: R() < .06 }); }
  const shirts = [[.95, .95, .95], [.9, .2, .25], [.2, .5, .9], [.98, .8, .2], [.3, .75, .5], [.95, .5, .65], [.15, .15, .2], [.6, .3, .8]];
  for (let k = 0; k < 90; k++) { const alongX = R() < .5, line = Math.round((alongX ? cam.z : cam.x) / G + (R() - .5) * 8) * G + (R() < .5 ? .5 : 5.5);
    people.push({ alongX, line, s: (R() - .5) * 200, v: (1 + R() * .6) * (R() < .5 ? 1 : -1), shirt: shirts[Math.floor(R() * shirts.length)], legs: R() < .6 ? [.85, .8, .7] : [.2, .25, .4], skin: [[.95, .78, .65], [.75, .55, .4], [.45, .3, .22], [.98, .84, .74]][Math.floor(R() * 4)], phone: R() < .35, case_: R() < .12, ph: R() * 6 }); }
  const yaw = cam.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw), sx = Math.cos(yaw), sz = -Math.sin(yaw);
  const tour = [{ x: cam.x + fx * 4.6 + sx * 2.4, z: cam.z + fz * 4.6 + sz * 2.4, face: yaw + Math.PI, phone: true, shirt: [.95, .5, .65] }, { x: cam.x + fx * 5 - sx * 2, z: cam.z + fz * 5 - sz * 2, face: yaw, phone: false, shirt: [.2, .5, .9], point: true }, { x: cam.x + fx * 5.2 - sx * 3.4, z: cam.z + fz * 5.2 - sz * 3.4, face: yaw + Math.PI * .8, phone: true, shirt: [.98, .8, .2] }];
  Object.assign(v, { cars, people, tour, plane: { a: R() * 6.28, y: SEA + 260 } });
}
function tcPerson112(M, x, z, face, t, o) { const g = tcH112(x, z), fx = -Math.sin(face), fz = -Math.cos(face), sx = Math.cos(face), sz = -Math.sin(face), sw = Math.sin(t * 7 + (o.ph || 0)) * (o.walk ? .35 : 0);
  const P_ = (f, s, y) => [x + fx * f + sx * s, g + y, z + fz * f + sz * s], bx = (f0, f1, s0, s1, y0, y1, c) => { const p = [P_(f0, s0, y0), P_(f1, s0, y0), P_(f1, s1, y0), P_(f0, s1, y0)], q = [P_(f0, s0, y1), P_(f1, s0, y1), P_(f1, s1, y1), P_(f0, s1, y1)];
    M.quad(q[0], q[1], q[2], q[3], c, 0, [0, 1, 0]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; M.quad(p[i], p[j], q[j], q[i], tcJit112(c, .9), 0); } };
  bx(-.08 + sw * .4, .08 + sw * .4, -.2, -.04, 0, .85, o.legs); bx(-.08 - sw * .4, .08 - sw * .4, .04, .2, 0, .85, o.legs);
  bx(-.13, .13, -.24, .24, .85, 1.45, o.shirt); bx(-.1, .12, -.12, .12, 1.45, 1.72, o.skin || [.9, .75, .62]); bx(-.12, .1, -.13, .13, 1.66, 1.78, [.2, .14, .1]);
  if (o.phone) { bx(.1, .5, .14, .24, 1.25, 1.5, o.skin || [.9, .75, .62]); bx(.48, .52, .1, .26, 1.45, 1.75, [.08, .08, .1]); } else if (o.point) { bx(.1, .75, .14, .24, 1.35, 1.45, o.skin || [.9, .75, .62]); }
  else { bx(-.06 - sw * .3, .06 - sw * .3, -.32, -.24, .9, 1.4, o.skin || [.9, .75, .62]); bx(-.06 + sw * .3, .06 + sw * .3, .24, .32, .9, 1.4, o.skin || [.9, .75, .62]); }
  if (o.case_) bx(-.5, -.25, .3, .55, .1, .75, [.15, .3, .55]); }
function tcNowDyn112(M, v, t) { const cam = v.cam;
  for (const c of v.cars) { let s = c.s + c.v * t; s = ((s + 150) % 300 + 300) % 300 - 150; const x = c.alongX ? cam.x + s : c.line, z = c.alongX ? c.line : cam.z + s, g = tcH112(x, z); if (g < SEA + 3.6 || tcSlope112(x, z) > .55) continue;
    const L = c.bus ? 6 : 2.15, W = c.bus ? 1.25 : .9, H = c.bus ? 3.1 : 1.05, a = c.alongX ? L : W, b = c.alongX ? W : L, col = c.bus ? [.97, .8, .08] : c.col;
    M.box(x - a, g + .35, z - b, x + a, g + H, z + b, col); if (c.bus) { M.box(x - a - .02, g + 1.5, z - b - .02, x + a + .02, g + 2.5, z + b + .02, [.15, .2, .26], 1); } else { const ca = c.alongX ? a * .55 : a, cb = c.alongX ? b : b * .55; M.box(x - ca, g + H, z - cb, x + ca, g + H + .55, z + cb, [.16, .2, .26]); }
    const hd = Math.sign(c.v), fx = c.alongX ? x + hd * (a + .02) : x, fz = c.alongX ? z : z + hd * (b + .02); if (c.alongX) M.panel('z', fx, hd, z - b + .1, z + b - .1, g + .6, g + .85, [1, .95, .8], 1); else M.panel('x', fz, hd, x - a + .1, x + a - .1, g + .6, g + .85, [1, .95, .8], 1); }
  for (const p of v.people) { let s = p.s + p.v * t; s = ((s + 100) % 200 + 200) % 200 - 100; const x = p.alongX ? cam.x + s : p.line, z = p.alongX ? p.line : cam.z + s; if (Math.hypot(x - cam.x, z - cam.z) > 70 || tcH112(x, z) < SEA + 2.4) continue;
    tcPerson112(M, x, z, p.alongX ? (p.v > 0 ? -Math.PI / 2 : Math.PI / 2) : (p.v > 0 ? Math.PI : 0), t, Object.assign({ walk: true }, p)); }
  for (const p of v.tour) tcPerson112(M, p.x, p.z, p.face + Math.sin(t * .8) * .15, t, Object.assign({ legs: [.85, .8, .7] }, p));
  if (v.crane) { const c = v.crane, g = c.g, a = t * .12; M.box(c.x - .6, g, c.z - .6, c.x + .6, g + c.h, c.z + .6, [.95, .78, .1]); const ca = Math.cos(a), sa = Math.sin(a), y = g + c.h;
    M.quad([c.x - ca * 10, y, c.z - sa * 10], [c.x + ca * 34, y, c.z + sa * 34], [c.x + ca * 34, y + 1.2, c.z + sa * 34], [c.x - ca * 10, y + 1.2, c.z - sa * 10], [.95, .78, .1], 0, [-sa, 0, ca]);
    M.box(c.x - ca * 9 - .9, y - 1.5, c.z - sa * 9 - .9, c.x - ca * 9 + .9, y, c.z - sa * 9 + .9, [.55, .55, .55]); const hx = c.x + ca * 22, hz = c.z + sa * 22; M.box(hx - .03, y - 18, hz - .03, hx + .03, y, hz + .03, [.2, .2, .2]); M.box(hx - .6, y - 19, hz - .6, hx + .6, y - 18, hz + .6, [.5, .4, .3]); }
  { const pl = v.plane, a = pl.a, d = -220 + t * 60, x = cam.x + Math.cos(a) * d, z = cam.z + Math.sin(a) * d, ca = Math.cos(a), sa = Math.sin(a), y = pl.y;
    M.box(x - 3, y - .8, z - 3, x + 3, y + .8, z + 3, [.96, .96, .97]); M.quad([x - sa * 14, y, z + ca * 14], [x + sa * 14, y, z - ca * 14], [x + sa * 14 + ca * 3, y, z - ca * 14 + sa * 3], [x - sa * 14 + ca * 3, y, z + ca * 14 + sa * 3], [.9, .9, .92], 0, [0, 1, 0]);
    M.quad([x - ca * 3, y + .4, z - sa * 3], [x - ca * 80, y + .4, z - sa * 80], [x - ca * 80, y + 1.4, z - sa * 80], [x - ca * 3, y + 1.4, z - sa * 3], [.98, .98, 1], 0, [0, 1, 0]); }
}

/* ---------- TWO MILLION YEARS AGO ---------- */
function tcPastStatic112(M, cam, R) { const cx = cam.x, cz = cam.z;
  tcGround112(M, cx, cz, 190, 2, (x, z, h, sl) => { const r = tcHash112(x * 5, z * 5, 7), wet = Math.sin(x * .021 + z * .013) * .5 + .5;
    if (h < SEA + 2.2) return tcJit112([.2, .18, .17], .9 + r * .2);
    if (sl > .8) return tcJit112([.22, .2, .2], .9 + r * .2);                                                   /* bare basalt */
    if (h > SEA + 18) return tcMix112([.36, .36, .22], [.28, .3, .18], r);                                     /* pine ground */
    return wet > .45 ? tcMix112([.12, .24, .1], [.16, .3, .13], r) : tcMix112([.48, .48, .26], [.4, .44, .22], r); });
  let n = 0;
  for (let z = cz - 120; z < cz + 120; z += 4.5) for (let x = cx - 120; x < cx + 120; x += 4.5) { const jx = x + (tcHash112(x | 0, z | 0, 1) - .5) * 3.5, jz = z + (tcHash112(x | 0, z | 0, 2) - .5) * 3.5, d = Math.hypot(jx - cx, jz - cz); if (d < 7 || d > 120) continue;
    const h = tcH112(jx, jz), sl = tcSlope112(jx, jz), wet = Math.sin(jx * .021 + jz * .013) * .5 + .5, r = tcHash112(jx * 3 | 0, jz * 3 | 0, 4); if (h < SEA + 2.6 || sl > .9) continue;
    if (h > SEA + 18 && r < .55) { /* Canary pine: a straight red-brown trunk, tiered needles */ const th = 9 + r * 8; M.cyl(jx, jz, h - .5, h + th, .35, 6, [.45, .27, .17], 0, .18);
      for (let k = 0; k < 4; k++) { const y = h + th * (.45 + k * .16); M.blob(jx, y, jz, 2.2 - k * .4, .8, 2.2 - k * .4, [.2, .32, .18], -.5, 7); } n++; }
    else if (wet > .45 && r < .85) { /* laurel forest: dense dark glossy domes on grey trunks */ const th = 3 + r * 4; M.cyl(jx, jz, h - .5, h + th, .25, 5, [.42, .4, .34]);
      M.blob(jx, h + th + 1.4, jz, 2.6 + r, 2 + r * .6, 2.6 + r, [.12 + r * .05, .27 + r * .05, .12], -.6, 7); if (r < .5) M.blob(jx + 1.4, h + th + .6, jz + .8, 1.8, 1.4, 1.8, [.15, .3, .13], -.6, 6); n++; }
    else if (wet <= .45 && r < .18) { /* a dragon tree, branching in forks, spiky rosettes */ const th = 3 + r * 10; M.cyl(jx, jz, h - .3, h + th, .7, 7, [.62, .6, .55], 0, .55);
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28 + r * 3, bx = jx + Math.cos(a) * 1.8, bz = jz + Math.sin(a) * 1.8, by = h + th + 1.4; M.quad([jx, h + th, jz], [jx + .2, h + th, jz], [bx + .2, by, bz], [bx, by, bz], [.6, .58, .52], 0);
        for (let i = 0; i < 9; i++) { const b = i / 9 * 6.28; M.tri([bx, by, bz], [bx + Math.cos(b) * 1.3, by + .5, bz + Math.sin(b) * 1.3], [bx + Math.cos(b + .2) * 1.3, by + .2, bz + Math.sin(b + .2) * 1.3], [.32, .45, .26], -.4); } } n++; }
    else if (r < .55) { M.blob(jx, h + .5, jz, 1 + r, .7, 1 + r, wet > .45 ? [.2, .34, .16] : [.52, .55, .25], -.3, 6); } }
  /* the volcano: a cone inland, its crater glowing; the plume rises in the moving pass */
  let best = null; for (let k = 0; k < 400; k++) { const x = 20 + R() * (SX - 40), z = 20 + R() * (SZ - 40), h = tcH112(x, z); if (!best || h > best.h) best = { x, z, h }; }
  const vx = best ? best.x : cx + 80, vz = best ? best.z : cz + 80, vy = best ? best.h : SEA + 20; M.cyl(vx, vz, vy - 6, vy + 26, 34, 14, [.24, .21, .2], 0, 7, true);
  M.cyl(vx, vz, vy + 25.5, vy + 26.2, 6.8, 14, [.95, .35, .08], 1); return { volcano: [vx, vy + 26, vz], trees: n };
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
function tcStart112(c, era, elsewhere) {
  if (TC112.vis) return false; if (!era && TC112.next) { era = TC112.next; elsewhere = false; TC112.next = null; } era = era || ['now', 'past', 'future'][Math.floor(Math.random() * 3)];
  let x = c.mx - c.dx * .4, z = c.mz - c.dz * .4, yaw = c.yaw;
  if (elsewhere === undefined ? Math.random() < .2 : elsewhere) { for (let k = 0; k < 300; k++) { const a = 12 + Math.random() * (SX - 24), b = 12 + Math.random() * (SZ - 24); if (terrainHeights[(a | 0) + (b | 0) * SX] > SEA + 4) { x = a; z = b; yaw = Math.random() * 6.28; break; } } }
  const v = TC112.vis = { c, era, t0: performance.now(), px: P.x, py: P.y, pz: P.z, show: false, built: false, cam: { x, z, yaw, y: 0 }, seed: (Math.random() * 1e9) | 0, n: 0, hold: !!TC112.holdNext }; TC112.holdNext = false;
  P.yaw = yaw; P.pitch = era === 'future' ? -.05 : era === 'now' ? -.02 : -.12; try { tcMist112(0); } catch (_) {}
  TC112.seen++; TC112.eras[era] = (TC112.eras[era] || 0) + 1; tcHum112(1, .12);
  try { HH.run('timecave:vision', { era, cave: c.id, elsewhere: !!elsewhere }); } catch (_) {}
  return true;
}
/* the light of the hour the vision opens on: the sun by day, the moon (weaker) by night, and the sky the glass reflects */
function tcLight112(M) { const a = phaseOf(tod) * 6.28318, day = Math.sin(a) > -.05, sx = day ? Math.cos(a) : -Math.cos(a), sz = day ? .3 : -.3, l = Math.hypot(sx, sz) || 1, dd = clamp(skyDay(), 0, 1);
  M.sun = [sx / l, day ? 1 : .45, sz / l]; M.sky = tcMix112([.07, .09, .15], [.58, .7, .84], dd); return M; }
function tcBuild112(v) {
  let sd = v.seed >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const M = tcLight112(tcMB112()), cam = v.cam;
  cam.y = v.era === 'future' ? SEA + 1.35 : tcH112(cam.x, cam.z) + 1.62;
  let extra = {};
  if (v.era === 'now') { extra = tcNowStatic112(M, cam, R); tcNowSetup112(v, R); v.crane = extra.crane; v.sites = extra.sites || []; }
  else if (v.era === 'past') { extra = tcPastStatic112(M, cam, R); tcPastSetup112(v, R); v.volcano = extra.volcano; }
  else { tcFutureStatic112(M, cam); tcFutureSetup112(v, R); }
  const arr = new Float32Array(M.V); if (!TC112.sbuf) TC112.sbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.sbuf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
  v.n = arr.length / 10; TC112.verts = v.n; TC112.built++; v.built = true;
  /* each street lamp throws (at night; faded in with the dark when drawn) a warm pool on the ground, drawn as added light (black at the rim adds nothing) */
  v.pn = 0; if (v.era === 'now' && M.lamps) { const L = tcMB112(), RR = [0, 1.2, 2.5, 3.8, 5.2, 6.6, 8], KK = [1, .86, .6, .36, .17, .06, 0], SEG = 20;
    for (const [lx, lz] of M.lamps) { if (Math.hypot(lx - cam.x, lz - cam.z) > 170) continue;
      const pt = (r, a) => { const x = lx + Math.sin(a) * r, z = lz + Math.cos(a) * r; return [x, tcH112(x, z) + .3, z]; }, col = k => [.62 * k, .42 * k, .2 * k];
      for (let i = 0; i < RR.length - 1; i++) for (let j = 0; j < SEG; j++) { const a0 = j / SEG * 6.2832, a1 = (j + 1) / SEG * 6.2832;
        L.quad(pt(RR[i], a0), pt(RR[i], a1), pt(RR[i + 1], a1), pt(RR[i + 1], a0), [col(KK[i]), col(KK[i]), col(KK[i + 1]), col(KK[i + 1])], 0, [0, 1, 0]); } }
    const pa = new Float32Array(L.V); if (!TC112.pbuf) TC112.pbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.pbuf); gl.bufferData(gl.ARRAY_BUFFER, pa, gl.STATIC_DRAW); v.pn = pa.length / 10; }
}
function tcStop112() { const v = TC112.vis; if (!v) return; TC112.vis = null; tcOverlay112(0); tcAmbStop112(); if (v.c) v.c.armed = false; TC112.cool = performance.now() + 15000; }
/* the clock of a vision: a white flash in, six seconds there, a flash out */
function tcTick112() {
  const v = TC112.vis; if (!v) return; if (v.hold && v.show) v.t0 = performance.now() - 3000; const t = (performance.now() - v.t0) / 1000;
  if ((!running || paused || inMenu) && !v.hold) { tcStop112(); return; }
  P.x = v.px; P.y = v.py; P.z = v.pz; P.vx = P.vy = P.vz = 0;
  if (t < .45) tcOverlay112(t / .45);
  else if (t < 6.9) { if (!v.show) { try { tcBuild112(v); } catch (e) { tcErr112('build', e); tcStop112(); return; } v.show = true; tcAmb112(v.era); tcHum112(0); } tcOverlay112(t < .95 ? 1 - (t - .45) / .5 : t > 6.45 ? (t - 6.45) / .45 : 0); }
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
  const t = (performance.now() - v.t0) / 1000, cam = v.cam, far = 420, fogCol = sk.hor;
  const bob = v.era === 'future' ? tcWave112(cam.x, cam.z, t) * .8 : 0, CY = P.yaw, CP = P.pitch + (v.era === 'future' ? Math.sin(t * 1.1) * .03 : 0);
  camEx = cam.x; camEy = cam.y + bob; camEz = cam.z;
  const asp = W / H, fovy = camFovY(asp); persp(mProj, fovy, asp, .08, 2600); const vb = viewM(mView, camEx, camEy, camEz, CY, CP); mmul(mVP, mProj, mView); frusUpdate(mVP); viewM(mVr, 0, 0, 0, CY, CP); mmul(mVPs, mProj, mVr);
  gl.clearColor(fogCol[0], fogCol[1], fogCol[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.depthMask(true);
  /* sky, sun, moon and stars, as the game draws them */
  gl.disable(gl.DEPTH_TEST); gl.useProgram(progS.p); enableAttrs(progS.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.vertexAttribPointer(progS.a.aQ, 2, gl.FLOAT, false, 0, 0);
  gl.uniform3fv(progS.u.uF, vb.f); gl.uniform3fv(progS.u.uR, vb.r); gl.uniform3fv(progS.u.uU, vb.u); gl.uniform1f(progS.u.uTan, Math.tan(fovy / 2)); gl.uniform1f(progS.u.uAsp, asp); gl.uniform3fv(progS.u.uTop, sk.top); gl.uniform3fv(progS.u.uHor, sk.hor); gl.drawArrays(gl.TRIANGLES, 0, 6);
  gl.useProgram(progP.p); enableAttrs(progP.a.aDir); gl.uniformMatrix4fv(progP.u.uVP, false, mVPs); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const nightA = 1 - smooth(-.05, .2, sk.s); if (nightA > .02) { gl.bindBuffer(gl.ARRAY_BUFFER, starBuf); gl.vertexAttribPointer(progP.a.aDir, 3, gl.FLOAT, false, 0, 0); gl.uniform1f(progP.u.uSize, Math.min(maxPt, Math.max(1.5, 2 * rScale))); gl.uniform4f(progP.u.uCol, 1, 1, .92, nightA * .85); gl.drawArrays(gl.POINTS, 0, 170); }
  const a = phaseOf(tod) * 6.28318, sd = [Math.cos(a), Math.sin(a), .3], sl = Math.hypot(...sd); sd[0] *= 100 / sl; sd[1] *= 100 / sl; sd[2] *= 100 / sl; gl.bindBuffer(gl.ARRAY_BUFFER, pointBuf); gl.vertexAttribPointer(progP.a.aDir, 3, gl.FLOAT, false, 0, 0);
  if (sd[1] > -8) { gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sd), gl.DYNAMIC_DRAW); gl.uniform1f(progP.u.uSize, Math.min(maxPt, 60 * rScale)); gl.uniform4f(progP.u.uCol, 1, .95, .8, 1); gl.drawArrays(gl.POINTS, 0, 1); }
  if (sd[1] < 8) { gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-sd[0], -sd[1], -sd[2]]), gl.DYNAMIC_DRAW); gl.uniform1f(progP.u.uSize, Math.min(maxPt, 42 * rScale)); gl.uniform4f(progP.u.uCol, .86, .9, 1, .95); gl.drawArrays(gl.POINTS, 0, 1); }
  gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  /* the scene: the still part once, the moving part every frame */
  const M = tcLight112(tcMB112()); if (v.era === 'now') tcNowDyn112(M, v, t); else if (v.era === 'past') tcPastDyn112(M, v, t); else tcFutureDyn112(M, v, t);
  const dyn = new Float32Array(M.V); if (!TC112.dbuf) TC112.dbuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, TC112.dbuf); gl.bufferData(gl.ARRAY_BUFFER, dyn, gl.DYNAMIC_DRAW);
  const pr = hsProg(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aCol, pr.a.aE);
  { const uw = gl.getUniformLocation(pr.p, 'uTmV'); if (uw) gl.uniform1f(uw, (performance.now() / 1000) % 1000); }
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); const nightK = 1 - clamp(skyDay(), 0, 1); gl.uniform1f(pr.u.uAmb, Math.max(.09 + S.bright * .34, v.era === 'now' ? .28 * nightK : .14 * nightK)); gl.uniform1f(pr.u.uSunF, 1);
  gl.uniform1f(pr.u.uGlow, clamp(1 - skyDay() * 1.7, 0, 1)); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, tcLitTex112()); gl.uniform1i(pr.u.uLit, 6); gl.uniform1f(pr.u.uTm, (performance.now() / 1000) % 600); gl.activeTexture(gl.TEXTURE0);
  tcFogU112(pr, far * (.45 + .3 * nightK), far * (1 + .5 * nightK), fogCol); gl.disable(gl.CULL_FACE);
  const draw = (buf, n) => { if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(pr.a.aCol, 3, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(pr.a.aE, 1, gl.FLOAT, false, 40, 36); gl.drawArrays(gl.TRIANGLES, 0, n); };
  draw(TC112.sbuf, v.n); draw(TC112.dbuf, dyn.length / 10);
  if (v.pn && nightK > .03) { gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false); gl.uniform1f(pr.u.uAmb, nightK); gl.uniform1f(pr.u.uSunF, 0); gl.uniform1f(pr.u.uGlow, 0);
    tcFogU112(pr, 1e5, 2e5, [0, 0, 0]); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-4, -16);
    draw(TC112.pbuf, v.pn); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); }
  gl.enable(gl.CULL_FACE);
}
{ const old = render; render = function () {
    const v = TC112.vis; if (v && v.show && v.built) { try { tcRender112(); return; } catch (e) { tcErr112('render', e); tcStop112(); } }
    const target = TC112.vis ? 0 : tcFogTarget112(); TC112.fog += (target - TC112.fog) * .05; TC112.rk = TC112.fog < .005 ? 0 : TC112.fog;
    try { tcMist112(inMenu || TC112.vis ? 0 : TC112.fog * .62); } catch (_) {}
    try { return old.apply(this, arguments); } finally { TC112.rk = 0; } }; }

/* once the game is running: anything that reshaped the ground after the island was made (a levelled plot, a path) may have
   filled a cave. Plain earth and rock is cleared again; a cave with anything built in it is left closed. */
function tcCheck112() {
  if (TC112.checked === SEED) return; TC112.checked = SEED; const soil = new Set([DIRT, STONE, GRASS, SAND]);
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
  for (const c of TC112.caves) { if (c.closed) continue;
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
    v.cam.x = best.x; v.cam.z = best.z; v.cam.y = best.y; P.yaw = Math.atan2(-(q.x - best.x), -(q.z - best.z)); P.pitch = Math.atan2(ty - best.y, Math.hypot(q.x - best.x, q.z - best.z)); return !best.blocked; },
  vision: (i, era, elsewhere) => { const c = TC112.caves[i | 0]; return !!c && tcStart112(c, era, !!elsewhere); }, stop: tcStop112, ev: s => eval(s) };
/* [TIME CAVES v1.12] END */
