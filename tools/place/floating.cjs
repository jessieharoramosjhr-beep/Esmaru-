/* What floats? Looks for everything that is drawn round a place and has nothing under it: plants, stones, props, trees, the houses with their banks and stairs.
     node tools/photo/shoot.cjs --open 8931                                                    the studio on the story's own island, about a minute (SEED=... another one)
     node tools/photo/shoot.cjs --to 8931 --ev "window.__floatAt=[168,168,44]"                 where: x, z, how far round (this is the village, and what it takes when nothing is said)
     node tools/photo/shoot.cjs --to 8931 --page tools/place/floating.cjs                      the list. FLOATS: touches nothing. hangs: touches with less than a fifth of itself. hole: one looks in under it
   How it measures is told in source/studio/22-floats.js, which the studio's own "Check this place" uses too. It counts the ground as it is drawn, so everything must have been drawn first: it walks the lens over the place by itself. (docs/PLACE-PASS.md) */
'use strict';
const fs = require('node:fs'), path = require('node:path');
module.exports = async ({ page, ev }) => {
  const src = fs.readFileSync(path.join(__dirname, '../../source/studio/22-floats.js'), 'utf8'), J = async s => JSON.parse(await ev('JSON.stringify(' + s + ')')), out = [], say = s => out.push(s), T0 = Date.now();
  await ev(src + ';0'); const [X, Z, R] = await J('window.__floatAt||[168,168,44]');
  const spots = [[X, Z]]; for (let r = 16; r < R + 4; r += 16) for (let k = 0, n = Math.round(r / 16 * 6); k < n; k++) spots.push([X + Math.cos(k / n * 6.2832) * r, Z + Math.sin(k / n * 6.2832) * r]);
  await ev('__float.rec(true);0');
  for (const [x, z] of spots) await page.evaluate(([x, z]) => window.__fix111.ev(`(async()=>{HH.photo16.idle=true;await HH.photo16.open({name:'float',size:[320,180],place:{x:${x},z:${z},yaw:0},hour:12,cam:{p:[0,2,0],at:[0,1.5,-5],fov:60},people:[],things:[],lamps:[]});let q=0;const t=Date.now();while(q<2&&Date.now()-t<9000){const a=dirtyChunks.size;await new Promise(r=>setTimeout(r,0));render();try{buildBudget()}catch(_){}q=!dirtyChunks.size&&!a?q+1:0}return 0})()`), [x, z]);
  await ev('__float.rec(false);0');
  const r = await J(`(()=>{const q=__float.things(${X},${Z},${R}),by={};for(const n in q.by)by[n]=q.by[n].map(r=>[+r.x.toFixed(2),+r.y0.toFixed(2),+r.z.toFixed(2),+r.near.toFixed(2),+(r.y1-r.y0).toFixed(2)]);return{seen:q.seen,by}})()`);
  say(`${spots.length} places looked from, ${r.seen} things within ${R} m of ${X}, ${Z}`);
  for (const n of Object.keys(r.by).sort((a, b) => r.by[b].length - r.by[a].length)) { const L = r.by[n].sort((a, b) => b[3] - a[3]); say(`FLOATS ${n}: ${L.length}   ` + L.slice(0, 8).map(q => `${q[0]} ${q[1]} ${q[2]} by ${q[3]} (${q[4]} high)`).join(' · ')); }
  const H = await J(`(typeof VALE63!=='undefined'&&VALE63.structures||[]).concat(HH.fourDoors16?(HH.fourDoors16.all?HH.fourDoors16.all():HH.fourDoors16.H):[]).filter(h=>h&&h.style82&&!h.removed&&Math.hypot(h.x+4.5-${X},h.z+4.5-${Z})<${R}).map(h=>{const R=__float.house(h);return{n:h.name||h.kind,x:h.x+4.5,z:h.z+4.5,L:__float.short(R),H:R.at}})`);
  for (const h of H) { say(`${h.n} at ${h.x}, ${h.z}: ${h.L.length} pieces, ${h.H.length} holes`); for (const l of h.L.slice(0, 12)) say('  ' + l); for (const l of h.H.slice(0, 8)) say('  ' + l); }
  say(((Date.now() - T0) / 1000).toFixed(0) + ' s'); await ev('window.__floatAt=null;0'); return out.join('\n');
};
