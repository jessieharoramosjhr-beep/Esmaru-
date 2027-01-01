/* =====================================================================================================================
   055zzz2 TORCH16: a pine-heart torch (tea), carried in the left hand.

   What: the one new item of the body-controls change (docs/plans/BODY-CONTROLS.md). A bundle of resinous Canary-pine
   heartwood bound with plant fibre, made in the satchel from sticks and fibre. It is lit at any fire (or from a burning
   brand), burns for a while, burns faster in rain, goes out when the water reaches the hand that holds it, and is snuffed when it leaves the hand
   or is holstered (D-pad up tap: he grinds it out; lighting it draws it again).

   How it plugs in (one system, no parallel fire):
   - The lit torch IS FIRE16's burning brand with a longer life: while it is held and lit, P.brand16 carries its burn
     time. So FIRE16's flame visual, its rain burn rate, its "Set fire to …" actions and its witnessed arson (event71,
     remember68, crime) all work unchanged. This module only keeps the torch's own fuel (P.torch16) in step.
   - Light: 031's held-light and ALVARO_LIFE16's isLight already treat a held id matching /torch/ as a light; both now
     ask TORCH16.dark() so an unlit torch gives no light.
   - Pad (Esmaru layout, 055zzz1): LT raises it (a wider pool of light, the arm up); RT sets alight what is in front.
   - Pose: a layer on poseBones:pose for the player, the left arm carrying or raising it.

   Research (docs/FIRE.md, "Light: tea torches"): [S] tea, the resin-soaked heartwood of old Canary pines, was split for
   torches and bonfires and lit sawmills before electric light (ULPGC, ULL); [S] a 16th-century chronicle on islanders'
   "lanzas de tea"; [S, weak] medieval torches burned 15-60 minutes. [G] 10 minutes of game time per torch (the game
   day is short). Gap: no source confirms prehispanic Canarians carried tea torches.
   ===================================================================================================================== */
const TORCH16 = (() => {
  const ID = 'torch16', LIFE = 600, ST = { lit: 0, out: 0, raised: false, arson: 0, snuffed: 0 };
  defI(ID, 'Pine-heart Torch', 'tool', { tool: { type: 'torch', tier: 1, dmg: 1 } });
  RECIPES.push({ out: ID, n: 1, need: { stick: 2, fiber: 1 } });
  if (P.torch16 == null) P.torch16 = 0;
  let lit = false;
  const holding = () => { try { const h = held(); return !!(h && h.id === ID); } catch (_) { return false; } };
  const isLit = () => lit && holding() && P.brand16 > 0, inHand = () => holding() && !CB.holster && !(typeof SW119 !== 'undefined' && SW119.swim);
  function light(from) {
    if (!holding()) return; if (!(P.torch16 > 0)) P.torch16 = LIFE;
    try { CB.holster = false; } catch (_) {}
    lit = true; ST.lit++; P.brand16 = Math.max(P.brand16 || 0, P.torch16);
    try { toast('torch16', from === 'brand' ? 'You touch the brand to the pine. The resin catches and spits.' : 'You hold the pine to the flames. The resin catches with a black, sweet smoke.', 3000); } catch (_) {}
    try { sfx.fire ? sfx.fire() : sfx.ui && sfx.ui(); } catch (_) {}
  }
  function snuff(why) {
    if (!lit) return; lit = false; ST.snuffed++; P.torch16 = Math.max(0, P.brand16 || 0); P.brand16 = 0; ST.raised = false;
    if (why === 'water') try { toast('torch16', 'The torch hisses out in the water.', 2200); } catch (_) {}
    else if (why === 'stow') try { toast('torch16', 'You grind the torch out against the ground. There is pine left in it.', 2200); } catch (_) {}
  }
  function burnedOut() { lit = false; ST.out++; ST.raised = false; P.torch16 = 0; try { takeItem(ID, 1); } catch (_) {} try { if (typeof refreshHotbar === 'function') refreshHotbar(); } catch (_) {}
    try { toast('torch16', 'The torch gutters down to a stub and dies. The resin is spent.', 2600); } catch (_) {} }

  /* the lit torch is the brand: keep its fuel in step after FIRE16's tick (rain burns it faster there) */
  HH.on('tick:filter', function (r) {
    try { if (!running) return r;
      if (lit) {
        if (!holding() || CB.holster) snuff('stow');
        else if (P.inWater && waterAt(P.x, P.y + (ST.raised ? 2.1 : 1.25), P.z)) snuff('water'); /* wading keeps it dry; water at the hand puts it out */
        else if (!(P.brand16 > 0)) burnedOut();
        else P.torch16 = P.brand16;
      }
      if (!lit) ST.raised = false;
    } catch (_) {}
    return r;
  }, { id: 'lead/torch16:tick', owner: 'lead', order: 99480 });

  /* Y actions: light it at a fire or from a brand; a brand already in hand is not taken twice */
  HH.on('actionsFor:filter', function (a) {
    try { if (typeof bmOn !== 'undefined' && bmOn || IN.on || !holding()) return a;
      for (let k = a.length - 1; k >= 0; k--) if (a[k] && a[k].n === 'Take a burning brand') a.splice(k, 1);
      if (!lit) {
        const f = FIRE16.nearestFire(P.x, P.z, 2.8);
        if (f) a.unshift({ n: 'Light the torch', ic: '', fn: () => light('fire') });
        else if (P.brand16 > 0) a.unshift({ n: 'Light the torch from the brand', ic: '', fn: () => light('brand') });
      }
    } catch (_) {}
    return a;
  }, { id: 'lead/torch16:actions', owner: 'lead', order: 99473 });

  /* RT with the torch lit: set alight what is in front (FIRE16's arson: witnessed, remembered, a crime) */
  function rt() {
    if (!isLit()) return false; const t = FIRE16.targetInFront();
    if (!t) { try { toast('torch16', 'Nothing in front of you will take the flame.', 1600); } catch (_) {} return true; }
    ST.arson++; FIRE16.setAlight(t); return true;
  }
  function raise(on) { ST.raised = !!on && isLit(); }

  /* the raised torch throws a wider pool of light; the plain held light comes from 031 */
  HH.on('light116:lights', function (list) {
    try { if (ST.raised && isLit() && !bmOn && Array.isArray(list)) list.push({ x: P.x - Math.sin(P.yaw) * .3, y: P.y + 2.1, z: P.z - Math.cos(P.yaw) * .3, r: 12, c: [1, .52, .2], i: 1.1, ph: 2.1 }); } catch (_) {}
    return list;
  }, { id: 'lead/torch16:light', owner: 'lead', order: 99480 });

  /* the left arm: the torch carried forward, or held high */
  HH.on('poseBones:pose', function (A, D, dn, o) {
    if (!A || !o || !o.player63 || o.fight || o.carry63 || o.viewmodel63 || !isLit()) return;
    if (ST.raised) { A.la = 2.75; A.lf = .25; A.lz = -.15; } else { A.la = .75; A.lf = 1.25; A.lz = -.1; }
  }, { id: 'lead/torch16:pose', owner: 'lead', order: 99481 });

  /* where the flame sits: the left hand, higher when raised (FIRE16 draws it there) */
  const FL = { side: -1, y: 1.25, at: null };   /* at: where the wood of it ends, when it is drawn (055zzzzzzzzg, since 1 Jan 2027; before that it was a flame without a torch) */
  function flame() { FL.at = isLit() && HH.tools16 && HH.tools16.torchAt ? HH.tools16.torchAt() : null; FL.side = isLit() ? -1 : 1; FL.y = ST.raised && isLit() ? 2.15 : 1.25; return FL; }

  HH.on('extSave:filter', function (d) { try { d.torch16 = { fuel: +(lit ? P.brand16 : P.torch16 || 0).toFixed(1) }; } catch (_) {} return d; }, { id: 'lead/torch16:save', owner: 'lead', order: 99480 });
  HH.on('extLoad:after', function (d) { try { lit = false; P.torch16 = d && d.torch16 ? +d.torch16.fuel || 0 : 0; } catch (_) {} }, { id: 'lead/torch16:load', owner: 'lead', order: 99480 });
  HH.on('startGame:before', function () { lit = false; P.torch16 = 0; ST.raised = false; }, { id: 'lead/torch16:reset', owner: 'lead', order: 99480 });

  return { ID, ST, light, snuff, rt, raise, flame, holding, inHand, isLit, dark: () => holding() && !isLit(),
    state: () => ({ lit: isLit(), fuel: +(lit ? P.brand16 : P.torch16 || 0).toFixed(1), raised: ST.raised, n: inv[ID] | 0, made: ST.lit, out: ST.out, snuffed: ST.snuffed, arson: ST.arson }) };
})();
window.TORCH16 = TORCH16;
