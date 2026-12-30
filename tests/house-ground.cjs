/* The land runs up to the stone houses (055zzzzzzzs HH.underBank16, 012 valeBank16, 055zzzzzl, 038), on the virtual Xbox controller. Jessie, 30 Dec 2026: "Look for any floating plants, houses, stones, objects, and
   fix that! Make sure to fill in any and mesh everything naturally and add natural and great collisions. For example many off the house paths/steps float".
     holes    the finder (tools/place) goes round every house of the village: nowhere can one look in under the bank or the steps
     as it was   with the raised land switched off the same finder finds the holes: the check sees what it is there to see
     feet     what is drawn is what one stands on, all round every house
     stones   the loose stones of the island are dug into the slope they lie on
     climb    a body is walked up to every house from 36 sides and is nowhere held up by a lip nobody sees
     pad      behind three houses the stick walks her up the slope to the wall: she never sinks in, never hangs in the air, the stones stop her where they are drawn, her eye stays by her head; and in by the door
     paint    rock is painted only where the land as drawn is steep
   Run from the repository root: node tests/house-ground.cjs   (PART=holes|feet|stones|climb|pad|paint|look for one) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.env.SEED = process.env.SEED || '905357006';   /* the story's own island; SEED=… for another */  process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'house-ground'), PART = process.env.PART || 'all', on = p => PART === 'all' || PART === p; fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 600000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await page.waitForTimeout(250); }
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};setInterval(()=>{P.hp=Math.max(P.hp,60);P.stam=Math.max(P.stam||0,60);tod=.4},500);return 1})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); } };
  /* the game changes the size of its picture now and then, and an emptied canvas is black: then once more */
  const shot = async (name, n = 3) => { for (let k = 0; k < 4; k++) { await paint(n); const a = await G('gl.canvas.width'); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 120000 }); if (a === await G('gl.canvas.width') && fs.statSync(path.join(OUT, name + '.jpg')).size > 60000) break; } };
  const go = (x, z, tx, tz) => G(`(()=>{const y=terrainPoint111(${x},${z});P.x=${x};P.z=${z};P.y=(y===null?groundY(Math.floor(${x}),Math.floor(${z}))+1:y)+.01;P.vx=P.vy=P.vz=0;P.onGround=true;P.yaw=Math.atan2(-(${tx}-P.x),-(${tz}-P.z));P.pitch=-.32;return 1})()`);
  await page.waitForTimeout(1000);
  /* the settlers' things step aside while the island is still hers: for this test they are there */
  await G(`(()=>{const C=HH.common16;if(C&&C.hidden&&C.back)C.back();return 1})()`);
  const walk = async (x, z, tx, tz, ms) => { await go(x, z, tx, tz); await G('(()=>{window.__near=99;clearInterval(window.__nt);window.__nt=setInterval(()=>{const p=window.__had;if(p)window.__near=Math.min(window.__near,Math.hypot(P.x-p.cx,P.z-p.cz))},8);return 1})()'); await page.evaluate(() => window.__padAxis(1, -1)); if (ms > 0) await page.waitForTimeout(ms); else { /* until she has stood still for a second: a slow machine only takes longer */ let q = null, still = 0; const t = Date.now(); while (Date.now() - t < -ms && still < 4) { await page.waitForTimeout(250); const p = await J('[P.x,P.z]'); still = q && Math.hypot(p[0] - q[0], p[1] - q[1]) < .03 ? still + 1 : 0; q = p; } } await page.evaluate(() => window.__padAxis(1, 0)); await page.waitForTimeout(150); return J('[P.x,P.z,P.y]'); };
  await G(fs.readFileSync(path.join(__dirname, '..', 'tools', 'place', 'floating-page.js'), 'utf8') + ';0');
  await paint(3);
  const HOUSES = `VALE63.structures.filter(h=>h&&h.style82&&!h.removed&&Math.hypot(h.x+4.5-168,h.z+4.5-168)<44)`;
  const look = async () => J(HOUSES + `.map(h=>{const R=__float.house(h);let a=0,b=0;for(const q of R.holes){if(q.open>a)a=q.open;b+=q.open}return{n:h.name||h.kind,worst:+a.toFixed(2),all:+b.toFixed(2),at:R.at.slice(0,2)}})`);

  if (on('holes')) {
    const r = await look(); console.log('   ', JSON.stringify(r)); ok(r.length >= 6 && r.every(h => h.worst < .5), 'nowhere can one look in under a house (the widest gap ' + Math.max(...r.map(h => h.worst)) + ' m2)');
    await G(`(()=>{const M=HH.underBank16;M.bedOn=false;M.remake();for(let i=0;i<chunks.length;i++)if(chunks[i]&&Math.hypot(chunks[i].cx*CH+CH/2-168,chunks[i].cz*CH+CH/2-168)<70)dirtyChunks.add(i);return 1})()`); await page.waitForFunction(() => { window.__paint = true; return window.__fix111.ev('dirtyChunks.size') === 0; }, null, { timeout: 90000, polling: 250 }); const was = await look(); console.log('    without it', JSON.stringify(was)); ok(Math.max(...was.map(h => h.worst)) > 1.5, 'without the raised land there are holes, and they are found (' + Math.max(...was.map(h => h.worst)) + ' m2)');
    await G(`(()=>{const M=HH.underBank16;M.bedOn=true;M.remake();for(let i=0;i<chunks.length;i++)if(chunks[i]&&Math.hypot(chunks[i].cx*CH+CH/2-168,chunks[i].cz*CH+CH/2-168)<70)dirtyChunks.add(i);return 1})()`); await page.waitForFunction(() => { window.__paint = true; return window.__fix111.ev('dirtyChunks.size') === 0; }, null, { timeout: 90000, polling: 250 }); const back = await look(); ok(back.every(h => h.worst < .5), 'put back, they are closed again: a house that comes or goes takes its ground with it');
  }

  if (on('feet')) {
    const r = await J(`(()=>{const o={n:0,off:0,worst:0,at:null,err:HH.underBank16.err};for(const h of ${HOUSES}){const cx=h.x+MID81+.5,cz=h.z+MID81+.5;for(let k=0;k<72;k++)for(let r=8.9;r<13;r+=.37){const a=k/72*6.2832,x=cx+Math.sin(a)*r,z=cz+Math.cos(a)*r,y=terrainPoint111(x,z),d0=HH.rooted16.at(x,z),d=Math.max(d0,HH.underBank16.bank(x,z));/* the bank of the house lies over the land */if(y===null||d!==d||!natCol(Math.floor(x),Math.floor(z))||HH.crags16.steep(Math.floor(x),Math.floor(z))&&!HH.underBank16.raised(Math.floor(x),Math.floor(z)))continue;o.n++;const e=Math.abs(y-d);if(e>.12)o.off++;if(e>o.worst){o.worst=+e.toFixed(2);o.at=[+(x-cx).toFixed(1),+(z-cz).toFixed(1),h.name]}}}return o})()`);
    console.log('   ', JSON.stringify(r)); ok(!r.err && r.n > 800 && r.off / r.n < .02, 'what is drawn round the houses is what one stands on (' + r.off + ' of ' + r.n + ' places differ by more than a hand)');
  }

  /* the island's loose stones lie in the ground: the rim of none of them is more than a hand over the ground that is drawn (152 of 588 were, some by a metre) */
  if (on('stones')) {
    const r = await J(`(()=>{const o={n:0,hang:0,steep:0,worst:0,at:null},at=HH.rooted16.at;for(const g of SC82.grid.values())for(const it of g.items){if(it.k!=='rock')continue;const y0=at(it.x,it.z);if(y0!==y0)continue;gcValid82(it);if(it.steep)o.steep++;if(!it.ok)continue;o.n++;let lo=9e9;for(let a=0;a<6.2;a+=.785){const y=at(it.x+Math.cos(a)*.6*it.s,it.z+Math.sin(a)*.6*it.s);if(y===y&&y<lo)lo=y}const gap=it.y-lo;if(gap>.10)o.hang++;if(gap>o.worst){o.worst=+gap.toFixed(2);o.at=[+it.x.toFixed(1),+it.z.toFixed(1),+it.s.toFixed(2)]}}return o})()`);
    console.log('   ', JSON.stringify(r)); ok(r.n > 150 && !r.hang, 'no loose stone sticks out into the air: ' + r.n + ' stones, the worst rim ' + r.worst + ' m over the ground; ' + r.steep + ' places are too steep to hold one');
  }

  /* a body is walked up to every house from 36 sides in steps of 5.5 cm. Where it gets to the stones it must have gone at her own pace, unless something stands in the way: a lip nobody sees in the ground under the feet shows as creeping */
  if (on('climb')) {
    const r = await J(`(()=>{const o={n:0,there:0,creep:0,worst:0,at:null};const log=(x,y,z)=>{/* a tree or a candelabra plant in the way */for(let k=0;k<9;k++){const b=get(Math.floor(x+(k%3-1)*.4),Math.floor(y),Math.floor(z+((k/3|0)-1)*.4));if(b===LOG||b===LEAVES)return true}return false};for(const h of ${HOUSES}){const cx=h.x+MID81+.5,cz=h.z+MID81+.5;for(let k=0;k<36;k++){const a=.45+k/35*(6.2832-.9),e={x:cx+Math.sin(a)*9,z:cz+Math.cos(a)*9,y:0,onGround:true,vx:0,vy:0,vz:0,hw:.3,h:1.7},s=terrainSupport111(e.x,e.z,.3);if(s===null)continue;e.y=s+.01;o.n++;let slow=0,run=0,d=9;for(let q=0;q<220&&d>5.6;q++){const dx=(cx-e.x)/d*.055,dz=(cz-e.z)/d*.055;moveBody(e,dx,-.05,dz,.3,1.7);const w=Math.hypot(e.x-cx,e.z-cz);if(d-w<.02&&!props.some(p=>Math.abs(p.cx-e.x)<1&&Math.abs(p.cz-e.z)<1)&&!HH.solid16.hit(e.x+dx,e.y,e.z+dz,.3,1.7)&&!log(e.x,e.y+1,e.z))run++;else run=0;slow=Math.max(slow,run);d=w}if(d>5.6)continue;o.there++;if(slow>6)o.creep++;if(slow>o.worst){o.worst=slow;o.at=[h.name||h.kind,+a.toFixed(2)]}}}return o})()`);
    console.log('   ', JSON.stringify(r)); ok(r.there > r.n * .4 && !r.creep, 'nobody creeps on the bank of a house: ' + r.there + ' of ' + r.n + ' ways lead to the stones, the slowest place holds one up for ' + r.worst + ' steps');
  }

  if (on('pad')) {
    const H = await J(HOUSES + `.map(h=>[h.name||h.kind,h.x+MID81+.5,h.z+MID81+.5,h.y+1,h.broken81|0])`); let k = 0;
    /* what is watched while she walks: does she sink in, does she hang in the air (nearer than 7.6 m she stands on the bank, whose edge is rounder than her foot), and where her eye is when the wall stops her */
    const watch = h => G(`(()=>{window.__dip=0;window.__air=0;window.__n=0;clearInterval(window.__di);window.__di=setInterval(()=>{const r=Math.hypot(P.x-(${h[1]}),P.z-(${h[2]}));const y=terrainPoint111(P.x,P.z),g=Math.max(y===null?-1e9:y,HH.underBank16.bank(P.x,P.z));if(g<-1e8)return;window.__n++;window.__dip=Math.min(window.__dip,P.y-g);if(P.onGround&&r>7.6)window.__air=Math.max(window.__air,P.y-g)},50);return 1})()`);
    const seen = h => J('[window.__dip,window.__air,window.__n,Math.hypot(P.x-(' + h[1] + '),P.z-(' + h[2] + ')),Math.hypot(camEx-P.x,camEz-P.z),Math.hypot(camEx-(' + h[1] + '),camEz-(' + h[2] + '))]');
    /* from the side where the land is gentlest and nothing stands in the way, not from the front: the island is not the same in every seed */
    const side = h => J(`(()=>{let best=null,bc=1e9;for(let k=0;k<48;k++){const a=.9+k/48*(6.2832-1.8),ux=Math.sin(a),uz=Math.cos(a);let c=0,py=null;for(let r=12.2;r>6.2&&c<9;r-=.4){const x=${h[1]}+ux*r,z=${h[2]}+uz*r,y0=terrainPoint111(x,z);if(y0===null){c=9;break}const y=Math.max(y0,HH.underBank16.bank(x,z));if(py!==null)c=Math.max(c,Math.abs(y-py));py=y;if(plTrunkHit(x,y+.6,z,.35)||bodyBlocked111(x,y+.5,z,.3,1.1,true))c=9}if(c<bc){bc=c;best=[ux,uz,+c.toFixed(2)]}}return best})()`);
    for (const re of [/Potter/, /Reed/, /Weaver/]) { const h = H.find(q => re.test(q[0])); if (!h) { ok(false, 'no house ' + re); continue; } const [ux, uz, c] = await side(h), x = h[1] + ux * 12.2, z = h[2] + uz * 12.2; console.log('    ' + h[0] + ' from ' + ux.toFixed(2) + ', ' + uz.toFixed(2) + ', steepest ' + c);
      await watch(h); const p = await walk(x, z, h[1], h[2], -16000); await paint(2); await page.waitForTimeout(120); const s = await seen(h); console.log('    ' + h[0], JSON.stringify(p), JSON.stringify(s.map(v => +(+v).toFixed(2)))); ok(s[0] > -.35 && s[1] < .5, h[0] + ': going up behind it she neither sinks in nor hangs in the air (' + s[0].toFixed(2) + ', ' + s[1].toFixed(2) + ')'); ok(s[3] < 6, 'and gets to the wall: ' + s[3].toFixed(1) + ' m'); if (s[3] >= 6) console.log('    in the way:', JSON.stringify(await J(`(()=>{const dx=(${h[1]}-P.x),dz=(${h[2]}-P.z),d=Math.hypot(dx,dz),x=P.x+dx/d*.4,z=P.z+dz/d*.4;return{at:[+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2)],solid:HH.solid16.hit(x,P.y,z,.3,1.7)||0,trunk:!!plTrunkHit(x,P.y+.6,z,.35),body:!!bodyBlocked111(x,P.y+.1,z,.3,1.7,true),low:!!bodyBlocked111(x,P.y+.6,z,.3,1.1,true),ground:[terrainPoint111(P.x,P.z),terrainPoint111(x,z),terrainSupport111(x,z,.3)].map(v=>v===null?null:+v.toFixed(2)),bank:+HH.underBank16.bank(x,z).toFixed(2),props:props.filter(p=>Math.hypot(p.cx-x,p.cz-z)<1.6).map(p=>p.type+' '+p.cx.toFixed(1)+','+p.cz.toFixed(1)),blocks:[0,1,2].map(k=>get(Math.floor(x),Math.floor(P.y+.2)+k,Math.floor(z)))}})()`))); ok(s[3] > 5.25, 'the stones stop her where they are drawn, 5.1 m from the middle'); ok(s[5] > 5.1 && s[4] < .5, 'her eye stays by her head, ' + s[4].toFixed(2) + ' m at most, and outside the wall'); await shot('p' + ++k, 2); }
    /* and in by the door: the ring is open there */
    { const h = H.find(q => /Reed/.test(q[0]) && !q[4]) || H.find(q => !q[4]); await watch(h); await walk(h[1], h[2] + 7.4, h[1], h[2], 2600); const s = await seen(h); ok(s[3] < 3.2, h[0] + ': through the door she walks in, to ' + s[3].toFixed(1) + ' m from the middle'); }
    /* a wall that has fallen is open where it has fallen: each piece is as high as the blocks that are there, and a whole house has all of them */
    { const r = await J(`(()=>{const L=[];HH.underBank16.ring(L,q=>q);return ${HOUSES}.map(h=>{const cx=h.x+MID81+.5,cz=h.z+MID81+.5,Q=L.filter(q=>Math.hypot(q.p[0]-cx,q.p[2]-cz)<5.2),gone=(h.blocks||[]).filter(b=>b[1]>h.y&&b[1]<h.y+4&&Math.hypot(b[0]+.5-cx,b[2]+.5-cz)>3.4&&!world[IDX(b[0],b[1],b[2])]).length;return[h.name||h.kind,h.broken81|0,Q.length,Q.filter(q=>q.s[1]<2.6).length,gone]})})()`); console.log('    pieces of wall [house, fallen, pieces, low ones, blocks gone]', JSON.stringify(r));
      ok(r.filter(q => !q[1]).every(q => q[2] === 20 && (!q[3] || q[4] > 0)) && r.filter(q => q[1] > 1).every(q => q[2] < 20 || q[3] > 0), 'a whole wall is closed all round but for the door, a fallen one is open where it fell'); }
    await G('clearInterval(window.__di)');
  }

  if (on('paint')) {
    const r = await J(`(()=>{const o={level:0,rock:0,steep:0};for(const h of ${HOUSES}){const cx=h.x+MID81+.5,cz=h.z+MID81+.5;for(let z=Math.floor(cz-10);z<cz+10;z++)for(let x=Math.floor(cx-10);x<cx+10;x++){if(Math.hypot(x+.5-cx,z+.5-cz)>10||!natCol(x,z))continue;const y=terrainHeights[x+z*SX]+1,a=naturalCornerY(x,z,y),b=naturalCornerY(x+1,z,y),c=naturalCornerY(x,z+1,y),e=naturalCornerY(x+1,z+1,y),s=Math.hypot(b+e-a-c,c+e-a-b)*.5,q=G119.B[(x+z*SX)*4];if(s<.6){o.level++;if(q>70)o.rock++}else if(s>1.5&&G119.rk0[x+z*SX]>200&&q>200)o.steep++}}return o})()`);
    console.log('   ', JSON.stringify(r)); ok(r.level > 300 && r.rock === 0, 'no bare rock on level turf round the houses (' + r.level + ' places)');
  }

  if (on('look')) {
    const H = await J(HOUSES + `.map(h=>[h.name||h.kind,h.x+MID81+.5,h.z+MID81+.5,h.y+1])`); let k = 0;
    for (const [re, ux, uz] of [[/Potter/, -12.5, 2], [/Reed/, 4, -12.5], [/Weaver/, -3, -12.5]]) { const h = H.find(q => re.test(q[0])); if (!h) { ok(false, 'no house ' + re + ' to photograph: ' + JSON.stringify(H).slice(0, 200)); continue; } await go(h[1] + ux, h[2] + uz, h[1], h[2]); await G('P.pitch=0'); await page.waitForTimeout(500); await shot('b' + ++k, 6); ok(fs.statSync(path.join(OUT, 'b' + k + '.jpg')).size > 60000, 'a picture of ' + h[0] + ', b' + k); }
  }
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
