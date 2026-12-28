/* Eagle Eye (055zjx) on the virtual Xbox controller, First Light: clicking both sticks opens it; it costs focus, marks
   Pale Ones / animals with distance, points at a Pale One behind you, refuses when too tired, grows by level (plants at II,
   tracks at III), pays experience for following a trail, and is saved with the game. Screenshots: qa/eagle-eye/.
   Run: node tests/eagle-eye.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1';   /* 1x pixels: SwiftShader renders 2x at about one frame a second */ process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'eagle-eye'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 600000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 20000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  /* Eagle Eye: click both sticks together (055zzz1 body controls), held for a few frames so the slow test browser sees them */
  const press = async () => { await page.evaluate(() => { window.__padDown(10, true); window.__padDown(11, true); return new Promise(r => { let k = 0; const f = () => ++k >= 3 ? r() : requestAnimationFrame(f); requestAnimationFrame(f); }); }); await page.evaluate(() => { window.__padDown(10, false); window.__padDown(11, false); }); await page.waitForTimeout(900); };
  /* SwiftShader draws a few frames a second: wait for the result */
  const until = async (expr, ms = 25000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(400); } return false; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await J(`typeof EAGLE1==='object'&&EAGLE1.S.lvl===0`), 'Eagle Eye starts at level I');
  // Check HUD clearance before walking away from the canoe.
  const bottom = await page.evaluate(() => { const c = document.getElementById('canoe18hud'); const r = c && c.style.display !== 'none' ? c.getBoundingClientRect() : null; const out = [];
    for (const el of document.querySelectorAll('body *')) { if (!el.id || el === c) continue; const q = el.getBoundingClientRect(); if (!q.width || q.top < innerHeight * .55 || getComputedStyle(el).visibility === 'hidden' || +getComputedStyle(el).opacity === 0) continue;
      if (q.left < innerWidth * .65 && q.right > innerWidth * .35) out.push([el.id, Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height), (el.innerText || '').replace(/\s+/g, ' ').slice(0, 50)]); }
    return { canoe: r && [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], out }; });
  console.log('   bottom of the screen', JSON.stringify(bottom));
  { const c = bottom.canoe, hit = c && bottom.out.filter(o => ['qg837', 'pr70', 'ctx'].includes(o[0]) && !(c[1] + c[3] <= o[2] + 1 || o[2] + o[4] <= c[1] + 1) && !(c[0] + c[2] <= o[1] || o[1] + o[3] <= c[0])); ok(!c || !hit.length, 'the canoe tip covers neither the quest guide nor the action prompt ' + JSON.stringify(hit || [])); }
  /* a scene in front: a Pale One 12 m ahead, a deer 9 m ahead to the right, a Pale One behind */
  const place = `((f,s,type)=>{const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),x=P.x+fx*f+fz*-s,z=P.z+fz*f-fx*-s;const e=spawnMob(type,x,surfaceY(x,z),z);e.state='idle';e.stT=99;return e})`;
  // surfaceY returns -1 offshore. Test the actual spawn offsets (including
  // the deer’s lateral run), moving inland along the route only if needed.
  const face = async tracking => {
    const view=await J(`(()=>{
      const shore=HH.shore18.state(),tracking=${tracking};
      for(const p of [P,shore.land,...shore.route]){
        if(!p)continue;
        const y=surfaceY(p.x,p.z);
        if(y<=SEA+1||!standOK(p.x|0,y,p.z|0))continue;
        for(let i=0;i<48;i++){
          const yaw=i*Math.PI/24,fx=-Math.sin(yaw),fz=-Math.cos(yaw);
          const dry=(d,r)=>{
            const x=p.x+fx*d-fz*r,z=p.z+fz*d+fx*r,h=surfaceY(x,z);
            return h>SEA+1&&Math.abs(h-y)<=2&&standOK(x|0,h,z|0);
          };
          if(tracking){
            let steps=0;
            while(steps<=10&&dry(16,-1.1*steps))steps++;
            if(steps!==11)continue;
          }else if(!dry(12,-1.5)||!dry(9,2.5)||!dry(-10,0))continue;
          Object.assign(P,{x:p.x,y:y+.01,z:p.z,vx:0,vy:0,vz:0,yaw,pitch:-.05});
          return {x:P.x,y:P.y,z:P.z,yaw};
        }
      }
    })()`);
    if(!view?.y)throw new Error('No dry Eagle Eye test lane: '+JSON.stringify(view));
    console.log('   facing',view);
  };
  await face(false);
  await page.waitForTimeout(1200);
  await G(`(P.pitch=-.05,CORE.f=100,window.__ee={pale:${place}(12,-1.5,'husk'),deer:${place}(9,2.5,'deer'),back:${place}(-10,0,'husk')},1)`);
  await page.waitForTimeout(600);
  /* diagnostics for the first tap: who called what, and what the pad handler saw */
  await G(`(()=>{window.__dx={calls:[],snap:[]};const o=eagleEye;eagleEye=function(){__dx.calls.push(['eagle',CB.eagle,Math.round(CORE.f),running,inMenu]);const result=o.apply(this,arguments);__dx.duration=CB.eagle;return result};const w=whistle111;whistle111=function(){__dx.calls.push(['whistle']);return w.apply(this,arguments)};
    const t=setInterval(()=>{try{__dx.snap.push([padMode(),running,inMenu,!!PAD.on,CLEAN118.b15,CLEAN118.n,CLEAN118.held,+(CLEAN118.tap||0).toFixed(2),CB.eagle,!!(typeof CINE84!=='undefined'&&CINE84.on),!!(typeof CINE69!=='undefined'&&CINE69.scene),paused])}catch(e){__dx.snap.push('E '+e.message)}if(__dx.snap.length>40)clearInterval(t)},150);return 1})()`);
  await press(); await until(`CB.eagle>0`);
  console.log('   first tap', JSON.stringify(await J('__dx')).slice(0, 1800));
  /* a deer bolts from a Pale One beside it; at a frame a second it is long gone before the tap lands: bring it back into view */
  await G(`(()=>{const e=__ee.deer,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);e.dead=false;e.x=P.x+fx*9+fz*-2.5;e.z=P.z+fz*9-fx*-2.5;e.y=surfaceY(e.x,e.z);e.state='idle';e.stT=99;return 1})()`);
  await until(`document.querySelectorAll('#eagleMarks span.beast').length>0`, 20000);
  let s = await J(`{eagle:+CB.eagle.toFixed(1),body:document.body.classList.contains('eagle'),f:Math.round(CORE.f),pale:document.querySelectorAll('#eagleMarks span.pale').length,beast:document.querySelectorAll('#eagleMarks span.beast').length,arrow:document.querySelectorAll('#eagleMarks u').length,labels:[...document.querySelectorAll('#eagleMarks b')].map(b=>b.textContent).slice(0,6),vig:getComputedStyle(document.getElementById('eagleVig')).opacity}`);
  console.log('   open', JSON.stringify(s));
  ok(await J('__dx.duration')===14 && s.eagle>0 && s.eagle<=14 && s.body, 'both sticks open Eagle Eye for 14 s');
  ok(s.f === 85, 'it costs 15 focus (100 -> ' + s.f + ')');
  ok(s.pale >= 1 && s.beast >= 1, 'the Pale One (red) and the deer (gold) are marked');
  ok(s.labels.some(t => / (m|ft)$/.test(t)), 'marks carry a distance (in the units you chose)');
  ok(s.arrow >= 1, 'an edge arrow points at the Pale One behind');
  await page.waitForTimeout(400); await page.screenshot({ path: path.join(OUT, '1-level-I.png') });
  ok(await J(`EAGLE1.S.xp>0`), 'spotting earns experience (' + await J('EAGLE1.S.xp') + ')');
  /* too tired */
  await G(`(CB.eagle=0,document.body.classList.remove('eagle'),CORE.f=5,1)`); await page.waitForTimeout(400); await press(); await until(`document.body.innerText.includes('Too tired to focus')`, 25000);
  s = await J(`{eagle:CB.eagle,toast:document.body.innerText.includes('Too tired to focus'),low:OL119.hud.box.f.classList.contains('low')}`);
  ok(s.eagle <= 0 && s.toast, 'with 5 focus it will not open, and says why ' + JSON.stringify(s));
  /* level II: plants */
  await G(`(CORE.f=100,EAGLE1.gainXp(60-EAGLE1.S.xp,'test'),1)`);
  ok(await J(`EAGLE1.S.lvl`) === 1, 'level II at 60 experience');
  const plant = await J(`(()=>{let b=null,bd=1e9;for(const f of F119.plan||[]){if(!GATHER119[f.kind])continue;try{if(gone119(f))continue}catch(_){}const d=Math.hypot(f.x-P.x,f.z-P.z);if(d>3&&d<bd){bd=d;b=f}}if(!b)return null;/* not the one at your feet: every run lands somewhere new, and once it stood on a rush and looked for it out at sea */if(bd>20){P.x=b.x+6;P.z=b.z;}P.yaw=Math.atan2(-(b.x-P.x),-(b.z-P.z));P.pitch=-.15;return {kind:b.kind,d:Math.round(Math.hypot(b.x-P.x,b.z-P.z))}})()`);
  console.log('   nearest gatherable plant', JSON.stringify(plant));
  await page.waitForTimeout(800); await press(); await until(`CB.eagle>0`);
  s = await J(`{eagle:+CB.eagle.toFixed(1),plants:document.querySelectorAll('#eagleMarks span.plant').length}`);
  ok(await J('EAGLE1.LV[1].dur') === 16 && s.eagle > 11 && s.eagle <= 16, 'level II lasts 16 s (' + s.eagle + ' left)');   /* one Eye, 28 Dec 2026: 14, 16, 18, 20, 22 s */
  ok(!plant || s.plants >= 1, 'gatherable plants glow green (' + s.plants + ')');
  await page.screenshot({ path: path.join(OUT, '2-level-II-plants.png') });
  /* level III: tracking */
  await face(true);
  await G(`(CB.eagle=0,document.body.classList.remove('eagle'),CORE.f=100,EAGLE1.gainXp(160-EAGLE1.S.xp,'test'),1)`);
  ok(await J(`EAGLE1.S.lvl`) === 2, 'level III at 160 experience');
  await G(`(()=>{const e=__ee.deer;e.dead=false;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);e.x=P.x+fx*16;e.z=P.z+fz*16;e.y=surfaceY(e.x,e.z);__ee.pale.dead=true;__ee.back.dead=true;P.pitch=Math.max(-.5,Math.min(.5,Math.atan2(e.y+1-(P.y+1.6),16)));return 1})()`);
  await page.waitForTimeout(400); await press(); await until(`CB.eagle>0&&EAGLE1.track===__ee.deer`);
  ok(await J(`EAGLE1.track===__ee.deer`), 'the deer nearest your aim is tracked ' + JSON.stringify(await J(`(()=>{const k=EAGLE1.track,e=__ee.deer,s=toScreen(e.x,e.y+1,e.z);return {track:k&&k.type,trackD:k&&Math.round(Math.hypot(k.x-P.x,k.z-P.z)),deerD:Math.round(Math.hypot(e.x-P.x,e.z-P.z)),deerScreen:s&&[s[0]|0,s[1]|0],deerDead:e.dead,pitch:+P.pitch.toFixed(2)}})()`)));
  for (let i = 0; i < 10; i++) { await G(`(()=>{const e=__ee.deer,fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),nx=e.x+fz*1.1,nz=e.z-fx*1.1,ny=surfaceY(nx,nz);if(ny<0)return 0;e.x=nx;e.z=nz;e.y=ny;return 1})()`); await page.waitForTimeout(550); }
  await G(`(CB.eagle=.05,1)`); await until(`CB.eagle<=0`);
  s = await J(`{eagle:CB.eagle,prints:document.querySelectorAll('#eagleMarks em').length,trk:document.querySelectorAll('#eagleMarks span.trk,#eagleMarks u.trk').length,trail:EAGLE1.trailOf(__ee.deer).slice(-12).map(p=>{const s=toScreen(p[0],p[1]+.05,p[2]);return [+p[0].toFixed(1),+p[1].toFixed(1),+p[2].toFixed(1),s&&[s[0]|0,s[1]|0]]}),deerAt:[+__ee.deer.x.toFixed(1),+__ee.deer.y.toFixed(1),+__ee.deer.z.toFixed(1)],me:[+P.x.toFixed(1),+P.z.toFixed(1)],track:EAGLE1.track&&EAGLE1.track.type,deer:EAGLE1.track===__ee.deer}`);
  ok(s.eagle <= 0 && s.prints >= 3 && s.trk === 1, 'after it closes the trail of prints and the tracked deer stay ' + JSON.stringify(s));
  await page.screenshot({ path: path.join(OUT, '3-level-III-trail.png') });
  const xp0 = await J('EAGLE1.S.xp');
  await G(`(()=>{const e=__ee.deer,dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz);P.x+=dx/d*(d-4);P.z+=dz/d*(d-4);P.y=surfaceY(P.x,P.z);if(P.vy!=null)P.vy=0;return 1})()`); await until(`EAGLE1.S.xp>=${xp0 + 15}`, 20000);
  ok(await J('EAGLE1.S.xp') >= xp0 + 15, 'following the trail to the deer earns 15 (' + xp0 + ' -> ' + await J('EAGLE1.S.xp') + ')');
  /* the focus ring tells you */
  ok(/Eagle Eye III/.test(await J(`OL119.hud.box.f.getAttribute('aria-valuetext')`)), 'the third ring reads ' + await J(`OL119.hud.box.f.getAttribute('aria-valuetext')`));
  /* saved and loaded */
  s = await J(`(()=>{const d=extSave(),keep=d.eagle1&&{...d.eagle1};EAGLE1.S.xp=0;EAGLE1.S.lvl=0;HH.on&&0;extLoad(d);return {keep,now:{...EAGLE1.S}}})()`);
  ok(s.keep && s.now.lvl === 2 && s.now.xp === s.keep.xp, 'level and experience come back from a save ' + JSON.stringify(s));
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
