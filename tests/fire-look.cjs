/* The fire look (055zzj, FIRELOOK16), on the virtual Xbox controller.
   Jessie's references: a crown fire at night, a brush fire by day, a palm shedding sparks in the wind, a house burning out
   of its windows and roof, people on fire with flames trailing off them, black smoke.
   - No flame boxes: fire props are drawn without their old orange cubes; the campfire block is a ring of stones and logs.
   - Flames, sparks and smoke are pooled (no per-frame allocation) and stay inside the frame budget.
   - A burning house breathes out of its openings and roof, throws a GPU spark field and black smoke, and hazes the air.
   - A person on fire carries flames that trail behind them as they walk.
   - Contact sheets in qa/fire-look. No page errors.
   Run: node tests/fire-look.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'fire-look'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip|Lower your tools)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(400); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof FIRELOOK16==='object'&&typeof FL16==='object'`), 'the fire look is loaded');
  await G(`(S.flames84=true,S.mortal16=false,S.knock16=false,S.company16=false,WEB16.setRegime('trades',true),WX.r=0,1)`);
  const st = () => J(`FIRELOOK16.stats()`);
  /* First Light has no finished houses yet: build a cabin from its own blueprint where there is flat ground ahead */
  const mkHouse = async (d, side) => { for (const s of [side || 0, 1.6, -1.6, .8, -.8, 2.4, -2.4, 3.14]) { const r = await mkHouse1(d, s); if (r != null && typeof r === 'number') return r; } return null; };
  const mkHouse1 = (d, side) => J(`(()=>{const a=P.yaw+(${side || 0});for(let r=${d};r<${d}+30;r+=2){const x0=Math.floor(P.x-Math.sin(a)*r),z0=Math.floor(P.z-Math.cos(a)*r),d0=BP_DEF.cabin;if(!d0)return null;const g=groundY(x0,z0);let flat=g>SEA+1;for(let u=-1;u<=d0.W&&flat;u++)for(let v=-1;v<=d0.D&&flat;v++){if(Math.abs(groundY(x0+u,z0+v)-g)>1||lotAt[(x0+u)+(z0+v)*SX])flat=false}if(!flat)continue;
    const bp=makeBP('cabin',0,x0,z0,g+1,{auto:true});const lot=lotForBP(bp);bps.push(bp);bp.lot=lot.id;for(let u=0;u<d0.W;u++)for(let v=0;v<d0.D;v++)for(let y=g+1;y<g+12;y++){const b=world[IDX(x0+u,y,z0+v)];if(b&&b!==BID.campfire)setBlock(x0+u,y,z0+v,0,true)}for(const[x,y,z,b]of bp.list)if(b)setBlock(x,y,z,b,true);bp.done=bp.list.map(()=>1);try{completeLot(lot)}catch(e){lot.state='done'}try{planFinish(bp)}catch(_){}/* the door and household, as a real build finishes (003 planFinish) */return lot.id}return null})()`);
  /* scenes (a Keilan objecting to new walls, a talk) and menus pause the world: answer or close them until it runs */
  const live = async () => { for (let k = 0; k < 6; k++) { if (await J(`running&&!inMenu&&!paused&&!(typeof CINE84!=='undefined'&&CINE84.on)&&!(typeof CINE69!=='undefined'&&CINE69.scene)`) === true) return true; await clear(); await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(400); await page.evaluate(() => window.__padPress(8, 150)).catch(() => {}); await page.waitForTimeout(700); } console.log('    (the world would not run)'); return false; };
  const shot = async (name, wait) => { await page.waitForTimeout(wait || 2500); await page.screenshot({ path: path.join(OUT, name + '.png'), timeout: 180000 }); };
  /* stand on open dry ground, looking out */
  const spot = await J(`(()=>{let best=null;for(let r=4;r<60&&!best;r+=3)for(let k=0;k<16&&!best;k++){const x=Math.floor(P.x+Math.cos(k/16*6.283)*r),z=Math.floor(P.z+Math.sin(k/16*6.283)*r),y=groundY(x,z);if(y<=SEA+1)continue;let flat=true;for(const[dx,dz]of[[3,0],[-3,0],[0,3],[0,-3],[6,0],[0,6]])if(Math.abs(groundY(x+dx,z+dz)-y)>1)flat=false;if(flat&&!lotAt[x+z*SX])best={x:x+.5,z:z+.5,y:y+1}}if(best){P.x=best.x;P.z=best.z;P.y=best.y;P.vx=P.vy=P.vz=0}P.pitch=-.12;return best})()`);
  console.log('    spot', JSON.stringify(spot));

  await live();
  /* 1. the crafted campfire at night: a ring of stones and logs, flames, no cube */
  await G(`(tod=.93,1)`);
  const cf = await J(`(()=>{const x=Math.floor(P.x-Math.sin(P.yaw)*2.6),z=Math.floor(P.z-Math.cos(P.yaw)*2.6),y=groundY(x,z)+1;setBlock(x,y,z,BID.campfire,true);try{if(!lights.has(IDX(x,y,z))){lights.set(IDX(x,y,z),{x,y,z,r:8});relight(x,y,z,8)}}catch(_){}return{x,y,z,lit:lights.has(IDX(x,y,z)),cf:FL16.O.cf.has(IDX(x,y,z)),solid:B[BID.campfire].solid}})()`);
  console.log('    campfire', JSON.stringify(cf));
  await shot('1-campfire-night', 3500);
  const s1 = await st(); console.log('    stats', JSON.stringify(s1));
  ok(cf.cf && s1.campfires >= 1 && s1.tongues > 10, 'the campfire block is a ring of stones and logs with living flames (' + s1.campfires + ' rings, ' + s1.tongues + ' tongues)');

  await live();
  /* 2. a bonfire and a hearth: their old flame cubes are not drawn */
  const pr = await J(`(()=>{const out=[];for(const[id,d]of[['bonfire',5.5],['hearth',4]]){const a=P.yaw+(id==='bonfire'?.6:-.6),x=Math.floor(P.x-Math.sin(a)*d),z=Math.floor(P.z-Math.cos(a)*d),y=groundY(x,z)+1;const p=addProp(id,x,y,z,0,{});out.push(!!p)}return out})()`);
  await shot('2-bonfire-and-hearth-night', 3500);
  const s2 = await st(); console.log('    props', JSON.stringify(pr), JSON.stringify(s2));
  ok(s2.boxesHidden >= 2 && s2.sims >= 3, 'fire props burn with real flames and their flame cubes are hidden (' + s2.boxesHidden + ' hidden, ' + s2.sims + ' fires)');

  await live();
  /* 3. a person on fire, walking: flames trail behind */
  const burner = await J(`(()=>{const e=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&(e.v.age??30)>=18);if(!e)return null;e.x=P.x-Math.sin(P.yaw)*5+Math.cos(P.yaw)*2;e.z=P.z-Math.cos(P.yaw)*5-Math.sin(P.yaw)*2;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.burn16=30;e.v.sleeping=false;e.v.inside=false;e.hidden=false;
    let t0=performance.now();window.__walk16=setInterval(()=>{const t=performance.now(),d=Math.min(1.2,(t-t0)*.0015);t0=t;/* 1.5 m a second by the clock: on a slow machine the timer fires once a drawn frame */e.x-=Math.cos(P.yaw)*d;e.z+=Math.sin(P.yaw)*d;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.dirx=-Math.cos(P.yaw);e.dirz=Math.sin(P.yaw);e.burn16=30},33);return e.v.name})()`);
  await shot('3-person-on-fire-walking', 3000);
  const s3 = await st();
  /* looked at while they are still walking: on a slow machine the flames had stood up straight again by the time the next question was asked */
  const one = () => J(`(()=>{const s=[...FX119.sims.values()].find(s=>s.body);if(!s)return null;let behind=0,n=0;const T=FL16.TP;for(let i=0;i<FL16.O.nt;i++){if(T[i*16+12]!==s.slot)continue;n++;const dx=T[i*16]-s.x,dz=T[i*16+2]-s.z;if(dx*Math.cos(P.yaw)-dz*Math.sin(P.yaw)>.05)behind++}return{n,behind}})()`);
  /* looked at ten times: how many tongues there are at one moment is chance (8 one time, 14 the next) */
  const trail = { n: 0, behind: 0 }; let seen10 = 0; for (let k = 0; k < 10; k++) { const t = await one(); if (t) { trail.n += t.n; trail.behind += t.behind; seen10++; } await page.waitForTimeout(90); } trail.n = +(trail.n / Math.max(1, seen10)).toFixed(1); trail.behind = +(trail.behind / Math.max(1, seen10)).toFixed(1);
  await G(`(clearInterval(window.__walk16),1)`); console.log('    burner', burner, JSON.stringify(trail));
  ok(seen10 > 6 && trail.n > 7 && trail.behind > trail.n * .4, 'a person on fire carries flames that trail behind as they walk (' + JSON.stringify(trail) + ')');
  await G(`(()=>{for(const e of ents)if(e.burn16)e.burn16=0;return 1})()`);

  await live();
  /* 4. a house burning at night: openings, roof, sparks on the wind, black smoke, haze */
  if (!(await J(`lots.some(l=>l.state==='done')`))) console.log('    built a cabin', await mkHouse(16));
  await live();
  const lot = await J(`(()=>{const id=FIRELOOK16.house();const l=lots.find(l=>l.id===id);if(!l)return null;const cx=l.x+l.W/2,cz=l.z+l.D/2;const a=Math.atan2(P.x-cx,P.z-cz);P.x=cx+Math.sin(a)*15;P.z=cz+Math.cos(a)*15;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.yaw=a;P.pitch=.05;return{id,cx,cz,W:l.W,D:l.D}})()`);
  console.log('    house', JSON.stringify(lot));
  if (lot) {
    await G(`(()=>{const f=fires.find(f=>f.lot===${lot.id});if(f){f.burn=30;f.out=0}return 1})()`);
    await shot('4-house-fire-night-15m', 5000);
    const s4 = await st(); console.log('    stats', JSON.stringify(s4));
    ok(s4.houseEm >= 4 && s4.tongues > 120, 'the house burns out of its openings and roof (' + s4.houseEm + ' emitters, ' + s4.tongues + ' tongues)');
    ok(s4.gpuSparks > 0 && s4.smoke > 20, 'sparks stream on the wind and black smoke rises (' + s4.gpuSparks + ' sparks, ' + s4.smoke + ' smoke)');
    ok(s4.haze > .02, 'the air near the fire hazes orange (' + s4.haze + ')');
    await G(`(()=>{const a=P.yaw;P.x=${lot.cx}+Math.sin(a)*42;P.z=${lot.cz}+Math.cos(a)*42;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.pitch=.1;return 1})()`);
    await shot('5-house-fire-night-42m', 3500);
    await G(`(tod=.45,1)`); await shot('6-house-fire-day-42m', 3000);
    await G(`(()=>{const f=fires.find(f=>f.lot===${lot.id});if(f)f.burn=48;return 1})()`); await shot('7-house-fire-roof-going', 3000);
  } else ok(false, 'no finished house to burn');

  await live();
  /* 5. a brush fire by day: one bright translucent flame sheet */
  await G(`(()=>{for(const f of fires.slice())endFire(f);FIRELOOK16.sheet(7,1.3,1300);P.pitch=-.05;return 1})()`);
  await shot('8-brush-fire-day', 3500);

  await live();
  /* cost and errors */
  const s9 = await st(); console.log('    final', JSON.stringify(s9));
  ok(s9.ms < 1.2, 'the fire step stays inside the frame budget (' + s9.ms.toFixed(3) + ' ms)');
  ok(!s9.err, 'no fire errors ' + (s9.err || ''));
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
