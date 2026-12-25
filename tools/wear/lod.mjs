// Lighter nets over the same points: folds and edges stay, flat places get fewer triangles. Both sides of a seam are kept together.
//   node tools/wear/lod.mjs <points.f32> <normals.f32> <triangles.u32> <out.u32> <near triangles> <far triangles> <normal weight, metres>      needs "meshoptimizer" (MIT); MESHOPT = its folder
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { MeshoptSimplifier: M } = await import(pathToFileURL((process.env.MESHOPT || 'node_modules/meshoptimizer') + '/meshopt_simplifier.js')); await M.ready;
const [p, n, i, out, near, far, w] = process.argv.slice(2), buf = f => { const b = readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const P = new Float32Array(buf(p)), N = new Float32Array(buf(n)), I = new Uint32Array(buf(i)), s = M.getScale(P, 3), k = +w / s, lists = [];
let R = I; for (const t of [+near, +far]) { const [q, e] = M.simplifyWithAttributes(R, P, 3, N, 3, [k, k, k], null, Math.min(R.length, t * 3), 1, []); R = q; lists.push(q); console.log('triangles', q.length / 3, 'largest error', (e * s * 1000).toFixed(1), 'mm'); }
writeFileSync(out, Buffer.concat([Buffer.from(new Uint32Array(lists.map(l => l.length)).buffer), ...lists.map(l => Buffer.from(l.buffer, l.byteOffset, l.byteLength))]));
