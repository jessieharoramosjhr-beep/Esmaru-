/* Her hair in the opening (HH.herHair16, 055zzzzzzzu; docs/research/HAIR-MOTION.md, 10): on the menu it hangs in a lull and lifts in a gust; standing she gathers it with her right hand and lays it over her right shoulder; it
   stays there on the walk home and in the player's hands; it never jumps and never goes through her. Time belongs to the test (tests/own-clock.cjs). Saves a sheet's pictures in qa/opening-hair and looks nothing up in them: look at them.
   Run from the repository root: node tests/opening-hair.cjs (about two minutes). */
'use strict';
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { chromium } = require('playwright'), clock = require('./own-clock.cjs');
const ROOT = path.join(__dirname, '../game'), OUT = path.join(__dirname, '../qa/opening-hair'), SEED = +process.env.SEED || 905357006;
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d); }); });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

/* measured in every step: how far from plumb the back hair hangs, where its tips are for her chest (x right, z behind), how fast the tips go */
const hand = `(()=>{const H=HH.herHair16,W=HH.walkHome16,D=HH.doorsWalk16,Q=window.__seen={menu:[],over:0,walk:0,left:0,deep:1,fast:0,fastAt:null,err:null,shots:{}};let K=0,was=null,cut='',wait=0;const tip=new Float32Array(3);
  return(sec,dt)=>{S.shots16='on';if(!K&&sec>window.__press){K=1;__padDown(0,true)}else if(K===1&&sec>window.__press+.2){K=2;__padDown(0,false)}
    const st=H.st;if(H.err)Q.err=H.err;if(D.live)__padAxis(1,D.trace().t>.4?-1:0);if(!st||!st.live)return false;const x=st.x,B=HU.bones,G=7,N=6,c=W.live?'W'+W.shot:D.live?'play':'menu';Q.shots[c]=(Q.shots[c]||0)+dt;
    tip.fill(0);let a=0;for(let g=1;g<6;g++){const o=(g*N+N-1)*3,p=(g*N+1)*3;for(let i=0;i<3;i++)tip[i]+=x[o+i]/5;a+=Math.atan2(Math.hypot(x[o]-x[p],x[o+2]-x[p+2]),x[p+1]-x[o+1])/5}
    if(!(tip[0]===tip[0]))Q.err='not a number';if(c==='menu'&&!W.live)Q.menu.push(+(a*57.3).toFixed(1));if(c!==cut){was=null;wait=.15}cut=c;wait-=dt;
    if(was&&wait<0){const v=Math.hypot(tip[0]-was[0],tip[1]-was[1],tip[2]-was[2])/dt;if(v>Q.fast){Q.fast=v;Q.fastAt=c+' '+W.t.toFixed(2)}}was=[tip[0],tip[1],tip[2]];
    if(c!=='menu'&&st.clear<Q.deep)Q.deep=st.clear;
    if(/W[3-7]|play/.test(c)){Q.walk+=dt;const m=16,dx=tip[0]-B[m+12],dy=tip[1]-B[m+13],dz=tip[2]-B[m+14],s=st.sc||1,X=(dx*B[m]+dy*B[m+1]+dz*B[m+2])/s/s,Z=(dx*B[m+8]+dy*B[m+9]+dz*B[m+10])/s/s;if(X>.02&&Z<.03)Q.over+=dt;else Q.left=[c,+W.t.toFixed(2),+X.toFixed(3),+Z.toFixed(3)]}
    return window.__until?window.__until(sec,Q):false}})()`;
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const T0 = Date.now(), errors = [], browser = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' }); await clock.install(ctx); await ctx.addInitScript(seed => { window.__seed = seed; localStorage.setItem('hh_ws', '320'); localStorage.setItem('hh_wy', '80'); }, SEED);
  const page = await ctx.newPage(), ev = s => page.evaluate(s => window.__fix111.ev(s), s), J = async s => JSON.parse(await ev('JSON.stringify(' + s + ')')); page.on('pageerror', e => errors.push(e.message)); fs.mkdirSync(OUT, { recursive: true });
  const shot = async n => { await clock.blind(page, false); await clock.play(page, .06, '(t,dt)=>{window.__hand(t,dt);return false}'); await page.waitForTimeout(250); await page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 86, timeout: 240000 }); await clock.blind(page, true); };
  try {
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { timeout: 240000 }); await page.waitForFunction(() => { try { return window.__fix111.ev('HH.titleShore16.live&&HH.titleShore16.frames>=2'); } catch (_) { return false; } }, null, { timeout: 240000, polling: 300 });
    await clock.blind(page, true); await ev('PEOPLE16.preload();S.reduce=false;0'); await page.waitForFunction(() => window.__fix111.ev('PEOPLE16.ready()&&!dirtyChunks.size'), null, { timeout: 120000, polling: 300 }); await page.mouse.move(5, 5);
    await clock.start(page); await ev(`window.__press=26;window.__hand=${hand};0`); const run = async (secs, until) => { await ev(`window.__until=${until || 'null'};0`); return clock.play(page, secs, '(t,dt)=>window.__hand(t,dt)'); };
    await run(26); let q = await J('window.__seen'); const m = q.menu.slice(20).sort((a, b) => a - b), lo = m[m.length * .1 | 0], hi = m[m.length * .9 | 0]; ok(lo < 32 && hi > lo + 14 && hi < 88, `on the menu it hangs in a lull and lifts in a gust: ${lo} to ${hi} degrees from plumb`);
    for (const [n, a] of [['1-gather', 1.6], ['2-round', 2.45], ['3-down', 3.3], ['4-stands', 4.6]]) { await run(30, `()=>HH.walkHome16.shot===2&&HH.walkHome16.t>=${a}`); await shot(n); }
    ok(await run(8, `()=>HH.walkHome16.shot===4&&HH.walkHome16.t>2`), 'she walks by the foam'); await shot('5-foam'); ok(await run(60, `(s,q)=>HH.doorsWalk16.live&&HH.doorsWalk16.trace().t>3`), 'and on, into the player\'s hands'); await shot('6-hers');
    q = await J('window.__seen'); console.log('   ', ((Date.now() - T0) / 1000 | 0) + ' s;', JSON.stringify({ shots: q.shots, over: q.over, walk: q.walk, left: q.left, fast: +q.fast.toFixed(2), at: q.fastAt, deep: +q.deep.toFixed(3) }));
    ok(q.over > q.walk * .97, `it stays over her right shoulder on the way home (${q.over.toFixed(1)} of ${q.walk.toFixed(1)} s)`); ok(q.fast < 3.2, `it never jumps (${q.fast.toFixed(2)} m/s at most, ${q.fastAt})`); ok(q.deep > -.03, `it does not go through her (${q.deep.toFixed(3)} m)`); ok(!q.err, 'nothing failed inside it ' + q.err); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (e) { ok(false, String(e && e.stack || e).slice(0, 500) + ' ' + errors.slice(0, 3).join(' | ')); }
  await browser.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'PASS her hair in the opening'); process.exit(fails ? 1 : 0);
})();
