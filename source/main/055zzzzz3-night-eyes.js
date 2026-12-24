/* =====================================================================================================================
   055zzzzz3 · Her eyes at night (NIGHTEYES16). claudeA, 23 Dec 2026. docs/NIGHT-EYES.md.

   What it does: makes Lisuna's first person in her night feel like a film without taking the pad away from the player.
   - Breath in the view. Afraid, she breathes fast and shallow, and the view rises and falls with it: faster and
     shallower the higher the dread of the moment (NIGHT16.dread). After a hard run 055zzzzr's blown breath takes over.
   - The crawl in the view. As each hand lands (the crawl rig, 055zzzzz2), her weight comes down onto it and she pulls
     herself up to it: the view dips, surges forward and leans toward that hand, a little at a creep, more at a scramble.
   - Held breath. While she lies still for the lantern (the crawl's 'held'), her breath stops and the view goes still,
     except for her pulse: a throb with each heartbeat the crawl plays. When the light moves off, one long breath out
     sinks the view and shakes it.
   - Glances. A sound or a light pulls her eyes toward it for a moment (the man calling out, the lantern's light
     reaching her, the keel on the sand, the chains, a twig breaking in the dark), then lets them go back to where the
     player looks. Her body and the way the stick moves her don't turn with it. The right stick takes the view back at
     once.
   - The view narrows. The view closes in a little as the dread rises (up to 11%), with the dark edge 055zzzzz1 already
     draws. The crawl narrows its own lens; the two never add up past the narrower of them.
   - Something in the woods. On the walk through the woods and the run home, now and then a twig breaks somewhere off to
     her side in the dark (never twice within 45 s), the music ducks a moment while she stops breathing to listen, and
     her eyes go to it.
   - No cuts. The crawl's last two scenes now move from where her eyes were (055zzzzz: sitting up against the trunk; a
     hand in her hair dragging her head up) instead of cutting.

   Why: Jessie, 23 Dec 2026, asked "Is there any way to make it feel cinematic in first person?" and said "Yes. All of
   it." to: a camera bob and breathing that follow her crawl, a narrow view with a soft edge, short head turns pulling her
   gaze toward something in the woods, and holding back on cuts while the music and sound build the dread. Then: "research,
   build, and play at the same time, testing with controller".

   Research: docs/NIGHT-EYES.md.
   - [S] Lécuyer et al. 2006; Terziman et al. 2013 (IEEE TVCG 19(4)): camera motions that follow the body's gait make
     moving feel real, and can follow its state (walking, running, sprinting) and its body.
   - [S] Fernandes & Feiner 2016 (IEEE 3DUI): a soft-edged narrowing of the view while moving cut discomfort, and most
     players did not notice it.
   - [S] Artwohl 2002 (FBI LEB): of 157 officers in shootings, 84% heard sounds diminished. A 2009 study: tunnel vision in
     51% of cases.
   - [S] Masaoka & Homma 1997, cited by Kato et al. 2017 (PMC5984965): anxiety raises the breathing rate and shortens the
     breath out.
   - [S] Freezing is attentive immobility with a slowing heart (Roelofs et al. 2010).
   - Games: Half-Life 2 never takes the camera or control away (BFI, GamesRadar); Alien: Isolation has you hold your
     breath as it comes close; Amnesia lets you hear breath and heart as fear rises.
   - [G] Every amplitude, rate and timing below.

   Hooks
   - Wraps HH.firstBody16.apply, which 055zzzb's eyes() calls last, each frame her first-person lens is built.
   - Wraps camFovY (the view narrows) and NIGHT16.beat (her pulse).
   - Reads HH.landingCrawl16.state and CRAWLRIG16.plants/steps, and NIGHT16.current/dread.
   - api: glance(x, y, z, o), twig(), trace(), reset().

   Save: nothing.

   Frame rules
   - A few dozen multiplies a frame while her eyes are the view, on fixed objects; nothing is allocated per frame.
   - One sound buffer is decoded once; one source is made per twig (about once a minute).
   - Reduce Motion (S.reduce) turns off the view's motion, the glances and the narrowing. The sounds stay.
   ===================================================================================================================== */
HH.nightEyes16 = (() => {
  const M = { on: true, frames: 0, strokes: 0, glances: 0, skipped: 0, twigs: 0, exhales: 0, pulses: 0, fovK: 1, breathAmp: 0,
    breathRate: 0, maxBreath: 0, maxStroke: 0, held: false, glance: { why: '', peak: 0, toward: 0, gave: false, done: 0 },
    twigAt: -1, err: null };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const night = () => typeof NIGHT16 !== 'undefined' ? NIGHT16 : null;
  // [G] Breath: 15 a minute calm, up to 34 at the height of the dread; 6 mm of rise, shallower when afraid.
  const RATE0 = .25, RATE_D = .32, AMP = .006, AMP_D = .35;
  // [G] A stroke: 0.5 s; the weight onto the hand (14 mm down), the pull (25 mm forward), the lean (12 mm, 0.012 rad).
  const STROKE = .5, DIP = .014, PULL = .025, LEAN = .012, NOD = .02;
  // [G] The pulse while she holds still: 2.5 mm, over 0.18 s. The breath out when the light goes: 12 mm, 1.4 s.
  const PULSE = .0025, EXHALE = .012, EXHALE_T = 1.4;
  // [G] A glance: in over 0.35 s, held, out over 0.7 s; never more than 0.55 rad (about 30°) off where the player looks.
  const G = { x: 0, y: 0, z: 0, t: -1, delay: 0, dur: 1, max: .55, why: '', give: 0, peak: 0, toward: 0, at: 0 };
  // [G] The view closes in by up to 11% between dread 0.25 and 0.9.
  const NARROW = .11, D0 = .25, D1 = .9;
  let last = 0, live = 0, phase = 0, amp = 0, strokeT = 9, strokeSide = 0, strokeK = 0, plants = -1, sL = 0, sR = 0;
  let pulseT = 9, exhaleT = 9, crawlPh = '', listen = 0, fovK = 1, bedWas = '', twigAt = -1, buf = null, loading = false;

  function load() {
    if (loading || buf) return;
    loading = true;
    try { audioInit(); } catch (_) {}
    if (typeof AC === 'undefined' || !AC || typeof fetch !== 'function') { loading = false; return; }
    fetch('audio/sfx/wood-break.mp3').then(r => { if (!r.ok) throw Error(String(r.status)); return r.arrayBuffer(); })
      .then(b => AC.decodeAudioData(b)).then(b => { buf = b; }).catch(e => { M.err = 'twig ' + (e && e.message); loading = false; });
  }

  // A sound or a light pulls her eyes toward (x, y, z) for a moment. o: { why, hold (s), max (rad), delay (s) }.
  function glance(x, y, z, o) {
    if (!M.on) return false;
    if (typeof S !== 'undefined' && S.reduce) { M.skipped++; return false; }
    G.x = x; G.y = y; G.z = z; G.t = 0; G.delay = o?.delay || 0; G.dur = o?.hold ?? 1; G.max = o?.max ?? .55; G.why = o?.why || '';
    G.give = 0; G.peak = 0; G.toward = 0; G.at = performance.now();
    M.glances++; M.glance.why = G.why; M.glance.peak = 0; M.glance.toward = 0; M.glance.gave = false;
    return true;
  }
  function weight() {
    const t = G.t - G.delay;
    if (t < 0) return 0;
    if (t < .35) return ease(t / .35);
    if (t < .35 + G.dur) return 1;
    return 1 - ease((t - .35 - G.dur) / .7);
  }
  // The right stick moving: the player is looking. A glance gives way to it at once.
  function looking() {
    try {
      const g = typeof padGet === 'function' ? padGet() : null, a = g && g.axes;
      return !!a && (Math.abs(a[2] || 0) > .2 || Math.abs(a[3] || 0) > .2);
    } catch (_) { return false; }
  }

  // Something in the woods: a twig breaks off to her side in the dark, and she stops breathing to listen.
  function twig() {
    if (typeof P === 'undefined') return false;
    const side = Math.random() < .5 ? -1 : 1, a = P.yaw + side * (1.1 + .8 * Math.random()), r = 9 + 5 * Math.random();
    const x = P.x - Math.sin(a) * r, z = P.z - Math.cos(a) * r, y = (typeof c117Gy === 'function' ? c117Gy(x, z) : P.y) + .25;
    M.twigs++; listen = 1.8;
    night()?.dip(.55, 1.3);
    if (buf && typeof AC !== 'undefined' && AC && AC.state === 'running' && S.volume && typeof master !== 'undefined' && master) {
      try {
        const s = AC.createBufferSource(), g = AC.createGain();
        s.buffer = buf; s.playbackRate.value = .88 + .24 * Math.random();
        g.gain.value = .75 / (1 + r / 9);
        s.connect(g);
        const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1;
        if (AC.createStereoPanner) {
          const p = AC.createStereoPanner(); p.pan.value = clamp((dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d * .9, -1, 1);
          g.connect(p); p.connect(master);
        } else g.connect(master);
        s.start();
      } catch (_) {}
    }
    glance(x, y, z, { why: 'twig', hold: .9, max: .5, delay: .28 });
    return true;
  }
  function woods(dt, N) {
    const bed = N ? N.current : '';
    const crawl = HH.landingCrawl16?.state?.phase;
    const open = (bed === 'woods' || bed === 'run') && !(crawl === 'crawl' || crawl === 'held' || crawl === 'tide' || crawl === 'drop');
    if (bed !== bedWas) { bedWas = bed; twigAt = open ? 18 + 14 * Math.random() : -1; }
    if (!open || twigAt < 0) { M.twigAt = -1; return; }
    if (N.dread < .2 || document.hidden) return;
    twigAt -= dt; M.twigAt = +twigAt.toFixed(1);
    if (twigAt <= 0) { twigAt = 45 + 30 * Math.random(); twig(); }
  }

  // Last in 055zzzb's eyes(), after 055zzzzr's body: the night's camera on her lens. x is to her right, z ahead of her.
  function eyes(lens, a) {
    if (!M.on || !lens || a?.who !== 'Lisuna' || !HH.islandNight?.active) return;
    const now = performance.now(), dt = last ? Math.min(.1, (now - last) / 1000) : 0;
    last = live = now; M.frames++;
    if (!buf) load();
    const N = night(), d = N ? clamp(N.dread, 0, 1) : 0, st = HH.landingCrawl16?.state, ph = st?.phase || '';
    woods(dt, N);
    // The crawl's beats: a hand landing; her breath held while called; let go when the light moves off.
    if (ph === 'held' && crawlPh !== 'held') M.held = true;
    if (crawlPh === 'held' && ph === 'crawl') { exhaleT = 0; M.exhales++; M.held = false; }
    if (ph !== 'held') M.held = false;
    crawlPh = ph;
    if (typeof CRAWLRIG16 !== 'undefined' && CRAWLRIG16.live && CRAWLRIG16.live()) {
      const p = CRAWLRIG16.plants, s = CRAWLRIG16.steps;
      if (plants >= 0 && p !== plants) {
        strokeT = 0; M.strokes++;
        strokeSide = s && s[0] !== sL ? -1 : s && s[1] !== sR ? 1 : -strokeSide || 1;
        strokeK = clamp((st?.speed || 0) / Math.max(.2, st?.vmax || .35), .35, 1);
      }
      plants = p; if (s) { sL = s[0]; sR = s[1]; }
    } else plants = -1;
    strokeT += dt; pulseT += dt; exhaleT += dt; listen = Math.max(0, listen - dt);
    // Breath: fast and shallow with the dread; held still while called or listening; 055zzzzr's blown breath wins.
    const blown = clamp((HH.firstBody16?.M?.exert || 0) * 2.5, 0, 1);
    const rate = RATE0 + RATE_D * d, want = M.held || listen > 0 ? 0 : AMP * (1 - AMP_D * d) * (1 - blown);
    amp += (want - amp) * Math.min(1, dt / (want < amp ? .25 : .9));
    phase = (phase + 2 * Math.PI * rate * dt) % (2 * Math.PI * 64);
    M.breathAmp = amp; M.breathRate = rate;
    // The narrowing, eased; never past the narrower of it and a stage's own lens.
    const stageLens = typeof C117 !== 'undefined' && C117.stage && C117.stage.lens16 || 1;
    const k = typeof S !== 'undefined' && S.reduce ? 1 : Math.min(1, (1 - NARROW * clamp((d - D0) / (D1 - D0), 0, 1)) / stageLens);
    fovK = typeof S !== 'undefined' && S.reduce ? 1 : fovK + (k - fovK) * Math.min(1, dt / 1.2);
    M.fovK = fovK;
    if (typeof S !== 'undefined' && S.reduce) { G.t = -1; return; }
    // The motion: breath, the stroke, the pulse, the breath let go.
    let y = amp * Math.sin(phase), f = 0, x = 0, yaw = 0, pitch = -.5 * amp * Math.sin(phase);
    if (strokeT < STROKE) {
      const u = strokeT / STROKE, s = Math.sin(Math.PI * u) * strokeK;
      y -= DIP * s * (1 - .3 * u); f += PULL * s; x += strokeSide * LEAN * s; yaw -= strokeSide * LEAN * s; pitch -= NOD * s;
      if (s > M.maxStroke) M.maxStroke = s;
    }
    if (M.held && pulseT < .18) { const s = Math.sin(Math.PI * pulseT / .18); y -= PULSE * s; pitch -= PULSE * .5 * s; }
    if (exhaleT < EXHALE_T) {
      const t = exhaleT, sink = ease(t / .5) * (1 - ease((t - .5) / (EXHALE_T - .5)));
      y -= EXHALE * sink; y += .0015 * Math.sin(2 * Math.PI * 6 * t) * (1 - t / EXHALE_T); pitch -= .01 * sink;
    }
    if (Math.abs(y) > M.maxBreath && strokeT >= STROKE && exhaleT >= EXHALE_T) M.maxBreath = Math.abs(y);
    const c = Math.cos(lens.yaw), sn = Math.sin(lens.yaw);
    lens.x += c * x - sn * f; lens.z += -sn * x - c * f; lens.y += y;
    lens.yaw += yaw; lens.pitch += pitch;
    // The glance: toward the sound, never past G.max, given up as soon as the player looks.
    // A glance asked for while her eyes were not the view (a scene's own shot) is dropped, not played late.
    if (G.t === 0 && now - G.at > 600) G.t = -1;
    if (G.t >= 0) {
      G.t += dt;
      if (looking()) { G.give = Math.min(1, G.give + dt * 5); M.glance.gave = true; }
      const w = weight() * (1 - G.give);
      if (G.t > G.delay + .35 + G.dur + .7 || G.give >= 1) { G.t = -1; M.glance.done++; }
      else if (w > 0) {
        const ty = c117Yaw(G.x - lens.x, G.z - lens.z), dy = clamp(wrap(ty - lens.yaw), -G.max, G.max);
        const tp = Math.atan2(G.y - lens.y, Math.hypot(G.x - lens.x, G.z - lens.z)), dp = clamp(tp - lens.pitch, -.25, .25) * .7;
        lens.yaw += w * dy; lens.pitch += w * dp;
        if (Math.abs(w * dy) > G.peak) { G.peak = Math.abs(w * dy); M.glance.peak = +G.peak.toFixed(3); M.glance.toward = Math.sign(dy); }
      }
    }
  }
  // Her pulse, felt while she holds still: each heartbeat the crawl plays.
  if (typeof NIGHT16 !== 'undefined' && NIGHT16.beat) {
    const oldBeat = NIGHT16.beat;
    NIGHT16.beat = function (k) { if (M.held) { pulseT = 0; M.pulses++; } return oldBeat.apply(this, arguments); };
  }
  if (HH.firstBody16 && HH.firstBody16.apply) {
    const oldApply = HH.firstBody16.apply;
    HH.firstBody16.apply = function (lens, a) {
      const r = oldApply.apply(this, arguments);
      try { eyes(lens, a); } catch (e) { M.err = e.message; }
      return r;
    };
  } else M.err = 'no 055zzzzr apply';
  // The view narrows only on frames her eyes are the view (a held shot or a two-shot keeps its own lens).
  { const oldFov = camFovY;
    camFovY = function () {
      const f = oldFov.apply(this, arguments);
      return M.on && HH.islandNight?.active && performance.now() - live < 250 ? f * fovK : f;
    };
  }
  function trace() {
    return { on: M.on, frames: M.frames, strokes: M.strokes, maxStroke: +M.maxStroke.toFixed(3), glances: M.glances, skipped: M.skipped,
      glance: { ...M.glance, active: G.t >= 0, why: G.why, w: G.t >= 0 ? +(weight() * (1 - G.give)).toFixed(3) : 0 },
      twigs: M.twigs, twigAt: M.twigAt, exhales: M.exhales, pulses: M.pulses, held: M.held, fovK: +M.fovK.toFixed(3),
      breath: { amp: +(M.breathAmp * 1000).toFixed(2), rate: +M.breathRate.toFixed(3), max: +(M.maxBreath * 1000).toFixed(2) },
      sound: buf ? 'ok' : loading ? 'loading' : 'none', err: M.err };
  }
  function reset() { M.strokes = M.glances = M.skipped = M.twigs = M.exhales = M.pulses = 0; M.maxBreath = M.maxStroke = 0; M.glance.done = 0; }
  return { M, glance, twig, trace, reset };
})();
