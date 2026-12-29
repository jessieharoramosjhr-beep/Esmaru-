/* Four Doors (work sheets 71 to 73; HH.doorsWalk16, 055zzzzzzzq), from the title to supper on the virtual Xbox controller: her rock, her walk home while everything loads, the path past three doors nobody
   opens, the one with the light on, the black, the name of the game, and her people round the fire. The script: docs/scripts/lisuna/day-01/four-doors/ ("Every way a player might play it", section 11;
   "It is done when", section 15). Time belongs to the test (tests/own-clock.cjs), so seconds are the player's, and nothing is drawn but the pictures in qa/four-doors.
     WAY=walk   straight home: knocks twice .62 s apart, waits, goes on
     WAY=slow   the loading takes 40 seconds longer; knocks 1.1 s apart
     WAY=leave  goes away from the third door before the wait is over
     WAY=pass   walks past it without knocking (she says so, and he turns back)
     WAY=third  knocks again and again
     WAY=tied   tries the tied door
     WAY=idle   stands still for half a minute
     WAY=skip   holds Y
     WAY=pause  Start in the middle of a line, ten seconds, and on; then the page is hidden for a while
     WAY=quiet  voices off: every caption keeps its time
     WAY=again  closes the page half-way down the path; Continue
     WAY=eyes   first person
     WAY=touch  a thumb on the glass and taps on the door, no controller
   Run from the repository root: WAY=walk,leave node tests/four-doors.cjs (all of them without WAY; SEED=4242 for another island; about two minutes each). PIX=1 saves the pictures. */
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), http = require('node:http'), { chromium } = require('playwright'), clock = require('./own-clock.cjs');
const ROOT = path.join(__dirname, '../game'), OUT = path.join(__dirname, '../qa/four-doors'), SEED = +process.env.SEED || 905357006, PIX = !!process.env.PIX, WAYS = (process.env.WAY || 'walk,slow,leave,pass,third,tied,idle,skip,pause,quiet,again,eyes,touch').split(',');
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d); }); });
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

/* the player. o: which way. Returns true when the supper has been going for four seconds */
const hand = `(()=>{const o=window.__way,D=HH.doorsWalk16,W=HH.walkHome16,Q=window.__seen={black:0,words:[],jump:0,cut:null,lines:[],film:0,stood:0,held:0,shots:[]},K={kt:-9,k:0,stay:0,sy:0};const wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));let was=null,at0=0,film=null,wasFilm=false,met=0;
  const dialog=()=>document.getElementById('secondKnock'),clear=e=>{let o=1;for(;e&&e.nodeType===1;e=e.parentElement)o*=+getComputedStyle(e).opacity;return o},seen=()=>{const d=dialog(),w=[];if(d&&W.live!==true)for(const e of d.querySelectorAll('*'))if(!e.children.length&&e.textContent.trim()&&e.getClientRects().length&&clear(e)>.05&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[hidden]')&&!(e.tagName==='B'&&!e.className)/* told to go: it fades on the browser's own clock, which stands still here */)w.push(e.textContent.trim().slice(0,60));return w};
  return (sec,dt)=>{S.shots16=o==='eyes'?'off':'on';if(o==='quiet')S.volume=0;if(!K.go){K.go=1;if(o==='slow')W.held=1}
    if(!K.menu&&sec>1.5){K.menu=1;if(o==='touch')document.getElementById('newCampaign70').click();else __padDown(0,true)}else if(K.menu===1&&sec>1.7){K.menu=2;__padDown(0,false);K.at=sec}
    if(W.live){wasFilm=true;Q.film+=dt;Q.shot=W.shot;const last=Q.shots[Q.shots.length-1];if(!last||last[0]!==W.shot)Q.shots.push([W.shot,+sec.toFixed(2)]);if(W.v<.02&&W.shot>2)Q.stood+=dt;if(W.held&&Q.film>40){W.held=0;Q.freed=sec}film={s:W.s,v:W.v}}
    const t=D.live?D.trace():null;let y=0,x=0,X=false,Y=false;
    if(t){if(!met){met=1;Q.cut={sec:+sec.toFixed(2),from:W.from&&{x:W.from.x,z:W.from.z,yaw:W.from.yaw},at:{x:P.x,z:P.z,yaw:P.yaw},v:+Math.hypot(P.vx,P.vz).toFixed(2)}}
      const gone=sec-at0;if(gone>.1001||Q.cut&&sec-Q.cut.sec<1)was=null;/* in the first moment the last picture of the film lies over it and melts */at0=sec;if(was&&t.state!=='TITLE'){const j=Math.hypot(P.x-was.x,P.z-was.z)-1.5*gone;/* what she moved beyond a walk in that time */if(j>Q.jump){Q.jump=j;Q.jumpAt=[+sec.toFixed(2),t.state,t.view,+P.x.toFixed(2),+P.z.toFixed(2),+j.toFixed(3)]}}was={x:P.x,z:P.z};if(t.state!=='TITLE'&&t.black>.02&&!(t.state==='HOME'&&t.said.includes(9)))Q.black+=dt;
      const s=t.state;y=1;if(s==='PATH'&&t.t<.4)y=0;
      if(s==='DOOR'){
        if(o==='pass'&&!t.said.includes(11)&&t.t-(K.d0=K.d0||t.t)>7){y=t.view===''?1:-1}
        else if(t.view==='door'){y=0;K.vt=(K.vt||0)+dt;const gap=o==='slow'?1.1:.62;if(o!=='pass'||t.said.includes(11)){if(!t.knocks.length&&!t.cur&&K.vt>1.5&&!K.k){X=true;K.k=1;K.kt=sec}else if(K.k===1&&t.knocks.length&&sec-K.kt>gap){X=true;K.k=2;K.kt=sec}}}
        else if(t.view==='wait'){y=0;if(o==='third'&&sec-K.kt>1.6){X=true;K.kt=sec}}
        else if(t.view==='path'){y=0;if(t.said.includes(8)&&!t.cur){K.stay+=dt;if(K.stay>1.2)y=1}}
        if(o==='leave'&&t.said.includes(5)&&!t.said.includes(8))y=-1;
      }
      if(s==='SLIT'||s==='TITLE')y=0;if(s==='HOME'&&t.view==='edge')y=t.said.includes(9)&&!t.cur?1:0;
      if(o==='skip'&&s==='RUIN'){Y=true;y=0}
      if(o==='idle'&&s==='TIED'&&!t.said.includes(13))y=0;
      if(o==='tied'&&s==='TIED'&&!t.said.includes(10)){const q=HH.fourDoors16.H[1],dx=q.cx-P.x,dz=q.cz+5-P.z;if(Math.abs(dx)<7){const a=wrapA(Math.atan2(-dx,-dz)-P.yaw);K.q=wrapA((K.q||0)-Math.max(-1,Math.min(1,a))*dt*3);x=Math.sin(K.q);y=Math.cos(K.q)}}/* the stick points in the picture, not from her body: it is turned until she goes there */
      if(o==='eyes'&&y>.5&&/PATH|RUIN|TIED|HOME/.test(s)&&!t.leading){const w=HH.herShore16.path,n=w.length/2,i=Math.min(n-1,n-t.N+t.at+4),q={x:w[i*2],z:w[i*2+1]},a=wrapA(Math.atan2(-(q.x-P.x),-(q.z-P.z))-P.yaw);x=Math.max(-1,Math.min(1,-a*1.4));y=Math.abs(a)>1.2?.15:1}   /* in her own eyes the stick turns her, and somebody who plays looks where the path goes */
      if(o==='tied'&&t.said.includes(10)&&!t.cur&&(s==='TIED'||s==='HOME')){const w=HH.herShore16.path,n=w.length/2,i=Math.min(n-1,n-t.N+t.at+4),q={x:w[i*2],z:w[i*2+1]};if((K.out=(K.out||0)+dt)<3.5){if(K.o0==null)K.o0=P.z;x=0;y=-1;K.q=0;Q.out=Math.max(Q.out||0,P.z-K.o0)}/* she stands in a doorway and sees it with her own eyes: the stick pulled back turns her round, and she walks out */else if(t.far>1.2||K.back>0){K.back=t.far>.7?1:0;const a=wrapA(Math.atan2(-(q.x-P.x),-(q.z-P.z))-P.yaw);K.q=wrapA((K.q||0)-Math.max(-1,Math.min(1,a))*dt*1.6);x=Math.sin(K.q);y=Math.cos(K.q)}else K.q=0}
      if(Q.lines.length!==t.said.length)Q.lines.push([t.said[t.said.length-1],+sec.toFixed(2),t.state,+t.left.toFixed(1)]);
      if(!t.said.length||t.state==='TITLE'&&t.black>=.98){for(const w of seen())if(!Q.words.includes(w))Q.words.push(w)}
      if(t.view)Q.views=(Q.views||new Set()).add(t.view);if(t.err)Q.err=t.err;
    }else if(met){const m=HH.birthday16.trace&&HH.birthday16.trace();Q.supper=m&&m.time;if(m&&m.time>4)return true}
    K.sy+=(y-K.sy)*(1-Math.exp(-dt*9));K.sx=(K.sx||0)+(x-(K.sx||0))*(1-Math.exp(-dt*9));
    if(o==='touch'){window.__thumb&&window.__thumb(Math.abs(K.sy)<.05?0:K.sy,X)}
    else{__padAxis(1,Math.abs(K.sy)<.03?0:-K.sy);__padAxis(0,Math.abs(K.sx)<.03?0:K.sx);__padDown(2,X||sec-K.kt<.08&&K.k>0||o==='third'&&sec-K.kt<.08);__padDown(3,Y)}
    return window.__until?window.__until(t,sec,Q):false}})()`;
/* a thumb on the left of the glass, as a phone sends it, and a tap in the middle for the door */
const thumb = `(()=>{let on=false,id=7;const held={},cap=Element.prototype.setPointerCapture;Element.prototype.setPointerCapture=function(i){try{cap.call(this,i)}catch(_){}};   /* these fingers are made up: the page has never heard of them */
  const root=()=>document.getElementById('secondKnock'),send=(type,x,y,i)=>{const r=root();if(!r)return;const e=type==='pointerdown'?held[i]=document.elementFromPoint(x,y)||r:held[i]||r;   /* a finger that went down on the stick belongs to the stick until it is lifted */e.dispatchEvent(new PointerEvent(type,{pointerId:i,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,bubbles:true,cancelable:true,buttons:type==='pointerup'?0:1}))};
  window.__thumb=(k,tap)=>{const st=document.getElementById('stick16'),b=st&&st.getBoundingClientRect(),h=innerHeight,x=b?b.left+b.width/2:130,y=b?b.top+b.height/2:h*.72;if(k&&!on){on=true;send('pointerdown',x,y,id)}if(on&&k)send('pointermove',x,y-k*62,id);if(on&&!k){on=false;send('pointermove',x,y,id);send('pointerup',x,y,id)}if(tap){send('pointerdown',innerWidth*.62,h*.4,11);send('pointerup',innerWidth*.62,h*.4,11)}};return 1})()`;

async function one(browser, way) {
  const T0 = Date.now(), errors = [], ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block', hasTouch: way === 'touch' });
  if (way === 'touch') await ctx.addInitScript(() => localStorage.setItem('test_no_pad', '1'));   /* before the clock, which brings the controller */
  await clock.install(ctx); await ctx.addInitScript(([seed, way]) => { window.__seed = seed; window.__way = way; localStorage.setItem('hh_ws', '320'); localStorage.setItem('hh_wy', '80'); }, [SEED, way]);
  const page = await ctx.newPage(), ev = s => page.evaluate(s => window.__fix111.ev(s), s), J = async s => JSON.parse(await ev('JSON.stringify(' + s + ')')); page.on('pageerror', e => { if (!/Access is denied for this document/.test(e.message)) errors.push(e.message); }); page.on('console', m => { if (m.type() === 'error' && !/favicon|404|net::ERR/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  const ready = async () => { await page.waitForFunction(() => { try { return window.__fix111.ev('HH.titleShore16.live&&HH.titleShore16.frames>=2'); } catch (_) { return false; } }, null, { timeout: 240000, polling: 300 });
    await clock.blind(page, true); await ev('PEOPLE16.preload();S.reduce=false;0'); await page.waitForFunction(() => window.__fix111.ev('PEOPLE16.ready()&&!dirtyChunks.size'), null, { timeout: 120000, polling: 300 }); };
  const shot = async n => { if (!PIX) return; fs.mkdirSync(OUT, { recursive: true }); await clock.blind(page, false); await clock.play(page, .06, '()=>false'); await page.screenshot({ path: path.join(OUT, `${way}-${n}.jpg`), type: 'jpeg', quality: 86, timeout: 240000 }); await clock.blind(page, true); };
  try {
    console.log('== ' + way + ' · island ' + SEED); await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { timeout: 240000 }); await ready(); await page.mouse.move(5, 5); if (way === 'touch') await ev(thumb);
    await clock.start(page); let H = hand; const until = s => ev(`window.__until=${s};0`), run = async secs => { const r = await clock.play(page, secs, H); H = '(t,dt)=>window.__hand(t,dt)'; return r; }; await ev(`window.__hand=${hand};0`); H = '(t,dt)=>window.__hand(t,dt)';
    if (way === 'pause') {
      await until(`(t)=>!!t&&t.cur==='lisuna_doors_03'&&t.playing.some(p=>p[0]==='lisuna_doors_03'&&p[1]>1)`); ok(await run(120), 'she is in the middle of a line'); const a = await J('HH.doorsWalk16.trace()'), p = await J('({x:P.x,z:P.z})');
      await page.evaluate(() => window.__padDown(9, true)); await clock.play(page, .3, '()=>false'); await page.evaluate(() => window.__padDown(9, false)); ok(await page.$eval('#pause16', e => !e.hidden && /Resume/.test(e.textContent) && /Walk home/.test(e.textContent)).catch(() => false), 'Start opens her pause, and it says Walk home');
      let still = false; for (let i = 0; i < 20 && !still; i++) { await page.waitForTimeout(250); await clock.play(page, .05, '()=>false'); /* a timer may wake the sound; the pause puts it to sleep again in its next picture */ still = await ev('AC.state') === 'suspended'; if (!still) { await page.waitForTimeout(60); still = await ev('AC.state') === 'suspended'; } } ok(still, 'the sound stands still with it'); await clock.play(page, 10, '()=>false'); const b = await J('HH.doorsWalk16.trace()'); ok(Math.abs(b.t - a.t) < .5 && b.cur === a.cur, `ten seconds later it is the same moment of the same line (${a.t} and ${b.t})`); await shot('pause');
      await page.evaluate(() => window.__padDown(0, true)); await clock.play(page, .2, '()=>false'); await page.evaluate(() => window.__padDown(0, false)); await clock.play(page, .3, '()=>false'); const c = await J('HH.doorsWalk16.trace()'), v0 = a.playing.find(v => v[0] === a.cur), v1 = c.playing.find(v => v[0] === a.cur);
      ok(c.cur === a.cur && v1 && v1[1] - v0[1] < 1.2, `A goes on with the same word (${v0 && v0[1]} s into the take, then ${v1 && v1[1]})`); await until('null');
      await ev(`Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));0`); await page.waitForTimeout(400); await ev(`delete document.hidden;delete document.visibilityState;document.dispatchEvent(new Event('visibilitychange'));0`); await clock.play(page, .2, '()=>false'); const d = await J('HH.doorsWalk16.trace()'); ok(d.live && !d.err, 'the page hidden and back: she is still on the path');
    }
    if (way === 'again') {
      await until(`(t)=>!!t&&t.state==='TIED'`); ok(await run(120), 'she is at the tied door'); await page.evaluate(() => window.dispatchEvent(new Event('pagehide'))); await page.waitForTimeout(1500); await page.goto('about:blank'); await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { timeout: 240000 }); await page.waitForFunction(() => { try { return window.__fix111.ev('HH.titleShore16.frames>=2') && !!document.querySelector('#m94 button'); } catch (_) { return false; } }, null, { timeout: 240000, polling: 300 });
      const labels = await page.$$eval('#m94 button', b => b.filter(x => x.getClientRects().length).map(x => x.textContent.replace(/\s+/g, ' ').trim())); ok(/^Continue/.test(labels[0] || ''), 'the menu opens on Continue: ' + labels.join(' | '));
      await page.evaluate(() => [...document.querySelectorAll('#m94 button')].find(b => /^Continue/.test(b.textContent.trim())).click()); await page.waitForFunction(() => { try { return window.__fix111.ev('HH.doorsWalk16.live&&!!HH.doorsWalk16.trace().state'); } catch (_) { return false; } }, null, { timeout: 240000, polling: 200 }); const t = await J('HH.doorsWalk16.trace()'); ok(t.state === 'PATH' && t.at < 14, 'Continue puts her on the path before the first door (' + t.state + ', point ' + t.at + ')'); await clock.blind(page, true); await page.mouse.move(5, 5); await clock.start(page); await ev(`window.__hand=${hand};0`);
    }
    if (PIX && way === 'walk') for (const [n, s] of [['1-path', `(t)=>!!t&&t.t>2.5`], ['2-ruin', `(t)=>!!t&&t.view==='ruin'&&t.cur`], ['3-tied', `(t)=>!!t&&t.view==='tied'`], ['4-door', `(t)=>!!t&&t.view==='door'&&t.said.includes(5)`], ['5-wait', `(t)=>!!t&&t.view==='wait'`], ['6-slit', `(t)=>!!t&&t.view==='slit'`], ['7-lit', `(t)=>!!t&&t.view==='lit'`], ['8-edge', `(t)=>!!t&&t.view==='edge'&&t.said.includes(9)`]]) { await until(s); if (await run(60)) await shot(n); }
    await until('null'); const end = await run(260), q = await ev(`(()=>{const q=window.__seen,t=HH.doorsWalk16.trace();return JSON.stringify({...q,views:[...(q.views||[])],t,film0:HH.walkHome16.err,cuts:HH.walkHome16.cuts})})()`).then(JSON.parse), t = q.t, said = t.said.filter(n => typeof n === 'number');
    console.log('   ', ((Date.now() - T0) / 1000 | 0) + ' s;', JSON.stringify({ film: +q.film.toFixed(1), shots: q.shots, cut: q.cut, lines: q.lines, knocks: t.knocks, late: t.late, mem: t.mem, views: q.views, jump: q.jumpAt, stood: +q.stood.toFixed(1), words: q.words }));
    ok(end, 'it ends in the supper, which goes on (' + q.supper + ' s)'); ok(!t.err && !q.err && !q.film0, 'nothing failed inside it ' + (t.err || q.err || q.film0 || '')); ok(t.mem.done === true, 'the save knows it is done'); ok(await J('SISTERS16.due()'), 'nobody has asked what Mateo owns: that comes with him, at the end of the night'); ok(q.black < .05, 'no black before the last door'); ok(q.jump < .08 /* the corner of a bank may push her aside by a hand's breadth */, `she never jumps (at most ${q.jump.toFixed(3)} m further in one step than a walk goes)`);
    if (way !== 'again') { ok(q.cut && q.cut.from && Math.hypot(q.cut.from.x - q.cut.at.x, q.cut.from.z - q.cut.at.z) < .1, 'the player gets her where the film left her'); ok(q.words.filter(w => !/Esmaru|Those Who Come Home|^\u275a\u275a$/.test(w)).length === 0, 'not one word on the screen before she speaks, and only the name of the game after: ' + q.words.join(' · ')); }
    for (const [n, at] of t.late) { const row = await J(`(()=>{const v=HH.doorsWalk16.lines&&Object.values(HH.doorsWalk16.lines).find(l=>l.n===${JSON.stringify(n)});return v?v.at:null})()`); if (row != null) ok(Math.abs(at - row) <= .1, `the late word of ${n} comes at the catch in the voice (${at}, ${row})`); }
    const has = (...n) => n.every(i => said.includes(i)), order = n => said.indexOf(n);
    if (['walk', 'slow', 'quiet', 'again', 'eyes', 'touch', 'pause'].includes(way)) { ok(has(1, 2, 3, 4, 5, 6, 7, 8, 9) && [1, 2, 3, 4, 5, 6, 7, 8, 9].every((n, i) => said[i] === n), 'her nine lines in their order: ' + said.join()); ok(t.knocks.length === 2, 'two knocks'); const ivo = q.lines.find(l => l[0] === 'ivo'); ok(ivo && ivo[3] <= 20.5 && ivo[3] > 16, 'Ivo is heard as the lit door comes in sight, ' + (ivo && ivo[3]) + ' m from it'); }
    if (way === 'walk' || way === 'slow') { const g = way === 'slow' ? 1.1 : .62; ok(Math.abs(t.mem.gap - g) < .08, `the pause between her knocks is kept for tonight (${t.mem.gap})`); }
    if (way === 'walk') ok(q.stood < 1, 'nothing to wait for: she never stops on the way'); if (way === 'slow') ok(q.stood > 5 && q.film > 40, `loading 40 s longer: she stands (${q.stood.toFixed(1)} s of it) and walks on`);
    if (way === 'leave') ok(has(5) && t.mem.gap != null, 'she leaves, and the evening goes on: ' + said.join()); if (way === 'pass') ok(has(11) && order(11) >= 0, 'walking past the third door, she says so: ' + said.join());
    if (way === 'third') ok(has(12) && t.knocks.length === 2 && t.mem.third === true, 'the third time her hand stops short of the wood, and she says why: ' + said.join()); if (way === 'tied') { ok(q.out > .5, `she gets out of the doorway again (${(q.out || 0).toFixed(2)} m in 3.5 s)`); ok(has(10) && t.mem.tied === true, 'the tied door: her hand stops short, and she says why: ' + said.join()); }
    if (way === 'idle') ok(has(13), 'standing still, she remembers who waits: ' + said.join()); if (way === 'skip') ok(!has(5) && t.mem.gap === .34, 'Y held: the name of the game and supper');
    ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (e) { ok(false, way + ': ' + String(e && e.stack || e).slice(0, 600) + ' ' + errors.slice(0, 3).join(' | ')); try { console.log('    ', await ev('JSON.stringify([HH.walkHome16.err,HH.walkHome16.shot,HH.doorsWalk16.trace(),window.__seen&&window.__seen.lines])')); } catch (_) {} }
  await ctx.close();
}
(async () => { await new Promise(r => server.listen(0, '127.0.0.1', r)); const browser = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  for (const w of WAYS) await one(browser, w); await browser.close(); server.close(); console.log(fails ? fails + ' FAILED' : 'PASS four doors: ' + WAYS.join(', ')); process.exit(fails ? 1 : 0); })();
