/* ===================== [HER RUN 16] BEGIN · owner claudeA · HH.effort16 =====================
   Jessie, 28 Dec 2026: "she runs really fast which is good but there's no resistance from the ground, wind, hills, she just runs
   fast as hell and it sounds like Minecraft". Then: "her stamina levels should affect how she runs too, if it's low she can't run
   as fast, starts panting, she'll run almost at a walking pace". Then: "Look at how professional runners and the indigenous
   runners do it I feel like that could be her thing".

   What it does, for Lisuna on her own feet (whoever else is played runs as before):
   - One number says how hard the way is: what a metre costs here against a metre of firm, level ground in still air. The hill comes
     from Minetti's curve, loose sand costs about half as much again, the wind goes by the square of what she runs into, rain
     makes earth heavy. She gives a part of it back in speed and pays the rest in breath, so a hill makes her slower AND tires her.
   - Her breath (P.stam) decides how fast she can go: fresh she sprints as fast as before; under two thirds it falls away
     smoothly; spent, a run is hardly more than a walk. Nothing switches off: the stick always answers at once.
   - Below a steady pace (4.5 m/s on firm, level ground) she gets breath back while she runs. Hold such a pace and after some seconds
     she finds her rhythm: short, quick, light steps, one breath to two strides, and the pace costs less. That is her own way
     of running, taken from people who run all day: even effort, walk the steep, run the flat and the way down.
   - Speed is built up over a second or two; a hard turn costs some of it.
   - What it looks like: into a hill and into the wind she leans, downhill she sits back with her arms out; in her rhythm she is
     upright and loose; tired, her trunk sinks and rolls, her arms drop and her steps get short.
   - What it sounds like: HH.steps16 (055zzzzzzz8). Breath: AFTER16 and HH.firstBody16 as before, now led by her stamina.
   Research, with what is sourced and what is a guess: docs/RUNNING.md. Test: tests/her-run.cjs.
   Hooks: 001 asks speed() and tire() before it moves her; 043 leaves its extra sprint out; 038's flat slowing is left out (it is in
   the cost here). Compare: ?run=old. Nothing is made per frame; the ground is looked up six times a second. No save field. */
HH.effort16 = (() => {
  'use strict';
  const { abs, min, max, exp, pow, hypot, sin, cos } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const CFG = { use: !/[?&]run=old\b/.test(typeof location !== 'undefined' ? location.search : ''), top: 8.8, tired: 4.6, spent: 2.2, steady: 4.5, rhythm: .5, drain: 1, floor: 2, back: 1.9 };
  const E = { cfg: CFG, err: null, cost: 1, hill: 1, soil: 1, air: 1, grade: 0, loose: 0, mud: 0, head: 0, wind: 0, tiredness: 0, flow: 0, want: 0, v: 0, run: 0, slog: 0, cap: CFG.top, step: 1, pace: 0 };
  let mine = false, whoAt = -1e9, soilAt = 0, airAt = 0, soilTo = 1, looseTo = 0, mudTo = 0, headTo = 0, x0 = 0, y0 = 0, z0 = 0, seen = false, wet = 1;
  const fail = e => { if (!E.err) { E.err = String(e && e.stack || e).slice(0, 300); console.warn('effort16', e); } };
  function her() { const t = performance.now(); if (t - whoAt > 250 || t < whoAt) { whoAt = t; try { mine = playerDNA()?.castId === 'orig.lisuna'; } catch (_) { mine = false; } } return mine; }
  /* on her own two feet, on land */
  E.on = () => { if (!CFG.use || !her() || P.flying || P.dead || isCreative()) return false; try { return !(riding() || SW119.swim || PK119.a || P.headWater); } catch (_) { return true; } };

  /* ---------- the pure rules (tests/her-run-rules.cjs runs these alone) ---------- */
  /* === RULES BEGIN === */
  /* energy to run a metre at a slope (rise over run), against the level: Minetti et al. 2002, measured from -.45 to +.45 [S] */
  function hillCost(i) { i = clamp(i, -.45, .45); return ((((155.4 * i - 30.4) * i - 43.3) * i + 46.3) * i + 19.5) * i / 3.6 + 1; }
  /* the air: cost rises with the square of the wind she meets (Pugh 1971 [S]); her size and the drag of her clothes [G] */
  function airCost(v, h) { const r = v + h; return (r * abs(r) - v * v) * .00195; }
  /* how fast her breath lets her go: 1 is fresh, 0 is spent [G, the shape of a critical speed] */
  function topFor(s) { return s > .25 ? CFG.tired + (CFG.top - CFG.tired) * ss(.25, .70, s) : CFG.spent + (CFG.tired - CFG.spent) * pow(max(0, s) / .25, .8); }
  /* what is left of a speed when a metre costs this much: a fresh body answers half with effort, a tired one can't */
  function slowed(v, cost, tired) { if (cost <= 1) return v * min(1.10, pow(1 / max(.4, cost), .16)); return max(min(v, 1.6), v / pow(cost, .5 + .35 * tired)); }
  /* a steep way down is held back, step by step */
  function brake(i) { return i < -.22 ? max(.62, 1 - 1.5 * (-.22 - i)) : 1; }
  /* === RULES END === */
  E.rules = { hillCost, airCost, topFor, slowed, brake };

  /* ---------- the way under her ---------- */
  function ground() {
    const g = IN.on ? null : g119At(P.x, P.z), rain = clamp((WX.r - .25) / .5, 0, 1); if (!g) { soilTo = 1; looseTo = mudTo = 0; return; }
    const sand = max(g.sand, g.black), firm = clamp((1.5 - (P.y - (E.sea ?? SEA))) / .7, 0, 1), earth = max(0, 1 - sand - g.picon - g.pebble - g.lava - g.rock - .7 * g.rope);
    looseTo = clamp(sand * (1 - .7 * firm) * (1 - .35 * rain) + g.picon * .8, 0, 1);   /* sand the sea has packed is firm; so, a little, is sand after rain */
    mudTo = earth * rain; soilTo = 1 + .55 * sand * (1 - .7 * firm) * (1 - .35 * rain) + .45 * g.picon + .40 * g.pebble + g.lava * (.10 + .30 * (1 - g.rope)) + .15 * g.field * (1 - g.rope) + .05 * g.grass + .35 * mudTo;
  }
  function air(dx, dz) { if (IN.on) { headTo = 0; return; }   /* the wind along the way she goes; at the height of a body, less behind a slope */
    const a = WEB16.W.dirFrom, g = g119At(P.x, P.z); E.wind = 9 * windNow() * (1 - .6 * (g ? g.lee : 0)); headTo = E.wind * (sin(a) * dx - cos(a) * dz);
  }
  /* after each step: what she really climbed over the last metre or so, and what she stands on */
  function after(dt) {
    if (!E.on()) { seen = false; E.v = 0; E.flow = 0; E.run = 0; E.slog = 0; E.step = 1; return; }
    const v = hypot(P.vx, P.vz); if (!seen) { seen = true; x0 = P.x; y0 = P.y; z0 = P.z; E.grade = 0; }
    if (P.onGround) { const ds = hypot(P.x - x0, P.z - z0), dy = P.y - y0;
      if (ds > 3 || abs(dy) > 3) { E.grade = 0; } else if (ds > .001) E.grade += (clamp(dy / ds, -6, 6) - E.grade) * (1 - exp(-ds / 1.1));
      E.grade = clamp(E.grade, -.7, .7); if (ds > .001 || ds === 0) { x0 = P.x; y0 = P.y; z0 = P.z; } }
    if ((soilAt -= dt) <= 0) { soilAt = .16; ground(); } if ((airAt -= dt) <= 0) { airAt = .2; if (v > .4) air(P.vx / v, P.vz / v); else headTo = 0; }
    const k = 1 - exp(-dt * 5); E.soil += (soilTo - E.soil) * k; E.loose += (looseTo - E.loose) * k; E.mud += (mudTo - E.mud) * k; E.head += (headTo - E.head) * (1 - exp(-dt * 3));
    wet = 1; try { if (HH.wading16 && SW119.surf != null) wet = 1 + 2 * min(1, HH.wading16.depth()); } catch (_) {}
    E.hill += (hillCost(E.grade) - E.hill) * k; E.air = airCost(max(v, 2), E.head); E.cost = max(.4, (E.hill * E.soil + E.air) * wet);
    const s = clamp(P.stam / 100, 0, 1); E.tiredness = 1 - ss(.02, .72, s); E.cap = slowed(topFor(s), E.cost, E.tiredness) * brake(E.grade); E.v = v; E.run = ss(2.1, 3, v); E.slog = E.tiredness * ss(.6, 1.7, v);   /* spent she is too slow to be running, and that is when it has to show most */
    /* her rhythm: an even pace that she can hold, kept for some seconds. A burst or a stop breaks it, a hill only slows it */
    const even = !E.hard && v > 2.9 && E.pace < CFG.steady + 1.3 && abs(v - E.want) < 1.2 && P.onGround; E.pace = v * E.cost; E.flow = clamp(E.flow + dt * (even ? (1 - E.tiredness * .7) / 7 : v < 1 ? -.7 : -.35), 0, 1);
    /* the length of her step. Her graceful walk and her people's manner of walking shorten every step of hers by a tenth (055zzzzzz1, reachOf), and that
       went for running too: 7 steps a second flat out, a patter. A runner's step is as long as her leg can reach: 5.6 flat out, as in Jessie's clip */
    E.step += (1 + (.20 + .06 * ss(5, 8.5, v)) * E.run - .06 * E.flow * E.run - .14 * E.slog - .08 * E.loose * E.run - E.step) * k;
  }

  /* ---------- asked by 001, before it moves her ---------- */
  /* the speed for this much stick (mag), along (wx, wz). 001 multiplies it by mag twice (once in the direction), so it is divided out here */
  E.speed = (mag, wx, wz, carry) => {
    const m = min(1, mag); if (!(m > .05)) { E.want = 0; return 4.4 * carry; }
    const s = clamp(P.stam / 100, 0, 1), press = P.sprint && carry >= .89 ? clamp((m - .7) / .3, 0, 1) : 0, brave = E.fear ? E.fear() : 0, top = max(topFor(s), brave * CFG.top) * carry, jog = 4.4 * m * m * carry;
    E.press = press; let v = min(top, jog + (top - jog) * press * press); v = slowed(v, E.cost, E.tiredness * (1 - brave)) * brake(E.grade); E.want = v;
    /* speed is built up: the first steps at once, then slower and slower. A hard turn keeps some of it */
    const w = hypot(wx, wz) || 1, now = hypot(P.vx, P.vz), along = max((P.vx * wx + P.vz * wz) / w, now * .55), rise = 8 * (1 - .72 * min(1, along / max(1, v))) / Math.sqrt(max(1, E.cost));
    return min(v, max(2.8, along + rise / 14)) / (m * m);
  };
  /* what the last moment cost, or gave back */
  E.tire = dt => {
    const v = hypot(P.vx, P.vz), pace = v * E.cost, steady = CFG.steady + CFG.rhythm * E.flow, hard = E.want > 0 && P.sprint && (E.press || 0) > .5 && v > 1.2; let d = steady - pace; E.hard = hard;
    d = d < 0 ? d * CFG.drain : d * CFG.back; if (hard) { const up = ss(.55, .90, E.cost); d = min(d, d * (1 - up) - CFG.floor * up); }   /* flat out is flat out, except where the hill does the work */ P.stam = clamp(P.stam + d * dt, 0, 100);
  };
  /* how blown she is, for her breath (055zzzzi, 055zzzzr): from her stamina, and a little from any steady run */
  E.pant = () => max(ss(.04, .80, 1 - P.stam / 100), .30 * E.flow, E.run * .16);
  { const old = updatePlayer; updatePlayer = function (dt) { const r = old.apply(this, arguments); try { after(clamp(+dt || 0, 0, .1)); } catch (e) { fail(e); } return r; }; }

  /* the last run to Aulinai is made on fear, not on breath; the hill and the sand stay */
  E.fear = () => E.scared ? 1 : 0;

  /* ---------- her body ---------- */
  HH.on('poseBones:pose', function (A, D, dn, o) {
    try {
      if (!o || !(o.player63 || o.chase16) || !dn || dn.castId !== 'orig.lisuna' || !(E.run > .02 || E.slog > .02) || o.viewmodel63 || o.armsOnly63 || o.fight || o.carry63 || o.corpse63 || o.bound63 || o.aim || !E.on() || S.walk119 === false) return;
      const q = S.reduce ? .5 : 1, r = E.run * q, up = clamp(E.grade / .35, 0, 1), dn1 = clamp(-E.grade / .35, 0, 1), T = E.slog * q, f = E.flow * (1 - E.tiredness) * r, h = clamp(E.head / 9, 0, 1), sn = sin(A.ph || 0);
      A.T1[0] += r * (-.15 * up + .10 * dn1 - .17 * h - .10 * E.loose * .5) + .035 * f - .13 * T; A.H1[0] += r * (.07 * up - .06 * h) - .02 * f - .10 * T;
      A.T1[1] += .07 * T * sn; A.T1[2] += .045 * T * sn; A.P0[3] += .02 * T * sn;
      const la = .22 * up * r, sw = 1 - .30 * T - .12 * f; A.la = A.la * sw * (1 + la) - .02 * T; A.ra = A.ra * sw * (1 + la) - .02 * T; A.lf = A.lf * (1 - .28 * T); A.rf = A.rf * (1 - .28 * T);
      A.lz -= .30 * dn1 * r; A.rz += .30 * dn1 * r;   /* downhill the arms come out for balance */
    } catch (e) { fail(e); }
  }, { id: 'effort16@body', owner: 'claudeA', order: 9510 });
  /* through her own eyes: each foot in loose sand gives a little, and tired she rolls from foot to foot and looks at the ground before her */
  if (HH.firstBody16?.apply) { const old = HH.firstBody16.apply; HH.firstBody16.apply = function (lens, a) { const r = old.apply(this, arguments);
    try { if (lens && a?.who === 'Lisuna' && !S.reduce && (E.run > .02 || E.slog > .02) && E.on()) { const ph = HH.stride16?.on?.() ? HH.stride16.player.ph : P.bob || 0, sn = sin(ph), T = E.slog, fall = max(0, -cos(2 * (ph - 1.95)));
      lens.x += cos(lens.yaw) * .022 * T * sn; lens.z -= sin(lens.yaw) * .022 * T * sn; lens.y -= .035 * T + .020 * E.loose * E.run * fall + .010 * T * fall; lens.pitch -= .035 * T + .008 * T * fall + .02 * clamp(E.grade / .35, 0, 1) * E.run; } } catch (e) { fail(e); } return r; }; }
  E.after = after; E.trace = () => ({ v: +E.v.toFixed(2), want: +E.want.toFixed(2), cap: +E.cap.toFixed(2), stam: +P.stam.toFixed(1), cost: +E.cost.toFixed(2), hill: +E.hill.toFixed(2), soil: +E.soil.toFixed(2), air: +E.air.toFixed(3), grade: +E.grade.toFixed(3), loose: +E.loose.toFixed(2), mud: +E.mud.toFixed(2), head: +E.head.toFixed(1), flow: +E.flow.toFixed(2), tired: +E.tiredness.toFixed(2), step: +E.step.toFixed(2), err: E.err });
  return E;
})();
/* ===================== [HER RUN 16] END ===================== */
