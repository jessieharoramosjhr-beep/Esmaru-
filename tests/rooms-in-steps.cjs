/* The rooms of the round houses are made a little in every picture while you come nearer (055zzzzzzh, ROOM16), on the virtual Xbox controller in the open world. Work sheet 58, docs/PERFORMANCE.md.
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly". A house without its room used to be made in one go as soon as you were within ten metres: 0.1 to 0.4 s in one picture on this computer.
     1. walking up to a house whose room is not there yet, no picture is held up for long, and the room is there before you reach the door;
     2. until then the door it had before stands in its place, and from then on the wooden one: never none, never two;
     3. the nearest house comes first, and what was begun for another is not thrown away;
     4. somebody who stands in the door all at once finds the room there (a scene that begins at home);
     5. from behind, where the door is out of sight, nothing of the room is drawn, and the picture is the same, point for point;
     6. from beyond thirteen metres only its shell, the hearth and the pots at the far wall are drawn, beyond twenty the shell alone, and through the door you don't see the difference;
     7. no page errors.
   Run: node tests/rooms-in-steps.cjs   Pictures: qa/rooms-in-steps/ */
process.env.START_ONLY = '1'; process.env.PAD = process.env.PAD || '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), QA = path.join(__dirname, '../qa/rooms-in-steps'); fs.mkdirSync(QA, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 1200000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  const J = async s => { const r = await page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, 'JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break; await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later)/.test(b.textContent.trim())); if (b) b.click(); }).catch(() => {}); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  const r = await page.evaluate(async () => {
    const F = x => __fix111.ev(x), real = performance.now.bind(performance), pn = performance.now, raf = window.requestAnimationFrame, out = {}; let q = [], T = real(), r0 = T, still = false;
    window.requestAnimationFrame = f => { q.push(f); return q.length; }; await new Promise(r => setTimeout(r, 1500)); performance.now = () => still ? T : T + real() - r0;   /* within a picture time goes by as it does */
    const gl = F('gl'), P0 = {}, X = gl.getExtension('ANGLE_instanced_arrays') || {}, nothing = () => {}, blind = v => { for (const k of ['drawArrays', 'drawElements', 'clear']) { P0[k] = P0[k] || gl[k]; gl[k] = v ? nothing : P0[k]; } for (const k of ['drawArraysInstancedANGLE', 'drawElementsInstancedANGLE']) { P0[k] = P0[k] || X[k]; X[k] = v ? nothing : P0[k]; } };
    const frames = async (n, each) => { for (let i = 0; i < n && q.length; i++) { const a = q; q = []; T = Math.max(T + 1000 / 30, T + real() - r0); r0 = real(); for (const f of a) f(T); if (each && each(i)) break; if (i % 6 === 5) await new Promise(r => setTimeout(r, 0)); } };
    const R = F('ROOM16'), L = F('VALE63.structures.filter(h=>h&&h.style82&&ROOM16.takes(h))'), MID = F('MID81') + .5, P = F('P'), ground = F('(x,z)=>c117Gy(x,z)'), doorOf = F('h=>props.find(p=>p.tid==="door"&&islStructure81(p)===h)'), keep = [P.x, P.y, P.z, P.yaw, P.pitch], god = P.hp;
    const at = (h, x, z, yaw, pitch = -.03) => { P.x = h.x + MID + x; P.z = h.z + MID + z; P.y = Math.max(h.y + 1.02, ground(P.x, P.z) + .02); P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.pitch = pitch; P.hp = god; };
    const shot = () => { still = true; try { F('HU').builds = 0; F('render')(); const c = document.createElement('canvas'), v = F('cv'); c.width = v.width; c.height = v.height; c.getContext('2d').drawImage(v, 0, 0); return c; } finally { still = false; } };
    const px = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, differ = (a, b, by) => { const x = px(a), y = px(b); let n = 0, most = 0; for (let i = 0; i < x.length; i += 4) { const d = Math.max(Math.abs(x[i] - y[i]), Math.abs(x[i + 1] - y[i + 1]), Math.abs(x[i + 2] - y[i + 2])); if (d > by) n++; if (d > most) most = d; } return { n, of: x.length / 4, most }; },
      /* the island goes on moving a little from one picture to the next, even with the clock standing still (smoke, light, the hand). So a point counts only if it is the same in three pictures of the one kind, taken before and after the picture of the other kind */
      steady = (a, a2, a3, b, by) => { const x = px(a), y = px(a2), z = px(a3), w = px(b); let n = 0, most = 0, still = 0; for (let i = 0; i < x.length; i += 4) { let m = 0, d = 0; for (let k = 0; k < 3; k++) { m = Math.max(m, Math.abs(x[i + k] - y[i + k]), Math.abs(x[i + k] - z[i + k])); d = Math.max(d, Math.abs(x[i + k] - w[i + k])); } if (m > 1) continue; still++; if (d > by) n++; if (d > most) most = d; } return { n, still, of: x.length / 4, most }; },
      beside = (a, b) => { const c = document.createElement('canvas'), g = c.getContext('2d'), w = a.width, h = a.height, sw = w * .16, sh = h * .3, sx = w * .42, sy = h * .4; c.width = sw * 9; c.height = sh * 3; g.imageSmoothingEnabled = false; g.drawImage(a, sx, sy, sw, sh, 0, 0, sw * 3, sh * 3); g.drawImage(b, sx, sy, sw, sh, sw * 3, 0, sw * 3, sh * 3); g.drawImage(a, sx, sy, sw, sh, sw * 6, 0, sw * 3, sh * 3); g.globalCompositeOperation = 'difference'; g.drawImage(b, sx, sy, sw, sh, sw * 6, 0, sw * 3, sh * 3); return c; };
    try {
      out.houses = L.length; const h = L.find(h => { const p = doorOf(h); return !!p; }) || L[0];
      /* one whole picture first: what the game paints once for later (clay, sticks, rushes) comes out empty while nothing is drawn, and the room stood there with black walls */
      at(h, 0, 8, 0); await frames(3); if (!R.tex) R.bake(); shot(); out.tex = !!R.tex; blind(true);
      /* in one go, as it was */
      { const once = []; for (let i = 0; i < 3; i++) { const t = real(), it = R.build(h); let d; do d = it.next(); while (!d.done); once.push(real() - t); out.points = d.value.n; out.shell = d.value.shell; } out.once = +Math.min(...once).toFixed(0); }
      /* walking up to it from 28 metres, at a walk */
      R.M.clear(); R.most = 0; let ready = null, own = [], most = 0, begun = 0; let z = 28.4; at(h, 0, z, 0); await frames(1);
      await frames(420, i => { z -= 3.5 / 30; at(h, 0, z, 0); const m = R.M.get(h), p = doorOf(h); if (p) { const o = p._own16 | 0, parts = p.t.parts.length; if (i > 1) own.push([m && m.ok ? 1 : 0, o, parts ? 1 : 0]); } begun++; if (m && m.ok && ready === null) ready = z; return z < 5.4; });
      out.walk = { pictures: begun, ready, most: +R.most.toFixed(1), rooms: [...R.M.values()].filter(m => m.ok).length }; out.none = own.filter(o => !o[1] && !o[2]).length; out.two = own.filter(o => o[1] && o[2]).length; out.before = own.filter(o => !o[0] && o[2]).length; out.err = R.err;
      /* another is nearer for a while: what was begun waits, and goes on */
      { R.M.clear(); const g = L.filter(x => x !== h).sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0]; let its = 0; const b0 = R.build; at(h, 0, 9, 0); await frames(6); const half = !(R.M.get(h) || {}).ok; at(g, 0, 7, 0); let n1 = 0; await frames(400, () => { n1++; return (R.M.get(g) || {}).ok; }); const first = (R.M.get(g) || {}).ok && !(Math.hypot(g.x - h.x, g.z - h.z) > 20 && (R.M.get(h) || {}).ok); at(h, 0, 9, 0); let n2 = 0; await frames(400, () => { n2++; return (R.M.get(h) || {}).ok; }); out.turns = { half, first: !!first, n1, n2, apart: +Math.hypot(g.x - h.x, g.z - h.z).toFixed(1) }; }
      /* all at once at home */
      R.M.clear(); at(h, .4, -2.4, Math.PI); await frames(1); out.home = !!(R.M.get(h) || {}).ok;
      /* from behind, and from the front far off: pictures */
      blind(false); const hide = R.all; out.behind = []; for (const [x, zz] of [[0, -9], [7, -7], [-8, -3], [9, 0]]) { at(h, x, zz, Math.atan2(x, zz), .02); await frames(2); const m = R.M.get(h); R.all = false; m.drew = 0; const a = shot(), d0 = m.drew; const a2 = shot(); R.all = true; m.drew = 0; const b = shot(), d1 = m.drew; R.all = false; const a3 = shot(), a4 = shot(), e = steady(a, a2, a3, b, 1), own = steady(a, a2, a3, a4, 1); out.behind.push({ at: [x, zz], drew: d0, all: d1, other: e.n, own: own.n, still: +(e.still / e.of).toFixed(3), most: e.most, twice: differ(a, a2, 1).n }); if (x === 7) out.pic_behind = a.toDataURL('image/jpeg', .9); }
      out.far = []; for (const d of [26, 18, 13.6]) { at(h, 0, d, 0, .0); await frames(2); const m = R.M.get(h), s = m.shell, md = m.mid, a = shot(), n0 = m.drew, a2 = shot(); m.shell = m.mid = m.n; const b = shot(); m.shell = s; m.mid = md; const a3 = shot(), a4 = shot(), e = steady(a, a2, a3, b, 12), own = steady(a, a2, a3, a4, 12); out.far.push({ d, more: e.n, own: own.n, share: +((e.n - own.n) / e.of * 100).toFixed(4), most: e.most, drew: n0, of: m.n }); if (d === 13.6) { out.pic_front = a.toDataURL('image/jpeg', .9); out.pic_shell = beside(a, b).toDataURL('image/jpeg', .92); } }
      at(h, -.6, 6.6, 0); await frames(2); out.pic_door = shot().toDataURL('image/jpeg', .9);
    } catch (e) { out.threw = String(e && e.stack || e).slice(0, 400); } finally { blind(false); R.all = false; [P.x, P.y, P.z, P.yaw, P.pitch] = keep; performance.now = pn; window.requestAnimationFrame = raf; for (const f of q) raf(f); }
    return out; });
  for (const k of Object.keys(r)) if (k.startsWith('pic_')) { fs.writeFileSync(path.join(QA, k.slice(4) + '.jpg'), Buffer.from(r[k].split(',')[1], 'base64')); delete r[k]; }
  console.log('    ', JSON.stringify(r)); if (r.threw) { ok(false, r.threw); }
  else {
    ok(r.houses >= 3 && !r.err, r.houses + ' round houses with rooms of their own');
    ok(r.walk.most < Math.max(30, r.once * .5), 'walking up to a house, the longest a picture waits for a room is ' + r.walk.most + ' ms (' + r.once + ' ms and more when it was made in one go)');
    ok(r.walk.ready > 6, 'the room is there ' + (r.walk.ready === null ? 'never' : (r.walk.ready - 4.4).toFixed(1) + ' m before the door'));
    ok(r.none === 0 && r.two === 0 && r.before > 3, 'there is one door all the time: the old one for ' + r.before + ' pictures, then the wooden one (none ' + r.none + ', two ' + r.two + ')');
    ok(r.turns.half && r.turns.first && r.turns.n2 < r.turns.n1 * 1.5, 'the nearest comes first, and what was begun goes on: ' + JSON.stringify(r.turns));
    ok(r.home, 'standing in the room all at once, it is there in the first picture');
    /* own: how many of those points were another in a further picture of the very same kind (smoke and light go on a little) */
    ok(r.behind.every(b => b.drew === 0 && b.other <= b.own * 3 + 40 && b.still > .7) && r.behind.some(b => b.all > 0), 'from behind nothing of it is drawn and the picture is the same, point for point ' + JSON.stringify(r.behind));
    ok(r.tex && r.far.every(f => f.share < .02 && f.drew > 0 && f.drew < f.of), 'from far off you do not see what is left out: ' + JSON.stringify(r.far));
  }
  ok(!errors.length, 'no page errors ' + JSON.stringify(errors.slice(0, 2)));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e && e.message)); process.exit(1); });
