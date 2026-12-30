/* ===================== [SCENE EDITS 16] BEGIN · owner claudeA · HH.edits16 =====================
   Jessie, 30 Dec 2026: "Can the photo dev tool be used to edit existing scenes?" and "Yes I want it to be so that the agents can easily make changes to the game".

   A scene of the story is written in code: a page of the supper, a shot of a film. To move a hand or a lamp in it somebody had to find the line, change it, build, and play up to it. Now the change itself is kept, and only
   the change: a small entry in game/studio/edits.json, laid over the scene while it plays. Taken out again, the scene is what it was. They are made in the studio (source/studio/18-edit-scene.js: stop the scene, change it,
   "Save this into the scene") or by an agent from the command line (tools/photo/edit-scene.cjs). docs/EDIT-A-SCENE.md

   An entry:  { id, name, at, in, from, to, ease, ... what is different }
     at      which part of which scene: "supper" (055zzzk, seconds of the supper's own clock), "page:" and the first words of a page (055zzzzzzl knows it by them too), or "shot:" and the tag of a film's shot (031)
     in      the person everything is measured from: metres from where the scene puts them, turned as they are turned. A scene is played wherever the player stands, so a place on the island would be of no use
     from,to seconds into it (to: null is until its end); ease: seconds in which it comes and goes
     cam     { p: [x, y, z], yaw, pitch, fov, glide }   degrees. A cut, unless glide says in how many seconds
     tod, rain, fog, amb, sunF, dim      the hour, the weather, the light of the room, the sun, and how much of the scene's own lamps is left (0 to 1)
     lights  [{ p, c, i, r }]            lamps more
     people  { NAME: { move: [x, z], up, turn, off, face: { lid, jaw, smile, brow, browIn, wide, pucker, lx, ly }, root: [x, y, z], bones: { number: [x, y, z, w] } } }     bones: how much further each is turned than the
                                         scene turns it, in its own axes; so somebody who breathes, sobs or stirs a bowl goes on doing it
     add     [{ m, p, yaw, pitch, roll, s, tint }]      things of the scenes' own store (C117)
     things  [{ m, n, by: [x, y, z], turn, s, off }]    the n-th thing of that kind which the scene already has
     say     [{ was, now }]              a line said in other words. A recorded voice still says the old ones, so that take is silent until there is a new one
   Performance: with no entry for the page or shot that is up, one comparison a picture. Nothing is made by the picture: matrices, lamps and faces come from pools. Only while a picture is drawn, once (not for the reflection). */
HH.edits16 = (() => {
  'use strict';
  const M = { on: true, err: null, repo: [], own: [], live: 0, key: '', t: 0, n: 0 }, { sin, cos, hypot, sqrt, min, max, tan, atan } = Math, RAD = Math.PI / 180, KEPT = 'hh_edits16', bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'edits16'); } catch (_) {} } };
  const ss = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };

  /* ---------- the entries ---------- */
  const bare = s => String(s || '').replace(/^[“"]|[”"]$/g, '').replace(/\s+/g, ' ').trim();
  /* what is said at the supper is a list of its own; other words have no recorded take, and are silent by themselves */
  const SAID = new Map(); function table() { const L = HH.birthday16 && HH.birthday16.script; if (!L) return; for (const [l, w] of SAID) l[2] = w; SAID.clear(); for (const e of ALL) if (e.at === 'supper' && e.say) for (const s of e.say) for (const l of L) if (bare(l[2]) === bare(s.was)) { if (!SAID.has(l)) SAID.set(l, l[2]); l[2] = bare(s.now); } }
  let ALL = [], ver = 0; const join = () => { const by = new Map(); for (const e of M.repo) by.set(e.id, e); for (const e of M.own) { const o = by.get(e.id); if (!o || String(e.when || '') >= String(o.when || '')) by.set(e.id, e); } ALL = [...by.values()].filter(e => e && e.at && !e.off); ver++; try { table(); } catch (e) { bad('table', e); } };
  M.all = () => ALL; M.set = l => { M.repo = l || []; join(); };
  const keep = () => { join(); const s = JSON.stringify(M.own); try { localStorage.setItem(KEPT, s); return localStorage.getItem(KEPT) === s; } catch (_) { return false; } };
  /* what was changed on this device and is not in the game yet: only where the studio may be opened */
  M.mine = () => { try { const l = JSON.parse(localStorage.getItem(KEPT) || '[]'); if (Array.isArray(l)) { M.own = l; join(); } } catch (_) {} return M.own; };
  M.add = e => { M.own = M.own.filter(q => q.id !== e.id).concat(e); return keep(); }; M.remove = id => { const r = M.repo.some(e => e.id === id); M.own = M.own.filter(q => q.id !== id); if (r) M.own.push({ id, at: '', off: true, when: new Date().toISOString() }); return keep(); };
  setTimeout(() => { if (HH.studio16 && HH.studio16.allowed()) M.mine(); }, 3000);

  /* ---------- where in which scene ---------- */
  const words = s => String(s || '').replace(/\s+/g, ' ').trim().slice(0, 60); let page0 = null, pageK = '', shot0 = null, shotK = '';
  function where() { const s = CINE84.on ? CINE84.shots[CINE84.i] : null; if (s) { if (s !== shot0) { shot0 = s; shotK = 'shot:' + (s.tag || CINE84.i); if (ALL.length) film(s); } M.key = shotK; M.t = CINE84.st; return true; } const a = HH.acted16; if (a && a.page) { if (a.page !== page0) { page0 = a.page; pageK = 'page:' + words(a.page); } M.key = pageK; M.t = a.now.on ? a.now.t : a.t; return true; } if (meal && meal.time > 0 && !meal.remembering) { M.key = 'supper'; M.t = meal.time; return true; } M.key = ''; return false; }
  /* the birthday supper (055zzzk) is one scene of four minutes on a clock of its own */
  let meal = null; { const B = HH.birthday16, was = B && B.start; if (was) B.start = function () { const r = was.apply(this, arguments), end = r.close; r.close = function () { if (meal === r) meal = null; return end.apply(this, arguments); }; meal = r; return r; }; }
  M.keyOf = text => 'page:' + words(text);
  const NM = new Map(), name = w => { let n = NM.get(w); if (n === undefined) { const a = HH.acted16; n = a ? a.name(w) : w; n = String(n || '').split(' ')[0]; NM.set(w, n); } return n; }; M.name = name;
  function film(s) { for (const e of ALL) if (e.at === shotK && e.say) for (const w of e.say) for (const k of ['caption', 'caption2']) if (s[k] && bare(s[k]) === bare(w.was)) s[k] = w.now; }
  /* everybody's place as the scene gave it, before anything here moved them */
  const P0 = new Float64Array(4 * 24), WHO = []; let N0 = 0; function places() { const c = C117.cast; N0 = min(24, c.length); WHO.length = N0; for (let i = 0; i < N0; i++) { const q = c[i]; WHO[i] = name(q.who); P0[i * 4] = q.x; P0[i * 4 + 1] = q.y; P0[i * 4 + 2] = q.z; P0[i * 4 + 3] = q.yaw; } }
  const lead = () => { for (let i = 0; i < N0; i++) if (WHO[i] !== 'Lisuna' && WHO[i] !== 'Mateo') return i; return N0 ? 0 : -1; };
  /* for whoever keeps what is played (05b-tape): which part this is, how far in, and who it is measured from */
  M.now = o => { if (!where()) { o.key = ''; return o; } if (seen !== M.n || !act.length) places(); const i = lead(); o.key = M.key; o.t = M.t; o.who = i < 0 ? '' : WHO[i]; const p = o.p || (o.p = [0, 0, 0, 0]); for (let k = 0; k < 4; k++) p[k] = i < 0 ? 0 : P0[i * 4 + k]; return o; };

  /* ---------- the entries of this page or shot, made ready once ---------- */
  let key0 = null, ver0 = -1, seen = -1; const act = [];
  function ready(e) { const r = { e, P: [], L: (e.lights || []).map(l => ({ x: 0, y: 0, z: 0, r: l.r || 4, c: l.c || [1, .62, .32], i: 0, ph: 0, l })), A: (e.add || []).map(a => ({ m: a.m, M: new Float32Array(16), tint: a.tint, a })), T: (e.things || []).map(t => ({ t, M: new Float32Array(16) })) };
    for (const n in e.people || {}) { const p = e.people[n], B = Object.keys(p.bones || {}).map(k => ({ i: +k, q: p.bones[k] })).filter(b => b.i >= 0 && b.i < 56), q = { n, p, B, w: 0, f: -1, was: null, under: null, root: p.root || null, legs: B.some(b => b.i >= 7 && b.i <= 10 || b.i >= 22 && b.i <= 25) || !!p.root, face: {} }; q.fn = (L, W, base, D) => { if (q.was) { q.was(L, W, base, D); mulAll(L, W, base); } /* a hand the scene holds on something is solved in four goes, each against where it came out: the change belongs on the last (055zzzzzzj) */ if (!HH.reach16.solving() || HH.reach16.last) { for (let u = q.under, n = 0; u && n < 8; u = u.under, n++) DEEP[n] = u, DN = n + 1; while (DN) turn(DEEP[--DN], L, D); turn(q, L, D); } }; r.P.push(q); }
    return r; }
  const pick = () => { if (M.key === key0 && ver === ver0) return; key0 = M.key; ver0 = ver; act.length = 0; for (const e of ALL) if (e.at === M.key) try { act.push(ready(e)); } catch (x) { bad('entry ' + e.id, x); } };
  const weight = (e, t) => { const a = e.from || 0, d = e.ease ?? .4; if (t < a) return 0; let w = d > 0 ? ss((t - a) / d) : 1; if (a <= 0) w = 1; /* from the start of the page: it is so already when the page comes */ if (e.to != null) { if (t > e.to + d) return 0; if (t > e.to) w *= d > 0 ? 1 - ss((t - e.to) / d) : 0; } return w; };

  /* ---------- bodies ---------- */
  const mulAll = (L, W, base) => { const R = RIG97, O = R.order; for (let n = 0; n < O.length; n++) { const i = O[n], p = R.par[i]; hMul(W[i], p < 0 ? base : W[p], L[i]); } };
  function turn(q, L, D) { const k = q.w; if (!(k > 0)) return; for (const b of q.B) { const m = L[b.i]; if (!m) continue; const a = b.q, s = a[3] < 0 ? -1 : 1; let x = a[0] * s * k, y = a[1] * s * k, z = a[2] * s * k, w = 1 - k + a[3] * s * k; const l = sqrt(x * x + y * y + z * z + w * w) || 1; x /= l; y /= l; z /= l; w /= l;
      const r0 = 1 - 2 * (y * y + z * z), r1 = 2 * (x * y + z * w), r2 = 2 * (x * z - y * w), r3 = 2 * (x * y - z * w), r4 = 1 - 2 * (x * x + z * z), r5 = 2 * (y * z + x * w), r6 = 2 * (x * z + y * w), r7 = 2 * (y * z - x * w), r8 = 1 - 2 * (x * x + y * y), sx = hypot(m[0], m[1], m[2]) || 1, sy = hypot(m[4], m[5], m[6]) || 1, sz = hypot(m[8], m[9], m[10]) || 1;
      for (let i = 0; i < 3; i++) { const X = m[i] / sx, Y = m[4 + i] / sy, Z = m[8 + i] / sz; m[i] = (X * r0 + Y * r1 + Z * r2) * sx; m[4 + i] = (X * r3 + Y * r4 + Z * r5) * sy; m[8 + i] = (X * r6 + Y * r7 + Z * r8) * sz; } }
    if (q.root) { const l = D.legLen * k; L[0][12] += q.root[0] * l; L[0][13] += q.root[1] * l; L[0][14] += q.root[2] * l; } }
  const SLOT = new Map(), FREE = [0, 0], DEEP = new Array(8); let posed = 0, DN = 0;
  HH.on('poseBones:pose', (A, D, dn, o) => { if (!posed || !o || o.pose117 === undefined || o.pose117 === 'photo16' || !dn) return; const q = SLOT.get(+dn.uid); if (!q || q.f !== M.n) return; if (A.reach16 !== q.fn) q.was = A.reach16 || null; A.reach16 = q.fn; if (q.legs && q.w > .5) A.plant = FREE; }, { id: 'poseBones:pose@edits16', owner: 'claudeA', order: 99985 });

  /* ---------- once a picture ---------- */
  const CAM = { w: 0, x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }, BACK = { on: false, st: null, lens: undefined, amb: undefined, sunF: undefined }, OUT = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 }; let ax = 0, ay = 0, az = 0, ac = 1, as = 0, aa = 0;
  const X = (x, z) => ax + ac * x + as * z, Z = (x, z) => az - as * x + ac * z, away = () => { const p = HH.photo16, r = HH.studio16 && HH.studio16.photoRoom; return p && p.on || r && r.photo16 && r.photo16.on; };
  const stage = () => { const st = C117.stage; if (!st) return null; if (!BACK.on) { BACK.on = true; BACK.st = st; BACK.lens = st.lens16; BACK.amb = st.amb; BACK.sunF = st.sunF; } return st; };
  function mat(m, x, y, z, yaw, pitch, roll, s) { const cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch), cr = cos(roll), sr = sin(roll), sx = typeof s === 'number' ? s : s ? s[0] : 1, Sy = typeof s === 'number' ? s : s ? s[1] : 1, sz = typeof s === 'number' ? s : s ? s[2] : 1;
    m[0] = (cy * cr + sy * sp * sr) * sx; m[1] = cp * sr * sx; m[2] = (-sy * cr + cy * sp * sr) * sx; m[3] = 0; m[4] = (-cy * sr + sy * sp * cr) * Sy; m[5] = cp * cr * Sy; m[6] = (sy * sr + cy * sp * cr) * Sy; m[7] = 0; m[8] = sy * cp * sz; m[9] = -sp * sz; m[10] = cy * cp * sz; m[11] = 0; m[12] = x; m[13] = y; m[14] = z; m[15] = 1; return m; }
  function frame() {
    if (C117.depth !== 1) return; M.n++; M.live = posed = CAM.w = 0; if (!M.on || !ALL.length || away() || !where()) return; pick(); if (!act.length) return; places(); seen = M.n; if (!N0 && !CINE84.on) return;
    for (const r of act) { const e = r.e, w = weight(e, M.t); if (w <= 0) continue; let i = e.in ? WHO.indexOf(e.in) : lead(); if (i < 0) { if (e.in && (e.cam || e.lights || e.add || e.people)) continue; ax = ay = az = as = aa = 0; ac = 1; } else { ax = P0[i * 4]; ay = P0[i * 4 + 1]; az = P0[i * 4 + 2]; aa = P0[i * 4 + 3]; ac = cos(aa); as = sin(aa); } M.live++;
      if (e.cam) { const c = e.cam, g = c.glide || 0; CAM.w = g > 0 ? ss((M.t - (e.from || 0)) / g) : e.to != null && M.t > e.to ? 0 : 1; CAM.x = X(c.p[0], c.p[2]); CAM.y = ay + c.p[1]; CAM.z = Z(c.p[0], c.p[2]); CAM.yaw = aa + (c.yaw || 0) * RAD; CAM.pitch = (c.pitch || 0) * RAD; const st = c.fov && stage(); if (st) { const asp = cv.width / max(1, cv.height), f = (c.fov + (asp < 1 ? 10 : 0)) * RAD / camFovY(asp), was = BACK.lens || 1; st.lens16 = was + (f - was) * CAM.w; }
        if (CAM.w > .5) for (const q of C117.cast) if (q.eyes16) q.eyes16 = false;   /* seen from outside she has a head */ }
      if (e.tod != null) tod += (e.tod - tod) * w; if (e.rain != null) { WX.r += (e.rain - WX.r) * w; if (WX.r > .05 && WX.kind === 'clear') WX.kind = 'rain'; } if (e.fog != null) WX.fog += (e.fog - WX.fog) * w;
      if (e.amb != null || e.sunF != null) { const st = stage(); if (st) { if (e.amb != null) { const a = typeof BACK.amb === 'number' ? BACK.amb : 1; st.amb = a + (e.amb - a) * w; } if (e.sunF != null) { const a = typeof BACK.sunF === 'number' ? BACK.sunF : 1; st.sunF = a + (e.sunF - a) * w; } } }
      if (e.dim != null) for (const l of C117.lights) if (!l.l) l.i *= 1 + (e.dim - 1) * w;
      for (const l of r.L) { const p = l.l.p; l.x = X(p[0], p[2]); l.y = ay + p[1]; l.z = Z(p[0], p[2]); l.ph = l.x; l.i = (l.l.i ?? 1) * w; C117.lights.push(l); }
      for (const t of r.T) { let n = t.t.n || 0, q = null; for (const o of C117.q) if (o.m === t.t.m && n-- === 0) { q = o; break; } if (!q) continue; if (t.t.off) { if (w > .5) C117.q.splice(C117.q.indexOf(q), 1); continue; } const m = t.M, b = t.t.by || [0, 0, 0], a = (t.t.turn || 0) * RAD * w, c = cos(a), s = sin(a), k = 1 + ((t.t.s ?? 1) - 1) * w; m.set(q.M); for (let j = 0; j < 3; j++) { const x = m[j * 4], z = m[j * 4 + 2]; m[j * 4] = (c * x + s * z) * k; m[j * 4 + 1] *= k; m[j * 4 + 2] = (-s * x + c * z) * k; } m[12] += (ac * b[0] + as * b[2]) * w; m[13] += b[1] * w; m[14] += (-as * b[0] + ac * b[2]) * w; q.M = m; }
      if (w > .5) for (const q of r.A) { if (!C117.M[q.m] && !c117Build(q.m)) continue; const a = q.a, p = a.p; mat(q.M, X(p[0], p[2]), ay + p[1], Z(p[0], p[2]), aa + (a.yaw || 0) * RAD, (a.pitch || 0) * RAD, (a.roll || 0) * RAD, a.s ?? 1); C117.q.push(q); }
      for (const q of r.P) { let c = null; if (WHO.includes(q.n)) for (const o of C117.cast) if (name(o.who) === q.n) { c = o; break; } if (!c) continue; const p = q.p; if (p.off) { if (w > .5) C117.cast.splice(C117.cast.indexOf(c), 1); continue; }
        if (p.move || p.up) { const g = c117Gy(c.x, c.z); if (p.move) { c.x += (ac * p.move[0] + as * p.move[1]) * w; c.z += (-as * p.move[0] + ac * p.move[1]) * w; c.y += c117Gy(c.x, c.z) - g; } c.y += (p.up || 0) * w; } if (p.turn) c.yaw += p.turn * RAD * w;
        if (p.face) { const o = q.face, was = c.face; for (const n in o) delete o[n]; if (was) for (const n in was) o[n] = was[n]; for (const n in p.face) { const a = typeof o[n] === 'number' ? o[n] : 0; o[n] = a + (p.face[n] - a) * w; } c.face = o; }
        if (q.B.length || q.root) { /* two entries on one body: the later one goes on top of the earlier */ const u = +c.dna.uid, o = SLOT.get(u); q.w = w; q.f = M.n; q.under = o && o !== q && o.f === M.n ? o : null; SLOT.set(u, q); posed++; } } }
  }
  HH.on('render:before', () => { try { frame(); } catch (e) { bad('frame', e); } }, { id: 'render:before@edits16', owner: 'claudeA', order: -99990, stage: 'render#light116' });
  HH.on('render:after', () => { if (!BACK.on || C117.depth !== 1) return; BACK.on = false; const s = BACK.st; s.lens16 = BACK.lens; s.amb = BACK.amb; s.sunF = BACK.sunF; BACK.st = null; if (s.lens16 === undefined) delete s.lens16; if (s.amb === undefined) delete s.amb; if (s.sunF === undefined) delete s.sunF; }, { id: 'render:after@edits16', owner: 'claudeA', order: 99990, stage: 'render#light116' });
  { const was = cinematicFrame69; cinematicFrame69 = function () { const c = was.apply(this, arguments); if (!(CAM.w > 0)) return c; const o = OUT, k = c ? CAM.w : 1; if (k >= 1) { o.x = CAM.x; o.y = CAM.y; o.z = CAM.z; o.yaw = CAM.yaw; o.pitch = CAM.pitch; } else { let d = (CAM.yaw - c.yaw) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; o.x = c.x + (CAM.x - c.x) * k; o.y = c.y + (CAM.y - c.y) * k; o.z = c.z + (CAM.z - c.z) * k; o.yaw = c.yaw + d * k; o.pitch = c.pitch + (CAM.pitch - c.pitch) * k; } return o; }; }

  /* ---------- the words ---------- */
  { const A = HH.acted16, was = A && A.begin; if (was) A.begin = function (title, text) { const r = was.apply(this, arguments); try { if (r && M.on && ALL.length) { const k = M.keyOf(text); for (const e of ALL) if (e.at === k && e.say) for (const s of e.say) for (const l of r.L) if (bare(l.say) === bare(s.was)) { l.say = '“' + bare(s.now) + '”'; if (s.who) l.who = s.who; if (l.take >= 0 && r.cue && r.cue.mute) r.cue.mute(l.take); } } } catch (e) { bad('words', e); } return r; }; }
  /* what is in the game: build.py writes game/studio/edits.json in here, so a player's game asks for no other file and has it without a network */
  M.set(/*EDITS16*/[]/*END*/);
  return M;
})();
/* ===================== [SCENE EDITS 16] END ===================== */
