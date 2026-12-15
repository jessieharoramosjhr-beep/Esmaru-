/* Álvaro's voice (Jessie's recordings, Dec 14): Pale One encounters and injury. In an encounter each line answers a beat of the
   performed encounter in 055zj: he hears movement, sees the grin, watches it back away, warns it when it
   surges, and gasps when he gets clear. Only the founder speaks in this voice; heirs and new people stay silent.
   Lines never overlap, each has its own rest, and the subtitle gives his Spanish with the English under it. */
const PALE_VOICE = (() => {
  const dir = './audio/voice/alvaro/';
  const LINES = {
    notice:  { file: 'quien-anda-ahi',  es: '¿Quién anda ahí?',  en: 'Who goes there?',     gain: .9,  rest: 45 },
    smile:   { file: 'dios-santo',      es: 'Dios santo…',       en: 'Holy God…',           gain: 1.3, rest: 30 },
    retreat: { file: 'adonde-vas',      es: '¿Adónde vas?',      en: 'Where are you going?', gain: .9,  rest: 30 },
    warn:    { file: 'no-os-acerqueis', es: 'No os acerquéis.',  en: 'Do not come closer.', gain: .85, rest: 25 },
    escape:  { file: 'jesus-maria',     es: 'Jesús, María…',     en: 'Jesus, Mary…',        gain: 1.15, rest: 40 },
    // Injury, any cause (a blow, a fall, the sea, a cactus): sharp pain, a real wound, a bad one.
    hurtLight:  { file: 'ah-mierda',            es: '¡Ah, mierda…!',              en: 'Ah, shit…!',              gain: .9, rest: 9 },
    hurtHard:   { file: 'maldita-sea',          es: '¡Maldita sea! ¡Cómo duele…!', en: 'Damn it! How it hurts…!', gain: .9, rest: 14 },
    hurtSevere: { file: 'me-cago-en-el-diablo', es: '¡Me cago en el diablo…!',    en: 'I shit on the devil…!',   gain: .9, rest: 18 },
  };
  // Encounter beat -> line. The backstep after a wave is a retreat too, but "Dios santo" may still be
  // ringing; the shared gap below decides.
  const FOR = { notice: 'notice', smile: 'smile', backstep: 'retreat', advance: 'warn', escape: 'escape' };
  const api = { on: true, last: null, history: [], buffers: {}, loading: null, LINES, FOR };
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
    if (api.loading) return api.loading;
    api.loading = Promise.all(Object.entries(LINES).map(([k, l]) =>
      fetch(dir + l.file + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no)))
        .then(buf => { api.buffers[k] = buf; })
        .catch(err => { api.err = k + ': ' + (err && err.message || err); })));
    return api.loading;
  }
  function say(key, why) {
    const l = LINES[key], t = now();
    const no = !api.on ? 'off' : !l ? 'no line' : !isFounder() ? 'not the founder' : !running || inMenu || paused || P.dead ? 'not playing' :
      t < busyUntil ? 'speaking' : t < (l.next || 0) ? 'resting' : null;
    if (no) { api.refused = key + ': ' + no; return false; }
    try { audioInit(); } catch (_) {}
    l.next = t + l.rest;
    busyUntil = t + (l.dur || 1.8) + .9;
    const sub = 'Álvaro: “' + l.es + '” · ' + l.en;
    api.last = { key, why, time: t }; api.history.push(api.last); if (api.history.length > 24) api.history.shift();
    const buf = api.buffers[key];
    if (AC && master && buf && S.volume > 0 && !document.hidden) {
      const src = AC.createBufferSource(), g = AC.createGain();
      src.buffer = buf; g.gain.value = l.gain; src.connect(g); g.connect(master); src.start();
      src.onended = () => { src.disconnect(); g.disconnect(); };
      l.dur = buf.duration; busyUntil = t + buf.duration + .9; api.last.played = true;
    } else { api.last.silent = !AC ? 'no audio context' : !master ? 'no master' : !buf ? 'not decoded yet' : S.volume <= 0 ? 'volume 0' : 'page hidden'; load(); }
    try { toast('paleVoice', sub, Math.round(((l.dur || 1.8) + 1.6) * 1000)); } catch (_) {}
    return true;
  }
  api.say = say; api.load = load;
  api.reset = () => { busyUntil = 0; for (const l of Object.values(LINES)) l.next = 0; api.history.length = 0; };
  setInterval(isFounder, 2000);
  // Injury: watch health itself, so every source counts. A drop of a point or more in one frame is a hurt
  // (hunger and cold drain by fractions per frame and never trigger); hits within .35 s are one injury,
  // graded by how much it took and what is left. A killing blow stays silent; the death screen speaks.
  const hurt = { hp: null, sum: 0, t: 0, open: false, quietUntil: 0 };
  api.hurt = hurt;
  api.grade = (took, left) => took >= 25 || left < 25 ? 'hurtSevere' : took >= 12 || left < 50 ? 'hurtHard' : 'hurtLight';
  function hurtTick(dt) {
    const hp = +P.hp || 0;
    if (!running || P.dead || hurt.hp == null) { hurt.hp = hp; if (P.dead) hurt.open = false; return; }
    // Health also regenerates a little each frame; that only moves the baseline and must not close or skip a hit.
    const drop = hurt.hp - hp; hurt.hp = hp;
    if (drop >= .9) { if (!hurt.open) { hurt.open = true; hurt.sum = 0; hurt.t = now(); } hurt.sum += drop; }
    if (!hurt.open) return;
    // Real seconds, not frames: a slow phone at 15 fps must not delay the cry.
    if (now() - hurt.t < .35) return;
    hurt.open = false;
    if (P.dead || hp <= 0 || now() < hurt.quietUntil) return;
    const key = api.grade(hurt.sum, hp);
    // A worse wound may cut in over a lighter line's rest, never over words already being spoken.
    if (say(key, 'hurt ' + Math.round(hurt.sum))) hurt.quietUntil = now() + 4;
  }
  HH.on('tick:filter', function (r, dt) { try { hurtTick(Math.min(.1, dt || 0)); } catch (_) {} return r; }, { id: 'alvaroHurtVoice', owner: 'lead', order: 99100 });
  PALE_ENCOUNTERS.on((beat, s, i) => { const key = FOR[beat]; if (key) say(key, beat); });
  // Decode early, once sound is allowed, so the first line is not lost to loading.
  { const init = audioInit; audioInit = function () { const r = init.apply(this, arguments); try { if (AC && isFounder()) load(); } catch (_) {} return r; }; }
  return api;
})();
