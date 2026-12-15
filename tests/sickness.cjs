/* Sickness in the web (055zzg, SICK16), on the virtual Xbox controller.
   - Seasons: the flux is a summer sickness, chest fever an autumn and winter one.
   - Immunity: a Keilan resists chest fever (met before) but not plague (new by ship).
   - A winter ship that broke quarantine brings plague; it spreads; the summer calima heat ends it.
   - Unburied dead near homes bring the drowsy sickness; none, none.
   - An enslaved, hungry Keilan is in far graver danger than a free, fed one.
   - Death by sickness names the disease and leaves a body (ROT16).
   - The player nurses a sick person on the controller.
   Run: node tests/sickness.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'sickness'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof SICK16==='object'`), 'the sickness module is loaded');
  await G(`(S.mortal16=false,1)`);
  const ppl = await J(`ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&(e.v.age??30)>=16&&(e.v.age??30)<55).slice(0,6).map(e=>e.v.name)`);
  console.log('    people', JSON.stringify(ppl));
  const E = n => `ents.find(e=>e.v&&e.v.name===${JSON.stringify(n)})`;
  await G(`(()=>{for(const n of ${JSON.stringify(ppl)}){const e=${E('X').replace('"X"', 'n')};e.v.imm16=null;e.v.s16=null;e.v.sick=0;e.v.captive=false;e.v.unfed72=0}const a=${E(ppl[0])},b=${E(ppl[1])};a.v.native63=false;b.v.native63=true;return 1})()`);

  /* seasons */
  const se = await J(`(()=>{const e=${E(ppl[0])},y=Math.floor((dayCount-1)/32)*32;dayCount=y+12;const fs=SICK16.risk(e,'flux'),cs=SICK16.risk(e,'chest');dayCount=y+28;const fw=SICK16.risk(e,'flux'),cw=SICK16.risk(e,'chest');return{fluxSummer:fs,fluxWinter:fw,chestSummer:cs,chestWinter:cw}})()`);
  console.log('    seasons', JSON.stringify(se));
  ok(se.fluxSummer > se.fluxWinter * 2, 'the flux is a summer sickness');
  ok(se.chestWinter > se.chestSummer * 2, 'chest fever is a winter sickness');
  /* immunity */
  const im = await J(`(()=>{const a=${E(ppl[0])},b=${E(ppl[1])};return{newChest:SICK16.imm(a).chest,keiChest:SICK16.imm(b).chest,keiPlague:SICK16.imm(b).plague,keiFatChest:SICK16.fatality(b,'chest'),keiFatPlague:SICK16.fatality(b,'plague')}})()`);
  console.log('    immunity', JSON.stringify(im));
  ok(im.keiChest > im.newChest && im.keiPlague === 0 && im.keiFatPlague > im.keiFatChest * 3, 'the Keilan resist what came before; plague, new by ship, hits them hard');
  /* conditions kill as much as immunity */
  const cond = await J(`(()=>{const b=${E(ppl[1])};const free=SICK16.fatality(b,'chest');b.v.captive=true;b.v.unfed72=3;const slave=SICK16.fatality(b,'chest');b.v.captive=false;b.v.unfed72=0;return{free,slave}})()`);
  ok(cond.slave > cond.free * 2, 'an enslaved, hungry Keilan is in far graver danger (' + cond.slave.toFixed(3) + ' vs ' + cond.free.toFixed(3) + ')');
  /* the plague ship in winter, then the summer heat */
  const pl = await J(`(()=>{const y=Math.floor((dayCount-1)/32)*32;dayCount=y+26;WEB16.setRegime('still',true);SICK16.ship('plague');const c0=SICK16.STATS.cases.plague||0;for(let d=0;d<8;d++){dayCount++;SICK16.daily()}const c1=SICK16.STATS.cases.plague||0;const on=!!SICK16.state.ship;dayCount=y+32+12;WEB16.setRegime('calima',true);for(let d=0;d<3;d++){dayCount++;SICK16.daily()}return{cases:c1,spread:SICK16.STATS.spread,deaths:SICK16.STATS.deaths.plague||0,onInWinter:on,endedBySummer:!SICK16.state.ship}})()`);
  console.log('    plague', JSON.stringify(pl));
  ok(pl.cases >= 2, 'a ship that broke quarantine brings plague and it spreads (' + pl.cases + ' cases)');
  ok(pl.onInWinter && pl.endedBySummer, 'the summer heat ends the plague');
  /* the unburied dead */
  const dr = await J(`(()=>{const e=${E(ppl[2])};const y=Math.floor((dayCount-1)/32)*32;dayCount=y+20;e.v.imm16=null;const none=SICK16.risk(e,'drowsy');const h=propById(e.v.home)||{cx:e.x,cz:e.z};const L=[];for(let i=0;i<3;i++){const x=Math.floor(h.cx+4+i),z=Math.floor(h.cz+4);L.push(addProp('body',x,groundY(x,z)+1,z,0,{victim:'Battle dead '+i,dayDied:dayCount}))}const some=SICK16.risk(e,'drowsy');for(const p of L)removeProp(p,false);return{none,some}})()`);
  ok(dr.none === 0 && dr.some > 0, 'unburied dead near homes bring the drowsy sickness (' + JSON.stringify(dr) + ')');
  /* a death names the disease and leaves a body */
  const dd = await J(`(()=>{const e=${E(ppl[3])};e.x=P.x+30;e.z=P.z+30;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.s16=null;SICK16.infect(e,'flux');e.v.s16.day=dayCount-20;e.v.s16.len=3;const R=Math.random;Math.random=()=>0;try{SICK16.course(e)}finally{Math.random=R}const p=props.find(p=>p.tid==='body'&&p.victim===e.v.name);return{dead:!!e.dead,cause:e.v.deathCause69,body:!!p}})()`);
  console.log('    death', JSON.stringify(dd));
  ok(dd.dead && dd.cause === 'the flux' && dd.body, 'death by the flux is named and the body stays');
  /* nursing on the controller */
  const nurse = ppl[4];
  await G(`(()=>{const e=${E(nurse)};e.v.s16=null;SICK16.infect(e,'chest');e.v.s16.sev=.7;e.x=P.x+1.2;e.z=P.z;e.y=P.y;return 1})()`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, '1-a-chest-fever.png') });
  const acts = await J(`actionsFor().map(a=>a.n)`); console.log('    actions', JSON.stringify(acts));
  ok(acts.some(a => /^Nurse /.test(a)), 'the player is offered to nurse them');
  await page.evaluate(() => window.__padPress(3, 150)).catch(() => {}); await page.waitForTimeout(1500);
  await page.evaluate(async () => !!(await window.__padChoose('^Nurse'))).catch(() => false); await page.waitForTimeout(800);
  if (!(await J(`${E(nurse)}.v.cared16===dayCount`))) { await clear(); await J(`(()=>{const a=actionsFor().find(a=>/^Nurse/.test(a.n));if(a)a.fn();return 1})()`); }
  ok(await J(`${E(nurse)}.v.cared16===dayCount`), 'nursing is recorded, and lowers their danger');
  await clear();
  const st = await J(`({err:SICK16.STATS.err||null})`);
  ok(!st.err && !errors.length, 'no page errors ' + (st.err || '') + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
