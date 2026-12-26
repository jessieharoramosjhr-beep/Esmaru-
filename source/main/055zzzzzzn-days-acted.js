/* ===================== [THE DAYS, ACTED 16] BEGIN · owner claudeA =====================
   Jessie, 26 Dec 2026: "You should be able to see it from what they're doing, and then the caption should only be what they're saying."
   The stage directions for Lisuna's days (055zzzc) and what comes after them (055zzzzt, 055zzzs, 055zzzv, 055zzzu, 055zzzp). Most of these scenes already had their people doing the
   thing that the page then told as well; here the telling is gone and what was only told is done: the prints measured against her own foot, the rope taken off him, a name said into an
   ear. Paragraph by paragraph (HH.acted16.beats), because these pages are put together from what the player did. How a row is written: 055zzzzzzl. What was read before: docs/LISUNA-DAYS.md 15. */
if (HH.acted16) (() => {
  const A = HH.acted16, NEAR = { near: 1.75 }, SAD = { brow: .3, browIn: .55, smile: -.25 }, SOFT = { smile: .18, browIn: .2, lid: .12 }, SCARED = { wide: .5, brow: .35, browIn: .6, jaw: .10 }, HARD = { brow: -.4, browIn: .35, smile: -.25 }, SHUT = { lid: 1 };
  A.grip.tie16 = [0, -.09, -.03, 1, 0, 0, 1];

  A.add([
    /* ---------- the second morning ---------- */
    [/^The boat is drawn up under the cliff/, { near: 0, hold: 7.4, say: [], act: [
      [0, S => S.look('Lisuna', 'sea', .5).lens('Lisuna.face', 1.15).face('Lisuna', { browIn: .5, wide: .2 })], [2.2, S => S.look('Lisuna', 'home', .9).face('Lisuna', SAD)], [4.0, S => S.lens().lay('ashRight16', 'Lisuna', 'ground').look('Lisuna', 'thing:ashRight16', .6)],
      [4.8, S => S.hand('Lisuna', 'r', 'thing:ashRight16', .9, 'flat').set('Lisuna', { lean: -.30 }, .9).lens('thing:ashRight16', .95, .35)], [6.4, S => S.rub('Lisuna', 'r', .02, .6)]] }],
    [/Her heel always fitted inside mine/, { near: 0, hold: 7.6, say: [], act: [
      [0, S => S.hand('Lisuna', 'r', 'heel', .6, 'pinch').look('Lisuna', 'heel', .4)], [1.2, S => S.hand('Lisuna', 'r', 'heel', .1, 'spread')], [2.0, S => S.hand('Lisuna', 'r', 'Lisuna.foot', .9, 'spread').look('Lisuna', 'Lisuna.foot', .6)],
      [3.6, S => S.hand('Lisuna', 'r', 'heel', .9, 'spread').look('Lisuna', 'heel', .6)], [4.9, S => S.hand('Lisuna', 'r', 'past heel', .5, 'point').face('Lisuna', { browIn: .7, wide: .35 }, .4)], [6.2, S => S.look('Lisuna', 'post', .7).hand('Lisuna', 'r', 'lap', .9, 'fist')]] }],
    [/^Two taps\. I wait for two back/, { near: 0, hold: 5.2, say: [], act: [[0, S => S.look('Lisuna', 'post', .3).face('Lisuna', { wide: .4, browIn: .5 })], [1.5, S => S.look('Lisuna', 'post', .1).set('Lisuna', { lean: .1 }, .3).face('Lisuna', { wide: .55, browIn: .7, jaw: .1 }, .2)], [3.6, S => S.face('Lisuna', { wide: .3, browIn: .5, brow: -.2 }, .6)]] }],
    [/Inside the wall someone is eating/, { near: 0, hold: 3.4, say: [], act: [[0, S => S.look('Lisuna', 'post', .4).face('Lisuna', SCARED)], [1.8, S => S.hand('Oren', 'r', 'Oswin.arm', .9, 'flat').rub('Oren', 'r', .03, .5)], [3.0, S => S.hand('Lisuna', 'l', 'mouth', .6, 'flat')]] }],
    [/^Oswin Reed\. I was nine/, { near: 0, act: [[.2, S => S.face('Lisuna', { wide: .5, browIn: .8, tears: .4 }, .4)], [1.4, S => S.hand('Lisuna', 'l', 'mouth', .7, 'flat')]] }],
    [/^He pushes the bigger piece back|^He wipes the rim with his thumb/, { near: 0, act: [[0, S => S.look('Lisuna', 'away', .7).face('Lisuna', { lid: .5, browIn: .8, tears: .7 })]] }],
    [/^I step back\. A stone slides/, { near: 0, hold: 3.6, say: [], act: [[.1, S => S.set('Lisuna', { step: -.34, lean: .08 }, .5)], [.5, S => { S.sound('stepGravel', .5); S.look('Oren', 'Lisuna.face', .2).face('Lisuna', SCARED, .15); }], [1.6, S => S.look('Oswin', 'Lisuna.face', .7)]] }],
    [/It wasn’t her on the path\. It was never her/, { near: 0, act: [[0, S => S.look('Oren', 'Lisuna.face', .4).look('Lisuna', 'Oren.face', .4)], [5.6, S => S.look('Lisuna', 'Oswin.foot', .8)], [6.8, S => S.look('Lisuna', 'down', .8).face('Lisuna', { ...SAD, lid: .5, tears: .8 })]] }],
    [/^We drive it with a stone, the two of us/, { near: 0, act: [
      [0, S => S.hand('Lisuna', 'r', 'ground', .3, 'grip').hand('Oren', 'l', 'ground', .3, 'grip').look('Lisuna', 'Lisuna.right', .2).look('Oren', 'Oren.left', .2)], [.55, S => S.tap('Lisuna', 'r', 1).set('Oswin', { shake: 1.2, lean: .12 }, .12).face('Oswin', { lid: .8, browIn: .6 }, .1)], [1.0, S => S.set('Oswin', { shake: 0, lean: 0 }, .5).face('Oswin', { lid: .2 }, .4)],
      [1.45, S => S.tap('Lisuna', 'r', 1).set('Oswin', { shake: 1.2, lean: .12 }, .12).face('Oswin', { lid: .8, browIn: .6 }, .1)], [1.9, S => S.set('Oswin', { shake: 0, lean: 0 }, .5).face('Oswin', { lid: .2 }, .4).look('Oren', 'Lisuna.face', .6).look('Lisuna', 'Oren.face', .6)], [3.4, S => S.hand('Oren', 'r', 'Lisuna.arm', .8, 'half')]] }],
    [/^He looks at me for a long time/, { near: 0, act: [[0, S => S.look('Oren', 'Lisuna.face', .5).look('Lisuna', 'down', .8).face('Oren', HARD)]] }],
    /* ---------- the ferry knot ---------- */
    [/^“Lisuna\. You have the face people bring/, { act: [[0, S => S.carry('Dara', 'r', 'cordBit16').hand('Dara', 'r', 'front', .01, 'pinch').hand('Dara', 'l', 'Dara.right', .5, 'pinch').rub('Dara', 'l', .02, 1.2).look('Dara', 'Lisuna.face', .5)], [3.2, S => S.rub('Dara', 'l', 0).hand('Dara', 'r', 'show', .8, 'pinch')]] }],
    [/^(I show her how the cloth was tied|“I saw him at the post)/, { act: [
      [0, S => S.carry('Dara', 'l', 'cordBit16').hand('Dara', 'l', 'front', .01, 'half').hand('Lisuna', 'r', 'Lisuna.left', .7, 'pinch').hand('Lisuna', 'l', 'front', .6, 'half').rub('Lisuna', 'r', .03, .8).look('Lisuna', 'Lisuna.left', .4).look('Dara', 'Lisuna.left', .5)],
      [1.7, S => S.hand('Dara', 'r', 'wrist', .9, 'half').look('Dara', 'Dara.left', .7).face('Dara', { ...SAD, tears: .3 })], [3.0, S => S.rub('Lisuna', 'r', 0).hand('Lisuna', 'r', '', .8, 'rest').hand('Lisuna', 'l', '', .8, 'rest').look('Lisuna', 'Dara.face', .5)],
      [3.6, S => S.hand('Dara', 'l', 'mouth', .7, 'pinch').hand('Dara', 'r', 'front', .7, 'pinch')], [4.6, S => S.set('Dara', { nod: .22 }, .15)], [5.0, S => S.set('Dara', { nod: 0 }, .5).hand('Dara', 'l', 'front', .8, 'half').look('Dara', 'Lisuna.face', .6)]] }],
    [/^She doesn’t look up\./, { act: [[0, S => S.carry('Dara', 'l', 'cordBit16').hand('Dara', 'l', 'front', .01, 'half').hand('Dara', 'r', 'Dara.left', .3, 'pinch').rub('Dara', 'r', .02, 1.4).look('Dara', 'Dara.left', .3).look('Lisuna', 'Dara.face', .4)], [4.6, S => S.rub('Dara', 'r', 0).face('Dara', { ...SAD, lid: .4 }).set('Dara', { drop: .02 }, 1)], [7.4, S => S.look('Dara', 'Lisuna.face', .8)]] }],
    [/^“At first light\.” She makes me say it again/, { say: [['Lisuna', 'Al alba.', .3], ['Lisuna', 'Al alba.', .8], ['Ralena', '“At first light.” I want to know why you were close enough to hear it.'.replace(/[“”]/g, ''), .5]], act: [[0, S => S.look('Ralena', 'Lisuna.mouth', .4).look('Lisuna', 'Ralena.face', .4)], [1.6, S => S.hand('Ralena', 'r', 'Lisuna.arm', .6, 'half')], [3.4, S => S.look('Ralena', 'sea', .6)], [5.2, S => S.look('Ralena', 'Lisuna.face', .5).face('Ralena', SCARED)]] }],
    /* ---------- the long way ---------- */
    [/^She sets the jar down at her door/, { near: 0, act: [[0, S => S.look('Asha', 'post', .8).look('Lisuna', 'down', .8)], [2.4, S => S.look('Asha', 'Lisuna.face', .6)]] }],
    [/^She weighs the jar in her hand/, { near: 0, act: [[4.2, S => S.set('Lisuna', { nod: -.22 }, .3)], [4.8, S => S.set('Lisuna', { nod: 0 }, .4).look('Lisuna', 'post', .8).face('Lisuna', SCARED)]] }],
    [/^Cold\. It tastes of the jar/, { near: 0, act: [[0, S => S.hand('Lisuna', 'r', 'mouth', .6, 'flat').face('Lisuna', { smile: .3, browIn: .3 })], [1.2, S => S.hand('Lisuna', 'r', '', .7, 'rest').face('Asha', { smile: .4, tears: .2 })]] }],
    [/^Behind me, a long way behind/, { near: 0, say: [['Asha', 'I’m not walking round the whole hill for your nerves!', .3]], hold: 3.6, act: [[.2, S => S.look('Lisuna', 'past', .3)], [2.8, S => S.set('Lisuna', { turn: 2.6 }, .5).face('Lisuna', SCARED, .2)]] }],
    [/^The peg is in the grass/, { near: 0, say: [['Asha', 'Oswin. Oswin. Oswin!', .5]] }],
    [/^Two for the ferry\. Wait for him to turn/, { near: 0, say: [] }],
    [/^“You knew what he’d answer/, { near: 0, act: [[0, S => S.hand('Asha', 'r', 'Lisuna.right', .5, 'clasp').hand('Asha', 'l', 'Lisuna.left', .5, 'clasp').look('Asha', 'Lisuna.right', .3)], [1.5, S => S.look('Asha', 'Lisuna.left', .4)], [2.6, S => S.look('Asha', 'Lisuna.face', .5)], [3.4, S => S.hand('Asha', 'r', '', .5, 'half').hand('Asha', 'l', '', .5, 'half').set('Asha', { step: -.45 }, .9).face('Asha', HARD)]] }],
    [/^(I drag her back by her cloak|I put my arm in his mouth)/, { near: 0, hold: 5.2, say: [['Oren', 'Tami romatha. Tami romatha.  The rope holds.', 1.6]], act: [[0, S => S.look('Oren', 'Oswin.ear', .4)], [.2, S => S.face('Asha', SCARED, .2).face('Lisuna', SCARED, .2)], [2.4, S => S.look('Lisuna', 'Asha.face', .7)], [3.6, S => S.face('Oren', { ...SAD, tears: .8 }).set('Oren', { nod: .12 }, .6)]] }],
    [/^She lifts the jar onto her hip/, { near: 0, say: [] }],
    [/^I take it from her with both hands/, { near: 0, say: [], act: [] }],
    [/^Her door\. The jar has pulled at my arm/, { near: 0, hold: 1.6, say: [], act: [[.2, S => S.set('Lisuna', { side: .14, drop: .02 }, .7).face('Lisuna', { browIn: .5, jaw: .08, lid: .2 }, .5)], [1.5, S => S.look('Lisuna', 'down', .5)]] }],
    [/^Ash has blown into the heel/, { near: 0, say: [], act: [] }],
    /* ---------- the third morning: the trees ---------- */
    [/^Dara is already at the wall\. She hasn’t slept\.[^]*He holds out the other end/, { near: 0, say: [], act: [[0, S => S.face('Dara', { lid: .45, browIn: .4 }, .4).look('Oren', 'Lisuna.face', .5)], [.8, S => S.look('Lisuna', 'Oren.left', .5)]] }],
    [/^Dara is already at the wall\. She hasn’t slept\./, { near: 0, act: [[0, S => S.face('Dara', { lid: .45, browIn: .4 }, .4).look('Dara', 'Lisuna.face', .5)]] }],
    [/^Oren tests it against his wrist and nods/, { near: 0, act: [[0, S => S.look('Oren', 'Oren.left', .3).hand('Oren', 'l', 'front', .5, 'fist')], [.7, S => S.set('Oren', { lean: .10 }, .3)], [1.2, S => S.set('Oren', { lean: 0, nod: .2 }, .25).look('Oren', 'Lisuna.face', .4)], [1.5, S => S.set('Oren', { nod: 0 }, .3).hand('Oren', 'l', '', .7)]] }],
    [/^Oren’s bowl is still in my hands/, { near: 0, say: [], act: [] }],
    [/^Dara takes the rope off him herself/, { near: 0, hold: 10.5, say: [], act: [
      [0, S => S.set('Dara', { step: .30, lean: -.22 }, 1).hand('Dara', 'r', 'Oswin.belt', .9, 'grip').hand('Dara', 'l', 'Oswin.belt', 1, 'grip').look('Dara', 'Oswin.belt', .4)], [2.2, S => S.hand('Dara', 'l', 'Oswin.cheek', .9, 'flat').hand('Dara', 'r', '', .9, 'grip').set('Dara', { step: .36, lean: -.12 }, .8).look('Dara', 'Oswin.ear', .5)],
      [3.3, S => S.face('Dara', { jaw: .2, browIn: .5, tears: .6 }, .2).look('Lisuna', 'down', .5)], [3.7, S => S.face('Dara', { jaw: .04 }, .15)], [4.0, S => S.face('Dara', { jaw: .16 }, .15)], [4.4, S => S.face('Dara', { ...SAD, jaw: 0, tears: .8 }, .4).face('Oswin', { lid: .1, browIn: .5, wide: .3 }, .5)],
      [5.2, S => S.look('Oswin', 'Lisuna.right', .8).look('Lisuna', 'Oswin.face', .6)], [6.6, S => S.look('Oswin', 'Oren.face', .8)], [7.8, S => S.hand('Dara', 'l', '', .8).set('Dara', { step: 0, lean: 0 }, 1).look('Oswin', '', .5).go('Oswin', 0, .85)]] }],
    [/^I set Oren’s bowl on a root/, { near: 0, say: [['Oren', 'Nuvetan olvunsa toliltha.  The Pale one went to the woods. I saw it.', 2.2]], act: [[0, S => S.look('Oren', 'Lisuna.left', .6)], [1.8, S => S.look('Oren', 'trees', .9).look('Lisuna', 'Oren.face', .8)]] }],
    [/^I take his good arm\. He lets me/, { near: 0, say: [['Oren', 'You told it right. I hate that you told it right.', 4.6]], act: [[0, S => S.hand('Lisuna', 'r', 'Oren.arm', .8, 'half').look('Lisuna', 'Oren.face', .5)], [1.8, S => S.hand('Oren', 'r', 'Oren.left', .9, 'pinch').hand('Oren', 'l', 'front', .8, 'half').rub('Oren', 'r', .03, .8).look('Oren', 'Oren.left', .5).lens('Oren.left', .8, .1)], [4.4, S => S.rub('Oren', 'r', 0).lens().look('Oren', 'Lisuna.face', .6).face('Oren', { ...HARD, tears: .5 })]] }],
    [/^I don’t go in yet\. I sit on the step/, { near: 0, say: [], act: [[.5, S => S.look('Lisuna', 'goats', .8)], [4.5, S => S.look('Lisuna', 'down', 1).face('Lisuna', { ...SAD, lid: .3 })]] }],
    /* the men, seen from the trunk */
    [/^The man in the hat looks straight at me/, { near: 0, say: [], act: [[0, S => S.look('Álvaro', 'Lisuna.face', .5).face('Lisuna', SCARED)]] }], [/^Gil turns\. Álvaro points/, { near: 0, say: [], act: [[0, S => S.look('Gil', 'Álvaro.face', .4).hand('Álvaro', 'r', 'out', .6, 'point').look('Álvaro', 'Álvaro.right', .4)]] }],
    [/^Gil points beyond the headland/, { near: 0, say: [], act: [[0, S => S.hand('Álvaro', 'r', '', .6).hand('Gil', 'r', 'out', .6, 'point').look('Gil', 'Gil.right', .4).look('Álvaro', 'Gil.right', .5)]] }],
  ], NEAR);

  /* What she keeps from her mother: nothing is said. She has it in her hand, and closes the hand when the door moves. */
  for (const k of ['That it didn’t hurt at first', 'His house name\\. Asha', 'That he turned round when I called', 'That the knot at his waist', 'Where the bowl is', 'What Oren said halfway', 'That Asha gave me the first mouthful', 'That the heel in the ash'])
    A.add([[new RegExp('^' + k), { near: 0, hold: 4.6, say: [], act: [[0, (S, p) => { S.lens('Lisuna.face', 1.05).look('Lisuna', 'Lisuna.left', .5); if (/didn’t hurt/.test(p)) S.hand('Lisuna', 'r', 'wrist', .8, 'clasp'); else if (/heel in the ash/.test(p)) S.hand('Lisuna', 'r', 'foot', .8, 'flat'); else if (/knot at his waist/.test(p)) S.carry('Lisuna', 'r', 'cordBit16').hand('Lisuna', 'r', 'front', .7, 'pinch'); else S.hand('Lisuna', 'r', 'lap', .7, 'fist').hand('Lisuna', 'l', 'Lisuna.right', .8, 'clasp'); }], [2.8, S => S.look('Lisuna', 'door', .35).face('Lisuna', { wide: .3, browIn: .5 }, .3)], [3.3, S => S.carry('Lisuna', 'r', '').hand('Lisuna', 'r', 'lap', .5, 'fist').hand('Lisuna', 'l', 'lap', .6, 'half').face('Lisuna', { smile: -.1, brow: .1 }, .5)]] }]]);

  /* ---------- the third morning, at home: put together from what she did, so paragraph by paragraph ---------- */
  A.beats([
    [/^“Stay off the shore after dark/, 0, S => S.look('Ralena', 'down', .4).look('Lisuna', 'Ralena.face', .5)],
    [/^“You kicked so hard, before you were born/, 0, S => S.hand('Ralena', 'r', 'belly', .8, 'flat').look('Ralena', 'Lisuna.face', .5).face('Ralena', { ...SOFT, tears: .4 }).face('Lisuna', SOFT)],
    [/^Mother turns my piece round so the crisp edge/, 4.6, (S, p) => S.lay('crust16', 'Ralena', 'between').hand('Ralena', 'r', 'thing:crust16', .5, 'half').look('Ralena', 'thing:crust16', .3).look('Lisuna', 'thing:crust16', .4).face('Lisuna', { smile: .55, lid: .2 }, 1.2).face('Ralena', { smile: .5, lid: .2 }, 1.2)],
    [/^There’s flour in the creases of her wrist/, 3.6, S => S.hand('Ralena', 'r', 'front', .4, 'half').hand('Lisuna', 'r', 'Ralena.right', 1.1, 'half').set('Lisuna', { lean: -.2 }, .8).look('Lisuna', 'Ralena.right', .4).face('Ralena', HARD, 1.6)],
    [/^(“Agua\. Cuerda\.” Water\. Rope)/, 0, S => S.hand('Ralena', 'r', 'mouth', .6, 'pinch').look('Ralena', 'Lisuna.face', .5), 'Agua. Cuerda. Water. Rope. Al alba?… At first light. Where did you hear that?', 'Ralena'],
    [/^“Amara brought the lamp back/, 0, S => S.hand('Ralena', 'r', 'Lisuna.cheek', 1.2, 'flat').rub('Ralena', 'r', .012, .8).look('Ralena', 'Lisuna.cheek', .5).face('Ralena', SOFT)],
    [/^Ivo has tied the little shell/, 3.0, S => S.carry('Lisuna', 'l', 'cordBit16').hand('Lisuna', 'l', 'front', .6, 'pinch').look('Lisuna', 'Lisuna.left', .4).hand('Lisuna', 'r', 'Lisuna.left', .9, 'point').face('Lisuna', SAD)],
    [/^(Ivo is still on the ridge|Ivo whistled back from the ridge)/, 2.6, S => S.look('Lisuna', 'cliff', .6).look('Ralena', 'cliff', .8)],
    [/^Asha is at our door before the fire is lit/, 0, S => S.look('Lisuna', 'door', .4).look('Ralena', 'door', .5), 'I heard you from the spring. Don’t do that near them again.', 'Asha'],
    [/^Mother doesn’t ask about the whistle/, 3.0, S => S.look('Ralena', 'door', .4).look('Lisuna', 'Ralena.face', .6).face('Ralena', SCARED)],
    [/^There’s a gourd of goat’s milk on our step/, 3.2, S => S.carry('Lisuna', 'r', 'washBowl16').hand('Lisuna', 'r', 'front', .7, 'cup').hand('Lisuna', 'l', 'Lisuna.right', .8, 'cup').look('Lisuna', 'Lisuna.right', .4).face('Lisuna', SOFT)],
    [/^I can hear Oren’s goats under the rock/, 2.6, S => S.look('Lisuna', 'past', .5).face('Lisuna', SAD)],
    [/^“Asha came here shaking/, 0, S => S.look('Ralena', 'Lisuna.face', .4).look('Lisuna', 'down', .9)],
    [/^“Lina has Asha’s arm in the sameli smoke/, 0, S => S.look('Ralena', 'Lisuna.face', .4).look('Lisuna', 'away', .9).face('Lisuna', { ...SAD, tears: .6 })],
    [/^“Hold out your arm\.”/, 1.8, S => S.hand('Ralena', 'r', 'between', .6, 'open').set('Ralena', { lean: -.2 }, .7).look('Ralena', 'Lisuna.left', .4)], [/^I don’t\.$/, 2.2, S => S.hand('Lisuna', 'l', 'belly', .4, 'fist').hand('Lisuna', 'r', 'wrist', .5, 'clasp').set('Lisuna', { twist: .3, lean: .1 }, .4).look('Lisuna', 'away', .4).face('Lisuna', SCARED)],
    [/^“Don’t lie to the keeper of names/, 0, S => S.hand('Ralena', 'r', 'lap', .8, 'half').set('Ralena', { lean: 0 }, .8).look('Ralena', 'Lisuna.face', .3).face('Ralena', HARD)],
    [/^I tell her how we used to walk in one set/, 0, S => S.hand('Lisuna', 'r', 'between', .5, 'flat').look('Lisuna', 'Lisuna.right', .4).look('Ralena', 'Lisuna.right', .5).face('Ralena', SOFT), 'I know. You came home with four dirty feet.', 'Ralena'],
    [/^I tell her about the two knots on Aulinai’s wrist/, 0, S => S.hand('Lisuna', 'r', 'wrist', .5, 'pinch').look('Lisuna', 'Lisuna.left', .4).look('Ralena', 'Lisuna.left', .5).face('Ralena', { lid: 1, browIn: .8, tears: 1 }, 1.6)],
    [/^She doesn’t ask about Aulinai/, 4.2, S => { S.carry('Ralena', 'r', 'crust16').hand('Ralena', 'r', 'front', .4, 'cup').look('Ralena', 'Ralena.right', .4); S.lay('crustBit16', 'Lisuna', 'between').look('Lisuna', 'Ralena.right', .5).hand('Ralena', 'r', 'between', 1.6, 'cup').face('Ralena', { ...SAD, tears: .5 }); }],
    [/^I rub the back of my head/, 2.6, S => S.hand('Lisuna', 'r', 'crown', .7, 'flat').rub('Lisuna', 'r', .02, 1).face('Lisuna', { ...SAD, lid: .3 })],
    [/^I draw two circles in the crumbs/, 4.4, S => S.hand('Lisuna', 'r', 'between', .5, 'point').rub('Lisuna', 'r', .04, .9).look('Lisuna', 'Lisuna.right', .3).look('Ralena', 'Lisuna.right', 1.4)],
    [/^I run a nail down the leg of my stool/, 2.8, S => S.hand('Lisuna', 'l', 'ground', .6, 'point').rub('Lisuna', 'l', .03, .7).look('Lisuna', 'Lisuna.left', .5)],
  ], 1.75);
})();
/* ===================== [THE DAYS, ACTED 16] END ===================== */
