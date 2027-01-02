/* ===================== [SMOOTH FRAME v1.16] BEGIN ===================== */
/* 15 Dec 2026. Jessie's frame rules, applied together (owner claude):
   1. Pixel ratio is capped (1.5 on iPhone and iPad, 2 elsewhere) and a dynamic resolution scaler lowers the render
      resolution as soon as the frame rate holds under 50 fps, and raises it again when frames are quick. Resolution goes
      first; the older detail governor (DR levels) only steps in once the resolution is at its floor. If the lowest
      resolution is still too slow, the full one is tried again for a moment, and stays if it is no slower (28 Dec 2026).
   2. Phones aim for 60 fps. Only when the lowest resolution still cannot hold 40 fps do they fall back to the steady
      30 fps pacing of v1.3.1, and they try 60 again later.
   3. People and animals think on a fixed step: 30 Hz near and on screen, 10 Hz off screen or past 40 m, 4 Hz past 80 m.
      Each entity has its own phase, so the work is spread evenly over frames. Drawing blends position, facing and
      stride between the last two steps, so motion stays smooth at 60 fps. Anyone you fight, hold, ride or stand
      against (within 3.5 m) still updates every frame.
   4. On phones the full-screen post pass is off and the sun shadow map is redrawn only when the view has moved or
      every third frame, not every frame.
   Off with S.smooth16 = false. SMOOTH16.state() reports what it is doing. */
(function () {
  if (window.SMOOTH16) return;
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
  const phone = () => S.phone1202 === true;
  const on = () => S.smooth16 !== false;
  const Z = { s: 0, ema: 16.7, work: 8, lowT: 0, hiT: 0, slowT: 0, pace30: false, tried60: 0, lastTs: 0, frame: 0, sized: '',
    steps: 0, everyF: 0, lerped: 0, snapped: 0, shSkip: 0, shRun: 0, resChanges: 0 };

  /* ---------- 1. pixel ratio cap and dynamic resolution ---------- */
  function maxScale() {
    const q = S.quality ?? 1, dpr = window.devicePixelRatio || 1;
    if (q === 0) return Math.min(dpr, .65);
    const cap = ios || phone() ? 1.5 : q === 1 ? 1.5 : 2;
    return Math.min(dpr, cap);
  }
  function minScale() { return Math.min(maxScale(), .6); }
  function startScale() { return phone() ? Math.min(maxScale(), 1) : maxScale(); }
  const q05 = v => Math.round(v * 20) / 20;
  const resize0 = resize;
  resize = function () {
    if (!on()) return resize0.apply(this, arguments);
    if (!Z.s) Z.s = startScale();
    const auto = S.autoPerf !== false, sc = auto ? Math.max(minScale(), Math.min(maxScale(), Z.s)) : maxScale();
    let w = Math.max(2, Math.floor(innerWidth * sc)), h = Math.max(2, Math.floor(innerHeight * sc));
    const cap = (S.quality ?? 1) === 2 ? 4.2e6 : 2.6e6; if (w * h > cap) { const f = Math.sqrt(cap / (w * h)); w = Math.floor(w * f); h = Math.floor(h * f); }
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; Z.resChanges++; }
    rScale = w / innerWidth;
  };
  // Setting canvas dimensions erases its contents. In First Light, input polls
  // can outnumber paints. Apply a governor change only on the next real draw.
  function scaleCanvas(){
    if(lisunaOpening.poll&&HH.islandNight?.active)Z.pendingResize=true;
    else resize();
  }
  function setScale(v) { v = q05(Math.max(minScale(), Math.min(maxScale(), v))); if (v === Z.s) return false; Z.s = v; scaleCanvas(); return true; }

  /* the frame clock: real interval between frames and the CPU time of each frame */
  // While pacing at 30, intervening button polls can cost almost nothing.
  // Only a draw tells us whether there is headroom to retry 60.
  let drew = false;
  const frame0 = frame;
  frame = function (ts) {
    const t0 = performance.now();
    /* one long frame is something being made, not a slow chip (28 Dec 2026): it counts only if the next one is long as well */
    if (Z.lastTs && ts > Z.lastTs) { const ms = Math.min(250, ts - Z.lastTs), spike = ms > 60 && ms > Z.ema * 3; if (spike && !Z.spike) Z.spike = true; else { Z.spike = false; if (!Z.pace30 || ms > 20) Z.ema = Z.ema * .9 + ms * .1; } }
    Z.lastTs = ts; Z.frame++;
    // First Light polls input even when the founder simulation is paused.
    // Its manual camera path used to miss the resolution governor entirely.
    if(lisunaOpening.poll&&HH.islandNight?.active&&!document.hidden){
      const dt=Math.min(.05,Math.max(0,(ts-Z.openAt)/1000||0));
      if(dt>0)perfTick(dt);
      Z.openAt=ts;
    }else Z.openAt=0;
    drew = false;
    frame0.call(this, ts);
    if (drew) Z.work = Z.work * .9 + (performance.now() - t0) * .1;
  };
  /* phones: 60 fps unless the floor cannot hold 40 */
  if (window.EsmaruPerf131) { const acc0 = EsmaruPerf131.acceptFrame;
    EsmaruPerf131.acceptFrame = function (ts) { if (on() && phone() && !Z.pace30) return true; return acc0.call(this, ts); }; }

  /* Fewer points in the picture only help a chip that has too many of them to paint. Where the time goes into people, trees or the game itself, the picture
     went soft for nothing. Jessie, 28 Dec 2026: "every mission … should be able to show clearly". So a second after the lowest resolution turned out to be too slow
     as well, the full one is tried for a second and a half (in stages on phones) (less, if it is far worse). No slower: it stays, and detail gives way instead, as it did at the floor.
     Slower: back, and tried again after 45 s, then 90, at most every five minutes. True: the resolution is not to be touched now */
  Object.assign(Z, { tryT: 0, tryE: 0, tryFrom: 0, keepT: 0, keepE: 0, badT: 0, floorT: 0, waitT: 0, waitN: 45 });
  // On phones compare each step with the original floor cost. A direct .6 → 1.5
  // trial allocated 6.25 times as many pixels just when frames were late.
  function probe() {
    Z.tryT = 1e-6;
    setScale(phone() ? Math.min(maxScale(), Z.s + .15) : maxScale());
  }
  function leave(dt) {
    if (Z.keepT > 0) {
      Z.keepT -= dt; if (Z.ema > Z.keepE * 1.5) { if ((Z.badT += dt) > 1) Z.keepT = 0; } else { Z.badT = 0; if (Z.keepT <= 0 && Z.ema > 17.6 && Z.ema < Z.keepE * 1.2) Z.keepT = 30; }
      return Z.keepT > 0;
    }
    if (Z.tryT > 0) {
      Z.tryT += dt; const bad = Z.tryT > .4 && Z.ema > Z.tryE * 1.6; const more = phone() && Z.s + .025 < maxScale();
      if (!bad && Z.tryT < (more ? .65 : 1.5)) return true;
      const good = !bad && Z.ema <= Z.tryE * 1.12; Z.tryT = 0;
      if (good && more) { probe(); return true; }
      if (good) { Z.keepT = 30; Z.keepE = Math.max(Z.ema, 18); Z.badT = 0; Z.waitN = 45; } else { Z.waitT = Z.waitN; Z.waitN = Math.min(300, Z.waitN * 2); setScale(Z.tryFrom); }
      return true;
    }
    if (Z.waitT > 0) Z.waitT -= dt;
    if (Z.ema > 20 && Z.s <= minScale() + .001 && maxScale() > minScale() + .1) { if ((Z.floorT += dt) > 1 && !(Z.waitT > 0)) { Z.floorT = 0; Z.tryE = Z.ema; Z.tryFrom = Z.s; probe(); return true; } } else Z.floorT = 0;
    return false;
  }
  const perfTick0 = perfTick;
  perfTick = function (dt) {
    if (!on()) return perfTick0.apply(this, arguments);
    if (S.autoPerf === false || ((!running || inMenu) && !HH.islandNight?.active)) return;
    if (Z.pace30) {
      /* steady 30: keep the older phone governor, and try 60 again when the frames are light */
      perfTick0.apply(this, arguments);
      if ((Z.tried60 += dt) > 30 && Z.work < 12) { Z.pace30 = false; Z.tried60 = 0; Z.ema = 16.7; }
      return;
    }
    const left = leave(dt), floor = Z.keepT > 0 || !(Z.tryT > 0) && Z.s <= minScale() + .001;
    if (left) Z.lowT = Z.hiT = 0;
    /* under 50 fps for half a second: lower the resolution a step */
    else if (Z.ema > 20) { Z.lowT += dt; if (Z.lowT > .5) { Z.lowT = 0; setScale(Z.s * .88); } } else Z.lowT = Math.max(0, Z.lowT - dt);
    /* quick frames for 2.5 s: raise it a little */
    if (!left && Z.ema < 17.6 && Z.s < maxScale()) { Z.hiT += dt; if (Z.hiT > 2.5) { Z.hiT = 0; setScale(Z.s * 1.07); } } else Z.hiT = 0;
    /* detail: only once the resolution is at its floor (match the 40 fps gate on phones), back up when frames are quick */
    DR.ema = Z.ema;
    if (floor && Z.ema > (phone() ? 25 : 27) && DR.level < 2) { DR.lowT += dt; if (DR.lowT > 1.2) { DR.level++; DR.lowT = 0; perfApply(); } } else DR.lowT = Math.max(0, DR.lowT - dt);
    if (Z.ema < 17 && DR.level > 0) { DR.hiT += dt; if (DR.hiT > 8) { DR.level--; DR.hiT = 0; perfApply(); } } else DR.hiT = 0;
    /* phones: the floor and the lowest detail still under 40 fps for 3 s: steady 30 is better than an uneven 35 */
    if (phone() && floor && DR.level >= 2 && Z.ema > 25) { if ((Z.slowT += dt) > 3) { Z.pace30 = true; Z.slowT = 0; Z.tried60 = 0; } } else Z.slowT = phone() && floor && DR.level >= 2 ? Math.max(0, Z.slowT - dt) : 0;
  };
  /* perfApply sets DR.scale for the old resolution steps; resolution is ours now, so it stays at 1 */
  const perfApply0 = perfApply;
  perfApply = function () { const r = perfApply0.apply(this, arguments); if (on()) { DR.scale = 1; scaleCanvas(); } return r; };

  /* ---------- 3. a fixed step for people and animals, drawn in between ---------- */
  const R = new WeakMap(), stepped = [];
  const lerpA = (a, b, t) => { let d = b - a; d -= Math.round(d / 6.283185307) * 6.283185307; return a + d * t; };
  function every(e, d2) {
    return d2 < 12.25 || e === tgtEnt || e === myHorse || e === CB.lock || e === socE || e === BODY63.carry || e === CARRY63.task?.e || e === ROPE118.task?.e ||
      e === CINE69.scene?.actor || e === CINE84.cur?.shot?.e119 || e.hostile || e.brawl || e.cop || e.snatch || e.raid || e.carried63 || e.hold63 || e.hurt > 0 || e.knT > 0 ||
      e._dyT !== undefined || e.flee || (CB.grap && CB.grap.e === e) || (CB.ex && CB.ex.e === e);
  }
  function ivOf(e, d2) { return d2 > 6400 ? .25 : d2 > 1600 || !frusSphere(e.x, e.y + .9, e.z, 1.6) ? .1 : 1 / 30; }
  function rec(e) { let r = R.get(e); if (!r) { r = { acc: Math.random() / 30, len: 1 / 30, px: e.x, py: e.y, pz: e.z, pa: e.yaw || 0, pn: e.anim || 0, cx: e.x, cy: e.y, cz: e.z, ca: e.yaw || 0, cn: e.anim || 0, live: false, sx: 0, sy: 0, sz: 0, sa: 0, sn: 0 }; R.set(e, r); } return r; }
  const upd0 = updateEnt;
  updateEnt = function (e, dt) {
    if (!on() || !(dt > 0) || !e || SLEEP65.simulating || bmOn) return upd0.apply(this, arguments);
    const dx = e.x - P.x, dz = e.z - P.z, d2 = dx * dx + dz * dz, r = rec(e);
    if (every(e, d2)) { r.live = false; r.acc = 0; Z.everyF++; return upd0.apply(this, arguments); }
    const iv = ivOf(e, d2);
    r.acc += dt;
    if (r.acc < iv - 1e-4) return;
    /* frames slower than the step: it steps every frame anyway, and blending would only draw it a frame late */
    if (dt >= iv) { r.live = false; r.acc = 0; Z.steps++; return upd0.apply(this, arguments); }
    /* the entity was moved by someone else since our last step (carried, placed, a scene): start from there */
    if (e.x !== r.cx || e.z !== r.cz || e.y !== r.cy) { r.cx = e.x; r.cy = e.y; r.cz = e.z; r.ca = e.yaw || 0; r.cn = e.anim || 0; Z.snapped++; }
    r.px = r.cx; r.py = r.cy; r.pz = r.cz; r.pa = r.ca; r.pn = r.cn;
    const d = r.acc; r.acc = 0; r.len = d; Z.steps++;
    const out = upd0.call(this, e, d);
    r.cx = e.x; r.cy = e.y; r.cz = e.z; r.ca = e.yaw || 0; r.cn = e.anim || 0; r.live = true;
    /* a jump (teleport, respawn): no blending across it */
    if ((r.cx - r.px) ** 2 + (r.cz - r.pz) ** 2 > 9) { r.px = r.cx; r.py = r.cy; r.pz = r.cz; r.pa = r.ca; r.pn = r.cn; }
    return out;
  };
  function blendIn() {
    stepped.length = 0;
    for (let i = 0; i < ents.length; i++) {
      const e = ents[i], r = R.get(e); if (!r || !r.live || e.dead) continue;
      if (e.x !== r.cx || e.z !== r.cz || e.y !== r.cy) { r.live = false; continue; }
      const t = Math.min(1, r.acc / (r.len || 1 / 30)); if (t >= 1) continue;
      r.sx = r.px + (r.cx - r.px) * t; r.sy = r.py + (r.cy - r.py) * t; r.sz = r.pz + (r.cz - r.pz) * t; r.sa = lerpA(r.pa, r.ca, t); r.sn = r.pn + (r.cn - r.pn) * t;
      e.x = r.sx; e.y = r.sy; e.z = r.sz; if (e.yaw !== undefined) e.yaw = r.sa; if (e.anim !== undefined) e.anim = r.sn;
      stepped.push(e); Z.lerped++;
    }
  }
  function blendOut() {
    for (let i = 0; i < stepped.length; i++) {
      const e = stepped[i], r = R.get(e); if (!r) continue;
      /* only put back what drawing did not change itself */
      if (e.x === r.sx) e.x = r.cx; if (e.y === r.sy) e.y = r.cy; if (e.z === r.sz) e.z = r.cz;
      if (e.yaw === r.sa) e.yaw = r.ca; if (e.anim === r.sn) e.anim = r.cn;
    }
    stepped.length = 0;
  }
  const render0 = render;
  render = function () {
    drew = true;
    if(Z.pendingResize){Z.pendingResize=false;resize()}
    if (!on() || !running) return render0.apply(this, arguments);
    blendIn();
    try { return render0.apply(this, arguments); } finally { blendOut(); }
  };

  /* ---------- 4. phones: no post pass, a lazier sun shadow map ---------- */
  if (typeof postLvl === 'function') { const pl0 = postLvl; postLvl = function () { return on() && phone() ? 0 : pl0.apply(this, arguments); }; }
  if (typeof l116ShadowPass === 'function') {
    const sp0 = l116ShadowPass, L = { x: 1e9, z: 0, yaw: 0, f: 0, sun: 0 };
    l116ShadowPass = function (st) {
      if (on() && phone() && L116.ok) {
        const sd = typeof sunDir === 'function' ? sunDir() : [0, 1, 0], sun = Math.round(sd[0] * 200) + Math.round(sd[1] * 200) * 1000;
        const still = (camEx - L.x) ** 2 + (camEz - L.z) ** 2 < 2.25 && Math.abs(lerpA(L.yaw, P.yaw || 0, 1) - L.yaw) < .12 && sun === L.sun;
        if (still && Z.frame - L.f < 3) { Z.shSkip++; return; }
        L.x = camEx; L.z = camEz; L.yaw = P.yaw || 0; L.f = Z.frame; L.sun = sun;
      }
      Z.shRun++; return sp0.apply(this, arguments);
    };
  }

  window.SMOOTH16 = {
    state: () => ({ on: on(), phone: phone(), ios, scale: Z.s, min: minScale(), max: maxScale(), canvas: cv.width + 'x' + cv.height, fpsEma: +(1000 / Z.ema).toFixed(1),
      workMs: +Z.work.toFixed(1), kept: Z.keepT > 0, pace30: Z.pace30, detail: DR.level, steps: Z.steps, everyFrame: Z.everyF, blended: Z.lerped, snapped: Z.snapped,
      shadowRun: Z.shRun, shadowSkip: Z.shSkip, resChanges: Z.resChanges, post: typeof postLvl === 'function' ? postLvl() : null }),
    setScale, Z, every, ivOf, rec, blendIn, blendOut
  };
  if (S.smooth16 === undefined) S.smooth16 = true;
  Z.s = startScale(); resize();
})();
/* ===================== [SMOOTH FRAME v1.16] END ===================== */
