/* ===================== [TWO SISTERS ON THE BOAT v1.12.5] BEGIN ===================== */
/* owner claudeA. Jessie (8 Dec):
   "add to the story that you brought with you 2 enslaved women on the boat, in first light you had saved them, in dark path
   you brought them as slaves and/or wives"; "the women are 21 and 24 and are sisters, they've been enslaved since they were
   children and can speak their own tongue and a little bit of Castilian, they should be dressed in Castilian clothing";
   "do what you think has the best hook"; "make it so that they recognize the girls as their cousins ... who went missing"
   (checked: the islanders did not cross between islands, so the sisters were taken from THIS island's own coast);
   "write reactions, gameplay, story based off of whether or not player has them enslaved, married to them, or freed".
   History in docs/research/two-sisters.md.

   WHO. Hesa (24, baptised Juana) and Tavi (21, baptised Ana), granddaughters of Soren Moss and cousins of Tobin Moss. A ship
   out of Lanzarote took them from the goat cliffs fourteen summers ago, before the raid that took the eleven (055h). They
   grew up in the lord's kitchen on Lanzarote among other island captives, then were sold on to Seville. They speak a child's
   Keilan, rusty, and a kitchen's Castilian, and wear Castilian dress. The founder bought them in Seville as interpreters,
   "islanders", without knowing which island; they know it is home the first time they hear the Keilan speak.

   STATES (their society72.enslaved records carry them, so the existing held/freed systems apply):
   - freed (First Light start, or freed later): they teach three Keilan words a day and, after two days, interpret when
     near. Their family's reunion is joy; you can let them go home to their grandfather's fire.
   - held (Dark Path start): they will not teach. You can make one interpret for a day (she does, and the Keilan see who
     is speaking for you). Fray Tomás confronts you with the bulls. Their family knows them, demands them back, and if
     you refuse comes for them in the night (a taken house keeps them in, at a price).
   - "wife" while held: the steward's word, answered with silence; harsher from everyone.
   - married for love: a free sister who trusts you can say yes. Fray and her grandfather's fire both; you become kin
     to the Moss hearth. Prejudiced settlers turn on you a little.
   - married as a bargain (Dark Path): she marries you so you will free her sister; Fray makes you free them both first.
     A price, not a marriage, to the Keilan; children wait on her trust (st116FamilyGate).
   No sexual content and no consent implied where there is none. */
(function () {
  'use strict';
  const WOMEN = [
    { key: 'hesa', own: 'Hesa', imposed: 'Juana', age: 24, sister: 'tavi',
      taken: 'A ship came to the goat cliffs fourteen summers ago. I was ten. Tavi was seven and would not let go of the goat she was minding, so they took the goat too. In the lord’s kitchen on Lanzarote there were twelve of us from the islands. We spoke our own tongue at night so we would not lose it. I lost some anyway. Castilian I have only for what a kitchen needs.' },
    { key: 'tavi', own: 'Tavi', imposed: 'Ana', age: 21, sister: 'hesa',
      taken: 'I remember the smoke in the round house and our grandfather’s hands. I do not remember his face. On Lanzarote a friar poured water on us and said we were Christians now. The Pope says Christians from the islands cannot be slaves. Nobody on Lanzarote had read the Pope.' }
  ];
  const MOSS = ['Tobin Moss', 'Soren Moss'];
  const dark = () => { try { if (typeof st115Dark === 'function' && st115Dark()) return true; } catch (_) {} try { return CITY112.fresh === 'darkPath'; } catch (_) { return false; } };
  const S = () => { try { return society72(); } catch (_) { return null; } };
  const recOf = e => { const s = S(); return s && e && e.v && e.v.dna ? s.enslaved[e.v.dna.uid] || null : null; };
  const W = e => { const r = recOf(e); return r && r.two1125 ? WOMEN.find(w => w.key === r.two1125) || null : null; };
  const all = () => { try { return villagers().filter(e => e && e.v && !e.dead && W(e)); } catch (_) { return []; } };
  const entOf = w => all().find(x => W(x) === w) || null;
  const sisterOf = w => WOMEN.find(x => x.key === w.sister);
  const nameOf = w => { const e = entOf(w); return e ? e.v.name : w.own; };
  const held = e => { const r = recOf(e); return !!(r && r.status === 'held'); };
  const wed = e => { const r = recOf(e); return (r && r.wed1125) || ''; };
  const fr = e => { try { return friendOf(e); } catch (_) { return 0; } };
  const F = (e, n) => { try { addFriend(e, n); } catch (_) {} };
  const mem = (e, k, s) => { try { remember68(e, k, s, P); } catch (_) {} };
  const stand = (g, n, why) => { try { addStanding(g, n, why, { public: true }); } catch (_) {} };
  const person = n => { try { return campaignPerson70(n) || villagers().find(v => v.v && v.v.name === n && !v.dead) || null; } catch (_) { return null; } };
  const isMoss = k => !!(k && k.v && MOSS.includes(k.v.name));
  /* a woman steward calls them her maids, a man his wives: either way the word is the steward's, not theirs */
  const word = () => { try { return sex105(P) === 'f' ? 'maid' : 'wife'; } catch (_) { return 'wife'; } };
  const note = s => { try { campaignEvent70('two1125', s); } catch (_) {} };
  const say = (e, s, ms) => { try { npcSay(e, s, ms || 4200); } catch (_) {} };
  const T = () => { const c = CAMP70; return c.two1125 || (c.two1125 = { landed: dayCount || 1, heard: 0, ready: 0, lesson: 0, kin: 0, kinBy: 0, kinDone: '', rescueAt: 0, tries: 0, drain: 0, forced: 0, fray: '', frayAsk: 0 }); };
  /* friendship is kept by name (law.rel): carry it across when a sister takes back her own name */
  function rename(e, nm) { if (!e || !e.v || e.v.name === nm) return; const old = e.v.name;
    try { if (law.rel[old] != null && law.rel[nm] == null) law.rel[nm] = law.rel[old]; } catch (_) {}
    try { if (FAM.partner === old) FAM.partner = nm; } catch (_) {} e.v.name = nm; }
  /* 'rescued': their family took them in the night. Nobody freed them, so no credit (freeCore72 would say "you freed"). */
  function freeOne(e, why) { const w = W(e); if (!w) return false; let ok = !held(e);
    if (!ok && why === 'rescued') { const r = recOf(e); if (r) { r.status = 'freed'; r.freed = dayCount; r.heldDays = Math.max(0, dayCount - (r.bought || 0)); r.redeemed = false; r.taken1125 = true; ok = true; } }
    if (!ok) { try { ok = freeCore72(e, false); } catch (_) { ok = false; } }
    if (ok) { rename(e, w.own); const r = recOf(e); r.ownName = r.ownName || dayCount || 1; r.ownSaid115 = r.ownSaid115 || dayCount || 1; if (why) r.freedHow1125 = why; } return ok; }

  /* they sleep at the Moss fire from now on: share their kinsman's home, as the Keilan homes are kept */
  function goHome(e, k) { try { k = (k && k.v && k.v.home != null) ? k : [person('Soren Moss'), person('Tobin Moss')].find(m => m && m.v && m.v.home != null);
    if (!k) return; e.v.home = k.v.home; e.v.path = null; e.v.gk = null; recOf(e).home1125 = 'moss';
    for (const b of (typeof props !== 'undefined' ? props : [])) if (b && b.campaignBed70 === uid68(e)) delete b.campaignBed70; } catch (_) {} }

  /* ---------- the record, set when the company is cast ---------- */
  function settle(e, w, isDark) {
    const s = S(); if (!s || !e || !e.v || !e.v.dna) return; const uid = e.v.dna.uid; if (s.enslaved[uid] && s.enslaved[uid].two1125) return;
    s.enslaved[uid] = { imposed: w.imposed, origin: 'Valle de la Ceniza', language: 'Keilan', price: 0, bought: 0, owner: 'player', status: isDark ? 'held' : 'freed',
      ownName: isDark ? false : 1, own115: w.own, two1125: w.key, ship: true, ...(isDark ? {} : { freed: 0, heldDays: 0, redeemed: true, horro1125: true }) };
    e.v.name = isDark ? w.imposed : w.own;
    try { storeTongue72(e, { first: 'keilan', keilan: 45, castilian: 20, shore: 0 }); } catch (_) {}
    try { record71(e); } catch (_) {}
  }
  function spawnTwo() {
    if (!CAMP70 || !CAMP70.cast) return; if (WOMEN.every(w => CAMP70.cast['two1125:' + w.key])) return;
    /* the one Story asks before it starts (055zzr, Jessie 16 Dec: "ask the player before the play through starts if they own slaves"); the old Dark Path start keeps them held */
    const ask = typeof SISTERS16 !== 'undefined' ? SISTERS16.take() : null, isDark = ask ? ask === 'held' : dark(); if (ask) CAMP70.ownSlaves16 = ask; let beds = [];
    try { beds = campaignLayBeds70(2); } catch (_) {}
    const taken = new Set(villagers().map(v => Math.floor(v.x) + Math.floor(v.z) * SX));
    WOMEN.forEach((w, i) => {
      const bed = beds[i]; let stand2 = null;
      try { const f = campaignPerson70('Inés') || campaignPerson70('Samuel'); stand2 = campaignStandNear70(bed ? bed.x : f.x, bed ? bed.z - 1 : f.z, taken); } catch (_) {}
      if (!stand2) return; taken.add(stand2.x + stand2.z * SX);
      const e = spawnMob('villager', stand2.x + .5, stand2.y + .02, stand2.z + .5); initVillager(e);
      Object.assign(e.v, { name: isDark ? w.imposed : w.own, sex: 'f', age: w.age, edu: 1, job: null }); e.v.dna = randomDNA('f');
      CAMP70.cast['two1125:' + w.key] = uid68(e); if (bed) bed.campaignBed70 = uid68(e);
      settle(e, w, isDark);
    });
    T();
    try { assignHomes(); } catch (_) {}
    note(isDark
      ? 'Two sisters came ashore in the hold under your name: Juana and Ana, the bill of sale says. Raiders from Lanzarote took them from some island as children; you bought them in Seville to speak to islanders for you, and kept them. On the voyage you told the crew they were your ' + word() + 's.' + (word() === 'wife' ? ' Fray Tomás married nobody.' : '') + ' Nobody asked them.'
      : 'Two sisters came ashore as free members of the company: Hesa and Tavi. Raiders from Lanzarote took them from some island as children. You bought them in Seville and paid the notary for their letters of freedom before you sailed, and hired them to interpret for wages.');
  }
  { const old = castCampaign70; castCampaign70 = function () { const r = old.apply(this, arguments); try { spawnTwo(); } catch (err) { try { console.warn('two1125', err); } catch (_) {} } return r; }; }

  /* ---------- interpreting (052's bridge asks this) and teaching ---------- */
  function lengua(b) { try { if (!b || !b.v || b.dead || b.v.sleeping || b.hidden || !W(b)) return false; const t = T(); if (!t.ready) return false;
      return held(b) ? t.forced === dayCount : true; } catch (_) { return false; } }
  function lesson(e) {
    /* she answers in the conversation, so a controller player sees it instead of "(No answer.)" with a toast behind the menu */
    const speak = (line, short) => { try { if (safeSceneActor69(e)) { storyResponse69(e, line); if (short) toast('two1125', short, 5000); return; } } catch (_) {} toast('two1125', short || line, 7500); };
    const t = T(); if (t.lesson === dayCount) { speak('Enough for one day. Words come back slowly. Tomorrow.', ''); return; }
    let words = []; try { words = KEILAN72.lexicon.filter(x => x && x.w && x.tier != null && !letters72().known[x.w.toLowerCase()]).sort((a, b) => a.tier - b.tier).slice(0, wed(e) === 'love' ? 4 : 3); } catch (_) {}
    const got = words.filter(x => { try { return knowWord72(x.w, 'two1125'); } catch (_) { return false; } });
    t.lesson = dayCount;
    if (!got.length) { speak('You know every word I can give you. Now you need the old people, not me.', ''); return; }
    F(e, 1);
    const list = got.map(x => x.w + ' (' + (x.short || x.gloss) + ')').join(', ');
    speak('(She says each word twice, slowly, and makes you say it back.) ' + list + '.\n\nI said these as a child. They come back when I hear them.', 'Keilan words learned: ' + list + '.');
  }
  function forceInterp(e) {
    const t = T(); t.forced = dayCount; F(e, -3); mem(e, 'forced1125-' + dayCount, 'Made to speak for the steward to my own people.');
    stand('originals', -1, 'Made a held island woman speak for them');
    const line = 'I will say your words today, when I stand near you. They will see who is speaking. I cannot make them mean anything.';
    try { if (safeSceneActor69(e)) { storyResponse69(e, line); toast('two1125', e.v.name + ' will interpret for you today.', 5000); return; } } catch (_) {}
    toast('two1125', e.v.name + ' will speak for you today when she stands near you. “' + line + '”', 7000);
  }

  /* ---------- their own scenes ---------- */
  function freeScene(e, w) {
    const r = recOf(e), sis = nameOf(sisterOf(w));
    return playStoryScene69({ id: 'two1125-' + w.key, actor: e, title: w.own + ' · of the islands', gesture: 'guarded',
      line: (w.key === 'hesa'
        ? '(Her Castilian is a kitchen’s Castilian, a few words at a time.)\n\nYou paid the house in Seville, and then you paid the notary to write that we are free. I made him read it twice. He wrote the Pope in it. You bought us because we are islanders, to talk for you. We will talk for you, for wages. We will not lie for you.\n\n'
        : '(She says something to ' + sis + ' in their own tongue first. ' + sis + ' does not translate it. Then the Castilian.)\n\nThe paper is sewn in my skirt. ' + sis + ' sewed it. She says nobody can read a paper they cannot find.\n\n') + w.taken,
      choices: [
        { id: 'witness', text: '“If anyone here questions your letter, I will stand beside you and say I paid for it.”', run: () => { r.voy1125 = dayCount || 1; F(e, 4);
          say(person('Battista'), 'A notary’s paper. On an island where nobody can read. Very fine.', 4000);
          storyResponse69(e, w.key === 'hesa' ? 'Battista already asked to see it. He held it upside down. Say that to him.' : 'Good. Then say it before they ask, not after.'); } },
        { id: 'home', text: '“If a ship ever finds your island, I will pay your passage home.”', run: () => { r.voy1125 = dayCount || 1; F(e, 3);
          storyResponse69(e, w.key === 'hesa' ? 'Ships find islands to take people off them, not to bring them home. Ask me again when that changes.' : sis + ' remembers home. I remember a kitchen on Lanzarote. Ask her.'); } },
        { id: 'teach', text: '“Teach me how they speak here.”', run: () => { r.voy1125 = dayCount || 1;
          storyResponse69(e, 'Come to me each day and I will give you words. Give us two days to listen, and we can talk for you when we stand beside you.'); } }
      ] });
  }
  function heldScene(e, w) {
    const r = recOf(e), sis = nameOf(sisterOf(w)), trust = fr(e), sisE = entOf(sisterOf(w));
    const ch = [
      { id: 'name', text: '“What is your name? Your own.”', run: () => { r.voy1125 = dayCount || 1;
        if (trust >= 8) { r.ownName = r.ownName || dayCount || 1; F(e, 3); storyResponse69(e, w.own + '. My grandfather gave it to me in a round house, on an island you think you are going to take. Say it right, or do not say it.'); }
        else { F(e, 1); storyResponse69(e, 'Ask me when you have earned it.'); } } },
      { id: 'wife', text: '“You are my ' + word() + '. Act like it.”', run: () => { r.voy1125 = dayCount || 1; r.called1125 = dayCount || 1; F(e, -10);
        try { bumpFeel(e, 'fear', 25, 'mine'); bumpFeel(e, 'anger', 20, 'mine'); } catch (_) {} mem(e, 'wife1125', 'The steward said ' + word() + ' again, as if saying it made it so.');
        storyResponse69(e, '(She does not answer. Later you hear her and ' + sis + ' talking in their own tongue, very quietly, for a long time.)'); } },
      { id: 'free', text: '“I will have a letter of freedom written for you.”', run: () => { r.voy1125 = dayCount || 1; const ok = freeOne(e, 'letter');
        if (ok) note('You wrote a letter of freedom for ' + w.own + ', who came ashore in your hold as ' + w.imposed + '.');
        storyResponse69(e, ok ? w.own + '. Write that on it, not the other one. Then I decide where I sleep.' : 'Your paper says otherwise.'); } }
    ];
    if (!FAM.partner && sisE && held(sisE)) ch.push({ id: 'bargain', text: '“Marry me, and I will write your sister’s letter of freedom.”', run: () => { r.voy1125 = dayCount || 1; bargain(e, w, sisE); } });
    return playStoryScene69({ id: 'two1125-held-' + w.key, actor: e, title: w.imposed + ' · the bill of sale', gesture: 'guarded',
      line: w.key === 'hesa'
        ? '(She stands between you and her sister. Her Castilian is a kitchen’s, a few words at a time.)\n\nYou bought us because we are islanders. You tell your men I am your ' + word() + '.' + (word() === 'wife' ? ' The friar did not say any words over us.' : '') + ' Your paper says I am yours. It does not say I am anything else. And the Pope says a Christian from the islands cannot be anybody’s.'
        : '(She stands where ' + sis + ' can see her.)\n\nOn the ship you said “' + word() + '” and the sailors laughed. I know that word. On Lanzarote I learned “mine” first.',
      choices: ch });
  }

  /* ---------- marriage ---------- */
  function wedFamily(e, kind) { FAM.partner = e.v.name; FAM.court = ''; e.v.spouse = true; const r = recOf(e); r.wed1125 = kind; r.wedDay1125 = dayCount || 1;
    try { crier(FAM.me + ' and ' + e.v.name + ' were married today' + (kind === 'love' ? ', before the friar and before her grandfather’s fire.' : '. She married to free her sister.')); } catch (_) {} }
  function askLove(e, w) {
    const t = T(), r = recOf(e), k = T().kin ? person('Soren Moss') : null;
    if (fr(e) < 40 || r.refused1125 === dayCount) { r.refused1125 = dayCount; F(e, 1); say(e, fr(e) < 20 ? 'You hired me to talk. Not this.' : 'Ask me again when you know me. Not before.', 3800); return; }
    return playStoryScene69({ id: 'two1125-ask-' + w.key, actor: e, title: w.own + ' · a question', gesture: 'warmth',
      line: 'Fourteen years nobody asked me anything. Now you ask me this.\n\n(She is quiet a long time.)\n\n' + (t.kin ? 'Yes. Before your friar, and before my grandfather’s fire. Both, or neither.' : 'Yes. Before your friar. And if I ever find my own people, before them too.'),
      choices: [
        { id: 'both', text: t.kin ? '“Both. The friar and your grandfather’s fire.”' : '“Before the friar, and before your people when we find them.”', run: () => {
          wedFamily(e, 'love'); F(e, 10);
          if (t.kin) { stand('originals', 6, 'Married into the Moss hearth before the friar and the fire'); for (const n of MOSS) { const m = person(n); if (m) { F(m, 12); mem(m, 'wed1125', 'The newcomer married ' + w.own + ' at our fire, the old way and theirs.'); } } }
          else stand('originals', 3, 'Married a woman of the islands of her own will');
          for (const o of villagers()) { if (o === e || o.v.native63 || o.v.name === 'Fray Tomás') continue; try { const p = prejOf72(o); if (p && p.prej >= 60) F(o, -2); } catch (_) {} }
          say(person('Fray Tomás'), 'She said yes in her own voice. I heard it. That is the whole of a marriage, and the rest is ink.', 4600);
          say(person('Battista'), 'A slave girl from the goat cliffs. The Crown will laugh at us.', 4000);
          note('You married ' + w.own + ' before Fray Tomás' + (t.kin ? ' and before Soren Moss’s fire. The Moss hearth sets a bowl for you now.' : '.'));
          storyResponse69(e, t.kin ? '(At the fire Soren Moss puts a bowl of barley in your hands and says something you do not need translated.)' : 'Then I am your wife, and I am still free. Do not forget which came first.'); } },
        { id: 'wait', text: '“Not yet. Let us wait.”', run: () => { r.refused1125 = dayCount; storyResponse69(e, 'Waiting I know how to do.'); } }
      ] });
  }
  function bargain(e, w, sisE) {
    const t = T(), sw = sisterOf(w), friar = person('Fray Tomás');
    return playStoryScene69({ id: 'two1125-bargain-' + w.key, actor: e, title: w.imposed + ' · a price', gesture: 'guarded',
      line: '(She looks at ' + sisE.v.name + ' for a long time.)\n\nWrite her paper first. Then I will stand in front of your friar.\n\n' + (friar ? '(Fray Tomás, when you bring it to him:) I will not marry a free man to a woman he owns. Write both letters, or find another priest.' : '(There is no priest. You write both letters and have the crew witness them.)'),
      choices: [
        { id: 'yes', text: 'Write both letters, and marry her.', run: () => {
          freeOne(sisE, 'bargain'); freeOne(e, 'bargain'); wedFamily(e, 'bargain'); F(e, -5); F(sisE, 4);
          mem(e, 'bargain1125', 'Married the steward so my sister would be free. That is all it was.');
          if (t.kin) { stand('originals', -3, 'Bought a wife with her sister’s freedom'); for (const n of MOSS) { const m = person(n); if (m) mem(m, 'bargain1125', 'The steward paid for ' + w.own + ' with her sister’s paper and called it a marriage.'); } }
          note('You married ' + w.own + ' for her sister’s freedom. ' + (friar ? 'Fray Tomás made you write both letters first.' : 'You wrote both letters first.') + ' Both are free. One is your wife in the book.');
          toast('two1125', w.own + ' is your wife in the book, and free, and so is ' + sw.own + '. She married you for her sister. Children wait on her trust.', 7500);
          storyResponse69(e, 'It is done. ' + sw.own + ' is free. Do not ask me to be glad.'); } },
        { id: 'no', text: '“Forget it.”', run: () => { F(e, -2); storyResponse69(e, 'I will not forget you asked.'); } }
      ] });
  }
  /* a bargain wife answers for herself until she trusts you (same rule as the forced wives of st116) */
  { const old = st116FamilyGate; st116FamilyGate = function (e) { try { if (W(e) && wed(e) === 'bargain' && fr(e) < 60) { say(e, fr(e) < 20 ? 'No.' : fr(e) < 45 ? 'Do not ask me that.' : 'Not yet. Maybe not ever.', 3600); return false; } } catch (_) {} return old.apply(this, arguments); }; }

  /* ---------- the family knows them ---------- */
  /* A Keilan answer heard through Hesa or Tavi: keep the contact18- prefix so 052 does not swap it for the
     untranslated greeting when nobody else nearby can interpret. */
  const kreply = (k, line) => playStoryScene69({ id: 'contact18-two1125-reply', actor: k, title: k.v.name, line, choices: [{ id: 'end', text: 'Leave the conversation', run: endStoryScene69 }] });
  /* the sister answers when she is close enough to speak in the scene; otherwise her kinsman passes it on, so the
     choice screen never stays stuck on a reply that could not open */
  const sisReply = (hz, k, line) => { let ok = false; try { ok = safeSceneActor69(hz) && storyResponse69(hz, line) !== false; } catch (_) {}
    if (!ok) kreply(k, '(' + hz.v.name + ', from beside ' + first(k) + ':) ' + line); };
  function kinScene(k) {
    const t = T(), A = all(); if (!A.length) return false; const hz = entOf(WOMEN[0]) || A[0];
    const H = A.filter(held), love = A.find(e => wed(e) === 'love'), barg = A.find(e => wed(e) === 'bargain'), called = H.some(e => recOf(e).called1125);
    const who = k.v.name === 'Soren Moss' ? 'These are my daughter’s daughters. Hesa and Tavi. Fourteen winters I have set two bowls at the treeline.' : k.v.name === 'Tobin Moss' ? 'These are my cousins. Hesa and Tavi of the Moss hearth. The ship at the goat cliffs took them fourteen summers ago. Grandfather has set two bowls at the treeline every winter since.' : 'These are Soren Moss’s granddaughters, Hesa and Tavi. The ship at the goat cliffs took them fourteen summers ago.';
    const open = '(' + hz.v.name + ' answers ' + first(k) + ' in Keilan. It comes slowly at first, a child’s words, then all at once.)\n\n' + who + '\n\n';
    let line, ch;
    if (H.length) {
      line = open + '(' + first(k) + ' looks at the marks the rope left on their wrists, then at you.)\n\nYou bring them home in a stranger’s dress and call them yours?' + (called ? ' You call our cousin your ' + word() + ', and nobody said any words over her.' : '');
      ch = [
        { id: 'mine', text: '“They are mine. I paid for them.”', run: () => { t.kinDone = 'mine'; t.rescueAt = (dayCount || 1) + 2;
          stand('originals', called ? -10 : -6, 'Kept two Moss daughters as property in front of their family'); F(k, -12); mem(k, 'kin1125', 'The steward keeps Hesa and Tavi as property, and said so to my face.');
          for (const e of H) F(e, -4);
          note('You told ' + k.v.name + ' that Hesa and Tavi are yours. Every Keilan hearth will know it by dark.');
          kreply(k, 'Then everything on this island you call yours will be called that by you alone.'); } },
        { id: 'give', text: '“Then take them home.”', run: () => { t.kinDone = 'given';
          for (const e of H) { freeOne(e, 'kin'); recOf(e).kin1125 = uid68(k); F(e, 8); goHome(e, k); }
          stand('originals', 6, 'Gave Hesa and Tavi back to the Moss hearth'); stand('settlers', -2, 'Gave away two bought women'); F(k, 10); mem(k, 'kin1125', 'The steward gave Hesa and Tavi back to us. The paper still says they were bought.');
          say(person('Battista'), 'Forty doblas, walking off up the hill.', 3600);
          note('You gave Hesa and Tavi back to ' + k.v.name + '. The bill of sale is still in your chest. It says nothing about this.');
          kreply(k, '(' + first(k) + ' takes Hesa’s hand, then Tavi’s, and says their names again, the way they are said here.)'); } },
        { id: 'leave', text: 'Say nothing and walk away.', run: () => { t.kinDone = 'silent'; t.rescueAt = (dayCount || 1) + 2; F(k, -4); endStoryScene69(); } }
      ];
    } else if (love || barg) {
      const wn = (love || barg).v.name;
      line = open + (love ? wn + ' says she married you of her own will, before your friar. Then you are kin. The Moss hearth will set a bowl for you too.' : wn + ' says she married you so you would write her sister’s paper. Where we come from, that is a price, not a marriage.');
      ch = [{ id: 'ok', text: love ? '“I will come to the fire.”' : '“It is a marriage in the friar’s book.”', run: () => { t.kinDone = love ? 'wedlove' : 'wedbargain';
        if (love) { stand('originals', 6, 'Married into the Moss hearth'); F(k, 10); } else { stand('originals', -3, 'Bought a wife with her sister’s freedom'); F(k, -4); }
        kreply(k, love ? 'Come at dusk. Bring nothing. Kin do not bring things.' : 'The friar’s book is not read at our fire.'); } }];
    } else {
      line = open + 'You brought them back. Did you know whose they were?';
      ch = [
        { id: 'home', text: '“They are free. Their home is wherever they choose.”', run: () => { t.kinDone = 'freehome';
          for (const e of A) { goHome(e, k); F(e, 6); } stand('originals', 6, 'Brought Hesa and Tavi home free'); F(k, 10); const s = person('Soren Moss'); if (s && s !== k) F(s, 10);
          note('Hesa and Tavi found their grandfather and their cousin. They eat at the Moss fire every night now, and still work for the company by day, for wages.');
          sisReply(hz, k, 'Then we eat at grandfather’s fire. In the day we will still talk for you. For wages.'); } },
        { id: 'work', text: '“The company paid their passage. They work it off first.”', run: () => { t.kinDone = 'work';
          for (const e of A) { goHome(e, k); F(e, -5); } stand('originals', -3, 'Told a family their lost daughters owed work first'); F(k, -4);
          sisReply(hz, k, 'We owe you work. Not our lives. We will eat at grandfather’s fire anyway.'); } },
        { id: 'knew', text: '“I did not know. I swear it.”', run: () => { t.kinDone = 'didnotknow';
          for (const e of A) { goHome(e, k); F(e, 3); } stand('originals', 3, 'Brought Hesa and Tavi home without knowing it'); F(k, 6);
          kreply(k, 'Then the sea did it. We will thank the sea. And you, a little.'); } }
      ];
    }
    return playStoryScene69({ id: 'contact18-two1125-kin', actor: k, title: k.v.name + ' · the goat cliffs', gesture: 'point', /* they speak Keilan: 052 lets contact18- scenes through */ line, choices: ch });
  }
  const first = e => String((e && e.v && e.v.name) || '').split(' ')[0];

  /* ---------- Fray Tomás and the bulls ---------- */
  function frayScene(f) {
    const t = T(), H = all().filter(held); if (!H.length) return false; t.fray = 'asked';
    return playStoryScene69({ id: 'two1125-fray', actor: f, title: 'Fray Tomás · the bulls', gesture: 'palm',
      line: 'Juana and Ana are baptised. I have seen the marks in the Lanzarote book.\n\nPope Eugene wrote it plainly in the year of our Lord fourteen hundred and thirty-five: the islanders carried off in those raids were to have their liberty and goods restored, without payment. Fifteen days from the letters being published in the place where the holder lived, on pain of excommunication. Baptism alone does not free every captive everywhere. I am speaking of this order, and these women. The lords of Lanzarote ignored it. I had hoped you were not a lord of Lanzarote.',
      choices: [
        { id: 'free', text: '“Write the letters, Fray. Both of them.”', run: () => { t.fray = 'freed'; for (const e of H) freeOne(e, 'fray'); F(f, 8); stand('settlers', 1, 'Freed two baptised islanders when the friar asked');
          note('Fray Tomás wrote letters of freedom for Hesa and Tavi, citing the Pope’s bull.');
          storyResponse69(f, 'Fifteen days was the Pope’s number. You did it in one. I will write that down too.'); } },
        { id: 'lords', text: '“The bull is for the lords of Lanzarote. Not for me.”', run: () => { t.fray = 'refused'; F(f, -10); mem(f, 'bull1125', 'The steward keeps two baptised islanders against the Pope’s bull.');
          storyResponse69(f, 'Then I will not give you the sacrament while they are held. I will still pray for them. And for you, which is harder.'); } },
        { id: 'leave', text: 'Walk away.', run: () => { F(f, -3); endStoryScene69(); } }
      ] });
  }

  /* ---------- what each person can do with them ---------- */
  HH.on('actionsFor:filter', function (list) {
    try { if (!Array.isArray(list)) return list; const e = tgtEnt; if (!e || !e.v || e.dead || !nearStoryActor69(e)) return list; const t = T();
      const w = W(e);
      if (w) { const r = recOf(e), h = held(e), add = (n, fn) => list.unshift({ n, story105: true, story: true, fn });
        if (!r.voy1125) { const item = { n: h ? 'Talk to ' + e.v.name : 'Ask ' + e.v.name + ' about the voyage', story105: true, story: true, fn: () => (h ? heldScene(e, w) : freeScene(e, w)) };
          const i = list.findIndex(x => x && x.n === 'Talk to ' + e.v.name); if (i >= 0) list[i] = item; else list.unshift(item); return list; }
        if (h) { if (t.ready && t.forced !== dayCount) add('Make ' + e.v.name + ' speak to the islanders for you today', () => forceInterp(e)); add('Talk to ' + e.v.name + ' about the bill of sale', () => heldScene(e, w)); }
        else { if (t.lesson !== dayCount) add('Learn island words from ' + e.v.name, () => lesson(e));
          if (!FAM.partner && !wed(e) && !all().some(x => wed(x)) && fr(e) >= 25 && (dayCount || 1) >= (t.landed || 1) + 4) add('Ask ' + e.v.name + ' to marry you', () => askLove(e, w)); }
        return list; }
      if (e.v.native63 && t.kin && t.kinBy === uid68(e) && !t.kinDone) list.unshift({ n: 'Hear what ' + e.v.name + ' says about Hesa and Tavi', story105: true, story: true, fn: () => kinScene(e) });
      if (e.v.name === 'Fray Tomás' && !t.fray && t.frayAsk && all().some(held)) list.unshift({ n: 'Fray Tomás has something to say about Juana and Ana', story105: true, story: true, fn: () => frayScene(e) });
    } catch (_) {}
    return list;
  }, { id: 'two1125/talk', owner: 'claudeA', order: 1125 });

  /* ---------- moments: home recognised, ready to interpret, the family, the friar, the night ---------- */
  HH.on('tick:after', function () { try { if (!running || !campaignOn70()) return; const now = performance.now(); if (now - (HH.two1125._t || 0) < 2000) return; HH.two1125._t = now;
      const t = T(), A = all(); if (!A.length) return;
      for (const e of A) { const w = W(e); if (!held(e) && e.v.name !== w.own) rename(e, w.own); }
      const K = villagers().filter(k => k && k.v && k.v.native63 && !k.dead && !k.hidden && !k.v.sleeping);
      const near = (e, k) => Math.hypot(e.x - k.x, e.z - k.z) < 7 && Math.hypot(P.x - e.x, P.z - e.z) < 20;
      const pair = (() => { for (const e of A) for (const k of K) if (near(e, k)) return [e, k]; return null; })();
      if (!t.heard && pair) { t.heard = dayCount || 1; const [e, k] = pair, sis = A.find(x => x !== e);
        toast('two1125', e.v.name + ' stops dead on the path while ' + k.v.name + ' is speaking. “That is not a cousin of our tongue. That is our tongue.”' + (sis ? ' ' + sis.v.name + ' has her hand over her mouth.' : '') + ' This is their island.', 8000);
        note(e.v.name + ' heard ' + k.v.name + ' speak and knew it for her own tongue. The sisters were taken from this island.'); }
      if (!t.ready && t.heard && dayCount >= (t.landed || 1) + 2) { t.ready = dayCount;
        const free = A.filter(e => !held(e)).map(e => e.v.name).join(' and ');
        if (free) { toast('two1125', free + ' have listened for two days and their Keilan has come back. They will interpret when they stand near you and whoever you are speaking to.', 7500); note(free + ' can interpret Keilan now.'); } }
      if (!t.kin) { const kp = (() => { for (const e of A) for (const k of K) if (isMoss(k) && near(e, k)) return [e, k]; if (!MOSS.some(n => person(n))) for (const e of A) for (const k of K) if (near(e, k)) return [e, k]; return null; })();
        if (kp) { t.kin = dayCount || 1; t.kinBy = uid68(kp[1]); const [e, k] = kp;
          toast('two1125', k.v.name + ' drops what they are carrying. “' + WOMEN.find(w => w === W(e)).own + '?” ' + e.v.name + ' turns at the sound of her own name. ' + first(k) + ' looks at you: come here.', 8000);
          note(k.v.name + ' knew ' + e.v.name + ' at once: one of the two Moss girls taken from the goat cliffs fourteen summers ago.'); } }
      /* the big moments play when you walk up: a Keilan's talk prompt goes to the first-contact flow, so a menu entry alone can be out of reach */
      const calm = () => { try { return !CINE69.scene && !inMenu && !paused && !(typeof CINE84 !== 'undefined' && CINE84.on); } catch (_) { return false; } };
      if (t.kin && !t.kinDone && t.kinAuto !== dayCount && calm()) { const k = villagers().find(v => v.v && uid68(v) === t.kinBy);
        if (k && !k.dead && Math.hypot(k.x - P.x, k.z - P.z) < 4.5 && A.some(e => Math.hypot(e.x - k.x, e.z - k.z) < 12)) { let ok = false; try { ok = safeSceneActor69(k); } catch (_) {} if (ok) { t.kinAuto = dayCount; kinScene(k); return; } } }
      if (!t.fray && t.frayAsk && t.frayAuto !== dayCount && A.some(held) && calm()) { const f = person('Fray Tomás');
        if (f && Math.hypot(f.x - P.x, f.z - P.z) < 4.5) { let ok = false; try { ok = safeSceneActor69(f); } catch (_) {} if (ok) { t.frayAuto = dayCount; frayScene(f); return; } } }
      if (A.some(held)) {
        if (!t.frayAsk && dayCount >= (t.landed || 1) + 2) t.frayAsk = dayCount;
        if (t.kin && t.drain < 8 && t.drainDay !== dayCount) { t.drainDay = dayCount; t.drain++; stand('originals', -1, 'Holds two Moss daughters'); }
        if (t.rescueAt && dayCount >= t.rescueAt && gameHour() < 5) { t.rescueAt = (dayCount || 1) + 2; t.tries++;
          const house = (() => { try { return typeof st115MyHouse === 'function' && !!st115MyHouse(); } catch (_) { return false; } })();
          if (house) { stand('originals', -2, 'Kept the Moss daughters behind a barred door');
            toast('two1125', 'In the night someone tried your door. In the morning there are two bowls of barley on the step, one for each sister.', 7000);
            note('The Moss hearth came for Hesa and Tavi in the night and found the door barred. They left two bowls of barley on the step.'); }
          else { const k = villagers().find(v => v.v && uid68(v) === t.kinBy) || person('Tobin Moss');
            for (const e of A.filter(held)) { freeOne(e, 'rescued'); recOf(e).kin1125 = k ? uid68(k) : 0; goHome(e, k); }
            try { scapegoat72('The islanders took the steward’s two women in the night.', 4); } catch (_) {}
            toast('two1125', 'In the night ' + (k ? k.v.name : 'the Moss hearth') + ' came for Hesa and Tavi. They are gone to their grandfather’s fire. The bill of sale is still in your chest.', 8000);
            note('In the night the Moss hearth took Hesa and Tavi home. The settlers call it theft.'); } } }
    } catch (_) {} }, { id: 'two1125/tick', owner: 'claudeA' });

  HH.two1125 = { women: WOMEN, find: all, isSister: e => !!W(e), isHeld: e => !!(W(e) && held(e)), spawn: spawnTwo, lengua, lesson, kinScene, frayScene, askLove, state: () => ({ ...T() }), _t: 0 };
})();
/* ===================== [TWO SISTERS ON THE BOAT v1.12.5] END ===================== */
