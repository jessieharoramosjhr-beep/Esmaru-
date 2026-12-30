/* Esmaru smoke test: starts the game in a real browser and checks that each mode opens without errors.
   Run from the project folder:   node tests/smoke.cjs
   Needs Node 18+ and Playwright (npm i playwright; npx playwright install chromium).
   Optional: node tests/smoke.cjs "First Light"   to test one mode only. First Light is The Story on the title. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const pad = require('./xbox-pad.cjs');  /* every mode is started on a virtual Xbox controller */
const ROOT = path.join(__dirname, '..', 'game');
const TYPES = { '.html':'text/html', '.js':'text/javascript', '.json':'application/json', '.jpg':'image/jpeg', '.png':'image/png', '.m4a':'audio/mp4', '.mp3':'audio/mpeg', '.css':'text/css' };
const MODES = process.argv[2] ? [process.argv[2]] : ['First Light', 'The Dark Path', 'The Heir’s Time', 'A Life on the Island', 'Empty Sandbox'];

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(data); });
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/index.html`;
  const browser = await chromium.launch({ ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  let failed = 0, skipped = 0;
  for (const mode of MODES) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
    await pad.install(ctx);
    const page = await ctx.newPage(), errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
    const t0 = Date.now();
    await page.goto(url, { waitUntil: 'load', timeout: 120000 });
    await page.waitForFunction(() => !document.getElementById('boot110') && /The Story|First Light/.test(document.body.innerText), null, { timeout: 180000 });
    const titleMs = Date.now() - t0;
    // Some buttons are added a second or two after the menu appears, so wait for this one.
    const label = mode === 'First Light' ? 'The Story' : mode === 'Empty Sandbox' ? 'Sandbox' : mode;
    const pick = m => [...document.querySelectorAll('#screen button')].find(b => b.textContent.replace(/\s+/g, ' ').includes(m));
    let found = false, shown = false;
    for (let i = 0; i < 60 && !found; i++) {
      const hit = await page.evaluate(m => { const b = [...document.querySelectorAll('#screen button')].find(b => b.textContent.replace(/\s+/g, ' ').includes(m)); return b ? !!b.getClientRects().length : null; }, label);
      if (hit === true) { found = shown = true; break; }
      if (hit === false) { found = true; break; }
      await page.waitForTimeout(250);
    }
    // The title now offers The Story, and hides The Dark Path and the heir starts. A hidden button is not a failed start.
    if (found && !shown) { console.log(`SKIP  ${mode.padEnd(22)} the title hides this start`); skipped++; await ctx.close(); continue; }
    // Pick the mode with the D-pad and A, as a controller player does. First Light is The Story on the title now.
    if (found && !await pad.choose(page, pad.escape(label), '#screen').catch(() => false)) found = false;
    if (!found) { console.log(`FAIL  ${mode.padEnd(22)} no such button on the title screen, or the controller could not reach it`, await page.evaluate(() => [...document.querySelectorAll('#screen button')].map(b => b.textContent.slice(0, 20)).join(' | ')).catch(e => e.message)); failed++; await ctx.close(); continue; }
    for (let i = 0; i < 12; i++) {
      await page.waitForTimeout(800);
      // The Heir's Time asks a few questions; A Life on the Island opens a character sheet with a Begin button.
      const clicked = await page.evaluate(async () => { const b = document.querySelector('#hr3start #hr3opts button, #cu3go'); if (!b) return false; const t = (b.getAttribute('aria-label') || b.textContent).replace(/\s+/g, ' ').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); await window.__padChoose('^' + t); return true; }).catch(() => true);
      if (!clicked && i > 2) break;
    }
    await page.waitForTimeout(20000);
    const state = await page.evaluate(() => {
      let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) {}
      const c = document.getElementById('gl');
      return { problemLog: log.map(e => e.m + ' @ ' + e.w), canvas: !!c && c.width > 0, titleStillShowing: /The Dark Path/.test(document.getElementById('screen')?.innerText || '') && !document.getElementById('screen').classList.contains('hidden'), creator: !!document.querySelector('#cas:not(.hidden), .cu3, #cu3') };
    });
    const all = errors.concat(state.problemLog);
    const ok = all.length === 0 && state.canvas && (!state.titleStillShowing || state.creator);
    if (!ok) failed++;
    console.log(`${ok ? 'PASS' : 'FAIL'}  ${mode.padEnd(22)} title in ${titleMs} ms${state.titleStillShowing ? (state.creator ? '  · character creator open' : '  · did not leave the title screen') : ''}`);
    for (const e of all.slice(0, 8)) console.log('      ' + e);
    if (process.env.SHOTS) await page.screenshot({ timeout: 60000, path: path.join(process.env.SHOTS, mode.replace(/\W+/g, '-') + '.png') }).catch(() => console.log('      (screenshot timed out)'));
    await ctx.close();
  }
  await browser.close(); server.close();
  console.log(failed ? `\n${failed} of ${MODES.length} modes had problems.` : `\n${MODES.length - skipped} visible modes started without errors` + (skipped ? `, ${skipped} hidden on the title` : '') + '.');
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(2); });
