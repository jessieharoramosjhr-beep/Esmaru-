/* The clouds of the trade wind (055zzzzzzzzk7, HH.clouds16) and the dead trees after their own kind (055zzzzzzzzk6, HH.deadTrees16), on the virtual Xbox controller.
     clouds  they are drawn, one draw a picture, nothing went wrong; the stick turns her head to the sea and there are clouds in the sky; they are brighter than the sky by day, darker at night;
             they go with the wind; few in still air and calima, many at a front; none of 049's lenses is left
     dead    every kind that dies has its own shape, standing and lying, none too heavy; a standing one stops her, no wider than it looks
   Run from the repository root: node tests/clouds.cjs   (PART=clouds|dead) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.SEED = process.env.SEED || '905357006'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'clouds'), ASKED = (process.env.PART || 'all').split(','), on = p => ASKED[0] === 'all' || ASKED.includes(p); fs.mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 840000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); await page.waitForTimeout(500); if (!o) break; }
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};setInterval(()=>{P.hp=Math.max(P.hp,60);P.stam=Math.max(P.stam||0,60);tod=window.__tod||.42;if(window.__still){WX.kind='clear';WX.rT=WX.sT=WX.fogT=0;WX.r=WX.s=WX.fog=0;WX.next=99}},200);return 1})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); } };
  const size = async big => { await page.setViewportSize(big ? { width: 1280, height: 720 } : { width: 416, height: 234 }); await page.waitForTimeout(120); };
  const shot = async (name, n = 3) => { await size(true); await paint(n); const f = path.join(OUT, name + '.jpg'); await page.screenshot({ path: f, type: 'jpeg', quality: 88, timeout: 120000 }); await size(false); return f; };
  const go = (x, z, tx, tz, pitch = 0) => G(`(()=>{const y=terrainPoint111(${x},${z});P.x=${x};P.z=${z};P.y=(y===null?groundY(Math.floor(${x}),Math.floor(${z}))+1:y)+.01;P.vx=P.vy=P.vz=0;P.onGround=true;P.yaw=Math.atan2(-(${tx}-P.x),-(${tz}-P.z));P.pitch=${pitch};return P.y})()`);
  const pad = (lx, ly, rx, ry) => page.evaluate(a => a.forEach((v, i) => window.__padAxis(i, v)), [lx, ly, rx || 0, ry || 0]);
  const C = 'HH.clouds16', D = 'HH.deadTrees16';
  await size(false); await G('window.__still=true;window.__tod=.42;1'); await go(84, 240, 90, 262, .12); await paint(4); await page.waitForFunction(() => window.__fix111.ev('HH.clouds16.ready'), null, { timeout: 60000 }).catch(() => 0); await paint(2);

  if (on('clouds')) {
    const a = await J(`{err:${C}.err,ready:${C}.ready,draws:${C}.draws,cover:${C}.cover,old:HH.routes1208.state.clouds.length}`); console.log('   ', JSON.stringify(a)); ok(!a.err && a.ready && a.draws > 0, 'the clouds are drawn, nothing went wrong'); ok(a.old === 0, 'the old lenses are gone');
    /* how bright each cloud is against the sky beside it: the same picture with and without them */
    const read = () => J(`(()=>{const g=(window.__rd||(window.__rd=()=>{const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(w*h*4);render(0);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,b);return[w,h,b]}));window.__hold=false;const C=${C};C.on=true;const A=g();C.on=false;const B=g();C.on=true;window.__hold=true;let n=0,up=0,dn=0,sum=0;const[w,h,p]=A,q=B[2];for(let y=(h*.5)|0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,d=(p[i]+p[i+1]+p[i+2]-q[i]-q[i+1]-q[i+2])/3;if(Math.abs(d)>9){n++;sum+=d;d>0?up++:dn++}}return{share:n/(w*h*.5),mean:n?sum/n:0,up,dn}})()`);
    let best = null; for (let k = 0; k < 4; k++) { await go(84, 240, 84 + Math.sin(k * .8 - .4) * 20, 240 + Math.cos(k * .8 - .4) * 20, .22); await paint(1); const r = await read(); if (!best || r.share > best.share) best = { ...r, k }; } console.log('    by day', JSON.stringify(best));
    ok(best.share > .01 && best.share < .75, 'there are clouds over the sea, and sky between them: ' + (best.share * 100).toFixed(1) + ' % of the sky'); ok(best.mean > 0, 'by day they are brighter than the sky behind them');
    await go(84, 240, 84 + Math.sin(best.k * .8 - .4) * 20, 240 + Math.cos(best.k * .8 - .4) * 20, .22); await shot('day');
    { const y0 = await J('P.yaw'); await pad(0, 0, .8, 0); await page.waitForTimeout(700); await pad(0, 0, 0, 0); const y1 = await J('P.yaw'); ok(Math.abs(y1 - y0) > .2, 'the right stick turns her head along the sky (' + (y1 - y0).toFixed(2) + ')'); await paint(1); }
    const w0 = await J(`{dx:${C}.dx,dz:${C}.dz,t:performance.now(),a:WEB16.W.dirFrom}`); await page.waitForTimeout(1500); await paint(3); const w1 = await J(`{dx:${C}.dx,dz:${C}.dz}`), mx = w1.dx - w0.dx, mz = w1.dz - w0.dz, dot = mx * -Math.sin(w0.a) + mz * Math.cos(w0.a); console.log('    moved', mx.toFixed(2), mz.toFixed(2)); ok(dot > 0 && dot > .98 * Math.hypot(mx, mz), 'they go where the wind goes');
    const cover = async set => { await G(`(()=>{const W=WEB16.W;${set};${C}.cover=-1;return 1})()`); await paint(1); return J(`${C}.want`); };
    const trade = await cover("W.reg='trades'"), still = await cover("W.reg='still'"), cal = await cover("W.reg='calima';W.calima=.8"), front = await cover("W.reg='front';W.front=.7"); console.log('    amounts', { trade, still, cal, front }); ok(front > trade && trade > still && still > cal, 'most at a front, then the trade wind, few in still air, hardly any in calima'); await shot('front'); await cover("W.reg='trades';W.front=0;W.calima=0");
    await G('window.__tod=.735;1'); await page.waitForTimeout(400); await go(84, 240, 60, 246, .16); await paint(3); await shot('low-sun');
    ok(!(await J(`${C}.err`)), 'still nothing went wrong ' + (await J(`${C}.err`)));
  }

  if (on('dead')) {
    const r = await J(`(()=>{const o={};for(const k of ['palm119','sabina119','dragon','laurel','heath'])for(const p of ['snag11','fall11'])for(const l of ['','M','L']){const m=ib82Mesh(p+k+l);o[p+k+l]=m?m.n/3|0:0}for(const l of ['','M','L']){const m=ib82Mesh('fall11'+l);o['fall11'+l]=m?m.n/3|0:0}return o})()`); console.log('   ', JSON.stringify(r)); const v = Object.values(r);
    ok(v.length >= 33 && v.every(n => n > 20), 'every kind has its own dead shape, standing and lying, near, middle and far'); ok(v.every(n => n < 7000), 'none too heavy: ' + Math.max(...v)); ok(!(await J(`${D}.err`)), 'nothing went wrong ' + (await J(`${D}.err`)));
    const L = await J(`(()=>{const o=[];for(const t of treeCanopies){if(t.fell||t.gone)continue;const k=plDressTree(t,spOf(t));if(t._phase==='snag')o.push({x:t.x,z:t.z,k:spOf(t),r:t._rad,look:k})}return o.slice(0,60)})()`); console.log('    standing dead', L.length, JSON.stringify(L.slice(0, 4))); ok(L.length > 3 && L.every(t => /snag/.test(t.look) || t.look === 'gone'), 'the dead ones that stand wear it');
    let stopped = 0, tried = 0; for (const t of L.filter(t => t.r > .1).slice(0, 14)) { if (tried >= 3) break; const h = await J(`(()=>{const q=[];for(let a=0;a<6.28;a+=.524){const x=${t.x}+Math.cos(a)*(${t.r}+1.6),z=${t.z}+Math.sin(a)*(${t.r}+1.6),y=terrainPoint111(x,z),y0=terrainPoint111(${t.x},${t.z});if(y!==null&&Math.abs(y-y0)<.45)q.push([x,z,Math.abs(y-y0)])}q.sort((a,b)=>a[2]-b[2]);return q[0]||null})()`); if (!h) continue; tried++;
      await go(h[0], h[1], t.x, t.z, -.1); await paint(2); await page.waitForTimeout(250); let near = 9; await pad(0, -1); for (let i = 0; i < 16; i++) { await page.waitForTimeout(110); near = Math.min(near, await J(`Math.hypot(P.x-${t.x},P.z-${t.z})`)); } await pad(0, 0); console.log('   ', t.k, 'r', t.r.toFixed(2), 'nearest', near.toFixed(2)); if (near > t.r * .7) stopped++; }
    ok(tried > 0 && stopped === tried, 'a dead trunk stops her: ' + stopped + ' of ' + tried);
    { const t = L.find(t => /palm/.test(t.k)) || L[0]; await go(t.x + 6, t.z + 3, t.x, t.z, .45); await shot('dead-' + t.k); }
  }

  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
});
