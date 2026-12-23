/* =====================================================================================================================
   055zzzzz CRAWL16: the crawl away from the landing (23 Dec), in place of the three timed covers of 055zzz6 cross().
   What: Lisuna follows Aulinai's prints to the tide line (or comes out of the trees after losing her). The prints go
   into the water. Then lamps come up out of the dark: the ship, and a boat under them rowing in. She goes down on her
   belly and crawls for the trees on the left stick, slowly, first person at the height of the sand, her own hands
   clawing into view. Behind her the boat lands. Gil walks the beach with a lantern held up, searching; Álvaro waits at
   the water. Crawling makes sound (more near them, more at speed), moving inside the lantern's light is seen at once, and
   lying still lets it all fade. When it is too much, Álvaro calls out ("¿Quién anda ahí?"), Gil comes towards the sound,
   the crossbow is wound, and she must go still (a second to let go of the stick) and stay still for the rest of four and
   a half seconds. If she moves, or the light finds her, they have her: retry from the sand (after three tries, a skip). Lying still facing them, out of the light, she can watch
   where they mean to take the boat: the warning she brings home (decide(true), as the old watch did). At the trees she
   goes on to 055zzz6 decide(), and the walk home starts where she reached the trees.
   Her own voice: Jessie's crawl takes (lisuna_crawl_01..08, breath, hold): "They're here." at the lamps, "Don't look."
   as she drops, "They'll chain me." with the chains, "They took my brother and sister.", "They won't take me." with the
   rage cue, "Mama…" once the light has moved off her, "Ancestors…" when it nearly has her, "Go. Go." near the trees;
   her breath as she crawls, her held breath when the man calls.
   Music and the look: NIGHT16 (055zzzzz1): tide → boat → the crawl bed with its tension layer raised by how close she
   is to being seen → sting-light, sting-voice, rage → sting-safe; the dark edge deepens with it and kicks with her
   heart; the view narrows. The heart slows while she holds still for them (fear bradycardia).
   Why: Jessie, 22-23 Dec: "I don't like the part when you have to sneak away. I feel like it's really confusing ... I
   would rather just like have it be like you use the joystick to get away, like actual like gameplay"; "I want her
   to, like, literally, like, be on the ground, like, crawling away, like, scared as hell, like she's heard the
   stories"; "scared, but also a little bit mad"; music and a special sound "for when she sees the boat".
   Research: docs/LANDING-CRAWL.md. [S] freezing under threat: stillness and a slowing heart (Roelofs, Hagenaars & Stins
   2010; Hagenaars, Oitzl & Roelofs 2014); a horn-paned candle lantern lights a few metres round its bearer and throws no
   beam; slave raids on the Canaries before and during the conquest (docs/ISLAND-1495.md); a crossbow spanned with a
   crank (cranequin) in 15th-century Castile. [G] the exposure numbers, the search walk, the four and a half seconds.
   Sound: CC0 Freesound recordings cut into game/audio/sfx/night/ (credits in game/audio/sfx/night/CREDITS.md).
   Hooks: called by 055zzz6 (the woods lost, and "Follow her tracks to the tide line."); island.setStage for the tide line,
   the drop, the trees and the capture; island.travelTo for the crawl (from, actor, cast, tick, pace, noJump); 055zzz6's
   direct() holds B and C (no standing up) and A (no jump) while she is down; 055zzzzx lists the leg as a mission.
   Save: the checkpoint leg 'crawl16' at the tide line (an old save never has it); story.crawl16 = {observed, held, fails,
   at} (optional): at is where she reached the trees, so the walk home (lamp) starts there.
   Frame rules: one state object and fixed option objects, mutated; the men and the lantern's light are the island's own
   per-frame cast; the recorded sounds are decoded once when the scene starts and let go when it ends; a sound plays only
   on an event (a stroke, a beat, a line).
   ===================================================================================================================== */
HH.landingCrawl16 = (() => {
  const VOICE = 'audio/voice/lisuna/lisuna_crawl_', SFX = 'audio/sfx/night/';
  // English captions; Jessie's takes are in Keilan (docs/VOICE-LINES-WANTED.md §8).
  const LINES = { here: 'They’re here.', look: 'Don’t look. Don’t look.', chain: 'They’ll chain me.', took: 'They took my brother and sister.',
    wont: 'They won’t take me.', mama: 'Mama…', keroli: 'Ancestors…', go: 'Go. Go.' };
  const FILES = { here: VOICE + '02.mp3', look: VOICE + '01.mp3', chain: VOICE + '04.mp3', took: VOICE + '03.mp3', wont: VOICE + '05.mp3',
    mama: VOICE + '06.mp3', keroli: VOICE + '07.mp3', go: VOICE + '08.mp3', breath: VOICE + 'breath_01.mp3', hold: VOICE + 'hold_01.mp3',
    quien: 'audio/voice/alvaro/quien-anda-ahi.mp3', adonde: 'audio/voice/alvaro/adonde-vas.mp3', heart: 'audio/sfx/heart.mp3',
    sand1: SFX + 'sand-1.mp3', sand2: SFX + 'sand-2.mp3', sand3: SFX + 'sand-3.mp3', sand4: SFX + 'sand-4.mp3', chains: SFX + 'chains.mp3',
    shackles: SFX + 'shackles.mp3', oars: SFX + 'oars.mp3', ratchet: SFX + 'ratchet.mp3', creak: SFX + 'creak.mp3' };
  // Each take brought part way to -20 LUFS (her whispers sit at -29 to -18 LUFS; the men's shouts at -14).
  const LOUD = { look: 1.52, here: 1.49, took: 1, chain: 1.63, wont: .89, mama: 1.29, keroli: 1.82, go: 1.13, breath: 1.64, hold: 1.55,
    quien: .36, adonde: .42, heart: 1, sand1: .62, sand2: .62, sand3: .62, sand4: .62, chains: .8, shackles: 1.1, oars: .9, ratchet: .7, creak: .7 };
  const SAND = ['sand1', 'sand2', 'sand3', 'sand4'];
  const PROGRESS = [[.15, 'chain'], [.40, 'took'], [.65, 'wont'], [.88, 'go']];
  const HINT = { crawl: 'Left stick · crawl to the trees · lie still when the light comes near', held: 'Don’t move.' };
  const ROWERS = [['Samuel', .36, true], ['Diego', .62, true], ['Gil', .16, false], ['player', .86, false]];
  // [S] A lantern of the time: a candle behind horn panes, carried by its ring; it lights a few metres round the man.
  const LANTERN = { m: 'lantern', hand: 'r', off: [0, -.04, 0], upright: true, grip: .3, s: .72, glow: { dy: .22, s: .62, c: null } };
  const RADIUS = 5.5, WARM = [1, .62, .3], CAUGHT_LIGHT = [1, .7, .4];
  // Fixed option objects, mutated per frame; c117Cast copies them into its own entry.
  const O = { me: { k: 0, pinEye16: 1e-3, pinLow16: 0, pinBack16: .205 }, gil: { held: LANTERN, mvf: 0, anim: 0, spd: 0, look: 0 }, alv: { hat: true, look: 0 },
    row: { look: 0 }, boatGil: { held: LANTERN }, boatAlv: { hat: true, look: .5 }, over: { hat: true, k: 1 }, lamp: { held: LANTERN, look: -.2 } };
  const PT = [0, 0, 0];
  const st = { on: true, phase: '', t: 0, exposure: 0, observed: 0, held: 0, fails: 0, progress: 0, speed: 0, vmax: .35, said: '', err: null,
    loads: 0, played: 0, cT: 0, cool: 0, inPool: 0, landed: false, caught: '', lines: 0, watched: false, offered: false, lit: false, back: .49,
    stroke: -1 };   // stroke: a test pins the arms there (0.25 the left hand reaching, 0.75 the right); -1 follows the crawl
  const buf = Object.create(null), seen = Object.create(null);
  // Gil on the sand: where he walks, his walk cycle, how long he has searched.
  const G = { x: 0, z: 0, yaw: 0, look: 0, v: 0, anim: 0, t: 0, on: false, back: 0, facing: 0 };
  let api = null, isl = null, loading = null, site = null, start = null, dest = null, landX = 0, landZ = 0;
  let sea0 = 0, sea1 = 1, side0 = 1, side1 = 0, angle = 0, trees = 0;
  let seaT = 0, revealAt = -1, stroke = 0, lastHalf = 0, sandN = 0, beatT = 0, breathT = 3, creakT = 6, chainT = 9, oars = null;
  let caption = '', capUntil = 0, dropT = 0, endT = 0, lensK = 1, alvX = 0, alvZ = 0, timers = 0, me = null, hx = 0, hz = 0;
  const eye = { x: 0, y: 0, z: 0 };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, ease = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const night = () => typeof NIGHT16 !== 'undefined' ? NIGHT16 : null;
  // A beat that waits, but never into another scene (each scene bumps timers).
  function later(ms, fn) { const id = timers; setTimeout(() => { if (id === timers) fn(); }, ms); }

  // ---------- the sounds: decoded once per crawl, through the master bus ----------
  function load() {
    if (loading) return loading;
    try { audioInit(); } catch (_) {}
    if (typeof AC === 'undefined' || !AC) return Promise.resolve();
    loading = Promise.all(Object.keys(FILES).map(k => fetch(FILES[k]).then(r => { if (!r.ok) throw Error(String(r.status)); return r.arrayBuffer(); })
      .then(b => AC.decodeAudioData(b)).then(x => { buf[k] = x; st.loads++; }).catch(e => { st.err = k + ' ' + (e && e.message); })));
    return loading;
  }
  function unload() { if (st.phase !== 'done') return; for (const k in buf) delete buf[k]; loading = null; }
  function sound(k, gain, pan, loop) {
    const b = buf[k];
    if (!b || typeof AC === 'undefined' || !AC || AC.state !== 'running' || !S.volume || !master) return null;
    try {
      const s = AC.createBufferSource(); s.buffer = b; s.loop = !!loop;
      const g = AC.createGain(); g.gain.value = gain * (LOUD[k] || 1);
      s.connect(g);
      if (pan && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); p.connect(master); }
      else g.connect(master);
      s.start(); st.played++;
      return { s, g };
    } catch (_) { return null; }
  }
  function stop(v, fade) {
    if (!v) return;
    try { const t = AC.currentTime, f = fade || .3; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.g.gain.value, t); v.g.gain.linearRampToValueAtTime(0, t + f); v.s.stop(t + f + .05); } catch (_) {}
  }
  // Left (-1) to right (1) of where she faces: forward is (-sin yaw, -cos yaw), right is (cos yaw, -sin yaw).
  function pan(x, z) { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz) || 1; return (dx * Math.cos(P.yaw) - dz * Math.sin(P.yaw)) / d * .85; }
  function far(x, z, r) { return 1 / (1 + Math.hypot(x - P.x, z - P.z) / (r || 9)); }
  // A line of hers: the take, its caption, the music dipped under it.
  function say(k, gain) {
    if (seen[k]) return;
    seen[k] = 1; st.lines++; st.said += (st.said ? ',' : '') + k;
    const b = buf[k], d = b ? b.duration : 1.8;
    sound(k, .95 * (gain ?? 1));
    caption = '“' + LINES[k] + '”'; capUntil = st.t + Math.max(2.6, d + 1.3);
    night()?.dip(.5, d + .4);
  }

  // ---------- the place: the tide line, the trees, which way the sea is ----------
  function geometry() {
    // The path home as the walk home will take it (055zzzb's homeward, re-planned where the ravine path drops too far to
    // climb back), turned to run from home to the shore like island.ravine; the lamp walk starts where she reaches the trees.
    const s = isl.site, pts = isl.homeward?.length > 1 ? isl.homeward.slice().reverse() : isl.ravine || [];
    site = s.aulinai || s.land;
    const n = Math.hypot(s.sea[0], s.sea[1]) || 1;
    sea0 = s.sea[0] / n; sea1 = s.sea[1] / n; side0 = -sea1; side1 = sea0;
    angle = c117Yaw(sea0, sea1);
    const sx = Math.floor(site.x) + .5, sz = Math.floor(site.z) + .5;
    start = { x: sx, y: groundY(Math.floor(sx), Math.floor(sz)) + 1.02, z: sz };
    landX = sx + sea0 * 1.4; landZ = sz + sea1 * 1.4; alvX = landX + side0 * 1.5; alvZ = landZ + side1 * 1.5;
    // The trees: along the path home (pts runs from home down to the shore), the first point from 12 m of path
    // that stands under a tree's crown, or 22 m of path.
    let k = 0, best = Infinity;
    for (let i = 0; i < pts.length; i++) { const d = Math.hypot(pts[i].x - sx, pts[i].z - sz); if (d < best) { best = d; k = i; } }
    let acc = 0, j = k, hit = -1;
    while (j > 0 && acc < 22 && hit < 0) {
      acc += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].z - pts[j - 1].z); j--;
      if (acc >= 12 && typeof treeCanopies !== 'undefined') for (const tr of treeCanopies) if (Math.abs(tr.x - pts[j].x) < 3 && Math.abs(tr.z - pts[j].z) < 3 && Math.hypot(tr.x - pts[j].x, tr.z - pts[j].z) < 2.6) { hit = j; break; }
    }
    const q = pts[j] || { x: sx - sea0 * 18, y: start.y, z: sz - sea1 * 18 };
    dest = { x: q.x, y: q.y, z: q.z };
    trees = c117Yaw(dest.x - sx, dest.z - sz);
  }

  // ---------- the men: the ship's lamps, the boat rowing in, then on the sand with the lantern ----------
  function range() { return Math.max(6, 26 - .75 * seaT); }
  function cast(t) {
    const r = range(), heading = angle + Math.PI;
    c117ShipAt(start.x + sea0 * 38, start.z + sea1 * 38, angle + 1.34, t, true, { lamps: true });
    const M = c117BoatAt(start.x + sea0 * r, start.z + sea1 * r, heading, t, r > 6);
    if (!st.landed) {
      const h = C117.LB;
      if (h) for (const [name, u, row] of ROWERS) {
        PT[0] = 0; PT[1] = h.sheer(u) - .49; PT[2] = h.pt(u, 1, 1)[2];
        const p = c117Pt(M, PT);
        const a = c117Cast(name, p[0], p[1], p[2], row ? angle : heading, row ? 'row' : name === 'Gil' ? 'lantern16' : 'watch', row ? O.row : name === 'Gil' ? O.boatGil : O.boatAlv);
        if (name === 'Gil') c117Light(a.x, a.y + 1.6, a.z, 3.6, WARM, .9, true);
      }
      return;
    }
    // Ashore: Álvaro at the water looking up the beach, the rowers holding the bow, Gil searching with the lantern.
    const W = W117() - .55;
    let look = c117Yaw(P.x - alvX, P.z - alvZ) - heading; look = wrap(look);
    O.alv.look = clamp(look * .35, -.5, .5) + .15 * Math.sin(t * .4);
    c117Cast('player', alvX, Math.max(c117Gy(alvX, alvZ), W), alvZ, heading + clamp(look, -.9, .9) * .55, 'watch', O.alv);
    for (let i = -1; i <= 1; i += 2) {
      const x = start.x + sea0 * 3.6 + side0 * .85 * i, z = start.z + sea1 * 3.6 + side1 * .85 * i;
      O.row.look = .25 * Math.sin(t * .3 + i);
      c117Cast(i < 0 ? 'Samuel' : 'Diego', x, Math.max(c117Gy(x, z), W), z, heading, 'watch', O.row);
    }
    O.gil.mvf = G.v > .05 ? 1 : 0; O.gil.anim = G.anim; O.gil.spd = G.v; O.gil.look = .2 * Math.sin(t * .9);
    const gy = Math.max(c117Gy(G.x, G.z), W);
    c117Cast('Gil', G.x, gy, G.z, G.look, 'lantern16', O.gil);
    // The lantern's light: held up at his right, a pool of a few metres on the sand round him.
    c117Light(G.x - Math.sin(G.look) * .35 + Math.cos(G.look) * .3, gy + 1.55, G.z - Math.cos(G.look) * .35 - Math.sin(G.look) * .3, RADIUS + 1, WARM, 1.15, true);
  }
  // Gil's search: once ashore he walks the beach above the landing, out and back and side to side, slowly; when the man
  // calls he comes towards the sound and stops a few metres short to look; after that he turns back down the beach.
  function gilWalk(dt) {
    const was = st.landed;
    st.landed = range() <= 6;   // on the clock, not on a drawn frame: the game state never waits for a paint
    // The keel grinds onto the sand: her eyes go to it (055zzzzz3), if she is down on the sand by then.
    if (st.landed && !was && (st.phase === 'crawl' || st.phase === 'held'))
      HH.nightEyes16?.glance(landX, c117Gy(landX, landZ) + .6, landZ, { why: 'keel', hold: 1, max: .5 });
    if (!st.landed) {
      // Still in the boat: the lantern comes in with it, Gil looking at the shore.
      const r = range(); G.x = start.x + sea0 * (r + 1.2); G.z = start.z + sea1 * (r + 1.2); G.yaw = G.look = angle + Math.PI; G.v = 0;
    } else {
      if (!G.on) { G.on = true; G.x = landX; G.z = landZ; G.yaw = angle + Math.PI; G.t = 0; G.back = 0; }
      G.t += dt;
      let tx, tz, v = .35, stopAt = .25;
      if (st.phase === 'held') { tx = P.x; tz = P.z; v = .8; stopAt = 3.1; }
      else if (G.back > 0) { G.back -= dt; tx = landX - sea0 * 1.5; tz = landZ - sea1 * 1.5; v = .5; }
      else {
        // [G] A slow search of the beach above the landing: 2 to 9 m up it and 5 m either side, out and back.
        const d = 2 + 3.5 * (1 - Math.cos(G.t * .18)), w = 5 * Math.sin(G.t * .27);
        tx = landX - sea0 * d + side0 * w; tz = landZ - sea1 * d + side1 * w;
      }
      const dx = tx - G.x, dz = tz - G.z, dd = Math.hypot(dx, dz);
      G.v += ((dd > stopAt ? v : 0) - G.v) * Math.min(1, dt * 3);
      if (dd > .01 && G.v > .01) { const k = Math.min(1, G.v * dt / dd); G.x += dx * k; G.z += dz * k; G.anim += dt * 7 * G.v; }
      const want = st.phase === 'held' || dd < .4 ? c117Yaw(P.x - G.x, P.z - G.z) : c117Yaw(dx, dz);
      G.yaw += wrap(want - G.yaw) * Math.min(1, dt * (st.phase === 'held' ? 4 : 2));
      // He looks left and right as he walks, holding the lantern out.
      G.look = G.yaw + (st.phase === 'held' ? 0 : .5 * Math.sin(G.t * .7));
    }
    const ex = P.x - G.x, ez = P.z - G.z, d = Math.hypot(ex, ez) || 1;
    st.inPool = clamp(1 - d / RADIUS, 0, 1);
    // Whether he is looking her way: 1 ahead of him, 0 from about 105 degrees round.
    G.facing = clamp(((-Math.sin(G.look) * ex - Math.cos(G.look) * ez) / d + .3) / 1.1, 0, 1);
  }

  // ---------- her body on the sand ----------
  // The belly crawl, face down (a negative hip pitch lays the rig face down, 031 C117_POSE conventions): chest and head
  // raised to see, the arms reaching and pulling in turn, the knee drawn up on the side that pulls, the hips rolling with
  // it, a tremor in the hands. k is the stroke (0..1 is a full left-right cycle).
  // Measured on the drawn rig (23 Dec, a probe of the bone positions; docs/LANDING-CRAWL.md): a positive T1 raises the
  // chest, la swings the arm forward (about la - 2.87 rad from level with this chest), lf curls the forearm up from it,
  // and lz/rz below zero / above zero spread the arms. So the reaching arm goes forward and a little down (la 2.52) with
  // the forearm nearly straight (lf .25), the elbows in (lz .12, rz -.12): the reaching hand lands about 15 cm ahead of
  // her eyes and comes into the lower corner of the view; the pulling arm is under her chest.
  // A body that stands still comes to the pose with no leg angles (006 leaves legs null unless a state sets them): the
  // crawl brings its own, set up once. Without them the pose stopped at its first leg line (031 runs poses inside a
  // silent try), so her knees, the rig's tilt and the standing-foot switch never reached the body (found 23 Dec).
  const LEGS16 = [0, 0, 0, 0];
  C117_POSE.crawl16 = (A, D, k, t) => {
    const ph = k * Math.PI * 2, s = Math.sin(ph), l = .5 + .5 * s, r = .5 - .5 * s, tr = S.reduce ? 0 : .025 * Math.sin(t * 23);
    if (!A.legs) A.legs = LEGS16;
    A.P0[0] = .15; A.P0[1] = -1.5; A.P0[2] = 0; A.P0[3] = .07 * s;
    A.T1[0] = .2; A.T1[1] = .07 * s; A.T1[2] = 0;
    A.H1[0] = .9 + .03 * Math.sin(t * 2.1); A.H1[1] = -.05 * s; A.H1[2] = 0;
    A.la = 1.57 + .95 * l + tr; A.lf = 1.15 - .9 * l; A.lz = .12;
    A.ra = 1.57 + .95 * r - tr; A.rf = 1.15 - .9 * r; A.rz = -.12;
    A.legs[0] = .06 + .4 * r; A.legs[1] = -.2 - .9 * r; A.legs[2] = .06 + .4 * l; A.legs[3] = -.2 - .9 * l;
    // On the ground (055zzzzz2, CRAWLRIG16): the slope, the knees drawn with the opposite hand; its pass after the rig
    // plants the hands and lays the legs down. The arms above are what shows if it is off.
    if (typeof CRAWLRIG16 !== 'undefined') CRAWLRIG16.legs(A);
  };
  // Gil, the lantern held up and out at his side, looking along it.
  C117_POSE.lantern16 = (A, D, k, t) => { C117_POSE.watch(A, D, k, t); A.ra = 1.35; A.rf = .55; A.rz = -.3; A.la = .15; A.lf = .45; A.T1[1] = .1 * Math.sin(t * .5); };
  // The camera is brought back over P (pinBack16: eyes() puts a crouched lens 0.205 m ahead of P, where a rock or a log
  // at eye height could take it inside). Her hips go about 0.49 m behind it; seat() then puts her eyes exactly at the
  // lens: the head hidden by the first-person body, her hands in the lower view.
  function actor() {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), bx = P.x - fx * st.back, bz = P.z - fz * st.back;
    // Her eyes at the height of the sand: eyes() puts them at the floor + 1.27 - .38 (crouched); the pin takes them down to
    // about .33 m, less where the sand just ahead rises.
    const lift = Math.max(0, c117Gy(P.x + fx * .2, P.z + fz * .2) - P.y);
    O.me.k = st.stroke >= 0 ? st.stroke : stroke; O.me.pinLow16 = Math.max(0, .56 - lift) / .49;
    // Cast on her own floor (P.y: sand, a rock, a root); seat() then puts her eyes at the lens once eyes() has placed it.
    // The slope is the crawl rig's (055zzzzz2): it tips her so her hips rest on the sand and puts her head back at the lens.
    me = c117Cast('Lisuna', bx, P.y, bz, P.yaw, 'crawl16', O.me);
    // Her hands and knees on the ground (055zzzzz2): the steps for this frame; none while she holds still for the light.
    // Her chest and hips sway with the hand that reaches.
    if (typeof CRAWLRIG16 !== 'undefined') {
      CRAWLRIG16.stroke = st.stroke; CRAWLRIG16.plan(P, st.phase === 'held');
      if (st.stroke < 0 && CRAWLRIG16.live()) me.k = CRAWLRIG16.k();
    }
  }
  // Her eyes at the lens, whatever the ground does: the body is placed from the camera (run after eyes() has put it), not
  // from the sand. EYE is where the lens sits on the drawn rig in the crawl pose, measured (23 Dec): 0.49 m ahead of the
  // actor's point and 0.32 m above it.
  const EYE_F = .49, EYE_U = .32, EYE_TOP = .21;
  function seat(L) { me.x = L.x + Math.sin(me.yaw) * EYE_F; me.z = L.z + Math.cos(me.yaw) * EYE_F; me.y = L.y - EYE_U; }
  // Her eyes no higher than EYE_TOP over the sand under them or just ahead. Her floor (P.y) is the highest ground under her
  // whole footprint, up to half a metre over the sand on a steep bank, which held her head up there with her hands
  // hanging short of the ground (a probe of the crawl rig, 23 Dec). Low enough that, propped on her arms, her hands reach
  // the sand ahead of her eyes and land in the lower view: at 0.27 m the planted hands sat at the bottom edge of the view
  // or under it (her arms are short on this rig, 0.31 m shoulder to wrist); at 0.21 m they land a good way into it, and
  // her eyes are nearer the "hand's breadth over the sand" Jessie's scene asks for.
  function lower(L) {
    const g = Math.max(c117Gy(L.x, L.z), c117Gy(L.x - Math.sin(P.yaw) * .25, L.z - Math.cos(P.yaw) * .25));
    if (L.y > g + EYE_TOP) L.y = g + EYE_TOP;
  }
  // The men every frame of the crawl; in a test (cam3) a camera from her side, to see the crawl itself.
  function crawlCast(h) {
    cast(seaT);
    if (st.phase === 'crawl' || st.phase === 'held') lower(h.lens);
    if (me) seat(h.lens);
    if (typeof CRAWLRIG16 !== 'undefined') CRAWLRIG16.lens = h.lens;
    if (h.lens && (st.phase === 'crawl' || st.phase === 'held') && !st.cam3) fromEyes(h.lens);
    if (st.cam3 === 'fp' && me) me.eyes16 = false;
    else if (st.cam3 && me) {
      me.eyes16 = false;
      const sx = Math.cos(P.yaw), sz = -Math.sin(P.yaw), y = c117Gy(me.x, me.z);
      eye.x = me.x - Math.sin(P.yaw) * .25; eye.y = y + .25; eye.z = me.z - Math.cos(P.yaw) * .25;
      h.camera(me.x + sx * 2.2 + Math.sin(P.yaw) * .6, y + 1.1, me.z + sz * 2.2 + Math.cos(P.yaw) * .6, eye);
    }
  }

  // ---------- the stages ----------
  function look(h, x, y, z, yaw, pitch) {
    const c = Math.cos(pitch);
    eye.x = x - Math.sin(yaw) * 4 * c; eye.y = y + Math.sin(pitch) * 4; eye.z = z - Math.cos(yaw) * 4 * c;
    h.camera(x, y, z, eye);
  }
  // No cuts (Jessie, 23 Dec: make the first person cinematic, "Yes. All of it."; docs/NIGHT-EYES.md). The scene after
  // the crawl starts where her eyes were and moves to its own view on the game's clock: she sits up against the trunk;
  // a hand in her hair drags her head up. FROM is her last crawling view (crawlCast); glide.gap is how far the first
  // frame of the new scene is from it (0 with no cut). Reduce Motion cuts, as before.
  const FROM = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, ok: false, at: 0 }, GLIDE = { t: -1, dur: 1, gap: -1, last: 0, done: 0, age: -1 };
  function fromEyes(L) { FROM.x = L.x; FROM.y = L.y; FROM.z = L.z; FROM.yaw = L.yaw; FROM.pitch = L.pitch; FROM.ok = true; FROM.at = performance.now(); }
  function glideFrom(dur) {
    GLIDE.t = FROM.ok && !S.reduce ? 0 : -1; GLIDE.dur = dur; GLIDE.gap = -1; GLIDE.last = 0;
    GLIDE.age = FROM.ok ? Math.round(performance.now() - FROM.at) : -1; FROM.ok = false;
  }
  function glide(h, x, y, z, yaw, pitch) {
    if (GLIDE.t >= 0) {
      const now = performance.now(), dt = GLIDE.last ? Math.min(.1, (now - GLIDE.last) / 1000) : 0;
      GLIDE.last = now; GLIDE.t += dt;
      const u = ease(GLIDE.t / GLIDE.dur);
      x = FROM.x + (x - FROM.x) * u; y = FROM.y + (y - FROM.y) * u; z = FROM.z + (z - FROM.z) * u;
      yaw = FROM.yaw + wrap(yaw - FROM.yaw) * u; pitch = FROM.pitch + (pitch - FROM.pitch) * u;
      if (GLIDE.gap < 0) GLIDE.gap = Math.hypot(x - FROM.x, y - FROM.y, z - FROM.z) + Math.abs(wrap(yaw - FROM.yaw));
      if (GLIDE.t >= GLIDE.dur) { GLIDE.t = -1; GLIDE.done++; }
    }
    look(h, x, y, z, yaw, pitch);
  }
  const SHORE = { tod: .66, grade: 'none', lens16: 1 }, TREES = { tod: .66, grade: 'none', lens16: 1 }, CAUGHT = { tod: .66, grade: 'none', lens16: .9 };
  // The tide line and the drop: her own eyes, standing, then down on the sand and turned from the sea to the trees.
  function stageShore(h) {
    if (revealAt >= 0) cast(seaT);
    const floor = c117Gy(start.x, start.z);
    let y = floor + 1.5, yaw = angle + .04 * Math.sin(st.t * .37), pitch = -.05 + .012 * Math.sin(st.t * 1.7);
    if (st.phase === 'drop') {
      const u = ease(dropT / .95);
      y = floor + 1.5 + (.33 - 1.5) * u; pitch = -.05 - .37 * u;
      yaw = angle + wrap(trees - angle) * ease((dropT - 1.3) / 1.3);
    }
    look(h, start.x, y, start.z, yaw, pitch);
    SHORE.lens16 = lensK;
    return SHORE;
  }
  // At the trees: against the trunk, looking back down at the beach, where Gil goes on searching.
  let painted = 0;
  function stageTrees(h) {
    const now = performance.now(), dt = painted ? Math.min(.1, (now - painted) / 1000) : 0;
    painted = now; seaT += dt;
    gilWalk(dt);
    cast(seaT);
    const y = c117Gy(P.x, P.z) + .85, yaw = c117Yaw(start.x - P.x, start.z - P.z) + .05 * Math.sin(st.t * .5);
    glide(h, P.x, y, P.z, yaw, -.07);
    return TREES;
  }
  // Caught: face down in the sand, Álvaro over her reaching down, Gil holding the lantern on her.
  function stageCaught(h) {
    const gy = c117Gy(P.x, P.z), ax = P.x + Math.sin(P.yaw) * 1.3, az = P.z + Math.cos(P.yaw) * 1.3;
    const sx = Math.cos(P.yaw) * 1.5, sz = -Math.sin(P.yaw) * 1.5, gx = P.x + Math.sin(P.yaw) * .9 + sx, gz = P.z + Math.cos(P.yaw) * .9 + sz;
    c117Cast('player', ax, c117Gy(ax, az), az, c117Yaw(P.x - ax, P.z - az), 'reach', O.over);
    c117Cast('Gil', gx, c117Gy(gx, gz), gz, c117Yaw(P.x - gx, P.z - gz), 'lantern16', O.lamp);
    c117Light(gx, c117Gy(gx, gz) + 1.5, gz, 3.6, CAUGHT_LIGHT, 1.6, true);
    glide(h, P.x, gy + .3, P.z, c117Yaw(ax - P.x, az - P.z), .5);
    return CAUGHT;
  }

  // ---------- the beats ----------
  function tide(resume) {
    timers++;
    st.phase = 'tide'; st.t = 0; seaT = 0; revealAt = -1; lensK = 1; caption = ''; dropT = 0; G.on = false;
    st.exposure = st.observed = st.held = 0; st.caught = ''; st.watched = false; st.offered = false; st.landed = false;
    if (!resume) api.checkpoint('crawl16');
    const N = night();
    if (N) { N.hold('crawl16'); N.bed(''); N.warm(['tide', 'boat', 'crawl-bed', 'crawl-tension', 'sting-light', 'sting-voice', 'sting-safe', 'rage']); N.sting('tide'); N.dread = .3; }
    isl.place(start, { x: start.x + sea0, y: start.y, z: start.z + sea1 });
    isl.setStage(stageShore, .66, true);
    api.scene('The tide line', 'Lisuna', api.story.lost
      ? 'I lost her in the trees. The surf brought me out here.\n\nThe sand is cold, and empty, and the sea is black.'
      : 'Her prints go into the water. They don’t come out.\n\nThe tide is already filling them. The sea is black.', 'fear', []);
    api.direct({ input, tick, key, locked: () => true });
  }
  function reveal() {
    revealAt = st.t; seaT = 0;
    const N = night();
    if (N) { N.cut('tide'); N.sting('boat'); N.dread = .62; N.beat(1); }
    sound('creak', .7, pan(start.x + sea0 * 26, start.z + sea1 * 26));
    api.el('p').textContent = 'Lamps. Out on the water. Then a boat under them, rowing in.\n\nMen.';
  }
  function offer() {
    if (st.phase !== 'tide' || st.offered) return;
    st.offered = true;
    api.el('p').textContent += '\n\n“' + LINES.here + '”';
    const nav = api.el('nav'); nav.replaceChildren();
    const b = document.createElement('button'); b.textContent = 'Get down.'; b.setAttribute('aria-current', 'true');
    b.onclick = e => { e.stopPropagation(); down(); }; nav.appendChild(b); nav.hidden = false;
    api.el('footer').textContent = 'A / Enter   Get down';
  }
  function down() {
    if (st.phase !== 'tide' || revealAt < 0) return;
    timers++;
    st.phase = 'drop'; dropT = 0;
    api.el('nav').replaceChildren(); api.el('footer').textContent = '';
    api.el('p').textContent = st.t - revealAt > 9.5 ? 'My legs fold before I tell them to. Sand in my mouth.' : 'Down. Belly to the sand.';
    sound('sand1', .9); sound('sand3', .7);
    const N = night();
    if (N) { N.bed('crawl'); N.layer('crawl-tension', .12); }
  }
  // The crawl leg: from the tide line to the trees, on the stick.
  function crawl() {
    timers++;
    st.phase = 'crawl'; st.exposure = 0; st.cT = 0; st.cool = 3; stroke = 0; lastHalf = 0; beatT = .4; breathT = 2.5; creakT = 6; chainT = 10;
    if (typeof CRAWLRIG16 !== 'undefined') CRAWLRIG16.reset();
    try { crouch111(true); } catch (_) { CB.crouch = true; }
    if (!oars && !st.landed) oars = sound('oars', .55 * far(start.x + sea0 * range(), start.z + sea1 * range(), 12), pan(start.x + sea0 * 20, start.z + sea1 * 20), true);
    api.travel('crawl16', dest, { from: { x: P.x, y: P.y, z: P.z }, pace: .42, noJump: true, goal: 'Crawl to the trees', hint: HINT.crawl, tod: .66,
      reach: 1.7, actor, cast: crawlCast, tick: crawlTick }, done);
    P.yaw = trees; P.pitch = -.42;   // the way the drop turned her (no snap to the path's first step), her hands in view
  }
  function crawlTick(dt, p, trail, route, progress) {
    st.t += dt; seaT += dt;
    const sp = Math.hypot(P.vx, P.vz), moving = sp > .12;
    st.speed = sp; if (sp > st.vmax) st.vmax = sp;
    st.progress = route.length > 1 ? progress / (route.length - 1) : 0;
    gilWalk(dt);
    // Each pull drags sand: as each hand lands (the crawl rig, 055zzzzz2), or else two pulls a metre of ground covered.
    stroke += sp * dt;
    const half = typeof CRAWLRIG16 !== 'undefined' && CRAWLRIG16.live() ? CRAWLRIG16.plants : Math.floor(stroke * 2);
    if (half !== lastHalf) { lastHalf = half; sandN = (sandN + 1) & 3; sound(SAND[sandN], .45 + .5 * clamp(sp / st.vmax, 0, 1)); }
    const mx = G.x, mz = G.z;
    const dMen = Math.min(Math.hypot(P.x - mx, P.z - mz), st.landed ? Math.hypot(P.x - alvX, P.z - alvZ) : 99);
    const near = clamp(1 - dMen / 10, 0, 1), frac = clamp(sp / st.vmax, 0, 1), lit = st.inPool * st.inPool * G.facing;
    if (st.phase === 'crawl') {
      // [G] A fast crawl is heard within about 10 m of them (the surf and the oars cover a slow one); moving where the
      // lantern lights her, while Gil looks her way, is seen fast; lying still lets it fade, unless the light is right on her.
      const rate = moving ? .5 * near * near * frac * frac + 1.6 * lit * (.35 + .65 * frac) : .6 * lit - .3;
      st.exposure = clamp(st.exposure + rate * dt, 0, 1);
      st.cool -= dt;
      if (st.exposure >= .8 && !seen.keroli) say('keroli');
      if (lit > .2 && !st.lit) {
        st.lit = true; night()?.sting('sting-light', { level: .8 });
        HH.nightEyes16?.glance(G.x, c117Gy(G.x, G.z) + 1.5, G.z, { why: 'light', hold: .8, max: .5 });   // her eyes to the lantern
      }
      else if (lit < .02) st.lit = false;
      if (st.exposure >= .55 && st.cool <= 0) hold();
    } else if (st.phase === 'held') {
      // [G] A second to go still (a startled player lets go of the stick); after that, moving 25 cm gives her away.
      st.cT += dt;
      if (st.cT < 1) { hx = P.x; hz = P.z; }
      else if (Math.hypot(P.x - hx, P.z - hz) > .25) { st.exposure = 1; st.caught = 'moved'; }
      if (!st.caught && st.cT >= 4.5) release();
    }
    if (st.exposure >= 1 && !st.caught) st.caught = 'seen';
    if (st.caught) return 'caught';
    // In under the trees: within 3 m of the goal across the ground, near the end of the path, and not called. The goal
    // can sit up a bank or among roots she can't reach lying down (an island in the test, 23 Dec).
    if (st.phase === 'crawl' && st.progress >= .8 && Math.hypot(P.x - dest.x, P.z - dest.z) < 3) return 'trees';
    // Lying still, facing them, out of the light: she watches where they mean to take the boat.
    if (!moving && st.phase === 'crawl' && lit < .05 && st.observed < 4) {
      const ax = st.landed ? alvX : mx, az = st.landed ? alvZ : mz;
      if (Math.abs(wrap(c117Yaw(ax - P.x, az - P.z) - P.yaw)) < .55) {
        st.observed += dt;
        if (st.observed >= 4 && !st.watched) {
          st.watched = true; capUntil = st.t + 6;
          caption = st.landed ? 'Álvaro points along the shore, past the headland. They mean to bring the boat round the point. I can show Mother where.'
            : 'The boat turns along the shore before it comes in: they know the point past the headland. I can show Mother where.';
        }
      }
    }
    for (const [at, k] of PROGRESS) if (st.progress >= at && !seen[k] && st.phase === 'crawl' && st.t > capUntil - 1.2) {
      say(k);
      if (k === 'chain') {
        sound('chains', .9 * far(landX, landZ, 10), pan(landX, landZ)); chainT = 12;
        HH.nightEyes16?.glance(landX, c117Gy(landX, landZ) + .5, landZ, { why: 'chains', hold: .9, max: .45, delay: .25 });
      }
      if (k === 'wont') night()?.sting('rage', { level: .9 });
      break;
    }
    // Her heart: faster as they come closer to seeing her; slow and heavy while she holds still for them.
    if ((beatT -= dt) <= 0) {
      beatT = st.phase === 'held' ? 1.1 : .8 - .28 * st.exposure;
      sound('heart', .32 + .45 * st.exposure + (st.phase === 'held' ? .25 : 0));
      night()?.beat(.45 + .55 * st.exposure);
    }
    if (moving && (breathT -= dt) <= 0) { breathT = 4.5 + 1.5 * Math.random(); sound('breath', .42); }
    if (oars && st.landed) { stop(oars, 1.5); oars = null; sound('creak', .8 * far(landX, landZ, 8), pan(landX, landZ)); }
    if ((creakT -= dt) <= 0) { creakT = 8 + 4 * Math.random(); sound('creak', .55 * far(mx, mz, 10), pan(mx, mz)); }
    if (st.landed && (chainT -= dt) <= 0) { chainT = 10 + 6 * Math.random(); sound(Math.random() < .5 ? 'chains' : 'shackles', .7 * far(landX, landZ, 10), pan(landX, landZ)); }
    // The look and the score tighten with it.
    const N = night();
    if (N) { N.dread = clamp(.3 + .5 * st.exposure + (st.phase === 'held' ? .15 : 0), 0, .95); N.layer('crawl-tension', .1 + .9 * st.exposure); }
    lensK += ((st.phase === 'held' ? .86 : 1 - .08 * st.exposure) - lensK) * Math.min(1, dt * 2);
    trail.lens16 = lensK;
    trail.hint = st.phase === 'held' ? HINT.held : st.t < capUntil ? caption
      : st.observed > .3 && st.observed < 4 && !moving ? 'Watching them · ' + Math.floor(st.observed * 25) + '%' : HINT.crawl;
  }
  // The man calls out: she must not move.
  function hold() {
    st.phase = 'held'; st.cT = 0; st.held++;
    const N = night();
    if (N) { N.sting('sting-voice'); N.dip(.3, 4.6); }
    const ax = st.landed ? alvX : start.x + sea0 * range(), az = st.landed ? alvZ : start.z + sea1 * range();
    sound('quien', far(ax, az, 14), pan(ax, az));
    HH.nightEyes16?.glance(ax, c117Gy(ax, az) + 1.5, az, { why: 'called', hold: 1.6, max: .6, delay: .2 });   // her eyes to the voice
    later(700, () => { if (st.phase === 'held') sound('hold', .9); });
    later(1300, () => { if (st.phase === 'held') sound('ratchet', .8 * far(ax, az, 10), pan(ax, az)); });
    caption = ''; capUntil = 0;
  }
  function release() {
    st.phase = 'crawl'; st.exposure = .3; st.cool = 5; api.story.noise = 1; G.back = 9;
    caption = 'The light hangs over me. Then it goes back down the beach.'; capUntil = st.t + 3.2;
    sound('breath', .7);   // the breath she held, let go (the view sinks with it, 055zzzzz3)
    if (!seen.mama) later(1800, () => { if (st.phase === 'crawl') say('mama'); });
  }
  function done(r) {
    if (oars) { stop(oars, .6); oars = null; }
    if (typeof CRAWLRIG16 !== 'undefined') CRAWLRIG16.stop();
    if (r === 'caught') return caught();
    safe();
  }
  function safe() {
    timers++;
    st.phase = 'safe'; endT = 0; painted = 0;
    try { crouch111(false); } catch (_) {}
    api.story.crawl16 = { observed: +st.observed.toFixed(1), held: st.held, fails: st.fails, at: { x: +P.x.toFixed(2), y: +P.y.toFixed(2), z: +P.z.toFixed(2) } };
    if (!api.story.noise) api.story.noise = st.held ? 1 : 0;
    const N = night();
    if (N) { N.sting('sting-safe'); N.bed('', { fall: 3 }); N.dread = .2; }
    glideFrom(1.6);
    isl.setStage(stageTrees, .66, true);
    api.scene('The trees', 'Lisuna', 'Bark at my back. My hands won’t stop shaking.\n\nThey didn’t see me.' + (st.watched ? ' And I know where they mean to take the boat.' : ''), 'guard', []);
    api.direct({ input() {}, tick: safeTick, key: () => false, locked: () => true });
  }
  function safeTick(dt) {
    endT += dt; st.t += dt;
    if (endT < 3.4) return;
    api.direct(null);
    night()?.hold('');
    finish();
    api.decide(st.observed >= 4);
    isl.setStage(stageTrees, .66, true);   // decide's scene ('The way home') would put the old coast shot back
  }
  function caught() {
    timers++;
    st.phase = 'caught'; st.fails++; endT = 0;
    try { crouch111(false); } catch (_) {}
    const N = night();
    if (N) { N.stopAll(.25); N.hold('crawl16'); N.dread = .9; N.beat(1); }
    sound('adonde', 1.2, pan(alvX || landX, alvZ || landZ)); sound('ratchet', .9);
    glideFrom(.7);
    isl.setStage(stageCaught, .66, true);
    api.direct(null);
    api.scene('Mission failed', 'The landing', st.caught === 'moved'
      ? 'I moved. The lantern swings round onto me. Álvaro is already running up the sand, and the bow is wound.'
      : 'The light stops on me and stays. Boots in the sand, fast. A hand in my hair.', 'fear', [
      ['Retry from the tide line.', again],
      ...(st.fails >= 3 ? [['Skip the crawl · get to the trees.', skip]] : [])
    ]);
  }
  // A retry starts on the sand with the boat already rowing in: no second reveal.
  function again() {
    timers++;
    night()?.hold('crawl16');
    st.phase = 'tide'; st.t = 20; revealAt = 17; seaT = 12; st.exposure = st.observed = 0; st.caught = ''; st.watched = false; lensK = 1; G.on = false;
    for (const k of ['chain', 'took', 'wont', 'go', 'keroli', 'mama']) delete seen[k];
    isl.place(start, { x: start.x + sea0, y: start.y, z: start.z + sea1 });
    isl.setStage(stageShore, .66, true);
    api.scene('The tide line', 'Lisuna', 'The lamps. The boat. Again.', 'fear', []);
    api.direct({ input, tick, key, locked: () => true });
    down();
  }
  function skip() {
    timers++;
    api.story.noise = 1;
    isl.place(dest, start);
    api.story.crawl16 = { observed: 0, held: st.held, fails: st.fails, skipped: true, at: { x: dest.x, y: dest.y, z: dest.z } };
    night()?.stopAll(1.5); night()?.hold('');
    finish();
    api.decide(false);
    isl.setStage(stageTrees, .66, true);
  }
  function finish() { st.phase = 'done'; caption = ''; setTimeout(unload, 4000); }
  // At the tide line, standing: the lamps on the tide cue's cut, the offer, the drop, the turn.
  function tick(dt) {
    st.t += dt; if (revealAt >= 0) seaT += dt;
    if (st.phase === 'tide') {
      const N = night(), at = N ? N.time('tide') : -1;
      if (N) N.dread = Math.min(.55, .3 + .02 * st.t);
      if (revealAt < 0 && (at >= 12.5 || (at < 0 && st.t >= 12.55) || st.t >= 14.5)) reveal();
      if (revealAt >= 0 && st.t - revealAt > 1.2) say('here');
      if (revealAt >= 0 && st.t - revealAt > 2.8) offer();
      if (revealAt >= 0 && st.t - revealAt > 10.5) down();
    } else if (st.phase === 'drop') {
      dropT += dt;
      if (dropT > .45 && dropT - dt <= .45) say('look');
      if (dropT >= 2.75) crawl();
    }
  }
  function input(b, prev) { if (st.phase === 'tide' && st.offered && b[0] && !prev[0]) down(); }
  function key(e) {
    if (st.phase === 'tide' && st.offered && (e.key === 'Enter' || e.code === 'Space') && !e.repeat) { down(); return true; }
    return st.phase === 'drop' || e.code === 'KeyC';
  }
  // 055zzz6 hands the landing over. False when this can't run (no path home on this island): the old covers play.
  function play(a, resume) {
    try {
      if (!st.on || !a?.island?.site || !a.island.travelTo) return false;
      api = a; isl = a.island; st.fails = 0; st.lit = false; oars = null; G.on = false;
      LANTERN.glow.c = typeof K117 !== 'undefined' ? K117.glass : [1, .8, .5];
      for (const k in seen) delete seen[k];
      geometry();
      if (!dest || Math.hypot(dest.x - start.x, dest.z - start.z) < 6) return false;
      load();
      tide(resume);
      return true;
    } catch (e) { st.err = e.message; return false; }
  }
  function trace() {
    return { phase: st.phase, t: +st.t.toFixed(2), exposure: +st.exposure.toFixed(3), observed: +st.observed.toFixed(2), held: st.held, fails: st.fails,
      progress: +st.progress.toFixed(3), speed: +st.speed.toFixed(2), vmax: +st.vmax.toFixed(2), inPool: +st.inPool.toFixed(2), facing: +G.facing.toFixed(2), landed: st.landed,
      gil: [+G.x.toFixed(1), +G.z.toFixed(1), +G.v.toFixed(2)], said: st.said, loads: st.loads, played: st.played, caught: st.caught, revealAt,
      seaT: +seaT.toFixed(2), lens: +lensK.toFixed(3), offered: st.offered, start, dest, err: st.err,
      glide: { t: +GLIDE.t.toFixed(2), dur: GLIDE.dur, gap: +GLIDE.gap.toFixed(3), done: GLIDE.done, age: GLIDE.age } };
  }
  return { play, trace, state: st, lines: LINES };
})();
