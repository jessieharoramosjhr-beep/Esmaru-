/* ===================== [EYE SOUND 16] BEGIN · owner claudeA · HH.eyeSound16 =====================
   Jessie, 28 Dec 2026: "Eagle eye should have its own fx and sounds, it should slow down all sounds including speaking, and make the sounds that are important clues to become more prominent"; of four
   clips with speech at 80, 70, 60 and 50%: "I like 1 it sounds good". The numbers below are that clip's.

   What it does while the Eye is open (055zzzzzzzg):
     one breath in as it opens, then a slow heart; in a fight the heart is quick and hard.
     the island    wind, sea, insects, birds and rain run as slow as the world does, sink with it, and go dull behind a low pass at 850 Hz.
     short sounds  a step, a blow, a door: 72% of their pitch; when they come is the world's business.
     speech        80% as fast and only a little lower (95%), so the words can be followed. A line that is being spoken when the Eye opens or shuts goes on from the same word.
     music         falls back to a fifth. The browser's own reading voice starts at 80% too, but cannot change once it has begun.
   It knows speech and music by the file they came from. Sounds made on the spot (tones, noise) are not slowed: what plays them is.

   Research: docs/EAGLE-EYE-SENSES.md. Speech is stretched by laying 40 ms windows where they fit the last one best (WSOLA), looking coarsely first and then finely, once for each line.
   Performance: nothing at all while the Eye is shut but a note of what is playing (at most 48 sounds). Saves: nothing. Test: tests/eye-sound.cjs. */
HH.eyeSound16 = (() => {
  const VOICE = .8, PITCH = .95, DULL = 850, A = { on: true, err: null, k: 0, slow: 1, kept: 0, swapped: 0, back: 0, made: 0, ms: 0, tts: 0, breaths: 0, beats: 0 };
  const oops = e => { A.err = String(e && e.stack || e).slice(0, 300); };
  /* ---------- what a recording is, from where it came ---------- */
  const RAW = new WeakMap(), IS = new WeakMap(), kindOf = u => /audio\/voice\//.test(u) ? 'voice' : /audio\/music\/|soundtrack\//.test(u) ? 'music' : '';
  if (window.fetch) { const f = window.fetch; window.fetch = function (u) { const p = f.apply(this, arguments), k = kindOf(String(u && u.url || u)); return !k ? p : p.then(r => { try { const ab = r.arrayBuffer; r.arrayBuffer = function () { return ab.apply(r, arguments).then(b => { RAW.set(b, k); return b; }); }; } catch (_) {} return r; }); }; }
  const BAC = window.BaseAudioContext || window.AudioContext || window.webkitAudioContext;
  if (BAC && BAC.prototype.decodeAudioData) { const d = BAC.prototype.decodeAudioData; BAC.prototype.decodeAudioData = function (raw, yes, no) { const k = RAW.get(raw); if (!k) return d.apply(this, arguments); return d.call(this, raw, yes && (b => { IS.set(b, k); yes(b); }), no) ?.then(b => { IS.set(b, k); return b; }); }; }

  /* ---------- speech, longer and at its own pitch ---------- */
  const LONG = new WeakMap();
  function stretch(x, f, sr) {
    const N = Math.round(sr * .04 / 16) * 16, H = N >> 1, S = Math.round(sr * .012), n = Math.floor(x.length / f), y = new Float32Array(n + N), w = new Float32Array(N), D = 8, m = Math.floor(x.length / D), c = new Float32Array(m), NC = N / D, SC = Math.ceil(S / D); let p = 0;
    for (let i = 0; i < N; i++) w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / N); for (let i = 0; i < m; i++) { let a = 0; for (let k = 0; k < D; k++) a += x[i * D + k]; c[i] = a / D; }
    for (let o = 0, k = 0; o < n; o += H, k++) {
      const at = Math.round(o * f); let best = at;
      if (k) {
        const t = p + H, tc = t / D | 0, ac = at / D | 0; let top = -1e9, bc = ac;
        for (let q = Math.max(0, ac - SC); q <= ac + SC && q + NC < m; q++) { let a = 0, e = 1e-9; for (let i = 0; i < NC; i++) { const v = c[q + i]; a += (c[tc + i] || 0) * v; e += v * v; } const s = a / Math.sqrt(e); if (s > top) { top = s; bc = q; } }
        top = -1e9; for (let q = Math.max(0, bc * D - D); q <= bc * D + D && q + N < x.length; q++) { let a = 0, e = 1e-9; for (let i = 0; i < N; i += 5) { const v = x[q + i]; a += (x[t + i] || 0) * v; e += v * v; } const s = a / Math.sqrt(e); if (s > top) { top = s; best = q; } }
      }
      for (let i = 0; i < N; i++) y[o + i] += (x[best + i] || 0) * w[i]; p = best;
    }
    return y.subarray(0, n);
  }
  function longer(b) { let l = LONG.get(b); if (l) return l; const t = performance.now(), x = b.getChannelData(0), y = stretch(x, VOICE / PITCH, b.sampleRate); l = AC.createBuffer(1, Math.max(1, y.length), b.sampleRate); l.getChannelData(0).set(y); LONG.set(b, l); A.made++; A.ms = Math.max(A.ms, performance.now() - t); return l; }

  /* ---------- everything that plays from a recording ---------- */
  const LIVE = new Set(), SP = window.AudioBufferSourceNode && AudioBufferSourceNode.prototype, start0 = SP && SP.start, stop0 = SP && SP.stop; let mine = false;
  const rateOf = q => q.short ? 1 - .28 * A.k : A.slow;
  if (SP) {
    SP.connect = function (to) { this.to16 = to; return AudioNode.prototype.connect.apply(this, arguments); };
    SP.start = function (when, off, dur) {
      const b = this.buffer; if (mine || !A.on || !b || this.context !== AC || LIVE.size >= 48) return start0.apply(this, arguments);
      const kind = IS.get(b) || '', r = start0.apply(this, arguments); if (kind === 'music') return r;
      const q = { n: this, b, kind, base: this.playbackRate.value, t: Math.max(when || 0, AC.currentTime), off: off || 0, dur, short: !this.loop && (dur === undefined ? b.duration - (off || 0) : dur) < 2, now: null, slow: false }; LIVE.add(q); A.kept = LIVE.size; this.addEventListener('ended', () => { if (!q.now) LIVE.delete(q); });
      if (A.k > .3) try { if (kind === 'voice') swap(q, true); else this.playbackRate.value = q.base * rateOf(q); } catch (e) { oops(e); }
      return r;
    };
  }
  /* the same line from the same word, slower or as it was */
  function swap(q, slow) {
    if (q.slow === slow || q.n.loop || q.dur !== undefined || !q.n.to16) return; const t = AC.currentTime, done = q.slow ? q.off + Math.max(0, t - q.t) * VOICE * q.base : q.off + Math.max(0, t - q.t) * q.base; if (q.b.duration - done < .3) return;
    const s = AC.createBufferSource(), at = Math.max(t, q.t), old = q.now || q.n; if (slow) { s.buffer = longer(q.b); s.playbackRate.value = PITCH * q.base; } else { s.buffer = q.b; s.playbackRate.value = q.base; }
    /* a voice from further off comes forward while the Eye is open, a near one is loud enough already */
    const g = AC.createGain(), v = q.n.to16.gain ? q.n.to16.gain.value : 1, up = v > .04 ? Math.min(2.4, Math.max(1, .8 / v)) : 1; g.gain.value = slow ? 1 : q.up || 1; g.gain.setTargetAtTime(slow ? up : 1, at, .18); q.up = up; AudioNode.prototype.connect.call(s, g); AudioNode.prototype.connect.call(g, q.n.to16);
    if (!q.now) { const n = q.n; q.end = n.onended; n.onended = null; n.stop = function (w) { try { stop0.call(q.now, w || 0); } catch (_) {} }; }
    old.onended = null; q.now = s; q.slow = slow; q.off = done; q.t = at; s.onended = ev => { g.disconnect(); LIVE.delete(q); if (q.end) q.end.call(q.n, ev); };
    start0.call(s, at, slow ? done / (VOICE / PITCH) : done); stop0.call(old, at); if (slow) A.swapped++; else A.back++;
  }
  /* <audio> players: speech keeps its pitch, everything else sinks */
  const PLAY = new Map(), HM = window.HTMLMediaElement && HTMLMediaElement.prototype;
  if (HM) { const p = HM.play; HM.play = function () { const el = this; try { if (el.tagName === 'AUDIO' && PLAY.size < 24 && !PLAY.has(el)) { const k = kindOf(el.currentSrc || el.src || ''); if (k !== 'music') { PLAY.set(el, { voice: k === 'voice', base: 0, keep: true }); const off = () => { el.removeEventListener('ended', off); el.removeEventListener('pause', off); const q = PLAY.get(el); if (q && q.base) { el.playbackRate = q.base; el.preservesPitch = q.keep; } PLAY.delete(el); }; el.addEventListener('ended', off); el.addEventListener('pause', off); if (A.k > .3) player(el, PLAY.get(el)); } } } catch (e) { oops(e); } return p.apply(el, arguments); }; }
  function player(el, q) { if (A.k > .02) { if (!q.base) { q.base = el.playbackRate || 1; q.keep = el.preservesPitch !== false; } el.preservesPitch = q.voice; el.playbackRate = q.base * (q.voice ? 1 - (1 - VOICE) * A.k : A.slow); } else if (q.base) { el.playbackRate = q.base; el.preservesPitch = q.keep; q.base = 0; } }
  if (window.speechSynthesis && speechSynthesis.speak) try { const s = speechSynthesis.speak; speechSynthesis.speak = function (u) { if (A.k > .3 && u) { u.rate = (u.rate || 1) * VOICE; A.tts++; } return s.call(speechSynthesis, u); }; } catch (_) {}

  /* ---------- the breath and the heart ---------- */
  const OWN = { heart: 'audio/sfx/heart.mp3', her: 'audio/voice/lisuna/lisuna_crawl_breath_01.mp3' }, GOT = {}; let asked = false, air = null;
  function fetchOwn() { if (asked || typeof AC === 'undefined' || !AC) return; asked = true; for (const k in OWN) fetch(OWN[k]).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(b => AC.decodeAudioData(b)).then(b => { GOT[k] = b; }).catch(() => {}); }
  function own(b, off, dur, rate, level, hz) { mine = true; try { const s = AC.createBufferSource(), g = AC.createGain(), t = AC.currentTime; s.buffer = b; s.playbackRate.value = rate; g.gain.value = 0; g.gain.setTargetAtTime(level, t, .03); g.gain.setTargetAtTime(0, t + dur * .8, dur * .08); g.dry16 = true; if (hz) { const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = .8; s.connect(f); f.connect(g); } else s.connect(g); g.connect(master); s.start(t, off, dur); s.onended = () => { s.disconnect(); g.disconnect(); }; } finally { mine = false; } }
  const canPlay = () => typeof AC !== 'undefined' && AC && AC.state === 'running' && master && S.volume > 0;
  function breath(who) {
    if (!canPlay()) return; A.breaths++; if (who === 'her' && GOT.her) return own(GOT.her, 0, 1.1, 1, .5);
    if (!air) { const n = AC.sampleRate * 1.1 | 0; air = AC.createBuffer(1, n, AC.sampleRate); const d = air.getChannelData(0); for (let i = 0; i < n; i++) { const u = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.06)), 1.4) * (.35 + .65 * u); } }   /* a breath drawn in swells to its end */
    own(air, 0, 1.1, 1, .13, 620);
  }
  function beat(fight) { if (!canPlay()) return; A.beats++; if (GOT.heart) own(GOT.heart, 0, .9, fight ? .95 : .82, fight ? .8 : .38); else try { tone(52, .11, fight ? .32 : .16, 'sine'); } catch (_) {} }

  /* ---------- how far in the Eye is: called every picture by whoever's Eye it is ---------- */
  let idle = 0, said = -1, watching = false;
  /* the Eye's own world has stopped being drawn (a scene, a menu): the sound must not stay sunk. Counted in pictures, not seconds: a phone that stutters must not flicker */
  function watch() { if (A.k > 0 && ++idle > 12) drive(0, 1); if (A.k > 0) requestAnimationFrame(watch); else watching = false; }
  function drive(k, slow) {
    idle = 0; if (!A.on) k = 0, slow = 1; if (Math.abs(k - said) < .008 && !(k === 0 && said !== 0) && !(k === 1 && said !== 1)) return; said = k; A.k = k; A.slow = slow; if (k > 0 && !watching) { watching = true; requestAnimationFrame(watch); }
    if (typeof AC === 'undefined' || !AC) return;
    try {
      for (const q of LIVE) if (q.kind === 'voice') { if (k > .3 && !q.slow) swap(q, true); else if (k < .5 && q.slow && k < was) swap(q, false); } else q.n.playbackRate.value = q.base * rateOf(q);
      for (const [el, q] of PLAY) player(el, q);
      const R = HH.placeSound16; if (R) { R.dull = k; R.music = 1 - .8 * k; }
    } catch (e) { oops(e); } was = k;
  }
  let was = 0;
  setInterval(() => { if (typeof running !== 'undefined' && running) fetchOwn(); }, 1000);
  { const E = HH.oneEye16; if (E) { E.onOpen.push(e => breath(e.why === 'hit' ? '' : 'his')); E.beat = beat; const f = focusTick; focusTick = function () { const r = f.apply(this, arguments); drive(E.slow >= .995 ? 0 : E.k, E.slow); return r; };
      const h = E.her; E.her = function (dt) { const s = h(dt); drive(s >= .995 ? 0 : (1 - s) / (1 - E.CALM), s); return s; }; } }
  return Object.assign(A, { drive, breath, beat, stretch, longer, LIVE, PLAY, fetchOwn, VOICE, PITCH, DULL });
})();
/* ===================== [EYE SOUND 16] END ===================== */
