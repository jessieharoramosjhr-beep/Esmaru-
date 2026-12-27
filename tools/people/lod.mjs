// A lighter triangle list for the same points, for a face or body seen from a few metres off. Points are kept, so one buffer serves both.
//   node tools/people/lod.mjs <points.f32> <triangles.u32> <target triangles> <largest error, metres> <out.u32> [<lifted.f32>]
// lifted: for each point any number of other places it can stand in (three numbers each). The list then keeps the points that carry the form there too.
// Needs the "meshoptimizer" package (MIT); MESHOPT = the folder it was installed in.
import { readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const { MeshoptSimplifier: M } = await import(pathToFileURL((process.env.MESHOPT || 'node_modules/meshoptimizer') + '/meshopt_simplifier.js'));
await M.ready;
const [p, i, target, error, out, lifted] = process.argv.slice(2), buf = f => { const b = readFileSync(f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };
const P = new Float32Array(buf(p)), I = new Uint32Array(buf(i)), scale = M.getScale(P, 3);
const n = Math.min(I.length, target * 3), L = lifted && new Float32Array(buf(lifted)), k = L && L.length / (P.length / 3);
const [R, e] = L ? M.simplifyWithAttributes(I, P, 3, L, k, new Array(k).fill(.7 / scale), null, n, error / scale, ['LockBorder']) : M.simplify(I, P, 3, n, error / scale, ['LockBorder']);
writeFileSync(out, Buffer.from(R.buffer, R.byteOffset, R.byteLength));
console.log('triangles', I.length / 3, '->', R.length / 3, 'error', (e * scale * 1000).toFixed(2), 'mm');
