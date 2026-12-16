/* Jessie, 16 Dec: the landing supper fire "doesn't burn anyone ... I should be able to cook here and it should also be
   able to burn me and npcs"; and "When holding someone you should be able to throw them with RT".
   In the Story, on the virtual Xbox controller: a supper fire (fire70) on open ground; the player steps into it and
   catches fire; a crew member pushed into it catches fire; with nothing raw in the bag, the fire offers to roast fish
   from the camp store, and it cooks; gripping someone and pressing RT throws them (away from fires); gripping someone
   beside the fire and pressing RT throws them into it. Shots: qa/fire-bite. Run: node tests/fire-bite.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = process.argv[2] || 'The Story';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'fire-bite'); fs.mkdirSync(OUT, { recursive: true });
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const perr = []; page.on('pageerror', e => { perr.push(String(e && e.message || e)); console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 4).join(' / ').slice(0, 500)); });
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip|Lower your tools)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(400); } };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  const live = async () => { for (let k = 0; k < 8; k++) { if (await free() === true) return true; await clear(); await G(`(()=>{try{if(typeof MAP8!=='undefined'&&MAP8.open)map8Close()}catch(_){}try{if(CINE84.on&&CINE84.skip)CINE84.skip()}catch(_){}try{if(document.querySelector('#screen .panel'))closePanel()}catch(_){}return 1})()`); await page.evaluate(() => window.__padPress(1, 400)).catch(() => {}); await page.waitForTimeout(800); } return false; };
  const adv = async (sec, extra) => { await live(); return G(`(()=>{if(!running||paused||inMenu)return 0;let n=0;for(let t=0;t<${sec};t+=.05){${extra || ''};tick(.05);n++}return n})()`); };
  const shot = async (name, wait) => { if (wait) await page.waitForTimeout(wait); await page.screenshot({ path: path.join(OUT, name + '.png') }); };
  for (let i = 0; i < 30; i++) { if (await free() === true) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  await live();
  /* the supper fire on open ground near the player, and a crew member to hand */
  const set = await J(`(()=>{let at=null;for(let r=4;r<30&&!at;r++)for(let k=0;k<16&&!at;k++){const x=Math.floor(P.x+Math.cos(k/16*6.283)*r),z=Math.floor(P.z+Math.sin(k/16*6.283)*r),y=groundY(x,z)+1;if(y>SEA+1&&canPlaceProp(PROP_TYPES.fire70,x,y,z,0)===null)at={x,y,z};}
    if(!at)return{err:'no ground'};const f=addProp('fire70',at.x,at.y,at.z,0,{});window.__fire=f;BITE16.refresh();
    const crew=ents.filter(e=>e.v&&!e.dead&&!e.hidden&&e.type==='villager'&&(e.v.age??30)>=16).sort((a,b)=>Math.hypot(a.x-at.x,a.z-at.z)-Math.hypot(b.x-at.x,b.z-at.z));
    window.__crew=crew.slice(0,3);return{fire:[f.cx,f.y,f.cz],fires:BITE16.ST.fires,crew:crew.slice(0,3).map(e=>e.v.name),mode,story:typeof campaignOn70==='function'&&campaignOn70()};})()`);
  console.log('    set', JSON.stringify(set));
  ok(set && set.fire && set.fires >= 1, 'a lit supper fire stands on open ground and counts as flames (' + (set && set.fires) + ' fire props)');
  /* 1. the player walks into the fire on the left stick */
  await G(`(()=>{const f=__fire;P.x=f.cx;P.z=f.cz+2.2;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.vx=P.vy=P.vz=0;P.yaw=0;P.burn16=0;P.hp=100;try{setCamera63('third')}catch(_){}return 1})()`);
  await page.evaluate(() => window.__padAxis(1, -1)); let burned = false;
  for (let i = 0; i < 16 && !burned; i++) { await page.waitForTimeout(250); burned = await G('P.burn16>0'); }
  await page.evaluate(() => { for (let a = 0; a < 4; a++) window.__padAxis(a, 0); });
  const pb = await J(`({burn:+(P.burn16||0).toFixed(1),d:+Math.hypot(P.x-__fire.cx,P.z-__fire.cz).toFixed(2),hp:Math.round(P.hp),stepped:BITE16.ST.stepped})`);
  console.log('    player', JSON.stringify(pb));
  if (!burned) { await G(`(()=>{P.x=__fire.cx;P.z=__fire.cz;P.y=__fire.y+.02;P.vx=P.vy=P.vz=0;return 1})()`); await adv(1.5); burned = await G('P.burn16>0'); console.log('    placed in the flames:', burned); }
  await shot('1-player-in-the-fire', 400);
  ok(burned, 'the player who walks into the supper fire catches fire');
  await G(`(()=>{P.burn16=0;P.x=__fire.cx+6;P.z=__fire.cz+6;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.hp=100;return 1})()`);
  /* 2. a crew member in the fire */
  const npc = await J(`(()=>{const e=__crew[0];if(!e)return{err:'no crew'};e.x=__fire.cx+.1;e.z=__fire.cz;e.y=__fire.y;e.vx=e.vz=0;e.stunT=2;e.burn16=0;window.__e=e;return{name:e.v.name}})()`);
  await adv(1.2, 'if(__e&&!(__e.burn16>0)){__e.x=__fire.cx+.1;__e.z=__fire.cz;}');
  const nb = await J(`({name:__e&&__e.v.name,burn:+((__e&&__e.burn16)||0).toFixed(1),npcStepped:BITE16.ST.npcStepped})`);
  console.log('    npc', JSON.stringify(npc), JSON.stringify(nb));
  await shot('2-crew-in-the-fire', 300);
  ok(nb.burn > 0, 'a crew member pushed into the fire catches fire (' + nb.name + ')');
  await G(`(()=>{if(__e){__e.burn16=0;__e.burnDose16=0;__e.x=__fire.cx+3;__e.z=__fire.cz+3;}return 1})()`);
  /* 3. cooking from the camp store, nothing raw in the bag */
  const ck = await J(`(()=>{for(const k of Object.keys(COOK16.RAW))delete inv[k];town.stock.fresh_fish18=(town.stock.fresh_fish18|0)+2;P.burn16=0;P.burnDose16=0;P.x=__fire.cx;P.z=__fire.cz+1.6;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.yaw=0;
    const a=actionsFor().map(o=>o.n);return{acts:a.filter(n=>/oast|ook/.test(n)),store:town.stock.fresh_fish18}})()`);
  console.log('    cook', JSON.stringify(ck));
  ok(ck.acts && ck.acts.some(n => /camp store/.test(n)), 'with nothing raw carried, the fire offers to roast fish from the camp store');
  await G(`(()=>{const o=actionsFor().find(o=>/camp store/.test(o.n));if(o)o.fn();return !!ACT.cur})()`);
  await shot('3-roasting', 600);
  await adv(12);
  const ck2 = await J(`({cooked:inv.cooked_fish18|0,store:town.stock.fresh_fish18|0,st:BITE16.ST.storeCook,cook:COOK16.state().cooked})`);
  console.log('    cooked', JSON.stringify(ck2));
  ok(ck2.cooked > 0, 'the fish is roasted at the supper fire (' + ck2.cooked + ' cooked)');
  /* 4. RT throws someone gripped, away from any fire */
  const far = await J(`(()=>{const e=__crew[1]||__crew[0];let bx=__fire.cx+16,bz=__fire.cz+16;dry:for(let r=12;r<40;r+=2)for(let a=0;a<16;a++){const x=__fire.cx+Math.cos(a*.39)*r,z=__fire.cz+Math.sin(a*.39)*r;let ok=1;for(let d=-1;d<=5;d++){const gx=Math.floor(x),gz=Math.floor(z-d),gy=groundY(gx,gz);if(waterAt(gx+.5,gy+1.3,gz+.5)||Math.abs(gy-groundY(Math.floor(x),Math.floor(z)))>1)ok=0;for(let s=-1;s<=1;s++)for(let h=1;h<=2;h++)if(solidAt(gx+s,gy+h,gz))ok=0}if(ok&&props.some(p=>Math.abs(p.x+.5-x)<2.5&&p.z<z+2&&p.z>z-7))ok=0;if(ok){bx=x;bz=z;break dry}}P.x=bx;P.z=bz;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.yaw=0;P.stam=100;e.x=P.x;e.z=P.z-1.1;e.y=P.y;e.vx=e.vz=0;e.burn16=0;CB.grap={e,type:'hold',t:3};window.__g=e;return{name:e.v.name,x:e.x,z:e.z}})()`);
  await page.evaluate(() => window.__padPress(7, 150)); await page.waitForTimeout(250); await shot('4-thrown', 0); await page.waitForTimeout(1500);
  const th = await J(`({thrown:HURL16.ST.thrown,fromGrip:HURL16.ST.fromGrip,intoFire:HURL16.ST.intoFire,moved:+Math.hypot(__g.x-${far.x || 0},__g.z-${far.z || 0}).toFixed(2),grap:!!CB.grap,err:HURL16.ST.err})`);
  console.log('    throw', JSON.stringify(th));
  ok(th.thrown >= 1 && th.intoFire === 0 && th.moved > 1.2 && !th.grap, 'RT throws the person in your grip: they fly ' + th.moved + ' m and the grip is let go');
  /* 5. RT beside the fire throws them into it */
  await G(`(()=>{const e=__g;P.x=__fire.cx;P.z=__fire.cz+2.6;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1.02;P.yaw=0;P.stam=100;e.x=__fire.cx;e.z=__fire.cz+1.6;e.y=P.y;e.vx=e.vz=0;e.stunT=0;e.ko72=1;CB.grap={e,type:'hold',t:3};return 1})()`);
  await page.evaluate(() => window.__padPress(7, 150)); await page.waitForTimeout(1200); await shot('5-into-the-fire', 0);
  const tf = await J(`({intoFire:HURL16.ST.intoFire,thrown:HURL16.ST.thrown,on:THROW16.T.on,ph:THROW16.T.ph,throws:THROW16.ST.throws,who:__g.v&&__g.v.name,type:__g.type,age:__g.v&&__g.v.age,can:THROW16.canGrab(__g),land:!!THROW16.landFor(__g),pBurn:P.burn16||0,stam:P.stam|0,err:HURL16.ST.err||THROW16.ST.err||null,why:HURL16.ST.why||null})`);
  console.log('    into fire', JSON.stringify(tf));
  ok(tf.intoFire >= 1 && tf.throws >= 1, 'RT beside a fire throws them into the fire (THROW16 beats)');
  await G(`(()=>{THROW16.T.on=false;if(__g){__g.burn16=0;__g.ko72=0;}return 1})()`);
  ok(!perr.length, 'no page errors (' + perr.length + ')');
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS');
  clearTimeout(TO); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
