/* Rooted plants (055zzzzzs, HH.rooted16), on the virtual Xbox controller.
   - Every plant the game sends to the screen, over the whole island, is measured against the ground that is drawn: none hangs in the air.
   - Trees at a brink stand back from it. Nothing grows on the open sea.
   - Roof turf and roof flowers stay on the roofs.
   - A piece of ground dug away takes its tufts down with it.
   - The player walks to a cliff edge with the left stick; pictures in qa/rooted-plants.
   Run: node tests/rooted-plants.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'rooted-plants'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 90000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const press = (b, ms) => page.evaluate(([b, m]) => window.__padPress(b, m), [b, ms || 160]).catch(() => {});
  const axes = a => page.evaluate(a => { window.__pad.axes = a; }, a).catch(() => {});
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 1) break; await press(0, 120); await page.waitForTimeout(2000); }
  ok(await J('ROOT16.on&&!ROOT16.err'), 'the module is loaded without errors ' + JSON.stringify(await J('ROOT16.err')));
  await G(`(()=>{S.mortal16=false;const g=window.__root={rec:[],C:new Map()};
    /* the drawn ground, by 1 m cell */
    g.ground=()=>{g.C.clear();for(const c of chunks){if(!c)continue;const r=meshChunk(c),V=r.V,I=r.I;for(let q=0;q<I.length;q+=3){const a=I[q]*8,b=I[q+1]*8,d=I[q+2]*8,ax=V[a],az=V[a+2],bx=V[b],bz=V[b+2],dx=V[d],dz=V[d+2],D=(bx-ax)*(dz-az)-(dx-ax)*(bz-az);if(Math.abs(D)<1e-7)continue;const t=[ax,V[a+1],az,bx,V[b+1],bz,dx,V[d+1],dz,D];
      for(let X=Math.floor(Math.min(ax,bx,dx));X<=Math.floor(Math.max(ax,bx,dx));X++)for(let Z=Math.floor(Math.min(az,bz,dz));Z<=Math.floor(Math.max(az,bz,dz));Z++){const k=X+Z*SX;let L=g.C.get(k);if(!L)g.C.set(k,L=[]);L.push(t)}}}return g.C.size};
    g.below=(x,y,z)=>{const L=g.C.get(Math.floor(x)+Math.floor(z)*SX);let b=-1e9;if(L)for(const t of L){const u=((x-t[0])*(t[8]-t[2])-(t[6]-t[0])*(z-t[2]))/t[9],v=((t[3]-t[0])*(z-t[2])-(x-t[0])*(t[5]-t[2]))/t[9];if(u<-1e-3||v<-1e-3||u+v>1.001)continue;const h=t[1]+u*(t[4]-t[1])+v*(t[7]-t[1]);if(h<=y+1&&h>b)b=h}return b};
    /* everything queued for the screen from a grid of places over the island, read just before it is drawn */
    g.collect=(step,z0,z1)=>{const fr=frusSphere,fl=ib82Flush,cx=camEx,cz=camEz,cy=camEy;try{frusSphere=()=>true;ib82Flush=()=>{for(const k in IB82.q){const q=IB82.q[k];for(let i=0;i<q.n;i++){const o=i*12,d=q.d;g.rec.push([k,d[o],d[o+1],d[o+2],d[o+5]])}q.n=0}};for(let z=z0;z<z1;z+=step)for(let x=20;x<SX;x+=step){camEx=x;camEz=z;camEy=SEA+20;drawTreesI(90,{sc:[1,1,1],lvl:1},1,40,300,[1,1,1])}}finally{frusSphere=fr;ib82Flush=fl;camEx=cx;camEz=cz;camEy=cy}return g.rec.length};return 1})()`);
  console.log('    ground cells', await J('__root.ground()')); for (let z = 20; z < 320; z += 90) await J(`__root.collect(45,${z},${z + 90})`);
  const R = await J(`(()=>{const o={},by={},P=/^(edge[gfm]116|tuft82|flw82|fern820|brack|shrub82|broom82|mocan16|card|tab|rushS|orch)/,W=/^(pineS|dragS|palmS|laurS|heathS|sabS)/;let trees=0,brink=0,sea=0,roof=0;const seen=new Set(),ex=[],bank=new Set();for(const h of HOME16.tufts.values())for(const b of h.L)bank.add(b.x.toFixed(1)+','+b.z.toFixed(1));   /* the houses' own turf: on the roof and on the earth bank, drawn with the house */
    const low=(x,y,z)=>Math.max(__root.below(x,y,z),__root.below(x+.04,y,z),__root.below(x-.04,y,z),__root.below(x,y,z+.04),__root.below(x,y,z-.04));   /* the drawn triangles have hairline cracks between them */
    const homes=(VALE63.structures||[]).filter(h=>h&&!h.removed),onRoof=(x,y,z)=>homes.some(h=>y>h.y+3&&Math.hypot(x-h.x-MID81-.5,z-h.z-MID81-.5)<WALLR81);   /* the flowers of 013 are planted in the roofs */
    for(const [k,x,y,z,s] of __root.rec){if(/^flw82/.test(k)&&onRoof(x,y,z)){roof++;continue}if(bank.has(x.toFixed(1)+','+z.toFixed(1))){roof++;continue}const id=k.replace(/[ML]$/,'')+x.toFixed(1)+z.toFixed(1);if(seen.has(id))continue;seen.add(id);const p=P.test(k),w=W.test(k);if(!p&&!w)continue;const q=(o[w?'trees':'plants']=o[w?'trees':'plants']||{n:0,air:0}),b=low(x,y,z);q.n++;if(b>-1e8&&y-b>.15){q.air++;const f=k.slice(0,7);by[f]=(by[f]||0)+1;if(by[f]<5)ex.push([k,+x.toFixed(1),+y.toFixed(1),+z.toFixed(1),+(y-b).toFixed(2),+(y-HH.rooted16.at(x,z)).toFixed(2),+(y-terrainHeights[Math.floor(x)+Math.floor(z)*SX]).toFixed(2)])}if(p&&/^edge|^tuft|^flw/.test(k)&&y<SEA+.1)sea++;
      if(w){trees++;let lo=1e9;for(let i=0;i<8;i++){const h=HH.rooted16.at(x+Math.cos(i*.785)*.4,z+Math.sin(i*.785)*.4);lo=Math.min(lo,h===h?h:-9)}if(y-lo>.9)brink++}}return {o,trees,brink,sea,roof,by,ex}})()`);
  console.log('    ', JSON.stringify(R));
  ok(R.o && R.o.plants.n > 20000, 'the whole island was measured (' + (R.o && R.o.plants.n) + ' plants, ' + R.trees + ' trees)');
  ok(R.o && R.o.plants.air <= R.o.plants.n * .001, 'no grass, flower or shrub hangs in the air: ' + (R.o && R.o.plants.air) + ' of ' + (R.o && R.o.plants.n) + ' (before: about one in eight)');
  ok(R.o && R.o.trees.air === 0, 'no tree hangs in the air'); ok(R.brink <= R.trees * .01, 'trees stand back from the brink: ' + R.brink + ' still over it (before: 131)'); ok(R.sea === 0, 'no tuft grows on the sea');
  /* ---------- the roofs keep theirs ---------- */
  const roofs = await J(`(()=>{const h=(VALE63.structures||[]).find(h=>h.style82&&!h.removed);if(!h)return -1;const cx=camEx,cz=camEz,cy=camEy,fr=frusSphere,fl=ib82Flush;let n=0;try{camEx=h.x+4;camEz=h.z+4;camEy=surfaceY(h.x,h.z)+6;frusSphere=()=>true;ib82Flush=()=>{for(const k in IB82.q){const q=IB82.q[k];if(/^(edge|flw)/.test(k))for(let i=0;i<q.n;i++)if(q.d[i*12+1]>h.y+3&&Math.hypot(q.d[i*12]-h.x-4,q.d[i*12+2]-h.z-4)<9)n++;q.n=0}};drawTreesI(90,{sc:[1,1,1],lvl:1},1,40,300,[1,1,1])}finally{camEx=cx;camEz=cz;camEy=cy;frusSphere=fr;ib82Flush=fl}return n})()`);
  ok(roofs > 10, 'turf still grows on the roofs (' + roofs + ' tufts on one)');
  /* ---------- ground dug away takes its tufts down ---------- */
  const dug = await J(`(()=>{const it=__root.rec.find(r=>/^edgeg116/.test(r[0])&&r[2]>SEA+2&&terrainHeights[Math.floor(r[1])+Math.floor(r[3])*SX]>SEA+2&&HH.rooted16.at(r[1],r[3])>SEA+2);if(!it)return null;const x=Math.floor(it[1]),z=Math.floor(it[3]),y0=HH.rooted16.at(it[1],it[3]),keep=[];for(let a=-2;a<3;a++)for(let b=-2;b<3;b++){const h=terrainHeights[x+a+(z+b)*SX];for(let y=h;y>h-3;y--){keep.push([x+a,y,z+b,world[IDX(x+a,y,z+b)]]);setBlock(x+a,y,z+b,0)}}meshChunk(chunks[Math.floor(x/CH)+Math.floor(z/CH)*NCX]);const y1=HH.rooted16.at(it[1],it[3]),drawn=HH.rooted16.foot(it[0],it[1],it[2],it[3],1);for(const k of keep)setBlock(k[0],k[1],k[2],k[3]);meshChunk(chunks[Math.floor(x/CH)+Math.floor(z/CH)*NCX]);return [y0,y1,drawn,HH.rooted16.at(it[1],it[3])]})()`);
  console.log('    dug', JSON.stringify(dug)); ok(dug && (dug[1] === null || dug[0] - dug[1] > 1), 'the ground under a tuft is read again when it is dug');
  /* ---------- to the edge on the left stick, and pictures ---------- */
  const E = await J(`(()=>{const L=[];for(let z=14;z<SZ-14;z+=3)for(let x=14;x<SX-14;x+=3){const h=terrainHeights[x+z*SX];if(h<SEA+5)continue;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const d=h-terrainHeights[x+dx*4+(z+dz*4)*SX];let flat=true;for(let s=1;s<7;s++)if(Math.abs(terrainHeights[x-dx*s+(z-dz*s)*SX]-h)>1||world[IDX(x-dx*s,terrainHeights[x-dx*s+(z-dz*s)*SX]+1,z-dz*s)])flat=false;if(d>5&&flat&&!L.some(l=>Math.hypot(l[0]-x,l[1]-z)<34))L.push([x+.5,z+.5,Math.atan2(-dx,-dz),d])}}return L.sort((a,b)=>b[3]-a[3]).slice(0,4)})()`);
  ok(Array.isArray(E) && E.length > 0, 'there are cliff edges with ground to walk on'); await G('S.autoPerf=false;perfApply();S.camera63="first";tod=.36;1');
  for (let i = 0; i < (E || []).length; i++) { const e = E[i]; await G(`(()=>{const x=${e[0]}+Math.sin(${e[2]})*5,z=${e[1]}+Math.cos(${e[2]})*5;P.x=x;P.z=z;P.y=surfaceY(x,z)+.05;P.vx=P.vy=P.vz=0;P.yaw=${e[2]};P.pitch=-.34;tod=.36;return 1})()`); await page.waitForTimeout(2500);
    const a = await J('[P.x,P.z]'); let b = a; for (let k = 0; k < 14 && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.6; k++) { await axes([0, -1, 0, 0]); await page.waitForTimeout(500); b = await J('[P.x,P.z]'); } await axes([0, 0, 0, 0]); if (!i) ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > .3, 'the player walks toward the edge on the left stick'); await page.waitForTimeout(3500); await page.screenshot({ path: path.join(OUT, 'edge-' + (i + 1) + '.png') }); }
  { const L = await J(`ERRLOG.map(e=>e.m+' @ '+e.w)`) || []; for (const e of L) console.log('    problem log: ' + e); ok(!L.length, 'the game wrote nothing in its own problem log'); }
  ok(!errors.length, 'no page errors' + (errors.length ? ' ' + errors.slice(0, 3).join(' | ') : ''));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR ' + (e && e.message)); process.exit(1); });
