/* CAVES16 (055zzr): the lava tubes and the cave river, carved when a new world is made, played on the virtual Xbox controller.
   - a new world is terrain version 7 (6 brought the caves, 7 walkable mouths and tube floors) and has chambers, entrance mouths and the cave river with its spring;
   - the same seed carves the same caves; an older world (version 5) gets none and its ground is untouched;
   - keep-outs: rock over the chambers and over the river tube, mouths away from the river head and the time caves;
   - reachable: from a mouth, through the tubes, to every chamber and down to the cave river (a flood through the air);
   - in a chamber the player stands on the cave floor (not pushed up to the surface) and walks on the stick;
   - no page errors. Screenshots: qa/caves/. Run: node tests/caves-carve.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.PERSIST = process.env.PERSIST ?? '1'; process.env.MUTE = process.env.MUTE ?? '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'caves'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 1200000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 120000))]);
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = async n => page.screenshot({ path: path.join(OUT, n), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  const run = async () => { for (let i = 0; i < 25; i++) {
    const r = await G(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`); if (r === true && i > 2) return true;
    await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /Skip opening|^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume|Return to the island)/i.test(b.textContent.trim())); if (b) b.click(); else if (window.__padPress) await window.__padPress(1); });
    await page.waitForTimeout(2500); } return false; };
  try {
    await run();
    const R = JSON.parse(await G(`JSON.stringify(__caves16())`)); console.log('caves', JSON.stringify(R));
    ok(R.on && R.tv >= 7 && !R.err, 'a new world is version 7 and has caves (tv ' + R.tv + ', err ' + (R.err || 'none') + ')');
    ok(R.chambers.length >= 2, 'chambers under the massif (' + R.chambers.length + ')');
    ok(R.mouths.length >= 1, 'entrance mouths in the hillside (' + R.mouths.length + ')');
    ok(R.river && R.river.pts > 6 && R.spring, 'the cave river runs, and rises into the river-head pool as the spring (' + JSON.stringify(R.river && R.river.end) + ')');
    /* keep-outs and rock cover, measured on the world */
    const K = JSON.parse(await G(`(()=>{ const A=CAVES16, o={}; const surf=(x,z)=>terrainHeights[Math.floor(x)+Math.floor(z)*SX];
      o.chamberRoof=Math.min(...A.chambers.map(c=>{ let mn=99; for(let dz=-c.rz;dz<=c.rz;dz++)for(let dx=-c.rx;dx<=c.rx;dx++){ if(Math.hypot(dx/(c.rx+.5),dz/(c.rz+.5))>1)continue; mn=Math.min(mn,surf(c.x+dx,c.z+dz)-c.top);} return mn; }));
      const RH=RH113.cave; o.mouthRH=Math.min(...A.mouths.map(m=>Math.hypot(m.x-RH.x,m.z-RH.z))); o.mouthTC=Math.min(...A.mouths.map(m=>Math.min(...TC112.caves.filter(c=>!c.river).map(c=>Math.hypot(m.x-c.x,m.z-c.z)))));
      /* rock over the river tube where it runs under the island's river: solid blocks above the tube's roof */
      let thin=0, cols=0; const Rv=A.river, path=Rv.path.slice(Rv.under); for(const [x0,z0,f] of path){ const x=Math.floor(x0),z=Math.floor(z0), g=surf(x,z); let solid=0; for(let y=f+5;y<=g;y++){ const b=world[IDX(x,y,z)]; if(b!==AIR&&b!==WATER) solid++; } cols++; if(solid<5) thin++; }
      o.riverCols=cols; o.riverThin=thin; return JSON.stringify(o); })()`));
    console.log('keep', JSON.stringify(K));
    ok(K.chamberRoof >= 2, 'rock over every chamber (thinnest ' + K.chamberRoof + ' blocks)');
    ok(K.mouthRH >= 59 && K.mouthTC >= 24, 'mouths away from the river head and the sea caves (' + K.mouthRH.toFixed(0) + ', ' + K.mouthTC.toFixed(0) + ' blocks)');
    ok(K.riverCols > 0 && K.riverThin === 0, 'rock between the island river and the cave river beneath it (' + K.riverCols + ' columns, ' + K.riverThin + ' thin)');
    /* reachable: flood the open space under the ground from the first mouth */
    const F = JSON.parse(await G(`(()=>{ const A=CAVES16, m=A.mouths[0], seen=new Uint8Array(SX*SY*SZ), q=[]; const open=(x,y,z)=>{ if(x<0||z<0||x>=SX||z>=SZ||y<2||y>=SY) return false; const b=world[IDX(x,y,z)]; return b===AIR||b===WATER; };
      const under=(x,y,z)=>y<terrainHeights[x+z*SX]+1||Math.hypot(x-m.x,z-m.z)<6;
      let sy=m.f+1; while(sy<m.f+5&&!open(m.x,sy,m.z)) sy++; q.push(IDX(m.x,sy,m.z)); seen[q[0]]=1; let h=0, n=0;
      while(h<q.length&&n<4e6){ const i=q[h++]; n++; const x=i%SX, z=((i/SX)|0)%SZ, y=(i/(SX*SZ))|0;
        for(const [dx,dy,dz] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]){ const a=x+dx,b=y+dy,c=z+dz; if(!open(a,b,c)||!under(a,b,c)) continue; const j=IDX(a,b,c); if(seen[j]) continue; seen[j]=1; q.push(j); } }
      const hit=(x,y,z)=>{ for(let dy=0;dy<4;dy++)for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){ const a=x+dx,b=y+dy,c=z+dz; if(a>=0&&c>=0&&a<SX&&c<SZ&&b>=0&&b<SY&&seen[IDX(a,b,c)]) return true; } return false; };
      return JSON.stringify({ cells:q.length, chambers:A.chambers.map(c=>hit(c.x,c.f+1,c.z)), river: A.spring?hit(A.spring.x,A.spring.y0,A.spring.z):false }); })()`));
    console.log('flood', JSON.stringify(F));
    ok(F.chambers.every(Boolean), 'from a mouth, every chamber is reachable (' + F.chambers.join(', ') + ')');
    ok(F.river, 'from a mouth, down to the cave river (' + F.cells + ' open cells)');
    /* the player in a chamber stands on its floor and walks on the stick */
    const st = JSON.parse(await G(`(()=>{ const c=CAVES16.chambers[0]; try{ if(HH.canoe18&&HH.canoe18.occupied()) HH.canoe18.leave(); }catch(_){}
      Object.assign(P,{x:c.x+.5,z:c.z+.5,y:c.f+1.05,vx:0,vy:0,vz:0,yaw:0,pitch:-.05,onGround:false}); try{ setCamera63('first'); }catch(_){} return JSON.stringify({x:P.x,y:P.y,z:P.z,f:c.f,surf:terrainHeights[Math.floor(P.x)+Math.floor(P.z)*SX]}); })()`));
    await page.waitForTimeout(2500);
    const s1 = JSON.parse(await G(`JSON.stringify({x:P.x,y:P.y,z:P.z,lvl:CAVES16.levelAt(P.x,P.y,P.z)})`));
    ok(Math.abs(s1.y - (st.f + 1)) < .6 && s1.y < st.surf - 3, 'in a chamber the player stands on the cave floor (y ' + s1.y.toFixed(2) + ', floor ' + (st.f + 1) + ', surface ' + st.surf + ', level ' + s1.lvl + ')');
    await shot('1-chamber-dark.png');
    const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK)/i.test(b.textContent.trim())); if (!b) return false; b.click(); return true; }); if (!open) break; await page.waitForTimeout(600); } };
    await clear(); console.log('state', await G(`JSON.stringify({running,inMenu,paused,cine:!!(CINE84.on||CINE69.scene),ground:P.onGround})`));
    /* software rendering runs at a frame or two a second: hold the stick for game ticks, not wall time */
    const tk = async () => Number(await G(`TC112.ticks||0`)); const t0 = await tk(); let held = 0;
    await page.evaluate(() => window.__padAxis(1, -1));
    for (let i = 0; i < 30; i++) { await page.waitForTimeout(1000); held = (await tk()) - t0; const m = JSON.parse(await G(`JSON.stringify({x:P.x,z:P.z})`)); if (held >= 40 || Math.hypot(m.x - s1.x, m.z - s1.z) > 1.5) break; }
    await page.evaluate(() => window.__padAxis(1, 0)); await page.waitForTimeout(800);
    console.log('walk ticks', held, await G(`JSON.stringify({pad:!!(navigator.getGamepads&&[...navigator.getGamepads()].find(Boolean)),ax:(()=>{try{return [...navigator.getGamepads()].find(Boolean).axes.slice(0,2)}catch(_){return null}})()})`));
    const s2 = JSON.parse(await G(`JSON.stringify({x:P.x,y:P.y,z:P.z})`));
    const moved = Math.hypot(s2.x - s1.x, s2.z - s1.z);
    ok(moved > .8 && s2.y < st.surf - 3, 'the stick walks him across the chamber, still underground (' + moved.toFixed(2) + ' blocks, y ' + s2.y.toFixed(2) + ')');
    /* a mouth from outside, and the river tube */
    /* stand on dry ground a few steps outside, facing in; the same for the spring, from its bank */
    const stand = (tx, tz, r0, r1, lift, maxG = null) => `(()=>{ const tx=${tx}, tz=${tz}; let best=null; for(let r=${r0};r<=${r1}&&!best;r++) for(let k=0;k<32&&!best;k++){ const a=k/32*6.283, x=Math.floor(tx+Math.cos(a)*r), z=Math.floor(tz+Math.sin(a)*r); if(x<1||z<1||x>=SX-1||z>=SZ-1) continue; const g=terrainHeights[x+z*SX]; if(g<=SEA) continue; if(${maxG}!==null&&(g>${maxG}||g<${maxG}-6)) continue; if(typeof topOpq!=='undefined'&&topOpq[x+z*SX]>g) continue; if(typeof props!=='undefined'&&props.some(p=>Math.abs(p.cx-x-.5)<3&&Math.abs(p.cz-z-.5)<3)) continue; if(world[IDX(x,g+1,z)]===WATER||world[IDX(x,g+2,z)]===WATER) continue; if(world[IDX(x,g+1,z)]!==AIR||world[IDX(x,g+2,z)]!==AIR) continue; if(CAVES16.cells.has(x+z*SX)) continue; best={x,z,g}; }
      if(!best) return JSON.stringify({none:1}); Object.assign(P,{x:best.x+.5,z:best.z+.5,y:best.g+1.05,vx:0,vy:0,vz:0}); P.yaw=Math.atan2(-(tx+.5-P.x),-(tz+.5-P.z)); P.pitch=${lift}; return JSON.stringify(best); })()`;
    const m0 = await G(`JSON.stringify(CAVES16.mouths[0])`), M = JSON.parse(m0);
    console.log('mouth view', await G(stand(M.x, M.z, 6, 16, -.05, M.f + 2)), m0);
    await page.waitForTimeout(3000); await shot('2-mouth-from-outside.png');
    const S = JSON.parse(await G(`JSON.stringify(CAVES16.spring)`));
    console.log('spring view', await G(stand(S.x - .5, S.z - .5, 3, 10, -.45)));
    await page.waitForTimeout(3000); await shot('3-spring-in-the-pool.png');
    /* in the water over the shaft: the river's current takes him only if the pool's own bed is deep enough to take anyone */
    const dp = JSON.parse(await G(`(()=>{ const S=CAVES16.spring; delete P._swept116; Object.assign(P,{x:S.x-.5,z:S.z-.5,y:S.y1+.1,vx:0,vy:0,vz:0}); return JSON.stringify({bedDeep:S.y1-1<=SEA-3, wrapped:String(st116Deep).includes('spring')}); })()`));
    await page.waitForTimeout(4000);
    dp.swept = await G(`!!P._swept116`); console.log('pool', JSON.stringify(dp));
    ok(dp.wrapped && dp.swept === dp.bedDeep, 'the spring shaft does not make the head pool a drowning current (' + JSON.stringify(dp) + ')');
    await G(`(()=>{ try{ if(P._swept116){ P._swept116.done=1; delete P._swept116; } }catch(_){} const c=CAVES16.chambers[0]; Object.assign(P,{x:c.x+.5,z:c.z+.5,y:c.f+1.05,vx:0,vy:0,vz:0}); return 1; })()`);
    /* the same seed carves the same caves; an old world gets none */
    const D = JSON.parse(await G(`(()=>{ const h=()=>{ let a=0; for(let i=0;i<world.length;i+=7) a=(Math.imul(a,31)+world[i])|0; return a; }; const A=h(), n0=CAVES16.carved, sd=SEED;
      const tv0=HH_TV; generate(sd); const B=h(), n1=CAVES16.carved; generate(sd); const B2=h(), n3=CAVES16.carved; HH_TV=5; generate(sd); const off=!CAVES16.on, n2=CAVES16.carved; HH_TV=tv0;
      return JSON.stringify({ same: B===B2&&n1===n3, n0, n1, off, n2 }); })()`));
    console.log('determinism', JSON.stringify(D));
    ok(D.same && D.n0 === D.n1, 'the same seed carves the same caves (' + D.n0 + ' blocks)');
    ok(D.off && D.n2 === 0, 'a version 5 world gets no caves');
    ok(errors.length === 0, 'no page errors ' + errors.slice(0, 3).join(' | '));
  } catch (e) { ok(false, e.message.split('\n')[0]); }
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS'); clearTimeout(T);
  await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
