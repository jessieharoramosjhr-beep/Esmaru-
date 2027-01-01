/* The dead of the caves as they are now: bones (055zzzzzzzzw, HH.dead16) and who lies in the river tube (055zzzzzzzzx, HH.tubeDead16), on the virtual Xbox controller. Jessie, 1 Jan 2027: "add some that are like kind of like
   buried into the water, kind of like coming out of the dirt, some that are fresh, some that like still have skin".
     files    the twenty-two bones come from models/bones, the picture knows their skin
     lie      every one of the dead lies on the ground: nothing hangs, nothing is sunk deeper than it should be; the same island gives the same dead
     loose    the stick walks her through old bones: some come loose, go by their own weight and come to rest; X kicks a skull and it rolls; after a save and a load they lie where they ended and are not there twice
     cost     working one skeleton out never holds a picture up
     look     pictures of each (qa/the-bones): look at them beside docs/research/THE-DEAD-IN-THE-CAVES.md
   Run from the repository root: node tests/the-bones.cjs   (PART=files|lie|loose|cost|look for one) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'the-bones'), PART = process.env.PART || 'all', on = p => PART === 'all' || PART === p; fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await page.waitForTimeout(200); }
  /* the picture is drawn only when it is asked for: the processor here draws a few a minute, and her steps should not wait for it */
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};setInterval(()=>{P.hp=Math.max(P.hp,60);P.stam=Math.max(P.stam||0,40);if(window.__torch)try{if(!TORCH16.isLit()){P.torch16=0;TORCH16.light('fire')}}catch(e){}},40)})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); } };
  const shot = async (name, n = 4) => { await paint(n); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 120000 }); };
  await page.waitForFunction(() => window.__fix111.ev('!!(HH.dead16&&HH.dead16.ready)'), null, { timeout: 60000 });
  const terrain = await G('HH_TV'), who = await J(`HH.tubeDead16.laid.map(o=>[o.pose,o.state,+o.x.toFixed(1),+o.y.toFixed(1),+o.z.toFixed(1)])`); console.log('    island', await G('SEED'), 'terrain', terrain, JSON.stringify(who));

  if (on('files')) { await paint(2); const r = await J(`({n:HH.dead16.NAMES.length,p:HH.dead16.patched,e:HH.dead16.err,t:HH.tubeDead16.err,l:HH.loose16.err,k:Object.keys(HH.loose16.ID).filter(k=>k.startsWith('hb_')).length})`); console.log('   ', JSON.stringify(r)); ok(r.n === 22, 'twenty-two bones'); ok(r.p === 'yes', 'the picture knows their skin'); ok(!r.e && !r.t && !r.l, 'no error ' + (r.e || r.t || r.l || '')); ok(r.k >= 30, 'and what can come loose is known to the loose things (' + r.k + ')'); }

  /* four of them on level ground by the village, in the light: what one can measure and look at */
  await G(`(()=>{const F=props.find(p=>p.tid==='bonfire');window.__four=[];let n=0;for(let r=9;r<70&&n<4;r+=.7)for(let a=0;a<40&&n<4;a++){const x=F.cx+Math.cos(a/40*6.2832)*r,z=F.cz+Math.sin(a/40*6.2832)*r;let lo=9e9,hi=-9e9;for(let j=-4;j<=4&&hi-lo<.5;j++)for(let i=-4;i<=4;i++){const y=terrainPoint111(x+i*.3,z+j*.3);if(y===null||bodyBlocked111(x+i*.3,y+.1,z+j*.3,.2,.4,true)||waterAt(x+i*.3,y+.1,z+j*.3)){hi=99;break}lo=Math.min(lo,y);hi=Math.max(hi,y)}if(hi-lo>.22||__four.some(o=>Math.hypot(o.x-x,o.z-z)<3))continue;const q=[['back','dry',0,0],['side','soil',0,.05],['sit','dry',0,0],['back','fresh',.6,0]][n++];__four.push(HH.dead16.now(HH.dead16.lay({x,y:terrainPoint111(x,z),z,yaw:n*1.3,pose:q[0],state:q[1],flesh:q[2],sink:q[3],mess:n===4?.3:.08,seed:n*11,cave:'test'})))}return __four.length})()`);

  if (on('lie')) {
    const r = await J(`(()=>{const D=HH.dead16,out=[];for(const o of HH.tubeDead16.laid.concat(__four)){if(!o.D)D.now(o);let hang=0,deep=0,worst=0,n=0;const g=o.cave==='tube'?(x,y,z)=>CAVEROCK16.floorAt(x,y+.4,z):(x,y,z)=>terrainPoint111(x,z);const R=D.rows;for(let i=0;i<o.N.length;i++){const e=i*12,b=D.B[o.N[i][0].slice(6,-1)],M=R(o.D[e+3]);let low=9e9,gap=9e9;for(const p of b.S){const a=p[0]*o.D[e+4],c=p[1]*o.D[e+5],d=p[2]*o.D[e+6],x=o.D[e]+M[0]*a+M[1]*c+M[2]*d,y=o.D[e+1]+M[3]*a+M[4]*c+M[5]*d,z=o.D[e+2]+M[6]*a+M[7]*c+M[8]*d,f=g(x,y,z);if(f==null)continue;gap=Math.min(gap,y-f)}if(gap>8e9)continue;n++;/* how high above the ground its lowest point is: it may lie on another bone, so not more than a chest's height */if(gap>.34)hang++;if(gap<-.16-(o.sink||0)*1.5)deep++;worst=Math.max(worst,gap)}out.push({p:o.pose,s:o.state,n,hang,deep,worst:+worst.toFixed(2),stain:!!(o.bedV||o.bedB)})}return out})()`);
    if (typeof r === 'string') console.log(r); for (const o of r) console.log('   ', JSON.stringify(o).replace(/["{}]/g, ''));
    ok(r.length >= 8, 'there are dead to look at (' + r.length + ')'); ok(r.every(o => o.hang <= 1), 'no bone hangs in the air'); ok(r.every(o => o.deep <= o.n * .12), 'and none is deep in the rock'); ok(r.every(o => o.stain), 'each has its dark line on the ground'); ok(r.every(o => o.n > (o.p === 'heap' ? 40 : 30)), 'each is a whole person, or what was left of one');
    if (terrain >= 9) ok(who.length >= 6 && ['fresh', 'soil', 'river', 'dry'].every(s => who.some(o => o[1] === s)), 'the river tube has its dead, of every kind (' + who.length + ')');
    const again = await J(`(()=>{HH.tubeDead16.make();return HH.tubeDead16.laid.map(o=>[o.pose,o.state,+o.x.toFixed(1),+o.y.toFixed(1),+o.z.toFixed(1)])})()`); ok(JSON.stringify(again) === JSON.stringify(who), 'the same island gives the same dead');
  }

  if (on('cost')) {
    const r = await J(`(()=>{const D=HH.dead16,t=[],all=[];for(let k=0;k<5;k++){const o=Object.assign({},__four[k%4],{D:null,bedV:null,bedB:null,seed:k*7+3});let sum=0;for(const g=D.make(o);;){const a=performance.now(),q=g.next(),d=performance.now()-a;t.push(d);sum+=d;if(q.done)break}all.push(sum)}t.sort((a,b)=>a-b);return{slices:t.length,mid:+t[t.length>>1].toFixed(2),p95:+t[t.length*.95|0].toFixed(2),max:+t[t.length-1].toFixed(2),one:all.map(v=>+v.toFixed(1))}})()`);
    console.log('   ', JSON.stringify(r)); ok(r.p95 < 2.5 && r.max < 8, 'one skeleton is worked out in small pieces (' + r.slices / 5 + ' each, the longest ' + r.max + ' ms on this machine)');
  }

  const X = 2, press = async (b, ms) => page.evaluate(([b, ms]) => window.__padPress(b, ms), [b, ms]), stick = (x, y) => page.evaluate(([x, y]) => { window.__padAxis(0, x); window.__padAxis(1, y); }, [x, y]);
  const go = (x, z, tx, tz) => G(`(()=>{P.x=${x};P.z=${z};P.y=terrainPoint111(${x},${z})+.01;P.vx=P.vy=P.vz=0;P.onGround=true;P.yaw=Math.atan2(-(${tx}-P.x),-(${tz}-P.z));P.pitch=-.35;return 1})()`);
  if (on('loose')) {
    const o = await J(`({x:__four[0].x,z:__four[0].z,n:__four[0].N.length})`), quiet = async () => { for (let i = 0; i < 80; i++) { if (await G('HH.loose16.awake') === 0) return true; await page.waitForTimeout(200); } return false; };
    await go(o.x - 2.2, o.z, o.x + 2, o.z); await page.waitForTimeout(300); await stick(0, -1); for (let i = 0; i < 50; i++) { await page.waitForTimeout(80); if (await G(`P.x>${o.x}+1.6`)) break; } await stick(0, 0); const rest = await quiet();
    const a = await J(`({left:__four[0].N.length,off:HH.dead16.off||0,lie:(()=>{const T=HH.loose16.things,K=HH.loose16.KIND,q=[];for(let i=0;i<T.ST.length;i++)if(T.ST[i]&&K[T.KD[i]].bone)q.push([K[T.KD[i]].n,+(Math.hypot(T.X[i]-${o.x},T.Z[i]-${o.z})).toFixed(2),+(T.Y[i]-terrainPoint111(T.X[i],T.Z[i])).toFixed(3)]);return q})()})`); console.log('   ', o.n, JSON.stringify(a));
    ok(a.off > 0 && a.left === o.n - a.off, 'she walks through old bones and ' + a.off + ' come loose'); ok(rest, 'they come to rest'); ok(a.lie.every(q => q[2] > -.04 && q[2] < .16), 'on the ground');
    /* the skull, with the X button */
    const s = await J(`(()=>{const q=__four[2],i=q.N.findIndex(n=>n[0].startsWith('dead16skull'));if(i<0)return null;const e=i*12,y=terrainPoint111(q.D[e],q.D[e+2]);return{x:q.D[e],z:q.D[e+2],up:q.D[e+1]-y,off:HH.dead16.off||0}})()`); let k = null;
    if (s) { await go(s.x - .62, s.z, s.x, s.z); await page.waitForTimeout(250); await press(X, 90); for (let i = 0; i < 30; i++) { await page.waitForTimeout(100); if ((await G('HH.dead16.off||0')) > s.off) break; } await quiet(); k = await J(`(()=>{const T=HH.loose16.things,K=HH.loose16.KIND;const q=HH.loose16.last,far=q&&T.ST[q.i]?Math.hypot(T.X[q.i]-${s.x},T.Z[q.i]-${s.z}):0,who=q&&q.k;return{off:(HH.dead16.off||0)-${s.off},far:+far.toFixed(2),who,last:HH.loose16.last}})()`); }
    console.log('    skull', JSON.stringify(s), JSON.stringify(k)); ok(k && k.off > 0 && k.last && k.last.k.startsWith('hb_') && k.far > .5, 'X kicks a bone off somebody who sits there, and it goes ' + (k && k.far) + ' m');
    /* what is kept: what the save would hold */
    const m = await J(`(()=>{const d=JSON.parse(JSON.stringify(extSave()));return{lost:d.dead16&&Object.values(d.dead16.lost).map(a=>a.length),kept:d.loose16&&d.loose16.s.filter(v=>String(v[0]).startsWith('hb_')).length}})()`); console.log('    saved', JSON.stringify(m)); ok(m && m.lost && m.lost.reduce((a, b) => a + b, 0) === await G('HH.dead16.off') && m.kept > 0, 'the save knows which came loose and where they lie');
  }

  if (on('look')) {
    const see = async (i, name, d, a, l) => { await G(`(()=>{const o=__four[${i}],x=o.x+Math.sin(${a})*${d},z=o.z+Math.cos(${a})*${d};tod=.40;P.x=x;P.z=z;P.y=terrainPoint111(x,z)+.01;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(o.x-x),-(o.z-z));P.pitch=Math.atan2(o.y+.1-(P.y+P.eye),${d});try{setCamera63('first')}catch(_){}return 1})()`); await shot(name, 6); void l; const d16 = await J('({k:+HH.deep16.k.toFixed(2),want:HH.deep16.want,at:[P.x,P.y,P.z].map(v=>+v.toFixed(1)),cam:[camEx,camEy,camEz].map(v=>+v.toFixed(1))})'); if (d16.k > .02) { console.log('    dark?', name, JSON.stringify(d16)); ok(false, 'it is light above ground'); } };
    await see(0, '1-dry', 1.5, .6); await see(1, '2-out-of-the-soil', 1.5, 2.1); await see(2, '3-sat-down', 1.6, 1.2); await see(3, '4-fresh', 1.4, .2);
    const T2 = await J(`(()=>{const id='torch16';inv[id]=(inv[id]|0)+3;hotbar[0]=id;sel=0;window.__torch=1;return HH.tubeDead16.laid.map(o=>({x:o.x,y:o.y,z:o.z,p:o.pose,s:o.state}))})()`); let n = 5; for (const o of T2.slice(0, 7)) { const r = await J(`(()=>{const o=${JSON.stringify(o)};for(let d=1.7;d>.8;d-=.3)for(let q=0;q<16;q++){const a=q*.393,x=o.x+Math.sin(a)*d,z=o.z+Math.cos(a)*d,f=CAVEROCK16.floorAt(x,o.y+.6,z);if(f==null||f<o.y-.35||f>o.y+.5||waterAt(x,f+.3,z)||CAVEROCK16.field(x,f+1.5,z)>.3)continue;P.x=x;P.z=z;P.y=f+.01;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(o.x-x),-(o.z-z));P.pitch=Math.atan2(o.y+.1-(P.y+P.eye),d);return 1}return 0})()`); if (r === 1) { await page.waitForTimeout(300); await shot(n + '-tube-' + o.p + '-' + o.s, 8); } else console.log('    nowhere to stand by', o.p, o.s); n++; }
  }

  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'all good'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL', e.stack || e); process.exit(1); });
