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
  /* Low salt-wind scrub on the headland: sweet tabaiba and tamarisk that the wind keeps low (tree heath stood here until 31 Dec 2026: it belongs in the cloud belt, not in the spray), knee to shoulder high, thick where the ground holds and thin over the rock. Planted by the same numbers every time; drawn from where the bay is seen */
  const BUSH = [['tab1190', 1.15], ['tab1191', 1.35], ['tab1192', 1.0], ['tama16g0', .36], ['tama16g1', .44], ['tama16g2', .32]], bush = [];
  function plant() {
    bush.length = 0; if (!R.at) return; const c = R.at, r0 = rng90(4177);
    for (let f = -8; f < 68; f += 2.1) for (let r = 4; r < 66; r += 2.1) { const a = r0(), b = r0(), k = r0(), q = r0(); const x = c.x - f - a * 2, z = c.z - r - b * 2, xi = Math.floor(x), zi = Math.floor(z); if (xi < 2 || zi < 2 || xi > SX - 3 || zi > SZ - 3) continue;
      const y = groundY(xi, zi); if (y < SEA + 2 || world[IDX(xi, y, zi)] !== GRASS || q > .38 + .8 * vn82(x * .13, 5.5, z * .13)) continue; const top = surfY(x, z); if (top == null) continue;
      if (f < 6 && y < SEA + 6 && q > .12) continue;   /* the meadow behind the sand stays open: people walk there */
      const m = BUSH[Math.floor(k * 5.99)] || BUSH[0], s = m[1] * (.7 + .65 * a); if (inWay(x, z, s)) continue; bush.push({ m: m[0], x, y: top - .06, z, s, h: s * (k > .5 ? 4 : 1), w: (b * 6.2832) }); }
    R.bushes = bush.length;
  }
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (bush.length && R.at && !IN.on && Math.abs(camEx - R.at.x + 26) < 96 && Math.abs(camEz - R.at.z + 26) < 96) for (let i = 0; i < bush.length; i++) { const b = bush[i]; if (frusSphere(b.x, b.y + b.h * .5, b.z, b.h * .7 + .4) && IB82.M[b.m]) ibAdd(b.m, b.x, b.y, b.z, b.w, b.s, b.s, b.s, 1, 1, 1, 1, 0, 1, 0); } return r; }; }
  /* nothing tall grows wild on the sand, by the rock or on the headland */
  /* nor in the way home, where people walk every day: as wide as the plant is and half a step more */
  const WIDE = { cardon: 1.5, tabaiba: 1.35, sabina: 1.5, palm: .7, bracken: .7, rush: .6 }, inWay = (x, z, wide) => !!R.path && close(x, z) < wide + .75 || !!HH.fourDoors16 && HH.fourDoors16.yard(x, z, wide * .5);
  { let seen = null, path = null; const was = floraPlan119; floraPlan119 = function () { const p = was.apply(this, arguments); if ((p !== seen || path !== R.path) && R.at && mine()) { seen = p; path = R.path; for (let i = p.length - 1; i >= 0; i--) { const f = p[i]; if (inWay(f.x, f.z, (WIDE[f.kind] || .5) * (f.s || 1))) { p[i] = p[p.length - 1]; p.pop(); continue; } if (!bare(f.x, f.z)) continue; if (f.kind === 'orchil' || (f.kind === 'tabaiba' && f.y > SEA + 3)) continue; p[i] = p[p.length - 1]; p.pop(); } plant(); } return p; }; }
  /* loose stones, broom and fern: kicked aside or trodden out long ago; the black sand right by her rock is clean */
  { let seen = null, path = null; const was = scatterBuild82; scatterBuild82 = function () { const r = was.apply(this, arguments); if ((seen !== SC82.key || path !== R.path) && R.path && R.at && mine()) { seen = SC82.key; path = R.path; const keep = q => { const w = q.k === 'rock' ? .5 * q.s : q.k === 'shrub' || q.k === 'broom' ? .6 * q.s : -.3; /* grass and flowers are trodden out where the feet come down */ return !(inWay(q.x, q.z, w) || q.k === 'rock' && Math.hypot(q.x - R.at.x, q.z - R.at.z) < 15 && look(q.x, q.z, q.gy) === 1); }; SC82.items = SC82.items.filter(keep); for (const g of SC82.grid.values()) g.items = g.items.filter(keep); } return r; }; }
  /* the grass and flowers along the edges of paths and walls (031, 055zc): the same, and between the way and the doors she goes to */
  { const was = l116EdgeBuild; l116EdgeBuild = function () { const r = was.apply(this, arguments); if (R.path && R.at && mine()) try { for (const c of EDGE116.cells.values()) { if (close(c.x, c.z) > 27) continue; const it = c.it; let w = 0; for (let i = 0; i < it.length; i++) { const q = it[i], half = q[0].startsWith('edgem') ? .1 : .22 * (q[4] || 1), d = .3 + half; if (close(q[1], q[3]) < d + .12 || HH.fourDoors16 && HH.fourDoors16.trodden(q[1], q[3]) < d) { EDGE116.n--; continue; } it[w++] = q; } it.length = w; } } catch (e) { R.err = 'edge ' + (e && e.message); } return r; }; }
  /* the small stones baked into the ground (000 asks): the same */
  const swept = (x, z, b) => { if (!R.at || !mine()) return false; const c = R.at, d = Math.hypot(x - c.x, z - c.z); return d < 15 && b === SAND || !!R.path && d < 400 && close(x, z) < 1.05; };
  /* the secret caves of the sea look for the island's best cliffs: not here (054i asks) */
  /* nobody from the ship comes ashore in sight of her rock: how much worse a landing is for being near it (052, 055zzzzzz5 and 055zzza ask) */
  const away = (x, z) => { if (!R.at || !mine()) return 0; const d = Math.hypot(x - R.at.x + 28, z - R.at.z + 14); return near(x, z) ? 900 : Math.max(0, 140 - d) * 5; };
  /* what the ground is made of, for its map (038 asks): 1 clean black sand, under 1 how green the land is; the trade wind's damp hangs on this slope */
  const look = (x, z, h) => { if (!R.at || !mine()) return 0; const f = R.at.x - x - .5, r = R.at.z - z - .5, w = share(f, r); if (w < .3) return 0; return h <= SEA + 2 && shoreAt(f, r) < 9 ? 1 : Math.min(.96, w); };
  const near = (x, z) => !!R.at && mine() && share(R.at.x - x, R.at.z - z) > .02;
  /* ---------- the way home ---------- */
  /* From behind her rock along the edge of the sand, up the bank, then by the ground as it is to the door of the Reed House. SAND: [in front of her, to her right] in metres. Kept as a line of points a metre
     apart (R.path: x, z, x, z ...), in the save; people walk it every day, so it is always bare */
  const SAND = [-.6, 1.9, 2.6, 2.6, 4.6, 4.4, 4.4, 7.2, 2.2, 10.4, .6, 11.8];
  const door = () => { const h = VALE63.made && VALE63.structures[2]; return h && !h.removed ? { x: h.x + MID81, z: h.z + MID81 + 7, y: h.y + 1 } : null; };
  const foot = (x, z) => { x = Math.floor(x); z = Math.floor(z); const h = groundY(x, z); return standOK(x, h + 1, z) ? h : -99; };
  /* room for a whole body, not only for feet: shoulders past a trunk, a wall or a kerb. (29 Dec: the way ran so close by the old dragon tree at her door that she stopped at its trunk.) A tree is only measured once it has
     been drawn, so it is given a trunk here */
  const TRUNK = { dragonold: 1.75, drago: 1.0 }; let stems = null;   /* where trunks leave no room, on a grid of half metres */
  function trunks() { stems = new Uint8Array(SX * SZ * 4); const W = SX * 2, H = SZ * 2; for (const t of treeCanopies) { const r = ((TRUNK[t.sp] || .62) + .72) * 2, X = t.x * 2, Z = t.z * 2; for (let z = Math.max(0, Math.floor(Z - r)); z <= Math.min(H - 1, Z + r); z++) for (let x = Math.max(0, Math.floor(X - r)); x <= Math.min(W - 1, X + r); x++) if (Math.hypot(x + .5 - X, z + .5 - Z) < r + .2) stems[x + z * W] = 1; } skirts(); }
  /* And past what is only drawn. The earth and stones round a house reach 7 m out from its middle (012, 055zzzzz7), but the blocks under them end at 5.8: the way ran in between, and on the video of 29 Dec she waded to
     her knees through the bank of three houses, and through the pots and the rubble beside two flights of steps (Jessie: "she was able to walk through like the grass ... that is surrounding the houses"; "it took out the
     realism"). loose: how much of that room is given up where a village stands too close for it */
  let loose = 0;
  function skirts() {
    const W = SX * 2, H = SZ * 2, C = MID81 + .5, home = VALE63.structures[2], mark = (x0, x1, z0, z1, no) => { for (let z = Math.max(0, Math.floor(z0 * 2)); z <= Math.min(H - 1, z1 * 2); z++) for (let x = Math.max(0, Math.floor(x0 * 2)); x <= Math.min(W - 1, x1 * 2); x++) if (no(x / 2 + .25, z / 2 + .25)) stems[x + z * W] = 1; };
    /* where the ground beside it is level with its floor the bank runs out into it; where it falls away there is a wall of stones under the edge, and one keeps further off */
    const edge = new Float32Array(32), rim = (h, cx, cz) => { for (let i = 0; i < 32; i++) { const a = (i + .5) * Math.PI / 16 - Math.PI, y = terrainPoint111(cx + Math.cos(a) * 7.6, cz + Math.sin(a) * 7.6); edge[i] = y === null || h.y + 1 - y > .35 ? 8.2 - loose * .3 : 7.32 - loose * .05; } };
    const round = (h, door) => { const cx = h.x + C, cz = h.z + C, mine = h === home, stair = [8, 9, 10].some(d => inB(h.x + MID81, h.y + 8 - d, h.z + MID81 + d) && d > 8 && get(h.x + MID81, h.y + 8 - d, h.z + MID81 + d) === BID.cpath), end = door ? 0 : stair ? 11.6 : 8.4;
      rim(h, cx, cz); mark(cx - 8.3, cx + 8.3, cz - 8.3, cz + 12, (x, z) => { const u = Math.abs(x - cx), v = z - cz; if (mine && R.rise && v > 5.5 && v < 9.6 + R.rise && x - cx > 2.2 && x - cx < 4.1) return true; /* the stones at the side of the steps */ if (v > 0 && u < (door ? 1.6 : mine ? v * .5 : 0)) return false; const d = Math.hypot(u, v); return d < 8.2 && d < edge[Math.floor((Math.atan2(v, x - cx) + Math.PI) / Math.PI * 16) & 31] || !mine && v > 0 && v < end && u < 2.5 - loose * .3; }); };   /* before her own door the earth is cut away as wide as a cart: there she goes in */
    for (const h of VALE63.structures) if (h && !h.removed && h.style82) round(h, false); if (HH.fourDoors16) for (const h of HH.fourDoors16.all()) round(h, true);
    /* a hide on its frame, a net, a smoking rack, a clay pit: none of them is solid */
    for (const p of props) { if (!p.t || p.tid === 'door') continue; const r = Math.max(p.t.w || 1, p.t.d || 1) * .5 + .55 - loose * .15; mark(p.cx - r, p.cx + r, p.cz - r, p.cz + r, (x, z) => Math.hypot(x - p.cx, z - p.cz) < r); }
  }
  function fits(x, z) { if (stems && stems[Math.floor(x * 2) + Math.floor(z * 2) * SX * 2]) return false; const y = terrainSupport111(x, z, .46), p = terrainPoint111(x, z); if (y == null || p != null && y - p > .75) return false; /* a fallen trunk lies there */ if (!bodyBlocked111(x, y + .004, z, .46, 1.45, true)) return true; const k = Math.floor(y) + 1; return k - y <= .36 && !bodyBlocked111(x, k + .004, z, .46, 1.45, true); }
  /* corners are walked round, never cut through a wall, a trunk or over an edge */
  function open(ax, az, bx, bz) { const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 4) || 1; let last = -1; for (let k = 0; k <= n; k++) { const h = foot(ax + (bx - ax) * k / n, az + (bz - az) * k / n); if (h < 0 || last > 0 && Math.abs(h - last) > 1) return false; last = h; if (k && !fits(ax + (bx - ax) * k / n, az + (bz - az) * k / n)) return false; } return true; }
  const slope = (ax, az, bx, bz) => { const a = terrainPoint111(ax, az), b = terrainPoint111(bx, bz); return a == null || b == null ? 0 : Math.abs(a - b) / Math.max(.3, Math.hypot(ax - bx, az - bz)); };
  /* the highest edge within a foot's width of a stretch: where earth was cut away before a door it stands up a metre, sheer, and smoothing drew the way along the top of it (island 7) */
  const lip = (ax, az, bx, bz) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) * 4) || 1, l = Math.hypot(bx - ax, bz - az) || 1, u = -(bz - az) / l * .3, v = (bx - ax) / l * .3; let m = 0, was = null; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, y = c117Gy(x, z); m = Math.max(m, Math.abs(c117Gy(x + u, z + v) - y), Math.abs(c117Gy(x - u, z - v) - y), was === null ? 0 : Math.abs(y - was)); was = y; } return m; };
  function smooth(P, turns, sure) {
    for (let k = 0; k < turns; k++) for (let i = 2; i < P.length - 2; i += 2) {
      const a = P[i - 2], b = P[i - 1], c = P[i + 2], d = P[i + 3], x = P[i] * .4 + (a + c) * .3, z = P[i + 1] * .4 + (b + d) * .3;
      if (sure) { if (!open(a, b, x, z) || !open(x, z, c, d) || tight(x, z) && !tight(P[i], P[i + 1])) continue; const now = Math.max(slope(a, b, x, z), slope(x, z, c, d)); if (now > .34 && now > Math.max(slope(a, b, P[i], P[i + 1]), slope(P[i], P[i + 1], c, d))) continue; const e = Math.max(lip(a, b, x, z), lip(x, z, c, d)); if (e > .6 && e > Math.max(lip(a, b, P[i], P[i + 1]), lip(P[i], P[i + 1], c, d)) + .02) continue; }
      P[i] = x; P[i + 1] = z;
    } return P;
  }
  /* a trunk, a wall or an edge right beside it: feet keep half a step away from those */
  const tight = (x, z) => { x = Math.floor(x); z = Math.floor(z); const h = foot(x, z); for (let k = 0; k < 4; k++) { const n = foot(x + (k === 0) - (k === 1), z + (k === 2) - (k === 3)); if (n < 0 || Math.abs(n - h) > 1) return true; } return false; };
  function even(P, step) { const Q = [P[0], P[1]]; let left = step; for (let i = 2; i < P.length; i += 2) { let ax = P[i - 2], az = P[i - 1]; const bx = P[i], bz = P[i + 1]; let d = Math.hypot(bx - ax, bz - az); while (d >= left) { const t = left / d; ax += (bx - ax) * t; az += (bz - az) * t; Q.push(ax, az); d -= left; left = step; } left -= d; } Q.push(P[P.length - 2], P[P.length - 1]); return Q; }
  /* How feet wear a path. A metre up or down a slope g costs a walker, there and back, about 1 + 20.8 g2 - 23.5 g4 of a level one (after Minetti 2002); from it follows by itself that a
     hill steeper than about a quarter is not taken straight, but round, or in zigzags (Llobera and Sluckin 2007). Turning costs too, or it would zigzag at every step. Sources: docs/research/WORN-PATHS.md
     From cell to cell in 16 directions, over the ground as it is drawn and walked on */
  const TO = [[1, 0], [2, 1], [1, 1], [1, 2], [0, 1], [-1, 2], [-1, 1], [-2, 1], [-1, 0], [-2, -1], [-1, -1], [-1, -2], [0, -1], [1, -2], [1, -1], [2, -1]], TURN = .30;
  const effort = g => { g = Math.abs(g); const q = g * g; return 1 + 20.8 * q - 23.5 * q * Math.min(q, .3) + (g > .3 ? 26 * (g - .3) : 0) + (g > .5 ? 60 * (g - .5) : 0); };
  let desk = null;   /* what a search for a way writes on: 15 MB on a big island. One for all the searches of a founding, put away four seconds later (31 Dec 2026: ten of them were 150 MB in one go) */
  function worn(ax, az, bx, bz, head) {
    const N = SX * SZ, W = desk && desk.N === N ? desk : (setTimeout(() => { desk = null; }, 4000), desk = { N, F: new Int16Array(N), Y: new Float32Array(N), LAID: new Uint8Array(N), G: new Float32Array(N * 16), from: new Int32Array(N * 16), done: new Uint8Array(N * 16) }), F = W.F.fill(-1), Y = W.Y.fill(0), LAID = W.LAID.fill(0) /* paving, a floor: flat to its edge, so only a low kerb can be taken there */, G = W.G.fill(1e9), from = W.from.fill(-1), heap = [], cost = [];
    /* each cell is crossed at its middle, or, where there is no room, a hand or two beside it: between two houses there is just room for one person */
    const OX = new Int8Array(N), OZ = new Int8Array(N), NEAR = [0, 0, 1, 0, -1, 0, 0, 1, 0, -1, 1, 1, 1, -1, -1, 1, -1, -1];
    const at = i => { let f = F[i]; if (f === -1) { const x = i % SX, z = (i - x) / SX, h = foot(x, z); f = -2; if (h >= SEA) for (let k = 0; k < 18; k += 2) if (fits(x + .5 + NEAR[k] * .3, z + .5 + NEAR[k + 1] * .3)) { f = h; OX[i] = NEAR[k] * 30; OZ[i] = NEAR[k + 1] * 30; break; } F[i] = f; if (f > 0) { const y = terrainPoint111(x + .5 + OX[i] / 100, z + .5 + OZ[i] / 100); Y[i] = y == null ? h + 1 : y; if (y == null) LAID[i] = 1; } } return f; };
    const S = new Uint8Array(N), side = (j, x, z) => (S[j] || (S[j] = tight(x, z) ? 2 : 1)) === 2;
    const push = (k, c) => { let i = heap.length; heap.push(k); cost.push(c); while (i) { const p = (i - 1) >> 1; if (cost[p] <= c) break; heap[i] = heap[p]; cost[i] = cost[p]; i = p; } heap[i] = k; cost[i] = c; };
    const pop = () => { const k = heap[0], l = heap.pop(), c = cost.pop(), n = heap.length; if (n) { let i = 0; for (;;) { let a = i * 2 + 1; if (a >= n) break; if (a + 1 < n && cost[a + 1] < cost[a]) a++; if (cost[a] >= c) break; heap[i] = heap[a]; cost[i] = cost[a]; i = a; } heap[i] = l; cost[i] = c; } return k; };
    const step = (x, z) => !!HH.underBank16 && HH.underBank16.tread(x + .5, z + .5) !== null;   /* a flight of stones before a door: steep, but laid to be climbed */
    const rest = (x, z) => Math.hypot(bx - x, bz - z) * .8, s = ax + az * SX; if (at(s) < 0) return null; for (let d = 0; d < 16; d++) { let t = Math.abs(d - head) % 16; if (t > 8) t = 16 - t; G[s * 16 + d] = t * TURN; push(s * 16 + d, t * TURN + rest(ax, az)); }
    let n = 0; const done = W.done.fill(0);
    while (heap.length) {
      const k = pop(); if (done[k]) continue; done[k] = 1; n++; const d = k & 15, i = k >> 4, x = i % SX, z = (i - x) / SX; if (Math.abs(x - bx) <= 1 && Math.abs(z - bz) <= 1) { const P = []; for (let q = k; q >= 0; q = from[q]) { const j = q >> 4; P.push((j - j % SX) / SX + .5 + OZ[j] / 100, j % SX + .5 + OX[j] / 100); } R.looked = n; return P.reverse(); }
      for (let t = -4; t <= 4; t++) {
        const e = (d + t + 16) & 15, [dx, dz] = TO[e], X = x + dx, Z = z + dz; if (X < 2 || Z < 2 || X >= SX - 2 || Z >= SZ - 2) continue; const j = X + Z * SX, q = j * 16 + e; if (done[q]) continue; const h = at(j); if (h < 0 || Math.abs(h - F[i]) > 1 || (LAID[i] || LAID[j]) && Math.abs(Y[i] - Y[j]) > .42) continue;
        /* the cells it passes over on the way must do as well */
        if (dx && dz) { const u = Math.abs(dx) > 1 ? x + dx / 2 : Math.abs(dz) > 1 ? x : x + dx, v = Math.abs(dz) > 1 ? z + dz / 2 : z, u2 = Math.abs(dx) > 1 ? u : Math.abs(dz) > 1 ? x + dx : x, v2 = Math.abs(dz) > 1 ? v : z + dz, a = at(u + v * SX), b = at(u2 + v2 * SX); if (a < 0 || b < 0 || Math.abs(a - h) > 1 || Math.abs(b - h) > 1 || Math.abs(a - F[i]) > 1 || Math.abs(b - F[i]) > 1) continue; const p = u + v * SX, q = u2 + v2 * SX; if ((LAID[p] || LAID[q]) && (Math.abs(Y[p] - Y[i]) > .42 || Math.abs(Y[q] - Y[i]) > .42)) continue; }
        const L = Math.hypot(dx, dz), c = G[k] + L * (step(X, Z) && step(x, z) ? 3 : effort((Y[j] - Y[i]) / L)) * (roadT[j] & 15 || roadG[j] ? .8 : 1) + (side(j, X, Z) ? L * .9 : 0) + Math.abs(t) * TURN; if (c < G[q]) { G[q] = c; from[q] = k; push(q, c + rest(X, Z)); }
      }
    }
    return null;
  }
  /* The old dragon tree stands half across the steps to her door. They are laid two cells wider to the east of it, with a level place before the door, and she walks up beside the trunk (29 Dec) */
  function landing() {
    const h = VALE63.structures[2]; if (!h || h.removed || !h.style82) return; const x0 = h.x + MID81, z0 = h.z + MID81, g = h.y; let rise = 0; for (let d = 9; d <= 10; d++) if (get(x0, g + 8 - d, z0 + d) === BID.cpath) rise = d - 8; R.rise = rise; if (!rise) return;
    const top = get(x0, g, z0 + 7); for (let d = 6; d <= 8 + rise; d++) for (let u = 1; u <= 2; u++) { const x = x0 + u, z = z0 + d, y = g - Math.max(0, d - 8), i = x + z * SX; if (!inB(x, y, z) || terrainHeights[i] > y || roadT[i] || pcell.has(IDX(x, y, z))) continue; for (let k = terrainHeights[i] + 1; k < y; k++) setBlock(x, k, z, BID.dirt); if (d >= 8) setBlock(x, y, z, BID.cpath); else if (terrainHeights[i] < y) setBlock(x, y, z, NATB.has(top) ? top : BID.dirt); if (terrainHeights[i] < y) { terrainHeights[i] = y; GRD.h.set(i, y); } }
    markBox(x0, 0, z0 + 5, x0 + 4, g + 1, z0 + 12); WALK111.patches.clear();
  }
  function way() {
    if (R.path || !R.at || !mine() || R.lost === worldSeed()) return; const D = door(); if (!D) return; const t0 = performance.now(), c = R.at; let P = [];
    for (let i = 0; i < SAND.length; i += 2) P.push(c.x - SAND[i], c.z - SAND[i + 1]); const n = P.length; P = even(smooth(even(P, .8), 6), 1);
    const l = P.length, sx = Math.floor(P[l - 2]), sz = Math.floor(P[l - 1]), facing = (x, z) => (Math.round(Math.atan2(z, x) / Math.PI * 8) + 16) % 16, first = facing(P[l - 2] - P[l - 8], P[l - 1] - P[l - 7]);
    const by = stops => { let x = sx, z = sz, h = first, A = []; for (const [X, Z] of stops) { const q = worn(x, z, X, Z, h); if (!q) return null; const n = q.length; if (n > 5) h = facing(q[n - 2] - q[n - 6], q[n - 1] - q[n - 5]); A = A.concat(A.length ? q.slice(2) : q); x = Math.floor(q[n - 2]); z = Math.floor(q[n - 1]); } return A; };
    /* the three houses beside it (055zzzzzzzp) are found along the plain way; then the way goes by their doors */
    const home = [D.x, D.z], room = stops => { let q = null; for (loose = 0; loose < 4 && !q; loose++) { trunks(); q = by(stops); } R.loose = loose - 1; return q; };
    landing(); let Q = room([home]); if (Q) { const doors = HH.fourDoors16 && HH.fourDoors16.raise(even(P.concat(Q), 1), Math.round(l / 2)); if (doors) Q = room(doors.concat([home])); } if (!Q) { R.lost = worldSeed(); R.err = 'no way home'; return; }
    const L = P.concat(Q, [D.x + .5, D.z + .5]);
    R.path = even(smooth(L, 10, true), 1).map(v => Math.round(v * 20) / 20); R.pathMs = Math.round(performance.now() - t0); R.trod = -1; stems = null; EDGE116.ver = -1; relaid(); if (WORN()) WORN().rebuild(); for (let i = 0; i < R.path.length; i += 6) { const k = (Math.floor(R.path[i]) >> 4) + (Math.floor(R.path[i + 1]) >> 4) * NCX; if (chunks[k] && chunks[k].built) dirtyChunks.add(k); }   /* pieces of ground already made lose the stones in the way */
  }
  /* from which side the way comes to her own door: -1 from the west, 1 from the east. What stands by the door (055zzzzz7) stands on the other side */
  R.side = h => { const P = R.path; if (!P || h !== VALE63.structures[2]) return 0; const cx = h.x + MID81 + .5, cz = h.z + MID81 + .5; for (let i = P.length - 2; i > 0; i -= 2) { const u = P[i] - cx; if (Math.hypot(u, P[i + 1] - cz) > 7.6) return u < -.4 ? -1 : 1; } return 0; };
  const close = (x, z) => { const P = R.path; let d = 1e9; if (P) for (let i = 0; i < P.length; i += 2) { const a = P[i] - x, b = P[i + 1] - z, q = a * a + b * b; if (q < d) d = q; } return Math.sqrt(d); };   /* how far from the way home */
  const worldSeed = () => SEED, WORN = () => window.WORN16;
  /* Nobody leaves a trunk lying across the way they walk every day: a fallen tree (054, laid to rest by 055zzzzf) is turned to where it keeps off it, or cut where it would not (29 Dec: on her own island one as
     thick as she is tall lay over it, and she walked through the wood). r: half as thick as it is there, and room for her shoulders */
  if (typeof FALLEN16 !== 'undefined') FALLEN16.clear = (x, z, yaw, L, sx, sy) => {
    const P = R.path; if (!P || !mine() || close(x, z) > L + 3) return L; const c = Math.cos(yaw), s = -Math.sin(yaw);
    for (let d = 0; d <= L; d += .5) { const u = d / sx, r = (u < 3.2 ? .34 - .14 * u / 3.2 : .2) * sy + .75, X = x + c * d, Z = z + s * d; for (let i = 0; i < P.length; i += 2) { const a = P[i] - X, b = P[i + 1] - Z; if (a * a + b * b < r * r) return Math.max(0, d - .6); } }
    return L;
  };
  const relaid = () => { if (typeof FALLEN16 !== 'undefined') FALLEN16.M.clear(); };
  /* black sand shows no earth: there it is a trampled hollow, and footprints */
  if (WORN()) { const W = WORN(), was = W.extra; W.extra = put => { if (was) was(put); const P = R.path; if (!P) return; for (let i = 0; i + 3 < P.length; i += 2) for (let k = 0; k < 4; k++) { const x = P[i] + (P[i + 2] - P[i]) * k / 4, z = P[i + 1] + (P[i + 3] - P[i + 1]) * k / 4, on = look(x, z, groundY(Math.floor(x), Math.floor(z))) === 1, w = .62 + .10 * Math.sin(x * .63 - z * .47) + .05 * Math.sin(x * 1.9 + z), hi = on ? 0 : 238;
      if (hi) for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const v = 1 - Math.hypot(a, b) * .42 / (1.75 * w); if (v > 0) put(x + a * .42, z + b * .42, Math.round(hi * Math.min(1, v * 1.25)), false); } } }; }
  function tread() { R.trod = dayCount; const T = window.TREAD16; if (!T || !T.add || !R.path) return; for (let i = 0; i < R.path.length; i += 2) { const x = R.path[i], z = R.path[i + 1], k = Math.floor(x) + Math.floor(z) * SX; if (look(x, z, groundY(Math.floor(x), Math.floor(z))) !== 1 && T.countable(k) && T.tread[k] < 900) T.add(k, 900 - T.tread[k]); } }
  if (typeof makeVale63 === 'function') { const was = makeVale63; makeVale63 = function () { const r = was.apply(this, arguments); try { way(); } catch (e) { R.err = 'way ' + (e && e.message); } return r; }; }
  { let t = 0; HH.on('tick:filter', (r, dt) => { t -= dt || 0; if (t <= 0) { t = 2; try { if (R.at && !R.path) way(); if (R.path && R.trod !== dayCount) tread(); } catch (e) { R.err = 'way ' + (e && e.message); } } return r; }, { id: 'hershore16/tick', owner: 'claudeA', order: 99474 }); }
  /* what the story itself puts in the village (the well, Gil's timber) stands beside the way, not in it (29 Dec: one island's well stood on it, and she stopped there) */
  { let own = 0; const was = canPlaceProp; canPlaceProp = function (t, x, y, z, rot) { if (own && R.path && R.at && mine()) { const w = (rot & 1 ? t.d : t.w) || 1, d = (rot & 1 ? t.w : t.d) || 1; if (close(x + w / 2, z + d / 2) < Math.hypot(w, d) / 2 + .7) return 'the way home goes here'; } return was.apply(this, arguments); };
    const w1 = placeWell70, w2 = placeGilTimber70; placeWell70 = function () { own++; try { return w1.apply(this, arguments); } finally { own--; } }; placeGilTimber70 = function () { own++; try { return w2.apply(this, arguments); } finally { own--; } }; }
  HH.on('extSave:filter', d => { if (R.path && mine()) d.shore16 = { p: R.path.map(v => Math.round(v * 20)) }; return d; }, { id: 'hershore16/save', owner: 'claudeA', order: 99474 });
  HH.on('extLoad:filter', (r, d) => { const q = d && d.shore16; R.path = q && Array.isArray(q.p) && q.p.length > 8 ? q.p.map(v => v / 20) : null; R.trod = -1; relaid(); return r; }, { id: 'hershore16/load', owner: 'claudeA', order: 99474 });
  { const was = generate; generate = function () { R.path = null; R.lost = null; return was.apply(this, arguments); }; }
  Object.assign(R, { swept, shoreAt, share, ground, place, mine, near, look, away, bush, way, door, close,
    /* whether something so wide would stand in the way home or in a yard: the shore plants ask before they take root */ keep: (x, z, wide) => !!R.at && mine() && inWay(x, z, wide || .5) });
  return R;
})();
/* ===================== [HER SHORE 16] END ===================== */
