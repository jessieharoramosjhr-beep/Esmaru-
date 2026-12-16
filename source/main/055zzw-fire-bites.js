/* ===================== [BITE16] a fire burns whoever steps into it; you can cook at every fire · lead =====================
   Jessie, 16 Dec (screenshot of the landing camp's supper fire, standing in it): "This fire doesn't burn anyone,
   please fix that, I should be able to cook here and it should also be able to burn me and npcs".
   What was wrong:
   - FIRE16 counted fire props (the supper fire fire70, hearths, bonfires, firepits, the camp kitchen fire) as warmth
     only. Flames that set people alight came only from burning houses, wildfire cells and placed campfire blocks, so
     you could stand in, or on, the supper fire and nothing happened. The supper fire is also solid (block), so you
     could stand on top of it.
   - Cooking (COOK16) is offered only for raw food you carry. At the landing the food is in the camp store (the
     unloaded cargo), and near the canoe Y always opened the canoe, so at that fire there was nothing to press.
   What it does now:
   - Every lit fire prop has a burning core the size of its flames (from its footprint). Anyone in it, or standing on
     top of it, catches fire through FIRE16.catchFire: the player, villagers, crew, the Pale and beasts. In the core
     the odds are high each moment (clothes catch in about a second [G, FIRE.md: clothing ignites in seconds in open
     flame]); being pushed or thrown in (THROW16) already works the same way. An unlit fire burns no one.
   - While you burn, the existing FIRE16 rules run: panic, drop and roll (B), water, smothering; burns can kill.
   - Cooking at any fire: raw food you carry as before, and also from the camp store when you carry none ("Roast
     fish from the camp store"); with nothing raw at all, the fire says what it can cook. Near the canoe, Y at a fire
     opens the fire's choices (the canoe is still the first of them).
   Frame rules: the fire list is refreshed once a second into a reused array; the burn check runs at 10 Hz over the
   few fires, and only for people within 3 m of one. */
(function () {
  'use strict';
  const ST = { stepped: 0, npcStepped: 0, beasts: 0, storeCook: 0, yFire: 0, fires: 0, err: null };
  const IDS = new Set(['hearth', 'campfire', 'bonfire', 'fire70', 'kitfire67', 'firepit', 'hall']);
  const FL = []; let flN = 0, flT = 0, acc = 0;
  function fl(i) { return FL[i] || (FL[i] = { x: 0, z: 0, y: 0, r: .5, top: 1 }); }
  function refresh() {
    const t = performance.now(); if (t - flT < 1000) return; flT = t; flN = 0;
    for (const p of props) { const tt = p.t; if (!tt || !(tt.emit > 0) || tt.warm === false) continue; if (!(IDS.has(p.tid) || (tt.warm && p.tid !== 'torch'))) continue;
      if (p.tid === 'hall') continue; /* a hall's hearth is part of a building: its fire is inside, by the wall */
      const o = fl(flN++); o.x = p.cx; o.z = p.cz; o.y = p.y; const w = Math.min(tt.w || 1, tt.d || 1); o.r = Math.max(.42, Math.min(1.5, w * .48)) + (tt.block ? .42 : .2); /* a solid fire stops you at its stones: touching it is being in it */ o.top = tt.block ? 1.25 : .9; if (flN >= 120) break; }
    ST.fires = flN;
  }
  /* how deep into a fire's flames this point is: 0 none .. 1 at the heart (standing on top counts) */
  function inFire(x, y, z) { let f = 0; for (let i = 0; i < flN; i++) { const o = FL[i], dx = o.x - x, dz = o.z - z; if (dx > 2 || dx < -2 || dz > 2 || dz < -2) continue; const dy = y - o.y; if (dy < -.6 || dy > o.top + .35) continue;
      const d = Math.hypot(dx, dz); if (d < o.r) f = Math.max(f, 1 - d / o.r * .5); } return f; }
  function step(dt) {
    if (typeof FIRE16 === 'undefined' || !FIRE16.catchFire) return; refresh(); if (!flN) return;
    if (!IN.on && !P.dead && !isCreative() && !(P.burn16 > 0)) { const f = inFire(P.x, P.y, P.z); if (f > 0 && Math.random() < 1 - Math.pow(1 - .55 * f, dt * 10)) { ST.stepped++; FIRE16.catchFire(P, 5 + f * 4); try { caption('[fire] You are in the flames'); } catch (_) {} } }
    for (const e of ents) { if (e.dead || e.burn16 > 0 || e.carcass72 || e.hidden) continue; if (e.v && (e.v.inside || e.v.captive && e.v.captive.inside)) continue;
      let near = false; for (let i = 0; i < flN; i++) { const o = FL[i]; if (Math.abs(o.x - e.x) < 3 && Math.abs(o.z - e.z) < 3) { near = true; break; } } if (!near) continue;
      const f = inFire(e.x, e.y, e.z); if (f > 0 && Math.random() < 1 - Math.pow(1 - .5 * f, dt * 10)) { if (e.v) ST.npcStepped++; else ST.beasts++; FIRE16.catchFire(e, 5 + f * 4); } }
  }
  HH.on('tick:filter', function (r, dt) { try { if (!running || paused || inMenu || bmOn) return r; acc += dt; if (acc >= .1) { step(acc); acc = 0; } } catch (e) { ST.err = String(e && e.message || e); } return r; }, { id: 'lead/bite16:tick', owner: 'lead', order: 99620 });
  /* ---------- cooking at any fire, from the camp store too ---------- */
  const raws = () => (typeof COOK16 !== 'undefined' ? Object.keys(COOK16.RAW) : []);
  function atFire() { if (typeof COOK16 === 'undefined') return null; const F = COOK16.fireHere(P.x, P.z); return F.o ? F : null; }
  HH.on('actionsFor:filter', function (a) {
    try { if (!running || ACT.cur || !Array.isArray(a) || IN.on || isCreative() && false) return a; const F = atFire(); if (!F) return a; const R = raws(); if (!R.length) return a;
      if (R.some(id => (inv[id] | 0) > 0)) return a; /* COOK16 already offers what you carry */
      const st = town && town.stock || {}, id = R.find(k => (st[k] | 0) > 0 && ITEMS[k]);
      if (id) { const n = Math.min(2, st[id] | 0), word = COOK16.RAW[id][2];
        a.push({ n: 'Roast ' + word + ' from the camp store' + (n > 1 ? ' (' + n + ')' : ''), ic: '', fn: () => { const k = Math.min(n, (town.stock[id] | 0)); if (!(k > 0)) { toast('bite16', 'The store has none left.', 2400); return; }
          stockAdd(id, -k); giveItem(id, k, true); ST.storeCook++; COOK16.cook(id); } }); }
      else a.push({ n: 'Cook at the fire', ic: '', fn: () => toast('bite16', 'Nothing raw to cook. Fish from the canoe or meat from a hunt can be roasted here, on a green stick over the coals.', 4200) });
    } catch (e) { ST.err = String(e && e.message || e); } return a;
  }, { id: 'lead/bite16:cook', owner: 'lead', order: 99630 });
  /* ---------- near the canoe, Y at a fire opens the fire's choices (the canoe is still the first of them) ---------- */
  if (HH.direct1203 && HH.direct1203.world) { const old = HH.direct1203.world; HH.direct1203.world = function (g, B, pr) {
    try { if (pr(3) && HH.canoe18 && !HH.canoe18.riding() && HH.canoe18.near() && !tgtEnt && !ACT.cur && !gp.on && !BODY63.carry && running && !inMenu && !paused) { const F = atFire(); if (F && F.d < 2.6 && walkUse()) { ST.yFire++; return true; } } } catch (e) { ST.err = String(e && e.message || e); }
    return old.apply(this, arguments); }; }
  window.BITE16 = { ST, inFire, refresh: () => { flT = 0; refresh(); }, list: () => FL.slice(0, flN), state: () => Object.assign({}, ST) };
})();
/* ===================== [BITE16] END ===================== */
