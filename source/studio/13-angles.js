/* ===================== [ANGLES 16] BEGIN · owner claudeA · HH.photoAngles16 =====================
   Stronger angles on what is already in the picture.

   Jessie, 30 Dec 2026, about a picture the studio had made: "But you see that screenshot you sent me, even from there, you should be able to make the angle more dynamic."

   Three ways, one page:
   1. "Show me angles": the studio walks round whoever the picture is about and takes a small picture from every place a photographer would try. Tap one and the camera glides there. Where somebody could not be seen (a wall, a
      tree, another person in the way) the picture is not shown.
   2. "More like this one": eight small changes of the angle there is now, so that a good one is found by choosing and choosing again.
   3. By hand: round them, higher and lower, leaning, near and wide or far and long, and where in the picture they stand. Whatever is dragged, they keep their size and their place in the picture: only the angle changes.

   What each angle does to a picture is what books on photography and film teach (docs/PHOTO-MODE.md, "Angles"): from below makes somebody tall, from above small and alone, a leaning picture uneasy; a wide lens near by makes what is
   in front large and pulls the eye in, a long one from far off lays the land flat behind them; light from the side shows the form, light from behind the outline; whoever stands off the middle has room to look into.

   The sum: a camera is worked out from which way it looks (az round them, el up or down, in degrees), which points must be in it (a head, a hand, the whole body), how much of the picture they fill and where they stand in it. */
HH.photoAngles16 = (() => {
  'use strict';
  const S = HH.photo16, LN = HH.photoLens16, PL = HH.photoLight16, CM = HH.photoCamera16, D = HH.photoDesk16, M = { err: null, found: [] }; if (!S || !D || D.err || !D.page || !CM) return M;
  const { sin, cos, tan, atan2, asin, min, max, abs, hypot, sqrt, PI, round } = Math, RAD = PI / 180, cl = (v, a, b) => v < a ? a : v > b ? b : v, f2 = v => +v.toFixed(2), f3 = v => +v.toFixed(3), wrap = v => ((v + 180) % 360 + 360) % 360 - 180, bad = (w, e) => { if (!M.err) M.err = w + ': ' + String(e && e.stack || e).slice(0, 300); };
  const B = S.bones, BODY = ['head', 'chest', 'pelvis', 'lHand', 'rHand', 'lFore', 'rFore', 'lShin', 'rShin', 'lFoot', 'rFoot'];

  /* ---------- whom the picture is about ---------- */
  const P = [0, 0, 0], at = (a, n, up) => { const k = B[n] * 16, w = a.W; for (let i = 0; i < 3; i++) P[i] = w[k + 12 + i] + (up ? w[k + 4 + i] * up : 0); return S.toShot([0, 0, 0], P); }, way = (a, n, c, s) => { const k = B[n] * 16 + c * 4, w = a.W; const x = w[k] * s, y = w[k + 1] * s, z = w[k + 2] * s, l = hypot(x, y, z) || 1; return [(S.o.c * x - S.o.s * z) / l, y / l, (S.o.s * x + S.o.c * z) / l]; };
  const there = a => a && !a.p.off && a.W && a.W[15];
  /* whoever is chosen; else whom it was about before, as long as they are in the picture; else who is nearest the middle */
  let mine = null; M.who = fresh => { const p = D.person(), a = p && D.actor(p); if (there(a)) { mine = a.p.id || a.p.who; return a; } const m = mine && !fresh && S.cast.find(q => there(q) && (q.p.id || q.p.who) === mine); if (m) return m; const c = LN.own(S.shot.cam), K = basis(c), t = tan(c.fov * RAD / 2), asp = S.shot.size[0] / S.shot.size[1]; let best = null, bd = 1e9; for (const q of S.cast) { if (!there(q)) continue; const s = seen(K, c.p, at(q, 'chest'), t, asp); const v = s[2] < .1 ? 1e6 : hypot(s[0], s[1]) + s[2] * .06; if (v < bd) { bd = v; best = q; } } mine = best && (best.p.id || best.p.who); return best; };
  /* the points of somebody that must be in the picture */
  const points = (a, set) => set === 'face' ? [at(a, 'head', .23), at(a, 'head', -.02)] : set === 'bust' ? [at(a, 'head', .24), at(a, 'chest'), at(a, 'lArm'), at(a, 'rArm')] : set === 'half' ? [at(a, 'head', .24), at(a, 'pelvis'), at(a, 'lFore'), at(a, 'rFore'), at(a, 'lHand'), at(a, 'rHand')] : [at(a, 'head', .24), ...BODY.slice(1).map(n => at(a, n))];

  /* ---------- the camera, worked out ---------- */
  const basis = c => { const y = (c.yaw || 0) * RAD, p = (c.pitch || 0) * RAD, r = (c.roll || 0) * RAD, f = [-sin(y) * cos(p), sin(p), -cos(y) * cos(p)], x = [cos(y), 0, -sin(y)], u = [x[1] * f[2] - x[2] * f[1], x[2] * f[0] - x[0] * f[2], x[0] * f[1] - x[1] * f[0]], a = cos(r), b = sin(r) * TURN; return { f, r: x.map((v, i) => v * a + u[i] * b), u: u.map((v, i) => v * a - x[i] * b) }; }, TURN = 1;
  /* where a point of the shot comes to stand: -1 to 1 across and up, and how deep it is */
  const seen = (K, p, q, t, asp) => { const x = q[0] - p[0], y = q[1] - p[1], z = q[2] - p[2], w = x * K.f[0] + y * K.f[1] + z * K.f[2], e = max(.02, w); return [(x * K.r[0] + y * K.r[1] + z * K.r[2]) / (e * t * asp), (x * K.u[0] + y * K.u[1] + z * K.u[2]) / (e * t), w]; };
  const box = (c, L, asp) => { const K = basis(c), t = tan(c.fov * RAD / 2); let x0 = 9, x1 = -9, y0 = 9, y1 = -9, deep = 1e9; for (const q of L) { const s = seen(K, c.p, q, t, asp); x0 = min(x0, s[0]); x1 = max(x1, s[0]); y0 = min(y0, s[1]); y1 = max(y1, s[1]); deep = min(deep, s[2]); } return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, w: (x1 - x0) / 2, h: (y1 - y0) / 2, deep }; };
  /* turn the lens until the points stand at (u, v) */
  function aim(c, L, asp, u, v) { for (let i = 0; i < 9; i++) { const b = box(c, L, asp), t = tan(c.fov * RAD / 2), dx = (b.x - u) * t * asp, dy = (b.y - v) * t, r = (c.roll || 0) * RAD * TURN, a = dx * cos(r) - dy * sin(r), e = dx * sin(r) + dy * cos(r); c.pitch = cl(c.pitch + Math.atan(e) / RAD, -89.4, 89.4); c.yaw = wrap(c.yaw - Math.atan(a) / RAD / max(.12, cos(c.pitch * RAD))); if (abs(a) + abs(e) < .0005) break; } return c; }
  /* q: { az, el, roll, fov, pts, fill (share of the picture's height or width, whichever is reached first), u, v, d (a set distance), floor } */
  function solve(q) {
    const L = q.pts, asp = S.shot.size[0] / S.shot.size[1], C = [0, 0, 0]; let lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const p of L) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p[i]); hi[i] = max(hi[i], p[i]); } for (let i = 0; i < 3; i++) C[i] = (lo[i] + hi[i]) / 2; const size = max(.2, hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]));
    const e = q.el * RAD, z = q.az * RAD, n = [sin(z) * cos(e), sin(e), cos(z) * cos(e)], c = { p: [0, 0, 0], yaw: wrap(q.az), pitch: cl(-q.el, -89, 89), roll: q.roll || 0, fov: q.fov }; let d = q.d || size / (2 * tan(q.fov * RAD / 2) * q.fill);
    for (let k = 0; k < 12; k++) { for (let i = 0; i < 3; i++) c.p[i] = C[i] + n[i] * d; const g = (S.shot.place.sea ? max(0, S.ground(c.p[0], c.p[2])) : S.ground(c.p[0], c.p[2])) + (q.floor || .14); if (c.p[1] < g) c.p[1] = g; aim(c, L, asp, q.u || 0, q.v || 0); if (q.d) break; const b = box(c, L, asp), m = max(b.w, b.h) / q.fill; if (b.deep < .12) { d *= 1.3; continue; } if (abs(m - 1) < .01) break; d = cl(d * (1 + (m - 1) * .8), .2, 90); }
    return c;
  }
  M.solve = solve;

  /* ---------- where the light comes from ---------- */
  function light(a) { const h = at(a, 'chest'), s = S.shot; if (s.key && !s.key.off) { const k = s.key; if (k.p) return atan2(k.p[0] - h[0], k.p[2] - h[2]) / RAD; if (k.az != null) return wrap(180 - k.az); } let best = null, bv = .02; for (const l of s.lamps) { if (l.off || l.i === 0) continue; const x = l.p[0] - h[0], y = l.p[1] - h[1], z = l.p[2] - h[2], v = (l.i ?? 1) / max(.5, x * x + y * y + z * z); if (v > bv) { bv = v; best = atan2(x, z) / RAD; } } const q = S.sunAt(); if (best != null && (q.night || q.el < 4)) return best; const o = q.night ? q.moon : q; return o.el > 1 && o.el < 62 ? wrap(180 - o.az) : best; }

  /* ---------- what a photographer would try ---------- */
  const mm = v => CM.fov(v);
  function ideas(a) {
    const c = LN.own(S.shot.cam), head = at(a, 'head'), chest = at(a, 'chest'), hip = at(a, 'pelvis'), up = head[1] - hip[1], len = hypot(head[0] - hip[0], up, head[2] - hip[2]) || 1, lies = up / len < .45, f = way(a, lies ? 'chest' : 'head', 2, -1), L = [];
    let front = lies ? atan2(head[0] - hip[0], head[2] - hip[2]) / RAD + 90 : atan2(f[0], f[2]) / RAD; const now = atan2(c.p[0] - chest[0], c.p[2] - chest[2]) / RAD; if (lies && abs(wrap(now - front)) > 90) front += 180; const side = wrap(now - front) >= 0 ? 1 : -1, all = points(a), bust = points(a, 'bust'), half = points(a, 'half');
    const add = (n, why, q) => { L.push(Object.assign({ n, why }, q, { az: q.free != null ? q.free : front + q.az * side })); };
    if (!lies) {
      add('From below', 'they stand tall', { az: 28, el: -16, fov: mm(24), pts: all, fill: .93, u: -.2 * side });
      add('From the grass', 'the land comes first', { az: 42, el: -6, fov: mm(20), pts: all, fill: .6, u: .3 * side, v: .16, floor: .1 });
      add('Looking down on them', 'small and alone', { az: 34, el: 50, fov: mm(32), pts: all, fill: .74, u: .12 * side });
      add('Leaning', 'something is wrong', { az: 26, el: -7, roll: 13 * side, fov: mm(26), pts: half, fill: .86, u: -.14 * side });
      add('Behind the shoulder', 'what they see', { az: 158, el: 5, fov: mm(28), pts: bust, fill: .66, u: -.5 * side, v: -.18 });
    } else {
      add('Level with them', 'down where they are', { az: 24, el: 4, fov: mm(35), pts: all, fill: .9, floor: .1 });
      add('Along the ground', 'the land comes first', { az: 62, el: 3, fov: mm(20), pts: all, fill: .72, u: .2 * side, floor: .09 });
      add('Looking down on them', 'small and alone', { az: 20, el: 55, fov: mm(32), pts: all, fill: .7, roll: 8 * side });
      add('Leaning', 'something is wrong', { az: 48, el: 16, roll: 15 * side, fov: mm(24), pts: half, fill: .88 });
      add('From the head down', 'the body runs away from us', { free: atan2(head[0] - hip[0], head[2] - hip[2]) / RAD + 14 * side, el: 17, fov: mm(22), pts: all, fill: .84, floor: .12 });
    }
    add('From straight above', 'the body as a shape', { az: lies ? 12 : 150, el: 86, roll: 24, fov: mm(35), pts: all, fill: .74 });
    add('From the side, far off', 'the land lies flat behind them', { az: lies ? 6 : 88, el: 3, fov: mm(135), pts: lies ? all : half, fill: .66, u: lies ? 0 : .26 * side });
    /* the hand that reaches furthest, nearer to us than its owner */
    let hand = null, far = .34; for (const h of ['lHand', 'rHand']) { const p = at(a, h), r = hypot(p[0] - chest[0], p[1] - chest[1], p[2] - chest[2]); if (r > far) { far = r; hand = p; } } if (hand && far > (lies ? .3 : .42)) { const x = hand[0] - head[0], y = hand[1] - head[1], z = hand[2] - head[2]; add('The hand first', 'what it reaches for matters most', { free: atan2(x, z) / RAD + 11 * side, el: cl(asin(y / (hypot(x, y, z) || 1)) / RAD + 14, -20, 52), fov: mm(22), pts: [hand, head], d: hypot(x, y, z) / 2 + .36, u: 0, v: -.08, floor: .08, blur: 0 }); }
    { const l = at(a, 'lFoot'), r = at(a, 'rFoot'), m = [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, (l[2] + r[2]) / 2], x = m[0] - head[0], z = m[2] - head[2]; if (hypot(m[0] - hip[0], m[2] - hip[2]) > .6) add('The feet first', 'the body runs away from us', { free: atan2(x, z) / RAD + 12 * side, el: 14, fov: mm(22), pts: all, fill: .84, floor: .1 }); }
    const la = light(a); if (la != null) { add('Against the light', 'an outline, and the edge of the hair', { free: la + 180 + 16 * side, el: 1, fov: mm(50), pts: half, fill: .8, u: .16 * side }); const s = abs(wrap(la + 82 - front)) < abs(wrap(la - 82 - front)) ? 82 : -82; add('Light from the side', 'it shows every form', { free: la + s, el: 3, fov: mm(60), pts: bust, fill: .8, u: -.12 * side }); }
    /* past somebody else, who stays large and out of focus at the edge */
    let o = null, od = 6; for (const q of S.cast) { if (q === a || !there(q)) continue; const h = at(q, 'head'), v = hypot(h[0] - head[0], h[2] - head[2]); if (v > .45 && v < od) { od = v; o = q; } } if (o) { const h = at(o, 'head'), x = (h[0] - head[0]) / od, z = (h[2] - head[2]) / od; L.push({ n: 'Past ' + D.nameOf(o.p), why: 'the two of them in one picture', set: { p: [h[0] + x * .72 + z * .27 * side, h[1] + .06, h[2] + z * .72 - x * .27 * side], fov: mm(35) }, pts: bust, u: .34 * side, blur: 14 }); }
    add('Small in the land', 'the place is bigger than they are', { az: 146, el: 9, fov: mm(24), pts: all, fill: .2, u: .36 * side, v: -.42 });
    add('The eyes', 'nothing else', { az: 20, el: -2, fov: mm(100), pts: points(a, 'face'), fill: 1.05, u: .12 * side, v: .05, blur: 14 });
    const K = held(a); if (K) { add('The same, nearer and wider', 'depth', { free: K.az, el: K.el, roll: K.roll, fov: min(84, K.fov * 1.75), pts: K.pts, fill: K.fill, u: K.u, v: K.v }); add('The same, further and longer', 'calm', { free: K.az, el: K.el, roll: K.roll, fov: max(5, K.fov * .5), pts: K.pts, fill: K.fill, u: K.u, v: K.v }); }
    return L;
  }
  /* small changes of the angle there is now */
  function like(a) { const K = held(a); if (!K) return []; const mk = (n, o) => Object.assign({ n, why: '', free: K.az, az: K.az, el: K.el, roll: K.roll, fov: K.fov, pts: K.pts, fill: K.fill, u: K.u, v: K.v }, o), g = K.grow || (K.grow = 1); return [mk('Round to the right', { az: K.az + 26 * g }), mk('Round to the left', { az: K.az - 26 * g }), mk('Lower', { el: max(-40, K.el - 15 * g) }), mk('Higher', { el: min(84, K.el + 17 * g) }), mk('Leaning left', { roll: K.roll - 10 * g }), mk('Leaning right', { roll: K.roll + 10 * g }), mk('Nearer and wider', { fov: min(88, K.fov * 1.5) }), mk('Further and longer', { fov: max(4, K.fov * .6) }), mk('Lower, and leaning', { el: max(-40, K.el - 12), roll: K.roll + 8, fov: min(88, K.fov * 1.25) }), mk('To the edge', { u: K.u > 0 ? -.45 : .45 })]; }

  /* ---------- the angle there is now, in the same words ---------- */
  let H = null, HS = '';
  function held(a) { a = a || M.who(); if (!a) return null; const c = LN.own(S.shot.cam), key = a.i + JSON.stringify([c.p, c.yaw, c.pitch, c.roll, c.fov]); if (H && HS === key) return H; const asp = S.shot.size[0] / S.shot.size[1], t = tan(c.fov * RAD / 2), K = basis(c); let pts = null; for (const s of ['all', 'half', 'bust', 'face']) { const L = points(a, s), b = box(c, L, asp); if (b.deep > .1 && b.w < 1.12 && b.h < 1.12) { pts = L; break; } } if (!pts) pts = points(a, 'face');
    const b = box(c, pts, asp), C = [0, 0, 0]; let lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p[i]); hi[i] = max(hi[i], p[i]); } for (let i = 0; i < 3; i++) C[i] = c.p[i] - (lo[i] + hi[i]) / 2; const l = hypot(...C) || 1; void t; void K;
    H = { a, pts, az: atan2(C[0], C[2]) / RAD, el: asin(C[1] / l) / RAD, roll: c.roll || 0, fov: c.fov, fill: max(b.w, b.h, .02), u: cl(b.x, -.95, .95), v: cl(b.y, -.95, .95), d: l }; HS = key; return H; }
  const put = (q, a) => { let c; if (q.set) { c = Object.assign({ yaw: 0, pitch: 0, roll: 0 }, q.set, { p: q.set.p.slice() }); const h = q.pts[0]; c.yaw = atan2(c.p[0] - h[0], c.p[2] - h[2]) / RAD; c.pitch = atan2(h[1] - c.p[1], hypot(c.p[0] - h[0], c.p[2] - h[2])) / RAD; aim(c, q.pts, S.shot.size[0] / S.shot.size[1], q.u || 0, q.v || 0); } else c = solve(q); const s = S.shot.cam, o = { view: 'set', p: c.p.map(f3), yaw: f3(c.yaw), pitch: f3(c.pitch), roll: f2(c.roll), fov: f2(c.fov), focusOn: { who: a.i, bone: 'head' } }; for (const k of ['comp', 'mode', 'iso', 'sh', 'wb', 'tint', 'nd', 'pol', 'veil', 'flare', 'bend', 'ca', 'blades', 'oval', 'tilt', 'f']) if (s[k] != null) o[k] = s[k]; if (q.blur != null) { delete o.f; o.blur = q.blur; } else if (o.f == null) o.blur = s.blur || 0; o.focus = f3(max(.1, hypot(...at(a, 'head').map((v, i) => v - c.p[i])))); return o; };
  /* one of the four pulls: they keep their size and their place */
  function pull(k, v) { const c = D.own(), K = held(); if (!K) return; const q = Object.assign({ free: 0 }, K, { [k]: v, d: 0 }), o = put(q, K.a); for (const n of ['p', 'yaw', 'pitch', 'roll', 'fov', 'focus']) c[n] = o[n]; const at0 = Object.assign({}, K, { [k]: v }); HS = K.a.i + JSON.stringify([c.p, c.yaw, c.pitch, c.roll, c.fov]); H = at0; }

  /* ---------- looking round ---------- */
  let run = 0; const wait = ms => new Promise(r => setTimeout(r, ms));
  /* Is whoever it is about in sight? Where each of their points should be seen, how far off is what is seen there? Nearer than they are by more than a hand: something stands in the way (their own clothes and hair do not) */
  function clear(a, q, c) { const asp = S.shot.size[0] / S.shot.size[1], b = box(c, q.pts, asp), k = S.fitK || 1, ca = cv.width / max(1, cv.height), sx = asp / ca / k, sy = 1 / k, N = 26, r = max(.05, max(b.w * sx, b.h * sy / ca) * .56), u = PL.look((b.x * sx + 1) / 2, (1 - b.y * sy) / 2, r, { n: N, flat: true }); if (!u) return 1; const K = basis(c), t = tan(c.fov * RAD / 2), E = S.toWorld([0, 0, 0], c.p) || [S.wx(c.p[0], c.p[2]), S.o.y + c.p[1], S.wz(c.p[0], c.p[2])]; let n = 0, ok = 0, face = 1;
    for (const p of q.pts) { const s = seen(K, c.p, p, t, asp); if (abs(s[0]) > 1 || abs(s[1]) > 1) continue; n++; const i = Math.floor(((s[0] - b.x) * sx / (r * 2) + 1) / 2 * N), j = Math.floor(((s[1] - b.y) * sy / (r * 2 * ca) + 1) / 2 * N), g = i >= 0 && i < N && j >= 0 && j < N ? u.at(i, j) : null, far = hypot(p[0] - c.p[0], p[1] - c.p[1], p[2] - c.p[2]), hit = !g || hypot(g.w[0] - E[0], g.w[1] - E[1], g.w[2] - E[2]) > far - .34; if (hit) ok++; else if (p === q.pts[0]) face = 0; } return n ? ok / n * (face ? 1 : .6) : 0; }
  M.clear = clear;
  /* every idea, taken small. say(entry) for each one that shows somebody */
  M.search = async (list, a, say) => { const me = ++run, cam = S.shot.cam, fit = S.fit, fitK = S.fitK, asp = S.shot.size[0] / S.shot.size[1], root = D.root(), cover = document.createElement('canvas'); M.found = []; M.searching = true; cover.width = cv.width; cover.height = cv.height; cover.className = 'cover'; try { render(); cover.getContext('2d').drawImage(cv, 0, 0); if (root) root.prepend(cover);
      for (const q of list) { await wait(0); if (me !== run || !D.on) break; let o = null, c = null, v = 0; try { o = put(q, a); if (![...o.p, o.yaw, o.pitch, o.fov, o.focus].every(isFinite)) throw Error('no such place'); S.shot.cam = o; S.fit = s => max(1, asp / s); S.fitK = 1; HU.builds = 0; render(); const w = 272, h = round(w / asp), k = max(1, asp / (cv.width / cv.height)), sh = cv.height / k, sw = sh * asp; c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(cv, (cv.width - sw) / 2, (cv.height - sh) / 2, sw, sh, 0, 0, w, h); v = clear(a, q, o); } catch (e) { bad('search ' + q.n, e); } finally { S.shot.cam = cam; S.fit = fit; S.fitK = fitK; } const e = { n: q.n, why: q.why, cam: o, pic: c, sight: f2(v) }; M.last = e; if (c && v > .55 && me === run) { M.found.push(e); if (say) say(e); } }
    } finally { S.shot.cam = cam; S.fit = fit; S.fitK = fitK; if (me === run) M.searching = false; await wait(60); cover.remove(); } return M.found; };
  M.ideas = ideas; M.like = like; M.held = held; M.pull = pull; M.stop = () => { run++; M.searching = false; }; S.closing.push(() => { M.stop(); M.found = []; H = null; });

  /* ---------- the page ---------- */
  const ui = D.ui, { el, sync } = ui; let title = '';
  const tile = e => { const b = el('button', 'tile', e.pic, el('span', '', e.n), e.why ? el('small', '', e.why) : '', { type: 'button' }); b.onclick = () => { D.mark('angle'); D.flyTo(e.cam, .8); D.done(); }; return b; };
  const start = async kind => { const a = M.who(); if (!a) return D.say('There is nobody in this picture. Add somebody first.'); title = kind === 'like' ? 'More like this one' : 'Angles on ' + D.nameOf(a.p); const top = () => { const g = D.root() && D.root().querySelector('.tiles'); if (g) g.previousSibling.scrollIntoView({ block: 'start' }); }, sr = M.search(kind === 'like' ? like(a) : ideas(a), a, e => { const h = D.root() && D.root().querySelector('.tiles'); if (h) h.append(tile(e)); }); D.redraw(); top(); await sr; if (D.on && D.tab === 'angles') { D.redraw(); if (!M.found.length) D.say('From everywhere else something stands in the way.'); } };
  D.page('angles', 'Angles', b => {
    let a = M.who(); if (a && !M.searching) { const c = LN.own(S.shot.cam), q = box(c, points(a, 'bust'), S.shot.size[0] / S.shot.size[1]); if (q.deep < .1 || abs(q.x) > 1.05 || abs(q.y) > 1.05) a = M.who(true); } if (!a) { const soon = S.shot.people.some(q => !q.off); b.append(ui.note(soon ? 'One moment: they are still coming into the picture.' : 'Angles are found round somebody. Add a person first.')); if (soon) setTimeout(() => { if (D.on && D.tab === 'angles') D.redraw(); }, 350); return; }
    const P2 = S.cast.filter(there); if (P2.length > 1) b.append(ui.pick(P2.slice(0, 12).map(q => [q.i, D.nameOf(q.p)]), () => (M.who() || a).i, i => { D.select('people', S.cast[i].p, { stay: true }); }, { quiet: true }));
    b.append(ui.row(ui.btn('Show me angles', () => start('ideas'), 'go'), ui.btn('More like this one', () => start('like'))));
    if (M.searching || M.found.length) { b.append(ui.head(title, M.searching ? 'looking round…' : 'tap one'), el('div', 'tiles', ...M.found.map(tile))); }
    const deg = v => round(v) + '°', s = (t, k, o) => ui.slide(t, Object.assign({ step: 1, get: () => { const K = held(); return K ? K[k] : 0; }, set: v => pull(k, v) }, o));
    b.append(ui.head('By hand', 'they keep their size and place'), s('Round them', 'az', { min: -180, max: 180, def: 0, say: v => abs(v) < 2 ? 'their front' : abs(v) > 178 ? 'their back' : deg(v), get: () => wrap((held() ? held().az : 0) - from()), set: v => pull('az', v + from()) }), s('From below or above', 'el', { min: -45, max: 88, def: 0, say: v => abs(v) < 2 ? 'level' : v > 0 ? deg(v) + ' above' : deg(-v) + ' below' }), s('Leaning', 'roll', { min: -45, max: 45, def: 0, say: deg }), ui.slide('Near and wide, far and long', { min: 12, max: 300, log: true, say: v => round(v) + ' mm', get: () => CM.mm(S.seen().fov), set: v => pull('fov', f2(CM.fov(v))) }), ui.slide('How large they are', { min: .05, max: 1.6, log: true, say: v => round(v * 100) + ' %', get: () => held() ? held().fill : .5, set: v => pull('fill', v) }));
    /* the picture in small, with the lines a third of the way in: drag them where they should stand */
    const asp = S.shot.size[0] / S.shot.size[1], W = 552, h = round(min(W / asp, 520)), w = round(h * asp), c = el('canvas', 'dial', { width: w, height: h, style: 'width:' + w / 2 + 'px;max-width:100%' }), x = c.getContext('2d'), paint = () => { const K = held(); x.fillStyle = '#1f2022'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(243,234,216,.28)'; x.lineWidth = 2; x.beginPath(); for (const t of [1 / 3, 2 / 3]) { x.moveTo(w * t, 0); x.lineTo(w * t, h); x.moveTo(0, h * t); x.lineTo(w, h * t); } x.stroke(); if (!K) return; const X = (K.u + 1) / 2 * w, Y = (1 - K.v) / 2 * h, r = cl(K.fill * h / 2, 16, h * .8); x.strokeStyle = '#e2a53a'; x.lineWidth = 3; x.beginPath(); x.ellipse(X, Y, r * .42, r, -K.roll * RAD, 0, 7); x.stroke(); x.fillStyle = '#e2a53a'; x.beginPath(); x.arc(X, Y, 11, 0, 7); x.fill(); };
    const go = e => { const r = c.getBoundingClientRect(), u = cl((e.clientX - r.left) / r.width * 2 - 1, -.9, .9), v = cl(1 - (e.clientY - r.top) / r.height * 2, -.9, .9), n = q => abs(abs(q) - 1 / 3) < .045 ? Math.sign(q) / 3 : abs(q) < .04 ? 0 : q; pull('u', n(u)); pull('v', n(v)); D.touch(); paint(); }; c.onpointerdown = e => { D.mark('stand'); c.setPointerCapture(e.pointerId); go(e); }; c.onpointermove = e => { if (c.hasPointerCapture(e.pointerId)) go(e); }; c.onpointerup = () => { D.done(); D.sync(); }; sync(paint); b.append(ui.head('Where they stand', 'drag'), c);
  });
  /* round them is said from where they face */
  function from() { const a = M.who(); if (!a) return 0; const f = way(a, 'chest', 2, -1); return atan2(f[0], f[2]) / RAD; }
  return M;
})();
/* ===================== [ANGLES 16] END ===================== */
