/* =====================================================================================================================
   055zzzzzr SAFE16 (HH.safeHouse16): her house is her safe house, and the pole lives on its spot in it.

   Jessie, 24 Dec 2026, deciding how Lisuna comes by the shepherd's pole and the bone knife:
     "She should have the bone and the pole from the beginning, or she has to pick it up from her house as she goes for
      Aulinai, she takes it everywhere for protection"
     "And she puts it back in the same spot when she's not using, she also sleeps in that house"
     "Make it her safe house basically lol"
     "What I want is for the scene where the friend waves to play out, you start the chase, but the camera will turn the
      players head in the direction of the Shepards pole, and a button that says pick up"

   So the pole is not handed to her. It leans in one place in her house, she takes it on her way out, and she puts it
   back when she is done. The first time, the game turns her head to it and offers the button, in the middle of Aulinai's
   wave and the chase that follows (055zzzb), because that is where she would be reaching for it anyway.

   Why it is built this way and not as a gift (and this is the whole reason, not a flourish): handing her the kit means
   something has to answer "is the player Lisuna right now?", which is a question this codebase answers badly. KIT16's
   first version keyed off HH.lisunaDays.live(), which is set only once a scripted leg of her days has run and is never
   set back to null, so she would start empty-handed and Mateo would later be handed her bone knife. A spot in her own
   house needs no such test: the house is only there in her act, so the question answers itself. KIT16 now stands down
   and this file is the only way she is armed.

   The knife is different from the pole on purpose. It is a belt knife, so she keeps it on her once she has it; the pole
   is three metres of Canary pine and goes back against the wall. That is the realistic read of "she puts it back".

   Research: docs/SHEPHERDS-POLE.md (the lanza, its length, and the gap where no source puts it in the 1490s).
   Frame rules: no allocations per frame - the prompt rows are built once, the head turn runs on the tick with a
   plain ease, whose-act-this-is is cached (shore18.state() is a deep JSON copy), and the resting pole is placed only
   when it is actually on its spot and within 60 m. The spot is also marked with the game's own NAV69 guide marker.
   ===================================================================================================================== */
const SAFE16 = (() => {
  'use strict';

  /* hersAt/hersWas are the cache below; they are on ST so a test, or anyone debugging, can see and clear it. */
  const ST = { err: null, turning: 0, taught: 0, from: 0, d: 0, t: 0, hersAt: -1e9, hersWas: false };
  const NEAR = 2.4;                    /* how close she stands to reach the spot */
  const TURN = .7;                     /* seconds of the head turn */
  const SHOW = 60;                     /* metres: past this the spot is not worth pointing at */
  const TAKE = [[3, 'Pick up the pole']];      /* button 3 is Y, the same row shape as 011's own Interact prompt */
  const PUT = [[3, 'Leave the pole']];
  const err = (x, w) => { ST.err = w + ': ' + String(x && x.message || x); };

  /* The record lives here, in the module, and travels in the save through the two hooks at the foot of this file.
     It does NOT live on a `story` object: there is no such global. Every `story` in this codebase is a function-local
     (`const story = W.story || copy(shore()?.lisuna) || {}` in 055zzzzo, for one), so `story.safe16 = ...` threw a
     ReferenceError that the catch swallowed, and every write went to a throwaway object that was read back empty.
     The controller run is what found it: the spot never stuck, so the prompt never appeared and KIT16's fallback
     armed her instead. POLE16, DOSE16 and KIT16 had the same bug and are fixed the same way. */
  const REC = { x: null, y: null, z: null, yaw: 0, pole: 1, knife: 0, taught: 0 };
  function rec() { return REC; }

  /* Her act is the one running. The house only exists there, so this is a sanity check, not the gate KIT16 needed.

     Cached, and this matters: HH.shore18.state() is `JSON.parse(JSON.stringify(R))` (052, line 778), a deep copy of the
     whole shore record. This is asked from the tick and from the prompt, both every frame, so calling it straight was
     an allocation per frame of something large - the exact thing CLAUDE.md section 5 forbids. The cheap signal
     (whoWakes16.awake) is read every time; the copy is taken at most once a second, which is far finer than the rate at
     which whose-act-this-is can change. */
  function hers() {
    try {
      if (HH.whoWakes16 && HH.whoWakes16.awake) return true;
      const t = performance.now() / 1000;   /* seconds of the player, not of the island: its day runs so much faster that the copy was taken in every picture after all (28 Dec 2026) */
      if (t - ST.hersAt < 1 && t >= ST.hersAt) return ST.hersWas;
      ST.hersAt = t;
      const s = HH.shore18 && HH.shore18.view && HH.shore18.view();
      ST.hersWas = !!(s && s.lisuna && s.lisuna.leg);
      return ST.hersWas;
    } catch (_) { return false; }
  }

  /* The spot is set once, where she wakes: she sleeps in this house, so that is the wall the pole leans against. */
  function anchor() {
    const R = rec();
    if (R.x !== null) return R;
    R.x = P.x; R.y = P.y; R.z = P.z; R.yaw = P.yaw || 0;   /* the wall she woke against */
    return R;
  }

  function spotted() { const R = rec(); return R.x !== null; }
  function dist2() {
    const R = rec(); if (R.x === null) return 1e9;
    const dx = P.x - R.x, dz = P.z - R.z;
    return dx * dx + dz * dz;
  }
  const near = () => dist2() < NEAR * NEAR;
  const carrying = () => { try { return (inv.pole16 | 0) > 0; } catch (_) { return false; } };

  /* ---------- taking it, and putting it back ---------- */

  function take() {
    try {
      const R = rec();
      if (!R.pole) return false;
      /* giveItem returns nothing at all (000, line 866), so the only honest check is that the count went up. */
      const was = inv.pole16 | 0;
      giveItem('pole16', 1);
      if ((inv.pole16 | 0) <= was) return false;
      R.pole = 0;
      if (!R.knife) { try { if (HH.bone16 && HH.bone16.give) HH.bone16.give(); R.knife = 1; } catch (_) {} }
      try { if (typeof refreshHotbar === 'function') refreshHotbar(); } catch (_) {}
      try { if (NAV69 && NAV69.target && NAV69.target.safe16) NAV69.target = null; } catch (_) {}
      try { if (typeof caption === 'function') caption('She takes it off the wall the way she always does.'); } catch (_) {}
      return true;
    } catch (x) { err(x, 'take'); return false; }
  }

  function put() {
    try {
      const R = rec();
      if (!carrying()) return false;
      takeItem('pole16', 1);
      R.pole = 1;
      try { if (typeof refreshHotbar === 'function') refreshHotbar(); } catch (_) {}
      return true;
    } catch (x) { err(x, 'put'); return false; }
  }

  /* ---------- the head turn, and the button ---------- */

  /* Turn her to the pole over TURN seconds, shortest way round. Jessie asked for the camera to turn the player's head,
     not to take the camera off her, so this eases P.yaw and gives control straight back. */
  function look() {
    try {
      if (!spotted()) return false;
      /* Work the turn out once, here, and play it to the end: easing towards a live target each frame never arrives
         inside the time allowed and leaves her looking past the pole. */
      const R = rec(), want = Math.atan2(R.x - P.x, R.z - P.z);
      let d = want - P.yaw;
      while (d > Math.PI) d -= Math.PI * 2;
      while (d < -Math.PI) d += Math.PI * 2;
      ST.from = P.yaw; ST.d = d; ST.t = 0; ST.turning = TURN;
      try { if (typeof NAV69 === 'object' && NAV69) { const R = rec(); NAV69.target = { x: R.x, y: R.y, z: R.z, safe16: 1 }; } } catch (_) {}
      return true;
    } catch (x) { err(x, 'look'); return false; }
  }

  function turnTick(dt) {
    if (ST.turning <= 0) return;
    ST.t += (dt || 0);
    const u = Math.min(1, ST.t / TURN), e = u * u * (3 - 2 * u);     /* eased in and out, so it reads as a head, not a snap */
    P.yaw = ST.from + ST.d * e;
    if (u >= 1) ST.turning = 0;
  }

  /* The first time, in the middle of Aulinai's wave: turn her head and leave the button up. Once only. Called from
     the tick when the chase begins; see the hook below for how that beat is spotted. */
  function teach() {
    try {
      const R = rec();
      if (R.taught || !R.pole || !hers()) return false;
      R.taught = 1; ST.taught = 1;
      return look();
    } catch (x) { err(x, 'teach'); return false; }
  }

  /* ---------- hooks ---------- */

  try {
    HH.on('tick:filter', function (r, dt) {
      try {
        if (!running || paused || inMenu) return r;
        if (hers() && !spotted()) anchor();
        /* Aulinai waves, the chase starts, and 055zzzb puts 'pursuit16' on the body at the same moment it hands
           control back (its chase() does classList.add('pursuit16') then controls(true)). That is the beat Jessie
           asked for, so it is watched for here rather than edited into her scene: nothing in 055zzzb changes. */
        if (!rec().taught) {
          let on = false;
          try { on = !!(document.body && document.body.classList.contains('pursuit16')); } catch (_) {}
          if (on) teach();
        }
        turnTick(dt);
      } catch (x) { err(x, 'tick'); }
      return r;
    }, { id: 'lead/safe16:tick', owner: 'lead', order: 99511 });

    /* The button, through 011's own prompt, so it reads and is reached exactly like every other Interact. */
    if (typeof promptContext70 === 'function') {
      const old = promptContext70;
      promptContext70 = function () {
        const base = old.apply(this, arguments);
        try {
          if (base && base.fight) return base;
          if (!spotted() || !near() || !hers()) return base;
          const R = rec();
          if (R.pole) return { who: null, rows: TAKE, plain: true, safe16: 'take' };
          if (carrying()) return { who: null, rows: PUT, plain: true, safe16: 'put' };
        } catch (x) { err(x, 'prompt'); }
        return base;
      };
    }
    if (typeof promptRun70 === 'function') {
      const oldRun = promptRun70;
      promptRun70 = function (kind) {
        try {
          const c = promptContext70();
          if (c && c.safe16 && (kind === 3 || kind === '3' || kind === 'interact')) return c.safe16 === 'take' ? take() : put();
        } catch (x) { err(x, 'run'); }
        return oldRun.apply(this, arguments);
      };
    }

    HH.on('extSave:filter', function (d) {
      try { const R = rec(); d.safe16 = { x: R.x, y: R.y, z: R.z, yaw: R.yaw || 0, pole: R.pole | 0, knife: R.knife | 0, taught: R.taught | 0 }; } catch (_) {}
      return d;
    }, { id: 'lead/safe16:save', owner: 'lead', order: 99512 });

    HH.on('extLoad:after', function (d) {
      try {
        const R = rec(), s = d && d.safe16;
        if (!s) return;                                  /* an old save: the pole is still on its spot */
        R.x = typeof s.x === 'number' ? s.x : null; R.y = typeof s.y === 'number' ? s.y : null; R.z = typeof s.z === 'number' ? s.z : null;
        R.yaw = typeof s.yaw === 'number' ? s.yaw : 0;
        R.pole = s.pole | 0; R.knife = s.knife | 0; R.taught = s.taught | 0;
      } catch (_) {}
    }, { id: 'lead/safe16:load', owner: 'lead', order: 99513 });

    HH.on('startGame:before', function () {
      try { const R = rec(); R.x = R.y = R.z = null; R.yaw = 0; R.pole = 1; R.knife = 0; R.taught = 0; } catch (_) {}
    }, { id: 'lead/safe16:reset', owner: 'lead', order: 99514 });
  } catch (x) { err(x, 'hooks'); }

  /* ---------- the pole itself, leaning where she left it ----------
     Built the way the common (055zzzzz8) builds its things: a mesh registered once in C117_BUILD, placed with c117TRS. Three point
     one metres of Canary pine, thicker at the butt, two bindings and the bone point, leaning back against the wall.
     Frame rules: the mesh is built once, the matrix is made only when the pole is actually on its spot and she is
     near enough to see it, and nothing is allocated when it is in her hands. */
  const PINE = [.46, .33, .18], BIND = [.74, .64, .45], BONE = [.86, .83, .72];
  const LEAN = .19;                    /* radians off vertical: a pole stood against a wall, not planted */
  try {
    if (typeof C117_BUILD === 'object' && C117_BUILD) {
      C117_BUILD.pole16rest = d => {
        mbCyl(d, [0, 0, 0], [0, 3.02, 0], .021, .016, 7, PINE, true);      /* the shaft, tapering to the point */
        mbCyl(d, [0, 0, 0], [0, .1, 0], .024, .024, 7, PINE, true);        /* the butt */
        mbCyl(d, [0, .78, 0], [0, .83, 0], .023, .023, 7, BIND, true);     /* the two bindings */
        mbCyl(d, [0, 2.1, 0], [0, 2.15, 0], .02, .02, 7, BIND, true);
        mbCyl(d, [0, 3.02, 0], [0, 3.24, 0], .016, .004, 7, BONE, true);   /* the bone point: no iron on this island */
      };
    }
  } catch (x) { err(x, 'mesh'); }

  function draw() {
    try {
      const R = rec();
      if (!R.pole || R.x === null) return;                     /* in her hands, or no spot yet */
      const dx = P.x - R.x, dz = P.z - R.z;
      if (dx * dx + dz * dz > SHOW * SHOW) return;             /* culled: not worth placing past 60 m */
      c117Put('pole16rest', c117TRS(R.x, R.y, R.z, R.yaw || 0, LEAN, 0, 1));
    } catch (x) { err(x, 'draw'); }
  }

  try {
    if (typeof scatterDraw82 === 'function') {
      const oldDraw = scatterDraw82;
      scatterDraw82 = function () { const r = oldDraw.apply(this, arguments); if (!IN.on) draw(); return r; };
    }
  } catch (x) { err(x, 'drawhook'); }

  return { ST, rec, hers, anchor, near, carrying, take, put, look, teach, turnTick, spotted, draw, state: () => Object.assign({}, ST, rec()) };
})();
window.SAFE16 = SAFE16;
HH.safeHouse16 = SAFE16;
