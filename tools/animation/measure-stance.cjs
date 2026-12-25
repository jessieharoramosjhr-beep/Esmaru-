#!/usr/bin/env node
/* How far the two lead bodies and their clothes reach, by height, for 055zzzzzz3-standing.js (HH.stand16).
   Everyone else is measured in the game when their body is built; Lisuna and Don Álvaro are drawn from their own files, whose points the
   page does not keep, so their outlines are worked out here once. Run after either model or its clothes change:
     node tools/animation/measure-stance.cjs        prints the table that goes into the module (whole millimetres, a row every 4 cm). */
'use strict';
const fs = require('fs'), path = require('path'), G = path.join(__dirname, '../../game/characters/');
const BH = .02, NB = 100, body = b => b === 0 || b === 1 || b === 11 || b === 12 || b >= 7 && b <= 10, head = b => b === 2 || b >= 13 && b <= 15;
function lisuna() {
  const j = JSON.parse(fs.readFileSync(G + 'lisuna/lead.json')), b = fs.readFileSync(G + 'lisuna/lead.bin'), c = fs.readFileSync(G + 'lisuna/clothes.bin'), ci = fs.readFileSync(G + 'lisuna/clothes.idx');
  const read = (buf, at, n, st, jo, wo) => { const dv = new DataView(buf.buffer, buf.byteOffset), P = [], J = []; for (let i = 0; i < n; i++) { const p = at + i * st; P.push([0, 4, 8].map(k => dv.getFloat32(p + k, true))); let m = 0, bi = 0; for (let k = 0; k < 4; k++) if (buf[p + wo + k] > m) { m = buf[p + wo + k]; bi = buf[p + jo + k]; } J.push(bi); } return { P, J }; };
  const idx = (buf, at, len) => { const dv = new DataView(buf.buffer, buf.byteOffset), I = []; for (let i = 0; i < len / 2; i++) I.push(dv.getUint16(at + i * 2, true)); return I; };
  const s = j.blocks.skin, si = j.blocks.skinI; return { H: j.dims.H, meshes: [{ ...read(b, s[0], s[1] / 48, 48, 20, 24), I: idx(b, si[0], si[1]) }, { ...read(c, 0, c.length / 32, 32, 24, 28), I: idx(ci, 0, ci.length) }] };
}
function alvaro() {
  const j = JSON.parse(fs.readFileSync(G + 'don-alvaro/model.json')), O = j.origins, read = (f, st) => { const b = fs.readFileSync(G + 'don-alvaro/' + f), F = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = F.length / st, P = [], J = []; for (let i = 0; i < n; i++) { const o = i * st, b0 = Math.round(F[o + 17]); let m = 0, bi = b0; for (let k = 0; k < 4; k++) if (F[o + 21 + k] > m) { m = F[o + 21 + k]; bi = Math.round(F[o + 17 + k]); } P.push([0, 1, 2].map(k => F[o + k] + O[b0][k])); J.push(bi); } return { P, J, I: P.map((_, i) => i) }; };
  return { H: j.dims.H, meshes: [read('mesh.bin', 25), read('outfit.bin', 26)] };
}
function measure(m) {
  const A = { W0: [], W1: [], W2: [], F: [], F2: [], B: [], HF: [] }; for (const k in A) A[k] = new Float32Array(NB);
  const up = (k, b, v) => { if (v > A[k][b]) A[k][b] = v; }, put = (x, y, z, hd) => { const b = Math.floor(y / BH), ax = Math.abs(x); if (b < 0 || b >= NB) return; if (hd) { if (ax < .035) up('HF', b, -z); return; } up(z < -.06 ? 'W0' : z < .05 ? 'W1' : 'W2', b, ax); if (ax < .07) { up('F', b, -z); up('B', b, z); } else if (ax < .19) up('F2', b, -z); };
  for (const { P, J, I } of m.meshes) for (let i = 0; i + 2 < I.length; i += 3) { const t = [I[i], I[i + 1], I[i + 2]], hd = t.every(v => head(J[v])); if (!hd && !t.every(v => body(J[v]))) continue; for (let k = 0; k < 3; k++) { const a = P[t[k]], b = P[t[(k + 1) % 3]], n = Math.max(2, Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / .008)); for (let q = 0; q < n; q++) { const u = q / n; put(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, hd); } } }
  const out = {}; for (const k in A) { const r = []; for (let b = 0; b < NB; b += 2) r.push(Math.round(Math.max(A[k][b], A[k][b + 1]) * 1000)); while (r.length && !r[r.length - 1]) r.pop(); out[k] = r; } return out;
}
for (const [n, m] of [['lisuna', lisuna()], ['alvaro', alvaro()]]) { const o = measure(m); console.log(`    ${n}: { ` + Object.keys(o).map(k => `${k}: [${o[k].join(',')}]`).join(', ') + ' },'); }
