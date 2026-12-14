/* Carcass check: lays each kind of animal at chosen skinning steps and photographs it, then drops one dead on the spot
   (the ragdoll fall), checks the strays cannot be skinned, and fails on any error.
   CASES="type:step:progress:distance:aim,..." SHOTS=dir node tests/carcass-closeup.cjs "Empty Sandbox" */
const path = require('path');
process.env.START_ONLY = '1';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS || '.';
  const skipTour = () => page.evaluate(async () => { /* on the controller: D-pad to the button, then A */ for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  await skipTour(); await page.waitForTimeout(600); await skipTour();
  console.log('clear', JSON.stringify(await page.evaluate(() => window.__strays111.clear())));
  await page.waitForTimeout(1200);
  const CASES = (process.env.CASES || 'goat72:3:.6:1.4:-.5,goat72:5:.6:1.4:-.5,boar72:5:.7:1.6:-.5,aurochs72:6:.5:2.6:-.45,cat111:2:.6:.8:-.7,dove72:1:.6:.8:-.7').split(',');
  for (const c of CASES) {
    const [type, i, p, d, aim, side, young] = c.split(':');
    await page.evaluate(a => window.__wild111.aim(a), +(aim || -.5));
    const r = await page.evaluate(([t, i, p, d, s, y]) => window.__carc111.lay(t, i, p, d, s, y), [type, +i, +p, +(d || 1), +(side || 0), !!young]);
    await page.evaluate(() => { const e = window.__wild111.where(); window.__carcWhere = e; });
    await page.waitForTimeout(1200); await skipTour();
    console.log('lay', c, r, JSON.stringify(await page.evaluate(() => window.__carc111.err())));
    await skipTour(); await page.waitForTimeout(400); await skipTour(); await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(shots, 'carc-' + c.replace(/[:.]/g, '_') + '.png'), timeout: 60000 }).catch(() => {});
  }
  if (process.env.KILL !== '0') { /* the fall: a frame early, a frame after it has settled */
    const kt = process.env.KILL || 'goat72';
    await page.evaluate(() => window.__wild111.aim(-.4));
    console.log('kill', await page.evaluate(t => window.__carc111.kill(t, .98, -1.3), kt));
    for (const ms of [250, 2500]) { await page.waitForTimeout(ms); await page.screenshot({ path: path.join(shots, 'kill-' + kt + '-' + ms + '.png'), timeout: 60000 }).catch(() => {}); }
  }
  if (process.env.SLOPE !== '0') { /* a body on steep ground slides and tumbles, then settles */
    const sl = await page.evaluate(t => window.__carc111.slope(t, .8), process.env.SLOPE || 'goat72'); console.log('slope', JSON.stringify(sl));
    if (sl) { for (const ms of [800, 6000]) { await page.waitForTimeout(ms); await skipTour(); console.log('slid', JSON.stringify(await page.evaluate(() => window.__carc111.slid()))); await page.screenshot({ path: path.join(shots, 'slope-' + ms + '.png'), timeout: 60000 }).catch(() => {}); } }
  }
  /* what a finished job gives and leaves (outside Creative, where nothing is handed out) */
  if (process.env.YIELDS !== '0') {
    const y = await page.evaluate(() => [...['goat72', 'boar72', 'aurochs72', 'cat111'].map(t => [t, window.__cuse111.finish(t)]), ['kid', window.__cuse111.finish('goat72', true)], ['cure', window.__cuse111.cure()]]);
    console.log('yields', JSON.stringify(y)); console.log('remains', JSON.stringify(await page.evaluate(() => window.__cuse111.remains())));
    if (y.some(([t, r]) => t !== 'cure' && (!r || !Object.keys(r.got).length))) errors.push('no yield');
    const cure = y.find(([t]) => t === 'cure'); if (!cure || !(cure[1].cured > 0)) errors.push('kid skin did not cure');
  }
  const strays = await page.evaluate(() => ['Lolo', 'Sofia', 'Mantecas', 'Cheto', 'Rex'].map(n => [n, window.__carc111.stray(n)]));
  console.log('strays', JSON.stringify(strays));
  const fin = await page.evaluate(() => ({ err: window.__carc111.err(), skin: window.__skin111.err(), use: window.__cuse111.err(), wild: window.__wild111.state().err }));
  const bad = strays.some(([n, s]) => (n === 'Rex') === s);
  console.log(JSON.stringify(fin), errors.slice(0, 5));
  await browser.close(); server.close(); process.exit(fin.err || fin.skin || fin.use || fin.wild || errors.length || bad ? 1 : 0);
});
