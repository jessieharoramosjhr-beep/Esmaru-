/* ===================== [WADING v1.0] BEGIN · claudeA · walking into the water =====================
   Jessie, 23 Dec 2026: "Improve the water physics as well." "Make the movements extremly natural." "Research physics, gravity, anatomy."

   What was lacking: the water slowed everyone to one fixed share of their speed as soon as it reached the knee, not before and not more
   after; the legs went through it without a ring, a splash or a drop.
   Research: docs/research/movement/water-unfinished.md ("wading speed", "foot entry").
     [S] Postacchini 2020, over 200 people: walking speed = (.64 - .25 D) of the dry speed's scale, running = (1.28 - .85 D), D the depth in
         metres. So water to the shin takes a tenth of a walk and a seventh of a run, to the waist a third and more than half.
     [S] Fantozzi 2015: steps about 10 cm shorter in water, knee and hip bent more as the foot lands (040 has the high knees).
     [G] how much water a foot throws: by its speed and the depth. Ankle deep a runner throws most; over the knee the leg only pushes.
   How it works: at each footfall (055zzzzzz1 tells) a ring, a little foam and some drops where the foot goes in, and one behind where the
   other comes out; past the thigh a bow ripple off the body instead. Others who wade within a few metres do the same.
   Drawn by 055zzzzzz7's water. Cost: nothing on dry ground. HH.wading16.on = false turns it off.  Test: tests/wading.cjs */
HH.wading16 = (() => {
  const { sin, cos, abs, min, max, hypot, exp } = Math, API = { on: true, err: null, steps: 0 }, fail = e => { API.err = String(e && e.stack || e).slice(0, 300); };
  /* how deep they stand: from the water down to the ground you see their feet on. The ground they collide with is made of steps and can be
     40 cm over the drawn one; the feet follow the drawn one (055zzzzzz1), so the water has to as well */
  API.depth = () => { const w = SW119.surf; if (w == null) return 0; let g = null; try { g = rig97GroundY(P.x, P.z, P.y); } catch (_) {} return max(SW119.s || 0, g != null && P.onGround && P.y - g > 0 && P.y - g < .62 ? w - g : 0); };
  /* the share of the dry speed left at this depth (001 asks before it moves the player) */
  API.slow = v => {
    if (!API.on || SW119.surf == null) return P.inWater ? .55 : 1; const d = API.depth(); if (d < .04 || SW119.swim) return 1;
    const D = min(d, 1.35), r = min(1, max(0, (v - 1.9) / .7)), k = (1 - r) * max(.42, (.64 - .25 * D) / .64) + r * max(.22, (1.28 - .85 * D) / 1.28);
    return min(k, max(1.05, 8.8 * exp(-2.3 * D)) / max(.1, v));   /* the drag grows with the square of the speed, so however hard you run the water sets a limit: about 5.5 m/s at the shin, 3 at the knee, 1 at the waist [G] */
  };
  /* how deep anybody stands, asked by their walk (055zzzzzz1) as they come near; looked up six times a second */
  const WET = new Map();
  API.at = (uid, x, y, z, me) => {
    if (!API.on) return 0; if (me) return SW119.swim ? 0 : API.depth(); const T = performance.now(); let r = WET.get(uid); if (r && T - r.t < 160 && T >= r.t) return r.d; if (!r) { if (WET.size > 300) WET.clear(); WET.set(uid, r = { t: 0, d: 0 }); }
    r.t = T; const s = sw119Surface(x, y + .3, z); r.d = s == null ? 0 : max(0, min(1.6, s - y)); return r.d;
  };
  /* how much higher the foot swings. To the shin people lift it clear of the water, which costs less than pushing it through; deeper that no longer
     pays and it is pushed, the knee bent more than on land [S: Fantozzi 2015 the knee; G: the heights] */
  API.lift = d => { const u = min(1, max(0, (d - .26) / .6)); return d < .26 ? .72 * d : .187 - .09 * u * u * (3 - 2 * u); };
  /* the arms and the trunk, d deep. To the knee they swing as on land, a little less; deeper the elbows bend and come away from the sides, the hands ride
     just clear of the water, the trunk leans into it and the shoulders turn against the hips to push the legs through */
  API.arms = (A, d, k) => {
    let q = min(1, max(0, (d - .42) / .42)); q = q * q * (3 - 2 * q) * k; const s = sin(A.ph || 0), keep = 1 - .3 * min(1, d / .5) * k, up = min(.42, max(0, d - .95));   /* past the waist the elbows rise with the water */
    A.la = A.la * keep * (1 - q) + (.12 + .13 * s + .5 * up) * q; A.ra = A.ra * keep * (1 - q) + (.12 - .13 * s + .5 * up) * q; A.lf = A.lf * (1 - q) + (1.34 + .10 * s) * q; A.rf = A.rf * (1 - q) + (1.34 - .10 * s) * q; A.lz = A.lz * (1 - q) - (.44 + up) * q; A.rz = A.rz * (1 - q) + (.44 + up) * q;
    A.T1[0] -= .10 * q; A.H1[0] += .06 * q; A.T1[1] += s * .11 * q;
  };
  HH.on('poseBones:pose', function (A, D, dn, o) {
    try {
      if (!API.on || !o || !dn || !(A.m > .03) || HH.stride16?.cfg.on === false || S.walk119 === false || o.swimmer16 || o.viewmodel63 || o.armsOnly63 || o.eyes16 || o.fight || o.carry63 || o.corpse63 || o.livingCarried63 || o.hold116 || o.bound63 || o.aim || o.seat || o.ol119 || o.act && o.act.raw) return;
      const d = o.player63 ? API.at(0, 0, 0, 0, 1) : (WET.get(Number(dn.uid)) || WET.get(dn.uid) || { d: 0 }).d; if (d > .12) API.arms(A, d, min(1, A.m / .22));
    } catch (e) { fail(e); }
  }, { id: 'wading16@arms', owner: 'claudeA', order: 1193 });
  /* a body seen from outside is drawn after the sea: the sea has to go over its legs again */
  API.over = () => API.on && !SW119.swim && SW119.surf != null && API.depth() > .03 && running && !bmOn && !IN.on && thirdPerson63() && CAMERA63.dist >= .55;
  { const old = drawViewModel; drawViewModel = function () { const r = old.apply(this, arguments); try { if (API.over()) sw119FilmDraw(); } catch (e) { fail(e); } return r; }; }
  /* one foot goes into the water at x, z. d: depth, v: speed, fx fz: the way they go, side: -1 left, 1 right */
  function foot(x, z, y, d, v, fx, fz, side) {
    const W = HH.strokes16; if (!W?.on || !(d > .02)) return; API.steps++; const run = min(1, max(0, (v - 1.9) / 2.6)), shin = min(1, d / .16), sheet = d < .5 ? 1 - max(0, d - .22) / .28 : 0, rx = -fz, rz = fx, X = x + rx * side * .10, Z = z + rz * side * .10, a = .30 + .25 * min(1.4, v) + .7 * run;
    W.stir(X + fx * .16, Z + fz * .16, a * (.5 + .5 * shin), (.05 + .16 * min(1.4, v) + .75 * run) * (d > .7 ? .4 : 1));
    if (d < .75) W.stir(x - fx * (.32 + .2 * run) - rx * side * .1, z - fz * (.32 + .2 * run) - rz * side * .1, a * .55, .05 + .3 * run);
    const n = sheet > .02 ? (3 + 5 * min(1.4, v) + 26 * run) * sheet * (.35 + .65 * shin) | 0 : 0; if (n > 0) W.spray(X + fx * .12, y, Z + fz * .12, n, (.55 + .35 * v) * (.6 + .4 * shin), .35 + .28 * v, fx * v * .35, fz * v * .35, .006 + .004 * run);
  }
  API.foot = foot;
  let side = 1, bow = 0;
  { const old = sfx.step; sfx.step = function () { const r = old.apply(this, arguments); try { if (API.on && SW119.surf != null && !SW119.swim && !P.flying && !riding()) { const v = hypot(P.vx, P.vz), d = API.depth(); const G = HH.stride16?.player; side = G ? (G.lastFall ? 1 : -1) : -side; if (v > .15 && d > .02) foot(P.x, P.z, SW119.surf, d, v, P.vx / v, P.vz / v, side); } } catch (e) { fail(e); } return r; }; }
  { const old = updatePlayer; updatePlayer = function (dt) {
      const r = old.apply(this, arguments);
      try { if (API.on && !SW119.swim && SW119.surf != null && API.depth() > .55) { const v = hypot(P.vx, P.vz); bow -= dt * max(.25, v); if (v > .12 && bow <= 0) { bow = .22; HH.strokes16?.stir(P.x + P.vx / v * .24, P.z + P.vz / v * .24, .22 + .34 * min(1.4, v), .03 + .07 * min(1.4, v)); } } } catch (e) { fail(e); }
      return r;
    }; }
  /* the others: each half turn of their walk is a foot coming down */
  const SEEN = new Map();
  HH.on('drawHumanMesh:after', function (dn, a, b, c, x, y, z, yaw, an, mv, t, o) {
    try {
      if (!API.on || !dn || o && (o.player63 || o.viewmodel63 || o.armsOnly63 || o.corpse63 || o.swimmer16) || !(mv > .15)) return; const dx = x - P.x, dz = z - P.z; if (dx * dx + dz * dz > 14) return;
      const k = Math.floor((an || 0) / Math.PI), was = SEEN.get(dn.uid); if (was === k) return; if (SEEN.size > 60) SEEN.clear(); SEEN.set(dn.uid, k); if (was === undefined) return;
      const s = sw119Surface(x, y + .3, z); if (s == null || s - y < .03) return; const fx = -sin(yaw), fz = -cos(yaw); foot(x, z, s, s - y, o && o.spd > .1 ? min(4, o.spd) : 1.2, fx, fz, k & 1 ? 1 : -1);
    } catch (e) { fail(e); }
  }, { id: 'wading16@others', owner: 'claudeA', order: 70 });
  return API;
})();
/* ===================== [WADING v1.0] END ===================== */
