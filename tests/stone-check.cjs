/* Stone works check: finds the dry-stone walls, terraces and ruins the island generated and photographs each from its open side,
   to show the rubble masonry and that the ground meets the wall (no black band, no see-through holes).
   node tests/stone-check.cjs ["First Light"]   SHOTS=dir   N=6 how many to photograph. */
const path = require('path');
process.env.START_ONLY = '1'; process.env.PAD = '1';
if (!process.argv[2]) process.argv[2] = 'First Light';   /* the Empty Sandbox island has no walls, terraces or ruins */
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS, fails = [];
  const G = src => page.evaluate(s => { try { return window.__fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, src);
  const skip = () => page.evaluate(async () => { /* on the controller: D-pad to the button, then A */ for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$|^Go on$|^Close$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  await skip(); await page.waitForTimeout(800); await skip();
  await G('(HS.sig = "", hsSync(true), 1)'); await page.waitForTimeout(1500);
  const st = await page.evaluate(() => window.__fix111.stone());
  const kinds = {}; for (const f of st.feats) kinds[f.kind] = (kinds[f.kind] || 0) + 1;
  const verts = st.feats.reduce((a, f) => a + f.verts, 0), cells = st.feats.reduce((a, f) => a + f.n, 0);
  console.log('stone works', JSON.stringify(kinds), 'cells', cells, 'vertices', verts, '(' + (verts * 40 / 1048576).toFixed(1) + ' MB)', 'meshes built', st.built, 'err', st.err);
  if (verts > 400000) fails.push('the stone works are too heavy for a phone: ' + verts + ' vertices');
  if (!st.feats.length) fails.push('no stone works found');
  if (st.err) fails.push('module error: ' + st.err);
  const unbuilt = st.feats.filter(f => !f.verts); if (unbuilt.length) fails.push(unbuilt.length + ' stone works without a mesh');
  /* pick a few of each kind, near-first */
  const order = []; for (const k of ['terrace', 'wall', 'ruin']) order.push(...st.feats.map((f, i) => ({ f, i })).filter(o => o.f.kind === k).slice(0, +(process.env.N || 2)));
  for (const { f, i } of order) {
    const view = await G(`(() => { const F = STW111.feats[${i}]; const [x0, z0, x1, z1] = F.box, cx = (x0 + x1 + 1) / 2, cz = (z0 + z1 + 1) / 2;
      /* stand on the open side: the lowest ground around, 6 to 8 m out */
      let best = null; for (let a = 0; a < 16; a++) { const ang = a / 16 * 6.283, R = Math.max(x1 - x0, z1 - z0) / 2 + 6, x = Math.floor(cx + Math.sin(ang) * R), z = Math.floor(cz + Math.cos(ang) * R);
        if (x < 2 || z < 2 || x >= SX - 2 || z >= SZ - 2) continue; const g = terrainHeights[x + z * SX]; if (g <= SEA) continue; if (!best || g < best.g) best = { x, z, g }; }
      if (!best) return null; const top = Math.max(...F.cells.map(c => idxXYZ(c)[1])) + 1, low = Math.min(...F.cells.map(c => idxXYZ(c)[1]));
      /* float a little above the wall top so the slope in front does not hide its foot */
      P.x = best.x + .5; P.z = best.z + .5; P.flying = true; P.y = Math.max(best.g + 1.02, top + 1.2); P.vx = P.vy = P.vz = 0;
      P.yaw = Math.atan2(P.x - cx, P.z - cz); P.pitch = Math.atan2((low + top) / 2 - (P.y + 1.6), Math.hypot(P.x - cx, P.z - cz));
      return { kind: F.kind, cells: F.cells.length, at: [best.x, best.g, best.z], box: F.box }; })()`);
    console.log('view', JSON.stringify(view));
    if (!view) continue;
    await page.waitForTimeout(3000); await skip();
    if (shots) await page.screenshot({ path: path.join(shots, 'stone-' + f.kind + '-' + i + '.png'), timeout: 90000 }).catch(() => console.log('(shot timed out)'));
  }
  const fin = await page.evaluate(() => { let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) { } return log.map(e => e.m + ' @ ' + e.w).slice(-6); });
  console.log(fails.length ? 'FAIL' : 'PASS', JSON.stringify(fails), errors.slice(0, 5), fin);
  await browser.close(); server.close(); process.exit(fails.length || errors.length ? 1 : 0);
});
