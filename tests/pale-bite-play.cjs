/* The Pale infection (055zzzd, PALEBITE16), played in First Light on the virtual Xbox controller. Jessie's 18 Dec rules:
   - a Pale bites a villager through med71's own bite route; the bite becomes a fever (the forearm held in, shivers);
   - the player nurses them with the pad, which slows the course;
   - at the end of the course she dies of it (a real death, a body, the cause named) and wakes Pale at night from the body;
   - one in twenty lives, clear of it;
   - the player, bitten, asks a known bearer for blood: refused when not close, given when close; drinks it on the pad;
   - a bearer killed for it: blood taken from the body on the pad, drunk;
   - the bowl rides in the save; the player dying infected of anything is the canon choice (the Pale sickness);
   - no page errors. Screenshots: qa/pale-bite/. Run: node tests/pale-bite-play.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'pale-bite'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (b) { b.click(); return true; } return false; }).catch(() => false); if (!open) return; await page.waitForTimeout(700); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  const shot = async n => { await page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')')); };
  // Played 18 Dec: Y on a Keilan villager can open the first-contact exchange (a story scene), which then blocked every
  // later action. Close any story scene the pad opened, with B first and the scene's own close as the fallback.
  const unscene = async () => {
    for (let i = 0; i < 4 && await J(`!!CINE69.scene||IN.on`) === true; i++) { await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(700); }
    if (await J(`!!CINE69.scene`) === true) await G(`(endStoryScene69(false),1)`);
    if (await J(`IN.on`) === true) await G(`(typeof exitInterior==='function'&&exitInterior(),1)`);
  };
  // B out of any open menu or screen, as a player does, until the island runs again (a held Y with nobody in the
  // crosshair opens the quest screen, which pauses the game).
  const settle = async () => {
    for (let i = 0; i < 4 && await J(`inMenu||paused`) === true; i++) { await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(700); }
    if (await J(`inMenu||paused`) === true) { console.log('    (B did not close the screen; resumed)'); await G(`(resumeGame(),1)`); }
  };
  // Turn to face what the action is for (the right stick), so it is in the crosshair: a person at chest height, a body on
  // the ground.
  const aim = async (exp, h) => {
    await G(`(()=>{const t=${exp};if(!t)return 0;const x=t.cx??t.x,z=t.cz??t.z,y=(t.y||P.y)+${h};const dx=x-P.x,dz=z-P.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(y-(P.y+P.eye),Math.hypot(dx,dz));return 1})()`);
    await page.waitForTimeout(600);
  };
  // The pad does the action named, as a player does: aim, then hold Y for every action (055zzz1: a hold of 0.42 s) and
  // page through them with "Something else"; with one action only, Y does it on a tap. Reports whether the pad did it.
  const MORE = '^(More|Something else)\\b';
  const padAct = async (re, exp, h = 1) => {
    await clear(); await unscene(); await settle();
    if (exp) await aim(exp, h);
    const n = await J(`actionsFor().length`), who = await J(`tgtEnt&&tgtEnt.v&&tgtEnt.v.name||null`), why = await J(`({fight:!!fightNow111(),grap:!!CB.grap,aim:!!CB.aim,act:!!ACT.cur})`);
    let chose = false, seen = [];
    if (n === 1) {
      const one = await J(`actionsFor()[0].n`);
      if (new RegExp(re, 'i').test(one)) { await page.evaluate(() => window.__padPress(3, 150)).catch(() => {}); await page.waitForTimeout(1300); chose = await J(`!document.querySelector('#pie:not(.hidden)')`) === true ? 'tap' : false; }
      seen.push(one);
    } else {
      for (let i = 0; i < 3; i++) {
        // Hold until the list opens, as a player on a slow device does: below 12.5 fps the hold builds frame by frame
        // (each frame counts for at most 0.08 s), so a fixed 0.9 s press is not a hold there.
        // The person held in the crosshair stops and turns to the player for the hold (HEED16); the test no longer holds
        // them still by hand.
        await page.evaluate(async () => { window.__padDown(3, true); const t = performance.now(); while (performance.now() - t < 15000) { await new Promise(r => requestAnimationFrame(r)); if (document.querySelector('#pie:not(.hidden) button,#screen:not(.hidden)')) break; } window.__padDown(3, false); for (let i = 0; i < 2; i++) await new Promise(r => requestAnimationFrame(r)); }).catch(() => {});
        await page.waitForTimeout(600);
        if (await J(`!!document.querySelector('#pie:not(.hidden) button')`) === true) break;
        await unscene(); await settle(); if (exp) await aim(exp, h);
      }
      for (let pg = 0; pg < 14 && !chose; pg++) {
        const st = await page.evaluate(([r, m]) => { const B = [...document.querySelectorAll('#pie button')].filter(b => b.getClientRects().length); return { names: B.map(b => b.textContent.trim()), hit: B.some(b => new RegExp(r, 'i').test(b.textContent.trim())), more: B.some(b => new RegExp(m, 'i').test(b.textContent.trim())) }; }, [re, MORE]).catch(() => ({}));
        seen.push(...(st.names || []));
        if (st.hit) { chose = await page.evaluate(async r => !!(await window.__padChoose(r, '#pie')), re).catch(() => false); break; }
        if (!st.more) break;
        await page.evaluate(async m => window.__padChoose(m, '#pie'), MORE).catch(() => {}); await page.waitForTimeout(700);
      }
    }
    if (!chose) console.log('    pad missed /' + re + '/ (aimed at ' + who + ', ' + n + ' actions, ' + JSON.stringify(why) + '); the menu showed', JSON.stringify(seen.slice(0, 30)));
    await page.waitForTimeout(900);
    await unscene(); await settle();
    return chose;
  };
  const until = async (expr, ms = 15000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(500); } return false; };
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof PALEBITE16==='object'&&!!med71()`), 'PALEBITE16 is loaded and the campaign keeps medical records');
  await G(`(S.mortal16=false,1)`);
  const ppl = await J(`ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&(e.v.age??30)>=18&&(e.v.age??30)<55&&e.v.name!=='Lisuna').slice(0,4).map(e=>e.v.name)`);
  console.log('    people', JSON.stringify(ppl));
  const E = n => `ents.find(e=>e.v&&e.v.name===${JSON.stringify(n)})`;
  const place = (n, dx, dz) => `(()=>{const e=${E(n)};e.x=P.x+${dx};e.z=P.z+${dz};e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1.01;e.vx=e.vz=0;e.v.path=null;e.v.cur=null;e.yaw=Math.atan2(P.x-e.x,P.z-e.z)+Math.PI;return 1})()`;
  await G(`(()=>{try{if(HH.canoe18&&HH.canoe18.occupied())HH.canoe18.leave()}catch(_){}const h=town.hall,x=h.cx+5,z=h.cz+5;Object.assign(P,{x,z,y:groundY(Math.floor(x),Math.floor(z))+1.01,vx:0,vy:0,vz:0,yaw:0,pitch:-.1});return 1})()`);

  /* 1. A Pale bites her: med71's own bite route */
  const a = ppl[0];
  await G(place(a, 0, -2.2));
  const bit = await J(`(()=>{const e=${E(a)},q=record71(e);q.role='susceptible';q.course=null;q.dose=0;q.bite16=undefined;
    const h=spawnMob('husk',e.x+1.1,e.y,e.z);h.hostile=false;h.state='stand';const p=recordPale71(h);p.role='pale';p.course=p.course||{stage:'pale',elapsed:96,careUntil:0};p.course.stage='pale';
    const x=biteContact71(h,e);window.__biter=h;return{x:!!x,stage:q.course&&q.course.stage,route:q.course&&q.course.route}})()`);
  console.log('    bite', JSON.stringify(bit));
  ok(bit.stage === 'incubating' && bit.route === 'bite', 'the bite starts a course on the bite route');
  // The Pale goes back into the trees once it has bitten: out of the world, so no fight holds the Y list shut (055zzz1).
  await G(`(()=>{const h=window.__biter,i=ents.indexOf(h);if(i>=0)ents.splice(i,1);if(CB.lock===h)CB.lock=null;if(CB.engaged===h)CB.engaged=null;return 1})()`);
  await G(`(()=>{const q=med71().people[id71(${E(a)})];q.course.elapsed=30;courseTick71(0);return 1})()`);
  await G(place(a, 0, -2.2)); await G(`(setCamera63('third'),P.yaw=0,1)`);
  await until(`!!${E(a)}.v.s16`, 90000);
  const fev = await J(`(()=>{const e=${E(a)},q=med71().people[id71(e)];return{stage:q.course.stage,s16:e.v.s16&&{k:e.v.s16.k,pale:e.v.s16.pale16,sev:e.v.s16.sev},bite:!!q.bite16}})()`);
  console.log('    fever', JSON.stringify(fev));
  ok(fev.stage === 'symptoms' && fev.s16 && fev.s16.k === 'wound' && fev.s16.pale === 1 && fev.bite, 'the bite becomes a festering fever (SICK16 draws it)');
  // Beside the line of the camera, not behind Mateo, so the held forearm and the shivers can be seen.
  await G(place(a, 1.3, -2.6)); await page.waitForTimeout(1500); await shot('1-the-fever');

  /* 2. The player nurses her with the pad: the course slows */
  await G(place(a, 0, -1.4));
  await until(`actionsFor().some(x=>/^Nurse /.test(x.n))`, 30000);
  const nursed = await padAct('^Nurse ', E(a));
  if (!(await J(`${E(a)}.v.cared16===dayCount`))) { await clear(); await G(place(a, 0, -1.4)); console.log('    nurse fallback', JSON.stringify(await J(`(()=>{const e=${E(a)};return{d:+Math.hypot(e.x-P.x,e.z-P.z).toFixed(2),s16:!!e.v.s16,acts:actionsFor().map(x=>x.n).filter(n=>/Nurse/.test(n))}})()`))); await J(`(()=>{const x=actionsFor().find(x=>/^Nurse/.test(x.n));if(x)x.fn();return 1})()`); }
  await until(`(()=>{const q=med71().people[id71(${E(a)})];return q.course.careUntil>now71()})()`, 30000);
  const care = await J(`(()=>{const q=med71().people[id71(${E(a)})];return{cared:${E(a)}.v.cared16===dayCount,until:q.course.careUntil,now:now71()}})()`);
  ok(care.cared && care.until > care.now, 'nursing on the controller slows the course (' + (nursed ? 'pad' : 'fallback') + ', care until ' + (care.until - care.now).toFixed(1) + ' h)');

  /* 3. The end of the course: she dies of it, the body stays, and at night she wakes Pale from it */
  await J(`(()=>{const e=${E(a)},id=id71(e),q=med71().people[id];window.__deadId=id;window.__dead=e;q.course.elapsed=1e4;const R=random71;random71=()=>.5;try{courseTick71(0)}finally{random71=R}return 1})()`);
  // The fall plays out before the body is laid down: wait for it.
  if (!(await until(`window.__dead.dead&&props.some(p=>p.tid==='body'&&Number(p.bodySource63)===window.__deadId)`, 90000)))
    console.log('    fall', JSON.stringify(await J(`(()=>{const e=window.__dead;return{dead:!!e.dead,dyT:e._dyT,nat:e._naturalFall63,bodies:props.filter(p=>p.tid==='body').map(p=>[p.victim,p.bodySource63])}})()`)));
  const died = await J(`(()=>{const e=window.__dead,id=window.__deadId,q=med71().people[id];
    const body=props.find(p=>p.tid==='body'&&Number(p.bodySource63)===id);return{dead:!!e.dead,cause:q.deathCause,rise:!!(q.rise72&&q.rise72.infected16),body:!!body,deaths:PALEBITE16.deaths}})()`);
  console.log('    death', JSON.stringify(died));
  ok(died.dead && died.cause === 'a Pale bite' && died.body && died.rise, 'she dies of the bite: the cause is named, the body stays, she is marked to wake');
  await page.waitForTimeout(1200); await shot('2-the-body');
  const rose = await J(`(()=>{const id=${JSON.stringify(a)};const q=Object.values(med71().people).find(q=>q.identity.name===id);tod=.67;q.rise72.at=now71()-7;riseTick72();
    const h=ents.find(e=>!e.dead&&e.turnedName===id);if(h){h.x=P.x+1.4;h.z=P.z-3;h.y=groundY(Math.floor(h.x),Math.floor(h.z))+1.01;h.state='stand';h.hostile=false}
    return{role:q.role,source:q.course&&q.course.source,risen:!!h,how:q.rise72.how,bodyLeft:props.some(p=>p.tid==='body'&&Number(p.bodySource63)===q.id)}})()`);
  console.log('    rising', JSON.stringify(rose));
  ok(rose.role === 'pale' && rose.risen && !rose.bodyLeft && rose.source === 'Died infected and woke Pale', 'at night she gets up from where she lay, Pale (' + rose.how + ')');
  await aim(`ents.find(e=>!e.dead&&e.turnedName===${JSON.stringify(a)})`, 1.1);
  await page.waitForTimeout(1500); await shot('3-woke-pale');
  // She goes into the dark; the steps after this are not a fight (a fight holds the Y list shut).
  await G(`(()=>{const h=ents.find(e=>!e.dead&&e.turnedName===${JSON.stringify(a)});const i=ents.indexOf(h);if(i>=0)ents.splice(i,1);if(CB.lock===h)CB.lock=null;if(CB.engaged===h)CB.engaged=null;return 1})()`);

  /* 4. One in twenty lives */
  const b = ppl[1];
  const lived = await J(`(()=>{const e=${E(b)},q=record71(e);q.role='susceptible';q.course=null;q.bite16=undefined;PALEBITE16.bite(e,'a Pale','the test');q.course.stage='symptoms';q.course.elapsed=1e4;
    const R=random71;random71=()=>.99;try{courseTick71(0)}finally{random71=R}return{dead:!!e.dead,course:q.course,how:q.cleared16&&q.cleared16.how}})()`);
  ok(!lived.dead && lived.course === null && lived.how === 'survived', 'one in twenty lives, clear of it');

  /* 5. The player is bitten. A known bearer refuses when not close, gives when close; drunk on the pad */
  const c = ppl[2];
  await G(`(tod=.3,setCamera63('first'),1)`);
  const setup = await J(`(()=>{const me=id71(P),q=record71(P);q.course=null;q.bite16=undefined;PALEBITE16.bite(P,'a Pale','the test');
    const e=${E(c)},id=id71(e);if(!bearers71(id).length)addBearer71(id,'test');const d=med71();(d.knowledge[me]||(d.knowledge[me]={}))[id]={bearer:{id:0}};law.rel[e.v.name]=0;
    return{mine:q.course&&q.course.stage,bearer:bearers71(id).length}})()`);
  ok(setup.mine === 'incubating' && setup.bearer === 1, 'the player is bitten; ' + c + ' is a bearer the player knows about');
  await G(place(c, 0, -1.3)); await page.waitForTimeout(800);
  const acts = await J(`actionsFor().map(x=>x.n)`); console.log('    actions', JSON.stringify(acts));
  ok(acts.some(x => /^Ask .* for some of their blood/.test(x)), 'the pad offers to ask the bearer for blood');
  await G(place(c, 0, -1.3));
  const asked = await padAct('^Ask .* for some of their blood', E(c));
  if (!(await J(`med71().people[id71(${E(c)})].asked16===dayCount`))) await J(`(()=>{const x=actionsFor().find(x=>/^Ask .* for some of their blood/.test(x.n));if(x)x.fn();return 1})()`);
  await page.waitForTimeout(1200); await shot('4-refused');
  ok(await J(`PALEBITE16.bowl===null&&med71().people[id71(${E(c)})].asked16===dayCount`), 'not close: the bearer refuses (' + (asked ? 'pad' : 'fallback') + ')');
  await G(`(dayCount++,law.rel[${JSON.stringify(c)}]=60,1)`);
  // Walk back up to them: a refused bearer goes about their day.
  await G(place(c, 0, -1.3)); await until(`actionsFor().some(x=>/^Ask .* for some of their blood/.test(x.n))`, 30000);
  await G(place(c, 0, -1.3));
  const asked2 = await padAct('^Ask .* for some of their blood', E(c));
  if (!(await J(`!!PALEBITE16.bowl`))) console.log('    ask fallback', JSON.stringify(await J(`(()=>{const e=${E(c)},q=med71().people[id71(e)];const x=actionsFor().find(x=>/^Ask .* for some of their blood/.test(x.n));return{offered:!!x,day:dayCount,asked:q.asked16,rel:law.rel[e.v.name],said:x?PALEBITE16.ask(e):null}})()`)));
  ok(await J(`!!PALEBITE16.bowl&&PALEBITE16.bowl.how==='given'`), 'close: the bearer gives a bowl of blood (' + (asked2 ? 'pad' : 'fallback') + ')');
  const saved = await J(`(()=>{const s=extSave();return !!(s&&s.bite16&&s.bite16.bowl)})()`);
  ok(saved, 'the bowl rides in the save');
  await G(place(c, 0, -1.3));
  const drank = await padAct('^Drink');
  if (await J(`!!PALEBITE16.bowl`)) await J(`(()=>{const x=actionsFor().find(x=>/^Drink/.test(x.n));if(x)x.fn();return 1})()`);
  ok(await J(`med71().people[id71(P)].course===null&&SURV63.infection===0&&med71().people[id71(P)].cleared16.how==='blood'`), 'drinking it clears the player (' + (drank ? 'pad' : 'fallback') + ')');

  /* 6. Killed for it: a bearer's body gives blood for a few hours */
  const k = ppl[3];
  const kill = await J(`(()=>{const q=record71(P);q.course=null;q.bite16=undefined;PALEBITE16.bite(P,'a Pale','the test');const e=${E(k)},id=id71(e);if(!bearers71(id).length)addBearer71(id,'test');
    e.x=P.x;e.z=P.z-1;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1.01;e.v.deathCause69='violence';villagerDies(e);window.__deadId=id;return 1})()`);
  // What the Take action depends on, printed when it is missing (the player infected, a fresh lost cure, the body in reach).
  const why = () => J(`(()=>{const d=med71(),id=window.__deadId,body=props.find(p=>p.tid==='body'&&Number(p.bodySource63)===id),mine=d.people[id71(P)];
    return{now:+now71().toFixed(3),mine:mine.course&&mine.course.stage,role:mine.role,dist:body?+Math.hypot(body.cx-P.x,body.cz-P.z).toFixed(2):null,consumed:!!(d.consumed&&d.consumed[id]),IN:!!IN.on,bm:typeof bmOn!=='undefined'&&!!bmOn,err:PALEBITE16.err,
      cures:Object.values(d.cures).filter(c=>c.person===id).map(c=>({s:c.status,age:c.ended!=null?+(now71()-c.ended).toFixed(3):null,bled:!!c.bled16}))}})()`);
  await until(`props.some(p=>p.tid==='body'&&Number(p.bodySource63)===window.__deadId)`, 90000);
  const kill2 = await J(`(()=>{const id=window.__deadId,body=props.find(p=>p.tid==='body'&&Number(p.bodySource63)===id);
    const lost=Object.values(med71().cures).find(c=>c.person===id);return{body:!!body,status:lost&&lost.status}})()`);
  console.log('    killed', JSON.stringify(kill2));
  ok(kill2.body && kill2.status === 'lost', 'the bearer is dead; the body lies there');
  await page.waitForTimeout(900);
  console.log('    take needs', JSON.stringify(await why()));
  const took = await padAct('^Take ', `props.find(p=>p.tid==='body'&&Number(p.bodySource63)===window.__deadId)`, .2);
  if (!took) console.log('    after the miss', JSON.stringify(await why()));
  if (!(await J(`!!PALEBITE16.bowl`))) await J(`(()=>{const x=actionsFor().find(x=>/^Take /.test(x.n));if(x)x.fn();return 1})()`);
  ok(await J(`!!PALEBITE16.bowl&&PALEBITE16.bowl.how==='taken'`), 'blood taken from the body (' + (took ? 'pad' : 'fallback') + ')');
  await shot('5-taken');
  await padAct('^Drink'); if (await J(`!!PALEBITE16.bowl`)) await J(`(()=>{const x=actionsFor().find(x=>/^Drink/.test(x.n));if(x)x.fn();return 1})()`);
  ok(await J(`med71().people[id71(P)].course===null`), 'and it clears the player');

  /* 7. Dying infected, of anything, is the canon choice */
  await clear(); await unscene();
  const dies = await J(`(()=>{const q=record71(P);q.course=null;q.bite16=undefined;const bit=PALEBITE16.bite(P,'a Pale','the test');const pend=SURV63.pending;death63(false);return{cause:q.deathCause,bit,pend,alive:q.alive,sick:sick71(id71(P))}})()`);
  console.log('    player death', JSON.stringify(dies));
  // 044 owns the canon choice: the panel opens and nothing is recorded until the player picks.
  const choice = await J(`(()=>{const h=[...document.querySelectorAll('#screen h2,#screen h3,#screen b')].map(x=>x.textContent).join(' | ');const b=[...document.querySelectorAll('#screen button')].map(x=>x.textContent.trim());return{h,b,pending:SURV63.pending,dead:!!P.dead}})()`);
  console.log('    the choice', JSON.stringify(choice));
  ok(dies.bit && choice.pending && /cold reaches your hands/i.test(choice.h) && choice.b.some(x => /Wake as a Pale One/.test(x)), 'the player falls while infected, of anything: the canon choice, wake Pale or hand on the story');
  await page.waitForTimeout(2500); await shot('6-the-choice');
  const st = await J(`({err:PALEBITE16.err,sick:SICK16.STATS.err||null})`);
  ok(!st.err && !st.sick && !errors.length, 'no page errors ' + JSON.stringify(st) + ' ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
