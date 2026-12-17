/* DEV16 (055zzz3): the developer tools, played on the virtual Xbox controller.
   Off by default (no Pause entry, no readout) · switched on in Settings with the pad · reached from Pause with the pad ·
   the stage readout and a real checkpoint for the stage he is in · can't die (a killing blow leaves 1 hp, death63
   refused) · time passes only through the real wait (to an hour, two days) with a report of what happened · go to typed coordinates, to a cave chamber (inside the rock), and to the map's crosshair with the stick
   and Y · fly · jump to the checkpoint as a dev run, whose saves
   do not touch the world slot. Shots in qa/dev-tools. Run: node tests/dev-tools.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.SEED = process.env.SEED || '431528174'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'dev-tools'); fs.mkdirSync(OUT, { recursive: true });
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 3000000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  page.on('pageerror', e => console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 4).join(' / ').slice(0, 500)));
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 60000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const wait = ms => page.waitForTimeout(ms);
  const frames = n => page.evaluate(n => new Promise(r => { let k = 0; const f = () => ++k >= n ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }), n);
  const press = (i, ms) => page.evaluate(([i, ms]) => window.__padPress(i, ms || 140), [i, ms]);
  const choose = re => page.evaluate(re => window.__padChoose(re), re).catch(() => false);
  const until = async (expr, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await wait(500); } return false; };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  const clear = async () => { for (let i = 0; i < 8; i++) { const b = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|Not now|Got it|OK)\b/i.test(b.textContent.trim())); if (b) { b.click(); return true; } return false; }).catch(() => false); if (!b) break; await wait(400); } };
  for (let i = 0; i < 25; i++) { if (await free() === true && i > 2) break; await clear(); await press(0, 120).catch(() => {}); await wait(3000); }
  await clear();
  await G(`(()=>{localStorage.removeItem('hh_dev16');DEV16.setOn(false);return 1})()`);

  /* 1. off by default: nothing in the hub (Menu), no readout */
  const hub = async () => { await press(9); return until(`!!document.querySelector('#hh1202-hub .hh1202-buttons button')`, 20000); };
  ok(await hub(), 'Menu opens the controller hub');
  ok(await J(`!document.getElementById('dev16hub')&&!(document.getElementById('dev16hud')&&document.getElementById('dev16hud').style.display!=='none')`) === true, 'off by default: no hub entry, no readout');
  /* 2. switch it on in Settings, with the pad: hub → Game menu → Settings → the switch */
  ok(await choose('^Game menu'), 'the pad reaches the game menu from the hub');
  await until(`!!document.querySelector('#scr [data-a="settings"]')`, 20000);
  ok(await choose('^Settings'), 'the pad reaches Settings');
  await until(`!!document.getElementById('dev16set')`, 20000);
  ok(await choose('Developer tools: off'), 'the pad reaches the Developer tools switch');
  ok(await J(`DEV16.on&&localStorage.getItem('hh_dev16')==='1'`) === true, 'Developer tools are on and remembered');
  await G(`closePanel()`); await wait(300);
  /* 3. Menu → hub → Developer tools */
  ok(await hub() && await until(`!!document.getElementById('dev16hub')`, 10000), 'the hub now lists Developer tools');
  ok(await choose('^Developer tools'), 'the pad opens Developer tools from the hub');
  ok(await until(`!!document.getElementById('dev16')`, 20000), 'the panel is open');
  await wait(500); await shot('1-panel-story');
  const st = await J(`({s:DEV16.stages(),k:DEV16.stageKey()})`); console.log('   stages', JSON.stringify(st));
  ok(!!st.k, 'a story stage is reported: ' + st.k);
  await G(`closePanel()`);
  ok(await until(`DEV16.last===DEV16.stageKey()&&!!DEV16.cps[DEV16.stageKey()]`, 90000), 'a checkpoint was kept for ' + st.k);
  const hud = await J(`(document.getElementById('dev16hud')||{}).textContent||''`); console.log('   readout', JSON.stringify(hud));
  ok(/DEV ·/.test(hud) && /hp \d+/.test(hud) && /day \d+/.test(hud), 'the corner readout shows stage, body and day');

  /* 4. can't die: a killing blow leaves him standing */
  await G(`DEV16.act('t:god')`); await G(`closePanel()`);
  await G(`(()=>{P.hurtT=0;damagePlayer(400,'test');return 1})()`); await frames(6);
  let b = await J(`({hp:P.hp,dead:P.dead,pend:!!SURV63.pending})`); ok(b.hp >= 1 && !b.dead && !b.pend, "can't die: 400 damage leaves him alive " + JSON.stringify(b));
  await G(`death63()`); b = await J(`({hp:P.hp,dead:P.dead,pend:!!SURV63.pending})`); ok(!b.dead && !b.pend, "can't die: death63 itself is refused " + JSON.stringify(b));
  await G(`DEV16.heal()`); ok(await J(`P.hp`) === 100, 'heal brings him back to 100');

  /* 5. go to typed coordinates (the Go anywhere tab, with the pad) */
  await G(`DEV16.open('go')`); await until(`!!document.getElementById('dev16x')`, 20000);
  const tgt = await J(`(()=>{for(let r=20;r<140;r+=6)for(let a=0;a<6.3;a+=.5){const x=Math.round(SX/2+Math.cos(a)*r),z=Math.round(SZ/2+Math.sin(a)*r);if(surfaceY(x,z)>SEA+2&&Math.hypot(x-P.x,z-P.z)>30)return{x,z}}return null})()`);
  await G(`(()=>{document.getElementById('dev16x').value=${tgt.x};document.getElementById('dev16z').value=${tgt.z};return 1})()`);
  ok(await choose('^Go there'), 'the pad presses Go there');
  await frames(4); let at = await J(`({x:P.x,y:P.y,z:P.z,g:surfaceY(P.x,P.z)})`);
  ok(Math.hypot(at.x - tgt.x, at.z - tgt.z) < 1 && Math.abs(at.y - at.g) < 1.5, 'he stands at ' + tgt.x + ', ' + tgt.z + ' on the ground ' + JSON.stringify(at));
  await wait(1500); await shot('2-typed-coordinates');

  /* 6. a cave chamber: arrive inside the rock */
  const pl = await J(`DEV16.places().map(p=>p[0])`); console.log('   places', JSON.stringify(pl));
  const ci = pl.findIndex(n => /^Cave chamber/.test(n));
  ok(ci >= 0, 'the cave chambers are listed as places');
  if (ci >= 0) {
    await G(`DEV16.act('place:${ci}')`); await frames(8);
    const cv = await J(`(()=>{const w=ALVARO_LIFE16.darkWhy();return {under:w.under,y:P.y,top:w.top,x:P.x,z:P.z}})()`);
    ok(cv.under === true && cv.y < cv.top, 'he arrives inside a cave chamber, under rock ' + JSON.stringify(cv));
    await G(`(()=>{DEV16.setHour(13);P.pitch=-.05;return 1})()`); await wait(2500); await shot('3-cave-chamber');
  }

  /* 7. the map: View opens it, the crosshair is there, the stick moves the map, Y goes to the crosshair */
  await G(`(()=>{const p=DEV16.places().find(p=>/^Cave mouth/.test(p[0]));if(p)DEV16.go(p[1]+6,p[2]+6);return 1})()`); await frames(3);
  await press(8); ok(await until(`MAP8.open||MAP113.open`, 20000), 'View opens the map');
  /* the pad's View opens MAP113 (the map with Tasks); the keyboard's M the atlas (MAP8): the dev crosshair is on both */
  const MV = `(MAP113.open?{vx:MAP113.cx,vz:MAP113.cz}:{vx:MAP8.vx,vz:MAP8.vz})`;
  ok(await J(`MAP113.open?!!document.getElementById('dev16x113')&&!!document.getElementById('dev16go113'):!!document.getElementById('dev16x8')&&!!document.getElementById('dev16go8')`) === true, 'the dev crosshair and its button are on the map');
  const m0 = await J(MV);
  await page.evaluate(() => window.__padAxis(0, 1)); await wait(1200); await frames(6); await page.evaluate(() => window.__padAxis(0, 0)); await frames(2);
  const m1 = await J(MV); ok(m1.vx > m0.vx + 2, 'the left stick moves the crosshair east ' + JSON.stringify([m0, m1]));
  await shot('4-map-crosshair');
  const m2 = await J(MV);
  await press(3, 160); ok(await until(`!MAP8.open&&!MAP113.open`, 20000), 'Y closes the map');
  at = await J(`({x:P.x,z:P.z})`); ok(Math.hypot(at.x - Math.max(1.5, Math.min(318.5, m2.vx)), at.z - Math.max(1.5, Math.min(318.5, m2.vz))) < 1.5, 'Y took him to the crosshair ' + JSON.stringify([m2, at]));

  /* 8. any time, simulated: the game's own wait runs, day by day, and a report says what happened */
  await G(`DEV16.setHour(10)`);
  const h0 = await J(`({c:sleepClock65(),d:dayCount})`);
  await G(`DEV16.passTo(13)`);
  ok(await until(`!DEV16.queue&&!!DEV16.lastReport`, 240000), 'waiting until 13:00 runs and ends');
  await clear(); await G(`(()=>{try{closePanel()}catch(_){}return 1})()`);
  let rp = await J(`DEV16.lastReport`); console.log('   report', JSON.stringify(rp).slice(0, 400));
  ok(Math.abs(await J(`gameHour()`) - 13) < .3 && rp.how === 'done' && rp.hours > 2.5 && rp.legs >= 1, 'it is 13:00, reached through the real wait (' + rp.hours + ' h, ' + rp.legs + ' waits)');
  const d0 = await J(`dayCount`); await G(`DEV16.toDay(dayCount+2)`);
  const twoDays = await (async () => { const t0 = Date.now(); let n = 0; while (Date.now() - t0 < 1800000) { if (await J(`!DEV16.queue&&!!DEV16.lastReport&&DEV16.lastReport.why.startsWith('day')`) === true) return true;
    if (++n % 15 === 0) console.log('   skip', Math.round((Date.now() - t0) / 1000) + 's', JSON.stringify(await J(`(()=>{const q=DEV16.queue;let h='';try{h=!scr.classList.contains('hidden')&&(scr.querySelector('h2,h3')||{}).textContent||''}catch(_){}return {q:q&&{legs:q.legs,left:+(q.target-(dayCount-1)*24-gameHour()).toFixed(2)},day:dayCount,hour:+gameHour().toFixed(2),sleep:SLEEP65.phase,menu:inMenu,paused,cine:!!(CINE69.scene||CINE84.on),h:h.slice(0,60)}})()`)));
    await wait(2000); } return false; })();
  ok(twoDays, 'two days pass, simulated');
  await clear(); await G(`(()=>{try{closePanel()}catch(_){}return 1})()`);
  rp = await J(`DEV16.lastReport`); console.log('   report', JSON.stringify(rp).slice(0, 600));
  ok(await J(`dayCount`) === d0 + 2 && rp.legs >= 2 && rp.hours > 24, 'day ' + (d0 + 2) + ' is reached in ' + rp.legs + ' real waits (' + rp.hours + ' h)');
  ok(Array.isArray(rp.died) && Array.isArray(rp.born) && Array.isArray(rp.came) && / → /.test(rp.pop) && / → /.test(rp.homes) && / → /.test(rp.pale) && Array.isArray(rp.events) && Array.isArray(rp.errors) && /food/.test(rp.body), 'the report says what the world did: born ' + rp.born.length + ', arrived ' + rp.came.length + ', died ' + rp.died.length + ', people ' + rp.pop + ', homes ' + rp.homes + ', sites ' + rp.sites + ', Pale ' + rp.pale + ', events ' + rp.events.length + ', stops ' + (rp.stops || []).length);
  ok(await J(`(()=>{const c=ents.filter(e=>e.type==='villager'&&!e.dead).length;return c>0})()`) === true, 'the village is still alive after the skip');
  ok(rp.errors.length === 0, 'no errors while two days were simulated ' + JSON.stringify(rp.errors.slice(0, 3)));
  ok(await J(`DEV16.toDay(1)`) === false, 'days never run backwards');
  await G(`DEV16.open('world')`); await wait(600); await shot('4b-world-report'); await G(`closePanel()`);
  /* 9. fly */
  await G(`DEV16.fly(true)`); ok(await J(`P.flying`) === true, 'fly is on'); await G(`DEV16.fly(false)`);

  /* 10. jump to the checkpoint: a dev run that never writes over the slot */
  const before = await J(`(()=>{const s=localStorage.getItem(slotKey(curSlot))||'';return {len:s.length,head:s.slice(0,200),slot:curSlot}})()`);
  const key = await J(`Object.keys(DEV16.cps)[0]`); console.log('   jumping to', key);
  await G(`DEV16.jump(${JSON.stringify(key)})`).catch(() => {});
  ok(await until(`typeof running!=='undefined'&&running&&!!DEV16.run`, 240000), 'the checkpoint loads as a dev run');
  for (let i = 0; i < 10; i++) { if (await free() === true) break; await clear(); await wait(2000); }
  await G(`saveGame(false)`);
  const after = await J(`(()=>{const s=localStorage.getItem(slotKey(curSlot))||'';return {len:s.length,head:s.slice(0,200),slot:curSlot,mem:(DEV16.runJson||'').length}})()`);
  ok(after.len === before.len && after.head === before.head && after.mem > 1000, 'the dev run saves in memory, the world slot is untouched ' + JSON.stringify({ b: before.len, a: after.len, mem: after.mem }));
  ok(await J(`DEV16.stageKey()`) === key, 'the run is at the stage it was kept for: ' + key);
  await wait(1500); await shot('5-after-jump');

  ok(errors.length === 0, 'no page errors ' + JSON.stringify(errors.slice(0, 3)));
  console.log(fails ? 'DEV-TOOLS FAILED ' + fails : 'DEV-TOOLS ALL PASS');
  clearTimeout(TO); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('CRASH', e && e.stack || e); process.exit(3); });
