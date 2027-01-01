/* ===================== [THROW 16] BEGIN · owner claudeA · HH.throw16 =====================
   Jessie, 30 Dec 2026: "Also you should be able to pick up and throw stones at anytime".

   The stones are the ones that lie about (HH.loose16, 055zzzzzzzzd): the one you pick up is gone from where it lay, and the one you throw lies where it fell.
     pick up       Y, at a stone you look at, or at the nearest one when there is nothing else to use. You stoop and take it. Up to five: one in the right hand, the others in the left.
     throw         right trigger. A tap tosses it; hold it to draw the arm back, and let go. It goes to what you look at: people do not aim an angle, they look at the thing [S, below].
     turn it over  X (R on the keyboard), or the list: the palm comes up with the stone in it, and X again turns it back. Never by itself: picking up leaves the back of the hand up (Jessie, 1 Jan 2027).
     let it be     B while the arm is back. D-pad up puts the stones away, and takes them out again when there is no weapon to draw.
   What it does, all by the same physics as everything loose: it breaks clay, sends a basket flying, bounces, rolls, lies there. A flat one skips on water. A living thing is hit where it is hit: a
   head bleeds and may go dark, a leg limps; it hurts, and whoever saw it knows who threw. Where a stone lands heads turn, and the wild things run.
   The Keilan learn it as children, throwing and stepping out of the way: Lisuna throws hard and true, Álvaro and Mateo learn it by doing it, and a Keilan who sees it coming steps aside.
   The stones the Keilan throw at him (027) were grey cubes that vanished. They are these same stones now: they fall, lie there, and can be thrown back.

   Research: docs/research/THROWING.md. How fast a stone leaves the hand falls with its weight [S], by 14.8 x kg^-0.15 m/s (the numbers unchecked); phases of an overarm throw and their shares [S]; the islanders' stones and
   their dodging [S]; skipping: a flat stone, fast and at a low angle [S].
   Performance: nothing is allocated in a frame; a stone in the air asks who stands in its way, and only then. The hand is solved once a picture (HH.lift16).
   Saves: throw16 { b: the stones carried, o: in hand, p: practice }. Optional. On since 1 Jan 2027; ?throw=off turns it off. Test: tests/throwing.cjs. */
HH.throw16 = (() => {
  const L = HH.loose16, LIFT = HH.lift16, M = { on: !!(L && L.on && LIFT) && !/[?&]throw=off/.test(location.search), err: null, st: { picked: 0, thrown: 0, hit: 0, dodged: 0, skips: 0, plop: 0, heard: 0, blocked: 0 }, last: null };
  if (!M.on) return M; const bad = (w, e) => { M.err = w + ' ' + String(e && e.stack || e).slice(0, 300); };
  const { sin, cos, abs, sqrt, min, max, floor, hypot, exp, atan2, PI } = Math, G9 = 9.81, T = L.things, CAP = T.ST.length, ID4 = [0, 1, 2, 3, 4, 5, 6, 7].map(v => L.ID['stone' + v]), FLAT = [.8, 1, .15, 0, 1, .3, .6, .15] /* the third is round, the fourth is scoria, full of holes; then the beach stones, the first of them flat as a coin */;
  const ss = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }, cl = (v, a, b) => v < a ? a : v > b ? b : v, ri = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * .866 * 2 /* about a bell curve of width one */;

  /* ============================ what you carry ============================ */
  const MAX = 5, BK = new Uint8Array(MAX), BS = new Float32Array(MAX), HEAVY = 2.1; let n = 0, out = false, prac = 0;
  const A = { ph: '', t: 0, w: 0, auto: 0, go: false, gone: false, took: false, eye: 0, x: 0, y: 0, z: 0, k: 0, s: 1, i: -1, c: -1, shake: 0 };
  const lit = () => typeof TORCH16 !== 'undefined' && TORCH16.isLit(), B16 = HH.bury16 && HH.bury16.state;
  const her = () => { try { return /lisuna/i.test(playerDNA().castId || ''); } catch (_) { return false; } }, skill = () => her() ? .9 + .1 * prac : .3 + .6 * prac;
  const free = () => running && !inMenu && !paused && !bmOn && !IN.on && !P.dead && !CINE84.on && !CINE69.scene && !P.riding && !P.flying && !BODY63.carry && !BODY63.phase && !(B16 && (B16.act || B16.dip || B16.arms.length)) && !lit() && !SW119.swim;
  const armed = () => out && n > 0 && free() && !CB.grap && !CB.choke && !gp.on;

  /* ============================ the stone you mean ============================ */
  const Q = { ok: false, look: false, i: -1, c: -1, x: 0, y: 0, z: 0, k: 0, s: 1 }; let best = 9, ax = 0, az = 0, fx = 0, fz = 0;
  function weigh(x, y, z, i, c, k, s) { const dx = x - P.x, dz = z - P.z, d = hypot(dx, dz); if (d > 2.2 || abs(y - P.y) > 1.1 || L.KIND[ID4[k]].m * s * s * s > HEAVY) return; const f = d > .3 ? (dx * fx + dz * fz) / d : 1, q = hypot(x - ax, z - az), at = q < .42; if (!at && (d > 1.7 || f < .2)) return; const v = at ? q - 3 : d + (1 - f) * .8; if (v >= best) return; best = v; Q.ok = true; Q.look = at; Q.i = i; Q.c = c; Q.x = x; Q.y = y; Q.z = z; Q.k = k; Q.s = s; }
  function find() {
    Q.ok = Q.look = false; best = 9; fx = -sin(P.yaw); fz = -cos(P.yaw); const dn = -sin(P.pitch), far = dn > .22 ? (camEy - P.y) / dn * cos(P.pitch) : 99; ax = camEx + fx * far; az = camEz + fz * far;
    for (let i = 0; i < CAP; i++) if (T.ST[i] && !T.HOT[i] && !T.KEY[i]) { const K = L.KIND[T.KD[i]]; if (K.stone) weigh(T.X[i], T.Y[i], T.Z[i], i, -1, ID4.indexOf(T.KD[i]), T.SZ_[i]); }
    const x0 = floor(P.x), z0 = floor(P.z), q = L.at; for (let z = z0 - 2; z <= z0 + 2; z++) for (let x = x0 - 2; x <= x0 + 2; x++) if (L.lies(x, z)) weigh(q.x, q.y, q.z, -1, x + z * SX, q.v, q.s); return Q.ok;
  }
  function take() {
    if (A.ph || n >= MAX || !free() || !P.onGround || P.inWater && P.y < SEA - .5 || !find()) return false; try { releaseHeldInput(); } catch (_) {}
    A.ph = 'take'; A.t = 0; A.took = false; A.eye = P.eye; A.x = Q.x; A.y = Q.y; A.z = Q.z; A.k = Q.k; A.s = Q.s; A.i = Q.i; A.c = Q.c; if (!CB.holster && (cbWeapon() || cbBow())) { CB.holster = true; try { refreshHotbar(); } catch (_) {} } return true;
  }
  function grab() {
    A.took = true; let i = A.i; if (i >= 0) { if (!T.ST[i] || T.KD[i] !== ID4[A.k] || hypot(T.X[i] - A.x, T.Z[i] - A.z) > .5) return; } else { if (!L.lies(A.c % SX, floor(A.c / SX))) return; i = L.lift(); if (i < 0) return; }
    BK[n] = A.k; BS[n] = T.SZ_[i]; n++; L.drop(i); out = true; M.st.picked++; L.sound('stone', A.x, A.y, A.z, .3, -1, performance.now()); if (PAD.on) try { rumble(.06, .1, 40); } catch (_) {}
  }
  const stow = () => { A.ph = A.ph === 'take' ? A.ph : ''; out = false; }, ready = () => { if (n) out = true; };
  function dropAll() { const a0 = P.yaw; while (n > 0) { n--; const a = a0 + (n - 2) * .4, x = P.x - sin(a) * .6, z = P.z - cos(a) * .6, i = L.make(ID4[BK[n]], x, P.y + .5, z, BS[n]); if (i >= 0) { L.wake(i); T.WX[i] = ri() * 3; T.VX[i] = ri() * .2; } } out = false; }

  /* ============================ the throw ============================ */
  /* seconds, counted on Jessie's own video of 1 Jan 2027 (thirty pictures a second, seen through their eyes): the hand is over the shoulder and out of sight .3 after it starts, the chest turns first and the arm
     comes .1 later, the hand opens high before the face, and .4 after that the arm hangs at the other hip. An easy toss goes over the shoulder too, only less far */
  const DRAW = .5, LEAST = .24, ACC = .20, FOLLOW = .40, BACK = .36; let turn = 0, over = false; /* over: the palm turned up to look at the stone. Only when the player asks for it (Jessie: "if the player wants to turn it over, they can turn it over, but if they just pick it up, it shouldn't turn it over") */
  const flip = () => { if (!armed() || A.ph) return false; over = !over; return true; };
  function press(auto) { if (!armed() || A.ph) return false; A.ph = 'draw'; A.t = A.w = A.shake = 0; A.auto = auto || 0; A.go = false; return true; }
  function let_() { if (A.ph === 'draw') A.go = true; }
  function cancel() { if (A.ph !== 'draw') return false; A.ph = ''; A.t = 0; return true; }
  /* how fast it can leave the hand: heavier is slower [S] */
  const speed = m => (m < .73 ? 14.8 * Math.pow(max(.05, m), -.15) : 15.52 * Math.pow(m / .73, -.4)) * (.86 + .22 * skill());
  /* what the eye is on: the nearest of who stands in the line and where the line meets the ground */
  const AIM = { e: null, x: 0, y: 0, z: 0, ok: false };
  function look() {
    const cp = cos(P.pitch), dx = -sin(P.yaw) * cp, dy = sin(P.pitch), dz = -cos(P.yaw) * cp, near = thirdPerson63() ? CAMERA63.dist + .6 : .6; let D = 62, e_ = null; AIM.ok = false; AIM.e = null;
    for (let d = near; d < D; d += d < 12 ? .25 : .6) { const x = camEx + dx * d, y = camEy + dy * d, z = camEz + dz * d; if (x < 2 || z < 2 || x > SX - 2 || z > SZ - 2) break; const g = terrainPoint111(x, z); if (g !== null && y < g || solidAt(floor(x), floor(y), floor(z)) || waterAt(x, y, z)) { D = d; AIM.ok = true; AIM.x = x; AIM.y = g !== null && y < g ? g : y; AIM.z = z; break; } }
    for (const e of ents) { if (!e || e.dead || e.hidden || !e.def) continue; const h = e.def.h || 1.7, X = e.x - camEx, Y = e.y + h * .6 - camEy, Z = e.z - camEz, t = X * dx + Y * dy + Z * dz; if (t < near || t > D + .6) continue; const y = camEy + dy * t, side = hypot(camEx + dx * t - e.x, camEz + dz * t - e.z); if (side > (e.def.w || .3) + .22 + t * .014 || y < e.y - .25 - t * .02 || y > e.y + h + .25 + t * .02) continue; D = t; e_ = e; AIM.ok = true; AIM.x = e.x; AIM.y = cl(y, e.y + h * .2, e.y + h * .93); AIM.z = e.z; }
    AIM.e = e_; return AIM.ok;
  }
  /* the old low way there: the angle that brings it down on the place at that speed, what the air takes included. Too far: as far as it goes */
  function rise(d, dy, v, air) { const f = air * d, u = f > .001 ? v * f / (exp(f) - 1) : v, q = u * u, k = q * q - G9 * (G9 * d * d + 2 * dy * q); return k > 0 ? Math.atan((q - sqrt(k)) / (G9 * max(.2, d))) : .72; }
  const HP = new Float64Array(3);
  function launch() {
    if (!n) return; n--; const k = ID4[BK[n]], s = BS[n], K = L.KIND[k], m = K.m * s * s * s, sk = skill(), tired = P.stam < 12 && !isCreative() ? .8 : 1; world(HP, true); if (solidAt(floor(HP[0]), floor(HP[1]), floor(HP[2])) || bodyBlocked111(HP[0], HP[1] - .05, HP[2], .06, .1, true)) { HP[0] = P.x; HP[1] = P.y + P.eye; HP[2] = P.z; }
    const v = speed(m) * (.35 + .65 * A.w) * tired; let yaw, el, d = 0; look(); if (AIM.ok) {
      d = hypot(AIM.x - HP[0], AIM.z - HP[2]); const e = AIM.e, t = d / (v * .85), lead = e ? sk * t : 0, X = AIM.x + (e ? (e.vx || 0) * lead : 0) - HP[0], Z = AIM.z + (e ? (e.vz || 0) * lead : 0) - HP[2]; d = hypot(X, Z); yaw = atan2(-X, -Z); el = d < .4 ? P.pitch : rise(d, AIM.y - HP[1], v, K.air / s); if (e) dodge(e, d / (v * .9), d); } else { yaw = P.yaw; el = cl(P.pitch, -1.4, 1.2); }
    const sd = (.052 - .042 * sk) * (1 + (hypot(P.vx, P.vz) > 2.5 ? .9 : 0) + (A.w < .4 ? .3 : 0) + A.shake * .6 + (tired < 1 ? .5 : 0)); yaw += ri() * sd; el += ri() * sd * .8;
    const i = L.make(k, HP[0], HP[1], HP[2], s); if (i < 0) return; L.turnTo(i, Math.random() * 6.28, (Math.random() - .5) * .5, 0); L.light(i); L.wake(i); const c = cos(el), dx = -sin(yaw), dz = -cos(yaw); T.VX[i] = dx * c * v + P.vx * .8; T.VY[i] = sin(el) * v; T.VZ[i] = dz * c * v + P.vz * .8; const spin = 14 + v * .9; T.WX[i] = -dz * spin * .5; T.WY[i] = spin; T.WZ[i] = dx * spin * .5; T.HOT[i] = 1; BY[i] = P; SK[i] = 0; HEARD[i] = 0;
    M.st.thrown++; prac = min(1, prac + .006); M.last = { v, m, el, d, i, at: AIM.e && (AIM.e.v && AIM.e.v.name || AIM.e.type) || '', x: AIM.x, y: AIM.y, z: AIM.z }; try { CBS.swish(false); if (A.w > .9 && Math.random() < .35) CBS.grunt(); cbKick(.004, -.010 * A.w); } catch (_) {} if (!isCreative()) P.stam = max(0, P.stam - 1.5 - 4 * A.w); if (PAD.on) try { rumble(.12 + .2 * A.w, .25, 60); } catch (_) {}
  }

  /* ============================ in the air ============================ */
  const BY = new Array(CAP).fill(null), SK = new Uint8Array(CAP), HEARD = new Uint8Array(CAP);
  L.flight = i => {
    const h = T.HOT[i], vx = T.VX[i], vy = T.VY[i], vz = T.VZ[i], sp = hypot(vx, vy, vz); if (sp < 2.6) { if (HEARD[i]) T.HOT[i] = 0; return; } const x = T.X[i], y = T.Y[i], z = T.Z[i];
    if (h === 2 && hypot(x - P.x, z - P.z) < .42 && y > P.y && y < P.y + 1.8) { STONE106.push({ x: P.x, y: P.y + 1.2, z: P.z, vx: 0, vy: 0, vz: 0, life: 1, by: BY[i] }); /* the rules for a stone that reaches him are 027's: guard, dodge, pain */ back(i, P.x, P.z); return; }
    for (const e of ents) { if (!e || e.dead || e.hidden || !e.def || e === BY[i] || e.ko72 && e.down72) continue; const dx = x - e.x, dz = z - e.z, w = (e.def.w || .3) + .05; if (dx > w || dx < -w || dz > w || dz < -w || y < e.y || y > e.y + (e.def.h || 1.7)) continue; if (h === 1) struck(e, i, sp); else back(i, e.x, e.z); return; }
  };
  /* off somebody: most of it is spent in them */
  function back(i, x, z) { const dx = T.X[i] - x, dz = T.Z[i] - z, l = hypot(dx, dz) || 1, v = hypot(T.VX[i], T.VZ[i]); T.HOT[i] = 0; T.X[i] += dx / l * .08; T.Z[i] += dz / l * .08; T.VX[i] = dx / l * v * .14 + ri() * .4; T.VZ[i] = dz / l * v * .14 + ri() * .4; T.VY[i] = .4 + Math.random() * .8; T.WX[i] = ri() * 9; T.WZ[i] = ri() * 9; }
  function struck(e, i, sp) {
    const m = T.MASS[i], E = .5 * m * sp * sp, h = e.def.h || 1.7, rel = (T.Y[i] - e.y) / h, zone = rel > .84 ? 'head' : rel > .6 ? 'chest' : rel > .45 ? 'gut' : 'leg', sh = hypot(T.VX[i], T.VZ[i]) || 1, F = [T.VX[i] / sh, T.VZ[i] / sh], head = zone === 'head', px = T.X[i], pz = T.Z[i]; back(i, e.x, e.z); if (E < 5) return;
    const v = e.v, hit = x => { try { fireCombatHit102(P, e, Object.assign({ zone, damage: 0, weapon: 'blunt', item: 'stone', heavy: E > 45, blocked: false, parried: false, lethal: false, move: 'stone' }, x)); } catch (_) {} };
    if (cbGuardUp111(e) && !head) { M.st.blocked++; CBS.clang(); e.blockT = .35; e.cst = (e.cst ?? 100) - E * .7; /* [S] their stones broke the shield, and the arm behind it */ if (e.cst <= 0) { e.cst = 60; cbStagger(e, 1); e.gu = false; e.guT = 1; } hit({ zone: 'guard', blocked: true }); return; }
    M.st.hit++; prac = min(1, prac + .02); let dmg = min(15, E * .11) * (head ? 2 : zone === 'leg' ? .6 : 1); CBS.blunt(); e.hurt = .3; e.lastHitBy = 'player'; e.hitKind = head ? 'head' : 'body'; e.hitDur = e.hitT = .5; cbReact(e, F, head ? 1 : .65, zone); if (head) { cbBlood(e, F, 'head', 5); cbWound(e, 'head'); }
    M.last = Object.assign(M.last || {}, { hit: v && v.name || e.type, zone, E, dmg });
    if (e.type === 'villager') {
      const child = isChild(e); if (child) dmg = 0; else dmg = combatDamage105(dmg, P, e, 'blunt'); if (!v.struck) { v.struck = 1; npcSay(e, pick(ASSAULT105), 2400); crime('assault', e.x, e.z, e); } if (child) { cbFlee(e, 14, 'hurt'); return; }
      if (e.brawl) { e.brawl.hp -= dmg * 1.7; cbStagger(e, head ? 1 : .5); hit({ damage: dmg }); if (e.brawl.hp <= 0) cbKO(e); return; }
      if (e.hp === undefined) e.hp = e.def.hp || 20; e.hp -= dmg; hit({ damage: dmg, lethal: e.hp <= 0 }); if (e.hp <= 0) murder(e); else if (head && E > 20 && Math.random() < min(.85, E / 75)) ko72(e, 'blow', P); else if (!cbLawman(e) && !e.flee && Math.random() < .6) cbFlee(e, 12, 'hurt'); return;
    }
    dmg = combatDamage105(dmg, P, e, 'blunt'); e.hp -= dmg; hit({ damage: dmg, lethal: e.hp <= 0 }); if (e.type === 'husk') { e.prov = 40; e.sm = 'attack'; } else if (e.type === 'wanderer') { tribe.agg = min(1, tribe.agg + .3); e.angry = 30; } else if (e.type === 'rabbit' || e.type === 'deer') e.state = 'flee'; addXP('martial', 1);
  }
  /* they learned it as children: whoever sees it leave the hand steps out of its way [S] */
  const DG = { e: null, t: 0, x: 0, z: 0, on: 0 };
  function dodge(e, t, d) { const v = e.v; if (!v || !v.native63 || v.sleeping || e.ko72 || e.stunT > 0 || d < 4.5 || isChild(e)) return; const fx = -sin(e.yaw || 0), fz = -cos(e.yaw || 0), dx = P.x - e.x, dz = P.z - e.z, l = hypot(dx, dz) || 1; if ((fx * dx + fz * dz) / l < .3 || Math.random() > .35 + min(.4, d * .025)) return; const s = Math.random() < .5 ? 1 : -1; DG.e = e; DG.t = max(.02, t - .42); DG.on = .34; DG.x = -dz / l * s; DG.z = dx / l * s; }
  /* a flat stone, fast and low, comes up off the water again [S]; every time it is slower and steeper, until it goes in */
  L.skim = i => {
    const K = L.KIND[T.KD[i]], vx = T.VX[i], vy = T.VY[i], vz = T.VZ[i], sh = hypot(vx, vz), k = ID4.indexOf(T.KD[i]), y = sw119Surface(T.X[i], T.Y[i] + .4, T.Z[i]) ?? T.Y[i]; if (vy > 0) return true;
    if (K.stone && sh > 4.2 && -vy / sh < .5 && Math.random() < FLAT[k] * (.97 - SK[i] * .05) && SK[i] < 14) { SK[i]++; M.st.skips++; T.VY[i] = min(2.4, -vy * .62 + .35); T.VX[i] = vx * .84; T.VZ[i] = vz * .84; T.Y[i] = y + .012; ring(T.X[i], y, T.Z[i], .5, 5); L.sound('water', T.X[i], y, T.Z[i], .42, -1, performance.now()); return true; }
    T.HOT[i] = 0; M.st.plop++; ring(T.X[i], y, T.Z[i], .9, 12); L.sound('water', T.X[i], y, T.Z[i], .8, -1, performance.now()); heads(T.X[i], T.Z[i], 9); return false;
  };
  const DROP = [.72, .80, .84]; function ring(x, y, z, k, m) { if (SW119.rings.length < 40) SW119.rings.push({ x, z, y, t: 0, k }); for (let j = 0; j < m && parts.length < 170; j++) parts.push({ x, y: y + .02, z, vx: ri() * .7, vy: .8 + Math.random() * 1.9 * k, vz: ri() * .7, life: .35 + Math.random() * .3, c: DROP, s: .018 + Math.random() * .02 }); }
  /* where it comes down people look round, and the wild things run */
  const LOOK = [0, 1, 2, 3].map(() => ({ e: null, x: 0, z: 0, t: 0 }));
  L.fell = (i, E) => { if (E < .4 || HEARD[i]) return; HEARD[i] = 1; if (M.last && M.last.i === i) M.last.first = hypot(T.X[i] - M.last.x, T.Z[i] - M.last.z); if (T.HOT[i] === 1) heads(T.X[i], T.Z[i], 5 + min(9, E * .5)); };
  function heads(x, z, r) { M.st.heard++; try { lifeBoom(x, z); } catch (_) {} let m = 0; for (const e of ents) { if (m >= LOOK.length) break; if (e.type !== 'villager' || e.dead || e.hidden || !e.v || e.v.sleeping || e.ko72 || e.brawl || e.flee || e.inBed72 || e === tgtEnt) continue; const d = hypot(e.x - x, e.z - z); if (d > r || d < .8) continue; const q = LOOK[m++]; q.e = e; q.x = x; q.z = z; q.t = 1.5 + Math.random(); } }

  /* ============================ the hand ============================ */
  /* where the right hand is, from its own shoulder: to the right, up, ahead, in metres. One way for both views */
  const H = { r: 0, u: 0, f: 0, lr: 0, lu: 0, lf: 0, tw: 0, lean: 0, leg: 0, bend: 0, roll: 0, wr: 0 }, mix = (a, b, k) => a + (b - a) * k;
  /* seen from outside, and through your own eyes: there the hand leaves at the top right past the ear, opens high in the middle, and the arm goes across the picture to the left and down */
  const SIDE = { IDLE: [.05, -.47, .15], LOOK: [-.02, -.20, .33], VIA: [.14, .01, -.035], COCK: [.23, .17, -.22], MID: [.23, .50, .08], OPEN: [.09, .33, .46], WIDE: [-.10, .02, .50], END: [-.25, -.38, .36] },
    EYES = { IDLE: [.03, .015, .47], LOOK: [-.10, .03, .41], VIA: [.07, .31, .28], COCK: [.23, .17, -.22], MID: [.13, .53, .14], OPEN: [-.10, .44, .42], WIDE: [-.34, .24, .42], END: [-.34, -.23, .32] };
  /* how far the forearm is turned and how the wrist hangs: back of the hand up; palm up; laid back behind the ear; as it opens; and limp after it */
  const TURN = { down: 1.05, up: -1.35, cock: .6, open: 1.2, end: 1.6 }, WRIST = { hold: .12, cock: -.35, open: .25, end: .8 }; M.tune = { SIDE, EYES, TURN, WRIST };
  const put = (a, b, k) => { H.r = mix(a[0], b[0], k); H.u = mix(a[1], b[1], k); H.f = mix(a[2], b[2], k); }, arc = (a, v, b, u) => { const p = (1 - u) * (1 - u), q = 2 * u * (1 - u), w = u * u; H.r = p * a[0] + q * (2 * v[0] - .5 * (a[0] + b[0])) + w * b[0]; H.u = p * a[1] + q * (2 * v[1] - .5 * (a[1] + b[1])) + w * b[1]; H.f = p * a[2] + q * (2 * v[2] - .5 * (a[2] + b[2])) + w * b[2]; }, REST = [0, 0, 0], FROM = [0, 0, 0];
  function way(third) {
    const W = thirdPerson63() ? SIDE : EYES, I = (third ? SIDE : EYES), o = ss(turn), L0 = third ? -.52 : -.62, F0 = third ? .05 : .04; for (let i = 0; i < 3; i++) REST[i] = mix(I.IDLE[i], I.LOOK[i], o);
    H.tw = H.lean = H.leg = H.bend = 0; H.lr = -.03; H.lu = L0; H.lf = F0; H.roll = mix(TURN.down, TURN.up, o); H.wr = WRIST.hold; const p = A.ph, t = A.t, r0 = H.roll;
    if (p === 'draw') { const k = ss(t / DRAW), j = A.shake * .006 * sin(t * 47); arc(REST, W.VIA, W.COCK, k); H.u += j; H.r += j; H.tw = -.62 * k; H.leg = k; H.lr = mix(H.lr, .05, k); H.lu = mix(H.lu, -.03, k); H.lf = mix(H.lf, .54, k); H.roll = mix(r0, TURN.cock, k); H.wr = mix(WRIST.hold, WRIST.cock, k); }
    else if (p === 'throw') {
      const k0 = ss(A.w0 / DRAW); if (t < ACC) { const x = t / ACC, u = x * x, c = ss(x / .75); arc(REST, W.VIA, W.COCK, k0); FROM[0] = H.r; FROM[1] = H.u; FROM[2] = H.f; arc(FROM, W.MID, W.OPEN, u); H.tw = mix(-.62 * k0, .30, c); H.lean = .16 * c; H.leg = 1 + c * .3; H.lr = mix(.05, .02, c); H.lu = mix(-.03, -.26, c); H.lf = mix(.54, .20, c); H.roll = mix(mix(r0, TURN.cock, k0), TURN.open, u); H.wr = mix(mix(WRIST.hold, WRIST.cock, k0), WRIST.open, u * u); }
      else if (t < ACC + FOLLOW) { const x = (t - ACC) / FOLLOW, u = 1 - (1 - x) * (1 - x); arc(W.OPEN, W.WIDE, W.END, u); H.tw = mix(.30, .52, u); H.lean = mix(.16, .34, u); H.leg = 1.3; H.lr = .02; H.lu = mix(-.26, -.40, u); H.lf = mix(.20, .06, u); H.roll = mix(TURN.open, TURN.end, u); H.wr = mix(WRIST.open, WRIST.end, ss(x * 2)); }
      else { const u = ss((t - ACC - FOLLOW) / BACK); put(W.END, REST, u); H.tw = .52 * (1 - u); H.lean = .34 * (1 - u); H.leg = 1.3 * (1 - u); H.lr = -.03; H.lu = mix(-.40, L0, u); H.lf = mix(.06, F0, u); H.roll = mix(TURN.end, r0, u); H.wr = mix(WRIST.end, WRIST.hold, u); } }
    else { put(REST, REST, 0); if (p === 'take') H.bend = stoop(); }
  }
  /* down to it, the fingers close on it from above, and up again with the back of the hand still up */
  const TAKE = 1.05, stoop = () => A.t < .42 ? ss(A.t / .42) : A.t < .56 ? 1 : ss((TAKE - A.t) / (TAKE - .56));
  /* the same place in the world, for your own eyes and for where the stone leaves the hand */
  const EYE = [.17, -.19, .02]; function world(v, right) {
    way(!right || thirdPerson63() && right !== 2 && A.ph === ''); const s = right ? 1 : -1, r = s * EYE[0] + (right ? H.r : H.lr), u0 = EYE[1] + (right ? H.u : H.lu), f0 = EYE[2] + (right ? H.f : H.lf), a = P.pitch * .85, c = cos(a), n_ = sin(a), u = u0 * c + f0 * n_, f = f0 * c - u0 * n_, sy = sin(P.yaw), cy = cos(P.yaw); v[0] = P.x - sy * f + cy * r; v[1] = P.y + P.eye + u; v[2] = P.z - cy * f - sy * r; return v;
  }
  const VR = new Float64Array(3), VL = new Float64Array(3), HW = new Float64Array(3), GRIP = { real: true, hand: 'half', rollL: .1, rollR: -.55, out: .25, wrist: .12, clear: false }; let hw = 0, he = 0, FR = 0;
  /* where the stone lies in the hand, in the hand's own axes: across, along (minus is toward the fingertips), out of the palm; and it turns with the hand. Kept from one picture to the next, in the body's own directions */
  const SIT = M.sit = [-.030, -.080, 0], HE = new Float64Array(3), SP = { y: 0, p: 0, r: 0 }; M.hand = HW; M.grip = GRIP;
  function inHand(v) {
    const h = HM.w[21], x = h[12] + h[0] * SIT[0] + h[4] * SIT[1] + h[8] * SIT[2] - P.x, y = h[13] + h[1] * SIT[0] + h[5] * SIT[1] + h[9] * SIT[2] - P.y, z = h[14] + h[2] * SIT[0] + h[6] * SIT[1] + h[10] * SIT[2] - P.z, s = sin(P.yaw), c = cos(P.yaw); v[0] = x * c - z * s; v[1] = y; v[2] = x * s + z * c;
    /* its thin side to the palm (the hand's x), its long side along the fingers */ const a = hypot(h[0], h[1], h[2]) || 1, b = hypot(h[4], h[5], h[6]) || 1, ux = h[0] / a, uy = h[1] / a, uz = h[2] / a, lx = h[4] / b, ly = h[5] / b, lz = h[6] / b, zx = ly * uz - lz * uy, zy = lz * ux - lx * uz, zz = lx * uy - ly * ux;
    SP.p = Math.asin(cl(-zy, -1, 1)); if (abs(zy) < .9995) { SP.y = atan2(zx, zz) - P.yaw; SP.r = atan2(ly, uy); } else { SP.y = atan2(-lz, lx) - P.yaw; SP.r = 0; }
  }
  const TW = PI * 2, packed = () => { let y = (SP.y + P.yaw) % TW, q = SP.r; if (y < 0) y += TW; if (q < 0) q += TW; return 8192 + (Math.round(y / TW * 256) & 255) + 256 * (cl(Math.round(SP.p / .01227185) + 128, 0, 255) + 256 * (Math.round(q / .02473695) % 254)); };
  function eyes() { const st = hypot(P.vx, P.vz), bob = A.ph ? 0 : sin(performance.now() / 190) * .010 * min(1, st / 2); way(false); world(VR, 2); VR[1] += bob; way(false); { const s = -EYE[0] + H.lr, u0 = EYE[1] + H.lu, f0 = EYE[2] + H.lf, a = P.pitch * .85, c = cos(a), m = sin(a), u = u0 * c + f0 * m, f = f0 * c - u0 * m, sy = sin(P.yaw), cy = cos(P.yaw); VL[0] = P.x - sy * f + cy * s; VL[1] = P.y + P.eye + u; VL[2] = P.z - cy * f - sy * s; }
    GRIP.rollR = H.roll; GRIP.wrist = H.wr; GRIP.hand = A.ph === 'take' && A.t < .46 || A.ph === 'throw' && A.gone && A.t < ACC + .16 ? 'open' : 'half'; if (A.ph === 'take') { const k = stoop(); VR[0] = mix(VR[0], A.x, k); VR[1] = mix(VR[1], A.y + .075, k); VR[2] = mix(VR[2], A.z, k); } }
  const shown = () => n > 0 && out && (A.ph === 'draw' || A.ph === '' || A.ph === 'take' && (A.took || n > 1) || A.ph === 'throw' && (!A.gone || A.t > ACC + FOLLOW + BACK * .55)), live = () => (armed() || A.ph === 'take' || A.ph === 'throw') && free();
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) { if (thirdPerson63() || S.viewmodel === false || !live()) return was.apply(this, arguments); try { eyes(); LIFT.arms(VL[0], VL[1], VL[2], VR[0], VR[1], VR[2], LIFT.lit(sk, amb, fogCol), GRIP); inHand(HE); const x = VR[0] - P.x, z = VR[2] - P.z, s = sin(P.yaw), c = cos(P.yaw); HE[0] -= x * c - z * s; HE[1] -= VR[1] - P.y; HE[2] -= x * s + z * c; he = FR; } catch (e) { bad('hands', e); restoreProgE(); } }; }
  const NAME = ID4.map(k => L.KIND[k].mesh[0]);
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); try { if (running && !IN.on && live() && shown()) { let x, y, z; FR++; /* counted in pictures, not in seconds: after a hitch the stone lay on the back of the hand for a moment, or was gone */ if (thirdPerson63()) { if (!hw || FR - hw > 12) return r; const s = sin(P.yaw), c = cos(P.yaw); x = P.x + HW[0] * c + HW[2] * s; y = P.y + HW[1]; z = P.z - HW[0] * s + HW[2] * c; } else { if (!he || FR - he > 12) return r; eyes(); const s = sin(P.yaw), c = cos(P.yaw); x = VR[0] + HE[0] * c + HE[2] * s; y = VR[1] + HE[1]; z = VR[2] - HE[0] * s + HE[2] * c; } const k = BK[n - 1], s = BS[n - 1]; ibAdd(NAME[k], x, y, z, packed(), s, s, s, 1, 1, 1, 1, 0, sunFrac(floor(P.x), floor(P.y + 1), floor(P.z)), 0); } } catch (e) { bad('stone', e); } return r; }; }
  /* seen from outside: the arm, the shoulders behind it, the step into it */
  const J = new Float64Array(3);
  HH.on('poseBones:pose', (B, D, dn, o) => {
    if (!o || !o.player63 || o.viewmodel63 || o.armsOnly63 || typeof B.la !== 'number' || !live()) return; try {
      way(true); const q = 1 / HSC; if (A.ph === 'take') { const k = H.bend; if (B.legs) { B.P0[0] = mix(B.P0[0], D.legLen * .74, k); B.legs = B.legs.map((v, i) => mix(v, [1.25, -1.5, .45, -1.25][i], k)); } B.T1[0] = mix(B.T1[0] || 0, -.78, k); if (B.H1) B.H1[0] = mix(B.H1[0] || 0, -.12, k); B.ra = mix(B.ra, 1.12, k); B.rf = mix(B.rf, .22, k); B.rz = mix(B.rz, .04, k); B.la = mix(B.la, .35, k); B.lf = mix(B.lf, .7, k); return; }
      const moving = hypot(P.vx, P.vz) > .5, w = A.ph ? 1 : .85; LIFT.limb(J, D, 1, H.r * q * 1.07, H.u * q, -H.f * q * 1.07, A.ph === 'draw' || A.ph === 'throw' ? .5 : .1); B.ra = mix(B.ra, J[0], w); B.rf = mix(B.rf, J[1], w); B.rz = mix(B.rz, J[2], w); o._ry = A.ph ? .5 : .1;
      if (!A.ph && turn > 0 && B.H1) B.H1[0] = (B.H1[0] || 0) - .34 * ss(turn); if (A.ph) { LIFT.limb(J, D, 0, H.lr * q, H.lu * q, -H.lf * q, -.1); const g = min(1, H.leg); B.la = mix(B.la, J[0], g); B.lf = mix(B.lf, J[1], g); B.lz = mix(B.lz, J[2], g); B.T1[1] = (B.T1[1] || 0) + H.tw; B.T1[0] = (B.T1[0] || 0) - H.lean; if (B.H1) B.H1[1] = (B.H1[1] || 0) - H.tw * .8;
        if (!moving && B.legs) { const g2 = min(1.3, H.leg) * .8; B.legs = B.legs.map((v, i) => v + [.42, -.30, -.26, -.22][i] * g2); B.P0[0] -= .035 * g2; } } } catch (e) { bad('pose', e); }
  }, { id: 'poseBones:pose@throw16', owner: 'claudeA', order: 9502 });
  /* after blows the body keeps its guard (o.fight, k 0): the arm that throws goes before it, or from outside nobody saw the throw */
  const RO = [0, 0]; { const was = poseBones; poseBones = function (b, D, dn, a, m, t, o) {
    const me = o && o.player63 && !o.viewmodel63 && !o.armsOnly63 && live(), f = me && A.ph ? o.fight : null, l = me && (turn > 0 || A.ph) && !o.roll16; if (f) o.fight = null; if (l) { RO[1] = ss(turn) * 1.5 * (A.ph ? 0 : 1); o.roll16 = RO; }
    let r; try { r = was.apply(this, arguments); } finally { if (f) o.fight = f; if (l) o.roll16 = undefined; } if (me && out && n) { inHand(HW); hw = FR; } return r; }; }

  /* ============================ the buttons ============================ */
  let asking = false; const other = () => { if (tgtEnt && !tgtEnt.dead) return true; try { if (YPICK16.state().aimUse) return true; asking = true; const a = actionsFor(); if (a) for (const v of a) if (!/^Look for tracks/.test(v.n || '')) return true; /* tracks can be looked for on any open ground: that alone does not keep a hand from a stone */ } catch (_) {} finally { asking = false; } return false; };
  function tryY() { if (A.ph === 'take') return true; if (!free() || A.ph || n >= MAX || fightNow111() || !find()) return false; if (Q.look ? tgtEnt && !tgtEnt.dead && hypot(tgtEnt.x - P.x, tgtEnt.z - P.z) < hypot(Q.x - P.x, Q.z - P.z) : other()) return false; return take(); }
  { const was = doUse; doUse = function () { if (tryY()) return; return was.apply(this, arguments); }; }
  if (typeof interact111 === 'function') { const was = interact111; interact111 = function (q, focusV) { if (!(focusV && q && q.v) && tryY()) return; return was.apply(this, arguments); }; }
  HH.on('actionsFor:filter', a => { if (asking || !Array.isArray(a) || !free() || A.ph) return a; try { const some = a.length > 0; if (n < MAX && find() && Q.look) { a.unshift({ n: 'Pick up a stone', ic: '', fn: take }); if (!a.name) a.name = 'Stone'; } if (some && n) { a.push({ n: out ? 'Put the stones away' : 'Take a stone in your hand', ic: '', fn: out ? stow : ready }); if (out) a.push({ n: over ? 'Turn your hand back' : 'Turn the stone over', ic: '', fn: flip }); a.push({ n: n > 1 ? 'Drop the stones' : 'Drop the stone', ic: '', fn: dropAll }); } } catch (e) { bad('list', e); } return a; }, { id: 'throw16/actions', owner: 'claudeA', order: 99483 });
  /* the pad: the trigger itself, pressed and let go; what it would have struck stays out of it */
  let PR = null, RL = null, held = false, heldX = false; const pr2 = i => i === 2 || i === 1 && A.ph === 'draw' ? false : PR(i), rl2 = i => { if (i === 2) return false; if (i === 12 && RDP.upT != null && !CB.wheel && RL(12)) { RDP.upT = null; stow(); return false; } return RL(i); }, rl3 = i => { if (i === 12 && RDP.upT != null && !CB.wheel && RL(12)) { RDP.upT = null; ready(); return false; } return RL(i); };
  { const was = padWalkRD; padWalkRD = function (B, pr, rl, lx, ly, rx, ry, dt) {
    const r7 = BODYPAD16.raw[7], x0 = heldX; heldX = BODYPAD16.raw[2]; /* its own memory of the button: X is taken out of B below, so pr(2) said 'pressed' again in every picture as long as it was held, and the hand turned to and fro */ if (!armed() && A.ph !== 'throw') { held = r7; if (n && !out && free() && !selectedWeapon66()) { PR = pr; RL = rl; return was.call(this, B, pr, rl3, lx, ly, rx, ry, dt); } return was.apply(this, arguments); }
    PR = pr; RL = rl; if (A.ph === 'draw' && pr(1)) cancel(); if (!A.ph && heldX && !x0) flip(); if (r7 && !held) { held = true; press(0); } else if (!r7 && held) { held = false; let_(); } B[2] = false; return was.call(this, B, pr2, rl2, lx, ly, rx, ry, dt); }; }
  /* mouse and touch have one button for it: a click is a throw, held it waits */
  { const was = cbStart; cbStart = function (k) { if ((armed() || A.ph === 'throw') && !/kick/.test(String(k))) { if (!A.ph) press(.4); return false; } return was.apply(this, arguments); }; }
  addEventListener('keydown', e => { if (e.code !== 'KeyR' || e.repeat || e.ctrlKey || e.metaKey || !armed() || A.ph) return; e.preventDefault(); e.stopImmediatePropagation(); flip(); }, true);
  { const was = doMining; doMining = function () { if (armed() || A.ph) return; return was.apply(this, arguments); }; }
  { const was = g119Walk; g119Walk = function () { const f = was.apply(this, arguments); return A.ph === 'draw' ? f * .6 : f; }; }

  /* ============================ every picture ============================ */
  let mouse = false; function tick(dt) {
    if (DG.on > 0 && DG.e) { if (DG.t > 0) DG.t -= dt; else { const e = DG.e, k = 3.1 * dt, x = e.x + DG.x * k, z = e.z + DG.z * k; DG.on -= dt; if (!e.dead && !bodyBlocked111(x, e.y + .1, z, .25, 1.4, true)) { e.x = x; e.z = z; } if (DG.on <= 0) { M.st.dodged++; DG.e = null; faceTo(e, P.x - e.x, P.z - e.z, 20, 1); } } }
    for (const q of LOOK) if (q.e) { if ((q.t -= dt) <= 0 || q.e.dead || q.e.brawl || q.e.flee) q.e = null; else faceTo(q.e, q.x - q.e.x, q.z - q.e.z, 5, dt); }
    if (!n || A.ph === 'throw') over = false; if (turn !== (over ? 1 : 0)) turn = over ? min(1, turn + dt / .34) : max(0, turn - dt / .34);
    if (!A.ph && !n) return; if (out && !CB.holster && !A.ph && (cbWeapon() || cbBow())) { out = false; return; }
    if (A.ph && !free()) { if (A.ph === 'take') P.eye = A.eye; A.ph = ''; return; }
    if (A.ph === '' || A.ph === 'draw') { const d = !PAD.on && inp.mine && armed(); if (d && !mouse) press(0); else if (!d && mouse) let_(); mouse = d; if (!A.ph) return; }
    if (M.still) return; /* for a photograph: the arm waits where it is */ A.t += dt; if (A.ph === 'take') {
      const k = stoop(), dx = A.x - P.x, dz = A.z - P.z, d = hypot(dx, dz); P.sprint = false; P.vx = P.vz = 0; if (A.t < .4 && d > .62) { const v = min(3.2, (d - .55) / max(.1, .4 - A.t)); P.vx = dx / d * v; P.vz = dz / d * v; } P.eye = A.eye - .66 * k * A.eye / 1.62;
      if (d > .25) { let a = atan2(-dx, -dz) - P.yaw; a = atan2(sin(a), cos(a)); if (abs(a) > .3) P.yaw += a * min(1, dt * 5); } if (!A.took && A.t > .43) grab(); if (A.t >= TAKE) { P.eye = A.eye; A.ph = ''; A.t = 0; } }
    else if (A.ph === 'draw') { P.sprint = false; A.w = min(1, A.t / DRAW); A.shake = cl((A.t - 2.6) / 3, 0, 1); if (A.t > LEAST && A.go || A.auto && A.t >= A.auto) { A.w0 = min(DRAW, A.t); A.ph = 'throw'; A.t = 0; A.gone = false; } }
    else if (A.ph === 'throw') { if (!A.gone && A.t >= ACC) { A.gone = true; A.t = ACC; launch(); } if (A.t > ACC + FOLLOW + BACK) { A.ph = ''; A.t = 0; if (!n) out = false; } }
  }
  HH.on('tick:filter', (r, dt) => { if (running && !paused) try { tick(min(.05, dt || 0)); } catch (e) { bad('tick', e); A.ph = ''; } return r; }, { id: 'throw16/tick', owner: 'claudeA', order: 99483 });
  /* the stones the others throw are stones too */
  { const was = origStone106; origStone106 = function (e) { const k = ID4[floor(Math.random() * 3)], s = .72 + Math.random() * .22, i = L.make(k, e.x - sin(e.yaw || 0) * .3, e.y + 1.6, e.z - cos(e.yaw || 0) * .3, s); if (i < 0) return was.apply(this, arguments); const dx = P.x - T.X[i], dz = P.z - T.Z[i], d = hypot(dx, dz) || 1, v = 13, t = d / v; L.light(i); L.wake(i); T.VX[i] = dx / d * v; T.VZ[i] = dz / d * v; T.VY[i] = (P.y + 1.3 - T.Y[i]) / t + G9 / 2 * t; T.WX[i] = dz / d * 14; T.WZ[i] = -dx / d * 14; T.HOT[i] = 2; BY[i] = e; SK[i] = HEARD[i] = 0; try { CBS.swish(false); } catch (_) {} }; }

  function reset() { n = 0; out = over = false; turn = prac = 0; A.ph = ''; A.t = 0; DG.e = null; for (const q of LOOK) q.e = null; BY.fill(null); }
  HH.on('extSave:filter', d => { if (n || prac > 0) { const b = []; for (let i = 0; i < n; i++) b.push([BK[i], +BS[i].toFixed(2)]); d.throw16 = { b, o: out ? 1 : 0, p: +prac.toFixed(3) }; } return d; }, { id: 'throw16/save', owner: 'claudeA', order: 180353 });
  HH.on('extLoad:filter', (r, d) => { try { reset(); const o = d && d.throw16; if (o) { for (const v of (o.b || []).slice(0, MAX)) if (v && v[0] >= 0 && v[0] < 8 && v[1] > .1 && v[1] < 2) { BK[n] = v[0]; BS[n] = v[1]; n++; } out = !!o.o && n > 0; prac = cl(+o.p || 0, 0, 1); } } catch (e) { bad('load', e); } return r; }, { id: 'throw16/load', owner: 'claudeA', order: 180353 });
  HH.on('startGame:before', reset, { id: 'throw16/reset', owner: 'claudeA', order: 180353 });
  return Object.assign(M, { take, press, let: let_, cancel, flip, turned: () => turn, stow, ready, dropAll, find, q: Q, aim: AIM, look, armed, free, act: A, tick, speed, skill, launch, count: () => n, inHand: () => out, give: (k, s) => { if (n < MAX) { BK[n] = k; BS[n] = s || 1; n++; out = true; } }, practice: v => { if (v !== undefined) prac = v; return prac; }, reset });
})();
/* ===================== [THROW 16] END ===================== */
