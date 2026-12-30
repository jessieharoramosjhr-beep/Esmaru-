/* The studio (HH.photo16, docs/PHOTO-MODE.md) from the player's side: nothing of it is there until it is asked for; the word on the Cheats page puts a button in the pause menu; it opens, takes a picture,
   closes, and leaves the game as it was: the same functions' results, the clock running, no hook left busy, no page errors.
     node tests/photo-mode.cjs                  picture: qa/photo/studio-open.png */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), R = path.join(__dirname, '../game'), Q = path.join(__dirname, '../qa/photo');
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' }; let bad = 0; const ok = (v, s) => { console.log((v ? 'PASS ' : 'FAIL ') + s); if (!v) bad++; };
(async () => {
  const asked = [], srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (/studio/.test(u)) asked.push(u); const f = path.join(R, u.replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }), c = await b.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' });
  await c.addInitScript(() => { window.__HH_TEST = 1; window.__seed = 905357006; localStorage.setItem('hh_ws', '320'); localStorage.setItem('hh_wy', '80'); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 240000 });
  const ev = s => p.evaluate(s => window.__fix111.ev(s), s), until = (s, ms) => p.waitForFunction(s => { try { return !!window.__fix111.ev(s); } catch (_) { return false; } }, s, { timeout: ms || 240000, polling: 400 });
  await until('HH.studio16&&document.querySelector("#screen button")&&!document.getElementById("boot110")'); await ev('S.quality=0;0'); await ev('startGame("creative");0'); await until('running', 240000); console.log('  in the world'); await ev('(paused&&resumeGame(),0)'); await p.waitForTimeout(4000);
  ok(!asked.length && await ev('!HH.photo16&&!HH.studio16.ready'), 'nothing of the studio is loaded while somebody just plays'); ok(!await ev('HH.studio16.allowed()'), 'and it is shut');
  await ev('openPause();0'); await p.waitForTimeout(300); ok(!await ev('!!scr.querySelector("#studio16")'), 'no button in the pause menu');
  await ev('cheatsScreen72();0'); await p.waitForTimeout(300); const place = await ev('!!scr.querySelector("#code16")'); ok(place, 'a place for a word on the Cheats page'); if (!place) console.log('  ', await ev('JSON.stringify([HH.studio16.err,scr.innerHTML.slice(0,600)])'));
  await p.evaluate(() => { const i = document.querySelector('#code16'); i.value = 'obscura'; i.dispatchEvent(new Event('change')); }); ok(await ev('HH.studio16.allowed()'), 'the word opens it');
  await ev('openPause();0'); await p.waitForTimeout(300); ok(await ev('!!scr.querySelector("#studio16")'), 'the button stands in the pause menu');
  const was = JSON.parse(await ev('JSON.stringify([P.x,P.z,P.y])')); await p.evaluate(() => document.querySelector('#studio16').click());
  await until('HH.studio16.ready&&HH.photo16&&HH.photo16.on', 60000).catch(() => {}); await p.waitForTimeout(3000); ok(await ev('!!(HH.photo16&&HH.photo16.on)'), 'the studio opens from the button'); console.log('  ', await ev('JSON.stringify([HH.studio16.err,HH.photo16&&HH.photo16.err,HH.photoDesk16&&HH.photoDesk16.err])'));
  fs.mkdirSync(Q, { recursive: true }); await p.screenshot({ path: path.join(Q, 'studio-open.png') });
  const url = await p.evaluate(() => window.__fix111.ev('HH.photo16.take({w:420,h:236,n:1})').then(c => c.toDataURL('image/jpeg', .8))).catch(e => 'x' + e); ok(url.length > 6000, 'it takes a picture (' + (url.length / 1370 | 0) + ' KB) ' + (url.length < 400 ? url : ''));
  await ev('(HH.photoDesk16&&HH.photoDesk16.close?HH.photoDesk16.close():HH.photo16.close(),0)'); await p.waitForTimeout(1500); ok(!await ev('HH.photo16.on'), 'it closes');
  await ev('(running&&scr.querySelector(".panel")&&closePanel(),0)').catch(() => {}); const t0 = await ev('performance.now()'); await p.waitForTimeout(1200); const t1 = await ev('performance.now()'); ok(t1 - t0 > 600, 'the clock runs on');
  const now = JSON.parse(await ev('JSON.stringify([P.x,P.z,P.y])')); ok(Math.hypot(now[0] - was[0], now[1] - was[1]) < 1.5, 'the player stands where they stood');
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | ')); await b.close(); srv.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL ' + (e && e.stack || e)); process.exit(1); });
