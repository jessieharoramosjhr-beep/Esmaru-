/* YPICK16 (055zzz) on the virtual Xbox controller: Y acts on the thing nearest the centre of your view.
   On the First Light beach a shipmate stands a pace to one side while you look at the canoe: Y opens the canoe, not her.
   Turn to face her and Y is hers again (the "person you face" fallback still works when nothing usable is at the centre).
   Shots in qa/y-centre. Run: node tests/y-centre.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'y-centre'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  page.on('pageerror', e => console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 4).join(' / ').slice(0, 500)));
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 60000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(700); } };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await free() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof YPICK16==='object'&&!!HH.canoe18.state().boat`) === true, 'landed at the canoe, the Y rule is loaded');

  /* stand on the bank looking at the canoe; put the nearest shipmate a pace to one side, inside the old fallback's reach */
  const place = side => J(`(()=>{const b=HH.canoe18.state().boat,p=HH.canoe18.safeBank(9);if(!p)return null;Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0});
    P.yaw=Math.atan2(-(b.x-p.x),-(b.z-p.z));P.pitch=-.25;
    const w=window.__ym||ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.hidden&&!e.carried63).sort((a,c)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(c.x-P.x,c.z-P.z))[0];if(!w)return null;window.__ym=w;
    const a=P.yaw+${side};w.x=P.x-Math.sin(a)*1.7;w.z=P.z-Math.cos(a)*1.7;w.y=P.y;w.vx=w.vz=0;w.path=null;
    return{name:w.v.name,boat:Math.hypot(b.x-P.x,b.z-P.z).toFixed(1),facing:cbFacing(w).toFixed(2)}})()`);
  const settle = () => J(`(()=>{updateTarget();combatTick(.016);const s=YPICK16.state();return{tgt:tgtEnt&&tgtEnt.v?tgtEnt.v.name:null,why:s.why,swaps:s.swaps,prompt:(document.getElementById('pr70')||{}).innerText||''}})()`);
  /* hold her in place while the test looks (she would walk back to her work) */
  await G(`(()=>{if(window.__yHold)return 1;window.__yHold=1;const o=villagerAI;villagerAI=function(e){if(e===window.__ym&&window.__ymStay){return}return o.apply(this,arguments)};return 1})()`);
  await G(`(window.__ymStay=1,1)`);

  /* 1. canoe at the centre, shipmate 0.42 rad (24°) to the side: the canoe wins */
  const s1 = await place(.42); console.log('    placed', JSON.stringify(s1));
  ok(s1 && +s1.facing > .86, 'the shipmate stands where the old rule took the Y (facing ' + (s1 && s1.facing) + ')');
  const r1 = await settle(); console.log('    ', JSON.stringify(r1));
  ok(r1.tgt === null && /^canoe/.test(r1.why), 'looking at the canoe, the canoe is the target, not ' + (s1 && s1.name));
  await page.waitForTimeout(900); await shot('1-canoe-at-centre');
  await page.evaluate(() => window.__padPress(3, 150)); await page.waitForTimeout(1500);
  const panel = await J(`(document.getElementById('screen')||{}).innerText||''`);
  console.log('    Y opened:', JSON.stringify(panel.replace(/\s+/g, ' ').slice(0, 160)));
  ok(/canoe|Unload|Board|cargo/i.test(panel) && !/^\s*Talk\b/.test(panel), 'Y opens the canoe');
  await shot('2-y-opens-canoe');
  await clear(); await G(`(()=>{try{closePanel()}catch(_){}inMenu=false;paused=false;return 1})()`); await page.waitForTimeout(500);

  /* 2. turn to face her: she is nearer the centre, Y is hers */
  await place(.42);
  await G(`(()=>{const w=window.__ym;P.yaw=Math.atan2(-(w.x-P.x),-(w.z-P.z))+.08;return 1})()`);
  const r2 = await settle(); console.log('    ', JSON.stringify(r2));
  ok(r2.tgt === (s1 && s1.name), 'facing ' + (s1 && s1.name) + ', she is the target');
  await page.waitForTimeout(900); await shot('3-facing-shipmate');

  /* 3. halfway between: the canoe is a long thing, she is a narrow one; at 0.3 rad off her the canoe edge is nearer the centre */
  await place(.75);
  const r3 = await settle(); console.log('    ', JSON.stringify(r3));
  ok(r3.tgt === null, 'she stands well to the side: the canoe stays the target');

  await G(`(window.__ymStay=0,1)`);
  ok(!errors || !errors.length, 'no page errors' + (errors && errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); clearTimeout(T); await browser.close(); server && server.close && server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('CRASH', e && e.stack || e); process.exit(3); });
