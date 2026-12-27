/* Wading (055zzzzzz8, HH.wading16) on the virtual Xbox controller: Mateo walks and runs on dry ground and through water to the shin, the knee and
   the waist. The deeper the slower, each foot makes its ring and its drops, a runner throws more, the hands ride at the water with the elbows bent.
   Pictures: qa/wading/. Run: node tests/wading.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'wading'); fs.mkdirSync(OUT, { recursive: true });
process.env.PRE_INIT = path.join(__dirname, 'step-clock.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 300); } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const live = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 40; i++) { if (await live() === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await live() === true, 'the game is running');
  await page.addStyleTag({ content: 'body > *:not(canvas) , body > *:not(canvas) *{visibility:hidden!important}' });
  const step = (n, code) => page.evaluate(([n, c]) => window.__step(n, 60, c), [n, code]), axis = (a, v) => page.evaluate(([a, v]) => window.__padAxis(a, v), [a, v]);
  await page.evaluate(() => { window.__hold(); window.__blind(true); });
  /* four stretches with room to walk: dry, shin, knee and waist deep. The sea held at its middle height, the depth taken from the ground you see */
  const at = await J(`(()=>{const o=tideSurf1125;window.__tide=SEA+.74;tideSurf1125=function(){return window.__tide!=null?window.__tide:o.apply(this,arguments)};const cf=cinematicFrame69;cinematicFrame69=function(){return window.__cam?window.__cam():cf.apply(this,arguments)};
    HH.on('drawHumanMesh:after',function(dn,a,b,c,x,y,z,yaw,an,mv,t,o){if(!o||!o.player63||o.viewmodel63||o.armsOnly63)return;const B=HU.bones,q=b=>[B[b*16+12]-P.x,B[b*16+13]-(SW119.surf??P.y),B[b*16+14]-P.z],f=[-Math.sin(P.yaw),-Math.cos(P.yaw)];const w=[q(19),q(21)],s=[q(3),q(5)];
      window.__j={w,s,al:q(22),ar:q(24),hd:q(2),ahead:w.map((v,i)=>(v[0]-s[i][0])*f[0]+(v[2]-s[i][2])*f[1]),wide:Math.hypot(w[0][0]-w[1][0],w[0][2]-w[1][2])}},{id:'test/wading',owner:'claudeA',order:900001});
    g119Walk=()=>1;/* rough ground slows you too: not here */const W=HH.strokes16;window.__n={stir:0,drops:0,feet:0};const st=W.stir,sp=W.spray;W.stir=function(){window.__n.stir++;return st.apply(this,arguments)};W.spray=function(x,y,z,n){window.__n.drops+=n;return sp.apply(this,arguments)};
    const ps=sfx.step;sfx.step=function(){window.__n.feet++;return ps.apply(this,arguments)};
    const bt=HH.canoe18?.state?.().boat,D=(x,z)=>{const g=terrainSupport111(x,z,.2),v=rig97GroundY(x,z,g);if(g==null||v==null||Math.abs(g-v)>(v>SEA+.4?.45:.22))return null;return SEA+.74-v};window.__D=D;const best={},want={dry:-.5,knee:.45,waist:.92};
    for(let x=17;x<SX-17;x+=1.5)for(let z=17;z<SZ-17;z+=1.5){if(bt&&Math.hypot(bt.x-x,bt.z-z)<16)continue;const d0=D(x,z);if(d0==null)continue;for(const n in want){const w=want[n],tol=n==='dry'?.5:.12;if(Math.abs(d0-w)>tol)continue;const wet=sw119Surface(x,SEA+.5,z)!=null;if((n!=='dry')!==wet)continue;for(let y=0;y<8;y++){const yaw=y*Math.PI/4,fx=-Math.sin(yaw),fz=-Math.cos(yaw);let e=0,k=0;for(let d=-.5;d<=4.5;d+=.5){const X=x+fx*d,Z=z+fz*d,v=D(X,Z);if(v==null||Math.abs(v-w)>tol*1.6||coll(X,SEA+.8-v+.3,Z,.35,1.3)){k=1;break}e=Math.max(e,Math.abs(v-w))}if(k)continue;
      let hi=0;for(let a=0;a<8;a++)hi+=Math.max(0,surfY(x+fz*-5+Math.cos(a*.785)*4,z+fx*5+Math.sin(a*.785)*4)-SEA-1);for(const c of[1,2,2.6])if(coll(x-fz*c+fx,SEA+1.3,z+fx*c+fz,.25,.5))hi+=9;e+=hi*.02;if(!best[n]||e<best[n][3])best[n]=[x,z,yaw,e]}}}
    if(best.knee)best.shin=best.knee;/* the shore is steep: the same place with the tide 30 cm lower */S.camera63='third';window.__at=best;return best})()`);
  console.log('    places', JSON.stringify(at)); ok(at && at.shin && at.knee && at.waist && at.dry, 'dry ground and water to the shin, the knee and the waist, with room to walk');
  const REC = `(()=>({...window.__j,v:Math.hypot(P.vx,P.vz),d:HH.wading16.depth(),sw:SW119.swim,x:P.x,z:P.z}))()`;
  const go = async n => { await axis(1, 0); await G(`(()=>{const b=window.__at.${n};P.x=b[0];P.z=b[1];P.yaw=b[2];window.__tide=SEA+(${JSON.stringify(n)}==='shin'?.44:.74);P.y=terrainSupport111(b[0],b[1],.2)+.03;P.vx=P.vy=P.vz=0;P.pitch=0;P.stam=100;P.sprint=false;tod=.42;window.__n.stir=window.__n.drops=window.__n.feet=0;HH.wading16.steps=0;return 1})()`); await step(40); };
  const shots = []; const cam = n => G(`(()=>{const y=window.__at.${n}[2],r=[Math.cos(y),-Math.sin(y)],f=[-Math.sin(y),-Math.cos(y)];window.__cam=()=>({x:P.x+r[0]*2.4+f[0]*.8,y:tideSurf1125()+.8,z:P.z+r[1]*2.4+f[1]*.8,yaw:y+Math.PI/2+.25,pitch:-.2});return 1})()`);
  const snap = async name => { await page.evaluate(() => { window.__blind(false); window.__fix111.ev('DR.level=0'); window.__step(1, 60); window.__blind(true); }); shots.push([name, (await page.screenshot({ type: 'jpeg', quality: 84 })).toString('base64')]); };
  const mx = (a, f) => Math.max(...a.map(f)), mn = (a, f) => Math.min(...a.map(f)), mean = (a, f) => a.reduce((s, x) => s + f(x), 0) / a.length, cm = x => (x * 100).toFixed(0) + ' cm';
  const leap = a => { let m = 0; for (let i = 1; i < a.length; i++) for (const k of [0, 1]) m = Math.max(m, Math.hypot(...[0, 1, 2].map(j => a[i].w[k][j] - a[i - 1].w[k][j]))); return m * 100; };
  const sees = {}, res = {};
  for (const n of ['dry', 'shin', 'knee', 'waist']) for (const run of [0, 1]) {
    if (!at[n]) continue; await go(n); await cam(n); await axis(1, run ? -1 : -.8); if (run) { await step(3); await page.evaluate(() => window.__padDown && window.__padDown(10, true)); await step(3); await page.evaluate(() => window.__padDown && window.__padDown(10, false)); }
    const a = await step(n === 'dry' && run ? 30 : 44, REC); if (n !== 'dry') await snap(n + (run ? '-running' : '-walking')); const b = await step(run ? 12 : 26, REC), all = a.concat(b).filter(q => q && q.w), late = all.slice(-24), c = await J('({...window.__n,steps:HH.wading16.steps})');
    res[n + run] = { v: mean(late, x => x.v), d: mean(late, x => x.d), late, all, c }; console.log('    ' + n + (run ? ' running' : ' walking'), JSON.stringify({ v: +res[n + run].v.toFixed(2), d: +res[n + run].d.toFixed(2), ...c }));
  }
  await axis(1, 0);
  for (const run of [0, 1]) { const V = ['dry', 'shin', 'knee', 'waist'].map(n => res[n + run].v); ok(V[0] > V[1] && V[1] > V[2] && V[2] > V[3], (run ? 'running' : 'walking') + ', the deeper the slower: ' + V.map(v => v.toFixed(2)).join(', ') + ' m/s (dry, shin, knee, waist)'); }
  ok(res.waist0.v / res.dry0.v > .4 && res.waist0.v / res.dry0.v < .8, 'to the waist a walk keeps ' + (100 * res.waist0.v / res.dry0.v).toFixed(0) + '% of its speed (the measured people: some two thirds)');
  for (const n of ['shin', 'knee', 'waist']) for (const run of [0, 1]) { const r = res[n + run]; ok(!r.all.some(q => q.sw), n + ': he walks, he does not swim'); ok(r.c.steps >= 1 && r.c.stir >= r.c.steps, n + (run ? ' running' : ' walking') + ': the feet stir the water (' + r.c.steps + ' steps, ' + r.c.stir + ' rings, ' + r.c.drops + ' drops)'); }
  ok(res.dry0.c.stir === 0 && res.dry1.c.stir === 0, 'on dry ground nothing splashes'); ok(res.shin1.c.drops / Math.max(1, res.shin1.c.steps) > 2 * res.shin0.c.drops / Math.max(1, res.shin0.c.steps), 'a runner throws far more water than a walker');
  for (const run of [0, 1]) { const L = res['waist' + run].late; ok(mn(L, x => Math.min(x.w[0][1], x.w[1][1])) > -.12, 'waist deep ' + (run ? 'in a hurry' : 'walking') + ', the wrists ride at the water, not under it (lowest ' + cm(mn(L, x => Math.min(x.w[0][1], x.w[1][1]))) + ')'); ok(mx(L, x => Math.max(x.w[0][1] - x.s[0][1], x.w[1][1] - x.s[1][1])) < -.12, 'and below the shoulders, no arm held out straight (highest ' + cm(mx(L, x => Math.max(x.w[0][1] - x.s[0][1], x.w[1][1] - x.s[1][1]))) + ' from the shoulder, at most ' + cm(mx(L, x => Math.max(...x.ahead))) + ' ahead of it)'); ok(mx(L, x => Math.max(...x.ahead)) < .46, 'the elbows stay bent'); }
  for (const k in res) ok(leap(res[k].all.slice(8)) < (k.endsWith('1') ? 15 : 7), k.replace('0', ' walking').replace('1', ' running') + ': no hand jumps (' + leap(res[k].all.slice(8)).toFixed(1) + ' cm a frame)');

  /* through his own eyes, and with the wading off for comparison */
  await G("S.camera63='first';window.__cam=null;1"); await go('knee'); await G('P.pitch=-.75;1'); await axis(1, -1); await step(48); await snap('own-eyes-running'); await axis(1, 0);
  ok((await J('HH.wading16.err')) === null, 'no errors inside the wading: ' + await J('HH.wading16.err')); ok((await J('HH.strokes16.err')) === null, 'nor inside the water');
  shots.forEach(([n, b]) => fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from(b, 'base64')));
  ok(errors.length === 0, 'no page errors ' + errors.slice(0, 2).join(' | ')); console.log(fails ? fails + ' failed' : 'all passed'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e.stack || e)); process.exit(1); });
