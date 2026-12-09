/* ===================== [ROCK CRABS v1.12] =====================
   The red rock crab of the Canaries, Grapsus adscensionis (cangrejo moro), after the reference photographs:
   - the shell: a flat carapace, a rounded square a little wider than long, its front turned down between the eyes. On an
     adult it is navy black crossed by fine wavy pale lines (blue-white on most, olive on some), red-purple at the front
     and round the eyes, red-brown at the back edge; the underside dull pink;
   - eight walking legs, long and flattened (broad seen from above), each in five pieces jointed at narrow joints: the basis
     under the shell's edge, the merus rising out and up, the knee standing highest, the carpus and propodus coming down
     and the pointed dactyl set on the rock. Crimson on the adult with fine pale speckles on top, dark at the joints and
     orange at the tips;
   - two small claws held in front of the mouth, red and speckled, the fingers pale at the tips; the eyes on short stalks
     at the front corners, raised when it is alarmed;
   - the young are black all over, legs too, and hard to see on basalt; the colour comes in as they grow. Most crabs on
     a shore are young; a full-grown one is about 7 cm across the shell, a small one 2 cm.
   Every foot stands on the drawn ground (the island's smoothed ground, the sea caves' rock surface): a planted foot stays
   where it is until it steps, and the body sits over the ground at its own height, tilted to it, with its shadow.
   Movement: sideways, the legs in two alternating sets of four (a little staggered), quick; a burst of a fraction of a
   second, a dead stop, another burst, away from you and towards the sea; left alone, it scrapes the film of algae off
   the rock with its claws, one then the other, and now and then shuffles a few steps along the rock.
   The sea's own crabs ([SEA v119] and the caves' crabs from 054k) are taken over and drawn here; nothing is saved. */
const RK112 = { prog: null, sprog: null, vb: null, ib: null, sb: null, T: null, F: null, max: 10, drawn: 0, err: '', live: 0 };
function rkErr112(w, e) { RK112.err = w + ': ' + ((e && e.message) || e); try { logErr(RK112.err, 'crabs112'); } catch (_) {} }
const RK_ST112 = 12, RK_NU112 = 24, RK_PH112 = [0, .55, .9, 1.17, 1.38, Math.PI / 2, Math.PI - 1.38, Math.PI - 1.17, Math.PI - .9, Math.PI - .55, Math.PI];
const rkSS112 = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rkN112 = v => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const rkX112 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rkD112 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const rkRot112 = (v, k, a) => { const c = Math.cos(a), s = Math.sin(a), kv = rkX112(k, v), d = rkD112(k, v) * (1 - c); return [v[0] * c + kv[0] * s + k[0] * d, v[1] * c + kv[1] * s + k[1] * d, v[2] * c + kv[2] * s + k[2] * d]; };

/* ---------- the shell: a superellipsoid at unit width, flat on top, the front turned down ---------- */
function rkShell112(th, ph) { const sg = v => v < 0 ? -1 : 1, pw = (v, e) => sg(v) * Math.pow(Math.abs(v), e), c = Math.cos(th), s = Math.sin(th);
  let x = .5 * pw(c, 2 / 3.2), z = .44 * pw(s, 2 / 3.2); const zt = z / .44; x *= 1 - .12 * Math.max(0, -zt) * Math.max(0, -zt);
  if (zt > .55) z -= .03 * rkSS112(.55, 1, zt) * (1 - Math.abs(x) * 1.2); /* the front between the eyes is straighter */
  const top = ph <= Math.PI / 2 + 1e-6, sp = Math.max(0, Math.sin(ph)), cp = Math.cos(ph), rho = Math.pow(sp, top ? 2 / 3.4 : 2 / 3.4);
  const y = top ? .105 * Math.pow(Math.max(0, cp), 2 / 3.4) * (1 - .4 * rkSS112(.5, 1, zt)) : -.11 * Math.pow(Math.max(0, -cp), 2 / 3.4);
  return [x * rho, y, z * rho]; }
const rkHW112 = z => { const t = Math.min(1, Math.abs(z / .44)); return .5 * Math.pow(1 - Math.pow(t, 3.2), 1 / 3.2) * (1 - .12 * Math.max(0, -z / .44) * Math.max(0, -z / .44)); };

/* the walking legs at unit shell width: where each meets the body, which way it points at rest, its pieces' lengths,
   and how far out its foot stands. Legs 2 and 3 are the longest */
const RK_LEG112 = [
  { z: .2, az: .9, Lm: .38, Lc: .16, Lp: .27, Ld: .18, r0: .66, sc: .95 },
  { z: .05, az: .33, Lm: .45, Lc: .19, Lp: .31, Ld: .2, r0: .76, sc: 1 },
  { z: -.1, az: -.22, Lm: .45, Lc: .19, Lp: .31, Ld: .2, r0: .74, sc: 1 },
  { z: -.24, az: -.85, Lm: .38, Lc: .15, Lp: .25, Ld: .17, r0: .62, sc: .92 }];
const RK_DACT112 = 1.13; /* the dactyl points down and a little out (about 65 degrees below level) */
const RK_BEND112 = 2.7;  /* the angle at the carpus-propodus joint */

function rkTopo112() { if (RK112.T) return RK112.T; const I = []; let nv = 0;
  const grid = (rows, cols) => { const o = nv; for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols; c++) { const a = o + r * cols + c, b = o + r * cols + (c + 1) % cols, d = a + cols, e = b + cols; I.push(a, d, b, b, d, e); } nv += rows * cols; return o; };
  const T = { body: grid(RK_PH112.length, RK_NU112), legs: [], claws: [], eyes: [] };
  for (let l = 0; l < 8; l++) T.legs.push(grid(12, 6));
  for (let k = 0; k < 2; k++) T.claws.push({ arm: grid(10, 6), f1: grid(4, 5), f2: grid(4, 5) });
  for (let k = 0; k < 2; k++) T.eyes.push(grid(10, 6));
  T.nv = nv; T.ni = I.length; T.I = I;
  /* the shell's points and normals once, at unit width */
  const NP = RK_PH112.length, cp = new Float32Array(NP * RK_NU112 * 3), cn = new Float32Array(NP * RK_NU112 * 3), e = 1e-3;
  for (let r = 0; r < NP; r++) for (let c = 0; c < RK_NU112; c++) { const th = c / RK_NU112 * 6.2832, ph = RK_PH112[r], p = rkShell112(th, ph), i = (r * RK_NU112 + c) * 3;
    let n; if (r === 0) n = [0, 1, 0]; else if (r === NP - 1) n = [0, -1, 0]; else {
      const a = rkShell112(th + e, ph), b = rkShell112(th - e, ph), d = rkShell112(th, Math.min(Math.PI, ph + e)), f = rkShell112(th, Math.max(0, ph - e));
      n = rkN112(rkX112([d[0] - f[0], d[1] - f[1], d[2] - f[2]], [a[0] - b[0], a[1] - b[1], a[2] - b[2]])); if (rkD112(n, [p[0], p[1] - (ph < 1.57 ? .02 : -.02), p[2]]) < 0) n = [-n[0], -n[1], -n[2]]; }
    cp[i] = p[0]; cp[i + 1] = p[1]; cp[i + 2] = p[2]; cn[i] = n[0]; cn[i + 1] = n[1]; cn[i + 2] = n[2]; }
  T.cp = cp; T.cn = cn; RK112.T = T; return T; }

/* ---------- the ground the feet stand on ---------- */
function rkSurf112() { try { return typeof tideSurf1125 === 'function' ? tideSurf1125() : SEA + .88; } catch (_) { return SEA + .88; } }
function rkGround112(x, z, y) {
  if (typeof scGround112 === 'function') { const c = scGround112(x, z, y); if (c !== null) return c; }
  const X = Math.floor(x), Z = Math.floor(z); if (X < 0 || Z < 0 || X >= SX || Z >= SZ) return null;
  const masked = typeof SC112 !== 'undefined' && SC112.mask && SC112.mask[X + Z * SX];
  if (!masked) { try { const t = terrainPoint111(x, z); if (t !== null && Number.isFinite(t) && Math.abs(t - y) < 1.6) return t; } catch (_) {} }
  return sea119Bed(x, z); }

/* ---------- a crab's own numbers ---------- */
function rkInit112(a) { let sd = (sea119Hash(a.x * 31, a.z * 17, 913) * 4294967296) >>> 0; const R = () => { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
  const r = R(), age = a.red ? .8 + .2 * R() : r < .55 ? .08 + .3 * R() : r < .78 ? .4 + .3 * R() : .72 + .28 * R();
  const k = { age, W: .016 + .058 * Math.pow(age, .9), seed: Math.floor(R() * 64), R, st: 'feed', tS: 0, tN: 1 + R() * 5, yaw: a.yaw || R() * 6.28, w: 0, vx: 0, vz: 0, vdx: 0, vdz: 0,
    hb: .12, hbT: .12, eye: 0, ph: R(), f: 0, beta: .6, cl: R(), home: [a.x, a.z], gn: [0, 1, 0], feet: [], sky: 1, sun: 1, lt: -9, lp: null, run: 0, fid: 0 };
  a.rk = k; a.y = rkGround112(a.x, a.z, a.y); if (a.y === null) a.y = sea119Bed(a.x, a.z); rkFrame112(a, k, 0);
  for (let l = 0; l < 8; l++) { const side = l < 4 ? 1 : -1, i = l % 4, grpA = (side < 0) === (i % 2 === 0); k.feet.push({ side, i, off: (grpA ? 0 : .5) + .05 * i, sw: 0, q: 0, fq: 4, lift: .2, p: rkPred112(a, k, l, 0), from: null, to: null, d: null }); }
  return k; }
/* the body's frame on the ground: yaw, then tilted to the ground's slope under it */
function rkFrame112(a, k, dt) { const W = k.W, c = Math.cos(k.yaw), s = Math.sin(k.yaw), Xh = [c, 0, -s], Zh = [s, 0, c], y0 = a.y;
  const g = (ox, oz) => { const v = rkGround112(a.x + ox, a.z + oz, y0); return v === null ? y0 : v; }, d = .55 * W;
  const dX = g(Xh[0] * d, Xh[2] * d) - g(-Xh[0] * d, -Xh[2] * d), dZ = g(Zh[0] * d, Zh[2] * d) - g(-Zh[0] * d, -Zh[2] * d);
  const cl = v => Math.max(-.7 * 2 * d, Math.min(.7 * 2 * d, v)), n = rkN112(rkX112([Zh[0] * 2 * d, cl(dZ), Zh[2] * 2 * d], [Xh[0] * 2 * d, cl(dX), Xh[2] * 2 * d]));
  const kk = dt > 0 ? Math.min(1, dt * 12) : 1; k.gn = rkN112([k.gn[0] + (n[0] - k.gn[0]) * kk, k.gn[1] + (n[1] - k.gn[1]) * kk, k.gn[2] + (n[2] - k.gn[2]) * kk]);
  const Y = k.gn, Z = rkN112([Zh[0] - Y[0] * rkD112(Zh, Y), Zh[1] - Y[1] * rkD112(Zh, Y), Zh[2] - Y[2] * rkD112(Zh, Y)]), X = rkX112(Y, Z);
  const bob = k.run > .1 ? .015 * Math.sin(k.ph * 12.566) : 0, h = (k.hb + bob) * W;
  k.X = X; k.Y = Y; k.Z = Z; k.O = [a.x + Y[0] * h, a.y + Y[1] * h, a.z + Y[2] * h]; }
/* a leg's foot at rest (in the body's level frame), at a time tau ahead on the present motion, set on the ground */
function rkPred112(a, k, l, tau) { const L = RK_LEG112[l % 4], side = l < 4 ? 1 : -1, W = k.W, yaw = k.yaw + k.w * tau, c = Math.cos(yaw), s = Math.sin(yaw);
  const hw = rkHW112(L.z), bx = side * (hw + .03) + side * Math.cos(L.az) * L.r0, bz = L.z + .04 * Math.sin(L.az) + Math.sin(L.az) * L.r0;
  const x = a.x + k.vx * tau + (c * bx + s * bz) * W, z = a.z + k.vz * tau + (-s * bx + c * bz) * W; let y = rkGround112(x, z, a.y); if (y === null) y = a.y; return [x, y, z]; }

/* ---------- what it does ---------- */
function rkMind112(a, k, dt, px, py, pz, ps) { const R = k.R, d = Math.hypot(a.x - px, a.z - pz), near = Math.abs(py - a.y) < 2.6, age = k.age;
  const FID = (.9 + 1.6 * age) * (1 + Math.min(ps, 6) / 6 * .6), vwalk = .05 + .09 * age, vrun = (.45 + .6 * age) * (.85 + .3 * (k.seed % 7) / 7);
  k.tS += dt; const go = (st, tN) => { k.st = st; k.tS = 0; k.tN = tN; };
  if (k.st === 'feed' || k.st === 'wander') {
    if (near && d < FID * 1.5) { go('alert', .2 + R() * .6); k.vdx = k.vdz = 0; }
    else if (k.st === 'feed') { k.vdx = k.vdz = 0; k.hbT = .11; if (k.tS > k.tN) { const an = R() * 6.28, rr = .2 + R() * .9; k.tgt = [k.home[0] + Math.cos(an) * rr, k.home[1] + Math.sin(an) * rr]; go('wander', 6); } }
    else { k.hbT = .2; const dx = k.tgt[0] - a.x, dz = k.tgt[1] - a.z, l = Math.hypot(dx, dz); if (l < .04 || k.tS > k.tN || k.blocked > 3) { k.blocked = 0; k.vdx = k.vdz = 0; go('feed', 3 + R() * 9); } else { k.vdx = dx / l * vwalk; k.vdz = dz / l * vwalk; } } }
  else if (k.st === 'alert') { k.vdx = k.vdz = 0; k.hbT = .27;
    if (near && (d < FID || k.tS > k.tN && d < FID * 1.2)) rkBurst112(a, k, px, pz, vrun);
    else if ((!near || d > FID * 1.9) && k.tS > 2.5) go('feed', 2 + R() * 6); }
  else if (k.st === 'flee') { k.hbT = .27; if (k.tS > k.tN || k.blocked > 1) { k.blocked = 0; k.vdx = k.vdz = 0; go('freeze', .15 + R() * .65); } }
  else if (k.st === 'freeze') { k.vdx = k.vdz = 0; k.hbT = .22;
    if (near && (d < FID * 1.35 && k.tS > k.tN || d < .5)) rkBurst112(a, k, px, pz, vrun); else if (k.tS > k.tN) { go('alert', 1 + R() * 1.5); k.home = [a.x, a.z]; } }
  k.eyeT = k.st === 'feed' || k.st === 'wander' ? 0 : 1; }
/* a burst: away from you, towards lower ground and the sea where it can, along ground it can run on */
function rkBurst112(a, k, px, pz, vrun) { const R = k.R; let bx = a.x - px, bz = a.z - pz; const bl = Math.hypot(bx, bz) || 1; bx /= bl; bz /= bl; let best = null;
  const surf = rkSurf112();
  for (const an of [0, .45, -.45, .9, -.9, 1.4, -1.4, 1.9, -1.9]) { const dx = bx * Math.cos(an) - bz * Math.sin(an), dz = bx * Math.sin(an) + bz * Math.cos(an); let ok = true, y = a.y, drop = 0;
    for (let s = 1; s <= 4 && ok; s++) { const x = a.x + dx * .15 * s, z = a.z + dz * .15 * s, g = rkGround112(x, z, y); if (g === null || Math.abs(g - y) > .22 || g < surf - .12) ok = false; else { drop += y - g; y = g; } }
    if (!ok) continue; const lat = Math.abs(dx * k.X[0] + dz * k.X[2]), sc = Math.cos(an) + .4 * Math.max(-.5, Math.min(.5, drop * 3)) + .25 * lat + (R() - .5) * .3; if (!best || sc > best.sc) best = { sc, dx, dz }; }
  if (!best) { k.st = 'freeze'; k.tS = 0; k.tN = .3 + R() * .5; return; }
  k.st = 'flee'; k.tS = 0; k.tN = .22 + R() * .5; k.vdx = best.dx * vrun; k.vdz = best.dz * vrun; }
/* the body: quick to start and quicker to stop; sideways, turning its side to the way it goes */
function rkMove112(a, k, dt) { const surf = rkSurf112();
  const dvx = k.vdx - k.vx, dvz = k.vdz - k.vz, dl = Math.hypot(dvx, dvz), stop = Math.hypot(k.vdx, k.vdz) < Math.hypot(k.vx, k.vz), am = (stop ? 18 : 11) * dt;
  if (dl > am) { k.vx += dvx / dl * am; k.vz += dvz / dl * am; } else { k.vx = k.vdx; k.vz = k.vdz; }
  const sp = Math.hypot(k.vx, k.vz);
  if (sp > 1e-4) { const nx = a.x + k.vx * dt, nz = a.z + k.vz * dt, ny = rkGround112(nx, nz, a.y), st = sp * dt;
    if (ny === null || Math.abs(ny - a.y) > st * 1.3 + .02 || ny < surf - .14) { k.vx = k.vz = 0; k.blocked = (k.blocked || 0) + 1; } else { a.x = nx; a.z = nz; a.y = ny; } }
  let w = 0; if (sp > .03) { const y0 = Math.atan2(-k.vz, k.vx); let best = 0; for (const y of [y0, y0 + Math.PI]) { let dd = y - k.yaw; while (dd > Math.PI) dd -= 6.2832; while (dd < -Math.PI) dd += 6.2832; if (best === 0 || Math.abs(dd) < Math.abs(best)) best = dd || 1e-9; }
    const mx = 9 * dt, step = Math.max(-mx, Math.min(mx, best)); k.yaw += step; w = step / Math.max(dt, 1e-4); }
  k.w = w; k.run = Math.min(1, sp / ((.45 + .6 * k.age) * .7));
  k.hb += (k.hbT + .05 * k.run - k.hb) * Math.min(1, dt * 10); k.eye += ((k.eyeT || 0) - k.eye) * Math.min(1, dt * 8);
  rkFrame112(a, k, dt); }
/* the legs: two alternating sets of four, each foot planted until it steps; a step lifts it and sets it down where the
   body will be half a stance later. Standing, a foot left far behind takes a small step on its own */
function rkLegs112(a, k, dt) { const W = k.W, sp = Math.hypot(k.vx, k.vz), need = sp + Math.abs(k.w) * .8 * W;
  k.beta = .62 - .12 * k.run; const f = need > .02 ? Math.min(11, Math.max(2.2, need * k.beta / (.4 * W))) : 0; k.f = f;
  if (f > 0) k.ph += f * dt;
  const grp = [0, 0]; for (const L of k.feet) if (L.sw) grp[(L.off % 1) < .25 ? 0 : 1]++;
  for (let l = 0; l < 8; l++) { const L = k.feet[l], g = (L.off % 1) < .25 ? 0 : 1;
    if (f > 0) { const ph = (k.ph + L.off) % 1, sw = ph >= k.beta;
      if (sw && !L.sw) { L.sw = 1; L.from = L.p.slice(); L.lift = (.2 + .12 * k.run) * W; L.to = rkPred112(a, k, l, ((1 - k.beta) + k.beta / 2) / f); }
      if (!sw && L.sw) { L.sw = 0; L.p = L.to.slice(); }
      L.q = sw ? (ph - k.beta) / (1 - k.beta) : 0; L.fq = f / (1 - k.beta); }
    else if (L.sw) { L.q += dt * L.fq; if (L.q >= 1) { L.sw = 0; L.q = 0; L.p = L.to.slice(); } }
    else if (!grp[g]) { const N = rkPred112(a, k, l, 0); if (Math.hypot(N[0] - L.p[0], N[2] - L.p[2]) > .28 * W || Math.abs(N[1] - L.p[1]) > .3 * W) { L.sw = 1; L.q = 0; L.fq = 5; L.lift = .15 * W; L.from = L.p.slice(); L.to = N; grp[g]++; } }
    if (L.sw) { const q = Math.min(1, L.q), s = q * q * (3 - 2 * q), h = L.lift * Math.sin(Math.PI * q), Y = k.Y;
      L.d = [L.from[0] + (L.to[0] - L.from[0]) * s + Y[0] * h, L.from[1] + (L.to[1] - L.from[1]) * s + Y[1] * h, L.from[2] + (L.to[2] - L.from[2]) * s + Y[2] * h]; }
    else L.d = L.p; }
  if (k.st === 'feed') k.cl += dt * 1.3; }
/* after being out of range, or set down: the feet go straight to their places */
function rkSettle112(a, k) { k.vx = k.vz = 0; rkFrame112(a, k, 0); for (let l = 0; l < 8; l++) { const L = k.feet[l]; L.sw = 0; L.p = rkPred112(a, k, l, 0); L.d = L.p; } }

/* how much sky and sun a crab gets: a few rays through the island's blocks (the caves are cut in them), now and then */
const RK_SKY112 = (() => { const out = []; for (let i = 0; i < 12; i++) { const a = i * 2.39996, r = Math.sqrt((i + .5) / 12), y = Math.sqrt(1 - r * r); out.push([Math.cos(a) * r, y, Math.sin(a) * r]); } return out; })();
function rkLight112(a, k, s) { const now = performance.now() / 1000; if (now - k.lt < .4 && k.lp && Math.hypot(a.x - k.lp[0], a.z - k.lp[1]) < .2) return; k.lt = now; k.lp = [a.x, a.z];
  const solid = b => (typeof TC_GROUND112 !== 'undefined' ? TC_GROUND112.has(b) : b && b !== WATER && b !== LEAVES) || b === LOG, x0 = a.x, y0 = a.y + .08, z0 = a.z;
  const ray = (d, far, st) => { let v = 1; for (let t = st; t < far; t += st) { const X = Math.floor(x0 + d[0] * t), Y = Math.floor(y0 + d[1] * t), Z = Math.floor(z0 + d[2] * t); if (X < 0 || Z < 0 || X >= SX || Z >= SZ || Y < 0 || Y >= SY) break; const b = world[IDX(X, Y, Z)]; if (solid(b)) return 0; if (b === LEAVES) { v *= .6; if (v < .2) return 0; } } return v; };
  let sv = 0, sw = 0; for (const d of RK_SKY112) { sv += ray(d, 10, .4) * d[1]; sw += d[1]; } k.sky = Math.max(.08, sv / sw);
  k.sun = s[1] > 0 ? ray(s, 34, .3) : 0; }

/* ---------- the drawing ---------- */
function rkProg112() { if (RK112.prog) return RK112.prog;
  RK112.prog = mkProg(`attribute vec3 aPos,aNor;attribute vec4 aA;attribute vec2 aL;uniform mat4 uVP;uniform vec3 uCam;varying vec3 vP,vN;varying vec4 vA;varying vec2 vL;varying float vD;
void main(){vP=aPos;vN=aNor;vA=aA;vL=aL;vD=length(aPos-uCam);gl_Position=uVP*vec4(aPos,1.);}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 uSkyCol,uCam,uSun;uniform float uSkyLevel,uAmb,uSunW,uExp,uSea;varying vec3 vP,vN;varying vec4 vA;varying vec2 vL;varying float vD;${FOGF}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 n=normalize(vN),V=normalize(uCam-vP);if(dot(n,V)<0.)n=-n;
 float pt=vA.x,pid=floor(pt+.002),pf=pt-pid,u=vA.y,v=vA.z,si=floor(vA.w*.5),ag=vA.w-si*2.,sd=fract(si*.6180339);
 float ad=smoothstep(.35,.85,ag);vec3 c;float gl=.5;
 if(pid<.5){vec2 q=vec2(u,v);
  float ph=(v+.55*u*u-.1*u*u*u*u)*96.+3.2*vn(q*5.+sd*17.)+sd*6.;
  float ln=smoothstep(.45,.95,sin(ph))*(.55+.45*smoothstep(.2,.6,vn(q*vec2(9.,22.)+sd*9.)));ln=mix(.22,ln,1.-smoothstep(1.2,4.,vD));
  vec3 dk=mix(vec3(.028,.03,.034),vec3(.03,.045,.1),ad);
  vec3 pl=mix(vec3(.075,.08,.085),mix(vec3(.5,.57,.68),vec3(.55,.54,.36),step(.62,sd)),ad);
  c=mix(dk,pl,ln*(.3+.7*ad));
  float fr=clamp(smoothstep(.26,.42,v)+smoothstep(.36,.47,abs(u))*smoothstep(.05,.3,v),0.,1.);
  c=mix(c,vec3(.32,.06,.11),fr*ad*.7);
  float rm=smoothstep(.3,.44,length(vec2(u*.88,v*1.05)))*smoothstep(.0,-.2,v);
  c=mix(c,vec3(.26,.07,.06)*mix(.3,1.,ad),rm*.55);gl=.75;}
 else if(pid<1.5){c=mix(vec3(.05,.05,.055),vec3(.46,.26,.26),ad)*(.85+.3*vn(vec2(u,v)*30.));gl=.35;}
 else if(pid<3.5){float jt=pid<2.5?clamp(pf*2.,0.,1.):0.,tp=pid>2.5?clamp((pf-.5)*2.04,0.,1.):0.;
  vec3 b=mix(vec3(.035,.035,.04),vec3(.42,.03,.06),ad);
  float spk=step(.82,vn(vec2(u*120.,v*20.)+sd*11.))*smoothstep(-.2,.5,n.y)*(1.-smoothstep(1.5,5.,vD));
  b=mix(b,mix(vec3(.12,.12,.13),vec3(.8,.62,.62),ad),spk*.6+.06*ad*smoothstep(1.5,5.,vD));b*=1.-.4*jt;
  b=mix(b,mix(vec3(.06,.05,.04),vec3(.92,.45,.1),ad),smoothstep(.1,.8,tp));c=b;gl=.55;}
 else if(pid<5.5){float tp=pid>4.5?clamp(pf*2.04,0.,1.):0.,jt=pid<4.5?clamp(pf*2.,0.,1.):0.;
  vec3 b=mix(vec3(.04,.04,.045),vec3(.5,.05,.07),ad);
  float spk=step(.72,vn(vec2(u*60.,v*14.)+sd*7.));b=mix(b,mix(vec3(.12),vec3(.86,.7,.66),ad),spk*.7);
  b*=1.-.5*jt;b=mix(b,mix(vec3(.1,.09,.08),vec3(.95,.75,.5),ad),smoothstep(.3,1.,tp));c=b;gl=.6;}
 else if(pid<6.5){c=mix(vec3(.05),vec3(.4,.06,.08),ad);gl=.5;}
 else{c=vec3(.02,.018,.016);gl=1.4;}
 vec3 sky=max(uSkyCol*uSkyLevel,vec3(.8,.88,1.)*uAmb);float sv=vL.x,su=vL.y*uSunW;
 float ao=.62+.38*clamp(n.y*.6+.55,0.,1.);
 vec3 E=sky*(sv*(.42+.38*(.5+.5*n.y))+.05)*ao;
 float ndl=max(dot(n,uSun),0.);E+=vec3(1.,.93,.8)*uSkyLevel*ndl*.95*su;
 E+=sky*sv*.12*clamp(-n.y,0.,1.)*vec3(.9,.8,.7);
 vec3 col=c*E;vec3 H=normalize(V+uSun);float fr=.04+.96*pow(1.-max(dot(n,V),0.),5.);
 col+=vec3(1.,.96,.9)*pow(max(dot(n,H),0.),70.)*ndl*su*uSkyLevel*1.6*gl*(.25+.75*fr);
 col+=sky*sv*fr*.22*gl;
 float dw=uSea-vP.y;if(dw>0.){col*=exp(-vec3(.5,.12,.08)*dw*1.2);col+=vec3(.02,.06,.07)*sky*min(dw,1.);}
 gl_FragColor=vec4(post(col*uExp,vD),1.);}`);
  return RK112.prog; }
function rkShadowProg112() { if (RK112.sprog) return RK112.sprog;
  RK112.sprog = mkProg(`attribute vec3 aPos,aQ;uniform mat4 uVP;varying vec3 vQ;void main(){vQ=aQ;gl_Position=uVP*vec4(aPos,1.);}`,
`precision mediump float;varying vec3 vQ;void main(){float r=dot(vQ.xy,vQ.xy);float a=vQ.z*(1.-smoothstep(.15,1.,r));if(a<.003)discard;gl_FragColor=vec4(0.,0.,0.,a);}`);
  return RK112.sprog; }

/* one ring of a tube: m points round c on the ellipse (ax*ra, ay*rb), normals tilted towards t by tl */
function rkRing112(F, i, c, ax, ay, t, ra, rb, tl, m, part, u, w, sky, sun) { const ct = Math.cos(tl), st = Math.sin(tl), ia = 1 / Math.max(ra, 1e-5), ib = 1 / Math.max(rb, 1e-5);
  for (let k = 0; k < m; k++) { const an = k / m * 6.2832, ca = Math.cos(an), sa = Math.sin(an), o = (i + k) * RK_ST112;
    F[o] = c[0] + ax[0] * ca * ra + ay[0] * sa * rb; F[o + 1] = c[1] + ax[1] * ca * ra + ay[1] * sa * rb; F[o + 2] = c[2] + ax[2] * ca * ra + ay[2] * sa * rb;
    let nx = ax[0] * ca * ia + ay[0] * sa * ib, ny = ax[1] * ca * ia + ay[1] * sa * ib, nz = ax[2] * ca * ia + ay[2] * sa * ib; const l = Math.hypot(nx, ny, nz) || 1;
    nx = nx / l * ct + t[0] * st; ny = ny / l * ct + t[1] * st; nz = nz / l * ct + t[2] * st;
    F[o + 3] = nx; F[o + 4] = ny; F[o + 5] = nz; F[o + 6] = part; F[o + 7] = u; F[o + 8] = k / m; F[o + 9] = w; F[o + 10] = sky; F[o + 11] = sun; } }
/* a tube through points [p, ra, rb, part, tilt]; U is the up its cross-sections keep to; u runs along it */
function rkTube112(F, i0, pts, m, U, W, w, sky, sun) { let u = 0;
  for (let k = 0; k < pts.length; k++) { const p = pts[k][0], a = pts[Math.max(0, k - 1)][0], b = pts[Math.min(pts.length - 1, k + 1)][0];
    const t = rkN112([b[0] - a[0], b[1] - a[1], b[2] - a[2]]); if (k) u += Math.hypot(p[0] - pts[k - 1][0][0], p[1] - pts[k - 1][0][1], p[2] - pts[k - 1][0][2]) / W;
    const d = rkD112(U, t); let ay = [U[0] - t[0] * d, U[1] - t[1] * d, U[2] - t[2] * d]; if (Math.hypot(ay[0], ay[1], ay[2]) < 1e-4) ay = Math.abs(t[0]) < .9 ? [1, 0, 0] : [0, 0, 1]; ay = rkN112(ay); const ax = rkX112(ay, t);
    rkRing112(F, i0 + k * m, p, ax, ay, t, pts[k][1] * W, pts[k][2] * W, pts[k][4] || 0, m, pts[k][3], u, w, sky, sun); } }

/* the whole crab, posed, into F from vertex o */
function rkPose112(F, o, a, k, T) { const W = k.W, X = k.X, Y = k.Y, Z = k.Z, O = k.O, w = k.age + 2 * k.seed, sky = k.sky, sun = k.sun;
  const L2W = p => [O[0] + (X[0] * p[0] + Y[0] * p[1] + Z[0] * p[2]) * W, O[1] + (X[1] * p[0] + Y[1] * p[1] + Z[1] * p[2]) * W, O[2] + (X[2] * p[0] + Y[2] * p[1] + Z[2] * p[2]) * W];
  const D2W = d => [X[0] * d[0] + Y[0] * d[1] + Z[0] * d[2], X[1] * d[0] + Y[1] * d[1] + Z[1] * d[2], X[2] * d[0] + Y[2] * d[1] + Z[2] * d[2]];
  /* the shell */
  const NP = RK_PH112.length, cp = T.cp, cn = T.cn;
  for (let r = 0; r < NP; r++) for (let c = 0; c < RK_NU112; c++) { const j = (r * RK_NU112 + c), s = j * 3, q = (o + T.body + j) * RK_ST112, lp = [cp[s], cp[s + 1], cp[s + 2]], p = L2W(lp), n = D2W([cn[s], cn[s + 1], cn[s + 2]]);
    F[q] = p[0]; F[q + 1] = p[1]; F[q + 2] = p[2]; F[q + 3] = n[0]; F[q + 4] = n[1]; F[q + 5] = n[2]; F[q + 6] = r <= 5 ? 0 : 1; F[q + 7] = lp[0]; F[q + 8] = lp[2]; F[q + 9] = w; F[q + 10] = sky; F[q + 11] = sun; }
  /* the legs: each solved in its own upright plane through the hip and the foot */
  for (let l = 0; l < 8; l++) { const Lg = RK_LEG112[l % 4], side = l < 4 ? 1 : -1, sc = Lg.sc, hw = rkHW112(Lg.z), Fw = k.feet[l].d;
    const C = L2W([side * hw * .74, -.06, Lg.z]), B = L2W([side * (hw + .03), -.035, Lg.z + .04 * Math.sin(Lg.az)]);
    const h = [Fw[0] - B[0], Fw[1] - B[1], Fw[2] - B[2]], dy = rkD112(h, Y); let hr = [h[0] - Y[0] * dy, h[1] - Y[1] * dy, h[2] - Y[2] * dy], r = Math.hypot(hr[0], hr[1], hr[2]);
    const er = r > 1e-5 ? [hr[0] / r, hr[1] / r, hr[2] / r] : D2W([side * Math.cos(Lg.az), 0, Math.sin(Lg.az)]);
    const Lm = Lg.Lm * W, Lc = Lg.Lc * W, Lp = Lg.Lp * W, Ld = Lg.Ld * W, L2 = Math.sqrt(Lc * Lc + Lp * Lp - 2 * Lc * Lp * Math.cos(RK_BEND112));
    let Dr = r - Ld * Math.cos(RK_DACT112), Dy = dy + Ld * Math.sin(RK_DACT112), dd = Math.hypot(Dr, Dy); const dmax = (Lm + L2) * .995, dmin = Math.abs(Lm - L2) * 1.05 + 1e-5;
    if (dd > dmax || dd < dmin) { const s = (dd > dmax ? dmax : dmin) / (dd || 1e-5); Dr *= s; Dy *= s; dd = Math.hypot(Dr, Dy); }
    const thD = Math.atan2(Dy, Dr), a1 = Math.acos(Math.max(-1, Math.min(1, (Lm * Lm + dd * dd - L2 * L2) / (2 * Lm * dd)))), t1 = thD + a1;
    const Kr = Lm * Math.cos(t1), Ky = Lm * Math.sin(t1), kd = Math.atan2(Dy - Ky, Dr - Kr), b1 = Math.acos(Math.max(-1, Math.min(1, (Lc * Lc + L2 * L2 - Lp * Lp) / (2 * Lc * L2)))), tJ = kd + b1;
    const Jr = Kr + Lc * Math.cos(tJ), Jy = Ky + Lc * Math.sin(tJ), Fr = Dr + Ld * Math.cos(RK_DACT112), Fy = Dy - Ld * Math.sin(RK_DACT112);
    const P2 = (rr, yy) => [B[0] + er[0] * rr + Y[0] * yy, B[1] + er[1] * rr + Y[1] * yy, B[2] + er[2] * rr + Y[2] * yy], lerp = (r0, y0, r1, y1, t) => P2(r0 + (r1 - r0) * t, y0 + (y1 - y0) * t);
    const pts = [[C, .055 * sc, .045 * sc, 2.4], [B, .062 * sc, .04 * sc, 2.4], [lerp(0, 0, Kr, Ky, .2), .102 * sc, .042 * sc, 2], [lerp(0, 0, Kr, Ky, .82), .094 * sc, .04 * sc, 2.06], [P2(Kr, Ky), .062 * sc, .036 * sc, 2.4],
      [lerp(Kr, Ky, Jr, Jy, .5), .066 * sc, .038 * sc, 2.1], [P2(Jr, Jy), .052 * sc, .032 * sc, 2.36], [lerp(Jr, Jy, Dr, Dy, .3), .06 * sc, .033 * sc, 2.05], [lerp(Jr, Jy, Dr, Dy, .85), .05 * sc, .03 * sc, 2.12],
      [P2(Dr, Dy), .035 * sc, .025 * sc, 3.5], [lerp(Dr, Dy, Fr, Fy, .55), .024 * sc, .018 * sc, 3.78, .15], [P2(Fr, Fy), .002, .002, 3.99, 1.4]];
    rkTube112(F, o + T.legs[l], pts, 6, Y, W, w, sky, sun); }
  /* the claws: held before the mouth; feeding, each in turn reaches down, scrapes the rock and lifts to the mouth */
  const hbL = k.hb, feed = k.st === 'feed' ? 1 : 0;
  for (let j = 0; j < 2; j++) { const side = j ? -1 : 1, S = [side * .27, -.07, .34], cq = ((k.cl + j * .5) % 1 + 1) % 1, M = [side * .05, -.05, .47], G1 = [side * .16, -hbL + .015, .64], G2 = [side * .1, -hbL + .015, .57];
    let tip, open; if (feed) { if (cq < .45) { const t = rkSS112(0, .45, cq); tip = M.map((v, i) => v + (G1[i] - v) * t); open = .45 * t; } else if (cq < .6) { const t = rkSS112(.45, .6, cq); tip = G1.map((v, i) => v + (G2[i] - v) * t); open = .45 * (1 - t); } else { const t = rkSS112(.6, 1, cq); tip = G2.map((v, i) => v + (M[i] - v) * t); open = 0; } }
    else { const up = k.eye; tip = [side * .08, -hbL + .07 + .1 * up, .6 + .03 * up]; open = .08 * up; }
    const pivot = [S[0] + side * .2, S[1] + .05, S[2] + .14], dP = rkN112([tip[0] - pivot[0], tip[1] - pivot[1], tip[2] - pivot[2]]), Lpm = .22, Lf = .14, wr = [tip[0] - dP[0] * (Lpm + Lf), tip[1] - dP[1] * (Lpm + Lf), tip[2] - dP[2] * (Lpm + Lf)];
    const L1 = .28, L2c = .15, v = [wr[0] - S[0], wr[1] - S[1], wr[2] - S[2]]; let dd = Math.hypot(v[0], v[1], v[2]); const uu = rkN112(v); dd = Math.max(Math.abs(L1 - L2c) + .01, Math.min(L1 + L2c - .005, dd));
    const aa = (L1 * L1 - L2c * L2c + dd * dd) / (2 * dd), hh = Math.sqrt(Math.max(0, L1 * L1 - aa * aa)), pe = [side, .6, -.25], pd = rkD112(pe, uu), pp = rkN112([pe[0] - uu[0] * pd, pe[1] - uu[1] * pd, pe[2] - uu[2] * pd]);
    const E = [S[0] + uu[0] * aa + pp[0] * hh, S[1] + uu[1] * aa + pp[1] * hh, S[2] + uu[2] * aa + pp[2] * hh], Wr = [S[0] + uu[0] * dd, S[1] + uu[1] * dd, S[2] + uu[2] * dd];
    const lp = (A, B2, t) => [A[0] + (B2[0] - A[0]) * t, A[1] + (B2[1] - A[1]) * t, A[2] + (B2[2] - A[2]) * t], Pe = [Wr[0] + dP[0] * Lpm, Wr[1] + dP[1] * Lpm, Wr[2] + dP[2] * Lpm];
    const pts = [[lp(S, [0, -.07, .25], .4), .05, .045, 4.45], [S, .045, .04, 4.45], [lp(S, E, .3), .052, .048, 4], [lp(S, E, .75), .05, .046, 4.05], [E, .036, .034, 4.45], [lp(E, Wr, .5), .045, .04, 4.1], [Wr, .036, .034, 4.4],
      [lp(Wr, Pe, .25), .045, .07, 4], [lp(Wr, Pe, .7), .045, .074, 4.05], [Pe, .036, .056, 4.2]].map(p => [L2W(p[0]), p[1], p[2], p[3]]);
    const cU = D2W([0, 1, 0]), dW = D2W(dP); rkTube112(F, o + T.claws[j].arm, pts, 6, cU, W, w, sky, sun);
    const ax = rkN112(rkX112(dW, cU)), cu = rkN112(rkX112(ax, dW)), PeW = L2W(Pe);
    for (const [fi, sgn] of [[0, 1], [1, -1]]) { const dir = rkRot112(dW, ax, sgn * (open * .5 + .06) * (sgn > 0 ? 1 : .6)), base = [PeW[0] + cu[0] * sgn * .028 * W, PeW[1] + cu[1] * sgn * .028 * W, PeW[2] + cu[2] * sgn * .028 * W];
      const bend = rkRot112(dir, ax, -sgn * .35), mid = [base[0] + dir[0] * Lf * .5 * W, base[1] + dir[1] * Lf * .5 * W, base[2] + dir[2] * Lf * .5 * W], tp = [mid[0] + bend[0] * Lf * .5 * W, mid[1] + bend[1] * Lf * .5 * W, mid[2] + bend[2] * Lf * .5 * W];
      const fp = [[base, .024, .028, 5.5], [lp(base, mid, .7), .02, .024, 5.62], [lp(mid, tp, .55), .015, .016, 5.8], [tp, .006, .006, 5.98, 1.2]];
      rkTube112(F, o + (fi ? T.claws[j].f2 : T.claws[j].f1), fp, 5, cu, W, w, sky, sun); } }
  /* the eyes, on short stalks at the front corners, raised when it is alarmed */
  for (let j = 0; j < 2; j++) { const side = j ? -1 : 1, e = k.eye, E0 = [side * .29, .055, .39], dl = rkN112([side * (.5 - .12 * e), .5 + .45 * e, .62]), R0 = .042;
    const at = s => [E0[0] + dl[0] * s, E0[1] + dl[1] * s, E0[2] + dl[2] * s], Cc = .08 + .03 + .04 * e, pts = [[at(-.025), .03, .03, 6], [at(0), .03, .03, 6], [at(.045), .025, .025, 6], [at(.08 + .04 * e), .024, .024, 6]];
    for (const lat of [-1.13, -.52, 0, .61, 1.22, 1.57]) pts.push([at(Cc + R0 * Math.sin(lat)), Math.max(.002, R0 * Math.cos(lat)), Math.max(.002, R0 * Math.cos(lat)), 7, lat]);
    rkTube112(F, o + T.eyes[j], pts.map(p => [L2W(p[0]), p[1], p[2], p[3], p[4]]), 6, D2W([0, 0, 1]), W, w, sky, sun); } }

function rkDraw112(sk, amb, fn, ff, fc) { const A = SEA119.agents; if (!A || (typeof bmOn !== 'undefined' && bmOn) || (typeof IN !== 'undefined' && IN.on)) return;
  const list = []; for (const a of A) { if (a.type !== 'crab112' || !a.rk || a.rkFar) continue; const d = Math.hypot(a.x - camEx, a.y - camEy, a.z - camEz); if (d > 24 || !frusSphere(a.x, a.y + .05, a.z, 2.4 * a.rk.W)) continue; list.push([d, a]); }
  list.sort((p, q) => p[0] - q[0]); const n = Math.min(RK112.max, list.length); RK112.drawn = n; if (!n) return;
  const T = rkTopo112(), per = T.nv * RK_ST112; if (!RK112.F) { RK112.F = new Float32Array(per * RK112.max); const I = new Uint16Array(T.ni * RK112.max); for (let c = 0; c < RK112.max; c++) for (let i = 0; i < T.ni; i++) I[c * T.ni + i] = T.I[i] + c * T.nv;
    RK112.vb = gl.createBuffer(); RK112.ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, RK112.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW); RK112.sb = gl.createBuffer(); }
  const s0 = sunDir(), sl = Math.hypot(s0[0], s0[1], s0[2]) || 1, s = [s0[0] / sl, s0[1] / sl, s0[2] / sl], sw = Math.max(0, Math.min(1, (s[1] - .05) * 4)) * Math.max(0, Math.min(1, skyDay() * 1.4));
  const F = RK112.F, SH = []; for (let j = 0; j < n; j++) { const a = list[j][1], k = a.rk; rkLight112(a, k, s); rkPose112(F, j * T.nv, a, k, T);
    /* the shadows: a soft dark patch right under it, and its sun shadow thrown off along the light (body and a fainter span of legs) */
    const W = k.W, G = [a.x, a.y + .004, a.z], X = k.X, Z = k.Z, quad = (cx, cz, ex, ez, al) => { const P = (u, v) => [G[0] + cx + (X[0] * ex * u + Z[0] * ez * v), G[1] + (X[1] * ex * u + Z[1] * ez * v), G[2] + cz + (X[2] * ex * u + Z[2] * ez * v)];
      const c4 = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [P(u, v), u, v]); for (const i of [0, 1, 2, 0, 2, 3]) SH.push(...c4[i][0], c4[i][1], c4[i][2], al); };
    quad(0, 0, .75 * W, .65 * W, .32 + .12 * k.sky);
    if (k.sun > .05 && sw > .05 && s[1] > .08) { const hh = k.hb * W + .05 * W, ox = -s[0] / s[1] * hh, oz = -s[2] / s[1] * hh; quad(ox, oz, .7 * W, .6 * W, .4 * k.sun * sw); quad(ox * 1.4, oz * 1.4, 1.5 * W, 1.3 * W, .1 * k.sun * sw); } }
  const pr = rkProg112(); gl.useProgram(pr.p); enableAttrs(pr.a.aPos, pr.a.aNor, pr.a.aA, pr.a.aL); gl.bindBuffer(gl.ARRAY_BUFFER, RK112.vb); gl.bufferData(gl.ARRAY_BUFFER, F.subarray(0, n * per), gl.DYNAMIC_DRAW);
  gl.vertexAttribPointer(pr.a.aPos, 3, gl.FLOAT, false, 48, 0); gl.vertexAttribPointer(pr.a.aNor, 3, gl.FLOAT, false, 48, 12); gl.vertexAttribPointer(pr.a.aA, 4, gl.FLOAT, false, 48, 24); gl.vertexAttribPointer(pr.a.aL, 2, gl.FLOAT, false, 48, 40);
  const ex = (typeof SC112 !== 'undefined' && SC112.ex) || 1;
  gl.uniformMatrix4fv(pr.u.uVP, false, mVP); gl.uniform3f(pr.u.uCam, camEx, camEy, camEz); gl.uniform3fv(pr.u.uSkyCol, sk.sc); gl.uniform1f(pr.u.uSkyLevel, sk.lvl); gl.uniform1f(pr.u.uAmb, amb);
  gl.uniform3f(pr.u.uSun, s[0], s[1], s[2]); gl.uniform1f(pr.u.uSunW, sw); gl.uniform1f(pr.u.uExp, ex); gl.uniform1f(pr.u.uSea, rkSurf112()); setFogU(pr, fn, ff, fc);
  gl.disable(gl.CULL_FACE); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, RK112.ib); gl.drawElements(gl.TRIANGLES, n * T.ni, gl.UNSIGNED_SHORT, 0); gl.enable(gl.CULL_FACE);
  if (SH.length) { const sp = rkShadowProg112(); gl.useProgram(sp.p); enableAttrs(sp.a.aPos, sp.a.aQ); gl.bindBuffer(gl.ARRAY_BUFFER, RK112.sb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(SH), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(sp.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(sp.a.aQ, 3, gl.FLOAT, false, 24, 12); gl.uniformMatrix4fv(sp.u.uVP, false, mVP);
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(-2, -4); gl.disable(gl.CULL_FACE);
    gl.drawArrays(gl.TRIANGLES, 0, SH.length / 6); gl.disable(gl.POLYGON_OFFSET_FILL); gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.CULL_FACE); } }

/* ---------- taking over the sea's crabs ---------- */
function rkLive112(dt) { const A = SEA119.agents; if (!A || !(dt > 0)) return; const ps = SEA119.pSpd || 0; let n = 0;
  for (const a of A) { if (a.type !== 'crab112') continue; const dC = Math.hypot(a.x - camEx, a.z - camEz); if (dC > 34) { a.rkFar = 1; continue; }
    const k = a.rk || rkInit112(a); if (a.rkFar) { a.rkFar = 0; rkSettle112(a, k); } n++;
    try { rkMind112(a, k, dt, P.x, P.y, P.z, ps); rkMove112(a, k, dt); rkLegs112(a, k, dt); } catch (e) { rkErr112('live', e); } }
  RK112.live = n; }
/* every crab the sea and the caves set out becomes one of these, with a few more about it on the same rock */
function rkAdopt112() { const A = SEA119.agents; if (!A) return; const add = []; const surf = SEA + .88;
  for (const a of A) { if (a.type !== 'crab' && a.type !== 'crabR') continue; const red = a.type === 'crabR' || a.red; a.type = 'crab112'; a.red = red; a.rk = null;
    const m = a.cave112 ? 0 : Math.floor(sea119Hash(a.x * 7, a.z * 5, 917) * 4);
    for (let i = 0; i < m; i++) { const an = sea119Hash(a.x + i, a.z, 919) * 6.28, rr = .3 + sea119Hash(a.z + i, a.x, 921) * 1.2, x = a.x + Math.cos(an) * rr, z = a.z + Math.sin(an) * rr, y = rkGround112(x, z, a.y);
      if (y === null || Math.abs(y - a.y) > .6 || y < surf - .1) continue; add.push(sea119Agent('crab112', x, y, z, { home: [x, z], still: 1 })); } }
  for (const b of add) A.push(b); }
if (typeof sea119Spawn === 'function') { const old = sea119Spawn; sea119Spawn = function () { const r = old.apply(this, arguments); try { rkAdopt112(); } catch (e) { rkErr112('adopt', e); } return r; }; }
if (typeof sea119Live === 'function') { const old = sea119Live; sea119Live = function (dt) { try { rkLive112(dt); } catch (e) { rkErr112('live', e); } return old.apply(this, arguments); }; }
{ const old = drawHouses; drawHouses = function (sk, amb, fogNear, fogFar, fogCol) { const r = old.apply(this, arguments); try { if (typeof TC112 === 'undefined' || !TC112.vis) rkDraw112(sk, amb, fogNear, fogFar, fogCol); } catch (e) { rkErr112('draw', e); } return r; }; }
/* under test: window.__rk112 */
try { if (window.__HH_TEST || /[?&]qa\b/.test(location.search)) window.__rk112 = { st: () => ({ err: RK112.err, live: RK112.live, drawn: RK112.drawn, n: (SEA119.agents || []).filter(a => a.type === 'crab112').length }), ev: s => eval(s) }; } catch (_) {}
