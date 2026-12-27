/* does the hand end up pointing where the solver wanted? angle errors per pose */
const W = process.env.WT || require('node:path').resolve(__dirname, '../../..');
const G = require('./game.cjs')(W+'/game/hollow-hearth.js', { quiet: true, dir: W+'/game' });
for (let i = 0; i < 6; i++) { G.clock.step(16.7); const l = G.raf.splice(0); for (const f of l) try { f(G.clock.t); } catch (e) {} }
const run = n => { for (let i = 0; i < n; i++) { G.clock.step(16.7); G.ev('CHARLAB.capture()'); } }; const s = +(process.argv[2]||3);
G.ev('HH.stand16.dbg16=1'); G.ev(`CHARLAB.set({hud:false,state:"idle-neutral",view:"front",subject:${s}})`); run(20);
for (const set of (process.argv[3]||'hang,clasp,wrist,fold,belts,behind,sashR,bellyR,mantleR').split(',')) { G.ev(`HH.stand16.set(CHARLAB.people[${s}].dn.uid,"${set}",.15)`); run(24);
  const d = G.ev(`(()=>{const p=CHARLAB.people[${s}],r=HH.stand16.ST.get(Number(p.dn.uid)),B=p.B,A=window.__A||{};return {B:Array.from(B),yaw:p.yaw,cur:Array.from(r.cur),kind:[...r.kind],dbg:r.Q.dbg?r.Q.dbg.map(x=>x&&x.map(y=>y&&({g:[...y.g],n:[...y.n]}))):null,wr:[...r.wr],fx:[...r.fx],rolls:[...r.rolls]}})()`);
  const c = Math.cos(d.yaw), sn = Math.sin(d.yaw), col = (b, j) => { const o = b * 16 + j * 4, x = d.B[o], y = d.B[o + 1], z = d.B[o + 2], l = Math.hypot(x, y, z); return [(x * c - z * sn) / l, y / l, (x * sn + z * c) / l]; }, f2 = v => v.map(x => x.toFixed(2)).join(' ');
  for (let k = 0; k < 2; k++) { const b = k ? 21 : 19, Y = col(b, 1), X = col(b, 0), g = Y.map(v => -v), n = X.map(v => k ? -v : v), fa = col(k ? 6 : 4, 1).map(v => -v), w = d.dbg && d.dbg[d.kind[k]] && d.dbg[d.kind[k]][k]; const ang = (a, q) => (Math.acos(Math.max(-1, Math.min(1, a[0] * q[0] + a[1] * q[1] + a[2] * q[2]))) * 57.3).toFixed(0);
    console.log(set.padEnd(8), k ? 'R' : 'L', 'fingers', f2(g), 'palm', f2(n), 'forearm', f2(fa), w ? `| wanted ${f2(w.g)} / ${f2(w.n)} | off ${ang(g, w.g)}° palm ${ang(n, w.n)}°` : '', '| twist', d.cur[k * 11 + 5].toFixed(2), 'fwd', d.cur[k * 11 + 6].toFixed(2), 'in', d.cur[k * 11 + 7].toFixed(2)); } }
