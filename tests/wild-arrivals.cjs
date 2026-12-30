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
const DARK = /^(The )?Dark Path$/i.test(MODE0), MODE = /^First Light$/i.test(MODE0) || DARK ? 'The Story' : /^Empty Sandbox$/i.test(MODE0) ? 'Sandbox' : MODE0;   /* the title calls it Sandbox since 1.14.61 (055zzzzzzzn) */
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
  /* The full Chromium build in its new headless mode, not Playwright's headless shell: in this container the shell's
     browser process grew to 8.7 GB with the game running and the kernel killed it (docs/TEST-CRASH.md); the full build
     holds about 40 MB there and the page about a third of the memory. FULL=0 goes back to the shell. */
  const CH = process.env.CHROME ? { executablePath: process.env.CHROME } : process.env.FULL !== '0' ? { channel: 'chromium' } : {};
  if (process.env.PERSIST) { const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'esmaru-profile-')); ctx = await chromium.launchPersistentContext(dir, { args: ARGS, ...CH, ...OPTS }); browser = { close: async () => { await ctx.close(); fs.rmSync(dir, { recursive: true, force: true }); } }; }
  else { browser = await chromium.launch({ args: ARGS, ...CH }); ctx = await browser.newContext(OPTS); }
  /* MEMDUMP=MB: when Chrome's browser process passes MB of private memory, take one memory-infra dump of every process and
     print the biggest allocators (docs/TEST-CRASH.md). Not with PERSIST. */
  if (process.env.MEMDUMP && browser.newBrowserCDPSession) { const lim = +process.env.MEMDUMP || 1200, bs = await browser.newBrowserCDPSession(); let done = false;
    await bs.send('Tracing.start', { traceConfig: { includedCategories: ['disabled-by-default-memory-infra'], excludedCategories: ['*'], memoryDumpConfig: { triggers: [] } }, transferMode: 'ReturnAsStream' });
    const anon = () => { try { return +require('child_process').execSync("for p in $(pgrep -f chrome-headless-shell.real); do tr '\\0' ' ' < /proc/$p/cmdline | grep -q -- '--type=' || awk '/RssAnon/{print int($2/1024)}' /proc/$p/status; done | sort -n | tail -1").toString().trim(); } catch (_) { return 0; } };
    const iv = setInterval(async () => { if (done) return; const a = anon(); if (a < lim) return; done = true; clearInterval(iv); console.log('MEMDUMP browser anon ' + a + ' MB: dumping');
      try { await bs.send('Tracing.requestMemoryDump', { levelOfDetail: 'detailed' }); const fin = new Promise(r => bs.once('Tracing.tracingComplete', r)); await bs.send('Tracing.end'); const { stream } = await fin;
        let s = ''; for (;;) { const r = await bs.send('IO.read', { handle: stream, size: 1 << 22 }); s += r.base64Encoded ? Buffer.from(r.data, 'base64').toString() : r.data; if (r.eof) break; }
        fs.writeFileSync(process.env.MEMDUMP_FILE || '/tmp/memdump.json', s); const ev = JSON.parse(s); const evs = Array.isArray(ev) ? ev : ev.traceEvents || [];
        for (const e of evs) { const ad = e.args && e.args.dumps && e.args.dumps.allocators; if (!ad) continue; const sz = o => o && o.attrs && o.attrs.size ? parseInt(o.attrs.size.value, 16) / 1048576 : 0;
          const top = Object.entries(ad).filter(([k]) => k.split('/').length <= 2).map(([k, o]) => [k, sz(o)]).filter(x => x[1] > 20).sort((a, b) => b[1] - a[1]).slice(0, 14);
          console.log('MEMDUMP pid ' + e.pid + ': ' + top.map(([k, v]) => k + '=' + (v | 0)).join(' ')); } } catch (err) { console.log('MEMDUMP failed ' + err.message); } }, 1000); iv.unref(); }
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
  /* STALL=1: when the page's main thread stops for 5 s, pause it through the debugger and print what is running,
     with the renderer's memory: for the intermittent memory crash (docs/TEST-CRASH.md) */
  if (process.env.STALL) { await ctx.addInitScript(() => { setInterval(() => console.log('[beat]'), 1000); }); let last = Date.now(), n = 0; const cdp = await ctx.newCDPSession(page); await cdp.send('Debugger.enable');
    const mem = () => { try { return require('child_process').execSync("ps -eo rss,args | grep 'type=renderer' | grep -v grep | awk '{s+=$1} END {print int(s/1024)}'").toString().trim(); } catch (_) { return '?'; } };
    page.on('console', m => { if (m.text() === '[beat]') last = Date.now(); });
    cdp.on('Debugger.paused', ev => { console.log('STALL stack (' + mem() + ' MB): ' + ev.callFrames.slice(0, 12).map(f => (f.functionName || '(anon)') + '@' + String(f.url || '').split('/').pop().slice(0, 24) + ':' + f.location.lineNumber + ':' + f.location.columnNumber).join(' < ')); cdp.send('Debugger.resume').catch(() => {}); });
    setInterval(() => { const g = Date.now() - last; if (g > 5000 && n < 40) { n++; console.log('STALL gap ' + (g / 1000 | 0) + 's ' + mem() + ' MB'); cdp.send('Debugger.pause').catch(() => {}); } }, 2500).unref(); }
  /* TRAFFIC=1: every 10 s, the console messages and network requests the page sent (count, size, top sources):
     the browser process, not the game's renderer, was seen growing to 5 GB before the crash (docs/TEST-CRASH.md) */
  if (process.env.TRAFFIC) { const T = { c: 0, cb: 0, r: 0, rb: 0, top: new Map(), rtop: new Map() };
    page.on('console', m => { const t = m.text(); T.c++; T.cb += t.length; const k = t.slice(0, 50); T.top.set(k, (T.top.get(k) || 0) + 1); });
    page.on('requestfinished', async q => { T.r++; const u = q.url().split('?')[0].split('/').slice(-2).join('/'); T.rtop.set(u, (T.rtop.get(u) || 0) + 1); try { const s = await q.sizes(); T.rb += s.responseBodySize; } catch (_) {} });
    setInterval(() => { const top = [...T.top].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => n + '×' + JSON.stringify(k)).join(' '), rt = [...T.rtop].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k, n]) => n + '×' + k).join(' ');
      console.log('TRAFFIC console ' + T.c + ' (' + (T.cb / 1e6).toFixed(1) + ' MB) ' + top + ' | requests ' + T.r + ' (' + (T.rb / 1e6).toFixed(1) + ' MB) ' + rt); T.c = T.cb = T.r = T.rb = 0; T.top.clear(); T.rtop.clear(); }, 10000).unref(); }
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  /* where the processor draws, the first picture of the island behind the title holds the page for 70 to 110 seconds, before or after the
     loading picture goes (26 Dec, measured 16 times: 25 seconds or 120 to 142 in all): 120 seconds failed one run in three */
  await page.waitForFunction(() => !document.getElementById('boot110') && /The Story|First Light/.test(document.body.innerText), null, { timeout: 300000 });
  if (process.env.BARE) { await page.waitForTimeout(3000); return { page, browser, server, errors }; }   /* BARE: stop at the title menu, touching nothing */
  const pick = m => [...document.querySelectorAll('#screen button')].find(b => b.textContent.replace(/\s+/g, ' ').includes(m));
  for (let i = 0; i < 60; i++) { if (await page.evaluate(`!!(${pick})(${JSON.stringify(MODE)})`)) break; await page.waitForTimeout(250); }
  const escape = m => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (DARK) await page.evaluate(() => window.__fix111.ev("startCampaign70('darkPath')"));
  else if (process.env.PAD !== '0') await require('./xbox-pad.cjs').choose(page, escape(MODE), '#screen');
  else if (!DARK) await page.evaluate(`setTimeout(() => (${pick})(${JSON.stringify(MODE)}).click(), 50)`);
  if (!DARK && MODE === 'The Story') {
    /* the Story opens with Lisuna's film (055zzz4): wait for its dialog (and, if the browser can play it, the film), then B skips */
    await page.waitForSelector('#secondKnock', { state: 'attached', timeout: 60000 });
    await page.waitForFunction(() => { const v = document.querySelector('#secondKnock video'); return !v || v.currentTime > 0.1 || !!v.error || !!document.getElementById('lisunaNight'); }, null, { timeout: 45000 }).catch(() => {});
    /* LISUNA=play leaves the film open for the Lisuna tests. Every other test is about Mateo and asks for his landing. */
    if (process.env.LISUNA !== 'play') {
      const pad = require('./xbox-pad.cjs');
      if (process.env.PAD !== '0') await pad.asMateo(page);
      else { await page.evaluate(() => { window.__asMateo16 = true; }); await page.keyboard.press('Escape'); }
      await page.locator('#screen [data-own16]').first().waitFor({ state: "attached", timeout: 45000 });
    }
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
  if (process.env.START_ONLY) { /* the loading picture stays until the island round her is built (055zzzzzzzi); before that no picture of play is drawn */ await page.waitForFunction(() => !document.getElementById('boot110'), null, { timeout: 150000 }).catch(() => {}); await page.waitForTimeout(4000); await page.evaluate(async () => { const pad = window.__padChoose; if (document.querySelector('#hr3madeOk') && !(pad && await pad('.', '#hr3made, #hr3madeOk'))) document.querySelector('#hr3madeOk')?.click(); for (const b of document.querySelectorAll('button')) if (b.textContent.trim() === 'Resume' && b.getClientRects().length) { if (!(pad && await pad('^Resume$'))) b.click(); break; } }).catch(() => {}); await page.waitForTimeout(800); return { page, browser, server, errors }; }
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
