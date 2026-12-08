/* Sleep on the controller: walks up to a bed, presses Y (Interact), picks "Sleep and save" with A, waits, then confirms with A,
   watching every half second that the game neither drops to Pause, the controller hub or the title, nor closes the panel early.
   node tests/sleep-pad.cjs ["The Heir’s Time"]   SHOTS=dir saves pictures.   Uses the virtual gamepad in wild-arrivals.cjs. */
const path = require('path');
process.env.START_ONLY = '1'; process.env.PAD = '1';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS, fails = [];
  const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'pad-' + n + '.png'), timeout: 60000 }).catch(() => {}); };
  const G = src => page.evaluate(s => { try { return window.__fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, src);
  const press = (i, ms) => page.evaluate(([i, ms]) => window.__padPress(i, ms), [i, ms || +(process.env.PRESS || 450)]);
  const look = () => G(`(() => { const s = document.getElementById('screen'), vis = s && !s.classList.contains('hidden'), t = vis ? s.innerText.replace(/\\s+/g, ' ') : '';
    const pie = document.getElementById('pie'), hub = document.querySelector('.hh1202-hub, #hh1202-hub, [id^="hub1202"]');
    return { running, inMenu, paused, phase: SLEEP65.phase, panel: !!document.getElementById('sleep65'), pause: vis && !!s.querySelector('[data-a="resume"]'),
      pie: !!(pie && !pie.classList.contains('hidden')) && pie.innerText.replace(/\\s+/g, ' ').slice(0, 80), hub: !!hub, title: vis && !running, focus: PAD.focus ? PAD.focus.textContent.trim().slice(0, 30) : null,
      prompt: (document.getElementById('ctx') || {}).innerText || '', text: t.slice(0, 100), clock: +sleepClock65().toFixed(2), day: dayCount, last: SLEEP65.last && SLEEP65.last.reason }; })()`);
  /* clear the opening story panels with A, as a player would */
  let crown = false; for (let i = 0; i < 110; i++) { const s = await look(); if (/Crown is in power/.test(s.text)) crown = true; if (!s.inMenu && !s.paused && (crown || i > 95)) break; if (s.inMenu || s.paused) await press(0); await page.waitForTimeout(900); }
  console.log('start', JSON.stringify(await look()));
  for (const nap of (process.env.NAPS || '1').split(',')) {
    /* the overnight rest starts at nine at night, so waking must land on the next morning */
    if (+nap >= 8) await G('(tod = .9, 1)');
    const near = await G(`(() => { const beds = props.filter(p => p.tid === 'bed').sort((a, c) => Math.hypot(a.cx - P.x, a.cz - P.z) - Math.hypot(c.cx - P.x, c.cz - P.z));
      for (const b of beds) { const by = Math.floor(b.y);
        for (const [ox, oz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          const x = Math.floor(b.x) + ox, z = Math.floor(b.z) + oz; if (get(x, by, z) || get(x, by + 1, z) || !get(x, by - 1, z) || pcell.get(IDX(x, by, z))) continue;
          P.x = x + .5; P.z = z + .5; P.y = by + .01; P.vx = P.vy = P.vz = 0;
          const tx = Math.floor(b.x) + .5, ty = by + .35, tz = Math.floor(b.z) + .5, dx = tx - P.x, dy = ty - (P.y + P.eye), dz = tz - P.z;
          P.yaw = Math.atan2(-dx, -dz); P.pitch = Math.atan2(dy, Math.hypot(dx, dz)); updateTarget();
          if (tgt && tgt.prop === b) { tgtEnt = null; walkUse(); return { bed: [b.x, b.y, b.z], at: [x, by, z] }; } } }
      return 'no reachable bed'; })()`);
    await page.waitForTimeout(1500);
    const fps = await page.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); const f = () => { if (++n < 10) requestAnimationFrame(f); else r(Math.round(10000 / (performance.now() - t0))); }; requestAnimationFrame(f); }));
    console.log('frames per second', fps);
    let s = await look(); console.log('at bed', JSON.stringify(near), 'prompt:', JSON.stringify(s.prompt)); await shot('0-bed');
    /* Y (Interact) runs walkUse(), done above in the same frame as the aim: the 1 fps test camera re-aims between frames */
    s = await look(); console.log('action card', JSON.stringify(s)); await shot('1-pie');
    if (!s.pie) { fails.push('Interact at the bed did not open the action card (' + s.prompt + ')'); break; }
    for (let k = 0; k < 6 && !/Sleep and save/.test(s.focus || ''); k++) { await press(13); await page.waitForTimeout(300); s = await look(); }
    console.log('pie focus', s.focus);
    await press(0); await page.waitForTimeout(1200);              /* A: Sleep and save */
    s = await look(); console.log('after A', JSON.stringify(s)); await shot('2-panel');
    if (!s.panel) { fails.push('A on Sleep and save: no sleep panel (' + JSON.stringify(s) + ')'); continue; }
    /* a story panel arriving now must wait until the player wakes, not replace the sleep panel */
    await G(`panel70('A story panel', '<p>Arrived while the sleep panel was open.</p>', [['fix111ok', 'Go on', () => closePanel()]])`);
    await page.waitForTimeout(2500);                              /* the player reads the panel */
    s = await look(); console.log('reading', JSON.stringify(s));
    if (!s.panel) { fails.push('the sleep panel closed by itself before confirming (' + JSON.stringify(s) + ')'); await shot('2-lost'); continue; }
    if (!/Sleep and save|Wait and save/.test(s.focus || '')) fails.push('the controller highlight is on "' + s.focus + '", not Sleep and save');
    /* LB takes four hours off, D-pad left three more: one hour, so the rest ends in a test-length time */
    const want = +nap, diff = want - 8;
    for (let k = 0; k < Math.floor(Math.abs(diff) / 4); k++) await press(diff < 0 ? 4 : 5);
    for (let k = 0; k < Math.abs(diff) % 4; k++) await press(diff < 0 ? 14 : 15);
    const hours = await G('SLEEP65.hours'); console.log('hours chosen', hours); if (hours !== want) fails.push('LB/RB and the D-pad gave ' + hours + ' hours, not ' + want);
    const before = await look();
    await press(0); await page.waitForTimeout(800);               /* A: confirm */
    s = await look(); console.log('after confirm A', JSON.stringify(s)); await shot('3-confirm');
    if (s.phase !== 'running') { fails.push('A on the sleep panel did not start the rest (focus ' + s.focus + ', ' + JSON.stringify(s) + ')'); if (!s.panel) continue; }
    let woke = false;
    const until = Date.now() + 1000 * +(process.env.WAIT || 1200);   /* swiftshader runs the rest at a few frames a second */
    for (let i = 0; Date.now() < until && s.phase === 'running'; i++) { await page.waitForTimeout(500); s = await look();
      if (i % 20 === 0) console.log('  t+' + (i / 2) + 's', JSON.stringify(s));
      if (s.pause || s.hub || s.title) { fails.push('dropped to ' + (s.pause ? 'Pause' : s.hub ? 'the controller hub' : 'the title') + ' while resting'); await shot('4-menu'); break; }
      if (!s.phase) { woke = true; console.log('  woke', JSON.stringify(s)); await shot('4-woke'); if (s.last) fails.push('rest cut short: ' + s.last);
        if (Math.abs(s.clock - before.clock - want) > .3) fails.push('slept ' + (s.clock - before.clock).toFixed(2) + ' h, not ' + want);
        if (want >= 8) { const hr = s.clock % 24; console.log('  woke on day', s.day, 'at', hr.toFixed(2) + ' h (went to bed day ' + before.day + ' at ' + (before.clock % 24).toFixed(2) + ' h)');
          if (s.day <= before.day || hr < 3 || hr > 11) fails.push('did not wake on the next morning (day ' + s.day + ', ' + hr.toFixed(2) + ' h)'); }
        await page.waitForTimeout(2500); const after = await look(); console.log('  then', JSON.stringify(after));
        if (!/A story panel/.test(after.text)) fails.push('the story panel that arrived during the sleep panel was lost'); else { await press(0); await page.waitForTimeout(800); } } }
    if (!woke && s.phase === 'running') { fails.push('still resting after ' + (process.env.WAIT || 1200) + ' s: ' + JSON.stringify(s)); console.log('  still resting'); await press(1); await page.waitForTimeout(1500); }
    s = await look(); if (s.panel || s.inMenu) { await press(1); await page.waitForTimeout(800); }
  }
  const fin = await page.evaluate(() => { let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) { } return log.map(e => e.m + ' @ ' + e.w).slice(-5); });
  console.log(fails.length ? 'FAIL' : 'PASS', JSON.stringify(fails), errors.slice(0, 5), fin);
  await browser.close(); server.close(); process.exit(fails.length || errors.length ? 1 : 0);
});
