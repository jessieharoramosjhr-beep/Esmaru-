/* ===================== [HER SHORE 16] BEGIN · owner claudeA · HH.herShore16 =====================
   Lisuna's shore: a small bay on the west coast with the rock she likes to sit on, and the path her people have worn from it to her house.

   Jessie, 29 Dec 2026: "Make sure that from where she is in that part of the scene, that there's an actual path to her house that's made because there has been people living there for a while. So it
   wouldn't make sense if there's no paths" · "and that path should be there, like it should be canon. It should be there every single time." Plan: docs/plans/ROCK-AND-WALK-HOME.md (task 73).

   What it does, on every story island made from terrain version 8 on (saves keep the island they were made on, as always):
     the bay    before the ground is filled in, the whole west coast is weighed: far from the river and its landing, off the mountain, open sea to the west, an easy way to the houses. There the ground
                gets a cove: black sand going round to a green headland in the north, deep water right under one rock. The sun goes down in it.
     the way    from the rock along the sand, up the bank and through the grass to the Reed House, found once over the real ground, kept in the save, and worn into the map of worn earth (WORN16).
                It never grows over: people walk it every day.
   Older islands get no bay; HH.herShore16.at stays null there.
   Frame rules: all of it happens while the island is made. In play only the scrub on the headland is drawn, and only from near the bay. Test: tests/her-shore.cjs */
HH.herShore16 = (() => {
  const R = { on: true, at: null, err: null, ms: 0, looks: null, path: null };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = (a, b, x) => { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
  /* All of it is measured from the rock: f = metres in front of her (west), r = metres to her right (north). The coast is walked round once; the ridge of the headland is [f, r, height over the water] */
  const COAST = [-60, -74, -34, -44, -18, -22, -6, -8.5, 2.4, -3, 4.6, .2, 7.5, 3.6, 13, 7, 20, 10, 30, 11.5, 39, 8.5, 47, 3, 55, -3, 62, -9, 66, -7, 65, 6, 60, 24, 52, 44, 44, 70, -60, 70];
  const RIDGE = [61, -7.5, 2, 55, 0, 5, 49, 10, 9, 42, 19, 11.5, 32, 28, 14, 18, 36, 15, 0, 43, 14, -20, 50, 12];
  function shoreAt(f, r) {   /* metres inland (+) or out at sea (-) */
    let d2 = 1e9, inside = false; for (let i = 0, j = COAST.length - 2; i < COAST.length; j = i, i += 2) {
      const ax = COAST[j], ay = COAST[j + 1], bx = COAST[i], by = COAST[i + 1], ex = bx - ax, ey = by - ay, t = cl(((f - ax) * ex + (r - ay) * ey) / (ex * ex + ey * ey), 0, 1), dx = f - ax - ex * t, dy = r - ay - ey * t; d2 = Math.min(d2, dx * dx + dy * dy);
      if ((ay > r) !== (by > r) && f < (bx - ax) * (r - ay) / (by - ay) + ax) inside = !inside; }
    return (inside ? 1 : -1) * Math.sqrt(d2);
  }
  const share = (f, r) => sm(-26, -12, f) * sm(66, 50, r) * (r < 0 ? sm(-1, 0, (r + 10 + Math.max(0, f) * .95) / (10 + Math.max(0, f) * .25)) : 1);   /* how much of the ground here is the bay's: it runs out into the island's own */
  function ground(f, r, x, z) {
    const s = shoreAt(f, r) + (fbm2(x * .16 + 3, z * .16, 77, 2) - .5) * 2.4 * sm(9, 22, Math.hypot(f, r)); if (s < 0) return SEA - .6 + Math.max(-9, s * .42);
    let q = SEA - .1 + Math.min(s, 6) * .13 + Math.max(0, Math.min(s, 30) - 6) * .16, best = 0;
    for (let i = 0; i + 5 < RIDGE.length; i += 3) { const ax = RIDGE[i], ay = RIDGE[i + 1], ex = RIDGE[i + 3] - ax, ey = RIDGE[i + 4] - ay, t = cl(((f - ax) * ex + (r - ay) * ey) / (ex * ex + ey * ey), 0, 1), d = Math.hypot(f - ax - ex * t, r - ay - ey * t), top = RIDGE[i + 2] + (RIDGE[i + 5] - RIDGE[i + 2]) * t; const q1 = cl(1 - d / (7 + top * .86), 0, 1); best = Math.max(best, top * (q1 * .7 + q1 * q1 * (3 - 2 * q1) * .3)); }
    return q + best * (1 + (fbm2(x * .11 + 40, z * .11, 78, 3) - .5) * .5) * sm(0, 3.5, s);
  }
  /* ---------- where on the island ---------- */
  /* G: the height of every column, before the ground is filled. The village lies near the middle (000 looks for it there); it is not moved: the bay stays 58 m away from the middle at least. */
  function place(G) {
    const cx = SX / 2, cz = SZ / 2, at = (x, z) => G[cl(Math.round(x), 0, SX - 1) + cl(Math.round(z), 0, SZ - 1) * SX], river = (x, z) => { try { return riverDist(x, z)[0]; } catch (_) { return 99; } }; let best = null, bs = 1e9; const looks = [];
    for (let z = 96; z <= SZ - 74; z += 4) {
      let coast = 0; for (let x = 4; x < cx; x++) { let n = 0; for (let k = 0; k < 14; k++) if (at(x + k, z) >= SEA + 1) n++; if (n >= 12) { coast = x; break; } } if (!coast) continue;
      for (const inl of [12, 22, 32]) {
        const x = Math.max(coast + inl, 70); if (x > cx - 58) continue; let bad = 0;
        /* open sea to the west, and the ground the bay takes: no river in it, no mountain to be cut in half */
        let hi = 0, wet = 99; for (let f = -24; f <= 60; f += 12) for (let r = -60; r <= 60; r += 12) { const w = share(f, r); hi = Math.max(hi, at(x - f, z - r) * w); if (w > .02) wet = Math.min(wet, river(x - f, z - r)); }
        /* a stream may cross it only where no other shore is free of one: she always has her rock (29 Dec: one island in fifteen had none) */
        if (wet < 16) bad += 400 + (16 - wet) * 25; bad += Math.max(0, hi - SEA - 12) * 1.6 + Math.max(0, x - coast - 14) * .5 + Math.max(0, 40 - wet) * .4;
        /* the way to the houses: over the bank north of the rock, then straight */
        const sx = x + 14, sz = z - 34, n = 40; let up = 0, last = at(sx, sz); for (let k = 1; k <= n; k++) { const h = at(sx + (cx - 24 - sx) * k / n, sz + (cz - 8 - sz) * k / n), d = Math.abs(h - last); up += d > 2 ? d * 2 : d * .3; if (h <= SEA) up += 12; last = h; }
        bad += up + Math.abs(z - cz - 34) * .22 + Math.max(0, Math.hypot(x - cx, z - cz) - 104) * .5; looks.push([x, z, +bad.toFixed(1)]); if (bad < bs) { bs = bad; best = { x: x + .5, z: z + .5 }; }
      } }
    R.looks = looks; return best;
  }
  function stamp(G) {
    const c = R.at = place(G); if (!c) return;
    for (let z = Math.max(0, Math.floor(c.z - 68)); z <= Math.min(SZ - 1, c.z + 92); z++) for (let x = Math.max(0, Math.floor(c.x - 80)); x <= Math.min(SX - 1, c.x + 28); x++) {
      const f = c.x - x - .5, r = c.z - z - .5, w = share(f, r); if (w <= 0) continue; const i = x + z * SX, h = G[i], q = ground(f, r, x, z); G[i] = cl(Math.round(h + (q - h) * w), 3, SY - 12); }
  }
  const mine = () => R.on && HH_TV >= 8 && SX === 320 && SY >= 64;
  { const was = rlLimit113; rlLimit113 = function (G) { const t = performance.now(); R.at = null; try { if (mine()) stamp(G); } catch (e) { R.at = null; R.err = 'bay ' + (e && e.message); } R.ms = Math.round(performance.now() - t); return was.apply(this, arguments); }; }
  /* the open bay: no tree stands on the sand, by the rock or on the slope that looks at it. The salt wind keeps it low */
  const bare = (x, z) => { const f = R.at.x - x, r = R.at.z - z; return f > -9 && r > -34 && r < 58; };
  function clear() {
    for (let i = treeCanopies.length - 1; i >= 0; i--) { const t = treeCanopies[i]; if (!bare(t.x, t.z)) continue; const tx = Math.floor(t.x), tz = Math.floor(t.z);
      for (let z = Math.max(0, tz - 3); z <= Math.min(SZ - 1, tz + 3); z++) for (let x = Math.max(0, tx - 3); x <= Math.min(SX - 1, tx + 3); x++) { if (!bare(x + .5, z + .5) && Math.abs(x - tx) + Math.abs(z - tz) > 0) continue; let hit = false; for (let y = t.y + 1; y < Math.min(SY, t.y + t.h + 4); y++) { const k = IDX(x, y, z), b = world[k]; if (b === LOG || b === LEAVES) { world[k] = AIR; treeTrunkCells.delete(k); hit = true; } } if (hit) recalcCol(x, z); }
      treeCanopies.splice(i, 1); }
  }
  { const was = generate; generate = function () { const r = was.apply(this, arguments); if (R.at && mine()) try { clear(); } catch (e) { R.err = 'trees ' + (e && e.message); } return r; }; }
  /* Low salt-wind scrub on the headland: sweet tabaiba and heath, knee to shoulder high, thick where the ground holds and thin over the rock. Planted by the same numbers every time; drawn from where the bay is seen */
  const BUSH = [['tab1190', 1.15], ['tab1191', 1.35], ['tab1192', 1.0], ['drag82heath0', .34], ['drag82heath1', .42], ['drag82heath2', .30]], bush = [];
  function plant() {
    bush.length = 0; if (!R.at) return; const c = R.at, r0 = rng90(4177);
    for (let f = -8; f < 68; f += 2.1) for (let r = 4; r < 66; r += 2.1) { const a = r0(), b = r0(), k = r0(), q = r0(); const x = c.x - f - a * 2, z = c.z - r - b * 2, xi = Math.floor(x), zi = Math.floor(z); if (xi < 2 || zi < 2 || xi > SX - 3 || zi > SZ - 3) continue;
      const y = groundY(xi, zi); if (y < SEA + 2 || world[IDX(xi, y, zi)] !== GRASS || q > .38 + .8 * vn82(x * .13, 5.5, z * .13)) continue; const top = surfY(x, z); if (top == null) continue;
      if (f < 6 && y < SEA + 6 && q > .12) continue;   /* the meadow behind the sand stays open: people walk there */
      const m = BUSH[Math.floor(k * 5.99)], s = m[1] * (.7 + .65 * a); bush.push({ m: m[0], x, y: top - .06, z, s, h: s * (k > .5 ? 4.4 : 1), w: (b * 6.2832) }); }
    R.bushes = bush.length;
  }
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (bush.length && R.at && !IN.on && Math.abs(camEx - R.at.x + 26) < 96 && Math.abs(camEz - R.at.z + 26) < 96) for (let i = 0; i < bush.length; i++) { const b = bush[i]; if (frusSphere(b.x, b.y + b.h * .5, b.z, b.h * .7 + .4)) ibAdd(b.m, b.x, b.y, b.z, b.w, b.s, b.s, b.s, 1, 1, 1, 1, 0, 1, 0); } return r; }; }
  /* nothing tall grows wild on the sand, by the rock or on the headland */
  { let seen = null; const was = floraPlan119; floraPlan119 = function () { const p = was.apply(this, arguments); if (p !== seen && R.at && mine()) { seen = p; for (let i = p.length - 1; i >= 0; i--) { const f = p[i]; if (!bare(f.x, f.z)) continue; if (f.kind === 'orchil' || (f.kind === 'tabaiba' && f.y > SEA + 3)) continue; p[i] = p[p.length - 1]; p.pop(); } plant(); } return p; }; }
  /* the secret caves of the sea look for the island's best cliffs: not here (054i asks) */
  /* nobody from the ship comes ashore in sight of her rock: how much worse a landing is for being near it (052, 055zzzzzz5 and 055zzza ask) */
  const away = (x, z) => { if (!R.at || !mine()) return 0; const d = Math.hypot(x - R.at.x + 28, z - R.at.z + 14); return near(x, z) ? 900 : Math.max(0, 140 - d) * 5; };
  /* what the ground is made of, for its map (038 asks): 1 clean black sand, under 1 how green the land is; the trade wind's damp hangs on this slope */
  const look = (x, z, h) => { if (!R.at || !mine()) return 0; const f = R.at.x - x - .5, r = R.at.z - z - .5, w = share(f, r); if (w < .3) return 0; return h <= SEA + 2 && shoreAt(f, r) < 9 ? 1 : Math.min(.96, w); };
  const near = (x, z) => !!R.at && mine() && share(R.at.x - x, R.at.z - z) > .02;
  /* ---------- the way home ---------- */
  /* From behind her rock along the edge of the sand, up the bank, then by the ground as it is to the door of the Reed House. SAND: [in front of her, to her right] in metres. Kept as a line of points a metre
     apart (R.path: x, z, x, z ...), in the save; people walk it every day, so it is always bare */
  const SAND = [-.6, 1.9, 2.6, 2.6, 4.6, 4.4, 4.4, 7.2, 2.2, 10.4, -2.4, 13.6, -7.5, 16.4];
  const door = () => { const h = VALE63.made && VALE63.structures[2]; return h && !h.removed ? { x: h.x + MID81, z: h.z + MID81 + 7, y: h.y + 1 } : null; };
  const foot = (x, z) => { x = Math.floor(x); z = Math.floor(z); const h = groundY(x, z); return standOK(x, h + 1, z) ? h : -99; };
  /* corners are walked round, never cut through a wall, a trunk or over an edge */
  function smooth(P, turns, sure) { for (let k = 0; k < turns; k++) { const Q = P.slice(); for (let i = 2; i < P.length - 2; i += 2) { const x = P[i] * .4 + (P[i - 2] + P[i + 2]) * .3, z = P[i + 1] * .4 + (P[i - 1] + P[i + 3]) * .3; if (sure) { const h = foot(x, z), a = foot(P[i - 2], P[i - 1]), b = foot(P[i + 2], P[i + 3]); if (h < 0 || a > 0 && Math.abs(h - a) > 1 || b > 0 && Math.abs(h - b) > 1) continue; } Q[i] = x; Q[i + 1] = z; } P = Q; } return P; }
  function even(P, step) { const Q = [P[0], P[1]]; let left = step; for (let i = 2; i < P.length; i += 2) { let ax = P[i - 2], az = P[i - 1]; const bx = P[i], bz = P[i + 1]; let d = Math.hypot(bx - ax, bz - az); while (d >= left) { const t = left / d; ax += (bx - ax) * t; az += (bz - az) * t; Q.push(ax, az); d -= left; left = step; } left -= d; } Q.push(P[P.length - 2], P[P.length - 1]); return Q; }
  function way() {
    if (R.path || !R.at || !mine() || R.lost === worldSeed()) return; const D = door(); if (!D) return; const t0 = performance.now(), c = R.at; let P = [];
    for (let i = 0; i < SAND.length; i += 2) P.push(c.x - SAND[i], c.z - SAND[i + 1]); const n = P.length; P = even(smooth(even(P, .8), 6), 1);
    let ax = Math.floor(P[P.length - 2]), az = Math.floor(P[P.length - 1]), ids = null; const goal = nearGoal(D.x + .5, D.z + .5, D.y, 1.2);
    /* nobody goes up and down a drop every day: nor along the top of a wall: where the search takes one, it looks for the way round */
    const shun = new Set(); let least = 1e9; for (let k = 0; k < 14; k++) { let q = findPath(ax, groundY(ax, az) + 1, az, goal, D.x, D.y, D.z, 9000, undefined, shun); if (!q || !q.length) q = findPath(ax, groundY(ax, az) + 1, az, goal, D.x, D.y, D.z, 60000, undefined, shun); if (!q || !q.length) break;
      let last = groundY(ax, az), bad = 0, wet = 0; for (const id of q) { const X = id % SX, Z = Math.floor(id / SX) % SZ, h = Math.floor(id / (SX * SZ)) - 1; if (Math.abs(h - last) > 1 || groundY(X, Z) !== h) { shun.add(X + Z * SX); bad++; } if (h < SEA) { shun.add(X + Z * SX); wet++; } last = h; } const s = bad * 4 + wet * 3 + q.length * .1; if (s < least) { least = s; ids = q; } if (!bad && !wet) break; }
    if (!ids || !ids.length) { R.lost = worldSeed(); R.err = 'no way home'; return; }
    const L = P.slice(); for (const id of ids) L.push(id % SX + .5, Math.floor(id / SX) % SZ + .5); L.push(D.x + .5, D.z + .5);
    R.path = even(smooth(L, 10, true), 1).map(v => Math.round(v * 20) / 20); R.pathMs = Math.round(performance.now() - t0); R.trod = -1; if (WORN()) WORN().rebuild();
  }
  const close = (x, z) => { const P = R.path; let d = 1e9; if (P) for (let i = 0; i < P.length; i += 2) { const a = P[i] - x, b = P[i + 1] - z, q = a * a + b * b; if (q < d) d = q; } return Math.sqrt(d); };   /* how far from the way home */
  const worldSeed = () => SEED, WORN = () => window.WORN16;
  /* black sand shows no earth: there it is a trampled hollow, and footprints */
  if (WORN()) { const W = WORN(), was = W.extra; W.extra = put => { if (was) was(put); const P = R.path; if (!P) return; for (let i = 0; i + 3 < P.length; i += 2) for (let k = 0; k < 4; k++) { const x = P[i] + (P[i + 2] - P[i]) * k / 4, z = P[i + 1] + (P[i + 3] - P[i + 1]) * k / 4, on = look(x, z, groundY(Math.floor(x), Math.floor(z))) === 1, w = .62 + .10 * Math.sin(x * .63 - z * .47) + .05 * Math.sin(x * 1.9 + z), hi = on ? 0 : 238;
      if (hi) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const v = 1 - Math.hypot(a, b) * .42 / (1.75 * w); if (v > 0) put(x + a * .42, z + b * .42, Math.round(hi * Math.min(1, v * 1.25)), false); } } }; }
  function tread() { R.trod = dayCount; const T = window.TREAD16; if (!T || !T.add || !R.path) return; for (let i = 0; i < R.path.length; i += 2) { const x = R.path[i], z = R.path[i + 1], k = Math.floor(x) + Math.floor(z) * SX; if (look(x, z, groundY(Math.floor(x), Math.floor(z))) !== 1 && T.countable(k) && T.tread[k] < 900) T.add(k, 900 - T.tread[k]); } }
  if (typeof makeVale63 === 'function') { const was = makeVale63; makeVale63 = function () { const r = was.apply(this, arguments); try { way(); } catch (e) { R.err = 'way ' + (e && e.message); } return r; }; }
  { let t = 0; HH.on('tick:filter', (r, dt) => { t -= dt || 0; if (t <= 0) { t = 2; try { if (R.at && !R.path) way(); if (R.path && R.trod !== dayCount) tread(); } catch (e) { R.err = 'way ' + (e && e.message); } } return r; }, { id: 'hershore16/tick', owner: 'claudeA', order: 99474 }); }
  HH.on('extSave:filter', d => { if (R.path && mine()) d.shore16 = { p: R.path.map(v => Math.round(v * 20)) }; return d; }, { id: 'hershore16/save', owner: 'claudeA', order: 99474 });
  HH.on('extLoad:filter', (r, d) => { const q = d && d.shore16; R.path = q && Array.isArray(q.p) && q.p.length > 8 ? q.p.map(v => v / 20) : null; R.trod = -1; return r; }, { id: 'hershore16/load', owner: 'claudeA', order: 99474 });
  { const was = generate; generate = function () { R.path = null; R.lost = null; return was.apply(this, arguments); }; }
  Object.assign(R, { shoreAt, share, ground, place, mine, near, look, away, bush, way, door, close });
  return R;
})();
/* ===================== [HER SHORE 16] END ===================== */
