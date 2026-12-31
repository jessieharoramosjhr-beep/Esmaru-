/* ===================== [SEAT16] THE RING OF STONES ROUND THE VILLAGE FIRE · owner claudeA · HH.seats16 =====================
   Jessie, 31 Dec 2026: "make sure to look at how it would have been done at that time".
   What was wrong: four sawn stumps stood round the common fire. Nobody on the island had a saw, and no source tells of a wooden seat.
   Now: a tagoror, as the islanders had them where they met: seven low seats of flat stones in a ring with one gap towards the houses. The highest, with a stone to lean on, looks at the gap: who leads sits there, the others by rank to both sides. Goatskins lie over some.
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
    const a0 = atan2(spawn.cx + .5 - cx, spawn.cz + .5 - cz), L = [];
    for (let i = 0; i < N; i++) { const a = a0 + (i + 1) * TW / (N + 1) + (rnd(i, 3, 71) - .5) * .10, r = R + (rnd(i, 5, 71) - .5) * .16, x = sin(a) * r, z = cos(a) * r, y = terrainPoint111(cx + x, cz + z), lead = i === N >> 1;
      if (y === null || !Number.isFinite(y) || abs(y - y0) > .8 || props.some(p => p.tid !== 'bonfire' && hypot(p.cx - cx - x, p.cz - cz - z) < .85)) continue;
      L.push({ i, x, z, a: a + PI + (rnd(i, 7, 71) - .5) * .16, h: lead ? .50 : .345 + rnd(i, 9, 71) * .07, w: lead ? .80 : .62 + rnd(i, 11, 71) * .16, d: lead ? .50 : .42 + rnd(i, 13, 71) * .06, skin: lead || i === 1 || i === 5, back: lead }); }
    return L;
  }
  /* from the space of one seat (z towards the fire) into that of the ring */
  const into = (q, x, z, o) => { const c = cos(q.a), s = sin(q.a); o[0] = q.x + c * x + s * z; o[1] = q.z - s * x + c * z; return o; }, _o = [0, 0];
  K.kinds.ring81e = {
    far: 60, rad: 3.4, bare: [], lies: [],
    build(s, g, sd, fine) {
      const put = (q, x, y, z, w, h, d, k, t, o) => { into(q, x, z, _o); K.rock(s, _o[0], g(q.x, q.z) + y, _o[1], w, h, d, k, t, Object.assign({ yaw: q.a + (rnd(k, 8, sd) - .5) * .12, seg: 10, ring: 6, sq: .44, rough: .13 }, o)); };
      for (const q of M.at) { const k = q.i * 31 + 7, top = q.h, t = .10 + rnd(k, 1, 3) * .025, under = top - t + .012;
        /* what carries it: one squat block, or two stones side by side; they go on into the ground */
        if (q.i % 3 === 1) put(q, 0, under / 2 - .09, 0, q.w * .84, under + .18, q.d * .86, k + 1, .74); else for (const e of [-1, 1]) put(q, e * q.w * .27, under / 2 - .09, (rnd(k, 5 + e, 3) - .5) * .05, q.w * (.36 + rnd(k, 15 + e, 3) * .08), under + .18, q.d * (.80 + rnd(k, 25 + e, 3) * .12), k + 3 + e, .66 + rnd(k, 35 + e, 3) * .22);
        /* the slab one sits on: flatter than any other stone here, and paler where it is worn */
        put(q, 0, top - t / 2, 0, q.w * 1.06, t, q.d * 1.10, k + 9, .92, { seg: 14, ring: 7, sq: .30, rough: .05 });
        if (q.back) put(q, .02, .40, -q.d * .62, q.w * .92, 1.02, .17, k + 11, .78, { seg: 11, ring: 9, sq: .40, rough: .10 });
      }
      fine();
      for (const q of M.at) { const k = q.i * 31 + 7;
        /* small stones wedged under the slab and lying at the foot */
        for (let i = 0; i < 6; i++) { const e = i & 1 ? 1 : -1, w = .05 + rnd(k, i, 21) * .06, hi = i < 3; put(q, (rnd(k, i, 23) - .5) * q.w * (hi ? .5 : 1.3), hi ? q.h - .14 : w * .16, e * q.d * (hi ? .40 : .62 + rnd(k, i, 25) * .3), w * 1.4, w * .8, w, k + 40 + i, .78, { seg: 6, ring: 4, rough: .2, sq: .5 }); }
        if (!q.skin) continue;
        /* a goatskin over it, hair up, its edges hanging down in front and behind */
        const y = g(q.x, q.z) + q.h, HX = q.w * .50, HZ = q.d * .52, wide = q.back ? 1.10 : .98, long = q.back ? .92 : .98;
        push(s, b => skin(b, (u, v, d) => { const X = u * wide + .02 * sin(v * 9 + q.i), Z = -v * long + .04, ox = max(0, abs(X) - HX), oz = max(0, (Z < 0 && q.back ? 0 : abs(Z) - HZ)), far = ox + oz, o = [0, 0]; let zz = sign(Z) * (min(abs(Z), HZ) + oz * .16); if (q.back && Z < -HZ * .62) { const up = -Z - HZ * .62; zz = -HZ * .62 - min(up, .03); into(q, sign(X) * (min(abs(X), HX) + ox * .2), zz, o); return [o[0], y + .022 + d * .5 + up * .97, o[1]]; }
          into(q, sign(X) * (min(abs(X), HX) + ox * .16), zz, o); const drop = far - .035 * (1 - Math.exp(-far / .035)); return [o[0], max(y + .020 + d * .6 - drop * .96, g(o[0], o[1]) + .008), o[1]]; },
          (u, v, w) => mix(COAT((q.i % 2 ? .60 : 1.5) * (.6 + vn82(u * 11 + q.i, v * 11, sd) * .7)), COAT(q.i % 2 ? 2.4 : .7), sm(.54, .60, fbm82(u * 3 + q.i * 3, v * 3, 2))), (u, v, w) => FLESH(.62 + vn82(u * 13, v * 13, 4) * .25)));
      }
    },
    solid(g) { const L = []; for (const q of M.at) { const y = g(q.x, q.z), r = q.a * 180 / PI, b = into(q, 0, -q.d * .62, [0, 0]); L.push({ k: 'box', s: [q.w * 1.02, q.h + .16, q.d * 1.04], p: [q.x, y + (q.h - .16) / 2, q.z], r: [r, 0, 0] }); if (q.back) L.push({ k: 'box', s: [q.w * .88, 1.0, .16], p: [b[0], y + .40, b[1]], r: [r, 0, 0] }); } return L; }
  };
  K.extra.push((L, AT) => {
    M.at = []; M.n = 0; try { const f = props.find(p => p.tid === 'bonfire'); if (!f) return; M.at = plan(f.cx, f.cz, terrainPoint111(f.cx, f.cz) ?? f.y); M.n = M.at.length; if (!M.n) return; const key = f.cx + ',' + f.cz + ',' + f.y + ',' + SEED;
      if (KEPT !== key) { KEPT = key; P0 = { id: 921001, tid: 'ring81e', t: null, x: floor(f.cx), z: floor(f.cz), rot: 0, cx: f.cx, cz: f.cz, y: f.y, seed: SEED, visualYaw1: 0, W: 1, D: 1, lx: f.cx + R, lz: f.cz, ly: 1 }; }
      L.push(P0); for (const q of M.at) AT.push([f.cx + q.x, f.cz + q.z]); } catch (e) { M.err = String(e && e.stack || e).slice(0, 300); } });
  /* a bowl on the ground beside some of them, on the side of the fire: loose, they skitter and break as every bowl does */
  if (HH.loose16 && HH.loose16.also) HH.loose16.also.push(stand => { K.list(); if (P0 && M.n) for (const q of M.at) if (q.i % 2) { const o = into(q, (q.i & 2 ? 1 : -1) * (q.w * .5 + .17), q.d * .5 + .12, [0, 0]); stand('bowl', P0.cx + o[0], P0.cz + o[1], 'f:s' + q.i); } });
  return M;
})();
/* ===================== [SEAT16] END ===================== */
