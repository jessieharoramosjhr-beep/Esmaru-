/* ===================== [PIECE 01] END ===================== */

/* ===================== [PIECE 02] BEGIN ===================== */
/* First Count + Willa Keep the Door. Additive. Do not touch visuals or score engines. */
const PIECE02 = { version: 1, ready: false, data: null };

function piece02Data() {
  if (!PIECE02.data) {
    PIECE02.data = {
      flags: {
        countSeen: false,
        countChoice: '',
        thirteenthKept: false,
        thirteenthExposed: false,
        fedUnnamed: false,
        countCharterOnly: false,
        observedTwelve: false,
        observedHook: false,
        observedCharterGap: false,
        observedWeatherCount: false,
        observedPantry: false,
        willaMorning: false,
        pantrySat: false,
        pantryChoice: '',
        pantryLocked: false,
        boltBuilt: false,
        boltPromised: false,
        vastareiGiven: false,
        amaraFollow: false,
        amaraChoice: '',
        amaraBroughtAgain: false,
        goldNoticed: false,
        sisterUsedCatch: false,
        bedsHonored: false,
        censusWritten: false
      },
      census: null
    };
  }
  return PIECE02.data;
}

function piece02P1() {
  return (typeof piece01Data === 'function') ? piece01Data() : { flags: {}, relations: {}, journal: [], remembers: [] };
}

function piece02Remember(id, text, silent) {
  if (typeof piece01Remember === 'function') return piece01Remember(id, text, silent);
}

function piece02Journal(id, title, body) {
  if (typeof piece01JournalAdd === 'function') return piece01JournalAdd(id, title, body);
}

function piece02Rel(name, state) {
  if (typeof piece01Rel === 'function') return piece01Rel(name, state);
}

function piece02HideLeave() {
  if (typeof piece01HideLeave === 'function') piece01HideLeave();
}

function piece02CountReady() {
  try {
    if (typeof campaignOn70 === 'function' && !campaignOn70()) return false;
    const p = piece02P1().flags || {};
    if (p.firstNightDone || p.wetCoatSeen || p.supperSeen) return true;
    if (typeof dayCount === 'number' && dayCount >= 2) return true;
    if (typeof campaignStage70 === 'function') {
      const s = campaignStage70();
      if (s === 'count' || s === 'investigation' || s === 'chronicle' || s === 'morning' || s === 'complete') return true;
    }
  } catch (e) {}
  return false;
}

function piece02WillaReady() {
  const p = piece02P1().flags || {};
  if (!p.willaMet) return false;
  return !!(p.firstNightDone || p.wetCoatSeen || p.sleptBeforeLatch || (typeof dayCount === 'number' && dayCount >= 2));
}

function piece02WeatherHide() {
  try {
    const k = (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : 'clear';
    if (k === 'storm') return 0.22;
    if (k === 'snow') return 0.18;
    if (k === 'mist' || k === 'rain') return 0.08;
  } catch (e) {}
  return 0;
}

function piece02Census() {
  const living = [];
  try {
    if (typeof villagers === 'function') {
      villagers().forEach(function (e) {
        if (!e || e.dead) return;
        living.push({
          name: e.v && e.v.name,
          native: !!(e.v && e.v.native63),
          uid: (typeof uid68 === 'function') ? uid68(e) : 0
        });
      });
    }
  } catch (e) {}
  const originals = living.filter(function (r) { return r.native; }).length;
  const others = living.length - originals;
  let beds = 0;
  try {
    if (typeof links85Crowding === 'function') beds = links85Crowding().beds || 0;
    else if (typeof town !== 'undefined' && town) beds = town.beds || town.roomBeds || 0;
  } catch (e) {}
  const hide = piece02WeatherHide();
  const present = Math.max(1, Math.round(living.length * (1 - hide))) || living.length;
  let charter = 'abandoned';
  try { if (typeof CAMP70 !== 'undefined' && CAMP70.charter) charter = CAMP70.charter; } catch (e) {}
  const trueNames = [];
  if (piece02Data().flags.vastareiGiven) trueNames.push({ clerk: 'Willa Reed', esen: 'Vastarei' });
  const snap = {
    living: living.length,
    originals: originals,
    others: others,
    beds: beds,
    present: present,
    hiddenByWeather: Math.max(0, living.length - present),
    weather: (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : 'clear',
    charter: charter,
    trueNames: trueNames,
    names: living.map(function (r) { return r.name; })
  };
  piece02Data().census = snap;
  return snap;
}

function piece02HonorHiddenBed() {
  const d = piece02Data();
  if (d.flags.bedsHonored) return false;
  d.flags.bedsHonored = true;
  try {
    if (typeof town !== 'undefined' && town) town.beds = (town.beds || 0) + 1;
  } catch (e) {}
  return true;
}

function piece02NoticeGold() {
  const d = piece02Data();
  const p = piece02P1().flags || {};
  if (!p.spentMarkedGold || d.flags.goldNoticed) return;
  d.flags.goldNoticed = true;
  try { if (typeof story85Note === 'function') story85Note(1.1, 'marked-gold'); } catch (e) {}
  piece02Remember('count-gold', 'the king’s gold was spent where a factor can read the seams.');
  piece02Journal('count-gold', 'Stained seams',
    'Kellan saw that coin with a king’s face had already left my purse. A count and a stained purse travel together.');
  try { if (typeof story85Cue === 'function') story85Cue('gold', 8); } catch (e) {}
}

function piece02InjectObserves(ids) {
  try {
    const scene = document.getElementById('scene69');
    if (!scene || scene.querySelector('[data-piece02-obs]')) return;
    const row = document.createElement('div');
    row.setAttribute('data-piece02-obs', '1');
    row.style.margin = '8px 0';
    const labels = {
      pantry: 'Observe the pantry door',
      latch2: 'Observe the latch again',
      twelve: 'Observe the twelve marks',
      hook: 'Observe the empty hook',
      gap: 'Observe the charter against the room',
      weather: 'Observe what the weather hides'
    };
    ids.forEach(function (id) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = labels[id] || ('Observe ' + id);
      b.onclick = function (ev) {
        if (ev) { ev.preventDefault(); ev.stopPropagation(); }
        piece02ApplyObserve(id, false);
      };
      row.appendChild(b);
    });
    const line = scene.querySelector('.sceneLine69');
    if (line && line.parentNode) line.parentNode.insertBefore(row, line.nextSibling);
    else scene.appendChild(row);
  } catch (e) {}
}

function piece02ApplyObserve(id, silent) {
  const d = piece02Data();
  const notes = {
    pantry: {
      flag: 'observedPantry',
      say: 'It has been opened from the inside more than once. Nobody painted this one blue.',
      title: 'The pantry door',
      body: 'The pantry has been used from the inside. I am not going to invent who stood there when I was not looking.'
    },
    latch2: {
      flag: 'observedLatch2',
      say: (piece02P1().flags || {}).latchMended
        ? 'New wood on an old habit.'
        : 'It still knows a hand I have not seen up close.',
      title: 'The latch, again',
      body: (piece02P1().flags || {}).latchMended
        ? 'The catch is new wood on an old habit. She will learn it.'
        : 'The catch still knows a hand I have not seen up close.'
    },
    twelve: {
      flag: 'observedTwelve',
      say: 'Twelve beds. They asked for thirteen bowls.',
      title: 'Twelve marks',
      body: 'Kellan’s page has twelve marks. A thirteenth was asked for and not drawn.'
    },
    hook: {
      flag: 'observedHook',
      say: 'Someone is safe only while they are not a number.',
      title: 'The empty hook',
      body: 'A hook waits for a thirteenth bowl. I did not lift the cloth.'
    },
    gap: {
      flag: 'observedCharterGap',
      say: 'The paper says none of these people exist.',
      title: 'Charter against the room',
      body: 'The stolen charter called this place abandoned. The room does not agree.'
    },
    weather: {
      flag: 'observedWeatherCount',
      say: 'The weather hid some of the living from the page. They did not stop needing bread.',
      title: 'What the weather hides',
      body: 'Storm or snow can hide a person from a tally. It does not hide their hunger.'
    }
  };
  const n = notes[id];
  if (!n) return false;
  if (n.flag) d.flags[n.flag] = true;
  piece02Journal('obs2-' + id, n.title, n.body);
  if (!silent) {
    try { if (typeof story85Say === 'function') story85Say(n.say, 5000); } catch (e) {}
    try { if (typeof toast === 'function') toast('obs87', n.say, 4800); } catch (e) {}
  }
  return true;
}

function piece02WillaMorningLine() {
  const p = piece02P1().flags || {};
  let line = 'The latch is still a suggestion. Night is not finished with us.';
  if (p.sleptBeforeLatch && !p.latchMended) {
    line = 'She came through before first light. The dye stick was on the floor. You slept, and the catch still knew her hand.';
  } else if (p.sleptBeforeLatch && p.latchMended) {
    line = 'You mended it after you slept. She had already used the old habit once. The catch is new. She will learn it.';
  } else if (p.latchMended && p.willaLightChosen && !p.sleptBeforeLatch) {
    line = 'The catch held. The light kept her at the edge. She said my working name through the wood. I did not open.';
  } else if (p.latchMended && p.willaLightRefused) {
    line = 'You fixed the latch and left the shutter dark. She stood closer than she would have in light. I heard her breathe.';
  } else if (p.latchMended) {
    line = 'The catch held long enough for her to remember my name through the wood. I did not open.';
  }
  if (p.willaChoice === 'cruel') line += ' You called this house empty. She came home anyway.';
  if (p.charterStruck) line += ' You struck that word. Remember it when someone asks you for a count.';
  return '“' + line + '”';
}

function piece02ApplyWillaMorning() {
  const d = piece02Data();
  const p = piece02P1().flags || {};
  d.flags.willaMorning = true;
  if (p.sleptBeforeLatch) {
    d.flags.sisterUsedCatch = true;
    piece02Remember('sister-catch', 'her sister used the catch you left her.');
    piece02Journal('sister-catch', 'The dye stick',
      'Willa found a dye stick on the floor. I slept before the latch was sure, and someone who knows that floor used the old habit.');
  } else if (p.latchMended) {
    piece02Remember('catch-held', 'the catch held because you put your hands to it.');
    piece02Journal('catch-held', 'The catch held',
      'Willa said the catch held. Her sister still came. Light and wood only change how.');
  } else {
    piece02Journal('latch-still', 'Still a suggestion',
      'I came back to Willa’s door. The latch is still a suggestion. Night is not finished with us.');
  }
  try {
    if (typeof story85Cue === 'function') {
      story85Cue((p.latchMended && !p.sleptBeforeLatch) ? 'morning' : 'night', p.latchMended && !p.sleptBeforeLatch ? 10 : 8);
    }
  } catch (e) {}
}

function piece02TryBolt(silentFail) {
  const d = piece02Data();
  if (d.flags.boltBuilt) return true;
  let ok = false;
  try { if (typeof spendCampaign70 === 'function') ok = !!spendCampaign70({ log: 2 }, 'bag'); } catch (e) {}
  if (!ok) {
    try { if (typeof spendCampaign70 === 'function') ok = !!spendCampaign70({ log: 2 }, 'town'); } catch (e) {}
  }
  if (!ok) {
    d.flags.boltPromised = true;
    piece02Journal('bolt-promised', 'A promised bolt',
      'I said I would put a bolt on Willa’s house. Two logs. I did not have them in my hands.');
    if (!silentFail) {
      try { if (typeof story85Say === 'function') story85Say('Two logs for a bolt. Bring them, or take them from the shared pile.', 5000); } catch (e) {}
    }
    return false;
  }
  d.flags.boltBuilt = true;
  piece02Remember('bolt-built', 'you put a bolt on Willa’s house.');
  piece02Journal('bolt-built', 'A bolt',
    'Two logs. A bolt against the habit, not against her name. The town’s night is a little quieter for it.');
  try { if (typeof story85Cue === 'function') story85Cue('repair', 10); } catch (e) {}
  try {
    if (typeof campaignEvent70 === 'function') campaignEvent70('repair', 'A bolt was added to Willa’s door with two real logs.');
  } catch (e) {}
  return true;
}

function piece02CanGiveVastarei(pantryKind) {
  const p = piece02P1().flags || {};
  const d = piece02Data();
  if (d.flags.vastareiGiven) return false;
  if (p.vastareiLocked) return false;
  if (pantryKind === 'cruel') return false;
  if (!p.charterStruck) return false;
  if (!p.latchMended) return false;
  if (!(p.satWithWilla || d.flags.pantrySat)) return false;
  return true;
}

function piece02GiveVastarei() {
  const d = piece02Data();
  if (d.flags.vastareiGiven) return;
  d.flags.vastareiGiven = true;
  piece02Rel('Willa Reed', 'keeper');
  piece02Remember('vastarei', 'Willa gave you a name that means to keep.');
  piece02Journal('vastarei', 'Vastarei',
    'She said Vastarei as if it were work, not a gift. To keep. I am not going to write it on a page a factor can pocket.');
  try {
    if (typeof regard72 === 'function') {
      const R = regard72();
      const w = (typeof campaignPerson70 === 'function') ? campaignPerson70('Willa Reed') : null;
      const id = w ? ((typeof id71 === 'function') ? id71(w) : (typeof uid68 === 'function' ? uid68(w) : 0)) : 0;
      if (R && id) {
        R.trueNames74 = R.trueNames74 || {};
        R.trueNames74[id] = 'Vastarei';
        R.learned = R.learned || {};
        R.learned.trueNames = R.learned.trueNames || [];
        if (R.learned.trueNames.indexOf(id) < 0) R.learned.trueNames.push(id);
      }
    }
  } catch (e) {}
  try { if (typeof story85Say === 'function') story85Say('Willa: Vastarei. It means to keep. I am not giving it to your paper.', 7000); } catch (e) {}
  try { if (typeof story85Cue === 'function') story85Cue('hearth', 10); } catch (e) {}
}

function piece02ExplainVastareiWithheld(pantryKind) {
  const p = piece02P1().flags || {};
  if (p.vastareiLocked || pantryKind === 'cruel') {
    try { if (typeof story85Say === 'function') story85Say('Willa: I keep that name. You called this house empty.', 6000); } catch (e) {}
    piece02Journal('name-kept', 'A name withheld', 'She kept her true name. I had called this house empty.');
  } else if (!p.latchMended) {
    try { if (typeof story85Say === 'function') story85Say('Willa: A name that means to keep waits on a door that holds.', 6000); } catch (e) {}
    piece02Journal('name-waits', 'A name waiting', 'She would not say the name that means to keep while the latch was still a suggestion.');
  }
}

function piece02ApplyPantry(kind) {
  const d = piece02Data();
  d.flags.pantryChoice = kind;
  if (kind === 'sit' || kind === 'lock' || kind === 'bolt') d.flags.pantrySat = true;
  if (kind === 'sit' || kind === 'lock' || kind === 'bolt') {
    try { piece02P1().flags.satWithWilla = true; } catch (e) {}
    piece02Rel('Willa Reed', (piece02P1().relations || {})['Willa Reed'] === 'witnessed-cruelty' ? 'witnessed-cruelty' : 'keeper');
    piece02Remember('pantry-sat', 'you sat with Willa while the pantry stayed shut.');
    piece02Journal('pantry-sat', 'The pantry vigil',
      'We sat with our backs to the pantry. She asked me not to pretend her sister was never a person. I did not open the door.');
  }
  if (kind === 'lock') {
    d.flags.pantryLocked = true;
    piece02Journal('pantry-lock', 'Locked from outside',
      'I offered to lock the pantry from the outside. I did not pretend that was kindness.');
  }
  if (kind === 'bolt') piece02TryBolt(false);
  if (kind === 'cruel') {
    try { piece02P1().flags.vastareiLocked = true; } catch (e) {}
    piece02Rel('Willa Reed', 'witnessed-cruelty');
    piece02Remember('sister-meat', 'you called her sister only hunger after she came home.');
    piece02Journal('sister-meat', 'Only hunger',
      'I said she was only hunger now, after she had already come home. Willa heard me.');
    try {
      if (typeof addFriend === 'function' && typeof campaignPerson70 === 'function') {
        const w = campaignPerson70('Willa Reed');
        if (w) addFriend(w, -6);
      }
    } catch (e) {}
  }
  if (piece02CanGiveVastarei(kind)) piece02GiveVastarei();
  else piece02ExplainVastareiWithheld(kind);
}

function piece02OfferPantry(e) {
  const actor = piece02SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Willa Reed') : null));
  try { if (typeof story85Cue === 'function') story85Cue('hearth', 14); } catch (err) {}
  const r = playStoryScene69({
    id: 'piece02-pantry',
    actor: actor || undefined,
    title: 'Willa Reed · The pantry',
    gesture: 'listen',
    line: '“She used to complain about my dye pots, and then she asked if I could make her shutters the same blue. That is a true thing. I am not asking you to open this door. I am asking you not to pretend she was never a person.”',
    choices: [
      { id: 'p02-p-sit', text: '“I’ll keep watch. The door stays shut, and I won’t call her only hunger.”', run: function () { piece02ApplyPantry('sit'); } },
      { id: 'p02-p-lock', text: '“Lock it from the outside. I won’t pretend that is kindness.”', run: function () { piece02ApplyPantry('lock'); } },
      { id: 'p02-p-bolt', text: '“A proper bolt. Two logs. Against the habit, not against her name.”', run: function () { piece02ApplyPantry('bolt'); } },
      { id: 'p02-p-cruel', text: '“She is only meat now.”', run: function () { piece02ApplyPantry('cruel'); } }
    ]
  });
  setTimeout(function () {
    piece02HideLeave();
    piece02InjectObserves(['pantry', 'latch2']);
  }, 0);
  return r;
}

function piece02WillaTalk(e) {
  const d = piece02Data();
  if (d.flags.pantrySat || d.flags.pantryChoice) {
    const line = d.flags.vastareiGiven
      ? '“You already heard the name. Keep the door. That is the work.”'
      : '“The pantry is still shut. The work has not finished because you walked away from it once.”';
    return playStoryScene69({
      id: 'piece02-willa',
      actor: e,
      title: 'Willa Reed · Keep the door',
      gesture: 'resolve',
      line: line,
      choices: [
        { id: 'p02-again-sit', text: 'Sit with her again.', run: function () { piece02OfferPantry(e); } },
        { id: 'p02-again-bolt', text: '“I’ll put a bolt on this house.”', run: function () { piece02TryBolt(false); } },
        { id: 'p02-again-count', text: '“I need to see Kellan’s count.”', run: function () { piece02KellanTalk(); } },
        { id: 'p02-again-ask', text: '“Is she still coming?”', run: function () {
          try { if (typeof story85Say === 'function') story85Say('Willa: She knows this floor. Light and wood only change how.', 5500); } catch (err) {}
        } }
      ]
    });
  }
  piece02ApplyWillaMorning();
  const r = playStoryScene69({
    id: 'piece02-willa',
    actor: e,
    title: 'Willa Reed · After the first night',
    gesture: 'resolve',
    line: piece02WillaMorningLine(),
    choices: [
      { id: 'p02-sit', text: '“I’ll sit. I won’t open the pantry.”', run: function () { piece02OfferPantry(e); } },
      { id: 'p02-ask', text: '“Tell me what she did at the door.”', run: function () {
        try { if (typeof story85Say === 'function') story85Say('Willa: She used the path she remembers. I did not open. I am asking you not to pretend she was never a person.', 6500); } catch (err) {}
      } },
      { id: 'p02-bolt', text: '“I’ll put a bolt on this house.”', run: function () { piece02TryBolt(false); } },
      { id: 'p02-cruel', text: '“She is only hunger now.”', run: function () { piece02ApplyPantry('cruel'); } }
    ]
  });
  setTimeout(function () {
    piece02HideLeave();
    piece02InjectObserves(['pantry', 'latch2']);
  }, 0);
  return r;
}

function piece02ApplyCountChoice(kind) {
  const d = piece02Data();
  const snap = piece02Census();
  d.flags.countSeen = true;
  d.flags.countChoice = kind;
  d.flags.censusWritten = true;
  piece02NoticeGold();
  const weatherBit = snap.hiddenByWeather
    ? ' Weather hid ' + snap.hiddenByWeather + ' from the page; they did not stop needing bread.'
    : '';
  const base = 'The charter speaks as if this place were ' + (snap.charter === 'amended' ? 'amended, and still stolen' : 'abandoned') +
    '. I counted ' + snap.living + ' living people and ' + snap.beds + ' beds. ' + snap.originals + ' of them are originals.' + weatherBit;

  if (kind === 'listen') {
    d.flags.thirteenthKept = true;
    d.flags.thirteenthExposed = false;
    d.flags.countCharterOnly = false;
    piece02HonorHiddenBed();
    piece02Rel('Kellan Fen', 'keeper');
    piece02Remember('kept-thirteenth', 'you kept a person off the count.');
    piece02Journal('count-listen', 'Off the paper',
      base + ' I told Kellan to keep the thirteenth off the paper and feed them without writing them down. A private bed is not the same as a hunt.');
    try { if (typeof story85Say === 'function') story85Say('Kellan: Then you understand the work. Do not congratulate yourself. Just bring bread.', 6500); } catch (e) {}
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'disagree') {
    d.flags.thirteenthExposed = true;
    d.flags.thirteenthKept = false;
    piece02Rel('Kellan Fen', 'cold');
    try { if (typeof story85Note === 'function') story85Note(2.5 + (d.flags.goldNoticed ? 1.2 : 0), 'public-count'); } catch (e) {}
    piece02Remember('wrote-thirteenth', 'you wrote a hidden person into a count anyone can spend.');
    piece02Journal('count-disagree', 'A true count',
      base + ' I said hidden people still eat and I needed a true count to last the winter. Kellan said a true count can be a kind of hunt.');
    try { if (typeof story85Say === 'function') story85Say('Kellan: A true count can be a kind of hunt. Be careful who hears you ask.', 6500); } catch (e) {}
    try { if (typeof story85Cue === 'function') story85Cue('tension', 6); } catch (e) {}
  } else if (kind === 'work') {
    d.flags.thirteenthKept = true;
    d.flags.fedUnnamed = true;
    d.flags.thirteenthExposed = false;
    d.flags.countCharterOnly = false;
    piece02HonorHiddenBed();
    piece02Rel('Kellan Fen', 'useful-hands');
    try {
      let fed = false;
      if (typeof foodInBag === 'function' && foodInBag()) fed = true;
      if (!fed && typeof eatFromStock === 'function') { eatFromStock(); fed = true; }
    } catch (e) {}
    piece02Remember('fed-unnamed', 'you fed someone you refused to number.');
    piece02Journal('count-work', 'A meal without a name',
      base + ' I brought a meal and asked no name. Kellan told me to leave it. He would not say if they said thank you.');
    try { if (typeof story85Say === 'function') story85Say('Kellan: Leave it there. I will not tell you if they said thank you.', 6000); } catch (e) {}
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'cruel') {
    d.flags.countCharterOnly = true;
    d.flags.thirteenthKept = false;
    piece02Rel('Kellan Fen', 'witnessed-cruelty');
    try { if (typeof story85Note === 'function') story85Note(d.flags.goldNoticed ? 0.4 : -0.4, 'charter-count'); } catch (e) {}
    piece02Remember('charter-winter', 'you counted a winter that did not include the people who live here.');
    piece02Journal('count-cruel', 'A clean winter',
      base + ' I said if they are not on the charter list they are not my winter. Kellan said my winter would look clean, and his room would not agree.');
    try { if (typeof story85Say === 'function') story85Say('Kellan: Then your winter will look clean, and my room will not agree with it.', 6500); } catch (e) {}
  }
}

function piece02SafeActor(e) {
  if (!e) return undefined;
  try {
    if (typeof safeSceneActor69 === 'function' && !safeSceneActor69(e)) return undefined;
  } catch (err) {}
  return e;
}

function piece02KellanTalk(e) {
  const actor = piece02SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Kellan Fen') : null));
  piece02Census();
  piece02NoticeGold();
  try { if (typeof story85Cue === 'function') story85Cue('count', 16); } catch (err) {}
  const extra = piece02Data().flags.goldNoticed
    ? ' Coin with a king’s face was spent at the landing. A count and a stained purse travel together.'
    : '';
  const r = playStoryScene69({
    id: 'piece02-kellan',
    actor: actor || undefined,
    title: 'Kellan Fen · The count',
    gesture: 'listen',
    line: '“The count and the room should agree. They do not. Twelve beds. They asked for thirteen bowls. If I tell you who the thirteenth is, they stop being safe and start being a number you can spend. A count that ends with everyone who ought to be here. And enough bread. I do not have either.”' + (extra ? ' “' + extra.trim() + '”' : ''),
    choices: [
      { id: 'p02-c-listen', text: '“Keep them off the paper. Tell me how to feed them without writing them down.”', run: function () { piece02ApplyCountChoice('listen'); } },
      { id: 'p02-c-no', text: '“Hidden people still eat. I need a true count to last the winter.”', run: function () { piece02ApplyCountChoice('disagree'); } },
      { id: 'p02-c-work', text: '“I’ll bring a meal from my bag and ask no name.”', run: function () { piece02ApplyCountChoice('work'); } },
      { id: 'p02-c-cruel', text: '“If they are not on the charter list, they are not my winter.”', run: function () { piece02ApplyCountChoice('cruel'); } }
    ]
  });
  const obs = ['twelve', 'hook', 'gap'];
  if (piece02WeatherHide() > 0) obs.push('weather');
  setTimeout(function () {
    piece02HideLeave();
    piece02InjectObserves(obs);
  }, 0);
  return r;
}

function piece02AmaraLine() {
  const p = piece02P1().flags || {};
  const d = piece02Data();
  if (d.flags.thirteenthKept && p.wetCoatSeen) {
    return '“The extra place and Kellan’s thirteenth bowl are the same work. I will not make my mother a number so your paper looks finished.”';
  }
  if (d.flags.countCharterOnly) {
    return '“You counted a winter that does not include us. I still set a place.”';
  }
  if (p.supperChoice === 'cruel') {
    return '“You said a thing at my table. I still have an extra bowl. It is not for you.”';
  }
  if (p.broughtFood) {
    return '“You brought food once. I remember useful hands. I want a table long enough that nobody has to ask whether there is room.”';
  }
  return '“I want a table long enough that nobody has to ask whether there is room. That includes someone you will not approve of.”';
}

function piece02ApplyAmara(kind) {
  const d = piece02Data();
  d.flags.amaraFollow = true;
  d.flags.amaraChoice = kind;
  if (kind === 'listen') {
    if ((piece02P1().relations || {})['Amara Vale'] !== 'witnessed-cruelty') piece02Rel('Amara Vale', 'keeper');
    piece02Journal('amara-keep', 'Keep the place',
      'I told Amara to keep the extra place. I will not write her mother into a hunt.');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 10); } catch (e) {}
  } else if (kind === 'work') {
    d.flags.amaraBroughtAgain = true;
    if ((piece02P1().relations || {})['Amara Vale'] !== 'witnessed-cruelty') piece02Rel('Amara Vale', 'useful-hands');
    try { if (typeof eatFromStock === 'function') eatFromStock(); } catch (e) {}
    piece02Remember('amara-bowl', 'you brought another bowl to Amara’s table.');
    piece02Journal('amara-bowl', 'Another bowl',
      'I took a bowl from the common pot for her table. The extra place stayed empty of me.');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 10); } catch (e) {}
  } else if (kind === 'disagree') {
    piece02Journal('amara-match', 'Match the room',
      'I said a count has to match the room or we starve the wrong people. She did not clear the extra place.');
  } else if (kind === 'cruel') {
    piece02Rel('Amara Vale', 'witnessed-cruelty');
    piece02Remember('clear-place', 'you told Amara to clear her mother’s place.');
    piece02Journal('clear-place', 'Clear the place',
      'I told her to stop setting a place for the woods. The bowl was still there when I left.');
  }
}

function piece02AmaraTalk(e) {
  const actor = piece02SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Amara Vale') : null));
  try {
    if (typeof story85Cue === 'function') {
      const cruel = (piece02P1().flags || {}).supperChoice === 'cruel';
      if (!cruel) story85Cue('hearth', 10);
    }
  } catch (err) {}
  const r = playStoryScene69({
    id: 'piece02-amara',
    actor: actor || undefined,
    title: 'Amara Vale · An extra place',
    gesture: 'listen',
    line: piece02AmaraLine(),
    choices: [
      { id: 'p02-a-listen', text: '“Keep the place. I will not write her into a hunt.”', run: function () { piece02ApplyAmara('listen'); } },
      { id: 'p02-a-work', text: '“I’ll bring another bowl from the common pot.”', run: function () { piece02ApplyAmara('work'); } },
      { id: 'p02-a-no', text: '“A count has to match the room or we starve the wrong people.”', run: function () { piece02ApplyAmara('disagree'); } },
      { id: 'p02-a-cruel', text: '“Stop setting a place for the woods.”', run: function () { piece02ApplyAmara('cruel'); } }
    ]
  });
  setTimeout(piece02HideLeave, 0);
  return r;
}

function piece02DefenseBonus() {
  let b = 0;
  try {
    const p = piece02P1().flags || {};
    if (p.latchMended || (typeof CAMP70 !== 'undefined' && CAMP70.repair && CAMP70.repair.done)) b += 0.07;
    if (typeof CAMP70 !== 'undefined' && CAMP70.homes) {
      const n = CAMP70.homes.filter(function (h) { return h && h.repaired && !h.ruined; }).length;
      b += Math.min(0.12, n * 0.03);
    }
    if (piece02Data().flags.boltBuilt) b += 0.08;
    const k = (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : '';
    if (k === 'storm') b -= 0.06;
    else if (k === 'snow') b -= 0.04;
  } catch (e) {}
  return b;
}

function piece02SelfTest() {
  const results = {};
  try {
    const d = piece02Data();
    const p = piece02P1();
    p.flags = p.flags || {};
    p.flags.willaMet = true;
    p.flags.charterStruck = true;
    p.flags.latchMended = true;
    p.flags.satWithWilla = true;
    p.flags.vastareiLocked = false;
    p.flags.wetCoatSeen = true;
    p.flags.supperSeen = true;
    p.flags.firstNightDone = true;

    const snap = piece02Census();
    results.census = { ok: !!snap && typeof snap.living === 'number' && typeof snap.beds === 'number' };

    piece02ApplyObserve('twelve', true);
    results.observe = { ok: !!d.flags.observedTwelve };

    const beds0 = (typeof town !== 'undefined' && town) ? (town.beds || 0) : 0;
    d.flags.bedsHonored = false;
    d.flags.countChoice = '';
    piece02ApplyCountChoice('cruel');
    results.countCruel = { ok: !!d.flags.countCharterOnly && d.flags.countChoice === 'cruel' };
    d.flags.bedsHonored = false;
    d.flags.countCharterOnly = false;
    d.flags.countChoice = '';
    piece02ApplyCountChoice('listen');
    const beds1 = (typeof town !== 'undefined' && town) ? (town.beds || 0) : beds0;
    results.countListen = { ok: !!d.flags.thirteenthKept && beds1 >= beds0 + 1 };

    d.flags.pantrySat = false;
    d.flags.pantryChoice = '';
    d.flags.vastareiGiven = false;
    piece02ApplyPantry('sit');
    results.pantry = { ok: !!d.flags.pantrySat };
    results.vastarei = { ok: !!d.flags.vastareiGiven };

    piece02ApplyAmara('listen');
    results.amara = { ok: !!d.flags.amaraFollow && d.flags.amaraChoice === 'listen' };

    d.flags.boltBuilt = true;
    const before = (typeof links85Defense === 'function') ? links85Defense() : 0;
    const bonus = piece02DefenseBonus();
    results.defense = { ok: bonus >= 0.07 && typeof before === 'number' };

    let bedsFix = { ok: false };
    try {
      if (typeof town !== 'undefined' && town && typeof links85Crowding === 'function') {
        const keepB = town.beds, keepR = town.roomBeds;
        town.beds = 4;
        town.roomBeds = 10;
        const c = links85Crowding();
        bedsFix = { ok: c.beds >= 10 };
        town.beds = keepB;
        town.roomBeds = keepR;
      } else bedsFix = { ok: true, note: 'no town' };
    } catch (e) { bedsFix = { ok: false, error: String(e) }; }
    results.bedsFix = bedsFix;

    let wx = { ok: false };
    try {
      const keep = (typeof WX !== 'undefined') ? WX.kind : null;
      if (typeof WX !== 'undefined') WX.kind = 'storm';
      const hid = piece02WeatherHide();
      const present = piece02Census().present;
      wx = { ok: hid > 0 && present >= 1 };
      if (typeof WX !== 'undefined' && keep !== null) WX.kind = keep;
    } catch (e) { wx = { ok: false, error: String(e) }; }
    results.weather = wx;

    results.goldHook = { ok: typeof story85Note === 'function' };
    results.soundtrack = { ok: typeof story85Cue === 'function' };
    results.cinematicsIntact = { ok: typeof cine84Play === 'function' && typeof cine84Landfall === 'function' };
    results.openJournal = { ok: typeof piece01OpenJournal === 'function' };
    results.allOk = Object.keys(results).every(function (k) { return results[k] && results[k].ok; });
  } catch (e) {
    return { allOk: false, error: String(e && e.stack || e) };
  }
  return results;
}

{ const old = talkCampaign70;
  talkCampaign70 = function (e) {
    try {
      if (e && e.v && typeof campaignOn70 === 'function' && campaignOn70()) {
        if (e.v.name === 'Willa Reed' && piece02WillaReady()) return piece02WillaTalk(e);
        if (e.v.name === 'Kellan Fen' && piece02CountReady() && !piece02Data().flags.countSeen) return piece02KellanTalk(e);
        if (e.v.name === 'Amara Vale' && (piece02P1().flags || {}).supperSeen && !piece02Data().flags.amaraFollow) {
          if (!(typeof CAMP70 !== 'undefined' && CAMP70.supper && CAMP70.supper.status === 'open' && !(piece02P1().flags || {}).supperSeen)) {
            return piece02AmaraTalk(e);
          }
        }
      }
    } catch (err) {}
    return old.apply(this, arguments);
  };
}

{ const old = openCount70;
  openCount70 = function () {
    try {
      if (typeof campaignOn70 === 'function' && campaignOn70() && piece02CountReady() && !piece02Data().flags.countSeen) {
        return piece02KellanTalk();
      }
    } catch (e) {}
    return old.apply(this, arguments);
  };
}

{ const old = links85Defense;
  links85Defense = function () {
    let n = 0;
    try { n = old.apply(this, arguments) || 0; } catch (e) {}
    try {
      n += piece02DefenseBonus();
      if (typeof links85Clamp === 'function') n = links85Clamp(n, 0, 0.92);
      else n = Math.max(0, Math.min(0.92, n));
    } catch (e) {}
    return n;
  };
}

{ const old = links85Crowding;
  links85Crowding = function () {
    const c = old.apply(this, arguments) || { pop: 0, beds: 0, ratio: 0, crowded: false };
    try {
      const room = (typeof town !== 'undefined' && town) ? (town.roomBeds || 0) : 0;
      if (room > (c.beds || 0)) c.beds = room;
      const cap = Math.max(1, c.beds || 0);
      c.ratio = c.pop > 0 ? c.pop / cap : 0;
      c.crowded = c.beds > 0 ? c.ratio > 1.05 : c.pop > 10;
    } catch (e) {}
    return c;
  };
}

{ try {
    if (typeof extraMood === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.extraMood) {
      extraMood = HH.host('extraMood', extraMood, 'extraMood#sol', true);
      HOOK102.hosted.extraMood = extraMood;
    }
    HH.on('extraMood:filter', function (r, e, bed, add) {
      try {
        const d = piece02Data();
        const native = e && e.v && e.v.native63;
        if (typeof add === 'function') {
          if (d.flags.countCharterOnly && native) add(-6, 'Left off the count as if the charter were true.');
          if (d.flags.thirteenthKept) add(2, 'Someone is housed without being written into a hunt.');
          if (d.flags.thirteenthExposed && native) add(-3, 'A hidden name was written where anyone can spend it.');
          if ((piece02P1().flags || {}).latchMended) add(1, 'A mended latch buys a quieter night.');
        }
      } catch (err) {}
      return r;
    }, {id:'sol/piece02-extraMood', owner:'sol', order:86});
  } catch (_) {} }

{ const old = buyCrewWood70;
  buyCrewWood70 = function () {
    const r = old.apply(this, arguments);
    try {
      if (r !== false && typeof story85Note === 'function') story85Note(1.1, 'marked-gold');
    } catch (e) {}
    return r;
  };
}

{ const old = kinBrain70;
  kinBrain70 = function (e, dist, dx, dz, dt) {
    let flipped = null;
    try {
      if (piece02Data().flags.boltBuilt && e && e.kinHome70 === 0 && typeof campaignHome70 === 'function') {
        const h = campaignHome70(0);
        if (h && !h.repaired) {
          flipped = h;
          h.repaired = true;
        }
      }
    } catch (err) {}
    const r = old.apply(this, arguments);
    try { if (flipped) flipped.repaired = false; } catch (err) {}
    return r;
  };
}

{ const old = openSleep65;
  openSleep65 = function () {
    const r = old.apply(this, arguments);
    try {
      const panel = document.querySelector('#screen .panel, .panel');
      if (panel && !panel.querySelector('[data-piece02-sleep]')) {
        const n = document.createElement('p');
        n.setAttribute('data-piece02-sleep', '1');
        const storm = (typeof WX !== 'undefined' && WX && (WX.kind === 'storm' || WX.kind === 'snow'));
        if (piece02Data().flags.boltBuilt) {
          n.textContent = 'A bolt is on Willa’s door. The habit will have to learn new wood.';
        } else if (storm && !((piece02P1().flags || {}).latchMended)) {
          n.textContent = 'The weather is against an unmended catch. If you sleep, the town keeps living without you.';
        } else n.textContent = '';
        if (n.textContent) panel.insertBefore(n, panel.firstChild.nextSibling);
      }
    } catch (e) {}
    return r;
  };
}

{ const old = playStoryScene69;
  playStoryScene69 = function (q) {
    const r = old.apply(this, arguments);
    try {
      if (q && q.id && String(q.id).indexOf('piece02') === 0) setTimeout(piece02HideLeave, 0);
    } catch (e) {}
    return r;
  };
}

{ 
  HH.on("extSave:filter",function(data){
    try { data.piece02 = JSON.parse(JSON.stringify(piece02Data())); } catch (e) {}
    return data;
  },{id:"extSave@v101:22917",owner:"sol",order:22917,stage:"extSave#24",direct:null});
}
{ 
  HH.on("extLoad:filter",function(r,data){
    try {
      if (data && data.piece02) PIECE02.data = Object.assign(piece02Data(), data.piece02);
    } catch (e) {}
    return r;
  },{id:"extLoad@v101:22924",owner:"sol",order:22924,stage:"extLoad#51",direct:null});
}

{ 
  startGame=HH.host("startGame",startGame,"startGame#54");
HH.on("startGame:before",function(){
    PIECE02.ready = true;
    PIECE02.data = null;
    piece02Data();
    },{id:"startGame@v101:22934",owner:"sol",order:-22934,stage:"startGame#54",direct:null});
}

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.PIECE02 = PIECE02;
      window.HG.piece02Data = piece02Data;
      window.HG.piece02SelfTest = piece02SelfTest;
      window.HG.piece02Census = piece02Census;
      window.HG.piece02WillaTalk = piece02WillaTalk;
      window.HG.piece02KellanTalk = piece02KellanTalk;
      window.HG.piece02AmaraTalk = piece02AmaraTalk;
    }
  } catch (e) {}
}, 0);

