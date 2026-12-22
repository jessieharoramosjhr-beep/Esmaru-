/* The shepherd's pole, made with Meshy on 22 Dec 2026 (Jessie: "Yes, make the shepherd's pole"). Text prompt and texture
   prompt are in docs/CRAFTING.md ("The model"); the source is source/models/craft/shepherd-pole.glb (about 114k triangles
   and a 2048 px colour map). Two poles from it (Jessie: "Keep both models. Have the silver end be for after they meet
   the Castellans and start trading with them"):
     shepherd-pole-iron: the tip as Meshy made it, silver-grey: iron, had by trade once the Castilians come [G];
     shepherd-pole-horn: the same pole with the tip coloured as goat horn and a rawhide binding: the Keilan pole [S].
   Each is written as game/models/craft/<name>.bin + .json in the dragon tree's packed form
   (Int16 positions between min and max, Int8 normals, Uint8 colours, Uint16 indices; see 055zzb), so the game draws
   it the way it draws everything else: colour on every vertex, no texture.
   How: sample the colour map (lightly blurred, so a vertex carries the colour of the wood around it, not one texel)
   at every vertex; merge the vertices that share a position (UV seams), averaging their colour; lay the pole along +z
   with the horn point at z = 0 and the butt at z = LENGTH; simplify twice with meshoptimizer (near and far); smooth
   the normals again on the result.
   Research: docs/CRAFTING.md: pointed poles 2.5 to 3 m long, some with a goat-horn tip (regaton), no metal [S].
   Run (needs @gltf-transform/core, meshoptimizer and sharp; MODS = a folder holding node_modules):
     MODS=/path/with/node_modules node tools/craft/export_pole.mjs */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../..');
const req = createRequire(path.join(process.env.MODS || process.cwd(), 'x.js')), imp = m => import(pathToFileURL(req.resolve(m)).href);
const { NodeIO } = await imp('@gltf-transform/core'), { MeshoptSimplifier: S } = await imp('meshoptimizer'), sharp = (await imp('sharp')).default;
await S.ready;
const SRC = process.argv[2] || path.join(repo, 'source/models/craft/shepherd-pole.glb'), OUT = path.join(repo, 'game/models/craft/');
const LENGTH = 2.8;                     // metres: the museum's poles run 2.5 to 3 m [S]
const NEAR_TRIS = 1400, FAR_TRIS = 160;  // near: in a hand or on the ground close by; far: beyond 25 m

const doc = await new NodeIO().read(SRC), prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const P0 = prim.getAttribute('POSITION').getArray(), UV = prim.getAttribute('TEXCOORD_0').getArray(), I0 = prim.getIndices().getArray();
const tex = prim.getMaterial().getBaseColorTexture().getImage();
const { data: px, info } = await sharp(Buffer.from(tex)).blur(3).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const TW = info.width, TH = info.height;
const sample = (u, v) => {          // bilinear, glTF UV (v down)
  const x = Math.min(TW - 1.001, Math.max(0, u * TW - .5)), y = Math.min(TH - 1.001, Math.max(0, v * TH - .5)), x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, o = [0, 0, 0];
  for (const [dx, dy, w] of [[0, 0, (1 - fx) * (1 - fy)], [1, 0, fx * (1 - fy)], [0, 1, (1 - fx) * fy], [1, 1, fx * fy]]) { const i = ((y0 + dy) * TW + x0 + dx) * 3; for (let k = 0; k < 3; k++) o[k] += px[i + k] * w; }
  return o;
};
/* --- merge vertices that share a position (the colour map's seams), averaging their colours --- */
const n0 = P0.length / 3, key = new Map(), remap = new Uint32Array(n0), acc = [];
for (let i = 0; i < n0; i++) {
  const k = Math.round(P0[i * 3] * 1e5) + ',' + Math.round(P0[i * 3 + 1] * 1e5) + ',' + Math.round(P0[i * 3 + 2] * 1e5);
  let j = key.get(k); if (j === undefined) { j = acc.length; key.set(k, j); acc.push({ p: [P0[i * 3], P0[i * 3 + 1], P0[i * 3 + 2]], c: [0, 0, 0], n: 0 }); }
  const c = sample(UV[i * 2], UV[i * 2 + 1]); for (let q = 0; q < 3; q++) acc[j].c[q] += c[q]; acc[j].n++; remap[i] = j;
}
const NV = acc.length, idx = new Uint32Array(I0.length); for (let i = 0; i < I0.length; i++) idx[i] = remap[I0[i]];
/* --- lay it along +z: the long axis by principal component, the horn point at z = 0 --- */
const mean = [0, 0, 0]; for (const a of acc) for (let k = 0; k < 3; k++) mean[k] += a.p[k] / NV;
const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (const a of acc) for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) C[r][c] += (a.p[r] - mean[r]) * (a.p[c] - mean[c]);
let ax = [1, 1, 1]; for (let it = 0; it < 60; it++) { const v = [0, 1, 2].map(r => C[r][0] * ax[0] + C[r][1] * ax[1] + C[r][2] * ax[2]), l = Math.hypot(...v); ax = v.map(x => x / l); }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
let t0 = 1e9, t1 = -1e9; for (const a of acc) { const t = dot([a.p[0] - mean[0], a.p[1] - mean[1], a.p[2] - mean[2]], ax); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
const radAt = (lo, hi) => { let s = 0, n = 0; for (const a of acc) { const d = [a.p[0] - mean[0], a.p[1] - mean[1], a.p[2] - mean[2]], t = dot(d, ax); if (t >= lo && t <= hi) { s += Math.hypot(d[0] - ax[0] * t, d[1] - ax[1] * t, d[2] - ax[2] * t); n++; } } return n ? s / n : 0; };
const L0 = t1 - t0, rLo = radAt(t0, t0 + L0 * .04), rHi = radAt(t1 - L0 * .04, t1);
if (rHi < rLo) { ax = ax.map(x => -x); [t0, t1] = [-t1, -t0]; }   // the pointed (thinner) end is the horn: put it at t0
const u = Math.abs(ax[0]) < .9 ? [1, 0, 0] : [0, 1, 0], e1 = (() => { const c = cross(ax, u), l = Math.hypot(...c); return c.map(x => x / l); })(), e2 = cross(ax, e1);
const sc = LENGTH / L0, pos = new Float32Array(NV * 3), col = new Float32Array(NV * 3);
acc.forEach((a, i) => {
  const d = [a.p[0] - mean[0], a.p[1] - mean[1], a.p[2] - mean[2]];
  pos[i * 3] = dot(d, e1) * sc; pos[i * 3 + 1] = dot(d, e2) * sc; pos[i * 3 + 2] = (dot(d, ax) - t0) * sc;
  for (let k = 0; k < 3; k++) col[i * 3 + k] = a.c[k] / a.n / 255;
});
/* --- simplify (near, far), keep only the vertices used, smooth normals --- */
function level(target) {
  const [ix] = S.simplify(idx, pos, 3, target * 3, 0.02, ['LockBorder']);
  const used = new Int32Array(NV).fill(-1), P = [], src = [], I = new Uint16Array(ix.length);
  for (let i = 0; i < ix.length; i++) { let j = used[ix[i]]; if (j < 0) { j = used[ix[i]] = P.length / 3; P.push(pos[ix[i] * 3], pos[ix[i] * 3 + 1], pos[ix[i] * 3 + 2]); src.push(ix[i]); } I[i] = j; }
  const nv = P.length / 3, N = new Float32Array(nv * 3);
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t], I[t + 1], I[t + 2]], A = [P[a * 3], P[a * 3 + 1], P[a * 3 + 2]], B = [P[b * 3], P[b * 3 + 1], P[b * 3 + 2]], Cv = [P[c * 3], P[c * 3 + 1], P[c * 3 + 2]];
    const n = cross([B[0] - A[0], B[1] - A[1], B[2] - A[2]], [Cv[0] - A[0], Cv[1] - A[1], Cv[2] - A[2]]); for (const v of [a, b, c]) for (let k = 0; k < 3; k++) N[v * 3 + k] += n[k];
  }
  for (let v = 0; v < nv; v++) { const l = Math.hypot(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]) || 1; for (let k = 0; k < 3; k++) N[v * 3 + k] /= l; }
  return { P: new Float32Array(P), N, src, I, verts: nv, tris: I.length / 3 };
}
const near = level(NEAR_TRIS), far = level(FAR_TRIS);
/* --- the tip: grey vertices near z = 0 (Meshy's tip is grey; the wood is warm). Its length is where they stop. --- */
const grey = i => { const r = col[i * 3], g = col[i * 3 + 1], b = col[i * 3 + 2], mx = Math.max(r, g, b); return mx > 0 && (mx - Math.min(r, g, b)) / mx < .13; };   // the wood is saturated (~.45), the tip and its socket are not
const lumOf = i => col[i * 3] * .3 + col[i * 3 + 1] * .59 + col[i * 3 + 2] * .11;
let hornLen = 0; for (let i = 0; i < NV; i++) if (pos[i * 3 + 2] < LENGTH * .12 && grey(i)) hornLen = Math.max(hornLen, pos[i * 3 + 2]);
/* Goat horn: grey-brown with paler streaks, darkest at the point; the band where it meets the wood is rawhide cord,
   dark brown. The shading of Meshy's map is kept (its light and dark become the horn's), only the colour changes. */
const horn = new Float32Array(col);
for (let i = 0; i < NV; i++) {
  const z = pos[i * 3 + 2], r = col[i * 3], b = col[i * 3 + 2], sat = (r - b) / Math.max(1e-3, r);
  // the socket's edge, where Meshy blends grey into the wood (saturation up to about .2), is binding too
  if (z > hornLen + .005 || !(grey(i) || z > .14 && sat < .2 && lumOf(i) > .5)) continue;
  // Meshy's tip is mid grey (about .45) and its socket, where it meets the wood, pale (about .75): the socket becomes the binding
  const lum = lumOf(i), out = [0, 0, 0];
  if (lum > .58) { const k = .8 + .3 * (lum - .58) / .2; out[0] = .32 * k; out[1] = .22 * k; out[2] = .14 * k; }   // rawhide binding
  else {
    const toPoint = Math.min(1, z / .15), t = Math.min(1, Math.max(0, (lum - .3) * 2.6 * (.45 + .55 * toPoint)));
    const dark = [.15, .12, .095], light = [.58, .5, .39]; for (let k = 0; k < 3; k++) out[k] = dark[k] + (light[k] - dark[k]) * t;
  }
  horn.set(out, i * 3);
}
/* --- pack like the dragon tree: one .bin, offsets in the .json --- */
function write(name, colours, note) {
  const parts = [], meta = { source: 'Meshy text-to-3d, 22 Dec 2026 (preview 01a29e9e, refine 01a29ea0); tools/craft/export_pole.mjs', tip: note, length: LENGTH, axis: '+z, tip point at z = 0, butt at z = length', levels: {} };
  let off = 0; const push = a => { const pad = (4 - (off % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); off += pad; } const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); parts.push(b); const at = off; off += b.length; return at; };
  for (const [lv, L] of [['near', near], ['far', far]]) {
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < L.P.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], L.P[i + k]); mx[k] = Math.max(mx[k], L.P[i + k]); }
    const Q = new Int16Array(L.P.length), Nn = new Int8Array(L.P.length), Cq = new Uint8Array(L.P.length);
    for (let i = 0; i < L.P.length; i++) { const k = i % 3; Q[i] = Math.round(((L.P[i] - mn[k]) / ((mx[k] - mn[k]) || 1) * 2 - 1) * 32767); Nn[i] = Math.round(L.N[i] * 127); Cq[i] = Math.round(Math.min(1, colours[L.src[(i / 3) | 0] * 3 + k]) * 255); }
    meta.levels[lv] = { verts: L.verts, tris: L.tris, min: mn.map(x => +x.toFixed(5)), max: mx.map(x => +x.toFixed(5)), pos: push(Q), nor: push(Nn), col: push(Cq), idx: push(L.I) };
  }
  let r = 0; for (let i = 0; i < near.P.length; i += 3) if (near.P[i + 2] > LENGTH * .3 && near.P[i + 2] < LENGTH * .7) r = Math.max(r, Math.hypot(near.P[i], near.P[i + 1]));
  meta.radius = +r.toFixed(4); meta.tipLength = +hornLen.toFixed(3);
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(OUT + name + '.bin', Buffer.concat(parts)); fs.writeFileSync(OUT + name + '.json', JSON.stringify(meta, null, 1));
  return off;
}
const bi = write('shepherd-pole-iron', col, 'iron, silver-grey: had by trade once the Castilians come [G]');
const bh = write('shepherd-pole-horn', horn, 'goat horn with a rawhide binding: the Keilan pole [S]');
console.log(JSON.stringify({ srcVerts: n0, merged: NV, near: [near.verts, near.tris], far: [far.verts, far.tris], tipLength: +hornLen.toFixed(3), bytes: [bi, bh], ends: [rLo, rHi].map(x => +(x * sc).toFixed(4)) }));
