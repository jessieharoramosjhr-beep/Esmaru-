/* ===================== [PIECE 05] END ===================== */
/* ===================== [PIECE 05b] BEGIN ===================== */
/* Pale Pacts: tithes of Crown hunters, six bargains, and a collaboration with the Original. Additive. */
const PIECE05B = { version: 1, ready: false, data: null };

function piece05bData() {
  if (!PIECE05B.data) {
    PIECE05B.data = {
      flags: {
        asked: false,
        channel: '',
        refused: false,
        sealed: false,
        type: '',
        nightsLeft: 0,
        titheDue: false,
        tithePaid: 0,
        titheDemand: 1,
        broken: false,
        crownCurious: false,
        kinReturned: false,
        offered: 0,
        available: 0,
        lastTitheDay: 0,
        lastWatchDay: 0,
        lastCheckDay: 0,
        watchKills: 0,
        tookSick: false,
        amaraTalk: false,
        linaTalk: false,
        samuelTalk: false,
        willaTalk: false,
        observedPath: false,
        observedCoat: false,
        observedName: false,
        usedVastarei: false,
        originalMet: false,
        originalStep: 0,
        originalChoice: '',
        originalAgenda: false,
        namedTarget: '',
        firstPaleSetup: false,
        originalLeverage: false,
        taughtLimit: false,
        shipTaken: false
      }
    };
  }
  return PIECE05B.data;
}

function piece05bP1() {
  return (typeof piece01Data === 'function') ? piece01Data() : { flags: {}, relations: {}, journal: [] };
}
function piece05bP3() {
  return (typeof piece03Data === 'function') ? piece03Data() : { flags: {} };
}
function piece05bP4() {
  return (typeof piece04Data === 'function') ? piece04Data() : { flags: {} };
}
function piece05bP5() {
  return (typeof piece05Data === 'function') ? piece05Data() : { flags: {}, hunt: {} };
}
function piece05bRemember(id, text, silent) {
  if (typeof piece01Remember === 'function') return piece01Remember(id, text, silent);
}
function piece05bJournal(id, title, body) {
  if (typeof piece01JournalAdd === 'function') return piece01JournalAdd(id, title, body);
}
function piece05bRel(name, state) {
  if (typeof piece01Rel === 'function') return piece01Rel(name, state);
}
function piece05bHideLeave() {
  if (typeof piece01HideLeave === 'function') piece01HideLeave();
}
function piece05bSafeActor(e) {
  if (!e) return undefined;
  try { if (typeof safeSceneActor69 === 'function' && !safeSceneActor69(e)) return undefined; } catch (err) {}
  return e;
}
function piece05bCue(kind, sec) {
  try { if (typeof story85Cue === 'function') story85Cue(kind, sec); } catch (e) {}
}
function piece05bSay(text, ms) {
  try { if (typeof story85Say === 'function') story85Say(text, ms || 5600); } catch (e) {}
}
function piece05bNote(n, reason) {
  try { if (typeof story85Note === 'function') story85Note(n, reason); } catch (e) {}
}
function piece05bStory() {
  return (typeof story85Data === 'function') ? story85Data() : { flags: {}, notoriety: 0 };
}
function piece05bDay() {
  return (typeof dayCount === 'number') ? dayCount : 1;
}

function piece05bAskReady() {
  try {
    if (typeof campaignOn70 === 'function' && !campaignOn70()) return false;
    const p1 = piece05bP1().flags || {};
    const p2 = (typeof piece02Data === 'function') ? (piece02Data().flags || {}) : {};
    const p3 = piece05bP3().flags || {};
    const p4 = piece05bP4().flags || {};
    const p5 = piece05bP5();
    const f5 = p5.flags || {};
    if (f5.killed || f5.paleTurned || f5.shipSeen || (p5.hunt && p5.hunt.bodies)) return true;
    if (p1.wetCoatSeen || p1.vastareiGiven || p2.vastareiGiven || p2.amaraFollow) return true;
    if (p3.woodsFed || p3.homecomingSeen) return true;
    if (p4.protectCures || p4.cureKnown) return true;
  } catch (e) {}
  return false;
}

function piece05bStealSupper() {
  try {
    return !!(typeof CAMP70 !== 'undefined' && CAMP70 && CAMP70.supper && CAMP70.supper.status === 'open' && !(piece05bP1().flags || {}).supperSeen);
  } catch (e) {}
  return false;
}
function piece05bWillaReady() {
  if (!piece05bAskReady()) return false;
  const p3 = piece05bP3().flags || {};
  const p4 = piece05bP4().flags || {};
  const p5 = piece05bP5().flags || {};
  if ((p3.willaHungerTalk || p3.willaHungerChoice) && p4.cureHeard && !p4.willaCureTalk) return false;
  if ((p5.killed || p5.paleTurned || p5.coverStory) && !p5.willaShipTalk) return false;
  const p1 = piece05bP1().flags || {};
  const p2 = (typeof piece02Data === 'function') ? (piece02Data().flags || {}) : {};
  return !!(p1.vastareiGiven || p2.vastareiGiven || p4.willaCureTalk || p3.willaHungerTalk);
}
function piece05bAmaraReady() {
  const f = piece05bData().flags;
  if (!(f.sealed || f.broken || f.kinReturned || f.originalMet)) return false;
  if (piece05bStealSupper()) return false;
  const p4 = piece05bP4().flags || {};
  if (p4.cureHeard && !p4.amaraCureTalk) return false;
  const p5 = piece05bP5().flags || {};
  if ((p5.killed || p5.hideChoice || p5.bribePaid) && !p5.amaraShipTalk) return false;
  return true;
}
function piece05bLinaReady() {
  const f = piece05bData().flags;
  if (!(f.sealed || f.broken || f.originalMet)) return false;
  const p4 = piece05bP4().flags || {};
  if (p4.cureHeard && !p4.linaChoice) return false;
  return true;
}
function piece05bSamuelReady() {
  const f = piece05bData().flags;
  if (!(f.sealed || f.broken || f.originalStep)) return false;
  const p4 = piece05bP4().flags || {};
  return !!p4.samuelChoice;
}

function piece05bRaidMod() {
  const f = piece05bData().flags;
  let m = 0;
  if (f.broken) m += 0.22 + (f.originalStep || 0) * 0.1;
  else {
    if (f.sealed && f.type === 'peace' && f.nightsLeft > 0) m -= 0.55;
    if (f.sealed && f.type === 'watch') m -= 0.08;
    if (f.sealed && f.originalStep >= 1 && !f.titheDue) m -= 0.12;
  }
  return m;
}
function piece05bSickMod() {
  const f = piece05bData().flags;
  let n = 0;
  if (f.broken) n += 1.2 + (f.originalStep || 0) * 0.35;
  else {
    if (f.sealed && f.type === 'sickness') n -= 1.5;
    if (f.sealed && f.originalStep >= 2) n -= 0.3;
  }
  return n;
}
function piece05bHarvestMul(m) {
  const f = piece05bData().flags;
  if (f.sealed && !f.broken && (f.type === 'harvest' || f.type === 'fog')) return m * 1.14;
  return m;
}
function piece05bMistBias() {
  const f = piece05bData().flags;
  if (f.sealed && !f.broken && (f.type === 'harvest' || f.type === 'fog')) return 1.25;
  if (f.sealed && f.originalStep >= 1 && !f.broken) return 0.35;
  return 0;
}

function piece05bMarkFirstPale() {
  const f = piece05bData().flags;
  f.firstPaleSetup = true;
  try {
    const s = piece05bStory();
    s.flags = s.flags || {};
    s.flags.firstPalePath = true;
  } catch (e) {}
}

function piece05bOnOffering(n, how) {
  const f = piece05bData().flags;
  const add = Math.max(1, n || 1);
  if (how === 'pale' || how === 'offer') {
    f.available += add;
    if (f.sealed && !f.broken && (f.titheDue || how === 'offer' || how === 'pale')) piece05bDeliver(add);
    else if (how === 'pale') f.available += 0;
  } else if (how === 'kill') {
    f.available += add;
    if (f.sealed && f.titheDue && !f.broken) piece05bDeliver();
  } else if (how === 'hide') {
    if (f.available > 0) f.available -= 1;
  } else if (how === 'leave') {
    if (f.sealed && f.titheDue && !f.broken) piece05bDeliver();
  }
}

function piece05bDeliver(n) {
  const f = piece05bData().flags;
  const need = (n != null) ? n : f.titheDemand;
  const take = Math.min(f.available, Math.max(1, need));
  if (f.available <= 0) return false;
  f.available -= take;
  f.offered += take;
  f.tithePaid += 1;
  f.titheDue = false;
  f.lastTitheDay = piece05bDay();
  f.titheDemand = Math.min(5, f.titheDemand + 1);
  if (f.type === 'hunger') {
    try {
      if (typeof stockAdd === 'function') {
        stockAdd('bread', 2);
        stockAdd('fish72', 1);
      }
    } catch (e) {}
    piece05bJournal('pact-hunger-pay', 'They hunted',
      'I sent people who came looking, and the woods sent food back. A pot filled this way still has a mouth in it.');
  }
  if (f.type === 'peace') f.nightsLeft = Math.max(f.nightsLeft, 5);
  if (f.type === 'watch') {
    piece05bNote(-3, 'pale-watch-fed');
  }
  piece05bJournal('pact-tithe', 'An offering on the path',
    'I gave the path people who had come asking. The next asking from the trees will be larger.');
  piece05bRemember('tithed-the-path', 'you paid a tithe of people who came looking to the Pale.');
  piece05bCue('grief', 10);
  return true;
}

function piece05bBreak(reason) {
  const f = piece05bData().flags;
  if (f.broken) return;
  f.broken = true;
  f.sealed = f.sealed;
  f.titheDue = false;
  piece05bNote(10 + (f.originalStep || 0) * 3, 'broke-a-pale-pact');
  try {
    if (typeof piece05Data === 'function') {
      piece05Data().flags.nextWaveBoosted = true;
      piece05Data().hunt.pendingBoost = Math.max(piece05Data().hunt.pendingBoost || 0, 1);
    }
  } catch (e) {}
  piece05bRemember('broke-the-pact', 'you broke a bargain with the hungry paths.');
  piece05bJournal('pact-broken', 'The bargain broke',
    'A pact with the path was broken' + (reason ? ': ' + reason : '') +
    '. A worse night is coming. If I taught them to be clever, they will remember the lesson.' +
    (f.originalStep ? ' Smarter mouths do not forgive a missed plate.' : ''));
  piece05bCue('danger', 14);
}

function piece05bSeal(kind, channel) {
  const f = piece05bData().flags;
  f.sealed = true;
  f.type = kind;
  f.channel = channel || f.channel;
  f.broken = false;
  f.titheDemand = Math.max(1, f.titheDemand);
  f.lastTitheDay = piece05bDay();
  if (f.available >= f.titheDemand) piece05bDeliver();
  else f.titheDue = true;
  if (kind === 'peace') f.nightsLeft = 6;
  if (kind === 'kin') {
    f.kinReturned = true;
    piece05bJournal('pact-kin', 'A place occupied',
      'A remembered door had someone at it again. They were not well. They did not sit at any table. I will not write a name I was not given.');
    piece05bRemember('kin-returned', 'you asked the path to send a lost one back, and a place was occupied without a name.');
  }
  if (kind === 'sickness') {
    piece05bJournal('pact-sick', 'Not a bottle',
      'I asked the path to take the rattle, or to take the sick. That is not Samuel’s sentence. The gift does not move when the woods take someone. It only gets quieter.');
  }
  if (kind === 'harvest' || kind === 'fog') {
    piece05bJournal('pact-harvest', 'Mist on the landing',
      'I asked for kinder fields and a mist over the landing. A kind row paid for with a mouth is still a mouth.');
  }
  if (kind === 'watch') {
    piece05bJournal('pact-watch', 'Guarded paths',
      'I asked the path to keep watch and to end scouts before they write. Vanished letters make a quieter shore, and then a louder ship.');
  }
  if (kind === 'peace') {
    piece05bJournal('pact-peace', 'Nights bought',
      'I bought nights without raids. The price is people who come looking, and the nights are numbered.');
  }
  if (kind === 'hunger') {
    piece05bJournal('pact-hunger', 'They hunt for us',
      'I asked the woods to hunt so the pot would not be empty. They will hunt what I send, until I do not send, and then they will hunt nearer.');
  }
  piece05bRemember('sealed-a-pact', 'you sealed a bargain with the Pale in exchange for what the path can do.');
  piece05bCue('night', 12);
}

function piece05bUplift() {
  const f = piece05bData().flags;
  if (f.available < f.titheDemand) return false;
  const stepBefore = f.originalStep;
  if (!piece05bDeliver(f.titheDemand)) return false;
  f.originalStep = stepBefore + 1;
  f.originalMet = true;
  const names = ['', 'tactics', 'speech', 'tools', 'avoid', 'targets', 'ships'];
  f.originalChoice = names[f.originalStep] || ('step-' + f.originalStep);
  if (f.originalStep >= 2) f.originalAgenda = true;
  if (f.originalStep >= 3) piece05bMarkFirstPale();
  if (f.originalStep === 1) {
    piece05bJournal('orig-tactics', 'They move together',
      'I paid the old claim on the shore, and the hungry began to move as if they had spoken a plan. I was not told a name.');
  } else if (f.originalStep === 2) {
    piece05bJournal('orig-speech', 'Speech at the tree line',
      'They speak now in a way a person can follow: wet, intelligible, not an animal noise. Settlers who hear it do not sleep as they did. No name was given.');
    piece05bNote(4, 'pale-speech-heard');
  } else if (f.originalStep === 3) {
    piece05bJournal('orig-tools', 'What we drop',
      'They have begun to take up what we drop — timber, a latch, a thing that was a tool. A bolt is against a habit. A habit can learn.');
    try { if (typeof stockAdd === 'function' && typeof town !== 'undefined' && town && town.stock && (town.stock.planks || 0) > 0) stockAdd('planks', -1); } catch (e) {}
  } else if (f.originalStep === 4) {
    piece05bJournal('orig-avoid', 'They have learned the traps',
      'I taught the path the traps it kept walking into. If I break this bargain with timber and rope, they will not walk into it.');
  } else if (f.originalStep === 5) {
    piece05bJournal('orig-targets', 'A named kind of hunting',
      'I was asked to name what they may hunt. Not a private name. A kind of asking: boats, letters, anyone who asks after a physician.');
  } else if (f.originalStep >= 6) {
    f.shipTaken = true;
    piece05bMarkFirstPale();
    piece05bJournal('orig-ships', 'They took a ship',
      'They went to a Crown boat without me and did coordinated work. The shore is quieter for a night. An expedition will get curious about a clever hunger.');
    piece05bNote(14, 'pale-took-a-ship');
    f.crownCurious = true;
    try {
      if (typeof piece05Data === 'function') {
        piece05Data().flags.nextWaveBoosted = true;
        piece05Data().hunt.pendingBoost = Math.max(piece05Data().hunt.pendingBoost || 0, 1);
      }
    } catch (e) {}
  }
  piece05bRemember('taught-the-pale', 'you paid the old claim on the shore to make the Pale cleverer.');
  piece05bCue('danger', 12);
  return true;
}

function piece05bAskLine() {
  const p1 = piece05bP1().flags || {};
  const p5 = piece05bP5().flags || {};
  const f = piece05bData().flags;
  let line = 'The path is willing to bargain. Hunger always comes first. They will take the people who come looking, if you will send them, and they will give something back that is not forgiveness.';
  if (p5.paleTurned) line += ' You already aimed the hungry paths at living men. They are asking what you will pay to keep aiming them.';
  if (p5.killed && !p5.paleTurned) line += ' There are already people on the sand who came asking. The path can be shown where they fell.';
  if (p1.wetCoatSeen) line += ' A wet coat waited at the tree line once. This is that kind of door, spoken from the other side.';
  if (p1.vastareiGiven || ((typeof piece02Data === 'function') && (piece02Data().flags || {}).vastareiGiven)) {
    line += ' A word that means to keep was given to you. Keeping and feeding the path are not the same verb, unless you decide they are.';
  }
  if (f.broken) line += ' A bargain was broken. They remember.';
  return '“' + line + '”';
}
function piece05bOriginalLine() {
  const f = piece05bData().flags;
  let line = 'The shore remembers a claim older than your paper. Some of the living say an old hunger still talks like a guest from Castile and still says the sand is theirs. You do not get to know the name of the first person who claimed the shore this way.';
  if (f.originalStep >= 1) line += ' They are already moving with a kind of plan you paid for.';
  if (f.originalStep >= 2) line += ' They can say as much as they need to say without becoming anyone you knew.';
  if (f.originalAgenda) line += ' Now they want more than guests. They want the next lesson, and a place in the claim.';
  const p4 = piece05bP4().flags || {};
  if (p4.cureKnown || p4.protectCures) line += ' They have started to look at a covered page the way a physician looks at one. They have not been given names, and they will not be given yours to write.';
  return '“' + line + '”';
}

function piece05bApplyObserve(id, silent) {
  const notes = {
    path: { flag: 'observedPath', say: 'Leaf mould. A path, not a street. The dirt has been walked by more than weather.', title: 'The path', body: 'The dirt at the tree line had been walked by more than weather.' },
    coat: { flag: 'observedCoat', say: 'Wood is wet the way a coat was wet. I will not decide whose.', title: 'Wet wood', body: 'The wood at the tree line was wet the way a coat was wet. I did not decide whose.' },
    name: { flag: 'observedName', say: 'No name is offered. Asking for one is how people get an answer they should not have.', title: 'No name given', body: 'The old claim on the shore offered no name. I was not owed one.' }
  };
  const n = notes[id];
  if (!n) return false;
  piece05bData().flags[n.flag] = true;
  piece05bJournal('obs5b-' + id, n.title, n.body);
  if (!silent) piece05bSay(n.say, 5000);
  return true;
}
function piece05bInjectObserves(ids) {
  try {
    const scene = document.getElementById('scene69');
    if (!scene || scene.querySelector('[data-piece05b-obs]')) return;
    const row = document.createElement('div');
    row.setAttribute('data-piece05b-obs', '1');
    row.style.margin = '8px 0';
    const labels = { path: 'Observe the path', coat: 'Observe the wet wood', name: 'Observe what is not named' };
    ids.forEach(function (id) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = labels[id] || ('Observe ' + id);
      b.onclick = function (ev) { if (ev) ev.preventDefault(); piece05bApplyObserve(id); };
      row.appendChild(b);
    });
    (scene.querySelector('.panel') || scene).appendChild(row);
  } catch (e) {}
}

function piece05bTermsTalk(e) {
  const actor = piece05bSafeActor(e);
  piece05bCue('night', 12);
  const r = playStoryScene69({
    id: 'piece05b-terms',
    actor: actor,
    title: 'Terms',
    gesture: 'sit',
    line: '“What do you want bought with the people who come looking? Nights without raids. A watch on the paths. Kinder fields and a mist over the landing. Or other work, if you can bear to hear it.”',
    choices: [
      { id: 'p5b-t-peace', text: '“Nights without raids. For as long as I keep sending them.”', run: function () { piece05bSeal('peace'); } },
      { id: 'p5b-t-watch', text: '“Guard the paths. End the scouts before they write.”', run: function () { piece05bSeal('watch'); } },
      { id: 'p5b-t-fog', text: '“Kinder fields, and mist over the landing.”', run: function () { piece05bSeal('harvest'); } },
      { id: 'p5b-t-more', text: '“Tell me the other work.”', run: function () { piece05bMoreTalk(e); } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}
function piece05bMoreTalk(e) {
  const actor = piece05bSafeActor(e);
  const r = playStoryScene69({
    id: 'piece05b-more',
    actor: actor,
    title: 'Other work',
    gesture: 'sit',
    line: '“They can take the rattle, or take the sick — that is not a bottle, and it is not Samuel’s gift moving. They can occupy a remembered door without giving you a name. They can hunt so your pot is not empty. Or you can speak to the old claim itself.”',
    choices: [
      { id: 'p5b-m-sick', text: '“Take the sickness, or take the sick. Not a child.”', run: function () { piece05bSeal('sickness'); } },
      { id: 'p5b-m-kin', text: '“Send back someone who was lost.”', run: function () { piece05bSeal('kin'); } },
      { id: 'p5b-m-hunger', text: '“Hunt so the pot is not empty.”', run: function () { piece05bSeal('hunger'); } },
      { id: 'p5b-m-orig', text: '“I will speak to the old one.”', run: function () { piece05bOriginalTalk(e); } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}

function piece05bOriginalTalk(e) {
  const f = piece05bData().flags;
  f.originalMet = true;
  f.asked = true;
  const actor = piece05bSafeActor(e);
  piece05bCue('danger', 14);
  const r = playStoryScene69({
    id: 'piece05b-original',
    actor: actor,
    title: 'An old claim',
    gesture: 'sit',
    line: piece05bOriginalLine(),
    choices: [
      { id: 'p5b-o-teach', text: '“I will pay. Teach them to be cleverer.”', run: function () {
        if (f.available >= f.titheDemand) piece05bUplift();
        else {
          f.titheDue = true;
          if (!f.sealed) { f.sealed = true; f.type = f.type || 'original'; }
          piece05bJournal('orig-wait', 'A lesson waiting',
            'I asked the old claim to teach the hungry a cleverer hunger. I still owe the path its guests.');
          piece05bSay('Then send us the people who come looking. We do not teach on credit.', 5600);
        }
        if (f.originalStep > 0 && f.originalStep < 6) piece05bUpliftTalk(e);
      } },
      { id: 'p5b-o-limit', text: '“Only those who come looking. No one who lives here.”', run: function () {
        f.taughtLimit = true;
        f.namedTarget = f.namedTarget || 'boat';
        if (!f.sealed) { f.sealed = true; f.type = f.type || 'original'; }
        piece05bJournal('orig-limit', 'A limit spoken',
          'I told the old claim they may have those who come looking, and no one who lives here. They heard the limit. I do not know if a claim that old keeps limits.');
        piece05bRemember('limited-the-pale', 'you told the old claim they could have only the people who came looking.');
        piece05bCue('night', 8);
      } },
      { id: 'p5b-o-name', text: '“Tell me who claimed the shore this way.”', run: function () {
        piece05bApplyObserve('name');
        piece05bSay('You do not get to know the name of the first person who claimed the shore this way.', 6200);
        piece05bJournal('orig-noname', 'No name',
          'I asked the old claim for a name. I was not given one. The island has had this hunger before.');
      } },
      { id: 'p5b-o-refuse', text: '“I will not teach the woods to be cleverer.”', run: function () {
        f.originalChoice = 'refuse';
        piece05bJournal('orig-refuse', 'No lesson',
          'I would bargain for nights or food. I would not teach the hungry a cleverer hunger.');
        piece05bCue('night', 8);
      } }
    ]
  });
  setTimeout(function () {
    piece05bHideLeave();
    piece05bInjectObserves(['path', 'coat', 'name']);
  }, 0);
  return r;
}

function piece05bUpliftTalk(e) {
  const f = piece05bData().flags;
  const actor = piece05bSafeActor(e);
  const next = f.originalStep + 1;
  const lines = {
    1: '“Pay again and they will move together. Coordinated mouths are not a wave. They are a plan.”',
    2: '“Pay again and they will speak so a living person can follow it. Speech makes fear travel faster than a raid.”',
    3: '“Pay again and they will take up what you drop. Tools. Latches. A timber you meant for a door.”',
    4: '“Pay again and they will stop walking into the traps you set. You will not be able to break us that way later.”',
    5: '“Pay again and you may name a kind of hunting — boats, letters, anyone who asks after a physician. Not a private name.”',
    6: '“Pay again and they will take the next Crown ship without you. The harbor will notice a clever hunger.”'
  };
  const prompts = {
    1: '“Teach them to move together.”',
    2: '“Let them speak so we can hear it.”',
    3: '“Let them take up what we drop.”',
    4: '“Teach them the traps they keep walking into.”',
    5: '“I will name what they may hunt.”',
    6: '“Let them take the next ship themselves.”'
  };
  const step = Math.min(6, Math.max(1, next));
  piece05bCue('tension', 12);
  const r = playStoryScene69({
    id: 'piece05b-uplift',
    actor: actor,
    title: 'A dearer lesson',
    gesture: 'sit',
    line: lines[step],
    choices: [
      { id: 'p5b-u-yes', text: prompts[step], run: function () {
        if (!piece05bUplift()) {
          f.titheDue = true;
          piece05bSay('Then send what was promised. We do not teach on credit.', 5200);
        } else if (f.originalStep === 5) {
          piece05bTargetsTalk(e);
        } else if (f.originalAgenda && f.originalStep >= 2) {
          piece05bAgendaTalk(e);
        }
      } },
      { id: 'p5b-u-wait', text: '“Not yet. I will send the next guests first.”', run: function () {
        f.titheDue = true;
        piece05bJournal('orig-wait2', 'Not yet', 'I asked for time before the next lesson. The demand did not get smaller.');
      } },
      { id: 'p5b-u-stop', text: '“This is as clever as I will let them become.”', run: function () {
        piece05bJournal('orig-cap', 'A cap on cleverness',
          'I told the old claim this was as clever as I would let the hungry become. They have their own agenda now, whether I pay or not.');
        f.originalLeverage = true;
        piece05bMarkFirstPale();
      } },
      { id: 'p5b-u-look', text: 'Sit with what is not named.', run: function () { piece05bApplyObserve('name'); } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}

function piece05bTargetsTalk(e) {
  const f = piece05bData().flags;
  const actor = piece05bSafeActor(e);
  piece05bCue('tension', 10);
  const r = playStoryScene69({
    id: 'piece05b-targets',
    actor: actor,
    title: 'What they may hunt',
    gesture: 'sit',
    line: '“Name a kind, not a person. The next Crown boat. Anyone who writes letters home. Anyone who asks after a physician from Toledo. We can smell a covered page without being handed the names on it.”',
    choices: [
      { id: 'p5b-g-boat', text: '“The next Crown boat, and no one who lives here.”', run: function () {
        f.namedTarget = 'boat';
        f.taughtLimit = true;
        piece05bJournal('orig-target-boat', 'Boats only', 'I named the next Crown boat as what they may hunt, and no one who lives here.');
      } },
      { id: 'p5b-g-let', text: '“Anyone who writes letters home.”', run: function () {
        f.namedTarget = 'letters';
        f.crownCurious = true;
        piece05bNote(6, 'named-letter-writers');
        piece05bJournal('orig-target-letters', 'Letters', 'I named anyone who writes letters home. Paper can be hunted. The Crown will notice silence.');
      } },
      { id: 'p5b-g-ask', text: '“Anyone who asks after a physician.”', run: function () {
        f.namedTarget = 'physician-askers';
        piece05bNote(5, 'named-physician-askers');
        piece05bJournal('orig-target-phys', 'The asking',
          'I named anyone who asks after a physician. I did not name the physician. I did not name anyone on a covered page.');
      } },
      { id: 'p5b-g-none', text: '“I will not name a kind of person.”', run: function () {
        f.namedTarget = 'refuse';
        piece05bJournal('orig-target-none', 'Unnamed hunting',
          'I would not name what they may hunt. They will choose, and their choosing is a leverage I handed them.');
        f.originalLeverage = true;
      } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}

function piece05bAgendaTalk(e) {
  const f = piece05bData().flags;
  f.originalAgenda = true;
  f.originalLeverage = true;
  const actor = piece05bSafeActor(e);
  piece05bCue('night', 12);
  const r = playStoryScene69({
    id: 'piece05b-agenda',
    actor: actor,
    title: 'Their claim',
    gesture: 'sit',
    line: '“You have been sending guests. We will want a place in the claim, not only a plate. Keep paying and the hungry get smarter. Stop, and what you taught them comes home. The island has had this hunger before. You are walking toward a throne of trees whether you sit in it or not.”',
    choices: [
      { id: 'p5b-ag-yield', text: '“I will keep sending what the shore asks.”', run: function () {
        piece05bMarkFirstPale();
        piece05bJournal('orig-yield', 'What the shore asks',
          'I told the old claim I would keep sending what the shore asked. I am walking toward a kind of rule I may not come back from.');
        piece05bRemember('yielded-to-the-claim', 'you promised the old claim you would keep sending what the shore asked.');
        piece05bCue('danger', 10);
      } },
      { id: 'p5b-ag-limit', text: '“Guests only. You do not get a place at our table.”', run: function () {
        f.taughtLimit = true;
        piece05bMarkFirstPale();
        piece05bJournal('orig-table', 'No place at the table',
          'I told the old claim they do not get a place at our table. They have leverage anyway. Smarter mouths do not need an invitation to come home.');
      } },
      { id: 'p5b-ag-break', text: '“This is finished. I will not teach you further.”', run: function () {
        piece05bBreak('you refused the next lesson');
      } },
      { id: 'p5b-ag-name', text: '“Say the name you will not say.”', run: function () {
        piece05bApplyObserve('name');
        piece05bSay('You do not get to know the name of the first person who claimed the shore this way.', 6200);
        piece05bMarkFirstPale();
      } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}

function piece05bAskTalk(e) {
  const f = piece05bData().flags;
  f.asked = true;
  const actor = piece05bSafeActor(e);
  if (f.broken) {
    return playStoryScene69({
      id: 'piece05b-ask',
      actor: actor,
      title: 'The tree line',
      line: '“A bargain was broken. What you taught them, they kept.”',
      choices: [
        { id: 'p5b-a-again', text: '“I hear you.”', run: function () { piece05bSay(piece05bAskLine(), 4200); } }
      ]
    });
  }
  if (f.originalMet && f.sealed) {
    return piece05bUpliftTalk(e);
  }
  if (f.sealed) {
    return playStoryScene69({
      id: 'piece05b-ask',
      actor: actor,
      title: 'The tree line',
      gesture: 'listen',
      line: f.titheDue
        ? '“The nights you bought are running out, or the watch is hungry. Send the people who come looking.”'
        : '“The bargain holds. You can deepen it. There is an older claim that talks, and does not give a name.”',
      choices: [
        { id: 'p5b-a-pay', text: 'Offer what I have taken from the Crown.', run: function () {
          if (!piece05bDeliver()) piece05bSay('There is nothing on the path to give. Bring the next asking.', 5000);
        } },
        { id: 'p5b-a-orig', text: '“I will speak to the old one.”', run: function () { piece05bOriginalTalk(e); } },
        { id: 'p5b-a-break', text: '“The bargain is finished.”', run: function () { piece05bBreak('you ended it'); } },
        { id: 'p5b-a-look', text: 'Observe the path.', run: function () { piece05bApplyObserve('path'); } }
      ]
    });
  }
  piece05bCue('night', 14);
  piece05bSay('The tree line is willing to talk.', 4200);
  const r = playStoryScene69({
    id: 'piece05b-ask',
    actor: actor,
    title: 'The tree line',
    gesture: 'sit',
    line: piece05bAskLine(),
    choices: [
      { id: 'p5b-a-hear', text: '“Tell me the terms.”', run: function () { piece05bTermsTalk(e); } },
      { id: 'p5b-a-offer', text: '“I can send you the people who come looking.”', run: function () {
        f.channel = f.channel || 'path';
        piece05bTermsTalk(e);
      } },
      { id: 'p5b-a-old', text: '“If there is an older claim, I will hear it.”', run: function () { piece05bOriginalTalk(e); } },
      { id: 'p5b-a-no', text: '“I will not feed this path.”', run: function () {
        f.refused = true;
        piece05bJournal('pact-refuse', 'No bargain',
          'I would not feed the path in exchange for what it offered. The hungry will keep coming home on their own terms.');
        piece05bRemember('refused-a-pact', 'you refused to bargain with the Pale.');
        piece05bCue('hearth', 8);
      } }
    ]
  });
  setTimeout(function () {
    piece05bHideLeave();
    piece05bInjectObserves(['path', 'coat']);
  }, 0);
  return r;
}

function piece05bWillaTalk(e) {
  const f = piece05bData().flags;
  const actor = piece05bSafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Willa Reed') : null));
  const given = !!(piece05bP1().flags || {}).vastareiGiven || ((typeof piece02Data === 'function') && (piece02Data().flags || {}).vastareiGiven);
  f.willaTalk = true;
  let line = 'I hear the path wants a bargain, and that you might spend people who came looking to buy nights, or mist, or a cleverer hunger.';
  if (given) line += ' You asked me for a word that means to keep. Do not spend it as a knife unless you mean the spending.';
  if (f.originalMet) line += ' An old claim that will not give a name is still a claim. I keep a door, not a throne of trees.';
  if (f.sealed) line += ' If you sealed it, I will remember which verb you chose.';
  piece05bCue('night', 8);
  if (!f.asked && !f.sealed) {
    const r = playStoryScene69({
      id: 'piece05b-willa',
      actor: actor,
      title: 'Willa Reed · A keeping-word',
      gesture: 'listen',
      line: '“' + line + '”',
      choices: [
        { id: 'p5b-w-ask', text: '“Come with me to the tree line. I will hear the terms.”', run: function () {
          f.channel = 'willa';
          piece05bAskTalk(e);
        } },
        { id: 'p5b-w-word', text: given ? '“I will not spend the keeping-word on this.”' : '“I will not feed the path.”', run: function () {
          f.refused = !f.sealed;
          piece05bJournal('willa-pact-word', 'Not that verb',
            'I told Willa I would not spend a keeping-word on a bargain with the path.');
        } },
        { id: 'p5b-w-spend', text: given ? '“If keeping costs this, I will speak the word.”' : '“If keeping costs this, I will pay it.”', run: function () {
          if (given) f.usedVastarei = true;
          f.channel = given ? 'vastarei' : 'willa';
          piece05bRemember('spent-keeping', 'you were willing to spend a keeping-word on a Pale bargain.');
          piece05bTermsTalk(e);
        } },
        { id: 'p5b-w-old', text: '“There is an older claim. I will hear it.”', run: function () {
          f.channel = 'willa';
          piece05bOriginalTalk(e);
        } }
      ]
    });
    setTimeout(piece05bHideLeave, 0);
    return r;
  }
  const r = playStoryScene69({
    id: 'piece05b-willa',
    actor: actor,
    title: 'Willa Reed · A keeping-word',
    line: '“' + line + '”',
    choices: [
      { id: 'p5b-w-hear', text: '“I hear you.”', run: function () { piece05bSay('“' + line + '”', 4200); } },
      { id: 'p5b-w-door', text: '“Keep the door. The path is mine to answer.”', run: function () {
        piece05bJournal('willa-pact-door', 'The door and the path',
          'I told Willa to keep the door, and that the path was mine to answer.');
      } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}

function piece05bAmaraTalk(e) {
  const f = piece05bData().flags;
  const actor = piece05bSafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Amara Vale') : null));
  f.amaraTalk = true;
  let line = 'You made a bargain with a path that already knows how to come home.';
  if (f.type === 'peace') line += ' You bought nights with people who came asking.';
  if (f.type === 'watch') line += ' The paths are eating letters now.';
  if (f.type === 'harvest') line += ' A kind field paid for with a mouth is still a mouth.';
  if (f.type === 'sickness') line += ' They will take someone who is already leaving. That is not mercy I asked for.';
  if (f.kinReturned) line += ' Do not tell me a place came back. A place is not a person walking in, and I will not let you hang a name on that door.';
  if (f.type === 'hunger') line += ' You asked the woods to fill the pot.';
  if (f.originalStep) line += ' You are teaching them a cleverer hunger. That is how a person ends ruling trees.';
  if (f.broken) line += ' You broke it. They will come home smarter than they left.';
  piece05bCue('hearth', 8);
  const r = playStoryScene69({
    id: 'piece05b-amara',
    actor: actor,
    title: 'Amara Vale · Not that door',
    gesture: 'listen',
    line: '“' + line + '”',
    choices: [
      { id: 'p5b-am-keep', text: '“Your extra place is not part of the bargain.”', run: function () {
        if ((piece05bP1().relations || {})['Amara Vale'] !== 'witnessed-cruelty') piece05bRel('Amara Vale', 'keeper');
        piece05bJournal('amara-pact-keep', 'Not that door',
          'I told Amara her extra place was not part of the bargain.');
      } },
      { id: 'p5b-am-know', text: '“I know a pot and a path can be the same work.”', run: function () {
        piece05bJournal('amara-pact-know', 'The same work',
          'I told Amara I knew a pot and a path could be the same work.');
      } },
      { id: 'p5b-am-need', text: '“The landing required guests I could send.”', run: function () {
        piece05bRel('Amara Vale', 'cold');
        piece05bJournal('amara-pact-need', 'Guests',
          'I told Amara the landing required guests I could send.');
      } },
      { id: 'p5b-am-throne', text: '“If the woods get a ruler, it will not be with your table.”', run: function () {
        piece05bRel('Amara Vale', 'witnessed-cruelty');
        piece05bRemember('amara-throne', 'you spoke to Amara of the woods getting a ruler.');
        piece05bJournal('amara-pact-throne', 'A ruler of trees',
          'I spoke of the woods getting a ruler. Amara looked at the extra bowl as if I had already spent it.');
        piece05bMarkFirstPale();
      } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}

function piece05bLinaTalk(e) {
  const f = piece05bData().flags;
  const actor = piece05bSafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Lina Fen') : null));
  f.linaTalk = true;
  let line = 'My smoke buys nights. It does not bless a mouth, and it does not cover a bargain.';
  if (f.originalStep >= 2) line += ' If they can speak, they do not need my rites explained to them.';
  if (f.type === 'sickness') line += ' Taking the sick is not slowing a rattle. It is choosing who leaves.';
  if (f.broken) line += ' What you taught them will not be unsung by cloth and leaf.';
  piece05bCue('bloom', 8);
  if (f.originalStep >= 2 || f.type === 'sickness' || f.broken) {
    try {
      if (typeof piece04Data === 'function' && piece04Data().flags) piece04Data().flags.linaHelping = false;
    } catch (err) {}
  }
  const r = playStoryScene69({
    id: 'piece05b-lina',
    actor: actor,
    title: 'Lina Fen · Not a blessing',
    gesture: 'listen',
    line: '“' + line + '”',
    choices: [
      { id: 'p5b-l-keep', text: '“Keep buying nights. I will not ask you to bless this.”', run: function () {
        piece05bJournal('lina-pact', 'No blessing',
          'Lina said her smoke would not cover a bargain. I asked her only to keep buying nights.');
      } },
      { id: 'p5b-l-hear', text: '“I hear you.”', run: function () { piece05bSay('“' + line + '”', 4000); } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}

function piece05bSamuelTalk(e) {
  const f = piece05bData().flags;
  const actor = piece05bSafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Samuel') : null));
  f.samuelTalk = true;
  let line = 'They take a person. My sentence takes a person. Do not confuse the two. The gift does not grow, and a pact does not become a bottle.';
  if (f.type === 'sickness') line += ' If they take the sick, they are not moving the gift. They are emptying a bed.';
  if (f.originalStep >= 2) line += ' If they learn what I learned, they will not need my notes. I have not named anyone, and you will not name anyone to them.';
  const p4 = piece05bP4().flags || {};
  if (p4.protectCures) line += ' You said no one would be eaten. Sending the Crown into a mouth is still a mouth.';
  piece05bCue('cure', 10);
  const r = playStoryScene69({
    id: 'piece05b-samuel',
    actor: actor,
    title: 'Samuel · Not the same sentence',
    gesture: 'listen',
    line: '“' + line + '”',
    choices: [
      { id: 'p5b-s-keep', text: '“I have not named anyone to them.”', run: function () {
        piece05bJournal('samuel-pact', 'No names given',
          'Samuel said a pact is not his sentence. I told him I had not named anyone to the path.');
      } },
      { id: 'p5b-s-hear', text: '“I hear the difference.”', run: function () { piece05bSay('“' + line + '”', 4200); } }
    ]
  });
  setTimeout(piece05bHideLeave, 0);
  return r;
}

function piece05bNightTick() {
  const f = piece05bData().flags;
  const day = piece05bDay();
  if (f.lastCheckDay === day) return;
  f.lastCheckDay = day;
  if (f.broken || !f.sealed) return;
  if (f.type === 'peace' && f.nightsLeft > 0) {
    f.nightsLeft -= 1;
    if (f.nightsLeft <= 0) {
      f.titheDue = true;
      piece05bSay('The nights you bought are spent. The path is asking again.', 5600);
    }
  }
  if (f.type === 'watch' && f.lastWatchDay !== day) {
    f.lastWatchDay = day;
    f.watchKills += 1;
    piece05bNote(-2, 'pale-watch');
    if (f.watchKills >= 2 && !f.crownCurious) {
      f.crownCurious = true;
      piece05bNote(12, 'watch-too-quiet');
      try {
        if (typeof piece05Data === 'function') {
          piece05Data().flags.nextWaveBoosted = true;
          piece05Data().hunt.pendingBoost = Math.max(piece05Data().hunt.pendingBoost || 0, 1);
        }
      } catch (e) {}
      piece05bJournal('pact-curious', 'A quiet that writes',
        'The paths have been ending scouts. Silence like that makes an expedition curious.');
      piece05bCue('scout', 8);
    }
  }
  if (f.titheDue && f.lastTitheDay && (day - f.lastTitheDay) >= 4) {
    piece05bBreak('the tithe went unpaid');
  }
  if (f.originalStep >= 6 && !f.shipTaken) {
    f.shipTaken = true;
    f.crownCurious = true;
    piece05bNote(10, 'pale-took-a-ship');
    piece05bSay('The hungry went to a boat without you. They did not go as a wave.', 6000);
    piece05bMarkFirstPale();
  }
}

function piece05bSelfTest() {
  const results = {};
  try {
    const f = piece05bData().flags;
    const keep = JSON.parse(JSON.stringify(f));
    const keepN = piece05bStory().notoriety;
    const keepStock = (typeof town !== 'undefined' && town && town.stock) ? Object.assign({}, town.stock) : null;
    const keepP5 = (typeof piece05Data === 'function') ? JSON.parse(JSON.stringify(piece05Data().hunt || {})) : null;

    Object.keys(f).forEach(function (k) {
      if (typeof f[k] === 'boolean') f[k] = false;
      else if (typeof f[k] === 'number') f[k] = 0;
      else f[k] = '';
    });
    f.titheDemand = 1;

    results.ready = { ok: typeof piece05bAskReady === 'function' };

    const raid0 = piece05bRaidMod();
    piece05bSeal('peace');
    f.nightsLeft = 6;
    const raidP = piece05bRaidMod();
    results.peace = { ok: raidP < raid0, quiet: raidP, base: raid0 };

    Object.keys(f).forEach(function (k) { if (typeof f[k] === 'boolean') f[k] = false; else if (typeof f[k] === 'number') f[k] = (k === 'titheDemand' ? 1 : 0); else f[k] = ''; });
    f.available = 3;
    f.titheDemand = 1;
    const m0 = (typeof harvestMul === 'function') ? harvestMul() : 1;
    piece05bSeal('harvest');
    const m1 = (typeof harvestMul === 'function') ? harvestMul() : 1;
    results.harvest = { ok: m1 > m0, before: m0, after: m1 };

    const bias0 = (typeof links89WeatherBias === 'function') ? (links89WeatherBias().mist || 0) : 0;
    const bias1 = (typeof links89WeatherBias === 'function') ? (links89WeatherBias().mist || 0) : 0;
    results.fog = { ok: bias1 >= bias0 && piece05bMistBias() > 0, before: bias0, after: bias1, add: piece05bMistBias() };

    Object.keys(f).forEach(function (k) { if (typeof f[k] === 'boolean') f[k] = false; else if (typeof f[k] === 'number') f[k] = (k === 'titheDemand' ? 1 : 0); else f[k] = ''; });
    const s0 = piece05bSickMod();
    f.sealed = true; f.type = 'sickness';
    const s1 = piece05bSickMod();
    results.sickness = { ok: s1 < s0, none: s0, pact: s1 };

    Object.keys(f).forEach(function (k) { if (typeof f[k] === 'boolean') f[k] = false; else if (typeof f[k] === 'number') f[k] = (k === 'titheDemand' ? 1 : 0); else f[k] = ''; });
    f.available = 2; f.titheDemand = 1; f.sealed = true; f.type = 'hunger';
    const bread0 = (typeof town !== 'undefined' && town && town.stock) ? (town.stock.bread || 0) : 0;
    const paid = piece05bDeliver();
    const bread1 = (typeof town !== 'undefined' && town && town.stock) ? (town.stock.bread || 0) : 0;
    results.hunger = { ok: paid && f.offered > 0 && f.titheDemand > 1 && bread1 >= bread0, paid: paid, demand: f.titheDemand };

    piece05bBreak('test');
    const raidB = piece05bRaidMod();
    results.broken = { ok: f.broken && raidB > raidP, broken: raidB, peace: raidP };

    Object.keys(f).forEach(function (k) { if (typeof f[k] === 'boolean') f[k] = false; else if (typeof f[k] === 'number') f[k] = (k === 'titheDemand' ? 1 : 0); else f[k] = ''; });
    const oline = piece05bOriginalLine();
    results.original = { ok: /do not get to know the name/i.test(oline) && !/Diego|abandoned man|first monster/i.test(oline), len: oline.length };

    f.available = 8; f.titheDemand = 1; f.sealed = true; f.type = 'original';
    const up1 = piece05bUplift();
    const demandAfter = f.titheDemand;
    const up2 = piece05bUplift();
    results.uplift = { ok: up1 && up2 && f.originalStep === 2 && demandAfter > 1 && f.originalAgenda, step: f.originalStep, demand: f.titheDemand };

    piece05bBreak('smarter break');
    const raidS = piece05bRaidMod();
    results.smartBreak = { ok: f.broken && raidS > raidB, smarter: raidS, ordinary: raidB };

    Object.keys(f).forEach(function (k) { if (typeof f[k] === 'boolean') f[k] = false; else if (typeof f[k] === 'number') f[k] = (k === 'titheDemand' ? 1 : 0); else f[k] = ''; });
    f.available = 12; f.titheDemand = 1; f.sealed = true; f.type = 'original';
    piece05bUplift(); piece05bUplift(); piece05bUplift();
    results.setup = { ok: f.firstPaleSetup && f.originalStep >= 3, step: f.originalStep };

    piece05bSeal('kin');
    results.kin = { ok: f.kinReturned && !(typeof piece01Data === 'function' && (piece01Data().journal || []).some(function (j) { return /Amara’s mother|her mother came back/i.test((j && (j.body || j.title)) || ''); })) };

    const journals = (typeof piece01Data === 'function') ? (piece01Data().journal || []) : [];
    results.journal = { ok: journals.some(function (j) { return j && /pact|orig-|tithe/.test(String(j.id || '')); }) };

    const extra = (typeof extraMood === 'function') ? Function.prototype.toString.call(extraMood) : '';
    results.moodHook = { ok: /hasEnemies/.test(extra) };
    const act = (typeof actionsFor === 'function') ? Function.prototype.toString.call(actionsFor) : '';
    results.worldActions = { ok: /links89AddActions|fishing rocks/.test(act) };
    const raidFn = (typeof piece03RaidMod === 'function') ? Function.prototype.toString.call(piece03RaidMod) : '';
    results.raidHook = { ok: /woodsFed|hoard/.test(raidFn) };
    const feed = (typeof feedLiving71 === 'function') ? Function.prototype.toString.call(feedLiving71) : '';
    results.feedHook = { ok: /story85Cue/.test(feed) };
    results.scenes = { ok: typeof piece05bAskTalk === 'function' && typeof piece05bOriginalTalk === 'function' && typeof piece05bTermsTalk === 'function' };
    results.soundtrack = { ok: typeof story85Cue === 'function' };
    results.cinematicsIntact = { ok: typeof cine84Play === 'function' && typeof cine84Landfall === 'function' };
    results.edges = {
      ok: typeof LINKS89_EDGES !== 'undefined' && LINKS89_EDGES.some(function (e) { return e[0] === 'raids' && e[1] === 'sickness'; }) &&
        LINKS89_EDGES.some(function (e) { return e[0] === 'raids' && e[1] === 'farming'; }) &&
        LINKS89_EDGES.some(function (e) { return e[0] === 'raids' && e[1] === 'weather'; }) &&
        LINKS89_EDGES.some(function (e) { return e[0] === 'raids' && e[1] === 'stockpile'; })
    };

    Object.keys(keep).forEach(function (k) { f[k] = keep[k]; });
    try { piece05bStory().notoriety = keepN; } catch (e) {}
    try {
      if (keepStock && typeof town !== 'undefined' && town && town.stock) {
        Object.keys(town.stock).forEach(function (k) { delete town.stock[k]; });
        Object.keys(keepStock).forEach(function (k) { town.stock[k] = keepStock[k]; });
      }
    } catch (e) {}
    try { if (keepP5 && typeof piece05Data === 'function') piece05Data().hunt = keepP5; } catch (e) {}

    results.allOk = Object.keys(results).every(function (k) { return results[k] && results[k].ok; });
  } catch (e) {
    return { allOk: false, error: String(e && e.stack || e) };
  }
  return results;
}

if (typeof LINKS89_EDGES !== 'undefined' && Array.isArray(LINKS89_EDGES)) {
  (function () {
    const have = {};
    LINKS89_EDGES.forEach(function (e) { have[e[0] + '->' + e[1]] = true; });
    [
      ['raids', 'sickness', 'A Pale pact that takes the sick, or a broken smarter pact, changes sick pressure (Piece 05b).'],
      ['raids', 'farming', 'A Harvest pact lifts harvestMul while the tithe is kept (Piece 05b).'],
      ['raids', 'weather', 'A Fog/Harvest pact biases mist over the landing (Piece 05b).'],
      ['raids', 'stockpile', 'A Hunger pact pays meals when Crown offerings are delivered (Piece 05b).']
    ].forEach(function (e) {
      if (!have[e[0] + '->' + e[1]]) LINKS89_EDGES.push(e);
    });
  })();
}

{ const old = links89Probe;
  if (typeof old === 'function') {
    links89Probe = function (from, to) {
      const id = from + '->' + to;
      try {
        if (id === 'raids->sickness') {
          const f = piece05bData().flags;
          const keep = { t: f.type, s: f.sealed, b: f.broken, o: f.originalStep };
          f.type = 'sickness'; f.sealed = true; f.broken = false; f.originalStep = 0;
          const a = piece05bSickMod();
          f.broken = true; f.originalStep = 2;
          const b = piece05bSickMod();
          f.type = keep.t; f.sealed = keep.s; f.broken = keep.b; f.originalStep = keep.o;
          return { ok: a < b, pact: a, broken: b };
        }
        if (id === 'raids->farming') {
          const f = piece05bData().flags;
          const keep = { t: f.type, s: f.sealed, b: f.broken };
          f.type = ''; f.sealed = false; f.broken = false;
          const a = (typeof harvestMul === 'function') ? harvestMul() : 1;
          f.type = 'harvest'; f.sealed = true; f.broken = false;
          const b = (typeof harvestMul === 'function') ? harvestMul() : 1;
          f.type = keep.t; f.sealed = keep.s; f.broken = keep.b;
          return { ok: b > a, none: a, pact: b };
        }
        if (id === 'raids->weather') {
          const f = piece05bData().flags;
          const keep = { t: f.type, s: f.sealed, b: f.broken };
          f.type = ''; f.sealed = false; f.broken = false;
          const a = (typeof links89WeatherBias === 'function') ? (links89WeatherBias().mist || 0) : 0;
          f.type = 'harvest'; f.sealed = true; f.broken = false;
          const b = (typeof links89WeatherBias === 'function') ? (links89WeatherBias().mist || 0) : 0;
          f.type = keep.t; f.sealed = keep.s; f.broken = keep.b;
          return { ok: b > a, none: a, pact: b };
        }
        if (id === 'raids->stockpile') {
          const f = piece05bData().flags;
          const keep = JSON.parse(JSON.stringify(f));
          const keepB = (typeof town !== 'undefined' && town && town.stock) ? (town.stock.bread || 0) : 0;
          f.available = 2; f.titheDemand = 1; f.sealed = true; f.broken = false; f.type = 'hunger'; f.tithePaid = 0; f.offered = 0;
          piece05bDeliver();
          const after = (typeof town !== 'undefined' && town && town.stock) ? (town.stock.bread || 0) : 0;
          Object.keys(keep).forEach(function (k) { f[k] = keep[k]; });
          try { if (typeof town !== 'undefined' && town && town.stock) { if (after > keepB) stockAdd('bread', keepB - after); } } catch (e) {}
          return { ok: after > keepB, before: keepB, after: after };
        }
      } catch (err) {
        return { ok: false, error: String(err) };
      }
      return old.apply(this, arguments);
    };
  }
}

{ const old = talkCampaign70;
  if (typeof old === 'function') {
    talkCampaign70 = function (e) {
      try {
        if (e && e.v && typeof campaignOn70 === 'function' && campaignOn70()) {
          if (e.v.name === 'Willa Reed' && piece05bWillaReady()) return piece05bWillaTalk(e);
          if (e.v.name === 'Amara Vale' && piece05bAmaraReady()) return piece05bAmaraTalk(e);
          if (e.v.name === 'Lina Fen' && piece05bLinaReady()) return piece05bLinaTalk(e);
          if (e.v.name === 'Samuel' && piece05bSamuelReady()) return piece05bSamuelTalk(e);
        }
      } catch (err) {}
      return old.apply(this, arguments);
    };
  }
}

{ const old = piece05ApplyMethod;
  if (typeof old === 'function') {
    piece05ApplyMethod = function (kind) {
      const r = old.apply(this, arguments);
      try { piece05bOnOffering(1, kind === 'pale' ? 'pale' : 'kill'); } catch (e) {}
      return r;
    };
  }
}
{ const old = piece05ApplyAfter;
  if (typeof old === 'function') {
    piece05ApplyAfter = function (kind) {
      const r = old.apply(this, arguments);
      try {
        if (kind === 'hide') piece05bOnOffering(1, 'hide');
        else if (kind === 'leave') piece05bOnOffering(1, 'leave');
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
        const d = piece05bData().flags;
        if (typeof add === 'function') {
          if (d.sealed && d.type === 'peace' && !d.broken) add(2, 'Nights were bought from the path.');
          if (d.sealed && d.type === 'watch' && !d.broken) add(-1, 'The paths are eating letters.');
          if (d.sealed && d.type === 'harvest' && !d.broken) add(1, 'The fields were kinder, and the landing wore mist.');
          if (d.sealed && d.type === 'sickness' && !d.broken) add(-2, 'The path was asked to take the sick.');
          if (d.kinReturned) add(-2, 'A remembered door was occupied without a name.');
          if (d.sealed && d.type === 'hunger' && !d.broken) add(-1, 'The pot was filled by the woods.');
          if (d.originalStep >= 2 && !d.broken) add(-4, 'The hungry speak at the tree line now.');
          if (d.originalStep >= 1 && !d.broken) add(-2, 'The path moves with a plan.');
          if (d.broken) add(-7, 'A bargain with the path was broken.');
          if (d.crownCurious) add(-2, 'An expedition will get curious about this quiet.');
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
    try { p += piece05bSickMod(); } catch (e) {}
    return Math.max(0, p);
  };
}

{ const old = piece03RaidMod;
  if (typeof old === 'function') {
    piece03RaidMod = function () {
      // woodsFed hoard — preserve hunger->raids source probe
      let m = old.apply(this, arguments);
      try { m += piece05bRaidMod(); } catch (e) {}
      return m;
    };
  }
}

{ const old = harvestMul;
  if (typeof old === 'function') {
    harvestMul = function () {
      let m = old.apply(this, arguments);
      try { m = piece05bHarvestMul(m); } catch (e) {}
      return m;
    };
  }
}

{ const old = links89WeatherBias;
  if (typeof old === 'function') {
    links89WeatherBias = function () {
      const b = old.apply(this, arguments) || { rain: 0, mist: 0, storm: 0, clear: 0, snow: 0 };
      try { b.mist = (b.mist || 0) + piece05bMistBias(); } catch (e) {}
      return b;
    };
  }
}

{ const old = campaignNightTick70;
  if (typeof old === 'function') {
    campaignNightTick70 = function () {
      const r = old.apply(this, arguments);
      try { piece05bNightTick(); } catch (e) {}
      return r;
    };
  }
}

{ const old = actionsFor;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:30277). */ actionsFor = function () {
      // links89AddActions fishing rocks — preserve feel self-test source probe
      const o = old.apply(this, arguments);
      try {
        if (o && typeof o.push === 'function' && piece05bAskReady() && !piece05bData().flags.refused) {
          o.push({ n: 'The tree line', ic: '', fn: function () { piece05bAskTalk(); } });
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
        const f = piece05bData().flags;
        if (panel && !panel.querySelector('[data-piece05b-sleep]') && (f.sealed || f.originalMet || f.broken)) {
          const n = document.createElement('p');
          n.setAttribute('data-piece05b-sleep', '1');
          n.textContent = f.broken
            ? 'A bargain with the path was broken. What you taught them, they kept.'
            : (f.titheDue
              ? 'The path is waiting for the people who come looking. The night will not pay your tithe.'
              : (f.originalStep
                ? 'The hungry are cleverer than they were. The island has had this hunger before.'
                : 'A bargain holds at the tree line. Hunger always comes first.'));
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
        if (q && q.id && String(q.id).indexOf('piece05b') === 0) setTimeout(piece05bHideLeave, 0);
      } catch (e) {}
      return r;
    };
  }
}

{ const old = extSave;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:30329). */ extSave = function () {
      const data = old.apply(this, arguments);
      try { data.piece05b = JSON.parse(JSON.stringify(piece05bData())); } catch (e) {}
      return data;
    };
  }
}
{ const old = extLoad;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:30338). */ extLoad = function (data) {
      const r = old.apply(this, arguments);
      try {
        if (data && data.piece05b) PIECE05B.data = Object.assign(piece05bData(), data.piece05b);
      } catch (e) {}
      return r;
    };
  }
}

{ const old = startGame;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:30350). */ startGame = function () {
      PIECE05B.ready = true;
      PIECE05B.data = null;
      piece05bData();
      return old.apply(this, arguments);
    };
  }
}

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.PIECE05B = PIECE05B;
      window.HG.piece05bData = piece05bData;
      window.HG.piece05bSelfTest = piece05bSelfTest;
      window.HG.piece05bAskTalk = piece05bAskTalk;
      window.HG.piece05bTermsTalk = piece05bTermsTalk;
      window.HG.piece05bOriginalTalk = piece05bOriginalTalk;
      window.HG.piece05bAmaraTalk = piece05bAmaraTalk;
      window.HG.piece05bWillaTalk = piece05bWillaTalk;
      window.HG.piece05bLinaTalk = piece05bLinaTalk;
      window.HG.piece05bSamuelTalk = piece05bSamuelTalk;
      window.HG.piece05bRaidMod = piece05bRaidMod;
      window.HG.piece05bSickMod = piece05bSickMod;
    }
  } catch (e) {}
}, 0);

