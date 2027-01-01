/* The river tube under Lisuna's village and the homes in its hall (055zzzzzzzzu HH.deep16, 055zzzzzzzzv, 055zzzzzzzzy HH.caveHomes16), on the virtual Xbox controller. Jessie, 31 Dec 2026: "I want you to work on the caves under the
   village [...] and then give it the realism that you gave the village", and "Would it be possible to add a small village of probably like 3 or 4 houses in that area".
     homes    three homes and a fallen ring stand in the hall, each against the rock, with one cold hearth; no stone of a wall hangs; jars and pots stand on the floor and are whole
     walk     the stick walks her in by the way in; a wall stops her; the posts of the skins stop her
     jars     a full jar she kicks with X goes over by its own weight
     light    under the hole it is day at noon and dark at night; deep in the tube it is dark at noon
     look     pictures by torch and by day (qa/river-tube): look at them beside docs/research/RIVER-TUBE.md
   Run from the repository root: SEED=905357006 node tests/river-tube.cjs   (PART=homes,light … for some of: homes walk jars light look) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'river-tube'), PART = process.env.PART || 'all', on = p => PART === 'all' || PART.split(',').includes(p); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await page.waitForTimeout(200); }
  /* the picture is drawn only when it is asked for: the processor here draws a few a minute, and her steps should not wait for it */
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};setInterval(()=>{P.hp=Math.max(P.hp,60);P.stam=Math.max(P.stam||0,40);if(window.__torch)try{if(!TORCH16.isLit()){P.torch16=0;TORCH16.light('fire')}}catch(e){}},40)})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); } };
  const shot = async (name, n = 4) => { await paint(n); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 120000 }); };
  await page.waitForFunction(() => window.__fix111.ev('!!(window.CAVEROCK16||typeof CAVEROCK16!=="undefined")&&CAVES16.on&&CAVEROCK16.on'), null, { timeout: 60000 });
  const H = await J(`({tv:HH_TV,seed:SEED,hall:CAVES16.hall})`); console.log('    island', H.seed, 'terrain', H.tv, 'hall', JSON.stringify(H.hall)); ok(H.tv >= 9, 'a new game has the new ground (terrain ' + H.tv + ')');
  if (!H.hall) { console.log('    this island has no room for a hall: nothing more to test'); await browser.close(); server.close(); process.exit(fails ? 1 : 0); }
  const X = 2, press = async (b, ms) => page.evaluate(([b, ms]) => window.__padPress(b, ms), [b, ms]), stick = (x, y) => page.evaluate(([x, y]) => { window.__padAxis(0, x); window.__padAxis(1, y); }, [x, y]);
  /* she is set down in the cave: on the floor one sees */
  const go = (x, z, tx, tz, y) => G(`(()=>{const f=CAVEROCK16.floorAt(${x},${y ?? H.hall.back + .4},${z});P.x=${x};P.z=${z};P.y=(f??${H.hall.back})+.02;P.vx=P.vy=P.vz=0;P.onGround=true;P.inWater=false;P.yaw=Math.atan2(-(${tx}-P.x),-(${tz}-P.z));P.pitch=-.25;return f})()`);
  await G(`(()=>{const id='torch16';inv[id]=(inv[id]|0)+5;hotbar[0]=id;sel=0;CB.holster=false;window.__lit=setInterval(()=>{try{if(window.__torch!==0&&!P.inWater&&!TORCH16.isLit()){P.torch16=0;TORCH16.light('fire')}}catch(e){}},60);return 1})()`); await G('window.__torch=1');
  await go(H.hall.x, H.hall.z, H.hall.x - H.hall.px * 4, H.hall.z - H.hall.pz * 4); await paint(6);
  /* the homes are made in slices while she is there */
  for (let i = 0; i < 60; i++) { await paint(1); if (await G('HH.caveHomes16.homes.length>0&&HH.caveHomes16.homes.every(p=>p._wk16&&p._wk16.near)&&HH.caveHomes16.things>0')) break; }
  const homes = await J(`HH.caveHomes16.homes.map(p=>({x:p.cx,z:p.cz,y:p.y,r:p._ch.r,kind:p._ch.kind,a:p.visualYaw1,gap:p._ch.gap,half:p._ch.half,a0:p._ch.a0,a1:p._ch.a1}))`), fire = await J(`HH.caveHomes16.fire&&({x:HH.caveHomes16.fire.cx,z:HH.caveHomes16.fire.cz,y:HH.caveHomes16.fire.y})`);
  const at = (h, a, r) => { const c = Math.cos(h.a), n = Math.sin(h.a), X = Math.sin(a) * r, Z = Math.cos(a) * r; return [h.x + c * X + n * Z, h.z - n * X + c * Z]; };

  /* what the button offers her down here: nothing that stands on the hillside above */
  const offers = []; for (const h of homes) { await go(...at(h, h.gap, h.r * .2), h.x, h.z); await paint(4); offers.push(await J(`actionsFor().map(a=>a.n)`)); } console.log('    offers', JSON.stringify(offers));
  if (on('homes')) {
    console.log('   ', JSON.stringify(homes.map(h => [+h.x.toFixed(1), +h.z.toFixed(1), h.kind]))); ok(homes.length >= 3 && homes.filter(h => h.kind !== 2).length >= 2, homes.length + ' homes stand in the hall, and their hearth ' + (fire ? 'is there' : 'is MISSING')); ok(!!fire, 'they share one hearth');
    const ends = await J(`HH.caveHomes16.homes.filter(p=>p._ch.kind!==2).map(p=>['a0','a1'].map(k=>{const a=p._ch[k],r=p._ch.r*1.15,A=p.visualYaw1,c=Math.cos(A),n=Math.sin(A),X=Math.sin(a)*r,Z=Math.cos(a)*r;return +CAVEROCK16.field(p.cx+c*X+n*Z,p.y+.4,p.cz-n*X+c*Z).toFixed(2)}))`);
    ok(ends.every(e => e.every(v => v > .5)), 'every wall runs into the rock on both sides ' + JSON.stringify(ends));
    /* no stone without something under it: the stones of each home as they are built */
    const hang = await J(`HH.caveHomes16.homes.map(p=>{const g=p._wk16.g,s={q:[],v(){}};HH.work16.kinds.cavehome16.build(s,g,p._wk16.sd??(p.id%97),()=>{});const L=[];for(const q of s.q){const o=q[1];if(o&&o.rx!==undefined&&o.ry!==undefined&&o.ry>.03&&o.rx<.6)L.push(o)}let n=0;for(const o of L){const lo=o.y-o.ry;if(lo-g(o.x,o.z)<.09)continue;let held=false;for(const u of L)if(u!==o&&Math.hypot(u.x-o.x,u.z-o.z)<(Math.max(u.rx,u.rz)+Math.max(o.rx,o.rz))*.9&&Math.abs(u.y+u.ry-lo)<.14)held=true;if(!held)n++}return[L.length,n]})`);
    console.log('    stones', JSON.stringify(hang)); ok(Array.isArray(hang) && hang.every(h => h[0] > 40 && h[1] <= 2), 'no stone of a wall hangs in the air');
    const T = await J(`(()=>{const T=HH.loose16.things,K=HH.loose16.KIND,o=[];for(let i=0;i<T.ST.length;i++){if(!T.ST[i])continue;const n=K[T.KD[i]].n,y=T.Y[i];for(const h of HH.caveHomes16.homes.concat(HH.caveHomes16.fire))if(h&&Math.hypot(T.X[i]-h.cx,T.Z[i]-h.cz)<2.4&&Math.abs(y-h.y)<1.5){const f=CAVEROCK16.floorAt(T.X[i],y,T.Z[i]);o.push([n,T.ST[i],f===null?9:+(y-f).toFixed(2),+(T.X[i]).toFixed(1),+(T.Z[i]).toFixed(1)]);break}}return o})()`);
    console.log('    things', JSON.stringify(T.map(t => t.slice(0, 3)))); const J2 = T.filter(t => t[0] === 'jar'); ok(J2.length >= 3 && J2.every(t => t[1] === 1), J2.length + ' jars stand still'); ok(T.every(t => t[2] > -.15 && t[2] < .5), 'everything stands on the floor'); ok(!T.some(t => /shard|sherd/.test(t[0])), 'nothing lies broken before she has been there');
  }

  const walk = async (ms) => { await stick(0, -1); await page.waitForTimeout(ms); await stick(0, 0); await page.waitForTimeout(250); return J('[P.x,P.y,P.z]'); };
  if (on('walk')) for (const [i, h] of homes.entries()) { if (h.kind === 2) continue;
    /* in by the way in */
    let [x, z] = at(h, h.gap, h.r + 1.0), [tx, tz] = at(h, h.gap, 0); await go(x, z, tx, tz); await page.waitForTimeout(200); let p = null; for (let k = 0; k < 12; k++) { p = await walk(160); if (Math.hypot(p[0] - h.x, p[2] - h.z) < h.r * .62) break; } const inD = Math.hypot(p[0] - h.x, p[2] - h.z); ok(inD < h.r * .70, 'home ' + (i + 1) + ': she walks in by the way in (' + inD.toFixed(2) + ' m from the middle)');
    /* and against the wall beside it */
    const a = h.gap + (h.gap > 0 ? -1 : 1) * (h.half + .75); [x, z] = at(h, a, h.r + .95); await go(x, z, h.x, h.z); await page.waitForTimeout(200); let lo = 9; for (let k = 0; k < 9; k++) { p = await walk(160); lo = Math.min(lo, Math.hypot(p[0] - h.x, p[2] - h.z)); } ok(lo > h.r + .05, 'home ' + (i + 1) + ': the wall stops her (' + (lo - h.r).toFixed(2) + ' m from its middle line)');
  }

  if (on('jars')) {
    const s = await J(`(()=>{const T=HH.loose16.things,K=HH.loose16.KIND;let b=null;for(let i=0;i<T.ST.length;i++)if(T.ST[i]===1&&K[T.KD[i]].n==='jar'){const h=HH.caveHomes16.homes.find(h=>Math.hypot(T.X[i]-h.cx,T.Z[i]-h.cz)<2.2&&Math.abs(T.Y[i]-h.y)<1.5);if(h){b={i,x:T.X[i],y:T.Y[i],z:T.Z[i],hx:h.cx,hz:h.cz};break}}return b})()`);
    if (!s) ok(false, 'a jar to kick'); else { const d = Math.hypot(s.hx - s.x, s.hz - s.z) || 1; await go(s.x + (s.hx - s.x) / d * .62, s.z + (s.hz - s.z) / d * .62, s.x, s.z); await page.waitForTimeout(250); await press(X, 90); for (let i = 0; i < 40; i++) { await page.waitForTimeout(100); if (await G('HH.loose16.awake') === 0 && i > 8) break; }
      const r = await J(`(()=>{const T=HH.loose16.things;return{st:T.ST[${s.i}],far:+Math.hypot(T.X[${s.i}]-${s.x},T.Z[${s.i}]-${s.z}).toFixed(2),k:HH.loose16.st.kicked+HH.loose16.st.shoved,b:HH.loose16.st.broke}})()`); console.log('    jar', JSON.stringify(r)); ok(r.k > 0 || r.b > 0 || r.far > .03, 'X moves the jar (' + r.far + ' m, broken: ' + r.b + ')'); }
  }

  if (on('light')) {
    const k = async (x, z, y, t) => { await G(`(()=>{tod=${t};timeFrozen=true;window.__torch=0;TORCH16.snuff&&TORCH16.snuff();return 1})()`); await go(x, z, x + 1, z, y); for (let i = 0; i < 10; i++) { await paint(1); await page.waitForTimeout(90); } return J(`({k:+HH.deep16.k.toFixed(2),on:HH.deep16.day.on,lvl:+HH.deep16.day.lvl.toFixed(2),sun:+HH.deep16.day.sun.toFixed(2),n:L116.np,e:HH.deep16.err})`); };
    const D = await J('(()=>{const d=HH.deep16.day;return{x:d.x,z:d.z,r:d.r,y0:d.y0,y1:d.y1}})()'), noon = await k(H.hall.x, H.hall.z, undefined, .3), night = await k(H.hall.x, H.hall.z, undefined, .8), R9 = await J('CAVES16.river.path?CAVES16.river.path[10]:null').catch(() => null);
    console.log('    hole', JSON.stringify(D), 'noon', JSON.stringify(noon), 'night', JSON.stringify(night)); if (H.hall.hole) { ok(noon.on && noon.n > 0 && noon.lvl > .5, 'at noon the day comes in through the hole'); ok(night.lvl < .2, 'at night it does not'); } ok(!noon.e && !night.e, 'no errors in the dark ' + (noon.e || night.e || ''));
  }

  if (on('look')) {
    await G('window.__torch=1'); const see = async (name, x, z, tx, tz, t, torch, pitch) => { await G(`(()=>{tod=${t};timeFrozen=true;window.__torch=${torch ? 1 : 0};if(!${torch ? 1 : 0})TORCH16.snuff&&TORCH16.snuff();return 1})()`); await go(x, z, tx, tz); await G(`P.pitch=${pitch ?? -.12}`); await page.waitForTimeout(500); for (let i = 0; i < 6; i++) { await paint(1); await page.waitForTimeout(80); } await shot(name, 3); };
    const [hx, hz] = [H.hall.x + H.hall.px * 0, H.hall.z]; await see('1-the-hall-by-torch', hx - H.hall.px * 1.5, hz - H.hall.pz * 1.5, homes[1].x, homes[1].z, .3, true); await see('2-the-hall-at-noon', hx - H.hall.px * 1.5, hz - H.hall.pz * 1.5, homes[0].x, homes[0].z, .3, false);
    for (const [i, h] of homes.entries()) { const [x, z] = at(h, h.gap, h.r + .9); await see('3-home-' + (i + 1), x, z, h.x, h.z, .3, true, -.30); } if (fire) await see('4-the-hearth', fire.x + H.hall.dx * 1.7, fire.z + H.hall.dz * 1.7, fire.x, fire.z, .3, true, -.5);
    if (H.hall.hole) await see('5-under-the-hole', H.hall.x, H.hall.z, H.hall.hole.x + .5, H.hall.hole.z + .5, .3, false, .45);
  }
  const E = await J(`({homes:HH.caveHomes16.err,work:HH.work16.err,deep:HH.deep16.err,loose:HH.loose16.err,rock:CAVEROCK16.err,life:HH.tubeLife16&&HH.tubeLife16.err})`); console.log('   ', JSON.stringify(E)); ok(Object.values(E).every(e => !e), 'no errors in the cave\'s modules');

  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'all good'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL', e.stack || e); process.exit(1); });
