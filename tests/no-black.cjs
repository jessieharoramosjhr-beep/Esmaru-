/* The last picture of the walk home stands over the change to the played scene (HH.walkHome16, melt in 055zzzzzzzo). It must never be a black one: Jessie, 29 Dec 2026: "I should not see any black screens."
   On that day a third of a second of black was seen in one recording out of three: near water the mirror is drawn inside the picture, and the "last picture" was taken at its end, from an empty screen.
   Here the same picture is taken over and over on the title, where the sea is always in view, with every kind of finish. About a minute and a half. Run from the repository root: node tests/no-black.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { chromium } = require('playwright'), ROOT = path.resolve(process.env.GAME || path.join(__dirname, '../game'));
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f.endsWith('game') ? f + '/index.html' : f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }), errs = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 420, height: 220 }, serviceWorkers: 'block' }); await ctx.addInitScript(() => { window.__HH_TEST = 1; window.__walks16 = true; });
    const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message)); const ev = s => page.evaluate(s => window.__fix111.ev(s), s);
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html`); await page.waitForFunction(() => { try { return window.__fix111.ev('HH.titleShore16.live&&HH.titleShore16.frames>=2'); } catch (e) { return false; } }, null, { timeout: 180000, polling: 300 });
    /* how often the picture's end is called with the screen still empty: the test means something only while that happens */
    await ev(`{window.__inner=window.__outer=0;HH.on('render:after',()=>{gl.getParameter(gl.FRAMEBUFFER_BINDING)?__inner++:__outer++},{id:'test@no-black',owner:'claudeA',order:99999,stage:'render#light116'})};0`);
    for (const q of [2, 1, 0]) { await ev(`S.quality=${q};applySettings();0`); let dark = 0, none = 0, got = 0;
      for (let i = 0; i < 6; i++) { await ev('HH.walkHome16.snap();window.__box=document.createElement("div");0');
        const r = await page.waitForFunction(() => { if (!window.__fix111.ev('HH.walkHome16.lift(window.__box)')) return false; const c = window.__box.querySelector('canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let k = 0; k < d.length; k += 404) s += d[k] + d[k + 1] + d[k + 2]; return { mean: s / (d.length / 404) / 3 }; }, null, { timeout: 25000, polling: 'raf' }).then(h => h.jsonValue(), () => null);
        if (!r) none++; else { got++; if (r.mean < 12) dark++; } }
      ok(!none && !dark && got === 6, `quality ${q}: six last pictures, ${dark} of them black, ${none} never taken`); }
    const n = await page.evaluate(() => [window.__inner, window.__outer]); ok(n[0] > 0, `the mirror was drawn inside the picture ${n[0]} times meanwhile (${n[1]} whole pictures)`);
    ok(!errs.length, 'no page errors ' + errs.slice(0, 2).join(' '));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); } finally { await browser.close(); server.close(); }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
