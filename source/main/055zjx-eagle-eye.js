/* Eagle Eye that does something (Jessie, Dec 15: "level it up, make it matter like Red Dead").
   The old ability set an 8-second timer and asked for markers whose icons were empty and whose box had no style, so
   nothing showed. Now, while it lasts, the world goes muted and what matters stands out, and it grows with use.
   What it shows (everything within reach, with its distance):
     Pale Ones in red, and an arrow at the screen edge for any behind you. Animals in gold. People faintly.
     Level II: plants you can gather glow green.         Level III: tracks. The animal or Pale One nearest your aim
     leaves a trail of glowing prints, and the trail stays after the eye closes so you can follow it.
     Level IV: Pale Ones that are watching or creeping are revealed.   Level V: half the focus cost, the longest reach.
   Cost: the focus core (the third ring's centre), which already drains through the day and is refilled by sleep, ale or a
   Bitter Draught. Each use spends it; when it is too low the eye will not open.
   Growth: spotting a Pale One, finding a plant you then gather, and following a trail to what made it earn experience.
   Saved with the game (d.eagle1). Debug: window.EAGLE1 */
const EAGLE1 = (() => {
  const LV = [
    { xp: 0,   dur: 8,  range: 40, name: 'I' },
    { xp: 60,  dur: 10, range: 50, name: 'II',  gain: 'Plants you can gather now glow green.' },
    { xp: 160, dur: 12, range: 60, name: 'III', gain: 'Tracking: what is nearest your aim leaves a trail you can follow.' },
    { xp: 320, dur: 14, range: 70, name: 'IV',  gain: 'Pale Ones that watch or creep can no longer hide from you.' },
    { xp: 520, dur: 16, range: 80, name: 'V',   gain: 'It costs half the focus, and you see furthest of all.' }];
  const S1 = { xp: 0, lvl: 0, uses: 0 };
  const api = { S: S1, LV, cost: () => (S1.lvl >= 4 ? 8 : 15), seen: new Set(), track: null, trailUntil: 0, plants: new Map(), log: [] };
  const lv = () => LV[S1.lvl];
  /* 17 Dec: the trail and the glow age by the world's time, not the wall clock: a menu or the map left open no longer
     wipes the prints, and on slow frames (a hitch, the test browser) a frame counts for at most 0.25 s. */
  let nowW = 0, nowT = 0;
  const now = () => { const w = performance.now() / 1000; if (nowW && typeof running !== 'undefined' && running && !paused) nowT += Math.min(.25, Math.max(0, w - nowW)); nowW = w; return nowT; };
  const st = document.createElement('style');
  st.textContent = `
/* index.html's .eagle canvas grey is the old effect on its own; the world stays muted, a little darker so marks read */
body.eagle #gl{filter:saturate(.3) sepia(.22) contrast(1.12) brightness(.9)}
#eagleVig{position:fixed;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .45s;background:radial-gradient(ellipse at center,#0000 46%,#0b0a08b0 100%)}
body.eagle #eagleVig{opacity:1}
#eagleMarks{position:fixed;inset:0;z-index:3;pointer-events:none}
#eagleMarks span{position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;will-change:transform}
#eagleMarks span i{display:block;width:11px;height:11px;margin:-6px 0 0 -6px;border-radius:50%;border:2px solid currentColor;box-shadow:0 0 10px currentColor,0 0 2px #000}
#eagleMarks span b{margin:3px 0 0 -6px;font:700 10px/1 Georgia,serif;color:#f4ecdc;text-shadow:0 1px 2px #000,0 0 4px #000}
#eagleMarks .pale{color:#ff3b30}#eagleMarks .pale i{width:15px;height:15px;margin:-8px 0 0 -8px;background:#ff3b3033}
#eagleMarks .beast{color:#f0c050}#eagleMarks .folk{color:#e9e2d4;opacity:.55}#eagleMarks .folk i{width:7px;height:7px;margin:-4px 0 0 -4px}
#eagleMarks .plant{color:#7ee08a}#eagleMarks .plant i{width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:2px;transform:rotate(45deg)}
#eagleMarks .hid i{border-style:dashed}
#eagleMarks .trk{color:#ffe08a}#eagleMarks .trk i{width:15px;height:15px;margin:-8px 0 0 -8px;border-width:3px}
#eagleMarks em{position:absolute;left:0;top:0;width:7px;height:4px;margin:-2px 0 0 -3px;border-radius:50%;background:#ffd25a;box-shadow:0 0 6px #ffb020;opacity:.85}
/* a notched arrowhead: the plain triangle was nearly equilateral, so at many angles another corner read as its tip */
#eagleMarks u{position:absolute;left:0;top:0;width:18px;height:24px;margin:-12px 0 0 -9px;background:#ff3b30;clip-path:polygon(50% 0,100% 100%,50% 72%,0 100%)}
#eagleMarks u.trk{background:#ffd25a}
@media (prefers-reduced-motion:reduce){#eagleVig{transition:none}}`;
  document.head.appendChild(st);
  const vig = document.createElement('div'); vig.id = 'eagleVig'; document.body.appendChild(vig);

  function gainXp(n, why) {
    if (!(n > 0)) return; S1.xp += n; api.log.push([why, n]); if (api.log.length > 30) api.log.shift();
    while (S1.lvl < LV.length - 1 && S1.xp >= LV[S1.lvl + 1].xp) {
      S1.lvl++; const L = lv();
      try { toast('eagleLvl', 'Eagle Eye ' + L.name + '. ' + L.gain + ' (' + L.dur + ' s, ' + L.range + ' m)', 5200); } catch (_) {}
      try { if (typeof VOICE_HUD !== 'undefined') VOICE_HUD.flag('f', 'hit1', 900); const b = OL119.hud.box.f; b.classList.add('gold'); setTimeout(() => b.classList.toggle('gold', CB.eagle > 0), 1600); } catch (_) {}
    }
  }
  api.gainXp = gainXp;

  /* opening the eye: costs focus, lasts and reaches by level */
  const open = eagleEye;
  eagleEye = function () {
    if (CB.eagle > 0) return;
    let f = 100; try { f = isCreative() ? 100 : CORE.f; } catch (_) {}
    if (f < api.cost()) { try { toast('eagle', 'Too tired to focus. Sleep, or drink ale or a Bitter Draught.', 3000); } catch (_) {} return; }
    try { if (!isCreative()) CORE.f = Math.max(0, CORE.f - api.cost()); } catch (_) {}
    S1.uses++; api.seen.clear(); api.spotted = 0;
    const r = open.apply(this, arguments);
    CB.eagle = lv().dur;
    try { toast('eagle', 'Eagle Eye ' + lv().name + ': danger, animals' + (S1.lvl >= 1 ? ', plants' : '') + (S1.lvl >= 2 ? ' and tracks' : '') + ' stand out.', 2200); } catch (_) {}
    return r;
  };
  /* positions over the last 40 s, for tracks (only what is near, every half second) */
  const trail = new WeakMap(); let trailT = 0; api.trailOf = e => trail.get(e) || [];
  // Only these species leave followable ground prints. A bird crossing the
  // reticle still gets a mark, but cannot replace a trail with an empty one.
  const leavesPrints = e => e.type === 'husk' || e.type === 'wanderer' || e.type === 'deer' || e.type === 'rabbit' || e.type === 'burster';
  function record(t) {
    if (t - trailT < .5) return; trailT = t; const R = (lv().range + 20) ** 2;
    for (const e of ents) { if (e.dead || e.v || !leavesPrints(e)) continue;
      if ((e.x - P.x) ** 2 + (e.z - P.z) ** 2 > R) continue;
      let q = trail.get(e); if (!q) { q = []; trail.set(e, q); } const l = q[q.length - 1];
      if (!l || Math.hypot(l[0] - e.x, l[2] - e.z) > .8) { q.push([e.x, e.y, e.z, t]); if (q.length > 80) q.shift(); } }
  }
  const isPale = e => e.type === 'husk' || e.type === 'wanderer' || e.type === 'burster';
  const isBeast = e => !e.v && !isPale(e) && e.def && !e.dead;
  // how far from your aim something is: screen distance from the middle plus its range (lower is nearer); null when unseen
  function aimScore(e) { const cx = innerWidth / 2, cy = innerHeight / 2, d = Math.hypot(e.x - P.x, e.z - P.z); if (e.dead || e.hidden || d > lv().range) return null;
    const s = toScreen(e.x, e.y + 1, e.z); if (!s || s[0] < 0 || s[0] > innerWidth || s[1] < 0 || s[1] > innerHeight) return null; return Math.hypot(s[0] - cx, s[1] - cy) + d * 3; }
  function pickTrack() {
    // the one nearest the middle of the screen, within reach
    let best = null, bd = 1e9;
    for (const e of ents) { if (e.dead || e.hidden || e.v || !leavesPrints(e)) continue; const k = aimScore(e); if (k != null && k < bd) { bd = k; best = e; } }
    return best && { e: best, k: bd };
  }
  /* drawing */
  let box = null;
  const mark = (cls, s, label) => '<span class="' + cls + '" style="transform:translate(' + (s[0] | 0) + 'px,' + (s[1] | 0) + 'px)"><i></i>' + (label ? '<b>' + label + '</b>' : '') + '</span>';
  eagleTick = function () {
    const t = now(); record(t);
    if (!box) { box = document.getElementById('eagleMarks'); if (!box) { box = document.createElement('div'); box.id = 'eagleMarks'; document.body.appendChild(box); } }
    const on = CB.eagle > 0, keepTrail = S1.lvl >= 2 && api.track && t < api.trailUntil && !api.track.dead;
    if (!on && !keepTrail) { if (box.innerHTML) box.innerHTML = ''; if (!on) api.track = keepTrail ? api.track : null; return; }
    let h = '', n = 0; const R = lv().range, W = innerWidth, H = innerHeight;
    if (on) {
      for (const e of ents) {
        if (e.dead || n >= 28) continue; const pale = isPale(e), beast = isBeast(e), folk = !!e.v && e.type === 'villager';
        if (!pale && !beast && !folk) continue;
        const hid = pale && (e.watch || e.creep); if (e.hidden && !(hid && S1.lvl >= 3)) continue; if (hid && S1.lvl < 3) continue;
        const d = Math.hypot(e.x - P.x, e.z - P.z); if (d > (folk ? Math.min(R, 30) : R)) continue;
        const s = toScreen(e.x, e.y + ((e.def && e.def.h) || 1.7) + .35, e.z);
        if (!s || s[0] < -20 || s[0] > W + 20 || s[1] < -20 || s[1] > H + 20) {
          if (pale && d < R) { // an arrow at the edge, pointing where it stands
            const fx = -Math.sin(P.yaw || 0), fz = -Math.cos(P.yaw || 0), dx = e.x - P.x, dz = e.z - P.z, a = Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz);
            const rx = W / 2 + Math.sin(a) * (W / 2 - 30), ry = H / 2 - Math.cos(a) * (H / 2 - 30);
            h += '<u style="transform:translate(' + (rx | 0) + 'px,' + (ry | 0) + 'px) rotate(' + a.toFixed(2) + 'rad)"></u>'; }
          if (pale && !api.seen.has(e)) { api.seen.add(e); if (api.spotted++ < 4) gainXp(e.hostile || e.watch || e.creep ? 8 : 5, 'spotted a Pale One'); }
          continue; }
        n++;
        h += mark((pale ? 'pale' : beast ? 'beast' : 'folk') + (hid ? ' hid' : '') + (api.track === e ? ' trk' : ''), s, folk ? '' : Math.round(d) + ' m');
        if (!api.seen.has(e) && !folk) { api.seen.add(e); if (pale && api.spotted++ < 4) gainXp(e.hostile || e.watch || e.creep ? 8 : 5, 'spotted a Pale One'); else if (beast && api.spotted++ < 6) gainXp(1, 'spotted an animal'); }
      }
      if (S1.lvl >= 1 && F119.plan) { const R2 = Math.min(R, 35); let m = 0;
        for (const f of F119.plan) { if (m >= 12) break; const G = GATHER119[f.kind]; if (!G) continue; const d = Math.hypot(f.x - P.x, f.z - P.z); if (d > R2) continue;
          try { if (gone119(f)) continue; } catch (_) {}
          const s = toScreen(f.x, surfaceY(f.x, f.z) + 1.1, f.z); if (!s) continue; m++; api.plants.set(f.id, t); h += mark('plant', s, Math.round(d) + ' m'); } }
      /* tracking holds on to what it has: it moves to something else only when you clearly aim at it (well nearer the middle),
         or when the one it holds is gone from sight. It used to hop to whatever was nearest each frame, so a hare crossing
         the view stole the deer you were following and its trail vanished. */
      if (S1.lvl >= 2) { const pick = pickTrack(), cur = api.track && !api.track.dead ? aimScore(api.track) : null;
        if (pick && pick.e !== api.track && (cur == null || pick.k < cur * .55 - 20)) { api.track = pick.e; api.trackFrom = Math.hypot(pick.e.x - P.x, pick.e.z - P.z); }
        if (api.track) api.trailUntil = t + 25; }
    }
    if (S1.lvl >= 2 && api.track && !api.track.dead) {
      const q = trail.get(api.track) || []; let k = 0;
      for (let i = q.length - 1; i >= 0 && k < 40; i--) { const p = q[i]; if (t - p[3] > 40) break; const s = toScreen(p[0], p[1] + .05, p[2]); if (!s) continue; k++; h += '<em style="transform:translate(' + (s[0] | 0) + 'px,' + (s[1] | 0) + 'px)"></em>'; }
      if (!on) { const k = api.track, s = toScreen(k.x, k.y + ((k.def && k.def.h) || 1.5) + .35, k.z), W = innerWidth, H = innerHeight;
        if (s && s[0] > -20 && s[0] < W + 20 && s[1] > -20 && s[1] < H + 20) h += mark('trk ' + (isPale(k) ? 'pale' : 'beast'), s, Math.round(Math.hypot(k.x - P.x, k.z - P.z)) + ' m');
        else { /* out of sight: a gold arrow at the edge keeps pointing at what you are tracking */
          const fx = -Math.sin(P.yaw || 0), fz = -Math.cos(P.yaw || 0), dx = k.x - P.x, dz = k.z - P.z, a = Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz);
          h += '<u class="trk" style="transform:translate(' + ((W / 2 + Math.sin(a) * (W / 2 - 30)) | 0) + 'px,' + ((H / 2 - Math.cos(a) * (H / 2 - 30)) | 0) + 'px) rotate(' + a.toFixed(2) + 'rad)"></u>'; } }
      // following a trail to what made it
      const d = Math.hypot(api.track.x - P.x, api.track.z - P.z);
      if (d < 6 && (api.trackFrom || 0) > 14) { gainXp(isPale(api.track) ? 20 : 15, 'followed a trail'); api.trackFrom = 0; }
    }
    if (box.innerHTML !== h) box.innerHTML = h;
  };
  /* a plant found with the eye and then gathered */
  { const g = typeof gather119 === 'function' ? gather119 : null;
    if (g) gather119 = function (f0) { const f = f0 || F119.near, seen = f && api.plants.get(f.id); const r = g.apply(this, arguments); try { if (seen && now() - seen < 60) { api.plants.delete(f.id); gainXp(4, 'gathered a plant you found'); } } catch (_) {} return r; }; }
  /* a tracked animal brought down */
  HH.on('tick:filter', function (r) { try { const k = api.track; if (k && k.dead && !k._eagleXp && !isPale(k) && Math.hypot(k.x - P.x, k.z - P.z) < 12) { k._eagleXp = 1; gainXp(15, 'brought down what you tracked'); api.track = null; } } catch (_) {} return r; }, { id: 'eagle1/hunt', owner: 'lead', order: 99200 });
  /* the focus ring: the core is the focus you have to spend; the ring is the time left while it is open */
  const hud = ol119HudTick;
  ol119HudTick = function () { const r = hud.apply(this, arguments); try { const H = OL119.hud, b = H.box.f; if (!b) return r;
      const f = Math.max(0, Math.min(100, isCreative() ? 100 : CORE.f)), c = Math.round(f / 100 * 13), y = 19 - c;
      if (H.core.f.getAttribute('y') !== String(y)) { H.core.f.setAttribute('y', String(y)); H.core.f.setAttribute('height', String(25 - y)); }
      const ready = f >= api.cost(), act = CB.eagle > 0, nx = LV[S1.lvl + 1];
      const text = 'Eagle Eye ' + lv().name + (act ? ', open: ' + Math.ceil(CB.eagle) + ' seconds left' : ready ? ', ready' : ', too tired to focus') + '. Focus ' + Math.round(f) + ' percent' + (nx ? '. ' + (nx.xp - S1.xp) + ' to level ' + nx.name : '');
      if (b.getAttribute('aria-valuetext') !== text) { b.setAttribute('aria-valuetext', text); b.title = text; }
      if (!act) { const v = (H.C * (ready ? 100 : f) / 100).toFixed(1); H.ring.f.setAttribute('stroke-dasharray', v + ' ' + H.C.toFixed(1)); }
      else H.ring.f.setAttribute('stroke-dasharray', (H.C * CB.eagle / lv().dur).toFixed(1) + ' ' + H.C.toFixed(1));
      b.classList.toggle('low', !act && !ready);
    } catch (_) {} return r; };
  /* saved with the game */
  HH.on('extSave:filter', d => { try { d.eagle1 = { xp: S1.xp, lvl: S1.lvl, uses: S1.uses }; } catch (_) {} return d; }, { id: 'eagle1/save', owner: 'lead', order: 99201 });
  HH.on('extLoad:after', function (d) { try { const e = d && d.eagle1; S1.xp = e && +e.xp || 0; S1.lvl = Math.max(0, Math.min(LV.length - 1, e && +e.lvl || 0)); S1.uses = e && +e.uses || 0; } catch (_) {} }, { id: 'eagle1/load', owner: 'lead', order: 99202 });
  window.EAGLE1 = api;
  return api;
})();
