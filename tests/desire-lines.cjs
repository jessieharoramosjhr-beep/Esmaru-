/* Desire lines on the controller (TREAD16, 055zzy). Jessie, 16 Dec: "If villagers walk a path consistently, it will
   naturally appear on its own without player having to set it".
   In a sandbox, with nothing laid:
   1. villagers walk back and forth between two points through the game's own goTo, and the player walks with the left
      stick; their footfalls are counted where they tread;
   2. many days of that walking are fast-forwarded along an arc (the counts a season of trips would leave), and the wear
      map shows earth there with no grass tufts on it;
   3. a new route search between the arc's ends now keeps to the worn line (it reinforces itself);
   4. a save and load keeps the tread;
   5. with the walking stopped, the days pass and the line greens over;
   6. shots at eye level and from above; no page errors; the footfall pass stays cheap.
   Shots: qa/desire-lines. Run: node tests/desire-lines.cjs */
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'desire-lines'); fs.mkdirSync(OUT, { recursive: true });
process.env.START_ONLY = '1'; process.env.PAD = '1';
if (!process.argv[2]) process.argv[2] = 'Empty Sandbox';
const TO = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 900000);
require('./wild-arrivals.cjs').then(async ({ page, browser, server }) => {
  const perr = []; page.on('pageerror', e => { perr.push(String(e && e.message || e).slice(0, 200)); console.log('    pageerror', String(e && e.message || e).slice(0, 300)); });
  const G = src => page.evaluate(s => { try { return window.__fix111.ev(s); } catch (e) { return 'ERR ' + e.message; } }, src);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const shot = async n => { await page.waitForTimeout(600); await page.screenshot({ path: path.join(OUT, n + '.png'), timeout: 90000 }).catch(() => console.log('(shot timed out)')); };
  const skip = () => page.evaluate(async () => { for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$|^Go on$|^Close$|^Continue$/.test(b.textContent.trim()) && b.getClientRects().length) { const t = b.textContent.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); if (!window.__padChoose || !await window.__padChoose('^' + t + '$')) b.click(); break; } }).catch(() => {});
  for (let i = 0; i < 5; i++) { await skip(); await page.waitForTimeout(800); }
  const st0 = await J(`(window.TREAD16 ? TREAD16.state() : null)`); console.log('    tread16', JSON.stringify(st0));
  ok(st0 && st0.on && !st0.err, 'the desire-line tread map is on');
  const site = await G(`(() => { const ok = (x, z) => { const g = terrainHeights[x + z * SX]; if (g <= SEA + 1) return false; for (let dz = -14; dz <= 14; dz += 2) for (let dx = -14; dx <= 14; dx += 2) { const X = x + dx, Z = z + dz; if (X < 3 || Z < 3 || X >= SX - 3 || Z >= SZ - 3) return false; const h = terrainHeights[X + Z * SX]; if (Math.abs(h - g) > 3 || lotAt[X + Z * SX] || roadG[X + Z * SX] || roadT[X + Z * SX] || world[IDX(X, h + 1, Z)] === WATER) return false; }
      if (props.some(p => Math.hypot(p.cx - x, p.cz - z) < 12)) return false;
      return true; };
    for (let r = 0; r < 220; r += 3) for (let a = 0; a < 16; a++) { const x = Math.round(P.x + Math.sin(a * .39) * r), z = Math.round(P.z + Math.cos(a * .39) * r); if (x > 16 && z > 16 && x < SX - 16 && z < SZ - 16 && ok(x, z)) return [x, z]; } return null; })()`);
  if (!site || typeof site === 'string') { console.log('FAIL no open ground', site, JSON.stringify(await G('JSON.stringify(window.__siteWhy||{})'))); await browser.close(); server.close(); process.exit(1); }
  const [X, Z] = site; console.log('    site', site);
  /* standing height: surfaceY is -1 when a grass tuft sits on the ground, which put the player under the world */
  await G(`(window.__gy=(x,z)=>{x=Math.floor(x);z=Math.floor(z);const y=surfaceY(x,z);return y>0?y:terrainHeights[x+z*SX]+1},1)`);
  await G('TREAD16.clear(); 1');
  /* 1. real walking: two villagers go back and forth between A and B through goTo; the player walks with the left stick */
  const A = [X - 10, Z + 7], B = [X + 10, Z + 7];
  const sp = await J(`(() => { const out = []; window.__dl = []; for (let k = 0; k < 2; k++) { const y = __gy(${A[0]}, ${A[1]}) + 1.02; const e = spawnMob('villager', ${A[0]} + .5 + k, y, ${A[1]} + .5); if (!e) continue; initVillager(e); e.dl16 = { to: 1 }; window.__dl.push(e); out.push(e.v && e.v.name); }
    if (!window.__dlAI) { const old = villagerAI; window.__dlAI = old; villagerAI = function (e, dt) { if (e.dl16) { const g = e.dl16.to ? [${B[0]}, ${B[1]}] : [${A[0]}, ${A[1]}], gy = __gy(g[0], g[1]) + 1; const s = goTo(e, 'dl16walk' + e.dl16.to, () => ({ goal: nearGoal(g[0] + .5, g[1] + .5, gy, 1.5), gx: g[0], gy, gz: g[1] }), dt); if (s === 'arrived' || Math.hypot(e.x - g[0] - .5, e.z - g[1] - .5) < 1.6) { e.dl16.to = 1 - e.dl16.to; e.dl16.trips = (e.dl16.trips || 0) + 1; } return; } return old.apply(this, arguments); }; }
    return out; })()`);
  console.log('    walkers', JSON.stringify(sp));
  await G(`(() => { try { setCamera63('third'); } catch (_) {} tod = .42; WX.r = 0; P.x = ${X} + .5; P.z = ${Z} - 4; P.y = __gy(${X}, ${Z} - 4) + .05; P.vx = P.vy = P.vz = 0; P.yaw = Math.PI / 2; P.pitch = -.3; return 1; })()`);
  const p0 = await J(`({x:+P.x.toFixed(1),z:+P.z.toFixed(1),run:running&&!paused&&!inMenu})`); await page.evaluate(() => window.__padAxis(1, -1)); await page.waitForTimeout(500); /* headless frames are slow: while the stick is held, step the pad read and the world's tick ourselves (3 s) */ await G('(() => { for (let k = 0; k < 60; k++) { padTick(.05); tick(.05); } return 1; })()'); await page.waitForTimeout(300); console.log('    stick walk', JSON.stringify(p0), JSON.stringify(await J(`({x:+P.x.toFixed(1),z:+P.z.toFixed(1),run:running&&!paused&&!inMenu})`))); await page.evaluate(() => { for (let a = 0; a < 4; a++) window.__padAxis(a, 0); });
  for (let i = 0; i < 70; i++) { const t = await J(`window.__dl.reduce((n, e) => n + ((e.dl16 && e.dl16.trips) || 0), 0)`); if (t >= 3) break; await G('(() => { for (let k = 0; k < 20; k++) tick(.05); return 1; })()'); await page.waitForTimeout(300); }
  const walked = await J(`(() => { let line = 0, sum = 0, off = 0; for (let x = ${A[0]} + 2; x <= ${B[0]} - 2; x++) { let m = 0; for (let dz = -1; dz <= 1; dz++) m = Math.max(m, TREAD16.tread[x + (${A[1]} + dz) * SX]); if (m > 0) line++; sum += m; } for (let x = ${A[0]}; x <= ${B[0]}; x++) off += TREAD16.tread[x + (${A[1]} + 6) * SX]; let pl = 0; for (let x = ${X} + 1; x >= ${X} - 14; x--) for (let dz = -1; dz <= 1; dz++) pl += TREAD16.tread[x + (${Z} - 4 + dz) * SX];
    return { trips: window.__dl.reduce((n, e) => n + ((e.dl16 && e.dl16.trips) || 0), 0), line, sum, off, player: pl, st: TREAD16.state() }; })()`);
  console.log('    walked', JSON.stringify(walked));
  ok(walked.trips >= 2 && walked.line >= 10 && walked.off === 0, 'villagers walking between two points leave footfalls along their way and none beside it (' + walked.line + ' cells, ' + walked.trips + ' trips)');
  ok(walked.player > 0, 'the player\'s own steps on the left stick count too (' + walked.player + ')');
  await G(`(() => { for (const e of window.__dl) { e.dl16 = null; e.dead = true; } villagerAI = window.__dlAI; return 1; })()`);
  /* 2. a season of trips, fast-forwarded along an arc between C and D (2.5 m north of the straight line at its middle: desire lines bend, they do not detour) */
  const C = [X - 11, Z - 3], D = [X + 11, Z - 3];
  const route = `(() => { const a = [${C[0]}, ${C[1]}], b = [${D[0]}, ${D[1]}], gy = (x, z) => { const y = surfaceY(x, z); return y > 0 ? y : terrainHeights[x + z * SX] + 1; } /* surfaceY is -1 with a tuft on the ground */, ya = gy(a[0], a[1]), yb = gy(b[0], b[1]);
      const p = findPath(a[0], ya, a[1], nearGoal(b[0] + .5, b[1] + .5, yb, 1.5), b[0], yb, b[1], 2600); if (!p) return { none: 1, ya, yb, ga: terrainHeights[a[0] + a[1] * SX], gb: terrainHeights[b[0] + b[1] * SX] };
      let on = 0, north = 0; for (const id of p) { const [x, , z] = idxXYZ(id); if (TREAD16.stage[x + z * SX] >= 2) on++; north = Math.max(north, ${C[1]} - z); } return { n: p.length, on, frac: +(on / p.length).toFixed(2), north }; })()`;
  const before = await J(route); console.log('    route before', JSON.stringify(before));
  const worn = await J(`(() => { const seen = new Set(); for (let t = 0; t <= 1.0001; t += .01) { const u = 1 - t, x = u * u * (${C[0]} + .5) + 2 * u * t * (${X} + .5) + t * t * (${D[0]} + .5), z = u * u * (${C[1]} + .5) + 2 * u * t * (${C[1]} - 5) + t * t * (${D[1]} + .5); const i = Math.floor(x) + Math.floor(z) * SX; if (seen.has(i) || !TREAD16.countable(i)) continue; seen.add(i); TREAD16.add(i, 700); }
    TREAD16.rebuild(true); return { cells: seen.size, st: TREAD16.state() }; })()`);
  console.log('    worn', JSON.stringify(worn));
  for (let i = 0; i < 20; i++) { if (await G('WORN16.builds > 0 && TREAD16.state().bare > 10')) break; await page.waitForTimeout(500); }
  await page.waitForTimeout(1500);
  const look = await J(`(() => { const N = SX * 2, D = WORN16.data, w = (x, z) => D[(Math.floor(x * 2) + Math.floor(z * 2) * N) * 2]; const mid = [${X} + .5, ${C[1]} - 2.5 + .5];
    const it = []; for (const c of EDGE116.cells.values()) for (const q of c.it) { const i = Math.floor(q[1]) + Math.floor(q[3]) * SX; if (TREAD16.stage[i] >= 3) it.push([q[1], q[3]]); }
    let mx = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) mx = Math.max(mx, w(mid[0] + a * .25, mid[1] + b * .25)); return { mid: mx, grass: w(${X} + .5, ${C[1]} + 6.5), tufts: it.length, st: TREAD16.state() }; })()`);
  console.log('    look', JSON.stringify(look));
  ok(worn.cells >= 18 && look.st.bare >= 18, 'a season of feet wears the line to bare earth (' + look.st.bare + ' bare cells)');
  ok(look.mid >= 180 && look.grass === 0, 'the wear map shows earth on the line and leaves the grass beside it (' + look.mid + ', ' + look.grass + ')');
  ok(look.tufts === 0, 'no grass tufts grow on the worn line (' + look.tufts + ')');
  /* 3. it reinforces itself: the route search now keeps to the worn arc */
  const after = await J(route); console.log('    route after', JSON.stringify(after));
  ok(before && !before.none && before.frac < .2, 'before it wore in, the route went straight across (' + (before && before.frac) + ' on the line)');
  ok(after && !after.none && after.frac >= .6 && after.north >= 2, 'once worn, the route keeps to the worn line round the arc (' + (after && after.frac) + ' of ' + (after && after.n) + ' steps on it, ' + (after && after.north) + ' m off the straight)');
  /* shots: at eye level along the line, and from above */
  await G(`(() => { paused = false; try { setCamera63('first'); } catch (_) {} P.x = ${C[0]} - 2; P.z = ${C[1]} + .5; P.y = __gy(Math.floor(P.x), Math.floor(P.z)) + .05; P.vx = P.vy = P.vz = 0; P.yaw = -Math.PI / 2 + .25; P.pitch = -.22; tod = .42; WX.r = 0; return 1; })()`);
  await page.waitForTimeout(1500); await shot('1-worn-line-eye');
  await G(`(() => { try { setCamera63('third'); } catch (_) {} paused = true; P.x = ${X} + .5; P.z = ${C[1]} + 6; P.y = __gy(${X}, ${C[1]} + 6) + 14; P.vx = P.vy = P.vz = 0; P.yaw = 0; P.pitch = -1.1; return 1; })()`);
  await page.waitForTimeout(1500); await shot('2-worn-line-above');
  /* 4. save and load keep it */
  const sv = await J(`(() => { const d = HH.filter('extSave:filter', {}); const q = d.tread16; const before = TREAD16.state().active; TREAD16.clear(); const cleared = TREAD16.state().active; HH.run('extLoad:after', d); return { saved: q ? q.n : 0, before, cleared, after: TREAD16.state().active }; })()`);
  console.log('    save', JSON.stringify(sv));
  ok(sv.saved > 0 && sv.cleared === 0 && sv.after === sv.before, 'a save and load keeps the worn ground (' + sv.saved + ' cells saved, ' + sv.after + ' back)');
  /* 5. abandoned, it greens over: two days barely touch it, a season of days takes it back */
  const fade = await J(`(() => { const n0 = TREAD16.state(); TREAD16.decay(); TREAD16.decay(); let bare2 = 0, any2 = 0; for (let k = 0; k < TREAD16.n; k++) { const s = TREAD16.stage[TREAD16.act[k]]; if (s >= 3) bare2++; if (s >= 1) any2++; } let d = 2; for (; d < 40; d++) { TREAD16.decay(); let any = 0; for (let k = 0; k < TREAD16.n; k++) if (TREAD16.stage[TREAD16.act[k]] >= 1) any++; if (!any) break; } TREAD16.rebuild(true); return { bare0: n0.bare, bare2, any2, gone: d + 1 }; })()`);
  console.log('    fade', JSON.stringify(fade));
  ok(fade.bare2 >= fade.bare0 * .5 && fade.gone >= 5 && fade.gone <= 20, 'left alone it greens over: still worn after two days, gone after ' + fade.gone + ' days (a season is 8)');
  await page.waitForTimeout(1500); await G(`(() => { paused = false; try { setCamera63('first'); } catch (_) {} P.x = ${C[0]} - 2; P.z = ${C[1]} + .5; P.y = __gy(Math.floor(P.x), Math.floor(P.z)) + .05; P.yaw = -Math.PI / 2 + .25; P.pitch = -.22; return 1; })()`);
  await page.waitForTimeout(1500); await shot('3-greened-over');
  /* 6. cost: the footfall pass over everyone */
  const cost = await J(`(() => { const t0 = performance.now(); for (let i = 0; i < 200; i++) TREAD16.sample(); return { ms: +((performance.now() - t0) / 200).toFixed(4), ents: ents.length }; })()`);
  console.log('    cost', JSON.stringify(cost));
  ok(cost.ms <= .1, 'the footfall pass is cheap: ' + cost.ms + ' ms for ' + cost.ents + ' entities, run every 0.2 s');
  ok(!perr.length, 'no page errors (' + perr.length + ')');
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS');
  clearTimeout(TO); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
