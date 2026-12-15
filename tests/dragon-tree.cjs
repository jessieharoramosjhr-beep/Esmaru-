/* The sacred dragon tree wears the supplied scan (055zzb). The Story on the virtual Xbox controller: the scan loads and
   replaces the procedural meshes (near indexed, far plain), keeps its place and size, carries the offerings' tips, casts
   its shadow with the far level, and draws without page errors. Screenshots: qa/dragon-tree/. Run: node tests/dragon-tree.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'dragon-tree'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 20000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  const until = async (expr, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(500); } return false; };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await until(`!!(window.DRAGON_TREE&&(DRAGON_TREE.ready||DRAGON_TREE.error))`), 'the scan has loaded');
  const st = await J(`{ready:DRAGON_TREE.ready,error:DRAGON_TREE.error,near:DRAGON_TREE.near,far:DRAGON_TREE.far,ibuf:!!IB82.M.dragold82.ibuf,n:IB82.M.dragold82.n,farN:IB82.M.dragold82L.n,farI:!!IB82.M.dragold82L.ibuf,tips:(LOOK831.tips||[]).length,tree:(()=>{const t=treeCanopies.find(t=>t.sacred81);return t&&{x:+t.x.toFixed(1),z:+t.z.toFixed(1),y:+t.y.toFixed(1),sp:t.sp,cut:!!ISL81.cut}})()}`);
  console.log('   ', JSON.stringify(st));
  ok(st.ready && !st.error, 'ready, no load error');
  ok(st.ibuf && st.n === st.near * 3 && st.near > 30000, 'near tree drawn indexed (' + st.near + ' triangles)');
  ok(!st.farI && st.farN === st.far * 3 && st.far > 1000, 'far tree is a plain list (' + st.far + ' triangles)');
  ok(st.tips >= 12, 'offerings hang from ' + st.tips + ' rosette tips');
  ok(await J(`l116Mesh('dragold82').n===IB82.M.dragold82L.n`), 'the shadow pass casts it with the far level');
  ok(!!st.tree, 'the sacred tree stands in the vale');
  if (st.tree) {
    const look = async (d, a, pitch, name) => {
      await G(`(()=>{const t=treeCanopies.find(t=>t.sacred81);const a=${a};P.x=t.x+Math.sin(a)*${d};P.z=t.z+Math.cos(a)*${d};P.y=surfaceY(P.x,P.z);P.yaw=Math.atan2(P.x-t.x,P.z-t.z);P.pitch=${pitch};if(typeof setTod==='function')setTod(.45);else if(typeof tod!=='undefined')tod=.45;return 1})()`);
      await page.waitForTimeout(6000); await page.screenshot({ path: path.join(OUT, name) }).catch(e => console.log('shot', e.message));
    };
    const drawn0 = await J(`IB82.st.inst`);
    await look(30, 0.6, 0.18, '1-from-the-vale.png');
    await look(16, 2.4, 0.42, '2-under-the-crown.png');
    await look(110, 4.2, 0.06, '3-far.png');
    ok(await J(`IB82.st.inst`) > drawn0, 'trees are drawn');
  }
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
