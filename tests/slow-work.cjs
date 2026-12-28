/* What is worked out for the whole island, a little in every picture (055zzzzzzza, and ground() in 049), on the virtual Xbox controller in the open world. Work sheet 58, docs/PERFORMANCE.md.
     1. the ground's height map made in strips is the very map 031 makes in one go, to the last bit, and the strip you stand in comes first;
     2. so is the lie of the fog, and it is left alone while no ground was raised or dug;
     3. a change of the world (something put down) no longer sends the ground under every house to be built again; a new floor, a road or another number of buildings still does;
     4. while things change every second you can walk on, and no picture gives this work more than its few thousandths of a second.
   Run: node tests/slow-work.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 600000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).catch(() => false))) b.click(); return true; }).catch(() => false); if (!open) break; await wait(700); } };
  for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  await clear();
  /* nothing is painted by the graphics card from here on: this is about the work before it */
  await page.evaluate(() => { const P = WebGLRenderingContext.prototype; for (const k of ['drawArrays', 'drawElements']) P[k] = function () {}; });
  const on = await J('({on:HH.slow16.on,err:HH.slow16.err,made:!!L116.hnTex,fog:!!FOG119.htex})'); console.log('   ', JSON.stringify(on)); ok(on.on && !on.err && on.made && on.fog, 'the ground and the fog have their maps, and the work is shared out');
  for (let i = 0; i < 60 && await J('dirtyChunks.size') > 0; i++) await wait(1000);

  /* 1. a listener on the calls that send maps to the graphics chip: the old way sends one of the whole island, the new one twenty strips */
  const same = await J(`(()=>{const N=SX,A={},P=WebGLRenderingContext.prototype,t2=P.texImage2D,ts=P.texSubImage2D,strips=[];
    P.texImage2D=function(){const d=arguments[8];if(arguments[3]===N&&arguments[4]===N&&d)A.old=new Uint8Array(d);return t2.apply(this,arguments)};P.texSubImage2D=function(){const d=arguments[8];if(arguments[4]===N&&arguments[5]===16&&d){A.neu=A.neu||new Uint8Array(N*N*4);A.neu.set(d,arguments[3]*N*4);strips.push(arguments[3]/16)}return ts.apply(this,arguments)};
    try{const M=HH.slow16;M.finish();worldVer++;L116.hnT=-1e9;let a=performance.now();M.whole();const whole=performance.now()-a;worldVer++;L116.hnT=-1e9;l116HeightTex();const started=M.busy();a=performance.now();M.finish();const cut=performance.now()-a;let d=0;for(let i=0;i<A.old.length;i++)if(A.old[i]!==A.neu[i])d++;
      const flat=A.neu.filter((x,i)=>i%4===3&&x!==255).length;return{d,of:A.old.length,strips,me:Math.floor(P.z/16),whole:Math.round(whole),cut:Math.round(cut),started,shaded:flat}}finally{P.texImage2D=t2;P.texSubImage2D=ts}})()`);
  console.log('    ground', JSON.stringify(same)); const row = await J('Math.floor(P.z/16)');
  ok(same.d === 0 && same.started && same.strips.length === same.of / (320 * 16 * 4) && new Set(same.strips).size === same.strips.length && same.shaded > 100, 'made in ' + same.strips.length + ' strips it is the very same map, open sky and all'); ok(same.strips[0] === row, 'and the strip you stand in comes first');

  /* 2. the fog: a hill raised by hand, then taken down again */
  const fog = await J(`(()=>{const M=HH.slow16,P=WebGLRenderingContext.prototype,ts=P.texSubImage2D;let neu=null;P.texSubImage2D=function(){if(arguments[4]===SX&&arguments[5]===SZ&&arguments[8])neu=new Uint8Array(arguments[8]);return ts.apply(this,arguments)};
    try{M.finish();const n0=M.fogSame,f0=M.fog;worldVer++;FOG119.hT=-1e9;fog9Tex();const left=M.fogSame-n0,idle=!M.busy();const hill=[];for(let z=100;z<112;z++)for(let x=100;x<112;x++){const i=x+z*SX;hill.push([i,terrainHeights[i]]);terrainHeights[i]=Math.min(SY-2,Math.max(SEA+3,terrainHeights[i]+4))}
      let o;try{worldVer++;FOG119.hT=-1e9;fog9Tex();const began=M.busy();M.finish();const old=fog9Map();let d=0;for(let i=0;i<old.length;i++)if(old[i]!==neu[i])d++;o={left,idle,began,made:M.fog-f0,d,of:old.length}}finally{for(const [i,h] of hill)terrainHeights[i]=h;worldVer++;FOG119.hT=-1e9;fog9Tex();M.finish()}return o}finally{P.texSubImage2D=ts}})()`);
  console.log('    fog', JSON.stringify(fog)); ok(fog.left === 1 && fog.idle, 'while no ground is raised or dug the fog keeps its map'); ok(fog.began && fog.made === 1 && fog.d === 0, 'a hill raised: made row by row it is the very same map');

  /* 3. which pieces of ground are sent to be built again */
  const sent = await J(`(()=>{const near=()=>{const s=new Set(dirtyChunks);dirtyChunks.clear();return s.size},hold=buildChunkNow;buildChunkNow=()=>{};try{buildBudget();dirtyChunks.clear();
    worldVer++;buildBudget();/* buildBudget builds up to its time, and what it built is taken off: so count what goes in */const seen=new Set(),add=dirtyChunks.add;dirtyChunks.add=function(i){seen.add(i);return add.call(this,i)};
    try{worldVer++;buildBudget();const lamp=seen.size;seen.clear();const all=lots.filter(l=>BP_DEF[l.plan]&&['done','site'].includes(l.state)).length;
      net.ver++;buildBudget();const road=seen.size;seen.clear();return{lamp,road,buildings:all,homes:(VALE63.structures||[]).filter(h=>!h.removed).length}}finally{delete dirtyChunks.add}}finally{buildChunkNow=hold}})()`);
  console.log('    pieces of ground', JSON.stringify(sent)); ok(sent.lamp === 0, 'something put down or lit sends no ground under any house to be built again'); if (sent.buildings) ok(sent.road > 0, 'a road does, as before'); else console.log('    (no finished building of the town here yet: nothing to send for a road)');

  /* 4. a second of walking, something changed every second */
  await page.evaluate(() => window.__padAxis(1, -1)); const p0 = await J('[P.x,P.z]'), g0 = await J('HH.slow16.ground'); await J('(HH.slow16.most=0)'); for (let i = 0; i < 12; i++) { await G('worldVer++;0'); await page.evaluate(x => window.__padAxis(2, x), [0, .5, 0, -.5][i % 4]); await wait(1000); }
  await page.evaluate(() => { window.__padAxis(1, 0); window.__padAxis(2, 0); }); const w = await J(`({ground:HH.slow16.ground-${g0},most:+HH.slow16.most.toFixed(1),err:HH.slow16.err,on:HH.slow16.on,moved:+Math.hypot(P.x-${p0[0]},P.z-${p0[1]}).toFixed(1)})`); console.log('    walking', JSON.stringify(w));
  for (let i = 0; i < 30 && w.ground < 1; i++) { await wait(1000); w.ground = await J(`HH.slow16.ground-${g0}`); }
  ok(w.on && !w.err && w.ground >= 1, 'while things keep changing the map is made again and again, a little at a time'); ok(w.most < 25, 'the longest such piece of work in one picture: ' + w.most + ' ms');
  ok(!errors.length, 'no page errors ' + JSON.stringify(errors.slice(0, 2)));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e && e.message)); process.exit(1); });
