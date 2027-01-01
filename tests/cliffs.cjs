/* Cliffs and cave mouths (055zzzzzk MOUTH16, 055zzzzzl CRAG16), on the virtual Xbox controller.
   - The rock is there, baked once, with no errors, and nothing runs again while the player stands still.
   - No daylight through the hill: no line of sight reaches the heart of the rock (a block with rock on every side) without meeting a face that looks at you.
   - The player walks into a lava tube through its mouth with the left stick; the boulders beside the way do not stop them.
   - A block dug out of a cliff changes the rock that is drawn.
   - Pictures in qa/cliffs.
   Run: node tests/cliffs.cjs   (SEED=… for another island) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.SEED = process.env.SEED || '905357006';   /* one island, so that a failure can be had again; until 1 Jan 2027 every run took another one */
process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'cliffs'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 90000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const press = (b, ms) => page.evaluate(([b, m]) => window.__padPress(b, m), [b, ms || 160]).catch(() => {});
  const axes = a => page.evaluate(a => { window.__pad.axes = a; }, a).catch(() => {});
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 1) break; await press(0, 120); await page.waitForTimeout(2000); }
  ok(await J(`MOUTH16.on&&CRAG16.on&&!MOUTH16.err&&!CRAG16.err`), 'the rock modules are loaded without errors ' + JSON.stringify(await J('[MOUTH16.err,CRAG16.err]')));
  await G(`(()=>{tod=.30;S.mortal16=false;
    /* the island's drawn faces round here, once */
    window.__faces=(x,z)=>{const T=[];for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const c=chunks[Math.floor(x/CH)+dx+(Math.floor(z/CH)+dz)*NCX];if(!c||Math.abs(c.cx-Math.floor(x/CH)-dx)>0)continue;const r=meshChunk(c),V=r.V,I=r.I;for(let q=0;q<I.length;q+=3){const a=I[q]*8,b=I[q+1]*8,d=I[q+2]*8;T.push(V[a],V[a+1],V[a+2],V[b],V[b+1],V[b+2],V[d],V[d+1],V[d+2])}}return new Float32Array(T)};
    /* nearest face that looks at us along a ray */
    window.__hit=(T,o,d)=>{let best=1e9;for(let q=0;q<T.length;q+=9){const e1x=T[q+3]-T[q],e1y=T[q+4]-T[q+1],e1z=T[q+5]-T[q+2],e2x=T[q+6]-T[q],e2y=T[q+7]-T[q+1],e2z=T[q+8]-T[q+2],px=d[1]*e2z-d[2]*e2y,py=d[2]*e2x-d[0]*e2z,pz=d[0]*e2y-d[1]*e2x,det=e1x*px+e1y*py+e1z*pz;if(det<1e-9)continue;const tx=o[0]-T[q],ty=o[1]-T[q+1],tz=o[2]-T[q+2],u=(tx*px+ty*py+tz*pz)/det;if(u<-1e-4||u>1.0001)continue;const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(d[0]*qx+d[1]*qy+d[2]*qz)/det;if(v<-1e-4||u+v>1.0001)continue;const t=(e2x*qx+e2y*qy+e2z*qz)/det;if(t>.05&&t<best)best=t}return best};
    window.__holes=(x,y,z,yaw,p0,p1)=>{const T=__faces(x,z),o=[x,y,z],out=[];let n=0;for(let i=0;i<22;i++)for(let j=0;j<14;j++){const a=yaw+(i/21-.5)*1.5,p=p0+(p1-p0)*j/13,d=[-Math.sin(a)*Math.cos(p),Math.sin(p),-Math.cos(a)*Math.cos(p)];let heart=0,cave=false;for(let t=.4;t<26;t+=.1){const X=Math.floor(x+d[0]*t),Y=Math.floor(y+d[1]*t),Z=Math.floor(z+d[2]*t);if(!inB(X,Y,Z))break;if(CAVES16.openAll&&CAVES16.openAll.has(IDX(X,Y,Z)))cave=true;
      /* the heart of the hill: rock with rock on every side of it. The skin may be rounder than its blocks, but nobody may see in this far */
      let deep=true;for(let a=-1;a<2&&deep;a++)for(let b=-1;b<2&&deep;b++)for(let c=-1;c<2&&deep;c++){const q=X+a,w=Y+b,e=Z+c;if(!inB(q,w,e)||w>terrainHeights[q+e*SX]||!TC_GROUND112.has(world[IDX(q,w,e)]))deep=false}if(deep){heart=t;break}}if(!heart||cave)continue;n++;if(__hit(T,o,d)>heart+.2)out.push([+a.toFixed(2),+p.toFixed(2),+heart.toFixed(1)])}return{n,out}};return 1})()`);

  /* ---------- no daylight through the hill ---------- */
  const mouths = await J('CAVES16.mouths.map(m=>[m.x,m.z,m.f,m.dx,m.dz])'); ok(Array.isArray(mouths) && mouths.length > 0, 'the island has lava tubes that open to the air (' + (mouths || []).length + ')');
  for (let i = 0; i < (mouths || []).length; i++) { const m = mouths[i], x = m[0] + .5 + m[3] * 4.5, z = m[1] + .5 + m[4] * 4.5;
    const h = await J(`__holes(${x},surfaceY(${x},${z})+1.62,${z},${Math.atan2(m[3], m[4])},-.25,1.05)`); console.log('    mouth', i, JSON.stringify(h)); ok(h && h.n > 60 && h.out.length <= h.n * .01, 'mouth ' + (i + 1) + ': rock wherever the hill is, ' + (h && h.out ? h.out.length : '?') + ' gaps in ' + (h && h.n) + ' lines of sight');
    await G(`(()=>{P.x=${x};P.z=${z};P.y=surfaceY(P.x,P.z);P.vx=P.vy=P.vz=0;P.yaw=${Math.atan2(m[3], m[4])};P.pitch=.16;return 1})()`); await page.waitForTimeout(6000); await page.screenshot({ path: path.join(OUT, 'mouth-' + (i + 1) + '.png') }); }
  /* the tallest cliffs of the island, each seen from its own foot */
  const cl = await J(`(()=>{const L=[];for(let z=12;z<SZ-12;z+=2)for(let x=12;x<SX-12;x+=2){const h=terrainHeights[x+z*SX];if(h<SEA)continue;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){let r=0;for(let s=1;s<5;s++)r=Math.max(r,terrainHeights[x-dx*s+(z-dz*s)*SX]-h);if(r<7||!HH.crags16.ours(x-dx*3,z-dz*3))continue;const ex=x+dx*5,ez=z+dz*5,e=terrainHeights[ex+ez*SX];if(Math.abs(e-h)>2||e<SEA)continue;L.push([ex+.5,ez+.5,Math.atan2(dx,dz),r])}}L.sort((a,b)=>b[3]-a[3]);const o=[];for(const c of L)if(o.length<3&&!o.some(q=>Math.hypot(q[0]-c[0],q[1]-c[1])<24))o.push(c);return o})()`);
  console.log('    cliffs', JSON.stringify(cl)); ok(Array.isArray(cl) && cl.length > 0, 'there are cliffs to stand under');
  for (let i = 0; i < (cl || []).length; i++) { const c = cl[i], h = await J(`__holes(${c[0]},surfaceY(${c[0]},${c[1]})+1.62,${c[1]},${c[2]},-.2,1)`); console.log('    cliff', i, JSON.stringify(h)); ok(h && h.n > 40 && h.out.length <= h.n * .01, 'cliff ' + (i + 1) + ' (' + c[3] + ' m): ' + (h && h.out ? h.out.length : '?') + ' gaps in ' + (h && h.n) + ' lines of sight');
    await G(`(()=>{P.x=${c[0]};P.z=${c[1]};P.y=surfaceY(P.x,P.z);P.vx=P.vy=P.vz=0;P.yaw=${c[2]};P.pitch=.3;return 1})()`); await page.waitForTimeout(6000); await page.screenshot({ path: path.join(OUT, 'cliff-' + (i + 1) + '.png') }); }
  /* the sides of blocks under a tree, drawn down to the slope in front of them, hung over the sea as pale blades standing on their heads (1 Jan 2027) */
  const bl = await J(`(()=>{let n=0;const at=[];for(const c of chunks){if(!c)continue;const r=meshChunk(c),V=r.V,I=r.I,e=r.q16===undefined?I.length:r.q16;for(let q=0;q<e;q+=6){let lo=1e9;for(let k=0;k<6;k++)lo=Math.min(lo,I[q+k]);const o=lo*8;if(!(V[o+3]>=0))continue;let v=-1,ax=1,az=1;for(let k=0;k<4;k++){v=Math.max(v,V[o+k*8+4]);if(Math.abs(V[o+k*8]-V[o])>1e-3)ax=0;if(Math.abs(V[o+k*8+2]-V[o+2])>1e-3)az=0}if(ax===az)continue;let b=1e9,t=-1e9;for(let k=0;k<4;k++){const y=V[o+k*8+1];if(V[o+k*8+4]>v-.02)b=Math.min(b,y);else t=Math.max(t,y)}if(t<b-.02){n++;if(at.length<5)at.push([V[o]|0,b|0,V[o+2]|0])}}}return[n,at]})()`); ok(bl && bl[0] === 0, 'no side of a block hangs upside down in front of a cliff: ' + JSON.stringify(bl));
  const st = await J('[CRAG16.tris,CRAG16.chunks,+CRAG16.ms.toFixed(0),MOUTH16.tris]'); console.log('    crags', JSON.stringify(st)); await G(`(()=>{window.__mc={};const m=meshChunk;meshChunk=function(c){const k=c.cx+','+c.cz;window.__mc[k]=(window.__mc[k]||0)+1;return m.apply(this,arguments)};return 1})()`); await page.waitForTimeout(9000);
  /* far ground may still be coming in for the first time; no piece of it is baked twice while he stands still */
  const mc = await J('window.__mc'); console.log('    baked while standing still', JSON.stringify(mc)); ok(mc && Object.values(mc).every(n => n < 2) && Object.keys(mc).length < 24, 'the rock is baked once, not every frame');

  /* ---------- in through the mouth on the left stick ---------- */
  const m = mouths[0], yaw = Math.atan2(m[3], m[4]);
  await G(`(()=>{P.x=${m[0] + .5 + m[3] * 3.4};P.z=${m[1] + .5 + m[4] * 3.4};P.y=surfaceY(P.x,P.z);P.vx=P.vy=P.vz=0;P.yaw=${yaw};P.pitch=0;return 1})()`); await page.waitForTimeout(1500);
  let inside = false; for (let i = 0; i < 26 && !inside; i++) { await axes([0, -1, 0, 0]); await page.waitForTimeout(800); inside = await J(`(CAVES16.openAll.has(IDX(Math.floor(P.x),Math.floor(P.y+.6),Math.floor(P.z)))&&((P.x-${m[0] + .5})*${m[3]}+(P.z-${m[1] + .5})*${m[4]})<-1.5)`) === true; } await axes([0, 0, 0, 0]);
  console.log('    at', JSON.stringify(await J('[P.x,P.y,P.z].map(v=>+v.toFixed(1))'))); ok(inside, 'the player walks in through the mouth on the left stick'); await page.waitForTimeout(3000); await page.screenshot({ path: path.join(OUT, 'inside.png') });

  /* ---------- a block dug out ---------- */
  const dug = await J(`(()=>{const c=${JSON.stringify((cl || [])[0] || null)};if(!c)return null;let x=Math.floor(c[0]),z=Math.floor(c[1]);const dx=-Math.round(Math.sin(c[2])),dz=-Math.round(Math.cos(c[2]));const h=terrainHeights[x+z*SX];let n=0;while(n++<12&&terrainHeights[x+z*SX]<h+4){x+=dx;z+=dz}const k=chunks[Math.floor(x/CH)+Math.floor(z/CH)*NCX],sum=()=>{const r=meshChunk(k);let s=0;for(let i=0;i<r.V.length;i+=8)s+=r.V[i]*3+r.V[i+1]*7+r.V[i+2]*11;return[r.I.length,Math.round(s)]};const a=sum();const y=terrainHeights[x+z*SX];for(let q=0;q<3;q++)setBlock(x,y-q,z,0);terrainHeights[x+z*SX]=y-3;const b=sum();return[a,b,CRAG16.err]})()`);
  console.log('    dug', JSON.stringify(dug)); ok(dug && (dug[0][0] !== dug[1][0] || dug[0][1] !== dug[1][1]) && !dug[2], 'digging into a cliff changes the rock that is drawn');
  ok(await J('!MOUTH16.err&&!CRAG16.err'), 'no errors in the rock ' + JSON.stringify(await J('[MOUTH16.err,CRAG16.err]')));
  { const L = await J(`ERRLOG.map(e=>e.m+' @ '+e.w)`) || []; for (const e of L) console.log('    problem log: ' + e); ok(!L.length, 'the game wrote nothing in its own problem log'); }
  ok(!errors.length, 'no page errors' + (errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR ' + (e && e.message)); process.exit(1); });
