/* ===================== [YPICK16] what Y means: the thing nearest the centre of your view ===================== */
/* Jessie, 16 Dec: "work on the Y fix". The primary button (Y on the pad, E on keys, INTERACT on touch) acts on tgtEnt
   or, with no person, on the thing under the crosshair (actionsFor). Three writers set tgtEnt: the crosshair ray
   (001 updateTarget), the sleeper pick (011 NIGHT72) and the "a person you face beats a prop" fallback with its
   half-second stickiness (026 target105). That fallback took Y from what the player was looking at: on the First Light
   beach a shipmate two metres to one side took the canoe, and a villager beside a door took the door.
   One rule now decides, after every writer has run: the thing nearest the centre of your view wins.
     1. A person or thing the crosshair itself touches: angle 0.
     2. A person the fallback found: the angle to them, less half their body width (a near person is wide).
     3. The canoe when you stand by it: the angle to it, less half its length, and a small story nudge.
   Smallest angle wins; on a tie the nearer one wins. A lock (LT), a fight, a carry, menus and Build mode are left
   alone. The person fallback itself is kept: with nothing usable at the centre, the person you face still answers Y.
   No allocation per frame: scalars only. */
(() => {
  const ST = { swaps: 0, kept: 0, why: '', aimE: null, aimUse: false, aimD: 0, pAng: 0, oAng: 0 };
  const PERSON_HALF = .38, CANOE_HALF = 2.2, STORY = .06, TIE = .02;
  /* the crosshair, read after the whole updateTarget chain (this module loads last) */
  { const old = updateTarget; updateTarget = function () {
    const r = old.apply(this, arguments);
    try {
      ST.aimE = tgtEnt;
      const hit = tgt && !tgt.none;
      ST.aimD = hit ? tgt.t : 0;
      ST.aimUse = !!(hit && (tgt.prop || (B[tgt.b] && (B[tgt.b].use || (typeof canHarvestInWalk === 'function' && canHarvestInWalk(tgt.b))))));
    } catch (_) { ST.aimUse = false; }
    return r;
  }; }
  function angTo(x, z, half) {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1e-3;
    const c = (fx * dx + fz * dz) / d;
    return Math.max(0, Math.acos(c < -1 ? -1 : c > 1 ? 1 : c) - Math.atan2(half, d));
  }
  function canoeBy() {
    const C = HH.canoe18;
    if (!C || typeof C.near !== 'function' || !C.near() || (C.riding && C.riding()) || (C.occupied && C.occupied())) return null;
    const m = C.model && C.model();
    return m && Number.isFinite(m.x) ? m : null;
  }
  function settle() {
    const e = tgtEnt;
    /* 17 Dec: 040's third-person dot can make a person the target inside the updateTarget chain, so the "crosshair"
       read above can be that person while she stands off-centre. Only a person truly under the centre skips the weighing. */
    if (!e || (e === ST.aimE && !(e.v && angTo(e.x, e.z, PERSON_HALF) > TIE))) return;
    if (!running || inMenu || paused || P.dead || bmOn || IN.on || gp.on) return;
    if (CB.lock || CB.grap || CB.aim || (typeof BODY63 !== 'undefined' && (BODY63.carry || BODY63.phase))) return;
    if (typeof PAD !== 'undefined' && PAD.on && PAD.l2Was) return;
    if (typeof realFight837 === 'function' && realFight837()) return;
    if (e.inBed72) return;
    const pd = Math.hypot(e.x - P.x, e.z - P.z), pAng = angTo(e.x, e.z, PERSON_HALF);
    let oAng = Infinity, od = Infinity, what = '';
    if (ST.aimUse) { oAng = 0; od = ST.aimD; what = 'crosshair'; }
    const m = canoeBy();
    if (m) { const d = Math.hypot(m.x - P.x, m.z - P.z), a = Math.max(0, angTo(m.x, m.z, CANOE_HALF) - STORY); if (a < oAng || (a === oAng && d < od)) { oAng = a; od = d; what = 'canoe'; } }
    if (oAng === Infinity) return;
    const objectWins = oAng < pAng - TIE || (Math.abs(oAng - pAng) <= TIE && od < pd);
    ST.pAng = pAng; ST.oAng = oAng;
    if (objectWins) { tgtEnt = ST.aimE === e ? null : ST.aimE; ST.swaps++; ST.why = what + ' ' + oAng.toFixed(2) + ' beats ' + (e.v && e.v.name || e.type) + ' ' + pAng.toFixed(2); }
    else { ST.kept++; ST.why = (e.v && e.v.name || e.type) + ' ' + pAng.toFixed(2) + ' beats ' + what + ' ' + oAng.toFixed(2); }
  }
  HH.on('combatTick:before', function () { try { settle(); } catch (err) { ST.why = 'error ' + (err && err.message); } },
    { id: 'lead/ypick16', owner: 'lead', order: 99700 });
  window.YPICK16 = { settle, state: () => Object.assign({}, ST, { aimE: ST.aimE && (ST.aimE.v && ST.aimE.v.name || ST.aimE.type) || null }) };
})();
/* ===================== [YPICK16] END ===================== */
