/* Eye Clues (055zzzzzzzi) in First Light: nobody else's step is heard until the Eye opens; then those who really walk are, three at most, from the right side, duller behind; who stands still is silent.
   Run: node tests/eye-clues.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 900000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 20000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  /* Eagle Eye: click both sticks together (055zzz1 body controls), held for a few frames so the slow test browser sees them */
  const press = async () => { await page.evaluate(() => { window.__padDown(10, true); window.__padDown(11, true); return new Promise(r => { let k = 0; const f = () => ++k >= 3 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }); }); await page.evaluate(() => { window.__padDown(10, false); window.__padDown(11, false); }); await page.waitForTimeout(900); };
  /* SwiftShader draws a few frames a second: wait for the result */
  const until = async (expr, ms = 25000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(250); } console.log('   waited in vain for', expr.slice(0, 90)); return false; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 80 });
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  await clear(); let s;
  /* walkers of our own making: each goes round a small ring at a set place from the player, so the side is known */
  await G(`(()=>{audioInit();AC.resume();S.volume=S.volume||.8;CORE.f=100;P.hp=100;for(const e of ents)if(!e.v)e.dead=true;else e.hidden=true;window.__w=[];window.__log=[];
    window.__put=(type,right,front,v)=>{const x=P.x+Math.cos(P.yaw)*right-Math.sin(P.yaw)*front,z=P.z-Math.sin(P.yaw)*right-Math.cos(P.yaw)*front,e=spawnMob(type,x,surfaceY(x,z),z);e.hostile=false;const w={e,x,z,v,a:0};__w.push(w);return e};
    HH.on('tick:after',dt=>{/* the island goes on making animals and Pale Ones of its own, and the Eye hears them, as it should: here only ours count */for(const e of ents)if(!__w.some(w=>w.e===e))e.hidden=true;for(const w of __w){if(w.v){w.a+=w.v*dt/1.2;}w.e.x=w.x+Math.cos(w.a)*1.2;w.e.z=w.z+Math.sin(w.a)*1.2;w.e.y=surfaceY(w.e.x,w.e.z);w.e.vx=w.e.vz=0;w.e.hostile=false;w.e.hidden=false;w.e.dead=!!w.gone;/* the island clears away what has no business there by day: a walker of ours is put back, and counted */if(!w.gone&&!ents.includes(w.e)){w.lost=(w.lost||0)+1;ents.push(w.e)}}},{id:'test/walk',owner:'claudeA',order:999998});
    window.__clear=()=>{for(const w of __w){w.gone=true;w.e.dead=true}__w.length=0;return 1};HearthSfxBank.shared(AC).prime(['stepGrass','stepSand','stepStone','stepGravel','stepMud','stepLeaves','stepWood','stepHoof','stepWater']);
    
    /* nobody looks while it listens: without the drawing the island keeps the clock's pace here too, as it does on a phone */
    window.__draw=render;render=function(){};window.__fr={n:0,gap:0,w:0,t:performance.now(),t0:0};HH.on('tick:after',dt=>{const n=performance.now();__fr.gap=Math.max(__fr.gap,n-__fr.t);__fr.t=n;__fr.n++;__fr.w+=dt},{id:'test/pace',owner:'claudeA',order:999999});
    /* is the way from a walker's whole ring to the player's ear clear? the same two questions the module asks */
    window.__clearWay=(right,front)=>{let n=0;for(let i=0;i<8;i++){const a=i*Math.PI/4,x=P.x+Math.cos(P.yaw)*right-Math.sin(P.yaw)*front+Math.cos(a)*1.2,z=P.z-Math.sin(P.yaw)*right-Math.cos(P.yaw)*front+Math.sin(a)*1.2,y=surfaceY(x,z);if(!lawLOS(P.x,P.y+1.5,P.z,x,y+.5,z)||HH.placeSound16.cut&&HH.placeSound16.cut(x,y,z))n++}return n};
    /* turn to where the three open places are open; remember a place that something really stands before */
    let best=1e9,to=[P.x,P.z,P.yaw];window.__wall=null;const x0=P.x,z0=P.z;
    for(let r=0;r<=240&&best;r+=5)for(let k=0;k<(r?12:1)&&best;k++){const a=k*Math.PI/6+r,x=x0+Math.sin(a)*r,z=z0+Math.cos(a)*r,y=surfaceY(x,z);if(!(y>SEA+1.5)||waterAt(x,y+.3,z))continue;P.x=x;P.z=z;P.y=y+.02;
      for(let i=0;i<16&&best;i++){P.yaw=i*Math.PI/8;const n=__clearWay(7,3)+__clearWay(-7,-3)+__clearWay(0,24);if(n<best){best=n;to=[x,z,P.yaw]}}}
    P.x=to[0];P.z=to[1];P.y=surfaceY(P.x,P.z)+.02;P.vx=P.vy=P.vz=0;P.yaw=to[2];window.__best=best;
    for(let i=0;i<72&&!__wall;i++){const a=i*Math.PI/12,d=6+Math.floor(i/24)*5,q=[Math.sin(a)*d,Math.cos(a)*d];if(__clearWay(...q)===8)__wall=q}return 1})()`);
  ok(await until(`AC.state==='running'&&!!HearthSfxBank.shared(AC).pick('stepGrass')`), 'the sound is running and the steps are loaded');
  const K = `HH.eyeClues16`, last = () => J(`(()=>{const L=${K}.last;return L&&{type:L.o.type,kind:L.kind,gain:+L.gain.toFixed(2),pan:+L.pan.toFixed(2),hz:Math.round(L.hz),d:+L.d.toFixed(1),rate:+L.rate.toFixed(2)}})()`);
  const hear = async (n, ms = 20000) => { const a = await J(`${K}.steps`); await G(`(HH.oneEye16.on?HH.oneEye16.left=CB.eagle=9:HH.oneEye16.lend(9),1)`); await G(`(__fr={n:0,gap:0,w:0,t:performance.now(),t0:performance.now()},1)`); const r = await until(`(HH.oneEye16.left=CB.eagle=9,${K}.steps>=${a + n})`, ms);
    console.log('   pace', JSON.stringify(await J(`({s:+((performance.now()-__fr.t0)/1000).toFixed(1),pictures:__fr.n,longest:Math.round(__fr.gap),island:+__fr.w.toFixed(2),steps:${K}.steps-${a},slow:HH.oneEye16.slow,v:${K}.C.map(c=>c.o?+c.v.toFixed(2):0),on:HH.oneEye16.on,chosen:${K}.chosen,walkers:__w.map(w=>({here:ents.includes(w.e),lost:w.lost||0,dead:!!w.e.dead,hidden:!!w.e.hidden,down:!!w.e.down72,lie:w.e.lie||0,d:+Math.hypot(w.e.x-P.x,w.e.z-P.z).toFixed(1),went:+(w.a*1.2).toFixed(1)}))})`))); return r; };
  s = await J(`({blocked:__best,wall:__wall})`); console.log('   the place', JSON.stringify(s)); ok(s.blocked === 0, 'an open place to listen in');
  await G(`(__put('husk',7,3,1.9),1)`); await page.waitForTimeout(2500); ok(await J(`${K}.steps`) === 0, 'the Eye shut: only your own steps, as ever');
  ok(await hear(3), 'the Eye open: a Pale One walking to the right is heard'); const R = await last(); console.log('   right', JSON.stringify(R)); ok(R.pan > .3 && /^step/.test(R.kind) && R.gain > .3, 'from the right');
  await G(`(__clear(),__put('husk',-7,-3,1.9),1)`); ok(await hear(3), 'another behind on the left'); const L = await last(); console.log('   left', JSON.stringify(L)); ok(L.pan < -.3 && L.hz < R.hz, 'from the left, and duller because behind');
  /* near and far in the same direction: what is ahead is clearer than what is beside you, so a step at the side says nothing about distance */
  await G(`(__clear(),__put('husk',0,8,1.9),1)`); ok(await hear(2), 'one 8 m ahead'); const N = await last(); console.log('   near', JSON.stringify(N));
  await G(`(__clear(),__put('husk',0,24,1.9),1)`); ok(await hear(2), 'one 24 m ahead'); const F = await last(); console.log('   far', JSON.stringify(F)); ok(F.d > 20 && F.gain < N.gain * .7 && F.gain > .1, 'is fainter, but there');
  if (s.wall) { await G(`(__clear(),__put('husk',__wall[0],__wall[1],1.9),1)`); ok(await hear(2), 'one with something in the way'); const W = await last(); console.log('   wall', JSON.stringify(W)); ok(W.hz === 900 && W.gain < R.gain, 'is dull and quieter'); } else console.log('   (nothing here stands in the way of anybody: the wall was not tried)');
  await G(`(__clear(),__put('husk',5,5,0),1)`); { const a = await J(`${K}.steps`); await G(`(HH.oneEye16.left=CB.eagle=9,1)`); await page.waitForTimeout(3500); ok(await J(`${K}.steps`) === a, 'who stands still makes no step'); }
  await G(`(__clear(),[[5,5],[-5,5],[8,-2],[-8,-2],[3,11],[-3,12]].forEach(([r,f],i)=>__put(i&1?'husk':'deer',r,f,1.9)),1)`); await hear(6); s = await J(`({n:${K}.chosen,who:${K}.C.filter(c=>c.o).length})`); ok(s.n === 3 && s.who === 3, 'six walk, three are heard ' + JSON.stringify(s));
  await G(`(__clear(),HH.oneEye16.close('test'),1)`); { await page.waitForTimeout(700); const a = await J(`${K}.steps`); await G(`(__put('husk',5,3,1.9),1)`); await page.waitForTimeout(2000); ok(await J(`${K}.steps`) === a, 'the Eye shut again: quiet'); }
  ok(await J(`${K}.err`) === null && await J(`HH.eyeSound16.err`) === null, 'no errors in the modules'); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
