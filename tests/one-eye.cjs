/* One Eye (055zzzzzzzg) on the virtual Xbox controller: Battle Focus and the Eagle Eye are one power. L3 + R3 slows the world to half, a fight to a third and back again; the kill camera and the Eye do not
   overwrite each other; the bow marks and looses with it; there is one store; an old save keeps what it had. Pictures: qa/one-eye/. Run: node tests/one-eye.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'one-eye'); fs.mkdirSync(OUT, { recursive: true });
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
  /* open ground, and nobody else about */
  await G(`(()=>{const sh=HH.shore18.state();for(const p of [P,sh.land,...sh.route]){if(!p)continue;const y=surfaceY(p.x,p.z);if(y<=SEA+1)continue;for(let i=0;i<48;i++){const a=i*Math.PI/24,fx=-Math.sin(a),fz=-Math.cos(a);let ok=true;for(let d=2;d<=14;d++){const h=surfaceY(p.x+fx*d,p.z+fz*d);if(h<=SEA+1||Math.abs(h-y)>1.5)ok=false}if(ok){Object.assign(P,{x:p.x,y:y+.01,z:p.z,vx:0,vy:0,vz:0,yaw:a,pitch:-.05});i=99;break}}if(P.x===p.x&&P.z===p.z)break}
    window.__t={sum:0,n:0};HH.on('tick:filter',function(r,dt){__t.sum+=dt;__t.n++;return r},{id:'test/eye',owner:'claudeA',order:999999});for(const e of ents)if(!e.v)e.dead=true;CORE.f=100;CORE.gf=0;P.hp=100;return 1})()`);
  const pace = async () => { await G(`(__t.sum=0,__t.n=0,1)`); await until(`__t.n>=8`); return J(`+(__t.sum/__t.n).toFixed(4)`); };
  const eye = () => J(`(()=>{const E=HH.oneEye16;return{on:E.on,fight:E.fight,left:+E.left.toFixed(1),slow:+(VB.slow||1).toFixed(3),focus:Math.round(CORE.f),why:E.why,err:E.err,cls:['eagle','focus'].filter(c=>document.body.classList.contains(c)).join(' ')}})()`);
  const p0 = await pace(); let s;
  await G(`(CORE.f=100,1)`); await press(); await until(`HH.oneEye16.on`); const l0 = await J(`HH.oneEye16.left`); await until(`VB.slow>0&&VB.slow<.51`); const p1 = await pace(); s = await eye(); console.log('   calm', JSON.stringify(s), 'step', p0, '->', p1);
  ok(s.on && !s.fight && s.slow === .5 && s.cls === 'eagle', 'L3 + R3 opens it; nobody fights, so the world is at half speed');
  ok(p1 < p0 * .62 && p1 > p0 * .38, 'the island really runs at half: ' + (p1 / p0).toFixed(2));
  ok(l0 > 12 && l0 <= 14 && s.focus >= 83 && s.focus <= 86, 'it lasts 14 s and costs 15 focus (' + l0.toFixed(1) + ' s, ' + s.focus + ')'); await shot('1-calm');
  /* its seconds are real ones */
  { const a = await J(`[HH.oneEye16.left,performance.now()]`); await page.waitForTimeout(1500); const b = await J(`[HH.oneEye16.left,performance.now()]`), r = (a[0] - b[0]) / ((b[1] - a[1]) / 1000); console.log('   Eye seconds a second', r.toFixed(2)); ok(b[0] < a[0] && r < 1.1, 'its time runs on the real clock or slower on a slow machine, not twice as fast'); }
  /* somebody attacks */
  await G(`(()=>{const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),x=P.x+fx*6,z=P.z+fz*6,e=spawnMob('husk',x,surfaceY(x,z),z);e.hostile=true;window.__foe=e;HH.oneEye16.left=CB.eagle=13;return 1})()`);
  await until(`HH.oneEye16.fight&&VB.slow<.34`); s = await eye(); console.log('   fight', JSON.stringify(s)); ok(s.fight && s.slow < .34 && s.slow > .32 && /focus/.test(s.cls), 'a Pale One comes at her: the same Eye goes to a third, by itself'); await shot('2-fight');
  { const r = await J(`(()=>{const o=[];VB.slow=.2;o.push(VB.slow);VB.slow=.7;o.push(+VB.slow.toFixed(2));VB.slow=0;o.push(+VB.slow.toFixed(2));return o})()`); ok(r[0] === .2 && r[1] === .33 && r[2] === .33, 'the kill camera and the Eye share the clock, the slowest counts ' + JSON.stringify(r)); }
  { const r = await J(`(()=>{CORE.f=50;focusGain(10);return [CORE.f,FOC.v]})()`); ok(r[0] === 55 && r[1] === 55, 'a hit gives focus back to the one store ' + JSON.stringify(r)); }
  await G(`(__foe.dead=true,__foe.hidden=true,CB.lock=null,CB.engaged=null,HH.oneEye16.left=CB.eagle=13,1)`); await until(`!HH.oneEye16.fight&&VB.slow>.49`); s = await eye(); ok(s.on && !s.fight && s.slow === .5, 'the fight over, it goes back to calm and stays open ' + JSON.stringify(s));
  await press(); await until(`!HH.oneEye16.on&&!VB.slow`); s = await eye(); ok(!s.on && s.slow === 1 && s.cls === '', 'both sticks again: it shuts and the world comes back ' + JSON.stringify(s));
  /* V on a keyboard */
  await G(`(CORE.f=100,1)`); await page.keyboard.press('KeyV'); await until(`HH.oneEye16.on`); ok(await J(`HH.oneEye16.on`), 'V opens the same Eye'); await page.keyboard.press('KeyV'); await until(`!HH.oneEye16.on`); ok(!await J(`HH.oneEye16.on`), 'and shuts it');
  /* the bow: mark two, loose once */
  await G(`(()=>{CORE.f=100;inv.arrow=9;const id=Object.keys(ITEMS).find(k=>ITEMS[k].tool&&ITEMS[k].tool.type==='bow');inv[id]=1;hotbar[0]=id;cbSetSel(0);CB.holster=false;window.__two=[-1,1].map(s=>{const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),x=P.x+fx*11-fz*s*1.4,z=P.z+fz*11+fx*s*1.4,e=spawnMob('husk',x,surfaceY(x,z),z);e.hostile=true;e.hp=200;return e});return 1})()`);
  await press(); await until(`HH.oneEye16.on`);
  /* where both can really be seen: a hump of ground or a trunk stood before one of them on some islands, and nobody can mark what they cannot see. So she turns, a step at a time, until there is clear ground to both sides */
  s = await J(`(()=>{const yaw=P.yaw,clear=(w,s,d)=>{const fx=-Math.sin(w),fz=-Math.cos(w),x=P.x+fx*d-fz*s*1.4,z=P.z+fz*d+fx*s*1.4,y=surfaceY(x,z);return rayClear(camEx,camEy,camEz,x,y+1.08,z)&&rayClear(camEx,camEy,camEz,x,y+1.5,z)?[x,y,z]:null};
    for(let k=0;k<36;k++)for(const d of [11,9,7,5]){const w=yaw+k*Math.PI/18,a=clear(w,-1,d),b=clear(w,1,d);if(!a||!b)continue;P.yaw=w;P.pitch=0;[a,b].forEach((q,i)=>{const e=__two[i];e.x=q[0];e.y=q[1];e.z=q[2];e.vx=e.vz=0});return{turned:k*10,away:d}}return{turned:-1}})()`); console.log('   both in sight', JSON.stringify(s)); await page.waitForTimeout(150);
  s = await J(`(()=>{CB.aim={t:.9};const bow=!!cbBow();for(const e of __two)paintAt({e,part:'chest'});return{bow,marks:FOC.marks.length,arrows:inv.arrow,cap:focCap(),seen:__two.map(e=>{const p=partPt(e,'chest');return[+Math.hypot(e.x-P.x,e.z-P.z).toFixed(1),!!rayClear(camEx,camEy,camEz,p[0],p[1],p[2]),!!e.dead]})}})()`); console.log('   bow', JSON.stringify(s)); ok(s.bow && s.marks === 2, 'with the bow drawn two are marked'); await page.waitForTimeout(300); await shot('3-marks');
  /* what each has just before it: their strength has a ceiling, so a number given to them proves nothing */ await G(`(window.__hp0=__two.map(e=>e.hp),CB.aim=CB.aim||{t:.9},cbFire(),1)`); await until(`!FOC.volley&&!HH.oneEye16.on`, 40000); s = await J(`{arrows:inv.arrow,hp:__two.map(e=>Math.round(e.hp)),had:__hp0.map(Math.round),on:HH.oneEye16.on,why:HH.oneEye16.why}`); console.log('   volley', JSON.stringify(s)); ok(s.arrows === 7 && s.hp.every((h, i) => h < s.had[i]) && !s.on && s.why === 'volley', 'one loosing sends an arrow to each, and that ends it');
  await G(`(__two.forEach(e=>{e.dead=true;e.hidden=true}),CB.aim=null,CB.lock=null,1)`);
  /* too tired; a scene; a moment lent */
  await G(`(CORE.f=5,1)`); await press(); await page.waitForTimeout(1200); ok(!await J(`HH.oneEye16.on`), 'too tired: it stays shut');
  await G(`(HH.oneEye16.lend(2),1)`); s = await eye(); ok(s.on && s.left > 0 && s.left <= 2 && s.focus <= 6, 'a moment of it can be lent for nothing ' + JSON.stringify(s)); await until(`!HH.oneEye16.on`); ok(await J(`HH.oneEye16.why`) === 'spent', 'and it runs out');
  /* saves */
  s = await J(`(()=>{CORE.f=42;const d=extSave(),one=d.eagle1.one,o=[];extLoad(JSON.parse(JSON.stringify(d)));o.push(Math.round(CORE.f));const old=JSON.parse(JSON.stringify(d));delete old.eagle1.one;old.c3.f=20;old.c3.fv=80;extLoad(old);o.push(Math.round(CORE.f));return{one,o}})()`); ok(s.one === 1 && s.o[0] === 42 && s.o[1] === 80, 'a save keeps the store; an old one keeps the fuller of its two meters ' + JSON.stringify(s));
  ok(await J(`HH.oneEye16.err`) === null, 'the module reports no error'); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
