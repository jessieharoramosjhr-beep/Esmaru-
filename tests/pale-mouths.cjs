/* The Pale Ones at the cave mouths (055zzzzzzzzk8, HH.paleMouths16), on the virtual Xbox controller. Jessie, 31 Dec 2026: "Make sure that the cave mouth is like a hot spot for pale ones. Like there should be pale ones all over, and make
   sure that it's connected to the character customization. So I don't want any of the pale ones having any of the old models." 1 Jan 2027: "at the beginning of the game, there is no settlers. So most of the bodies that you see at the
   beginning are going to be other pale ones that they started to eat."
     who      many at a mouth; every one a made person, no two the same face, grown, only Keilan before the ship, in Keilan clothes; each drawn with the new body once they are near
     day      they rest in the shade, apart from one another, on the floor one sees; nobody steps into the sun, whoever stands there
     dead     fresh bodies at the mouth, all Pale, all Keilan, on the ground, opened, with their blood by them
     night    they get up and wander, and come for her
     pad      with the stick she walks into the mouth by day: they wake, and not all at once
     bones    farther in, the skeletons (HH.southDead16): eaten ones behind the mouths, a burial chamber, all on the floor one sees, none where somebody sits
     keep     after a save and a load the same people, and a save from before loads
     look     pictures by day, at the edge, by night (qa/pale-mouths)
   Run from the repository root: node tests/pale-mouths.cjs   (PART=who|day|dead|night|pad|bones|keep|look for one; MOUTH=0..6) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'pale-mouths'), PART = process.env.PART || 'all', on = p => PART === 'all' || PART.split(',').includes(p), MI = +(process.env.MOUTH || 0); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await wait(600); }
  /* the picture is drawn only when it is asked for: the processor here draws a few a minute, and nobody should wait for it */
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};window.__safe=setInterval(()=>{P.hp=Math.max(P.hp,80);P.stam=Math.max(P.stam||0,60)},150);return 1})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); } };
  const shot = async (name, n = 5) => { await paint(n); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 86, timeout: 120000 }); };
  const stick = (x, y) => page.evaluate(([x, y]) => { window.__padAxis(0, x); window.__padAxis(1, y); }, [x, y]);
  /* before the mouth, d metres out, looking in */
  const stand = (d, side = 0, pitch = -.05) => G(`(()=>{const M=HH.paleMouths16,m=M.mouths[${MI}];let b=null,bs=1e9;for(const q of [...(m.out||[]),...(m.in||[])]){const x=q[0]+.5,z=q[2]+.5,a=(x-m.x)*m.dx+(z-m.z)*m.dz,s=(x-m.x)*m.dz-(z-m.z)*m.dx,w=Math.hypot(a-${d},s-${side});if(w<bs){bs=w;b=q}}const x=b?b[0]+.5:m.x+m.dx*${d},z=b?b[2]+.5:m.z+m.dz*${d};P.x=x;P.z=z;P.y=(b?b[1]:groundY(x|0,z|0)+1)+.05;P.vx=P.vy=P.vz=0;P.onGround=true;P.yaw=Math.atan2(-(m.x-m.dx*3-x),-(m.z-m.dz*3-z));P.pitch=${pitch};return [x,P.y,z].join()})()`);
  const all = () => J(`[...HH.paleMouths16.live.values()].filter(e=>e.mouth17.m===${MI}&&!e.dead).map(e=>({x:e.x,y:e.y,z:e.z,st:e.mouth17.st,uid:e.cdna.uid,age:e.cdna.age||(e.v&&e.v.age)||null,f:e.cdna.face16?JSON.stringify(e.cdna.face16).slice(0,300):null,ready:!!HH.paleMade16.ready(e),sun:sunFrac(Math.floor(e.x),Math.floor(e.y+1),Math.floor(e.z))}))`);
  await G('tod=.45,1'); await G(`(()=>{const m=CAVES16.mouths[0];P.x=m.x+m.dx*8;P.z=m.z+m.dz*8;P.y=groundY(P.x|0,P.z|0)+1.1;P.vx=P.vy=P.vz=0;return 1})()`);
  for (let i = 0; i < 60 && !(await G(`!!(HH.paleMouths16.mouths[${MI}]&&HH.paleMouths16.mouths[${MI}].cells)`)); i++) await wait(500);
  await stand(9); for (let i = 0; i < 90; i++) { const n = (await all()).length, w = await G(`HH.paleMouths16.mouths[${MI}].n`); if (n >= w) break; await wait(700); }
  const mouth = await J(`(()=>{const m=HH.paleMouths16.mouths[${MI}];return {id:m.id,n:m.n,dead:m.dead,x:m.x,z:m.z,in:m.in.length,out:m.out.length}})()`); console.log('    island', await G('SEED'), JSON.stringify(mouth));

  if (on('who')) {
    const L = await all(); ok(L.length >= Math.min(6, mouth.n), L.length + ' of them at this mouth'); ok(L.every(e => e.f), 'every one is a made person'); ok(new Set(L.map(e => e.f)).size === L.length, 'no two have the same face');
    const w = await J(`({settled:HH.paleMade16.settled(),who:Object.values(HH.paleMouths16.who).map(w=>w[1])})`); ok(!w.settled, 'the settlers\' ship has not come'); ok(w.who.length && w.who.every(p => p === 'keilan'), 'so all of them were Keilan: ' + [...new Set(w.who)].join()); ok(L.every(e => e.age == null || e.age >= 18), 'all grown');
    for (let i = 0; i < 40; i++) { await paint(1); if ((await all()).filter(e => e.ready).length >= Math.min(4, L.length)) break; } const r = (await all()).filter(e => e.ready).length; ok(r >= Math.min(4, L.length), r + ' of them drawn with the new bodies from nine metres');
  }
  if (on('day')) {
    await G('tod=.45,1'); await stand(12); await wait(7000); const L = await all(); ok(L.filter(e => e.st === 'rest').length >= L.length * .6, 'by day most of them rest: ' + L.map(e => e.st).join(' ')); ok(L.every(e => e.sun <= .5), 'all in the shade');
    let close = 1e9; for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) close = Math.min(close, Math.hypot(L[i].x - L[j].x, L[i].z - L[j].z)); ok(close > .8, 'apart from one another: ' + close.toFixed(2) + ' m at the closest');
    await stand(4); let burnt = 0, seen = new Set(); for (let i = 0; i < 24; i++) { await wait(500); for (const e of await all()) { seen.add(e.st); if (e.sun > .5) burnt++; } } ok(burnt <= 2, 'with her before them in the daylight nobody stays out in the sun (' + burnt + ' of ' + 24 * L.length + ' looks; they did: ' + [...seen].join(' ') + ')');
  }
  if (on('dead')) {
    await stand(8); for (let i = 0; i < 40; i++) { if ((await G(`props.filter(p=>p.tid==='body'&&Math.hypot(p.cx-${mouth.x},p.cz-${mouth.z})<12.5).length`)) >= Math.min(2, mouth.dead)) break; await wait(500); }
    const B = await J(`props.filter(p=>p.tid==='body'&&Math.hypot(p.cx-${mouth.x},p.cz-${mouth.z})<12.5).map(p=>({k:p.mouth17,uid:p.bodyDNA63&&p.bodyDNA63.uid,age:p.bodyAge63,face:!!(p.bodyDNA63&&p.bodyDNA63.face16),h:p.add16,y:p.y,g:HH.rooted16.at(p.cx,p.cz),op:p.paleOpened1||0,w:HH.wounds16?HH.wounds16.of(p.bodyDNA63.uid).w.length:0}))`);
    ok(B.length >= 1, B.length + ' dead at the mouth'); ok(B.some(b => b.h < 30), 'most of them fresh: ' + B.map(b => Math.round(b.h) + ' h').join(', ')); ok(B.every(b => b.face && b.age >= 18), 'each of them somebody, and grown'); ok(B.every(b => b.op > 0 && b.w > 0), 'opened, with the bites on them');
    const who = await J(`Object.entries(HH.paleMouths16.lain).map(([k,l])=>l[4])`); ok(who.every(p => p === 'keilan'), 'all of them Pale Ones who were Keilan; no settler before the ship'); ok(B.every(b => b.g == null || Math.abs(b.g - b.y) < .6), 'they lie on the ground: ' + B.map(b => b.g == null ? '-' : (b.y - b.g).toFixed(2)).join(' '));
  }
  if (on('night')) {
    await G('tod=.95,1'); await stand(19); await G('P.x+=0,1'); let roam = 0, far = 0; for (let i = 0; i < 50; i++) { await wait(600); const L = await all(); roam = Math.max(roam, L.filter(e => e.st !== 'rest').length); far = Math.max(far, ...L.map(e => Math.hypot(e.x - mouth.x, e.z - mouth.z))); if (roam >= 2 && far > 5) break; } ok(roam >= 1, roam + ' of them up at night, as far as ' + far.toFixed(1) + ' m from the mouth');
    await stand(7); let near = 99, hunt = 0; for (let i = 0; i < 40; i++) { await wait(400); const q = await J(`[...HH.paleMouths16.live.values()].filter(e=>e.mouth17.m===${MI}&&!e.dead).map(e=>[Math.hypot(e.x-P.x,e.z-P.z),e.mouth17.st])`); near = Math.min(near, ...q.map(a => a[0])); hunt = Math.max(hunt, q.filter(a => a[1] === 'hunt').length); if (near < 1.9 && hunt) break; if (i % 8 === 7) console.log('    ', JSON.stringify(q.map(a => [+a[0].toFixed(1), a[1]])), await G('JSON.stringify([P.x.toFixed(1),P.y.toFixed(1),P.z.toFixed(1)])+[...HH.paleMouths16.live.values()].filter(e=>e.mouth17.st==="hunt").map(e=>[e.x.toFixed(1),e.y.toFixed(1),e.z.toFixed(1),e.sm].join()).join(" | ")')); } ok(hunt > 0 && near < 3, 'they come for her: ' + hunt + ' at once, the nearest at ' + near.toFixed(1) + ' m');
    if (on('look')) await shot('night-before-the-mouth'); await G('tod=.45,1');
  }
  if (on('pad')) {
    await G(`(()=>{tod=.45;for(const e of HH.paleMouths16.live.values()){e.mouth17.st='home';e.mouth17.t=0;e.mouth17.mad=0;e.mouth17.see=0;e.prov=0;e.hurt=0}return 1})()`); await stand(11); await wait(2500); const before = (await all()).filter(e => e.st === 'rest').length, p0 = await J('[P.x,P.z]'); await stick(0, -.6); const up = []; for (let i = 0; i < 44; i++) { await wait(300); await G(`(()=>{const m=${JSON.stringify(mouth)};P.yaw=Math.atan2(-(m.x-P.x),-(m.z-P.z));return 1})()`); if (i > 25 && up.some(n => n)) break; up.push((await all()).filter(e => e.st !== 'rest' && e.st !== 'home').length); } await stick(0, 0); const p1 = await J('[P.x,P.z]');
    ok(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 3, 'the stick takes her to the mouth (' + Math.hypot(p1[0] - p0[0], p1[1] - p0[1]).toFixed(1) + ' m)'); ok(Math.max(...up) > 0, 'they wake as she comes: ' + up.join(' ') + ' (of ' + before + ' at rest before)'); ok(up[2] < before || before < 2, 'not all at once');
  }
  if (on('bones')) {
    for (let i = 0; i < 40 && await G('HH.southDead16.busy()'); i++) await wait(300);
    const b = await J(`(()=>{const M=HH.southDead16,C=CAVES16;return {err:M.err,no:M.no,ms:M.ms,L:M.laid.map(o=>({x:o.x,y:o.y,z:o.z,p:o.pose,s:o.state,g:CAVEROCK16.floorAt(o.x,o.y+.5,o.z),d:Math.min(...C.mouths.map(m=>Math.hypot(m.x-o.x,m.z-o.z)))})),seats:HH.paleMouths16.mouths.flatMap(m=>(m.seats||[]).filter(Boolean).map(s=>[s.x,s.z]))}})()`);
    ok(!b.err && b.L.length >= 14, b.L.length + ' lie in the tubes (' + b.no + ' found no place), at most ' + b.ms.toFixed(1) + ' ms a step ' + (b.err || '')); ok(b.L.every(o => o.g != null && Math.abs(o.g - o.y) < .25), 'all on the floor one sees'); const mean = a => a.reduce((x, y) => x + y, 0) / (a.length || 1), fresh = b.L.filter(o => o.s === 'fresh'), old = b.L.filter(o => o.s !== 'fresh');
    ok(fresh.length >= 6 && mean(fresh.map(o => o.d)) < mean(old.map(o => o.d)), fresh.length + ' with sinew and blood, nearer the light (' + mean(fresh.map(o => o.d)).toFixed(0) + ' m) than the old bones (' + mean(old.map(o => o.d)).toFixed(0) + ' m)'); ok(b.L.filter(o => o.p === 'heap').length >= 2, 'the older bones pushed together in the burial chamber'); ok(b.seats.every(s => b.L.every(o => Math.hypot(o.x - s[0], o.z - s[1]) > .7)), 'nobody sits on them');
    if (on('look')) for (const [i, name] of [[0, 'bones-behind-the-mouth'], [b.L.findIndex(o => o.p === 'heap'), 'bones-burial-chamber']]) { const o = b.L[i]; if (!o) continue; const at = () => G(`(()=>{const D=[[2,0],[0,2],[-2,0],[0,-2],[1.5,1.5],[-1.5,1.5],[1.5,-1.5],[-1.5,-1.5]];for(const [a,b] of D){const x=${o.x}+a,z=${o.z}+b,y=CAVEROCK16.floorAt(x,${o.y}+.6,z);if(y==null||CAVEROCK16.field(x,y+1.6,z)>.4)continue;P.x=x;P.z=z;P.y=y+.03;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(a,b);P.pitch=-.72;break}inv.torch16=1;const k=hotbar.indexOf('torch16');if(k>=0)sel=k;return 1})()`); await at(); await paint(8); await at(); await shot(name, 4); }
  }
  if (on('keep')) {
    const r = await J(`(()=>{const M=HH.paleMouths16,a=JSON.stringify(M.who),l=JSON.stringify(M.lain),d=JSON.parse(JSON.stringify(HH.filter('extSave:filter',{})));HH.filter('extLoad:filter',{},d);const b=JSON.stringify(M.who),k=JSON.stringify(M.lain),o=JSON.parse(JSON.stringify(d));delete o.paleMouths16;HH.filter('extLoad:filter',{},o);const e=M.err;HH.filter('extLoad:filter',{},d);return {who:a===b,lain:l===k,old:!e,n:JSON.stringify(d.paleMouths16||{}).length}})()`); ok(r.who && r.lain, 'after a save and a load the same people and the same dead (' + r.n + ' letters in the save)'); ok(r.old, 'a save from before them loads');
  }
  if (on('look')) {
    await G('tod=.40,1'); await wait(1500); for (const [d, s, p, name] of [[13, 0, -.02, 'day-from-the-slope'], [5, 1, -.12, 'day-at-the-edge'], [1, 0, -.15, 'day-inside']]) { await stand(d, s, p); await paint(6); await stand(d, s, p); await shot(name, 4); }
    const b = await J(`(()=>{const p=props.find(p=>p.tid==='body'&&p.mouth17&&Math.hypot(p.cx-${mouth.x},p.cz-${mouth.z})<12);return p?[p.cx,p.y,p.cz]:null})()`); if (b) { const at = () => G(`(()=>{const x=${b[0]}+1.7,z=${b[2]}+1.3,y=HH.rooted16.at(x,z);P.x=x;P.z=z;P.y=(y===y?y:${b[1]})+.03;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(1.7,1.3);P.pitch=-.62;return 1})()`); await at(); await paint(6); await at(); await shot('one-who-was-eaten', 4); }
  }
  const e = await J('[HH.paleMouths16.err,HH.paleMade16.err]'); ok(!e[0] && !e[1], 'no error in the two modules ' + (e[0] || e[1] || '')); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'all good'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL', e.stack || e); process.exit(1); });
