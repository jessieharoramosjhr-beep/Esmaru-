/* Álvaro's voice (Jessie's recordings, Dec 14–15): Pale One encounters, injury, low health and exhaustion. In an encounter each line answers a beat of the
   performed encounter in 055zj: he hears movement, sees the grin, watches it back away, warns it when it
   surges, and gasps when he gets clear. Only the founder speaks in this voice; heirs and new people stay silent.
   Lines never overlap, each has its own rest, and the subtitle is in English. */
const PALE_VOICE = (() => {
  const dir = './audio/voice/alvaro/';
  const LINES = {
    notice:  { file: 'quien-anda-ahi',  es: '¿Quién anda ahí?',  en: 'Who goes there?',     gain: .9,  rest: 45 },
    smile:   { file: 'dios-santo',      es: 'Dios santo…',       en: 'Holy God…',           gain: 1.3, rest: 30 },
    retreat: { file: 'adonde-vas',      es: '¿Adónde vas?',      en: 'Where are you going?', gain: .9,  rest: 30 },
    warn:    { file: 'no-os-acerqueis', es: 'No os acerquéis.',  en: 'Do not come closer.', gain: .85, rest: 25 },
    escape:  { file: 'jesus-maria',     es: 'Jesús, María…',     en: 'Jesus, Mary…',        gain: 1.15, rest: 40 },
    // Injury, any cause (a blow, a fall, the sea, a cardón): sharp pain, a real wound, a bad one.
    hurtLight:  { file: 'ah-mierda',            es: '¡Ah, mierda…!',              en: 'Ah, shit…!',              gain: .9, rest: 75 },  /* Jessie, Dec 16: "he over used the ah mierda line" (was 9 s) */
    hurtHard:   { file: 'maldita-sea',          es: '¡Maldita sea! ¡Cómo duele…!', en: 'Damn it! How it hurts…!', gain: .9, rest: 14 },
    hurtSevere: { file: 'me-cago-en-el-diablo', es: '¡Me cago en el diablo…!',    en: 'I shit on the devil…!',   gain: .9, rest: 18 },
    // Wordless grunts for the blows in between, while the worded line above is still resting (Jessie, Dec 15:
    // "add these for when he gets hit"). No words, so no subtitle.
    hitAh:      { file: 'alvaro_hit_ah',  es: '', en: '', gain: .85, rest: 3 },
    hitCry:     { file: 'alvaro_hit_cry', es: '', en: '', gain: .8,  rest: 4 },
    // Low health: weaker, shakier, afraid of dying. The blood line is whispered; it is lifted, not re-recorded.
    lowBlood:   { file: 'cuanta-sangre',        es: 'Mierda… cuánta sangre…',     en: 'Shit… so much blood…',    gain: 1.6, rest: 40 },
    lowDying:   { file: 'no-quiero-morir',      es: 'No… no quiero morir…',       en: 'No… I don’t want to die…', gain: 1.15, rest: 45 },
    // Out of stamina: breathless, exhausted, frustrated.
    stamOut:    { file: 'joder-un-momento',     es: 'Joder… un momento…',         en: 'Fuck… give me a moment…', gain: 1.1, rest: 30 },
    stamGone:   { file: 'apenas-puedo-respirar', es: 'Apenas puedo respirar…',    en: 'I can barely breathe…',   gain: 1.05, rest: 40 },
  };
  // Encounter beat -> line. The backstep after a wave is a retreat too, but "Dios santo" may still be
  // ringing; the shared gap below decides.
  const FOR = { notice: 'notice', smile: 'smile', backstep: 'retreat', advance: 'warn', escape: 'escape' };
  const api = { on: true, last: null, history: [], buffers: {}, loading: null, LINES, FOR, lightOdds: .25 };
  let busyUntil = 0, ctx = null;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  // The DNA's castId can be dropped by later appearance edits, and FAM.castId112 is not cleared for an heir,
  // so remember the founder's body (dna.uid) while it is marked, as 055zs does.
  let founderUid = null;
  const isFounder = () => { try {
    const d = FAM.dna; if (!d || FAM.castId112 !== 'pc.founder') return false;
    if (d.castId === 'pc.founder') { if (d.uid != null) founderUid = d.uid; return true; }
    return founderUid != null && d.uid === founderUid;
  } catch (_) { return false; } };
  function load() {
    if (!AC) return null;
    if (ctx !== AC) { ctx = AC; api.buffers = {}; api.loading = null; }
    const missing = () => Object.keys(LINES).filter(k => !api.buffers[k] && !(api.failed && api.failed[k]));
    if (api.loading && !(api.loaded && missing().length)) return api.loading;
    /* one clip at a time: some forty lines decoded at once while the island is still loading spiked a phone's memory
       (and a test browser's, past 9 GB); in turn it costs a few seconds and stays small */
    const one = k => { const l = LINES[k]; if (api.buffers[k]) return Promise.resolve();
      return fetch(dir + l.file + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no)))
        .then(buf => { api.buffers[k] = buf; })
        .catch(err => { api.err = k + ': ' + (err && err.message || err); (api.failed || (api.failed = {}))[k] = 1; }); };
    api.loaded = false;
    api.loading = missing().reduce((p, k) => p.then(() => one(k)), Promise.resolve())
      .then(() => missing().reduce((p, k) => p.then(() => one(k)), Promise.resolve())).then(() => { api.loaded = true; });
    return api.loading;
  }
  // No asides over a cinematic or a story scene (the same rule that keeps the player unhurt there).
  const film = () => { try { return !!(CINE84.on || (CINE69 && CINE69.scene) || (typeof HANG109 !== 'undefined' && HANG109.on)); } catch (_) { return false; } };
  function say(key, why, o) {  /* o.dying: a scream as the blow kills him may sound past the death (055zzo) */
    const l = LINES[key], t = now();
    const no = !api.on ? 'off' : !l ? 'no line' : !isFounder() ? 'not the founder' : !(o && o.dying) && (!running || inMenu || paused || P.dead) ? 'not playing' : film() ? 'story scene' :
      t < busyUntil ? 'speaking' : t < (l.next || 0) ? 'resting' : null;
    if (no) { api.refused = key + ': ' + no; return false; }
    try { audioInit(); } catch (_) {}
    l.next = t + l.rest;
    busyUntil = t + (l.dur || 1.8) + .9;
    const sub = 'Álvaro: ' + l.en;
    api.last = { key, why, time: t }; api.history.push(api.last); if (api.history.length > 24) api.history.shift();
    const buf = api.buffers[key];
    if (AC && master && buf && S.volume > 0 && !document.hidden) {
      const src = AC.createBufferSource(), g = AC.createGain();
      src.buffer = buf; g.gain.value = l.gain; src.connect(g); g.connect(master); src.start();
      src.onended = () => { src.disconnect(); g.disconnect(); if (api.cur === src) api.cur = null; }; api.cur = src;
      l.dur = buf.duration; busyUntil = t + buf.duration + .9; api.last.played = true;
    } else { api.last.silent = !AC ? 'no audio context' : !master ? 'no master' : !buf ? 'not decoded yet' : S.volume <= 0 ? 'volume 0' : 'page hidden'; load(); }
    const ms = Math.round(((buf ? buf.duration : l.dur || 1.8) + 1.4) * 1000), line = l.en;  /* he speaks Castilian; the subtitle is English (Jessie, Dec 15) */
    if (line) try { if (!(typeof VOICE_HUD !== 'undefined' && VOICE_HUD.sub(line, ms))) toast('paleVoice', sub, ms); } catch (_) {}
    return true;
  }
  api.say = say; api.load = load;
  /* a wound cuts in over words already spoken (the combat taunts, 055zzo): the clip stops and the line is free */
  api.interrupt = () => { try { if (api.cur) api.cur.stop(); } catch (_) {} api.cur = null; busyUntil = 0; };
  api.busy = () => now() < busyUntil;
  api.reset = () => { contact = false; plantDamage = plantUntil = plantNext = 0; busyUntil = 0; for (const l of Object.values(LINES)) l.next = 0; api.history.length = 0; };
  setInterval(isFounder, 2000);
  // Injury: watch health itself, so every source counts. A drop of a point or more in one frame is a hurt
  // (hunger and cold drain by fractions per frame and never trigger); hits within .35 s are one injury,
  // graded by how much it took and what is left. A killing blow stays silent; the death screen speaks.
  const hurt = { hp: null, sum: 0, t: 0, open: false, quietUntil: 0 };
  api.hurt = hurt;
  // docs/PLANTS.md: fold repeated contacts into one reaction, even if the
  // player stands in cardón through its next scratch. Use the existing clips
  // and their shared rests. Never speak over a scene or interrupt a wound.
  const plantLines = ['hitAh', 'smile', 'hitCry', 'escape'];
  let contact = false, plantDamage = 0, plantUntil = 0, plantNext = 0;
  api.plantHit = (n, fresh=true) => { plantDamage += n; contact ||= fresh; };
  function brush() {
    const t = now(), fresh = t >= plantUntil;
    plantUntil = t + 35;
    if (!fresh || hurt.open || t < hurt.quietUntil) return;
    for (let i = 0; i < plantLines.length; i++) {
      const k = plantLines[plantNext];
      plantNext = (plantNext + 1) % plantLines.length;
      if (k !== api.last?.key && say(k, 'plant')) return;
    }
  }
  api.grade = (took, left) => took >= 25 || left < 25 ? 'hurtSevere' : took >= 12 || left < 50 ? 'hurtHard' : 'hurtLight';
  function hurtTick(dt) {
    const hp = +P.hp || 0, plants = plantDamage, touched = contact;
    plantDamage = 0; contact = false;
    if (!running || P.dead || hurt.hp == null) { hurt.hp = hp; if (P.dead) hurt.open = false; return; }
    // Health also regenerates a little each frame; that only moves the baseline and must not close or skip a hit.
    const drop = hurt.hp - hp - plants; hurt.hp = hp;
    if (drop >= .9) { if (!hurt.open) { hurt.open = true; hurt.sum = 0; hurt.t = now(); } hurt.sum += drop; }
    if (touched && hp > 0 && !api.thornVoice) brush();
    if (!hurt.open) return;
    // Real seconds, not frames: a slow phone at 15 fps must not delay the cry.
    if (now() - hurt.t < .35) return;
    hurt.open = false;
    if (P.dead || hp <= 0 || now() < hurt.quietUntil) return;
    const key = api.grade(hurt.sum, hp);
    /* a small knock is mostly a grunt: the worded "¡Ah, mierda!" is kept for one now and then (about one light hurt in four, never twice running) */
    if (key === 'hurtLight' && (Math.random() > api.lightOdds || (api.last && api.last.key === 'hurtLight'))) { grunt(); return; }
    // A worse wound may cut in over a lighter line's rest, never over words already being spoken.
    if (say(key, 'hurt ' + Math.round(hurt.sum))) { hurt.quietUntil = now() + 4; return; }
    // the worded cry is resting: a grunt, never the same one twice running
    if (/resting$/.test(api.refused || '')) grunt();
  }
  function grunt() { const g = hurt.lastGrunt === 'hitAh' ? ['hitCry', 'hitAh'] : ['hitAh', 'hitCry'];
    for (const k of g) if (say(k, 'hit ' + Math.round(hurt.sum))) { hurt.lastGrunt = k; break; } }
  // Low health: under a quarter for a moment and not already crying out from the blow. Bleeding (P.wound11) or
  // a fresh wound brings the blood line; under 12 health, or the second time, he is afraid of dying.
  // Out of stamina: spent to nothing after having had something to spend; a second time soon after is worse.
  const state = { lowT: 0, lowSaid: 0, stamFull: true, stamSaid: -1e9 };
  api.state = state;
  function bodyTick() {
    const t = now(), hp = +P.hp || 0;
    if (!running || P.dead || inMenu || paused) { state.lowT = 0; return; }
    if (hp > 0 && hp < 25) {
      if (!state.lowT) state.lowT = t;
      if (t - state.lowT > 1.5) {
        const bleeding = !!(P.wound11 && typeof P.wound11 === 'object'), key = hp < 12 || (state.lowSaid && !bleeding) ? 'lowDying' : 'lowBlood';
        if (say(key, 'low ' + Math.round(hp))) { state.lowSaid++; state.lowT = t + 6; }
      }
    } else if (hp >= 40) { state.lowT = 0; state.lowSaid = 0; }
    const st = +P.stam; if (!Number.isFinite(st)) return;
    if (st >= 30) state.stamFull = true;
    else if (st <= 3 && state.stamFull) {
      const again = t - state.stamSaid < 120, key = again ? 'stamGone' : 'stamOut';
      if (say(key, 'stamina') || say(again ? 'stamOut' : 'stamGone', 'stamina')) { state.stamFull = false; state.stamSaid = t; }
    }
  }
  HH.on('tick:filter', function (r, dt) { try { hurtTick(Math.min(.1, dt || 0)); bodyTick(); } catch (_) {} return r; }, { id: 'alvaroHurtVoice', owner: 'lead', order: 99100 });
  PALE_ENCOUNTERS.on((beat, s, i) => { const key = FOR[beat]; if (key) say(key, beat); });
  // Decode early, once sound is allowed and he is the one being played, so the first line is not lost to loading.
  // Not while the title or Lisuna's walk is up: his fifty-two lines are 25 MB decoded, and there they lay in a phone's
  // memory for nobody (measured 29 Dec 2026). The look below starts them on his first second of play.
  const his = () => !!AC && running && !inMenu && !film() && !document.querySelector('#secondKnock[open]') && isFounder();
  { const init = audioInit; audioInit = function () { const r = init.apply(this, arguments); try { if (his()) load(); } catch (_) {} return r; }; }
  let look = 0;
  HH.on('tick:filter', function (r, dt) { try { if ((look += dt || 0) > 1) { look = 0; if ((!api.loading || ctx !== AC) && his()) load(); } } catch (_) {} return r; }, { id: 'alvaroVoiceReady', owner: 'lead', order: 99101 });
  return api;
})();
