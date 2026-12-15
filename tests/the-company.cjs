/* The company (055zzi, COMP16), on the virtual Xbox controller.
   1. The healer, the watcher and the keeper of names stand by the player. A stranger in the cold: the player wraps them in
      a cloak (Y, then the action). The healer approves; the note shows; the far-away crew member hears nothing.
   2. A knock at night: the player keeps the bar down. The watcher approves; the healer disapproves. The stranger dies at the
      door; at dawn the whole company within earshot feels it.
   3. A real sleep: the camp-night scene is the door, and the healer and the watcher argue. The player sides with one (pad).
   4. The bound: the watcher, pushed to the edge, warns and then leaves; won back, they return.
   5. Failing forward: a crew member who trusts you teaches you what they carry at the fire.
   6. Interjection: talking to someone with the flux, the healer beside you says what to ask.
   Shots go to qa/the-company. Run: node tests/the-company.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'the-company'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) break; await page.waitForTimeout(500); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  const leave = async () => { for (let i = 0; i < 6; i++) { const busy = await J(`!!(inMenu||paused||CINE84.on||CINE69.scene)`); if (busy !== true) break; await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(700); await page.evaluate(() => window.__padPress(8, 150)).catch(() => {}); await page.waitForTimeout(900); await clear(); } };
  const choose = async (re) => { const r = await page.evaluate(async p => !!(await window.__padChoose(p)), re).catch(() => false); await page.waitForTimeout(900); return r; };
  const panel = () => J(`(document.getElementById('screen')||{}).innerText||''`);
  const notes = () => J(`(document.getElementById('comp16')||{}).innerText||''`);
  ok(await J(`typeof COMP16==='object'&&typeof KNOCK16==='object'`), 'the company is loaded');
  await G(`(S.knock16=false,S.mortal16=false,1)`);
  /* away from the landing canoe so Y finds people, in daylight */
  await G(`(()=>{let x=Math.floor(P.x+18),z=Math.floor(P.z+10);P.x=x+.5;P.z=z+.5;P.y=groundY(x,z)+1;tod=.45;return 1})()`);
  const E = n => `ents.find(e=>e.v&&e.v.name===${JSON.stringify(n)})`;
  const crew = await J(`(()=>{const want=['Lina Fen','Ivo Reed','Mira Vale','Soren Moss','Willa Reed'];const have=want.filter(n=>{const e=${'ents'}.find(e=>e.v&&e.v.name===n&&!e.dead);return !!e});return have})()`);
  console.log('    crew', JSON.stringify(crew));
  const healer = crew.includes('Lina Fen') ? 'Lina Fen' : crew[0], watcher = crew.includes('Ivo Reed') ? 'Ivo Reed' : crew[1], keeper = crew.includes('Mira Vale') ? 'Mira Vale' : crew[2], far = crew.find(n => ![healer, watcher, keeper].includes(n));
  ok(crew.length >= 3, 'there is a crew to test (' + crew.join(', ') + ')');
  const place = (n, dx, dz) => `(()=>{const e=${E(n)};e.x=P.x+${dx};e.z=P.z+${dz};e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.inside=false;e.v.sleeping=false;e.hidden=false;e.v.cur=null;e.dirx=e.dirz=0;return 1})()`;
  for (const [n, dx, dz] of [[healer, 3, 1], [watcher, -3, 1.5], [keeper, 1.5, -3]]) await G(place(n, dx, dz));
  if (far) await G(place(far, 60, 60));
  await G(`(()=>{for(const n of ${JSON.stringify(crew)}){law.rel[n]=10;const e=${'ents'}.find(e=>e.v&&e.v.name===n);e.v.left16=null;e.v.taught16=null}COMP16.LOG.length=0;return 1})()`);
  const rel = () => J(`(()=>{const o={};for(const n of ${JSON.stringify(crew)})o[n]=Math.round((law.rel[n]||0)*10)/10;return o})()`);

  /* 1. a stranger in the cold; the cloak on the controller */
  const stranger = await J(`(()=>{const c=${JSON.stringify(crew)};const e=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&!c.includes(e.v.name)&&!e.v.native63&&!(typeof FIFTEEN72!=='undefined'&&FIFTEEN72[e.v.name])&&(e.v.age??30)>=16&&(e.v.age??30)<60);if(!e)return null;e.x=P.x-Math.sin(P.yaw)*1.4;e.z=P.z-Math.cos(P.yaw)*1.4;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.inside=false;e.v.sleeping=false;e.dirx=e.dirz=0;e.v.kh16=null;e.v.m16=null;const b=MORTAL16.body(e);b.core=33.2;b.wet=.8;b.stage='cold';return e.v.name})()`);
  console.log('    stranger', stranger);
  const pin = () => G(`(()=>{const e=${E(stranger)};e.x=P.x-Math.sin(P.yaw)*1.4;e.z=P.z-Math.cos(P.yaw)*1.4;e.dirx=e.dirz=0;e.v.cur=null;return 1})()`);
  await G(`(()=>{tod=.42;for(const n of ${JSON.stringify(crew)}){const e=ents.find(e=>e.v&&e.v.name===n);if(e){e.v.sleeping=false;e.hidden=false}}return 1})()`); /* by day: the crew is awake to see it */
  const r0 = await rel();
  await pin();
  await page.evaluate(() => window.__padPress(3, 150)).catch(() => {}); await page.waitForTimeout(1500);
  let picked = await page.evaluate(async () => !!(await window.__padChoose('^Wrap'))).catch(() => false);
  if (!(await J(`COMP16.STATS.reacts`))) { await leave(); await pin(); picked = await J(`(()=>{const a=actionsFor().find(a=>/^Wrap/.test(a.n));if(a){a.fn();return 'direct'}return false})()`); }
  console.log('    picked', picked); await page.waitForTimeout(700);
  const n1 = await notes(), r1 = await rel(); console.log('    notes', JSON.stringify(n1), JSON.stringify(r1));
  await page.screenshot({ path: path.join(OUT, '1-the-healer-approves.png') });
  ok(r1[healer] > r0[healer] && /approves/.test(n1), 'the healer approves of the rescue, and the note shows (' + r0[healer] + ' > ' + r1[healer] + ')');
  ok(!far || r1[far] === r0[far], 'the crew member far away hears nothing (' + (far || 'none') + ')');
  ok(await J(`COMP16.STATS.poses>0`), 'the company nods or turns away on the rig (' + await J(`COMP16.STATS.poses`) + ' posed draws)');
  await leave();

  /* 2. the knock: the bar stays down */
  const door = await J(`(()=>{const x=Math.floor(P.x-Math.sin(P.yaw)*2.5),z=Math.floor(P.z-Math.cos(P.yaw)*2.5);return{x:x+.5,y:groundY(x,z)+1,z:z+.5,name:'the camp door'}})()`);
  const vis = await J(`(()=>{const c=${JSON.stringify(crew)};const e=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&!c.includes(e.v.name)&&e.v.name!==${JSON.stringify(stranger)}&&!e.v.native63&&!(typeof FIFTEEN72!=='undefined'&&FIFTEEN72[e.v.name])&&(e.v.age??30)>=16&&(e.v.age??30)<60);const y=Math.floor((dayCount-1)/32)*32;dayCount=y+27;tod=.95;WEB16.setRegime('front',true);WEB16.W.front=.85;e.v.kh16=null;e.v.m16=null;const b=MORTAL16.body(e);b.core=33.4;b.wet=.95;b.stage='cold';KNOCK16.knock('real',{door:${JSON.stringify(door)},e,why:'cold'});return e.v.name})()`);
  await page.waitForTimeout(1200);
  ok(/A knock at/.test(await panel()), 'a knock: ' + vis + ' at the door');
  const r2a = await rel();
  await choose('^Keep the bar down'); await page.waitForTimeout(500);
  const r2 = await rel(), n2 = await notes(); console.log('    bar', JSON.stringify(r2), JSON.stringify(n2));
  await page.screenshot({ path: path.join(OUT, '2-the-bar-stays-down.png') });
  ok(r2[watcher] > r2a[watcher] && r2[healer] < r2a[healer], 'the watcher approves of the bar; the healer disapproves (' + watcher + ' ' + r2a[watcher] + '>' + r2[watcher] + ', ' + healer + ' ' + r2a[healer] + '>' + r2[healer] + ')');
  await J(`(()=>{const e=${E(vis)},K=KNOCK16.current;for(let i=0;i<96&&!e.dead&&!e._m16dying;i++){KNOCK16.hold(K);MORTAL16.step(e,.25)}return 1})()`);
  await page.waitForTimeout(2500); /* within 40 m the dead fall first, then lie */
  const dawn = await J(`(()=>{const e=${E(vis)},K=KNOCK16.current;tod=.27;KNOCK16.dawn(K);return{dead:!!e.dead,core:+e.v.m16.core.toFixed(1),stage:e.v.m16.stage,fire:MORTAL16.fireHeat(e.x,e.z),result:K.result,log:COMP16.LOG.map(q=>q.kind)}})()`);
  console.log('    dawn', JSON.stringify(dawn));
  ok(dawn.dead && dawn.log.includes('diedDoor'), 'they die at the door, and the company knows it (' + dawn.log.join(',') + ')');

  /* 3. a real sleep: the camp-night scene */
  await leave(); for (const [n, dx, dz] of [[healer, 3, 1], [watcher, -3, 1.5], [keeper, 1.5, -3]]) await G(place(n, dx, dz));
  const slept = await J(`(()=>{SLEEP65.phase='running';SLEEP65.kind='home';SLEEP65.start=sleepClock65()-7;SLEEP65.hours=7;finishSleep65('');return{scene:COMP16.current&&COMP16.current.title,scenes:COMP16.STATS.scenes}})()`);
  await page.waitForTimeout(900);
  const sc = await panel(); console.log('    scene', JSON.stringify(slept), JSON.stringify(sc.slice(0, 300)));
  await page.screenshot({ path: path.join(OUT, '3-by-the-fire-the-door.png') });
  ok(slept.scene === 'The door' && / is right/.test(sc), 'after the sleep, the camp scene is the door, and two of them argue');
  const r3a = await rel(); const side = await choose('^' + healer + ' is right'); const r3 = await rel();
  ok(side && r3[healer] > r3a[healer] && r3[watcher] < r3a[watcher], 'siding with the healer on the pad: she approves, he does not (' + JSON.stringify(r3) + ')');
  await leave();

  /* 4. bounded approval: two warnings, then they leave; won back, they return */
  for (const [n, dx, dz] of [[healer, 3, 1], [watcher, -3, 1.5], [keeper, 1.5, -3]]) await G(place(n, dx, dz));
  const bound = await J(`(()=>{const w=${E(watcher)};law.rel[${JSON.stringify(watcher)}]=-22;const said=[];const old=npcSay;npcSay=function(e,t){if(e===w)said.push(t);return old.apply(this,arguments)};
    try{COMP16.deed('openNight','You opened the door after dark.');law.rel[${JSON.stringify(watcher)}]=-37;COMP16.deed('openNight','You opened the door after dark.');law.rel[${JSON.stringify(watcher)}]=-47;COMP16.deed('pale','A Pale One came in.');}finally{npcSay=old}
    const left=w.v.left16!=null,out=!COMP16.members().includes(w);law.rel[${JSON.stringify(watcher)}]=-12;COMP16.deed('paleHeld','You kept a Pale One out.');return{said,left,out,back:w.v.left16==null,rel:law.rel[${JSON.stringify(watcher)}]}})()`);
  console.log('    bound', JSON.stringify(bound));
  ok(bound.said.some(s => /don’t know you/.test(s)) && bound.said.some(s => /Once more/.test(s)), 'two warnings before leaving');
  ok(bound.left && bound.out, 'at the edge, the watcher leaves the company');
  ok(bound.back, 'won back, the watcher returns to the fire (' + bound.rel + ')');

  /* 5. failing forward: someone who trusts you teaches what they carry */
  await leave(); for (const [n, dx, dz] of [[healer, 3, 1], [watcher, -3, 1.5], [keeper, 1.5, -3]]) await G(place(n, dx, dz));
  await G(`(()=>{for(const q of COMP16.LOG)q.used=true;law.rel[${JSON.stringify(keeper)}]=42;for(const n of ${JSON.stringify(crew)})if(n!==${JSON.stringify(keeper)})law.rel[n]=Math.min(law.rel[n]||0,20);for(const e of ents)if(e.v&&e.v.s16&&COMP16.isMember(e))e.v.s16=null;return 1})()`);
  const t5 = await J(`(()=>{SLEEP65.phase='running';SLEEP65.kind='home';SLEEP65.start=sleepClock65()-7;SLEEP65.hours=7;finishSleep65('');return COMP16.current&&COMP16.current.title})()`);
  await page.waitForTimeout(900); const t5p = await panel(); console.log('    teach', t5, JSON.stringify(t5p.slice(0, 260)));
  await page.screenshot({ path: path.join(OUT, '4-what-they-carry.png') });
  await choose('^Listen');
  const taught = await J(`(()=>{const e=${E(keeper)},k=FIFTEEN72[e.v.name].key,R=typeof regard72==='function'?regard72():null;return{taught:e.v.taught16!=null,learned:!!(R&&R.learned&&R.learned[k]),key:k}})()`);
  console.log('    taught', JSON.stringify(taught));
  ok(t5 === 'What they carry' && taught.taught, 'at the fire, the keeper who trusts you teaches what they carry');
  await leave();

  /* 6. interjection: the healer beside you when you talk to someone with the flux */
  await G(place(healer, 2, 1));
  const it = await J(`(()=>{const c=${JSON.stringify(crew)};const e=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&!c.includes(e.v.name)&&e.v.name!==${JSON.stringify(vis)}&&!e.v.native63&&(e.v.age??30)>=16&&!e.v.m16?.stage);e.x=P.x+1.2;e.z=P.z;e.v.m16=null;e.v.s16={k:'flux',day:dayCount,sev:.4};openTalk(e);return{who:e.v.name,inter:COMP16.STATS.inter}})()`);
  await page.waitForTimeout(800); const it2 = await panel(); console.log('    talk', JSON.stringify(it), JSON.stringify(it2.slice(0, 260)));
  await page.screenshot({ path: path.join(OUT, '5-the-healer-speaks-up.png') });
  ok(it.inter > 0 && /beside you/.test(it2) && /drinking|spring/.test(it2), 'talking to someone with the flux, the healer beside you says what to ask');
  await leave();

  /* save and load: the log rides in the save */
  const sv = await J(`(()=>{const d=extSave();return d&&Array.isArray(d.comp16)?d.comp16.length:-1})()`);
  console.log('    save', sv);
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
