/* Skinning check: lays a rabbit carcass at each step of the job and photographs it, then skins one for real with the
   player kneeling over it, and fails on any error.  SHOTS=dir node tests/skinning-closeup.cjs "Empty Sandbox" */
const path = require('path');
process.env.START_ONLY = '1';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS || '.', W = 1280, H = 720, out = [];
  const skipTour = () => page.evaluate(() => { for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$/.test(b.textContent.trim()) && b.getClientRects().length) b.click(); }).catch(() => {});
  await skipTour(); await page.waitForTimeout(600); await skipTour();
  console.log('clear', JSON.stringify(await page.evaluate(() => window.__strays111.clear())));
  await page.waitForTimeout(1500);
  const STEPS = (process.env.STEPS || '0:0,0:.6,2:.8,3:.35,3:.8,4:.9,5:.6').split(',');
  for (const s of STEPS) {
    const [i, p] = s.split(':').map(Number);
    await page.evaluate(a => window.__wild111.aim(a), +(process.env.AIM || -.8));
    out.push(await page.evaluate(([i, p]) => window.__skin111.lay(i, p, .7, 0), [i, p]));
    await page.waitForTimeout(900);
    const w = await page.evaluate(() => window.__wild111.where()), cw = 240, ch = 170;
    const clip = w ? { x: Math.max(0, Math.min(W - cw, w[0] * W - cw / 2)), y: Math.max(0, Math.min(H - ch, w[1] * H - ch / 2)), width: cw, height: ch } : undefined;
    await page.screenshot({ path: path.join(shots, 'skin-' + s.replace(/[:.]/g, '_') + '.png'), clip, timeout: 60000 }).catch(() => {});
  }
  console.log('laid', JSON.stringify(out));
  /* the real job: a fresh carcass in front of the player, skinned start to finish */
  await page.evaluate(() => { window.__wild111.aim(-.25); window.__skin111.lay(0, 0, .7, 0); });
  await page.waitForTimeout(300);
  console.log('start', await page.evaluate(() => window.__skin111.start()));
  const inv0 = await page.evaluate(() => [window.__pets111 ? 1 : 0]);
  for (let k = 0; k < 12; k++) {
    await page.waitForTimeout(2500); await skipTour();
    const st = await page.evaluate(() => window.__skin111.state());
    console.log('t+' + (k + 1) * 2.5, JSON.stringify(st));
    if (k === 1 || k === 4) await page.screenshot({ path: path.join(shots, 'skin-player-' + k + '.png'), timeout: 60000 }).catch(() => {});
    if (!st) break;
  }
  const fin = await page.evaluate(() => ({ err: window.__skin111.err(), wild: window.__wild111.state().err }));
  console.log(JSON.stringify(fin), errors.slice(0, 5));
  await browser.close(); server.close(); process.exit(fin.err || fin.wild || errors.length ? 1 : 0);
});
