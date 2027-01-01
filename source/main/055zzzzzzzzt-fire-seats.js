/* ===================== [SEAT16] THE RING OF STONES ROUND THE VILLAGE FIRE · owner claudeA · HH.seats16 =====================
   Jessie, 31 Dec 2026: "make sure to look at how it would have been done at that time".
   What was wrong: four sawn stumps stood round the common fire. Nobody on the island had a saw, and no source tells of a wooden seat.
   Now: a tagoror, as the islanders had them where they met: seven low seats of flat stones in a ring with one gap, towards the other fire if there is one close by, else towards the houses. The highest, with a stone to lean on, looks at the gap: who leads sits there, the others by rank to both sides. Goatskins lie over some.
   Research (docs/research/WORK-PLACES.md, "Seats by the fire"): [S] a round place of stones where people met, the seats made of slabs in a circle, the leader on the highest stone, the others nearer or farther by rank, skins laid over the seats;
   [S] a chronicler: they held council in the open, sitting on stones set in a ring. [G] how many, how high, and that the ring stands round the fire of this village.
   How: one place of 055zzzzzzzzm (made in slices when somebody comes near), its middle is the fire. The gap looks to where the village began (spawn).
   What stops a body: each seat, a box of its own size; it is lower than half a metre, so she steps up on it with a step of her own. The leaning stone is a second box. Between two seats there is room for two people.
   Saves: nothing. Off: ?seats=off (the stumps come back). Test: tests/village-small.cjs, PART=seats */
HH.seats16 = (() => {
  const M = { on: !/[?&]seats=off/.test(location.search), err: null, n: 0, at: [] }, K = HH.work16, T = HH.made16 && HH.made16.tools; if (!M.on || !K || !K.extra || !K.tool || !K.tool.skin || !T) { M.on = false; return M; }
  const { push, rnd, cl, sm, skin, COAT, FLESH } = K.tool, { sin, cos, abs, max, min, floor, hypot, atan2, sign, PI } = Math, TW = PI * 2, R = 2.62, N = 7;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  let P0 = null, KEPT = null;
  /* where each stands: [x, z, turn, its height, how wide, a skin on it, a back] in the space of the fire */
  function plan(cx, cz, y0) {
    const L = []; let gx = spawn.cx + .5 - cx, gz = spawn.cz + .5 - cz, gd = 7;
    for (const p of props) if (p.t && p.t.emit > 0 && p.tid !== 'bonfire' && p.tid !== 'torch') { const d = hypot(p.cx - cx, p.cz - cz); if (d < gd) { gd = d; gx = p.cx - cx; gz = p.cz - cz; } }   /* another fire close by: the ring is open to it, so nobody sits with their back to a fire */
    const a0 = atan2(gx, gz);
    for (let i = 0; i < N; i++) { const a = a0 + (i + 1) * TW / (N + 1) + (rnd(i, 3, 71) - .5) * .10, r = R + (rnd(i, 5, 71) - .5) * .16, x = sin(a) * r, z = cos(a) * r, y = terrainPoint111(cx + x, cz + z), lead = i === N >> 1;
      if (y === null || !Number.isFinite(y) || abs(y - y0) > .8 || props.some(p => p.tid !== 'bonfire' && hypot(p.cx - cx - x, p.cz - cz - z) < .85)) continue;
      L.push({ i, x, z, a: a + PI + (rnd(i, 7, 71) - .5) * .16, h: lead ? .50 : .345 + rnd(i, 9, 71) * .07, w: lead ? .80 : .62 + rnd(i, 11, 71) * .16, d: lead ? .50 : .42 + rnd(i, 13, 71) * .06, skin: lead || i === 1 || i === 5, back: lead }); }
    return L;
  }
  /* from the space of one seat (z towards the fire) into that of the ring */
  const into = (q, x, z, o) => { const c = cos(q.a), s = sin(q.a); o[0] = q.x + c * x + s * z; o[1] = q.z - s * x + c * z; return o; }, _o = [0, 0];
  /* one seat: its stones, then what is small on it and the skin. The ring is seven of them; the Build Book sets single ones (055zzzzzzzzt3) */
  const putter = (s, g, sd) => (q, x, y, z, w, h, d, k, t, o) => { into(q, x, z, _o); K.rock(s, _o[0], g(q.x, q.z) + y, _o[1], w, h, d, k, t, Object.assign({ yaw: q.a + (rnd(k, 8, sd) - .5) * .12, seg: 10, ring: 6, sq: .44, rough: .13 }, o)); };
  function stones(s, g, sd, q) { const put = putter(s, g, sd);
      const k = q.i * 31 + 7, top = q.h, t = .115 + rnd(k, 1, 3) * .05, under = top - t + .012;
        /* what carries it: one squat block, or two stones side by side; they go on into the ground */
        if (q.i % 3 === 1) put(q, 0, under / 2 - .09, 0, q.w * .96, under + .20, q.d * 1.0, k + 1, .74, { rough: .17 }); else for (const e of [-1, 1]) put(q, e * q.w * (.25 + rnd(k, 45 + e, 3) * .03), under / 2 - .09, (rnd(k, 5 + e, 3) - .5) * .09, q.w * (.46 + rnd(k, 15 + e, 3) * .10), under + .20, q.d * (.88 + rnd(k, 25 + e, 3) * .22), k + 3 + e, .62 + rnd(k, 35 + e, 3) * .26, { rough: .19, yaw: q.a + (rnd(k, 55 + e, 3) - .5) * .5 });
        /* the slab one sits on: flatter than any other stone here, and paler where it is worn */
        put(q, (rnd(k, 61, 3) - .5) * .05, top - t / 2, (rnd(k, 62, 3) - .5) * .04, q.w * 1.02, t, q.d * 1.06, k + 9, .88, { seg: 14, ring: 7, sq: .42, rough: q.skin ? .07 : .115 });
        if (q.back) put(q, .05, .36, -q.d * .64, q.w * .86, .92, .19, k + 11, .78, { seg: 12, ring: 9, sq: .56, rough: .20 });
  }
  function small(s, g, sd, q) { const put = putter(s, g, sd);
      const k = q.i * 31 + 7;
        /* small stones wedged under the slab and lying at the foot */
        for (let i = 0; i < 6; i++) { const e = i & 1 ? 1 : -1, w = .05 + rnd(k, i, 21) * .06, hi = i < 3; put(q, (rnd(k, i, 23) - .5) * q.w * (hi ? .5 : 1.3), hi ? q.h - .14 : w * .16, e * q.d * (hi ? .40 : .62 + rnd(k, i, 25) * .3), w * 1.4, w * .8, w, k + 40 + i, .78, { seg: 6, ring: 4, rough: .2, sq: .5 }); }
        if (!q.skin) return;
        /* a goatskin over it, hair up, its edges hanging down in front and behind */
        const y = g(q.x, q.z) + q.h, HX = q.w * .50, HZ = q.d * .52, wide = q.back ? 1.10 : .98, long = q.back ? .92 : .98;
        push(s, b => skin(b, (u, v, d) => { const X = u * wide + .02 * sin(v * 9 + q.i), Z0 = -v * long + (q.back ? .13 : .04), Zb = -HZ * .60, Z = q.back && Z0 < Zb ? Zb - (Zb - Z0) * .10 : Z0 /* against the stone behind it lies in folds */, ox = max(0, abs(X) - HX), oz = max(0, abs(Z) - HZ), far = ox + oz, o = [0, 0]; into(q, sign(X) * (min(abs(X), HX) + ox * .16), sign(Z) * (min(abs(Z), HZ) + oz * .16), o);
          const drop = far - .035 * (1 - Math.exp(-far / .035)); return [o[0], max(y + .034 + d * .6 + (Z < Zb ? (Zb - Z0) * .22 : 0) - drop * .96, g(o[0], o[1]) + .008), o[1]]; },
          /* a goat: dark along the back, paler to the belly and the legs, which are the edges */
          (u, v, w) => mix(COAT((q.i % 2 ? .62 : .95) * (.86 + vn82(u * 14 + q.i, v * 14, sd) * .28)), COAT((q.i % 2 ? 1.25 : 2.3) * (.86 + vn82(u * 14, v * 14 + q.i, sd) * .28)), sm(.03, .34, abs(u) + abs(v) * .22)), (u, v, w) => FLESH(.62 + vn82(u * 13, v * 13, 4) * .25)));
  }
  function hard(g, q, L) { const y = g(q.x, q.z), r = q.a * 180 / PI, b = into(q, 0, -q.d * .62, [0, 0]); L.push({ k: 'box', s: [q.w * 1.02, q.h + .16, q.d * 1.04], p: [q.x, y + (q.h - .16) / 2, q.z], r: [r, 0, 0] }); if (q.back) L.push({ k: 'box', s: [q.w * .84, .92, .17], p: [b[0], y + .34, b[1]], r: [r, 0, 0] }); }
  M.parts = { stones, small, hard };
  K.kinds.ring81e = {
    far: 60, rad: 3.4, bare: [], lies: [],
    build(s, g, sd, fine) { for (const q of M.at) stones(s, g, sd, q); fine(); for (const q of M.at) small(s, g, sd, q); },
    solid(g) { const L = []; for (const q of M.at) hard(g, q, L); return L; }
  };
  K.extra.push((L, AT) => {
    M.at = []; M.n = 0; try { const f = props.find(p => p.tid === 'bonfire'); if (!f) return; M.at = plan(f.cx, f.cz, terrainPoint111(f.cx, f.cz) ?? f.y); M.n = M.at.length; K.kinds.ring81e.bare = M.at.map(q => [q.x, q.z, .62]); if (!M.n) return; const key = f.cx + ',' + f.cz + ',' + f.y + ',' + SEED;
      if (KEPT !== key) { KEPT = key; for (const g of SC82.grid.values()) g.ver = -1; /* what grows there is looked at afresh */ P0 = { id: 921001, tid: 'ring81e', t: null, x: floor(f.cx), z: floor(f.cz), rot: 0, cx: f.cx, cz: f.cz, y: f.y, seed: SEED, visualYaw1: 0, W: 1, D: 1, lx: f.cx + R, lz: f.cz, ly: 1 }; }
      L.push(P0); for (const q of M.at) AT.push([f.cx + q.x, f.cz + q.z]); } catch (e) { M.err = String(e && e.stack || e).slice(0, 300); } });
  /* no bush grows through a seat, nor so close that nobody could sit there */
  if (typeof gcValid82 === 'function') { const was = gcValid82; gcValid82 = function (it) { was.apply(this, arguments); if (!it.ok || !P0 || it.k === 'rock') return; const x = it.x - P0.cx, z = it.z - P0.cz; if (x * x + z * z > 18) return; const d = it.k === 'tuft' || it.k === 'flw' ? .3 : 1.45; for (const q of M.at) if (hypot(q.x - x, q.z - z) < d) { it.ok = false; return; } }; }
  /* a bowl on the ground beside some of them, on the side of the fire: loose, they skitter and break as every bowl does */
  if (HH.loose16 && HH.loose16.also) HH.loose16.also.push(stand => { K.list(); if (P0 && M.n) for (const q of M.at) if (q.i % 2) { const o = into(q, (q.i & 2 ? 1 : -1) * (q.w * .5 + .17), q.d * .5 + .12, [0, 0]); stand('bowl', P0.cx + o[0], P0.cz + o[1], 'f:s' + q.i); } });
  return M;
})();
/* ===================== [SEAT16] END ===================== */
