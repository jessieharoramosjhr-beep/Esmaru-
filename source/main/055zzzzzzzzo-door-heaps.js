/* ===================== [DOOR HEAPS 16] BEGIN · owner claude1 · HH.heap16 =====================
   Beside the door of a house that is lived in lies what the house throws out: ash, limpet shells, a broken pot, bones, crumbs of charcoal, trodden flat.

   Jessie, 30 Dec 2026: "How else can we add to the photo realism of the village?" and "Yes that works" to the order in which signs of living come after the ground round the houses. A place where people have eaten for years looks like it.
   Research: docs/research/YARDS.md, "What people drop". [S] close to a hundred shell heaps near Buenavista del Norte on Tenerife, mostly limpets with some sea snails; shell and charcoal from the stone houses at Tufia. [G] so a low spill of ash
     beside the door, on the side away from the trade wind (which comes from the north-east), one to a house that is lived in and none at an empty one.
   How: a place of the work places (055zzzzzzzzm: made in slices, laid by the ground, drawn in one call, its plain form farther off), of a kind that nobody works at. It stops nobody: it is a hand high. Shells crunch under a foot and a little
     ash comes up. Nothing grows in it. Which houses are lived in is asked of the village itself (work81), so a house whose people are gone loses its heap with the next start.
   Off: ?heaps=off. Test: tests/door-heaps.cjs */
HH.heap16 = (() => {
  const M = { on: !/[?&]heaps=off/.test(location.search), err: null, laid: 0, crunched: 0 }, K = HH.work16, T = HH.made16.tools; if (!M.on || !K || !K.extra) { M.on = false; return M; }
  const { push, rnd, cl, sm, sheet } = K.tool, { sin, cos, max, min, floor, hypot, PI } = Math, TW = PI * 2, { CLAY } = T, bad = e => { if (!M.err) { M.err = String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'heap16'); } catch (_) {} } };
  /* the hue tells the picture what it is (mdSk16): charcoal bluer than grey, shell and bone as pale stone, the pot as clay */
  const CHAR = t => [.030 * t, .0295 * t, .0315 * t], SHELL = t => [.318 * t, .299 * t, .264 * t], PEARL = t => [.500 * t, .472 * t, .420 * t], BONE = t => [.400 * t, .380 * t, .334 * t], SNAIL = t => [.085 * t, .082 * t, .076 * t];
  /* how high the heap lies over the ground at (x, z): thickest off its middle, its edge run out by feet */
  const RX = .86, RZ = .60, high = (x, z, sd) => { const a = Math.atan2(z, x), w = 1 + .13 * sin(a * 3 + sd) + .08 * sin(a * 5 + sd * 2.3), r = hypot((x + .10) / RX, z / RZ) / w, h = r >= 1 ? 0 : .150 * Math.pow(1 - r * r, 1.15); return h + (fbm82(x * 5 + sd, z * 5, sd) - .5) * .050 * cl(1.15 - r, 0, 1); };
  /* a limpet: a low cone with ribs, its tip off the middle. up: how its opening lies, 1 down (as it sat on the rock), -1 up, and then the pearl inside shows */
  function limpet(s, x, y, z, r, yaw, tip, up, t, sd) {
    const n = 12, c = cos(yaw), q = sin(yaw), ct = cos(tip), st = sin(tip), h = r * .62, P = (u, v, w) => { const Y = v * up, a = u * ct - Y * st, b = u * st + Y * ct; return [x + a * c + w * q, y + b, z - a * q + w * c]; }, ring = (k, m, v) => { const a = k / n * TW, e = 1 + (k & 1 ? .075 : -.045); return P(cos(a) * r * m * e + r * .10 * (1 - m), v, sin(a) * r * .82 * m * e); };
    const top = P(r * .16, h, 0), nor = (a, b, d) => nrm82(cross82([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])), tri = (a, b, d, ca, cb, cd) => { let N = nor(a, b, d); const V = (p, C) => s.v(p[0], p[1], p[2], N[0], N[1], N[2], C); V(a, ca); V(b, cb); V(d, cd); };
    const pearl = up < 0, dark = k => (pearl ? PEARL : SHELL)(t * (pearl ? 1 : k & 1 ? 1.16 : .66)), mid = pearl ? [.40 * t, .33 * t, .30 * t] : SHELL(t * 1.35);
    for (let k = 0; k < n; k++) { const a = ring(k, .55, h * .62), b = ring(k + 1, .55, h * .62), d = ring(k, 1, 0), e = ring(k + 1, 1, 0); if (!pearl) { tri(top, b, a, mid, dark(k + 1), dark(k)); tri(a, b, e, dark(k), dark(k + 1), dark(k + 1)); tri(a, e, d, dark(k), dark(k + 1), dark(k)); } else { /* lying on its back: one looks into it */ const i = q => [q[0], q[1] + .001, q[2]]; tri(top, a, b, PEARL(t * .74), PEARL(t), PEARL(t)); tri(a, e, b, PEARL(t), PEARL(t * 1.1), PEARL(t)); tri(a, d, e, PEARL(t), PEARL(t * 1.1), PEARL(t * 1.1)); tri(i(d), i(a), i(e), SHELL(t), SHELL(t), SHELL(t)); } }
  }
  /* a piece of the wall of a pot, bent, as thick as a finger is not */
  function sherd(s, x, y, z, w, h, yaw, lean, t, sd) {
    const n = 4, c = cos(yaw), q = sin(yaw), cl_ = cos(lean), sl = sin(lean), R = .115, A = w / R, th = .0055, pt = (i, j, o) => { const a = (i / n - .5) * A, cut = 1 - .28 * rnd(sd, i + j * 7), u = sin(a) * (R + o), v = (cos(a) - 1) * (R + o) + o, k = (j - .5) * h * cut; const Y = v * cl_ - k * sl, Z = v * sl + k * cl_; return [x + u * c + Z * q, y + Y, z - u * q + Z * c]; };
    const quad = (a, b, d, e, C) => { const N = nrm82(cross82([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])); for (const p of [a, b, d, a, d, e]) s.v(p[0], p[1], p[2], N[0], N[1], N[2], C); };
    const OUT = CLAY(t), IN = CLAY(t * .72), CUT = CLAY(t * .50); for (let i = 0; i < n; i++) { quad(pt(i, 0, 0), pt(i, 1, 0), pt(i + 1, 1, 0), pt(i + 1, 0, 0), OUT); quad(pt(i, 0, -th), pt(i + 1, 0, -th), pt(i + 1, 1, -th), pt(i, 1, -th), IN); quad(pt(i, 1, 0), pt(i, 1, -th), pt(i + 1, 1, -th), pt(i + 1, 1, 0), CUT); quad(pt(i, 0, -th), pt(i, 0, 0), pt(i + 1, 0, 0), pt(i + 1, 0, -th), CUT); }
    quad(pt(0, 0, -th), pt(0, 1, -th), pt(0, 1, 0), pt(0, 0, 0), CUT); quad(pt(n, 0, 0), pt(n, 1, 0), pt(n, 1, -th), pt(n, 0, -th), CUT);
  }
  K.kinds.heap81 = {
    far: 44, bare: [[-.10, 0, .56], [.42, .05, .40], [-.58, .02, .36]], lies: [],
    build(s, g, sd, fine) {
      const Y = (x, z) => g(x, z) + high(x, z, sd), where = (i, a, spread) => { const t = rnd(i, a, sd) * TW, r = Math.sqrt(rnd(i, a + 1, sd)) * spread; return [cos(t) * r * RX - .06, sin(t) * r * RZ]; };
      /* the ash: a low sheet that follows the ground. What it is and where it ends is painted by the picture (mdSk16): the green says how far the edge is, the blue that it is a heap. As a sheet with an edge of its own it was a blanket somebody
         had dropped, and in crumbs of flat colour a broken plate */
      push(s, q => { const n = 44, R = [0, .10, .22, .34, .46, .58, .70, .82, .94, 1.06, 1.18], P = [], C = []; for (const r of R) for (let k = 0; k <= n; k++) { const a = -k / n * TW, x = cos(a) * r * RX * 1.1 - .06, z = sin(a) * r * RZ * 1.1, e = max(.03, 1 - sm(.30, 1.18, r)); P.push([x, max(Y(x, z), g(x, z) + .009), z]); C.push([e * .686, e * .70, e * .945]);   /* a colour holds no more than 1 */ } sheet(q, P, n, R.length - 1, k => C[k]); });
      /* charcoal, two half burnt ends */ for (let i = 0; i < 16; i++) { const [x, z] = where(i, 11, .85), r = .006 + rnd(i, 13, sd) * rnd(i, 12, sd) * .020; T.lmp(s, { x, y: Y(x, z) + r * .3, z, rx: r * 1.5, ry: r * .8, rz: r, yaw: rnd(i, 14) * 6, seg: 6, ring: 4, sq: .6, rough: .3, flat: .7, seed: i + sd, col: () => CHAR(.8 + rnd(i, 15) * .6) }); }
      for (let i = 0; i < 2; i++) { const [x, z] = where(i, 17, .5), a = rnd(i, 19, sd) * 6, l = .07 + rnd(i, 20) * .05; T.pole(s, [x - cos(a) * l, Y(x - cos(a) * l, z - sin(a) * l) + .010, z - sin(a) * l], [x + cos(a) * l, Y(x + cos(a) * l, z + sin(a) * l) + .014, z + sin(a) * l], .012, 1, sd + i, { seg: 7, taper: .3, col: CHAR(1.2), end: CHAR(.8) }); }
      /* the shells: most of what lies there */ push(s, q => { for (let i = 0; i < 84; i++) { const [x, z] = where(i, 23, i < 60 ? .72 : 1.12), r = .019 + rnd(i, 25, sd) * .015, up = rnd(i, 26, sd) < .60 ? 1 : -1; limpet(q, x, Y(x, z) + (up > 0 ? -.002 : r * .50), z, r, rnd(i, 27) * TW, (rnd(i, 28, sd) - .5) * 1.1, up, .70 + rnd(i, 29, sd) * .6, i); } });
      /* the pot that broke, its pieces not far from each other */ push(s, q => { const [cx, cz] = where(1, 31, .55); for (let i = 0; i < 7; i++) { const x = cx + (rnd(i, 33, sd) - .5) * .42, z = cz + (rnd(i, 34, sd) - .5) * .32, w = .045 + rnd(i, 35, sd) * .055; sherd(q, x, Y(x, z) + .014 + w * .06, z, w, w * (.7 + rnd(i, 36) * .5), rnd(i, 37) * TW, (rnd(i, 38, sd) - .5) * 1.1, i % 3 === 1 ? .16 : .34 + rnd(i, 39, sd) * .22, i + sd); }   /* the ones off the bottom are black from the fire */ });
      /* bones of goat, split for the marrow */ for (let i = 0; i < 6; i++) { const [x, z] = where(i, 41, .85), a = rnd(i, 43, sd) * TW, l = .035 + rnd(i, 44, sd) * .06, dx = cos(a) * l, dz = sin(a) * l, r = .0055 + rnd(i, 45) * .004; T.pole(s, [x - dx, Y(x - dx, z - dz) + r * .9, z - dz], [x + dx, Y(x + dx, z + dz) + r * 1.3, z + dz], r, 1, sd + i * 3, { seg: 7, taper: .35, col: BONE(.62 + rnd(i, 46) * .25), end: BONE(.45) }); if (i < 4) T.lmp(s, { x: x - dx, y: Y(x - dx, z - dz) + r * 1.1, z: z - dz, rx: r * 1.7, ry: r * 1.4, rz: r * 2.2, yaw: -a, seg: 7, ring: 5, sq: .9, rough: .15, seed: i, col: () => BONE(.80) }); }
      fine();
      /* near by: sea snails, crumbs of shell and charcoal trodden into the edge */ push(s, q => { for (let i = 0; i < 26; i++) { const [x, z] = where(i, 51, 1.16), r = .009 + rnd(i, 53, sd) * .006; limpet(q, x, Y(x, z) - r * .15, z, r, rnd(i, 54) * TW, (rnd(i, 55) - .5) * 1.2, rnd(i, 56) < .5 ? 1 : -1, .6 + rnd(i, 57) * .6, i); } });
      for (let i = 0; i < 9; i++) { const [x, z] = where(i, 61, .8), r = .0085 + rnd(i, 62) * .004; T.lmp(s, { x, y: Y(x, z) + r * .6, z, rx: r, ry: r * .95, rz: r, yaw: i, seg: 7, ring: 5, sq: 1, rough: .06, seed: i, col: q => SNAIL(q[1] > Y(x, z) + r * 1.2 ? 1.9 : 1) }); }
      push(s, q => { for (let i = 0; i < 120; i++) { const [x, z] = where(i, 71, 1.22), r = .004 + rnd(i, 72) * .006, a = rnd(i, 73) * TW, y = Y(x, z) + .0025, C = i % 4 ? SHELL(.7 + rnd(i, 74) * .7) : CHAR(1.2); for (let k = 0; k < 3; k++) { const b = a - k / 3 * TW; q.v(x + cos(b) * r * (k ? .8 : 1.3), y + (k === 1 ? .002 : 0), z + sin(b) * r, 0, 1, 0, C); } } });
    },
    solid: () => []
  };
  /* one to a house that is lived in: round the corner from its door, on the lee side first, where the ground is level and nothing else lies */
  const KEPT = new Map(); let HERE = [];
  K.extra.push((L, AT, free, rise) => {
    if (!HH.worn16 || !HH.worn16.cells) { M.later = true; return; } M.later = false; M.laid = 0; HERE = []; for (const h of VALE63.structures || []) {
      if (!h || h.removed || !h.work81 || !Object.keys(h.work81).length) continue; const key = h.x + ',' + h.z, cx = h.x + MID81 + .5, cz = h.z + MID81 + .5; let p = KEPT.get(key), best = null, bv = 9;
      if (p && AT.some(q => hypot(q[0] - p.cx, q[1] - p.cz) < 1.9)) { KEPT.delete(key); p = null; }   /* the quern of a house can be set down after its heap was: then the heap lies elsewhere */
      if (!p || p.seed !== SEED) for (let i = 0; i < 112; i++) { /* round the corner from the mouth of the way in, at the foot of the bank and beyond the jars that stand by the door (055zzzzzzzzd), never on a way that feet have made: 20 to 98 degrees from the door, 7.6 to 9.4 m from the middle */
        const w = i < 56 ? -1 : 1, a = (20 + (i % 14) * 6) * PI / 180, far = 7.6 + (floor(i / 14) & 3) * .6, X = cx + w * sin(a) * far, Z = cz + cos(a) * far, y = groundY(floor(X), floor(Z)) + 1; if (!free(X, Z, y) || AT.some(q => hypot(q[0] - X, q[1] - Z) < 1.9)) continue; let way = false; for (let k = 0; k < 8 && !way; k++) { const u = X + sin(k * .7854) * .62, v = Z + cos(k * .7854) * .62; way = worn82(u, v) > 90 || !free(u, v, y); } if (way) continue; const v = rise(X, Z, .6) + (w > 0 ? .12 : 0) + a * .16 + (far - 7.6) * .05; if (v < bv && v < .85) { bv = v; best = { id: 900001 + (h.x * 331 + h.z) % 9973, tid: 'heap81', t: null, x: floor(X), z: floor(Z), rot: 0, cx: X, cz: Z, y, seed: SEED, visualYaw1: Math.atan2(X - cx, Z - cz), W: 1, D: 1 }; } }
      if (best) KEPT.set(key, p = best); if (p && p.seed === SEED) { L.push(p); AT.push([p.cx, p.cz]); M.laid++; HERE.push(p); }
    }
  });
  /* under a foot: a crunch for each step on it, and a breath of ash when somebody runs through */
  let lx = 0, lz = 0, on = false;
  setInterval(() => { try { if (M.later && HH.worn16 && HH.worn16.cells) { M.later = false; K.again(); } if (!running || IN.on || !P.onGround) { on = false; return; } let p = null; for (let i = 0; i < HERE.length; i++) { const q = HERE[i]; if (q._wk16 && q._wk16.g && hypot((P.x - q.cx) / .95, (P.z - q.cz) / .80) < 1 && Math.abs(P.y - q.y) < 1.2) { p = q; break; } } if (!p) { on = false; return; }
    if (on && hypot(P.x - lx, P.z - lz) < .52) return; const run = Math.hypot(P.vx || 0, P.vz || 0); if (!on || hypot(P.x - lx, P.z - lz) >= .52) { lx = P.x; lz = P.z; on = true; if (run < .25) return; M.crunched++; if (HH.loose16 && HH.loose16.sound) HH.loose16.sound('bit', P.x, P.y, P.z, .45 + min(.8, run * .14)); if (run > 2.6) for (let k = 0; k < 6 && parts.length < 160; k++) parts.push({ x: P.x + (Math.random() - .5) * .3, y: P.y + .05, z: P.z + (Math.random() - .5) * .3, vx: (Math.random() - .5) * .8, vy: .3 + Math.random() * .5, vz: (Math.random() - .5) * .8, life: .5 + Math.random() * .4, s: .02 + Math.random() * .03, c: [.42, .41, .43] }); } } catch (e) { bad(e); } }, 90);
  M.heaps = () => HERE; M.by = (x, z, r) => { for (let i = 0; i < HERE.length; i++) if ((HERE[i].cx - x) ** 2 + (HERE[i].cz - z) ** 2 < r * r) return true; return false; }; return M;
})();
/* ===================== [DOOR HEAPS 16] END ===================== */
