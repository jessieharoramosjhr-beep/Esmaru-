/* ===================== [HURL16] RT throws whoever is in your hands · lead =====================
   Jessie, 16 Dec: "When holding someone you should be able to throw them with RT".
   In your hands means any of the three holds the game has (the same three DARKHOLD16 reads):
   - carried over the shoulder (BODY63.carry, a living person);
   - gripped in a grapple (CB.grap 'hold'): before, only a second Triangle threw, and RT punched;
   - dragged (CARRY72).
   RT now throws them:
   - with a fire close enough, it is THROW16's throw into the fire (its beats, resistance, the law and memory);
   - anywhere else, a hard heave the way you face: they fly a couple of metres, land and are knocked down, as the
     grapple's own throw already did (cbStagger; a brawler loses strength). From the shoulder the heave starts higher
     and lands harder. A person you were carrying with their leave (hurt, asleep, ill) did not agree to this: it is
     assault, witnessed and remembered.
   It shows: a short two-handed heave on the player's arms (poseBones:pose), a grunt, the thrown person's cry, and the
   grapple's hit sound when they land. The handheld handler runs first (direct1203.world), so RT is not lost to an
   aimed weapon or a lasso only while nobody is in your hands.
   The flight (fix, 16 Dec): the first version only added to the body's velocity, but every walker's steering pulls its
   velocity back to what it wants within a tenth of a second, so the person moved 0.31 m. Now the thrown body carries
   a small flight record (e.hurl16, made once per throw) and, while it is in the air, updateEnt skips their AI and
   steering and moves them ballistically under real gravity (GRAVITY1145), with light air drag and heavy drag in
   water. When they land they slide a little and are knocked down (knT/knD/stunT, the same fields a heavy blow sets),
   then get up through the body106 recovery as after any knockdown. Horizontal speed 5.5 m/s and the existing launch
   (4 x launchScale1145 up) give about half a second in the air: some 2.5-3 m, more from the shoulder.
   Frame rules: one reused state; nothing allocated per frame. */
(function () {
  'use strict';
  const ST = { thrown: 0, intoFire: 0, fromCarry: 0, fromGrip: 0, fromDrag: 0, assault: 0, landed: 0, lastDist: 0, grapThrows: 0, err: null };
  const H = { t: 0 };
  function inHands() {
    try {
      if (BODY63.carry && BODY63.carry.living63 && !BODY63.phase) { const e = typeof carryEntity63 === 'function' ? carryEntity63() : null; return e && !e.dead ? { e, how: 'carry' } : null; }
      if (CB.grap && CB.grap.type === 'hold' && CB.grap.e && !CB.grap.e.dead) return { e: CB.grap.e, how: 'grip' };
      if (typeof CARRY72 !== 'undefined' && CARRY72.e && !CARRY72.e.dead && !CARRY72.e.carcass72) return { e: CARRY72.e, how: 'drag' };
    } catch (_) {}
    return null;
  }
  const cries = ['¡Ay! ¡No!', 'Put me— no!', 'Stop! Stop!', '¡Suéltame!'];
  function hurl() {
    const h = inHands(); if (!h) return false; const e = h.e;
    if (!isCreative() && P.stam < 8) { try { cbMsg('Too tired'); } catch (_) {} return true; }
    const consent = h.how === 'carry' && BODY63.carry && BODY63.carry.consent63;
    /* let go first: off the shoulder at your side, out of the drag, or out of the grip */
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
    if (h.how === 'carry') { const spot = { x: Math.floor(P.x + fx * .8), y: Math.floor(P.y), z: Math.floor(P.z + fz * .8) }; releaseLiving63(e, spot, false); BODY63.carry = null; e.x = P.x + fx * .7; e.z = P.z + fz * .7; e.y = P.y + .9; ST.fromCarry++; }
    else if (h.how === 'drag') { dropDrag72(); ST.fromDrag++; }
    else ST.fromGrip++;
    /* a fire close by: the throw into the fire */
    try { if (typeof THROW16 !== 'undefined') ST.why = { can: THROW16.canGrab(e), land: !!THROW16.landFor(e), on: !!THROW16.T.on, burn: +(P.burn16 || 0).toFixed(1), water: !!P.inWater, riding: !!P.riding }; } catch (_) {}
    try { if (typeof THROW16 !== 'undefined' && THROW16.canGrab(e) && THROW16.landFor(e)) { if (h.how === 'grip') CB.grap = { e, type: 'hold', t: 1.5 }; if (THROW16.start(e)) { ST.intoFire++; ST.thrown++; return true; } } } catch (err) { ST.err = String(err && err.message); }
    if (!isCreative()) P.stam = Math.max(0, P.stam - 14);
    CB.grap = null; const k = h.how === 'carry' ? 1.15 : 1;
    e.vx = fx * 5.5 * k; e.vz = fz * 5.5 * k; e.vy = 4 * launchScale1145 * k; e.dirx = e.dirz = 0; e.wantSp = 0; e.onGround = false;
    e.hurl16 = { t: 0, x0: e.x, z0: e.z, k };
    try { cbStagger(e, 1.4 * k); } catch (_) {}
    if (e.brawl) { e.brawl.hp -= h.how === 'carry' ? 18 : 14; if (e.brawl.hp <= 0) try { cbKO(e); } catch (_) {} } else if (e.v) e.hp = (e.hp || 100) - (h.how === 'carry' ? 4 : 2);
    try { CBS.grunt(); } catch (_) {}
    try { if (e.v) npcSay(e, cries[(Math.random() * cries.length) | 0], 2000); } catch (_) {}
    try { cbMsg('Thrown!', 'combo'); } catch (_) {} try { if (PAD.on) rumble(.5, .7, 160); } catch (_) {}
    if (consent && e.v) { ST.assault++; try { crime('assault', e.x, e.z, null); } catch (_) {} try { remember68(e, 'hurl16-thrown', 'I let them carry me, and they threw me down like a sack.', playerDNA().uid); } catch (_) {} }
    try { fireCombatEvent('grab', hookCombatPayload102('grab', P, e, { broke: false, thrown: true })); } catch (_) {}
    H.t = .45; ST.thrown++; return true;
  }
  if (HH.direct1203 && HH.direct1203.world) { const old = HH.direct1203.world; HH.direct1203.world = function (g, B, pr) {
    try { if (pr(7) && running && !inMenu && !paused && !bmOn && !gp.on && !(typeof THROW16 !== 'undefined' && THROW16.T.on) && !(HH.canoe18 && HH.canoe18.riding()) && inHands() && hurl()) return true; } catch (err) { ST.err = String(err && err.message); }
    return old.apply(this, arguments); }; }
  /* the flight: ballistic until they land, then down */
  if (typeof updateEnt === 'function') { const oldU = updateEnt; updateEnt = function (e, dt) {
    const F = e && e.hurl16; if (!F) return oldU.apply(this, arguments);
    try {
      if (e.dead || e.carried63 || e.drag72 || e.hidden) { e.hurl16 = null; return oldU.apply(this, arguments); }
      F.t += dt; e.dirx = e.dirz = 0; e.wantSp = 0;
      const inW = waterAt(e.x, e.y + .3, e.z), dr = Math.exp(-(inW ? 3 : .12) * dt); e.vx *= dr; e.vz *= dr;
      const ty = npcStep1145(e, dt, inW), d = e.def || {};
      moveBody(e, e.vx * dt, ty, e.vz * dt, d.w || .3, d.h || 1.8);
      if ((F.t > .12 && (e.onGround || (inW && e.vy <= 0))) || F.t > 2.5) {
        e.hurl16 = null; e.vx *= .3; e.vz *= .3; ST.lastDist = Math.hypot(e.x - F.x0, e.z - F.z0); ST.landed = (ST.landed || 0) + 1;
        const kd = 1.3 * F.k; e.knT = Math.max(e.knT || 0, kd); e.knD = Math.max(e.knD || 0, kd); e.stunT = Math.max(e.stunT || 0, kd); e.wind = 0;
        try { CBS.blunt(); } catch (_) {}
      }
    } catch (err) { e.hurl16 = null; ST.err = String(err && err.message); }
  }; }
  /* The grapple's own throw (a second Triangle, 007 cbGrapple) had the same bug: steering ate it. It flies the same way. */
  if (typeof cbGrapple === 'function') { const oldG = cbGrapple; cbGrapple = function () {
    const g = CB.grap, ge = g && g.type === 'hold' ? g.e : null; const r = oldG.apply(this, arguments);
    try { if (ge && !CB.grap && !ge.hurl16 && ge.vy > 0) { const l = Math.hypot(ge.vx, ge.vz) || 1; ge.vx = ge.vx / l * 5.5; ge.vz = ge.vz / l * 5.5; ge.onGround = false; ge.dirx = ge.dirz = 0; ge.wantSp = 0; ge.hurl16 = { t: 0, x0: ge.x, z0: ge.z, k: 1 }; ST.grapThrows++; } } catch (_) {}
    return r; }; }
  /* the heave on the player's arms: both arms thrust out and up, the body turning into it */
  HH.on('tick:filter', function (r, dt) { if (H.t > 0) H.t = Math.max(0, H.t - (dt || 0)); return r; }, { id: 'lead/hurl16:tick', owner: 'lead', order: 99640 });
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!(H.t > 0) || !A || !o || !o.player63 || !A.T1) return; const u = 1 - H.t / .45, s = Math.sin(Math.min(1, u * 1.4) * Math.PI);
    A.ra = 1.1 + .9 * s; A.la = 1.1 + .9 * s; A.rf = .2; A.lf = .2; A.T1[0] = -.15 + .35 * s; if (A.T1.length > 1) A.T1[1] = .25 * s;
  }, { id: 'lead/hurl16:pose', owner: 'lead', order: 99641 });
  window.HURL16 = { ST, inHands, hurl, state: () => Object.assign({}, ST) };
})();
/* ===================== [HURL16] END ===================== */
