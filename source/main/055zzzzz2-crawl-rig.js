/* ===================== [CRAWL RIG v1.14.13] BEGIN =====================
   055zzzzz2-crawl-rig.js · CRAWLRIG16: her body on the ground while she crawls from the landing (055zzzzz, CRAWL16).
   Jessie, 23 Dec 2026, sent notes on crawl rigs: combine an IK skeleton with ground detection "so the character's limbs
   adapt to uneven terrain rather than clipping into the floor", keep it light for phones; then "doable".
   What, for the belly-crawl pose (C117_POSE.crawl16) only, as a pass after the rig is written (rig97Write):
     - Her hands are planted. A hand lands on the sand where she reaches to and stays there while she pulls herself up to
       it: two-bone IK on each arm, solved in the clavicle's own frame from the rig's bone lengths. A hand steps when it is a
       stride away from where she would reach to, one hand at a time, the one furthest from it first (so they alternate).
       While a hand swings forward it lifts clear of the sand. Planted, it lies flat, fingers dug in (055zzzzw's 'claw'
       shape), and shakes; swinging, it is half open.
     - The shoulder reaches too: a hand reaching past the arm's length swings the collarbone round toward it (the
       shoulder blade comes forward with a long reach), so a hand lands well ahead of her face and shows in first person;
       as she pulls up to it the shoulder settles back.
     - Opposite limbs go together: as the left hand reaches, the right knee draws up; as the left hand pulls, that leg
       pushes out straight again.
     - The body lies along the ground: her head is held at the camera, the pelvis rests on the sand behind it, so the torso
       pitches with the slope (the pelvis height is held by feedback: each frame the drawn hip is measured against the
       ground under it). Across a bank her chest rolls until both shoulders are as high over the sand under them. The knees go down onto the ground (a one-angle solve at the hip), and the shin of a leg that is not
       drawn up is laid down behind the knee (a one-angle solve at the knee).
     - The standing leg solver is off for this pose (A.plant [0, 0]): it would plant her feet as if she stood.
   Why: a crawl cycle drawn in the air reads as swimming; on a slope it floats over the ground or sinks into it, and in
   first person her hands passed through the sand.
   Research: Jessie's notes (23 Dec, pasted): two-bone IK with world-space targets for hands and knees; ground snapping by
     height lookups under each limb; a step when a limb is too far from its rest spot; opposite limbs paired; the pelvis
     height from the planted limbs; spine and head free of the hands. FM 21-75 on the low crawl; the collarbone's swing at
     the breastbone, about 35 degrees forward and back in all (docs/LANDING-CRAWL.md).
     The rig's own planted-foot solve (rig106FootLock in 025) is the same method for legs and was the model for this one.
   Hooks: wraps rig97Write (only o.pose117 === 'crawl16' while 055zzzzz drives it); wraps drawHumanMesh to keep 023's
     turning spring off her crawling body (it turns with her view); HH.on('poseBones:pose') for the hand shapes. Driven by
     055zzzzz: plan(P, still) each frame of the crawl, lens (the first-person camera), k() for the pose's sway, plants (the
     sand sound as each hand lands), reset() and stop().
   Save: none. Frame rules: nothing allocated per frame (objects and typed arrays built once, then scalars); one body;
     about seventy matrix products and ten height lookups a frame while she crawls; nothing at all otherwise.
   ===================== */
const CRAWLRIG16 = (() => {
  const api = { on: true, active: false, err: null, n: 0, lens: null, pitch: 0, roll: 0, hroll: 0, drawL: 0, drawR: 0, stroke: -1, seat: true, steps: [0, 0], plants: 0 };
  // Tuning ([G]): the furthest a hand reaches ahead of its shoulder and the share of her arm's length it reaches to; how
  // far inside the shoulder; how far it pulls back, as a share of that reach, before it steps again (to a little behind
  // the shoulder); how long a swing takes and how high it lifts; the wrist and knee joints rest that far over the sand;
  // the hip joint that far up; the head joint that far behind and under the camera; how far a drawn-up leg opens at the
  // hip and turns out at the knee; how much further the shoulder reaches (metres) and how far the collarbone may swing
  // for it; how far her chest may roll to lie along a bank.
  const REACH = .45, ARM = .97, IN = .04, STEP = 1.2, SWING = .3, LIFT = .14, WRIST = .045, KNEE = .06, ANKLE = .07,
    PELVIS = .13, HEAD_F = .06, HEAD_U = .05, OPEN = 1.15, TURN = Math.PI / 2, PRO = .06, PRO_A = .4, ROLL = .45, HROLL = 0,
    NOPLANT = Object.freeze([0, 0]);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const hand = () => ({ x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: 0, cx: 0, cy: 0, cz: 0, u: 1, sw: false, d0: 0, st: .25, flat: 1 });
  const H = [hand(), hand()], SH = new Float32Array(6), SO = new Float32Array(6), LEG = new Float32Array(4), SHUT = new Float32Array(2), OUT = new Float32Array(16);
  const ROT = new Float32Array(16), PROA = new Float32Array(2), RY = new Float32Array(16); ROT[15] = 1; RY[5] = 1; RY[15] = 1;
  let last = 0, init = false, shOk = false, yaw = 0, fx = 0, fz = -1, rx = 1, rz = 0, SUB = null, lx0 = 0, lz0 = 0, armLen = .4, dt0 = 0;
  const gy = (x, z) => c117Gy(x, z);

  // The bones under each joint the pass moves, in the rig's own order (parents first), built once.
  function subs() {
    if (SUB || typeof RIG97 === 'undefined' || !RIG97.par || !RIG97.order) return SUB;
    const under = root => { const k = new Uint8Array(56), out = []; for (const i of RIG97.order) if (i === root || (RIG97.par[i] >= 0 && k[RIG97.par[i]])) { k[i] = 1; out.push(i); } return Int16Array.from(out); };
    SUB = { clav: [under(16), under(17)], arm: [under(3), under(5)], hand: [under(19), under(21)], thigh: [under(7), under(9)], shin: [under(8), under(10)],
      body: under(0).filter(i => i !== 0) };
    return SUB;
  }
  function redo(list) {
    const w = HM.w, par = RIG97.par, B = HU.bones;
    for (let n = 0; n < list.length; n++) { const i = list[n]; hMul(w[i], w[par[i]], api.L[i]); B.set(w[i], i * 16); }
  }

  // Where hand i would reach to now: ahead of its shoulder, a little inside it, as far as her arm goes down to the sand
  // there, with the shoulder reaching too (the arm is measured each frame from the drawn one: about 0.31 m from shoulder
  // to wrist on this body). OUT: x, z, reach.
  function ideal(i) {
    const s = i ? 1 : -1, bx = SH[i * 3] - s * rx * IN, bz = SH[i * 3 + 2] - s * rz * IN, top = SH[i * 3 + 1], R = ARM * armLen + PRO;
    let r = .3;
    for (let n = 0; n < 2; n++) { const dh = top - (gy(bx + fx * r, bz + fz * r) + WRIST); r = clamp(Math.sqrt(Math.max(0, R * R - dh * dh)), .12, REACH); }
    OUT[0] = bx + fx * r; OUT[1] = bz + fz * r; OUT[2] = r;
  }
  function plantAt(h, x, z) { h.x = h.cx = x; h.z = h.cz = z; h.y = h.cy = gy(x, z) + WRIST; h.u = 1; h.sw = false; h.flat = 1; h.d0 = ahead(h); h.st = STEP * OUT[2]; }
  function ahead(h) { const i = h === H[0] ? 0 : 1; return (h.x - SH[i * 3]) * fx + (h.z - SH[i * 3 + 2]) * fz; }
  // A swing: the hand comes up and forward first and goes down onto the sand last (forward on an ease-out, the lift at its
  // height about 60% through), so a reach shows in the lower view before the hand lands.
  function swingAt(h, i, u) {
    ideal(i); const tx = OUT[0], tz = OUT[1], e = 1 - (1 - u) * (1 - u);
    h.cx = h.fx + (tx - h.fx) * e; h.cz = h.fz + (tz - h.fz) * e;
    h.cy = h.fy + (gy(tx, tz) + WRIST - h.fy) * ease(u) + LIFT * Math.sin(Math.PI * Math.pow(u, .7));
    h.flat = Math.abs(2 * u - 1) ** 2;
    return u >= 1;
  }

  // Each frame of the crawl (055zzzzz actor()): the steps, the knees, and the hands' points for the pass.
  api.plan = function (P, still) {
    if (!api.on) return;
    const now = performance.now() / 1000, gap = now - last; last = now;
    // Planted afresh when a crawl starts (055zzzzz calls reset) or she is put somewhere else (a retry from the sand).
    if (Math.hypot(P.x - lx0, P.z - lz0) > 2) api.reset();
    lx0 = P.x; lz0 = P.z; api.active = true;
    const dt = clamp(gap, 0, .1); dt0 = dt;
    yaw = P.yaw; fx = -Math.sin(yaw); fz = -Math.cos(yaw); rx = Math.cos(yaw); rz = -Math.sin(yaw);
    if (!shOk) return;
    // Her shoulders where she is now: the last drawn body's shoulders, kept as offsets from her and her heading, so a body
    // that was not drawn for a while (a long frame, a test that draws only for a shot) still reaches from where she is.
    for (let i = 0; i < 2; i++) {
      const x = P.x + fx * SO[i * 3] + rx * SO[i * 3 + 1], z = P.z + fz * SO[i * 3] + rz * SO[i * 3 + 1];
      SH[i * 3] = x; SH[i * 3 + 1] = gy(x, z) + SO[i * 3 + 2]; SH[i * 3 + 2] = z;
    }
    if (!init) { ideal(0); plantAt(H[0], OUT[0], OUT[1]); ideal(1); plantAt(H[1], OUT[0] - fx * OUT[2] * STEP * .5, OUT[1] - fz * OUT[2] * STEP * .5); init = true; }
    // A test pins a reach (.25 the left hand, .75 the right): that hand coming down at the end of its reach, the other
    // planted and pulled in.
    if (api.stroke >= 0) {
      const a = api.stroke < .5 ? 0 : 1;
      for (let i = 0; i < 2; i++) {
        ideal(i); const h = H[i], back = OUT[2] * STEP;
        if (i !== a) { plantAt(h, OUT[0] - fx * back * .8, OUT[1] - fz * back * .8); h.d0 += back * .8; continue; }
        h.sw = true; h.fx = OUT[0] - fx * back; h.fz = OUT[1] - fz * back; h.fy = gy(h.fx, h.fz) + WRIST; swingAt(h, i, .85); h.u = .85;
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const h = H[i]; if (!h.sw) continue;
        h.u = Math.min(1, h.u + dt / SWING);
        if (swingAt(h, i, h.u)) { plantAt(h, OUT[0], OUT[1]); api.plants++; }
      }
      // A step: one hand at a time, the one furthest from where it would reach to, once it is past its stride. Never
      // while she holds still for the light (still): her hands stay pressed into the sand. A hand left far behind (a
      // long frame, a turn on the spot) is put down where it should be.
      let best = -1, far = 0;
      for (let i = 0; i < 2; i++) {
        const h = H[i]; if (h.sw) continue;
        ideal(i); const d = Math.hypot(h.x - OUT[0], h.z - OUT[1]), st = STEP * OUT[2];
        if (d > 2.5 * st + .2) { plantAt(h, OUT[0], OUT[1]); continue; }
        if (d > st && d > far) { far = d; best = i; }
      }
      if (best >= 0 && !still && !H[0].sw && !H[1].sw) { const h = H[best]; h.sw = true; h.u = 0; h.fx = h.x; h.fy = h.y; h.fz = h.z; api.steps[best]++; }
    }
    // Opposite limbs: the knee across from a hand draws up as that hand reaches, and pushes out as it pulls.
    for (let i = 0; i < 2; i++) {
      const h = H[i], k = h.sw ? ease(h.u) : clamp(1 - (h.d0 - ahead(h)) / Math.max(.05, h.st), 0, 1);
      if (i) api.drawL += (k - api.drawL) * Math.min(1, dt * 12); else api.drawR += (k - api.drawR) * Math.min(1, dt * 12);
    }
    api.n++;
  };
  // On from the first frame of a crawl until 055zzzzz says it is over (the trees, caught, or the act ends); by frames, not
  // by the clock, since a frame can be long (a test draws one only for a screenshot).
  api.live = () => api.on && api.active;
  api.reset = () => { init = false; shOk = false; api.pitch = 0; api.roll = 0; api.hroll = 0; api.drawL = api.drawR = 0; SHUT[0] = SHUT[1] = 0; };
  // The pose's stroke (k) from the steps, so her chest, hips and head sway with the hand that reaches: sin(2πk) is +1 as
  // the left hand reaches (the right knee drawn), -1 as the right does.
  api.k = () => Math.asin(clamp(api.drawR - api.drawL, -1, 1)) / (2 * Math.PI);
  api.stop = () => { api.active = false; api.reset(); };
  // The pose (C117_POSE.crawl16) asks for the slope and the legs.
  api.legs = function (A) {
    A.plant = NOPLANT;
    if (!api.live()) return;
    A.P0[1] += api.pitch; A.T1[1] += api.roll;
    const dl = api.drawL, dr = api.drawR;
    A.legs[0] = .06 + .3 * dl; A.legs[1] = -.2 - 1.4 * dl; A.legs[2] = .06 + .3 * dr; A.legs[3] = -.2 - 1.4 * dr;
    LEG[0] = A.legs[0]; LEG[1] = A.legs[1]; LEG[2] = A.legs[2]; LEG[3] = A.legs[3];
  };

  // ---------- the pass after the rig ----------
  function seat() {
    const w = HM.w, B = HU.bones, Lz = api.lens; if (!Lz) return;
    const dx = Lz.x - fx * HEAD_F - w[2][12], dy = Lz.y - HEAD_U - w[2][13], dz = Lz.z - fz * HEAD_F - w[2][14];
    if (dx * dx + dy * dy + dz * dz > 1) return;
    for (let i = 0; i < 56; i++) { w[i][12] += dx; w[i][13] += dy; w[i][14] += dz; B[i * 16 + 12] += dx; B[i * 16 + 13] += dy; B[i * 16 + 14] += dz; }
  }
  // Two bones from the shoulder: the elbow from the reach (law of cosines), then the swing (about X) and the spread
  // (about Z) that point the arm at the hand, in the clavicle's frame (the rig writes the upper arm as Ry·Rx·Rz).
  // The collarbone swings the shoulder toward a hand past the arm's reach: the turn about its own joint (the breastbone
  // end) that points it toward the hand, as far as the gap needs, up to PRO_A.
  function shoulder(i, reach) {
    const L = api.L, cl = i ? 17 : 16, up = i ? 5 : 3, h = H[i], C = HM.w[cl], U = HM.w[up];
    const ax = U[12] - C[12], ay = U[13] - C[13], az = U[14] - C[14], bx = h.cx - C[12], by = h.cy - C[13], bz = h.cz - C[14];
    const gap = Math.hypot(h.cx - U[12], h.cy - U[13], h.cz - U[14]) - reach, c = Math.hypot(ax, ay, az);
    PROA[i] = 0;
    if (gap <= 0 || c < .02) return;
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, nl = Math.hypot(nx, ny, nz);
    if (nl < 1e-6) return;
    const th = Math.min(gap / c, PRO_A, Math.atan2(nl, ax * bx + ay * by + az * bz));
    let qx = C[0] * nx + C[1] * ny + C[2] * nz, qy = C[4] * nx + C[5] * ny + C[6] * nz, qz = C[8] * nx + C[9] * ny + C[10] * nz;
    const ql = Math.hypot(qx, qy, qz) || 1; qx /= ql; qy /= ql; qz /= ql;
    const co = Math.cos(th), si = Math.sin(th), t = 1 - co, R = ROT;
    R[0] = t * qx * qx + co; R[1] = t * qx * qy + si * qz; R[2] = t * qx * qz - si * qy;
    R[4] = t * qx * qy - si * qz; R[5] = t * qy * qy + co; R[6] = t * qy * qz + si * qx;
    R[8] = t * qx * qz + si * qy; R[9] = t * qy * qz - si * qx; R[10] = t * qz * qz + co;
    hMul(L[cl], L[cl], R); PROA[i] = th;
    redo(SUB.clav[i]);
  }
  function arm(i) {
    const L = api.L, cl = i ? 17 : 16, up = i ? 5 : 3, fo = i ? 6 : 4, tw = i ? 20 : 18, hd = i ? 21 : 19, h = H[i];
    const C = HM.w[cl], U = HM.w[up], F = L[fo], T = L[tw], W = L[hd];
    const s2 = C[0] * C[0] + C[1] * C[1] + C[2] * C[2];
    const Lu = Math.hypot(F[12], F[13], F[14]), Lf = Math.hypot(T[12] + W[12], T[13] + W[13], T[14] + W[14]);
    armLen = Math.sqrt(s2) * (Lu + Lf);
    shoulder(i, armLen * .99);
    const dx = h.cx - U[12], dy = h.cy - U[13], dz = h.cz - U[14];
    let lx = (C[0] * dx + C[1] * dy + C[2] * dz) / s2, ly = (C[4] * dx + C[5] * dy + C[6] * dz) / s2, lz = (C[8] * dx + C[9] * dy + C[10] * dz) / s2;
    const d0 = Math.hypot(lx, ly, lz) || 1e-6, d = clamp(d0, Math.abs(Lu - Lf) + .02, Lu + Lf - .004), k = d / d0;
    lx *= k; ly *= k; lz *= k;
    const cf = clamp((d * d - Lu * Lu - Lf * Lf) / (2 * Lu * Lf), -1, 1), bend = Math.acos(cf);
    const uy = -Lu - Lf * cf, uz = -Lf * Math.sin(bend), sz = Math.asin(clamp(lx / Math.max(1e-4, -uy), -1, 1));
    const sx = Math.atan2(lz, ly) - Math.atan2(uz, uy * Math.cos(sz));
    hTRS(L[up], L[up][12], L[up][13], L[up][14], sx, 0, sz);
    hTRS(L[fo], F[12], F[13], F[14], bend, 0, 0);
    redo(SUB.arm[i]);
    // A planted hand lies level on the sand, pointing the way she reaches.
    if (h.flat > .01) {
      const M = HM.w[tw], a0 = Math.atan2(W[6], W[5]);
      let a = Math.atan2(-M[5], M[9]);
      if ((-Math.cos(a) * M[4] - Math.sin(a) * M[8]) * fx + (-Math.cos(a) * M[6] - Math.sin(a) * M[10]) * fz < 0) a += Math.PI;
      a = a0 + clamp(wrap(a - a0), -1.2, 1.2) * h.flat;
      hTRS(L[hd], W[12], W[13], W[14], a, 0, 0);
      redo(SUB.hand[i]);
    }
  }
  // One angle at the hip puts the knee on the ground under it; one at the knee lays the shin down behind it. A leg that
  // draws up opens out along the sand instead (FM 21-75's low crawl): the hip opens so the knee slides up beside her, the
  // knee turns out so the shin lies on its inner side and the foot stays down; a leg that pushes lies straight back, toes
  // dug in. On this rig a negative splay opens the left leg, a positive one the right.
  function solve(C, jy, len, gyv, t0, sp) {
    const sc = Math.hypot(C[0], C[1], C[2]) || 1, c0 = C[1] / sc, c1 = C[5] / sc, c2 = C[9] / sc;
    const q = ((jy - gyv) / (sc * len) + c0 * Math.sin(sp)) / Math.cos(sp), R = Math.hypot(c1, c2);
    if (R < 1e-4) return t0;
    const phi = Math.atan2(c2, c1), ac = Math.acos(clamp(q / R, -1, 1)), a = phi + ac, b = phi - ac;
    const t = Math.abs(wrap(a - t0)) < Math.abs(wrap(b - t0)) ? a : b;
    return t0 + clamp(wrap(t - t0), -.9, .9);
  }
  // The turn at the knee (about the thigh's length) that puts the ankle at height T, for a knee bent by k.
  function turn(C, ky, len, T, k, w0) {
    const sc = Math.hypot(C[0], C[1], C[2]) || 1, c0 = C[1] / sc, c1 = C[5] / sc, c2 = C[9] / sc, sk = Math.sin(k);
    const R = Math.hypot(c0, c2);
    if (R < 1e-4 || Math.abs(sk) < .2) return w0;
    const q = -((T - ky) / (sc * len) + c1 * Math.cos(k)) / sk, phi = Math.atan2(c0, c2), ac = Math.acos(clamp(q / R, -1, 1));
    const a = phi + ac, b = phi - ac, w = Math.abs(wrap(a - w0)) < Math.abs(wrap(b - w0)) ? a : b;
    return w0 + clamp(wrap(w - w0), -.6, .6);
  }
  function leg(i) {
    const L = api.L, th = i ? 9 : 7, sh = i ? 10 : 8, ft = i ? 24 : 22, w = HM.w, Lt = L[th], Ls = L[sh], Lft = L[ft];
    const draw = i ? api.drawR : api.drawL, side = i ? -1 : 1, sp = side * (.05 - OPEN * ease(draw) * (1 - SHUT[i]));
    const lenS = Math.hypot(Ls[12], Ls[13], Ls[14]), lenF = Math.hypot(Lft[12], Lft[13], Lft[14]);
    // Twice: the knee moves aside as the hip opens, and the sand under it can be higher or lower there.
    let t = LEG[i * 2];
    for (let n = 0; n < 2; n++) {
      hTRS(Lt, Lt[12], Lt[13], Lt[14], t, 0, sp); redo(SUB.thigh[i]);
      const K = w[sh]; t = solve(w[0], w[th][13], lenS, gy(K[12], K[14]) + KNEE, LEG[i * 2], sp);
    }
    hTRS(Lt, Lt[12], Lt[13], Lt[14], t, 0, sp); redo(SUB.thigh[i]);
    // Across a steep bank the sand beside her falls away or rises: a knee drawn up to the side hung 0.30 m over it, or sank
    // into it. That leg opens only as far as its knee still finds the ground, and lies back along the bank for the rest.
    const off = w[sh][13] - gy(w[sh][12], w[sh][14]) - KNEE;
    SHUT[i] = clamp(SHUT[i] + (off > .07 || off < -.06 ? 1 : off < .04 && off > -.03 ? -.5 : 0) * dt0 * 3, 0, .85);
    // The shin: straight back and laid down while the leg pushes; turned out and lying on its side once it draws up.
    const k0 = LEG[i * 2 + 1], out = ease(clamp((draw - .15) / .35, 0, 1)), A = w[ft], K = w[sh];
    let k = k0, tw = 0;
    if (out < 1) { const s = solve(w[th], K[13], lenF, gy(A[12], A[14]) + ANKLE, k0, 0); k = k0 + (Math.min(-.05, s) - k0) * (1 - out); }
    if (out > 0) tw = out * turn(w[th], K[13], lenF, gy(A[12], A[14]) + ANKLE, k, side * TURN);
    hTRS(Ls, Ls[12], Ls[13], Ls[14], k, tw, 0);
    redo(SUB.shin[i]);
  }
  // Across a bank her hips should lie along it too: the whole body turned about the pelvis's own long axis (the rig's
  // root has no roll of its own when she lies face down), so a leg drawn up and out on the uphill side opens along the
  // slope and its knee reaches the sand there (on a steep bank, 23 Dec, island 114137314, it sank 0.30 m into it).
  // OFF (HROLL 0): tried on that bank it ran to its limit and lifted the other leg 0.56 m off the sand with the shin
  // pointing up; the legs' solves need to be checked against a rolled pelvis first (docs/LANDING-CRAWL.md).
  function hips(base) {
    const L = api.L, c = Math.cos(api.hroll), s = Math.sin(api.hroll);
    if (Math.abs(api.hroll) < 1e-4) return;
    RY[0] = c; RY[2] = -s; RY[8] = s; RY[10] = c;
    hMul(L[0], L[0], RY); hMul(HM.w[0], base, L[0]); HU.bones.set(HM.w[0], 0);
    redo(SUB.body);
  }
  function pass(L, base) {
    if (!subs()) return;
    api.L = L;
    if (base) hips(base);
    if (api.seat) seat();
    const w = HM.w;
    SH[0] = w[3][12]; SH[1] = w[3][13]; SH[2] = w[3][14]; SH[3] = w[5][12]; SH[4] = w[5][13]; SH[5] = w[5][14]; shOk = true;
    for (let i = 0; i < 2; i++) {
      const dx = SH[i * 3] - lx0, dz = SH[i * 3 + 2] - lz0;
      SO[i * 3] = dx * fx + dz * fz; SO[i * 3 + 1] = dx * rx + dz * rz; SO[i * 3 + 2] = SH[i * 3 + 1] - gy(SH[i * 3], SH[i * 3 + 2]);
    }
    // The pelvis on the sand behind her head: the slope the pose tilts her by next frame (about 0.45 m from hip to head,
    // so a radian moves the hip that far; a quarter of a second to settle, whatever the frame rate).
    const hip = w[0], err = hip[13] - (gy(hip[12], hip[14]) + PELVIS);
    api.pitch = clamp(api.pitch + clamp(err, -.15, .15) * 2.2 * Math.min(1, dt0 * 6), -.8, .95);   // (up to a 54 degree bank: at .6 her hips hung over a steep one)
    // Across a bank she lies along it: her chest rolls (the pose's twist down the spine, 023) until both shoulders are as
    // high over the sand under them. The step is the gap over how fast a roll about the chest's long axis closes it.
    const C1 = w[1], al = Math.hypot(C1[4], C1[5], C1[6]) || 1, vx = SH[3] - SH[0], vz = SH[5] - SH[2];
    const kr = (C1[6] * vx - C1[4] * vz) / al, gap = (SH[4] - gy(SH[3], SH[5])) - (SH[1] - gy(SH[0], SH[2]));
    if (Math.abs(kr) > .05) api.roll = clamp(api.roll - clamp(gap / kr, -.3, .3) * Math.min(1, dt0 * 4), -ROLL, ROLL);
    // The hips the same way, from the two hip joints over the sand under them (the roll above is the chest's on top).
    const W0 = w[0], a0 = Math.hypot(W0[4], W0[5], W0[6]) || 1, HL = w[7], HR = w[9], hx = HR[12] - HL[12], hz = HR[14] - HL[14];
    const kh = (W0[6] * hx - W0[4] * hz) / a0, hg = (HR[13] - gy(HR[12], HR[14])) - (HL[13] - gy(HL[12], HL[14]));
    if (Math.abs(kh) > .03) api.hroll = clamp(api.hroll - clamp(hg / kh, -.3, .3) * Math.min(1, dt0 * 4), -HROLL, HROLL);
    if (!init) return;
    arm(0); arm(1); leg(0); leg(1);
    api.L = null;
  }
  { const old = rig97Write; rig97Write = function (base, L, D, dn, o, A) {
      const r = old.apply(this, arguments);
      if (o && o.pose117 === 'crawl16' && api.live()) try { pass(L, base); } catch (x) { api.err = api.err || String(x && x.stack || x); api.L = null; }
      return r;
    };
    try { window.rig97Write = rig97Write; } catch (_) {} }
  // Her body turns with her eyes while she crawls. 023 turns every body after its yaw on a spring, the way a person turns
  // on the spot, head first (nat95State: bodyYaw, headYaw); lying down in first person that drew her body up to half a
  // radian off her view as she turned (a probe, 23 Dec), and the hands, planted by her view, reached across it. The hands
  // stepping round after her are the turn.
  { const old = drawHumanMesh; drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, o) {
      if (o && o.pose117 === 'crawl16' && dn && api.live() && typeof nat95State === 'function') {
        const s = nat95State(dn.uid); s.bodyYaw = s.headYaw = yaw; s.bodyW = 0; s.turnK = 0;
      }
      return old.apply(this, arguments);
    };
    try { window.drawHumanMesh = drawHumanMesh; } catch (_) {} }
  // Planted hands dig in; a swinging hand is half open; both shake (she is terrified).
  HH.on('poseBones:pose', (A, D, dn, o) => {
    if (!o || o.pose117 !== 'crawl16' || !api.live() || !init) return;
    if (!o.handL16) o.handL16 = H[0].sw ? 'half' : 'claw';
    if (!o.handR16) o.handR16 = H[1].sw ? 'half' : 'claw';
    o.shiver16 = Math.max(o.shiver16 || 0, S.reduce ? 0 : .3);
  }, { id: 'crawl-rig16-hands', owner: 'claudeA', order: 99000 });
  // For tests: each hand's point and state, the pitch, the knees' draw.
  api.trace = () => ({ init, steps: api.steps.slice(), plants: api.plants, armLen: +armLen.toFixed(3), pitch: +api.pitch.toFixed(3), drawL: +api.drawL.toFixed(2), drawR: +api.drawR.toFixed(2),
    shoulders: [+PROA[0].toFixed(2), +PROA[1].toFixed(2)], roll: +api.roll.toFixed(3), hroll: +(api.hroll || 0).toFixed(3), shut: [+SHUT[0].toFixed(2), +SHUT[1].toFixed(2)],
    hands: H.map(h => ({ sw: h.sw, u: +h.u.toFixed(2), at: [+h.cx.toFixed(2), +h.cy.toFixed(2), +h.cz.toFixed(2)], ground: +gy(h.cx, h.cz).toFixed(2) })), n: api.n, err: api.err });
  return api;
})();
/* ===================== [CRAWL RIG v1.14.13] END ===================== */
