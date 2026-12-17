/* Wild arrivals check: starts a world, places a ship cat beside an ember lizard, ship rats, a barrow rat and rabbits in front of
   the player, lets them live for a while and fails on any error. Also checks that every animal voice file loads and decodes.
   Run from the project folder:  node tests/wild-arrivals.cjs ["The Heir’s Time"]
   SHOTS=/some/folder saves close-up screenshots. */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'game');
const TYPES = { '.mp4': 'video/mp4', '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.css': 'text/css' };
const MODE0 = process.argv[2] || 'The Heir’s Time';
/* First Light and the Dark Path are one Story on the title now (055zz): "First Light" picks The Story; "The Dark Path" starts that route directly */
const DARK = /^(The )?Dark Path$/i.test(MODE0), MODE = /^First Light$/i.test(MODE0) || DARK ? 'The Story' : MODE0;
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p)); if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(data); });
});
module.exports = (async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://localhost:${server.address().port}/index.html${process.env.QS || ''}`;   /* QS="?island=320x80": the island test link */
  const ARGS = [...(process.env.MEM ? ['--enable-precise-memory-info', '--js-flags=--expose-gc'] : []), '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', ...(process.env.MUTE ? ['--mute-audio'] : [])]; /* MUTE=1: no sound out (headless Chrome's audio service lives in the browser process) */
  const OPTS = { viewport: { width: 1280, height: 720 }, serviceWorkers: 'block', ...(process.env.TOUCH ? { hasTouch: true, isMobile: true } : {}), deviceScaleFactor: process.env.HIRES || ((process.env.POSE || process.env.START_ONLY) && !process.env.PAD) ? 2 : 1 };
  /* PERSIST=1: a profile on disk. A private context keeps its storage and HTTP cache in the browser process's memory, which
     in this container has grown past 5 GB while the island loads and taken the browser down with it */
  let browser, ctx;
  if (process.env.PERSIST) { const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'esmaru-profile-')); ctx = await chromium.launchPersistentContext(dir, { args: ARGS, ...OPTS }); browser = { close: async () => { await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); } }; }
  else { browser = await chromium.launch({ args: ARGS }); ctx = await browser.newContext(OPTS); }
  await ctx.addInitScript(() => { window.__HH_TEST = 1; });
  if (process.env.LS) await ctx.addInitScript(o => { for (const [k, v] of Object.entries(JSON.parse(o))) localStorage.setItem(k, v); }, process.env.LS);   /* LS='{"hh_ws":"320"}': settings before the game loads */
  if (process.env.LSONCE) await ctx.addInitScript(o => { if (sessionStorage.getItem('__lsonce')) return; sessionStorage.setItem('__lsonce', '1'); for (const [k, v] of Object.entries(JSON.parse(o))) localStorage.setItem(k, v); }, process.env.LSONCE);   /* LSONCE: the same, on the first load only (survives the game's own reloads) */
  if (process.env.PRE_INIT) await ctx.addInitScript({ path: process.env.PRE_INIT });   /* PRE_INIT=/path/file.js: a script run before the game loads (instrumentation) */
  if (process.env.SEED) await ctx.addInitScript(s => { window.__seed = +s; }, process.env.SEED);   /* a fixed island, for repeatable checks */
  /* PAD=1: a virtual standard gamepad the game reads like a real one; tests press it with window.__padPress(button, ms) */
  /* the game is played on a virtual Xbox controller (PAD=0 for mouse and keyboard) */
  if (process.env.PAD !== '0') await require('./xbox-pad.cjs').install(ctx);
  const page = (process.env.PERSIST && ctx.pages()[0]) || await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  if (process.env.PROBE) setInterval(() => page.evaluate(process.env.PROBE).then(r => console.log('probe', Math.round(process.uptime()) + 's', r), () => {}), 5000).unref();   /* PROBE='expr': logged every 5 s from the start */
  if (process.env.ECHO) page.on('console', m => { const t = m.text(); if (t.startsWith('[probe]')) console.log(t); });   /* ECHO=1: in-page '[probe] …' lines reach the test log while the game loads (memory probes) */
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !document.getElementById('boot110') && /The Story|First Light/.test(document.body.innerText), null, { timeout: 120000 });
  if (process.env.BARE) { await page.waitForTimeout(3000); return { page, browser, server, errors }; }   /* BARE: stop at the title menu, touching nothing */
  const pick = m => [...document.querySelectorAll('#screen button')].find(b => b.textContent.replace(/\s+/g, ' ').includes(m));
  for (let i = 0; i < 60; i++) { if (await page.evaluate(`!!(${pick})(${JSON.stringify(MODE)})`)) break; await page.waitForTimeout(250); }
  const escape = m => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (DARK) await page.evaluate(() => window.__fix111.ev("startCampaign70('darkPath')"));
  else if (process.env.PAD !== '0') await require('./xbox-pad.cjs').choose(page, escape(MODE), '#screen');
  else if (!DARK) await page.evaluate(`setTimeout(() => (${pick})(${JSON.stringify(MODE)}).click(), 50)`);
  if (!DARK && MODE === 'The Story') {
    await page.waitForFunction(() => document.querySelector('#secondKnock video')?.currentTime > 0.1, null, { timeout: 45000 });
    const pad = require('./xbox-pad.cjs');
    if (process.env.PAD !== '0') await pad.press(page, pad.B);
    else await page.keyboard.press('Escape');
    await page.waitForSelector('#screen [data-own16]', { state: "attached", timeout: 45000 });
  }
  /* The Story asks first whether you own slaves (055zzr): answer with the pad; SISTERS=held answers yes */
  if (!DARK) for (let i = 0; i < 20; i++) { await page.waitForTimeout(400); if (!(await page.evaluate(() => !!document.querySelector('#screen [data-own16]')).catch(() => false))) { if (i > 6) break; continue; }
    const re = process.env.SISTERS === 'held' ? '^Yes' : '^No';
    if (process.env.PAD !== '0') { if (await require('./xbox-pad.cjs').choose(page, re, '#screen').catch(() => false)) break; }
    await page.evaluate(k => { const b = document.querySelector('#screen [data-own16="' + k + '"]'); if (b) b.click(); }, process.env.SISTERS === 'held' ? 'held' : 'freed'); break; }
  for (let i = 0; i < 12; i++) { await page.waitForTimeout(800); const c = await page.evaluate(async () => { const b = document.querySelector('#hr3start #hr3opts button, #cu3go'); if (!b) return false; const t = (b.getAttribute('aria-label') || b.textContent).replace(/\s+/g, ' ').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t)) b.click(); return true; }).catch(() => true); if (!c && i > 2) break; }
  await page.waitForTimeout(15000);
  /* story panels pause the world: press on through them */
  for (let i = 0; i < 20; i++) { const n = await page.evaluate(async () => { const s = document.getElementById('screen'); if (!s || s.classList.contains('hidden')) return 0; const b = [...s.querySelectorAll('button')].find(b => /^(Go on|Continue|Begin|Close|OK|Carry on|Later)/i.test(b.textContent.trim())); if (b) { if (!window.__padChoose || !await window.__padChoose('^(Go on|Continue|Begin|Close|OK|Carry on|Later)', '#screen')) b.click(); return 1; } return 2; }).catch(() => 0); if (n !== 1) break; await page.waitForTimeout(900); }
  for (let i = 0; i < 120; i++) { const r = await page.evaluate(async () => { const b = document.querySelector('#hr3madeOk') || [...document.querySelectorAll('button, .btn, [role=button]')].find(b => /^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip)/i.test(b.textContent.trim()) && b.getClientRects().length), open = !!b; if (b && !(window.__padChoose && await window.__padChoose(b.id === 'hr3madeOk' ? '.' : '^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip)'))) { b.click(); b.dispatchEvent(new MouseEvent('pointerup', { bubbles: true })); } const st = window.__wild111?.state(); return { open, run: st && st.running && !st.inMenu && !st.talk }; }).catch(() => ({})); if (r.run && !r.open) break; await page.waitForTimeout(1000); }
  console.log('buttons', await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.getClientRects().length).map(b => (b.id || '') + ':' + b.textContent.trim().slice(0, 20)).join(' | ')));
  console.log('screen', await page.evaluate(() => { const s = document.getElementById('screen'); return s && !s.classList.contains('hidden') ? s.innerText.slice(0, 160) : 'clear'; }));
  if (process.env.PAD === '0') await page.mouse.click(640, 360).catch(() => {});
  if (process.env.START_ONLY) { await page.waitForTimeout(4000); await page.evaluate(async () => { const pad = window.__padChoose; if (document.querySelector('#hr3madeOk') && !(pad && await pad('.', '#hr3made, #hr3madeOk'))) document.querySelector('#hr3madeOk')?.click(); for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Resume' && b.getClientRects().length) { if (!(pad && await pad('^Resume$'))) b.click(); break; } }).catch(() => {}); await page.waitForTimeout(800); return { page, browser, server, errors }; }
  const out = await page.evaluate(async () => {
    const W = window.__wild111; if (!W) return { fail: 'no __wild111 hook' };
    const files = ['cat-meow', 'cat-growl', 'rat-nibble', 'rodent-squeak', 'rabbit-thump', 'goat-bleat', 'goat-kid', 'cattle-low', 'pig-grunt'];
    const dec = {}; const ctx = new (window.AudioContext || window.webkitAudioContext)();
    for (const f of files) { try { const b = await (await fetch('audio/fauna/' + f + '.mp3')).arrayBuffer(); const a = await ctx.decodeAudioData(b); dec[f] = Math.round(a.duration * 100) / 100; } catch (e) { dec[f] = 'ERR ' + e.message; } }
    return { era: W.era(), decoded: dec };
  });
  console.log('era', out.era, 'decoded', JSON.stringify(out.decoded));
  /* place the animals with the game's own test hook, a few metres in front of the camera */
  const place = async (type, fwd, side) => page.evaluate(([type, fwd, side]) => { try { return !!window.__wild111.place(type, fwd, side); } catch (e) { return e.message; } }, [type, fwd, side]);
  await page.waitForTimeout(4000); await page.evaluate(async () => { const pad = window.__padChoose; if (document.querySelector('#hr3madeOk') && !(pad && await pad('.', '#hr3made, #hr3madeOk'))) document.querySelector('#hr3madeOk')?.click(); for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Resume' && b.getClientRects().length) { if (!(pad && await pad('^Resume$'))) b.click(); break; } }).catch(() => {}); await page.waitForTimeout(800); console.log('paused?', JSON.stringify(await page.evaluate(() => window.__wild111.state()).then(s => [s.running, s.inMenu])));
  const res = {};
  if (process.env.POSE) await page.evaluate(() => window.__wild111.crouch(true));
  const LAYOUT = process.env.POSE ? [['lizard72', 2.6, .9], ['cat111', 3.4, -.2], ['shiprat111', 2.2, -1.0], ['rat72', 2.3, 1.9], ['rabbit', 3.0, 2.6]] : null;
  for (const [t, f, s] of LAYOUT || [['lizard72', 3.2, .6], ['cat111', 4.6, -.4], ['shiprat111', 2.4, -1.1], ['shiprat111', 2.6, -1.5], ['rat72', 2.8, 1.4], ['rabbit', 4.2, 1.6], ['auk72', 5, -2]]) res[t + f] = await place(t, f, s);
  console.log('placed', JSON.stringify(res));
  const shots = process.env.SHOTS;
  for (let i = 0; i < 6; i++) {
    await page.waitForTimeout(2500);
    await page.evaluate(() => { for (const b of document.querySelectorAll('#hr3madeOk, #screen .panel button')) if (/^(Go on|Continue|Close|OK|Carry on|Later|Resume)/i.test(b.textContent.trim())) { b.click(); break; } for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Resume' && b.getClientRects().length) { b.click(); break; } }).catch(() => {});
    const st = await page.evaluate(() => window.__wild111.near());
    console.log('t+' + (i + 1) * 2.5 + 's', JSON.stringify(st));
    await page.evaluate(p => window.__wild111.aim(p), process.env.POSE ? -.42 : -.62).catch(() => {});
    if (shots) await page.screenshot({ path: path.join(shots, 'wild-' + i + '.png'), timeout: 60000 }).catch(() => console.log('(shot timed out)'));
  }
  const fin = await page.evaluate(() => { let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) {} return { log: log.map(e => e.m + ' @ ' + e.w), st: window.__wild111.state() }; });
  console.log('state', JSON.stringify(fin.st));
  const all = errors.concat(fin.log), bad = Object.values(out.decoded || {}).filter(v => typeof v !== 'number');
  console.log(all.length || bad.length || fin.st.err ? 'FAIL' : 'PASS', MODE); for (const e of all.slice(0, 10)) console.log('   ', e); if (fin.st.err) console.log('    module error:', fin.st.err);
  await browser.close(); server.close(); process.exit(all.length || bad.length || fin.st.err ? 1 : 0);
})();
