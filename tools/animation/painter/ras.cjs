/* pictures of posed bodies without a browser: the real mesh, the real bones, a small z-buffer painter.
   const R = require('./ras.cjs')(G); R.shot({subject, view, box:[x0,x1,y0,y1], w}) -> {w,h,px}; R.sheet(name, rows) */
const fs = require('node:fs'), zlib = require('node:zlib'), path = require('node:path');
const OUT = process.env.OUT || path.join(require('node:os').tmpdir(), 'esmaru-painter');
function png(file, w, h, px) { const raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; for (let x = 0; x < w; x++) { const i = (y * w + x) * 3, o = y * (w * 3 + 1) + 1 + x * 3; raw[o] = px[i]; raw[o + 1] = px[i + 1]; raw[o + 2] = px[i + 2]; } }
  const crcT = png.t || (png.t = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; })), crc = b => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const ch = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'ascii'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 2; fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', hd), ch('IDAT', zlib.deflateSync(raw, { level: 6 })), ch('IEND', Buffer.alloc(0))])); }
module.exports = G => {
  G.ev(`window.__keep=new Map();window.__Dof=new Map();window.__bones=new Map();HH.on('buildHuman:filter',r=>{if(r&&r.v&&r.D&&r.stride===16)window.__keep.set(r.D,{v:r.v.slice?r.v.slice(0,r.n*16):Float32Array.from(r.v),n:r.n});return r},{id:'ras',owner:'lead',order:970000});
    {const old=rig97Write;rig97Write=function(base,L,D,dn,o,A){const r=old.apply(this,arguments);if(dn)window.__Dof.set(Number(dn.uid),D);return r}}`);
  /* person p of CharLab */
  function shot(o) {
    const s = o.subject, d = G.ev(`(()=>{const p=CHARLAB.people[${s}],D=window.__Dof.get(Number(p.dn.uid)),k=D&&window.__keep.get(D);return {B:p.B,yaw:p.yaw,x:p.B[12],y:p.y,z:p.B[14],px:p.x,pz:p.z,v:k&&k.v,n:k&&k.n,O:D&&rig97Origins(D)}})()`);
    if (!d.v) throw new Error('no mesh for subject ' + s); const box = o.box || [-.5, .5, 0, 1.75], w = o.w || 200, h = Math.round(w * (box[3] - box[2]) / (box[1] - box[0])), px = o.px || new Uint8Array(w * h * 3).fill(58), zb = new Float32Array(w * h).fill(1e9), V = d.v, B = d.B, k = 1 / .85;
    const va = { front: 0, side: -Math.PI / 2, right: Math.PI / 2, back: Math.PI, quarter: -.65, quarterR: .65, behindq: Math.PI - .6 }[o.view || 'front'] ?? Number(o.view), c = Math.cos(d.yaw), sn = Math.sin(d.yaw), cv = Math.cos(va), sv = Math.sin(va), n = d.n, P = new Float32Array(n * 4);
    const T = (b, x, y, z, out) => { const i = b * 16; out[0] = B[i] * x + B[i + 4] * y + B[i + 8] * z + B[i + 12]; out[1] = B[i + 1] * x + B[i + 5] * y + B[i + 9] * z + B[i + 13]; out[2] = B[i + 2] * x + B[i + 6] * y + B[i + 10] * z + B[i + 14]; }, a = [0, 0, 0], b = [0, 0, 0];
    for (let i = 0; i < n; i++) { const q = i * 16, b0 = Math.floor(V[q + 9] + .02), O = d.O[b0] || [0, 0, 0], b1 = Math.floor(V[q + 10] + .02), wt = V[q + 11]; T(b0, V[q], V[q + 1], V[q + 2], a); if (wt > .001 && d.O[b1] && b1 !== b0) { const Q = d.O[b1]; T(b1, V[q] + O[0] - Q[0], V[q + 1] + O[1] - Q[1], V[q + 2] + O[2] - Q[2], b); for (let j = 0; j < 3; j++) a[j] += (b[j] - a[j]) * wt; }
      const X = a[0] - d.x, Y = (a[1] - d.y) * k, Z = a[2] - d.z, bx = (X * c - Z * sn) * k / .93, bz = (X * sn + Z * c) * k / .93;   /* body space: face to -z */
      const vx = bx * cv + bz * sv, vz = -bx * sv + bz * cv; P[i * 4] = vx; P[i * 4 + 1] = Y; P[i * 4 + 2] = vz; }
    const sx = w / (box[1] - box[0]), sy = h / (box[3] - box[2]);
    for (let i = 0; i + 2 < n; i += 3) { const A = i * 4, C = A + 4, E = A + 8, x0 = (-P[A] - box[0]) * sx, y0 = (box[3] - P[A + 1]) * sy, x1 = (-P[C] - box[0]) * sx, y1 = (box[3] - P[C + 1]) * sy, x2 = (-P[E] - box[0]) * sx, y2 = (box[3] - P[E + 1]) * sy, ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(ar) < 1e-6) continue;
      const mx = Math.max(0, Math.floor(Math.min(x0, x1, x2))), Mx = Math.min(w - 1, Math.ceil(Math.max(x0, x1, x2))), my = Math.max(0, Math.floor(Math.min(y0, y1, y2))), My = Math.min(h - 1, Math.ceil(Math.max(y0, y1, y2))); if (mx > Mx || my > My) continue;
      const ux = P[C] - P[A], uy = P[C + 1] - P[A + 1], uz = P[C + 2] - P[A + 2], wx = P[E] - P[A], wy = P[E + 1] - P[A + 1], wz = P[E + 2] - P[A + 2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; if (nz > 0) { nx = -nx; ny = -ny; nz = -nz; }
      const li = .30 + .52 * Math.max(0, nx * .45 + ny * .55 - nz * .70) + .18 * Math.max(0, -nz), q = i * 16; let r = V[q + 6], g = V[q + 7], bl = V[q + 8]; const mxc = Math.max(r, g, bl, .001); if (mxc < .12) { r += .10; g += .10; bl += .10; }
      const cr = Math.min(255, Math.sqrt(Math.max(0, r)) * li * 330), cg = Math.min(255, Math.sqrt(Math.max(0, g)) * li * 330), cb = Math.min(255, Math.sqrt(Math.max(0, bl)) * li * 330);
      for (let y = my; y <= My; y++) for (let x = mx; x <= Mx; x++) { const fx = x + .5, fy = y + .5, e0 = ((x1 - fx) * (y2 - fy) - (x2 - fx) * (y1 - fy)) / ar, e1 = ((x2 - fx) * (y0 - fy) - (x0 - fx) * (y2 - fy)) / ar, e2 = 1 - e0 - e1; if (e0 < -.001 || e1 < -.001 || e2 < -.001) continue; const z = e0 * P[A + 2] + e1 * P[C + 2] + e2 * P[E + 2], j = y * w + x; if (z < zb[j]) { zb[j] = z; px[j * 3] = cr; px[j * 3 + 1] = cg; px[j * 3 + 2] = cb; } } }
    return { w, h, px, k };
  }
  /* rows: arrays of shots of the same size */
  function sheet(name, rows) { const cw = Math.max(...rows.flat().map(s => s.w)), W = Math.max(...rows.map(r => r.length)) * (cw + 3), H = rows.reduce((a, r) => a + r[0].h + 5, 0), px = new Uint8Array(W * H * 3).fill(16); let Y = 0; for (const r of rows) { r.forEach((s, i) => { for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const a = (y * s.w + x) * 3, b = ((Y + y) * W + i * (cw + 3) + x) * 3; px[b] = s.px[a]; px[b + 1] = s.px[a + 1]; px[b + 2] = s.px[a + 2]; } }); Y += r[0].h + 5; } fs.mkdirSync(OUT, { recursive: true }); const f = path.join(OUT, name + '.png'); png(f, W, H, px); return f; }
  return { shot, sheet, png };
};
