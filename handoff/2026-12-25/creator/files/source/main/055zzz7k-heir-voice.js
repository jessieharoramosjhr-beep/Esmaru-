/* =====================================================================================================================
   055zzz7k HEIRVOICE16: how an heir sounds.
   What: a voice of the heir's own, kept in one small optional field, dna.voice16 = { n, p, r }: which of the device's voices,
   deeper to higher (-100 to 100), slower to quicker (-100 to 100). It speaks the heir's own lines in a talk, and when a blow
   lands the heir cries out, without words.
   Why, in the author's words: asked what besides the face matters in the heirs' creator (25 Dec 2026), the author chose all of
   it, clothes and voice too: how they sound and how they carry themselves. Until now an heir was silent when hurt (055zjv:
   "Only the founder speaks in this voice; heirs and new people stay silent") and spoke with a voice drawn from a number.
   How: no new voice is invented. The cries are the game's own recordings without words, those of the women and the men of the
   first generation, played deeper or higher: a child sounds a little like the people they come from, and no two alike. [G]
   Never a sentence of theirs, never their taunts. The spoken lines are the device's own speech (socialVoice76, 011), as before,
   and quiet when that setting is off. The founder, Lisuna and everybody without a made face keep exactly what they had.
   Research: docs/HEIR-CREATOR.md. [S, excerpt] The height of a voice is partly inherited, in women and men alike (Gisladottir et
   al., Science Advances 2023, 12,901 Icelanders; twins agree in it too, Luchesi et al., Twin Research and Human Genetics 2024). How
   much was not found in what could be opened. [G] every number here.
   Frame rules: nothing per frame. A clip is fetched at the first cry and kept; one voice at a time; rests between cries.
   Behind S.made16 !== false. Old saves: no field, a depth of the heir's own drawn from their number.
   ===================================================================================================================== */
const HEIRVOICE16 = (() => {
  const api = { err: null, cries: 0, spoken: 0, last: null };
  const DIR = './audio/voice/', now = () => performance.now() / 1000, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const CRY = { f: { hit: ['lisuna/lisuna_hurt_minor_01', 'ralena-ptsd/09-ralena-gasp'], light: ['lisuna/lisuna_hurt_minor_01'], spent: ['lisuna/lisuna_combat_recover_01'] },
    m: { hit: ['alvaro/alvaro_hit_ah', 'alvaro/alvaro_hit_cry'], light: ['alvaro/alvaro_thorn_hiss_01', 'alvaro/alvaro_hit_ah'], spent: ['alvaro/alvaro_hit_cry'] } };
  const buf = new Map(); let ctx = null, cur = null, until = 0, prev = '';
  const sexOf16 = d => d.sex === 'm' || d.sex === 'f' ? d.sex : (d.frame ?? .5) >= .5 ? 'm' : 'f';
  /* somebody who never chose a voice still has one: the number they were born with decides */
  api.of = d => { const v = d && d.voice16, u = Math.abs(Number(d && d.uid) || 7), h = k => { const x = Math.sin(u * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    return { n: v && Number.isFinite(v.n) ? v.n : Math.floor(h(1) * 97), p: v && Number.isFinite(v.p) ? cl(v.p, -100, 100) : Math.round((h(2) - .5) * 60), r: v && Number.isFinite(v.r) ? cl(v.r, -100, 100) : Math.round((h(3) - .5) * 40) }; };
  const made = d => !!(d && (d.voice16 || d.face16)) && (typeof S === 'undefined' || S.made16 !== false) && d.castId !== 'pc.founder';
  const mine = () => { try { const d = playerDNA(); return made(d) ? d : null; } catch (_) { return null; } };

  /* ---------- the device's voices: those that read English, then those of Spain and the Atlantic, who read it with an accent ---------- */
  api.voices = () => { try { const a = speechSynthesis.getVoices(), en = a.filter(v => /^en[-_]/i.test(v.lang)), es = a.filter(v => /^(es|pt)[-_]/i.test(v.lang)); return en.concat(es); } catch (_) { return []; } };
  function speak(text, d, done) {
    if (!(S.volume > 0) || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return false; const v = api.of(d), L = api.voices(), u = new SpeechSynthesisUtterance(String(text).replace(/[\u201c\u201d*]/g, '')); if (L.length) { u.voice = L[v.n % L.length]; u.lang = u.voice.lang; }
    u.volume = cl(S.volume, 0, 1); u.rate = cl(.94 * Math.pow(2, v.r / 100 * .42), .6, 1.4); u.pitch = cl(Math.pow(2, v.p / 100 * .62), .6, 1.6); api.last = { text: u.text, rate: u.rate, pitch: u.pitch, voice: u.voice ? L.indexOf(u.voice) : -1 };
    u.onend = u.onerror = () => { if (done) done(); }; try { speechSynthesis.speak(u); api.spoken++; return true; } catch (e) { api.err = String(e && e.message || e); return false; }
  }
  if (typeof socialVoice76 === 'function') socialVoice76 = (old => function (text, e, done) {
    const d = !e && mine(); if (!d) return old.apply(this, arguments); socialVoiceStop76(); if (S.dialogueVoice76 === false) return false; const token = SOCIAL76.voiceToken;
    const ok = speak(text, d, () => { if (token === SOCIAL76.voiceToken) { SOCIAL76.voiceOwned = false; if (done) done(); } }); SOCIAL76.voiceOwned = ok; return ok; })(socialVoice76);

  /* ---------- without words ---------- */
  function clip(f) {
    if (typeof AC === 'undefined' || !AC) return Promise.resolve(null); if (ctx !== AC) { ctx = AC; buf.clear(); } if (!buf.has(f)) buf.set(f, fetch(DIR + f + '.mp3').then(r => { if (!r.ok) throw new Error(f + ' ' + r.status); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))).catch(e => { api.err = String(e && e.message || e); return null; })); return buf.get(f);
  }
  /* the recording at this voice's own height: four semitones either way, a hair different each time */
  function cry(kind, d, gain) {
    d = d || mine(); if (!d || typeof AC === 'undefined' || !AC || typeof master === 'undefined' || !master || !(S.volume > 0) || document.hidden) return false; const L = (CRY[sexOf16(d)] || CRY.f)[kind] || CRY.f.hit; let f = L[Math.floor(Math.random() * L.length)]; if (f === prev && L.length > 1) f = L[(L.indexOf(f) + 1) % L.length]; prev = f;
    const asked = now(), p = api.of(d).p; until = asked + 1; clip(f).then(b => { if (!b || now() - asked > 1.2) return; try { if (cur) cur.stop(); } catch (_) {} const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = Math.pow(2, p / 100 * 4 / 12) * (.985 + Math.random() * .03); g.gain.value = gain || .8; s.connect(g); g.connect(master);
      s.onended = () => { s.disconnect(); g.disconnect(); if (cur === s) cur = null; }; cur = s; s.start(); api.cries++; api.last = { clip: f, rate: s.playbackRate.value }; until = now() + b.duration / s.playbackRate.value + .5; }); return true;
  }
  api.cry = cry; api.speak = speak;
  /* in the creator: a breath as they turn to you, then a line */
  api.hear = d => { try { speechSynthesis.cancel(); } catch (_) {} return S.dialogueVoice76 !== false && speak('Good morning. I know this house.', d) || cry('hit', d, .55); };
  /* a blow lands: a cry, sooner and louder the worse it was; small things in a row stay quiet */
  if (typeof damagePlayer === 'function') damagePlayer = (old => function () {
    const h0 = typeof P !== 'undefined' ? P.hp : 0, r = old.apply(this, arguments); try { const took = h0 - P.hp; if (took >= .9 && !P.dead && P.hp > 0 && now() > until && mine()) { if (cry(took >= 9 ? 'hit' : 'light', null, took >= 9 ? .85 : .6)) until = Math.max(until, now() + (took >= 9 ? 2.4 : 5)); } } catch (e) { api.err = String(e && e.message || e); } return r; })(damagePlayer);
  if (typeof window !== 'undefined') window.HEIRVOICE16 = api; return api;
})();
