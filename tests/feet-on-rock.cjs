/* Feet on the ground that is drawn, and wood that stops a body.
   Jessie, 31 Dec 2026: "look for any parts where the collision might not be that good. Look for any parts where you could fall into the world."
     1. where the island is drawn as carved rock (055zzzzzl) feet stand on that rock: measured over all of it that is built round five places (055zzzzzs1)
     2. nobody falls through: a body let go over a hundred places on that rock comes to rest on it
     3. on the pad: walking over the hump south of her beach the feet stay on the rock
     4. a palm, a cardón and a juniper stop her on the pad, and she slips past; a tabaiba does not (055zzzzzzzzc2)
     5. no loose stone hangs in the air (055zzzzzzzzd)
   node tests/feet-on-rock.cjs; pictures in qa/feet-on-rock/ */
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright'), pad = require('./xbox-pad.cjs'), R = path.join(__dirname, '..', 'game'), Q = path.join(__dirname, '..', 'qa', 'feet-on-rock'); fs.mkdirSync(Q, { recursive: true });
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' }; let bad = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) bad++; };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }), c = await b.newContext({ viewport: { width: 640, height: 300 }, serviceWorkers: 'block' });
  await pad.install(c); await c.addInitScript(() => { window.__HH_TEST = 1; window.__seed = 905357006; localStorage.setItem('hh_ws', '320'); localStorage.setItem('hh_wy', '80'); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 240000 });
  const ev = s => p.evaluate(s => window.__fix111.ev(s), s), J = async s => JSON.parse(await p.evaluate(async s => JSON.stringify(await window.__fix111.ev(s)), s)), until = (s, ms) => p.waitForFunction(s => { try { return !!window.__fix111.ev(s); } catch (_) { return false; } }, s, { timeout: ms || 240000, polling: 400 });
  await until('typeof running!=="undefined"&&document.querySelector("#screen button")&&!document.getElementById("boot110")'); await ev('S.quality=1;S.daylight=false;startGame("creative");0'); await until('running');
  const put = async (x, z) => { await ev(`(()=>{timeFrozen=true;P.flying=false;P.x=${x};P.z=${z};P.y=(terrainSupport111(${x},${z},.3)||groundY(${x | 0},${z | 0})+1)+.03;P.vx=P.vy=P.vz=0;return 0})()`); await ev(`(()=>{const L=chunks.filter(c=>c&&!c.built&&Math.hypot(c.cx*CH+8-${x},c.cz*CH+8-${z})<34);for(const c of L)dirtyChunks.add(c.cx+c.cz*NCX);return L.length})()`); await until(`chunks.filter(c=>c&&Math.hypot(c.cx*CH+8-${x},c.cz*CH+8-${z})<26).every(c=>c.root16)`, 90000); };

  /* 1 and 2 */
  const sum = { n: 0, off: 0, was: 0, worst: 0, at: null, fell: 0, drops: 0, stones: 0, hang: 0 };
  for (const [x, z] of [[110, 258], [54, 220], [120, 262]]) { await put(x, z);
    const q = await J(`(()=>{const o={n:0,off:0,was:0,worst:0,at:null,fell:0,drops:0,F:HH.feetRock16},R=HH.rooted16.at;for(let z=${z}-14.05;z<${z}+14;z+=.35)for(let x=${x}-14.05;x<${x}+14;x+=.35){const X=Math.floor(x),Z=Math.floor(z);if(!WALK111.rock(X,Z))continue;const r=R(x,z);if(r!==r||r<SEA)continue;const gx=R(x+.2,z)-R(x-.2,z),gz=R(x,z+.2)-R(x,z-.2);if(!(Math.hypot(gx,gz)<.35))continue;o.F.on=true;const s=terrainPoint111(x,z);o.F.on=false;const w=terrainPoint111(x,z);o.F.on=true;if(s==null||w==null)continue;o.n++;if(Math.abs(w-r)>.14)o.was++;const d=Math.abs(s-r);if(d>.14){o.off++;if(d>o.worst){o.worst=+d.toFixed(2);o.at=[+x.toFixed(2),+z.toFixed(2)]}}
      if(o.n%37===0){const e={x,y:s+1.1,z,vx:0,vy:0,vz:0,onGround:false,hw:.3,h:1.7};if(bodyBlocked111(e.x,e.y,e.z,.3,1.7,true))continue;o.drops++;for(let k=0;k<80&&!e.onGround;k++)moveBody(e,0,-.05,0,.3,1.7);const t=terrainSupport111(e.x,e.z,.3);if(!e.onGround||e.y<t-.05||e.y>t+1.05)o.fell++}}delete o.F;return o})()`);
    for (const k of ['n', 'off', 'was', 'fell', 'drops']) sum[k] += q[k]; if (q.worst > sum.worst) { sum.worst = q.worst; sum.at = q.at; }
    const st = await J(`(()=>{const o={n:0,hang:0,at:null},was=ib82Add;ib82Add=function(n,x,y,z){if(/^loose16st\\d/.test(n)&&Math.hypot(x-${x},z-${z})<14){o.n++;const r=HH.rooted16.at(x,z),d=y-r;if(r===r&&d>o.hang){o.hang=+d.toFixed(2);o.at=[+x.toFixed(2),+z.toFixed(2)]}}return was.apply(this,arguments)};try{render()}finally{ib82Add=was}return o})()`); sum.hang = Math.max(sum.hang, st.hang); sum.stones += st.n; }
  ok(sum.n > 500 && sum.off / sum.n < .02, `where one can stand on carved rock the feet are on it: ${sum.off} of ${sum.n} places off by more than 14 cm (before: ${sum.was}), the worst ${sum.worst} m at ${sum.at}`);
  ok(sum.drops > 20 && !sum.fell, `nobody falls through: ${sum.fell} of ${sum.drops} dropped bodies ended anywhere but on it`);

  ok(sum.hang < .12, `no loose stone hangs in the air: ${sum.stones} looked at, the highest ${sum.hang} m`);

  /* 3 */
  await put(111, 262); await ev(`(()=>{window.__W={n:0,hang:0,low:0,at:null,on:true};const t=()=>{const W=window.__W;if(!W.on)return;const r=HH.rooted16.at(P.x,P.z),s=terrainSupport111(P.x,P.z,.3);if(P.onGround&&r===r&&s!=null){W.n++;let hi=r;for(const[a,b]of[[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3],[.3,0],[-.3,0],[0,.3],[0,-.3]]){const q=HH.rooted16.at(P.x+a,P.z+b);if(q>hi)hi=q}const d=P.y-hi;if(d>W.hang){W.hang=+d.toFixed(3);W.at=[+P.x.toFixed(2),+P.z.toFixed(2)]}W.low=Math.min(W.low,+(P.y-r).toFixed(3))}requestAnimationFrame(t)};t();S.camera63='third';P.pitch=-.25;return 0})()`);
  const track = []; await p.evaluate(() => window.__padAxis(1, -1)); for (let i = 0; i < 24; i++) { await ev(`P.yaw=${(i / 24 * 6.283).toFixed(3)};0`); await p.waitForTimeout(350); track.push(await J('[+P.x.toFixed(1),+P.z.toFixed(1)]')); } await p.evaluate(() => window.__padAxis(1, 0)); await p.waitForTimeout(500); await p.screenshot({ path: path.join(Q, 'hump.png') });
  const W = await J('(__W.on=false,{n:__W.n,hang:__W.hang,low:__W.low,at:__W.at})'), far = Math.max(...track.map(t => Math.hypot(t[0] - 111, t[1] - 262))); ok(W.n > 15 && far > 1 && W.hang < .2 && W.low > -.12, 'on the pad: over the hump her feet stay on the rock ' + JSON.stringify({ ...W, far: +far.toFixed(1) }));

  /* 4 */
  const walk = async (kind, through) => {
    const f = await J(`(()=>{const L=(FLORA119.plan()||[]).filter(f=>f.kind==='${kind}'&&f.y>SEA+1&&!(WALK111.rock(Math.floor(f.x),Math.floor(f.z))));let best=null,q=9;for(const f of L){let m=0;const h=terrainPoint111(f.x,f.z);if(h==null)continue;for(let a=0;a<16;a++)for(const d of[1.2,2.4]){const y=terrainPoint111(f.x+Math.cos(a*.3927)*d,f.z+Math.sin(a*.3927)*d);m=Math.max(m,y==null?9:Math.abs(y-h));}for(const g of L)if(g!==f&&Math.hypot(g.x-f.x,g.z-f.z)<3)m=9;for(const t of treeCanopies)if(Math.hypot(t.x-f.x,t.z-f.z)<3.2)m=9;if(m<q){q=m;best=f}}return best&&{x:best.x,z:best.z,s:best.s,y:best.y,q}})()`); if (!f || f.q > 1.2) return ok(false, 'no open ' + kind + ' to try on this island ' + JSON.stringify(f));
    await put(+(f.x + 2.2).toFixed(2), +f.z.toFixed(2)); await ev(`P.yaw=Math.atan2(-(${f.x}-P.x),-(${f.z}-P.z));P.pitch=-.1;S.camera63='third';window.__N={d:9,on:true};(function t(){if(!__N.on)return;__N.d=Math.min(__N.d,Math.hypot(P.x-${f.x},P.z-${f.z}));requestAnimationFrame(t)})();0`); await p.evaluate(() => window.__padAxis(1, -1)); await p.waitForTimeout(3200); await p.evaluate(() => window.__padAxis(1, 0)); await p.screenshot({ path: path.join(Q, kind + '.png') });
    const r = await J(`(__N.on=false,{near:+__N.d.toFixed(2),x:+(P.x-${f.x}).toFixed(2),z:+(P.z-${f.z}).toFixed(2),s:${f.s.toFixed(2)}})`); if (through) ok(r.near < .3, 'a ' + kind + ' gives way: ' + JSON.stringify(r)); else ok(r.near > .3 && r.near < 1.6, 'a ' + kind + ' stops her: ' + JSON.stringify(r)); };
  await walk('palm'); await walk('cardon'); await walk('sabina'); await walk('tabaiba', true);
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | ')); await b.close(); srv.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
