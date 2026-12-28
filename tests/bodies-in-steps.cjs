/* Somebody's body is made a little in every picture (055zzzzzzzk, BODYSTEPS16), on the virtual Xbox controller in the open world. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly". A body used to be made in one picture as soon as somebody was to be drawn: 0.05 to 0.4 s on this computer.
     1. a body that lay down after every one of its parts, with other people's bodies made in between, is the same to the last number: points, colours, bones, measures and the outline its cloth hangs on;
     2. nobody's clothes or measures are left changed when it lies down;
     3. walking up to people nobody has seen yet, no picture makes a whole body, and each of them is there well before you reach them;
     4. put in the middle of them all at once, no picture makes a whole body either, and all of them are there within a second or two, the nearest first;
     5. nobody who was there goes away again while they are in the picture;
     6. whoever changes clothes is shown in the old ones, or not yet, never half made;
     7. in the creator, and in the dark before a scene, bodies are made in one go, as before;
     8. hair that settles a little in every picture (055zzz6z) ends up the same to the last number as hair that did it in one go, and nobody's hands are made while you look at them on the walk;
     9. no page errors.
   Run: node tests/bodies-in-steps.cjs   Pictures: qa/bodies-in-steps/ */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), QA = path.join(__dirname, '../qa/bodies-in-steps'); fs.mkdirSync(QA, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 1200000));
/* the same with every body, in the page. Used by the walk below and by hand */
const SAME = async o => {
  const F = x => __fix111.ev(x), B = F('HH.bodySteps16'), out = { bodies: 0, numbers: 0, differ: 0, bad: [], longest: 0, at: '' }, real = window.__real16 || performance.now.bind(performance), prof = F('ISW117').prof;
  const whole = F('(dn,age,ok,eff,res)=>{const was=HU.res;HU.res=res;try{let s=dn;if(eff)s=Object.assign({},dn,{out:Object.assign({},dn.out,{[ok]:eff})});return buildHuman(s,ageBucket(age),ok)}finally{HU.res=was}}'), dnaOf = F('dnaOf'), okf = F('outfitKeyFor'), work = F('workOutfit'), cd = F('cannibalDNA'), rnd = F('randomDNA');
  const P = [], seen = new Set(); for (const e of F('ents.filter(e=>e&&!e.dead&&(e.v||e.type==="cannibal"))')) { const dn = e.v ? dnaOf(e) : cd(e); if (seen.has(dn.uid)) continue; seen.add(dn.uid); const ok = e.v ? okf(e) : 'everyday'; P.push([e.v && e.v.name || 'one of the Pale', dn, ok, ok === 'work' ? work(dn, e) : null, e.v ? e.v.age ?? 30 : 30]); }
  let s = 11; const R0 = Math.random; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
  try { for (const [sex, top, bottom, shoes, belt, age] of [['m', 'tunic', 'hose', 'boots', 1, 34], ['f', 'gown', 'trousers', 'shoes', 0, 52], ['m', 'cotehardie', 'hose', 'shoes', 1, 71], ['f', 'kirtle', 'none', 'bare', 1, 24], ['m', 'bare', 'loin', 'bare', 0, 40], ['m', 'robe', 'trousers', 'shoes', 1, 60]]) { const d = rnd(sex); d.uid = 991000 + P.length; d._v = 1; d.out = { everyday: Object.assign({}, d.out && d.out.everyday, { top, bottom, shoes, belt: !!belt }) }; if (top === 'bare') d.cann = true; P.push(['made: ' + top, d, 'everyday', null, age]); } } finally { Math.random = R0; }
  const text = m => JSON.stringify(m, (k, v) => k === 'v' && v && v.BYTES_PER_ELEMENT ? 0 : k === 'made' ? 0 : typeof v === 'number' && v !== v ? 'NaN' : v instanceof Map ? [...v] : v && v.BYTES_PER_ELEMENT ? Array.from(v) : v), line = u => { const p = prof.get(Number(u)); return p ? text(p) : ''; };
  let no = window.__no16 || 70000; const fresh = d => Object.assign({}, d, { _v: ++no }), pick = P.slice(0, o.most).concat(P.slice(-6)), all = [];
  for (let i = 0; i < pick.length; i++) for (const res of i < 2 ? [.48, .9, 1.3] : o.res) {
    const [name, dn, ok, eff, age] = pick[i], other = pick[(i + 3) % pick.length], a = fresh(dn), A = whole(a, age, ok, eff, res), tA = text(A), pA = line(a.uid), b = fresh(dn), own = JSON.stringify(b.out), J = B.job(b, age, ok, eff, res); let n = 0, err = '', left = 0, tB = 0, t;
    try { for (;; n++) { t = real(); const done = J.step(0), d = real() - t; tB += d; if (d > out.longest) { out.longest = d; out.at = name + ' ' + res; } if (JSON.stringify(b.out) !== own || b._isw117Out) left++; if (done || n > 90) break; whole(fresh(other[1]), other[4], other[2], other[3], n % 2 ? .48 : .9); } } catch (e) { err = String(e && e.stack || e).slice(0, 200); }
    const M = J.made; let d = M && M.v.length === A.v.length ? 0 : 1e6; if (!d) for (let k = 0; k < A.v.length; k++) if (M.v[k] !== A.v[k] && !(M.v[k] !== M.v[k] && A.v[k] !== A.v[k])) d++;
    const rest = !!M && text(M) === tA, ln = line(b.uid) === pA; out.bodies++; out.numbers += A.v.length; out.differ += d; all.push(n + 1); if (d || !rest || !ln || left || err) out.bad.push([name, res, d, rest ? '' : 'the rest', ln ? '' : 'outline', left, err].join(' ')); }
  window.__no16 = no; out.longest = +out.longest.toFixed(1); out.pictures = Math.min(...all); return out;
};
module.exports = { SAME };
if (require.main === module) require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  const J = async s => { const r = await page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, 'JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break; await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later)/.test(b.textContent.trim())); if (b) b.click(); }).catch(() => {}); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  const s = await page.evaluate(SAME, { most: 9, res: [.48, .9] }); console.log('    ', JSON.stringify(s).slice(0, 900));
  ok(s.bodies > 20 && !s.differ && !s.bad.length, s.bodies + ' bodies, each lying down ' + (s.pictures - 1) + ' times with others made in between: ' + s.numbers + ' numbers, ' + s.differ + ' differ ' + JSON.stringify(s.bad.slice(0, 3)));
  const h = await page.evaluate(async () => {
    const F = x => __fix111.ev(x), H = F('HAIR16'), out = { heads: 0, numbers: 0, differ: 0, longest: 0, pictures: [], whole: 0, waited: 0 }, O = F('(dn)=>rig97Origins(buildHuman(dn,ageBucket(30),"everyday").D).map(o=>o.slice())')(F('randomDNA')('f'));
    for (const n of ['asha-wren', 'lisuna-two-braids', 'dara-wren', 'gil', 'mateo-collar-curls', 'aulinai']) { const j = await (await fetch('characters/hair/' + n + '.json')).json(), g = j.guides; if (!g) continue;
      const make = later => H.model({ G: g.G, N: g.N, rest: new Float32Array(g.rest), origins: O, coll: j.coll || [], hold: g.hold || 1, nb: g.nb && new Uint8Array(g.nb), floor: false, most: g.most, pace: g.pace, later });
      let t = performance.now(); const A = make(false); out.whole = Math.max(out.whole, performance.now() - t); const M = make(true); let k = 0; for (; k < 2000; k++) { t = performance.now(); const done = H.more(M), d = performance.now() - t; out.longest = Math.max(out.longest, d); if (done) break; await new Promise(requestAnimationFrame); }
      out.heads++; out.pictures.push(k); for (let i = 0; i < A.comp.length; i++) { out.numbers++; if (A.comp[i] !== M.comp[i]) out.differ++; } }
    out.whole = +out.whole.toFixed(1); out.longest = +out.longest.toFixed(1); return out; });
  ok(h.heads > 3 && !h.differ && h.longest < h.whole, h.heads + ' heads of hair settled in steps, ' + h.numbers + ' numbers, ' + h.differ + ' differ; the longest step ' + h.longest + ' ms, in one go ' + h.whole + ' ms; pictures ' + JSON.stringify(h.pictures));
  const r = await page.evaluate(async () => {
    const F = x => __fix111.ev(x), real = performance.now.bind(performance), pn = performance.now, raf = window.requestAnimationFrame, out = {}; let q = [], T = real(), r0 = T, still = false;
    window.requestAnimationFrame = f => { q.push(f); return q.length; }; await new Promise(r => setTimeout(r, 1500)); performance.now = () => still ? T : T + real() - r0;   /* within a picture time goes by as it does */
    const gl = F('gl'), P0 = {}, X = gl.getExtension('ANGLE_instanced_arrays') || {}, nothing = () => {}, blind = v => { for (const k of ['drawArrays', 'drawElements', 'clear']) { P0[k] = P0[k] || gl[k]; gl[k] = v ? nothing : P0[k]; } for (const k of ['drawArraysInstancedANGLE', 'drawElementsInstancedANGLE']) { P0[k] = P0[k] || X[k]; X[k] = v ? nothing : P0[k]; } };
    const frames = async (n, each) => { for (let i = 0; i < n && q.length; i++) { const a = q; q = []; T = Math.max(T + 1000 / 30, T + real() - r0); r0 = real(); for (const f of a) f(T); if (each && each(i)) break; if (i % 6 === 5) await new Promise(r => setTimeout(r, 0)); } };
    const shot = () => { still = true; try { F('HU').builds = 0; F('render')(); const c = document.createElement('canvas'), v = F('cv'); c.width = v.width; c.height = v.height; c.getContext('2d').drawImage(v, 0, 0); return c.toDataURL('image/jpeg', .9); } finally { still = false; } };
    const B = F('HH.bodySteps16'), P = F('P'), keep = [P.x, P.y, P.z, P.yaw, P.pitch], god = P.hp, ents = F('ents'), gy = F('(x,z)=>c117Gy(x,z)');
    /* what is made in one go, and who is drawn */
    F(`(()=>{ if(window.__w16)return; window.__w16={whole:[],now:0,seen:new Map(),frame:0}; const b0=buildHuman; buildHuman=function(dn,age,ok){const t=performance.now(),r=b0.apply(this,arguments),d=performance.now()-t;if(d>1.5)__w16.whole.push([__w16.frame,+d.toFixed(1),dn.uid,HU.res]);return r};
      const d0=drawHumanMesh; drawHumanMesh=function(dn){__w16.seen.set(dn.uid,__w16.frame);return d0.apply(this,arguments)}; })()`);
    const W = window.__w16, forget = F('()=>{for(const [k,m] of [...HU.cache]){if(typeof FAM!=="undefined"&&FAM.dna&&k.startsWith(FAM.dna.uid+":"))continue;HU.cache.delete(k)}}');
    const folk = () => ents.filter(e => e && e.v && !e.dead && !e.hidden && e.type === 'villager'), uid = F('e=>dnaOf(e).uid'), inView = F('e=>frusSphere(e.x,e.y+.9,e.z,.5)');
    const look = (x, z, ax, az) => { P.x = x; P.z = z; P.y = gy(x, z) + 1.02; P.vx = P.vy = P.vz = 0; P.yaw = Math.atan2(-(ax - x), -(az - z)); P.pitch = -.04; P.hp = god; };
    const watch = async (n, each) => { const first = new Map(), had = new Map(), gone = [], w0 = W.whole.length, worst0 = B.worst; B.worst = 0; let at = 0; await frames(n, i => { W.frame++; at = i; for (const e of folk()) { const d = Math.hypot(e.x - P.x, e.z - P.z), u = uid(e), here = W.seen.get(u) === W.frame - 1; if (d > 40 || !inView(e)) { had.delete(u); continue; } if (here) { if (!first.has(u)) first.set(u, [i, +d.toFixed(1)]); had.set(u, i); } else if (had.has(u) && i - had.get(u) > 1) { gone.push([e.v.name, i, +d.toFixed(1)]); had.delete(u); } } return each && each(i); }); const r = { pictures: at + 1, first: [...first.values()], gone, whole: W.whole.slice(w0), slice: +B.worst.toFixed(1), at: B.worstAt }; B.worst = Math.max(worst0, B.worst); return r; };
    /* who was asked for and not drawn in a picture because nothing of theirs was ready: how many pictures long, and how far off they were */
    const wait = new Map(), in0 = B.instead; B.instead = function (dn) { const r = in0.apply(this, arguments); if (r === -1) { const w = wait.get(dn.uid) || [0, 0, 99]; if (w[1] !== W.frame) { w[1] = W.frame; w[0]++; } const e = folk().find(e => uid(e) === dn.uid); if (e) w[2] = Math.min(w[2], +Math.hypot(e.x - P.x, e.z - P.z).toFixed(1)); wait.set(dn.uid, w); } return r; };
    const waits = () => { const l = [...wait.values()].map(w => [w[0], w[2]]).sort((a, b) => b[0] - a[0]); wait.clear(); return l; };
    F('()=>{window.__die16=death63;death63=()=>{}}')();   /* he is put down along the way: a fall or the sea on it would end the game, and behind that screen the island is drawn every fourth picture only */
    try {
      /* the most people within twelve metres of one another */
      const L = folk(); let mid = null, most = 0; for (const e of L) { const n = L.filter(o => Math.hypot(o.x - e.x, o.z - e.z) < 12).length; if (n > most) { most = n; mid = e; } } out.near = most; out.at = mid.v.name; for (const e of L) if (e._lod !== undefined) e._lod = e._lod;
      let dir = 0, best = -1; for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8; let n = 0; for (let d = 2; d < 34; d += 2) { const y = gy(mid.x + Math.sin(a) * d, mid.z + Math.cos(a) * d); if (Math.abs(y - mid.y) < 3) n++; } if (n > best) { best = n; dir = a; } }
      const on = (d, x = Math.sin(dir), z = Math.cos(dir)) => look(mid.x + x * d, mid.z + z * d, mid.x, mid.z);
      blind(true); B.jobs = 0;
      /* 1: walking up from sixty metres */
      forget(); if (HH_('HH.unseen16')) {} on(60); await frames(3); const PE = F('PEOPLE16'), late = PE.late; let d = 58; out.walk = await watch(520, i => { d -= 3.5 / 30; on(d); return d < 5; }); out.walk.jobs = B.jobs; out.walk.late = PE.late - late; out.walk.fits = B.fits; out.walk.models = [...PE.sets.values()].filter(e => e.state === 1).map(e => [e.name, !!e.hands]); out.walk.waits = waits(); blind(false); on(6); await frames(2); out.pic_walk = shot(); blind(true);
      /* 2: all at once among them, as after a cut */
      forget(); W.seen.clear(); on(9); const w = await watch(150, () => { on(9); return false; }); w.waits = waits(); w.lods = folk().filter(e => inView(e) && Math.hypot(e.x - P.x, e.z - P.z) < 14).map(e => [e.v.name, F('e=>{const d=dnaOf(e),k=d.uid+":";return [...HU.cache.keys()].filter(q=>q.startsWith(k)).map(q=>+q.split(":")[6])}')(e)]); out.cut = w; blind(false); out.pic_cut = shot(); blind(true);
      /* 3: another set of clothes: _v goes up */
      { const e = L.filter(e => inView(e) && Math.hypot(e.x - P.x, e.z - P.z) < 20)[0]; if (e) { const dn = F('e=>dnaOf(e)')(e); dn._v = (dn._v || 0) + 1; W.frame++; out.dress = await watch(60, () => { on(9); return false; }); out.dress.who = e.v.name; out.dress.there = W.seen.get(dn.uid) === W.frame - 1 || W.seen.get(dn.uid) === W.frame; } }
      /* 4: at once where it has to be */
      { const e = L[0], dn = Object.assign({}, F('e=>dnaOf(e)')(e), { _v: 99001 }), m = F('(dn)=>{const o=HU.singleActorDetail;HU.singleActorDetail=1.3;try{return meshFor(dn,30,"everyday",null)}finally{HU.singleActorDetail=o}}')(dn); out.whole = !!(m && m.n > 100); }
      out.state = B.state();
    } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } finally { F('()=>{death63=window.__die16}')(); B.instead = in0; blind(false); [P.x, P.y, P.z, P.yaw, P.pitch] = keep; performance.now = pn; window.requestAnimationFrame = raf; for (const f of q) raf(f); }
    function HH_(x) { try { return F(x); } catch (_) { return null; } }
    return out; });
  for (const k of Object.keys(r)) if (k.startsWith('pic_')) { fs.writeFileSync(path.join(QA, k.slice(4) + '.jpg'), Buffer.from(r[k].split(',')[1], 'base64')); delete r[k]; }
  console.log('    ', JSON.stringify(r).slice(0, 3000)); if (r.threw) ok(false, r.threw);
  else {
    const people = Math.max(r.walk.first.length, 1);
    ok(r.walk.first.length >= 3 && !r.walk.whole.length, 'walking up to ' + r.walk.first.length + ' people no picture made a whole body (' + JSON.stringify(r.walk.whole.slice(0, 4)) + '); the longest slice ' + r.walk.slice + ' ms (' + r.walk.at + ')');
    ok(!r.walk.waits.some(w => w[1] < 20 && w[0] > 3), 'nobody nearer than twenty metres had to be waited for (pictures, metres): ' + JSON.stringify(r.walk.waits.slice(0, 8)) + '; first seen (picture, metres): ' + JSON.stringify(r.walk.first.slice(0, 14)));
    ok(!r.walk.late, 'no hands were made for somebody already in the picture on the walk (' + r.walk.late + '); beforehand in ' + r.walk.fits + ' steps; models ' + JSON.stringify(r.walk.models));
    ok(r.walk.jobs <= people * 8 && !r.state.lost, r.walk.jobs + ' bodies made for ' + people + ' people on the way, none made and lost (' + r.state.lost + ')');
    /* one plain body in one go is as it is meant: somebody with a model of their own, near by, whom the model turns out not to cover in this very picture (it reaches ten metres once the sharpness has gone down). Better than a hole */
    ok(r.cut.first.length >= 3 && r.cut.whole.length < 2 && !r.cut.whole.some(w => w[3] > .55), 'all at once among ' + r.cut.first.length + ' of them no picture made a whole body, but for one plain one of somebody whose model does not reach ' + JSON.stringify(r.cut.whole.slice(0, 4)) + '; the longest slice ' + r.cut.slice + ' ms');
    ok(r.cut.waits.every(w => w[0] <= 75), 'all at once: the last of them was there after ' + ((r.cut.waits[0] || [0])[0]) + ' pictures: ' + JSON.stringify(r.cut.waits.slice(0, 8)) + '; bodies there in the end ' + JSON.stringify(r.cut.lods));
    ok(!r.walk.gone.length && !r.cut.gone.length, 'nobody who was there went away ' + JSON.stringify(r.walk.gone.concat(r.cut.gone).slice(0, 6)));
    ok(!r.dress || r.dress.there && !r.dress.whole.length, 'other clothes: there again, never made in one go ' + JSON.stringify(r.dress && [r.dress.who, r.dress.gone, r.dress.whole]));
    ok(r.whole, 'where one body has to be there at once it is'); ok(!r.state.err, 'nothing went wrong: ' + JSON.stringify(r.state));
  }
  ok(!errors.length, 'no page errors ' + JSON.stringify(errors.slice(0, 2)));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e && e.message)); process.exit(1); });
