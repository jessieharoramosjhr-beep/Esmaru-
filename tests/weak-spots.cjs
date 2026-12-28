/* Weak Spots, the bow (055zzzzzzzj), in First Light: arrows through each spot do what that spot does; a child and people at peace show none; a clean hit in a fight opens the Eye. Pictures: qa/weak-spots/.
   Run: node tests/weak-spots.cjs      (ONLY=eye: the marks alone) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path');
const OUTW = path.join(__dirname, '..', 'qa', 'weak-spots'); fs.mkdirSync(OUTW, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 900000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 20000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  /* Eagle Eye: click both sticks together (055zzz1 body controls), held for a few frames so the slow test browser sees them */
  const press = async () => { await page.evaluate(() => { window.__padDown(10, true); window.__padDown(11, true); return new Promise(r => { let k = 0; const f = () => ++k >= 3 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }); }); await page.evaluate(() => { window.__padDown(10, false); window.__padDown(11, false); }); await page.waitForTimeout(900); };
  /* SwiftShader draws a few frames a second: wait for the result */
  const until = async (expr, ms = 25000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(250); } console.log('   waited in vain for', expr.slice(0, 90)); return false; };
/* the long waits need no pictures: without the drawing the island keeps the clock's pace on this slow machine */
  const quick = async (expr, ms) => { await G(`(window.__draw=window.__draw||render,render=function(){},1)`); const r = await until(expr, ms); await G(`(render=window.__draw,1)`); return r; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const shot = n => page.screenshot({ path: path.join(OUTW, n + '.jpg'), type: 'jpeg', quality: 80 });
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  await clear(); let s; const W = `HH.weak16`;
  s = await J(require('./open-ground.cjs')(12)); console.log('   open ground', JSON.stringify(s));
  await G(`(()=>{CORE.f=100;P.hp=100;inv.arrow=9;for(const e of ents)if(!e.v)e.dead=true;else e.hidden=true;window.__hold=null;
    HH.on('tick:after',()=>{const h=__hold;if(h&&!h.e.dead&&h.on){h.e.x=h.x;h.e.z=h.z;h.e.y=surfaceY(h.x,h.z);h.e.yaw=h.yaw;h.e.vx=h.e.vz=0;h.e.wind=0}P.hp=100},{id:'test/hold',owner:'claudeA',order:999998});
    window.__new=(type,d,turn)=>{if(__hold){__hold.e.dead=true;__hold.e.hidden=true}const x=P.x-Math.sin(P.yaw)*d,z=P.z-Math.cos(P.yaw)*d,e=spawnMob(type,x,surfaceY(x,z),z);e.hostile=type!=='deer';__hold={e,x,z,yaw:P.yaw+Math.PI+(turn||0),on:true};window.__lost=[];{let v=e.hp;Object.defineProperty(e,'hp',{get(){return v},set(n){if(v!==undefined&&v-n>.8&&__lost.length<6)__lost.push((v-n).toFixed(1)+' by '+(new Error()).stack.split('\\n').slice(2,6).map(l=>l.trim().replace(/\\(?http.*?:(\\d+:\\d+)\\)?/,'$1')).join(' < '));v=n},enumerable:true,configurable:true})}e.x=x;e.z=z;e.yaw=__hold.yaw;return e};
    window.__shoot=(name,sp,dmg)=>{const e=__hold.e,q=HH.weak16.find(e,name),p=HH.weak16.at(e,q,[0,0,0]),dx=p[0]-P.x,dy=p[1]-(P.y+1.5),dz=p[2]-P.z,l=Math.hypot(dx,dy,dz);const a={x:p[0]-dx/l*.3,y:p[1]-dy/l*.3,z:p[2]-dz/l*.3,vx:dx/l*sp,vy:dy/l*sp,vz:dz/l*sp,dmg,life:4};cbArrowHit(e,a);__hold.b0=e.bleed?+(e.hp/e.bleed.dps).toFixed(1):null;return a};
    window.__st=()=>{const e=__hold.e;return{hp:+(e.hp||0).toFixed(1),dead:!!e.dead||e._dyT!==undefined||!!e.carcass72,bleed:__hold.b0,down:e.knT>0,spot:HH.weak16.last&&HH.weak16.last.spot,wound:e.wound&&e.wound.zone,slow:!!e.slow16}};return 1})()`);
  const shoot = async (type, spot, sp = 34, dmg = 12) => { await G(`(__new('${type}',8),1)`); for (let i = 0; i < 12 && !await J(`__lost.length`); i++) await page.waitForTimeout(250); await page.waitForTimeout(100);   /* a Pale One is given their own build, and the strength that goes with it, a moment after they appear */
    await G(`(HH.weak16.last=null,__shoot('${spot}',${sp},${dmg}),1)`); await page.waitForTimeout(400); let r = await J(`__st()`); for (let i = 0; i < 12 && r.hp <= 0 && !r.dead; i++) { await page.waitForTimeout(250); r = await J(`__st()`); }   /* somebody at 0 falls with the next step of the island, late on this slow machine */
    const l = await J(`__lost`); if (l && l.length) console.log('     lost ' + l.join(' | ')); console.log('   ' + type + ' ' + spot, JSON.stringify(r)); return r; };
  if (process.env.ONLY !== 'eye') {      /* ONLY=eye: just the marks, two minutes instead of six, for looking at them */
  s = await shoot('husk', 'brain'); ok(s.dead && s.spot === 'brain' && s.wound === 'head', 'the brain: down at once');
  s = await shoot('husk', 'heart'); ok(!s.dead && s.bleed >= 2.5 && s.bleed <= 6.5 && s.wound !== 'head', 'the heart: still up, with seconds left'); ok(await quick(`__st().dead`, 60000), 'and then they fall');
  s = await shoot('husk', 'throat'); ok(!s.dead && s.bleed > 6.5 && s.bleed < 10.5, 'the throat: bleeding hard');
  s = await shoot('husk', 'thighL'); ok(!s.dead && s.bleed > 8.5 && s.wound === 'leg', 'the thigh: bleeding, and a hurt leg'); s = await shoot('husk', 'belly'); ok(!s.dead && s.bleed > 30 && s.slow, 'the belly: slow, and fatal much later');
  s = await shoot('husk', 'kneeR'); ok(!s.dead && s.down && !s.bleed, 'the knee: they go down and do not bleed out'); s = await shoot('husk', 'hand'); ok(!s.dead && s.wound === 'arm', 'the hand: hurt, alive');
  s = await shoot('husk', 'heart', 14, 4); ok(!s.dead && !s.spot && !s.bleed, 'a bow hardly drawn: a rib turns it');
  s = await shoot('deer', 'heart'); ok(!s.dead && s.bleed, 'a deer hit in the heart still runs'); ok(await quick(`__st().dead&&!!__hold.e.carcass72`, 60000), 'and is found dead');
  /* an arrow that passes no spot is an ordinary one */
  await G(`(__new('husk',8),HH.weak16.last=null,(()=>{const e=__hold.e;cbArrowHit(e,{x:e.x+.3,y:e.y+1.0,z:e.z,vx:-Math.sin(P.yaw)*30,vy:0,vz:-Math.cos(P.yaw)*30,dmg:3,life:4})})(),1)`); s = await J(`__st()`); ok(!s.spot && !s.dead, 'an arrow in the side by the arm is an ordinary hit ' + JSON.stringify(s));
  ok(await J(`HH.weak16.lent`) > 0, 'a clean hit in a fight opened the Eye by itself');
  }
  /* the Eye */
  await G(`(HH.oneEye16.close('test'),1)`);
  s = await J(`(()=>{const v=ents.find(e=>e.v&&e.type==='villager'&&!e.dead);if(!v)return null;const h=v.hidden,a=v.v.age,b=v.brawl;v.hidden=false;v.brawl=null;const calm=HH.weak16.shows(v);v.brawl={hp:20,hpMax:20,st:'guard',t:0,wind:0,cd:1,ko:0};v.v.age=30;const grown=HH.weak16.shows(v);v.v.age=9;const child=HH.weak16.shows(v);v.v.age=a;v.brawl=b;v.hidden=h;return{calm,grown,child}})()`); ok(s && !s.calm && s.grown && !s.child, 'shown on a man who fights you, not on people at peace, never on a child ' + JSON.stringify(s));
  await G(`(__new('husk',5),inv.bow=1,hotbar[sel]='bow',CB.holster=false,EAGLE1.S.lvl=4,P.pitch=0,HH.oneEye16.lend(9),1)`); await until(`(HH.oneEye16.left=CB.eagle=9,HH.oneEye16.k>.95&&HH.weak16.EL.some(m=>m.c==='beat'&&m.o>0))`); s = await J(`({beat:HH.weak16.EL.filter(m=>m.c==='beat'&&m.o>0).length,warm:HH.weak16.EL.filter(m=>m.c==='warm').length})`); console.log('   seen', JSON.stringify(s)); ok(s.beat === 1, 'with the Eye open its heart is seen'); await G(`(HH.oneEye16.left=CB.eagle=9,1)`); await page.screenshot({ path: path.join(OUTW, '1-heart.jpg'), type: 'jpeg', quality: 85 });
  await G(`(__new('husk',2.6),HH.oneEye16.left=CB.eagle=9,1)`); await page.waitForTimeout(1500); await G(`(HH.oneEye16.left=CB.eagle=9,1)`); await page.screenshot({ path: path.join(OUTW, '2-close.jpg'), type: 'jpeg', quality: 85 });
  /* the spots hang on the body as it is drawn, not on a height table: the glow stood in the air above a stooping head (28 Dec) */
  s = await J(`(()=>{const e=__hold.e,W=HH.weak16,K=W.drawn(e),b=W.at(e,W.find(e,'brain'),[0,0,0]),n=16;return{drawn:!!K,over:K?+(b[1]-K.m[n+13]).toFixed(3):null,side:K?+Math.hypot(b[0]-K.m[n+12],b[2]-K.m[n+14]).toFixed(3):null,table:+(b[1]-e.y-.935*e.def.h).toFixed(3)}})()`); console.log('   the head', JSON.stringify(s)); ok(s.drawn && s.over > .06 && s.over < .17 && s.side < .1, 'the head spot is in the head as it is drawn');
  s = await J(`(()=>{const e=__hold.e,p=HH.weak16.at(e,HH.weak16.find(e,'heart'),[0,0,0]),dx=p[0]-camEx,dz=p[2]-camEz;const y0=P.yaw,p0=P.pitch;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(p[1]-camEy,Math.hypot(dx,dz));const h=rayHover(55);P.yaw=y0;P.pitch=p0;return h&&h.part})()`); ok(s === 'heart', 'aiming at it finds the heart (' + s + ')');
  await G(`(HH.oneEye16.close('test'),1)`); ok(await until(`HH.weak16.EL.every(m=>!(m.o>0))`), 'the Eye shut: nothing is shown');
  /* what it costs with the Eye open and somebody in front (docs/PERFORMANCE-MISTAKES.md, question 9) */
  s = await J(`(()=>{const W=HH.weak16,E=HH.oneEye16,o=E.on;E.on=true;const T=(f,n)=>{const t=performance.now();for(let i=0;i<n;i++)f();return +((performance.now()-t)/n).toFixed(4)};const marks=T(()=>W.draw(),300);W.on=true;const a=T(()=>rayHover(40),300);W.on=false;const b=T(()=>rayHover(40),300);W.on=true;E.on=false;const shut=T(()=>W.draw(),300);E.on=o;return{marks,aim:+(a-b).toFixed(4),shut}})()`); console.log('   ms a picture', JSON.stringify(s));
  ok(s.marks < 1 && s.aim < .5 && s.shut < .02, 'the marks and the aim cost under a millisecond, and nothing with the Eye shut');
  ok(await J(`HH.weak16.err`) === null, 'no error in the module'); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
