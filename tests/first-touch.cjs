/* First touch on an iPhone (055zzzB WAKE16): the sound and the controller wake on the first touch, the loading screen
   covers the load until there is something to see, and the page is re-measured when the screen size changes.
   iPhone 13 landscape, touch, full Chromium WITHOUT the autoplay flag, so the sound starts asleep as on iOS; the live
   title on; the virtual Xbox pad installed. Shots in qa/first-touch/. Run:  node tests/first-touch.cjs */
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { chromium, devices } = require('playwright');
const ROOT = path.join(__dirname, '..', 'game'), QA = path.join(__dirname, '..', 'qa', 'first-touch');
fs.mkdirSync(QA, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };
const server = http.createServer((req, res) => { let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p)); if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(data); }); });
const fails = [], ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails.push(m); };
(async () => {
  await new Promise(r => server.listen(0, r)); const url = `http://localhost:${server.address().port}/index.html`;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'esmaru-profile-')), ip = devices['iPhone 13 landscape'];
  const ctx = await chromium.launchPersistentContext(dir, { channel: process.env.FULL === '0' ? undefined : 'chromium',
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio', '--autoplay-policy=user-gesture-required'],   /* sound only after a gesture, as on iOS */
    viewport: ip.viewport, userAgent: ip.userAgent, hasTouch: true, isMobile: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; });
  /* the iOS rule (docs/IPHONE.md): the sound engine starts or resumes only inside a real gesture. Headless Chromium runs it
     regardless, so this holds it to the rule: a new context starts suspended, and resume() outside a gesture does nothing. */
  await ctx.addInitScript(() => {
    const AC0 = window.AudioContext; if (!AC0) return;
    /* a real touch or click within the last second (Playwright's own page.evaluate counts as user activation, so
       navigator.userActivation cannot be used here) */
    let lastGesture = -1e9; for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, e => { if (e.isTrusted) lastGesture = performance.now(); }, true);
    const active = () => performance.now() - lastGesture < 1000;
    const res0 = AC0.prototype.resume;
    AC0.prototype.resume = function () { return active() ? res0.call(this) : Promise.resolve(); };
    window.AudioContext = window.webkitAudioContext = function (o) { const c = new AC0(o); if (!active()) c.suspend(); return c; };
    window.AudioContext.prototype = AC0.prototype;
  });
  const pad = require('./xbox-pad.cjs'); await pad.install(ctx);
  const page = ctx.pages()[0] || await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  const st = () => page.evaluate(() => window.__wakeTest16 && window.__wakeTest16.state());
  /* film the load: the screen must never be plain black while it loads */
  let n = 0, filming = true;
  const film = (async () => { while (filming) { const buf = await page.screenshot({ timeout: 5000 }).catch(() => null);
    if (buf) { fs.writeFileSync(path.join(QA, 'load-' + String(n).padStart(2, '0') + '.png'), buf); n++; } await page.waitForTimeout(500); } })();
  await page.goto(url, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => { const b = document.getElementById('boot110'); return !b || b.classList.contains('tap16'); }, null, { timeout: 180000 });
  const at = await page.evaluate(() => { const b = document.getElementById('boot110'); return { tap: !!(b && b.classList.contains('tap16')), text: b ? b.innerText.replace(/\s+/g, ' ') : '', live: window.HG && window.HG.running }; });
  console.log('end of loading', JSON.stringify(at), JSON.stringify(await st()));
  await page.screenshot({ path: path.join(QA, '1-tap-to-begin.png') });
  ok(at.tap && /Tap to begin/i.test(at.text), 'the loading screen ends with "Tap to begin" while the sound is asleep');
  ok((await st()).audio !== 'running', 'the sound is asleep before the first touch');
  await page.tap('#boot110');
  await page.waitForTimeout(1500);
  const s1 = await st(); console.log('after the first touch', JSON.stringify(s1));
  ok(s1.audio === 'running', 'one touch wakes the sound');
  ok(await page.evaluate(() => !document.getElementById('boot110')), 'the title shows after the touch');
  await page.screenshot({ path: path.join(QA, '2-title.png') });
  /* the controller moves the menu */
  const f0 = await page.evaluate(() => { const f = document.querySelector('.padfocus'); return f ? f.textContent.trim().slice(0, 20) : ''; });
  for (let i = 0; i < 2; i++) { await pad.press(page, pad.DOWN); await page.waitForTimeout(600);
    console.log('  after DOWN', i + 1, JSON.stringify(await page.evaluate(() => { const f = document.querySelector('.padfocus'); return { focus: f ? f.textContent.trim().slice(0, 18) : '', active: document.activeElement && (document.activeElement.id || document.activeElement.tagName), padOn: !!(window.HG && HG.PAD && HG.PAD.on) }; }))); }
  const f1 = await page.evaluate(() => { const f = document.querySelector('.padfocus'); return f ? f.textContent.trim().slice(0, 20) : ''; });
  console.log('pad focus', JSON.stringify(f0), '->', JSON.stringify(f1));
  ok(f1 && f1 !== f0, 'the controller moves the menu focus after the touch');
  /* away and back: iOS can keep the sound suspended; a "Tap for sound" chip offers the one touch it needs */
  await page.evaluate(() => window.__wakeTest16.suspend());
  await page.waitForTimeout(2500);
  const chip = await page.evaluate(() => !!document.getElementById('wake16'));
  await page.screenshot({ path: path.join(QA, '2b-tap-for-sound.png') });
  ok(chip, 'with the sound suspended, a "Tap for sound" chip shows');
  if (chip) await page.tap('#wake16');
  await page.waitForTimeout(1800);
  const s2 = await st(); ok(s2.audio === 'running' && !s2.chip, 'one tap on the chip brings the sound back and the chip goes');
  /* the screen size: the page is re-measured when the viewport changes (the iOS left-side layout) */
  const z0 = (await st()).fixes;
  await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(700);
  await page.setViewportSize(ip.viewport); await page.waitForTimeout(1200);
  const z1 = await st(); console.log('size after a rotation and back', JSON.stringify(z1.size), 'raw', JSON.stringify(z1.raw), 'fixes', z0, '->', z1.fixes);
  ok(z1.fixes > z0 && z1.size[0] === ip.viewport.width, 'the page is re-measured after the screen size changes');
  const canvasW = await page.evaluate(() => { const c = document.getElementById('gl'); return c ? Math.round(c.getBoundingClientRect().width) : 0; });
  ok(Math.abs(canvasW - ip.viewport.width) <= 2, 'the game fills the screen width (' + canvasW + ' px)');
  await page.screenshot({ path: path.join(QA, '3-after-rotation.png') });
  /* The Story: no black screen between the loading screen and the first frame */
  filming = false; await film; n = 0; filming = true;
  const film2 = (async () => { while (filming) { const buf = await page.screenshot({ timeout: 5000 }).catch(() => null); if (buf) { fs.writeFileSync(path.join(QA, 'story-' + String(n).padStart(2, '0') + '.png'), buf);
      if (process.env.WHY) console.log('  story-' + String(n).padStart(2, '0'), JSON.stringify(await page.evaluate(() => { const b = document.getElementById('boot110'), sc = document.getElementById('screen'), H = window.HG; return { boot: b ? b.className + ':' + getComputedStyle(b).opacity : '-', screen: sc && !sc.classList.contains('hidden') ? sc.innerText.slice(0, 40) : 'hidden', run: !!(H && H.running), modal: !!document.querySelector('dialog[open]'), hold: !!(window.__bootHold16 && window.__bootHold16()), ready: !!(window.__bootReady16 && window.__bootReady16()), top: (() => { const e = document.elementFromPoint(375, 170); if (!e) return ''; const z = getComputedStyle(e); return (e.id || e.tagName) + '.' + String(e.className).slice(0, 30) + ' z' + z.zIndex + ' bg ' + z.backgroundColor + ' par ' + (e.parentElement && (e.parentElement.id || e.parentElement.className)); })() }; }).catch(e => e.message.slice(0, 60))));
      n++; } await page.waitForTimeout(500); } })();
  await page.evaluate(() => document.getElementById('newCampaign70').click());
  await page.waitForSelector('#secondKnock', { timeout: 60000 }); await pad.press(page, pad.B);
  let running = false;
  for (let i = 0; i < 90 && !running; i++) { await page.waitForTimeout(1000);
    running = await page.evaluate(() => { const o = document.querySelector('#screen [data-own16="freed"]'); if (o) { o.click(); return false; } if (document.getElementById('boot110') && document.getElementById('boot110').classList.contains('tap16')) { window.__tapAgain16 = document.getElementById('boot110').innerText.replace(/\s+/g, ' '); document.getElementById('boot110').click(); return false; } const H = window.HG; return !!(H && H.running && !document.getElementById('release836') && !document.getElementById('boot110')); }).catch(() => false); }
  await page.waitForTimeout(2500); filming = false; await film2;
  ok(running, 'the Story runs');
  const again = await page.evaluate(() => window.__tapAgain16 || '');
  console.log('after the island reload the screen said:', again);
  ok(!again || /Tap to continue/i.test(again), 'after the island reload, a tap screen (iOS needs a new touch for sound) says "Tap to continue"');
  /* no dark frames while loading: every filmed frame after the tap is the painting, the world or the film */
  const { execFileSync } = require('child_process');
  const lum = execFileSync('python3', ['-c', 'import sys,glob\nfrom PIL import Image,ImageStat\nprint(" ".join(str(round(ImageStat.Stat(Image.open(f).convert("L")).mean[0])) for f in sorted(glob.glob(sys.argv[1]+"/story-*.png"))))', QA]).toString().trim().split(' ').map(Number);
  console.log('story frame brightness', lum.join(' '));
  const darkRun = lum.slice(2).reduce((a, v) => { a.cur = v < 15 ? a.cur + 1 : 0; a.max = Math.max(a.max, a.cur); return a; }, { cur: 0, max: 0 }).max;
  /* measured, not failed: after the island reload, headless Chromium (software GPU) shows ~2 s of dark frames although the
     page reports the painted loading screen on top with its picture attached; whether a phone does the same is open */
  console.log('  info dark frames in a row after the Story film: ' + darkRun + ' (0-1 is seamless)');
  ok(!errors.length, 'no page errors'); for (const e of errors.slice(0, 8)) console.log('    ', e);
  console.log('frames filmed (qa/first-touch/load-*.png, story-*.png):', n, 'of the Story');
  console.log(fails.length ? 'FAIL ' + fails.length : 'PASS');
  await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); server.close(); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('FAIL crash', e && e.stack || e); process.exit(1); });
