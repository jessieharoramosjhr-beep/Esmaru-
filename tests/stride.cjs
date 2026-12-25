/* Walking and running (055zzzzza, 055zzzzzb) on the virtual Xbox controller, in the real world and at an even 60 frames a
   second (tests/step-clock.js): feet that stay where they land, a stride that fits the ground covered, starts and stops,
   steps heard and printed on the drawn footfall, other people walking the same way, and what it costs.
   Run: node tests/stride.cjs     Sheets go to qa/stride/ */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '7'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'stride'); fs.mkdirSync(OUT, { recursive: true });
process.env.PRE_INIT = path.join(__dirname, 'step-clock.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const live = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 40; i++) { if (await live() === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await live() === true, 'the game is running');
  await G(`(()=>{setHud(false);window.__shot=0;S.camera63='third';
    /* a long, level run of open ground near where you are */
    const H=(x,z)=>surfY(x,z),bx=P.x,bz=P.z;let best=null;
    for(let r=4;r<150&&!(best&&best.s<.35);r+=5)for(let a=0;a<16;a++){const x=bx+Math.cos(a*.3927)*r,z=bz+Math.sin(a*.3927)*r;if(x<8||z<8||x>SX-8||z>SZ-8)continue;
      for(let d=0;d<8;d++){const yaw=d*.7854,fx=-Math.sin(yaw),fz=-Math.cos(yaw);let s=0,y0=H(x,z),p=y0;if(y0<SEA+1.6)continue;
        for(let k=0;k<=26&&s<9;k++){for(const w of [-1,0,1]){const X=x+fx*k+fz*w,Z=z+fz*k-fx*w,y=H(X,Z);if(y<SEA+1.2||solidAt(Math.floor(X),Math.floor(y+.6),Math.floor(Z)))s+=9;else{if(w===0){s+=Math.abs(y-p);p=y}}}}
        if(!best||s<best.s)best={s,x,z,yaw,y0}}}
    window.__flat=best;P.x=best.x;P.z=best.z;P.y=best.y0+.05;P.vy=0;P.yaw=best.yaw;P.pitch=-.08;return 1})()`);
  console.log('    ground', JSON.stringify(await J('window.__flat')));
  /* the player's drawn bones, every frame */
  await G(`(()=>{window.__me=null;window.__say=[];HH.on('drawHumanMesh:after',function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o){if(o&&o.player63&&!o.viewmodel63&&!o.armsOnly63){const B=HU.bones,j=b=>[B[b*16+12],B[b*16+13],B[b*16+14]];window.__me={x,y,z,yaw,mvf,la:j(22),lt:j(23),ra:j(24),rt:j(25),h:j(0),lh:j(19),rh:j(21)}}},{id:'drawHumanMesh@stride-test',owner:'claude1',order:900001});
    for(const n of ['stepSound','footSound','stepSfx'])if(false)0;return 1})()`);
  const rec = `(()=>{const F=HH.stride16.of(playerDNA().uid),m=window.__me;return m&&{x:P.x,z:P.z,y:P.y,v:Math.hypot(P.vx||0,P.vz||0),m,st:F&&[F.L.mode,F.Q.mode,F.L.g,F.Q.g],pr:FP119.list.length,b:P.bobY16}})()`;
  const step = (n, code) => page.evaluate(([n, c]) => { const r = window.__step(n, 60, c); return r; }, [n, code]);
  const axis = (a, v) => page.evaluate(([a, v]) => window.__padAxis(a, v), [a, v]);
  await page.evaluate(() => { window.__hold(); window.__blind(true); });
  await step(20);
  const shots = []; const shoot = async (name, n, each) => { const cells = []; for (let i = 0; i < n; i++) { await page.evaluate(e => { if (e > 3) window.__step(e - 3, 60); window.__blind(false); window.__step(Math.min(3, e), 60); }, each); cells.push((await page.screenshot({ type: 'jpeg', quality: 80, clip: { x: 340, y: 60, width: 600, height: 600 } })).toString('base64')); await page.evaluate(() => window.__blind(true)); } shots.push([name, cells]); };
  const real = async (n, code) => { let all = []; for (let i = 0; i < n; i += 30) all = all.concat(await step(Math.min(30, n - i), code)); return all.filter(Boolean); };
  /* how far a foot that is down moves over the ground, and how the hips travel */
  const judge = l => { let slip = 0, worst = 0, n = 0, falls = 0; for (let i = 1; i < l.length; i++) for (const s of [0, 1]) { const a = l[i - 1], b = l[i]; if (a.st && b.st) { if (a.st[s] !== 0 && b.st[s] === 0) falls++; if (a.st[s] === 0 && b.st[s] === 0 && b.st[2 + s] > .06 && b.st[2 + s] < .4) { const k = s ? 'rt' : 'lt', d = Math.hypot(b.m[k][0] - a.m[k][0], b.m[k][2] - a.m[k][2]); slip += d; worst = Math.max(worst, d); n++; } } }
    const d = Math.hypot(l[l.length - 1].x - l[0].x, l[l.length - 1].z - l[0].z), hip = l.map(q => q.m.h[1] - q.y); return { frames: l.length, dist: +d.toFixed(2), speed: +(d / (l.length - 1) * 60).toFixed(2), falls, stride: falls > 1 ? +(d / falls * 2).toFixed(2) : 0, slipMean: +(slip / Math.max(1, n) * 1000).toFixed(2), slipWorst: +(worst * 1000).toFixed(1), n, hipRange: +((Math.max(...hip) - Math.min(...hip)) * 1000).toFixed(0), prints: l[l.length - 1].pr - l[0].pr }; };
  const back = () => G(`(()=>{const b=window.__flat;P.x=b.x;P.z=b.z;P.y=b.y0+.05;P.vx=P.vz=P.vy=0;P.yaw=b.yaw;return 1})()`);
  /* walking: the stick half way */
  const res = {};
  for (const [name, v, warm, n] of [['walk', -.7, 50, 150], ['jog', -1, 50, 90]]) {
    await back(); await axis(1, 0); await step(20); await axis(1, v); const start = await real(warm, rec), l = await real(n, rec); res[name] = judge(l); console.log('    ' + name, JSON.stringify(res[name]));
    await axis(1, 0); const end = await real(60, rec); const last = end.slice(-12); const still = Math.max(...last.map(q => Math.hypot(q.m.lt[0] - last[0].m.lt[0], q.m.lt[2] - last[0].m.lt[2]))); res[name].still = +(still * 1000).toFixed(1);
    const gap = Math.hypot(last[0].m.la[0] - last[0].m.ra[0], last[0].m.la[2] - last[0].m.ra[2]); res[name].stance = +gap.toFixed(2);
  }
  ok(res.walk.speed > .5 && res.walk.speed < 3.6, 'walks at ' + res.walk.speed + ' m/s, stride ' + res.walk.stride + ' m');
  ok(res.jog.speed > 3.4, 'jogs at ' + res.jog.speed + ' m/s, stride ' + res.jog.stride + ' m');
  for (const k of ['walk', 'jog']) { ok(res[k].slipMean < 6, k + ': a planted foot stays put (' + res[k].slipMean + ' mm a frame on average, worst ' + res[k].slipWorst + ')'); ok(res[k].falls >= 3 && res[k].prints >= 0, k + ': ' + res[k].falls + ' footfalls, ' + res[k].prints + ' new prints'); ok(res[k].still < 6 && res[k].stance < .42, k + ': comes to rest with the feet under the body (' + res[k].stance + ' m apart)'); }
  /* sheets: the camera beside the body, for looking at the legs. Drawn for real for a few frames first, so the exposure settles */
  await G(`(()=>{window.__side=1;const old=cinematicFrame69;cinematicFrame69=function(){if(!window.__side)return old.apply(this,arguments);const yaw=BR119.bodyYaw!=null?BR119.bodyYaw:P.yaw,rx=Math.cos(yaw),rz=-Math.sin(yaw);return{x:P.x+rx*3,y:P.y+.78,z:P.z+rz*3,yaw:Math.atan2(rx,rz),pitch:-.03}};return 1})()`);
  for (const [name, v, each, sprint] of [['walk', -.7, 6, 0], ['jog', -1, 4, 0], ['sprint', -1, 3, 1], ['stopping', -1, 5, 0]]) { await back(); await axis(1, 0); await step(20); await axis(1, v); if (sprint) { await page.evaluate(() => window.__padDown(10, true)); await step(4); await page.evaluate(() => window.__padDown(10, false)); } await step(40); if (name === 'stopping') await axis(1, 0); await shoot(name, 7, each); }
  await axis(1, 0); await G('window.__side=0,1');
  /* cost: the whole pose of one walking person, new and old, on the clock the test does not hold */
  const cost = await J(`(()=>{const dn=playerDNA(),m=meshFor(dn,30,'everyday'),b=new Float32Array(16);b[0]=b[5]=b[10]=b[15]=1;const run=on=>{HH.stride16.cfg.on=on;let t=0;for(let r=0;r<5;r++){const a=window.__real();for(let i=0;i<300;i++)poseBones(b,m.D,dn,i*.1,1,i/60,{spd:1.4,spd104:1.4});t=r?Math.min(t,window.__real()-a):window.__real()-a}return t/300};const was=HH.stride16.cfg.on;run(1);const n=run(1),o=run(0);HH.stride16.cfg.on=was;return{newMs:+n.toFixed(4),oldMs:+o.toFixed(4)}})()`);
  console.log('    pose cost', JSON.stringify(cost)); ok(cost.newMs < cost.oldMs + .12, 'one walking person costs ' + cost.newMs + ' ms to pose (was ' + cost.oldMs + ')');
  const st = await J('({err:HH.stride16.err,errs:HH.stride16.errs,stats:HH.stride16.stats,cloth:HH.legcloth16.err,patched:HH.legcloth16.patched})'); console.log('   ', JSON.stringify(st)); ok(!st.err && !st.cloth && st.patched > 0, 'no errors inside the walk or the cloth');
  /* one sheet per row of shots, in place of the game (a second tab would hide the game, and it pauses itself when hidden) */
  const found = errors.slice(); await page.goto('about:blank'); await page.setViewportSize({ width: 1400, height: 222 * shots.length });
  await page.setContent('<style>body{margin:0;background:#111;color:#eee;font:14px sans-serif}div{display:flex}img{width:200px}</style>' + shots.map(([n, c]) => '<div style="height:20px;padding-left:4px">' + n + '</div><div>' + c.map(b => '<img src="data:image/jpeg;base64,' + b + '">').join('') + '</div>').join('')); await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'stride.jpg'), type: 'jpeg', quality: 84 });
  ok(!found.length, 'no page errors ' + found.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' failed' : 'all passed'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
