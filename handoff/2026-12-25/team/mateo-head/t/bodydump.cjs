// What the game itself makes of each of Jessie's people, one file each: size, bones, the clothes on their mesh, their colours.
// tools/people/person.py puts their own head and body on exactly these bones, so every pose and garment still fits.
//   node tools/people/dump.cjs <folder to write> [slug ...]      needs playwright; CHROME may name a browser
const fs = require('fs'), path = require('path'), http = require('http'), { chromium } = require('playwright');
const ROOT = '/home/user/Esmaru-/game', [OUT, ...ONLY] = process.argv.slice(2); if (!OUT) { console.log('where to?'); process.exit(1); } fs.mkdirSync(OUT, { recursive: true });
const TYPE = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const f = path.resolve(ROOT, '.' + new URL(q.url, 'http://x').pathname); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPE[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
const CAST = JSON.parse(fs.readFileSync(ROOT + '/story/cast.json')), PEOPLE = {};
(function walk(o) { if (o && typeof o === 'object') { if (/^(orig|crew)\./.test(String(o.id || '')) && (o.dna || o.hair)) PEOPLE[o.id] = o; Object.values(o).forEach(walk); } })(CAST.people);
// two of the first days are made by the scenes that need them, not by the cast list: Aulinai (055zzzb) and Oswin Reed as a Pale (055zzzc)
PEOPLE['orig.aulinai'] = { name: 'Aulinai', age: 19, extra: 'aulinai' }; PEOPLE['pale.oswin-reed'] = { name: 'Oswin Reed', age: 47, extra: 'oswin' };
// and Ralena at thirty-two, in her memory of the raid (055zzzl): the same person, so everything the game draws from her name is the same
PEOPLE['orig.ralena-young'] = { ...PEOPLE['orig.mira-vale'], age: 32, as: 'orig.mira-vale' };
// the ship's company: the seven crew from the cast list in the clothes the game gives them, the two sisters as 055l and 055zzzm draw them, and Mateo (his own bones: characters/don-alvaro/model.json)
PEOPLE['orig.hesa'] = { name: 'Hesa', age: 24, sex: 'f', as: 'orig.two1125-hesa', extra: 'hesa' }; PEOPLE['orig.tavi'] = { name: 'Tavi', age: 21, sex: 'f', as: 'orig.two1125-tavi', extra: 'tavi' }; PEOPLE['orig.mateo'] = { name: 'Mateo', age: 23, sex: 'm', as: 'pc.founder', extra: 'mateo' };
const MESH=`(()=>{const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};mhInit();return JSON.stringify({n:MH.n,pos:b64(MH.pos),idx:b64(MH.idx),R:MH.R,lm:MH.lm,T:Object.keys(MH.T).length,names:Object.keys(MH.T),body:(mhbInit(),{n:MB.n,pos:b64(MB.pos),idx:b64(MB.idx),R:MB.R,hv:b64(MB.hv),gc:b64(MB.gc),lt:b64(MB.lt),bone:b64(MB.bone),J:MB.J,names:Object.keys(MB.T)})})})()`;
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const br = await chromium.launch(Object.assign({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] }, process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chromium' })), ctx = await br.newContext({ viewport: { width: 320, height: 240 }, serviceWorkers: 'block' });
  await ctx.addInitScript(() => { window.__HH_TEST = 1; localStorage.setItem('hh_settings', JSON.stringify({ menuWorld94: false, quality: 2 })); });
  const page = await ctx.newPage(); page.on('pageerror', e => console.log('page error', e.message)); await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?charlab&lisuna');
  await page.waitForFunction(() => window.LISUNA_BODY && (LISUNA_BODY.lab || LISUNA_BODY.error), null, { timeout: 90000 }); await page.evaluate(() => cancelAnimationFrame(CHARLAB.raf));
  const run = js => page.evaluate(s => __fix111.ev(s), js); if (!ONLY.length) fs.writeFileSync(path.join(OUT, 'mesh.json'), await run(MESH));
  fs.writeFileSync(path.join(OUT,'bodyT.json'), await run(`(()=>{const b64=a=>{const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};mhbInit();const o={pos:b64(new Float32Array(MB.pos)),T:{},J:MHB.J,JT:MHB.JT,n:MB.n};for(const k in MB.T){const t=MB.T[k];o.T[k]={s:t.s,i:b64(new Uint32Array(Array.from(t.i))),o:b64(new Float32Array(Array.from(t.o)))}}
const d=castDNA112('pc.founder','m');d.castId='pc.founder';o.W=[...mhbWeights(d,ageBucket(23))];return JSON.stringify(o)})()`));
  await br.close(); server.close();
})();
