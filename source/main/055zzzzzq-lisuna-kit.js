/* =====================================================================================================================
   055zzzzzq KIT16 (HH.lisunaKit16): what Lisuna carries.

   What: her shepherd's pole (`pole16`, POLE16) and her carved bone knife (`ivuus16`, BONE16) go into her inventory and
   onto her hotbar, so they are picked, held, swung and carried like any other weapon in the game. Nothing special
   happens at the point of use: `giveItem` puts them on the bar, `cbWeapon()` resolves them through their own `WC`
   entries, and the pole rides on her back in the carry place it was added to.

   Why: Jessie, 24 Dec 2026, having asked for the pole and the knife — "Also put the bone and Shepards pole in her
   inventory, she should be able to use like any other weapon." Until now the items existed and nothing handed them
   over, which made them a promise rather than a thing she owns.

   When: whenever the player is Lisuna — her own three days (`HH.lisunaDays.live()`) or one of her days inside Mateo's
   story (`HH.whoWakes16.awake`). Given once each. If she loses, drops or trades one afterwards it stays lost: the game
   does not quietly put it back, because she is meant to feel the lack of it. A new story gives them again.

   Why she has them at all (docs/LISUNA.md section 5b): Ivo Reed taught her the pole and Nessa Clay taught her the
   knife. The knife is hers — a Keilan girl of eighteen at or near thamei owns the blade she was taught on. The pole is
   a working tool every herder on this island carries.

   Hooks: 000's `giveItem`, which already puts a new item in the first empty hotbar slot. No other module is edited.
   Frame rules: one check every two seconds, shared with nothing, allocating nothing; it stops asking once both are out.
   Save: kit16 {pole, knife} — both optional, so an old save loads and simply gets them on the next check.
   Test: tests/pole-and-flesh.cjs.
   ===================================================================================================================== */
const KIT16 = (() => {
  const ST = { pole: 0, knife: 0, err: '' };
  /* In the module, carried in the save by the hooks below; `story` is no global here. See 055zzzzzr for the whole story. */
  const REC = { pole: 0, knife: 0 };
  const rec = () => REC;

  /* Is the player Lisuna? This is the game's own way of asking whose part is being played, copied from 055zzzzx's
     story replay: `whoWakes16.awake` for one of her days inside Mateo's story, and otherwise the leg of her own act
     on `shore18`'s state.

     NOT `HH.lisunaDays.live()`, which was the first thing tried here and is wrong twice over: it is only set once a
     scripted leg of her days has run, so she would walk around her own island with empty hands until one did, and it
     is never set back to null, so once it had been set Mateo would be handed her knife. */
  function hers() {
    try {
      /* SAFE16 does this properly and caches it: shore18.state() is a deep JSON copy and this runs on the tick. */
      if (HH.safeHouse16 && HH.safeHouse16.hers) return HH.safeHouse16.hers();
      if (HH.whoWakes16 && HH.whoWakes16.awake) return true;      /* her day, inside his story */
      const leg = HH.shore18 && HH.shore18.state && HH.shore18.state();
      return !!(leg && leg.lisuna && leg.lisuna.leg);             /* her own act is the one running */
    } catch (_) { return false; }
  }

  /* Hand them over. Returns what was given this time, so a scene can say so. */
  function give(force) {
    const got = [];
    try {
      const R = rec();
      if (!R.knife || force) {
        if (typeof BONE16 !== 'undefined' && BONE16.give()) { R.knife = 1; ST.knife++; got.push('ivuus16'); }
        else if ((inv.ivuus16 | 0) > 0) R.knife = 1;
      }
      if (!R.pole || force) {
        if ((inv.pole16 | 0) > 0) R.pole = 1;
        else { giveItem('pole16', 1); R.pole = 1; ST.pole++; got.push('pole16'); }
      }
      if (got.length) { try { refreshHotbar(); } catch (_) {} }
    } catch (x) { ST.err = 'give: ' + String(x && x.message || x); }
    return got;
  }

  let acc = 0;
  HH.on('tick:filter', function (r, dt) {
    try {
      if (!running || paused || inMenu) return r;
      const R = rec(); if (R.pole && R.knife) return r;          /* both out: stop asking */
      acc += dt || 0; if (acc < 2) return r; acc = 0;
      /* Jessie, 24 Dec: the pole lives on its spot in her house and she takes it on the way out, so nothing is handed
         over here any more. SAFE16 (055zzzzzr) is the only way she is armed. Kept as the fallback for a save that is
         already past the house with neither in hand, so nobody is left defenceless by the change. */
      if (hers() && !(HH.safeHouse16 && HH.safeHouse16.spotted())) give(false);
    } catch (x) { ST.err = 'tick: ' + String(x && x.message || x); }
    return r;
  }, { id: 'lead/kit16:tick', owner: 'lead', order: 99507 });

  HH.on('extSave:filter', function (d) { try { const R = rec(); if (R.pole || R.knife) d.kit16 = { pole: R.pole | 0, knife: R.knife | 0 }; } catch (_) {} return d; }, { id: 'lead/kit16:save', owner: 'lead', order: 99508 });
  HH.on('extLoad:after', function (d) { try { const R = rec(); R.pole = (d && d.kit16 && d.kit16.pole) | 0; R.knife = (d && d.kit16 && d.kit16.knife) | 0; } catch (_) {} }, { id: 'lead/kit16:load', owner: 'lead', order: 99509 });
  HH.on('startGame:before', function () { try { const R = rec(); R.pole = 0; R.knife = 0; } catch (_) {} }, { id: 'lead/kit16:reset', owner: 'lead', order: 99510 });

  return { ST, give, hers, state: () => Object.assign({}, ST, rec()) };
})();
window.KIT16 = KIT16;
HH.lisunaKit16 = KIT16;
