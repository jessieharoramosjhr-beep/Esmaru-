/* ===================== [FALL VOICE 16] BEGIN =====================
   What comes out of Lisuna when her foot goes, while she rolls, when she lands with no air in her, and at the end (docs/RUNNING.md, "Her voice when she falls"; HH.fallVoice16).
   Why: the falls (055zzzzzzzk) had only the pain takes she uses for spines and blows, one of each. Jessie recorded these eight for it, 29 Dec 2026, asked for by "Is there already like voiceover for when she falls".
   They are breath, not lines, so nothing is written under them (Jessie: captions are only what somebody says).
   - A slip has to be heard as the foot goes. A file that is still being decoded comes late, so all of them are made ready when a walk begins and kept: together 1.6 MB.
   - Rolling, the breath is knocked out of her each time she comes down on something: her two takes are sixteen grunts one after the other, and one of them is played on each blow, so it is heard when it is seen.
   - Landed hard she has no air first. The cry she had there before (055zzzzz6) comes only from the very worst.
   - The evening her voice is gone (055zzzzzzzg) only the takes with no voice in them are used.
   ================================================================= */
HH.fallVoice16 = (() => {
  const SET = { slip: [1, 2, 3, 4], roll: [1, 2], winded: [1, 2], fall_end: [1] }, AIR = { slip: [1, 3], winded: [1], fall_end: [1] }, GAIN = { slip: .62, roll: .80, winded: .82, fall_end: .70 };
  /* where each grunt begins in the two rolls, and how long it is (measured in the files) */
  const HIT = { 1: [[.03, .30], [.60, .30], [1.12, .36], [1.74, .36], [2.38, .36], [3.04, .34], [3.58, .32], [4.18, .34], [4.82, .38]], 2: [[.03, .34], [.38, .32], [.84, .36], [1.54, .34], [2.26, .34], [2.94, .40], [3.72, .48]] };
  let hits = [], hitI = 0;
  const V = { on: true, log: [], err: null, last: null, at: -99, SET }, buf = new Map(), was = {}; let busy = false, src = null, gain = null, kind = '', end = 0;
  const now = () => performance.now() * .001, fail = e => { V.err = String(e && e.message || e); };
  /* one after the other, so a slow phone never decodes two in one picture */
  V.warm = async () => {
    if (busy || !V.on || !S.volume) return; try { audioInit(); } catch (_) { return; } if (!AC) return; busy = true;
    try { for (const k in SET) for (const n of SET[k]) { const id = k + '_0' + n; if (buf.has(id)) continue; const r = await fetch('audio/voice/lisuna/lisuna_' + id + '.mp3'); if (!r.ok) throw Error(id + ' ' + r.status); buf.set(id, await AC.decodeAudioData(await r.arrayBuffer())); } } catch (e) { fail(e); }
    busy = false;
  };
  V.ready = () => buf.size;
  V.stop = (fade = .09) => { if (!src) return; const s = src, g = gain, t = AC.currentTime; src = gain = null; kind = ''; try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + fade); s.stop(t + fade + .02); } catch (e) { fail(e); } };
  /* true: it is heard */
  V.say = (k, k01 = 1) => {
    try {
      if (!V.on || document.hidden || !S.volume || !AC || !master || !SET[k]) return false;
      const t = now(); if (k === 'slip' && (t - V.at < 2.5 || kind)) return false;   /* a foot that goes twice is one fright */
      const gone = !!HH.noVoice16?.gone?.(), list = gone ? AIR[k] : SET[k]; if (!list) return false;
      if (k === 'roll') { if (!hits.length) { for (const f in HIT) for (const h of HIT[f]) hits.push([+f, h[0], h[1]]); hitI = Math.random() * hits.length | 0; } if (t - V.at < .30 && kind === 'roll') return false; }   /* one breath at a time */
      let cut = null, n = list[Math.min(list.length - 1, Math.random() * list.length | 0)]; if (n === was[k] && list.length > 1) n = list[(list.indexOf(n) + 1) % list.length]; if (k === 'roll') { hitI = (hitI + 1 + (Math.random() * 3 | 0)) % hits.length; cut = hits[hitI]; n = cut[0]; }
      const b = buf.get(k + '_0' + n); if (!b) { V.warm(); return false; }
      HH.lisunaVoice?.stop?.(); V.stop(.04); was[k] = n;
      const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; const lv = GAIN[k] * (.7 + .3 * Math.min(1, k01)); g.gain.value = lv; s.connect(g); g.connect(master);
      s.onended = () => { try { s.disconnect(); g.disconnect(); } catch (_) {} if (src === s) { src = gain = null; kind = ''; } }; if (cut) { const c = AC.currentTime; g.gain.setValueAtTime(lv, c + cut[2] - .05); g.gain.linearRampToValueAtTime(0, c + cut[2]); s.start(0, cut[1], cut[2]); } else s.start();
      src = s; gain = g; kind = k; end = t + (cut ? cut[2] : b.duration); V.at = t; V.last = k + '_0' + n; V.log.push(V.last); if (V.log.length > 24) V.log.shift(); return true;
    } catch (e) { fail(e); return false; }
  };
  V.busy = () => !!src; V.kind = () => kind; V.left = () => src ? Math.max(0, end - now()) : 0;
  return V;
})();
/* ===================== [FALL VOICE 16] END ===================== */
