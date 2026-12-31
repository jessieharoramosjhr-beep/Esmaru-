/* ===================== [PLANT FEEL 16] BEGIN · owner claudeA =====================
   Jessie, 25 Dec 2026: "Make sure the plants have the most realistic lighting, the best you can get, I'm talking lighting, shadow, physics, etc".

   What it does: the physical side of the plants 055zzzzz5 draws.
   - Springs. The eight soft plants nearest to you are real springs: a weight on a bending stalk. Somebody who walks through drags the plant along with their own speed,
     and when they are past it swings back, overshoots and settles. Bracken is slack and slow, a rush stiff and quick, a cardon does not give at all. The shadow swings too.
   - Rain. Leaves get wet in under a minute, darken and shine, and sprays dip where a drop strikes. They dry over a few minutes, sooner in sun and wind.
   - Dew. On still, clear mornings low plants carry it from before sunrise till the sun has taken it off.
   Research: docs/PLANTS.md, "Light, shadow, weight": [S] pulled over and let go, a tree swings freely about its rest and dies away; with its leaves on it
   swings slower and takes longer to settle (Jackson and others 2019). [S] dew can last up to six hours after sunrise. [G] the rates and damping of each kind here.
   Frame rules: eight slots in one typed array, a look for near plants four times a second, sums on every drawn frame with a fixed longest step. Nothing is made new. */
const PLANTFEEL16 = { on: true, err: null, U: new Float32Array(32).fill(1e5), wet: 0, dew: 0, rain: 0, end: 1e5, n: 0, kick: 0 };
{
  /* how fast it swings (turns a second), how soon it settles (share of critical), how readily it is dragged along, how far it can lean (m) */
  const KIND = { bracken: [1.15, .18, 1, .42], tabaiba: [1.9, .16, .35, .16], rushb: [2.7, .10, .8, .24], rush: [2.7, .10, .8, .24], heath: [1.7, .15, .5, .24], shrub: [1.8, .15, .6, .24], tajinaste: [1.5, .11, .6, .3], vine: [1.3, .2, .6, .2], mocan: [1.6, .16, .45, .2], wheat: [1.6, .12, 1, .3], barley: [1.6, .12, 1, .3], cane: [1.2, .12, .8, .4] };
  const M = PLANTFEEL16, N = 8, U = M.U, V = new Float32Array(N * 2), K = new Array(N).fill(null), D2 = new Float32Array(N), B = new Float32Array(8), W = new Float32Array(8);
  M.kinds = KIND; M.more = null; M.moreN = 0; let look = 0, last = 0, seen = false; const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  function gather() {
    const L = F119.plan; for (let i = 0; i < N; i++) if (K[i]) { const o = i * 4, d = (U[o] - camEx) ** 2 + (U[o + 1] - camEz) ** 2; D2[i] = d; if (d > 100) { K[i] = null; U[o] = U[o + 1] = 1e5; U[o + 2] = U[o + 3] = V[i * 2] = V[i * 2 + 1] = 0; } }
    if (L) for (const f of L) take(f); for (let i = 0; i < M.moreN; i++) take(M.more[i]); }
  /* one plant asks for a spring: the eight nearest get one. more (055zzzzzzzzl) lends the flowers round your feet */
  function take(f) { { const k = KIND[f.kind]; if (!k) return; const dx = f.x - camEx, dz = f.z - camEz, d = dx * dx + dz * dz; if (d > 25) return; let at = -1, far = -1, fd = d, dup = false;
      for (let i = 0; i < N; i++) { if (!K[i]) { if (at < 0) at = i; continue; } if (Math.abs(U[i * 4] - f.x) < .02 && Math.abs(U[i * 4 + 1] - f.z) < .02) { dup = true; break; } if (D2[i] > fd && Math.abs(U[i * 4 + 2]) + Math.abs(U[i * 4 + 3]) < .004) { fd = D2[i]; far = i; } }
      if (dup) return; if (at < 0) at = far; if (at < 0) return; K[at] = k; D2[at] = d; const o = at * 4; U[o] = f.x; U[o + 1] = f.z; U[o + 2] = U[o + 3] = V[at * 2] = V[at * 2 + 1] = 0; } }
  function swing(dt) {
    let n = 0; const a = typeof pushers89 === 'function' ? pushers89() : null;
    if (a) for (let j = 0; j < 4; j++) { const x = a[j * 2], z = a[j * 2 + 1], jump = !seen || x > 9e4 || Math.abs(x - B[j * 2]) + Math.abs(z - B[j * 2 + 1]) > 1.6; W[j * 2] = jump ? 0 : (x - B[j * 2]) / dt; W[j * 2 + 1] = jump ? 0 : (z - B[j * 2 + 1]) / dt; B[j * 2] = x; B[j * 2 + 1] = z; } seen = true;
    /* short steps keep a stiff stalk steady when a frame is long */
    const st = Math.max(1, Math.min(12, Math.ceil(dt / .0125))), h = Math.min(dt, .15) / st;
    for (let i = 0; i < N; i++) { const k = K[i]; if (!k) continue; const o = i * 4, v = i * 2, w = 6.2832 * k[0], c = 2 * k[1] * w; let fx = 0, fz = 0, hold = 0;
      if (a) for (let j = 0; j < 4; j++) { const d = Math.hypot(B[j * 2] - U[o], B[j * 2 + 1] - U[o + 1]); const R = k[4] || .85; if (d < R) { const p = 1 - d / R, sp = Math.hypot(W[j * 2], W[j * 2 + 1]); if (sp > .2 && sp < 14) { fx += W[j * 2] * p; fz += W[j * 2 + 1] * p; hold = Math.max(hold, p); } } }
      for (let s = 0; s < st; s++) { const x = U[o + 2], z = U[o + 3]; let ax = -w * w * x - c * V[v], az = -w * w * z - c * V[v + 1]; if (hold) { const g = 16 * hold * k[2]; ax += g * (fx * .8 - V[v]); az += g * (fz * .8 - V[v + 1]); }
        V[v] += ax * h; V[v + 1] += az * h; U[o + 2] = x + V[v] * h; U[o + 3] = z + V[v + 1] * h; const l = Math.hypot(U[o + 2], U[o + 3]); if (l > k[3]) { const q = k[3] / l; U[o + 2] *= q; U[o + 3] *= q; V[v] *= .6; V[v + 1] *= .6; } }
      const m = Math.abs(U[o + 2]) + Math.abs(U[o + 3]); if (m > .003) n++; if (m > M.kick) M.kick = m; }
    M.n = n;
  }
  function air(dt) {
    const r = cl(WX.r || 0, 0, 1), day = typeof skyDay === 'function' ? skyDay() : 1, wind = LW16.wind || 0; M.rain = LW16.still ? 0 : r;
    if (r > .03) M.wet = Math.min(1, M.wet + dt * r / 25); else M.wet = Math.max(0, M.wet - dt * (.0025 + .004 * day + .003 * wind));
    /* before sunrise till mid-morning, and less of it in a wind. The day's number is 0 at 06:00 (001): here it runs from -.12 (03:10) to .17 (10:05) */
    let t = phaseOf(tod || 0); if (t > .5) t -= 1; const up = cl((t + .12) / .06, 0, 1) * cl((.17 - t) / .09, 0, 1), want = up * cl(1.15 - wind * 1.1, 0, 1) * (r > .03 ? 0 : 1) * .85; M.dew += (want - M.dew) * Math.min(1, dt * .5);
  }
  const tick = () => { if (!M.on) return; const t = performance.now(), dt = last ? (t - last) / 1000 : 0; last = t; if (!(dt > 0)) return; try { if (IN.on) { M.dew = M.rain = 0; return; } air(Math.min(dt, 1)); if (LW16.still) return; if (t - look > 250) { look = t; gather(); } swing(Math.max(.001, dt)); } catch (e) { M.err = M.err || String(e && e.message); } };
  HH.on('render:before', tick, { id: 'claudeA/plantfeel16', owner: 'claudeA', order: 180200 });
  M.step = (dt, look) => { if (look) gather(); swing(dt); }; /* tests on a machine that draws a frame every few seconds */
  M.clear = () => { U.fill(1e5); for (let i = 0; i < N; i++) { K[i] = null; U[i * 4 + 2] = U[i * 4 + 3] = V[i * 2] = V[i * 2 + 1] = 0; } M.wet = M.dew = M.rain = M.kick = 0; last = 0; seen = false; }; M.clear();
  HH.on('startGame:before', M.clear, { id: 'claudeA/plantfeel16:reset', owner: 'claudeA', order: 180200 });
}
HH.plantFeel16 = PLANTFEEL16; window.PLANTFEEL16 = PLANTFEEL16;
/* ===================== [PLANT FEEL 16] END ===================== */
