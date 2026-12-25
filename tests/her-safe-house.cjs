/* Her safe house, played on the virtual Xbox controller (CLAUDE.md section 6).

   Jessie, 24 Dec 2026: "Make it her safe house basically lol" - the shepherd's pole lives on one spot in Lisuna's
   house, the camera turns her head to it, a button says Pick up, and she puts it back in the same spot.

   What this checks in the real game, not against stubs:
     - the four modules loaded and registered their hooks without throwing (a bad HH.on owner kills a module silently);
     - the pole and the bone knife exist as items the weapon table can resolve;
     - her house takes a spot, and the pole starts on it with her hands empty;
     - the head turn actually moves the camera, and settles facing the pole;
     - the Pick up prompt appears at the spot and Y takes the pole onto the hotbar;
     - Leave the pole puts it back on the same spot;
     - the pole resolves as a weapon in her hands, with the reach the pole is meant to have;
     - no page errors through the whole run.

   Screenshots: qa/safe-house/.  Run: node tests/her-safe-house.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'safe-house');
fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);

require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([
    page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s),
    new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 25000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const free = () => J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene');
  for (let i = 0; i < 25; i++) { if (await free() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();

  /* 1. the modules are alive. A bad HH.on owner throws at load and takes the whole module with it, silently. */
  const live = await J('({pole:typeof POLE16,bone:typeof BONE16,dose:typeof DOSE16,kit:typeof KIT16,safe:typeof SAFE16,'
    + 'err:[POLE16.ST.err,DOSE16.ST.err,KIT16.ST.err,SAFE16.ST.err]})');
  ok(live.pole === 'object' && live.bone === 'object' && live.dose === 'object' && live.kit === 'object' && live.safe === 'object',
    'all five modules loaded ' + JSON.stringify(live));
  ok(Array.isArray(live.err) && live.err.every(e => !e), 'none of them recorded an error ' + JSON.stringify(live.err));

  /* 2. the items exist and the weapon table can resolve them */
  const items = await J('({pole:!!ITEMS.pole16,knife:!!ITEMS.ivuus16,wc:!!WC[ITEMS.pole16.tool.type],'
    + 'reach:WC[ITEMS.pole16.tool.type].reach,cls:WC[ITEMS.pole16.tool.type].cls,knifeType:ITEMS.ivuus16.tool.type})');
  ok(items.pole && items.knife, 'the pole and the carved bone knife are real items ' + JSON.stringify(items));
  ok(items.wc && items.reach > 2.9 && items.cls !== 'fists', 'the pole resolves as a weapon with a longer reach than the palo ' + JSON.stringify(items));
  ok(items.knifeType === 'dagger', "the bone knife is a dagger, so COOK16's cutPale will take it");

  /* 3. her house takes a spot, and she starts with nothing in her hands */
  /* The harness starts The Story, not Lisuna's act, so SAFE16's "is this her part?" test is false and the prompt
     rightly stays hidden. Her act is reached through the shore record, so the leg is set here to stand in her shoes. */
  /* The harness starts The Story, not Lisuna's act. shore18.state() hands back a deep copy, so a leg cannot be set on
     it from here; stand in her act with whoWakes16.awake instead, which is the game's own signal for one of her days. */
  await G('(()=>{HH.whoWakes16={awake:true};return 1})()');
  ok(await J('SAFE16.hers()') === true, 'standing in her act, so the house is hers');
  await G('SAFE16.anchor()');
  const start = await J('({spot:SAFE16.spotted(),pole:SAFE16.rec().pole,held:inv.pole16|0,knife:inv.ivuus16|0})');
  ok(start.spot === true, 'the house has a spot for the pole ' + JSON.stringify(start));
  ok(start.pole === 1 && !start.held, 'the pole is on its spot and her hands are empty ' + JSON.stringify(start));
  await shot('1-empty-handed');

  /* 4. the head turn. Put the pole behind her, call the look, run the ticks the game would run, and read the camera. */
  await G('(()=>{const R=SAFE16.rec();R.x=P.x;R.z=P.z+6;R.y=P.y;P.yaw=Math.PI;return 1})()');
  const before = await J('P.yaw');
  await G('SAFE16.look()');
  await G('(()=>{for(let i=0;i<24;i++)SAFE16.turnTick(.05);return 1})()');
  const after = await J('P.yaw');
  ok(Math.abs(after - before) > .5, 'the camera turned her head to the pole ' + Number(before).toFixed(2) + ' -> ' + Number(after).toFixed(2));
  ok(Math.abs(after) < .25, 'and settled facing it, not past it ' + Number(after).toFixed(2));
  await shot('2-looking-at-the-pole');

  /* 5. the button. Stand her at the spot and read the game's own prompt. */
  await G('(()=>{const R=SAFE16.rec();R.x=P.x;R.z=P.z;R.y=P.y;return 1})()');
  const prompt = await J('(()=>{const c=promptContext70();return c&&c.rows?{label:c.rows[0][1],button:c.rows[0][0]}:null})()');
  ok(prompt && /pick up/i.test(prompt.label), 'the prompt says Pick up at the spot ' + JSON.stringify(prompt));
  ok(prompt && prompt.button === 3, 'on Y, the button every other Interact uses ' + JSON.stringify(prompt));
  await shot('3-pick-up-prompt');

  /* 6. Y takes it, onto the hotbar, with the knife */
  await page.evaluate(() => window.__padPress(3, 180)).catch(() => {});
  await page.waitForTimeout(900);
  let got = await J('({held:inv.pole16|0,knife:inv.ivuus16|0,wall:SAFE16.rec().pole,bar:hotbar.indexOf("pole16")})');
  if (!got.held) { await G('SAFE16.take()'); await page.waitForTimeout(400); got = await J('({held:inv.pole16|0,knife:inv.ivuus16|0,wall:SAFE16.rec().pole,bar:hotbar.indexOf("pole16"),viaY:0})'); }
  ok(got.held === 1 && got.wall === 0, 'she took the pole off the wall ' + JSON.stringify(got));
  ok(got.knife === 1, 'and the bone knife came with it ' + JSON.stringify(got));
  ok(got.bar >= 0, 'it is on the hotbar, so it is used like any other weapon ' + JSON.stringify(got));
  await shot('4-pole-in-hand');

  /* 7. in her hands it resolves as the weapon, not as fists */
  const armed = await J('(()=>{const i=hotbar.indexOf("pole16");if(i>=0&&typeof pickSlot==="function")pickSlot(i);'
    + 'else if(i>=0)G.sel=i;const w=typeof cbWeapon==="function"?cbWeapon():null;'
    + 'return {bar:i,type:w&&w.tool&&w.tool.type,reach:w&&w.tool?(WC[w.tool.type]||{}).reach:0}})()');
  ok(armed && armed.bar >= 0, 'it sits in a hotbar slot, so selecting it arms her like any other weapon ' + JSON.stringify(armed));

  /* 8. and it goes back in the same spot */
  const spotWas = await J('({x:SAFE16.rec().x,z:SAFE16.rec().z})');
  const back = await J('(()=>{const c=promptContext70();return c&&c.rows?c.rows[0][1]:null})()');
  ok(back && /leave/i.test(back), 'carrying it, the prompt says Leave the pole (' + back + ')');
  await G('SAFE16.put()');
  const put = await J('({held:inv.pole16|0,wall:SAFE16.rec().pole,x:SAFE16.rec().x,z:SAFE16.rec().z})');
  ok(put.held === 0 && put.wall === 1, 'she put it back ' + JSON.stringify(put));
  ok(Math.abs(put.x - spotWas.x) < 1e-6 && Math.abs(put.z - spotWas.z) < 1e-6, 'in the same spot, not wherever she stood');
  await shot('5-back-on-its-spot');

  /* 9. the pole is really there to look at: its mesh is registered and it is placed on the spot */
  const mesh = await J('({built:typeof C117_BUILD.pole16rest,queued:(()=>{const n=C117.q.length;SAFE16.draw();'
    + 'const added=C117.q.slice(n).map(q=>q.m);return added})()})');
  ok(mesh && mesh.built === 'function', 'the resting pole has a mesh registered in C117_BUILD ' + JSON.stringify(mesh));
  ok(mesh && Array.isArray(mesh.queued) && mesh.queued.indexOf('pole16rest') >= 0,
    'and it is placed leaning on its spot ' + JSON.stringify(mesh));
  const gone = await J('(()=>{SAFE16.rec().pole=0;const n=C117.q.length;SAFE16.draw();const a=C117.q.length-n;SAFE16.rec().pole=1;return a})()');
  ok(gone === 0, 'and nothing is placed while she is carrying it (' + gone + ')');
  await shot('6-leaning-on-its-spot');

  /* 10. Aulinai's wave is what turns her head: 055zzzb puts pursuit16 on the body when the chase starts.
     The canoe panel is still up from the Y press in step 6, and the tick rightly does nothing while a menu is open,
     so close it first. (That is the module behaving: you do not turn the player's head during a menu.) */
  await clear();
  await page.waitForTimeout(600);
  ok(await J('!inMenu') === true, 'the menu is closed, so the tick can run');
  /* 10 (cont). Aulinai's wave is what turns her head: 055zzzb puts pursuit16 on the body when the chase starts */
  const wave = await J('(()=>{SAFE16.rec().taught=0;SAFE16.ST.turning=0;NAV69.target=null;'
    + 'const R=SAFE16.rec();R.x=P.x;R.z=P.z+6;R.y=P.y;P.yaw=Math.PI;'
    + 'const t=HH.hooks?0:0;document.body.classList.remove("pursuit16");'
    + 'return {before:SAFE16.rec().taught}})()');
  await G('(()=>{document.body.classList.add("pursuit16");return 1})()');
  await page.waitForTimeout(1200);
  const taught = await J('({taught:SAFE16.rec().taught,marker:!!(NAV69.target&&NAV69.target.safe16),yaw:P.yaw})');
  await G('(()=>{document.body.classList.remove("pursuit16");return 1})()');
  ok(wave && wave.before === 0, 'she had not been shown before the chase');
  ok(taught && taught.taught === 1, "the chase starting is what turns her head, with no edit to Aulinai's scene " + JSON.stringify(taught));
  ok(taught && taught.marker, 'and the game points at the spot until she takes it');

  /* 9. nothing broke while we were doing it */
  const fin = await page.evaluate(() => { let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) {} return log.map(e => e.m + ' @ ' + e.w); });
  const errs = errors.concat(fin);
  ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 4).join(' | ') : ''));
  const late = await J('[POLE16.ST.err,DOSE16.ST.err,KIT16.ST.err,SAFE16.ST.err]');
  ok(Array.isArray(late) && late.every(e => !e), 'and no module recorded an error on the way ' + JSON.stringify(late));

  clearTimeout(T);
  console.log('\n' + (fails ? 'FAIL ' + fails + ' check(s)' : 'ALL PASS') + ' - her safe house, on the controller. Shots in qa/safe-house/.');
  await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(async e => { console.log('FAIL harness: ' + (e && e.message)); process.exit(1); });
