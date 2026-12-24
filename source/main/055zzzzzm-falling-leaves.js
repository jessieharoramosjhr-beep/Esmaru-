/* ===================== [FALLING LEAVES 16] BEGIN · owner claudeA · HH.falling16 =====================
   Jessie, 23 Dec 2026: "These plants literally need to reflect that. Make them look as realistic as you can."; 24 Dec: "photo realism not just realism".

   What was wrong: what came down from the trees in a wind (plFall, 054) was a small upright box that speeded up like a stone and vanished on the ground.

   What this does: in a wind the nearest Canary pine lets go of old brown needles, still joined in threes, and a laurel lets go of single leaves. They ride the
   gust, fall lying flat and turning, at a steady speed, land on the ground or the rock, lie there for a while and are gone. A palm keeps its dead fronds as a
   skirt, so nothing falls from it now.

   Research (docs/PLANTS.md, "What falls"): [S] needles in threes, 15 to 30 cm. [S] long and flat things that fall turn their broad side down. [G] the speed
   (1.3 m/s for needles, 0.9 for a leaf), how many, how long they lie. No study of when this pine sheds was found.

   A fixed pool of 48, no new objects. Off on phone quality and with Reduce Motion, as before. The host tree is looked for once a second. */
const LITTER16 = { on: true, err: null, made: 0, landed: 0 };
HH.falling16 = (() => {
  const M = LITTER16, N = 48, D = new Float32Array(N * 9); /* x y z  yaw spin  state(0 none,1 falling,2 lying)  age  kind  size */
  let ready = false, seek = 0, host = null, pine = true, due = 0, next = 0, last = 0;
  function defs() { ready = true; for (let v = 0; v < 3; v++) {
      ib82Def('needles16' + v, s => { for (let i = 0; i < 3; i++) { const a = (i - 1) * (.09 + .05 * v); blade82(s, { p: [-.1, 0, 0], d: nrm82([Math.cos(a), (v - 1) * .16 + (i === 1 ? .05 : -.03), Math.sin(a)]), len: .2 + .03 * v, w: .006, seg: 3, shape: 'leaf', droop: .12 + .06 * v, upN: .8, c0: [.36, .24, .13], c1: [.64, .47, .25] }); } }, { sway: 0, H: .1, yaw: true });
      ib82Def('laurleaf16' + v, s => { blade82(s, { p: [-.045, 0, 0], d: nrm82([1, .12 + v * .1, 0]), len: .095, w: .034, seg: 3, shape: 'leaf', droop: .35 + .2 * v, upN: .9, c0: [.40, .36, .14], c1: [.58, .44, .17] }); }, { sway: 0, H: .1, yaw: true }); } }
  const floorAt = (x, z) => { let y = null; try { y = surfY(x, z); } catch (_) {} if (y == null) y = surfaceY(x, z); try { if (HH.crags16) { const v = HH.crags16.seatAt(x, z, y); if (v === v) y = v; } } catch (_) {} return y; };
  function drop(wind) { const i = next; next = (next + 1) % N; const o = i * 9, a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * (pine ? 1.7 : 2.4), h = host.h || 6; D[o] = host.x + Math.cos(a) * r; D[o + 1] = host.y + h * (.55 + Math.random() * .4); D[o + 2] = host.z + Math.sin(a) * r; D[o + 3] = Math.random() * 6.283; D[o + 4] = (Math.random() - .5) * 5; D[o + 5] = 1; D[o + 6] = 0; D[o + 7] = pine ? (Math.random() * 3) | 0 : 3 + ((Math.random() * 3) | 0); D[o + 8] = .85 + Math.random() * .35; M.made++; }
  function step() {
    const now = performance.now() / 1000, dt = Math.min(.05, Math.max(0, now - last)); last = now; if (dt <= 0) return; const q = (S.quality ?? 1) | 0; if (q < 1 || S.motion84 === false) { for (let i = 0; i < N; i++) D[i * 9 + 5] = 0; return; }
    const wind = windNow(); seek -= dt; if (seek <= 0) { seek = 1; host = null; let best = 26 * 26; for (const t of treeCanopies) { if (!t || t._fell || t.felled || t._phase === 'snag' || t._phase === 'fallen') continue; const sp = t.isl119 || t.sp; if (sp !== 'islpine' && sp !== 'laurel') continue; const d = (t.x - camEx) ** 2 + (t.z - camEz) ** 2; if (d < best) { best = d; host = t; pine = sp === 'islpine'; } } }
    if (host && wind > .5) { due += dt * (q >= 2 ? 6 : 3) * wind; if (due > 1) { due = 0; drop(wind); } }
    for (let i = 0; i < N; i++) { const o = i * 9; if (!D[o + 5]) continue; D[o + 6] += dt; if (D[o + 5] === 2) { if (D[o + 6] > 50) D[o + 5] = 0; continue; }
      const leaf = D[o + 7] > 2, t = D[o + 6], v = leaf ? .9 : 1.3, sw = leaf ? .55 : .18; D[o] += dt * (wind * .8 * .95 + Math.sin(t * 3.1 + i) * sw); D[o + 1] -= dt * v * (1 + (leaf ? .5 : .15) * Math.sin(t * 6.2 + i)); D[o + 2] += dt * (wind * .6 * .95 + Math.cos(t * 2.7 + i * 2) * sw); D[o + 3] += D[o + 4] * dt;
      const g = floorAt(D[o], D[o + 2]); if (D[o + 1] <= g + .015) { if (g < SEA + .8) { D[o + 5] = 0; continue; } D[o + 1] = g + .015; D[o + 5] = 2; D[o + 6] = 0; M.landed++; } else if (t > 20) D[o + 5] = 0; } }
  const NAME = ['needles160', 'needles161', 'needles162', 'laurleaf160', 'laurleaf161', 'laurleaf162'];
  function draw() { for (let i = 0; i < N; i++) { const o = i * 9; if (!D[o + 5]) continue; const dx = D[o] - camEx, dz = D[o + 2] - camEz; if (dx * dx + dz * dz > 900) continue; const f = D[o + 5] === 2 ? Math.min(1, (50 - D[o + 6]) / 6) : 1, s = D[o + 8] * f; ib82Add(NAME[D[o + 7] | 0], D[o], D[o + 1], D[o + 2], D[o + 3], s, s, s, 1, 1, 1, sunFrac(Math.floor(D[o]), Math.floor(D[o + 1] + .4), Math.floor(D[o + 2])), 0); } }
  if (typeof plFall === 'function') { const o1 = plFall, o2 = plDrawFall; plFall = function () { if (!M.on) return o1.apply(this, arguments); PL.motes.length = 0; }; plDrawFall = function () { if (!M.on) return o2.apply(this, arguments); try { if (!ready) defs(); if (!IN.on) { step(); draw(); } } catch (e) { M.err = e && e.message; } }; }
  return { state: M, D, drop };
})();
window.LITTER16 = LITTER16;
/* ===================== [FALLING LEAVES 16] END ===================== */
