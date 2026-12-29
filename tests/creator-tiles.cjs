/* creator-tiles: the photographs of the features and the four rooms behind the face (tools/creator/tiles.cjs, plates.cjs).
   Jessie, 25 Dec 2026: "have the features like eyes, nose, mouth, jaw (with photos) that the character can pick", "photos of like the
   eyes, of the different noses, of like the jaw lines, of the face shapes, head shapes", and "never ... a full character model".
     node tests/creator-tiles.cjs            everything (one browser, about a minute)
     node tests/creator-tiles.cjs files      only what can be read from the files, no browser
   Looks at: every giver, every view, every row has a picture and a line; sheets under 512 KB (37 givers in two views) and of the size tiles.json says; no name
   of anybody in a sheet, a line or a file name; no word that praises or ranks; the photographs are sharp, differ from one another, show
   one and the same skin; the watchman refuses a whole face and lets a nose pass; the plates' light numbers are whole.
   GAME=<game folder> PARTS=<its characters/parts> CHROME=<browser>  SHOT=<folder for a contact sheet> */
const fs = require('node:fs'), path = require('node:path'), T = require('../tools/creator/tiles.cjs');
const ROOT = path.resolve(process.env.GAME || path.join(__dirname, '../game')), OUT = T.OUT, J = JSON.parse(fs.readFileSync(path.join(OUT, 'parts.json'), 'utf8')), t = JSON.parse(fs.readFileSync(path.join(OUT, 'tiles.json'), 'utf8')), P = JSON.parse(fs.readFileSync(path.join(OUT, 'plates.json'), 'utf8'));
let n = 0, bad = 0; const ok = (v, s) => { n++; if (!v) bad++; if (!v || process.env.ALL) console.log(v ? '  ok ' : '  NOT', s); }, givers = J.givers.map(g => g.id);
const jpg = f => { const b = fs.readFileSync(f); let i = 2; while (i < b.length) { if (b[i] !== 255) { i++; continue; } const m = b[i + 1]; if (m >= 0xC0 && m <= 0xC3) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5), b.length]; i += 2 + b.readUInt16BE(i + 2); } return [0, 0, b.length]; };

/* names: everybody in the cast, first and second names, and the working names of their files */
const names = new Set(); for (const f of fs.readdirSync(path.join(__dirname, '../tools/people/cast'))) if (f.endsWith('.py') && f[0] !== '_') for (const w of f.slice(0, -3).split(/[-_]/)) if (w.length > 3 && !['before', 'young'].includes(w)) names.add(w); for (const m of fs.readFileSync(path.join(__dirname, '../tools/creator/kit.py'), 'utf8').matchAll(/\('(g\d+)', '([a-z-]+)', '([fm])'\)/g)) for (const w of m[2].split('-')) if (w.length > 2) names.add(w); for (const w of ['mateo', 'alvaro', 'lisuna', 'jessie']) names.add(w);
for (const w of ['reed', 'clay', 'moss', 'vale']) if (names.has(w)) names.add(w); const named = s => [...names].find(w => new RegExp('\\b' + w + '\\b', 'i').test(s));
const RANK = /\b(beautiful|pretty|lovely|handsome|ugly|perfect|ideal|fair|noble|coarse|delicate|elegant|best|better|worse|nice|good|bad|normal|exotic|white|feminine|masculine|manly|womanly|chocolate|honey|caramel|olive|almond|coffee)\b/i;

for (const row of Object.keys(T.ROWS)) {
  const r = t[row], R = T.ROWS[row]; ok(r, 'row ' + row); if (!r) continue; const want = row === 'hair' ? Object.keys(J.styles) : givers;
  ok(want.every(g => r.order.includes(g)), `${row}: a column for each (${r.order.length})`); ok(want.every((g, i) => r.order[i] === g), `${row}: the givers in their own order`); if (R.more) ok((J[R.more] || []).every(o => r.order.includes(o.id)), `${row}: nobody's shapes too`);
  ok(r.views.length === R.shots.length && r.yaw.length === r.views.length, `${row}: its views`); const f = path.join(OUT, r.file), [w, h, size] = jpg(f); ok(w === r.px * r.order.length && h === r.px * r.views.length, `${row}: ${w} x ${h}`); ok(size <= 512 * 1024, `${row}: ${size >> 10} KB`); ok(r.px >= 224, `${row}: ${r.px} px a photo`);
  const lines = r.order.map(g => r.say[g]); lines.forEach((s, i) => { ok(typeof s === 'string' && s.length > 8 && s.length <= 96, `${row} ${r.order[i]}: a line (${s})`); ok(!RANK.test(s), `${row} ${r.order[i]}: no praise, no rank (${s})`); ok(!/[—–:;]/.test(s), `${row} ${r.order[i]}: plain words (${s})`); }); ok(new Set(lines).size === lines.length, `${row}: no line twice`);
}
{ const all = JSON.stringify(t) + JSON.stringify(P), hair = new Set(['tied-back']); ok(!named(all), 'no name of anybody in tiles.json or plates.json: ' + named(all)); for (const f of fs.readdirSync(OUT)) if (/^(tiles|plate)/.test(f)) { ok(!named(f.replace(/[-_.]/g, ' ')), 'no name in ' + f); if (f.endsWith('.jpg')) { const b = fs.readFileSync(path.join(OUT, f)).subarray(0, 2048).toString('latin1'); ok(!named(b) && !/Exif|<x:xmpmeta/.test(b), 'nothing written into ' + f); } } }
for (const k of ['door', 'noon', 'hearth', 'moon']) { const p = P[k]; ok(p, 'plate ' + k); if (!p) continue; const [w, h, s] = jpg(path.join(OUT, p.file)); ok(w === 1024 && h === 512, `${k}: ${w} x ${h}`); ok(s < 120 * 1024, `${k}: ${s >> 10} KB`); ok(p.key.length === 3 && p.key.every(Number.isFinite) && p.sun > 0 && p.amb > 0 && p.sound, `${k}: its light and sound`); }
console.log(`files: ${n - bad} of ${n}`);

(async () => {
  if (process.argv[2] !== 'files') {
    const lab = await T.open(ROOT), had = n; try {
      /* the watchman: a whole face is refused, and so is an eye with a mouth; a nose passes */
      const c = { px: 96, own: T.own(), light: T.DOOR, who: [givers[0]], shots: [{ on: 'nasion+chin', yaw: 0, mm: 260, shots: 1 }, { on: 'tip', yaw: 0, mm: 95, shots: 1 }, { on: 'nasion+subnas', off: [6, 0, 0], yaw: -1.5, mm: 60, shots: 1 }] }, u = await lab.run('c=>TILELAB.row(c)', c); ok(u.out[0][0].no, 'a whole face is refused: ' + u.out[0][0].no); ok(u.out[0][1].no, 'an eye with a mouth is refused: ' + u.out[0][1].no); ok(!u.out[0][2].no, 'a nose from the side passes ' + u.out[0][2].no);
      /* the photographs themselves */
      const S = await lab.run(async function (sheets) {
        const results = {};
        for (const [row, r] of Object.entries(sheets)) {
          const i = new Image();
          i.src = 'characters/parts/' + r.file;
          await i.decode();
          const p = r.px, c = document.createElement('canvas');
          c.width = i.width;
          c.height = i.height;
          const g = c.getContext('2d', { willReadFrequently: true });
          g.drawImage(i, 0, 0);
          results[row] = r.views.map((view, y) => {
            const tiles = r.order.map((id, x) => {
              const d = g.getImageData(x * p, y * p, p, p).data;
              let e = 0, k = 0;
              const m = [0, 0, 0], a = p >> 2, b = p - a;
              for (let v = a; v < b; v++) for (let u = a; u < b; u++) {
                const j = (v * p + u) * 4;
                const l = 4 * d[j + 1] - d[j - 3] - d[j + 5] - d[j + 1 - p * 4] - d[j + 1 + p * 4];
                e += l * l;
                for (let z = 0; z < 3; z++) m[z] += d[j + z];
                k++;
              }
              // At tile size a profile can move only a few pixels. Average every 2x2 block
              // instead of sampling 16 isolated rows that can miss a brow or a chin entirely.
              const f = new Float32Array(p * p / 4);
              let n = 0;
              for (let v = 0; v < p; v += 2) for (let u = 0; u < p; u += 2) {
                const j = (v * p + u) * 4 + 1, h = j + p * 4;
                f[n++] = (d[j] + d[j + 4] + d[h] + d[h + 4]) / 4;
              }
              return { id, sharp: Math.sqrt(e / k), mean: m.map(v => v / k), f };
            });
            // RMS retains local contour changes even when most of the backdrop is identical.
            let near = Infinity, pair = '';
            for (let a = 0; a < tiles.length; a++) for (let b = a + 1; b < tiles.length; b++) {
              const A = tiles[a], B = tiles[b];
              let sum = 0;
              for (let z = 0; z < A.f.length; z++) sum += (A.f[z] - B.f[z]) ** 2;
              const diff = Math.sqrt(sum / A.f.length);
              if (diff < near) { near = diff; pair = A.id + ' ' + B.id; }
            }
            return { view, near, pair, samples: tiles.map(({ mean, sharp }) => ({ mean, sharp })) };
          });
        }
        return results;
      }.toString(), t);
      for (const row in S) for (const { view, near, pair, samples } of S[row]) {
        const sharp = samples.map(v => v.sharp), threshold = row === 'face' ? .8 : row === 'jaw' ? 1 : 1.2;   /* a jaw is mostly smooth skin: less to be sharp about */
        console.log(`  ${row} ${view}: sharp ${Math.min(...sharp).toFixed(1)} to ${Math.max(...sharp).toFixed(1)}, nearest ${pair} RMS ${near.toFixed(2)}`);
        ok(Math.min(...sharp) > threshold, `${row} ${view}: sharp`);
        if (['face', 'head', 'forehead'].includes(row)) ok(samples.every(v => v.mean[1] > 45 && v.mean[1] < 150), `${row} ${view}: readable exposure across the sheet`);
        if (row !== 'hair' && row !== 'face') ok(samples.every(v => v.mean[0] > v.mean[2] * 1.25), `${row}: brown skin everywhere`);
        ok(near > threshold, `${row} ${view}: no two alike (nearest ${pair}, ${near.toFixed(2)})`);
      }
      ok(!lab.errs.length, 'no page errors ' + lab.errs.slice(0, 3)); console.log(`pictures: ${n - had - (bad)} of ${n - had}`);
    } finally { await lab.close(); } }
  console.log(bad ? `creator-tiles: ${bad} of ${n} NOT as they should be` : `creator-tiles: all ${n} hold`); process.exit(bad ? 1 : 0);
})().catch(e => { console.error(String(e && e.stack || e).slice(0, 1500)); process.exit(1); });
