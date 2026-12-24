/* Caves, played on the virtual Xbox controller with the Esmaru body layout (BODYPAD16) and the pine torch (TORCH16).
   Jessie (16 Dec): "play inside of the caves, testing with controller and build both systems as you play".
   The run: the dev tools (DEV16) put him at a cave mouth by day · the torch is made in the satchel, put in hand from the
   body wheel (hold D-pad up, point left) and lit with Y at a campfire · he walks in on the left stick along the real
   tube route (CAVES16 tube points) to the chamber, jumping (A) when the floor steps up · under rock the lit torch keeps
   the dark line quiet · LT holds it high (more light on the walls) · B crouches under the low roof · A jumps in the
   chamber · L3 + R3 Eagle Eye · View opens the map on the Underground layer with the walked tunnels (CAVEMAP16), X
   shows the surface · putting the torch away leaves him in the dark and he says so.
   Shots in qa/caves-play. Run: node tests/caves-play.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.SEED = process.env.SEED || '431528174'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'caves-play'); fs.mkdirSync(OUT, { recursive: true });
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 2400000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  page.on('pageerror', e => console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 4).join(' / ').slice(0, 500)));
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 60000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const wait = ms => page.waitForTimeout(ms);
  const frames = n => page.evaluate(n => new Promise(r => { let k = 0; const f = () => ++k >= n ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }), n);
  const press = async (i, ms) => { ms = ms || 140; if (ms < 400) return page.evaluate(([i, ms]) => window.__padPress(i, ms), [i, ms]);
    await page.evaluate(i => window.__padDown(i, true), i); await Promise.all([page.waitForTimeout(ms), frames(Math.ceil(ms / 80) + 2)]); await page.evaluate(i => window.__padDown(i, false), i); await frames(1); };
  const down = (i, v) => page.evaluate(([i, v]) => window.__padDown(i, v), [i, v]);
  const axis = (a, v) => page.evaluate(([a, v]) => window.__padAxis(a, v), [a, v]);
  const until = async (expr, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await wait(400); } return false; };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  const clear = async () => { for (let i = 0; i < 8; i++) { const b = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|Not now|Got it|OK)\b/i.test(b.textContent.trim())); if (b) { b.click(); return true; } return false; }).catch(() => false); if (!b) break; await wait(400); } };
  const shut = () => G(`(()=>{try{const p=document.getElementById('pie');if(p&&!p.classList.contains('hidden')){p.classList.add('hidden');inMenu=false}}catch(_){}try{closePanel()}catch(_){}try{if(MAP8.open)map8Close()}catch(_){}try{if(MAP113.open)bbMapClose113()}catch(_){}return 1})()`);
  for (let i = 0; i < 25; i++) { if (await free() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  await clear();
  ok(await J(`BODYPAD16.layout()`) === 'esmaru', 'the Esmaru layout is on');
  await G(`(()=>{DEV16.setOn(true);DEV16.god=true;DEV16.needs=true;DEV16.setHour(11);try{WX.r=0}catch(_){}return 1})()`);   /* the dev tools: he cannot die here, and it is late morning */

  /* the route: the entrance tube of the first mouth, from the daylight to its chamber */
  const R = await J(`(()=>{const m=CAVES16.mouths[0];if(!m)return null;const c=CAVES16.chambers[m.chamber];const T=CAVES16.tubes.filter(t=>t.tag==='entrance'&&t.pts).map(t=>({t,d:Math.min(Math.hypot(t.a[0]-m.x,t.a[1]-m.z),Math.hypot(t.b[0]-m.x,t.b[1]-m.z))})).sort((a,b)=>a.d-b.d)[0];if(!T)return {m,c,pts:null};let p=T.t.pts.map(q=>[+q[0].toFixed(2),+q[1].toFixed(2),q[2]]);if(Math.hypot(p[0][0]-m.x,p[0][1]-m.z)>Math.hypot(p[p.length-1][0]-m.x,p[p.length-1][1]-m.z))p=p.reverse();return {m,c:{x:c.x,z:c.z,f:c.f,roof:c.roof,rx:c.rx,rz:c.rz},pts:p}})()`);
  ok(R && R.pts && R.pts.length > 3, 'a mouth and its entrance tube route: ' + (R && R.pts ? R.pts.length + ' points, mouth ' + R.m.x + ',' + R.m.z + ' chamber ' + R.c.x + ',' + R.c.z : JSON.stringify(R)));
  if (!R || !R.pts) { console.log('CAVES-PLAY FAILED (no route)'); process.exit(1); }
  /* stand in the daylight just outside the mouth, facing in */
  const out = R.pts[0], nx = R.pts[Math.min(3, R.pts.length - 1)];
  await G(`(()=>{const dx=${out[0] - nx[0]},dz=${out[1] - nx[1]},l=Math.hypot(dx,dz)||1;DEV16.go(${out[0]}+dx/l*3,${out[1]}+dz/l*3);P.yaw=Math.atan2(dx/l,dz/l);P.pitch=-.12;return 1})()`);
  await frames(6); await shot('1-at-the-mouth');

  /* the torch: made in the satchel, put in hand from the body wheel, lit with Y at a campfire */
  const made = await J(`(()=>{const r=RECIPES.find(r=>r.out==='torch16');giveItem('stick',4,true);giveItem('fiber',2,true);const n0=inv.torch16|0;craft(r);return (inv.torch16|0)-n0})()`);
  ok(made === 1, 'the torch is made in the satchel');
  await G(`(()=>{const i=hotbar.indexOf('torch16');if(i>=0)hotbar[i]=null;const e=hotbar.indexOf(null);cbSetSel(e>=0?e:0);refreshHotbar();return 1})()`);
  await down(12, true); await wait(450); await frames(6); await axis(2, -1); await wait(250); await frames(2); await down(12, false); await axis(2, 0); await wait(400);
  ok(await J(`held()&&held().id`) === 'torch16', 'the body wheel (hold D-pad up, left hip) puts the torch in hand');
  await J(`(()=>{const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),x=Math.floor(P.x-fz*1.6),z=Math.floor(P.z+fx*1.6),y=groundY(x,z)+1;setBlock(x,y,z,BID.campfire,true);try{FIRE16.lightOn(IDX(x,y,z))}catch(_){}FIRE16.refresh();return 1})()`);
  await press(3); await wait(600);
  if (await J(`TORCH16.isLit()`) !== true) { await press(3, 800); await wait(300); await page.evaluate(() => window.__padChoose('^Light the torch')).catch(() => {}); await wait(500); }
  await shut();
  ok(await J(`TORCH16.isLit()`) === true, 'Y lights the torch at the fire');
  await shot('2-torch-lit-at-the-mouth');
  await G(`(()=>{PALE_VOICE.history.length=0;return 1})()`);

  /* walk in on the left stick along the route, looking where he goes; A when the floor steps up and he stalls */
  const walk = await (async () => {
    let i = 1, stall = 0, last = null, under = 0, dark = 0, jumps = 0, polls = 0, minLit = 1e9;
    await axis(1, -1);
    while (polls++ < 260) {
      const s = await J(`(()=>{const w=ALVARO_LIFE16.darkWhy();return {x:P.x,y:P.y,z:P.z,u:w.under,d:w.dark,l:TORCH16.isLit(),g:P.onGround,in:!!(inMenu||paused),why:(inMenu?'menu ':'')+(paused?'paused ':'')+(CINE84.on?'cine84 ':'')+(CINE69.scene?'cine69 ':'')+(document.querySelector('.panel:not(.hidden), #panel:not(.hidden)')?.id||'')}})()`);
      if (polls % 10 === 0) console.log('   at', polls, JSON.stringify({ x: +s.x.toFixed(2), y: +s.y.toFixed(2), z: +s.z.toFixed(2), g: s.g, why: s.why, i }));
      if (stall === 2 && polls > 30) console.log('   stalled', await G(`JSON.stringify({P:Object.fromEntries(Object.entries(P).filter(([k,v])=>(typeof v==='boolean'&&v)||(typeof v==='number'&&v!==0&&!/^(x|y|z|hp|hunger|thirst|stam|hw|h|eye|yaw|pitch)$/.test(k))).map(([k,v])=>[k,typeof v==='number'?+v.toFixed(3):v])),CB:typeof CB!=='undefined'?Object.fromEntries(Object.entries(CB).filter(([k,v])=>v===true||(typeof v==='number'&&v!==0)).slice(0,30)):null,hand:held()&&held().id,pad:navigator.getGamepads()[0]&&navigator.getGamepads()[0].axes,inMenu,paused,ptr:document.pointerLockElement&&document.pointerLockElement.id,btn:(navigator.getGamepads()[0]?navigator.getGamepads()[0].buttons:[]).map((b,i)=>b.pressed?i:-1).filter(i=>i>=0),ui:[...document.querySelectorAll('body > div, body > section')].filter(e=>e.id&&e.getClientRects().length&&!e.classList.contains('hidden')&&getComputedStyle(e).display!=='none'&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>0).map(e=>e.id).slice(0,30).join(','),cine:typeof CINE84!=='undefined'&&CINE84.on,rec:body106Recovering(P),b106:JSON.stringify(P._b106||null).slice(0,300),inp:[inp.mx,inp.mz,inp.jump,inp.down],now:cbNow()})`));
      if (s.in) { await clear(); await shut(); }
      if (s.u) under++; if (s.u && s.d) dark++; if (!s.l) minLit = 0;
      while (i < R.pts.length - 1 && Math.hypot(R.pts[i][0] - s.x, R.pts[i][1] - s.z) < 1.6) i++;
      const t = i >= R.pts.length - 1 ? [R.c.x + .5, R.c.z + .5] : R.pts[i];
      if (Math.hypot(R.c.x + .5 - s.x, R.c.z + .5 - s.z) < Math.max(2.5, Math.min(R.c.rx, R.c.rz) - 1.5)) return { arrived: true, polls, under, dark, jumps, lit: minLit !== 0, at: s };
      await G(`(()=>{P.yaw=Math.atan2(-(${t[0]}-P.x),-(${t[1]}-P.z));P.pitch=-.08;return 1})()`);
      if (last && Math.hypot(s.x - last.x, s.z - last.z) < .08) { if (++stall >= 3) { await press(0, 160); jumps++; stall = 0; } } else stall = 0;
      last = s; if (polls % 40 === 0) await shot('3-walk-' + String(polls).padStart(3, '0'));
      await frames(3);
    }
    return { arrived: false, polls, under, dark, jumps, at: last, i, n: R.pts.length };
  })();
  await axis(1, 0); await frames(3);
  console.log('   walk', JSON.stringify(walk));
  ok(walk.arrived, 'he walks from the daylight into the chamber on the stick (' + walk.polls + ' steps, ' + walk.jumps + ' jumps)');
  ok(walk.under > 0, 'the walk goes under rock');
  ok(walk.dark === 0 && walk.lit, 'the lit torch keeps the cave lit the whole way in (dark polls ' + walk.dark + ')');
  ok(!(await J(`PALE_VOICE.history.some(h=>h.key==='lifeDark')`)), 'no "dark" line while the torch burns');
  const snd = await J(`({under:CAVESND16.under,mouth:+CAVESND16.mouth.toFixed(2),wraps:CAVESND16.ST.wraps,sent:CAVESND16.ST.sent,ed:(()=>{const n=CAVESND16.edit({inside:false,zone:'x',rain:1,natureLevel:1,shore:true});return n})()})`);
  ok(snd.under && snd.ed.inside === true && snd.ed.zone === 'cave' && snd.ed.shore === false && snd.ed.rain < .5, 'the soundscape is told he is in a cave: drips in, daylight and shore out ' + JSON.stringify(snd));
  const st0 = await J(`CAVESND16.stones`); await G(`CAVESND16.stone()`); ok(await J(`CAVESND16.stones`) > st0, 'a stone can fall out of sight in the tube');
  await shot('4-chamber-torch-low');

  /* LT holds it high: more light on the walls */
  await down(6, true); await wait(500); await frames(4);
  ok(await J(`TORCH16.ST.raised`) === true, 'LT holds the torch high');
  await shot('5-chamber-torch-raised');
  await down(6, false); await frames(3);
  ok(await J(`TORCH16.ST.raised`) === false, 'letting go of LT lowers it');
  /* B crouches, B again stands */
  await press(1); await frames(3); ok(await J(`!!CB.crouch`) === true, 'B crouches in the cave'); await shot('6-crouch');
  await press(1); await frames(3); ok(await J(`!CB.crouch`) === true, 'B again stands');
  /* A jumps, and he lands on the chamber floor */
  const y0 = await J(`P.y`); await press(0, 160); await frames(2); const vy = await J(`({vy:P.vy,y:P.y})`);
  ok(vy.vy > 0 || vy.y > y0 + .05, 'A jumps in the chamber ' + JSON.stringify(vy));
  /* counted in frames, not seconds: without a graphics card the cave draws about one picture a second, and the game slows its clock with it */
  let land = false; for (let i = 0; i < 60 && !land; i++) { await frames(1); land = await J(`P.onGround`) === true; }
  ok(land, 'and he lands again');
  ok(await J(`P.hp`) > 90, 'no fall damage from a jump in the chamber');
  /* L3 + R3: Eagle Eye */
  await down(10, true); await down(11, true); await wait(250); await frames(2); await down(10, false); await down(11, false); await wait(400);
  ok(await J(`CB.eagle>0`) === true, 'L3 + R3 open Eagle Eye underground'); await shot('7-eagle-eye-underground');
  await down(10, true); await down(11, true); await wait(250); await frames(2); await down(10, false); await down(11, false); await wait(400);
  /* View: the map */
  await press(8); ok(await until(`MAP8.open||MAP113.open`, 15000), 'View opens the map underground');
  await wait(800); const cm = await J(`({n:CAVEMAP16.n,on:CAVEMAP16.shown(),m:CAVEMAP16.mouths.length,draws:CAVEMAP16.ST.draws})`);
  ok(cm.on && cm.n > 30 && cm.m >= 1 && cm.draws > 0, 'the map opens on the Underground layer, with the walked tunnel charted ' + JSON.stringify(cm));
  await G(`(()=>{if(MAP113.open){MAP113.cx=P.x;MAP113.cz=P.z;MAP113.z=4;bbMapDraw113()}else{MAP8.vx=P.x;MAP8.vz=P.z;MAP8.zoom=4;map8Draw()}return 1})()`); await wait(500); await shot('8-map-underground');
  await press(2); await wait(500); ok(await J(`CAVEMAP16.shown()`) === false, 'X on the map shows the surface again'); await shot('8b-map-surface');
  await shut();
  const sv = await J(`(()=>{const d=HH.filter('extSave:filter',{});return d.caves16map?{n:d.caves16map.seen.split('.').length,m:d.caves16map.mouths.length}:null})()`);
  ok(sv && sv.n > 2 && sv.m >= 1, 'the walked tunnels go into the save (caves16map) ' + JSON.stringify(sv));
  /* the torch away (D-pad up tap holsters): the dark, and he says so */
  await G(`(()=>{PALE_VOICE.history.length=0;ALVARO_LIFE16.dark&&(ALVARO_LIFE16.dark.t=0);return 1})()`);
  await press(12); await wait(400); await frames(3);
  const hol = await J(`({h:held()&&held().id,lit:TORCH16.isLit(),hs:CB.holster})`); ok(!hol.lit, 'D-pad up puts the torch away and it goes out ' + JSON.stringify(hol));
  ok(await until(`PALE_VOICE.history.some(h=>h.key==='lifeDark')`, 60000), 'in the dark without a light he says so');
  await shot('9-dark-without-torch');

  ok(errors.length === 0, 'no page errors ' + JSON.stringify(errors.slice(0, 3)));
  console.log(fails ? 'CAVES-PLAY FAILED ' + fails : 'CAVES-PLAY ALL PASS');
  clearTimeout(TO); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('CRASH', e && e.stack || e); process.exit(3); });
