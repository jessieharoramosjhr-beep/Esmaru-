/* The mortal island (055zze, MORTAL16), on the virtual Xbox controller.
   A winter night on the peak in an Atlantic front: a newcomer and a Keilan side by side, no fire.
   - The newcomer goes through the stages (cold, the umbles, severe) and dies of cold; a body is left and the witness learns.
   - The Keilan reads it, gets out of the wind in their goatskins and lives the night.
   - A crew member in the umbles is saved by the player on the controller: A on them, "Wrap ... in your cloak".
   - A calima work gang in summer: the newcomer gets heat exhaustion and is given water.
   Pose flags, lines and the record are checked, and contact shots go to qa/mortal-island.
   Run: node tests/mortal-island.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'mortal-island'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof MORTAL16==='object'&&!!WEB16.F.built`), 'the body model is loaded');
  const have = await J(`ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&(e.v.age??30)>=16).length`);
  ok(have >= 3, 'there are people to test (' + have + ')');

  /* the page helper: pin people at a place, step their bodies through game hours, record the stages */
  await G(`(window.__m16=function(ids,place,hours,opt){opt=opt||{};const W=WEB16,F=W.F;const ppl=ids.map(n=>ents.find(e=>e.v&&e.v.name===n));const log=ppl.map(()=>[]),said=ppl.map(()=>0);
    S.mortal16=false;const out={};let dead=ppl.map(()=>false);
    for(let h=0;h<hours*4;h++){if(opt.reg&&W.W.reg!==opt.reg){W.setRegime(opt.reg,true)}if(opt.front!=null)W.W.front=opt.front;if(opt.calima!=null)W.W.calima=opt.calima;tod=opt.tod!=null?opt.tod:tod;
      ppl.forEach((e,k)=>{if(!e||e.dead){dead[k]=dead[k]||!!(e&&e.dead);return}e.x=place.x+k*.6;e.z=place.z;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.inside=false;e.v.sleeping=false;e.hidden=false;if(opt.work)e.working=true;
        MORTAL16.step(e,.25);const b=e.v.m16;const L=log[k];if(!L.length||L[L.length-1]!==b.stage)L.push(b.stage);});}
    S.mortal16=true;
    return ppl.map((e,k)=>({n:e.v.name,sh:(()=>{try{return sunFrac(e.x,e.y+1.2,e.z)}catch(_){return -1}})(),stages:log[k],dead:!!e.dead,cause:e.v.deathCause69||'',core:+e.v.m16.core.toFixed(1),wet:+e.v.m16.wet.toFixed(2),thirst:+e.v.m16.thirst.toFixed(2),shelter:e.v.m16.shelter,kh:e.v.kh16}))},1)`);

  /* pick people: a newcomer, a Keilan, a crew member */
  const P3 = await J(`ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&(e.v.age??30)>=16&&(e.v.age??30)<60).slice(0,4).map(e=>e.v.name)`);
  console.log('    people', JSON.stringify(P3));
  await G(`(()=>{const L=${JSON.stringify(P3)}.map(n=>ents.find(e=>e.v&&e.v.name===n));L.forEach(e=>{e.v.kh16=null;e.v.m16=null;e.v.sick=0});L[0].v.native63=false;L[1].v.native63=true;MORTAL16.kh(L[0]);MORTAL16.kh(L[1]);return 1})()`);
  /* the peak: the highest land cell away from any fire */
  const peak = await J(`(()=>{const F=WEB16.F;let b=-1,ba=0;for(let i=0;i<WEB16.N;i++)if(F.land[i]&&F.alt[i]>ba){const x=(i%WEB16.GX)*8+4,z=Math.floor(i/WEB16.GX)*8+4;if(MORTAL16.fireHeat(x,z)>0)continue;ba=F.alt[i];b=i}return{x:(b%WEB16.GX)*8+4,z:Math.floor(b/WEB16.GX)*8+4,alt:+ba.toFixed(2)}})()`);
  console.log('    peak', JSON.stringify(peak));
  await G(`(dayCount=Math.floor((dayCount-1)/32)*32+27,WEB16.setRegime('front',true),WEB16.W.front=.85,1)`);
  const before = await J(`({deaths:Object.assign({},MORTAL16.STATS.deaths),bodies:props.filter(p=>p.tid==='body').length})`);
  const night = await J(`__m16(${JSON.stringify(P3.slice(0, 2))},${JSON.stringify(peak)},14,{reg:'front',front:.85,tod:.02})`);
  console.log('    night', JSON.stringify(night));
  const [nc, ke] = night;
  ok(nc.stages.includes('cold') && nc.stages.includes('umbles') && nc.stages.includes('severe'), 'the newcomer goes through cold, the umbles and severe (' + nc.stages.join(' > ') + ')');
  ok(nc.dead && nc.cause === 'cold', 'the newcomer dies of cold on the peak (' + nc.cause + ', core ' + nc.core + ')');
  ok(!ke.dead && ke.core > 32.5, 'the Keilan reads the weather, shelters and lives the night (core ' + ke.core + ', shelter ' + ke.shelter + ')');
  const after = await J(`({deaths:MORTAL16.STATS.deaths,bodies:props.filter(p=>p.tid==='body').length,body:props.filter(p=>p.tid==='body').map(p=>p.victim).includes(${JSON.stringify(P3[0])}),last:MORTAL16.STATS.last})`);
  ok(after.body, 'the newcomer’s body stays where they fell (' + after.bodies + ' bodies)');
  ok(ke.kh && ke.kh.cold >= .85, 'the Keilan who watched learns the lesson (cold know-how ' + (ke.kh && ke.kh.cold) + ')');

  /* rescue on the controller: a crew member in the umbles, the player beside them, A, then "Wrap ... in your cloak" */
  const who = P3[2];
  await G(`(()=>{const e=ents.find(e=>e.v&&e.v.name===${JSON.stringify(who)});e.v.m16=null;const b=MORTAL16.body(e);b.core=32;b.stage='umbles';b.wet=.8;e.x=P.x+1.2;e.z=P.z;e.y=P.y;e.v.inside=false;S.mortal16=false;return 1})()`);
  await page.waitForTimeout(600);
  const acts = await J(`actionsFor().map(a=>a.n)`); console.log('    actions', JSON.stringify(acts));
  ok(acts.some(a => /^Wrap .* in your cloak/.test(a)), 'the player is offered to wrap them in a cloak');
  await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(1200);
  let picked = await page.evaluate(async () => !!(await window.__padChoose('^Wrap'))).catch(() => false);
  await page.waitForTimeout(800);
  if (!(await J(`MORTAL16.STATS.helped||0`))) { await clear(); picked = await J(`(()=>{const a=actionsFor().find(a=>/^Wrap/.test(a.n));if(a){a.fn();return 'direct'}return false})()`); }
  console.log('    picked', picked);
  await page.screenshot({ path: path.join(OUT, '1-wrapping-a-crew-member.png') });
  const saved = await J(`(()=>{const e=ents.find(e=>e.v&&e.v.name===${JSON.stringify(who)});for(let i=0;i<8;i++)MORTAL16.step(e,.25);S.mortal16=true;return{core:+e.v.m16.core.toFixed(1),stage:e.v.m16.stage,warm:e.v.m16.warmT>0,helped:MORTAL16.STATS.helped||0}})()`);
  console.log('    saved', JSON.stringify(saved));
  ok(saved.helped > 0 && saved.core > 32, 'the cloak saves them: warmth rises (core ' + saved.core + ', ' + (saved.stage || 'no stage') + ')');
  await clear();

  /* a summer calima work gang in the dry south: heat exhaustion, then water */
  const south = await J(`(()=>{const F=WEB16.F,I=isl119();let b=-1,bs=1;for(let i=0;i<WEB16.N;i++)if(F.land[i]&&F.alt[i]<.25){const x=(i%WEB16.GX)*8+4,z=Math.floor(i/WEB16.GX)*8+4;const s=WEB16.sideOf(i);if(s<bs&&MORTAL16.fireHeat(x,z)===0){bs=s;b=i}}return{x:(b%WEB16.GX)*8+4,z:Math.floor(b/WEB16.GX)*8+4}})()`);
  await G(`(dayCount=Math.floor((dayCount-1)/32)*32+12,(()=>{const L=${JSON.stringify(P3.slice(1, 4))}.map(n=>ents.find(e=>e.v&&e.v.name===n));L.forEach(e=>{e.v.m16=null;e.v.kh16=null});L[1].v.native63=false;L[2]&&(L[2].v.native63=false);return 1})())`);
  const heat = await J(`__m16(${JSON.stringify(P3.slice(2, 4))},${JSON.stringify(south)},6,{reg:'calima',calima:1,tod:.58,work:1})`);
  console.log('    calima', JSON.stringify(heat));
  ok(heat.some(h => h.stages.includes('hot')), 'a calima work gang suffers in the heat (' + heat.map(h => h.stages.join('>')).join(' | ') + ')');
  const drink = await J(`(()=>{const e=ents.find(e=>e.v&&e.v.name===${JSON.stringify(P3[2])});if(e.dead)return{dead:true};MORTAL16.water(e);return{thirst:e.v.m16.thirst,core:e.v.m16.core}})()`);
  ok(drink.dead || drink.thirst === 0, 'water brings them back (' + JSON.stringify(drink) + ')');

  /* the pose layers draw: a shivering, wrapped-up person in view */
  await G(`(()=>{const e=ents.find(e=>e.v&&e.v.name===${JSON.stringify(P3[1])});if(!e||e.dead)return 0;const b=MORTAL16.body(e);b.core=34;b.stage='cold';b.wet=.7;e.x=P.x-Math.sin(P.yaw)*3;e.z=P.z-Math.cos(P.yaw)*3;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;S.mortal16=false;return 1})()`);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(OUT, '2-shivering.png') });
  await G(`(S.mortal16=true,1)`);
  const st = await J(`({ms:MORTAL16.STATS.ms,err:MORTAL16.STATS.err||null,n:MORTAL16.STATS.n})`);
  ok(st.ms < 1.5, 'the body pass costs little (' + (+st.ms).toFixed(3) + ' ms per second, ' + st.n + ' people)');
  ok(!st.err && !errors.length, 'no page errors ' + (st.err || '') + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
