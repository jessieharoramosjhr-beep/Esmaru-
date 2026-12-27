/* The Pale Ones on their feet (055zzzzzz1 with o.pale, and HH.paleBody16): wide, uneven steps that hold the ground, a trunk that lurches, a head that stays on you, and a start at
   something sudden. Sources: docs/BODY-PHYSICS.md section 14. Pictures: qa/pale-walk/. Run: node tests/pale-walk.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'pale-walk'); fs.mkdirSync(OUT, { recursive: true }); process.env.PRE_INIT = path.join(__dirname, 'step-clock.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 300); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, live = () => J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene');
  for (let i = 0; i < 40; i++) { if (await live() === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); } ok(await live() === true, 'the game is running');
  await page.addStyleTag({ content: 'body > *:not(canvas):not(#eat16), body > *:not(canvas):not(#eat16) *{visibility:hidden!important}' });
  const step = (n, code) => page.evaluate(([n, c]) => window.__step(n, 60, c), [n, code]), down = (b, on) => page.evaluate(([b, on]) => window.__padDown(b, on), [b, on]); await page.evaluate(() => { window.__hold(); window.__blind(true); });
  const spot = await J(`(()=>{let b=null;for(const tol of[.35,.7,1.2])for(let r=2;r<240&&!b;r+=3)for(let q=0;q<40&&!b;q++){const x=P.x+Math.cos(q*.157)*r,z=P.z+Math.sin(q*.157)*r;if(x<14||z<16||x>SX-14||z>SZ-14)continue;const g=surfY(x,z);if(!(g>SEA+1.2))continue;let k=1;for(let a=-1;a<=1&&k;a++)for(let c=-12;c<=1&&k;c++){const h=surfY(x+a,z+c);if(!(Math.abs(h-g)<tol)||coll(x+a,h+.12,z+c,.35,1.6))k=0}if(k)b=[x,g,z,tol]}window.__sp=b;
    const cf=cinematicFrame69;cinematicFrame69=function(){return window.__cam?window.__cam():cf.apply(this,arguments)};window.__m=null;
    HH.on('drawHumanMesh:after',function(dn,a,b,c,x,y,z,yaw,an,mv,t,o){if(!o||!o.pale||o.walkActor11410!==window.__e)return;const B=HU.bones,q=b=>[B[b*16+12],B[b*16+13],B[b*16+14]],r=b=>Math.atan2(B[b*16+1],B[b*16+5]);window.__m={al:q(22),ar:q(24),bl:q(23),br:q(25),hd:q(2),ch:q(1),wl:q(19),wr:q(21),tr:r(1),hr:r(2),ph:o.pale.act&&o.pale.act.phase}},{id:'test/pale-walk',owner:'claudeA',order:900001});return b})()`); ok(Array.isArray(spot), 'level ground');
  const snap = async n => { await page.evaluate(() => { window.__blind(false); window.__fix111.ev('DR.level=0'); window.__step(2, 60); window.__fix111.ev('DR.level=9'); window.__blind(true); }); fs.writeFileSync(path.join(OUT, n + '.jpg'), await page.screenshot({ type: 'jpeg', quality: 84 })); };
  const REC = `(()=>({m:window.__m&&JSON.parse(JSON.stringify(window.__m)),e:[__e.x,__e.y,__e.z],v:Math.hypot(__e.vx,__e.vz),d:Math.hypot(__e.x-P.x,__e.z-P.z),yaw:__e.yaw}))()`, h2 = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]), cm = x => (x * 100).toFixed(1) + ' cm';
  await page.evaluate(() => window.__fix111.ev('DR.level=9'));
  /* one Pale One, eleven metres off on open ground at dusk, and nobody else near. The player stands and looks; the walk is the game's own */
  const bring = d => J(`(()=>{for(const q of ents)if(q!==P&&(q.type==='villager'||q.type==='husk')&&Math.hypot(q.x-__sp[0],q.z-__sp[2])<30)q.x+=60;const w=__sp;P.x=w[0];P.z=w[2];P.y=surfY(P.x,P.z)+.02;P.vx=P.vz=0;P.hp=100;P.yaw=0;P.pitch=-.06;S.camera63='first';tod=.42;const e=window.__e=spawnMob('husk',w[0],surfY(w[0],w[2]-${d})+.02,w[2]-${d});e.hp=80;e.yaw=Math.PI;return MOBS.husk.speed})()`);
  const watch = async (n, code) => { const L = []; for (let i = 0; i < n; i++) { await page.evaluate(() => window.__blind(false)); const q = await step(1, code || REC); await page.evaluate(() => window.__blind(true)); L.push(q[0]); } return L; };
  const side = `()=>{const e=window.__e,y=Math.atan2(P.x-e.x,P.z-e.z)+Math.PI,s=Math.sin(y+1.45),c=Math.cos(y+1.45);return{x:e.x+s*2.7,y:e.y+1.15,z:e.z+c*2.7,yaw:y+1.45,pitch:-.1}}`;
  await bring(11); await step(30);
  await G(`window.__cam=${side}`); const go = `(()=>{const e=window.__e,dx=P.x-e.x,dz=P.z-e.z;P.hp=100;steer(e,P.x,P.z,1.25,1/60);return ${REC}})()`;
  const A = await watch(200, go), W = A.filter(q => q.m && q.v > .5); ok(W.length > 100, 'it comes on foot at ' + (W.reduce((s, q) => s + q.v, 0) / (W.length || 1)).toFixed(2) + ' m/s (' + [...new Set(W.map(q => q.m.ph))] + ')');
  for (let k = 1; k <= 4; k++) { await step(9, go); await snap('coming-' + k); }
  /* a foot is down while the ball of it is near the ground and hardly moves */
  const steps = []; let slide = 0, n = 0, worst = 0; for (const s of ['l', 'r']) { let at = null, len = 0; for (let i = 1; i < W.length; i++) { const a = W[i - 1].m['b' + s], b = W[i].m['b' + s], low = b[1] - W[i].e[1] < .055, v = h2(a, b); if (low && v < .009) { len++; slide += v; n++; worst = Math.max(worst, v); at = [...b, i, s]; } else { if (len > 6) steps.push(at); len = 0; } } if (len > 6) steps.push(at); }
  steps.sort((a, b) => a[3] - b[3]); ok(n > 60 && slide / n < .0022, 'its feet hold the ground: ' + (slide / n * 1000).toFixed(2) + ' mm a frame on average, worst ' + (worst * 1000).toFixed(1));
  const wide = [], long = []; for (let i = 1; i < steps.length; i++) { const a = steps[i - 1], b = steps[i], q = W[b[3]], f = [Math.sin(q.yaw), Math.cos(q.yaw)]; if (a[4] === b[4]) continue; const dx = b[0] - a[0], dz = b[2] - a[2]; wide.push(Math.abs(dx * f[1] - dz * f[0])); long.push(Math.abs(dx * f[0] + dz * f[1])); }
  const mean = a => a.reduce((s, x) => s + x, 0) / (a.length || 1), cv = a => Math.sqrt(mean(a.map(x => (x - mean(a)) ** 2))) / mean(a);
  ok(wide.length > 3 && mean(wide) > .11 && mean(wide) < .26, 'the feet are set wide apart: ' + cm(mean(wide)) + ' (' + wide.map(x => (x * 100).toFixed(0)).join(' ') + ')'); ok(long.length > 3 && cv(long) > .04, 'no two steps the same: ' + long.map(x => (x * 100).toFixed(0)).join(' ') + ' cm');
  const tr = W.map(q => q.m.tr), hr = W.map(q => q.m.hr), rng = a => Math.max(...a) - Math.min(...a); ok(rng(tr) > .06, 'the trunk goes from side to side: ' + (rng(tr) * 57.3).toFixed(1) + ' degrees'); console.log('     the head rolls ' + (rng(hr) * 57.3).toFixed(1) + ' degrees');
  let j = 0; for (let i = 1; i < A.length; i++) if (A[i].m && A[i - 1].m) for (const s of ['wl', 'wr', 'al', 'ar', 'hd']) j = Math.max(j, Math.hypot(...[0, 1, 2].map(k => A[i].m[s][k] - A[i - 1].m[s][k]))); ok(j < .13, 'nothing jumps (' + cm(j) + ' in one picture at most)');
  /* left to itself, from the player's own eyes: it watches, then it comes */
  await G('window.__cam=null;__e.dead=true;__e.hp=0;ents.splice(ents.indexOf(__e),1);1'); await bring(9); await step(20); await snap('own-eyes-1'); await step(70); await snap('own-eyes-2');
  /* something sudden: RT, an empty swing in front of it */
  const s0 = await J('HH.paleBody16.starts'); await G('(()=>{const e=window.__e;e.x=P.x;e.z=P.z-3.6;e.y=surfY(e.x,e.z)+.02;e.yaw=Math.PI;e._pale63=null;CB.holster=true;P.stam=100;return 1})()'); await down(7, true); await step(4); await down(7, false); await step(20); console.log('     starts: ' + (await J('HH.paleBody16.starts') - s0) + ', state ' + await J('window.__m&&window.__m.ph'));
  await snap('own-eyes-3'); await G('P.hp=100;1');
  ok(await J('HH.paleBody16.err||HH.stride16.err||null') === null && await J('HH.paleBody16.n') > 100, 'no errors inside, and the layer is worn ' + await J('[HH.paleBody16.err,HH.stride16.err,HH.paleBody16.n]'));
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? fails + ' FAILED' : 'all passed'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL', e.stack || e); process.exit(1); });
