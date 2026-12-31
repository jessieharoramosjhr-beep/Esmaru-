/* A change in source/ is in the open studio at once (tools/live, docs/LIVE-CHANGES.md). Jessie, 31 Dec 2026: "the tool takes nearly a minute to reopen after every change, so cutting that out so updates show straight away would be the biggest win".
   Works on a copy of source/ and tools/ in a folder of its own, never on the real files. A small module of its own is changed in every way there is; then her hair (a shader), a plant's model, a page of the studio; then a change that
   needs a new start, which the studio does by itself. About three minutes.   node tests/live-changes.cjs */
'use strict';
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http'), { spawn, execFileSync } = require('node:child_process');
const ROOT = path.join(__dirname, '..'), C = fs.mkdtempSync(path.join(os.tmpdir(), 'live16-')), PORT = 8961, Q = path.join(ROOT, 'qa/photo'); let bad = 0, kid = null; const ok = (c, t) => { console.log((c ? 'PASS ' : 'FAIL ') + t); if (!c) bad++; };
const file = p => path.join(C, p), read = p => fs.readFileSync(file(p), 'utf8'), put = (p, t) => fs.writeFileSync(file(p), t), change = (p, ...ab) => { let t = read(p); for (let i = 0; i < ab.length; i += 2) { if (t.split(ab[i]).length !== 2) throw Error(p + ' does not hold it once: ' + ab[i]); t = t.replace(ab[i], () => ab[i + 1]); } put(p, t); };
const ask = (body, where = '/ev') => new Promise((yes, no) => { const q = http.request({ host: '127.0.0.1', port: PORT, path: where, method: 'POST' }, r => { const b = []; r.on('data', d => b.push(d)); r.on('end', () => yes([Buffer.concat(b).toString(), decodeURIComponent(r.headers['x-laid'] || '')])); }); q.setTimeout(0); q.on('error', no); q.end(body || ''); });
const T = 'source/main/055zzzz0-live-test.js', MODULE = `/* only in the copy */
function liveTop16() { return 1; }
{ const was = liveTop16; liveTop16 = function () { return was() + 10; }; }
HH.live16t = (() => {
  'use strict';
  const N = 3, SIX = N * 2, TABLE = { a: 1 }, twice = x => x * 2;
  const M = { TABLE, n: 0, sum: () => twice(N) + TABLE.a, six: () => SIX, held: [twice], top: () => liveTop16() };
  { const k = 3; M.room = () => k; }
  HH.on('render:before', () => { M.n += 1; }, { id: 'live@test', owner: 'claudeA', order: -5, stage: 'render#light116' });
  return M;
})();
`;
const until = async (f, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await new Promise(r => setTimeout(r, 300)); } return false; };
(async () => {
  for (const d of ['source', 'tools']) execFileSync('cp', ['-r', path.join(ROOT, d), C]); fs.symlinkSync(path.join(ROOT, 'game'), file('game')); fs.mkdirSync(file('qa/photo'), { recursive: true }); fs.mkdirSync(file('docs')); put(T, MODULE);
  let out = ''; const t0 = Date.now(); kid = spawn('node', [file('tools/photo/shoot.cjs'), '--open', String(PORT)], { env: process.env }); kid.stdout.on('data', d => out += d); kid.stderr.on('data', d => out += d);
  ok(await until(() => /is open on/.test(out), 240000), 'the studio opens from source/, in ' + ((Date.now() - t0) / 1000).toFixed(0) + ' s'); if (!/is open on/.test(out)) throw Error(out.slice(-1500));
  const see = async s => { const [t, l] = await ask('JSON.stringify(' + s + ')'); return [t, l]; }, t = [], step = async (name, make, s, want, said) => { make(); const a = Date.now(), [v, l] = await see(s), ms = Date.now() - a; t.push(ms); ok(v === JSON.stringify(want) && (!said || said.test(l)), `${name}: ${v}  (${ms} ms)  ${l.replace(/\n/g, ' ').slice(0, 150)}`); };
  await step('as it was', () => {}, '[HH.live16t.sum(),HH.live16t.six(),HH.live16t.top(),HH.live16t.held[0](1)]', [7, 6, 11, 2]);
  await step('a function, also where somebody holds it', () => change(T, 'twice = x => x * 2', 'twice = x => x * 100'), '[HH.live16t.sum(),HH.live16t.held[0](1)]', [301, 100]);
  await step('a value, and what follows from it', () => change(T, 'const N = 3', 'const N = 5'), '[HH.live16t.sum(),HH.live16t.six()]', [501, 10]);
  await ask('window.__t=HH.live16t.TABLE;0'); await step('a table: the same one, with new contents', () => change(T, 'TABLE = { a: 1 }', 'TABLE = { a: 4, b: 2 }'), '[HH.live16t.sum(),window.__t===HH.live16t.TABLE,window.__t.b]', [504, true, 2]);
  await ask('window.__m=HH.live16t;0'); await step('one more name in a row: the module stays the same thing', () => change(T, 'const N = 5, SIX', 'const N = 5, EXTRA = 9, SIX'), '[window.__m===HH.live16t,HH.live16t.sum()]', [true, 504]);
  await step('a new function, used at once', () => { change(T, "  HH.on('render", "  const half = v => v / 2;\n  M.half = () => half(EXTRA + 1);\n  HH.on('render"); }, 'HH.live16t.half()', 5);
  await step('a new function of the module, used in a block that was there before', () => change(T, '  { const k = 3; M.room = () => k; }', '  function later(v) { return v * 7; }\n  { const k = 3; M.room = () => later(k); }'), 'HH.live16t.room()', 21);
  await step('and changed after that', () => change(T, 'return v * 7;', 'return v * 8;'), 'HH.live16t.room()', 24);
  await step('a new function of the whole game, used inside a module', () => change(T, '\nHH.live16t = ', '\nfunction liveTop17() { return 5; }\nHH.live16t = ', 'top: () => liveTop16() }', 'top: () => liveTop16() + liveTop17() }'), 'HH.live16t.top()', 16);
  await step('taken out again', () => change(T, 'liveTop16() + liveTop17()', 'liveTop16()'), 'HH.live16t.top()', 11);
  await step('a function of the game that others have wrapped', () => change(T, 'return 1; }', 'return 2; }'), 'HH.live16t.top()', 12);
  await step('a hook', () => change(T, 'M.n += 1;', 'M.n += 1000;'), '(HH.live16t.n=0,render(),HH.live16t.n%1000===0&&HH.live16t.n>0)', true);
  await step('a hook taken away', () => { const s = read(T).split('\n').filter(l => !/live@test/.test(l)).join('\n'); put(T, s); }, '(HH.live16t.n=0,render(),HH.live16t.n)', 0, /hook taken away/);
  { const good = read(T); await step('a mistake in the file is left out', () => put(T, good.replace('const half =', 'const half = = ')), 'HH.live16t.half()', 5, /a mistake in it/); await step('and put right', () => put(T, good.replace('v / 2', 'v / 5')), 'HH.live16t.half()', 2); }
  await step('a new file', () => put('source/main/055zzzz1-live-new.js', 'HH.liveNew16 = (() => { const M = { v: 7 }; return M; })();\n'), 'HH.liveNew16.v', 7, /the new file/);
  await step('and that one changed', () => put('source/main/055zzzz1-live-new.js', 'HH.liveNew16 = (() => { const M = { v: 8 }; return M; })();\n'), 'HH.liveNew16.v', 8);
  await step('a page of the studio', () => change('source/studio/21-bench.js', "t: 'Soft studio light'", "t: 'Soft light'"), 'HH.bench16.LIGHTS[0].t', 'Soft light');
  { const [where] = await ask(`(()=>{try{HH.live16t.half.call(null);throw 0}catch(e){}const s=(()=>{try{null.x}catch(e){return e.stack}})();return typeof __live16.where(s)})()`); ok(where === 'object', 'an error can be found in its file'); }
  /* her hair: a shader; a picture of before and after */
  const shot = { name: 'live', size: [640, 480], place: { x: 86, z: 233, yaw: 0 }, hour: 15, cam: { p: [.9, 1.6, 1.3], at: [0, 1.4, 0], fov: 40 }, people: [{ who: 'Lisuna', p: [0, 0, 0] }] }, pic = `(async()=>{if(!window.__o){window.__o=1;await HH.photo16.open(${JSON.stringify(shot)})}const c=await HH.photo16.take({w:640,h:480,n:1}),g=c.getContext('2d'),d=g.getImageData(275,275,65,110).data;let r=0,q=0;for(let i=0;i<d.length;i+=4){r+=d[i];q+=d[i+1]}window.__p=c.toDataURL('image/jpeg',.88);return JSON.stringify([r/7150|0,q/7150|0])})()`;
  const a = JSON.parse((await ask(pic))[0]), pa = (await ask('window.__p'))[0]; change('source/main/055zzz6za-strand-hair.js', 'post(lsOut(o*wa),vD)', 'post(lsOut(o*wa*vec3(9.,1.,1.)),vD)'); const [bt, bl] = await ask(pic), b = JSON.parse(bt), pb = (await ask('window.__p'))[0]; ok(b[0] > a[0] * 1.6 && b[1] < a[1] * 1.25, `her hair turns red with its shader: red ${a[0]} to ${b[0]}, green ${a[1]} to ${b[1]}  ${bl.slice(0, 100)}`);
  for (const [n, p] of [['before', pa], ['after', pb]]) fs.writeFileSync(path.join(Q, 'live-hair-' + n + '.jpg'), Buffer.from(p.split(',')[1], 'base64'));
  /* a model: the stones of the common become twice as big */
  { const big = async () => +(await ask('ib82Mesh("rock820").k*32767'))[0], a = await big(); change('source/main/055zzzzz8-the-common.js', '* 1.12; let x = d[0]', '* 2.24; let x = d[0]'); const [v, l] = await ask('IB82.M.rock820.k*32767'); ok(Math.abs(v / a - 2) < .02 && /models built again/.test(l), `a stone's model: ${a.toFixed(2)} m, then ${(+v).toFixed(2)} m  ${l.replace(/\n/g, ' ').slice(-90)}`); }
  const slow = Math.max(...t), mid = t.slice().sort((x, y) => x - y)[t.length >> 1]; ok(mid < 3000, `how long a change takes: ${mid} ms, at most ${slow}`);
  /* what cannot be laid in: the studio starts again by itself, and the shot is there again */
  await ask('(async()=>{await HH.photo16.open(' + JSON.stringify(shot) + ');return 0})()'); put(T, read(T) + 'class Live16 { v() { return 3; } }\nHH.live16c = new Live16();\n'); const t1 = Date.now(); await ask('0').catch(() => 0); const again = await until(async () => { try { return (await ask('typeof HH!=="undefined"&&HH.live16c?String(HH.live16c.v()):""'))[0] === '3'; } catch (_) { return false; } }, 240000); ok(again, 'a class needs a new start, and the studio does it by itself, ' + ((Date.now() - t1) / 1000).toFixed(0) + ' s'); ok(await until(async () => { try { return (await ask('HH.photo16.on&&HH.photo16.shot.name'))[0] === 'live'; } catch (_) { return false; } }, 60000), 'with the last shot open');
  const [er] = await ask('String(HH.what16.err||HH.bench16.err||HH.sheet16.err||HH.photo16.err||"")'); ok(!er, 'nothing complained ' + er);
  console.log(bad ? bad + ' FAILED' : 'ALL PASS');
})().catch(e => { console.log('FAIL', e.stack); bad++; }).finally(() => { try { kid && kid.kill('SIGTERM'); } catch (_) {} setTimeout(() => { fs.rmSync(C, { recursive: true, force: true }); process.exit(bad ? 1 : 0); }, 1200); });
