/* Hands, what they hold, the sleeve and the people round her stand in the same light (ONELIGHT16, 055zzzzzzzj; work sheet 26, "for some reason, the hands are like black").
   Played as Mateo on the virtual Xbox pad: he walks up to a round house with the stick and in through its door, stands along its wall and behind it, in the open, in a cave, among people in a room, by day and
   by night. Old and new light are compared at the same place (HH.oneLight16.on). Checks: along the walk the light on the hand never falls to nothing and never jumps; all round the wall it is daylight; in the
   open it is what it was; the sleeve and the people get the light of the place they stand in; by night the hand is not blue. Pictures: qa/one-light/ (left the old light, right the new).
   Run: node tests/one-light.cjs */
process.env.START_ONLY = '1'; process.env.PAD = '1'; process.argv[2] = 'First Light';
const fs = require('fs'), path = require('path'), QA = path.join(__dirname, '..', 'qa', 'one-light'); fs.mkdirSync(QA, { recursive: true });
const T = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, Number(process.env.MAX_MS || 1200000));
require('./wild-arrivals.cjs').then(async ({ page, browser, server, errors }) => {
  let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; }, wait = ms => page.waitForTimeout(ms);
  const J = async s => { const r = await page.evaluate(x => { try { return window.__fix111.ev(x); } catch (e) { return 'ERR ' + e.message; } }, 'JSON.stringify(' + s + ')'); try { return JSON.parse(r); } catch (_) { return r; } };
  for (let i = 0; i < 25; i++) { if (await J('running&&!inMenu&&!paused&&!CINE84.on&&!CINE69.scene') === true && i > 2) break; await page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.getClientRects().length && /^(Return to the island|Resume|Close|Go on|Continue|Carry on|Later)/.test(b.textContent.trim())); if (b) b.click(); }).catch(() => {}); await page.evaluate(() => window.__padPress(0, 120)).catch(() => {}); await wait(3000); }
  const r = await page.evaluate(async () => {
    const F = x => __fix111.ev(x), real = performance.now.bind(performance), pn = performance.now, raf = window.requestAnimationFrame, out = { pics: {} }; let q = [], T = real(), r0 = T, still = false;
    window.requestAnimationFrame = f => { q.push(f); return q.length; }; await new Promise(r => setTimeout(r, 1500)); performance.now = () => still ? T : T + real() - r0;
    /* only the pictures that are looked at are painted: without a graphics chip each takes a second or more, and six hundred of them on the way to the house took twenty minutes */
    const gl = F('gl'), P0 = {}, X = gl.getExtension('ANGLE_instanced_arrays') || {}, nothing = () => {}, blind = v => { for (const k of ['drawArrays', 'drawElements', 'clear']) { P0[k] = P0[k] || gl[k]; gl[k] = v ? nothing : P0[k]; } for (const k of ['drawArraysInstancedANGLE', 'drawElementsInstancedANGLE']) { P0[k] = P0[k] || X[k]; X[k] = v ? nothing : P0[k]; } };
    const frames = async (n, each) => { for (let i = 0; i < n && q.length; i++) { const a = q; q = []; T = Math.max(T + 1000 / 30, T + real() - r0); r0 = real(); for (const f of a) f(T); if (each && each(i)) break; if (i % 6 === 5) await new Promise(r => setTimeout(r, 0)); } };
    const O = F('HH.oneLight16'), HD = F('HAND1214'), P = F('P'), MID = F('MID81') + .5, ground = F('(x,z)=>c117Gy(x,z)'), old = F('(x,y,z)=>sunFrac(Math.floor(x),Math.floor(y+1.6),Math.floor(z))'), hs = F('VALE63.structures.filter(h=>h&&h.style82&&ROOM16.takes(h))'), h = hs.find(h => F('h=>props.some(p=>p.tid==="door"&&islStructure81(p)===h)')(h)) || hs[0], cx = h.x + MID, cz = h.z + MID;
    const keep = [P.x, P.y, P.z, P.yaw, P.pitch, F('tod')], god = P.hp, lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, hand = () => { const l = HD.light; return l ? lum(l.sky) + lum(l.sunC) * .5 : -1; }, r2 = v => +v.toFixed(3);
    const at = (x, y, z, yaw = 0, pitch = -.12) => { P.x = x; P.y = y + .02; P.z = z; P.vx = P.vy = P.vz = 0; P.yaw = yaw; P.pitch = pitch; P.hp = god; };
    const shot = () => { still = true; blind(false); try { for (let i = 0; i < 2; i++) { F('HU').builds = 0; F('render')(); }   /* twice: what one picture leaves for the next (shadows, the mirror) was not painted before */
      const c = document.createElement('canvas'), v = F('cv'); c.width = v.width >> 1; c.height = v.height >> 1; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c; } finally { still = false; blind(true); } };
    const px = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, mean = (c, mask) => { const d = px(c); let s = 0, n = 0; for (let i = 0; i < mask.length; i++) if (mask[i]) { s += d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; n++; } return n ? s / n : 0; };
    const diff = (a, b, by) => { const x = px(a), y = px(b), m = new Uint8Array(x.length / 4); for (let i = 0; i < m.length; i++) m[i] = Math.max(Math.abs(x[i * 4] - y[i * 4]), Math.abs(x[i * 4 + 1] - y[i * 4 + 1]), Math.abs(x[i * 4 + 2] - y[i * 4 + 2])) > by ? 1 : 0; return m; };
    const pair = (a, b) => { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = a.width * 2; c.height = a.height; g.drawImage(a, 0, 0); g.drawImage(b, a.width, 0); return c.toDataURL('image/jpeg', .9); };
    /* old and new at one place: the light on the hand, and how bright hand, pole and sleeve are in the picture (their points: where it differs from the same picture without them) */
    const both = async (name, x, y, z, yaw, o = {}) => { const res = { name }, V = o.people || [], put = () => { at(x, y, z, yaw, o.pitch); V.forEach((e, i) => { const s = i ? 1.05 : -.45, d = 1.6; e.x = x - Math.sin(yaw) * d + Math.cos(yaw) * s; e.z = z - Math.cos(yaw) * d - Math.sin(yaw) * s; e.y = y; e.vx = e.vy = e.vz = 0; e.yaw = yaw + Math.PI; e.st = 'idle'; }); }, C = {};
      for (const on of [false, true]) { O.on = on; for (let k = 0; k < (on ? 12 : 34); k++) { put(); await frames(1); } put(); C[on] = shot(); res[on ? 'neu' : 'old'] = { hand: r2(hand()), blue: r2(HD.light.sky[2] / Math.max(1e-6, HD.light.sky[0])) }; }
      const vm = F('S').viewmodel; F('S').viewmodel = false; const bare = shot(); F('S').viewmodel = vm; const m = diff(C.true, bare, 6); res.points = m.reduce((a, b) => a + b, 0); res.old.seen = r2(mean(C.false, m)); res.neu.seen = r2(mean(C.true, m));
      if (V.length) { const was = V.map(e => e.hidden), pv = V.map(e => e.x); V.forEach(e => { e.x += 300; }); const no = shot(); V.forEach((e, i) => { e.x = pv[i]; }); const m2 = diff(C.true, no, 10); const vp = F('mVP'), W2 = no.width, H2 = no.height, box = V.map((e, i) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const dy of [.05, 1.75]) { const X = e.x, Y = e.y + dy, Z = e.z, w = vp[3] * X + vp[7] * Y + vp[11] * Z + vp[15], sx = ((vp[0] * X + vp[4] * Y + vp[8] * Z + vp[12]) / w * .5 + .5) * W2, sy = (.5 - (vp[1] * X + vp[5] * Y + vp[9] * Z + vp[13]) / w * .5) * H2, r = .3 * Math.hypot(vp[0], vp[4], vp[8]) / w * .5 * W2; if (w < .2) continue; x0 = Math.min(x0, sx - r); x1 = Math.max(x1, sx + r); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy); } return [x0, x1, y0, y1]; });
        for (let i = 0; i < m2.length; i++) { const x = i % W2, y = i / W2 | 0; if (m[i] || !box.some(b => x >= b[0] && x <= b[1] && y >= b[2] && y <= b[3])) m2[i] = 0; }   /* only where they stand: the fire and its smoke move from picture to picture */
        res.people = { points: m2.reduce((a, b) => a + b, 0), old: r2(mean(C.false, m2)), neu: r2(mean(C.true, m2)) }; }
      const w = O.own(); Object.assign(res, { f: r2(w.f), k: r2(w.k), was: old(x, y, z) }); out.pics[name] = pair(C.false, C.true); return res; };
    blind(true); try {
      F('tod=.25'); const fy = h.y + 1, open = { x: cx, z: cz + 12 };
      /* 1. with the stick up to the house and in */
      at(open.x, Math.max(fy, ground(open.x, open.z)), open.z, 0); await frames(40); const inOpen = hand(); let last = inOpen, sky = O.own().f, sunny = 0, jump = 0, low = 9, lowAt = 0, n = 0, oldZero = 0, oldJump = 0, oL = 1, stuck = 0, pz = P.z; const track = [];
      window.__padAxis(1, -1); await frames(600, i => { const v = hand(), q = old(P.x, P.y, P.z), z = P.z - cz; P.yaw += (0 - P.yaw) * .3; P.x += (cx - P.x) * .08; if (i) { const own = O.own().f; if (Math.abs(own - sky) > jump) jump = Math.abs(own - sky); if (Math.abs(v - last) > sunny) sunny = Math.abs(v - last); sky = own; if (Math.abs(q - oL) > oldJump) oldJump = Math.abs(q - oL); } last = v; oL = q; n++; if (q === 0) oldZero++; if (z > 4 && v < low) { low = v; lowAt = z; } if (i % 10 === 0) track.push([r2(z), r2(v), q, r2(O.own().f)]); stuck = Math.abs(P.z - pz) < .002 ? stuck + 1 : 0; pz = P.z; return z < 1.6 || stuck > 45; });
      window.__padAxis(1, 0); await frames(4); out.walk = { pictures: n, open: r2(inOpen), jump: r2(jump), sunny: r2(sunny / inOpen), low: r2(low / inOpen), lowAt: r2(lowAt), end: r2(P.z - cz), oldZero, oldJump, track };
      /* 2. all round the wall, on the ground */
      { let zero = 0, lo = 9, hi = 0, m = 0; for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, x = cx + Math.sin(a) * 5, z = cz + Math.cos(a) * 5, q = O.at(x, fy, z); m++; if (old(x, fy, z) === 0) zero++; lo = Math.min(lo, q.f); hi = Math.max(hi, q.f); } out.ring = { places: m, wereBlack: zero, lo: r2(lo), hi: r2(hi) }; }
      const V = F('ents').filter(e => e.type === 'villager' && e.v && (e.v.age ?? 30) > 17 && !e.dead && !e.down).slice(0, 2);
      out.back = await both('behind-the-house', cx, fy, cz - 5.05, 1.57); out.door = await both('in-the-door', cx + .1, fy, cz + 4.1, 0); out.open = await both('in-the-open', open.x, Math.max(fy, ground(open.x, open.z)), open.z, 3.14);
      out.room = await both('people-in-a-room', cx + 1.8, fy, cz - 1.2, 2.2, { people: V, pitch: -.3 });
      /* what the sleeve and the people are lit by, beside the hand */
      { const W = F('WEAR16'), d = W.draw, own = F('OWNSLEEVE16'); let L0 = null; W.draw = function (e, p, L, opt) { if (L && L.sc && L.sunF != null && L.lvl != null) L0 = { f: L.sunF, lvl: L.lvl }; else if (L && !Object.keys(L).length) L0 = { none: 1 }; return d.apply(this, arguments); }; at(cx, fy, cz - 5.05, 1.57); await frames(8); W.draw = d; out.sleeve = L0; out.handF = r2(O.own().f + (1 - O.own().f) * HD.vis); }
      /* 3. a cave: somewhere with stone overhead all round */
      { const w = F('world'), B = F('B'), IDX = F('IDX'), SX = F('SX'), SZ = F('SZ'), top = F('topOpq'), op = (x, y, z) => { const b = w[IDX(x, y, z)]; return b && B[b].opq; }, all = F('VALE63.structures'); let best = null; for (let z = 6; z < SZ - 6 && !best; z += 3) for (let x = 6; x < SX - 6; x += 3) { const t = top[x + z * SX]; if (t < 12 || all.some(h => Math.hypot(h.x + MID - x, h.z + MID - z) < 12)) continue; for (let y = 8; y < t - 5; y++) if (op(x, y, z) && !op(x, y + 1, z) && !op(x, y + 2, z) && !op(x, y + 3, z)) { let free = 0; for (let k = 1; k < 5; k++) if (!op(x, y + 2, z - k)) free++; if (free > 3 && !blightAt(x, y + 1, z)) best = [x + .5, y + 1, z + .5]; break; } if (best) break; } function blightAt(x, y, z) { return F('blight')[IDX(x, y, z)] > 0; } out.caveAt = best; if (best) out.cave = await both('in-a-cave', ...best, 0); }
      /* 4. night */
      F('tod=.72'); out.night = await both('by-night', open.x, Math.max(fy, ground(open.x, open.z)), open.z, 0);
      out.err = O.err;
    } catch (e) { out.threw = String(e && e.stack || e).slice(0, 500); } finally { blind(false); O.on = true; [P.x, P.y, P.z, P.yaw, P.pitch] = keep; F('t=>{tod=t}')(keep[5]); performance.now = pn; window.requestAnimationFrame = raf; for (const f of q) raf(f); }
    return out; });
  for (const k of Object.keys(r.pics)) fs.writeFileSync(path.join(QA, k + '.jpg'), Buffer.from(r.pics[k].split(',')[1], 'base64')); delete r.pics;
  console.log('    ', JSON.stringify(r)); if (r.threw) ok(false, r.threw);
  else {
    ok(!r.err, 'no fault in the light itself ' + (r.err || ''));
    ok(r.walk.end < 4.5, 'he walks up to the house and in through its door with the stick (' + r.walk.pictures + ' pictures, ends ' + r.walk.end + ' m from its middle)');
    ok(r.walk.low > .55, 'up to the sill the light on his hand never falls under ' + Math.round(r.walk.low * 100) + ' of a hundred of what it is in the open (before: nothing at all in ' + r.walk.oldZero + ' pictures)');
    ok(r.walk.jump < .16, 'the light of the sky never jumps: ' + Math.round(r.walk.jump * 1000) / 10 + ' of a hundred at the most from one picture to the next, a fifth of a metre (before: ' + Math.round(r.walk.oldJump * 100) + ')');
    ok(r.walk.sunny < .45, 'out of the sun into the shade of the roof it goes over some pictures, not at one: ' + Math.round(r.walk.sunny * 1000) / 10 + ' of a hundred at the most');
    ok(r.ring.lo > .6 && r.ring.wereBlack > 10, 'all round the wall there is daylight: ' + r.ring.lo + ' to ' + r.ring.hi + ' (before: none at ' + r.ring.wereBlack + ' of ' + r.ring.places + ' places)');
    ok(r.back.neu.seen > r.back.old.seen * 1.6 && r.back.old.seen < r.open.neu.seen * .7 && r.back.neu.seen > r.open.neu.seen * .7, 'behind the house hand, pole and sleeve are as bright as they should be: ' + JSON.stringify([r.back.old.seen, r.back.neu.seen]) + ', in the open ' + r.open.neu.seen);
    ok(Math.abs(r.open.neu.hand / r.open.old.hand - 1) < .35 && Math.abs(r.open.f - 1) < .03, 'in the open nothing is another: ' + JSON.stringify([r.open.old, r.open.neu]));
    ok(r.room.people && r.room.people.neu > r.room.people.old * 1.15, 'people in a room are lit by it and no black shapes: ' + JSON.stringify(r.room.people));
    ok(r.sleeve && Math.abs(r.sleeve.f - r.handF) < .12, 'the sleeve has the light of the hand: ' + JSON.stringify([r.sleeve, r.handF]));
    if (r.cave) ok(r.cave.neu.seen < r.open.neu.seen * .6 && r.cave.f < .3, 'in a cave hand and sleeve are dark, but not black: ' + JSON.stringify(r.cave)); else console.log('     no cave found on this island');
    ok(r.night.neu.blue < 1.5 && r.night.neu.blue < r.night.old.blue * .85, 'by night the hand is not blue: ' + r.night.neu.blue + ' (before ' + r.night.old.blue + ')');
  }
  ok(!errors.length, 'no page errors ' + JSON.stringify(errors.slice(0, 2)));
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); clearTimeout(T); await browser.close(); server.close(); process.exit(fails ? 1 : 0);
}).catch(e => { console.log('FAIL ' + (e && e.message)); process.exit(1); });
