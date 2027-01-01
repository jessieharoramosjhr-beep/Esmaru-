/* ===================== [HAMLETS 16] BEGIN · owner claude1 · HH.hamlet16 =====================
   The little villages round the caves.

   Jessie, 1 Jan 2027: "you guys need to build little villages around the caves that you guys are building. But I want it to be cohesive, so I want you guys to work together when you guys build the houses there. It should be
   pretty easy. Just use like the builder book, um, and yeah, then just do the rest to make it look nice and have that realism and whatnot."

   One recipe for every cave, so that it is one people who built here: the build book's Island Round House, raised and drawn by the hands that raised the three houses on Lisuna's way home (055zzzzzzzp) and the ruins of her
   village (055zzzzzzzzp). Nothing of a second kind.
   Research and links: docs/research/CAVE-VILLAGES.md. In short: [S] Tufia, on a headland of Gran Canaria's east coast, was caves and houses of stone laid dry, side by side; at Arguineguin four caves that were lived in lay
   beside a village of stone houses. [S] round huts with one opening, alone or together, on ground that looks out over the land. [S] roofs go first, then walls (docs/research/HOUSES-OUTSIDE.md).
   [G] three or four houses to a place, close together, as near to the mouth as the land lets a house stand: under a cliff on its bench, otherwise on top of it. Mouths near each other share one village.
   [G] who lived there: Originals, before the pale sickness. In the game's own words (the record in Lisuna's village, 011): "We marked the sick houses. At dusk, the missing stood outside their own doors." So most stand open to
   the sky, one has half its roof, and in every village of three or more one is still whole. No settlers' house: their ship has not come.

   For whoever works on a cave: HH.hamlet16.houses is a list of the same kind of house as VALE63.structures (x, z, W, D, y, name, blocks, style81, style82, broken81), with hamlet16: which place, and lived: whether it is still
   kept up. HH.fourDoors16.all() gives these and the three on her way home; the turf, the ground under the bank and the rooms read that. The list is never changed in place: a new one is set, so a reader may compare it.
   New stories only: they are raised when a story's island is made (makeVale63). The save keeps five numbers a house; an old save has none and gets none.
   Frame rules: nothing here runs in play. Off: ?hamlets=off. Test: tests/cave-villages.cjs */
HH.hamlet16 = (() => {
  const M = { on: !/[?&]hamlets=off\b/.test(location.search), houses: [], groups: [], err: null, looks: 0, ms: 0 }, K = HH.fourDoors16 && HH.fourDoors16.kit; if (!M.on || !K) { M.on = false; return M; }
  const hyp = Math.hypot, { floor, round, abs, max, min } = Math, C = MID81 + .5, FROM = 12, TO = 44, WIDE = 64, APART = 15.4, CLOSE = 23, VILLAGE = 32, SHARE = 46, LEAST = 3;   /* WIDE: how far off when there is no room nearer; two houses are no village */
  const NAME = { 0: 'The Kept House', 1: 'The Shuttered Cave House', 2: 'The Fallen Cave House' }, KIND = { 1: [2], 2: [2, 1], 3: [2, 0, 1], 4: [2, 1, 0, 2] };   /* how far gone each is, the nearest to the mouth first */

  /* ---------- 1. the mouths, and which of them share a village ---------- */
  function mouths() {
    const L = []; try { for (const m of CAVES16.mouths) L.push({ id: 't' + m.x + '_' + m.z, x: m.x + .5, z: m.z + .5, y: m.f }); } catch (_) {} try { for (const c of TC112.caves) if (!c.closed) L.push({ id: 'c' + floor(c.mx) + '_' + floor(c.mz), x: c.mx, z: c.mz, y: c.g + 1 }); } catch (_) {}
    const G = []; for (const m of L) { let g = null, d = SHARE; for (const q of G) for (const o of q.m) { const e = hyp(o.x - m.x, o.z - m.z); if (e < d && q.m.length < 2) { d = e; g = q; } } if (g) g.m.push(m); else G.push({ id: m.id, m: [m] }); } return G;
  }
  /* ---------- 2. where a house can stand ---------- */
  const H = (x, z) => terrainHeights[x + z * SX];
  function spots(g, loose, to = TO) {
    const L = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const m of g.m) { x0 = min(x0, m.x - to); x1 = max(x1, m.x + to); z0 = min(z0, m.z - to); z1 = max(z1, m.z + to); } const S = VALE63.structures.filter(h => h && !h.removed).concat(HH.fourDoors16.H, M.houses), hole = mouths().flatMap(q => q.m);
    for (let z = max(14, floor(z0)); z <= min(SZ - 15, z1); z++) for (let x = max(14, floor(x0)); x <= min(SX - 15, x1); x++) {
      let d = 1e9; for (const m of g.m) d = min(d, hyp(x + .5 - m.x, z + .5 - m.z)); if (d < FROM || d > to) continue;
      /* the door opens on ground one can come up to: the lane runs out level with the land */
      const y = H(x, z + 8); if (y < SEA + 2 || abs(H(x, z + 10) - y) > 1 || abs(H(x, z + 9) - y) > 1) continue;
      let no = false; for (const q of hole) if (hyp(q.x - x - .5, q.z - z - .5) < FROM) { no = true; break; } if (no) continue; for (const h of S) if (hyp(h.x + C - x - .5, h.z + C - z - .5) < (h.hamlet16 ? APART : VILLAGE)) { no = true; break; } if (no) continue;
      const c = K.ground(x + .5, z + .5, y, loose); M.looks++; if (c > 1e6) continue; for (const t of treeCanopies) if (t.sp === 'dragonold' && hyp(t.x - x, t.z - z) < 15) { no = true; break; } if (no) continue;
      for (const p of props) if (abs(p.cx - x) < 9 && abs(p.cz - z) < 9 && hyp(p.cx - x, p.cz - z) < 9) { no = true; break; } if (no) continue; L.push({ c: c * .16 + d * .9 + loose * 9, x, z, y, d }); }
    return L.sort((a, b) => a.c - b.c);
  }
  /* houses that stand together: from each of the best places the rest is filled in, the next one a house's breadth away from one that is there; what strings them out costs; the cheapest village of the most houses is taken */
  function village(L, want) {
    let best = null; for (let s = 0; s < L.length && s < 160; s += 8) { const V = [L[s]]; let cost = L[s].c; while (V.length < want) { let q = null, qc = 1e9; for (const o of L) { if (o.c >= qc) break; let near = 1e9, far = 0; for (const v of V) { const d = hyp(v.x - o.x, v.z - o.z); near = min(near, d); far = max(far, d); } if (near < APART || near > CLOSE) continue; const c = o.c + (near - APART) * .8 + max(0, far - 20) * 1.5; if (c < qc) { qc = c; q = o; } } if (!q) break; V.push(q); cost += qc; }
      const k = cost + (want - V.length) * 60; if (!best || k < best.k) best = { V, k }; } return best && best.V;
  }
  /* ---------- 3. one house ---------- */
  function house(x, z, y, b, place, id) {
    const h = { id, hamlet16: place, lived: b === 0, kind: ['kept', 'half', 'fallen'][b], x: x - MID81, z: z - MID81, y, W: N81, D: N81, style81: 'isl', style82: 'round', broken81: b, removed: false, seated16: 2, cx: x + .5, cz: z + .5, name: NAME[b], shut: [], open16: b === 2 };
    h.dz = h.cz + 4.5; h.fz = h.cz + 8; h.blocks = K.parts(h); if (b === 2) h.room16 = K.fallen; return h;
  }
  function raise() {
    M.houses = []; M.groups = []; if (!M.on || !VALE63.made) return; const t0 = performance.now(); let id = 3;
    for (const g of mouths()) { const want = g.m.length > 1 ? 4 : 3; let V = village(spots(g, 0), want); if (!V || V.length < want) { const W = village(spots(g, 1), want); if (W && (!V || W.length > V.length)) V = W; } if (!V || V.length < LEAST) { const W = village(spots(g, 1, WIDE), LEAST); if (W && W.length >= LEAST) V = W; } if (!V || V.length < LEAST) { M.groups.push({ id: g.id, n: 0 }); continue; }
      V.sort((a, b) => a.d - b.d); const N = V.map((q, i) => house(q.x, q.z, q.y, KIND[V.length][i], g.id, id++)); for (const h of N) K.build(h); M.houses = M.houses.concat(N); M.groups.push({ id: g.id, n: N.length, mouths: g.m.map(m => m.id) }); }
    M.ms = round(performance.now() - t0);
  }
  M.raise = raise; M.at = (x, z, r) => { for (const h of M.houses) if (!h.removed && hyp(h.cx - x, h.cz - z) < r) return h; return null; };
  { const was = makeVale63; makeVale63 = function () { const had = VALE63.made, r = was.apply(this, arguments); if (!had && VALE63.made) try { raise(); } catch (e) { M.err = 'raise ' + String(e && e.stack || e).slice(0, 400); } return r; }; }

  /* ---------- 4. saves ---------- */
  HH.on('extSave:filter', d => { if (M.houses.length) d.hamlets16 = M.houses.map(h => [h.x + MID81, h.z + MID81, h.y, h.broken81, h.hamlet16]); return d; }, { id: 'hamlet16/save', owner: 'claude1', order: 99476 });
  HH.on('extLoad:filter', (r, d) => { const q = d && d.hamlets16; M.houses = Array.isArray(q) ? q.filter(a => Array.isArray(a) && [0, 1, 2].includes(a[3]) && a.slice(0, 3).every(Number.isInteger)).map((a, i) => house(a[0], a[1], a[2], a[3], String(a[4]), 3 + i)) : []; return r; }, { id: 'hamlet16/load', owner: 'claude1', order: 99476 });
  { const was = generate; generate = function () { M.houses = []; M.groups = []; M.err = null; M.looks = 0; return was.apply(this, arguments); }; }
  return M;
})();
/* ===================== [HAMLETS 16] END ===================== */
