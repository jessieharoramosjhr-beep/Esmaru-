/* THROW16 — grab someone and throw them into a fire.
   Why: Jessie asked for "an action where you can grab someone and throw them into the fires", with a 16-frame
   reference strip (AI-made: used only for the beats and timing, never for anatomy). The beats, in order:
     1. the clinch: both hands in the collar and the shoulder, chest to chest;
     2. the struggle: the victim leans back and scrabbles with their feet while the pair turn, until the victim's back is
        to the fire;
     3. the heave: hips drop and twist, the thrower lifts them off their feet;
     4. the flight: thrown backwards, legs kicking up, arms flung out;
     5. the landing: the fire roars up around the body in a burst of sparks;
     6. the thrower stands, arm still out, and watches.
   It hooks the game's own systems: the grapple (cbGrapple: the second Triangle press becomes the throw when a fire is
   close), FIRE16 (the fire list, catchFire, burnStep: the burning person panics or rolls, as the know-how says), the law
   (crime, witnesses, crier), memory (remember68), fear, approval (COMP16) and standings. Pale Ones burn too; fire
   is one of the few things that puts them down. An outlaw who has you in a hold near a fire can throw YOU in.
   Frame rules: one state object reused; positions and poses written in place; nothing allocated per frame. */
const THROW16 = (() => {
  const ST = { throws: 0, broke: 0, landed: 0, deaths: 0, thrownP: 0, err: null };
  const T = { on: false, e: null, uid: -1, t: 0, ph: '', k: 0, pale: false, mx: 0, mz: 0, a0: 0, da: 0, r: .42,
    lx: 0, ly: 0, lz: 0, rx: 0, ry: 0, rz: 0, ft: .5, h: 1, resist: false, flare: 0, fy: 0, py0: 0 };
  /* phase times (s): grip, turn, heave, then the flight, a moment in the fire, and the watch */
  const GRIP = .45, TURN = 1.15, HEAVE = 1.5, LIE = 1.1, WATCH = 1.6;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = u => u * u * (3 - 2 * u);
  const pale = e => e && (e.type === 'husk' || e.type === 'wanderer');
  const uidOf = e => (e.v && e.v.dna && e.v.dna.uid) ?? (e.cdna && e.cdna.uid) ?? -1;
  function canGrab(e) {
    if (!e || e.dead || e.hidden || e.carry || e._carrier || e.carcass72 || e.riding || e.inBed72) return false;
    if (pale(e)) return true; if (!e.v || (e.v.age ?? 30) < 14) return false; /* never a child */
    return e.type === 'villager' || e.type === 'reeve';
  }
  /* where in the fire they would land: a hearth or campfire is its centre; a house or wildfire, the first real flames */
  const L = { x: 0, y: 0, z: 0, k: 0 };
  function landFor(e) {
    L.k = 0; if (typeof FIRE16 === 'undefined') return null; const F = FIRE16.list(); let best = 1e9;
    for (let i = 0; i < F.n; i++) { const o = F.HP[i]; if (o.k < 1 || o.k > 4) continue; let x = o.x, z = o.z;
      const d0 = Math.hypot(o.x - e.x, o.z - e.z); if (d0 > (o.k <= 2 ? 6 : o.r + 2)) continue;
      if (o.k >= 3) { const dx = (o.x - e.x) / (d0 || 1), dz = (o.z - e.z) / (d0 || 1); let s = 1.5, hit = false; for (; s <= 6; s += .5) { x = e.x + dx * s; z = e.z + dz * s; if (FIRE16.flamesAt(x, z) > .5) { hit = true; break; } } if (!hit) continue; }
      const d = Math.hypot(x - e.x, z - e.z); if (d < 1.2 || d > 6 || d >= best) continue;
      best = d; L.x = x; L.z = z; L.k = o.k; L.y = o.k <= 2 && o.y ? o.y + (o.k === 2 ? 1.05 : .15) : (surfY(x, z) ?? e.y); }
    return L.k ? L : null;
  }
  function targetNear() { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); let best = null, bd = 2.4;
    for (const e of ents) { if (!canGrab(e)) continue; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d > bd || (dx * fx + dz * fz) / (d || 1) < .2) continue; bd = d; best = e; } return best; }
  /* ---------- the sequence ---------- */
  function start(e) {
    if (T.on || !canGrab(e) || P.riding || P.inWater || P.burn16 > 0) return false; const l = landFor(e); if (!l) { toast('throw16', 'There is no fire close enough.', 2000); return false; }
    if (!isCreative() && P.stam < 15) { toast('throw16', 'You are too tired to hold them.', 2000); return false; } if (!isCreative()) P.stam = Math.max(0, P.stam - 25);
    T.on = true; T.e = e; T.uid = uidOf(e); T.t = 0; T.ph = 'grip'; T.k = l.k; T.pale = pale(e); T.lx = l.x; T.ly = l.y; T.lz = l.z; T.flare = 0; T.py0 = P.y;
    T.mx = (P.x + e.x) / 2; T.mz = (P.z + e.z) / 2; T.a0 = Math.atan2(e.x - T.mx, e.z - T.mz);
    let da = Math.atan2(T.lx - T.mx, T.lz - T.mz) - T.a0; while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832; T.da = da;
    /* will they tear free? the strong, the brave and the Pale fight it; a knocked-down or exhausted person can't */
    let p = T.pale ? .3 : .16; try { if (e.v && hasT(e, 'brave')) p += .1; if (e.v && hasT(e, 'strong')) p += .12; } catch (_) {} if (e.ko72 || (e.brawl && e.brawl.ko > 0)) p = 0; if (isCreative()) p = 0;
    T.resist = Math.random() < p; ST.throws++;
    try { CBS.grunt(); } catch (_) {} try { if (e.v) npcSay(e, ['No— NO! Let go of me!', 'What are you doing?! Stop!', '¡Suéltame! ¡Por Dios!'][(Math.random() * 3) | 0], 2400); } catch (_) {}
    if (e.brawl) { e.brawl.st = 'grappled'; e.brawl.t = 9; } CB.grap = null; return true;
  }
  function place(e, x, z, y) { e.x = x; e.z = z; if (y != null) e.y = y; e.vx = e.vy = e.vz = 0; e.dirx = e.dirz = 0; e.wantSp = 0; e.stunT = Math.max(e.stunT || 0, .3); }
  function faceP(x, z) { P.yaw = Math.atan2(-(x - P.x), -(z - P.z)); }
  function faceE(e, x, z) { e.yaw = Math.atan2(-(x - e.x), -(z - e.z)); }
  function step(dt) {
    const e = T.e; if (!e || (e.dead && T.ph !== 'lie' && T.ph !== 'watch')) { T.on = false; return; } T.t += dt; const t = T.t;
    P.vx = P.vz = 0; T.flare *= Math.max(0, 1 - dt * .9);
    if (t < TURN) { /* the clinch, then the struggle round until their back is to the fire */
      const u = t < GRIP ? 0 : ease((t - GRIP) / (TURN - GRIP)), shake = Math.sin(t * 23) * .035 + Math.sin(t * 9.1) * .025;
      const drift = .5 * u, ddx = T.lx - T.mx, ddz = T.lz - T.mz, dl = Math.hypot(ddx, ddz) || 1, mx = T.mx + ddx / dl * Math.min(drift, Math.max(0, dl - 1.9)), mz = T.mz + ddz / dl * Math.min(drift, Math.max(0, dl - 1.9));
      const r = t < GRIP ? T.r + (1 - t / GRIP) * .25 : T.r, a = T.a0 + T.da * u, sx = Math.sin(a), cz = Math.cos(a);
      place(e, mx + sx * (r + shake), mz + cz * (r + shake)); P.x = mx - sx * r; P.z = mz - cz * r; faceP(e.x, e.z); faceE(e, P.x, P.z);
      T.ph = t < GRIP ? 'grip' : 'turn';
      if (T.resist && t > GRIP + .4) { /* they tear free and shove you off */ T.on = false; ST.broke++; e.stunT = 0; if (e.brawl) { e.brawl.st = 'guard'; e.brawl.t = 0; }
        P.vx = -sx * 4; P.vz = -cz * 4; try { CBS.blunt(); } catch (_) {} cbMsg ? cbMsg(T.pale ? 'It tears out of your grip!' : 'They tear free!', 'bad') : 0;
        try { if (e.v) { npcSay(e, ['Get OFF me!', 'You tried to put me in the fire!', 'Murderer! MURDERER!'][(Math.random() * 3) | 0], 3000); remember68(e, 'throw16', 'The newcomer tried to throw me into the fire.', typeof playerDNA === 'function' ? playerDNA().uid : 0); bumpFeel(e, 'anger', 40, 'fire'); if (e.type === 'villager' && !e.brawl) cbBrawl(e, 'npc'); crime('assault', e.x, e.z, e); } } catch (_) {}
        return; }
      return; }
    if (t < HEAVE) { /* the heave: the hips drop and turn, they come off their feet */
      const u = (t - TURN) / (HEAVE - TURN), a = T.a0 + T.da, sx = Math.sin(a), cz = Math.cos(a), gy = surfY(e.x, e.z) ?? e.y;
      const mx = (P.x + e.x) / 2, mz = (P.z + e.z) / 2; place(e, P.x + sx * (2 * T.r + .25 * u), P.z + cz * (2 * T.r + .25 * u), gy + .35 * ease(u));
      if (T.ph !== 'heave') { T.ph = 'heave'; try { CB.jolt = .35; CBS.grunt(); if (PAD.on) rumble(.7, .6, 220); } catch (_) {} } faceP(e.x, e.z); faceE(e, P.x, P.z);
      T.rx = e.x; T.ry = e.y; T.rz = e.z; const d = Math.hypot(T.lx - T.rx, T.lz - T.rz); T.ft = clamp(d / 6.5, .35, .7); T.h = .8 + d * .1; return; }
    const tf = t - HEAVE;
    if (tf < T.ft) { /* the flight: backwards, on an arc */
      if (T.ph !== 'fly') { T.ph = 'fly'; release(e); }
      const u = tf / T.ft; place(e, T.rx + (T.lx - T.rx) * u, T.rz + (T.lz - T.rz) * u, T.ry + (T.ly - T.ry) * u + T.h * 4 * u * (1 - u)); return; }
    if (tf < T.ft + LIE) { if (T.ph !== 'lie') { T.ph = 'lie'; land(e); } if (!e.dead) place(e, T.lx, T.lz, T.ly); return; }
    if (T.ph !== 'watch') { T.ph = 'watch'; if (!e.dead) { e.stunT = 0; if (e.brawl) { e.brawl.st = 'guard'; e.brawl.t = 0; } } }
    if (tf > T.ft + LIE + WATCH) T.on = false;
  }
  function release(e) {
    try { CBS.blunt(); } catch (_) {} try { if (e.v) npcSay(e, ['AAAH—', 'NO—'][(Math.random() * 2) | 0], 1600); } catch (_) {}
    if (e.v) { e.v.thrown16 = performance.now(); const W = (typeof witnessesAt === 'function' ? witnessesAt(P.x, P.z) : []) || [];
      try { crime('assault', P.x, P.z, e); } catch (_) {}
      try { if (typeof COMP16 !== 'undefined') COMP16.deed('burnthrow', 'You threw ' + e.v.name + ' into the fire.', { where: { x: P.x, y: P.y, z: P.z }, why: 'you threw a person into a fire' }); } catch (_) {}
      try { addStandings(e.v.native63 ? { originals: -10, settlers: -4 } : { settlers: -8, originals: -3 }, 'you threw ' + e.v.name + ' into a fire', { witnesses: W }); } catch (_) {}
      for (const w of W) { if (w === e) continue; try { remember68(w, 'throw16', 'Saw the newcomer throw ' + e.v.name + ' into the fire.', typeof playerDNA === 'function' ? playerDNA().uid : 0); bumpFeel(w, 'fear', 35, 'fire'); } catch (_) {} }
      if (W.length) { const w = W.find(x => x !== e); if (w) try { npcSay(w, ['Get them out! GET THEM OUT!', 'Water! Somebody, water!', 'God in heaven— what have you done?'][(Math.random() * 3) | 0], 3200); } catch (_) {} }
    } else { try { const W = witnessesAt(P.x, P.z) || []; if (W.length) npcSay(W[0], ['Burn it! Let it burn!', 'Keep it in there— keep it IN!'][(Math.random() * 2) | 0], 2800); } catch (_) {} }
  }
  function land(e) {
    ST.landed++; T.flare = 1; try { burstCol(T.lx, T.ly + .4, T.lz, [1, .58, .16], 26, 5); burstCol(T.lx, T.ly + .2, T.lz, [.25, .2, .18], 10, 2.5); } catch (_) {}
    try { sfx.hiss && sfx.hiss(); CBS.blunt(); if (PAD.on) rumble(.5, .4, 160); } catch (_) {}
    if (e.dead) return; try { FIRE16.catchFire(e, T.k >= 3 ? 16 : 11); } catch (_) {} if (e.v) e.burnDose16 = (e.burnDose16 || 0) + (T.k >= 3 ? 3.5 : 2.2); else e.hp -= T.k >= 3 ? 6 : 3;
  }
  /* a death by the fire you threw them into is murder */
  { const vd = villagerDies; villagerDies = function (e) { try { if (e && e.v && e.v.thrown16 && performance.now() - e.v.thrown16 < 90000 && e.v.deathCause69 === 'burned') { e.v.thrown16 = 0; ST.deaths++; crime('murder', e.x, e.z, null); try { crier(e.v.name + ' was thrown into a fire and burned to death.'); } catch (_) {} } } catch (_) {} return vd.apply(this, arguments); }; }
  try { if (typeof COMP16 !== 'undefined') COMP16.BASE.burnthrow = -14; } catch (_) {}
  /* ---------- the grapple: the second Triangle near a fire throws them in ---------- */
  { const old = cbGrapple; cbGrapple = function () { try { const g = CB.grap; if (g && g.type === 'hold' && g.e && !T.on && canGrab(g.e) && landFor(g.e) && start(g.e)) return; } catch (err) { ST.err = String(err && err.message); } return old.apply(this, arguments); }; }
  HH.on('actionsFor:filter', function (a) {
    try { if (T.on || bmOn || (typeof IN !== 'undefined' && IN.on) || P.riding || P.burn16 > 0) return a; const e = CB.grap && CB.grap.type === 'hold' && canGrab(CB.grap.e) ? CB.grap.e : targetNear(); if (!e || !landFor(e)) return a;
      a.push({ n: pale(e) ? 'Throw the Pale One into the fire' : 'Throw ' + e.v.name + ' into the fire', ic: '', fn: () => start(e) }); } catch (err) { ST.err = String(err && err.message); } return a;
  }, { id: 'lead/throw16:acts', owner: 'lead', order: 99496 });
  /* ---------- an outlaw who has you in a hold near a fire throws you in ---------- */
  function npcThrow() { const g = CB.grap; if (!g || g.type !== 'held' || !g.e || g.t > .25 || g.mash >= g.need || P.burn16 > 0) return; const e = g.e;
    let mean = !!(e.outlaw || e.raid); try { if (!mean && e.v && law && law.rel && (law.rel[e.v.name] ?? 0) <= -60) mean = true; } catch (_) {} if (!mean) return;
    const l = landFor(P); if (!l) return; CB.grap = null; ST.thrownP++; const dx = l.x - P.x, dz = l.z - P.z, d = Math.hypot(dx, dz) || 1;
    P.vx = dx / d * Math.min(7, d * 2.2); P.vz = dz / d * Math.min(7, d * 2.2); P.vy = 5; CB.jolt = .5; try { CBS.blunt(); if (PAD.on) rumble(.9, .8, 300); } catch (_) {}
    try { npcSay(e, ['Burn, then.', 'Warm yourself.', 'In you go.'][(Math.random() * 3) | 0], 2400); } catch (_) {}
    PT.t = .45; PT.x = l.x; PT.z = l.z; }
  /* the player's landing, a moment later in game time */
  const PT = { t: 0, x: 0, z: 0 };
  function playerLand(dt) { if (!(PT.t > 0)) return; PT.t -= dt; if (PT.t > 0) return; try { if (FIRE16.flamesAt(P.x, P.z) > .3 || Math.hypot(P.x - PT.x, P.z - PT.z) < 1.8) FIRE16.catchFire(P, 7); } catch (_) {} }
  /* ---------- the look: the fire roars up around the body ---------- */
  try { FIRELOOK16.provider(function (add) { if (T.flare < .03) return; add('throw16', T.lx, T.ly, T.lz, .7 + .9 * T.flare, 'sheet', 300 + 1300 * T.flare, Math.min(1, T.flare * 1.4)); }); } catch (_) {}
  /* ---------- the bodies (on the normal rig: two arms, two legs; poses only) ---------- */
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!T.on || !dn || !A || !A.legs || !A.P0 || !A.T1 || !A.H1) return; const t = T.t, ph = T.ph, s = Math.sin(t * 14), c = Math.cos(t * 14);
    if (o && o.player63) { if (o.armsOnly63 || o.viewmodel63) return;
      if (ph === 'grip' || ph === 'turn') { /* hands in the collar and the shoulder, leaning in, feet working round */
        A.T1[0] = -.16; A.T1[1] = Math.sin(t * 6) * .12; A.H1[0] = -.05; A.la = 1.35; A.ra = 1.4; A.lf = 1.05; A.rf = .95; A.lz = .12; A.rz = -.12;
        if (ph === 'turn') { A.legs[0] = .3 + .25 * s; A.legs[1] = -.35 - .2 * Math.abs(s); A.legs[2] = .3 - .25 * s; A.legs[3] = -.35 - .2 * Math.abs(c); } return; }
      if (ph === 'heave') { const u = (t - TURN) / (HEAVE - TURN); A.P0[0] = D.legLen * (1 - .1 * Math.sin(u * Math.PI)); A.T1[0] = -.25; A.T1[1] = .45 - 1.1 * u; A.la = 1.5 - .5 * u; A.ra = 1.6 + .4 * u; A.lf = .9; A.rf = .7 - .5 * u; A.lz = .1; A.rz = -.1; A.legs[0] = .55; A.legs[1] = -.6; A.legs[2] = -.15; A.legs[3] = -.2; return; }
      /* the follow-through, then standing there watching it burn */
      const w = ph === 'fly' ? 1 : ph === 'lie' ? 1 - .3 * Math.min(1, (t - HEAVE - T.ft) / LIE) : Math.max(0, .7 - (t - HEAVE - T.ft - LIE) / 1.2);
      if (w <= 0) return; A.T1[0] += (-.3 - A.T1[0]) * w; A.ra += (1.75 - A.ra) * w; A.rf += (.08 - A.rf) * w; A.rz += (-.05 - A.rz) * w; A.la += (.55 - A.la) * w; A.lf += (.6 - A.lf) * w;
      A.legs[0] += (.6 - A.legs[0]) * w; A.legs[1] += (-.5 - A.legs[1]) * w; A.legs[2] += (-.25 - A.legs[2]) * w; return; }
    if (dn.uid !== T.uid || (o && (o.corpse63 || o.player63))) return;
    if (ph === 'grip' || ph === 'turn') { /* hands on the thrower's forearms, leaning back away from it, feet scrabbling */
      A.T1[0] = .18; A.H1[0] = .12; A.la = 1.15; A.ra = 1.1; A.lf = 1.55; A.rf = 1.5; A.lz = .18; A.rz = -.18;
      if (ph === 'turn') { A.legs[0] = .45 * s; A.legs[1] = -.45 - .35 * Math.abs(s); A.legs[2] = -.45 * s; A.legs[3] = -.45 - .35 * Math.abs(c); } return; }
    if (ph === 'heave') { const u = (t - TURN) / (HEAVE - TURN); A.T1[0] = .2 + .25 * u; A.H1[0] = .2; A.la = 1.3; A.ra = 1.25; A.lf = 1.4; A.rf = 1.3; A.legs[0] = .5 * u; A.legs[1] = -.9 * u; A.legs[2] = .35 * u; A.legs[3] = -.7 * u; return; }
    if (ph === 'fly') { /* thrown backwards: the body tips back, legs kick up, arms fling out */ const u = clamp((t - HEAVE) / T.ft, 0, 1);
      A.P0[1] = -1.25 * u; A.P0[3] = Math.sin(t * 7) * .15; A.T1[0] = .25; A.H1[0] = .3; A.la = 2.3 + .2 * s; A.ra = 2.2 - .2 * s; A.lf = .35; A.rf = .45; A.lz = -.55; A.rz = .55;
      A.legs[0] = .9 + .3 * s; A.legs[1] = -.7; A.legs[2] = .6 - .3 * s; A.legs[3] = -.4; return; }
    if (ph === 'lie') { /* in the fire: down on the back, writhing */ A.P0[0] = .22; A.P0[1] = -1.45; A.P0[3] = Math.sin(t * 9) * .25; A.la = 2 + .5 * s; A.ra = 1.8 - .5 * c; A.lf = 1.2 + .6 * c; A.rf = 1.4 + .6 * s; A.lz = -.4; A.rz = .4; A.legs[0] = .6 + .4 * s; A.legs[1] = -1 - .4 * c; A.legs[2] = .4 - .4 * s; A.legs[3] = -.8 + .4 * c; }
  }, { id: 'lead/throw16:pose', owner: 'lead', order: 99497 });
  HH.on('tick:filter', function (r, dt) {
    try { if (!running || paused || inMenu) return r; if (T.on) step(Math.min(dt || 0, .05)); else if (T.flare > .03) T.flare *= Math.max(0, 1 - (dt || 0) * .9); npcThrow(); playerLand(dt || 0); } catch (err) { if (!ST.err) ST.err = String(err && err.stack || err); T.on = false; } return r;
  }, { id: 'lead/throw16:tick', owner: 'lead', order: 99498 });
  HH.on('startGame:before', function () { T.on = false; T.e = null; T.flare = 0; }, { id: 'lead/throw16:reset', owner: 'lead', order: 99499 });
  return { T, ST, start, landFor, canGrab, targetNear, npcThrow, state: () => Object.assign({}, ST, { on: T.on, ph: T.ph, t: +T.t.toFixed(2), flare: +T.flare.toFixed(2) }) };
})();
window.THROW16 = THROW16;
