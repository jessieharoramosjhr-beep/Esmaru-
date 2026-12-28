/* From the title to her first steps, as a player does it: The Story, the film skipped, the supper skipped with Y held, Ralena's memory, the three pages at the mat, and out into
   the dark after Aulinai. Nothing in the game is told that this is a test (the other tests start a scene in the middle, with __HH_TEST on, and so none of them saw this):
   Jessie, 28 Dec 2026: "when I start playing it won't let move I think it has to do with cinematic camera, also lisunas head won't show above her shoulders".
   What it was: the lens of the last page at the mat (055zzzzzzl) was never let go, so she ran off and the picture stayed at the table; and the supper draws her without a head,
   for her own eyes, while that lens looks at her from outside.
     - on every page at the mat the lens stands off her and she is whole
     - when the walk begins the lens is hers: at her eyes, or one of the walk's own shots; and with the stick held forward she gets somewhere
     - in no picture at all is she without a head while the lens is further from her than she is long
   node tests/first-steps.cjs   Pictures: qa/first-steps. Look at them. TOUCH=1: an iPhone 13 on its side, and she is walked by touch.
   CLEAN=1: the same with Clean view on, as it was on Jessie's phone that day (two thumbs landing together had switched it on, and the game remembers it). It hid the whole
   dialog her days are played in: no captions, no answers, no pause button, the settlers' crate where the dark sheet should have been, and no touch reached the game.
   Pictures: qa/clean-view. */
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { chromium, devices } = require('playwright'), pad = require('./xbox-pad.cjs');
const root = path.resolve('game'), OUT = path.resolve(process.env.OUT || (process.env.CLEAN ? 'qa/clean-view' : 'qa/first-steps')); fs.mkdirSync(OUT, { recursive: true });
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4' };
const server = http.createServer((q, r) => { const f = path.resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); }
    /* the one window into the game opens for this test without the flag that changes how the game behaves */
    if (path.basename(f) === 'hollow-hearth.js') b = Buffer.from(b.toString().replace(/window\.__HH_TEST(\)window\.__fix111=)/g, 'window.__LOOK$1'));
    r.setHeader('Content-Type', TYPE[path.extname(f)] || (/m4a$/.test(f) ? 'audio/mp4' : /mp3$/.test(f) ? 'audio/mpeg' : 'application/octet-stream')); const m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''); if (m) { const a = +m[1], z = m[2] ? Math.min(+m[2], b.length - 1) : b.length - 1; r.writeHead(206, { 'Content-Range': `bytes ${a}-${z}/${b.length}`, 'Content-Length': z - a + 1 }); return r.end(b.subarray(a, z + 1)); } r.end(b); }); });
let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
const kill = setTimeout(() => { console.log('FAIL out of time'); process.exit(2); }, (+process.env.LIMIT || 1300) * 1000);
(async () => {
  await new Promise(k => server.listen(0, '127.0.0.1', k));
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const ctx = await browser.newContext(process.env.TOUCH ? { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1, serviceWorkers: 'block' } : { viewport: { width: 844, height: 390 }, serviceWorkers: 'block' }); await pad.install(ctx);
    if (process.env.ISLAND_SEED) await ctx.addInitScript(v => { window.__seed = v; }, Number(process.env.ISLAND_SEED));
    if (process.env.CLEAN) await ctx.addInitScript(() => { if (!localStorage.getItem('hh_settings')) localStorage.setItem('hh_settings', JSON.stringify({ clean118: true })); });
    /* painted when asked for (software drawing), and free once she walks; every picture that is drawn is looked at */
    await ctx.addInitScript(() => { window.__LOOK = 1; const id = setInterval(() => { if (!window.__fix111) return; clearInterval(id); __fix111.ev(`{const r0=render;render=function(){if(window.__free||window.__paint){window.__paint=false;r0()}};
      const d0=c117DrawActors;globalThis.LOOKS16={n:0,none:[],last:null};c117DrawActors=function(){try{const a=C117.cast.find(c=>c.who==='Lisuna');if(a){const L=LOOKS16,d=Math.hypot(camEx-a.x,camEz-a.z);L.n++;L.last=[+d.toFixed(2),!!a.eyes16];if(a.eyes16&&d>1.6&&L.none.length<9)L.none.push([+d.toFixed(1),a.pose||'on her feet',HH.acted16.page.slice(0,40)])}}catch(e){LOOKS16.err=String(e)}return d0.apply(this,arguments)}}`); }, 10); });
    const page = await ctx.newPage(), errors = []; page.on('pageerror', e => { console.log('page error', e.message); errors.push(e.message); });
    const G = s => page.evaluate(s => __fix111.ev(s), s), J = async s => JSON.parse(await G('JSON.stringify(' + s + ')') ?? 'null'), press = (b, ms = 110) => pad.press(page, b, ms), wait = ms => page.waitForTimeout(ms);
    const paint = async () => { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 90000 }); };
    const shot = async (n, k = 2) => { for (let i = 0; i < k; i++) await paint(); await page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 84, timeout: 120000 }); console.log('     picture', n); };
    const words = () => page.evaluate(() => { const v = s => { const e = document.querySelector(s); return e && e.getClientRects().length ? e.innerText.replace(/\s+/g, ' ') : ''; }; return { foot: document.body.classList.contains('pursuit16'), t: v('dialog[open]') }; });
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html');
    await page.waitForFunction(() => !document.querySelector('#boot110') && document.querySelector('#newCampaign70')?.innerText.includes('The Story'), null, { timeout: 200000 });
    await pad.choose(page, 'The Story', '#screen'); await page.waitForSelector('#secondKnock'); await press(pad.A); await page.waitForSelector('#screen [data-own16]'); await pad.choose(page, '^No', '#screen');
    await page.waitForFunction(() => /Skip supper/.test(document.querySelector('dialog[open]')?.innerText || ''), null, { timeout: 200000 }); ok(true, 'the supper, from the title');
    const seen = q => page.evaluate(q => { const e = document.querySelector(q); return !!e && e.checkVisibility({ visibilityProperty: true, opacityProperty: true }); }, q), clean = () => J('({on:document.body.classList.contains("clean118"),want:!!S.clean118,note:CLEAN118.note&&CLEAN118.note.checkVisibility({visibilityProperty:true})?CLEAN118.note.textContent:""})');
    if (process.env.CLEAN) { const c = await clean(); ok(c.on, 'Clean view is on'); ok(!await page.$('#arriving16') || await seen('#arriving16'), 'the dark sheet is there while the place is built'); if (process.env.TOUCH) ok(await seen('#pause16btn'), 'the pause button is there');   /* a controller has Menu */ ok(/Clean view/.test(c.note), 'and she is told how to leave it: ' + c.note); }
    for (let i = 0; i < 40 && await page.$('#arriving16'); i++) { await paint(); await wait(600); } await shot('1-supper');
    let y = false, off = false, pages = 0, foot = false; const PAGES = [[/Give Mother the other half/, '2-bread'], [/Pass the bowl/, '3-side-by-side'], [/Keep the lamp lit/, '4-two-knocks']], hold = async v => { if (v !== y) { y = v; await page.evaluate(v => __padDown(3, v), v); } };
    for (const t0 = Date.now(); Date.now() - t0 < 260000;) {
      const s = await words(); if (s.foot) { foot = true; break; } if (/Skip memory/.test(s.t) && !off) { off = true; await hold(false); await wait(300); } await hold(/Hold Y/.test(s.t));
      const p = PAGES[pages]; if (p && p[0].test(s.t)) { await shot(p[1], 3); const [d, none] = (await J('LOOKS16')).last; ok(d > .7 && !none, `${p[1]}: the lens stands ${d} m from her and she is whole`); pages++; await press(pad.A); }
      else if (/Say nothing/.test(s.t)) await press(pad.B); await wait(300);
    }
    await hold(false); ok(pages === 3, 'three pages at the mat (' + pages + ')'); ok(foot, 'she gets up and goes after Aulinai');
    /* she stands up, and sees Aulinai between the trees: about seven seconds of the story, then the stick is hers. With a second browser on the machine that is 150 pictures at one a second: two minutes were too few, live version or not (28 Dec) */
    const cdp = process.env.TOUCH ? await ctx.newCDPSession(page) : null, touch = (type, ...p) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: p.map(([x, y], id) => ({ x, y, id })) });
    if (cdp) { ok(await page.evaluate(() => !!document.elementFromPoint(200, 260)?.closest('dialog')), 'a finger on the picture reaches her walk'); await touch('touchStart', [200, 260]); await touch('touchMove', [200, 236]); await touch('touchMove', [200, 170]); }
    await page.evaluate(touching => { window.__free = true; if (!touching) __padAxis(1, -1); }, !!cdp); const at = () => J("({x:P.x,z:P.z,reveal:HH.islandNight.trace?.()?.reveal??null,d:LOOKS16.last,shot:HH.shots16.live,lens:HH.acted16.lens,look:Math.hypot(camEx-P.x,camEz-P.z)})");
    let a = await at(), far = 0, n = 0, left = 0, worst = 0; const x0 = a.x, z0 = a.z; await page.screenshot({ path: path.join(OUT, '5-up.jpg'), type: 'jpeg', quality: 84 });
    for (const t0 = Date.now(); Date.now() - t0 < 420000 && far < 14;) { await wait(400); a = await at(); far = Math.max(far, Math.hypot(a.x - x0, a.z - z0)); if (far < .5) continue; n++; if (!a.shot) { worst = Math.max(worst, a.look); if (a.look > .8) left++; } }
    await page.screenshot({ path: path.join(OUT, '6-in-the-dark.jpg'), type: 'jpeg', quality: 84 });
    ok(far >= 14, `the stick held forward takes her somewhere (${far.toFixed(1)} m)`); ok(n > 2 && !left, `and the picture goes with her: ${n} looks, at most ${worst.toFixed(2)} m from her eyes, left behind ${left} times`); ok(!a.lens, 'the lens of the page at the mat has let go');
    await page.evaluate(() => { window.__free = false; }); await wait(1500);   /* a picture takes longer than a tap here */
    if (cdp) { await touch('touchEnd'); const was = (await clean()).want, tap = async (...p) => { await touch('touchStart', ...p); await touch('touchEnd'); await wait(500); return (await clean()).want; };
      ok(await tap([110, 280], [700, 280]) === was, 'two thumbs landing together leave the display as it is'); ok(await tap([400, 200], [470, 190]) === !was, 'two fingers of one hand change it'); await tap([400, 200], [470, 190]); }
    else if (process.env.CLEAN) { const was = (await clean()).want, shots = await J('S.shots16??null'); await press(8, 1100); await wait(500); ok((await clean()).want === !was, 'View held brings the display back, as she was told'); ok(await J('S.shots16??null') === shots, 'and the walk keeps its shots'); }
    const L = await J('LOOKS16'); ok(L.n > 20 && !L.none.length && !L.err, `in ${L.n} pictures of her she has a head whenever she is seen from outside ${L.none.length ? JSON.stringify(L.none) : ''}${L.err || ''}`);
    ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (e) { bad++; console.log('FAIL', e.stack); }
  finally { clearTimeout(kill); await browser.close(); server.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0); }
})();
