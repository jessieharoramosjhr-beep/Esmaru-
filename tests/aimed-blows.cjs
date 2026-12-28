/* Aimed Blows (055zzzzzzzk) on the virtual pad in First Light: with the pole in hand RT hits with the shaft and X stabs with the point; the spots that stop do not kill, the point can; a knife needs an opening.
   Pictures: qa/aimed-blows/. Run: node tests/aimed-blows.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path');
const OUTW = path.join(__dirname, '..', 'qa', 'aimed-blows'); fs.mkdirSync(OUTW, { recursive: true });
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
  const shot = n => page.screenshot({ path: path.join(OUTW, n + '.jpg'), type: 'jpeg', quality: 80 });
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  await clear(); let s; const W = `HH.aimed16`;
  s = await J(require('./open-ground.cjs')(12)); console.log('   open ground', JSON.stringify(s));
  await G(`(()=>{CORE.f=100;P.hp=100;inv.arrow=9;for(const e of ents)if(!e.v)e.dead=true;else e.hidden=true;window.__hold=null;
    HH.on('tick:after',()=>{const h=__hold;if(h&&!h.e.dead&&h.on){h.e.x=h.x;h.e.z=h.z;h.e.y=surfaceY(h.x,h.z);h.e.yaw=h.yaw;h.e.vx=h.e.vz=0;h.e.wind=0}P.hp=100},{id:'test/hold',owner:'claudeA',order:999998});
    window.__new=(type,d,turn)=>{if(__hold){__hold.e.dead=true;__hold.e.hidden=true}const x=P.x-Math.sin(P.yaw)*d,z=P.z-Math.cos(P.yaw)*d,e=spawnMob(type,x,surfaceY(x,z),z);e.hostile=type!=='deer';__hold={e,x,z,yaw:P.yaw+Math.PI+(turn||0),on:true};e.x=x;e.z=z;e.yaw=__hold.yaw;return e};
    window.__shoot=(name,sp,dmg)=>{const e=__hold.e,q=HH.weak16.find(e,name),p=HH.weak16.at(e,q,[0,0,0]),dx=p[0]-P.x,dy=p[1]-(P.y+1.5),dz=p[2]-P.z,l=Math.hypot(dx,dy,dz);const a={x:p[0]-dx/l*.3,y:p[1]-dy/l*.3,z:p[2]-dz/l*.3,vx:dx/l*sp,vy:dy/l*sp,vz:dz/l*sp,dmg,life:4};cbArrowHit(e,a);return a};
    window.__st=()=>{const e=__hold.e;return{hp:+(e.hp||0).toFixed(1),dead:!!e.dead||e._dyT!==undefined||!!e.carcass72,bleed:e.bleed&&+(e.hp/e.bleed.dps).toFixed(1),down:e.knT>0,spot:HH.weak16.last&&HH.weak16.last.spot,wound:e.wound&&e.wound.zone,slow:!!e.slow16}};return 1})()`);
  /* what is in the hand, somebody in front, eyes on the spot */
  await G(`(()=>{window.__arm=t=>{const id=t&&Object.keys(ITEMS).find(k=>ITEMS[k].tool&&ITEMS[k].tool.type===t);if(t&&!id)return 'none '+t;if(id){inv[id]=1;hotbar[0]=id;cbSetSel(0);CB.holster=false}else{hotbar[0]=null;cbSetSel(0);CB.holster=true}return id||'hands'};
    window.__look=name=>{const e=__hold.e,p=HH.weak16.at(e,HH.weak16.find(e,name),[0,0,0]);P.yaw=Math.atan2(-(p[0]-camEx),-(p[2]-camEz));P.pitch=Math.atan2(p[1]-camEy,Math.hypot(p[0]-camEx,p[2]-camEz));P.stam=100;return 1};
    window.__shut=()=>{const E=HH.oneEye16;if(E.on)E.close();CB.eagle=0;return !E.on};window.__blow=(name,kind,off)=>{window.__eye=!__shut();__look(name);if(off)P.pitch+=off;CB.swing=null;CB.combo.length=0;HH.aimed16.last=null;const r=Math.random;Math.random=()=>.6;try{const ok=cbStart(kind);const s=CB.swing;if(!ok||!s)return 'no swing';__hold.e.wind=1;const W=__hold.e;W.stunT=W.stunT||0;cbResolve(s);CB.swing=null;return s.kind+(s.heavy?' strong':'')+' '+s.cls.dt}finally{Math.random=r}};
    window.__st=()=>{const e=__hold.e;return{hp:+(e.hp||0).toFixed(1),dead:!!e.dead||e._dyT!==undefined||!!e.carcass72,ko:!!e.ko72,bleed:e.bleed&&+(e.hp/e.bleed.dps).toFixed(1),down:e.knT>0,eye:window.__eye,stun:+(e.stunT||0).toFixed(1),spot:HH.aimed16.last&&HH.aimed16.last.spot,wound:e.wound&&e.wound.zone}};return 1})()`);
  let eyes = 0; const blow = async (spot, kind, d = 1.9, turn = 0) => { await G(`(__new('husk',${d},${turn}),1)`); await page.waitForTimeout(500); await page.evaluate(()=>new Promise(r=>{let k=0;const f=()=>++k>=5?r():requestAnimationFrame(f);requestAnimationFrame(f)}));      /* five pictures: they are seen before they are hit, and the game must know their joints by itself */ const w = await J(`__blow('${spot}','${kind}')`), r = await J(`__st()`); if (r.eye) eyes++; console.log('   ' + kind + ' at the ' + spot + ': ' + w, JSON.stringify(r)); return { w, ...r }; };
  s = await J(`__arm('pole')`); console.log('   in hand', s);
  s = await blow('jaw', 'slash'); ok(/^slash blunt/.test(s.w) && s.ko && !s.dead && s.spot === 'jaw', 'the shaft on the jaw: out cold, alive');
  s = await blow('pit', 'slash'); ok(!s.dead && !s.bleed && s.stun > 1.5 && s.spot === 'pit', 'the pit of the stomach: bent double');
  s = await blow('kneeR', 'slash'); ok(!s.dead && s.down && s.wound === 'leg' && !s.bleed, 'the knee: down, a hurt leg');
  s = await blow('hand', 'slash'); ok(!s.dead && s.spot === 'hand' && s.stun > .5, 'the hand: their blow is lost');
  s = await blow('heart', 'kick'); ok(/^thrust/.test(s.w) && s.bleed >= 2 && s.bleed < 6.5 && s.spot === 'heart', 'X is the point: through the heart');
  s = await blow('belly', 'heavykick'); ok(/^thrust strong/.test(s.w) && s.bleed > 20, 'X held: the strong stab, in the belly');
  s = await blow('pit', 'kick'); ok(s.bleed > 20 && !s.ko, 'the point on a spot that only stops can still kill');
  /* a villager beaten with the shaft to the end of their strength lives */
  s = await J(`(()=>{const v=ents.find(e=>e.v&&e.type==='villager'&&!e.dead&&(e.v.age??30)>=18&&!isKid(e));if(!v)return null;if(__hold){__hold.e.dead=true;__hold.e.hidden=true}const x=P.x-Math.sin(P.yaw)*1.9,z=P.z-Math.cos(P.yaw)*1.9;v.hidden=false;v.brawl=null;v.x=x;v.z=z;v.y=surfaceY(x,z);__hold={e:v,x,z,yaw:P.yaw+Math.PI,on:true};const w=[];for(let i=0;i<9&&!v.ko72;i++){v.x=x;v.z=z;v.wind=1;v.flee=null;w.push(__blow('belly','slash'))}return{n:w.length,dead:!!v.dead||v._dyT!==undefined,ko:!!v.ko72,hp:v.hp,who:v.v.name}})()`); console.log('   a villager', JSON.stringify(s)); ok(s && s.ko && !s.dead, 'nobody is beaten to death with quick blows of the shaft');
  await G(`(__hold.e.hidden=true,__hold=null,1)`);
  /* knife */
  s = await J(`__arm('dagger')`); console.log('   in hand', s);
  s = await blow('heart', 'thrust', 1.4); ok(s.spot !== 'heart', 'a knife at somebody who stands ready does not find the heart');
  s = await blow('heart', 'thrust', 1.4, Math.PI); ok(s.spot === 'heart' && (s.dead || s.bleed < 6.5), 'from behind it does');
  ok(eyes === 0, 'every one of these blows found its spot with the Eagle Eye shut');
  /* the same aim a little beside the spot: the Eye forgives more, an ordinary fight still something; far beside it no spot at all */
  s = await J(`(()=>{const L=[];__arm('pole');for(const eye of [0,1])for(const off of [.0,.05,.075,.3]){__new('husk',1.9);__look('jaw');P.pitch+=off;const E=HH.oneEye16;__shut();const o=E.on;E.on=!!eye;cbStart('slash');const w=CB.swing;L.push(w?HH.aimed16.spot(w,__hold.e):'none');CB.swing=null;CB.combo.length=0;E.on=o}return L})()`); console.log('   jaw, 0 3 4 17 degrees high, shut then open', JSON.stringify(s));
  ok(s[0] === 'jaw' && s[4] === 'jaw' && s[1] && s[3] === null && s[7] === null, 'the aim forgives a small miss, and a wide one finds no spot');
  /* on the pad: X with the pole in hand is the stab */
  await G(`(__arm('pole'),__new('husk',2.2),__look('heart'),CB.lock=__hold.e,CB.swing=null,window.__sw=[],1)`); await G(`(HH.on('tick:after',()=>{const s=CB.swing;if(s&&!s.seen16){s.seen16=1;__sw.push(s.kind+' '+s.cls.dt)}},{id:'test/sw',owner:'claudeA',order:999997}),1)`);
  const tap = async i => { await page.evaluate(i => { window.__padDown(i, true); return new Promise(r => { let k = 0; const f = () => ++k >= 3 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }); }, i); await page.evaluate(i => window.__padDown(i, false), i); };
  await G(`(HH.oneEye16.lend(9),1)`); await tap(2); await until(`__sw.length>0`); await page.screenshot({ path: path.join(OUTW, '1-stab.jpg'), type: 'jpeg', quality: 85 }); s = await J(`__sw`); ok(s[0] === 'thrust stab', 'X on the pad stabs ' + JSON.stringify(s));
  await until(`!CB.swing`); await G(`(__sw.length=0,__new('husk',2.2),__look('jaw'),CB.lock=__hold.e,HH.oneEye16.lend(30),1)`); await page.waitForTimeout(1200);
  /* what is lit, as the player sees it: in a fight that has locked on, 039 hides every layer it does not know (this is how they were missing on 28 Dec) */
  const lit = () => page.evaluate(() => [...document.querySelectorAll('#weak16 i')].filter(m => +m.style.opacity > .1 && getComputedStyle(m).visibility === 'visible').map(m => m.className).sort());
  let l = await lit(), lk = await G(`!!CB.lock&&document.body.classList.contains('br119')`); ok(lk && l.includes('beat') && l.includes('still') && l.includes('warm'), 'the Eye open, the fight locked on, the pole in hand: heart, head and the stopping spots are lit ' + l); await page.screenshot({ path: path.join(OUTW, '2-spots.jpg'), type: 'jpeg', quality: 85 }); await tap(7); await until(`__sw.length>0`); s = await J(`__sw`); ok(s[0] === 'slash blunt', 'RT hits with the shaft ' + JSON.stringify(s));
  await until(`!CB.swing`); await G(`(__arm('dagger'),__new('husk',1.9),__look('heart'),CB.lock=__hold.e,HH.oneEye16.lend(30),1)`); await page.waitForTimeout(1200); l = await lit(); ok(await G(`document.body.classList.contains('br119')`) && l.includes('beat') && l.includes('warm') && !l.includes('still'), 'with a knife: heart and head are lit, and not the spots only a shaft can use ' + l); await page.screenshot({ path: path.join(OUTW, '3-knife.jpg'), type: 'jpeg', quality: 85 }); await G(`(__arm('pole'),1)`);
  s = await J(`(()=>{const g=rdGuideFight((a,b)=>'<p>'+a+' '+b+'</p>'),e=CB.engaged,L=CB.lock,o=fightActive75;fightActive75=()=>true;CB.engaged={hostile:true,brawl:{},v:null};let r=[];try{r=(promptContext70()||{rows:[]}).rows.map(q=>q[1])}finally{fightActive75=o;CB.engaged=e;CB.lock=L}return{pole:!!(cbWeapon()&&cbWeapon().tool.type==='pole'),r,guide:/shepherd/.test(g)&&/Weak spots/.test(g)}})()`); ok(s.guide && (!s.pole || s.r.includes('Stab') && !s.r.includes('Kick')), 'the screen and the guide say what the buttons do ' + JSON.stringify(s));
  ok(await J(`HH.weak16.err`) === null && await J(`HH.aimed16.err`) === null, 'no error in the modules'); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
