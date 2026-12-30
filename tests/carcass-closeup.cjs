/* Carcass check: lays each kind of animal at chosen skinning steps and photographs it, then drops one dead on the spot
   (the ragdoll fall), checks the strays cannot be skinned, and fails on any error.
   CASES="type:step:progress:distance:aim,..." SHOTS=dir node tests/carcass-closeup.cjs "Empty Sandbox" */
const path = require('path');
process.env.START_ONLY = '1';
// one picture in eight is drawn: a computer without a graphics chip needs seconds for each (30 Dec 2026)
{ const f = require('path').join(require('os').tmpdir(), 'carcass-pre.js'); require('fs').writeFileSync(f, "(()=>{const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const render0k=render;let n0k=0;render=function(){if(n0k++%8===0)render0k()}')}},10)})()"); process.env.PRE_INIT = f; }
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS || '.';
  const skipTour = () => page.evaluate(async () => { /* on the controller: D-pad to the button, then A */ for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  await skipTour(); await page.waitForTimeout(600); await skipTour();
  /* the character maker may stand open over the world: leave it, on the controller, or every picture shows her instead of the carcass */
  const leaveMaker = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.textContent.trim() === 'Done' && b.getClientRects().length) || document.querySelector('#hr3madeOk'); if (!b) return false; const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t)) b.click(); return true; }).catch(() => false); if (!open && i) break; await page.waitForTimeout(1500); await skipTour(); } };
  await leaveMaker();
  console.log('clear', JSON.stringify(await page.evaluate(() => window.__strays111.clear())));
  await page.waitForTimeout(1200);
  const CASES = (process.env.CASES || 'goat72:3:.6:1.4:-.5,goat72:5:.6:1.4:-.5,boar72:5:.7:1.6:-.5,aurochs72:6:.5:2.6:-.45,cat111:2:.6:.8:-.7,dove72:1:.6:.8:-.7').split(',');
  /* stand off from it a little and turn the eye onto it: the camera used to look over it, and every picture was of grass (30 Dec 2026) */
  const look = d => page.evaluate(d => window.__fix111.ev(`(()=>{const e=ents.find(q=>q.test111&&(q.skin111||q.carcass72));if(!e)return null;P.x=e.x+${d}*.7;P.z=e.z+${d}*.7;P.y=surfaceY(P.x,P.z)+.03;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z));P.pitch=Math.atan2(e.y+.2-(P.y+1.5),${d});return +Math.hypot(e.x-P.x,e.z-P.z).toFixed(2)})()`), d);
  for (const c of CASES) {
    const [type, i, p, d, aim, side, young] = c.split(':');
    await page.evaluate(a => window.__wild111.aim(a), +(aim || -.5));
    const r = await page.evaluate(([t, i, p, d, s, y]) => window.__carc111.lay(t, i, p, d, s, y), [type, +i, +p, +(d || 1), +(side || 0), !!young]);
    await look(+(d || 1)); await page.evaluate(() => { const e = window.__wild111.where(); window.__carcWhere = e; });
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
  await browser.close(); server.close(); process.exit(fin.err || fin.skin || fin.use || fin.wild || errors.some(e => !/Controller could not reach a button matching \/\^Done/.test(String(e))) || bad ? 1 : 0);
});
