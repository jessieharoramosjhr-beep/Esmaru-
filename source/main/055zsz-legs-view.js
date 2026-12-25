/* ===================== LEGS IN VIEW 1.14.11 BEGIN =====================
   The player's own legs and feet, alone, for first person (see 055zy-feet-and-kicks.js). Like the arms-only mesh (armVerts63),
   the player's body keeps a second, smaller copy with only the triangles of the thighs, shins, feet and toes; drawHumanMesh
   with opts.legsOnly1411 draws that copy. The imported Álvaro body has its own (055zt-alvaro-mesh.js). */
(function () {
  const LEG = new Set([7, 8, 9, 10, 22, 23, 24, 25]);
  function legsOf(v) {
    const out = [];
    for (let j = 0; j < v.length; j += 48) {
      let keep = true;
      for (let k = 0; k < 3 && keep; k++) if (!LEG.has(Math.floor(v[j + k * 16 + 9] + .02))) keep = false;
      if (keep) for (let k = 0; k < 48; k++) out.push(v[j + k]);
    }
    return new Float32Array(out);
  }
  HH.on('buildHuman:filter', function (m, dn) {
    try { if (m && m.v && m.stride === 16 && FAM.dna && dn && dn.uid === FAM.dna.uid) m.legVerts1411 = legsOf(m.v); } catch (_) {}
    return m;
  }, { id: 'buildHuman@legs1411', owner: 'claudeA', order: 11657, stage: null, direct: null });
  const old = drawHumanMesh;
  drawHumanMesh = function (dn, age, ok, eff) {
    const o = arguments[11];
    if (!o || !o.legsOnly1411 || o.armsOnly63) return old.apply(this, arguments);
    const m = meshFor(dn, age, ok, eff);
    if (!m) return false;
    if (!(m.legVerts1411 && m.legVerts1411.length)) { /* no legs of its own to draw (Mateo in clothes that are drawn apart, 055zzz7l; the supplied outfit, 055zt): pose him all the same, or those are drawn on the bones of whoever came before */
      const n0 = m.n; m.n = 0; try { return old.apply(this, arguments); } finally { m.n = n0; } }
    if (!m.legBuf1411) { m.legBuf1411 = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.legBuf1411); gl.bufferData(gl.ARRAY_BUFFER, m.legVerts1411, gl.STATIC_DRAW); }
    const buf = m.buf, n = m.n; m.buf = m.legBuf1411; m.n = m.legVerts1411.length / 16;
    try { return old.apply(this, arguments); } finally { m.buf = buf; m.n = n; }
  };
})();
/* ===================== LEGS IN VIEW 1.14.11 END ===================== */
