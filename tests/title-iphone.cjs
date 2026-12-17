/* Title on an iPhone: the way Jessie plays, from the Home Screen app.
   iPhone 13 landscape (844x390, touch, mobile), the live title world ON (the default), the service worker ON.
   1. First visit: the offline copy installs. Then a second launch runs under it, as the Home Screen app does.
   2. A deploy lands (the server's sw.js gets a new build tag) while the title is up, and the new worker
      installs and takes over in the background while the player taps The Story.
   3. Checks: the menu offers The Story and no old Dark Path / First Light buttons; the title camera never sits
      inside a tree (the dragon tree filled the screen in Jessie's IMG_2659); tapping The Story reaches the opening
      (#secondKnock), Skip goes on, and the game ends up running, not back on the title.
   Shots in qa/title-iphone/. Run:  node tests/title-iphone.cjs   (FULL=0 for the headless shell) */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium, devices } = require('playwright');
const ROOT = path.join(__dirname, '..', 'game'), QA = path.join(__dirname, '..', 'qa', 'title-iphone');
fs.mkdirSync(QA, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.css': 'text/css', '.bin': 'application/octet-stream' };
let deployed = '';   /* set to a suffix: the server now hands out a "newer" sw.js, as after a Pages deploy */
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p)); if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end(); }
    if (p === '/sw.js' && process.env.SWFILE) data = fs.readFileSync(process.env.SWFILE);   /* SWFILE: serve another sw.js (the old one, to show the bug) */
    if (deployed && p === '/sw.js') data = Buffer.from(String(data).replace(/const BUILD = '([^']+)'/, (m, b) => "const BUILD = '" + b + deployed + "'"));
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); res.end(data);
  });
});
const fails = [], ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails.push(m); };
(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/index.html`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'esmaru-profile-'));
  const ip = devices['iPhone 13 landscape'];
  const ctx = await chromium.launchPersistentContext(dir, { channel: process.env.FULL === '0' ? undefined : 'chromium',
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
    viewport: ip.viewport, userAgent: ip.userAgent, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'allow' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; });
  await require('./xbox-pad.cjs').install(ctx);
  const page = ctx.pages()[0] || await ctx.newPage(), errors = [];
  /* an iPhone gives a Home Screen app little storage: QUOTA_MB (default 45) caps this origin's storage, so the old offline
     copy plus a new one do not both fit, as on Jessie's phone */
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Storage.overrideQuotaForOrigin', { origin: new URL(url).origin, quotaSize: (+process.env.QUOTA_MB || 45) * 1048576 }).catch(e => console.log('quota override failed', e.message));
  let loads = 0; page.on('load', () => { loads++; });
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  const title = async () => { await page.waitForFunction(() => !document.getElementById('boot110') && /The Story/.test(document.body.innerText), null, { timeout: 180000 }); };
  const swState = () => page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); const ks = await caches.keys();
    return { ctl: !!navigator.serviceWorker.controller, active: r && r.active && r.active.state, waiting: !!(r && r.waiting), installing: !!(r && r.installing), caches: ks.filter(k => /^esmaru-v|^hollow-hearth-v/.test(k)) }; });

  /* 1. first visit installs the offline copy; then launch again under it */
  await page.goto(url, { waitUntil: 'load', timeout: 180000 }); await title();
  for (let i = 0; i < 120; i++) { const s = await swState().catch(() => ({})); if (s.active === 'activated') break; await page.waitForTimeout(1000); }
  console.log('first visit', JSON.stringify(await swState()));
  await page.goto(url, { waitUntil: 'load', timeout: 180000 }); await title();
  const s1 = await swState(); console.log('second launch', JSON.stringify(s1));
  ok(s1.ctl, 'the second launch runs under the offline copy');
  await page.waitForTimeout(3000);
  const menu = await page.evaluate(() => [...document.querySelectorAll('#screen button')].filter(b => b.getClientRects().length).map(b => b.textContent.replace(/\s+/g, ' ').trim()));
  console.log('menu', JSON.stringify(menu));
  ok(menu.some(t => /The Story/.test(t)), 'the menu offers The Story');
  ok(!menu.some(t => /Dark Path|First Light/.test(t)), 'no old Dark Path or First Light buttons');
  const ver = await page.evaluate(() => { const e = document.getElementById('release836'); return e ? e.textContent : ''; });
  const shown = await page.evaluate(() => { const v = document.querySelector('#m94 .ttl .ver'); return v ? v.textContent : ''; });
  console.log('version line', ver, '| on the title:', shown);
  ok(/^Version \d+\.\d+\.\d+ · \d+ \w+ \d\d:\d\d$/.test(shown), 'the title shows the real build version and time');
  await page.screenshot({ path: path.join(QA, '1-title.png') });

  /* the title camera keeps clear of trees */
  let worst = 99, worstAt = null, rawWorst = 99;
  const scenes = await page.evaluate(() => { try { return window.HG.menuScene94.list(); } catch (_) { return []; } });
  console.log('title scenes', JSON.stringify(scenes));
  for (const sc of scenes) {
    await page.evaluate(n => window.HG.menuScene94.set(n), sc).catch(() => {});
    let w = 99, rw = 99;
    for (let i = 0; i < 16; i++) {
      await page.waitForTimeout(400);
      const d = await page.evaluate(() => { const e = window.__titleCam16; const eye = e && e.eye(); return eye ? { d: e.clear(), r: e.raw(), eye } : null; }).catch(() => null);
      if (!d) continue;
      if (d.d < w) w = d.d; if (d.r < rw) rw = d.r;
      if (d.d < worst) { worst = d.d; worstAt = d.eye; }
      if (i === 8) await page.screenshot({ path: path.join(QA, '2-scene-' + sc + '.png') });
    }
    if (rw < rawWorst) rawWorst = rw;
    console.log('  scene', sc, 'path came within', rw.toFixed(2), 'm of a trunk; the camera within', w.toFixed(2), 'm');
  }
  await page.evaluate(n => window.HG.menuScene94.set(n), scenes[0]).catch(() => {});
  console.log('closest the title camera came to a trunk (m):', worst.toFixed(2), JSON.stringify(worstAt), '| the path alone:', rawWorst.toFixed(2));
  ok(worstAt && worst >= 1.2,'the title camera never comes inside 1.2 m of a tree trunk');

  /* 2. a deploy lands; the new worker installs while the player taps The Story */
  deployed = '-next';
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); r && r.update(); });
  const loads0 = loads;
  await page.waitForTimeout(1500);
  const pad = require('./xbox-pad.cjs');
  await pad.choose(page, 'The Story', '#screen');
  await page.waitForSelector('#secondKnock', { state: 'attached', timeout: 60000 }).then(() => ok(true, 'The Story opens Lisuna\'s opening'), () => ok(false, 'The Story opens Lisuna\'s opening'));
  await page.screenshot({ path: path.join(QA, '3-opening.png') });
  /* let the new worker finish installing and take over while the opening is up */
  for (let i = 0; i < 60; i++) { const s = await swState().catch(() => null); if (s && s.caches.some(k => /-next$/.test(k)) && !s.installing && !s.waiting) break; await page.waitForTimeout(1000); }
  await page.waitForTimeout(3000);
  const s2 = await swState().catch(() => ({})); console.log('after the deploy', JSON.stringify(s2), 'reloads since the tap', loads - loads0);
  ok(await page.evaluate(() => !!document.getElementById('secondKnock')), 'the opening is still up: no reload threw the player back to the title');
  ok((s2.caches || []).length === 1, 'only one offline copy is kept');
  ok((s2.caches || []).length === 1 && /-next$/.test(s2.caches[0]), 'the new version installed (an old copy did not crowd it out)');
  await pad.press(page, pad.B);
  /* the Story then asks about slaves, may reload once to size the island, and lands at the canoe */
  let running = false;
  for (let i = 0; i < 150 && !running; i++) {
    await page.waitForTimeout(1500);
    running = await page.evaluate(async () => {
      const own = document.querySelector('#screen [data-own16="freed"]'); if (own) { own.click(); return false; }
      const b = document.querySelector('#hr3madeOk') || [...document.querySelectorAll('#screen button')].find(b => /^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip)/i.test(b.textContent.trim()) && b.getClientRects().length);
      if (b) { b.click(); return false; }
      const H = window.HG; return !!(H && H.running && !document.getElementById('release836'));
    }).catch(() => false);
  }
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(QA, '4-story-running.png') });
  ok(running, 'the Story is running after The Story was tapped');
  /* 4. no signal: the Home Screen app still opens from its offline copy */
  await ctx.setOffline(true);
  const offline = await page.goto(url, { waitUntil: 'load', timeout: 120000 }).then(() => title()).then(() => true, e => { console.log('offline launch:', e.message.slice(0, 120)); return false; });
  ok(offline, 'offline, the app opens to the title from its offline copy');
  if (offline) await page.screenshot({ path: path.join(QA, '5-offline-title.png') });
  await ctx.setOffline(false);
  ok(!errors.length, 'no page errors'); for (const e of errors.slice(0, 8)) console.log('    ', e);
  console.log(fails.length ? 'FAIL ' + fails.length : 'PASS');
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); server.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('FAIL crash', e && e.stack || e); process.exit(1); });
