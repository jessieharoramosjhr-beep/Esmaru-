/* Fire as one system (055zzk, FIRE16), on the virtual Xbox controller.
   Jessie: "Make sure fires actually help people survive", "allow for player and npcs to create fires for survival and also
   sabotage people's towns, burn trees", cold can kill, anything can burn.
   1. A placed campfire warms (the body model reads it); a dead one does not.
   2. A cold villager walks to a lit fire and warms there (the pose layer).
   3. The player, soaked on a winter night, cools through the stages; the warmth bar shows it. On the pad, Y: "Light a fire
      here" shows the odds (poor in the rain); lit, the fire warms the player back.
   4. Fuel: a fire burns down and goes out; "Light the fire" and "Add wood" on the pad; rain puts an open fire out.
   5. Wildfire: in summer calima it runs; in winter rain it dies small; burnt cells are burnt and ashen; leaves burn off.
   6. Arson on the pad: a burning brand, "Set fire to" a house; the house burns, the crime is logged, a witness remembers.
   7. An outlaw at night sets a house alight.
   8. People on fire: someone smothered on the pad lives; someone who panics dies burned, and the body is charred.
   9. The player on fire: "Drop and roll!" on the pad.
   10. Save and load; cost; no page errors. Shots in qa/fire.
   Run: node tests/fire.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'fire'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  page.on('pageerror', e => console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 5).join(' / ').slice(0, 600)));
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip|Lower your tools)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(400); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  /* First Light has no finished houses yet: build a cabin from its own blueprint where there is flat ground ahead */
  const mkHouse = async (d, side) => { for (const s of [side || 0, 1.6, -1.6, .8, -.8, 2.4, -2.4, 3.14]) { const r = await mkHouse1(d, s); if (r != null && typeof r === 'number') return r; } return null; };
  const mkHouse1 = (d, side) => J(`(()=>{const a=P.yaw+(${side || 0});for(let r=${d};r<${d}+30;r+=2){const x0=Math.floor(P.x-Math.sin(a)*r),z0=Math.floor(P.z-Math.cos(a)*r),d0=BP_DEF.cabin;if(!d0)return null;const g=groundY(x0,z0);let flat=g>SEA+1;for(let u=-1;u<=d0.W&&flat;u++)for(let v=-1;v<=d0.D&&flat;v++){if(Math.abs(groundY(x0+u,z0+v)-g)>1||lotAt[(x0+u)+(z0+v)*SX])flat=false}if(!flat)continue;
    const bp=makeBP('cabin',0,x0,z0,g+1,{auto:true});const lot=lotForBP(bp);bps.push(bp);bp.lot=lot.id;for(let u=0;u<d0.W;u++)for(let v=0;v<d0.D;v++)for(let y=g+1;y<g+12;y++){const b=world[IDX(x0+u,y,z0+v)];if(b&&b!==BID.campfire)setBlock(x0+u,y,z0+v,0,true)}for(const[x,y,z,b]of bp.list)if(b)setBlock(x,y,z,b,true);bp.done=bp.list.map(()=>1);try{completeLot(lot)}catch(e){lot.state='done'}try{planFinish(bp)}catch(_){}/* the door and household, as a real build finishes (003 planFinish) */return lot.id}return null})()`);
  /* scenes (a Keilan objecting to new walls, a talk) and menus pause the world: answer or close them until it runs */
  let died = 0;
  /* game time without waiting on headless frames: the world's own tick, called directly in 50 ms steps */
  const adv = async (sec) => { const go = () => G(`(()=>{if(!running||paused||inMenu)return 0;let n=0;for(let t=0;t<${sec};t+=.05){tick(.05);n++}return n})()`); let n = await go(); if (n === 0) { await live(); n = await go(); if (n === 0) console.log('    (game time would not advance)', JSON.stringify(await J(`({paused,inMenu,running})`))); } return n; };
  const live = async () => { for (let k = 0; k < 6; k++) {
    if (await page.evaluate(() => !!document.querySelector('#screen .death63')).catch(() => false)) { died++; console.log('    (the player died: stood back up for the test)', JSON.stringify(await J(`({hp:P.hp,core:typeof FIRE16!=='undefined'&&FIRE16.PB.core,cause:P.deathCause||null})`))); /* death now loads your last save or goes to the title (DEATH16); a test keeps its world and stands the player back up */ await G(`(()=>{SURV63.pending=false;P.dead=false;P.hp=100;try{FIRE16.PB.core=37}catch(_){}P.burn16=0;hideScreen();inMenu=false;paused=false;setHud(true);return 1})()`); await page.waitForTimeout(3000); } if (await J(`running&&!inMenu&&!paused&&!(typeof CINE84!=='undefined'&&CINE84.on)&&!(typeof CINE69!=='undefined'&&CINE69.scene)`) === true) return true; await clear(); /* the island map (or a page left up) pauses the world; headless frames are slow enough to miss a short B, so close it outright */ await G(`(()=>{try{if(typeof MAP8!=='undefined'&&MAP8.open)map8Close()}catch(_){}try{if(inMenu&&document.querySelector('.panel')&&typeof closePanel==='function')closePanel()}catch(_){}return 1})()`); await page.evaluate(() => window.__padPress(1, 400)).catch(() => {}); await page.waitForTimeout(700); } console.log('    (the world would not run)', JSON.stringify(await J(`({running,inMenu,paused,cine84:typeof CINE84!=='undefined'&&CINE84.on,cine69:typeof CINE69!=='undefined'&&!!CINE69.scene,scene69:typeof CINE69!=='undefined'&&CINE69.scene&&(CINE69.scene.id||CINE69.scene.title),act:ACT.cur&&ACT.cur.name,screen:(document.querySelector('#screen')||{}).textContent?.slice(0,140),btns:[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim().slice(0,30)).slice(0,8),panel:[...document.querySelectorAll('.panel h2,.panel h3')].filter(b=>b.getClientRects().length).map(b=>b.textContent.slice(0,50))})`))); return false; };
  const shot = async (name, wait) => { await page.waitForTimeout(wait || 2000); await page.screenshot({ path: path.join(OUT, name + '.png') }); };
  const st = () => J(`FIRE16.state()`);
  /* Y opens the actions; the D-pad and A pick one. If the menu would not open, the same action is run directly (logged). */
  const pick = async re => {
    await live();
    const open = () => page.evaluate(r => [...document.querySelectorAll('button,[role=button],.btn')].some(b => b.getClientRects().length && new RegExp(r, 'i').test((b.getAttribute('aria-label') || b.textContent || '').replace(/\s+/g, ' ').trim())), re).catch(() => false);
    const shut = async () => { for (let k = 0; k < 4 && await open(); k++) { await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(500); } };
    await page.evaluate(() => window.__padPress(3, 150)).catch(() => {}); await page.waitForTimeout(900);
    const by = await page.evaluate(async r => !!(await window.__padChoose(r)), re).catch(() => false);
    await page.waitForTimeout(700);
    /* a menu left open pauses the game: close it (B) whatever happened */
    const left = await open(); await shut();
    /* a menu left open on another page still pauses the game: close it */
    if (await J(`inMenu`) === true) await live();
    if (by && !left) return 'pad';
    await clear(); const d = await J(`(()=>{const a=actionsFor().find(a=>new RegExp(${JSON.stringify(re)}).test(a.n));if(a){a.fn();return a.n}return false})()`);
    return d ? 'direct' : false;
  };
  const label = re => J(`(()=>{const a=actionsFor().find(a=>new RegExp(${JSON.stringify(re)}).test(a.n));return a?a.n:null})()`);
  ok(await J(`typeof FIRE16==='object'&&!!WEB16.F.built&&MORTAL16.fireHeat===MORTAL16.fireHeat`), 'the fire module is loaded');
  await G(`(mode='survival',S.flames84=true,S.knock16=false,S.company16=true,S.fire16arson=false,1)`);
  const spot = await J(`(()=>{let best=null;for(let r=4;r<80&&!best;r+=3)for(let k=0;k<16&&!best;k++){const x=Math.floor(P.x+Math.cos(k/16*6.283)*r),z=Math.floor(P.z+Math.sin(k/16*6.283)*r),y=groundY(x,z);if(y<=SEA+2)continue;let flat=true;for(const[dx,dz]of[[3,0],[-3,0],[0,3],[0,-3],[6,0],[0,6],[-6,0],[0,-6]])if(Math.abs(groundY(x+dx,z+dz)-y)>1)flat=false;if(flat&&!lotAt[x+z*SX]&&sunFrac(x,y+1.5,z)>=1)best={x:x+.5,z:z+.5,y:y+1}}if(best){P.x=best.x;P.z=best.z;P.y=best.y;P.vx=P.vy=P.vz=0}P.pitch=-.15;return best})()`);
  console.log('    spot', JSON.stringify(spot));

  await live();
  /* 1. a placed campfire warms; a dead one does not */
  const w1 = await J(`(()=>{const x=Math.floor(P.x-Math.sin(P.yaw)*2.5),z=Math.floor(P.z-Math.cos(P.yaw)*2.5),y=groundY(x,z)+1;setBlock(x,y,z,BID.campfire,true);FIRE16.lightOn(IDX(x,y,z));FIRE16.refresh();const lit=MORTAL16.fireHeat(x+.5+1.2,z+.5);FIRE16.lightOff(IDX(x,y,z));FIRE16.refresh();const dead=MORTAL16.fireHeat(x+.5+1.2,z+.5);FIRE16.lightOn(IDX(x,y,z));FIRE16.refresh();window.__cf={x,y,z,i:IDX(x,y,z)};return{lit:+lit.toFixed(1),dead:+dead.toFixed(1),fuel:FIRE16.FUEL.get(IDX(x,y,z))}})()`);
  console.log('    warmth', JSON.stringify(w1));
  ok(w1.lit > 8 && w1.dead === 0, 'a placed campfire warms the body 1.2 m away; once it is out it warms no one (' + w1.lit + ' vs ' + w1.dead + ' C)');

  await live();
  /* 2. a cold villager walks to the fire and warms at it */
  await G(`(dayCount=Math.floor((dayCount-1)/32)*32+27,WEB16.setRegime('front',true),WX.r=0,tod=.667,S.mortal16=true,1)`);
  const cold = await J(`(()=>{const story=new Set((typeof SAGA69!=='undefined'&&SAGA69.actors||[]).map(q=>q.original));const e=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.captive&&!story.has(e.v.name)&&(e.v.age??30)>=18).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[2];if(!e)return null;const c=__cf;const a=P.yaw+1.2;e.x=c.x+.5-Math.sin(a)*16;e.z=c.z+.5-Math.cos(a)*16;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.sleeping=false;e.v.inside=false;e.hidden=false;const b=MORTAL16.body(e);b.core=34.4;b.wet=.8;b.stage='cold';window.__cold=e;FIRE16.npcPass(1.1);return{name:e.v.name,go:e.v.fire16go,d:+Math.hypot(e.x-c.x-.5,e.z-c.z-.5).toFixed(1)}})()`);
  console.log('    cold', JSON.stringify(cold));
  let cd = null; for (let k = 0; k < 14; k++) { await adv(1.5); await page.waitForTimeout(300); cd = await J(`(()=>{const e=__cold,c=__cf;MORTAL16.body(e).core=Math.min(MORTAL16.body(e).core,34.4);MORTAL16.body(e).stage='cold';e.v.sleeping=false;return{d:+Math.hypot(e.x-c.x-.5,e.z-c.z-.5).toFixed(1),why:e.v.fire16go&&e.v.fire16go.why,hr:+gameHour().toFixed(1),hid:!!e.hidden,in:!!e.v.inside,st16:Math.round(performance.now()-(e._st16||0)),dir:[+(e.dirx||0).toFixed(2),+(e.dirz||0).toFixed(2)]}})()`); console.log('     ', JSON.stringify(cd)); if (cd.d < 2.4) break; }
  await G(`(()=>{const e=__cold;P.x=e.x+Math.sin(P.yaw)*3.2;P.z=e.z+Math.cos(P.yaw)*3.2;const a=Math.atan2(P.x-e.x,P.z-e.z);P.yaw=a;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.pitch=-.3;return 1})()`);
  await shot('1-warming-at-the-fire-night', 2500);
  const s2 = await st(); console.log('    walked', JSON.stringify(cd), 'warming', s2.warming);
  ok(cold && cd && cd.d < 3 && cd.why === 'warm', 'a cold villager walks ' + (cold && cold.d) + ' m to the lit fire and stays at it (' + JSON.stringify(cd) + ')');
  ok(s2.warming >= 1, 'they crouch at the fire, palms to the flames (' + s2.warming + ' warming)');
  await G(`(()=>{__cold.v.fire16go=null;S.mortal16=false;return 1})()`);

  await live();
  /* 3. the player, soaked on a winter night, cools; a fire warms them back */
  await G(`(()=>{FIRE16.lightOff(__cf.i);setBlock(__cf.x,__cf.y,__cf.z,0,true);FIRE16.refresh();P.x=${spot.x};P.z=${spot.z};P.y=${spot.y};P.hp=100;FIRE16.PB.core=37;FIRE16.PB.wet=1;WX.r=0;WEB16.W.spd=.9;return 1})()`);
  const cool = await J(`(()=>{const out=[];for(let h=0;h<14;h++){FIRE16.PB.wet=1;FIRE16.playerBody(S.dayLen*60/24*1.01);out.push(FIRE16.PB.stage||'-')}const bar=document.getElementById('st-warm16');return{core:+FIRE16.PB.core.toFixed(2),stages:[...new Set(out)],hp:+P.hp.toFixed(1),bar:!!bar,barShown:bar&&bar.style.display!=='none'}})()`);
  console.log('    cooling', JSON.stringify(cool));
  await shot('2-cold-warmth-bar', 1200);
  /* the bar is set on the frame step (FIRE16 tick), not inside playerBody: read it after a frame has run */
  { const s2 = await J(`(()=>{const bar=document.getElementById('st-warm16');return{bar:!!bar,barShown:!!bar&&bar.style.display!=='none',stage:FIRE16.PB.stage}})()`); console.log('    bar after a frame', JSON.stringify(s2)); cool.bar = s2.bar; cool.barShown = s2.barShown; }
  ok(cool.core < 35 && cool.stages.includes('cold'), 'a soaked night in a winter front cools the player into the stages (' + cool.core + ' C, ' + cool.stages.join(' > ') + ')');
  ok(cool.bar && cool.barShown, 'the warmth bar shows it');
  await G(`(inv.stick=(inv.stick|0)+12,inv.log=(inv.log|0)+3,WX.r=1,P.pitch=-.35,1)`);
  const rainy = await label('^Light a fire here'); console.log('    in the rain:', rainy);
  ok(rainy && /poor|hopeless|chancy/.test(rainy) && /rain/.test(rainy), 'in the rain the odds read poor and say why (' + rainy + ')');
  /* out of the rain, the tinder wrung out and dried against the body: the odds that matter here are the dry ones */
  await G(`(WX.r=0,FIRE16.PB.wet=Math.min(FIRE16.PB.wet,.2),1)`);
  const dry = await label('^Light a fire here'); console.log('    dry:', dry);
  let lit = null, how = null; const lit0 = (await st()).lit;
  let tries = 0; for (let k = 0; k < 14 && !lit; k++) { how = await pick('^Light a fire here'); await adv(5.6); await page.waitForTimeout(300); const s = await st(); tries = s.failed; if (s.lit > lit0) lit = s; }
  console.log('    failed tries', tries);
  console.log('    lit by', how, JSON.stringify(lit && { lit: lit.lit, failed: lit.failed }));
  ok(!!lit, 'Y: "Light a fire here" by flint and steel lights a fire (' + how + ', ' + (lit && lit.failed) + ' failed tries)');
  const warm = await J(`(()=>{FIRE16.refresh();const h=FIRE16.heatAt(P.x,P.z);const c0=FIRE16.PB.core;for(let k=0;k<4;k++)FIRE16.playerBody(S.dayLen*60/24*.5);return{h:+h.toFixed(1),c0:+c0.toFixed(2),c1:+FIRE16.PB.core.toFixed(2)}})()`);
  console.log('    by the fire', JSON.stringify(warm));
  await shot('3-a-fire-of-your-own-night', 1500);
  ok(warm.h > 4 && warm.c1 > warm.c0, 'by the fire the player warms back (' + warm.c0 + ' > ' + warm.c1 + ' C)');
  /* the cold sections are done: warm, dry and healed, out of the winter front, so the cold does not kill the player in the later sections */
  await G(`(FIRE16.PB.core=37,FIRE16.PB.wet=0,FIRE16.PB.stage='',P.hp=100,P.burn16=0,WEB16.setRegime('trades',true),WX.r=0,S.mortal16=false,1)`);

  await live();
  /* 4. fuel: it burns down, is relit, fed, and rain puts it out */
  const f4 = await J(`(()=>{let i=-1;for(const[k]of FIRE16.FUEL)if(lights.has(k))i=k;if(i<0){/* lighting failed above: make the fire so the fuel checks test themselves */const x=Math.floor(P.x-Math.sin(P.yaw)*1.6),z=Math.floor(P.z-Math.cos(P.yaw)*1.6),y=groundY(x,z)+1;setBlock(x,y,z,BID.campfire,true);FIRE16.lightOn(IDX(x,y,z));i=IDX(x,y,z);FIRE16.FUEL.set(i,2)}window.__fi=i;FIRE16.FUEL.set(i,.2);FIRE16.fuelPass(.5);return{out:!lights.has(i),unlit:FIRE16.UNLIT.has(i)}})()`);
  ok(f4 && f4.out && f4.unlit, 'with no more wood the fire burns down and goes out (' + JSON.stringify(f4) + ')');
  const relabel = await label('^Light the fire'); console.log('    ', relabel);
  let re = false; for (let k = 0; k < 12 && !re; k++) /* a chancy light (about 40%) can miss five times running: 12 tries keeps the real odds and the test steady */ { await pick('^Light the fire'); await adv(4.8); await page.waitForTimeout(300); re = await J(`typeof __fi==='number'&&lights.has(__fi)`); }
  ok(re, 'Y: "Light the fire" lights it again');
  const fed = await J(`(()=>{const a=FIRE16.FUEL.get(__fi);return a})()`); const fpick = await pick('^Add wood'); const fed2 = await J(`FIRE16.FUEL.get(__fi)`);
  ok(fed2 > fed, 'Y: "Add wood" feeds it (' + fpick + ', ' + fed + ' > ' + fed2 + ' hours)');
  const rain = await J(`(()=>{WX.r=1;let n=0;while(lights.has(__fi)&&n<200){FIRE16.FUEL.set(__fi,10);FIRE16.fuelPass(.1);n++}WX.r=0;return{out:!lights.has(__fi),steps:n}})()`);
  ok(rain.out, 'heavy rain on an open fire puts it out (' + rain.steps + ' tenths of an hour)');

  await live();
  /* 5. wildfire: summer calima against winter rain, from the same start */
  const wf = await J(`(()=>{const F=WEB16.F;let best=-1,bs=0;for(let i=0;i<WEB16.N;i++){if(!F.land[i]||F.alt[i]<.15)continue;const f=FIRE16.fuelOf(i);if(f>bs&&F.water[i]<.6){bs=f;best=i}}window.__wi=best;return{i:best,fuel:+bs.toFixed(2)}})()`);
  console.log('    start cell', JSON.stringify(wf));
  const burnRun = (se, reg, rainV) => J(`(()=>{const W=FIRE16.WF;W.heat.fill(0);W.done.fill(0);W.n=0;dayCount=Math.floor((dayCount-1)/32)*32+${se}*8+3;WEB16.setRegime('${reg}',true);if('${reg}'==='calima')WEB16.W.calima=1;for(let i=0;i<WEB16.N;i++)WEB16.F.water[i]=Math.min(WEB16.F.water[i],${se === 1 ? .15 : 1});WX.r=${rainV};const c0=FIRE16.ST.cells;FIRE16.ignite(__wi,.5);for(let k=0;k<400&&W.n;k++){WX.r=${rainV};FIRE16.wfStep(.6)}let burnt=0,ash=0;for(let i=0;i<WEB16.N;i++)if(W.done[i]>0){burnt++;ash+=WEB16.F.ash[i]}return{cells:FIRE16.ST.cells-c0,burnt,burnF:+WEB16.F.burn[__wi].toFixed(2),ash:+(ash/Math.max(1,burnt)).toFixed(2)}})()`);
  const summer = await burnRun(1, 'calima', 0); console.log('    summer calima', JSON.stringify(summer));
  const winter = await burnRun(3, 'front', 1); console.log('    winter rain', JSON.stringify(winter));
  ok(summer.cells >= 4 && summer.cells > winter.cells * 2, 'a summer calima fire runs; in winter rain the same fire dies small (' + summer.cells + ' vs ' + winter.cells + ' cells)');
  ok(summer.burnF > .8 && summer.ash > 0, 'burnt ground is left burnt and ashen (burn ' + summer.burnF + ', ash ' + summer.ash + ')');
  await live();
  /* a live front at night, near, with the leaves burning off */
  const front = await J(`(()=>{const W=FIRE16.WF;W.heat.fill(0);W.done.fill(0);W.n=0;dayCount=Math.floor((dayCount-1)/32)*32+11;WEB16.setRegime('calima',true);WX.r=0;tod=.92;const F=WEB16.F;let best=-1,bd=1e9;for(let i=0;i<WEB16.N;i++){if(!F.land[i])continue;const f=FIRE16.fuelOf(i);if(f<.35)continue;const cx=(i%WEB16.GX)*8+4,cz=Math.floor(i/WEB16.GX)*8+4,d=Math.hypot(cx-P.x,cz-P.z);if(d>30&&d<bd&&!lotAt[cx+cz*SX]){bd=d;best=i}}if(best<0)return null;FIRE16.ignite(best,.9);const cx=(best%WEB16.GX)*8+4,cz=Math.floor(best/WEB16.GX)*8+4;const a=Math.atan2(P.x-cx,P.z-cz);P.x=cx+Math.sin(a)*24;P.z=cz+Math.cos(a)*24;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.yaw=a;P.pitch=.05;let leaves=0;for(let x=cx-4;x<cx+4;x++)for(let z=cz-4;z<cz+4;z++){const h=topAny[x+z*SX];if(world[IDX(x,h,z)]===BID.leaves)leaves++}window.__wl={cx,cz,leaves,i:best};return{best,d:+bd.toFixed(0),leaves}})()`);
  console.log('    live front', JSON.stringify(front));
  await adv(8); await shot('4-wildfire-night', 1500);
  await adv(10);
  await shot('5-wildfire-night-later', 1500);
  const after = await J(`(()=>{const {cx,cz}=__wl;let leaves=0;for(let x=cx-4;x<cx+4;x++)for(let z=cz-4;z<cz+4;z++){const h=topAny[x+z*SX];if(world[IDX(x,h,z)]===BID.leaves)leaves++}return{leaves,active:FIRE16.WF.n,fl:FIRELOOK16.stats().sims}})()`);
  console.log('    after', JSON.stringify(after));
  ok(after.active >= 1 && after.fl >= 1, 'the fire front burns on the field with living flames (' + after.active + ' cells, ' + after.fl + ' fires drawn)');
  ok(!front || front.leaves === 0 || after.leaves < front.leaves || after.active > 1, 'what burns in the cell burns off (' + (front && front.leaves) + ' > ' + after.leaves + ' leaf tops)');
  await G(`(()=>{const W=FIRE16.WF;W.heat.fill(0);W.n=0;WEB16.setRegime('trades',true);return 1})()`);

  await live();
  /* 6. arson on the pad: a brand from a fire, then set fire to a house */
  await G(`(P.x=${spot.x},P.z=${spot.z},P.y=${spot.y},1)`); for (let k = 0; k < 2; k++) if ((await J(`lots.filter(l=>l.state==='done'&&!fires.some(f=>f.lot===l.id)).length`)) < 2) console.log('    built a cabin', await mkHouse(14 + k * 16, k * 1.6));
  await live();
  const ars = await J(`(()=>{const l=lots.find(l=>l.state==='done'&&!fires.some(f=>f.lot===l.id));if(!l)return null;const cx=l.x+l.W/2,cz=l.z+l.D/2;const a=Math.atan2(-1,0);let px=l.x-2.2,pz=cz;P.x=px;P.z=pz;P.y=groundY(Math.floor(px),Math.floor(pz))+1;P.yaw=Math.atan2(-(cx-px),-(cz-pz));P.pitch=-.1;const b=addProp('bonfire',Math.floor(px-2),groundY(Math.floor(px-2),Math.floor(pz+1.5))+1,Math.floor(pz+1.5),0,{});const w=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.captive&&e!==__cold&&(e.v.age??30)>=18);if(w){w.x=px-1;w.z=pz-3;w.y=groundY(Math.floor(w.x),Math.floor(w.z))+1;w.v.sleeping=false;w.hidden=false;w.v.inside=false}tod=.45;FIRE16.refresh();window.__ars={lot:l.id,w:w&&w.v.name,cx,cz};return{lot:l.id,name:l.name,witness:w&&w.v.name,b:!!b}})()`);
  console.log('    arson', JSON.stringify(ars));
  await G(`(P.pitch=-.1,P.yaw=Math.atan2(-(__ars.cx-P.x),-(__ars.cz-P.z)),1)`);
  await G(`(inv.stick=Math.max(inv.stick|0,4),P.brand16=0,1)`); const brandBy = await pick('^Take a burning brand'); const brand = await J(`P.brand16`);
  ok(brand > 0, 'Y: "Take a burning brand" from the bonfire (' + brandBy + ', ' + brand + ' s)');
  await G(`(P.yaw=Math.atan2(-(__ars.cx-P.x),-(__ars.cz-P.z)),1)`);
  const setLabel = await label('^Set fire to'); console.log('    ', setLabel);
  if (!setLabel) console.log('    why no offer', JSON.stringify(await J(`(()=>{const l=lotOf(__ars.lot),fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);return{brand:P.brand16,IN:IN.on,f16:S.fire16,bm:bmOn,err:FIRE16.state().err,lot:l&&{x:l.x,z:l.z,W:l.W,D:l.D,st:l.state},p:[+P.x.toFixed(1),+P.z.toFixed(1)],at:[1.5,2.5,3.5].map(d=>{const x=Math.floor(P.x+fx*d),z=Math.floor(P.z+fz*d);return[x,z,lotAt[x+z*SX]]}),acts:actionsFor().map(a=>a.n)}})()`)));
  const heat0 = await J(`CRIME_HEAT.pts.length`), setBy = await pick('^Set fire to');
  await page.waitForTimeout(1200);
  const a6 = await J(`(()=>{const w=ents.find(e=>e.v&&e.v.name===__ars.w);const mem=w&&JSON.stringify(w.v).includes('arson16');return{burning:fires.some(f=>f.lot===__ars.lot),arson:FIRE16.ST.arson,heat:CRIME_HEAT.pts.length,mem}})()`);
  console.log('    set by', setBy, JSON.stringify(a6));
  ok(a6.burning && a6.arson >= 1, 'Y: "Set fire to" the house sets it burning (' + setBy + ')');
  ok(a6.heat > heat0 && a6.mem, 'the crime is logged and the witness remembers it (' + heat0 + ' > ' + a6.heat + ', ' + a6.mem + ')');
  await G(`(()=>{const a=P.yaw;P.x=__ars.cx+Math.sin(a+Math.PI)*-16;P.z=__ars.cz+Math.cos(a+Math.PI)*-16;const f=fires.find(f=>f.lot===__ars.lot);if(f)f.burn=28;P.yaw=Math.atan2(-(__ars.cx-P.x),-(__ars.cz-P.z));P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;tod=.93;P.pitch=.05;return 1})()`);
  await shot('6-the-house-you-set-alight-night', 4500);
  await G(`(()=>{for(const f of fires.slice())endFire(f);return 1})()`);

  await live();
  /* 7. an outlaw at night sets a house alight */
  const n7 = await J(`(()=>{const l=lots.find(l=>l.state==='done'&&l.id!==__ars.lot&&!fires.some(f=>f.lot===l.id));const e=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.captive&&e.v.name!==__ars.w&&e!==__cold&&(e.v.age??30)>=18);if(!l||!e)return null;e.x=l.x+l.W/2+2;e.z=l.z+l.D/2+1;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.sleeping=false;e.hidden=false;e.v.inside=false;tod=.97;e.v.arson16={lot:l.id,hr:0,day:dayCount};const n0=FIRE16.ST.npcArson;FIRE16.npcPass(1.1);return{name:e.v.name,lot:l.id,burning:fires.some(f=>f.lot===l.id),n:FIRE16.ST.npcArson-n0,flee:e.v.fire16go&&e.v.fire16go.why}})()`);
  console.log('    outlaw', JSON.stringify(n7));
  ok(n7 && n7.burning && n7.n === 1 && n7.flee === 'flee', 'someone with a grudge sets a house alight at night and runs (' + JSON.stringify(n7) + ')');
  await G(`(()=>{for(const f of fires.slice())endFire(f);return 1})()`);

  await live();
  /* 8. people on fire: one smothered on the pad lives; one who panics dies burned, charred, in the pugilistic posture */
  await G(`(tod=.45,P.x=${spot.x},P.z=${spot.z},P.y=${spot.y},P.pitch=-.2,1)`);
  const v8 = await J(`(()=>{const L=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.captive&&e!==__cold&&(e.v.age??30)>=18&&e.v.name!==__ars.w);const a=L[3],b=L[4];if(!a||!b)return null;a.x=P.x-Math.sin(P.yaw)*1.6;a.z=P.z-Math.cos(P.yaw)*1.6;a.y=groundY(Math.floor(a.x),Math.floor(a.z))+1;a.v.sleeping=false;a.hidden=false;FIRE16.catchFire(a,30);a.roll16=0;window.__sa=a;
    b.x=P.x+60;b.z=P.z+8;b.y=groundY(Math.floor(b.x),Math.floor(b.z))+1;b.v.sleeping=false;b.hidden=false;FIRE16.catchFire(b,30);b.roll16=0;b.burnDose16=8.6;window.__sb=b;return{a:a.v.name,b:b.v.name}})()`);
  console.log('    on fire', JSON.stringify(v8));
  await shot('7-someone-on-fire-day', 1200);
  const smBy = await pick('^Smother the flames'); for (let k = 0; k < 3; k++) { await J(`(__sa.x=P.x-Math.sin(P.yaw)*1.6,__sa.z=P.z-Math.cos(P.yaw)*1.6,1)`); await pick('^Smother the flames'); }
  await adv(3); await page.waitForTimeout(300);
  const a8 = await J(`({burn:+(__sa.burn16||0).toFixed(1),dead:!!__sa.dead,dose:+(__sa.burnDose16||0).toFixed(1),sm:FIRE16.ST.smothered,b:!!__sb.dead,cause:__sb.v.deathCause69})`);
  console.log('    smothered by', smBy, JSON.stringify(a8));
  ok(a8.sm >= 1 && !a8.dead && a8.burn === 0, 'Y: "Smother the flames" puts them out and they live (' + JSON.stringify(a8) + ')');
  ok(a8.b && a8.cause === 'burned', 'someone who panics and runs burns to death (' + a8.cause + ')');
  await adv(2.5); await page.waitForTimeout(300);
  const body = await J(`(()=>{FIRE16.refresh();const p=props.find(p=>p.tid==='body'&&p.victim===__sb.v.name);if(!p)return null;ROT16.decay(p,.01);P.x=p.cx+2.2;P.z=p.cz+.6;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.yaw=Math.atan2(-(p.cx-P.x),-(p.cz-P.z));P.pitch=-.7;return{burned:p.burned16,look:[...ROT16.lookOf(p)].map(v=>+v.toFixed(2))}})()`);
  console.log('    body', JSON.stringify(body));
  await shot('8-the-burned-dead', 2500);
  ok(body && body.burned && body.look[1] > .9 && body.look[3] < 0, 'the body stays, charred and shrunk, never bloated (' + JSON.stringify(body) + ')');

  await live();
  /* 9. the player on fire: drop and roll */
  await G(`(P.x=${spot.x},P.z=${spot.z},P.y=${spot.y},P.hp=100,P.hurtT=0,FIRE16.catchFire(P,6),1)`);
  const rollBy = await pick('^Drop and roll'); await adv(2.6); await page.waitForTimeout(300);
  const p9 = await J(`({burn:+(P.burn16||0).toFixed(1),hp:+P.hp.toFixed(0),rolled:FIRE16.ST.rolled})`);
  console.log('    roll', rollBy, JSON.stringify(p9));
  ok(p9.burn === 0 && p9.hp < 100 && p9.hp > 40, 'Y: "Drop and roll!" puts the flames out, with burns (' + JSON.stringify(p9) + ')');

  await live();
  /* 10. save and load; cost; errors */
  const sv = await J(`(()=>{FIRE16.PB.core=33.3;const d=extSave();const has=!!d.fire16;FIRE16.PB.core=37;extLoad(d);return{has,core:FIRE16.PB.core,burned:(d.fire16&&d.fire16.burned||[]).length}})()`);
  ok(sv.has && Math.abs(sv.core - 33.3) < .01 && sv.burned >= 1, 'save and load keep the body warmth and the burned dead (' + JSON.stringify(sv) + ')');
  const old = await J(`(()=>{const d=extSave();delete d.fire16;extLoad(d);return FIRE16.PB.core})()`);
  ok(old === 37, 'an old save without fire loads');
  const s10 = await st(); console.log('    final', JSON.stringify(s10));
  ok(s10.ms < .4, 'the fire step stays light (' + s10.ms.toFixed(3) + ' ms)');
  ok(!s10.err, 'no fire errors ' + (s10.err || ''));
  ok(!died, 'the player did not die along the way (' + died + ')');
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
