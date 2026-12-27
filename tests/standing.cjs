/* How people stand about (055zzzzzz3, HH.stand16), played on the virtual Xbox controller in the real world.
   Jessie: "I feel like their arms are always just, like, sticking up, and that looks weird."
   What it checks: arms hang by their weight, a hand that is not hanging really touches something, nothing jumps when somebody stops or
   changes how they stand, gestures reach what they are for (brow, mouth, hair, palms together), a neighbour waves once and not all day,
   and what it costs. Before and after stand side by side in qa/standing/.
   Run: node tests/standing.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '7'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'standing'); fs.mkdirSync(OUT, { recursive: true });
process.env.PRE_INIT = path.join(__dirname, 'step-clock.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 300); } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const live = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 40; i++) { if (await live() === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await live() === true, 'the game is running');
  const step = (n, code) => page.evaluate(([n, c]) => window.__step(n, 60, c), [n, code]), axis = (a, v) => page.evaluate(([a, v]) => window.__padAxis(a, v), [a, v]);
  /* every body that is drawn leaves its joints here: shoulders, elbows, hands, the head, how far this layer has its arms */
  await G(`(()=>{setHud(false);window.__shot=0;S.camera63='third';DR.level=0;window.__cam=null;const cf=cinematicFrame69;cinematicFrame69=function(){return window.__cam?window.__cam:cf.apply(this,arguments)};
    window.__b=new Map();HH.on('drawHumanMesh:after',function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o){if(!dn||!o||o.viewmodel63||o.armsOnly63||o.corpse63)return;const B=HU.bones,j=b=>[B[b*16+12],B[b*16+13],B[b*16+14]],s=Math.sin(yaw),c=Math.cos(yaw),
      L=b=>{const q=j(b),dx=q[0]-x,dz=q[2]-z;return[dx*c-dz*s,q[1]-y,dx*s+dz*c]},ax=(b,k)=>{const l=Math.hypot(B[b*16+k*4],B[b*16+k*4+1],B[b*16+k*4+2])||1;return[B[b*16+k*4]/l,B[b*16+k*4+1]/l,B[b*16+k*4+2]/l]},st=HH.stand16&&HH.stand16.ST.get(Number(dn.uid));
      window.__b.set(Number(dn.uid),{p:!!o.player63,S:[L(3),L(5)],E:[L(4),L(6)],H:[L(19),L(21)],F:[L(32),L(47)],hd:L(2),nk:L(13),pv:L(0),mvf,act:o.act&&o.act.uw>.05?o.act.u:null,fight:o.fight&&o.fight.st||null,talk:!!o.talk,pose:o.pose117||null,k:st?st.k:0,set:st?st.set:null,kind:st?st.kind.map(k=>HH.stand16.KIND[k]):null,at:performance.now()})},{id:'test/standing',owner:'claudeA',order:1});return 1})()`);
  await page.evaluate(() => { window.__hold(); window.__blind(true); }); await step(30);
  const out = (b, s) => { const u = [b.E[s][0] - b.S[s][0], b.E[s][1] - b.S[s][1], b.E[s][2] - b.S[s][2]]; return Math.atan2((s ? 1 : -1) * u[0], -u[1]) * 180 / Math.PI; }, d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const bodies = async () => new Map((await J('[...window.__b].filter(([,b])=>performance.now()-b.at<60)')) || []);
  const HZ = 60, me = () => J(`(()=>{const b=window.__b.get(Number(playerDNA().uid));return b||null})()`);

  /* the Story starts Mateo in the canoe, out at sea: find open, level, dry ground for the player and eight people in front of him */
  const spot = await J(`(()=>{let best=null;const sky=(x,y,z)=>{for(let k=1;k<9;k++)if(get(Math.floor(x),Math.floor(y)+k,Math.floor(z)))return false;return true};
    const at=[],FIRE=props.filter(w=>/fire|hearth|oven|well/.test(w.tid||'')).map(w=>[w.cx,w.cz]).concat(typeof DR118!=='undefined'?Object.values(DR118.circ).map(c=>[c.x,c.z]):[]),clear=(x,z)=>FIRE.every(f=>Math.hypot(f[0]-x,f[1]-z)>22);   /* people by a hearth sit, drum and clap: not there */
    for(let x=20;x<SX-20;x+=4)for(let z=20;z<SZ-20;z+=4)at.push([x,z,Math.min(...FIRE.map(f=>Math.hypot(f[0]-x,f[1]-z)))]);at.sort((a,b)=>a[2]-b[2]);   /* the whole island, places near the villages first */
    for(const [x,z] of at){const y=surfY(x,z);if(!(y>SEA+1.2)||!clear(x,z)||!sky(x,y,z))continue;
      for(let d=0;d<4;d++){const yaw=d*Math.PI/2,fx=-Math.sin(yaw),fz=-Math.cos(yaw);let lo=y,hi=y,ok=true;for(let u=0;u<=7.5&&ok;u+=1.5)for(let v=-2.4;v<=2.4;v+=1.2){const X=x+fx*u-fz*v,Z=z+fz*u+fx*v,h=surfY(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h);if(hi-lo>1.3||h<SEA+1.2||!sky(X,h,Z)||coll(X,h+.95,Z,.35,.8)){ok=false;break}}
        if(ok&&(!best||hi-lo<best.s))best={x,z,y,yaw,s:+(hi-lo).toFixed(2)}}if(best&&best.s<.45)return best}return best})()`);
  ok(spot && spot.x != null, 'open, level ground to stand on ' + JSON.stringify(spot)); await G(`(()=>{const b=${JSON.stringify(spot)};P.x=b.x;P.z=b.z;P.y=b.y+.05;P.vx=P.vy=P.vz=0;P.yaw=b.yaw;P.pitch=0;P.stam=100;tod=.42;return 1})()`); await step(90);

  /* ---------- 1. the player: stands, walks off, stops, stands ---------- */
  await axis(1, 0); await step(150); let a = await me(); console.log('    standing', JSON.stringify({ out: a && [out(a, 0).toFixed(1), out(a, 1).toFixed(1)], kind: a && a.kind, k: a && a.k }));
  ok(a && a.k > .95, 'the player standing still is this layer\'s'); if (a && a.kind && a.kind[0] === 'hang' && a.kind[1] === 'hang') ok(out(a, 0) < 17 && out(a, 1) < 17, 'arms hang: ' + out(a, 0).toFixed(1) + ' and ' + out(a, 1).toFixed(1) + ' degrees from the body');
  const rec = `(()=>{const b=window.__b.get(Number(playerDNA().uid));return b&&{H:b.H,S:b.S,E:b.E,k:b.k,m:b.mvf}})()`;
  await axis(1, -.8); const go = await step(70, rec); await axis(1, 0); const stop = await step(150, rec); let jumpAt = '', jump = 0, back = 0; const all = go.concat(stop).filter(Boolean);
  for (let i = 1; i < all.length; i++) for (const s of [0, 1]) { const d = d3(all[i].H[s], all[i - 1].H[s]); if (d > jump) { jump = d; jumpAt = i + (s ? ' right' : ' left') + ' ' + JSON.stringify([all[i - 1], all[i]].map(q => ({ h: q.H[s].map(v => +v.toFixed(3)), k: +q.k.toFixed(2), m: +q.m.toFixed(2) }))); } } { const L = stop.filter(Boolean); let hi = -9, lo = 9; for (const q of L.slice(0, 90)) { const f = -(q.H[1][2] - q.S[1][2]); hi = Math.max(hi, f); lo = Math.min(lo, f); } back = hi - lo; }
  ok(jump < .060, 'walking off and stopping, no hand jumps (most ' + (jump * 1000).toFixed(0) + ' mm in one picture, ' + jumpAt + ')'); ok(back > .02, 'the arm swings on after the body has stopped (' + (back * 100).toFixed(1) + ' cm) and settles'); const still = stop.filter(Boolean).slice(-25); ok(Math.max(...still.map(q => d3(q.H[0], still[0].H[0]))) < .02, 'and then rests');

  /* ---------- 2. everybody about: nobody's arms stick out ---------- */
  const survey = async (n, gap) => { const R = { seen: 0, hang: [], stick: 0, air: 0, names: new Set(), kinds: {} }; for (let i = 0; i < n; i++) { await step(gap); for (const [u, b] of await bodies()) { if (b.p || b.mvf > .1 || b.act || b.fight || b.talk) continue; R.seen++; R.names.add(u); for (const s of [0, 1]) { const o = out(b, s); if (!b.kind || b.kind[s] === 'hang' || b.k < .9) { R.hang.push(o); if (o > 20) { R.stick++; R.who = [u, s ? 'right' : 'left', o.toFixed(0), b.k.toFixed(2), b.set, b.kind && b.kind.join('+')].join(' '); } } else R.kinds[b.kind[s]] = (R.kinds[b.kind[s]] || 0) + 1; } } } return R; };
  /* bring the nearest eight into view and let them stand */
  await G(`(()=>{const f=[-Math.sin(P.yaw),-Math.cos(P.yaw)];let i=0;window.__row=[];for(const e of villagers().filter(e=>!e.dead&&!e.hidden&&e.v&&e.v.name!=='Lisuna'&&!e.v.sleeping&&(e.v.age??30)>=13).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z)).slice(0,8)){const k=i%4-1.5,r=4.4+Math.floor(i/4)*1.8,x=P.x+f[0]*r-f[1]*k*1.25,z=P.z+f[1]*r+f[0]*k*1.25;e.x=x;e.z=z;e.y=surfY(x,z)+.02;e.vx=e.vz=0;e.yaw=Math.atan2(-(P.x-x),-(P.z-z));e.at16=[x,z,e.y,e.yaw];window.__row.push(e);i++}
    /* out of the drum circle, out of each other's quarrels (neighbours who dislike each other come to blows when they stand this close), and kept to their places */
    HH.on('updateEnt:before',function(e){if(e&&window.__row&&window.__row.includes(e)){e.drum118=e.dance118=e.brawl=e._hh31Brawl=e._hhCombatPose=null;e.flee118=e.flee=e.watchFight=0;const p=e.at16;if(p){e.x=p[0];e.z=p[1];e.y=p[2];e.vx=e.vy=e.vz=0;e.yaw=p[3]}}},{id:'test/standing-row',owner:'claudeA',order:1});
    const ai=villagerAI;villagerAI=function(e,dt){if(window.__row&&window.__row.includes(e)){e.vx=e.vz=0;e.dirx=e.dirz=0;e.wantSp=0;e.working=false;e.v.cur='idle';e.v.chatT=0;return}return ai.apply(this,arguments)};return i})()`);
  await step(60); console.log('    row', JSON.stringify(await J(`window.__row.map(e=>{const b=window.__b.get(Number(e.v.dna.uid));return[e.v.name,e.v.age,e.v.cur,b&&b.act,b&&b.pose,b&&b.k,b&&b.kind&&b.kind.join('+'),!!e.drum118,+Math.hypot(e.x-P.x,e.z-P.z).toFixed(1)]})`))); const now = await survey(10, 45); await G('HH.stand16.on=false,1'); await step(40); const was = await survey(4, 45); await G('HH.stand16.on=true,1'); await step(60);
  const mean = l => l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0; console.log('    now', now.seen, 'looks at', now.names.size, 'people, mean opening', mean(now.hang).toFixed(1), JSON.stringify(now.kinds)); console.log('    before', was.seen, 'mean opening', mean(was.hang).toFixed(1));
  ok(now.names.size >= 5, now.names.size + ' people looked at while they stand'); ok(mean(now.hang) > 2 && mean(now.hang) < 15, 'a hanging arm opens ' + mean(now.hang).toFixed(1) + ' degrees (without this layer ' + mean(was.hang).toFixed(1) + ')'); ok(now.stick === 0, 'no arm sticks out by more than 20 degrees (' + now.stick + (now.who ? ': ' + now.who : '') + ')');

  /* ---------- 3. hands that rest on something, and gestures that reach ---------- */
  /* these people may sit down of their own accord, and then this layer rightly lets go of their arms: keep them on their feet */
  await G(`(()=>{const ids=new Set(window.__row.map(e=>Number(e.v.dna.uid)));HH.on('poseBones:prep',function(o,D,dn){if(o&&o.act&&(o.act.u==='sit'||window.__calm)&&dn&&ids.has(Number(dn.uid))){o.act.uw=0;o.act.u=null}return o},{id:'test/on-their-feet',owner:'claudeA',order:0});return 1})()`);
  const uid = await J('window.__row.slice(0,3).map(e=>Number(e.v.dna.uid))'), at = async (i, u) => (await bodies()).get(uid[i]);
  await G('window.__calm=1');   /* and nothing else to do with their hands meanwhile */
  for (const set of ['clasp', 'fold', 'behind']) { await G(`HH.stand16.set(${uid[0]},'${set}',.9)`); await step(75); let b = await at(0); for (let n = 0; n < 8 && b && (b.k < .9 || b.set !== set); n++) { await G(`HH.stand16.set(${uid[0]},'${set}',.9)`); await step(75); b = await at(0); }   /* he may sit down of his own accord: wait until he stands */
  await G('window.__calm=0');
    const gap = b ? d3(b.H[0], b.H[1]) : 9; ok(gap < (set === 'fold' ? .30 : .17), set + ': the hands are together (' + (gap * 100).toFixed(0) + ' cm from wrist to wrist' + (b ? ', ' + [b.set, b.act, b.kind && b.kind.join('+'), b.k].join(' ') : '') + ')'); if (b && set === 'behind') ok(b.H[0][2] > .04 && b.H[1][2] > .04, 'behind the back is behind the back'); if (b && set !== 'behind') ok(b.H[0][2] < -.04 && b.H[1][2] < -.04, set + ' is in front'); }
  const force = async (i, u, n) => { await G(`(()=>{const e=window.__row[${i}];e._force={u:'${u}',d:9};return 1})()`); await step(n || 110); const b = await at(i); await G(`(()=>{const e=window.__row[${i}];e._force=null;if(e._life){e._life.u=null;e._life.uw=0}return 1})()`); await step(70); return b; };
  const face = b => [b.hd[0], b.hd[1] + .06, b.hd[2] - .10];
  for (const [u, lim] of [['scratch', .24], ['cough', .20], ['facepalm', .20], ['tip', .24]]) { const b = await force(1, u, u === 'cough' ? 60 : 100); const g = b ? Math.min(d3(b.F[1], face(b)), d3(b.F[1], b.hd), d3(b.F[1], [b.hd[0] + .08, b.hd[1] + .10, b.hd[2]])) : 9; ok(b && b.act === u && g < lim, u + ': the hand is at the head (' + (g * 100).toFixed(0) + ' cm, ' + (b && [b.act, b.k.toFixed(2), b.kind && b.kind.join('+')].join(' ')) + ')'); if (b && b.kind[0] === 'hang') ok(out(b, 0) < 22, '  and the other arm goes on hanging (' + out(b, 0).toFixed(0) + ' degrees)'); }
  { const b = await force(2, 'pray', 130); ok(b && d3(b.F[0], b.F[1]) < .08, 'prayer: palm to palm (' + (b ? (d3(b.F[0], b.F[1]) * 100).toFixed(1) : '?') + ' cm between the middle fingers)'); }

  /* ---------- 4. talking: hands come up on some phrases and fall between them ---------- */
  await G(`HH.stand16.set(${uid[0]},'hang',.5)`); await G(`(()=>{const e=window.__row[0];window.__talk=e;const ai=villagerAI;villagerAI=function(q,dt){const r=ai.apply(this,arguments);if(q===window.__talk)q.v.chatT=performance.now()+4000;return r};return 1})()`); await G(`(()=>{const r=HH.stand16.ST.get(${uid[0]});r.next=0;return 1})()`);
  await G('window.__calm=1');   /* they speak and do not nod or listen meanwhile: a listener's hands rightly rest */
  const say = (await step(720, `(()=>{const b=window.__b.get(${uid[0]});return b&&{y:Math.max(b.H[0][1],b.H[1][1]),e:Math.min(b.E[0][1],b.E[1][1]),H:b.H,g:!!b.kind&&b.kind.some(k=>k!=='hang')}})()`)).filter(Boolean); const high = say.filter(q => q.g).length / say.length, over = say.filter(q => q.y > q.e + .02).length / say.length; let top = 0; for (let i = 1; i < say.length; i++) for (const s of [0, 1]) top = Math.max(top, d3(say[i].H[s], say[i - 1].H[s]) * HZ);
  ok(high > .08 && high < .85, 'someone talking uses a hand ' + (high * 100).toFixed(0) + '% of the time, not always (above the elbow ' + (over * 100).toFixed(0) + '%)'); ok(over < .5, 'and mostly keeps it below the elbow'); ok(top < 3.2, 'and no hand moves faster than ' + top.toFixed(1) + ' m/s'); await G('window.__calm=0;window.__talk=null,1');

  /* ---------- 5. pictures: before and after, the same people in the same place ---------- */
  const shots = [], cam = `(()=>{const f=[-Math.sin(P.yaw),-Math.cos(P.yaw)];window.__cam={x:P.x+f[0]*1.1,y:P.y+1.35,z:P.z+f[1]*1.1,yaw:P.yaw,pitch:-.10};return 1})()`; await G(cam); const shoot = async n => { await page.evaluate(() => { window.__blind(false); window.__step(4, 60); window.__blind(true); }); shots.push([n, (await page.screenshot({ type: 'jpeg', quality: 88 })).toString('base64')]); };
  await G('HH.stand16.on=false,1'); await step(50); await shoot('before'); await G('HH.stand16.on=true,1'); await step(80); await shoot('now'); const SETS = ['clasp', 'fold', 'hang', 'beltR', 'wrist', 'behind', 'sashR', 'hang']; await G(`(()=>{const S=${JSON.stringify(SETS)};window.__row.forEach((e,i)=>HH.stand16.set(Number(e.v.dna.uid),S[i%S.length],.9));return 1})()`); await step(90); await shoot('now, ways of standing');
  await G('window.__cam=null,1');

  /* ---------- 6. cost ---------- */
  const cost = await J(`(()=>{const e=window.__row[0],dn=e.v.dna,m=meshFor(dn,30,'everyday'),b=new Float32Array(16);b[0]=b[5]=b[10]=b[15]=1;const run=on=>{HH.stand16.on=on;let best=9;for(let r=0;r<6;r++){const a=window.__real();for(let i=0;i<300;i++)poseBones(b,m.D,dn,0,0,i*.016,{});best=Math.min(best,(window.__real()-a)/300)}return best};const off=run(false),on=run(true);HH.stand16.on=true;return {on:+on.toFixed(4),off:+off.toFixed(4)}})()`);
  console.log('    pose cost', JSON.stringify(cost)); ok(cost.on < cost.off + .06, 'one standing person costs ' + cost.on + ' ms to pose (was ' + cost.off + ')');
  const st = await J('({err:HH.stand16.err,stats:HH.stand16.stats,stride:HH.stride16&&HH.stride16.err})'); console.log('   ', JSON.stringify(st)); ok(!st.err && !st.stride, 'no errors inside');
  const found = errors.slice(); for (const [n, b] of shots) fs.writeFileSync(path.join(OUT, n.replace(/[^a-z]+/g, '-') + '.jpg'), Buffer.from(b, 'base64'));
  ok(!found.length, 'no page errors ' + found.slice(0, 3).join(' | ')); console.log(fails ? fails + ' failed' : 'all passed'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
