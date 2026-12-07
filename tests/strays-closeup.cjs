/* Close-ups of Jessie's four strays in held poses, drawn with the fur shader. SHOTS=dir node tests/strays-closeup.cjs "Empty Sandbox" */
const path = require('path');
process.env.START_ONLY = '1';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS || '.';
  const POSES = (process.env.POSES || 'Mantecas:idle,Mantecas:sit,Mantecas:loaf:loaf,Mantecas:sprawl:sprawl,Cheto:idle,Cheto:sit,Cheto:sprawl:sprawl,Sofia:idle,Sofia:sit,Sofia:sleep:sprawl,Lolo:idle,Lolo:sit,Lolo:sleep:loaf').split(',');
  console.log('clear', JSON.stringify(await page.evaluate(() => window.__strays111.clear())));
  await page.waitForTimeout(1500);
  await page.evaluate(a => window.__wild111.aim(a), +(process.env.AIM || -.3));
  await page.waitForFunction(() => window.__strays111 && window.__strays111.list().length >= 4, null, { timeout: 30000 }).catch(() => {});
  console.log('strays', JSON.stringify(await page.evaluate(() => window.__strays111.list())));
  let i = 0;
  for (const spec of POSES) {
    const [name, st, rest] = spec.split(':');
    await page.evaluate(([n, st, rest, fwd, side]) => { window.__strays111.free(); window.__strays111.bring(n, fwd, side); return window.__strays111.pose(n, st, rest); }, [name, st, rest, +(process.env.FWD || -.5), +(process.env.SIDE || 1.1)]);
    await page.waitForTimeout(900);
    const w = await page.evaluate(n => window.__strays111.where(n), name), W = 1280, H = 720, cw = 280, ch = 200;
    const clip = w ? { x: Math.max(0, Math.min(W - cw, w[0] * W - cw / 2)), y: Math.max(0, Math.min(H - ch, w[1] * H - ch / 2)), width: cw, height: ch } : undefined;
    await page.screenshot({ path: path.join(shots, 'stray-' + (i++) + '-' + name + '-' + st + (rest ? '-' + rest : '') + '.png'), clip, timeout: 60000 }).catch(() => {});
  }
  const st = await page.evaluate(() => ({ err: window.__strays111.err(), drew: window.__strays111.drew(), list: window.__strays111.list() }));
  console.log(JSON.stringify(st), errors.slice(0, 5));
  await browser.close(); server.close(); process.exit(st.err || errors.length ? 1 : 0);
});
