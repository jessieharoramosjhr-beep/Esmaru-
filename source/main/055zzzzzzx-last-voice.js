/* ===================== [LAST VOICE 16] BEGIN · owner claudeA · HH.lastVoice16 =====================
   What: Lisuna's own recorded voice in Finding Aulinai (055zzzzzze, 055zzzzzzk). Jessie's takes, from 28 Dec 2026, made in ElevenLabs from
   docs/scripts/lisuna/open/the-last-line. A line with no file keeps its stand-in and its old length.
     - Her cries have a file for each loudness (05 whisper, 05b her own voice, 05c shout, 05d scream). The next words wait until these are said.
     - Tap faster or slower and she breaks off where the voice rests inside the take (REST), or at once from a whisper to a scream, and goes on at the new loudness.
     - Everything after the yelling has one recording, found by its English words (LINES).
     - All 62 are here since 28 Dec, and since that evening the seven of the walk with Asha and the lamp with Dara, when her voice is gone (asha 05 to 09, dara 02, lisuna 37: 055zzzzzzzg names them, 055zzze plays them). The seventeen of the way home (22, 23, 25 to 29, and the ten the others say) are played by their number from GOING HOME 16 (055zzzzzzz4), and are fetched
       when Lisuna gets up from the sand with her.
     - Out of doors: what comes back off the cliffs, and the sea under it, is OPEN AIR 16 (055zzzzzzz1). How loud: a third of the difference in LUFS is evened out, so a whisper can be heard over the surf and is still a whisper.
   A new file: put it in game/audio/voice/WHO/ and run tools/scripts/voice_table.py last (this file); nothing else.
   Sources: loudness in LUFS (ITU-R BS.1770), as in 055zzzzy. The third is [G].
   Performance: decoded when she comes near and dropped when she leaves; a few nodes for each take, nothing per frame. Saves: nothing. */
HH.lastVoice16 = (() => {
  /* folder, length, voice begins, voice ends, LUFS, where the voice rests */
  const TAKES = { /* TAKES */
    asha_last_01: ['asha', 4.28, 0.20, 4.00, -24.5, [2.0]],
    asha_last_02: ['asha', 2.77, 0.20, 2.45, -23.4, [0.95]],
    asha_last_03: ['asha', 6.03, 0.15, 5.80, -26.8, [0.95, 3.4]],
    asha_last_04: ['asha', 2.27, 0.10, 2.05, -24.0, [0.6]],
    asha_last_05: ['asha', 2.93, 0.05, 2.70, -22.2, [1.45]],
    asha_last_06: ['asha', 3.16, 0.25, 2.85, -25.7, [1.4]],
    asha_last_07: ['asha', 1.41, 0.35, 1.15, -23.1, []],
    asha_last_08: ['asha', 3.32, 0.15, 3.00, -20.6, [0.6, 1.8]],
    asha_last_09: ['asha', 2.43, 0.15, 2.20, -30.8, [0.85]],
    dara_last_01: ['dara', 2.77, 0.15, 2.45, -21.8, [0.5]],
    dara_last_02: ['dara', 5.07, 0.15, 4.75, -21.1, [1.7, 3.35]],
    elder_last_01: ['elder', 3.79, 0.15, 3.60, -32.7, [1.8]],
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
    lisuna_last_08: ['lisuna', 5.25, 0.15, 4.95, -27.3, [0.8, 2.3, 2.9, 3.5]],
    lisuna_last_08b: ['lisuna', 4.68, 0.15, 4.45, -21.8, [0.75, 2.0, 2.7, 3.35]],
    lisuna_last_08c: ['lisuna', 7.24, 0.10, 7.05, -17.1, [1.1, 2.5, 3.7, 4.8, 5.7]],
    lisuna_last_08d: ['lisuna', 5.56, 0.10, 5.25, -18.0, [1.0, 2.45, 2.95]],
    lisuna_last_09: ['lisuna', 5.56, 0.10, 5.25, -27.3, [0.5, 1.65, 2.55, 3.6]],
    lisuna_last_09b: ['lisuna', 5.80, 0.25, 5.45, -19.2, [1.1, 1.55, 3.55]],
    lisuna_last_09c: ['lisuna', 6.19, 0.15, 5.90, -17.9, [0.75, 2.35]],
    lisuna_last_09d: ['lisuna', 6.61, 0.15, 6.35, -16.4, [1.35, 4.05]],
    lisuna_last_10: ['lisuna', 3.55, 0.10, 3.25, -17.8, [0.6]],
    lisuna_last_10b: ['lisuna', 5.88, 0.15, 5.50, -17.8, [0.5, 1.5, 4.95]],
    lisuna_last_11: ['lisuna', 2.59, 0.15, 2.00, -24.7, [1.2]],
    lisuna_last_12: ['lisuna', 5.07, 0.10, 4.75, -24.4, [0.5, 1.1, 2.45, 3.85, 4.4]],
    lisuna_last_13: ['lisuna', 3.71, 0.20, 3.45, -23.8, [1.15, 1.7]],
    lisuna_last_14: ['lisuna', 5.49, 0.25, 5.10, -24.0, [1.75, 3.6]],
    lisuna_last_15: ['lisuna', 3.63, 0.15, 3.35, -27.0, [0.95]],
    lisuna_last_16: ['lisuna', 3.97, 0.20, 3.65, -30.7, [1.0, 1.85]],
    lisuna_last_17: ['lisuna', 4.75, 0.25, 4.45, -26.4, [2.25]],
    lisuna_last_18: ['lisuna', 4.68, 0.20, 4.40, -23.5, [1.15, 2.15, 2.75]],
    lisuna_last_19: ['lisuna', 9.09, 0.20, 8.75, -27.8, [1.65, 2.25, 2.75, 4.25, 6.55]],
    lisuna_last_20: ['lisuna', 3.87, 0.15, 3.65, -24.7, [1.05, 2.6]],
    lisuna_last_21: ['lisuna', 1.49, 0.20, 0.95, -21.7, []],
    lisuna_last_22: ['lisuna', 3.55, 0.10, 3.20, -21.0, [0.6, 1.3, 2.05]],
    lisuna_last_23: ['lisuna', 4.36, 0.15, 4.05, -24.2, [1.6, 2.15, 2.55]],
    lisuna_last_24: ['lisuna', 4.44, 0.25, 4.15, -23.5, [1.35, 2.25, 3.65]],
    lisuna_last_25: ['lisuna', 2.69, 0.20, 2.35, -23.3, [0.85]],
    lisuna_last_26: ['lisuna', 1.31, 0.15, 1.05, -26.4, []],
    lisuna_last_27: ['lisuna', 3.16, 0.20, 2.85, -24.2, [0.95]],
    lisuna_last_28: ['lisuna', 1.41, 0.10, 1.00, -25.4, []],
    lisuna_last_29: ['lisuna', 2.93, 0.15, 2.60, -25.8, [1.5]],
    lisuna_last_30: ['lisuna', 3.00, 0.20, 2.60, -23.6, [0.9, 1.5]],
    lisuna_last_31: ['lisuna', 3.00, 0.30, 2.60, -24.2, [1.05, 1.8]],
    lisuna_last_32: ['lisuna', 2.04, 0.20, 1.80, -25.3, []],
    lisuna_last_33: ['lisuna', 3.87, 0.05, 3.65, -26.2, [0.85, 2.25]],
    lisuna_last_34: ['lisuna', 3.24, 0.15, 2.60, -29.6, [1.85]],
    lisuna_last_35: ['lisuna', 4.91, 0.20, 4.60, -22.9, [1.7]],
    lisuna_last_36: ['lisuna', 3.71, 0.15, 3.45, -28.3, [1.0, 2.65]],
    lisuna_last_37: ['lisuna', 1.23, 0.30, 1.00, -20.6, []],
    neighbour_last_01: ['neighbour', 3.24, 0.05, 2.95, -21.5, [1.2]],
    neighbour_last_02: ['neighbour', 3.71, 0.20, 3.45, -19.9, [1.15, 2.1]],
    oren_last_01: ['oren', 2.04, 0.20, 1.70, -22.7, []],
    ralena_last_01: ['ralena-ptsd', 3.40, 0.10, 3.05, -24.0, [1.05]],
    /* TAKES END */ };
  const LINES = { 'Mom…': '11', 'Aulinai is…': '12', 'Mom. She’s cold.': '13', 'I got home. You… didn’t.': '14', 'I wasn’t here.': '15', 'Cut, cut. The sun’s still up.': '16', 'Tie, tie. I’m right beside you.': '17', 'Carry, carry. The dark’s coming.': '18', 'The field’s empty. Go home. I’ll bring the light.': '19',
    'Aulinai. Open your hand.': '20', 'Castilian cloth.': '21', 'You said I look like a goat.': '24', 'That’s my hair.': '30', 'You kept it.': '31', 'I’m not going.': '32', 'I can’t carry you.': '33', 'I’ll come back.': '34', 'There was a boat. I didn’t follow it.': '35', 'I’m here now.': '36' };
  const V = { on: true, err: null, cur: '', played: 0, log: [] }, BUF = new Map(), ENV = new Map(), ASK = new Map(); let now = null;
  const ready = () => V.on && !!S.volume && typeof AC !== 'undefined' && !!AC && AC.state === 'running' && !!master && !document.hidden;
  function load(id) {
    const t = TAKES[id]; if (!t || BUF.has(id) || ASK.has(id) || !S.volume || typeof AC === 'undefined' || !AC) return;
    ASK.set(id, fetch('audio/voice/' + t[0] + '/' + id + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => AC.decodeAudioData(b)).then(b => { BUF.set(id, b); }).catch(e => { V.err = id + ' ' + (e && e.message || e); }).finally(() => ASK.delete(id)));
  }
  /* near: the first ones. close: every cry there is. after: what she says when the yelling is over */
  const NEAR = /lisuna_last_0[1-4]$/, CRIES = /lisuna_last_(0[5-9]|10|11|12)/, HOME = /^(?!lisuna)|_last_2[2356789]$/, EVE = /^(asha_last_0[4-9]|dara_last_02|lisuna_last_(29|37))$/ /* the evening she has no voice, and Asha's promise */, SAID = new Set(Object.values(LINES).map(k => 'lisuna_last_' + k)); let warmed = '';
  function warm(what) { if (warmed === what || !S.volume) return; try { audioInit(); } catch (_) { return; } if (typeof AC === 'undefined' || !AC) return; warmed = what; for (const id in TAKES) if (what === 'near' ? NEAR.test(id) : what === 'close' ? CRIES.test(id) : what === 'home' ? HOME.test(id) && !EVE.test(id) : what === 'eve' ? EVE.test(id) : SAID.has(id) || /_last_12$/.test(id)) load(id); if (what === 'after') for (const id of [...BUF.keys()]) if (/lisuna_last_0/.test(id)) { BUF.delete(id); ENV.delete(id); } }
  function free() { hush(.15); BUF.clear(); ENV.clear(); warmed = ''; }
  function hush(sec) { const n = now; now = null; V.cur = ''; if (!n) return; try { n.g.gain.setTargetAtTime(0, AC.currentTime, Math.max(.015, sec / 3)); n.src.stop(AC.currentTime + sec + .05); } catch (_) {} }
  /* say it. from: skip the breath before the words. Gives back how long the words last, or 0 when there is no recording to play */
  function play(id, from) {
    const t = TAKES[id], b = BUF.get(id); if (!t || !b || !ready()) { if (t) load(id); return 0; }
    try { try { HH.lisunaVoice.stop(); } catch (_) {} hush(.09); const src = AC.createBufferSource(), g = AC.createGain(), at = Math.max(0, from || 0); src.buffer = b; g.gain.value = (/lisuna_last_(03|04|0\d[cd]|10b?)$/.test(id) ? 1.32 : 1.05) * Math.pow(10, Math.max(-3, Math.min(5, (-20 - t[4]) * .34)) / 20); src.connect(g); const lv = /lisuna_last_(03|0\dd|10b?)$/.test(id) ? 3 : /lisuna_last_(04|0\dc)$/.test(id) ? 2 : /lisuna_last_0\db$/.test(id) ? 1 : 0, air = HH.openAir16 ? HH.openAir16.voice(g, lv, P.x, P.y, P.z, /lisuna_last_02$/.test(id) ? .18 : undefined, t[3] - at) : null; if (!air) g.connect(master);
      const n = { id, src, g, t, t0: AC.currentTime - at }; src.onended = () => { try { src.disconnect(); g.disconnect(); if (air) for (const q of air) q.disconnect(); } catch (_) {} if (now === n) { now = null; V.cur = ''; } }; src.start(0, at); now = n; V.cur = id; V.played++; if (V.log.length < 60) V.log.push(id); return t[3] - at; } catch (e) { V.err = id + ' ' + (e && e.message || e); return 0; }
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
