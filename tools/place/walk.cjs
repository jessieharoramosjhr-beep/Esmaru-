/* walk.cjs: walks over one part of the island by itself and photographs it from fixed spots, so that you see the whole of it before you touch anything, and the very same spots again when you are done. (docs/PLACE-PASS.md)
     node tools/place/bench.cjs --open 8940                                              the game, on the story's own island; it stays open
     node tools/place/walk.cjs --to 8940 --at 168,168 -r 44 --out /tmp/before            before you begin: sheets of twelve, each picture with the numbers to stand there again
     node tools/place/walk.cjs --to 8940 --against /tmp/before --out /tmp/after          afterwards: the same spots, old on the left, new on the right
     node tools/place/bench.cjs --to 8940 --stand 170.5,171.2,-2.7,-.38 --out /tmp/a.jpg      one of them alone, large
   --every 9 (how far apart the spots are) · --hour .42 (0 to 1; .25 is dawn, .5 noon, .75 dusk) · --most 48 · --down (looks at the ground before her feet, for paths and stones)
   A spot is only taken where she can stand, and she looks where the view is open, towards the middle when it can be. Five to ten seconds a picture, a sheet as soon as its pictures are there; stopped half way, --go-on takes only what is missing. Only for makers: nothing of this is in the game. */
'use strict';
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), { execFileSync } = require('node:child_process'), A = process.argv.slice(2), has = k => A.includes(k), v = k => { const i = A.indexOf(k); return i < 0 ? null : A[i + 1]; };
if (!v('--to') || !v('--out') || !v('--at') && !v('--against')) { console.log(fs.readFileSync(__filename, 'utf8').split('*/')[0]); process.exit(1); }
const ask = o => new Promise((ok, no) => { const q = http.request({ host: '127.0.0.1', port: +v('--to'), method: 'POST' }, r => { let b = ''; r.on('data', d => b += d); r.on('end', () => ok(b)); }); q.setTimeout(120000, () => q.destroy(new Error('no answer in two minutes'))); q.on('error', e => no(new Error('no bench there: ' + e.message))); q.end(JSON.stringify(o)); });
const spots = (X, Z, R, D, down) => `(()=>{const X=${X},Z=${Z},R=${R},D=${D},L=[],E=1.62,hit=(x,y,z,s,c)=>{let d=.4;for(;d<22;d+=.45){const a=x+s*d,b=z+c*d,g=terrainPoint111(a,b);if(g===null||g>y+E-.1||bodyBlocked111(a,y+E-.5,b,.1,.4))break}return d};
  for(let i=-Math.ceil(R/D);i<=R/D+1;i++)for(let k=-Math.ceil(R/D);k<=R/D+1;k++){const x0=X+(k+(i&1?.5:0))*D,z0=Z+i*D*.87;if(Math.hypot(x0-X,z0-Z)>R)continue;let best=null;
    for(let t=0;t<14&&!best;t++){const a=t*2.4,q=t*.16*D/9*1.6,x=x0+Math.sin(a)*q,z=z0+Math.cos(a)*q,y=terrainSupport111(x,z,.3);if(y===null||waterAt(Math.floor(x),Math.floor(y+.3),Math.floor(z))||bodyBlocked111(x,y+.02,z,.4,1.8)||props.some(p=>/fire|hearth/.test(p.tid||'')&&Math.hypot(p.cx-x,p.cz-z)<2))continue;best=[x,y,z]}
    if(!best)continue;const[x,y,z]=best,to=Math.atan2(X-x,Z-z);let W=null;for(let n=0;n<16;n++){const a=to+n/16*6.2832,d=hit(x,y,z,Math.sin(a),Math.cos(a)),w=Math.min(d,14)+3*Math.cos(a-to);if(!W||w>W[0])W=[w,a]}
    L.push([+x.toFixed(2),+z.toFixed(2),+Math.atan2(-Math.sin(W[1]),-Math.cos(W[1])).toFixed(2),${down ? -.95 : -.22}])}
  return JSON.stringify(L)})()`;
const SHEET = `
import sys, json
from PIL import Image, ImageDraw
o = json.load(open(sys.argv[1])); L = o['L']; two = o['old']; W, H = 640, 360; per = 6 if two else 12; cols = 2 if two else 3
for n in range(0, len(L), per):
    P = L[n:n + per]
    if len(sys.argv) > 2 and n // per != int(sys.argv[2]): continue
    rows = (len(P) * (2 if two else 1) + cols - 1) // cols; S = Image.new('RGB', (W * cols, (H + 18) * rows), (18, 18, 18)); d = ImageDraw.Draw(S)
    for i, q in enumerate(P):
        for j, f in enumerate([q['was'], q['f']] if two else [q['f']]):
            k = i * 2 + j if two else i; x, y = k % cols * W, k // cols * (H + 18)
            try: S.paste(Image.open(f).convert('RGB').resize((W, H)), (x, y + 18))
            except OSError: pass
            d.text((x + 5, y + 4), ('before  ' if j == 0 else 'after  ') * two + '%d   --stand %s' % (q['n'], ','.join(str(a) for a in q['s'])), fill=(235, 225, 200))
    S.save('%s/sheet-%d.jpg' % (o['out'], n // per + 1), quality=86); print('%s/sheet-%d.jpg' % (o['out'], n // per + 1))
`;
(async () => {
  const out = path.resolve(v('--out')), old = v('--against') && path.resolve(v('--against')); if (old && old === out) throw new Error('--out must be another folder than --against'); fs.mkdirSync(out, { recursive: true });
  const per = old ? 6 : 12, before = path.join(out, 'spots.json'); let o; if (has('--go-on') && fs.existsSync(before)) o = JSON.parse(fs.readFileSync(before, 'utf8')); else if (old) o = JSON.parse(fs.readFileSync(path.join(old, 'spots.json'), 'utf8')); else { const [x, z] = v('--at').split(',').map(Number), t = await ask({ ev: spots(x, z, +v('-r') || 30, +v('--every') || 9, has('--down')) }); let L; try { L = JSON.parse(t); } catch (_) { throw new Error(t.slice(0, 400)); } o = { at: [x, z], r: +v('-r') || 30, hour: +(v('--hour') || .42), L }; }
  if (v('--hour')) o.hour = +v('--hour'); const most = +v('--most') || 48; if (!old && o.L.length > most) { const k = o.L.length / most; o.L = Array.from({ length: most }, (_, i) => o.L[Math.floor(i * k)]); }
  fs.writeFileSync(before, JSON.stringify(o)); const j = path.join(out, 'sheet.json'), L = o.L.map((q, i) => ({ n: i + 1, s: q, f: path.join(out, i + 1 + '.jpg'), was: old && path.join(old, i + 1 + '.jpg') })); fs.writeFileSync(j, JSON.stringify({ L, old: !!old, out })); console.log(L.length + ' spots');
  await ask({ ev: "S.camera63='first';CB.holster=true;1" });
  for (const q of L) { if (!has('--go-on') || !fs.existsSync(q.f)) { const r = await ask({ stand: q.s, hour: o.hour, out: q.f, n: 5 }); if (/ERR|page errors/.test(r)) console.log(q.n + ': ' + r.slice(0, 300)); }
    if (q.n % per === 0 || q.n === L.length) process.stdout.write(execFileSync('python3', ['-c', SHEET, j, String(Math.ceil(q.n / per) - 1)]).toString()); }
  fs.unlinkSync(j);
})().catch(e => { console.log(e.message); process.exit(1); });
