/* ===================== [PIECE 02] END ===================== */

/* ===================== [VISUALS v86] BEGIN · PAINTED PLATES AND THE OPENING REELS =====================
   Visuals agent, 7 November 2026. Additive wraps only; needs the [VISUALS v84] block above.
   Builds story/Hollow_Hearth_Cinematics.md CIN-01 "After the wagons" and CIN-02 "The ship turns its back"
   as cine84 reels, in place of the v84 vale flyover, the first time a campaign world becomes playable.

   Plates: shots that happen off the island (Castile, the ship, the sea) cannot be filmed in the world, so they
   are painted live in the drawn style: ink that boils at 8 frames a second, washes, paper grain, rain, flame,
   swell and lamplight, with a slow camera move per shot. A plate shot is { plate:'name', dur, caption, tag }.
   Story can add plates with VX84.plate(name, fn(ctx, w, h, t, u, k)), where k has the ink helpers.
   Shot extras understood here: cue:{set:'arrival',secs:20} | cue:'clear'; stage:fn() draws world props while
   the shot runs (used for the still figure at the tree line). */
const PL86 = { cv: null, x: null, paper: null, w: 0, h: 0, a: 0, plates: {}, seen: 'hh86-cin01-seen' };
function rng86(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function pl86Canvas() {
  if (PL86.cv) return PL86.cv; const D = cine84Dom(), c = document.createElement('canvas'); c.id = 'plate86';
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none'; D.root.insertBefore(c, D.root.firstChild); PL86.cv = c; PL86.x = c.getContext('2d');
  const p = document.createElement('canvas'); p.width = p.height = 256; const q = p.getContext('2d'), r = rng86(7); const im = q.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { const v = 200 + r() * 55; im.data[i * 4] = v; im.data[i * 4 + 1] = v * .97; im.data[i * 4 + 2] = v * .9; im.data[i * 4 + 3] = 255; } q.putImageData(im, 0, 0);
  q.globalAlpha = .08; q.strokeStyle = '#6b5a44'; for (let i = 0; i < 260; i++) { q.lineWidth = .4 + r(); q.beginPath(); const x = r() * 256, y = r() * 256; q.moveTo(x, y); q.lineTo(x + (r() - .5) * 30, y + (r() - .5) * 8); q.stroke(); }
  PL86.paper = p; return c;
}
/* the ink kit handed to every plate */
const K86 = {
  boil: 0, c: null, w: 1, h: 1,
  j(n) { const r = rng86(n * 131 + K86.boil * 977); return (r() - .5); },
  P(x, y) { return [x * K86.w, y * K86.h]; },
  line(pts, wd, col, seed) { const c = K86.c; c.strokeStyle = col; c.lineWidth = wd * K86.h / 720; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => { const x = p[0] * K86.w + K86.j(seed + i) * 2.2, y = p[1] * K86.h + K86.j(seed + i + 50) * 2.2; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); },
  shape(pts, fill, ink, wd, seed) { const c = K86.c; c.beginPath(); pts.forEach((p, i) => { const x = p[0] * K86.w + K86.j(seed + i) * 1.6, y = p[1] * K86.h + K86.j(seed + i + 70) * 1.6; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = (wd || 2) * K86.h / 720; c.lineJoin = 'round'; c.stroke(); } },
  ell(x, y, rx, ry, fill, ink, wd, rot) { const c = K86.c; c.beginPath(); c.ellipse(x * K86.w, y * K86.h, rx * K86.h, ry * K86.h, rot || 0, 0, 6.2832); if (fill) { c.fillStyle = fill; c.fill(); } if (ink) { c.strokeStyle = ink; c.lineWidth = (wd || 2) * K86.h / 720; c.stroke(); } },
  glow(x, y, r, col, a) { const c = K86.c, g = c.createRadialGradient(x * K86.w, y * K86.h, 0, x * K86.w, y * K86.h, r * K86.h); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.fillRect(0, 0, K86.w, K86.h); },
  sky(stops) { const c = K86.c, g = c.createLinearGradient(0, 0, 0, K86.h); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(-K86.w, -K86.h, K86.w * 3, K86.h * 3); },
  rain(t, n, col) { const c = K86.c, r = rng86(3); c.strokeStyle = col; c.lineWidth = 1.1; c.beginPath(); for (let i = 0; i < n; i++) { const x = (r() * 1.3 - .15 + t * .05) % 1.15 * K86.w, y = ((r() + t * (1.4 + r() * .6)) % 1) * K86.h; c.moveTo(x, y); c.lineTo(x - 4, y + 16 + r() * 10); } c.stroke(); },
  flame(x, y, s, t, seed) { const T = Math.floor(t * 12) / 12; for (let i = 0; i < 3; i++) { const h = s * (1 - i * .27) * (.8 + .3 * Math.sin(T * 9 + seed + i * 2)), wd = s * .34 * (1 - i * .25), sw = Math.sin(T * 6 + seed + i) * s * .08;
    K86.shape([[x - wd, y], [x - wd * .6 + sw * .3, y - h * .45], [x + sw, y - h], [x + wd * .55 + sw * .3, y - h * .5], [x + wd, y]], ['#c2410c', '#f59e0b', '#fde68a'][i], i ? null : 'rgba(60,20,5,.8)', 2, seed * 10 + i); } },
  fire(x, y, s, t) { K86.glow(x, y - s * .2, s * 4, 'rgba(255,150,60,A)', .38); K86.flame(x - s * .2, y, s, t, 1); K86.flame(x + s * .22, y, s * .8, t, 4); },
  hatch(x0, y0, x1, y1, n, col, wd, seed) { for (let i = 0; i < n; i++) { const f = i / n; K86.line([[x0 + (x1 - x0) * f, y0], [x0 + (x1 - x0) * f + .03, y1]], wd, col, seed + i * 3); } },
};
function pl86Draw(name, t, u, alpha) {
  const cv = pl86Canvas(), dpr = Math.min(1.5, devicePixelRatio || 1), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = PL86.x, f = PL86.plates[name]; cv.style.opacity = String(alpha); if (!f || alpha <= 0) return;
  K86.c = c; K86.w = w; K86.h = h; K86.boil = Math.floor(performance.now() / (S.reduce ? 330 : 125)) % 64;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.fillStyle = '#12141a'; c.fillRect(0, 0, w, h);
  c.save(); try { f(c, w, h, t, u, K86); } catch (e) { logErr?.(e && e.message, 'plate86:' + name); } c.restore();
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .14; c.globalCompositeOperation = 'multiply'; c.fillStyle = c.createPattern(PL86.paper, 'repeat'); c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; const v = c.createRadialGradient(w / 2, h / 2, h * .42, w / 2, h / 2, h * 1.05); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.28)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
}
const cam86 = (c, u, sx, sy, z0, z1) => { const z = z0 + (z1 - z0) * ease84('inout', u); c.translate(K86.w / 2, K86.h / 2); c.scale(z, z); c.translate(-K86.w / 2 + sx * u * K86.w, -K86.h / 2 + sy * u * K86.h); };
const INK = 'rgba(20,14,10,.92)';
/* ---- CIN-01 plates ---- */
/* v106 claudeA: the plates themselves are drawn in [CINEMA v106], animated */
/* ---- shots: plates use a still world camera behind the paint ---- */
function hold86() { const y = groundY(Math.floor(P.x), Math.floor(P.z)) + 40; return [{ p: [P.x, y, P.z], l: [P.x + 10, y + 3, P.z] }, { p: [P.x, y, P.z], l: [P.x + 10, y + 3, P.z] }]; }
function plateShot86(plate, dur, o) { return Object.assign({ plate, dur, keys: hold86(), force: true, tag: plate, cut: 'fade' }, o || {}); }


{ const st = document.createElement('style'); st.id = 'cine86ttlSky'; st.textContent = '#cine84.ttlSky .ttl{bottom:auto;top:calc(6vh + 3.2vh);transform:none;text-shadow:0 2px 20px rgba(0,0,0,.85),0 0 28px rgba(0,0,0,.5)}'; if (!document.getElementById('cine86ttlSky')) document.head.appendChild(st); }

/* v105 claudeA: the wagons shot is the painted 'ruts' plate, like the rest of the flashback. The in-world night set it
   replaced (RUTS86, ~165 lines) set the real time of day to dusk, which sent villagers to bed and let the Pale spawn
   during the opening. */
function reelCin01(){return openingShots106(0,9)}

function los86(a, b) { for (let i = 1; i < 14; i++) { const t = i / 14; if (cameraBlocked63(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t)) return false; } return true; }
function edgeSpot86(cx, cz, from, minD, maxD, camD) { const cands = treeCanopies.filter(t => !t.sacred81 && Math.hypot(t.x - cx, t.z - cz) > minD && Math.hypot(t.x - cx, t.z - cz) < maxD).sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)).slice(0, 14);
  /* v106 claudeA: nearer cameras and a little to either side when the long view is blocked; the figure must be seen head to foot */
  for (const k0 of camD == null ? [null] : [camD, camD * .7, camD * .48]) for (const tr of cands) for (const sd of [0, .25, -.25]) { const dx = cx - tr.x, dz = cz - tr.z, d = Math.hypot(dx, dz), fx = tr.x + dx / d * 2.2, fz = tr.z + dz / d * 2.2, fy = groundY(Math.floor(fx), Math.floor(fz)) + 1;
    const k = k0 == null ? d - 3 : k0, ux = Math.cos(sd) * dx / d + Math.sin(sd) * dz / d, uz = -Math.sin(sd) * dx / d + Math.cos(sd) * dz / d, cx2 = fx + ux * k, cz2 = fz + uz * k, cy = Math.max(groundY(Math.floor(cx2), Math.floor(cz2)) + 2.2, fy + 1.6);
    if (cameraBlocked63(fx, fy + .5, fz) || cameraBlocked104(cx2, cy, cz2, .8) || roofed105([cx2, cy, cz2])) continue; if (los105([cx2, cy, cz2], [fx, fy + 1.4, fz]) && los105([cx2, cy, cz2], [fx, fy + .5, fz])) return { tr, fx, fy, fz, cx: cx2, cy, cz: cz2, dir: Math.atan2(tr.x - cx, tr.z - cz) }; }
  return null; }
function reelCin02(){return openingShots106(9,13)}
function cine84Landfall(){
  /* v106 codex: skipping either reel exits the whole opening, including on the first playthrough. */
  VX84.lfDone=true;const generation=startGeneration105;
  const two=()=>{if(generation!==startGeneration105||!running)return;cine84Play('cin-02-landfall',reelCin02(),{title:'Esmaru: Those Who Come Home',subtitle:'The ship does not wait',titleAt:9999,titleDur:7,fadeOut:false,skippable:true})};
  return cine84Play('cin-01-wagons',reelCin01(),{title:'After the wagons',titleAt:.8,titleDur:4,skippable:true,onEnd:r=>{if(r==='done')setTimeout(two,30)}});
}
/* per-frame: plates, staged props, cues and the second caption */
function shot86() { return CINE84.on ? CINE84.shots[CINE84.i] : null; }
{ const old = cine84Clock; cine84Clock = function (dt) { const before = CINE84.i, wasOn = CINE84.on; const r = old.apply(this, arguments); const s = shot86();
  if (s && CINE84.on) { if (s.caption2 && CINE84.st > s.dur * .5 && CINE84.el.cap.dataset.s !== s.caption2) { CINE84.el.cap.textContent = s.caption2; CINE84.el.cap.dataset.s = s.caption2; }
    if (s.cue2 && !s._c2 && CINE84.st >= s.cue2.at) { s._c2 = 1; try { story85Cue(s.cue2.set, s.cue2.secs); } catch (_) {} }
    if (s.face && CINE84.saved) { CINE84.saved.yaw = s.face[0]; CINE84.saved.pitch = s.face[1]; } }
  const a = s && s.plate ? 1 : 0; PL86.a = a ? PL86.a + (1 - PL86.a) * Math.min(1, dt * 6) : Math.max(0, PL86.a - dt * 4); if (!CINE84.on) PL86.a = 0;
  if (PL86.cv || (s && s.plate)) { if (PL86.a > .01 && (s && s.plate || PL86.last)) pl86Draw((s && s.plate) || PL86.last, CINE84.st, s ? CINE84.st / s.dur : 1, PL86.a); else if (PL86.cv) PL86.cv.style.opacity = '0'; }
  if (s && s.plate) PL86.last = s.plate; if (CINE84.el && CINE84.el.root) CINE84.el.root.classList.toggle('ttlSky', !!(CINE84.on && CINE84.name === 'cin-01-wagons')); return r; }; }
window.addEventListener('hh:cinematic', ev => { const d = ev.detail || {}; if (d.phase !== 'shot' && d.phase !== 'start') return; const s = shot86(); if (!s || s._c) return; s._c = 1;
  try { if (s.cue === 'clear') story85ClearCue(); else if (s.cue && s.cue.set) story85Cue(s.cue.set, s.cue.secs); } catch (_) {} });
{  HH.on("drawAmbient:before",function(){ try { const s = shot86(); if (s && s.stage) s.stage(); } catch (_) {} },{id:"drawAmbient@v101:23151",owner:"lead",order:-23151,stage:"drawAmbient#8",direct:null}); }
window.VX84.plate = (name, fn) => { PL86.plates[name] = fn; }; window.VX84.landfall = () => cine84Landfall(); window.VX84.reels = { cin01: reelCin01, cin02: reelCin02 };
/* ---- v86.1 · A1-02 "The first supper" (shots 01 to 04; shot 05's choices stay with the story code) ----
   Plays once per world when the first supper is open (and before Sol's Piece 01 supper talk with Amara, which carries the choices), at least three neighbours are seated and you are within
   30 m of the table. Stages an extra steaming bowl facing the trees and a woman in a wet coat at the tree line
   who lifts her hand; both are paint for the camera only and never become entities. */
function supperTable86() { const q = CAMP70 && CAMP70.supper; if (!q) return null; const p = props.find(p => p.tid === 'supper70'); let top = .78;
  if (p && p.t && p.t.parts) { let m = 0; for (const s of p.t.parts) if (Math.max(s[3], s[5]) > .9) m = Math.max(m, s[1] + s[4] / 2); if (m > .3) top = m; }
  const y = (p ? p.y : groundY(Math.floor(q.cx), Math.floor(q.cz)) + 1) + top; return { q, x: q.cx, y, z: q.cz }; }
function bowl86(x, y, z, t) { ibAdd('ell81', x, y + .045, z, 0, .13, .055, .13, .55, .32, .2, 1, 0, .6, 0); ibAdd('ell81', x, y + .08, z, 0, .1, .012, .1, .62, .48, .28, 1, 0, .6, 0);
  for (let i = 0; i < 4; i++) { const k = ((t * .35 + i / 4) % 1), sx = Math.sin(t * 1.3 + i * 2) * .04 * k; ibAdd('ell81', x + sx, y + .14 + k * .5, z + sx * .5, 0, .035 + k * .06, .05 + k * .05, .035 + k * .06, .95, .95, .93, .22 * (1 - k), 0, .3, 0); } }
function wetCoat86(x, y, z, yaw, lift) { const C = [.2, .23, .26], S2 = [.82, .79, .74], cy = Math.cos(yaw), sy = Math.sin(yaw), at = (lx, ly, lz) => [x + lx * cy + lz * sy, y + ly, z - lx * sy + lz * cy];
  for (const lx of [-.07, .07]) { const p = at(lx, .22, 0); ibAdd('ell81', p[0], p[1], p[2], yaw, .045, .22, .045, .18, .15, .13, 1, 0, .5, 0); }
  let p = at(0, .95, 0); ibAdd('ell81', p[0], p[1], p[2], yaw, .2, .62, .14, C[0], C[1], C[2], 1, 0, .5, 0);
  p = at(-.21, 1.08, 0); ibAdd('ell81', p[0], p[1], p[2], yaw, .045, .3, .045, C[0], C[1], C[2], 1, 0, .5, 0);
  const a = lift * 1.9, ax = .21 + Math.sin(a) * .06, ay = 1.12 + Math.sin(a) * .26, az = -Math.sin(a) * .1; p = at(ax, ay, az); ibAdd('ell81', p[0], p[1], p[2], yaw, .045, .3 - lift * .06, .045, C[0], C[1], C[2], 1, 0, .5, 0);
  p = at(ax + .02, ay + .3 * Math.cos(a * .5), az - .05); ibAdd('ell81', p[0], p[1], p[2], yaw, .04, .05, .03, S2[0], S2[1], S2[2], 1, 0, .5, 0);
  p = at(0, 1.66, 0); ibAdd('ell81', p[0], p[1], p[2], yaw, .085, .11, .095, S2[0], S2[1], S2[2], 1, 0, .5, 0); p = at(0, 1.7, .03); ibAdd('ell81', p[0], p[1], p[2], yaw, .1, .12, .09, .1, .08, .07, 1, 0, .5, 0); }
function reelSupper86() {
  const T = supperTable86(); if (!T) return null; const { x, y, z } = T, R = 30;
  const es = edgeSpot86(x, z, null, 14, 34, null), tr = es && es.tr;
  const dir = es ? es.dir : Math.atan2(P.x - x, P.z - z) + Math.PI, ux = Math.sin(dir), uz = Math.cos(dir);
  const bx = x + ux * .75, bz = z + uz * .75, fx = es ? es.fx : x + ux * 22, fz = es ? es.fz : z + uz * 22, fy = groundY(Math.floor(fx), Math.floor(fz)) + 1, fyaw = dir + Math.PI;
  const name = n => villagers().find(e => e.v && e.v.name === n && !e.dead && Math.hypot(e.x - x, e.z - z) < R);
  const willa = name('Willa Reed'), t0 = performance.now() / 1000, stage = s => () => { const now = performance.now() / 1000 - t0, c = CINE84.cur && CINE84.cur.shot; bowl86(bx, y, bz, now);
    if (c && (c.tag === 'wet-coat' || c.tag === 'steam')) wetCoat86(fx, fy, fz, fyaw, c.tag === 'wet-coat' ? clamp((CINE84.st - 5) / 3, 0, 1) : 1); };
  let wh = .7; for (const h of [.7, 1.3, 2, 2.8, 3.6, 4.5]) { wh = h; if (los86([x - ux * 1.2, y + h, z - uz * 1.2], [fx, fy + 1.5, fz])) break; }
  const st = stage(), side = dir + Math.PI / 2, sx = Math.sin(side), sz = Math.cos(side);
  return [
    { keys: [{ p: [x - ux * .4, y + 6.5, z - uz * .4], l: [x, y, z] }, { p: [x - ux * 2.6, y + 2.2, z - uz * 2.6], l: [x, y + .2, z] }, { p: [x - ux * 3.1, y + .75, z - uz * 3.1], l: [x + ux, y + .55, z + uz] }], dur: 10, fov: 42, cut: 'fade', tag: 'table-down', caption: /* v106 bea: bowls pass, as staged */ caption105('table-down'), caption2: 'AMARA VALE: “Bring something useful to the table. We will remember who actually came.”', cue: { set: 'hearth', secs: 22 }, stage: st },
    { keys: [{ p: [bx + sx * 1.8 - ux * .6, y + .55, bz + sz * 1.8 - uz * .6], l: [bx, y + .1, bz] }, { p: [bx - sx * 1.6 - ux * .5, y + .5, bz - sz * 1.6 - uz * .5], l: [bx, y + .12, bz] }], dur: 12, fov: 32, dof: .8, cut: 'fade', tag: 'extra-bowl', caption: /* v106 bea: one caption table */ caption105('extra-bowl'), caption2: 'AMARA: “Leave it. You don’t have to like why.”', stage: st },
    { keys: [{ p: [x - ux * 1.2, y + wh, z - uz * 1.2], l: [fx, fy + 1.3, fz] }, { p: [x - ux * .9, y + wh + .02, z - uz * .9], l: [fx, fy + 1.35, fz] }], dur: 16, fov: [40, 34], cut: 'fade', tag: 'wet-coat', caption: /* v106 bea: one caption table */ caption105('wet-coat'), caption2: willa ? 'WILLA (very low): “She knows this floor.”' : null, cue: 'clear', stage: st },
    { keys: [{ p: [bx - ux * .9 + sx * .35, y + .38, bz - uz * .9 + sz * .35], l: [bx + ux * 6, y + .35, bz + uz * 6] }, { p: [bx - ux * .75 + sx * .3, y + .36, bz - uz * .75 + sz * .3], l: [bx + ux * 6, y + .4, bz + uz * 6] }], dur: 12, fov: 36, dof: .6, cut: 'fade', tag: 'steam', caption: /* v106 bea: one caption table */ caption105('steam'), stage: st, force: true },
  ];
}
function supperCheck86(dt) {
  if (S.cine84 === false || CINE84.on || !(typeof campaignOn70 === 'function' && campaignOn70())) return; const q = CAMP70.supper; if (!q || q.status !== 'open' || PL86.supperDone) return;
  try { if (typeof piece01Data === 'function' && piece01Data().flags && piece01Data().flags.supperSeen) { PL86.supperDone = true; return; } } catch (_) {}
  PL86.supT = (PL86.supT || 0) + dt; if (PL86.supT < 1) return; PL86.supT = 0;
  const seated = Object.values(q.people).filter(p => p.t > 2).length; if (seated < 3 || Math.hypot(P.x - q.cx, P.z - q.cz) > 30 || !cine84Ok() || inMenu || paused) return;
  const key = 'hh86-supper-' + curSlot + '-' + SEED; PL86.supperDone = true; try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch (_) {}
  const s = reelSupper86(); if (s) cine84Play('a1-02-supper', s, { title: 'The first supper', subtitle: 'Bring something useful', titleAt: .9, titleDur: 4.5 });
}
{  HH.on("tick:filter",function(r,dt){ try { supperCheck86(dt); } catch (e) { logErr?.(e && e.message, 'supper86'); } return r; },{id:"tick@v101:23194",owner:"lead",order:23194,stage:"tick#53",direct:null}); }
{  HH.on("startGame:before",function(){ PL86.supperDone = false; },{id:"startGame@v101:23195",owner:"lead",order:-23195,stage:"startGame#54",direct:null}); }
window.VX84.reels.supper = reelSupper86;
/* ===================== [VISUALS v86] END ===================== */











window.HG={LOOK831,lookReport831,colonization831,treeHaunt831,homeLights831,SMK831,IB,SHD,terrainProbe831,blocksAbove831,BID,islHideReport831,rayProbe831,LIFE834,POSE834,ENV834,speakNow835,faceOf:(...a)=>faceOf(...a),get ERRLOG(){return ERRLOG},LIFE68,person68,neighbourhoods68,neighbourhoodPanel68,GATHER68,openGatherings68,createGathering68,TOSS68,startToss68,throwToss68,CARE68,chooseCare68,childLifePanel68,HOME68,layoutHome68,inviteHome68,openHouseChest68,FUNERAL68,HMH,HMB,FOOD67,foodState67,openFood67,LOG67,buyMaterials67,openMaterials67,openGatherers67,COMBAT66,combatFocus66,selectedWeapon66,updateCombatEquip66,PURPOSE66,purposeState66,openPurpose66,openSurvivalGuide66,familyMoment66,realRequest66,serviceVisitDone66,SERVICE_LIFE66,serviceDoor66,beginServiceVisit66,leaveService66,serviceCase66,serviceFloor66,syncServiceScene66,SERVICE66,requiredContents66,missingContents66,repairContents66,repairWorldServices66,serviceReach66,serviceRows66,openServices66,serviceReportText66,SLEEP65,sleepClock65,sleepTarget65,sleepTimeText65,openSleep65,sleepAdjust65,startSleep65,sleepStep65,sleepFrame65,finishSleep65,sleepSafety65,sleepSave65,HOME65,homeFamily65,homeCamera65,homeLedger65,openCreativeGuide64,playerMelee64,CAP64,captureAttacker64,captureAllowed64,beginCapture64,clearCapture64,releaseCapture64,captureRescuer64,captureLanding64,captureWakePanel64,finishCapture64,captureTick64,captureHit64,STEWS64,canConceive64,stewsConception64,bookingParent64,STREET64,streetCandidate64,streetChance64,streetRemark64,streetOffender64,answerStreet64,streetPanel64,streetTick64,ACCESS63,accessSolid63,accessColl63,accessStand63,doorwayAccess63,doorwayOverlap63,localExit63,findExitSpot63,recoverAccess63,accessTick63,HEARTH63,townNeeds63,hearthLedger63,commonsSpot63,eveningCase63,hearthTick63,reportHearthDay63,hearthTalk63,hearthEvent63,CAMERA63,thirdPerson63,setCamera63,cameraBlocked63,cameraFrame63,playerPose63,CARRY63,carryEntity63,carryKind63,carryLine63,reactCarry63,askCarry63,beginLiving63,beginUntie63,cancelLivingTask63,liveCarryTick63,livingPerson63,BODY63,bodyFromEnt63,beginBodyLift63,setBodyDown63,bodyTick63,bodyUse63,nearBurial63,bodyData63,carryPose63,huPick,NPC63,isHumanoid63,drawHumanoid63,corpseDNA63,heritageCell63,VALE_ART63,valeSkins63,hsMesh,hsSync,PALE63,paleReturn63,paleState63,hh31PaleFight,CEM63,LORE63,CLUES63,NATIVE_STORIES63,tellValeStory63,loreJournal63,readClue63,churchEntry63,churchWelcome63,remember63,syncCemetery63,cemeteryRegister63,nearestGrave63,SURV63,VALE63,checkpointData63,safeCheckpoint63,checkpoint63,restoreCheckpoint63,death63,infectionHit63,treatInfection63,infectionPanel63,survivalTick63,firstWatcher63,readVale63,makeVale63,demolishLot,dozeSel,dozeRun,DZ,YARD62,PARCEL62,updateYards62,refreshParcels62,townProjection62,bmRay,ARCH62,openArchery62,closeArchery62,archeryShot62,archeryStep62,cartDraw,CART,findLot,propNeedsRoad,planNeedsRoad,ghostOK,startPlanLot,extSave,extLoad,extReset,inp,RECIPES,craft,BID,get dayCount(){return dayCount},P,S,world,ents,get mode(){return mode},get tod(){return tod},set tod(v){tod=v},startGame,giveItem,setBlock,get tgt(){return tgt},chunks,openBag,openPause,resumeGame,quietRoom,settingsScreen,titleScreen,inv,G,tribe,spawnMob,get running(){return running},
 bps,BP_DEF,gp,openGuide,placeBP,bpUse,bpSite,bpBuildList,plantTree,polA,polG,polN,computePollution,reputation,campusOn,refuseDaily,campusDaily,huskBrain,wildDaily,get tribe(){return tribe},saveGame,townSave,townLoad,dist,wards,newWard,paintWard,fires,startFire,traffic,dailyExtra,computeWards,covered,polOn,settleDay,get wardInfo(){return wardInfo},get ovN(){return ovN},get ovDirty(){return ovDirty},town,zone,roadG,lots,props,bm,enterTV,exitTV,paintRoad,paintZone,openTown,villagers,spawnNewcomer,stockAdd,addProp,PROP_TYPES,groundY,spawn,farmCells,get bmOn(){return bmOn},selectTool,commitTool,analyzeHomes,tick,updateEnts,get simScale(){return simScale},townTick,undo,completeLot,tryGrow,computeDemand,assignHomes,assignJobs,moodOf,findPath,applyPlan,planRoom,rectCells,terrainEdit,terrainStroke,undoTerrain,canPlaceProp,civicDaily,villagerDies,lifeStage,tryRide,rigs,spawnRig,nearestNode,buyHorse,horseBtn,get myHorse(){return myHorse},tut,G,checkConnected,realmDaily,nodeById,setDay(n){dayCount=n},cal,holyDay,calNewDay,makePlayerHome,giveBackHome,findLot,lw,buildableCell,lotAt,approachCells,standOK,solidAt,RT,roadT,RD,placeRoad,net,addRoad,rasterNet,computeZoneGrid,zgrid,zoneOK,bulldoze,spawnNewcomer,law,openShop,LAW,lawWitness,lawSurrender,lawBribe,lawIntimidate,lawWarningShot,lawHood,copAI,spawnCop,lawDispatch,lawCtxCalc,lawFrame,lawWanted,lawEnd,SFX,fxTick,TSP,spOf,treeModel,treeStroke,treeSwapAt,treePlace,treeClearAt,roadFoot,roadHits,streetTreesOf,WARD_LAW,wardLaw,wardLawDaily,lawSanctuary,treeFallStart,TT,plantSpot,saplingGrowTick,breakBlock,LSC,treeSaplings,plantSaplingAtTarget,worldDrops,release83:RELEASE83,releaseReport83,solidAt,psolid,coll,wallBlocks,roadT,lotAt,SPC,chunks,terrainHeights,topOpq,topAny,natCol,natTop,IDX,B,naturalCornerY,PALE,captivesDaily,turnedDNA,paleTick,taken,paleKinds,paleGlitch,cannibalDNA,combatTick,mountTarget,mountSwing,mountHitAt,camFovY,doUse,updateTarget,HMB,MB,mhbShape,mhbWeights,mhbInit,restOrigins,SCN,scanModel,scanModelUV,scanSolve,scanErr,scanData,scanGuess,scanVw,scanDraw,scanColours,sim2,SFRONT,SSIDE,HU,HU_TIERS,HMH,MH,mhInit,mhShape,mhLM,mhWeights,MHMAP,SCULPT,SKIN_DET,SC_KEYS,SC_KIND,sculptP,sculptGenes,baseLM,faceLMd,CHL,TEMPLATES,FEATURE_PRESETS,applyGenes,templateFace,faceCode,readFaceCode,CAS,openCAS,holderPlayer,holderOf,skinCol,EYE_COLS,HAIR_COLS,mCAS,faceLM,faceOf,FST,FMAT,FACE_REGIONS,FACE_KEYS,headFn,headPoint,bodyDims,dnaOf,randomDNA,SSH,softShadow,flushSoftShadows,shadeAt,sunCol,sunDir,SHD,restOrigins,jointOf,buildHuman,DYES,SKIN_RAMP,HU,actPose,GAITS,ACTS,LIFEA,lifeAct,lifeBoom,JOB_ACT,spawnMob,initVillager,GANGS,AMBX,CROWD,LOOT,gangNew,gangMember,gLive,gangFight,startAmbush,ambPay,ambIntim,mountUp,dismountE,riderHit,lootBody,spareE,tieE,execE,helpUp,robE,p4Ctx,LAW,FOC,CORE,AIM,cbFire,VB,eat,ITEMS,held,cbBow,cbSetSel,get hotbarL(){return hotbar},focusOn,focusEnd,paintAt,rayHover,coneBest,tgtOK,coreFood,startVolley,rayClear,get inMenu(){return inMenu},get paused(){return paused},openTown,openGuide,openTalk,openNeeds,openHonor,openWalkBuild,openVillagerInfo,openShop,openPie,socialMenu,openStash,openSocial,openGift,openJournalX:typeof openJournal==='function'?openJournal:null,closeDlg,toast,bubSub,BUB,CTV,ctvSync,drawHorse,RIG_SPEED,rigHit,throwRider,throwStranger,cartAttacked,rigHorseHit,killRigHorse,WILD,TAME,STB,HSUP,TACK,wildSpawn,nearWild,tameAct,horseDown,openCare,openStable,REACT,GZ,LOOSE,DEADH,WRECK,mount,dismount,hLevel,rLine,get SEATY(){return SEATY},set SEATY(v){SEATY=v},get BENCHY(){return BENCHY},set BENCHY(v){BENCHY=v},seatHuman,get camEx(){return camEx},OUT,outSpawn,spawnCop,BLD,bloodPool,KC,killCam,cbArrowHit,cbReact,cbWound,murder,killEnt,ents,CB,get ovN(){return ovN},orphanTrunks,treeHasCrown,get skinCells(){return skinCells},initVillager,addProp,bodies,BP_DEF,renderOpts,computePollution,moodOf,FOUL,foulAt,foulBuild,plg,plagueDaily,declineDaily,startDowngrade,curMiss,CITY_POL,dailyExtra,wallBlocks,hsMesh,RF,rfBuild,rfBand,surfRaw,SMK,RT,placeRoad,segSamples,props,ents,villagers,treeTall,sunFrac,topAny,ZC,roadG,lotAt,net,ZCOL,zone,POST,postLvl,HSL,HS,cellFor,natCol,surfY,naturalCornerY,SOIL,meshChunk,SEA,get,IDX,world,roadT,GRASS,DIRT,dirtyChunks,chunks,fertAt,fertMul,lodPick,lodDist,bmMaxD,feetVis,terrainHeights,PQ,pqSet,AMB,DR,perfApply,CRIME_HEAT,crimeMark,riverPts,worldShape,CART,cartTick,cartDraw,IB,ibAdd,ibFlush,PF,WX,SHD,sunDir,PW,paleTick2,paleOK,paleSpot,watcherBrain,creeperBrain,FU,furnCycle,furnGrab,furnAt,furnItems,lifeOpts,casExtras,cbFoot,VTR,vmTrail,hflex,LIFE,OUT,openPosters,outSpawn,mg2Open,mg2Input,MG2,BUB,convStart,SKY,reactTick,ZC,findLotAny,zcSAT,cbReact,cbZone,rxTick,cbWound,chokeStart,chokeEnd,EX,exTry,exFind,TD,tdTry,tdFind,cbFinisher,bleedTick,cbFlee,cbWeak,cbFearTick,cbPoseOf,giveItem,inv,hotbar,cbSetSel,damagePlayer,refreshHotbar,CB,cbStart,cbBrawl,cbKO,cbAI,cbDefend,cbGrapple,cbMash,cbDodge,cbAim,cbFire,cbAntag,combatTick,drawViewModel,padWalkRD,rdHints,eagleEye,wheelShow,WX,wxRoll,VB,SND,MU,windNow,drawAmbient,vibeTick,ERRLOG,logErr,openProblems,FPS,buildBudget,blink,dirtyChunks,FR,frusUpdate,frusSphere,frusBox,IB,ibAdd,ibFlush,drawTreesI,drawDeco,huPick,DZ,dozeSel,dozeRun,dozeSelect,dozeEnter,dozeLeave,dozeName,padTV,tvBrush,tvCancel,wheelOpen,wheelClose,WHEEL,padReticle,PAD,padTick,padMode,padRoot,openPadGuide,closePadGuide,padHints,padNav,focusables,tapEl,rumble,DR,perfApply,perfTick,flushHumans,menuSkip,huKey,PALE,paleTick,snatchSteer,grab,taken,freeCaptives,captivesDaily,cannibalDNA,campSpot,nearCage,HALL,HALL_CFG,hallPlan,makeHall,removeHall,hallSync,SPC,WSOL,openCAS,casClose,holderPlayer,holderOf,CAS,randomDNA,inheritDNA,dnaOf,playerDNA,buildHuman,bodyDims,HU,meshFor,humanDraw,physDaily,PHYS,banterGame,bgPick,eveningEnd,/* v105 sol: honor shim removed, use standing('settlers') */rebuildSvcCache,closeDlg,stewsGame,stewsDaily,svcStatsDaily,servicesHTML,sexOf,stewsEntry,courtesanTalk,spendEvening,freeHer,eveningPrice,patronOdds,toScreen,emote,emoteFor,NREL,nrel,addNrel,neighbourTick,prefsOf,giftReact,giveGift,openGift,hsChimney,PAINT,startPlanLot,connectLot,bpFinish,houseSkinned,hsSync,HS,homeChoices,hsMesh,LINS,treeCanopies,surfAt,terrainHeights,ghostOK,placeGhost,segEnds,treeTrunkCells,plantTree,flattenLot,feelTick,gradeSegs,clearRoadTrees,shapeAround,padCells,grdEditable,GRD,ZC,zcBuild,feel,bumpFeel,feelLabel,sore,memoryLine,roadGuides,guideSnap,roadLabels,RG,roadRules,bodyFound,collectBody,playerCollect,bodyActs,nearBody,dcWorker,bodies,bodyDaily,deathAftermath,orphanDaily,suspicionDaily,bodyTick,POV,povDaily,bailiff,ruin,myDues,leaseRate,hasHome,hardship,hardDaily,beggarMood,careDaily,birthChance,nannyFee,careUp,SOC,openSocial,closeSocial,runSocial,socialMenu,traitsOf,relLevel,romLevel,antagonize,defuse,robPerson,FAM,famActs,flirt,court,propose,startFamily,birth,switchTo,confirmSwitch,myKids,famDaily,residentsOf,openWorlds,slotUsed,slotInfo,get curSlot(){return curSlot},set curSlot(v){curSlot=v},townPays,ledger,trep,trepParts,trepDaily,pickBg,BGS,propertyHTML,propertyAct,housePrice,rentOf,propertyDaily,ensureOwner,myLots,isHome,openStash,openTravel,safeSleep,openHonor,witnessActs,punch,strike,murder,breakIn,giveCoin,bgDaily,econSave,SK,addXP,skill,JOBS,hireCheck,playMini,MG,mgFinish,stolenN,markStolen,sellStolenAt,openFence,pickpocket,openSearch,confiscate,offerErrand,finishErrand,recogChance,svcPrice,repMul,IN,enterInterior,exitInterior,sceneOf,inAct,talkTo,dlgTap,staffOf,svcWorks,svcMul,crisisDaily,endCrisis,enterTarget,nearEnterable,actionsFor,walkUse,openPie,openWalkBuild,wbStart,wbUse,wbEnd,WB,roomPlan,roomDef,ACT,startAct,stopAct,openNeeds,moodScore,needsTick,LOT_KIND,propRoadMsg,planRoadMsg,planFrontOK,roadLinkTick,snapGhost,svcLinked,propOnCells,services,openTalk,crime,attitude,presence,rumours,shopKind,lawTick,keeperOf,lotNeeds,startUpgrade,upgradeTick,openLotPanel,pickShop,pickHome,LINS,lotLVAt,lotIncome,bpPlanCost,constructTick};
/* ===== [SOUND v88] BEGIN · Audio 2 controller, authored foley and independent mix · mantecas ===== */
/* BEGIN HEARTH AUDIO 2 CONTROLLER */
if(window.HearthScore?.claim)HearthScore.claim('audio2');
if(window.HearthSoundscape?.claim)HearthSoundscape.claim('audio2');
if(window.HearthScore){
  let stopped=false,scoreEngine=null,islandEngine=null,audioContext=null,wasRunning=false,arrivalUntil=0,wasDanger=false,recoveryUntil=0,eventCue=null,manualCue=null,cueSerial=0,storyTailUntil=0;
  let film={active:false,name:null,tag:null},fireNear=0,fireAt=-Infinity,thunderAt=Infinity,thunderUntil=0,scanAt=-Infinity;
  let surroundings={forest:false,shore:false,animal:null,trees:[]};const visualEvents=[];let hushUntil=0,requestedScene88=null,tickedAt=-Infinity;
  /* Shared with [AUDIO v106], which writes it from game events: fight and night music, place, hour, and the mix (ducks for speech and the knock). */
  const live106={fight:null,night:null,nightScene:null,tension:0,zone:null,phase:null,duckUntil:0,duck:1,clearUntil:0,natureDuck:1,hush:0,sea:false};
  for(const field of ['musicLevel','natureLevel','paleLevel','storyLevel'])if(!Number.isFinite(S[field]))S[field]=1;
  function unlock(event){if(!stopped&&event.isTrusted&&(!AC||AC.state==='suspended'))audioInit();}
  document.addEventListener('pointerdown',unlock,{capture:true,passive:true});document.addEventListener('keydown',unlock,true);
  musicTick=function(){};fxMusic=function(){};
  function ensure(){
    if(stopped||!AC||!master)return false;
    if(audioContext!==AC){
      if(scoreEngine)scoreEngine.dispose();if(islandEngine)islandEngine.dispose();audioContext=AC;
      scoreEngine=HearthScore.create(AC,master,{owner:'audio2'});islandEngine=window.HearthSoundscape?HearthSoundscape.create(AC,master,{owner:'audio2'}):null;
      // Existing wind, rain and water join the same nature fader as the new wildlife.
      if(islandEngine){for(const g of [windG,SND.rainHi,SND.rainLo,SND.water])if(g){g.disconnect();g.connect(islandEngine.input('nature'));}}
    }
    return true;
  }
  function position(entity){
    if(!entity)return{gain:.8,pan:0,distance:0};
    const x=entity.x??entity.cx,y=entity.y??P.y,z=entity.z??entity.cz;
    if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(y))return{gain:0,pan:0,distance:999};
    const dx=x-camEx,dy=y+1-camEy,dz=z-camEz,d=Math.hypot(dx,dy,dz),horizontal=Math.hypot(dx,dz),outside=!!HH.placeSound16?.cut(x,y+1,z),occluded=!outside&&d>4&&!IN.on&&!lawLOS(camEx,camEy,camEz,x,y+1,z);/* outside: past the wall of the room you are in, and it comes in by the door (PLACE SOUND 16) */
    // mView's right vector follows the actual cinematic/third-person camera.
    const rendered=Math.hypot(mView[0],mView[8])>.5,rx=rendered?mView[0]:Math.cos(P.yaw),rz=rendered?mView[8]:-Math.sin(P.yaw);
    return{gain:1/(1+Math.pow(d/12,1.7))*(occluded?.45:1),pan:clamp((dx*rx+dz*rz)/Math.max(1,horizontal),-.92,.92),distance:d,occluded,outside,id:entity.id??entity.cdna?.uid??entity.v?.name??entity.rnd};
  }
  function scan(){
    if(!AC||AC.currentTime<scanAt)return;scanAt=AC.currentTime+.5;
    const trees=[];let sacred=false;
    if(!IN.on)for(const tree of treeCanopies){const d=Math.hypot(tree.x-P.x,tree.z-P.z);if(d<15){trees.push(tree);if(tree.sacred81)sacred=true;if(trees.length>=6)break;}}
    let animal=null,best=23;
    if(!IN.on&&!bmOn)for(const e of ents){if(e.dead||e.hidden||!animalSound112(e))continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<best){best=d;animal=e;}}
    if(!IN.on&&!bmOn&&typeof STRAY107!=='undefined')for(const e of STRAY107.list){if(e.hp<=0||['sleep','loaf','sprawl'].includes(e.st))continue;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d<best){best=d;animal=e;}}
    surroundings={forest:sacred||trees.length>=3,shore:(SND.near.water||0)>.2&&P.y<SEA+5,animal,trees};
  }
  function dangerNow(){return COMBAT66.active||PALE.raidOn||LAW.st==='wanted'||ents.some(e=>e.type==='husk'&&!e.dead&&!e.hidden&&(e.sm==='attack'||e.prov>0)&&Math.hypot(e.x-P.x,e.z-P.z)<12);}
  const listenerAir = new Float32Array(3);
  function tick(){
    if(!ensure())return;const now=AC.currentTime;tickedAt=now;scan();window.HearthMusicFocus?.update();
    if(running&&!wasRunning){arrivalUntil=now+40;scanAt=-Infinity;}wasRunning=running;
    const urgent=!!dangerNow(),dialogue=!!CINE69.scene,cinematic=dialogue||film.active;
    if(wasDanger&&!urgent)recoveryUntil=now+12.5;wasDanger=urgent;
    if(manualCue&&manualCue.until!==null&&now>=manualCue.until)manualCue=null;
    if(eventCue&&now>=eventCue.until)eventCue=null;
    const actor=CINE69.scene?.actor,emotion=actor&&typeof lifeTag834==='function'?lifeTag834(actor):'ordinary';
    const realRaid=!!(PALE.raidOn&&(gameHour()>=17.5||gameHour()<7)&&ents.some(e=>!e.dead&&e.type==='husk'&&e.raid));
    const snapshot={running,raid:realRaid,dead:!!(P.dead||SURV63.pending),danger:urgent,search:LAW.st==='search'||LAW.st==='invest',storm:WX.kind==='storm'&&WX.r>.6,
      film:film.active?film.name:null,filmTag:film.tag,dialogue,storyScene:CINE69.scene?.id,sistersScene:HH.sistersStory?.musicScene(),emotion,mood:cinematic?storyMood69():'uneasy',
      chronicle:dialogue&&CINE69.scene.id?.startsWith('chronicle')?(CAMP70.chronicle?.choice||'draft'):null,
      fight:live106.fight,night106:live106.night?live106.nightScene:null,eventCue:eventCue?.scene,lowHealth:P.hp<22,recovering:now<recoveryUntil,
      working:bmOn||terrainEdit.on||!!(CAMP70.repair.held&&!CAMP70.repair.done&&nearDoor70(campaignHome70(0))),
      inside:IN.on,rain:WX.r,fire:(now-fireAt<3&&fireNear>0)||(SND.near.fire||0)>.15,night:skyDay()<.3,arriving:now<arrivalUntil,hour:gameHour(),shore:surroundings.shore,forest:surroundings.forest};
    let scene=HearthScore.select(snapshot);
    // Character conversations keep their own arrangement over generic, interruptible story tails.
    const characterScore=!!(snapshot.dialogue&&snapshot.sistersScene&&!urgent&&!snapshot.dead&&!snapshot.night106&&!snapshot.fight&&!snapshot.search&&!snapshot.lowHealth);
    if(!CAS.on&&manualCue&&(!manualCue.interruptible||(!urgent&&!snapshot.dead))&&!(characterScore&&manualCue.interruptible))scene=manualCue.scene==='raid'&&!realRaid?'tension':manualCue.scene;
    let intensity=manualCue&&Number.isFinite(manualCue.intensity)?manualCue.intensity:urgent?Math.min(1,.55+(P.hp<35?.3:0)+(PALE.raidOn?.2:0)+(LAW.st==='wanted'?.15:0)):snapshot.search?.5:WX.kind==='storm'?Math.max(.2,WX.r):.35;
    if(dialogue&&['fear','anger','hurt','grief'].includes(emotion))intensity=Math.max(intensity,.8);
    const enabled=S.music!==false&&S.volume>0&&!document.hidden&&(CAS.on||!running||!paused||bmOn||cinematic||P.dead||SURV63.pending);
    // Speech (talk scenes and the spoken voice) and [AUDIO v106] ducks for the knock and the voice at the door pull the music down and open a presence dip.
    const speaking=!!(window.speechSynthesis&&speechSynthesis.speaking),ducked=now<live106.duckUntil;
    let duck=now>=thunderAt-.15&&now<thunderUntil?.28:film.active?.85:(dialogue||!!DLG?.npc)?.48:1;if(speaking)duck=Math.min(duck,.42);if(ducked)duck=Math.min(duck,live106.duck);
    const clear=ducked||now<live106.clearUntil?1:speaking||dialogue?.7:0;
    const shotTime=typeof CINE84!=='undefined'?CINE84.st:0;
    const authoredQuiet=film.active&&(['tree-still','wet-coat','steam','hand-off'].includes(film.tag)||film.tag==='sea-chest'&&shotTime<2);
    if(!CAS.on&&!urgent&&(authoredQuiet||now<hushUntil))duck=0;
    if(P.headWater)duck*=.5;
    if(live106.night&&!urgent&&!manualCue)intensity=live106.tension;if(live106.fight==='story')intensity=Math.min(.9,.3+.12*(live106.lessons||0));
    scoreEngine.update({scene,intensity,enabled,level:S.musicLevel,duck,clear,fastDuck:ducked,urgent:urgent||snapshot.dead,immediate:CAS.on||!!manualCue});
    if(islandEngine){const a=surroundings.animal;
      // The canopy follows island weather. Cloth also catches gusts travelling past the listener.
      wind117(P.x,P.y+1.5,P.z,listenerAir);
      const speed=Math.hypot(listenerAir[0],listenerAir[2]);
      islandEngine.update({windStrength:windNow(),localSpeed:speed,cave:false,
        windPan:-(listenerAir[0]*Math.cos(P.yaw)-listenerAir[2]*Math.sin(P.yaw))*.35/Math.max(1,speed),
        enabled:!!(running&&S.volume>0&&!document.hidden&&(!paused||bmOn||cinematic||now<storyTailUntil)),
        nature:S.soundscape!==false&&(!paused||bmOn||cinematic),pale:S.paleVoices!==false&&(!paused||cinematic),story:S.storyAudio!==false,
        natureLevel:S.natureLevel*(ducked?live106.natureDuck:1),paleLevel:S.paleLevel,storyLevel:S.storyLevel,inside:IN.on,zone:live106.zone,site:live106.site?live106.site.id:null/* v110 mantecas: local site beds */,phase:live106.phase,night106:live106.night?Math.max(.15,live106.tension):0,hush:live106.hush,sea:live106.sea,underwater:P.headWater,overhead:bmOn,daylight:skyDay(),hour:gameHour(),rain:WX.r,water:SND.near.water,shore:surroundings.shore,forest:surroundings.forest,threat:urgent,authoredFilm:film.active&&film.name==='cin-01-wagons',worldGain:film.active&&film.name==='cin-01-wagons'?0:1,
        animal:a?{kind:animalSound112(a),...position(a)}:null});
      SND.recordedWater=islandEngine.covers('stream')||islandEngine.covers('shoreWash');
    }
  }
  const alias106={return:'selaVoice',tapping:'knock'}; // older story code still asks for the pre-C-6 names
  function play(kind,entity,options){
    kind=alias106[kind]||kind;if(stopped||!ensure()||!islandEngine||!HearthSoundscape.labels[kind])return false;
    if(HearthSoundscape.categoryOf(kind)==='story')storyTailUntil=AC.currentTime+5;
    if(AC.currentTime-tickedAt>.25||HearthSoundscape.categoryOf(kind)==='story'&&!islandEngine.status.enabled)tick(); /* v110 mantecas: a cue in a paused menu (the Fair, a quest card) must not be dropped */const pos=options?.screen?{gain:.8,pan:options.pan||0,distance:options.distance||0}:position(entity);return islandEngine.play(kind,pos,options);
  }
  function cue(scene,seconds,options={}){
    if(!HearthScore.scenes[scene])throw new Error('Unknown music cue: '+scene);if(!AC)audioInit();if(!ensure())return null;
    hushUntil=0;const owner=options.owner||'cue-'+(++cueSerial);manualCue={scene,owner,intensity:options.intensity,interruptible:options.interruptible!==false,until:Number.isFinite(seconds)&&seconds>0?AC.currentTime+seconds:null};tick();return owner;
  }
  function clearCue(owner){if(!manualCue||owner&&manualCue.owner!==owner)return false;manualCue=null;tick();return true;}
  function visual(event){
    if(stopped)return;const d=event.detail||{},now=AC?AC.currentTime:0;visualEvents.push({event:event.type,time:now,...d});if(visualEvents.length>60)visualEvents.shift();
    if(event.type==='hh:cinematic'){
      if(d.phase==='end'){if(!d.name||d.name===film.name)film={active:false,name:null,tag:null};}
      else film={active:true,name:d.name,tag:d.tag};
    }else if(event.type==='hh:fire'){fireNear=d.near||0;fireAt=now;}
    else if(event.type==='hh:lightning'&&AC){thunderAt=now+(d.delayMs||0)/1000;thunderUntil=thunderAt+1.8;}
  }
  function external(event){const d=event.detail||{};if(d.type==='cue')cue(d.scene,d.seconds,{owner:d.owner,interruptible:d.interruptible});else if(d.type==='release')clearCue(d.owner);else if(d.type==='sound')play(d.kind,d.position,d.options);}
  const eventNames=['hh:cinematic','hh:fire','hh:lightning'];eventNames.forEach(name=>window.addEventListener(name,visual));window.addEventListener('hh:audio',external);
  if(window.HearthSoundscape){
    const baseLoop=sndLoop;sndLoop=function(){const g=baseLoop.apply(this,arguments);if(ensure()&&islandEngine){g.disconnect();g.connect(islandEngine.input('nature'));}return g;};
    function canopy(){scan();const a=surroundings.trees;if(a.length){const t=a[Math.floor(Math.random()*a.length)];return{x:t.x,y:t.y+4,z:t.z};}const angle=Math.random()*6.28;return{x:P.x+Math.cos(angle)*14,y:P.y+4,z:P.z+Math.sin(angle)*14};}
    bird=function(){if(film.active&&film.name==='cin-01-wagons')return;play('bird',canopy());};owl=function(){if(film.active&&film.name==='cin-01-wagons')return;play('owl',canopy());};cricket=function(){if(film.active&&film.name==='cin-01-wagons')return;const a=Math.random()*6.28;play('cricket',{x:P.x+Math.cos(a)*8,y:P.y,z:P.z+Math.sin(a)*8});};
    crackle=function(v){if(film.active&&film.name==='cin-01-wagons')return;play('fireCrackle',null,{level:Math.min(1.2,(v||.02)/.05),cooldown:.06});};
    paleSnd=function(kind,e){
      const pos=position(e);if(pos.gain<.015)return;
      const played=play(kind,e,{key:'pale-'+kind+'-'+(pos.id||''),cooldown:kind==='shriek'?3:.25});
      if(played&&['shriek','breath','whisper','sting'].includes(kind))eventCue={scene:kind==='shriek'?'danger':'tension',until:AC.currentTime+(kind==='shriek'?5:7)};
      if(played&&S.captions!==false&&kind!=='heart')caption('[ '+HearthSoundscape.labels[kind]+' ]');
      if(played&&kind==='breath'&&pos.distance<8)play('paleRattle',e,{key:'rattle-'+(pos.id||''),cooldown:9,level:.45});
    };
    wail72=function(pan,dist,kind){if(!ensure()||!islandEngine)return;tick();islandEngine.play(kind==='scream'?'shriek':kind==='sob'?'paleSob':'cry',{pan,distance:dist,gain:1/(1+Math.pow(dist/20,1.5))},{key:'mourning-'+Math.round(pan*3),cooldown:1});};
    const baseEvent=campaignEvent70;
    campaignEvent70=function(kind,text,who,detail){
      const result=baseEvent.apply(this,arguments);let pos=detail?.home!==undefined?CAMP70.homes[detail.home]?.door:actor69(who);
      if(kind==='return'||kind==='tapping'){const k=CAMP70.kin.find(k=>k.relative===who),e=k&&ents.find(e=>e.director69?.id===k.threat&&!e.dead);if(e)pos=kind==='tapping'?campaignHome70(k.home)?.door:e;}
      const effects={return:'selaVoice',tapping:'knock',breach:'breach',repair:'repair',supper:'supper',parcel:'parcel',chronicleChoice:'chronicle',countResolved:'page',fuel:'fuel',morning:'morning',kinLost:'loss',lost72:'loss',paleGrief72:'paleSob',returned75:'rescue',paleChild72:'rescue',horse72:'horse',cook78:'supper',supper78:'supper',logs78:'woodWork'};
      if(kind==='supper'||kind==='supper78')pos=CAMP70.supper;if(kind==='chronicleChoice')pos=CAMP70.desk;
      const solNight=live106.solNight&&live106.solNight()&&['tapping','return','breach','morning'].includes(kind); // shared night events play these instead
      if(effects[kind]&&!solNight)play(effects[kind],pos,{key:'event-'+kind,cooldown:2,door:'willa'});if(live106.react&&['tapping','return','breach'].includes(kind))live106.react(kind);
      if(kind==='chronicleChoice')play('page',pos,{when:AC?AC.currentTime+1:undefined,cooldown:1});
      const musical={repair:'keeping',supper:'hearth',return:'keeping',tapping:'keeping',breach:'keeping',kinLost:'remembrance',lost72:'remembrance',paleGrief72:'remembrance',morning:'dawn',chapterComplete:'catchHeld',returned75:'catchHeld',logs78:'work',countResolved:CAMP70.case?.resolution==='conceal'?'seams':'keeping',chronicleChoice:CAMP70.chronicle?.choice==='sign'?'seams':'inhabited'};
      if(AC&&musical[kind]&&(!pos||position(pos).gain>.07))eventCue={scene:musical[kind],until:AC.currentTime+(kind==='chapterComplete'?20:10)};return result;
    };
    for(const [method,kind,cooldown,level]of [['grunt','paleRattle',2,.45],['pain','wetCough',1.2,.7],['death','cry',3,.8]]){
      const originalVocal88=SFX[method];SFX[method]=function(entity){if(entity?.type==='husk'){play(kind,entity,{key:'pale-combat-'+method+'-'+(entity.cdna?.uid||entity.rnd||''),cooldown,level});return;}return originalVocal88.apply(this,arguments);};
    }
    const baseParcel=openParcel70;openParcel70=function(){const r=baseParcel.apply(this,arguments);if(r)play('parcel',CAMP70.case?.cache,{cooldown:2});return r;};
    const baseHearth=hearthEvent63;hearthEvent63=function(kind,text){const r=baseHearth.apply(this,arguments);if(kind==='burial'){play('loss');if(AC)eventCue={scene:'remembrance',until:AC.currentTime+20};}return r;};
  }
  if(typeof story85Cue==='function'){
    const oldStoryCue88=story85Cue;
    story85Cue=function(kind,seconds){
      const activeRaid=PALE.raidOn&&(gameHour()>=17.5||gameHour()<7)&&ents.some(e=>!e.dead&&e.type==='husk'&&e.raid);
      if(kind==='raid'){cue(activeRaid?'raid':'keeping',seconds===undefined?(activeRaid?0:8):seconds,{owner:'story85-raid',intensity:.8});return;}
      const id=CINE69.scene?.id||'',amara=requestedScene88==='amara'||/amara|supper/.test(id)||CINE84.on&&CINE84.name==='a1-02-supper',willa=requestedScene88==='willa'||/willa|pantry|piece01-sit/.test(id);
      let specific=({landfall:'inhabited',arrival:'inhabited',ship:'inhabited',gold:'seams',count:'thirteen',repair:'keeping',supper:'hearth',table:'hearth',morning:'catchHeld',hope:'catchHeld',recovery:'catchHeld',grief:'remembrance',hunger:'keeping',cure:'thirteen',rumor:'seams',scout:'seams',party:'wagons',expedition:'wagons',hunters:'wagons',bloom:'forest',storm:'rain',sleep:'keeping',night:'keeping',day:'shore',trade:'shore',danger:'wagons'})[kind];
      if(kind==='hearth')specific=amara?'hearth':'keeping'; // Bea v106: supper is hearth; extraPlace waits for the empty bowl and wet coat
      if(kind==='night'&&willa)specific='keeping';
      if(kind==='tension')specific=CINE84.on&&CINE84.name==='cin-01-wagons'?'wagons':/kellan/.test(id)?'thirteen':willa?'keeping':'seams';
      if(specific){const defaultSeconds=STORY85_CUE[kind]?.[1]??12;cue(specific,seconds===undefined?defaultSeconds:seconds,{owner:'sol-'+kind,intensity:kind==='tension'?.8:.35});}
      const result=specific?undefined:oldStoryCue88.apply(this,arguments);
      if(kind==='count'){play('charcoal',CAMP70.desk,{level:.5,cooldown:8});play('bedFrame',CAMP70.desk,{level:.35,when:AC?AC.currentTime+1:undefined,cooldown:8});}
      if(kind==='gold')play('coins',null,{screen:true,level:.24,cooldown:8});
      return result;
    };
  }
  const oldFirstWilla88=piece01WillaTalk;piece01WillaTalk=function(){const previous=requestedScene88;requestedScene88='willa';try{return oldFirstWilla88.apply(this,arguments);}finally{requestedScene88=previous;}};
  const oldAmaraTalk88=piece02AmaraTalk;piece02AmaraTalk=function(){const previous=requestedScene88;requestedScene88='amara';try{return oldAmaraTalk88.apply(this,arguments);}finally{requestedScene88=previous;}};
  const oldWillaTalk88=piece02WillaTalk;piece02WillaTalk=function(){const previous=requestedScene88;requestedScene88='willa';try{return oldWillaTalk88.apply(this,arguments);}finally{requestedScene88=previous;}};
  const oldSettings88=settingsScreen;
  settingsScreen=function(){const result=oldSettings88.apply(this,arguments);if(!scr.querySelector('[data-s=musicLevel]')){
    const group=document.createElement('div');group.className='audioBalance88';group.innerHTML='<h3>Sound balance</h3>'+[['musicLevel','Music'],['natureLevel','Nature'],['paleLevel','Pale voices'],['storyLevel','Story sounds']].map(([key,label])=>'<div class="row"><label for="audio88-'+key+'">'+label+'</label><input type="range" id="audio88-'+key+'" aria-label="'+label+' level" data-s="'+key+'" min="0" max="1" step=".05" value="'+S[key]+'"></div>').join('');
    const row=scr.querySelector('[data-t=storyAudio]')?.closest('.row')||scr.querySelector('[data-t=music]')?.closest('.row');if(row)row.after(group);else scr.querySelector('.panel')?.appendChild(group);
  }return result;};
  function visibility(){if(AC&&master)master.gain.setTargetAtTime(document.hidden?0:S.volume*.7,AC.currentTime,.08);tick();}
  document.addEventListener('visibilitychange',visibility);const timer=setInterval(tick,100);
  window.HearthIslandAudio={play,stopGroup(name){if(islandEngine)islandEngine.stopGroup(name);},get visualEvents(){return visualEvents.slice();},get status(){return stopped?{enabled:false,history:[]}:islandEngine?.status||{enabled:false,history:[]};}};
  window.HearthSoundtrack={setCue:cue,clearCue,live:live106,get engines(){return ensure()?{score:scoreEngine,island:islandEngine,context:AC}:null;},hush(seconds=2){if(ensure())hushUntil=AC.currentTime+Math.max(0,seconds);},get status(){return stopped?{enabled:false,scene:null}:scoreEngine?{...scoreEngine.status,cue:manualCue?.scene||null,owner:manualCue?.owner||null}: {scene:null,enabled:false};},
    stop(){if(stopped)return;stopped=true;clearInterval(timer);document.removeEventListener('pointerdown',unlock,true);document.removeEventListener('keydown',unlock,true);document.removeEventListener('visibilitychange',visibility);eventNames.forEach(name=>window.removeEventListener(name,visual));window.removeEventListener('hh:audio',external);if(scoreEngine)scoreEngine.dispose();if(islandEngine)islandEngine.dispose();}
  };
}
/* END HEARTH AUDIO 2 CONTROLLER */

/* ===== [SOUND v88] END ===== */

/* ===== [FLOCK AUDIO v93] BEGIN · Claude's visible birds use existing nature sound ===== */
if (window.HearthIslandAudio && !HearthIslandAudio.flockHookVersion) {
  HearthIslandAudio.flockHookVersion = 93;
  window.addEventListener('hh:birds', function (event) {
    const d = event.detail || {}, h = window.HG;
    if (!h || !h.running || h.S.soundscape === false || !Number.isFinite(d.x) || !Number.isFinite(d.z) || !(d.count > 0)) return;
    const tree = h.treeCanopies && h.treeCanopies.find(function (t) { return Math.abs(t.x - d.x) < .1 && Math.abs(t.z - d.z) < .1; });
    const pos = { x: d.x, y: (tree ? tree.y : h.P.y) + (tree && tree.h || 5) * .85, z: d.z };
    HearthIslandAudio.play('bird', pos, { key: 'flock-' + Math.round(d.x) + '-' + Math.round(d.z), cooldown: 2,
      level: Math.min(.8, .35 + Math.min(9, d.count) * .035) });
  });
}
/* ===== [FLOCK AUDIO v93] END ===== */
/* ===== [AUDIO v106] BEGIN · first night, fights, opening reels and places in sound · mantecas ===== */
/* Old combat foley (CBS in FIGHTING v22) asks here before it plays: when a combat event for the same blow arrives in the
   same task, the material-specific v106 sound plays instead of the generic one. */
function legacyFoley106(fn){const L=window.HearthSoundtrack&&HearthSoundtrack.live;if(!L||!L.foley)return fn();const serial=L.foleySerial;
  queueMicrotask(()=>{if(L.foleySerial===serial&&performance.now()-L.foleyAt>40)fn();});}
(function(){
if(!window.HearthSoundtrack||!window.HearthIslandAudio||!HearthSoundtrack.live)return;
const L=HearthSoundtrack.live;
/* v106 codex: queued score changes and event sounds must not survive switching worlds. */
const timers106=new Set();
function later106(fn,ms){const id=setTimeout(()=>{timers106.delete(id);fn()},ms);timers106.add(id);return id}

// Own generator: audio never draws from Math.random, so same-seed boots stay identical.
let seed106=10601;const rnd106=()=>(seed106=(Math.imul(seed106,1664525)+1013904223)>>>0)/4294967296;
/* ---- Names. Every event and music tag this block uses, in one table: a rename by Sol or Bea is a one-line change. ---- */
const EV106={hit:'combat:hit',grab:'combat:grab',guard:'combat:guard',ko:'combat:ko',wake:'ko:wake',start:'combat:start',peak:'combat:peak',end:'combat:end',surrender:'combat:surrender',kill:'combat:kill',
  weaponGrab:'weapon:grab',weaponBreak:'weapon:break',fightStart:'fight:start',fightEnd:'fight:end',lesson:'tutorial:step',
  nightStart:'night:start',knock:'night:knock',voice:'night:voice',choice:'night:choice',bar:'door:bar',lamp:'lamp:light',gutter:'lamp:gutter',breach:'night:breach',nightEnd:'night:end',
  phase:'time:phase',place:'place:enter',beat:'cine:beat',down:'combat:down',parry:'combat:parry',dodge:'combat:dodge'};
const MUSIC106={brawl:'brawl',brawlPeak:'brawlPeak',brawlEnd:'brawlEnd',storyFight:'storyFight',nightFall:'nightFall',firstKnock:'firstKnock',knockerVisit:'knockerVisit',dawn:'dawn'};
const HIT106={fist:'hitFist',fists:'hitFist',stool:'hitStool',jar:'hitJar',log:'hitLog',blade:'hitBlade',knife:'hitBlade',dagger:'hitBlade',sword:'hitBlade',axe:'hitBlade',heavy:'hitLog',club:'hitLog',blunt:'hitLog',staff:'hitStool',stone:'hitStone',throw:'bodyDown'}; // Contact follows the named material: timber, stone, or a body landing.
/* ---- Opening reels and staged moments: sounds placed on each shot by tag. Times are anchors, never seconds, so they
   follow Claude A's timings: 'cut' (shot starts), 'cap'/'cap2' (a caption appears, read from the caption itself),
   a fraction 0-1 of the shot, 'end' (the fade begins), or 'beat:<name>' (a cine:beat event). 'accent' puts one note
   of the score on an anchor; 'restart' starts the score's phrase on the cut. ---- */
const REEL106={
  ruts:{restart:1,foley:[['cut','rainRoad',.45],[.08,'horseBreath',.35],[.2,'leather',.3],[.6,'loss',.15]]},
  'stained-gold':{foley:[['cap','coins',.32],['beat:coin',.5,'coins',.22],[.5,'coins',.2],[.24,'parcel',.3]],accent:[['cap',74]]},
  'charter-thumb':{foley:[['cap','wax',.4],['beat:seal',.35,'wax',.3],[.19,'page',.3]],accent:[['cap2',69]]},
  'gil-share':{foley:[['cut','fireCrackle',.45],[.14,'coins',.3],[.3,'rope',.35]],accent:[['cap2',72]]},
  'sea-chest':{foley:[['cut','hullCreak',.45],['beat:lid',.2,'doorUnbar',.25],[.18,'water',.35]]},
  'seven-hands':{foley:[['cap','linen',.45],[.3,'quillKnife',.35]]},
  'green-shoulder':{foley:[['cut','gull',.4],[.19,'cricket',.45],[.36,'birdAnswer',.25],['end','clayBowl',.2]],accent:[['cap',76]]},
  'name-taken':{accent:[['cap',69]]},
  'to-shore':{foley:[['cut','shoreWash',.35]],accent:[['cap',74]]},
  landfall:{restart:1,foley:[['cut','shoreWash',.5],[.2,'oars',.4],['beat:boot',.55,'water',.45]]},
  'vale-lived':{restart:1,foley:[['cut','birdAnswer',.35],[.4,'townMurmur',.3]],accent:[['cap',74]]},
  'willa-door':{foley:[[.3,'charcoal',.2]],accent:[['cap',69]]},'willa-counts':{foley:[[.3,'charcoal',.2]],accent:[['cap',69]]},
  'boat-away':{restart:1,foley:[['cut','shipBell',.45],[.17,'oars',.35],[.42,'oars',.18]]},
  'tree-still':{foley:[[.32,'wetCough',.25]]},
  'seven-ashore':{foley:[['cut','shoreWash',.35],[.3,'linen',.3]],accent:[['cap',74]]},
  title:{restart:1,accent:[['cut',62],[.5,74]]},'title-crane':{restart:1,accent:[['cut',62],[.5,74]]},
  'table-down':{foley:[['cap','clayBowl',.7],[.13,'broth',.5]]},'extra-bowl':{foley:[['cap','clayBowl',.4],[.3,'linen',.25]],accent:[['cap',69]]},
  'wet-coat':{foley:[[.2,'linen',.22],[.6,'knock',.2,{soft:true}]]},steam:{foley:[['cap','broth',.6],[.6,'broth',.3]]},
  'latch-home':{restart:1,foley:[[.15,'woodWork',.5],['beat:hammer',.35,'woodWork',.5],[.55,'woodWork',.5],['beat:latch',.8,'repair',.6]],accent:[['end',74]]},
  'supper-bowls':{foley:[['cut','clayBowl',.5],[.3,'clayBowl',.4],[.55,'broth',.4]],accent:[['cap',69]]},
  'dark-door':{foley:[[.25,'knock',.3,{soft:true}],[.5,'knock',.25,{soft:true}],['beat:out',.75,'lampGutter',.5]]},
  'treeline-kin':{hush:1,foley:[[.5,'paleRattle',.12]]},
  'ko-fall':{foley:[['beat:fall',.3,'koFall',.8],[.45,'crowdGasp',.4]]},'ko-wake':{foley:[[.2,'koWake',.7]]},
  surrender:{foley:[['cut','linen',.35],[.4,'crowd',.2]]},
  'letter-seal':{foley:[['beat:crack',.25,'wax',.5],[.45,'page',.45]],accent:[['cap',63]]},
  'chronicle-quill':{foley:[['cut','quillKnife',.35],[.3,'chronicle',.45],[.7,'chronicle',.35]]},
  'sela-return':{hush:1,foley:[['beat:drop',.55,'weaponBreak',.35,{item:'jar'}],[.6,'heart',.4]]}
};
/* ---- helpers ---- */
const log106=[];HearthSoundtrack.log106=log106;
function note(ev,detail){log106.push({t:+(performance.now()/1000).toFixed(2),ev,...detail});if(log106.length>300)log106.shift();}
function ac(){const e=HearthSoundtrack.engines;return e&&e.context;}
function now(){const c=ac();return c?c.currentTime:0;}
function snd(kind,pos,options){const ok=HearthIslandAudio.play(kind,pos||null,{group:'audio106-world',...(options||{})});note('sound',{kind,ok:!!ok});return ok;}
const seen=new Set();function on(name,fn,id){HH.on(name,function(d){seen.add(name);try{fn(d||{})}catch(e){if(typeof logErr==='function')logErr(e&&e.message,'audio106')}},{id:'mantecas-audio106-'+id,owner:'mantecas'});}
function spot(d){if(!d)return null;if(d.entity&&Number.isFinite(d.entity.x))return d.entity;if(Number.isFinite(d.x)&&Number.isFinite(d.z))return{x:d.x,z:d.z};return null;}
function itemOf(v){const s=String(v||'').toLowerCase();for(const k of Object.keys(HIT106))if(s.includes(k))return k;return s?s:'fist';}
function home(id){if(typeof CAMP70==='undefined'||!CAMP70.homes)return null;const s=String(id||'');
  if(s==='willa'){const w=typeof storyActor69==='function'?storyActor69('Willa Reed',false):null,u=w&&typeof uid68==='function'?uid68(w):null;return CAMP70.homes.find(h=>u!=null&&h.residents&&h.residents.includes(u))||CAMP70.homes.find(h=>h.index===0)||null;}
  const k=s.split(':')[1];return CAMP70.homes.find(h=>String(h.index)===k||String(h.structure&&h.structure.id)===k||String(h.name)===k)||null;}
function doorAt(id){const h=home(id);return h&&h.door?h.door:{screen:true};}
function lampAt(id){const h=home(String(id||'').split(':')[1]&&('house:'+String(id).split(':')[1]));return h?{x:h.x+(h.W||4)/2,y:h.y+1.5,z:h.z+(h.D||4)/2}:null;}

function playAt(kind,pos,options){return pos&&pos.screen?snd(kind,null,{screen:true,...options}):snd(kind,pos,options);}
function duck(seconds,music,nature){const t=now();if(t>=L.duckUntil){L.duck=music;L.natureDuck=nature;}else{L.duck=Math.min(L.duck,music);L.natureDuck=Math.min(L.natureDuck,nature);}L.duckUntil=Math.max(L.duckUntil,t+seconds);}
L.duckFor=duck; /* v110 mantecas: shared with [AUDIO v110] */
function tense(delta){L.tension=Math.max(.15,Math.min(.95,L.tension+delta));}
function cap(kind){try{if(S.captions!==false&&typeof caption==='function')caption('[ '+HearthSoundscape.labels[kind]+' ]');}catch(_){}}
function marks(){L.foleySerial=(L.foleySerial||0)+1;L.foleyAt=performance.now();}
L.foley=true;
/* ---- fights ---- */
const fight={on:false,story:false,lessons:0,witnesses:0,x:0,z:0,crowdAt:0,gaspAt:0,guardAt:0,blockAt:0};
function fightOn(d,story){if(!fight.on){fight.on=true;fight.lessons=0;for(const o of ['audio106-dawn','audio106-fight','audio106-nightfall'])HearthSoundtrack.clearCue(o);} /* a fight outranks our own timed cues */ fight.story=fight.story||!!story;if(d){fight.witnesses=Math.max(fight.witnesses,(d.witnesses||[]).length);if(Number.isFinite(d.x)){fight.x=d.x;fight.z=d.z;}}
  L.fight=L.fight==='peak'?'peak':fight.story&&!fight.struck?'story':'start';}
// Bea: win and loss share the same quiet after a test (dust, breath, one held line); a street brawl's crowd may shout.
function fightOff(outcome){if(!fight.on)return;const story=fight.story;fight.on=false;fight.story=false;fight.struck=false;L.fight=null;
  HearthSoundtrack.setCue(MUSIC106.brawlEnd,story?10:9,{owner:'audio106-fight'});
  if(fight.witnesses>=2)snd(story?'crowd':outcome==='ko'?'crowdGasp':'crowdCheer',{x:fight.x,z:fight.z},{level:Math.min(story?.45:1,.3+fight.witnesses*.07),cooldown:1});
  fight.witnesses=0;if(L.wasNight&&!L.nightOver){L.night=true;L.wasNight=false;}note('fight:off',{outcome});}
on(EV106.start,d=>fightOn(d,false),'start');
on(EV106.peak,d=>{fightOn(d,false);L.fight='peak';if(fight.witnesses>=2)snd('crowd',{x:fight.x,z:fight.z},{level:.6,cooldown:1});},'peak');
for(const k of ['end','surrender','kill'])on(EV106[k],d=>{if(!fight.story)fightOff(k==='end'?d.outcome||d.why:k);},k);
on(EV106.hit,d=>{marks();const pos=spot(d),item=itemOf(d.item||d.weapon),heavy=!!(d.heavy||d.damage>14||d.zone==='head'&&d.damage>9);
  if(d.dodged)return;
  if(d.parried){snd('parry',pos,{cooldown:.15,key:'parry106'});} // shares a key with combat:parry so one parry sounds once
  else if(d.blocked){fight.blockAt=performance.now();snd('block',pos,{item,cooldown:0});}
  else{snd(HIT106[item]||'hitFist',pos,{item,heavy,zone:d.zone,broke:!!d.broke,cooldown:0,level:heavy?1:.85});
    if(heavy&&fight.witnesses>=2&&now()>fight.gaspAt){fight.gaspAt=now()+4;snd('crowdGasp',pos,{level:.45,cooldown:0});}
    fight.struck=true;} // the first real blow brings the drums in (brawl)
  fightOn(d,false);note('hit',{item,heavy,blocked:!!d.blocked,parried:!!d.parried});},'hit');
// Before Sol's 'blocked' flag, a block shows up only as a guard event; play it unless a blocked hit arrived with it.
on(EV106.guard,d=>{marks();const t=performance.now();queueMicrotask(()=>{if(fight.blockAt>=t-5)return;snd('block',spot(d)||null,{cooldown:.05});});},'guard');
const sidePan=(side,k)=>side===1||side==='right'?k:side===-1||side==='left'?-k:undefined; // Sol: side is 1 right, -1 left
const whoAt=d=>spot(d)||(d&&d.who&&Number.isFinite(d.who.x)?d.who:null);
on(EV106.down,d=>{marks();snd('bodyDown',whoAt(d),{cooldown:.2,key:'down106'});},'down');   // a short knockdown: lighter than the KO fall
on(EV106.parry,d=>{marks();snd('parry',whoAt(d),{cooldown:.15,key:'parry106',pan:sidePan(d.side,.35)});},'parry');
on(EV106.dodge,d=>{snd('dodge',whoAt(d),{cooldown:.12,key:'dodge106',pan:sidePan(d.side,.3)});},'dodge');
on(EV106.grab,d=>{marks();snd(d.broke?'grabBreak':'grab',spot(d),{cooldown:0});},'grab');
on(EV106.ko,d=>{marks();const pos=spot(d);snd('koFall',pos,{cooldown:0});if(fight.witnesses>=2)snd('crowdGasp',pos,{level:.5,when:now()+.45,cooldown:0});
  L.crowdHushUntil=now()+6;if(!fight.story)fightOff('ko');},'ko');
on(EV106.wake,d=>{snd('koWake',spot(d),{cooldown:1,key:'wake-'+(d.victim||'')});},'wake');
on(EV106.weaponGrab,d=>{snd('weaponGrab',spot(d)||(d.who==='player'?P:null),{item:itemOf(d.item),cooldown:.2});},'weaponGrab');
on(EV106.weaponBreak,d=>{marks();snd('weaponBreak',d.who==='player'?P:spot(d),{item:itemOf(d.item),cooldown:.2});},'weaponBreak');
// The story fight teaches one move at a time: the music leaves room while a prompt is up and fills in as each is learned.
on(EV106.fightStart,d=>{fight.on=false;fight.struck=false;L.fight=null;fightOn(d,true);later106(()=>HearthSoundtrack.engines?.score.restart(HearthSoundtrack.status.scene||MUSIC106.storyFight),120);},'fightStart');
on(EV106.lesson,d=>{if(!fight.on)fightOn(d,true);L.lessons=fight.lessons;if(d.name==='done')return;
  if(d.learned){fight.lessons++;L.lessons=fight.lessons;const deg=[62,65,67,69,72][Math.min(4,fight.lessons-1)];HearthSoundtrack.engines?.score.accent('breath',deg+12,now()+.05,1.2,.035,.1);}
  else L.clearUntil=now()+2.5;},'lesson');
on(EV106.fightEnd,d=>{fightOff(d.outcome||'stopped');},'fightEnd');
/* ---- the first night ---- */
function nightOn(src){if(L.night||L.nightOver&&src==='fallback')return;L.night=true;L.nightOver=false;L.nightScene=MUSIC106.nightFall;L.tension=.2;L.hush=.25;
  // The town goes quiet: shutters pull to across the houses over half a minute, nearest last.
  const homes=(typeof CAMP70!=='undefined'&&CAMP70.homes)||[],t=now();for(let i=0;i<6;i++){const h=homes[i%Math.max(1,homes.length)],pos=h&&h.door?{x:h.door.x+(i>3?6:0),z:h.door.z+(i>3?-5:0)}:{x:P.x+Math.cos(i*2.1)*22,z:P.z+Math.sin(i*2.1)*22};
    snd('shutter',pos,{when:t+1.5+i*3.2+rnd106()*1.5,key:'shutter'+i,cooldown:0});}
  note('night:on',{src});}
function nightOff(outcome){if(!L.night&&!L.wasNight)return;L.night=false;L.wasNight=false;L.nightOver=true;L.nightScene=null;L.hush=0;L.tension=0;HearthSoundtrack.setCue(MUSIC106.dawn,20,{owner:'audio106-dawn'});snd('morning',null,{screen:true,cooldown:2});note('night:off',{outcome});}
function knock(d,already){const pos=doorAt(d.door||'willa'),n=d.n||1;
  if(n===1&&(d.door||'willa')==='willa'&&L.nightScene!==MUSIC106.knockerVisit){L.nightScene=MUSIC106.firstKnock;clearTimeout(L.knockT);L.knockT=later106(()=>{if(L.night&&L.nightScene===MUSIC106.firstKnock)L.nightScene=MUSIC106.nightFall;},24000);}if(!already)playAt('knock',pos,{door:d.door||'willa',n,cooldown:0,key:'knock-'+n+'-'+now()});
  duck(2.4,.2,.45);tense(.16+.05*Math.min(4,n));try{HearthSoundtrack.hush(3.2)}catch(_){}cap('knock');note('knock',{door:d.door,n});}
function voice(d,already){const pos=doorAt(d.door||'willa');if(d.asSela!==false){if(!already)playAt('selaVoice',pos,{cooldown:0,key:'sela-'+now()});L.nightScene=MUSIC106.knockerVisit;clearTimeout(L.selaT);L.selaT=later106(()=>{if(L.night)L.nightScene=MUSIC106.nightFall;},22000);duck(3.2,.32,.5);tense(.25);cap('selaVoice');}
  else{if(!already)playAt(rnd106()<.5?'whisper':'paleRattle',pos,{cooldown:0});tense(.12);}note('voice',{asSela:d.asSela!==false});}
on(EV106.nightStart,()=>nightOn('sol'),'nightStart');
on(EV106.knock,d=>{nightOn('sol');knock(d);},'knock');
on(EV106.voice,d=>{nightOn('sol');voice(d);},'voice');
on(EV106.choice,d=>{if(d.choice==='open'){playAt('doorUnbar',doorAt(d.door),{cooldown:0});tense(.3);}else if(d.choice==='wait')tense(-.05);note('choice',{choice:d.choice});},'choice');
on(EV106.bar,d=>{const pos=doorAt(d.door);playAt(d.barred===false?'doorUnbar':'doorBar',pos,{cooldown:.3});if(d.barred!==false){duck(2.5,.3,.6);tense(-.08);}else tense(.08);},'bar');
on(EV106.lamp,d=>{const pos=lampAt(d.id)||P;if(d.lit===false){snd('lampGutter',pos,{cooldown:.3});tense(.08);}else{snd('lampLight',pos,{cooldown:.3});tense(-.04);}},'lamp');
on(EV106.gutter,d=>{snd('lampGutter',lampAt(d.id)||P,{cooldown:.5});tense(.06);},'gutter');
on(EV106.breach,d=>{playAt('breach',doorAt(d.door),{cooldown:0});duck(1.5,.3,.5);if(L.night){L.night=false;L.wasNight=true;}note('breach',{door:d.door});},'breach');
on(EV106.nightEnd,d=>nightOff(d.outcome),'nightEnd');
// Until Sol's night events fire, the existing campaign events stand in (the v88 controller plays their sounds).
L.react=function(kind){if(seen.has(EV106.nightStart)||seen.has(EV106.knock)||seen.has(EV106.voice))return false;if(kind==='tapping'){nightOn('fallback');knock({door:'willa',n:++L.fallbackKnocks||1},true);}
  else if(kind==='return'){voice({door:'willa',asSela:true},true);}else if(kind==='breach'&&L.night){L.night=false;L.wasNight=true;}return true;};
L.fallbackKnocks=0;L.solNight=()=>seen.has(EV106.nightStart)||seen.has(EV106.knock)||seen.has(EV106.voice)||seen.has(EV106.breach);
/* ---- day: place and hour ---- */
on(EV106.phase,d=>{L.phase=d.phase;if(d.phase==='night'&&!L.night)HearthSoundtrack.setCue(MUSIC106.nightFall,40,{owner:'audio106-nightfall'});},'phase');
on(EV106.place,d=>{L.zone=d.zone;L.sea=false;if(!/^(site|disc)\./.test(d.id||''))L.placeGeneral=true;note('place',{zone:d.zone,id:d.id});},'place'); /* v110 mantecas: Sol fires place:enter only at the six v110 sites, so the fallback keeps running until a general zone emitter exists */
function fallbackPlace(){if(L.placeGeneral)return;let z='wild';
  if(IN.on)z='house';else if(L.site)z=L.site.zone;
  else{const near=(tid,r)=>props.some(p=>p.tid===tid&&Math.hypot(p.x-P.x,p.z-P.z)<r);
    if(near('well',8))z='well';else if(near('graveyard',14))z='churchyard';else if((SND.near.water||0)>.25&&P.y<SEA+5)z='landing';
    else if(typeof town!=='undefined'&&town.hall&&Math.hypot(town.hall.cx-P.x,town.hall.cz-P.z)<45)z='town';}
  if(z!==L.zone){L.zone=z;note('place:fallback',{zone:z});}}
function fallbackPhase(){if(seen.has(EV106.phase))return;const h=gameHour(),ph=h>=5.5&&h<7.5?'dawn':h>=7.5&&h<17?'day':h>=17&&h<19.5?'dusk':'night';L.phase=ph;}
function fallbackNight(){if(seen.has(EV106.nightStart)||typeof campaignOn70!=='function'||!campaignOn70())return;const h=gameHour(),first=dayCount===CAMP70.started;
  if(first&&h>=19.5&&!L.night&&!L.wasNight)nightOn('fallback');else if((L.night||L.wasNight)&&h>=5.5&&h<12)nightOff('dawn');}
/* ---- per frame: reel anchors, crowd, captions ---- */
const reel={key:null,done:new Set(),cap:'',beats:new Set()};
function anchorTime(a,s){if(a==='cut')return 0;if(a==='end')return Math.max(0,s.dur-.45);if(a==='cap')return reel.capAt??Infinity;if(a==='cap2')return reel.cap2At??Infinity;if(typeof a==='number')return a*s.dur;return Infinity;}
function fireReel(entry,i,kind,level,opts,when){const o=Object.assign({authored:true,level,cooldown:0,group:reel.key,key:reel.key+':'+i,when},opts||{});
  if(kind==='knock'||kind==='koFall'||kind==='paleRattle')snd(kind,{x:P.x+3,z:P.z},o);else snd(kind,null,{screen:true,...o});}
function reelFrame(){
  if(typeof CINE84==='undefined'||!CINE84.on){if(reel.key){HearthIslandAudio.stopGroup(reel.key);reel.key=null;}return;}
  const s=CINE84.shots[CINE84.i];if(!s)return;const key=CINE84.name+':'+CINE84.i+':'+(s.tag||''),entry=REEL106[s.tag];
  if(key!==reel.key){if(reel.key)HearthIslandAudio.stopGroup(reel.key);reel.key=key;reel.done.clear();reel.beats.clear();reel.capAt=reel.cap2At=undefined;reel.cap='';
    if(entry&&entry.restart)later106(()=>{const sc=HearthSoundtrack.status.scene;if(sc)HearthSoundtrack.engines?.score.restart(sc);},120); // after the controller has picked this shot's scene
    if(entry&&entry.hush)try{HearthSoundtrack.hush(Math.min(6,s.dur*.6))}catch(_){}
    note('shot',{name:CINE84.name,tag:s.tag,dur:s.dur});}
  // Captions are read from the caption element itself, so the accents follow whatever rule shows them.
  const el=CINE84.el&&CINE84.el.cap,shown=el&&el.classList.contains('on')?el.textContent:'';
  if(shown&&shown!==reel.cap){if(reel.capAt===undefined)reel.capAt=CINE84.st;else reel.cap2At=CINE84.st;reel.cap=shown;note('caption',{tag:s.tag,at:+CINE84.st.toFixed(2)});}
  if(!entry||paused||inMenu)return;const c=ac();if(!c)return;
  const list=[...(entry.foley||[]).map((f,i)=>({f,i,accent:false})),...(entry.accent||[]).map((f,i)=>({f,i:100+i,accent:true}))];
  for(const {f,i,accent}of list){if(reel.done.has(i))continue;let a=f[0],fallback=null,rest=f.slice(1);
    if(typeof a==='string'&&a.startsWith('beat:')){fallback=rest[0];rest=rest.slice(1);if(reel.beats.has(a.slice(5)))a='now';else a=fallback;}
    const tt=a==='now'?CINE84.st:anchorTime(a,s),ahead=tt-CINE84.st;if(ahead>.12)continue;reel.done.add(i);if(ahead<-.6)continue;const when=c.currentTime+Math.max(0,ahead);
    if(accent)HearthSoundtrack.engines?.score.accent('harmonic',rest[0],when,2.2,.03,-.15);else fireReel(entry,i,rest[0],rest[1],rest[2],when);}
}
on(EV106.beat,d=>{if(d&&(d.beat||d.name))reel.beats.add(String(d.beat||d.name));},'beat');
let slow=0;
HH.on('tick:before',function(dt){try{
  reelFrame();
  if(fight.on&&fight.witnesses>=2&&!paused){const t=now();if(t>fight.crowdAt&&t>(L.crowdHushUntil||0)){fight.crowdAt=t+2.4+rnd106();snd('crowd',{x:fight.x,z:fight.z},{level:Math.min(.8,.25+fight.witnesses*.07),cooldown:0});}}
  slow+=dt||0;if(slow>1){slow=0;fallbackPlace();fallbackPhase();fallbackNight();
    if(L.night){L.tension=Math.max(.2,L.tension-.006);L.hush=Math.min(.85,.25+L.tension*.6);}}
}catch(e){if(typeof logErr==='function')logErr(e&&e.message,'audio106tick')}},{id:'mantecas-audio106-tick',owner:'mantecas'});
/* v106 codex: fight, night and fallback state is transient; saves supply the new world's game state. */
HH.on('startGame:before',function(){
  for(const id of timers106)clearTimeout(id);timers106.clear();
  HearthIslandAudio.stopGroup('audio106-world');if(reel.key)HearthIslandAudio.stopGroup(reel.key);
  for(const owner of ['audio106-dawn','audio106-fight','audio106-nightfall'])HearthSoundtrack.clearCue(owner);
  Object.assign(L,{fight:null,night:null,nightScene:null,tension:0,zone:null,phase:null,duckUntil:0,duck:1,clearUntil:0,natureDuck:1,hush:0,sea:false,wasNight:false,nightOver:false,lessons:0,fallbackKnocks:0,crowdHushUntil:0,foleyAt:-Infinity});
  Object.assign(fight,{on:false,story:false,struck:false,lessons:0,witnesses:0,x:0,z:0,crowdAt:0,gaspAt:0,guardAt:0,blockAt:0});
  reel.key=null;reel.done.clear();reel.beats.clear();reel.cap='';reel.capAt=reel.cap2At=undefined;seen.clear();slow=0;
},{id:'audio106-reset',owner:'codex',order:-20000});
HearthSoundtrack.names106={events:EV106,music:MUSIC106,reels:Object.keys(REEL106)};
})();
/* ===== [AUDIO v106] END ===== */
/* ===== [AUDIO v110] BEGIN · activities, discoveries, side quests and their sites in sound; sfx.* captions · mantecas ===== */
/* Hooks Sol's v110 events (GROK-v110.md, Shared ids) and plays the cue kinds in soundtrack/hearth-soundscape.js [AUDIO v110]
   through the v88 controller, so the existing mix, voice budget, ducking and the 4-loop cap all apply. Every musical cue blends
   Jessie's three colours at once (fingerpicked guitar, dulcimer and drone, bamboo and shaker); variants never repeat back to
   back and each family is rate-limited. Captions use ids sfx.<area>.<name> through talkLabel105, so Bea's words replace the
   placeholders below; only cues that carry meaning are captioned (never throws, footsteps or beds). */
(function(){
if(!window.HearthSoundtrack||!window.HearthIslandAudio||!HearthSoundtrack.live)return;
const L=HearthSoundtrack.live;
const SFX110={ /* placeholder captions; Bea's talk:label filter replaces them */
  'sfx.match.win':'A quick bright tune: you won'/*BEA*/,'sfx.match.lose':'A falling tune: you lost'/*BEA*/,
  'sfx.match.tie':'Two matching notes: a tie'/*BEA*/,'sfx.match.best':'A rising flourish: a new best'/*BEA*/,
  'sfx.disc.shortcut':'An open, rising tune: a way through'/*BEA*/,'sfx.disc.camp':'Warm strings and wood: something left behind'/*BEA*/,
  'sfx.disc.story':'A low drone and a bell: the old stones'/*BEA*/,
  'sfx.quest.step':'A soft note: the next step'/*BEA*/,'sfx.quest.impossible':'A single low bell'/*BEA*/,
  'sfx.animal.call':'A goat bleats nearby'/*BEA*/,'sfx.animal.frightened':'A frightened goat cries out'/*BEA*/,'sfx.animal.calm':'The goat settles'/*BEA*/,
  'sfx.lostAnimal.returned':'A goat bell in the home yard'/*BEA*/,'sfx.lostAnimal.failed':'A low, falling tune'/*BEA*/,
  'sfx.boundary.post':'A loose post creaks'/*BEA*/,'sfx.boundary.compromise':'Two tunes meet on one note'/*BEA*/,
  'sfx.boundary.labour':'Hammering, then a settled chord'/*BEA*/,'sfx.boundary.side':'One tune resolves; one note hangs on'/*BEA*/,
  'sfx.pack.find':'Something heavy shifts in the brush'/*BEA*/,'sfx.pack.returned':'A pack handed over; a warm tune'/*BEA*/,
  'sfx.pack.kept':'A pack shouldered; a quiet falling tune'/*BEA*/,'sfx.pack.witness':'A low drone: someone saw'/*BEA*/};
const QUEST110={'quest.lostAnimal':'lostAnimal','quest.boundary':'boundary','quest.pack':'pack'}; // First Light's quest:step {stage,prev} has no id and is left alone
const DISC110={'disc.shortcut':'discShortcut','disc.camp':'discCamp','disc.story':'discStory'};
HH.on('talk:label',function(label,id){return(label===id||label==null||label==='')&&SFX110[id]!=null?SFX110[id]:label;},{id:'mantecas-talk-label110',owner:'mantecas',order:10});
// Own generator (never Math.random), so same-seed boots are untouched.
let seed110=11001;const rnd110=()=>(seed110=(Math.imul(seed110,1664525)+1013904223)>>>0)/4294967296;
const last110={},gate110={},capAt110={},log110=[];
function note(ev,d){log110.push({t:+(performance.now()/1000).toFixed(2),ev,...d});if(log110.length>200)log110.shift();}
function clock(){return performance.now()/1000;}
function gate(family,gap){const t=clock();if((gate110[family]??-1e9)+gap>t)return false;gate110[family]=t;return true;}
function pick(family,n){let v=Math.floor(rnd110()*n);if(n>1&&v===last110[family])v=(v+1+Math.floor(rnd110()*(n-1)))%n;last110[family]=v;return v;} // never the same variant twice running
function speaking(){try{return!!(window.speechSynthesis&&speechSynthesis.speaking)||!!(typeof CINE69!=='undefined'&&CINE69.scene)||!!(typeof DLG!=='undefined'&&DLG&&DLG.npc);}catch(_){return false;}}
function label(id,ctx){let s=null;try{if(typeof talkLabel105==='function')s=talkLabel105(id,ctx||{});}catch(_){}return s==null||s===id?SFX110[id]||id:s;}
function cap(id,ctx){if(S.captions===false||typeof caption!=='function')return;const t=clock();if((capAt110[id]??-1e9)+3>t)return;capAt110[id]=t;try{showCap('[ '+label(id,ctx)+' ]');}catch(_){}note('caption',{id});}
/* #caption lives in #hud, which is display:none while a card or panel is open (most quest ends, discoveries and match results).
   Then the same text goes to a small status line of our own above the panel (z 10001: over cards and the Fair's #arch62 at 10000, under the fade at 2147483000), same 2.6 s, same Captions setting. */
let capT110=0;function showCap(txt){setTimeout(()=>showCapNow(txt),80);} /* a frame later, so a card opened by the same event is already up */
function showCapNow(txt){const hud=document.getElementById('hud');if(!hud||getComputedStyle(hud).display!=='none'){caption(txt);return}
  let el=document.getElementById('cap110');if(!el){el=document.createElement('div');el.id='cap110';el.setAttribute('role','status');el.setAttribute('aria-live','polite');
    el.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom) + 14px);z-index:10001;max-width:72vw;text-align:center;font-size:.8rem;line-height:1.3;color:#efe7d2;background:rgba(24,18,12,.82);padding:.3rem .7rem;border-radius:.45rem;pointer-events:none;display:none';document.body.appendChild(el)}
  el.textContent=txt;el.style.display='block';clearTimeout(capT110);capT110=setTimeout(()=>{el.style.display='none'},2600);}
// Cues play on screen (they belong to the player's activity) unless a place is given. A cue under speech drops ~5 dB.
function cue(kind,where,o){o=Object.assign({group:'audio110',cooldown:0,key:'v110-'+kind},o||{});if(speaking())o.level=(o.level??1)*.55;
  if(!HearthIslandAudio.status.enabled){const c=HearthSoundtrack.engines?.context;if(c)o.when=c.currentTime+.15;} // the menu just woke the mix: let it fade up first
  const ok=HearthIslandAudio.play(kind,where&&!where.screen?where:null,where&&!where.screen?o:{screen:true,...o});note('cue',{kind,ok:!!ok,variant:o.variant});return ok;}
function music(seconds){try{if(typeof L.duckFor==='function')L.duckFor(seconds,.55,.8);}catch(_){}} // a sting pulls the score and beds back a little
/* ---- stone toss and archery ---- */
let lastPower=.6;
HH.on('toss:throw',function(d){d=d||{};lastPower=Math.max(0,Math.min(1,+d.power||0));if(gate('toss:throw',.15))cue('tossThrow',null,{power:lastPower});},{id:'mantecas-audio110-toss-throw',owner:'mantecas'});
HH.on('toss:land',function(d){d=d||{};const dist=+d.dist||0,skips=Math.max(0,Math.min(9,Math.round(dist/1.6-.4)));cue('tossLand',null,{skips,power:lastPower,variant:pick('toss',3)});},{id:'mantecas-audio110-toss-land',owner:'mantecas'});
HH.on('arch:draw',function(){if(gate('arch:draw',.4))cue('bowDraw',null,{variant:pick('draw',3)});},{id:'mantecas-audio110-arch-draw',owner:'mantecas'});
HH.on('arch:release',function(d){d=d||{};cue('bowRelease',null,{power:Math.max(0,Math.min(1,+d.power||.5))});},{id:'mantecas-audio110-arch-release',owner:'mantecas'});
HH.on('arch:hit',function(d){d=d||{};const ring=String(d.ring||'miss');cue(ring==='miss'?'arrowMiss':'arrowHit',null,{ring,variant:pick('thunk',6)});},{id:'mantecas-audio110-arch-hit',owner:'mantecas'});
HH.on('match:end',function(d){d=d||{};const r=['win','lose','tie','best'].includes(d.result)?d.result:null;if(!r||!gate('match',3))return;
  const c=HearthSoundtrack.engines?.context,wait=d.kind==='toss'?1.5:.35; // after the last skips or the last thunk
  cue('match'+r[0].toUpperCase()+r.slice(1),null,{variant:pick('match:'+r,3),rival:!!d.rival,when:c?c.currentTime+wait:undefined});later110(()=>{music(2.4);cap('sfx.match.'+r);},wait*1000);note('match',{kind:d.kind,result:r,rival:!!d.rival});},{id:'mantecas-audio110-match',owner:'mantecas'});
HH.on('activity:end',function(d){d=d||{};if((d.id==='act.stoneToss'||d.id==='act.archery')&&d.outcome==='finished'&&gate('match',3))cue('actDone',null,{variant:pick('done',2)});},{id:'mantecas-audio110-activity-end',owner:'mantecas'}); // a practice round with no best: two quiet notes
/* ---- discoveries ---- */
HH.on('discover:found',function(d){d=d||{};const kind=DISC110[d.id];if(!kind||!gate('disc:'+d.id,5))return;cue(kind,null,{variant:pick('disc:'+d.id,3)});music(3);cap('sfx.disc.'+d.id.slice(5));},{id:'mantecas-audio110-discover',owner:'mantecas'});
/* ---- side quests (quest:step / quest:end, branched on ev.id) ---- */
const lost={step:null,callAt:0,capAt:0};
function goat(){try{return(typeof ents!=='undefined'?ents:[]).find(e=>e&&e.act110goat&&!e.dead&&!e.hidden)||null;}catch(_){return null;}}
function step(q,o){if(gate('quest:step',1.6)){cue('questStep',null,{quest:q,variant:pick('step',4),...(o||{})});cap('sfx.quest.step');}}
HH.on('quest:step',function(d){d=d||{};const q=QUEST110[d.id];if(!q)return;const s=String(d.step||'');note('quest:step',{q,s});
  if(q==='lostAnimal'){lost.step=s;
    if(s==='found'){const g=goat();cue('goatFret',g,{});cap('sfx.animal.frightened');lost.callAt=clock()+8;}
    else if(s==='lead'){const g=goat();cue('goatCalm',g,{variant:pick('calm',2)});music(2);cap('sfx.animal.calm');lost.callAt=clock()+14;}
    else if(['accept','trail'].includes(s))step(q);}
  else if(q==='boundary'){if(s==='choose'){cue('boundaryPost',null,{});cap('sfx.boundary.post');}else if(['offer','hearA','hearB','inspect'].includes(s))step(q); /* 'choose' = Sol's boundInspect110, the moment the posts are looked at */}
  else if(q==='pack'){if(s==='find'){cue('packFind',null,{});cap('sfx.pack.find');}else if(s==='inspect')cue('packRustle',null,{});else if(['investigate','clue'].includes(s))step(q);}
},{id:'mantecas-audio110-quest-step',owner:'mantecas'});
HH.on('quest:end',function(d){d=d||{};const q=QUEST110[d.id];if(!q||!gate('quest:end:'+q,2))return;const o=String(d.outcome||'');note('quest:end',{q,o});
  if(o==='impossible'){cue('questImpossible',null,{});cap('sfx.quest.impossible');}
  else if(q==='lostAnimal'){lost.step=null;if(o==='returned'||o==='calmed'){cue('lostReturned',null,{variant:pick('home',2)});cap('sfx.lostAnimal.returned');}else if(o==='failed'){cue('questFailed',null,{});cap('sfx.lostAnimal.failed');}}
  else if(q==='boundary'){if(o==='compromise'){cue('boundaryCompromise',null,{});cap('sfx.boundary.compromise');}else if(o==='labour'){cue('boundaryLabour',null,{});cap('sfx.boundary.labour');}
    else if(o==='sideA'||o==='sideB'){cue('boundarySide',null,{side:o==='sideA'?-1:1});cap('sfx.boundary.side');}}
  else if(q==='pack'){if(o==='returned'){cue('packReturned',null,{});cap('sfx.pack.returned');}
    else if(o==='kept'||o==='keptWitnessed'){cue('packKept',null,{});cap('sfx.pack.kept');if(o==='keptWitnessed'){const c=HearthSoundtrack.engines?.context;cue('packWitness',null,{when:c?c.currentTime+1:undefined});later110(()=>cap('sfx.pack.witness'),1400);}}}
  music(2.6);},{id:'mantecas-audio110-quest-end',owner:'mantecas'});
/* ---- home ---- */
HH.on('home:store',function(){if(gate('home:store',.6))cue('homeStore',null,{variant:pick('store',3)});},{id:'mantecas-audio110-home-store',owner:'mantecas'}); // storing a whole bag fires once per item: one sound
HH.on('home:display',function(){if(gate('home:display',1))cue('homeDisplay',null,{});},{id:'mantecas-audio110-home-display',owner:'mantecas'});
/* ---- local sites: place:enter for site.* / disc.* sets a bed in the soundscape until the player walks away ---- */
const sites110=new Map(),timers110=new Set();
function later110(fn,ms){const id=setTimeout(()=>{timers110.delete(id);fn();},ms);timers110.add(id);return id;}
HH.on('place:enter',function(d){d=d||{};const id=String(d.id||'');if(!/^(site|disc)\./.test(id)||typeof P==='undefined')return;
  const s={id,zone:d.zone||'wild',x:P.x,z:P.z};sites110.set(id,s);L.site=s;note('site',{id});},{id:'mantecas-audio110-place',owner:'mantecas'});
let slow110=0;
HH.on('tick:before',function(dt){try{slow110+=dt||0;if(slow110<.5)return;slow110=0;if(typeof P==='undefined')return;
  if(L.site&&(IN.on||Math.hypot(P.x-L.site.x,P.z-L.site.z)>26)){note('site:leave',{id:L.site.id});L.site=null;}
  else if(!L.site&&!IN.on)for(const s of sites110.values())if(Math.hypot(P.x-s.x,P.z-s.z)<10){L.site=s;note('site:back',{id:s.id});break;} // Sol fires each site once per visit
  // The lost goat calls from where it really is while you search, more softly once it follows you.
  if(lost.step&&!paused&&!inMenu){const g=goat(),t=clock();if(g&&t>=lost.callAt){const d=Math.hypot(g.x-P.x,g.z-P.z);
    if(d<45&&['lastSeen','trail','found','lead'].includes(lost.step)){const follow=lost.step==='lead';lost.callAt=t+(follow?18+rnd110()*12:8+rnd110()*7);
      cue('goat',g,{level:follow?.55:.9,key:'v110-goat',cooldown:4});if(!follow&&d>6&&t>=lost.capAt){lost.capAt=t+20;cap('sfx.animal.call');}}}}
}catch(e){if(typeof logErr==='function')logErr(e&&e.message,'audio110tick')}},{id:'mantecas-audio110-tick',owner:'mantecas'});
HH.on('startGame:before',function(){for(const id of timers110)clearTimeout(id);timers110.clear();sites110.clear();L.site=null;lost.step=null;lost.callAt=0;slow110=0;clearTimeout(capT110);const c110=document.getElementById('cap110');if(c110)c110.style.display='none';try{HearthIslandAudio.stopGroup('audio110');}catch(_){}},{id:'mantecas-audio110-reset',owner:'mantecas',order:-19990});
HearthSoundtrack.names110={sfx:SFX110,quests:QUEST110,discoveries:DISC110,log:log110};
})();
/* ===== [AUDIO v110] END ===== */
/* ===== [STORY v89] BEGIN · The Margin · Codex story pass ===== */
/* Additive dialogue, witnessed consequences and a playable household-account coda.
   Existing scene/choice IDs, simulation, visuals and score engines stay in place.
   See docs/STORY-v89-HANDOFF.md for narrative contracts and merge boundaries. */
const STORY89 = { version: 1, data: null, cue: null, serial: 0, receipt: null };

function story89Data() {
  if (!STORY89.data) STORY89.data = {
    version: 1, started: false, draft: '', testimony: {}, resolution: '', resolvedDay: 0
  };
  return STORY89.data;
}

function story89Day() { return typeof dayCount === 'number' ? dayCount : 1; }
function story89P1() { return piece01Data().flags; }
function story89P2() { return piece02Data().flags; }
function story89Journal(id, title, body) { piece01JournalAdd('margin89-' + id, title, body); }
function story89Campaign() { return typeof campaignOn70 === 'function' && campaignOn70(); }
function story89Person(name) { return typeof campaignPerson70 === 'function' ? campaignPerson70(name) : null; }
function story89Alive(name) { const e = story89Person(name); return !!(e && !e.dead && e.hp > 0); }

function story89Ready() {
  return !!(story89Campaign() && story89P2().countSeen && CAMP70.case && CAMP70.case.resolution &&
    CAMP70.chronicle && CAMP70.chronicle.choice);
}

function story89ClearCue() {
  if (STORY89.cue && window.HearthSoundtrack && HearthSoundtrack.clearCue) {
    HearthSoundtrack.clearCue(STORY89.cue);
  }
  STORY89.cue = null;
}

function story89Score(scene, owner) {
  story89ClearCue();
  if (window.HearthSoundtrack && HearthSoundtrack.setCue) {
    const token = 'story89-' + (++STORY89.serial) + '-' + owner;
    STORY89.cue = HearthSoundtrack.setCue(scene, 0, { owner: token, interruptible: true });
  }
}

function story89Scene(id, name, title, line, choices, cue) {
  const actor = story89Person(name);
  // A missing/unsafe speaker does not become a disembodied substitute witness.
  if (!actor || actor.dead || !safeSceneActor69(actor)) {
    toast('margin89', actor && !actor.dead ? 'Speak when you are close, awake and safe.' :
      'They are not here to answer. Mira can leave their part of the account unanswered.', 4400);
    return false;
  }
  const ok = playStoryScene69({ id: id, actor: actor, title: name + ' · ' + title,
    gesture: 'listen', line: line, choices: choices, story89: true });
  if (ok) story89Score(cue || 'keeping', id);
  return ok;
}

function story89Leave() { endStoryScene69(); }
function story89Reply(id, name, line, cue) {
  return story89Scene(id, name, 'What stays with us', line, [
    { id: 's89-stay', text: 'Let the words settle. Return to the island.', run: story89Leave }
  ], cue);
}

// A meal handed over in a story choice must leave an actual inventory. This only
// corrects the three existing hand-in handlers; it does not change hunger rules.
function story89Meal(source) {
  if (source !== 'town') {
    for (const id of Object.keys(inv)) {
      if (inv[id] >= 1 && ITEMS[id] && ITEMS[id].kind === 'food') return { source: 'bag', id: id };
    }
  }
  if (source !== 'bag' && typeof town !== 'undefined' && town.stock) {
    for (const id of story89Foods()) if ((town.stock[id] || 0) >= 1) return { source: 'town', id: id };
  }
  return null;
}

function story89Foods() { return Array.from(new Set(FOODS.concat(['fish72']))); }

function story89MealAction(old, self, args, source) {
  const meal = story89Meal(source);
  STORY89.receipt = null;
  if (!meal) {
    STORY89.receipt = { failed: true, source: source };
    toast('margin89-food', source === 'town' ? 'The common pot is empty. No bowl was given.' :
      'There is no meal to give. Bring food, or choose words you can keep.', 4600);
    return false;
  }
  const beforeBag = inv[meal.id] || 0;
  const beforeStock = story89Foods().reduce(function (n, id) { return n + (town.stock[id] || 0); }, 0);
  old.apply(self, args);
  if (meal.source === 'bag') {
    if ((inv[meal.id] || 0) === beforeBag) takeItem(meal.id, 1);
  } else {
    const afterStock = story89Foods().reduce(function (n, id) { return n + (town.stock[id] || 0); }, 0);
    // The ordinary reserve policy can spare a simulated meal. A physical story
    // hand-in still needs the bowl described by the line.
    if (afterStock === beforeStock) stockAdd(meal.id, -1);
  }
  STORY89.receipt = { source: meal.source, id: meal.id, failed: false };
  return true;
}

{ const old = piece01ApplySupperChoice;
  piece01ApplySupperChoice = function (kind) {
    if (piece01Data().flags.supperSeen) return false;
    if (kind === 'work') return story89MealAction(old, this, arguments, 'either');
    STORY89.receipt = null;
    return old.apply(this, arguments);
  };
}
{ const old = piece02ApplyCountChoice;
  piece02ApplyCountChoice = function (kind) {
    const f = story89P2();
    if (f.countSeen && f.countChoice) return false;
    if (kind === 'work') return story89MealAction(old, this, arguments, 'either');
    STORY89.receipt = null;
    return old.apply(this, arguments);
  };
}
{ const old = piece02ApplyAmara;
  piece02ApplyAmara = function (kind) {
    if (story89P2().amaraFollow) return false;
    if (kind === 'work') return story89MealAction(old, this, arguments, 'town');
    STORY89.receipt = null;
    return old.apply(this, arguments);
  };
}

// Deepen the existing scenes without changing their choices or flag contracts.
// The thirteenth bowl, Amara's mother's place and the extra loaf remain separate
// observations; none proves the identity or health of an unseen person.
function story89SettledReview(q, line) {
  q.line = line;
  q.story89Settled = true;
  q.choices = [
    { id: 's89-settled-tally', text: 'Read the existing provision account.', run: function () { openCount70(); } },
    { id: 's89-settled-journal', text: 'Read what I have kept.', run: function () { piece01OpenJournal(); } },
    { id: 's89-settled-leave', text: 'Return to the island.', run: story89Leave }
  ];
  return q;
}

function story89Polish(q) {
  const p = story89P1(), f = story89P2();
  if (q.id === 'piece02-kellan' && f.countSeen && f.countChoice) {
    const lines = {
      listen: 'The count is already settled. I kept the thirteenth off the paper and made room without writing a name. That was a place accounted for, not a meal delivered. Rereading the page does not change the answer.',
      work: 'The count is already settled. My account records the meal offered without asking a name, and a place kept off the paper. Reviewing it does not hand over another portion.',
      disagree: 'The count is already settled. I required the additional mark to be written. The exposure is not undone by rereading the page, and the page has supplied no hidden identity.',
      cruel: 'The count is already settled. I chose a winter bounded by the charter, leaving out people who live here. The account keeps that choice; rereading it does not make those people disappear.'
    };
    return story89SettledReview(q, lines[f.countChoice] || 'The first count already has an answer. The provision account and my journal keep what was recorded.');
  }
  if (q.id === 'piece01-supper' && p.supperSeen) {
    const lines = {
      listen: 'The first supper already has an answer. I left the extra place and heard Amara say it was for her mother. The place is still hers to keep.',
      work: 'The first supper already has an answer. My account records the food I offered and the place Amara told me not to fill. Reviewing it gives no further meal and earns no further welcome.',
      disagree: 'The first supper already has an answer. I said we should shut the door if her mother came to the light. Amara heard me; I have not made a different answer by returning.',
      cruel: 'The first supper already has an answer. I called Amara’s mother a thing at her own table. The account keeps what I said. Returning does not erase it.'
    };
    return story89SettledReview(q, lines[p.supperChoice] || 'The first supper already has an answer. My journal keeps what happened at the table.');
  }
  if (q.id === 'piece02-amara' && f.amaraFollow) {
    const lines = {
      listen: 'I already told Amara to keep the place and promised not to write her mother into a hunt. That promise is in the account. The spare place has revealed no hidden identity.',
      work: 'My follow-up with Amara is already recorded: I brought another bowl from the common pot. Reviewing the account does not take another portion or change how she regards me.',
      disagree: 'I already told Amara the count must match the room. She did not clear the extra place. Her answer and mine remain in the account.',
      cruel: 'I already told Amara to clear her mother’s place. She kept the bowl. Returning to this account does not undo what she heard or win forgiveness.'
    };
    return story89SettledReview(q, lines[f.amaraChoice] || 'Amara’s supper follow-up already has an answer. The journal keeps it without making a new promise for either of us.');
  }
  if (q.id === 'piece01-willa') q.line = piece01WillaLine() +
    ' Willa puts a thumb beside the word, leaving the seal visible. “The blue shutter is mine. My sister chose the other one. Neither of us asked your king for a house.”';
  if (q.id === 'piece01-sit') q.line =
    'Willa shifts a dye-stained rag off the dry end of the threshold. There is room beside her. “She used to tell me I kept this step cleaner than my pots.” She looks at the catch. The pantry stays shut.';
  if (q.id === 'piece01-supper') q.line =
    'Amara moves a bowl out of your reach and makes room beside it. “That place is taken. There is room for you here.” For a moment she sounds like someone serving an ordinary supper. “Bring something to share if you have it. And leave that bowl where it is.”';
  if (q.id === 'piece02-pantry') q.line =
    '“She complained about the smell of my dye pots. Then she asked me to do her shutters the same blue.” Willa rubs a stain on her thumb. “I was going to make her ask twice. That seems a foolish thing to have saved for later.” She settles with her back to the pantry. “The door stays shut. You can sit on this side with me.”';
  if (q.id === 'piece02-kellan') {
    q.line = 'Kellan opens an older page. “Twelve places to sleep. They asked for thirteen bowls. That was when I stopped pretending one number would do for everything.” He keeps his hand over the bottom of it. “Now we need enough bread for whoever eats. I do not need to give every man who borrows this book a way to find them.”';
    if (f.goldNoticed) q.line += ' He glances toward your purse. “Royal coin has already left the landing. Do not assume this page will stay here either.”';
  }
  if (q.id === 'piece02-amara') q.line = story89AmaraFollowLine();
  const words = {
    'p01-sup-work': 'Offer one meal to share · from your bag or the common pot.',
    'p02-c-work': 'Give one meal, from your bag or the common pot. Ask no name.',
    'p02-a-work': 'Bring one more bowl from the common pot.',
    'p02-p-cruel': '“She is only hunger now. There is nobody left to remember.”',
    'p02-c-no': '“Record the thirteenth. I need the count on paper to plan winter.”'
  };
  q.choices = (q.choices || []).map(function (c) {
    return words[c.id] ? Object.assign({}, c, { text: words[c.id] }) : c;
  });
  return q;
}

function story89AmaraFollowLine() {
  const p = story89P1(), f = story89P2();
  if (f.countCharterOnly) return '“Kellan told me whose winter you counted.” Amara does not move the spare bowl. “We were eating here before your ship. What do you mean to do when the people your paper leaves out are hungry?”';
  if (p.supperChoice === 'cruel') return 'Amara sets down the ladle. “You called my mother a thing. If you have come to say it again, the path is behind you.” The place beside her is still empty.';
  if (f.thirteenthExposed) return '“You wrote a thirteenth into Kellan’s account. Do not put my mother in that gap because I keep a bowl for her. You have not learned who it belongs to.” She looks back at the pot. “People need feeding while you work it out.”';
  if (f.thirteenthKept) return '“You left a gap on Kellan’s page. I leave a place here. That does not tell you whether they are for the same person.” Amara wipes the rim of the bowl. “You can respect a place without inventing who sat in it.”';
  if (p.broughtFood) return '“You brought food. I remember.” Amara makes room by the pot. “My mother used to tell everyone she had already eaten so we would take more. Sometimes she had. I still cannot hear that sentence without checking.”';
  return 'Amara tests the broth before she offers it. “My mother would say it wanted salt, then steal the last piece of bread to wipe the pot. I can remember that and still keep a door shut.”';
}

function story89OldResponse(q, choice, hadName) {
  const id = choice.id, p = story89P1(), f = story89P2();
  if (STORY89.receipt && STORY89.receipt.failed && /work$/.test(id)) {
    const retry = q.id === 'piece01-supper' ? piece01SupperTalk : q.id === 'piece02-kellan' ? piece02KellanTalk : piece02AmaraTalk;
    return story89Scene('story89-empty-pot', q.actor.v.name, 'An empty hand',
      'There is no meal to hand over. The promise has not fed anyone, and no portion has been taken. You can choose another answer or return with food.', [
        { id: 's89-food-retry', text: 'Choose another answer.', run: function () { retry(q.actor); } },
        { id: 's89-food-leave', text: 'Return with food.', run: story89Leave }
      ], 'extraPlace');
  }
  let line = '', cue = 'keeping';
  if (q.id === 'piece01-supper') {
    cue = 'extraPlace';
    line = id === 'p01-sup-listen' ? '“My mother.” Amara keeps a hand on the bowl. “You do not have to like why it is here. Just choose another place.” She pulls the bread toward you, leaving the space beside it clear.' :
      id === 'p01-sup-work' ? 'Amara takes the meal you gave. “There. Something we can use.” She points to a place beside her. “That one. Not my mother’s.” One portion has left ' + (STORY89.receipt && STORY89.receipt.source === 'bag' ? 'your bag.' : 'the common pot.') :
      id === 'p01-sup-no' ? '“If she comes close enough to hurt someone, we shut it.” Amara holds your look. “I know what hunger does. Do not make me forget who taught me to share a pot in order to keep this one safe.”' :
      'Amara stops serving. “I have met hunger. I have also met my mother.” She lifts your bowl away from the spare place. The supper goes on around you.';
  } else if (q.id === 'piece02-pantry' || id === 'p02-cruel') {
    if (id === 'p02-p-cruel' || id === 'p02-cruel') line = 'Willa moves the rag back onto the space beside her. “Then you have your answer. You will not have her name from me.” The door stays shut.';
    else if (!hadName && f.vastareiGiven) line = 'Willa waits until you have stopped looking at the door. “Vastarei. It means to keep.” Her voice is low. “You have seen there is work in it. It is for this side of the hearth. Not for your paper.”';
    else if (id === 'p02-p-bolt' && !f.boltBuilt) line = 'Willa looks at your empty hands. “Two logs, when you have them. I will remember the bolt when it is here.” You sat with her; the bolt is still a promise.';
    else if (id === 'p02-p-bolt') line = 'Willa tests the new bolt without opening the door. “That is different under the hand.” She tries it once more. “Good. We will still listen.” Two logs have gone into the work.';
    else if (id === 'p02-p-lock') line = '“Then say what you are doing,” Willa answers. “Holding a door. Not making a sick person well.” She stays on the threshold with you.';
    else line = p.vastareiLocked ? 'You sit on the threshold. Willa does not move away, but she does not give you the name you asked to be trusted with. “You can keep watch without being owed anything.”' :
      !p.latchMended ? 'Willa watches the catch. “Sit, if you mean to. When that holds, we can speak of what it means to keep.” The time beside her is real; the repair is still unfinished.' :
      'Neither of you reaches for the door. After a while Willa picks the dried blue from her thumbnail. “She would tell me to leave that alone.” She leaves it.';
  } else if (q.id === 'piece02-kellan') {
    cue = 'thirteen';
    line = id === 'p02-c-listen' ? '“A place is accounted for. A meal is another piece of work.” Kellan closes the page without filling the gap. “Bring bread when you can. I will not put a name on the receipt.”' :
      id === 'p02-c-work' ? 'Kellan takes the meal and puts it aside. “Leave it with me. I will not tell you whether they thanked you.” One real portion has left ' + (STORY89.receipt && STORY89.receipt.source === 'bag' ? 'your bag.' : 'the common store.') :
      id === 'p02-c-no' ? 'Kellan draws the additional mark. “There. Now the page is true in the way you asked.” He covers it with the cloth. “Do not confuse being recorded with being safe.”' :
      'Kellan turns your count face down. “Then I will have to keep another.” He takes the book back. The people outside your winter have not stopped needing food.';
  } else if (q.id === 'piece02-amara') {
    cue = 'extraPlace';
    line = id === 'p02-a-listen' ? '“Keep that promise when someone asks why.” Amara leaves the bowl where it is. “And do not tell them who Kellan is hiding. I have not told you, and neither has he.”' :
      id === 'p02-a-work' ? 'Amara takes the bowl from the common pot. “Thank you.” She checks that there is still something for the next person. A real portion has been spent; the spare place is still hers to keep.' :
      id === 'p02-a-no' ? '“Then count what leaves the pot,” Amara says. “Ask Kellan what people need. You do not have to drag a name out of the dark to know someone needs to eat.”' :
      'Amara draws the bowl closer to herself. “You can leave my table.” She does not clear the place.';
  } else if (id === 'p02-bolt' || id === 'p02-again-bolt') {
    line = f.boltBuilt ? 'Willa presses the bolt home. “It holds. I will still sit where I can hear.” The work is in the door, not in a promise.' :
      '“Bring the two logs,” Willa says. “When they are here, we can call it a bolt.” No wood has been spent.';
  } else if (id === 'p02-ask' || id === 'p02-again-ask') {
    line = '“She comes by the path she knows,” Willa says. “Sometimes she says my working name. I do not open. I cannot tell you how much of her is asking and how much is hungry.”';
  }
  if (!line) return false;
  return story89Reply('story89-response-' + id, q.actor.v.name, line, cue);
}

{ const old = playStoryScene69;
  playStoryScene69 = function (input) {
    if (!input || !input.id || !/^piece0[12]-/.test(input.id)) return old.apply(this, arguments);
    const q = story89Polish(Object.assign({}, input));
    q.choices = (q.choices || []).map(function (choice) {
      return Object.assign({}, choice, { run: function () {
        const node = document.getElementById('scene69'), hadName = story89P2().vastareiGiven;
        STORY89.receipt = null;
        if (choice.run) choice.run.apply(this, arguments);
        if (q.story89Settled) {
          // Review actions may open a panel or explicitly leave. They do not
          // replay a one-time handler or manufacture its authored response.
          if (!CINE69.scene && node && document.getElementById('scene69') === node) endStoryScene69();
          return;
        }
        // An original branch may open the night panel or another scene. Only
        // terminal branches still showing the old node receive a response.
        if (!CINE69.scene && node && document.getElementById('scene69') === node) {
          if (!q.actor || !story89OldResponse(q, choice, hadName)) endStoryScene69();
        }
      } });
    });
    return old.call(this, q);
  };
}

function story89BeforeNight(e) {
  const p = story89P1();
  return story89Scene('story89-before-night', 'Willa Reed', 'Before the dark',
    p.vastareiLocked ? 'Willa stays between you and the threshold. “If you came to work, the door is here. I heard what you called my house.”' :
      p.latchMended ? 'Willa runs her thumb over the new catch. “It is done. We still need to decide which houses take a light. And I have not forgotten what you said about the paper.”' :
      'Willa has put the charter aside. “The catch first. We have already had the argument. There will be time to have it again if the door holds.”', [
      { id: 's89-night-work', text: 'See to this household’s latch and light.', run: function () { openNight70(0); } },
      { id: 's89-night-sit', text: 'Sit beside her a while.', run: function () { piece01OfferSit(e); } },
      { id: 's89-night-leave', text: 'Leave her to the work. Return later.', run: story89Leave }
    ], 'keeping');
}

function story89ChronicleLine() {
  const c = CAMP70.chronicle || {};
  const lines = {
    present: '“Inhabited. You had him put that down without the names.” Mira follows the edge of the page. “Better than empty. A man across the water may still read it as something to be cleared. What will we keep here, for the people who have to live with it?”',
    names: '“You asked for the names.” Mira leaves the page flat. “They can support a family’s claim. They can also lead soldiers to a door. We cannot pretend the first use cancels the second. A new page will not unsay the old one.”',
    sign: '“You signed a page that says we were not here.” Mira does not lower her voice. “I will speak to you because we still have to live beside one another. Do not mistake that for agreement. What do you want written now?”',
    mira: '“You kept this unsigned for me.” Mira turns it toward you. “Good. Now hear the people whose lives fill the space it calls empty. I can read his words. I cannot give their consent for them.”',
    lost: '“Fray did not live to write the supper account. That does not leave you with an empty island.” Mira folds her hands. “We can still keep what people say. We must not put a dead man’s agreement underneath it.”'
  };
  return lines[c.choice] || '“We have the old account. Before there is another, ask whose words it will contain.”';
}

function story89Mira(e) {
  if (!story89Ready()) return false;
  const d = story89Data();
  if (d.resolution) return story89Scene('story89-mira-after', 'Mira Vale', 'After the account',
    d.resolution === 'kept' ? '“The household account stays here.” Mira rests her hand beside it. “It will need asking again when people change their minds. That is work we can do.” She looks toward the houses. “For now, go and live beside them.”' :
      d.resolution === 'open' ? '“Your proposal is here. So are their objections.” Mira keeps the pages together. “Nobody has agreed to have a name sent away. If a ship comes, that is another conversation.”' :
      '“You withdrew it. I have kept that down too.” Mira puts the page aside. “There are still people to feed. They will tell you what they need if you ask.”', [
      { id: 's89-after-journal', text: 'Read what I have kept.', run: piece01OpenJournal },
      { id: 's89-after-count', text: 'Return to the provision tally.', run: openCount70 },
      { id: 's89-after-leave', text: 'Return to the island.', run: story89Leave }
    ], 'inhabited');
  if (d.started && story89Consulted()) return story89Return();
  return story89Scene('story89-mira', 'Mira Vale', 'The margin', story89ChronicleLine() +
    (d.started ? ' “Willa, Amara, and Kellan can answer for their parts. Bring back their words, including a refusal.”' : ''), [
      { id: 's89-mira-page', text: d.started ? 'Review the account we are proposing.' : '“What can we put beside the old account?”', run: story89Page },
      { id: 's89-mira-evidence', text: '“Tell me what you know, and how you know it.”', run: story89Evidence },
      { id: 's89-mira-next', text: d.started ? 'Find the people whose words are missing.' : '“Who should I hear before I write?”', run: story89Leads },
      { id: 's89-mira-leave', text: 'Leave the page for now.', run: story89Leave }
    ], 'inhabited');
}

function story89Evidence() {
  let line = '“I can read this page. I have seen the households it leaves out.” Mira taps the margin. “Dara and Oren brought Oswin home in a coat. Ask them about the shore. Do not turn what I was told into something I saw.”';
  if (CAMP70.case && CAMP70.case.resolution) line += ' “And you settled the matter of a supper portion. That accounts for a loaf. It does not tell you who is well, who is hidden, or who comes to a door after dark.”';
  return story89Scene('story89-evidence', 'Mira Vale', 'Whose witness', line, [
    { id: 's89-evidence-keep', text: '“I will keep the teller beside the account.”', run: function () {
      story89Journal('evidence', 'Beside the words', 'Mira could read the account and speak of the households she knows. She attributed the recovery of Oswin to Dara and Oren. The settled loaf was evidence of a diverted portion, not proof of anyone’s health or hidden identity.');
      story89Page();
    } },
    { id: 's89-evidence-back', text: 'Return to the page.', run: story89Mira }
  ], 'inhabited');
}

function story89Page() {
  const d = story89Data();
  return story89Scene('story89-page', 'Mira Vale', 'A proposal in the margin',
    '“Here is what leaves the chest. Here is what a household asks for.” Mira leaves a space between the two columns. “Fray’s account is for men across the water. They do not need the same page we use to feed a neighbour.” She lays down the pen. “What are you asking the households to put on ours?”', [
      { id: 's89-page-households', text: '“A household account kept here. No names for an outward copy.”', run: function () { story89Start('households'); } },
      { id: 's89-page-open', text: '“I still want an open census. Let them hear that and object.”', run: function () { story89Start('open'); } },
      { id: 's89-page-charter', text: '“I will hear them, but I still stand by the charter’s claim.”', run: function () { story89Start('charter'); } },
      { id: 's89-page-wait', text: d.started ? 'Keep the current proposal. Return to the island.' : 'Make no new promise yet.', run: story89Leave }
    ], 'inhabited');
}

function story89Start(draft) {
  const d = story89Data();
  d.started = true;
  // Consultation is not erased by changing a proposal. The final response still
  // records each person's words and never treats an objection as consent.
  d.draft = draft;
  story89Journal('proposal-' + draft, 'A proposal, not an agreement', {
    households: 'I proposed keeping household needs here and leaving names out of an outward copy. Mira asked me to hear Willa, Amara, and Kellan. No page has been sent and nobody has consented merely because I proposed it.',
    open: 'I proposed an open census. Mira asked that I hear the people who would be recorded, including their objections. No hidden identity has been supplied and no new page has been sent.',
    charter: 'I said I still stood by the charter’s claim. Mira would hear the households anyway. My authority did not make her their consenting voice.'
  }[draft]);
  return story89Scene('story89-proposal', 'Mira Vale', 'Before agreement',
    draft === 'households' ? '“Then start with what they need. Let them tell you what belongs on a page.” Mira leaves the space blank. “If they refuse, bring me the refusal. Do not smooth it out.”' :
      draft === 'open' ? '“I will put down that you want it. I will not put down that they agreed.” Mira leaves the next line blank. “Go and hear the answer.”' :
      '“That is your claim,” Mira says. “Now hear theirs. I will keep both where the next person can see the disagreement.”', [
      { id: 's89-proposal-leads', text: 'Find Willa, Amara, and Kellan.', run: story89Leads },
      { id: 's89-proposal-leave', text: 'Return to the island.', run: story89Leave }
    ], 'inhabited');
}

function story89Leads() {
  const d = story89Data();
  if (!d.started) return story89Scene('story89-before-proposal', 'Mira Vale', 'Their own words',
    '“Willa can tell you what keeping a door costs. Amara can answer for her table. Kellan can tell you what a tally is missing. You will not get one neat answer from all three.”', [
      { id: 's89-leads-propose', text: 'Decide what to propose.', run: story89Page },
      { id: 's89-leads-wait', text: 'Think it over.', run: story89Leave }
    ], 'inhabited');
  const labels = { willa: 'Willa Reed', amara: 'Amara Vale', kellan: 'Kellan Fen' };
  const choices = [];
  for (const key of Object.keys(labels)) {
    const name = labels[key], e = story89Person(name), note = d.testimony[key];
    if (e && !e.dead && e.hp > 0) choices.push({ id: 's89-find-' + key,
      text: (note ? 'Return to ' : 'Find ') + name + (note ? ' · answer heard' : ''),
      run: function () { followCampaign70(e, name + ' · The margin'); } });
    else choices.push({ id: 's89-absent-' + key, text: 'Leave ' + name + '’s answer missing.', run: function () {
      // Check again at selection; absence is not permission to invent testimony.
      if (!story89Alive(name)) {
        d.testimony[key] = { choice: 'absent', day: story89Day() };
        story89Journal('absent-' + key, 'An answer missing', name + ' was not available to answer. I did not write agreement in their place.');
      }
      story89Leads();
    } });
  }
  if (story89Consulted()) choices.push({ id: 's89-leads-return', text: 'Read the answers with Mira.', run: story89Return });
  choices.push({ id: 's89-leads-close', text: 'Return to the island.', run: story89Leave });
  return panel70('The margin · people to hear', '<p>Keep their words, even when they disagree with yours.</p>' +
    '<p>Willa’s pantry conversation and Amara’s supper follow-up come first. The provision tally and the extra-loaf investigation remain in First Light.</p>',
    choices.map(function (c) { return [c.id, c.text, c.run]; }));
}

function story89Consulted() {
  const t = story89Data().testimony;
  return !!(t.willa && t.amara && t.kellan);
}

function story89Testimony(key, choice, title, body) {
  story89Data().testimony[key] = { choice: choice, day: story89Day() };
  story89Journal(key + '-' + choice, title, body);
}

function story89Willa(e) {
  const p = story89P1(), f = story89P2();
  const cruel = p.vastareiLocked || f.pantryChoice === 'cruel';
  let line = cruel ? '“If the page needs my answer, put down that I refused you.” Willa stays between you and the door. “I will tell you if the wood needs replacing. I am not giving you my sister to explain.”' :
    '“Before she was sick, she could never leave a crooked shutter alone.” Willa looks at the blue paint. “Mine annoyed her for years. I liked that I could tell when she had been by.”';
  if (!cruel && f.vastareiGiven) line += ' “You know a name I keep inside this hearth. It stays out of this account.”';
  else if (!cruel && !p.charterStruck) line += ' “And your paper still calls this place empty. You do not get my agreement by coming back with a cleaner page.”';
  return story89Scene('story89-willa', 'Willa Reed', 'What a door keeps', line, [
    { id: 's89-willa-memory', text: cruel ? '“I will write that you refused. I won’t invent an answer.”' : '“Tell me one thing about her from before.”', run: function () {
      story89Testimony('willa', cruel ? 'refused' : 'memory', cruel ? 'Willa refused' : 'A crooked shutter', cruel ?
        'Willa refused to give an account of her sister. She would speak of repairs, not surrender a person to my explanation. I heard a refusal, not consent.' :
        'Willa said her sister used to straighten the blue shutter, then complain that she had been made to work on a visit. This was Willa’s memory of before the sickness. It did not prove her sister was safe now.');
      story89Reply('story89-willa-memory', 'Willa Reed', cruel ? '“Good. Let a refusal look like one.” She turns back to the door. You have not been forgiven because you listened this time.' :
        '“She would straighten it, then complain I had put her to work on a visit.” Willa almost smiles. “I used to leave it crooked.” The smile goes. “Put that in your own memory. It does not tell you it is safe to open the door.”');
    } },
    { id: 's89-willa-needs', text: '“May I record what the household needs, without names?”', run: function () {
      story89Testimony('willa', 'needs', 'Only what the door needs', 'Willa allowed the condition of the door to be noted here. She did not give permission for names, a family history, or a report of her sister’s whereabouts.');
      const door = f.boltBuilt ? 'The bolt is in place.' : p.latchMended ? 'The latch is mended. A stronger bolt would take two logs.' : 'The latch still needs its work.';
      story89Reply('story89-willa-needs', 'Willa Reed', '“You can put down the wood, here. Ask me again before that goes anywhere.” Willa tests the catch. ' + door + ' “That is the answer I am giving. Not a place to find her.”');
    } },
    { id: 's89-willa-demand', text: '“A record should include everyone. Even when the family objects.”', run: function () {
      story89Testimony('willa', 'objected', 'Willa’s objection', 'I pressed for a record of everyone. Willa refused. No new name or hidden location was supplied. Her objection remains beside my proposal.');
      story89Reply('story89-willa-refusal', 'Willa Reed', '“Then put my objection beside it, in the same size hand.” Willa takes the rag off the step. “Do not tell Mira that silence meant yes.”');
    } },
    { id: 's89-willa-later', text: 'Leave the question for another time.', run: story89Leave }
  ], 'keeping');
}

function story89Amara(e) {
  const p = story89P1(), f = story89P2();
  const cruel = p.supperChoice === 'cruel' || f.amaraChoice === 'cruel';
  return story89Scene('story89-amara', 'Amara Vale', 'Before the broth cools',
    cruel ? '“Mira wants my answer? Here it is: the place stays.” Amara keeps her hand on the bowl. “You do not have to be welcome at this table to hear that.”' :
      '“My mother liked the broth thick enough to stand a spoon in. She would say mine was water with things passing through.” Amara tastes it again. “I was angry with her about that for years. It is an odd thing to miss.”', [
      { id: 's89-amara-memory', text: cruel ? '“I was cruel at your table. I won’t ask you to excuse it.”' : '“Was she ever pleased with it?”', run: function () {
        story89Testimony('amara', cruel ? 'apology' : 'memory', cruel ? 'No excuse at the table' : 'Water with things passing through', cruel ?
          'I acknowledged what I said at Amara’s table without asking for forgiveness. She kept the place and did not say I was welcome again.' :
          'Amara remembered her mother teasing her about thin broth and coming back for seconds. I heard a daughter remembering an ordinary supper, not evidence about Kellan’s thirteenth bowl.');
        story89Reply('story89-amara-memory', 'Amara Vale', cruel ? '“Then do not ask.” Amara turns the spare bowl a little. “I heard you. I will decide what to do with that.” She has not cleared the place or forgiven you.' :
          '“Never where I could hear.” Amara laughs once. “She always came back for seconds.” She tries the broth again, then puts the spoon down. “There. You can take that story without taking her place.”', 'extraPlace');
      } },
      { id: 's89-amara-practical', text: '“What can Kellan count without taking the place away?”', run: function () {
        story89Testimony('amara', 'bowls', 'Bowls set, bowls served', 'Amara distinguished a bowl set for her mother from an actual portion served. She would let the pot’s use be counted here. She did not identify the thirteenth person or consent to names going abroad.');
        story89Reply('story89-amara-bowls', 'Amara Vale', '“A bowl set is not always a bowl served. Count the portions leaving the pot. Ask what we need for the next one. Leave me to answer for why I keep a place.” She holds up the empty bowl. “Do not charge the store for a meal nobody gave.”', 'extraPlace');
      } },
      { id: 's89-amara-clear', text: '“I still think the empty place should be cleared.”', run: function () {
        story89Testimony('amara', 'refused', 'A place she kept', 'I asked again that the place be cleared. Amara refused. A new account did not give me authority over her table.');
        story89Reply('story89-amara-refusal', 'Amara Vale', '“Then write that you asked, and I said no.” Amara moves the bowl away from your hand. “You can be exact about that much.”', 'extraPlace');
      } },
      { id: 's89-amara-later', text: 'Leave her to the pot.', run: story89Leave }
    ], 'extraPlace');
}

function story89KellanLine() {
  const f = story89P2();
  if (f.countChoice === 'work') return '“You gave a meal. Good. It is one meal, not winter solved.” Kellan puts the store tally beside the supper marks. “I need to know what leaves the chest without handing someone a list of doors.”';
  if (f.countChoice === 'listen') return '“You kept the gap. That made room; it did not put bread in it.” Kellan lays out two pages. “I can count portions without writing who takes the path to collect them.”';
  if (f.countChoice === 'disagree') return '“You added the mark. We cannot make everyone who saw it forget.” Kellan lays the store tally beside it. “For the next page, decide what the store actually needs to know.”';
  return '“Your count left people outside the winter.” Kellan shows you another sheet. “Mine still has to feed them. I will explain how the pot is kept. I will not say they agreed to your account.”';
}

function story89Kellan(e) {
  return story89Scene('story89-kellan', 'Kellan Fen', 'Two different tallies', story89KellanLine(), [
    { id: 's89-kellan-separate', text: '“Record provisions separately. Names stay with the households.”', run: function () {
      story89Testimony('kellan', 'separate', 'Two tallies', 'Kellan proposed recording portions out and household needs separately from names. This is a recorded agreement about the account, not a new delivery, bed, or food reserve.');
      story89Reply('story89-kellan-separate', 'Kellan Fen', '“And if the numbers do not add up, come back and ask. Do not fill the gap with somebody’s name because you are tired.” Kellan puts a finger on the store column. “This one is for bread.”', 'thirteen');
    } },
    { id: 's89-kellan-identity', text: '“Before I agree, tell me who the thirteenth is.”', run: function () {
      story89Testimony('kellan', 'refused', 'A question Kellan refused', 'I asked for the thirteenth person’s identity. Kellan refused. Neither a spare supper place nor a diverted loaf supplied the missing answer.');
      story89Reply('story89-kellan-boundary', 'Kellan Fen', '“No.” Kellan leaves his hand on the page. “You found what happened to a loaf. You saw a woman keep a place. That does not make the next person yours to uncover.”', 'thirteen');
    } },
    { id: 's89-kellan-insist', text: '“Keep my official count. Write down that you objected.”', run: function () {
      story89Testimony('kellan', 'objected', 'An objection in the same hand', 'I insisted on keeping my official count. Kellan asked that his objection remain with it. He supplied no hidden identity and promised no names for an outward copy.');
      story89Reply('story89-kellan-objection', 'Kellan Fen', '“In the same hand. Where they will read it.” Kellan turns his own tally back toward himself. “My objection will not be the part you lose at sea.”', 'thirteen');
    } },
    { id: 's89-kellan-loaf', text: 'Compare the settled supper-portion account.', run: openCount70 },
    { id: 's89-kellan-later', text: 'Return to the island.', run: story89Leave }
  ], 'thirteen');
}

function story89ReturnLine() {
  const d = story89Data(), t = d.testimony;
  let line = 'Mira reads back the answers without improving them. ';
  const willa = { absent: 'Willa’s answer is missing.', refused: 'Willa refused to give a family account.', objected: 'Willa objected to recording everyone.', needs: 'Willa allowed the door’s needs to be noted here; no names or whereabouts.', memory: 'Willa shared a memory of her sister; no permission to publish it.' };
  const amara = { absent: 'Amara’s answer is missing.', apology: 'Amara heard your apology and offered no forgiveness.', refused: 'Amara refused to clear the place.', bowls: 'Amara distinguished bowls set from portions served.', memory: 'Amara shared a memory of her mother; the extra place stays.' };
  const kellan = { absent: 'Kellan’s answer is missing.', separate: 'Kellan would keep provisions separate from names.', refused: 'Kellan refused to identify the thirteenth person.', objected: 'Kellan asked that his objection remain beside your count.' };
  line += willa[t.willa.choice] + ' ' + amara[t.amara.choice] + ' ' + kellan[t.kellan.choice];
  const c = CAMP70.chronicle.choice;
  if (c === 'names') line += ' “The names you put in the old account are still there. This will not make that exposure undone.”';
  else if (c === 'sign') line += ' “Your signature under the old account still happened. This addition will not turn it into their agreement.”';
  else line += ' “There is no single yes hidden in those answers. We can still keep what they actually said.”';
  return line;
}

function story89Return() {
  if (!story89Consulted()) return story89Leads();
  return story89Scene('story89-return', 'Mira Vale', 'Read it back', story89ReturnLine(), [
    { id: 's89-return-keep', text: 'Keep their answers here. Any outward copy says inhabited, without names.', run: function () { story89Resolve('kept'); } },
    { id: 's89-return-open', text: 'Keep my open-census proposal, with their objections attached.', run: function () { story89Resolve('open'); } },
    { id: 's89-return-withdraw', text: 'Withdraw my new account. Keep the answers; claim no consent.', run: function () { story89Resolve('withdrawn'); } },
    { id: 's89-return-wait', text: 'Do not settle it yet.', run: story89Leave }
  ], 'inhabited');
}

function story89Resolve(choice) {
  const d = story89Data();
  if (d.resolution || !story89Consulted()) return false;
  d.resolution = choice;
  d.resolvedDay = story89Day();
  // This local addition neither changes the old choice nor dispatches a letter.
  // In particular it contains no true names, hidden identities or locations.
  CAMP70.chronicle.addendum89 = { day: story89Day(), local: true, resolution: choice,
    outwardProposal: choice === 'kept' ? 'inhabited-without-names' : choice === 'open' ? 'open-census-proposed-not-consented' : 'none' };
  const line = choice === 'kept' ?
    'Mira folds the addition inside the old account, leaving its edge visible. “We keep this here. If there is a copy for the mainland, it says inhabited. Before a ship takes it, we ask again.” She gets up. “Amara will have let the broth catch while we argued. Come and see if there is any left.”' : choice === 'open' ?
    'Mira ties the pages together. “Your proposal on one side. Their answers on the other. No names sent because you wanted the page finished.” She pulls the knot tight. “They will have to read where we disagreed.”' :
    '“Withdrawn,” Mira says. She does not destroy the answers. “You heard them. That part still happened. Go and see whether there is anything in the pot.”';
  story89Journal('resolution', 'The margin', {
    kept: 'We kept the household answers locally and proposed inhabited, without names, for any outward copy. No page was sent. The first account and its consequences remain; the addition does not claim blanket consent.',
    open: 'I kept my proposal for an open census beside the household answers and objections. No new identity was supplied, no permission to export names was given, and no page was sent.',
    withdrawn: 'I withdrew the new account. Mira kept what the households actually answered. Withdrawing did not undo the first account or erase a refusal.'
  }[choice]);
  return story89Reply('story89-end', 'Mira Vale', line, 'inhabited');
}

{ const old = talkCampaign70;
  talkCampaign70 = function (e) {
    if (!story89Campaign() || !e || !e.v || !safeSceneActor69(e)) return old.apply(this, arguments);
    const name = e.v.name, p = story89P1(), f = story89P2(), d = story89Data();
    if (story89Ready()) {
      if (name === 'Mira Vale') return story89Mira(e);
      if (d.started && !d.resolution) {
        if (name === 'Willa Reed' && (f.pantrySat || f.pantryChoice)) return story89Willa(e);
        if (name === 'Amara Vale' && f.amaraFollow) return story89Amara(e);
        if (name === 'Kellan Fen') return story89Kellan(e);
      }
    }
    if (name === 'Willa Reed' && p.willaChoice && !piece02WillaReady()) return story89BeforeNight(e);
    return old.apply(this, arguments);
  };
}

{ const old = openCampaign70;
  openCampaign70 = function () {
    const r = old.apply(this, arguments);
    const box = document.querySelector('#screen .panel');
    if (!box || !story89Campaign()) return r;
    if (!document.getElementById('story89-journal')) {
      const b = document.createElement('button'); b.id = 'story89-journal'; b.className = 'btn';
      b.textContent = 'What I have kept · personal journal'; b.onclick = piece01OpenJournal; box.appendChild(b);
    }
    if (story89Ready() && !document.getElementById('story89-open')) {
      const b = document.createElement('button'); b.id = 'story89-open'; b.className = 'btn pri';
      b.textContent = 'The Margin · read the account with Mira';
      b.onclick = function () {
        const e = story89Person('Mira Vale');
        if (e && safeSceneActor69(e)) story89Mira(e);
        else if (e && !e.dead) followCampaign70(e, 'Mira Vale · The margin');
        else panel70('The margin · an answer missing', '<p>Mira is not here to read back an account. The households and their answers remain; this conversation cannot be completed in her voice.</p>', [['s89-mira-missing-close', 'Return to the island', closePanel]]);
      };
      box.appendChild(b);
    }
    return r;
  };
}

{ const old = endStoryScene69;
  endStoryScene69 = function () { story89ClearCue(); return old.apply(this, arguments); };
}
{ 
  HH.on("extSave:filter",function(data){
    data.story89 = JSON.parse(JSON.stringify(story89Data()));
    return data;
  },{id:"extSave@v101:23974",owner:"bea",order:23974,stage:"extSave#24",direct:null});
}
{ /* HH-TODO: Original call is conditional, scoped, or shares locals across before/after (v101:23981). */ const old = extLoad;
  extLoad = function (data) {
    story89ClearCue();
    STORY89.data = null;
    const r = old.apply(this, arguments), d = story89Data();
    if (data && data.story89 && typeof data.story89 === 'object') {
      const saved = data.story89;
      d.started = saved.started === true;
      d.draft = ['households', 'open', 'charter'].indexOf(saved.draft) >= 0 ? saved.draft : '';
      d.resolution = ['kept', 'open', 'withdrawn'].indexOf(saved.resolution) >= 0 ? saved.resolution : '';
      d.resolvedDay = Number.isFinite(saved.resolvedDay) ? saved.resolvedDay : 0;
      const allowed = { willa: ['absent', 'refused', 'memory', 'needs', 'objected'],
        amara: ['absent', 'apology', 'memory', 'bowls', 'refused'], kellan: ['absent', 'separate', 'refused', 'objected'] };
      for (const key of Object.keys(allowed)) {
        const t = saved.testimony && saved.testimony[key];
        if (t && allowed[key].indexOf(t.choice) >= 0) d.testimony[key] = {
          choice: t.choice, day: Number.isFinite(t.day) ? t.day : 0
        };
      }
    }
    STORY89.receipt = null;
    return r;
  };
}
{ const old = extReset;
  extReset = function () {
    story89ClearCue(); STORY89.data = null; STORY89.receipt = null;
    return old.apply(this, arguments);
  };
}
{ 
  HH.on("startGame:before",function(){
    story89ClearCue(); STORY89.data = null; STORY89.receipt = null;
    },{id:"startGame@v101:24011",owner:"bea",order:-24011,stage:"startGame#54",direct:null});
}

setTimeout(function () {
  if (!window.HG) return;
  Object.assign(window.HG, { STORY89: STORY89, story89Data: story89Data,
    story89Ready: story89Ready, story89Mira: story89Mira });
}, 0);
/* ===== [STORY v89] END ===== */
