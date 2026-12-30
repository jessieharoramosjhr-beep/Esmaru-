/* ===================== [MISSION TAPE 16] BEGIN · owner claudeA · HH.tape16 =====================
   The studio in the middle of a mission, and the way back through it.

   Jessie, 30 Dec 2026: "The photograph tool should be available even while playing inside of a mission" · "add a thing where you could skip through any part of the mission. Kind of like a video" · "So that you could like
   capture any part, be able to like take a picture of anything".

   While somebody who may use the studio plays, the last four minutes are kept, ten times a second: where the lens was, the hour, the weather, and of everybody who was drawn all 56 bones, the face, the clothes, what the
   hands held; and the things and lights a scene had put there. Opening the studio turns the moment into a shot like any other: the people of the mission stand there as people of the shot, so they can be posed, dressed,
   lit and wounded, and what is done to them by hand stays on them while one goes back and forth in time.
     shot()      this moment as a shot            seek(t)    another moment, between two pictures the bodies are blended
     play()      as it was, in its own time       write()    what is seen is written into the shot (a pose is a pose: it can go into the library)
     film(f, l)  a film that runs by itself (CINE84) can be asked for any of its seconds, also those nobody has seen yet
   Nothing of this runs for somebody who only plays: it comes with the studio (HH.studio16), and that comes only when the cheat word or the developer tools are on. */
HH.tape16 = (() => {
  'use strict';
  const S = HH.photo16; const M = { err: null, rec: true, on: false, hz: 10, most: 240, t: 0, playing: false, speed: 1, lens: true, now: null, marks: [], ms: 0 }; if (!S || !S.open) return M;
  const { sin, cos, min, max, hypot, atan2, abs, PI, floor, round, sqrt } = Math, RAD = PI / 180, cl = (v, a, b) => v < a ? a : v > b ? b : v, f3 = v => +v.toFixed(3), f4 = v => +v.toFixed(4), wrap = a => atan2(sin(a), cos(a)), copy = o => o === undefined ? o : JSON.parse(JSON.stringify(o));
  const bad = (w, e) => { if (!M.err) { M.err = w + ': ' + String(e && e.stack || e).slice(0, 500); try { logErr(M.err, 'tape16'); } catch (_) {} } };
  const N = 56, QN = S.QN, PAR = RIG97.par, FACE = ['lid', 'jaw', 'smile', 'brow', 'browIn', 'wide', 'pucker', 'gx', 'gy'];

  /* ---------- keeping ---------- */
  const R = [], POOL = []; M.R = R; let take = null, ran = null, rb = null, last = 0, clock = 0, due = 0; const GUEST = new Map(), NAMES = new WeakMap(), FACES = new Map();
  const I3 = new Float64Array(9), L4 = new Float64Array(16), B4 = new Float64Array(16), Q8 = new Float32Array(QN);
  /* o = inverse of a (its upper 3 by 3 and its place) times b */
  function under(o, a, b) { const a0 = a[0], a1 = a[1], a2 = a[2], a4 = a[4], a5 = a[5], a6 = a[6], a8 = a[8], a9 = a[9], a10 = a[10], c0 = a5 * a10 - a6 * a9, c1 = a2 * a9 - a1 * a10, c2 = a1 * a6 - a2 * a5, d = a0 * c0 + a4 * c1 + a8 * c2, k = d ? 1 / d : 0; I3[0] = c0 * k; I3[1] = c1 * k; I3[2] = c2 * k; I3[3] = (a6 * a8 - a4 * a10) * k; I3[4] = (a0 * a10 - a2 * a8) * k; I3[5] = (a2 * a4 - a0 * a6) * k; I3[6] = (a4 * a9 - a5 * a8) * k; I3[7] = (a1 * a8 - a0 * a9) * k; I3[8] = (a0 * a5 - a1 * a4) * k;
    for (let c = 0; c < 4; c++) { const x = b[c * 4] - (c === 3 ? a[12] : 0), y = b[c * 4 + 1] - (c === 3 ? a[13] : 0), z = b[c * 4 + 2] - (c === 3 ? a[14] : 0); for (let r = 0; r < 3; r++) o[c * 4 + r] = I3[r] * x + I3[3 + r] * y + I3[6 + r] * z; } return o; }
  /* the body as it was drawn: from the matrices that went to the graphics chip, so that whatever had a hand in the pose (feet on the ground, a crawl, a blow) is in it */
  function body(p, base, D) { const W = HM.w, sx = hypot(base[0], base[1], base[2]), sy = hypot(base[4], base[5], base[6]), c = cos(p.yaw), s = sin(p.yaw); B4[0] = c * sx; B4[1] = 0; B4[2] = -s * sx; B4[4] = 0; B4[5] = sy; B4[6] = 0; B4[8] = s * sx; B4[9] = 0; B4[10] = c * sx; B4[12] = p.x; B4[13] = p.y; B4[14] = p.z;
    for (let i = 0; i < N; i++) { under(L4, PAR[i] < 0 ? B4 : W[PAR[i]], W[i]); S.quat(Q8, i * 4, L4); if (i === 0) { const l = D.legLen || 1; Q8[N * 4] = L4[12] / l; Q8[N * 4 + 1] = L4[13] / l; Q8[N * 4 + 2] = L4[14] / l; } } const q = POOL.pop() || new Int16Array(QN); for (let i = 0; i < QN; i++) q[i] = round(cl(Q8[i], i < N * 4 ? -1 : -3.99, i < N * 4 ? 1 : 3.99) * (i < N * 4 ? 32767 : 8192)); return q; }
  const nameOf = dn => { let n = NAMES.get(dn); if (n) return n; for (const a of C117.cast) if (a.dna === dn) { n = { who: a.who, e: null }; for (const e of ents) if (e && e.v && e.v.name === a.who) n.e = e; break; } if (!n && typeof playerDNA === 'function' && playerDNA() === dn) n = { who: 'player', e: null }; if (!n) for (const e of ents) { let d = null; try { d = e && e.v && dnaOf(e); } catch (_) {} if (d === dn) { n = { who: e.v.name, e }; break; } } if (!n) n = { who: 'Somebody', e: null }; NAMES.set(dn, n); return n; };
  const same = (a, b) => { if (a === b) return true; if (!a || !b) return false; const k = Object.keys(a); if (k.length !== Object.keys(b).length) return false; for (const n of k) if (a[n] !== b[n]) return false; return true; }, sameM = (a, b) => { for (let i = 0; i < 16; i++) if (a[i] !== b[i]) return false; return true; };
  const WORN = ['held', 'hat', 'scarf', 'scarfC', 'pale', 'grip16', 'swimmer16', 'fight', 'wet16'];
  function person(dn, age, ok, eff, x, y, z, yaw, o, D) { const s = take, uid = String(dn.uid ?? 'x'); let n = 0; for (const p of s.people) if (p.uid === uid) n++; const k = uid + (n ? '#' + n : ''), p = { k, uid, x, y, z, yaw: yaw || 0, q: null, f: null, w: null, eyes: !!(o && o.eyes16), sit: typeof SUPPERMAT16 !== 'undefined' && SUPPERMAT16.low && SUPPERMAT16.uid === dn.uid ? SUPPERMAT16.sit : -1 }; p.q = body(p, rb, D);
    if (!GUEST.has(uid)) { const m = nameOf(dn); GUEST.set(uid, { dna: dn, age, who: m.who, e: m.e }); } const a = C117.cast.find(c => c.dna === dn && c.x === x && c.z === z), w = {}; if (ok && ok !== 'everyday') w.ok = ok; if (eff) w.eff = eff; if (a) for (const f of WORN) if (a[f] != null && a[f] !== false) w[f] = a[f]; if (o && o.held16 && !w.held) w.held = o.held16; if (o && o.corpse63) w.corpse16 = true; const f = FACES.get(dn); if (f) p.f = Float32Array.from(f); if (o && o.face) { const h = w.old = Object.assign({}, o.face); delete h.lx; delete h.ly; /* the head has turned already */ }
    const b = R.length && R[R.length - 1].people.find(q => q.k === k); p.w = b && same(b.w, w) ? b.w : w; s.people.push(p); }
  { const was = poseBones; poseBones = function (base, D, dn) { const r = was.apply(this, arguments); if (take) { ran = dn; rb = base; take.D = D; } return r; }; }
  { const was = drawHumanMesh; drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, an, mv, t, o) { if (!take || C117.depth !== 1 || L116.refl) return was.apply(this, arguments); ran = null; const r = was.apply(this, arguments); if (ran === dn && dn) try { person(dn, age, ok, eff, x, y, z, yaw, o, take.D); } catch (e) { bad('person', e); } return r; }; }
  { const L = typeof LEADSKIN16 !== 'undefined' && LEADSKIN16; if (L && L.read) { const was = L.read; L.read = function (f, d) { const r = was.apply(this, arguments); if (take) { let a = FACES.get(d); if (!a) FACES.set(d, a = new Float32Array(FACE.length)); for (let i = 0; i < FACE.length; i++) a[i] = f[FACE[i]] || 0; } return r; }; } }
  { const was = viewM; viewM = function (o, x, y, z, yaw, pitch) { if (take && !take.cam && o === mView && C117.depth === 1 && !L116.refl) take.cam = [x, y, z, yaw, pitch, 2 * Math.atan(1 / mProj[5]) / RAD]; return was.apply(this, arguments); }; }
  /* what a scene itself put there, apart from what is always there (the ships at their moorings) */
  { const was = c117Shot; c117Shot = function () { const s = was.apply(this, arguments); if (!take || S.on || !s) return s; const w = Object.create(s); w.act117 = (u, t) => { const q0 = C117.q.length, l0 = C117.lights.length, st = s.act117(u, t, s), T = take; if (T) { T.items = things(C117.q, q0); T.lights = C117.lights.slice(l0); T.st = st ? Object.assign({}, st) : null; } return st; }; return w; }; }
  function things(q, i0) { const was = R.length ? R[R.length - 1].items : [], o = [], n = {}; for (let i = i0; i < q.length; i++) { const a = q[i], j = n[a.m] = (n[a.m] || 0) + 1, k = a.m + '#' + j, b = was[o.length]; o.push(b && b.k === k && sameM(b.q.M, a.M) && b.q.a === a.a ? b : { k, q: a }); } return o; }
  const live = () => { try { return !S.on && M.rec && running && !(HH.titleShore16 && HH.titleShore16.live) && (lisunaOpening.poll ? !(HH.story16 && HH.story16.open) : !paused && !inMenu && !IN.on && !CAS.on); } catch (_) { return false; } };
  let force = false; HH.on('render:before', () => { if (C117.depth || S.on) return; const t = Date.now(), dt = min(250, t - last); last = t; if (!force) { if (!live()) return; clock += dt / 1000; if (clock < due) return; } due = clock + 1 / M.hz - .005; take = { t: clock, cam: null, people: [], items: [], lights: [], st: null }; }, { id: 'render:before@tape16', owner: 'claudeA', order: -100002, stage: 'render#light116' });
  HH.on('render:after', () => { const s = take; if (!s || C117.depth !== 1 || L116.refl) return; take = null; s.D = null; if (!s.cam) return; s.tod = tod; s.rain = WX.r; s.fog = WX.fog; s.kind = WX.kind; s.at = [P.x, P.y, P.z]; s.say = words(); R.push(s); while (R.length > 2 && s.t - R[0].t > M.most) for (const p of R.shift().people) if (POOL.length < 400) POOL.push(p.q); }, { id: 'render:after@tape16', owner: 'claudeA', order: 99990, stage: 'render#light116' });
  /* what was being said */
  function words() { let s = ''; try { const a = document.querySelector('#lisunaNight article p'); s = a && a.isConnected && a.offsetParent !== null ? a.textContent : CINE84.on ? CINE84.shots[CINE84.i]?.caption || '' : ''; } catch (_) {} s = s.trim(); const b = R.length && R[R.length - 1].say; return b === s ? b : s; }
  HH.on('startGame:before', () => { M.clear(); }, { id: 'startGame@tape16', owner: 'claudeA', order: -20021 });
  M.clear = () => { R.length = 0; GUEST.clear(); FACES.clear(); M.on = false; M.now = null; M.playing = false; clock = due = 0; };

  /* ---------- finding a moment ---------- */
  M.from = () => R.length ? R[0].t : 0; M.to = () => R.length ? R[R.length - 1].t : 0; M.has = () => R.length > 0;
  const at = t => { let a = 0, b = R.length - 1; while (a < b) { const m = a + b + 1 >> 1; if (R[m].t <= t) a = m; else b = m - 1; } return a; };
  /* two pictures with a cut, a jump or a break between them are not blended */
  const cut = (a, b) => !b || b.t - a.t > .45 || hypot(a.cam[0] - b.cam[0], a.cam[1] - b.cam[1], a.cam[2] - b.cam[2]) > 1.2 || abs(wrap(a.cam[3] - b.cam[3])) > .6;
  M.cuts = () => { const o = []; for (let i = 1; i < R.length; i++) if (cut(R[i - 1], R[i])) o.push(R[i].t); return o; };
  M.lines = () => { const o = []; let w = ''; for (const s of R) { if (s.say !== w && s.say) o.push({ t: s.t, say: s.say }); w = s.say; } return o; };
  /* somebody who was behind the lens for a while is where they were last drawn */
  const near = (k, i) => { for (let d = 0; d < 40; d++) { const a = R[i - d], p = a && a.people.find(q => q.k === k); if (p) return p; const b = R[i + d], r = b && b.people.find(q => q.k === k); if (r) return r; } return null; };
  function blend(o, a, b, u) { for (let i = 0; i < N * 4; i += 4) { const s = a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0 ? -1 : 1; let l = 0; for (let j = 0; j < 4; j++) { const v = a[i + j] + (b[i + j] * s - a[i + j]) * u; o[i + j] = v; l += v * v; } l = 1 / (sqrt(l) || 1); for (let j = 0; j < 4; j++) o[i + j] *= l; } for (let i = N * 4; i < QN; i++) o[i] = (a[i] + (b[i] - a[i]) * u) / 8192; return o; }

  /* ---------- the moment as a shot ---------- */
  const WAS = new WeakMap(), IDS = new Map(), V = [0, 0, 0], put3 = (o, w) => { S.toShot(V, w); o[0] = f4(V[0]); o[1] = f4(V[1]); o[2] = f4(V[2]); return o; };
  const camOf = (a, b, u) => { const c = a.cam, d = b ? b.cam : c, y = c[3] + wrap(d[3] - c[3]) * (b ? u : 0), m = i => c[i] + (d[i] - c[i]) * (b ? u : 0); return [m(0), m(1), m(2), y, m(4), m(5)]; };
  M.shot = () => { if (!R.length) return null; const s = R[R.length - 1], c = s.cam, q = { v: 1, name: 'moment', place: { x: f3(s.at[0]), z: f3(s.at[2]), yaw: f4(c[3]) }, tape: true, lampsOnly: false, cam: { p: [0, 1.6, 0], yaw: 0, pitch: 0, roll: 0, fov: f3(c[5]), focus: 3, f: 5.6, view: 'set' }, people: [], things: [], weather: {} }; M.t = s.t; M.on = true; M.lens = true; M.playing = false; IDS.clear(); return q; };
  const idFor = (list, n) => { let q = n, j = 2; while (list.some(e => e.id === q)) q = n + ' ' + j++; return q; };
  /* what the tape wrote last is remembered: whatever is different now was done by hand, and is carried along */
  const moved = (it, x, y, z, yaw) => { const w = WAS.get(it), p = it.p; if (w) { if (abs(p[0] - w[0]) + abs(p[1] - w[1]) + abs(p[2] - w[2]) > 2e-3) { w[4] += p[0] - w[0]; w[5] += p[1] - w[1]; w[6] += p[2] - w[2]; } if (yaw !== undefined && abs((it.yaw || 0) - w[3]) > .02) w[7] += (it.yaw || 0) - w[3]; } const n = w || [0, 0, 0, 0, 0, 0, 0, 0]; p[0] = n[0] = f4(x + n[4]); p[1] = n[1] = f4(y + n[5]); p[2] = n[2] = f4(z + n[6]); if (yaw !== undefined) it.yaw = n[3] = f3(yaw + n[7]); if (!w) WAS.set(it, n); return n; };
  const KEPT = { tod: undefined, rain: 0, fog: 0, kind: '' };
  M.put = t => {
    if (!R.length || !S.on || !M.on || !S.shot.tape) return; const t0 = performance.now(); M.t = cl(t, M.from(), M.to()); const i = at(M.t), a = R[i], n = R[i + 1], b = n && !cut(a, n) ? n : null, u = b ? cl((M.t - a.t) / (b.t - a.t), 0, 1) : 0, q = S.shot; M.now = a; let fresh = false;
    /* the lens of the scene, until somebody takes the camera into their own hands */
    if (M.lens) { const c = camOf(a, b, u), k = q.cam; put3(k.p, c); k.yaw = f3(wrap(c[3] - S.o.yaw) / RAD); k.pitch = f3(c[4] / RAD); k.fov = f3(c[5]); k.view = 'set'; }
    if (q.tod == null && q.hour == null || q.tod === KEPT.tod) { q.tod = KEPT.tod = a.tod; q.hour = null; } const w = q.weather; for (const [f, v] of [['rain', a.rain], ['fog', a.fog], ['kind', a.kind]]) if (w[f] === undefined || w[f] === KEPT[f]) w[f] = KEPT[f] = v;
    /* people */
    for (const p of a.people) if (!q.people.some(e => e.tape === p.k)) { const g = GUEST.get(p.uid) || { who: 'Somebody' }, e = { who: g.who, id: idFor(q.people, S.sayName ? S.sayName(g.who) : g.who), tape: p.k, p: [0, 0, 0], yaw: 0 }; q.people.push(e); fresh = true; } if (fresh) { S.dress(); }
    for (const c of S.cast) { const e = c.p; if (!e.tape) continue; const p = a.people.find(r => r.k === e.tape) || near(e.tape, i); if (!p) { if (!e.gone) { e.gone = true; e.off = true; } continue; } if (e.gone) { delete e.gone; e.off = false; } const r = b && b.people.find(x => x.k === e.tape), k = r ? u : 0, m = (x, y) => x + (y - x) * k; put3(V3, [m(p.x, r ? r.x : 0), m(p.y, r ? r.y : 0), m(p.z, r ? r.z : 0)]); moved(e, V3[0], V3[1], V3[2], wrap(p.yaw + (r ? wrap(r.yaw - p.yaw) * k : 0) - S.o.yaw) / RAD);
      c.base = blend(c.base || new Float32Array(QN), p.q, r ? r.q : p.q, k); e.sit = p.sit; c.tapeEyes = p.eyes && M.lens; if (c.opt) c.opt.eyes16 = c.tapeEyes || q.cam.view === 'first' && c.opt.eyes16 ? true : undefined;
      if (p.w !== c.worn) { c.worn = p.w; for (const f of [...WORN, 'ok', 'eff', 'corpse16', 'old']) { const v = p.w[f]; if (v != null) { e[f] = v; if (c.opt && f !== 'old') c.opt[f] = v; } else if (e[f] != null) { delete e[f]; if (c.opt) delete c.opt[f]; } } }
      if (p.f && !e.handFace) { const F = e.face && typeof e.face === 'object' ? e.face : (e.face = {}), W = WAS.get(e), z = r && r.f; if (W.f && FACE.some((n, j) => abs((F[n] || 0) - W.f[j]) > .004)) e.handFace = true; else { W.f = W.f || new Float32Array(FACE.length); for (let j = 0; j < FACE.length; j++) { const v = p.f[j] + (z ? (z[j] - p.f[j]) * k : 0); F[FACE[j]] = c.look[FACE[j]] = W.f[j] = f3(v); } } } }
    /* things */
    for (const it of a.items) if (!q.things.some(e => e.tape === it.k)) { const g = it.q, o = {}; for (const f of ['tint', 'em', 'a', 'add', 'bl', 'amb', 'sunF', 'cast']) if (g[f] !== undefined) o[f] = g[f]; q.things.push({ m: g.m, id: idFor(q.things, g.m), tape: it.k, p: [0, 0, 0], M: null, o }); }
    for (const e of q.things) { if (!e.tape) continue; const j = a.items.findIndex(x => x.k === e.tape), it = a.items[j]; if (!it) { if (!e.gone) { e.gone = true; e.off = true; } continue; } if (e.gone) { delete e.gone; e.off = false; } const r = b && b.items[j] && b.items[j].k === e.tape ? b.items[j] : null, A = it.q.M; let G = A; if (r && r !== it && u > 0) { G = new Float32Array(16); for (let z = 0; z < 16; z++) G[z] = A[z] + (r.q.M[z] - A[z]) * u; } e.M = G; put3(V3, [G[12], G[13], G[14]]); moved(e, V3[0], V3[1], V3[2]); if (it.q.a !== undefined) e.o.a = it.q.a; if (it.q.tint) e.o.tint = it.q.tint; }
    M.ms = performance.now() - t0; const c = S.seen().p; S.toWorld(V3, c); if (hypot(V3[0] - P.x, V3[2] - P.z) > 3) S.go();
  }; const V3 = [0, 0, 0];
  /* what a scene lights and asks of the picture (stage() in 01 asks for it) */
  M.lights = () => M.on && M.now && S.shot.tape ? M.now.lights : S.shot.live ? S.shot.live.L : null; M.stage = () => M.on && M.now && S.shot.tape ? M.now.st : S.shot.live ? S.shot.live.st : null; M.middle = () => M.on && M.now && S.shot.tape ? M.now.at : null; M.guest = k => { const g = GUEST.get(String(k).replace(/#\d+$/, '')); return g || null; };
  /* the shot by itself, without the tape: every pose written out, the lights and the things with it */
  M.write = () => { if (!M.on || !S.on || !S.shot.tape) return; for (const c of S.cast) if (c.p.tape && c.base) { const s = S.pack(c.base); if (c.p.b !== s) c.p.b = s; } const s = M.now; if (!s) return; for (const e of S.shot.things) if (e.M) e.M = Array.from(e.M, f4); const st = {}; for (const k in s.st || {}) { const v = s.st[k]; if (k !== 'tod' && k !== 'lens16' && (typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string' || Array.isArray(v) || v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype && JSON.stringify(v).length < 400)) st[k] = copy(v); } S.shot.live = { L: s.lights.map(l => ({ x: f3(l.x), y: f3(l.y), z: f3(l.z), r: f3(l.r), c: Array.from(l.c, f3), i: f3(l.i), ph: 0 })), st }; };
  M.seek = t => { M.put(t); }; M.settle = () => M.write();

  /* ---------- as it was ---------- */
  let lt = 0, done = null; M.play = o => { if (!M.on) return; o = o || {}; if (M.t >= M.to() - .05) M.put(M.from()); M.speed = o.speed || M.speed || 1; M.end = o.to || null; M.playing = true; lt = Date.now(); return new Promise(r => { done = r; }); }; M.stop = () => { if (!M.playing) return; M.playing = false; M.write(); const d = done; done = null; if (d) d(); if (M.changed) M.changed(); };
  S.before.push(() => { if (!M.on || !M.playing || S.busy) return; const t = Date.now(), dt = min(.2, (t - lt) / 1000); lt = t; const to = M.end != null ? M.end : M.to(); M.put(min(to, M.t + dt * M.speed)); if (M.t >= to - 1e-3) M.stop(); });
  S.dressed.push(() => { if (M.on && S.on && !putting) { putting = true; try { M.put(M.t); } catch (e) { bad('dressed', e); } finally { putting = false; } } }); let putting = false;
  S.closing.push(() => { M.playing = false; M.on = false; M.now = null; KEPT.tod = undefined; });

  /* one picture more, now: the moment in which the studio is opened */
  M.grab = at0 => { const on = S.on, n = R.length; S.on = false; if (at0 != null) clock = at0; else if (n) clock = max(clock, R[n - 1].t + .02); force = true; try { HU.builds = 0; render(); } catch (e) { bad('grab', e); } finally { force = false; take = null; S.on = on; } return R.length > n || n > 0 && clock - R[R.length - 1].t < .5; };

  /* ---------- a film can be asked for any second ---------- */
  M.film = () => { try { if (!CINE84.on || CINE84.opts.next) return null; let t = 0; const L = CINE84.shots.map(s => { const o = { t, d: s.dur, say: s.caption || '', tag: s.tag }; t += s.dur; return o; }); return { L, len: t, at: L[CINE84.i] ? L[CINE84.i].t + CINE84.st : 0 }; } catch (_) { return null; } };
  /* the whole film taken down, a picture every half second or closer: then it is a tape like any other */
  M.wind = async (tell, hz) => { const F = M.film(); if (!F) return false; const i0 = CINE84.i, s0 = CINE84.st, k = hz || 5, _ = 0; R.length = 0; clock = 0; try { for (let i = 0; i < F.L.length; i++) for (let u = 0; u < F.L[i].d - .02; u += 1 / k) { CINE84.i = i; CINE84.st = u; CINE84.cur = cine84Frame(); M.grab(F.L[i].t + u); if (tell) tell(clock / F.len); await new Promise(r => setTimeout(r, 0)); } } finally { CINE84.i = i0; CINE84.st = s0; CINE84.cur = cine84Frame(); clock = F.at; } return true; };
  return M;
})();
/* ===================== [MISSION TAPE 16] END ===================== */
