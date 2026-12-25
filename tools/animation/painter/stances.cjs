/* node p1.cjs <subjects> <sets> <views> <name> [x0,x1,y0,y1] [w] */
const W = process.env.WT || require('node:path').resolve(__dirname, '../../..'), A = process.argv.slice(2), t0 = Date.now();
const G = require('./game.cjs')(W + '/game/hollow-hearth.js', { quiet: true, dir: W + '/game' }), R = require('./ras.cjs')(G);
for (let i = 0; i < 6; i++) { G.clock.step(16.7); const l = G.raf.splice(0); for (const f of l) try { f(G.clock.t); } catch (e) {} }
const run = n => { for (let i = 0; i < n; i++) { G.clock.step(16.7); G.ev('CHARLAB.capture()'); } };
const who = (A[0] || '0').split(',').map(Number), sets = (A[1] || 'hang,clasp,wrist,fold,belts,behind,sashR,bellyR').split(','), views = (A[2] || 'front,side').split(','), box = (A[4] || '-.42,.42,.68,1.62').split(',').map(Number), rows = [];
for (const s of who) { G.ev(`CHARLAB.set({hud:false,state:"${process.env.STATE || 'idle-neutral'}",view:"front",subject:${s}})`); run(16); const rr = views.map(() => []);
  for (const k of sets) { G.ev(`HH.stand16.set(CHARLAB.people[${s}].dn.uid,"${k}",.15)`); run(22); views.forEach((v, i) => rr[i].push(R.shot({ subject: s, view: v, box, w: +(A[5] || 190) }))); } rows.push(...rr); }
console.log(R.sheet(A[3] || 'ras', rows), 'err', G.ev('HH.stand16.err'), G.ev('JSON.stringify(HH.stand16.stats)'), (Date.now() - t0) + ' ms');
