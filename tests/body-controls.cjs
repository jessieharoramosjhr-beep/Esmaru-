/* BODYPAD16 (055zzz1): "the pad is Álvaro's body", played on the virtual Xbox controller with the Esmaru layout.
   Each physical button reaches the existing game function it should (spied on), with the right strength and side:
   A jump · X kick (held in a fight: strong) · RT strike (held in a fight: strong) · LT guard in a fight · LB / RB step
   left / right · B crouch · L3 + R3 Eagle Eye in and out · R3 alone recentres or locks · Y tap / hold (every action) ·
   D-pad right Speak (rude), + X kindly, hold whistle · left satchel / hold crafting · down Build Book / hold town ·
   View map / hold clean view. Then Menu opens the hub, where the rest lives.
   Shots in qa/body-controls. Run: node tests/body-controls.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'body-controls'); fs.mkdirSync(OUT, { recursive: true });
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
  /* the test browser can run at a frame every few seconds: a hold (400 ms or more) is also kept down for ms/80 + 2 frames,
     since the game counts a held button frame by frame, at most 0.08 s a frame (so a tap across a slow frame stays a tap);
     a tap lasts two frames (xbox-pad) */
  const frames = n => page.evaluate(n => new Promise(r => { let k = 0; const f = () => ++k >= n ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }), n);
  const press = async (i, ms) => { ms = ms || 140; if (ms < 400) return page.evaluate(([i, ms]) => window.__padPress(i, ms), [i, ms]);
    await page.evaluate(i => window.__padDown(i, true), i); await Promise.all([page.waitForTimeout(ms), frames(Math.ceil(ms / 80) + 2)]); await page.evaluate(i => window.__padDown(i, false), i); await frames(1); };
  const down = (i, v) => page.evaluate(([i, v]) => window.__padDown(i, v), [i, v]);
  const wait = ms => page.waitForTimeout(ms);
  for (let i = 0; i < 25; i++) { if (await free() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  await clear();
  ok(await J(`BODYPAD16.layout()`) === 'esmaru', 'the Esmaru layout is on');
  const guide = await J("rdGuideFight((label,action)=>'['+label+'] '+action)");
  ok(guide.includes('[Hold RT] A big overhead') && guide.includes('[B then RT] Crouch') &&
    guide.includes('[Y then RT] Grab'), 'heavy weapon, takedown and finisher instructions use RT');
  ok(await J("SURVIVAL_GUIDE_HTML66.includes('RT strikes, X kicks and LT guards')") === true, 'the survival guide teaches the body controls');
  /* spies on the functions the buttons should reach; the real ones still run unless they would leave the scene */
  await G(`(()=>{const L=window.__bp=[];window.__bpf=null;
    const wrap=(n,keep)=>{window.__bpf=(function(){const o=window.__fix111.ev(n);return function(){L.push([n,[...arguments].map(a=>a&&a.v?a.v.name:(a&&typeof a==='object')?null:a)]);return keep?o.apply(this,arguments):undefined}})();window.__fix111.ev(n+'=window.__bpf')};
    wrap('melee111',false);wrap('cbDodge',false);wrap('pressJump',true);wrap('whistle111',false);wrap('openBag',false);wrap('openTown',false);wrap('bbOpen113',false);wrap('clean118Toggle',false);wrap('runSocial',false);wrap('defuse',false);wrap('crouch111',true);wrap('eagleEye',true);
    return 1})()`);
  const calls = async () => { const r = await J(`window.__bp.splice(0)`); return Array.isArray(r) ? r : []; };
  const has = (c, n) => c.find(x => x[0] === n);
  await calls();
  /* stand somewhere quiet, away from the crew */
  await G(`(()=>{const b=HH.canoe18.state().boat,p=HH.canoe18.safeBank(9);if(p){Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0});P.yaw=Math.atan2((b.x-p.x),(b.z-p.z));P.pitch=0}return 1})()`);
  await wait(500); await calls();

  /* A: jump */
  await press(0); await wait(300); let c = await calls(); ok(!!has(c, 'pressJump') && !has(c, 'melee111'), 'A jumps (and never kicks)');
  /* X: kick */
  await press(2); await wait(300); c = await calls(); const k = has(c, 'melee111'); ok(k && k[1][0] === true && !k[1][1], 'X kicks ' + JSON.stringify(k));
  /* RT: the right hand strikes */
  await frames(4); await press(7); await frames(3); await wait(300); c = await calls(); const s = has(c, 'melee111'); ok(s && s[1][0] === false, 'RT strikes with the right hand ' + JSON.stringify(s));
  /* LB / RB: step aside to that shoulder's side (out of a fight too) */
  await G(`(CB.dodgeCd=0,P.stam=100,1)`); await press(4); await wait(250); c = await calls(); const dl = has(c, 'cbDodge');
  await G(`(CB.dodgeCd=0,P.stam=100,1)`); await press(5); await wait(250); c = await calls(); const dr = has(c, 'cbDodge');
  const sideOf = d => d ? J(`(()=>{const f=cbFwd();return Math.sign(${d[1][0]}*(-f[1])+${d[1][1]}*f[0])})()`) : null;
  ok(dl && await sideOf(dl) === -1, 'LB steps to the left'); ok(dr && await sideOf(dr) === 1, 'RB steps to the right');
  /* B: crouch */
  await press(1); await wait(300); c = await calls(); ok(!!has(c, 'crouch111'), 'B crouches'); await press(1); await wait(300); await calls();
  /* L3 + R3 together: Eagle Eye in, and out */
  await down(10, true); await down(11, true); await wait(250); await frames(2); await down(10, false); await down(11, false); await wait(400);
  c = await calls(); const eIn = await J(`CB.eagle>0`); ok(!!has(c, 'eagleEye') && eIn === true, 'L3 + R3 together open Eagle Eye');
  await shot('1-eagle-eye-in');
  await down(10, true); await down(11, true); await wait(250); await frames(2); await down(10, false); await down(11, false); await wait(600);
  ok(await J(`!(CB.eagle>0)`) === true, 'L3 + R3 again close it early');
  ok(await J(`!P.sprint`) === true, 'the chord did not start a sprint');
  /* Speak: D-pad right. Face the nearest shipmate first */
  await G(`(()=>{const w=ents.filter(e=>e.type==='villager'&&!e.dead&&e.v&&!e.hidden).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];window.__sp=w;const a=P.yaw;w.x=P.x-Math.sin(a)*1.6;w.z=P.z-Math.cos(a)*1.6;w.y=P.y;return w.v.name})()`);
  await wait(300); await calls();
  await press(15, 140); await wait(400); c = await calls(); const rude = has(c, 'runSocial');
  ok(rude && rude[1][1] === 'insult', 'D-pad right: Álvaro speaks his way (an insult) ' + JSON.stringify(rude) + ' ' + await J(`BODYPAD16.ST.last`));
  await down(15, true); await frames(1); await press(2, 120); await frames(1); await down(15, false); await wait(400); c = await calls(); const kind = has(c, 'runSocial');
  ok(kind && kind[1][1] === 'greet' && !has(c, 'melee111'), 'D-pad right + X: he speaks kindly (a greeting), no kick ' + JSON.stringify(kind));
  await press(15, 700); await wait(300); c = await calls(); ok(!!has(c, 'whistle111') && !has(c, 'runSocial'), 'holding D-pad right whistles for the horse');
  /* fight: strong blows on a hold, LT guards, Speak taunts */
  await G(`(window.__fn0=fightNow111,fightNow111=()=>true,CB.engaged=window.__sp,1)`);
  await press(2, 120); await wait(250); c = await calls(); let m = has(c, 'melee111'); ok(m && m[1][0] === true && !m[1][1], 'in a fight, a tap of X is a quick kick');
  await press(2, 500); await wait(250); c = await calls(); m = has(c, 'melee111'); ok(m && m[1][0] === true && m[1][1] === true, 'in a fight, a held X is the strong kick');
  await press(7, 500); await wait(250); c = await calls(); m = has(c, 'melee111'); ok(m && m[1][0] === false && m[1][1] === true, 'in a fight, a held RT is the strong blow');
  await down(6, true); await wait(300); await frames(2); const blk = await J(`!!CB.block`); await down(6, false); await wait(200); ok(blk === true, 'in a fight, LT guards');
  await press(15, 140); await wait(400); c = await calls(); ok(/taunt/.test(await J(`BODYPAD16.ST.last`)), 'in a fight, D-pad right taunts ' + await J(`BODYPAD16.ST.last`));
  await G(`(fightNow111=window.__fn0,CB.engaged=null,CB.lock=null,1)`); await calls();
  /* the D-pad's other places */
  await press(14, 140); await wait(300); c = await calls(); ok(has(c, 'openBag') && has(c, 'openBag')[1][0] === undefined, 'D-pad left opens the satchel');
  await press(14, 700); await wait(300); c = await calls(); ok(has(c, 'openBag') && has(c, 'openBag')[1][0] === 'craft', 'holding D-pad left opens crafting');
  await press(13, 140); await wait(300); c = await calls(); ok(!!has(c, 'bbOpen113') || await J(`BODYPAD16.ST.book>0`) === true, 'D-pad down opens the Build Book'); await shut();
  await press(13, 700); await wait(300); c = await calls(); ok(!!has(c, 'openTown'), 'holding D-pad down opens town and goals');
  await press(8, 700); await wait(300); c = await calls(); ok(!!has(c, 'clean118Toggle'), 'holding View: clean view');
  await shut(); await wait(300);
  /* Y: tap the obvious action, hold for every action (at the canoe: three of them) */
  await G(`(()=>{const b=HH.canoe18.state().boat,p=HH.canoe18.safeBank(9);Object.assign(P,{x:p.x,y:p.y,z:p.z,vx:0,vy:0,vz:0});P.yaw=Math.atan2(-(b.x-p.x),-(b.z-p.z));P.pitch=-.25;const w=window.__sp;w.x=P.x+Math.sin(P.yaw)*6;w.z=P.z+Math.cos(P.yaw)*6;return 1})()`); await wait(500);
  await press(3, 800); await wait(500);
  const pie = await J(`(()=>{const p=document.getElementById('pie');return p&&!p.classList.contains('hidden')?[...p.querySelectorAll('.pb')].map(b=>b.textContent.trim()):null})()`);
  ok(Array.isArray(pie) && pie.length >= 2, 'holding Y opens every action ' + JSON.stringify(pie)); await shot('2-hold-y-list');
  await shut(); await wait(400);
  await press(3, 140); await wait(1500);
  const panel = await J(`(document.getElementById('screen')||{}).innerText||''`);
  ok(/canoe|Unload|Board/i.test(panel), 'a tap of Y does the obvious thing (the canoe)'); await shot('3-tap-y-canoe');
  await clear(); await shut();
  /* labels follow the layout */
  const lab = await J(`[bn(0),bn(2),bn(7)]`);
  ok(Array.isArray(lab) && lab.join(',') === 'X,RT,LT', 'kick, strike and guard show the physical Xbox buttons ' + JSON.stringify(lab));
  /* the Pause hub (Menu) still reaches what the old buttons did: needs, clear display, map, town, creative tools */
  await press(9, 140); await wait(600);
  const items = await J(`[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim()).filter(Boolean).slice(0,40)`);
  ok(Array.isArray(items) && items.some(t => /Needs and mood/.test(t)) && items.some(t => /Clear display/.test(t)) && items.some(t => /^Map$/.test(t)), 'Menu opens the hub: needs, clear display and the map are there ' + JSON.stringify(items).slice(0, 300));
  await shot('3-menu-hub'); await clear(); await shut();
  ok(!errors || !errors.length, 'no page errors' + (errors && errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  console.log('    state', JSON.stringify(await J(`BODYPAD16.state()`)));
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); clearTimeout(TO); await browser.close(); server && server.close && server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('CRASH', e && e.stack || e); process.exit(3); });
