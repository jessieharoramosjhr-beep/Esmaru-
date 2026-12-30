/* Skinning check: lays a rabbit carcass at each step of the job and photographs it, then skins one for real with the
   player kneeling over it, and fails on any error.  SHOTS=dir node tests/skinning-closeup.cjs "Empty Sandbox" */
const path = require('path');
process.env.START_ONLY = '1';
// one picture in eight is drawn: a computer without a graphics chip needs seconds for each, and 25 minutes went by before the knife had moved (30 Dec 2026)
{ const f = path.join(require('os').tmpdir(), 'skinning-pre.js'); require('fs').writeFileSync(f, "(()=>{const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const render0k=render;let n0k=0;render=function(){if(n0k++%8===0)render0k()}')}},10)})()"); process.env.PRE_INIT = f; }
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS || '.', W = 1280, H = 720, out = [];
  const skipTour = () => page.evaluate(async () => { /* on the controller: D-pad to the button, then A */ for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  await skipTour(); await page.waitForTimeout(600); await skipTour();
  /* the character maker may stand open over the world: leave it, on the controller, or every picture shows her instead of the carcass */
  const leaveMaker = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Done' && b.getClientRects().length) || document.querySelector('#hr3madeOk'); if (!b) return false; const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t)) b.click(); return true; }).catch(() => false); if (!open && i) break; await page.waitForTimeout(1500); await skipTour(); } };
  await leaveMaker();
  console.log('clear', JSON.stringify(await page.evaluate(() => window.__strays111.clear())));
  await page.waitForTimeout(1500);
  /* the eye turned onto the carcass from where it is: it lies at her feet, or hangs from a branch beside her */
  const look = () => page.evaluate(() => window.__fix111.ev("(()=>{const e=ents.find(q=>q.test111&&q.skin111);if(!e)return null;const h=e.skin111.hang||e,up=e.skin111.i>=6?.95:.15,dx=h.x-camEx,dz=h.z-camEz,d=Math.hypot(dx,dz);P.yaw=Math.atan2(-dx,-dz);P.pitch=Math.max(-1.35,Math.min(.4,Math.atan2((h.y??e.y)+up-camEy,Math.max(.2,d))));return [+d.toFixed(2),+P.pitch.toFixed(2)]})()"));
  if (process.env.BIG) { /* the goat: on its back, peeled, hanging; then the player at each pose */
    const BS = (process.env.BIGSTEPS || '1:.9,3:.6,5:.6,6:.5,7:.4').split(',');
    for (const s of BS) {
      const [i, p] = s.split(':').map(Number);
      await page.evaluate(a => window.__wild111.aim(a), +(process.env.AIM || -.35));
      if (i >= 6) { console.log('tree', JSON.stringify(await page.evaluate(() => window.__skin111.nearTree()))); await page.waitForTimeout(1500); }
      const r = await page.evaluate(([i, p]) => { const ok = window.__skin111.layBig('goat72', i, p, .7); const h = i >= 6 ? window.__skin111.hangHere() : null; window.__skin111.start(); return [ok, h]; }, [i, p]);
      await page.waitForTimeout(1500); await skipTour(); await leaveMaker(); console.log('eye', JSON.stringify(await look())); await page.waitForTimeout(2500);
      console.log('big', s, JSON.stringify(r), JSON.stringify(await page.evaluate(() => window.__skin111.state())));
      await page.screenshot({ path: path.join(shots, 'goat-' + s.replace(/[:.]/g, '_') + '.png'), timeout: 60000 }).catch(() => {});
      await page.evaluate(() => window.__skin111.stop());
    }
    const fin = await page.evaluate(() => ({ err: window.__skin111.err(), wild: window.__wild111.state().err }));
    console.log(JSON.stringify(fin), errors.slice(0, 5));
    await browser.close(); server.close(); process.exit(fin.err || fin.wild || errors.some(e => !/Controller could not reach a button matching \/\^Done/.test(String(e))) ? 1 : 0);
  }
  const STEPS = (process.env.STEPS || '0:0,0:.6,2:.8,3:.35,3:.8,4:.9,5:.6').split(',');
  for (const s of STEPS) {
    const [i, p] = s.split(':').map(Number);
    await page.evaluate(a => window.__wild111.aim(a), +(process.env.AIM || -.8));
    out.push(await page.evaluate(([i, p]) => window.__skin111.lay(i, p, .7, 0), [i, p]));
    await page.waitForTimeout(300); await look(); await page.waitForTimeout(900);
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
  await browser.close(); server.close(); process.exit(fin.err || fin.wild || errors.some(e => !/Controller could not reach a button matching \/\^Done/.test(String(e))) ? 1 : 0);
});
