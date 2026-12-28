/* Scent (055zzzzzzzl) in First Light: a deer straight downwind smells you far off, the same deer upwind does not; clean and dirty differ; the Eye shows only what the wind brings. Pictures: qa/scent/.
   Run: node tests/scent.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path');
const OUTW = path.join(__dirname, '..', 'qa', 'scent'); fs.mkdirSync(OUTW, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 900000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 20000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  /* Eagle Eye: click both sticks together (055zzz1 body controls), held for a few frames so the slow test browser sees them */
  const press = async () => { await page.evaluate(() => { window.__padDown(10, true); window.__padDown(11, true); return new Promise(r => { let k = 0; const f = () => ++k >= 3 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }); }); await page.evaluate(() => { window.__padDown(10, false); window.__padDown(11, false); }); await page.waitForTimeout(900); };
  /* SwiftShader draws a few frames a second: wait for the result */
  const until = async (expr, ms = 25000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(250); } console.log('   waited in vain for', expr.slice(0, 90)); return false; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const shot = n => page.screenshot({ path: path.join(OUTW, n + '.jpg'), type: 'jpeg', quality: 80 });
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  await clear(); let s; const C = `HH.scent16`;
  s = await J(require('./open-ground.cjs')(26)); console.log('   open ground', JSON.stringify(s));
  await G(`(()=>{CORE.f=100;P.hp=100;P.sprint=false;for(const e of ents)if(!e.v)e.dead=true;else e.hidden=true;window.__air=(from,spd)=>{WEB16.W.dirFrom=from;WEB16.W.spd=spd;WX.r=0;HH.scent16.wind();return HH.scent16.dir};window.__a=[P.yaw,.6];
    HH.on('tick:after',()=>{WEB16.W.dirFrom=__a[0];WEB16.W.spd=__a[1];WX.r=0;P.hp=100;const q=window.__s;if(q&&q.hold){q.e.x=q.x;q.e.z=q.z;q.e.y=surfaceY(q.x,q.z)}},{id:'test/air',owner:'claudeA',order:999998});
    window.__dir=()=>{HH.scent16.wind();return HH.scent16.dir};
    window.__put=(type,side,d)=>{if(window.__s)__s.e.dead=true;const w=__dir(),x=P.x+w[0]*d*side,z=P.z+w[1]*d*side,e=spawnMob(type,x,surfaceY(x,z),z);e.state='wander';window.__s={e,x,z,hold:false};return e};
    window.__notice=(type,side,d)=>{const e=__put(type,side,d);/* 055zzc lets whoever is further off think every few steps only */for(let i=0;i<16&&e.state!=='flee';i++)updateEnt(e,.05);return{state:e.state,sm:e.sm,nose:+HH.scent16.nose(e).toFixed(2)}};return 1})()`);
  s = await J(`(()=>{HH.scent16.wind();const d=HH.scent16.dir,c=HH.scent16.carry;return{l:+Math.hypot(d[0],d[1]).toFixed(2),down:c(0,0,d[0]*20,d[1]*20),up:c(0,0,-d[0]*20,-d[1]*20),across:c(0,0,d[1]*20,-d[0]*20),spd:d[2]}})()`); console.log('   the wind', JSON.stringify(s)); ok(s.l === 1 && s.down > .9 && s.up === 0 && s.across === 0, 'the wind carries it down, not up and not across');
  const see = async (type, side, d) => { const r = await J(`__notice('${type}',${side},${d})`); console.log('   ' + type + (side > 0 ? ' downwind ' : ' upwind ') + d + ' m', JSON.stringify(r)); return r; };
  await G(`(hyg107Set(P,60,10),1)`).catch(() => {});
  let a = await see('deer', 1, 18), b = await see('deer', -1, 18); ok(a.state === 'flee' && b.state !== 'flee', 'a deer 18 m downwind runs from the smell, upwind it stays');
  await G(`(__a[1]=.02,1)`); await page.waitForTimeout(500); a = await see('deer', 1, 18); ok(a.state !== 'flee', 'in still air it does not know'); await G(`(__a[1]=.6,1)`); await page.waitForTimeout(500);
  s = await J(`(()=>{const e=__put('deer',1,18);const at=(d,b)=>{const h=hyg107State(P);hyg107Set(P,d,b);const n=HH.scent16.nose(e);hyg107Set(P,h.dirt,h.blood);return +n.toFixed(2)};return{clean:at(0,0),dirty:at(70,10)}})()`); console.log('   ', JSON.stringify(s)); ok(s.clean < s.dirty * .75 || s.dirty > s.clean + .8, 'washed, you are smelled from nearer ' + JSON.stringify(s));
  a = await J(`HH.scent16.nose(__put('husk',1,40))`); b = await J(`HH.scent16.nose(__put('husk',-1,40))`); ok(a > 1.3 && b < 1, 'the Pale Ones have noses too: ' + a.toFixed(2) + ' downwind, ' + b.toFixed(2) + ' upwind');
  /* seen */
  ok(await J(`HH.scent16.k`) < .02, 'the Eye shut: no scent is seen');
  await G(`(__put('deer',-1,14),__s.hold=true,(()=>{const w=__dir();P.yaw=Math.atan2(w[0],w[1]);P.pitch=-.05})(),HH.oneEye16.lend(9),1)`); const keep = () => G(`(HH.oneEye16.on?HH.oneEye16.left=CB.eagle=9:HH.oneEye16.lend(9),1)`);
  await until(`(HH.oneEye16.left=CB.eagle=9,HH.scent16.k>.95&&HH.scent16.live>100&&HH.scent16.drawn>20)`); s = await J(`({k:HH.scent16.k,live:HH.scent16.live,drawn:HH.scent16.drawn,it:HH.scent16.from(__s.e),shown:HH.scent16.shown,ms:+HH.scent16.ms.toFixed(2),err:HH.scent16.err})`); console.log('   seen', JSON.stringify(s)); ok(s.drawn > 20 && s.it && s.shown.includes(0), 'the deer upwind is seen on the wind, and your own'); await keep(); await page.screenshot({ path: path.join(OUTW, '1-deer-upwind.jpg'), type: 'jpeg', quality: 88 });
  await G(`(__put('deer',1,14),__s.hold=true,1)`); await keep(); await page.waitForTimeout(2500); await keep(); s = await J(`({it:HH.scent16.from(__s.e),shown:HH.scent16.shown})`); ok(!s.it, 'the deer downwind is not: the wind takes its scent away ' + JSON.stringify(s));
  await G(`(P.yaw+=Math.PI,1)`); await keep(); await page.waitForTimeout(1200); await keep(); await page.screenshot({ path: path.join(OUTW, '2-your-own.jpg'), type: 'jpeg', quality: 88 });
  await G(`(HH.oneEye16.close('test'),1)`); ok(await until(`HH.scent16.k<.02`), 'shut again: gone');
  ok(await J(`HH.scent16.err`) === null, 'no error in the module'); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
