/* Jessie, 16 Dec: "the lay the blueprint button isn't working when I press it, in story mode".
   In the Story, on the virtual Xbox controller: open the Build Book, pick a house, press "Lay the blueprint", aim at
   open ground and Place. Checks each step (the button enabled, the placing mode, the blueprint down, a site with a
   crew), records every toast, and shoots qa/blueprint-story. Run: node tests/blueprint-story.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = process.argv[2] || 'The Story';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'blueprint-story'); fs.mkdirSync(OUT, { recursive: true });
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
  for (let i = 0; i < 30; i++) { if (await free() === true) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  await live();
  await G(`(()=>{if(!window.__tw){window.__tw=1;const t0=toast;toast=function(k,m){(window.__toasts||(window.__toasts=[])).push(String(m||k).slice(0,160));return t0.apply(this,arguments)}}window.__toasts=[];return 1})()`);
  const st = await J(`({mode,story:typeof campaignOn70==='function'&&campaignOn70(),dark:typeof dark108On==='function'&&dark108On(),purse:bbPurse113(),day:dayCount,stage:typeof campaignStage70==='function'?campaignStage70():null})`);
  console.log('    story', JSON.stringify(st));

  /* the Build Book on the housing page, the first house it offers */
  await G(`(bbOpen113('house'),1)`); await page.waitForTimeout(800);
  const items = await J(`bbItems113('house').map(it=>({key:it.key,d:!!it.d,lock:it.d?bbPlanLocked113(it.d):''}))`);
  console.log('    houses', JSON.stringify(items).slice(0, 600));
  const pick = Array.isArray(items) && (items.find(i => i.d && !i.lock) || items.find(i => i.d));
  ok(!!pick, 'the Build Book offers a house (' + (pick && pick.key) + (pick && pick.lock ? ', locked: ' + pick.lock : '') + ')');
  if (pick) await G(`(()=>{BB113.sel=${JSON.stringify(pick.key)};bbOpen113('house');return 1})()`);
  await page.waitForTimeout(800); await shot('1-build-book-house', 300);
  const det = await J(`(()=>{const b=document.querySelector('#bbRight113 .bbGo');const crews=[...document.querySelectorAll('#bbRight113 .bbCrew')].map(c=>({k:c.dataset.bbcrew,on:c.classList.contains('on'),off:c.classList.contains('off'),t:c.textContent.slice(0,90)}));const it=bbFind113(BB113.sel);return{btn:b?{t:b.textContent,dis:b.disabled}:null,warn:[...document.querySelectorAll('#bbRight113 .bbWarn')].map(w=>w.textContent),crews,opts:it&&it.d?bbCrewOpts113(it.d.id).map(o=>({k:o.k,ok:o.ok,fee:o.fee,why:o.why})):null}})()`);
  console.log('    detail', JSON.stringify(det));
  ok(det && det.btn && !det.btn.dis, 'the "Lay the blueprint" button is there and enabled (' + JSON.stringify(det && det.btn) + ')');

  /* press it on the pad */
  const byPad = await page.evaluate(async () => !!(await window.__padChoose('^Lay the blueprint'))).catch(() => false);
  await page.waitForTimeout(1200);
  let g1 = await J(`({on:gp.on,kind:gp.kind,key:gp.key,pending:BB113.pending,open:BB113.open,inMenu,toasts:window.__toasts.slice(-4)})`);
  console.log('    pressed', byPad ? 'pad' : 'no pad focus', JSON.stringify(g1));
  if (!g1.on) { await G(`(()=>{const b=document.querySelector('#bbRight113 .bbGo');if(b)b.click();return 1})()`); await page.waitForTimeout(800); const g2 = await J(`({on:gp.on,kind:gp.kind,open:BB113.open,toasts:window.__toasts.slice(-4),err:(()=>{try{bbGo113(bbFind113(BB113.sel));return null}catch(e){return e.message}})()})`); console.log('    clicked', JSON.stringify(g2)); }
  ok(g1.on && g1.kind === 'bp', 'pressing it on the pad starts placing the blueprint');
  await live();

  /* aim at open ground and Place */
  const spot = await J(`(()=>{const msgs={};const a=P.yaw,ox=P.x,oz=P.z;for(let r=6;r<90;r+=6)for(let k=0;k<16;k++){const A=a+k/16*6.283,x=ox-Math.sin(A)*r,z=oz-Math.cos(A)*r;if(x<12||z<12||x>SX-12||z>SZ-12)continue;const y=groundY(Math.floor(x),Math.floor(z))+1;if(y<=SEA+2)continue;P.x=x+Math.sin(A)*7;P.z=z+Math.cos(A)*7;P.y=groundY(Math.floor(P.x),Math.floor(P.z))+1;if(typeof standOK==='function'&&!standOK(Math.floor(P.x),Math.floor(P.y),Math.floor(P.z))){msgs['player spot blocked']=(msgs['player spot blocked']||0)+1;continue}P.yaw=A;P.pitch=-.45;try{updateGP()}catch(e){msgs['ERR '+e.message]=(msgs['ERR '+e.message]||0)+1;continue}if(gp.ok)return{x:+x.toFixed(1),z:+z.toFixed(1),ok:true,msg:gp.msg,msgs};msgs[gp.msg]=(msgs[gp.msg]||0)+1}return{ok:false,msgs}})()`);
  console.log('    aimed', JSON.stringify(spot)); await shot('2-placing', 900);
  const nb0 = await J(`bps.length`);
  await page.evaluate(() => window.__padPress(3, 150)).catch(() => {}); await page.waitForTimeout(1200);
  let pl = await J(`({place16:PLACE16.placed,on:gp.on,toasts:window.__toasts.slice(-5),bps:bps.length})`);
  if (pl.on) { await G(`(gpPlace(),1)`); await page.waitForTimeout(800); pl = await J(`({on:gp.on,toasts:window.__toasts.slice(-5),bps:bps.length})`); console.log('    placed by gpPlace()', JSON.stringify(pl)); }
  else console.log('    placed by the pad', JSON.stringify(pl));
  ok(spot && spot.ok, 'open ground takes the blueprint (' + (spot && spot.msg) + ')');
  ok(pl.bps > nb0 && !pl.on, 'the blueprint is laid (' + nb0 + ' > ' + pl.bps + ')');
  await adv(1); await G(`(S.camera63='third',1)`); await shot('3-laid', 1200);

  const pe = errors.filter(e => !/favicon|404|net::/i.test(e)); ok(pe.length === 0, 'no page errors' + (pe.length ? ': ' + pe.slice(0, 3).join(' | ') : ''));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(TO); await browser.close(); server && server.close && server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
