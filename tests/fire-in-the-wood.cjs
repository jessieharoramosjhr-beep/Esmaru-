/* The fires (055zzzzzzzzh and the flame in 055zzj). Jessie, 30 Dec 2026: fire and light first.
   Run from the repository root: node tests/fire-in-the-wood.cjs      PART=burn|ground|walk|cost|look; pictures go in qa/fire/.
   What it asks: do the flames start on the coals and the logs and not over them; is the ground bare round a fire; does the ring let her step in and do the logs stop her; do villagers go round it;
   is a camp fire somebody lays the same hearth; does it cost nothing to speak of. */
process.env.START_ONLY = '1'; process.env.PAD = '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const path = require('path'), fs = require('fs'), OUT = path.join(__dirname, '..', 'qa', 'fire'), PART = process.env.PART || '', on = p => !PART || PART.split(',').includes(p); fs.mkdirSync(OUT, { recursive: true });
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const T = setTimeout(() => { console.log('TIME'); process.exit(2); }, 840000);
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await page.waitForTimeout(500); }
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};window.__hour=.4;setInterval(()=>{P.hp=100;P.burn16=0;try{tod=window.__hour}catch(_){}},50);S.camera63='first';CB.holster=true;return 1})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 60000 }); } };
  /* three seconds of burning at thirty pictures a second, worked out without drawing them */
  const burn = () => J(`(()=>{const F=FIRELOOK16.FL16,pn=performance.now.bind(performance),t0=pn();F.gather();let t=t0-3000;performance.now=()=>t;try{for(let i=0;i<90;i++){t+=33.3;F.step(FX119.sims,F.O.srcV,F.O.nsrc,1/30,false)}}finally{delete performance.now}F.O.lt=pn()/1000;F.build(FX119.sims);return [F.O.nt,F.O.nsm,FX119.n]})()`);
  const go = async (x, z, tx, tz, pitch = -.35) => { await G(`(()=>{const y=terrainPoint111(${x},${z});P.x=${x};P.z=${z};P.y=(y===null?groundY(Math.floor(${x}),Math.floor(${z}))+1:y)+.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(${tx}-${x}),-(${tz}-${z}));P.pitch=${pitch};return 1})()`); await page.waitForTimeout(250); };
  const shot = async name => { for (let k = 0; k < 4; k++) { await paint(3); await burn(); await paint(1); const a = await G('gl.canvas.width'), f = path.join(OUT, name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 88, timeout: 120000 }); if (a === await G('gl.canvas.width') && fs.statSync(f).size > 60000) break; } };
  const fires = await J(`props.filter(p=>(p.tid==='hall'||p.tid==='bonfire')&&p.t.parts.length).map(p=>[p.tid,p.cx,p.y,p.cz])`); console.log('    fires', JSON.stringify(fires)); ok(fires.length >= 2, 'the village fire and the big fire are there'); const H = fires.find(f => f[0] === 'hall') || fires[0];

  if (on('burn')) {
    await go(H[1], H[3] + 3.2, H[1], H[3]); await paint(2); const n = await burn();
    const r = await J(`(()=>{const F=FIRELOOK16.FL16,TP=F.TP,s=[...FX119.sims.values()].find(s=>s.wood&&Math.hypot(s.x-(${H[1]}),s.z-(${H[3]}))<.3);if(!s)return null;let n=0,young=0,low=9,high=-9,out=0;for(let i=0;i<F.O.nt;i++){const o=i*16;if(TP[o+12]!==s.slot)continue;n++;const h=TP[o+1]-s.y,k=TP[o+6]/TP[o+7];if(k<.2){young++;low=Math.min(low,h);high=Math.max(high,h);if(Math.hypot(TP[o]-s.x,TP[o+2]-s.z)>.72)out++}}return {n,young,low:+low.toFixed(2),high:+high.toFixed(2),out,L:+s.L.toFixed(2),heat:+s.heat.toFixed(2),err:HH.hearth16.err||FX119.err}})()`);
    console.log('   ', JSON.stringify(n), JSON.stringify(r)); ok(r && r.n > 12, 'it burns (' + (r && r.n) + ' tongues)'); ok(r && r.low < .15 && r.high < .75 && !r.out, 'the flames start on the coals and along the logs, ' + (r && r.low) + ' to ' + (r && r.high) + ' m over the bed'); ok(r && r.L > .5 && r.L < 1.3, 'and are as high as such a fire has them (' + (r && r.L) + ' m)'); ok(r && !r.err, 'no error ' + (r && r.err));
  }
  if (on('ground')) {
    const r = await J(`(${JSON.stringify(fires)}).map(f=>{const D=HH.worn16.data,R=2,N=SX*R,w=(x,z)=>D[(Math.floor(x*R)+Math.floor(z*R)*N)*2];let a=255,far=0;for(let i=0;i<16;i++){const t=i/16*6.2832;a=Math.min(a,w(f[1]+Math.cos(t)*1.2,f[3]+Math.sin(t)*1.2))}return [f[0],w(f[1],f[3]),a]})`);
    console.log('    worn [fire, middle, least at 1.2 m]', JSON.stringify(r)); ok(Array.isArray(r) && r.every(q => q[1] > 200 && q[2] > 120), 'the ground is trodden bare in the ring and round it');
    const g = await J(`(()=>{let n=0;for(const c of EDGE116.cells.values())for(const q of c.it)for(const f of ${JSON.stringify(fires)})if(Math.hypot(q[1]-f[1],q[3]-f[3])<1.6)n++;return n})()`); ok(g === 0, 'no grass or flower grows in it (' + g + ')');
  }
  if (on('walk')) {
    await go(H[1] + 3.4, H[3], H[1], H[3], -.2); await G(`(()=>{window.__near=99;clearInterval(window.__nt);window.__nt=setInterval(()=>{window.__near=Math.min(window.__near,Math.hypot(P.x-(${H[1]}),P.z-(${H[3]})))},8);return 1})()`);
    await page.evaluate(() => window.__padAxis(1, -1)); await page.waitForTimeout(5200); await page.evaluate(() => window.__padAxis(1, 0)); const r = await J('[+window.__near.toFixed(2),+P.x.toFixed(2),+P.z.toFixed(2),+P.y.toFixed(2)]'); console.log('    walking at it', JSON.stringify(r)); ok(r[0] > .3 && r[0] < 1.6, 'on the pad she steps over the stones and the burning logs stop her, ' + r[0] + ' m from the middle');
    const w = await J(`(()=>{const x=${H[1]},z=${H[3]},y=${H[2]};let m=null;for(const [dx,dz] of [[-5,0],[-5,1],[-5,-1],[-4,2]])for(const dy of [0,-1,1])if(!m&&standOK(Math.floor(x+dx),y+dy,Math.floor(z+dz)))m=[Math.floor(x+dx),y+dy,Math.floor(z+dz)];let g=null;for(const [dx,dz] of [[5,0],[5,1],[5,-1],[4,2]])for(const dy of [0,-1,1])if(!g&&standOK(Math.floor(x+dx),y+dy,Math.floor(z+dz)))g=[Math.floor(x+dx),y+dy,Math.floor(z+dz)];if(!m||!g)return [m,g];const p=findPath(m[0],m[1],m[2],i=>i===IDX(g[0],g[1],g[2]),g[0],g[1],g[2],20000);if(!p)return null;let near=99;for(const i of p){const X=(i.x??i%SX)+.5,Z=(i.z??Math.floor(i/SX)%SZ)+.5;near=Math.min(near,Math.hypot(X-x,Z-z))}return [p.length,+near.toFixed(2)]})()`); console.log('    a villager from one side to the other [steps, nearest]', JSON.stringify(w)); ok(Array.isArray(w) && w[1] > .5, 'a villager goes round the fire and not through it');
  }
  if (on('cost')) {
    const r = await J(`(()=>{const t=[],F=FIRELOOK16.FL16;for(let i=0;i<60;i++){const a=performance.now();HH.common16.draw();F.step(FX119.sims,F.O.srcV,F.O.nsrc,1/60,false);F.build(FX119.sims);t.push(performance.now()-a);for(const n in IB82.q)IB82.q[n].n=0;for(const n in IB.q)IB.q[n].n=0}t.sort((a,b)=>a-b);const m={};for(const k of ['fire16bed','fire16coal0','fire16coal1','rock82hearth'])m[k]=IB82.M[k].n/3;return {mid:+t[30].toFixed(2),most:+t[57].toFixed(2),m}})()`);
    console.log('   ', JSON.stringify(r)); ok(r.mid < 1.2, 'the fires cost ' + r.mid + ' ms a picture (two browsers on this machine)'); ok(Object.values(r.m).every(n => n < 9000), 'none of its shapes is too heavy for a phone');
  }
  if (on('look')) {
    await G('window.__hour=.4;1'); await go(H[1], H[3] + 3.2, H[1], H[3]); await shot('1-by-day'); await G('window.__hour=.95;1'); await shot('2-at-night'); await go(H[1] - .8, H[3] + 1.9, H[1], H[3], -.65); await shot('4-the-coals-at-night'); await G('window.__hour=.4;1'); await shot('3-the-coals-by-day');
    const c = await J(`(()=>{const x=Math.floor(${H[1]})+5,z=Math.floor(${H[3]})+4,y=groundY(x,z)+1;setBlock(x,y,z,BID.campfire);return [x+.5,z+.5,lights.has(IDX(x,y,z))]})()`); await go(c[0] + .3, c[1] + 2, c[0], c[1], -.55); await shot('5-a-camp-fire'); console.log('    camp fire', JSON.stringify(c));
    const t = await J(`(()=>{const p=props.find(p=>p.tid==='torch'&&p.t.parts.length);return p?[p.cx,p.cz]:null})()`); if (t) { await go(t[0] + .4, t[1] + 1.7, t[0], t[1], 0); await shot('6-torch'); }
  }
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
