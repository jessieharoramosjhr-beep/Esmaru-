/* ===================== [VILLAGE LIGHT 16] BEGIN · owner claudeA · HH.light16 =====================
   Jessie, 23 Dec 2026: "Check the lighting system and level that up too, remember realism, and smart illusions".

   What was wrong: the Keilan houses threw no shadow (their blocks are hidden and the drawn stone was never in the shadow map), firelight went
   straight through their walls, nothing darkened where a wall or a trunk meets the ground, and dusk turned the old tree purple.

   What this does, with small hooks in 031
     shadows   each round house stands in the sun's (and the moon's) shadow map as a drum and a low dome: 2 cheap shapes, not 20,000 triangles.
     ground    how much open sky a place sees, kept in the spare channel of the ground's height map (031 l116HeightTex, read in 038): dark in
               the crook of a wall and round a trunk, open a few steps away. Worked out only when the world changes.
     fire      a light knows the nearest round house. Light from inside leaves by the door alone, as a fan on the ground; light from outside
               stops at the wall. The light of a home stands at its hearth now, not in the doorway.
     dusk      the sky's light after sunset is less violet (031 l116State).

   Research: [G] all amounts, judged by eye. How a wall hides part of the sky, and light falling off to a door's width, are plain geometry.
   The cheap illusion: one circle test a light, no second shadow map. Phones on Performance have 4 lights, others 8. */
const VLIGHT16 = { homes: [], ver: -1, open: null, openVer: '', err: null };
HH.light16 = (() => {
  const M = VLIGHT16, RW = 4.75;
  /* a drum, 1 high and 1 in radius, 20 sides */
  { let buf = null, n = 0; IB.meshes.drum16 = () => { if (!buf) { const v = [], N = 20, p = (t, y) => [Math.cos(t), y, Math.sin(t), Math.cos(t), 0, Math.sin(t)]; for (let i = 0; i < N; i++) { const a = i / N * 6.28318, b = (i + 1) / N * 6.28318; v.push(...p(a, 0), ...p(b, 0), ...p(b, 1), ...p(a, 0), ...p(b, 1), ...p(a, 1)); } n = v.length / 6; buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); } return { buf, n }; }; }
  function homes() {
    if (M.ver === worldVer) return M.homes; M.ver = worldVer; M.homes.length = 0;
    for (const h of (VALE63.structures || []).concat(HH.hamlet16 ? HH.hamlet16.houses : [])) if (h && h.style82 && !h.removed) M.homes.push({ x: h.x + MID81 + .5, z: h.z + MID81 + .5, g: h.y, open: h.broken81 || 0 });
    return M.homes;
  }
  function casters(cx, cz) { const R = L116.R + 16; for (const h of homes()) { if ((h.x - cx) ** 2 + (h.z - cz) ** 2 > R * R) continue; l116Add('drum16', h.x, h.g - .6, h.z, 0, RW, h.open ? 3.2 : 4.6, RW); if (!h.open) l116Add('ell81', h.x, h.g + YE82, h.z, 0, RE82 - .05, YA82 - YE82, RE82 - .05); } }
  /* open sky, 0 to 255 a column of ground */
  function open(x, z) {
    const key = SEED + ':' + homes().map(h => h.x + ',' + h.z + ',' + h.open).join(';') + ':' + treeCanopies.length;
    if (M.openVer !== key || !M.open || M.open.length !== SX * SZ) { M.openVer = key; const A = M.open = new Uint8Array(SX * SZ).fill(255), dark = (cx, cz, r0, reach, amt, fall) => { const R = r0 + reach; for (let z = Math.max(0, Math.floor(cz - R)); z <= Math.min(SZ - 1, cz + R); z++) for (let x = Math.max(0, Math.floor(cx - R)); x <= Math.min(SX - 1, cx + R); x++) { const d = Math.max(0, Math.hypot(x + .5 - cx, z + .5 - cz) - r0), v = 255 * (1 - amt * Math.exp(-d / fall)), i = x + z * SX; if (v < A[i]) A[i] = v; } };
      for (const h of M.homes) dark(h.x, h.z, 5.1, 5, .6, 1.3); for (const t of treeCanopies) if (!t.felled) dark(t.x, t.z, .4, 3.4, .42, .9); const T = typeof DRAGON_TREE !== 'undefined' && DRAGON_TREE.inst; if (T) dark(T.x, T.z, 1.9, 5, .6, 1.3); }
    return M.open[x + z * SX];
  }
  /* a home's light is its fire: in the flame itself where the room is a real one (055zzzzzzh), so what it lights and what stands in its way are true; in a ruin or before the room is made, a step toward the door */
  const HT = [0, 0, 0, 0], hearth = h => { const R = HH.rooms16; if (!R || !R.on || R.err) return null; for (const m of R.M.values()) if (m.ok && m.hearth && m.cx === h.x && m.cz === h.z) { HT[0] = m.hearth[0]; HT[1] = h.g + 1.012 + .62; HT[2] = m.hearth[2]; HT[3] = m.lit; return HT; } return null; };
  function sources(src) {
    for (const h of homes()) { if (h.open) continue; const q = hearth(h); let got = null; for (const L of src) if (Math.hypot(L.x - h.x, L.z - h.z) < 5.3 && Math.abs(L.y - h.g - 1.5) < 2.5) { got = L; break; }
      if (q && !q[3]) { if (got) got.i = 1e-4; continue; }   /* the hearth is out: no light comes from it */
      if (!got) { if (!q) continue; src.push(got = { x: 0, y: 0, z: 0, r: 0, c: [1, .55, .24], i: .1, ph: h.x * 3.1 }); }   /* burning, whoever is out or asleep */
      got.x = q ? q[0] : h.x; got.z = q ? q[2] : h.z + 1.6; got.y = q ? q[1] : h.g + 1.75; got.r = 11.5; got.i = q ? .72 + got.i : got.i * 2.6; }   /* got.i comes in as .6 for a house awake, .17 for one asleep, its fire banked */
    return src; }
  /* the wall each light has to pass */
  function walls(PL, PH, n) { const H = homes(); for (let i = 0; i < n; i++) { const o = i * 4; PH[o + 2] = 0; let b = null, bd = PL[o + 3] + RW; for (const h of H) { if (h.open) continue; const d = Math.hypot(PL[o] - h.x, PL[o + 2] - h.z); if (d < bd) { bd = d; b = h; } } if (b) { PH[o] = b.x; PH[o + 1] = b.z; PH[o + 2] = RW; PH[o + 3] = b.g; } } }
  return { casters, open, sources, walls, homes };
})();
{ const old = l116Casters; l116Casters = function (cx, cz) { const r = old.apply(this, arguments); try { HH.light16.casters(cx, cz); } catch (e) { VLIGHT16.err = e && e.message; } return r; }; }
window.VLIGHT16 = VLIGHT16;
/* ===================== [VILLAGE LIGHT 16] END ===================== */
