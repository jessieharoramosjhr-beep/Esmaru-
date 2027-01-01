/* ===================== [FOUR DOORS 16] BEGIN · owner claudeA · HH.fourDoors16 =====================
   Lisuna's walk home on the evening she turns eighteen, past three doors nobody opens, to the one where the light is on. It is how the game begins.

   Jessie, 28 Dec 2026: "Let's do your pick", then "Perfect let's do it"; 29 Dec: "Yes, it should have been in the fucking tracker" / "Oh wait, so it was there" (work sheet 71, joined to 73).
   The script, every line and Jessie's 21 recordings: docs/scripts/lisuna/day-01/four-doors/. What comes before it, her rock and the walk that is the loading: 055zzzzzzzo.

   THE THREE HOUSES (this part) belong to the island like the path does: raised when a new story island is made, beside her worn path, and there on every later day.
     fallen   the roof has come down, grass grows inside. A clay goat stands on the ledge. "There were children in this house."
     tied     its door is tied shut with three turns of rope. "The people in this one came home hungry."
     hers     Aulinai's. Three pairs of dents in the boards, where a hand has knocked since they were six.
   Nobody lives in them and nobody loses a home. They are not in VALE63.structures (that list is by number: households, quests, land), but wear the same walls, sod and grass (islMesh82, 055zzzzz7).
   Every door looks south, as in the village: [S] the trade wind comes from the north-east all summer; [G] so a house turns its back on it.
   Frame rules: the houses are made once with the island; the save keeps four numbers for each. In play a list of three is gone through once a picture. Test: tests/four-doors.cjs */
HH.fourDoors16 = (() => {
  const D = { on: true, H: [], err: null, looks: 0 }, C = MID81 + .5, KIND = ['fallen', 'tied', 'hers'], FRONT = [7.6, 8.7, 7.6];   /* metres from the middle of each house to where the path goes by its door: she keeps away from the tied one */
  /* every house on the island that is not one of the village's: these three, and those of the little villages round the caves (055zzzzzzzzk9), which are built and drawn by the same hands. One list, made again only when one of the two changes */
  let all = [], all0 = null, all1 = null; D.all = () => { const M = HH.hamlet16 && HH.hamlet16.houses; if (all0 !== D.H || all1 !== M) { all0 = D.H; all1 = M; all = M && M.length ? D.H.concat(M) : D.H; } return all; };
  const DOOR = [[62, 86, 50], [45, 66, 35], [29, 46, 22]], SIDE = 4;   /* metres of path from each door to home: best, most, least. SIDE: how far to the side of a door the way may go by */
  const GAP = 13, hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ============================ the ground they stand on ============================ */
  /* x, z: the middle of the house. The path goes by at the door's own height */
  function ground(x, z, g, loose) {
    let sum = 0; for (let v = -9; v <= 10; v++) for (let u = -8; u <= 8; u++) {
      if (hyp(u, v) > 8.2 && !(v > 0 && Math.abs(u) < 2)) continue; const X = Math.floor(x) + u, Z = Math.floor(z) + v; if (X < 4 || Z < 4 || X > SX - 5 || Z > SZ - 5) return 1e9; const i = X + Z * SX, h = terrainHeights[i];
      if (h < SEA + 1 || lotAt[i] || roadG[i] || h - g > 3 + loose * 2 || g - h > 4 + loose * 3) return 1e9; sum += h > g ? (h - g) * 1.6 : (g - h) * .7; }
    return sum;
  }
  function site(P, from, loose) {
    const n = P.length / 2, S = VALE63.structures.filter(h => h && !h.removed).map(h => [h.x + C, h.z + C]), best = [[], [], []], hole = []; try { for (const m of CAVES16.mouths) hole.push([m.x, m.z]); } catch (_) {} try { for (const c of TC112.caves) hole.push([c.mx, c.mz]); } catch (_) {}
    for (let i = from; i < n; i++) { const left = n - 1 - i; for (let k = 0; k < 3; k++) { const [want, most, least] = DOOR[k]; if (left > most + loose * 14 || left < least - loose * 2) continue;
      for (let o = -1; o <= 5; o += 1.5) for (let e = -9; e <= 9; e += 3) { const x = Math.floor(P[i * 2] + e) + .5, wx = x - cl(e, -SIDE, SIDE), wz = P[i * 2 + 1] - o, z = Math.floor(wz - FRONT[k]) + .5; if (x < 12 || z < 12 || x > SX - 12 || z > SZ - 14) continue; const g = groundY(Math.floor(x), Math.floor(wz)); if (g < SEA + 2) continue;
        let c = Math.abs(left - want) * .22 + Math.abs(o) * .5 + Math.abs(e) * .35, no = false;
        for (const q of S) if (hyp(q[0] - x, q[1] - z) < 16.2 - loose) { no = true; break; } if (no) continue; for (const q of hole) if (hyp(q[0] - x, q[1] - z) < 14) { no = true; break; } if (no) continue;
        for (const p of props) if (Math.abs(p.cx - x) < 9 && Math.abs(p.cz - z) < 9 && hyp(p.cx - x, p.cz - z) < 9) { no = true; break; } if (no) continue;
        for (const t of treeCanopies) { const d = hyp(t.x - x, t.z - z); if (t.sp === 'dragonold' && d < 13) { no = true; break; } if (d < 8.2) c += .8; } if (no) continue;
        c += ground(x, z, g, loose) * .16; if (c > 1e6) continue; for (let j = 0; j < n; j++) if (hyp(P[j * 2] - x, P[j * 2 + 1] - z) < 7.6) c += .5;
        best[k].push({ c, x, z, y: g, i, wx }); D.looks++; } } }
    for (const b of best) { if (!b.length) return null; b.sort((a, q) => a.c - q.c); } const b0 = best[1][0].c, q0 = best[2][0].c;
    let pick = null, bc = 1e9; for (const a of best[0]) { if (a.c + b0 + q0 >= bc) break; for (const b of best[1]) { if (a.c + b.c + q0 >= bc) break; if (b.i - a.i < GAP || hyp(a.x - b.x, a.z - b.z) < 16.4 - loose) continue; for (const q of best[2]) { const c = a.c + b.c + q.c; if (c >= bc) break; if (q.i - b.i < GAP || hyp(q.x - b.x, q.z - b.z) < 16.4 - loose || hyp(q.x - a.x, q.z - a.z) < 16.4 - loose) continue; bc = c; pick = [a, b, q]; } } }
    D.cost = pick ? +(bc + loose * 1000).toFixed(1) : null; return pick;
  }

  /* ============================ the walls ============================ */
  /* what a round house is made of, as in rebuildHouse82 (012), without what its people own. Always the same list for the same four numbers, so a save needs only those */
  function parts(h) {
    const L = [], g = h.y, broken = h.broken81, put = (u, y, v, b) => { const X = h.x + u, Z = h.z + v; if (inB(X, y, Z)) L.push([X, y, Z, b]); }, touches = (u, v) => inside82(u + 1, v) || inside82(u - 1, v) || inside82(u, v + 1) || inside82(u, v - 1);
    for (let v = -2; v <= N81 + 1; v++) for (let u = -2; u <= N81 + 1; u++) {
      const d = hyp(u - MID81, v - MID81), door = u === MID81 && v === N81 - 1, lane = u === MID81 && v >= N81 - 1; if (d > BERMR81 + .8 && !lane) continue;
      if (inside82(u, v)) { put(u, g, v, broken === 2 ? BID.dirt : BID.cpath); if (broken === 2 || broken === 1 && v <= 3) continue; const c = ceil82(u, v); put(u, g + c, v, (u + v) % 2 ? BID.slate : BID.beam); for (let y = c + 1; y <= roofTop82(u, v, c); y++) put(u, g + y, v, BID.dirt); continue; }
      if (door) { put(u, g, v, BID.cpath); if (broken !== 2) { put(u, g + 3, v, BID.cobble); for (let y = 4; y <= roofTop82(u, v, 3); y++) put(u, g + y, v, BID.dirt); } continue; }
      if (lane) { put(u, g, v, h.id === 2 || v < N81 ? BID.cpath : BID.dirt); continue; }
      if (d <= WALLR81) { const face = touches(u, v), top = broken === 2 ? ((u * 7 + v * 3) % 3 === 0 ? g + 1 : (u + v) % 2 ? g + 2 : g + 3) : g + 3; for (let y = g + 1; y <= top; y++) put(u, y, v, face && y <= g + 2 ? (y === g + 2 ? BID.cl_red : BID.plaster) : BID.cobble); if (broken !== 2 && !(broken === 1 && v <= 3)) for (let y = 4; y <= roofTop82(u, v, 3); y++) put(u, g + y, v, BID.dirt); continue; }
      if (Math.abs(u - MID81) <= 3 && v > MID81) put(u, g, v, BID.dirt);   /* where the bank is cut for the door the ground under it can be seen: earth, not the flat green of a covered lawn */
      if (d <= WALLR81 + .6) { put(u, g + 1, v, BID.dirt); put(u, g + 2, v, BID.grass); } else if (d <= BERMR81 + .5) put(u, g + 1, v, BID.grass);
    }
    if (!broken) for (const u of [MID81 - 2, MID81 + 2]) for (let y = 1; y < ceil82(u, MID81); y++) put(u, g + y, MID81, BID.beam);
    return L;
  }
  function house(x, z, y, k) {
    const h = { id: k, kind: KIND[k], x: x - MID81, z: z - MID81, y, W: N81, D: N81, style81: 'isl', style82: 'round', broken81: k ? 0 : 2, removed: false, seated16: 2, cx: x + .5, cz: z + .5, name: ['The Fallen House', 'The Tied House', 'Aulinai’s House'][k] };
    h.dz = h.cz + 4.5; h.fz = h.cz + FRONT[k]; h.blocks = parts(h); h.room16 = k ? shutDoor : fallen; h.leaf16 = 0; h.open16 = !k; h.shut = k ? [[x, y + 1, z + MID81], [x, y + 2, z + MID81]] : []; return h;   /* dz: the boards of its door; fz: the path before it; shut: nobody walks through a shut door */
  }
  function build(h) {
    const X0 = h.x + MID81, Z0 = h.z + MID81;
    for (let i = treeCanopies.length - 1; i >= 0; i--) { const t = treeCanopies[i]; if (hyp(t.x - h.cx, t.z - h.cz) > 8.4 && !(Math.abs(t.x - h.cx) < 2.2 && t.z > h.cz && t.z < h.fz + 1.5)) continue; const tx = Math.floor(t.x), tz = Math.floor(t.z);
      for (let z = tz - 3; z <= tz + 3; z++) for (let x = tx - 3; x <= tx + 3; x++) for (let y = t.y + 1; y < Math.min(SY, t.y + t.h + 4); y++) if (inB(x, y, z)) { const b = get(x, y, z); if (b === LOG || b === LEAVES) { treeTrunkCells.delete(IDX(x, y, z)); setBlock(x, y, z, AIR); } } treeCanopies.splice(i, 1); }
    seatVale16(h); for (let v = -9; v <= 10; v++) for (let u = -8; u <= 8; u++) { const d = hyp(u, v); if (d > BERMR81 + .8 && !(Math.abs(u) <= 1 && v > 0 && v < 9)) continue; for (let y = h.y + 1; y <= h.y + 8 && y < SY; y++) if (!pcell.has(IDX(X0 + u, y, Z0 + v))) setBlock(X0 + u, y, Z0 + v, AIR); }
    for (const [x, y, z, b] of h.blocks) setBlock(x, y, z, b); for (const [x, y, z] of h.shut) setBlock(x, y, z, BID.beam);
    /* the map of the land's height learns that the hill was dug away here. Of itself it only looks for soil, and a trodden floor is none: in the houses by the caves the hillside that had been there came up through the floor in black lumps (1 Jan 2027) */
    for (let v = -9; v <= 10; v++) for (let u = -8; u <= 8; u++) { const x = X0 + u, z = Z0 + v; if (!inB(x, h.y, z)) continue; const i = x + z * SX, t = terrainHeights[i]; let y = t; if (hyp(u, v) > BERMR81 + .8 && !(Math.abs(u) <= 1 && v > 0 && v < 9)) continue; while (y > h.y && !world[IDX(x, y, z)]) y--; if (y < t) { terrainHeights[i] = y; GRD.h.set(i, y); } }
  }
  /* P: her way home without them, a point a metre, x, z, x, z ...; from: where the sand ends. Gives back where the way goes by each door */
  D.raise = (P, from) => {
    D.H = []; key = ''; if (!D.on || !VALE63.made) return null; const t0 = performance.now(), S = site(P, from, 0) || site(P, from, 1); if (!S) { D.err = 'no room for the three houses'; return null; }
    D.H = S.map((q, k) => house(Math.floor(q.x), Math.floor(q.z), q.y, k)); D.H.forEach(build); D.ms = Math.round(performance.now() - t0); return D.H.map((h, k) => [Math.floor(S[k].wx), Math.floor(h.fz)]);
  };
  /* nothing wild grows, and nobody is buried, on a house or before its door */
  /* where feet come down between the way and each door: how far a spot is from there, in metres (the roadside grass keeps off it: she waded through a tuft at Aulinai's door) */
  const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return hyp(x - ax - dx * t, z - az - dz * t); };
  D.trodden = (x, z) => { let d = 99; for (const h of D.H) { if (hyp(x - h.cx, z - h.cz) > 24) continue; if (h.way === undefined || h.wayOf !== HH.herShore16.path) { const P = h.wayOf = HH.herShore16.path; let b = 1e9; h.way = null; if (P) for (let i = 0; i < P.length; i += 2) { const q = hyp(P[i] - h.cx, P[i + 1] - h.cz - 7.1); if (q < b) { b = q; h.way = [P[i], P[i + 1]]; } } } d = Math.min(d, seg(x, z, h.cx, h.cz + 4, h.cx, h.cz + 7.1)); if (h.way && hyp(h.way[0] - h.cx, h.way[1] - h.cz - 7.1) < 12) d = Math.min(d, seg(x, z, h.cx, h.cz + 7.1, h.way[0], h.way[1])); } return d; };
  D.yard = (x, z, wide) => { for (const h of D.all()) if (hyp(x - h.cx, z - h.cz) < 6.9 + (wide || 0) || Math.abs(x - h.cx) < 1.1 + (wide || 0) && z > h.cz && z < h.fz + .5) return true; return false; };
  D.kit = { ground, parts, build, fallen: o => fallen(o), edges: (o, n) => edges(o, n) };   /* for the villages round the caves */

  /* ============================ the doors ============================ */
  /* Made with the tools of the rooms (055zzzzzzh): the same split boards, clay, earth and stone as every house of the village has, a few milliseconds a picture, only near by. y is counted from the house's own ground block: the
     floor is at 1.01. DZ: the boards, metres from the middle of the house. In the village they hang half a metre inside; these are shut, and stand where a hand can reach them */
  const DZ = 4.36, TAU = 6.2832, lp = (a, b, t) => a + (b - a) * t, sm = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
  /* Aulinai's: where a hand has knocked since they were six. The height of a child's knuckles, of a girl's, of a grown woman's; two dents each time, for the two knocks. [S] knuckles are at about the height of the
     shoulder when an arm is lifted to a door: 0.82 of the body's height; [G] 1.13 m at six, 1.38 m at eleven, 1.62 m now. People are drawn at .85 of their own metres in this world (Lisuna stands 1.36 m), and so are these */
  const DENTS = D.DENTS = { x: .088, half: .024, y: [.79, .96, 1.13], deep: [.0065, .0085, .0105], r: [.0135, .0155, .0175] };
  function rope(o, P, r, c, seg) {   /* three strands laid round each other; P: points, a hand apart or closer */
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + hyp(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2])); const len = L[L.length - 1], n = Math.max(4, Math.round(len / (r * 1.15))), at = q => { let i = 1; while (i < L.length - 1 && L[i] < q) i++; const t = (q - L[i - 1]) / (L[i] - L[i - 1] || 1); return [0, 1, 2].map(k => lp(P[i - 1][k], P[i][k], t)); };
    const C = []; for (let i = 0; i <= n; i++) C.push(at(len * i / n)); for (let k = 0; k < 3; k++) for (let i = 1; i < n; i++) C[i] = C[i].map((v, q) => v * .5 + (C[i - 1][q] + C[i + 1][q]) * .25);
    let u = null; const U = [], W = []; for (let i = 0; i <= n; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], T = nrm82([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); if (!u) u = nrm82(cross82(T, Math.abs(T[1]) < .8 ? [0, 1, 0] : [1, 0, 0])); const d = u[0] * T[0] + u[1] * T[1] + u[2] * T[2]; u = nrm82([u[0] - T[0] * d, u[1] - T[1] * d, u[2] - T[2] * d]); U.push(u); W.push(cross82(T, u)); }
    for (let s = 0; s < 3; s++) o.pole(C.map((q, i) => { const a = i * 1.02 + s * TAU / 3, x = Math.cos(a) * r * .54, y = Math.sin(a) * r * .54; return { p: [q[0] + U[i][0] * x + W[i][0] * y, q[1] + U[i][1] * x + W[i][1] * y, q[2] + U[i][2] * x + W[i][2] * y], r: r * .56 }; }), 4, c, seg || 5, { cap: false });
  }
  /* one split board, standing. X: its middle, w: half its width. It is a little hollow and a little twisted, its ends have cracked; dents: this is the one she knocks on */
  function board(o, i, X, w, y0, y1, z, base, dents) {
    const { grid, rnd, nz, cx, g } = o, nf = dents ? 48 : 8, hh = .017 + rnd(i, 31) * .006, tw = (rnd(i, 32) - .5) * .016, cup = .002 + rnd(i, 33) * .003, S = dents && DENTS;
    const rows = []; if (S) { let y = y0; while (y < y1) { rows.push(y); let d = 9; for (const q of S.y) d = Math.min(d, Math.abs(y - g - 1.01 - q)); y += d < .055 ? .0036 : d < .12 ? .02 : .11; } rows.push(y1); } else for (let k = 0; k <= 12; k++) rows.push(lp(y0, y1, k / 12)); const nv = rows.length - 1;
    const pit = (x, y) => { let d = 0; if (S) for (let k = 0; k < 3; k++) for (const e of [-1, 1]) { const a = (x - cx - S.x - e * S.half) / S.r[k], b = (y - g - 1.01 - S.y[k] - (e > 0 ? .003 : 0)) / (S.r[k] * 1.18), q = a * a + b * b; if (q < 9) d = Math.max(d, Math.exp(-Math.pow(q, 1.35) * .8) * (k + 1)); } return d; };   /* 1..3: whose dent; the part after the point: how deep in it */
    const deep = (x, y) => { let d = 0; if (S) for (let k = 0; k < 3; k++) for (const e of [-1, 1]) { const a = (x - cx - S.x - e * S.half) / S.r[k], b = (y - g - 1.01 - S.y[k] - (e > 0 ? .003 : 0)) / (S.r[k] * 1.18), q = a * a + b * b; if (q < 16) d += S.deep[k] * (Math.exp(-Math.pow(q, 1.35) * .8) - .10 * Math.exp(-Math.pow(Math.sqrt(q) - 1.7, 2) * 5)); } return d; };
    grid(nf + 3, nv, (u, v) => { const k = Math.round(u * (nf + 3)), y = rows[Math.round(v * nv)], side = k > nf ? (k === nf + 1 ? 1 : -1) : k === nf + 3 ? -1 : 0, t = side || k / nf * 2 - 1, W = w * (1 + (nz(i * 5, y * 3.1, t > 0 ? 3 : 8) - .5) * .10), x = X + t * W, front = k <= nf; const q = Math.abs(t), f = front ? Math.pow(Math.max(0, 1 - Math.pow(q, 7)), .3) : 0;
      return [x, y, z + (front ? hh * (.25 + .75 * f) - cup * (1 - t * t) : -hh) + tw * t * (y - y0 - .8) + (nz(i * 9, y * 1.7, 4) - .5) * .012 - deep(x, y)]; },
      (u, v) => { const k = Math.round(u * (nf + 3)), y = rows[Math.round(v * nv)]; return [i * .37 + (k > nf ? .5 : k / nf * w * 2), y - y0]; }, 12,
      (u, v) => { const k = Math.min(nf, Math.round(u * (nf + 3))), y = (rows[Math.round(v * nv)] + rows[Math.min(nv, Math.round(v * nv) + 1)]) / 2, x = X + ((k + .5) / nf * 2 - 1) * w, d = cl(pit(x, y) * .9, 0, 1), foot = 1 - .35 * sm(y0 + .30, y0, y), rub = S ? .35 * Math.exp(-Math.pow((x - cx - S.x) / .055, 2)) * sm(y0 + .62, y0 + .95, y) * sm(y0 + 1.62, y0 + 1.35, y) : 0; const c = base.map((b, j) => b * foot * (1 + rub * [.14, .09, .03][j])); return d > .02 ? c.map((b, j) => lp(b, [.215, .162, .120][j], d * .92)) : c; }, true, true);
    for (const v of [0, 1]) grid(3, 1, (a, b) => [X + (a * 2 - 1) * w * .96, v ? y1 - .002 : y0 + .002, z + (b * 2 - 1) * .013 + tw * (a * 2 - 1) * (v ? y1 - y0 - .8 : -.8)], (a, b) => [a * .1, b * .02], 12, base, !v);
  }
  /* the bank is cut for the door: dry stones hold it back on both sides, laid when the house was built */
  function edges(o, courses) {
    const { s, g, cx, cz, sd, rnd } = o, put = { V: { push(x, y, z, a, b, c, r, q, w) { s.v(x, y, z, x, y, a, b, c, r, q, w, 8); } } }, skin = HH.homes16.block; let id = 200;
    for (const k of [-1, 1]) for (let r = 0, y = 1; r < courses; r++) { const c = .19 + rnd(id, 141) * .05; for (let z = 4.37 - rnd(id, 142) * .03; z < 5.36 - r * .16;) { const w = .24 + rnd(id, 143) * .20, b = BASALT82[Math.floor(rnd(id, 144) * 6)], q = .86 + rnd(id, 145) * .42, t = [b[0] * q * .80, b[1] * q * .97, b[2] * q * 1.02]; id++;
      skin(put, cx + k * (.735 + r * .02 + rnd(id, 146) * .02), g + y + c / 2, cz + z + w / 2, -k * Math.PI / 2 + (rnd(id, 147) - .5) * .10, w / 2 - .005, c / 2 + .003, .15, sd + id * 2.3, () => t); z += w; } y += c; }
  }
  function* shutDoor(o) {
    const { s, h, g, cx, cz, sd, rnd, nz, col, grid, pole, lump } = o, Z = cz + DZ, her = h.id === 2;
    /* the clay round the doorway, and the lintel: the village's own, but nobody has mended it */
    for (const k of [-1, 1]) grid(9, 16, (u, v) => { const y = .96 + v * 2.36, x = lp(.545 + (fbm82(k * 5 + 1 + sd, Math.min(y, 3.02) * 1.4, 3) - .5) * .05, 1.42, u); return [cx + k * x, g + y, cz + 4.42 + .03 * sm(0, .35, u) - u * u * .22 + (fbm82(x * 2 + k * 9, y * 1.7, sd) - .5) * .09 * sm(0, .3, u)]; }, (u, v) => [k * (3 + u * .8), .96 + v * 2.36], 1, [0, .12, 1], k < 0);
    grid(14, 4, (u, v) => { const x = (u * 2 - 1) * .62; return [cx + x, g + 2.93 + v * .42, cz + 4.44 + .03 * Math.sin(v * 3) + (fbm82(x * 2, v * 2, sd + 4) - .5) * .05]; }, (u, v) => [u * 1.24, 3 + v * .36], 1, [0, .12, 1], false); yield 1;
    for (const k of [-1, 1]) pole([0, .3, .65, 1].map((t, j) => ({ p: [cx + k * (.604 + (rnd(j + k * 3, 51) - .5) * .02), g + lp(.98, 2.985, t), Z + .02 + (rnd(j + k * 3, 52) - .5) * .02], r: .062 * (1 + (rnd(j + k * 3, 53) - .5) * .16) })), 4, col([.30, .272, .235], .95 + k * .07), 11, { cap: false });
    pole([-1, -.3, .4, 1].map((t, j) => ({ p: [cx + t * .74, g + 2.90 + (rnd(j, 54) - .5) * .02, Z + .02 + (rnd(j, 55) - .5) * .02], r: .07 * (1 + (rnd(j, 56) - .5) * .14) })), 4, col([.29, .262, .226], 1), 11);
    /* the step: trodden earth and a flat stone. Hers is walked on every day; before the tied door the grass has come back */
    grid(12, 8, (u, v) => { const z = lp(DZ - .08, 5.05, v), x = (u * 2 - 1) * .98; return [cx + x, g + 1.018 + (vn82(x * 4 + sd, 2, z * 4) - .5) * .014 + .05 * sm(.62, .95, Math.abs(x)) - .03 * sm(4.85, 5.05, z), cz + z]; }, (u, v, p) => [p[0], p[2]], 2, [1, .1, 1], true);
    lump(cx + .03, g + 1.022, cz + 4.72, .56, .035, .20, .03, .2, sd + 77, 8, col(BASALT82[2], 1.15), 16, 5, { sq: .6 });
    edges(o, 3);
    grid(1, 1, (a, b) => [cx + (a * 2 - 1) * .6, g + lp(1, 2.95, b), Z - .075], (a, b) => [a, b], 4, [.012, .010, .009], false); yield 1;
    /* the boards, gray with age: sun and salt have taken the brown out of them */
    const x0 = cx - .535, W = 1.07 / 6, y0 = g + 1.045, y1 = g + 2.835; for (let i = 0; i < 6; i++) { const X = x0 + (i + .5) * W, w = W * (.477 - .012 * rnd(i, 57)) - (her && (i === 1 || i === 2) ? .004 : 0), c = col([.350, .356, .350], .74 + rnd(i, 59) * .40); board(o, i, X, w, y0 + rnd(i, 58) * .025, y1 - rnd(i, 60) * .06, Z, c, her && i === 3); yield 1; }
    /* the bars they are tied to are on the inside; the lashings come through to this side, two and two */
    for (const y of [g + 1.34, g + 2.44]) for (let i = 0; i < 6; i++) for (const e of [-.014, .014]) { const X = x0 + (i + .5) * W, Q = []; for (let q = 0; q <= 6; q++) { const a = q / 6 * Math.PI; Q.push({ p: [X + e + (rnd(i, q + 61) - .5) * .003, y + Math.cos(a) * .045, Z + .004 + Math.sin(a) * .017], r: .0046 }); } pole(Q, 4, col([.33, .29, .235], .8 + rnd(i, 62) * .3), 5, { cap: false }); }
    if (h.id === 1) { yield 1;   /* three turns of rope round both posts and a good knot. The boards are old; the rope is new */
      const c = col([.66, .535, .335], 1), Y = g + 2.02, R = .0145, F = Z + .02 + .062 + .012, M = Z + .046;
      for (let n = 0; n < 3; n++) { const a = Y + (n - 1) * .043 - .012, b = Y + (n - 1) * .043 + .014, m = Y + (n - 1) * .029, q = (e, y) => [[cx + e * .70, y, Z - .02], [cx + e * .682, y, Z + .055], [cx + e * .645, y, F - .008], [cx + e * .60, y, F]]; rope(o, [...q(-1, a), [cx - .34, lp(a, m, .5), lp(F, M, .55)], [cx - .05, m, M], [cx + .05, m, M], [cx + .34, lp(b, m, .5), lp(F, M, .55)], ...q(1, b).reverse()], R, c); yield 1; }
      for (const e of [-1, 1]) { const L = []; for (let q = 0; q <= 14; q++) { const a = q / 14 * TAU * 1.1 + .4; L.push([cx + e * .013 + Math.sin(a * .5) * .008, Y + Math.cos(a) * .052, M + .004 + Math.sin(a) * .030]); } rope(o, L, R, c); }
      { const L = []; for (let q = 0; q <= 12; q++) { const a = q / 12 * TAU; L.push([cx + Math.cos(a) * .034, Y + .006 + Math.sin(a) * .026, M + .030 + Math.sin(a * 2) * .008]); } rope(o, L, R, c); }
      for (const [e, l] of [[-1, .23], [1, .17]]) { const L = [[cx + e * .02, Y - .01, M + .034], [cx + e * .034, Y - .05, M + .036], [cx + e * .040, Y - .11, M + .012], [cx + e * .043, Y - l, M - .004]]; rope(o, L, R * .95, c); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; pole([[0, 0], [.5, .5], [1, 1]].map(([t, q]) => ({ p: [cx + e * .043 + Math.cos(a) * (.005 + .009 * q), Y - l - .034 * t, M - .004 + Math.sin(a) * (.004 + .006 * q)], r: .0022 })), 4, c, 4, { cap: false }); } } }
  }
  function* fallen(o) {
    const { s, h, g, cx, cz, sd, low, rnd, nz, col, grid, pole, lump, OCC } = o, RI = 3.42, solid = new Set(h.blocks.map(([x, y, z]) => x + ',' + y + ',' + z)), wide = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    /* how high the wall still stands, all the way round */
    const N = 96, top = new Float32Array(N); for (let i = 0; i < N; i++) { const a = i / N * TAU, X = Math.floor(cx + Math.sin(a) * 3.95), Z = Math.floor(cz + Math.cos(a) * 3.95); let y = 0; while (y < 3 && solid.has(X + ',' + (g + y + 1) + ',' + Z)) y++; top[i] = 1 + y; }
    for (let k = 0; k < 2; k++) { const w = top.slice(); for (let i = 0; i < N; i++) top[i] = w[i] * .5 + (w[(i + 1) % N] + w[(i + N - 1) % N]) * .25; } const high = a => { const q = ((a / TAU) % 1 + 1) % 1 * N, i = Math.floor(q); return lp(top[i % N], top[(i + 1) % N], q - i); };
    /* the floor: earth again, with a hump where the roof came down */
    const HX = -.75, HZ = -.95, hump = (x, z) => .62 * Math.exp(-(Math.pow((x - HX) / 1.55, 2) + Math.pow((z - HZ) / 1.25, 2))) + .20 * Math.exp(-(Math.pow((x - 1.7) / .8, 2) + Math.pow((z + 1.5) / .9, 2))); h.hump16 = hump;
    grid(56, 16, (u, v) => { const r = v * (RI + .5), a = u * TAU, x = Math.sin(a) * r, z = Math.cos(a) * r; return [cx + x, g + 1.016 + hump(x, z) + (fbm82(x * .9 + sd, 5, z * .9) - .5) * .10 * sm(.4, 1.4, r) + .14 * sm(RI - .3, RI + .1, r) * sm(.28, .42, a > Math.PI ? TAU - a : a), cz + z]; }, (u, v, p) => [p[0], p[2]], 2, [1, .1, 1], false, true); yield 1;
    /* the inside of the wall: stones laid dry, course by course, seen since the clay came off */
    const put = { V: { push(x, y, z, a, b, c, r, q, w) { s.v(x, y, z, x, y, a, b, c, r, q, w, 8); } } }, skin = HH.homes16.block; let id = 0;
    for (let y = .98; y < 3.95;) { const c = .19 + rnd(id, 81) * .12; for (let a = .30; a < TAU - .30;) { const w = (.24 + rnd(id, 82) * .30) * (low ? 1.5 : 1), m = a + w / 2 / RI; id++; const t = high(m); if (y + c * .5 < t + .02) skin(put, cx + Math.sin(m) * (RI + .20), g + y + c / 2, cz + Math.cos(m) * (RI + .20), m + Math.PI + (rnd(id, 83) - .5) * .07, w / 2 - .006, c / 2 + .003, .24, sd + id * 2.3, (p => { const b = BASALT82[Math.floor(rnd(id, 84) * 6)], k = .8 + rnd(id, 85) * .5; const q = [b[0] * k * .80, b[1] * k * .97, b[2] * k * 1.02]; return () => q; })()); a += w / RI; if (id % 60 === 0) yield 1; } y += c; }
    /* what is left of the clay, low down where the wall kept the rain off, with the red band somebody painted once */
    for (const [a0, a1, h0, h1] of [[2.35, 3.55, .98, 2.34], [4.35, 4.95, .98, 1.75]]) grid(46, 26, (u, v) => { const a = lp(a0, a1, u), y = lp(h0, h1, v); return [cx + Math.sin(a) * (RI - .055 + (fbm82(a * 5, y * 1.4, sd) - .5) * .05), g + y, cz + Math.cos(a) * (RI - .055 + (fbm82(a * 5, y * 1.4, sd) - .5) * .05)]; }, (u, v) => [lp(a0, a1, u) / TAU * 30 * .7162, lp(h0, h1, v)], 1, (u, v) => { const e = Math.min(u, 1 - u) * 2.2, y = lp(h0, h1, v), a = lp(a0, a1, u); return e + (1 - v) * .5 + (fbm82(a * 9, y * 4, sd + 3) - .5) * 1.5 > .52 && y < high(a) - .1 ? [.8, .3, 1] : null; }, true); yield 1;
    /* the top of the wall, grown together with earth, stones lying loose on it */
    for (let i = 0; i < (low ? 44 : 78); i++) { const a = .34 + (i + rnd(i, 86) * .8) / (low ? 44 : 78) * (TAU - .68), r = 3.55 + rnd(i, 87) * .85, q = .10 + rnd(i, 88) * .12; lump(cx + Math.sin(a) * r, g + high(a) + q * .25, cz + Math.cos(a) * r, q * 1.4, q * .7, q, a + rnd(i, 89), .45, sd + i * 3.1, 8, col(BASALT82[i % 6], .85 + rnd(i, 90) * .45), 9, 6, { sq: .62 }); } yield 1;
    /* the roof: poles that broke in the middle or slid down the wall, slabs and earth. Gray like driftwood */
    const beam = (x0, y0, z0, x1, y1, z1, r, k) => { const P = []; for (let j = 0; j <= 5; j++) { const t = j / 5; P.push({ p: [cx + lp(x0, x1, t) + (rnd(k * 7 + j, 91) - .5) * .05, g + lp(y0, y1, t) - .06 * Math.sin(t * Math.PI) + (rnd(k * 7 + j, 92) - .5) * .04, cz + lp(z0, z1, t) + (rnd(k * 7 + j, 93) - .5) * .05], r: r * (1 - t * .22) * (1 + (rnd(k * 5 + j, 94) - .5) * .2) }); } pole(P, 4, col([.285, .29, .28], .7 + rnd(k, 95) * .5), 9); OCC.push([cx + x1, cz + z1, r * 2, g + 1, g + 1.4]); };
    beam(-3.1, 2.75, -1.5, .5, 1.28, -.75, .085, 1); beam(-2.1, 2.55, -2.75, -.35, 1.55, .55, .078, 2); beam(.2, 2.2, -3.35, -.6, 1.6, -.6, .082, 3); beam(-3.35, 2.2, .35, -1.0, 1.5, -.9, .07, 4); beam(2.6, 2.5, -2.2, 1.45, 1.16, -.2, .08, 5); beam(-1.6, 1.46, .3, 1.0, 1.22, -1.9, .07, 6); beam(1.2, 1.12, .2, 2.75, 1.16, -.9, .062, 7);
    for (let i = 0; i < 16; i++) { const a = rnd(i, 96) * TAU, r = Math.sqrt(rnd(i, 97)) * 1.5, x = HX + Math.sin(a) * r, z = HZ + Math.cos(a) * r * .8, q = .13 + rnd(i, 98) * .17; if (z > 2) continue; lump(cx + x, g + 1.03 + hump(x, z), cz + z, q * 1.25, q * .34, q, rnd(i, 99) * 6, .35, sd + i * 5.7, 8, col(BASALT82[(i + 2) % 6], .9 + rnd(i, 100) * .4), 10, 6, { sq: .6 }); } yield 1;
    edges(o, 3); if (h.hamlet16) return;
    /* on a step of the stones by the door, as high as a small child reaches, a goat made of clay */
    const G = D.goat(h); goat(o, G.x, G.y, G.z, .35);
  }
  /* where the clay goat stands: on a step of the dry stones beside the door, right of it, about as high as a small child reaches. The stones lie differently on every island, so the step is looked for in the mesh that is drawn */
  D.goat = h => { if (!h.goat16) islMesh82(h); return h.goat16; };
  function ledge(h, V) {
    const top = (x, z) => { let b = -9; for (let i = 0; i + 29 < V.length; i += 30) { const ax = V[i] - x, az = V[i + 2] - z, bx = V[i + 10] - x, bz = V[i + 12] - z, dx = V[i + 20] - x, dz = V[i + 22] - z; if (ax * ax + az * az > 1.5) continue; const D0 = (bz - dz) * (ax - dx) + (dx - bx) * (az - dz); if (Math.abs(D0) < 1e-7) continue; const u = ((bz - dz) * -dx - (dx - bx) * dz) / D0, v = ((dz - az) * -dx - (ax - dx) * dz) / D0, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue; const y = u * V[i + 1] + v * V[i + 11] + w * V[i + 21]; if (y > b && y < h.y + 2.6) b = y; } return b; };
    let best = 9, at = null; for (let z = 5; z < 6.3; z += .06) for (const x of [.95, 1, 1.05]) { const Q = [[0, 0], [-.055, 0], [.055, 0], [0, .035], [0, -.035]].map(([a, b]) => top(h.cx + x + a, h.cz + z + b)), y = Q[0], e = Math.max(...Q) - Math.min(...Q); if (e > .05) continue; const w = Math.abs(y - h.y - 1.86) + e * 6 + (z - 5) * .12; if (w < best) { best = w; at = { x: h.cx + x, y: Math.max(...Q) - .004, z: h.cz + z }; } }
    return at || { x: h.cx + 1, y: h.y + 1.8, z: h.cz + 5.3 };
  }
  /* A goat, eleven centimetres long, pressed out of one lump by somebody small: a barrel of a body, legs pinched out and never quite the same, a wedge of a head, two horns laid back. Fired in the hearth: red, with a gray cloud on one side.
     [S] the islanders shaped small animals and people out of clay, and lived by their goats (docs/CANARY-YEAR.md, docs/research/); [G] this one, and that it was a child's */
  function goat(o, x, y, z, yaw) {
    const { s, pole } = o, C = Math.cos(yaw), Q = Math.sin(yaw), at = (a, b, c) => [x + a * C + c * Q, y + b, z - a * Q + c * C], c = [.315, .190, .132], n = (a, b, d) => (vn82(a * 90, b * 90, d * 90) - .5) * .0028;
    const part = (P, seg) => pole(P.map(([a, b, d, r]) => ({ p: at(a + n(a, b, 1), b + n(b, d, 2), d + n(d, a, 3)), r: r * (1 + n(a, r, 4) * 20) })), 5, c, seg || 14, { ur: .03 });
    part([[-.047, .052, 0, .006], [-.044, .053, 0, .0155], [-.034, .054, .001, .0215], [-.016, .052, .001, .0225], [.004, .051, 0, .0215], [.022, .054, 0, .0205], [.034, .059, -.001, .017], [.041, .064, -.001, .009]], 18);
    part([[.026, .058, 0, .015], [.036, .070, .001, .0128], [.043, .081, .001, .0115], [.049, .089, .001, .0118]], 14);
    part([[.040, .091, .001, .004], [.043, .091, .001, .0105], [.052, .089, .001, .0112], [.062, .084, .0015, .0085], [.070, .080, .002, .0062], [.073, .079, .002, .002]], 14);
    for (const [a, d, l, k] of [[-.034, .0125, -.003, 1], [-.033, -.013, .002, .96], [.024, .012, .003, 1.04], [.026, -.0125, -.001, .98]]) part([[a, .046, d, .0098], [a + l * .4, .030, d * 1.06, .0082 * k], [a + l, .012, d * 1.1, .0072 * k], [a + l, .001, d * 1.1, .0078 * k]], 10);
    for (const e of [-1, 1]) { part([[.047, .098, .0045 * e, .0042], [.041, .108, .0065 * e, .0039], [.031, .114, .0085 * e, .0033], [.020, .1145, .0105 * e, .0025], [.013, .111, .012 * e, .0012]], 8); part([[.045, .090, .009 * e, .003], [.043, .0885, .0165 * e, .0034], [.041, .086, .0215 * e, .0016]], 7); }
    part([[-.046, .062, 0, .005], [-.053, .068, .001, .0042], [-.056, .073, .001, .0022]], 8);
  }
  /* what the house's own mesh gets besides: a board behind the door, so that it is shut from far off too */
  { const was = islMesh82; islMesh82 = function (h) { const V = was.apply(this, arguments); if (!h || !h.room16) return V;
    const cx = h.cx, g = h.y, z = h.cz + DZ - .09, quad = (x0, x1, y0, y1, c) => { for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y0], [x1, y1], [x0, y1]]) V.push(x, y, z, 0, 0, 1, c[0], c[1], c[2], 0); };
    if (!h.id && !h.goat16) h.goat16 = ledge(h, V);
    if (h.id && h.shut.length) { quad(cx - .56, cx + .56, g + 1, g + 2.95, [.105, .10, .092]); quad(cx - 1.25, cx - .56, g + 1, g + 3.3, [.30, .24, .175]); quad(cx + .56, cx + 1.25, g + 1, g + 3.3, [.30, .24, .175]); quad(cx - .56, cx + .56, g + 2.95, g + 3.3, [.30, .24, .175]); }
    try { grow(h); } catch (e) { D.err = 'grass ' + (e && e.message); } return V; }; }
  /* grass, drawn with the tufts of the roofs (055zzzzz7): all over the floor of the one, before the door of the other. On Aulinai's step nothing has had time to grow */
  function grow(h) {
    const T = HOME16.tufts.get(h.x + ':' + h.z), R1 = (i, k) => hash81(i, h.x * 3 + h.z, 700 + k); if (!T || T.doors) return; T.doors = true; const add = (x, z, y, i, s) => { const f = R1(i, 5) < .14; T.L.push({ m: (f ? 'edgef116' : 'edgeg116') + i % 3, x: h.cx + x, y: h.y + y, z: h.cz + z, a: R1(i, 1) * 6.28, s: s * (.7 + R1(i, 2) * .6), sy: s * (.65 + R1(i, 3) * .8) }); };
    if (h.broken81 === 2) for (let i = 0; i < 96; i++) { const a = R1(i, 6) * 6.2832, r = Math.sqrt(R1(i, 7)) * 3.25, x = Math.sin(a) * r, z = Math.cos(a) * r; if (Math.abs(x) < .5 && z > 1.6 && R1(i, 8) < .6) continue; const u = (x + .75) / 1.55, v = (z + .95) / 1.25; add(x, z, 1.0 + .62 * Math.exp(-u * u - v * v), i, r > 2.6 ? 1.15 : .85); }
    if (h.id === 1) for (let i = 0; i < 34; i++) { const x = (R1(i, 6) - .5) * 1.75, z = 4.72 + R1(i, 7) * 2.6; if (z < 4.95 && Math.abs(x) < .5) continue; add(x, z, 1.0, i, .8); }
  }

  /* ============================ how they are drawn ============================ */
  let key = '', mine = [], src = null, out = [];
  const NONE = []; let told = null; function tell() { const A = D.all(); if (typeof ROOM16 !== 'undefined' && told !== A) { told = A; ROOM16.extra = A.length ? A : NONE; } }   /* the rooms' file draws the doors */
  { const was = valeSkins63; valeSkins63 = function () {
    const r = was.apply(this, arguments); tell(); const A = D.all(); if (!A.length && !mine.length) return r;
    try { const k = SEED + ':' + worldVer + ':' + A.length;
      if (k !== key) { key = k; src = null; const old = new Set(); for (const m of mine) for (const i of m.cells) { VALE_ART63.cells.delete(i); old.add(i); }
        mine = A.map(h => { let n = 2166136261; for (const [x, y, z] of h.blocks) n = Math.imul(n ^ get(x, y, z), 16777619); const sig = 'doors16:' + SEED + ':' + h.id + ':' + h.x + ':' + h.y + ':' + h.z + ':' + (n >>> 0), cells = islHideCells81(h); for (const [x, y, z] of h.shut) cells.push(IDX(x, y, z)); return { sig, lot: { id: 116160 + h.id, x: h.x, z: h.z, W: h.W, D: h.D, rot: 0, y: h.y, state: 'done', isl81: h, islSig81: sig }, st: null, d: null, cells }; });
        const now = new Set(); for (const m of mine) for (const i of m.cells) old.delete(i) || now.add(i); for (const A of [old, now]) for (const i of A) { const j = i % (SX * SZ); dirtyChunks.add((j % SX >> 4) + ((j / SX | 0) >> 4) * NCX); } }
      for (const m of mine) for (const i of m.cells) VALE_ART63.cells.add(i); if (r !== src) { src = r; out = r.concat(mine); } return out;
    } catch (e) { D.err = 'skin ' + (e && e.message); return r; } }; }

  /* ============================ save and load ============================ */
  HH.on('extSave:filter', d => { if (D.H.length) d.doors16h = D.H.map(h => [h.x + MID81, h.z + MID81, h.y, h.gone ? 1 : 0]); return d; }, { id: 'fourdoors16/save', owner: 'claudeA', order: 99475 });
  HH.on('extLoad:filter', (r, d) => { const q = d && d.doors16h; key = ''; D.H = Array.isArray(q) && q.length === 3 && q.every(a => Array.isArray(a) && a.length > 2) ? q.map((a, k) => house(a[0], a[1], a[2], k)) : []; return r; }, { id: 'fourdoors16/load', owner: 'claudeA', order: 99475 });
  { const was = generate; generate = function () { D.H = []; key = ''; D.err = null; D.looks = 0; return was.apply(this, arguments); }; }
  return D;
})();
/* ===================== [FOUR DOORS 16] END ===================== */
