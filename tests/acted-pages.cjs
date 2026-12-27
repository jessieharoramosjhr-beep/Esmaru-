// Run from the repository root: LEG=lamp PAGES=8 node tests/acted-pages.cjs
// Jessie, 26 Dec 2026: "You should be able to see it from what they're doing, and then the caption should only be what they're saying."
// Plays Lisuna's act page by page on the virtual controller, from the leg asked for, and on every page checks what is on the screen while the picture runs:
//   - every caption is something somebody says, under the name of the person who says it
//   - a page with something told in it has its actions (055zzzzzzl to o): what is told is done by somebody
//     (Ivo's hand going up on the watch, and hers catching it, are done by 055zzzb itself; tests/cliff-watch.cjs checks that they touch)
//   - no hand misses what it reaches for by more than a hand, and nothing throws.
// Between the pages the walk is skipped (tests/lisuna-night.cjs, tests/lisuna-days.cjs walk it). PICK: a pattern of options to prefer. NAME: what the pictures are called, in qa/acted/.
// Legs of the first night: lamp, home, weaver, ridge. Of the days: search, dara, spring, dusk, escort, longway, rescue, treeline.
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { chromium } = require('playwright'), pad = require('./xbox-pad.cjs');
const root = path.resolve(__dirname, '..', 'game'), out = process.env.OUT || path.resolve(__dirname, '..', 'qa', 'acted'), LEG = process.env.LEG || 'lamp', PAGES = +(process.env.PAGES || 8), NAME = process.env.NAME || LEG, PICK = process.env.PICK ? new RegExp(process.env.PICK, 'i') : null; fs.mkdirSync(out, { recursive: true });
const mime = { '.js': 'text/javascript', '.mp4': 'video/mp4', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png' };
const server = http.createServer((q, r) => { const f = path.resolve(root, '.' + decodeURIComponent(new URL(q.url, 'http://localhost').pathname)); if (!f.startsWith(root + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': mime[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
const story = { lamp: 'shielded', bread: true, told: true, knocked: true, trust: true, cord: 'wrist', post: 'alone', noise: 1, warning: 'boat', offered: true };
const PEOPLE = /^(Lisuna|Ralena|Asha|Ivo|Oren|Oswin|Dara|Aulinai|Gil|Mateo|Diego|Samuel|Battista|Nessa|Tavi|Hesa|Soren|Tobin|Toma|Amara|Avela|Álvaro|Kellan|Sela|Willa|Lina)$/i;
let fail = 0; const ok = (c, s) => { console.log((c ? 'PASS ' : 'FAIL ') + s); if (!c) fail++; return c; };
setTimeout(() => { console.log('FAIL ran out of time'); process.exit(2); }, +(process.env.LIMIT || 1500) * 1000).unref();
(async () => {
  await new Promise(k => server.listen(0, '127.0.0.1', k));
  const b = await chromium.launch({ channel: process.env.CHROMIUM_PATH ? undefined : 'chromium', executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const ctx = await b.newContext({ viewport: { width: 960, height: 540 }, serviceWorkers: 'block' }); await pad.install(ctx);
  await ctx.addInitScript(v => {
    window.__seed = v; window.__HH_TEST = 1; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, dist: 0, quality: 1, reduce: false, captions: true, volume: .6 }));
    const id = setInterval(() => { if (window.__fix111) { clearInterval(id); __fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint--;originalRender()}}'); } }, 10);
  }, +(process.env.SEED || 905357006));
  const page = await ctx.newPage(), errors = []; page.setDefaultTimeout(240000); page.on('pageerror', e => { console.log('PAGEERROR', e.stack || e.message); errors.push(e.message); });
  const ev = s => page.evaluate(s => { try { return __fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, s), J = async s => { const r = await ev('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  const paint = async (n = 1) => { await page.evaluate(n => { window.__paint = n; }, n); await page.waitForFunction(() => !window.__paint, null, { timeout: 180000 }); };
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html'); await page.waitForFunction(() => !document.querySelector('#boot110') && document.querySelector('#newCampaign70')?.innerText.includes('The Story'), null, { timeout: 240000 });
  await pad.choose(page, 'The Story', '#screen'); await page.waitForSelector('#secondKnock'); await pad.press(page, pad.A); await page.waitForSelector('#screen [data-own16]');
  await ev(`HH.firstNight.stage(${JSON.stringify({ pending: true, leg: LEG, story: { ...story, ...JSON.parse(process.env.STORY || '{}') } })})`); await pad.choose(page, '^No', '#screen'); await page.waitForSelector('#lisunaNight', { state: 'attached', timeout: 240000 });
  const see = () => page.evaluate(() => { const L = document.querySelector('#lisunaNight'); if (!L) return null; const q = s => (L.querySelector(s) || {}).textContent || ''; return { hidden: L.hidden || !L.getClientRects().length, title: q('h2'), who: q('small').trim(), says: q('p').trim(), nav: [...L.querySelectorAll('nav button')].map(b => b.textContent.trim()), navHidden: !!(L.querySelector('nav') || {}).hidden }; });
  const what = () => J('({page:HH.acted16.page,t:HH.acted16.t,hold:HH.acted16.now.hold,row:!!HH.acted16.row,near:HH.acted16.row&&HH.acted16.row.near,miss:HH.reach16.miss,err:HH.acted16.err,stop:HH.islandNight.active&&HH.islandNight.trace()?HH.islandNight.trace().stop:null})');
  const heard = new Set(); let last = '', n = 0, still = 0; const names = [];
  while (n < PAGES && still < 260) {
    const s = await see(), w = await what(); if (!s) { console.log('the chapter is over'); break; }
    if (s.hidden || !w.page || w.page === last) { still++; if (w.stop && still % 6 === 5) await ev('HH.islandNight.skipLeg()'); else if (!s.hidden && !s.navHidden && s.nav.length && still % 20 === 19) await pad.press(page, pad.A); await page.waitForTimeout(250); continue; }
    still = 0; last = w.page; n++; const id = NAME + '-' + String(n).padStart(2, '0'), told = w.page.split(/\n\n/).some(p => p.replace(/“[^”]*”?/g, '').trim().length > 14 && !/\S\s{2,}\S/.test(p)); names.push(id);
    console.log('---', id, s.title, '|', w.page.replace(/\n+/g, ' / ').slice(0, 150)); const oar = /Don Álvaro/.test(w.page) ? await J('HH.firstOar16.n') : null;   /* that page is played by 055zzzzzzu: judged when it has run */
    if (s.title !== 'Mission failed' && oar === null) ok(!told || w.row || /I catch it\.$/.test(w.page), id + (told ? ' what is told is done' : ' nobody tells the story'));
    /* the captions run on the real clock, the actions on the drawn one: walk both, and photograph twice */
    const hold = Math.max(2.4, w.hold || 0), at = [hold * .42, hold * .98]; let shot = 0, bad = null, miss = 0;
    for (let i = 0; i < 160; i++) { const c = await see(), q = await what(); if (!c || q.page !== last) break; if (c.says && s.title !== 'Mission failed') { const key = c.who + ' ' + c.says; if (!heard.has(key)) { heard.add(key); console.log('   ', c.who + ':', c.says.slice(0, 110)); if (!/^“/.test(c.says) || !PEOPLE.test(c.who.split(' ')[0])) bad = key; } }
      if (shot < 2 && (q.t >= at[shot] - .02 || !w.row && i > shot * 8 + 4)) { await paint(shot ? 1 : 2); await ev("typeof GARB16!=='undefined'&&GARB16.finish(),0"); await paint(1); /* the sewn clothes, cut to the end: a few frames are not enough for them */ miss = Math.max(miss, (await what()).miss || 0); await page.screenshot({ path: path.join(out, id + (shot ? 'b' : 'a') + '.jpg'), type: 'jpeg', quality: 84, timeout: 120000 }); shot++; }
      else if (shot < 2) { await ev('(HH.acted16.dt=' + (q.t < at[shot] - 1.1 ? .45 : .14) + ',1)'); await paint(1); }
      if (shot > 1 && !c.navHidden && c.nav.length) break; if (shot > 1) await page.waitForTimeout(200); }
    if (oar !== null) ok(await J('HH.firstOar16.n') > oar && !(await J('HH.firstOar16.err')), id + ' the boat comes in and the men are seen');
    ok(!bad, id + ' every caption is somebody speaking' + (bad ? ': ' + bad : '')); ok(miss < .3, id + ' every hand gets there: ' + miss.toFixed(2)); const e = (await what()).err; ok(!e, id + ' nothing threw ' + (e || '')); await ev('(HH.acted16.err=null,HH.acted16.dt=undefined,1)');
    const c = await see(); if (c && c.nav.length) { const i = Math.max(0, PICK ? c.nav.findIndex(t => PICK.test(t)) : 0); console.log('    options', JSON.stringify(c.nav), 'takes', i + 1); await pad.choose(page, pad.escape(c.nav[i]).slice(0, 60), '#lisunaNight nav'); }
  }
  ok(n >= Math.min(PAGES, +(process.env.LEAST || (LEG === 'treeline' ? 2 : 3))), n + ' pages played'); ok(!errors.length, 'no page errors ' + errors.join(' | ')); console.log(fail ? 'FAILED ' + fail : 'ALL PASS'); await b.close(); process.exit(fail ? 1 : 0);
})().catch(e => { console.log('DIED', e.stack); process.exit(1); });
