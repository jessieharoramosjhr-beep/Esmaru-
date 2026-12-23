/* The score follows the moment in Lisuna's act (SCORE16, 22 Dec).
   What: until now one loop played under the whole act, Day 1 to Day 3: the Keilan hearth cue (055zzz6 `score`). Now
   each scene's mood picks one of the existing Keilan cues, and the music crossfades to it over about two seconds:
   warm: hearth; grief: grief; fear: danger; guard: danger, held lower. The worst moments get no music at all: after the
   bite at the peg ('The peg' as Oren comes, and 'One back') the score falls silent, and it stays silent for 45 s after
   the last of those scenes before the next mood may bring it back. While Dara speaks Oswin's true name ('The treeline')
   it is silent too: the cinema layer (055zzzf) already drops the island to the wind and his breathing. The quiet
   morning before Ralena speaks (055zzzzk) and the card after it are silent, and so are the first 45 s of her scene.
   055zzz6 still decides how loud music may be at all (S.music, the volume, the chase, the quiet mix, Ralena's memory);
   this module only chooses which cue carries that level.
   Why: Jessie, 22 Dec, the first three days, idea 5 ("music that changes with the moment"). LISUNA-MISSION-PASS.md §3
   wave 3 (score by beat) and CINEMATIC-EMOTION.md §3.5 (hold the music back) and §3.6 (quiet after the worst moment).
   [S] The cues are the game's own Keilan culture cues (audio/music/polished2, credits in culture1192-credits.txt).
   [G] The mood-to-cue table, the levels, the crossfade time and the 45 s of silence.
   Cost: one Audio element per cue actually used (at most five, 0.4 to 0.8 MB each), created on first need; a cue with
   no level for three seconds is paused; one gain step per frame for each element; nothing allocated per frame.
   23 Dec: each cue plays on an element from MUSICPOOL16 (055zzzzz1), through a Web Audio gain into the master bus. An
   iPhone ignores a media element's volume set from script (it always reads 1), so before this every cue played at
   full level there and never paused; and it plays an element's sound only once a tap has unlocked it, which the pool
   does on the first tap. 055zzz6's own hearth element is paused: the pooled hearth replaces it. */
const SCORE16 = { on: true, want: 'hearth', level: 1, silentUntil: 0, quiet: '', changes: 0, err: null };
{
  const C = SCORE16, BASE = 'audio/music/polished2/score-culture_keilan_';
  const MOOD = { warm: ['hearth', 1], grief: ['grief', 1], fear: ['danger', 1], guard: ['danger', .55] };
  const SILENT = { 'The peg': s => s === 'Oren', 'One back': () => true, 'The treeline': s => s === 'Dara', Morning: () => true, 'What I didn’t tell Mother': () => true, Asleep: () => true, Awake: () => true };   // the kill dreams (055zzzzn)
  // Each cue: a pooled element and its level (the level is kept here: an iPhone's element volume always reads 1).
  const cues = [], idx = Object.create(null);
  let last = performance.now();
  function scene(title, speaker, mood) {
    if (!C.on) return;
    const now = performance.now();
    if (SILENT[title]?.(speaker)) { C.silentUntil = now + 45000; C.quiet = title; return; }
    const m = MOOD[mood];
    if (!m) return;
    if (m[0] !== C.want) C.changes++;
    C.want = m[0]; C.level = m[1];
  }
  // The cue's element comes from MUSICPOOL16 (055zzzzz1): unlocked by the first tap, so it can start from the pad on an
  // iPhone, and played through a gain into the master bus. Without the pool, a plain element.
  function take(cue) {
    if (typeof MUSICPOOL16 !== 'undefined') return MUSICPOOL16.take(BASE + cue + '.m4a', true);
    const a = new Audio(BASE + cue + '.m4a'); a.loop = true; a.volume = 0; a.preload = 'auto';
    return { a, g: null };
  }
  // v is the loudness the cue had as an element volume (055zzz6's level, which already holds S.volume); through the
  // master bus (S.volume * .7) the same loudness is v / (S.volume * .7).
  function set(c, v) {
    c.v = v;
    if (c.p.g) c.p.g.gain.value = S.volume > 0 ? Math.min(4, v / (S.volume * .7)) : 0;
    else c.a.volume = Math.max(0, Math.min(1, v));
  }
  function el(cue) {
    let c = idx[cue];
    if (!c) { const p = take(cue); c = { cue, p, a: p.a, v: 0, idle: 0 }; idx[cue] = c; cues.push(c); }
    return c;
  }
  // Called by 055zzz6 each frame with its own score element and the level music may have now. Returns true when it has
  // set the levels, so 055zzz6 leaves its score alone. NIGHT16 (055zzzzz1) wraps this and passes 0 under a night cue.
  function mix(own, music) {
    if (!C.on) return false;
    try {
      const now = performance.now(), dt = Math.min(.25, (now - last) / 1000); last = now;
      // 055zzz6 starts its own hearth element; the pooled one replaces it, so its element stays paused.
      if (own && !own.paused) own.pause();
      el('hearth');
      const quiet = now < C.silentUntil, k = Math.min(1, dt / .7);
      if (!quiet && music > 0) el(C.want);
      for (let i = 0; i < cues.length; i++) {
        const c = cues[i], target = !quiet && c.cue === C.want ? music * C.level : 0;
        set(c, Math.max(0, Math.min(1, c.v + (target - c.v) * k)));
        if (target > 0 && c.a.paused && !c.a.error) { if (typeof MUSICPOOL16 !== 'undefined' && c.p.busy !== undefined) MUSICPOOL16.play(c.p); else if (!c.tried) { c.tried = true; c.a.play().catch(() => {}); } }
        if (target <= 0 && c.v < .004) { c.idle += dt; if (c.idle > 3 && !c.a.paused) { c.a.pause(); c.tried = false; } }
        else c.idle = 0;
      }
      return true;
    } catch (e) { C.err = e.message; return false; }
  }
  // Leaving the act: every cue stops and lets go of the audio graph (055zzz6 makes a new score element each night).
  function close() {
    for (const c of cues) { if (typeof MUSICPOOL16 !== 'undefined' && c.p.busy !== undefined) MUSICPOOL16.give(c.p); else c.a.pause(); }
    cues.length = 0; for (const k in idx) delete idx[k];
    C.want = 'hearth'; C.level = 1; C.silentUntil = 0;
  }
  function debug() {
    const v = {}; for (const c of cues) v[c.cue] = +c.v.toFixed(3) + (c.a.paused ? ' paused' : '') + (c.p.g ? '' : ' element');
    return { want: C.want, level: C.level, silent: performance.now() < C.silentUntil, quiet: C.quiet, changes: C.changes, volumes: v, err: C.err };
  }
  Object.assign(SCORE16, { scene, mix, close, debug });
}
