/* Worn paths (WORN16), on the controller. Jessie, 16 Dec: "the paths are intersections all ugly", with four photos of
   real paths (trodden footpath, red-earth track, two-rut track with a green middle, crumbling dirt edges).
   In a sandbox: lays a dirt lane, a footpath crossing it, a footpath merging into it at a shallow angle and a second
   lane crossing the first, then walks there with the left stick and photographs them from eye height and from above,
   dry and after rain, and the old tile ribbons for comparison. Checks the wear map is built, the crossing is one
   worn patch, the tile ribbons and edge strips are gone for dirt paths on natural ground, and no page errors.
   Shots: qa/worn-paths. Run: node tests/worn-paths.cjs */
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'worn-paths'); fs.mkdirSync(OUT, { recursive: true });
process.env.START_ONLY = '1'; process.env.PAD = '1';
if (!process.argv[2]) process.argv[2] = 'Empty Sandbox';
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const perr = []; page.on('pageerror', e => { perr.push(String(e && e.message || e).slice(0, 200)); console.log('    pageerror', String(e && e.message || e).slice(0, 300)); });
  const G = src => page.evaluate(s => { try { return window.__fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, src);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = async n => { await page.waitForTimeout(700); await page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 90000 }).catch(() => console.log('(shot timed out)')); };
  const skip = () => page.evaluate(async () => { for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$|^Go on$|^Close$|^Continue$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  for (let i = 0; i < 5; i++) { await skip(); await page.waitForTimeout(800); }
  const site = await G(`(() => { const ok = (x, z) => { const g = terrainHeights[x + z * SX]; if (g <= SEA + 1) return false; for (let dz = -14; dz <= 14; dz += 2) for (let dx = -14; dx <= 14; dx += 2) { const X = x + dx, Z = z + dz; if (X < 3 || Z < 3 || X >= SX - 3 || Z >= SZ - 3) return false; const h = terrainHeights[X + Z * SX]; if (Math.abs(h - g) > 3 || lotAt[X + Z * SX] || roadG[X + Z * SX] || world[IDX(X, h + 1, Z)] === WATER) return false; } return !props.some(p => Math.hypot(p.cx - x, p.cz - z) < 12); };
    for (let r = 0; r < 200; r += 3) for (let a = 0; a < 16; a++) { const x = Math.round(P.x + Math.sin(a * .39) * r), z = Math.round(P.z + Math.cos(a * .39) * r); if (x > 16 && z > 16 && x < SX - 16 && z < SZ - 16 && ok(x, z)) return [x, z]; } return null; })()`);
  if (!site || typeof site === 'string') { console.log('FAIL no open ground', site); await browser.close(); server.close(); process.exit(1); }
  const [X, Z] = site; console.log('    site', site);
  const laid = await J(`(() => { const X = ${X}, Z = ${Z}, r = []; town.coin = Math.max(town.coin, 4000);
    const lay = (a, c, b, t) => { const ck = roadCheck(a, c, b, t); const ok = placeRoad(a, c, b, t); r.push(ok ? 'ok' : 'refused ' + (ck.rule || (ck.lots ? 'lots' : '') || (ck.water ? 'water' : '') || 'coins')); };
    lay([X - 14, Z + .5], null, [X + 14, Z + .5], 2);                 /* a dirt lane east-west */
    lay([X + .5, Z - 12], null, [X + .5, Z + 12], 1);                 /* a footpath crossing it */
    lay([X - 12, Z + 9], [X - 6, Z + 3], [X + 8, Z + 1], 1);          /* a footpath merging into the lane at a shallow angle */
    lay([X + 9, Z - 10], [X + 8, Z], [X + 10, Z + 11], 2);            /* a second lane crossing the first, curving */
    lay([X - 13, Z - 6], [X - 8, Z - 12], [X - 2, Z - 10], 12);        /* a Meadow Path: grass and flowers along both sides */
    return { r, segs: net.segs.length, nodes: net.nodes.length }; })()`);
  console.log('    laid', JSON.stringify(laid));
  ok(laid && laid.r && laid.r.filter(x => x === 'ok').length >= 3, 'the lanes and footpaths are laid (' + (laid && laid.r) + ')');
  /* walk there on the left stick from a few metres off, as a player does */
  await G(`(() => { P.x = ${X} - 4; P.z = ${Z} + 6; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + .05; P.vx = P.vy = P.vz = 0; P.yaw = Math.PI * .75; P.pitch = -.35; return 1; })()`);
  await page.evaluate(() => window.__padAxis(1, -1)); await page.waitForTimeout(1600); await page.evaluate(() => { for (let a = 0; a < 4; a++) window.__padAxis(a, 0); });
  for (let i = 0; i < 30; i++) { if (await G('WORN16.builds') > 0 && await G('roadMeshVer===net.ver')) break; await page.waitForTimeout(500); }
  const st = await J(`({ on: WORN16.on, builds: WORN16.builds, cells: WORN16.cells, ms: WORN16.ms, err: WORN16.err || '', roads: HH.routes1208.state.roadStats })`);
  console.log('    wear map', JSON.stringify(st));
  ok(st.on && st.builds >= 1 && st.cells > 200 && !st.err, 'the wear map is built from the network (' + st.cells + ' worn texels, ' + st.ms + ' ms)');
  ok(st.roads && st.roads.worn16 > 20, 'dirt paths on natural ground are worn into the terrain, not laid as tiles (' + (st.roads && st.roads.worn16) + ' spans)');
  /* the crossing is one worn patch: the wear at the lane-footpath crossing is as high as at the middle of either */
  const wear = await J(`(() => { const N = SX * 2, D = WORN16.data, at = (x, z) => { let m = 0; for (let dz = -2; dz <= 2; dz++) for (let dx = -2; dx <= 2; dx++) m = Math.max(m, D[(Math.floor(x * 2) + dx + (Math.floor(z * 2) + dz) * N) * 2]); return m; };
    return { cross: at(${X} + .5, ${Z} + .5), lane: at(${X} - 10, ${Z} + .5), foot: at(${X} + .5, ${Z} - 8), grass: D[(Math.floor((${X} + 5) * 2) + Math.floor((${Z} - 8) * 2) * N) * 2], meadowPath: at(${X} - 7.75, ${Z} - 10) }; })()`);
  console.log('    wear', JSON.stringify(wear));
  ok(wear.cross >= 230 && wear.lane >= 230 && wear.foot >= 200 && wear.grass === 0 && wear.meadowPath >= 200, 'the crossing is worn as one (no seam), the grass away from paths is untouched, the Meadow Path is worn earth too');
  for (let i = 0; i < 20 && !(await G('WORN16.meadow') > 40); i++) await page.waitForTimeout(500);
  const md = await J(`({ meadow: WORN16.meadow, err: WORN16.err || '', edges: typeof EDGE116 !== 'undefined' ? EDGE116.n : -1 })`); console.log('    meadow', JSON.stringify(md));
  ok(md.meadow > 40 && !md.err, 'the Meadow Path has long grass and wildflowers along both sides (' + md.meadow + ' planted)');
  /* Jessie, 16 Dec: "without the green stuff on the outside just the path", "a littler wider": the earth is wider than
     the old ribbon, no grass tufts grow on or beside an ordinary path, and the graded bed is lit evenly (no dark strips) */
  for (let i = 0; i < 20 && !(await G('WORN16.cleared > 0')); i++) await page.waitForTimeout(500);
  const look16 = await J(`(() => { const N = SX * 2, D = WORN16.data, w = (x, z) => D[(Math.floor(x * 2) + Math.floor(z * 2) * N) * 2];
    const it = []; try { for (const c of EDGE116.cells.values ? EDGE116.cells.values() : Object.values(EDGE116.cells)) for (const q of (c && c.it) || []) if (Math.abs(q[3] - (${Z} + .5)) < 2.2 && q[1] > ${X} - 13 && q[1] < ${X} - 3) it.push(+(q[3] - ${Z} - .5).toFixed(2)); } catch (e) { it.push('err ' + e.message); }
    const lv = []; for (let z = ${Z} - 2; z <= ${Z} + 3; z++) { const x = ${X} - 8; lv.push([+vSun(x, z, 1).toFixed(2), +vShade(x, z).toFixed(2)]); }
    return { footEdge: w(${X} + .5 + .6, ${Z} - 8), laneEdge: w(${X} - 10, ${Z} + .5 + 1.1), cleared: WORN16.cleared, tufts: it.length, tuftAt: it.slice(0, 6), light: lv }; })()`);
  console.log('    look', JSON.stringify(look16));
  /* earth cover as the shader draws it (000 worn16: cov = 1 - smoothstep(.86, 1.1, (1 - r) * 1.6)); the old 1 m ribbon had none at 0.6 m */
  const cov16 = v => { const e = (1 - v / 255) * 1.6, t = Math.min(1, Math.max(0, (e - .86) / .24)); return +(1 - t * t * (3 - 2 * t)).toFixed(2); };
  ok(cov16(look16.footEdge) >= .4 && cov16(look16.laneEdge) >= .4, 'the paths are wider: still 40% or more earth 0.6 m from a footpath\'s middle and 1.1 m from a lane\'s (' + cov16(look16.footEdge) + ', ' + cov16(look16.laneEdge) + ' cover)');
  ok(look16.cleared > 0 && look16.tufts === 0, 'no grass tufts on or beside the lane (' + look16.cleared + ' cleared, ' + look16.tufts + ' left within 2.2 m ' + JSON.stringify(look16.tuftAt) + ')');
  ok(look16.light.every(([s, h]) => s >= .9 && h >= .95), 'the graded lane is lit evenly, no dark strips (' + JSON.stringify(look16.light) + ')');
  /* shots: eye height looking along the lane, then from above */
  const look = async (x, z, y, yaw, pitch) => { await G(`(() => { try { setCamera63('first'); } catch (_) {} P.x = ${x}; P.z = ${z}; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + ${y}; P.vx = P.vy = P.vz = 0; P.yaw = ${yaw}; P.pitch = ${pitch}; tod = .42; WX.r = 0; return 1; })()`); };
  const sky = async (y, pitch) => { await G(`(() => { try { setCamera63('third'); } catch (_) {} paused = true; P.x = ${X} - 2; P.z = ${Z} + 9; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + ${y}; P.vx = P.vy = P.vz = 0; P.yaw = Math.PI; P.pitch = ${pitch}; return 1; })()`); };
  await look(X - 13, Z + .5, .05, -Math.PI / 2, -.18); await shot('1-lane-eye');
  if (process.env.WP_DBG) { /* mesh dump across the lane at x = X-8: every vertex in that metre with its light (aL) */
    const md = await J(`(() => { const x0 = ${X} - 8, c = chunks.find(c => c.cx === Math.floor(x0 / CH) && c.cz === Math.floor(${Z} / CH)); const m = meshChunk(c), V = m.V, out = [];
      for (let i = 0; i < V.length; i += 8) { if (V[i] < x0 - .01 || V[i] > x0 + 1.01 || V[i + 2] < ${Z} - 3 || V[i + 2] > ${Z} + 5) continue; out.push([+V[i].toFixed(1), +V[i + 1].toFixed(2), +V[i + 2].toFixed(1), +V[i + 5].toFixed(2), +V[i + 6].toFixed(2), +V[i + 7].toFixed(2), V[i + 3] < -.5 ? 'n' : 'b']); }
      const cells = []; for (let z = ${Z} - 3; z <= ${Z} + 4; z++) { const i = x0 + z * SX, h = terrainHeights[i]; cells.push([z, h, roadT[i], roadG[i], roadFoot[i], natTop(world[IDX(x0, h, z)], x0, h, z) ? 1 : 0, +(RF.w[x0 + z * RFW] || 0).toFixed(2), +(RF.y && RF.y[x0 + z * RFW] || 0).toFixed(2)]); }
      return { n: out.length, cells, v: out.filter(v => v[1] > terrainHeights[x0 + Math.floor(v[2]) * SX] - 1.5) }; })()`);
    console.log('    meshdump', JSON.stringify(md));

    /* lighting trace for stripes along the lane: 3 flat ground colour, 4 baked sun (vL.x), 5 baked shade x AO (vL.z) */
    for (const m of [3, 4, 5]) { await G(`WORN16.dbg = ${m}`); await look(X - 13, Z + .5, .05, -Math.PI / 2, -.18); await shot('dbg-' + m); }
    /* rebuild the lane's chunks now: if the stripes go, the mesh on screen was built before the grade */
    const rb = await J(`(() => { let n = 0; for (const c of chunks) if (Math.abs(c.cx * CH + CH / 2 - ${X}) < CH * 2 && Math.abs(c.cz * CH + CH / 2 - ${Z}) < CH * 2) { buildChunkNow(c); n++; } return n; })()`);
    console.log('    rebuilt chunks', rb);
    await G('WORN16.dbg = 5'); await look(X - 13, Z + .5, .05, -Math.PI / 2, -.18); await shot('dbg-5-rebuilt');
    await G('WORN16.dbg = 0'); await look(X - 13, Z + .5, .05, -Math.PI / 2, -.18); await shot('dbg-0-rebuilt');
    /* is it the 031 directional light? off, then a high sun */
    console.log('    hn', JSON.stringify(await J(`({ SY, hnV: L116.hnV === worldVer, hnRF: L116.hnRF === RF.y, der: L116.der, tod })`)));
    await G('WORN16.dbg = 3; S.light116 = false'); await look(X - 13, Z + .5, .05, -Math.PI / 2, -.18); await shot('dbg-3-l116off');
    await G('S.light116 = true'); await look(X - 13, Z + .5, .05, -Math.PI / 2, -.18); await G('tod = .5'); await shot('dbg-3-noon');
    console.log('    roadStats', JSON.stringify(await J('HH.routes1208.state.roadStats || null')));
    await G('window.__drm16 = drawRoadMesh; drawRoadMesh = function () {}; tod = .42'); await look(X - 13, Z + .5, .05, -Math.PI / 2, -.18); await shot('dbg-3-noroadmesh');
    await G('drawRoadMesh = window.__drm16');
    await G('WORN16.dbg = 0'); }
  await look(X + .5, Z - 11, .05, Math.PI, -.22); await shot('2-footpath-to-crossing');
  await sky(9, -1.0); await shot('3-crossings-above');
  await sky(16, -1.35); await shot('4-network-top');
  await G('paused = false'); await look(X - 13.5, Z - 5.5, .05, -.69, -.2); await shot('4b-meadow-path-eye');
  await G('paused = false');
  /* after rain: puddles lie in the ruts */
  await G(`(() => { try { if (typeof WEB16 !== 'undefined' && WEB16.F && WEB16.F.water) WEB16.F.water.fill(1); } catch (_) {} for (const c of chunks) c.built = false; dirtyChunks && [...Array(NCX * NCZ).keys()].forEach(i => dirtyChunks.add(i)); return 1; })()`);
  await look(X - 13, Z + .5, .05, -Math.PI / 2, -.3); await page.waitForTimeout(2500); await shot('5-lane-wet');
  /* the old look, for comparison: tile ribbons with edge strips */
  await G('WORN16.on = false; roadMeshVer = -1; 1'); await page.waitForTimeout(1500);
  await sky(9, -1.0); await shot('6-old-ribbons-above');
  await G('paused = false; WORN16.on = true; roadMeshVer = -1; 1'); await page.waitForTimeout(1200);
  const fr = await J(`({ worn: HH.routes1208.state.roadStats.worn16 })`); ok(fr.worn > 20, 'worn paths come back on (' + fr.worn + ')');
  ok(!perr.length, 'no page errors (' + perr.length + ')');
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS');
  clearTimeout(TO); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
