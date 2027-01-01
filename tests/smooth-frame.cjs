/* Smooth frame rules (055zzc) on the virtual Xbox controller: pixel ratio cap, the dynamic resolution scaler (down under
   50 fps, up when quick, detail levels only at the floor, and sharp again where fewer points don't help), the fixed entity step and the blend between steps, phone passes
   (no post, lazy sun shadow, 60 fps pacing), and play without page errors. Run: node tests/smooth-frame.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'smooth-frame'); fs.mkdirSync(OUT, { recursive: true });
// Exercise the shipped controller without a GPU. Quantize intervals to a 60 Hz screen.
function phoneTiming() {
  const vm = require('node:vm'), assert = require('node:assert/strict');
  const source = fs.readFileSync(path.join(__dirname, '../source/main/055zzc-smooth-frame.js'), 'utf8');
  const controller = source.slice(source.indexOf('(function ()'), source.indexOf('  /* perfApply sets'));
  for (const fps of [60, 45, 40, 39, 38, 36, 30]) {
    const context = vm.createContext({ fps });
    vm.runInContext(`let window={devicePixelRatio:3},navigator={userAgent:'iPhone'}, S={phone1202:true,quality:1},
      DR={level:0,lowT:0,hiT:0},running=true,inMenu=false,HH={},lisunaOpening={},cv={},innerWidth=844,innerHeight=390,
      rScale,resize=()=>{},perfApply=()=>{},perfTick=()=>{},performance={now:()=>0},frame=()=>perfTick(1/fps);
      ${controller}
      resize(); let jump=1;
      for(let n=1;n<=fps*24&&!Z.pace30;n++){
        const before=cv.width*cv.height;
        frame(Math.round(n*60/fps)*1000/60);
        jump=Math.max(jump,cv.width*cv.height/before);
      }
      globalThis.result={fps,scale:Z.s,level:DR.level,pace30:Z.pace30,jump};
    })();`, context, {timeout:2000});
    const r = context.result;
    console.log(r);
    assert.ok(r.jump < 1.58);
    assert.equal(r.scale, 1.5);
    assert.equal(r.level, fps < 40 ? 2 : 0);
    assert.equal(r.pace30, fps < 40);
  }
}
phoneTiming();
if (process.env.TIMING_ONLY === '1') process.exit(0);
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
    /* devices made up of what a picture costs them, r being the share of the full resolution: one whose chip has too many points to paint, even at the floor; one a little too slow; and two that lose their time elsewhere */
    const max=SMOOTH16.state().max,min=SMOOTH16.state().min,clean=()=>{Object.assign(Z,{tryT:0,keepT:0,badT:0,floorT:0,waitT:0,waitN:45,lowT:0,hiT:0,slowT:0,pace30:false});DR.level=0;perfApply();SMOOTH16.setScale(max)},play=(cost,sec)=>{let blur=0,n=0;for(let i=0;i<sec*10;i++){Z.ema=cost(Z.s/max);perfTick(.1);n++;if(Z.s<max-.01)blur++}return blur/n};
    clean();play(r=>14+110*r*r,12);const floor=Z.s,lvFloor=DR.level;const tried=play(r=>14+110*r*r,40);const still=Z.s;
    clean();play(r=>8+20*r*r,20);const some=Z.s;clean();play(r=>24,14);const cpu=Z.s,cpuLv=DR.level,kept=SMOOTH16.state().kept;const later=play(r=>24,120);clean();play(r=>34,14);const slow=Z.s,slowLv=DR.level;
    play(r=>14+110*r*r,12);const again=Z.s;
    clean();SMOOTH16.setScale(min);for(let i=0;i<40;i++){Z.ema=15;perfTick(.1)}const up=Z.s;clean();DR.level=lv0;perfApply();return{top,w0,down,w1,lvDown,floor,min,max,lvFloor,up,tried,still,some,cpu,cpuLv,kept,later,slow,slowLv,again}})()`);
  console.log('   ', JSON.stringify(sc));
  ok(sc.down < sc.top && sc.w1 < sc.w0, 'under 50 fps the resolution drops (' + sc.top + ' → ' + sc.down + ', ' + sc.w0 + ' → ' + sc.w1 + ' px wide)');
  ok(sc.lvDown === 0, 'detail is kept while the resolution can still drop');
  ok(Math.abs(sc.floor - sc.min) < .01 && sc.lvFloor > 0, 'at the floor (' + sc.floor + ') detail steps in (level ' + sc.lvFloor + ')');
  ok(Math.abs(sc.still - sc.min) < .01 && sc.tried > .95, 'a chip that has too many points to paint stays at the floor and is asked again only now and then (sharp ' + Math.round((1 - sc.tried) * 100) + ' % of 40 s)');
  ok(sc.some > sc.min + .05 && sc.some <= sc.max, 'a device a little too slow settles in between (' + sc.some + ')');
  ok(sc.cpu === sc.max && sc.kept && sc.cpuLv === 0 && sc.later < .02, 'where fewer points do not help the picture is sharp again and stays so (' + sc.cpu + ', soft ' + Math.round(sc.later * 100) + ' % of the next two minutes)');
  ok(sc.slow === sc.max && sc.slowLv > 0, 'and detail gives way instead (level ' + sc.slowLv + ')');
  ok(Math.abs(sc.again - sc.min) < .01, 'a place that is heavy to paint takes it down again (' + sc.again + ')');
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
