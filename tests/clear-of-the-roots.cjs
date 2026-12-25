/* Clear of the roots (CLEAR16, 055zzzzzv), on the virtual Xbox controller: nobody at the landing stands inside a dragon tree, someone put there steps out, someone in a
   scene is left alone, and Fray Tomás can be seen when he asks what we came for. Pictures in qa/clear-of-the-roots. Run: node tests/clear-of-the-roots.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'clear-of-the-roots'); fs.mkdirSync(OUT, { recursive: true });
setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 420000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  const shot = n => page.screenshot({ path: path.join(OUT, n + '.jpg'), type: 'jpeg', quality: 84, timeout: 120000 });
  for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break; await page.evaluate(() => window.__padChoose('^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume)')).catch(() => {}); await page.evaluate(() => window.__padPress(0, 120)); await wait(400); }
  ok(await J('CLEAR16.on&&!CLEAR16.err'), 'the module is loaded ' + JSON.stringify(await J('CLEAR16.err')));
  const inside = `villagers().filter(e=>!e.dead&&!e.hidden).flatMap(e=>treeCanopies.filter(t=>CLEAR16.tree(t)&&Math.hypot(e.x-t.x,e.z-t.z)<CLEAR16.foot(t)-.02).map(t=>[e.v.name,+Math.hypot(e.x-t.x,e.z-t.z).toFixed(2)]))`;
  for (let i = 0; i < 40 && ((await J(inside)) || []).length; i++) await wait(500);
  const left = await J(inside); ok(Array.isArray(left) && !left.length, 'nobody at the landing stands in a trunk ' + JSON.stringify(left));
  /* a tree near the landing, and Gil put in the middle of it: far away, then close by */
  const tree = await J(`(()=>{const t=treeCanopies.filter(CLEAR16.tree).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];window.__t=t;return t&&{x:t.x,z:t.z,r:CLEAR16.foot(t),d:Math.hypot(t.x-P.x,t.z-P.z)}})()`); console.log('    ', JSON.stringify(tree));
  if (tree) {
    const put = x => G(`(()=>{const e=campaignPerson70('Gil');window.__g=e;e.x=__t.x+${x};e.z=__t.z+.2;e.y=__t.y;e.state='wander';e.v.path=null;return 1})()`), at = () => J('Math.hypot(__g.x-__t.x,__g.z-__t.z)-CLEAR16.foot(__t)');
    await put(.5); for (let i = 0; i < 40 && await at() < -.02; i++) await wait(400); ok(await at() > -.02, 'Gil steps out of the trunk: ' + (await at()).toFixed(2) + ' m clear'); ok(await J('standOK(Math.floor(__g.x),Math.floor(__g.y+.1),Math.floor(__g.z))||Math.abs(__g.y-(groundY(Math.floor(__g.x),Math.floor(__g.z))+1))<1.1'), 'and stands on the ground');
    const held = await J(`(()=>{const e=__g,out=[CLEAR16.idle(e)];for(const [o,k] of [[e.v,'sleeping'],[e.v,'captive'],[e,'dead'],[e,'brawl'],[e,'hidden']]){const was=o[k];o[k]=1;out.push(CLEAR16.idle(e));o[k]=was}return out})()`); ok(JSON.stringify(held) === '[true,false,false,false,false,false]', 'nobody asleep, held, dead, fighting or away is moved ' + JSON.stringify(held));
  }
  /* the question at the landing */
  await G(`(()=>{const e=campaignPerson70('Fray Tomás');window.__f=e;P.x=e.x+1.5;P.z=e.z;P.y=e.y;P.yaw=Math.atan2(-(e.x-P.x),-(e.z-P.z));return 1})()`); await wait(1200);
  { const p = await J(`HH.shore18.state().crew[String(uid68(__f))]`), c = await J(`treeCanopies.filter(CLEAR16.tree).every(t=>Math.hypot(${p.x}-t.x,${p.z}-t.z)>CLEAR16.foot(t)-.02)`); ok(c === true, 'his place in the camp is clear of the trunk as well ' + JSON.stringify(p)); }
  ok(await J('STORY1.ask(window.__f)'), 'Fray Tomás asks what we came for');
  for (const n of ['1-two-of-them', '2-his-face']) { await wait(n[0] === '1' ? 700 : 3500); await shot(n); const s = await J(`(()=>{const e=__f,p=DIR78.prev;if(!p)return null;const sx=e.x-p.x,sz=e.z-p.z,L=sx*sx+sz*sz;return {kind:p.kind,wood:treeCanopies.filter(CLEAR16.tree).filter(t=>{const f=((t.x-p.x)*sx+(t.z-p.z)*sz)/L;return f>.02&&f<1&&Math.hypot(p.x+sx*f-t.x,p.z+sz*f-t.z)<t._rad*2.4}).length}})()`); ok(s && !s.wood, n + ': no trunk between the lens and him ' + JSON.stringify(s)); }
  const log = await J("typeof ERRLOG==='undefined'?[]:ERRLOG.map(e=>e.m+' @ '+e.w)"); for (const e of log) console.log('    problem log: ' + e); ok(!log.length && !await J('CLEAR16.err'), 'nothing in the problem log');
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.error(e); process.exit(1); });
