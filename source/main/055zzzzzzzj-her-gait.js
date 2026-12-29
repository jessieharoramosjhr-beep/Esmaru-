/* ===================== [HER GAIT 16] BEGIN · owner claudeA · HH.gait16 =====================
   Jessie, 28 Dec 2026, with a recording of the live game: "that is her normal walking speed, and it shouldn't be. That should be her
   running speed ... she doesn't have a normal walking speed", and: "you're supposed to be able to be like sneaky in the game, and
   you can't really do that if you're running everywhere ... you can't even tell the difference between when she's crouching and when
   she's not".
   What was wrong: on every walk of Lisuna's act (055zzzb, follow) a stick pushed over .72 was a sprint at 8.8 m/s, and a finger on
   the glass was always a stick pushed all the way, so nobody could walk. Spent after six seconds, the sprint then went off and on
   with every breath she got back (6.4, 4.4, 8.8 m/s, many times a second), and her body leaned into each of these starts.
   What it does now, on those walks:
   - The stick walks: .6 m/s for a touch of it, 1.8 pushed all the way (people walk 1.2 to 1.5 m/s, briskly 1.8 to 2 [S, docs/RUNNING.md]).
   - Running is asked for: L3 pressed once, and pressed once more to walk again (Jessie: "you only have to press the left
     joystick once and you don't have to hold it ... to get out, you just press once"); standing still does not end it. Shift held; on the glass a second finger held down.
     Jessie, the same evening: "when you use the joystick, you should just be walking. In order to run, you should have to press
     down the left joystick ... and then obviously both joysticks are the eagle eye." So it is the same on every walk, a chase too.
   - Crouched she is slower than walking: .45 to 1.15 m/s. A second finger tapped on the glass crouches and stands up.
     L3 while she is down: a low run, 3 m/s, still crouched (Jessie: "She should be able to run while she crouches, but not by
     default ... if you press the left joystick while you're crouching"). Going down always ends a run, so it is never on by itself.
     It costs breath, and Ivo and the men hear it (055zzzb, 055zzzzz: over 2.7 m/s is loud).
   - Breath: a run costs what it is harder than a pace she can hold (3.3 m/s on firm, level ground), and her top speed sinks with it in one smooth line,
     from 6.2 fresh to about 2 spent. Nothing switches off and on. (It was 8.8 on everything, uphill too: a champion's sprint, and people here
     are drawn at 85% of life size. Jessie: "she shouldn't be able to run like the Flash".)
   - The ground pushes back (HH.effort16, 055zzzzzzz7): what a metre costs here, by slope, ash, sand, lava, mud, wind and water, comes off
     her speed and out of her breath. Up a steep bank of ash a run is no faster than a walk.
     Uphill the pace she can hold comes down, so a climb takes breath walking too; downhill she is nearly a fifth faster, until it is so steep that she has to brake.
   - She gathers speed over a second instead of from one picture to the next, so her body leans as a body does.
   The walk still belongs to updatePlayer (001) and 043: only the stick they are given is worked out here. Nothing is made per frame.
   No save field. HH.gait16.cfg.on = false gives the old way back; cfg.always (window.__runs16, set by tests/xbox-pad.cjs) runs on the stick alone, for tests of other things. */
HH.gait16 = (() => {
  'use strict';
  const { min, max, abs, hypot, sqrt, pow } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const CFG = { on: true, always: !!window.__runs16, stroll: .6, walk: 1.8, creep: .45, low: 1.15, scurry: 3.0, jog: 2.7, top: 6.2, tired: 3.7, spent: 2.0, hold: 3.3, cost: 1.05, back: 2.4, floor: 3 };
  const G = { chase: false, paced: false, cfg: CFG, run: false, touch: false, v: 0, want: 0, mode: 'stand', ran: 0, asked: 0 };
  const WAY = { x: 0, z: 0 };   /* where a roll goes, in her own frame */
  let was = false, chord = false, before = false, low = false, k = 0, kx = 0, kz = 0, live = false, breath = 100, leg = 0, stood = false;
  /* how fast her breath lets her go: 1 is fresh, 0 is spent [G, the shape of a critical speed; docs/RUNNING.md] */
  function top(s) { return s > .25 ? CFG.tired + (CFG.top - CFG.tired) * ss(.25, .70, s) : CFG.spent + (CFG.tired - CFG.spent) * pow(max(0, s) / .25, .8); }
  function buttons(b, held) {
    const p = !!b[10], both = p && !!b[11];
    if (p && !was) { before = G.run; chord = false; if (!both) G.run = !G.run; }
    if (both && !chord) { chord = true; G.run = before; }   /* L3 and R3 together are the Eagle Eye */
    was = p; if (CB.crouch && !low) G.run = G.touch = false; low = CB.crouch;
    return G.run || G.touch || held.has('ShiftLeft') || held.has('ShiftRight');
  }
  /* once a picture, when the stick, the lens and the leg have had their say. trail: the leg, or null on the run after Aulinai */
  G.read = (trail, b, held, dt) => {
    G.chase = !trail; live = CFG.on && !trail?.run16; if (!live) { G.v = hypot(P.vx, P.vz); return; }
    if (trail !== leg) { HH.footing16?.leg(trail); leg = trail; if (stood && !trail?.noJump) { stood = false; if (CB.crouch) crouch111(false); } }   /* a new walk begins on her feet: a crouch left on from the walk before was the bent back in Jessie's recording */
    kx = inp.mx; kz = inp.mz; k = min(1, hypot(kx, kz)); const moving = k > .05, ask = buttons(b, held);
    const pace = trail?.pace < 1 ? trail.pace : 0, cap = trail?.cap || 0; G.paced = !!pace || !!cap;   /* cap: metres a second this walk is never faster than (the walk home past the four doors: nobody runs there) */ const go = kz > .3 && (ask || CFG.always && k > .5), u = clamp((k - .1) / .85, 0, 1);
    let v = !moving ? 0 : CB.crouch && !go ? CFG.creep + (CFG.low - CFG.creep) * u : go ? 0 : CFG.stroll + (CFG.walk - CFG.stroll) * u;
    if (go) { let t = top(clamp(P.stam / 100, 0, 1)); if (CB.crouch) t = max(CFG.low + .3, CFG.scurry * min(1, t / CFG.tired)); v = CB.crouch ? CFG.low + (t - CFG.low) * u : min(t, CFG.jog + (t - CFG.jog) * u); }
    const E = HH.effort16, on = E && E.on(), c = on ? E.cost : 1, f = HH.footing16;
    if (on && v > .1) { v = go ? E.rules.slowed(v, c, E.tiredness) * E.rules.brake(E.grade) : max(min(v, .75), v / pow(max(1, c), .3) * (1 - .25 * E.tiredness * min(1, max(0, E.grade) * 5))) * E.rules.brake(E.grade); E.want = v; }   /* what the hill, the ash and the wind leave of it */
    v *= HH.hurt16?.slow() || 1; if (f) v = f.speed(v, go);   /* a slip, or down */
    if (cap) v = min(v, cap); if (pace) v = min(v, 4.4 * (k * pace) * (k * pace));   /* a leg's own pace: what she carries, whom she leads, a hurt foot */
    G.want = v; G.mode = !moving ? 'stand' : CB.crouch ? go ? 'lowrun' : 'low' : go ? 'run' : 'walk'; P.sprint = go && !pace && !cap && !CB.crouch;
    if (go) G.ran += dt; if (moving && !go && !CB.crouch) G.asked += dt;
  };
  /* one fixed step of her: the stick that gives the speed worked out above */
  G.step = dt => {
    if (!live) return updatePlayer(dt);
    const sx = inp.mx, sz = inp.mz, down = HH.footing16?.steer(WAY); if (down) P.sprint = false; const x = down ? WAY.x : sx, z = down ? WAY.z : sz, sprint = P.sprint; breath = P.stam;   /* rolling: the hill steers */
    G.v = G.want < .05 ? 0 : clamp(G.want, max(0, G.v - 11 * dt), max(G.v, .8) + (G.v < 2 ? 7 : 5) * dt);
    if (sprint && P.stam < CFG.floor) P.stam = CFG.floor;
    const m = sprint ? (sqrt(5.76 + 25.6 * G.v) - 2.4) / 12.8 : sqrt(min(G.v, 4.4) / 4.4), h = hypot(x, z), f = h > .05 ? m / h / (HH.effort16?.on() ? G119.walk || 1 : 1) : 0;   /* 038 slows the stick on sand and lava by itself: that is in the cost here, so it is taken out again */   /* 001: 4.4 m² walking; 001 and 043 together 6.4 m² + 2.4 m running */
    inp.mx = x * f; inp.mz = z * f; G.stepping = true; try { updatePlayer(dt); } finally { G.stepping = false; inp.mx = sx; inp.mz = sz; }
    if (!isCreative() && P.onGround && !P.inWater) { const v = hypot(P.vx, P.vz), E = HH.effort16, on = E && E.on(), pace = v * (on ? E.cost : 1) * (CB.crouch ? HH.breath16 ? 1.55 : v > 1.6 ? 1.6 : 1.2 : 1) /* low down: docs/RUNNING.md */, hold = (CFG.hold + (on ? E.cfg.rhythm * E.flow : 0)) * (on ? E.rules.holds(E.grade) : 1);
      P.stam = clamp(breath + dt * (pace > hold ? -(pace - hold) * CFG.cost : (hold - pace) * CFG.back * (HH.breath16 ? 1 - HH.breath16.wind : 1)), sprint || CB.crouch ? min(breath, CFG.floor) : 0, 100); }
    if (sprint) P.sprint = true;
    HH.footing16?.tick(dt, G);
  };
  G.top = top; G.start = () => { HH.footing16?.reset(); G.run = G.touch = false; G.v = 0; was = true; low = CB.crouch; stood = low; };
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, glass = () => coarse && !document.body.classList.contains('pad');
  /* the words under the goal: how to run, until she has run once, and all through the run after Aulinai while she only walks */
  G.hint = (trail, lost) => {
    if (!CFG.on || CFG.always || trail?.run16 || trail?.pace < 1 || trail?.noJump) return '';
    if (!trail) return lost || G.mode === 'run' || G.mode === 'lowrun' ? '' : glass() ? 'Hold a second finger down · Run after her' : 'L3 / Shift · Run after her. Keep her in sight.';
    return G.ran < 1 && G.asked > 2 && G.asked < 14 ? glass() ? 'Hold a second finger down · Run · tap · Crouch' : 'L3 / Shift · Run · B / C · Crouch' : '';
  };
  G.trace = () => ({ mode: G.mode, want: +G.want.toFixed(2), v: +hypot(P.vx, P.vz).toFixed(2), run: G.run, stam: Math.round(P.stam), crouch: CB.crouch });
  return G;
})();
/* ===================== [HER GAIT 16] END ===================== */
