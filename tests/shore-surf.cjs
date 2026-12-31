/* The black beach and its waves (HH.shore16, source/main/055zzzzz2b-the-shore.js; docs/SHORE.md; work sheet 97). Jessie, 31 Dec 2026, on the pale sand and the glassy edge without waves: "Okay, yeah, fix that."
   With the virtual Xbox pad, in the built game, on her beach (84, 240) of island 905357006:
     1. the map of the shore: no fault; it knows land from sea all round the island, and far enough;
     2. the beach has no stair in it any more, and what is drawn is what is stood on; where somebody digs, the ground is dug;
     3. on the pad: down the sand into the water and out again, feet on the sand, never under it, never caught;
     4. a wave comes in, breaks white and runs up the sand; the sand is dark; far from the sea no wave is drawn;
     5. a heavy swell makes higher waves than a calm sea, at a slower beat.
   node tests/shore-surf.cjs                  pictures: qa/shore-surf/ */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), pad = require('./xbox-pad.cjs'), R = process.env.GAME || path.join(__dirname, '../game'), Q = path.join(__dirname, '../qa/shore-surf');
fs.mkdirSync(Q, { recursive: true });
const T = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' }; let bad = 0; const ok = (v, s) => { console.log((v ? 'PASS ' : 'FAIL ') + s); if (!v) bad++; };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }), c = await b.newContext({ viewport: { width: 844, height: 390 }, serviceWorkers: 'block' });
  await pad.install(c); await c.addInitScript(() => { window.__HH_TEST = 1; window.__seed = 905357006; localStorage.setItem('hh_ws', '320'); localStorage.setItem('hh_wy', '80'); });
  const p = await c.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 240000 });
  const ev = s => p.evaluate(s => window.__fix111.ev(s), s), J = async s => JSON.parse(await p.evaluate(async s => JSON.stringify(await window.__fix111.ev(s)), s)), until = (s, ms) => p.waitForFunction(s => { try { return !!window.__fix111.ev(s); } catch (_) { return false; } }, s, { timeout: ms || 240000, polling: 400 });
  await until('typeof running!=="undefined"&&document.querySelector("#screen button")&&!document.getElementById("boot110")'); await ev('S.quality=1;S.daylight=false;startGame("creative");0'); await until('running'); await p.waitForTimeout(5000);
  await ev(`(()=>{timeFrozen=true;P.flying=false;P.x=84;P.z=240;P.y=terrainSupport111(84,240,.3)+.02;P.vx=P.vy=P.vz=0;HH.solid16.gather();return 0})()`); await until('HH.shore16.full>0||HH.shore16.err', 60000);

  /* 1 */
  const map = await J(`(()=>{const M=HH.shore16;let n=0,wrong=0,far=0,open=0;for(let z=8;z<SZ-8;z+=3)for(let x=8;x<SX-8;x+=3){const h=terrainHeights[x+z*SX],o=M.out(x+.5,z+.5);if(h>=SEA+4){n++;if(o>.5)wrong++}else if(h<=SEA-4&&world[IDX(x,h+1,z)]===WATER){n++;if(o<-.5)wrong++;if(M.open(x+.5,z+.5)>.8)open++}if(Math.abs(o)>10)far++}return{err:M.err,miss:G119.miss,gerr:G119.err,n,wrong,far,open,ms:Math.round(M.ms)}})()`);
  ok(!map.err && !map.gerr && !map.miss.length && map.wrong / map.n < .02 && map.open > 100, 'the map knows land from sea: ' + JSON.stringify(map));

  /* 2 */
  const lie = await J(`(()=>{const M=HH.shore16,B=M.beach;let kink=0,was=0,n=0,off=0,m=0;const four=(x,z)=>{const i=x+z*SX,T=terrainHeights;return(T[i]+T[i-1]+T[i-SX]+T[i-SX-1])*.25+1};
    for(let z=6;z<SZ-6;z++)for(let x=6;x<SX-6;x++){const i=x+z*SX;if(B.y[i]<0||B.y[i-1]<0||B.y[i+1]<0||B.y[i-SX]<0||B.y[i+SX]<0)continue;n++;kink+=Math.abs(B.y[i-1]-2*B.y[i]+B.y[i+1])+Math.abs(B.y[i-SX]-2*B.y[i]+B.y[i+SX]);was+=Math.abs(four(x-1,z)-2*four(x,z)+four(x+1,z))+Math.abs(four(x,z-1)-2*four(x,z)+four(x,z+1));
      const s=terrainPoint111(x+.001,z+.001);if(s!=null&&!(roadT[i])){m++;if(Math.abs(s-B.y[i])>.03)off++}}
    const x=86,z=238,h=terrainHeights[x+z*SX],y0=terrainPoint111(x+.5,z+.5);setBlock(x,h,z,0,true);return{corners:M.corners,n,kink:+(kink/n).toFixed(3),was:+(was/n).toFixed(3),off,m,y0,h}})()`);
  ok(lie.corners > 2000 && lie.kink < lie.was * .55, 'the beaches lie smooth, a crease is ' + lie.kink + ' m where it was ' + lie.was + ': ' + JSON.stringify(lie)); ok(lie.off / lie.m < .03, 'and what is drawn is what is stood on, ' + lie.off + ' corners of ' + lie.m + ' off'); await p.waitForTimeout(400); const dug = await J('({y:terrainPoint111(86.5,238.5),same:HH.shore16.beach.y[86+238*SX]-naturalCornerY(86,238,terrainHeights[86+238*SX]+1)})'); ok(dug.y != null && lie.y0 - dug.y > .1 && Math.abs(dug.same) > .01, 'where somebody digs the old rule holds, and there is ground in the hole: ' + (lie.y0 - dug.y).toFixed(2) + ' m deep');

  /* 3: from the dry sand toward the sea by the shortest way the map gives, and back */
  await ev(`(()=>{const M=HH.shore16;window.__W={face:(k)=>{const g=.6,dx=M.out(P.x+g,P.z)-M.out(P.x-g,P.z),dz=M.out(P.x,P.z+g)-M.out(P.x,P.z-g);P.yaw=Math.atan2(-dx*k,-dz*k)},low:9,hang:0,n:0,k:0,t:[],on:true};const t=()=>{const W=window.__W;if(!W.on)return;const s=terrainPoint111(P.x,P.z);if(W.t.length<900&&W.k++%4===0)W.t.push([P.x,P.z,P.y,s].map(v=>+v.toFixed(2)).concat([P.onGround?1:0,P.inWater?1:0,SW119.swim?1:0,SW119.wade?1:0]));if(s!=null&&P.onGround&&!(HH.solid16.stand(P.x,P.z,.3,P.y+.2)>s+.12)/* on her rock she stands on the rock */){W.n++;W.low=Math.min(W.low,P.y-s);if(P.y-s>W.hang){W.hang=P.y-s;W.at=[+P.x.toFixed(2),+P.z.toFixed(2),+P.y.toFixed(2),+terrainSupport111(P.x,P.z,P.hw||.3).toFixed(2)]}}requestAnimationFrame(t)};t();P.pitch=-.2;S.camera63='third';return 0})()`);
  await ev(`(()=>{const M=HH.shore16;let b=null;for(let z=228;z<246;z++)for(let x=78;x<92;x++){const o=M.out(x+.5,z+.5),i=x+z*SX;if(M.beach.y[i]>0&&o<-3&&o>-6&&(!b||Math.abs(o+4)<b[2]))b=[x+.5,z+.5,Math.abs(o+4)]}P.x=b[0];P.z=b[1];P.y=terrainSupport111(P.x,P.z,.3)+.02;P.vx=P.vy=P.vz=0;return 0})()`); await p.waitForTimeout(600);   /* on the dry sand, wherever the tide stands */
  const go = async (k, until, s) => { await p.evaluate(() => window.__padAxis(1, -1)); let q; for (let i = 0; i < s * 4; i++) { await ev(`__W.face(${k});0`); await p.waitForTimeout(250); q = await J('({x:+P.x.toFixed(2),y:+P.y.toFixed(2),z:+P.z.toFixed(2),out:+HH.shore16.out(P.x,P.z).toFixed(2)})'); if (until(q)) break; } await p.evaluate(() => window.__padAxis(1, 0)); await p.waitForTimeout(400); return q; };
  const from = await J('({x:P.x,z:P.z,out:+HH.shore16.out(P.x,P.z).toFixed(2)})'), into = await go(1, q => q.out > 2.2, 40), back = await go(-1, q => q.out < -2.5, 40), feet = await J('(__W.on=false,{n:__W.n,low:+__W.low.toFixed(3),hang:+__W.hang.toFixed(3),at:__W.at})');
  ok(from.out < 0 && into.out > 1.8, 'on the pad: down the sand into the sea ' + JSON.stringify([from, into])); ok(back.out < -2, 'and out of it again ' + JSON.stringify(back)); ok(feet.n > 20 && feet.low > -.12 && feet.hang < .3, 'feet on the sand all the way ' + JSON.stringify(feet));

  if (process.env.TRACE) fs.writeFileSync(process.env.TRACE, (await J('__W.t')).map(t => t.join(' ')).join('\n'));

  /* 4: the same view at one wave's three moments. White: the foam; dark: the sand */
  await ev(`(()=>{P.x=84;P.z=239;P.y=terrainSupport111(84,239,.3)+.02;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(92-84),-(247-239));P.pitch=-.22;S.camera63='first';return 0})()`);
  const look = async (clock, name) => { await ev(`HH.shore16.hold=${clock};0`); await p.waitForTimeout(1500); const f = path.join(Q, name + '.png'); await p.screenshot({ path: f }); return p.evaluate(async b64 => { const i = new Image(); i.src = 'data:image/png;base64,' + b64; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); const d = g.getImageData(0, Math.floor(i.height * .42), i.width, Math.floor(i.height * .42)).data; let w = 0, n = 0; for (let k = 0; k < d.length; k += 4) { n++; const a = Math.min(d[k], d[k + 1], d[k + 2]), b = Math.max(d[k], d[k + 1], d[k + 2]); if (a > 135 && b - a < 40) w++; } return +(w / n * 100).toFixed(2); }, fs.readFileSync(f).toString('base64')); };
  const W = []; for (const [k, n] of [[40.45, 'before'], [40.75, 'breaks'], [41.0, 'runs-up'], [41.5, 'back']]) W.push(await look(k, n)); ok(Math.max(W[1], W[2]) > W[3] + .4, 'a wave breaks white and leaves again: ' + W.join(' · ') + ' % of the picture');
  const near = await J('HH.shore16.net()'); await ev('HH.shore16.hold=null;P.x=150;P.z=150;P.y=(terrainSupport111(150,150,.3)||40)+.1;0'); await p.waitForTimeout(1500); const inland = await J('HH.shore16.net()'); ok(near > 0 && !inland, 'the net of waves is drawn at the shore and not inland: ' + near + ', ' + inland);

  /* 5 */
  const swell = async v => { await ev(`(()=>{const W=WEB16;window.__sw=window.__sw||W.swellAt;W.swellAt=()=>${v};HH.shore16.h=0;return 0})()`); await p.waitForTimeout(9000); return J('({h:+HH.shore16.h.toFixed(3),up:+HH.shore16.up.toFixed(3),beat:+HH.shore16.period.toFixed(2)})'); };
  const calm = await swell(.05), high = await swell(1.3); await ev('WEB16.swellAt=window.__sw;0'); ok(high.h > calm.h * 2 && high.up > calm.up * 1.5 && high.beat > calm.beat, 'a heavy swell, higher waves: ' + JSON.stringify([calm, high]));
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | ')); await b.close(); srv.close(); console.log(bad ? bad + ' FAILED' : 'ALL PASS'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
