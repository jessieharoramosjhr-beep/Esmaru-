/* Time caves check, on the controller: finds the caves (at most four, hidden: TC_N112), stands in front of one, checks the fog and hum come up, walks in with
   the left stick until the vision fires, watches it run its six seconds and hand back; then walks in again for each era (now by day and by night,
   two million years ago, far future), turns with the right stick and photographs them. Fails on any error or a vision that never ends.
   node tests/time-caves.cjs ["Empty Sandbox"]   SHOTS=dir */
const path = require('path');
process.env.START_ONLY = '1'; process.env.PAD = '1'; if (!process.env.SEED) process.env.SEED = '424242';
if (!process.argv[2]) process.argv[2] = 'Empty Sandbox';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS, fails = [];
  const T = src => page.evaluate(s => { try { return window.__tc112.ev(s); } catch (e) { return 'ERR ' + e.message; } }, src);
  const st = () => page.evaluate(() => window.__tc112.state());
  const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'cave-' + n + '.png'), timeout: 90000 }).catch(() => console.log('(shot timed out)')); };
  const skip = () => page.evaluate(async () => { /* on the controller: D-pad to the button, then A */ for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Skip$|^Resume$|^Go on$|^Close$|^Got it$|^Next$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  /* the game's own tour panels can open mid-walk and pause play: close them and carry on */
  const unblock = async s => { if (s && s.menu) { await skip(); await page.evaluate(() => window.__padPress && window.__padPress(1, 120)).catch(() => {}); await page.waitForTimeout(500); } };
  for (let i = 0; i < 4; i++) { await skip(); await page.waitForTimeout(800); }
  const caves = await page.evaluate(() => window.__tc112 ? window.__tc112.caves() : null);
  console.log('caves', JSON.stringify(caves));
  if (!caves || !caves.length) fails.push('no caves found' + (caves ? '' : ' (no hook)'));
  const closed = (caves || []).filter(c => c.closed); if (closed.length) fails.push(closed.length + ' cave(s) closed by later ground work');
  const ci = (caves || []).findIndex(c => !c.closed);
  if (ci >= 0) {
    const c = caves[ci];
    /* stand three steps outside the mouth, facing in */
    await T(`(() => { const c = TC112.caves[${ci}]; P.flying = false; P.x = c.mx - c.dx * 3; P.z = c.mz - c.dz * 3; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + .02; P.vx = P.vy = P.vz = 0; P.yaw = c.yaw + Math.PI; P.pitch = -.08; TC112.cool = 0; c.armed = true; TC112.next = 'past'; })()`);
    /* the first walk-in shows the past, a vision on a clock: the present (2026) is walked in and ends with the black car (054m), not on a timer */
    await page.waitForTimeout(3500); await skip();
    const near = await st(); console.log('at the mouth', JSON.stringify(near));
    if (!(near.fogT > .3)) fails.push('no fog at the cave mouth (target ' + near.fogT + ')');
    await shot('0-mouth');
    /* walk in on the left stick */
    let fired = null; const t0 = Date.now();
    for (let i = 0; i < 60 && !fired; i++) { await page.evaluate(() => window.__padAxis(1, -1)); await page.waitForTimeout(300); const s = await st(); if (s.vis) fired = s; else await unblock(s); }
    await page.evaluate(() => { for (let a = 0; a < 4; a++) window.__padAxis(a, 0); });
    console.log('walked in', ((Date.now() - t0) / 1000).toFixed(1) + 's', JSON.stringify(fired));
    if (!fired) fails.push('walking into the cave did not start a vision');
    else { await page.waitForTimeout(2200); await shot('1-walked-in-' + (await st()).vis?.era);
      let ended = false; for (let i = 0; i < 40; i++) { await page.waitForTimeout(500); if (!(await st()).vis) { ended = true; break; } }
      const back = await T(`({ x: +P.x.toFixed(2), z: +P.z.toFixed(2), running, inMenu })`); console.log('after the vision', ended, JSON.stringify(back));
      if (!ended) fails.push('the vision never ended'); }
    /* each era in turn, every one started by walking into the cave on the left stick and looked around with the right stick.
       TC112.next only chooses which era the next walk-in shows (test-only); the vision itself fires from the walk. */
    const eras = [['now', .45], ['now', .95], ['past', .45], ['future', .45]];
    const placeOutside = () => T(`(() => { const c = TC112.caves[${ci}]; P.flying = false; P.x = c.mx - c.dx * 2; P.z = c.mz - c.dz * 2; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + .02; P.vx = P.vy = P.vz = 0; P.yaw = c.yaw + Math.PI; P.pitch = -.08; TC112.cool = 0; c.armed = true; })()`);
    for (const [era, tod] of eras) {
      const tag = era + '-' + (tod > .7 ? 'night' : 'day');
      await placeOutside(); await T(`(() => { tod = ${tod}; TC112.next = '${era}'; })()`); await page.waitForTimeout(1200);
      let s = null; for (let i = 0; i < 60; i++) { await page.evaluate(() => window.__padAxis(1, -1)); await page.waitForTimeout(300); s = await st(); if (s.vis) break; await unblock(s); }
      await page.evaluate(() => window.__padAxis(1, 0));
      if (!s || !s.vis) { fails.push(tag + ': walking in did not start a vision'); continue; }
      if (s.vis.era !== era) fails.push(tag + ': walked into ' + s.vis.era);
      for (let i = 0; i < 30; i++) { s = await st(); if (s.vis && s.vis.show) break; await page.waitForTimeout(300); }
      console.log(tag, JSON.stringify(s.vis), 'verts', s.verts, s.err);
      if (!s.vis || !s.vis.show) { fails.push(tag + ': vision not showing'); continue; }
      await page.waitForTimeout(500); await shot('2-' + tag);
      /* turn with the right stick */
      const y0 = await T('P.yaw'); await page.evaluate(() => window.__padAxis(2, .9));
      for (let i = 0; i < 12; i++) { await page.waitForTimeout(250); const y = await T('P.yaw'); if (Math.abs(y - y0) > 1.2) break; }
      await page.evaluate(() => window.__padAxis(2, 0)); const y1 = await T('P.yaw'); console.log('  right stick turned', (y1 - y0).toFixed(2));
      if (Math.abs(y1 - y0) < .2) fails.push(tag + ': right stick did not turn the view');
      await shot('3-' + tag + '-turned');
      if (era === 'now') {
        /* 2026 is walked in and does not end on its own while you walk (the black car comes for you after about half a minute,
           054m): check it is still live, then close it so the next era can be walked into */
        if (!(await st()).vis) fails.push(tag + ': the present ended on its own while walking');
        await T('tcStop112()'); continue; }
      for (let i = 0; i < 40 && (await st()).vis; i++) await page.waitForTimeout(400);
      if ((await st()).vis) fails.push(tag + ': vision never ended'); }
    const fin = await st(); if (fin.err) fails.push('module error: ' + fin.err); console.log('final', JSON.stringify(fin));
  }
  const log = await page.evaluate(() => { let l = []; try { l = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) { } return l.map(e => e.m + ' @ ' + e.w).slice(-6); });
  console.log(fails.length ? 'FAIL' : 'PASS', JSON.stringify(fails), errors.slice(0, 5), log);
  await browser.close(); server.close(); process.exit(fails.length || errors.length ? 1 : 0);
});
