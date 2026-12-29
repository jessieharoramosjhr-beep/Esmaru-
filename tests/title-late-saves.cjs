/* The title when the saved worlds open late (29 Dec 2026, work sheet 73; HH.titleShore16, 055zzzzzzzn; 055c-save-store). A phone takes a while to open them, above all after a reload. The island behind the
   menu was asked for before they were open, put aside and forgotten: she never came, and the title stayed black. Found in WebKit, the engine of every iPhone browser, in three of six runs.
     1. the saves open four seconds late: she sits on her rock all the same
     2. The Story is pressed while they are still shut (the loading picture lies over the menu then, for half a minute at most): it opens, and the island is made once
   Nothing is drawn. About a minute. Run from the repository root: node tests/title-late-saves.cjs   (GAME=another/game to look at another build) */
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { chromium } = require('playwright'), ROOT = path.resolve(process.env.GAME || path.join(__dirname, '../game'));
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  await new Promise(k => server.listen(0, '127.0.0.1', k)); const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] });
  for (const [name, late, press] of [['late', 4000, false], ['pressed', 0, true]]) {
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' }), errors = []; await ctx.addInitScript(() => { window.__rockFirst16 = 1; }); await require('./xbox-pad.cjs').install(ctx);
    await ctx.addInitScript(late => { window.__HH_TEST = 1; window.__walks16 = true; window.__seed = 905357006;
      let store, open = false; Object.defineProperty(window, 'EsmaruStore', { configurable: true, get: () => store, set: v => { const was = v.isReady, p = v.ready.then(r => new Promise(k => { window.__openSaves = () => { if (open) return; open = true; window.__opened = performance.now(); k(r); }; if (late) setTimeout(window.__openSaves, late); })); store = { ...v, ready: p, isReady: () => open && was() }; } });
      for (const k of ['drawArrays', 'drawElements']) { const P = WebGLRenderingContext.prototype, o = P[k]; P[k] = function () { if (!window.__skip) return o.apply(this, arguments); }; } window.__skip = true; }, late);
    const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { timeout: 120000 });
    const ev = x => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return null; } }, x), until = async (x, ms) => { const e = Date.now() + ms; while (Date.now() < e) { if (await ev(x)) return true; await page.waitForTimeout(250); } return false; };
    if (!press) { ok(await until('HH.titleShore16.live&&HH.titleShore16.frames>3', 90000), 'the saves opened four seconds late, and she sits on her rock: ' + JSON.stringify(await ev('(()=>{const T=HH.titleShore16,H=T.held;return {begun:T.ms.begin,asleep:H.asleep,starting:H.starting,err:H.err||T.err}})()'))); ok(await ev('HH.titleShore16.ms.begin>=window.__opened'), 'and the island was only asked for once they were open'); }
    else {
      await page.waitForSelector('#newCampaign70', { state: 'attached', timeout: 90000 }); const early = await ev('!window.__opened'); await page.evaluate(() => document.querySelector('#newCampaign70').click()); ok(early, 'The Story is pressed before the saves are open'); await page.waitForTimeout(1500); await page.evaluate(() => window.__openSaves());
      ok(await until("HH.walkHome16.live||!!document.getElementById('secondKnock')", 90000), 'the Story opens (without her on the rock yet it is the film): ' + JSON.stringify(await ev('({walk:HH.walkHome16.live,film:!!document.getElementById("secondKnock"),err:HH.walkHome16.err||HH.titleShore16.held.err})')));
      await until('HH.titleShore16.held.asleep', 60000); const s = await page.evaluate(() => window.__titleWait16.state().starts); ok(s.length === 1 && !(await ev('HH.titleShore16.held.starting')), 'the island is made once, and none left half done: ' + JSON.stringify(s));
    }
    ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); await ctx.close();
  }
  await browser.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})();
