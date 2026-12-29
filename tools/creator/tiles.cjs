/* =====================================================================================================================
   tiles.cjs: the photographs a player picks a feature from. One sheet a row: brows, eyes, nose, mouth, jaw, chin, cheeks, ears,
     forehead, head shape, face shape, hair. Writes tiles-<row>.jpg and tiles.json into game/characters/parts.
   Why: Jessie, 25 Dec 2026: "have the features like eyes, nose, mouth, jaw (with photos) that the character can pick", and "kind of
     like how in The Sims 4 ... has like the photos of like the eyes, of the different noses, of like the jaw lines, of the face
     shapes, head shapes, all of that". And: "never gives anyone a full character model".
   How: every giver's young twin (parts.bin) in nobody's skin, one middle brown for all, before one doorway, photographed by
     tiles-lab.js inside the running game with the game's own programs. So shapes are compared and nothing else, and what was seen is
     what is got. After every picture the watchman counts what can be seen: an eye and a mouth together, or more than 30 in a hundred
     of the face, and the picture is refused and the tool ends with an error. Only the averaged head, who is nobody, may show more
     (rows face and hair, and the shapes h1.. of the row head): what is picked is laid on it by the face maker itself, MADE16.pick.
   Words: tiles-words.json, one line a photo, written by hand by somebody looking at the photo. They say what is seen; no names, no
     praise, nothing that calls a nose or a tone better. Players who cannot see hear the same line.
     When a feature's points have moved more than .8 mm since its line was written, the tool says so: look again, and write it anew.
   Research: docs/HEIR-CREATOR.md. [S] The lens stands 1.2 m away: nearer makes noses broader (Ward and others 2018). [G] frames, light.

     node tools/creator/tiles.cjs [row ...]             all rows, or only these
       --who g01,g12     take only these again, whatever they were taken from                --raw <folder>  where single pictures lie
       --most 100        stop after so many seconds; the next run goes on from there (ends with 3 while something is left)
       --seen            their lines were written from today's points: note that              --px 256  --shots 16
       --sheets          take no pictures again, only put the sheets and the lines together
     GAME=<game folder> PARTS=<its characters/parts> CHROME=<browser>  LAB=<port of an open tiles lab, for whoever tunes this>
   To be run again whenever parts.bin, a skin or a hairstyle has changed: only what has changed is taken again. About a second a photo.
   ===================================================================================================================== */
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const ROOT = path.resolve(process.env.GAME || path.join(__dirname, '../../game')), OUT = path.resolve(process.env.PARTS || path.join(ROOT, 'characters/parts')), WORDS = path.join(__dirname, 'tiles-words.json');
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i < 0 ? d : argv[i + 1] === undefined || argv[i + 1].startsWith('--') ? true : argv[i + 1]; };

/* on: the middle of the picture (points of the shared head, tiles-lab MARK); off: mm from there on that head; mm: how much is seen
   across; yaw: how far the person is turned, their face to the left of the picture; pitch: seen from above; behind: what of the
   doorway's plate lies behind. One scale for a whole row: what looks broader in the row is broader. */
const DOOR = { key: [.55, .45, -.70], sun: .70, amb: .82, sky: [1, 1, 1], bounce: .10 };
/* The cropped hair and dark backdrop occupy most of the wider views.
   Expose each row consistently, including both angles and every giver. */
const ROWS = {
  face: { exposure: 4, word: 'Face shape', more: 'faces', shots: [{ id: 'front', on: 'nasion+chin', off: [0, 8, 0], yaw: 0, mm: 230, body: false }, { id: 'quarter', on: 'nasion+chin', off: [0, 8, 0], yaw: -.62, mm: 230, body: false }], light: { key: [.75, .55, .42], sun: 1.25, amb: .62, sky: [1, 1, 1], bounce: .12 }, wig: 'cropped' },
  head: { exposure: 5, word: 'Head shape', more: 'skulls', shots: [{ id: 'behind', on: 'earL+back', off: [0, 12, 0], yaw: -2.25, mm: 245 }, { id: 'back', on: 'back', off: [0, -10, 0], yaw: -3.14, mm: 245 }], wig: 'cropped' },
  forehead: { exposure: 3.5, word: 'Forehead', shots: [{ id: 'front', on: 'fore', off: [0, 28, 0], yaw: 0, mm: 96 }, { id: 'side', on: 'fore+templeL', off: [0, 28, 0], yaw: -1.35, mm: 96 }], wig: 'cropped' },
  brows: { word: 'Brows', more: 'brows', shots: [{ id: 'front', on: 'browL', off: [0, 4, 0], yaw: 0, mm: 62 }, { id: 'quarter', on: 'browL', off: [0, 4, 0], yaw: -.75, mm: 62 }] },
  eyes: { word: 'Eyes', shots: [{ id: 'front', on: 'eyeL', off: [0, 1, 0], yaw: 0, mm: 50 }, { id: 'side', on: 'eyeL', off: [0, 1, 0], yaw: -.95, mm: 50 }] },
  ears: { word: 'Ears', shots: [{ id: 'side', on: 'earL', yaw: -1.42, mm: 84 }, { id: 'behind', on: 'earL', yaw: -2.3, mm: 84 }], wig: 'cropped' },
  cheeks: { word: 'Cheeks', shots: [{ id: 'quarter', on: 'cheekL', off: [4, 0, 2], yaw: -.55, mm: 48 }, { id: 'front', on: 'cheekL', off: [2, 0, 0], yaw: -.08, mm: 48 }] },
  nose: { word: 'Nose', shots: [{ id: 'quarter', on: 'tip', off: [2, 2, 0], yaw: -.7, mm: 42 }, { id: 'side', on: 'tip', off: [4, 2, 0], yaw: -1.45, mm: 48 }] },
  mouth: { word: 'Mouth', shots: [{ id: 'front', on: 'cornerL+cornerR', off: [0, -2, 0], yaw: 0, mm: 56 }, { id: 'side', on: 'cornerL+cornerR', yaw: -.95, mm: 66 }] },
  jaw: { word: 'Jaw', shots: [{ id: 'quarter', on: 'gonionL+menton', off: [-2, 14, 10], yaw: -.9, mm: 78 }, { id: 'side', on: 'gonionL+menton', off: [0, 14, 6], yaw: -1.5, mm: 78 }] },
  chin: { word: 'Chin', shots: [{ id: 'front', on: 'chin', off: [0, 10, 0], yaw: 0, mm: 48 }, { id: 'side', on: 'chin', off: [0, 8, 0], yaw: -1.45, mm: 52 }] },
  hair: { exposure: 2.6, word: 'Hair', shots: [{ id: 'behind', on: 'earL+back', off: [0, 18, 0], yaw: -2.4, mm: 250, body: false }, { id: 'bowed', on: 'crown', off: [0, 0, 0], yaw: -.2, pitch: 1.05, mm: 190, body: false }] }
};

/* who gives brow hairs until parts.json has the giver's own (kit.py keeps who is who; nothing of it goes into the game) */
function own() { const o = {}; try { for (const m of fs.readFileSync(path.join(__dirname, 'kit.py'), 'utf8').matchAll(/\('(g\d+)', '([a-z-]+)', '([fm])'\)/g)) if (fs.existsSync(path.join(ROOT, 'characters/people', m[2] + '.json'))) o[m[1]] = m[2]; } catch (_) { } o.mean = 'dara-wren'; return o; }

/* has somebody's feature changed since its line was written? Eight sums of all its points with fixed signs keep, near enough, the mean
   distance in mm between two states of it (Johnson and Lindenstrauss 1984) [S], in eight numbers instead of a thousand points */
function shapes(J, bin) {
  const T = { i16: Int16Array, u8: Uint8Array }, b = k => { const [o, n, t] = J.blocks[k]; return new T[t](bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + n * T[t].BYTES_PER_ELEMENT)); }, H = b('heads'), M = b('masks'), part = b('part'), nh = J.nh, OF = { face: ['jaw', 'chin', 'cheeks'], brows: ['brows', 'eyes'] };
  return (row, id) => { const g = J.givers.findIndex(q => q.id === id); if (g < 0) { const o = [...(J.faces || []), ...(J.skulls || []), ...(J.brows || [])].find(q => q.id === id); return o ? o.sh ? JSON.stringify(o.sh) : o.word : ''; } if (row === 'hair') return ''; const R = (OF[row] || [row]).map(r => J.regions.indexOf(r)), f = new Array(8).fill(0); let n = 0;
    for (let i = 0; i < nh; i++) { if (part[i]) continue; let w = 0; if (row === 'head') { for (let r = 0; r < 9; r++) if (J.regions[r] !== 'forehead' && J.regions[r] !== 'ears') w = Math.max(w, M[r * nh + i]); w = w < 20; } else for (const r of R) w = w || M[r * nh + i] > 128; if (!w) continue; n++; for (let c = 0; c < 3; c++) { const d = H[(g * nh + i) * 3 + c] * J.unit * 1000; let h = Math.imul(i * 3 + c + 1, 2654435761) ^ Math.imul(i + 7, 40503); h = Math.imul(h ^ h >>> 15, 2246822519); h ^= h >>> 13; for (let k = 0; k < 8; k++) f[k] += h >> k + 4 & 1 ? d : -d; } }
    return f.map(v => Math.round(v / Math.sqrt(n || 1) * 100) / 100); };
}
const moved = (a, b) => typeof a === 'string' || typeof b === 'string' || !a || !b ? (a === b ? 0 : 9) : Math.sqrt(a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0) / a.length);

/* the game, standing still, with the photographer in it */
async function open(root) {
  const lab = fs.readFileSync(path.join(__dirname, 'tiles-lab.js'), 'utf8');
  if (process.env.LAB) return { run: (fn, arg) => new Promise((ok, no) => { const q = http.request({ host: '127.0.0.1', port: +process.env.LAB, method: 'POST' }, r => { const p = []; r.on('data', d => p.push(d)); r.on('end', () => { const j = JSON.parse(Buffer.concat(p).toString()); j.err ? no(Error(j.err)) : ok(j.u); }); }); q.on('error', no); q.end(JSON.stringify({ fn, arg })); }), errs: [], close: async () => { } };
  const { chromium } = require('playwright'), T = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' }, errs = [];
  const server = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://x').pathname), f = u.startsWith('/characters/parts/') ? path.join(OUT, path.basename(u)) : path.resolve(root, '.' + u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d); }); }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const br = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), ctx = await br.newContext({ viewport: { width: 400, height: 400 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, quality: 2 })); });
  const page = await ctx.newPage(); page.on('pageerror', e => errs.push(e.message)); await page.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab`, {timeout: 120000}); await page.waitForFunction(() => window.LEADSKIN16 && window.STRAND16 && window.__fix111, null, { timeout: 60000 }); await page.waitForTimeout(1200);
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; for (let i = 1; i < 9999; i++) clearInterval(i); }); await page.evaluate(js => __fix111.ev(js), lab);
  return { run: (fn, arg) => page.evaluate(({ fn, arg }) => (0, eval)('(' + fn + ')')(arg), { fn, arg }), errs, close: async () => { await br.close(); server.close(); } };
}

/* single pictures into one sheet: views down, order across; as good as fits into 250 KB */
const SHEET = async ({ rows, px, most }) => { const c = document.createElement('canvas'); c.width = rows[0].length * px; c.height = rows.length * px; const g = c.getContext('2d'); for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[0].length; x++) { const i = new Image(); i.src = 'data:image/png;base64,' + rows[y][x]; await i.decode(); g.drawImage(i, x * px, y * px, px, px); } for (let q = .90; ; q -= .03) { const u = c.toDataURL('image/jpeg', q).split(',')[1]; if (u.length * .75 < most || q < .5) return [u, q]; } };

module.exports = { ROWS, DOOR, open, SHEET, own, shapes, moved, OUT, WORDS };
if (require.main === module) (async () => {
  const T0 = Date.now(), J = JSON.parse(fs.readFileSync(path.join(OUT, 'parts.json'), 'utf8')), W = fs.existsSync(WORDS) ? JSON.parse(fs.readFileSync(WORDS, 'utf8')) : { say: {}, seen: {} }, form = shapes(J, fs.readFileSync(path.join(OUT, 'parts.bin'))), rows = argv.filter((a, i) => !a.startsWith('--') && !(i && argv[i - 1].startsWith('--') && !['--seen', '--sheets'].includes(argv[i - 1]))), px = +opt('px', 256), shots = +opt('shots', 16), RAW = path.resolve(String(opt('raw', path.join(require('node:os').tmpdir(), 'esmaru-tiles')))), only = opt('who') ? String(opt('who')).split(',') : null;
  for (const r of rows) if (!ROWS[r]) throw Error('no row called ' + r + ': ' + Object.keys(ROWS).join(' ')); fs.mkdirSync(RAW, { recursive: true });
  const file = path.join(OUT, 'tiles.json'), t = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {}, bad = [], room = fs.existsSync(path.join(OUT, 'plate-door.jpg')) ? 'characters/parts/plate-door.jpg' : null, want = rows.length ? rows : Object.keys(ROWS), most = +opt('most', 1e9), index = path.join(RAW, 'index.json'), done = fs.existsSync(index) ? JSON.parse(fs.readFileSync(index, 'utf8')) : {};
  /* what a photo depends on: the points, the pictures of skin and brows, the frame. Changed since it was taken: taken again */
  const age = f => { try { const q = fs.statSync(path.join(OUT, f)); return q.size; } catch (_) { return 0; } }, cols = r => r === 'hair' ? Object.keys(J.styles) : [...J.givers.map(g => g.id), ...(ROWS[r].more ? (J[ROWS[r].more] || []).map(o => o.id) : [])], name = (r, id, v) => path.join(RAW, `${r}-${id}-${v}.png`), tasks = new Map();
  const nobody = (r, id) => r === 'hair' || r === 'face' || id[0] !== 'g', stamp = (r, id, s) => JSON.stringify([r === 'hair' ? age('root-' + id + '.jpg') + JSON.stringify(J.styles[id]) : form(r, id), px, shots, s, ROWS[r].exposure || 1, ROWS[r].light || DOOR, ROWS[r].wig || 0, r === 'hair' ? 0 : [id + '-fine.jpg', id + '-bend.jpg', id + '-brow.bin', 'skin-s1.jpg', 'skin-s2.jpg', ROWS[r].wig ? 'root-cropped.jpg' : ''].map(age)]);
  if (!opt('sheets')) for (const r of want) for (const id of cols(r)) { if (only && !only.includes(id)) continue; const hair = r === 'hair', no = nobody(r, id), who = hair ? { id: 'mean' } : no ? { id, part: r } : id, wig = hair ? id : ROWS[r].wig || null, k = JSON.stringify([who, wig]); for (const s of ROWS[r].shots) { const w = stamp(r, id, s); if (done[name(r, id, s.id)] === w && fs.existsSync(name(r, id, s.id)) && !only) continue; if (!tasks.has(k)) tasks.set(k, { who, wig, list: [] }); tasks.get(k).list.push({ r, id, s, w, no }); } }
  let left = [...tasks.values()].reduce((a, q) => a + q.list.length, 0); console.log(left + ' photos to take'); const lab = await open(ROOT), late = () => Date.now() - T0 > most * 1000;
  try {
    for (const q of tasks.values()) {
      if (late()) break; const c = { who: [q.who], shots: q.list.map(l => ({ shots, stop: 26, ...l.s, exposure: ROWS[l.r].exposure, light: ROWS[l.r].light || DOOR })), px, wig: q.wig, room, own: own() }, u = await lab.run('c=>TILELAB.row(c)', c).catch(e => ({ err: String(e.message || e).split('\n')[0] })); if (u.err) { console.log('!', q.list[0].r, q.list[0].id, 'left out:', u.err); left -= q.list.length; continue; }
      u.out[0].forEach((p, k) => { const l = q.list[k], f = name(l.r, l.id, l.s.id); fs.writeFileSync(f, Buffer.from(p.png, 'base64')); done[f] = l.w; if (p.no && !l.no) { bad.push(`${l.r} ${l.id} ${l.s.id}: ${p.no}`); delete done[f]; } }); left -= q.list.length; fs.writeFileSync(index, JSON.stringify(done));
      console.log(((Date.now() - T0) / 1000).toFixed(0) + 's', typeof q.who === 'string' ? q.who : q.who.id + ' as ' + (q.who.part || 'hair'), q.wig || 'no hair', u.out[0].map((p, k) => `${q.list[k].r} ${q.list[k].s.id} ${Math.round(p.seen.face * 100)}/${p.seen.eye.toFixed(2)}/${p.seen.lip.toFixed(2)}${p.no && !q.list[k].no ? ' REFUSED' : ''}`).join(', '));
    }
    for (const r of want) {
      const R = ROWS[r], order = cols(r).filter(id => R.shots.every(s => fs.existsSync(name(r, id, s.id)))); if (!order.length) continue; if (order.length < cols(r).length) console.log(`${r}: ${order.length} of ${cols(r).length} so far`);
      const [jpg, q] = await lab.run(SHEET.toString(), { rows: R.shots.map(s => order.map(id => fs.readFileSync(name(r, id, s.id)).toString('base64'))), px, most: Math.max(250, 11 * order.length) * 1024 }); fs.writeFileSync(path.join(OUT, `tiles-${r}.jpg`), Buffer.from(jpg, 'base64'));
      const say = {}, S = W.say[r] || {}; for (const id of order) { say[id] = S[id] || ''; const was = ((W.seen[r] = W.seen[r] || {})[id]), now = form(r, id), far = moved(was, now); if (!S[id]) console.log('no line yet for', r, id); else if (opt('seen')) W.seen[r][id] = now; else if (far > .8) console.log(`look again: ${r} ${id} ` + (far < 9 ? `has moved ${far.toFixed(1)} mm since` : 'was not looked at since') + ' its line was written'); } t[r] = { file: `tiles-${r}.jpg`, px, views: R.shots.map(s => s.id), yaw: R.shots.map(s => Math.round(-s.yaw * 180 / Math.PI)), order, say }; fs.writeFileSync(file, JSON.stringify(t)); console.log(`${r}: ${order.length} x ${R.shots.length}, ${Math.round(jpg.length * .75 / 1024)} KB at ${q.toFixed(2)}, ${((Date.now() - T0) / 1000).toFixed(0)} s`);
    }
  } finally { if (lab.errs.length) console.log('page errors:', lab.errs.slice(0, 5)); await lab.close(); }
  if (opt('seen')) fs.writeFileSync(WORDS, JSON.stringify(W, null, 1).replace(/\[\s+([^\[\]]*?)\s+\]/g, (_, q) => '[' + q.replace(/\s+/g, ' ') + ']'));
  if (bad.length) { console.error('REFUSED, these show too much of a person:\n  ' + bad.join('\n  ')); process.exit(2); } if (left > 0) { console.log(left + ' photos still to take: run it again'); process.exit(3); } process.exit(0);
})().catch(e => { console.error(String(e && e.stack || e).slice(0, 1800)); process.exit(1); });
