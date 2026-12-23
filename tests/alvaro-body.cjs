/* Álvaro keeps his supplied body (055ztb), in scenes and reflections; play itself is at eye level. First Light on the virtual Xbox controller:
   a founder loaded unmarked (as saves from before 11 Dec are) is marked again and drawn with the supplied mesh;
   an heir is never marked. Screenshots: qa/alvaro-body/. Run: node tests/alvaro-body.cjs */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1';   /* 1x pixels: SwiftShader renders 2x at about one frame a second */ process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'alvaro-body'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 560000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 20000))]);
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const st = async () => JSON.parse(await G(`JSON.stringify({cast:FAM.dna&&FAM.dna.castId||null,ready:ALVARO_MESH.ready,draws:ALVARO_MESH.draws,cam:CAMERA63.draws,tp:thirdPerson63(),run:running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene,mesh:!!bodyDims(playerDNA(),FAM.age).alvaroMesh})`));
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK)/i.test(b.textContent.trim())); if (!b) return false; if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  for (let i = 0; i < 25; i++) {
    const s = await st(); if (s.run && i > 2) break;
    await page.evaluate(async () => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /Skip opening|^(Go on|Continue|Begin|Close|OK|Carry on|Later|Skip|Resume)/i.test(b.textContent.trim())); if (b) { if (!(await window.__padChoose('^' + b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))) b.click(); } else window.__padPress(0, 120); }).catch(() => {});
    await page.waitForTimeout(3000);
  }
  await G(`setCamera63('third')`); await page.waitForTimeout(2500);
  let s = await st(); ok(s.cast === 'pc.founder' && s.ready && s.mesh, 'fresh founder wears the supplied body ' + JSON.stringify(s));
  /* an old save: the founder unmarked. Hold the repair off (no true name) for one picture of what Jessie saw */
  await G(`(FAM.__tn=FAM.trueName112,FAM.trueName112=null,delete FAM.dna.castId,FAM.dna._v++,1)`); await page.waitForTimeout(2500);
  s = await st(); ok(!s.cast && !s.mesh, 'unmarked founder draws the old body (the bug) ' + JSON.stringify(s));
  await page.screenshot({ path: path.join(OUT, '1-old-save-before.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  await G(`(FAM.trueName112=FAM.__tn,1)`); for (let i = 0; i < 15; i++) { await page.waitForTimeout(1000); if (await G('FAM.dna.castId') === 'pc.founder') break; } await page.waitForTimeout(500);
  s = await st(); ok(s.cast === 'pc.founder' && s.mesh, 'repair marks him again (within a second of running frames) ' + JSON.stringify(s) + ' ' + await G('JSON.stringify([ALVARO_KEEP.why,ALVARO_KEEP.checks,ALVARO_KEEP.last,FAM.trueName112,FAM.castId112])'));
  /* the game is played at eye level since 130e660, so his body is only drawn in scenes and reflections: draw him once, the way a scene does */
  const drew = await G(`(() => { const d0 = ALVARO_MESH.draws, sk = skyState(); while (gl.getError()); drawHumanMesh(playerDNA(), FAM.age, FAM.dna.wear || 'everyday', null, P.x, P.y, P.z - 2, 0, 0, 0, 1, {}, { vp: mVP, sc: sk.sc, lvl: 1, amb: .5, sunF: 1, bl: 0, fogNear: 50, fogFar: 100, fogCol: [0, 0, 0], a: 1 }); return JSON.stringify([ALVARO_MESH.draws - d0, gl.getError()]); })()`);
  ok(drew === '[1,0]', 'his supplied body draws in a scene without a fault ' + drew);
  await clear(); await page.waitForTimeout(1200); await page.screenshot({ path: path.join(OUT, '2-old-save-after.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  /* the load path */
  ok(await G(`(delete FAM.dna.castId,ALVARO_KEEP.keep('load'))`) === true, 'load hook marks an unmarked founder');
  /* walk with the left stick: still him */
  await clear(); await page.evaluate(() => window.__padAxis(1, -1)); await page.waitForTimeout(2000); await page.evaluate(() => window.__padAxis(1, 0));
  s = await st(); ok(s.cast === 'pc.founder' && s.mesh, 'still himself after walking ' + JSON.stringify(s));
  await clear(); await page.waitForTimeout(1200); await page.screenshot({ path: path.join(OUT, '3-walking.png'), timeout: 120000 }).catch(e => console.log('   (screenshot skipped: ' + e.message.split('\n')[0] + ')'));
  /* an heir is never marked */
  await G(`(FAM.__dna=FAM.dna,FAM.dna=randomDNA('m'),FAM.trueName112=null,1)`); await page.waitForTimeout(2000);
  s = await st(); ok(!s.cast && !s.mesh, 'an heir keeps their own body ' + JSON.stringify(s));
  /* someone else's authored DNA is never overwritten */
  await G(`(FAM.trueName112=FAM.__tn,FAM.dna=castDNA112('orig.willa-reed','f',null),1)`); await page.waitForTimeout(2000);
  ok(await G(`FAM.dna.castId`) === 'orig.willa-reed', 'another cast member\'s DNA is left alone');
  await G(`(FAM.dna=FAM.__dna,1)`);
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS');
  clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.message); process.exit(1); });
