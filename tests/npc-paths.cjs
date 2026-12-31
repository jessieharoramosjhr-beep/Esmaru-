/* NPCs keep to the paths, on the controller. Jessie, 16 Dec: "Make sure that npcs actually walk on the paths I've never
   seen them do it lol". Laid paths are road-network cells (roadT/roadG), and the villager route search (findPath, 002)
   only ever discounted 'path' blocks, so people cut straight across the grass. Now a step on a path costs about half a
   step through grass.
   In a sandbox: lays a footpath in a wide arc (the straight line between its ends runs through grass), then
   - asks the route search for a walk from one end to the other, with and without the paths, and counts the steps on
     the path;
   - spawns a villager at one end and lets them walk to the other through the real goTo/followStep, sampling where
     they tread;
   - photographs the walk from eye height and from above.
   Shots: qa/npc-paths. Run: node tests/npc-paths.cjs */
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'npc-paths'); fs.mkdirSync(OUT, { recursive: true });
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
  const site = await G(`(() => { const ok = (x, z) => { const g = terrainHeights[x + z * SX]; if (g <= SEA + 1) return false; for (let dz = -14; dz <= 14; dz += 2) for (let dx = -14; dx <= 14; dx += 2) { const X = x + dx, Z = z + dz; if (X < 3 || Z < 3 || X >= SX - 3 || Z >= SZ - 3) return false; const h = terrainHeights[X + Z * SX]; if (Math.abs(h - g) > 3 || lotAt[X + Z * SX] || roadG[X + Z * SX] || world[IDX(X, h + 1, Z)] === WATER) return false; } return !props.some(p => Math.hypot(p.cx - x, p.cz - z) < 12); };
    for (let r = 0; r < 220; r += 3) for (let a = 0; a < 16; a++) { const x = Math.round(P.x + Math.sin(a * .39) * r), z = Math.round(P.z + Math.cos(a * .39) * r); if (x > 16 && z > 16 && x < SX - 16 && z < SZ - 16 && ok(x, z)) return [x, z]; } return null; })()`);
  if (!site || typeof site === 'string') { console.log('FAIL no open ground', site); await browser.close(); server.close(); process.exit(1); }
  const [X, Z] = site; console.log('    site', site, 'on island', await G('SEED'), '(play it again with SEED=)');
  /* the ends of the arc, and the bulge 6 m north of the straight line between them */
  const A = [X - 11, Z], Bp = [X + 11, Z];
  /* the route search before any path exists, as a baseline */
  const route = `(() => { const a = [${A[0]}, ${A[1]}], b = [${Bp[0]}, ${Bp[1]}], ya = surfaceY(a[0], a[1]) + 1, yb = surfaceY(b[0], b[1]) + 1;
      const p = findPath(a[0], ya, a[1], nearGoal(b[0] + .5, b[1] + .5, yb, 1.5), b[0], yb, b[1], 2600); if (!p) return { none: 1 };
      let on = 0, north = 0; for (const id of p) { const [x, , z] = idxXYZ(id); if ((roadT[x + z * SX] & 15) || roadG[x + z * SX] || roadFoot[x + z * SX]) on++; north = Math.max(north, ${Z} - z); } return { n: p.length, on, frac: +(on / p.length).toFixed(2), north }; })()`;
  const before = await J(route); console.log('    route before', JSON.stringify(before));
  const laid = await J(`(() => { town.coin = Math.max(town.coin, 4000); const a = [${A[0]} + .5, ${A[1]} + .5], c = [${X} + .5, ${Z} - 11.5], b = [${Bp[0]} + .5, ${Bp[1]} + .5];
    const ck = roadCheck(a, c, b, 1); const ok = placeRoad(a, c, b, 1); return { ok: !!ok, why: ok ? '' : (ck.rule || (ck.lots ? 'lots' : '') || (ck.water ? 'water' : '') || 'coins'), segs: net.segs.length }; })()`);
  console.log('    laid', JSON.stringify(laid));
  ok(laid && laid.ok, 'a footpath is laid in an arc (' + JSON.stringify(laid) + ')');
  const after = await J(route); console.log('    route after', JSON.stringify(after));
  ok(before && (before.none || before.frac < .2), 'with no path, the route search goes straight across the grass (' + (before && before.frac) + ' on paths, ' + (before && before.north) + ' m off the line)');
  ok(after && !after.none && after.frac >= .75 && after.north >= 4, 'with the path laid, the route keeps to the path round the arc (' + (after && after.frac) + ' of ' + (after && after.n) + ' steps on it, ' + (after && after.north) + ' m off the line)');
  /* a real villager walks it through goTo: the test steers only the goal, the walking is the game's own */
  const sp = await J(`(() => { const y = surfaceY(${A[0]}, ${A[1]}) + 1.02; const e = spawnMob('villager', ${A[0]} + .5, y, ${A[1]} + .5); if (!e) return null; initVillager(e); e.t16 = 1; window.__t16 = e;
    if (!window.__t16AI) { const old = villagerAI; window.__t16AI = old; villagerAI = function (e, dt) { if (e.t16) { const gx = ${Bp[0]}, gz = ${Bp[1]}, gy = surfaceY(gx, gz) + 1; e.t16s = goTo(e, 't16walk', () => ({ goal: nearGoal(gx + .5, gz + .5, gy, 1.5), gx, gy, gz }), dt); return; } return old.apply(this, arguments); }; }
    return { x: e.x, z: e.z, name: e.v && e.v.name }; })()`);
  console.log('    villager', JSON.stringify(sp));
  ok(sp && sp.x, 'a villager stands at the west end of the path');
  /* follow them with the camera at eye height while sampling where they tread */
  let samples = 0, on = 0, arrived = false, maxN = 0, shotA = false;
  await G(`(() => { try { setCamera63('third'); } catch (_) {} tod = .42; WX.r = 0; return 1; })()`);
  for (let i = 0; i < 160; i++) {
    const s = await J(`(() => { const e = window.__t16; if (!e || e.dead) return null; const x = Math.floor(e.x), z = Math.floor(e.z); let r = 0; for (let dz = -1; dz <= 1 && !r; dz++) for (let dx = -1; dx <= 1 && !r; dx++) if ((roadT[x + dx + (z + dz) * SX] & 15) || roadG[x + dx + (z + dz) * SX] || roadFoot[x + dx + (z + dz) * SX]) r = 1;
      P.x = ${X} + .5; P.z = ${Z} + 12; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + .05; P.vx = P.vy = P.vz = 0; P.yaw = Math.atan2(-(e.x - P.x), -(e.z - P.z)); P.pitch = -.25;
      const v = e.v || {}, w = v.path && v.path[v.pi] != null ? idxXYZ(v.path[v.pi]) : null; return { x: +e.x.toFixed(1), y: +e.y.toFixed(1), z: +e.z.toFixed(1), r, st: e.t16s || '', pi: v.pi, pl: v.path ? v.path.length : -1, wp: w, sp: +Math.hypot(e.vx || 0, e.vz || 0).toFixed(2), wat: !!e.inWater, cur: v.cur || '', kn: +(e.knT || 0).toFixed(1), stun: +(e.stunT || 0).toFixed(1), gnd: !!e.onGround, flags: Object.keys(v).filter(k => /flee|fear|scar|panic|avoid|wary|alarm|hurry|run|home|goal|task|act/i.test(k) && v[k] && typeof v[k] !== 'function').slice(0, 8).map(k => k + '=' + String(typeof v[k] === 'object' ? 'obj' : v[k]).slice(0, 14)).concat(Object.keys(e).filter(k => /flee|fear|scar|panic|avoid|alarm|run/i.test(k) && e[k]).slice(0, 4)), d: +Math.hypot(e.x - ${Bp[0]} - .5, e.z - ${Bp[1]} - .5).toFixed(1) }; })()`);
    if (!s) break;
    if (s.st === 'moving') { samples++; on += s.r; maxN = Math.max(maxN, Z - s.z); }
    if (i % 20 === 0 || (i > 20 && i < 60 && i % 4 === 0)) console.log('    walk', JSON.stringify(s));
    if (!shotA && maxN >= 5) { shotA = true; await G(`(() => { const e = window.__t16; P.x = e.x - 2; P.z = e.z + 6; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + 3.5; P.vx = P.vy = P.vz = 0; P.yaw = Math.atan2(-(e.x - P.x), -(e.z - P.z)); P.pitch = -.45; return 1; })()`); await shot('1-walking-the-arc'); }
    if (s.st === 'arrived' || s.d < 1.6) { arrived = true; break; }
    /* the headless renderer runs the game in slow motion: step the simulation half a second between samples */
    await G('(() => { for (let k = 0; k < 10; k++) tick(.05); return 1; })()'); await page.waitForTimeout(150);
  }
  const frac = samples ? on / samples : 0;
  console.log('    walk samples', samples, 'on path', on, 'max north', maxN.toFixed(1));
  ok(arrived, 'the villager reaches the east end');
  ok(samples >= 10 && frac >= .8 && maxN >= 4, 'the villager walks on the path, round the arc, not across the grass (' + Math.round(frac * 100) + '% of ' + samples + ' samples on it, ' + maxN.toFixed(1) + ' m off the line)');
  /* from above: the path and the walker on it */
  await G(`(() => { const e = window.__t16; if (e) { e.x = ${X} + .5; e.z = ${Z} - 5.5; e.y = surfaceY(${X}, ${Z} - 6) + 1.02; e.v.path = null; e.v.gk = null; } try { setCamera63('third'); } catch (_) {} P.x = ${X} + .5; P.z = ${Z} + 6; P.y = surfaceY(Math.floor(P.x), Math.floor(P.z)) + 24; P.vx = P.vy = P.vz = 0; P.yaw = 0; P.pitch = -1.2; return 1; })()`);
  await page.waitForTimeout(1200); await shot('2-path-from-above');
  await G(`(() => { const e = window.__t16; if (e) e.t16 = 0; villagerAI = window.__t16AI; return 1; })()`);
  ok(!perr.length, 'no page errors (' + perr.length + ')');
  console.log(fails ? 'FAILED ' + fails : 'ALL PASS');
  clearTimeout(TO); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e && e.stack || e); process.exit(1); });
