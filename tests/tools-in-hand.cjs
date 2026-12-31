/* What she holds is a thing somebody made (055zzzzzzzzg, HH.tools16), on the virtual Xbox controller. Jessie, 30 Dec 2026, with a picture of a pale crate: "Get rid of any thing that looks like this"; the axe in her
   hand was that same crate.
     kinds    every tool and weapon of the game has its own shape, made of pieces, none empty, none broken, in a few milliseconds
     eye      in first person each is drawn and not one of the old boxes with it; RT swings it and it is still there
     fist     seen from outside it goes through her closed fist (30 Dec: the hands were empty), wherever she looks, walking and standing; a pole stands upright while she stands
     cost     what a picture pays for it
     look     pictures: look at them (qa/tools-in-hand)
   Run from the repository root: node tests/tools-in-hand.cjs   (PART=kinds|eye|fist|cost|look for one) */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'tools-in-hand'), PART = process.env.PART || 'all', on = p => PART === 'all' || PART === p; fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + (e.stack || e.message).slice(0, 400); } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  for (let i = 0; i < 8; i++) { const o = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Back|Close|Keep|Later|Begin|Continue|Not now|Go on)/i.test(b.innerText.trim())); if (!b) return false; b.click(); return true; }); if (!o) break; await page.waitForTimeout(250); }
  await G(`(()=>{const o=render;window.__hold=true;render=function(){if(!window.__hold||window.__paint){window.__paint=false;return o.apply(this,arguments)}};setInterval(()=>{P.hp=Math.max(P.hp,60);P.stam=Math.max(P.stam||0,60);tod=.4},500);return 1})()`);
  const paint = async n => { for (let i = 0; i < n; i++) { await page.evaluate(() => { window.__paint = true; }); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); } };
  /* the game changes the size of its picture now and then, and an emptied canvas is black: then once more */
  const shot = async (name, n = 3, clip) => { for (let k = 0; k < 4; k++) { await paint(n); const a = await G('gl.canvas.width'); await page.screenshot({ path: path.join(OUT, name + '.jpg'), type: 'jpeg', quality: 88, timeout: 120000, ...(clip ? { clip } : {}) }); if (a === await G('gl.canvas.width') && fs.statSync(path.join(OUT, name + '.jpg')).size > (clip ? 45000 : 90000)) break; } };
  await page.waitForTimeout(1000);
  /* a level place in the open to stand on */
  const at = await J(`(()=>{for(let r=4;r<60;r++)for(let a=0;a<40;a++){const x=Math.floor(spawn.cx+Math.cos(a/40*6.2832)*r)+.5,z=Math.floor(spawn.cz+Math.sin(a/40*6.2832)*r)+.5;let good=1;for(let i=-3;i<=3&&good;i++)for(let j=-3;j<=3;j++){const p=terrainPatch111(Math.floor(x+i),Math.floor(z+j)),y=terrainPoint111(x+i,z+j);if(!p||Math.max(p.a,p.b,p.c,p.d)-Math.min(p.a,p.b,p.c,p.d)>.25||bodyBlocked111(x+i,y+.1,z+j,.3,1,true)||plTrunkHit(x+i,y+.2,z+j,.3)){good=0;break}}if(good)return[x,z]}return null})()`); if (!at) throw new Error('no level place');
  await G(`window.__go=(yaw,p)=>{P.x=${at[0]};P.z=${at[1]};P.y=terrainPoint111(P.x,P.z)+.01;P.vx=P.vy=P.vz=0;P.onGround=true;P.yaw=yaw;P.pitch=p;return 1};window.__hand=id=>{inv[id]=Math.max(1,inv[id]|0);hotbar[0]=id;sel=0;CB.holster=false;return HH.tools16.keyOf(cbWeapon()||cbBow())||(cbBow()?'bow':null)};1`);
  const IDS = await J(`Object.keys(ITEMS).filter(k=>ITEMS[k].tool&&/^(axe|pick|sword|mace|dagger|club|staff|pole|bow)$/.test(ITEMS[k].tool.type))`); console.log('    ' + IDS.join(' '));

  if (on('kinds')) {
    /* what stands in her eight places is made beforehand, in slices: chosen, it is there at once */
    { await G("hotbar[3]='sword_2';hotbar[4]='axe_2';hotbar[5]='club118';HH.tools16.most=0;1"); await page.waitForFunction(() => { window.__paint = true; return window.__fix111.ev("['sword2','axe2','club'].every(k=>HH.tools16.tris[k])"); }, null, { timeout: 120000, polling: 60 }).catch(() => {}); const r = await J("[['sword2','axe2','club'].map(k=>HH.tools16.tris[k]|0),+HH.tools16.most.toFixed(1),HH.tools16.err]"); console.log('    beforehand', JSON.stringify(r)); ok(r[0].every(n => n > 300) && r[1] < 12, 'three tools in her places were made before they were in the hand, the longest slice ' + r[1] + ' ms (two browsers on this machine)'); await G('hotbar[3]=hotbar[4]=hotbar[5]=null;1'); }
    const r = await J(`(()=>{const M=HH.tools16,o={};for(const id of ${JSON.stringify(IDS)}){const k=M.keyOf({...ITEMS[id],id});if(!k){o[id]=ITEMS[id].tool.type;continue}const m=M.mesh(k);o[id]=m?[k,m.n/3,M.ms[k]]:null}return{o,err:M.err}})()`); console.log('   ', JSON.stringify(r));
    const V = Object.entries(r.o); ok(!r.err && V.length >= 16 && V.every(([, v]) => v === 'bow' || v && v[1] > 300 && v[1] < 6000), 'every one of the ' + V.length + ' has its shape, none empty, none above 6,000 triangles'); ok(V.every(([, v]) => v === 'bow' || v[2] < 120), 'the slowest is made in ' + Math.max(...V.map(([, v]) => v === 'bow' ? 0 : v[2])) + ' ms, once');
  }
  /* counts the old boxes that are really drawn while the hands are (they were laid with one cube, again and again; the hands still ask for them, and leave them out) */
  await G(`(()=>{const d=drawViewModel,g=gl.drawArrays.bind(gl),n=cubeV.length/6;let on=false;window.__box=0;drawViewModel=function(){on=true;try{return d.apply(this,arguments)}finally{on=false}};const h=handTool63;handTool63=function(){const w=on;on=true;try{return h.apply(this,arguments)}finally{on=w}};gl.drawArrays=(m,f,c)=>{if(on&&c===n)window.__box++;return g(m,f,c)};return 1})()`);
  if (on('eye')) {
    await G("S.camera63='first';1"); const out = []; for (const id of IDS) { await G(`__go(1,-.1);__hand('${id}')`); await page.waitForTimeout(650); await paint(2); const r = await J(`(()=>{window.__box=0;const a=HH.tools16.drawn;window.__a=a;return 1})()`); await paint(1); out.push([id, ...(await J('[HH.tools16.drawn-window.__a,window.__box,HH.tools16.last]'))]); } console.log('   ', JSON.stringify(out));
    ok(out.every(q => q[1] > 0), 'each is drawn in her hand: ' + out.filter(q => !(q[1] > 0)).map(q => q[0]).join(' ')); ok(out.every(q => q[2] === 0), 'and none of the old boxes with it ' + out.filter(q => q[2]).map(q => q[0] + ':' + q[2]).join(' '));
    await G("__hand('axe_3')"); await page.waitForTimeout(500); await page.evaluate(() => { window.__padDown(7, true); }); await page.waitForTimeout(120); await page.evaluate(() => { window.__padDown(7, false); }); await paint(1); const s = await J('(()=>{window.__a=HH.tools16.drawn;return[!!CB.swing,CB.swing&&CB.swing.t]})()'); await paint(1); ok(await G('HH.tools16.drawn>window.__a') === true, 'RT swings the axe and it stays in the hand ' + JSON.stringify(s)); await page.waitForTimeout(900);
  }
  if (on('fist')) {
    await G(`(()=>{S.camera63='third';CAMERA63.dist=2.4;const M=HH.tools16,o=handTool63;handTool63=function(w){const r=o.apply(this,arguments),v=M.seat;const B=HM.w[w.tool.type==='bow'?19:21];window.__fist={d:Math.hypot(v.origin[0]-B[12],v.origin[1]-B[13],v.origin[2]-B[14]),up:v.u[1],hand:B[13]-P.y,n:(window.__fist?window.__fist.n:0)+1};return r};return 1})()`);
    const out = []; for (const id of IDS) for (const yaw of id === 'axe_3' ? [0, 1.6, 3.1, 4.7] : [1]) { await G(`__go(${yaw},-.1);__hand('${id}')`); await page.waitForTimeout(id === 'axe_3' ? 300 : 500); await G('window.__box=0;window.__a=HH.tools16.drawn;1'); await paint(2); const f = await J('[window.__fist&&+window.__fist.d.toFixed(3),window.__fist&&+window.__fist.up.toFixed(2),window.__fist&&+window.__fist.hand.toFixed(2),window.__box,HH.tools16.drawn-window.__a]'); out.push([id, ...f]); } console.log('   ', JSON.stringify(out));
    ok(out.every(q => q[1] > .05 && q[1] < .13 && q[5] > 0), 'from outside every one goes through her fist, within a hand of the wrist'); ok(out.every(q => !q[4]), 'and is not made of boxes'); ok(out.filter(q => /pole|staff/.test(q[0])).every(q => q[2] > .97), 'a pole and a staff stand upright beside her');
    await G("__go(2,-.1);__hand('axe_3')"); await page.evaluate(() => window.__padAxis(1, -1)); await page.waitForTimeout(900); await paint(2); const w = await J('[window.__fist.d,Math.hypot(P.vx,P.vz)]'); await page.evaluate(() => window.__padAxis(1, 0)); ok(w[0] < .13, 'walking too (' + w.map(v => (+v).toFixed(2)) + ')');
  }
  if (on('cost')) {
    const r = await J(`(()=>{S.camera63='first';const M=HH.tools16,L=[];__hand('axe_3');const vb=null,w=cbWeapon(),m=M.mesh(M.keyOf(w));const t=performance.now();for(let i=0;i<4000;i++)M.keyOf(w);return{key:(performance.now()-t)/4000,tris:m.n/3}})()`); console.log('   ', JSON.stringify(r)); ok(r.key < .02 && r.tris < 6000, 'one drawing call of ' + r.tris + ' triangles, nothing to look up');
  }
  if (on('look')) {
    await G("S.camera63='first';1"); let k = 0; for (const id of ['axe_3', 'axe_2', 'axe_1', 'sword_3', 'sword_2', 'dagger', 'ivuus16', 'mace_3', 'pick_3', 'bow', 'club118']) { if (!IDS.includes(id)) continue; await G(`__go(1,-.12);__hand('${id}')`); await page.waitForTimeout(800); await shot('a' + String(++k).padStart(2, '0') + '-' + id, 3); }
    await G("S.camera63='third';CAMERA63.dist=1.9;1"); k = 0; for (const [id, yaw] of [['axe_3', 5.4], ['sword_3', 5.4], ['pole16', 5.4], ['bow', 1], ['mace_2', 2.6]]) { if (!IDS.includes(id)) continue; await G(`__go(${yaw},-.2);__hand('${id}')`); await page.waitForTimeout(900); await shot('b' + ++k + '-' + id, 4, { x: 300, y: 250, width: 640, height: 470 }); }
  }
  ok(!await G('HH.tools16.err'), 'no error in the module ' + await G('HH.tools16.err')); ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
