/* Walking and running (055zzzzzz1, 055zzzzzz2) on the virtual Xbox controller, in the real world and at an even 60 frames a
   second (tests/step-clock.js): feet that stay where they land, a stride that fits the ground covered, starts and stops,
   steps heard on the drawn footfall, sprinting whatever the body is like, other people walking the same way (a woman in a long
   dress, an old man, a child, and one of Lisuna's people with a model of her own), people far off, and what it costs.
   Run: node tests/stride.cjs [player|people] ...    Sheets go to qa/stride/. SEED picks the island. */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE || '1'; process.env.SEED = process.env.SEED || '905357006';
const PARTS = process.argv.slice(2).filter(a => /^(player|people)$/.test(a)), want = p => !PARTS.length || PARTS.includes(p); process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'stride'); fs.mkdirSync(OUT, { recursive: true });
process.env.PRE_INIT = path.join(__dirname, 'step-clock.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 1500000);
const CAST = JSON.parse(fs.readFileSync(path.join(__dirname, '../game/story/cast.json'))).people, ASHA = CAST.find(p => p.id === 'orig.asha-wren');
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const T0 = Date.now(), G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const live = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 40; i++) { if (await live() === true && i > 1) break; await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(2500); }
  ok(await live() === true, 'the game is running');
  /* played as Lisuna, by day, with nothing written over the picture */
  await page.addStyleTag({ content: 'body > *:not(canvas) , body > *:not(canvas) *{visibility:hidden!important}' });
  await G(`(()=>{window.__was={dna:FAM.dna,age:FAM.age,me:FAM.me};FAM.dna=castDNA112('orig.lisuna','f');FAM.age=18;FAM.me='Lisuna';window.__shot=0;S.camera63='third';tod=.42;
    /* a long, level run of open ground: a stand-in body really walks it (rocks, trunks, blocks and banks stop it) */
    const e={},hw=P.hw,h=P.h,go=(x,z,yaw,len)=>{const fx=-Math.sin(yaw),fz=-Math.cos(yaw);Object.assign(e,{x,z,y:surfY(x,z)+.02,vx:0,vy:0,vz:0,onGround:true,w:hw,h});let s=0,lo=e.y,hi=e.y,p=e.y;for(let k=0;k<len;k+=.2){const x0=e.x,z0=e.z;e.vy=-2;moveBody(e,fx*.2,-.06,fz*.2,hw,h);if((e.x-x0)*fx+(e.z-z0)*fz<.19||e.y<SEA+.9)return null;s+=Math.abs(e.y-p);p=e.y;lo=Math.min(lo,p);hi=Math.max(hi,p);if(hi-lo>1.1||get(Math.floor(e.x),Math.floor(e.y)+1,Math.floor(e.z)))return null}return{s,x:e.x,z:e.z}};
    const best=[],H=surfY,bx=P.x,bz=P.z,at=[];for(let x=10;x<SX-10;x+=4)for(let z=10;z<SZ-10;z+=4)if(H(x,z)>SEA+1)at.push([x,z,Math.hypot(x-bx,z-bz)]);at.sort((a,b)=>a[2]-b[2]);
    for(const[x,z]of at){if(best.filter(b=>b.s<.5).length>7)break;for(let d=0;d<8;d++){const yaw=d*.7854,fx=-Math.sin(yaw),fz=-Math.cos(yaw),y=H(x,z);let ok=1;for(const k of[8,16,24,38])if(!(Math.abs(H(x+fx*k,z+fz*k)-y)<1.1))ok=0;if(!ok||!go(x,z,yaw,3))continue;const q=go(x,z,yaw,38);if(q){best.push({s:q.s,x,z,yaw,y0:y});break}}}
    window.__cands=best.sort((a,b)=>a.s-b.s).slice(0,12);return 1})()`);
  /* the drawn bones of the player and of the walkers, every frame; and every step that is heard */
  await G(`(()=>{window.__B={};window.__steps=0;const s0=sfx.step;sfx.step=function(){window.__steps++;return s0.apply(this,arguments)};
    HH.on('drawHumanMesh:after',function(dn,age,ok,eff,x,y,z,yaw,anim,mvf,t,o){if(!o||o.viewmodel63||o.armsOnly63)return;const id=o.player63?'me':o.stride16test;if(!id)return;
      const B=HU.bones,j=b=>[B[b*16+12],B[b*16+13],B[b*16+14]];window.__B[id]={x,y,z,yaw,mvf,la:j(22),lt:j(23),ra:j(24),rt:j(25),h:j(0),lh:j(19),rh:j(21)}},{id:'drawHumanMesh@stride-test',owner:'claude1',order:900001});return 1})()`);
  const recOf = (id, uid) => `(()=>{const F=HH.stride16.of(${uid}),m=window.__B[${JSON.stringify(id)}];return m&&{x:m.x,z:m.z,y:m.y,m,st:F&&[F.L.mode,F.Q.mode,F.L.g,F.Q.g,F.beta,F.near],hs:window.__steps,v:Math.hypot(P.vx||0,P.vz||0)}})()`, rec = recOf('me', 'playerDNA().uid');
  const step = (n, code) => page.evaluate(([n, c]) => { const r = window.__step(n, 60, c); return r; }, [n, code]);
  const axis = (a, v) => page.evaluate(([a, v]) => window.__padAxis(a, v), [a, v]);
  const hold = (b, on) => page.evaluate(([b, on]) => window.__padDown(b, on), [b, on]);
  await page.evaluate(() => { window.__hold(); window.__blind(true); });
  await step(20); for (let i = 0; i < 40 && await J('LISUNA_BODY.ready') !== true; i++) { await page.evaluate(() => window.__free()); await page.waitForTimeout(500); await page.evaluate(() => window.__hold()); }
  const W0 = page.viewportSize(), side = Math.min(W0.height - 20, 640), clip = { x: (W0.width - side * .7) / 2, y: (W0.height - side) / 2, width: Math.round(side * .7), height: side };
  const shots = [], shoot = async (name, n, each) => { const cells = []; for (let i = 0; i < n; i++) { await page.evaluate(e => { if (e > 2) window.__step(e - 2, 60); window.__blind(false); window.__fix111.ev('DR.level=0'); window.__step(Math.min(2, e), 60); }, each); cells.push((await page.screenshot({ type: 'jpeg', quality: 82, clip })).toString('base64')); await page.evaluate(() => window.__blind(true)); } shots.push([name, cells]); };
  const real = async (n, code) => { let all = []; for (let i = 0; i < n; i += 30) all = all.concat(await step(Math.min(30, n - i), code)); return all.filter(Boolean); };
  /* how far a foot that is down moves over the ground (the ball of it, from just after it is flat to when the heel is high), how the hips travel, and
     whether the feet are ever under the ground or both in the air */
  const judge = l => { let slip = 0, worst = 0, n = 0, falls = 0, first = -1, last = -1, late = 0, heard = 0, lost = ''; for (let i = 1; i < l.length; i++) for (const s of [0, 1]) { const a = l[i - 1], b = l[i]; if (a.st && b.st) {
        if (a.st[s] !== 0 && b.st[s] === 0) { falls++; if (first < 0) first = i; last = i; let near = 99; for (let q = Math.max(1, i - 4); q <= Math.min(l.length - 1, i + 4); q++) if (l[q].hs > l[q - 1].hs) near = Math.min(near, Math.abs(q - i)); if (i > 4 && i < l.length - 5) { heard++; if (near > late) { late = near; lost = JSON.stringify({ i, s, y: l.slice(i - 4, i + 5).map(q => +q.y.toFixed(2)), hs: l.slice(i - 4, i + 5).map(q => q.hs - l[0].hs), v: l.slice(i - 4, i + 5).map(q => +q.v.toFixed(1)) }); } } }
        if (a.st[s] === 0 && b.st[s] === 0 && b.st[2 + s] > .06 && b.st[2 + s] < b.st[4] * .8) { const k = s ? 'rt' : 'lt', d = Math.hypot(b.m[k][0] - a.m[k][0], b.m[k][2] - a.m[k][2]); slip += d; worst = Math.max(worst, d); n++; } } }
    const at = (i, j) => Math.hypot(l[j].x - l[i].x, l[j].z - l[i].z), d = at(0, l.length - 1), hip = l.map(q => q.m.h[1] - q.y); return { frames: l.length, dist: +d.toFixed(2), speed: +(d / (l.length - 1) * 60).toFixed(2), falls, stride: falls > 2 ? +(at(first, last) / (falls - 1) * 2).toFixed(2) : 0, slipMean: +(slip / Math.max(1, n) * 1000).toFixed(2), slipWorst: +(worst * 1000).toFixed(1), n, hipRange: +((Math.max(...hip) - Math.min(...hip)) * 1000).toFixed(0), late, heard, lost: late > 2 ? lost : undefined }; };
  const back = () => G(`(()=>{const b=window.__flat;P.x=b.x;P.z=b.z;P.y=b.y0+.05;P.vx=P.vz=P.vy=0;P.yaw=b.yaw;P.stam=100;tod=.42;return 1})()`);
  /* the camera beside a body, for looking at the legs */
  await G(`(()=>{window.__side=null;const old=cinematicFrame69;cinematicFrame69=function(){const id=window.__side,m=id&&window.__B[id];if(!m)return old.apply(this,arguments);const me=id==='me',X=me?P.x:m.x,Y=me?P.y:m.y,Z=me?P.z:m.z,yaw=me?(BR119.bodyYaw!=null?BR119.bodyYaw:P.yaw):m.yaw,a=yaw+(window.__quarter||0),rx=Math.cos(a),rz=-Math.sin(a),d=window.__far||2.1,h=window.__high||.66;
    return{x:X+rx*d,y:Y+h,z:Z+rz*d,yaw:Math.atan2(rx,rz),pitch:-.03}};return 1})()`);
  const run = async on => { if (on) { await hold(10, true); await step(4); await hold(10, false); } };

  /* the ground the test uses is the first of those places that the player really runs over, at a sprint, without being held up */
  for (let i = 0; i < 12; i++) { if (!await G(`window.__flat=window.__cands[${i}]||null,!!window.__flat`)) break; await back(); await axis(1, 0); await step(10); await axis(1, -1); await run(1); const l = await step(130, '[P.x,P.z]'), a = l[0], z = l[l.length - 1], far = Math.hypot(z[0] - a[0], z[1] - a[1]); await axis(1, 0); await step(20); if (far > 13) break; console.log('     not here: only ' + far.toFixed(1) + ' m', JSON.stringify(await J('window.__flat'))); }
  console.log('    ground', JSON.stringify(await J('window.__flat')));

  if (want('player')) {
    const res = {};
    for (const [name, v, warm, n, sprint] of [['walk', -.7, 50, 150, 0], ['jog', -1, 50, 90, 0], ['sprint', -1, 60, 75, 1]]) {
      await back(); await axis(1, 0); await step(20); await axis(1, v); await run(sprint); await real(warm, rec); const l = await real(n, rec); res[name] = judge(l); console.log('    ' + name, JSON.stringify(res[name]));
      await axis(1, 0); const end = await real(sprint ? 110 : 70, rec), last = end.slice(-12), still = Math.max(...last.map(q => Math.max(Math.hypot(q.m.lt[0] - last[0].m.lt[0], q.m.lt[2] - last[0].m.lt[2]), Math.hypot(q.m.rt[0] - last[0].m.rt[0], q.m.rt[2] - last[0].m.rt[2])))); res[name].still = +(still * 1000).toFixed(1);
      const gap = Math.hypot(last[0].m.la[0] - last[0].m.ra[0], last[0].m.la[2] - last[0].m.ra[2]); res[name].stance = +gap.toFixed(2);
    }
    ok(res.walk.speed > .5 && res.walk.speed < 3.6, 'walks at ' + res.walk.speed + ' m/s, stride ' + res.walk.stride + ' m');
    ok(res.jog.speed > 3.4 && res.jog.speed < 4.8, 'jogs at ' + res.jog.speed + ' m/s, stride ' + res.jog.stride + ' m');
    ok(res.sprint.speed > 7.5, 'sprints at ' + res.sprint.speed + ' m/s, stride ' + res.sprint.stride + ' m');
    ok(res.walk.stride < res.jog.stride && res.jog.stride < res.sprint.stride, 'the stride gets longer with the speed');
    for (const k of ['walk', 'jog', 'sprint']) { ok(res[k].slipMean < (k === 'sprint' ? 9 : 6), k + ': a planted foot stays put (' + res[k].slipMean + ' mm a frame on average, worst ' + res[k].slipWorst + ')'); ok(res[k].falls >= 3, k + ': ' + res[k].falls + ' footfalls, the hips rise and fall ' + res[k].hipRange + ' mm');
      ok(res[k].heard > 0 && res[k].late <= 2, k + ': every step is heard as the foot comes down (' + res[k].heard + ' steps, at most ' + res[k].late + ' frames apart' + (res[k].late > 2 ? ' ' + res[k].lost : '') + ')'); ok(res[k].still < 6 && res[k].stance < .42, k + ': comes to rest with the feet under the body (' + res[k].stance + ' m apart, still moving ' + res[k].still + ' mm)'); }
    /* a body that is a little slower for being fat, as Lisuna's own is, still runs; a stuffed one does not */
    await G(`(()=>{const c=carrySpeed78;window.__carry=0;carrySpeed78=function(){return c.apply(this,arguments)*(window.__carry||1)};return 1})()`);
    for (const [k, lo, hi, say] of [[.96, 7.2, 8.6, 'a body that is only slower for its shape sprints'], [.88, 3.2, 4.2, 'a stuffed one cannot']]) { await G('window.__carry=' + k + ',1'); await back(); await axis(1, 0); await step(20); await axis(1, -1); await run(1); await step(60); const l = await real(30, rec), v = judge(l).speed; ok(v > lo && v < hi, say + ' (' + v + ' m/s)'); await axis(1, 0); await step(30); }
    await G('window.__carry=0,1');
    /* and the man you may also play as */
    await G(`(()=>{window.__her={dna:FAM.dna,age:FAM.age,me:FAM.me};Object.assign(FAM,window.__was);return 1})()`); for (const [k, v, sprint, lo, hi] of [['walks', -.7, 0, .5, 3.6], ['sprints', -1, 1, 7.5, 9.2]]) { await back(); await axis(1, 0); await step(20); await axis(1, v); await run(sprint); await step(60); const r = judge(await real(75, rec)); ok(r.speed > lo && r.speed < hi && r.slipMean < 9 && r.falls >= 2, 'the man you may also play ' + k + ' at ' + r.speed + ' m/s, a planted foot stays put (' + r.slipMean + ' mm a frame)'); await axis(1, 0); await step(30); }
    await G('Object.assign(FAM,window.__her),1');
    /* sheets, drawn for real */
    await G(`window.__side='me',1`);
    for (const [name, v, each, sprint] of [['walk', -.7, 6, 0], ['jog', -1, 4, 0], ['sprint', -1, 3, 1], ['stopping', -1, 4, 0]]) { await back(); await axis(1, 0); await step(20); await axis(1, v); await run(sprint); await step(40); if (name === 'stopping') await axis(1, 0); await shoot(name, 9, each); }
    await axis(1, 0); await step(30); await G('window.__side=null,1');
  }

  if (want('people')) {
    /* others, put into the game's own list of people to draw, walking the same stretch while the player stands behind them */
    await page.evaluate(w => { window.__asha = w; }, [ASHA.id, ASHA.dna, ASHA.age || 32, ASHA.name]);
    console.log('    ', await G(`(()=>{const plain=(id,sex,uid,o)=>{const d=castDNA112(id,sex);d.uid=uid;d._v=(d._v||1)+1;d.out=Object.assign({},d.out,{everyday:Object.assign({},d.out.everyday,o)});return d};
      const L=window.__walk={list:[],on:null};const add=(id,dn,age,v,o)=>L.list.push({id,dn,age,v,o:Object.assign({stride16test:id,spd:v,spd104:v},o||{}),e:{x:0,y:0,z:0,yaw:0,anim:0},d:0,t:0});
      add('dress',plain('test.stride.dress','f',880001,{top:'dress',sleeves:'long',bottom:'none',shoes:'boots',head:'none',belt:true,cloak:false,apron:false}),31,1.3);
      const el=plain('test.stride.elder','m',880002,{top:'tunic',sleeves:'long',bottom:'hose',shoes:'shoes',head:'none',belt:true,cloak:false,apron:false});el.walk='slow';add('elder',el,76,.9);
      add('child',plain('test.stride.child','f',880003,{top:'tunic',sleeves:'long',bottom:'hose',shoes:'shoes',head:'none',belt:true,cloak:false,apron:false}),8,1.2);
      {const [id,dna,age,name]=window.__asha,d=castDNA112(id,dna.sex);Object.assign(d,dna);d.castId=id;d._v=(d._v||1)+1;d.uid=880004;d.hhOriginalWear=true;d.hhOriginalRole=ORIG_WEAR_ROLES[name]||'walker';d.hhOriginalAge=age;d.out=originalWearPlainOutfits();d.storyWear16=name;add('asha',d,age,1.3,{native63:true})}
      const old=flushHumans;flushHumans=function(){const w=L.on;if(w&&HU.frame){const t=performance.now()/1000,dt=Math.min(.1,Math.max(0,t-w.t));w.t=t;w.d+=w.v*dt;const b=window.__flat,fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw);w.e.x=b.x+fx*w.d+(w.sx||0);w.e.z=b.z+fz*w.d+(w.sz||0);w.e.y=surfY(w.e.x,w.e.z);w.e.yaw=b.yaw;if(w.v>.02)w.e.anim+=w.v*dt*gait99StrideK(w.v);w.o.spd=w.o.spd104=w.v;
        HU.q.push({e:w.e,dn:w.dn,age:w.age,ok:'everyday',eff:null,mvf:Math.min(1,w.v/1.5),t:t+(w.dn.uid%100),o:Object.assign({},w.o),sunF:1,bl:0,fadeA:1,res:1})}return old.apply(this,arguments)};return L.list.map(w=>w.id).join(' ')})()`));
    const put = (id, v, far) => G(`(()=>{const L=window.__walk,w=L.on=L.list.find(w=>w.id===${JSON.stringify(id)}),b=window.__flat;w.d=0;w.v=${v};w.t=performance.now()/1000;w.sx=w.sz=0;const k=${far || 4},fx=-Math.sin(b.yaw),fz=-Math.cos(b.yaw);P.x=b.x-fx*k;P.z=b.z-fz*k;P.y=surfY(P.x,P.z)+.05;P.vx=P.vz=P.vy=0;P.yaw=b.yaw;return w.dn.uid})()`);
    /* their own model first: it is sent for when they are near */
    await put('asha', 0); await page.evaluate(() => { window.__free(); }); for (let i = 0; i < 60; i++) { await page.waitForTimeout(500); if (await J(`[PEOPLE16.sets.get('asha-wren')?.state,![...GARB16.sets.values()].some(e=>e.state===0||e.state>1)]+''`) === '1,true') break; } await page.evaluate(() => { window.__hold(); }); console.log('     asha', JSON.stringify(await J(`[PEOPLE16.sets.get('asha-wren')?.state,PEOPLE16.err,PEOPLE16.last]`)));
    for (const [id, v, say] of [['dress', 1.3, 'a woman in a long dress'], ['dress', 4.4, 'the same woman running'], ['elder', .9, 'an old man'], ['child', 1.2, 'a child'], ['asha', 1.3, 'Asha, with her own model']]) {
      const uid = await put(id, v); await G(`window.__side=${JSON.stringify(id)},1`); await real(50, recOf(id, uid)); const r = judge(await real(v > 3 ? 80 : 130, recOf(id, uid))); console.log('    ' + id + ' ' + v, JSON.stringify(r));
      ok(r.falls >= 3 && Math.abs(r.speed - v) < Math.max(.1, v * .05) && r.slipMean < 6, say + ': stride ' + r.stride + ' m, a planted foot stays put (' + r.slipMean + ' mm a frame, worst ' + r.slipWorst + ')');
      await put(id, v); await step(50); await shoot(say, 9, v > 3 ? 4 : 6);
    }
    /* far off (beyond 24 m) the legs are drawn from the tables alone: they must still fit the ground covered */
    { const uid = await put('dress', 1.3, 4); await G(`window.__side='dress',window.__far=30,1`); await step(50); const l = await real(130, recOf('dress', uid)); let slip = 0, n = 0; for (let i = 1; i < l.length; i++) for (const s of [0, 1]) { const g = l[i].st, u = ((l[i].st[2 + s]) || 0); if (l[i].m && u >= 0) { const k = s ? 'ra' : 'la', dy = l[i].m[k][1] - l[i].y; if (dy < .10) { slip += Math.hypot(l[i].m[k][0] - l[i - 1].m[k][0], l[i].m[k][2] - l[i - 1].m[k][2]); n++; } } }
      const near = l[0].st && l[0].st[5]; ok(near === 0 && n > 40 && slip / n < .012, 'thirty metres off, a low foot moves ' + (slip / Math.max(1, n) * 1000).toFixed(1) + ' mm a frame'); await G('window.__far=0,1'); }
    await G('window.__side=null,window.__walk.on=null,1');
  }

  /* cost: the whole pose of one walking person, new and old, on the clock the test does not hold */
  const cost = await J(`(()=>{const dn=playerDNA(),m=meshFor(dn,30,'everyday'),b=new Float32Array(16);const run=(on,far)=>{HH.stride16.cfg.on=on;let t=1e9;for(let r=0;r<7;r++){const a=window.__real();for(let i=0;i<300;i++){window.__tick=i;setTRS(b,camEx+(far?40:3),P.y,camEz-i*.02,0,HSC,HSC,HSC);poseBones(b,m.D,dn,i*.1,1,i/60,{spd:1.4,spd104:1.4})}t=Math.min(t,window.__real()-a)}return t/300};const was=HH.stride16.cfg.on;const p0=performance.now;let T=p0.call(performance);performance.now=()=>T+=16.7;let n,f,o;try{run(1,0);n=run(1,0);f=run(1,1);o=run(0,0)}finally{performance.now=p0;HH.stride16.cfg.on=was}return{newMs:+n.toFixed(4),farMs:+f.toFixed(4),oldMs:+o.toFixed(4)}})()`);
  console.log('    pose cost', JSON.stringify(cost)); ok(cost.newMs < cost.oldMs + .12, 'one walking person costs ' + cost.newMs + ' ms to pose, ' + cost.farMs + ' beyond 24 m (was ' + cost.oldMs + ')');
  const st = await J('({err:HH.stride16.err,errs:HH.stride16.errs,stats:HH.stride16.stats,cloth:HH.legcloth16.err,patched:HH.legcloth16.patched})'); console.log('   ', JSON.stringify(st)); ok(!st.err && !st.cloth && st.patched > 0, 'no errors inside the walk or the cloth');
  /* one sheet per row of shots, in place of the game (a second tab would hide the game, and it pauses itself when hidden) */
  const found = errors.slice(); if (shots.length) { const n = Math.max(...shots.map(s => s[1].length)), w = 210, h = 300; await page.goto('about:blank'); await page.setViewportSize({ width: n * w, height: (h + 20) * shots.length });
    await page.setContent('<style>body{margin:0;background:#111;color:#eee;font:14px sans-serif}div{display:flex}img{width:' + w + 'px;height:' + h + 'px}</style>' + shots.map(([n, c]) => '<div style="height:20px;padding-left:4px">' + n + '</div><div>' + c.map(b => '<img src="data:image/jpeg;base64,' + b + '">').join('') + '</div>').join('')); await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, PARTS.length === 1 ? 'stride-' + PARTS[0] + '.jpg' : 'stride.jpg'), type: 'jpeg', quality: 86 }); }
  ok(!found.length, 'no page errors ' + found.slice(0, 3).join(' | '));
  console.log((fails ? fails + ' failed' : 'all passed') + ' in ' + ((Date.now() - T0) / 1000 | 0) + ' s'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
