/* a change of stance, picture by picture, whole body: node film.cjs <subject> <from,to,...> <view> <name> [seconds per change] [pictures per change] */
const W = process.env.WT || require('node:path').resolve(__dirname, '../../..'), A = process.argv.slice(2), t0 = Date.now();
const G = require('./game.cjs')(W + '/game/hollow-hearth.js', { quiet: true, dir: W + '/game' }), R = require('./ras.cjs')(G);
for (let i = 0; i < 6; i++) { G.clock.step(16.7); const l = G.raf.splice(0); for (const f of l) try { f(G.clock.t); } catch (e) {} }
const run = ms => { for (let i = 0, n = Math.round(ms / 16.667); i < n; i++) { G.clock.step(16.667); G.ev('CHARLAB.capture()'); } };
const s = +(A[0] || 3), sets = (A[1] || 'hang,fold,hang,clasp').split(','), view = A[2] || 'front', T = +(A[4] || 1), N = +(A[5] || 9), box = [-.42, .42, .02, 1.78], rows = [];
G.ev(`CHARLAB.set({hud:false,state:"${process.env.STATE || 'idle-neutral'}",view:"front",subject:${s}})`); run(400); G.ev(`HH.stand16.set(CHARLAB.people[${s}].dn.uid,"${sets[0]}",.15)`); run(500);
for (let k = 1; k < sets.length; k++) { G.ev(`HH.stand16.set(CHARLAB.people[${s}].dn.uid,"${sets[k]}",${T})`); const row = []; for (let i = 0; i < N; i++) { row.push(R.shot({ subject: s, view, box, w: 170 })); run((T + .25) * 1000 / (N - 1)); } rows.push(row); }
console.log(R.sheet(A[3] || 'film', rows), 'err', G.ev('HH.stand16.err'), (Date.now() - t0) + ' ms');
