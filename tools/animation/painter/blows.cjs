/* the blows of a fight, clip by clip: node blows.cjs <who> <clip,clip> <views> <name> [pictures] [from] [to]
   A strip for each clip, and what the striking hand does: its speed at contact and at its best (m/s, life-size), how straight the elbow is, how high it lands.
   WIND=.13 REC=.3: the seconds before contact (k 0 to 1) and after it (k 1 to 1.6). SEC=1: the clip runs in seconds (stab, reactions). */
const W = process.env.WT || require('node:path').resolve(__dirname, '../../..'), A = process.argv.slice(2), t0 = Date.now();
const G = require('./game.cjs')(W + '/game/hollow-hearth.js', { quiet: true, dir: W + '/game' }), R = require('./ras.cjs')(G);
for (let i = 0; i < 6; i++) { G.clock.step(16.7); const l = G.raf.splice(0); for (const f of l) try { f(G.clock.t); } catch (e) {} }
const s = +(A[0] || 3), clips = (A[1] || 'cross').split(','), views = (A[2] || 'side').split(','), N = +(A[4] || 9), K0 = +(A[5] || 0), K1 = +(A[6] || 1.45), WIND = +(process.env.WIND || .35), REC = +(process.env.REC || .36), SEC = process.env.SEC;
G.ev(`HH.on('poseBones:pose',function(A,D,dn,o){const c=window.__clip;if(!c||!o||o.viewmodel63||o.armsOnly63)return;an119Apply(A,o,c[0],c[1],1,dn,D,!!c[2]);if(window.__A)window.__A=[A.la,A.lf,A.lz,A.ra,A.rf,A.rz,...A.T1,...A.H1,...A.P0]},{id:'paint/blows',owner:'claudeA',order:1191});
{const old=drawHumanMesh;drawHumanMesh=function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,LL){if(window.__clip)opts=Object.assign({},opts||{},{fight:{st:'punch',att:window.__att}});return old.call(this,dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,LL)}}`);
G.ev(`CHARLAB.set({hud:false,state:"idle-neutral",view:"front",subject:${s}})`); const run = n => { for (let i = 0; i < n; i++) { G.clock.step(16.667); G.ev('CHARLAB.capture()'); } }; G.ev(`window.__clip=['${clips[0]}',0]`); run(12);
const at = (c, k) => { G.ev(`window.__clip=[${JSON.stringify(c.replace('~', ''))},${k},${c.includes('~')}]`); G.clock.step(Math.max(1, (T(k) - T(at.k ?? k)) * 1000)); at.k = k; G.ev('CHARLAB.capture()'); return JSON.parse(G.ev('JSON.stringify([19,21,4,6,3,5,2,32,47,22,24,0].map(b=>[HU.bones[b*16+12],HU.bones[b*16+13],HU.bones[b*16+14]]))')); };
const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), T = k => SEC ? k : k < 1 ? k * WIND : WIND + (k - 1) / .6 * REC, ATT = (G.ev(`window.__att=${JSON.stringify(process.env.ATT || 'jab')}`), 0), life = 1 / .85, rows = [];
for (const c of clips) {
  const n = 120, L = []; for (let i = 0; i <= n; i++) L.push(at(c, K0 + (K1 - K0) * i / n)); let best = [0, 0, 0], hit = 0, slide = 0; const H = c.includes('jab') || c.includes('~') ? 0 : 1, ci = Math.round((1 - K0) / (K1 - K0) * n);
  for (let i = 1; i <= n; i++) { const k = K0 + (K1 - K0) * i / n, dt = T(k) - T(k - (K1 - K0) / n), v = d(L[i][H], L[i - 1][H]) / dt * life; if (v > best[0]) best = [v, k]; if (i === ci) hit = v; for (const f of [9, 10]) if (L[i][f][1] < .16) slide = Math.max(slide, d(L[i][f], L[i - 1][f]) / dt); }
  const q = L[Math.min(n, Math.max(0, ci))], el = (() => { const u = [0, 1, 2].map(j => q[4 + H][j] - q[2 + H][j]), v = [0, 1, 2].map(j => q[H][j] - q[2 + H][j]); return Math.acos((u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / Math.hypot(...u) / Math.hypot(...v)) * 57.3; })();
  console.log(c.padEnd(10), 'fist at contact', hit.toFixed(1), 'm/s, best', best[0].toFixed(1), 'at k', best[1].toFixed(2), '| elbow', el.toFixed(0), 'deg | fist', q[H][1].toFixed(2), 'm, chin', q[6][1].toFixed(2), '| foot slides', slide.toFixed(1), 'm/s');
  const rr = views.map(() => []), F = process.env.TAU ? process.env.TAU.split(',').map(t => +t < 0 ? 1 + t / WIND : 1 + t / REC * .6) : Array.from({ length: N }, (_, i) => K0 + (K1 - K0) * i / (N - 1)); at.k = undefined; for (let j = 0; j < 40; j++) at('guard', 0); let kk = K0; for (const k of F) { while (kk < k) { kk = Math.min(k, kk + .02); at(c, kk); } views.forEach((v, i) => rr[i].push(R.shot({ subject: s, view: v, box: [-1.0, 1.0, -.05, 2.05], w: 200 }))); } rows.push(...rr);
}
console.log('err', G.ev('HH.blows16&&HH.blows16.err'), JSON.stringify(G.ev('HH.blows16&&HH.blows16.stats')));
console.log(R.sheet(A[3] || 'blows', rows), 'clips', clips.join(' '), (Date.now() - t0) + ' ms');
