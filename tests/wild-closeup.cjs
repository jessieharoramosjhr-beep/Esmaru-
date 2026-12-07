/* Close-up portraits of the wild arrivals in held poses, for checking the models by eye.
   SHOTS=dir node tests/wild-closeup.cjs   (reuses the start-up of wild-arrivals.cjs through START_ONLY) */
const path = require('path');
process.env.START_ONLY = '1';
require('./wild-arrivals.cjs').then(async ({ page, browser, server }) => {
  const shots = process.env.SHOTS || '.';
  const POSES = (process.env.POSES || 'cat111:walk:.5:0:0,cat111:stalk:.3:0:2,cat111:freeze:0:0:3,cat111:pounce:0:0:0,cat111:eat:0:0:4,shiprat111:sniff:0,shiprat111:sit:0,shiprat111:walk:.3,rat72:walk:.3,rabbit:graze:0,rabbit:alert:0,rabbit:run:3').split(',');
  let i = 0;
  for (const spec of POSES) {
    const [type, mode, sp, side, coat] = spec.split(':');
    const o = { sp: +sp || 0, stride: type === 'rabbit' ? .35 : type === 'cat111' ? .42 : .14 };
    if (coat) o.coat = +coat;
    if (type === 'rabbit') { if (mode === 'run') { o.state = 'flee'; o.flag = 2; } else o.state = 'idle'; }
    await page.evaluate(p => window.__wild111.aim(p), -.8);
    const ok = await page.evaluate(([t, m, d, s, o]) => window.__wild111.closeup(t, m, d, s, o), [type, mode, type === 'cat111' ? .7 : type === 'rabbit' ? .7 : .72, +side || 0, o]);
    await page.waitForTimeout(mode === 'pounce' ? 250 : 1200);
    const w = await page.evaluate(() => window.__wild111.where()); const W = 1280, H = 720, cw = type === 'cat111' ? 300 : 220, ch = cw * .62;
    const clip = w ? { x: Math.max(0, Math.min(W - cw, w[0] * W - cw / 2)), y: Math.max(0, Math.min(H - ch, w[1] * H - ch / 2)), width: cw, height: ch } : undefined;
    await page.screenshot({ path: path.join(shots, 'close-' + (i++) + '-' + type + '-' + mode + '.png'), timeout: 60000, clip }).catch(() => {});
    console.log(spec, ok, JSON.stringify(w));
  }
  const st = await page.evaluate(() => window.__wild111.state());
  console.log('err', st.err);
  await browser.close(); server.close(); process.exit(st.err ? 1 : 0);
});
