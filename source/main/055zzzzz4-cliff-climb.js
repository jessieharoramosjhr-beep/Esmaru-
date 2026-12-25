/* ===================== [CLIFF CLIMB v1.14.14] BEGIN =====================
   055zzzzz4-cliff-climb.js · CLIFF16: a rock face climbed hand over hand (docs/LANDING-CRAWL.md, "Up the rock").
   Jessie, 24 Dec 2026, on the landing (055zzzzz): "you should also be able to swim, run, and climb (let's pretend the
   clifs are climbable, I mean they are but not intentionally)".
   What: PK119 (040) already climbs a wall up to about 4.3 m in one scripted move, if there is room to stand on top. A shore
   cliff is taller than that, leans, and has ledges too narrow to stand on, so she stuck to it or slid off by accident.
   While CLIFF16.on is set (the crawl's leg sets it) she holds any face steeper than she can walk: the left stick takes her
   up, down and sideways, she stays against the rock as it leans in and out, her arms tire, and at a ledge with room to
   stand PK119's own mantle takes her over it. Rock she can vault or step onto is still PK119's.
   Why it is her way out and not theirs: the islanders kept their granaries in steep places that were hard to reach, as
   protection against raids [S] (docs/LANDING-CRAWL.md). [G] the speeds, the tiring, how much worse wet hands and rain are.
   How: the body box goes up the face a few centimetres at a time through the same collision everyone walks with
   (pk119Blocked), then back in against the rock. No path is scripted, so it works on any island's cliffs.
   Hooks: wraps updatePlayer (outermost: a climb owns the body while it lasts), pk119OnJump (A at a face) and pk119Start (a
   tall scripted climb becomes this one while it is on). C117_POSE.climb16 and its hands (055zzzzw). onGrip(loud): a hand
   takes hold, for the sound of whoever is driving.
   Save: none. Frame rules: one state object; the ledge probe ten times a second, only on the rock; nothing when off.
   ===================== */
const CLIFF16 = (() => {
  const UP = .74, DOWN = .95, SIDE = .5, GRIP = .4, COST = 5.2, HANG = 1.3, HUG = .03, REACH = .85, NEAR = .45, LIFT = .75, PULL = .32;
  const A = { on: false, fx: 0, fz: 1, yaw: 0, ph: 0, half: 0, t: 0, probe: 0, y0: 0, v: 0, x0: 0, y1: 0, z0: 0, x: 0, y: 0, z: 0, lean: 0, leanT: 0, gap: .3, gapT: .3 };
  const api = { on: false, a: A, wet: 0, onGrip: null, starts: 0, tops: 0, slips: 0, drops: 0, metres: 0, top: 0, err: null };
  const hit = (x, y, z) => pk119Blocked(x, y, z, .07, .05);
  const body = (x, y, z) => pk119Blocked(x, y, z, P.hw || .27, P.h || 1.5);
  // How far ahead a face stands that is too steep to walk: rock at the knee within reach, and at the hip and the chest no
  // further back than it would be on a face leaning away as far as LEAN (walking stops at 56 degrees, 001; this takes over
  // from 53, so no slope is left that is neither). -1: none.
  const LEAN = .68, first = (x, y, z, fx, fz, from, to) => { for (let s = from; s <= to; s += .08) if (hit(x + fx * s, y, z + fz * s)) return s; return -1; };
  function face(fx, fz, reach, x, y, z) {
    if (x === undefined) { x = P.x; y = P.y; z = P.z; }
    const from = (P.hw || .27) + .02, a = first(x, y + .4, z, fx, fz, from, reach || REACH); if (a < 0) return -1;
    return first(x, y + 1.3, z, fx, fz, from, a + LEAN + .04) < 0 || first(x, y + .85, z, fx, fz, from, a + LEAN * .5 + .08) < 0 ? -1 : a;
  }
  // How the rock slopes in front of her: the gap to it at her shins and at her chest. The body is drawn lying along it.
  const gap = h => { for (let s = .08; s < 1.3; s += .06) if (hit(P.x + A.fx * s, P.y + h, P.z + A.fz * s)) return s; return 1.3; };
  function slope() { const a = gap(.35), b = gap(1.25); A.gapT = Math.min(.6, a); A.leanT = Math.max(-.2, Math.min(.7, Math.atan2(b - a, .9))); }
  // Up to the rock, over the foot of it where it leans, to where she can take a first hold: her feet leave the ground (or
  // the water) there. Left in SPOT; false where the rock will not take her. The hint asks the same question (can), so it
  // never offers a face that A then refuses.
  const SPOT = { x: 0, y: 0, z: 0 };
  function place(fx, fz, reach) {
    if (face(fx, fz, reach) < 0) return false;
    let x = P.x, y = P.y + .06, z = P.z;
    for (let k = 0; k < 70 && face(fx, fz, NEAR, x, y, z) < 0; k++) {
      if (!body(x + fx * HUG, y, z + fz * HUG)) { x += fx * HUG; z += fz * HUG; }
      else if (y < P.y + LIFT && !body(x, y + .05, z)) y += .05;
      else break;
    }
    if (face(fx, fz, REACH, x, y, z) < 0 || body(x, y + .3, z)) return false;
    SPOT.x = x; SPOT.y = y; SPOT.z = z; return true;
  }
  const can = (fx, fz, reach) => api.on && !A.on && !PK119.a && place(fx, fz, reach);
  // The place is found first; tick() pulls her there over PULL seconds.
  function begin(fx, fz, reach) {
    if (!api.on || A.on || PK119.a || !running || P.flying || P.stam < 6 || !place(fx, fz, reach)) return false;
    A.x0 = P.x; A.y1 = P.y; A.z0 = P.z; A.x = SPOT.x; A.y = SPOT.y; A.z = SPOT.z;
    A.on = true; A.fx = fx; A.fz = fz; A.yaw = Math.atan2(-fx, -fz); A.t = 0; A.probe = .1; A.y0 = P.y; A.v = 0; A.half = Math.floor(A.ph * 2);
    P.vx = P.vy = P.vz = 0; P.onGround = false; P.sprint = false; api.starts++; A.lean = A.leanT = 0; A.gap = A.gapT = .3;
    api.onGrip?.(.5);
    return true;
  }
  function end(why) { A.on = false; api.top = Math.max(api.top, P.y - A.y0); api[why]++; PK119.eat = true; }
  // Letting go, or arms that are done: the ordinary fall takes over (and the ordinary landing).
  function release(slip) { if (!A.on) return; end(slip ? 'slips' : 'drops'); P.x -= A.fx * .06; P.z -= A.fz * .06; P.vx = -A.fx * .8; P.vz = -A.fz * .8; P.vy = 0; P.onGround = false; }
  function tick(dt) {
    { const k = Math.min(1, dt * 7); A.lean += (A.leanT - A.lean) * k; A.gap += (A.gapT - A.gap) * k; }
    if (A.t < PULL) {   // the first pull, in against the rock
      A.t += dt; const k = Math.min(1, A.t / PULL), e = k * k * (3 - 2 * k), up = Math.min(1, e * 1.35);
      P.x = A.x0 + (A.x - A.x0) * e; P.z = A.z0 + (A.z - A.z0) * e; P.y = A.y1 + (A.y - A.y1) * up; P.vx = P.vy = P.vz = 0; P.onGround = false; A.v = .5;
      if (A.t >= PULL) slope();
      return;
    }
    let kx = 0, kz = 0; try { [kx, kz] = kbMove(); } catch (_) {}
    const ix = Math.max(-1, Math.min(1, inp.mx + kx)), iz = Math.max(-1, Math.min(1, inp.mz + kz)), wet = 1 + .45 * api.wet;
    // Each reach takes hold, then pulls: the rise comes in pulls, one a hand.
    const pull = .45 + 1.1 * Math.sin(Math.PI * ((A.ph * 2) % 1)) ** 2, v = Math.abs(iz) < .15 ? 0 : iz > 0 ? UP * iz * pull / wet : DOWN * iz * pull;
    const s = Math.abs(ix) < .25 ? 0 : SIDE * ix * pull;
    A.t += dt; A.v = Math.hypot(v, s);
    if (!isCreative()) P.stam = Math.max(0, P.stam - dt * wet * (A.v ? COST * (.5 + .5 * Math.abs(iz)) : HANG));
    P.vx = P.vy = P.vz = 0; P.onGround = false;
    if (P.stam <= 0) return release(true);
    const x0 = P.x, y0 = P.y, z0 = P.z, n = Math.max(1, Math.ceil(Math.abs(v) * dt / .04));
    for (let i = 0; i < n; i++) {
      const ny = P.y + v * dt / n;
      if (!body(P.x, ny, P.z)) P.y = ny;
      else if (v > 0 && !body(P.x - A.fx * .06, ny, P.z - A.fz * .06)) { P.x -= A.fx * .06; P.z -= A.fz * .06; P.y = ny; }   // the rock leans out over her
      else if (v < 0) { P.onGround = true; end('drops'); return; }   // her feet are on something
    }
    if (s) { const rx = -A.fz * s * dt, rz = A.fx * s * dt; if (!body(P.x + rx, P.y, P.z + rz)) { P.x += rx; P.z += rz; if (face(A.fx, A.fz, 1) < 0) { P.x -= rx; P.z -= rz; } } }
    for (let k = 0; k < 6 && !body(P.x + A.fx * HUG, P.y, P.z + A.fz * HUG); k++) { P.x += A.fx * HUG; P.z += A.fz * HUG; }
    const m = Math.hypot(P.x - x0, P.y - y0, P.z - z0); api.metres += m; A.ph += m / (2 * GRIP);
    const half = Math.floor(A.ph * 2); if (half !== A.half) { A.half = half; api.onGrip?.(Math.abs(iz)); }
    if (P.y > (SW119.surf ?? -1e9) + .05) { SW119.swim = SW119.wade = false; P.inWater = P.headWater = false; }
    if ((A.probe -= dt) > 0) return;
    A.probe = .1; slope();
    // A ledge she can stand on, chest high or lower: over it. No face left in front of her: she is standing on it.
    const p = pk119Probe(A.fx, A.fz, P.y, 1.35, REACH);
    if (v >= 0 && p && p.stand && p.head && p.H > .2 && p.H <= 1.3) { end('tops'); start0(p.H <= .72 ? 'step' : 'mantle', p); return; }
    if (face(A.fx, A.fz, 1) < 0 && !hit(P.x + A.fx * .5, P.y + .5, P.z + A.fz * .5)) end('tops');
  }
  const start0 = pk119Start;
  pk119Start = function (kind, p) {
    if (api.on && (kind === 'climb' || kind === 'grab') && begin(p.fx, p.fz)) return true;
    return start0.apply(this, arguments);
  };
  { const old = pk119OnJump; pk119OnJump = function () { return old.apply(this, arguments) || begin(-Math.sin(P.yaw), -Math.cos(P.yaw)); }; }
  { const old = updatePlayer; updatePlayer = function (dt) {
      if (A.on) try { if (api.on) { tick(dt); return; } release(); } catch (e) { api.err = api.err || String(e && e.stack || e); A.on = false; }
      return old.apply(this, arguments);
    }; }
  // On the rock: one hand reaching up while the other holds at the chest, the knee across from it drawn up. k is the climb's
  // own phase (0..1, left then right), so she moves only as far as she climbs.
  const NOPLANT = Object.freeze([0, 0]), LEGS = [0, 0, 0, 0];
  C117_POSE.climb16 = (P0, D, k, t) => {
    const s = Math.sin(k * Math.PI * 2), l = .5 + .5 * s, r = .5 - .5 * s, tr = S.reduce ? 0 : .02 * Math.sin(t * 21);
    P0.plant = NOPLANT; if (!P0.legs) P0.legs = LEGS;
    P0.P0[1] = -A.lean; P0.T1[0] = -.06; P0.T1[1] = .1 * s; P0.H1[0] = .3 + .5 * Math.max(0, A.lean); P0.H1[1] = -.08 * s;
    const up = .95 * A.lean;   // leaning in, she still reaches up the rock, where she can see her hands
    P0.la = 1.85 + .8 * l + up + tr; P0.lf = 1.0 - .7 * l; P0.lz = .02;
    P0.ra = 1.85 + .8 * r + up - tr; P0.rf = 1.0 - .7 * r; P0.rz = -.02;
    P0.legs[0] = .35 + .75 * r; P0.legs[1] = -.7 - .9 * r; P0.legs[2] = .35 + .75 * l; P0.legs[3] = -.7 - .9 * l;
  };
  try { HANDMOTION16.table.climb16 = { l: 'reach', r: 'reach', w: Object.freeze([-.35, -.35]), clip: '', amp: 0, shake: .25, roll: Object.freeze([-1.75, 1.75]), turn: Object.freeze([.5, -.5]) }; } catch (_) {}
  // The drawn body for a face like this: her line kept an arm's bend off the rock
  // (OFF, square to it) from feet to head, and where that puts her eyes. EYE: her knees are drawn up, so she hangs lower
  // than she stands; measured on the drawn body (.22 m), or her hands are below the picture.
  const HIP = .8, HEAD = .66, EYE = .6, OFF = .46, S = { x: 0, y: 0, z: 0, ex: 0, ey: 0, ez: 0 };
  api.seat = () => {
    const sn = Math.sin(A.lean), cs = Math.cos(A.lean), f = sn * HIP + Math.max(-.3, A.gap - OFF / cs), e = f + sn * HEAD - .28;
    S.x = P.x + A.fx * f; S.z = P.z + A.fz * f; S.y = P.y - HIP * (1 - cs);
    S.ex = P.x + A.fx * e; S.ez = P.z + A.fz * e; S.ey = S.y + EYE + HEAD * cs;
    return S;
  };
  api.begin = begin; api.can = can; api.face = face; api.release = release;
  api.trace = () => ({ on: api.on, up: A.on, y: +(P.y - A.y0).toFixed(2), ph: +A.ph.toFixed(2), starts: api.starts, tops: api.tops, slips: api.slips, drops: api.drops, metres: +api.metres.toFixed(2), top: +api.top.toFixed(2), err: api.err });
  return api;
})();
/* ===================== [CLIFF CLIMB v1.14.14] END ===================== */
