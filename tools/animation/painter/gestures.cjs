/* the everyday gestures as they come out now: node acts.cjs <subject> <acts|all> <view> <name> [new|old] */
const W = process.env.WT || require('node:path').resolve(__dirname, '../../..'), A = process.argv.slice(2), t0 = Date.now();
const G = require('./game.cjs')(W + '/game/hollow-hearth.js', { quiet: true, dir: W + '/game' }), R = require('./ras.cjs')(G);
for (let i = 0; i < 6; i++) { G.clock.step(16.7); const l = G.raf.splice(0); for (const f of l) try { f(G.clock.t); } catch (e) {} }
const run = n => { for (let i = 0; i < n; i++) { G.clock.step(16.667); G.ev('CHARLAB.capture()'); } }; const s = +(A[0] || 3);
G.ev(`{const old=drawHumanMesh;drawHumanMesh=function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,LL){if(window.__act){opts=Object.assign({},opts||{},{act:Object.assign({},window.__act)})}if(window.__srv)opts=Object.assign({},opts||{},{service66:window.__srv});return old.call(this,dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,opts,LL)}}`);
if (A[4] === 'old') G.ev('HH.stand16.on=false');
const all = JSON.parse(G.ev('JSON.stringify(Object.keys(ACTS))')); if (A[1] === 'list') { console.log(all.join(' ')); process.exit(0); }
const acts = !A[1] || A[1] === 'all' ? all : A[1].split(','), views = (A[2] || 'front,side').split(','), rows = [], per = 9; G.ev(`CHARLAB.set({hud:false,state:"idle-neutral",view:"front",subject:${s}})`); run(12);
/* a gesture is played the way the game plays it: comes in at 2.6 a second, runs its time, goes out; a second and a half between two */
const AT = +(process.env.T || 1.7), REST = +(process.env.REST || 1.2), UD = +(process.env.UD || 3.4);
const act = (u, sec) => { for (let i = 0, n = Math.round(sec * 60); i < n; i++) { const T = (i + 1) / 60; G.ev(u ? `window.__act={u:${JSON.stringify(u)},uw:${Math.min(1, T * 2.6)},ut:${T},ud:${UD},v:0,s:1}` : 'window.__act=null'); G.clock.step(16.667); G.ev('CHARLAB.capture()'); } };
for (let k = 0; k < acts.length; k += per) { const rr = views.map(() => []); for (const a of acts.slice(k, k + per)) { const srv = a.startsWith('srv:'); act(null, REST); if (srv) { G.ev(`window.__srv=${JSON.stringify(a.slice(4))}`); run(Math.round(AT * 60)); } else act(a, AT); views.forEach((v, i) => rr[i].push(R.shot({ subject: s, view: v, box: [-.46, .46, .62, 1.98], w: 170 }))); G.ev('window.__srv=null'); } rows.push(...rr); }
console.log(R.sheet(A[3] || 'acts', rows), acts.join(' '), 'err', G.ev('HH.stand16.err'), (Date.now() - t0) + ' ms');
