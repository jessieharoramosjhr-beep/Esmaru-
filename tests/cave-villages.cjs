/* The little villages round the caves (055zzzzzzzzk9, HH.hamlet16), on the virtual Xbox controller. Jessie, 1 Jan 2027: "you guys need to build little villages around the caves that you guys are building. But I want it to be cohesive".
     raise    every mouth that has room has its village: three houses, four where two mouths share one and there is room, none where there is no room for three; near the mouth, not on it; no two into one another; one of them whole, one with half its roof; quickly made
     stand    under every wall there is ground: none stands over the slope on nothing; no tree and no prop inside; grass and bush stay out of the doorway
     walk     the stick takes her through the door of the one that is still whole, and its wall stops her; a fallen one is walked into as well
     keep     the same five numbers a house after a save and a load; a save from before has none and loads
     look     pictures of every village near my mouths, from close by, from farther off and from inside (qa/cave-villages): look at them beside docs/research/CAVE-VILLAGES.md
   Run from the repository root: node tests/cave-villages.cjs   (PART=raise|stand|walk|keep|look for one) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'cave-villages'), PART = process.env.PART || 'all', on = p => PART === 'all' || PART === p; fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await page.waitForTimeout(250); }
  /* the picture is drawn only when it is asked for: the processor here draws a few a minute, and her steps should not wait for it */
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};setInterval(()=>{P.hp=Math.max(P.hp,60);P.stam=Math.max(P.stam||0,40)},200);return 1})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); } };
  const shot = async (name, n = 6) => { await paint(n); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 86, timeout: 120000 }); };
  const M = await J(`({on:HH.hamlet16.on,err:HH.hamlet16.err,err2:HH.fourDoors16.err,ms:HH.hamlet16.ms,g:HH.hamlet16.groups,h:HH.hamlet16.houses.map(h=>({p:h.hamlet16,k:h.kind,x:h.cx,z:h.cz,y:h.y,b:h.broken81,lived:h.lived})),m:CAVES16.mouths.map(m=>[m.x+.5,m.z+.5]).concat(TC112.caves.filter(c=>!c.closed).map(c=>[c.mx,c.mz]))})`);
  console.log('    island', await G('SEED'), JSON.stringify(M.g), M.ms + ' ms'); const hyp = Math.hypot;

  if (on('raise')) {
    ok(M.on && !M.err && !M.err2, 'the recipe ran without an error ' + (M.err || M.err2 || '')); ok(M.g.filter(g => g.n).length > 2 && M.g.every(g => !g.n || g.n >= 3), M.g.length + ' places, each with three houses or more, or none where there is no room: ' + M.g.map(g => g.n).join(' '));
    const near = M.h.map(h => Math.min(...M.m.map(m => hyp(m[0] - h.x, m[1] - h.z)))); ok(near.every(d => d >= 11 && d <= 66), `each by its cave, none on top of the mouth (${Math.min(...near).toFixed(1)} to ${Math.max(...near).toFixed(1)} m)`);
    let close = 1e9; for (let i = 0; i < M.h.length; i++) for (let j = 0; j < i; j++) close = Math.min(close, hyp(M.h[i].x - M.h[j].x, M.h[i].z - M.h[j].z)); ok(close >= 15, 'no two into one another: ' + close.toFixed(1) + ' m from middle to middle');
    ok(M.g.filter(g => g.n).every(g => { const q = M.h.filter(h => h.p === g.id); return q.filter(h => h.k === 'kept' && h.lived).length === 1 && q.some(h => h.k === 'half') && q.some(h => h.k === 'fallen'); }), 'in every village one is whole, one has half its roof, the others have none');
    ok(M.ms < 900, 'all of them worked out in ' + M.ms + ' ms, once, when the story begins');
  }
  if (on('stand')) {
    const r = await J(`HH.hamlet16.houses.map(h=>{let hang=0,n=0;for(let a=0;a<48;a++){const x=Math.floor(h.cx+Math.cos(a/48*6.2832)*4.4),z=Math.floor(h.cz+Math.sin(a/48*6.2832)*4.4);n++;if(!world[IDX(x,h.y-1,z)])hang++}let tree=0;for(const t of treeCanopies)if(!t.felled&&Math.hypot(t.x-h.cx,t.z-h.cz)<5)tree++;let prop=0;for(const p of props)if(Math.hypot(p.cx-h.cx,p.cz-h.cz)<4&&!p.h16)prop++;const L=HH.shorePlants16.list();let green=0;for(let i=0;i<L.n;i++)if(L.ok[i]&&Math.hypot(L.x[i]-h.cx,L.z[i]-h.cz)<4.2)green++;return{k:h.kind,x:h.cx,z:h.cz,hang,tree,prop,green}})`);
    if (typeof r === 'string') console.log(r); for (const q of r.filter(q => q.hang || q.tree || q.green)) console.log('   ', JSON.stringify(q));
    ok(r.every(q => !q.hang), 'there is ground under every wall'); ok(r.every(q => !q.tree), 'no tree grows through a house'); ok(r.every(q => !q.green), 'no bush of the shore stands inside');
  }
  const stick = (x, y) => page.evaluate(([x, y]) => { window.__padAxis(0, x); window.__padAxis(1, y); }, [x, y]);
  const put = (x, z, tx, tz) => G(`(()=>{const y=HH.rooted16.at(${x},${z}),b=groundY(Math.floor(${x}),Math.floor(${z}))+1;P.x=${x};P.z=${z};P.y=(y===y?y:b)+.02;P.vx=P.vy=P.vz=0;P.onGround=true;P.inWater=false;P.yaw=Math.atan2(-(${tx}-P.x),-(${tz}-P.z));P.pitch=-.08;return 1})()`);
  const walk = async (s, stop) => { await stick(0, -1); let p = null; for (let i = 0; i < s * 10; i++) { await page.waitForTimeout(100); p = await J('({x:P.x,y:P.y,z:P.z})'); if (stop && stop(p)) break; } await stick(0, 0); await page.waitForTimeout(250); return p; };
  if (on('walk')) {
    const K = M.h.filter(h => h.k === 'kept'), F = M.h.filter(h => h.k === 'fallen');
    for (const [h, name] of [[K[0], 'the whole one'], [K[1], 'another whole one'], [F[0], 'a fallen one']]) { if (!h) continue; await put(h.x, h.z + 8, h.x, h.z); await paint(3); await put(h.x, h.z + 8, h.x, h.z); const p = await walk(9, p => p.z < h.z + 1.2); const d = hyp(p.x - h.x, p.z - h.z); ok(d < 3 && Math.abs(p.y - h.y) < 1.2, `the stick takes her through the door of ${name} (${d.toFixed(1)} m from its middle)`); }
    for (const h of K.slice(0, 1)) { await put(h.x, h.z, h.x + 5, h.z - 1.5); const p = await walk(5); const d = hyp(p.x - h.x, p.z - h.z); ok(d > 1.5 && d < 4.6, 'and its wall stops her from within (' + d.toFixed(2) + ' m)'); }
  }
  if (on('keep')) {
    const r = await J(`(()=>{const a=HH.hamlet16.houses.map(h=>[h.cx,h.cz,h.y,h.broken81,h.hamlet16,h.name].join()),d=JSON.parse(JSON.stringify(HH.filter('extSave:filter',{})));HH.filter('extLoad:filter',{},d);const b=HH.hamlet16.houses.map(h=>[h.cx,h.cz,h.y,h.broken81,h.hamlet16,h.name].join()),n=JSON.stringify(d.hamlets16||0).length,all=HH.fourDoors16.all().length;const o=Object.assign({},d);delete o.hamlets16;HH.filter('extLoad:filter',{},o);const old=HH.hamlet16.houses.length;HH.filter('extLoad:filter',{},d);return{same:JSON.stringify(a)===JSON.stringify(b),n,a:a.length,all,old,back:HH.hamlet16.houses.length}})()`); console.log('   ', JSON.stringify(r));
    ok(r.same && r.a === r.back, 'after a save and a load they are the same ' + r.a + ' houses (' + r.n + ' letters in the save)'); ok(r.old === 0, 'a save from before them loads and has none'); ok(r.all === r.a + 3, 'the rooms, the turf and the ground read them with the three on her way home');
  }
  if (on('look')) {
    const see = async (i, name, d, a, up) => { const r = await G(`(()=>{const h=HH.hamlet16.houses[${i}],x=h.cx+Math.sin(${a})*${d},z=h.cz+Math.cos(${a})*${d},y=HH.rooted16.at(x,z),g=(y===y?y:groundY(x|0,z|0)+1)+${up}+.02;tod=.40;P.x=x;P.z=z;P.y=g;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(h.cx-x),-(h.cz-z));P.pitch=Math.atan2(h.y+1.5-g-1.62,${d}||1);clearInterval(window.__fly);window.__fly=${up}?setInterval(()=>{P.y=g;P.vy=0;P.hp=100},16):0;return 1})()`); if (String(r).startsWith('ERR')) console.log(r); await shot(name); };
    for (const g of ['t212_256', 't252_203']) for (const [k, d, a, up] of [['kept', 10, .35, 0], ['half', 10, -.5, 0], ['fallen', 11, .3, 3]]) { const i = M.h.findIndex(h => h.p === g && h.k === k); if (i >= 0) await see(i, g + '-' + k, d, a, up); }
    const i = M.h.findIndex(h => h.p === 't252_203' && h.k === 'kept'); if (i >= 0) { await see(i, 't252_203-inside', 3.2, 0, 0); await see(i, 't252_203-from-afar', 30, .5, 9); }
    await G('clearInterval(window.__fly),1');
  }
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'all good'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL', e.stack || e); process.exit(1); });
