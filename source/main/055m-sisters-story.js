/* Hesa and Tavi · Words Kept / The Other Half. State travels with campaign70.
   Continues 055l; never derives identity from their imposed/display names. */
(function () {
  'use strict';
  const esc = s => htmlText67(String(s));
  const sisters = () => HH.two1125.find();
  const record = e => e?.v?.dna && society72().enslaved[e.v.dna.uid];
  const key = e => record(e)?.two1125;
  const find = id => sisters().find(e => key(e) === id);
  const held = e => !e || HH.two1125.isHeld(e);
  const free = () => ['hesa', 'tavi'].every(id => { const e = find(id); return e && !held(e); });
  const state = () => {
    HH.two1125.state(); // initialise the landing record for older saves
    return CAMP70.two1125.story || (CAMP70.two1125.story = {
      talks: {}, witness: 0, witnessDay: -1, altered: false, call: false, answer: false,
      song: false, songDay: -1
    });
  };
  const kin = () => !!CAMP70.two1125?.kinDone;
  const near = (a, b, radius = 7) => !!(a && b && !a.dead && !b.dead && !a.hidden && !b.hidden &&
    !a.v?.sleeping && !b.v?.sleeping && Math.hypot(a.x - b.x, a.z - b.z) < radius);
  const event = text => campaignEvent70('sistersStory', text);
  const bond = (e, n) => { if (e) addFriend(e, n); };
  function learn(n) {
    const words = KEILAN72.lexicon.filter(w => w?.w && w.tier != null && !letters72().known[w.w.toLowerCase()])
      .sort((a, b) => a.tier - b.tier).slice(0, n);
    return words.filter(w => knowWord72(w.w, 'sisters-story')).map(w => w.w + ' (' + (w.short || w.gloss) + ')');
  }
  function scene(e, id, title, line, choices) {
    return playStoryScene69({ id: 'sisters-' + id, actor: e, title, line, gesture: 'listen', choices });
  }
  const leave = () => ({ id: 'later', text: '“Another time.”', run: endStoryScene69 });
  // Replies keep the story id so the character theme follows the whole exchange.
  const reply = (e, id, line) => scene(e, id, e.v.name, line,
    [{ id: 'end', text: 'Leave the conversation', run: endStoryScene69 }]);

  function personal(e) {
    const id = key(e), r = record(e), q = state(), other = find(id === 'hesa' ? 'tavi' : 'hesa');
    let line;
    if (held(e)) line = id === 'hesa'
      ? 'Hesa counts the sleeping places before she answers. “When Tavi was little, I told her I would get us home. I did not say I knew how. Children believe you if you sound certain.”\n\n(She looks at your hands.)\n\n“Do not ask what I want while you can sell the answer.”'
      : '“Hesa says I slept through the crossing. I counted the boards above me. Twenty-three. One had a knot like an eye.”\n\n(She taps twice against her skirt, then stops.)\n\n“That part is mine. You did not buy it.”';
    else if (!other || held(other)) line = '“My letter is not hers. You can call me free, but I still count where my sister sleeps.”\n\n' +
      (id === 'hesa' ? '“Write Tavi’s letter. Then we can speak about tomorrow.”' : '“Hesa always stood nearest the door. This time I will wait for her.”');
    else if (r.wed1125 === 'bargain') line = '“You ask if I am settling here. I settled a price. My sister is free. Those are different things.”\n\n' +
      (id === 'hesa' ? '“If I correct your book, hear the correction. A husband can be wrong in ink too.”' : '“If I sing, it will be because I chose the evening. Not because you asked for a happy house.”');
    else if (r.wed1125 === 'love') line = id === 'hesa'
      ? '“I want a shelf that Tavi can reach, a door I can open, and a book where nobody’s name is crossed out when they leave.”\n\n(She smiles.)\n\n“You asked what kind of home. That is my answer.”'
      : '“If we have a house, Hesa must be able to come without knocking. Grandfather too, if he remembers where it is.”\n\n“I said yes to you. I did not say goodbye to them.”';
    else if (kin()) line = id === 'hesa'
      ? '“Grandfather calls me the little one. I have not been the little one for fourteen years. Yesterday I told him. Today he asked how I take my barley.”\n\n“It is a start.”'
      : '“I remembered his hands before his face. He thought I was frightened of him. I was frightened I would not know him.”\n\n“Now he says I laugh like our mother. Hesa says I always did.”';
    else line = id === 'hesa'
      ? '“I was good at counting bowls. If one broke, I could say which kitchen girl had never touched it. Sometimes they listened.”\n\n“I want to learn the marks in your book. Then nobody can say I remembered wrong just because I cannot write.”'
      : '“Hesa remembers the way home. I remember a tune. We argue about which is more useful.”\n\n“She says I put a different ending on it every night. Maybe I wanted it to end somewhere else.”';
    return scene(e, 'personal-' + id, e.v.name + ' · tomorrow', line, [
      { id: 'listen', text: '“I am listening.”', run: () => {
        if (!q.talks[id] && !held(e)) { q.talks[id] = dayCount || 1; bond(e, 3); }
        reply(e, 'personal-' + id, held(e) ? '“Then hear what I already said.”' : id === 'hesa'
          ? '“Good. You need not answer everything. Some things you can remember.”'
          : '“Then stay for the end. Hesa always does.”');
      } }, leave()
    ]);
  }

  const ENTRIES = [
    { line: '“In Seville, the man wrote Juana. I said Hesa. He said there was no space for that in the book.”\n\n(She draws two short lines in the dust.)\n\n“Your company keeps a book. What will it call us?”',
      honest: 'Hesa and Tavi. Free members of the company; neither owes a purchase price.',
      false: 'Juana and Ana. Their passage remains a debt to the company.',
      answer: '“Read it back. Slowly.”\n\n(She follows the marks with one finger.)\n\n“Hesa. Tavi. Now I know where to look.”' },
    { line: '“A sailor asked if I could tell the islanders they had agreed to your ground. He said it would make things easier.”\n\n“Here is what I heard: they will hear a request. That is all. What goes in the book?”',
      honest: 'A request may be heard. No land has been granted.',
      false: 'The islanders welcome our claim.',
      answer: '“A request. Not a gift. You hear the space between them now.”' },
    { line: '“When Tavi was seven, she would not let go of her goat. I used to leave that out. I thought people would laugh.”\n\n“Write it. Not just the ship and the number of people. Write what she tried to keep.”',
      honest: 'Tavi held on to her goat. Hesa held on to Tavi. They were children taken from home.',
      false: 'Two island girls were brought to Lanzarote for service.',
      answer: '“Yes. That is what happened.”\n\n(She closes the book herself.)\n\n“Next time I will tell you where to put the marks.”' }
  ];
  function witness(e) {
    const q = state();
    if (held(e) || !free()) return reply(e, 'witness', '“A book cannot witness freedom while it lists my sister as property.”');
    if (q.altered) return scene(e, 'witness', 'Hesa · the crossed-out line',
      '“You heard me. Then you wrote something else. I know enough marks to see the difference now.”', [
        { id: 'correct', text: 'Cross out the false entry and read back her words.', run: () => {
          if (!q.altered) return; q.altered = false; q.witnessDay = dayCount; bond(e, 2);
          event('You corrected the company book in Hesa’s hearing. The crossed-out claim remains visible.');
          reply(e, 'witness', '“Leave the crossing-out where people can see it. Tomorrow we try the next line.”');
        } }, leave()
      ]);
    if (q.witness >= ENTRIES.length) return reply(e, 'witness', '“I can find both our names now. When someone reads this book aloud, I will know if they skip a line.”');
    if (q.witnessDay === dayCount) return reply(e, 'witness', '“One line today. I want to find it again myself before you fill the page.”');
    const i = q.witness, entry = ENTRIES[i];
    return scene(e, 'witness', 'Hesa · Words Kept · ' + (i + 1) + '/3', entry.line, [
      { id: 'faithful', text: 'Write: ' + entry.honest, run: () => {
        if (q.witness !== i || q.witnessDay === dayCount || !free()) return;
        q.witness++; q.witnessDay = dayCount; bond(e, 4);
        event('Words Kept: ' + entry.honest);
        let end = entry.answer;
        if (q.witness === ENTRIES.length) {
          const words = learn(2); addStanding('originals', 2, 'Kept Hesa’s testimony in the company book', { public: true });
          end += '\n\nHesa helps you with two words from the page.' + (words.length ? '\nLearned: ' + words.join(', ') + '.' : ' You already know the words she offers.');
        }
        reply(e, 'witness', end);
      } },
      { id: 'alter', text: 'Write instead: ' + entry.false, run: () => {
        if (q.witness !== i || q.witnessDay === dayCount || !free()) return;
        q.altered = true; q.witnessDay = dayCount; bond(e, -6);
        event('Hesa saw you replace her testimony with words she had not said.');
        reply(e, 'witness', '“Those were not my words. Do not ask me for another line until you put this one right.”');
      } }, leave()
    ]);
  }

  function half(e) {
    const q = state(), id = key(e), field = id === 'hesa' ? 'call' : 'answer';
    if (!free()) return reply(e, 'half-' + id, '“We kept it between us when we had nothing else. It is not work you can order.”');
    if (friendOf(e) < 6) return reply(e, 'half-' + id, id === 'hesa'
      ? '“That tune belongs to Tavi too. Know us a little before you ask for it.”'
      : '“You have heard me speak. Let that be enough today.”');
    return scene(e, 'half-' + id, e.v.name + ' · The Other Half', id === 'hesa'
      ? '“Tavi says I remember the tune wrong. I remember singing it so she would stop crying.”\n\n(She taps a low, steady phrase.)\n\n“Two steps out. One step home. Then she would answer.”\n\n(The second time she puts a stiff little ending on it.)\n\n“That was the kitchen on Lanzarote. They said our way was wrong. I still put it in without meaning to.”'
      : '“Hesa always finishes on the low note. I was supposed to answer from the other side of the room.”\n\n(She tries a higher phrase, lets it rise, and leaves the last note hanging.)\n\n“The Castilian words never fitted. We had to fit the tune to them instead. Now I hear their ending before I hear ours.”\n\n“I want to hear it where we first sang it.”', [
      { id: 'keep', text: id === 'hesa' ? 'Listen to Hesa’s call; leave room for Tavi.' : 'Listen to Tavi’s answer; let her choose the ending.', run: () => {
        if (!free()) return;
        if (!q[field]) { q[field] = true; bond(e, 2); event('The Other Half: heard ' + (id === 'hesa' ? 'Hesa’s call.' : 'Tavi’s unfinished answer.')); }
        reply(e, 'half-' + id, q.call && q.answer
          ? '“Now you have heard both. When we are home with our people, ask us together. Not one in place of the other.”'
          : '“Ask my sister for her part. I cannot give you both.”');
      } }, leave()
    ]);
  }
  function together(e) {
    const q = state(), h = find('hesa'), t = find('tavi');
    if (!free()) return reply(e, 'song', '“You cannot order an evening like that. We both have to be free to choose it.”');
    if (!q.call || !q.answer) return reply(e, 'song', '“Hear each of us first. Hesa has the call. Tavi has the answer.”');
    if (!kin()) return reply(e, 'song', '“We want to hear it at home. Find our people. Let us speak to them first.”');
    if (!near(h, t) || !near(P, h) || !near(P, t)) return reply(e, 'song', '“Both of us, awake and together. Find my sister nearby, then ask again.”');
    return scene(e, 'song', 'Hesa and Tavi · The Other Half', q.song
      ? 'Hesa begins the low phrase. Tavi comes in where the silence used to be. This time neither has to wait for the other to remember.'
      : 'Hesa starts. Tavi answers too soon, and they both stop.\n\n“You always did that,” Hesa says.\n\n“You always went too slowly.”\n\nThey try again. Tavi begins the neat kitchen ending, stops, and shakes her head. Hesa leaves a space. Tavi fills it with the small answer she remembers. For a moment they are laughing too hard to finish.', [
      { id: 'listen', text: 'Stay and listen. Let the song belong to them.', run: () => {
        if (!free() || !near(h, t) || !near(P, h) || !near(P, t)) return;
        const first = !q.song; q.song = true;
        if (first) {
          bond(h, 5); bond(t, 5); const words = learn(2);
          event('Hesa and Tavi finished their childhood song together after finding their family. ' + (words.length ? 'Learned: ' + words.join(', ') + '.' : ''));
        }
        if (q.songDay !== dayCount) { q.songDay = dayCount; P.social = Math.min(100, (P.social || 0) + 8); }
        reply(e, 'song', '“That was the ending,” Tavi says.\n\n“No,” Hesa says. “That was where we began it again.”\n\n' +
          (first ? '(They begin once more, Hesa leaving the space, Tavi finding her own way back.)' : 'You sit with them a while. Nothing needs translating.'));
      } }, leave()
    ]);
  }

  function about(e) {
    const q = state(), owned = sisters().some(held), married = sisters().map(record).find(r => r?.wed1125), name = e.v.name;
    let line;
    if (name === 'Battista') line = owned ? '“An interpreter who will not speak. What did you pay for, exactly?”' : q.witness === 3
      ? '“Hesa asked me to read back the tally. Then she told me I had missed a line. Someone has been teaching her.”'
      : '“Two wages now, is it? Freedom is a very expensive piece of paper.”';
    else if (name === 'Fray Tomás') line = owned ? '“You know what the letters require. Ask what the women require too.”'
      : married?.wed1125 === 'bargain' ? '“I wrote their freedom before the marriage. I cannot write gladness into either record.”'
      : '“Tavi asked whether the baptismal name had to go on every page. I said God could surely learn two names. She said he could learn the first one.”';
    else if (name === 'Inés') line = owned ? '“They stop talking when you come near. Have you noticed, or do you prefer it?”'
      : '“Hesa mended Tavi’s cuff and Tavi unpicked it. She wanted to do it herself. They argued all morning. I think it was a good morning.”';
    else line = owned ? '“We left bowls for children. You brought back women and a bill of sale. Do you expect us to thank the paper?”'
      : q.song ? '“I heard them arguing about the tune,” ' + name.split(' ')[0] + ' says. “Their mother argued about it too. There is room at the fire for an argument.”'
      : kin() ? '“I remember two small girls. They remember fourteen years I did not see. I must learn who came home.”'
      : '“The goat cliffs took two of our children from us. If you have news, bring them here. Let them speak.”';
    // Let an available interpreter carry the new family lines in Castilian.
    // With none, the existing contact/language gate handles the Keilan speaker.
    const interpreter = e.v.native63 && HH.contact18?.bridge(e);
    const speaker = interpreter && interpreter !== e && safeSceneActor69(interpreter) ? interpreter : e;
    return scene(speaker, 'about', name + ' · Hesa and Tavi' + (speaker !== e ? ' · ' + speaker.v.name + ' interprets' : ''),
      (speaker !== e ? '(' + speaker.v.name + ' carries ' + name + '’s words.)\n\n' : '') + line,
      [{ id: 'end', text: 'Leave the conversation', run: endStoryScene69 }]);
  }

  function journal() {
    const q = state(), h = find('hesa'), t = find('tavi');
    const goal = !free() ? 'Both sisters must be free before they offer testimony or share their song. Ask about their letters of freedom.'
      : !q.call || !q.answer ? 'Know each sister. Ask Hesa for the call and Tavi for the answer to their childhood song.'
      : !kin() ? 'Find Tobin or Soren Moss with the sisters nearby. Finish the family reunion before asking for the whole song.'
      : !q.song ? 'Ask to hear both halves with Hesa and Tavi awake, within seven paces of you and each other.'
      : 'The Other Half is complete. You can listen together again; an evening restores company once a day.';
    cmxRender('Hesa and Tavi · Two voices', () => '<p>' + esc(goal) + '</p><p><b>Hesa · Words Kept</b>: ' + q.witness + '/3 faithful entries. ' +
      (q.altered ? 'A false entry must be corrected before continuing.' : 'One new entry each day. Ask Hesa to read the company book together.') +
      '</p><p><b>Tavi · The Other Half</b>: Hesa’s call ' + (q.call ? 'heard' : 'unheard') + '; Tavi’s answer ' + (q.answer ? 'heard' : 'unheard') +
      '; song ' + (q.song ? 'whole' : 'unfinished') + '.</p>' +
      [h, t].filter(Boolean).map(e => cx('Find ' + esc(e.v.name), () => { closePanel(); showStoryPlace69(e); })).join('') + (HH.sistersHome?.journalHTML() || ''));
  }
  HH.on('actionsFor:filter', list => {
    const e = tgtEnt;
    if (!Array.isArray(list) || !e?.v || e.dead || !nearStoryActor69(e) || !sisters().length) return list;
    const add = (n, fn) => list.unshift({ n, story: true, story105: true, fn });
    if (key(e)) {
      add('Two voices · story and next steps', journal);
      add('Ask ' + e.v.name + ' about tomorrow', () => personal(e));
      if (!held(e)) {
        add(key(e) === 'hesa' ? 'Words Kept · read the book with Hesa' : 'The Other Half · Tavi’s answer', () => key(e) === 'hesa' ? witness(e) : half(e));
        if (key(e) === 'hesa') add('The Other Half · Hesa’s call', () => half(e));
        if (state().call && state().answer) add('Hear the sisters’ song together', () => together(e));
      }
    } else if (['Inés', 'Battista', 'Fray Tomás', 'Tobin Moss', 'Soren Moss'].includes(e.v.name))
      add('Ask about Hesa and Tavi', () => about(e));
    return list;
  }, { id: 'sisters/story-actions', owner: 'codex', order: 1126 });
  // The campaign book and story journal both expose the lead without requiring a chance encounter.
  for (const which of ['campaign', 'journal']) {
    const old = which === 'campaign' ? openCampaign70 : storyJournal69;
    const wrapped = function () {
      const r = old.apply(this, arguments);
      if (campaignOn70() && sisters().length) {
        const panel = scr.querySelector('.panel');
        if (panel && !panel.querySelector('[data-sisters-story]')) {
          const b = document.createElement('button'); b.className = 'btn'; b.dataset.sistersStory = '1';
          b.textContent = 'Hesa and Tavi · Two voices'; b.onclick = journal; panel.appendChild(b);
        }
      }
      return r;
    };
    if (which === 'campaign') openCampaign70 = wrapped; else storyJournal69 = wrapped;
  }
  function musicScene() {
    if (!running || !campaignOn70() || !CINE69.scene) return null;
    const e = CINE69.scene.actor, id = CINE69.scene.id || '';
    if (!key(e) && !/^(sisters-|contact18-two1125|two1125-)/.test(id)) return null;
    if (sisters().some(held)) return 'sistersWithheld';
    if (/song|kin/.test(id)) return state().song ? 'sistersHome' : 'sistersDuet';
    return key(e) === 'tavi' ? 'sistersTavi' : key(e) === 'hesa' ? 'sistersHesa'
      : state().song ? 'sistersHome' : 'sistersDuet';
  }
  HH.sistersStory = { state, personal, witness, half, together, about, journal, musicScene };
})();
