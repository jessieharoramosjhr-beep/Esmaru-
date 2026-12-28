/* The corner map (055zzzzzzz9) on the virtual Xbox controller: it is painted when it can be seen and something on it has moved, and only then. Work sheet 58, docs/PERFORMANCE.md.
     1. standing still it rests, at four paintings a second, and shows exactly what it would have shown when painted without a rest;
     2. walking and turning on the sticks it follows, about as often as before;
     3. a scene that hides it (body.cm117) stops it altogether, and it is back within half a second afterwards;
     4. something of the page that stands in its way still sends it off, and it comes back;
     5. a harbour that is not there is looked for once, not twice a second; about to be built it is looked for at once.
   Run: node tests/small-map.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).catch(() => false))) b.click(); return true; }).catch(() => false); if (!open) break; await wait(700); } };
  for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  await clear();
  /* nothing is painted by the graphics card from here on: this is about how often the map is asked for, at a speed near a real one */
  await page.evaluate(() => { const P = WebGLRenderingContext.prototype; for (const k of ['drawArrays', 'drawElements']) P[k] = function () {}; window.__n = 0; (function f() { window.__n++; requestAnimationFrame(f); })(); });
  const st = () => J('({p:HH.smallMap16.painted,r:HH.smallMap16.rested,h:HH.smallMap16.hidden,s:HH.smallMap16.searches,shown:MM111.shown,on:HH.smallMap16.on,t:performance.now(),n:window.__n})');
  const during = async ms => { const a = await st(); await wait(ms); const b = await st(), sec = (b.t - a.t) / 1000; return { paint: +((b.p - a.p) / sec).toFixed(1), rest: b.r - a.r, hidden: b.h - a.h, pictures: +((b.n - a.n) / sec).toFixed(1), shown: b.shown }; };
  let s0 = await st(); for (let i = 0; i < 20 && !(s0.shown && s0.p); i++) { await wait(500); s0 = await st(); } console.log('   ', JSON.stringify(s0)); ok(s0.on && s0.shown && s0.p > 0, 'the corner map is there with a controller in hand');

  await wait(1500); const still = await during(4000); console.log('    standing still', JSON.stringify(still)); /* a slow computer may stand still itself for a second or two in between: then there are fewer pictures to paint it in */ ok(still.paint <= 4.6 && still.paint >= Math.min(2.5, still.pictures * .25) && still.rest > 0, 'standing still it is painted ' + still.paint + ' times a second');
  /* the same map painted at rest and painted without a rest, at one moment. The clock goes on by 40 ms in between: at the very same time 029 and 052 take the second painting for the first and leave out their marks and the unknown ground */
  const same = await J(`(()=>{const n=performance.now;let h=n.call(performance)+400;performance.now=()=>h;try{const M=HH.smallMap16,take=()=>{MM111.last=0;mmDraw111();return MM111.cx.getImageData(0,0,MM111.cv.width,MM111.cv.height).data};const a=take();M.on=false;h+=40;const b=take();M.on=true;let d=0,ink=0;for(let i=0;i<a.length;i++){if(a[i]!==b[i])d++;if(a[i])ink++}return{d,ink,of:a.length}}finally{performance.now=n}})()`);
  console.log('    ', JSON.stringify(same)); ok(same.d === 0 && same.ink > same.of * .5, 'and it is the very same map');

  await page.evaluate(() => window.__padAxis(2, .6)); const turn = await during(3000); await page.evaluate(() => window.__padAxis(2, 0)); console.log('    turning', JSON.stringify(turn));
  ok(turn.paint >= Math.min(12, turn.pictures * .45), 'turning it follows: ' + turn.paint + ' paintings in ' + turn.pictures + ' pictures a second');

  /* the way a scene hides it (031: body.cm117 #mm111), but with a class of our own: the game takes cm117 off again in the next picture when no scene runs */
  await page.evaluate(() => { const s = document.createElement('style'); s.id = 'hideIt'; s.textContent = '#mm111{visibility:hidden!important}'; document.head.appendChild(s); }); await wait(900); const gone = await during(2500); await page.evaluate(() => document.getElementById('hideIt').remove()); const p0 = (await st()).p; let back = await st(); for (let i = 0; i < 20 && back.p === p0; i++) { await wait(500); back = await st(); } back = { after: Math.round(back.t), painted: back.p - p0 }; console.log('    hidden', JSON.stringify(gone), 'back', JSON.stringify(back));
  ok(gone.paint === 0 && gone.hidden > 0, 'hidden by a scene it is not painted at all'); ok(back.painted > 0, 'and afterwards it is back');

  const box = await page.evaluate(() => { const r = document.getElementById('mm111').getBoundingClientRect(), d = document.createElement('div'); d.className = 'sub78'; d.id = 'inTheWay'; d.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;z-index:1;opacity:1;visibility:visible;display:block`; d.textContent = 'x'; document.body.appendChild(d); return [r.width, r.height]; });
  const until = async (what, want) => { let v; for (let i = 0; i < 24; i++) { v = await J(what); if (v === want) return v; await wait(400); } return v; };
  const yields = await until('MM111.yield', true); await page.evaluate(() => document.getElementById('inTheWay').remove()); const again = await until('MM111.yield', false), p1 = (await st()).p; const after = await until('HH.smallMap16.painted>' + p1, true); ok(yields === true && again === false && after === true, 'something in its place sends it off and it comes back (' + box.map(Math.round) + ')');

  const none = await J(`(()=>{const D=society72();if(!D)return null;const kept=D.dock72,land=D.landing,hall=town.hall;delete D.dock72;const a=HH.smallMap16.searches;let real=0;const g=groundY;try{town.hall=Object.assign({},hall,{cx:SX/2,cz:-400});for(let i=0;i<40;i++)dock72();const b=HH.smallMap16.searches;buildDock72();return{asked:40,searched:b-a,forBuilding:HH.smallMap16.searches-b,found:!!D.dock72}}finally{town.hall=hall;if(kept){D.dock72=kept;D.landing=land}else delete D.dock72}})()`);
  console.log('    no harbour', JSON.stringify(none)); if (none) ok(none.searched === 1 && none.forBuilding === 1 && !none.found, 'a harbour that is not there is searched for once in 40 times asked, and at once when it is to be built'); else console.log('    (no society here to ask)');
  ok(await J('HH.smallMap16.err') === null, 'no errors inside'); ok(!errors.length, 'no page errors ' + JSON.stringify(errors.slice(0, 2)));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e && e.message)); process.exit(1); });
