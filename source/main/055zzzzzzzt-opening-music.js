/* ===================== [OPENING MUSIC 16] BEGIN · owner claudeA · HH.opening16 =====================
   Task 89: Jessie's two songs for the opening (docs/opening-music.md, both approved by Jessie, 29 Dec 2026).
   - On the Rock plays in the menu, while Lisuna sits facing the water. Once through, then the sea has the picture to itself for a while (REST), then once more.
   - The Worn Path takes over as she gets up after The Story: four seconds, both at equal power, as in Jessie's preview. It goes on through every cut and over the join, into the player's hands,
     without starting again. If she waits because a phone is still loading, it simply goes on.
   - It is gone before the first word (055zzzzzzzq asks: M.clear). From there to Asha's hum there is no music at all, and none after it.
   The sea, the wind and her feet are not touched: they are in the scene's own mix. While one of these plays the game's other music keeps quiet (HearthSoundtrack.hush, asked again every second).
   Sound goes through MUSICPOOL16 (055zzzzz1), so an iPhone lets it play from the first tap on. Off with "Island soundtrack", silent at volume 0, stands still while the page is hidden or the act is paused.
   Nothing is made per frame. No save field. For tests: M.trace(). Test: tests/opening-music.cjs. */
HH.opening16 = (() => {
  'use strict';
  const { min, max, sin, PI } = Math, T = HH.titleShore16, W = HH.walkHome16, DIR = 'audio/music/opening/', REST = 40, CROSS = 4;
  /* how loud: the second file is 2.6 dB softer than the first (measured, EBU R128: -23.9 and -26.5 LUFS) */
  const A = { src: DIR + 'on-the-rock.mp3', gain: .42, p: null, u: 0, to: 0, sec: 2, over: false }, B = { src: DIR + 'the-worn-path.mp3', gain: .57, p: null, u: 0, to: 0, sec: 2, over: false };
  const M = { on: true, err: null, log: [], a: A, b: B }; let last = 0, wait = 0, hushT = 0, went = false, done = false, turn = 0;
  const loud = () => S.music !== false && S.volume > 0 && S.musicLevel !== 0;
  const still = () => document.hidden || !!(HH.doorsWalk16 && HH.doorsWalk16.live && (paused || HH.story16 && HH.story16.open));
  function start(c, sec) { if (typeof MUSICPOOL16 === 'undefined') return; if (!c.p) c.p = MUSICPOOL16.take(c.src, false); c.over = false; c.to = 1; c.sec = sec; if (M.log.length < 40) M.log.push([c === A ? 'rock' : 'path', Math.round(performance.now())]); }
  function end(c) { if (c.p) MUSICPOOL16.give(c.p); c.p = null; c.u = c.to = 0; }
  function run(c, dt, halt) {
    if (!c.p) return; const a = c.p.a; if (halt) { if (!a.paused) a.pause(); return; }
    if (a.ended) { end(c); c.over = true; return; } if (a.error) { M.err = 'cannot play ' + c.src; end(c); c.over = true; return; }
    if (c.to > 0 || c.u > 0) MUSICPOOL16.play(c.p); c.u = c.to > c.u ? min(c.to, c.u + dt / c.sec) : max(c.to, c.u - dt / c.sec);
    const v = sin(c.u * PI / 2) * c.gain * (loud() ? 1 : 0); if (c.p.g) c.p.g.gain.value = v; else a.volume = min(1, v * S.volume); if (!c.u && !c.to) end(c);
  }
  /* no music from here on: it goes out in so many seconds */
  M.clear = sec => { done = true; for (const c of [A, B]) { c.to = 0; c.sec = max(.05, sec); } };
  function tick(now) {
    turn = 0; const dt = min(.25, max(0, (now - last) / 1000)); last = now;
    try {
      const walk = W && W.live, menu = T && T.live && !walk, halt = still();
      if (menu) {
        went = done = false; if (B.to) { B.to = 0; B.sec = 1; }
        if (!A.p && !A.to) { if (A.over) { A.over = false; wait = REST; } if (!halt && (wait -= dt) <= 0 && T.frames > 1 && loud()) start(A, 1.6); }
      } else if (walk && !went) {   /* she gets up: the one goes, the other comes. Somebody who presses The Story at once hears only the second */
        if (!A.p || A.p.a.currentTime < 1.5) { A.to = 0; A.sec = .8; } if (W.shot >= 1) { went = true; A.to = 0; A.sec = CROSS; if (loud()) start(B, A.p ? CROSS : 2); }
      } else if (!walk && !went || !walk && !(HH.doorsWalk16 && HH.doorsWalk16.live) && !(HH.islandNight && HH.islandNight.active)) { if (A.to) { A.to = 0; A.sec = 1.2; } if (B.to) { B.to = 0; B.sec = 1.2; } }   /* another game was chosen, or she left the walk */
      run(A, dt, halt); run(B, dt, halt); if ((A.p || B.p || menu || walk) && (hushT -= dt) <= 0) { hushT = 1; try { window.HearthSoundtrack?.hush(2.6); } catch (_) {} }
    } catch (e) { M.err = String(e && e.stack || e).slice(0, 300); }
    if (T && T.live || W && W.live || A.p || B.p) next();
  }
  function next() { if (!turn && M.on) turn = requestAnimationFrame(tick); }
  M.wake = () => { if (!turn) { last = performance.now(); next(); } };
  M.trace = () => ({ rock: +A.u.toFixed(2), path: +B.u.toFixed(2), rockAt: A.p ? +A.p.a.currentTime.toFixed(2) : null, pathAt: B.p ? +B.p.a.currentTime.toFixed(2) : null, went, done, wait: +wait.toFixed(1), err: M.err });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { run(A, 0, true); run(B, 0, true); } else M.wake(); });
  /* the title comes up long after this runs, and may come up again */
  setInterval(() => { if (!turn && T && T.live) M.wake(); }, 500);
  return M;
})();
/* ===================== [OPENING MUSIC 16] END ===================== */
