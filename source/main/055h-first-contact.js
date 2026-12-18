/* ===================== [FIRST CONTACT v1.12.5] BEGIN ===================== */
/* owner claudeA. Jessie: "continue improving the story and first interactions with the originals, the simple 1 interaction over
   land right felt so boring and honestly tone deaf on what has happened historically."
   The first understood meeting in First Light was one scene: a polite line and three choices about homes. The people of this
   island have met ships before. In the history the game draws on, ships traded for a day and then took people with ropes;
   captives came home years later as interpreters for the men who had bought them; captains read words from a paper on a
   beach, planted a cross and cut a branch, and called that possession; gifts and peace were offered, and broken.
   The meeting is now five beats, and the people speak from that memory:
     1. the raid: how many ships are behind you;
     2. the interpreter: why they speak Castilian, and what they will and will not do with your words;
     3. the ground: who uses this slope and the spring, and whether you will do what the captain did on the south beach;
     4. the terms of guest water, which follow from what you said;
     5. what you bring, when the last gifts came before the ropes.
   Each answer moves Original standing and the speaker's regard, is written into the campaign record, and is kept
   (contact1125) so later chapters can answer it. The original closing choices (homes, the path, look around) end it.
   The meeting stays active until the player answers. A saved meeting can resume with another interpreter. */
(function () {
  'use strict';
  const fresh = () => ({ v: 1, started: 0, done: 0, step: 0, raid: '', interp: '', claim: '', gift: '', who: '' });
  let C = fresh(), finalChoices = null;
  const first = a => String((a && a.v && a.v.name) || '').split(' ')[0];
  const interpreters = new Set(['Mira Vale', 'Bram Vale']);
  const stand = (n, why) => { try { if (n && !isCreative()) addStanding('originals', n, why, { public: true }); } catch (_) {} };
  const regard = (a, n) => { try { if (a && n) addFriend(a, n); } catch (_) {} };
  const note = s => { try { campaignEvent70('contact1125', s); } catch (_) {} };
  const bridgeOf = a => { try { return HH.contact18 ? HH.contact18.bridge(a) : null; } catch (_) { return null; } };
  const ok = a => !!(a && a.v && !a.dead && !a.hidden && !a.v.sleeping && Math.hypot(P.x - a.x, P.z - a.z) < 7);
  let scene = null;
  function say(a, id, title, line, choices, gesture) { return scene({ id: 'shore18-c1125-' + id, actor: a, title: a.v.name + ' · ' + title, line, gesture: gesture || 'listen', choices }); }
  function reply(a, line, next) { return scene({ id: 'shore18-c1125-reply', actor: a, title: a.v.name, line, gesture: 'listen', choices: [{ id: 'on', text: 'Go on.', run: next }] }); }

  /* 1. the raid */
  function raid(a) { C.step = 1;
    let seen = ''; try { seen = HH.contact18.state().phase; } catch (_) {}
    const ivo = /^Ivo /.test(a.v.name) ? 'I watched your landing from the cliff path. A canoe, strangers with bundles, and no ship.\n\n'
      : (seen === 'fleeing' || seen === 'returned') ? 'Ivo came down from the cliff path, running. A canoe, he said, and strangers with bundles, and no ship.\n\n'
      : 'The goatherds saw your canoe from the cliffs. Strangers with bundles, they said, and no ship.\n\n';
    const landing=HH.shore18.state(),night=landing.lisuna,warning=night?.warning;
    const memory=a.v.name==='Mira Vale'&&night?.post?
      (night.cord==='home'?'My daughter sent me a piece of cord this morning. It belongs to someone who is still missing. ':'My daughter went back to the cliffs looking for her friend. ')+
      (landing.order16==='hide'?'She watched you cover her tracks. Why did you do that?':'She heard you give orders on the path. Who gave you the right?')+'\n\n':'';
    const word=warning==='boat'?'Lisuna drew your second landing for us in the ash. We know where you brought the canoe.\n\n':
      warning==='ship'?'Lisuna saw your sail. We had the lamps out before you came ashore.\n\n':ivo;
    const line = memory + word +
      'We have had ships. The last one anchored off the south beach seven summers ago. For two days the men on it traded knives for goats. ' +
      'On the third day they walked eleven of our people down to their boats on ropes. My mother’s brother was one of them. Nobody has come back.\n\n' +
      'So before you ask for anything: how many ships are behind you?';
    return say(a, 'raid', 'the path from the shore', line, [
      { id: 'truth', text: '“I don’t know. Ours left us here, but the Crown sends more ships every year.”', run: () => { C.raid = 'truth'; stand(2, 'Told the Valle de la Ceniza households the truth about the ships to come'); regard(a, 2); note('Asked how many ships were coming, you said more would come every year.'); reply(a, 'You said what you know, even though it is bad. That is more than the last ones gave us.', () => interp(a)); } },
      { id: 'peace', text: '“None. We came alone, to live here in peace.”', run: () => { C.raid = 'peace'; note('Asked how many ships were coming, you promised none would, and spoke of peace.'); reply(a, 'The men with the ropes also said peace. They said it very well. We will watch what you do.', () => interp(a)); } },
      { id: 'sorry', text: '“We are not those men. But I am sorry for what was done to your family.”', run: () => { C.raid = 'sorry'; stand(1, 'Acknowledged the raid on the south beach'); regard(a, 3); note('You said you were sorry for the people taken from the south beach.'); reply(a, 'Sorry does not bring him home. But you said it to my face, and you did not smile while you said it.', () => interp(a)); } },
      { id: 'blade', text: 'Unbuckle your blade and lay it on the ground between you.', run: () => { C.raid = 'blade'; stand(2, 'Laid down a blade at the first meeting'); regard(a, 3); note('At the first meeting you laid your blade on the ground between you.'); reply(a, '(' + first(a) + ' looks at the blade for a long time. Nobody picks it up.)\n\nKeep it. You will need it for wood. But we saw that.', () => interp(a)); } }
    ], 'palm');
  }
  /* 2. the interpreter */
  function interp(a) { C.step = 2; const t = interpreters.has(a.v.name) ? a : bridgeOf(a);
    if (!t || !ok(t)) return ground(a);
    /* v1.12.5: one of the sisters from the boat (055l) can be the one carrying the words; her story is her own */
    const sis = !interpreters.has(t.v.name) && !!(HH.two1125 && HH.two1125.isSister(t)), sh = sis && HH.two1125.isHeld(t);
    const line = sis ? '(' + first(t) + ' speaks for ' + first(a) + ' slowly, in a child’s Keilan that grows surer as she goes.)\n\nYou are wondering how I understand them. I was born on this island. A ship took my sister and me from the goat cliffs when we were children. ' + (sh ? 'You know that. You bought us for it.' : 'I did not know it was this island until I heard them speak.') + '\n\nSo understand what I am. If I carry your words, I carry them exactly. Both ways.' : (t === a ? 'You are wondering why I speak your tongue. ' : 'You are wondering why ' + first(a) + '’s words come to you in Castilian. ') +
      'My father was taken from this coast when he was twelve and sold in Seville. Eight years later a captain bought him, gave him a saint’s name, and brought him back to talk for the ship. ' +
      'He talked for them until he could walk away. He taught us Castilian so that no one could ever lie to us in it again.\n\n' +
      'So understand what I am. If I carry your words, I carry them exactly. Both ways.';
    /* ok() reaches 7 steps but a scene needs its speaker within 5: from farther off she calls the words across, and the
       Keilan speaker holds the scene, so "Go on." never sticks on a scene that could not open */
    let near = false; try { near = safeSceneActor69(t); } catch (_) {}
    const tr = (line, next) => reply(near ? t : a, (near ? '' : '(' + first(t) + ':) ') + line, next);
    return say(near ? t : a, 'interp', near ? 'the interpreter' : 'how they understand you', (near ? line : sis ? line.replace(' slowly, in a child', ' from a few steps away, slowly, in a child') : '(' + first(t) + ' calls this across from a few steps away.)\n\n' + line), [
      { id: 'exact', text: '“Then carry them exactly, even when I say something you won’t like.”', run: () => { C.interp = 'exact'; regard(t, 3); stand(1, 'Asked the interpreter for exact words'); note('You asked ' + first(t) + ' to translate you exactly, both ways.'); tr('Good. Then I will.', () => ground(a)); } },
      { id: 'pay', text: '“Translating is work. I will pay you for it from our store.”', run: () => { C.interp = 'pay'; regard(t, 2); try { const n = Math.min(4, town.stock.bread || 0); if (n && !isCreative()) stockAdd('bread', -n); } catch (_) {} note('You paid ' + first(t) + ' in bread for interpreting.'); tr(sis ? (sh ? 'Pay me? You own me. Pay for my sister’s freedom.' : 'Wages. That is what the letter is for.') : 'My father was never paid. I will take it.', () => ground(a)); } },
      { id: 'soften', text: '“Leave out anything that would make them angry.”', run: () => { C.interp = 'soften'; regard(t, -4); stand(-2, 'Asked an interpreter to soften the words'); note('You asked ' + first(t) + ' to soften your words. They refused.'); tr((sis ? 'No. In the lord’s kitchen I said only what pleased. I will not do it to my own people.' : 'No. That is exactly what they made my father do.') + ' I will tell ' + (t === a ? 'my people' : first(a)) + ' that you asked.', () => ground(a)); } }
    ]);
  }
  /* 3. the ground */
  function ground(a) { C.step = 3;
    const line = 'Now the ground, since that is what every ship wants.\n\nThis slope is winter grazing for three households. The spring above it is shared. When it runs low the households decide together who draws first. ' +
      'No one here can give you ground, because it is not one person’s to give.\n\n' +
      'On the south beach the captain once read from a paper in his language. Then he planted a cross and cut a branch from a tree, and afterwards his men said the island belonged to their king. ' +
      'Is that what you are going to do?';
    return say(a, 'ground', 'whose ground', line, [
      { id: 'ask', text: '“No. We will ask your households, and take only what they agree to.”', run: () => { C.claim = 'asked'; stand(3, 'Promised to ask the households before taking any ground'); regard(a, 2); note('You promised to ask the households and take only what they agree to.'); terms(a); } },
      { id: 'need', text: '“I don’t know yet. My people need water and shelter, or some of them will die.”', run: () => { C.claim = 'need'; stand(1, 'Spoke plainly about the company’s need'); note('You told them what your people need, and promised nothing about the ground.'); terms(a); } },
      { id: 'charter', text: '“Our company carries a charter from the Crown. The land is already granted.”', run: () => { C.claim = 'charter'; stand(-6, 'Told the Valle de la Ceniza households their land was granted by the Crown'); regard(a, -6); try { addStanding('crown', 2, 'Spoke for the Crown’s charter', { public: true }); } catch (_) {} note('You told them the Crown’s charter already granted their land.'); reply(a, 'A paper from a king who has never walked this valley.\n\nThen you are the same as the men on the south beach, only slower.', () => terms(a)); } },
      { id: 'silent', text: 'Say nothing.', run: () => { C.claim = 'silent'; note('Asked whether you would claim the island, you said nothing.'); reply(a, '(They wait. When you say nothing, ' + first(a) + ' nods slowly, as if that were an answer too.)', () => terms(a)); } }
    ], 'point');
  }
  /* 4. the terms, and 5. what you bring */
  function terms(a) { C.step = 4;
    const cold = C.claim === 'charter';
    const line = cold
      ? 'Here is what you get today. Water, because we do not let people die of thirst, not even you. Draw it after the households have drawn, and never wash in the spring.\n\nThe rest you will not be given. If you build on our fields you will have taken them, and everyone on this island will know it.\n\nDid you bring anything, or only the paper?'
      : 'Here is what we can offer today. Draw water at the spring after the households have drawn, never before dawn, and never wash in it. Keep your fire at the shore. ' +
        'When the households eat together they will talk about homes for your people. Until then the shore camp is yours to use, not to keep.\n\nDid you bring anything, or only questions?';
    const bread = (() => { try { return isCreative() || (town.stock.bread || 0) >= 6; } catch (_) { return false; } })();
    return say(a, 'terms', cold ? 'what you will be given' : 'guest water', line, [
      ...(bread ? [{ id: 'bread', text: 'Offer bread from the landing store · six loaves', run: () => { C.gift = 'bread'; try { if (!isCreative()) stockAdd('bread', -6); } catch (_) {} stand(2, 'Brought bread to the first meeting'); regard(a, 2); note('You brought six loaves from the landing store.'); reply(a, 'Bread is a good first word.', () => close(a)); } }] : []),
      { id: 'knife', text: 'Offer an iron knife from the cargo.', run: () => { C.gift = 'knife'; stand(1, 'Gave an iron knife at the first meeting'); note('You gave an iron knife.'); reply(a, 'The last knives came two days before the ropes.\n\n(' + first(a) + ' takes it anyway, turning it in the light.) We will remember who gave this one, and what came after.', () => close(a)); } },
      { id: 'repay', text: '“We have very little. We will repay what we use.”', run: () => { C.gift = 'repay'; note('You promised to repay what the company uses.'); reply(a, 'Then repay it. People will be counting.', () => close(a)); } }
    ]);
  }
  function close(a) { C.step = 5; C.done = dayCount || 1;
    note('The first meeting ended: ' + ({ asked: 'you had promised to ask before taking ground', need: 'you had asked for water and shelter', charter: 'you had claimed the land under the Crown’s charter', silent: 'you had not said what you would take' }[C.claim] || 'nothing was settled') + '.');
    try { saveGame(false); } catch (_) {}
    const ch = (finalChoices || []).map(c => c.id === 'homes' ? { ...c, text: C.claim === 'charter' ? '“My people still need homes. Will the households hear me?”' : '“Our people need homes. When can we speak with the households?”' }
      : c.id === 'path' ? { ...c, text: '“Show me the households and the spring.”' } : c.id === 'leave' ? { ...c, text: '“I will think on what you have said.”' } : c);
    return scene({ id: 'shore18-contact-close', actor: a, title: a.v.name + ' · the path from the shore', gesture: 'listen',
      line: C.claim === 'charter' ? 'Go back to your canoe, or walk up to the households and tell them about your paper yourself. They will listen. They will not agree.' : 'Willa Reed keeps the oldest house. If you want homes, it starts with her household and the others, all together, not with me.',
      choices: ch.length ? ch : [{ id: 'leave', text: '“I will think on what you have said.”', run: endStoryScene69 }] });
  }
  function resume(a) { if (!ok(a)) return false; C.who = a.v.name; return [raid, raid, interp, ground, terms, close][Math.min(5, C.step)](a); }

  const oldScene = playStoryScene69;
  scene = q => oldScene.call(window, {...q,mission:!C.done});
  playStoryScene69 = function (q) {
    try { if (q && q.id === 'shore18-contact' && q.actor && !C.done && (typeof S === 'undefined' || S.story !== false)) {
      finalChoices = q.choices || null; if (!C.started) C.started = dayCount || 1; C.who = q.actor.v.name; return raid(q.actor); } } catch (err) { try { console.warn('contact1125', err); } catch (_) {} }
    return oldScene.apply(this, arguments);
  };
  HH.on('actionsFor:filter', list => { try { if (!Array.isArray(list) || !C.started || C.done) return list; const a = tgtEnt; if (a && a.v && a.v.native63 && ok(a) && HH.contact18 && HH.contact18.canUnderstand(a)) list.unshift({ n: 'Finish the first conversation', story105: true, fn: () => { if (!finalChoices) finalChoices = [{ id: 'homes', text: 'homes', run: () => { endStoryScene69(); setTimeout(() => HH.housing17.start(a), 120); } }, { id: 'leave', text: 'leave', run: endStoryScene69 }]; resume(a); } }); } catch (_) {} return list; }, { id: 'contact1125/resume', owner: 'claudeA' });
  HH.on('extSave:filter', d => { if (d) d.contact1125 = { ...C }; return d; }, { id: 'contact1125/save', owner: 'claudeA' });
  HH.on('extLoad:after', d => { C = { ...fresh(), ...(d && d.contact1125 || {}) }; finalChoices = null; }, { id: 'contact1125/load', owner: 'claudeA' });
  { const old = extReset; extReset = function () { const r = old.apply(this, arguments); C = fresh(); finalChoices = null; return r; }; }
  HH.contact1125 = { state: () => ({ ...C }), resume };
})();
/* ===================== [FIRST CONTACT v1.12.5] END ===================== */
