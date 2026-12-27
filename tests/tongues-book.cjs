// The book of tongues and the lines people say, in the built game. Run: node tests/tongues-book.cjs   (about half a minute)
// The rules of each language are tested without a browser in tests/tongues-check.cjs. This one asks the game itself: does it hold the
// same words, does Tálo wá read "come", do people say the mended lines, and does the page open without an error? Pictures: qa/tongues-book.
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright'), pad = require('./xbox-pad.cjs'), T = require('../tools/tongues/lib.cjs');
const ROOT = path.resolve(process.env.GAME || path.join(__dirname, '../game')), OUT = path.join(__dirname, '../qa/tongues-book'); fs.mkdirSync(OUT, { recursive: true });
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
let fails = 0; const ok = (v, what) => { console.log((v ? 'PASS ' : 'FAIL ') + what); if (!v) fails++; };
const kill = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 240000);
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const B = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  const ctx = await B.newContext({ viewport: { width: 430, height: 900 }, deviceScaleFactor: 2, serviceWorkers: 'block' }); await pad.install(ctx);
  await ctx.addInitScript(() => { window.__HH_TEST = 1; if (!localStorage.getItem('hh_settings')) localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, dist: 0, quality: 0, reduce: true, volume: 0 })); });
  const page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { timeout: 120000 });
  await page.waitForFunction(() => !document.getElementById('boot110') && document.querySelector('#screen button') && window.__fix111 && window.LANG11, null, { timeout: 120000 });
  const ev = s => page.evaluate(s => __fix111.ev(s), s);
  ok(await ev(`(LANG11.extra.talo.find(x=>x[0]==='wá')||[])[1]`) === 'come', 'Tálo wá reads “come” in the game’s book');
  ok(!/comecall/.test(await ev(`JSON.stringify(LANG11)`)), 'no run-together word is left');
  const said = {}; for (const s of T.said) if (s.where === 'everyday') (said[s.tongue] = said[s.tongue] || {})[s.en] = s.say;
  for (const [t, en] of [['hiromb', 'Is there bread at the hearth yet?'], ['hiromb', 'Something on your mind?'], ['nasi', 'God keep you.'], ['saro', 'A good day, if the wind holds.']]) { const v = await ev(`HH.heard13.topLine(${JSON.stringify(t)},${JSON.stringify(en)})`); ok(v === said[t][en], T.NAME[t] + ' says “' + v + '” for “' + en + '”'); }
  ok(await ev('LANG11 && typeof LANG11') === 'object' && await ev('HH.words16.err') === null, 'the new words are in');
  for (const t of ['saro', 'talo', 'hiromb', 'bigbaka', 'nasi']) { const h = await ev(`HH.tongues11.state.page(${JSON.stringify(t)})`), W = T.words(t).filter(w => w.from === 'game' || w.from === 'approved'), miss = W.filter(w => !h.includes('<b>' + w.word + '</b>')).map(w => w.word); ok(W.length && !miss.length, T.NAME[t] + ': all ' + W.length + ' of the game’s own and the approved words stand on its page' + (miss.length ? '; not there: ' + miss.join(', ') : '')); }
  /* the page a player reads, opened from the list on the pad */
  await ev('HH.tongues11.l11Story();0'); await page.waitForTimeout(500);
  ok(await pad.choose(page, '^Tálo'), 'the pad opens the Tálo page'); await page.waitForTimeout(600);
  await page.evaluate(() => { const b = [...document.querySelectorAll('b')].filter(b => b.textContent === 'wá' && b.getClientRects().length).pop(); if (b) b.scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'talo.png'), timeout: 60000 });
  await page.evaluate(() => { const b = [...document.querySelectorAll('b')].filter(b => b.textContent === 'íkégbègbìlé' && b.getClientRects().length).pop(); if (b) b.scrollIntoView({ block: 'center' }); }); await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'talo-new.png'), timeout: 60000 });
  ok(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.join(' | ') : ''));
  clearTimeout(kill); await B.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.stack); process.exit(1); });
