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
   Other ways off the beach (Jessie, 24 Dec: "I definitely want it to be where you crawl away but the spawn points of the
   shore are random so you should also be able to swim, run, and climb"). It always starts on her belly; from there the
   shore she is on decides (WAYS below; docs/LANDING-CRAWL.md, "Four ways off the beach"):
   - crawl: as above. B / C gets her up, and down again.
   - feet: a walk, or a run once L3 is pressed (her breath runs out; 055zzzzzzzj). In plain sight of the men a standing figure is seen fast.
   - water: walking or crawling into the sea she wades, then swims (SW119, 038), only her head out; hold B / C to go under,
     where nobody sees her, for as long as her breath lasts. The sailors can't follow her out of their depth.
   - rock: A at a face too steep to walk, and she climbs it hand over hand (CLIFF16, 055zzzzz4). They can't follow that either.
   Seen while she is up, swimming or on the rock, it is a chase instead of an arrest: Gil with the lantern and Samuel come
   after her, the boat rows harder if it is still out, and one bolt comes from the boat (a crank-wound bow is not wound twice
   in time). She loses them by being out of their sight for a few seconds: far off, behind the land, flat on her belly in
   the dark, or under water. The trees are one way out; so is any place on land well away from the boat where nobody can see
   her and from where she can walk home. Where and how she got away goes with her (story.crawl16.way, wet, seen).
   Hooks: called by 055zzz6 (the woods lost, and "Follow her tracks to the tide line."); island.setStage for the tide line,
   the drop, the trees and the capture; island.travelTo for the crawl (from, actor, cast, tick, pace, noJump); 055zzz6's
   direct() holds B and C (no standing up) and A (no jump) while she is down; 055zzzzx lists the leg as a mission.
   Save: the checkpoint leg 'crawl16' at the tide line (an old save never has it); story.crawl16 = {observed, held, fails,
   at, way, wet, seen} (optional): at is where she got away (i: how far along the path home the trees are), so the walk home
   (lamp) starts there.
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
    shackles: SFX + 'shackles.mp3', oars: SFX + 'oars.mp3', ratchet: SFX + 'ratchet.mp3', creak: SFX + 'creak.mp3',
    grip: 'audio/sfx/step-stone.mp3', boot: 'audio/sfx/step-sand.mp3', swish: 'audio/sfx/swish.mp3', rock: 'audio/sfx/stone-impact.mp3', splash: 'audio/sfx/splash-entry.mp3' };
  // Each take brought part way to -20 LUFS (her whispers sit at -29 to -18 LUFS; the men's shouts at -14).
  const LOUD = { look: 1.52, here: 1.49, took: 1, chain: 1.63, wont: .89, mama: 1.29, keroli: 1.82, go: 1.13, breath: 1.64, hold: 1.55,
    quien: .36, adonde: .42, heart: 1, sand1: .62, sand2: .62, sand3: .62, sand4: .62, chains: .8, shackles: 1.1, oars: .9, ratchet: .7, creak: .7,
    grip: .8, boot: .9, swish: 1, rock: .8, splash: .8 };
  const SAND = ['sand1', 'sand2', 'sand3', 'sand4'];
  const PROGRESS = [[.15, 'chain'], [.40, 'took'], [.65, 'wont'], [.88, 'go']];
  const HINT = { crawl: 'Crawl to the trees · lie still when the light comes near · B / C get up', held: 'Don’t move.',
    feet: 'On your feet they can see you · L3 / Shift · Run · B / C get down', wade: 'Go deeper and swim · only your head shows',
    swim: 'Swim · only your head shows · hold B / C to go under', wide: 'The boat is coming in · swim wide of it, or go under', under: 'Under water · let go of B / C to breathe',
    climb: 'Climb with the left stick · B / C let go', tired: 'My arms are going · get to a ledge',
    rock: 'Rock ahead · A / Space climb it', sea: 'Deep water ahead · swim out of the light · B / C get up',
    chase: 'They’ve seen you · run, swim or climb · get out of their sight', bow: 'The bow is up · don’t stop' };
  const GOAL = { crawl: 'Crawl to the trees', away: 'Get away from the shore', chase: 'Lose them' };
  const ROWERS = [['Samuel', .36, true], ['Diego', .62, true], ['Gil', .16, false], ['player', .86, false]];
  // [S] A lantern of the time: a candle behind horn panes, carried by its ring; it lights a few metres round the man.
  const LANTERN = { m: 'lantern', hand: 'r', off: [0, -.04, 0], upright: true, grip: .3, s: .72, glow: { dy: .22, s: .62, c: null } };
  const RADIUS = 5.5, WARM = [1, .62, .3], CAUGHT_LIGHT = [1, .7, .4];
  // Fixed option objects, mutated per frame; c117Cast copies them into its own entry.
  const O = { me: { k: 0, pinEye16: 1e-3, pinLow16: 0, pinBack16: .205 }, gil: { held: LANTERN, mvf: 0, anim: 0, spd: 0, look: 0 }, alv: { hat: true, look: 0 },
    row: { look: 0 }, boatGil: { held: LANTERN }, boatAlv: { hat: true, look: .5 }, over: { hat: true, k: 1 }, lamp: { held: LANTERN, look: -.2 },
    feet: { chase16: true, spd: 0, anim: 0, mvf: 0, k: 0 }, swim: { k: 0, chase16: false }, climb: { k: 0, chase16: false }, sam: { mvf: 0, anim: 0, spd: 0 } };
  const PT = [0, 0, 0];
  const st = { on: true, phase: '', t: 0, exposure: 0, observed: 0, held: 0, fails: 0, progress: 0, speed: 0, vmax: .35, said: '', err: null,
    loads: 0, played: 0, cT: 0, cool: 0, inPool: 0, landed: false, caught: '', lines: 0, watched: false, offered: false, lit: false, back: .49,
    stroke: -1 };   // stroke: a test pins the arms there (0.25 the left hand reaching, 0.75 the right); -1 follows the crawl
  // The way she is going (crawl, feet, wade, swim, climb) and what goes with it. up: B / C has her on her feet; los: a man
  // has a clear line to her; lost: how long nobody has; aim and shot: the one bolt; hid: how long she has been out of sight
  // far from the boat; hp: what she came to the shore with (a retry gives it back).
  const W = { px: 0, py: 0, pz: 0, mv: 0, way: 'crawl', up: false, dive: false, keyC: false, los: false, lost: 0, eyeT: 0, aim: 0, shot: false, hid: 0, hidT: 0, sight: 0, lookT: 0, rock: false, sea: false,
    hp: 100, wet: false, rush: false, boat: false, cl: 0, lx: 0, ly: 0, lz: 0, live: false, leg: null, surf: null, pitchT: 0, treesI: 0, used: { crawl: 0, feet: 0, wade: 0, swim: 0, climb: 0 }, chases: 0, homes: 0, slips: 0 };
  // How far off a man can make her out in the dark, by the way she goes ([G]): her own height is what gives her away.
  const RANGE = { crawl: 6, feet: 24, wade: 11, swim: 8, climb: 15 };
  const buf = Object.create(null), seen = Object.create(null);
  // Gil on the sand: where he walks, his walk cycle, how long he has searched.
  const G = { x: 0, z: 0, yaw: 0, look: 0, v: 0, anim: 0, t: 0, on: false, back: 0, facing: 0, turn: 0, turnT: 0, stuck: 0, back16: false };
  // Samuel, who runs with Gil when she is seen; he walks back to the bow after.
  const M2 = { x: 0, z: 0, yaw: 0, look: 0, v: 0, anim: 0, on: false, turn: 0, stuck: 0, turnT: 0 };
  let api = null, isl = null, loading = null, site = null, start = null, dest = null, landX = 0, landZ = 0;
  let sea0 = 0, sea1 = 1, side0 = 1, side1 = 0, angle = 0, trees = 0;
  let seaT = 0, revealAt = -1, stroke = 0, lastHalf = 0, sandN = 0, beatT = 0, breathT = 3, creakT = 6, chainT = 9, oars = null;
  let caption = '', capUntil = 0, dropT = 0, endT = 0, lensK = 1, alvX = 0, alvZ = 0, timers = 0, me = null, hx = 0, hy = 0, hz = 0;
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
  function sound(k, gain, pan, loop, at, len) {
    const b = buf[k];
    if (!b || typeof AC === 'undefined' || !AC || AC.state !== 'running' || !S.volume || !master) return null;
    try {
      const s = AC.createBufferSource(); s.buffer = b; s.loop = !!loop;
      const g = AC.createGain(); g.gain.value = gain * (LOUD[k] || 1);
      s.connect(g);
      if (pan && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); p.connect(master); }
      else g.connect(master);
      if (len) s.start(0, at || 0, len); else s.start();   // at, len: one step out of a file that holds several
      st.played++;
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
    // That spot has to be dry: on some islands the path home crosses an inlet (island 675016202: 3.6 m of water where the
    // trees should be, and the marker had her swimming in circles). Then it is the last dry spot before the water, from 9 m
    // of path, or the first one past it.
    const dry = p => Math.max(p.y, c117Gy(p.x, p.z)) > W117() - .25;
    let acc = 0, j = k, hit = -1, near = -1, past = -1;
    while (j > 0 && hit < 0 && (acc < 22 || (near < 0 && past < 0 && acc < 70))) {
      acc += Math.hypot(pts[j].x - pts[j - 1].x, pts[j].z - pts[j - 1].z); j--;
      if (!dry(pts[j])) continue;
      if (acc >= 9 && acc <= 22.8) near = j; else if (acc > 22.8 && past < 0) past = j;
      if (acc >= 12 && typeof treeCanopies !== 'undefined') for (const tr of treeCanopies) if (Math.abs(tr.x - pts[j].x) < 3 && Math.abs(tr.z - pts[j].z) < 3 && Math.hypot(tr.x - pts[j].x, tr.z - pts[j].z) < 2.6) { hit = j; break; }
    }
    if (hit < 0) j = near >= 0 ? near : past >= 0 ? past : j;
    const q = pts[j] || { x: sx - sea0 * 18, y: start.y, z: sz - sea1 * 18 };
    dest = { x: q.x, y: q.y, z: q.z };
    W.treesI = Math.max(0, pts.length - 1 - j);   // the trees' place on the path home, counted from the shore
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
    const W0 = W117() - .55;
    let look = c117Yaw(P.x - alvX, P.z - alvZ) - heading; look = wrap(look);
    O.alv.look = clamp(look * .35, -.5, .5) + .15 * Math.sin(t * .4);
    c117Cast('player', alvX, Math.max(c117Gy(alvX, alvZ), W0), alvZ, heading + clamp(look, -.9, .9) * .55, 'watch', O.alv);
    for (let i = -1; i <= 1; i += 2) {
      const x = start.x + sea0 * 3.6 + side0 * .85 * i, z = start.z + sea1 * 3.6 + side1 * .85 * i;
      if (i < 0 && M2.on) {
        O.sam.mvf = M2.v > .05 ? 1 : 0; O.sam.anim = M2.anim; O.sam.spd = M2.v;
        c117Cast('Samuel', M2.x, Math.max(c117Gy(M2.x, M2.z), W0), M2.z, M2.yaw, null, O.sam); continue;
      }
      O.row.look = .25 * Math.sin(t * .3 + i);
      c117Cast(i < 0 ? 'Samuel' : 'Diego', x, Math.max(c117Gy(x, z), W0), z, heading, 'watch', O.row);
    }
    O.gil.mvf = G.v > .05 ? 1 : 0; O.gil.anim = G.anim; O.gil.spd = G.v; O.gil.look = .2 * Math.sin(t * .9);
    const gy = Math.max(c117Gy(G.x, G.z), W0);
    c117Cast('Gil', G.x, gy, G.z, G.look, 'lantern16', O.gil);
    // The lantern's light: held up at his right, a pool of a few metres on the sand round him.
    c117Light(G.x - Math.sin(G.look) * .35 + Math.cos(G.look) * .3, gy + 1.55, G.z - Math.cos(G.look) * .35 - Math.sin(G.look) * .3, RADIUS + 1, WARM, 1.15, true);
  }
  // A man running after her, over the ground as it is: he goes round what he can't step up, and stops at deep water, a drop
  // or a rock face. [S] most sailors of the time could not swim (docs/LANDING-CRAWL.md); [G] the speeds: a run of hers
  // (about 7 m/s here, for some six seconds of breath) leaves them behind; once she is winded they gain on her.
  const TURNS = [0, .5, -.5, 1, -1, 1.5, -1.5];
  function open(x0, z0, a, r, back) {   // back: only down what he can step up again
    const x = x0 - Math.sin(a) * r, z = z0 - Math.cos(a) * r, y0 = c117Gy(x0, z0), y = c117Gy(x, z), up = .8 * r + .15;
    return y - y0 < up && y - y0 > (back ? -up : -2) && W117() - y < .95 && !pk119Blocked(x, y + .5, z, .2, 1);
  }
  function pursue(m, dt, tx, tz, speed, near) {
    const dx = tx - m.x, dz = tz - m.z, d = Math.hypot(dx, dz) || 1, a = c117Yaw(dx, dz);
    if ((m.turnT -= dt) <= 0) {   // which way is open, five times a second
      m.turnT = .2; let k = 0;
      while (k < TURNS.length && !(open(m.x, m.z, a + TURNS[k], .7, m.back16) && open(m.x, m.z, a + TURNS[k], 1.3, m.back16))) k++;
      m.stuck = k === TURNS.length ? 1 : 0; m.turn = m.stuck ? 0 : TURNS[k];
    }
    const go = d > near && !m.stuck ? speed : 0;
    m.v += (go - m.v) * Math.min(1, dt * 4);
    if (m.v > .05 && open(m.x, m.z, a + m.turn, .3)) { const s = Math.min(m.v * dt, d); m.x -= Math.sin(a + m.turn) * s; m.z -= Math.cos(a + m.turn) * s; }
    const half = Math.floor(m.anim / Math.PI); m.anim += dt * (m.v < 1.2 ? 7 * m.v : 12 * Math.min(1.6, m.v / 4.6));
    if (Math.floor(m.anim / Math.PI) !== half && m.v > 1.5) { sound('boot', .9 * far(m.x, m.z, 7), pan(m.x, m.z), false, Math.floor(Math.random() * 5) * .468, .44); }
    m.yaw += wrap(a + (go ? m.turn : 0) - m.yaw) * Math.min(1, dt * 7); m.look = m.yaw;
    return d;
  }
  // The way he came, a spot every metre or so (24 Dec 2026): he turns round and goes back along it. Going straight for the
  // beach he could be stopped by the first rock, and then he stood where he had called to her, over the place she starts
  // from, with the lantern on her for good (island 606549722 in the test).
  const TRAIL = new Float32Array(2 * 48); let trailN = 0, trailD = 1;
  function drop16() {
    const o = trailN * 2; if (trailN && Math.hypot(G.x - TRAIL[o - 2], G.z - TRAIL[o - 1]) < trailD) return;
    if (trailN === 48) { for (let i = 1; i < 24; i++) { TRAIL[i * 2] = TRAIL[i * 4]; TRAIL[i * 2 + 1] = TRAIL[i * 4 + 1]; } trailN = 24; trailD *= 2; return; }
    TRAIL[o] = G.x; TRAIL[o + 1] = G.z; trailN++;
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
      if (!G.on) { G.on = true; G.x = landX; G.z = landZ; G.yaw = angle + Math.PI; G.t = 0; G.back = 0; trailN = 0; trailD = 1; drop16(); }
      G.t += dt;
      if (st.phase === 'chase') {
        G.back16 = false; pursue(G, dt, P.x, P.z, 5.2, .6); drop16();
        if (!M2.on) { M2.on = true; M2.x = start.x + sea0 * 1.6 - side0 * .85; M2.z = start.z + sea1 * 1.6 - side1 * .85; M2.yaw = angle + Math.PI; M2.v = 0; M2.turnT = 0; }
        pursue(M2, dt, P.x, P.z, 5.9, .6);
        lantern(); return;
      }
      if (M2.on && pursue(M2, dt, landX - side0 * .85, landZ - side1 * .85, 1.5, .5) < .7) M2.on = false;
      let tx, tz, v = .35, stopAt = .25; const held = st.phase === 'held', home = !held && (G.back > 0 || trailN > 1);
      if (held) { tx = P.x; tz = P.z; v = .8; stopAt = 3.1; }
      else if (home) {
        G.back -= dt; while (trailN > 1 && Math.hypot(G.x - TRAIL[trailN * 2 - 2], G.z - TRAIL[trailN * 2 - 1]) < .45) trailN--;
        tx = TRAIL[trailN * 2 - 2]; tz = TRAIL[trailN * 2 - 1]; v = .6;
      } else {
        // [G] A slow search of the beach above the landing: 2 to 9 m up it and 5 m either side, out and back.
        const d = 2 + 3.5 * (1 - Math.cos(G.t * .18)), w = 5 * Math.sin(G.t * .27);
        tx = landX - sea0 * d + side0 * w; tz = landZ - sea1 * d + side1 * w;
      }
      const dx = tx - G.x, dz = tz - G.z, dd = Math.hypot(dx, dz), a = c117Yaw(dx, dz); G.back16 = true;
      if (home) {   // back over ground he has already walked, so nothing there can stop him
        G.v += ((dd > stopAt ? v : 0) - G.v) * Math.min(1, dt * 3); G.turn = 0;
        if (dd > .01 && G.v > .01) { const k = Math.min(1, G.v * dt / dd); G.x += dx * k; G.z += dz * k; G.anim += dt * 7 * G.v; }
      } else { const y0 = G.yaw; pursue(G, dt, tx, tz, v, stopAt); G.yaw = y0; if (held) drop16(); else { trailN = 0; drop16(); } }
      const want = held || dd < .4 && trailN < 2 ? c117Yaw(P.x - G.x, P.z - G.z) : a + G.turn;
      G.yaw += wrap(want - G.yaw) * Math.min(1, dt * (held ? 4 : 2));
      // He looks left and right as he walks, holding the lantern out.
      G.look = G.yaw + (st.phase === 'held' ? 0 : .5 * Math.sin(G.t * .7));
    }
    lantern();
  }
  function lantern() {
    const ex = P.x - G.x, ez = P.z - G.z, d = Math.hypot(ex, ez) || 1;
    // Under water, or up on the rock out of its reach, his light does not find her.
    st.inPool = W.live && W.dive && P.headWater ? 0 : clamp(1 - Math.hypot(d, (P.y - c117Gy(G.x, G.z)) * .8) / RADIUS, 0, 1);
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
  // The sea: a quiet breaststroke, head up. The arms go out ahead together, sweep wide and under, and fold back in; the legs
  // draw up and kick with them. k is SW119's own stroke, so what she sees is what moves her.
  C117_POSE.swim16 = (A, D, k, t) => {
    const out = ease(k / .3) * (1 - ease((k - .42) / .3)), sweep = ease((k - .32) / .26) * (1 - ease((k - .68) / .22)), kick = ease((k - .1) / .2) * (1 - ease((k - .5) / .35));
    if (!A.legs) A.legs = LEGS16;
    A.P0[0] = .15; A.P0[1] = -1.38; A.P0[2] = 0; A.P0[3] = 0;
    A.T1[0] = .2; A.T1[1] = 0; A.T1[2] = 0; A.H1[0] = .9; A.H1[1] = 0; A.H1[2] = 0;
    A.la = A.ra = 1.75 + .85 * out + .1 * sweep; A.lf = A.rf = 1.5 - 1.25 * out - .9 * sweep; A.lz = .1 - 1.0 * sweep; A.rz = -.1 + 1.0 * sweep;
    A.legs[0] = A.legs[2] = .1 + .5 * (1 - kick) * (1 - out); A.legs[1] = A.legs[3] = -.15 - 1.1 * (1 - kick) * (1 - out);
  };
  try { HANDMOTION16.table.swim16 = { l: 'flat', r: 'flat', w: null, clip: '', amp: 0, shake: .1, roll: Object.freeze([-1.3, 1.3]) }; } catch (_) {}
  const SWIMS = { mode: 'tread', ph: 0, t: 0, s: null, native: 1, tilt: 0, eye: [0, 0, 0], seen: 0 };
  function actor() {
    if (W.way === 'climb' && CLIFF16.a.on) {   // against the rock, whichever way she looks
      const q = CLIFF16.seat(); O.climb.k = CLIFF16.a.ph % 1; me = c117Cast('Lisuna', q.x, q.y, q.z, CLIFF16.a.yaw, 'climb16', O.climb); return;
    }
    // Her stroke is 055zzzzzz7's: the breaststroke with nothing over the water but her head, long pulls when she is under.
    if (W.way === 'swim' && HH.strokes16?.on) {
      SWIMS.mode = SW119.mode === 'tread' ? 'tread' : P.headWater ? 'under' : 'breast'; SWIMS.ph = SW119.ph; SWIMS.t = SW119.t; SWIMS.tilt = HH.strokes16.tilt();
      O.swim.swimmer16 = SWIMS; me = c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, null, O.swim); return;
    }
    if (W.way === 'swim') { O.swim.k = SW119.ph; me = c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, 'swim16', O.swim); return; }
    if (W.way !== 'crawl') {
      const sp = Math.hypot(P.vx, P.vz), f = O.feet; f.spd = sp; f.anim = P.bob * 1.8; f.mvf = f.k = Math.min(1, sp / 2.4);
      me = c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, null, f); return;
    }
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
    FROM.since++;
    cast(seaT);
    const L = h.lens, go = st.phase === 'crawl' || st.phase === 'held' || st.phase === 'chase';
    if (go && W.way === 'crawl') { lower(L); if (me) seat(L); }
    else if (go && L) {
      // In the water her eyes ride just over it, or under it with her when she dives (eyes() knows only the ground).
      const s = W.surf;
      if (s != null && (W.way === 'swim' || W.way === 'wade')) {
        const top = s + .17 + .03 * Math.sin(st.t * 1.3);
        if (!P.headWater || L.y > s - .1) L.y = W.dive && P.headWater ? Math.min(L.y, s - .22) : Math.max(L.y, top);
      }
      if (W.way === 'swim' && me && me.swimmer16 && SWIMS.seen) { me.x = L.x - SWIMS.eye[0]; me.y = L.y - SWIMS.eye[1]; me.z = L.z - SWIMS.eye[2]; }   // where her drawn eyes were a frame ago
      else if (W.way === 'swim' && me) { me.x = L.x + Math.sin(me.yaw) * EYE_F; me.z = L.z + Math.cos(me.yaw) * EYE_F; me.y = L.y - EYE_U; }
      // On the rock the lens is at her eyes a little back from it, so the stone and her hands are in front of them. Eased in
      // and out (W.cl), so taking hold and standing up are no cut.
      if (W.way === 'climb' && CLIFF16.a.on) { const q = CLIFF16.seat(); W.lx = q.ex - L.x; W.ly = q.ey - L.y; W.lz = q.ez - L.z; }
      if (W.cl > .01) { L.x += W.lx * W.cl; L.y += W.ly * W.cl; L.z += W.lz * W.cl; }
    }
    if (typeof CRAWLRIG16 !== 'undefined') CRAWLRIG16.lens = h.lens;
    if (h.lens && go && !st.cam3) fromEyes(h.lens);
    if (st.cam3 === 'fp' && me) me.eyes16 = false;
    else if (st.cam3 && me) {
      me.eyes16 = false;
      const sx = Math.cos(P.yaw), sz = -Math.sin(P.yaw), low = W.way === 'crawl', y = low ? c117Gy(me.x, me.z) : me.y + .8;
      if (!low) {   // up, in the water or on the rock: from further round behind her
        eye.x = me.x; eye.y = y + .2; eye.z = me.z;
        h.camera(me.x + sx * 2.3 + Math.sin(P.yaw) * 1.7, y + .8, me.z + sz * 2.3 + Math.cos(P.yaw) * 1.7, eye); return;
      }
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
  // frame of the new scene is from it (0 with no cut), glide.since how many crawling frames were drawn after it (0: it is the last one).
  // Reduce Motion cuts, as before.
  const FROM = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, ok: false, at: 0, since: 0 }, GLIDE = { t: -1, dur: 1, gap: -1, last: 0, done: 0, age: -1, since: -1 };
  function fromEyes(L) { FROM.x = L.x; FROM.y = L.y; FROM.z = L.z; FROM.yaw = L.yaw; FROM.pitch = L.pitch; FROM.ok = true; FROM.at = performance.now(); FROM.since = 0; }
  function glideFrom(dur) {
    GLIDE.t = FROM.ok && !S.reduce ? 0 : -1; GLIDE.dur = dur; GLIDE.gap = -1; GLIDE.last = 0;
    GLIDE.age = FROM.ok ? Math.round(performance.now() - FROM.at) : -1; GLIDE.since = FROM.ok ? FROM.since : -1; FROM.ok = false;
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
    st.exposure = st.observed = st.held = 0; st.caught = ''; st.watched = false; st.offered = false; st.landed = false; W.hp = P.hp;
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
  // Jessie, 26 Dec 2026: the caption is only what somebody says. The lamps, the boat and the drop are there to be seen; without the acted scenes (055zzzzzzl) the old words come back.
  function caption16(who, text) { const say = !HH.acted16 || who; api.el('small').textContent = say ? who || 'Lisuna' : ''; api.el('p').textContent = say ? text : ''; }
  function reveal() {
    revealAt = st.t; seaT = 0;
    const N = night();
    if (N) { N.cut('tide'); N.sting('boat'); N.dread = .62; N.beat(1); }
    sound('creak', .7, pan(start.x + sea0 * 26, start.z + sea1 * 26));
    caption16('', 'Lamps. Out on the water. Then a boat under them, rowing in.\n\nMen.');
  }
  function offer() {
    if (st.phase !== 'tide' || st.offered) return;
    st.offered = true;
    if (HH.acted16) caption16('Lisuna', '“' + LINES.here + '”'); else api.el('p').textContent += '\n\n“' + LINES.here + '”';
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
    caption16('', st.t - revealAt > 9.5 ? 'My legs fold before I tell them to. Sand in my mouth.' : 'Down. Belly to the sand.');
    sound('sand1', .9); sound('sand3', .7);
    const N = night();
    if (N) { N.bed('crawl'); N.layer('crawl-tension', .12); }
  }
  // The crawl leg: from the tide line to the trees, on the stick.
  function crawl() {
    timers++;
    ways(true);
    st.phase = 'crawl'; st.exposure = 0; st.cT = 0; st.cool = 3; stroke = 0; lastHalf = 0; beatT = .4; breathT = 2.5; creakT = 6; chainT = 10;
    if (typeof CRAWLRIG16 !== 'undefined') CRAWLRIG16.reset();
    try { crouch111(true); } catch (_) { CB.crouch = true; }
    if (!oars && !st.landed) oars = sound('oars', .55 * far(start.x + sea0 * range(), start.z + sea1 * range(), 12), pan(start.x + sea0 * 20, start.z + sea1 * 20), true);
    api.travel('crawl16', dest, { from: { x: P.x, y: P.y, z: P.z }, pace: .42, noJump: true, goal: GOAL.crawl, hint: HINT.crawl, tod: .66,
      reach: 1.7, actor, cast: crawlCast, tick: crawlTick, hold: () => st.phase === 'chase' || W.way === 'climb' }, done);   // with a man behind her, the trees are not the end of it
    P.yaw = trees; P.pitch = -.42;   // the way the drop turned her (no snap to the path's first step), her hands in view
  }
  // ---------- four ways off the beach ----------
  // Everything the leg borrows (the climb, the dive, the way she stands) is set up here and given back here.
  function ways(on) {
    W.live = on; W.way = 'crawl'; W.up = W.dive = W.keyC = W.rush = W.shot = W.wet = false; W.lost = W.aim = W.hid = W.sight = W.eyeT = W.hidT = W.lookT = W.pitchT = W.cl = 0;
    W.rock = W.sea = W.los = false; W.leg = null; M2.on = false; M2.v = 0; W.chases = 0;
    for (const k in W.used) W.used[k] = 0;
    PK119.a = null; SW119.padB = false; SW119.flat = on; inp.down = false; SW119.o2 = 100;
    CLIFF16.on = on; CLIFF16.wet = 0; CLIFF16.a.on = false; CLIFF16.onGrip = on ? grip : null;
    if (typeof removeEventListener === 'function') { removeEventListener('keyup', keyUp, true); if (on) addEventListener('keyup', keyUp, true); }
    touch(on);
  }
  function keyUp(e) { if (e.code === 'KeyC') W.keyC = false; }
  function grip(loud) { sound('grip', .3 + .5 * loud, 0, false, Math.floor(Math.random() * 5) * .468, .44); if (loud > .8 && Math.random() < .3) sound('rock', .22, .3, false, .62, .5); }
  // On a phone with no pad: the two buttons the ways need (up, down or under; climb), over the drag that walks her.
  let pads = null;
  function touch(on) {
    if (pads) { pads.remove(); pads = null; }
    if (!on || typeof document === 'undefined' || PAD.on || !('ontouchstart' in window) && !(navigator.maxTouchPoints > 0)) return;
    const host = document.querySelector('#lisunaNight')?.parentElement; if (!host) return;
    pads = document.createElement('div'); pads.id = 'crawl16pads';
    pads.style.cssText = 'position:fixed;right:calc(14px + env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));display:flex;gap:10px;z-index:9;touch-action:none;user-select:none;-webkit-user-select:none';
    for (const [label, fn, up] of [['Up / Down', () => { if (W.way === 'swim') W.keyC = true; else stance(); }, () => { W.keyC = false; }], ['Climb', climbNow, null]]) {
      const b = document.createElement('button'); b.textContent = label;
      b.style.cssText = 'min-width:84px;min-height:52px;border-radius:12px;border:1px solid #e8d8b955;background:#0f1216b8;color:#f4e6cc;font:15px Georgia,serif;touch-action:none';
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); }); if (up) for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, up);
      pads.appendChild(b);
    }
    host.appendChild(pads);
  }
  const free = () => st.phase === 'crawl' || st.phase === 'held' || st.phase === 'chase';
  // B / C: up onto her feet, or back down on her belly. On the rock, let go.
  function stance() {
    if (!free() || W.way === 'swim' || W.way === 'wade' || PK119.a) return;
    if (W.way === 'climb') { CLIFF16.release(); return; }
    W.up = !W.up; go(W.up ? 'feet' : 'crawl');
  }
  // A on her belly: nothing on open sand; at a rock face she gets up and takes hold.
  function climbNow() {
    if (!free() || W.way !== 'crawl' && W.way !== 'feet') return;
    if (CLIFF16.begin(-Math.sin(P.yaw), -Math.cos(P.yaw), 1.25)) { W.up = true; W.pitchT = .7; go('climb'); }
  }
  // One way to another: the crouch, the crawl rig and the leg's own pace and jump go with it.
  function go(way) {
    if (way === W.way) return;
    const was = W.way; W.way = way;
    const low = way === 'crawl';
    if (CB.crouch !== low) { try { crouch111(low); } catch (_) {} CB.crouch = low; }
    if (typeof CRAWLRIG16 !== 'undefined') { if (low) CRAWLRIG16.reset(); else CRAWLRIG16.stop(); }
    if (W.leg) { W.leg.pace = low ? .42 : undefined; W.leg.noJump = low; }
    if (way === 'swim' || way === 'wade') { W.wet = true; CLIFF16.wet = 1; if (was !== 'swim' && was !== 'wade') sound('splash', way === 'swim' ? .5 : .28, 0, false, .15, 1.2); }
    if (low && was !== 'crawl') sound('sand1', .7);
  }
  // What the ground makes of her this step: on the rock, swimming, wading, or on her feet or belly as she chose.
  function whichWay() {
    const s = SW119.surf, d = s == null ? 0 : s - P.y; W.surf = s;
    const rock = CLIFF16.a.on || PK119.a && (PK119.a.kind === 'climb' || PK119.a.kind === 'wmantle' || W.way === 'climb');
    go(rock ? 'climb' : SW119.swim ? 'swim' : d > (W.way === 'wade' ? .28 : .38) && P.inWater ? 'wade' : W.up || W.way === 'climb' && !P.onGround ? 'feet' : 'crawl');
    if (W.way === 'climb' && W.pitchT > 0) { W.pitchT -= 1 / 30; P.pitch += (.3 - P.pitch) * .14; }   // she looks up for the next hold
  }
  // What lies ahead of her, for the hint: a face to climb, water deep enough to swim.
  function ahead() {
    const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), x = P.x + fx * 2.2, z = P.z + fz * 2.2;
    W.rock = CLIFF16.can(fx, fz, 1.2); W.sea = W117() - c117Gy(x, z) > 1.1;
  }
  // Whether a man has a clear line to her, and is near enough to make her out the way she is going.
  function eyesOn(mx, mz) {
    const y = P.y + (W.way === 'crawl' ? .35 : W.way === 'swim' ? 1.4 : 1.2), gy = c117Gy(mx, mz) + 1.5;
    return lawLOS(mx, Math.max(gy, W117() + 1.2), mz, P.x, y, P.z);
  }
  const under = () => W.way === 'swim' && W.dive && P.headWater;
  function look5(dMen) {
    W.los = !under() && (eyesOn(G.x, G.z) || st.landed && eyesOn(alvX, alvZ) || M2.on && eyesOn(M2.x, M2.z));
    W.sight = W.los && dMen < RANGE[W.way] ? 1 : 0;
  }
  // Seen while she is up, in the water or on the rock: they come after her.
  function chase() {
    if (st.phase === 'chase') return;
    st.phase = 'chase'; st.exposure = 1; W.lost = W.aim = 0; W.shot = false; W.chases++; W.rush = !st.landed; api.story.noise = 1;
    W.up = true; if (W.way === 'crawl') go('feet');
    const N = night(); if (N) { N.sting('sting-light'); N.layer('crawl-tension', 1); N.beat(1); }
    sound('adonde', 1.1 * far(alvX || G.x, alvZ || G.z, 16), pan(alvX || G.x, alvZ || G.z));
    caption = '“¿Adónde vas?”  Boots. They’ve seen me.'; capUntil = st.t + 2.2;
    delete seen.go; later(1500, () => { if (st.phase === 'chase') say('go'); });
  }
  function shaken() {
    st.phase = 'crawl'; st.exposure = .3; st.cool = 6; G.back = 9; W.hid = 0; W.rush = false;
    caption = W.way === 'swim' ? 'They hold the lantern over the water. It shows them the water.' : W.way === 'climb' || P.y > start.y + 4 ? 'They stop at the foot of the rock. Neither of them looks up long enough.' : 'They’ve lost me. The light goes the wrong way.';
    capUntil = st.t + 3.6; sound('breath', .7);
  }
  function chased(dt, dMen) {
    // [G] Three seconds out of their sight and they are guessing. A man within arm's reach has her. The one bolt: it is let
    // go at whoever they can see for about four seconds; it misses someone moving and does not miss someone hanging still.
    W.lost = W.sight ? Math.max(0, W.lost - 2 * dt) : W.lost + dt;
    if (!W.sight) W.aim = Math.max(0, W.aim - dt * .3);
    else if (st.landed && !W.shot && (W.aim += dt * .3 * (1.2 - Math.min(1, Math.hypot(P.x - alvX, P.z - alvZ) / 30))) >= 1) {
      W.shot = true; const d = Math.hypot(P.x - alvX, P.z - alvZ), still = W.mv < (W.way === 'climb' ? .15 : W.way === 'crawl' ? .2 : 1.1);   // flat on her belly and moving is moving; so is heaving herself over the edge of the rock
      sound('swish', 1.1, pan(alvX, alvZ)); sound(W.way === 'swim' || W.way === 'wade' ? 'splash' : 'rock', .9, .35, false, .15, .6);
      if (still && d < 18 && eyesOn(alvX, alvZ)) { st.caught = 'bolt'; return; }
      caption = W.way === 'climb' ? 'A bolt cracks off the rock beside my hand.' : W.way === 'swim' || W.way === 'wade' ? 'Something hits the water where I was.' : 'A bolt goes into the sand ahead of me.';
      capUntil = st.t + 2.8; night()?.beat(1);
      later(1200, () => { if (st.phase === 'chase') sound('ratchet', .9 * far(alvX, alvZ, 12), pan(alvX, alvZ)); });
    }
    const near = Math.min(st.landed ? Math.hypot(P.x - G.x, P.z - G.z) + Math.max(0, Math.abs(P.y - c117Gy(G.x, G.z)) - 1.4) * 9 : 99, M2.on ? Math.hypot(P.x - M2.x, P.z - M2.z) + Math.max(0, Math.abs(P.y - c117Gy(M2.x, M2.z)) - 1.4) * 9 : 99);
    if (near < 1.1 && !under()) st.caught = 'run';
    else if (W.lost > 3.2) shaken();
  }
  // Away: on land well off from the boat, nobody has been able to see her for a while, and she can walk home from there.
  function away(dt) {
    if ((W.hidT -= dt) > 0) return false;
    W.hidT = .5;
    if (!P.onGround || W.way !== 'crawl' && W.way !== 'feet' || Math.hypot(P.x - landX, P.z - landZ) < 15 || Math.hypot(P.x - G.x, P.z - G.z) < 11) { W.hid = 0; return false; }
    let hidden = !eyesOn(alvX, alvZ) && !eyesOn(G.x, G.z);
    // [G] or the dark hides her: a man holding a lantern is dazzled by it, and past 26 m he can't make out someone the light
    // doesn't reach, on black sand at night. So a long swim ends on an open beach too, not only behind a rock.
    if (!hidden && st.exposure < .02 && Math.hypot(P.x - alvX, P.z - alvZ) > 26 && Math.hypot(P.x - G.x, P.z - G.z) > 26) hidden = true;
    if (!hidden && typeof treeCanopies !== 'undefined') for (const tr of treeCanopies) if (!tr.felled && Math.abs(tr.x - P.x) < 2.4 && Math.abs(tr.z - P.z) < 2.4) { hidden = true; break; }
    W.hid = hidden ? W.hid + .5 : 0;
    if (W.hid < 1.5) return false;
    W.hid = 0; W.homes++;
    return !isl.canWalkHome || isl.canWalkHome(P, W.treesI);
  }
  // What would end her for good ends the scene instead: they have her (a black-out would wake her at Mateo's camp).
  { const old = damagePlayer; damagePlayer = function (n, src) {
      if (W.live && free() && P.hp - n <= 4) { st.caught = st.caught || (P.headWater || SW119.o2 <= 0 ? 'drowned' : 'fell'); P.hp = Math.max(P.hp, 5); return; }
      return old.apply(this, arguments);
    }; }
  // She carries nothing. This reads the campaign founder's body, not hers, and anything under 1 stops a run altogether
  // (001 updatePlayer): on an island whose founder was fat or thin she could not run from the men at all.
  { const old = carrySpeed78; carrySpeed78 = function () { return W.live ? 1 : old.apply(this, arguments); }; }
  // [G] A running woman puts a hand to a trunk and goes round it. Pressed against the edge of something that only catches her
  // shoulder, she slides past it, instead of stopping dead with two men behind her. A wall or a bank still stops her.
  let slipT = 0, slipS = 1;
  function slip(dt) {
    const m = Math.hypot(inp.mx, inp.mz);
    if (m < .3 || W.way !== 'feet' && W.way !== 'crawl') { slipT = 0; return; }
    const sn = Math.sin(P.yaw), cs = Math.cos(P.yaw), fx = (cs * inp.mx - sn * inp.mz) / m, fz = (-sn * inp.mx - cs * inp.mz) / m;   // where she is pushing
    if (P.vx * fx + P.vz * fz > .5) { slipT = 0; return; }
    if ((slipT += dt) < .1) return;
    for (let k = 0; k < 2; k++, slipS = -slipS) for (let d = .12; d < .7; d += .12) {
      const sx = fz * slipS * d, sz = -fx * slipS * d;
      if (coll(P.x + sx, P.y + .05, P.z + sz, P.hw, P.h)) break;                            // no room on that side
      if (coll(P.x + sx + fx * .4, P.y + .05, P.z + sz + fz * .4, P.hw, P.h)) continue;     // still caught
      const go = Math.min(d, dt * (W.way === 'crawl' ? .7 : 2.2)); P.x += fz * slipS * go; P.z -= fx * slipS * go; W.slips++; return;
    }
  }
  function crawlTick(dt, p, trail, route, progress) {
    st.t += dt; seaT += dt * (W.rush && !st.landed ? 2.4 : 1);   // seen from the boat, they pull for the beach
    W.leg = trail; whichWay();
    slip(dt);
    // how fast she is really getting anywhere, up as well as along: the climb and the heave over a ledge move her without a velocity
    { const mv = Math.min(8, Math.hypot(P.x - W.px, P.y - W.py, P.z - W.pz) / Math.max(dt, .004)); W.mv += (mv - W.mv) * Math.min(1, dt * 5); W.px = P.x; W.py = P.y; W.pz = P.z; }
    trail.busy = W.way === 'climb' || W.way === 'swim';   // not stuck: on the rock, or treading water (055zzzb)
    W.used[W.way] += dt; W.cl += ((W.way === 'climb' && CLIFF16.a.on ? 1 : 0) - W.cl) * Math.min(1, dt * 8);
    const sp = Math.hypot(P.vx, P.vz), moving = sp > .12;
    st.speed = sp; if (sp > st.vmax) st.vmax = sp;
    st.progress = route.length > 1 ? progress / (route.length - 1) : 0;
    gilWalk(dt);
    // Each pull drags sand: as each hand lands (the crawl rig, 055zzzzz2), or else two pulls a metre of ground covered.
    stroke += sp * dt;
    const half = typeof CRAWLRIG16 !== 'undefined' && CRAWLRIG16.live() ? CRAWLRIG16.plants : Math.floor(stroke * 2);
    if (W.way !== 'crawl') lastHalf = half;
    else if (half !== lastHalf) { lastHalf = half; sandN = (sandN + 1) & 3; sound(SAND[sandN], .45 + .5 * clamp(sp / st.vmax, 0, 1)); }
    const mx = G.x, mz = G.z;
    const dMen = Math.min(Math.hypot(P.x - mx, P.z - mz), st.landed ? Math.hypot(P.x - alvX, P.z - alvZ) : 99);
    const near = clamp(1 - dMen / 10, 0, 1), frac = clamp(sp / st.vmax, 0, 1), lit = st.inPool * st.inPool * G.facing;
    if ((W.eyeT -= dt) <= 0) { W.eyeT = .2; look5(M2.on ? Math.min(dMen, Math.hypot(P.x - M2.x, P.z - M2.z)) : dMen); }
    if ((W.lookT -= dt) <= 0) { W.lookT = .3; ahead(); }
    if (P.stam < 1 && W.way === 'climb') P.stam = 0;
    // The ship and its boat are in the water too: too close to them and they take her out of it.
    W.boat = false;
    if (W.way === 'swim' || W.way === 'wade') {
      const r = range(), b = st.landed ? 99 : Math.hypot(P.x - start.x - sea0 * r, P.z - start.z - sea1 * r);
      W.boat = b < 11;
      if (!under() && b < 2.4 || Math.hypot(P.x - start.x - sea0 * 38, P.z - start.z - sea1 * 38) < 8) st.caught = 'boat';
    }
    if (st.phase === 'chase') chased(dt, dMen);
    else if (st.phase === 'crawl' && W.way !== 'crawl') {
      // [G] Up, she is a shape against the sand to anyone with a clear line; the lantern makes it worse. In the water it is
      // her head and the sound of her strokes; under it, nothing. On the rock, a dark shape on a dark rock, and what falls.
      const run = P.sprint && sp > 4.6, seenK = W.los ? clamp(1.3 - dMen / 36, 0, 1) : 0;
      const push = W.way === 'swim' ? clamp(Math.hypot(inp.mx, inp.mz), 0, 1) : 0, n8 = clamp(1 - dMen / 8, 0, 1);
      const rate = under() ? -.5
        : W.way === 'feet' ? (seenK || near ? seenK * (run ? .9 : moving ? .6 : .34) + (run ? .5 : .1) * near * near + 1.8 * lit : -.25)
        : W.way === 'climb' ? (seenK * (CLIFF16.a.v > .1 ? .24 : .02) * clamp(1.4 - dMen / 20, 0, 1) + 1.4 * lit + (CLIFF16.a.v > .5 ? .22 * near * near : 0) || -.2)
        : (W.way === 'wade' ? .3 * near * near * (moving ? 1 : 0) + .2 * seenK : .8 * n8 * n8 * push) + 1.3 * lit - (push > .1 || moving ? .06 : .3);
      st.exposure = clamp(st.exposure + rate * dt, 0, 1);
      st.cool -= dt;
      if (st.exposure >= .55 && st.cool <= 0) hold(); else if (st.exposure >= .9) chase();
    } else if (st.phase === 'crawl') {
      // [G] A fast crawl is heard within about 10 m of them (the surf and the oars cover a slow one); moving where the
      // lantern lights her, while Gil looks her way, is seen fast; lying still lets it fade, unless the light is right on her.
      // Further off it also fades as she goes, slowly: from 12 m, and .08 a second past 20 m. (It used to stand still, so once
      // noticed she could crawl on for ever at 30 m without the dark ever counting as having hidden her.)
      const rate = moving ? .5 * near * near * frac * frac + 1.6 * lit * (.35 + .65 * frac) - .08 * clamp((dMen - 12) / 8, 0, 1) : .6 * lit - .3;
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
      // On her belly that is the end of it; up, swimming or on the rock she can still run for it (the swell moves a swimmer,
      // so in the water it is the stick that counts).
      const drift = W.way === 'swim' || W.way === 'wade';
      if (st.cT < 1) { hx = P.x; hz = P.z; hy = P.y; }
      else if (drift ? !under() && Math.hypot(inp.mx, inp.mz) > .3 : W.way !== 'crawl' ? Math.hypot(P.x - hx, P.y - hy, P.z - hz) > .3 : Math.hypot(P.x - hx, P.z - hz) > .25) {
        if (W.way === 'crawl') { st.exposure = 1; st.caught = 'moved'; } else chase();
      }
      // Standing in the open while they look for her, she is a matter of time.
      if (st.phase === 'held' && W.way === 'feet') { st.exposure = clamp(st.exposure + (W.los ? .16 : -.05) * dt + .5 * lit * dt, 0, 1); if (st.exposure >= .97) chase(); }
      if (st.phase === 'held' && !st.caught && st.cT >= 4.5) release();
    }
    if (st.exposure >= 1 && !st.caught && st.phase !== 'chase') { if (W.way === 'crawl') st.caught = 'seen'; else chase(); }
    if (st.caught) return 'caught';
    // In under the trees: within 3 m of the goal across the ground, near the end of the path, and not called. The goal
    // can sit up a bank or among roots she can't reach lying down (an island in the test, 23 Dec).
    if (st.phase === 'crawl' && (st.progress >= .8 || W.used.crawl < st.t * .8) && P.onGround && Math.hypot(P.x - dest.x, P.z - dest.z) < 3 && Math.abs(P.y - dest.y) < 4) return 'trees';
    if (st.phase === 'crawl' && away(dt)) return 'away';
    // Lying still, facing them, out of the light: she watches where they mean to take the boat.
    if (!moving && st.phase === 'crawl' && W.way !== 'climb' && lit < .05 && st.observed < 4) {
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
      beatT = st.phase === 'held' ? 1.1 : st.phase === 'chase' ? .4 : .8 - .28 * st.exposure;
      sound('heart', .32 + .45 * st.exposure + (st.phase === 'held' ? .25 : 0));
      night()?.beat(.45 + .55 * st.exposure);
    }
    if (moving && !(P.headWater && W.dive) && (breathT -= dt) <= 0) { breathT = st.phase === 'chase' ? 3 : 4.5 + 1.5 * Math.random(); sound('breath', .42); }
    if (oars && st.landed) { stop(oars, 1.5); oars = null; sound('creak', .8 * far(landX, landZ, 8), pan(landX, landZ)); }
    if ((creakT -= dt) <= 0) { creakT = 8 + 4 * Math.random(); sound('creak', .55 * far(mx, mz, 10), pan(mx, mz)); }
    if (st.landed && (chainT -= dt) <= 0) { chainT = 10 + 6 * Math.random(); sound(Math.random() < .5 ? 'chains' : 'shackles', .7 * far(landX, landZ, 10), pan(landX, landZ)); }
    // The look and the score tighten with it.
    const N = night();
    if (N) { N.dread = clamp(.3 + .5 * st.exposure + (st.phase === 'held' ? .15 : 0), 0, .95); N.layer('crawl-tension', .1 + .9 * st.exposure); }
    lensK += ((st.phase === 'held' ? .86 : 1 - .08 * st.exposure) - lensK) * Math.min(1, dt * 2);
    trail.lens16 = lensK;
    trail.goal = st.phase === 'chase' ? GOAL.chase : W.way === 'crawl' ? GOAL.crawl : GOAL.away;
    trail.hint = st.phase === 'held' ? HINT.held : st.t < capUntil ? caption
      : st.phase === 'chase' ? (W.aim > .45 && !W.shot ? HINT.bow : HINT.chase)
      : st.observed > .3 && st.observed < 4 && !moving ? 'Watching them · ' + Math.floor(st.observed * 25) + '%'
      : W.way === 'climb' ? (P.stam < 25 ? HINT.tired : HINT.climb) : W.way === 'swim' ? (under() ? HINT.under : W.boat ? HINT.wide : HINT.swim) : W.way === 'wade' ? HINT.wade
      : W.rock ? HINT.rock : W.sea && W.way === 'crawl' ? HINT.sea : HINT[W.way];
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
    W.end = { way: r === 'away' ? endWay() : 'trees', wet: W.wet, seen: W.chases }; const water = W.way === 'swim' || W.way === 'wade' || SW119.swim;
    ways(false); P.vx = P.vy = P.vz = 0;
    if (r === 'caught') return caught(water);
    safe();
  }
  // How she got away, for the words after: what she did last that they couldn't follow.
  function endWay() { return P.y > start.y + 3.5 && W.used.climb > 1 ? 'rock' : W.used.swim > 2 ? 'sea' : 'dark'; }
  const AWAY = {
    trees: ['The trees', 'Bark at my back. My hands won’t stop shaking.'],
    rock: ['Above the landing', 'Stone under my ribs. My fingers won’t open.'],
    sea: ['Along the shore', 'Salt in my nose. I can’t feel my feet.'],
    dark: ['Out of the light', 'I stop when my legs stop. There’s nothing behind me but the sea.'] };
  function safe() {
    timers++;
    st.phase = 'safe'; endT = 0; painted = 0;
    try { crouch111(false); } catch (_) {}
    api.story.crawl16 = { observed: +st.observed.toFixed(1), held: st.held, fails: st.fails, at: { x: +P.x.toFixed(2), y: +P.y.toFixed(2), z: +P.z.toFixed(2), i: W.treesI }, way: W.end.way, wet: W.end.wet, seen: W.end.seen };
    if (!api.story.noise) api.story.noise = st.held || W.end.seen ? 1 : 0;
    const N = night();
    if (N) { N.sting('sting-safe'); N.bed('', { fall: 3 }); N.dread = .2; }
    glideFrom(1.6);
    isl.setStage(stageTrees, .66, true);
    api.scene(AWAY[W.end.way][0], 'Lisuna', AWAY[W.end.way][1] + (W.end.seen ? '\n\nThey saw a girl run. They didn’t see where.' : '\n\nThey didn’t see me.') + (st.watched ? ' And I know where they mean to take the boat.' : ''), 'guard', []);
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
  const TAKEN = {
    moved: 'I moved. The lantern swings round onto me. Álvaro is already running up the sand, and the bow is wound.',
    seen: 'The light stops on me and stays. Boots in the sand, fast. A hand in my hair.',
    run: 'I hear him breathing before he has me. A hand in my hair, and the sand comes up.',
    bolt: 'I hear the string. Then I’m on my face, and my leg won’t do what I tell it.',
    boat: 'I come up beside an oar. A hand closes on my wrist, and pulls.',
    fell: 'My fingers open. When I can see again there’s a lantern, and a man’s boots.',
    drowned: 'I breathe in, and it’s the sea. When I can breathe again there’s sand under my face, and boots.' };
  function caught(water) {
    timers++;
    // Out of the water, or down off the rocks, she is on the sand in front of them.
    if (water || st.caught === 'drowned' || st.caught === 'boat' || st.caught === 'fell') { isl.place(start, { x: start.x + sea0, y: start.y, z: start.z + sea1 }); FROM.ok = false; }
    st.phase = 'caught'; st.fails++; endT = 0;
    try { crouch111(false); } catch (_) {}
    const N = night();
    if (N) { N.stopAll(.25); N.hold('crawl16'); N.dread = .9; N.beat(1); }
    sound('adonde', 1.2, pan(alvX || landX, alvZ || landZ)); sound('ratchet', .9);
    glideFrom(.7);
    isl.setStage(stageCaught, .66, true);
    api.direct(null);
    api.scene('Mission failed', 'The landing', TAKEN[st.caught] || TAKEN.seen, 'fear', [
      ['Retry from the tide line.', again],
      ...(st.fails >= 3 ? [['Skip the crawl · get to the trees.', skip]] : [])
    ]);
  }
  // A retry starts on the sand with the boat already rowing in: no second reveal.
  function again() {
    timers++;
    night()?.hold('crawl16');
    P.hp = Math.max(P.hp, W.hp); P.stam = 100;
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
    api.story.crawl16 = { observed: 0, held: st.held, fails: st.fails, skipped: true, at: { x: dest.x, y: dest.y, z: dest.z, i: W.treesI } };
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
  function input(b, prev) {
    if (st.phase === 'tide' && st.offered && b[0] && !prev[0]) { down(); return; }
    if (!W.live || !free()) return;
    if (b[1] && !prev[1]) stance();
    if (b[0] && !prev[0] && W.way === 'crawl') climbNow();
    W.dive = !!b[1] || W.keyC; inp.down = W.dive && W.way === 'swim'; SW119.padB = false;
  }
  function key(e) {
    if (st.phase === 'tide' && st.offered && (e.key === 'Enter' || e.code === 'Space') && !e.repeat) { down(); return true; }
    if (W.live && free()) {
      if (e.code === 'KeyC') { if (!e.repeat) { W.keyC = true; stance(); } return true; }
      if (e.code === 'Space' && !e.repeat && W.way === 'crawl') climbNow();
      return false;
    }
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
      gil: [+G.x.toFixed(1), +G.z.toFixed(1), +G.v.toFixed(2)], gilTrail: trailN, said: st.said, loads: st.loads, played: st.played, caught: st.caught, revealAt,
      seaT: +seaT.toFixed(2), lens: +lensK.toFixed(3), offered: st.offered, start, dest, err: st.err,
      way: W.way, up: W.up, wet: W.wet, los: W.los, sight: W.sight, lost: +W.lost.toFixed(2), aim: +W.aim.toFixed(2), shot: W.shot, chases: W.chases, hid: W.hid, rock: W.rock, sea: W.sea, boat: W.boat, seaward: [sea0, sea1], used: { ...W.used },
      stam: +P.stam.toFixed(0), hp: +P.hp.toFixed(0), sam: M2.on ? [+M2.x.toFixed(1), +M2.z.toFixed(1), +M2.v.toFixed(2)] : null, cliff: CLIFF16.trace(), slips: W.slips, mv: +W.mv.toFixed(2), end: W.end || null,
      glide: { t: +GLIDE.t.toFixed(2), dur: GLIDE.dur, gap: +GLIDE.gap.toFixed(3), done: GLIDE.done, age: GLIDE.age, since: GLIDE.since } };
  }
  return { play, trace, state: st, ways: W, lines: LINES };
})();
