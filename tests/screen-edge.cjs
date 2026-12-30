/* The edges of a phone's screen (055zzzB, part 5): a finger that comes down at the left or right edge while she walks is held back from the
   browser, which on an iPhone would turn the page and leave the game; the finger still walks her; in the middle, on buttons and on the title
   nothing is held back. That Safari then stays is not shown here: no browser of this machine has that gesture.
   node tests/screen-edge.cjs   (iPhone profile, real fingers through the browser; nothing is drawn) */
const L = require('../tools/perf/lib.cjs'), { chromium } = require('playwright'), path = require('path');
(async () => {
  const srv = await L.serve(process.env.GAME || path.join(__dirname, '..', 'game')), b = await chromium.launch({ args: [...L.ARGS, '--mute-audio'] });
  const fails = [], ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); }, errors = [];
  const ctx = await b.newContext({ ...L.profile('iphone'), serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; window.__walks16 = true; window.__seed = 905357006;
    if (!sessionStorage.getItem('tour16')) { sessionStorage.setItem('tour16', '1'); sessionStorage.setItem('story16', JSON.stringify({ go: 'home', from: { slot: null, last: null } })); }
    for (const k of ['drawArrays', 'drawElements']) { const P = WebGLRenderingContext.prototype; P[k] = function () {}; }
    window.__edge = []; addEventListener('touchstart', e => window.__edge.push([Math.round(e.changedTouches[0].clientX), e.defaultPrevented]), { passive: true }); });
  const page = await ctx.newPage(); page.on('pageerror', e => errors.push(e.message));
  const ev = x => page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'E ' + e.message; } }, x), cdp = await ctx.newCDPSession(page);
  const touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id: id || 1 })) });
  const last = () => page.evaluate(() => window.__edge[window.__edge.length - 1]);
  await page.goto('http://127.0.0.1:' + srv.address().port + '/index.html', { timeout: 240000 });
  for (let i = 0; i < 300 && !(await page.evaluate(() => !document.querySelector('#boot110') || !!document.querySelector('#boot110.tap16')).catch(() => false)); i++) await page.waitForTimeout(500);
  if (await page.locator('#boot110.tap16').count()) await page.tap('#boot110').catch(() => {});
  for (let i = 0; i < 240 && (await ev("!!document.querySelector('#secondKnock[open]')&&!!HH.islandNight?.active")) !== true; i++) await page.waitForTimeout(500);
  await page.waitForTimeout(3000); const W = await page.evaluate(() => innerWidth), H = await page.evaluate(() => innerHeight);
  const tap = async (x, y) => { await touch('touchStart', [[x, y]]); await page.waitForTimeout(80); const r = await last(); await touch('touchEnd', []); await page.waitForTimeout(80); return r; };
  let r = await tap(6, H * .6); ok(r[1] === true, 'a finger at the left edge is held back from the browser (' + r + ')');
  r = await tap(W - 6, H * .6); ok(r[1] === true, 'and at the right edge (' + r + ')');
  r = await tap(W * .3, H * .6); ok(r[1] === false, 'in the middle it is not (' + r + ')');
  /* a button that stands at the edge keeps its click */
  await page.evaluate(() => { const d = document.querySelector('#secondKnock[open]') || document.body, q = document.createElement('button'); q.id = 'edgeTry'; q.style.cssText = 'position:fixed;left:0;top:40%;width:44px;height:44px;z-index:99999;pointer-events:auto'; q.onclick = () => { window.__clicked = 1; }; d.append(q); });
  const box = await page.locator('#edgeTry').boundingBox(); r = await tap(12, box.y + 20); await page.waitForTimeout(400);
  ok(r[1] === false && await page.evaluate(() => window.__clicked === 1), 'a button at the edge still gets its click (' + r + ')'); await page.evaluate(() => document.querySelector('#edgeTry').remove());
  /* the held-back finger still reaches the game: the walk hears it come down, move and lift */
  await page.evaluate(() => { window.__pt = []; for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(k, e => window.__pt.push(k.slice(7)), true); });
  await touch('touchStart', [[8, H * .7]]); for (let i = 1; i < 8; i++) { await touch('touchMove', [[8 + i * 6, H * .7 - i * 9]]); await page.waitForTimeout(40); } await touch('touchEnd', []); await page.waitForTimeout(100);
  const pt = await page.evaluate(() => window.__pt.join(' ')); ok(/^down( move){3,} up$/.test(pt), 'the finger from the edge still walks her: ' + pt);
  ok(errors.length === 0, 'no page errors ' + errors.join(' · '));
  await b.close(); srv.close(); console.log(fails.length ? fails.length + ' FAILED' : 'ALL PASS'); process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message.split('\n')[0]); process.exit(1); });
