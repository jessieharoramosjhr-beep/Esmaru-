/* Blows (055zzzzzz9, HH.blows16) on the virtual Xbox controller: RT tapped is a jab or a cross, RT held a haymaker, X a kick; with a dagger, RT close up
   is the knife. The fist is fastest as it arrives and arrives on the frame the harm is done, through his own eyes and seen from outside; the knife is in
   at each of its three wounds; one pair of arms on the screen. Pictures: qa/blows/. Run: node tests/blows.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'blows'); fs.mkdirSync(OUT, { recursive: true });
process.env.PRE_INIT = path.join(__dirname, 'step-clock.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 1800000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 300); } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const live = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 40; i++) { if (await live() === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await live() === true, 'the game is running');
  await page.addStyleTag({ content: 'body > *:not(canvas) , body > *:not(canvas) *{visibility:hidden!important}' });
  const step = (n, code) => page.evaluate(([n, c]) => window.__step(n, 60, c), [n, code]), down = (b, on) => page.evaluate(([b, on]) => window.__padDown(b, on), [b, on]);
  await page.evaluate(() => { window.__hold(); window.__blind(true); });
  /* level ground with room for two, and what is measured on every drawn body: hands, feet, head and chest */
  const spot = await J(`(()=>{let b=null;for(const tol of [.12,.25,.4])for(let r=2;r<260&&!b;r+=3)for(let q=0;q<40&&!b;q++){const x=P.x+Math.cos(q*.157)*r,z=P.z+Math.sin(q*.157)*r;if(x<12||z<12||x>SX-12||z>SZ-12)continue;const g=surfY(x,z);if(!(g>SEA+1.2))continue;let k=1;for(let a=-3;a<=3&&k;a++)for(let c=-4;c<=3&&k;c++){const h=surfY(x+a,z+c);if(!(Math.abs(h-g)<tol)||coll(x+a,g+.12,z+c,.35,1.6))k=0}if(k)b=[x,g,z]}window.__sp=b;
    const cf=cinematicFrame69;cinematicFrame69=function(){return window.__cam?window.__cam():cf.apply(this,arguments)};window.__m={};
    HH.on('drawHumanMesh:after',function(dn,a,b,c,x,y,z,yaw,an,mv,t,o){if(!o||o.viewmodel63||o.armsOnly63)return;const e=AN119.who.get(o),k=o.player63?'p':e&&e===window.__foe?'e':0;if(!k)return;const B=HU.bones,q=b=>[B[b*16+12],B[b*16+13],B[b*16+14]];window.__m[k]={h:q(2),c:q(1),wl:q(19),wr:q(21),fr:q(24),hr:q(9),sr:q(5)}},{id:'test/blows',owner:'claudeA',order:900001});
    HH.on('combatTick:before',function(){const p=window.__pin,e=window.__foe;if(e&&e._hh31Brawl){e._hh31Brawl.evade=1e9}if(p&&e&&!window.__loose&&!e.dead&&!CB.ex&&(!CB.swing||!window.__landed)){e.x=p[0];e.y=p[1];e.z=p[2];e.yaw=p[3];e.vx=e.vy=e.vz=0;if(!CB.swing){P.x=__sp[0];P.z=__sp[2]}}},{id:'test/blows-pin',owner:'claudeA',order:1});
    const ai=cbAI;cbAI=function(e){return e===window.__foe&&window.__pin?true:ai.apply(this,arguments)};/* he stands and takes it: a man who strikes first staggers you, and then it is his blow that is measured */const cs=cbResolve;cbResolve=function(s){window.__hit=window.__landed=1;return cs.apply(this,arguments)};const H=HAND1214.orig;window.__mitt=0;return b})()`);
  ok(Array.isArray(spot), 'level ground for two'); 
  /* he may not duck here: what is looked at is where the blow arrives */
  /* a grown man, whole, facing him or with his back to him; everybody else is sent off */
  const stage = (d, back, brawl, cam) => G(`(()=>{if(window.__foe&&__foe.brawl)cbEndBrawl(__foe);CB.ex=null;CB.swing=null;CB.lock=null;const w=window.__sp;for(const q of ents)if(q.type==='villager'&&Math.hypot(q.x-w[0],q.z-w[2])<9)q.x+=30;
    const e=window.__foe=ents.filter(e=>e.type==='villager'&&!e.dead&&!e.hidden&&e._dyT===undefined&&e.v&&e.v.age>20&&e.v.age<55&&e.v.g!=='f'&&!e.cop&&!e.used16).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];S.camera63='${cam}';tod=.42;P.x=w[0];P.y=w[1]+.02;P.z=w[2];P.vx=P.vy=P.vz=0;P.yaw=0;P.pitch=-.08;P.hp=100;P.stam=100;
    e.x=w[0];e.y=w[1]+.02;e.z=w[2]-${d};e.yaw=${back ? 0 : 'Math.PI'};e.v.sleeping=false;window.__pin=[e.x,e.y,e.z,e.yaw];if(${brawl}){CB.holster=true;cbBrawl(e,'player');if(e.brawl)e.brawl.hp=e.brawl.hpMax=9999;CB.lock=e}else e.used16=1;
    window.__cam=${cam === 'third' ? `()=>({x:P.x+2.6,y:P.y+1.2,z:P.z-.5,yaw:Math.PI/2,pitch:-.1})` : 'null'};return e.v.name})()`);
  const snap = async name => { await page.setViewportSize({ width: 1280, height: 720 }); await page.evaluate(() => { window.__blind(false); window.__fix111.ev('DR.level=0;DR.scale=1;perfApply();window.dispatchEvent(new Event("resize"))'); window.__step(1, 60); window.__blind(true); }); fs.writeFileSync(path.join(OUT, name + '.jpg'), await page.screenshot({ type: 'jpeg', quality: 84 })); await page.setViewportSize({ width: 320, height: 180 }); };
  const REC = `(()=>{const s=CB.swing,H=HAND1214.st&&HAND1214.st[1],V=HH.blows16.v1(),hit=window.__hit;window.__hit=0;return{m:JSON.parse(JSON.stringify(window.__m)),t:s?s.t-s.wind:null,k:s&&s.kind,heavy:!!(s&&s.heavy),side:s&&s.side,hit,v:V.on?[...V.X].slice(0,3):null,ex:CB.ex&&CB.ex.t}})()`;
  const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), cm = x => (x * 100).toFixed(0) + ' cm';
  /* one blow on the pad: the frames of it, each drawn so that the bones and the view model are real */
  const blow = async (b, hold) => { await G('P.stam=100;P.hp=100;window.__hit=window.__landed=0;1'); await down(b, true); let a = []; for (let i = 0; i < hold + 44; i++) { if (i === hold) await down(b, false); await page.evaluate(() => window.__blind(false)); const q = await step(1, REC); await page.evaluate(() => window.__blind(true)); a.push(q[0]); if (a.length > 6 && a.some(q => q.hit) && !q[0].k) break; } await step(50); return a; };
  await page.evaluate(() => window.__fix111.ev('DR.level=2;perfApply()'));
  await page.setViewportSize({ width: 320, height: 180 }); /* measured small, photographed large */

  /* ---------- through his own eyes ---------- */
  console.log('    his man:', await stage(1.15, 0, 1, 'first')); await step(50); await snap('own-eyes-guard');
  for (const [name, b, hold, from] of [['jab or cross', 7, 4, .55], ['the other hand', 7, 4, .55], ['haymaker', 7, 34, .50]]) { let a = await blow(b, hold); if (!a.some(q => q.k === 'punch')) a = await blow(b, hold); /* he may have struck first and staggered you */ const S = a.filter(q => q.k === 'punch' && q.v), i = a.findIndex(q => q.hit); ok(S.length > 6 && i >= 0, name + ': RT ' + (hold > 20 ? 'held' : 'tapped') + ' is a punch that lands (' + S.length + ' frames)'); if (i < 1) continue;
    const at = a[i].v || a[i - 1].v, reach = Math.max(...S.map(q => q.v[2])); ok(at && at[2] > from && at[2] > reach - .1, '  the fist is out when it lands: ' + cm(at ? at[2] : 0) + ' from the eye, ' + cm(reach) + ' at most');
    const sp = S.slice(1).map((q, k) => [d3(q.v, S[k].v) / Math.max(1 / 240, q.t - S[k].t), q.t]).filter(q => q[0] < 40).sort((x, y) => y[0] - x[0])[0]; ok(sp && sp[0] > 4 && sp[0] < 13 && Math.abs(sp[1]) < .07, '  fastest as it arrives: ' + (sp ? sp[0].toFixed(1) + ' m/s, ' + (sp[1] * 1000).toFixed(0) + ' ms from the hit' : '-') + ' (people 6 to 11)'); if (hold > 20) ok(a.some(q => q.heavy), '  and it is the strong one'); }
  ok(await J('!HAND1214.failed') === true, 'the drawn hands hold (' + await J('HAND1214.err||null') + ')');

  /* ---------- from outside: the fist and the foot are at the man when it lands ---------- */
  await stage(1.5, 0, 1, 'third'); await step(50); await snap('seen-guard');
  for (const [name, b, hold, lim] of [['a straight', 7, 4, .34], ['a haymaker', 7, 34, .36], ['a kick', 2, 4, .55]]) { let a, i, w; for (let go = 0; go < 2; go++) { /* he may have struck first and staggered you: once more, from the start */ if (go) { await stage(1.5, 0, 1, 'third'); await step(50); } const m0 = await J('CB._miss||0'); a = await blow(b, hold); i = a.findIndex(q => q.hit); w = a.slice(Math.max(0, i - 2), i + 4).filter(q => q.m.p && q.m.e); if (i >= 0 && w.length > 1 && await J('CB._miss||0') === m0) break; }
    ok(i >= 0 && w.length > 1, name + ' lands'); if (!w.length) continue;
    const kick = b === 2, near = Math.min(...w.map(q => kick ? Math.min(Math.hypot(q.m.p.fr[0] - q.m.e.c[0], q.m.p.fr[2] - q.m.e.c[2])) : Math.min(...['wl', 'wr'].map(k => Math.min(d3(q.m.p[k], q.m.e.h), d3(q.m.p[k], q.m.e.c)))))); ok(near < lim, '  ' + (kick ? 'the foot' : 'the wrist') + ' is ' + cm(near) + ' from the middle of him then'); }
  const pic = async (b, hold, n, name) => { await G('P.stam=100;window.__landed=0;1'); await page.evaluate(() => window.__blind(false)); /* drawn all the way, so that the body is where it would be */ await down(b, true); await step(hold); await down(b, false); for (let i = 0; i < 40; i++) { const t = await J('CB.swing?CB.swing.t-CB.swing.wind:null'); if (t !== null && t > -.03) break; await step(1); } await snap(name); await step(60); };
  await pic(7, 4, 0, 'seen-straight'); await pic(7, 34, 0, 'seen-haymaker'); await pic(2, 4, 0, 'seen-kick'); await stage(1.15, 0, 1, 'first'); await step(40); await pic(7, 4, 0, 'own-eyes-straight'); await pic(7, 34, 0, 'own-eyes-haymaker');

  /* ---------- what it does to where he stands: a step back, never a slide ---------- */
  await stage(1.0, 0, 1, 'third');
  for (const [name, b, hold, lo, hi, open] of [['a straight', 7, 4, .03, .22, 1], ['a haymaker', 7, 34, .12, .55, 1], ['a kick', 2, 4, .15, .60, 1], ['a straight on his guard', 7, 4, .01, .12, 0], ['a haymaker on his guard', 7, 34, .03, .25, 0]]) { let at = null, a = []; for (let go = 0; go < 3 && at === null; go++) { /* the first press may only raise his fists, and a fist that finds nobody is no measure */ a = []; const m0 = await J('CB._miss||0'); await G('window.__loose=0;1'); await stage(1.0, 0, 1, 'third'); await step(30); await G(open ? '__foe.gu=false;__foe.stunT=3;1' : '__foe.stunT=0;__foe.blockT=0;1'); await G('P.stam=100;P.hp=100;window.__hit=window.__landed=0;1'); 
    await down(b, true); for (let i = 0; i < hold + 80; i++) { if (i === hold) await down(b, false); const q = (await step(1, `(()=>{const e=window.__foe,h=window.__landed;if(h)window.__loose=1;if(!h&&!${open})e.gu=true;return[h?1:0,e.x,e.z,e.y]})()`))[0]; if (q[0] && at === null) at = i; if (at !== null) a.push(q); } if (go < 2 && await J('CB._miss||0') !== m0) at = null; }
    const far = q => Math.hypot(q[1] - a[0][1], q[2] - a[0][2]), n = a.length ? Math.max(...a.map(far)) : 0, fast = a.slice(1).reduce((m, q, i) => Math.max(m, Math.hypot(q[1] - a[i][1], q[2] - a[i][2]) * 60), 0), up = a.length ? Math.max(...a.map(q => q[3] - a[0][3])) : 0;
    ok(a.length > 30 && n > lo && n < hi && fast < 1.9 && up < .3, name + ' sends him back ' + cm(n) + ', at ' + fast.toFixed(1) + ' m/s at most, lifted ' + cm(up)); }
  await G('window.__loose=0;1');

  /* ---------- the knife ---------- */
  await G('inv.dagger=1;hotbar[sel]="dagger";1');
  for (const [name, back, cam] of [['behind', 1, 'third'], ['front', 0, 'third'], ['behind', 1, 'first']]) { await stage(1.0, back, 0, cam); await G('CB.holster=false;1'); await step(6); await down(7, true); await step(4); await down(7, false); let a = [], shot = 0; for (let i = 0; i < 110; i++) { await page.evaluate(() => window.__blind(false)); const q = (await step(1, REC))[0]; await page.evaluate(() => window.__blind(true)); if (q.ex == null) { if (a.length) break; continue; } a.push(q); if (!shot && q.ex > .73) { shot = 1; await snap((cam === 'first' ? 'own-eyes-' : 'seen-') + 'knife-' + name); } }
    const who = (cam === 'first' ? 'through his own eyes, ' : '') + 'the knife from ' + (back ? 'behind' : 'the front'); ok(a.length > 20, who + ': RT close up begins it (' + a.length + ' frames)'); if (cam === 'first') { ok(await J('!HAND1214.failed') === true && await J('HH.blows16.err') === null, '  one real pair of arms'); continue; }
    for (const [j, W] of [.465, .7285, .992].entries()) { const near = a.filter(q => Math.abs(q.ex - W) < .06 && q.m.p && q.m.e), out = a.filter(q => q.ex > W - .19 && q.ex < W - .05 && q.m.p && q.m.e), g = q => Math.hypot(q.m.p.wr[0] - q.m.e.c[0], q.m.p.wr[2] - q.m.e.c[2]); if (!near.length) { ok(false, '  wound ' + (j + 1) + ' was not seen'); continue; } const n = Math.min(...near.map(g)), o = out.length ? Math.max(...out.map(g)) : 9; ok(n < .40 && o > n + .08, '  wound ' + (j + 1) + ': the hand is ' + cm(n) + ' from the middle of him, drawn back to ' + cm(o) + ' before'); }
    const L = a.slice(6, -12).filter(q => q.m.p && q.m.e && q.ex > .3), hand = back ? 'wl' : 'wl', far = Math.max(...L.map(q => Math.hypot(q.m.p[hand][0] - q.m.e.c[0], q.m.p[hand][2] - q.m.e.c[2]))); ok(far < .5, '  the other hand holds him (' + cm(far) + ' from the middle of him at most)'); await step(60); }

  ok(await J('HH.blows16.err') === null, 'no errors inside the blows: ' + await J('HH.blows16.err'));
  ok(errors.length === 0, 'no page errors ' + errors.slice(0, 2).join(' | ')); console.log(fails ? fails + ' failed' : 'all passed'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e.stack || e)); process.exit(1); });
