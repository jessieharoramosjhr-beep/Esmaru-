/* the strokes (HH.strokes16), picture by picture, with the water's surface as a line: node swim.cjs <subject> <breast|crawl|crawl!|tread|under|dolphin> <native 0/1> <views> <name> [pictures]
   Also prints, for every picture, how far wrists, elbows, mouth, hips, knees and ankles are over (+) or under (-) the water, in cm. */
const W = process.env.WT || require('node:path').resolve(__dirname, '../../..'), A = process.argv.slice(2), t0 = Date.now();
const G = require('./game.cjs')(W + '/game/hollow-hearth.js', { quiet: true, dir: W + '/game' }), R = require('./ras.cjs')(G);
for (let i = 0; i < 6; i++) { G.clock.step(16.7); const l = G.raf.splice(0); for (const f of l) try { f(G.clock.t); } catch (e) {} }
const s = +(A[0] || 3), modes = (A[1] || 'breast').split(','), nat = +(A[2] || 0), views = (A[3] || 'side').split(','), N = +(A[5] || 10), box = [-1.3, 1.3, .1, 2.2], rows = [];
G.ev(`CHARLAB.set({hud:false,state:"idle-neutral",view:"front",subject:${s}});window.__sw={mode:'tread',ph:0,t:0,cyc:0,native:${nat},fast:0,s:1.38,tilt:0};HH.on('drawHumanMesh:before',function(dn,a,b,c,x,y,z,yaw,anim,mvf,t,o){if(o&&dn.uid===CHARLAB.people[${s}].dn.uid)o.swimmer16=window.__sw},{id:'painter/swim',owner:'claudeA',order:-90000})`);
for (const m of modes) { const rr = views.map(() => []), hz = { breast: .6, crawl: .6, 'crawl!': .8, tread: .5, under: .52, dolphin: 1.15 }[m], per = 1 / hz; G.ev(`__sw.mode="${m.replace('!', '')}";__sw.fast=${/!/.test(m) ? 1 : 0};__sw.ph=0;__sw.cyc=0`);
  const go = T => { for (let k = 0, n = Math.max(1, Math.round(T * 60)); k < n; k++) { G.clock.step(T * 1000 / n); G.ev(`__sw.t+=${T / n};__sw.ph+=${T / n * hz};if(__sw.ph>=1){__sw.ph-=1;__sw.cyc++}CHARLAB.capture()`); } }; go(per * 2);
  for (let i = 0; i < N; i++) { views.forEach((v, q) => { const p = R.shot({ subject: s, view: v, box, w: 300 }), y = Math.round((box[3] - 1.38 * p.k) / (box[3] - box[2]) * p.h); for (let x = 0; x < p.w; x += 2) { const k = (y * p.w + x) * 3; p.px[k] = 90; p.px[k + 1] = 190; p.px[k + 2] = 230; } rr[q].push(p); });
    const j = JSON.parse(G.ev(`(()=>{const p=CHARLAB.people[${s}],B=p.B,h=(b)=>Math.round((B[b*16+13]-p.y-1.38)*100);return JSON.stringify({ph:+__sw.ph.toFixed(2),wrL:h(19),wrR:h(21),elL:h(4),elR:h(6),sh:[h(3),h(5)],head:h(2),hip:h(0),kn:[h(8),h(10)],an:[h(22),h(24)]})})()`)); console.log(m, JSON.stringify(j)); go(per / N); }
  rows.push(...rr); }
console.log(R.sheet(A[4] || 'swim', rows), 'err', G.ev('HH.strokes16.err'), G.ev('HH.stand16.err'), G.ev('HH.strokes16.stats.posed'), (Date.now() - t0) + ' ms');
