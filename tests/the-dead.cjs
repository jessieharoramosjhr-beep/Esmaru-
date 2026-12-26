/* The dead stay (055zzf, ROT16), on the virtual Xbox controller.
   - A lone settler dies far from anyone: the body stays where they fell and is not entered as buried.
   - Summer on the coast: the body passes fresh, bloat, active, advanced and bones over the days; winter on the heights is
     far slower; the dry south in a calima dries it to leather.
   - A contact sheet of the stages drawn on the real body mesh (qa/the-dead).
   - A passer-by reacts and the body is found; the player, on the controller, tells the gravedigger and pays for a grave.
   - A Keilan with their people alive is carried to Himal, the burial ground above the sea (055zzzzzz); one with no one left stays where they fell.
   Run: node tests/the-dead.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'the-dead'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof ROT16==='object'&&!!WEB16.F.built`), 'the dead module is loaded');
  await G(`(S.mortal16=false,1)`);

  /* places: a low coast cell, a high cell, the dry south (in the open: a body under a bush or tree is shaded and rots instead) */
  const places = await J(`(()=>{const F=WEB16.F;let lo=-1,hi=-1,so=-1,ha=0,ss=1;for(let i=0;i<WEB16.N;i++){if(!F.land[i])continue;const a=F.alt[i];if(a<.2&&lo<0&&WEB16.sideOf(i)>-.1)lo=i;if(a>ha){ha=a;hi=i}const s=WEB16.sideOf(i);if(a<.25&&s<ss){ss=s;so=i}}const c=i=>({x:(i%WEB16.GX)*8+4,z:Math.floor(i/WEB16.GX)*8+4});const open=i=>{const o=c(i);for(let r=0;r<4;r++)for(let dz=-r;dz<=r;dz++)for(let dx=-r;dx<=r;dx++){const x=o.x+dx,z=o.z+dz;if(sunFrac(x,groundY(x,z)+1.5,z)>=1)return{x,z}}return o};return{coast:c(lo),peak:c(hi),south:open(so)}})()`);
  console.log('    places', JSON.stringify(places));

  /* a lone settler dies far away */
  const who = await J(`(()=>{const L=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.v.native63&&(e.v.age??30)>=18);const e=L[L.length-1];const p=${JSON.stringify(places.coast)};e.x=p.x+.5;e.z=p.z+.5;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1;e.v.deathCause69='a fall';villagerDies(e);return e.v.name})()`);
  await page.waitForTimeout(600);
  const b0 = await J(`(()=>{const p=props.find(p=>p.tid==='body'&&p.victim===${JSON.stringify(who)});return{has:!!p,claim:p&&p.claim16,inRegister:CEM63.people.some(g=>g.n===${JSON.stringify(who)}&&g.buried),inGraves:(town.graves||[]).some(g=>g.n===${JSON.stringify(who)}),x:p&&p.cx,z:p&&p.cz}})()`);
  console.log('    death', JSON.stringify(b0));
  ok(b0.has, 'the body stays where ' + who + ' fell');
  ok(!b0.inRegister && !b0.inGraves, 'they are not entered as buried while they lie there');

  /* decay by season and place: game days of summer on the coast, winter on the heights, calima in the dry south */
  await G(`(window.__rot=function(se,place,days,reg){const p=addProp('body',Math.floor(place.x),groundY(Math.floor(place.x),Math.floor(place.z))+1,Math.floor(place.z),0,{victim:'Test '+se+reg,dayDied:dayCount,found:false});dayCount=Math.floor((dayCount-1)/32)*32+se*8+2;if(reg)WEB16.setRegime(reg,true);const out=[],days16=[];
    const gh=(S.dayLen||10)*60/24;for(let h=0;h<48;h++){tod=(h%24)/24;if(reg&&WEB16.W.reg!==reg)WEB16.setRegime(reg,true);WEB16.tick(gh)}for(let d=0;d<days;d++){for(let h=0;h<24;h++){tod=h/24;if(reg&&WEB16.W.reg!==reg)WEB16.setRegime(reg,true);if(reg==='calima')WEB16.W.calima=1;WEB16.tick(gh);ROT16.decay(p,1);if(h%6===5){const s=ROT16.stageOf(p);if(out[out.length-1]!==s)out.push(s)}}days16.push(ROT16.stageOf(p))}const r={stages:out,days:days16,add:+p.add16.toFixed(1),dry:+(p.dry16||0).toFixed(2)};removeProp(p,false);return r},1)`);
  const su = await J(`__rot(1,${JSON.stringify(places.coast)},9,'trades')`); console.log('    summer coast', JSON.stringify(su));
  const wi = await J(`__rot(3,${JSON.stringify(places.peak)},9,'front')`); console.log('    winter peak', JSON.stringify(wi));
  const ca = await J(`__rot(1,${JSON.stringify(places.south)},9,'calima')`); console.log('    calima south', JSON.stringify(ca));
  const order = ['fresh', 'bloat', 'active', 'advanced', 'remains'];
  ok(order.every(s => su.stages.includes(s)) && su.days.indexOf('remains') >= 4, 'summer on the coast: each stage in turn, bones after ' + (su.days.indexOf('remains') + 1) + ' days (' + su.stages.join(' > ') + ')');
  ok(order.indexOf(wi.days[8]) < order.indexOf(su.days[8]) || wi.add < su.add / 2, 'winter on the heights is far slower (' + wi.stages.join(' > ') + ', ' + wi.add + ' vs ' + su.add + ' degree days)');
  ok(ca.stages.includes('leather'), 'sun, dry ground and calima dry the body to leather (' + ca.stages.join(' > ') + ', dry ' + ca.dry + ')');

  /* the contact sheet: each stage on the real mesh, the player looking down at it */
  for (let i = 0; i < 6; i++) { const busy = await J(`!!(IN.on||inMenu||paused||CINE84.on||CINE69.scene||document.querySelector('.convo84,.talk104,#talk'))`); if (busy !== true) break; await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(900); await page.evaluate(() => window.__padPress(8, 150)).catch(() => {}); await page.waitForTimeout(1200); await clear(); }
  await G(`(()=>{tod=.46;{const F=WEB16.F;let bi=-1,bd=1e9;for(let i=0;i<WEB16.N;i++){if(!F.land[i]||F.alt[i]<.08||F.alt[i]>.3)continue;const cx=(i%WEB16.GX)*8+4,cz=Math.floor(i/WEB16.GX)*8+4,d=Math.hypot(cx-P.x,cz-P.z);if(d<bd){bd=d;bi=i}}if(bi>=0){const px=(bi%WEB16.GX)*8+4,pz=Math.floor(bi/WEB16.GX)*8+4;P.x=px+.5;P.z=pz+.5;P.y=groundY(px,pz)+1.02}}const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),x=Math.floor(P.x+fx*2.6),z=Math.floor(P.z+fz*2.6);window.__sheet=addProp('body',x,groundY(x,z)+1,z,1,{victim:'Juan Pérez',dayDied:dayCount,found:true});dayCount=Math.floor((dayCount-1)/32)*32+10;if(typeof P.pitch==='number')P.pitch=-.55;return 1})()`);
  for (const [i, add] of [[0, 2], [1, 24], [2, 60], [3, 120], [4, 210]]) {
    await G(`(__sheet.add16=${add},__sheet.dry16=0,ROT16.decay(__sheet,.001),1)`);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUT, (i + 1) + '-' + order[i] + '.png') });
  }
  const lk = await J(`Array.from(ROT16.look.get(__sheet.bodyDNA63&&__sheet.bodyDNA63.uid)||[]).map(v=>+v.toFixed(2))`);
  ok(Array.isArray(lk) && lk.length === 4 && lk[2] > 1, 'the bones stage reaches the shader (' + JSON.stringify(lk) + ')');

  /* a passer-by finds the body and reacts */
  const pb = await J(`(()=>{const p=props.find(p=>p.tid==='body'&&p.victim===${JSON.stringify(who)});p.add16=20;const e=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&e.v.name!==${JSON.stringify(who)});const was=ROT16.STATS.reacts;e.x=p.cx+1;e.z=p.cz;e.v.sleeping=false;e.hidden=false;ROT16.pass(1.1);return{reacted:ROT16.STATS.reacts>was,found:!!p.found}})()`);
  ok(pb.reacted && pb.found, 'a passer-by reacts and the body is found (' + JSON.stringify(pb) + ')');

  /* on the controller: stand by the body, A, "Tell the gravedigger", then pay for the grave */
  await G(`(()=>{const p=props.find(p=>p.tid==='body'&&p.victim===${JSON.stringify(who)});p.claim16='parish';p.paid16=0;p.parishAsked16=1;p.reported16=0;law.purse=Math.max(law.purse||0,10);P.x=p.cx+1.4;P.z=p.cz;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;return 1})()`);
  await page.waitForTimeout(800);
  const acts = await J(`actionsFor().map(a=>a.n)`); console.log('    actions', JSON.stringify(acts));
  ok(acts.some(a => /^Tell the gravedigger/.test(a)) && acts.some(a => /^Pay for a grave/.test(a)), 'the player is offered to report the body and pay for the grave');
  const choose = async re => { await page.evaluate(() => window.__padPress(3, 150)).catch(() => {}); await page.waitForTimeout(1500); let picked = await page.evaluate(async r => !!(await window.__padChoose(r)), re).catch(() => false); if (!picked) picked = await J(`(()=>{const a=actionsFor().find(a=>new RegExp(${JSON.stringify(re)}).test(a.n));if(a){a.fn();return true}return false})()`); await page.waitForTimeout(800); await clear(); return picked; };
  await choose('^Tell the gravedigger');
  await choose('^Pay for a grave');
  const paid = await J(`(()=>{const p=props.find(p=>p.tid==='body'&&p.victim===${JSON.stringify(who)});return{reported:!!p.reported16,paid:p.paid16,claimed:ROT16.claimed(p),purse:law.purse}})()`);
  console.log('    paid', JSON.stringify(paid));
  ok(paid.reported && paid.paid === 'player' && paid.claimed, 'reported and paid for: the gravedigger will take them');
  await page.screenshot({ path: path.join(OUT, '6-paying-for-a-grave.png') });

  /* the Keilan: with their people alive they are carried to Himal; with no one left, they stay */
  const ke = await J(`(()=>{const k=ents.find(e=>e.type==='villager'&&!e.dead&&e.v&&e.v.native63);if(!k)return{skip:true};const x=Math.floor(P.x+6),z=Math.floor(P.z);const a=addProp('body',x,groundY(x,z)+1,z,0,{victim:'Keilan test',dayDied:dayCount-2,found:true});a.claim16='keilan';const b=addProp('body',x+3,groundY(x+3,z)+1,z,0,{victim:'Alone test',dayDied:dayCount-2,found:true});b.claim16='none';ROT16.pass(1.1);return{keilanGone:!props.includes(a),aloneStays:props.includes(b),cave:CEM63.people.some(g=>g.n==='Keilan test'&&/Himal/.test(g.place||g.home||'')&&!g.cave16)}})()`);
  console.log('    keilan', JSON.stringify(ke));
  ok(ke.skip || ke.keilanGone && ke.cave, 'the Keilan carry their own to Himal');
  ok(ke.skip || ke.aloneStays, 'someone with no one left stays where they fell');
  ok(await J(`!ROT16.claimed(props.find(p=>p.victim==='Alone test'))`), 'the gravedigger will not take the unclaimed until someone pays');

  const st = await J(`({err:ROT16.STATS.err||null,bodies:ROT16.STATS.bodies})`);
  ok(!st.err && !errors.length, 'no page errors ' + (st.err || '') + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
