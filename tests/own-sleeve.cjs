/* The sleeve on the arm before your eyes is the sleeve he has on (OWNSLEEVE16, 055zzz7t), played as Mateo on the virtual Xbox pad: the axe carried, a guard (LT),
   bare fists, a punch (RT), the axe again, wet and bloody, looked down on; then the peasant's tunic, which has no sewn sleeve and keeps the rolled one. Checks what is
   drawn, where the cuff ends, and that the forearm never points at the eye (it did after every fist fight, until 26 Dec 2026). Pictures: qa/own-sleeve/.
   Run: node tests/own-sleeve.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.resolve(process.env.OUT || path.join(__dirname, '..', 'qa', 'own-sleeve')); fs.mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, +process.env.MAX_MS || 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = (s, ms = 60000) => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), ms))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  const until = async (expr, ms = 90000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(400); } return false; };
  let fails = 0; const ok = (c, m, v) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (v === undefined ? '' : ' ' + JSON.stringify(v))); if (!c) fails++; };
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 88, timeout: 180000 });
  for (let i = 0; i < 25; i++) {
    if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break;
    await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (b) b.click(); else await window.__padPress(0, 120); }).catch(() => {}); await page.waitForTimeout(2500);
  }
  await G('S.quality=2;HAND1214.debug=true;P.pitch=-.12;1');
  ok(await until(`(e=>!!e&&e.state===1)(WEAR16.sets.get('mateo-day@mateo'))`), 'his sewn clothes are here');
  /* what the last frames drew: how many sleeves a frame, the cuff, and the angle between the forearm and the line to the eye */
  const look = async () => {
    const a = await J('[OWNSLEEVE16.draws,HAND1214.f]'); await until(`HAND1214.f>${a[1] + 2}`, 60000); const b = await J('[OWNSLEEVE16.draws,HAND1214.f]');
    const d = await J(`(d=>d&&{pose:d.pose,ad:d.ad,O:d.O})(HAND1214.dbg)`), l = Math.hypot(...d.O), eye = Math.round(Math.acos(Math.max(-1, Math.min(1, -(d.ad[0] * d.O[0] + d.ad[1] * d.O[1] + d.ad[2] * d.O[2]) / l))) * 57.3);
    return { perFrame: +((b[0] - a[0]) / Math.max(1, b[1] - a[1])).toFixed(2), pose: d.pose, eye };
  };
  /* the matrices of the last sleeve that was drawn, and with them the longest edge of its cloth over the same edge at rest */
  const torn_ = async () => { await J(`(()=>{const d=OWNSLEEVE16.draw,u=gl.uniform4fv;let on=false;window.__sleeveJ=[];OWNSLEEVE16.draw=function(j){on=j.side;try{return d.apply(this,arguments)}finally{on=false}};gl.uniform4fv=function(l,v){if(on&&v.length===624)__sleeveJ[on>0?1:0]=v.slice();return u.apply(this,arguments)};window.__sleeveBack=()=>{OWNSLEEVE16.draw=d;gl.uniform4fv=u};return 1})()`);
    const f0 = await J('HAND1214.f'); await until(`HAND1214.f>${f0 + 2}`, 60000); return J(`(()=>{__sleeveBack();const e=WEAR16.sets.get('mateo-day@mateo'),f=new Float32Array(e.rest),b=new Uint8Array(e.rest),ok=j=>j>2&&j<7||j>17&&j<22||j===26||j===27,list=[];for(const g of e.groups)if(!(g.bit&e.cap)&&!e.groups.some(q=>q.un===g.bit))for(let i=g.near[0];i<g.near[0]+g.near[1];i+=3)if(ok(e.joint[e.near[i]])&&ok(e.joint[e.near[i+1]])&&ok(e.joint[e.near[i+2]]))list.push(e.near[i],e.near[i+1],e.near[i+2]);
      let most=0,n=0,at=null;for(let s=0;s<2;s++){const M=__sleeveJ[s];if(!M)continue;const mine=v=>[5,6,20,21,27].includes(e.joint[v])===!!s;const pos=v=>{const p=[f[v*10],f[v*10+1],f[v*10+2]],r=[0,0,0];for(let k=0;k<4;k++){const w=b[v*40+32+k]/255,o=b[v*40+28+k]*12;for(let q=0;q<3;q++)r[q]+=w*(M[o+q*4]*p[0]+M[o+q*4+1]*p[1]+M[o+q*4+2]*p[2]+M[o+q*4+3])}return r},dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),R=[];
        for(let i=0;i<list.length;i+=3)if(mine(list[i]))for(let k=0;k<3;k++){const u=list[i+k],v=list[i+(k+1)%3],l=dist([f[u*10],f[u*10+1],f[u*10+2]],[f[v*10],f[v*10+1],f[v*10+2]]),q=dist(pos(u),pos(v));if(l>.002&&q>1e-4)R.push([q/l,u,v])}
        const mid=R.map(q=>q[0]).sort((a,b)=>a-b)[R.length>>1];for(const q of R)if(q[0]/mid>most){most=q[0]/mid;at=[...b.subarray(q[1]*40+28,q[1]*40+36)]}n+=R.length}return {most:+most.toFixed(2),n,at}})()`); };
  const axe = await J(`hotbar.findIndex(id=>id&&ITEMS[id]&&ITEMS[id].kind==='tool'&&ITEMS[id].tool.type==='axe')`), empty = await J('hotbar.findIndex(id=>!id)'), hot = await J('hotbar.slice()');
  await G(`sel=${axe};1`); await page.waitForTimeout(1500); let q = await look(); ok(q.pose === 'grip:axe' && q.perFrame > .8 && q.perFrame < 1.3, 'with the axe, one arm in his own sleeve', q);
  const cuff = await J('OWNSLEEVE16.cuff&&OWNSLEEVE16.cuff()'); ok(cuff > -.03 && cuff < .04, 'the linen of the cuff ends at the wrist, metres', cuff); ok(q.eye > 35, 'the forearm comes in from the side, degrees from the eye', q.eye); await shot('1-axe');
  await G('CB.recent=60;1'); await page.evaluate(() => window.__padDown(6, true)); await page.waitForTimeout(2500); q = await look(); ok(q.perFrame > .8 && q.eye > 35, 'on guard with it (LT)', q); await shot('2-guard'); await page.evaluate(() => window.__padDown(6, false));
  const slot = empty >= 0 ? empty : axe; await G(`${empty >= 0 ? '' : `hotbar[${axe}]=null;`}sel=${slot};CB.recent=60;1`); await page.waitForTimeout(2500); q = await look(); ok(q.perFrame > 1.7, 'bare fists: both arms in their sleeves', q); await shot('3-fists');
  await page.evaluate(() => window.__padDown(7, true)); const hit = await until('!!CB.swing', 20000); await page.evaluate(() => window.__padDown(7, false)); ok(hit, 'a punch (RT)'); await shot('4-punch');
  /* the punching arm, as it is drawn: every edge of the sleeve against its length at rest. A shoulder's own joints, worked out for an arm that no shoulder could hold, tore it open at the elbow */
  const torn = await torn_();
  ok(torn && torn.n > 1000 && torn.most < 4, 'the sleeve of a punching arm is whole: no edge drawn out to more than four times its length', torn);
  /* only what covers the arm is drawn: the coat stops at the shoulder, and drawn with the doublet it cut through it in green scraps (26 and 27: the elbows, turned half way) */
  const layers = await J(`(e=>{const b=e.groups.find(g=>g.name==='coat'),a=new Set();if(!b||!e.arms)return null;const only=new Set(e.near.subarray(b.near[0],b.near[0]+b.near[1])),was=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);let n=0;for(let i=b.near[0];i<b.near[0]+b.near[1];i+=3){const q=j=>j>2&&j<7||j>17&&j<22||j===26||j===27;if(q(e.joint[e.near[i]])&&q(e.joint[e.near[i+1]])&&q(e.joint[e.near[i+2]]))n+=3}let all=0;for(const g of e.groups){if(g.bit&e.cap)continue;for(let i=g.near[0];i<g.near[0]+g.near[1];i+=3){const q=j=>j>2&&j<7||j>17&&j<22||j===26||j===27;if(q(e.joint[e.near[i]])&&q(e.joint[e.near[i+1]])&&q(e.joint[e.near[i+2]]))all+=3}}return {coat:n,all,drawn:e.arms.n}})(WEAR16.sets.get('mateo-day@mateo'))`);
  ok(layers && layers.coat > 0 && layers.drawn === layers.all - layers.coat, 'the doublet without the coat over it, corners', layers);
  await G(`hotbar[${axe}]=${JSON.stringify(hot[axe])};sel=${axe};CB.recent=0;1`); await page.waitForTimeout(3000); q = await look(); ok(q.pose === 'grip:axe' && q.eye > 35, 'the axe again after the fists: the elbow is where it belongs', q); await shot('5-axe-again');
  await G('law.dirt=70;P.blood107=60;P.pitch=-.9;1'); await page.waitForTimeout(3000); q = await look(); ok(q.perFrame > .8, 'dirty, bloody, looking down', q); await shot('6-dirty'); await G('law.dirt=0;P.blood107=0;P.pitch=-.12;1');
  const cost = await J('({ms:+HAND1214.ms.toFixed(2),wear:WEAR16.lastTris|0})'); console.log('    first-person arm, ms a frame here:', JSON.stringify(cost));
  await G(`law.outfit='tunic';1`); await page.waitForTimeout(2500); q = await look(); ok(q.perFrame === 0 && q.pose === 'grip:axe', 'the tunic has no sewn sleeve: the rolled one stays', q); await shot('7-tunic');
  await G(`law.outfit='alvaroMedieval1';1`); await page.waitForTimeout(1500); q = await look(); ok(q.perFrame > .8, 'his doublet again', q);
  await G('S.wear16=false;1'); await page.waitForTimeout(800); q = await look(); ok(q.perFrame === 0, 'new clothes switched off: the rolled sleeve', q); await G('delete S.wear16;1');
  const err = await J('[OWNSLEEVE16.err,HAND1214.err,HAND1214.failed,WEAR16.err]'); ok(err[0] === null && err[1] === null && !err[2] && err[3] === null, 'nothing failed inside', err);
  ok(!(errors || []).length, 'no page errors', (errors || []).slice(0, 3)); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await Promise.race([browser.close(), new Promise(r => setTimeout(r, 4000))]); try { server.close(); } catch (_) {} process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL', e && e.stack || e); process.exit(1); });
