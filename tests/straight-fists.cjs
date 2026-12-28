/* Straight fists, of their time (work sheet 50). Jessie, 28 Dec 2026: "Fix the punching, my punches tend to be crooked lol so improve my performance lol
   while keeping in mind they didn't have the fighting techniques of today". Thrown on the virtual Xbox controller (RT tapped: a straight; again: the other
   hand; RT held: a haymaker), seen from outside on a man and on a shorter woman, and measured at the frame the harm is done:
   - the fist goes at the face: the angle between the arm (shoulder to wrist) and the line from the shoulder to the face, and how far the wrist is from it;
   - the elbow is under the arm on a straight, not out to the side: its angle from straight down (0) to straight out (90);
   - the wrist holds the fist in line with the forearm;
   - the stance is a body standing up, not a boxer's crouch with the fists at the chin.
   Pictures: qa/straight-fists/. Run: node tests/straight-fists.cjs   (BEFORE=1 only measures and does not fail) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'straight-fists'); fs.mkdirSync(OUT, { recursive: true });
process.env.PRE_INIT = path.join(__dirname, 'step-clock.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 1500000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 300); } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  const BEFORE = !!process.env.BEFORE; let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : BEFORE ? 'note ' : 'FAIL ') + m); if (!c && !BEFORE) fails++; };
  const live = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 40; i++) { if (await live() === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await live() === true, 'the game is running');
  await page.addStyleTag({ content: 'body > *:not(canvas) , body > *:not(canvas) *{visibility:hidden!important}' });
  const step = (n, code) => page.evaluate(([n, c]) => window.__step(n, 60, c), [n, code]), down = (b, on) => page.evaluate(([b, on]) => window.__padDown(b, on), [b, on]);
  await page.evaluate(() => { window.__hold(); window.__blind(true); });
  /* level ground for two; on each drawn body: shoulders, elbows, wrists, the hand's own axis, the face and the pelvis */
  const spot = await J(`(()=>{let b=null;for(const tol of [.12,.25,.4])for(let r=2;r<260&&!b;r+=3)for(let q=0;q<40&&!b;q++){const x=P.x+Math.cos(q*.157)*r,z=P.z+Math.sin(q*.157)*r;if(x<12||z<12||x>SX-12||z>SZ-12)continue;const g=surfY(x,z);if(!(g>SEA+1.2))continue;let k=1;for(let a=-3;a<=3&&k;a++)for(let c=-4;c<=3&&k;c++){const h=surfY(x+a,z+c);if(!(Math.abs(h-g)<tol)||coll(x+a,g+.12,z+c,.35,1.6))k=0}if(k)b=[x,g,z]}window.__sp=b;
    const cf=cinematicFrame69;cinematicFrame69=function(){return window.__cam?window.__cam():cf.apply(this,arguments)};window.__m={};
    HH.on('drawHumanMesh:after',function(dn,a,b,c,x,y,z,yaw,an,mv,t,o){if(!o||o.viewmodel63||o.armsOnly63)return;const e=AN119.who.get(o)||o.who119,k=o.player63?'p':e&&e===window.__foe?'e':0;if(!k)return;const B=HU.bones,q=b=>[B[b*16+12],B[b*16+13],B[b*16+14]],ax=(b,c)=>[B[b*16+c*4],B[b*16+c*4+1],B[b*16+c*4+2]],h=2*16,
      face=[B[h+12]+B[h+4]*.07-B[h+8]*.10,B[h+13]+B[h+5]*.07-B[h+9]*.10,B[h+14]+B[h+6]*.07-B[h+10]*.10];window.__m[k]={st:o.fight&&o.fight.st,face,roll:B[1]/Math.hypot(B[0],B[1],B[2]),ch:q(1),al:q(22),ar:q(24),pel:q(0),head:q(2),sr:q(5),er:q(6),wr:q(21),hr:ax(21,1),sl:q(3),el:q(4),wl:q(19),hl:ax(19,1),up:ax(1,1)}},{id:'test/straight-fists',owner:'claudeA',order:900002});
    HH.on('combatTick:before',function(){const p=window.__pin,e=window.__foe;if(e&&e._hh31Brawl){e._hh31Brawl.evade=1e9}if(p&&e&&!e.dead&&!CB.ex&&(!CB.swing||!window.__landed)){e.x=p[0];e.y=p[1];e.z=p[2];e.yaw=p[3];e.vx=e.vy=e.vz=0;if(!CB.swing){P.x=__sp[0];P.z=__sp[2]}}},{id:'test/straight-fists-pin',owner:'claudeA',order:1});
    const ai=cbAI;cbAI=function(e){return e===window.__foe&&window.__pin?true:ai.apply(this,arguments)};const cs=cbResolve;cbResolve=function(s){window.__hit=window.__landed=1;return cs.apply(this,arguments)};return b})()`);
  ok(Array.isArray(spot), 'level ground for two');
  /* who takes it: a grown man, or a woman, facing you */
  const stage0 = (d, g) => G(`(()=>{if(window.__foe&&__foe.brawl)cbEndBrawl(__foe);CB.ex=null;CB.swing=null;CB.lock=null;const w=window.__sp;for(const q of ents)if(q.type==='villager'&&Math.hypot(q.x-w[0],q.z-w[2])<9)q.x+=30;
    const e=window.__foe=ents.filter(e=>e.type==='villager'&&!e.dead&&!e.hidden&&e._dyT===undefined&&e.v&&e.v.age>${g === 'f' ? 16 : 20}&&e.v.age<${g === 'f' ? 70 : 55}&&(e.v.sex==='f')===${g === 'f'}&&!e.cop&&!e.used16&&!e.noFight16).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(!e)return null;S.camera63='third';tod=.42;P.x=w[0];P.y=w[1]+.02;P.z=w[2];P.vx=P.vy=P.vz=0;P.yaw=0;P.pitch=-.08;P.hp=100;P.stam=100;
    e.x=w[0];e.y=w[1]+.02;e.z=w[2]-${d};e.yaw=Math.PI;e.v.sleeping=false;window.__pin=[e.x,e.y,e.z,e.yaw];CB.holster=true;cbBrawl(e,'player');if(!e.brawl){e.noFight16=1;return 'retry'}e.brawl.hp=e.brawl.hpMax=9999;CB.lock=e;
    window.__cam=window.__side?()=>({x:P.x+2.6,y:P.y+1.2,z:P.z-.5,yaw:Math.PI/2,pitch:-.1}):()=>({x:P.x-.9,y:P.y+1.55,z:P.z+2.4,yaw:-.33,pitch:-.12});return [e.v.name,e.v.sex,e.v.age|0]})()`);
  /* somebody who will not fight (a story person, one who runs) is passed over for the next nearest */
  const stage = async (d, g) => { for (let i = 0; i < 6; i++) { const r = await stage0(d, g); if (r !== 'retry') return r; } return null; };
  const snap = async name => { await page.setViewportSize({ width: 1280, height: 720 }); await page.evaluate(() => { window.__blind(false); window.__fix111.ev('DR.level=0;DR.scale=1;perfApply();window.dispatchEvent(new Event("resize"))'); window.__step(1, 60); window.__blind(true); }); fs.writeFileSync(path.join(OUT, name + '.jpg'), await page.screenshot({ type: 'jpeg', quality: 84 })); await page.setViewportSize({ width: 320, height: 180 }); };
  const REC = `(()=>{const s=CB.swing,hit=window.__hit;window.__hit=0;return{m:JSON.parse(JSON.stringify(window.__m)),t:s?s.t-s.wind:null,k:s&&s.kind,side:s&&s.side,straight:!!(s&&s.straight),heavy:!!(s&&s.heavy),hit,py:P.y}})()`;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const deg = r => r * 180 / Math.PI, cm = x => (x * 100).toFixed(0) + ' cm';
  /* the arm that struck, at a frame: aim, elbow and wrist */
  function arm(q, side) { const p = q.m.p, e = q.m.e; if (!p || !e) return null; const r = side > 0, S = r ? p.sr : p.sl, E = r ? p.er : p.el, W = r ? p.wr : p.wl, H = r ? p.hr : p.hl;
    const a = nrm(sub(W, S)), t = nrm(sub(e.face, S)), aim = deg(Math.acos(Math.max(-1, Math.min(1, dot(a, t)))));
    const off = sub(E, S), along = dot(off, a), o = sub(off, [a[0] * along, a[1] * along, a[2] * along]), lat = nrm(crs(a, [0, 1, 0])), upP = nrm(sub([0, 1, 0], [a[0] * a[1], a[1] * a[1], a[2] * a[1]]));
    const out = dot(o, lat) * (r ? 1 : -1), dn = -dot(o, upP), elbow = deg(Math.atan2(out, dn)), fore = nrm(sub(W, E)), hand = nrm([-H[0], -H[1], -H[2]]), wrist = deg(Math.acos(Math.max(-1, Math.min(1, dot(fore, hand)))));
    return { aim, toFace: len(sub(W, e.face)), elbow, bend: len(o), wrist, wristY: W[1] - e.face[1] }; }
  const blow = async (b, hold, twice) => { await G('P.stam=100;P.hp=100;window.__hit=window.__landed=0;if(window.__foe){__foe.stunT=1.2;__foe.gu=false}1');   /* held still for the blow being measured: whether they get out of the way is the fight's business, not this test's */ await down(b, true); let a = []; for (let i = 0; i < hold + 44 + (twice ? 30 : 0); i++) { if (i === hold) await down(b, false); if (twice && i === hold + 16) { await G('window.__landed=0;1'); await down(b, true); } if (twice && i === hold * 2 + 16) await down(b, false); await page.evaluate(() => window.__blind(false)); const q = await step(1, REC); await page.evaluate(() => window.__blind(true)); a.push(q[0]); if (a.length > 6 && a.filter(q => q.hit).length >= (twice ? 2 : 1) && !q[0].k) break; } await step(50); return a; };
  await page.evaluate(() => window.__fix111.ev('DR.level=2;perfApply()'));
  await page.setViewportSize({ width: 320, height: 180 });
  const R = {};
  for (const g of ['m', 'f']) {
    const who = await stage(1.2, g); console.log('    takes it:', JSON.stringify(who)); if (!who) { ok(false, 'somebody to take it (' + g + ')'); continue; } await step(50);
    /* the stance, before anything is thrown */
    const s0 = await step(1, REC), m = s0[0].m.p; if (m) { const chin = m.head[1] + .02, hands = Math.max(m.wr[1], m.wl[1]); R[g + 'stance'] = { pelvis: m.pel[1] - s0[0].py, handsBelowChin: chin - hands }; console.log('    stance: pelvis ' + cm(m.pel[1] - s0[0].py) + ' up, the higher fist ' + cm(chin - hands) + ' below the chin'); }
    if (g === 'm') { await page.evaluate(() => { window.__fix111.ev('window.__side=0;1'); }); await snap('stand-ready'); }
    /* two seconds in the guard, facing you: does the body bob and roll its hips (a boxer's bounce, and with the hips a dance) */
    { const fr = []; await step(45); for (let k = 0; k < 40; k++) { const q = await step(3, REC); if (q[0].m.e) fr.push(q[0].m.e); } console.log('    pelvis heights, cm: ' + fr.map(e => Math.round(e.pel[1] * 100) % 1000).join(' ')); if (fr.length > 20) { const r = fr.map(e => Math.asin(Math.max(-1, Math.min(1, e.roll))) * 180 / Math.PI), y = fr.map(e => e.pel[1]);
      const rr = Math.max(...r) - Math.min(...r); let tr = 0; for (let k = 1; k < y.length; k++) tr += Math.abs(y[k] - y[k - 1]); const yy = (tr - Math.abs(y[y.length - 1] - y[0])) / 2;   /* up and down again, not a single settling */ R[g + 'guard'] = { roll: rr, bob: yy }; console.log(`    ${g} guard: hips roll through ${rr.toFixed(1)} degrees, the pelvis bobs ${cm(yy)}`);
      ok(rr < 3, `${g === 'f' ? 'a woman' : 'a man'} in the guard keeps the hips level: they roll through ${rr.toFixed(1)} degrees`); ok(yy < .06, `  and does not bob on the knees: ${cm(yy)} of up and down in two seconds (the old bounce was about 20; one dip of a step is 3)`); } }
    for (const [name, b, hold] of [['straight', 7, 4], ['other hand', 7, 4], ['haymaker', 7, 34]]) { let a = [], i = -1; for (let go = 0; go < 3 && i < 0; go++) { if (go) { await stage(1.2, g); await step(40); } a = await blow(b, hold, name === 'other hand'); i = name === 'other hand' ? a.map(q => !!q.hit).lastIndexOf(true) : a.findIndex(q => q.hit); if (name === 'other hand' && a.filter(q => q.hit).length < 2) i = -1; }
      if (i < 0) { ok(false, `${g === 'f' ? 'on a woman' : 'on a man'}: the ${name} lands`); continue; }
      const side = a[i].side || 1, w = a.slice(Math.max(0, i - 1), i + 3).map(q => arm(q, side)).filter(Boolean); if (!w.length) continue;
      const best = w.sort((x, y) => x.toFace - y.toFace)[0]; R[g + name] = best;
      console.log(`    ${g} ${name} (${side > 0 ? 'right' : 'left'}): aim ${best.aim.toFixed(0)} deg, wrist ${cm(best.toFace)} from the face (${cm(best.wristY)} above it), elbow ${best.elbow.toFixed(0)} deg from down (${cm(best.bend)} off the line), wrist bent ${best.wrist.toFixed(0)} deg`);
      if (name !== 'haymaker') { ok(best.aim < 12, `${g === 'f' ? 'on a woman' : 'on a man'}, the ${name} goes at the face: ${best.aim.toFixed(0)} degrees off the line to it`); ok(best.toFace < .22, `  the wrist is ${cm(best.toFace)} from the face when it lands`); ok(best.elbow < 55, `  the elbow is under the arm, not out to the side: ${best.elbow.toFixed(0)} degrees from straight down`); }
      else ok(best.toFace < .30, `${g === 'f' ? 'on a woman' : 'on a man'}, the haymaker arrives at the head: the wrist ${cm(best.toFace)} from the face`);
      ok(best.wrist < 25, `  the fist is in line with the forearm: bent ${best.wrist.toFixed(0)} degrees`);
      if ((g === 'm' && name !== 'other hand') || name === 'straight') { await page.evaluate(() => { window.__fix111.ev('window.__side=1;1'); }); await stage(1.2, g); await step(40);
        await G('P.stam=100;window.__landed=0;1'); await page.evaluate(() => window.__blind(false)); await down(b, true); await step(hold); await down(b, false); for (let k = 0; k < 40; k++) { const t = await J('CB.swing?CB.swing.t-CB.swing.wind:null'); if (t !== null && t > -.03) break; await step(1); } await snap(`${g === 'f' ? 'woman' : 'man'}-${name.replace(' ', '-')}`); await step(60); await page.evaluate(() => { window.__fix111.ev('window.__side=0;1'); }); } }
  }
  ok(await J('HH.blows16.err') === null, 'no errors inside the blows: ' + await J('HH.blows16.err'));
  /* the step back after a haymaker, seen from the side: fourteen moments a twentieth of a second apart */
  const film = [];
  for (const g of ['m', 'f']) { await page.evaluate(() => { window.__fix111.ev('window.__side=1;1'); }); const who = await stage(1.2, g); if (!who) continue; await step(40); await G('P.stam=100;window.__landed=0;__foe.stunT=3;__foe.gu=false;1');
    await page.setViewportSize({ width: 1280, height: 720 }); await page.evaluate(() => { window.__blind(false); window.__fix111.ev('DR.level=0;DR.scale=1;perfApply();window.dispatchEvent(new Event("resize"))'); });
    await down(7, true); for (let k = 0; k < 40; k++) { const t = await J('CB.swing?CB.swing.t-CB.swing.wind:null'); if (k === 10) await down(7, false); if (t !== null && t > -.03) break; await step(1); } await down(7, false);   /* the blow goes off as the trigger goes down: film it from the contact */
    const row = [], hips = [], feet = []; for (let k = 0; k < 14; k++) { row.push((await page.screenshot({ type: 'jpeg', quality: 80, timeout: 90000, clip: { x: 300, y: 50, width: 680, height: 640 } })).toString('base64')); const q = await step(3, REC); const e = q[0].m.e; if (e) hips.push(e); const p = q[0].m.p; if (p) feet.push([p.st, e && e.st, Math.round((p.al[1] - q[0].py) * 100), Math.round((p.ar[1] - q[0].py) * 100), e ? Math.round(Math.hypot(e.pel[0] - (e.al[0] + e.ar[0]) / 2, e.pel[2] - (e.al[2] + e.ar[2]) / 2) * 100) : '-', e ? Math.round((e.pel[1] - q[0].py) * 100) : '-', (await J('HH.blows16.foot.map(v=>+v.toFixed(2)).join(",")+";"+(Math.hypot(P.vx||0,P.vz||0)).toFixed(2)+";"+(CB.swing?CB.swing.kind||1:0)'))]); }
    console.log('    ' + g + ' film (your state / theirs / your ankles up cm / their hips from over their feet cm / their pelvis up cm), feet steps ' + await J('HH.blows16.stats.steps') + ', struck feet ' + await J('HH.blows16.stats.feet') + ': ' + feet.map(f => f.join('/')).join('  '));
    film.push([(g === 'f' ? 'a woman' : 'a man') + ' takes a haymaker and steps back', row]); await page.evaluate(() => { window.__blind(true); window.__fix111.ev('DR.level=2;perfApply();window.__side=0;1'); }); await page.setViewportSize({ width: 320, height: 180 });
    if (hips.length > 8) { const r = hips.map(e => Math.asin(Math.max(-1, Math.min(1, e.roll))) * 180 / Math.PI), rr = Math.max(...r) - Math.min(...r); const lead = Math.max(...hips.map(e => { const fx = (e.al[0] + e.ar[0]) / 2, fz = (e.al[2] + e.ar[2]) / 2, px = e.pel[0] - fx, pz = e.pel[2] - fz, cx = e.ch[0] - e.pel[0], cz = e.ch[2] - e.pel[2]; return Math.hypot(px, pz) - 0 * Math.hypot(cx, cz); }));
      R[g + 'back'] = { roll: rr, hipsOverFeet: lead }; if (g === 'm') ok(lead < .2, 'a man knocked back keeps his feet under him: the pelvis at most ' + cm(lead) + ' from over them'); console.log(`    ${g} stepping back: hips roll through ${rr.toFixed(1)} degrees; the pelvis is at most ${cm(lead)} from over the feet`); } }
  if (film.length) { const n = 7, w = 340, h = 320; film.splice(0, film.length, ...film.flatMap(([t, c]) => [[t, c.slice(0, 7)], ['', c.slice(7)]])); await page.goto('about:blank'); await page.setViewportSize({ width: n * w, height: (h + 20) * film.length });
    await page.setContent('<style>body{margin:0;background:#111;color:#eee;font:14px sans-serif}div{display:flex}img{width:' + w + 'px;height:' + h + 'px}</style>' + film.map(([n, c]) => '<div style="height:20px;padding-left:4px">' + n + '</div><div>' + c.map(b => '<img src="data:image/jpeg;base64,' + b + '">').join('') + '</div>').join('')); await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUT, BEFORE ? 'step-back-before.jpg' : 'step-back.jpg'), type: 'jpeg', quality: 86 }); }
  fs.writeFileSync(path.join(OUT, BEFORE ? 'measured-before.json' : 'measured.json'), JSON.stringify(R, null, 1));
  ok(errors.length === 0, 'no page errors ' + errors.slice(0, 2).join(' | ')); console.log(fails ? fails + ' failed' : 'all passed'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
});
