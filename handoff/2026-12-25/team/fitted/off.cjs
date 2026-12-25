/* offline bench: GARB16 in Node on a .bin body, drawn by a small software rasteriser */
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const S = '/tmp/claude-0/s/205418869059/scratchpad', R = '/home/user/Esmaru-/game/characters/people/';
global.window = {}; global.LEADSKIN16 = { glsl: '', ext: '', der: true }; const w32 = fs.readFileSync(S + '/wC2/source/main/032-cinema-v117-ships-sets-actors-acted-cutscenes-an.js', 'utf8'), grab = (a, b) => { const i = w32.indexOf(a); return w32.slice(i + a.length - 1, w32.indexOf(b, i) + 1); };
const COL = new Function('return ' + grab('const ISW117_C = {', '};'))(), LOOKS = (() => { const i = w32.indexOf('ISW117.looks = {'); let d = 0, j = i + 15; for (;; j++) { if (w32[j] === '{') d++; if (w32[j] === '}' && !--d) break; } return new Function('return ' + w32.slice(i + 15, j + 1))(); })();
const cc = k => Array.isArray(k) ? k : COL[k] || COL.tan; global.CLOTH16 = { glsl: '', kindOf: sp => ({ kind: 1, inside: 1, colA: cc(sp.c0).map(v => v * v), colB: cc(sp.c1).map(v => v * v), look: [1, 0, 0, .5] }) }; global.HH = { on() { } }; global.S_ = {};
const src = fs.readFileSync(S + '/wC2/source/main/055zzz7d-dress.js', 'utf8');
const D16 = new Function('LEADSKIN16', 'CLOTH16', 'HH', 'window', src + ';return GARB16;')(global.LEADSKIN16, global.CLOTH16, global.HH, global.window);
function body(slug) {
  const J = JSON.parse(fs.readFileSync(R + slug + '.json')), b = fs.readFileSync(R + slug + '.bin'), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), [o, l] = J.blocks.skin, n = l / 48, F = new Float32Array(ab, o, l / 4), U = new Uint8Array(ab, o, l), [io, il] = J.blocks.skinI, I = new Uint16Array(ab, io, il / 2);
  const at = new Int32Array(n).fill(-1), T = new Int32Array(J.n - J.head), P = [], JJ = [], W = []; let m = 0;
  for (let i = J.head; i < J.n; i++) { const v = I[i]; if (at[v] < 0) { at[v] = m++; P.push(F[v * 12], F[v * 12 + 1], F[v * 12 + 2]); for (let k = 0; k < 4; k++) { JJ.push(U[v * 48 + 20 + k]); W.push(U[v * 48 + 24 + k]); } } T[i - J.head] = at[v]; }
  const O = new Float32Array(78); J.origins.forEach((q, i) => { if (i < 26) O.set(q, i * 3); });
  const y1 = O[7] + .2; return { P: new Float32Array(P), J: new Uint8Array(JJ), W: new Uint8Array(W), T, n: m, O, K: (O[7] + .22) / 1.75, json: J };
}
function png(file, w, h, rgb) { const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; } const crc = b => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const ch = (t, d) => { const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); }; const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const ih = Buffer.alloc(13); ih.writeUInt32BE(w); ih.writeUInt32BE(h, 4); ih[8] = 8; ih[9] = 2; fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); }
/* meshes: [{P, stride, off, T, N (offset) , col:[r,g,b] or fn(i)}]; view {yaw, x, y, s (metres wide)} */
function scene(w, h) { const img = Buffer.alloc(w * h * 3, 90); return { w, h, img, z: null }; }
function draw(sc, meshes, v, x0, y0, w, h) {
  const zb = new Float32Array(w * h).fill(-1e9), c = Math.cos(v.yaw), s = Math.sin(v.yaw), k = w / v.s, pi = v.pitch || 0, cp = Math.cos(pi), sp = Math.sin(pi);
  for (const m of meshes) { const { P, st, T } = m; const no = m.no; const X = (i, o) => { const x = P[i * st], y = P[i * st + 1] - v.y, z = P[i * st + 2], a = x * c - z * s, b = -(x * s + z * c) * 1, yy = y * cp - b * sp, zz = b * cp + y * sp; o[0] = w / 2 + (-a + (v.x || 0)) * k; o[1] = h / 2 - yy * k; o[2] = zz; };
    const A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0];
    for (let t = 0; t < T.length; t += 3) { X(T[t], A); X(T[t + 1], B); X(T[t + 2], C); const ar = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); if (Math.abs(ar) < 1e-9) continue; const back = m.flip ? ar < 0 : ar > 0;
      const lx = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), hx = Math.min(w - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), ly = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), hy = Math.min(h - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
      for (let y = ly; y <= hy; y++) for (let x = lx; x <= hx; x++) { const w0 = ((B[0] - x) * (C[1] - y) - (B[1] - y) * (C[0] - x)) / ar, w1 = ((C[0] - x) * (A[1] - y) - (C[1] - y) * (A[0] - x)) / ar, w2 = 1 - w0 - w1; if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue; const z = w0 * A[2] + w1 * B[2] + w2 * C[2]; if (z <= zb[y * w + x]) continue; zb[y * w + x] = z;
        let nx, ny, nz; const a = T[t], b = T[t + 1], d = T[t + 2]; if (no != null) { nx = w0 * P[a * st + no] + w1 * P[b * st + no] + w2 * P[d * st + no]; ny = w0 * P[a * st + no + 1] + w1 * P[b * st + no + 1] + w2 * P[d * st + no + 1]; nz = w0 * P[a * st + no + 2] + w1 * P[b * st + no + 2] + w2 * P[d * st + no + 2]; } else { const ux = P[b * st] - P[a * st], uy = P[b * st + 1] - P[a * st + 1], uz = P[b * st + 2] - P[a * st + 2], vx = P[d * st] - P[a * st], vy = P[d * st + 1] - P[a * st + 1], vz = P[d * st + 2] - P[a * st + 2]; nx = uy * vz - uz * vy; ny = uz * vx - ux * vz; nz = ux * vy - uy * vx; }
        const l = Math.hypot(nx, ny, nz) || 1; let ax = nx * c - nz * s, bz = -(nx * s + nz * c); const lit = Math.max(0, (-ax * -.45 + ny * .6 + bz * .66) / l) * .75 + .25; const col = typeof m.col === 'function' ? m.col(a, b, d, w0, w1, w2, back) : back && m.back ? m.back : m.col; const p = ((y + y0) * sc.w + x + x0) * 3; for (let q = 0; q < 3; q++) { const nw = Math.max(0, Math.min(255, Math.pow(col[q] * lit, 1 / 1.6) * 255)); sc.img[p + q] = col.length > 3 ? sc.img[p + q] * (1 - col[3]) + 10 * col[3] : nw; } } } }
}
module.exports = { LOOKS, D16, body, png, scene, draw, S, src };
