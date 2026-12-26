/* The one Story (055zz) played on the virtual Xbox controller: start The Story, unload the canoe with Y (055zo panel),
   a shipmate asks what we came for, answer with the pad. CHOICE=dark (default) | light | open.
   Screenshots: qa/story/. Run: node tests/story.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1';   /* 1x pixels: SwiftShader renders 2x at about one frame a second */ process.argv[2] = 'First Light';
const CHOICE = process.env.CHOICE || 'dark';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'story'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 25000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const choose = (re, scope) => page.evaluate(([re, scope]) => window.__padChoose(re, scope), [re, scope || null]).catch(() => false);
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  /* A only while something still waits for it: once he is ashore, A before a ledge climbs it, and then he no longer stands where he landed */
  for (let i = 0; i < 25; i++) { if (await free() === true) { if (i > 2) break; await page.waitForTimeout(3000); continue; } await clear(); if (await free() !== true) await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  let s = await J(`{story:typeof STORY1,slot:(metaAll()[curSlot]||{}).name,route:city112().route().current,shore:HH.shore18.state().on,unloaded:HH.shore18.state().unloaded,boat:!!HH.canoe18.state().boat}`);
  ok(s.story === 'object' && /The Story/.test(s.slot) && s.route === 'firstLight', 'The Story started as a guest ' + JSON.stringify(s));
  ok(s.shore && !s.unloaded && s.boat, 'landed at the canoe with the cargo aboard');
  ok(await J('!piece03Data().flags.scarceNoted && !goalDone.hamlet')===true, 'no false scarcity or work milestone while bread is aboard');
  ok(await J('!GOALS.find(g=>g.id==="village").done() && LINKS85.crowdSaidDay!==dayCount')===true, 'village food and crowding notices wait through the landing');
  if (process.env.SISTERS !== 'held') {
    ok(await J('(()=>{st115OwnNameTick();const sisters=Object.values(society72().enslaved).filter(r=>r.two1125);return sisters.length===2&&sisters.every(r=>r.status==="freed"&&!r.ownSaid115)})()')===true, 'the freed sisters do not trigger captive name notices');
  }
  // Before moving or aiming, let the slope solver run. A valid voxel on
  // the old cliff put the founder underwater with both sticks neutral.
  const still=await J(`(()=>{const l=HH.shore18.state().land;
    return {drift:Math.hypot(P.x-l.x,P.z-l.z),up:P.y-l.y,y:P.y,wet:P.inWater||P.headWater,
      grade:pk119Grade(P.x,P.z),bank:HH.canoe18.safeBank(9)};
  })()`);
  ok(!still.wet&&still.drift<.05&&still.y>18,'dry, stationary start '+JSON.stringify(still));
  ok(still.bank&&still.bank.d<8,'a stable bank within reach of the canoe');
  /* walk to the canoe and press Y */
  await G(`(()=>{const b=HH.canoe18.state().boat,p=HH.canoe18.safeBank(9);if(!p)return 0;Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0});P.yaw=Math.atan2(-(b.x-p.x),-(b.z-p.z));P.pitch=-.2;return 1})()`);
  await page.waitForTimeout(1200);
  async function canoePanel() {
    await page.evaluate(() => window.__padPress(3, 150)); await page.waitForTimeout(1500);
    let panelText = await J(`(document.getElementById('screen')||{}).innerText||''`);
    /* a shipmate standing between you and the canoe takes the Y: her list still offers the canoe, as a player would pick */
    if (!/Unload the canoe supplies/.test(panelText) && /Board or inspect the canoe/.test(panelText)) { console.log('   (Y found a shipmate first: choosing the canoe from her list)'); await choose('^Board or inspect the canoe'); await page.waitForTimeout(1200); panelText = await J(`(document.getElementById('screen')||{}).innerText||''`); }
    ok(/Unload the canoe supplies/.test(panelText), 'Y beside the canoe offers "Unload the canoe supplies"');
    return panelText;
  }
  await canoePanel();
  await shot('1-canoe-panel');
  ok(await choose('^Unload the canoe supplies'), 'chose it with the pad');
  await page.waitForTimeout(1500);
  ok(await J(`!!(ACT.cur&&/Unloading the canoe cargo/.test(ACT.cur.name))`), 'the crew starts unloading');
  if (process.env.RESUME_CARGO) {
    const before = await J('({bread:town.stock.bread||0, cargo:HH.shore18.state().cargo})');
    await G('(()=>{setCamera63("third");ACT.cur.t=.8;return 1})()');
    await shot('1-lift');
    const half = await J('(()=>{actTick(2-ACT.cur.t+.01);return {bread:town.stock.bread,shore:extSave().shore18,count:HH.shore18.cargoCount()}})()');
    ok(half.count === 1 && !half.shore.unloaded && !half.shore.cargo.bread && half.shore.cargo.log === before.cargo.log && half.bread === before.bread + before.cargo.bread, 'one saved load ashore, one still aboard');
    await page.evaluate(() => window.__padAxis(1, -1));
    await G('(()=>{padTick(.05);actTick(.05);return 1})()');
    await page.evaluate(() => window.__padAxis(1, 0));
    ok(await J('!ACT.cur&&!STORY1.asked&&HH.shore18.cargoCount()===1'), 'left stick stops work before the question');
    ok(/timber left/i.test(await canoePanel()), 'Y shows the remaining timber');
    ok(await choose('^Unload the canoe supplies'), 'resumed with the pad');
    ok(await J('ACT.cur?.dur===2'), 'only the second lift remains');
  }
  /* SwiftShader draws about a frame a second here and a frame advances at most .05 s: skip to the act's last moment, its own end() does the rest */
  await G(`(ACT.cur&&(ACT.cur.t=Math.max(ACT.cur.t,ACT.cur.dur-.15)),1)`);
  for (let i = 0; i < 45; i++) { await page.waitForTimeout(1000); if (await J('HH.shore18.state().unloaded') === true) break; }
  s = await J(`{unloaded:HH.shore18.state().unloaded,bread:town.stock.bread,log:town.stock.log}`);
  ok(s.unloaded && s.bread > 0, 'the cargo is in the shared store ' + JSON.stringify(s));
  /* the question */
  let asked = false;
  for (let i = 0; i < 30 && !asked; i++) {
    await page.waitForTimeout(1000); asked = await J(`!!(CINE69.scene&&String(CINE69.scene.id||'').startsWith('story1'))||/what we came for/i.test((document.getElementById('screen')||{}).innerText||'')`) === true;
    if (i === 12 && !asked) { console.log('   walking over to the crew'); await G(`(()=>{const e=campaignPerson70('Fray Tomás')||campaignPerson70('Gil');P.x=e.x+1.5;P.z=e.z;P.y=e.y;P.yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z));return 1})()`); }
  }
  ok(asked, 'a shipmate asks what we came for');
  await page.waitForTimeout(3200); await shot('2-what-we-came-for');
  const face=await J(`(()=>{
    const e=CINE69.scene.actor,y=e.y+bodyDims(dnaOf(e),e.v.age).H*HSC*.93;
    const clip=i=>mVP[i]*e.x+mVP[i+4]*y+mVP[i+8]*e.z+mVP[i+12];
    return {who:e.v.name,shot:DIR78.prev?.kind,x:.5+.5*clip(0)/clip(3),y:.5-.5*clip(1)/clip(3),depth:clip(3)};
  })()`);
  ok(face?.depth>0&&face.x>.08&&face.x<.92&&face.y>.075&&face.y<.60, 'speaker above the choices '+JSON.stringify(face));
  const pick = { dark: '^We take what the charter', light: '^We ask the households', open: '^Not yet' }[CHOICE];
  /* the answers sit on the dialogue wheel, each with its controller button: read the badge and press that button */
  const badge = await page.evaluate(id => { const b = document.querySelector('#scene69 [data-choice69="' + id + '"]'); if (!b) return null; const k = b.querySelector('kbd,.k78,.key78,.btn78,i,b'); const t = ((k && k.textContent) || b.innerText || '').replace(/\s+/g, ' ').trim(); const m = t.match(/^(A|B|X|Y|LB|RB|LT|RT)\b/) || t.match(/\b(A|B|X|Y|LB|RB)\b/); return m ? m[1] : null; }, CHOICE).catch(() => null);
  const BTN = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5 };
  console.log('   answer on button', badge);
  if (badge != null) await page.evaluate(i => window.__padPress(i, 150), BTN[badge]);
  ok(badge != null, 'answered "' + pick.slice(1) + '…" with the ' + badge + ' button');
  await page.waitForTimeout(2500);
  if (CHOICE === 'dark') {
    for (let i = 0; i < 30; i++) { if (await J(`city112().route().current`) === 'darkPath' && await free() === true) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2000); if (i === 2) await shot('3-crossing'); }
    s = await J(`{route:city112().route().current,cause:city112().route().committed&&city112().route().committed.cause,dark:dark108On(),fork:STORY1.fork}`);
    ok(s.route === 'darkPath' && s.dark && s.fork === 'dark', 'the Dark Path is taken ' + JSON.stringify(s));
  } else {
    s = await J(`{route:city112().route().current,unlocked:city112().route().unlocked,fork:STORY1.fork}`);
    ok(s.route === 'firstLight' && !s.unlocked && s.fork === CHOICE, 'still a guest; the road stays shut ' + JSON.stringify(s));
  }
  await clear(); await page.waitForTimeout(1500); await shot('4-after');
  ok(await J(`(()=>{const d=extSave();return !!(d.story1&&d.story1.asked&&d.story1.fork==='${CHOICE}')})()`), 'the answer is saved');
  if(process.env.FORD){
    await G('HH.canoe18.details()');
    ok(await choose('Remember the ford'),'open the memory from the canoe');
    await shot('8-ford');
    ok(await choose('Let it pass'),'dismiss without spending a memory');
    for(const [i,re] of ['Put your ear','Remember the silence','Remember what Gil','Remember the next evening'].entries()){
      await G('HH.canoe18.details()');
      ok(await choose('Remember the ford')&&await choose(re)&&await choose('Back to the water'),'choose fragment '+(i+1));
      ok(await J('!STORY1.readyRoad()')===true,'cannot replay on same day');
      await G('dayCount++');
    }
    ok(await J('!STORY1.readyRoad()&&extSave().story1.road.answers.join()==="0,1,1,1"')===true,'four distinct days saved');
  }
  if(process.env.WATCH)await require('./watch-play.cjs')({G,J,ok,shot,page,choose});
  /* the title: one Story */
  s = await J(`(()=>{titleScreen();const v=id=>{const b=document.getElementById(id);return !!b&&b.getClientRects().length>0};return {story:v('newCampaign70')&&document.getElementById('newCampaign70').innerText.replace(/\\s+/g,' '),dark:v('newDarkPath112')}})()`);
  ok(/The Story/.test(s.story) && !s.dark, 'the title offers one Story ' + JSON.stringify(s));
  await shot('5-title');
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
