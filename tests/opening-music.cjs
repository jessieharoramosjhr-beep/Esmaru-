/* Jessie's two songs in the opening (work sheet 89; HH.opening16, 055zzzzzzzt; docs/opening-music.md), played on the virtual Xbox controller.
     WAY=now    The Story is pressed after three seconds: On the Rock gives way to The Worn Path as she gets up, the walk is one piece of music through every cut and into the player's hands, and it is gone before her first word
     WAY=stay   somebody stays on the menu: the song ends, the sea has the picture for forty seconds, the song comes once more
     WAY=pause  Start while The Worn Path plays: it stands still, and goes on from the same place
     WAY=off    sound at 0, then "Island soundtrack" off: no song at all, and nothing fails
   Time belongs to the test (tests/own-clock.cjs); a song itself runs in real time. Run from the repository root: WAY=now node tests/opening-music.cjs (all without WAY, about a minute each). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { chromium } = require('playwright'), clock = require('./own-clock.cjs');
const ROOT = path.join(__dirname, '../game'), SEED = +process.env.SEED || 905357006, WAYS = (process.env.WAY || 'now,stay,pause,off').split(',');
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d); }); });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
/* watches in every step: how loud each song is and what she does; presses The Story at __press and walks on */
const hand = `(()=>{const M=HH.opening16,W=HH.walkHome16,D=HH.doorsWalk16,Q=window.__seen={first:null,power:[],starts:0,shot1:null,both:0,back:0,at:0,after:0,joined:null,line:null,err:null};let K=0;return(sec,dt)=>{S.shots16='on';
  if(!K&&sec>window.__press){K=1;__padDown(0,true)}else if(K===1&&sec>window.__press+.2){K=2;__padDown(0,false)}
  const t=M.trace(),d=D.live?D.trace():null;if(t.err)Q.err=t.err;if(t.rock>0&&Q.first==null)Q.first=sec;if(W.live&&W.shot>=1&&Q.shot1==null)Q.shot1=sec;
  if(t.rock>.02&&t.path>.02){Q.both+=dt;Q.power.push(+(Math.sin(t.rock*Math.PI/2)**2+Math.sin(t.path*Math.PI/2)**2).toFixed(2))}
  if(t.pathAt!=null){if(t.pathAt<Q.at-.05)Q.back++;Q.at=t.pathAt}
  if(d){if(Q.joined==null)Q.joined=[sec,t.path];if(Q.line==null&&d.said.length)Q.line=[sec,t.path,t.rock,t.pathAt];else if(Q.line&&(t.rockAt!=null||t.pathAt!=null))Q.after++;__padAxis(1,d.t>.4?-1:0)}
  return window.__until?window.__until(sec,t,d,Q):false}})()`;
async function one(browser, way) {
  const T0 = Date.now(), errors = [], ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' }); await clock.install(ctx); await ctx.addInitScript(seed => { window.__seed = seed; localStorage.setItem('hh_ws', '320'); localStorage.setItem('hh_wy', '80'); }, SEED);
  const page = await ctx.newPage(), ev = s => page.evaluate(s => window.__fix111.ev(s), s), J = async s => JSON.parse(await ev('JSON.stringify(' + s + ')')); page.on('pageerror', e => errors.push(e.message));
  try {
    console.log('== ' + way); await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { timeout: 240000 }); await page.waitForFunction(() => { try { return window.__fix111.ev('HH.titleShore16.live&&HH.titleShore16.frames>=2'); } catch (_) { return false; } }, null, { timeout: 240000, polling: 300 });
    if (way === 'off') await ev('S.volume=0;0'); await clock.blind(page, true); await ev('PEOPLE16.preload();S.reduce=false;0'); await page.waitForFunction(() => window.__fix111.ev('PEOPLE16.ready()&&!dirtyChunks.size'), null, { timeout: 120000, polling: 300 }); await page.mouse.move(5, 5);
    await clock.start(page); await ev(`window.__press=${way === 'stay' ? 1e9 : 3};window.__hand=${hand};0`); const run = async (secs, until) => { await ev(`window.__until=${until || 'null'};0`); return clock.play(page, secs, '(t,dt)=>window.__hand(t,dt)'); }, seen = () => J('window.__seen');
    if (way === 'now') {
      ok(await run(80, `(s,t,d,q)=>q.line&&s>q.line[0]+6`), 'she speaks on the path'); const q = await seen(), log = await J('HH.opening16.log');
      ok(q.first != null && q.first < 3, `On the Rock is there with the menu (after ${q.first && q.first.toFixed(1)} s)`); ok(log.filter(l => l[0] === 'path').length === 1 && log.filter(l => l[0] === 'rock').length === 1, 'each song starts once: ' + log.map(l => l[0]).join());
      ok(q.both > 1 && q.power.every(p => p > .75 && p < 1.25), `one goes as the other comes, never a hole or a swell (${q.both.toFixed(1)} s, power ${Math.min(...q.power)} to ${Math.max(...q.power)})`); ok(!q.back, 'The Worn Path never begins again at a cut');
      ok(q.joined && q.joined[1] > .95, 'it is still there when the player has her'); ok(q.line && q.line[1] === 0 && q.line[2] === 0, `it is gone before her first word (${q.line && q.line.slice(1).join()})`); ok(!q.after, 'and nothing comes after it'); ok(!q.err, 'nothing failed inside it ' + q.err);
    }
    if (way === 'stay') {
      ok(await run(10, `(s,t)=>t.rock>=1`), 'the song is there'); await ev(`{const a=window.__el=HH.opening16.a.p.a;Object.defineProperty(a,'ended',{configurable:true,get:()=>true})}0`); await run(.1); await ev('window.__el&&delete window.__el.ended;0'); await run(1); let t = await J('HH.opening16.trace()'); ok(t.rockAt == null && t.wait > 30, `it ends, and the sea has the picture (${t.wait} s)`); await run(30); t = await J('HH.opening16.trace()'); ok(t.rockAt == null, 'thirty seconds later still only the sea'); const s = await run(14, `(s,t)=>t.rock>.9`); ok(!!s, 'then it comes once more'); ok(!t.err, 'nothing failed inside it ' + t.err);
    }
    if (way === 'pause') {
      ok(await run(80, `(s,t,d)=>d&&d.t>.7`), 'the player has her'); const a = await J('HH.opening16.trace()'); ok(a.path > .5, 'and The Worn Path plays (' + a.path + ')'); await page.evaluate(() => window.__padDown(9, true)); await clock.play(page, .3, '()=>false'); await page.evaluate(() => window.__padDown(9, false)); await clock.play(page, .3, '()=>false'); const p0 = await J('({...HH.opening16.trace(),quiet:HH.opening16.b.p.a.paused,open:HH.story16.open})'); ok(p0.open === 'pause' && p0.quiet, 'Start: it stands still (' + p0.open + ', ' + p0.quiet + ', ' + await ev(`JSON.stringify([!!PAD.prev&&PAD.prev[9],HH.doorsWalk16.trace().state,HH.doorsWalk16.trace().t,paused])`) + ')'); await page.waitForTimeout(1500); await clock.play(page, 8, '()=>false'); const p1 = await J('({...HH.opening16.trace(),quiet:HH.opening16.b.p&&HH.opening16.b.p.a.paused})'); ok(p1.quiet && p1.pathAt === p0.pathAt && p1.path === p0.path, `eight seconds later it is where it was (${p0.pathAt}, ${p1.pathAt})`);
      await page.evaluate(() => window.__padDown(0, true)); await clock.play(page, .2, '()=>false'); await page.evaluate(() => window.__padDown(0, false)); await clock.play(page, .4, '()=>false'); await page.waitForTimeout(500); const c = await J('({...HH.opening16.trace(),quiet:HH.opening16.b.p&&HH.opening16.b.p.a.paused})'); ok(!c.quiet && c.pathAt > p1.pathAt && c.pathAt - p1.pathAt < 3, `A: it goes on from there (${c.pathAt})`); ok(await run(40, `(s,t,d,q)=>!!q.line`), 'she speaks'); const q = await seen(); ok(q.line[1] === 0, 'and it is gone by then'); ok(!q.err, 'nothing failed inside it ' + q.err);
    }
    if (way === 'off') { await run(2.5); const level = 'HH.opening16.a.p?(HH.opening16.a.p.g?HH.opening16.a.p.g.gain.value:HH.opening16.a.p.a.volume):0'; ok(await J(level) === 0, 'volume turned to 0: the song on the menu is silent'); await ev('S.volume=.8;S.music=false;0'); await run(.2); ok(await J(level) === 0, 'soundtrack off: silent too'); ok(await run(80, `(s,t,d,q)=>!!q.line`), 'she gets up, walks and speaks'); const t = await J('({...HH.opening16.trace(),log:HH.opening16.log.filter(l=>l[0]==="path").length})'); ok(!t.log, 'and no song on the walk'); ok(!t.err, 'nothing failed inside it ' + t.err); }
    ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log('    ' + ((Date.now() - T0) / 1000 | 0) + ' s');
  } catch (e) { ok(false, way + ': ' + String(e && e.stack || e).slice(0, 500) + ' ' + errors.slice(0, 3).join(' | ')); }
  await ctx.close();
}
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  for (const w of WAYS) await one(browser, w); await browser.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'PASS the opening music: ' + WAYS.join(', ')); process.exit(fails ? 1 : 0); })();
