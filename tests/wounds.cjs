/* Wounds and blood (055zzzzze-i: WOUND16, WMOTION16, BLOOD16, BLEED16, THINGS16), on the virtual Xbox controller.
   - The player strikes someone with a sword on the controller (RT): the wound is where the blow landed and of its kind, drops fly.
   - The vessel decides how it leaves: an artery comes in beats and flies, a vein runs without a jet, a graze only beads, a deep stab
     bleeds mostly inside.
   - Gravity decides where it goes: the stain on the clothes lies below the wound, and grows with time.
   - Whoever stood near has drops on their own clothes; the hand that holds the wound is red.
   - When the heart stops the jets stop; a body only drains from its low side.
   - Ground: soil and grass drink it and lose it in days, sand soonest, stone and wood keep it; rain and washing take it away.
   - Trunks, boulders and walls keep what hits them.
   - Eating someone alive, chosen on the controller: the player's hands, mouth and front are red after it.
   - Saved and loaded again, everything is still there.
   Run: node tests/wounds.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'wounds'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.LIMIT * 1000 || 850000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 90000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const press = (b, ms) => page.evaluate(([b, m]) => window.__padPress(b, m), [b, ms || 160]).catch(() => {});
  const clear = async () => { for (let i = 0; i < 6; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|Not now|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(window.__padChoose && await window.__padChoose('^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|Not now|Skip)'))) b.click(); return true; }).catch(() => false); if (!open) break; await page.waitForTimeout(500); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 1) break; await clear(); await press(0, 120); await page.waitForTimeout(2000); }
  await clear();
  ok(await J(`[WOUND16.on,BLOOD16.on,BLEED16.on,THINGS16.on].every(Boolean)&&!WOUND16.err&&!BLOOD16.err&&!BLEED16.err&&!THINGS16.err`), 'the wound and blood modules are loaded ' + JSON.stringify(await J(`[WOUND16.err,BLOOD16.err,BLEED16.err,THINGS16.err]`)));

  /* an open place, a grown settler in front, a sword in hand */
  const who = await J(`(()=>{tod=.45;S.mortal16=false;const L=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.native63&&(e.v.age??30)>=20&&(e.v.age??30)<60);window.__a=L[0];window.__b=L[1];window.__c=L[2];window.__d=L[3];window.__t=L[4];
    /* the flattest meadow on this island that is dry, open and away from people */
    const best=(()=>{let b=null,bs=1e9;for(let x=16;x<SX-16;x+=3)for(let z=16;z<SZ-16;z+=3){const y=surfaceY(x,z);if(!(y>2)||HH.bleed16.kindAt(x,z,y)>1)continue;let d=0,ok=true;for(let i=0;i<24&&ok;i++){const R=[5.5,3.6,2][i%3],X=x+Math.cos(i*.785)*R,Z=z+Math.sin(i*.785)*R,Y=surfaceY(X,Z);d=Math.max(d,Math.abs(Y-y));if(d>.6||waterAt(X,Y+.2,Z)||solidAt(Math.floor(X),Math.floor(y+1.2),Math.floor(Z)))ok=false}if(!ok||treeCanopies.some(c=>Math.hypot(c.x-x,c.z-z)<5))continue;let near=99;for(const e of ents)if(!L.slice(0,5).includes(e))near=Math.min(near,Math.hypot(e.x-x,e.z-z));const s=d*20+Math.max(0,24-near)+(HH.bleed16.kindAt(x,z,y)?0:4);if(s<bs){bs=s;b=[x,y,z]}}return b})();
    const[x,y,z]=best||[P.x,P.y,P.z];window.__at=[x,y,z];window.__found=!!best;P.x=x;P.y=y;P.z=z;P.yaw=0;P.pitch=-.1;
    window.__pin=(e,dx,dz,yaw)=>{e.x=x+dx;e.z=z+dz;e.y=surfaceY(e.x,e.z);e.yaw=yaw;e.vx=e.vz=0;e.fleeT=0;e.v.sleeping=false;e.hidden=false;e._pin=[e.x,e.y,e.z,yaw]};
    HH.on('tick:filter',function(r){for(const e of[__a,__b,__c,__d,__t])if(e&&e._pin&&!e.dead){e.x=e._pin[0];e.y=e._pin[1];e.z=e._pin[2];e.yaw=e._pin[3];if(e._pinHp)e.hp=Math.max(e.hp,e._pinHp)}return r},{id:'claudeA/test-pin'+Math.random(),owner:'claudeA',order:99999});
    __a._pinHp=60;__pin(__a,0,-1.35,Math.PI);giveItem('sword_2',1);hotbar[sel]='sword_2';CB.holster=false;return{at:[x,z,__found],name:__a.v.name,uid:HH.wounds16.uidOf(__a),grass:HH.bleed16.NAME[HH.bleed16.kindAt(x,z,y)]}})()`);
  console.log('    struck', JSON.stringify(who));
  await page.waitForTimeout(2500);

  /* the controller strikes */
  let w = null; const hits0 = await J('BLEED16.hits'); for (let i = 0; i < 14; i++) { await press(7, 170); await page.waitForTimeout(700); w = await J(`HH.wounds16.of(${who.uid}).w.map(w=>({k:w.k,z:w.z,v:w.v,ves:w.ves,by:w.by}))`); if (Array.isArray(w) && w.length > 2) break; }
  console.log('    wounds', JSON.stringify(w));
  ok(Array.isArray(w) && w.length && w.every(q => /cut|stab|chop|blunt/.test(q.k)) && w.some(q => /cut|stab|chop/.test(q.k)), 'a sword stroke on the controller leaves blade wounds (' + (w || []).map(q => q.k + ' ' + q.z).join(', ') + ')');
  await page.waitForTimeout(2500);
  const mapOf = u => `HH.blood16.sum(${u})`;
  const me = await J('playerDNA().uid'), s1 = await J(`{on:${mapOf(who.uid)},me:${mapOf(me)},landed:BLEED16.landed,hits:BLEED16.hits,stains:HH.bleed16.list.length}`);
  console.log('    stains', JSON.stringify(s1));
  if (!s1.me) console.log('    why not', JSON.stringify(await J(`(()=>{const u=playerDNA().uid,b=HH.blood16.bones.get(u),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),h=BLEED16.hits;for(let i=0;i<10;i++)HH.bleed16.emit(P.x+fx*.8,P.y+1.2,P.z+fz*.8,-fx*4,.8,-fz*4,6,null);for(let i=0;i<8;i++)HH.bleed16.step(.05);return{riding:!!P.riding,third:thirdPerson63(),b:b&&[Math.round(performance.now()-b.t),b.x-P.x,b.y-P.y,b.z-P.z,b.B[13]-P.y],hit:BLEED16.hits-h,sum:HH.blood16.sum(u),by:[...HH.blood16.by.keys()],u,at:[P.x-__at[0],P.y-__at[1],P.z-__at[2]],w:waterAt(P.x,P.y+.15,P.z)}})()`)));
  ok(s1.on > 200, 'it stains the clothes of the one who was struck');
  ok(s1.landed > 0 && s1.stains > 0, 'drops reach the ground');
  ok(s1.me > 0 && s1.hits > hits0, 'and some come back on the one who struck');
  await page.screenshot({ path: path.join(OUT, '1-struck.png') });

  /* four wounds side by side: neck artery, vein, graze, deep stab */
  await G(`(()=>{__a._pin=null;__a.x+=30;const F=[0,-1];__pin(__a,30,0,0);__pin(__b,-2.4,-4.4,Math.PI);__pin(__c,-.8,-4.4,Math.PI);__pin(__d,.8,-4.4,Math.PI);__pin(__t,2.4,-4.4,Math.PI);for(const e of[__b,__c,__d,__t])e._pinHp=60;P.yaw=0;P.pitch=-.12;return 1})()`);
  for (let i = 0; i < 30; i++) { if (await J(`[__b,__c,__d,__t].every(e=>{const b=HH.blood16.bones.get(HH.wounds16.uidOf(e));return b&&performance.now()-b.t<2500})`) === true) break; await page.waitForTimeout(1000); }
  const four = await J(`(()=>{const W=HH.wounds16,F=[0,-1],A=(e,z,k,v,o)=>{const w=W.add(e,z,F,k,v,o);return[W.uidOf(e),w&&W.of(W.uidOf(e)).w.length]};const r=[A(__b,'neck','cut',.95,{a:.2}),A(__c,'arm','cut',.6,{h:.62,right:true}),A(__d,'arm','scrape',.5,{h:.7,right:true}),A(__t,'gut','stab',.9,{h:.14})];const ws=[__b,__c,__d,__t].map(e=>{const l=W.of(W.uidOf(e)).w;return l[l.length-1]});window.__ws=ws;ws[0].ves='artery';ws[1].ves='vein';return r})()`);
  const flow = async sec => { const o = []; for (let i = 0; i < sec * 5; i++) { const r = await J(`(()=>{const j=BLEED16.jets,b=BLEED16.beats;for(let i=0;i<4;i++)HH.bleed16.step(.05);return[BLEED16.jets-j,BLEED16.beats-b]})()`); o.push(r); } return o; };
  const fl = await flow(6), jets = fl.reduce((a, r) => a + (r[0] || 0), 0), beats = fl.reduce((a, r) => a + (r[1] || 0), 0);
  await page.waitForTimeout(1500);
  const f4 = await J(`(()=>{const L=${JSON.stringify(four)}.map(q=>q[0]),q=L.map(u=>HH.blood16.sum(u));return{tot:q,ves:__ws.map(w=>w.ves),loss:L.map(u=>+HH.wounds16.of(u).loss.toFixed(4))}})()`);
  console.log('    four', JSON.stringify(f4), 'jets', jets, 'beats', beats);
  ok(jets > 4 && beats >= 5 && fl.some(r => r[0] === 0), 'the artery comes in beats, with gaps between (' + jets + ' jets over ' + beats + ' heartbeats)');
  ok(f4.tot[0] > f4.tot[1] && f4.tot[1] > f4.tot[2] * 2, 'the clothes take most from an artery, less from a vein, almost nothing from a graze (' + f4.tot.slice(0, 3).join(' > ') + ')');
  ok(f4.ves[3] === 'inside' && f4.tot[3] > 0 && f4.tot[3] < f4.tot[1] && f4.loss[3] > f4.loss[1] * .8, 'a deep stab shows little and bleeds inside (' + f4.tot[3] + ' on the cloth, ' + f4.loss[3] + ' lost)');
  /* gravity: the mean height of the blood on the trunk against the wound's */
  const low = await J(`(()=>{const m=HH.blood16.by.get(${four && four[0] && four[0][0]}),q=m&&m.q,R=HH.blood16.REG[0];if(!q)return null;let s=0,n=0;for(let y=0;y<R.h;y++)for(let x=0;x<R.w;x++){const v=q.wet[(R.y+y)*256+R.x+x]+q.dry[(R.y+y)*256+R.x+x];if(v>0){s+=v*y;n+=v}}const w=__ws[0];return{row:n?+(s/n).toFixed(1):null,wound:+((R.t-w.y/m.K)/R.r*R.h).toFixed(1)}})()`);
  console.log('    gravity', JSON.stringify(low));
  ok(low && low.row > low.wound + 2, 'it runs down: the stain lies below the wound');
  await page.waitForTimeout(1500); await page.screenshot({ path: path.join(OUT, '2-artery-vein-graze-stab.png') });

  /* the heart stops */
  await G(`(HH.wounds16.of(${four[0][0]}).dead=HH.wounds16.now(),1)`); await flow(8); const j8 = await J('BLEED16.jets'); await flow(3);
  ok(await J('BLEED16.jets') === j8, 'no more jets once the heart has stopped');

  /* ground: the same pool everywhere, days later */
  const gr = await J(`(()=>{const B=HH.bleed16,L=B.list,o={};const p=__at;for(const k of[0,1,2,3,4]){const s=B.add(p[0]+k*.9,p[1],p[2]+6,k,200000,{p:1});s.t-=6;s.__k=k}return 1})()`);
  await J(`(()=>{for(let i=0;i<26;i++)HH.bleed16.step(.05);return 1})()`);
  const left = await J(`HH.bleed16.list.filter(s=>s.__k!==undefined).map(s=>HH.bleed16.NAME[s.__k])`); console.log('    after six days', JSON.stringify(left));
  ok(Array.isArray(left) && left.includes('stone') && left.includes('wood') && !left.includes('black sand') && !left.includes('grass'), 'after six days it is gone from sand and grass, and still on stone and wood');

  /* a trunk and a wall */
  const wall = await J(`(()=>{const B=HH.bleed16,x0=Math.floor(__at[0])+3,z0=Math.floor(__at[2])+8,y0=Math.floor(surfaceY(x0+.5,z0+.5));const was=[];for(let h=0;h<3;h++){was.push(get(x0,y0+h,z0));setBlock(x0,y0+h,z0,BID.stone||BID.cobble)}const n0=HH.bloodThings16.list.length;for(let i=0;i<40;i++)B.emit(x0-.5,y0+1.3,z0+.5,2.6,.4+Math.random()*.6,(Math.random()-.5)*.5,60,null);for(let i=0;i<20;i++)B.step(.05);const r=HH.bloodThings16.list.slice(n0).map(s=>[+s.nx.toFixed(1),s.k,s.V|0]);for(let h=0;h<3;h++)setBlock(x0,y0+h,z0,was[h]);return r})()`);
  console.log('    wall', JSON.stringify(wall)); ok(Array.isArray(wall) && wall.length > 0 && wall[0][0] === -1 && wall[0][2] > 500, 'a wall keeps what is thrown against it, on the side it came from');

  /* save and load */
  const sv = await J(`(()=>{const d=JSON.parse(JSON.stringify(extSave()));const a=[HH.bleed16.list.length,HH.wounds16.by.size,HH.bloodThings16.list.length,HH.blood16.by.size];const b=[(d.stain16||[]).length,(d.wound16||[]).length,(d.thing16||[]).length,(d.blood16||[]).length];return{a,b,kb:Math.round(JSON.stringify([d.stain16,d.wound16,d.thing16,d.blood16]).length/1024)}})()`);
  console.log('    save', JSON.stringify(sv)); ok(sv.b && sv.b.every(n => n > 0) && sv.b[0] === Math.min(260, sv.a[0]), 'wounds, stained clothes and stained ground are in the save (' + sv.kb + ' KB)');

  /* washing */
  await J(`(()=>{const u=playerDNA().uid;HH.bleed16.red(u,1,{hands:1,arms:1,front:1});for(let i=0;i<12;i++)HH.bleed16.step(.05);return 1})()`); await page.waitForTimeout(2500); await page.screenshot({ path: path.join(OUT, '4-own-hands.png') });
  const fp = await J(`HH.blood16.fp`); console.log('    own hands', JSON.stringify(fp)); ok(fp && fp.r > .2, 'the hand on screen carries the blood (' + (fp && fp.r.toFixed(2)) + ')');
  const wash = await J(`(()=>{const u=playerDNA().uid;const a=HH.blood16.sum(u);hyg107Wash(P,'basin');for(let i=0;i<30;i++)HH.bleed16.step(.05);const b=HH.blood16.sum(u);hyg107Wash(P,'tub');return[a,b,HH.blood16.sum(u)]})()`);
  console.log('    wash', JSON.stringify(wash)); ok(wash[0] > 0 && wash[1] > 0 && wash[1] < wash[0] * .8 && wash[2] === 0, 'a basin takes some of the blood off the player, a bath all of it (' + wash.join(' > ') + ')');

  /* eaten alive, on the controller */
  await G(`(()=>{for(const e of[__b,__c,__d]){e._pin=null;e.x+=40;e.z+=20;e.y=surfaceY(e.x,e.z)}HH.blood16.by.delete(playerDNA().uid);__t._pinHp=0;__pin(__t,0,-1.1,Math.PI);__t.hold63={left:600,by:'player',ground16:1};__t.hp=30;P.yaw=0;P.pitch=-.25;tgtEnt=__t;return 1})()`);
  await page.waitForTimeout(1500); await press(3); await page.waitForTimeout(1500);
  let chose = false; for (let i = 0; i < 5 && !chose; i++) { /* the list is in pages */ chose = await page.evaluate(async () => !!(await window.__padChoose('^Consider feeding on'))).catch(() => false); if (!chose) { await page.evaluate(async () => window.__padChoose('^Something else')).catch(() => {}); await page.waitForTimeout(600); } } if (!chose) { console.log('    the list', JSON.stringify(await J(`actionsFor().map(a=>a.n)`))); await G(`(k=>k&&k.fn())(actionsFor().find(a=>/^Consider feeding/.test(a.n)))`); }
  await page.waitForTimeout(1200); const lab = () => page.evaluate(() => [((document.querySelector('.padfocus') || {}).textContent || '').trim().slice(0, 40), [...document.querySelectorAll('button')].filter(b => b.getClientRects().length).map(b => b.textContent.trim().slice(0, 30)).slice(0, 12)]).catch(() => null); console.log('    the choice', JSON.stringify(await lab()));
  const went = await Promise.race([page.evaluate(async () => window.__padChoose('^Go through with it')).catch(() => 'left'), new Promise(r => setTimeout(() => r('too slow'), 60000))]); console.log('    went through', went, JSON.stringify(await lab()));
  ok(went === true, 'the choice can be made on the controller'); if (went !== true) await G(`EAT16.start(__t)`);
  let on = false; for (let i = 0; i < 40; i++) { const st = await J(`[!!EAT16.on||!!(EAT16.ST&&EAT16.ST.on),HH.blood16.sum(playerDNA().uid)]`); if (st[0]) on = true; if (st[1] > 4000) { await page.screenshot({ path: path.join(OUT, '3-eaten-alive.png') }); break; } if (on && !st[0]) break; await page.waitForTimeout(700); }
  console.log('    the act', JSON.stringify(await J(`EAT16.state()`)).slice(0, 300));
  const ate = await J(`HH.blood16.sum(playerDNA().uid)`); ok(on && ate > 4000, 'eating someone alive reddens the player\'s own hands, mouth and front (' + ate + ')');

  const er = await J(`[WOUND16.err,WMOTION16.err,BLOOD16.err,BLEED16.err,THINGS16.err]`), ms = await J(`[+BLOOD16.ms.toFixed(2),+BLEED16.ms.toFixed(2)]`); console.log('    script time a step (ms)', JSON.stringify(ms));
  ok(er.every(e => !e), 'no errors inside the modules ' + JSON.stringify(er)); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server && server.close && server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL', e && e.stack || e); process.exit(1); });
