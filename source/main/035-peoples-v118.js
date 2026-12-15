/* ===================== [PEOPLES v118] END ===================== */

/* ===================== [DRUMS v118] BEGIN ===================== */
/* owner claudeB, 26 Nov 2026. Jessie: theme songs for the three mainland peoples; the Tálowe are the musical people, with Afro drums,
   bongo-like pairs among them; the drums are heard in play and you SEE them played in the camps; every Tálowe rhythm has a meaning:
   warning, celebration, grief, and the rest. Her answers: camps at dusk plus festivals (the forest village and the free quarters every
   evening; the enslaved only on feast days or in secret); the Crown can ban the drums as a law, and some camps drum in secret and get
   caught; songs are instruments plus wordless call and response.
   Everything is made live in the game's own WebAudio (AC, master): no files. Each camp is a sound source at its fire, louder as you
   come closer, panned left and right by where it is from you, dulled by distance. While you are close the score steps back.
   The meanings (DR118_MEAN): the call (dusk: come to the fire), each people's song, celebration (a birth, a wedding, a freedom, the
   harvest festival), grief (a death in the camp), warning (danger: the Pale at night, one of theirs roped, struck down or killed; the
   camp runs for the houses and the other camps drum it on), welcome (you walk in while they play and they like you), work (mornings
   while a village is still building), low drums (drummed softly in secret under the ban). You learn what a rhythm means when a Tálowe
   tells you: one beside you explains it the first time, or ask any Tálowe "What do the drums say?". Tálo names for the rhythms are
   Claude A's to give (DR118_TALO); until then the English name shows. */
const DR118 = { t: 0, circ: {}, stat: { notes: 0, songs: 0, warnings: 0, relays: 0, caught: 0 }, voiceT: 0, duckT: 0, ks: new Map(), mesh: null, lastCap: {} };
const DR118_TALO = {}; /* Claude A: the Tálo word for each meaning, e.g. DR118_TALO.warning = '...' */
const DR118_MEAN = {
  call: { name: 'The call', says: 'Come to the fire. The day is done.' },
  talowe: { name: 'Song of the walled towns', says: 'The Tálowe song: we were the towns behind the lagoons, and we still are.' },
  ndasaro: { name: 'Song of the Saro', says: 'The Ndasaro song: the river, the king’s grass, the ones who walked before.' },
  hirombe: { name: 'The rice song', says: 'The Hirombe song: plant together, the tide comes whether you are ready or not.' },
  celebrate: { name: 'Celebration', says: 'Something good has happened here: a child, a wedding, a freedom. Come and dance.' },
  grief: { name: 'Grief', says: 'One of ours has died. Sit with us. Do not dance tonight.' },
  warning: { name: 'Warning', says: 'Danger is coming. Get the children inside and pass the word on.' },
  welcome: { name: 'Welcome', says: 'A guest is at the fire. Let them in.' },
  work: { name: 'Work', says: 'Lift together. Keep the pace.' },
  secret: { name: 'Low drums', says: 'We are still here. (Drummed softly, against the law.)' } };
function dr118S() { try { if (typeof campaignOn70 !== 'function' || !campaignOn70()) return null; return CAMP70.drums118 ||= { ban: false, known: {}, taken: {}, grief: {}, joy: {}, secretNight: {}, looked: 0 }; } catch (_) { return null; } }
function dr118Hour() { const p = tod < .6 ? tod * .5 / .6 : .5 + (tod - .6) * .5 / .4; return ((p * 24 + 6) % 24 + 24) % 24; }
function dr118P118(e) { try { return typeof p118Of === 'function' ? p118Of(e) : (e.v && e.v.p118) || null; } catch (_) { return null; } }
function dr118PeopleOf(e) { const R = dr118P118(e); if (!R) return null; const p = R.people; return ['ndasaro', 'talowe', 'hirombe'].includes(p) ? p : ['ndasaro', 'talowe', 'hirombe'].includes(R.origin) ? R.origin : null; }
function dr118Name(m) { return DR118_TALO[m] ? DR118_TALO[m] + ' (' + DR118_MEAN[m].name.toLowerCase() + ')' : DR118_MEAN[m].name; }
/* ---------- the camps ---------- */
function dr118Camps() { const out = []; let P1 = null; try { P1 = typeof P118 !== 'undefined' ? P118 : null; } catch (_) {} if (!P1) return out; const all = villagers().filter(e => e.v && !e.dead);
  const byIds = ids => { const set = new Set(ids || []); return all.filter(e => set.has(uid68(e))); };
  for (const k of ['forest', 'quarters']) { const V = P1[k]; if (!V || !V.fire) continue; out.push({ id: k, x: V.fire.x + .5, z: V.fire.z + .5, y: V.fire.y + 1, members: byIds(V.people), town: k === 'quarters', V }); }
  const held = all.filter(e => { try { return p118Held(e) && p118Mainland(e); } catch (_) { return false; } });
  if (held.length) { let sx = 0, sz = 0, n = 0; for (const e of held) { const b = propById(e.v.home); if (b) { sx += b.x + 2; sz += b.z + 2; n++; } } if (n) { const x = sx / n, z = sz / n; out.push({ id: 'held', x, z, y: groundY(Math.floor(x), Math.floor(z)) + 1, members: held, town: true, held: 1 }); } }
  return out; }
/* ---------- the sound: one bus per camp (gain, air, pan) into the game's master ---------- */
function dr118Bus(c) { if (c.bus || !AC || !master) return c.bus; const g = AC.createGain(), lp = AC.createBiquadFilter(), pan = AC.createStereoPanner ? AC.createStereoPanner() : null; g.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 16000;
  g.connect(lp); if (pan) { lp.connect(pan); pan.connect(master); } else lp.connect(master); const rv = AC.createDelay(.5), fb = AC.createGain(), rl = AC.createBiquadFilter(); rv.delayTime.value = .11; fb.gain.value = .22; rl.type = 'lowpass'; rl.frequency.value = 2400; g.connect(rv); rv.connect(rl); rl.connect(fb); fb.connect(rv); rl.connect(lp); /* a short room of trees and huts */
  return c.bus = { g, lp, pan }; }
function dr118Env(o, t, a, d, v) { o.gain.setValueAtTime(0.0001, t); o.gain.linearRampToValueAtTime(v, t + a); o.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
function dr118Osc(c, t, type, f0, f1, dur, v, att, fq) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + Math.min(dur, fq || dur)); dr118Env(g, t, att || .003, dur, v); o.connect(g); g.connect(c.bus.g); o.start(t); o.stop(t + dur + .05); DR118.stat.notes++; }
function dr118Noise(c, t, type, fc, q, dur, v, att) { const s = AC.createBufferSource(); s.buffer = noiseBuffer; const f = AC.createBiquadFilter(), g = AC.createGain(); f.type = type; f.frequency.value = fc; f.Q.value = q || 1; dr118Env(g, t, att || .002, dur, v); s.connect(f); f.connect(g); g.connect(c.bus.g); s.start(t, Math.random() * 1.5); s.stop(t + dur + .05); }
/* drums: a goblet hand drum (bass, tone, slap), the bongo-like pair, the big bass drum, the iron bell, the shaker, the talking drum */
function dr118Djembe(c, t, k, v, tune) { const T = tune || 1; if (k === 'B') { dr118Osc(c, t, 'sine', 82 * T, 54 * T, .34, .9 * v, .002, .12); dr118Noise(c, t, 'lowpass', 340, 1, .06, .35 * v); }
  else if (k === 't') { dr118Osc(c, t, 'sine', 232 * T, 205 * T, .17, .55 * v); dr118Osc(c, t, 'triangle', 470 * T, 430 * T, .08, .16 * v); dr118Noise(c, t, 'bandpass', 900, 1.4, .05, .25 * v); }
  else { dr118Noise(c, t, 'bandpass', 2300, 1.1, .07, .9 * v); dr118Osc(c, t, 'sine', 390 * T, 330 * T, .05, .3 * v); dr118Noise(c, t, 'highpass', 5000, .7, .02, .4 * v); } }
function dr118Bongo(c, t, hi, v) { dr118Osc(c, t, 'sine', hi ? 560 : 390, hi ? 470 : 330, .11, .5 * v, .001, .05); dr118Noise(c, t, 'bandpass', hi ? 3400 : 2600, 2, .025, .3 * v); }
function dr118Dundun(c, t, v, open) { dr118Osc(c, t, 'sine', 64, 50, open ? .55 : .18, .95 * v, .002); dr118Osc(c, t, 'square', 1900, 1500, .012, .08 * v); }
function dr118Bell(c, t, v, low) { const f = low ? 640 : 860; dr118Osc(c, t, 'square', f, f, .2, .07 * v, .001); dr118Osc(c, t, 'sine', f * 1.47, f * 1.47, .14, .09 * v, .001); dr118Osc(c, t, 'sine', f * 2.76, f * 2.7, .05, .04 * v, .001); }
function dr118Shaker(c, t, v) { dr118Noise(c, t, 'highpass', 5200, .8, .055, .22 * v, .006); }
function dr118Talk(c, t, f0, f1, v) { dr118Osc(c, t, 'sine', f0, f1, .32, .6 * v, .004, .2); dr118Osc(c, t, 'triangle', f0 * 2, f1 * 2, .1, .12 * v); dr118Noise(c, t, 'bandpass', 1200, 2, .03, .2 * v); }
function dr118Clap(c, t, v) { for (let i = 0; i < 3; i++) dr118Noise(c, t + i * .007 + Math.random() * .004, 'bandpass', 1300 + i * 400, 1.2, .045, .22 * v); }
function dr118Water(c, t, v) { dr118Osc(c, t, 'sine', 96, 68, .22, .7 * v, .002); dr118Noise(c, t, 'lowpass', 500, 1, .05, .25 * v); }
/* strings and bars: a kora-like harp-lute (plucked strings made by Karplus-Strong once per pitch), a balafon (wood bars and the gourd buzz) */
function dr118KS(f) { const k = Math.round(f); if (DR118.ks.has(k)) return DR118.ks.get(k); const sr = AC.sampleRate, n = Math.floor(sr * 1.8), b = AC.createBuffer(1, n, sr), d = b.getChannelData(0), N = Math.max(2, Math.round(sr / f)), ring = new Float32Array(N);
  for (let i = 0; i < N; i++) ring[i] = Math.random() * 2 - 1; let p = 0; for (let i = 0; i < n; i++) { const a = ring[p], q = ring[(p + 1) % N]; d[i] = a; ring[p] = (a + q) * .4985; p = (p + 1) % N; } DR118.ks.set(k, b); return b; }
function dr118Kora(c, t, f, v) { const s = AC.createBufferSource(), g = AC.createGain(), lp = AC.createBiquadFilter(); s.buffer = dr118KS(f); lp.type = 'lowpass'; lp.frequency.value = 3800; g.gain.value = .55 * v; s.connect(lp); lp.connect(g); g.connect(c.bus.g); s.start(t); s.stop(t + 1.8); DR118.stat.notes++; }
function dr118Balafon(c, t, f, v) { dr118Osc(c, t, 'sine', f, f, .32, .55 * v, .001); dr118Osc(c, t, 'sine', f * 3.93, f * 3.9, .05, .18 * v, .001); const o = AC.createOscillator(), bp = AC.createBiquadFilter(), g = AC.createGain(); o.type = 'sawtooth'; o.frequency.value = f; bp.type = 'bandpass'; bp.frequency.value = f * 6; bp.Q.value = 3; dr118Env(g, t, .002, .09, .05 * v); o.connect(bp); bp.connect(g); g.connect(c.bus.g); o.start(t); o.stop(t + .15); }
/* voices: wordless call and response (a lead, then the group a third apart), formant-shaped, with a vibrato that grows into the note */
const DR118_VOW = { a: [800, 1180], o: [480, 820], e: [420, 1950], u: [330, 700], i: [300, 2250] };
function dr118Voice(c, t, f, dur, vow, v, group) { const F = DR118_VOW[vow] || DR118_VOW.a, n = group ? 3 : 1; for (let k = 0; k < n; k++) { const o = AC.createOscillator(), lfo = AC.createOscillator(), lg = AC.createGain(), g = AC.createGain(), mix = AC.createGain();
    o.type = 'sawtooth'; const fk = f * (group ? [1, 1.26, .75][k] : 1) * (1 + (k - 1) * .004); o.frequency.setValueAtTime(fk * .97, t); o.frequency.linearRampToValueAtTime(fk, t + .07); lfo.frequency.value = 5.2 + k * .3; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(fk * .012, t + dur * .6); lfo.connect(lg); lg.connect(o.frequency);
    for (const [fc, q, a] of [[F[0], 6, 1], [F[1], 9, .5]]) { const bp = AC.createBiquadFilter(), ga = AC.createGain(); bp.type = 'bandpass'; bp.frequency.value = fc; bp.Q.value = q; ga.gain.value = a; o.connect(bp); bp.connect(ga); ga.connect(mix); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(.32 * v / n * (group ? 1.6 : 1), t + .06); g.gain.setValueAtTime(.32 * v / n * (group ? 1.6 : 1), t + dur * .8); g.gain.exponentialRampToValueAtTime(.0001, t + dur + .12); mix.connect(g); g.connect(c.bus.g);
    o.start(t); lfo.start(t); o.stop(t + dur + .2); lfo.stop(t + dur + .2); } DR118.stat.notes++; }
/* ---------- the rhythms (every pulse; 12 per bar for the 12/8 ones, 16 for the 4/4 ones) ---------- */
const DR118_PENT = [0, 3, 5, 7, 10], DR118_MAJ = [0, 2, 4, 7, 9];
function dr118Hz(root, scale, deg) { const o = Math.floor(deg / scale.length), s = scale[((deg % scale.length) + scale.length) % scale.length]; return root * Math.pow(2, (s + 12 * o) / 12); }
const DR118_SONG = {
  /* the call: the lead drum's signature twice (slap slap, tone tone, bass), then the people's song */
  call: { bpm: 100, n: 16, bars: 4, play(c, t, k, b) { const L = 'S.S.tt.B........'[k]; if (L !== '.') { dr118Djembe(c, t, L === 'S' ? 's' : L, 1); c.hit(0, t, L); } if (b >= 2 && k % 4 === 0) { dr118Dundun(c, t, .6, true); c.hit(3, t); } } },
  /* Tálowe: the full ensemble in 12/8: the iron bell's standard pattern, the shaker, the big drum, the bongo-like pair answering, a
     support drum, the lead drum's phrases, and call and response every four bars */
  talowe: { bpm: 112, n: 12, bars: 32, play(c, t, k, b) { const bell = 'x.x.xx.x.x.x'[k], sup = 'B.ts.tB.ts.t'[k], dun = (b % 2 ? 'B..b..B.....' : 'B.....B..b..')[k], bon = '..h.hl..h.hl'[k];
      if (bell === 'x') dr118Bell(c, t, .9); dr118Shaker(c, t, k % 3 === 0 ? 1 : .45); if (dun !== '.') { dr118Dundun(c, t, dun === 'B' ? 1 : .6, dun === 'B'); c.hit(3, t); }
      if (bon !== '.') { dr118Bongo(c, t, bon === 'h', .8); c.hit(2, t); } if (sup !== '.') { dr118Djembe(c, t, sup === 's' ? 's' : sup === 'B' ? 'B' : 't', .55, .92); c.hit(1, t, sup); }
      const ph = c.lead || (c.lead = []); if (k === 0) { const pool = ['s.s.ss.t.t..', 'B..s.s.s.tt.', 'ss.ss.ss.t.t', 's..t..s..tt.', 'tt.s.tt.s.B.', 'ssssss.t.t.B']; c.lead = b % 8 === 7 ? 'S..S..S..B..'.split('') : pool[(Math.random() * pool.length) | 0].split(''); }
      const l = (c.lead || [])[k]; if (l && l !== '.') { dr118Djembe(c, t, l === 'S' || l === 's' ? 's' : l, l === 'S' ? 1.2 : .85); c.hit(0, t, l); }
      if (k % 3 === 0 && b % 4 >= 2) dr118Clap(c, t, k % 6 === 0 ? .9 : .6);
      dr118Chant(c, t, k, b, 12, 220, DR118_PENT); } },
  ndasaro: { bpm: 88, n: 12, bars: 32, play(c, t, k, b) { const sc = [0, 2, 4, 6, 7, 9, 11], R = 174.6, arp = [0, 4, 7, 9, 4, 7, 11, 9, 7, 4, 7, 9], d = arp[k] + (b % 4 === 3 ? -2 : 0);
      dr118Kora(c, t, dr118Hz(R, sc, d), k % 3 === 0 ? 1 : .7); if (k === 0 || k === 6) dr118Kora(c, t, dr118Hz(R / 2, sc, b % 2 ? 4 : 0), .9); c.hit(0, t);
      const tk = (b % 2 ? '..x.x..x.x.x' : '..x.xx....x.')[k]; if (tk === 'x') { const up = Math.random() < .5; dr118Talk(c, t, up ? 120 : 175, up ? 175 : 115, .8); c.hit(1, t); }
      if ('x..x.x..x..x'[k] === 'x') { dr118Water(c, t, .5); } if (c.talowe && 'B.ts.tB.ts.t'[k] !== '.') { const s = 'B.ts.tB.ts.t'[k]; dr118Djembe(c, t, s === 's' ? 's' : s === 'B' ? 'B' : 't', .4); c.hit(2, t, s); }
      if (b % 4 === 1 && k === 0) { const ph = [[7, 2.2], [6, 1.1], [5, 1.1], [4, 2.2], [2, 1.6]]; let tt = t; for (const [dg, du] of ph) { dr118Voice(c, tt, dr118Hz(R, sc, dg), du * 60 / 88 * .9, 'a', .7); tt += du * 60 / 88; } } } },
  hirombe: { bpm: 108, n: 16, bars: 32, play(c, t, k, b) { const R = 146.8, A = [4, -1, 5, -1, 7, -1, 5, -1, 4, -1, 2, -1, 4, -1, 1, -1], B = [-1, 2, -1, 0, -1, 2, -1, 4, -1, 2, -1, 0, -1, -1, 2, 0];
      if (A[k] >= 0) { dr118Balafon(c, t, dr118Hz(R * 2, DR118_PENT, A[k] + (b % 4 === 2 ? 1 : 0)), .9); c.hit(0, t); } if (B[k] >= 0) { dr118Balafon(c, t, dr118Hz(R, DR118_PENT, B[k]), .7); c.hit(0, t); }
      dr118Noise(c, t, 'bandpass', 4200, 1.5, .045, k % 4 === 0 ? .35 : .15); const w = 'W...w.W...w.w...'[k]; if (w !== '.') { dr118Water(c, t, w === 'W' ? 1 : .6); c.hit(1, t); }
      if (c.talowe) { const s = 'B...t.t.B...t.s.'[k]; if (s !== '.') { dr118Djembe(c, t, s === 's' ? 's' : s, .45); c.hit(2, t, s); } } dr118Chant(c, t, k, b, 16, 196, DR118_PENT, 'o'); } },
  /* celebration: Tálowe in 12/8 at full tilt, double bell, the bongos running, the lead drum soloing, everyone answering */
  celebrate: { bpm: 126, n: 12, bars: 40, play(c, t, k, b) { DR118_SONG.talowe.play(c, t, k, b); if ('x.xx.x.xx.x.'[k] === 'x') dr118Bell(c, t, .6, true); if (k % 2) { dr118Bongo(c, t, k % 4 === 1, .5); c.hit(2, t); } } },
  /* grief: slow, the big drum muffled on the long beats, low tones like a heart, no bell, a single voice falling; nobody dances */
  grief: { bpm: 46, n: 12, bars: 16, play(c, t, k, b) { if (k === 0) { dr118Dundun(c, t, .8, true); c.hit(3, t); } if (k === 7) { dr118Dundun(c, t, .45, true); c.hit(3, t); } if (k === 9 || k === 10) { dr118Djembe(c, t, 't', .35, .8); c.hit(0, t, 't'); }
      if (k === 0 && b % 2 === 0) { const R = 196, ph = [[4, 1.5], [3, 1.5], [2, 2], [1, 1], [0, 3]]; let tt = t + .2; for (const [dg, du] of ph) { dr118Voice(c, tt, dr118Hz(R, DR118_PENT, dg), du * 60 / 46 * .32, 'o', .75); tt += du * 60 / 46 * .33; } } } },
  /* warning: 4/4 and fast, the high drums rolling without stopping, the big drum on every beat; every fourth bar three huge slaps and
     silence: "listen". Heard much farther than any song. */
  warning: { bpm: 148, n: 16, bars: 12, far: 1, play(c, t, k, b) { if (b % 4 === 3) { if (k === 0 || k === 3 || k === 6) { dr118Djembe(c, t, 's', 1.35); c.hit(0, t, 'S'); dr118Dundun(c, t, 1, true); c.hit(3, t); } return; }
      dr118Djembe(c, t, k % 2 ? 's' : 't', .9 + .1 * (k % 4 === 0)); c.hit(0, t, 's'); dr118Bongo(c, t, k % 2 === 0, .7); c.hit(2, t); if (k % 4 === 0) { dr118Dundun(c, t, 1, false); c.hit(3, t); } if (k % 2 === 0) { dr118Djembe(c, t, 'B', .55); c.hit(1, t, 'B'); } } },
  welcome: { bpm: 112, n: 12, bars: 2, play(c, t, k, b) { const L = 'S.S.S.tt.B..'[k]; if (L !== '.') { dr118Djembe(c, t, L === 'S' ? 's' : L, 1.1); c.hit(0, t, L); } if (k === 0) dr118Bell(c, t, 1); } },
  work: { bpm: 96, n: 16, bars: 24, play(c, t, k, b) { if (k === 0 || k === 8) { dr118Dundun(c, t, .8, false); c.hit(3, t); } if (k === 4 || k === 12) { dr118Djembe(c, t, 't', .7); c.hit(0, t, 't'); dr118Bell(c, t, .6, true); } if (k % 4 === 2) { dr118Bongo(c, t, k % 8 === 2, .5); c.hit(2, t); } } },
  secret: { bpm: 84, n: 12, bars: 12, quiet: 1, play(c, t, k, b) { const s = 't..t.tt..t..'[k]; if (s !== '.') { dr118Djembe(c, t, 't', .35, .9); c.hit(0, t, 't'); } if (k === 0) { dr118Djembe(c, t, 'B', .3); c.hit(1, t, 'B'); } if (k === 0 && b % 3 === 0) dr118Voice(c, t + .1, 220, 1.6, 'u', .35, true); } } };
/* call and response: four bars the lead sings, four the group answers a step higher, around the people's scale */
function dr118Chant(c, t, k, b, n, R, sc, vow) { if (k !== 0 || b < 2) return; const beat = 60 / (c.song.bpm) * (n === 12 ? 1 : 1), cyc = b % 8; const lines = [[4, 3, 2, 2], [2, 3, 4, 3], [5, 4, 2, 0], [2, 2, 3, 1]], L = lines[(b >> 3) % lines.length];
  if (cyc === 0 || cyc === 2) { let tt = t; for (const dg of L) { dr118Voice(c, tt, dr118Hz(R, sc, dg), beat * .85, vow || 'e', .65); tt += beat; } }
  if (cyc === 1 || cyc === 3) { let tt = t; for (const dg of L) { dr118Voice(c, tt, dr118Hz(R, sc, dg + 1), beat * .85, vow === 'o' ? 'a' : 'o', .6, true); tt += beat; } } }
/* ---------- what each camp plays now ---------- */
function dr118Want(c, Q) { const h = dr118Hour(), dusk = h >= 18.2 && h < 21.5, morning = h >= 9 && h < 10.2, night = h >= 20.5 || h < 4, id = c.id, now = dayCount;
  if (c.warnUntil && cbNow() < c.warnUntil) return 'warning';
  if (Q.taken[id] > now) return null; const feastDay = typeof P118 !== 'undefined' && P118 && P118.feastDay === now, feast = now % 7 === 0 || feastDay, banned = Q.ban && c.town && !feastDay; /* v118.3 claudeA merge: the Rosary brotherhood's feast lifts the ban for the day */
  { const ask = typeof p118DrumAsk === 'function' ? p118DrumAsk(c, Q, banned, feast) : undefined; if (ask !== undefined) return ask; } /* v118.3 claudeA merge: [PEOPLES v118]'s reasons first (market night, ring, praise, rice line, naming, funeral) */
  if (dusk) { if (Q.grief[id] != null && now - Q.grief[id] <= 1) return banned ? null : 'grief';
    if (c.held && !feast) return Q.secretNight[id + ':' + now] ? 'secret' : null; if (banned) return Q.secretNight[id + ':' + now] ? 'secret' : null;
    if ((Q.joy[id] != null && now - Q.joy[id] <= 1) || (now % 28) < 2) return 'celebrate'; return 'song'; }
  if (morning && !banned && !c.held && c.V && (c.V.houses || []).length < 8) return 'work'; return null; }
function dr118Majority(c) { const n = { ndasaro: 0, talowe: 0, hirombe: 0 }; for (const e of c.members) { const p = dr118PeopleOf(e); if (p) n[p]++; } let best = 'talowe', bv = -1; for (const k in n) if (n[k] > bv) { bv = n[k]; best = k; } return { best, n }; }
function dr118Start(c, what, from) { const M = dr118Majority(c); let song = what === 'song' ? M.best : what; if (!DR118_SONG[song]) return;
  const st = c.st = { what, song, mean: what === 'song' ? M.best : what, t0: AC ? AC.currentTime + .15 : 0, k: 0, b: 0, next: 0, until: 0, relay: from || null, queue: what === 'song' && song !== 'call' ? ['call'] : [] };
  if (st.queue.length) { st.later = song; st.song = 'call'; } c.talowe = M.n.talowe > 0; st.next = st.t0; c.song = DR118_SONG[st.song]; c.lead = null; dr118Seat(c); DR118.stat.songs++;
  if (what === 'warning') { DR118.stat.warnings++; dr118Flee(c); } }
function dr118Stop(c) { if (c.st) { for (const d of c.drummers || []) if (d.e) { d.e.drum118 = null; } for (const e of c.dancers || []) e.dance118 = null; } c.st = null; c.drummers = []; c.dancers = []; }
/* ---------- drummers, dancers, the drums in the camp ---------- */
const DR118_KIT = { talowe: ['lead', 'support', 'bongo', 'dundun'], celebrate: ['lead', 'support', 'bongo', 'dundun'], warning: ['lead', 'support', 'bongo', 'dundun'], call: ['lead', 'support', 'bongo', 'dundun'], welcome: ['lead', 'support', 'bongo', 'dundun'],
  grief: ['lead', 'dundun'], work: ['lead', 'support', 'bongo', 'dundun'], secret: ['lead', 'support'], ndasaro: ['kora', 'talking', 'support'], hirombe: ['balafon', 'water', 'support'] };
function dr118Seat(c) { const st = c.st; if (!st) return; const kit = DR118_KIT[st.later || st.song] || DR118_KIT.talowe; const near = c.members.filter(e => !e.dead && (e.v.age ?? 30) >= 13 && !dr118Busy(e) && Math.hypot(e.x - c.x, e.z - c.z) < 45);
  near.sort((a, b) => (dr118PeopleOf(b) === 'talowe') - (dr118PeopleOf(a) === 'talowe') || Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z));
  for (const d of c.drummers || []) if (d.e) d.e.drum118 = null; c.drummers = []; const used = new Set();
  kit.forEach((kind, i) => { let e = null; const want = ['kora', 'talking'].includes(kind) ? 'ndasaro' : ['balafon', 'water'].includes(kind) ? 'hirombe' : 'talowe'; e = near.find(o => !used.has(o) && dr118PeopleOf(o) === want) || near.find(o => !used.has(o)); if (!e) return; used.add(e);
    const a = Math.PI / 4 + i * Math.PI / 2 + (i > 3 ? .4 : 0), r = 2.6, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, yaw = Math.atan2(c.x - x, c.z - z);
    const d = { e, kind, i, x, z, yaw, hits: [[], []], n: 0 }; e.drum118 = d; c.drummers.push(d); });
  for (const e of c.dancers || []) e.dance118 = null; c.dancers = []; if (st.song === 'grief' || st.song === 'warning' || st.song === 'secret') return;
  near.filter(o => !used.has(o)).slice(0, 8).forEach((e, j) => { const a = j / 8 * Math.PI * 2 + .3, r = 4.6 + (j % 2) * .6; e.dance118 = { x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r, yaw: Math.atan2(c.x - (c.x + Math.cos(a) * r), c.z - (c.z + Math.sin(a) * r)), ph: j * .7, c }; c.dancers.push(e); }); }
function dr118Busy(e) { try { return !!(e.hold63 || e.v.hold63 || e.ko72 || (typeof lasso118Held === 'function' && lasso118Held() === e) || e.v.sleeping || e.drum118 && e.drum118.c && e.drum118.c !== e); } catch (_) { return false; } }
/* who plays which part: part 0 lead / kora / balafon, 1 support / talking / water, 2 bongo or the Tálowe guest drum, 3 the big drum */
function dr118Hitter(c, part) { const ds = c.drummers || []; if (!ds.length) return null; const map = { 0: ['lead', 'kora', 'balafon'], 1: ['support', 'talking', 'water'], 2: ['bongo', 'support'], 3: ['dundun'] }[part] || []; return ds.find(d => map.includes(d.kind)) || null; }
function dr118Flee(c) { const until = cbNow() + 45; for (const e of c.members) if (!e.dead && !e.drum118 && Math.hypot(e.x - c.x, e.z - c.z) < 50) e.flee118 = until; }
HH.on('updateEnt:gate', function (e, dt) { try { if (!e || !e.v) return true; const d = e.drum118, D = e.dance118, F = e.flee118 && cbNow() < e.flee118;
  if (F && !d) { const b = propById(e.v.home); if (!b) return true; const tx = b.x + .5, tz = b.z + .5, dx = tx - e.x, dz = tz - e.z, l = Math.hypot(dx, dz); if (l < 1.2) return false; const sp = Math.min(l, 3.2 * (dt || .016)); e.x += dx / l * sp; e.z += dz / l * sp; e.yaw = Math.atan2(dx, dz); e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1; e.vx = dx / l * 3.2; e.vz = dz / l * 3.2; e.v.cur = 'hide'; return false; }
  const T = d || D; if (!T) return true; const dx = T.x - e.x, dz = T.z - e.z, l = Math.hypot(dx, dz);
  if (l > 40) { if (d) d.e = null; e.drum118 = null; e.dance118 = null; return true; }
  if (l > .15) { const sp = Math.min(l, 1.6 * (dt || .016)); e.x += dx / l * sp; e.z += dz / l * sp; e.yaw = Math.atan2(dx, dz); e.vx = dx / l * 1.6; e.vz = dz / l * 1.6; } else { e.vx = e.vz = 0; e.yaw = T.yaw; e.x = T.x; e.z = T.z; }
  e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1; e.v.cur = d ? 'drum' : 'dance'; return false; } catch (_) { return true; } }, { id: 'updateEnt@drums118', owner: 'claudeB', order: 116 });
/* the pose: seated at a hand drum (hands rising and falling with each stroke the music scheduled), standing at the big drum or with the
   talking drum under the arm, seated at the kora or the balafon; dancers step, sway and clap on the beat */
HH.on('humanDraw:after', function (e) { try { if (!e.drum118 && !e.dance118) return; const q = HU.q.length ? HU.q[HU.q.length - 1] : null; if (!q || q.e !== e) return; if (e.drum118 && Math.hypot(e.x - e.drum118.x, e.z - e.drum118.z) < .3) q.o.drum118 = e.drum118; else if (e.dance118 && Math.hypot(e.x - e.dance118.x, e.z - e.dance118.z) < .4) q.o.dance118 = e.dance118; } catch (_) {} }, { id: 'humanDraw@drums118', owner: 'claudeB', order: 118 });
function dr118Strike(list, now) { let last = -9; for (const t of list) if (t <= now && t > last) last = t; const dt = now - last; return dt < 0 ? 0 : dt < .06 ? 1 - dt / .06 * .2 : dt < .22 ? Math.max(0, .8 - (dt - .06) / .16 * .8) : 0; }
HH.on('poseBones:pose', function (A, D, dn, o) { try { if (!o) return; const now = AC ? AC.currentTime : performance.now() / 1000;
  if (o.drum118) { const d = o.drum118, kL = dr118Strike(d.hits[0], now), kR = dr118Strike(d.hits[1], now), seated = !['dundun', 'talking'].includes(d.kind);
    if (seated) { A.P0[0] = .5; A.legs = [1.45, -1.55, 1.45, -1.55]; A.kL = A.kR = 0; }
    const up = k => -.95 + k * .55; /* -0.95 raised, -0.4 on the skin */
    if (d.kind === 'kora') { A.la = -.75; A.lf = -1.3; A.lz = .25; A.ra = -.75; A.rf = -1.3; A.rz = -.25; A.lf -= .15 * kL; A.rf -= .15 * kR; }
    else if (d.kind === 'balafon') { A.T1[0] += .22; A.la = -.55 + .25 * kL - .2 * (1 - kL); A.ra = -.55 + .25 * kR - .2 * (1 - kR); A.lf = A.rf = -1.0; A.lz = .35; A.rz = -.35; }
    else if (d.kind === 'talking') { A.la = -.25; A.lf = -1.6; A.lz = .55; A.ra = up(kR) - .2; A.rf = -1.35 + .3 * kR; A.rz = -.2; }
    else { A.T1[0] += seated ? .18 : .08; A.la = up(kL); A.ra = up(kR); A.lf = -1.25 + .45 * kL; A.rf = -1.25 + .45 * kR; A.lz = .3; A.rz = -.3; } A.H1[0] += .12; return; }
  if (o.dance118) { const D2 = o.dance118, c = D2.c, b = c && c.song ? 60 / c.song.bpm : .5, t = now / b + D2.ph, s = Math.sin(t * Math.PI), s2 = Math.sin(t * Math.PI * .5);
    A.legs = [.18 + .16 * Math.max(0, s), -.35 - .3 * Math.max(0, s), .18 + .16 * Math.max(0, -s), -.35 - .3 * Math.max(0, -s)]; A.P0[0] -= .05 + .04 * Math.abs(s); A.T1[0] += .12; A.T1[2] += .1 * s2; A.H1[2] -= .06 * s2;
    const clap = Math.abs(Math.sin(t * Math.PI)); A.la = -1.1 - .5 * Math.max(0, s2); A.ra = -1.1 - .5 * Math.max(0, -s2); A.lf = -1.3 + .3 * clap; A.rf = -1.3 + .3 * clap; A.lz = .1 + .2 * clap; A.rz = -.1 - .2 * clap; } } catch (_) {} }, { id: 'poseBones@drums118', owner: 'claudeB', order: 118 });
/* the drums: lathe-turned wood, hide heads, rope lacing; the kora's gourd, neck and strings; the balafon's bars over gourds; the basin
   and floating calabash of the water drum. Built once into small buffers and drawn where each drummer sits. */
function dr118Lathe(prof, segs, cap) { const v = [], N = segs || 16; const P = prof.map(([y, r]) => [y, r]);
  for (let j = 0; j < P.length - 1; j++) { const [y0, r0] = P[j], [y1, r1] = P[j + 1], dy = y1 - y0, dr = r1 - r0, ln = Math.hypot(dy, dr) || 1, ny = -dr / ln, nr = dy / ln;
    for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832; const q = [[a, y0, r0], [b, y0, r0], [b, y1, r1], [a, y0, r0], [b, y1, r1], [a, y1, r1]]; for (const [an, y, r] of q) v.push(Math.cos(an) * r, y, Math.sin(an) * r, Math.cos(an) * nr, ny, Math.sin(an) * nr); } }
  if (cap) { const [y, r] = P[P.length - 1]; for (let i = 0; i < N; i++) { const a = i / N * 6.2832, b = (i + 1) / N * 6.2832; v.push(0, y, 0, 0, 1, 0, Math.cos(b) * r, y, Math.sin(b) * r, 0, 1, 0, Math.cos(a) * r, y, Math.sin(a) * r, 0, 1, 0); } }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return { buf, n: v.length / 6 }; }
function dr118Box() { const v = [], F = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [0, 1, 0], [1, 0, 0]]];
  for (const [n, u, w] of F) { const c = n.map(x => x * .5), p = (a, b) => [c[0] + u[0] * a + w[0] * b, c[1] + u[1] * a + w[1] * b, c[2] + u[2] * a + w[2] * b]; for (const [a, b] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, -.5], [.5, .5], [-.5, .5]]) v.push(...p(a, b), ...n); }
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return { buf, n: v.length / 6 }; }
function dr118Meshes() { if (DR118.mesh) return DR118.mesh; const W = [.42, .26, .13], WD = [.27, .16, .08], H = [.86, .78, .6], R = [.5, .37, .2], G = [.74, .56, .3], IR = [.25, .24, .24];
  DR118.mesh = { box: dr118Box(), W, WD, H, R, G, IR,
    lead: [[dr118Lathe([[0, .12], [.1, .125], [.15, .09], [.27, .062], [.37, .09], [.47, .132], [.56, .155], [.6, .162]], 18), W], [dr118Lathe([[.598, .166], [.612, .17]], 18, true), H], [dr118Lathe([[.42, .136], [.455, .142]], 18), R], [dr118Lathe([[.575, .163], [.6, .168]], 18), R]],
    support: [[dr118Lathe([[0, .1], [.09, .105], [.13, .078], [.24, .055], [.33, .078], [.42, .115], [.5, .138], [.53, .143]], 16), WD], [dr118Lathe([[.528, .147], [.54, .15]], 16, true), H], [dr118Lathe([[.37, .118], [.4, .124]], 16), R]],
    bongo: [[dr118Lathe([[0, .1], [.17, .115], [.175, .118]], 14), W], [dr118Lathe([[.174, .12], [.182, .122]], 14, true), H], [dr118Lathe([[0, .085], [.15, .095], [.155, .097]], 14), WD], [dr118Lathe([[.154, .099], [.162, .1]], 14, true), H]],
    dundun: [[dr118Lathe([[0, .19], [.2, .225], [.42, .235], [.64, .225], [.84, .19]], 18), W], [dr118Lathe([[.838, .196], [.852, .2]], 18, true), H], [dr118Lathe([[.1, .208], [.13, .214]], 18), R], [dr118Lathe([[.72, .214], [.75, .208]], 18), R]],
    talking: [[dr118Lathe([[0, .1], [.07, .085], [.2, .05], [.33, .085], [.4, .1]], 14), W], [dr118Lathe([[.398, .104], [.406, .106]], 14, true), H]],
    kora: [[dr118Lathe([[-.2, .02], [-.16, .14], [-.06, .2], [.04, .2], [.12, .15], [.16, .08]], 16), G], [dr118Lathe([[.16, .19], [.165, .19]], 16, true), H]],
    water: [[dr118Lathe([[0, .2], [.05, .3], [.2, .34], [.22, .345]], 18), WD], [dr118Lathe([[.17, .312], [.175, .312]], 18, true), [.18, .22, .2]], [dr118Lathe([[.16, .14], [.21, .13], [.25, .08], [.27, .01]], 14, true), G]],
    stool: [[dr118Lathe([[0, .14], [.3, .13], [.36, .16]], 12, true), WD]] };
  return DR118.mesh; }
function dr118Draw(part, x, y, z, yaw, s, rx, rz) { const M = DR118.mm || (DR118.mm = new Float32Array(16)); const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(rx || 0), sx = Math.sin(rx || 0), cz = Math.cos(rz || 0), sz = Math.sin(rz || 0), S = s || 1;
  /* R = Ry * Rx * Rz */ const r00 = cy * cz + sy * sx * sz, r01 = -cy * sz + sy * sx * cz, r02 = sy * cx, r10 = cx * sz, r11 = cx * cz, r12 = -sx, r20 = -sy * cz + cy * sx * sz, r21 = sy * sz + cy * sx * cz, r22 = cy * cx;
  const sc = Array.isArray(S) ? S : [S, S, S]; M[0] = r00 * sc[0]; M[1] = r10 * sc[0]; M[2] = r20 * sc[0]; M[3] = 0; M[4] = r01 * sc[1]; M[5] = r11 * sc[1]; M[6] = r21 * sc[1]; M[7] = 0; M[8] = r02 * sc[2]; M[9] = r12 * sc[2]; M[10] = r22 * sc[2]; M[11] = 0; M[12] = x; M[13] = y; M[14] = z; M[15] = 1;
  for (const [m, col] of part) { gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.vertexAttribPointer(progE.a.aPos, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(progE.a.aNor, 3, gl.FLOAT, false, 24, 12); gl.uniform4f(progE.u.uColor, col[0], col[1], col[2], 1); gl.uniformMatrix4fv(progE.u.uModel, false, M); gl.drawArrays(gl.TRIANGLES, 0, m.n); } }
function dr118Kit(c, Lu) { const K = dr118Meshes(); const pulse = d => { const now = AC ? AC.currentTime : 0; return Math.max(dr118Strike(d.hits[0], now), dr118Strike(d.hits[1], now)); };
  for (const d of c.drummers || []) { const fx = Math.sin(d.yaw), fz = Math.cos(d.yaw), rx = Math.cos(d.yaw), rz = -Math.sin(d.yaw), g = groundY(Math.floor(d.x), Math.floor(d.z)) + 1, wob = pulse(d) * .006;
    const seated = !['dundun', 'talking'].includes(d.kind); if (seated) dr118Draw(K.stool, d.x - fx * .12, g, d.z - fz * .12, 0, 1);
    if (d.kind === 'lead' || d.kind === 'support') dr118Draw(K[d.kind], d.x + fx * .42, g, d.z + fz * .42, d.yaw, 1 + wob, -.28, 0);
    else if (d.kind === 'bongo') dr118Draw(K.bongo, d.x + fx * .34, g + .38, d.z + fz * .34, d.yaw, 1 + wob, 0, 0);
    else if (d.kind === 'dundun') dr118Draw(K.dundun, d.x + fx * .45, g, d.z + fz * .45, d.yaw, 1 + wob, 0, 0);
    else if (d.kind === 'talking' && d.e) { dr118Draw(K.talking, d.e.x + rx * .2 + fx * .05, g + 1.0, d.e.z + rz * .2 + fz * .05, d.yaw + Math.PI / 2, 1, 0, Math.PI / 2); }
    else if (d.kind === 'kora') { dr118Draw(K.kora, d.x + fx * .4, g + .32, d.z + fz * .4, d.yaw, 1, -1.35, 0); }
    else if (d.kind === 'water') dr118Draw(K.water, d.x + fx * .45, g, d.z + fz * .45, d.yaw, 1, 0, 0);
    else if (d.kind === 'balafon') { const bx = d.x + fx * .5, bz = d.z + fz * .5; for (let i = 0; i < 12; i++) { const off = (i - 5.5) * .075, L = .32 - i * .012; dr118Draw([[K.box, i % 2 ? K.W : K.WD]], bx + rx * off, g + .3, bz + rz * off, d.yaw, [.06, .025, L], 0, 0); dr118Draw([[K.box, K.G]], bx + rx * off, g + .17, bz + rz * off, d.yaw, [.05, .12, .05], 0, 0); }
      for (const s of [-1, 1]) dr118Draw([[K.box, K.WD]], bx + fx * s * .2, g + .27, bz + fz * s * .2, d.yaw + Math.PI / 2, [.03, .03, .95], 0, 0); } }
  /* the lacing, the kora's neck and strings: rope tubes */
  rope118Begin(Lu); for (const d of c.drummers || []) { const fx = Math.sin(d.yaw), fz = Math.cos(d.yaw), g = groundY(Math.floor(d.x), Math.floor(d.z)) + 1;
    if (d.kind === 'lead' || d.kind === 'support' || d.kind === 'dundun') { const cx = d.x + fx * (d.kind === 'dundun' ? .45 : .42), cz = d.z + fz * (d.kind === 'dundun' ? .45 : .42), top = d.kind === 'dundun' ? .84 : d.kind === 'lead' ? .6 : .53, lo = d.kind === 'dundun' ? .1 : d.kind === 'lead' ? .44 : .38, R0 = d.kind === 'dundun' ? .2 : d.kind === 'lead' ? .162 : .143, R1 = d.kind === 'dundun' ? .21 : .138;
      const tilt = d.kind === 'dundun' ? 0 : .28, tx = -fx * Math.sin(tilt), tz = -fz * Math.sin(tilt), ct = Math.cos(tilt);
      for (let i = 0; i < 14; i++) { const a = i / 14 * 6.2832, b = (i + .5) / 14 * 6.2832; const P1 = [cx + Math.cos(a) * R0 + tx * top, g + top * ct, cz + Math.sin(a) * R0 + tz * top], P2 = [cx + Math.cos(b) * R1 + tx * lo, g + lo * ct, cz + Math.sin(b) * R1 + tz * lo]; rope118Seg(P1, P2, .0045, i % 2 ? .9 : 1.05, [.55, .42, .25]); } }
    if (d.kind === 'kora') { const bx = d.x + fx * .4, bz = d.z + fz * .4, gy = g + .32; const top = [bx - fx * .05, gy + .95, bz - fz * .05]; rope118Seg([bx + fx * .02, gy - .1, bz + fz * .02], top, .014, 1, [.3, .18, .09]);
      for (let i = 0; i < 9; i++) { const o = (i - 4) * .012, rx = Math.cos(d.yaw), rz = -Math.sin(d.yaw); rope118Seg([bx + rx * o * 2 - fx * .2, gy + .05, bz + rz * o * 2 - fz * .2], [top[0] + rx * o * .6, top[1] - .05 - i * .012, top[2] + rz * o * .6], .0012, 1.2, [.85, .82, .72]); } } } }
HH.on('drawAmbient:after', function (L0) { try { if (!running || bmOn || !L0) return; let any = null; for (const id in DR118.circ) { const c = DR118.circ[id]; if (c.st && c.drummers && c.drummers.length && Math.hypot(c.x - camEx, c.z - camEz) < 70) { any = c; break; } } if (!any) return;
  const Lu = { vp: mVP, sc: L0.sk.sc, lvl: L0.sk.lvl, amb: L0.amb, sunF: 1, bl: 0, fogNear: L0.fogNear, fogFar: L0.fogFar, fogCol: L0.fogCol }; rope118Begin(Lu);
  for (const id in DR118.circ) { const c = DR118.circ[id]; if (c.st && c.drummers && Math.hypot(c.x - camEx, c.z - camEz) < 70) { rope118Begin(Lu); dr118Kit(c, Lu); } } } catch (err) { DR118.err = String(err && err.message || err); } }, { id: 'drawAmbient@drums118', owner: 'claudeB', order: 119 });
/* ---------- the clock: start and stop songs, schedule notes a quarter second ahead, place the sound ---------- */
function dr118Cap(c, mean, far) { const Q = dr118S(); if (!Q) return; const key = c.id + ':' + mean; if (DR118.lastCap[key] && cbNow() - DR118.lastCap[key] < 60) return; DR118.lastCap[key] = cbNow();
  const known = Q.known[mean], M = DR118_MEAN[mean], who = mean === 'ndasaro' || mean === 'hirombe' ? (mean === 'ndasaro' ? 'Ndasaro' : 'Hirombe') + ' song' : 'Tálowe drums';
  const txt = known ? '[ ' + who + ' · ' + dr118Name(mean) + ': ' + M.says + ' ]' : '[ ' + (far ? 'far off, ' : '') + who + (mean === 'warning' ? ', fast and urgent' : mean === 'grief' ? ', slow and heavy' : mean === 'celebrate' ? ', bright and fast' : '') + ' ]';
  try { if (S.captions !== false && typeof caption === 'function') caption(txt); else toast('dr118', txt, 5000); } catch (_) { toast('dr118', txt, 5000); }
  if (!known && !far) { const t = c.members.find(e => !e.dead && dr118PeopleOf(e) === 'talowe' && (e.v.age ?? 30) >= 10 && !e.drum118 && Math.hypot(e.x - P.x, e.z - P.z) < 18); if (t) { Q.known[mean] = dayCount; setTimeout(() => { try { npcSay(t, mean === 'call' ? 'That is the call. It says: come to the fire, the day is done.' : 'Hear that? ' + DR118_MEAN[mean].name + '. It says: ' + M.says, 6500); } catch (_) {} }, 1800); } } }
function dr118Tick(dt) { const Q = dr118S(); if (!Q) return; DR118.t -= dt;
  if (DR118.t <= 0) { DR118.t = 1.5; const camps = dr118Camps(); const seen = new Set();
    for (const k of camps) { const c = DR118.circ[k.id] ||= { id: k.id, drummers: [], dancers: [] }; Object.assign(c, { x: k.x, z: k.z, y: k.y, members: k.members, town: k.town, held: k.held, V: k.V }); seen.add(k.id);
      /* warning: one of theirs roped, held, struck down or killed; the Pale on a raid night */
      if (!(c.warnUntil > cbNow())) { const hurt = c.members.find(e => (e.hold63 && !(e.hold63.left >= 1e8) && !e.hold63.pen) || (typeof lasso118Held === 'function' && lasso118Held() === e) || (e.ko72 && e.ko72.by === 'player'));
        const h = dr118Hour(), pale = (h >= 21 || h < 3) && typeof paleRaidNight === 'function' && paleRaidNight() && !Q.paleWarned?.[c.id + ':' + dayCount];
        if (hurt || pale) { if (pale) (Q.paleWarned ||= {})[c.id + ':' + dayCount] = 1; dr118Warn(c, null); } }
      /* the secret nights under the ban (and for the held on ordinary nights) */
      const nk = c.id + ':' + dayCount; if (Q.secretNight[nk] == null && (c.held || (Q.ban && c.town))) { Q.secretNight[nk] = Math.random() < .35 ? 1 : 0; }
      const want = dr118Want(c, Q); const cur = c.st ? c.st.what : null;
      if (want !== cur) { if (want === 'warning' && cur !== 'warning') { /* started by dr118Warn */ } else if (!want) dr118Stop(c); else dr118Start(c, want); if (want === 'secret' && Math.random() < .25 && Q.ban) { Q.taken[c.id] = dayCount + 7; DR118.stat.caught++; setTimeout(() => { try { dr118Stop(c); toast('dr118', 'The watch heard the drums in ' + (c.id === 'held' ? 'the yard' : 'the free quarters') + ' and took them. Seven days of silence.', 6000); } catch (_) {} }, 25000); } }
      if (c.st && (!c.drummers.length || c.drummers.some(d => !d.e || d.e.dead)) && Math.random() < .3) dr118Seat(c);
      /* welcome: you walk into the camp while they play, and they like you */
      if (c.st && ['song', 'celebrate'].includes(c.st.what) && !c.st.welcomed && Math.hypot(P.x - c.x, P.z - c.z) < 16) { const like = c.members.reduce((s, e) => s + (friendOf(e) || 0), 0) / Math.max(1, c.members.length); c.st.welcomed = 1; if (like > -5) { c.st.queue.unshift(c.st.song === 'call' ? 'call' : c.st.song); c.st.insert = 'welcome'; } } }
    for (const id in DR118.circ) if (!seen.has(id)) dr118Stop(DR118.circ[id]); }
  if (!AC || !master || !noiseBuffer || !(S.volume > 0)) return;
  for (const id in DR118.circ) { const c = DR118.circ[id], st = c.st; if (!st) { if (c.bus) c.bus.g.gain.setTargetAtTime(0, AC.currentTime, .3); continue; }
    const d = Math.hypot(c.x - camEx, c.z - camEz), song = DR118_SONG[st.song], far = song.far ? 3.2 : song.quiet ? .45 : 1, reach = 140 * Math.min(2, far);
    if (d > reach) { if (c.bus) c.bus.g.gain.setTargetAtTime(0, AC.currentTime, .3); st.next = Math.max(st.next, AC.currentTime); continue; }
    dr118Bus(c); const g = (song.quiet ? .35 : 1) * Math.min(1, 1 / (1 + Math.pow(d / (11 * far), 1.5))) * .9; c.bus.g.gain.setTargetAtTime(g, AC.currentTime, .25); c.bus.lp.frequency.setTargetAtTime(Math.max(900, 16000 - d * 110 / far), AC.currentTime, .3);
    if (c.bus.pan) { const ang = Math.atan2(c.x - camEx, c.z - camEz), yaw = (typeof camYaw === 'number' ? camYaw : P.yaw), rel = Math.sin(ang - yaw); c.bus.pan.pan.setTargetAtTime(Math.max(-.85, Math.min(.85, -rel * Math.min(1, d / 6))), AC.currentTime, .2); }
    /* their music is wholly theirs: near a camp the island score goes quiet instead of playing under it (Jessie: African inspired, not mixed) */
    if (d < 45 && cbNow() > DR118.duckT) { DR118.duckT = cbNow() + 2.5; try { HearthSoundtrack.hush(4); } catch (_) { try { music(3); } catch (_) {} } }
    if (d < 60) dr118Cap(c, st.what === 'song' ? (st.song === 'call' ? 'call' : st.later || st.song) : st.what, d > 30);
    c.song = song; c.hit = (part, t) => { const h = dr118Hitter(c, part); if (h) { const hand = (h.n++) % 2; h.hits[hand].push(t); if (h.hits[hand].length > 8) h.hits[hand].shift(); } };
    let guard = 0; while (st.next < AC.currentTime + .28 && guard++ < 48) { const SONG = DR118_SONG[st.insert || st.song]; try { SONG.play(c, st.next, st.k, st.b); } catch (err) { DR118.err = String(err && err.message || err); }
      st.next += 60 / SONG.bpm / (SONG.n === 12 ? 3 : 4); st.k++; if (st.k >= SONG.n) { st.k = 0; st.b++; if (st.b >= SONG.bars) { st.b = 0; if (st.insert) { st.insert = null; } else if (st.song === 'call' && st.later) { st.song = st.later; st.later = null; c.lead = null; dr118Seat(c); } else if (st.what === 'warning') { /* hold the warning while it lasts */ } else if (['grief', 'secret', 'work'].includes(st.what)) { /* loop */ } } } }
    if (st.next < AC.currentTime - 1) st.next = AC.currentTime + .05; } }
function dr118Warn(c, from) { c.warnUntil = cbNow() + 40; dr118Start(c, 'warning', from); if (from) DR118.stat.relays++;
  /* the drums pass the warning on: every other camp in earshot picks it up a few seconds later */
  for (const id in DR118.circ) { const o = DR118.circ[id]; if (o === c || o.warnUntil > cbNow() || Math.hypot(o.x - c.x, o.z - c.z) > 450) continue; setTimeout(() => { try { if (!(o.warnUntil > cbNow())) dr118Warn(o, c.id); } catch (_) {} }, 5000 + Math.random() * 3000); }
  const d = Math.hypot(c.x - P.x, c.z - P.z); if (d > 60 && d < 420) { const Q = dr118S(); toast('dr118', Q && Q.known.warning ? 'Warning drums from ' + (c.id === 'forest' ? 'the forest village' : c.id === 'quarters' ? 'the free quarters' : 'the yard') + (from ? ', passed on' : '') + '.' : 'Fast, urgent drums, far off.', 5000); } }
HH.on('combatTick:before', function (dt) { try { if (!running || !(dt > 0)) return; dr118Tick(dt); } catch (err) { DR118.err = String(err && err.message || err); } }, { id: 'combatTick@drums118', owner: 'claudeB', order: 126 });
/* celebrations and grief come from what happens to the camp */
HH.on('killEnt:after', function (e) { try { if (!e || !e.v) return; e.diedAt118 = cbNow(); const Q = dr118S(); if (!Q) return; for (const id in DR118.circ) { const c = DR118.circ[id]; if (!c.members.includes(e)) continue; Q.grief[id] = dayCount; if (Math.hypot(e.x - P.x, e.z - P.z) < 25 || Math.hypot(e.x - c.x, e.z - c.z) < 40) dr118Warn(c, null); } } catch (_) {} }, { id: 'killEnt@drums118', owner: 'claudeB', order: 118 });
function dr118Joy(e) { const Q = dr118S(); if (!Q || !e) return; for (const id in DR118.circ) if (DR118.circ[id].members.includes(e)) Q.joy[id] = dayCount; }
HH.on('story:wedding', function (ev) { try { const e = ev && (ev.e || villagers().find(o => o.v && o.v.name === ev.who)); dr118Joy(e); } catch (_) {} }, { id: 'story:wedding@drums118', owner: 'claudeB' });
HH.on('combatTick:before', function () { try { if (!DR118.t2 || cbNow() > DR118.t2) { DR118.t2 = cbNow() + 6; for (const id in DR118.circ) for (const e of DR118.circ[id].members) { if (!e.v) continue; const fr = typeof p118Freed === 'function' && p118Freed(e), baby = (e.v.age ?? 30) < .05;
  if ((fr && !e.free118) || (baby && !e.born118)) dr118Joy(e); e.free118 = fr; e.born118 = baby || e.born118; } } } catch (_) {} }, { id: 'combatTick@drums118-joy', owner: 'claudeB', order: 127 });
/* ---------- learning what they mean; the law; the ban broken in secret ---------- */
function dr118Teach(e) { const Q = dr118S(); if (!Q) return; for (const k in DR118_MEAN) Q.known[k] = Q.known[k] || dayCount;
  panel70('What the drums say', '<p>' + htmlText67(st114First(e) + ' drums each rhythm on the side of the bench as they say it.') + '</p>' + Object.keys(DR118_MEAN).map(k => '<div class="note"><b>' + htmlText67(dr118Name(k)) + '</b><p>' + htmlText67(DR118_MEAN[k].says) + '</p></div>').join(''), [['dr118ok', 'Thank them', () => { addFriend(e, 3); closePanel(); }]]); }
function dr118Book(back) { const Q = dr118S(); if (!Q) return; const ks = Object.keys(DR118_MEAN).filter(k => Q.known[k]);
  panel70('Drum speech', ks.length ? ks.map(k => '<div class="note"><b>' + htmlText67(dr118Name(k)) + '</b><p>' + htmlText67(DR118_MEAN[k].says) + '</p></div>').join('') : '<p>' + htmlText67('You have heard the drums but nobody has told you what they say. Ask a Tálowe.') + '</p>', [['dr118bk', 'Back', () => back ? back() : closePanel()]]); }
HH.on('actionsFor:filter', function (a) { try { const e = tgtEnt, Q = dr118S(); if (!a || !Q || !e || !e.v || e.dead || e.type !== 'villager') return a;
  if (dr118PeopleOf(e) === 'talowe' && (e.v.age ?? 30) >= 10) a.push({ n: 'Ask what the drums say', ic: '', fn: () => dr118Teach(e) });
  const c = Object.values(DR118.circ).find(c => c.st && c.st.what === 'secret' && (c.drummers || []).some(d => d.e === e)); if (c && Q.ban) {
    a.unshift({ n: 'Take the drums (the law)', ic: '', fn: () => { Q.taken[c.id] = dayCount + 7; dr118Stop(c); for (const o of c.members) addFriend(o, -8); try { addStandings({ crown: 2 }, 'enforcing the drum ban', { public: true }); } catch (_) {} toast('dr118', 'You take the drums. Nobody looks at you.', 5000); } });
    a.unshift({ n: 'Look away', ic: '', fn: () => { Q.looked++; for (const o of c.members) addFriend(o, 3); toast('dr118', 'You walk on. The drums go on, softly.', 4500); } }); }
} catch (_) {} return a; }, { id: 'actionsFor@drums118', owner: 'claudeB', order: 118 });
HH.on('openPause:after', function () { try { if (!dr118S()) return; const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#dr118Pause')) return; const b = document.createElement('button'); b.className = 'btn'; b.id = 'dr118Pause'; b.type = 'button'; b.textContent = 'Drum speech'; b.addEventListener('click', ev => { ev.stopPropagation(); dr118Book(() => openPause()); }); const after = p.querySelector('#fb118Pause'); if (after) after.insertAdjacentElement('afterend', b); else p.appendChild(b); } catch (_) {} }, { id: 'openPause@drums118', owner: 'claudeB', order: 119 });
HH.on('openSettlement112:after', function () { try { const Q = dr118S(); if (!Q) return; const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#drums118')) return; const ban = !!Q.ban;
  const note = document.createElement('div'); note.className = 'note'; note.id = 'drums118'; note.innerHTML = '<b>Law · drums ' + (ban ? 'banned' : 'allowed') + '</b><p>' + htmlText67(ban ? 'No drumming in the town, the free quarters or the yard. The forest village is beyond the watch. Drums carry messages; that is why other colonies banned them.' : 'The free quarters drum every evening, the enslaved on feast days. The Crown’s men call the drums a way to plot.') + '</p>';
  const last = [...p.querySelectorAll('.note')].pop(); if (last) last.insertAdjacentElement('afterend', note); else p.appendChild(note); const btn = document.createElement('button'); btn.className = 'btn'; btn.id = 'drums118Btn'; btn.type = 'button'; btn.textContent = ban ? 'Allow the drums' : 'Ban the drums'; note.appendChild(btn);
  btn.addEventListener('click', ev => { ev.stopPropagation(); const back = CITY112.panelBack; Q.ban = !ban; try { addStandings(ban ? { crown: -2 } : { crown: 3 }, ban ? 'allowing the drums' : 'banning the drums', { public: true }); } catch (_) {} for (const id in DR118.circ) for (const o of DR118.circ[id].members) addFriend(o, ban ? 4 : -6); toast('law112', ban ? 'The drums are allowed again.' : 'Drums are banned in the town and the quarters.', 4500); openSettlement112(back); }); } catch (_) {} }, { id: 'openSettlement112@drums118', owner: 'claudeB', order: 119 });
HH.drums118 = { S: dr118S, circ: DR118.circ, camps: dr118Camps, start: (id, what) => { const c = DR118.circ[id]; if (c) dr118Start(c, what); return !!c; }, warn: id => { const c = DR118.circ[id]; if (c) dr118Warn(c, null); return !!c; }, stop: id => { const c = DR118.circ[id]; if (c) dr118Stop(c); }, meanings: DR118_MEAN, talo: DR118_TALO, teach: dr118Teach,
  stat: () => Object.assign({ err: DR118.err || null, active: Object.values(DR118.circ).filter(c => c.st).map(c => c.id + ':' + c.st.what + ':' + c.st.song + ':' + (c.drummers || []).length) }, DR118.stat) };
/* ===================== [DRUMS v118] END ===================== */

/* ===================== [PAUSE MUSIC v1.9.1] BEGIN ===================== */
/* owner codex. One recorded player owns pause and score playback. */
const PSONG118={err:null};
const RECORDED191=(()=>{
 const music=window.HearthRecordedMusic;let player=null;
 const menu=()=>running&&paused&&!CAS.on&&!document.hidden&&!CINE69.scene&&!CINE84.on;
 music?.setContext(()=>({running,world:startGeneration105,body:FAM.me,phone:S.phone1202===true,
  music:S.music!==false&&S.volume>0&&S.musicLevel!==0,hidden:document.hidden,menu:menu(),
  blocked:!!window.WEIGHT12?.music?.src,
  heir:!!(typeof ST114!=='undefined'&&ST114.flags?.heirTime),mourning:!!window.HearthCultures?.context?.()?.mourning,liveMusic:!!window.HearthCultures?.context?.()?.drumming}));
 function current(){if(!music||!AC||!master)return null;return player=music.forDestination(AC,master);}
 return {menu,current,state:()=>({...player?.state(),loopStart:0,loopEnd:300}),stopAll:()=>music?.stopAll()};
})();
function psong118Play(){if(!RECORDED191.menu()||S.music===false||!(S.volume>0))return;try{if(!AC)audioInit();RECORDED191.current()?.setPause(true);}catch(e){PSONG118.err=String(e);}}
function psong118Stop(){queueMicrotask(()=>{if(!RECORDED191.menu()||S.music===false||!(S.volume>0)||S.musicLevel===0)RECORDED191.current()?.setPause(false);});}
function psong118Watch(){if(!RECORDED191.menu()||S.music===false||!(S.volume>0))psong118Stop();else RECORDED191.current()?.refresh();}
HH.pausesong118={play:psong118Play,stop:()=>RECORDED191.current()?.setPause(false),state:RECORDED191.state};
HH.on('openPause:after',psong118Play,{id:'codex191/pause-open',owner:'codex',order:50});
HH.on('tick:after',()=>{if(RECORDED191.menu()&&S.music!==false&&S.volume>0)psong118Play();else psong118Watch();},{id:'codex191/recorded-menu-music',owner:'codex',order:100001});
document.addEventListener('visibilitychange',()=>{if(document.hidden)RECORDED191.stopAll();});
window.addEventListener('pagehide',RECORDED191.stopAll);
/* ===================== [PAUSE MUSIC v1.9.1] END ===================== */


/* ===================== [ENFORCE v118] BEGIN ===================== */
/* owner claudeB, 26 Nov 2026. Jessie: the Keistila become the more racist ones, hold most of the raids and hold Castilian law; the
   ladino too. Her answers: Castilian-raised Keistila most (island-side less, some resist); raids hit runaways and the forest village,
   Keilan hearths, the mainland camps and the Pale; they fill the watch and overseer jobs, inform, and push for harsher laws; they can
   turn through bonds (friendship, marriage, living island side, being talked down).
   The history under it: across the Caribbean the middle ranks (mestizos, pardos, free people of colour) filled the militias and the
   slave patrols. Their place above the people below them was what they had, and the Crown's law was how they held it.
   ZEAL (0 to 100), worked out every day for each Keistila and ladino adult:
     Keistila: raised Castilian side (lean 10+) 50 + lean x 0.4; between 38; island side 18.
     Ladino: born ladino on the Castilian side 55; first generation (freed off the boats) 30; baptized +10.
     Both: +6 for every rank above labourer; a Castilian spouse +8.
     Bonds pull it down: a spouse who is Keilan, mainland, Bigbaka or Meiskeila -25; each such person in the household -10 (to -30);
     each time you talk them down -12 (to -36); for ladino, kin still held in the yard -15.
   Zeal sets their prejudice (the game's own society72 figure). Above 55 they hold the law:
     the watch: they take the guard posts first (they swap into them); one becomes the overseer when people are held;
     informers: secret drums, forged family books and runaways are reported, and the watch acts;
     petitions: they come to you to keep casta, ban the drums, ban the tongues, keep slavery; grant or refuse;
     patrols: every few nights three or four of them gather at the hall after dark and walk out to a target, and you can watch them go.
   Below 20 some Keistila resist: they get word to the target first (the warning drums start early).
   On a patrol you can ride with them, stand them down, or talk one of them down (if they like you). */
const ENF118 = { t: 0, day: -1, stat: { zealots: 0, resisters: 0, patrols: 0, caught: 0, reports: 0, petitions: 0 }, pat: null };
function enf118S() { try { if (typeof campaignOn70 !== 'function' || !campaignOn70()) return null; return CAMP70.enforce118 ||= { talked: {}, next: 3, pet: {}, log: [], zeal: {} }; } catch (_) { return null; } }
function enf118Kind(e) { if (!e || !e.v || e.dead || e === P || (e.v.age ?? 30) < 16) return null; try { const R = e.v.p118, I = e.v.idn118, C = city112(), g = C && (C.person(pid112(e)) || {}).group;
  if (R && (R.people === 'ladino' || g === 'ladino') && !(typeof enslaved72 === 'function' && enslaved72(e))) return 'ladino';
  if (!R && I && (I.born === 'keistila' || g === 'keistila')) return 'keistila'; } catch (_) {} return null; }
function enf118Other(x) { try { return !!(x && x !== 'player' && x.v && (x.v.native63 || idn118IsOrig(x) || (x.v.p118 && ['ndasaro', 'talowe', 'hirombe', 'bigbaka', 'meiskeila', 'keistila-main', 'nasi'].includes(x.v.p118.people)))); } catch (_) { return false; } }
function enf118Zeal(e) { const k = enf118Kind(e); if (!k) return null; const Q = enf118S(), I = e.v.idn118 || { lean: 0 }, R = e.v.p118 || {}, C = city112(), rec = C && C.person(pid112(e)) || {}; let z;
  if (k === 'keistila') z = I.lean >= 10 ? 50 + I.lean * .4 : I.lean > -10 ? 38 : 18;
  else { z = ['ndasaro', 'talowe', 'hirombe'].includes(R.origin) && R.people !== 'ladino' ? 30 : R.people === 'ladino' && R.born != null ? 55 : 32; if (R.faith && /baptized/.test(R.faith)) z += 10;
    try { const S = society72(); const kin = villagers().filter(o => o !== e && typeof enslaved72 === 'function' && enslaved72(o) && o.v.p118 && o.v.p118.origin === R.origin); if (kin.length) z -= 15; } catch (_) {} }
  if (rec.rank != null) z += Math.max(0, rec.rank + 1) * 6;
  const sp = typeof idn118Spouse === 'function' ? idn118Spouse(e) : null; if (sp && enf118Other(sp)) z -= 25; else if (sp && sp !== 'player') z += 8;
  const hh = e.v.home != null ? villagers().filter(o => o !== e && !o.dead && o.v.home === e.v.home && enf118Other(o)).length : 0; z -= Math.min(30, hh * 10);
  z -= Math.min(36, ((Q && Q.talked[uid68(e)]) || 0) * 12); return Math.max(0, Math.min(100, Math.round(z))); }
function enf118Daily() { const Q = enf118S(); if (!Q) return; const st = ENF118.stat; st.zealots = st.resisters = 0; const zs = [];
  for (const e of villagers()) { const z = enf118Zeal(e); if (z == null) { e.v.zeal118 = null; continue; } e.v.zeal118 = z; Q.zeal[uid68(e)] = z;
    try { const r = prejOf72(e); if (r) r.prej = Math.round(r.prej * .4 + z * .6); } catch (_) {}
    if (z >= 55) { st.zealots++; zs.push(e); } else if (z < 20 && enf118Kind(e) === 'keistila') st.resisters++; }
  /* the watch: zealots take the guard posts; one overseer while people are held */
  try { const guards = villagers().filter(o => o.v.job && o.v.job.k === 'guard' && !(o.v.zeal118 >= 55)), want = zs.filter(o => !(o.v.job && o.v.job.k === 'guard') && eligible(o, 'guard')).sort((a, b) => b.v.zeal118 - a.v.zeal118);
    for (const g of guards) { const z = want.shift(); if (!z) break; const j = z.v.job; z.v.job = g.v.job; g.v.job = j; } } catch (_) {}
  const held = villagers().some(o => { try { return enslaved72(o); } catch (_) { return false; } }); for (const e of villagers()) e.v.overseer118 = false; if (held && zs.length) zs.sort((a, b) => b.v.zeal118 - a.v.zeal118)[0].v.overseer118 = true;
  /* informers */ if (zs.length) enf118Inform(zs);
  /* petitions: once a week, when a law is softer than they want */ if (zs.length >= 2 && dayCount % 7 === 3) enf118Petition(zs);
  /* patrols */ if (zs.length >= 2 && dayCount >= (Q.next || 0)) { Q.next = dayCount + 2 + Math.floor(Math.random() * 3); ENF118.patTonight = enf118Target(); } }
function enf118Say(e, t) { try { if (Math.hypot(e.x - P.x, e.z - P.z) < 30) npcSay(e, t, 5200); else toast('enf118', e.v.name + ': "' + t + '"', 5200); } catch (_) {} }
function enf118Log(t) { const Q = enf118S(); if (Q) { Q.log.push({ day: dayCount, t }); Q.log = Q.log.slice(-40); } }
function enf118Inform(zs) { const who = zs[(Math.random() * zs.length) | 0], DQ = typeof dr118S === 'function' ? dr118S() : null;
  if (DQ && DQ.ban) for (const id in (typeof DR118 !== 'undefined' ? DR118.circ : {})) { const c = DR118.circ[id]; if (c.town && DQ.secretNight[id + ':' + (dayCount - 1)] && !(DQ.taken[id] > dayCount) && Math.random() < .5) { DQ.taken[id] = dayCount + 7; ENF118.stat.reports++; enf118Log(who.v.name + ' reported the secret drums.'); toast('enf118', who.v.name + ' told the watch about the drums in ' + (id === 'held' ? 'the yard' : 'the free quarters') + '. They took them.', 5500); return; } }
  try { const B = fb118S(); const F = B && Object.values(B.forge).find(f => !f.found && f.by !== 'player' && Math.random() < .12); if (F) { ENF118.stat.reports++; enf118Log(who.v.name + ' reported a forged book.'); toast('enf118', who.v.name + ' went to the friar about a family book that reads too clean.', 5500); fb118Found(F); return; } } catch (_) {}
  try { const B = fb118S(); const F = B && Object.values(B.forge).find(f => !f.found && f.by === 'player'); if (F && Math.random() < .05) { ENF118.stat.reports++; enf118Log(who.v.name + ' reported your forged book.'); toast('enf118', who.v.name + ' went to the friar about your family book.', 5500); fb118Found(F); } } catch (_) {} }
/* ---------- petitions ---------- */
function enf118Soft() { const out = []; try { const C = city112(); if (C && (C.laws().casta || 'kept') === 'abolished') out.push('casta'); } catch (_) {} try { if (typeof dr118S === 'function' && dr118S() && !dr118S().ban) out.push('drums'); } catch (_) {} try { if (typeof P118 !== 'undefined' && P118.law.tongue !== 'banned') out.push('tongues'); } catch (_) {} return out; }
function enf118Petition(zs) { const Q = enf118S(), soft = enf118Soft().filter(k => !(Q.pet[k] > dayCount - 21)); if (!soft.length) return; const k = soft[(Math.random() * soft.length) | 0]; Q.pet[k] = dayCount; Q.open = { k, who: zs.map(e => e.v.name).slice(0, 4), day: dayCount }; ENF118.stat.petitions++;
  const lead = zs[0]; enf118Say(lead, { casta: 'Steward. Word with you. The book used to mean something. Bring casta back.', drums: 'Steward. The drums at night. You know what they are saying. Ban them.', tongues: 'Steward. In the yard they talk so we can’t follow. Make them speak Castilian.' }[k]); }
function enf118PetitionPanel(e) { const Q = enf118S(), O = Q && Q.open; if (!O) return; const what = { casta: 'keep casta: people of both hearths, pardo and ladino written below the settlers again', drums: 'ban the drums in the town, the quarters and the yard', tongues: 'ban the mainland tongues among the held' }[O.k];
  panel70('The watch’s petition', '<p>' + htmlText67(O.who.join(', ') + ' ask you to ' + what + '. They say the law is what keeps the town standing. They mean it is what keeps them standing.') + '</p>', [
    ['enf118grant', 'Grant it', () => { try { if (O.k === 'casta') city112().setCasta(true, 'enf118:casta:' + dayCount, dayCount); if (O.k === 'drums') { dr118S().ban = true; } if (O.k === 'tongues') HH.peoples118.setLaw('tongue', 'banned'); } catch (_) {} for (const n of O.who) { const z = villagers().find(o => o.v.name === n); if (z) addFriend(z, 8); } try { addStandings({ crown: 3, originals: -3 }, 'granting the watch’s petition', { public: true }); } catch (_) {} Q.open = null; closePanel(); toast('enf118', 'Granted. The watch is pleased with you.', 4500); }],
    ['enf118refuse', 'Refuse', () => { for (const n of O.who) { const z = villagers().find(o => o.v.name === n); if (z) addFriend(z, -8); } try { addStandings({ crown: -2 }, 'refusing the watch’s petition', { public: true }); } catch (_) {} Q.open = null; closePanel(); toast('enf118', 'Refused. They go out without a word.', 4500); }],
    ['enf118later', 'Not now', () => closePanel()]]); }
/* ---------- patrols ---------- */
function enf118Target() { const opts = []; let P1 = null; try { P1 = P118; } catch (_) {} const S = (() => { try { return society72(); } catch (_) { return null; } })();
  const fled = S ? Object.values(S.enslaved).filter(r => r.status === 'fled').length : 0;
  if (P1 && P1.forest) opts.push(['forest', 2 + fled]); const orig = villagers().filter(o => !o.dead && (o.v.native63 || idn118IsOrig(o)) && o.v.home != null); if (orig.length) opts.push(['hearth', 2]);
  if (typeof DR118 !== 'undefined' && Object.values(DR118.circ).some(c => c.town)) opts.push(['camp', (dr118S() && dr118S().ban) ? 3 : 1.2]); if (typeof hasEnemies === 'function' && hasEnemies()) opts.push(['pale', 1.4]);
  if (!opts.length) return null; let tot = opts.reduce((a, o) => a + o[1], 0), r = Math.random() * tot; for (const [k, w] of opts) { if ((r -= w) <= 0) return k; } return opts[0][0]; }
function enf118Where(kind) { try { if (kind === 'forest' && P118.forest) return { x: P118.forest.x, z: P118.forest.z, name: 'the forest village' };
    if (kind === 'camp') { const c = Object.values(DR118.circ).find(c => c.town); if (c) return { x: c.x, z: c.z, name: c.id === 'held' ? 'the yard' : 'the free quarters', circ: c }; }
    if (kind === 'hearth') { const o = villagers().find(o => !o.dead && (o.v.native63 || idn118IsOrig(o)) && propById(o.v.home)); const b = o && propById(o.v.home); if (b) return { x: b.x + .5, z: b.z + .5, name: o.v.name + '’s hearth', home: o.v.home }; }
    if (kind === 'pale') { const h = town.hall; const a = Math.random() * 6.283; return { x: (h ? h.cx : P.x) + Math.cos(a) * 70, z: (h ? h.cz : P.z) + Math.sin(a) * 70, name: 'the woods' }; } } catch (_) {} return null; }
function enf118Form(kind) { const Q = enf118S(); if (!Q || ENF118.pat) return; const W = enf118Where(kind); if (!W) return; const zs = villagers().filter(o => o.v.zeal118 >= 55 && !o.dead && !o.v.sleeping && !o.drum118).sort((a, b) => b.v.zeal118 - a.v.zeal118).slice(0, 4); if (zs.length < 2) return;
  const h = town.hall || { cx: P.x, cz: P.z }; ENF118.pat = { kind, W, men: zs, phase: 'gather', t0: cbNow(), hx: h.cx + 3, hz: h.cz + 3, player: false, done: false }; ENF118.stat.patrols++;
  for (const e of zs) e.pat118 = ENF118.pat; enf118Log('A patrol formed for ' + W.name + ': ' + zs.map(e => e.v.name).join(', ') + '.');
  if (Math.hypot(P.x - h.cx, P.z - h.cz) < 60) toast('enf118', zs.map(e => e.v.name).join(', ') + ' gather at the hall with clubs and rope. They are going to ' + W.name + '.', 6500);
  /* a resister gets word out first: the warning drums start before the patrol is near */
  const res = villagers().find(o => !o.dead && enf118Kind(o) === 'keistila' && (o.v.zeal118 ?? 50) < 20); if (res && W.circ && typeof dr118Warn === 'function') setTimeout(() => { try { dr118Warn(W.circ, null); enf118Log(res.v.name + ' got word to ' + W.name + ' first.'); } catch (_) {} }, 8000);
  if (kind === 'forest' && typeof DR118 !== 'undefined' && DR118.circ.forest && res) setTimeout(() => { try { dr118Warn(DR118.circ.forest, null); } catch (_) {} }, 8000); }
function enf118Step(dt) { const T = ENF118.pat; if (!T) return; const men = T.men.filter(e => !e.dead && e.pat118 === T); if (!men.length) { enf118End(T, 'scattered'); return; }
  const goal = T.phase === 'gather' ? [T.hx, T.hz] : T.phase === 'out' ? [T.W.x, T.W.z] : [T.hx, T.hz]; let all = true;
  men.forEach((e, i) => { const ox = (i % 2 ? 1 : -1) * (1 + (i >> 1)) * .9, gx = goal[0] + ox, gz = goal[1] + (i >> 1) * .9, dx = gx - e.x, dz = gz - e.z, l = Math.hypot(dx, dz); if (l > 1.2) { all = false; e.walk118 = [gx, gz, T.phase === 'gather' ? 2.2 : 1.9]; } else e.walk118 = null; });
  if (T.phase === 'out') { /* the camps hear them coming */ try { if (T.W.circ && Math.hypot(men[0].x - T.W.x, men[0].z - T.W.z) < 60 && !(T.W.circ.warnUntil > cbNow())) dr118Warn(T.W.circ, null); if (T.kind === 'forest' && DR118.circ.forest && Math.hypot(men[0].x - T.W.x, men[0].z - T.W.z) < 60 && !(DR118.circ.forest.warnUntil > cbNow())) dr118Warn(DR118.circ.forest, null); } catch (_) {} }
  if (T.phase === 'gather' && (all || cbNow() - T.t0 > 40)) { T.phase = 'out'; T.t1 = cbNow(); }
  else if (T.phase === 'out' && (all || cbNow() - T.t1 > 150)) { enf118Raid(T, men); T.phase = 'back'; T.t2 = cbNow(); }
  else if (T.phase === 'back' && (all || cbNow() - T.t2 > 150)) enf118End(T, 'home'); }
function enf118End(T, why) { for (const e of T.men) { if (e.pat118 === T) e.pat118 = null; e.walk118 = null; } ENF118.pat = null; }
function enf118Raid(T, men) { const k = T.kind, W = T.W, lead = men[0], near = Math.hypot(P.x - W.x, P.z - W.z) < 50 || T.player; let text = '';
  if (k === 'forest') { const S = society72(), V = P118.forest; const fled = villagers().filter(o => !o.dead && o.v.forest118 && S.enslaved[o.v.dna && o.v.dna.uid] && S.enslaved[o.v.dna.uid].status === 'fled');
    if (fled.length && Math.random() < .65) { const o = fled[(Math.random() * fled.length) | 0], r = S.enslaved[o.v.dna.uid]; r.status = 'held'; r.caught118 = dayCount; r.forest118 = null; o.v.forest118 = null; try { if (o.v.p118) o.v.p118.forest = null; } catch (_) {} V.people = V.people.filter(id => id !== uid68(o)); const h = town.hall; if (h) { o.x = h.cx + 4; o.z = h.cz + 4; o.y = groundY(Math.floor(o.x), Math.floor(o.z)) + 1; } try { assignHomes(); assignJobs(); } catch (_) {}
      ENF118.stat.caught++; text = 'The patrol came back from the forest village with ' + (r.imposed || o.v.name) + ', roped. The village will remember who led it: ' + lead.v.name + '.'; for (const x of villagers()) if (x.v.native63) addFriend(x, -3); try { addStandings({ originals: -4, crown: 3 }, 'a patrol took a runaway from the forest village', { public: true }); } catch (_) {} }
    else { text = 'The patrol searched the forest village and found the houses empty and the fires warm. Someone warned them.'; try { addStandings({ originals: -2 }, 'a patrol searched the forest village', { public: false }); } catch (_) {} } }
  else if (k === 'hearth') { const mem = villagers().filter(o => !o.dead && o.v.home === W.home); for (const o of mem) addFriend(o, -6); const hurt = mem.find(o => (o.v.age ?? 30) >= 16 && Math.random() < .3); if (hurt) { hurt.hp = Math.max(1, (hurt.hp || 10) - 5); hurt.v.mood = Math.max(0, (hurt.v.mood || 40) - 20); }
    const coin = 4 + ((Math.random() * 8) | 0); try { town.coin += coin; } catch (_) {} try { addStandings({ originals: -5, crown: 1 }, 'a patrol raided a Keilan hearth', { public: true }); } catch (_) {}
    text = 'The patrol turned out ' + W.name + ': stores taken, ' + coin + ' coins’ worth carried to the hall' + (hurt ? ', and ' + hurt.v.name + ' beaten for talking back' : '') + '.'; }
  else if (k === 'camp') { const c = W.circ, DQ = dr118S(); if (c && DQ) { DQ.taken[c.id] = dayCount + 7; try { dr118Stop(c); } catch (_) {} for (const o of c.members) addFriend(o, -5); }
    text = 'The patrol went through ' + W.name + ': drums broken, doors kicked in, two men put in the stocks for a night. Seven days of silence there.'; for (const o of (c ? c.members : []).slice(0, 2)) o.v.stocks118 = dayCount + 1; }
  else if (k === 'pale') { let killed = null; try { const f = foes69().find(f => paleEnt72(f) && !f.dead && Math.hypot(f.x - W.x, f.z - W.z) < 60); if (f && Math.random() < .5) { killed = f; killEnt(f); } } catch (_) {}
    try { tribe.agg = Math.min(1, (tribe.agg || 0) + .06); } catch (_) {} const lost = Math.random() < .15 ? men[men.length - 1] : null; if (lost) { lost.hp = Math.max(1, (lost.hp || 10) - 7); }
    text = 'The patrol hunted the Pale in the woods' + (killed ? ' and came back with blood on the clubs' : ' and found only tracks') + (lost ? '. ' + lost.v.name + ' came back hurt' : '') + '. The woods will answer for it.'; }
  enf118Log(text); if (near || T.player) toast('enf118', text, 8000); else try { crier(text); } catch (_) { toast('enf118', text, 7000); }
  if (T.player) try { addStandings({ crown: 2 }, 'riding with the patrol', { public: true }); } catch (_) {} }
/* movement: patrol men walk where they are sent; nothing else drives them while they march */
HH.on('updateEnt:gate', function (e, dt) { try { if (!e || !e.pat118 || !e.walk118) return true; const [gx, gz, sp] = e.walk118, dx = gx - e.x, dz = gz - e.z, l = Math.hypot(dx, dz); if (l < .3) return false;
  const s = Math.min(l, sp * (dt || .016)); e.x += dx / l * s; e.z += dz / l * s; e.yaw = Math.atan2(dx, dz); e.vx = dx / l * sp; e.vz = dz / l * sp; e.y = groundY(Math.floor(e.x), Math.floor(e.z)) + 1; e.v.cur = 'patrol'; e.v.sleeping = false; return false; } catch (_) { return true; } }, { id: 'updateEnt@enforce118', owner: 'claudeB', order: 115 });
HH.on('combatTick:before', function (dt) { try { if (!running || !(dt > 0) || !enf118S()) return; ENF118.t -= dt; enf118Step(dt);
  if (ENF118.t > 0) return; ENF118.t = 2.5; if (dayCount !== ENF118.day) { const first = ENF118.day < 0; ENF118.day = dayCount; enf118Daily(); }
  const h = typeof dr118Hour === 'function' ? dr118Hour() : 12; if (ENF118.patTonight && h >= 21.5 && h < 23.5 && !ENF118.pat) { const k = ENF118.patTonight; ENF118.patTonight = null; enf118Form(k); } } catch (err) { ENF118.err = String(err && err.message || err); } }, { id: 'combatTick@enforce118', owner: 'claudeB', order: 128 });
/* talk menu: the petition, the patrol, talking someone down, and who they are */
HH.on('actionsFor:filter', function (a) { try { const e = tgtEnt, Q = enf118S(); if (!a || !Q || !e || !e.v || e.dead || e.type !== 'villager') return a; const T = ENF118.pat;
  if (Q.open && Q.open.who.includes(e.v.name)) a.unshift({ n: 'Hear the watch’s petition', ic: '', fn: () => enf118PetitionPanel(e) });
  if (T && T.men.includes(e) && !T.player) { a.unshift({ n: 'Ride with the patrol', ic: '', fn: () => { T.player = true; toast('enf118', 'You fall in beside ' + e.v.name + '.', 4000); } });
    a.unshift({ n: 'Stand the patrol down', ic: '', fn: () => { for (const m of T.men) addFriend(m, -10); try { addStandings({ crown: -2 }, 'standing down the patrol', { public: true }); } catch (_) {} enf118Log('You stood down the patrol for ' + T.W.name + '.'); enf118End(T, 'stood down'); toast('enf118', 'They go home. ' + e.v.name + ' does not look at you.', 5000); } }); }
  if (e.v.zeal118 >= 40 && friendOf(e) >= 10) a.push({ n: 'Talk ' + st114First(e) + ' down', ic: '', fn: () => { const k = uid68(e); Q.talked[k] = (Q.talked[k] || 0) + 1; e.v.zeal118 = Math.max(0, e.v.zeal118 - 12); if (T && T.men.includes(e)) { e.pat118 = null; e.walk118 = null; } addFriend(e, -2);
      enf118Say(e, Q.talked[k] >= 3 ? 'Maybe. Maybe my grandmother would not know me in this coat either.' : enf118Kind(e) === 'ladino' ? 'You think they will ever see me as one of them? I have to be more Castilian than the Castilians.' : 'They wrote me mestizo. Down there is what I am, if I let it be.'); } });
} catch (_) {} return a; }, { id: 'actionsFor@enforce118', owner: 'claudeB', order: 118 });
HH.enforce118 = { S: enf118S, zeal: enf118Zeal, daily: enf118Daily, form: enf118Form, raid: k => { const W = enf118Where(k); if (!W) return null; const zs = villagers().filter(o => o.v.zeal118 >= 55).slice(0, 3); const T = { kind: k, W, men: zs }; enf118Raid(T, zs); return true; }, petition: enf118Petition,
  stat: () => Object.assign({ err: ENF118.err || null, patrol: ENF118.pat ? ENF118.pat.kind + ':' + ENF118.pat.phase + ':' + ENF118.pat.men.length : null, tonight: ENF118.patTonight || null }, ENF118.stat) };
/* ===================== [ENFORCE v118] END ===================== */

/* ===================== [CLEANVIEW v118] BEGIN ===================== */
/* owner claudeB, 26 Nov 2026. Jessie: "I just can't see anything", so let the player clear the display. Her answers: on the controller,
   a double-tap on D-pad right toggles it (a single tap stays Eagle Eye, a hold still whistles for the horse); the clean screen keeps
   only the compass and the quest marker; also a two-finger tap on touch screens, a key (U: right arrow walks and V is the camera), and
   a Settings switch. It is remembered between sessions (S.clean118).
   What stays in the clean view: the world, the compass and its marker and arrow, the screen effects (fades, vignettes, hurt flash,
   colour grade) and anything you open (menus, panels, story scenes and choices bring the full display back while they are open, so a
   choice is never hidden). Eagle Eye's marks show while it lasts. Touch controls stay where they are and keep working, invisible.
   Under the controller layout (the only layout since 1.0). */
const CLEAN118 = { on: false, tap: 0, t0: 0, held: false, eagleT: 0, b15: false, note: null };
(function () { const st = document.createElement('style'); st.id = 'clean118css';
  st.textContent = 'body.clean118>*:not(#gl):not(#look):not(#compass837):not(#mark837):not(#chev837):not(#fade):not(#hhFade):not(#hhVig):not(#hhHurt):not(#vign):not(#fade105):not(#grade117):not(#grade117v):not(#focFx):not(#screen):not(#touch):not(#cas):not(#cine84):not(#gate72):not(#dlg):not(#pie):not(#padGuide):not(#stw):not(#mg):not(#capture64):not(#captureBlack64):not(#cbWheel):not(#padWheel):not(#clean118Note):not(#disp118):not(script):not(style){visibility:hidden!important}'
    + 'body.clean118 #touch{opacity:0!important}body.clean118.eagle #emotes,body.clean118.eagle #focMarks{visibility:visible!important}'
    + '#clean118Note{position:fixed;left:50%;bottom:12%;transform:translateX(-50%);z-index:30;padding:8px 14px;border-radius:10px;background:rgba(20,14,8,.72);color:#f1e3bf;font:600 14px/1.3 Georgia,serif;pointer-events:none;opacity:0;transition:opacity .4s}#clean118Note.on{opacity:1}';
  document.head.appendChild(st); })();
function clean118Hold() { try { if (!running || inMenu || paused || bmOn) return true; if (typeof padRoot === 'function' && padRoot()) return true; if (typeof CINE69 !== 'undefined' && CINE69.scene) return true; if (typeof MAP113 !== 'undefined' && MAP113.open) return true; if ((typeof IN !== 'undefined' && IN.on) || (typeof CAS !== 'undefined' && CAS.on) || (typeof CINE84 !== 'undefined' && CINE84.on) || (typeof TVC78 !== 'undefined' && TVC78.on)) return true; } catch (_) {} return false; }
function clean118Apply() { const want = !!S.clean118 && !clean118Hold(); if (want !== CLEAN118.on) { CLEAN118.on = want; document.body.classList.toggle('clean118', want);
  if (want && !CLEAN118.told) { CLEAN118.told = true; if (!CLEAN118.byHand) setTimeout(() => { try { if (CLEAN118.on) clean118Note('Clean view is on · ' + clean118How() + ' to bring the display back'); } catch (_) {} }, 600); } } }
function clean118How() { try { if (PAD.on) return 'double-tap D-pad right'; if (matchMedia('(pointer:coarse)').matches || document.body.classList.contains('touch')) return 'tap with two fingers'; } catch (_) {} return 'press U'; }
function clean118Note(t) { let n = CLEAN118.note; if (!n) { n = CLEAN118.note = document.createElement('div'); n.id = 'clean118Note'; document.body.appendChild(n); } n.textContent = t; n.classList.add('on'); clearTimeout(CLEAN118.nt); CLEAN118.nt = setTimeout(() => n.classList.remove('on'), 2200); }
function clean118Toggle(src) { CLEAN118.byHand = CLEAN118.told = true; S.clean118 = !S.clean118; try { saveSettings(); } catch (_) {} clean118Apply();
  const how = src === 'touch' ? 'tap with two fingers' : src === 'key' ? 'press U' : 'double-tap D-pad right'; if (S.clean118) clean118Note('Clean view · ' + how + ' to bring the display back'); else clean118Note('Display back'); }
setInterval(clean118Apply, 200);
/* the controller: D-pad right. Tap = Eagle Eye (after a short wait to see whether a second tap follows), hold = whistle, double-tap = clean view */
HH.on('padTick:gate', function () { try { if (!PAD.on || typeof padMode !== 'function' || padMode() !== 'walk') { CLEAN118.b15 = false; return true; }
  const gp = navigator.getGamepads ? navigator.getGamepads()[PAD.idx] : null; if (!gp) return true; const b = !!(gp.buttons[15] && (gp.buttons[15].pressed || gp.buttons[15].value > .5)), now = performance.now() / 1000, was = CLEAN118.b15; CLEAN118.b15 = b;
  if (PAD.prev) { PAD.prev = PAD.prev.slice(); PAD.prev[15] = b; } /* the game's own D-pad right handling never sees this button: done here */
  if (b && !was) { CLEAN118.t0 = now; CLEAN118.held = false; CLEAN118.n = 0; } if (b) CLEAN118.n = (CLEAN118.n || 0) + 1;
  /* a hold needs 0.4 s and three looks at the pad: one long frame (a hitch on a phone) left a tap reading as a hold, so it whistled */
  if (b && !CLEAN118.held && now - CLEAN118.t0 > .4 && CLEAN118.n >= 3) { CLEAN118.held = true; clearTimeout(CLEAN118.eagleT); CLEAN118.tap = 0; try { whistle111(); } catch (_) {} }
  if (!b && was && !CLEAN118.held) { if (CLEAN118.tap && now - CLEAN118.tap < .34) { clearTimeout(CLEAN118.eagleT); CLEAN118.tap = 0; clean118Toggle('pad'); }
    else { CLEAN118.tap = now; clearTimeout(CLEAN118.eagleT); CLEAN118.eagleT = setTimeout(() => { CLEAN118.tap = 0; try { if (running && !inMenu) eagleEye(); } catch (_) {} }, 340); } } } catch (_) {} return true; }, { id: 'padTick@clean118', owner: 'claudeB', order: -119 });
/* keyboard: U */
addEventListener('keydown', ev => { try { if (ev.code === 'KeyU' && !ev.repeat && running && !inMenu && !bmOn && !/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) { ev.preventDefault(); clean118Toggle('key'); } } catch (_) {} });
/* touch: a quick tap with two fingers anywhere on the game */
(function () { let t0 = 0, pts = null, moved = false, max = 0;
  addEventListener('touchstart', ev => { try { if (ev.touches.length === 2 && !inMenu) { t0 = performance.now(); pts = [...ev.touches].map(t => [t.clientX, t.clientY]); moved = false; max = 2; } else if (ev.touches.length > 2) { max = ev.touches.length; } } catch (_) {} }, { passive: true, capture: true });
  addEventListener('touchmove', ev => { try { if (!pts) return; for (const t of ev.touches) { if (pts.every(p => Math.hypot(p[0] - t.clientX, p[1] - t.clientY) > 24)) moved = true; } } catch (_) {} }, { passive: true, capture: true });
  addEventListener('touchend', ev => { try { if (!pts || ev.touches.length) return; const dt = performance.now() - t0, ok = max === 2 && !moved && dt < 320 && running && !inMenu && !bmOn; pts = null; if (ok) clean118Toggle('touch'); } catch (_) { pts = null; } }, { passive: true, capture: true }); })();
/* Settings: Clean view on or off, under the screen adjuster */
HH.on('settingsScreen:after', function () { try { const p = document.querySelector('#screen .panel'); if (!p || p.querySelector('#clean118Sel')) return; const near = p.querySelector('#disp118Btn'), anchor = near ? near.closest('.row') : (p.querySelector('h3') || p);
  const row = document.createElement('div'); row.className = 'row'; row.innerHTML = '<label>Clean view<small>Hide everything but the compass and the marker. Controller: double-tap D-pad right. Touch: tap with two fingers. Keyboard: U</small></label><select id="clean118Sel"><option value="off">Off</option><option value="on">On</option></select>';
  anchor.insertAdjacentElement('afterend', row); const sel = row.querySelector('select'); sel.value = S.clean118 ? 'on' : 'off'; sel.addEventListener('change', ev => { ev.stopPropagation(); S.clean118 = sel.value === 'on'; try { saveSettings(); } catch (_) {} }); } catch (_) {} }, { id: 'settingsScreen@clean118', owner: 'claudeB', order: 119, stage: 'settingsScreen#menu94' });
HH.clean118 = { toggle: clean118Toggle, state: () => ({ want: !!S.clean118, on: CLEAN118.on, hold: clean118Hold() }) };
/* ===================== [CLEANVIEW v118] END ===================== */

/* ===================== [PLAYTEST FIXES v118.4] BEGIN ===================== */
/* owner codex. Reproduced in the v118.3 Dark Path playthrough.
   Pause-song gain must follow the existing Music slider, including zero.
   A scheduled source has not advanced before its start time; rapid resume must never save a negative offset. */
(function () {
  if (HH.playtest1184) return;
  function usableHouse1184(h) { return !!(h && !h.removed && !h.broken81); }
  darkNearestHouse108 = HH.host('darkNearestHouse108', darkNearestHouse108, 'darkNearestHouse108#codex1184');
  HH.on('darkNearestHouse108:filter', function (h) {
    if (usableHouse1184(h)) return h;
    let best = null, distance = Infinity;
    for (const q of VALE63.structures) {
      if (!usableHouse1184(q)) continue;
      const p = darkDoor108(q), d = Math.hypot(p.x - P.x, p.z - P.z);
      if (d < distance) { distance = d; best = q; }
    }
    return best;
  }, { id: 'codex1184/usable-house-guide', owner: 'codex', stage: 'darkNearestHouse108#codex1184' });
  function claimHouse1184(i) {
    if (usableHouse1184(darkHouse108(i))) return true;
    toast('house1184', 'This house is ruined. Choose an intact house for your household.', 4200);
    return false;
  }
  darkAskHouse108 = HH.host('darkAskHouse108', darkAskHouse108, 'darkAskHouse108#codex1184');
  HH.on('darkAskHouse108:gate', claimHouse1184, { id: 'codex1184/usable-house-confirm', owner: 'codex', stage: 'darkAskHouse108#codex1184' });
  darkTakeHouse108 = HH.host('darkTakeHouse108', darkTakeHouse108, 'darkTakeHouse108#codex1184');
  HH.on('darkTakeHouse108:gate', claimHouse1184, { id: 'codex1184/usable-house-claim', owner: 'codex', stage: 'darkTakeHouse108#codex1184' });

  // The legacy birth wrapper writes father first. Resolve roles from identity, never array order.
  function parents1184(e) {
    const ps = (e?.v?.parents66 || []).map(p => {
      if (String(p.id) === String(playerDNA().uid)) return P;
      return villagers().find(q => q !== e && String(uid68(q)) === String(p.id)) || null;
    }).filter(Boolean);
    const female = p => p === P ? (FAM.sex ? FAM.sex === 'f' : playerDNA().frame < .5) : (p.v.sex || sexOf(p)) === 'f';
    const mom = ps.find(female), dad = ps.find(p => p !== mom);
    return { mother: mom ? pid112(mom) : null, father: dad ? pid112(dad) : null };
  }
  function births1184() {
    const C = city112(); if (!C) return;
    for (const e of villagers()) {
      if (!e.v?.parents66?.length || !(e.v.age < 1 || FAM.kids.includes(e.v.name))) continue;
      const id = pid112(e), p = C.person(id); if (!p || p.birth) continue;
      const parents = parents1184(e); if (!parents.mother || !parents.father) continue;
      const eventId = 'birth1184:' + id;
      const r = C.recordBirth({ eventId, child: id, ...parents, group: groupOf112(e), day: dayCount });
      // Freeze the initial decision so later census registration cannot turn 'undetermined' into 'free'.
      if (r.ok && !p.legalHistory.length) C.setLegal(id, r.legal, eventId + ':legal', dayCount, 'Recorded at birth under settlement law');
    }
  }
  registerAll112 = HH.host('registerAll112', registerAll112, 'registerAll112#codex1184');
  HH.on('registerAll112:before', function () {
    const C = city112(); if (!C) return;
    for (const e of villagers()) if (e.v?.parents66?.length) C.register(pid112(e), { parents: parents1184(e) });
  }, { id: 'codex1184/parent-roles', owner: 'codex', stage: 'registerAll112#codex1184' });
  HH.on('registerAll112:after', births1184, { id: 'codex1184/birth-ledger-sync', owner: 'codex', stage: 'registerAll112#codex1184' });
  birth = HH.host('birth', birth, 'birth#codex1184');
  HH.on('birth:filter', function (e) { if (e) registerAll112(); return e; }, { id: 'codex1184/birth-ledger', owner: 'codex', stage: 'birth#codex1184' });
  darkState108 = HH.host('darkState108', darkState108, 'darkState108#codex1184');
  HH.on('darkState108:filter', function (s, id) {
    if (id !== 'heir') return s;
    return myKids().some(e => e && !e.dead) ? 'done' : 'open';
  }, { id: 'codex1184/heir-objective', owner: 'codex', stage: 'darkState108#codex1184' });

  // Nearby tree and house management entries must not steal Y from the door/person in front.
  HH.on('actionsFor:filter', function (a) {
    const moved = [];
    for (let i = a.length - 1; i >= 0; i--) if (/^(Stage hanging|Your house ·)/.test(a[i]?.n || '')) moved.unshift(...a.splice(i, 1));
    a.push(...moved); return a;
  }, { id: 'codex1184/local-action-priority', owner: 'codex', order: 30000 });

  function hud1184() {
    const visible = e => e && e.offsetWidth && getComputedStyle(e).visibility !== 'hidden';
    const objective = document.getElementById('obj837'), notice = document.getElementById('toast');
    // The cinematic body-class restore can omit obj837 while its card is visible. Use the actual card bounds.
    const noticeTop = visible(objective) ? Math.round(objective.getBoundingClientRect().bottom + 8) : 18;
    if (notice && notice.style.top !== noticeTop + 'px') notice.style.setProperty('top', noticeTop + 'px', 'important');
    const h = document.getElementById('hyg108'); if (!visible(h)) return;
    let top = 12;
    for (const e of [objective, notice]) {
      if (!visible(e)) continue;
      const r = e.getBoundingClientRect(); if (r.left < 320 && r.top < innerHeight * .6) top = Math.max(top, r.bottom + 8);
    }
    const value = Math.round(top) + 'px'; if (h.style.top !== value) h.style.top = value;
  }
  HH.on('render:before', hud1184, { id: 'codex1184/status-notice-spacing', owner: 'codex', order: 30000 });

  // The Crown information card opens over the kin handover reel. Let its explicit button receive A.
  let crownCard1184 = null, crownButtons1184 = [];
  padTick = HH.host('padTick', padTick, 'padTick#codex1184');
  HH.on('padTick:gate', function () {
    const b = document.getElementById('idn118Ok');
    if (!CINE84.on || !inMenu || !b || !b.offsetWidth) { crownCard1184 = null; return true; }
    const g = padGet(); if (!g) return false;
    const buttons = g.buttons.map(x => !!(x.pressed || x.value > .5));
    if (crownCard1184 !== b) { crownCard1184 = b; crownButtons1184 = buttons; PAD.prev = buttons; return false; }
    const confirm = buttons[0] && !crownButtons1184[0];
    crownButtons1184 = buttons; PAD.prev = buttons;
    if (confirm) { b.click(); crownCard1184 = null; }
    return false;
  }, { id: 'codex1184/succession-card-controller', owner: 'codex', stage: 'padTick#codex1184', order: -40000 });

  let crewScan1184 = false;
  st115CrewTick = HH.host('st115CrewTick', st115CrewTick, 'st115CrewTick#codex1184');
  HH.on('st115CrewTick:before', () => { crewScan1184 = true; }, { id: 'codex1184/crew-scan-start', owner: 'codex', stage: 'st115CrewTick#codex1184' });
  HH.on('st115CrewTick:after', () => { crewScan1184 = false; }, { id: 'codex1184/crew-scan-end', owner: 'codex', stage: 'st115CrewTick#codex1184' });
  st115AliveOriginals = HH.host('st115AliveOriginals', st115AliveOriginals, 'st115AliveOriginals#codex1184');
  HH.on('st115AliveOriginals:filter', function (a) {
    if (!crewScan1184) return a;
    return a.filter(e => !st116Hold(e)?.free && !e.v.spouse && !FAM.kids.includes(e.v.name));
  }, { id: 'codex1184/crew-household-protection', owner: 'codex', stage: 'st115AliveOriginals#codex1184' });
  HH.on('city:succession', function (ev) {
    if (ev?.phase !== 'complete') return;
    ST115_CREW.mode = null; ST115_CREW.until = 0; ST115_CREW.hit = {};
  }, { id: 'codex1184/crew-orders-end-with-founder', owner: 'codex', order: -40000 });

  // The deck-wide opening lens intersects the set mainsail. Film the bow from outside the sail plane.
  C117_PLATES['dp111-sea'] = HH.host('seaPlate1184', C117_PLATES['dp111-sea'], 'seaPlate1184#codex1184');
  HH.on('seaPlate1184:filter', function (q, s) {
    const stage = q.stage;
    q.stage = function (u, t) {
      const r = stage(u, t), B = c117Bay(); if (!r?.centre || !B) return r;
      const c = r.centre, at = (out, ahead, height) => [c[0] - B.toLand[0] * out + B.side[0] * ahead, c[1] + height, c[2] - B.toLand[1] * out + B.side[1] * ahead];
      const look = at(0, 3, 1.2);
      s.keys = [{ p: at(13, 7, 6), l: look }, { p: at(11, 6, 5.6), l: look }];
      return r;
    };
    return q;
  }, { id: 'codex1184/intro-clear-of-sail', owner: 'codex', stage: 'seaPlate1184#codex1184' });

  const cinematicHud1184 = document.createElement('style');
  cinematicHud1184.id = 'cinematic-hud1184';
  cinematicHud1184.textContent = 'body.cine84 #bodycarry63,body.cine84 #ropeGuide112,body.scene69 #bodycarry63,body.scene69 #ropeGuide112{display:none!important}';
  document.head.appendChild(cinematicHud1184);


})();
/* ===================== [PLAYTEST FIXES v118.4] END ===================== */


/* ===================== [MOVEMENT RECOVERY v118.5] BEGIN ===================== */
/* owner codex. Xbox / iPhone 13 bug pass. Recovery clocks must not depend on the eye-height animation. */
(function () {
  if (HH.movement1185) return;
  const M = { pinsReleased: 0, tasksCancelled: 0, groundRepairs: 0, handoffWalks: 0 };

  downTick106 = HH.host('downTick106', downTick106, 'downTick106#codex1185');
  HH.on('downTick106:before', function (dt) {
    // Eye easing can finish before the get-up timer. The old early return then never decremented t again.
    if (DOWN106.eye == null && DOWN106.t > 0) {
      const end = body106RecoveryEnd(P);
      DOWN106.t = end > 0 ? Math.max(0, end - cbNow()) : Math.max(0, DOWN106.t - Math.max(0, +dt || 0));
    }
  }, { id: 'codex1185/recovery-clock', owner: 'codex', stage: 'downTick106#codex1185' });
  HH.on('downTick106:after', function () {
    if (DOWN106.pin && DOWN106.t <= 0 && !body106Recovering(P) && !(CB.grap?.orig106 && CB.grap.type === 'held')) {
      DOWN106.pin = null; M.pinsReleased++;
    }
  }, { id: 'codex1185/release-finished-pin', owner: 'codex', stage: 'downTick106#codex1185' });

  function cancelHandling1185() {
    let cancelled = false;
    if (CARRY63.task) { cancelLivingTask63(); ROPE118.binding = null; cancelled = true; }
    if (ROPE118.task) { ROPE118.task = null; cancelled = true; }
    if (cancelled) { M.tasksCancelled++; releaseHeldInput(); }
    return cancelled;
  }
  HH.on('combat:down', function (ev) {
    if (b106Who(ev?.who) === P) cancelHandling1185();
  }, { id: 'codex1185/knockdown-interrupts-handling', owner: 'codex', order: -40000 });
  HH.on('combat:ko', function (ev) {
    if (b106Who(ev?.defender || ev?.listener) === P) cancelHandling1185();
  }, { id: 'codex1185/defeat-interrupts-handling', owner: 'codex', order: -40000 });

  function canHandle1185() {
    return !P.dead && !SURV63.pending && !SURV63.restoring && !CINE84.on && !CINE69.scene && !LAW.cuff && !(LAW.hands > 0) && !body106Recovering(P) && !(DOWN106.t > 0);
  }
  beginLiving63 = HH.host('beginLiving63', beginLiving63, 'beginLiving63#codex1185');
  HH.on('beginLiving63:gate', canHandle1185, { id: 'codex1185/handling-needs-player-standing', owner: 'codex', stage: 'beginLiving63#codex1185' });
  bind118Ready = HH.host('bind118Ready', bind118Ready, 'bind118Ready#codex1185');
  HH.on('bind118Ready:filter', w => canHandle1185() ? w : null, { id: 'codex1185/hide-bind-while-down', owner: 'codex', stage: 'bind118Ready#codex1185' });
  liveCarryTick63 = HH.host('liveCarryTick63', liveCarryTick63, 'liveCarryTick63#codex1185');
  HH.on('liveCarryTick63:before', function () {
    const e = CARRY63.task?.e;
    if (e && (!canHandle1185() || !ents.includes(e) || e.dead || e._dyT !== undefined)) cancelHandling1185();
  }, { id: 'codex1185/handling-owner-valid', owner: 'codex', stage: 'liveCarryTick63#codex1185' });

  let cancelButtons1185 = [];
  padTick = HH.host('padTick', padTick, 'padTick#codex1185');
  HH.on('padTick:gate', function () {
    const g = padGet(); if (!g) { cancelButtons1185 = []; return true; }
    const B = g.buttons.map(b => !!(b.pressed || b.value > .5));
    const cancel = B[1] && !cancelButtons1185[1]; cancelButtons1185 = B;
    if (document.hidden) return false;
    if (!running || inMenu || paused || CINE84.on || CINE69.scene) return true;
    if (PAD61.suspended && !document.hasFocus()) return false;
    if (cancel && (CARRY63.task || ROPE118.task)) {
      cancelHandling1185(); PAD.prev = B; ROPE118.padPrev = B; cbMsg('Stopped tying. You can move.', 'good'); return false;
    }
    if (PAD61.neutral && !padReady61(g)) { PAD.prev = B; ROPE118.padPrev = B; return false; }
    return true;
  }, { id: 'codex1185/controller-cancel-handling', owner: 'codex', stage: 'padTick#codex1185', order: -40000 });

  // Action buttons still require release after a handoff. Walking needs no centred-stick ritual.
  padReady61 = HH.host('padReady61', padReady61, 'padReady61#codex1185');
  HH.on('padReady61:before', function (g) {
    if (PAD61.suspended && !document.hidden && document.hasFocus()) PAD61.suspended = false;
    if (g && PAD61.neutral && !PAD61.suspended && !document.hidden && !g.buttons.some(b => b.pressed || b.value > .5)) PAD61.neutral = false;
  }, { id: 'codex1185/sticks-do-not-lock-handoff', owner: 'codex', stage: 'padReady61#codex1185' });
  HH.on('padReady61:filter', function (ready, g) {
    if (ready || !g || !PAD61.neutral || PAD61.suspended || document.hidden || !running || paused || inMenu || bmOn || IN.on || CINE84.on || CINE69.scene || body106Recovering(P)) return ready;
    if (padMode() !== 'walk') return ready;
    const x = dz(g.axes[0] || 0), z = -dz(g.axes[1] || 0);
    inp.mx = x; inp.mz = z; PAD.ownMove = !!(x || z);
    // The normal dispatcher stays blocked, so held strike/throw/confirm inputs cannot fire.
    M.handoffWalks++; return ready;
  }, { id: 'codex1185/walk-during-button-handoff', owner: 'codex', stage: 'padReady61#codex1185' });
  addEventListener('pageshow', function () {
    if (document.hidden) return;
    PAD61.suspended = false; PAD61.neutral = true; releaseHeldInput();
  });

  function ground1185(e, dy, hw, h) {
    if (e !== P || !running || IN.on || e.flying || e.riding || e.inWater || !e.onGround || dy > 0 || body106Recovering(P)) return;
    const support = terrainSupport111(e.x, e.z, hw);
    if (support == null || support - e.y <= .00001 || support - e.y > 1.5 || accessConstruction64()) return;
    const y = support + WALK111.skin;
    if (bodyBlocked111(e.x, y, e.z, hw, h, true)) return;
    e.y = y; if (e.vy < 0) e.vy = 0; M.groundRepairs++;
  }
  moveBody = HH.host('moveBody', moveBody, 'moveBody#codex1185');
  HH.on('moveBody:before', function (e, dx, dy, dz, hw, h) { ground1185(e, dy, hw, h); }, { id: 'codex1185/reconcile-grounded-feet', owner: 'codex', stage: 'moveBody#codex1185' });
  accessStand63 = HH.host('accessStand63', accessStand63, 'accessStand63#codex1185');
  HH.on('accessStand63:filter', function (p, x, z, nearY) {
    const sx = x + .5, sz = z + .5, support = terrainSupport111(sx, sz, P.hw);
    if (support == null) return p;
    if (support - nearY > 1.6 || support - nearY < -2.6 || waterAt(sx, support + .2, sz)) return p;
    if (bodyBlocked111(sx, support + WALK111.skin, sz, P.hw, P.h, true)) return p;
    return { x: sx, y: support + WALK111.skin, z: sz };
  }, { id: 'codex1185/recovery-uses-walked-surface', owner: 'codex', stage: 'accessStand63#codex1185' });

  HH.on('tick:after', function () {
    const task = CARRY63.task || ROPE118.task;
    document.body.classList.toggle('handling1185', !!task);
    if (!task || !PAD.on || inMenu || CINE84.on) return;
    const el = document.getElementById('bodycarry63');
    if (el && CARRY63.task) {
      const label = (task.kind === 'bind' ? 'Tying' : task.kind === 'untie' ? 'Untying' : 'Lifting') + ' ' + Math.min(99, Math.floor(task.t / task.dur * 100)) + '% · B to cancel';
      if (el.textContent !== label) el.textContent = label;
    }
  }, { id: 'codex1185/handling-feedback', owner: 'codex', order: 30100 });
  HH.movement1185 = { state: () => ({ ...M }), cancelHandling: cancelHandling1185 };
})();
/* ===================== [MOVEMENT RECOVERY v118.5] END ===================== */

/* ===================== [DEVICE FIT v118.5] BEGIN ===================== */
/* owner codex. Keep menus in the visible viewport while the player calibrates the game picture. */
(function () {
  if (HH.device1185) return;
  const D = { editorT: 0, look: 0, repeat: 0, perfT: null, viewportFrames: 0 };
  const roots = ['screen', 'pie', 'cas', 'stw', 'mg', 'padGuide', 'quiet'];
  function finite1185(v, fallback) { return Number.isFinite(+v) ? +v : fallback; }
  function fit1185() {
    const d = disp118S(), W = innerWidth, H = innerHeight;
    d.s = clamp(finite1185(d.s, 1), .7, 1.1); d.x = clamp(finite1185(d.x, 0), -W * .45, W * .45); d.y = clamp(finite1185(d.y, 0), -H * .45, H * .45);
    const root = document.documentElement.style;
    root.setProperty('--view-h1185', H + 'px');
    // Keep the transformed body's containing block equal to the currently visible browser viewport.
    document.body.style.height = H + 'px'; document.body.style.overflow = 'visible';
    for (const id of roots) {
      const e = document.getElementById(id); if (!e) continue;
      e.style.transformOrigin = '50% 50%';
      e.style.transform = d.s === 1 && !d.x && !d.y ? '' : `translate(${-d.x / d.s}px,${-d.y / d.s}px) scale(${1 / d.s})`;
    }
    root.setProperty('--safeB118', 'env(safe-area-inset-bottom,0px)');
    root.setProperty('--safeR118', 'env(safe-area-inset-right,0px)');
    for (const id of Object.keys(d.lay)) {
      const e = document.getElementById(id), L = d.lay[id]; if (!e || !L || !e.offsetWidth) continue;
      let r = e.getBoundingClientRect();
      const fit = Math.min(1, (W - 24) / r.width, (H - 24) / r.height);
      if (fit < 1) { L.s = Math.max(.2, (L.s || 1) * fit); e.style.scale = String(L.s); r = e.getBoundingClientRect(); }
      const dx = Math.max(12 - r.left, Math.min(0, W - 12 - r.right)), dy = Math.max(12 - r.top, Math.min(0, H - 12 - r.bottom));
      if (dx || dy) { L.x = (L.x || 0) + dx / d.s; L.y = (L.y || 0) + dy / d.s; e.style.translate = `${L.x}px ${L.y}px`; }
    }
  }
  disp118Apply = HH.host('disp118Apply', disp118Apply, 'disp118Apply#codex1185');
  HH.on('disp118Apply:before', function () {
    const d = disp118S(); d.s = clamp(finite1185(d.s, 1), .7, 1.1); d.x = clamp(finite1185(d.x, 0), -innerWidth * .45, innerWidth * .45); d.y = clamp(finite1185(d.y, 0), -innerHeight * .45, innerHeight * .45);
  }, { id: 'codex1185/display-numbers', owner: 'codex', stage: 'disp118Apply#codex1185' });
  HH.on('disp118Apply:after', fit1185, { id: 'codex1185/menus-stay-on-screen', owner: 'codex', stage: 'disp118Apply#codex1185' });
  if (HH.display118) HH.display118.apply = disp118Apply;

  disp118Open = HH.host('disp118Open', disp118Open, 'disp118Open#codex1185');
  HH.on('disp118Open:after', function () {
    const g = padGet(); DISP118.padPrev = g ? g.buttons.map(b => !!(b.pressed || b.value > .5)) : [];
    D.editorT = performance.now(); D.look = 0; D.repeat = 0; releaseHeldInput();
    fit1185();
  }, { id: 'codex1185/editor-opening-edge', owner: 'codex', stage: 'disp118Open#codex1185' });
  disp118Close = HH.host('disp118Close', disp118Close, 'disp118Close#codex1185');
  HH.on('disp118Close:after', function () {
    const g = padGet(); if (g) PAD.prev = g.buttons.map(b => !!(b.pressed || b.value > .5));
    PAD61.neutral = true; releaseHeldInput();
  }, { id: 'codex1185/editor-closing-edge', owner: 'codex', stage: 'disp118Close#codex1185' });
  if (HH.display118) { HH.display118.open = disp118Open; HH.display118.close = disp118Close; }
  HH.on('padTick:gate', function () { return !DISP118.el; }, { id: 'codex1185/editor-owns-controller', owner: 'codex', stage: 'padTick#codex1185', order: -50000 });
  disp118Pad = HH.host('disp118Pad', disp118Pad, 'disp118Pad#codex1185');
  HH.on('disp118Pad:gate', function () {
    if (!DISP118.el) return false;
    const gp = padGet(); if (!gp) { D.editorT = performance.now(); return false; }
    const now = performance.now(), dt = clamp((now - D.editorT) / 1000, 0, .05); D.editorT = now;
    const B = gp.buttons.map(b => !!(b.pressed || b.value > .5)), pv = DISP118.padPrev, pr = i => B[i] && !pv[i]; DISP118.padPrev = B;
    if (pr(1) || pr(0)) { disp118Close(); PAD.prev = B; PAD61.neutral = true; releaseHeldInput(); return false; }
    if (pr(4) || pr(5)) { const pages = ['picture', 'controls', 'look']; DISP118.page = pages[(pages.indexOf(DISP118.page) + (pr(5) ? 1 : 2)) % 3]; D.look = 0; disp118Draw(); }
    if (pr(2)) { disp118Reset(); return false; }
    const d = disp118S(); let changed = false;
    if (DISP118.page === 'picture') {
      const x = dz(gp.axes[0] || 0), y = dz(gp.axes[1] || 0);
      d.x += (x * 180 + (B[15] ? 120 : 0) - (B[14] ? 120 : 0)) * dt;
      d.y += (y * 180 + (B[13] ? 120 : 0) - (B[12] ? 120 : 0)) * dt;
      d.s = clamp(d.s + ((B[7] ? .12 : 0) - (B[6] ? .12 : 0)) * dt, .7, 1.1);
      changed = !!(x || y || B[12] || B[13] || B[14] || B[15] || B[6] || B[7]);
    } else if (DISP118.page === 'look') {
      const inputs = [...DISP118.el.querySelectorAll('#d118look input')];
      if (pr(12)) D.look = Math.max(0, D.look - 1); if (pr(13)) D.look = Math.min(inputs.length - 1, D.look + 1);
      inputs.forEach((e, i) => { e.style.outline = i === D.look ? '2px solid #c9a45c' : ''; });
      const dir = B[15] || gp.axes[0] > .55 ? 1 : B[14] || gp.axes[0] < -.55 ? -1 : 0;
      D.repeat = Math.max(0, D.repeat - dt);
      if (dir && D.repeat <= 0 && inputs[D.look]) {
        const e = inputs[D.look]; e.value = clamp(+e.value + dir * (+e.step || .05), +e.min, +e.max); e.dispatchEvent(new Event('input', { bubbles: true })); D.repeat = .14;
      }
      if (!dir) D.repeat = 0;
    }
    if (changed) disp118Save(); return false;
  }, { id: 'codex1185/editor-controller', owner: 'codex', stage: 'disp118Pad#codex1185' });
  disp118Draw = HH.host('disp118Draw', disp118Draw, 'disp118Draw#codex1185');
  HH.on('disp118Draw:after', function () {
    const help = DISP118.el?.querySelector('#d118help');
    if (help && PAD.on && DISP118.page === 'picture') help.textContent = 'Left stick or D-pad: move. LT / RT: zoom. LB / RB: pages. X: reset. A or B: done. Size ' + Math.round(disp118S().s * 100) + '%.';
    const bar = DISP118.el?.querySelector('#d118bar'); if (bar) { bar.style.maxHeight = Math.max(100, innerHeight - 24) + 'px'; bar.style.overflowY = 'auto'; bar.style.top = DISP118.page === 'controls' ? '12px' : '50%'; bar.style.transform = DISP118.page === 'controls' ? 'translateX(-50%)' : 'translate(-50%,-50%)'; }
  }, { id: 'codex1185/editor-help-and-height', owner: 'codex', stage: 'disp118Draw#codex1185' });
  openController71 = HH.host('openController71', openController71, 'openController71#codex1185');
  HH.on('openController71:after', function () {
    for (const p of document.querySelectorAll('#screen .panel p')) {
      if (p.textContent.startsWith('For the pictured ShanWan:')) p.textContent = 'Xbox-style labels: A is below, B is right, X is left and Y is above. Use Match buttons and sticks if your controller reports a different layout.';
      if (p.textContent.includes('In walking, A jumps')) p.textContent = 'A confirms menus. B goes back. X punches or strikes with your weapon, A kicks, B crouches, RT blocks, and RB makes X or A a strong attack. Y interacts or grapples. LB jumps, or dodges in combat. LT focuses. B cancels tying or lifting in progress. Hold D-pad Up for the weapon wheel. Menu pauses.';
    }
  }, { id: 'codex1185/current-controller-instructions', owner: 'codex', stage: 'openController71#codex1185' });

  padRoot = HH.host('padRoot', padRoot, 'padRoot#codex1185');
  HH.on('padRoot:filter', function (r) { const q = document.getElementById('quiet'); return q && vis(q) ? q : r; }, { id: 'codex1185/quiet-room-is-a-menu', owner: 'codex', stage: 'padRoot#codex1185' });
  padBack = HH.host('padBack', padBack, 'padBack#codex1185');
  HH.on('padBack:gate', function (r) {
    if (r?.id !== 'quiet') return true;
    r.querySelector('#qb')?.click(); return false;
  }, { id: 'codex1185/leave-quiet-room', owner: 'codex', stage: 'padBack#codex1185' });
  new MutationObserver(records => {
    if (records.some(r => [...r.addedNodes].some(n => n.nodeType === 1 && roots.includes(n.id)))) fit1185();
  }).observe(document.body, { childList: true });

  let viewportPending1185 = false;
  function viewport1185() {
    if (viewportPending1185) return; viewportPending1185 = true;
    requestAnimationFrame(() => { viewportPending1185 = false; D.viewportFrames++; disp118Apply(); resize(); if (DISP118.el) { DISP118.pts.clear(); DISP118.g0 = null; disp118Draw(); } });
  }
  addEventListener('resize', viewport1185); addEventListener('orientationchange', viewport1185); addEventListener('fullscreenchange', viewport1185);
  if (window.visualViewport) { visualViewport.addEventListener('resize', viewport1185); visualViewport.addEventListener('scroll', viewport1185); }

  // A Chromebook with a keyboard/mouse must not be blocked by a phone-only controller/rotation gate.
  gate72Reason = HH.host('gate72Reason', gate72Reason, 'gate72Reason#codex1185');
  HH.on('gate72Reason:filter', function (reason) {
    const desktop = !/iPhone|iPad|iPod|Android/i.test(navigator.userAgent) && (/CrOS/i.test(navigator.userAgent) || matchMedia('(any-pointer:fine)').matches);
    return desktop && (reason === 'pad' || reason === 'rotate') ? null : reason;
  }, { id: 'codex1185/chromebook-keyboard-access', owner: 'codex', stage: 'gate72Reason#codex1185' });

  // Browser keyboard users need the same Back path as the controller; the base Escape handler only opened Pause.
  addEventListener('keydown', function (ev) {
    if (ev.defaultPrevented || ev.repeat || !running || !inMenu || DISP118.el || ARCH62.on || SLEEP65.phase || SOL111.choosing) return;
    const root = padRoot(); if (!root || root === 'mini') return;
    if (ev.code === 'Escape') {
      const quiet = document.getElementById('qb');
      if (quiet && quiet.offsetWidth) quiet.click();
      else if (CINE69.scene) conversationBack78();
      else padBack(root);
    } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', 'NumpadEnter'].includes(ev.code)) {
      if (/INPUT|TEXTAREA|SELECT|BUTTON/.test(document.activeElement?.tagName || '')) return;
      if (ev.code === 'Enter' || ev.code === 'NumpadEnter') {
        const items = focusables(root); if (!PAD.focus || !root.contains(PAD.focus)) padFocus(items.find(e => e.classList.contains('pri')) || items[0]);
        tapEl(PAD.focus);
      } else padNav(root, ev.code === 'ArrowLeft' ? -1 : ev.code === 'ArrowRight' ? 1 : 0, ev.code === 'ArrowUp' ? -1 : ev.code === 'ArrowDown' ? 1 : 0);
      keys[ev.code] = false;
    } else return;
    ev.preventDefault(); ev.stopImmediatePropagation();
  });

  perfTick = HH.host('perfTick', perfTick, 'perfTick#codex1185');
  HH.on('perfTick:before', function (dt) {
    const t = performance.now(), previous = D.perfT; D.perfT = t;
    if (previous == null || !running || inMenu || paused || document.hidden || S.autoPerf === false) return;
    const wall = clamp((t - previous) / 1000, 0, .5), extra = Math.max(0, wall - dt);
    if (wall <= dt) return;
    // The simulation caps dt at 50 ms. Adaptive detail must still see genuinely slow frames.
    DR.ema = DR.ema * .95 + wall * 1000 * .05;
    if (DR.ema > 27 && DR.level < 2) DR.lowT += extra;
  }, { id: 'codex1185/adaptive-uses-frame-time', owner: 'codex', stage: 'perfTick#codex1185' });

  const style = document.createElement('style'); style.id = 'device-fit1185';
  style.textContent = `
#screen{padding-left:max(12px,env(safe-area-inset-left));padding-right:max(12px,env(safe-area-inset-right));max-height:var(--view-h1185,100dvh)}
#screen>.panel:not(.scenePanel69){max-height:calc(var(--view-h1185,100dvh) - max(24px,env(safe-area-inset-top) + env(safe-area-inset-bottom)));overscroll-behavior:contain;scroll-padding:16px;min-height:0}
#disp118 #d118bar{box-sizing:border-box}
body.handling1185 #qg837,body.handling1185 #ropeGuide112{display:none!important}
@media (max-height:480px) and (min-width:720px){
#obj837{width:min(270px,32vw);padding:7px 10px}#obj837 p{-webkit-line-clamp:2}
#toast{width:min(270px,32vw)!important;max-height:68px;overflow:hidden}
#hyg108{left:auto!important;right:max(68px,calc(env(safe-area-inset-right) + 12px))!important;top:max(64px,calc(env(safe-area-inset-top) + 52px))!important;width:172px!important;max-width:21vw!important}
#qg837{max-width:43vw}#ropeGuide112{max-width:43vw;font-size:13px}
}
`;
  document.head.appendChild(style); disp118Apply();
  HH.device1185 = { fit: disp118Apply, state: () => ({ viewportFrames: D.viewportFrames }) };
})();
/* ===================== [DEVICE FIT v118.5] END ===================== */

/* ===================== [HOME ARRIVAL v118.6] BEGIN ===================== */
/* owner codex. A deliberate captive drop inside the claimed Dark Path home commits the existing marriage record. */
(function () {
  if (HH.household1186) return;
  function home1186() {
    if (!st115Dark()) return null;
    const h = st115MyHouse();
    return h && !h.broken81 && !h.removed ? h : null;
  }
  function inside1186(h, x, y, z) {
    // Use the actual interior, not the old generous capture radius around the building.
    return !!h && x >= h.x + 1 && x <= h.x + h.W - 1 && z >= h.z + 1 && z <= h.z + h.D - 1 && Math.abs(y - h.y) < 1.5;
  }
  function eligible1186(e, d) {
    return !!(e && e.v && !e.dead && e._dyT === undefined && st116Adult(e) && st116Female(e) && FAM.age >= 18 && !FAM.partner && d && d.living63 && !d.consent63 && !d.custody63);
  }
  // groundY sees a thatched roof as the highest ground. Use the existing interior floor/support checks instead.
  personDropSpot63 = HH.host('personDropSpot63', personDropSpot63, 'personDropSpot63#codex1186');
  HH.on('personDropSpot63:filter', function (old) {
    const h = home1186();
    if (!inside1186(h, P.x, P.y, P.z) || !BODY63.carry?.living63) return old;
    const seen = new Set(), candidates = [];
    for (const r of [1.3, .8, 1.8, .3]) for (const off of [0, .7, -.7, 1.4, -1.4, Math.PI]) {
      const a = P.yaw + off, x = Math.floor(P.x - Math.sin(a) * r), z = Math.floor(P.z - Math.cos(a) * r), key = x + ':' + z;
      if (!seen.has(key)) { seen.add(key); candidates.push({ x, z }); }
    }
    const e = carryEntity63(), hw = e?.def?.w || .28, ht = e?.def?.h || 1.7;
    for (const c of candidates) {
      const s = { x: c.x + .5, y: h.y + 1.02, z: c.z + .5 };
      if (!inside1186(h, s.x, s.y, s.z) || Math.abs(s.y - P.y) > 1.2 ||
          !accessSolid63(c.x, h.y, c.z) || waterAt(s.x, s.y + .2, s.z) ||
          accessColl63(s.x, s.y, s.z, hw, ht) || coll(s.x, s.y, s.z, hw, ht)) continue;
      // releaseLiving63 takes cell coordinates and adds half a cell.
      return { x: c.x, y: s.y, z: c.z };
    }
    // Never turn an indoor set-down into a roof or outside placement.
    return null;
  }, { id: 'codex1186/interior-set-down', owner: 'codex', stage: 'personDropSpot63#codex1186' });

  // Capture the intent before releaseLiving63 clears the carry flags. Commit only after a successful deliberate lowering.
  let arrival1186 = null;
  releaseLiving63 = HH.host('releaseLiving63', releaseLiving63, 'releaseLiving63#codex1186');
  HH.on('releaseLiving63:before', function (e, spot, escaped) {
    const h = home1186(), d = BODY63.carry;
    arrival1186 = !escaped && BODY63.phase === 'lower' && eligible1186(e, d) &&
      inside1186(h, P.x, P.y, P.z) && spot && inside1186(h, spot.x + .5, spot.y, spot.z + .5) ? { e, h, d } : null;
  }, { id: 'codex1186/home-arrival-intent', owner: 'codex', stage: 'releaseLiving63#codex1186' });
  HH.on('releaseLiving63:after', function (e) {
    const a = arrival1186; arrival1186 = null;
    if (!a || a.e !== e || !eligible1186(e, a.d) || e.hidden || e.carried63 || !inside1186(a.h, e.x, e.y, e.z)) return;
    const landed = { x: e.x, y: e.y, z: e.z };
    let H = st116Hold(e);
    if (!H || !H.held) { st116Take(e, 'house'); H = st116Hold(e); }
    if (!H) return;
    H.where = 'house'; H.out116 = false;
    H.arrival1186 = { house: CAMP70.dark.list.house.s, day: dayCount, law: 'colonial-castilian', x: landed.x, y: landed.y, z: landed.z };
    // Same wedding, grief, memory, reputation and family gates as the existing explicit action.
    const friar = villagers().find(o => o.v?.name === 'Fray Tomás' && !o.dead);
    st116WedDo(e, friar);
    if (FAM.partner !== e.v.name || H.role !== 'wife') return;
    marriageSync112();
    st114Toast(e.v.name + ' is recorded as your wife under the colony’s Castilian law. She lives in your household now.', 7000);
  }, { id: 'codex1186/home-arrival-marriage', owner: 'codex', stage: 'releaseLiving63#codex1186' });

  st116Place = HH.host('st116Place', st116Place, 'st116Place#codex1186');
  HH.on('st116Place:after', function (e, H) {
    H = H || st116Hold(e); const h = home1186();
    const A = H?.arrival1186;
    if (!A || !h || !H.held || H.free || H.where !== 'house' || H.out116 || e.carried63 || e.hold63?.lead || e.hold63?.tether) return;
    const floor = h.y + 1.02;
    if (inside1186(h, A.x, floor, A.z) && !accessColl63(A.x, floor, A.z, e.def.w, e.def.h)) {
      e.x = A.x; e.y = floor; e.z = A.z; e.vx = e.vy = e.vz = 0;
    }
  }, { id: 'codex1186/household-floor', owner: 'codex', stage: 'st116Place#codex1186' });

  HH.on('actionsFor:filter', function (a) {
    const d = BODY63.carry, e = d?.living63 ? carryEntity63() : null, h = home1186();
    if (!a || !eligible1186(e, d) || !inside1186(h, P.x, P.y, P.z)) return a;
    const name = 'Set ' + e.v.name + ' down and record marriage';
    const i = a.findIndex(v => /^Put .* down$/.test(v.n || ''));
    if (i >= 0) a[i] = Object.assign({}, a[i], { n: name });
    return a;
  }, { id: 'codex1186/arrival-action-label', owner: 'codex', order: 1186 });
  HH.on('extLoad:after', function () {
    // The legacy entity serializer omits forced116. The persisted hostage record is authoritative.
    for (const [key, H] of Object.entries(ST114.host || {})) {
      if (!H.arrival1186 || H.role !== 'wife' || !H.held) continue;
      const e = st116Ent(key); if (!e || e.v.name !== FAM.partner) continue;
      e.v.spouse = true; e.v.forced116 = true;
      st116Place(e, H);
    }
  }, { id: 'codex1186/restore-arrival-household', owner: 'codex', order: 1186 });
  HH.on('startGame:before', function () { arrival1186 = null; }, { id: 'codex1186/reset', owner: 'codex' });
  HH.household1186 = { home: home1186, inside: inside1186 };
})();
