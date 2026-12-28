/* ===================== [HER KNOT 16] BEGIN · owner claudeA · HH.herKnot16 =====================
   The Last Line, F01: "Signs, no marker" (Jessie, 25 Dec 2026). One of Lisuna's own knots, on a rock above the beach where Aulinai lies. Nothing points at it and nobody says it is there;
   a player who walks past it without stopping has missed nothing they would know of.
     the rock  24 to 44 m from her, on the side of the houses, on ground a person can stand on and, when there is such a place, out of sight of the body. The same place every time.
     the cord  a loop of tying cord as thick as a finger, for sheaves: ochre against black stone, one end over the edge and moving in the wind, which is what catches the eye.
     stopping  walk up to it (not at a run) or press A beside it: she goes down to it, picks it up, holds it near her face with both hands and turns the knot over: "My knot."
               (Jessie's recording lisuna_last_01). Then it goes into her belt and she looks down to where the beach is. A ends it sooner. The rock stays; the cord is gone from it.
   Cause and effect: story.strandKnot in her days' own story. [G] the cord came off Aulinai on her way down; nobody says so.
   Research: docs/CINEMATIC-EMOTION.md (an object found before the body); what the cord is made of follows docs/CLOTHING.md.
   Uses: LAST THINGS 16 for the stone, LIFT 16 for the two hands, LAST VOICE 16 for the words. Performance: the place is looked for once; two props drawn within 45 m; nothing made per frame but their matrices. */
HH.herKnot16 = (() => {
  const L = HH.lastLine16, T16 = HH.lastThings16; if (!L || !L.tick || !T16) return null; const TAU = 6.28318, H = (a, b, c) => c117H(a, b, c);
  const K = { on: true, err: null, ph: '', t: 0, low: 0, x: 0, y: 0, z: 0, top: 0, yaw: 0, ok: false, id: 0, found: 0 }, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const bad = (e, w) => { K.err = w + ' ' + String(e && e.stack || e).slice(0, 300); };

  /* ---------- the cord: two strands twisted, along a line of points ---------- */
  const OCH = i => { const k = .70 + .34 * H(i, 3, 5) + (i % 2 ? .12 : 0); return [.54 * k, .345 * k, .135 * k]; };
  function cord(d, n, at, r, seed) { for (let s = 0; s < 2; s++) { let p = null; for (let i = 0; i <= n; i++) { const u = i / n, c = at(u), a = u * n * .42 + s * Math.PI, q = [c[0] + Math.cos(a) * r * .52, c[1] + Math.sin(a) * r * .52, c[2] + Math.sin(a + .8) * r * .52]; if (p) mbCyl(d, p, q, r * .66, r * .66, 6, OCH(i + s * 7 + (seed || 0)), i === 1 || i === n, (seed || 0) + i); p = q; } }
    for (let i = 0; i < n * .8; i++) { const c = at(H(i, 1, seed || 1)), a = H(i, 2, 4) * TAU, l = r * (1.3 + 1.6 * H(i, 3, 4)); mbCyl(d, c, [c[0] + Math.cos(a) * l, c[1] + Math.abs(Math.sin(a)) * l, c[2] + Math.sin(a * 1.7) * l], .00045, .0002, 3, OCH(i)); } }   /* fibres standing off it: it has been used */
  /* the knot: two turns and a tuck, drawn tight, the way she does it */
  function knot(d, x, y, z, R, r) { cord(d, 46, u => { const a = u * TAU * 2; return [x + Math.cos(a) * R, y + (u - .5) * R * 1.7, z + Math.sin(a) * R * .82]; }, r * .92, 60); cord(d, 14, u => [x + (u - .5) * R * 2.3, y + (u - .5) * R * 1.6 + R * .3, z + R * .92 * Math.sin(u * Math.PI)], r * .92, 90); }
  const RR = .0044;
  /* on the rock: a loop lying where it caught, following the top of the stone; the knot at the near side */
  const drop = (x, z) => -.55 * (x * x + z * z);
  C117_BUILD.herKnotLies16 = d => { cord(d, 96, u => { const a = u * TAU + 1.2, r = .088 + .016 * Math.sin(a * 2 + .6) + .007 * Math.sin(a * 5), x = Math.cos(a) * r * 1.18, z = Math.sin(a) * r * .86; return [x, RR + drop(x, z) + .004 * Math.sin(a * 3), z]; }, RR, 1); knot(d, .045, .009 + drop(.045, .08), .082, .0088, RR); cord(d, 18, u => [.045 - .085 * u - .02 * u * u, RR + drop(.045 - .1 * u, .09 + .03 * u), .092 + .034 * Math.sin(u * 2.4)], RR, 30); };
  /* the end that hangs over the edge, about its own top, so that the wind can move it */
  C117_BUILD.herKnotEnd16 = d => { cord(d, 22, u => [.010 * Math.sin(u * 5), -.135 * u, .018 * Math.sin(u * 2.6)], RR, 40); for (let i = 0; i < 16; i++) { const a = H(i, 4, 6) * TAU; mbCyl(d, [0 + .010 * Math.sin(5), -.133, .018 * Math.sin(2.6)], [.010 * Math.sin(5) + Math.cos(a) * .008, -.158 - .012 * H(i, 5, 6), .018 * Math.sin(2.6) + Math.sin(a) * .008], .0008, .0003, 3, OCH(i)); } };
  /* from her hand: the loop long under its own weight, the knot at the top between two fingers, two ends */
  C117_BUILD.herKnotHeld16 = d => { cord(d, 96, u => { const a = u * TAU, w = .036 * Math.pow(Math.abs(Math.sin(a / 2)), .8) * (a < Math.PI ? 1 : 1.12); return [(a < Math.PI ? 1 : -1) * w * Math.sin(Math.min(1, Math.abs(Math.sin(a / 2))) * 1.5), -.105 + .105 * Math.cos(a) - .012, .010 * Math.sin(a * 2)]; }, RR, 1); knot(d, 0, -.012, .004, .0092, RR); cord(d, 12, u => [.012 + .034 * u, -.010 - .040 * u * u, .010 + .006 * u], RR, 30); cord(d, 14, u => [-.012 - .026 * u, -.012 - .058 * u * u, .010 - .004 * u], RR, 50); };

  const TOP = .43;
  /* ---------- where: up from the beach, toward the houses ---------- */
  /* n: how many spots to look at in this call (the game asks for a few a frame, SIGNS DOWN 16); without it, all of them */
  const C = { i: 0, best: 1e9 };
  function place(q, many) {
    const B = L.lies(q.site); if (K.id !== B.k) { K.id = B.k; K.ok = K.done = false; C.i = 0; C.best = 1e9; } if (K.done) return K.ok; const a0 = Math.atan2(q.home.x - B.x, q.home.z - B.z); let best = C.best;
    for (let n = many || 999; n > 0 && C.i < 319; n--, C.i++) { const r = 24 + ((C.i / 29) | 0) * 2, k = C.i % 29 - 14; C.best = best;
      const a = a0 + k * .13, x = B.x + Math.sin(a) * r, z = B.z + Math.cos(a) * r, fx = Math.floor(x), fz = Math.floor(z); if (fx < 3 || fz < 3 || fx >= SX - 3 || fz >= SZ - 3) continue; const y = c117Gy(x, z); let c = Math.abs(r - 31) * .22 + Math.abs(k) * .42; if (c >= best || y < SEA + .9 || y > SEA + 14 || waterAt(x, y + .1, z) || Math.abs(y - terrainHeights[fx + fz * SX] - 1) > .85) continue;
      let slope = 0, walk = 0; for (let i = 0; i < 8; i++) { const X = Math.sin(i * .7854), Z = Math.cos(i * .7854); slope = Math.max(slope, Math.abs(c117Gy(x + X * .55, z + Z * .55) - y)); const h = c117Gy(x + X * 1.3, z + Z * 1.3); if (Math.abs(h - y) < .6 && standOK(Math.floor(x + X * 1.3), groundY(Math.floor(x + X * 1.3), Math.floor(z + Z * 1.3)) + 1, Math.floor(z + Z * 1.3))) walk++; }
      if (slope > .5 || walk < 6) continue; c += slope * 9; let near = false; for (const t of treeCanopies) if (!t.felled && !t._fell && Math.hypot(t.x - x, t.z - z) < 1.7) { near = true; break; } if (near || c >= best) continue; for (const p of props) if (p.t && Math.hypot(p.cx - x, p.cz - z) < 1.6) { near = true; break; } if (near) continue; if (typeof lisunaLensRoom === 'function') { const m = lisunaLensRoom(x, y + .7, z); if (m < 1.6) continue; c += Math.max(0, 3 - m) * .5; if (c >= best) continue;
        /* and ways to it that nothing grows across: it has to be seen from some steps off, and walked up to */ let ways = 0; for (let i = 0; i < 12; i++) { const X = Math.sin(i * .5236), Z = Math.cos(i * .5236); let p = y, ok = 1; for (let u = 1; u <= 4 && ok; u++) { const h = c117Gy(x + X * u, z + Z * u); if (h < SEA + .5 || Math.abs(h - p) > .7 || u > 1 && lisunaLensRoom(x + X * u, h + 1.4, z + Z * u) < .35) ok = 0; p = h; } ways += ok; } if (ways < 4) continue; c += (12 - ways) * .35; } if (get(fx, groundY(fx, fz), fz) === GRASS) c += 4; if (c >= best) continue;   /* nothing growing over it, and bare ground sooner than long grass */
      if (L.sees(x, y + 1.5, z, B)) c += 3; if (c >= best) continue; best = c; K.x = x; K.y = y; K.z = z; K.yaw = a + Math.PI / 2; K.down = Math.atan2(-(B.x - x), -(B.z - z));
    }
    C.best = best; if (C.i < 319) return false; K.done = true; K.ok = best < 1e9; K.top = K.y + TOP; return K.ok;
  }

  /* ---------- drawn: the rock for as long as she can come here, the cord until she has it ---------- */
  const SC = 2.9, SIT = .040, R = { x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, hand: 0, two: 0 };
  function draw(q) {
    if (!K.on || !(q.site || q.lies) || !q.home) return; if (!K.ok && !(q.site && place(q, 4))) return; if (Math.hypot(P.x - K.x, P.z - K.z) > 45) return;
    T16.stone(0, K.x, K.y + SIT * SC, K.z, K.yaw, SC); T16.stone(1, K.x + Math.cos(K.yaw) * .74, K.y + .02, K.z - Math.sin(K.yaw) * .74, K.yaw + 1.9, 1.35);
    const has = q.story.strandKnot || K.held; if (!has) { const s = Math.sin(K.yaw), c = Math.cos(K.yaw), t = clock.t, ex = -.135, ez = .125; c117Put('herKnotLies16', c117TRS(K.x, K.top, K.z, K.yaw, .05, .04)); c117Put('herKnotEnd16', c117TRS(K.x + c * ex + s * ez, K.top - .022, K.z - s * ex + c * ez, K.yaw, -.34 + .10 * Math.sin(t * 2.3) + .05 * Math.sin(t * 5.1), .12 * Math.sin(t * 1.7 + 1))); }
    if (K.held && K.ph) c117Put('herKnotHeld16', c117TRS(R.x, R.y - .035, R.z, P.yaw + R.turn, 0, .05 * Math.sin(clock.t * 2.1)));
    if (K.ph) { const k = Math.max(K.low, .03); for (let i = 0; i < C117.cast.length; i++) { const a = C117.cast[i]; if (!a.eyes16) continue; a.pose = 'lastMe16'; a.k = k; a.mvf = a.spd = 0; a.x += Math.sin(P.yaw) * .30 * k; a.z += Math.cos(P.yaw) * .30 * k; break; } }
  }
  const clock = { t: 0 };

  /* ---------- she stops ---------- */
  const look = (yaw, pitch, k) => { P.yaw += wrap(yaw - P.yaw) * k; P.pitch += (pitch - P.pitch) * k; };
  function step(dt, leg, b, held, q) {
    clock.t += dt; const story = q.story; if (!K.ph) {
      if (!K.on || !q.site || story.strand || story.strandKnot || !K.ok) return; const dx = K.x - P.x, dz = K.z - P.z, d = Math.hypot(dx, dz); K.d = d; if (d > 2.5 || Math.abs(P.y - K.y) > 1.3) return;
      const front = (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / (d || 1), v = Math.hypot(P.vx, P.vz), press = !!b[0] || held.has('KeyE'); if (front < .2 || !(press && d < 2.4 || d < 1.75 && v < 3.3)) return;
      K.ph = 'down'; K.t = 0; K.lyT = 0; K.yaw0 = Math.atan2(-dx, -dz); K.x0 = P.x; K.z0 = P.z; K.a = true; K.said = false; L.hold = true; bareIt(true); const s = d > .92 ? (d - .92) / d : 0; K.x1 = P.x + dx * s; K.z1 = P.z + dz * s; try { L.voice().warm('near'); } catch (_) {}
    }
    K.t += dt; leg.freeze = true; P.vx = P.vz = 0; const t = K.t, press = !!b[0] || held.has('Enter') || held.has('KeyE'), A = press && !K.a; K.a = press; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), sx = Math.cos(P.yaw), sz = -Math.sin(P.yaw), eye = K.lyT > 0 ? K.ly : P.y + 1.5 - .60 * K.low;   /* where her eyes really are: her own body stands lower on a slope than a plain height says */
    if (K.ph === 'down') { const k = ss(t / .8); P.x = K.x0 + (K.x1 - K.x0) * k; P.z = K.z0 + (K.z1 - K.z0) * k; P.y = groundY(Math.floor(P.x), Math.floor(P.z)) + 1.02; K.low = .80 * ss((t - .1) / .9); look(K.yaw0, -.78, 1 - Math.exp(-dt * 5)); const u = ss((t - .45) / .75); mid(K.x, K.top + .02, K.z, fx, fz, sx, sz, eye, u); R.hand = u; if (t > 1.35) { K.ph = 'holds'; K.t = 0; K.held = true; try { effect112('stepSand', { level: .12, cooldown: 0 }); } catch (_) {} } return; }
    if (K.ph === 'holds') {
      const u = ss(t / 1.1); K.low = .80 - .28 * u; look(K.yaw0, -.78 + .40 * u, 1 - Math.exp(-dt * 4)); const w = ss((t - .9) / .9); near(fx, fz, sx, sz, eye, u); R.two = w; R.turn = .5 * Math.sin(t * .9) * w + .2;
      if (!K.said && t > .9) { K.said = true; K.found = 1; const v = L.own('01', 'soft'); K.till = t + Math.max(2.6, v + .5); L.say('My knot.', Math.max(2.4, v)); K.vo = v; }
      if (K.said && t > K.till || K.said && t > 1.8 && A) { K.ph = 'belt'; K.t = 0; } return; }
    /* into her belt, up, and her eyes go to where the beach is */
    const u = ss(t / .7); K.low = .52 * (1 - ss((t - .3) / 1.0)); R.two = 1 - u; R.x += (P.x + sx * .20 + fx * .06 - R.x) * u; R.z += (P.z + sz * .20 + fz * .06 - R.z) * u; R.y += (P.y + .62 - .3 * K.low - R.y) * u; if (t > .75 && K.held) { K.held = false; q.story.strandKnot = true; } R.hand = 1 - ss((t - .7) / .5); look(t > .6 ? K.down : K.yaw0, -.12, 1 - Math.exp(-dt * 2.4)); if (t > 2.3) end(leg, q);
  }
  function end(leg, q) { K.ph = ''; K.lyT = 0; K.low = R.hand = R.two = 0; K.held = false; q.story.strandKnot = true; leg.freeze = false; L.hold = false; bareIt(false); }
  /* her right hand on its way to a place (u), from beside her */
  function mid(x, y, z, fx, fz, sx, sz, eye, u) { const x0 = P.x + sx * .26 + fx * .18, z0 = P.z + sz * .26 + fz * .18, y0 = eye - .62; R.x = x0 + (x - x0) * u; R.y = y0 + (y - y0) * u + .05 * Math.sin(Math.PI * u); R.z = z0 + (z - z0) * u; }
  /* held up between the eyes and the ground, a little to the right */
  function near(fx, fz, sx, sz, eye, u) { const x = P.x + fx * .44 + sx * .05, z = P.z + fz * .44 + sz * .05, y = eye - .13; R.x = K.x + (x - K.x) * u; R.y = K.top + .02 + (y - K.top - .02) * u; R.z = K.z + (z - K.z) * u; }
  let bared = false; function bareIt(on) { if (on === bared) return; bared = on; L.bare(on); }

  /* ---------- her eyes and her two hands ---------- */
  if (HH.firstBody16?.apply) { const was = HH.firstBody16.apply; HH.firstBody16.apply = function (lens, a) { const r = was.apply(this, arguments); if (K.ph) { lens.y -= .60 * K.low; lens.x -= Math.sin(P.yaw) * .08 * K.low; lens.z -= Math.cos(P.yaw) * .08 * K.low; K.ly = lens.y; K.lyT = 1; } return r; }; }
  const O = { hand: 'pinch', roll: 1.1, out: .20, back: .05, low: .2, wrist: .15, clear: false, rollL: -.9, rollR: 1.15 };
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    if (!K.ph || !K.ly || S.viewmodel === false) return was.apply(this, arguments); if (R.hand < .02) return;
    const eye = P.eye; try { P.eye = K.ly - P.y; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), sx = Math.cos(P.yaw), sz = -Math.sin(P.yaw), w = R.two, y0 = K.ly - .72; O.hand = K.held ? 'pinch' : 'half'; const lx = P.x - sx * .26 + fx * .10, lz = P.z - sz * .26 + fz * .10, tx = R.x - sx * .062 - fx * .01, tz = R.z - sz * .062 - fz * .01;
      const h = R.hand, rx = P.x + sx * .26 + fx * .10, rz = P.z + sz * .26 + fz * .10; HH.lift16.arms(lx + (tx - lx) * w, y0 + (R.y - .035 - y0) * w, lz + (tz - lz) * w, rx + (R.x - rx) * h, y0 + (R.y + .015 - y0) * h, rz + (R.z - rz) * h, HH.lift16.lit(sk, amb, fogCol), O); } catch (e) { bad(e, 'hands'); } finally { P.eye = eye; } }; }

  { const was = L.cast; L.cast = function (h, q) { const r = was.apply(this, arguments); try { draw(q); } catch (e) { bad(e, 'draw'); K.on = false; } return r; }; }
  { const was = L.tick; L.tick = function (dt, leg, b, held, q) { const r = was.apply(this, arguments); if (r || L.live) { if (K.ph) { K.ph = ''; K.low = R.hand = 0; bared = false; } return r; } try { step(Math.min(dt, .1), leg, b, held, q); } catch (e) { bad(e, 'step'); if (K.ph) end(leg, q); K.on = false; } return r; }; }
  return Object.assign(K, { place, R });
})();
/* ===================== [HER KNOT 16] END ===================== */
