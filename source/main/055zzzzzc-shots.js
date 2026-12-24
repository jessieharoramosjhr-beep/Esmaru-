/* ===================== [SHOTS 16] BEGIN · owner claude1 · HH.shots16 =====================
   Jessie, 23 Dec 2026: level up "anything shown in the missions to make it look more cinematic", and "Ok do all of that" to a plan that said:
   two to four composed shots per scene.

   What was there: every page of Lisuna's act played on one still two-shot, plus a push on decisions and three reaction holds (055zzzf).
   What this adds: a small director that gives a page its own cutting, from who is speaking and where they stand.
     wide      the first page in a new place opens on the place itself, the people small in it, with a slow move in
     two-shot  the frame the scene already had
     speaker   over the listener's shoulder, cut as the reader reaches the first spoken line
     decider   when the page asks something of Lisuna, it ends on her face
   A page read in under three seconds keeps one frame: the page turn is the cut. The reaction holds of 055zzzf always win.

   Research: docs/CINEMATIC-EMOTION.md 3.1 (wide for the world, close only when a face changes; the 180 degree rule; Murch: emotion first).
   Rules it keeps: every shot stays on the two-shot's side of the line; no shot lasts under 2.2 s; walks, chases and moving cameras are never cut;
   the moment the player turns the camera, the page goes back to the still frame; Reduce motion keeps the cuts and drops the drift.
   Frame rules: a page is planned once, in its first frames; after that a frame is a table lookup. Nothing is allocated per frame. */
const SHOT16 = { on: true, err: null, log: [], cur: '', planned: 0 };
HH.shots16 = (() => {
  const M = SHOT16, READ = 16, MIN = 2.2;
  const ALIAS = { Mother: 'Mira Vale', Ralena: 'Mira Vale', Oren: 'Oren Clay', Asha: 'Asha Wren', Dara: 'Dara Wren', Oswin: 'Oswin Reed', Ivo: 'Ivo Reed' };
  const F = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, fov: undefined }; let pg = null, live = null, wideAt = null;
  const castOf = who => { const c = typeof C117 !== 'undefined' && C117.cast; if (c) for (let i = 0; i < c.length; i++) if (c[i].who === who || c[i].who === ALIAS[who]) return c[i]; return null; };
  function eye(a) { let H = 1.62; try { H = bodyDims(a.dna, a.age).H * (typeof HSC === 'number' ? HSC : 1); } catch (_) {} const p = a.pose || ''; return a.y + H * (/lie/.test(p) ? .16 : /kneel|sit|feed|grieve/.test(p) ? .6 : .93); }
  const cine = () => HH.lisunaCinema || {};

  function page(title, voice) {
    const el = document.getElementById('lisunaNight'), me = pg = { title, voice, t0: performance.now(), list: null, tries: 0, x: 0, y: 0, z: 0, yaw: 0, seen: false, stop: false, text: '', decide: false, i: -1 }; M.cur = '';
    queueMicrotask(() => { if (pg !== me || !el) return; me.text = el.querySelector('p')?.textContent || ''; me.decide = (el.querySelector('nav')?.children.length || 0) > 1; });
  }
  const begin = HH.islandNight.begin;
  HH.islandNight.begin = function () {
    const isl = begin.apply(this, arguments);
    try { live = isl; wideAt = null; const sc = isl.scene, cl = isl.close; isl.scene = function (n, v) { try { page(n, v); } catch (e) { M.err = 'page ' + e.message; } return sc.apply(this, arguments); }; isl.close = function () { pg = null; live = null; M.cur = ''; return cl.apply(this, arguments); }; } catch (e) { M.err = 'begin ' + e.message; }
    return isl;
  };

  /* ---------- finding a frame ---------- */
  const clear = (x, y, z, tx, ty, tz) => { if (cameraBlocked63(x, y, z) || !lawLOS(x, y, z, tx, ty, tz)) return false; for (let i = 1; i <= 9; i++) { const u = i / 10, px = x + (tx - x) * u, pz = z + (tz - z) * u, py = y + (ty - y) * u; if (c117Gy(px, pz) + .12 > py) return false; if (cameraBlocked63(px, py, pz)) return false; } return true; };
  const room = (x, y, z) => { try { return typeof lisunaLensRoom === 'function' ? lisunaLensRoom(x, y, z) : 9; } catch (_) { return 9; } };
  const apart = (x, z, r, skip) => { for (const c of C117.cast) if (c !== skip && Math.hypot(c.x - x, c.z - z) < r) return false; return true; };
  const trunk = (x, z, tx, tz) => { for (const t of treeCanopies) { if (t.felled || Math.abs(t.x - x) > 16 || Math.abs(t.z - z) > 16) continue; for (let u = 0; u <= .9; u += .1) if (Math.abs(t.x - (x + (tx - x) * u)) < .75 && Math.abs(t.z - (z + (tz - z) * u)) < .75) return true; } return false; };
  const aim = (k, x, y, z, tx, ty, tz, fov, push) => ({ k, x, y, z, yaw: Math.atan2(x - tx, z - tz), pitch: Math.atan2(ty - y, Math.hypot(tx - x, tz - z)), fov, push, t: 0 });
  /* the place: the people under the middle of the frame, and the longest view behind them */
  function wide(c) {
    let n = 0, cx = 0, cy = 0, cz = 0; for (const a of C117.cast) if (Math.hypot(a.x - P.x, a.z - P.z) < 6) { n++; cx += a.x; cy += eye(a); cz += a.z; } if (!n) return null; cx /= n; cy /= n; cz /= n;
    const a0 = Math.atan2(c.x - cx, c.z - cz); let best = null, bs = -1e9;
    for (const d of [7.5, 9.5, 5.8]) for (const t of [0, .5, -.5, 1, -1, 1.5, -1.5]) for (const h of [.35, 1.2, 2.4]) {
      const a = a0 + t, x = cx + Math.sin(a) * d, z = cz + Math.cos(a) * d, y = cy + h, up = y - c117Gy(x, z); if (up < .7 || up > 4.6) continue;
      const rm = room(x, y, z); if (rm < .7 || trunk(x, z, cx, cz)) continue; let ok = true; for (const q of C117.cast) if (Math.hypot(q.x - cx, q.z - cz) < 4 && !clear(x, y, z, q.x, eye(q), q.z)) { ok = false; break; } if (!ok) continue;
      let far = 0; for (let k = 1; k <= 8; k++) { const r = 4 + k * k * .8, g = c117Gy(cx - Math.sin(a) * r, cz - Math.cos(a) * r); if (g > cy + r * .22) break; far = r; }
      const s = far * .09 + Math.min(1.5, rm) - Math.abs(t) * 1.1 - Math.abs(d - 7.5) * .22 - Math.abs(h - 1.2) * .3; if (s > bs) { bs = s; best = aim('wide', x, y, z, cx, cy - .55, cz, 46, .5); }
    } return best;
  }
  /* one face: over the other's shoulder when there is one, on the two-shot's side of the line */
  function face(k, on, by, c) {
    const eo = eye(on), tries = []; if (by) { const fx = on.x - by.x, fz = on.z - by.z, d = Math.hypot(fx, fz); if (d < .5 || d > 6) return null; const ux = fx / d, uz = fz / d, side = (c.x - by.x) * uz - (c.z - by.z) * ux >= 0 ? 1 : -1, rx = uz * side, rz = -ux * side, near = Math.max(0, 1.6 - d), eb = eye(by);
      for (const [b, r, f, l] of [[.66, .52, 29, .28], [.95, .66, 29, .26]]) tries.push([by.x - ux * (b + near * 1.3) + rx * r, Math.max(eb, eo - .25) + .04, by.z - uz * (b + near * 1.3) + rz * r, f + near * 9, l]);
      for (const m of [1.75, 1.45, 2.1]) if (m < d + .4) tries.push([on.x - ux * m + rx * .5, eo + .01, on.z - uz * m + rz * .5, 27, .15]);
    } else { const fy = on.yaw || 0; for (const t of [.55, -.55, .95, -.95]) for (const m of [1.8, 2.3]) for (const s of [1, -1]) tries.push([on.x + Math.sin(fy + t) * m * s, eo + .03, on.z + Math.cos(fy + t) * m * s, 29, .17]); if ((c.x - on.x) || (c.z - on.z)) { const a = Math.atan2(c.x - on.x, c.z - on.z); tries.sort((p, q) => Math.abs(angDiff(Math.atan2(p[0] - on.x, p[2] - on.z), a)) - Math.abs(angDiff(Math.atan2(q[0] - on.x, q[2] - on.z), a))); } }
    for (const [x, y, z, fov, l] of tries) { if (y - c117Gy(x, z) < .5 || room(x, y, z) < .3 || !apart(x, z, .5, null) || !clear(x, y, z, on.x, eo, on.z) || trunk(x, z, on.x, on.z)) continue; return aim(k, x, y, z, on.x, eo - l, on.z, fov, .12); } return null;
  }
  const angDiff = (a, b) => { let d = (a - b) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };

  function plan(c) {
    const p = pg, n = p.text.length, T = n / READ, L = []; p.list = L; M.planned++; if (!n || /failed/i.test(p.title)) return; const cap = cine().hold ? cine().hold.at - .2 : 1e9;
    const here = !wideAt || Math.hypot(wideAt[0] - P.x, wideAt[1] - P.z) > 7 || wideAt[2] !== p.title; let t = 0;
    if (here) { wideAt = [P.x, P.z, p.title]; const len = Math.min(3.8, Math.max(2.6, T * .3)); if (T > 3 && len + 1 < cap) { const w = wide(c); if (w) { w.t = 0; w.len = len; L.push(w); t = len; L.push({ k: 'two', t }); } } } if (!L.length) L.push({ k: 'two', t: 0 });
    const sp = castOf(p.voice), li = castOf('Lisuna'), q = p.text.indexOf('“'); let other = null; for (const a of C117.cast) if (a !== sp && Math.hypot(a.x - (sp || P).x, a.z - (sp || P).z) < 5 && (!other || a === li)) other = a;
    if (sp && T > 3) { const at = Math.max(t + (t ? MIN : 1.6), q >= 0 ? q / READ : T * .4); if (at < cap - MIN && at < T + 1) { const f = face('speaker', sp, other, c); if (f) { f.t = at; L.push(f); t = at; } } }
    if (p.decide && li && sp && li !== sp && T > 3) { const at = Math.max(t + MIN + .6, T); if (at < cap - MIN) { const f = face('decider', li, sp, c); if (f) { f.t = at; f.push = .2; L.push(f); } } }
    M.log.push(p.title + ': ' + L.map(s => s.k + '@' + s.t.toFixed(1)).join(' ')); if (M.log.length > 40) M.log.shift();
  }

  /* ---------- playing it ---------- */
  let shot = null;
  function now() { const p = pg; shot = null; if (!p || !p.list || p.stop || cine().holding) return null; const t = (performance.now() - p.t0) / 1000; let i = p.list.length - 1; while (i > 0 && p.list[i].t > t) i--; const s = p.list[i]; M.cur = s.k; if (s.k === 'two') return null; shot = s; const u = Math.min(1, (t - s.t) / (s.len || 8)), d = S.reduce ? 0 : s.push * u * u * (3 - 2 * u), cp = Math.cos(s.pitch); F.x = s.x - Math.sin(s.yaw) * cp * d; F.y = s.y + Math.sin(s.pitch) * d; F.z = s.z - Math.cos(s.yaw) * cp * d; if (!S.reduce) { const n = performance.now() / 1000, k = s.k === 'wide' ? .5 : 1; F.x += Math.sin(n * .83) * .009 * k; F.y += Math.sin(n * 1.21 + 1) * .006 * k; F.z += Math.cos(n * .67) * .008 * k; } F.yaw = s.yaw; F.pitch = s.pitch; F.fov = s.fov; return F; }
  const cam = cinematicFrame69;
  cinematicFrame69 = function () {
    const c = cam.apply(this, arguments); shot = null; const p = pg; if (!M.on || !p || !live || !c || p.stop || document.getElementById('lisunaNight')?.hidden) return c;
    try {
      if (!p.seen) { p.seen = true; p.x = c.x; p.y = c.y; p.z = c.z; p.yaw = c.yaw; p.tc = performance.now(); }
      /* a camera that travels or that the player turns is not ours to cut; the push of 055zzzf (0.32 m in 7 s) is allowed for */
      else if (!cine().holding && (Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z) > .4 || Math.abs(angDiff(c.yaw, p.yaw)) > .04)) { p.stop = true; M.cur = 'free'; return c; }
      if (!p.list) { if (p.text && C117.cast && C117.cast.length) plan(c); else if (++p.tries > 40) p.list = [{ k: 'two', t: 0 }]; }
      return now() || c;
    } catch (e) { M.err = e.message; p.stop = true; return c; }
  };
  const fov = camFovY; camFovY = function (asp) { if (shot && shot.fov) return (asp < 1 ? shot.fov + 12 : shot.fov) * Math.PI / 180; return fov.apply(this, arguments); };
  return { state: M, get page() { return pg; }, get shot() { return shot; } };
})();
window.SHOT16 = SHOT16;
/* ===================== [SHOTS 16] END ===================== */
