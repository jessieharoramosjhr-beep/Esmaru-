/* =====================================================================================================================
   055zzzzzo BONE16 (HH.bone16): Lisuna's carved bone knife.

   What: her own knife, carved from bone, hers from the start of her act — not crafted, not traded for. It is a real
   blade: it cuts, it skins, it butchers, and it takes flesh off a dead Pale One (COOK16's `cutPale`, 055zzm), which
   until now wanted a steel dagger, an axe or a sword and so refused the only blade an islander has.

   Why: Jessie, 24 Dec 2026: she "should have one of the stick things as a weapon as well as her carved bone knife".
   The pole is 055zzzzzn; this is the blade. Giving it the existing `dagger` tool type is deliberate: every place in the
   game that already asks "is this a blade?" — butchery, skinning, cutting Pale flesh, the law on a drawn weapon —
   answers yes without a second system being written beside it.

   Research (docs/SHEPHERDS-POLE.md shares the sheet; [S] sourced, [G] a game inference):
   - [S] Espinosa: tabonas, obsidian flakes, were used to bleed and to cut. The islanders' cutting edge is stone or
     bone, never iron, in 1495. The game's existing Hunting Knife (`dagger`, 008) is a Castilian thing.
   - [G] Bone takes an edge that is poorer than stone and much poorer than steel, so this does less damage than the
     steel knife and is slower to cut with. It is hers because it is hers, not because it is good.

   Hooks: 008's dagger class and WC, 055zzm's cutPale, 054e's skinning. No new combat, no new butchery.
   Frame rules: nothing runs per frame. Save: nothing of its own; the item lives in the inventory like any other.
   Test: tests/pole-and-flesh.cjs checks that the bone knife cuts a Pale One.
   ===================================================================================================================== */
const BONE16 = (() => {
  const ST = { given: 0, cuts: 0, err: '' };

  /* The item. Tool type `dagger`, so the whole game already knows what it is; tier 1 and dmg 2 against the steel
     knife's tier 2 and dmg 3, because bone is the worse edge [G]. */
  defI('ivuus16', 'Carved Bone Knife', 'tool', { tool: { type: 'dagger', tier: 1, dmg: 2 },
    desc: 'Hers. A long splinter of bone ground to an edge and bound with fibre. It cuts, and it is the only blade on the island that is not theirs.' });

  /* The icon: a pale bone blade on a wound grip. */
  HH.on('iconURL:filter', function (r, id) {
    if (id !== 'ivuus16') return r; if (iconCache[id]) return iconCache[id];
    const c = document.createElement('canvas'); c.width = c.height = 16; const x = c.getContext('2d');
    const px = (a, b, col, w, h) => { x.fillStyle = col; x.fillRect(a, b, w || 1, h || 1); };
    for (let i = 0; i < 9; i++) px(3 + i, 11 - i, '#ddd6c2', 2, 1);     /* the blade */
    px(11, 2, '#efe9da', 2, 2);                                          /* the point */
    for (let i = 0; i < 4; i++) px(2 + i, 13 - i, '#8a7450', 2, 1);      /* the bound grip */
    px(2, 13, '#6b5838', 2, 2);
    return iconCache[id] = c.toDataURL();
  }, { id: 'lead/bone16:icon', owner: 'lead', order: 99500 });

  /* In the hand: short, pale, and nothing like a Castilian knife. 034's view-model helpers. */
  HH.on('drawViewModel:after', function (vb) {
    try { if (thirdPerson63() && CAMERA63.dist >= .55) return; const w = cbWeapon(); if (!w || w.id !== 'ivuus16') return; const pose = vmPose(), G = { p: pose.p, R: vmEuler(pose.r[0], pose.r[1], pose.r[2]) };
      const bone = [.87, .84, .74], grip = [.54, .45, .3], bind = [.74, .64, .45];
      vmBox(G, 0, .16, 0, .012, .12, .028, bone, vb);
      vmBox(G, 0, .3, 0, .008, .035, .018, bone, vb);
      vmBox(G, 0, -.01, 0, .019, .055, .032, grip, vb);
      vmBox(G, 0, .04, 0, .021, .012, .034, bind, vb);
    } catch (_) {} }, { id: 'lead/bone16:vm', owner: 'lead', order: 99501 });

  /* Cutting flesh from a dead Pale One wanted dagger, axe or sword (055zzm `cutPale`). The bone knife is a dagger, so
     it passes that check with nothing added here. The same is true of 054e's skinning and the law's drawn weapon.

     Hers from the start. Her act calls this when it makes the player her (055zzz7 / 055zzzb). */
  function give() {
    try { if ((inv.ivuus16 | 0) > 0) return false; giveItem('ivuus16', 1); ST.given++; try { refreshHotbar(); } catch (_) {} return true; }
    catch (err) { ST.err = String(err && err.message); return false; }
  }

  return { ST, give, state: () => Object.assign({}, ST) };
})();
window.BONE16 = BONE16;
HH.bone16 = BONE16;
