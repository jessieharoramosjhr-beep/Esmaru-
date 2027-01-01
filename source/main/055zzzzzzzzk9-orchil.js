/* ===================== [ORCHIL 16] BEGIN · owner claudeA · HH.orchil16 =====================
   Orchil, the lichen that ships came to these islands for, on the rock it grows on. Jessie, 31 Dec 2026: "I really want you to level up the realism in that area [...] Find what is holding it back and fix it immediately"; and "if it can, then add it" on
   what the plants are good for. Before, it was a smooth dark dome with a wreath of silver leaves, and when it was scraped off the whole rock was gone, and back after five days.

   Research: docs/research/ORCHIL.md, from 42 photographs of Roccella canariensis taken on these islands (to look at, never in the game) and what a search of papers and dictionaries says. [S] wiry forked strands, chestnut to violet grey, that hang like a
     beard from one point; on steep and overhanging sea rock, out of the sun, where the spray comes; the rock round it is crusted white, grey and yellow-green; it takes decades to grow to its size, so men went down the cliffs on ropes for it; gathered from the
     first years of the 1400s. [G] boulders as its rock, how many beards, two years until it can be scraped again, what a trader gives.

   rock     three boulders of broken basalt (055zzzzzzzzk4) that hang over on one side. They stay when the lichen is taken, they stop a body, and they are sunk as deep as the slope asks
   lichen   orch119 0 to 2: beards on the side that hangs over, which is turned to the sea and away from the sun. None while it is scraped off
   Frame rules: built once; the list of boulders is made when the island's plants are laid out; within 34 m only, one mesh each; nothing new per frame. Off: ?orchil=off. Test: tests/orchil.cjs */
HH.orchil16 = (() => {
  const O = { on: !/[?&]orchil=off\b/.test(location.search), err: null, list: [], drawn: 0, low: 0, days: 64 }, BS = HH.shoreBasalt16; if (!O.on || !BS || !BS.broken || typeof card16 !== 'function' || typeof GATHER119 === 'undefined') return O;
  const { sin, cos, max, min, floor, hypot, atan2, PI } = Math, bad = (w, e) => { O.err = O.err || w + ': ' + String(e && e.stack || e).slice(0, 300); };

  /* ---------- 1. the rock. Its +z side hangs over ---------- */
  const ROCK = [{ rx: .60, ry: .62, rz: .50, tilt: .34, seed: 211, yaw: .2 }, { rx: .72, ry: .52, rz: .52, tilt: .42, seed: 233, yaw: -.15 }, { rx: .52, ry: .74, rz: .48, tilt: .28, seed: 259, yaw: .1 }], UP = .30;
  const shape = (s, v, seg, ring) => { const R = ROCK[v], g0 = [.145, .132, .155][v]; BS.broken(s, { x: 0, y: UP, z: 0, rx: R.rx, ry: R.ry, rz: R.rz, yaw: R.yaw, tilt: R.tilt, seed: R.seed, seg, ring, cuts: 18, edge: 40, col: p => { const k = g0 * (.82 + .36 * vn82(p[0] * 1.9 + v * 7, p[1] * 1.9, p[2] * 1.9)) * (.62 + .38 * min(1, max(0, (p[1] + .1) * 2.4))); return [k * 1.02, k, k * .98]; } }); };
  for (let v = 0; v < 3; v++) { const n = 'orchrock16' + v; ib82Def(n, s => shape(s, v, 40, 26), { yaw: false }); IB82.M[n].stone16 = 25; }

  /* ---------- 2. the beards ---------- */
  const SKIN = [];
  const faces = v => { if (SKIN[v]) return SKIN[v]; const T = [], q = []; shape({ v: (x, y, z, a, b, c) => { q.push([x, y, z, a, b, c]); if (q.length === 3) { const n = nrm82([q[0][3] + q[1][3] + q[2][3], q[0][4] + q[1][4] + q[2][4], q[0][5] + q[1][5] + q[2][5]]), m = [0, 1, 2].map(i => (q[0][i] + q[1][i] + q[2][i]) / 3); if (n[2] > .12 && n[1] < .55 && m[1] > .12) T.push({ m, n }); q.length = 0; } } }, v, 24, 16); return SKIN[v] = T; };
  function beards(s, l, v) {
    const R = rng16(v * 31 + 7), T = faces(v), want = [30, 24, 15][l], at = []; if (!T.length) return;
    for (let i = 0; i < 1400 && at.length < want; i++) { const f = T[floor(R() * T.length)], thin = .06 + .10 * R() * R(); if (R() > .35 + .65 * f.n[2]) continue; if (at.some(q => hypot(q.m[0] - f.m[0], q.m[1] - f.m[1], q.m[2] - f.m[2]) < thin)) continue; at.push(f); }
    for (const f of at) { const H = (.11 + .13 * R() * R()) * [1, 1.15, 1.5][l], grey = R() < .36 ? .50 + .45 * R() : R() * .22, root = at16(f.m, f.n, -.012), m = [3, 2, 1][l], a0 = R() * PI;
      /* it leaves the rock, and its own weight takes it down */
      const up = nrm82([f.n[0] * .62 + (R() - .5) * .34, f.n[1] * .4 - .74, f.n[2] * .62 + (R() - .5) * .2]);
      for (let k = 0; k < m; k++) { const u = k ? nrm82([up[0] + (R() - .5) * .5, up[1] + (R() - .5) * .3, up[2] + .28 * R()]) : up; card16(s, 'orchil', root, u, side16(u, a0 + k * PI / m), H * (k ? .78 + .3 * R() : 1), { n: nrm82([f.n[0], f.n[1] + .25, f.n[2]]), nk: .62, s0: .34, s1: 1, dr: grey, seg: l ? 1 : 2, droop: .10, fold: .12 }); } }
  }
  for (let v = 0; v < 3; v++) ['', 'M', 'L'].forEach((suf, l) => { const M = IB82.M['orch119' + v + suf]; if (!M || !M.leaf16) return; M.yaw = false; M.b16 = M.build = s => { if (!leaf16Bake()) return; try { beards(s, l, v); } catch (e) { bad('beards', e); } leaf16Sort(M, s); }; if (M.buf) { gl.deleteBuffer(M.buf); M.buf = null; M.P = null; } });

  /* ---------- 3. where: the plan's own places, sunk into the slope and turned to the sea and out of the sun ---------- */
  const ground = (x, z) => { let y = null; try { y = terrainPoint111(x, z); } catch (_) {} return y == null ? NaN : y; };   /* NaN: a hole, such as a cave's mouth */
  function face(f) {   /* the sea wind comes from the north-east and the sun never stands in the north */
    let best = 0, bw = -9; for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, sx = sin(a), sz = cos(a); let sea = 0; for (const d of [5, 9, 14, 20]) { const x = floor(f.x + sx * d), z = floor(f.z + sz * d); if (x < 1 || z < 1 || x > SX - 2 || z > SZ - 2 || groundY(x, z) < SEA) sea++; } const w = sea * .22 + (sx * .45 - sz * .89) * .62; if (w > bw) { bw = w; best = a; } } return best + ((f.seed || 0) % 1 - .5) * .5; }
  /* On the lip of a cliff it would hang in the air: it goes into the slope, a hand at a time, until the ground holds its foot nearly all round. hold: how many of eight points round it lie over its underside */
  const LOW = 2.2, foot = v => .30 - ROCK[v].ry, sit = { y: 0, hold: 0 };
  function try1(x, z, f) { const r = .46 * f.s, y0 = ground(x, z); if (y0 !== y0) { sit.y = groundY(floor(x), floor(z)) + 1; sit.hold = 0; return sit; } let lo = y0, n = 0; for (let i = 0; i < 8; i++) { const g = ground(x + cos(i * PI / 4) * r, z + sin(i * PI / 4) * r); if (g < lo) lo = g; } const y = max(y0 - .42 * f.s, lo) + .03, b = y + foot(f.v || 0) * f.s + .05; for (let i = 0; i < 8; i++) if (ground(x + cos(i * PI / 4) * r, z + sin(i * PI / 4) * r) > b) n++; sit.y = y; sit.hold = y0 > b ? n : 0; return sit; }
  function seat(f) { let x = f.x, z = f.z, y = f.y, h = -1; for (let d = 0; d < 1.3 && h < 7; d += .2) for (let i = 0; i < (d ? 12 : 1) && h < 7; i++) { const X = f.x + cos(i * PI / 6) * d, Z = f.z + sin(i * PI / 6) * d, q = try1(X, Z, f); if (q.hold > h) { h = q.hold; x = X; z = Z; y = q.y; } } f.x = x; f.z = z; f.y = y; f.hold = h; }
  let seen = null; function lay(p) {
    if (p === seen) return; seen = p; O.list = p ? p.filter(f => f.kind === 'orchil') : []; let n = 0;
    for (const f of O.list) { if (f.o16) continue; f.o16 = 1; n++; f.edge16 = .75 * f.s; seat(f); f.rot = face(f); }
    /* it lives over the spray, never where the tide comes: barnacles sat above the beards of some (1 Jan 2027) */
    for (let i = p ? p.length - 1 : -1; i >= 0; i--) if (p[i].kind === 'orchil' && p[i].y < SEA + LOW) { p.splice(i, 1); O.low++; } O.list = p ? p.filter(f => f.kind === 'orchil') : [];
    if (n && HH.solid16 && HH.solid16.gather && HH.solid16.any) try { HH.solid16.gather(); } catch (e) { bad('gather', e); }
  }
  let busy = false; { const was = floraPlan119; floraPlan119 = function () { const p = was.apply(this, arguments); if (p !== seen && !busy) { busy = true; try { lay(p); } catch (e) { bad('lay', e); } busy = false; } return p; }; }
  { const was = plFloraDress; plFloraDress = function (f) { if (f && f.kind === 'orchil') return gone119(f) ? { hide: true } : null; return was.apply(this, arguments); }; }
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); O.drawn = 0; if (!IN.on && !CAS.on && IB.ext) for (const f of O.list) { const dx = f.x - camEx, dz = f.z - camEz; if (dx * dx + dz * dz > 60 * 60 || f.clear === false || !frusSphere(f.x, f.y + .3, f.z, 1.1)) continue; ibAdd('orchrock16' + (f.v || 0), f.x, f.y - .03, f.z, f.rot, f.s, f.s, f.s, 1, 1, 1, 1, 0, 1, 0); O.drawn++; } return r; }; }
  { const was = l116Casters; l116Casters = function (cx, cz) { let n = was.apply(this, arguments) || 0; if (!IN.on) for (const f of O.list) { const dx = f.x - cx, dz = f.z - cz; if (dx * dx + dz * dz > 20 * 20) continue; l116Add('orchrock16' + (f.v || 0), f.x, f.y - .03, f.z, f.rot, f.s, f.s, f.s); n++; } return n; }; }

  /* ---------- 4. it stops a body, and one can stand on it ---------- */
  const X = HH.solid16; if (X && X.more) { X.more.push((L, make) => { if (!O.list.length) floraPlan119();
    /* caves and houses change the ground after the plants were laid out; where a cave's mouth opened there is no rock any more */
    let off = 0; for (const f of O.list) if (try1(f.x, f.z, f).hold < 4) { seat(f); if (f.hold < 4) { f.off = 1; off++; } } if (off && off < O.list.length / 2 /* more than that: the ground is not built yet */) { for (let i = seen ? seen.length - 1 : -1; i >= 0; i--) if (seen[i].off) seen.splice(i, 1); O.list = O.list.filter(f => !f.off); } else if (off) for (const f of O.list) f.off = 0;
    for (const f of O.list) { if (cityPlant1205 && !cityPlant1205(f)) continue; const R = ROCK[f.v || 0], k = f.s * 1.58; L.push(make({ k: 'box', s: [R.rx * k, R.ry * k, R.rz * k], p: [f.x, f.y + UP * f.s, f.z], r: [(f.rot + R.yaw) * 180 / PI, R.tilt * 180 / PI, 0] }, null)); } }); if (X.gather && X.any) X.gather(); }

  /* ---------- 5. scraping it: only the lichen goes, and it is two years before there is enough again ---------- */
  Object.assign(GATHER119.orchil, { days: O.days, msg: 'Brown beards off the side of the rock that the sun never sees. Steeped for weeks they give a purple that ships come here for. It takes years to grow back.', col: [.42, .28, .2] });
  ITEMS.orchil119.desc = 'The lichen the dyers of Seville and Genoa pay for. Steeped for weeks in stale water it turns from brown to purple.';
  { const was = gather119; gather119 = function (g) { g = g || F119.near; const r = was.apply(this, arguments); if (r && g && g.kind === 'orchil' && HH.plantUses16 && HH.plantUses16.on) HH.plantUses16.pick = { t: 0, dur: 1.5, high: false }; return r; }; }
  return O;
})();
/* ===================== [ORCHIL 16] END ===================== */
