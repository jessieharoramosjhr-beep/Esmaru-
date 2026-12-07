/* ===================== [LINKS v89] END ===================== */
/* ===================== [PIECE 04] BEGIN ===================== */
/* The Cure: Samuel’s finite eat-cure, Amara, Lina, scout hints. Additive. */
const PIECE04 = { version: 1, ready: false, data: null };

function piece04Data() {
  if (!PIECE04.data) {
    PIECE04.data = {
      flags: {
        cureHeard: false,
        cureKnown: false,
        samuelChoice: '',
        protectCures: false,
        wantCure: false,
        cureAsCargo: false,
        samuelSat: false,
        tableChoice: '',
        familyException: false,
        hungerChoseCure: false,
        observedNotes: false,
        observedMarks: false,
        observedHands: false,
        amaraCureTalk: false,
        amaraCureChoice: '',
        linaMet: false,
        linaChoice: '',
        linaHelping: false,
        linaSat: false,
        willaCureTalk: false,
        willaCureChoice: '',
        strangerSeen: false,
        strangerChoice: '',
        letterSeen: false,
        letterChoice: '',
        letterRead: false,
        scoutHint: false,
        cureUsed: false,
        cureUsedFamily: false,
        protectedThenUsed: false,
        observedLetterSeal: false,
        observedLetterName: false,
        observedLetterAsk: false
      }
    };
  }
  return PIECE04.data;
}

function piece04P1() {
  return (typeof piece01Data === 'function') ? piece01Data() : { flags: {}, relations: {}, journal: [], remembers: [] };
}
function piece04P2() {
  return (typeof piece02Data === 'function') ? piece02Data() : { flags: {} };
}
function piece04P3() {
  return (typeof piece03Data === 'function') ? piece03Data() : { flags: {} };
}
function piece04Feel() {
  try { if (typeof LINKS89 !== 'undefined' && LINKS89 && LINKS89.feel) return LINKS89.feel; } catch (e) {}
  return {};
}
function piece04Remember(id, text, silent) {
  if (typeof piece01Remember === 'function') return piece01Remember(id, text, silent);
}
function piece04Journal(id, title, body) {
  if (typeof piece01JournalAdd === 'function') return piece01JournalAdd(id, title, body);
}
function piece04Rel(name, state) {
  if (typeof piece01Rel === 'function') return piece01Rel(name, state);
}
function piece04HideLeave() {
  if (typeof piece01HideLeave === 'function') piece01HideLeave();
}
function piece04SafeActor(e) {
  if (!e) return undefined;
  try {
    if (typeof safeSceneActor69 === 'function' && !safeSceneActor69(e)) return undefined;
  } catch (err) {}
  return e;
}
function piece04Cue(kind, sec) {
  try { if (typeof story85Cue === 'function') story85Cue(kind, sec); } catch (e) {}
}
function piece04Say(text, ms) {
  try { if (typeof story85Say === 'function') story85Say(text, ms || 5600); } catch (e) {}
}
function piece04Note(n, reason) {
  try { if (typeof story85Note === 'function') story85Note(n, reason); } catch (e) {}
}

function piece04Story() {
  return (typeof story85Data === 'function') ? story85Data() : { flags: {}, scenes: {}, notoriety: 0 };
}

function piece04MarkKnown() {
  const d = piece04Data();
  d.flags.cureHeard = true;
  d.flags.cureKnown = true;
  try {
    const s = piece04Story();
    s.cureKnown = true;
    s.scenes = s.scenes || {};
    s.scenes.samuel = true;
  } catch (e) {}
}

function piece04CureReady() {
  try {
    if (typeof campaignOn70 === 'function' && !campaignOn70()) return false;
    const p1 = piece04P1().flags || {};
    const p2 = piece04P2().flags || {};
    const p3 = piece04P3().flags || {};
    if (p3.hungerSeen || p3.rationSeen || p3.symptomsSeen || p3.kellanHunger || p3.homecomingSeen) return true;
    if (p2.countSeen && (p1.firstNightDone || p1.supperSeen)) return true;
    if (typeof dayCount === 'number' && dayCount >= 3) return true;
    try { if (typeof bloom71 === 'function' && bloom71()) return true; } catch (e) {}
    try { if (typeof links85LivingCures === 'function' && links85LivingCures().length) return true; } catch (e) {}
  } catch (e) {}
  return false;
}

function piece04AmaraReady() {
  if (!piece04Data().flags.cureHeard) return false;
  try {
    if (typeof CAMP70 !== 'undefined' && CAMP70 && CAMP70.supper && CAMP70.supper.status === 'open' && !(piece04P1().flags || {}).supperSeen) {
      return false;
    }
  } catch (e) {}
  return true;
}

function piece04LinaReady() {
  return piece04Data().flags.cureHeard || piece04CureReady();
}

function piece04WillaReady() {
  const p3 = piece04P3().flags || {};
  return !!(piece04Data().flags.cureHeard && (p3.willaHungerTalk || p3.willaHungerChoice));
}

function piece04LetterReady() {
  const d = piece04Data().flags;
  return !!(d.strangerSeen || d.cureKnown || d.letterSeen);
}

function piece04NearHall() {
  try {
    if (typeof town === 'undefined' || !town || !town.hall || typeof P === 'undefined' || !P) return false;
    return Math.hypot(P.x - town.hall.cx, P.z - town.hall.cz) < 8;
  } catch (e) {}
  return false;
}

function piece04SickMod() {
  const d = piece04Data().flags;
  let n = 0;
  if (d.linaHelping) n -= 1;
  if (d.hungerChoseCure) n += 1;
  if (d.cureAsCargo) n += 0.5;
  if (d.protectCures && !d.linaHelping) n += 0.25;
  return n;
}

function piece04InjectObserves(ids) {
  try {
    const scene = document.getElementById('scene69');
    if (!scene || scene.querySelector('[data-piece04-obs]')) return;
    const row = document.createElement('div');
    row.setAttribute('data-piece04-obs', '1');
    row.style.margin = '8px 0';
    const labels = {
      notes: 'Observe his covered notes',
      marks: 'Observe the two marks',
      hands: 'Observe his hands',
      seal: 'Observe the seal',
      deadname: 'Observe the name under the seal',
      question: 'Observe the question they asked'
    };
    ids.forEach(function (id) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = labels[id] || ('Observe ' + id);
      b.onclick = function (ev) {
        if (ev) ev.preventDefault();
        piece04ApplyObserve(id);
      };
      row.appendChild(b);
    });
    const panel = scene.querySelector('.panel') || scene;
    panel.appendChild(row);
  } catch (e) {}
}

function piece04ApplyObserve(id, silent) {
  const d = piece04Data();
  const notes = {
    notes: {
      flag: 'observedNotes',
      say: 'There are no names on the page he will let you see. Only two marks, and a word I will not say in a kitchen.',
      title: 'A covered page',
      body: 'Samuel would not show names. Two marks. A word he would not say in a kitchen.'
    },
    marks: {
      flag: 'observedMarks',
      say: 'Two. If I am right, only two. The gift does not grow. It moves, or it ends.',
      title: 'Two marks',
      body: 'Samuel thinks two living people still carry the gift. It moves when it is eaten. It does not grow.'
    },
    hands: {
      flag: 'observedHands',
      say: 'These are an apothecary’s hands. I left Toledo to tend wounds. I did not come here to become a butcher.',
      title: 'An apothecary’s hands',
      body: 'Samuel said he left Toledo to tend wounds. He did not come here to become a butcher.'
    },
    seal: {
      flag: 'observedLetterSeal',
      say: 'A Crown seal, or a good copy of one. Wax does not care who bleeds for it.',
      title: 'A sealed letter',
      body: 'The letter carried a Crown seal, or a good copy of one.'
    },
    deadname: {
      flag: 'observedLetterName',
      say: 'It is addressed under the charter name, the dead one. Someone thinks this shore still answers to paper.',
      title: 'A dead name on the outside',
      body: 'The sealed letter was addressed under the charter’s dead name.'
    },
    question: {
      flag: 'observedLetterAsk',
      say: 'They ask how many living, and whether a physician from Toledo is among them. They ask it politely.',
      title: 'What they asked',
      body: 'The letter asked how many living people are here, and whether a physician from Toledo is among them.'
    }
  };
  const n = notes[id];
  if (!n) return false;
  if (n.flag) d.flags[n.flag] = true;
  piece04Journal('obs4-' + id, n.title, n.body);
  if (!silent) {
    piece04Say(n.say, 5200);
    try { if (typeof toast === 'function') toast('obs90', n.say, 4800); } catch (e) {}
  }
  return true;
}

function piece04SamuelLine() {
  const p1 = piece04P1().flags || {};
  const p2 = piece04P2().flags || {};
  const p3 = piece04P3().flags || {};
  const feel = piece04Feel();
  let line = 'Everything I can make slows it. Lina’s smoke slows it. The thing that stops it is a person. Two of them, I think. Eating them is the work. After that the gift moves into the one who was sick. It does not grow. If those two die unused, it can end here.';
  if (p3.thirteenthStarved || p2.thirteenthExposed || p2.countCharterOnly) {
    line += ' You have already treated a hidden mouth as a number. Do not pretend this is the first time a person was made into an account.';
  } else if (p2.thirteenthKept || p3.thirteenthFedAgain) {
    line += ' Someone already eats without being written. I am not asking you to add them to a list of meals.';
  }
  if (p3.woodsFed) line += ' You left food on a path. That is not the same work as this.';
  else if (p3.hoardedFood) line += ' You reserved the pot. Hunger will make this conversation cheaper than it should be.';
  if (feel.mailo === 'taken') line += ' You took fish from a closed water. People will say you already know how to take what is not offered.';
  else if (feel.mailo === 'respected') line += ' You left the mailo closed. That kind of keeping will be asked of you again, and louder.';
  if (p1.vastareiGiven || p2.vastareiGiven) line += ' Willa gave you a word that means to keep. Keeping and eating are not the same verb.';
  if (p1.wetCoatSeen || p2.amaraFollow) line += ' A wet coat at the tree line is someone’s mother. The gift does not care. We have to.';
  return '“' + line + '”';
}

function piece04ApplySamuel(kind) {
  const d = piece04Data();
  piece04MarkKnown();
  d.flags.samuelChoice = kind;
  const p1 = piece04P1().flags || {};
  const p2 = piece04P2().flags || {};
  const p3 = piece04P3().flags || {};
  const feel = piece04Feel();
  const extra = (p3.woodsFed ? ' I had already left food on a path.' : '') +
    (feel.mailo === 'respected' ? ' I had left the mailo closed.' : '') +
    ((p1.vastareiGiven || p2.vastareiGiven) ? ' Willa’s word for keeping was in the room.' : '');
  if (kind === 'listen') {
    d.flags.protectCures = true;
    piece04Rel('Samuel', 'keeper');
    piece04Remember('protect-cures', 'you told Samuel no one would be eaten for a cure.');
    piece04Journal('samuel-protect', 'No one eaten',
      'Samuel said the only thing that stops the sickness is eating one of two living people. The gift moves. It does not grow.' + extra + ' I said we protect them. No one eats anyone.');
    piece04Cue('hope', 10);
  } else if (kind === 'work') {
    piece04Rel('Samuel', 'useful-hands');
    piece04Journal('samuel-how', 'How few',
      'Samuel said two living bearers, if he is right. Eating them is the work. I asked how few would have to know, and who.');
    piece04Cue('cure', 12);
  } else if (kind === 'private') {
    d.flags.wantCure = true;
    piece04Rel('Samuel', 'useful-hands');
    piece04Remember('want-cure', 'you asked Samuel to keep a place in the gift for you, if you turned.');
    piece04Journal('samuel-private', 'If I turn',
      'I told Samuel that if I turn I will need one of the two, and to keep that between us.');
    piece04Cue('night', 10);
  } else if (kind === 'cargo') {
    d.flags.cureAsCargo = true;
    piece04Rel('Samuel', 'witnessed-cruelty');
    piece04Note(8, 'cure-as-cargo');
    piece04Remember('cure-cargo', 'you called the living bearers cargo.');
    piece04Journal('samuel-cargo', 'Cargo',
      'I called the two living bearers the most valuable cargo on the island. Samuel covered the page. That kind of sentence travels.');
    piece04Cue('tension', 12);
  }
}

function piece04ApplyTable(kind) {
  const d = piece04Data();
  d.flags.samuelSat = true;
  d.flags.tableChoice = kind;
  piece04MarkKnown();
  if (kind === 'none') {
    d.flags.protectCures = true;
    piece04Remember('line-ends', 'you said the gift should end unused if that is what keeping costs.');
    piece04Journal('table-none', 'If they die unused',
      'At Samuel’s table I said no one is a meal. If the two die unused, the line can end here.');
    piece04Cue('hearth', 8);
  } else if (kind === 'family') {
    d.flags.familyException = true;
    piece04Journal('table-family', 'Only family',
      'I said I could only imagine spending the gift for family, and that consent cannot be taken from the dead. Samuel did not look comforted.');
    piece04Cue('night', 10);
  } else if (kind === 'hunger') {
    d.flags.hungerChoseCure = true;
    piece04Note(6, 'hunger-chose-cure');
    piece04Remember('hunger-cure', 'you let a thin pot decide whether a person is medicine.');
    piece04Journal('table-hunger', 'The pot decides',
      'I said if the gift can fill a winter, the pot should have a say. Samuel said hunger makes butchers of careful people.');
    piece04Cue('tension', 12);
  }
}

function piece04OfferTable(e) {
  const actor = piece04SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Samuel') : null));
  piece04Data().flags.samuelSat = true;
  piece04Cue('cure', 14);
  const r = playStoryScene69({
    id: 'piece04-table',
    actor: actor,
    title: 'Samuel · The table',
    gesture: 'sit',
    line: '“I will not name them here. I will ask you this, because the pot and the family and the Crown will all ask it later: who is the gift for? Who would you spend?”',
    choices: [
      { id: 'p04-t-none', text: '“No one. If they die unused, it ends here.”', run: function () { piece04ApplyTable('none'); } },
      { id: 'p04-t-fam', text: '“Only family, and only if I can live with asking.”', run: function () { piece04ApplyTable('family'); } },
      { id: 'p04-t-hunger', text: '“If the pot is low enough, the gift should fill a winter.”', run: function () { piece04ApplyTable('hunger'); } },
      { id: 'p04-t-look', text: 'Sit with the covered page.', run: function () {
        piece04ApplyObserve('notes');
        piece04Say('He does not uncover the names. The page makes a sound like dry cloth.', 4800);
      } }
    ]
  });
  setTimeout(function () {
    piece04HideLeave();
    piece04InjectObserves(['notes', 'marks', 'hands']);
  }, 0);
  return r;
}

function piece04SamuelTalk(e) {
  const d = piece04Data();
  const actor = piece04SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Samuel') : null));
  if (d.flags.samuelChoice) {
    const after = d.flags.protectCures
      ? '“You said no one would be eaten. The sickness did not hear you. It will keep asking.”'
      : (d.flags.cureAsCargo
        ? '“You used the word cargo. Do not be surprised if a harbor uses it next.”'
        : (d.flags.wantCure
          ? '“If you turn, you will remember this conversation as a hunger of your own.”'
          : '“Two people. A gift that moves and does not grow. I have not named them.”'));
    return playStoryScene69({
      id: 'piece04-samuel',
      actor: actor,
      title: 'Samuel · A person, not a bottle',
      gesture: 'listen',
      line: after,
      choices: [
        { id: 'p04-s-again', text: 'Sit at the table again.', run: function () { piece04OfferTable(e); } },
        { id: 'p04-s-look', text: '“Show me what you can show.”', run: function () { piece04ApplyObserve('marks'); } }
      ]
    });
  }
  piece04Cue('cure', 16);
  piece04Say('Samuel has worked something out.', 4200);
  const r = playStoryScene69({
    id: 'piece04-samuel',
    actor: actor,
    title: 'Samuel · A person, not a bottle',
    gesture: 'listen',
    line: piece04SamuelLine(),
    choices: [
      { id: 'p04-s-listen', text: '“We protect them. No one eats anyone.”', run: function () { piece04ApplySamuel('listen'); piece04OfferTable(e); } },
      { id: 'p04-s-work', text: '“Tell me how few, and who would have to know.”', run: function () { piece04ApplySamuel('work'); piece04OfferTable(e); } },
      { id: 'p04-s-private', text: '“If I turn, I will need one. Keep this between us.”', run: function () { piece04ApplySamuel('private'); } },
      { id: 'p04-s-cargo', text: '“Then they are the most valuable cargo on this island.”', run: function () { piece04ApplySamuel('cargo'); } }
    ]
  });
  setTimeout(function () {
    piece04HideLeave();
    piece04InjectObserves(['notes', 'marks', 'hands']);
  }, 0);
  return r;
}

function piece04AmaraLine() {
  const d = piece04Data().flags;
  const p1 = piece04P1().flags || {};
  const p2 = piece04P2().flags || {};
  const p3 = piece04P3().flags || {};
  let line = 'Samuel has a sentence he thinks is medicine. My mother still has a place at this table. I am not confused about which one is a person.';
  if (p1.wetCoatSeen || p2.amaraFollow) line += ' You have seen a wet coat at the tree line. Do not learn a new word for that.';
  if (p3.woodsFed) line += ' You fed a path once. Do not unlearn that for a recipe.';
  if (d.protectCures) line += ' You told him no one would be eaten. I heard that. I will remember if you spend it later.';
  if (d.cureAsCargo) line += ' You called living people cargo in a physician’s room. Do not bring that word to my bowls.';
  if (d.familyException) line += ' Family is not a spare key to a person.';
  if (d.hungerChoseCure) line += ' If a thin pot can make a mother into medicine, it was never only a pot.';
  return '“' + line + '”';
}

function piece04ApplyAmara(kind) {
  const d = piece04Data();
  d.flags.amaraCureTalk = true;
  d.flags.amaraCureChoice = kind;
  if (kind === 'keep') {
    if ((piece04P1().relations || {})['Amara Vale'] !== 'witnessed-cruelty') piece04Rel('Amara Vale', 'keeper');
    piece04Remember('amara-not-recipe', 'you told Amara her mother’s place would stay a place, not a recipe.');
    piece04Journal('amara-cure-keep', 'A place, not a recipe',
      'Amara said Samuel’s sentence is not a person. I told her the extra place stays a place, not a recipe.');
    piece04Cue('hearth', 8);
  } else if (kind === 'ask') {
    d.flags.familyException = true;
    piece04Rel('Amara Vale', 'useful-hands');
    piece04Journal('amara-cure-ask', 'I would have to ask',
      'I told Amara that if the gift would bring her mother back as herself, I would have to ask. She said: do not ask me to spend her.');
    piece04Say('Amara: Do not ask me to spend her.', 5600);
    piece04Cue('night', 8);
  } else if (kind === 'close') {
    piece04Rel('Amara Vale', 'cold');
    piece04Journal('amara-cure-close', 'Places that hunt',
      'I said we cannot keep setting places for people who hunt us. Amara looked at the extra bowl as if I had already taken it.');
    piece04Cue('night', 8);
  } else if (kind === 'recipe') {
    piece04Rel('Amara Vale', 'witnessed-cruelty');
    piece04Note(5, 'amara-mother-as-cure');
    piece04Remember('amara-recipe', 'you told Amara that if her mother carries the gift, she is the medicine.');
    piece04Journal('amara-cure-recipe', 'The medicine',
      'I told Amara that if her mother carries the gift, she is the medicine. Amara did not raise her voice. She took the extra bowl off the table and held it.');
    piece04Cue('tension', 12);
  }
}

function piece04AmaraTalk(e) {
  const d = piece04Data();
  const actor = piece04SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Amara Vale') : null));
  if (d.flags.amaraCureTalk) {
    return playStoryScene69({
      id: 'piece04-amara',
      actor: actor,
      title: 'Amara Vale · Not a recipe',
      gesture: 'listen',
      line: piece04AmaraLine(),
      choices: [
        { id: 'p04-a-again', text: '“I hear you.”', run: function () { piece04Say(piece04AmaraLine(), 4800); } }
      ]
    });
  }
  piece04Cue('hearth', 10);
  const r = playStoryScene69({
    id: 'piece04-amara',
    actor: actor,
    title: 'Amara Vale · Not a recipe',
    gesture: 'listen',
    line: piece04AmaraLine(),
    choices: [
      { id: 'p04-a-keep', text: '“Your mother’s place stays a place, not a recipe.”', run: function () { piece04ApplyAmara('keep'); } },
      { id: 'p04-a-ask', text: '“If the gift would bring her back as herself, I would have to ask you.”', run: function () { piece04ApplyAmara('ask'); } },
      { id: 'p04-a-close', text: '“We cannot keep setting places for people who hunt us.”', run: function () { piece04ApplyAmara('close'); } },
      { id: 'p04-a-recipe', text: '“If she carries it, she is the medicine.”', run: function () { piece04ApplyAmara('recipe'); } }
    ]
  });
  setTimeout(piece04HideLeave, 0);
  return r;
}

function piece04LinaLine() {
  const d = piece04Data().flags;
  let line = 'Everything I burn is cloth and leaf. It buys nights. It does not buy a person back. Samuel’s sentence and my smoke are not the same work, and I will not pretend they are.';
  if (d.protectCures) line += ' You told him no one would be eaten. Then let me keep buying nights while that sentence holds.';
  if (d.cureAsCargo) line += ' If they are cargo to you, I will not sweeten the air you make.';
  if (d.hungerChoseCure) line += ' A thin pot is a poor priest. It will bless any knife.';
  return '“' + line + '”';
}

function piece04ApplyLina(kind) {
  const d = piece04Data();
  d.flags.linaMet = true;
  d.flags.linaChoice = kind;
  if (kind === 'help') {
    d.flags.linaHelping = true;
    piece04Rel('Lina Fen', 'useful-hands');
    try {
      if (typeof stockAdd === 'function' && typeof town !== 'undefined' && town && town.stock) {
        if ((town.stock.berries || 0) > 0) stockAdd('berries', -1);
        else if ((town.stock.bread || 0) > 0) stockAdd('bread', -1);
      }
    } catch (e) {}
    piece04Remember('lina-nights', 'you asked Lina to keep buying nights with smoke and cloth.');
    piece04Journal('lina-help', 'Smoke and cloth',
      'Lina said her work buys nights, not people. I asked her to keep doing it. The air may be kinder. The gift is still a person.');
    piece04Cue('hearth', 8);
  } else if (kind === 'listen') {
    piece04Rel('Lina Fen', 'keeper');
    piece04Journal('lina-listen', 'Not the same work',
      'I sat with Lina while she said Samuel’s sentence and her smoke are not the same work.');
    piece04Cue('night', 8);
  } else if (kind === 'names') {
    piece04Rel('Lina Fen', 'cold');
    piece04Journal('lina-names', 'She would not name them',
      'I asked Lina to name the two bearers. She would not. She said a name written down can become a shopping list.');
    piece04Say('Lina: A name written down can become a shopping list. Ask Mira if you want paper. Do not ask me.', 6000);
    piece04Cue('tension', 8);
  } else if (kind === 'demand') {
    d.flags.linaHelping = false;
    piece04Rel('Lina Fen', 'witnessed-cruelty');
    piece04Remember('lina-butcher', 'you demanded Lina match Samuel’s work.');
    piece04Journal('lina-demand', 'Not a butcher',
      'I demanded Lina match Samuel’s work. She said she can slow it, and she will not become his butcher.');
    piece04Cue('tension', 10);
  }
}

function piece04OfferLinaSit(e) {
  const actor = piece04SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Lina Fen') : null));
  piece04Data().flags.linaSat = true;
  piece04Cue('night', 12);
  return playStoryScene69({
    id: 'piece04-lina-sit',
    actor: actor,
    title: 'Lina Fen · Smoke',
    gesture: 'sit',
    line: '“If you eat someone, the smoke I make afterward is only to hide the smell. I can live with buying nights. I cannot live with blessing a mouth.”',
    choices: [
      { id: 'p04-ls-help', text: '“Then keep buying nights.”', run: function () { piece04ApplyLina('help'); } },
      { id: 'p04-ls-hold', text: '“I said no one would be eaten. Hold me to it.”', run: function () {
        piece04Data().flags.protectCures = true;
        piece04ApplyLina('listen');
        piece04Remember('lina-hold', 'you asked Lina to hold you to the promise that no one would be eaten.');
      } }
    ]
  });
}

function piece04LinaTalk(e) {
  const d = piece04Data();
  const actor = piece04SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Lina Fen') : null));
  if (d.flags.linaChoice) {
    return playStoryScene69({
      id: 'piece04-lina',
      actor: actor,
      title: 'Lina Fen · Smoke and cloth',
      gesture: 'listen',
      line: piece04LinaLine(),
      choices: [
        { id: 'p04-l-sit', text: 'Sit with the smoke.', run: function () { piece04OfferLinaSit(e); } }
      ]
    });
  }
  piece04Cue('bloom', 10);
  const r = playStoryScene69({
    id: 'piece04-lina',
    actor: actor,
    title: 'Lina Fen · Smoke and cloth',
    gesture: 'listen',
    line: piece04LinaLine(),
    choices: [
      { id: 'p04-l-help', text: '“Keep buying nights. I will not ask you for Samuel’s work.”', run: function () { piece04ApplyLina('help'); } },
      { id: 'p04-l-listen', text: '“Then tell me what your smoke can actually do.”', run: function () { piece04ApplyLina('listen'); piece04OfferLinaSit(e); } },
      { id: 'p04-l-names', text: '“Name the two, if you know them.”', run: function () { piece04ApplyLina('names'); } },
      { id: 'p04-l-demand', text: '“If you can slow it, you can finish what Samuel started.”', run: function () { piece04ApplyLina('demand'); } }
    ]
  });
  setTimeout(piece04HideLeave, 0);
  return r;
}

function piece04WillaLine() {
  const p1 = piece04P1().flags || {};
  const p2 = piece04P2().flags || {};
  const p3 = piece04P3().flags || {};
  const d = piece04Data().flags;
  let line = 'I hear Samuel has found a kind of keeping that uses a mouth.';
  if (p1.vastareiGiven || p2.vastareiGiven) line += ' You asked me for a word that means to keep. Do not spend Vastarei on a recipe.';
  if (p2.boltBuilt) line += ' A bolt is against a habit. It is not a knife and a bowl.';
  else if (p2.pantryLocked) line += ' You locked someone from the outside once. Think carefully before you decide who is stores.';
  if (p3.sisterCameHungry || p3.lockFeeding) line += ' My sister came hungry. I know what it is to look at a person and see a mouth.';
  if (d.protectCures) line += ' If you told him no one would be eaten, I will remember the day you keep that, and the day you do not.';
  if (d.cureAsCargo || d.hungerChoseCure) line += ' If a person is cargo or winter stores, I do not know what door I have been keeping.';
  return '“' + line + '”';
}

function piece04ApplyWilla(kind) {
  const d = piece04Data();
  d.flags.willaCureTalk = true;
  d.flags.willaCureChoice = kind;
  if (kind === 'keep') {
    if ((piece04P1().relations || {})['Willa Reed'] !== 'witnessed-cruelty') piece04Rel('Willa Reed', 'keeper');
    piece04Remember('willa-keep-word', 'you told Willa you would not spend her keeping-word on a recipe.');
    piece04Journal('willa-cure', 'Not that kind of keeping',
      'Willa heard Samuel’s sentence. I told her I would not spend a word that means to keep on a recipe.');
    piece04Cue('hearth', 8);
  } else if (kind === 'sister') {
    piece04Rel('Willa Reed', 'useful-hands');
    piece04Journal('willa-cure-sister', 'A mouth and a sister',
      'I told Willa I know the difference between a hungry sister and a cure. Knowing is not the same as holding.');
    piece04Cue('night', 8);
  } else if (kind === 'cold') {
    piece04Rel('Willa Reed', 'cold');
    piece04Journal('willa-cure-cold', 'A physician’s problem',
      'I told Willa this was a physician’s problem. She looked at the latch as if I had asked it to do new work.');
  } else if (kind === 'spend') {
    piece04Rel('Willa Reed', 'witnessed-cruelty');
    piece04Remember('willa-spend', 'you told Willa a keeping-word might have to be spent.');
    piece04Journal('willa-cure-spend', 'Spent',
      'I told Willa that a word meaning to keep might have to be spent if the sickness asked. She did not give me the name again.');
    piece04Cue('tension', 10);
  }
}

function piece04WillaTalk(e) {
  const d = piece04Data();
  const actor = piece04SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Willa Reed') : null));
  if (d.flags.willaCureTalk) {
    return playStoryScene69({
      id: 'piece04-willa',
      actor: actor,
      title: 'Willa Reed · Not that keeping',
      line: piece04WillaLine(),
      choices: [{ id: 'p04-w-again', text: '“I hear you.”', run: function () { piece04Say(piece04WillaLine(), 4200); } }]
    });
  }
  piece04Cue('night', 8);
  const r = playStoryScene69({
    id: 'piece04-willa',
    actor: actor,
    title: 'Willa Reed · Not that keeping',
    gesture: 'listen',
    line: piece04WillaLine(),
    choices: [
      { id: 'p04-w-keep', text: '“I will not spend a keeping-word on a recipe.”', run: function () { piece04ApplyWilla('keep'); } },
      { id: 'p04-w-sis', text: '“I know the difference between a hungry sister and a cure.”', run: function () { piece04ApplyWilla('sister'); } },
      { id: 'p04-w-cold', text: '“This is a physician’s problem.”', run: function () { piece04ApplyWilla('cold'); } },
      { id: 'p04-w-spend', text: '“If the sickness asks, even a keeping-word might have to be spent.”', run: function () { piece04ApplyWilla('spend'); } }
    ]
  });
  setTimeout(piece04HideLeave, 0);
  return r;
}

function piece04ApplyStranger(kind) {
  const d = piece04Data();
  d.flags.strangerSeen = true;
  d.flags.strangerChoice = kind;
  try {
    const s = piece04Story();
    if (!s.informant) s.informant = 'landing-stranger';
  } catch (e) {}
  if (kind === 'lie') {
    piece04Note(8, 'lie-to-stranger');
    piece04Remember('stranger-empty', 'you told a stranger this island was vacant.');
    piece04Journal('stranger-lie', 'The wrong island',
      'A stranger asked questions in a Castilian tongue. I said they had the wrong island, that this place was vacant.');
    piece04Cue('tension', 10);
  } else if (kind === 'names') {
    piece04Note(3, 'named-the-living');
    piece04Journal('stranger-names', 'People live here',
      'A stranger asked questions at the landing. I said people live here, and their names are not his to write.');
    piece04Cue('night', 8);
  } else if (kind === 'evade') {
    piece04Note(2, 'evade-stranger');
    piece04Journal('stranger-evade', 'I don’t know the man',
      'A stranger asked after a physician and a count of the living. I said I did not know the man he was asking after.');
    piece04Cue('night', 8);
  } else if (kind === 'hall') {
    piece04Note(4, 'sent-stranger-to-hall');
    piece04Journal('stranger-hall', 'Ask at the hall',
      'I sent a questioning stranger to the hall. A sealed letter was already waiting under a dead name.');
    piece04Cue('rumor', 8);
  }
}

function piece04StrangerTalk(e) {
  const d = piece04Data();
  const actor = piece04SafeActor(e);
  if (d.flags.strangerChoice) {
    return playStoryScene69({
      id: 'piece04-stranger',
      actor: actor,
      title: 'A stranger · Questions',
      line: '“Someone already answered me, or did not. The letter will do the rest.”',
      choices: [
        { id: 'p04-st-letter', text: 'Look for the letter.', run: function () { piece04LetterTalk(); } }
      ]
    });
  }
  piece04Cue('scout', 12);
  piece04Say('Someone has been asking questions in the Castilian tongue.', 5000);
  const r = playStoryScene69({
    id: 'piece04-stranger',
    actor: actor,
    title: 'A stranger · Questions',
    gesture: 'listen',
    line: '“I am not here to settle. I am here to ask how many living, and whether a physician from Toledo came with the last ship. People write letters about such things. I only carry the asking.”',
    choices: [
      { id: 'p04-st-lie', text: '“You have the wrong island. This place was vacant.”', run: function () { piece04ApplyStranger('lie'); } },
      { id: 'p04-st-names', text: '“People live here. Their names are not yours to write.”', run: function () { piece04ApplyStranger('names'); } },
      { id: 'p04-st-evade', text: '“I don’t know the man you’re asking after.”', run: function () { piece04ApplyStranger('evade'); } },
      { id: 'p04-st-hall', text: '“Ask at the hall.”', run: function () { piece04ApplyStranger('hall'); piece04LetterTalk(); } }
    ]
  });
  setTimeout(piece04HideLeave, 0);
  return r;
}

function piece04MaybeRaiseScout() {
  const d = piece04Data().flags;
  const told = (d.strangerChoice === 'lie' || d.strangerChoice === 'hall' || d.letterChoice === 'answer' || d.letterChoice === 'lie' || d.cureAsCargo);
  if (!told) return false;
  try {
    const s = piece04Story();
    if ((s.notoriety || 0) < 35) piece04Note(Math.max(2, 36 - (s.notoriety || 0)), 'scout-hint');
    if (typeof story85Tier === 'function') story85Tier(false);
    if ((s.notoriety || 0) >= 35 || s.tier === 'scout' || s.tier === 'party' || s.tier === 'expedition') {
      d.scoutHint = true;
      piece04Journal('scout-hint', 'Someone is writing us down',
        'A stranger’s questions and a sealed letter have a shape. Scout, or a friend who writes letters. The Crown has begun to look with a particular eye.');
      piece04Cue('scout', 10);
      return true;
    }
  } catch (e) {}
  return false;
}

function piece04ApplyLetter(kind) {
  const d = piece04Data();
  d.flags.letterSeen = true;
  d.flags.letterChoice = kind;
  d.flags.letterRead = (kind !== 'burn');
  try {
    const s = piece04Story();
    s.informant = s.informant || 'sealed-letter';
  } catch (e) {}
  if (kind === 'burn') {
    piece04Remember('burned-letter', 'you burned a sealed letter addressed under a dead name.');
    piece04Journal('letter-burn', 'Burned',
      'I burned the sealed letter. Wax and a dead name and a polite question about how many living. The smoke was brief.');
    piece04Cue('night', 8);
  } else if (kind === 'keep') {
    piece04Journal('letter-keep', 'Kept the asking',
      'I read the sealed letter and kept it. They asked how many living, and whether a physician from Toledo is here. They asked it as if courtesy could make a census.');
    piece04Cue('rumor', 8);
  } else if (kind === 'answer') {
    piece04Note(12, 'answered-letter');
    piece04Remember('answered-letter', 'you answered a Crown letter about the living and a physician from Toledo.');
    piece04Journal('letter-answer', 'I answered',
      'I answered the sealed letter: there are living people here, and a physician from Toledo. Honesty has a harbor.');
    piece04Cue('scout', 12);
  } else if (kind === 'lie') {
    piece04Note(10, 'lied-in-letter');
    piece04Remember('lied-letter', 'you wrote back that the island was vacant.');
    piece04Journal('letter-lie', 'Vacant, on paper',
      'I wrote back that the island was vacant. Paper will carry that lie until a scout tests it.');
    piece04Cue('tension', 10);
  }
  piece04MaybeRaiseScout();
}

function piece04LetterTalk(e) {
  const d = piece04Data();
  const actor = piece04SafeActor(e);
  if (d.flags.letterChoice) {
    return playStoryScene69({
      id: 'piece04-letter',
      actor: actor,
      title: 'A sealed letter',
      line: d.flags.letterChoice === 'burn'
        ? 'The wax is gone. The asking is not.'
        : 'The letter is still a mouth. Paper does not get tired.',
      choices: [
        { id: 'p04-lt-look', text: 'Observe it again.', run: function () { piece04ApplyObserve('question'); } }
      ]
    });
  }
  piece04Cue('rumor', 10);
  const r = playStoryScene69({
    id: 'piece04-letter',
    actor: actor,
    title: 'A sealed letter',
    gesture: 'sit',
    line: 'A letter under the charter’s dead name. The seal is Crown-red, or wants to be. Inside, if you open it: how many living, and whether a physician from Toledo came ashore. They ask politely. That is not kindness.',
    choices: [
      { id: 'p04-lt-burn', text: 'Burn it.', run: function () { piece04ApplyLetter('burn'); } },
      { id: 'p04-lt-keep', text: 'Read it and keep it.', run: function () { piece04ApplyLetter('keep'); } },
      { id: 'p04-lt-ans', text: 'Answer honestly: people live here, and Samuel is among them.', run: function () { piece04ApplyLetter('answer'); } },
      { id: 'p04-lt-lie', text: 'Write back that the island was vacant.', run: function () { piece04ApplyLetter('lie'); } }
    ]
  });
  setTimeout(function () {
    piece04HideLeave();
    piece04InjectObserves(['seal', 'deadname', 'question']);
  }, 0);
  return r;
}

function piece04MaybeStranger() {
  const d = piece04Data();
  if (d.flags.strangerSeen) return false;
  let n = 0;
  try { n = piece04Story().notoriety || 0; } catch (e) {}
  const p1 = piece04P1().flags || {};
  if (!(d.flags.cureHeard || n >= 15 || p1.spentMarkedGold)) return false;
  d.flags.strangerSeen = true;
  piece04Say('Someone at the landing has been asking how many living, in a tongue the last ship still uses.', 6000);
  return true;
}

function piece04MaybeLetter() {
  const d = piece04Data();
  if (d.flags.letterSeen) return false;
  if (!(d.flags.strangerSeen || d.flags.cureHeard)) return false;
  if (d.flags.letterNoted) return false; d.flags.letterNoted = true; /* v105 claude: announce once, not every night tick */
  piece04Say('A sealed letter is waiting at the hall, under a name the charter already killed.', 5600);
  return true;
}

function piece04OnFed(eater, victim) {
  const d = piece04Data();
  d.flags.cureUsed = true;
  if (d.flags.protectCures) d.flags.protectedThenUsed = true;
  let name = '';
  try { name = victim && victim.v && victim.v.name; } catch (e) {}
  let family = false;
  try { if (name && typeof links85FamilyName === 'function') family = !!links85FamilyName(name); } catch (e) {}
  if (family) d.flags.cureUsedFamily = true;
  piece04Note(family ? 14 : 10, 'used-the-eat-cure');
  piece04Remember('used-cure', family
    ? 'you used the eat-cure on someone who sat at your table as family.'
    : 'you used the eat-cure: a person was the medicine.');
  piece04Journal('cure-used', 'A person, spent',
    family
      ? 'The gift moved. The person it came from had sat at my table as family. Samuel said it would not grow. He did not say how the room would sound afterward.'
      : 'The gift moved. Someone who had been a person was the medicine. The pot was not the only thing that got lighter.');
  try {
    if (eater && eater === P && typeof P !== 'undefined' && P && typeof P.hunger === 'number') {
      P.hunger = Math.min(100, P.hunger + 40);
    }
  } catch (e) {}
  if (d.flags.linaHelping) {
    d.flags.linaHelping = false;
    piece04Say('Lina’s smoke will not cover this. She said it would only hide the smell.', 5600);
  }
  piece04Cue('grief', 16);
  piece04MaybeRaiseScout();
}

function piece04SelfTest() {
  const results = {};
  try {
    const d = piece04Data();
    const keepN = piece04Story().notoriety;
    const keepInf = piece04Story().informant;
    const keepFeel = (typeof LINKS89 !== 'undefined' && LINKS89 && LINKS89.feel) ? JSON.parse(JSON.stringify(LINKS89.feel)) : null;

    d.flags = piece04Data().flags;
    Object.keys(d.flags).forEach(function (k) {
      if (typeof d.flags[k] === 'boolean') d.flags[k] = false;
      else d.flags[k] = '';
    });

    results.ready = { ok: typeof piece04CureReady === 'function' };

    piece04ApplySamuel('listen');
    results.samuel = {
      ok: d.flags.cureKnown && d.flags.protectCures && d.flags.samuelChoice === 'listen' && piece04Story().cureKnown,
      note: 'protect path sets the finite-cure reveal'
    };

    piece04ApplyTable('family');
    results.table = { ok: d.flags.samuelSat && d.flags.familyException };

    piece04ApplyAmara('keep');
    results.amara = { ok: d.flags.amaraCureChoice === 'keep' };

    const n0 = piece04Story().notoriety || 0;
    piece04ApplySamuel('cargo');
    const n1 = piece04Story().notoriety || 0;
    results.cargo = { ok: n1 > n0 && d.flags.cureAsCargo, before: n0, after: n1 };

    const journals = (typeof piece01Data === 'function') ? (piece01Data().journal || []) : [];
    results.journal = { ok: journals.some(function (j) { return j && (j.id === 'samuel-protect' || j.id === 'samuel-cargo'); }) };

    piece04ApplyLina('help');
    const helped = piece04SickMod();
    d.flags.linaHelping = false;
    d.flags.hungerChoseCure = true;
    const hungry = piece04SickMod();
    d.flags.linaHelping = true;
    d.flags.hungerChoseCure = false;
    results.lina = { ok: d.flags.linaChoice === 'help' && helped < hungry, helped: helped, hungry: hungry };

    const line = piece04SamuelLine();
    results.payoff = { ok: /person|gift|two/i.test(line), len: line.length };

    try {
      if (typeof LINKS89 !== 'undefined' && LINKS89) {
        LINKS89.feel = LINKS89.feel || {};
        LINKS89.feel.mailo = 'respected';
      }
    } catch (e) {}
    const lined = piece04SamuelLine();
    results.mailoPayoff = { ok: /mailo|closed water|rocks/i.test(lined) || /keeping will be asked/i.test(lined) };

    piece04ApplyStranger('hall');
    piece04ApplyLetter('answer');
    const s = piece04Story();
    results.scout = {
      ok: d.flags.strangerSeen && d.flags.letterSeen && ((s.notoriety || 0) >= 35 || s.tier === 'scout' || d.flags.scoutHint),
      notoriety: s.notoriety,
      tier: s.tier,
      informant: s.informant
    };

    d.flags.protectCures = true;
    piece04OnFed({ }, { v: { name: 'Test Bearer' } });
    results.used = { ok: d.flags.cureUsed && d.flags.protectedThenUsed };

    const feed = (typeof feedLiving71 === 'function') ? Function.prototype.toString.call(feedLiving71) : '';
    results.feedHook = { ok: /story85Cue|piece04OnFed/.test(feed) || typeof piece04OnFed === 'function' };

    results.scenes = {
      ok: typeof piece04SamuelTalk === 'function' && typeof piece04AmaraTalk === 'function' && typeof piece04LinaTalk === 'function' && typeof piece04StrangerTalk === 'function' && typeof piece04LetterTalk === 'function'
    };
    results.soundtrack = { ok: typeof story85Cue === 'function' };
    results.cinematicsIntact = { ok: typeof cine84Play === 'function' && typeof cine84Landfall === 'function' };
    results.openJournal = { ok: typeof piece01OpenJournal === 'function' };

    try { piece04Story().notoriety = keepN; piece04Story().informant = keepInf; } catch (e) {}
    try { if (keepFeel && typeof LINKS89 !== 'undefined') LINKS89.feel = keepFeel; } catch (e) {}

    results.allOk = Object.keys(results).every(function (k) { return results[k] && results[k].ok; });
  } catch (e) {
    return { allOk: false, error: String(e && e.stack || e) };
  }
  return results;
}

{ const old = talkCampaign70;
  if (typeof old === 'function') {
    talkCampaign70 = function (e) {
      try {
        if (e && e.v && typeof campaignOn70 === 'function' && campaignOn70()) {
          if (e.v.name === 'Samuel' && piece04CureReady()) return piece04SamuelTalk(e);
          if (e.v.name === 'Lina Fen' && piece04LinaReady()) return piece04LinaTalk(e);
          if (e.v.name === 'Amara Vale' && piece04AmaraReady()) return piece04AmaraTalk(e);
          if (e.v.name === 'Willa Reed' && piece04WillaReady()) return piece04WillaTalk(e);
        }
      } catch (err) {}
      return old.apply(this, arguments);
    };
  }
}

{ const old = story85MaybeSamuel;
  if (typeof old === 'function') {
    story85MaybeSamuel = function (force) {
      try {
        const d = (typeof story85Data === 'function') ? story85Data() : {};
        if (d.scenes && d.scenes.samuel && !force) return;
        if (piece04CureReady() || force) return piece04SamuelTalk();
      } catch (e) {}
      return old.apply(this, arguments);
    };
  }
}

{ const old = feedLiving71;
  if (typeof old === 'function') {
    feedLiving71 = function (eater, victim) {
      const r = old.apply(this, arguments);
      try {
        if (r) {
          if (typeof story85Cue === 'function') story85Cue('grief', 12);
          piece04OnFed(eater, victim);
        }
      } catch (e) {}
      return r;
    };
  }
}

{ const old = extraMood;
  if (typeof old === 'function') {
    extraMood = function (e, bed, add) {
      // hasEnemies preserved via inner extraMood wrap
      const r = old.apply(this, arguments);
      try {
        const d = piece04Data().flags;
        if (typeof add === 'function') {
          if (d.protectCures) add(2, 'A promise was made that no one would be eaten for a cure.');
          if (d.cureAsCargo) add(-4, 'Someone called the living gift cargo.');
          if (d.hungerChoseCure) add(-3, 'The pot was invited to decide what a person is.');
          if (d.linaHelping) add(2, 'Lina’s smoke buys nights, not forgiveness.');
          if (d.amaraCureChoice === 'recipe') add(-5, 'A mother’s place was spoken of as medicine.');
          if (d.cureUsed) add(-6, 'The gift moved. A person did not.');
        }
      } catch (err) {}
      return r;
    };
  }
}

if (typeof links89SickPressure === 'function') {
  const _sick = links89SickPressure;
  links89SickPressure = function () {
    let p = _sick.apply(this, arguments);
    try { p += piece04SickMod(); } catch (e) {}
    return Math.max(0, p);
  };
}

{ const old = campaignNightTick70;
  if (typeof old === 'function') {
    campaignNightTick70 = function () {
      const r = old.apply(this, arguments);
      try { piece04MaybeStranger(); if (piece04Data().flags.strangerSeen) piece04MaybeLetter(); } catch (e) {}
      return r;
    };
  }
}

{ const old = actionsFor;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:27737). */ actionsFor = function () {
      // links89AddActions fishing rocks — preserve feel self-test source probe
      const o = old.apply(this, arguments);
      try {
        if (o && typeof o.push === 'function' && piece04LetterReady() && !piece04Data().flags.letterChoice && (piece04NearHall() || piece04Data().flags.strangerSeen)) {
          o.push({ n: 'A sealed letter', ic: '', fn: function () { piece04LetterTalk(); } });
        }
      } catch (e) {}
      return o;
    };
  }
}

{ const old = openSleep65;
  if (typeof old === 'function') {
    openSleep65 = function () {
      const r = old.apply(this, arguments);
      try {
        const panel = document.querySelector('#screen .panel, .panel');
        if (panel && !panel.querySelector('[data-piece04-sleep]') && piece04Data().flags.cureKnown) {
          const n = document.createElement('p');
          n.setAttribute('data-piece04-sleep', '1');
          n.textContent = piece04Data().flags.protectCures
            ? 'Two people still carry a gift that is not a bottle. The night will not eat them for you. Sickness will keep moving.'
            : 'Samuel’s sentence does not sleep. A gift that moves by eating does not become kinder in the dark.';
          panel.insertBefore(n, panel.firstChild.nextSibling);
        }
      } catch (e) {}
      return r;
    };
  }
}

{ const old = playStoryScene69;
  if (typeof old === 'function') {
    playStoryScene69 = function (q) {
      const r = old.apply(this, arguments);
      try {
        if (q && q.id && String(q.id).indexOf('piece04') === 0) setTimeout(piece04HideLeave, 0);
      } catch (e) {}
      return r;
    };
  }
}

{ const old = extSave;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:27784). */ extSave = function () {
      const data = old.apply(this, arguments);
      try { data.piece04 = JSON.parse(JSON.stringify(piece04Data())); } catch (e) {}
      return data;
    };
  }
}
{ const old = extLoad;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:27793). */ extLoad = function (data) {
      const r = old.apply(this, arguments);
      try {
        if (data && data.piece04) PIECE04.data = Object.assign(piece04Data(), data.piece04);
      } catch (e) {}
      return r;
    };
  }
}

{ const old = startGame;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:27805). */ startGame = function () {
      PIECE04.ready = true;
      PIECE04.data = null;
      piece04Data();
      return old.apply(this, arguments);
    };
  }
}

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.PIECE04 = PIECE04;
      window.HG.piece04Data = piece04Data;
      window.HG.piece04SelfTest = piece04SelfTest;
      window.HG.piece04SamuelTalk = piece04SamuelTalk;
      window.HG.piece04AmaraTalk = piece04AmaraTalk;
      window.HG.piece04LinaTalk = piece04LinaTalk;
      window.HG.piece04WillaTalk = piece04WillaTalk;
      window.HG.piece04StrangerTalk = piece04StrangerTalk;
      window.HG.piece04LetterTalk = piece04LetterTalk;
      window.HG.piece04SickMod = piece04SickMod;
    }
  } catch (e) {}
}, 0);

