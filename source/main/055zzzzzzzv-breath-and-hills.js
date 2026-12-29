/* ===================== [BREATH AND HILLS 16] BEGIN · owner claudeA · HH.breath16 =====================
   Jessie, 29 Dec 2026, while her legs were being taught to stand on a hill: "research how a human would actually like react to that. Like, would they be breathing harder? Would that affect your stamina? Like, how
   would that actually play out in gameplay in what we have right now?" and "try to add what you find to just, like, the general game too, if you can."

   What it does, for everybody who is drawn near, whoever is played, in one place:
   - Work: what a body spends goes by its speed, by the slope under its feet and by the ground (walk, Minetti 2002; run and ground, HH.effort16). Old bodies have less to spend.
   - Breath follows work with a lag, in two parts: a jump in the first seconds, then a climb over a minute. So the breath is hardest at the top and after it, and it goes down more slowly than it came up. First it gets
     deeper, then faster. Chest and collarbones rise with it (023 had one breath for all, up to 34 a minute, and hardly to be seen).
   - Lisuna's own (AFTER16.exert: her shoulders, her first-person view, her recorded panting) took only her running speed; now a climb leaves her out of breath as well.
   - Whoever else is played (Mateo, a made character, free play) pays for a hill in breath and gives some speed back. Before, only she did (HH.effort16, HH.gait16), and they ran up a volcano as on a floor.
     Only a real hill. Until 1.14.56 every bump counted as a slope: two short runs over ordinary ground emptied the bar and the run stopped by itself (Jessie, 29 Dec 2026, on an iPhone 13: "I'm having a lot of
     complications when I'm running"). Now the slope is taken over about ten metres, the first 15 in a hundred are free, and a climb never takes more than a quarter of the speed.
   - Breath and falls (Jessie, the same evening: "see if this could connect to the fall system at all"), both ways. Blown, she loses her footing more easily, at the top of a climb and just after it above all, and has a
     little less time to catch herself (HH.footing16). And a fall knocks the wind out of whoever is played: for a moment there is no breath at all, then it comes back in gasps; until it has, no stamina comes back and
     there is less speed. A scrape costs next to nothing, a drop or a long roll takes most of what there was.
   Real minutes are pressed together about two to one, as her days are.
   Research, with what is sourced and what is a guess: docs/RUNNING.md, "Out of breath on a hill". Test: tests/breath-and-hills.cjs.
   A few multiplies a body and frame; nothing is made after a body's first frame. No save field. */
HH.breath16 = (() => {
  'use strict';
  const { min, max, exp, pow, hypot, sin, abs } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const CFG = { on: true, press: 2, lift: 1 };
  const B = { cfg: CFG, err: null, near: 0, me: { fast: 0, slow: 0, e: 0, x: 0 }, cost: 1, grade: 0, pace: 1, wind: 0, hold: 0, back: 1, falls: 0 };
  const fail = e => { if (!B.err) { B.err = String(e && e.stack || e).slice(0, 300); console.warn('breath16', e); } };
  /* === RULES BEGIN (tests/breath-and-hills.cjs runs these alone) === */
  /* joules for a kilogram and a metre, walking up a slope i: Minetti et al. 2002 [S] */
  function walkCost(i) { i = clamp(i, -.45, .45); return ((((280.5 * i - 58.7) * i - 76.8) * i + 51.9) * i + 19.6) * i + 2.5; }
  const runCost = i => 3.6 * HH.effort16.rules.hillCost(i);
  /* watts for a kilogram: 1.2 is a body at rest [S]. From a walk into a run between 1.9 and 2.4 m/s */
  function power(v, i, soil, low) { if (v < .1) return 1.2 + .5 * (low || 0); const r = ss(1.9, 2.4, v); return 1.2 + v * (soil || 1) * (walkCost(i) * (1 - r) * (1 + .55 * (low || 0)) + runCost(i) * r * (1 + .45 * (low || 0))); }
  /* low down (Jessie, 29 Dec 2026: "see how the footing would affect like crouching"): walking on bent hips and knees costs 50 to 60 percent more, running so nearly half as much again [S, docs/RUNNING.md "Low down"] */
  const low = () => { try { return CB.crouch && P.onGround ? 1 : 0; } catch (_) { return 0; } };
  /* how much of what this body has: a fit islander can keep about 16.5 W/kg going, an old one 9.5 [G, from oxygen uptakes of 48 and 28 ml] */
  const share = (w, old) => clamp((w - 1.2) / (15.3 - 7 * clamp(old || 0, 0, 1)), 0, 1.25);
  /* how hard it breathes in the end: with the work up to about two thirds, from there on faster than the work (the point where talking gets difficult) [S the bend, G its size] */
  const vent = x => clamp(.62 * x + 1.15 * max(0, x - .62), 0, 1);
  /* one body's breath, dt seconds on */
  function follow(M, x, dt) {
    const to = vent(x), p = CFG.press, f = .32 * to, s = .68 * to; M.x = x;
    M.fast += (f - M.fast) * (1 - exp(-dt * p / (f > M.fast ? 6 : 12))); M.slow += (s - M.slow) * (1 - exp(-dt * p / (s > M.slow ? 55 : 75 + 50 * M.slow))); M.e = M.fast + M.slow; return M.e;
  }
  const rate = e => 13 + 33 * pow(e, 1.15), deep = e => 1 + 4 * (1 - exp(-3 * e));   /* breaths a minute; how much deeper than at rest: depth comes first and levels off, then the rate goes up [S] */
  /* what a hill takes from whoever is played: the slope that counts, breath a second, and the share of the speed that is left. Ordinary uneven ground takes nothing [G, measured against 1.14.52 in tests/open-run.cjs] */
  const steep = i => max(0, i - .15);
  function toll(cost, run) { const c = max(0, cost - 1); return run ? -min(5, 2.5 * c) : -min(12, 6 * c); }
  const left = (cost, tired) => cost <= 1.05 ? 1 : max(.75, pow(cost, -(.2 + .1 * tired)));
  /* a fall of n out of a hundred: how long no breath comes, how long until it is right again (seconds), what it takes of her stamina, how much harder she breathes after it. The spasm is minutes in life [S], pressed together here [G] */
  function winded(n) { const k = ss(5, 34, n); return { k, hold: k > .02 ? .30 + 1.0 * k : 0, back: 1 + 4 * k, stam: 18 * k, e: .06 + .34 * k }; }
  /* out of breath, a body sways more and its feet land less surely [S]: 0 to 1 */
  const unsteady = e => ss(.38, .90, e);
  /* === RULES END === */
  B.rules = { walkCost, runCost, power, share, vent, follow, rate, deep, steep, toll, left, winded, unsteady };
  /* the wind knocked out of whoever is played */
  let fellAt = -1e9; B.knock = n => { if (!CFG.on || !(n > 0) || isCreative()) return; const t = performance.now(); if (t - fellAt < 400 && t >= fellAt) return; fellAt = t; const q = winded(n); B.falls++; B.hold = max(B.hold, q.hold); if (q.k > B.wind) { B.wind = q.k; B.back = q.back; } P.stam = max(0, P.stam - q.stam); B.me.fast = min(B.me.fast + q.e, max(0, 1.05 - B.me.slow)); B.me.e = B.me.fast + B.me.slow; };
  const heal = dt => { if (B.hold > 0) B.hold = max(0, B.hold - dt); else if (B.wind > 0) B.wind = max(0, B.wind - dt / B.back); };
  B.shaky = () => CFG.on && B.me.live ? unsteady(B.me.e) : 0;
  { const old = damagePlayer; damagePlayer = function (n, src) { const h = P.hp, r = old.apply(this, arguments); if (src === 'fall' && P.hp < h && !P.dead) try { B.knock((h - P.hp) * 3); } catch (e) { fail(e); } return r; }; }

  /* ---------- everybody near: asked by 023 for each body it draws. st: that body's state there; gap: seconds since it was last drawn ---------- */
  B.of = (dn, st, gap, v) => {
    if (!CFG.on) return null; const M = st.breath16 || (st.breath16 = { fast: 0, slow: 0, e: 0, x: 0 });
    const l = HH.stride16 && HH.stride16.people.get(dn.uid), F = l && l[0];
    if (mine(dn) && B.me.live) { M.fast = B.me.fast; M.slow = B.me.slow; M.e = B.me.e; M.still = B.hold > 0; return M; }
    const i = F && F.w > .3 ? F.inc : 0; follow(M, share(power(v, i, 1), F ? F.old : 0), clamp(gap, 0, 8)); return M;
  };
  let uid = null, years = 0, askAt = -1e9; function me() { const t = performance.now(); if (t - askAt > 500 || t < askAt) { askAt = t; try { uid = playerDNA().uid; const l = HH.stride16.people.get(uid); if (l && l[0]) years = l[0].old; } catch (_) { uid = null; } } return uid; }
  const mine = dn => dn.uid === me();

  /* ---------- the chest itself: the ribs come forward and a little out, on her own skin and clothes, without moving neck or arms ---------- */
  function ribs(dn) {
    const st = nat95State(dn.uid), M = st.breath16; if (!M || st.br95 == null || M.e < .02) return; const a = (deep(M.e) - 1) * .013 * CFG.lift * (S.reduce ? .5 : 1) * (.5 + .5 * sin(st.br95));
    for (let k = 0; k < 2; k++) { const o = (k ? 12 : 1) * 16, H = HU.bones, z = 1 + a * (k ? .8 : 1), x = 1 + a * .35; H[o] *= x; H[o + 1] *= x; H[o + 2] *= x; H[o + 8] *= z; H[o + 9] *= z; H[o + 10] *= z; }
  }
  { const old = rig97Write; rig97Write = function (base, L, D, dn, o, A) { const r = old.apply(this, arguments); if (CFG.on && dn && !(o && o.fight)) try { const l = HH.stride16.people.get(dn.uid); if (l && l[0].near) ribs(dn); } catch (e) { fail(e); } return r; }; try { window.rig97Write = rig97Write; } catch (_) {} }

  /* ---------- whoever is played ---------- */
  const foot = () => { if (P.flying || P.dead || IN.on || P.inWater) return false; try { return !(riding() || SW119.swim || PK119.a && !PK119.a.walk16 || BR119.tk || BR119.gnd); } catch (_) { return true; } };
  let x0 = 0, y0 = 0, z0 = 0, seen = false, cost = 1;
  function climb(dt) {   /* the slope over the last ten metres or so: a step, a stone or a bank of a metre is no hill */
    if (!seen) { seen = true; x0 = P.x; y0 = P.y; z0 = P.z; B.grade = 0; return; }
    if (!P.onGround) return; const ds = hypot(P.x - x0, P.z - z0), dy = P.y - y0; if (ds > 3 || abs(dy) > 3) B.grade = 0; else if (ds > .001) B.grade = clamp(B.grade + (clamp(dy / ds, -2, 2) - B.grade) * (1 - exp(-ds / 5)), -.6, .6); if (ds > .001 || ds === 0) { x0 = P.x; y0 = P.y; z0 = P.z; }
  }
  { const old = updatePlayer; updatePlayer = function (dt) {
      const E = HH.effort16; let her = false, on = false, s0 = 0, mx = 0, mz = 0; try { her = !!E && (E.on() || !!HH.gait16?.stepping); /* her own walk has said how fast already */ on = CFG.on && !her && !!E && !isCreative() && foot(); } catch (e) { fail(e); }
      if (on) { s0 = P.stam; mx = inp.mx; mz = inp.mz; const k = B.pace = left(cost, 1 - ss(.05, .5, s0 / 100)) * (B.grade < -.27 ? E.rules.brake(B.grade) : 1) * (1 - .2 * B.wind); inp.mx *= k; inp.mz *= k; } else B.pace = 1;
      let r; try { r = old.apply(this, arguments); } finally { if (on) { inp.mx = mx; inp.mz = mz; } }
      try {
        const t = clamp(+dt || 0, 0, .1), v = hypot(P.vx, P.vz), land = her || foot(); heal(t); if (on && B.wind > .5) P.stam = min(P.stam, s0); B.me.live = land && !isCreative();
        if (!land) { seen = false; cost = 1; follow(B.me, v > .5 && !P.flying ? .35 : 0, t); }
        else {
          climb(t); const i = her && E.on() ? E.grade : B.grade; me();
          if (on) { cost += (E.rules.hillCost(steep(B.grade)) - cost) * (1 - exp(-t * 5)); B.cost = cost; if (v > .8 && P.onGround) P.stam = clamp(P.stam + toll(cost, P.sprint) * t, min(s0, P.sprint ? 0 : 2), 100); } else cost = 1;
          follow(B.me, share(power(v * (!on ? 1 : P.sprint ? .75 : .42), i, her ? E.soil : 1, low()), years), t);   /* the others walk at 4.4 m/s in the old physics and run at 6.4: it counts as the walk and the run it is meant to be */
        }
      } catch (e) { fail(e); }
      return r;
    }; }
  B.reset = () => { B.me.fast = B.me.slow = B.me.e = 0; seen = false; cost = 1; B.grade = 0; B.wind = B.hold = 0; };
  B.trace = () => ({ e: +B.me.e.toFixed(3), x: +B.me.x.toFixed(2), bpm: Math.round(rate(B.me.e)), grade: +B.grade.toFixed(2), cost: +cost.toFixed(2), pace: +B.pace.toFixed(2), stam: Math.round(P.stam), wind: +B.wind.toFixed(2), hold: +B.hold.toFixed(2), err: B.err });
  return B;
})();
/* ===================== [BREATH AND HILLS 16] END ===================== */
