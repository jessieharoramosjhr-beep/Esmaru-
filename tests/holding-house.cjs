/* Jessie's bugs of 16 Dec, on the virtual Xbox controller:
   1. "You can't claim a house while holding someone, you should be able to pick a woman and house on the spot when in dark
      path": carrying her, Y at a door offers "Take this house · …, with <her>", and she is kept in the house; gripping
      her, the prompt says so and the second Triangle takes the house.
   2. "Alvaro is showing up in creative, there should be an option to play as him but this shouldn't be happening":
      after the story, a new Creative game starts with nobody's body; "Play as Álvaro" in the body tab makes him, and
      "Your own body" undoes it.
   Shots in qa/holding-house. Run: node tests/holding-house.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'The Dark Path';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'holding-house'); fs.mkdirSync(OUT, { recursive: true });
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  page.on('pageerror', e => console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 5).join(' / ').slice(0, 600)));
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip|Lower your tools)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(400); } };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  const live = async () => { for (let k = 0; k < 8; k++) { if (await free() === true) return true; await clear(); await G(`(()=>{try{if(typeof MAP8!=='undefined'&&MAP8.open)map8Close()}catch(_){}try{if(CINE84.on&&CINE84.skip)CINE84.skip()}catch(_){}return 1})()`); await page.evaluate(() => window.__padPress(1, 400)).catch(() => {}); await page.waitForTimeout(800); } return false; };
  const adv = async sec => { await live(); return G(`(()=>{if(!running||paused||inMenu)return 0;let n=0;for(let t=0;t<${sec};t+=.05){tick(.05);n++}return n})()`); };
  const shot = async (name, wait) => { if (wait) await page.waitForTimeout(wait); await page.screenshot({ path: path.join(OUT, name + '.png') }); };
  for (let i = 0; i < 30; i++) { if (await J(`typeof dark108On==='function'&&dark108On()`) === true && await free() === true) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await J(`dark108On()`) === true, 'the Dark Path is on');
  await live();

  /* a woman, an untaken house, the player at its door */
  const setup = (skip) => J(`(()=>{const L=CAMP70.dark.list||(CAMP70.dark.list={});L.house=null;const S=VALE63.structures;let hi=-1;for(let i=0;i<S.length;i++){const h=S[i];if(!h||h.removed||${JSON.stringify(skip || [])}.includes(i))continue;hi=i;break}if(hi<0)return null;const h=S[hi],d=darkDoor108(h);
    P.x=d.x;P.z=d.z;P.y=d.y;P.yaw=Math.atan2(-((h.x+h.W/2)-P.x),-((h.z+h.D/2)-P.z));P.pitch=-.15;
    const w=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.carried63&&(e.v.age??30)>=18&&(e.v.sex==='f'||(e.v.dna&&e.v.dna.frame<.5))&&!(typeof st115Held==='function'&&st115Held(e))).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(!w)return{hi,at:darkHouseAt108(),w:null};
    w.x=P.x-Math.sin(P.yaw+1.57)*.9;w.z=P.z-Math.cos(P.yaw+1.57)*.9;w.y=groundY(Math.floor(w.x),Math.floor(w.z))+1;w.v.sleeping=false;w.hidden=false;window.__w=w;return{hi,at:darkHouseAt108(),name:w.v.name,house:h.name}})()`);
  const s1 = await setup(); console.log('    setup', JSON.stringify(s1));
  /* carry her: bound, lifted onto the shoulder */
  await G(`(()=>{const e=__w;e.hold63=e.hold63||{left:1e9,incident:null,custody:true};try{beginLiving63(e,'lift')}catch(_){}return 1})()`);
  for (let k = 0; k < 20 && await J(`!!(BODY63.carry&&BODY63.carry.living63&&!BODY63.phase)`) !== true; k++) await adv(.4);
  if (await J(`!!(BODY63.carry&&BODY63.carry.living63)`) !== true) await G(`(()=>{const e=__w;BODY63.carry=liveCarryData63(e,{custody:true});e.carried63=true;BODY63.phase=null;return 1})()`);
  const acts = await J(`actionsFor().map(a=>a.n)`); console.log('    carrying, Y offers', JSON.stringify(acts));
  ok(Array.isArray(acts) && acts.some(n => /^Take this house · .*, with /.test(n)) && acts.some(n => /^Put .* down/.test(n)), 'carrying her at a door, Y offers the house with her (and still "Put her down")');
  await G(`(S.camera63='third',1)`); await shot('1-carrying-at-the-door', 1200);
  const hs = () => J(`({carried:!!__w.carried63,carry:!!BODY63.carry,phase:BODY63.phase,hand:!!DARKHOLD16.inHands(),menu:[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.replace(/\\s+/g,' ').trim().slice(0,40)).slice(0,6)})`);
  console.log('    before Y', JSON.stringify(await hs()));
  await page.evaluate(() => window.__padPress(3, 150)).catch(() => {}); await page.waitForTimeout(900);
  console.log('    after Y', JSON.stringify(await hs()));
  const byPad = await page.evaluate(async () => !!(await window.__padChoose('^Take this house'))).catch(() => false); await page.waitForTimeout(900);
  console.log('    after the pick', byPad, JSON.stringify(await hs()));
  if (!byPad) await G(`(()=>{const a=actionsFor().find(a=>/^Take this house/.test(a.n));if(a)a.fn();return 1})()`);
  await page.waitForTimeout(700); await shot('2-take-them-both', 300);
  const both = await page.evaluate(async () => !!(await window.__padChoose('^Take them both'))).catch(() => false);
  if (!both) await G(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Take them both/.test(b.textContent.trim()));if(b)b.click();return 1})()`);
  await page.waitForTimeout(1500); await live();
  let r1 = null; for (let k = 0; k < 25; k++) { await adv(.5); r1 = await J(`({house:CAMP70.dark.list.house&&CAMP70.dark.list.house.s,held:st115Held(__w),carried:!!__w.carried63,phase:BODY63.phase,carry:!!BODY63.carry,last:DARKHOLD16.last,err:DARKHOLD16.err})`); if (r1.held && !r1.carry) break; }
  console.log('    taken', byPad ? 'pad' : 'direct', both ? 'pad' : 'click', JSON.stringify(r1));
  ok(r1 && r1.house === s1.hi, 'the house is taken on the spot');
  ok(r1 && r1.held && !r1.carry, 'she is set down and kept in the house');
  await shot('3-kept-in-the-house', 1500);

  /* gripping another woman at another door: the prompt says so and the second Triangle takes the house */
  await live();
  const s2 = await setup([s1.hi]); console.log('    setup 2', JSON.stringify(s2));
  await G(`(()=>{const e=__w;CB.grap={e,type:'hold',t:3};if(!e.brawl)try{cbBrawl(e,'player')}catch(_){}CB.grap={e,type:'hold',t:3};return 1})()`);
  const pr = await J(`(()=>{const r=promptContext70();return r&&r.rows&&r.rows.map(q=>q[1])})()`); console.log('    grip prompt', JSON.stringify(pr));
  ok(Array.isArray(pr) && pr.some(t => /take this house, with/.test(t)), 'gripping her at a door, the prompt offers the house');
  await shot('4-gripping-at-the-door', 900);
  await G(`(P.stam=100,cbGrapple(),1)`); await page.waitForTimeout(700);
  const both2 = await page.evaluate(async () => !!(await window.__padChoose('^Take them both'))).catch(() => false);
  if (!both2) await G(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Take them both/.test(b.textContent.trim()));if(b)b.click();return 1})()`);
  await page.waitForTimeout(1200); await adv(1.5);
  const r2 = await J(`({house:CAMP70.dark.list.house&&CAMP70.dark.list.house.s,held:st115Held(__w),grap:!!CB.grap})`); console.log('    grip taken', JSON.stringify(r2));
  ok(r2.house === s2.hi && r2.held && !r2.grap, 'the second Triangle takes the house and keeps her there');

  /* 3. the crew's men and a woman of the crew: "the men on the crew shouldn't care if you hit or kill the women on the crew,
        and should even make comments" ... "They all run" */
  await live();
  const cw = await J(`(()=>{const W=ents.find(e=>CREWMEN16.crewWoman(e)&&!e.dead);const M=ents.filter(e=>CREWMEN16.crewMan(e)&&!e.hidden);if(!W||!M.length)return{w:W&&W.v.name,m:M.length};
    const a=P.yaw;W.x=P.x-Math.sin(a)*1.4;W.z=P.z-Math.cos(a)*1.4;W.y=groundY(Math.floor(W.x),Math.floor(W.z))+1;W.v.sleeping=false;W.hidden=false;M.slice(0,3).forEach((m,i)=>{m.x=P.x+Math.cos(a)*(2.5+i);m.z=P.z-Math.sin(a)*(2.5+i);m.y=groundY(Math.floor(m.x),Math.floor(m.z))+1;m.v.sleeping=false;m.flee=null});
    window.__cw=W;window.__cm=M.slice(0,3);const f0=__cm.map(m=>(m.v.feel&&m.v.feel.fear)||0);try{cbBrawl(W,'player')}catch(_){}crime('assault',W.x,W.z,W);
    return{w:W.v.name,men:__cm.map(m=>m.v.name),f0}})()`);
  await adv(1); await G(`(S.camera63='third',1)`); await shot('7-the-crew-men-do-not-run', 900);
  const ch = await J(`({flee:__cm.map(m=>!!m.flee),why:__cm.map(m=>m.flee?.why),fear:__cm.map(m=>(m.v.feel&&m.v.feel.fear)||0),herFear:(__cw.v.feel&&__cw.v.feel.fear)||0,st:CREWMEN16.state()})`);
  console.log('    crew woman struck', JSON.stringify(cw), JSON.stringify(ch));
  ok(cw && cw.men && ch.flee.every(f => !f), 'the crew’s men do not run when you strike a woman of the crew');
  ok(ch.st.said >= 1 && ch.st.last && cw.men.includes(ch.st.last.who), 'one of them says something about it ("' + (ch.st.last && ch.st.last.line) + '")');
  ok(ch.herFear > 0 || ch.st.victim === cw.w, 'she herself is not indifferent to it');
  const ck = await J(`(()=>{const s0=CREWMEN16.state().said;CREWMEN16.mark(__cw);__cw.v.deathCause69='murder';try{villagerDies(__cw)}catch(e){return{err:e.message}}return{said:CREWMEN16.state().said-s0,last:CREWMEN16.state().last,flee:__cm.map(m=>!!m.flee)}})()`);
  await adv(1); console.log('    crew woman killed', JSON.stringify(ck));
  ok(ck && ck.said >= 1 && ck.last && ck.last.kind === 'killed' && ck.flee.every(f => !f), 'her death: they do not run, and one remarks on it ("' + (ck && ck.last && ck.last.line) + '")');

  /* 2. Álvaro in Creative */
  await live();
  const f0 = await J(`({castId112:FAM.castId112,dna:FAM.dna&&FAM.dna.castId})`); console.log('    story founder', JSON.stringify(f0));
  await G(`(startGame('creative'),1)`); for (let k = 0; k < 40 && await J(`running&&isCreative()`) !== true; k++) { await page.waitForTimeout(2000); await clear(); }
  await page.waitForTimeout(4000); await live(); await adv(1.5);
  const c1 = await J(`({creative:isCreative(),castId112:FAM.castId112,dna:FAM.dna&&FAM.dna.castId||null,founder:ALVARO_KEEP.founder(),reset:ALVARO_KEEP.reset||0})`); console.log('    new creative', JSON.stringify(c1));
  ok(c1.creative && !c1.castId112 && !c1.dna && !c1.founder, 'a new Creative game after the story is nobody in particular, not Álvaro');
  await G(`(S.camera63='third',P.pitch=-.1,1)`); await shot('5-creative-not-alvaro', 1500);
  /* the choice: the body tab row, then Done */
  const row = await J(`(()=>{openCAS(holderPlayer(),{});const R=HH.run?null:null;const rows=(typeof casRows==='function'?casRows('body'):[]).map(r=>r.l);return rows.slice(0,3)})()`); console.log('    body tab', JSON.stringify(row), JSON.stringify(await J(`({why:ALVARO_KEEP.why||null,cr:isCreative(),draft:!!CAS.draft,holder:!!CAS.holder,same:!!(CAS.holder&&CAS.holder.get()===playerDNA()),open:!!CAS.on})`)));
  ok(Array.isArray(row) && row.some(l => /Play as Álvaro/.test(l)), 'the body tab offers "Play as Álvaro, the founder"');
  await G(`(()=>{const r=casRows('body').find(r=>/Play as Álvaro/.test(r.l));if(r)r.fn();casClose(true);return 1})()`); await page.waitForTimeout(500); await live(); await adv(1.5); await page.waitForTimeout(1200);
  const c2 = await J(`({castId112:FAM.castId112,dna:FAM.dna&&FAM.dna.castId||null,me:FAM.me,founder:ALVARO_KEEP.founder()})`); console.log('    chose him', JSON.stringify(c2));
  ok(c2.castId112 === 'pc.founder' && c2.dna === 'pc.founder' && c2.founder, 'choosing him makes you Álvaro in Creative (' + c2.me + ')');
  await shot('6-creative-as-alvaro', 1500);
  await G(`(()=>{openCAS(holderPlayer(),{});const r=casRows('body').find(r=>/Your own body/.test(r.l));if(r)r.fn();casClose(true);return 1})()`); await page.waitForTimeout(500); await live(); await adv(1.5); await page.waitForTimeout(1200);
  const c3 = await J(`({castId112:FAM.castId112,dna:FAM.dna&&FAM.dna.castId||null})`); console.log('    own body', JSON.stringify(c3));
  ok(!c3.castId112 && !c3.dna, '"Your own body" lets him go again');
  await G(`(S.camera63='first',1)`);

  const pe = errors.filter(e => !/favicon|404|net::/i.test(e)); ok(pe.length === 0, 'no page errors' + (pe.length ? ': ' + pe.slice(0, 3).join(' | ') : ''));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(TO); await browser.close(); server && server.close && server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
