const { D16, body, png, scene, draw, S } = require('./off.cjs'); const slug = process.argv[2] || 'mira-vale', _ = D16._;
const run = g => { let r; const t0 = performance.now(); let worst = 0; for (;;) { const t = performance.now(); r = g.next(); worst = Math.max(worst, performance.now() - t); if (r.done) break; } console.log('  took', (performance.now() - t0).toFixed(1), 'ms, longest step', worst.toFixed(1)); return r.value; };
const B = body(slug); console.log(slug, B.n, 'K', B.K.toFixed(3)); const M = run(_.measure(B)); for (const k of ['yA', 'zc', 'hw', 'yB', 'yW', 'xn', 'yS', 'yE', 'nw', 'NS']) console.log(k, +(+M[k]).toFixed(4));
/* a one shoulder top, over her own left shoulder (x < 0) */
const K = M.K, sg = -1, seg = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t; };
const line = (x, y, z) => { const X = x * sg; /* + on the covered side */
  const yn = X < M.xn ? (M.yA - .01 * K) + (M.yS - M.yA + .01 * K) * Math.max(0, Math.min(1, (X + M.hw * .8) / (M.xn + M.hw * .8))) : 1e3; let f = yn === 1e3 ? 1 : (yn - y) * .8; if (X > M.xn - .03 && y > M.yS - .05) f = Math.max(f, (X - M.xn));
  const arm = M.shX * .86 - (y < M.yS ? 0 : 0); const g = y > M.yA - .02 * K ? Math.min(1, (arm - X) + Math.max(0, (M.yA + .035 * K - y)) * 2) : 1; return Math.min(f, g); };
const top = run(_.coat(M, { y0: M.yW - .05 * K, tuck: true, line, ease: .004 * K, thick: .0028, seed: 3 }));
console.log('top points', top.n, 'triangles', top.t.length / 3, 'cut', top.cut.length / 2);
const sc = scene(1500, 760); const bodyM = { P: B.P, st: 3, T: B.T, col: [.36, .22, .15], flip: true }, topM = { P: top.v, st: _.ST, T: top.t, no: 3, col: [.62, .5, .36], back: [.9, .1, .1] };
let i = 0; for (const yaw of [Math.PI, Math.PI - 1.1, Math.PI + 1.1, 0, .8]) draw(sc, [bodyM, topM], { yaw, y: 1.18, s: .62 }, 300 * i++, 0, 300, 760); png(__dirname + '/t1.png', sc.w, sc.h, sc.img);
