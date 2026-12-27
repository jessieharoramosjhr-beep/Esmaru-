/* ---------- 055zzzzz3b NIGHTLOOK16: the night's look builds with her fear (grade, fog, the heartbeat at the edges) ----------
   What: through Lisuna's night (22-23 Dec) the picture is frightened with her. As the dread rises the colour drains and
   turns cold, the world sinks darker, the fog comes in closer and the dark edges NIGHT16 draws pulse with her heartbeat.
   Each part of the night frightens in its own way:
     - the woods (after Aulinai): a green-black murk that closes in to the next trunks; her heart climbs as the chase runs;
     - the ravine (she sees her friend): a pale, colourless mist; everything goes still; a slow, heavy heart;
     - the landing: at the tide line the sea and the foot of the sky go black; when the boat shows, the dark drops in and
       her heart jumps; the men's lamps are the only warm colour left;
     - the crawl: the nearer the light comes, the darker and greyer the world past it and the closer the fog (a lamp
       blinds eyes used to the dark); the crawl's own heartbeats pulse the edges;
     - caught: the dark shuts in round the lantern; her heart races;
     - the chase (she was seen and ran, swam or climbed, the men after her): enough sight to run by, the heart at its top;
     - the run home: a cold blue-black that slowly lets go, her heart slowing the further she gets from the beach.
   It lets go when she is safe (the trees, the way home, the house), slower than it came: eyes take minutes to get used
   to the dark again, and a light undoes it at once.
   Why: Jessie, 22-23 Dec: "That scene should feel scary for the player"; "She's literally seeing her missing friends…
   scary as hell"; "All of it should feel scary but in its own way"; "The suspense should build up…". And (v1.12.5) the
   world never goes black and white: colour stays, so the drain stops well short of grey and warm light keeps its own.
   Research: docs/NIGHT-LOOK.md. [S] in the dark the eye hands over from cones to rods, which see no colour (Purkinje);
   painters and film make night darker, less saturated and bluer (Thompson, Shirley & Ferwerda 2002; Jensen et al.
   2000; day-for-night); fear narrows attention (Easterbrook 1959) and favours coarse over fine vision (Bocanegra &
   Zeelenberg 2009); a fear signal is felt most at the heartbeat itself, at systole (Garfinkel et al. 2014); fear is
   enjoyed most when arousal rises and falls rather than staying flat (Andersen et al. 2020); cold air pools and mists in
   hollows on clear, calm nights (NWS); dark adaptation takes many minutes (Webvision); flashes stay under three a second
   (WCAG 2.3.1). Games: Silent Hill's fog, Alien: Isolation's motivated light, Amnesia's sanity that drains in the dark and
   comes back in the light. [G] every number here.
   Hooks: setFogU (outermost: brings near and far in before the others run; after them sets each program's uSat and
   uLk), skyState (outermost: the horizon, which is also the fog's colour and the clear colour; the sky's top; the
   moonlight's colour and level), NIGHT16.beat (Reduce Motion keeps the edges steady; the boat's reveal), SCORE16.mix
   (the tick, after NIGHT16's own), SCORE16.close (reset). It reads NIGHT16 (bed, owner, dread), HH.landingCrawl16.state
   (phase) and HH.nightEyes16.M.twigs (a startle). It never changes NIGHT16's dread, LOOK831 or a setting. The narrowing
   of the view is NIGHTEYES16's: this module leaves the lens alone.
   Save: nothing.
   Frame rules: numbers and fixed typed arrays only, nothing allocated per frame; no new pass, overlay or CSS filter:
   only the world shaders' own uniforms, the fog and the sky and light values; idle unless Lisuna's night is on; under
   Reduce Motion no pulse at all (the edges hold steady); at most one pulse a heartbeat and 150 beats a minute (2.5 Hz).
*/
const NIGHTLOOK16 = (() => {
  // Each part's look at the start (lo) and at the height (hi) of its fear, as
  //   [drain, cold, dark, near m, far m, fog r, fog g, fog b, heart bpm, kick]
  // drain: the share of colour taken (uSat); cold: the moonlight's blue turned to steel (uLk.y); dark: how far the world
  // sinks (uLk.w); near, far: where the fog starts and where it has everything (never further out than the game's own);
  // the fog's colour (also the horizon and the clear colour); her heart, and how hard a beat shows at the edges.
  // own:false, the crawl beats her heart itself (its heart sound, NIGHT16.beat); this module only keeps count of the rate.
  const PART = {
    woods:  { lo: [.22, .26, .08, 6.5, 36, .046, .056, .057,  96, .45], hi: [.50, .62, .30, 2.8, 24, .031, .039, .039, 146, .95], in: 1.2 },
    ravine: { lo: [.46, .50, .04, 4.4, 33, .098, .105, .116,  70, .55], hi: [.56, .60, .06, 3.4, 28, .114, .121, .132,  60, .62], in: 2.5 },
    tide:   { lo: [.20, .30, .05, 8.0, 46, .030, .036, .052,  84, .40], hi: [.40, .50, .16, 6.5, 44, .020, .025, .038, 104, .60], in: 2 },
    boat:   { lo: [.42, .50, .18, 5.6, 46, .018, .022, .033, 112, .70], hi: [.50, .58, .25, 5.0, 46, .016, .020, .030, 138, .95], in: .7 },
    // The crawl's height stops well short of black (27 Dec, on the pad, next to the same moment without this look): at
    // .62 drain / .50 dark / 2.6 m fog nothing showed past her hand and her own skin went grey. She has to read the sand
    // to reach the trees, and colour stays (v1.12.5).
    crawl:  { lo: [.30, .40, .10, 6.0, 40, .022, .027, .036,  76,   0], hi: [.45, .60, .24, 4.0, 30, .016, .020, .028, 116,   0], in: .8, own: false },
    // chase (24 Dec, 055zzzzz: she was seen and ran, swam or climbed with Gil and Samuel after her): she has to see the
    // ground to run it, so the fog stays further out than caught; the heart races and the edges kick hardest.
    chase:  { lo: [.38, .46, .14, 5.0, 34, .020, .024, .034, 132, .85], hi: [.46, .56, .22, 4.0, 30, .016, .019, .027, 150, 1.0], in: .5 },
    caught: { lo: [.40, .50, .26, 3.4, 27, .020, .020, .022, 124, .80], hi: [.44, .55, .30, 3.0, 25, .018, .018, .020, 150, 1.0], in: .5 },
    safe:   { lo: [.18, .28, .08, 7.0, 40, .030, .037, .048,  84, .40], hi: [.40, .50, .20, 4.5, 32, .022, .027, .036, 126, .75], in: 1 },
    run:    { lo: [.15, .22, .06, 7.5, 42, .040, .049, .074,  98, .45], hi: [.42, .52, .20, 4.5, 30, .026, .032, .050, 140, .85], in: 1 }
  };
  const BETTER = 3.5, P_IN = .9, P_OUT = 4.5, FOG_T = 1.6, MAX_BPM = 150;
  const L = { on: true, part: '', u: 0, p: 0, t: 0, ph: 0, beats: 0, kicks: 0, steady: 0, startles: 0, boat: false, ticks: 0,
    writes: 0, until: 0, force: null, err: '' };
  // V: the look as shown (eased), T: where it is going; OUT: what the terrain was last given (near, far, uSat, uLk x y z w);
  // SKY: the horizon and the moonlight level last given (r, g, b, lvl).
  const V = new Float32Array(10), T = new Float32Array(10), OUT = new Float32Array(7), SKY = new Float32Array(4);
  let last = 0, twigs = -1, bump = 0;
  const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const night = () => typeof NIGHT16 !== 'undefined' && NIGHT16.on ? NIGHT16 : null;
  const crawlSt = () => HH.landingCrawl16 && HH.landingCrawl16.state || null;

  // Which part of the night this is, and how far into its fear (L.u, 0 to 1).
  function partNow(N) {
    const f = window.__HH_TEST && L.force;
    if (f) { L.u = clamp01(f.u ?? 1); return f.part || ''; }
    const d = N.dread || 0;
    if (N.owner === 'crawl16') {
      const c = crawlSt(), ph = c ? c.phase : '';
      if (ph === 'tide') {
        if (c.t < .5 && !c.offered) L.boat = false;
        if (L.boat || c.offered) { L.u = 1 - .6 * clamp01(L.t / 8); return 'boat'; }
        L.u = clamp01((d - .3) / .25); return 'tide';
      }
      if (ph === 'drop') { L.u = 1 - .6 * clamp01(L.t / 8); return 'boat'; }
      if (ph === 'crawl' || ph === 'held') { L.u = clamp01((d - .3) / .6); return 'crawl'; }
      if (ph === 'caught') { L.u = 1 - .6 * clamp01(L.t / 6); return 'caught'; }
      if (ph === 'chase') { L.u = clamp01(.4 + L.t / 12); return 'chase'; }
      if (ph === 'done' || !ph) return '';
      L.u = 1 - clamp01(L.t / 3.4); return 'safe';
    }
    if (N.owner) return '';
    if (N.current === 'woods') { L.u = clamp01((d - .3) / .18); return 'woods'; }
    if (N.current === 'ravine') { L.u = clamp01(L.t / 10); return 'ravine'; }
    if (N.current === 'run') { L.u = 1 - clamp01(L.t / 75); return 'run'; }
    return '';
  }

  // Each frame of the night (055zzz6 calls SCORE16.mix every frame; NIGHT16 has already set its bed and dread).
  function tick() {
    const now = performance.now(), dt = Math.min(.25, Math.max(0, (now - last) / 1000)); last = now;
    const N = night();
    if (!L.on || !N || !HH.islandNight || !HH.islandNight.active) { L.part = ''; L.p = 0; L.until = 0; return; }
    L.ticks++; L.until = now + 700;
    const was = L.part, part = partNow(N);
    if (part !== was) { L.part = part; L.t = 0; partNow(N); } else L.t += dt;
    const P = PART[L.part];
    const pTo = P ? 1 : 0;
    L.p += (pTo - L.p) * Math.min(1, dt / (pTo > L.p ? P_IN : P_OUT));
    if (L.p < .002 && !P) { L.p = 0; return; }
    if (P) {
      const u = L.u, lo = P.lo, hi = P.hi;
      for (let i = 0; i < 10; i++) T[i] = lo[i] + (hi[i] - lo[i]) * u;
      if (L.p < .01) { for (let i = 0; i < 10; i++) V[i] = T[i]; }
      else {
        for (let i = 0; i < 5; i++) {
          const worse = i < 3 ? T[i] > V[i] : T[i] < V[i];
          V[i] += (T[i] - V[i]) * Math.min(1, dt / (worse ? P.in : BETTER));
        }
        for (let i = 5; i < 8; i++) V[i] += (T[i] - V[i]) * Math.min(1, dt / FOG_T);
        V[8] += (T[8] - V[8]) * Math.min(1, dt / (T[8] > V[8] ? 1.2 : 3));
        V[9] = T[9];
      }
      heart(dt, P, N);
    }
  }

  // Her heart: one pulse of NIGHT16's edges a beat, where the crawl isn't beating it itself. A twig in the dark
  // (NIGHTEYES16) makes it jump.
  function heart(dt, P, N) {
    const tw = HH.nightEyes16 && HH.nightEyes16.M ? HH.nightEyes16.M.twigs : 0;
    if (twigs >= 0 && tw > twigs) { V[8] = Math.min(MAX_BPM, V[8] + 26); L.ph = Math.max(L.ph, .8); bump = .3; L.startles++; }
    twigs = tw;
    if (P.own === false || V[8] < 30) { L.ph = 0; return; }
    L.ph += Math.min(MAX_BPM, V[8]) / 60 * dt;
    if (L.ph < 1) return;
    L.ph = L.ph > 2 ? 0 : L.ph - 1;
    L.beats++;
    const k = Math.min(1.2, V[9] * L.p + bump); bump = 0;
    if (k > .05) N.beat(k);
  }

  function reset() { L.part = ''; L.p = 0; L.t = 0; L.ph = 0; L.boat = false; L.until = 0; twigs = -1; bump = 0; }
  // On only while a frame of the night has run in the last 0.7 s, outside, above water, and not in a scene with its own
  // mist (Ralena's memory brings its own).
  function live() {
    return L.p > .002 && performance.now() < L.until && !IN.on && !bmOn && !(typeof P !== 'undefined' && P.headWater) &&
      !(typeof C117 !== 'undefined' && C117.depth && C117.stage && C117.stage.marine16);
  }

  try {
    // The fog: nearer, never further. Then the grade, per program: colour drained (uSat), the moonlight cold (uLk.y),
    // the world darker (uLk.w); LOOK831's own values stay as they are (its screen pass reads them).
    const fog0 = setFogU;
    setFogU = function (p, near, far, col) {
      const on = live(), k = L.p;
      if (on && near > 1 && near < 60) {
        const n2 = near + (V[3] - near) * k, f2 = far + (V[4] - far) * k;
        if (n2 < near) near = n2;
        if (f2 < far) far = f2;
        if (far < near + 3) far = near + 3;
      }
      const r = fog0.call(this, p, near, far, col);
      if (on && p && p.u) {
        try {
          const wg = typeof WG !== 'undefined' && WG.sat < .999 ? WG.sat : 1;
          const sat = (S.soft ?? 1) * wg * (1 - V[0] * k);
          if (p.u.uSat) gl.uniform1f(p.u.uSat, sat);
          if (p.u.uLk && typeof LOOK831 !== 'undefined') {
            const K = LOOK831.k, cold = K + (1 - K) * V[1] * k, dark = Math.max(LOOK831.dread, V[2] * k);
            gl.uniform4f(p.u.uLk, LOOK831.n, cold, LOOK831.grim, dark);
            if (p === progT) { OUT[0] = near; OUT[1] = far; OUT[2] = sat; OUT[3] = LOOK831.n; OUT[4] = cold; OUT[5] = LOOK831.grim; OUT[6] = dark; L.writes++; }
          }
        } catch (e) { L.err = e.message; }
      }
      return r;
    };
    // The sky: its foot is the fog (the horizon, the clear colour); the top sinks toward it; the moonlight turns to a
    // grey steel as the colour drains, and dims as the world sinks. The arrays are the fresh ones skyState returns.
    const sky0 = skyState;
    skyState = function () {
      const s = sky0.apply(this, arguments);
      try {
        if (s && live()) {
          const k = L.p, h = s.hor, t = s.top, c = s.sc;
          if (h && h.length >= 3) { h[0] += (V[5] - h[0]) * k; h[1] += (V[6] - h[1]) * k; h[2] += (V[7] - h[2]) * k; SKY[0] = h[0]; SKY[1] = h[1]; SKY[2] = h[2]; }
          if (t && t.length >= 3) { const m = k * .6; t[0] += (V[5] * .55 - t[0]) * m; t[1] += (V[6] * .55 - t[1]) * m; t[2] += (V[7] * .55 - t[2]) * m; }
          if (c && c.length >= 3) {
            const g = c[0] * .3 + c[1] * .59 + c[2] * .11, m = k * V[0] * .9;
            c[0] += (g * .9 - c[0]) * m; c[1] += (g - c[1]) * m; c[2] += (g * 1.12 - c[2]) * m;
          }
          if (typeof s.lvl === 'number') { s.lvl *= 1 - k * (.1 + .3 * V[2]); SKY[3] = s.lvl; }
        }
      } catch (e) { L.err = e.message; }
      return s;
    };
    // NIGHT16's beats: under Reduce Motion the edges hold steady (the beat is still counted, and NIGHTEYES16 still hears
    // it). The crawl's beat at the tide line is the boat coming into sight.
    if (typeof NIGHT16 !== 'undefined' && NIGHT16.beat) {
      const beat0 = NIGHT16.beat;
      NIGHT16.beat = function (k) {
        try { const c = crawlSt(); if (NIGHT16.owner === 'crawl16' && c && c.phase === 'tide') L.boat = true; } catch (_) {}
        L.kicks++;
        if (typeof S !== 'undefined' && S.reduce) { L.steady++; return beat0.call(this, 0); }
        return beat0.apply(this, arguments);
      };
    }
    if (typeof SCORE16 !== 'undefined' && SCORE16.mix) {
      const mix0 = SCORE16.mix, close0 = SCORE16.close;
      SCORE16.mix = function () { const r = mix0.apply(this, arguments); try { tick(); } catch (e) { L.err = e.message; } return r; };
      if (close0) SCORE16.close = function () { reset(); return close0.apply(this, arguments); };
    }
  } catch (e) { L.err = e.message; }

  function trace() {
    const r = x => +(+x).toFixed(3);
    return { on: L.on, part: L.part, u: r(L.u), p: r(L.p), t: r(L.t), live: live(), drain: r(V[0]), cold: r(V[1]), dark: r(V[2]), near: r(V[3]), far: r(V[4]),
      fog: [r(V[5]), r(V[6]), r(V[7])], bpm: r(V[8]), kick: r(V[9]), beats: L.beats, kicks: L.kicks, steady: L.steady, startles: L.startles, boat: L.boat,
      ticks: L.ticks, writes: L.writes, terrain: { near: r(OUT[0]), far: r(OUT[1]), sat: r(OUT[2]), lk: [r(OUT[3]), r(OUT[4]), r(OUT[5]), r(OUT[6])] },
      sky: { hor: [r(SKY[0]), r(SKY[1]), r(SKY[2])], lvl: r(SKY[3]) }, err: L.err };
  }
  return { L, PART, trace, reset };
})();
HH.nightLook16 = NIGHTLOOK16;
