/* ===================== [FREEZE 16] BEGIN · owner claudeA · HH.freeze16 =====================
   Any part of nature can be made to stand still in a picture: the water, the wind (leaves, grass, cloth and hair), the clouds and stars, the rain and snow, the fires, the animals, the people. Each has its own switch
   and its own slider for the exact moment, and there is one switch for all of it.

   Jessie, 30 Dec 2026: "Add a feature where you could freeze any element within, like the nature system. Like say like you could freeze the water. Freeze the wind, freeze like whatever so that it stays exactly how it
   needs to be for the picture."

   How: nearly everything in the game that moves by itself asks one clock, performance.now(). So nothing is stopped: whatever is frozen is told another time.
   - What the graphics chip moves (waves, leaves, clouds, flames) is told the time as a number, program by program. While something is frozen the studio listens to those numbers: one that is the present time, sent to a
     program that draws water, is swapped for the water's own time. Which program draws what is read from what it asks for (kindOf).
   - What is worked out on the processor (rain, falling leaves, sparks, cloth, hair, birds) is a handful of functions; each runs with the clock of what it draws (scope).
   - Cloth, hair and flames are not a function of the time: they are worked out step by step from the picture before. So cloth and hair get a clock that runs on for a moment whenever somebody is moved, and then holds;
     flames and smoke one that runs only as far as their slider is dragged.

   In a shot: still { at: the moment everything stands at (milliseconds), later: seconds after it, water: { t, d } or false, ... } where whatever is named has a moment of its own, or runs all the same (false). A moment of a
   mission (05b) brings its own `at`: gone back in time, the sea and the fires go back too. (clock, in a shot, is older and only for bodies: the second of breath and sway they are caught at.)

   Cost: nothing while nothing is frozen, and nothing at all in play: the listening is put in when the studio needs it and taken out again when it closes. */
HH.freeze16 = (() => {
  'use strict';
  const S = HH.photo16, M = { err: null, on: false, swaps: 0 }; if (!S) return M;
  const { sin, cos, min, max, abs } = Math, bad = (w, e) => { if (!M.err) M.err = w + ': ' + String(e && e.stack || e).slice(0, 300); };
  M.KINDS = [['water', 'Water', 'the sea, the shore, streams'], ['wind', 'Wind', 'leaves, grass, cloth and hair'], ['clouds', 'Clouds and stars', ''], ['rain', 'Rain and snow', 'the drops hang in the air'], ['fire', 'Fire', 'flames, smoke, sparks and their light'], ['animals', 'Animals', 'birds, fireflies and everything on four legs'], ['people', 'People', 'breath and blinking']];
  const IDS = M.KINDS.map(k => k[0]);

  /* ---------- what stands at which time ---------- */
  let depth = 0, out = null;   /* how deep inside a scope we are, and the clock outside it */
  const real = () => depth ? out ? out() : Performance.prototype.now.call(performance) : performance.now();   /* what the clock says outside: in a picture that is being taken it is held already */
  /* the time of one element in milliseconds, or null: it runs */
  M.at = k => { const q = S.shot && S.shot.still, o = q && q[k]; if (!q || o === false) return null; if (o) return (o.t ?? q.at ?? 0) + (o.d || 0) * 1000; return q.at != null ? q.at + (q.later || 0) * 1000 : null; };
  M.is = k => M.at(k) != null; M.all = () => IDS.every(M.is); M.any = () => IDS.some(M.is); M.whole = () => !!S.shot.still && S.shot.still.at != null;
  const still = () => S.shot.still || (S.shot.still = {}), tidy = () => { const q = S.shot.still; if (q && !Object.keys(q).length) delete S.shot.still; };
  M.set = (k, on) => { const q = still(); if (on) { if (q.at != null) delete q[k]; else q[k] = { t: Math.round(real()), d: 0 }; } else if (q.at != null) q[k] = false; else delete q[k]; tidy(); wake(); };
  M.setAll = on => { const q = S.shot.still = {}; if (on) q.at = Math.round(S.shot.tape && HH.tape16 && HH.tape16.time ? HH.tape16.time : real()); else if (S.shot.tape) for (const k of IDS) q[k] = false; tidy(); wake(); };
  M.later = k => { const q = S.shot.still; return !q ? 0 : k && q[k] ? q[k].d || 0 : q.later || 0; };
  M.setLater = (k, v) => { const q = still(); if (!k) { q.later = v; if (!v) delete q.later; } else { if (!q[k]) q[k] = { t: q.at ?? Math.round(real()), d: 0 }; q[k].d = v; } };

  /* ---------- the clock of what is worked out step by step ---------- */
  let blaze = 0, goal = 0, fireAt = null, soft = 0, softAt = 0, busy = 0, dirty = -1, lastT = NaN; const wake = M.wake = ms => { busy = max(busy, Date.now() + (ms || 1800)); };
  const NOW = {}; let any = false, F0 = 0, wind = 0, windK = '';
  S.dressed.push(() => wake(2600));
  S.before.push(() => { try {
    any = false; for (const k of IDS) { const t = NOW[k] = M.at(k); if (t != null) any = true; } const t = real(); F0 = t / 1000; if (S.dirty !== dirty) { dirty = S.dirty; wake(); } const T = HH.tape16; if (T && T.on && T.t !== lastT) { lastT = T.t; wake(700); }
    if (any && !M.on) listen(); else if (!any && M.on) deaf(); if (!any) { softAt = 0; windK = ''; fireAt = null; return; }
    if (!softAt) { soft = t; softAt = t; } if (Date.now() < busy) soft += min(120, max(0, t - softAt)); softAt = t;
    if (NOW.fire == null) fireAt = null; else { if (fireAt == null) blaze = goal = t; else if (fireAt !== NOW.fire) goal = min(blaze + 2500, goal + abs(NOW.fire - fireAt)); fireAt = NOW.fire; blaze += min(80, goal - blaze); }
    if (NOW.wind != null) { const w = S.shot.weather, k = (w.wind ?? 'x') + '|' + NOW.wind; if (k !== windK) { windK = k; wind = NaN; } }
  } catch (e) { bad('before', e); } });
  S.closing.push(() => { any = false; for (const k of IDS) NOW[k] = null; softAt = 0; fireAt = null; windK = ''; deaf(); });

  /* ---------- the graphics chip ---------- */
  const KIND = new WeakMap(), LAPS = [600, 1000, 3600, 97, 628.3185, 1e4, 1e9]; let cur = null, own = null;
  function kindOf(p) {
    if (!p) return null; let k = KIND.get(p); if (k !== undefined) return k; k = null;
    try { const has = new Set(), n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) has.add(gl.getActiveUniform(p, i).name.replace('[0]', '')); let src = ''; for (const s of gl.getAttachedShaders(p) || []) src += gl.getShaderSource(s) || '';
      const T = /\bu(?:Time|T)\b/, use = src.split('\n').filter(l => T.test(l)).join('\n');   /* the words round the clock itself: the light they all share speaks of flames and leaves too */
      if (has.has('uG9T') || has.has('uFoam')) k = 'water'; else if (has.has('uL116T') || has.has('uCl') || has.has('uShade') && has.has('uLight')) k = 'clouds'; else if (has.has('uFlm') || has.has('uFlick') || has.has('uInk') && has.has('uTime')) k = 'fire';
      else if (has.has('uTmV')) k = 'house'; else if (has.has('uWind') || has.has('uSway') || has.has('uWi') || has.has('uAir')) k = 'wind'; else if (/caus\(|foam|\brip\b|ripple|swell/i.test(use) || has.has('uSea')) k = 'water'; else if (/gust|sway|leaf/i.test(use)) k = 'wind'; else if (/flame|ember|spark|soot|flick/i.test(use)) k = 'fire';
    } catch (e) { bad('kind', e); } KIND.set(p, k); return k;
  }
  M.kindOf = kindOf;
  /* v is the present time, in one of the ways it is written: seconds, going round after ten minutes, a thousand seconds and so on. The window is as wide as this picture has taken so far */
  function swap(v, t) { if (!(v >= 0)) return v; const a = F0, b = real() / 1000; for (let i = 0; i < LAPS.length; i++) { const n = LAPS[i], x = a % n, y = b % n; if (y >= x ? v >= x - .002 && v <= y + .002 : v >= x - .002 || v <= y + .002) { M.swaps++; return t / 1000 % n; } } return v; }
  /* only what is called a time is one: a brightness can be as large as the hour by chance */
  const NAMES = new WeakMap(), nameOf = l => { if (!l) return ''; let n = NAMES.get(l); if (n === undefined) { n = ''; const p = l.prog16 || cur; if (p && p.loc16) for (const [k, v] of p.loc16) if (v === l) { n = k; break; } NAMES.set(l, n); } return n; }, TIME = /(?:Time|Tm|TmV|Ts|Now|Flick|Glow|[0-9]T)$|^uT$/;
  const DRIFT = .0045;   /* the clouds' own pace (l116Before) */
  function listen() { if (M.on) return; M.on = true; own = {}; for (const n of ['useProgram', 'uniform1f', 'uniform2f', 'uniform4f']) own[n] = [Object.prototype.hasOwnProperty.call(gl, n), gl[n]]; try { cur = gl.getParameter(gl.CURRENT_PROGRAM); } catch (_) { cur = null; }
    const u = own.useProgram[1], f1 = own.uniform1f[1], f2 = own.uniform2f[1], f4 = own.uniform4f[1], still = l => { const k = kindOf(cur); return k ? NOW[k === 'house' ? nameOf(l) === 'uTmV' ? 'wind' : 'fire' : k] : null; };
    gl.useProgram = function (p) { cur = p; return u.call(gl, p); };
    gl.uniform1f = function (l, v) { const t = still(l); return f1.call(gl, l, t == null || !TIME.test(nameOf(l) || 'uT') ? v : swap(v, t)); };
    gl.uniform2f = function (l, a, b) { const t = still(l); if (t != null) { const x = F0 * DRIFT % 600, y = real() / 1000 * DRIFT % 600; if (kindOf(cur) === 'clouds' && b >= x - 1e-5 && b <= y + 1e-5) b = t / 1000 * DRIFT % 600; } return f2.call(gl, l, a, b); };
    gl.uniform4f = function (l, a, b, c, d) { const t = still(l); if (t != null && /Sway|Wi|Air|Why|T/.test(nameOf(l) || 'T')) { a = swap(a, t); b = swap(b, t); d = swap(d, t); } return f4.call(gl, l, a, b, c, d); };
  }
  function deaf() { if (!M.on) return; M.on = false; for (const n in own) if (own[n][0]) gl[n] = own[n][1]; else delete gl[n]; own = null; cur = null; }

  /* ---------- the processor ---------- */
  /* f with another clock: T milliseconds, or the clock as it is outside when T is null (something that runs, called from something frozen) */
  const put = f => { if (f) performance.now = f; else delete performance.now; }, has = () => Object.prototype.hasOwnProperty.call(performance, 'now') ? performance.now : null;
  function scope(T, f, me, args) { if (T == null && !depth) return f.apply(me, args); const was = has(); if (!depth) out = was; depth++; put(T == null ? out : () => T); try { return f.apply(me, args); } finally { depth--; put(was); } }
  const wrap = (k, get, set) => { try { const f = get(); if (typeof f === 'function') set(function () { return any ? scope(typeof k === 'function' ? k() : NOW[k], f, this, arguments) : f.apply(this, arguments); }); } catch (e) { bad('wrap ' + k, e); } };
  const softly = k => () => NOW[k] != null ? k === 'fire' ? blaze : soft : null;
  wrap('fire', () => l116Lights, f => { l116Lights = f; }); wrap('fire', () => draw119, f => { draw119 = f; }); wrap(softly('fire'), () => tickFire119, f => { tickFire119 = f; }); wrap('fire', () => smokeDraw, f => { smokeDraw = f; }); wrap(softly('fire'), () => islandHearthFx831, f => { islandHearthFx831 = f; });
  wrap(softly('wind'), () => isw117Draw, f => { isw117Draw = f; });
  wrap('animals', () => faunaDrawHook72, f => { faunaDrawHook72 = f; }); wrap('animals', () => drawRigs, f => { drawRigs = f; });
  wrap('water', () => rhDraw113, f => { rhDraw113 = f; }); wrap('people', () => drawHumanoid63, f => { drawHumanoid63 = f; }); wrap('people', () => c117DrawActors, f => { c117DrawActors = f; }); wrap('people', () => drawHumanMesh, f => { drawHumanMesh = f; });   /* the islanders are only lined up in the first, and drawn later in the last */
  if (typeof HAIR16 !== 'undefined' && HAIR16.step) { const was = HAIR16.step; HAIR16.step = function (m, st, B, now, a, b, c, y) { return was.call(this, m, st, B, !any ? now : NOW.wind != null ? soft / 1000 : depth ? real() / 1000 : now, a, b, c, y); }; }
  { const was = windNow; windNow = function () { if (!any || NOW.wind == null) return was.apply(this, arguments); if (wind !== wind) wind = was.apply(this, arguments); return wind; }; }
  /* the sea's own creatures do not live on; its plants, and the current they stand in, belong to the water */
  { const was = sea119Live; sea119Live = function () { return any && NOW.animals != null ? undefined : was.apply(this, arguments); }; }
  { const was = sea119Draw; sea119Draw = function () { if (!any || NOW.water == null) return was.apply(this, arguments); const t = SEA119.time; SEA119.time = NOW.water / 1000 - SEA119.t0; try { return was.apply(this, arguments); } finally { SEA119.time = t; } }; }
  { const was = birds90; birds90 = function (dt) { return any && NOW.animals != null ? scope(NOW.animals, was, this, [0]) : was.apply(this, arguments); }; }

  /* the low clouds and the birds under them are drawn in one go: apart when only one of the two stands still */
  { const was = skyDraw, R = HH.routes1208 && HH.routes1208.state, NONE = []; skyDraw = function (sk, amb, fog, dt) { if (!any || !R || NOW.clouds == null && NOW.animals == null) return was.apply(this, arguments); const go = (c, b) => { const c0 = R.clouds, b0 = SKY.birds; if (!c && c0) R.clouds = NONE; if (!b) SKY.birds = NONE; try { return scope(b && !c ? NOW.animals : NOW.clouds, was, this, [sk, amb, fog, b && NOW.animals != null ? 0 : dt]); } finally { if (!c && c0) R.clouds = c0; if (!b) SKY.birds = b0; } }; if (NOW.clouds != null && NOW.animals != null && R.clouds) return go(true, true); go(true, false); return go(false, true); }; }

  /* The low cloud between the hills (039) goes with the wind and lays its shadow on the land, and the camera's own place in it settles over seconds: it shortened how far the sun's shadows reach, so everybody's shadow crept while all stood
     still. Held where it was at that time, and settled at once. How fast it went then nobody wrote down: as fast as when it was stopped */
  { const was = fog9Camera; let sp = null; fog9Camera = function (dt) { if (!any || NOW.clouds == null || !FOG119.w) { sp = null; return was.apply(this, arguments); } const F = FOG119; if (sp == null) sp = .45 + max(0, windNow() - .3) * .5; const t = NOW.clouds / 1000 - F.t0; F.w[0] = F.wd[0] * t * sp; F.w[1] = F.wd[1] * t * sp; return was.call(this, 60); }; }

  /* Rain, falling leaves, dust in the sun and fireflies are moved and drawn in one go (007). What is frozen is put back beforehand by exactly the step it is about to take, so that it is drawn where it was, and afterwards
     it is where it was. The slider takes the drops on from there: they fall, and come in again at the top */
  const KEEP = { d: null, leaf: null, mote: null, fly: null, at: 0 };
  const hold = (n, a, on) => { const k = KEEP[n]; if (!on || !a) { KEEP[n] = null; return null; } if (!k || k.length !== a.length) { KEEP[n] = Float32Array.from(a); if (n === 'd') KEEP.at = NOW.rain; } return KEEP[n]; };
  /* one that was not there yet, or has been brought in from too far away, begins where it is now; the others are where they were */
  const back = (k, a, n) => { if (k) for (let o = 0; o < a.length; o += n) { const to = k[o + 1] < -500 || abs(a[o] - k[o]) + abs(a[o + 2] - k[o + 2]) > .6 && a[o + 1] > -500; for (let j = 0; j < n; j++) if (to) k[o + j] = a[o + j]; else a[o + j] = k[o + j]; } };
  { const was = drawAmbient; drawAmbient = function (L) {
    if (!any || C117.depth > 1 && L116.refl) return was.apply(this, arguments); if (NOW.rain == null) KEEP.d = null; if (NOW.wind == null) KEEP.leaf = KEEP.mote = null; if (NOW.animals == null) KEEP.fly = null;
    if (NOW.rain == null && NOW.wind == null && NOW.animals == null) return was.apply(this, arguments);
    const T = real(), now = T / 1000, dt = min(.05, now - (VB.lt || now)), w = windNow(), D = hold('d', WX.d, NOW.rain != null && WX.d && WX.d.some((v, i) => i % 4 === 1 && v > -500)), F = hold('leaf', WX.leaf, NOW.wind != null), U = hold('mote', WX.mote, NOW.wind != null), Y = hold('fly', WX.fly, NOW.animals != null);
    if (D) { const a = WX.d, snow = WX.s > WX.r, gone = (NOW.rain - KEEP.at) / 1000, top = camEy + 14, span = 16; for (let i = 0; i < a.length / 4; i++) { const o = i * 4; if (D[o + 1] < -500) continue; const r = D[o + 3], v = snow ? 1.1 + r * .6 : 15 + r * 4; let y = D[o + 1]; if (gone) { y = top - (((top - y + gone * v) % span) + span) % span; } a[o + 3] = r; a[o + 1] = y + dt * v; if (snow) { a[o] = D[o] - dt * (w * .9 + sin(now * 1.3 + i) * .5); a[o + 2] = D[o + 2] - dt * cos(now * 1.1 + i * .7) * .4; } else { a[o] = D[o] - dt * w * 2.2; a[o + 2] = D[o + 2]; } } }
    if (F) { const a = WX.leaf, t0 = NOW.wind / 1000; for (let o = 0; o < a.length; o += 5) { if (F[o + 1] < -500) continue; const p = F[o + 3] + 2 * (t0 - now); a[o + 3] = p; a[o + 4] = F[o + 4]; a[o + 1] = F[o + 1] + dt * (.45 + F[o + 4] * .3); a[o] = F[o] - dt * (sin(now * 1.7 + p) * .6 + w * .5); a[o + 2] = F[o + 2] - dt * cos(now * 1.3 + p) * .4; } }
    if (U) { const a = WX.mote; for (let o = 0; o < a.length; o += 4) { if (U[o + 1] < -500) continue; const p = a[o + 3] = U[o + 3]; a[o] = U[o] - dt * (w * .25 + sin(now * .4 + p) * .1); a[o + 1] = U[o + 1] - dt * sin(now * .5 + p) * .08; a[o + 2] = U[o + 2]; } }
    if (Y) { const a = WX.fly, t0 = NOW.animals / 1000; for (let o = 0; o < a.length; o += 4) { if (Y[o + 1] < -500) continue; const p = Y[o + 3] + 2.2 * (t0 - now) / 3; a[o + 3] = p; a[o] = Y[o] - dt * .5 * sin(now * .7 + p); a[o + 2] = Y[o + 2] - dt * .5 * cos(now * .6 + p * 1.3); a[o + 1] = Y[o + 1] - dt * .2 * sin(now * 1.1 + p); } }
    const mine = has(); put(() => T); try { return was.apply(this, arguments); } finally { put(mine); back(D, WX.d, 4); back(F, WX.leaf, 5); back(U, WX.mote, 4); back(Y, WX.fly, 4); }
  }; }
  return M;
})();
/* ===================== [FREEZE 16] END ===================== */
