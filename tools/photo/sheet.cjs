/* One view in every light and weather, and as a phone draws it, on one sheet (source/studio/20-sheet.js). Jessie, 31 Dec 2026.
     node tools/photo/shoot.cjs --open 8917
     node tools/photo/sheet.cjs tools/photo/shots/plain-poses.json --to 8917                  qa/photo/sheet-plain-poses.jpg
     node tools/photo/sheet.cjs a.json --to 8917 -w 360 -n 1 --only noon,dusk,rain,phone-noon -o /tmp      some of them, small, for a try
   Names: dawn morning noon afternoon dusk night torch grey fog rain storm snow phone-noon phone-dusk phone-night phone-rain */
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), A = process.argv.slice(2), v = k => { const i = A.indexOf(k); return i < 0 ? null : A[i + 1]; }, f = A[0];
if (!f || !v('--to')) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(f ? 1 : 0); }
const shot = JSON.parse(fs.readFileSync(f, 'utf8')); shot.name = shot.name || path.basename(f, '.json'); const o = { w: +v('-w') || 480, n: +v('-n') || 2 }; if (v('--only')) o.only = v('--only').split(','); if (v('--settle')) o.settle = +v('--settle');
const js = `(async()=>{HH.photo16.open(${JSON.stringify(shot)});const c=await HH.sheet16.make(${JSON.stringify(o)});return c?c.toDataURL('image/jpeg',.9):'ERR '+HH.sheet16.err})()`, t0 = Date.now();
const q = http.request({ host: '127.0.0.1', port: +v('--to'), path: '/ev', method: 'POST' }, r => { const b = []; r.on('data', d => b.push(d)); r.on('end', () => { const t = Buffer.concat(b).toString(); if (!t.startsWith('data:')) { console.log(t.slice(0, 800)); process.exit(1); } const [d, ...e] = t.split('\n'), to = path.join(v('-o') || path.join(__dirname, '../../qa/photo'), 'sheet-' + path.basename(f, '.json') + '.jpg'); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, Buffer.from(d.split(',')[1], 'base64')); console.log(to + '  ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s' + (e.length ? '\n' + e.join('\n') : '')); }); });
q.setTimeout(0); q.on('error', e => { console.log('no open studio there: ' + e.message); process.exit(1); }); q.end(js);
