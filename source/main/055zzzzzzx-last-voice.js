/* ===================== [LAST VOICE 16] BEGIN · owner claudeA · HH.lastVoice16 =====================
   What: Lisuna's own recorded voice in Finding Aulinai (055zzzzzze, 055zzzzzzk). Jessie's takes, from 28 Dec 2026, made in ElevenLabs from
   docs/scripts/lisuna/open/the-last-line. They come a few at a time, so a line with no file yet keeps its stand-in and its old length.
     - Her cries have a file for each loudness (05 whisper, 05b her own voice, 05c shout, 05d scream). The next words wait until these are said.
     - Tap faster or slower and she breaks off where the voice rests inside the take (REST), or at once from a whisper to a scream, and goes on at the new loudness.
     - Everything after the yelling has one recording, found by its English words (LINES).
     - A shout and a scream come back once off the cliffs. How loud: a third of the difference in LUFS is evened out, so a whisper can be heard over the surf and is still a whisper.
   A new file: put it in game/audio/voice/WHO/ and run tools/scripts/voice_table.py last (this file); nothing else.
   Sources: loudness in LUFS (ITU-R BS.1770), as in 055zzzzy. The echo and the third are [G].
   Performance: decoded when she comes near and dropped when she leaves; a few nodes for each take, nothing per frame. Saves: nothing. */
HH.lastVoice16 = (() => {
  /* folder, length, voice begins, voice ends, LUFS, where the voice rests */
  const TAKES = { /* TAKES */
    lisuna_last_01: ['lisuna', 3.55, 0.20, 3.25, -21.6, [0.8, 2.1]],
    lisuna_last_02: ['lisuna', 1.23, 0.15, 1.05, -17.6, []],
    lisuna_last_03: ['lisuna', 4.13, 0.10, 3.85, -15.8, [0.3, 1.85, 2.95]],
    lisuna_last_04: ['lisuna', 7.00, 0.10, 6.75, -17.5, [2.0, 3.0, 5.4]],
    lisuna_last_05: ['lisuna', 4.05, 0.15, 3.75, -25.2, [1.35, 1.8, 2.6]],
    lisuna_last_05b: ['lisuna', 5.49, 0.20, 5.15, -21.8, [1.15, 2.15, 3.3, 4.25]],
    lisuna_last_05c: ['lisuna', 3.40, 0.00, 3.20, -16.4, [1.1, 2.05]],
    lisuna_last_05d: ['lisuna', 6.11, 0.10, 5.85, -17.7, [2.95, 4.05]],
    lisuna_last_06: ['lisuna', 5.96, 0.10, 5.65, -25.5, [1.75, 3.8]],
    lisuna_last_06b: ['lisuna', 7.81, 0.20, 7.65, -20.2, [0.35, 0.7, 1.1, 1.6, 2.35, 3.7, 4.15, 5.2]],
    lisuna_last_06c: ['lisuna', 4.68, 0.10, 3.90, -16.6, [1.1, 2.35, 3.55]],
    lisuna_last_06d: ['lisuna', 5.72, 0.15, 5.50, -16.4, [1.7, 2.15, 3.35]],
    lisuna_last_07: ['lisuna', 4.13, 0.15, 3.90, -28.3, [1.1, 1.65, 2.95, 3.6]],
    lisuna_last_07b: ['lisuna', 3.08, 0.25, 2.75, -21.7, [1.0, 1.45]],
    lisuna_last_07c: ['lisuna', 4.36, 0.10, 4.10, -17.6, [1.5]],
    lisuna_last_07d: ['lisuna', 4.52, 0.10, 4.25, -14.5, [1.4, 1.95]],
    /* TAKES END */ };
  const LINES = { 'Mom…': '11', 'Aulinai is…': '12', 'Mom. She’s cold.': '13', 'I got home. You… didn’t.': '14', 'I wasn’t here.': '15', 'Cut, cut. The sun’s still up.': '16', 'Tie, tie. I’m right beside you.': '17', 'Carry, carry. The dark’s coming.': '18', 'The field’s empty. Go home. I’ll bring the light.': '19',
    'Aulinai. Open your hand.': '20', 'Castilian cloth.': '21', 'You said I look like a goat.': '24', 'That’s my hair.': '30', 'You kept it.': '31', 'I’m not going.': '32', 'I can’t carry you.': '33', 'I’ll come back.': '34', 'There was a boat. I didn’t follow it.': '35', 'I’m here now.': '36' };
  const V = { on: true, err: null, cur: '', played: 0, log: [] }, BUF = new Map(), ENV = new Map(), ASK = new Map(); let now = null, cliff = null;
  const ready = () => V.on && !!S.volume && typeof AC !== 'undefined' && !!AC && AC.state === 'running' && !!master && !document.hidden;
  function load(id) {
    const t = TAKES[id]; if (!t || BUF.has(id) || ASK.has(id) || !S.volume || typeof AC === 'undefined' || !AC) return;
    ASK.set(id, fetch('audio/voice/' + t[0] + '/' + id + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => { BUF.set(id, b); }).catch(e => { V.err = id + ' ' + (e && e.message || e); }).finally(() => ASK.delete(id)));
  }
  /* near: the first ones. close: every cry there is. after: what she says when the yelling is over */
  const NEAR = /_last_0[234]$/, CRIES = /_last_(0[5-9]|10|11|12)/; let warmed = '';
  function warm(what) { if (warmed === what || !S.volume) return; try { audioInit(); } catch (_) { return; } if (typeof AC === 'undefined' || !AC) return; warmed = what; for (const id in TAKES) if (what === 'near' ? NEAR.test(id) : what === 'close' ? CRIES.test(id) : !NEAR.test(id) && !/_last_(0|10)/.test(id)) load(id); if (what === 'after') for (const id of [...BUF.keys()]) if (/_last_0/.test(id)) { BUF.delete(id); ENV.delete(id); } }
  function free() { hush(.15); BUF.clear(); ENV.clear(); warmed = ''; }
  /* the shout that comes back: one delay, dull, much quieter, kept for good */
  function back() { if (cliff) return cliff; const d = AC.createDelay(1), f = AC.createBiquadFilter(), g = AC.createGain(); d.delayTime.value = .38; f.type = 'lowpass'; f.frequency.value = 1300; g.gain.value = .13; d.connect(f); f.connect(g); g.connect(master); return cliff = d; }
  function hush(sec) { const n = now; now = null; V.cur = ''; if (!n) return; try { n.g.gain.setTargetAtTime(0, AC.currentTime, Math.max(.015, sec / 3)); n.src.stop(AC.currentTime + sec + .05); } catch (_) {} }
  /* say it. from: skip the breath before the words. Gives back how long the words last, or 0 when there is no recording to play */
  function play(id, from) {
    const t = TAKES[id], b = BUF.get(id); if (!t || !b || !ready()) { if (t) load(id); return 0; }
    try { try { HH.lisunaVoice.stop(); } catch (_) {} hush(.09); const src = AC.createBufferSource(), g = AC.createGain(), at = Math.max(0, from || 0); src.buffer = b; g.gain.value = .92 * Math.pow(10, Math.max(-3, Math.min(5, (-20 - t[4]) * .34)) / 20); src.connect(g); g.connect(master); if (/_last_(03|04|0\d[cd]|10b?)$/.test(id)) g.connect(back());
      const n = { id, src, g, t, t0: AC.currentTime - at }; src.onended = () => { try { src.disconnect(); g.disconnect(); } catch (_) {} if (now === n) { now = null; V.cur = ''; } }; src.start(0, at); now = n; V.cur = id; V.played++; if (V.log.length < 60) V.log.push(id); return t[3] - at; } catch (e) { V.err = id + ' ' + (e && e.message || e); return 0; }
  }
  /* seconds of voice still to come; and where in it she is */
  const left = () => now ? Math.max(0, now.t[3] - (AC.currentTime - now.t0)) : 0, pos = () => now ? AC.currentTime - now.t0 : 0;
  /* may she break off here? in a rest of the voice, or anywhere when she must */
  function rest() { if (!now) return true; const p = pos(); for (const r of now.t[5]) if (p >= r && p < r + .25) return true; return p >= now.t[3] - .05; }
  const line = s => { const k = LINES[String(s || '').replace(/[“”]/g, '').trim()]; return k ? play('lisuna_last_' + k) : (hush(.2), 0); };
  /* how far her jaw is open now, or -1 */
  function jaw() { const M = HH.ralenaMemory?.mouth; if (!now || !M) return -1; if (!ENV.has(now.id)) try { ENV.set(now.id, M.envelope(BUF.get(now.id)) || null); } catch (_) { ENV.set(now.id, null); } const e = ENV.get(now.id); return e ? M.jaw(e, pos()) : -1; }
  return Object.assign(V, { TAKES, LINES, warm, free, play, line, hush, left, pos, rest, jaw, has: id => !!TAKES[id], ready: id => BUF.has(id) });
})();
/* ===================== [LAST VOICE 16] END ===================== */
