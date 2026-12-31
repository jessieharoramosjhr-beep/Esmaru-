/* What people made is made of pieces (055zzzzzzzzf, HH.made16), on the virtual Xbox controller. Jessie, 30 Dec 2026, with a picture of the pale supply crate beside the Reed House: "Get rid of any thing that looks like
   this"; the same day: "Make sure any models you make has proper collision built alongside it."
     gone     no crate lies in the clearing, not in a new game and not in an old one, nor the metal cube it turned into; its supplies are in the ship's cask, once
     pieces   every kind that was a list of boxes has its mesh of pieces; none fails, none is empty; those on the land stand on it
     pad      the stick walks her against the cask: she stops at its staves, slides round it, and passes where the corner of its square was; she cannot walk through a table, but can stand close to it
     open     A at the cask gives the supplies
     cost     what a picture pays for it
     look     pictures: look at them (qa/carpentry)
   Run from the repository root: node tests/carpentry.cjs   (PART=gone|pieces|pad|cost|look for one) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'carpentry'), PART = process.env.PART || 'all', on = p => PART === 'all' || PART === p; fs.mkdirSync(OUT, { recursive: true });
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
  /* a level stretch of grass to stand things on */
  const at = await J(`(()=>{for(let r=6;r<60;r++)for(let a=0;a<40;a++){const x=Math.floor(spawn.cx+Math.cos(a/40*6.2832)*r)+.5,z=Math.floor(spawn.cz+Math.sin(a/40*6.2832)*r)+.5;let good=props.some(p=>/^(hall|bonfire|torch|campfire)$/.test(p.tid)&&Math.hypot(p.cx-x,p.cz-z)<7)?0:1;for(let i=-3;i<=3&&good;i++)for(let j=-3;j<=3;j++){const p=terrainPatch111(Math.floor(x+i),Math.floor(z+j)),y=terrainPoint111(x+i,z+j);if(!p||Math.max(p.a,p.b,p.c,p.d)-Math.min(p.a,p.b,p.c,p.d)>.22||bodyBlocked111(x+i,y+.1,z+j,.3,1,true)||plTrunkHit(x+i,y+.2,z+j,.3)){good=0;break}}if(good)return[x,z]}return null})()`);
  console.log('    a level place', JSON.stringify(at)); if (!at) throw new Error('no level place');
  await G(`window.__stand=(k,x,z,rot=0)=>{const X=Math.floor(x),Z=Math.floor(z);if(window.__had)removeProp(window.__had,false);window.__had=addProp(k,X,terrainPatch111(X,Z).gy+1,Z,rot,{});return window.__had?[window.__had.cx,window.__had.cz]:null};window.__unstand=()=>{if(window.__had)removeProp(window.__had,false);window.__had=null}`);

  if (on('gone')) {
    const r = await J(`(()=>{const x=spawn.cx-2,y=spawn.gy+1,z=spawn.cz-2,i=IDX(x,y,z);let crates=0;for(let k=0;k<world.length;k++)if(world[k]===BID.crate)crates++;const o={crates,at:world[i]};
      /* two old games: one never opened its crate, one did */world[i]=BID.crate;G.crate=0;HH.made16.clear();o.old=world[i];o.cask=props.filter(p=>p.tid==='barrel'&&Math.hypot(p.cx-spawn.cx,p.cz-spawn.cz)<9).length;world[i]=BID.metal;G.crate=1;HH.made16.clear();o.opened=world[i];o.air=AIR;G.crate=0;o.err=HH.made16.err;o.well=typeof HALL_CFG!=='undefined'&&!!HALL_CFG.well;return o})()`);
    console.log('   ', JSON.stringify(r)); ok(r.crates === 0 && !r.err, 'no crate anywhere on the island'); ok(r.old === r.air && r.opened === r.air, 'an old game loses its crate, and the metal cube an opened one left'); ok(r.cask > 0, 'and has the ship’s cask'); ok(!r.well, 'the well has one roof');
    /* A at the cask */
    const c = await J(`(()=>{const p=props.find(p=>p.tid==='barrel'&&Math.hypot(p.cx-spawn.cx,p.cz-spawn.cz)<9);return[p.cx,p.cz,p.y]})()`); const v = await J(`(()=>{for(let k=0;k<16;k++){const a=k/16*6.2832,x=${c[0]}+Math.sin(a)*1.25,z=${c[1]}+Math.cos(a)*1.25,y=terrainPoint111(x,z);if(y!==null&&!bodyBlocked111(x,y+.1,z,.3,1.6,true))return[x,z]}return[${c[0]}+1.3,${c[1]}]})()`);
    await go(v[0], v[1], c[0], c[1]); await G(`P.pitch=Math.atan2(${c[2]}+.45-(P.y+P.eye),1.25)`); await page.waitForTimeout(500); await paint(4); await shot('a1-the-ships-cask', 6);
    const names = await J(`(()=>{updateTarget&&updateTarget();return{t:tgt&&tgt.prop&&tgt.prop.tid,n:actionsFor().map(a=>a.n)}})()`); console.log('   ', JSON.stringify(names)); ok(names.t === 'barrel' && /cask/.test(names.n[0] || ''), 'looking at it, one can open it');
    const inv = `['axe_1','cooked_meat','lantern','stick','wheat'].map(k=>inv[k]||0)`, i0 = await J(inv); await G(`actionsFor()[0].fn()`); const i1 = await J(inv), g = await G('G.crate'); console.log('   ', JSON.stringify([i0, i1])); ok(g === 1 && i1.reduce((a, b) => a + b, 0) > i0.reduce((a, b) => a + b, 0), 'the supplies come out of it'); ok(!(await J('actionsFor().map(a=>a.n)')).some(n => /Open the ship/.test(n)), 'once');
  }

  if (on('pieces')) {
    const r = await J(`(()=>{const M=HH.made16,o={kinds:0,none:[],empty:[],bad:[],ms:0,tris:0,big:[]};for(const k in PROP_TYPES){const t=PROP_TYPES[k];if(!t||!t.parts||!t.parts.length||/^(door|cage|bpmark|housedoor)$/.test(k)||t.parts.every(q=>q[7])||ROUND81[k])continue;o.kinds++;const e=M.entry({tid:k,t},t.parts);if(!e){o.none.push(k);continue}if(e.logs)continue;const t0=performance.now(),m=ib82Mesh(e.n+'v1');o.ms=Math.max(o.ms,performance.now()-t0);if(!m||m.n<30)o.empty.push(k);else{const P=IB82.M[e.n+'v1'].P;if(P)for(let i=0;i<P.length;i++)if(!Number.isFinite(P[i])){o.bad.push(k);break}if(m.n/3>9000)o.big.push(k+' '+(m.n/3|0));o.tris+=m.n/3}}o.err=M.err;o.patched=M.patched;return o})()`);
    console.log('   ', JSON.stringify(r)); ok(r.kinds > 80 && !r.none.length && !r.empty.length && !r.bad.length && !r.err, r.kinds + ' kinds are built of pieces'); ok(r.patched === 'yes', 'and have their surface'); ok(r.big.every(b => +b.split(' ')[1] < 30000), 'none is too heavy for a phone (' + r.big.join(', ') + ')');
    const s = await J(`(()=>{const M=HH.made16,w=[];let n=0;for(const p of props){if(!M.own(p)||!p.t.parts.length)continue;M.seat(p);if(!p._md16)continue;const parts=p.t.parts,lo=Math.min(...parts.map(q=>q[1]-q[4]/2));if(lo>.3)continue;n++;let g=1e9;for(const [a,b] of [[0,0],[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3]]){const y=terrainPoint111(p.cx+a,p.cz+b);if(y!==null)g=Math.min(g,y)}const foot=p.y+(p._my16||0)+Math.min(0,lo)-({barrel:1,barrels:1,chest:1,hay:1,haybale:1,bucket:1,shorecache18:1}[p.tid]?.03:p._md16===2?2.6:.55);if(foot>g+.06)w.push(p.tid+' '+(foot-g).toFixed(2)+' at '+[p.cx,p.y,p.cz,'mode '+p._md16,...[[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3],[.45,.45],[-.45,.45],[.45,-.45],[-.45,-.45]].map(([a,b])=>{const y=terrainPoint111(p.cx+a,p.cz+b);return y===null?null:+(y-p.y).toFixed(2)})].join())}return{n,w}})()`);
    console.log('   ', JSON.stringify(s)); ok(s.n > 3 && !s.w.length, 'what stands on the land stands on it (' + s.n + ')');
  }

  const walk = async (x, z, tx, tz, ms) => { await go(x, z, tx, tz); await G('(()=>{window.__near=99;clearInterval(window.__nt);window.__nt=setInterval(()=>{const p=window.__had;if(p)window.__near=Math.min(window.__near,Math.hypot(P.x-p.cx,P.z-p.cz))},8);return 1})()'); await page.evaluate(() => window.__padAxis(1, -1)); await page.waitForTimeout(ms); await page.evaluate(() => window.__padAxis(1, 0)); await page.waitForTimeout(150); return J('[P.x,P.z,P.y]'); };
  if (on('pad')) {
    const c = await J(`__stand('barrel',${at[0]},${at[1]})`); await page.waitForTimeout(300); const free = await J(`(()=>{const p=window.__had;return psolid[IDX(p.x,p.y,p.z)]})()`); ok(free === 0, 'its square is open ground');
    let p = await walk(c[0] - 2.2, c[1], c[0], c[1], 3200), d = await G('window.__near'); console.log('    straight at it', JSON.stringify(p), d.toFixed(2)); ok(d > .48 && d < .75, 'she comes up to the staves of the cask and no further, ' + d.toFixed(2) + ' m from its middle');
    p = await walk(c[0] - 2.2, c[1] + .72, c[0] + 2, c[1] + .72, 3600); console.log('    past it', JSON.stringify(p)); ok(p[0] > c[0] + .5, 'beside it she walks past, over the corner of its square');
    p = await walk(c[0] - 2.2, c[1] + .22, c[0] + 2, c[1] + .22, 5200); console.log('    half at it', JSON.stringify(p)); ok(p[0] > c[0] + .2, 'touching it with one shoulder she slides round it');
    const t = await J(`__stand('table',${at[0]},${at[1]})`); p = await walk(t[0], t[1] - 2.6, t[0], t[1], 3400); const e = await J(`(()=>{const b=Math.max(...PROP_TYPES.table.parts.map(q=>Math.abs(q[2])+q[5]/2));return b})()`); console.log('    the table', JSON.stringify(p), 'half as deep as', e); ok(p[1] < t[1] - e - .1 && p[1] > t[1] - e - .75, 'a table stops her at its edge');
    /* the ground goes on under it: no step where the square begins */
    await G('__unstand()'); await page.waitForTimeout(200); p = await walk(c[0] - 2.2, c[1], c[0] + 2, c[1], 3600); ok(p[0] > c[0] + .5, 'taken away, nothing is left standing there');
  }

  if (on('cost')) {
    const r = await J(`(()=>{const M=HH.made16,o={};for(const q of [1,0]){const was=S.quality;S.quality=q;const t=[];for(let i=0;i<60;i++){const a=performance.now();M.draw();t.push(performance.now()-a);for(const n in IB82.q)IB82.q[n].n=0;for(const n in IB.q)IB.q[n].n=0}t.sort((a,b)=>a-b);o['q'+q]=[+t[30].toFixed(3),+t[57].toFixed(3),M.drawn];S.quality=was}o.ms=+M.ms.toFixed(1);o.meshes=M.meshes;o.sliced=M.sliced;o.most=+M.most.toFixed(1);o.of=M.mostOf;return o})()`);
    console.log('   ', JSON.stringify(r)); ok(r.q1[0] < .6 && r.q0[0] < .6, 'a picture pays under .6 ms for it');
    const t = await J(`(()=>{const M=HH.made16,o=[];for(const k in PROP_TYPES){const t=PROP_TYPES[k];if(!t||!t.parts||!t.parts.length)continue;let b=null;for(let i=0;i<3;i++){const r=M.steps(k,1);if(!r){b=null;break}if(!b||r[1]<b[1])b=r}if(b)o.push([k,...b])}o.sort((a,b)=>b[2]-a[2]);return [o.length,o.slice(0,4),M.err]})()`);
    console.log('    in slices [kind, steps, longest ms, all ms, triangles]', JSON.stringify(t)); ok(t[0] > 90 && !t[2] && t[1][0][2] < 12, 'every kind is made in small steps, the longest ' + t[1][0][2] + ' ms (' + t[1][0][0] + ')');
  }

  /* made is not yet seen: the middle of the picture with the made things and without them (a mesh can be there and empty) */
  await G(`window.__sees=()=>{const px=()=>{window.__paint=true;render();gl.bindFramebuffer(gl.FRAMEBUFFER,null);const w=gl.canvas.width,h=gl.canvas.height,m=Math.floor(h*.3),b=new Uint8Array(m*m*4);gl.readPixels((w-m)>>1,(h-m)>>1,m,m,gl.RGBA,gl.UNSIGNED_BYTE,b);return b};const a=px(),o=ibAdd;let b;try{ibAdd=function(n){if(/^made16/.test(n))return;return o.apply(this,arguments)};b=px()}finally{ibAdd=o}let k=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>60)k++;return +(k/(a.length/4)).toFixed(3)};1`);
  if (on('look')) {
    let k = 0; for (const n of ['barrels', 'chest', 'table', 'haybale', 'market', 'well']) { const c = await J(`__stand('${n}',${at[0]},${at[1]})`); if (!c || typeof c === 'string') { console.log('    ' + n, c); continue; } const f = n === 'well' || n === 'market' ? 3.4 : 1.9; await go(c[0] - f * .75, c[1] + f, c[0], c[1]); await G('P.pitch=' + (f > 2 ? '-.12' : '-.5')); let q = 0; for (; q < 60; q++) { await paint(1); if (await G('HH.made16.wait') === 0) break; } ok(q < 40, n + ': whole after ' + (q + 1) + ' pictures, and no pale box before that'); const see = await J('__sees()'); ok(see > .12, n + ': it is in the picture, ' + see + ' of the middle changes without it'); await shot('b' + ++k + '-' + n, 6); } await G('__unstand()');
    /* the carved stones stand in the valley itself: from in front, where the grooves are */
    for (const [name, q] of [['the-valleys-record', `(()=>{const p=props.find(p=>p.tid==='vale_record');return p?[p.cx,p.cz,p.visualYaw1??p.rot*Math.PI/2]:null})()`], ['the-stone-by-the-tree', `(()=>{const s=HH.made16.spiral;return s&&s.on!==false?[s.x,s.z,s.a]:null})()`]]) { const c = await J(q); if (!c || typeof c === 'string') { console.log('    ' + name, c); continue; } const f = 1.9; await go(c[0] + Math.sin(c[2]) * f, c[1] + Math.cos(c[2]) * f, c[0], c[1]); await G('P.pitch=-.45'); await shot('b' + (name[4] === 'v' ? 8 : 9) + '-' + name, 6); }
  }
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
