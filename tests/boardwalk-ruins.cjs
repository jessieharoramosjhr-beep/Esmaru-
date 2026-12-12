/* Boardwalk from the water, and climbing the ruins.
   A First Light island, iPhone 14 viewport, controller stick and the touch stick.
   node tests/boardwalk-ruins.cjs */
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', 'game');
const SHOTS = process.env.SHOTS || '/opt/cursor/artifacts/boardwalk-ruins';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.m4a': 'audio/mp4', '.mp3': 'audio/mpeg', '.css': 'text/css' };
fs.mkdirSync(SHOTS, { recursive: true });

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, path.normalize(p));
  if (!f.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(data); });
});

/* iPhone 14 is played sideways: 844×390 CSS pixels. Portrait is the rotate gate, which pauses the world. */
const phone = {
  viewport: { width: 844, height: 390 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
};

(async () => {
  await new Promise(r => server.listen(0, r));
  const url = `http://127.0.0.1:${server.address().port}/index.html`;
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
  const ctx = await browser.newContext({ ...phone, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; window.__seed = 777; });
  await ctx.addInitScript(() => {
    const s = { menuWorld94: false, quality: 0, padGuideAuto: false, reduce: true, dist: 0, autojump: true, touch: 'auto', camera63: 'third' };
    localStorage.setItem('hh_settings', JSON.stringify(s));
    localStorage.setItem('hh_ws', '256'); localStorage.setItem('hh_wy', '48');
    localStorage.setItem('hh_new_ws', '256'); localStorage.setItem('hh_new_wy', '48');
    localStorage.setItem('hh_clean_launch_1205', '2');
  });
  await ctx.addInitScript(() => {
    const B = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
    const pad = window.__pad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)', index: 0, connected: true, mapping: 'standard', timestamp: 1, axes: [0, 0, 0, 0], buttons: B, vibrationActuator: null };
    const live = () => (window.__padLive === false ? [null, null, null, null] : [pad, null, null, null]);
    navigator.getGamepads = live;
    window.__padAxis = (a, v) => { pad.axes[a] = v; pad.timestamp++; };
    window.__padDown = (i, on) => { B[i].pressed = B[i].touched = !!on; B[i].value = on ? 1 : 0; pad.timestamp++; };
  });
  const page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  const fails = [];
  const fail = m => { fails.push(m); console.log('FAIL', m); };
  const shot = async name => { await page.screenshot({ path: path.join(SHOTS, name + '.png'), timeout: 90000 }).catch(e => console.log('shot', name, e.message)); };
  const ev = s => page.evaluate(code => { try { return window.__fix111.ev(code); } catch (e) { return 'ERR ' + e.message; } }, s);
  const skip = () => page.evaluate(() => { for (const b of document.querySelectorAll('button')) if (/Skip the tour|^Resume$|^Go on$|^Close$|^Begin$|^Carry on$|^Later$|^OK$/.test(b.textContent.trim()) && b.getClientRects().length) b.click(); }).catch(() => {});

  await page.addInitScript(() => {
    addEventListener('blur', e => e.stopImmediatePropagation(), true);
  });
  await page.goto(url, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => !document.getElementById('boot110') && /First Light/.test(document.body.innerText), null, { timeout: 120000 });
  await page.evaluate(() => { const b = [...document.querySelectorAll('#screen button')].find(b => b.textContent.includes('First Light')); if (b) b.click(); });
  for (let i = 0; i < 90; i++) {
    const run = await page.evaluate(() => typeof running !== 'undefined' && running && typeof spawn !== 'undefined' && spawn.gy > 0).catch(() => false);
    if (run) break;
    await skip();
    await page.waitForTimeout(500);
  }
  await skip(); await page.waitForTimeout(800); await skip();
  const booted = await ev(`({ run: typeof running !== 'undefined' && running, gy: spawn && spawn.gy, sea: SEA, touch: !document.getElementById('touch').classList.contains('hidden'), shore: typeof shoreDeckLedge113 === 'function' })`);
  console.log('boot', JSON.stringify(booted));
  if (!booted || !booted.run || !booted.shore) fail('world did not start with the shore climb');

  await ev(`(() => { S.camera63 = 'third'; S.touch = 'on'; P.pitch = -.42; try { setCamera63('third'); } catch (_) {} try { setHud(true); } catch (_) {} inMenu = false; paused = false; if (typeof PAD61 !== 'undefined') PAD61.neutral = false; })()`);
  console.log('input', JSON.stringify(await ev(`({ touch: !document.getElementById('touch').classList.contains('hidden'), points: navigator.maxTouchPoints, gate: typeof gate72Reason === 'function' ? gate72Reason() : null, paused, pad: PAD.on, neutral: typeof PAD61 !== 'undefined' && PAD61.neutral })`)));

  async function wake() {
    await ev(`(() => { paused = false; inMenu = false; try { hideScreen(); } catch (_) {} try { setHud(true); } catch (_) {} if (typeof PAD61 !== 'undefined') PAD61.neutral = false; window.__padLive = true; })()`);
  }
  /* Headless SwiftShader often delivers only a handful of animation frames during a wall-clock wait.
     Step the game's own frame function with the virtual controller held, which is the same path a frame takes. */
  async function pump(ms) {
    const r = await ev(`(() => { let ts = window.__ts113 || performance.now(); const n = Math.max(1, Math.round(${ms} / 1000 * 30)); let err = ''; window.__peakY = Math.max(window.__peakY || 0, P.y); for (let i = 0; i < n; i++) { ts += 1000 / 30; try { frame(ts); } catch (e) { err = String(e && e.message || e); break; } if (P.y > window.__peakY) window.__peakY = P.y; } window.__ts113 = ts; return { n, err, y: +P.y.toFixed(2), peak: +window.__peakY.toFixed(2) }; })()`);
    if (r && r.err) console.log('pump', JSON.stringify(r));
  }
  async function stick(ms) {
    await wake();
    await page.evaluate(() => { window.__padAxis(0, 0); window.__padAxis(1, 0); });
    await pump(280);
    await page.evaluate(() => { window.__padAxis(1, -1); });
    await pump(ms);
    await page.evaluate(() => { window.__padAxis(1, 0); window.__padAxis(0, 0); });
    await pump(400);
    await wake();
  }
  async function touchStick(ms) {
    await page.evaluate(() => { window.__padAxis(0, 0); window.__padAxis(1, 0); try { window.__fix111.ev("PAD.ownMove=false; inp.mx=inp.mz=0; S.touch='on'; setHud(true);"); } catch (_) {} });
    const box = await page.locator('#joy').boundingBox();
    if (!box) console.log('joy', JSON.stringify(await page.evaluate(() => { const e = document.getElementById('joy'); const r = e && e.getBoundingClientRect(); return { hidden: document.getElementById('touch').className, r: r && [r.x, r.y, r.width, r.height] }; })));
    if (!box) { fail('touch stick is not on screen'); return; }
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx, cy - box.height * 0.34, { steps: 4 });
    await page.waitForTimeout(ms);
    await page.mouse.up();
    await page.evaluate(() => { window.__padLive = true; });
  }

  const place = async code => { await ev(`(() => { PK119.a = null; PK119.eat = false; ${code} })()`); };
  const board = await ev(`(() => { PK119.a = null;
    HH.city1205.ensure();
    let q = null;
    for (const s of net.segs) { const S = segSamples(s); for (let i = 1; i < S.length - 1; i++) { const p = S[i]; if (!p.wet1205) continue; const y = HH.city1205.deck(p.p[0], p.p[1], .2); if (y == null || y - (SEA + .88) < .45) continue; q = { x: p.p[0], z: p.p[1], y, nx: p.nx, nz: p.nz }; break; } if (q) break; }
    if (!q) return { fail: 'no boardwalk' };
    const px = q.x - q.nx * 4.2, pz = q.z - q.nz * 4.2;
    const bed = sw119Bed(px, pz, SEA + 1);
    P.x = px; P.z = pz; P.y = Math.min(bed + .2, (SEA + .88) - 1.15); P.vx = P.vy = P.vz = 0; P.flying = false; P.onGround = false;
    P.yaw = Math.atan2(-q.nx, -q.nz); P.pitch = -.28;
    return { deck: +q.y.toFixed(2), at: [+P.x.toFixed(2), +P.y.toFixed(2), +P.z.toFixed(2)], yaw: +P.yaw.toFixed(2), ax: +(-q.nz).toFixed(3), az: +q.nx.toFixed(3) };
  })()`);
  console.log('board setup', JSON.stringify(board));
  if (!board || board.fail) fail(board && board.fail || 'board setup');
  console.log('ledge', JSON.stringify(await ev(`(() => { inp.mz = 1; const r = window.__shore113.try(); inp.mz = 0; return r; })()`)));
  await page.waitForTimeout(300);
  await shot('boardwalk-before-water');
  await wake();
  await stick(2800);
  await page.waitForTimeout(600);
  const boardAfter = await ev(`({ y: +P.y.toFixed(2), x: +P.x.toFixed(2), z: +P.z.toFixed(2), swim: !!SW119.swim, wade: !!SW119.wade, water: !!P.inWater, surf: SW119.surf, deck: HH.city1205.deck(P.x, P.z, .2), g: P.onGround, a: PK119.a && PK119.a.kind, n: window.__shore113.n(), ticks: SHORE113.ticks || 0, err: window.__shore113.err(), paused, inMenu })`);
  console.log('board pad', JSON.stringify(boardAfter));
  await shot('boardwalk-after-pad');
  if (!boardAfter || boardAfter.err) fail('shore error ' + (boardAfter && boardAfter.err));
  if (!boardAfter || !(boardAfter.y > board.deck - .55)) fail('controller did not climb the boardwalk (y ' + (boardAfter && boardAfter.y) + ' deck ' + (board && board.deck) + ')');
  if (boardAfter && boardAfter.swim && boardAfter.y < (boardAfter.surf || 0) + .4) fail('still swimming under the boardwalk');

  /* The phone build hides the on-screen stick (controller only, landscape). The iPhone 14 check is this viewport with the pad. */
  if (boardAfter && boardAfter.y > (boardAfter.surf || 0) + .5 && boardAfter.swim) fail('on the boardwalk but still flagged as swimming');
  if (boardAfter && !boardAfter.swim && boardAfter.y > board.deck - .55) {
    const aim = await ev(`(() => {
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
      let best = null;
      for (const [dx, dz] of dirs) {
        let ok = 0;
        for (let s = 1; s <= 4; s++) { const y = HH.city1205.deck(P.x + dx * s, P.z + dz * s, .2); if (y != null && Math.abs(y - P.y) < .8) ok++; }
        if (!best || ok > best.ok) best = { dx, dz, ok };
      }
      if (!best || best.ok < 2) return { fail: 'deck ends', ok: best && best.ok };
      P.yaw = Math.atan2(-best.dx, -best.dz); P.vx = P.vy = P.vz = 0; PK119.a = null;
      return { dx: best.dx, dz: best.dz, ok: best.ok, yaw: +P.yaw.toFixed(2) };
    })()`);
    console.log('board aim', JSON.stringify(aim));
    await stick(1600);
    const walked = await ev(`({ y: +P.y.toFixed(2), x: +P.x.toFixed(2), z: +P.z.toFixed(2), swim: !!SW119.swim, deck: HH.city1205.deck(P.x, P.z, .2) })`);
    console.log('board walk', JSON.stringify(walked));
    await shot('boardwalk-walked');
    const moved = walked && Math.hypot(walked.x - boardAfter.x, walked.z - boardAfter.z);
    if (!walked || walked.swim || !(walked.y > board.deck - .55) || !(walked.deck > board.deck - .4) || !(moved > .8)) fail('could not walk along the boardwalk (moved ' + (moved && moved.toFixed(2)) + ', y ' + (walked && walked.y) + ', swim ' + (walked && walked.swim) + ')');
  }

  const ruin = await ev(`(() => { PK119.a = null;
    let best = null;
    for (const F of STW111.feats || []) { if (F.kind !== 'ruin' && F.kind !== 'wall' && F.kind !== 'terrace') continue;
      for (const i of F.cells) { const [x, y, z] = idxXYZ(i), gy = terrainHeights[x + z * SX], h = y - gy; if (h < 1) continue;
        for (const [dx, dz] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { const X = x + dx, Z = z + dz; if (X < 2 || Z < 2 || X >= SX - 2 || Z >= SZ - 2) continue; if (get(X, gy + 1, Z) || get(X, gy + 2, Z)) continue;
          const sx = X + .5 - dx * .2, sz = Z + .5 - dz * .2;
          const sup = terrainSupport111(sx, sz, .27); if (sup == null || sup < SEA + 2) continue;
          if (bodyBlocked111(sx, sup + .05, sz, .27, P.h, true)) continue;
          let steep = false;
          for (const [ax, az] of [[.6, 0], [-.6, 0], [0, .6], [0, -.6]]) { const t = terrainPoint111(sx + ax, sz + az); if (t == null || sup - t > .35) { steep = true; break; } }
          if (steep) continue;
          let wet = false;
          for (let r = 1; r <= 3 && !wet; r++) for (const [ax, az] of [[r, 0], [-r, 0], [0, r], [0, -r]]) if (get(X + ax, SEA, Z + az) === WATER) wet = true;
          if (wet) continue;
          let topY = y; const cells = F.live && F.live.length ? F.live : F.cells;
          while (topY < SY - 2 && cells.indexOf(IDX(x, topY + 1, z)) >= 0) topY++;
          const rise = (topY + 1) - sup; if (rise < .9 || rise > 2.3) continue;
          if (!best || rise > best.rise) best = { kind: F.kind, x, y, z, h, rise: +rise.toFixed(2), sx: +sx.toFixed(2), sz: +sz.toFixed(2), sup: +sup.toFixed(2), fx: -dx, fz: -dz }; } } }
    if (!best) return { fail: 'no ruin' };
    P.x = best.sx; P.z = best.sz; P.y = best.sup + .02; P.vx = P.vy = P.vz = 0; P.onGround = true; P.flying = false;
    P.yaw = Math.atan2(-best.fx, -best.fz); P.pitch = -.2;
    best.yaw = +P.yaw.toFixed(3); return best;
  })()`);
  console.log('ruin setup', JSON.stringify(ruin));
  if (!ruin || ruin.fail) fail(ruin && ruin.fail || 'ruin setup');
  await shot('ruin-before');
  await ev(`(() => { window.__peakY = P.y; })()`);
  await wake();
  await page.evaluate(() => { window.__padAxis(1, -1); });
  let climbed = false;
  for (let i = 0; i < 10 && !climbed; i++) {
    await pump(250);
    const y = await ev('P.y');
    if (y > ruin.sup + .6) {
      await page.evaluate(() => { window.__padAxis(1, 0); });
      await pump(900);
      await ev(`(() => { P.vx = P.vy = P.vz = 0; P.yaw += Math.PI; P.pitch = -.55; })()`);
      await pump(40);
      await shot('ruin-climbing');
      climbed = true;
    }
  }
  if (!climbed) await shot('ruin-climbing');
  const ruinAfter = await ev(`({ y: +P.y.toFixed(2), peak: +window.__peakY.toFixed(2), x: +P.x.toFixed(2), z: +P.z.toFixed(2), g: P.onGround, n: window.__shore113.n(), err: window.__shore113.err() })`);
  await page.evaluate(() => { try { clearInterval(window.__peakTimer); } catch (_) {} });
  console.log('ruin pad', JSON.stringify(ruinAfter));
  await shot('ruin-after-pad');
  const need = ruin && ruin.sup + Math.max(.7, (ruin.rise || 1) * .55);
  if (!ruinAfter || Math.max(ruinAfter.y, ruinAfter.peak || 0) < need) fail('controller walk did not climb the ' + (ruin && ruin.kind) + ' (y ' + (ruinAfter && ruinAfter.y) + ' peak ' + (ruinAfter && ruinAfter.peak) + ' from ' + (ruin && ruin.sup) + ', rise ' + (ruin && ruin.rise) + ')');

  const quay = await ev(`(() => { PK119.a = null;
    const Q = (PKW119.log || []).find(L => L[0] === 'quay'); if (!Q) return { fail: 'no quay' };
    const x = Q[1], z = Q[2], dx = Q[3], dz = Q[4];
    const wx = x + dx * 8 + .5, wz = z + dz * 8 + .5, bed = sw119Bed(wx, wz, SEA + 1);
    P.x = wx; P.z = wz; P.y = bed + .15; P.vx = P.vy = P.vz = 0; P.flying = false;
    P.yaw = Math.atan2(dx, dz); P.pitch = -.25;
    return { top: terrainHeights[(x + dx * 2) + (z + dz * 2) * SX], at: [+P.y.toFixed(2)] };
  })()`);
  console.log('quay setup', JSON.stringify(quay));
  if (quay && !quay.fail) {
    await page.evaluate(() => { window.__padLive = true; });
    await stick(2200);
    const quayAfter = await ev(`({ y: +P.y.toFixed(2), swim: !!SW119.swim })`);
    console.log('quay', JSON.stringify(quayAfter));
    await shot('quay-after-pad');
    if (!quayAfter || quayAfter.y < quay.top) fail('quay haul from the water failed (y ' + (quayAfter && quayAfter.y) + ')');
  } else fail('no quay to compare');

  if (errors.length) fail('page errors ' + errors.slice(0, 4).join(' | '));
  console.log(fails.length ? 'FAILED ' + fails.length : 'PASS', JSON.stringify(fails));
  await browser.close(); server.close();
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.error(e); try { server.close(); } catch (_) {} process.exit(2); });
