/* =====================================================================================================================
   plates.cjs: the four rooms behind the face in the creator, and the light that belongs to each.
   What: walks into the running game on Lisuna's second day, stands where the heir would stand, takes four pictures of real places
     (a doorway, the yard at noon, beside a hearth at night, a path under the moon), and puts them out of focus the way a lens would.
     Writes plate-door.jpg, plate-noon.jpg, plate-hearth.jpg, plate-moon.jpg and plates.json into game/characters/parts.
   Why: Jessie, 24 and 25 Dec 2026: "I want photorealism, not just realism" and "level what have up tremendously". Today's creator
     has a painted disc behind the person and a lamp fixed to the camera, so nobody can judge a shape. Here the light stands still
     and the person turns.
   How the blur is made: in linear light, with a round opening, so small bright things (sky between leaves, a flame) become discs
     and not grey smears. [S] that is what a lens does: Potmesil and Chakravarty 1981, "A lens and aperture camera model".
   Light numbers: plan-player.md section 11, [G], tuned by eye on the four plates. key points from the face to the light; the camera
     looks along +z, so -z is the camera's side and +x is the left of the picture. Research: docs/HEIR-CREATOR.md.
     node tools/creator/plates.cjs [--raw folder: also keep the sharp pictures] [--only door,moon]
     node tools/creator/plates.cjs --from folder                                blur and pack again from kept sharp pictures
   ===================================================================================================================== */
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const ROOT = path.resolve(process.env.GAME || path.join(__dirname, '../../game')), OUT = path.resolve(process.env.PARTS || path.join(ROOT, 'characters/parts')), TESTS = path.join(__dirname, '../../tests');
const arg = k => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1]; };
/* home: beside one of the houses, eye and look counted from its middle (its door is on the +z side), 1 up from its floor; spot: x, z of the
   lens and of what it looks at, on the common. of: cut out of another room's picture. crop: how much of the height is kept (a long lens sees
   little); up, side: where the middle of that lies; soft: the blur, in pixels of 1024; dim: the exposure, set for the face and not for the room */
const PLATES = {
  door: { tod: .36, home: 1, eye: [.55, 1.62, 7.6], look: [-.3, 1.75, 0], crop: .443, up: .495, side: .495, soft: 19, dim: .72, key: [.55, .45, -.70], sun: .35, amb: .62, sky: [1, 1.0, 1.02], bounce: .10, sound: 'Hens, wind, the sea far off.' },
  hearth: { of: 'door', crop: .17, up: .592, side: .50, soft: 22, dim: .75, key: [.40, -.10, -.90], sun: .55, amb: .16, sky: [1, .78, .52], bounce: .06, flicker: .06, sound: 'The fire.' },
  noon: { tod: .50, spot: [172, 184, 177.5, 171], pitch: .05, crop: .57, soft: 17, dim: 1, key: [.25, .93, -.28], sun: 1.0, amb: .40, sky: [1, .99, .96], bounce: .16, sound: 'Still air, a goat bell.' },
  moon: { tod: .90, spot: [172, 184, 177.5, 171], pitch: .08, crop: .57, soft: 17, dim: 1.1, key: [-.45, .75, -.48], sun: .22, amb: .14, sky: [.72, .84, 1.12], bounce: 0, sound: 'Shearwaters in the dark.' }
};
const W = 1024, H = 512, WIDE = 1536, TALL = 768;

/* in the page: a wide sharp picture to a soft one. Linear light, a round opening, bright things keep their strength */
const SOFT = async ({ url, crop, up, side, dim, soft, W, H }) => {
  const im = new Image(); im.src = url; await im.decode(); const c = document.createElement('canvas'), K = 2, w = W / K, h = H / K, R = soft / K, P = Math.ceil(R) + 1; c.width = w + 2 * P; c.height = h + 2 * P; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  const ch = im.height * crop, cw = ch * W / H, k = cw / w; g.drawImage(im, im.width * (side ?? .5) - cw / 2 - P * k, im.height * (up ?? .5) - ch / 2 - P * k, cw + 2 * P * k, ch + 2 * P * k, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height).data, n = c.width, L = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 255; L[i] = v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); L[i] *= (1 + 5 * Math.pow(v, 14)) * (dim || 1); }
  const F = new Float32Array(n * c.height * 3); for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { F[j] = L[d[i]]; F[j + 1] = L[d[i + 1]]; F[j + 2] = L[d[i + 2]]; }
  const tap = []; for (let y = -P; y <= P; y++) for (let x = -P; x <= P; x++) { const a = Math.min(1, Math.max(0, R + .5 - Math.hypot(x, y))); if (a > 0) tap.push([(y * n + x) * 3, a * (.86 + .28 * Math.hypot(x, y) / R)]); } const all = tap.reduce((s, t) => s + t[1], 0);
  const o = document.createElement('canvas'); o.width = w; o.height = h; const q = o.getContext('2d'), D = q.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let r = 0, e = 0, b = 0; const at = ((y + P) * n + x + P) * 3; for (const [t, a] of tap) { r += F[at + t] * a; e += F[at + t + 1] * a; b += F[at + t + 2] * a; } const i = (y * w + x) * 4; let s = [r, e, b]; for (let z = 0; z < 3; z++) { const v = Math.min(1, s[z] / all); D.data[i + z] = 255 * (v <= .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055) + Math.random(); } D.data[i + 3] = 255; } q.putImageData(D, 0, 0);
  const z = document.createElement('canvas'); z.width = W; z.height = H; const f = z.getContext('2d'); f.imageSmoothingQuality = 'high'; f.drawImage(o, 0, 0, W, H); return z.toDataURL('image/jpeg', .84).split(',')[1];
};
async function pack(page, sharp) {
  fs.mkdirSync(OUT, { recursive: true }); const file = path.join(OUT, 'plates.json'), J = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}; const all = {};
  for (const [k, p] of Object.entries(PLATES)) { const u = sharp[p.of || k]; if (u) { fs.writeFileSync(path.join(OUT, `plate-${k}.jpg`), Buffer.from(await page.evaluate(SOFT, { url: u, crop: p.crop, up: p.up, side: p.side, dim: p.dim, soft: p.soft, W, H }), 'base64')); }
    if (fs.existsSync(path.join(OUT, `plate-${k}.jpg`))) { all[k] = { file: `plate-${k}.jpg`, key: p.key, sun: p.sun, amb: p.amb, sky: p.sky, bounce: p.bounce, sound: p.sound }; if (p.flicker) all[k].flicker = p.flicker; } else if (J[k]) all[k] = J[k]; }
  fs.writeFileSync(file, JSON.stringify(all)); for (const k in all) console.log(k, fs.statSync(path.join(OUT, `plate-${k}.jpg`)).size >> 10, 'KB');
}
module.exports = { PLATES, SOFT };
if (require.main === module) (async () => {
  const { chromium } = require('playwright'), T0 = Date.now(), say = (...a) => console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', ...a), only = (arg('only') ? arg('only').split(',') : Object.keys(PLATES)).filter(k => !PLATES[k].of), sharp = {};
  const browser = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  if (arg('from')) { const page = await browser.newPage(); for (const k of only) { const f = path.join(arg('from'), k + '.jpg'); if (fs.existsSync(f)) sharp[k] = 'data:image/jpeg;base64,' + fs.readFileSync(f, 'base64'); } await pack(page, sharp); await browser.close(); return; }
  const pad = require(path.join(TESTS, 'xbox-pad.cjs')), MIME = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg', '.png': 'image/png' };
  const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }); await new Promise(ok => server.listen(0, '127.0.0.1', ok));
  try {
    const ctx = await browser.newContext({ viewport: { width: 640, height: 320 }, serviceWorkers: 'block' }); await pad.install(ctx);
    await ctx.addInitScript(v => { window.__seed = v; window.__HH_TEST = 1; Element.prototype.requestPointerLock = function () { return Promise.resolve(); }; Document.prototype.exitPointerLock = function () { }; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: true, dist: 1, quality: 2, reduce: false, volume: 0 }));
      const id = setInterval(() => { if (window.__fix111) { clearInterval(id); __fix111.ev('const r0=render;render=function(){if(window.__paint){const p=window.__paint;window.__paint=null;if(p.w){cv.width=p.w;cv.height=p.h}r0.apply(this,arguments);if(p.w)window.__pic=cv.toDataURL("image/jpeg",.95)}};const rs0=resize;resize=function(){if(!window.__hold)rs0()}'); } }, 10); }, 905357006);
    const page = await ctx.newPage(); page.on('pageerror', e => say('PAGE ERROR', e.message)); const ev = s => page.evaluate(s => __fix111.ev(s), s), J = async s => JSON.parse(await ev('JSON.stringify(' + s + ')')), paint = async p => { await page.evaluate(p => { window.__paint = p; }, p || {}); await page.waitForFunction(() => !window.__paint, null, { timeout: 120000 }); };
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html'); await page.waitForFunction(() => !document.querySelector('#boot110') && document.querySelector('#newCampaign70')?.innerText.includes('The Story'), null, { timeout: 150000 }); say('title');
    await pad.choose(page, 'The Story', '#screen'); await page.waitForSelector('#secondKnock'); await pad.press(page, pad.A, 95); await page.waitForSelector('#screen [data-own16]');
    await ev(`HH.firstNight.stage(${JSON.stringify({ pending: true, leg: 'spring', story: { told: false, bread: false, knocked: true, noise: 1, warning: 'silent', lamp: 'dark', trust: false, cord: 'wrist', post: 'guard', listen: 'heard', sawCloth: true, foldKnock: true, fold: 'kept', prep16: { leg: 'spring', tod: .3, focus: 100 } } })})`);
    await pad.choose(page, '^No', '#screen'); await page.waitForSelector('#lisunaNight', { state: 'attached', timeout: 150000 }); await page.waitForFunction(() => window.__fix111 && __fix111.ev(`HH.islandNight.trace()?.stop==='spring'`), null, { timeout: 200000 }); await paint(); say('on the island');
    const homes = await J('VALE63.structures.filter(h=>h.style82&&!h.removed&&!h.ruined&&!h.broken81).map(h=>({x:h.x+MID81+.5,z:h.z+MID81+.5,g:h.y}))'); say('homes', JSON.stringify(homes)); await page.evaluate(() => { window.__hold = 1; });
    for (const k of only) { const p = PLATES[k], h = homes[p.house || 0]; let x, y, z, yaw, pitch; if (p.home) { [x, y, z] = [h.x + p.eye[0], h.g + 1 + p.eye[1], h.z + p.eye[2]]; const a = h.x + p.look[0] - x, b = h.g + 1 + p.look[1] - y, c = h.z + p.look[2] - z; yaw = Math.atan2(-a, -c); pitch = Math.atan2(b, Math.hypot(a, c)); } else { x = p.spot[0]; z = p.spot[1]; y = null; yaw = Math.atan2(-(p.spot[2] - x), -(p.spot[3] - z)); pitch = p.pitch; }
      const put = `(()=>{tod=${p.tod};if(typeof WX!=='undefined'){WX.r=0;WX.fog=0}const gy=${y === null ? `c117Gy(${x},${z})+.05` : `${y}-1.6`};P.x=${x};P.z=${z};P.y=gy;P.vx=P.vy=P.vz=0;P.yaw=${yaw};P.pitch=${pitch};const o=HH.lisunaDays&&HH.lisunaDays.live&&HH.lisunaDays.live();if(o&&o.story&&o.story.prep16)o.story.prep16.tod=${p.tod};for(const e of ents)if(e.type==='villager'&&Math.hypot(e.x-P.x,e.z-P.z)<14)e.hidden=true;return 1})()`;
      const dirty = `(()=>{let n=0;for(const i of dirtyChunks){const c=chunks[i];if(c&&Math.hypot((c.cx+.5)*CH-P.x,(c.cz+.5)*CH-P.z)<44)n++}return n})()`; for (let i = 0; i < 10; i++) { await ev(put); await paint(); if (i > 1 && !(await ev(dirty))) break; }
      await ev(put); await paint({ w: WIDE, h: TALL }); sharp[k] = await page.evaluate(() => window.__pic); say(k, await J('[P.x,P.y,P.z,tod]')); if (arg('raw')) { fs.mkdirSync(arg('raw'), { recursive: true }); fs.writeFileSync(path.join(arg('raw'), k + '.jpg'), Buffer.from(sharp[k].split(',')[1], 'base64')); } }
    await pack(page, sharp);
  } finally { await browser.close().catch(() => { }); server.close(); }
  process.exit(0);
})().catch(e => { console.error(String(e && e.stack || e).slice(0, 1800)); process.exit(1); });
