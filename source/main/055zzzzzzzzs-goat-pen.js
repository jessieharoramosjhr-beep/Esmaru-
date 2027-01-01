/* ===================== [PEN16] THE GOATS' PEN, A GORO · owner claudeA · HH.pen16 =====================
   Jessie, 31 Dec 2026: "do research on the Canary Islands of the time period, before you do anything. I don't want anything to just look generic" and "make sure to look at how it would have been done at that time".
   What was wrong: thirteen straight pieces of six bare sticks each, laid across the squares they stood on, so light that they read as white paint. A pen of sticks is a European one.
   Now: a goro, the islands' own small pen for a few goats: a ring of dry stone with two faces, about a metre high, the largest stones at the foot, flat ones across the top, standing on the ground as it is there and leaning a little inward.
   One wall all the way round, from one side of the entrance to the other: the joints of a course do not lie over each other, also not where one piece ends and the next begins. Inside, the ground is trodden bare and there are droppings.
   Research (docs/research/WORK-PLACES.md, "The goats' pen"): [S] goro: a small round place fenced with stones for a few goats, pigs or kids, the word older than the conquest; [S] the large pens for everybody's goats had a double wall of
   dry stone about 1 m high. [G] the entrance: no source says how it was closed; in this story Oren drags a branch of dry thorn (aulaga) across the gap of his pen (055zzzzzzq), so one lies pulled aside here too.
   How: each piece (wattle82, as 012 makePen82 set it down and old saves know it) is a work place of 055zzzzzzzzm, so it is made in slices when somebody comes near. Far off the inner face and the small wedges are left out.
   What stops a body: the wall itself, two boxes to a piece. It is climbed with the game's own step.
   Saves: nothing. Off: ?pen=off. Test: tests/village-small.cjs */
HH.pen16 = (() => {
  const M = { on: !/[?&]pen=off/.test(location.search), err: null, n: 0 }, K = HH.work16, T = HH.made16 && HH.made16.tools; if (!M.on || !K || !K.kinds || !K.also || !T) { M.on = false; return M; }
  const { sin, cos, max, min, hypot, atan2, floor, PI } = Math, { rnd } = K.tool, TW = PI * 2, ROW = [.25, .205, .175, .155], CAP = .12, HIGH = .885;   /* the courses from the foot up, then the flat stones on top */
  const DUNG = t => [.050 * t, .0425 * t, .034 * t];

  /* ---- the ring: each piece runs from half way to the piece before it to half way to the one after it, bent through its own middle ---- */
  const THORN = [];
  function ring(L) { M.n = 0; THORN.length = 0; M.thorn = null; const Y = HH.yardBook16; if (V82.pen) one(L, V82.pen, true); if (Y && Y.pens) for (let i = Y.pens.length - 1; i >= 0; i--) one(L, Y.pens[i], false); M.thorns = THORN; }   /* the village's, and those laid from the Build Book (055zzzzzzzzt3) */
  function one(L, pen, own) {
    const A = L.filter(p => p.tid === 'wattle82' && hypot(p.x + .5 - pen.x, p.z + .5 - pen.z) < 4).map(p => { const x = p.x + .5 - pen.x, z = p.z + .5 - pen.z, r = hypot(x, z), k = (r * .45 + 2.35 * .55) / r; return { p, a: atan2(x, z), x: pen.x + x * k, z: pen.z + z * k }; }).sort((a, b) => a.a - b.a); const n = A.length; if (own) M.n = n; pen.n16 = n; if (n < 3) return;
    let g = 0, w = 0; for (let i = 0; i < n; i++) { const d = (A[(i + 1) % n].a - A[i].a + TW) % TW; if (d > w) { w = d; g = i; } }   /* the widest gap is the gate: it lies after piece g */
    for (let i = 0; i < n; i++) {
      const q = A[i], b = A[(i + n - 1) % n], f = A[(i + 1) % n], first = i === (g + 1) % n, last = i === g, p = q.p, mid = (u, v) => [(u.x + v.x) / 2, (u.z + v.z) / 2], out = v => [q.x + (q.x - v.x) * .34, q.z + (q.z - v.z) * .34];
      p.cx = q.x; p.cz = q.z; p.visualYaw1 = atan2(pen.x - q.x, pen.z - q.z); const c = cos(p.visualYaw1), s = sin(p.visualYaw1), into = v => { const x = v[0] - q.x, z = v[1] - q.z; return [c * x - s * z, s * x + c * z]; };
      if (last) { const u = hypot(q.x - pen.x, q.z - pen.z) || 1, ox = (q.x - pen.x) / u, oz = (q.z - pen.z) / u; const t = { p, x: q.x + ox * .72, z: q.z + oz * .72, a: atan2(-oz, ox) + PI / 2 + .25 }; THORN.push(t); if (own) M.thorn = t; }
      p._pen16 = { a: into(first ? out(f) : mid(b, q)), b: into(last ? out(b) : mid(q, f)), first, last, run: i, next: (i + 1) % n };
    }
  }
  /* a point of the bend, u from 0 to 1 (the middle is where the piece stands: 0, 0) */
  const at = (q, u, o) => { const v = 1 - u; o[0] = v * v * q.a[0] + u * u * q.b[0]; o[1] = v * v * q.a[1] + u * u * q.b[1]; return o; }, side = (q, u, o) => { const x = 2 * (u * q.b[0] - (1 - u) * q.a[0]), z = 2 * (u * q.b[1] - (1 - u) * q.a[1]), l = hypot(x, z) || 1; o[0] = z / l; o[1] = -x / l; return o; };   /* side: straight into the pen */
  const NONE = { a: [-.55, 0], b: [.55, 0], first: true, last: true, run: 0, next: 1 }, of = g => g.of && g.of._pen16 || NONE;

  /* how long the bend is, and a table from length to u: stones are laid by length */
  const LEN = new Float64Array(17), _p = [0, 0], _q = [0, 0]; function measure(q) { LEN[0] = 0; at(q, 0, _q); for (let i = 1; i < 17; i++) { at(q, i / 16, _p); LEN[i] = LEN[i - 1] + hypot(_p[0] - _q[0], _p[1] - _q[1]); _q[0] = _p[0]; _q[1] = _p[1]; } return LEN[16]; }
  const uOf = l => { if (l <= 0) return l / LEN[16]; for (let i = 1; i < 17; i++) if (LEN[i] >= l) return (i - 1 + (l - LEN[i - 1]) / (LEN[i] - LEN[i - 1])) / 16; return l / LEN[16]; };
  K.kinds.wattle82 = {
    far: 84, bare: [[-.4, 0, .5], [.4, 0, .5], [0, .55, .8], [0, 1.2, .8]], lies: [],
    build(s, g, sd, fine) {
      const q = of(g), p = [0, 0], n = [0, 0], full = measure(q), cut = (run, r, e, end) => end ? 0 : (rnd(run, r * 3 + e, 5) - .5) * .30;   /* where a course crosses from one piece into the next: both know the same place */
      /* a stone in the wall: l how far along, o how far out of the middle (+ is into the pen) */
      const lay = (l, y, o, w, h, d, k, t, op) => { const u = uOf(l); at(q, u, p); side(q, u, n); const x = p[0] + n[0] * o, z = p[1] + n[1] * o; K.rock(s, x, g(p[0], p[1]) * .5 + g(x, z) * .5 + y, z, w, h, d, k, t, Object.assign({ yaw: atan2(n[0], n[1]) + (rnd(k, 8, sd) - .5) * .16, seg: 8, ring: 4, sq: .48 }, op)); };
      const face = e => { let y = 0; for (let r = 0; r < ROW.length; r++) { const H = ROW[r], a = cut(q.run, r, e > 0 ? 1 : 0, q.first), b = full + cut(q.next, r, e > 0 ? 1 : 0, q.last), m = max(2, Math.round((b - a) / (r ? .31 : .40))), W = []; let sum = 0; for (let i = 0; i < m; i++) { const v = .68 + rnd(sd, r * 9 + i, e + 3) * .64; W.push(v); sum += v; }
        let l = a; for (let i = 0; i < m; i++) { const w = W[i] / sum * (b - a), k = sd * 13 + r * 29 + i * 3 + (e > 0 ? 7 : 0), dn = r ? 0 : .17; lay(l + w / 2, y + H / 2 - dn / 2 + (rnd(k, 104) - .5) * .02, e * (.155 - r * .014) + (rnd(k, 105) - .5) * .035, w * 1.02, H * (1.04 + (rnd(k, 103) - .5) * .16) + dn, .30 + rnd(k, 106) * .05, k, .62 + rnd(k, 107) * .40); l += w; } y += H; } };
      face(-1);
      /* the flat ones across both faces */
      { const y = ROW.reduce((a, b) => a + b, 0), a = cut(q.run, 7, 0, q.first), b = full + cut(q.next, 7, 0, q.last), m = max(2, Math.round((b - a) / .37)); for (let i = 0; i < m; i++) { const w = (b - a) / m, k = sd * 17 + i * 5; lay(a + w * (i + .5 + (rnd(k, 1) - .5) * .12), y + CAP / 2 - .012 + (rnd(k, 2) - .5) * .03, (rnd(k, 3) - .5) * .05, w * (.98 + rnd(k, 4) * .10), CAP * (.85 + rnd(k, 5) * .45), .40 + rnd(k, 6) * .10, k, .66 + rnd(k, 7) * .42, { sq: .42 }); } }
      /* the ends of the wall at the entrance: a tall stone set on its edge on each side */
      for (const [is, l] of [[q.first, .04], [q.last, full - .04]]) if (is) lay(l, .28, 0, .20, .92, .44, sd * 19 + 3, .74, { seg: 9, ring: 7, sq: .42 });
      fine();
      face(1);
      /* wedges in the gaps, crumbs at the foot */
      for (let i = 0; i < 12; i++) { const e = i & 1 ? 1 : -1, r = 1 + floor(rnd(sd, i, 111) * 4), y = ROW.slice(0, r).reduce((a, b) => a + b, 0), w = .045 + rnd(sd, i, 113) * .045; lay(full * (.04 + rnd(sd, i, 112) * .92), y, e * (.285 - r * .014), w * 1.3, w * .75, w, i * 11 + sd, .8, { seg: 5, ring: 3 }); }
      for (let i = 0; i < 9; i++) { const l = full * rnd(sd, i, 121), o = (rnd(sd, i, 122) < .7 ? -1 : 1) * (.36 + rnd(sd, i, 123) * .26), w = .04 + rnd(sd, i, 124) ** 2 * .13; lay(l, w * .16, o, w * 1.3, w * .8, w, i * 7 + sd, .74, { seg: 6, ring: 4, yaw: i }); }
      /* droppings, trodden about */
      for (let i = 0; i < 18; i++) { const x = (rnd(sd, i, 81) - .5) * 1.1, z = .40 + rnd(sd, i, 82) * 1.35, r = .0065 + rnd(sd, i, 83) * .003; T.lmp(s, { x, y: g(x, z) + r * .7, z, rx: r, ry: r * .85, rz: r * 1.35, yaw: rnd(sd, i, 84) * 6, seg: 4, ring: 3, rough: .05, seed: i, col: () => DUNG(.8 + rnd(sd, i, 85) * .5) }); }
    },
    solid(g) {
      const q = of(g), R = [], p = [0, 0], o = [0, 0]; for (const [u, v] of [[0, .5], [.5, 1]]) { at(q, u, p); at(q, v, o); const l = hypot(o[0] - p[0], o[1] - p[1]), x = (p[0] + o[0]) / 2, z = (p[1] + o[1]) / 2, y0 = min(g(p[0], p[1]), g(o[0], o[1])) - .15, y1 = (g(p[0], p[1]) + g(o[0], o[1])) / 2 + HIGH; R.push({ k: 'box', s: [l + .08, y1 - y0, .46], p: [x, (y0 + y1) / 2, z], r: [atan2(-(o[1] - p[1]), o[0] - p[0]) * 180 / PI, 0, 0] }); }
      return R;
    }
  };
  /* the square board each piece had until now */
  delete K.also.wattle82; ROUND81.wattle82 = () => {};
  /* the dry thorn that closes it at night (thorn16gate, 055zzzzzzq), dragged aside for the day */
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (IN.on || !IB82.M.thorn16gate) return r; for (let i = 0; i < THORN.length; i++) { const t = THORN[i], dx = t.x - camEx, dz = t.z - camEz; if (dx * dx + dz * dz > 2500) continue;
    if (t.of !== K.list()) { t.of = K.list(); const y = HH.rooted16 && HH.rooted16.at ? HH.rooted16.at(t.x, t.z) : NaN; t.y = y === y ? y : t.p.y; }
    if (!frusSphere || frusSphere(t.x, t.y + .3, t.z, 1)) ib82Add('thorn16gate', t.x, t.y - .02, t.z, t.a, 1.05, .9, .9, 1, 1, 1, sunFrac(floor(t.x), floor(t.y) + 1, floor(t.z)), 0); } return r; }; }
  K.extra.push(L => { try { ring(L); } catch (e) { M.err = String(e && e.stack || e).slice(0, 300); } });
  M.at = p => p._pen16; M.again = () => K.again();
  return M;
})();
/* ===================== [PEN16] END ===================== */
