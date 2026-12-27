/* The sacred dragon tree wears the supplied scan (055zzb). The Story on the virtual Xbox controller: the scan loads and
   replaces the procedural meshes (near indexed, far plain), keeps its place and size, carries the offerings' tips, casts
   its shadow with the far level, and draws without page errors. Screenshots: qa/dragon-tree/. Run: node tests/dragon-tree.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'dragon-tree'); fs.mkdirSync(OUT, { recursive: true });
// Software graphics can spend longer than a timeout drawing the next unrequested frame.
const manual = process.env.TREE_SHOTS === '1';
if (manual) process.env.PRE_INIT = path.join(__dirname, 'tree-frames.js');
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, manual ? 1500000 : 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = async s => {
    let timer;
    try {
      return await Promise.race([page.evaluate(x => window.__fix111.ev(x), s),
        new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('Evaluation timed out at ' + s.slice(0, 90))), manual ? 180000 : 60000); })]);
    } finally { clearTimeout(timer); }
  };
  const frame = async delay => {
    if (!manual) return page.waitForTimeout(delay);
    await page.evaluate(() => { window.__treePaint = true; });
    await page.waitForFunction(() => window.__treePaint === false, null, {timeout: 240000});
  };
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  const until = async (expr, ms = 60000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(500); } return false; };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  const run = () => J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`);
  for (let i = 0; i < 25; i++) { if (await run() === true && i > 2) break; await clear(); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await page.waitForTimeout(3000); }
  await clear();
  ok(await until(`!!(window.DRAGON_TREE&&(DRAGON_TREE.ready||DRAGON_TREE.error))`), 'the scan has loaded');
  const st = await J(`{tipY:(LOOK831.tips||[]).reduce((m,t)=>Math.max(m,t[1]),0),ready:DRAGON_TREE.ready,error:DRAGON_TREE.error,near:DRAGON_TREE.near,far:DRAGON_TREE.far,ibuf:!!IB82.M.dragold82.ibuf,n:IB82.M.dragold82.n,farN:IB82.M.dragold82L.n,farI:!!IB82.M.dragold82L.ibuf,tips:(LOOK831.tips||[]).length,tree:(()=>{const t=treeCanopies.find(t=>t.sacred81);return t&&{x:+t.x.toFixed(1),z:+t.z.toFixed(1),y:+t.y.toFixed(1),sp:t.sp,cut:!!ISL81.cut}})()}`);
  console.log('   ', JSON.stringify(st));
  ok(st.ready && !st.error, 'ready, no load error');
  ok(st.ibuf && st.n === st.near * 3 && st.near > 30000, 'near tree drawn indexed (' + st.near + ' triangles)');
  ok(!st.farI && st.farN === st.far * 3 && st.far > 1000, 'far tree is a plain list (' + st.far + ' triangles)');
  ok(st.tips >= 12 && st.tipY < 12, 'offerings hang from ' + st.tips + ' tips under the crown (highest ' + st.tipY + ')');
  ok(await J(`l116Mesh('dragold82').n===IB82.M.dragold82L.n`), 'the shadow pass casts it with the far level');
  ok(!!st.tree, 'the sacred tree stands in the vale');
  if (st.tree) {
    const look = async (d, a, pitch, name) => {
      await G(`(()=>{const t=treeCanopies.find(t=>t.sacred81);const a=${a};P.x=t.x+Math.sin(a)*${d};P.z=t.z+Math.cos(a)*${d};P.y=surfaceY(P.x,P.z);P.yaw=Math.atan2(P.x-t.x,P.z-t.z);P.pitch=${pitch};if(typeof setTod==='function')setTod(.45);else if(typeof tod!=='undefined')tod=.45;return 1})()`);
      await frame(6000); if (manual) await frame(0);
      await page.screenshot({ path: path.join(OUT, name), timeout: 180000 });
      /* what the tree pass draws in one frame from here (for octahedral impostors: how much is far away) */
      console.log('   ' + name + ' tree pass', JSON.stringify(await J(`(()=>{if(!window.__tp){window.__tp={};const o=ib82Flush;ib82Flush=function(){if(__tp.on){__tp.on=0;const r={};let iv=0,ii=0;for(const k in IB82.q){const q=IB82.q[k];if(!q.n)continue;const M=IB82.M[k];const v=q.n*(M.n||0);r[k]=[q.n,v];iv+=v;ii+=q.n;}__tp.last={inst:ii,verts:iv,top:Object.entries(r).sort((a,b)=>b[1][1]-a[1][1]).slice(0,8)};}return o.apply(this,arguments)}}__tp.on=1;return 1})()`)));
      await frame(2500); console.log('     ', JSON.stringify(await J(`window.__tp.last||null`)));
    };
    const drawn0 = await J(`IB82.M.dragold82.drawn||0`);
    await look(30, 0.6, 0.18, '1-from-the-vale.png');
    await look(16, 2.4, 0.42, '2-under-the-crown.png');
    /* every red offering strip drawn hangs inside the crown's footprint, below its top */
    const sp = await J(`(()=>{const t=treeCanopies.find(t=>t.sacred81);const q=IB82.q.strip831;window.__sp=null;const o=ib82Flush;ib82Flush=function(){const q=IB82.q.strip831;if(q&&q.n&&!window.__sp){const r=[];for(let i=0;i<q.n;i++){const o=i*12;r.push([+(Math.hypot(q.d[o]-t.x,q.d[o+2]-t.z)).toFixed(1),+(q.d[o+1]-t.y).toFixed(1)])}window.__sp=r}return o.apply(this,arguments)};return 1})()`);
    await frame(3000);
    const strips = await J(`window.__sp`) || [];
    const I = await J(`DRAGON_TREE.inst||{sx:1.45,sy:1.45,sz:1.45}`); console.log('   tree drawn at scale', I.sx, I.sy, I.sz);
    const far = strips.filter(s => s[0] > 5.8 * Math.max(I.sx, I.sz) + .5 || s[1] > 12.6 * I.sy || s[1] < 0);
    console.log('   strips', strips.length, 'max r', Math.max(0, ...strips.map(s => s[0])), 'y', Math.min(99, ...strips.map(s => s[1])), '..', Math.max(0, ...strips.map(s => s[1])));
    ok(strips.length > 0 && !far.length, 'offering strips hang within the crown (' + strips.length + ' drawn, ' + far.length + ' outside ' + JSON.stringify(far.slice(0, 4)) + ')');
    if (process.env.NOSTRIP) { await G(`(stripsDraw831=()=>{},1)`); await frame(4000); await page.screenshot({ path: path.join(OUT, '2b-no-strips.png') }); }
    const fa = await J(`(()=>{const t=treeCanopies.find(t=>t.sacred81);let best=0,bh=-1e9;for(let i=0;i<16;i++){const a=i/16*6.283,x=t.x+Math.sin(a)*85,z=t.z+Math.cos(a)*85,h=surfaceY(x,z);if(h>bh){bh=h;best=a}}return +best.toFixed(3)})()`);
    await look(85, fa, 0.08, '3-far.png');
    ok(await J(`IB82.M.dragold82.drawn||0`) > drawn0, 'the near scan is drawn (' + await J(`IB82.M.dragold82.drawn||0`) + ' draws)');
  }
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
