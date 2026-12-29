/* loads the picture-steering player and the filming loop into the running act */
await G(`(()=>{
 if(!window.__ov16){window.__ov16=1;
  const c0=cinematicFrame69;cinematicFrame69=function(){const c=c0.apply(this,arguments);return window.__camOver||c};
  const f0=camFovY;camFovY=function(asp){const f=f0.apply(this,arguments);return window.__camOver?window.__camOver.fov*Math.PI/180/(C117.stage?.lens16||1):f};}
 const wrap=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
 const Q=window.__pl={k:1,ring:[],a:0,set:false,seed:7,noise:0,stuck:0,dodge:0,dodgeT:0,side:1,react:15,on:true,ry:0,rx:0,y:0,tries:0,free:0};
 const rnd=()=>{Q.seed=(Q.seed*16807)%2147483647;return Q.seed/2147483647};
 /* what the picture says: the marker on screen (as a place on the ground), or the strip at the top when it is out of the picture */
 Q.read=()=>{const m=HH.islandNight.marker;if(!m)return null;const S16=HH.shots16,c=S16&&S16.live?S16.SHOT.yaw:P.yaw,h=Math.atan2(-(m.x-P.x),-(m.z-P.z)),d=Math.hypot(m.x-P.x,m.z-P.z);
  const w=mVP[3]*m.x+mVP[7]*(m.y+1)+mVP[11]*m.z+mVP[15],x=(mVP[0]*m.x+mVP[4]*(m.y+1)+mVP[8]*m.z+mVP[12])/w,y=(mVP[1]*m.x+mVP[5]*(m.y+1)+mVP[9]*m.z+mVP[13])/w;
  return {a:wrap(c-h),d,in:w>0&&Math.abs(x)<1&&Math.abs(y)<1,x,y}};
 /* what a player sees in the picture: something solid just in front of her, and which side is open */
 const free=(h,l)=>{for(const d of [.55,1,1.5]){if(d>l)break;const x=P.x-Math.sin(h)*d,z=P.z-Math.cos(h)*d;if(coll(x,P.y+1.05,z,.3,.6))return false;if(HH.shots16.lab.room(x,P.y+.7,z)<-.35)return false}return true};
 Q.way=(h)=>{if(free(h,1.6))return 0;for(const o of [.45,-.45,.85,-.85,1.25,-1.25])if(free(h+o*Q.side,1.6))return o*Q.side;return 0};
 Q.tick=()=>{if(!Q.on)return;const r=Q.read();Q.ring.push(r);const o=Q.ring.length>Q.react?Q.ring.shift():Q.ring[0];Q.last=r;
  if(!o||!r){window.__padAxis(0,0);window.__padAxis(1,0);Q.set=false;return}
  if(Math.random&&rnd()<.02)Q.noise=(rnd()-.5)*.18;
  Q.tr=Q.tr||[];Q.tr.push(P.x,P.z);if(Q.tr.length>90)Q.tr.splice(0,2);const v=Q.tr.length<90?9:Math.hypot(P.x-Q.tr[0],P.z-Q.tr[1])/.75;Q.stuck=v<.45?Q.stuck+1/60:Math.max(0,Q.stuck-1/20);if(v<.45)Q.tries+=1/60;else Q.tries=Math.max(0,Q.tries-1/30);
  if(Q.stuck>.5&&Q.dodgeT<=0){Q.dodgeT=Math.min(2.2,.8+Q.tries*.3);Q.side=-Q.side;Q.stuck=0}
  let want=o.a+Q.noise;if(Q.dodgeT>0){Q.dodgeT-=1/60;want+=Q.side*1.05}
  const live=HH.shots16&&HH.shots16.live,kind=live?HH.shots16.trace().kind:'';if(Q.dodgeT<=0&&kind!=='Ahead'&&(Q.free++%6)===0){const c=live?HH.shots16.SHOT.yaw:P.yaw;Q.w=Q.way(c-want)}if(Q.dodgeT<=0&&kind!=='Ahead')want-=Q.w||0;
  if(!live){window.__padAxis(2,Math.max(-1,Math.min(1,want*1.5)));window.__padAxis(0,0);window.__padAxis(1,Math.abs(want)>1.7?0:-Q.k);Q.a=0;Q.set=false;window.__padDown(3,Q.tries>3.2&&(Q.free++%40)<8);return}window.__padAxis(2,0);
  if(!Q.set){Q.a=want;Q.set=true}const d=wrap(want-Q.a);if(Math.abs(d)>.14)Q.a+=Math.max(-.13,Math.min(.13,d));
  window.__padAxis(0,Q.k*Math.sin(Q.a));window.__padAxis(1,-Q.k*Math.cos(Q.a));window.__padDown(3,Q.tries>3.2&&(Q.free++%40)<8);
 };
 /* the frame, checked by the game's own tests and not by the director's */
 Q.see=()=>{const c=C117.cast.find(q=>q.who==='Lisuna')||P,T=HH.shots16.trace(),X=T.x,Y=T.y,Z=T.z;const clear=(y)=>lawLOS(X,Y,Z,P.x,P.y+y,P.z)&&!lisunaGrowthBetween(X,Y,Z,P.x,P.y+y,P.z)&&!lisunaTrunkBetween(X,Z,P.x,P.z);
  const at=(x,y,z)=>{const w=mVP[3]*x+mVP[7]*y+mVP[11]*z+mVP[15];return [(mVP[0]*x+mVP[4]*y+mVP[8]*z+mVP[12])/w,(mVP[1]*x+mVP[5]*y+mVP[9]*z+mVP[13])/w,w]};
  const h=at(P.x,P.y+1.3,P.z),f=at(P.x,P.y+.05,P.z);let near=9;for(const q of C117.cast)near=Math.min(near,Math.hypot(q.x-X,q.z-Z)+(Y>q.y-.2&&Y<q.y+1.7?0:9));
  return {head:clear(1.2),hips:clear(.7),inp:h[2]>0&&Math.abs(h[0])<.97&&Math.abs(h[1])<.99,feet:f[2]>0&&Math.abs(f[1])<1,hx:+h[0].toFixed(2),hy:+h[1].toFixed(2),fy:+f[1].toFixed(2),big:+((h[1]-f[1])/2).toFixed(2),room:+lisunaLensRoom(X,Y,Z).toFixed(2),solid:(HH.shots16.lab.wall||coll)(X,Y-.12,Z,.12,.24)||Y<c117Gy(X,Z)+.12,near:+near.toFixed(2)}};
 return 1})()`);
store.shots = await J('({x:1})');
store.film = async (o) => {   // o: k push, every s, max s, name, pics
  const every = o.every || 2, max = o.max || 120, dir = path.join(process.env.TMPDIR || '/tmp', 'esmaru-shots', o.name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(k => { window.__hold(); window.__blind(true); window.__lite = 1; window.__pl.k = k; window.__pl.on = true; window.__pl.set = false; window.__pl.ring.length = 0; window.__pl.tr = []; window.__pl.stuck = window.__pl.tries = window.__pl.dodgeT = 0; }, o.k ?? 1);
  const rows = [], shots = []; let n = 0, T = 0, k0 = await J('HH.shots16.M.nCuts+HH.shots16.M.nMoves');
  const take = async (tag, over) => { if (o.nopics) return; await page.evaluate(c => { window.__camOver = c || null; window.__lite = 0; window.__blind(false); }, over || null); await page.evaluate(() => { const r = window.requestAnimationFrame; window.__fix111.ev('render(0)'); });
    const f = path.join(dir, String(n).padStart(3, '0') + '.jpg'); fs.writeFileSync(f, await page.screenshot({ type: 'jpeg', quality: 84, timeout: 120000 })); await page.evaluate(() => { window.__camOver = null; window.__blind(true); window.__lite = 1; }); shots.push({ f, tag }); n++; };
  const run = frames => page.evaluate(([frames, code]) => { const R = [], ev = window.__fix111.ev; let prev = null, i = 0, cut = null; const c0 = ev('HH.shots16.M.nCuts+HH.shots16.M.nMoves');
    for (; i < frames; i++) { prev = ev('(()=>{const t=HH.shots16.trace();return {x:t.x,y:t.y,z:t.z,yaw:t.yaw,pitch:t.pitch,fov:t.fov,live:t.live,kind:t.kind}})()'); window.__step(1, 60, code);
      if (i % 6 === 5) R.push(ev('(()=>{const t=HH.shots16.trace(),s=t.live?window.__pl.see():null,r=window.__pl.last;return {k:t.live?(t.mix<1?"~":"")+t.kind:"Eyes("+t.eyes+")",s:t.s,b:t.k,o:t.off,orb:t.orb,ti:t.tight,cx:t.x,cy:t.y,cz:t.z,cyaw:t.yaw,cp:t.pitch,cf:t.fov,v:+Math.hypot(P.vx,P.vz).toFixed(2),see:s,m:r?[+(r.a*57.3).toFixed(0),r.in?1:0]:null,x:P.x,z:P.z}})()'));
      const st = ev('({n:HH.shots16.M.nCuts+HH.shots16.M.nMoves,on:HH.islandNight.active&&!!HH.islandNight.leg||document.body.classList.contains("pursuit16"),leg:HH.islandNight.leg?.id||"",err:window.__liteErr||HH.shots16.M.err})');
      if (st.err) return { R, i, err: st.err }; if (!st.on) return { R, i, end: 1 }; if (st.n !== c0) return { R, i: i + 1, cut: ev('JSON.parse(JSON.stringify(HH.shots16.trace().cuts.at(-1)))'), prev, leg: st.leg }; if (window.__leg0 && st.leg !== window.__leg0) return { R, i, end: 2, leg: st.leg }; }
    return { R, i }; }, [frames, 'window.__pl.tick()']);
  await page.evaluate(() => { window.__leg0 = window.__fix111.ev('HH.islandNight.leg?.id||""'); });
  await take('0.0 start');
  let end = '';
  while (T < max) { const r = await run(Math.round(every * 60)); T += r.i / 60; rows.push(...r.R); const t = await J('(()=>{const t=HH.shots16.trace();return {k:t.live?t.kind:"Eyes "+t.eyes,s:t.s,len:t.len}})()');
    if (r.err) { return 'ERR ' + r.err; } if (r.end) { end = r.end; break; }
    if (r.cut) { if (r.prev && r.prev.live) await take(T.toFixed(1) + ' before: ' + r.cut.from, r.prev); await take(T.toFixed(1) + (r.cut.move ? ' MOVE ' : ' CUT ') + r.cut.to + ' (' + r.cut.why + ') s' + r.cut.s); }
    else await take(T.toFixed(1) + ' ' + t.k + ' s' + t.s + '/' + t.len); }
  await page.evaluate(() => { window.__pl.on = false; for (const i of [0, 1, 2]) window.__padAxis(i, 0); window.__padDown(3, false); });
  const sh = rows.filter(r => r.see), pc = f => sh.length ? (100 * sh.filter(f).length / sh.length).toFixed(0) + '%' : '-';
  const kn = await J('HH.shots16.M.nCuts+HH.shots16.M.nMoves') - k0, cs = kn ? (await J('HH.shots16.M.cuts')).slice(-kn) : [];
  const sum = { end, T: +T.toFixed(1), frames: rows.length, shotShare: (100 * sh.length / Math.max(1, rows.length)).toFixed(0) + '%', head: pc(r => r.see.head), hips: pc(r => r.see.hips), both: pc(r => r.see.head || r.see.hips), inPicture: pc(r => r.see.inp), feet: pc(r => r.see.feet), marker: pc(r => r.m && r.m[1]), lensRoom: Math.min(9, ...sh.map(r => r.see.room)), solid: sh.filter(r => r.see.solid).length, nearBody: Math.min(9, ...sh.map(r => r.see.near)), slow: rows.filter(r => r.v < .5).length, ms: await J('[HH.shots16.trace().ms,HH.shots16.trace().msMax]') };
  fs.writeFileSync(path.join(dir, 'data.json'), JSON.stringify({ shots, rows, cuts: cs, sum })); return JSON.stringify(sum) + '\n' + cs.map(c => [c.t.toFixed(1), c.from + (c.move ? '~' : '>') + c.to, c.why, 's' + c.s + '/' + c.of, 'lasted ' + c.lasted, 'turn ' + c.turn, c.speaking ? 'SPEAKING' : '', 'score ' + c.score].join(' ')).join('\n');
};
if (!store.pe) { store.pe = 1; store.stacks = []; page.on('pageerror', e => { store.stacks.push(String(e.stack || e).slice(0, 900)); }); }
log('lib in');
store.to = async (L) => {   // stand at the start of a walk, the clock running and nothing drawn
  await page.evaluate(() => { window.__pl.on = false; window.__free(); window.__blind(true); window.__lite = 1; for (const i of [0, 1, 2]) window.__padAxis(i, 0); });
  const st = await restage(L === 'woods' ? 'supperReply16' : L);
  if (L === 'woods') for (let i = 0; i < 40 && !await J('document.body.classList.contains("pursuit16")&&!HH.islandNight.leg'); i++) { await pad.press(page, pad.A, 120).catch(() => {}); await page.waitForTimeout(1000); }   // supper first, on A
  const ok = await page.waitForFunction(l => window.__fix111.ev('(()=>{const i=HH.islandNight;if(!i.active)return 0;const t=i.trace();return ' + (l === 'woods' ? 'document.body.classList.contains("pursuit16")&&!i.leg' : '!!i.leg&&i.leg.id==="' + l + '"') + '})()'), L, { timeout: 40000 }).catch(e => 0);
  if (!ok) return 'NOT ON THE WALK ' + st + ' ' + JSON.stringify(await J('({a:HH.islandNight.active,leg:HH.islandNight.leg,mode:HH.islandNight.trace()&&HH.islandNight.trace().mode,ui:document.querySelector("#secondKnock")?.innerText?.slice(0,200)})'));
  await page.waitForTimeout(1500);
  const far = await J('(()=>{const L=HH.shots16.lab,R=L.RT;return R.leg?+Math.hypot(P.x-R.x[0],P.z-R.z[0]).toFixed(1):-1})()');
  if (far > 4) { await G('(()=>{const R=HH.shots16.lab.RT;P.x=R.x[0];P.z=R.z[0];P.y=c117Gy(P.x,P.z)+.05;P.vx=P.vy=P.vz=0;P.yaw=R.yaw[0];HH.shots16.lab.D.leg=""})()'); await page.waitForTimeout(400); }
  // the opening veil lifts when the people round her have really been drawn
  await page.evaluate(() => { window.__lite = 0; window.__blind(false); });
  const up = await page.waitForFunction(() => !document.getElementById('arriving16'), null, { timeout: 25000 }).catch(() => 0); if (!up) await page.evaluate(() => document.getElementById('arriving16')?.remove());
  await page.evaluate(() => { window.__blind(true); window.__lite = 1; });
  return 'at ' + L + (up ? '' : ' (veil taken off by hand)') + (far > 4 ? ' (put at its start, was ' + far + ' m off)' : '');
};
store.strip = async (o) => {   // play until `when` is true, then a picture every `gap` frames, n of them
  const dir = path.join(process.env.TMPDIR || '/tmp', 'esmaru-shots', o.name); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(k => { window.__hold(); window.__blind(true); window.__lite = 1; const q = window.__pl; q.k = k; q.on = true; q.set = false; q.ring.length = 0; q.tr = []; q.stuck = q.tries = q.dodgeT = 0; }, o.k ?? 1);
  const got = await page.evaluate(([w, max]) => { const ev = window.__fix111.ev; for (let i = 0; i < max; i++) { window.__step(1, 60, 'window.__pl.tick()'); if (ev(w)) return i + 1; if (!ev("HH.islandNight.active")) return -i - 1; } return -9999; }, [o.when, (o.max || 60) * 60]);
  const shots = [], rows = []; if (got > 0) for (let i = 0; i < (o.n || 12); i++) {
    const d = await J('(()=>{const t=HH.shots16.trace(),e=C117.cast.find(c=>c.who==="Lisuna");return {k:t.live?(t.mix<1?"~"+t.mix+" ":"")+t.kind:"Eyes("+t.eyes+")",s:t.s,x:t.x,y:t.y,z:t.z,yaw:t.yaw,p:t.pitch,f:t.fov,px:P.x,py:P.y,pz:P.z}})()'); rows.push(d);
    await page.evaluate(() => { window.__lite = 0; window.__blind(false); window.__fix111.ev('render(0)'); }); const f = path.join(dir, String(i).padStart(3, '0') + '.jpg'); fs.writeFileSync(f, await page.screenshot({ type: 'jpeg', quality: 86 })); shots.push({ f, tag: ((i * (o.gap || 4)) / 60).toFixed(2) + ' ' + d.k + ' s' + d.s });
    await page.evaluate(g => { window.__blind(true); window.__lite = 1; window.__step(g, 60, 'window.__pl.tick()'); }, o.gap || 4);
  }
  await page.evaluate(() => { window.__pl.on = false; for (const i of [0, 1, 2]) window.__padAxis(i, 0); window.__padDown(3, false); });
  fs.writeFileSync(path.join(dir, 'data.json'), JSON.stringify({ shots, rows })); return 'strip ' + o.name + ' after ' + (got / 60).toFixed(1) + ' s, ' + shots.length + ' pictures';
};
