/* ===================== [HEED16] reach for someone, and they stop and turn to you ===================== */
/* Played 19 Dec on the virtual pad (tests/pale-bite-play.cjs): holding Y on a villager to open every action, the villager
   kept walking through the hold. On a slow device the hold builds frame by frame (055zzz1: below 12.5 fps each frame
   counts for at most 0.08 s), so they had walked out of reach before the list opened, and the actions for them were gone.
   The test had to hold them in place by hand. People do not walk on while someone steps up to speak to them: they stop
   and turn to face you [G].
   How: while BODYPAD16 counts a Y hold toward the action list (T.y >= 0 with Y down), the villager in the crosshair when
   the hold began, within 4 m and not hostile, fighting, fleeing, hidden, asleep or carried, stands still and turns to the
   player. After their own AI has chosen a step (villagerAI:after), their step is cancelled and _faceP turns them toward
   the player at updateEnt's own turning rate, so the turn is animated, not a snap. Their route is kept: when Y comes up
   (a tap does its action, a hold opens the list, which pauses the island) they go on with their day.
   Scalars only, no allocation per frame. Research: none beyond play. Owner claudeA. */
const HEED16 = (() => {
  const api = { on: true, who: null, held: 0, err: null };
  const REACH = 4;
  function fit(e) {
    return !!(e && e.type === 'villager' && !e.dead && e.v && !e.hostile && !e.hidden && !e.carried && !e.carried63 && !e.flee &&
      e.state !== 'flee' && !e.brawl && !e._hhFight && e._dyT == null && !e.v.sleeping && !(e.hold63) && Math.hypot(e.x - P.x, e.z - P.z) <= REACH);
  }
  // Acquire exactly once, after the normal crosshair and prop rules.
  // Never recruit a passer-by if the first target becomes unavailable.
  api.begin = function (target) {
    api.who = api.on && fit(target) && cbClear111(target) ? target : null;
    if (api.who) api.held++;
  };
  api.release = function () { api.who = null; };
  HH.on('villagerAI:after', function (e) {
    if (e !== api.who) return;
    try {
      if (!api.on || !fit(e) || !cbClear111(e)) { api.release(); return; }
      e.wantSp = e.dirx = e.dirz = 0;
      // The travel integrator otherwise coasts for another fraction of a step.
      if (e.onGround) e.vx = e.vz = 0;
      e._faceP = true;
    } catch (x) { api.release(); api.err = String(x && x.message || x); }
  }, { id: 'heed16/stand', stage: 'villagerAI#peoples118', owner: 'claudeA', order: 99448 });
  return api;
})();
window.HEED16 = HEED16;
