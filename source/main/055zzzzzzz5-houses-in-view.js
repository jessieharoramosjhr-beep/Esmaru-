/* =====================================================================================================================
   055zzzzzzz5 HOUSES16: only the houses in the picture are drawn (HH.houses16).
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly." Work sheet 58, docs/PERFORMANCE.md.
   Why: every house of the island lies in one buffer (006, hsSync), and all of it was sent to the chip in every picture, wherever
   one looked: 219,000 triangles at the birthday supper, a seventh of the picture, for a few walls behind her family. [M]
   What: while the buffer is laid out, where each house begins and the box it fills are written down. Each picture then draws the
   houses whose box touches the picture and that stand no farther off than the ground is drawn (049: 155 m). Neighbours in the buffer go in one call.
   If the lengths don't add up to the buffer, everything is drawn as before.
   Frame rules: one test of a box for each house a picture, typed arrays made once and grown when the town grows. `?houses=all`: off.
   ===================================================================================================================== */
HH.houses16 = (() => {
  const api = { on: !/[?&]houses=all/.test(location.search), err: null, n: 0, seen: 0, calls: 0, points: 0 }, REC = [];
  let rec = null, deep = 0, N = 0, first = new Int32Array(64), count = new Int32Array(64), box = new Float32Array(384);
  const mesh0 = hsMesh; hsMesh = function () { deep++; let m; try { m = mesh0.apply(this, arguments); } finally { deep--; } if (rec && !deep) rec.push(m); return m; };
  const sync0 = hsSync; hsSync = function () { if (rec) return sync0.apply(this, arguments); rec = REC; try { return sync0.apply(this, arguments); } finally { rec = null; if (REC.length) { try { lay(REC); } catch (e) { N = 0; api.err = String(e && e.message || e); } REC.length = 0; } } };
  function lay(R) {
    let at = 0; N = 0; if (R.length > first.length) { const k = R.length + 32; first = new Int32Array(k); count = new Int32Array(k); box = new Float32Array(k * 6); }
    for (let i = 0; i < R.length; i++) {
      const m = R[i], n = m.length / 10, o = i * 6; let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
      for (let j = 0; j < m.length; j += 10) { const x = m[j], y = m[j + 1], z = m[j + 2]; if (x < a) a = x; if (x > d) d = x; if (y < b) b = y; if (y > e) e = y; if (z < c) c = z; if (z > f) f = z; }
      first[i] = at; count[i] = n; at += n; box[o] = a - .3; box[o + 1] = b - .3; box[o + 2] = c - .3; box[o + 3] = d + .3; box[o + 4] = e + .3; box[o + 5] = f + .3;   /* .3: thatch and cloth that the wind moves */
    }
    if (at === HS.n) N = R.length; else api.err = 'lengths ' + at + ' ' + HS.n; api.n = N;
  }
  HS.draw = function (fogFar) {
    if (!api.on || !N) { gl.drawArrays(gl.TRIANGLES, 0, HS.n); return; }
    const far = Math.max(+fogFar || 0, 155) + 11; let a = -1, b = 0; api.seen = api.calls = api.points = 0;
    for (let i = 0; i < N; i++) {
      const o = i * 6, x0 = box[o], z0 = box[o + 2], x1 = box[o + 3], z1 = box[o + 5], dx = camEx < x0 ? x0 - camEx : camEx > x1 ? camEx - x1 : 0, dz = camEz < z0 ? z0 - camEz : camEz > z1 ? camEz - z1 : 0;
      if (!bmOn && dx * dx + dz * dz > far * far || !frusBox(x0, box[o + 1], z0, x1, box[o + 4], z1)) continue; api.seen++;
      if (a < 0) a = first[i]; else if (first[i] !== b) { gl.drawArrays(gl.TRIANGLES, a, b - a); api.calls++; api.points += b - a; a = first[i]; }
      b = first[i] + count[i];
    }
    if (a >= 0) { gl.drawArrays(gl.TRIANGLES, a, b - a); api.calls++; api.points += b - a; }
  };
  return api;
})();
