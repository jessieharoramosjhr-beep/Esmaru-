/* One running game standing in Lisuna's act, driven by scripts sent to a local port (like ../live.cjs, for her missions).
   ROOT, PORT, LEG, SEED, W, H, Q (quality), DIST, REDUCE. The page's clock is held by tests/step-clock.js when a script asks. */
const ROOT = process.env.ROOT || process.cwd(), PORT = +process.env.PORT || 7811, path = require('path'), fs = require('fs'), http = require('http');
const { chromium } = require('playwright'), pad = require(path.join(ROOT, 'tests/xbox-pad.cjs'));
const root = path.join(ROOT, 'game'), T0 = Date.now(), say = (...a) => console.log(((Date.now() - T0) / 1000 | 0) + 's', ...a);
const MIME = { '.js': 'text/javascript', '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.setHeader('Content-Type', MIME[path.extname(f)] || 'application/octet-stream'); r.end(b); }); });
const B0 = { bread: false, told: false, knocked: false, noise: 0, warning: '' }, N1 = { ...B0, knocked: true, noise: 1, warning: 'silent' };
const DAY = { told: false, bread: false, knocked: true, noise: 1, warning: 'silent', lamp: 'dark', trust: false, cord: 'wrist', post: 'guard', listen: 'heard', sawCloth: true };
const KEPT = { ...DAY, foldKnock: true, fold: 'kept' }, TOLD = { ...DAY, foldKnock: false, fold: 'told', account: 'seen' };
const MEET = { told: false, bread: false, knocked: false, noise: 1, warning: 'silent', lamp: 'dark', trust: false, cord: 'wrist', post: 'guard' };
const STORY = { supperReply16: B0, lamp: N1, home: { ...N1, lamp: 'shielded' }, weaver: { ...N1, lamp: 'dark', trust: false }, ridge: { ...N1, lamp: 'dark', trust: false, cord: 'wrist' }, search: DAY,
  dara: { ...DAY, foldKnock: false, fold: 'told' }, escort: KEPT, longway: KEPT, rescue: KEPT, treeline: TOLD, homeward: MEET, escape: MEET, flight: MEET };
(async () => {
  await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  const CH = process.env.CHROME ? { executablePath: process.env.CHROME } : process.env.FULL !== '0' ? { channel: 'chromium' } : {};
  const browser = await chromium.launch({ ...CH, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: +process.env.W || 1024, height: +process.env.H || 576 }, serviceWorkers: 'block', ...(process.env.TOUCH ? { hasTouch: true, isMobile: true } : {}) });
  await pad.install(ctx); await ctx.addInitScript({ path: path.join(ROOT, 'tests/step-clock.js') });
  await ctx.addInitScript(v => { window.__seed = v; }, Number(process.env.SEED || 905357006));
  await ctx.addInitScript(o => { window.__HH_TEST = 1; window.__shotsOn16 = 1; if (!localStorage.getItem('hh_settings')) localStorage.setItem('hh_settings', JSON.stringify(o));
    const id = setInterval(() => { if (!window.__fix111) return; clearInterval(id); window.__fix111.ev(`const play00=HH.firstNight.play;HH.firstNight.play=function(){return window.__chap=play00.apply(this,arguments)};
      const render00=render;render=function(){if(!window.__lite)return render00.apply(this,arguments);
        try{c117Begin();const c=cinematicFrame69();if(c){camEx=c.x;camEy=c.y;camEz=c.z;const asp=cv.width/cv.height;persp(mProj,camFovY(asp)*(C117.depth&&C117.stage?.lens16||1),asp,.08,300);viewM(mView,c.x,c.y,c.z,c.yaw,c.pitch);mmul(mVP,mProj,mView);frusUpdate(mVP)}}catch(e){window.__liteErr=String(e&&e.stack||e)}finally{c117End()}}`); }, 10);
  }, { menuWorld94: false, dist: +(process.env.DIST || 1), quality: +(process.env.Q || 1), reduce: !!+process.env.REDUCE, shots16: 'on', captions: true, volume: .5, ...(process.env.SETTINGS ? JSON.parse(process.env.SETTINGS) : {}) });
  const page = await ctx.newPage(), errors = [];
  await (await ctx.newCDPSession(page)).send('Input.setIgnoreInputEvents', { ignore: true });   // the test browser's own made-up mouse moves fill the memory while a slow frame is drawn (tests/story-start.cjs)
  page.on('pageerror', e => { say('pageerror', e.message); errors.push(e.message); });
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) { say('console', m.text()); errors.push(m.text()); } });
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 600); } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html');
  await page.waitForFunction(() => !document.querySelector('#boot110') && document.querySelector('#newCampaign70')?.innerText.includes('The Story'), null, { timeout: 240000 }); say('title');
  await pad.choose(page, 'The Story', '#screen'); await page.waitForSelector('#secondKnock'); await pad.press(page, pad.A, 95); await page.waitForSelector('#screen [data-own16]', { timeout: 60000 });
  const leg = process.env.LEG || 'lamp'; await G(`HH.firstNight.stage(${JSON.stringify({ pending: true, leg, story: STORY[leg] })})`);
  await pad.choose(page, '^No', '#screen'); await page.waitForSelector('#lisunaNight', { state: 'attached', timeout: 240000 }); say('act open');
  await page.waitForFunction(() => window.__fix111.ev('HH.islandNight.active'), null, { timeout: 120000 });
  const step = (n, code, hz) => page.evaluate(([n, c, h]) => window.__step(n, h || 60, c), [n, code, hz]);
  const axis = (a, v) => page.evaluate(([a, v]) => window.__padAxis(a, v), [a, v]), down = (b, on) => page.evaluate(([b, o]) => window.__padDown(b, o), [b, on]);
  /* another mission in the same running island: close her act and open it again at that checkpoint */
  const restage = async (id, story) => { const r = await G(`(()=>{const c=window.__chap;try{c&&c.exit()}catch(e){}document.getElementById('secondKnock')?.remove();lisunaOpening.poll=null;HH.shore18.nightSave(${JSON.stringify({ leg: id, story: story || STORY[id] })});lisunaOpening(()=>{},true);return HH.shore18.state().lisuna.leg})()`); return r; };
  /* one real picture: draw this frame for real, then take the canvas */
  const pic = async (o = {}) => { await page.evaluate(() => { window.__lite = 0; window.__blind(false); window.__step(1, 60); window.__blind(true); }); return (await page.screenshot({ type: 'jpeg', quality: o.q || 82, timeout: 120000 })); };
  const store = {}; const AF = Object.getPrototypeOf(async function () {}).constructor;
  http.createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', async () => { const out = [], log = (...a) => out.push(a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' ')), t = Date.now(), e0 = errors.length;
    try { const v = await new AF('page', 'G', 'J', 'step', 'axis', 'down', 'log', 'store', 'errors', 'fs', 'path', 'pad', 'restage', 'pic', 'STORY', 'browser', 'ctx', b)(page, G, J, step, axis, down, log, store, errors, fs, path, pad, restage, pic, STORY, browser, ctx); if (v !== undefined) log(v); } catch (e) { log('THROW ' + (e.stack || e.message).slice(0, 1200)); }
    for (const e of errors.slice(e0)) out.push('PAGE ERROR ' + String(e).slice(0, 400)); out.push('(' + ((Date.now() - t) / 1000).toFixed(1) + ' s, page errors ' + errors.length + ')'); r.end(out.join('\n') + '\n'); }); }).listen(PORT, () => console.log('READY on ' + PORT + ' after ' + ((Date.now() - T0) / 1000 | 0) + ' s'));
  process.on('SIGTERM', async () => { await browser.close().catch(() => {}); process.exit(0); });
})().catch(e => { console.log('FAILED ' + (e.stack || e)); process.exit(1); });
