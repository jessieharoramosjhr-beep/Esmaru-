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
  const D = { on: true, H: [], err: null, looks: 0 }, C = MID81 + .5, KIND = ['fallen', 'tied', 'hers'], FRONT = 8.7;   /* metres from the middle of a house to where the path goes by its door */
  const DOOR = [[62, 86, 50], [45, 66, 35], [29, 46, 22]], SIDE = 4;   /* metres of path from each door to home: best, most, least. SIDE: how far to the side of a door the way may go by */
  const hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ============================ the ground they stand on ============================ */
  /* x, z: the middle of the house. The path goes by at the door's own height */
  function ground(x, z, g) {
    let sum = 0; for (let v = -9; v <= 10; v++) for (let u = -8; u <= 8; u++) {
      if (hyp(u, v) > 8.2 && !(v > 0 && Math.abs(u) < 2)) continue; const X = Math.floor(x) + u, Z = Math.floor(z) + v; if (X < 4 || Z < 4 || X > SX - 5 || Z > SZ - 5) return 1e9; const i = X + Z * SX, h = terrainHeights[i];
      if (h < SEA + 1 || lotAt[i] || roadG[i] || h - g > 3 || g - h > 4) return 1e9; sum += h > g ? (h - g) * 1.6 : (g - h) * .7; }
    return sum;
  }
  function site(P, from) {
    const n = P.length / 2, S = VALE63.structures.filter(h => h && !h.removed).map(h => [h.x + C, h.z + C]), best = [[], [], []], hole = []; try { for (const m of CAVES16.mouths) hole.push([m.x, m.z]); } catch (_) {} try { for (const c of TC112.caves) hole.push([c.mx, c.mz]); } catch (_) {}
    for (let i = from; i < n; i++) { const left = n - 1 - i; for (let k = 0; k < 3; k++) { const [want, most, least] = DOOR[k]; if (left > most || left < least) continue;
      for (let o = -1; o <= 5; o += 1.5) for (let e = -9; e <= 9; e += 3) { const x = Math.floor(P[i * 2] + e) + .5, wx = x - cl(e, -SIDE, SIDE), wz = P[i * 2 + 1] - o, z = Math.floor(wz - FRONT) + .5; if (x < 12 || z < 12 || x > SX - 12 || z > SZ - 14) continue; const g = groundY(Math.floor(x), Math.floor(wz)); if (g < SEA + 2) continue;
        let c = Math.abs(left - want) * .22 + Math.abs(o) * .5 + Math.abs(e) * .35, no = false;
        for (const q of S) if (hyp(q[0] - x, q[1] - z) < 16.2) { no = true; break; } if (no) continue; for (const q of hole) if (hyp(q[0] - x, q[1] - z) < 14) { no = true; break; } if (no) continue;
        for (const p of props) if (Math.abs(p.cx - x) < 9 && Math.abs(p.cz - z) < 9 && hyp(p.cx - x, p.cz - z) < 9) { no = true; break; } if (no) continue;
        for (const t of treeCanopies) { const d = hyp(t.x - x, t.z - z); if (t.sp === 'dragonold' && d < 13) { no = true; break; } if (d < 8.2) c += .8; } if (no) continue;
        c += ground(x, z, g) * .16; if (c > 1e6) continue; for (let j = 0; j < n; j++) if (hyp(P[j * 2] - x, P[j * 2 + 1] - z) < 7.6) c += .5;
        best[k].push({ c, x, z, y: g, i, wx }); D.looks++; } } }
    for (const b of best) { if (!b.length) return null; b.sort((a, q) => a.c - q.c); } const b0 = best[1][0].c, q0 = best[2][0].c;
    let pick = null, bc = 1e9; for (const a of best[0]) { if (a.c + b0 + q0 >= bc) break; for (const b of best[1]) { if (a.c + b.c + q0 >= bc) break; if (b.i - a.i < 13 || hyp(a.x - b.x, a.z - b.z) < 16.4) continue; for (const q of best[2]) { const c = a.c + b.c + q.c; if (c >= bc) break; if (q.i - b.i < 13 || hyp(q.x - b.x, q.z - b.z) < 16.4 || hyp(q.x - a.x, q.z - a.z) < 16.4) continue; bc = c; pick = [a, b, q]; } } }
    D.cost = pick ? +bc.toFixed(1) : null; return pick;
  }

  /* ============================ the walls ============================ */
  /* what a round house is made of, as in rebuildHouse82 (012), without what its people own. Always the same list for the same four numbers, so a save needs only those */
  function parts(h) {
    const L = [], g = h.y, broken = h.broken81, put = (u, y, v, b) => { const X = h.x + u, Z = h.z + v; if (inB(X, y, Z)) L.push([X, y, Z, b]); }, touches = (u, v) => inside82(u + 1, v) || inside82(u - 1, v) || inside82(u, v + 1) || inside82(u, v - 1);
    for (let v = -2; v <= N81 + 1; v++) for (let u = -2; u <= N81 + 1; u++) {
      const d = hyp(u - MID81, v - MID81), door = u === MID81 && v === N81 - 1, lane = u === MID81 && v >= N81 - 1; if (d > BERMR81 + .8 && !lane) continue;
      if (inside82(u, v)) { put(u, g, v, broken === 2 ? BID.dirt : BID.cpath); if (broken === 2) continue; const c = ceil82(u, v); put(u, g + c, v, (u + v) % 2 ? BID.slate : BID.beam); for (let y = c + 1; y <= roofTop82(u, v, c); y++) put(u, g + y, v, BID.dirt); continue; }
      if (door) { put(u, g, v, BID.cpath); if (broken !== 2) { put(u, g + 3, v, BID.cobble); for (let y = 4; y <= roofTop82(u, v, 3); y++) put(u, g + y, v, BID.dirt); } continue; }
      if (lane) { put(u, g, v, BID.cpath); continue; }
      if (d <= WALLR81) { const face = touches(u, v), top = broken === 2 ? ((u * 7 + v * 3) % 3 === 0 ? g + 1 : (u + v) % 2 ? g + 2 : g + 3) : g + 3; for (let y = g + 1; y <= top; y++) put(u, y, v, face && y <= g + 2 ? (y === g + 2 ? BID.cl_red : BID.plaster) : BID.cobble); if (broken !== 2) for (let y = 4; y <= roofTop82(u, v, 3); y++) put(u, g + y, v, BID.dirt); continue; }
      if (d <= WALLR81 + .6) { put(u, g + 1, v, BID.dirt); put(u, g + 2, v, BID.grass); } else if (d <= BERMR81 + .5) put(u, g + 1, v, BID.grass);
    }
    if (!broken) for (const u of [MID81 - 2, MID81 + 2]) for (let y = 1; y < ceil82(u, MID81); y++) put(u, g + y, MID81, BID.beam);
    return L;
  }
  function house(x, z, y, k) {
    const h = { id: k, kind: KIND[k], x: x - MID81, z: z - MID81, y, W: N81, D: N81, style81: 'isl', style82: 'round', broken81: k ? 0 : 2, removed: false, seated16: 2, cx: x + .5, cz: z + .5, name: ['The Fallen House', 'The Tied House', 'Aulinai’s House'][k] };
    h.dz = h.cz + 4.5; h.fz = h.cz + FRONT; h.blocks = parts(h); h.shut = k ? [[x, y + 1, z + MID81], [x, y + 2, z + MID81]] : []; return h;   /* dz: the boards of its door; fz: the path before it; shut: nobody walks through a shut door */
  }
  function build(h) {
    const X0 = h.x + MID81, Z0 = h.z + MID81;
    for (let i = treeCanopies.length - 1; i >= 0; i--) { const t = treeCanopies[i]; if (hyp(t.x - h.cx, t.z - h.cz) > 8.4 && !(Math.abs(t.x - h.cx) < 2.2 && t.z > h.cz && t.z < h.fz + 1.5)) continue; const tx = Math.floor(t.x), tz = Math.floor(t.z);
      for (let z = tz - 3; z <= tz + 3; z++) for (let x = tx - 3; x <= tx + 3; x++) for (let y = t.y + 1; y < Math.min(SY, t.y + t.h + 4); y++) if (inB(x, y, z)) { const b = get(x, y, z); if (b === LOG || b === LEAVES) { treeTrunkCells.delete(IDX(x, y, z)); setBlock(x, y, z, AIR); } } treeCanopies.splice(i, 1); }
    seatVale16(h); for (let v = -9; v <= 10; v++) for (let u = -8; u <= 8; u++) { const d = hyp(u, v); if (d > BERMR81 + .8 && !(Math.abs(u) <= 1 && v > 0 && v < 9)) continue; for (let y = h.y + 1; y <= h.y + 8 && y < SY; y++) if (!pcell.has(IDX(X0 + u, y, Z0 + v))) setBlock(X0 + u, y, Z0 + v, AIR); }
    for (const [x, y, z, b] of h.blocks) setBlock(x, y, z, b); for (const [x, y, z] of h.shut) setBlock(x, y, z, BID.beam);
  }
  /* P: her way home without them, a point a metre, x, z, x, z ...; from: where the sand ends. Gives back where the way goes by each door */
  D.raise = (P, from) => {
    D.H = []; key = ''; if (!D.on || !VALE63.made) return null; const t0 = performance.now(), S = site(P, from); if (!S) { D.err = 'no room for the three houses'; return null; }
    D.H = S.map((q, k) => house(Math.floor(q.x), Math.floor(q.z), q.y, k)); D.H.forEach(build); D.ms = Math.round(performance.now() - t0); return D.H.map((h, k) => [Math.floor(S[k].wx), Math.floor(h.fz)]);
  };
  /* nothing wild grows, and nobody is buried, on a house or before its door */
  D.yard = (x, z, wide) => { for (const h of D.H) if (hyp(x - h.cx, z - h.cz) < 6.9 + (wide || 0) || Math.abs(x - h.cx) < 1.1 + (wide || 0) && z > h.cz && z < h.fz + .5) return true; return false; };

  /* ============================ how they are drawn ============================ */
  let key = '', mine = [], src = null, out = [];
  { const was = valeSkins63; valeSkins63 = function () {
    const r = was.apply(this, arguments); if (!D.H.length && !mine.length) return r;
    try { const k = SEED + ':' + worldVer + ':' + D.H.length;
      if (k !== key) { key = k; src = null; const old = new Set(); for (const m of mine) for (const i of m.cells) { VALE_ART63.cells.delete(i); old.add(i); }
        mine = D.H.map(h => { let n = 2166136261; for (const [x, y, z] of h.blocks) n = Math.imul(n ^ get(x, y, z), 16777619); const sig = 'doors16:' + SEED + ':' + h.id + ':' + h.x + ':' + h.y + ':' + h.z + ':' + (n >>> 0), cells = islHideCells81(h); for (const [x, y, z] of h.shut) cells.push(IDX(x, y, z)); return { sig, lot: { id: 116160 + h.id, x: h.x, z: h.z, W: h.W, D: h.D, rot: 0, y: h.y, state: 'done', isl81: h, islSig81: sig }, st: null, d: null, cells }; });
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
