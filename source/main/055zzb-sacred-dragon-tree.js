/* The sacred dragon tree wears Jessie's supplied scan (15 Dec 2026: "Replace the sacred dragon tree with this model", with a
   photo of the Drago Milenario for its colours). tools/dragon-tree/export_tree.mjs turns the 570k-triangle scan into two
   levels with colour on every vertex (game/flora/dragon-tree.bin + .json):
     near: 68k triangles on 55k vertices, drawn indexed (16-bit) by the instanced tree pass (012 ib82Flush)
     far:  3.6k triangles, beyond 75 m and as the shadow caster (031 l116Mesh), like the old light mesh
   They replace the procedural 'dragold82' and 'dragold82L' meshes, so the tree keeps its place, its size (13 units, set
   at 1.45), its sway, shadow, haunting, its cutting and every story beat. Its rosette tips carry the offerings (013 LOOK831).
   Until the file arrives, or if it cannot load, the procedural tree stands as before. Debug: window.DRAGON_TREE
   30 Dec 2026: Jessie found it looked bad up close, and the tree is now built by 055zzzzzzzzc. The scan is loaded only with ?oldtree=scan. What this module
   still does for the new tree: it notes how the tree is really drawn (DRAGON_TREE.inst), which the strips, the light and the collision read. */
const DRAGON_TREE = (() => {
  const api = { ready: false, error: null, meta: null, near: 0, far: 0 };
  const base = 'flora/dragon-tree';
  function decode(ab, L) {
    const P = new Int16Array(ab, L.pos, L.verts * 3), N = new Int8Array(ab, L.nor, L.verts * 3), C = new Uint8Array(ab, L.col, L.verts * 3), I = new Uint16Array(ab, L.idx, L.tris * 3);
    const V = new Float32Array(L.verts * 9);
    for (let i = 0; i < L.verts; i++) for (let k = 0; k < 3; k++) {
      V[i * 9 + k] = L.min[k] + (P[i * 3 + k] / 32767 + 1) / 2 * (L.max[k] - L.min[k]);
      V[i * 9 + 3 + k] = N[i * 3 + k] / 127; V[i * 9 + 6 + k] = C[i * 3 + k] / 255;
    }
    return { V, I };
  }
  function upload(m) {
    if (m.buf) try { gl.deleteBuffer(m.buf); } catch (_) {}
    if (m.ibuf) try { gl.deleteBuffer(m.ibuf); } catch (_) {}
    m.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferData(gl.ARRAY_BUFFER, m.V, gl.STATIC_DRAW);
    if (m.I) { const was = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING); m.ibuf = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.I, gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, was); m.n = m.I.length; }
    else { m.ibuf = null; m.n = m.V.length / 9; }
  }
  function install(meta, ab) {
    const near = decode(ab, meta.levels.near), far = decode(ab, meta.levels.far);
    // the far level drawn as a plain list of triangles, as the shadow pass and the light-mesh path expect
    const FV = new Float32Array(far.I.length * 9); for (let i = 0; i < far.I.length; i++) FV.set(far.V.subarray(far.I[i] * 9, far.I[i] * 9 + 9), i * 9);
    const M = IB82.M, a = M.dragold82, b = M.dragold82L; if (!a || !b) throw Error('no dragold82 mesh to replace');
    Object.assign(a, { V: near.V, I: near.I, scan1500: true }); upload(a);
    Object.assign(b, { V: FV, I: null, scan1500: true }); upload(b);
    if (typeof LOOK831 !== 'undefined') { LOOK831.tips = meta.tips.map(t => t.slice()); LOOK831.tipsLow = LOOK831.tipsHigh = null; }
    api.near = near.I.length / 3; api.far = FV.length / 27; api.meta = meta; api.ready = true;
  }
  api.loading = (async () => {
    if (!/[?&]oldtree=scan/.test(location.search)) { api.off = true; return; }
    try {
      const [meta, ab] = await Promise.all([fetch(base + '.json').then(r => { if (!r.ok) throw Error('dragon-tree.json ' + r.status); return r.json(); }),
        fetch(base + '.bin').then(r => { if (!r.ok) throw Error('dragon-tree.bin ' + r.status); return r.arrayBuffer(); })]);
      if (ab.byteLength < meta.bytes) throw Error('dragon-tree.bin is short');
      for (let i = 0; i < 200 && (typeof gl === 'undefined' || !gl || typeof IB82 === 'undefined' || !IB82.M.dragold82); i++) await new Promise(r => setTimeout(r, 100));
      install(meta, ab);
    } catch (e) { api.error = e.message; console.error('Dragon tree:', e); }
  })();
  /* the scan's meshes are never rebuilt from the procedural recipe */
  { const old = ib82Mesh; ib82Mesh = function (name) { const m = IB82.M[name]; if (m && m.scan1500) { if (!m.buf) upload(m); return m; } return old.apply(this, arguments); }; }
  /* the shadow pass draws plain triangle lists: the indexed near tree casts with its far level */
  { const old = l116Mesh; l116Mesh = function (name) { if (name === 'dragold82' && IB82.M.dragold82?.ibuf) name = 'dragold82L'; return old.call(this, name); }; }
  /* the offerings hang from the tree as it is actually drawn: other blocks reshape its instance (scale per axis, turn) */
  { const old = ib82Add; ib82Add = function (name, x, y, z, yaw, sx, sy, sz) { if (name === 'dragold82' || name === 'dragold82M' || name === 'dragold82L') { const t = api.inst || (api.inst = {}); t.x = x; t.y = y; t.z = z; t.yaw = yaw; t.sx = sx; t.sy = sy; t.sz = sz; t.at = performance.now(); } return old.apply(this, arguments); }; }
  window.DRAGON_TREE = api;
  return api;
})();
