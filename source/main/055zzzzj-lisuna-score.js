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
   no level for three seconds is paused; one volume step per frame for each element; nothing allocated per frame. */
const SCORE16 = { on: true, want: 'hearth', level: 1, silentUntil: 0, quiet: '', changes: 0, err: null };
{
  const C = SCORE16, BASE = 'audio/music/polished2/score-culture_keilan_';
  const MOOD = { warm: ['hearth', 1], grief: ['grief', 1], fear: ['danger', 1], guard: ['danger', .55] };
  const SILENT = { 'The peg': s => s === 'Oren', 'One back': () => true, 'The treeline': s => s === 'Dara', Morning: () => true, 'What I didn’t tell Mother': () => true, Asleep: () => true, Awake: () => true };   // the kill dreams (055zzzzn)
  const els = new Map(), idle = new Map();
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
  function el(cue, own) {
    let a = els.get(cue);
    if (!a) {
      if (cue === 'hearth' && own) a = own;
      else { a = new Audio(BASE + cue + '.m4a'); a.loop = true; a.volume = 0; a.preload = 'auto'; }
      els.set(cue, a); idle.set(cue, 0);
    }
    return a;
  }
  // Called by 055zzz6 each frame with its own score element and the level music may have now. Returns true when it has
  // set the volumes, so 055zzz6 leaves its score alone.
  function mix(own, music) {
    if (!C.on) return false;
    try {
      const now = performance.now(), dt = Math.min(.25, (now - last) / 1000); last = now;
      el('hearth', own);
      const quiet = now < C.silentUntil, k = Math.min(1, dt / .7);
      if (!quiet && music > 0) el(C.want, own);
      for (const [cue, a] of els) {
        const target = !quiet && cue === C.want ? music * C.level : 0;
        a.volume = Math.max(0, Math.min(1, a.volume + (target - a.volume) * k));
        if (target > 0 && a.paused) a.play().catch(() => {});
        if (target <= 0 && a.volume < .004) {
          const t = idle.get(cue) + dt; idle.set(cue, t);
          if (t > 3 && !a.paused) a.pause();
        } else idle.set(cue, 0);
      }
      return true;
    } catch (e) { C.err = e.message; return false; }
  }
  // Leaving the act: every cue this module started stops (055zzz6 pauses its own).
  function close() { for (const [cue, a] of els) { if (cue !== 'hearth') a.pause(); } els.clear(); idle.clear(); C.want = 'hearth'; C.level = 1; C.silentUntil = 0; }
  function debug() {
    const v = {}; for (const [cue, a] of els) v[cue] = +a.volume.toFixed(3) + (a.paused ? ' paused' : '');
    return { want: C.want, level: C.level, silent: performance.now() < C.silentUntil, quiet: C.quiet, changes: C.changes, volumes: v, err: C.err };
  }
  Object.assign(SCORE16, { scene, mix, close, debug });
}
