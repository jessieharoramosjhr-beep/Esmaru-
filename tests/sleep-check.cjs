/* Sleep check: in a real campaign, opens the sleep panel the ways a player can (a bed, the home, Wait from Pause), confirms with a
   real mouse click and watches every half second that the game neither drops to a menu nor closes the panel before morning.
   node tests/sleep-check.cjs ["The Heir’s Time"]   SHOTS=dir saves a picture at each stage.  WAYS=bed,wait picks the ways. */
const path = require('path');
process.env.START_ONLY = '1';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS, fails = [];
  const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'sleep-' + n + '.png'), timeout: 60000 }).catch(() => {}); };
  const G = src => page.evaluate(s => { try { return window.__fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, src);
  const look = () => G(`(() => { const s = document.getElementById('screen'), vis = s && !s.classList.contains('hidden'), t = vis ? s.innerText.replace(/\\s+/g, ' ') : '';
    return { running, inMenu, paused, phase: SLEEP65.phase, panel: !!document.getElementById('sleep65'), pause: vis && !!s.querySelector('[data-a="resume"]'),
      title: vis && !running, text: t.slice(0, 120), clock: +sleepClock65().toFixed(2), day: dayCount, last: SLEEP65.last && SLEEP65.last.reason }; })()`);
  await page.waitForTimeout(+(process.env.SETTLE || 6000));
  await page.evaluate(() => { for (const b of document.querySelectorAll('#screen button')) if (/^(Go on|Continue|Close|OK|Carry on|Later|Resume)/i.test(b.textContent.trim())) { b.click(); break; } });
  await page.waitForTimeout(1000);
  console.log('start', JSON.stringify(await look()));
  const ways = (process.env.WAYS || 'pie,bed,wait,home').split(',');
  for (const way of ways) {
    const opened = await G(`(() => { const w = ${JSON.stringify(way)};
      if (w === 'wait') { openPause(); const b = document.getElementById('waitSave65'); if (!b) return 'no wait button'; b.click(); return SLEEP65.phase; }
      if (w === 'home') return openSleep65('home');
      const b = props.filter(p => p.tid === 'bed').sort((a, c) => Math.hypot(a.cx - P.x, a.cz - P.z) - Math.hypot(c.cx - P.x, c.cz - P.z))[0];
      if (!b) return 'no bed'; P.x = b.cx + 1.2; P.z = b.cz; P.y = (b.y || surfaceY(P.x, P.z)) + .05; P.vx = P.vy = P.vz = 0;
      if (w === 'bed') return sleepNow({ bed: b });
      /* as a player does it: face the bed, press Use, the action card opens */
      tgtEnt = null; tgt = { prop: b, x: Math.floor(b.cx), y: Math.floor(b.y || 0), z: Math.floor(b.cz) }; walkUse(); return 'pie ' + !!document.querySelector('#pie:not(.hidden)'); })()`);
    if (way === 'pie') { await page.waitForTimeout(700); const btn = page.locator('#pie .pb', { hasText: 'Sleep and save' }).first(); const bx = await btn.boundingBox().catch(() => null);
      console.log('  pie button', JSON.stringify(bx));
      if (bx) { if (process.env.TOUCH) await page.touchscreen.tap(bx.x + bx.width / 2, bx.y + bx.height / 2); else await page.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); } }
    await page.waitForTimeout(800);
    const a = await look(); console.log(way, 'opened', JSON.stringify(opened), JSON.stringify(a)); await shot(way + '-0');
    if (!a.panel) { if (opened === true || opened === 'choose') fails.push(way + ': panel vanished at once (' + a.text + ')'); else console.log('   (not available here:', opened, a.text, ')'); continue; }
    /* the player reads it for a moment, then confirms with a real click */
    await page.waitForTimeout(1500);
    const b = await look(); if (!b.panel) { fails.push(way + ': panel closed before confirming (' + b.text + ')'); await shot(way + '-lost'); continue; }
    const box = await page.locator('[data-sleep65="start"]').boundingBox().catch(() => null);
    if (box) await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); else await G(`document.querySelector('[data-sleep65="start"]').click()`);
    let woke = false;
    for (let i = 0; i < 160; i++) { await page.waitForTimeout(500); const s = await look();
      if (i % 10 === 0) console.log('  t+' + (i / 2) + 's', JSON.stringify(s));
      if (s.title) { fails.push(way + ': dropped to the title at t+' + (i / 2) + 's (' + s.text + ')'); await shot(way + '-title'); break; }
      if (s.pause) { fails.push(way + ': dropped to the pause menu at t+' + (i / 2) + 's'); await shot(way + '-pause'); break; }
      if (!s.phase && !s.panel) { woke = true; console.log('  woke', JSON.stringify(s)); await shot(way + '-woke'); if (s.last) fails.push(way + ': rest cut short: ' + s.last); break; } }
    if (!woke && !fails.some(f => f.startsWith(way))) { console.log('  still resting after 80 s'); await shot(way + '-slow'); }
    await G(`(() => { if (SLEEP65.phase) { SLEEP65.stop = true; } })()`); await page.waitForTimeout(1500);
    await G(`(() => { if (SLEEP65.phase === 'choose') closeSleep65(); if (inMenu) closePanel(); })()`); await page.waitForTimeout(800);
  }
  const fin = await page.evaluate(() => { let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) { } return log.map(e => e.m + ' @ ' + e.w).slice(-5); });
  console.log(fails.length ? 'FAIL' : 'PASS', JSON.stringify(fails), errors.slice(0, 5), fin);
  await browser.close(); server.close(); process.exit(fails.length || errors.length ? 1 : 0);
});
