/* "Do you own slaves?" is asked where the story first shows Mateo (Jessie, 29 Dec 2026: "Yes I love it"): in the boat, at the end of the first night, after Gil has called "Don Álvaro?". Nothing asks at the title any
   more, because the Story begins with Lisuna getting up from her rock. On the virtual Xbox controller, from the watch on the ridge to the first page of the day:
     ANSWER=freed  "No."   the two sisters sail free, under their own names
     ANSWER=held   "Yes."  they sail in the hold, under the names on the bill of sale
   Checks that the question comes once, in that place and nowhere before it, that he stays in the picture while it stands (his boat never reaches the shore, however long the player takes), that the answer is what the
   two sisters are, that the story's own list of what happened says it once, and that an answered save is not asked again. Pictures: qa/boat-question (PIX=1).
   Run from the repository root: node tests/boat-question.cjs */
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { chromium } = require('playwright'), clock = require('./own-clock.cjs');
const ROOT = path.join(__dirname, '../game'), OUT = path.join(__dirname, '../qa/boat-question'), SEED = +process.env.SEED || 905357006, PIX = !!process.env.PIX, ANSWERS = (process.env.ANSWER || 'held,freed').split(',');
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const story = { bread: true, told: true, knocked: true, noise: 1, warning: 'boat', lamp: 'shielded', trust: true, cord: 'wrist' };

async function one(browser, answer) {
  const T0 = Date.now(), errors = [], ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' });
  await clock.install(ctx); await ctx.addInitScript(seed => { window.__seed = seed; localStorage.setItem('hh_ws', '320'); localStorage.setItem('hh_wy', '80'); }, SEED);
  const page = await ctx.newPage(), ev = s => page.evaluate(s => window.__fix111.ev(s), s), J = async s => JSON.parse(await ev('JSON.stringify(' + s + ')')); page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error' && !/favicon|404|net::ERR/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  const shot = async n => { if (!PIX) return; fs.mkdirSync(OUT, { recursive: true }); await clock.blind(page, false); await clock.play(page, .1, '()=>false'); await page.screenshot({ path: path.join(OUT, `${answer}-${n}.jpg`), type: 'jpeg', quality: 86, timeout: 240000 }); await clock.blind(page, true); };
  const see = () => page.evaluate(() => { const L = document.querySelector('#lisunaNight'); if (!L) return null; const q = s => (L.querySelector(s) || {}).textContent || ''; return { up: !L.hidden && L.getClientRects().length > 0, title: q('h2'), who: q('small').trim(), says: q('p').trim(), nav: [...L.querySelectorAll('nav button')].map(b => b.textContent.trim()), here: [...L.querySelectorAll('nav button')].findIndex(b => b.getAttribute('aria-current') === 'true'), navUp: !L.querySelector('nav').hidden }; });
  const press = async b => { await page.evaluate(b => window.__padDown(b, true), b); await clock.play(page, .1, '()=>false'); await page.evaluate(b => window.__padDown(b, false), b); await clock.play(page, .3, '()=>false'); };
  const until = async (f, secs, what) => { for (let i = 0; i < secs * 2; i++) { const s = await see(); if (s && f(s)) return s; await clock.play(page, .5, '()=>false'); } ok(false, 'ran out of time: ' + what + ' ' + JSON.stringify(await see())); return null; };
  try {
    console.log('== ' + answer + ' · island ' + SEED); await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { timeout: 240000 });
    await page.waitForFunction(() => { try { return window.__fix111.ev('HH.titleShore16.live&&HH.titleShore16.frames>=2'); } catch (_) { return false; } }, null, { timeout: 240000, polling: 300 }); await clock.blind(page, true);
    ok(!await page.$('[data-own16]') && await J('!CAMP70.ownSlaves16&&Object.values(CAMP70.society72.enslaved).filter(q=>q.two1125).length===2'), 'the title does not ask; the two sisters are aboard and the answer is still owed');   /* (the story sleeps under the title: society72() answers nobody there) */
    /* the watch on the ridge, by the way every mission is replayed from the title */
    await ev(`HH.story16.missions.find(m=>m.id==='ridge').story=${JSON.stringify(story)};HH.story16.go(HH.story16.missions.find(m=>m.id==='ridge')),0`); await page.waitForFunction(() => { try { return window.__fix111.ev("HH.islandNight.active&&HH.islandNight.trace()?.stop==='ridge'"); } catch (_) { return false; } }, null, { timeout: 240000, polling: 400 });
    await ev('CAMP70.ownSlaves16=null;CAMP70.events=CAMP70.events.filter(e=>e.kind!=="two1125");SISTERS16.asked=0,0');   /* a replay answers as the last story did: this one has not been asked */
    await clock.start(page); await clock.play(page, 1, '()=>false'); await ev('HH.islandNight.skipLeg(),0');
    let s = await until(s => s.up && /cliff watch/i.test(s.title), 40, 'Ivo on the ridge');
    for (let i = 0; i < 12 && s && !/oar/i.test(s.title); i++) { s = await until(s => s.up && s.navUp && s.nav.length, 60, 'an answer to give'); if (s) await press(0); s = await see(); }
    s = await until(s => s.navUp && s.nav.length && /oar/i.test(s.title), 60, 'the first oar'); ok(s && !/own slaves/.test(s.says), 'nobody has asked before the oar'); await press(0);
    s = await until(s => s.navUp && /Stay until first light/.test(s.nav[0]), 60, 'Gil has called'); await shot('1-gil-calls'); await press(0); s = await see();
    ok(s && s.up && /Do you own slaves\?$/.test(s.says) && s.who === 'Mateo Arnal' && s.navUp && s.nav.length === 2, 'then he is asked: ' + JSON.stringify(s && [s.who, s.nav])); await shot('2-asked');
    const at = await J('({from:HH.firstOar16.from,n:HH.firstOar16.n})'); await clock.play(page, 45, '()=>false'); const later = await J('({from:HH.firstOar16.from,n:HH.firstOar16.n})'); await shot('3-still-asked');
    ok(at && later && later.from - at.from < 6 && !(await J('HH.firstOar16.err')), 'three quarters of a minute later the boat still lies on the water (' + JSON.stringify([at, later]) + ')');
    if (answer === 'held') { await page.evaluate(() => window.__padAxis(1, 1)); await clock.play(page, .12, '()=>false'); await page.evaluate(() => window.__padAxis(1, 0)); await clock.play(page, .3, '()=>false'); }
    s = await see(); ok(s && s.here === (answer === 'held' ? 1 : 0), 'the stick picks the answer'); await press(0); await clock.play(page, 3, '()=>false'); s = await see(); ok(!s || !/own slaves/.test(s.says), 'one press answers it'); await shot('4-after');
    const r = await J(`({own:CAMP70.ownSlaves16,due:SISTERS16.due(),n:SISTERS16.asked,two:HH.two1125.find().map(e=>({name:e.v.name,held:HH.two1125.isHeld(e),rec:HH.two1125.rec(e)&&HH.two1125.rec(e).status})),told:CAMP70.events.filter(e=>e.kind==='two1125').map(e=>e.text)})`); console.log('    ', JSON.stringify(r));
    ok(r.own === answer && r.n === 1 && !r.due, 'the answer is kept, and is not owed any more'); ok(r.two.length === 2 && r.two.every(q => q.held === (answer === 'held')), 'both sisters are ' + answer);
    ok(r.two.map(q => q.name).sort().join() === (answer === 'held' ? 'Ana,Juana' : 'Hesa,Tavi'), 'their names: ' + r.two.map(q => q.name)); ok(r.told.length === 1, 'the story notes it once');
    const e = await J('[SISTERS16.err||null,HH.acted16.err||null,HH.supperVoice16.trace().error||null]'); ok(e.every(x => !x), 'nothing threw ' + JSON.stringify(e)); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (e) { ok(false, answer + ' ' + (e && e.stack || e)); } finally { console.log('   ' + Math.round((Date.now() - T0) / 1000) + ' s'); await ctx.close(); }
}
(async () => {
  await new Promise(k => server.listen(0, '127.0.0.1', k)); const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  for (const a of ANSWERS) await one(browser, a); console.log(fails ? fails + ' FAIL' : 'ALL PASS'); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
})();
