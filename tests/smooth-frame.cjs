/* Smooth frame rules (055zzc) on the virtual Xbox controller: pixel ratio cap, the dynamic resolution scaler (down under
   50 fps, up when quick, detail levels only at the floor), the fixed entity step and the blend between steps, phone passes
   (no post, lazy sun shadow, 60 fps pacing), and play without page errors. Run: node tests/smooth-frame.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'smooth-frame'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = (s, ms) => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), ms || 20000))]);
  const J = async (s, ms) => { const r = await G('JSON.stringify(' + s + ')', ms); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  const s0 = await J(`SMOOTH16.state()`); console.log('   ', JSON.stringify(s0));
  ok(s0 && s0.on, 'the smooth frame rules are on');
  ok(s0.max <= 2 && (!s0.ios || s0.max <= 1.5), 'pixel ratio capped (max ' + s0.max + ')');
  /* the scaler, driven directly: slow frames lower the resolution first, quick frames raise it */
  const sc = await J(`(()=>{const Z=SMOOTH16.Z;const lv0=DR.level;SMOOTH16.setScale(SMOOTH16.state().max);DR.level=0;perfApply();const top=Z.s,w0=cv.width;
    for(let i=0;i<8;i++){Z.ema=24;perfTick(.1)}const down=Z.s,w1=cv.width,lvDown=DR.level;
    for(let i=0;i<60;i++){Z.ema=24;perfTick(.1)}const floor=Z.s;for(let i=0;i<30;i++){Z.ema=40;perfTick(.1)}const lvFloor=DR.level;
    DR.level=0;perfApply();for(let i=0;i<40;i++){Z.ema=15;perfTick(.1)}const up=Z.s;DR.level=lv0;perfApply();return{top,w0,down,w1,lvDown,floor,min:SMOOTH16.state().min,lvFloor,up}})()`);
  console.log('   ', JSON.stringify(sc));
  ok(sc.down < sc.top && sc.w1 < sc.w0, 'under 50 fps the resolution drops (' + sc.top + ' → ' + sc.down + ', ' + sc.w0 + ' → ' + sc.w1 + ' px wide)');
  ok(sc.lvDown === 0, 'detail is kept while the resolution can still drop');
  ok(Math.abs(sc.floor - sc.min) < .01 && sc.lvFloor > 0, 'at the floor (' + sc.floor + ') detail steps in (level ' + sc.lvFloor + ')');
  ok(sc.up > sc.floor, 'quick frames raise the resolution again (' + sc.up + ')');
  /* the fixed step and the blend */
  const fx = await J(`(()=>{const far=ents.find(e=>!e.dead&&(e.x-P.x)**2+(e.z-P.z)**2>16&&!SMOOTH16.every(e,(e.x-P.x)**2+(e.z-P.z)**2));if(!far)return{none:true,n:ents.length};
    const d2=(far.x-P.x)**2+(far.z-P.z)**2,iv=SMOOTH16.ivOf(far,d2),Z=SMOOTH16.Z,r=SMOOTH16.rec(far);r.acc=0;const s0=Z.steps;let calls=0;
    for(let i=0;i<Math.round(iv*120)*2;i++){updateEnt(far,1/120);calls++}const steps=Z.steps-s0;
    const x=far.x;r.live=true;r.cx=far.x;r.cy=far.y;r.cz=far.z;r.ca=far.yaw||0;r.cn=far.anim||0;r.px=x-1;r.py=far.y;r.pz=far.z;r.pa=r.ca;r.pn=r.cn;r.len=iv;r.acc=iv/2;
    SMOOTH16.blendIn();const mid=far.x;SMOOTH16.blendOut();return{type:far.type||far.v&&far.v.name,iv:+iv.toFixed(3),calls,steps,mid:+(mid-x).toFixed(3),back:far.x===x}})()`);
  console.log('   ', JSON.stringify(fx));
  ok(!fx.none && fx.steps === 2, 'an entity ' + (fx.iv ? Math.round(1 / fx.iv) + ' Hz' : '') + ' away from you thinks on its own step (' + fx.steps + ' steps in ' + fx.calls + ' frames at 120 fps)');
  ok(Math.abs(fx.mid + .5) < .01 && fx.back, 'drawing blends halfway between steps and puts it back after (' + fx.mid + ')');
  /* phones */
  const ph = await J(`(()=>{const was=S.phone1202;S.phone1202=true;const r={post:postLvl(),accept:EsmaruPerf131.acceptFrame(performance.now()),pace30:SMOOTH16.Z.pace30};window.__ph=was;return r})()`);
  // A software renderer can show just one frame in eight seconds. Exercise
  // two neighbouring frames with an identical camera and sun, while the
  // world is live, instead of comparing unrelated views on a wall timer.
  const [sh0,sh1] = await J(`(()=>{
    const Z=SMOOTH16.Z,start=Z.frame,st=l116State(),before=SMOOTH16.state();
    try{
      l116ShadowPass(st); Z.frame++;
      l116ShadowPass(st);
      return [before,SMOOTH16.state()];
    }finally{Z.frame=start}
  })()`, 180000);   /* two whole shadow passes in one step: past 20 s where the processor draws */
  await G(`(S.phone1202=window.__ph,resize(),1)`);
  console.log('   phone', JSON.stringify(ph), 'shadow run', sh1.shadowRun - sh0.shadowRun, 'skip', sh1.shadowSkip - sh0.shadowSkip);
  ok(ph.post === 0, 'phones draw no post pass');
  ok(ph.accept === true && ph.pace30 === false, 'phones aim for 60 fps');
  ok(sh1.shadowSkip - sh0.shadowSkip > 0 && sh1.shadowRun - sh0.shadowRun <= 1, 'phones redraw the sun shadow lazily while you stand still (' + (sh1.shadowRun - sh0.shadowRun) + ' drawn, ' + (sh1.shadowSkip - sh0.shadowSkip) + ' skipped)');
  /* play on the stick for a while */
  const st0 = await J(`SMOOTH16.state()`);
  await page.evaluate(() => window.__padAxis(1, -1)).catch(() => {});
  await page.waitForTimeout(10000);
  await page.evaluate(() => window.__padAxis(1, 0)).catch(() => {});
  const st1 = await J(`SMOOTH16.state()`); console.log('   ', JSON.stringify(st1));
  ok(st1.steps > st0.steps, 'people and animals kept thinking (' + (st1.steps - st0.steps) + ' steps, ' + (st1.everyFrame - st0.everyFrame) + ' every-frame updates)');
  await page.screenshot({ path: path.join(OUT, '1-playing.png') });
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
