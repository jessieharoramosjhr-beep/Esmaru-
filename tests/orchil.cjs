/* Orchil, the lichen the ships came for, on its rock (HH.orchil16, source/main/055zzzzzzzzk9-orchil.js), on the virtual Xbox controller. Research: docs/research/ORCHIL.md.
     rock     each boulder stands in the ground and not over it, its bearded side turned to the sea or the north; she walks against it with the stick and is stopped
     scrape   Y takes the lichen: one more in her bag, the beards are gone, the rock is still there and still stops her; not ready the next day, ready after two years
     trade    the general shop buys it, for more than iron
     save     a scraped rock is bare after the game has been loaded again
   Run from the repository root: node tests/orchil.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'orchil'); fs.mkdirSync(OUT, { recursive: true }); setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } }; let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await page.waitForTimeout(250); }
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};setInterval(()=>{P.hp=Math.max(P.hp,40);tod=.42},400);return 1})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); } }, small = { width: 416, height: 234 }, shot = async name => { await page.setViewportSize({ width: 1280, height: 720 }); await page.waitForTimeout(150); await paint(3); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 120000 }); await page.setViewportSize(small); await page.waitForTimeout(100); };
  await page.setViewportSize(small);
  const O = 'HH.orchil16', pad = (x, y) => page.evaluate(a => a.forEach((v, i) => window.__padAxis(i, v)), [x, y]), Y = () => page.evaluate(() => window.__padPress(3, 170));
  const go = (x, z, tx, tz, pitch = -.45) => G(`(()=>{const y=terrainPoint111(${x},${z});P.x=${x};P.z=${z};P.y=(y===null?groundY(Math.floor(${x}),Math.floor(${z}))+1:y)+.01;P.vx=P.vy=P.vz=0;P.onGround=true;P.yaw=Math.atan2(-(${tx}-P.x),-(${tz}-P.z));P.pitch=${pitch};return P.y})()`);

  /* rock */
  await G('floraPlan119();1'); const a = await J(`{err:${O}.err,on:${O}.on,n:${O}.list.length}`); ok(a.on && !a.err && a.n > 20, 'loaded: ' + a.n + ' rocks with orchil on this island ' + (a.err || ''));
  const q = await J(`${O}.list.map(f=>{let hi=-9;for(let i=0;i<8;i++){const t=i*Math.PI/4,y=terrainPoint111(f.x+Math.cos(t)*.46*f.s,f.z+Math.sin(t)*.46*f.s);if(y!=null)hi=Math.max(hi,f.y-.26*f.s-y)}return hi})`); ok(q.every(v => v < .12), 'none floats: the worst has its foot ' + Math.max(...q).toFixed(2) + ' m over the lowest ground round it');
  const sea = await J(`${O}.list.filter(f=>{const x=Math.sin(f.rot),z=Math.cos(f.rot);if(z<.2)return true;for(let d=4;d<24;d+=2){const X=Math.floor(f.x+x*d),Z=Math.floor(f.z+z*d);if(X<1||Z<1||X>SX-2||Z>SZ-2||groundY(X,Z)<SEA)return true}return false}).length`); ok(sea > a.n * .9, 'the beards hang to the sea or out of the sun: ' + sea + ' of ' + a.n);
  const near = await J(`${O}.list.map((f,i)=>({i,x:f.x,z:f.z,y:f.y,s:f.s,rot:f.rot,id:f.id})).sort((a,b)=>Math.hypot(a.x-119,a.z-260)-Math.hypot(b.x-119,b.z-260))`);
  /* ground level enough to walk up to it from in front of its beards, or from a side */
  const from = f => J(`(()=>{const y0=terrainPoint111(${f.x},${f.z}),o=[];for(let i=0;i<16;i++){const t=${f.rot}+(i%2?1:-1)*Math.ceil(i/2)*.39,x=${f.x}+Math.sin(t)*2.1,z=${f.z}+Math.cos(t)*2.1;let g=true;for(let k=.3;k<=1;k+=.1){const y=terrainPoint111(${f.x}+Math.sin(t)*2.1*k,${f.z}+Math.cos(t)*2.1*k);if(y==null||y<SEA+1.2||Math.abs(y-y0)>.5)g=false}if(g)return [x,z]}return null})()`);
  const walk = async (f, p) => { await go(p[0], p[1], f.x, f.z); await paint(1); await page.waitForTimeout(250); let least = 9; await pad(0, -1); for (let i = 0; i < 18; i++) { await page.waitForTimeout(110); least = Math.min(least, await J(`P.y>${f.y}+.5?9:Math.hypot(P.x-${f.x},P.z-${f.z})`)); } await pad(0, 0); return least; };
  const use = []; for (const f of near) { const p = await from(f); if (p) { use.push([f, p]); if (use.length >= 3) break; } } ok(use.length === 3, 'three of them can be walked up to');
  let held = 0; for (const [f, p] of use) { const l = await walk(f, p); console.log('    nearest', l.toFixed(2), 'size', f.s.toFixed(2)); if (l > .32 * f.s) held++; } ok(held === use.length, 'the rock stops her: ' + held + ' of ' + use.length);

  /* scrape */
  const [f, p] = use[0]; await go(p[0], p[1], f.x, f.z); await shot('1-bearded'); const k = 1.25 / 2.1; await go(f.x + (p[0] - f.x) * k, f.z + (p[1] - f.z) * k, f.x, f.z, -.6); await paint(2); await page.waitForTimeout(400);
  const g = await J('F119.near&&F119.near.kind'), b0 = await J('inv.orchil119||0'), drawn = () => J(`(()=>{const was=ibAdd;let r=0,b=0;ibAdd=function(m,x,y,z){if(Math.abs(x-${f.x})<.3&&Math.abs(z-${f.z})<.3){if(/^orchrock16/.test(m))r++;else if(/^orch119/.test(m))b++}return was.apply(this,arguments)};render(0);ibAdd=was;return{rock:r,beard:b}})()`); await G('window.__hold=false;1'); const d0 = await drawn();
  await G('window.__hold=true;1'); await Y(); await page.waitForTimeout(250); const bent = await J('!!HH.plantUses16.pick'); await paint(1); const b1 = await J('inv.orchil119||0'), gone = await J(`gone119({id:${JSON.stringify(f.id)}})`); await G('window.__hold=false;1'); const d1 = await drawn(); await G('window.__hold=true;1');
  ok(g === 'orchil' && b1 > b0 && gone && bent, `Y scrapes it: ${b1 - b0} in her bag, and she bends to it`); ok(d0.rock > 0 && d0.beard > 0 && d1.rock > 0 && !d1.beard, 'the beards are gone and the rock is still there ' + JSON.stringify([d0, d1])); await go(p[0], p[1], f.x, f.z); await shot('2-scraped');
  const l = await walk(f, p); ok(l > .32 * f.s, 'and the bare rock stops her still: ' + l.toFixed(2)); const d = await J(`(()=>{const k=dayCount,o=[];for(const n of [1,20,63,65]){dayCount=k+n;o.push(gone119({id:${JSON.stringify(f.id)}}))}dayCount=k;return o})()`); ok(d[0] && d[1] && d[2] && !d[3], 'it is two years before there is enough again');

  /* trade */
  const pr = await J(`[SELL_OK.includes('orchil119'),sellPrice('orchil119',null,0),sellPrice('iron_ingot',null,0)]`); ok(pr[0] && pr[1] > pr[2], 'a shop buys it for ' + pr[1] + ', iron for ' + pr[2]);

  /* save */
  const s = await J(`(()=>{const id=${JSON.stringify(f.id)},d=JSON.parse(JSON.stringify(HH.emit('extSave:filter',{})||{})),was=F119.gath;F119.gath={};const no=gone119({id});HH.emit('extLoad:filter',undefined,d);const yes=gone119({id});return[no,yes]})()`); ok(Array.isArray(s) && !s[0] && s[1], 'a scraped rock is bare after the game is loaded again ' + JSON.stringify(s));
  ok(!(await J(`${O}.err`)), 'nothing went wrong'); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
});
