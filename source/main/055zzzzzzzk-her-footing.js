/* ===================== [HER FOOTING 16] BEGIN · owner claudeA · HH.footing16 =====================
   Jessie, 28 Dec 2026: "I like the losing the footing. Make it so that she can fall sometimes."
   Then: "For the falls, I want it to be like you have to press a random button within the timed limit or else you fall. So it's not
   going to be like unfair", and "improve my idea however you think is best".
   What: she runs on loose ground and
   1. a foot skids: dust, the sound of it, the pad stirs, half her speed is gone for a moment. Nothing to press. This is the warning;
      who slows to a walk now has nothing to fear.
   2. runs on regardless: a foot goes from under her. Time slows, her arms go round, and a button chosen by chance is asked for
      ("X · Catch yourself"). The right one in time: she keeps her feet and most of her speed. The wrong one, or too late: she falls,
      downhill on her seat with a slide, else on her hands and knees, and is up again in a second and three quarters.
      Down a real slope (more than about 1 in 5) she rolls. Jessie, 29 Dec: "if she falls downhill like that, realistically, she would
      start rolling." Over her shoulder and down along the fall of the land, faster where it is steep, slower as it levels out, stopped
      by a trunk or a rock; every turn costs her something. The harm that could kill waits until she lies still.
   The time is shorter the steeper it is and the more tired and out of breath she is (1.3 to .85 s of real time; the first two times 2 s, to learn it).
   3. What a fall costs. Jessie: "Falling will obviously like take your health down, and super bad falls can kill you. Or can put you near
      death at least. Or both." The harm goes by the square of her speed, by the slope and by what she lands on: on level ash 5 to 12 of
      her hundred, on lava 25 or more, down a bank of rock flat out more than she has. From good health the first such fall leaves her
      near death (6): she limps, holds herself, can hardly run, and it comes back slowly. Hurt already, or from the very worst, she dies.
      A long drop too: 10 m takes half of it, 15 m kills [S: half die from 12 to 15 m, nearly all from 18]. She lies where she fell; "Mission failed", and one press takes her back to where
      she last walked in safety. On the run after Aulinai and on the run to her body nothing kills her: the story needs her there.
   4. She bleeds where she was hurt. Jessie, 29 Dec: "she could also start bleeding. In the area that she got the wound", and "we already have a
      lot built around that". So it is all done by the blood that is there (055zzzzze, g, h, HH.wounds16): on her hands and knees the
      knees and the palms are skinned, sitting down the hands, an elbow and the back of the thigh, rolling a shoulder, an elbow, a
      knee, her back, and from a hard one her brow. Ash and earth graze, which only beads; lava and rock cut, which runs, drips and
      soaks into what she wears. It clots, scabs and heals as every wound does, and people see the blood on her (055zzzzzzp).
   When: only while she runs. Walking she never slips. Never on firm, level ground. More likely on ash, pebbles, loose sand and wet
   earth, downhill, fast, tired and out of breath (29 Dec: HH.breath16; a fall knocks the wind out of her as well). Ten seconds at least between two of them, one at most on the run after Aulinai, never on the run
   to her body (run16) or where she carries somebody. A press for this does nothing else (no jump, no crouch, no Y).
   [S] People slip where the ground gives less grip than the step asks for, and a slope asks for more the steeper and faster it is
   taken; most who slip catch themselves (docs/RUNNING.md, "Losing her footing"). [G] The chances and the times.
   Shows in: her body (two clips on the shared rig, an119), her own eyes, dust, the sound of the ground and her own voice, the pad.
   Frame rules: one state object; the chance is thrown once a step, not once a frame; the words are one element, faded by the browser. No save field. HH.footing16.cfg.on = false: off. */
HH.footing16 = (() => {
  'use strict';
  const { min, max, abs, sin, cos, hypot, sqrt, floor } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  const CFG = { on: !window.__runs16, slip: .55, down: 1.75, hit: .30, step: .95, often: .015, fair: .045, rest: 10, slow: .34, wounds: true }, F = { cfg: CFG, kind: '', t: 0, side: 1, risk: 0, chance: 0, slips: 0, asked: 0, caught: 0, falls: 0, want: -1, left: 0, dead: false, harm: 0, deaths: 0, len: 1, err: null, dice: null };
  let hurtAt = -99, spare = false, keptAt = 0, wait = 0, paged = false; const KEPT = [{ x: 0, y: 0, z: 0, yaw: 0, hp: 100, ok: false }, { x: 0, y: 0, z: 0, yaw: 0, hp: 100, ok: false }];
  let way = 0, clock = 0, slipAt = -99, askAt = -99, chased = 0, chase = false, fall = '', eatTill = 0, tap = -1;
  const FACE = [0, 1, 2, 3], KEYS = ['KeyQ', 'KeyE', 'KeyR', 'KeyF'], was = [true, true, true, true];
  const fail = e => { if (!F.err) { F.err = String(e && e.stack || e).slice(0, 300); console.warn('footing16', e); } }, roll = () => F.dice ? F.dice() : Math.random();
  an119Def('slip16', [[0, {}], [.11, { y: -.10, tp: .10, tr: .22, pr: .10, hp: -.12, la: 1.15, lz: -.95, lf: .5, ra: .35, rz: 1.05, rf: .4, L: [.72, -.42, -.20, -.95] }, 'out'], [.30, { y: -.14, tp: -.34, tr: -.10, hp: .06, la: .7, lz: -.55, ra: .8, rz: .6, L: [.55, -.95, .1, -.8] }], [.55, {}]]);
  /* the feet shoot forward: she sits down hard, the hands behind her, slides, gets a foot under herself and pushes up */
  an119Def('sitfall16', [[0, {}], [.14, { y: -.16, tp: .26, hp: -.25, la: .9, lz: -.9, lf: .4, ra: .9, rz: .9, rf: .4, L: [1.10, -.35, .75, -.55] }, 'out'], [.34, { y: -.88, tp: .42, hp: -.42, la: -.75, lz: -.40, lf: .15, ra: -.75, rz: .40, rf: .15, L: [1.66, -.40, 1.72, -.95] }, 'in'],
    [.52, { y: -.86, tp: .30, hp: -.30 }], [.95, { y: -.86, tp: -.10, hp: -.10, la: -.55, ra: -.55, L: [1.72, -.90, 2.05, -1.95] }], [1.30, { y: -.48, tp: -.72, hp: .30, la: .30, lz: -.2, lf: .3, ra: .35, rz: .2, rf: .3, L: [1.45, -2.05, 1.20, -2.05] }], [1.75, {}]]);
  /* a foot caught or the ground gone uphill: down on her hands and knees */
  an119Def('kneefall16', [[0, {}], [.13, { y: -.10, tp: -.42, hp: .30, la: 1.35, lz: -.25, lf: .35, ra: 1.35, rz: .25, rf: .35, L: [.95, -1.10, -.55, -.60] }, 'out'], [.34, { y: -.56, tp: -1.16, hp: .72, la: 1.18, lz: -.12, lf: .12, ra: 1.18, rz: .12, rf: .12, L: [.34, -1.95, .22, -1.85] }, 'in'],
    [.50, { y: -.58, tp: -1.20, hp: .40, lf: .45, rf: .45 }], [.98, { y: -.56, tp: -1.10, hp: .66, la: 1.05, lf: .10, ra: 1.05, rf: .10, L: [.34, -1.95, .28, -1.92] }], [1.32, { y: -.30, tp: -.62, hp: .30, la: .85, lf: .35, ra: .60, rf: .30, L: [1.38, -1.62, -.10, -1.50] }], [1.75, {}]]);
  /* reeling: one foot gone forward, the arms going round for balance; a loop, as long as the button is asked for */
  an119Def('reel16', [[0, { y: -.10, tp: .16, tr: .20, pr: .10, hp: -.16, la: 1.35, lz: -.95, lf: .45, ra: .25, rz: 1.10, rf: .35, L: [.78, -.45, -.18, -.95] }], [.16, { y: -.14, tp: .02, tr: .02, pr: .02, hp: -.10, la: .75, lz: -1.15, lf: .25, ra: .85, rz: 1.15, rf: .55, L: [.66, -.70, -.05, -1.05] }], [.32, { y: -.12, tp: .20, tr: -.18, pr: -.08, hp: -.18, la: .20, lz: -1.05, lf: .35, ra: 1.40, rz: .95, rf: .45, L: [.80, -.55, .05, -.90] }], [.48, { y: -.10, tp: .16, tr: .20, pr: .10, hp: -.16, la: 1.35, lz: -.95, lf: .45, ra: .25, rz: 1.10, rf: .35, L: [.78, -.45, -.18, -.95] }]], { loop: true });
  /* how loose it is under her, 0 to about 1.2 */
  function loose() { const E = HH.effort16, g = IN.on ? null : g119At(P.x, P.z); return g ? clamp(E.loose * .8 + .7 * (g.picon || 0) + .8 * (g.pebble || 0) + .5 * E.mud + .3 * (g.lava || 0), .04, 1.2) : .02; }
  const dust = n => { try { const V = VX89.dust; if (!V || V.length > 80 || S.reduce) return; for (let k = 0; k < n; k++) V.push({ x: P.x + (Math.random() - .5) * .5, y: P.y + .08, z: P.z + (Math.random() - .5) * .5, a: 0, life: .7, s: .08, vx: P.vx * .15 + (Math.random() - .5) * .5, vz: P.vz * .15 + (Math.random() - .5) * .5 }); } catch (_) {} };   /* only as it happens, not in a loop */
  function sound(l) { try { effect112(materialSound112(P.x, P.y, P.z, false), { level: l }); } catch (_) {} }
  /* her own voice in it (055zzzzzzzl): true if it is heard */
  const said = (k, n) => { try { return !!HH.fallVoice16?.say(k, n); } catch (_) { return false; } };
  function start(kind) {
    F.kind = kind; F.t = 0; const over = kind !== 'slip'; F.q = 0; if (over) { F.falls++; vHit = F.kindV || hypot(P.vx, P.vz); down = max(0, -(HH.effort16?.grade || 0)); hit = hardness(); } else { F.side = -F.side; F.slips++; slipAt = clock; said('slip', .6); }
    P.stam = max(0, P.stam - (over ? 12 : 4)); sound(over ? 1 : .8); dust(over ? 5 : 2); try { rumble(over ? .7 : .25, over ? .5 : .3, over ? 260 : 120); } catch (_) {}
  }
  let vHit = 0, down = 0, hit = 0; F.start = start;
  /* Jessie, 29 Dec 2026: "make it so that jumping before she lands could make it so she doesn't hurt herself or doesn't land as hard". Between the foot going and the ground there is a third of a second, and it
     goes by at half speed: a press of jump then, and she has her arms and her shoulder under her. In the last half of it she rolls through and runs on (tuck); earlier it takes half of it. Down a slope she
     rolls anyway, but holds herself together. */
  const before = () => (F.kind === 'sit' || F.kind === 'knees' || F.kind === 'roll') && !F.dead && F.t < (F.kind === 'roll' ? .24 : CFG.hit), LEFT = [1, .5, .18];
  F.brace = () => { if (!before() || F.q) return false; F.q = F.t > .13 ? 2 : 1; if (F.q === 2) F.soft++; words(false); try { rumble(.12, .1, 50); } catch (_) {} return true; }; F.q = F.soft = 0;
  /* ---------- rolling down ---------- */
  /* she lies across the slope and goes over sideways: v her speed over the ground (x, z), a the angle she has turned, stop when she came to rest */
  const R = F.R = { x: 0, z: 0, v: 0, a: 0, to: 0, t: 0, n: 0, stop: 0, px: 0, pz: 0, stuck: 0, turns: 0, rolls: 0, cost: 0, m: 0 }, LIE = .55, UP = .95, FACE_DOWN = -Math.PI / 2;
  const high = (x, z) => { const y = c117Gy(x, z); return abs(y - P.y) < 3.5 ? y : P.y - 1.2; };   /* a wall is not a slope, and off an edge it goes down */
  const fallX = () => (high(P.x - 1, P.z) - high(P.x + 1, P.z)) / 2, fallZ = () => (high(P.x, P.z - 1) - high(P.x, P.z + 1)) / 2;
  function tumble() {
    const v = max(3, F.kindV || hypot(P.vx, P.vz)), h = hypot(P.vx, P.vz); start('roll'); R.x = h > .4 ? P.vx / h : -sin(P.yaw); R.z = h > .4 ? P.vz / h : -cos(P.yaw); R.v = min(4.3, v * .85); R.a = R.t = R.stop = R.stuck = R.n = R.m = 0; R.px = P.x; R.pz = P.z; R.rolls++; R.cost = 0;
  }
  F.tumble = tumble;
  function rolling(dt) {
    R.t += dt; if (R.stop) return; const sx = fallX(), sz = fallZ(), s = hypot(sx, sz), k = 9.8 / sqrt(1 + s * s), deep = 1 - hit, drag = (.34 + .08 * deep + .05 * F.q) * (R.t > 3 ? 2.2 : 1) * k;
    let vx = R.x * R.v + sx * k * .66 * dt, vz = R.z * R.v + sz * k * .66 * dt, v = hypot(vx, vz); if (v > .01) { R.x = vx / v; R.z = vz / v; } v = min(4.3, max(0, v - drag * dt));
    const went = hypot(P.x - R.px, P.z - R.pz); R.px = P.x; R.pz = P.z; R.m += went; R.stuck = R.t > .25 && went < R.v * dt * .3 ? R.stuck + dt : 0; R.v = v; R.a -= v * dt / .30;
    const n = floor(-R.a / Math.PI); if (n > R.n) { R.n = n; R.cost += .12 * F.harmOf(v, s, hit); sound(.7); if (!R.stop) said('roll', .5 + .5 * hit); if (n & 1) dust(3); try { rumble(.3 + .3 * hit, .3, 110); } catch (_) {} }   /* every half turn she lands on something */
    const wall = R.stuck > .1; if (wall) { R.cost += 9 * v * (.5 + .5 * hit); sound(1); try { noiseHit(.16, .2, 200); rumble(.9, .7, 260); } catch (_) {} }
    if (wall || v < .55 || P.inWater) { R.stop = R.t; R.v = 0; R.from = R.a; R.to = FACE_DOWN + Math.round((R.a - FACE_DOWN) / (2 * Math.PI)) * 2 * Math.PI; R.turns = -R.a / (2 * Math.PI); }
  }
  /* ---------- what it costs ---------- */
  /* harm out of her hundred: v how fast, down how steep the way down, hard 0 (deep ash) to 1 (rock) [G] */
  let low = 0;   /* she was down on bent knees when her foot went: hips .55 m up instead of .75, so there is a quarter less to fall */
  F.harmOf = (v, down, hard) => (4 + 34 * (v / 6.2) * (v / 6.2) * (1 + 2.2 * ss(.05, .35, down)) * (.32 + .68 * hard)) * (1 - .25 * low);
  function hardness() { const g = IN.on ? null : g119At(P.x, P.z); return g ? clamp(max(g.rock || 0, g.lava || 0) + .7 * (g.pebble || 0) + .3 * (g.picon || 0) + .25 * (1 - max(g.sand || 0, g.black || 0, g.picon || 0, g.pebble || 0, g.lava || 0, g.rock || 0)), 0, 1) : .6; }
  function harm(n) {
    if (isCreative()) return; hurtAt = clock; F.harm = n; HH.breath16?.knock(n);   /* it takes her breath too (055zzzzzzzv) */ let left = P.hp - n; if (left < 6 && (spare || P.hp >= 55 && n < 100)) left = 6;   /* near death first, unless she was hurt already or it was the very worst */
    P.hp = max(0, left); if (P.hp <= 0) die();
  }
  F.hurt = harm; F.wound = n => marks(n);
  /* where she was hurt. part: which piece of her met the ground, up how far along it, right or left. from: 1 it came from in front, -1 from behind */
  const DIR = [0, 0], HOW = { h: 0, right: true, by: 'fall' }; F.marks = 0;
  function mark(part, up, right, from, n, lucky) {
    if (!CFG.wounds || !HH.wounds16 || lucky !== undefined && roll() > lucky) return; const sev = clamp(n / 50, .12, 1), cut = hit > .5 && (n > 16 || roll() < .4), a = F.kind === 'roll' ? Math.atan2(-R.x, -R.z) : P.yaw; DIR[0] = sin(a) * from; DIR[1] = cos(a) * from; HOW.h = up; HOW.right = right; HOW.a = cut ? undefined : (roll() < .5 ? -1 : 1) * (1 + .4 * roll());   /* she slid along it: the graze runs down the limb, not round it */
    try { const w = HH.wounds16.add(P, part, DIR, cut ? 'cut' : 'scrape', sev * .7, HOW); if (w) { F.marks++; if (!cut) w.ves = 'raw'; } } catch (e) { fail(e); }
  }
  function marks(n) {
    const s = F.side > 0; if (n < 5) return;
    if (F.kind === 'knees') { mark('leg', .56, s, 1, n); mark('arm', .97, !s, 1, n * .7, n > 14 ? 1 : .5); if (n > 20) { mark('leg', .57, !s, 1, n * .7); mark('arm', .97, s, 1, n * .5, .6); } if (n > 45) mark('head', .74, s, 1, n * .8); }
    else if (F.kind === 'sit') { mark('arm', .97, s, -1, n * .8); mark('arm', .60, !s, -1, n * .7, .6); if (n > 14) mark('leg', .22, s, -1, n * .8); if (n > 45) mark('chest', .55, s, -1, n * .8); }
    else { mark('arm', .58, s, -1, n); if (n > 14) mark('leg', .57, !s, 1, n * .8); if (n > 22) mark('chest', .72, s, -1, n * .8); if (n > 30) mark('head', .74, s, 1, n * .8); if (n > 45) mark('leg', .30, s, 1, n * .7); }
  }
  /* a long drop on her walks (055zzzzz6 asks): true, it is dealt with here */
  F.drop = n => { if (!live || !(n > 0)) return false; harm(n * 3); return true; };
  function die() { F.dead = true; F.deaths++; if (F.kind !== 'roll') { F.kind = F.kind === 'sit' || F.kind === 'knees' ? F.kind : 'knees'; F.t = F.t ? min(F.t, .34) : .34; } wait = 0; paged = false; P.vx = P.vz = 0; words(false); last = false; HH.fallVoice16?.stop(.2); HH.lisunaVoice?.stop?.(); try { rumble(1, .8, 500); } catch (_) {} }
  let last = true, live = false; F.leg = trail => { live = !!trail; spare = !trail; F.dead = false; P.hp = max(P.hp, 45);   /* time has gone by between two walks */ KEPT[0].ok = KEPT[1].ok = false; keptAt = -9; if (trail && CFG.on) HH.fallVoice16?.warm(); };
  /* where she last went in safety: two places, two seconds apart, so the one she is given back is not the edge she fell from */
  function keep(risky) { if (risky || clock - keptAt < 2.5 || !P.onGround || P.inWater) return; keptAt = clock; const a = KEPT[0]; KEPT[0] = KEPT[1]; KEPT[1] = a; a.x = P.x; a.y = P.y; a.z = P.z; a.yaw = P.yaw; a.hp = P.hp; a.ok = true; }
  /* she is dead: once a picture instead of her walk. Gives the place to go back to when the press comes */
  F.page = (b, held, real) => {
    F.t += real; R.t += real; wait += real; const press = !!b[0] || held.has('Enter') || held.has('Space') || tap >= 0; tap = -1;
    if (!last && wait > .55) { last = true; said('fall_end', 1); }
    if (wait > 2 && !paged) { paged = true; words(true); was[0] = true; }
    const fresh = press && !was[0]; was[0] = press; if (!paged || wait < 2.6 || !fresh) return null;
    const q = KEPT[0].ok ? KEPT[0] : KEPT[1]; words(false); F.dead = false; F.kind = ''; way = 0; slipAt = askAt = clock; eatTill = performance.now() + 700; P.hp = max(q.hp, 45); P.stam = 70; hurtAt = clock; HH.gait16.run = false; return q.ok ? q : P;
  };
  /* ---------- the button ---------- */
  let box = null, big = null, small = null; const pad = () => document.body.classList.contains('pad'), coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  function name(i) { return pad() ? (PAD.ps ? ['✕', '○', '□', '△'] : ['A', 'B', 'X', 'Y'])[i] : coarse ? i < 2 ? 'Tap high' : 'Tap low' : KEYS[i].slice(3); }
  function words(on, soft) {
    if (!box) { if (!on) return; box = document.createElement('div'); box.id = 'catch16'; box.setAttribute('role', 'alert'); box.style.cssText = 'position:fixed;left:0;right:0;top:56%;z-index:2147483000;text-align:center;pointer-events:none;color:#f8ecd2;text-shadow:0 1px 3px #000,0 0 18px #000b;visibility:visible;display:none'; big = document.createElement('b'); small = document.createElement('span'); big.style.cssText = 'display:block;font:700 84px/1 Georgia,serif'; small.style.cssText = 'display:block;font:clamp(15px,3.6vmin,22px)/1.5 Georgia,serif'; box.append(big, small); document.body.append(box); }
    if (!on) { box.style.display = 'none'; return; }
    /* a story runs in a dialog of its own, over everything else on the page: the words go into it, or nobody sees them */
    const home = document.querySelector('#secondKnock[open]') || document.body; if (box.parentNode !== home) home.append(box);
    big.style.fontSize = F.dead ? 'clamp(28px,7vmin,54px)' : 'clamp(44px,11vmin,84px)'; box.style.top = F.dead ? '40%' : '56%'; if (F.dead) { big.textContent = 'Mission failed'; small.textContent = (pad() ? PAD.ps ? '✕' : 'A' : coarse ? 'Tap' : 'Enter') + ' · Go back'; small.style.cssText = 'position:fixed;right:max(22px,env(safe-area-inset-right));bottom:max(20px,env(safe-area-inset-bottom));font:clamp(15px,3.6vmin,22px)/1.5 Georgia,serif'; box.style.transition = 'none'; box.style.opacity = 1; box.style.display = 'block'; return; }
    small.style.cssText = 'display:block;font:clamp(15px,3.6vmin,22px)/1.5 Georgia,serif'; big.textContent = soft ? HH.softLanding16.key() : name(F.want); small.textContent = soft ? 'Land softly' : 'Catch yourself'; box.style.transition = 'none'; box.style.opacity = 1; box.style.display = 'block'; void box.offsetWidth; box.style.transition = 'opacity ' + (soft ? .7 : F.len) + 's ease-in'; box.style.opacity = .45;   /* the words go out with the time that is left */
  }
  function ask(kind) {
    const E = HH.effort16; fall = kind; F.kindV = hypot(P.vx, P.vz); F.kind = 'reel'; F.t = 0; F.side = -F.side; F.asked++; askAt = slipAt = clock; if (chase) chased = 1; let w = min(3, roll() * 4 | 0); if (w === F.want) w = (w + 1 + min(2, roll() * 3 | 0)) % 4; F.want = w;
    F.left = F.len = F.asked < 3 ? 2 : clamp(1.3 - .5 * ss(.1, .4, abs(E.grade)) - .3 * E.tiredness - .2 * shaky(), .85, 1.3) + (pad() || !coarse ? 0 : .25); tap = -1; was[0] = was[1] = was[2] = was[3] = true; words(true); said('slip', 1); sound(.9); dust(3); try { rumble(.35, .6, 200); } catch (_) {}
  }
  F.ask = ask;
  function answer(ok) { words(false); eatTill = performance.now() + 700; if (ok) { F.caught++; F.kind = 'slip'; F.t = .22; P.stam = max(0, P.stam - 3); sound(.7); try { rumble(.2, .2, 90); } catch (_) {} } else { F.fall(fall); if (HH.softLanding16 && ++told < 4) words(true, true); } F.kindV = 0; }
  let told = 0, space = true;
  /* which fall it is: down a real slope she rolls, except on the run after Aulinai, who would be gone */
  F.fall = kind => { low = CB.crouch ? 1 : 0; if (kind === 'sit' && !chase && hypot(fallX(), fallZ()) > .2) tumble(); else start(kind); };
  /* once a picture, before anything else reads the buttons. real: seconds that have really gone by. A press meant for this does nothing else */
  F.read = (b, held, real) => {
    if (F.dead) return;
    const now = performance.now(), on = F.kind === 'reel'; if (!on && now > eatTill && !F.down()) return;
    let hit = tap; tap = -1; for (let i = 0; i < 4; i++) { const d = !!b[FACE[i]] || held.has(KEYS[i]); if (d && !was[i]) hit = i; was[i] = d; if (b[i]) b[i] = false; held.delete(KEYS[i]); }
    { const d = held.has('Space'); if (d && !space && hit < 0) hit = 0; space = d; if (d && F.down()) held.delete('Space'); }
    if (!on) { if (before() && (hit === 0 || hit >= 0 && coarse && !pad())) F.brace(); return; } F.left -= real; const right = pad() || !coarse ? hit === F.want : hit >= 0 && hit === (F.want < 2 ? 0 : 2);
    if (hit >= 0) answer(right); else if (F.left <= 0) answer(false);
  };
  /* a finger on the glass while it is asked for: true, it was for this; 'air', it was for the landing, and kept down it still makes her run */
  F.finger = y => { if (!F.dead && F.kind !== 'reel' && !before()) { if (HH.softLanding16?.falling()) { HH.softLanding16.brace(); return 'air'; } return false; } tap = y < innerHeight / 2 ? 0 : 2; return true; };
  let slow = 1; F.slow = real => { slow += ((F.kind === 'reel' ? CFG.slow : before() ? .5 : 1) - slow) * (1 - Math.exp(-real * 12)); if (slow > .99) slow = 1; return slow; };
  /* out of breath she is less sure on her feet: most at the top of a climb and just after it (HH.breath16) */
  const shaky = () => HH.breath16?.shaky() || 0;
  /* once a step of hers while she runs */
  function step() {
    const E = HH.effort16, v = hypot(P.vx, P.vz), g = E.grade, r = F.risk = loose() * (1 + 4 * ss(.06, .38, -g) + 1.2 * ss(.12, .4, g)) * ss(1.9, 4.6, v) * (1 + 1.6 * E.tiredness) * (CB.crouch ? .5 : 1);
    /* breath counts where the ground alone does not already ask for much: down a steep bank of ash it goes wrong often enough, and three times a minute is what is still fair */
    const c = CFG.often * r, p = F.chance = max(c, min(CFG.fair, c * (1 + .9 * shaky())));
    if (r < .3 || roll() >= min(.22, p)) return; const since = clock - slipAt;
    if (since > 1 && since < 9 && clock - askAt > CFG.rest && !(chase && chased)) ask(g < -.05 ? 'sit' : 'knees'); else if (since > 4) start('slip');
  }
  function rollTick(t0, dt) {
    way = 0; const was = R.stop; rolling(dt); if (t0 < .24 && F.t >= .24) { sound(1); dust(4); R.cost += .55 * F.harmOf(vHit, down, hit); try { noiseHit(.12, .10 + .14 * hit, 260); } catch (_) {} const u = said('roll', 1); if (HH.hurt16?.tumble) try { HH.hurt16.tumble(12, u); } catch (_) {} }
    if (R.stop && !was) { const n = R.cost * (F.q === 2 ? .5 : F.q ? .7 : 1) * (.85 + .3 * roll()); if (n > 14 && HH.hurt16?.tumble) try { HH.hurt16.tumble(n, n < 45 && said('winded', n / 40)); } catch (_) {} marks(n); harm(n); }
    if (R.stop && R.t > R.stop + LIE + UP) F.kind = '';
  }
  F.tick = (dt, G) => {
    try {
      clock += dt; const t0 = F.t; if (F.kind) { if (box && t0 < CFG.hit && F.t + dt >= CFG.hit && F.down()) words(false); F.t += F.t > .5 && (F.kind === 'sit' || F.kind === 'knees') ? dt * (F.q ? 1.35 : 1 / (1 + .5 * ss(3, 6.2, vHit))) : dt;   /* the faster she went down, the longer it takes her to get up */ if (F.kind === 'reel') return; if (F.kind === 'roll') { rollTick(t0, dt); return; } if (F.kind !== 'slip' && F.kind !== 'tuck' && t0 < CFG.hit && F.t >= CFG.hit) { sound(1); dust(4); try { noiseHit(.12, .10 + .14 * hit, 260); } catch (_) {} const n = F.harmOf(vHit, down, hit) * (.85 + .3 * roll()) * LEFT[F.q]; if (F.q === 2) { F.kind = 'tuck'; F.t = 0; } if (HH.hurt16?.tumble && n > 5) try { HH.hurt16.tumble(n, n > 12 && n < 45 && said('winded', n / 40)); } catch (_) {} marks(n); harm(n); } if (F.t >= (F.kind === 'slip' ? CFG.slip : F.kind === 'tuck' ? .66 : CFG.down)) F.kind = ''; way = 0; return; }
      if (clock - hurtAt > 10 && P.hp < 60 && P.hp > 0) P.hp += dt * .5;   /* it comes back slowly, and not all of it */
      const E = HH.effort16; keep(F.kind || (G.mode === 'run' || G.mode === 'lowrun') && loose() > .3 && E.grade < -.05); if (!CFG.on || !E || !E.on() || !P.onGround || P.inWater || G.paced || !(G.mode === 'run' || G.mode === 'lowrun')) { way = 0; return; }
      way += hypot(P.vx, P.vz) * dt; if (way > CFG.step) { way = 0; chase = !!G.chase; if (!chase) chased = 0; step(); }
    } catch (e) { fail(e); }
  };
  /* what it leaves of her speed. Down, the last of it goes in a slide */
  F.speed = (v, go) => { if (F.kind === 'roll') return R.stop && R.t > R.stop + LIE + .7 ? v * .4 : R.v; if (P.hp < 50) v *= go ? .42 + .58 * P.hp / 50 : .72 + .28 * P.hp / 50; const W = HH.breath16; if (W && W.wind > 0) v *= 1 - (go ? .4 : .22) * W.wind; return pace(v); };   /* hurt, she can hardly run */
  const pace = v => !F.kind ? v : F.kind === 'reel' ? v * .75 : F.kind === 'slip' ? v * (.45 + .55 * ss(.2, CFG.slip, F.t)) : F.kind === 'tuck' ? v * .72 : F.t < .5 ? min(v, (F.kind === 'sit' ? 1.3 + .30 * vHit : .75 + .17 * vHit) * (1 - F.t / .5)) : F.t < 1.5 ? 0 : v * ss(1.5, 1.75, F.t) * .5;
  F.asking = () => F.kind === 'reel' || performance.now() < eatTill;
  F.down = () => F.kind === 'sit' || F.kind === 'knees' || F.kind === 'roll' || F.kind === 'tuck';
  /* while she rolls it is the hill that steers, not the stick: the way in her own frame (right, ahead) */
  F.steer = o => { if (F.kind !== 'roll' || R.stop) return false; const s = sin(P.yaw), c = cos(P.yaw); o.x = R.x * c - R.z * s; o.z = -R.x * s - R.z * c; return true; };
  F.reset = () => { if (F.kind === 'reel' || F.dead) words(false); F.dead = false; F.kind = ''; way = 0; };
  /* the body of it: laid across the slope (the third turn), then going over (the first), the arms round her head, the legs loose; at the end on her
     front, and up over her hands and knees with the end of the other fall. All of it by hand until there is a clip */
  function rollPose(A, D, dn, o) {
    const up = R.stop ? R.t - R.stop : 0, rise = F.dead ? 0 : ss(LIE, LIE + .45, up), inn = ss(0, .26, R.t), k = inn * (1 - rise), rest = R.stop ? ss(0, .42, up) : 0, a = R.stop ? R.from + (R.to - R.from) * rest : R.a, turn = Math.atan2(sin(Math.atan2(-R.x, -R.z) - P.yaw), cos(Math.atan2(-R.x, -R.z) - P.yaw)), sd = F.side, w = sin(a), q = 1 - rest, live = F.dead ? 0 : 1;
    if (rise > 0) an119Apply(A, o, 'kneefall16', min(1.75, .98 + max(0, up - LIE) / UP * .77), 1, dn, D, sd < 0); if (!A.legs) A.legs = [0, 0, 0, 0];
    const m = (x, y) => x + (y - x) * k, full = Math.round((a - FACE_DOWN) / (2 * Math.PI)) * 2 * Math.PI, L = A.legs;
    A.P0[0] = m(A.P0[0], .15 + .07 * abs(cos(a)) + .05 * q * abs(sin(a * 2)) + (R.stop ? 0 : .25 * (1 - ss(.1, .3, R.t)))); A.P0[1] = m(A.P0[1], R.stop ? a - full : a); A.P0[2] = m(A.P0[2], turn); A.P0[3] = m(A.P0[3], sd * 1.5 * (1 - .15 * rest));
    A.T1[0] = m(A.T1[0], -.30 * q + .04); A.T1[1] = m(A.T1[1], .28 * sin(a - .6) * q); A.T1[2] = m(A.T1[2], .10 * w * q); A.H1[0] = m(A.H1[0], -.34 * q + .12 * rest); A.H1[1] = m(A.H1[1], .80 * rest * sd); A.H1[2] = m(A.H1[2], .15 * w * q);
    A.la = m(A.la, 1.9 - .35 * q + .35 * w * q); A.ra = m(A.ra, 1.6 - .25 * q - .4 * w * q); A.lf = m(A.lf, 1.75 + .35 * q - .7 * rest * live); A.rf = m(A.rf, 1.55 + .40 * q - .6 * rest); A.lz = m(A.lz, -.30 - .35 * q * max(0, w)); A.rz = m(A.rz, .30 + .35 * q * max(0, -w));
    L[0] = m(L[0], .15 + (.55 + .35 * w) * q); L[1] = m(L[1], -.35 - (.85 - .35 * sin(a + 1)) * q); L[2] = m(L[2], -.04 + (.30 - .40 * sin(a + .7)) * q); L[3] = m(L[3], -.12 - (.70 + .40 * w) * q); o._an119 = true;
  }
  HH.on('poseBones:pose', function (A, D, dn, o) {
    try { if (!F.kind || !o || !o.chase16 || !dn || dn.castId !== 'orig.lisuna' || o.eyes16 || o.fight || o.corpse63) return; if (F.kind === 'roll') { rollPose(A, D, dn, o); return; } if (F.kind === 'tuck') { an119Apply(A, o, 'pkRoll', min(1, .13 + .87 * F.t / .66), 1, dn, D, F.side < 0); o._an119 = true; return; } an119Apply(A, o, F.kind === 'slip' ? 'slip16' : F.kind === 'reel' ? 'reel16' : F.kind === 'sit' ? 'sitfall16' : 'kneefall16', F.dead ? min(F.t, .98) : F.t, 1, dn, D, F.side < 0); o._an119 = true;
      if (F.dead) { const k = ss(.7, 1.7, F.t), m = (a, b) => a + (b - a) * k; A.P0[0] = m(A.P0[0], .15); A.P0[1] = m(A.P0[1], -1.52); A.P0[2] = m(A.P0[2], .12 * F.side); A.T1[0] = m(A.T1[0], .04); A.H1[0] = m(A.H1[0], .10); A.H1[1] = m(A.H1[1], .95 * F.side); if (!A.legs) A.legs = [0, 0, 0, 0]; A.legs[0] = m(A.legs[0], .10); A.legs[1] = m(A.legs[1], -.35); A.legs[2] = m(A.legs[2], -.06); A.legs[3] = m(A.legs[3], -.08); A.la = m(A.la, 1.5); A.lf = m(A.lf, .9); A.ra = m(A.ra, .2); A.rf = m(A.rf, .2); A.lz = m(A.lz, -.5); A.rz = m(A.rz, .35); }   /* and lies where she fell, face to the ground */ } catch (e) { fail(e); }
  }, { id: 'footing16@body', owner: 'claudeA', order: 9520 });
  /* through her own eyes: the ground comes up, and dead it stays there */
  if (HH.firstBody16?.apply) { const old = HH.firstBody16.apply; HH.firstBody16.apply = function (lens, a) { const r = old.apply(this, arguments);
    try { if (F.kind && lens && a?.who === 'Lisuna') { const t = F.t, q = S.reduce ? .4 : 1; if (F.kind === 'roll') { const u = R.stop ? R.t - R.stop : 0, k = ss(0, .26, R.t) * (F.dead ? 1 : 1 - ss(LIE, LIE + .8, u)), z = R.stop ? 1 - ss(0, .4, u) : 1; lens.y -= (1.02 - .12 * abs(cos(R.a)) * z) * k; lens.pitch += (-.30 + .75 * sin(R.a) * z) * k * q; lens.yaw += .35 * sin(R.a * .5) * z * k * q; } else if (F.kind === 'tuck') { const u = min(1, t / .66), k = sin(Math.PI * u); lens.y -= .85 * k; lens.pitch += -.75 * sin(Math.PI * 2 * u) * k * q; lens.yaw += .12 * k * F.side * q; } else if (F.kind === 'slip' || F.kind === 'reel') { const k = F.kind === 'slip' ? sin(Math.PI * min(1, t / CFG.slip)) : min(1, t * 5); lens.y -= .10 * k; lens.pitch += (F.kind === 'slip' ? -.10 : .12 + .05 * sin(t * 13)) * k * q; } else { const k = ss(.02, .32, t) * (F.dead ? 1 : 1 - ss(1.05, 1.7, t)), z = F.dead ? ss(.7, 1.7, t) : 0, hit = Math.exp(-Math.pow((t - .36) / .07, 2)); lens.y -= (F.kind === 'sit' ? .55 : .62) * k + .03 * hit + .55 * z;  lens.pitch += (F.kind === 'sit' ? .22 : -.55) * k * (1 - .8 * z) * q - .05 * hit * q; }
      /* her eyes are never in the ground: over a bank it stands higher a step ahead than where she fell */
      let g = -1e9; for (let i = 0; i < 5; i++) { const y = c117Gy(lens.x + (i === 1 ? .22 : i === 2 ? -.22 : 0), lens.z + (i === 3 ? .22 : i === 4 ? -.22 : 0)); if (y > g && y < P.y + .9) g = y; }
      if (lens.y < g + .19) lens.y = g + .19; F.eye = lens.y - g; } } catch (e) { fail(e); } return r; }; }
  return F;
})();
/* ===================== [HER FOOTING 16] END ===================== */
