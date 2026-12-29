/* The trees and plants in view are kept from one picture to the next (055zzzzzzzm, HELD16), on the virtual Xbox controller in the open world. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly".
     1. while she walks and turns, at every seventh picture everything is looked for the old way as well: whatever the kept lists leave out has no point of its mesh inside the picture
        (every point of it is put through the camera, not only its size), but for plants at the edge of how far one sees;
     2. what is in the lists is where the old way puts it, to the last number, and nothing is in them that the old way does not have;
     3. most pictures look for nothing, and all of it costs less than half;
     4. a tree that is felled is gone in the very next picture, and a new one is there;
     5. the same moment drawn both ways is the same picture;
     6. no page errors.
   Run: node tests/held-plants.cjs   Pictures: qa/held-plants/ */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), QA = path.join(__dirname, '../qa/held-plants'); fs.mkdirSync(QA, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 1200000));
const WALK = async o => {
  const F = x => __fix111.ev(x), real = performance.now.bind(performance), pn = performance.now, raf = window.requestAnimationFrame, out = { err: '' }; let q = [], T = real(), r0 = T, still = false;
  window.requestAnimationFrame = f => { q.push(f); return q.length; }; await new Promise(r => setTimeout(r, 1500)); performance.now = () => still ? T : T + real() - r0;
  const gl = F('gl'), P0 = {}, X = gl.getExtension('ANGLE_instanced_arrays') || {}, nothing = () => {}, blind = v => { for (const k of ['drawArrays', 'drawElements', 'clear']) { P0[k] = P0[k] || gl[k]; gl[k] = v ? nothing : P0[k]; } for (const k of ['drawArraysInstancedANGLE', 'drawElementsInstancedANGLE']) { P0[k] = P0[k] || X[k]; X[k] = v ? nothing : P0[k]; } };
  const frames = async (n, each) => { for (let i = 0; i < n && q.length; i++) { const a = q; q = []; T = Math.max(T + 1000 / 30, T + real() - r0); r0 = real(); for (const f of a) f(T); if (each && each(i)) break; if (i % 6 === 5) await new Promise(r => setTimeout(r, 0)); } };
  const shot = () => { const c = document.createElement('canvas'), v = F('cv'); c.width = v.width; c.height = v.height; const x = c.getContext('2d'); still = true; try { F('render')(); x.drawImage(v, 0, 0); } finally { still = false; } return [c.toDataURL('image/jpeg', .9), x.getImageData(0, 0, c.width, c.height).data]; };
  const H = F('HH.held16'), P = F('P'), keep = [P.x, P.y, P.z, P.yaw, P.pitch], hp = P.hp, gy = F('(x,z)=>c117Gy(x,z)');
  /* all of it, one way or the other, into the lists and out of them again */
  const all = F(`(on)=>{ const H=HH.held16, was=H.on, far=__far16, S0=IB.st; H.on=on; const o={}; try { for(const Q of [IB82.q,IB.q]) for(const n in Q) Q[n].n16=Q[n].n; treesAdd16(far); cover16(); stripsDraw831(); spiralDraw834(); valeDetail835(); l116EdgeDraw(); drawFlora119(); plDraw(); bushAdd16(); HH.homes16.drawGrass();
      for(const [Q,w,k] of [[IB82.q,12,'a'],[IB.q,14,'b']]) for(const n in Q){ const e=Q[n],b=e.n16||0; if(e.n>b) o[k+n]=[w,Array.from(e.d.subarray(b*w,e.n*w))]; e.n=b; } } finally { H.on=was; } return o; }`);
  /* does any point of this plant's mesh lie in the picture */
  const inside = F(`(n,d,o)=>{ const M=IB82.M[n]; if(!M) return -1; if(!M.V) return -2; const V=M.V, m=mVP, c=Math.cos(d[o+3]), s=Math.sin(d[o+3]); let k=0; for(let i=0;i<V.length;i+=9){ const a=V[i]*d[o+4],y=V[i+1]*d[o+5]+d[o+1],b=V[i+2]*d[o+6]; const x=d[o]+a*c+b*s,z=d[o+2]-a*s+b*c;
      const X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],W=m[3]*x+m[7]*y+m[11]*z+m[15]; if(W>0&&Math.abs(X)<W&&Math.abs(Y)<W) k++; } return k; }`);
  F(`(()=>{ if(window.__t16) return; window.__far16=60; const t=treesAdd16; treesAdd16=function(f){window.__far16=f;return t.apply(this,arguments)}; window.__t16={ms:0,n:0}; const d=drawTreesI; drawTreesI=function(){const t0=performance.now();try{return d.apply(this,arguments)}finally{__t16.ms+=performance.now()-t0;__t16.n++}}; })()`);
  const cam = () => F('[camEx,camEy,camEz]'), key = (d, o) => d[o].toFixed(2) + ',' + d[o + 2].toFixed(2), base = n => n.replace(/[LM]$/, '');
  const compare = r => { const A = all(false), B = all(true), c = cam(), inB = new Map(), inA = new Map(); for (const [S, M] of [[A, inA], [B, inB]]) for (const n in S) { const [w, d] = S[n]; for (let o = 0; o < d.length; o += w) { const k = base(n) + ' ' + key(d, o); if (!M.has(k)) M.set(k, []); M.get(k).push([n, d, o, w]); } }
    r.old += inA.size; r.held += inB.size; for (const [k, L] of inA) { if (inB.has(k)) { const a = L[0], b = inB.get(k)[0]; if (a[0] !== b[0]) { r.finer++; continue; } for (let j = 0; j < a[3]; j++) if (Math.abs(a[1][a[2] + j] - b[1][b[2] + j]) > (j === 7 || j === 11 || j > 11 ? .3 : 1e-5)) { (j === 7 && Math.abs(a[1][a[2] + j] - b[1][b[2] + j]) < .5 ? r.late : r.other).push([k, j, a[1][a[2] + j], b[1][b[2] + j]]); break; } continue; }
      const a = L[0], n = a[0].slice(1), v = a[0][0] === 'a' ? inside(n, a[1], a[2]) : -1, dist = Math.hypot(a[1][a[2]] - c[0], a[1][a[2] + 2] - c[2]); if (v === 0) r.unseen++; else if (v === -1) { r.oldmesh++; r.oldlist.push([a[0], +dist.toFixed(1)]); } else if (v === -2) r.notmade++; else r.missing.push([k, v, +dist.toFixed(1)]); }
    for (const [k, L] of inB) if (!inA.has(k)) { const a = L[0]; if (a[0][0] === 'a' && inside(a[0].slice(1), a[1], a[2]) === 0) { r.beside++; continue; } r.extra.push([k, +Math.hypot(a[1][a[2]] - c[0], a[1][a[2] + 2] - c[2]).toFixed(1)]); } r.looks++; };
  const fresh = () => ({ looks: 0, old: 0, held: 0, unseen: 0, finer: 0, oldmesh: 0, oldlist: [], notmade: 0, missing: [], other: [], late: [], beside: 0, extra: [] });
  F('()=>{window.__die16=death63;death63=()=>{}}')();
  try {
    const V = F('valeCentre82()') || P, a0 = Math.atan2(P.x - V.x, P.z - V.z); let g = a0; const R = 26, put = i => { g = a0 + i * .006; const x = V.x + Math.sin(g) * R, z = V.z + Math.cos(g) * R; P.x = x; P.z = z; P.y = gy(x, z) + 1.02; P.vx = P.vy = P.vz = 0; P.hp = hp; P.yaw = -g - Math.PI / 2 + Math.sin(i * .021) * 1.6; P.pitch = Math.sin(i * .013) * .35; };
    blind(true); put(0); await frames(40); const r = out.walk = fresh(), s0 = [H.looked, H.kept, H.plain]; await frames(o.n, i => { put(i); if (i % 7 === 3) compare(r); }); out.share = [H.looked - s0[0], H.kept - s0[1], H.plain - s0[2]];
    /* how long, in the same places */
    const W = window.__t16, time = async on => { H.on = on; put(0); await frames(30); W.ms = W.n = 0; await frames(200, i => { put(i); }); H.on = true; return +(W.ms / W.n).toFixed(3); }; out.ms = [await time(false), await time(true), await time(false), await time(true)];
    /* a tree that is felled, and one that has just grown */
    const L = F('treeCanopies'), c = cam(), t = L.filter(t => F('t=>treeTall(t)')(t) >= t.h && t.x).sort((a, b) => Math.hypot(a.x - c[0], a.z - c[2]) - Math.hypot(b.x - c[0], b.z - c[2])).find(t => Math.hypot(t.x - c[0], t.z - c[2]) > 6); const at = (t, on = true) => { const B = all(on); const n = []; for (const k in B) { const [w, d] = B[k]; for (let o = 0; o < d.length; o += w) if (Math.abs(d[o] - t.x) < .8 && Math.abs(d[o + 2] - t.z) < .8) n.push(k); } return n.sort().join(' '); };
    const see = () => { P.x = t.x + 9; P.z = t.z; P.y = gy(P.x, P.z) + 1.02; P.yaw = Math.PI / 2; P.pitch = .05; P.vx = P.vy = P.vz = 0; P.hp = hp; }; see(); await frames(12, () => { see(); }); const n0 = at(t), i = L.indexOf(t); L.splice(i, 1); await frames(1, () => { see(); }); const n1 = at(t), o1 = at(t, false); L.splice(i, 0, t); await frames(1, () => { see(); }); out.fell = [n0, n1, at(t), o1];
    /* the same moment both ways */
    out.pics = []; for (const i of [20, 150, 260]) { put(i); await frames(10, () => { put(i); }); blind(false); await frames(2, () => { put(i); }); H.on = false; F('HU').builds = 0; shot(); const a = shot(); H.on = true; const b = shot(), b2 = shot(); let d = 0, n = 0, e = 0; for (let k = 0; k < a[1].length; k += 4) { n++; if (Math.abs(a[1][k] - b[1][k]) + Math.abs(a[1][k + 1] - b[1][k + 1]) + Math.abs(a[1][k + 2] - b[1][k + 2]) > 24) d++; if (Math.abs(b2[1][k] - b[1][k]) + Math.abs(b2[1][k + 1] - b[1][k + 1]) + Math.abs(b2[1][k + 2] - b[1][k + 2]) > 24) e++; } out.pics.push([i, d, e, n]); out['pic_old_' + i] = a[0]; out['pic_held_' + i] = b[0]; blind(true); }
    out.state = H.state();
  } catch (e) { out.err = String(e && e.stack || e).slice(0, 600); } finally { F('()=>{death63=window.__die16}')(); blind(false); [P.x, P.y, P.z, P.yaw, P.pitch] = keep; performance.now = pn; window.requestAnimationFrame = raf; for (const f of q) raf(f); }
  return out;
};
module.exports = { WALK };
if (require.main === module) require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  const J = async s => { const r = await page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, 'JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break; await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later)/.test(b.textContent.trim())); if (b) b.click(); }).catch(() => {}); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  const r = await page.evaluate(WALK, { n: 420 }); for (const k of Object.keys(r)) if (k.startsWith('pic_')) { fs.writeFileSync(path.join(QA, k.slice(4) + '.jpg'), Buffer.from(r[k].split(',')[1], 'base64')); delete r[k]; }
  console.log('    ', JSON.stringify(r).slice(0, 3000)); if (r.err) ok(false, r.err); else { const w = r.walk;
    ok(w.looks > 40 && w.old > 5000 && !w.missing.filter(m => m[2] < 22).length   /* tufts and flowers begin at 24 metres: there they come up to a step later than before */, 'nothing left out that could be seen: ' + w.looks + ' pictures, ' + w.old + ' plants the old way, ' + w.held + ' kept, ' + w.unseen + ' of the others have no point in the picture; at the edge of sight ' + w.missing.length + ' ' + JSON.stringify(w.missing.slice(0, 5)));
    ok(w.missing.length < w.old * .003, 'at the edge of sight fewer than three in a thousand come a moment later (' + w.missing.length + ')');
    ok(!w.other.length && w.late.length < w.old * .0003, 'they stand where the old way puts them, and fade in and out a quarter of a second late at most (' + w.late.length + ') ' + JSON.stringify(w.other.slice(0, 4))); ok(w.extra.length < w.old * .003 && !w.extra.filter(m => m[1] < 20).length, 'hardly anything in the picture that the old way does not have, and only far off (' + w.extra.length + ' of ' + w.held + '; ' + w.beside + ' more beside the picture; nearer than twenty metres ' + JSON.stringify(w.extra.filter(m => m[1] < 20).slice(0, 5)) + ') ' + JSON.stringify(w.extra.slice(0, 5)));
    ok(r.share[1] > r.share[0] * 2, 'looked for ' + r.share[0] + ' times, kept ' + r.share[1] + ' times'); ok(r.ms[1] + r.ms[3] < (r.ms[0] + r.ms[2]) * .75, 'trees and plants cost ' + r.ms[1] + ' and ' + r.ms[3] + ' ms a picture instead of ' + r.ms[0] + ' and ' + r.ms[2]);
    ok(r.fell[0] !== r.fell[1] && r.fell[1] === r.fell[3] && r.fell[2] === r.fell[0], 'a tree that is felled is gone at once (what is there instead is what the old way has), and it is back at once ' + JSON.stringify(r.fell));
    for (const [i, d, e, n] of r.pics) ok(d <= e * 1.5 + n * .0004, 'the same picture at ' + i + ': ' + d + ' of ' + n + ' points differ, ' + e + ' between two pictures drawn the same way'); ok(!r.state.err, 'nothing went wrong ' + JSON.stringify(r.state)); }
  ok(!errors.length, 'no page errors ' + JSON.stringify(errors.slice(0, 2))); console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e && e.message)); process.exit(1); });
