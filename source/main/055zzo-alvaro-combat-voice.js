/* Álvaro's combat voice (Jessie's recordings and handoff, Dec 15: "Esmaru_Alvaro_Combat_Handoff").
   What it does: while the founder is fighting a person, he taunts them in Castilian, and the line depends on who they
   are. A blade in his own body cuts off whatever he was saying with the stab cry.
   Why: a fight with a settler, a Keilan or one of the enslaved is not the same fight, and the man should sound it.
   The words are his, not the game's view: a 1400s Castilian lord calling the Keilan "savages" and the enslaved
   "insolent" for raising a hand is how the conquest spoke (see docs/CANARY-YEAR.md on the conquest); it is written
   so the player hears what he is, not as spectacle.
   Rules from the handoff:
   - opponent routing: enslaved before Keilan (an enslaved Keilan is answered as one of the enslaved), then settlers;
     the general lines suit everyone;
   - the universal lines ("Lawless dog", "Damned barbarian") come up by chance: Keilan 60%, enslaved 25%, settlers 15%,
     any other person 15%;
   - one taunt per 8–15 s, never the same line twice running;
   - injury comes first: the stab curse interrupts a taunt, and the ordinary hurt cry (055zjv) stays quiet after it;
   - stab_01 only for a real blade wound, never a punch;
   - volume, mute and subtitles follow PALE_VOICE (055zjv), which plays every line: one voice, never two at once.
   The screams (Jessie, Dec 15: four recordings, "for when he's on fire, falling, getting stabbed, or eaten by a Pale
   One", then: "only when he's literally about to die, it's not in his character to scream like this otherwise", "only on
   fire since that hurts like a bitch"). So:
   - fire: he screams whenever the flames are on him, and again every few seconds while they still are;
   - a blade, a fall, a Pale One: a scream only when it kills him or leaves him at death's door (12 health or less);
     a fall he will not survive brings the scared scream while he is still in the air. Anything less keeps the curse
     (blade) or the ordinary hurt cries (055zjv); he is a hard man and does not scream at a wound he will live through.
   A dying scream plays even as the blow kills him (PALE_VOICE.say's `dying` option); it cuts over anything he is saying,
   has no subtitle, and is chosen by cause, never the same one twice running.
   Fighting the Pale (Jessie, Dec 15, three more recordings): he shouts at them from their own pool only (no insult
   meant for a man fits them); when he is hurt (under half health) the enraged, frightened "die already" comes first.
   A Pale fight is a Pale One that has turned on him (raid, hunt, attack) within 5 m and locked or close.
   Taunts are never for animals. Builds on CB (007), groupOf (003), groupOf112 (029),
   damagePlayer (001) and PALE_VOICE (055zjv). Owner claude1. */
const ALVARO_COMBAT_VOICE = (() => {
  const L = (file, es, en, rest) => ({ file, es, en, gain: .95, rest });
  // rest per line: long enough that the pool cycles; the shared 8–15 s cadence below is what paces a fight
  const VO = {
    cGeneral1:   L('alvaro_general_01',   '¿Eso es todo lo que sabéis hacer, pedazo de mierda?', 'Is that all you can do, you piece of shit?', 20),
    cGeneral2:   L('alvaro_general_02',   '¡Vamos, hijo de puta! ¡Demostradme lo que valéis!',    'Come on, you son of a bitch! Show me what you’re worth!', 20),
    cKeilan1:    L('alvaro_keilan_01',    '¡Arrodillaos, malditos salvajes!',                     'On your knees, damned savages!', 20),
    cKeilan2:    L('alvaro_keilan_02',    '¿Así defendéis vuestra tierra? ¡Patéticos!',           'Is this how you defend your land? Pathetic!', 20),
    cEnslaved1:  L('alvaro_enslaved_01',  '¡Maldito insolente! ¿Os atrevéis a levantarme la mano?', 'Damned insolent wretch! You dare raise a hand to me?', 20),
    cEnslaved2:  L('alvaro_enslaved_02',  '¡Vais a arrepentiros de haberme desobedecido!',        'You’ll regret disobeying me!', 20),
    cSettler1:   L('alvaro_settler_01',   '¡Hijo de puta! ¿Así pagáis mi generosidad?',            'Son of a bitch! Is this how you repay my generosity?', 20),
    cSettler2:   L('alvaro_settler_02',   '¡Ni para labrar la tierra servís, miserable!',          'You’re not even fit to till the land, you wretch!', 20),
    cSettler3:   L('alvaro_settler_03',   '¡Os voy a enseñar a respetar a vuestro señor!',         'I’ll teach you to respect your lord!', 20),
    cUniversal1: L('alvaro_universal_01', '¡Perro sin ley!',                                       'Lawless dog!', 12),
    cUniversal2: L('alvaro_universal_02', '¡Maldito bárbaro!',                                     'Damned barbarian!', 12),
    // the screams: wordless, no subtitle. 01 excruciating pain; 02 a raw scream; scared; scared, a sharp breath, again.
    scream1:     { file: 'alvaro_death_scream_01',     es: '', en: '', gain: .8, rest: 3 },
    scream2:     { file: 'alvaro_death_scream_02',     es: '', en: '', gain: .8, rest: 3 },
    screamScared: { file: 'alvaro_death_scream_scared', es: '', en: '', gain: .8, rest: 3 },
    screamLong:  { file: 'alvaro_death_scream_long',   es: '', en: '', gain: .8, rest: 3 },
    pale1:       L('alvaro_pale_01', '¡Volved al infierno, engendro del demonio!', 'Go back to hell, spawn of the devil!', 18),
    pale2:       L('alvaro_pale_02', '¡Dejad de sonreír, maldito monstruo!',      'Stop smiling, damned monster!', 18),
    pale3:       L('alvaro_pale_03', '¡Por Dios, morid de una puta vez!',         'For God’s sake, just fucking die!', 18),
    cStab:       { file: 'alvaro_stab_01', es: '¡Aaagh! ¡Mierda… maldito cabrón!', en: 'Aaagh! Shit… you damned bastard!', gain: 1, rest: 6 },
  };
  const POOL = {
    general: ['cGeneral1', 'cGeneral2'],
    keilan: ['cKeilan1', 'cKeilan2'],
    enslaved: ['cEnslaved1', 'cEnslaved2'],
    settler: ['cSettler1', 'cSettler2', 'cSettler3'],
    other: [],
    pale: ['pale1', 'pale2', 'pale3'],
    universal: ['cUniversal1', 'cUniversal2'],
  };
  const UNI = { keilan: .6, enslaved: .25, settler: .15, other: .15, pale: 0 };
  const PALE = /pale|husk|scout|wanderer|burster/i, DEATHS_DOOR = 12;
  const SCREAMS = { fire: ['screamLong', 'scream1', 'scream2'], stab: ['scream1', 'scream2'], fall: ['scream2', 'scream1'],
    fallAir: ['screamScared'], pale: ['screamLong', 'screamScared', 'scream2'] };
  const BLADE = /stab|knife|dagger|sword|blade|spear|lance|bolt|arrow|pike|halberd|sabre|falchion/i;
  const api = { on: true, VO, POOL, UNI, BLADE, last: null, lastKey: null, nextTaunt: 0, foe: null, history: [], rnd: Math.random };
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;

  // register the lines with the one voice; fetch them now if its decoding has already started
  function register() {
    if (typeof PALE_VOICE === 'undefined' || !PALE_VOICE.LINES) return false;
    for (const k in VO) if (!PALE_VOICE.LINES[k]) PALE_VOICE.LINES[k] = VO[k];
    try {
      if (PALE_VOICE.loading && typeof AC !== 'undefined' && AC) for (const k in VO) if (!PALE_VOICE.buffers[k])
        fetch('./audio/voice/alvaro/' + VO[k].file + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
          .then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).then(buf => { PALE_VOICE.buffers[k] = buf; }).catch(() => {});
    } catch (_) {}
    return true;
  }
  register();

  // who they are, for his mouth: enslaved before Keilan, as the handoff asks
  function groupFor(e) {
    if (!e) return 'other';
    if (isPale(e)) return 'pale';
    const v = e.v || {};
    try { if (typeof society72 === 'function' && society72()?.enslaved?.[v.dna?.uid]?.status === 'held') return 'enslaved'; } catch (_) {}
    if (v.enslaved || v.slave || v.bonded) return 'enslaved';
    let g = null;
    try { if (typeof groupOf112 === 'function') g = groupOf112(e); } catch (_) {}
    if (g === 'enslaved') return 'enslaved';
    if (v.native63 || g === 'originals') return 'keilan';
    let g0 = null;
    try { if (typeof groupOf === 'function') g0 = groupOf(e); } catch (_) {}
    if (g0 === 'originals') return 'keilan';
    if (g0 === 'crown') return 'other';
    if (g === 'crew') return 'settler'; /* his own men answer to him as their lord */
    if (g0 === 'settlers' || g === 'settlers') return 'settler';
    return 'other';
  }
  api.groupFor = groupFor;

  // a Pale One that has turned on him, close
  function isPale(e) {
    if (!e || e.dead || e.hidden) return false;
    if (e.type === 'husk' || e.type === 'wanderer' || e.type === 'burster' || e.pale || (e.v && e.v.pale)) return true;
    try { return typeof paleOf72 === 'function' && !!paleOf72(e); } catch (_) { return false; }
  }
  api.isPale = isPale;
  function paleFighting(e, d) {
    if (!isPale(e) || e.snatch || e.carry || e.watch || e.creep || e._dyT !== undefined) return false;
    if (!(e.raid || e.hostile || e.sm === 'attack' || e.state === 'hunt')) return false;
    return d < 5 && (CB.lock === e || CB.engaged === e || d < 3.1);
  }
  // a person, alive and not a Pale One
  function isPerson(e) {
    if (!e || e.dead || e.hidden || e.type !== 'villager' || !e.v) return false;
    if (e.pale || e.v.pale || e.raid) return false;
    try { if (typeof groupOf === 'function' && groupOf(e) === 'pale') return false; } catch (_) {}
    return true;
  }
  api.isPerson = isPerson;

  // choose a line: the universal roll by group, then context or general half and half; never the last one
  function pick(group) {
    const r = api.rnd;
    let pool;
    if (group === 'pale') {
      pool = POOL.pale;
      try { if (+P.hp < 50 && api.lastKey !== 'pale3') return 'pale3'; } catch (_) {}
    } else if (r() < (UNI[group] ?? .15)) pool = POOL.universal;
    else { const ctx = POOL[group] || []; pool = ctx.length && r() < .5 ? ctx : POOL.general; }
    const ok = pool.filter(k => k !== api.lastKey);
    const from = ok.length ? ok : pool;
    return from[Math.floor(r() * from.length) % from.length];
  }
  api.pick = pick;

  // the fight he is in: the locked foe, or someone brawling him close by
  function opponent() {
    try {
      const L0 = typeof CB !== 'undefined' && CB ? CB.lock : null;
      /* the locked foe counts out to the lock's own reach (007 drops a lock past 13 m): a man knocked back is still the fight */
      if (isPerson(L0) && Math.hypot(L0.x - P.x, L0.z - P.z) < 12 && !(L0.brawl && L0.brawl.ko)) return L0;
      if (L0 && isPale(L0) && paleFighting(L0, Math.hypot(L0.x - P.x, L0.z - P.z))) return L0;
      let best = null, bd = 5;
      for (const e of ents) {
        if (!e || e.dead) continue;
        const dx = e.x - P.x, dz = e.z - P.z; if (dx > 5 || dx < -5 || dz > 5 || dz < -5) continue;
        const d = Math.hypot(dx, dz);
        if (d >= bd) continue;
        if (e.brawl ? !e.brawl.ko && isPerson(e) : paleFighting(e, d)) { bd = d; best = e; }
      }
      return best;
    } catch (_) { return null; }
  }
  api.opponent = opponent;

  function taunt(e, why) {
    if (!api.on || typeof PALE_VOICE === 'undefined') return false;
    register();
    const t = now();
    if (t < api.nextTaunt) return false;
    // injury comes first: no taunt while a hurt cry is still owed or ringing
    const H = PALE_VOICE.hurt;
    if (H && (H.open || t < H.quietUntil - 2)) return false;
    const group = groupFor(e), key = pick(group);
    if (!PALE_VOICE.say(key, 'taunt ' + group + (why ? ' ' + why : ''))) return false;
    api.lastKey = key;
    api.last = { key, group, time: t, who: e && e.v && e.v.name };
    api.history.push(api.last); if (api.history.length > 24) api.history.shift();
    api.nextTaunt = t + 8 + api.rnd() * 7;
    return true;
  }
  api.taunt = taunt;

  // a scream: over everything; the ordinary hurt cry stays quiet for the same harm. `dying` lets it sound as he falls.
  let lastScream = null;
  function scream(cause, why, dying) {
    if (!api.on || typeof PALE_VOICE === 'undefined') return false;
    register();
    const t = now(), pool = SCREAMS[cause] || SCREAMS.stab;
    const ok0 = pool.filter(k => k !== lastScream && t >= (PALE_VOICE.LINES[k].next || 0));
    const key = (ok0.length ? ok0 : pool.filter(k => t >= (PALE_VOICE.LINES[k].next || 0)))[0];
    if (!key) return false;
    if (PALE_VOICE.busy && PALE_VOICE.busy()) PALE_VOICE.interrupt();
    const ok = PALE_VOICE.say(key, why || cause, dying ? { dying: true } : undefined);
    if (ok) {
      lastScream = key;
      const dur = PALE_VOICE.buffers[key] ? PALE_VOICE.buffers[key].duration : 2.5;
      if (PALE_VOICE.hurt) { PALE_VOICE.hurt.quietUntil = t + dur + 2; PALE_VOICE.hurt.open = false; PALE_VOICE.hurt.sum = 0; }
      api.nextTaunt = Math.max(api.nextTaunt, t + dur + 5);
      api.lastScream = { key, cause, why, dying: !!dying, time: t };
    }
    return ok;
  }
  api.scream = scream;

  // the stab: the curse, unless it is the death of him
  function stab(why, dying) {
    if (!api.on || typeof PALE_VOICE === 'undefined') return false;
    register();
    why = why || 'stab';
    if (dying) return scream('stab', why, true);
    try { if (P.dead || P.hp <= 0) return false; } catch (_) {}
    if (PALE_VOICE.busy && PALE_VOICE.busy()) PALE_VOICE.interrupt();
    PALE_VOICE.LINES.cStab.next = 0;
    const ok = PALE_VOICE.say('cStab', why);
    if (ok) {
      const t = now();
      if (PALE_VOICE.hurt) { PALE_VOICE.hurt.quietUntil = t + 4; PALE_VOICE.hurt.open = false; PALE_VOICE.hurt.sum = 0; }
      api.nextTaunt = Math.max(api.nextTaunt, t + 5);
      api.lastStab = { why, time: t };
    }
    return ok;
  }
  api.stab = stab;

  // death comes through blackOut (001) or the dead flag: either, during the harm, is a killing blow
  let blacked = 0;
  { const _bo = blackOut; blackOut = function () { blacked++; return _bo.apply(this, arguments); }; }

  // a blade is the curse; a blade, a fall or a Pale One at death's door is a scream
  let fallScream = false;
  {
    const _dp = damagePlayer;
    damagePlayer = function (n, src) {
      const hp0 = typeof P !== 'undefined' ? +P.hp : 0, b0 = blacked;
      const r = _dp.apply(this, arguments);
      try {
        const killed = blacked !== b0 || P.dead || P.hp <= 0, took = killed ? hp0 : hp0 - +P.hp;
        const dying = killed || +P.hp <= DEATHS_DOOR;
        if (typeof src === 'string' && took > .5 && isFounderNow()) {
          if (BLADE.test(src)) stab('stab: ' + src, dying);
          else if (dying && PALE.test(src)) scream('pale', 'pale: ' + src, killed);
          else if (dying && src === 'fall') { if (!(fallScream && PALE_VOICE.busy())) scream('fall', 'fall ' + Math.round(took), killed); }
        }
        if (src === 'fall') fallScream = false;
      } catch (_) {}
      return r;
    };
  }
  const isFounderNow = () => { try { return !!(FAM.dna && (FAM.dna.castId === 'pc.founder' || FAM.castId112 === 'pc.founder')); } catch (_) { return false; } };

  // in the air over a drop he will not survive: the scared scream before he lands (the same sum as 001's landing)
  function fallWatch() {
    if (fallScream || P.onGround || P.flying || P.inWater || !(P.vy < -9) || mode !== 'survival') return;
    try { if (typeof riding === 'function' && riding()) return; } catch (_) {}
    let ground = null;
    try { ground = surfaceY(P.x, P.z); } catch (_) {}
    if (!Number.isFinite(ground) || P.y - ground < 2) return;
    try { if (waterAt(P.x, ground + .5, P.z)) return; } catch (_) {}
    let dmg = landingDamage1145(P.vy, P.y - ground);
    try { if (gentleNow()) dmg *= .5; } catch (_) {}
    try { if (typeof law !== 'undefined' && OUTFITS[law.outfit] && OUTFITS[law.outfit].armor) dmg *= 1 - OUTFITS[law.outfit].armor; } catch (_) {}
    if (dmg >= P.hp - DEATHS_DOOR * .5 && scream('fallAir', 'falling to his death')) fallScream = true;
  }
  api.fallWatch = fallWatch;

  // engagement, twice a second: the first taunt comes 1–3 s into a fight, then every 8–15 s
  let last = 0, inFight = false;
  HH.on('tick:filter', function (r, dt) {
    try {
      if (running && !paused && !P.dead && isFounderNow()) fallWatch();
      if (P.onGround) fallScream = false;
      // real seconds, not summed frame steps: on a slow phone a capped step would stretch the cadence
      const tn = now(); if (tn - last < .5) return r; last = tn;
      // on fire: a scream when the flames take him, and again while they still do
      const burning = +P.burn16 > 0 && !P.dead;
      if (burning && !api.burning) api.lastBurnScream = 0;
      api.burning = burning;
      if (burning && now() - (api.lastBurnScream || 0) > 4.5 && scream('fire', 'fire')) api.lastBurnScream = now();
      if (!running || inMenu || paused || P.dead) { inFight = false; api.foe = null; return r; }
      const e = opponent();
      api.foe = e;
      if (!e) { inFight = false; return r; }
      const t = now();
      if (!inFight) { inFight = true; api.nextTaunt = Math.max(api.nextTaunt, t + 1 + api.rnd() * 2); return r; }
      taunt(e, 'fight');
    } catch (_) {}
    return r;
  }, { id: 'alvaroCombatVoice', owner: 'claude1', order: 99110 });

  // his own blows open a fight just as theirs do
  {
    const _st = strike;
    strike = function (e) {
      const r = _st.apply(this, arguments);
      try { if (isPerson(e) && !inFight) { inFight = true; api.nextTaunt = Math.max(api.nextTaunt, now() + 1 + api.rnd() * 2); } } catch (_) {}
      return r;
    };
  }
  return api;
})();
