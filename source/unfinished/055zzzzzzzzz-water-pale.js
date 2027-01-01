/* ===================== [WATER PALE 16] THE PALE ONES OF THE STREAM UNDER LISUNA'S VILLAGE · owner claude1 · HH.waterPale16 =====================
   NOT FINISHED (1 Jan 2027, work sheet row 100): written and read by the machine, never yet seen or played. It needs PALEMADE16 and HH.paleMouths16 of row 99 (without them it does nothing), 055zzzzzz7-strokes.js beside this file (the two ways
   they swim: 'glide' and 'hang') and water-pale/pale-made.patch on 055zzzzzzze-pale-made.js (washed skin, flat hair, white eyes). Next steps: docs/RIVER-TUBE-HANDOFF.md, "The water Pale".
   What: a handful of Pale Ones live in the dark along the stream deep under the village, in its hall and its four homes. They cannot see there, so they listen: to a foot in the water, a run, a stone that rolls. And they click their
   tongues and hear the rock, and you, in what comes back. In the water they are quick and nearly without a sound, on land slow and heavy. They look for you where they last heard you, not where you are. Stand still and they lose you;
   stand still with your back to the rock and the click finds only rock. Fire drives them under.
   Why: Jessie, 31 Dec 2026: "Add pale ones for this specific region, and they're like gonna be like water pale ones. Like they're gonna be really good with swimming. Navigating dark spaces. Like they are gonna be crazy."
   Research (docs/research/RIVER-TUBE.md, "The people of the stream"):
     [S] people find their way by clicks of the tongue, about 3 thousandths of a second each, strongest at 2 to 4 thousand hertz; who stands apart from a wall is found, who stands against it is not; more clicks are made the harder a thing is to tell.
     [S] skin long in water goes pale and wrinkles at fingers and toes, by nerves and not by soaking. [S] hair in water lies flat.
     [G] the numbers of hearing and speed below; that hunger did to them what it did to all the Pale (055zzq).
   How: they are made like every Pale One (PALEMADE16, the character customization) and rest in the poses of those at the mouths (055zzzzzzzzk8, its `test` table). Between rest and a strike they are led from here; the strike itself is the game's own.
   Frame rules: nothing below 74 m; nobody within 46 m of the stream: one look at three numbers. Nothing new per frame. At most five on a computer, three on a phone.
   Saves: who died, when, and whose people they are. Optional. */
HH.waterPale16 = (() => {
  const { min, max, abs, hypot, floor, atan2, sin, cos } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const M = { on: !/[?&]waterpale=off/.test(location.search), err: null, live: new Map(), by: new Map(), gone: {}, who: {}, noise: 0, made: 0, stats: {}, heard: null }, MO = HH.paleMouths16;
  if (!M.on || typeof PALEMADE16 === 'undefined' || !MO || !HH.deep16 || typeof CAVES16 === 'undefined') { M.on = false; return M; }
  const bad = (w, e) => { if (!M.err) { M.err = w + ' ' + String(e && e.stack || e).slice(0, 400); try { logErr(M.err, 'waterPale16'); } catch (_) {} } };
  const h = (a, b, s) => hash2(a | 0, b | 0, s), phone = () => typeof PERF101 !== 'undefined' && PERF101.phone || /iPhone|iPad|Android|CrOS/.test(navigator.userAgent);
  const UID = 9136000, NEAR = 46, FAR = 56, EMPTY = 9, STAY = 20, R = HH.deep16, rock = (x, y, z) => CAVEROCK16.field(x, y, z), floorAt = (x, y, z) => { for (const u of [.4, -.4, 1.1]) { const v = CAVEROCK16.floorAt(x, y + u, z); if (v !== null) return v; } return null; };

  /* ---------- 1. where: the line of the stream from the chamber to the spring, the pool, the homes, the banks ---------- */
  const W = { key: '', P: [], home: [], land: null, n: 0, x: 0, z: 0, r: 0 };   /* P: points in the water [x, z, floor, level] */
  function place() {
    const Q = CAVES16.river, k = SEED + ':' + (CAVES16.gen | 0) + ':' + (HH.caveHomes16 && HH.caveHomes16.homes.length); if (k === W.key) return W.P.length > 3; W.key = k; drop(); W.P.length = 0; W.home.length = 0; W.land = null; if (!CAVES16.on || !Q || !Q.path) return false;
    for (let i = 1; i < Q.path.length; i++) { const [x, z, f] = Q.path[i]; let b = null, bd = 9; for (let a = -1.5; a <= 1.5; a += .5) for (let c = -1.5; c <= 1.5; c += .5) if (waterAt(x + a, f + .5, z + c) && hypot(a, c) < bd && rock(x + a, f + .6, z + c) < .25) { b = [x + a, z + c, f, f + .88]; bd = hypot(a, c); } if (b) W.P.push(b); }
    const H = CAVES16.hall; if (H && H.pool) W.pool = [H.pool.x, H.pool.z, H.f - 1, H.f - .12]; else W.pool = null;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of W.P) { x0 = min(x0, p[0]); x1 = max(x1, p[0]); z0 = min(z0, p[1]); z1 = max(z1, p[1]); } W.x = (x0 + x1) / 2; W.z = (z0 + z1) / 2; W.r = hypot(x1 - x0, z1 - z0) / 2;
    if (H) { const m = { i: 90, x: H.x, z: H.z, f: H.back ?? H.f + 1, dx: 0, dz: 0, seats: null, in: [], out: [], cells: null }; try { MO.flood(m); W.land = m; } catch (e) { bad('flood', e); } }
    /* places to sit: on the bed or by the cold hearth of each home; without a hall, on the banks */
    const C = HH.caveHomes16; if (C && C.homes) for (const p of C.homes) { const q = p._ch, a = q.gap + 2.2, r = q.r - .85, c = cos(p._wk16 ? p._wk16.a : q.yaw || 0), n = sin(p._wk16 ? p._wk16.a : q.yaw || 0), X = sin(a) * r * .5, Z = cos(a) * r * .5; W.home.push(seatAt(p.cx + c * X + n * Z, p.cz - n * X + c * Z, p.y, atan2(-(p.lx - p.cx), -(p.lz - p.cz)))); }
    for (const b of CAVES16.banks || []) { const s = seatAt(b.x, b.z, b.f, h(b.x, b.z, 7) * 6.28); if (s) (W.bank || (W.bank = [])).push(s); }
    W.home = W.home.filter(Boolean); W.n = (phone() ? 3 : 5); return W.P.length > 3;
  }
  function seatAt(x, z, y, yaw) { if (!Number.isFinite(y)) return null; for (let r = 0; r < 1.4; r += .25) for (let k = 0; k < (r ? 8 : 1); k++) { const X = x + cos(k * .785) * r, Z = z + sin(k * .785) * r, f = floorAt(X, y, Z); if (f === null || waterAt(X, f + .15, Z) || rock(X, f + .6, Z) > .3 || rock(X, f + 1.2, Z) > .4) continue; return { x: X, y: f, z: Z, yaw }; } return null; }
  const nearest = (x, z) => { let b = -1, d = 1e9; for (let i = 0; i < W.P.length; i++) { const p = W.P[i], q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) { d = q; b = i; } } M.nd = Math.sqrt(d); return b; };
  const level = (x, z) => { const i = nearest(x, z); return i < 0 ? -99 : W.P[i][3]; }, wetAt = (x, y, z) => waterAt(x, y + .35, z);

  /* ---------- 2. who ---------- */
  function slot(i) {
    const k = 'w' + i, g = M.gone[k], gen = (g ? g[1] : 0) + floor(((dayCount || 1) + floor(h(3, i, 19) * STAY)) / STAY); if (g && g[0] && dayCount - g[0] < EMPTY) return null; let w = M.who[k]; if (!w || w[0] !== gen) w = M.who[k] = [gen, PALEMADE16.people(SEED * 37 + i * 149 + gen * 6151)];
    const H = h(i * 23 + 5, gen * 89, 907); return { k, gen, people: w[1], uid: UID + i + gen % 90 * 20, mind: H < .55 ? 1 : H < .86 ? 3 : 6, hunger: h(i, gen, 43) };
  }
  /* where each of them keeps to: 0 hangs in the pool, 1 and 2 sit at home, 3 goes up and down the stream, 4 squats upstream */
  const ROLE = ['hang', 'home', 'swim', 'home', 'bank'];
  function put(i) {
    const s = slot(i); if (!s) return false; let role = ROLE[i], x, y, z, yaw = 0, seat = null, at = 0; const H = W.home, n = W.P.length;
    if (role === 'hang' && !W.pool) role = 'swim'; if (role === 'home') { seat = H.length ? H[(i === 1 ? 0 : 2) % H.length] : null; if (!seat) role = 'swim'; } if (role === 'bank') { const L = W.bank; seat = L && L.length ? L[floor(h(i, s.gen, 51) * L.length)] : null; if (!seat) role = 'swim'; }
    if (seat) { x = seat.x; y = seat.y; z = seat.z; yaw = seat.yaw; } else if (role === 'hang') { [x, z, y] = W.pool; yaw = h(i, s.gen, 52) * 6.28; } else { at = floor(h(i, s.gen, 53) * (n - 2)) + 1; for (let k = 0; k < n && hypot(W.P[at][0] - P.x, W.P[at][1] - P.z) < 12; k++) at = (at + 3) % n; [x, z, y] = W.P[at]; }
    const d = hypot(P.x - x, P.z - z); if (d > NEAR + 4 || d < 10 && M.warm && !outOfView(x, z)) return false;
    const e = spawnMob('husk', x, y + .02, z); e.yaw = yaw; e.hostile = false; e.watch = 'water17'; e.sm = 'watch'; e.smT = 99; e.hp = e.def.hp; const REST = MO.REST, rest = REST[role === 'bank' ? 0 : floor(h(i, s.gen, 54) * 2) * 4 % REST.length];
    e.water17 = { i, k: s.k, role, seat, rest, w: seat ? 1 : 0, head: 0, look: null, st: seat ? 'rest' : role, t: 3 + 5 * h(i, s.gen, 55), hunger: s.hunger, mind: s.mind, ear: 0, g: null, at, dir: h(i, s.gen, 56) < .5 ? 1 : -1, click: 1 + 3 * h(i, 1, 57), mad: 0, deep: 0, sw: { mode: role === 'hang' ? 'hang' : 'glide', ph: 0, s: null, native: 1, fast: 0, t: i * 7, cyc: 0, tilt: 0, pull: 0, up: 0 }, swims: !seat };
    cannibalDNA(e); e.cdna.uid = s.uid; delete e.cdna.castId; e.cdna.pale17 = { people: s.people, water: 1 }; try { PALEMADE16.give(e); } catch (x) { bad('give', x); } if (e.cdna.pale17) e.cdna.pale17.water = 1; try { tagThreat69(e, 'mouth17'); } catch (_) {}
    try { const q = recordPale71(e); if (q) { const g = e.cdna.pale17; q.identity.name = 'A Pale One of the stream'; q.identity.native63 = !g || g.people !== 'castilian'; q.identity.age = g && g.age || 30; q.mindBase72 = s.mind; } } catch (_) {}
    M.live.set(s.k, e); M.by.set(e.cdna.uid, e); MO.test.set(e.cdna.uid, e.water17); M.made++; return true;
  }
  function out(k, e) { M.live.delete(k); const u = e.cdna && e.cdna.uid; M.by.delete(u); MO.test.delete(u); const j = ents.indexOf(e); if (j >= 0) ents.splice(j, 1); }
  const held = e => e.carry || e.carried63 || e.hold63 || e._dyT !== undefined || CB.lock === e || CB.engaged === e || typeof PALE_FEEDING !== 'undefined' && PALE_FEEDING.active.has(e);
  function drop() { for (const [k, e] of [...M.live]) { e.dead = true; out(k, e); } M.warm = false; }
  const keepOut = () => { try { return !running || !hasEnemies() || bmOn || IN.on; } catch (_) { return true; } };
  let scan = 0, slowly = 0;
  function populate(dt) {
    scan -= dt; if (scan > 0) return; scan = .3; if (!place()) return; if (hypot(P.x - W.x, P.z - W.z) > W.r + FAR) { if (M.live.size) drop(); return; }
    for (const [k, e] of M.live) if (e.dead || !ents.includes(e)) { M.live.delete(k); M.by.delete(e.cdna && e.cdna.uid); MO.test.delete(e.cdna && e.cdna.uid); if (e.hp <= 0) { const g = M.gone[k]; M.gone[k] = [dayCount || 1, (g ? g[1] : 0) + 1]; } }
    /* they belong to the rock below: who walks in the village over their heads never wakes them, and they are not made for them */
    const below = CAVEROCK16.on && R.inCave(P.x, P.y + .6, P.z) >= 0; nearest(P.x, P.z); if (keepOut() || M.nd > FAR || !below && M.nd > 14) { if (M.live.size) for (const [k, e] of [...M.live]) if (!held(e)) out(k, e); M.warm = false; return; }
    if (PALEMADE16.fetch) PALEMADE16.fetch(); let busy = 0; for (let i = 0; i < W.n; i++) { const e = M.live.get('w' + i); if (!e) { if (!busy && below && put(i)) busy++; } else if (hypot(P.x - e.x, P.z - e.z) > FAR && !held(e)) out('w' + i, e); } if (!busy) { slowly += .3; if (slowly > 1.5) M.warm = true; } else slowly = 0;
  }

  /* ---------- 3. what there is to hear ----------
     0 nothing, 1 somebody running on rock. Water is louder than stone, and a fast arm in it louder still. Falls away in under a second when one stands still */
  let px = 0, pz = 0, quiet = 0;
  function listen(dt) {
    const v = dt > 0 ? min(8, hypot(P.x - px, P.z - pz) / dt) : 0; px = P.x; pz = P.z; const low = CB.crouch && !P.sprint, swim = typeof SW119 !== 'undefined' && SW119.swim; let n = v < .25 ? 0 : (low ? .10 : .30) + v * (low ? .03 : .11); if (P.inWater && v > .25) n += low ? .18 : .30; if (swim && v > .2 && SW119.mode === 'breast') n *= .6; if (CB.fight && CB.fight.st && CB.fight.st !== 'idle') n = max(n, .9); if (P.vy < -5) n = max(n, .8); n = min(1.3, n);
    M.noise = n > M.noise ? n : max(n, M.noise - dt * 1.6); quiet = M.noise < .08 ? quiet + dt : 0; M.quiet = quiet;
    if (M.noise > .12) { M.heard = M.heard || [0, 0, 0]; M.heard[0] = P.x; M.heard[1] = P.y; M.heard[2] = P.z; }
  }
  HH.on('tick:filter', (r, dt) => { try { if (running && !paused && M.on) { populate(min(dt || 0, .1)); if (M.live.size) listen(min(dt || 0, .1)); } } catch (x) { bad('tick', x); } return r; }, { id: 'waterPale16/tick', owner: 'claude1', order: 99461 });
  /* a back against the rock: what comes back from a click is the wall and not a person before it */
  const against = () => { for (let k = 0; k < 8; k++) if (rock(P.x + cos(k * .785) * .75, P.y + 1, P.z + sin(k * .785) * .75) > .45) return true; return false; };

  /* ---------- 4. the click ----------
     Two or three thousandths of a second, dry, with a lip behind it. The place's own echo (055zzzzzzz3) does the rest: it is in `master` */
  function click(e, t, f) { const q = fxPos(e.x, e.y + (t.swims ? .5 : 1.3), e.z); if (q.d > 34) return; M.stats.click = (M.stats.click | 0) + 1; const p = 2450 + (e.cdna.uid % 13) * 95; fxN({ t: 'bandpass', f: p, q: 3.2, d: .014, a: .0006, v: .34 * f, g: q.g, p: q.p }); fxN({ t: 'bandpass', f: p * .52, q: 2, d: .022, a: .001, v: .12 * f, g: q.g, p: q.p, dl: .0035 }); if (!t.toldAt || performance.now() - t.toldAt > 24000) { t.toldAt = performance.now(); if (q.d < 20) try { caption('[click] A tongue clicks in the dark'); } catch (_) {} } }
  function splash(e, k) { const q = fxPos(e.x, e.y + .5, e.z); if (q.d > 26) return; fxN({ t: 'lowpass', f: 900, f2: 240, d: .34, a: .02, v: .20 * k, g: q.g, p: q.p }); fxN({ t: 'bandpass', f: 1900, f2: 700, q: .8, d: .22, a: .01, v: .09 * k, g: q.g, p: q.p, dl: .05 }); }

  /* ---------- 5. what they do ---------- */
  const friend = e => { try { return phTrulyPale() || spares72(e); } catch (_) { return false; } }, fire = () => typeof TORCH16 !== 'undefined' && TORCH16.isLit() || P.brand16 > 0;
  const still = e => { e.dirx = e.dirz = e.wantSp = 0; };
  function turnTo(e, yaw, rate, dt) { let d = yaw - e.yaw; d -= Math.round(d / 6.283185) * 6.283185; e.yaw += d * min(1, rate * dt); }
  /* through the water to a point of it: along the line of the stream, straight when it is near. Returns how far it still is */
  function swim(e, t, gx, gz, sp, dt) {
    const a = nearest(e.x, e.z), off = M.nd, b = nearest(gx, gz), d = hypot(gx - e.x, gz - e.z); let x = gx, z = gz; if (a >= 0 && b >= 0 && abs(a - b) > 1 && d > 2.4) { const n = W.P[a + Math.sign(b - a)]; x = n[0]; z = n[1]; if (off > 2.2) { x = W.P[a][0]; z = W.P[a][1]; } }
    const l = hypot(x - e.x, z - e.z); if (l < .05) still(e); else { e.dirx = (x - e.x) / l; e.dirz = (z - e.z) / l; e.wantSp = sp / .6; } const want = W.P[a] ? W.P[a][2] + .04 : e.y; e.vy = cl((want - e.y) * 3, -1.5, 1.5); return d;
  }
  /* over land: the ground that can be walked (the flood of 055zzzzzzzzk8), or back to the water */
  function walk(e, x, z, sp, dt) { const m = W.land; if (!m || !m.cells) { steer(e, x, z, sp, dt); return; } const q = MO.cell(m, e.x, e.z), g = MO.cell(m, x, z); if (!q || !g || hypot(x - e.x, z - e.z) < 1.5) { steer(e, x, z, sp, dt); return; } const up = []; for (let b = g; b; b = b.p) up.push(b); let n = null; for (let c = q; c && !n; c = c.p) { const j = up.indexOf(c); if (j >= 0) n = j > 0 && c === q ? up[j - 1] : q.p; } n = n || g; steer(e, n[0] + .5, n[2] + .5, sp, dt); }
  /* into the water: on their feet, down on the knees, and then forward */
  function dive(e, t) { if (t.swims) return; t.swims = true; t.sw.up = 1; splash(e, 1); if (R.ring) R.ring(e.x, e.z, 1.4); }
  const bankOf = (e, t) => { const i = nearest(e.x, e.z); return i < 0 ? null : W.P[i]; };
  const brain = huskBrain;
  huskBrain = function (e, d, dx, dz, dt, lit, day) { const t = e.water17; if (!t || e.raid || e.fuse > 0) return brain.apply(this, arguments); try { if (typeof PALE_FEEDING !== 'undefined' && PALE_FEEDING.active.has(e)) { t.w = max(0, t.w - dt * 1.4); t.swims = false; return PALE_FEEDING.control(e, d, dx, dz, dt, lit, day); } return think(this, arguments, t, e, d, dx, dz, dt); } catch (x) { bad('brain', x); return brain.apply(this, arguments); } };
  function think(me, args, t, e, d, dx, dz, dt) {
    const S = t.sw, inW = wetAt(e.x, e.y, e.z), pal = friend(e), dy = abs(P.y - e.y); e.fade = 0; t.t -= dt; if (t.mad > 0) t.mad -= dt; if (e.prov > 0 || e.hurt > 0) { if (!(t.mad > 0)) { t.mad = 12; t.g = [P.x, P.z]; if (t.st !== 'hunt' && t.st !== 'strike') { t.st = 'hunt'; t.t = 9; } } }
    /* hearing: how far this much noise carries; rock round a corner takes half of it */
    const reach = M.noise < .05 ? 0 : (4 + 21 * M.noise) * (dy > 4 ? .5 : 1) * (.85 + .3 * h(e.cdna.uid % 991, 5, 5)); if (d < reach && !pal) { t.ear = min(1.4, t.ear + dt * (1.1 + 2.2 * (1 - d / reach))); if (M.heard) { t.g = t.g || [0, 0]; t.g[0] = M.heard[0]; t.g[1] = M.heard[2]; t.gt = 0; } } else t.ear = max(0, t.ear - dt * .22); t.gt = (t.gt || 0) + dt;
    /* the click: slow while nothing is there, quick when they close in. Whoever stands clear of the wall inside its range is found by it */
    t.click -= dt; if (t.click <= 0) { const near = t.st === 'hunt' || t.st === 'seek'; t.click = near ? max(.16, min(1, d * .10)) * (.8 + .4 * Math.random()) : t.st === 'rest' ? 6 + 9 * Math.random() : 2.2 + 3.4 * Math.random(); if (!(S.pull > .5) && t.st !== 'strike' && t.st !== 'shy' || Math.random() < .2) { click(e, t, near ? 1 : .7); if (!pal && d < (near ? 5.5 : 3.6) && dy < 2.5 && !P.headWater && !(quiet > .6 && against())) { t.ear = min(1.4, t.ear + .34); if (t.ear > .8) { t.g = t.g || [0, 0]; t.g[0] = P.x; t.g[1] = P.z; t.gt = 0; } } } }
    /* fire: they have not seen light in years. It drives them off and under, unless they are in a rage */
    const F = !pal && fire() && dy < 5 && d < (typeof TORCH16 !== 'undefined' && TORCH16.ST.raised ? 8.5 : 5.5); if (F && !(t.mad > 0) && t.st !== 'shy') { t.st = 'shy'; t.t = 5 + 4 * Math.random(); if (!t.swims) { /* hands up before the face, then away */ t.head = 0; } }
    const sits = t.st === 'rest'; t.w = cl(t.w + (sits ? dt / 1.3 : -dt / (t.st === 'hark' ? 1.5 : .9)) * (t.st === 'hark' && t.t > .5 ? 0 : 1), 0, 1); t.head = cl(t.head + (t.ear > .25 || t.st === 'hark' ? dt * 1.7 : -dt * .8), 0, 1); if (t.g && t.ear > .2) { let a = atan2(-(t.g[0] - e.x), -(t.g[1] - e.z)) - e.yaw; a -= Math.round(a / 6.283185) * 6.283185; t.look = a; } else t.look = null;
    e.watch = 'water17'; e.hostile = false;
    switch (t.st) {
      case 'rest': { still(e); const s = t.seat; if (!s) { t.st = 'swim'; break; } if (hypot(e.x - s.x, e.z - s.z) > .6 && !t.sit) { t.w = max(0, t.w - dt * 2); if (inW) leave(e, t, dt); walk(e, s.x, s.z, 1.0, dt); if (t.t < -20) t.sit = 1; break; } t.sit = 1; turnTo(e, s.yaw, 3, dt); if (t.ear > .55) { t.st = 'hark'; t.t = 1.8; t.sit = 0; } break; }
      case 'hark': { /* the head first: it turns an ear, not the eyes */ still(e); if (t.t <= 0 && t.w < .05) { t.st = t.ear > .5 || t.mad > 0 ? pal ? 'rest' : 'seek' : t.seat ? 'rest' : 'swim'; t.t = 9; } break; }
      case 'hang': { /* in the pool, nothing above the water but brow and eyes */ if (!inW) { t.st = 'swim'; break; } dive(e, t); S.mode = 'hang'; still(e); hold(e, W.pool, dt); if (t.ear > .2 && t.g) turnTo(e, atan2(-(t.g[0] - e.x), -(t.g[1] - e.z)), 1.4, dt); if (t.ear > .7) { t.st = 'seek'; t.t = 9; } break; }
      case 'swim': { /* up the stream and down again, a stop here and there */ const p = W.P[t.at] || W.P[0]; if (!inW && !t.swims) { const b = bankOf(e, t); if (b) walk(e, b[0], b[1], 1.0, dt); break; } dive(e, t); S.mode = t.wait > 0 ? 'hang' : 'glide'; if (t.wait > 0) { t.wait -= dt; still(e); hold(e, p, dt); } else if (swim(e, t, p[0], p[1], .8, dt) < .8) { if (h(t.at, e.cdna.uid % 97 + floor(e.t * .05), 60) < .22) t.wait = 2 + 4 * Math.random(); if (t.at + t.dir < 1 || t.at + t.dir > W.P.length - 2) t.dir = -t.dir; t.at += t.dir; } if (t.ear > .55) { t.st = 'seek'; t.t = 9; } break; }
      case 'seek': case 'hunt': {   /* to where it was heard last. In the water without a sound, the last stretch under it */
        const g = t.g; if (!g || t.ear <= 0 && t.gt > 7 && !(t.mad > 0)) { home(t); break; } if (pal) { home(t); break; } const wetG = waterAt(g[0], level(g[0], g[1]) - .4, g[1]), far = hypot(g[0] - e.x, g[1] - e.z); if (t.st === 'seek' && t.ear > .95) { t.st = 'hunt'; t.t = 8; }
        if (d < 2.5 && dy < 1.9 && (t.ear > .45 || t.mad > 0)) { t.st = 'strike'; t.t = 2.6 + Math.random() * 1.6; t.up0 = 0; break; }
        if (inW) { dive(e, t); S.mode = 'glide'; const b = wetG ? g : shore(g); if (b && swim(e, t, b[0], b[1], t.st === 'hunt' ? 2.5 : 1.5, dt) < .7 || !b) { if (wetG) { S.mode = 'hang'; still(e); if (t.gt > 3) t.ear = max(0, t.ear - dt * .3); } else if (t.hunger > .35 || t.mad > 0 || t.st === 'hunt') leave(e, t, dt, g); else { S.mode = 'hang'; still(e); } } }
        else { if (far > .7) walk(e, g[0], g[1], t.st === 'hunt' ? 1.9 : 1.15, dt); else { still(e); if (t.gt > 2.5) t.ear = max(0, t.ear - dt * .3); } if (d < 4 && t.ear > .5) faceTo(e, dx, dz, 4, dt); } break; }
      case 'strike': { /* out of the water, or the last step: the blow is the game's own */ if (t.swims) { leave(e, t, dt); still(e); faceTo(e, dx, dz, 7, dt); return false; } if (d > 3.6 || t.t <= 0 && !(e.wind > 0) || dy > 2.2) { t.st = 'hunt'; t.t = 6; break; } e.watch = null; e.hostile = true; if (e.sm === 'watch' || e.sm === 'probe') e.sm = 'attack'; return brain.apply(me, args); }
      case 'shy': { const b = bankOf(e, t); t.ear = min(t.ear, .9); if (!inW) { if (b) walk(e, b[0], b[1], 2.4, dt); } else { dive(e, t); const i = nearest(e.x, e.z), pi = nearest(P.x, P.z); let k = i + (i >= pi ? 2 : -2); if (k < 1 || k > W.P.length - 2) k = i; const p = W.P[k]; S.mode = d > 8 && !F ? 'hang' : 'glide'; if (S.mode === 'glide' && p) swim(e, t, p[0], p[1], 2.7, dt); else { still(e); turnTo(e, atan2(-dx, -dz), 2, dt); } } if (t.t <= 0 && !F) { t.st = t.g && t.gt < 6 ? 'seek' : 'swim'; if (t.st === 'swim') home(t); } break; }
    }
    if (t.swims && S.up > .35 && !t.leaving) S.mode = 'hang';
    /* the body in the water: where its surface is, how deep they go, the clock of the stroke */
    if (t.swims && inW) { const l = level(e.x, e.z), v = hypot(e.vx, e.vz); S.s = l - e.y; S.t += dt; S.ph = (S.ph + dt * (.22 + v * .30)) % 1; S.fast = v > 1.8 ? 1 : 0; const under = t.st === 'hunt' && d < 9 && d > 2.6 || F && t.st === 'shy'; S.pull += ((under ? 1 : 0) - S.pull) * min(1, dt * 2.4); S.up += ((t.rise ? 1 : 0) - S.up) * min(1, dt * 3.2); t.ring = (t.ring || 0) - dt; if (t.ring <= 0 && v > .3 && R.ring && d < 16) { t.ring = S.pull > .5 ? 1.1 : .55; R.ring(e.x - sin(e.yaw) * .45, e.z - cos(e.yaw) * .45, (S.pull > .5 ? .25 : .5) * min(1, v)); } } else if (t.swims && !inW) { t.swims = false; }
    if (!t.leaving) t.rise = 0; t.leaving = 0; return false;
  }
  const home = t => { t.g = null; t.ear = 0; t.t = 6; t.sit = 0; t.st = t.role === 'hang' && W.pool ? 'swim' : t.seat ? 'rest' : 'swim'; if (t.st === 'swim') t.at = cl(t.at || 1, 1, max(1, W.P.length - 2)); };
  /* hold a place in the current */
  function hold(e, p, dt) { if (!p) return; const d = hypot(p[0] - e.x, p[1] - e.z); if (d > .3) { e.dirx = (p[0] - e.x) / d; e.dirz = (p[1] - e.z) / d; e.wantSp = min(.5, d) / .6; } const q = p[2] + .04; e.vy = cl((q - e.y) * 3, -1.5, 1.5); }
  /* the place in the water nearest to a point on land */
  const B2 = [0, 0]; const shore = g => { const i = nearest(g[0], g[1]); if (i < 0) return null; B2[0] = W.P[i][0]; B2[1] = W.P[i][1]; return B2; };
  /* up and out: knees under, then on their feet, water running off, then a step */
  function leave(e, t, dt, g) { t.leaving = 1; if (!t.swims) { if (g) walk(e, g[0], g[1], 1.15, dt); return; } t.sw.mode = 'hang'; if (!t.rise) { t.rise = 1; splash(e, .8); R.ring && R.ring(e.x, e.z, 1.2); } if (t.sw.up > .93) { t.swims = false; t.rise = 0; t.sw.up = 0; } }

  /* ---------- 6. how they are drawn ---------- */
  { const was = cannibalDraw; cannibalDraw = function (e) { const t = e && e.water17; if (!t) return was.apply(this, arguments); const n = HU.q.length, r = was.apply(this, arguments); try { if (HU.q.length > n) { const q = HU.q[HU.q.length - 1]; if (q.e === e && q.o) q.o.swimmer16 = t.swims && !e.dead && !e._dyT ? t.sw : null; } } catch (x) { bad('draw', x); } return r; }; }
  { const was = paleState63; paleState63 = function (e) { const t = e && e.water17, r = was.apply(this, arguments); return t && (t.w > .35 || t.swims) && !(r && ['reaction', 'carry', 'snatch', 'feeding'].includes(r.phase)) ? M.idle : r; }; M.idle = { phase: 'idle', v: 0 }; }
  /* always wet: skin and hair shine, what they wear hangs dark on them */
  { const was = faceUniforms; faceUniforms = function (pr, dn) { const r = was.apply(this, arguments); if (dn && dn.pale17 && dn.pale17.water && pr && pr.u && pr.u.uBathWet) gl.uniform1f(pr.u.uBathWet, .9); return r; }; }

  /* ---------- 7. saves ---------- */
  HH.on('extSave:filter', d => { d.waterPale16 = { gone: M.gone, who: M.who }; if (d.director69 && d.director69.foes) d.director69.foes = d.director69.foes.filter(f => !(f && f.watch === 'water17')); return d; }, { id: 'waterPale16/save', owner: 'claude1', order: 99462 });
  HH.on('extLoad:filter', (r, d) => { drop(); M.gone = {}; M.who = {}; W.key = ''; const q = d && d.waterPale16; if (q) { for (const k in q.who || {}) if (Array.isArray(q.who[k]) && typeof q.who[k][1] === 'string') M.who[k] = [+q.who[k][0] || 0, q.who[k][1]]; for (const k in q.gone || {}) if (Array.isArray(q.gone[k])) M.gone[k] = [+q.gone[k][0] || 0, +q.gone[k][1] | 0]; } return r; }, { id: 'waterPale16/load', owner: 'claude1', order: 99462 });
  M.W = W; M.put = put; M.drop = drop; M.place = place; M.against = against; M.listen = listen; return M;
})();
if (typeof window !== 'undefined') window.WATERPALE16 = HH.waterPale16;
/* ===================== [WATER PALE 16] END ===================== */
