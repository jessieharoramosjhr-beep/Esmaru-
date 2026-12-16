/* Cooking at any fire (055zzm, COOK16) and throwing someone into a fire (055zzn, THROW16), on the virtual Xbox controller.
   Jessie: "Make sure you can cook meat in the fires too, both camp and wild fire ... all meats, animal meats, human meat,
   pale one meat"; "Eating raw pale one meat can infect you, however eating cooked pale one meat has a lot of healing
   properties"; "Make an action where you can grab someone and throw them into the fires".
   A. Cooking:
      1. Y at a campfire: "Roast raw meat" cooks it through.
      2. Human flesh is cooked, and a witness sees it.
      3. Pale flesh is cooked.
      4. Raw Pale flesh infects; cooked Pale flesh heals.
      5. Boar meat eaten raw gives the worm fever.
      6. Meat is cooked at a wildfire and at a burning house, where some of it is seared.
      7. A beast caught in the flames dies as a half-cooked carcass.
   B. The throw:
      1. Y: "Throw … into the fire" plays the whole sequence (grip, turn, heave, fly, lie, watch), and the victim burns.
      2. The crime, the witnesses and approval follow.
      3. The second press of the grapple near a fire throws.
      4. A strong victim tears free.
      5. A Pale One is thrown in and burns.
      6. If the victim burns to death, it is murder.
      7. An outlaw holding the player near a fire throws the player in.
   Cost and errors. Shots in qa/fire-hands.
   Run: node tests/fire-hands.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'fire-hands'); fs.mkdirSync(OUT, { recursive: true });
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  page.on('pageerror', e => console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 5).join(' / ').slice(0, 600)));
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip|Lower your tools)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(400); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  let died = 0;
  /* game time without waiting on headless frames: the world's own tick, called directly in 50 ms steps */
  const adv = async (sec) => { let n = await G(`(()=>{if(!running||paused||inMenu)return 0;let n=0;for(let t=0;t<${sec};t+=.05){tick(.05);n++}return n})()`); if (n === 0) { await live(); n = await G(`(()=>{if(!running||paused||inMenu)return 0;let n=0;for(let t=0;t<${sec};t+=.05){tick(.05);n++}return n})()`); if (n === 0) console.log('    (game time would not advance)', JSON.stringify(await J(`({paused,inMenu,running})`))); } return n; };
  const live = async () => { for (let k = 0; k < 6; k++) {
    if (await page.evaluate(() => !!document.querySelector('#screen .death63')).catch(() => false)) { died++; console.log('    (the player died: stood back up for the test)', JSON.stringify(await J(`({hp:P.hp,core:typeof FIRE16!=='undefined'&&FIRE16.PB.core,cause:P.deathCause||null})`))); /* death now loads your last save or goes to the title (DEATH16); a test keeps its world and stands the player back up */ await G(`(()=>{SURV63.pending=false;P.dead=false;P.hp=100;try{FIRE16.PB.core=37}catch(_){}P.burn16=0;hideScreen();inMenu=false;paused=false;setHud(true);return 1})()`); await page.waitForTimeout(3000); } if (await J(`running&&!inMenu&&!paused&&!(typeof CINE84!=='undefined'&&CINE84.on)&&!(typeof CINE69!=='undefined'&&CINE69.scene)`) === true) return true; await clear(); /* the island map (or a page left up) pauses the world; headless frames are slow enough to miss a short B, so close it outright */ await G(`(()=>{try{if(typeof MAP8!=='undefined'&&MAP8.open)map8Close()}catch(_){}try{if(inMenu&&document.querySelector('.panel')&&typeof closePanel==='function')closePanel()}catch(_){}return 1})()`); await page.evaluate(() => window.__padPress(1, 400)).catch(() => {}); await page.waitForTimeout(700); } console.log('    (the world would not run)', JSON.stringify(await J(`({running,inMenu,paused,cine84:typeof CINE84!=='undefined'&&CINE84.on,cine69:typeof CINE69!=='undefined'&&!!CINE69.scene,scene69:typeof CINE69!=='undefined'&&CINE69.scene&&(CINE69.scene.id||CINE69.scene.title),act:ACT.cur&&ACT.cur.name,screen:(document.querySelector('#screen')||{}).textContent?.slice(0,140),btns:[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim().slice(0,30)).slice(0,8),panel:[...document.querySelectorAll('.panel h2,.panel h3')].filter(b=>b.getClientRects().length).map(b=>b.textContent.slice(0,50))})`))); return false; };
  const mkHouse = async (d, side) => { for (const s of [side || 0, 1.6, -1.6, .8, -.8, 2.4, -2.4, 3.14]) { const r = await mkHouse1(d, s); if (r != null && typeof r === 'number') return r; } return null; };
  const mkHouse1 = (d, side) => J(`(()=>{const a=P.yaw+(${side || 0});for(let r=${d};r<${d}+30;r+=2){const x0=Math.floor(P.x-Math.sin(a)*r),z0=Math.floor(P.z-Math.cos(a)*r),d0=BP_DEF.cabin;if(!d0)return null;const g=groundY(x0,z0);let flat=g>SEA+1;for(let u=-1;u<=d0.W&&flat;u++)for(let v=-1;v<=d0.D&&flat;v++){if(Math.abs(groundY(x0+u,z0+v)-g)>1||lotAt[(x0+u)+(z0+v)*SX])flat=false}if(!flat)continue;
    const bp=makeBP('cabin',0,x0,z0,g+1,{auto:true});const lot=lotForBP(bp);bps.push(bp);bp.lot=lot.id;for(let u=0;u<d0.W;u++)for(let v=0;v<d0.D;v++)for(let y=g+1;y<g+12;y++){const b=world[IDX(x0+u,y,z0+v)];if(b&&b!==BID.campfire)setBlock(x0+u,y,z0+v,0,true)}for(const[x,y,z,b]of bp.list)if(b)setBlock(x,y,z,b,true);bp.done=bp.list.map(()=>1);try{completeLot(lot)}catch(e){lot.state='done'}try{planFinish(bp)}catch(_){}/* the door and household, as a real build finishes (003 planFinish) */return lot.id}return null})()`);
  const shot = async (name, wait) => { if (wait) await page.waitForTimeout(wait); await page.screenshot({ path: path.join(OUT, name + '.png') }); };
  const pick = async re => {
    await live();
    const open = () => page.evaluate(r => [...document.querySelectorAll('button,[role=button],.btn')].some(b => b.getClientRects().length && new RegExp(r, 'i').test((b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim())), re).catch(() => false);
    const shut = async () => { for (let k = 0; k < 4 && await open(); k++) { await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(500); } };
    await page.evaluate(() => window.__padPress(3, 150)).catch(() => {}); await page.waitForTimeout(900);
    const by = await page.evaluate(async r => !!(await window.__padChoose(r)), re).catch(() => false);
    await page.waitForTimeout(500);
    const left = await open(); await shut();
    /* a menu left open on another page still pauses the game: B until it is gone */
    if (await J(`inMenu`) === true) await live();
    if (by && !left) return 'pad';
    await clear(); const d = await J(`(()=>{const a=actionsFor().find(a=>new RegExp(${JSON.stringify(re)}).test(a.n));if(a){a.fn();return a.n}return false})()`);
    return d ? 'direct' : false;
  };
  const label = re => J(`(()=>{const a=actionsFor().find(a=>new RegExp(${JSON.stringify(re)}).test(a.n));return a?a.n:null})()`);
  const waitAct = async (ms) => { for (let k = 0; k < ms / 1000; k++) { if (await J(`!ACT.cur`) === true) return true; await adv(1); } return await J(`!ACT.cur`) === true; };
  ok(await J(`typeof COOK16==='object'&&typeof THROW16==='object'&&typeof FIRE16==='object'`), 'cooking and the throw are loaded');
  await G(`(mode='survival',S.flames84=true,S.knock16=false,S.company16=true,S.fire16arson=false,S.mortal16=false,tod=.3,WX.r=0,1)`);
  const spot = await J(`(()=>{let best=null;for(let r=4;r<80&&!best;r+=3)for(let k=0;k<16&&!best;k++){const x=Math.floor(P.x+Math.cos(k/16*6.283)*r),z=Math.floor(P.z+Math.sin(k/16*6.283)*r),y=groundY(x,z);if(y<=SEA+2)continue;let flat=true;for(const[dx,dz]of[[3,0],[-3,0],[0,3],[0,-3],[6,0],[0,6],[-6,0],[0,-6]])if(Math.abs(groundY(x+dx,z+dz)-y)>1)flat=false;if(flat&&!lotAt[x+z*SX]&&sunFrac(x,y+1.5,z)>=1)best={x:x+.5,z:z+.5,y:y+1}}if(best){P.x=best.x;P.z=best.z;P.y=best.y;P.vx=P.vy=P.vz=0}P.pitch=-.25;return best})()`);
  console.log('    spot', JSON.stringify(spot));
  /* a lit campfire 2 m ahead */
  const mkFire = () => J(`(()=>{const x=Math.floor(P.x-Math.sin(P.yaw)*2.2),z=Math.floor(P.z-Math.cos(P.yaw)*2.2),y=groundY(x,z)+1;setBlock(x,y,z,BID.campfire,true);FIRE16.lightOn(IDX(x,y,z));FIRE16.refresh();window.__cf={x,y,z,i:IDX(x,y,z)};return{x,y,z}})()`);
  await live(); const cf = await mkFire(); console.log('    campfire', JSON.stringify(cf));

  /* A1. animal meat at a campfire, on the pad */
  await G(`(()=>{for(const k of ['raw_meat','cooked_meat','flesh1195','cookedflesh1195','palemeat16','palemeatc16','fish119','fishc119'])delete inv[k];COOK16.Q.raw_meat=[];giveItem('raw_meat',3);COOK16.pushFlags('raw_meat',1,3);giveItem('fish119',1);refreshHotbar();return 1})()`);
  const l1 = await label('^Roast raw meat'); console.log('    label', l1);
  ok(/Roast raw meat \(3\) at the campfire/.test(l1 || ''), 'Y at a campfire offers "' + l1 + '"');
  const p1 = await pick('^Roast raw meat'); await page.waitForTimeout(2500); await G(`(S.camera63='third',1)`); await shot('1-roasting-at-the-campfire', 1500); await G(`(S.camera63='first',1)`);
  await waitAct(30000); const c1 = await J(`({raw:inv.raw_meat|0,cooked:inv.cooked_meat|0,q:COOK16.Q.cooked_meat,st:COOK16.state()})`); console.log('    cooked', JSON.stringify(c1), p1);
  ok(p1 && c1.raw === 0 && c1.cooked === 3, 'three pieces of boar are roasted through on the pad (' + p1 + ', ' + c1.cooked + ' cooked)');
  ok(c1.q && c1.q.every(f => (f & 3) === 1), 'the meat remembers it was boar (flags ' + JSON.stringify(c1.q) + ')');
  await pick('^Roast fish'); await waitAct(12000); ok(await J(`(inv.fishc119|0)===1`), 'a fish is grilled at the same fire');

  /* A2. human flesh, seen */
  await live();
  const wit = await J(`(()=>{const story=new Set((typeof SAGA69!=='undefined'&&SAGA69.actors||[]).map(q=>q.original));const e=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.captive&&!story.has(e.v.name)&&(e.v.age??30)>=18).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[1];if(!e)return null;e.x=P.x+Math.cos(P.yaw)*4;e.z=P.z-Math.sin(P.yaw)*4;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.sleeping=false;e.v.inside=false;e.hidden=false;window.__wit=e;giveItem('flesh1195',2);COOK16.pushFlags('flesh1195',16,2);return{name:e.v.name,mem:(e.v.mem68||[]).length}})()`);
  const p2 = await pick('^Cook the cut flesh'); await waitAct(25000);
  const c2 = await J(`({raw:inv.flesh1195|0,cooked:inv.cookedflesh1195|0,mem:JSON.stringify(__wit.v).includes('cook16flesh'),q:COOK16.Q.cookedflesh1195})`); console.log('    flesh', JSON.stringify(c2), p2, JSON.stringify(wit));
  ok(p2 && c2.cooked === 2 && c2.raw === 0, 'human flesh is cooked at the fire (' + p2 + ')');
  ok(c2.mem, 'the witness remembers seeing it');

  /* A3-4. Pale flesh: cooked heals, raw infects */
  await G(`(()=>{giveItem('palemeat16',2);COOK16.pushFlags('palemeat16',32,2);return 1})()`);
  const p3 = await pick('^Cook the Pale flesh'); await waitAct(25000);
  const c3 = await J(`({raw:inv.palemeat16|0,cooked:inv.palemeatc16|0})`); console.log('    pale', JSON.stringify(c3), p3);
  ok(c3.cooked === 2, 'Pale flesh is cooked (' + p3 + ')');
  const eatP = await J(`(()=>{SURV63.infection=0;P.hp=40;P.stam=20;P.hunger=50;COOK16.Q.palemeatc16=[32,32];eat(ITEMS.palemeatc16);const healed={hp:+P.hp.toFixed(1),stam:Math.round(P.stam),inf:SURV63.infection};giveItem('palemeat16',1);COOK16.pushFlags('palemeat16',32,1);P.hunger=50;eat(ITEMS.palemeat16);return{healed,rawInf:SURV63.infection}})()`);
  console.log('    eat pale', JSON.stringify(eatP));
  ok(eatP.healed.hp >= 80 && eatP.healed.stam >= 90 && eatP.healed.inf === 0, 'cooked Pale flesh heals hard and does not infect (hp 40 -> ' + eatP.healed.hp + ')');
  ok(eatP.rawInf >= 20, 'raw Pale flesh infects (' + eatP.rawInf + '%)');
  await G(`(SURV63.infection=0,1)`);

  /* A5. raw boar: the worm fever */
  const worm = await J(`(()=>{COOK16.GUT.k='';const r0=Math.random;Math.random=()=>.1;try{giveItem('raw_meat',1);COOK16.Q.raw_meat=[1];P.hunger=50;eat(ITEMS.raw_meat)}finally{Math.random=r0}const k=COOK16.GUT.k;COOK16.GUT.onset=0;P.stam=100;COOK16.gutStep(1);return{k,stam:Math.round(P.stam)}})()`);
  console.log('    worm', JSON.stringify(worm));
  ok(worm.k === 'worm' && worm.stam <= 55, 'raw boar meat gives the worm fever: aching, weak (' + JSON.stringify(worm) + ')');
  await G(`(COOK16.GUT.k='',1)`);

  /* A6. a wildfire and a burning house */
  await live();
  const wf = await J(`(()=>{FIRE16.lightOff(__cf.i);setBlock(__cf.x,__cf.y,__cf.z,0,true);dayCount=Math.floor((dayCount-1)/32)*32+12;WX.r=0;const a=P.yaw+Math.PI/2,x=P.x-Math.sin(a)*7,z=P.z-Math.cos(a)*7,i=WEB16.ci(x,z);WEB16.F.water[i]=0;const GX=WEB16.GX;for(const o of[1,-1,GX,-GX,GX+1,GX-1,-GX+1,-GX-1])if(FIRE16.WF.done)FIRE16.WF.done[i+o]=1;const lit=FIRE16.ignite(i,1);FIRE16.WF.heat[i]=1;FIRE16.refresh();return{lit,i}})()`);
  await adv(2.5);
  await G(`(()=>{const i=${wf.i};if(FIRE16.WF.heat[i]<.3)FIRE16.WF.heat[i]=1;FIRE16.refresh();COOK16.Q.raw_meat=[];giveItem('raw_meat',4);COOK16.pushFlags('raw_meat',0,4);return 1})()`);
  const l6 = await label('^Roast raw meat'); console.log('    wildfire label', l6, JSON.stringify(wf));
  ok(/at the wildfire/.test(l6 || ''), 'beside a wildfire, Y offers "' + l6 + '"');
  await shot('2-beside-the-wildfire', 800);
  const p6 = await pick('^Roast raw meat'); for (let k = 0; k < 25; k++) { await G(`(()=>{const i=${wf.i};FIRE16.WF.heat[i]=Math.max(FIRE16.WF.heat[i],.8);FIRE16.refresh();return 1})()`); if (await J(`!ACT.cur`) === true) break; await adv(1); }
  const c6 = await J(`({raw:inv.raw_meat|0,cooked:inv.cooked_meat|0,q:COOK16.Q.cooked_meat,st:COOK16.state()})`); console.log('    wild cooked', JSON.stringify(c6), p6);
  ok(c6.raw === 0 && c6.cooked >= 7, 'meat is roasted at the wildfire, faster (' + p6 + ', ' + c6.cooked + ' cooked)');
  /* the house: the same fire list, the cook offered at the edge of the heat */
  const built = await mkHouse(14, 1.6); console.log('    built a cabin', built);
  const house = await J(`(()=>{for(const f of fires.slice())endFire&&endFire(f);let lot=lots.find(l=>l.state==='done'&&l.id===${built})||lots.find(l=>l.state==='done');if(!lot)return null;startFire(lot);FIRE16.refresh();const f=fires[fires.length-1],l=lotOf(f.lot),w=Math.max(l.W,l.D)/2,r=w+7-5;P.x=f.x+r;P.z=f.z;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.yaw=Math.PI/2;giveItem('raw_meat',2);return{lot:lot.id,r}})()`);
  if (house) { await page.waitForTimeout(1200); const lh = await label('^Roast raw meat'); console.log('    house label', lh, JSON.stringify(house)); ok(/at the burning house/.test(lh || ''), 'at the edge of a burning house, Y offers "' + lh + '"'); await shot('3-beside-the-burning-house', 600);
    await G(`(()=>{for(const f of fires.slice())endFire&&endFire(f);return 1})()`); }
  else console.log('    (no finished house in reach: the burning-house cook is not checked here; FIRE16 house fires are in fire.cjs)');
  await G(`(()=>{/* the wildfire spread over the field while we cooked: put all of it out before the next steps */const W=FIRE16.WF;for(let k=0;k<W.n;k++)W.heat[W.act[k]]=0;FIRE16.refresh();P.x=${spot.x};P.z=${spot.z};P.y=${spot.y};return 1})()`);

  /* A7. a beast caught in the flames */
  const beast = await J(`(()=>{const types=Object.keys(FAUNA72).filter(t=>MOBS[t]&&FAUNA72[t].meat>1);const t=types.includes('goat72')?'goat72':types[0];if(!t)return null;const e=spawnMob(t,P.x+3,P.y,P.z);if(!ents.includes(e))ents.push(e);FIRE16.catchFire(e,30);window.__beast=e;return{t,hp:e.hp}})()`);
  let bk = null; for (let k = 0; k < 20; k++) { await adv(1); bk = await J(`({c:!!__beast.carcass72,d:!!__beast.dead,hp:+(__beast.hp||0).toFixed(1),k:!!__beast.fire16kill})`); if (bk.c || bk.d) break; }
  console.log('    beast', JSON.stringify(beast), JSON.stringify(bk));
  ok(beast && bk && (bk.c || bk.d) && bk.k, 'a beast caught in the flames dies (' + JSON.stringify(bk) + ')');
  if (bk && bk.c) { await G(`(window.__b0={c:inv.cooked_meat|0,r:inv.raw_meat|0},skin72(__beast),1)`); /* skinning is a staged job now: let it run, then finish whatever is left through the hand-over */ await waitAct(40000); for (let k = 0; k < 6 && await J(`!!(__beast.skin111&&__beast.carcass72)`) === true; k++) { await pick('^(Go on skinning|Skin and butcher)'); await waitAct(40000); } await G(`((inv.cooked_meat|0)===__b0.c&&(inv.raw_meat|0)===__b0.r&&__beast.carcass72?(__beast.skinDone111=true,skin72(__beast),__beast.skinDone111=false):0,1)`); const sk = await J(`({cooked:(inv.cooked_meat|0)-__b0.c,raw:(inv.raw_meat|0)-__b0.r,mode,creative:isCreative()})`); console.log('    butchered', JSON.stringify(sk)); ok(sk.cooked >= 1, 'butchered, part of it is already cooked on the bone (' + JSON.stringify(sk) + ')'); }

  /* B. the throw */
  await live(); await G(`(P.x=${spot.x},P.z=${spot.z},P.y=${spot.y},P.yaw=0,tod=.8,1)`); const cf2 = await mkFire(); console.log('    campfire 2', JSON.stringify(cf2));
  const vic = await J(`(()=>{const story=new Set((typeof SAGA69!=='undefined'&&SAGA69.actors||[]).map(q=>q.original));const e=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.captive&&!story.has(e.v.name)&&(e.v.age??30)>=18&&e!==__wit).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(!e)return null;const c=__cf;/* the victim stands between the player and the fire, a step off it */const fx=c.x+.5,fz=c.z+.5,dx=fx-P.x,dz=fz-P.z,d=Math.hypot(dx,dz);e.x=P.x+dz/d*1.0;e.z=P.z-dx/d*1.0;P.stam=100;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.sleeping=false;e.v.inside=false;e.hidden=false;e.v.fire16go=null;P.yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z));window.__vic=e;__wit.x=P.x+3;__wit.z=P.z-2;return{name:e.v.name}})()`);
  /* a villager set down somewhere walks back to their work at once (1.3 m/s, seen in a probe): keep her standing by the
     fire until the throw has her, as someone stopped to talk would */
  await G(`(()=>{if(!window.__stayAI){const old=villagerAI;window.__stayAI=old;villagerAI=function(e,dt){if(e&&e.__stay16){e.vx=e.vz=0;e.v.path=null;e.v.act='Warming by the fire';return}return old.apply(this,arguments)}}if(window.__vic)__vic.__stay16=1;return 1})()`);
  console.log('    victim', JSON.stringify(vic));
  const before = await J(`({heat:CRIME_HEAT.pts.length,comp:JSON.stringify(COMP16.state?COMP16.state():{}).length})`);
  const lt = await label('into the fire$'); console.log('    label', lt);
  ok(new RegExp('Throw ' + (vic && vic.name) + ' into the fire').test(lt || ''), 'Y beside a fire, facing someone, offers "' + lt + '"');
  await G(`(S.camera63='third',1)`);
  const r0 = await G(`(window.__r0=Math.random,Math.random=()=>.9,1)`); /* no tearing free this time */
  const pt = await pick('into the fire$'); await G(`(Math.random=__r0,__vic.__stay16=0,1)`);
  const phases = []; const seen = new Set(); const t0 = Date.now();
  while (Date.now() - t0 < 120000) { const s = await J(`THROW16.state()`); if (!s.on && phases.length) break; if (s.ph && !seen.has(s.ph)) { seen.add(s.ph); phases.push(s.ph); await page.waitForTimeout(250); await shot('4-throw-' + phases.length + '-' + s.ph); } await adv(.1); }
  await shot('4-throw-9-after', 600); await G(`(S.camera63='first',1)`);
  const after = await J(`({burn:+(__vic.burn16||0).toFixed(1),dose:+(__vic.burnDose16||0).toFixed(1),dead:!!__vic.dead,heat:CRIME_HEAT.pts.length,st:THROW16.state(),mem:JSON.stringify(__wit.v).includes('throw16')})`);
  console.log('    throw', pt, phases.join(' > '), JSON.stringify(after));
  ok(pt && ['grip', 'turn', 'heave', 'fly', 'lie'].every(p => phases.includes(p)), 'the throw plays: ' + phases.join(' > ') + ' (' + pt + ')');
  ok(after.burn > 0 || after.dose > 2 || after.dead, 'they land in the fire and burn (burn ' + after.burn + ' s, dose ' + after.dose + ')');
  ok(after.heat > before.heat, 'it is a crime (heat ' + before.heat + ' -> ' + after.heat + ')');
  ok(after.mem, 'the witness remembers it');
  await adv(3);
  const scr = await J(`({burn:+(__vic.burn16||0).toFixed(1),roll:__vic.roll16,go:__vic.v.fire16go&&__vic.v.fire16go.why,d:+Math.hypot(__vic.x-__cf.x-.5,__vic.z-__cf.z-.5).toFixed(1),dead:!!__vic.dead})`); console.log('    after 3 s', JSON.stringify(scr));
  ok(scr.dead || scr.d > 1 || scr.roll, 'they scramble out burning or roll (' + JSON.stringify(scr) + ')');
  await G(`(__vic.dead||(__vic.burn16=0),1)`);

  /* B3. the grapple's second press */
  const g3 = await J(`(()=>{const e=__wit;const c=__cf,fx=c.x+.5,fz=c.z+.5;P.x=fx-2.7;P.z=fz;P.stam=100;e.x=fx-1.9;e.z=fz+.2;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;P.yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z));CB.grap={e,type:'hold',t:1.5};const r0=Math.random;Math.random=()=>.9;try{cbGrapple()}finally{Math.random=r0}return THROW16.state()})()`);
  console.log('    grapple', JSON.stringify(g3));
  ok(g3.on, 'with someone held, the grapple\'s second press near a fire throws them in');
  await adv(5); await G(`(__wit.dead||(__wit.burn16=0),1)`);

  /* B4. they tear free */
  const vic2 = await J(`(()=>{const story=new Set((typeof SAGA69!=='undefined'&&SAGA69.actors||[]).map(q=>q.original));const e=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.captive&&!story.has(e.v.name)&&(e.v.age??30)>=18&&e!==__wit&&e!==__vic).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(!e)return null;const c=__cf,fx=c.x+.5,fz=c.z+.5;P.x=fx-2.7;P.z=fz;P.stam=100;e.x=fx-1.9;e.z=fz;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.sleeping=false;e.hidden=false;window.__v2=e;const r0=Math.random;Math.random=()=>.01;let s;try{s=THROW16.start(e)}finally{Math.random=r0}return{s,name:e.v.name,broke0:THROW16.ST.broke}})()`);
  await adv(1.8); const b4 = await J(`({broke:THROW16.ST.broke,on:THROW16.T.on,burn:__v2.burn16||0})`); console.log('    resist', JSON.stringify(vic2), JSON.stringify(b4));
  ok(vic2 && b4.broke > vic2.broke0 && !(b4.burn > 0), 'a strong victim can tear free before the heave (' + JSON.stringify(b4) + ')');
  await G(`(()=>{if(__v2.brawl)cbEndBrawl(__v2,'');return 1})()`);

  /* B5. a Pale One */
  const pl = await J(`(()=>{const c=__cf,fx=c.x+.5,fz=c.z+.5;P.x=fx-2.7;P.z=fz;P.stam=100;const e=spawnMob('husk',fx-1.9,groundY(Math.floor(fx-1.9),Math.floor(fz))+1,fz);if(!ents.includes(e))ents.push(e);e.hostile=false;e.prov=0;window.__pale=e;const r0=Math.random;Math.random=()=>.9;let s;try{s=THROW16.start(e)}finally{Math.random=r0}return{s,hp:e.hp,label:null}})()`);
  let pb = null; for (let k = 0; k < 14; k++) { await adv(.7); await page.waitForTimeout(150); pb = await J(`({ph:THROW16.T.ph,on:THROW16.T.on,burn:+(__pale.burn16||0).toFixed(1),hp:+(__pale.hp||0).toFixed(1),dead:!!__pale.dead})`); if (k === 3) await shot('5-the-pale-one-thrown', 0); if (pb.dead) break; }
  console.log('    pale', JSON.stringify(pl), JSON.stringify(pb));
  ok(pl.s && (pb.burn > 0 || pb.dead || pb.hp < pl.hp), 'a Pale One thrown in burns (' + JSON.stringify(pb) + ')');
  await G(`(()=>{if(!__pale.dead){__pale.burn16=0;__pale.hp=0;killEnt(__pale)}THROW16.T.on=false;return 1})()`);

  /* B6. burned to death: murder */
  const md = await J(`(()=>{const e=__vic;if(e.dead)return{already:true,deaths:THROW16.ST.deaths};e.v.thrown16=performance.now();e.v.deathCause69=null;FIRE16.catchFire(e,5);e.burn16=5;e.burnDose16=9.5;FIRE16.burnStep(e,.1);return{dead:!!e.dead,deaths:THROW16.ST.deaths,cause:e.v.deathCause69}})()`);
  console.log('    murder', JSON.stringify(md));
  ok(md.deaths >= 1, 'a death in the fire you threw them into is murder (' + JSON.stringify(md) + ')');

  /* B7. an outlaw throws the player */
  const ot = await J(`(()=>{const story=new Set((typeof SAGA69!=='undefined'&&SAGA69.actors||[]).map(q=>q.original));const e=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&!story.has(e.v.name)&&e!==__vic&&e!==__wit);if(!e)return null;const c=__cf,fx=c.x+.5,fz=c.z+.5;P.x=fx-1.6;P.z=fz;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;e.x=P.x-.8;e.z=fz;law.rel[e.v.name]=-80;window.__out=e;P.hp=100;P.burn16=0;CB.grap={e,type:'held',t:.1,mash:0,need:6};THROW16.npcThrow();return{n:THROW16.ST.thrownP,vx:+P.vx.toFixed(1),vy:+P.vy.toFixed(1)}})()`);
  await adv(1.5); const ob = await J(`({burn:+(P.burn16||0).toFixed(1)})`); console.log('    outlaw', JSON.stringify(ot), JSON.stringify(ob));
  ok(ot && ot.n >= 1 && (ot.vx > 0 || ot.vy > 0), 'an outlaw holding you near a fire throws you in (' + JSON.stringify(ot) + ', burning ' + ob.burn + ')');
  await G(`(delete law.rel[__out.v.name],P.burn16=0,P.hp=100,1)`);

  /* B8. Jessie's strips: it catches at the hip, a startle and a look down, the panic run with the flames streaming back, the
     stumble, down on the hands and knees crawling, then face down; and the body goes on burning where it lies */
  await live();
  const bn = await J(`(()=>{const story=new Set((typeof SAGA69!=='undefined'&&SAGA69.actors||[]).map(q=>q.original));const L=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.captive&&!story.has(e.v.name)&&(e.v.age??30)>=18&&e!==window.__vic&&e!==window.__wit&&e!==window.__out&&e!==window.__v2);const e=L[L.length-1];if(!e)return null;
    tod=.45;const dry=(x,z)=>{for(let i=-8;i<=8;i+=2)for(let j=-8;j<=8;j+=2){const X=Math.floor(x+i),Z=Math.floor(z+j),Y=groundY(X,Z);if(Y<=SEA+1)return false;try{if(waterAt(X,Y+1,Z)||waterAt(X,Y,Z))return false}catch(_){}}return true};let x=P.x-Math.sin(P.yaw)*6,z=P.z-Math.cos(P.yaw)*6;out:for(let r=6;r<80;r+=6)for(let k=0;k<12;k++){const A=k/12*6.283,X=P.x+Math.sin(A)*r,Z=P.z+Math.cos(A)*r;if(X<10||Z<10||X>SX-10||Z>SZ-10)continue;if(dry(X,Z)){x=X;z=Z;break out}}P.x=x+3;P.z=z;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;e.x=x;e.z=z;e.y=groundY(Math.floor(x),Math.floor(z))+1;e.v.sleeping=false;e.hidden=false;e.v.fire16go=null;FIRE16.catchFire(e,40);e.roll16=0;window.__bn=e;S.camera63='third';return{name:e.v.name,side:e.burnSide16}})()`);
  const aim = () => G(`(()=>{const e=__bn;const d=Math.hypot(e.x-P.x,e.z-P.z);if(d>9||d<3){const a=Math.atan2(P.x-e.x,P.z-e.z);P.x=e.x+Math.sin(a)*5.5;P.z=e.z+Math.cos(a)*5.5;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1}P.yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z));P.pitch=-.12;return 1})()`);
  const bs = () => J(`({t:+(__bn.burnT16||0).toFixed(2),dose:+(__bn.burnDose16||0).toFixed(2),why:__bn.v.fire16go&&__bn.v.fire16go.why,x:+__bn.x.toFixed(2),z:+__bn.z.toFixed(2),dead:!!__bn.dead,burn:+(__bn.burn16||0).toFixed(1)})`);
  let s8 = null;
  if (bn) {
    await adv(.3); await aim(); s8 = await bs(); await shot('6-burning-1-startle', 900); const s1 = s8;
    await adv(2.2); await aim(); const s2 = await bs(); await shot('6-burning-2-panic-run', 900);
    let s3 = s2; for (let k = 0; k < 24 && s3.dose < 6.5; k++) { await adv(.25); s3 = await bs(); } await aim(); await shot('6-burning-3-stumble', 700);
    for (let k = 0; k < 24 && s3.dose < 7.35; k++) { await adv(.2); s3 = await bs(); } const c0 = s3; await adv(.7); s3 = await bs(); await aim(); await shot('6-burning-4-crawl', 700);
    const moved = Math.hypot(s3.x - c0.x, s3.z - c0.z);
    let s5 = s3; for (let k = 0; k < 40 && !s5.dead; k++) { await adv(.25); s5 = await bs(); }
    await adv(2.5);
    const bd = await J(`(()=>{FIRE16.refresh();const p=props.find(p=>p.tid==='body'&&p.victim===__bn.v.name);if(!p)return null;const a=Math.atan2(P.x-p.cx,P.z-p.cz);P.x=p.cx+Math.sin(a)*4;P.z=p.cz+Math.cos(a)*4;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.yaw=Math.atan2(-(p.cx-P.x),-(p.cz-P.z));P.pitch=-.35;return{fwd:!!p.fallFwd63,burning:+(FIRE16.bodyFire.get(p.victim)||0).toFixed(1),bb:FIRE16.BB.length,cause:__bn.v.deathCause69}})()`);
    await adv(.5); await shot('6-burning-5-face-down-still-burning', 1500);
    console.log('    burning beats', JSON.stringify({ s1, s2, s3, moved: +moved.toFixed(2), s5, bd }));
    ok(s1.why === 'down' && s1.t < .8, 'it catches: a startle, they stop and look at it (' + JSON.stringify(s1) + ')');
    ok(s2.why === 'panic', 'then the panic run (' + s2.why + ')');
    ok(c0.dose >= 7.2 && moved > .05 && moved < 1, 'down on the hands and knees, crawling (' + moved.toFixed(2) + ' m)');
    ok(s5.dead && bd && bd.cause === 'burned', 'they die of the burns (' + JSON.stringify(bd) + ')');
    ok(bd && bd.fwd, 'the body lies face down');
    ok(bd && bd.burning > 0 && bd.bb >= 1, 'the body goes on burning where it lies (' + (bd && bd.burning) + ' s left)');
  } else ok(false, 'a villager to set alight for the burning beats');
  await G(`(S.camera63='first',1)`);

  /* cost and errors */
  const cost = await J(`(()=>{const t=performance.now();for(let i=0;i<200;i++){COOK16.fireHere(P.x,P.z);THROW16.landFor(P)}return (performance.now()-t)/200})()`);
  ok(cost < .3, 'the fire lookups cost ' + cost.toFixed(3) + ' ms');
  const st = await J(`({c:COOK16.state(),t:THROW16.state()})`); console.log('    state', JSON.stringify(st));
  ok(!st.c.err && !st.t.err, 'no cooking or throw errors (' + (st.c.err || st.t.err || 'none') + ')');
  ok(!died, 'the player did not die along the way (' + died + ')');
  const pe = errors.filter(e => !/favicon|404|net::/i.test(e)); ok(pe.length === 0, 'no page errors' + (pe.length ? ': ' + pe.slice(0, 3).join(' | ') : ''));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(TO); await browser.close(); server && server.close && server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
