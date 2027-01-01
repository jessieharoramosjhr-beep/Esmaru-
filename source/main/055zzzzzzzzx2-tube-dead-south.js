/* ===================== [TUBE DEAD SOUTH 16] BEGIN · owner claude1 · HH.southDead16 =====================
   Who lies dead in the lava tubes under the pale east shore and the south woods (parts 9 and 10 of the map, work sheet 99): two ways in, three chambers and the passages between them.

   Jessie, 1 Jan 2027: "Add skeletons throughout the caves", "add some that are like [...] coming out of the dirt, some that are fresh, some that like still have skin", "Make a lot of the fresh ones. I don't know who's working at the
   like mouths of the caves, but add it so that there's like fresh bodies typically around there." Whole fresh bodies lie at the mouths themselves (055zzzzzzzzk8). This goes on from there into the dark.

   Where each lies, and why (docs/research/THE-DEAD-IN-THE-CAVES.md, docs/research/CAVE-LIFE.md):
     behind the mouths     [G] what the Pale who rest there have eaten and dragged aside, out of the way one walks: bones with sinew and blood on them, limbs pulled off, the newest nearest the light.
     the chamber they eat in   [G] the first one, where three passages meet: more of the same, and older ones under it, brown from the clay.
     the burial chamber    [S] the islanders laid their dead in caves and tubes and pushed the older bones together at the back to make room. The deepest of the three, farthest from both ways in. From before the Keilan carried
                           their dead to Himal [G]. Nobody has gnawed these: two lie as they were laid, on their backs, side by side.
     in the passages       [G] one who sat down when the light went out; one the clay has half covered.
   The air dries a body in such a cave: [S] in the experiment on Gran Canaria bones showed from the sixth month. So the ones with blood on them are weeks old, not years.
   Hooks: HH.dead16 (the bones: falling, look, kicking), CAVES16.tubes/chambers/mouths, CAVEROCK16.floorAt (the floor one sees). Saves: nothing; the same island gives the same dead.
   Performance: laid out once after the caves are made, one body a step; bones are worked out only within 30 m, a few per picture (055zzzzzzzzw). Nothing runs after that.
   Off: ?southdead=off. Test: tests/pale-mouths.cjs (PART=bones) */
HH.southDead16 = (() => {
  const M = { on: !/[?&]southdead=off\b/.test(location.search) && !!HH.dead16 && typeof CAVES16 !== 'undefined', err: null, gen: -1, laid: [], no: 0, ms: 0 }; if (!M.on) return M;
  const { sin, cos, hypot, atan2, sqrt, abs } = Math, TW = 6.28318, h = (a, b, c) => hash81(a, b, c), F = (x, y, z) => CAVEROCK16.floorAt(x, y, z), fl = (x, f, z) => F(x, f + 1.1, z) ?? F(x, f + .6, z) ?? F(x, f + 1.7, z) ?? F(x, f + .1, z) ?? F(x, f - .4, z);
  /* level enough to lie on within r; the height of the floor, or null */
  const lie = (x, f, z, r, k) => { const y = fl(x, f, z); if (y == null || waterAt(x, y + .1, z)) return null; for (let i = 0; i < 6; i++) { const a = i * 1.0472, v = F(x + cos(a) * r, y + .5, z + sin(a) * r); if (v == null || abs(v - y) > (.36 * r + .06) * k) return null; } return y; };
  /* the spot itself, then ever farther round it until there is a level place no one lies on */
  function put(x0, f, z0, yaw, o, reach = 2.6) { const r = o.pose === 'heap' ? .34 : o.pose === 'sit' ? .28 : .55; for (let w = 1; w < 2.6; w += .7) for (let q = 0; q < 40; q++) { const a = q * 2.4 + 1, d = reach * sqrt(q / 40), x = x0 + cos(a) * d, z = z0 + sin(a) * d; if (M.laid.some(p => hypot(p.x - x, p.z - z) < (o.by || 1.5))) continue; const y = lie(x, f, z, r, w); if (y === null) continue; const s = { x, y, z, yaw, cave: 'south', seed: 3100 + M.laid.length * 7, k: .94 + h(M.laid.length, 3, 41) * .1, ...o }; M.laid.push(HH.dead16.lay(s)); return s; } M.no++; return null; }
  /* a place along a passage, t 0 to 1 from its first end, s metres to the left of its middle: out of the way, by the wall */
  function along(t, k, s, yaw, o) { const P = t.pts, i = k * (P.length - 1), a = Math.min(P.length - 2, Math.floor(i)), u = i - a, A = P[a], B = P[a + 1], l = hypot(B[0] - A[0], B[1] - A[1]) || 1, dx = (B[0] - A[0]) / l, dz = (B[1] - A[1]) / l; return put(A[0] + (B[0] - A[0]) * u + .5 - dz * s, A[2] + (B[2] - A[2]) * u, A[1] + (B[1] - A[1]) * u + .5 + dx * s, atan2(dx, dz) + yaw, o, 1.5); }
  const inRoom = (c, a, k, yaw, o) => put(c.x + .5 + cos(a) * c.rx * k, c.f, c.z + .5 + sin(a) * c.rz * k, yaw ?? -a, o);
  function* all() {
    const C = CAVES16, way = C.tubes.filter(t => t.tag === 'entrance'), hall = C.tubes.filter(t => t.tag === 'gallery'), R = C.chambers; if (!R.length) return;
    /* the passages that come in from the two mouths run from the chamber (0) out to the light (1) */
    for (let i = 0; i < way.length; i++) { const t = way[i], s = h(i, 1, 43) < .5 ? 1 : -1, g = t.w * .5 - .75;
      along(t, .62, s * g, .5, { pose: 'back', state: 'fresh', flesh: .66, mess: .40, fall: .7 }); yield;
      along(t, .40, -s * g, -1.1, { pose: 'side', state: 'fresh', flesh: .34, mess: .72, fall: 1 }); yield;
      along(t, .16, s * g, 2.2, { pose: 'front', state: 'soil', mess: .30, sink: .05 }); yield; }
    /* how deep each chamber lies: the one with the most ways is where they eat, the one farthest from any mouth is the burial place */
    const far = c => Math.min(99, ...C.mouths.map(m => hypot(m.x - c.x, m.z - c.z))), by = R.slice().sort((a, b) => far(b) - far(a)), grave = R.length > 1 ? by[0] : null, eat = R.find(c => c !== grave) || R[0];
    { const a0 = h(7, 1, 43) * TW; for (let i = 0; i < 4; i++) { const a = a0 + i * 1.5 + h(i, 2, 43) * .5; inRoom(eat, a, .52 + .2 * h(i, 3, 43), a * 1.7, [{ pose: 'back', state: 'fresh', flesh: .58, mess: .5, fall: .8 }, { pose: 'side', state: 'fresh', flesh: .22, mess: .85, fall: 1 }, { pose: 'back', state: 'soil', mess: .6, sink: .03 }, { pose: 'side', state: 'fresh', flesh: .45, mess: .62, fall: 1 }][i]); yield; } }
    if (grave) { /* against the wall on the side away from the passage that leads in */ const t = hall.length ? hall.reduce((a, b) => { const d = q => Math.min(hypot(q.pts[0][0] - grave.x, q.pts[0][1] - grave.z), hypot(q.pts[q.pts.length - 1][0] - grave.x, q.pts[q.pts.length - 1][1] - grave.z)); return d(b) < d(a) ? b : a; }) : null, e = t ? t.pts[t.pts.length >> 1] : [grave.x + 1, grave.z], a = atan2(grave.z - e[1], grave.x - e[0]);
      inRoom(grave, a, .74, 0, { pose: 'heap', state: 'soil', people: 3, sink: .03 }); yield; inRoom(grave, a + .55, .70, -a + .4, { pose: 'heap', state: 'dry', people: 3, sink: .02 }); yield;
      const b = a - .55, y1 = -b + 1.5708; inRoom(grave, b, .50, y1, { pose: 'back', state: 'soil', mess: .04, sink: .03, by: 1.0 }); yield; inRoom(grave, b - .34, .50, y1, { pose: 'back', state: 'dry', mess: .06, sink: .02, by: 1.0 }); yield; }
    for (const c of R) if (c !== grave && c !== eat) { const a = h(c.x, c.z, 43) * TW; inRoom(c, a, .78, -a + 1.5708, { pose: 'sit', state: 'dry', mess: .05 }); yield; inRoom(c, a + 2.3, .6, a, { pose: 'side', state: 'fresh', flesh: .4, mess: .6, fall: 1 }); yield; }
    for (let i = 0; i < hall.length; i++) { const t = hall[i]; along(t, .5, (i % 2 ? 1 : -1) * (t.w * .5 - .8), i % 2 ? .6 : 1.9, i % 2 ? { pose: 'side', state: 'soil', mess: .16, sink: .07 } : { pose: 'sit', state: 'dry', mess: .04 }); yield; }
  }
  let run = null;
  HH.on('tick:after', function () { try { if (M.gen !== CAVES16.gen) { if (!CAVES16.on || !CAVEROCK16.on) return; M.gen = CAVES16.gen; HH.dead16.clear('south'); M.laid.length = 0; M.no = 0; M.ms = 0; run = all(); } if (!run) return; const t = performance.now(); if (run.next().done) run = null; M.ms = Math.max(M.ms, performance.now() - t); } catch (e) { M.err = 'lay ' + String(e && e.stack || e).slice(0, 400); run = null; } }, { id: 'claude1/southdead16:tick', owner: 'claude1', order: 99621 });
  /* somebody lies here: nobody sits down on them (055zzzzzzzzk8) */
  M.near = (x, z, r) => { for (const p of M.laid) if ((p.x - x) ** 2 + (p.z - z) ** 2 < r * r) return true; return false; }; M.busy = () => !!run || M.gen !== CAVES16.gen;
  return M;
})();
/* ===================== [TUBE DEAD SOUTH 16] END ===================== */
