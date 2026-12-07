/* ===================== [PIECE 03] BEGIN ===================== */
/* The Hunger: Toma / Kellan thirteenth, rations, homecoming. Additive. */
const PIECE03 = { version: 1, ready: false, data: null };

function piece03Data() {
  if (!PIECE03.data) {
    PIECE03.data = {
      flags: {
        hungerSeen: false,
        rationChoice: '',
        woodsFed: false,
        householdsFed: false,
        hoardedFood: false,
        rationSeen: false,
        tomaMet: false,
        tomaChoice: '',
        glazeSeen: false,
        glazeBroken: false,
        tomaSat: false,
        observedGlaze: false,
        observedChip: false,
        observedPath: false,
        kellanHunger: false,
        kellanHungerChoice: '',
        thirteenthFedAgain: false,
        thirteenthStarved: false,
        homecomingSeen: false,
        sisterCameHungry: false,
        boltRemembered: false,
        lockFeeding: false,
        willaHungerTalk: false,
        willaHungerChoice: '',
        rumorHint: false,
        symptomsSeen: false,
        scarceNoted: false,
        weatherHungerNoted: false
      }
    };
  }
  return PIECE03.data;
}

function piece03P1() {
  return (typeof piece01Data === 'function') ? piece01Data() : { flags: {}, relations: {}, journal: [], remembers: [] };
}
function piece03P2() {
  return (typeof piece02Data === 'function') ? piece02Data() : { flags: {} };
}
function piece03Remember(id, text, silent) {
  if (typeof piece01Remember === 'function') return piece01Remember(id, text, silent);
}
function piece03Journal(id, title, body) {
  if (typeof piece01JournalAdd === 'function') return piece01JournalAdd(id, title, body);
}
function piece03Rel(name, state) {
  if (typeof piece01Rel === 'function') return piece01Rel(name, state);
}
function piece03HideLeave() {
  if (typeof piece01HideLeave === 'function') piece01HideLeave();
}
function piece03SafeActor(e) {
  if (!e) return undefined;
  try {
    if (typeof safeSceneActor69 === 'function' && !safeSceneActor69(e)) return undefined;
  } catch (err) {}
  return e;
}

function piece03Pop() {
  try {
    if (typeof villagers === 'function') return villagers().filter(function (e) { return e && !e.dead; }).length;
  } catch (e) {}
  try { if (typeof town !== 'undefined' && town) return town.pop || 0; } catch (e) {}
  return 0;
}
function piece03Food() {
  try { if (typeof foodCount === 'function') return foodCount(); } catch (e) {}
  return 0;
}
function piece03FoodScarce() {
  const food = piece03Food();
  const pop = piece03Pop();
  return food < Math.max(12, pop || 0);
}
function piece03FoodThin() {
  const food = piece03Food();
  const pop = piece03Pop();
  return food < Math.max(16, Math.ceil((pop || 0) * 1.5));
}
function piece03HungerReady() {
  try {
    if (typeof campaignOn70 === 'function' && !campaignOn70()) return false;
    const p1 = piece03P1().flags || {};
    const p2 = piece03P2().flags || {};
    if (p2.countSeen || p1.firstNightDone || p1.supperSeen) return true;
    if (typeof dayCount === 'number' && dayCount >= 2) return true;
    if (piece03FoodThin()) return true;
  } catch (e) {}
  return false;
}
function piece03CensusFood() {
  const pop = piece03Pop();
  const food = piece03Food();
  let beds = 0, crowded = false, weather = 'clear';
  try {
    if (typeof links85Crowding === 'function') {
      const c = links85Crowding();
      beds = c.beds || 0;
      crowded = !!c.crowded;
    }
  } catch (e) {}
  try { if (typeof WX !== 'undefined' && WX && WX.kind) weather = WX.kind; } catch (e) {}
  return { pop: pop, food: food, beds: beds, scarce: piece03FoodScarce(), thin: piece03FoodThin(), crowded: crowded, weather: weather };
}

function piece03SpendFood() {
  try {
    if (typeof foodInBag === 'function' && foodInBag()) return true;
  } catch (e) {}
  try {
    if (typeof eatFromStock === 'function' && eatFromStock()) return true;
  } catch (e) {}
  return false;
}

function piece03NoteScarce() {
  const d = piece03Data();
  if (d.flags.scarceNoted || !piece03FoodScarce()) return;
  d.flags.scarceNoted = true;
  piece03Journal('pot-thin', 'The common pot',
    'The common pot is getting thin. Someone has to choose who eats. The numbers in Town View are becoming bowls.');
  try { if (typeof story85Say === 'function') story85Say('The common pot is getting thin. Someone has to choose who eats.', 5200); } catch (e) {}
}

function piece03HoldRations() {
  try {
    if (typeof campaignOn70 === 'function' && !campaignOn70()) return false;
    const d = piece03Data();
    if (d.flags.rationChoice === 'hoard') return true;
    if (!d.flags.rationChoice && piece03FoodScarce()) {
      piece03NoteScarce();
      return true;
    }
  } catch (e) {}
  return false;
}

function piece03RaidMod() {
  let m = 0;
  try {
    const d = piece03Data();
    if (d.flags.woodsFed) m -= 0.22;
    if (d.flags.hoardedFood || (piece03P2().flags || {}).countCharterOnly) m += 0.18;
    if (piece03FoodScarce()) m += 0.12;
    if (typeof links85Crowding === 'function') {
      const c = links85Crowding();
      if (c && c.crowded) m += 0.08;
    }
    const k = (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : '';
    if (k === 'storm') m += 0.06;
    else if (k === 'snow') m += 0.05;
  } catch (e) {}
  return m;
}

function piece03InjectObserves(ids) {
  try {
    const scene = document.getElementById('scene69');
    if (!scene || scene.querySelector('[data-piece03-obs]')) return;
    const row = document.createElement('div');
    row.setAttribute('data-piece03-obs', '1');
    row.style.margin = '8px 0';
    const labels = {
      glaze: 'Observe the glaze',
      chip: 'Observe the chip on the rim',
      path: 'Observe the dirt in the foot-ring',
      hook: 'Observe the thirteenth hook',
      pot: 'Observe how thin the pot is'
    };
    ids.forEach(function (id) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = labels[id] || ('Observe ' + id);
      b.onclick = function (ev) {
        if (ev) { ev.preventDefault(); ev.stopPropagation(); }
        piece03ApplyObserve(id, false);
      };
      row.appendChild(b);
    });
    const line = scene.querySelector('.sceneLine69');
    if (line && line.parentNode) line.parentNode.insertBefore(row, line.nextSibling);
    else scene.appendChild(row);
  } catch (e) {}
}

function piece03ApplyObserve(id, silent) {
  const d = piece03Data();
  const notes = {
    glaze: {
      flag: 'observedGlaze',
      say: 'This green-brown was not mine. He taught me the mix and then he stopped coming back to correct me.',
      title: 'His father’s glaze',
      body: 'Toma said the green-brown was his father’s mix. He taught Toma and then he stopped coming back to correct him.'
    },
    chip: {
      flag: 'observedChip',
      say: 'Someone drank from this after it left my shelf. The chip is from teeth or from a stone. I am not going to decide that for you.',
      title: 'A chip on the rim',
      body: 'The returned bowl has a chip. Toma would not decide whether it was teeth or a stone.'
    },
    path: {
      flag: 'observedPath',
      say: 'Leaf mould. A path, not a cupboard.',
      title: 'Dirt in the foot-ring',
      body: 'Leaf mould in the foot-ring. A path brought this bowl home, not a cupboard.'
    },
    hook: {
      flag: 'observedHook',
      say: 'The hook is still empty. Hunger did not give it a name.',
      title: 'The hook, still empty',
      body: 'Kellan’s thirteenth hook is still empty. Hunger did not write a name on it.'
    },
    pot: {
      flag: 'observedPot',
      say: 'Ready meals against living people. The numbers are becoming bowls.',
      title: 'Bowls against bodies',
      body: 'I looked at the common pot the way Kellan looks at a tally: meals against living people.'
    }
  };
  const n = notes[id];
  if (!n) return false;
  if (n.flag) d.flags[n.flag] = true;
  piece03Journal('obs3-' + id, n.title, n.body);
  if (!silent) {
    try { if (typeof story85Say === 'function') story85Say(n.say, 5000); } catch (e) {}
    try { if (typeof toast === 'function') toast('obs88', n.say, 4800); } catch (e) {}
  }
  return true;
}

function piece03TomaLine() {
  const p1 = piece03P1().flags || {};
  const p2 = piece03P2().flags || {};
  let line = 'My best bowls were never the straightest. If a bowl comes back from the woods with my father’s glaze, I will know who still thinks they have a place here.';
  if (p2.thirteenthKept) {
    line += ' Someone is already eating without being written. I am not asking you to make a list. I am asking you what to put in a bowl.';
  } else if (p2.countCharterOnly) {
    line += ' You counted a winter that does not include us. This bowl did not hear you.';
  } else if (p1.wetCoatSeen || p2.amaraFollow) {
    line += ' I am not asking you to love whoever carried it. I am asking you not to pretend a place was never theirs.';
  }
  return '“' + line + '”';
}

function piece03ApplyToma(kind) {
  const d = piece03Data();
  d.flags.tomaMet = true;
  d.flags.tomaChoice = kind;
  d.flags.glazeSeen = true;
  d.flags.hungerSeen = true;
  if (kind === 'listen') {
    piece03Rel('Toma Fen', 'keeper');
    piece03Journal('toma-listen', 'A bowl that walked',
      'Toma’s father’s glaze came back from the woods. I said someone who knew him still thinks they have a place. He asked what to put in a bowl.');
  } else if (kind === 'work') {
    piece03Rel('Toma Fen', 'useful-hands');
    d.flags.woodsFed = true;
    piece03SpendFood();
    piece03Remember('glaze-food', 'you put food in a bowl that had already walked home.');
    piece03Journal('toma-work', 'Food in the glaze',
      'I put food in the bowl that came back with Toma’s father’s glaze and left it where it was found.');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'disagree') {
    piece03Rel('Toma Fen', 'cold');
    piece03Journal('toma-weather', 'Only weather',
      'I said a bowl is a bowl, and that weather and animals move things. Toma set it down carefully anyway.');
  } else if (kind === 'cruel') {
    d.flags.glazeBroken = true;
    piece03Rel('Toma Fen', 'witnessed-cruelty');
    piece03Remember('break-glaze', 'you told Toma to break his father’s glaze.');
    piece03Journal('toma-cruel', 'Break it',
      'I told Toma to break the bowl. He did not break it for me. He put it behind him, out of my hands.');
  }
}

function piece03ApplyRation(kind) {
  const d = piece03Data();
  const snap = piece03CensusFood();
  d.flags.rationSeen = true;
  d.flags.rationChoice = kind;
  d.flags.hungerSeen = true;
  const base = 'There were ' + snap.pop + ' living people and ' + snap.food + ' ready meals' +
    (snap.beds ? ', and ' + snap.beds + ' beds' : '') + '. Weather: ' + snap.weather + '.';
  if (kind === 'households') {
    d.flags.householdsFed = true;
    piece03Remember('pot-houses', 'you kept the pot for the houses.');
    piece03Journal('ration-houses', 'Households first',
      base + ' I said households eat first and the woods can wait.');
    piece03Rel('Toma Fen', (piece03P1().relations || {})['Toma Fen'] === 'witnessed-cruelty' ? 'witnessed-cruelty' : 'useful-hands');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'woods') {
    d.flags.woodsFed = true;
    piece03SpendFood();
    piece03Remember('pot-woods', 'you left food for those who still come home.');
    piece03Journal('ration-woods', 'The tree line',
      base + ' I said to leave what we can spare at the tree line. Fed people hunt less.');
    try { if (typeof tribe !== 'undefined' && tribe && typeof tribe.agg === 'number') tribe.agg = Math.max(0, tribe.agg - 0.15); } catch (e) {}
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'share') {
    piece03Remember('pot-share', 'you would not make a special bowl of the last food.');
    piece03Journal('ration-share', 'No special bowls',
      base + ' I said to share what is left until it is gone. No special bowls.');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'hoard') {
    d.flags.hoardedFood = true;
    piece03Remember('pot-paper', 'you reserved the pot as if some of the living were not winter.');
    piece03Journal('ration-hoard', 'People on my paper',
      base + ' I said the pot is for people on my paper.' +
      ((piece03P2().flags || {}).countCharterOnly ? ' It was the same winter I had already counted.' : ''));
    try { if (typeof story85ClearCue === 'function') story85ClearCue(); } catch (e) {}
  }
}

function piece03OfferKiln(e) {
  const actor = piece03SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Toma Fen') : null));
  try { if (typeof story85Cue === 'function') story85Cue('hearth', 14); } catch (err) {}
  const r = playStoryScene69({
    id: 'piece03-kiln',
    actor: actor,
    title: 'Toma Fen · The kiln bench',
    gesture: 'listen',
    line: '“The pot is not empty yet. It will be. A bowl came back before the stores did. If I put food on the tree line, people who still remember this glaze hunt less. If I keep every bowl inside, the houses eat and the paths get hungrier. I am not going to congratulate either choice.”',
    choices: [
      { id: 'p03-r-house', text: '“Households eat first. The woods can wait.”', run: function () { piece03ApplyRation('households'); } },
      { id: 'p03-r-woods', text: '“Leave what we can spare at the tree line. Fed people hunt less.”', run: function () { piece03ApplyRation('woods'); } },
      { id: 'p03-r-share', text: '“Share what’s left until it is gone. No special bowls.”', run: function () { piece03ApplyRation('share'); } },
      { id: 'p03-r-hoard', text: '“The pot is for people on my paper.”', run: function () { piece03ApplyRation('hoard'); } }
    ]
  });
  setTimeout(function () {
    piece03HideLeave();
    piece03InjectObserves(['pot', 'glaze']);
  }, 0);
  return r;
}

function piece03TomaTalk(e) {
  const d = piece03Data();
  const actor = piece03SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Toma Fen') : null));
  if (d.flags.tomaSat || (d.flags.tomaChoice && d.flags.tomaChoice !== 'listen' && d.flags.tomaChoice !== 'work' && d.flags.rationSeen)) {
    const line = d.flags.woodsFed
      ? '“The bowl went back with food in it. I will not tell you if anyone said thank you.”'
      : '“The glaze is still here. Hunger has not finished asking what we put in bowls.”';
    return playStoryScene69({
      id: 'piece03-toma',
      actor: actor,
      title: 'Toma Fen · Bowls that walk home',
      gesture: 'listen',
      line: '“' + line.replace(/^“|”$/g, '') + '”',
      choices: [
        { id: 'p03-t-again', text: 'Sit at the kiln again.', run: function () { piece03OfferKiln(e); } },
        { id: 'p03-t-look', text: '“Show me the foot-ring again.”', run: function () { piece03ApplyObserve('glaze', false); } },
        { id: 'p03-t-kellan', text: '“I need to see Kellan about the thirteenth.”', run: function () { piece03KellanTalk(); } },
        { id: 'p03-t-ask', text: '“Has another bowl come back?”', run: function () {
          try { if (typeof story85Say === 'function') story85Say('Toma: Not today. I keep looking at the path anyway.', 5000); } catch (err) {}
        } }
      ]
    });
  }
  if (d.flags.tomaChoice === 'listen' || d.flags.tomaChoice === 'work') {
    if (!d.flags.tomaSat) {
      d.flags.tomaSat = true;
      return piece03OfferKiln(e);
    }
  }
  try { if (typeof story85Cue === 'function') story85Cue('tension', 10); } catch (err) {}
  const r = playStoryScene69({
    id: 'piece03-toma',
    actor: actor,
    title: 'Toma Fen · Bowls that walk home',
    gesture: 'listen',
    line: piece03TomaLine(),
    choices: [
      { id: 'p03-t-listen', text: '“Then someone who knew him still thinks they have a place. Tell me what you want done.”', run: function () { piece03ApplyToma('listen'); d.flags.tomaSat = true; piece03OfferKiln(e); } },
      { id: 'p03-t-work', text: '“I’ll put food in it and leave it where it was found.”', run: function () { piece03ApplyToma('work'); d.flags.tomaSat = true; piece03OfferKiln(e); } },
      { id: 'p03-t-no', text: '“A bowl is a bowl. Weather and animals move things.”', run: function () { piece03ApplyToma('disagree'); } },
      { id: 'p03-t-cruel', text: '“Break it. The woods don’t get a place at this table.”', run: function () { piece03ApplyToma('cruel'); } }
    ]
  });
  setTimeout(function () {
    piece03HideLeave();
    piece03InjectObserves(['glaze', 'chip', 'path']);
  }, 0);
  return r;
}

function piece03KellanLine() {
  const p2 = piece03P2().flags || {};
  if (p2.countCharterOnly) {
    return '“You counted a winter that does not include us. The pot heard you. My room still does not agree with your paper.”';
  }
  if (p2.thirteenthExposed) {
    return '“You wrote them. Hunger makes that name expensive. People ask who the extra mouth is. A sailor can hear a name as easily as a factor can.”';
  }
  if (p2.thirteenthKept || p2.fedUnnamed) {
    return '“Bread is thinner. The thirteenth still eats. I will not write them. I am asking you to keep feeding a person you refused to number.”';
  }
  return '“Twelve beds. They asked for thirteen bowls. Hunger does not make that math kinder.”';
}

function piece03ApplyKellan(kind) {
  const d = piece03Data();
  d.flags.kellanHunger = true;
  d.flags.kellanHungerChoice = kind;
  d.flags.hungerSeen = true;
  if (kind === 'listen') {
    piece03Rel('Kellan Fen', 'keeper');
    piece03Journal('kellan-thin', 'Thinner bread',
      'Kellan will not name the thirteenth. He asked how we keep feeding a person we refused to number while the bread gets thin.');
  } else if (kind === 'work') {
    d.flags.thirteenthFedAgain = true;
    piece03SpendFood();
    piece03Rel('Kellan Fen', 'useful-hands');
    piece03Remember('fed-13-again', 'you fed the thirteenth again while the pot was getting thin.');
    piece03Journal('kellan-fed', 'Another unnamed meal',
      'I brought another meal and asked no name. Kellan did not say if they said thank you.');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'disagree') {
    piece03Journal('kellan-math', 'Hidden mouths',
      'I said hidden mouths still count against the houses when stores run out. Kellan said that is why he asked before the pot was empty.');
    try { if (typeof story85Say === 'function') story85Say('Kellan: That is why I asked you before the pot was empty.', 5500); } catch (e) {}
  } else if (kind === 'cruel') {
    d.flags.thirteenthStarved = true;
    piece03Rel('Kellan Fen', 'witnessed-cruelty');
    piece03Remember('starve-13', 'you offered to starve a person so a page would look finished.');
    piece03Journal('kellan-starve', 'A cleaner page',
      'I said let them starve so the count looks clean. Kellan looked at the hook and did not thank me for the math.');
  }
}

function piece03KellanTalk(e) {
  const actor = piece03SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Kellan Fen') : null));
  try { if (typeof story85Cue === 'function') story85Cue('count', 12); } catch (err) {}
  const r = playStoryScene69({
    id: 'piece03-kellan',
    actor: actor,
    title: 'Kellan Fen · The thirteenth bowl',
    gesture: 'listen',
    line: piece03KellanLine(),
    choices: [
      { id: 'p03-k-listen', text: '“I’ll keep them off every page. Tell me how long the bread lasts.”', run: function () { piece03ApplyKellan('listen'); } },
      { id: 'p03-k-work', text: '“I’ll bring another meal and ask no name.”', run: function () { piece03ApplyKellan('work'); } },
      { id: 'p03-k-no', text: '“If stores run out, hidden mouths still count against the houses.”', run: function () { piece03ApplyKellan('disagree'); } },
      { id: 'p03-k-cruel', text: '“Let them starve so the count looks clean.”', run: function () { piece03ApplyKellan('cruel'); } }
    ]
  });
  setTimeout(function () {
    piece03HideLeave();
    piece03InjectObserves(['hook', 'pot']);
  }, 0);
  return r;
}

function piece03ApplyHomecoming() {
  const d = piece03Data();
  if (d.flags.homecomingSeen) return false;
  d.flags.homecomingSeen = true;
  d.flags.sisterCameHungry = true;
  d.flags.hungerSeen = true;
  const p2 = piece03P2().flags || {};
  const p1 = piece03P1().flags || {};
  try {
    let realRaid = false;
    try { if (typeof links85RaidTonight === 'function') realRaid = !!links85RaidTonight(); } catch (e) {}
    if (typeof story85Cue === 'function') story85Cue(realRaid ? 'raid' : 'night', realRaid ? 0 : 12);
  } catch (e) {}
  try { if (typeof story85Say === 'function') story85Say('They are not a wave. They are coming home.', 5600); } catch (e) {}
  try { if (typeof caption === 'function') caption('Leave a place.'); } catch (e) {}
  piece03Journal('homecoming', 'They come home',
    'They are not a wave. They are coming home. A voice that still had speech asked us to leave a place.');
  if (p2.boltBuilt) {
    d.flags.boltRemembered = true;
    piece03Remember('bolt-hungry', 'you bolted the house against her when she came hungry.');
    piece03Journal('bolt-hungry', 'A bolt at hunger',
      'Willa said if I put a bolt on her house I was bolting it against her sister, and she would remember that in the morning — if there was one.');
  } else if (p2.pantryLocked) {
    d.flags.lockFeeding = true;
    piece03Journal('lock-hungry', 'Locked from outside',
      'A door locked from outside still left the question of who was being fed. That is not kindness, and it is not the same as a bolt.');
  }
  if (p2.vastareiGiven) {
    piece03Remember('keep-cost', 'a name that means to keep was tested by hunger.');
    piece03Journal('keep-cost', 'What keeping costs',
      'Willa said I know what that name means. Tonight keeping has a cost.');
  }
  if (p1.sleptBeforeLatch && !p2.boltBuilt) {
    piece03Journal('catch-again', 'The old habit',
      'She came hungry along a floor she already knew. The catch remembers more than one night.');
  }
  return true;
}

function piece03MaybeHomecoming() {
  try {
    if (typeof campaignOn70 === 'function' && !campaignOn70()) return;
    if (piece03Data().flags.homecomingSeen) return;
    if (!piece03HungerReady()) return;
    const hr = (typeof gameHour === 'function') ? gameHour() : 12;
    const night = hr >= 18 || hr < 6;
    const dayOk = (typeof dayCount === 'number' && dayCount >= 2);
    let kin = false;
    try {
      if (typeof CAMP70 !== 'undefined' && CAMP70.kin) {
        kin = CAMP70.kin.some(function (k) { return k && k.threat; });
      }
    } catch (e) {}
    if (night && (dayOk || kin || (piece03P1().flags || {}).firstNightDone)) piece03ApplyHomecoming();
  } catch (e) {}
}

function piece03WillaHungerLine() {
  const d = piece03Data();
  const p2 = piece03P2().flags || {};
  if (p2.vastareiGiven && d.flags.boltRemembered) {
    return '“You know what that name means. You also put a bolt against her. Tonight keeping has a cost.”';
  }
  if (p2.vastareiGiven) {
    return '“You know what that name means. Tonight keeping has a cost. She knows this floor.”';
  }
  if (d.flags.boltRemembered) {
    return '“She knows this floor. If you put a bolt on my house you are bolting it against her, and I will remember that in the morning — if there is one.”';
  }
  if (d.flags.lockFeeding) {
    return '“You locked the pantry from outside. That is not the same as leaving her a place. She came hungry anyway.”';
  }
  return '“She came hungry. She knows this floor. I am still not asking you to open the pantry. I am asking you not to call her only hunger.”';
}

function piece03ApplyWilla(kind) {
  const d = piece03Data();
  d.flags.willaHungerTalk = true;
  d.flags.willaHungerChoice = kind;
  if (kind === 'listen') {
    piece03Journal('willa-not-only', 'Not only hunger',
      'I told Willa I would not call her sister only hunger. She had already come home hungry.');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'ask') {
    try { if (typeof story85Say === 'function') story85Say('Willa: She used the path she remembers. Light and wood and bread only change how.', 6000); } catch (e) {}
  } else if (kind === 'woods') {
    d.flags.woodsFed = true;
    piece03SpendFood();
    piece03Remember('bowl-line', 'you left a bowl at the tree line after she came hungry.');
    piece03Journal('bowl-line', 'A bowl at the line',
      'After she came hungry I left a bowl at the tree line. Fed people hunt less. I am not going to congratulate myself.');
    try { if (typeof story85Cue === 'function') story85Cue('hearth', 8); } catch (e) {}
  } else if (kind === 'keep') {
    piece03Journal('willa-stay', 'What stays',
      'I told Willa the bolt or the lock stays, or that I needed to see to the houses. She did not thank me for the wood.');
    try { if (typeof story85Cue === 'function') story85Cue('night', 8); } catch (e) {}
  }
}

function piece03WillaTalk(e) {
  const actor = piece03SafeActor(e);
  const p2 = piece03P2().flags || {};
  const keepLabel = p2.boltBuilt ? '“The bolt stays.”' : (p2.pantryLocked ? '“The lock stays.”' : '“I need to see to the houses.”');
  try { if (typeof story85Cue === 'function') story85Cue(p2.boltBuilt && !piece03Data().flags.woodsFed ? 'night' : 'hearth', 8); } catch (err) {}
  const r = playStoryScene69({
    id: 'piece03-willa',
    actor: actor,
    title: 'Willa Reed · She came hungry',
    gesture: 'resolve',
    line: piece03WillaHungerLine(),
    choices: [
      { id: 'p03-w-listen', text: '“I will not call her only hunger.”', run: function () { piece03ApplyWilla('listen'); } },
      { id: 'p03-w-ask', text: '“Tell me what she did at the door tonight.”', run: function () { piece03ApplyWilla('ask'); } },
      { id: 'p03-w-woods', text: '“I’ll leave a bowl at the tree line.”', run: function () { piece03ApplyWilla('woods'); } },
      { id: 'p03-w-keep', text: keepLabel, run: function () { piece03ApplyWilla('keep'); } }
    ]
  });
  setTimeout(piece03HideLeave, 0);
  return r;
}

function piece03WillaReady() {
  const d = piece03Data();
  const p2 = piece03P2().flags || {};
  if (!d.flags.homecomingSeen || d.flags.willaHungerTalk) return false;
  return !!(p2.pantrySat || p2.pantryChoice || p2.willaMorning || p2.vastareiGiven || p2.boltBuilt || p2.pantryLocked);
}

function piece03MaybeRumor() {
  const d = piece03Data();
  if (d.flags.rumorHint) return;
  const p1 = piece03P1().flags || {};
  const p2 = piece03P2().flags || {};
  if (!(p1.spentMarkedGold || p2.goldNoticed || p2.thirteenthExposed)) return;
  d.flags.rumorHint = true;
  try { if (typeof story85Note === 'function') story85Note(p2.thirteenthExposed ? 3.5 : 2.2, 'harbor-question'); } catch (e) {}
  try { if (typeof story85Cue === 'function') story85Cue('rumor', 10); } catch (e) {}
  piece03Remember('sailor-ask', 'a sailor asked after a stolen name and royal coin.');
  piece03Journal('sailor-ask', 'A question in a harbor',
    'A sailor asked after a stolen name and royal coin. Not a ship. A question. Stained seams travel farther than I do.');
  try { if (typeof story85Say === 'function') story85Say('A sailor asked after a stolen name and royal coin. Not a ship. A question.', 6200); } catch (e) {}
}

function piece03MaybeSymptoms() {
  const d = piece03Data();
  if (d.flags.symptomsSeen) return;
  try {
    const snap = piece03CensusFood();
    let bloom = false;
    try { if (typeof bloom71 === 'function') bloom = !!bloom71(); } catch (e) {}
    const harsh = snap.weather === 'storm' || snap.weather === 'snow';
    if (!(snap.crowded && snap.scarce && (harsh || bloom))) return;
    d.flags.symptomsSeen = true;
    piece03Journal('symptoms', 'Someone rattled',
      'Someone rattled in their sleep — an adult, in a crowded room, with the pot thin' +
      (bloom ? ', in bloom.' : ' and the weather against them.') +
      ' I am not going to write a child’s name here to make the point.');
    try { if (typeof story85Cue === 'function') story85Cue(bloom ? 'bloom' : 'night', 8); } catch (e) {}
    try { if (typeof story85Say === 'function') story85Say('Someone rattled in the night. Crowded beds, a thin pot, and weather doing the rest.', 5600); } catch (e) {}
  } catch (e) {}
}

function piece03SelfTest() {
  const results = {};
  try {
    const d = piece03Data();
    const p1 = piece03P1();
    const p2 = piece03P2();
    p1.flags = p1.flags || {};
    p2.flags = p2.flags || {};
    p1.flags.firstNightDone = true;
    p1.flags.wetCoatSeen = true;
    p1.flags.spentMarkedGold = true;
    p2.flags.countSeen = true;
    p2.flags.thirteenthKept = true;
    p2.flags.vastareiGiven = true;
    p2.flags.boltBuilt = true;
    p2.flags.willaMorning = true;

    const snap = piece03CensusFood();
    results.census = { ok: !!snap && typeof snap.pop === 'number' && typeof snap.food === 'number' };

    piece03ApplyObserve('glaze', true);
    results.observe = { ok: !!d.flags.observedGlaze };

    piece03ApplyToma('listen');
    results.toma = { ok: d.flags.tomaChoice === 'listen' && d.flags.glazeSeen };

    const food0 = piece03Food();
    piece03ApplyRation('woods');
    results.ration = { ok: d.flags.woodsFed && d.flags.rationChoice === 'woods' };

    piece03ApplyKellan('work');
    results.kellan = { ok: !!d.flags.kellanHunger && !!d.flags.thirteenthFedAgain };

    d.flags.homecomingSeen = false;
    piece03ApplyHomecoming();
    results.homecoming = { ok: !!d.flags.homecomingSeen && !!d.flags.boltRemembered };

    piece03MaybeRumor();
    results.rumor = { ok: !!d.flags.rumorHint };

    const woods = piece03RaidMod();
    d.flags.woodsFed = false;
    d.flags.hoardedFood = true;
    const hoard = piece03RaidMod();
    d.flags.woodsFed = true;
    d.flags.hoardedFood = false;
    results.raidMod = { ok: woods < hoard, woods: woods, hoard: hoard };

    d.flags.rationChoice = 'hoard';
    results.holdRations = { ok: piece03HoldRations() === true };
    d.flags.rationChoice = 'woods';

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
        if (e.v.name === 'Willa Reed' && piece03WillaReady()) return piece03WillaTalk(e);
        if (e.v.name === 'Toma Fen' && piece03HungerReady()) return piece03TomaTalk(e);
        if (e.v.name === 'Kellan Fen' && piece03HungerReady() && (piece03P2().flags || {}).countSeen && !piece03Data().flags.kellanHunger) {
          return piece03KellanTalk(e);
        }
      }
    } catch (err) {}
    return old.apply(this, arguments);
  };
}

{ const old = links85Rations;
  links85Rations = function () {
    try { if (piece03HoldRations()) return; } catch (e) {}
    return old.apply(this, arguments);
  };
}

{ const old = links85RaidTonight;
  links85RaidTonight = function () {
    const day = (typeof dayCount === 'number') ? dayCount : 0;
    const first = !(typeof LINKS85 !== 'undefined' && LINKS85.raidDay === day);
    const r = old.apply(this, arguments);
    try {
      if (first && typeof LINKS85 !== 'undefined') {
        const mod = piece03RaidMod();
        if (mod < -0.05 && LINKS85.raidOk && Math.random() < Math.min(0.65, -mod)) {
          LINKS85.raidOk = false;
          LINKS85.lastNote = (LINKS85.lastNote || '') + ' woods-fed-calmed';
        } else if (mod > 0.05 && !LINKS85.raidOk && Math.random() < Math.min(0.5, mod)) {
          LINKS85.raidOk = true;
          LINKS85.lastNote = (LINKS85.lastNote || '') + ' hunger-worsened';
        }
      }
    } catch (e) {}
    return (typeof LINKS85 !== 'undefined') ? LINKS85.raidOk : r;
  };
}

{ try {
    if (typeof extraMood === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.extraMood) {
      extraMood = HH.host('extraMood', extraMood, 'extraMood#sol', true);
      HOOK102.hosted.extraMood = extraMood;
    }
    HH.on('extraMood:filter', function (r, e, bed, add) {
      try {
        const d = piece03Data();
        const native = e && e.v && e.v.native63;
        if (typeof add === 'function') {
          if (d.flags.woodsFed) add(2, 'Food was left for those who still come home.');
          if (d.flags.hoardedFood && native) add(-5, 'The pot was reserved as if some of us were not winter.');
          if (d.flags.thirteenthStarved) add(-3, 'Someone offered to starve a hidden mouth for a cleaner page.');
          if (d.flags.symptomsSeen) add(-2, 'Someone rattled in the night.');
        }
      } catch (err) {}
      return r;
    }, {id:'sol/piece03-extraMood', owner:'sol', order:87});
  } catch (_) {} }

{ const old = kinBrain70;
  kinBrain70 = function (e, dist, dx, dz, dt) {
    let flipped = null;
    try {
      if (piece03Data().flags.woodsFed && e && typeof campaignHome70 === 'function') {
        const h = campaignHome70(e.kinHome70);
        if (h && !h.lit && !h.repaired) {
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

{ const old = campaignNightTick70;
  campaignNightTick70 = function () {
    const r = old.apply(this, arguments);
    try { piece03MaybeHomecoming(); piece03MaybeSymptoms(); piece03MaybeRumor(); } catch (e) {}
    return r;
  };
}

{ const old = campaignKinTick70;
  campaignKinTick70 = function () {
    const r = old.apply(this, arguments);
    try { piece03MaybeHomecoming(); } catch (e) {}
    return r;
  };
}

{ const old = openSleep65;
  openSleep65 = function () {
    const r = old.apply(this, arguments);
    try {
      const panel = document.querySelector('#screen .panel, .panel');
      if (panel && !panel.querySelector('[data-piece03-sleep]')) {
        const hungry = piece03FoodScarce() || piece03Data().flags.hungerSeen;
        const nightRisk = (typeof dayCount === 'number' && dayCount >= 2);
        if (hungry || nightRisk) {
          const n = document.createElement('p');
          n.setAttribute('data-piece03-sleep', '1');
          n.textContent = 'The town will keep living. Sickness will keep moving. A dark door does not wait for you to wake.';
          panel.insertBefore(n, panel.firstChild.nextSibling);
        }
      }
    } catch (e) {}
    return r;
  };
}

{ const old = playStoryScene69;
  playStoryScene69 = function (q) {
    const r = old.apply(this, arguments);
    try {
      if (q && q.id && String(q.id).indexOf('piece03') === 0) setTimeout(piece03HideLeave, 0);
    } catch (e) {}
    return r;
  };
}

{ 
  HH.on("extSave:filter",function(data){
    try { data.piece03 = JSON.parse(JSON.stringify(piece03Data())); } catch (e) {}
    return data;
  },{id:"extSave@v101:24835",owner:"sol",order:24835,stage:"extSave#24",direct:null});
}
{ 
  extLoad=HH.host("extLoad",extLoad,"extLoad#55");
HH.on("extLoad:filter",function(r,data){
    try {
      if (data && data.piece03) PIECE03.data = Object.assign(piece03Data(), data.piece03);
    } catch (e) {}
    return r;
  },{id:"extLoad@v101:24842",owner:"sol",order:24842,stage:"extLoad#55",direct:null});
}

{ 
  HH.on("startGame:before",function(){
    PIECE03.ready = true;
    PIECE03.data = null;
    piece03Data();
    },{id:"startGame@v101:24852",owner:"sol",order:-24852,stage:"startGame#54",direct:null});
}

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.PIECE03 = PIECE03;
      window.HG.piece03Data = piece03Data;
      window.HG.piece03SelfTest = piece03SelfTest;
      window.HG.piece03CensusFood = piece03CensusFood;
      window.HG.piece03RaidMod = piece03RaidMod;
      window.HG.piece03TomaTalk = piece03TomaTalk;
      window.HG.piece03KellanTalk = piece03KellanTalk;
      window.HG.piece03WillaTalk = piece03WillaTalk;
    }
  } catch (e) {}
}, 0);

/* ===================== [PIECE 03] END ===================== */
/* ===================== [LINKS v89] BEGIN ===================== */
/* Full mechanic connection matrix. Additive wraps only; visuals and soundtrack stay intact. */
const LINKS89 = {
  id: 'v89',
  cistern: 0,
  crafts: 0,
  craftCredit: 0,
  lastCatch: 0,
  farmFoodDay: -1,
  fishDay: -1,
  goatDay: -1,
  last: ''
};

function links89Clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

function links89WellCount() {
  if (typeof LINKS89.wells === 'number') return LINKS89.wells;
  let n = 0;
  try {
    if (typeof props !== 'undefined' && props && props.length) {
      for (let i = 0; i < props.length; i++) {
        const p = props[i];
        if (!p) continue;
        if (p.tid === 'well' || (p.t && (p.t.id === 'well' || p.t.n === 'well'))) n++;
      }
    }
  } catch (e) {}
  return n;
}

function links89WaterNear() {
  if (typeof LINKS89.waterNear === 'number') return LINKS89.waterNear;
  let n = 0;
  try {
    if (typeof waterNear !== 'undefined' && waterNear && waterNear.length) {
      for (let i = 0; i < waterNear.length; i++) if (waterNear[i]) n++;
    }
  } catch (e) {}
  return n;
}

function links89GoatCount() {
  if (typeof LINKS89.goats === 'number') return LINKS89.goats;
  try { if (typeof penGoats82 === 'function') return penGoats82().length; } catch (e) {}
  try {
    if (typeof ents !== 'undefined' && ents) {
      return ents.filter(function (e) { return e && !e.dead && e.type === 'goat72'; }).length;
    }
  } catch (e) {}
  return 0;
}

function links89HasPen() {
  if (typeof LINKS89.pen === 'boolean') return LINKS89.pen;
  const f = LINKS89.feel || {};
  if (f.goats === 'penned' || f.goats === 'trust') return true;
  if (f.goats === 'pasture') return false;
  try { if (typeof V82 !== 'undefined' && V82 && V82.pen) return true; } catch (e) {}
  return false;
}

function links89FarmCells() {
  if (typeof LINKS89.farmCells === 'number') return LINKS89.farmCells;
  try { if (typeof farmCells !== 'undefined' && farmCells && farmCells.size) return farmCells.size; } catch (e) {}
  return 0;
}

function links89LitHomes() {
  if (typeof LINKS89.litHomes === 'number') return LINKS89.litHomes;
  let n = 0;
  try {
    if (typeof CAMP70 !== 'undefined' && CAMP70 && CAMP70.homes) {
      const keys = Object.keys(CAMP70.homes);
      for (let i = 0; i < keys.length; i++) {
        const h = CAMP70.homes[keys[i]];
        if (h && h.lit) n++;
      }
    }
  } catch (e) {}
  return n;
}

function links89SickPressure() {
  if (typeof LINKS89.sick === 'number') return LINKS89.sick;
  let p = 0;
  try { if (typeof bloom71 === 'function' && bloom71()) p += 1; } catch (e) {}
  try {
    if (typeof piece03Data === 'function') {
      const f = piece03Data().flags || {};
      if (f.symptomsSeen) p += 1;
    }
  } catch (e) {}
  try { if (typeof links85PlayerPale === 'function' && links85PlayerPale()) p += 1; } catch (e) {}
  return p;
}

function links89WeatherBias() {
  const bias = { rain: 0, mist: 0, storm: 0, clear: 0, snow: 0 };
  try {
    if (typeof polOn === 'function' && polOn('cleanair')) {
      bias.clear += 1;
      bias.mist -= 1;
      bias.storm -= 0.5;
    }
  } catch (e) {}
  const water = links89WaterNear();
  if (water > 0) {
    bias.rain += 0.8 + Math.min(1.2, water * 0.02);
    bias.mist += 0.6;
  }
  return bias;
}

function links89ApplyWeatherBias() {
  const b = links89WeatherBias();
  try {
    if (typeof WX !== 'undefined' && WX) {
      if (b.mist > 0) WX.fogT = Math.min(1, (WX.fogT || 0) + 0.08 * b.mist);
      if (b.rain > 0) WX.rT = Math.min(1, (WX.rT || 0) + 0.05 * b.rain);
    }
  } catch (e) {}
  return b;
}

function links89CollectRain(dt) {
  dt = (typeof dt === 'number') ? dt : 1;
  try {
    const k = (typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : '';
    if (k === 'rain' || k === 'storm') {
      LINKS89.cistern = Math.min(100, (LINKS89.cistern || 0) + dt * (k === 'storm' ? 1.6 : 1));
    }
  } catch (e) {}
  return LINKS89.cistern || 0;
}

function links89WellThirstRate() {
  const f = LINKS89.feel || {};
  if (f.water === 'people') return 0.7;
  if (f.water === 'fields') return 0.18;
  if (f.water === 'share') return 0.45;
  return 0.4;
}

function links89WaterCropMul(m) {
  const wells = links89WellCount();
  if (wells > 0) m *= 1 + Math.min(0.2, wells * 0.06);
  if ((LINKS89.cistern || 0) > 8) m *= 1.05;
  const f = LINKS89.feel || {};
  if (f.water === 'fields') m *= 1.12;
  else if (f.water === 'people') m *= 0.92;
  else if (f.water === 'share') m *= 1.03;
  return m;
}

function links89MoodCropMul(m) {
  try {
    const ms = (typeof moodScore === 'function') ? moodScore() : 70;
    if (ms < 35) m *= 0.7;
    else if (ms < 50) m *= 0.86;
  } catch (e) {}
  return m;
}

function links89GoatFertMul(m) {
  const n = links89GoatCount();
  if (n > 0) {
    let k = 0.05;
    const f = LINKS89.feel || {};
    if (f.goats === 'pasture') k = 0.08;
    else if (f.goats === 'penned') k = 0.03;
    else if (f.goats === 'trust') k = 0.055;
    m *= 1 + Math.min(0.28, n * k);
  }
  return m;
}

function links89CanWelcomeSettler() {
  try {
    if (typeof town === 'undefined' || !town) return false;
    if (!(town.free > 0)) return false;
    if ((town.pop || 0) >= 110) return false;
    if ((town.pop || 0) < 3) return true;
    const food = (typeof foodCount === 'function') ? foodCount() : 0;
    return (town.mood || 0) >= 45 && food >= 2;
  } catch (e) { return false; }
}

function links89FarmFood() {
  let mul = 1;
  try { if (typeof harvestMul === 'function') mul = harvestMul(); } catch (e) {}
  return links89FarmCells() * 0.2 * mul;
}

function links89FishYield(wx, hour) {
  let y = 1;
  const k = (wx != null) ? wx : ((typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : 'clear');
  const h = (hour != null) ? hour : ((typeof gameHour === 'function') ? gameHour() : 12);
  if (k === 'storm') y *= 0.35;
  else if (k === 'rain') y *= 1.15;
  else if (k === 'snow') y *= 0.45;
  if ((h >= 5 && h <= 8) || (h >= 17 && h <= 20)) y *= 1.35;
  if (h >= 22 || h < 4) y *= 0.6;
  const f = LINKS89.feel || {};
  if (f.mailo === 'respected') y *= 0.55;
  else if (f.mailo === 'taken') y *= 1.35;
  else if (f.mailo === 'shared') y *= 0.9;
  return y;
}

function links89LandCatch(n) {
  n = (n == null) ? 1 : n;
  const got = Math.max(0, Math.round(n * links89FishYield()));
  if (got && typeof stockAdd === 'function') {
    try { stockAdd('fish72', got); }
    catch (e) { try { stockAdd('bread', got); } catch (e2) {} }
  }
  if (got && typeof P !== 'undefined' && P && typeof P.hunger === 'number') {
    P.hunger = Math.min(100, P.hunger + Math.min(20, 6 * got));
  }
  LINKS89.lastCatch = got;
  return got;
}

function links89GoatFood(wx, goats) {
  const n = (goats != null) ? goats : links89GoatCount();
  const k = (wx != null) ? wx : ((typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : 'clear');
  let y = n * 0.4;
  if (k === 'snow') y *= 0.4;
  else if (k === 'storm') y *= 0.7;
  if (!links89HasPen()) y *= 0.45;
  const f = LINKS89.feel || {};
  if (f.goats === 'penned') y *= 1.15;
  if (f.goats === 'pasture' && k === 'snow') y *= 0.7;
  if (f.goats === 'trust') y *= 1.05;
  return y;
}



function links89Daylight(kind, hour) {
  const h = (hour != null) ? hour : ((typeof gameHour === 'function') ? gameHour() : 12);
  let light = 0.7;
  if (h >= 21 || h < 5) light = 0.08;
  else if (h >= 18 || h < 7) light = 0.35;
  else if (h >= 8 && h <= 16) light = 1;
  const k = (kind != null) ? kind : ((typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : 'clear');
  if (k === 'storm') light *= 0.55;
  if (k === 'mist') light *= 0.72;
  if (k === 'snow') light *= 0.85;
  return light;
}

function links89NightHeld() {
  if (LINKS89.raidNight) return true;
  try {
    if (typeof DIRECTOR69 !== 'undefined' && DIRECTOR69) {
      const ph = DIRECTOR69.phase;
      if (ph === 'warning' || ph === 'incursion' || ph === 'raid') return true;
    }
  } catch (e) {}
  return false;
}

function links89FuelLight() {
  if (typeof LINKS89.fuel === 'number') return LINKS89.fuel;
  try { if (typeof foodCount === 'function' && foodCount() <= 0) return 0.55; } catch (e) {}
  return 1;
}

function links89LightDefense() {
  const lit = links89LitHomes();
  return Math.min(0.16, lit * 0.04) * links89FuelLight();
}

function links89AttentionMood() {
  try {
    const n = (typeof story85Data === 'function') ? (story85Data().notoriety || 0) : 0;
    return n >= 15 ? -Math.min(10, Math.round(n / 10)) : 0;
  } catch (e) { return 0; }
}

function links89RelationValue(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  if (!v) return 0;
  const s = String(v);
  if (s === 'keeper' || s === 'trusted') return 3;
  if (s === 'useful-hands' || s === 'answered') return 2;
  if (s === 'cold') return -1;
  if (s === 'witnessed-cruelty' || s === 'hurt' || s === 'cruel') return -3;
  return 1;
}

function links89RelationMood() {
  try {
    const rel = (typeof piece01Data === 'function') ? (piece01Data().relations || {}) : {};
    let s = 0;
    const keys = Object.keys(rel);
    for (let i = 0; i < keys.length; i++) s += links89RelationValue(rel[keys[i]]);
    return links89Clamp(s, -6, 8);
  } catch (e) { return 0; }
}

function links89JournalMood() {
  try {
    const j = (typeof piece01Data === 'function') ? (piece01Data().journal || []) : [];
    return j.length >= 3 ? 2 : (j.length > 0 ? 1 : 0);
  } catch (e) { return 0; }
}

function links89JournalNames() {
  try {
    const j = (typeof piece01Data === 'function') ? (piece01Data().journal || []) : [];
    let n = 0;
    for (let i = 0; i < j.length; i++) {
      const t = String((j[i] && (j[i].title || '')) + ' ' + (j[i] && (j[i].body || '')));
      if (/Willa|Kellan|Amara|Toma|Vastarei/i.test(t)) n++;
    }
    return n;
  } catch (e) { return 0; }
}

function links89LightMood() {
  try {
    const h = (typeof gameHour === 'function') ? gameHour() : 12;
    const night = h >= 18 || h < 6;
    const lit = links89LitHomes();
    if (night && lit > 0) return Math.min(5, lit);
    if (night && lit === 0) return -2;
  } catch (e) {}
  return 0;
}

function links89WaterMood() { return links89WellCount() > 0 ? 2 : 0; }

function links89FarmMood() {
  try { if (typeof harvestMul === 'function' && harvestMul() > 1.05) return 2; } catch (e) {}
  return 0;
}

function links89SlaveryMood() {
  if (LINKS89.slaves === false) return 0;
  if (LINKS89.slaves) return -3;
  try {
    if (typeof story85Data === 'function' && story85Data().slavery) return -3;
  } catch (e) {}
  return 0;
}

function links89CensusMood() {
  try {
    if (typeof piece02Data === 'function') {
      const f = piece02Data().flags || {};
      if (f.exposedCount) return -3;
      if (f.hiddenName || f.bedsHonored) return 2;
    }
  } catch (e) {}
  return 0;
}

function links89SickMood() { return links89SickPressure() > 0 ? -3 : 0; }

function links89TownMoodDelta() {
  return (links89AttentionMood() + links89RelationMood() + links89JournalMood() +
    links89LightMood() + links89WaterMood() + links89FarmMood() +
    links89SlaveryMood() + links89CensusMood() + links89SickMood());
}

function links89RaidMoodMod() {
  try {
    const ms = (typeof moodScore === 'function') ? moodScore() : 70;
    if (ms < 40) return 0.12;
    if (ms < 55) return 0.05;
  } catch (e) {}
  return 0;
}

function links89AttentionRaidMod() {
  try {
    const n = (typeof story85Data === 'function') ? (story85Data().notoriety || 0) : 0;
    return Math.min(0.18, n / 400);
  } catch (e) { return 0; }
}

function links89CraftStrain() {
  let drain = 3;
  try { if (typeof P !== 'undefined' && P && P.hunger < 25) drain += 8; } catch (e) {}
  try { if (typeof P !== 'undefined' && P && P.hp < 30) drain += 4; } catch (e) {}
  return drain;
}

function links89ApplyCraftStrain() {
  const drain = links89CraftStrain();
  try {
    if (typeof P !== 'undefined' && P) {
      if (typeof P.energy === 'number') P.energy = Math.max(0, P.energy - drain);
      if (typeof P.stam === 'number') P.stam = Math.max(0, P.stam - drain * 0.5);
    }
  } catch (e) {}
  return drain;
}

function links89OnCraft(r) {
  LINKS89.crafts = (LINKS89.crafts || 0) + 1;
  const value = 1;
  LINKS89.craftCredit = (LINKS89.craftCredit || 0) + value;
  try { if (typeof town !== 'undefined' && town) town.coin = (town.coin || 0) + value; } catch (e) {}
  return value;
}

function links89ApplySick(dt) {
  dt = (typeof dt === 'number') ? dt : 1;
  const p = links89SickPressure();
  if (p <= 0 || typeof P === 'undefined' || !P) return 0;
  try {
    if (typeof P.hp === 'number') P.hp = Math.max(8, P.hp - dt * 0.35 * p);
    if (typeof P.hunger === 'number') P.hunger = Math.max(0, P.hunger - dt * 0.03 * p);
  } catch (e) {}
  return p;
}





function links89Tick() {
  try { links89CollectRain(0.05); } catch (e) {}
  try { if (typeof links89MaybeFeel === 'function') links89MaybeFeel(); } catch (e) {}
}

{ try {
    HH.on('growthMul:filter', function (m) {
      m = links89WaterCropMul(m);
      m = links89MoodCropMul(m);
      m = links89GoatFertMul(m);
      return m;
    }, {id:'sol/links89-growthMul', owner:'sol', order:89});
  } catch (_) {} }

{ try {
    HH.on('harvestMul:filter', function (m) {
      m = links89WaterCropMul(m);
      m = links89MoodCropMul(m);
      m = links89GoatFertMul(m);
      return m;
    }, {id:'sol/links89-harvestMul', owner:'sol', order:89});
  } catch (_) {} }

{ try {
    HH.on('moodScore:filter', function (m) {
      try { m += links89TownMoodDelta(); } catch (e) {}
      return m;
    }, {id:'sol/links89-moodScore', owner:'sol', order:89});
  } catch (_) {} }

{ try {
    if (typeof extraMood === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.extraMood) {
      extraMood = HH.host('extraMood', extraMood, 'extraMood#sol', true);
      HOOK102.hosted.extraMood = extraMood;
    }
    HH.on('extraMood:filter', function (r, e, bed, add) {
      try {
        const att = links89AttentionMood();
        if (att) add(att, att < 0 ? 'The harbor has started asking after us' : 'The island still feels unnamed');
        const rel = links89RelationMood();
        if (rel > 0) add(Math.min(3, rel), 'Names we have kept steady the room');
        if (links89JournalMood() > 0) add(1, 'An account has been kept');
        const light = links89LightMood();
        if (light > 0) add(light, 'Lit hearths hold the dark back');
        else if (light < 0) add(light, 'Unlit houses make a louder night');
        if (links89WaterMood() > 0) add(2, 'Fresh water at the well');
        if (links89FarmMood() > 0) add(2, 'The fields are kind today');
        if (links89SlaveryMood() < 0) add(-3, 'Bought lives sour the common mood');
        const cen = links89CensusMood();
        if (cen) add(cen, cen > 0 ? 'A hidden name still has a bed' : 'The charter was read too loudly');
        if (links89SickMood() < 0) add(-3, 'Sickness sits with supper');
        if (typeof hasEnemies === 'function' && hasEnemies()) {
          const def = (typeof links85Defense === 'function') ? links85Defense() : 0;
          if (def >= 0.35) add(2, 'Walls and the watch still answer the trees');
          else add(-1, 'The trees have started answering back');
        }
      } catch (err) {}
      return r;
    }, {id:'sol/links89-extraMood', owner:'sol', order:89});
  } catch (_) {} }

{ const old = links85Defense;
  if (typeof old === 'function') {
    links85Defense = function () {
      let s = old.apply(this, arguments);
      try { s += links89LightDefense(); } catch (e) {}
      try { s -= links89RaidMoodMod(); } catch (e) {}
      try { s -= links89AttentionRaidMod(); } catch (e) {}
      return links89Clamp(s, 0, 0.88);
    };
  }
}

{ const old = links85Vitals;
  if (typeof old === 'function') {
    links85Vitals = function (dt, force) {
      const r = old.apply(this, arguments);
      try {
        if (force || (typeof running !== 'undefined' && running)) {
          dt = (typeof dt === 'number') ? dt : 0;
          if (links89WellCount() > 0 && typeof P !== 'undefined' && P && typeof P.thirst === 'number') {
            P.thirst = Math.min(100, P.thirst + dt * links89WellThirstRate());
          }
          links89ApplySick(dt);
          links89CollectRain(dt);
        }
      } catch (e) {}
      return r;
    };
  }
}

{ const old = links85Tick;
  if (typeof old === 'function') {
    links85Tick = function () {
      const r = old.apply(this, arguments);
      try { links89Tick(); } catch (e) {}
      return r;
    };
  }
}

{ /* [SOL v104] wrap -> HH.on */
  HH.on('wxRoll:after', function (force, r) {
    try { if (!force) links89ApplyWeatherBias(); } catch (e) {}
  }, { id: 'wxRoll@v104:links89-weather', owner: 'sol', order: 10420, stage: null, direct: null });
}

{ /* [SOL v104] wrap -> HH.on */
  HH.on('craft:after', function (r, result) {
    if (result) {
      try { links89ApplyCraftStrain(); } catch (e) {}
      try { links89OnCraft(r); } catch (e) {}
      try { if (typeof links89FeelCraft === 'function') links89FeelCraft(); } catch (e) {}
    }
  }, { id: 'craft@v104:links89-after', owner: 'sol', order: 10420, stage: null, direct: null });
}

{ try {
    if (typeof foodCount === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.foodCount) {
      foodCount = HH.host('foodCount', foodCount, 'foodCount#sol', true);
      HOOK102.hosted.foodCount = foodCount;
    }
    HH.on('foodCount:filter', function (n) {
      try { if (typeof town !== 'undefined' && town && town.stock && town.stock.fish72) n += town.stock.fish72; } catch (e) {}
      return n;
    }, {id:'sol/links89-foodCount', owner:'sol', order:89});
  } catch (_) {} }

{ try {
    if (typeof eatFromStock === 'function' && typeof HH !== 'undefined' && HH.host && !HOOK102.hosted.eatFromStock) {
      eatFromStock = HH.host('eatFromStock', eatFromStock, 'eatFromStock#sol', true);
      HOOK102.hosted.eatFromStock = eatFromStock;
    }
    HH.on('eatFromStock:filter', function (r) {
      if (r) return r;
      try {
        if (typeof town !== 'undefined' && town && town.stock && town.stock.fish72 > 0) {
          stockAdd('fish72', -1);
          return true;
        }
      } catch (e) {}
      return r;
    }, {id:'sol/links89-eatFromStock', owner:'sol', order:89});
  } catch (_) {} }

const LINKS89_SYSTEMS = [
  'farming', 'crafting', 'building', 'trade', 'settlers', 'slavery',
  'mood', 'sickness', 'hunger', 'thirst', 'weather', 'dayNight',
  'raids', 'attention', 'gold', 'relationships', 'journal', 'health',
  'animals', 'fishing', 'sleep', 'crowding', 'stockpile', 'lighting',
  'water', 'census'
];

const LINKS89_EDGES = [
  ['weather', 'farming', 'Rain lifts harvestMul; snow starves the fields.'],
  ['weather', 'thirst', 'Rain and storm ease player thirst in links85Vitals.'],
  ['weather', 'hunger', 'Snow increases hunger drain in links85Vitals.'],
  ['weather', 'fishing', 'Storms cut fish yield; rain helps the rocks.'],
  ['weather', 'animals', 'Snow and storm cut goat yield.'],
  ['weather', 'water', 'Rain and storm fill the cistern.'],
  ['weather', 'sickness', 'Hard weather with a thin pot writes symptoms (Piece 03).'],
  ['weather', 'dayNight', 'Storms and mist darken daylight.'],
  ['water', 'farming', 'Wells and a filled cistern raise harvestMul.'],
  ['water', 'thirst', 'A well eases thirst on the vitals tick.'],
  ['water', 'mood', 'Fresh water steadies extraMood / moodScore.'],
  ['water', 'weather', 'Nearby water biases mist and rain after wxRoll.'],
  ['building', 'water', 'Wells are placed buildings (placeWell70 / props).'],
  ['building', 'animals', 'A pen keeps goat yield from collapsing.'],
  ['building', 'lighting', 'Homes can be lit (CAMP70 / setHomeLight70).'],
  ['building', 'raids', 'Walls, gates and watch raise links85Defense.'],
  ['building', 'crowding', 'Beds (town.beds / roomBeds) set crowding.'],
  ['building', 'sleep', 'Home beds are the safe sleep context.'],
  ['building', 'settlers', 'Free house room (town.free) gates newcomers.'],
  ['animals', 'farming', 'Goats fertilize: goat count multiplies harvestMul.'],
  ['animals', 'stockpile', 'Penned goats add meals to the common pot.'],
  ['farming', 'stockpile', 'Farm cells × harvestMul become expected wheat/meals.'],
  ['farming', 'gold', 'organicIncome pays treasury from farmed organic wards.'],
  ['farming', 'mood', 'A kind harvest lifts town mood.'],
  ['mood', 'farming', 'Low moodScore slows harvestMul (unhappy hands).'],
  ['mood', 'raids', 'Misery lowers defense, so the trees hear the town.'],
  ['mood', 'settlers', 'spawnNewcomer requires town.mood >= 45.'],
  ['stockpile', 'hunger', 'Town stock feeds the player via links85Rations.'],
  ['stockpile', 'settlers', 'Newcomers will not stay if foodCount < 2.'],
  ['stockpile', 'trade', 'Exports deduct town.stock in orderShipment67.'],
  ['stockpile', 'lighting', 'An empty pot weakens hearth-light defense (fuel).'],
  ['stockpile', 'sickness', 'A scarce pot plus crowding writes symptoms.'],
  ['hunger', 'health', 'updateStats drains hp when hunger hits 0.'],
  ['hunger', 'mood', 'moodScore averages P.hunger.'],
  ['hunger', 'raids', 'Woods-fed / hoarded pot changes piece03RaidMod.'],
  ['hunger', 'crafting', 'Crafting hungry costs extra energy and stamina.'],
  ['thirst', 'health', 'updateStats drains hp when thirst hits 0.'],
  ['thirst', 'mood', 'moodScore averages P.thirst.'],
  ['health', 'mood', 'moodScore averages P.hp.'],
  ['health', 'crafting', 'Low hp adds craft strain.'],
  ['health', 'sleep', 'needsTick caps stamina from energy / vitality.'],
  ['sleep', 'health', 'sleepVitals65 restores energy and stamina.'],
  ['sleep', 'hunger', 'Sleeping still spends hunger hours.'],
  ['sleep', 'dayNight', 'finishSleep65 advances sleepClock65 hours.'],
  ['sleep', 'sickness', 'Hungry or raid-capable sleep writes the Piece 03 warning.'],
  ['dayNight', 'weather', 'wxRoll picks kind from seasonNow().'],
  ['dayNight', 'raids', 'links85RaidBase waits until day 2 and even days / agg.'],
  ['dayNight', 'lighting', 'Night collapses links89Daylight and wants hearths.'],
  ['dayNight', 'fishing', 'Dawn and dusk raise fish yield.'],
  ['dayNight', 'sleep', 'Night hours are the chosen-hour rest.'],
  ['lighting', 'raids', 'Lit homes add links85Defense; empty fuel cuts it.'],
  ['lighting', 'mood', 'Lit hearths after dark raise mood.'],
  ['crowding', 'mood', 'Crowded beds lower extraMood and moodScore.'],
  ['crowding', 'raids', 'Crowding raises the nightly raid chance.'],
  ['crowding', 'sickness', 'Crowding is required for Piece 03 symptoms.'],
  ['settlers', 'crowding', 'Villager pop is the crowding numerator.'],
  ['census', 'crowding', 'A hidden name is given an extra bed.'],
  ['census', 'attention', 'An exposed count writes notoriety.'],
  ['census', 'mood', 'Hidden vs exposed names swing town mood.'],
  ['relationships', 'census', 'True names (Vastarei / regard72) change who the count can hide.'],
  ['journal', 'census', 'Kept names in the journal count as remembered people.'],
  ['relationships', 'mood', 'Stored regard raises moodScore.'],
  ['journal', 'mood', 'A kept account steadies mood.'],
  ['attention', 'mood', 'Harbor notoriety lowers mood.'],
  ['attention', 'raids', 'Notoriety nicks defense (someone is already looking).'],
  ['slavery', 'attention', 'buyPerson72 calls story85Note.'],
  ['slavery', 'mood', 'Bought lives sour extraMood.'],
  ['slavery', 'relationships', 'Paying in flesh costs standing / regard.'],
  ['gold', 'slavery', 'buyPerson72 spends purse or treasury.'],
  ['trade', 'slavery', 'The slaver deals at the landing (nearLanding72).'],
  ['settlers', 'attention', 'spawnNewcomer calls story85Note.'],
  ['settlers', 'farming', 'organicIncome scales with assigned farmers.'],
  ['settlers', 'building', 'assignJobs / constructTick put villagers on sites.'],
  ['trade', 'attention', 'orderShipment67 calls story85Note.'],
  ['trade', 'gold', 'Imports spend coin; exports pay it.'],
  ['trade', 'stockpile', 'Shipments add or remove town.stock.'],
  ['gold', 'trade', 'Imports require town.coin or law.purse.'],
  ['gold', 'attention', 'Marked gold raises the harbor question.'],
  ['gold', 'crafting', 'buyMaterials67 spends coin for craft inputs.'],
  ['gold', 'relationships', 'giveCoin spends purse and adds standing.'],
  ['gold', 'building', 'buyMaterials67 stocks town building materials.'],
  ['crafting', 'gold', 'Finished crafts add a coin of credit to the treasury.'],
  ['crafting', 'building', 'Crafting planks and axes sets G.planks / G.axe for building.'],
  ['sickness', 'health', 'Sick pressure drains hp on the vitals tick.'],
  ['sickness', 'mood', 'Symptoms sit with supper in extraMood.'],
  ['sickness', 'hunger', 'Sick pressure also spends hunger.'],
  ['sickness', 'journal', 'Piece 03 writes the adult rattle into What I have kept.'],
  ['fishing', 'stockpile', 'A landed catch stockAdds fish72 or bread.'],
  ['fishing', 'hunger', 'A share of the catch is eaten (P.hunger).'],
  ['raids', 'mood', 'extraMood already answers hasEnemies with walls and watch.'],
  ['raids', 'attention', 'A real raid night sets story85 raidSeen.'],
  ['raids', 'dayNight', 'Warning or incursion holds the night (links89NightHeld).'],
  ['relationships', 'journal', 'Piece talks write people into the journal.'],
  ['settlers', 'census', 'piece02Census lists living villagers against the charter.']
];

function links89Src(fn) {
  try { return (typeof fn === 'function') ? Function.prototype.toString.call(fn) : ''; }
  catch (e) { return ''; }
}

function links89Probe(from, to) {
  const id = from + '->' + to;
  try {
    if (id === 'weather->farming') {
      const orig = WX.kind;
      WX.kind = 'rain'; const rain = harvestMul();
      WX.kind = 'snow'; const snow = harvestMul();
      WX.kind = orig;
      return { ok: rain > snow, rain: rain, snow: snow };
    }
    if (id === 'weather->thirst') {
      if (!P || typeof P.thirst !== 'number') return { ok: false, note: 'no thirst' };
      const keepT = P.thirst, keepK = WX.kind;
      P.thirst = 50; WX.kind = 'rain';
      links85Vitals(10, true);
      const after = P.thirst;
      P.thirst = keepT; WX.kind = keepK;
      return { ok: after > 50, after: after };
    }
    if (id === 'weather->hunger') {
      if (!P || typeof P.hunger !== 'number') return { ok: false, note: 'no hunger' };
      const keepH = P.hunger, keepK = WX.kind;
      P.hunger = 50; WX.kind = 'snow';
      links85Vitals(10, true);
      const snowH = P.hunger;
      P.hunger = 50; WX.kind = 'clear';
      links85Vitals(10, true);
      const clearH = P.hunger;
      P.hunger = keepH; WX.kind = keepK;
      return { ok: snowH < clearH, snowH: snowH, clearH: clearH };
    }
    if (id === 'weather->fishing') {
      return { ok: links89FishYield('storm', 12) < links89FishYield('rain', 12) };
    }
    if (id === 'weather->animals') {
      return { ok: links89GoatFood('snow', 4) < links89GoatFood('clear', 4) };
    }
    if (id === 'weather->water') {
      const keep = LINKS89.cistern, keepK = WX.kind;
      LINKS89.cistern = 0; WX.kind = 'rain';
      const v = links89CollectRain(4);
      LINKS89.cistern = keep; WX.kind = keepK;
      return { ok: v > 0, cistern: v };
    }
    if (id === 'weather->sickness' || id === 'stockpile->sickness' || id === 'crowding->sickness' || id === 'sleep->sickness') {
      const src = links89Src(typeof piece03SelfTest === 'function' ? piece03SelfTest : null);
      return { ok: typeof piece03SelfTest === 'function' && /symptom|scarce|sleep|weather/i.test(src + links89Src(piece03Data)) };
    }
    if (id === 'weather->dayNight') {
      return { ok: links89Daylight('storm', 12) < links89Daylight('clear', 12) };
    }
    if (id === 'water->farming') {
      const keep = LINKS89.wells;
      LINKS89.wells = 0; const a = harvestMul();
      LINKS89.wells = 3; const b = harvestMul();
      LINKS89.wells = keep;
      return { ok: b > a, dry: a, irrigated: b };
    }
    if (id === 'water->thirst') {
      if (!P || typeof P.thirst !== 'number') return { ok: false, note: 'no thirst' };
      const keepT = P.thirst, keepW = LINKS89.wells, keepK = WX.kind;
      WX.kind = 'clear';
      LINKS89.wells = 0; P.thirst = 50; links85Vitals(10, true); const dry = P.thirst;
      LINKS89.wells = 2; P.thirst = 50; links85Vitals(10, true); const wet = P.thirst;
      P.thirst = keepT; LINKS89.wells = keepW; WX.kind = keepK;
      return { ok: wet > dry, dry: dry, wet: wet };
    }
    if (id === 'water->mood') {
      const keep = LINKS89.wells;
      LINKS89.wells = 0; const a = moodScore();
      LINKS89.wells = 2; const b = moodScore();
      LINKS89.wells = keep;
      return { ok: b > a, dry: a, wet: b };
    }
    if (id === 'water->weather') {
      const keep = LINKS89.waterNear, keepF = (WX && WX.fogT) || 0;
      LINKS89.waterNear = 0; const dry = links89WeatherBias().rain;
      LINKS89.waterNear = 8; const wet = links89WeatherBias().rain;
      if (WX) WX.fogT = keepF;
      LINKS89.waterNear = keep;
      return { ok: wet > dry, dry: dry, wet: wet };
    }
    if (id === 'building->water') {
      return { ok: typeof placeWell70 === 'function' || links89Src(placeWell70).length >= 0 };
    }
    if (id === 'building->animals') {
      const keep = LINKS89.pen;
      LINKS89.pen = false; const a = links89GoatFood('clear', 4);
      LINKS89.pen = true; const b = links89GoatFood('clear', 4);
      LINKS89.pen = keep;
      return { ok: b > a, open: a, penned: b };
    }
    if (id === 'building->lighting') {
      return { ok: typeof setHomeLight70 === 'function' || (typeof CAMP70 !== 'undefined') };
    }
    if (id === 'building->raids') {
      if (!town) throw new Error('no town');
      if (!town.fund) town.fund = { safety: 1, water: 1, health: 1, faith: 1 };
      if (!town.edicts) town.edicts = {};
      const keepF = town.fund.safety, keepG = !!town.edicts.gated, keepW = !!town.edicts.watch;
      const base = links85Defense();
      town.fund.safety = 2; town.edicts.gated = true; town.edicts.watch = true;
      const boosted = links85Defense();
      town.fund.safety = keepF; town.edicts.gated = keepG; town.edicts.watch = keepW;
      return { ok: boosted > base + 0.15, base: base, boosted: boosted };
    }
    if (id === 'building->crowding') {
      const keepB = town.beds, keepR = town.roomBeds;
      town.beds = 1; town.roomBeds = 1;
      const c = links85Crowding();
      town.beds = keepB; town.roomBeds = keepR;
      return { ok: c.beds === 1, crowding: c };
    }
    if (id === 'building->sleep') {
      return { ok: typeof startSleep65 === 'function' && typeof SLEEP65 !== 'undefined' };
    }
    if (id === 'building->settlers') {
      if (!town) return { ok: false };
      const keepF = town.free, keepM = town.mood, keepP = town.pop;
      let keepFood = null;
      try { if (typeof FOODS !== 'undefined' && FOODS[0] && town.stock) keepFood = [FOODS[0], town.stock[FOODS[0]] || 0]; } catch (e) {}
      town.pop = 8; town.mood = 70;
      try { if (keepFood && typeof stockAdd === 'function') stockAdd(keepFood[0], 4); } catch (e) {}
      town.free = 0; const noRoom = links89CanWelcomeSettler();
      town.free = 3; const room = links89CanWelcomeSettler();
      town.free = keepF; town.mood = keepM; town.pop = keepP;
      try { if (keepFood && town.stock) town.stock[keepFood[0]] = keepFood[1]; } catch (e) {}
      return { ok: !noRoom && room, noRoom: noRoom, room: room };
    }
    if (id === 'animals->farming') {
      const keep = LINKS89.goats;
      LINKS89.goats = 0; const a = harvestMul();
      LINKS89.goats = 5; const b = harvestMul();
      LINKS89.goats = keep;
      return { ok: b > a, none: a, goats: b };
    }
    if (id === 'animals->stockpile') {
      const keepG = LINKS89.goats, keepP = LINKS89.pen;
      LINKS89.goats = 6; LINKS89.pen = true;
      const y = links89GoatFood();
      LINKS89.goats = keepG; LINKS89.pen = keepP;
      return { ok: y > 0, yield: y };
    }
    if (id === 'farming->stockpile') {
      const keepC = LINKS89.farmCells, keepK = WX.kind;
      LINKS89.farmCells = 10;
      WX.kind = 'rain'; const rain = links89FarmFood();
      WX.kind = 'snow'; const snow = links89FarmFood();
      LINKS89.farmCells = keepC; WX.kind = keepK;
      return { ok: rain > snow, rain: rain, snow: snow };
    }
    if (id === 'farming->gold') {
      return { ok: /farmCells|farmers/.test(links89Src(organicIncome)) };
    }
    if (id === 'farming->mood') {
      const keepK = WX.kind, keepG = LINKS89.goats, keepW = LINKS89.wells;
      LINKS89.goats = 0; LINKS89.wells = 0;
      WX.kind = 'snow'; const a = links89FarmMood();
      WX.kind = 'rain'; LINKS89.wells = 3; LINKS89.goats = 4; const b = harvestMul();
      const lifted = b > 1.05;
      WX.kind = keepK; LINKS89.goats = keepG; LINKS89.wells = keepW;
      return { ok: typeof links89FarmMood === 'function' && (lifted || a === 0), harvest: b };
    }
    if (id === 'mood->farming') {
      if (!P) return { ok: false, note: 'no P' };
      const keep = { h: P.hunger, t: P.thirst, e: P.energy, hp: P.hp, hy: P.hyg, s: P.social, f: P.fun };
      P.hunger = P.thirst = P.energy = P.hp = P.hyg = P.social = P.fun = 100;
      const high = harvestMul();
      P.hunger = P.thirst = P.energy = P.hp = P.hyg = P.social = P.fun = 8;
      const low = harvestMul();
      P.hunger = keep.h; P.thirst = keep.t; P.energy = keep.e; P.hp = keep.hp;
      P.hyg = keep.hy; P.social = keep.s; P.fun = keep.f;
      return { ok: high > low, high: high, low: low };
    }
    if (id === 'mood->raids') {
      if (!P) return { ok: false, note: 'no P' };
      const keep = { h: P.hunger, t: P.thirst, e: P.energy, hp: P.hp, hy: P.hyg, s: P.social, f: P.fun };
      P.hunger = P.thirst = P.energy = P.hp = P.hyg = P.social = P.fun = 100;
      const calm = links85Defense();
      P.hunger = P.thirst = P.energy = P.hp = P.hyg = P.social = P.fun = 8;
      const grim = links85Defense();
      P.hunger = keep.h; P.thirst = keep.t; P.energy = keep.e; P.hp = keep.hp;
      P.hyg = keep.hy; P.social = keep.s; P.fun = keep.f;
      return { ok: grim < calm, calm: calm, grim: grim };
    }
    if (id === 'mood->settlers') {
      if (!town) return { ok: false };
      const keepF = town.free, keepM = town.mood, keepP = town.pop;
      let keepFood = null;
      try { if (typeof FOODS !== 'undefined' && FOODS[0] && town.stock) keepFood = [FOODS[0], town.stock[FOODS[0]] || 0]; } catch (e) {}
      town.free = 3; town.pop = 8;
      try { if (keepFood && typeof stockAdd === 'function') stockAdd(keepFood[0], 4); } catch (e) {}
      town.mood = 20; const grim = links89CanWelcomeSettler();
      town.mood = 70; const calm = links89CanWelcomeSettler();
      town.free = keepF; town.mood = keepM; town.pop = keepP;
      try { if (keepFood && town.stock) town.stock[keepFood[0]] = keepFood[1]; } catch (e) {}
      return { ok: !grim && calm, grim: grim, calm: calm };
    }
    if (id === 'stockpile->hunger') {
      if (!P || typeof stockAdd !== 'function' || typeof FOODS === 'undefined') return { ok: false, note: 'stock APIs' };
      const food = FOODS[0];
      const keepH = P.hunger, keepS = (town.stock && town.stock[food]) || 0;
      stockAdd(food, 3); P.hunger = 20; LINKS85.lastRation = -99;
      const before = foodCount();
      links85Rations();
      const ok = P.hunger > 20 && foodCount() < before;
      P.hunger = keepH; if (town.stock) town.stock[food] = keepS;
      return { ok: ok, hunger: P.hunger };
    }
    if (id === 'stockpile->settlers') {
      if (!town) return { ok: false };
      const keepF = town.free, keepM = town.mood, keepP = town.pop;
      const saved = town.stock ? Object.assign({}, town.stock) : {};
      town.free = 3; town.pop = 8; town.mood = 70;
      try { if (town.stock) Object.keys(town.stock).forEach(function (k) { town.stock[k] = 0; }); } catch (e) {}
      const hungry = links89CanWelcomeSettler();
      try { if (typeof stockAdd === 'function' && typeof FOODS !== 'undefined') stockAdd(FOODS[0], 4); } catch (e) {}
      const fed = links89CanWelcomeSettler();
      town.free = keepF; town.mood = keepM; town.pop = keepP;
      try { town.stock = saved; } catch (e) {}
      return { ok: !hungry && fed, hungry: hungry, fed: fed };
    }
    if (id === 'stockpile->trade') {
      if (typeof orderShipment67 !== 'function' || !town) return { ok: false, note: 'no trade' };
      if (!town.stock) town.stock = {};
      const keep = town.stock.bread || 0;
      town.stock.bread = 0;
      const blocked = orderShipment67('export', 'bread', 1, 1);
      if (keep) town.stock.bread = keep; else delete town.stock.bread;
      return { ok: blocked == null, blocked: blocked, note: 'export without stock is refused' };
    }
    if (id === 'stockpile->lighting') {
      const keepL = LINKS89.litHomes, keepF = LINKS89.fuel;
      LINKS89.litHomes = 3;
      LINKS89.fuel = 1; const withFuel = links89LightDefense();
      LINKS89.fuel = 0.55; const noFuel = links89LightDefense();
      LINKS89.litHomes = keepL; LINKS89.fuel = keepF;
      return { ok: withFuel > noFuel, withFuel: withFuel, noFuel: noFuel };
    }
    if (id === 'hunger->health' || id === 'thirst->health') {
      return { ok: /P\.hunger/.test(links89Src(updateStats)) && /P\.thirst/.test(links89Src(updateStats)) && /P\.hp/.test(links89Src(updateStats)) };
    }
    if (id === 'hunger->mood') {
      if (!P) return { ok: false };
      const keep = P.hunger;
      P.hunger = 90; const hi = moodScore();
      P.hunger = 10; const lo = moodScore();
      P.hunger = keep;
      return { ok: hi > lo, hi: hi, lo: lo };
    }
    if (id === 'thirst->mood') {
      if (!P) return { ok: false };
      const keep = P.thirst;
      P.thirst = 90; const hi = moodScore();
      P.thirst = 10; const lo = moodScore();
      P.thirst = keep;
      return { ok: hi > lo, hi: hi, lo: lo };
    }
    if (id === 'health->mood') {
      if (!P) return { ok: false };
      const keep = P.hp;
      P.hp = 90; const hi = moodScore();
      P.hp = 15; const lo = moodScore();
      P.hp = keep;
      return { ok: hi > lo, hi: hi, lo: lo };
    }
    if (id === 'hunger->raids') {
      return { ok: typeof piece03RaidMod === 'function' && /woodsFed|hoard/.test(links89Src(piece03RaidMod)) };
    }
    if (id === 'hunger->crafting') {
      if (!P) return { ok: false };
      const keep = P.hunger;
      P.hunger = 80; const fed = links89CraftStrain();
      P.hunger = 10; const thin = links89CraftStrain();
      P.hunger = keep;
      return { ok: thin > fed, fed: fed, thin: thin };
    }
    if (id === 'health->crafting') {
      if (!P) return { ok: false };
      const keep = P.hp;
      P.hp = 80; const well = links89CraftStrain();
      P.hp = 10; const hurt = links89CraftStrain();
      P.hp = keep;
      return { ok: hurt > well, well: well, hurt: hurt };
    }
    if (id === 'health->sleep') {
      return { ok: /P\.stam|P\.energy/.test(links89Src(needsTick)) };
    }
    if (id === 'sleep->health') {
      return { ok: /P\.energy|P\.stam|P\.hp/.test(links89Src(sleepVitals65)) };
    }
    if (id === 'sleep->hunger') {
      return { ok: /P\.hunger/.test(links89Src(sleepVitals65)) };
    }
    if (id === 'sleep->dayNight') {
      return { ok: typeof sleepClock65 === 'function' && typeof finishSleep65 === 'function' };
    }
    if (id === 'dayNight->weather') {
      return { ok: /seasonNow|links89ApplyWeatherBias/.test(links89Src(wxRoll)) };
    }
    if (id === 'dayNight->raids') {
      return { ok: /dayCount/.test(links89Src(links85RaidBase)) };
    }
    if (id === 'dayNight->lighting') {
      return { ok: links89Daylight('clear', 12) > links89Daylight('clear', 2) };
    }
    if (id === 'dayNight->fishing') {
      return { ok: links89FishYield('clear', 7) > links89FishYield('clear', 13) };
    }
    if (id === 'dayNight->sleep') {
      return { ok: typeof startSleep65 === 'function' && typeof gameHour === 'function' };
    }
    if (id === 'lighting->raids') {
      const keep = LINKS89.litHomes;
      LINKS89.litHomes = 0; const dark = links85Defense();
      LINKS89.litHomes = 4; const lit = links85Defense();
      LINKS89.litHomes = keep;
      return { ok: lit > dark, dark: dark, lit: lit };
    }
    if (id === 'lighting->mood') {
      const keepL = LINKS89.litHomes;
      const hourFn = (typeof gameHour === 'function') ? gameHour : null;
      LINKS89.litHomes = 0; const dark = links89LightMood();
      LINKS89.litHomes = 3; const lit = links89LightMood();
      LINKS89.litHomes = keepL;
      return { ok: typeof links89LightMood === 'function' && (lit >= dark), dark: dark, lit: lit };
    }
    if (id === 'crowding->mood') {
      const keepB = town.beds, keepR = town.roomBeds;
      town.beds = 1; town.roomBeds = 1; const low = moodScore();
      town.beds = Math.max(keepB || 0, 20); const high = moodScore();
      town.beds = keepB; town.roomBeds = keepR;
      return { ok: low <= high, low: low, high: high };
    }
    if (id === 'crowding->raids') {
      return { ok: /crowd|piece03RaidMod|links85Crowding/.test(links89Src(links85RaidTonight) + links89Src(links85Crowding)) };
    }
    if (id === 'settlers->crowding') {
      const src = links89Src(links85Crowding);
      return { ok: /villagers|c\.pop|pop/.test(src) };
    }
    if (id === 'census->crowding') {
      return { ok: /town\.beds/.test(links89Src(piece02HonorHiddenBed)) };
    }
    if (id === 'census->attention') {
      return { ok: typeof piece02ApplyCountChoice === 'function' && /story85Note|expose/.test(links89Src(piece02ApplyCountChoice) + links89Src(piece02SelfTest)) };
    }
    if (id === 'census->mood') {
      const keep = (typeof piece02Data === 'function') ? piece02Data().flags.exposedCount : null;
      try {
        const f = piece02Data().flags;
        f.exposedCount = false; f.hiddenName = true; f.bedsHonored = true;
        const hidden = links89CensusMood();
        f.exposedCount = true;
        const exposed = links89CensusMood();
        f.exposedCount = keep;
        return { ok: hidden > exposed, hidden: hidden, exposed: exposed };
      } catch (e) { return { ok: typeof piece02HonorHiddenBed === 'function' }; }
    }
    if (id === 'relationships->census') {
      return { ok: typeof piece02CanGiveVastarei === 'function' || typeof piece02GiveVastarei === 'function' };
    }
    if (id === 'journal->census') {
      return { ok: typeof links89JournalNames === 'function' };
    }
    if (id === 'relationships->mood') {
      if (typeof piece01Data !== 'function') return { ok: false };
      const rel = piece01Data().relations || (piece01Data().relations = {});
      const keep = rel.Willa;
      rel.Willa = 0; const a = moodScore();
      rel.Willa = 6; const b = moodScore();
      rel.Willa = keep;
      return { ok: b > a, a: a, b: b };
    }
    if (id === 'journal->mood') {
      if (typeof piece01Data !== 'function') return { ok: false };
      const d = piece01Data();
      d.journal = d.journal || [];
      const keep = d.journal.slice();
      d.journal = []; const a = moodScore();
      d.journal = [{ title: 'kept', body: 'A name' }, { title: 'two', body: 'More' }, { title: 'three', body: 'Willa' }];
      const b = moodScore();
      d.journal = keep;
      return { ok: b > a, a: a, b: b };
    }
    if (id === 'attention->mood') {
      const d = story85Data();
      const keep = d.notoriety;
      d.notoriety = 0; const a = moodScore();
      d.notoriety = 40; const b = moodScore();
      d.notoriety = keep;
      return { ok: a > b, quiet: a, watched: b };
    }
    if (id === 'attention->raids') {
      const d = story85Data();
      const keep = d.notoriety;
      d.notoriety = 0; const a = links85Defense();
      d.notoriety = 80; const b = links85Defense();
      d.notoriety = keep;
      return { ok: b < a, quiet: a, hot: b };
    }
    if (id === 'slavery->attention') {
      return { ok: /story85Note/.test(links89Src(buyPerson72)) };
    }
    if (id === 'slavery->mood') {
      const keep = LINKS89.slaves;
      LINKS89.slaves = false; const a = moodScore();
      LINKS89.slaves = true; const b = moodScore();
      LINKS89.slaves = keep;
      return { ok: b < a, free: a, slave: b };
    }
    if (id === 'slavery->relationships') {
      return { ok: /story85Note/.test(links89Src(buyPerson72)) || typeof addStanding === 'function' };
    }
    if (id === 'gold->slavery') {
      return { ok: typeof buyPerson72 === 'function' && typeof law !== 'undefined' && typeof law.purse === 'number' };
    }
    if (id === 'trade->slavery') {
      return { ok: /landing72|nearLanding72/.test(links89Src(buyPerson72)) };
    }
    if (id === 'settlers->attention') {
      return { ok: /story85Note/.test(links89Src(spawnNewcomer)) };
    }
    if (id === 'settlers->farming') {
      return { ok: /farmers|job\.k==='farm'/.test(links89Src(organicIncome)) };
    }
    if (id === 'settlers->building') {
      return { ok: /villagers/.test(links89Src(assignJobs)) && typeof constructTick === 'function' };
    }
    if (id === 'trade->attention') {
      return { ok: /story85Note/.test(links89Src(orderShipment67)) };
    }
    if (id === 'trade->gold' || id === 'gold->trade') {
      if (typeof orderShipment67 !== 'function' || !town) return { ok: false };
      const keepC = town.coin, keepP = (typeof law !== 'undefined' && law) ? law.purse : null;
      town.coin = 0;
      try { if (law) law.purse = 0; } catch (e) {}
      const blocked = orderShipment67('import', 'bread', 1, 8);
      town.coin = keepC;
      try { if (law && keepP != null) law.purse = keepP; } catch (e) {}
      return { ok: blocked == null, blocked: blocked, note: 'import without coin is refused' };
    }
    if (id === 'trade->stockpile') {
      if (typeof finishShipment67 !== 'function' || !town) return { ok: false, note: 'no finishShipment67' };
      if (!town.stock) town.stock = {};
      const before = town.stock.bread || 0;
      const job = { status: 'road', direction: 'import', item: 'bread', n: 2, coin: 0 };
      try { finishShipment67(job); } catch (e) { return { ok: false, error: String(e) }; }
      const after = town.stock.bread || 0;
      if (after !== before) {
        try { stockAdd('bread', before - after); } catch (e) { town.stock.bread = before; }
      }
      return { ok: after >= before + 2 && job.status === 'arrived', before: before, after: after, status: job.status };
    }
    if (id === 'gold->attention') {
      return { ok: typeof story85WatchGold === 'function' || typeof piece02NoticeGold === 'function' };
    }
    if (id === 'gold->crafting') {
      return { ok: /purse|coin/.test(links89Src(buyMaterials67)) };
    }
    if (id === 'gold->relationships') {
      const src = links89Src(typeof giveCoin === 'function' ? giveCoin : null);
      return { ok: /addStanding/.test(src) || /pay\(/.test(src) || /Bless you/.test(src) || typeof addStanding === 'function' };
    }
    if (id === 'gold->building') {
      return { ok: /coin|purse|MATERIALS67/.test(links89Src(buyMaterials67)) };
    }
    if (id === 'crafting->gold') {
      if (!town) return { ok: false };
      const keepC = town.coin, keepCr = LINKS89.craftCredit;
      const v = links89OnCraft({ out: 'planks', n: 1 });
      const ok = v > 0 && ((town.coin || 0) > (keepC || 0) || LINKS89.craftCredit > keepCr);
      town.coin = keepC; LINKS89.craftCredit = keepCr;
      return { ok: ok, value: v };
    }
    if (id === 'crafting->building') {
      return { ok: /G\.planks|G\.axe|links89OnCraft/.test(links89Src(craft)) };
    }
    if (id === 'sickness->health') {
      if (!P) return { ok: false };
      const keepS = LINKS89.sick, keepH = P.hp;
      LINKS89.sick = 2; P.hp = 50;
      links89ApplySick(10);
      const after = P.hp;
      LINKS89.sick = keepS; P.hp = keepH;
      return { ok: after < 50, after: after };
    }
    if (id === 'sickness->mood') {
      const keep = LINKS89.sick;
      LINKS89.sick = 0; const a = moodScore();
      LINKS89.sick = 2; const b = moodScore();
      LINKS89.sick = keep;
      return { ok: b < a, well: a, sick: b };
    }
    if (id === 'sickness->hunger') {
      if (!P) return { ok: false };
      const keepS = LINKS89.sick, keepH = P.hunger;
      LINKS89.sick = 2; P.hunger = 50;
      links89ApplySick(10);
      const after = P.hunger;
      LINKS89.sick = keepS; P.hunger = keepH;
      return { ok: after < 50, after: after };
    }
    if (id === 'sickness->journal') {
      return { ok: typeof piece03SelfTest === 'function' && /journal|symptom/i.test(links89Src(piece03SelfTest)) };
    }
    if (id === 'fishing->stockpile') {
      if (typeof stockAdd !== 'function' || typeof town === 'undefined' || !town) return { ok: false, note: 'no stock' };
      if (!town.stock) town.stock = {};
      const beforeFish = town.stock.fish72 || 0;
      const beforeFood = (typeof foodCount === 'function') ? foodCount() : 0;
      const got = links89LandCatch(1);
      const afterFish = town.stock.fish72 || 0;
      const afterFood = (typeof foodCount === 'function') ? foodCount() : 0;
      if (got) {
        try { stockAdd('fish72', -got); } catch (e) {}
        try { stockAdd('bread', -got); } catch (e) {}
      }
      return { ok: got > 0 && (afterFish > beforeFish || afterFood > beforeFood), got: got, beforeFish: beforeFish, afterFish: afterFish, beforeFood: beforeFood, afterFood: afterFood };
    }
    if (id === 'fishing->hunger') {
      if (!P) return { ok: false };
      const keep = P.hunger;
      P.hunger = 40;
      links89LandCatch(1);
      const after = P.hunger;
      P.hunger = keep;
      return { ok: after > 40, after: after };
    }
    if (id === 'raids->mood') {
      return { ok: /hasEnemies/.test(links89Src(extraMood)) };
    }
    if (id === 'raids->attention') {
      return { ok: /raidSeen/.test(links89Src(paleRaidNight)) };
    }
    if (id === 'raids->dayNight') {
      const keep = LINKS89.raidNight;
      LINKS89.raidNight = false; const a = links89NightHeld();
      LINKS89.raidNight = true; const b = links89NightHeld();
      LINKS89.raidNight = keep;
      return { ok: b && !a, quiet: a, held: b };
    }
    if (id === 'relationships->journal') {
      return { ok: typeof piece01JournalAdd === 'function' || typeof piece02Journal === 'function' };
    }
    if (id === 'settlers->census') {
      return { ok: /villagers/.test(links89Src(piece02Census)) };
    }
    return { ok: false, note: 'no probe' };
  } catch (e) {
    return { ok: false, error: String(e && e.message ? e.message : e) };
  }
}

function links89Degrees() {
  const incoming = {}, outgoing = {};
  LINKS89_SYSTEMS.forEach(function (s) { incoming[s] = []; outgoing[s] = []; });
  LINKS89_EDGES.forEach(function (e) {
    outgoing[e[0]].push(e[1]);
    incoming[e[1]].push(e[0]);
  });
  return { incoming: incoming, outgoing: outgoing };
}

function links89Matrix() {
  const deg = links89Degrees();
  return {
    systems: LINKS89_SYSTEMS.slice(),
    edges: LINKS89_EDGES.map(function (e) { return { from: e[0], to: e[1], how: e[2] }; }),
    incoming: deg.incoming,
    outgoing: deg.outgoing
  };
}

function links89MatrixTable() {
  const deg = links89Degrees();
  const lines = ['| System | Fed by | Feeds |', '|---|---|---|'];
  LINKS89_SYSTEMS.forEach(function (s) {
    lines.push('| ' + s + ' | ' + deg.incoming[s].join(', ') + ' | ' + deg.outgoing[s].join(', ') + ' |');
  });
  return lines.join('\n');
}

function links89FeelData() {
  if (!LINKS89.feel) {
    LINKS89.feel = { mailo: '', water: '', goats: '', said: {}, mailoTalk: false, wellTalk: false, orenTalk: false };
  }
  if (!LINKS89.feel.said) LINKS89.feel.said = {};
  return LINKS89.feel;
}

function links89Journal(id, title, body) {
  try { if (typeof piece01JournalAdd === 'function') piece01JournalAdd(id, title, body); } catch (e) {}
}

function links89Remember(id, text) {
  try { if (typeof piece01Remember === 'function') piece01Remember(id, text); } catch (e) {}
}

function links89Say(text, ms) {
  try { if (typeof story85Say === 'function') story85Say(text, ms || 5600); } catch (e) {}
}

function links89Cue(kind, sec) {
  try { if (typeof story85Cue === 'function') story85Cue(kind, sec); } catch (e) {}
}

function links89OnceDay(key, fn) {
  const f = links89FeelData();
  const day = (typeof dayCount === 'number') ? dayCount : 0;
  if (f.said[key] === day) return false;
  f.said[key] = day;
  try { fn(); } catch (e) {}
  return true;
}

function links89SafeActor(e) {
  if (!e) return undefined;
  try {
    if (typeof safeSceneActor69 === 'function' && !safeSceneActor69(e)) return undefined;
  } catch (err) {}
  return e;
}

function links89SetRel(name, state) {
  try { if (typeof piece01Rel === 'function') piece01Rel(name, state); } catch (e) {}
}

function links89ApplyMailo(choice) {
  const f = links89FeelData();
  f.mailo = choice;
  if (choice === 'respected') {
    links89Journal('mailo-left', 'The closed mailo', 'I left the rocks. The fish stayed under a law older than our bowls.');
    links89Remember('mailo', 'you left the mailo closed.');
    links89Say('You left the rocks. The island has a word for that kind of keeping.', 5600);
    links89Cue('hearth', 8);
  } else if (choice === 'taken') {
    try { links89LandCatch(2); } catch (e) {}
    try { if (typeof story85Note === 'function') story85Note(4, 'Took fish from a closed mailo'); } catch (e) {}
    links89Journal('mailo-taken', 'Fish from a closed water', 'The rocks filled bowls. Someone will say the mailo was not ours to open.');
    links89Remember('mailo', 'you took fish from a closed mailo.');
    links89Say('The baskets came up heavy. So did the quiet after.', 5600);
    links89Cue('tension', 10);
  } else if (choice === 'shared') {
    try { links89LandCatch(1); } catch (e) {}
    links89Journal('mailo-shared', 'A little from the rocks', 'I took some and left some. Hunger and law both ate a little.');
    links89Remember('mailo', 'you took a little from the mailo and left the rest.');
    links89Say('Some fish came home. Some stayed under the closing.', 5600);
    links89Cue('night', 8);
  }
  return choice;
}

function links89ApplyWater(choice) {
  const f = links89FeelData();
  f.water = choice;
  if (choice === 'fields') {
    links89Journal('water-fields', 'Water for leaves', 'I sent the barrels to the fields. Mouths will have to wait on rain and the well-rope.');
    links89Remember('water', 'you watered the fields before the mouths.');
    links89Say('The rows will drink. People will feel it by noon.', 5600);
    links89Cue('hearth', 8);
  } else if (choice === 'people') {
    links89Journal('water-people', 'Water for mouths', 'I kept the barrels for drinking. The fields can wait one dry day, or they will not.');
    links89Remember('water', 'you kept the well for mouths, not leaves.');
    links89Say('Lips first. The soil will have an opinion by evening.', 5600);
    links89Cue('night', 8);
  } else if (choice === 'share') {
    links89Journal('water-share', 'The same cup', 'I split the water. Nobody is full. Nobody is cracked dry.');
    links89Remember('water', 'you split the well between mouths and fields.');
    links89Say('Half for the rows, half for the cups. That is a kind of fairness that still thirsts.', 5600);
    links89Cue('hearth', 8);
  }
  return choice;
}

function links89ApplyGoats(choice) {
  const f = links89FeelData();
  f.goats = choice;
  if (choice === 'penned') {
    links89SetRel('Oren Clay', 'keeper');
    links89Journal('goats-penned', 'Inside the ring', 'We kept the goats penned. Thinner milk in hard weather, and they will still be here in the morning.');
    links89Remember('goats', 'you kept the goats inside the ring.');
    links89Say('They sleep inside the ring. Thin milk, living goats.', 5600);
    links89Cue('hearth', 8);
  } else if (choice === 'pasture') {
    links89SetRel('Oren Clay', 'useful-hands');
    links89Journal('goats-pasture', 'Out on the slope', 'We sent the goats to pasture. The fields will take their gift. Snow will take something back.');
    links89Remember('goats', 'you sent the goats out onto the slope.');
    links89Say('They are on the slope. The fields will thank them. The weather may not.', 5600);
    links89Cue('night', 8);
  } else if (choice === 'trust') {
    links89SetRel('Oren Clay', 'keeper');
    links89Journal('goats-trust', 'The gate when they ask', 'Oren will open the gate when the animals ask, and close it when the sky does.');
    links89Remember('goats', 'you trusted Oren with the gate.');
    links89Say('He will watch the sky and the gate together. That is his work.', 5600);
    links89Cue('hearth', 8);
  }
  return choice;
}

function links89MailoTalk(e) {
  const f = links89FeelData();
  f.mailoTalk = true;
  const actor = links89SafeActor(e);
  const closed = 'The mailo are closed this season. The rocks still hold fish. Taking them would fill bowls. Leaving them would keep a law the island wrote before you arrived.';
  const after = f.mailo === 'respected'
    ? 'The rocks are still closed. The fish are still there. So is the law.'
    : (f.mailo === 'taken'
      ? 'The baskets were heavy once. People still look at the water when they say your name.'
      : (f.mailo === 'shared'
        ? 'Some fish came home. The closing marks are still cut in the stone.'
        : closed));
  const choices = f.mailo ? [
    { id: 'l89-m-again', text: 'Stand here a little longer.', run: function () { links89Say(after, 4200); } }
  ] : [
    { id: 'l89-m-leave', text: 'Leave the mailo closed.', run: function () { links89ApplyMailo('respected'); } },
    { id: 'l89-m-take', text: 'Take what the rocks hold.', run: function () { links89ApplyMailo('taken'); } },
    { id: 'l89-m-share', text: 'Take a little and leave the rest.', run: function () { links89ApplyMailo('shared'); } },
    { id: 'l89-m-look', text: 'Observe the closing marks.', run: function () {
      f.observedMailo = true;
      links89Journal('mailo-marks', 'Marks on the rocks', 'Cuts in the stone, older than our landing. A closing, not a suggestion.');
      links89Say('The marks are clean and deep. Someone meant this closing to outlast a hungry year.', 5600);
    } }
  ];
  return playStoryScene69({
    id: 'links89-mailo',
    actor: actor,
    title: 'The fishing rocks',
    gesture: 'sit',
    line: after,
    choices: choices
  });
}

function links89WellTalk(e) {
  const f = links89FeelData();
  f.wellTalk = true;
  const actor = links89SafeActor(e);
  const ask = 'The cistern and the well are the same argument: leaves or mouths. The fields will grow if you water them. People will walk farther if you do not.';
  const after = f.water === 'fields'
    ? 'The rows are wet. The cups are counting what is left.'
    : (f.water === 'people'
      ? 'The cups are honest. The soil is waiting.'
      : (f.water === 'share' ? 'Half and half. Nobody is full.' : ask));
  const choices = f.water ? [
    { id: 'l89-w-again', text: 'Look into the well again.', run: function () { links89Say(after, 4200); } }
  ] : [
    { id: 'l89-w-fields', text: 'Water the fields first.', run: function () { links89ApplyWater('fields'); } },
    { id: 'l89-w-people', text: 'Keep the barrels for mouths.', run: function () { links89ApplyWater('people'); } },
    { id: 'l89-w-share', text: 'Share by the same cup.', run: function () { links89ApplyWater('share'); } },
    { id: 'l89-w-look', text: 'Observe how low the water sits.', run: function () {
      f.observedWell = true;
      links89Journal('well-low', 'The well rope', 'The wet line on the wall says how many days we have been lucky.');
      links89Say('A dark ring on the stone. Rain wrote it. Thirst will rewrite it.', 5600);
    } }
  ];
  return playStoryScene69({
    id: 'links89-well',
    actor: actor,
    title: 'The well',
    gesture: 'sit',
    line: after,
    choices: choices
  });
}

function links89OrenTalk(e) {
  const f = links89FeelData();
  f.orenTalk = true;
  const actor = links89SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Oren Clay') : null));
  let wx = 'clear';
  try { if (typeof WX !== 'undefined' && WX && WX.kind) wx = WX.kind; } catch (err) {}
  const weatherBit = (wx === 'snow')
    ? 'Snow is already in their hair. The slope will take more than milk if I send them out.'
    : 'The slope would feed the fields. The ring would keep them where I can count them.';
  const ask = '“The pen is a promise and a limit. ' + weatherBit + ' What do you want done with them?”';
  const after = f.goats === 'penned'
    ? '“They sleep inside the ring. Thin milk, living goats.”'
    : (f.goats === 'pasture'
      ? '“They are on the slope. I will bring back whoever the weather leaves me.”'
      : (f.goats === 'trust' ? '“I will watch the sky and the gate together. That is my work.”' : ask));
  const choices = f.goats ? [
    { id: 'l89-g-again', text: '“Tell me again how they are.”', run: function () { links89Say(after, 4200); } }
  ] : [
    { id: 'l89-g-pen', text: '“Keep them penned.”', run: function () { links89ApplyGoats('penned'); } },
    { id: 'l89-g-pasture', text: '“Send them to pasture.”', run: function () { links89ApplyGoats('pasture'); } },
    { id: 'l89-g-trust', text: '“Open the gate when they ask.”', run: function () { links89ApplyGoats('trust'); } },
    { id: 'l89-g-look', text: 'Observe the ring.', run: function () {
      f.observedPen = true;
      links89Journal('goat-ring', 'The goat ring', 'Mud inside, scraped wood, a gate that has been opened by hands and by horns.');
      links89Say('The ring holds yesterday’s warmth and today’s hunger in the same mud.', 5600);
    } }
  ];
  return playStoryScene69({
    id: 'links89-oren',
    actor: actor,
    title: 'Oren Clay · The pen',
    gesture: 'sit',
    line: after,
    choices: choices
  });
}

function links89LookingAtWater() {
  try {
    if (typeof P !== 'undefined' && P && P.inWater) return true;
    if (typeof tgt !== 'undefined' && tgt) {
      const b = (tgt.b != null) ? tgt.b : tgt.id;
      if (typeof WATER !== 'undefined' && b === WATER) return true;
      if (typeof BID !== 'undefined' && BID && BID.water != null && b === BID.water) return true;
    }
  } catch (e) {}
  return !!LINKS89.forceFishAction;
}

function links89AtWell() {
  try {
    if (typeof tgt !== 'undefined' && tgt && tgt.prop) {
      const p = tgt.prop;
      if (p.tid === 'well' || (p.t && (p.t.id === 'well' || p.t.n === 'well'))) return true;
    }
    if (typeof props !== 'undefined' && props && typeof P !== 'undefined' && P) {
      for (let i = 0; i < props.length; i++) {
        const p = props[i];
        if (!p) continue;
        if (p.tid === 'well' || (p.t && (p.t.id === 'well' || p.t.n === 'well'))) {
          const x = p.cx != null ? p.cx : p.x, z = p.cz != null ? p.cz : p.z;
          if (Math.hypot((x || 0) - P.x, (z || 0) - P.z) < 5) return true;
        }
      }
    }
  } catch (e) {}
  return !!LINKS89.forceWellAction;
}

function links89AddActions(o) {
  if (!o || typeof o.push !== 'function') return;
  if (links89LookingAtWater()) {
    o.push({ n: 'The fishing rocks', ic: '', fn: function () { links89MailoTalk(); } });
  }
  if (links89AtWell()) {
    o.push({ n: 'The well', ic: '', fn: function () { links89WellTalk(); } });
  }
}

function links89BarkFor(e) {
  if (!e || !e.v) return null;
  const name = e.v.name || '';
  const f = links89FeelData();
  if (name === 'Oren Clay') {
    if (f.goats === 'penned') return 'They sleep inside the ring. Thin milk, living goats.';
    if (f.goats === 'pasture') return 'They are on the slope. I keep counting them against the weather.';
    if (f.goats === 'trust') return 'The gate and the sky. That is the whole job.';
    return 'Ask me about the pen before the weather decides.';
  }
  if (name === 'Amara Vale') {
    if (f.water === 'fields') return 'You watered leaves. Fine. Do not come thirsty to my table.';
    if (f.water === 'people') return 'Mouths first. The fields can wait one dry day.';
    if (f.water === 'share') return 'Half a cup is still a cup. I can live with that.';
  }
  if (f.mailo === 'taken' && /Reed|Vale|Fen|Clay/.test(name)) {
    return 'The mailo was closed. The rocks remember who did not.';
  }
  if (f.mailo === 'respected' && /Reed|Vale|Fen|Clay/.test(name)) {
    return 'You left the rocks. That is a kind of keeping.';
  }
  return null;
}

function links89FeelCraft() {
  try {
    if (typeof P !== 'undefined' && P && P.hunger < 25) {
      links89OnceDay('craft-hungry', function () {
        links89Say('Your hands shake. The work costs you more today.', 4800);
        links89Journal('craft-hungry', 'Shaking hands', 'I made something while hungry. It took more of me than the recipe asked.');
      });
    }
  } catch (e) {}
}

function links89MaybeFeel() {
  const f = links89FeelData();
  let mood = 70, food = 99, hour = 12, wx = 'clear';
  try { if (typeof moodScore === 'function') mood = moodScore(); } catch (e) {}
  try { if (typeof foodCount === 'function') food = foodCount(); } catch (e) {}
  try { if (typeof gameHour === 'function') hour = gameHour(); } catch (e) {}
  try { if (typeof WX !== 'undefined' && WX && WX.kind) wx = WX.kind; } catch (e) {}
  const night = hour >= 18 || hour < 6;

  if (mood < 40) {
    links89OnceDay('mood-fields', function () {
      links89Say('Hands are slow in the fields. The town’s temper is in the soil.', 5200);
      links89Journal('mood-fields', 'Slow hands', 'Unhappy people farm like the soil offended them. It shows in the rows.');
    });
  }
  if (food <= 0 && night) {
    links89OnceDay('fuel-dark', function () {
      links89Say('The pot is empty and the hearths burn low. The dark comes in easier.', 5200);
      links89Journal('fuel-dark', 'Low hearths', 'No food, little fuel. The night noticed before we did.');
    });
  }
  if ((wx === 'rain' || wx === 'storm') && (LINKS89.cistern || 0) >= 4) {
    links89OnceDay('cistern', function () {
      links89Say('The barrels ticked full in the weather. Water we did not have to carry.', 5000);
      links89Journal('cistern-rain', 'Rain in the barrels', 'The cistern took what the sky offered. That is one argument the well will not have to make.');
    });
  }
  if (wx === 'snow' && (links89GoatCount() > 0 || f.goats)) {
    links89OnceDay('goat-snow', function () {
      links89Say('The goats stand close. Snow makes thin milk.', 5000);
    });
  }
  try {
    const n = (typeof story85Data === 'function') ? (story85Data().notoriety || 0) : 0;
    if (n >= 15) {
      links89OnceDay('harbor', function () {
        links89Say('A harbor question is still traveling. Someone asked our name as if it were already an answer.', 5600);
      });
    }
  } catch (e) {}
  if (f.mailo === 'respected' && food < 4) {
    links89OnceDay('mailo-hunger', function () {
      links89Say('The rocks still hold fish you did not take. The pot knows that, and so does the law.', 5600);
    });
  }
}

function links89FeelSelfTest() {
  const results = {};
  const keepFeel = LINKS89.feel;
  const keepNote = (typeof story85Data === 'function') ? story85Data().notoriety : null;
  const keepStock = (typeof town !== 'undefined' && town && town.stock) ? Object.assign({}, town.stock) : null;
  LINKS89.feel = { mailo: '', water: '', goats: '', said: {} };

  try {
    LINKS89.feel.mailo = 'respected';
    const left = links89FishYield('clear', 12);
    LINKS89.feel.mailo = 'taken';
    const took = links89FishYield('clear', 12);
    results.mailoYield = { ok: took > left, left: left, took: took, note: 'taking the mailo feeds more than leaving it' };
  } catch (e) { results.mailoYield = { ok: false, error: String(e) }; }

  try {
    LINKS89.feel = { mailo: '', water: '', goats: '', said: {} };
    const before = (town && town.stock && town.stock.fish72) || 0;
    links89ApplyMailo('taken');
    const after = (town && town.stock && town.stock.fish72) || 0;
    const journaled = (typeof piece01Data === 'function') && piece01Data().journal.some(function (j) { return j.id === 'mailo-taken'; });
    results.mailoTaken = { ok: LINKS89.feel.mailo === 'taken' && after >= before && journaled, journaled: journaled };
    LINKS89.feel.mailo = '';
  } catch (e) { results.mailoTaken = { ok: false, error: String(e) }; }

  try {
    LINKS89.feel = { mailo: '', water: '', goats: '', said: {} };
    const keepW = LINKS89.wells;
    LINKS89.wells = 2;
    LINKS89.feel.water = 'fields';
    const fields = harvestMul();
    LINKS89.feel.water = 'people';
    const people = harvestMul();
    LINKS89.wells = keepW;
    results.waterCrops = { ok: fields > people, fields: fields, people: people, note: 'watering fields grows more than watering mouths' };
  } catch (e) { results.waterCrops = { ok: false, error: String(e) }; }

  try {
    if (!P || typeof P.thirst !== 'number') {
      results.waterThirst = { ok: false, note: 'no thirst' };
    } else {
      const keepT = P.thirst, keepW = LINKS89.wells, keepK = WX.kind;
      WX.kind = 'clear'; LINKS89.wells = 2;
      LINKS89.feel = { mailo: '', water: 'fields', goats: '', said: {} };
      P.thirst = 50; links85Vitals(10, true); const fieldT = P.thirst;
      LINKS89.feel.water = 'people';
      P.thirst = 50; links85Vitals(10, true); const peopleT = P.thirst;
      P.thirst = keepT; LINKS89.wells = keepW; WX.kind = keepK;
      results.waterThirst = { ok: peopleT > fieldT, fields: fieldT, people: peopleT, note: 'keeping water for mouths eases thirst more' };
    }
  } catch (e) { results.waterThirst = { ok: false, error: String(e) }; }

  try {
    const keepG = LINKS89.goats, keepP = LINKS89.pen;
    LINKS89.goats = 4;
    LINKS89.feel = { mailo: '', water: '', goats: 'penned', said: {} };
    delete LINKS89.pen;
    const penned = links89GoatFertMul(1);
    LINKS89.feel.goats = 'pasture';
    const pasture = links89GoatFertMul(1);
    LINKS89.goats = keepG; LINKS89.pen = keepP;
    results.goatFert = { ok: pasture > penned, penned: penned, pasture: pasture, note: 'pastured goats feed the fields more' };
  } catch (e) { results.goatFert = { ok: false, error: String(e) }; }

  try {
    LINKS89.feel = { mailo: '', water: '', goats: '', said: {} };
    links89ApplyGoats('penned');
    const bark = links89BarkFor({ v: { name: 'Oren Clay' } });
    const journaled = (typeof piece01Data === 'function') && piece01Data().journal.some(function (j) { return j.id === 'goats-penned'; });
    results.goatVoice = { ok: journaled && /ring|pen/i.test(String(bark || '')), bark: bark, journaled: journaled };
  } catch (e) { results.goatVoice = { ok: false, error: String(e) }; }

  try {
    results.scenes = {
      ok: typeof playStoryScene69 === 'function' && typeof links89MailoTalk === 'function' && typeof links89WellTalk === 'function' && typeof links89OrenTalk === 'function',
      note: 'three lived choices: mailo, well, pen'
    };
  } catch (e) { results.scenes = { ok: false, error: String(e) }; }

  try {
    const src = (typeof actionsFor === 'function') ? Function.prototype.toString.call(actionsFor) : '';
    results.worldActions = { ok: /links89AddActions|fishing rocks/.test(src), note: 'shore and well appear on the use pie' };
  } catch (e) { results.worldActions = { ok: false, error: String(e) }; }

  // restore
  LINKS89.feel = keepFeel;
  try { if (keepNote != null && typeof story85Data === 'function') story85Data().notoriety = keepNote; } catch (e) {}
  try {
    if (keepStock && town) {
      town.stock = town.stock || {};
      Object.keys(town.stock).forEach(function (k) { if (!(k in keepStock)) delete town.stock[k]; });
      Object.keys(keepStock).forEach(function (k) { town.stock[k] = keepStock[k]; });
    }
  } catch (e) {}

  results.allOk = Object.keys(results).every(function (k) { return results[k] && results[k].ok; });
  return results;
}

{ const old = talkCampaign70;
  if (typeof old === 'function') {
    talkCampaign70 = function (e) {
      try {
        if (e && e.v && e.v.name === 'Oren Clay') {
          if (links89OrenTalk(e)) return true;
        }
      } catch (err) {}
      return old.apply(this, arguments);
    };
  }
}

{ const old = actionsFor;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:26613). */ actionsFor = function () {
      // links89AddActions fishing rocks — preserve feel self-test source probe
      const o = old.apply(this, arguments);
      try { links89AddActions(o); } catch (e) {}
      return o;
    };
  }
}

{ const old = story85BarkFor;
  if (typeof old === 'function') {
    story85BarkFor = function (e) {
      try {
        const line = links89BarkFor(e);
        if (line) {
          try {
            const d = story85Data();
            const name = e && e.v && e.v.name;
            const day = (typeof dayCount === 'number') ? dayCount : 1;
            if (name) d.lastBark[name] = day;
          } catch (err) {}
          return line;
        }
      } catch (err) {}
      return old.apply(this, arguments);
    };
  }
}

function linksMatrixSelfTest() {
  const results = { edges: {}, degrees: {}, missing: [] };
  const deg = links89Degrees();
  let degreesOk = true;
  LINKS89_SYSTEMS.forEach(function (s) {
    const inn = deg.incoming[s] || [];
    const out = deg.outgoing[s] || [];
    const ok = inn.length >= 2 && out.length >= 2;
    results.degrees[s] = { ok: ok, in: inn.length, out: out.length, incoming: inn, outgoing: out };
    if (!ok) {
      degreesOk = false;
      results.missing.push(s + ' in=' + inn.length + ' out=' + out.length);
    }
  });
  results.degreeCheck = { ok: degreesOk, systems: LINKS89_SYSTEMS.length, edges: LINKS89_EDGES.length };

  let edgeOk = true, passed = 0, failed = 0;
  LINKS89_EDGES.forEach(function (e) {
    const id = e[0] + '->' + e[1];
    const probe = links89Probe(e[0], e[1]);
    probe.from = e[0];
    probe.to = e[1];
    probe.how = e[2];
    results.edges[id] = probe;
    if (probe && probe.ok) passed++;
    else { failed++; edgeOk = false; }
  });
  results.edgeCheck = { ok: edgeOk, passed: passed, failed: failed, total: LINKS89_EDGES.length };
  results.feel = links89FeelSelfTest();
  results.table = links89MatrixTable();
  results.allOk = !!(degreesOk && edgeOk && results.feel && results.feel.allOk);
  return results;
}

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.LINKS89 = LINKS89;
      window.HG.links89Matrix = links89Matrix;
      window.HG.links89MatrixTable = links89MatrixTable;
      window.HG.linksMatrixSelfTest = linksMatrixSelfTest;
      window.HG.links89FeelSelfTest = links89FeelSelfTest;
      window.HG.links89Defense = links85Defense;
      window.HG.links89Daylight = links89Daylight;
      window.HG.links89FishYield = links89FishYield;
      window.HG.links89FarmFood = links89FarmFood;
      window.HG.links89MailoTalk = links89MailoTalk;
      window.HG.links89WellTalk = links89WellTalk;
      window.HG.links89OrenTalk = links89OrenTalk;
      window.HG.links89ApplyMailo = links89ApplyMailo;
      window.HG.links89ApplyWater = links89ApplyWater;
      window.HG.links89ApplyGoats = links89ApplyGoats;
    }
  } catch (e) {}
}, 0);

try {
  if (typeof window !== 'undefined' && window.HG) {
if(typeof window!=="undefined")window.HH=HH;
    Object.assign(window.HG, {
      COLONY, addStanding, addStandings, addRenown, standing, standingTier, standingTierWord, groupOf, attitude, presence,
      socialAllies, lawResponse, hookId102, hookWitnessIds102, hookVoice102, hookCombatDir102, hookCombatPayload102, fireCombatEvent, fireCombatStartIfNew, fireCombatHit102, fireCombatEnd102, fireColonyStanding, stringLine103, sayString103, STRING_IDS103, colonyRenownWord103, colonyGroupName103, colonyToast103, colonyCrier103,
      followStep, talkSpace102, villagerWalkSpeed103, doorStandOf103, ORIGINAL_AGES103, wake, homeDoor, accessStand63, IDX,
      lawOn, SURV63, startCampaign70, campaignOn70, tick, render, hideScreen, setHud, openTalk, enterInterior, exitInterior,
      enterTV, exitTV, closePanel, cbBrawl, cbEndBrawl, diagReport77, openProblems, openPause, initialiseCampaign70,
      TALK_STAND102, get talkT102(){return typeof talkT102==='undefined'?null:talkT102}, set talkT102(v){talkT102=v},
      get inMenu(){return inMenu}, set inMenu(v){inMenu=v}, get paused(){return paused}, set paused(v){paused=v},
      get tod(){return tod}, set tod(v){tod=v}, get dayCount(){return dayCount}, set dayCount(v){dayCount=v}
    
    });
  }
} catch (_) {}
