/* The sacred dragon tree from Jessie's supplied scan (source/flora/dragon-tree/Dragon_Tree.glb, about 570k triangles, a normal
   map and no colour). Writes game/flora/dragon-tree.bin + .json, drawn by source/main/055zzb-sacred-dragon-tree.js as the
   'dragold82' mesh: near (indexed, 16-bit) and far (the light one, also the shadow caster).
   How: drop UVs and weld; split the crown (the top shell of rosettes, by a height field seen from above) from the wood;
   the trunk and its limbs (one connected piece) keep their shape (topology-preserving simplification), the small twig
   pieces and the crown are simplified loosely (meshoptimizer "sloppy"); colours are baked per vertex from the reference
   photo of the Drago Milenario: pale silver-grey fibrous bark with dark vertical grooves, earthier roots, blue-green
   rosettes with sunlit yellow-green tops and a skirt of dry brown leaves beneath.
   Run (needs @gltf-transform/core, @gltf-transform/functions and meshoptimizer; MODS = a folder holding node_modules):
     MODS=/path/with/node_modules node tools/dragon-tree/export_tree.mjs */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url)), repo = path.resolve(here, '../..');
const req = createRequire(path.join(process.env.MODS || process.cwd(), 'x.js')), imp = m => import(pathToFileURL(req.resolve(m)).href);
const { NodeIO } = await imp('@gltf-transform/core'), { weld, join, flatten, dedup } = await imp('@gltf-transform/functions'), { MeshoptSimplifier: S } = await imp('meshoptimizer');
await S.ready;
const SRC = process.argv[2] || path.join(repo, 'source/flora/dragon-tree/Dragon_Tree.glb'), OUT = path.join(repo, 'game/flora/dragon-tree');
const HEIGHT = 13;          // the procedural old tree's height in mesh units (036 ib82Def dragold82, H: 13; instanced at 1.45)
const SINK = .35;           // roots go a little below the ground so they never float on a slope
const io = new NodeIO(), doc = await io.read(SRC);
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) p.setAttribute('TEXCOORD_0', null);
for (const t of doc.getRoot().listTextures()) t.dispose();
await doc.transform(flatten(), join(), weld({ tolerance: 0.0001 }), dedup());
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const pos0 = prim.getAttribute('POSITION').getArray(), nor = prim.getAttribute('NORMAL').getArray(), idx = prim.getIndices().getArray();
/* --- place it: trunk base at the origin, up is +y, scaled to HEIGHT --- */
let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos0.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], pos0[i + k]); mx[k] = Math.max(mx[k], pos0[i + k]); }
const H0 = mx[1] - mn[1], sc = HEIGHT / H0; let bx = 0, bz = 0, bn = 0;
for (let i = 0; i < pos0.length; i += 3) if (pos0[i + 1] < mn[1] + H0 * .18) { bx += pos0[i]; bz += pos0[i + 2]; bn++; } bx /= bn; bz /= bn;
const pos = new Float32Array(pos0.length); for (let i = 0; i < pos0.length; i += 3) { pos[i] = (pos0[i] - bx) * sc; pos[i + 1] = (pos0[i + 1] - mn[1]) * sc - SINK; pos[i + 2] = (pos0[i + 2] - bz) * sc; }
const H = HEIGHT; let rx = 0; for (let i = 0; i < pos.length; i += 3) rx = Math.max(rx, Math.hypot(pos[i], pos[i + 2]));
console.log('scan', idx.length / 3, 'triangles,', pos.length / 3, 'vertices; height', H, 'crown radius', rx.toFixed(2));
/* --- the crown: the top shell seen from above --- */
let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < pos.length; i += 3) { x0 = Math.min(x0, pos[i]); x1 = Math.max(x1, pos[i]); z0 = Math.min(z0, pos[i + 2]); z1 = Math.max(z1, pos[i + 2]); }
const G = 56, cell = (x, z) => Math.min(G - 1, Math.floor((x - x0) / (x1 - x0) * G)) * G + Math.min(G - 1, Math.floor((z - z0) / (z1 - z0) * G));
const top0 = new Float32Array(G * G).fill(-1e9); for (let i = 0; i < pos.length; i += 3) { const c = cell(pos[i], pos[i + 2]); top0[c] = Math.max(top0[c], pos[i + 1]); }
const top = top0.slice(); for (let a = 0; a < G; a++) for (let b = 0; b < G; b++) { let m = top0[a * G + b]; for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const u = a + da, v = b + db; if (u >= 0 && v >= 0 && u < G && v < G) m = Math.max(m, top0[u * G + v] - .03 * H); } top[a * G + b] = m; }
const crownBase = .52 * H - SINK, DEPTH = .16 * H, wood = [], crown = [];
for (let t = 0; t < idx.length; t += 3) { const a = idx[t], b = idx[t + 1], c = idx[t + 2], y = (pos[a * 3 + 1] + pos[b * 3 + 1] + pos[c * 3 + 1]) / 3, x = (pos[a * 3] + pos[b * 3] + pos[c * 3]) / 3, z = (pos[a * 3 + 2] + pos[b * 3 + 2] + pos[c * 3 + 2]) / 3;
  (y > crownBase && y > top[cell(x, z)] - DEPTH ? crown : wood).push(a, b, c); }
/* --- the wood in connected pieces: the trunk keeps its shape, the twigs are simplified loosely --- */
const par = new Int32Array(pos.length / 3).map((_, i) => i), f = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
for (let t = 0; t < wood.length; t += 3) { const a = f(wood[t]), b = f(wood[t + 1]), c = f(wood[t + 2]); par[b] = a; par[f(c)] = a; }
const size = new Map(); for (let t = 0; t < wood.length; t += 3) { const r = f(wood[t]); size.set(r, (size.get(r) || 0) + 1); }
const BIG = [], SMALL = []; for (let t = 0; t < wood.length; t += 3) (size.get(f(wood[t])) >= 1500 ? BIG : SMALL).push(wood[t], wood[t + 1], wood[t + 2]);
const U = a => Uint32Array.from(a), sloppy = (a, n) => S.simplifySloppy(U(a), pos, 3, null, Math.min(a.length, n * 3), 1)[0];
function level(name, trunkT, twigT, crownT, trunkSloppy) {
  const t = trunkSloppy ? sloppy(BIG, trunkT) : S.simplify(U(BIG), pos, 3, trunkT * 3, .2, [])[0], w = sloppy(SMALL, twigT), c = sloppy(crown, crownT);
  console.log(name, 'trunk', BIG.length / 3, '->', t.length / 3, '| twigs', SMALL.length / 3, '->', w.length / 3, '| crown', crown.length / 3, '->', c.length / 3);
  return { wood: [...t, ...w], crown: [...c] };
}
const near = level('near', 14000, 6000, 17000, false), far = level('far', 2600, 500, 2400, true);
/* --- colour (the reference photo) --- */
const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const sm = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t;
function vnoise(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = sm(x - X), v = sm(y - Y), w = sm(z - Z);
  const c = (i, j, k) => hash(X + i, Y + j, Z + k); return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w); }
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], cl = t => Math.max(0, Math.min(1, t));
function barkCol(v) {
  const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], ny = nor[v * 3 + 1], h = cl(y / H), ang = Math.atan2(z, x), r = Math.hypot(x, z);
  // fibres run along the trunk: fine in angle, long in height (they twist a little as they rise)
  const fib = vnoise(ang * 9 + y * .18, y * .35, r * .4), fine = vnoise(ang * 26 + y * .5, y * 1.4, 3.1);
  let c = mix([.78, .75, .68], [.66, .63, .57], vnoise(x * .4, y * .25, z * .4));          // pale silver-grey
  c = mix(c, [.30, .27, .23], cl((.42 - fib) * 3.2) * .85);                                  // the dark grooves
  c = mix(c, mul(c, .82), cl((.5 - fine) * 2) * .5);
  c = mix(c, [.47, .40, .32], cl((.16 - h) / .16) * .55);                                    // the roots: earth and moss
  if (h < .07) c = mix(c, [.36, .33, .22], vnoise(x * 1.3, 0, z * 1.3) * .5);
  c = mix(c, [.50, .43, .36], cl((h - .5) / .25) * .5);                                      // limbs: warmer grey-brown
  if (h > .55) c = mul(c, .78 + .22 * cl(1 - (top[cell(x, z)] - y) / (.3 * H)));            // shade under the umbrella
  if (ny < -.3) c = mul(c, .82);
  return c;
}
function leafCol(v) {
  const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], ny = nor[v * 3 + 1], below = cl((top[cell(x, z)] - y) / DEPTH);
  let c = mix([.40, .58, .42], [.50, .66, .46], vnoise(x * .9, y * .9, z * .9));             // blue-green blades
  c = mix(c, [.70, .78, .42], cl(ny) * cl(1 - below * 1.6) * .75);                           // sunlit yellow-green tops
  if (vnoise(x * 2.6, y * 2.6, z * 2.6) > .72) c = mix(c, [.76, .80, .44], .4);              // young tufts
  c = mix(c, [.30, .42, .32], cl(-ny) * .5);                                                  // undersides
  c = mix(c, [.58, .47, .31], cl((below - .55) / .35) * .8);                                  // the dry brown skirt beneath
  return c;
}
/* --- write: each level indexed (16-bit), positions as int16 in a box, normals as int8, colours as bytes --- */
const parts = [], meta = { v: 1, height: H, sink: SINK, levels: {} };
let off = 0; const add = (name, typed) => { const b = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength); const pad = (4 - (off % 4)) % 4; if (pad) { parts.push(Buffer.alloc(pad)); off += pad; } parts.push(b); const o = off; off += b.length; return o; };
for (const [name, L] of [['near', near], ['far', far]]) {
  const map = new Map(), vs = [], I = [], leaf = [];
  for (const [arr, isLeaf] of [[L.wood, 0], [L.crown, 1]]) for (const v of arr) { const k = v * 2 + isLeaf; let j = map.get(k); if (j === undefined) { j = vs.length; map.set(k, j); vs.push(v); leaf.push(isLeaf); } I.push(j); }
  if (vs.length > 65535) throw Error(name + ': too many vertices for 16-bit indices: ' + vs.length);
  let b0 = [1e9, 1e9, 1e9], b1 = [-1e9, -1e9, -1e9]; for (const v of vs) for (let k = 0; k < 3; k++) { b0[k] = Math.min(b0[k], pos[v * 3 + k]); b1[k] = Math.max(b1[k], pos[v * 3 + k]); }
  const P = new Int16Array(vs.length * 3), N = new Int8Array(vs.length * 3), C = new Uint8Array(vs.length * 3);
  vs.forEach((v, j) => { for (let k = 0; k < 3; k++) { P[j * 3 + k] = Math.round(((pos[v * 3 + k] - b0[k]) / (b1[k] - b0[k]) * 2 - 1) * 32767); N[j * 3 + k] = Math.round(nor[v * 3 + k] * 127); }
    const c = leaf[j] ? leafCol(vs[j]) : barkCol(vs[j]); for (let k = 0; k < 3; k++) C[j * 3 + k] = Math.round(cl(c[k]) * 255); });
  meta.levels[name] = { verts: vs.length, tris: I.length / 3, min: b0, max: b1, pos: add(name + 'P', P), nor: add(name + 'N', N), col: add(name + 'C', C), idx: add(name + 'I', Uint16Array.from(I)) };
  console.log(name, vs.length, 'vertices,', I.length / 3, 'triangles');
}
/* rosette tips (offerings hang from them, 013 stripsDraw831): under the umbrella where the limbs meet the rosettes, so the
   red cloths hang below the crown as the simplified crown is drawn (from the top shell they poked out above it) */
const under = new Map(); for (const v of near.crown) { const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], r = Math.hypot(x, z); if (r < 2.2) continue;
  const k = Math.floor(x / 1.5) + ',' + Math.floor(z / 1.5), u = under.get(k); if (!u || y < u[1]) under.set(k, [x, y, z]); }
const tips = [...under.values()].map(([x, y, z]) => [+x.toFixed(2), +(y + .2).toFixed(2), +z.toFixed(2)]);
meta.tips = tips; meta.bytes = off;
fs.writeFileSync(OUT + '.bin', Buffer.concat(parts)); fs.writeFileSync(OUT + '.json', JSON.stringify(meta));
console.log('tips', tips.length, '; wrote', OUT + '.bin', (off / 1024).toFixed(0), 'KB');
