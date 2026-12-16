/* Jessie, 16 Dec, on the virtual Xbox controller:
   1. "after I die in gameplay I come back injured that shouldn't happen, it should take me back to my last save, or to
      title if I didn't save":
      - dying before saving: the death screen offers only the title, and it goes there;
      - after a save by hand, walking off hurt and dying: "Load your last save" puts you back where you saved, at the
        health you saved with, not at the quiet checkpoint and not hurt.
   2. "when you interact with a house one of the options should be to light it on fire": at a house, Y offers "Set fire
      to …" (with sticks: the odds of striking a light into the thatch; with nothing: what is needed; with a brand: at
      once), and choosing it on the pad sets the house burning and logs the arson.
   Shots in qa/death-save. Run: node tests/death-save.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = process.argv[2] || 'The Story';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'death-save'); fs.mkdirSync(OUT, { recursive: true });
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  page.on('pageerror', e => console.log('    pageerror', String(e && e.stack || e).split('\n').slice(0, 5).join(' / ').slice(0, 600)));
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip|Lower your tools)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(400); } };
  const free = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  const live = async () => { for (let k = 0; k < 8; k++) { if (await free() === true) return true; await clear(); await G(`(()=>{try{if(typeof MAP8!=='undefined'&&MAP8.open)map8Close()}catch(_){}try{if(CINE84.on&&CINE84.skip)CINE84.skip()}catch(_){}return 1})()`); await page.evaluate(() => window.__padPress(1, 400)).catch(() => {}); await page.waitForTimeout(800); } return false; };
  const adv = async sec => { await live(); return G(`(()=>{if(!running||paused||inMenu)return 0;let n=0;for(let t=0;t<${sec};t+=.05){tick(.05);n++}return n})()`); };
  const shot = async (name, wait) => { if (wait) await page.waitForTimeout(wait); await page.screenshot({ path: path.join(OUT, name + '.png') }); };
  const waitRun = async () => { for (let k = 0; k < 60; k++) { if (await J(`running&&!SURV63.pending&&!P.dead`) === true) break; await page.waitForTimeout(2000); } for (let k = 0; k < 6 && await free() !== true; k++) { await clear(); await page.waitForTimeout(1500); } };
  for (let i = 0; i < 30; i++) { if (await free() === true) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await J(`typeof DEATH16==='object'&&running`) === true, 'the game runs with DEATH16 loaded');
  await live();
  await G(`(DEATH16.forget(),1)`);

  /* 1a. dying before any save of your own: the title */
  await G(`(()=>{P.hp=0;blackOut();return 1})()`); await page.waitForTimeout(2500);
  const d1 = await J(`(()=>{const p=document.querySelector('#screen .death63');return p?{text:p.textContent.slice(0,240),load:!!p.querySelector('[data-cp63="return"]'),title:!!p.querySelector('[data-cp63="title"]')}:null})()`);
  console.log('    death without a save', JSON.stringify(d1)); await shot('1-death-no-save', 300);
  ok(d1 && !d1.load && d1.title && /never saved/i.test(d1.text), 'with no save of your own, death offers only the title (' + JSON.stringify(d1) + ')');
  const t1 = await page.evaluate(async () => !!(await window.__padChoose('^Title screen'))).catch(() => false);
  if (!t1) await G(`(()=>{const b=document.querySelector('[data-cp63="title"]');if(b)b.click();return 1})()`);
  await page.waitForTimeout(2500);
  const ti = await J(`({running,pending:SURV63.pending,title:!!document.querySelector('#screen')&&!document.querySelector('#screen .death63')})`);
  ok(ti && ti.running === false && !ti.pending, 'it goes to the title screen (' + (t1 ? 'pad' : 'click') + ', ' + JSON.stringify(ti) + ')');

  /* back into the world (Continue from the title) */
  const c1 = await page.evaluate(async () => !!(await window.__padChoose('^Continue'))).catch(() => false);
  if (!c1) await G(`(startGame(null,true),1)`);
  await waitRun(); await live();

  /* 1b. save by hand, walk off hurt, autosave, die: load your last save */
  const sv = await J(`(()=>{P.hp=P.maxHp||100;P.hunger=P.thirst=90;return{x:+P.x.toFixed(2),z:+P.z.toFixed(2),hp:P.hp,day:dayCount}})()`);
  const svr = await page.evaluate(async () => { try { const v = await window.__fix111.ev('saveGame(true)'); return JSON.stringify(v); } catch (e) { return 'ERR ' + e.message; } }).catch(e => 'ERR ' + e.message); console.log('    save result', svr);
  for (let k = 0; k < 40 && await J(`DEATH16.kept>0`) !== true; k++) await page.waitForTimeout(1000);
  await live();
  const kept = await J(`({kept:DEATH16.kept,mine:!!DEATH16.mine(),err:DEATH16.err})`); console.log('    saved', JSON.stringify(sv), JSON.stringify(kept));
  ok(kept.kept >= 1 && kept.mine, 'a save by hand is kept as your last save');
  await G(`(()=>{const a=P.yaw;for(let r=30;r<60;r+=5){const x=P.x-Math.sin(a)*r,z=P.z-Math.cos(a)*r,y=groundY(Math.floor(x),Math.floor(z))+1;if(y>SEA+1){P.x=x;P.z=z;P.y=y;break}}P.hp=35;saveGame(false);return 1})()`);
  await adv(2);
  await G(`(()=>{P.hp=0;blackOut();return 1})()`); await page.waitForTimeout(2500);
  const d2 = await J(`(()=>{const p=document.querySelector('#screen .death63');return p?{text:p.textContent.slice(0,240),load:!!p.querySelector('[data-cp63="return"]')}:null})()`);
  console.log('    death after a save', JSON.stringify(d2)); await shot('2-death-load-your-last-save', 300);
  ok(d2 && d2.load && /Load your last save/.test(d2.text), 'after saving, death offers "Load your last save"');
  const l1 = await page.evaluate(async () => !!(await window.__padChoose('^Load your last save'))).catch(() => false);
  if (!l1) await G(`(()=>{const b=document.querySelector('[data-cp63="return"]');if(b)b.click();return 1})()`);
  await waitRun(); await live();
  const back = await J(`({x:+P.x.toFixed(2),z:+P.z.toFixed(2),hp:Math.round(P.hp),dead:!!P.dead,loads:DEATH16.loads,day:dayCount})`);
  console.log('    loaded', l1 ? 'pad' : 'click', JSON.stringify(back));
  ok(back.loads >= 1 && Math.hypot(back.x - sv.x, back.z - sv.z) < 3, 'you are back where you saved (' + Math.hypot(back.x - sv.x, back.z - sv.z).toFixed(1) + ' m), not where you fell');
  ok(back.hp >= sv.hp - 2 && !back.dead, 'at the health you saved with (' + back.hp + ' of ' + sv.hp + '), not hurt');
  await G(`(S.camera63='third',1)`); await shot('3-back-at-the-save', 1200);

  /* 2. a house: Y offers to set it alight */
  await live();
  /* the landing has no finished house yet: build a cabin from its own blueprint on flat ground nearby (as tests/fire.cjs) */
  const built = await J(`(()=>{if(lots.some(l=>l.state==='done'&&Math.hypot(l.x-P.x,l.z-P.z)<60&&props.some(p=>p.tid==='housedoor'&&p.lot===l.id)))return 'have';for(const side of [0,1.6,-1.6,3.14,.8,-.8]){const a=P.yaw+side;for(let r=8;r<38;r+=2){const x0=Math.floor(P.x-Math.sin(a)*r),z0=Math.floor(P.z-Math.cos(a)*r),d0=BP_DEF.cabin;if(!d0)return null;const g=groundY(x0,z0);let flat=g>SEA+1;for(let u=-1;u<=d0.W&&flat;u++)for(let v=-1;v<=d0.D&&flat;v++){if(Math.abs(groundY(x0+u,z0+v)-g)>1||lotAt[(x0+u)+(z0+v)*SX])flat=false}if(!flat)continue;
    const bp=makeBP('cabin',0,x0,z0,g+1,{auto:true});const lot=lotForBP(bp);bps.push(bp);bp.lot=lot.id;for(let u=0;u<d0.W;u++)for(let v=0;v<d0.D;v++)for(let y=g+1;y<g+12;y++){const b=world[IDX(x0+u,y,z0+v)];if(b&&b!==BID.campfire)setBlock(x0+u,y,z0+v,0,true)}for(const[x,y,z,b]of bp.list)if(b)setBlock(x,y,z,b,true);bp.done=bp.list.map(()=>1);try{completeLot(lot)}catch(e){lot.state='done'}try{planFinish(bp)}catch(_){}/* the door and household, as a real build finishes (003 planFinish) */return lot.id}}return null})()`);
  const hs = await J(`(()=>{const ds=props.filter(p=>p.tid==='housedoor'&&p.lot&&lotOf(p.lot)&&lotOf(p.lot).state==='done'&&!fires.some(f=>f.lot===p.lot)).sort((a,b)=>Math.hypot(a.cx-P.x,a.cz-P.z)-Math.hypot(b.cx-P.x,b.cz-P.z));const d=ds[0];if(!d)return null;const l=lotOf(d.lot),hx=l.x+l.W/2,hz=l.z+l.D/2;
    const a=Math.atan2(d.cx-hx,d.cz-hz);P.x=d.cx+Math.sin(a)*1.1;P.z=d.cz+Math.cos(a)*1.1;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.yaw=Math.atan2(-(hx-P.x),-(hz-P.z));P.pitch=-.1;P.brand16=0;window.__lot=l;return{lot:l.id,name:l.name}})()`);
  console.log('    house', JSON.stringify(built), JSON.stringify(hs));
  const a0 = await J(`(inv.stick=0,actionsFor().map(a=>a.n))`); const a1 = await J(`(inv.stick=4,WX.r=0,FIRE16.PB.wet=0,actionsFor().map(a=>a.n))`);
  console.log('    no fire:', JSON.stringify(a0)); console.log('    sticks:', JSON.stringify(a1));
  ok(Array.isArray(a0) && a0.some(n => /^Set fire to .*you need fire/.test(n)), 'with nothing to light it, the house still offers it and says what is needed');
  ok(Array.isArray(a1) && a1.some(n => /^Set fire to .*strike a light into the thatch · \w+ \(\d+%\)/.test(n)), 'with sticks, it offers to strike a light into the thatch, with the odds');
  const a2 = await J(`(P.brand16=60,actionsFor().map(a=>a.n))`);
  ok(Array.isArray(a2) && a2.some(n => n === 'Set fire to ' + (hs && hs.name || 'the house')), 'with a brand in hand, "Set fire to ' + (hs && hs.name) + '"');
  const ar0 = await J(`FIRE16.state().arson`);
  await shot('4-at-the-house', 600);
  /* at a door Y is "Enter home" (it walked you inside); the arson is in the full list: hold Y (055zzz1) */
  await page.evaluate(() => { window.__padDown(3, true); return new Promise(r => { let k = 0; const f = () => ++k >= 4 ? r() : requestAnimationFrame(f); setTimeout(() => requestAnimationFrame(f), 600); }); }).catch(() => {}); await page.evaluate(() => window.__padDown(3, false)).catch(() => {}); await page.waitForTimeout(900);
  const byPad = await page.evaluate(async () => !!(await window.__padChoose('^Set fire to'))).catch(() => false); await page.waitForTimeout(600);
  if (!byPad) await G(`(()=>{const a=actionsFor().find(a=>/^Set fire to/.test(a.n));if(a)a.fn();return 1})()`);
  await live(); await adv(3);
  const hf = await J(`({burning:fires.some(f=>f.lot===__lot.id),arson:FIRE16.state().arson})`); console.log('    set alight', byPad ? 'pad' : 'direct', JSON.stringify(hf));
  ok(hf.burning, 'the house is burning');
  ok(hf.arson > ar0, 'it is arson, with its consequences');
  await G(`(()=>{const l=__lot,hx=l.x+l.W/2,hz=l.z+l.D/2,a=P.yaw;P.x=hx+Math.sin(a)*9;P.z=hz+Math.cos(a)*9;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;P.yaw=Math.atan2(-(hx-P.x),-(hz-P.z));P.pitch=-.05;return 1})()`);
  await adv(2); await shot('5-the-house-burns', 1500);

  const pe = errors.filter(e => !/favicon|net::|Failed to load resource/.test(String(e)));
  ok(!pe.length, 'no page errors' + (pe.length ? ': ' + pe.slice(0, 3).join(' | ').slice(0, 400) : ''));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(TO); await browser.close().catch(() => {}); try { server.close(); } catch (_) {} process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
