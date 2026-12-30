/* ===================== [LIFT 16] BEGIN · owner claudeA · HH.lift16 =====================
   Jessie, 25 Dec 2026: "Improve the hand animations, it should look like like you're actually picking the person up from your point of view not arms on the
   screen if that makes sense".

   Before: from your own eyes a lift was a stiff body sliding up to you and two arms pinned to the picture. (Third person has its own authored lift, over the
   shoulder, 040; that is left as it is.) Now, in first person:
     you go to them    a step round to their side, down on a knee, your eyes on them. You see them as they lie: the pose they fell in is read off the drawn body.
     face down?        then you reach over, take the far shoulder and the far hip, and roll them toward you onto their back first.
     your hands        one arm goes under the shoulders and one under the knees, from the near side through to the far side. Each arm is solved from your own
                       shoulder to a real place on the body (two bones, the elbow bends as it must), so the hands are where the weight is and the body hides them.
     the weight        a first heave that does not make it, then up. The spine sags between your arms, the knees fold over one arm and the shins hang, the head
                       goes back, the far arm slips off and hangs straight down. Walking and turning swing them, late.
     setting down      the same backwards: down on a knee, they go to the ground first, then your arms come out from under them. Then your hand goes over their
                       face and closes their eyes, and they stay closed (shut16 on the body's own DNA copy, so it is in the save too).
     thrown            055zzzzzzd (B): mod is what a wind-up, a push and a slip do to the one in your arms.
   The same two arms are used for stones and digging (055zzzzzzb): arms() takes two places in the world and puts your hands there.
   Cause and effect: it draws and moves the eye only. Who is carried, how long it takes to be seen, what it costs to walk: BODY63 (011) as before.
   Research (docs/BURIAL.md, "Lifting somebody"): the one-person cradle, one arm under the knees and one round the upper back, is a taught carry, but for a
     child or somebody light [S]; with a grown adult it is a choice for the picture [G], as are the knee and the failed first heave. A body is limp at first,
     stiff within hours, limp again after a day or two [S]: stiff() below.
   Performance: nothing is allocated per frame (typed arrays); at most two extra poses of the arms, only while somebody or something is in them. */
const LIFT16 = HH.lift16 = (() => {
  const V = { on: true, err: null, st: { frames: 0, miss: 0, lifts: 0, lowers: 0 }, f: .46, h: .6, lean: .3, tilt: .2, size: 1.08, kneel: .68, side: .5, dur: 3, down: 3.9, turn: 1.15, over: .19, mod: { f: 0, h: 0, roll: 0 } };
  const bad = e => { V.err = String(e && e.stack || e).slice(0, 300); };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* ---------- small maths on fixed arrays: a turn as a quaternion, as three angles in the rig's own order (Ry Rx Rz) ---------- */
  const M9 = new Float64Array(9), eu = new Float64Array(3);
  const relOf = (a, b) => { const la = Math.hypot(a[0], a[1], a[2]) || 1, lb = Math.hypot(b[0], b[1], b[2]) || 1, k = 1 / (la * lb); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M9[i * 3 + j] = (a[i * 4] * b[j * 4] + a[i * 4 + 1] * b[j * 4 + 1] + a[i * 4 + 2] * b[j * 4 + 2]) * k; };   /* M9 row major */
  const angles = () => { const sx = cl(-M9[5], -1, 1); eu[0] = Math.asin(sx); if (Math.abs(sx) > .9998) { eu[1] = Math.atan2(-M9[6], M9[0]); eu[2] = 0; } else { eu[1] = Math.atan2(M9[2], M9[8]); eu[2] = Math.atan2(M9[3], M9[4]); } };
  function quat(q) { const m = M9, t = m[0] + m[4] + m[8]; let s; if (t > 0) { s = Math.sqrt(t + 1) * 2; q[3] = s / 4; q[0] = (m[7] - m[5]) / s; q[1] = (m[2] - m[6]) / s; q[2] = (m[3] - m[1]) / s; } else if (m[0] > m[4] && m[0] > m[8]) { s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2; q[3] = (m[7] - m[5]) / s; q[0] = s / 4; q[1] = (m[1] + m[3]) / s; q[2] = (m[2] + m[6]) / s; } else if (m[4] > m[8]) { s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2; q[3] = (m[2] - m[6]) / s; q[0] = (m[1] + m[3]) / s; q[1] = s / 4; q[2] = (m[5] + m[7]) / s; } else { s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2; q[3] = (m[3] - m[1]) / s; q[0] = (m[2] + m[6]) / s; q[1] = (m[5] + m[7]) / s; q[2] = s / 4; } }
  function between(a, b, k) { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], g = 1; if (d < 0) { d = -d; g = -1; } let u = 1 - k, v = k; if (d < .9995) { const w = Math.acos(d), n = Math.sin(w); u = Math.sin(u * w) / n; v = Math.sin(v * w) / n; } const x = a[0] * u + b[0] * v * g, y = a[1] * u + b[1] * v * g, z = a[2] * u + b[2] * v * g, w = a[3] * u + b[3] * v * g, l = 1 / (Math.hypot(x, y, z, w) || 1), X = x * l, Y = y * l, Z = z * l, W = w * l;
    M9[0] = 1 - 2 * (Y * Y + Z * Z); M9[1] = 2 * (X * Y - Z * W); M9[2] = 2 * (X * Z + Y * W); M9[3] = 2 * (X * Y + Z * W); M9[4] = 1 - 2 * (X * X + Z * Z); M9[5] = 2 * (Y * Z - X * W); M9[6] = 2 * (X * Z - Y * W); M9[7] = 2 * (Y * Z + X * W); M9[8] = 1 - 2 * (X * X + Y * Y); }

  /* ---------- the one in your arms ---------- */
  /* joints: 0 spine xyz, 3 head xyz, 6 left arm xyz, 9 right arm xyz, 12 elbows, 14 left thigh xyz, 17 left knee, 18 right thigh xyz, 21 right knee */
  const FROM = new Float64Array(22), TO = new Float64Array(22), qFrom = new Float64Array(4), qTo = new Float64Array(4), pFrom = new Float64Array(3), pTo = new Float64Array(3), bones = { back: new Float64Array(3), knee: new Float64Array(3), pel: new Float64Array(3), axis: new Float64Array(3) };
  /* rolled onto the back: the same line on the ground, the front turned up; far side first, because you pull it toward you. a: 0 up, -1.57 facing away from you, -3.14 down */
  const ROLL = { a0: 0, need: false, k: 1, y: new Float64Array(3), nx: 0, nz: 0, f: new Float64Array(22), q: new Float64Array(4), p: new Float64Array(3) }, FLATP = [.02, 0, 0, .12, .1, .1, .12, 0, -.12, .1, 0, .14, .2, .24, .06, 0, .06, -.16, -.03, 0, -.06, -.2];
  function onBack(a, q) { const y = ROLL.y, s = Math.sin(a), c = Math.cos(a); let fx = ROLL.nx * s, fy = c, fz = ROLL.nz * s; const d = fx * y[0] + fy * y[1] + fz * y[2]; fx -= d * y[0]; fy -= d * y[1]; fz -= d * y[2]; const l = 1 / (Math.hypot(fx, fy, fz) || 1), zx = -fx * l, zy = -fy * l, zz = -fz * l; M9[0] = y[1] * zz - y[2] * zy; M9[3] = y[2] * zx - y[0] * zz; M9[6] = y[0] * zy - y[1] * zx; M9[1] = y[0]; M9[4] = y[1]; M9[7] = y[2]; M9[2] = zx; M9[5] = zy; M9[8] = zz; quat(q); }
  /* where they start from now: as they fell, or as far as you have rolled them */
  function start() { const k = ROLL.k; if (!T.rest) { ROLL.f.set(FROM); ROLL.q.set(qFrom); ROLL.p.set(pFrom); return; } for (let i = 0; i < 22; i++) ROLL.f[i] = FROM[i] + wrap(FLATP[i] - FROM[i]) * k; onBack(ROLL.a0 * (1 - k), ROLL.q); const m = ROLL.need ? .12 * k : 0; ROLL.p[0] = pFrom[0] + ROLL.nx * m; ROLL.p[1] = pFrom[1] + (ROLL.need ? .07 * Math.sin(k * 3.1416) : 0); ROLL.p[2] = pFrom[2] + ROLL.nz * m; }
  const LEGS = [0, 0, 0, 0], HIPS = [0, 0, 0, 0, 0, 0], SHUT = { dead: 1, lid: .85, jaw: .1, lx: 0, ly: 0 };   /* not quite closed: that is done at the grave (055zzzzzzb) */
  const T = { on: false, ph: '', k: 1, c: 1, u: 1, e: 0, side: 1, rest: false, want: 0, eye: 0, x: 0, z: 0, x0: 0, z0: 0, y0: 0, step: false, lie: 0, lx: 0, ly: 0, lz: 0, grow: 1, prop: null, own: 0, data: null, name: '', at: 0, roll: 0, rv: 0, yaw: 0, vx: 0, straight: false, laid: false, prev: '', shut: 0, mx: 0, mz: 0 };
  const CR = { fight: { st: 'die', k: 1 }, corpse63: true, noGround118: true, lift16: 1 }; Object.defineProperty(CR, 'face', { get: () => { if (T.data && T.data.living63) return undefined; SHUT.lid = T.data && T.data.bodyDNA63 && T.data.bodyDNA63.shut16 ? 1 : .85 + .15 * T.shut; return SHUT; }, set() {} });
  /* whoever's eyes you closed keeps them closed, wherever they are drawn */
  HH.on('poseBones:pose', (A, D, dn, o) => { if (dn && dn.shut16 && o && o.corpse63 && o.face && o.face !== SHUT) o.face.lid = 1; }, { id: 'poseBones:pose@shut16', owner: 'claudeA', order: 989990 });
  /* laid down by somebody, they lie as they were laid: straight, the arms along them, not in the sprawl they died in; until they are lifted again or thrown */
  HH.on('poseBones:pose', (A, D, dn, o) => { if (dn && dn.laid16 && o && o.corpse63 && !o.lift16 && BODY63.phase !== 'toss16') try { HH.bury16.straight(A); } catch (_) {} }, { id: 'poseBones:pose@laid16', owner: 'claudeA', order: 989995 });
  const mbOf = D => D.mbS && !D.lisunaMesh && typeof HMB !== 'undefined' ? HMB.ab : 0;
  /* the pose they lie in, read off the skeleton that was just drawn: however they fell, it starts from there */
  { const was = poseBones; poseBones = function (base, D, dn, a, m, t, o) { const r = was.apply(this, arguments); if (T.want && dn && dn.uid === T.want && o && o.corpse63 && !o.lift16) try { read(); if (settled()) { T.want = 0; T.rest = true; } } catch (e) { bad(e); T.want = 0; } return r; }; }
  function read() { const w = HM.w, id = BASE; let j = 0; const put = n => { for (let i = 0; i < n; i++) FROM[j++] = eu[i]; };
    relOf(w[0], w[1]); angles(); put(3); relOf(w[1], w[2]); angles(); put(3); relOf(w[1], w[3]); angles(); put(3); relOf(w[1], w[5]); angles(); put(3); relOf(w[3], w[4]); angles(); FROM[j++] = eu[0]; relOf(w[5], w[6]); angles(); FROM[j++] = eu[0];
    relOf(w[0], w[7]); angles(); put(3); relOf(w[7], w[8]); angles(); FROM[j++] = eu[0]; relOf(w[0], w[9]); angles(); put(3); relOf(w[9], w[10]); angles(); FROM[j++] = eu[0]; relOf(id, w[0]); quat(qFrom); for (let i = 0; i < 3; i++) pFrom[i] = w[0][12 + i]; T.at = performance.now(); }
  /* somebody who has only just gone down is still falling (040): you wait, over them, until they lie still. Hips and chest slower than .2 m/s, twice running */
  const SEEN = { x: 0, y: 0, z: 0, c: 0, t: 0, n: 0 };
  function settled() { const p = HM.w[0], c = HM.w[1], now = performance.now(), dt = Math.min(.05, (now - SEEN.t) / 1000), d = Math.max(Math.hypot(p[12] - SEEN.x, p[13] - SEEN.y, p[14] - SEEN.z), Math.abs(c[13] - SEEN.c)); if (dt < .001) return false; T.wait = 0; SEEN.n = d < .2 * dt ? SEEN.n + 1 : 0; SEEN.x = p[12]; SEEN.y = p[13]; SEEN.z = p[14]; SEEN.c = c[13]; SEEN.t = now; return SEEN.n > 1 || T.held > 2.5; }
  const BASE = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  /* how stiff they are: limp at first, stiff by the day's end, limp again after two (rigor) */
  function stiff() { const d = T.data; if (!d || d.living63) return 0; try { const g = CEM63.pending[d.victim]; const n = g && g.d !== undefined ? dayCount - g.d : 0; return n === 1 ? .55 : 0; } catch (_) { return 0; } }
  /* where they are in your arms: across you, the back higher than the hips, turned a little toward you */
  function cradle() {
    const yaw = P.yaw, Rx = Math.cos(yaw), Rz = -Math.sin(yaw), Fx = -Math.sin(yaw), Fz = -Math.cos(yaw), s = T.side, live = T.data && T.data.living63, a = V.lean + (live ? .12 : 0) - V.mod.f * .3, ca = Math.cos(a), sa = Math.sin(a), ph = V.tilt + T.roll * .5 + V.mod.roll;
    const yx = s * Rx * ca, yy = sa, yz = s * Rz * ca; let fx = -Fx * Math.sin(ph), fy = Math.cos(ph), fz = -Fz * Math.sin(ph); const d = fx * yx + fy * yy + fz * yz; fx -= d * yx; fy -= d * yy; fz -= d * yz; const l = 1 / Math.hypot(fx, fy, fz); const zx = -fx * l, zy = -fy * l, zz = -fz * l, xx = yy * zz - yz * zy, xy = yz * zx - yx * zz, xz = yx * zy - yy * zx;
    M9[0] = xx; M9[1] = yx; M9[2] = zx; M9[3] = xy; M9[4] = yy; M9[5] = zy; M9[6] = xz; M9[7] = yz; M9[8] = zz; quat(qTo);
    const out = .06 * ss(1 + P.pitch / .5) * T.c, f = V.f + out + V.mod.f, h = V.h + T.sag * .02 + V.mod.h; pTo[0] = P.x + Fx * f - yx * .17; pTo[1] = P.y + P.eye - h - yy * .17; pTo[2] = P.z + Fz * f - yz * .17;
    const q = stiff(), w = 1 - q, r = T.roll, bend = -.3 * w; TO.fill(0); TO[0] = bend; TO[2] = r * .1; TO[3] = live ? .05 : (.5 + T.bob * .05) * w; TO[4] = s * (.42 + r * .5); TO[5] = -s * .1 * w;
    /* the arm on the far side slips and hangs straight down; the one against you lies on them */
    const dx = -xy, dy = -yy, dz = -zy, cb = Math.cos(bend), sb = Math.sin(bend), ey = dy * cb + dz * sb, ez = -dy * sb + dz * cb, lx = cl(Math.atan2(-ez, -ey), -1.15, 1.2), lz = Math.asin(cl(dx, -.95, .95)), far = s > 0 ? 9 : 6, nr = s > 0 ? 6 : 9, g = s > 0 ? 1 : -1;
    if (live) { TO[far] = .55; TO[far + 2] = -g * .3; TO[s > 0 ? 13 : 12] = 1.4; } else { TO[far] = lx * w + r * .35; TO[far + 2] = lz * w + g * .12 + r * .25; TO[s > 0 ? 13 : 12] = .14 + .1 * q; } TO[nr] = .16; TO[nr + 1] = -g * 1.2; TO[nr + 2] = g * .1; TO[s > 0 ? 12 : 13] = 1.15 * w + .2;   /* the forearm across the belly */
    const kn = 1 - .5 * q; TO[14] = .86 * kn; TO[16] = .05; TO[17] = (-1.62 + r * .4) * kn; TO[18] = .74 * kn; TO[20] = -.05; TO[21] = (-1.45 + r * .5) * kn;
  }
  /* order: after every other hand on a dead body's pose. The drawer hands the pose a copy of the options, so it is known by its flag */
  HH.on('poseBones:pose', (A, D, dn, o) => {
    if (!o) return; if (o.arms16) { A.la = J.l[0]; A.lf = J.l[1]; A.lz = J.l[2] + mbOf(D); A.ra = J.r[0]; A.rf = J.r[1]; A.rz = J.r[2] - mbOf(D); A.T1[0] = A.T1[1] = A.T1[2] = 0; A.P0[1] = A.P0[2] = A.P0[3] = 0; return; }
    if (!o.lift16 || typeof A.la !== 'number') return;
    const b = HM.b, mb = mbOf(D), sc = Math.hypot(b[4], b[5], b[6]) || 1;
    if (!T.rest) {   /* going down, or nothing was read: from the plain lying pose, at the place and turn it will lie */
      if (T.straight || T.laid) try { HH.bury16.straight(A); } catch (_) {}
      const F = FROM, Lg = A.legs; for (let i = 0; i < 3; i++) { F[i] = A.T1[i] || 0; F[3 + i] = A.H1[i] || 0; } F[6] = A.la; F[7] = o._ly || 0; F[8] = A.lz - mb; F[9] = A.ra; F[10] = o._ry || 0; F[11] = A.rz + mb; F[12] = A.lf; F[13] = A.rf; F[14] = Lg ? Lg[0] : 0; F[15] = 0; F[16] = .05; F[17] = Lg ? Lg[1] : 0; F[18] = Lg ? Lg[2] : 0; F[19] = 0; F[20] = -.05; F[21] = Lg ? Lg[3] : 0;
      const cx = Math.cos(A.P0[1]), sx = Math.sin(A.P0[1]), cy = Math.cos(A.P0[2] + T.lie), sy = Math.sin(A.P0[2] + T.lie), cz = Math.cos(A.P0[3]), sz = Math.sin(A.P0[3]); M9[0] = cy * cz + sy * sx * sz; M9[1] = -cy * sz + sy * sx * cz; M9[2] = sy * cx; M9[3] = cx * sz; M9[4] = cx * cz; M9[5] = -sx; M9[6] = -sy * cz + cy * sx * sz; M9[7] = sy * sz + cy * sx * cz; M9[8] = cy * cx; quat(qFrom); pFrom[0] = T.lx; pFrom[1] = T.ly + A.P0[0] * sc; pFrom[2] = T.lz; }
    start(); const c = T.c, F0 = ROLL.f, m = i => F0[i] + wrap(TO[i] - F0[i]) * c; between(ROLL.q, qTo, c); angles(); A.P0[0] = 0; A.P0[1] = eu[0]; A.P0[2] = eu[1]; A.P0[3] = eu[2]; for (let i = 0; i < 3; i++) b[12 + i] = ROLL.p[i] + (pTo[i] - ROLL.p[i]) * c;
    b[0] = sc; b[1] = b[2] = b[4] = b[6] = b[8] = b[9] = 0; b[5] = b[10] = sc;
    for (let i = 0; i < 3; i++) { A.T1[i] = m(i); A.H1[i] = m(3 + i); } A.la = m(6); o._ly = m(7); A.lz = m(8) + mb; A.ra = m(9); o._ry = m(10); A.rz = m(11) - mb; A.lf = m(12); A.rf = m(13); HIPS[0] = m(14); HIPS[1] = m(15); HIPS[2] = m(16); LEGS[1] = m(17); HIPS[3] = m(18); HIPS[4] = m(19); HIPS[5] = m(20); LEGS[3] = m(21); LEGS[0] = HIPS[0]; LEGS[2] = HIPS[3]; A.legs = LEGS; A.hips16 = HIPS; A.stance16 = null;
  }, { id: 'poseBones:pose@lift16', owner: 'claudeA', order: 990000 });

  /* ---------- your own two arms, to two places in the world ---------- */
  const J = { l: new Float64Array(3), r: new Float64Array(3) }, ARM = { arms16: 1, armsOnly63: true, viewmodel63: true, _ly: 0, _ry: 0, roll16: [0, 0], paleCaptureWrists: [0, 0], hand104: 'open', scale: 1 }, tl = new Float64Array(3), tr = new Float64Array(3), el = new Float64Array(3), er = new Float64Array(3), sh = new Float64Array(3), eo = new Float64Array(3), wo = new Float64Array(3), at = new Float64Array(3), PALM = .07;
  /* one arm: v is from the shoulder to the palm, in the chest's own axes, in body units */
  function solve(out, vx, vy, vz, sw) {
    const c0 = Math.cos(-sw), s0 = Math.sin(-sw), x = vx * c0 + vz * s0, z = -vx * s0 + vz * c0, y = vy; let d = Math.hypot(x, y, z); const E = Math.hypot(eo[0], eo[1], eo[2]), W = Math.hypot(wo[0], wo[1], wo[2]), max = (E + W) * .992, k = d > max ? max / d : 1; if (d > max) d = max;
    const A = eo[1] * wo[1] + eo[2] * wo[2], B = eo[2] * wo[1] - eo[1] * wo[2], R = Math.hypot(A, B) || 1, f = cl(Math.atan2(B, A) + Math.acos(cl(((d * d - E * E - W * W) / 2 - eo[0] * wo[0]) / R, -1, 1)), .03, 2.5), cf = Math.cos(f), sf = Math.sin(f), hx = eo[0] + wo[0], hy = eo[1] + cf * wo[1] - sf * wo[2], hz = eo[2] + sf * wo[1] + cf * wo[2];
    const r = Math.hypot(hx, hy) || 1, a = -Math.acos(cl(x * k / r, -1, 1)), rz = a - Math.atan2(hy, hx), y2 = r * Math.sin(a), rx = Math.atan2(z * k, y * k) - Math.atan2(hz, y2); out[0] = wrap(rx); out[1] = f; out[2] = wrap(rz);
  }
  /* the same answer for anybody's arm (REACH16): side 0 left, 1 right; the way from the shoulder to the palm in the collar bone's own axes */
  function limb(out, D, s, vx, vy, vz, sw) { const O = rigO(D), S = s ? 5 : 3, E = s ? 6 : 4, H = s ? 21 : 19; for (let j = 0; j < 3; j++) { eo[j] = O[E][j] - O[S][j]; wo[j] = O[H][j] - O[E][j]; } wo[1] -= PALM; solve(out, vx, vy, vz, sw); return out; }
  /* lx..rz: the two places; o: { hand, roll (forearms turned: palms up is about 1.4), out (elbows out), back, low (the shoulder from the eye), clear,
     real: the world draws everybody at HSC (0.85) and 7 % narrower (009, 006), which these two arms were not told, so a hand came out up to 25 cm below its place. What was tuned by eye before stays as it is; a new use asks for real: true and the palm is where you put it } */
  function arms(lx, ly, lz, rx, ry, rz, L, o) {
    const d = playerDNA(), res = HU.res; HU.res = Math.max(1, HU.res); try {
      const D = meshFor(d, FAM.age, 'everyday', null).D, O = rigO(D), yaw = P.yaw, c = Math.cos(yaw), n = Math.sin(yaw), sc = V.size, ky = o.real ? sc * HSC : sc, kx = o.real ? ky * .93 : sc; ARM.scale = sc; ARM.noGround118 = !!o.real; /* 024 sets every body's feet on the ground: these arms stay where they were solved, on a horse's back too */ ARM._ly = -(o.out || 0); ARM._ry = o.out || 0; ARM.hand104 = o.hand || 'open'; ARM.roll16[0] = o.rollL ?? -(o.roll || 0); ARM.roll16[1] = o.rollR ?? (o.roll || 0); ARM.paleCaptureWrists[0] = ARM.paleCaptureWrists[1] = o.wrist ?? .1;
      /* the shoulders go with a bent back: looking down puts them behind your eyes, not under them (and the cut ends of the arms out of the picture) */ const bt = .62 * Math.max(0, -P.pitch), b0 = o.back ?? .05, l0 = o.low ?? .19, back = b0 * Math.cos(bt) + l0 * Math.sin(bt), low = l0 * Math.cos(bt) - b0 * Math.sin(bt); sh[0] = P.x + n * back; sh[1] = P.y + P.eye - low; sh[2] = P.z + c * back;
      /* a reach too long for the arm takes the shoulder with it, as leaning in does */
      const w = O[5][0] * kx, reach = (Math.hypot(O[6][0] - O[5][0], O[6][1] - O[5][1], O[6][2] - O[5][2]) + Math.hypot(O[21][0] - O[6][0], O[21][1] - O[6][1], O[21][2] - O[6][2]) + PALM) * ky * .99; let sx = 0, sy = 0, sz = 0;
      for (let i = 0; i < 2; i++) { const g = i ? 1 : -1, ax = sh[0] + c * w * g, az = sh[2] - n * w * g, X = (i ? rx : lx) - ax, Y = (i ? ry : ly) - sh[1], Z = (i ? rz : lz) - az, l = Math.hypot(X, Y, Z), over = l - reach; if (over > 0) { const k = over / l; if (Math.abs(X * k) > Math.abs(sx)) sx = X * k; if (Math.abs(Y * k) > Math.abs(sy)) sy = Y * k; if (Math.abs(Z * k) > Math.abs(sz)) sz = Z * k; } } const lim = Math.min(1, (T.on && T.aim && !T.step ? .32 : o.lean || .13) / (Math.hypot(sx, sy, sz) || 1)); sh[0] += sx * lim; sh[1] += sy * lim; sh[2] += sz * lim;
      el.fill(0); er.fill(0); at[0] = sh[0]; at[1] = sh[1] - 1.1 * ky; at[2] = sh[2];
      for (let it = 0; it < 3; it++) {
        for (let i = 0; i < 2; i++) { const g = i ? 1 : -1, S = i ? 5 : 3, E = i ? 6 : 4, H = i ? 21 : 19, e = i ? er : el, X = (i ? rx : lx) + e[0] - (sh[0] + c * w * g), Y = (i ? ry : ly) + e[1] - sh[1], Z = (i ? rz : lz) + e[2] - (sh[2] - n * w * g); for (let j = 0; j < 3; j++) { eo[j] = O[E][j] - O[S][j]; wo[j] = O[H][j] - O[E][j]; } wo[1] -= PALM; solve(i ? J.r : J.l, (X * c - Z * n) / kx, Y / ky, (X * n + Z * c) / kx, i ? ARM._ry : ARM._ly); }
        setTRS(HM.b, at[0], at[1], at[2], yaw, kx, ky, kx); poseBones(HM.b, D, d, 0, 0, cbNow(), ARM);
        const a = HM.w[3], b = HM.w[5]; let mx = 0, my = 0, mz = 0; mx = sh[0] - (a[12] + b[12]) * .5; my = sh[1] - (a[13] + b[13]) * .5; mz = sh[2] - (a[14] + b[14]) * .5; at[0] += mx; at[1] += my; at[2] += mz;
        for (let i = 0; i < 2; i++) { const h = HM.w[i ? 21 : 19], e = i ? er : el, t = i ? tr : tl; t[0] = h[12] - h[4] * PALM + mx; t[1] = h[13] - h[5] * PALM + my; t[2] = h[14] - h[6] * PALM + mz; if (it < 2) { e[0] += cl((i ? rx : lx) - t[0], -.08, .08); e[1] += cl((i ? ry : ly) - t[1], -.08, .08); e[2] += cl((i ? rz : lz) - t[2], -.08, .08); } } }
      V.st.miss = Math.max(Math.hypot(tl[0] - lx, tl[1] - ly, tl[2] - lz), Math.hypot(tr[0] - rx, tr[1] - ry, tr[2] - rz)); if (o.clear) gl.clear(gl.DEPTH_BUFFER_BIT);
      drawHumanMesh(d, FAM.age, 'everyday', null, at[0], at[1], at[2], yaw, 0, 0, cbNow(), ARM, L);
    } catch (e) { bad(e); } finally { HU.res = res; restoreProgE(); }
  }
  const rigO = D => D._o16 || (D._o16 = rig97Origins(D));
  const lit = (sk, amb, fogCol) => { LT.vp = mVP; LT.sc = sk.sc; LT.lvl = sk.lvl; LT.amb = amb; LT.fogCol = fogCol; return LT; }, LT = { vp: null, sc: null, lvl: 1, amb: 1, sunF: 1, bl: 0, fogNear: 100, fogFar: 300, fogCol: null, a: 1 };

  /* ---------- drawing it: the body first, then your arms where it needs them ---------- */
  const HOLD = { hand: 'half', roll: 1.35, out: .25, back: .04, low: .2, wrist: .35, clear: false }, mix3 = (o, a, b, k) => { for (let i = 0; i < 3; i++) o[i] = a[i] + (b[i] - a[i]) * k; }, hA = new Float64Array(3), hB = new Float64Array(3), nA = new Float64Array(3), nB = new Float64Array(3);
  const ours = () => V.on && !thirdPerson63() && !bmOn && !IN.on && (BODY63.carry && (!BODY63.phase || BODY63.phase === 'lower' || BODY63.phase === 'toss16') && !BODY63.carry.hog118 || BODY63.phase === 'lift' && BODY63.target && T.ph === 'lift');
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    if (!running || !ours() || !T.on) return was.apply(this, arguments); if (S.viewmodel === false || CINE69.scene) return; const L = lit(sk, amb, fogCol), d = T.data; if (!d || BODY63.phase === 'lift' && !T.rest && T.k < .1) return;
    const res = HU.res; HU.res = Math.max(1, HU.res); try {
      if (T.c > .4 || BODY63.carry && !BODY63.phase) gl.clear(gl.DEPTH_BUFFER_BIT); cradle(); const p = T.c < .5 && T.rest ? pFrom : pTo; V.st.frames++;
      drawHumanMesh(d.bodyDNA63, d.bodyAge63 || 30, 'everyday', null, p[0], T.c > .5 || !T.ph ? P.y : T.ly, p[2], 0, 0, 0, cbNow(), CR, L);   /* the height is the ground's, for the cloth to lie on; the pose hook puts the hips where they are */
      const w = HM.w, c = w[1], l = w[8], r = w[10], Fx = -Math.sin(P.yaw), Fz = -Math.cos(P.yaw), size = Math.hypot(c[0], c[1], c[2]); for (let i = 0; i < 3; i++) { bones.pel[i] = w[0][12 + i]; bones.back[i] = c[12 + i] + (c[4 + i] * .1 + c[8 + i] * .1); bones.knee[i] = (l[12 + i] + r[12 + i]) * .5; } V.size16 = size;
      const u = T.u, far = .13, floor = Math.min(T.ly, bones.pel[1] - .05); hA[0] = bones.back[0] + Fx * far; hA[1] = bones.back[1]; hA[2] = bones.back[2] + Fz * far; hB[0] = bones.knee[0] + Fx * far * .9; hB[1] = bones.knee[1] - .07; hB[2] = bones.knee[2] + Fz * far * .9;
      if (T.pull > 0) { /* over the top, to the far shoulder and the far hip */
        const o = T.pull; for (let q = 0; q < 2; q++) { const H = q ? hB : hA, m = q ? w[0] : c, up = q ? .02 : .2, g = (q ? -1 : 1) * T.side; at0[0] = P.x + Fx * .16 + Math.cos(P.yaw) * g * .2; at0[1] = P.y + P.eye - .55; at0[2] = P.z + Fz * .16 - Math.sin(P.yaw) * g * .2; H[0] = m[12] + m[4] * up; H[1] = m[13] + m[5] * up; H[2] = m[14] + m[6] * up; const fr = 1 - ROLL.k; H[0] += Fx * (.13 * fr - .02); H[1] += .05 + .1 * (1 - Math.abs(ROLL.k * 2 - 1)); H[2] += Fz * (.13 * fr - .02); mix3(H, at0, H, o); } HOLD.hand = o > .9 ? 'half' : 'open'; HOLD.roll = -.7;
      } else if (u < 1) { HOLD.roll = 1.35; /* from beside you, to their near side, then through underneath */
        const a = ss(u / .45), b = ss((u - .4) / .6), nr = .3; for (let q = 0; q < 2; q++) { const H = q ? hB : hA, N = q ? nB : nA, g = (q ? -1 : 1) * T.side; N[0] = H[0] - Fx * nr; N[1] = H[1] + .09; N[2] = H[2] - Fz * nr; at0[0] = P.x + Fx * .16 + Math.cos(P.yaw) * g * .24; at0[1] = P.y + P.eye - .62; at0[2] = P.z + Fz * .16 - Math.sin(P.yaw) * g * .24; mix3(N, at0, N, a); mix3(H, N, H, b); } HOLD.hand = u > .8 ? 'half' : 'open'; } else { HOLD.hand = 'half'; HOLD.roll = 1.35; }
      if (T.close > 0) { /* the hand on the side of the head: down over the brow, over the eyes, and away at the cheek */ const h = w[2], q = T.close, s = T.shut, H = hA, dn = .15 - .1 * s; H[0] += (h[12] + (h[4] * dn - h[8] * .1) - H[0]) * q; H[1] += (h[13] + (h[5] * dn - h[9] * .1) + .035 + .05 * (1 - q) - H[1]) * q; H[2] += (h[14] + (h[6] * dn - h[10] * .1) - H[2]) * q; HOLD.hand = 'open'; }
      { const rH = 1.35 + (-.75 - 1.35) * T.close; if (T.side > 0) { HOLD.rollR = T.close ? rH : undefined; HOLD.rollL = undefined; } else { HOLD.rollL = T.close ? -rH : undefined; HOLD.rollR = undefined; } }
      hA[1] = Math.max(hA[1], floor + .02); hB[1] = Math.max(hB[1], floor + .02); const s = T.side > 0, R = s ? hA : hB, Q = s ? hB : hA; HU.res = res; arms(Q[0], Q[1], Q[2], R[0], R[1], R[2], L, HOLD);
    } catch (e) { bad(e); } finally { HU.res = res; restoreProgE(); } }; }
  const at0 = new Float64Array(3);

  /* ---------- time: where in the lift you are, what your eyes and feet do ---------- */
  T.sag = T.bob = T.pull = T.close = 0;
  function begin(ph) { T.on = true; T.ph = ph; T.eye = P.eye > .9 ? P.eye : 1.62 * HSC; T.x0 = P.x; T.z0 = P.z; T.y0 = P.y; T.mx = T.mz = 0; T.pitch = P.pitch; T.yaw0 = P.yaw; T.pull = 0; T.shut = 0; T.close = 0; T.rolled = false; ROLL.k = 0; ROLL.need = false; T.step = false; T.straight = T.laid = false; T.heave = false; T.aim = 0; if (ph === 'lift') { const p = BODY63.target; T.data = bodyLike(p); T.rest = false; T.want = T.data.bodyDNA63.uid; T.prop = p; T.own = p.own16 === 'lift16' ? 0 : p.own16; T.wait = 0; T.held = 0; SEEN.t = SEEN.n = 0; T.lx = p.rx116 ?? p.cx; T.ly = p.y; T.lz = p.rz116 ?? p.cz; T.lie = p.ryaw116 ?? (p.rot || 0) * Math.PI / 2; BODY63.dur = V.dur; V.st.lifts++; }
    else { T.data = BODY63.carry; T.rest = false; T.want = 0; T.prop = null; BODY63.dur = Math.max(BODY63.dur, V.down); V.st.lowers++; const w = grave(); T.straight = !!w; if (w) { T.lx = w.x; T.lz = w.z; T.ly = w.y; T.lie = HH.bury16.bodyYaw(w); T.side = Math.sin(T.lie) * Math.cos(P.yaw) - Math.cos(T.lie) * Math.sin(P.yaw) >= 0 ? 1 : -1; beside(T.lx, T.lz, Math.sin(T.lie), Math.cos(T.lie)); } else { const s = BODY63.drop, a = s && s.lift16 ? s.yaw16 : P.yaw; T.lx = s && s.lift16 ? s.cx : P.x - Math.sin(a) * .62; T.lz = s && s.lift16 ? s.cz : P.z - Math.cos(a) * .62; T.ly = s ? s.y : P.y; T.lie = a + T.side * Math.PI / 2; T.yaw = a;
      /* and you go up to the place on your knee, square to them, as you do to lift (25 Dec 2026: the place was 74 cm ahead and an arm is 60: they were put down out of your hands) */ const ax = Math.sin(T.lie), az = Math.cos(T.lie); beside(T.lx + ax * .12, T.lz + az * .12, ax, az); T.side = ax * Math.cos(T.yaw) - az * Math.sin(T.yaw) >= 0 ? 1 : -1; T.aim = 1; } T.laid = !T.data.living63; } }
  /* ---------- a place to lay somebody: as long as they are, level, dry, and at your feet ----------
     The old rule (011) took the first free cell in front, up to two metres above you: beside a rock they went up on the ledge over your head (the first strand, 25 Dec 2026). */
  const FLOOR = { x: 0, y: 0, z: 0, yaw16: 0, cx: 0, cz: 0, lift16: 1 }, TURNS = [0, .4, -.4, .8, -.8, 1.25, -1.25, 1.75, -1.75, 2.3, -2.3, Math.PI];
  const top = (x, z) => groundY(Math.floor(x), Math.floor(z)) + 1;
  function floor() {
    for (let q = 0; q < 2; q++) for (const o of TURNS) { const a = P.yaw + o, x = P.x - Math.sin(a) * .74, z = P.z - Math.cos(a) * .74, y = top(x, z), ax = Math.cos(a), az = -Math.sin(a), tol = q ? 1.02 : .3; if (Math.abs(y - P.y) > (q ? 1.05 : .62) || y <= SEA + .9 || waterAt(x, y + .1, z)) continue; let ok = true;
      for (const s of [-.85, -.45, .45, .85]) { const X = x + ax * s, Z = z + az * s; if (X < 1 || Z < 1 || X >= SX - 2 || Z >= SZ - 2 || Math.abs(top(X, Z) - y) > tol || coll(X, Math.max(y, top(X, Z)) + .06, Z, .16, .5)) { ok = false; break; } } if (!ok) continue;
      for (let r = 0; r < 2; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { const X = Math.floor(x) + i, Z = Math.floor(z) + j; if (r && !i && !j || Math.abs(groundY(X, Z) + 1 - y) > .1 || canPlaceProp(PROP_TYPES.body, X, y, Z, 0) !== null) continue; FLOOR.x = X; FLOOR.y = y; FLOOR.z = Z; FLOOR.yaw16 = a; FLOOR.cx = x; FLOOR.cz = z; return FLOOR; } }
    return null;
  }
  { const was = bodyDropSpot63; bodyDropSpot63 = function () { try { if (V.on && BODY63.carry && !BODY63.carry.living63 && !BODY63.carry.hog118) { if (BODY63.phase === 'lower' && BODY63.drop) return BODY63.drop; const s = floor(); if (s) return s; const o = was.apply(this, arguments); return o && Math.abs(o.y - P.y) > 1.1 ? null : o; } } catch (e) { bad(e); } return was.apply(this, arguments); }; }
  const grave = () => { try { const B = HH.bury16.state; return B.lay || null; } catch (_) { return null; } };
  /* the fall they died in (040) is over: it would hold them to where it left them */
  function loose(d) { try { const R = RAG119.byUid.get(d.bodyDNA63.uid); if (R) { R.on = false; rag119Stop(R.e); } } catch (_) {} }
  const LIKE = { bodyDNA63: null, bodyAge63: 30, victim: '', living63: null }; function bodyLike(p) { LIKE.bodyDNA63 = corpseDNA63(p); LIKE.bodyAge63 = p.bodyAge63 || 30; LIKE.victim = p.victim; LIKE.living63 = null; return LIKE; }
  /* the place to kneel: beside the middle of them, square to them, on the side you are already on, if you can stand there */
  function beside(x, z, ax, az) { const l = Math.hypot(ax, az) || 1; ax /= l; az /= l; let nx = -az, nz = ax; if ((P.x - x) * nx + (P.z - z) * nz < 0) { nx = -nx; nz = -nz; } const X = x + nx * V.side, Z = z + nz * V.side; T.yaw = Math.atan2(nx, nz); T.x = X; T.z = Z; let ok = Math.hypot(X - P.x, Z - P.z) < 2.2; try { /* a wall or a trunk stops you; ground that slopes does not (it counts as blocked at the knee, also where you stand) */ if (ok && (Math.abs(groundY(Math.floor(X), Math.floor(Z)) + 1 - P.y) > 1.1 || bodyBlocked111(X, P.y + .8, Z, .2, .7, false) && !bodyBlocked111(P.x, P.y + .8, P.z, .2, .7, false))) ok = false; } catch (_) {} T.step = ok; if (!ok) T.yaw = Math.atan2(-(x - P.x), -(z - P.z)); }
  function placed() { loose(T.data);   /* the first frame after they were read: which way round they come up */ const w = qFrom, x = 2 * (w[0] * w[1] - w[2] * w[3]), z = 2 * (w[1] * w[2] + w[0] * w[3]); beside(pFrom[0] + x * .12, pFrom[2] + z * .12, x, z); T.side = x * Math.cos(T.yaw) - z * Math.sin(T.yaw) >= 0 ? 1 : -1; T.aim = 1; T.ly = Math.min(T.ly, pFrom[1] - .06);
    const X = w[0], Y = w[1], Z = w[2], W = w[3], fx = -2 * (X * Z + Y * W), fy = -2 * (Y * Z - X * W), fz = -(1 - 2 * (X * X + Y * Y)); ROLL.y[0] = x; ROLL.y[1] = 1 - 2 * (X * X + Z * Z); ROLL.y[2] = z; const l = Math.hypot(x, z) || 1; let nx = -z / l, nz = x / l; if (nx * Math.sin(T.yaw) + nz * Math.cos(T.yaw) < 0) { nx = -nx; nz = -nz; } ROLL.nx = nx; ROLL.nz = nz; let a = Math.atan2(fx * nx + fz * nz, fy); if (a > 1.9) a -= Math.PI * 2; ROLL.a0 = a; ROLL.need = Math.abs(a) > 1; ROLL.k = 0; if (ROLL.need) BODY63.dur += V.turn; }
  /* they were not drawn, so nothing was read (behind you, or hidden): they lie the plain way, at the place and turn the prop has */
  function unread() { loose(T.data); T.want = 0; T.rest = false; const x = Math.sin(T.lie), z = Math.cos(T.lie); pFrom[0] = T.lx; pFrom[1] = T.ly + .1; pFrom[2] = T.lz; ROLL.need = false; ROLL.k = 1; beside(T.lx, T.lz, x, z); T.side = x * Math.cos(T.yaw) - z * Math.sin(T.yaw) >= 0 ? 1 : -1; T.aim = 1; }
  const snd = (k, v) => { try { effect112(k, { level: v, cooldown: 0 }); } catch (_) {} };
  function tick(dt) {
    const ph = BODY63.phase, fp = V.on && !thirdPerson63() && !IN.on;
    if (fp && ph === 'lift' && BODY63.target && T.prev !== 'lift') begin('lift'); if (fp && ph === 'lower' && BODY63.carry && T.prev !== 'lower') begin('lower');
    if (T.prev === 'lift' && ph !== 'lift' || T.prev === 'lower' && ph !== 'lower') end(T.prev); T.prev = ph;
    if (!BODY63.carry && ph !== 'lift') { if (T.on && !ph) { T.on = false; T.data = null; } return; }
    if (ph === 'lift' && T.ph === 'lift' && fp) {
      if (T.rest && !T.aim) placed(); else if (!T.aim) { T.held += dt; if (++T.wait > 8) unread(); else BODY63.t = Math.min(BODY63.t, .02); } if (T.prop) { T.prop.own16 = T.rest ? 'lift16' : T.own; T.prop.lift63 = 0; /* they are read lying on the ground, not on the old lift's way up */ }
      const turn = ROLL.need && T.aim ? V.turn : 0, one = Math.max(.1, BODY63.dur - turn), at = BODY63.t, hold = cl(at - .2 * one, 0, turn), k = T.k = cl((at - hold) / one, 0, 1); T.pull = 0;
      if (turn && hold > 0 && hold < turn) { const h = hold / turn; ROLL.k = ss((h - .34) / .44); T.pull = Math.min(ss(h / .32), 1 - ss((h - .86) / .14) * .5); if (!T.rolled && h > .4) { T.rolled = true; snd('stepSand', .4); } } else ROLL.k = T.aim ? !turn ? ss(k / .2) : hold >= turn ? 1 : 0 : 0;
      T.e = Math.min(ss(k / .2), 1 - ss((k - .6) / .34)); T.u = cl((k - .18) / .27, 0, 1); T.c = T.rest || k > .2 ? .06 * Math.sin(Math.PI * cl((k - .46) / .1, 0, 1)) + ss((k - .55) / .39) : 0; if (!T.heave && k > .46) { T.heave = true; snd('stepSand', .34); } if (T.heave === true && k > .57) { T.heave = 2; snd('stepGravel', .26); }
      go(ss(k / .2), ss((k - .6) / .34));
    } else if (ph === 'lower' && T.ph === 'lower' && fp) {
      const k = T.k = cl(BODY63.t / (BODY63.dur || 1), 0, 1); const eyes = !(T.data && (T.data.living63 || T.data.bodyDNA63 && T.data.bodyDNA63.shut16 && !T.shut)) && !T.straight, q = eyes ? k / .72 : k;   /* .72 of the time is the setting down; the rest is your hand on their face and getting up */
      const up = eyes ? ss((k - .87) / .13) : ss((k - .76) / .24); T.e = Math.min(ss(q / .34), 1 - up); T.c = 1 - ss((q - .1) / .46); T.u = 1 - cl((q - .58) / .2, 0, 1); if (!T.heave && q > .55) { T.heave = true; snd('stepSand', .4); }
      if (eyes) { T.close = Math.min(ss((k - .56) / .1), 1 - ss((k - .82) / .09)); T.shut = ss((k - .68) / .1); if (T.shut > .5 && T.data && T.data.bodyDNA63 && !T.data.bodyDNA63.shut16) T.data.bodyDNA63.shut16 = 1; }
      go(ss(q / .34), up);
    } else if (BODY63.carry && (!ph || ph === 'toss16')) { if (T.data !== BODY63.carry) { T.data = BODY63.carry; if (!T.on) { T.on = true; T.grow = 0; T.rest = false; T.lx = P.x - Math.sin(P.yaw) * .6; T.lz = P.z - Math.cos(P.yaw) * .6; T.ly = P.y; T.side = 1; T.lie = P.yaw + Math.PI / 2; } } T.on = true; T.ph = ''; T.u = 1; T.k = 1; T.grow = Math.min(1, T.grow + dt / .7); T.c = ss(T.grow); P.pitchLift16 = 0; }
    /* they swing with your step and lag behind your turns */
    const sp = Math.min(1, Math.hypot(P.vx || 0, P.vz || 0) / 1.6), b = P.bob || 0, ty = wrap(P.yaw - T.yw) / Math.max(dt, .008); T.yw = P.yaw; T.bob = Math.sin(b * 2) * sp; T.sag += ((Math.abs(Math.sin(b)) * sp) - T.sag) * Math.min(1, dt * 9); let q = Math.min(dt, .1); const want = cl(ty * .05, -.4, .4) + Math.sin(b) * .16 * sp; while (q > 1e-6) { const h = Math.min(q, 1 / 90); q -= h; T.rv += (34 * (want - T.roll) - 4.2 * T.rv) * h; T.roll += T.rv * h; }
  }
  T.yw = 0;
  /* in: how far you have got to them; up: how far you have straightened again. Your eyes stay on them until you are up */
  function go(i, up) { P.eye = T.eye - (T.eye - V.kneel + .05 * ss(T.u * 1.4)) * T.e; P.vx = P.vz = 0; P.sprint = false; if (!T.aim && T.ph === 'lift') { T.x0 = P.x; T.z0 = P.z; T.yaw0 = P.yaw; T.pitch = P.pitch; return; }
    /* and leaning in over them as the arms go under */ const lean = T.step ? V.over * ss(T.u * 1.4) : 0; if (T.step) { P.x = T.x0 + (T.x - Math.sin(T.yaw) * lean - T.x0) * i; P.z = T.z0 + (T.z - Math.cos(T.yaw) * lean - T.z0) * i; }
    /* along them, as far as their face */ if (T.ph === 'lower' && (T.close > 0 || T.mx || T.mz)) { const s = .3 * T.close, ax = Math.sin(T.lie) * s, az = Math.cos(T.lie) * s; if (T.step) { P.x += ax; P.z += az; } else { P.x += ax - T.mx; P.z += az - T.mz; } T.mx = ax; T.mz = az; } P.yaw = T.yaw0 + wrap(T.yaw - T.yaw0) * i; const m = T.ph === 'lift' ? pFrom : null, fx = T.ph === 'lower' ? .5 * T.close : 0, x = m ? m[0] : T.lx + Math.sin(T.lie) * fx, z = m ? m[2] : T.lz + Math.cos(T.lie) * fx, y = (m ? m[1] : T.ly) + .1, a = cl(-Math.atan2(P.y + P.eye - y, Math.max(.3, Math.hypot(x - P.x, z - P.z) - .14)), -.95, .2), q = T.pitch + (a - T.pitch) * i; P.pitch = q + (-.36 - q) * up; }
  function end(ph) { if (T.ph !== ph) return; P.eye = T.eye; if (T.prop && props.includes(T.prop)) T.prop.own16 = T.own; T.prop = null; if (BODY63.carry && BODY63.carry.own16 === 'lift16') BODY63.carry.own16 = T.own; if (ph === 'lift') { if (BODY63.carry) { T.data = BODY63.carry; T.grow = 1; T.c = 1; T.ph = ''; T.want = 0; } else T.on = false; }
    else { const d = T.data; T.on = !!BODY63.carry; T.ph = ''; if (!BODY63.carry && d && !d.living63 && !T.straight) { /* they lie exactly where you let them down */ let p = null, bd = 9; for (const q of props) if (q.tid === 'body' && q.victim === d.victim) { const D = Math.hypot(q.cx - T.lx, q.cz - T.lz); if (D < bd) { bd = D; p = q; } } if (p && bd < 1.9) { p.rx116 = T.lx; p.rz116 = T.lz; p.ryaw116 = T.lie; } } if (!BODY63.carry) T.data = null; } }
  HH.on('tick:filter', (r, dt) => { if (running && !bmOn && !paused) try { tick(dt || 0); } catch (e) { bad(e); } return r; }, { id: 'lift16/tick', owner: 'claudeA', order: 99470 });
  HH.on('startGame:before', () => { T.on = false; T.data = T.prop = null; T.ph = T.prev = ''; T.want = 0; T.grow = 1; }, { id: 'lift16/reset', owner: 'claudeA', order: 180351 });
  return Object.assign(V, { floor, tick, state: T, arms, limb, lit, loose, bones, hold: HOLD, from: FROM, to: TO });
})();
/* ===================== [LIFT 16] END ===================== */
