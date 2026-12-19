/* HEED16 on the virtual Xbox pad: hold Y on a walking villager and they stop and turn to you until the list opens; let go
   and they walk on. Checks, in the right direction:
   - without a hold, the villager walks (the baseline, so a stop means something);
   - from the moment Y goes down until the action list opens, they move less than a tenth of the baseline over the same
     frames, and turn toward the player;
   - HEED16 names them while Y is down, and lets them go after B closes the list: they walk again;
   - no page errors. Screenshot: qa/heed/. Run: FULL=0 node tests/heed-play.cjs */
process.env.START_ONLY = '1'; process.env.PAD = '1'; process.env.MUTE = '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'heed'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (b) { b.click(); return true; } return false; }).catch(() => false); if (!open) return; await page.waitForTimeout(700); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof HEED16==='object'&&typeof BODYPAD16==='object'`), 'HEED16 is loaded beside the body pad');
  await G(`(()=>{try{if(HH.canoe18&&HH.canoe18.occupied())HH.canoe18.leave()}catch(_){}const h=town.hall,x=h.cx+5,z=h.cz+5;Object.assign(P,{x,z,y:groundY(Math.floor(x),Math.floor(z))+1.01,vx:0,vy:0,vz:0,yaw:0,pitch:-.1});tod=.45;setCamera63("first");return 1})()`);
  const E = n => `ents.find(e=>e.v&&e.v.name===${JSON.stringify(n)})`;
  // Stand them 2.2 m in front of the player, then let them go about their day.
  const place = n => G(`(()=>{const e=${E(n)};e.x=P.x;e.z=P.z-2.2;e.y=groundY(Math.floor(e.x),Math.floor(e.z))+1.01;e.vx=e.vz=0;return 1})()`);
  const aim = n => G(`(()=>{const t=${E(n)};const dx=t.x-P.x,dz=t.z-P.z;P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.atan2(t.y+1-(P.y+P.eye),Math.hypot(dx,dz));return 1})()`);
  // Frame by frame: where they are each frame for n frames (no hold).
  const walk = (n, frames) => page.evaluate(async ([x, f]) => { const e = window.__fix111.ev(x), x0 = e.x, z0 = e.z; for (let i = 0; i < f; i++) await new Promise(r => requestAnimationFrame(r)); return Math.hypot(e.x - x0, e.z - z0); }, [E(n), frames]);
  const names = await J(`ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&(e.v.age??30)>=18&&e.v.name!=='Lisuna'&&!e.hidden).slice(0,8).map(e=>e.v.name)`);
  let who = null, base = 0;
  for (const n of names) {
    await place(n); await page.waitForTimeout(400);
    const d = await walk(n, 10);
    console.log('    baseline', n, d.toFixed(3));
    if (d > .15) { who = n; base = d; break; }
  }
  ok(!!who, 'a villager walks without a hold (baseline ' + base.toFixed(2) + ' m in 10 frames)');
  if (!who) { clearTimeout(T); await browser.close(); server.close(); process.exit(1); }
  await place(who); await page.waitForTimeout(400); // Track the moving person until the game actually selects them.
  for(let attempt=0;attempt<12;attempt++){
    await aim(who);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>resolve())));
    if(await J(`tgtEnt===${E(who)}`)) break;
  }
  console.log('    aimed at', JSON.stringify(await J(`tgtEnt&&tgtEnt.v&&tgtEnt.v.name`)));
  // Hold Y as a player does, until the list opens; record their drift and facing from the moment Y went down.
  const hold = await page.evaluate(async x => {
    const e = window.__fix111.ev(x), P = window.__fix111.ev('P'), x0 = e.x, z0 = e.z;
    if(window.__fix111.ev('tgtEnt')!==e)throw Error('Crosshair missed '+e.v.name);
    const face = () => { const want = Math.atan2(P.x - e.x, P.z - e.z) + Math.PI; let d = Math.abs(((e.yaw - want) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI); return d; };
    const f0 = face(); let frames = 0, named = false, drift = 0;
    window.__padDown(3, true);
    const t = performance.now();
    while (performance.now() - t < 15000) {
      await new Promise(r => requestAnimationFrame(r)); frames++;
      if (window.__fix111.ev('HEED16.who') === e) named = true;
      if (document.querySelector('#pie:not(.hidden) button,#screen:not(.hidden)')) break;
      drift = Math.hypot(e.x - x0, e.z - z0);
    }
    const f1 = face(), pie = !!document.querySelector('#pie:not(.hidden) button');
    return { frames, named, drift, f0, f1, pie };
  }, E(who));
  console.log('    hold', JSON.stringify(hold));
  await page.screenshot({ path: path.join(OUT, '1-turned.png') }).catch(() => {});
  await page.evaluate(() => window.__padDown(3, false));
  ok(hold.pie, 'the hold opens the action list on ' + who);
  ok(hold.named, 'HEED16 holds ' + who + ' while Y is down');
  const perFrame = base / 10, allowed = Math.max(.05, perFrame * hold.frames * .1);
  ok(hold.drift < allowed, who + ' stands still through the hold (' + hold.drift.toFixed(3) + ' m over ' + hold.frames + ' frames; walking would be ' + (perFrame * hold.frames).toFixed(2) + ' m)');
  ok(hold.f1 <= hold.f0 + .05, who + ' turns toward the player (facing off by ' + hold.f0.toFixed(2) + ' rad, then ' + hold.f1.toFixed(2) + ')');
  // B closes the list, as a player does; then they go on with their day.
  for (let i = 0; i < 4 && await J(`inMenu||paused`) === true; i++) { await page.evaluate(() => window.__padPress(1, 150)).catch(() => {}); await page.waitForTimeout(700); }
  if (await J(`inMenu||paused`) === true) await G(`(resumeGame(),1)`);
  await page.waitForTimeout(300);
  const after = await walk(who, 10);
  const freed = await J(`HEED16.who===null`);
  ok(freed && after > .05, 'let go, ' + who + ' walks on (' + after.toFixed(3) + ' m in 10 frames)');
  const err = await J(`HEED16.err`);
  ok(!err && !errors.length, 'no page errors ' + JSON.stringify(err) + ' ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
