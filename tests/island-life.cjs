/* Island life check: a queen with kittens, two toms squaring up, a rat fight, a buck fight, the island's balance over
   ten days, a kitten taken in as a pet and a stray adopted. Fails on any error.
   SHOTS=dir node tests/island-life.cjs "Empty Sandbox"   (Empty Sandbox is Creative; use "The Heir’s Time" for the campaign) */
const path = require('path');
process.env.START_ONLY = '1';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS, skip = () => page.evaluate(async () => { /* on the controller: D-pad to the button, then A */ for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  await skip(); await page.waitForTimeout(600); await skip();
  const ev = (f, ...a) => page.evaluate(f, a).catch(e => 'ERR ' + e.message);
  console.log('clear', JSON.stringify(await ev(() => window.__strays111.clear())));
  await page.waitForTimeout(1200);
  await ev(() => window.__wild111.aim(-.45));
  console.log('family', JSON.stringify(await ev(() => window.__life111.family('cat111', 4))));
  console.log('cat fight', JSON.stringify(await ev(() => window.__life111.fight('cat111', 'cat111', 'cat', 6))));
  console.log('rat fight', JSON.stringify(await ev(() => window.__life111.fight('shiprat111', 'rat72', 'rat', 3))));
  console.log('buck fight', JSON.stringify(await ev(() => window.__life111.fight('rabbit', 'rabbit', 'rabbit', 5))));
  for (let k = 0; k < 6; k++) {
    await page.waitForTimeout(2500); await skip();
    console.log('t+' + (k + 1) * 2.5, 'fights', await ev(() => window.__life111.fights()), JSON.stringify(await ev(() => window.__wild111.near())));
    if (shots && (k === 1 || k === 4)) await page.screenshot({ path: path.join(shots, 'life-' + k + '.png'), timeout: 60000 }).catch(() => {});
  }
  console.log('sizes', JSON.stringify(await ev(() => window.__life111.sizes())));
  console.log('eco now', JSON.stringify(await ev(() => window.__life111.eco())));
  console.log('eco +10 days', JSON.stringify(await ev(() => window.__life111.day(10))));
  console.log('take in kitten', JSON.stringify(await ev(() => window.__pets111.takeIn('cat111'))));
  console.log('stray trust', JSON.stringify(await ev(() => window.__pets111.strayTrust('Lolo', 60))));
  await page.waitForTimeout(4000); await skip();
  console.log('pets', JSON.stringify(await ev(() => window.__pets111.rec())));
  const fin = await ev(() => ({ life: window.__life111.err(), pets: window.__pets111.err(), wild: window.__wild111.state().err, strays: window.__strays111.err(), skin: window.__skin111.err(), log: JSON.parse(localStorage.getItem('hh_errors') || '[]').slice(-5).map(e => e.m + ' @ ' + e.w) }));
  console.log(JSON.stringify(fin), errors.slice(0, 8));
  const bad = fin.life || fin.pets || fin.wild || fin.strays || fin.skin || errors.length;
  console.log(bad ? 'FAIL' : 'PASS');
  await browser.close(); server.close(); process.exit(bad ? 1 : 0);
});
