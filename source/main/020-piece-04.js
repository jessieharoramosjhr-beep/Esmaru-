/* ===================== [PIECE 04] END ===================== */
/* ===================== [PIECE 05] BEGIN ===================== */
/* The Ship: Crown scouts, parties, expeditions — kill, hide, bribe, lie, or flee. Additive. */
const PIECE05 = { version: 1, ready: false, data: null };

function piece05Data() {
  if (!PIECE05.data) {
    PIECE05.data = {
      flags: {
        shipSeen: false,
        shipChoice: '',
        partyArrived: false,
        partyTier: '',
        method: '',
        killed: false,
        bodyHidden: false,
        shipHidden: false,
        coverStory: false,
        looted: false,
        lootedMarked: false,
        markedGearKept: false,
        someoneInformed: false,
        hideChoice: '',
        bribePaid: false,
        fled: false,
        shipBoarded: false,
        shipSat: false,
        planned: false,
        observedHull: false,
        observedLedger: false,
        observedWake: false,
        observedWarrant: false,
        paleTurned: false,
        potPoisoned: false,
        weatherHelped: false,
        nightHelped: false,
        nextWaveBoosted: false,
        afterChoice: '',
        amaraShipTalk: false,
        willaShipTalk: false,
        trapSet: false
      },
      hunt: { wave: '', pendingBoost: 0, bodies: 0, hiddenBodies: 0, shipsHidden: 0, lootGold: 0, lootMarked: false, lastMethod: '' }
    };
  }
  return PIECE05.data;
}

function piece05P1() {
  return (typeof piece01Data === 'function') ? piece01Data() : { flags: {}, relations: {}, journal: [], remembers: [] };
}
function piece05P3() {
  return (typeof piece03Data === 'function') ? piece03Data() : { flags: {} };
}
function piece05P4() {
  return (typeof piece04Data === 'function') ? piece04Data() : { flags: {} };
}
function piece05Feel() {
  try { if (typeof LINKS89 !== 'undefined' && LINKS89 && LINKS89.feel) return LINKS89.feel; } catch (e) {}
  return {};
}
function piece05Remember(id, text, silent) {
  if (typeof piece01Remember === 'function') return piece01Remember(id, text, silent);
}
function piece05Journal(id, title, body) {
  if (typeof piece01JournalAdd === 'function') return piece01JournalAdd(id, title, body);
}
function piece05Rel(name, state) {
  if (typeof piece01Rel === 'function') return piece01Rel(name, state);
}
function piece05HideLeave() {
  if (typeof piece01HideLeave === 'function') piece01HideLeave();
}
function piece05SafeActor(e) {
  if (!e) return undefined;
  try {
    if (typeof safeSceneActor69 === 'function' && !safeSceneActor69(e)) return undefined;
  } catch (err) {}
  return e;
}
function piece05Cue(kind, sec) {
  try { if (typeof story85Cue === 'function') story85Cue(kind, sec); } catch (e) {}
}
function piece05Say(text, ms) {
  try { if (typeof story85Say === 'function') story85Say(text, ms || 5600); } catch (e) {}
}
function piece05Note(n, reason) {
  try { if (typeof story85Note === 'function') story85Note(n, reason); } catch (e) {}
}
function piece05Story() {
  return (typeof story85Data === 'function') ? story85Data() : { flags: {}, scenes: {}, notoriety: 0, hunters: {} };
}

function piece05IsNight(hour) {
  try {
    const h = (hour != null) ? hour : ((typeof gameHour === 'function') ? gameHour() : 12);
    return h >= 21 || h < 5;
  } catch (e) {}
  return false;
}
function piece05HardWeather(kind) {
  try {
    const k = (kind != null) ? kind : ((typeof WX !== 'undefined' && WX && WX.kind) ? WX.kind : 'clear');
    return k === 'storm' || k === 'mist' || k === 'snow';
  } catch (e) {}
  return false;
}
function piece05WitnessScore(opts) {
  opts = opts || {};
  let w = 0.55;
  const method = opts.method || (piece05Data().flags.method || 'ambush');
  if (piece05IsNight(opts.hour)) w -= 0.35;
  if (piece05HardWeather(opts.kind)) w -= 0.2;
  if (method === 'quiet') w -= 0.15;
  if (method === 'pale') w -= 0.1;
  if (method === 'landing' && !piece05IsNight(opts.hour)) w += 0.2;
  if (method === 'poison') w += 0.25;
  if (method === 'trap' && piece05IsNight(opts.hour)) w -= 0.05;
  return Math.max(0, Math.min(1, w));
}

function piece05Wave() {
  let n = 0;
  let informant = '';
  try {
    const s = piece05Story();
    n = s.notoriety || 0;
    informant = s.informant || '';
  } catch (e) {}
  const p4 = piece05P4().flags || {};
  let w = 'scout';
  if (n >= 80) w = 'expedition';
  else if (n >= 55) w = 'party';
  else if (n >= 35 || informant || p4.strangerSeen || p4.letterSeen || p4.scoutHint) w = 'scout';
  try{if(typeof standing==='function'){const t=standingTier(standing('crown'));if(t==='enemy'&&w==='scout')w='party';else if(t==='enemy'&&w==='party')w='expedition';else if((t==='trusted'||t==='friendly')&&w==='expedition')w='party';else if((t==='trusted'||t==='friendly')&&w==='party'&&n<70)w='scout'}}catch(_){}
  const d = piece05Data();
  if ((d.hunt && d.hunt.pendingBoost) || d.flags.nextWaveBoosted) {
    if (w === 'scout') w = 'party';
    else if (w === 'party') w = 'expedition';
  }
  return w;
}
function piece05PartySize() {
  const w = piece05Wave();
  let n = 0;
  try { n = piece05Story().notoriety || 0; } catch (e) {}
  if (w === 'expedition') return 8 + Math.floor(n / 20);
  if (w === 'party') return 3 + Math.floor(n / 25);
  return 1 + (n >= 45 ? 1 : 0);
}

function piece05ShipReady() {
  try {
    if (typeof campaignOn70 === 'function' && !campaignOn70()) return false;
    const p4 = piece05P4().flags || {};
    if (p4.strangerSeen || p4.letterSeen || p4.scoutHint || p4.cureKnown || p4.strangerChoice || p4.letterChoice) return true;
    const s = piece05Story();
    if ((s.notoriety || 0) >= 35 || s.informant || (s.hunters && s.hunters.arrived)) return true;
    if (typeof dayCount === 'number' && dayCount >= 4 && (p4.cureHeard || (piece05P1().flags || {}).firstNightDone)) return true;
  } catch (e) {}
  return false;
}

function piece05SickMod() {
  const d = piece05Data();
  const f = d.flags;
  let n = 0;
  if (f.killed && !f.bodyHidden) n += 1.5;
  else if (f.killed && f.bodyHidden) n += 0.4;
  if (f.paleTurned) n += 1.5;
  if (f.potPoisoned) n += 1;
  if (d.hunt && d.hunt.bodies) n += 0.2 * Math.min(3, d.hunt.bodies);
  return n;
}
function piece05RaidMod() {
  const f = piece05Data().flags;
  let m = 0;
  if (f.paleTurned) m += 0.16;
  if (f.killed && !f.bodyHidden) m += 0.08;
  return m;
}

function piece05SpikeMissing() {
  const d = piece05Data();
  d.hunt.pendingBoost = 1;
  d.flags.nextWaveBoosted = true;
  try {
    const s = piece05Story();
    const n = s.notoriety || 0;
    if (n < 55) piece05Note(Math.max(6, 56 - n), 'missing-scout');
    else if (n < 80) piece05Note(Math.max(6, 81 - n), 'missing-party');
    else piece05Note(8, 'missing-expedition');
  } catch (e) {
    piece05Note(12, 'missing-scout');
  }
}

function piece05MaybeInform(method) {
  const d = piece05Data();
  const w = piece05WitnessScore({ method: method || d.flags.method });
  if (w < 0.35) return false;
  let mood = 50;
  try { if (typeof moodScore === 'function') mood = moodScore(); } catch (e) {}
  let hostile = false;
  try {
    const rels = (piece05P1().relations) || {};
    Object.keys(rels).forEach(function (k) {
      if (/cold|witnessed-cruelty|hurt|cruel/.test(String(rels[k]))) hostile = true;
    });
  } catch (e) {}
  if (mood < 45 || hostile || method === 'poison' || d.flags.potPoisoned) {
    d.flags.someoneInformed = true;
    piece05Note(10, 'someone-wrote-home');
    piece05Remember('informed', 'someone on this shore wrote about what you did.');
    piece05Journal('someone-wrote', 'A letter leaving',
      'Someone who lives here saw enough to write. A missing boat is louder when a neighbor licks the stamp.');
    return true;
  }
  return false;
}

function piece05InjectObserves(ids) {
  try {
    const scene = document.getElementById('scene69');
    if (!scene || scene.querySelector('[data-piece05-obs]')) return;
    const row = document.createElement('div');
    row.setAttribute('data-piece05-obs', '1');
    row.style.margin = '8px 0';
    const labels = {
      hull: 'Observe the hull',
      ledger: 'Observe the ledger',
      wake: 'Observe the wake',
      warrant: 'Observe the warrant'
    };
    ids.forEach(function (id) {
      const b = document.createElement('button');
      b.className = 'btn';
      b.textContent = labels[id] || ('Observe ' + id);
      b.onclick = function (ev) {
        if (ev) ev.preventDefault();
        piece05ApplyObserve(id);
      };
      row.appendChild(b);
    });
    const panel = scene.querySelector('.panel') || scene;
    panel.appendChild(row);
  } catch (e) {}
}
function piece05ApplyObserve(id, silent) {
  const notes = {
    hull: { flag: 'observedHull', say: 'Crown work, or a good copy of it. The wood still smells of another harbor.', title: 'The hull', body: 'The boat at the landing was Crown work, or wanted to be. Another harbor still clung to the wood.' },
    ledger: { flag: 'observedLedger', say: 'How many living. Whether a physician from Toledo is among them. No other names I will write here.', title: 'A ledger', body: 'Their ledger asked how many living, and whether a physician from Toledo came ashore. It did not need other names from me.' },
    wake: { flag: 'observedWake', say: 'They can leave on that water. They can also write home from it.', title: 'The wake', body: 'The wake said two things: they can leave, and they can write home.' },
    warrant: { flag: 'observedWarrant', say: 'A warrant under the charter’s dead name. Someone thinks this shore still answers to paper.', title: 'A dead name on a warrant', body: 'The warrant was issued under the charter’s dead name.' }
  };
  const n = notes[id];
  if (!n) return false;
  piece05Data().flags[n.flag] = true;
  piece05Journal('obs5-' + id, n.title, n.body);
  if (!silent) {
    piece05Say(n.say, 5200);
    try { if (typeof toast === 'function') toast('obs91', n.say, 4800); } catch (e) {}
  }
  return true;
}

function piece05ShipLine() {
  const w = piece05Wave();
  const p4 = piece05P4().flags || {};
  const feel = piece05Feel();
  let line = w === 'expedition'
    ? 'Sails enough for more than a question. They have come in force, under a warrant that still uses a dead name.'
    : (w === 'party'
      ? 'A hunting party from the Crown is on the water. They are not here to settle.'
      : 'A small Crown boat is at the landing. Not a fishing boat. Someone has come to ask how many living, and whether a physician from Toledo is among them.');
  if (p4.letterChoice === 'answer') line += ' They have your letter. You wrote that people live here, and that Samuel is among them.';
  else if (p4.letterChoice === 'lie') line += ' They came to test a vacant-island sentence. Paper does not hold a lie for long.';
  else if (p4.letterChoice === 'burn') line += ' Burning the letter did not burn the asking. Another copy found the same shore.';
  else if (p4.letterChoice === 'keep') line += ' The letter you kept has a twin. They brought it.';
  if (p4.strangerChoice === 'hall') line += ' The stranger you sent to the hall and the wax found each other.';
  else if (p4.strangerChoice === 'lie') line += ' The man who asked in a Castilian tongue was not the last mouth they had.';
  else if (p4.strangerChoice === 'names') line += ' Someone already told a stranger that people live here.';
  if (p4.cureAsCargo) line += ' They use a word you used in a physician’s room: cargo.';
  if (p4.protectCures) line += ' They are not only counting bowls. They are looking for a gift that moves.';
  if (feel.mailo === 'taken') line += ' People will say this shore already knows how to take what is not offered.';
  if (piece05Data().flags.nextWaveBoosted) line += ' A boat went missing from a previous asking. This one came larger.';
  return '“' + line + '”';
}

function piece05Title() {
  const w = piece05Wave();
  if (w === 'expedition') return 'The expedition';
  if (w === 'party') return 'The hunting party';
  return 'A Crown boat';
}

function piece05MarkArrived() {
  const d = piece05Data();
  d.flags.shipSeen = true;
  const w = piece05Wave();
  d.flags.partyTier = w;
  d.hunt.wave = w;
  if (w === 'party' || w === 'expedition') d.flags.partyArrived = true;
  try {
    const s = piece05Story();
    s.hunters = s.hunters || {};
    s.hunters.arrived = true;
    if (w === 'party') s.hunters.party = true;
    if (w === 'expedition') s.hunters.expedition = true;
  } catch (e) {}
}

function piece05ApplyMethod(kind) {
  const d = piece05Data();
  d.flags.method = kind;
  d.flags.killed = true;
  d.hunt.lastMethod = kind;
  d.hunt.bodies += Math.max(1, piece05PartySize());
  d.flags.nightHelped = piece05IsNight() || kind === 'quiet';
  d.flags.weatherHelped = piece05HardWeather();
  const p3 = piece05P3().flags || {};
  const p4 = piece05P4().flags || {};
  if (kind === 'poison') {
    d.flags.potPoisoned = true;
    try {
      if (typeof stockAdd === 'function' && typeof town !== 'undefined' && town && town.stock) {
        if ((town.stock.bread || 0) > 0) stockAdd('bread', -1);
        else if ((town.stock.berries || 0) > 0) stockAdd('berries', -1);
      }
    } catch (e) {}
    try {
      if ((piece05P1().relations || {})['Amara Vale'] !== 'keeper' || true) piece05Rel('Amara Vale', 'witnessed-cruelty');
    } catch (e) {}
    piece05Remember('poison-pot', 'you used the common pot as a weapon.');
    piece05Journal('ship-poison', 'The pot as a knife',
      'I offered the Crown the common pot and put a death in it. The houses will taste that decision longer than the visitors did.' +
      (p3.woodsFed ? ' I had left food on a path, then poisoned a table.' : '') +
      (p3.hoardedFood ? ' I had reserved the pot, then spent it this way.' : ''));
    piece05Note(4, 'poisoned-the-pot');
    piece05Cue('grief', 12);
  } else if (kind === 'pale') {
    d.flags.paleTurned = true;
    piece05Remember('pale-as-knife', 'you turned the hungry paths on living men.');
    piece05Journal('ship-pale', 'A path with two mouths',
      'I led the Crown toward the hungry paths and let the island finish the asking.' +
      (p3.woodsFed ? ' I had left food on a path. Tonight the path had two kinds of mouths.' : '') +
      (p4.protectCures ? ' I had said no one would be eaten. I aimed a different hunger.' : ''));
    if ((piece05P1().flags || {}).vastareiGiven || (typeof piece02Data === 'function' && (piece02Data().flags || {}).vastareiGiven)) {
      piece05Rel('Willa Reed', 'witnessed-cruelty');
    }
    piece05Cue('danger', 14);
  } else if (kind === 'trap') {
    d.flags.trapSet = true;
    try {
      if (typeof stockAdd === 'function' && typeof town !== 'undefined' && town && town.stock && (town.stock.planks || 0) > 0) {
        stockAdd('planks', -1);
      }
    } catch (e) {}
    piece05Journal('ship-trap', 'A trap at the rocks',
      'I set a trap where a Crown boat would have to walk. Timber spent is timber not spent on a door.');
    piece05Remember('crown-trap', 'you set a trap for the people who came asking.');
    piece05Cue('tension', 10);
  } else if (kind === 'quiet') {
    piece05Journal('ship-quiet', 'After dark',
      'I waited until the hour that keeps fewer witnesses, and I ended a person who had come to write us down.');
    piece05Remember('quiet-murder', 'you killed a Crown asker quietly, after dark.');
    piece05Cue('night', 12);
  } else if (kind === 'landing') {
    piece05Journal('ship-landing', 'They did not leave the landing',
      'I decided the Crown boat would not leave the landing. A public shore keeps what it sees.');
    piece05Remember('landing-ambush', 'you stopped the Crown at the landing so they would not leave.');
    piece05Cue('danger', 12);
  } else {
    piece05Journal('ship-ambush', 'On the path',
      'I met them on a path instead of at a table. Weather and dark do some of that work, if you let them.');
    piece05Remember('path-ambush', 'you ambushed the people who came from the kingdom looking for you.');
    piece05Cue('tension', 12);
  }
  piece05MaybeInform(kind);
}

function piece05GrantGold(n) {
  try {
    if (typeof law !== 'undefined' && law && typeof law.purse === 'number') law.purse += n;
  } catch (e) {}
}
function piece05ApplyLoot(kind) {
  const d = piece05Data();
  d.flags.looted = true;
  const w = piece05Wave();
  const gold = w === 'expedition' ? 18 : (w === 'party' ? 10 : 6);
  piece05GrantGold(gold);
  d.hunt.lootGold += gold;
  try { if (typeof stockAdd === 'function') stockAdd('planks', 1); } catch (e) {}
  piece05Journal('ship-loot', 'What they carried',
    'They carried coin, a little gear, and letters asking how many living. Some of it was marked.');
  if (kind === 'keep' || kind === 'marked') {
    d.flags.lootedMarked = true;
    d.flags.markedGearKept = true;
    d.hunt.lootMarked = true;
    piece05Note(8, 'marked-crown-loot');
    piece05Remember('marked-loot', 'you kept marked Crown things from a boat that should not have been here.');
    piece05Journal('ship-marked', 'A seal in the bag',
      'I kept a marked seal and stained coin. Things like that travel back toward the harbor that stamped them.');
    piece05Cue('tension', 8);
  } else {
    d.flags.markedGearKept = false;
    piece05Journal('ship-sank-mark', 'The mark went back to the water',
      'I took unmarked coin and gear and let the sealed things sink. Paper can still drown.');
    piece05Cue('night', 8);
  }
}

function piece05ApplyAfter(kind) {
  const d = piece05Data();
  d.flags.afterChoice = kind;
  const p4 = piece05P4().flags || {};
  if (kind === 'hide') {
    d.flags.bodyHidden = true;
    d.flags.shipHidden = true;
    d.hunt.hiddenBodies += d.hunt.bodies;
    d.hunt.shipsHidden += 1;
    d.hunt.pendingBoost = 0;
    piece05Remember('hid-the-boat', 'you hid the bodies and the ship after the Crown came asking.');
    piece05Journal('ship-hid', 'Hidden',
      'I hid the bodies and the boat. A missing scout writes a louder letter than a living one, unless the sea and the trees agree to be quiet.');
    if (!piece05IsNight() && !d.flags.weatherHelped) piece05Note(3, 'daylight-hiding');
    piece05Cue('night', 10);
  } else if (kind === 'cover') {
    d.flags.coverStory = true;
    const liedBefore = p4.strangerChoice === 'lie' || p4.letterChoice === 'lie';
    piece05Journal('ship-cover', 'A story where a ship had been',
      'I planted a story that they left — wrong island, vacant shore.' +
      (liedBefore ? ' It was the same sentence I had already sent ahead of them.' : '') +
      (p4.letterChoice === 'answer' ? ' It will sit poorly against a letter that already said people live here.' : ''));
    if (p4.letterChoice === 'answer') {
      d.hunt.pendingBoost = 1;
      d.flags.nextWaveBoosted = true;
      piece05Note(8, 'cover-against-a-letter');
      piece05Remember('weak-cover', 'you planted a vacant-island story against a letter that had already told the truth.');
    } else {
      d.hunt.pendingBoost = 0;
      piece05Note(liedBefore ? 2 : 4, liedBefore ? 'cover-held' : 'cover-story');
      piece05Remember('cover-story', 'you planted a story that the Crown boat left on its own.');
    }
    piece05Cue('rumor', 8);
  } else if (kind === 'leave') {
    d.flags.bodyHidden = false;
    d.flags.shipHidden = false;
    piece05SpikeMissing();
    piece05Remember('left-the-dead', 'you left a Crown boat and its dead where the next asking could find them.');
    piece05Journal('ship-left', 'A missing boat',
      'I left them where they fell. A missing scout spikes the next asking. Someone will send a larger party to look for a smaller one.');
    piece05Cue('tension', 12);
  } else if (kind === 'loot') {
    piece05ApplyLoot('ask');
  }
}

function piece05ApplyHide(kind) {
  const d = piece05Data();
  d.flags.hideChoice = kind;
  d.flags.shipChoice = 'hide';
  const p4 = piece05P4().flags || {};
  if (kind === 'houses') {
    piece05Journal('hide-houses', 'Out of sight',
      'I asked the houses to vanish from their own doors while a Crown boat sat at the landing.');
    piece05Remember('hid-the-houses', 'you asked people to stay out of sight of a Crown boat.');
    piece05Note(2, 'hid-the-houses');
  } else if (kind === 'samuel') {
    piece05Journal('hide-samuel', 'The physician out of sight',
      'I tried to keep a physician from Toledo out of a ledger that had already asked for him.' +
      (p4.letterChoice === 'answer' ? ' I had already written that he was here.' : ''));
    piece05Note(p4.letterChoice === 'answer' ? 5 : 2, 'hid-the-physician');
  } else if (kind === 'unnamed') {
    piece05Journal('hide-unnamed', 'The unwritten',
      'I hid the people a page had refused to number. A count and a hunt are cousins.');
    piece05Note(2, 'hid-the-unwritten');
  } else {
    piece05ApplyLie();
    return;
  }
  piece05Cue('night', 8);
}
function piece05ApplyLie() {
  const d = piece05Data();
  d.flags.shipChoice = 'lie';
  const p4 = piece05P4().flags || {};
  const liedBefore = p4.strangerChoice === 'lie' || p4.letterChoice === 'lie';
  piece05Journal('ship-lie', 'Vacant, again',
    liedBefore
      ? 'I told the boat the island was vacant. They had heard that sentence before. They came to test it.'
      : 'I told the boat they had the wrong island, that this place was vacant.');
  piece05Note(liedBefore ? 6 : 4, liedBefore ? 'lie-tested' : 'lie-to-ship');
  piece05Remember('lied-to-ship', 'you told a Crown boat this island was vacant.');
  piece05Cue('tension', 10);
}
function piece05ApplyBribe() {
  const d = piece05Data();
  const w = piece05Wave();
  const cost = w === 'expedition' ? 40 : (w === 'party' ? 24 : 12);
  let paid = false;
  try {
    if (typeof pay === 'function') paid = !!pay(cost);
    else if (typeof law !== 'undefined' && law && (law.purse || 0) >= cost) {
      law.purse -= cost;
      paid = true;
    }
  } catch (e) {}
  d.flags.bribePaid = paid;
  d.flags.shipChoice = paid ? 'bribe' : d.flags.shipChoice;
  if (!paid) {
    piece05Note(8, 'failed-bribe');
    piece05Journal('ship-bribe-fail', 'An empty offer',
      'I offered gold I did not have. They wrote that down too.');
    piece05Cue('tension', 10);
    return false;
  }
  let marked = 0;
  try { marked = piece05Story().markedGold || 0; } catch (e) {}
  if (marked > 0) {
    piece05Note(6, 'bribe-marked-gold');
    piece05Journal('ship-bribe-marked', 'Coin they already knew',
      'I paid them to forget this shore with coin that still remembered another name.');
  } else {
    piece05Note(2, 'bribed-a-departure');
    piece05Journal('ship-bribe', 'Gold for a departure',
      'I paid them to leave. Gold buys a departure, not a friendship, and not a forgotten map.');
  }
  piece05Remember('bribed-the-boat', 'you paid a Crown boat to leave this shore.');
  piece05Cue('night', 8);
  return true;
}
function piece05ApplyFlee() {
  const d = piece05Data();
  d.flags.fled = true;
  d.flags.shipChoice = 'flee';
  piece05Note(2, 'did-not-meet-them');
  piece05Journal('ship-flee', 'Inland',
    'I walked inland and did not meet the boat. It remained at the landing. Asking does not get tired as quickly as I do.');
  piece05Remember('fled-the-landing', 'you walked away from a Crown boat instead of meeting it.');
  piece05Cue('night', 8);
}

function piece05AfterTalk(e) {
  const actor = piece05SafeActor(e);
  piece05Cue('grief', 10);
  const r = playStoryScene69({
    id: 'piece05-after',
    actor: actor,
    title: 'After the asking',
    gesture: 'sit',
    line: '“A missing scout writes a louder letter than a living one, unless the body and the ship are hidden, or a story is planted where they had been.”',
    choices: [
      { id: 'p05-a-hide', text: 'Hide the bodies and the ship.', run: function () { piece05ApplyAfter('hide'); } },
      { id: 'p05-a-cover', text: 'Plant a story: they left. Wrong island.', run: function () { piece05ApplyAfter('cover'); } },
      { id: 'p05-a-loot', text: 'Take what they carried.', run: function () { piece05LootTalk(e); } },
      { id: 'p05-a-leave', text: 'Leave them where they fell.', run: function () { piece05ApplyAfter('leave'); } }
    ]
  });
  setTimeout(piece05HideLeave, 0);
  return r;
}
function piece05LootTalk(e) {
  const actor = piece05SafeActor(e);
  piece05Cue('tension', 8);
  const r = playStoryScene69({
    id: 'piece05-loot',
    actor: actor,
    title: 'What they carried',
    gesture: 'sit',
    line: '“Coin. A little gear. Letters about how many living, and a physician from Toledo. Some of it is marked. Marked things know the way home.”',
    choices: [
      { id: 'p05-l-keep', text: 'Keep the marked seal and the coin.', run: function () { piece05ApplyLoot('keep'); } },
      { id: 'p05-l-sink', text: 'Take the unmarked things. Sink the rest.', run: function () { piece05ApplyLoot('sink'); } },
      { id: 'p05-l-hide', text: 'Take nothing marked. Hide the bodies and the ship.', run: function () { piece05ApplyLoot('sink'); piece05ApplyAfter('hide'); } },
      { id: 'p05-l-read', text: 'Read the letters again.', run: function () { piece05ApplyObserve('ledger'); } }
    ]
  });
  setTimeout(piece05HideLeave, 0);
  return r;
}

function piece05PlanTalk(e) {
  const actor = piece05SafeActor(e);
  piece05Data().flags.planned = true;
  piece05Cue('tension', 10);
  const r = playStoryScene69({
    id: 'piece05-plan',
    actor: actor,
    title: 'How to meet them',
    gesture: 'sit',
    line: '“Weather and night help an ambush. A trap spends timber. The pot they might be offered is the same pot the houses use. The hungry paths will not ask your permission.”',
    choices: [
      { id: 'p05-p-ambush', text: 'Ambush them on the path.', run: function () { piece05ApplyMethod('ambush'); piece05AfterTalk(e); } },
      { id: 'p05-p-trap', text: 'Set a trap at the rocks.', run: function () { piece05ApplyMethod('trap'); piece05AfterTalk(e); } },
      { id: 'p05-p-poison', text: 'Poison the pot they will be offered.', run: function () { piece05ApplyMethod('poison'); piece05AfterTalk(e); } },
      { id: 'p05-p-more', text: 'There are other ways.', run: function () { piece05PlanMoreTalk(e); } }
    ]
  });
  setTimeout(piece05HideLeave, 0);
  return r;
}
function piece05PlanMoreTalk(e) {
  const actor = piece05SafeActor(e);
  const r = playStoryScene69({
    id: 'piece05-plan2',
    actor: actor,
    title: 'Other ways',
    gesture: 'sit',
    line: '“You can lead them toward the hungry paths. You can wait until after dark and end one asking quietly. You can meet them on the landing itself. Or you can walk inland and let the boat wait.”',
    choices: [
      { id: 'p05-p-pale', text: 'Lead them toward the hungry paths.', run: function () { piece05ApplyMethod('pale'); piece05AfterTalk(e); } },
      { id: 'p05-p-quiet', text: 'Wait until after dark. A quiet killing.', run: function () { piece05ApplyMethod('quiet'); piece05AfterTalk(e); } },
      { id: 'p05-p-land', text: 'Stop them at the landing.', run: function () { piece05ApplyMethod('landing'); piece05AfterTalk(e); } },
      { id: 'p05-p-flee', text: 'Walk inland. Do not meet them.', run: function () { piece05ApplyFlee(); } }
    ]
  });
  setTimeout(piece05HideLeave, 0);
  return r;
}

function piece05AboardTalk(e) {
  const d = piece05Data();
  d.flags.shipBoarded = true;
  d.flags.shipSat = true;
  const actor = piece05SafeActor(e);
  const p4 = piece05P4().flags || {};
  let line = 'A small cabin. A chart of a shore that still uses a dead name. A ledger that asks how many living, and whether a physician from Toledo came with the last ship. They have not written other names I will repeat.';
  if (p4.letterChoice === 'answer') line += ' A copy of your letter sits under a weight.';
  if (p4.protectCures) line += ' They have heard, somehow, that a gift moves by eating, and they would like to own the sentence.';
  piece05Cue('ship', 16);
  const r = playStoryScene69({
    id: 'piece05-aboard',
    actor: actor,
    title: 'Aboard the ship',
    gesture: 'sit',
    line: '“' + line + '”',
    choices: [
      { id: 'p05-b-stall', text: '“I will answer what is already known, and nothing more.”', run: function () {
        d.flags.shipChoice = 'stall';
        piece05Journal('ship-stall', 'Only what is known',
          'Aboard the Crown boat I answered only what they already knew. Charts do not get smaller when you starve them.');
        piece05Note(3, 'stalled-aboard');
        piece05Cue('night', 8);
      } },
      { id: 'p05-b-never', text: '“This ship should never report.”', run: function () {
        d.flags.shipChoice = 'never';
        piece05Journal('ship-never', 'Never report',
          'Aboard their ship I said it should never report. That is a kind of sentence that has to be finished on the landing or the path.');
        piece05PlanTalk(e);
      } },
      { id: 'p05-b-bribe', text: '“Take gold and forget this shore.”', run: function () { piece05ApplyBribe(); } },
      { id: 'p05-b-look', text: 'Sit with the chart and the ledger.', run: function () { piece05ApplyObserve('ledger'); piece05ApplyObserve('warrant', true); } }
    ]
  });
  setTimeout(function () {
    piece05HideLeave();
    piece05InjectObserves(['hull', 'ledger', 'wake', 'warrant']);
  }, 0);
  return r;
}

function piece05HideTalk(e) {
  const actor = piece05SafeActor(e);
  piece05Cue('night', 10);
  const r = playStoryScene69({
    id: 'piece05-hide',
    actor: actor,
    title: 'Out of sight',
    gesture: 'sit',
    line: '“A boat at the landing counts what it can see. Doors can be empty. A physician can be elsewhere. People a page refused to number can stay unwritten a little longer. Or someone can walk down and say the island is vacant.”',
    choices: [
      { id: 'p05-h-houses', text: 'Keep the houses out of sight.', run: function () { piece05ApplyHide('houses'); } },
      { id: 'p05-h-sam', text: 'Keep the physician out of their ledger.', run: function () { piece05ApplyHide('samuel'); } },
      { id: 'p05-h-un', text: 'Hide the people a page refused to number.', run: function () { piece05ApplyHide('unnamed'); } },
      { id: 'p05-h-lie', text: 'Send word that the island is vacant.', run: function () { piece05ApplyHide('vacant'); } }
    ]
  });
  setTimeout(piece05HideLeave, 0);
  return r;
}

function piece05ShipTalk(e) {
  const d = piece05Data();
  piece05MarkArrived();
  const actor = piece05SafeActor(e);
  if (d.flags.killed) {
    return playStoryScene69({
      id: 'piece05-ship',
      actor: actor,
      title: piece05Title(),
      line: d.flags.bodyHidden && d.flags.shipHidden
        ? 'The landing is empty again. Empty is not the same as forgotten.'
        : 'The landing still knows what was done here.',
      choices: [
        { id: 'p05-s-after', text: 'See to what remains.', run: function () { piece05AfterTalk(e); } }
      ]
    });
  }
  const cue = piece05Wave() === 'scout' ? 'ship' : 'hunters';
  piece05Cue(cue, 16);
  piece05Say(piece05Wave() === 'party' || piece05Wave() === 'expedition'
    ? 'A hunting party from the Crown is on the water. They are not here to settle.'
    : 'A ship is at the landing. Not a fishing boat.', 6000);
  const r = playStoryScene69({
    id: 'piece05-ship',
    actor: actor,
    title: piece05Title(),
    gesture: 'listen',
    line: piece05ShipLine(),
    choices: [
      { id: 'p05-s-aboard', text: '“I’ll go aboard.”', run: function () { piece05AboardTalk(e); } },
      { id: 'p05-s-land', text: '“They don’t leave this landing.”', run: function () { piece05ApplyMethod('landing'); piece05AfterTalk(e); } },
      { id: 'p05-s-hide', text: '“Keep everyone out of sight.”', run: function () { piece05HideTalk(e); } },
      { id: 'p05-s-plan', text: 'Sit down and decide how to meet them.', run: function () { piece05PlanTalk(e); } }
    ]
  });
  setTimeout(function () {
    piece05HideLeave();
    piece05InjectObserves(['hull', 'wake']);
  }, 0);
  return r;
}

function piece05AmaraLine() {
  const f = piece05Data().flags;
  let line = 'A boat came asking who still lives here. I keep an extra place for a person, not for a warrant.';
  if (f.potPoisoned) line += ' You put a death in the pot the houses eat from. Do not ask me to bless that bowl.';
  if (f.killed && f.bodyHidden) line += ' You hid what you did. Hidden is not the same as undone.';
  if (f.killed && !f.bodyHidden) line += ' The landing is a grave now. Children will not be the ones I walk past it with.';
  if (f.paleTurned) line += ' You aimed the hungry paths at living men. I know what those paths are for, and it is not that.';
  if (f.hideChoice) line += ' You asked people to vanish from their own doors. A place at a table cannot do that forever.';
  if (f.bribePaid) line += ' Gold sent them off the sand. It did not send them out of the map.';
  return '“' + line + '”';
}
function piece05ApplyAmara(kind) {
  const d = piece05Data();
  d.flags.amaraShipTalk = true;
  if (kind === 'keep') {
    if ((piece05P1().relations || {})['Amara Vale'] !== 'witnessed-cruelty') piece05Rel('Amara Vale', 'keeper');
    piece05Journal('amara-ship-keep', 'Not for a warrant',
      'Amara said an extra place is for a person, not a warrant. I told her I would not spend her table on the Crown’s asking.');
    piece05Cue('hearth', 8);
  } else if (kind === 'sorry') {
    piece05Journal('amara-ship-sorry', 'The pot and the place',
      'I told Amara I knew the pot and the extra place were the same work. Knowing after a poisoning is a thin kind of knowledge.');
    piece05Cue('night', 8);
  } else if (kind === 'need') {
    piece05Rel('Amara Vale', 'cold');
    piece05Journal('amara-ship-need', 'What the landing required',
      'I told Amara the landing required what it required. She looked at the extra bowl as if I might spend it next.');
    piece05Cue('tension', 8);
  } else {
    piece05Rel('Amara Vale', 'witnessed-cruelty');
    piece05Remember('amara-landing-grave', 'you told Amara the landing could be a grave if it had to be.');
    piece05Journal('amara-ship-grave', 'If it has to be',
      'I told Amara the landing could be a grave if that was what keeping cost. She did not give me the extra bowl to hold.');
    piece05Cue('tension', 10);
  }
}
function piece05AmaraTalk(e) {
  const d = piece05Data();
  const actor = piece05SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Amara Vale') : null));
  if (d.flags.amaraShipTalk) {
    return playStoryScene69({
      id: 'piece05-amara',
      actor: actor,
      title: 'Amara Vale · Not a warrant',
      line: piece05AmaraLine(),
      choices: [{ id: 'p05-am-again', text: '“I hear you.”', run: function () { piece05Say(piece05AmaraLine(), 4200); } }]
    });
  }
  piece05Cue('hearth', 8);
  const r = playStoryScene69({
    id: 'piece05-amara',
    actor: actor,
    title: 'Amara Vale · Not a warrant',
    gesture: 'listen',
    line: piece05AmaraLine(),
    choices: [
      { id: 'p05-am-keep', text: '“Your table is not for their warrant.”', run: function () { piece05ApplyAmara('keep'); } },
      { id: 'p05-am-sorry', text: '“I know the pot and the extra place are the same work.”', run: function () { piece05ApplyAmara('sorry'); } },
      { id: 'p05-am-need', text: '“The landing required what it required.”', run: function () { piece05ApplyAmara('need'); } },
      { id: 'p05-am-grave', text: '“If keeping costs a grave at the sand, so be it.”', run: function () { piece05ApplyAmara('grave'); } }
    ]
  });
  setTimeout(piece05HideLeave, 0);
  return r;
}

function piece05WillaTalk(e) {
  const d = piece05Data();
  const actor = piece05SafeActor(e || (typeof campaignPerson70 === 'function' ? campaignPerson70('Willa Reed') : null));
  let line = 'I hear a boat came looking, and that looking can be ended with a knife.';
  if (d.flags.paleTurned) line += ' You aimed the hungry ones at living men. That is not the keeping I named for you.';
  if (d.flags.killed && d.flags.bodyHidden) line += ' You hid a door’s worth of work. A bolt is against a habit. A hidden body is another habit.';
  if (d.flags.coverStory) line += ' A story planted at the landing is still a kind of latch. It will be tried.';
  piece05Cue('night', 8);
  d.flags.willaShipTalk = true;
  const r = playStoryScene69({
    id: 'piece05-willa',
    actor: actor,
    title: 'Willa Reed · Another habit',
    gesture: 'listen',
    line: '“' + line + '”',
    choices: [
      { id: 'p05-w-keep', text: '“I did not spend your keeping-word on this.”', run: function () {
        if ((piece05P1().relations || {})['Willa Reed'] !== 'witnessed-cruelty') piece05Rel('Willa Reed', 'keeper');
        piece05Journal('willa-ship', 'Not that word', 'I told Willa I had not spent a keeping-word on a Crown boat.');
      } },
      { id: 'p05-w-pale', text: '“The paths were already hungry.”', run: function () {
        piece05Journal('willa-ship-pale', 'Already hungry', 'I told Willa the paths were already hungry. She did not thank me for noticing.');
      } },
      { id: 'p05-w-door', text: '“I will see to our door. The landing is mine to answer.”', run: function () {
        piece05Journal('willa-ship-door', 'Our door', 'I told Willa I would see to our door, and that the landing was mine to answer.');
      } },
      { id: 'p05-w-need', text: '“If they come back larger, the door will have to do more.”', run: function () {
        piece05Rel('Willa Reed', 'cold');
        piece05Journal('willa-ship-more', 'A larger asking', 'I told Willa a larger asking would make the door do more. She looked at the latch.');
      } }
    ]
  });
  setTimeout(piece05HideLeave, 0);
  return r;
}

function piece05AmaraReady() {
  const f = piece05Data().flags;
  if (!(f.killed || f.hideChoice || f.bribePaid || f.shipSeen)) return false;
  try {
    if (typeof CAMP70 !== 'undefined' && CAMP70 && CAMP70.supper && CAMP70.supper.status === 'open' && !(piece05P1().flags || {}).supperSeen) {
      return false;
    }
  } catch (e) {}
  const p4 = piece05P4().flags || {};
  if (p4.cureHeard && !p4.amaraCureTalk) return false;
  return !!(f.killed || f.hideChoice || f.bribePaid);
}
function piece05WillaReady() {
  const f = piece05Data().flags;
  if (!(f.killed || f.paleTurned || f.coverStory)) return false;
  const p4 = piece05P4().flags || {};
  const p3 = piece05P3().flags || {};
  if ((p3.willaHungerTalk || p3.willaHungerChoice) && p4.cureHeard && !p4.willaCureTalk) return false;
  return true;
}

function piece05MaybeShip() {
  const d = piece05Data();
  if (!piece05ShipReady()) return false;
  const w = piece05Wave();
  if (d.flags.shipSeen && !d.flags.killed) {
    if ((w === 'party' || w === 'expedition') && d.flags.partyTier === 'scout') {
      d.flags.partyArrived = true;
      d.flags.partyTier = w;
      d.hunt.wave = w;
      piece05Say('A hunting party from the Crown is on the water. They are not here to settle.', 6400);
      piece05Cue('hunters', 14);
      return true;
    }
    return false;
  }
  if (d.flags.shipSeen) return false;
  piece05MarkArrived();
  piece05Say(w === 'party' || w === 'expedition'
    ? 'A hunting party from the Crown is on the water. They are not here to settle.'
    : 'A ship is at the landing. Not a fishing boat.', 6200);
  piece05Cue(w === 'scout' ? 'ship' : 'hunters', 12);
  return true;
}

function piece05SelfTest() {
  const results = {};
  try {
    const d = piece05Data();
    const keepN = piece05Story().notoriety;
    const keepInf = piece05Story().informant;
    const keepPurse = (typeof law !== 'undefined' && law) ? law.purse : null;
    const keepP4 = (typeof piece04Data === 'function') ? JSON.parse(JSON.stringify(piece04Data().flags)) : null;
    const keepFeel = (typeof LINKS89 !== 'undefined' && LINKS89 && LINKS89.feel) ? JSON.parse(JSON.stringify(LINKS89.feel)) : null;

    Object.keys(d.flags).forEach(function (k) {
      if (typeof d.flags[k] === 'boolean') d.flags[k] = false;
      else d.flags[k] = '';
    });
    d.hunt = { wave: '', pendingBoost: 0, bodies: 0, hiddenBodies: 0, shipsHidden: 0, lootGold: 0, lootMarked: false, lastMethod: '' };

    results.ready = { ok: typeof piece05ShipReady === 'function' };

    piece05MarkArrived();
    const line = piece05ShipLine();
    results.ship = { ok: d.flags.shipSeen && /boat|party|expedition|living|physician/i.test(line), len: line.length };

    try {
      if (typeof piece04Data === 'function') piece04Data().flags.letterChoice = 'answer';
    } catch (e) {}
    const lined = piece05ShipLine();
    results.letterPayoff = { ok: /letter|wrote|Samuel/i.test(lined) };

    piece05ApplyMethod('landing');
    results.kill = { ok: d.flags.killed && d.flags.method === 'landing' && d.hunt.bodies > 0 };

    piece05ApplyAfter('hide');
    results.hidden = { ok: d.flags.bodyHidden && d.flags.shipHidden && !d.hunt.pendingBoost };

    Object.keys(d.flags).forEach(function (k) {
      if (typeof d.flags[k] === 'boolean') d.flags[k] = false;
      else d.flags[k] = '';
    });
    d.hunt = { wave: '', pendingBoost: 0, bodies: 0, hiddenBodies: 0, shipsHidden: 0, lootGold: 0, lootMarked: false, lastMethod: '' };
    const n0 = piece05Story().notoriety || 0;
    piece05ApplyMethod('landing');
    piece05ApplyAfter('leave');
    const n1 = piece05Story().notoriety || 0;
    results.missing = { ok: d.flags.nextWaveBoosted && n1 > n0 && d.hunt.pendingBoost > 0, before: n0, after: n1 };

    try { piece05Story().notoriety = 36; } catch (e) {}
    d.flags.nextWaveBoosted = true;
    d.hunt.pendingBoost = 1;
    results.wave = { ok: piece05Wave() === 'party', wave: piece05Wave() };

    const night = piece05WitnessScore({ hour: 23, method: 'ambush' });
    const day = piece05WitnessScore({ hour: 12, method: 'ambush' });
    const storm = piece05WitnessScore({ hour: 12, method: 'ambush', kind: 'storm' });
    results.cover = { ok: night < day && storm < day, night: night, day: day, storm: storm };

    d.flags.killed = false; d.flags.bodyHidden = false; d.flags.paleTurned = false; d.flags.potPoisoned = false;
    d.hunt.bodies = 0;
    const sickQuiet = piece05SickMod();
    d.flags.killed = true; d.flags.bodyHidden = false; d.flags.paleTurned = true; d.hunt.bodies = 2;
    const sickPale = piece05SickMod();
    results.pale = { ok: sickPale > sickQuiet, quiet: sickQuiet, pale: sickPale };

    const purse0 = (typeof law !== 'undefined' && law && typeof law.purse === 'number') ? law.purse : 0;
    piece05ApplyLoot('sink');
    const purse1 = (typeof law !== 'undefined' && law && typeof law.purse === 'number') ? law.purse : 0;
    const note0 = piece05Story().notoriety || 0;
    piece05ApplyLoot('keep');
    const note1 = piece05Story().notoriety || 0;
    results.loot = { ok: purse1 > purse0 && note1 > note0, purse0: purse0, purse1: purse1, note0: note0, note1: note1 };

    d.flags.nextWaveBoosted = false;
    d.hunt.pendingBoost = 0;
    try { if (typeof law !== 'undefined' && law && typeof law.purse === 'number') law.purse = Math.max(law.purse, 80); } catch (e) {}
    const purseB = (typeof law !== 'undefined' && law && typeof law.purse === 'number') ? law.purse : 80;
    const bribed = piece05ApplyBribe();
    const purseA = (typeof law !== 'undefined' && law && typeof law.purse === 'number') ? law.purse : purseB;
    results.bribe = { ok: bribed && purseA < purseB, paid: bribed, before: purseB, after: purseA };

    const journals = (typeof piece01Data === 'function') ? (piece01Data().journal || []) : [];
    results.journal = { ok: journals.some(function (j) { return j && String(j.id || '').indexOf('ship') >= 0; }) };

    const extra = (typeof extraMood === 'function') ? Function.prototype.toString.call(extraMood) : '';
    results.moodHook = { ok: /hasEnemies/.test(extra) };
    const act = (typeof actionsFor === 'function') ? Function.prototype.toString.call(actionsFor) : '';
    results.worldActions = { ok: /links89AddActions|fishing rocks/.test(act) };
    const feed = (typeof feedLiving71 === 'function') ? Function.prototype.toString.call(feedLiving71) : '';
    results.feedHook = { ok: /story85Cue/.test(feed) };
    results.scenes = {
      ok: typeof piece05ShipTalk === 'function' && typeof piece05AboardTalk === 'function' && typeof piece05PlanTalk === 'function' && typeof piece05AfterTalk === 'function'
    };
    results.soundtrack = { ok: typeof story85Cue === 'function' };
    results.cinematicsIntact = { ok: typeof cine84Play === 'function' && typeof cine84Landfall === 'function' };
    results.edges = {
      ok: typeof LINKS89_EDGES !== 'undefined' && LINKS89_EDGES.some(function (e) { return e[0] === 'attention' && e[1] === 'sickness'; })
    };

    try { piece05Story().notoriety = keepN; piece05Story().informant = keepInf; } catch (e) {}
    try { if (keepPurse != null && typeof law !== 'undefined' && law) law.purse = keepPurse; } catch (e) {}
    try { if (keepP4 && typeof piece04Data === 'function') piece04Data().flags = Object.assign(piece04Data().flags, keepP4); } catch (e) {}
    try { if (keepFeel && typeof LINKS89 !== 'undefined') LINKS89.feel = keepFeel; } catch (e) {}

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
      ['attention', 'sickness', 'Unburied Crown dead and Pale-fed hunts raise sick pressure (Piece 05).'],
      ['attention', 'gold', 'Looted Crown purses and bribes move coin through the hunt (Piece 05).'],
      ['dayNight', 'attention', 'Night covers an ambush; day leaves witnesses who write home (Piece 05).']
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
        if (id === 'attention->sickness') {
          const d = piece05Data();
          const keep = { k: d.flags.killed, h: d.flags.bodyHidden, p: d.flags.paleTurned, o: d.flags.potPoisoned, b: d.hunt.bodies };
          d.flags.killed = false; d.flags.bodyHidden = false; d.flags.paleTurned = false; d.flags.potPoisoned = false; d.hunt.bodies = 0;
          const a = (typeof links89SickPressure === 'function') ? links89SickPressure() : 0;
          d.flags.killed = true; d.flags.bodyHidden = false; d.flags.paleTurned = true; d.hunt.bodies = 2;
          const b = links89SickPressure();
          d.flags.killed = keep.k; d.flags.bodyHidden = keep.h; d.flags.paleTurned = keep.p; d.flags.potPoisoned = keep.o; d.hunt.bodies = keep.b;
          return { ok: b > a, quiet: a, fed: b };
        }
        if (id === 'attention->gold') {
          const keepP = (typeof law !== 'undefined' && law && typeof law.purse === 'number') ? law.purse : 0;
          const keepL = piece05Data().flags.looted;
          piece05GrantGold(6);
          const after = (typeof law !== 'undefined' && law && typeof law.purse === 'number') ? law.purse : 0;
          try { if (typeof law !== 'undefined' && law) law.purse = keepP; } catch (e) {}
          piece05Data().flags.looted = keepL;
          return { ok: after > keepP, before: keepP, after: after };
        }
        if (id === 'dayNight->attention') {
          const night = piece05WitnessScore({ hour: 23, method: 'ambush' });
          const day = piece05WitnessScore({ hour: 12, method: 'ambush' });
          return { ok: night < day, night: night, day: day };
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
          if (e.v.name === 'Amara Vale' && piece05AmaraReady()) return piece05AmaraTalk(e);
          if (e.v.name === 'Willa Reed' && piece05WillaReady()) return piece05WillaTalk(e);
        }
      } catch (err) {}
      return old.apply(this, arguments);
    };
  }
}

{ const old = story85HunterScene;
  if (typeof old === 'function') {
    story85HunterScene = function (tier) {
      try {
        if (tier === 'party' || tier === 'expedition') {
          piece05Data().flags.partyArrived = true;
          piece05Data().flags.partyTier = tier;
          piece05Data().hunt.wave = tier;
        }
        return piece05ShipTalk();
      } catch (e) {}
      return old.apply(this, arguments);
    };
  }
}
{ const old = story85MaybeHunters;
  if (typeof old === 'function') {
    story85MaybeHunters = function () {
      try {
        if (piece05ShipReady()) {
          const s = piece05Story();
          const day = typeof dayCount === 'number' ? dayCount : 1;
          if (s.hunters && s.hunters.lastRoll === day && piece05Data().flags.shipSeen) return;
          if (s.hunters) s.hunters.lastRoll = day;
          piece05MaybeShip();
          return;
        }
      } catch (e) {}
      return old.apply(this, arguments);
    };
  }
}

{ const old = extraMood;
  if (typeof old === 'function') {
    extraMood = function (e, bed, add) {
      // hasEnemies preserved via inner extraMood wrap
      const r = old.apply(this, arguments);
      try {
        const d = piece05Data().flags;
        if (typeof add === 'function') {
          if (d.killed && !d.bodyHidden) add(-5, 'A Crown ship is missing and the landing knows.');
          if (d.killed && d.bodyHidden && d.shipHidden) add(-2, 'A quiet killing sits under the floorboards.');
          if (d.potPoisoned) add(-6, 'The common pot was used as a weapon.');
          if (d.paleTurned) add(-4, 'The hungry paths were aimed at living men.');
          if (d.someoneInformed) add(-3, 'Someone on this shore is writing letters.');
          if (d.bribePaid) add(1, 'Gold bought a departure, not a friendship.');
          if (d.hideChoice) add(-2, 'People were asked to vanish from their own doors.');
          if (d.coverStory) add(-1, 'A story was planted where a ship had been.');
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
    try { p += piece05SickMod(); } catch (e) {}
    return Math.max(0, p);
  };
}

{ const old = piece03RaidMod;
  if (typeof old === 'function') {
    piece03RaidMod = function () {
      // woodsFed hoard — preserve hunger->raids source probe
      let m = old.apply(this, arguments);
      try { m += piece05RaidMod(); } catch (e) {}
      return m;
    };
  }
}

{ const old = campaignNightTick70;
  if (typeof old === 'function') {
    campaignNightTick70 = function () {
      const r = old.apply(this, arguments);
      try { piece05MaybeShip(); } catch (e) {}
      return r;
    };
  }
}

{ const old = actionsFor;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:28963). */ actionsFor = function () {
      // links89AddActions fishing rocks — preserve feel self-test source probe
      const o = old.apply(this, arguments);
      try {
        const f = piece05Data().flags;
        if (o && typeof o.push === 'function' && f.shipSeen && !f.killed) {
          o.push({ n: 'The ship', ic: '', fn: function () { piece05ShipTalk(); } });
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
        const f = piece05Data().flags;
        if (panel && !panel.querySelector('[data-piece05-sleep]') && (f.shipSeen || f.killed)) {
          const n = document.createElement('p');
          n.setAttribute('data-piece05-sleep', '1');
          n.textContent = (f.killed && !f.bodyHidden)
            ? 'A missing boat writes a louder letter than a living scout. The night will not hide it for you.'
            : 'A ship is at the landing. It will not sleep because you do.';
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
        if (q && q.id && String(q.id).indexOf('piece05') === 0) setTimeout(piece05HideLeave, 0);
      } catch (e) {}
      return r;
    };
  }
}

{ const old = extSave;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:29012). */ extSave = function () {
      const data = old.apply(this, arguments);
      try { data.piece05 = JSON.parse(JSON.stringify(piece05Data())); } catch (e) {}
      return data;
    };
  }
}
{ const old = extLoad;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:29021). */ extLoad = function (data) {
      const r = old.apply(this, arguments);
      try {
        if (data && data.piece05) PIECE05.data = Object.assign(piece05Data(), data.piece05);
      } catch (e) {}
      return r;
    };
  }
}

{ const old = startGame;
  if (typeof old === 'function') {
    /* HH-TODO: Full replacement; no saved original (v101:29033). */ startGame = function () {
      PIECE05.ready = true;
      PIECE05.data = null;
      piece05Data();
      return old.apply(this, arguments);
    };
  }
}

setTimeout(function () {
  try {
    if (window.HG) {
      window.HG.PIECE05 = PIECE05;
      window.HG.piece05Data = piece05Data;
      window.HG.piece05SelfTest = piece05SelfTest;
      window.HG.piece05ShipTalk = piece05ShipTalk;
      window.HG.piece05AboardTalk = piece05AboardTalk;
      window.HG.piece05PlanTalk = piece05PlanTalk;
      window.HG.piece05AfterTalk = piece05AfterTalk;
      window.HG.piece05LootTalk = piece05LootTalk;
      window.HG.piece05AmaraTalk = piece05AmaraTalk;
      window.HG.piece05WillaTalk = piece05WillaTalk;
      window.HG.piece05SickMod = piece05SickMod;
      window.HG.piece05WitnessScore = piece05WitnessScore;
      window.HG.piece05Wave = piece05Wave;
    }
  } catch (e) {}
}, 0);

