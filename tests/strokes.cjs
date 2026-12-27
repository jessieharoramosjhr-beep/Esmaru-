/* The strokes (055zzzzzz7, HH.strokes16) on the virtual Xbox controller: Mateo treads water, swims the breaststroke with his head up, goes arm over
   arm in a hurry (L3), dives (B); one of Lisuna's people swims arm over arm with the shoulders rolling. Every joint is measured against the water.
   Pictures: qa/strokes/. Run: node tests/strokes.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'strokes'); fs.mkdirSync(OUT, { recursive: true });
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
  /* a swimming place with room ahead; the sea held at its middle height; every joint of the drawn body written down */
  const at = await J(`(()=>{const o=tideSurf1125;window.__tide=SEA+.74;tideSurf1125=function(){return window.__tide!=null?window.__tide:o.apply(this,arguments)};const cf=cinematicFrame69;cinematicFrame69=function(){return window.__cam?window.__cam():cf.apply(this,arguments)};
    HH.on('drawHumanMesh:after',function(dn,a,b,c,x,y,z,yaw,an,mv,t,o){if(!o||!o.player63||o.viewmodel63||o.armsOnly63)return;const B=HU.bones,s=tideSurf1125(),h=b=>B[b*16+13]-s,q=b=>[B[b*16+12]-P.x,B[b*16+13]-s,B[b*16+14]-P.z];const k=(a,b,c)=>{const A=q(a),M=q(b),C=q(c),u=[0,1,2].map(i=>M[i]-A[i]),v=[0,1,2].map(i=>C[i]-M[i]);return Math.acos(Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1]+u[2]*v[2])/Math.hypot(...u)/Math.hypot(...v))))};
      window.__j={wl:q(19),wr:q(21),el:h(4),er:h(6),head:h(2),hip:h(0),sl:q(3),sr:q(5),kl:k(7,8,22),kr:k(9,10,24),al:q(22),ar:q(24),hd:q(2)}},{id:'test/strokes',owner:'claudeA',order:900001});
    let best=null;for(let r=6;r<170;r+=4)for(let i=0;i<16;i++){const x=P.x+Math.cos(i*.39)*r,z=P.z+Math.sin(i*.39)*r;for(let y=0;y<4;y++){const yaw=y*Math.PI/2,fx=-Math.sin(yaw),fz=-Math.cos(yaw);let n=0;for(let d=-3;d<16;d+=1.5){const X=x+fx*d,Z=z+fz*d;let ok=1;for(const s of[-1.2,1.2]){const A=X+fz*s,C=Z-fx*s;if(A<8||C<8||A>SX-8||C>SZ-8){ok=0;break}const w=sw119Surface(A,SEA+.5,C);if(w==null||w>SEA+1.6||w-sw119Bed(A,C,SEA+.88)<3||coll(A,SEA,C,.5,1.6)){ok=0;break}}if(!ok)break;n++}if(!best||n>best[3])best=[x,z,yaw,n]}}
    S.camera63='third';window.__at=best;return best})()`);
  ok(at && at[3] >= 8, 'open water to swim in ' + JSON.stringify(at));
  const REC = `(()=>({...window.__j,m:SW119.mode,u:SW119.ph,v:Math.hypot(P.vx,P.vz),y:P.y,ne:HH.strokes16.mine.cur[42],roll:Math.atan2(window.__j.sr[1]-window.__j.sl[1],Math.hypot(window.__j.sr[0]-window.__j.sl[0],window.__j.sr[2]-window.__j.sl[2]))}))()`;
  const go = async () => { await axis(1, 0); await G(`(()=>{const b=window.__at;P.x=b[0];P.z=b[1];P.yaw=b[2];P.y=SEA+.74-1.4;P.vx=P.vy=P.vz=0;P.pitch=0;P.stam=100;P.sprint=false;tod=.42;return 1})()`); await step(50); };
  const shots = []; const cam = (side, up, back, turn, pitch) => G(`(()=>{const y=window.__at[2],r=[Math.cos(y),-Math.sin(y)],f=[-Math.sin(y),-Math.cos(y)];window.__cam=()=>({x:P.x+r[0]*${side}+f[0]*${back},y:tideSurf1125()+${up},z:P.z+r[1]*${side}+f[1]*${back},yaw:y+Math.PI/2+${turn},pitch:${pitch}});return 1})()`);
  /* four frames, not one: the mirror under the surface is drawn a frame behind, and right after a cut it still shows him from the last camera */
  const snap = async name => { await page.evaluate(() => { window.__blind(false); window.__fix111.ev('DR.level=0'); window.__step(4, 60); window.__blind(true); }); shots.push([name, (await page.screenshot({ type: 'jpeg', quality: 84 })).toString('base64')]); };
  const mx = (a, f) => Math.max(...a.map(f)), mn = (a, f) => Math.min(...a.map(f)), mean = (a, f) => a.reduce((s, x) => s + f(x), 0) / a.length;
  const leap = a => { let m = 0; for (let i = 1; i < a.length; i++) for (const k of ['wl', 'wr', 'al', 'ar', 'hd']) m = Math.max(m, Math.hypot(...[0, 1, 2].map(j => a[i][k][j] - a[i - 1][k][j]))); return m * 100; };
  const cm = x => (x * 100).toFixed(0) + ' cm';

  await go(); let a = await step(90, REC);
  ok(a.every(x => x.m === 'tread'), 'with the stick let go he treads water'); ok(mn(a, x => x.head) > -.04 && mx(a, x => x.head) < .22, 'the base of his skull stays at the water, the mouth some 7 cm higher: ' + cm(mn(a, x => x.head)) + ' to ' + cm(mx(a, x => x.head)));
  ok(mx(a, x => Math.max(x.wl[1], x.wr[1])) < -.05, 'his hands scull under the surface'); ok(mx(a, x => x.kl) - mn(a, x => x.kl) > .5, 'his knees work: ' + (mn(a, x => x.kl) * 57.3).toFixed(0) + ' to ' + (mx(a, x => x.kl) * 57.3).toFixed(0) + ' degrees');
  await cam(2.3, .42, 1.2, .45, -.15); await snap('mateo-treading'); await cam(2.5, -.55, .5, .15, -.08); await snap('mateo-treading-from-below');

  await axis(1, -1); const into = await step(60, REC); a = await step(200, REC); const br = a;
  ok(a.every(x => x.m === 'breast'), 'the left stick: he swims the breaststroke'); const vb = mean(a, x => x.v); ok(vb > .6 && vb < .9, 'at ' + vb.toFixed(2) + ' m/s'); ok(mx(a, x => x.v) / mn(a, x => x.v) > 1.5, 'the speed surges with the stroke: ' + mn(a, x => x.v).toFixed(2) + ' to ' + mx(a, x => x.v).toFixed(2));
  ok(mx(a, x => Math.max(x.wl[1], x.wr[1])) < .03, 'the hands never leave the water (highest ' + cm(mx(a, x => Math.max(x.wl[1], x.wr[1]))) + ')'); ok(mn(a, x => x.head) > -.06, 'the head stays up (lowest ' + cm(mn(a, x => x.head)) + ' at the base of the skull)');
  ok(mx(a, x => x.kl) > 1.7 && mn(a, x => x.kl) < .35, 'the knees draw up to ' + (mx(a, x => x.kl) * 57.3).toFixed(0) + ' degrees and straighten'); ok(mx(a, x => Math.hypot(x.al[0] - x.ar[0], x.al[2] - x.ar[2])) > .7, 'and the feet go wide: ' + cm(mx(a, x => Math.hypot(x.al[0] - x.ar[0], x.al[2] - x.ar[2]))));
  ok(leap(into) < 9 && leap(a) < 9, 'no joint jumps: at most ' + leap(into).toFixed(1) + ' cm a frame starting, ' + leap(a).toFixed(1) + ' swimming');
  await cam(2.4, .40, .9, .25, -.14); for (let i = 0; i < 4; i++) { await step(24); await snap('mateo-breaststroke-' + (i + 1)); }

  await go(); await axis(1, -1); await step(20); await page.evaluate(() => { window.__padDown(10, true); }); await step(4); await page.evaluate(() => { window.__padDown(10, false); }); const sp = await step(60, REC); a = await step(150, REC);
  ok(a.filter(x => x.m === 'crawl').length > 140, 'L3: in a hurry he goes arm over arm'); const vc = mean(a, x => x.v); ok(vc > vb * 1.2 && vc < 1.3, 'faster: ' + vc.toFixed(2) + ' m/s'); ok(mx(a, x => x.wl[1]) > .08 && mx(a, x => x.wr[1]) > .08, 'each hand comes over the water (' + cm(mx(a, x => x.wl[1])) + ', ' + cm(mx(a, x => x.wr[1])) + ')'); ok(mn(a, x => x.wl[1]) < -.32, 'and pulls ' + cm(-mn(a, x => x.wl[1])) + ' deep'); ok(mn(a, x => x.head) > -.02, 'his head is up'); ok(leap(sp) < 13 && leap(a) < 13, 'no joint jumps: ' + leap(sp).toFixed(1) + ' cm a frame changing over, ' + leap(a).toFixed(1) + ' swimming');
  await cam(2.4, .40, .9, .25, -.14); for (let i = 0; i < 4; i++) { await step(17); await snap('mateo-in-a-hurry-' + (i + 1)); }

  /* the way Lisuna's people swim, on this body */
  await G('playerDNA().native63=true;1'); await go(); await axis(1, -1); await step(60); a = await step(210, REC);
  ok(a.every(x => x.m === 'crawl'), 'one of Lisuna’s people swims arm over arm without hurrying'); const vn = mean(a, x => x.v); ok(vn > .8 && vn < 1.15, 'at ' + vn.toFixed(2) + ' m/s'); const ro = (mx(a, x => x.roll) - mn(a, x => x.roll)) * 57.3; ok(ro > 65 && ro < 120, 'the shoulders roll ' + ro.toFixed(0) + ' degrees from side to side'); ok(mx(a, x => x.wl[1]) > .1 && mx(a, x => x.wr[1]) > .1, 'high elbows over the water'); ok(leap(a) < 13, 'no joint jumps: ' + leap(a).toFixed(1) + ' cm a frame');
  await cam(2.4, .40, .9, .25, -.14); for (let i = 0; i < 4; i++) { await step(25); await snap('lisunas-people-' + (i + 1)); } await axis(1, 0);
  await go(); await step(60); await cam(2.5, -.55, .5, .15, -.08); await snap('lisunas-people-treading');

  /* under: B held, the stick ahead */
  await go(); await page.evaluate(() => window.__padDown(1, true)); await step(70); await axis(1, -1); a = await step(110, REC);
  ok(a.at(-1).y < -0 + (await J('SEA')) - 1.2, 'B takes him under'); ok(a.filter(x => x.m === 'under').length > 70, 'he swims under water');
  await G(`(()=>{const y=window.__at[2],r=[Math.cos(y),-Math.sin(y)],f=[-Math.sin(y),-Math.cos(y)];window.__cam=()=>({x:P.x+r[0]*2.3+f[0]*.7,y:P.y+1.35,z:P.z+r[1]*2.3+f[1]*.7,yaw:y+Math.PI/2+.2,pitch:-.12});return 1})()`);
  for (let i = 0; i < 3; i++) { await step(30); await snap('under-water-' + (i + 1)); }
  await page.evaluate(() => window.__padDown(1, false)); await axis(1, 0); await G('window.__cam=null;1'); const deep = await J('tideSurf1125()-P.y-P.eye'); let up = 0; while (up < 900 && !await J('P.y+P.eye>tideSurf1125()')) { await step(30); up += 30; }
  ok(up < 900 && deep / (up / 60) > .25, 'let go, he comes up from ' + deep.toFixed(1) + ' m in ' + (up / 60).toFixed(1) + ' s');

  /* through his own eyes: the same hands */
  await G("S.camera63='first';delete playerDNA().native63;1"); await go(); await axis(1, -1); await step(80); for (let i = 0; i < 4; i++) { await step(25); await G('P.pitch=-.12;1'); await snap('own-eyes-breaststroke-' + (i + 1)); } await axis(1, 0); await G("S.camera63='third';1");
  await G('delete playerDNA().native63;window.__tide=null;1'); ok(await J('HH.strokes16.err') === null, 'no errors inside ' + await J('HH.strokes16.err')); console.log('    pose ' + (await J('HH.strokes16.stats.ms')).toFixed(3) + ' ms');
  const found = errors.slice(); for (const [n, b] of shots) fs.writeFileSync(path.join(OUT, n + '.jpg'), Buffer.from(b, 'base64'));
  ok(!found.length, 'no page errors ' + found.slice(0, 3).join(' | ')); console.log(fails ? fails + ' failed' : 'all passed'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
