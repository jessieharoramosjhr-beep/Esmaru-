/* ===================== [FIRE IN THE WOOD 16] BEGIN · owner claude1 · HH.hearth16 =====================
   Jessie, 30 Dec 2026, "Yes that works" to: fire and light first. The village fire and the big fire burned at the tips of their logs, half a metre over a bed nobody saw, with grass growing in the ring, and by day
   their flames were red paper.

   What it does
     the bed      a mound of ash with charcoal in it, charred logs that lie in it, coals that glow from below and breathe with the wind;
     the flames   are born on the coals and along the charred half of each log (wood(p), read by 055zzj), and the flame itself is light one looks through (the shader there);
     the ground   nothing grows in the ring or right round it: people stand and sit there (worn into 055zzv's map, together with the desire lines);
     a camp fire  that somebody lays (the block) gets the same logs and coals in place of its two square beams.
   Research: docs/FIRE.md, "What a flame looks like" and "What lies under it".
   Performance: four meshes, made once behind the dark or in slices; one instance a fire; nothing new per picture.
   Saves: nothing. Off: ?hearth=off. Tests: tests/fire-in-the-wood.cjs, and tests/fire-look.cjs for the flame itself (houses, people on fire) */
HH.hearth16 = (() => {
  const M = { on: !/[?&]hearth=off/.test(location.search), err: null, drawn: 0 }; if (!M.on) return M;
  const { sin, cos, min, max, abs, hypot, floor, sqrt, PI } = Math, TW = PI * 2, cl = (v, a, b) => v < a ? a : v > b ? b : v, rnd = (a, b = 0, c = 0) => hash81(floor(a) + 811, floor(b) + 377, floor(c) + 59);
  const rock = (s, o) => HH.common16.rock(s, o);
  /* the logs: five that lean together, three thick ones lying from the middle outwards, burnt through at the inner end. [outer end, inner end, thickness] */
  const LOGS = []; for (let i = 0; i < 5; i++) { const a = i * TW / 5 + rnd(i, 1) * .5, r0 = .70 + rnd(i, 2) * .1, h = .40 + rnd(i, 3) * .22; LOGS.push([[cos(a) * r0, .05, sin(a) * r0], [cos(a + 2.75) * .10, h, sin(a + 2.75) * .10], .046 + rnd(i, 4) * .022]); }
  for (let i = 0; i < 3; i++) { const a = .55 + i * TW / 3 + rnd(i, 7) * .5; LOGS.push([[cos(a) * .80, .10, sin(a) * .80], [cos(a) * .13, .13, sin(a) * .13], .078 + rnd(i, 8) * .018]); }
  const on = (l, t) => [l[0][0] + (l[1][0] - l[0][0]) * t, l[0][1] + (l[1][1] - l[0][1]) * t, l[0][2] + (l[1][2] - l[0][2]) * t], bed = r => .025 + .115 * max(0, 1 - (r / .86) ** 2);
  const GB = [.36, .56, .80], CHAR = [.036, .036, .0385], ASH = [.215, .2107, .2233];   /* red to green to blue says which surface it gets (mdSk16 in 055zzzzzzzzf) */

  ib82Def('fire16bed', s => {
    /* ash: pale and fine in the middle where the wood has gone through, black with charcoal further out, thin at the rim */
    const seg = 34, rg = 9, P = (r, k) => { const a = k / seg * TW, w = .94 + (vn82(cos(a) * 2, 5, sin(a) * 2) - .5) * .22, q = r / rg * w, x = cos(a) * q, z = sin(a) * q; return [x, bed(q) + (vn82(x * 6, 1, z * 6) - .5) * .05 * min(1, (1 - r / rg) * 4), z]; };
    const ash = p => { const r = hypot(p[0], p[2]), n = vn82(p[0] * 7, 2, p[2] * 7), m = vn82(p[0] * 19, 4, p[2] * 19), c = mix82(CHAR, ASH, cl((n - .30) * 2.4 + (m - .5) * .6 + (.45 - r) * .5, .60, 1)); return r > .80 ? [.135, .1323, .1402] : c; };
    const nor = (r, k) => { const a = P(r, k), b = P(min(rg, r + 1), k), c = P(r, k + 1), n = nrm82(cross82([c[0] - a[0], c[1] - a[1], c[2] - a[2]], [b[0] - a[0], b[1] - a[1], b[2] - a[2]])); return r ? (n[1] < 0 ? [-n[0], -n[1], -n[2]] : n) : [0, 1, 0]; };
    for (let r = 0; r < rg; r++) for (let k = 0; k < seg; k++) for (const [a, b] of [[r, k], [r + 1, k], [r + 1, k + 1], [r, k], [r + 1, k + 1], [r, k + 1]]) { const p = P(a, b % seg), n = nor(a, b % seg); s.v(p[0], p[1], p[2], n[0], n[1], n[2], ash(p)); }
    /* the logs: bark outside, then brown, then charred in small squares (the cracks run across and along) */
    LOGS.forEach((l, i) => { const N = 13, L = hypot(l[1][0] - l[0][0], l[1][1] - l[0][1], l[1][2] - l[0][2]), pts = []; for (let k = 0; k <= N; k++) { const t = k / N, p = on(l, t), b = (rnd(i, k, 3) - .5) * l[2] * .28; pts.push({ p: [p[0] + b, p[1] + b * .4, p[2] - b], r: l[2] * (1.06 - .42 * t * t) * (k === N ? .55 : 1) }); }
      const d = [abs(l[1][0] - l[0][0]), abs(l[1][1] - l[0][1]), abs(l[1][2] - l[0][2])], ax = d[1] > max(d[0], d[2]) * .8 ? 1 : d[0] > d[2] ? 0 : 2;
      tube82(s, pts, { seg: 11, cap: true, rf: k => 1 + .07 * sin(k * 2.1 + i * 3) + .04 * sin(k * 5 + i), col: p => { const t = cl(((p[0] - l[0][0]) * (l[1][0] - l[0][0]) + (p[1] - l[0][1]) * (l[1][1] - l[0][1]) + (p[2] - l[0][2]) * (l[1][2] - l[0][2])) / (L * L), 0, 1), e = .34 + (vn82(p[0] * 9 + i, p[1] * 9, p[2] * 9) - .5) * .34; if (t > e) return CHAR; const g = .17 * (1 - .62 * cl((t - e + .22) * 4.5, 0, 1)); return [g * 1.34, g, g * GB[ax]]; } }); });
    /* charcoal: broken, sharp, some with a skin of ash */
    for (let i = 0; i < 84; i++) { const a = i * 2.399, r = sqrt((i + .5) / 84) * .80, k = .012 + rnd(i, 21) ** 2 * .036, c = CHAR; rock(s, { x: cos(a) * r, y: bed(r) + k * .35, z: sin(a) * r, rx: k * 1.35, ry: k * .8, rz: k, yaw: i * 1.7, tilt: rnd(i, 23) - .5, seed: i + 60, seg: 6, ring: 4, cuts: 7, col: () => c }); }
  }, { yaw: false });
  /* what glows by itself: coals, brightest underneath and between, dark on top; and the cracks along the charred logs. Two of them, that breathe one after the other */
  const HOT = t => [1.0 * t, .27 * t * t + .03, .035 * t * t];
  for (const v of [0, 1]) ib82Def('fire16coal' + v, s => {
    for (let i = v; i < 58; i += 2) { const a = i * 2.399 + .7, r = sqrt((i + .5) / 58) * .56, k = .022 + rnd(i, 31) * .024, y = bed(r) + k * .10, top = y + k * .8, h = 1.18 - r * .8; rock(s, { x: cos(a) * r, y, z: sin(a) * r, rx: k * 1.3, ry: k * .85, rz: k * 1.05, yaw: i * 2.1, tilt: rnd(i, 33) - .5, seed: i + 7, seg: 7, ring: 5, cuts: 7, col: p => HOT(cl((top - p[1]) / (k * 1.1), .16, 1) * h * (.7 + .5 * vn82(p[0] * 60, p[1] * 60, p[2] * 60))) }); }
    LOGS.forEach((l, i) => { for (let j = v; j < 9; j += 2) { const t = .60 + j / 9 * .39, p = on(l, t), a = rnd(i, j, 41) * TW, q = l[2] * .86 * (1.06 - .42 * t * t), k = .010 + rnd(i, j, 42) * .012; rock(s, { x: p[0] + cos(a) * q * .75, y: p[1] - q * (.35 + .4 * rnd(i, j, 43)), z: p[2] + sin(a) * q * .75, rx: k * 1.6, ry: k * 1.1, rz: k * 1.2, yaw: a, seed: i * 9 + j, seg: 6, ring: 4, cuts: 6, col: () => HOT(.55 + .5 * rnd(i, j, 44)) }); } });
  }, { yaw: false });

  /* the hearthstone's list still had a dark slab over the ash, and the settlers' flag stood among the hot stones: the slab is gone, the pole stands a step away from the fire */
  { const H = PROP_TYPES.hall; H.parts = H.parts.filter(q => q[7] || !(q[1] < .25 && q[4] < .2)); for (const q of H.parts) if (!q[7] && q[1] > 1) { q[0] += .75; q[2] += .75; } }

  /* ---------- where the flames are born: the burning half of every log, turned as the fire stands ---------- */
  const SIZE = { hall: 1, bonfire: 1, fire70: .5 }, SUP = PROP_TYPES.fire70; if (SUP) SUP.parts = SUP.parts.filter(q => q[7]);   /* the supper fire is the same hearth, half as big */
  M.size = p => SIZE[p.tid] || 1;
  const IS = p => SIZE[p.tid] !== undefined && !(HH.rooms16 && HH.rooms16.ash && HH.rooms16.ash(p));
  M.wood = p => { if (!IS(p) || !p.t.parts.length) return null; const a = p.visualYaw1 ?? p.rot * PI / 2; let w = p._w16; if (w && p._wa16 === a) return w; w = p._w16 = w || new Float32Array(LOGS.length * 6); p._wa16 = a; const c = cos(a), s = sin(a), k = M.size(p);
    LOGS.forEach((l, i) => { for (let e = 0; e < 2; e++) { const q = on(l, e ? .96 : .42), o = i * 6 + e * 3; w[o] = p.cx + (c * q[0] + s * q[2]) * k; w[o + 1] = p.y + q[1] * k; w[o + 2] = p.cz + (c * q[2] - s * q[0]) * k; } }); return w; };
  /* a camp fire somebody laid: the same hearth, less than half as big */
  const CAMPS = new Map(), CS = .44, CH5 = .5, yawOf = (x, z) => (x * 3 + z) % 1 * 2;
  M.camp = (k, x, y, z) => { let w = CAMPS.get(k); if (w) return w; if (CAMPS.size > 400) CAMPS.clear(); w = new Float32Array(LOGS.length * 6); const a = yawOf(x, z), c = cos(a), s = sin(a); LOGS.forEach((l, i) => { for (let e = 0; e < 2; e++) { const q = on(l, e ? .96 : .42), o = i * 6 + e * 3; w[o] = x + .5 + (c * q[0] + s * q[2]) * CS; w[o + 1] = y + q[1] * CH5; w[o + 2] = z + .5 + (c * q[2] - s * q[0]) * CS; } }); CAMPS.set(k, w); return w; };
  M.logs = LOGS; IB82.M.fire16bed.stone16 = 20;

  /* ---------- what stops a body: the ring is a step (a hand and a half high), the logs that lean together are not ---------- */
  const RING = []; { let a = 0, i = 0; while (a < 6.1) { const w = .2 + hash81(i, 3, 91) * .16, da = w * 1.75 / .98; a += da / 2; RING.push({ k: 'box', s: [.34, .42, w * 1.8], p: [cos(a) * .98, .06, sin(a) * .98], r: [-a * 180 / PI, 0, 0] }); a += da / 2 + .03; i++; } }   /* the same stones as rock82hearth (055zzzzz8) */
  const COREWOOD = { k: 'rod', s: [.30, .62], p: [0, .31, 0] };
  /* nor does one of the island's own stones lie in the coals: whoever laid the fire moved it (asked by 000 meshChunk and by 055zzzzzzzzd) */
  const inFire = (x, z) => { for (const p of fires16()) if (hypot(p.cx - x, p.cz - z) < 1.7 * M.size(p)) return true; return false; };
  if (HH.herShore16 && HH.herShore16.swept) { const was = HH.herShore16.swept; HH.herShore16.swept = function (x, z) { return was.apply(this, arguments) || inFire(x, z); }; }
  M.shapes = (L, make, frame) => { for (const p of fires16()) { const F = frame(p), z = M.size(p); if (z < 1) { L.push(make({ k: 'rod', s: [.50, .42], p: [0, .03, 0] }, F)); L.push(make({ k: 'rod', s: [.16, .34], p: [0, .17, 0] }, F)); continue; } for (const s of RING) L.push(make(s, F)); L.push(make(COREWOOD, F)); } };
  if (HH.solid16 && HH.solid16.more) HH.solid16.more.push(M.shapes);

  /* ---------- the coals breathe ---------- */
  const NOW = []; let ver = -1, len = -1; function fires16() { if (ver === worldVer && len === props.length) return NOW; ver = worldVer; len = props.length; NOW.length = 0; HH.common16.list(); for (const p of props) if (IS(p) && p.t.parts.length) { NOW.push(p); if (p._sun16 === undefined) { p._sun16 = sunFrac(floor(p.cx), p.y + 2, floor(p.cz)); p._bl16 = 0; } } return NOW; }
  function draw() {
    const fx = bmOn ? bm.fx : camEx, fz = bmOn ? bm.fz : camEz, t = performance.now() / 1000, w = min(1, windNow()), rain = min(1, WX.r || 0); let n = 0;
    for (const p of fires16()) { const d = hypot(p.cx - fx, p.cz - fz); if (d > 60 || !frusSphere(p.cx, p.y + .5, p.cz, 1.6)) continue; n++; const z = M.size(p);
      if (z < 1) { ib82Add('rock82hearth', p.cx, p.y, p.cz, p.visualYaw1 ?? p.rot * PI / 2, z, z, z, 1, 1, 1, p._sun16, p._bl16); ib82Add('fire16bed', p.cx, p.y, p.cz, p.visualYaw1 ?? p.rot * PI / 2, z, z, z, 1, 1, 1, p._sun16, p._bl16); } if (!(p.t.emit > 0)) continue;
      const y = p.visualYaw1 ?? p.rot * PI / 2, f = (.86 + .16 * w) * (1 - .45 * rain); for (let v = 0; v < 2; v++) { const k = f * (1 + (.10 + .10 * w) * sin(t * (1.3 + v * .55) + v * 2.6 + p.cx) + .05 * sin(t * 5.3 + v)); ibAdd('fire16coal' + v, p.cx, p.y, p.cz, y, z, z, z, k, k * k, k * k, 1, 1, 1, 0); } }
    const cf = BID.campfire; if (cf) for (const i of FL16.O.cf) { if (world[i] !== cf) continue; const y = (i / (SX * SZ)) | 0, r = i - y * SX * SZ, z = (r / SX) | 0, x = r - z * SX, dx = x + .5 - fx, dz = z + .5 - fz; if (dx * dx + dz * dz > 3600 || !frusSphere(x + .5, y + .3, z + .5, 1)) continue; n++;
      const a = yawOf(x, z), lit = lights.has(i), sun = sunFrac(x, y + 1, z), bl = blight[i] / 10; ib82Add('rock82hearth', x + .5, y, z + .5, a, CS, CS, CS, 1, 1, 1, sun, bl); ib82Add('fire16bed', x + .5, y, z + .5, a, CS, CH5, CS, 1, 1, 1, sun, bl);
      if (lit) for (let v = 0; v < 2; v++) { const k = (.86 + .16 * w) * (1 - .45 * rain) * (1 + (.10 + .10 * w) * sin(t * (1.3 + v * .55) + v * 2.6 + x)); ibAdd('fire16coal' + v, x + .5, y, z + .5, a, CS, CH5, CS, k, k * k, k * k, 1, 1, 1, 0); } }
    M.drawn = n;
  }
  { const old = HH.common16.draw; HH.common16.draw = function () { const r = old.apply(this, arguments); try { draw(); } catch (e) { if (!M.err) M.err = String(e && e.stack || e).slice(0, 400); } return r; }; }

  /* ---------- the ground round it is trodden bare ---------- */
  M.tread = (put, cx, cz, r0, r1) => { for (let z = -r1; z <= r1; z += .5) for (let x = -r1; x <= r1; x += .5) { const r = hypot(x, z), a = Math.atan2(z, x), e = r1 * (.80 + .20 * vn82(cos(a) * 1.6 + cx, 3, sin(a) * 1.6 + cz)), v = r < r0 ? 1 : cl(1 - (r - r0) / (e - r0), 0, 1); if (v > 0) put(cx + x, cz + z, Math.round(250 * (r < r0 ? 1 : .30 + .62 * v) * (v < .12 ? v / .12 : 1)), false); } };
  { const W = HH.worn16; if (W) { const a = W.extra, b = W.extraMask;   /* 055zzy laid the desire lines in here before */
    W.extra = function (put) { if (a) a.apply(this, arguments); for (const p of props) if (IS(p) && p.t.parts.length) M.tread(put, p.cx, p.cz, 1.15, 2.7); };
    W.extraMask = function (D, N, R) { let any = b ? b.apply(this, arguments) : false; for (const p of props) { if (!IS(p) || !p.t.parts.length) continue; any = true; for (let z = -2.2; z <= 2.2; z += .4) for (let x = -2.2; x <= 2.2; x += .4) { if (x * x + z * z > 4.8) continue; const X = floor((p.cx + x) * R), Z = floor((p.cz + z) * R); if (X >= 0 && Z >= 0 && X < N && Z < N) D[X + Z * N] = 1; } } return any; }; } }
  return M;
})();
/* ===================== [FIRE IN THE WOOD 16] END ===================== */
