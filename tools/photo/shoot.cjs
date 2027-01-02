/* Photo mode without a hand on it (HH.photo16, docs/PHOTO-MODE.md): starts the game, loads the island of the shot and makes the picture.
     node tools/photo/shoot.cjs tools/photo/shots/braid.json                 one picture, qa/photo/braid.jpg
     node tools/photo/shoot.cjs a.json b.json -o out -w 836 -n 8 -q 92       several, smaller, 8 exposures each
     node tools/photo/shoot.cjs --open 8917                                  keeps the studio open (the island takes a minute to load, a try then about half a minute)
     node tools/photo/shoot.cjs a.json --to 8917 -w 836 -n 4                 a picture in the open studio
     node tools/photo/shoot.cjs --ev "HH.photo16.everybody()" --to 8917      a question to the game in the open studio
     node tools/photo/shoot.cjs --page try.js --to 8917                      a script of your own with the page in its hands: module.exports = async ({ page, ev, take }) => ...
     node tools/photo/shoot.cjs --close 8917
   The open studio runs from source/, not from the built game, and CHANGES SHOW WITHOUT A NEW START: save a file of source/main or source/studio, ask for the next picture, and the change is in it (docs/LIVE-CHANGES.md).
     node tools/photo/shoot.cjs --live 8917                                  lay in what has changed now, and say what was done
     node tools/photo/shoot.cjs --anew 8917                                  start the game anew all the same (a minute)
   LIVE=0 with --open: the built game as it is, without all this.
   A picture at its own size files the poses in it in game/studio/library.json (commit that file); a try (-w) does not, unless --file is given.
   -w and -n change size and exposures for a try; without them the shot's own size and 24. SEED=... another island (a shot can name its own: "island"). */
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.join(__dirname, '../../game'), OUT0 = path.join(__dirname, '../../qa/photo');
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4' };
const A = process.argv.slice(2), opt = {}, files = []; for (let i = 0; i < A.length; i++) { const m = /^--?(open|to|close|live|anew|ev|o|w|n|q|png|js|page|file)$/.exec(A[i]); if (!m) files.push(A[i]); else opt[m[1]] = m[1] === 'png' || m[1] === 'file' ? true : A[++i]; }
const SEED = +process.env.SEED || 905357006;

async function studio(seed, live) {
  let T0 = Date.now();
  const { chromium } = require('playwright');
  const server = http.createServer((q, r) => { /* what the studio's own buttons save (export, keep) goes where the pictures go */ const sv = q.method === 'POST' && /^\/studio\/save\/([\w%.-]+)$/.exec(q.url); if (sv) { const b = []; q.on('data', d => b.push(d)); q.on('end', () => { const n = path.basename(decodeURIComponent(sv[1])), to = path.join(process.env.STUDIO_OUT || OUT0, n); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, Buffer.concat(b)); r.end(path.relative(process.cwd(), to)); }); return; }
    /* "What is this?": flagged onto the work sheet */ if (q.method === 'POST' && q.url === '/studio/flag') { const b = []; q.on('data', d => b.push(d)); q.on('end', () => { try { const f = require('./flags.cjs').add(JSON.parse(Buffer.concat(b).toString())); r.end(f ? f.no : 'it was there already'); } catch (e) { r.writeHead(500); r.end(String(e.message)); } }); return; }
    const src = live && live.serve(new URL(q.url, 'http://x').pathname); if (src) { r.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'no-store' }); return r.end(src); }
    const f = path.resolve(ROOT, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep)) { r.writeHead(403); return r.end(); } const give = (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d); }, wip = path.join(ROOT, '../source/unfinished'), g = path.resolve(wip, path.relative(ROOT, f)); /* a file the game does not have: with UNFINISHED=... it may lie in source/unfinished/ (2 Jan 2027) */ fs.readFile(f, (e, d) => e && process.env.UNFINISHED && g.startsWith(wip + path.sep) ? fs.readFile(g, give) : give(e, d)); });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch({ channel: 'chromium', args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] }), ctx = await browser.newContext({ viewport: { width: 480, height: 270 }, serviceWorkers: 'block' });
  await ctx.addInitScript(seed => { window.__HH_TEST = 1; window.__studio16 = 1; window.__seed = seed; localStorage.setItem('hh_ws', '320'); localStorage.setItem('hh_wy', '80'); }, seed);
  if (live) await ctx.addInitScript(live.page);
  const page = await ctx.newPage(), errors = []; let begun = false; page.on('pageerror', e => { errors.push(e.message); if (!begun) console.log('while starting: ' + String(e.stack || e.message).slice(0, 500)); }); page.on('console', m => { if (m.type() === 'error' && !/favicon|404|net::ERR/.test(m.text())) errors.push(m.text().slice(0, 300)); });
  const ev = s => page.evaluate(s => window.__fix111.ev(s), s); let last = null;
  const start = async () => { T0 = Date.now(); await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { timeout: 240000 }); };
  const until = (s, ms) => page.waitForFunction(s => { try { return !!window.__fix111.ev(s); } catch (_) { return false; } }, s, { timeout: ms || 240000, polling: 400 });
  /* the title is the story's own island, with nobody in the way: the studio opens over it */
  const open = async () => { await until('HH.titleShore16&&HH.titleShore16.live&&HH.titleShore16.frames>=2', 300000); await page.evaluate(() => window.__fix111.ev('HH.studio16.load().then(()=>0)')); await ev('HH.photo16.open({});HH.photo16.idle=true;PEOPLE16.preload();0'); const t0 = Date.now(); await until('PEOPLE16.ready()', 60000).catch(() => console.log('people not all loaded')); await ev('S.quality=2;S.reduce=false;0'); console.log('ready in ' + ((Date.now() - T0) / 1000 | 0) + ' s, people ' + ((Date.now() - t0) / 1000 | 0) + ' s'); };
  await start(); await open(); begun = true;
  /* what was changed in source/ since the last look is laid into the open game; where that cannot be, the game starts anew by itself and the last picture is set up again (docs/LIVE-CHANGES.md) */
  const lay = async force => { if (!live) return ''; const r = await live.lay(page); let say = live.say(r); if (r.anew || force) { console.log(say); const t = Date.now(); /* what stands there now, set up by hand or by a question, before the last shot that was asked for */ let now = null; try { now = JSON.parse(await Promise.race([ev('HH.photo16.on?JSON.stringify(HH.photo16.shot):"null"'), new Promise(r => setTimeout(r, 8000, 'null'))])); } catch (_) {} now = now || last; live.start(); await start(); await open(); if (now) await ev(`HH.photo16.open(${JSON.stringify(now)});0`); say += (say ? '\n' : '') + 'started anew by itself, ' + ((Date.now() - t) / 1000 | 0) + ' s'; } return say; };
  const take = async (shot, o) => {
    last = shot; const t0 = Date.now(), ok = await ev(`(()=>{window.__shot=${JSON.stringify(shot)};return HH.photo16.open(window.__shot)})()`); if (!ok) throw Error('photo mode did not open: ' + await ev('JSON.stringify([running,IN.on,CAS.on,inMenu])'));
    const s = shot.size || [1672, 941], w = +o.w || s[0], h = Math.round(w * s[1] / s[0]), url = await page.evaluate(([w, h, n, q]) => window.__fix111.ev(`HH.photo16.take({w:${w},h:${h},n:${n},settle:90000})`).then(c => c.toDataURL(q ? 'image/jpeg' : 'image/png', q)), [w, h, +o.n || 24, o.png ? 0 : (+o.q || 92) / 100]);
    const err = await ev('HH.photo16.err'); if (err) console.log('  ' + err); return { data: Buffer.from(url.split(',')[1], 'base64'), secs: (Date.now() - t0) / 1000, err };
  };
  return { page, ev, take, errors, lay, live, close: async () => { await browser.close(); server.close(); } };
}
const post = (port, p, body) => new Promise((res, rej) => { const q = http.request({ host: '127.0.0.1', port, path: p, method: 'POST' }, r => { const b = []; r.on('data', d => b.push(d)); r.on('end', () => res({ code: r.statusCode, h: r.headers, data: Buffer.concat(b) })); }); q.on('error', rej); q.setTimeout(0); q.end(body || ''); });
const LIB = path.join(ROOT, 'studio/library.json'), KINDS = ['poses', 'lights', 'cams', 'looks', 'shots', 'scenes', 'seats', 'people'];
function keep(list, from) { const o = JSON.parse(fs.readFileSync(LIB, 'utf8')), all = o.poses.filter(e => e.from !== from).concat(list); o.poses = all; fs.writeFileSync(LIB, '{"v":1,\n' + KINDS.map(k => JSON.stringify(k) + ':[' + ((o[k] || []).length ? '\n' + o[k].map(e => JSON.stringify(e)).join(',\n') + '\n' : '') + ']').join(',\n') + ',\n"names":' + JSON.stringify(o.names || {}) + '}\n'); return list.length; }
const read = f => { const s = JSON.parse(fs.readFileSync(f, 'utf8')); s.name = s.name || path.basename(f, '.json'); return s; };
const name = (f, png) => { const d = opt.o || OUT0; fs.mkdirSync(d, { recursive: true }); return path.join(d, path.basename(f, '.json') + (png ? '.png' : '.jpg')); };

(async () => {
  if (opt.close) { await post(opt.close, '/close').catch(() => {}); return; }
  const laid = r => { if (r.h['x-laid']) console.log(decodeURIComponent(r.h['x-laid'])); };
  if (opt.live || opt.anew) { const r = await post(opt.live || opt.anew, opt.anew ? '/anew' : '/laid'); console.log(r.data.toString()); return; }
  if (opt.ev || opt.js) { const r = await post(opt.to, '/ev', opt.js ? fs.readFileSync(opt.js, 'utf8') : opt.ev); laid(r); console.log(r.data.toString()); return; }
  if (opt.page) { const r = await post(opt.to, '/page', path.resolve(opt.page)); laid(r); console.log(r.data.toString()); if (r.code !== 200) process.exitCode = 1; return; }
  if (opt.open) {
    /* a studio that stands open there already would answer in this one's place */
    if (await new Promise(r => { const c = require('node:net').connect(+opt.open, '127.0.0.1', () => { c.destroy(); r(true); }); c.on('error', () => r(false)); })) { console.log('a studio is open on ' + opt.open + ' already: use it, or --close ' + opt.open + ' first'); process.exit(1); }
    process.on('SIGTERM', () => setTimeout(() => process.exit(0), 700));   /* told to stop: the browser closes, and so does this */
    const live = process.env.LIVE === '0' ? null : require('../live/live.cjs')(), T = await studio(SEED, live); let line = Promise.resolve();
    const srv = http.createServer((q, r) => { const b = []; q.on('data', d => b.push(d)); q.on('end', () => { line = line.then(async () => { const u = new URL(q.url, 'http://x'), body = Buffer.concat(b).toString(); try {
      if (u.pathname === '/close') { r.end('closed'); await T.close(); process.exit(0); }
      if (u.pathname === '/anew') return r.end(await T.lay(true));
      const laid = await T.lay(); if (laid) { console.log(laid); r.setHeader('x-laid', encodeURIComponent(laid)); if (u.pathname === '/laid') return r.end(laid); } else if (u.pathname === '/laid') return r.end('nothing has changed');
      if (u.pathname === '/page') { const [file, arg] = body.split('\n'); delete require.cache[require.resolve(file)]; const v = await require(file)(Object.assign({}, T, { arg: arg && JSON.parse(arg) })); return r.end((typeof v === 'string' ? v : JSON.stringify(v) || 'done') + (T.errors.length ? '\nerrors: ' + T.errors.splice(0).join('\n') : '')); }
      if (u.pathname === '/ev') { const v = await T.page.evaluate(async s => { const v = await window.__fix111.ev(s); return typeof v === 'string' ? v : JSON.stringify(v); }, body); return r.end(String(v) + (T.errors.length ? '\nerrors: ' + T.errors.splice(0).join('\n') : '')); }
      const o = Object.fromEntries(u.searchParams), p = await T.take(JSON.parse(body), o); r.writeHead(200, { 'x-secs': p.secs.toFixed(1), 'x-err': encodeURIComponent((p.err || '') + (T.errors.length ? ' page: ' + T.errors.splice(0).join(' | ') : '')) }); r.end(p.data); } catch (e) { r.writeHead(500); r.end(String(e && e.stack || e)); } }); }); });
    srv.listen(+opt.open, '127.0.0.1', () => console.log('the studio is open on ' + opt.open)); return;
  }
  if (!files.length) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); return; }
  let T = null; for (const f of files) { const s = read(f), q = `w=${opt.w || ''}&n=${opt.n || ''}&q=${opt.q || ''}${opt.png ? '&png=1' : ''}`; let data, secs, err;
    if (opt.to) { const r = await post(opt.to, '/take?' + q, JSON.stringify(s)); laid(r); if (r.code !== 200) { console.log(f + ': ' + r.data); process.exitCode = 1; continue; } data = r.data; secs = r.h['x-secs']; err = decodeURIComponent(r.h['x-err'] || ''); } else { T = T || await studio(s.island || SEED); const p = await T.take(s, opt); data = p.data; secs = p.secs.toFixed(1); err = [p.err, ...T.errors.splice(0)].filter(Boolean).join(' | '); }
    if (!opt.w || opt.file) { /* a real picture, not a try: its poses go into the game's library (Jessie, 30 Dec 2026) */ const ask = 'HH.photoLib16.ofShot()', raw = opt.to ? (await post(opt.to, '/ev', ask)).data.toString() : await T.ev(ask); try { console.log('  library: ' + keep(JSON.parse(raw.split('\n')[0]), s.name) + ' poses'); } catch (e) { console.log('  library: ' + raw.slice(0, 200)); process.exitCode = 1; } }
    const o = name(f, opt.png); fs.writeFileSync(o, data); console.log(o + '  ' + secs + ' s' + (err ? '  ' + err : '')); if (err) process.exitCode = 1; }
  if (T) await T.close();
})().catch(e => { console.error(e); process.exit(1); });
