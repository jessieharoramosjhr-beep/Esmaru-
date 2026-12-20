/* TORCH16 (055zzz2): the pine-heart torch, played on the virtual Xbox controller with the Esmaru layout.
   Made in the satchel from sticks and fibre · picked from the body wheel's left hip (hold D-pad up, point left, let go) ·
   unlit it gives no light · Y lights it at a fire · it burns (FIRE16's brand carries its time) · LT holds it high ·
   RT sets the grass in front alight (FIRE16 arson, counted) · rain burns it faster · water puts it out · putting it
   away snuffs it and keeps the pine left. Shots in qa/torch. Run: node tests/torch.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'torch'); fs.mkdirSync(OUT, { recursive: true });
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  page.on('pageerror', e => console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 4).join(' / ').slice(0, 500)));
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 60000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(700); } };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  const shut = () => G(`(()=>{try{const p=document.getElementById('pie');if(p&&!p.classList.contains('hidden')){p.classList.add('hidden');inMenu=false}}catch(_){}try{if(bagOpen)closeBag&&closeBag()}catch(_){}try{closePanel()}catch(_){}try{if(typeof MAP113!=='undefined'&&MAP113.open)bbMapClose113()}catch(_){}try{if(BB113&&BB113.open)bbClose113&&bbClose113()}catch(_){}inMenu=false;paused=false;return 1})()`);
  /* the test browser can run at a frame every few seconds: a hold (400 ms or more) is also kept down for four frames,
     since the game wants three looks at the pad before a press counts as held; a tap lasts two frames (xbox-pad) */
  const frames = n => page.evaluate(n => new Promise(r => { let k = 0; const f = () => ++k >= n ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }), n);
  const press = async (i, ms) => { ms = ms || 140; if (ms < 400) return page.evaluate(([i, ms]) => window.__padPress(i, ms), [i, ms]);
    await page.evaluate(i => window.__padDown(i, true), i); await Promise.all([page.waitForTimeout(ms), frames(Math.ceil(ms / 80) + 2)]); await page.evaluate(i => window.__padDown(i, false), i); await frames(1); };
  const down = (i, v) => page.evaluate(([i, v]) => window.__padDown(i, v), [i, v]);
  const wait = ms => page.waitForTimeout(ms);
  const until = async (expr, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await wait(500); } return false; };
  for (let i = 0; i < 25; i++) { if (await free() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  await clear();
  ok(await J(`BODYPAD16.layout()`) === 'esmaru', 'the Esmaru layout is on');
  /* stand somewhere quiet on dry ground, away from the crew, at dusk */
  await G(`(()=>{const p=HH.canoe18.safeBank(14);if(p){Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0});P.pitch=-.25}WX.r=0;return 1})()`);
  await wait(500);
  /* make it: the recipe is sticks and fibre, crafted through the satchel's own craft() */
  const made = await J(`(()=>{const r=RECIPES.find(r=>r.out==='torch16');if(!r)return 'no recipe';giveItem('stick',4,true);giveItem('fiber',2,true);const n0=inv.torch16|0;craft(r);return {need:r.need,n:(inv.torch16|0)-n0}})()`);
  ok(made && made.n === 1 && made.need.stick === 2 && made.need.fiber === 1, 'the torch is made from 2 sticks and fibre ' + JSON.stringify(made));
  /* pick it from the body wheel: hold D-pad up, point left (the left hip), let go */
  await G(`(()=>{const i=hotbar.indexOf('torch16');if(i>=0)hotbar[i]=null;const e=hotbar.indexOf(null);cbSetSel(e>=0?e:0);refreshHotbar();return 1})()`);
  await down(12, true); await wait(450); await frames(6); ok(await J(`!!CB.wheel`) === true, 'holding D-pad up opens the body wheel');
  // Hands always has two choices. Check each shoulder on the press itself,
  // before the old dodge delay, and make sure a hold does not auto-repeat.
  await page.evaluate(() => window.__padAxis(3, 1)); await frames(2);
  const hand = () => J('[CB.wheel?.pick,BW16.sel[2],BODYPAD16.ST.steps]');
  const initial = await hand();
  for (const i of [5,4]) {
    await down(i,true); await frames(2);
    const first = await hand();
    await wait(160); await frames(2); await down(i,false); await frames(2);
    const last = await hand();
    ok(first[0] === 2 && first[1] === (i===5 ? 1-initial[1] : initial[1]) &&
      last[1] === first[1] && last[2] === initial[2], (i===5?'RB':'LB')+' cycles once without a dodge');
  }
  await page.evaluate(() => window.__padAxis(3, 0));
  await page.evaluate(() => window.__padAxis(2, -1)); await wait(250); await frames(2);
  const wl = await J(`(()=>{const w=document.getElementById('cbWheel');return {pick:CB.wheel&&CB.wheel.pick,txt:w?w.textContent.replace(/\s+/g,' ').slice(0,200):''}})()`);
  ok(/LB ◂ ▸ RB/.test(wl.txt), 'the wheel names the two physical bumpers');
  await shot('1-body-wheel-left-hip');
  ok(wl.pick === 3 && /torch/i.test(wl.txt), 'pointing left picks the left hip, with the torch ' + JSON.stringify(wl));
  ok(!/dirt|seed|berr|stick|fiber|fibre/i.test(wl.txt), 'no blocks, materials or food on the wheel');
  await down(12, false); await page.evaluate(() => window.__padAxis(2, 0)); await wait(400);
  ok(await J(`held()&&held().id`) === 'torch16', 'letting go puts the torch in hand');
  ok(await J(`TORCH16.dark()`) === true, 'unlit, it gives no light');
  /* a fire to light it at: a campfire block at his feet's side, lit */
  const fire = await J(`(()=>{const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),x=Math.floor(P.x-fz*1.6),z=Math.floor(P.z+fx*1.6),y=groundY(x,z)+1;setBlock(x,y,z,BID.campfire,true);const i=IDX(x,y,z);try{FIRE16.lightOn(i)}catch(_){}FIRE16.refresh();return !!FIRE16.nearestFire(P.x,P.z,2.8)})()`);
  ok(fire === true, 'a lit campfire beside him');
  const acts = await J(`actionsFor().map(a=>a.n)`);
  ok(Array.isArray(acts) && acts.includes('Light the torch') && !acts.includes('Take a burning brand'), 'Y offers "Light the torch" (and not a loose brand) ' + JSON.stringify(acts).slice(0, 200));
  /* tap Y: the obvious action. If another action is first, use the hold-Y list */
  await press(3); await wait(600);
  if (await J(`TORCH16.isLit()`) !== true) { await press(3, 800); await wait(300); await page.evaluate(() => window.__padChoose('^Light the torch')).catch(() => {}); await wait(500); }
  await shut();
  const s1 = await J(`TORCH16.state()`);
  ok(s1.lit === true && s1.fuel > 500 && await J(`P.brand16>500`) === true, 'Y lights it: a long burn, carried as the brand ' + JSON.stringify(s1));
  ok(await J(`TORCH16.dark()`) === false, 'lit, it is a light (031 and Álvaro\'s dark lines see it)');
  await G(`(dayT=.98,1)`).catch(() => {}); await wait(700); await shot('2-torch-lit');
  /* it burns */
  const f0 = await J(`P.brand16`); await wait(2500); const f1 = await J(`P.brand16`);
  ok(f1 < f0 && await J(`Math.abs(P.torch16-P.brand16)<.5`) === true, 'it burns down, the torch fuel in step ' + f0.toFixed(1) + ' -> ' + f1.toFixed(1));
  /* LT holds it high: the arm up, a wider light, no focus */
  await down(6, true); await wait(400); await frames(2);
  ok(await J(`TORCH16.state().raised`) === true, 'LT holds it high'); await shot('3-torch-raised');
  await down(6, false); await wait(300); await frames(2); ok(await J(`TORCH16.state().raised`) === false, 'letting go of LT lowers it');
  /* RT: set alight what is in front (dry grass or brush), FIRE16's arson. Face open ground away from the camp */
  /* if nothing burnable is in reach here, stand 2.5 m south of the nearest dry land cell and face it (fire.cjs's search) */
  const tgt = await J(`(()=>{const look=()=>{for(let k=0;k<24;k++){P.yaw=k/24*6.283;const t=FIRE16.targetInFront();if(t&&t.kind==='cell')return t.name}return null};let n=look();if(n)return n;
    const F=WEB16.F,W=FIRE16.WF,x0=P.x,z0=P.z,c=[];for(let i=0;i<WEB16.N;i++){if(!F.land[i]||W.heat[i]>0||W.done[i]>0||FIRE16.fuelOf(i)<.2)continue;const cx=(i%WEB16.GX)*8+4,cz=Math.floor(i/WEB16.GX)*8+4,d=Math.hypot(cx-x0,cz-z0);if(d<90&&!lotAt[cx+cz*SX])c.push([d,cx,cz])}
    c.sort((a,b)=>a[0]-b[0]);for(const[,cx,cz]of c.slice(0,12)){const sx=cx+.5,sz=cz+3,y=groundY(Math.floor(sx),Math.floor(sz));if(y<=SEA+1)continue;P.x=sx;P.z=sz;P.y=y+1;P.vx=P.vy=P.vz=0;P.yaw=0;const t=FIRE16.targetInFront();if(t&&t.kind==='cell')return t.name}P.x=x0;P.z=z0;P.y=groundY(Math.floor(x0),Math.floor(z0))+1;return null})()`);
  if (tgt) await frames(2);
  if (tgt) {
    const a0 = await J(`FIRE16.ST.arson|0`); const b0 = await J(`P.brand16`);
    await press(7); await wait(500); await frames(2);
    const a1 = await J(`FIRE16.ST.arson|0`), c = await J(`TORCH16.state()`);
    ok(a1 > a0 && c.arson >= 1, 'RT sets ' + tgt + ' alight (arson counted, ' + a0 + ' -> ' + a1 + ')');
    ok(await J(`P.brand16`) < b0 - 15, 'setting fire costs the torch some burn');
    await wait(1200); await shot('4-torch-arson');
  } else console.log('  (no burnable ground in front here: RT arson not checked)');
  /* rain burns it faster */
  await G(`(WX.r=0,1)`); let r0 = await J(`P.brand16`); await wait(2000); let r1 = await J(`P.brand16`); const dry = r0 - r1;
  await G(`(WX.r=1,1)`); r0 = await J(`P.brand16`); await wait(2000); r1 = await J(`P.brand16`); const wet = r0 - r1; await G(`(WX.r=0,1)`);
  ok(wet > dry * 2, 'rain burns it faster (dry ' + dry.toFixed(2) + ', rain ' + wet.toFixed(2) + ')');
  /* put it away: snuffed, the pine kept; light it again; then water puts it out */
  await G(`(()=>{const e=hotbar.indexOf(null);cbSetSel(e>=0?e:(sel+1)%hotbar.length);return 1})()`); await wait(500);
  const s2 = await J(`TORCH16.state()`);
  ok(s2.lit === false && s2.fuel > 0 && await J(`P.brand16`) === 0, 'putting it away snuffs it and keeps the pine ' + JSON.stringify(s2));
  await G(`(()=>{bw16Equip('torch16');return 1})()`); await wait(300); await G(`(TORCH16.light('fire'),1)`); await wait(300);
  ok(await J(`TORCH16.isLit()`) === true, 'it lights again');
  /* Keep the player wading while the water line moves relative to the hand.
     Wait for a real torch tick in the shallow case so a paused game cannot pass. */
  const fuel = await J('P.brand16');
  await G(`(()=>{
    window.__wa=waterAt; window.__depth=.6;
    waterAt=(x,y,z)=>x===P.x&&z===P.z ? y<P.y+window.__depth : window.__wa(x,y,z);
    Object.defineProperty(P,'inWater',{configurable:true,get:()=>true,set:()=>{}});
    return 1;
  })()`);
  try {
    const burning = await until(`P.torch16<${fuel} && TORCH16.isLit()`);
    ok(burning, 'wading with the flame above water keeps the torch burning');
    await G('(window.__depth=1.5,1)');
    ok(await until('!TORCH16.isLit()'), 'water at the lowered hand puts it out');
  } finally {
    await G('(waterAt=window.__wa,delete window.__wa,delete window.__depth,delete P.inWater,P.inWater=false,1)');
  }
  /* burned out: the torch is spent */
  await G(`(TORCH16.light('fire'),P.brand16=.2,1)`); const n0 = await J(`inv.torch16|0`);
  ok(await until(`(inv.torch16|0)===${n0 - 1}&&!TORCH16.isLit()`), 'burned down, the torch is spent');
  ok(errors.length === 0, 'no page errors ' + JSON.stringify(errors.slice(0, 3)));
  console.log(fails ? 'TORCH FAILED ' + fails : 'TORCH ALL PASS');
  clearTimeout(TO); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('CRASH', e && e.stack || e); process.exit(3); });
