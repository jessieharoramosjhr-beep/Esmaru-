/* Paths check, on the controller: lays a footpath and a lane in a sandbox (a T junction, a sharp bend and a lane narrowing into a
   footpath), then stands at the end of the footpath and does what a player does: Y (Extend Footpath), walks a curve with the left stick,
   Y to finish. Checks the new path leaves the old one smoothly (no kink) and that every joint got a drawn join; photographs them.
   node tests/paths-check.cjs ["Empty Sandbox"]   SHOTS=dir   PRESS=ms per press */
const path = require('path');
process.env.START_ONLY = '1'; process.env.PAD = '1';
if (!process.argv[2]) process.argv[2] = 'Empty Sandbox';
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const shots = process.env.SHOTS, fails = [], PRESS = +(process.env.PRESS || 200);
  const G = src => page.evaluate(s => { try { return window.__fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, src);
  const press = (i, ms) => page.evaluate(([i, ms]) => window.__padPress(i, ms), [i, ms || PRESS]);
  const shot = async n => { if (shots) await page.screenshot({ path: path.join(shots, 'paths-' + n + '.png'), timeout: 90000 }).catch(() => console.log('(shot timed out)')); };
  const skip = () => page.evaluate(async () => { /* on the controller: D-pad to the button, then A */ for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$|^Go on$|^Close$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  for (let i = 0; i < 4; i++) { await skip(); await page.waitForTimeout(800); }
  /* setup: a flat, open patch of ground, then the paths a player would have laid already */
  const site = await G(`(() => { const ok = (x, z) => { const g = terrainHeights[x + z * SX]; if (g <= SEA + 1) return false; for (let dz = -12; dz <= 12; dz += 2) for (let dx = -12; dx <= 12; dx += 2) { const X = x + dx, Z = z + dz; if (X < 3 || Z < 3 || X >= SX - 3 || Z >= SZ - 3) return false; const h = terrainHeights[X + Z * SX]; if (Math.abs(h - g) > 2 || lotAt[X + Z * SX] || roadG[X + Z * SX] || world[IDX(X, h + 1, Z)] === WATER) return false; } return !props.some(p => Math.hypot(p.cx - x, p.cz - z) < 16); };
    for (let r = 0; r < 90; r += 3) for (let a = 0; a < 16; a++) { const x = Math.round(P.x + Math.sin(a * .39) * r), z = Math.round(P.z + Math.cos(a * .39) * r); if (x > 14 && z > 14 && x < SX - 14 && z < SZ - 14 && ok(x, z)) return [x, z]; } return null; })()`);
  if (!site || typeof site === 'string') { console.log('FAIL no open ground', site); await browser.close(); server.close(); process.exit(1); }
  const [X, Z] = site; console.log('site', site);
  const laid = await G(`(() => { const X = ${X}, Z = ${Z}, r = []; town.coin = Math.max(town.coin, 2000); /* the treasury pays for the setup */
    const lay = (a, b, t) => { const ck = roadCheck(a, null, b, t); const ok = placeRoad(a, null, b, t); r.push(ok ? 'ok' : 'refused: ' + (ck.rule || (ck.lots ? 'lots' : '') || (ck.water ? 'water' : '') || 'coins ' + ck.cost + '/' + Math.round(town.coin))); };
    lay([X - 8, Z + .5], [X + 2, Z + .5], 1);            /* a footpath running east, ending at X+2 */
    lay([X - 3, Z + .5], [X - 3, Z - 7], 1);             /* a footpath off its side: a T */
    lay([X - 3, Z - 7], [X + 3, Z - 4], 1);              /* a sharp bend at its far end */
    lay([X - 8, Z + .5], [X - 8, Z + 8], 2);             /* a lane meeting the footpath's west end at a corner, wider than it */
    return { r, segs: net.segs.length, nodes: net.nodes.length }; })()`);
  console.log('laid', JSON.stringify(laid));
  /* the player walks to the footpath's east end and faces on along it */
  await G(`(() => { P.x = ${X} + 1.2; P.z = ${Z} + .5; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + .02; P.vx = P.vy = P.vz = 0; P.yaw = -Math.PI / 2; P.pitch = -.2; })()`);
  await page.waitForTimeout(1500);
  const prompt = await page.evaluate(() => (document.getElementById('ctx') || {}).innerText || '');
  console.log('prompt at the end of the path:', JSON.stringify(prompt.replace(/\s+/g, ' ').slice(0, 80)));
  await press(3);                                                            /* Y: Extend Footpath */
  await page.waitForTimeout(800);
  let walk = await G('BB113.walk ? { pts: BB113.walk.pts.length, type: BB113.walk.type } : null');
  console.log('after Y', JSON.stringify(walk));
  if (!walk) fails.push('Y at the end of the footpath did not start extending it');
  else {
    /* walk on east, then bear right: left stick forward, a touch of right stick to steer, as a player does */
    const t0 = Date.now(); let moved = 0;
    for (let i = 0; i < 90 && moved < 13; i++) {
      await page.evaluate(([y, rx]) => { window.__padAxis(1, y); window.__padAxis(2, rx); }, [-1, moved > 4 ? .16 : 0]);
      await page.waitForTimeout(400); moved = await G(`Math.hypot(P.x - (${X} + 2), P.z - (${Z} + .5))`); }
    await page.evaluate(() => { for (let a = 0; a < 4; a++) window.__padAxis(a, 0); });
    walk = await G('BB113.walk ? BB113.walk.pts.length : 0'); console.log('walked', moved.toFixed ? moved.toFixed(1) : moved, 'm,', walk, 'trail points,', ((Date.now() - t0) / 1000).toFixed(0), 's');
    await shot('0-walking');
    const before = await G('net.segs.length');
    await skip(); if (await G('inMenu')) { await skip(); await page.waitForTimeout(800); }   /* a tour card that popped up mid-walk */
    console.log('before finishing', JSON.stringify(await G('({ walk: !!BB113.walk, inMenu, paused })')));
    /* what the finish will see: the pieces and each one's check, and every message the game shows */
    console.log('pieces', JSON.stringify(await G(`(() => { if (!BB113.walk) return 'no walk'; const pcs = bbRoadPieces113(BB113.walk);
      return pcs.map(q => { const ck = roadCheck(q[0], q[1], q[2], BB113.walk.type); return { a: q[0].map(v => +v.toFixed(1)), b: q[2].map(v => +v.toFixed(1)), cost: ck.cost, rule: ck.rule || '', lots: ck.lots || 0 }; }); })()`)));
    await G(`(() => { window.__tl = []; const o = toast; toast = function () { window.__tl.push([...arguments].slice(0, 2).join(': ')); return o.apply(this, arguments); }; })()`);
    await press(3);                                                          /* Y: finish */
    await page.waitForTimeout(1500);
    const after = await G('net.segs.length'); console.log('segments', before, '->', after, 'walk now', await G('!!BB113.walk'), 'messages:', JSON.stringify(await page.evaluate(() => window.__tl || [])));
    if (after <= before) fails.push('Y did not lay the extension (' + before + ' -> ' + after + ')');
  }
  /* the join where the extension leaves the old path: the two tangents should run on, not kink */
  const join = await G(`(() => { const n = nodeNear([${X} + 2, ${Z} + .5], .6); if (!n) return 'no node at the old end';
    const segs = net.segs.filter(s => s.a === n.id || s.b === n.id); if (segs.length !== 2) return 'the old end has ' + segs.length + ' pieces';
    const out = segs.map(s => { const d = bezD(...segEnds(s), s.a === n.id ? 0 : 1), L = Math.hypot(d[0], d[1]) || 1; return s.a === n.id ? [d[0] / L, d[1] / L] : [-d[0] / L, -d[1] / L]; });
    const dot = out[0][0] * out[1][0] + out[0][1] * out[1][1]; return { turnDeg: +(180 - Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI).toFixed(1), eased: RJ111.eased || 0 }; })()`);
  console.log('join at the old end', JSON.stringify(join));
  if (typeof join === 'string') fails.push(join); else if (join.turnDeg > 12) fails.push('the extension kinks off the old path by ' + join.turnDeg + ' degrees');
  /* build the mesh now and read what the joins did */
  const st = await G(`(() => { buildRoadMesh(); const s = HH.routes1208.state.roadStats || {}; const deg = new Map(); for (const g of net.segs) for (const id of [g.a, g.b]) deg.set(id, (deg.get(id) || 0) + 1);
    return { smooth: !!s.smooth111, joins: s.joins, patches: RJ111.patches, mitres: RJ111.mitres, fallback: RJ111.fallback, finite: s.finite, err: FIX111.err, nodes2: [...deg.values()].filter(v => v === 2).length, nodes3: [...deg.values()].filter(v => v >= 3).length }; })()`);
  console.log('road mesh', JSON.stringify(st));
  if (!st.smooth || st.fallback) fails.push('the smooth road builder did not run (' + st.err + ')');
  if (!st.finite) fails.push('the road mesh has bad numbers');
  if (st.nodes3 && st.patches < st.nodes3) fails.push('a junction got no join');
  /* pictures: from above the T and the bend, and along the extension */
  /* aim at the real junction and the real extension, looking down on them from high enough to clear the trees */
  const aim = await G(`(() => { const deg = new Map(); for (const g of net.segs) for (const id of [g.a, g.b]) deg.set(id, (deg.get(id) || 0) + 1);
    const j = net.nodes.find(n => (deg.get(n.id) || 0) >= 3), e = net.segs[net.segs.length - 1], ee = e && segEnds(e);
    return { j: j ? [j.x, j.z] : null, e: ee ? [(ee[0][0] + ee[2][0]) / 2, (ee[0][1] + ee[2][1]) / 2] : null }; })()`);
  console.log('aim', JSON.stringify(aim));
  const views = [['2-bend', X + 6, Z - 1, Math.PI * .75, -.7, 5], ['4-lane', X - 13, Z + 4, -Math.PI / 2, -.7, 4]];
  if (aim.j) views.unshift(['1-junction', aim.j[0] - .5, aim.j[1] - .5, Math.PI, -1.35, 11]);
  if (aim.e) views.push(['3-extension', aim.e[0] - .5, aim.e[1] - .5, Math.PI, -1.35, 11]);
  for (const [k, x, z, yaw, pitch, up] of views) {
    await G(`(() => { P.x = ${x} + .5; P.z = ${z} + .5; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + ${up}; P.vx = P.vy = P.vz = 0; P.flying = true; P.yaw = ${yaw}; P.pitch = ${pitch}; })()`);
    await page.waitForTimeout(2500); await skip(); if (await G('inMenu')) { await press(1); await page.waitForTimeout(600); } await shot(k); }
  const fin = await page.evaluate(() => { let log = []; try { log = JSON.parse(localStorage.getItem('hh_errors') || '[]'); } catch (_) { } return log.map(e => e.m + ' @ ' + e.w).slice(-6); });
  console.log(fails.length ? 'FAIL' : 'PASS', JSON.stringify(fails), errors.slice(0, 5), fin);
  await browser.close(); server.close(); process.exit(fails.length || errors.length ? 1 : 0);
});
