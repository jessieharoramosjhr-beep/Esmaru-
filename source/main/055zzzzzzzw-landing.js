/* ===================== [LANDING 16] BEGIN · owner claudeA · HH.softLanding16 =====================
   Jessie, 29 Dec 2026: "Are you able to translate the research you did on the footing on running as well?", "And it would probably make the falls worse as well.",
   "And make it so that jumping before she lands could make it so she doesn't hurt herself or doesn't land as hard."
   Before: a drop cost the same whether you stood or ran, and whoever held the stick rolled out of it by himself, for a third of the harm.
   Now, for whoever is played, off a wall, a rock or a cliff:
   - RUNNING makes it worse: up to two thirds of what the bare drop costs, where a walk is let off with a third as before. Who is really hurt by it loses half the pace; a drop that hurts nobody takes nothing.
     (Until 1.14.56 a runner paid up to a quarter MORE than standing still, 3 1/2 times what it had been the day before, and every drop of two metres took more than half the speed. The island is full of them, so
     running fell to pieces: Jessie, 29 Dec 2026, on an iPhone 13: "a lot of glitches every time I try to run".)
   - A press of JUMP in the last moment before the ground softens it. In time (the last .20 s): moving she goes over her shoulder and runs on, standing her knees take it: a seventh to a
     quarter of the harm, so nothing at all up to about eight metres. Too early (up to .45 s): two thirds of what it would have been. Pressing away at it does not count as in time. Higher up it helps less and less.
   - The first times the word comes on the screen just when it is time ("A · Land softly").
   Lisuna's own falls, when her foot goes (055zzzzzzzk), take the same press before she hits the ground: in time she rolls and is up again, else it halves. What is left of the harm also decides how much of
   her breath it takes (055zzzzzzzv), so a softened fall leaves her able to run.
   [S] A body lands softer the longer it takes to stop: trained people who rolled out of a drop had 43 percent less force under them and 63 percent less jerk than in an ordinary landing (Puddle and Maulder
   2013, ten men; docs/RUNNING.md, "Running, falling and landing"). Energy goes by the square of the speed. [G] the times, the shares, that one press does it.
   Frame rules: numbers and one pose; the ground below is asked at most ten times a second and only in a long fall; the word is one element, faded by the browser. No save field. HH.softLanding16.cfg.on = false: off. */
HH.softLanding16 = (() => {
  'use strict';
  const { min, max, hypot, sqrt, exp } = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, t) => a + (b - a) * t;
  const CFG = { on: true, soft: .20, early: .45, word: .40, tell: 3 }, L = { cfg: CFG, done: false, last: null, soft: 0, half: 0, hard: 0, told: 0, err: null };
  const fail = e => { if (!L.err) { L.err = String(e && e.stack || e).slice(0, 300); console.warn('landing16', e); } };
  /* === RULES BEGIN === */
  /* how good the press was. since: seconds between it and the ground (below 0: none) */
  const quality = (since, presses) => since < 0 || since > CFG.early ? 0 : since <= CFG.soft && presses < 3 ? 2 : 1;
  /* the share of the harm that is left. holding the stick lets a body roll: a third at a walk, two thirds at a full run; n: the harm of the bare drop; low: she stepped off crouched, so her knees are bent already and take a little of it [G; S that bent knees do] */
  function share(q, v, moving, n, low) {
    const run = ss(2.6, 6.2, v), bare = (moving ? mix(.35, .65, run) : 1) * (low ? .85 : 1), k = q === 2 ? moving ? .12 : .26 : q === 1 ? bare * (moving ? .66 : .58) : bare;
    return k + max(0, bare - k) * .6 * ss(18, 60, n);
  }
  /* === RULES END === */
  L.rules = { quality, share };
  let clock = 0, press = -9, count = 0, air = 0, was = false, lookAt = 0;
  const her = () => { try { return !!HH.gait16?.stepping; } catch (_) { return false; } };
  /* a real fall, from two thirds of a metre on: running over bumps the feet leave the ground for a moment again and again, and a tap to crouch in that moment was taken for this press (a finger, 055zzzb) */
  L.falling = () => CFG.on && air > .12 && P.vy < -3.6 && !P.onGround && !P.inWater && !P.flying;
  L.brace = () => { press = clock; count++; try { rumble(.12, .1, 50); } catch (_) {} };
  /* 001 asks as the feet touch: n the harm of the drop, vy how fast down. Gives back what it costs */
  L.land = (n, vy) => {
    L.done = false; if (!CFG.on) return n;
    try {
      const h = vy * vy / 19.61, v = hypot(P.vx, P.vz), q = quality(press < 0 ? -1 : clock - press, count); if (h < 1.6 && !(n > 0)) return n;
      let stick = 0; try { stick = pk119Stick()[2]; } catch (_) {} const moving = stick > .3 && !P.inWater, k = share(q, v, moving, n, CB.crouch), out = n * k;
      L.done = n > 0; L.last = { h: +h.toFixed(2), v: +v.toFixed(2), q, bare: +n.toFixed(1), left: +out.toFixed(1), since: press < 0 ? -1 : +(clock - press).toFixed(2) }; if (q === 2) L.soft++; else if (q) L.half++; else L.hard++;
      if (q) { try { PK119.eat = true; } catch (_) {} }   /* that press was for the landing: it is no new jump */
      const roll = moving && (q === 2 ? h > 2.2 : n > 0); try { if (S.parkour119 !== false && (q || n > 0 || !moving)) PK119.fx = { kind: roll ? 'roll' : 'land', t: 0, dur: roll ? q ? .72 : .95 : q === 2 ? .34 : .55 }; } catch (_) {}
      if (!q && v > 3 && out > 6) { P.vx *= .5; P.vz *= .5; }   /* hurt, she stumbles out of it */
      if (q || n > 0) try { rumble(q === 2 ? .3 : .55 + .4 * min(1, out / 20), q === 2 ? .2 : .5, q === 2 ? 90 : 220); } catch (_) {} return out;
    } catch (e) { fail(e); return n; }
  };
  /* ---------- the word, just when it is time ---------- */
  let box = null, big = null, off = 0; const pad = () => document.body.classList.contains('pad'), coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  L.key = () => pad() ? PAD.ps ? '✕' : 'A' : coarse ? her() ? 'Tap' : 'Jump' : 'Space';
  L.word = secs => {
    if (!box) { box = document.createElement('div'); box.id = 'land16'; box.setAttribute('role', 'alert'); box.style.cssText = 'position:fixed;left:0;right:0;top:56%;z-index:2147483000;text-align:center;pointer-events:none;color:#f8ecd2;text-shadow:0 1px 3px #000,0 0 18px #000b;display:none'; big = document.createElement('b'); big.style.cssText = 'display:block;font:700 clamp(40px,10vmin,76px)/1 Georgia,serif'; const s = document.createElement('span'); s.textContent = 'Land softly'; s.style.cssText = 'display:block;font:clamp(15px,3.6vmin,22px)/1.5 Georgia,serif'; box.append(big, s); }
    const home = document.querySelector('#secondKnock[open]') || document.body; if (box.parentNode !== home) home.append(box); big.textContent = L.key(); box.style.display = 'block'; off = secs; L.told++;
  };
  const hide = () => { off = 0; if (box) box.style.display = 'none'; };
  function look() {   /* seconds to the ground, if it is going to hurt */
    const g = terrainSupport111(P.x, P.z, P.hw); if (g == null || g > P.y) return 9; const d = P.y - g; if (d + P.vy * P.vy / 19.61 < 4.4) return 9; return (P.vy + sqrt(P.vy * P.vy + 19.61 * d)) / 9.8;
  }
  { const old = updatePlayer; updatePlayer = function (dt) {
    if (CFG.on) try {
      const j = !!(inp.jump || keys.Space); clock += dt;
      if (P.onGround || P.flying || P.inWater || P.dead) { if (air) { air = 0; lookAt = 0; } press = -9; count = 0; if (off) hide(); }
      else { air += dt; if (j && !was && L.falling()) { L.brace(); if (off) hide(); }
        if (L.told < CFG.tell && !off && press < 0 && P.vy < -6 && mode === 'survival' && !isCreative() && clock >= lookAt) { const t = look(); lookAt = clock + (t < 9 ? clamp(t - CFG.word, .015, .1) : .1); if (t <= CFG.word) L.word(t + .1); }
        if (off && (off -= dt) <= 0) hide(); }
      was = j;
    } catch (e) { fail(e); }
    return old.apply(this, arguments);
  }; }
  /* ---------- her body gets ready: knees soft, arms out in front ---------- */
  let uid = null, askAt = -1e9; const me = () => { const t = performance.now(); if (t - askAt > 500 || t < askAt) { askAt = t; try { uid = playerDNA().uid; } catch (_) { uid = null; } } return uid; };
  const READY = [.66, -.82, .52, -.78];
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (press < 0 || P.onGround || !dn || !o || o.eyes16 || o.fight || !(o.chase16 || dn.uid === me())) return;
    const k = ss(0, .10, clock - press); if (k <= 0) return; if (!A.legs) A.legs = [0, 0, 0, 0]; for (let i = 0; i < 4; i++) A.legs[i] = mix(A.legs[i], READY[i], k);
    A.T1[0] = mix(A.T1[0], -.30, k); A.H1[0] = mix(A.H1[0], .12, k); A.la = mix(A.la, .85, k); A.ra = mix(A.ra, .85, k); A.lf = mix(A.lf, .75, k); A.rf = mix(A.rf, .75, k); A.lz = mix(A.lz || 0, -.28, k); A.rz = mix(A.rz || 0, .28, k);
  }, { id: 'landing16@body', owner: 'claudeA', order: 9515 });
  L.reset = () => { press = -9; count = 0; air = 0; hide(); }; L.trace = () => ({ air: +air.toFixed(2), press: press < 0 ? -1 : +(clock - press).toFixed(2), count, last: L.last, err: L.err });
  return L;
})();
/* ===================== [LANDING 16] END ===================== */
