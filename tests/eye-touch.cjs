/* The Eagle Eye on a touch screen (055zzzzzzzg): the EYE button is there without a fight, clear of the other buttons and big enough for a thumb; a tap opens the Eye, a tap closes it; a controller hides it.
   A phone's size (844 x 390), touch, no controller. Pictures: qa/eye-touch/. Run: node tests/eye-touch.cjs */
process.env.START_ONLY = '1'; process.env.PAD = '0'; process.env.TOUCH = '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), OUT = path.join(__dirname, '..', 'qa', 'eye-touch'); fs.mkdirSync(OUT, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 600000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  const G = s => Promise.race([page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, s), new Promise(r => setTimeout(() => r('EVAL TIMEOUT'), 20000))]);
  const J = async s => { const r = await G('JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
  const until = async (expr, ms = 25000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await J(expr) === true) return true; await page.waitForTimeout(250); } console.log('   waited in vain for', expr.slice(0, 90)); return false; };
  const clear = async () => { for (let i = 0; i < 8; i++) { const open = await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later|OK|Skip opening|Skip)/i.test(b.textContent.trim())); if (!b) return false; b.click(); return true; }).catch(() => false); if (!open) return; await page.waitForTimeout(900); } };
  await page.setViewportSize({ width: 844, height: 390 });
  for (let i = 0; i < 25; i++) { if (await J(`running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene`) === true && i > 2) break; await clear(); await page.waitForTimeout(3000); }
  await clear(); await G(`(CORE.f=100,P.hp=100,ents.forEach(e=>{if(e.v)e.hidden=true;else e.dead=true}),1)`);
  ok(await J(`!PAD.on&&matchMedia('(pointer:coarse)').matches`), 'a touch screen, no controller');
  const box = () => page.evaluate(() => { const b = document.getElementById('bFocus'); if (!b || !b.getClientRects().length) return null; const r = b.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2, top = document.elementFromPoint(cx, cy); const over = [...document.querySelectorAll('#hud button, #hud .hbtn')].filter(o => o !== b && !b.contains(o) && o.getClientRects().length).filter(o => { const q = o.getBoundingClientRect(); return q.x < r.right - 1 && q.right > r.x + 1 && q.y < r.bottom - 1 && q.bottom > r.y + 1; }).map(o => o.id || o.textContent.trim().slice(0, 20)); return { x: cx, y: cy, w: r.width, h: r.height, text: b.textContent, own: top === b || b.contains(top), inside: r.x >= 0 && r.y >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, over }; });
  let b = null; for (let i = 0; i < 40 && !(b = await box()); i++) await page.waitForTimeout(500);
  console.log('   the button', JSON.stringify(b)); await page.screenshot({ path: path.join(OUT, '1-the-button.jpg'), type: 'jpeg', quality: 85 });
  ok(b && /^EYE/.test(b.text), 'the EYE button is there without a fight'); if (!b) { clearTimeout(T); await browser.close(); process.exit(1); }
  ok(b.inside && b.own && !b.over.length, 'inside the screen, with nothing over it or under it ' + JSON.stringify(b.over)); ok(b.w >= 44 && b.h >= 44, 'big enough for a thumb');
  await page.touchscreen.tap(b.x, b.y); ok(await until(`HH.oneEye16.on&&HH.oneEye16.slow<.6`), 'a tap opens the Eye and the world slows'); await page.screenshot({ path: path.join(OUT, '2-open.jpg'), type: 'jpeg', quality: 85 });
  await page.touchscreen.tap(b.x, b.y); ok(await until(`!HH.oneEye16.on&&HH.oneEye16.slow>.99`), 'a tap closes it');
  await G(`(PAD.on=true,document.body.classList.add('pad'),1)`); await page.waitForTimeout(1500); ok(await box() === null, 'with a controller the button goes away');
  ok(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | '));
  console.log(fails ? 'FAIL' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('ERR', e.stack || e.message); process.exit(1); });
