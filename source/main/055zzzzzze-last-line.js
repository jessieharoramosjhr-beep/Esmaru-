/* ===================== [THE LAST LINE 16] BEGIN · owner claudeA · HH.lastLine16 =====================
   Jessie, 25 Dec 2026: "I want when lisuan finds alunai dead to be super emotional, she runs over there screaming and breaks down"; "I want the gameplay to have
   you tap, depending on how much you tap the bigger the reaction, if you're not loud enough ralena will not come, the crew will hear but they will already be far
   away"; "Well she's not supposed to be close to her village so she has to yell to be heard". The script: docs/scripts/lisuna/open/the-last-line.

   What it does, on any of Lisuna's free days, for a player who goes back to the black beach (no marker, no hint):
     see      from up to 24 m, with nothing between them, she calls her name the way she would any morning.
     run      nearer, she knows. The stick stays yours; she runs from a gentler push and never tires. She falls once, on both hands, and is up again.
     knees    she goes down beside her. Your eyes are hers: the ground comes up, and your hands go to her shoulder and her face.
     cry      A, tapped (or held): every tap is breath and hands. How fast and how long decides what comes out: from a whisper to her, to screaming for her mother.
              "Scream" stands in the corner for the first breaths and then it is gone. No bar, no number; nothing ever says that anything was missed.
     heard    low: nobody. Middle: the crew, a long way out; their oars stop, and then they go on. All of it: her mother.
     still    then only the sea. Twelve seconds and more. Then the pages: held by her mother, who says nothing, or alone; her own hair round the other arm; the song, to its last line;
              the shut hand; and what the player does with her.
   Cause and effect: story.strandHeard ('ralena', 'crew', ''), strandSong, strandBraid, strandCloth, strand and strandWith go into her days' own story (055zzzc), which the third morning reads.
   Not built yet: carrying her home and burying her there (LIFT16 and BURY16 are ready for it), the signs on the way down (gulls, the cord on a rock), her recorded voice, her hoarse voice that evening.
   Research: docs/BURIAL.md (rigor, eyes that don't stay shut), docs/CINEMATIC-EMOTION.md. How far a scream carries over surf is [G].
   Performance: nothing is allocated while she runs or cries; one more body in the leg's own cast. */
HH.lastLine16 = (() => {
  const L = { on: true, err: null, live: false, hold: false, ph: '', t: 0, d: 99, force: 0, peak: 0, taps: 0, heard: '', cried: 0, low: 0, spot: null, add: .072 };
  const bad = (e, w) => { L.err = w + ' ' + String(e && e.stack || e).slice(0, 300); }, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  const SEE = 24, RUN = 17, NO = 9.2, DOWN = 2.1, CREW = .4, ALL = .84;
  /* each cry needs that much behind it. Her recorded takes will be lisuna_last_05 to 10; until then the ones there are stand in where they fit */
  const CRY = [[0, 'Aulinai… wake up. Wake up.', 'soft', 2.6], [.13, 'She won’t wake up. Mom, she won’t wake up.', 'fearful', 2.7], [.32, 'Mom! Mom!', 'scream_mother', 1.7], [.48, 'Mom, I need help! It’s Aulinai!', 'combat_overwhelmed', 2.3], [.64, 'Nooo! Please wake up! Don’t do this to me!', 'scream_terror', 2.5], [ALL, 'MOM!', 'scream_mother', 2.6]];
  const snd = (k, v) => { try { effect112(k, { level: v, cooldown: 0 }); } catch (_) {} }, buzz = (a, b, ms) => { try { rumble(a, b, ms); } catch (_) {} };

  /* ---------- the words: hers low in the picture, the one button in the corner. Text only ---------- */
  let box = null, line = null, key = null, lineT = 0, keyT = 0;
  function ui() {
    if (box) return; box = document.createElement('div'); box.id = 'last16'; box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:Georgia,"Iowan Old Style",serif;color:#f6efe1;text-shadow:0 1px 2px #000,0 0 7px #000d,0 0 20px #000a';
    line = document.createElement('div'); line.setAttribute('role', 'status'); line.style.cssText = 'position:absolute;left:12%;right:12%;bottom:max(8vh,calc(env(safe-area-inset-bottom) + 20px));text-align:center;font-size:clamp(17px,3vh,25px);line-height:1.34;opacity:0;transition:opacity .22s';
    key = document.createElement('div'); key.style.cssText = 'position:absolute;right:max(4.5vw,env(safe-area-inset-right));bottom:max(5vh,calc(env(safe-area-inset-bottom) + 14px));display:flex;align-items:center;gap:.6em;font-size:clamp(16px,2.7vh,22px);opacity:0;transition:opacity .8s';
    key.innerHTML = '<span>Scream</span><i style="display:inline-grid;place-items:center;min-width:1.55em;height:1.55em;box-sizing:border-box;border-radius:1em;border:1.5px solid #f6efe1;font:700 .72em/1 system-ui,sans-serif">A</i>'; box.append(line, key); document.body.append(box);
    box.addEventListener('pointerdown', () => { L.touch = 1; });
  }
  const say = (s, sec) => { ui(); line.textContent = s; line.style.opacity = '1'; lineT = sec; L.said = s; };
  const voice = (k, urgent) => { try { HH.lisunaVoice.cue(k, urgent, true); } catch (_) {} };
  function clear() { if (!box) return; line.style.opacity = key.style.opacity = '0'; lineT = keyT = 0; box.style.pointerEvents = 'none'; }

  /* ---------- where she lies: the level, dry sand nearest to where the boat left her. The same every time ---------- */
  const B = { k: 0, x: 0, y: 0, z: 0, yaw: 0, ax: 0, az: 0 };
  function lies(s) {
    const id = s.x * 4096 + s.z; if (B.k === id) return B; B.k = id; let best = 1e9; B.x = s.x + .5; B.z = s.z + .5;
    for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = s.x + .5 + i, z = s.z + .5 + j, y = c117Gy(x, z), r = Math.hypot(i, j); if (r > 8 || typeof natCol === 'function' && (!natCol(s.x + i, s.z + j) || Math.abs(y - terrainHeights[s.x + i + (s.z + j) * SX] - 1) > .85)) continue; if (y > SEA + 10 || y < SEA + .6 || waterAt(x, y + .1, z) || !standOK(s.x + i, groundY(s.x + i, s.z + j) + 1, s.z + j)) continue;
      let slope = 0; for (let k = 0; k < 8; k++) slope = Math.max(slope, Math.abs(c117Gy(x + Math.sin(k * .7854) * .92, z + Math.cos(k * .7854) * .92) - y)); const c = r + Math.abs(y - SEA - 1.55) * .75 + slope * 18; if (c < best) { best = c; B.x = x; B.z = z; } }
    B.y = c117Gy(B.x, B.z); const q = s.sea || [0, 1], a = c117Yaw(q[0], q[1]); let least = 9; for (let k = 0; k < 8; k++) { const y = a + 1.9 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .4, X = Math.sin(y), Z = Math.cos(y), d = Math.abs(c117Gy(B.x + X * .85, B.z + Z * .85) - c117Gy(B.x - X * .85, B.z - Z * .85)) + k * .03; if (d < least) { least = d; B.yaw = y; } }
    /* along her, from the hips to the head: she lies on her back, so it is behind the way she faces */ B.ax = Math.sin(B.yaw); B.az = Math.cos(B.yaw); L.spot = B; return B;
  }
  /* the place to kneel: at her side, level with her chest, on the side you came from */
  const K = { x: 0, y: 0, z: 0, yaw: 0, x0: 0, z0: 0, yaw0: 0, pitch0: 0, n: 1 };
  function kneelAt(px, pz) { let nx = -B.az, nz = B.ax, g = 1; if ((px - B.x) * nx + (pz - B.z) * nz < 0) g = -1; K.n = g; K.x = B.x + B.ax * .46 + nx * g * .56; K.z = B.z + B.az * .46 + nz * g * .56; K.y = c117Gy(K.x, K.z) + .04; K.yaw = Math.atan2(nx * g, nz * g); K.home = 0; }

  /* ---------- her own feet, her own eyes ---------- */
  const DNA = { me: null };
  function dna(s) { const d = s.dna || (DNA.me || (DNA.me = randomDNA('f', { skin: .12 }))); if (!d.storyWear16) Object.assign(d, { storyWear16: 'Aulinai', islandBorn115: true, hhOriginalAge: 19 }); return d; }
  const LID = { dead: 1, lid: .55, jaw: .22, lx: 0, ly: 0 }, SHUT = { dead: 1, lid: 1, jaw: .1, lx: 0, ly: 0 }, HER = { who: 'Aulinai', dna: null, age: 19, x: 0, y: 0, z: 0, yaw: 0, pose: 'lastLie16', k: 0, corpse16: true, turn: .4, face: LID, pale: { uid: 19, k: ['tilt'] } };
  /* on her back, the way the boat left her: one arm flung out, the other along her side, a knee fallen outward, her head rolled to one side. (The old 'lie' is face down) */
  C117_POSE.lastLie16 = (A, D, k) => { C117_POSE.lie(A, D); const j = HER.jolt || 0; A.P0[0] = .115; A.P0[1] = 1.53; A.legs = [.10, -.34, .02, -.06]; A.la = -.06; A.lz = -1.02; A.lf = .34; A.ra = -.03; A.rz = .22; A.rf = .30; A.T1[0] = .02 + j * .05; A.T1[1] = j * .08; A.H1[0] = .10 - j * .06; A.H1[1] = HER.turn - j * .2; A.H1[2] = .06 + j * .08; };
  function body(site, shut) { const b = lies(site); HER.dna = dna(site); HER.pale.uid = HER.dna.uid ?? 19; HER.x = b.x; HER.y = b.y; HER.z = b.z; HER.yaw = b.yaw; HER.face = shut ? SHUT : LID; if (!HER.look) { HER.look = 1; try { ROT16.decay({ tid: 'body', victim: 'Aulinai', bodyDNA63: HER.dna, cx: b.x, cz: b.z, y: b.y, dayDied: Math.max(1, (dayCount || 2) - 1) }, 20); } catch (e) { bad(e, 'dead'); } } C117.cast.push(HER); }   /* a night dead: the island's own clock for the dead (055zzf) colours her */
  /* down on both knees, sitting back on her heels: k is how far down she is */
  const knees = (A, D, k) => { const q = 1 - k; A.P0[0] = D.legLen * (.29 * k + 1.0 * q); A.legs = LEG; LEG[0] = LEG[2] = 1.10 * k; LEG[1] = LEG[3] = -2.66 * k - .05 * q; }, LEG = [0, 0, 0, 0];
  /* what she sees of herself: her own knees and lap under her, and her arms out of the way, because the two hands are drawn for themselves (LIFT16) */
  C117_POSE.lastMe16 = (A, D, k) => { knees(A, D, k); A.T1[0] = -.62 * k; A.H1[0] = 0; A.la = A.ra = -1.1; A.lf = A.rf = .1; A.lz = -.1; A.rz = .1; };
  function mine() { const k = Math.max(L.low, L.dip * .8); if (k <= .02) return; for (let i = 0; i < C117.cast.length; i++) { const a = C117.cast[i]; if (!a.eyes16) continue; a.pose = 'lastMe16'; a.k = k; a.mvf = a.spd = 0; a.x += Math.sin(P.yaw) * .30 * k; a.z += Math.cos(P.yaw) * .30 * k; return; } }
  /* her mother, coming down: from the side of the houses, over whatever ground can be run on */
  const W = { ok: false, dx: 0, dz: 0, len: 0, s: 0, an: 0 }, MUM = { spd: 4.2, mvf: 1, anim: 0, look: 0 };
  function way(home) { let best = 1e9; const a0 = Math.atan2(home.x - B.x, home.z - B.z); for (let k = 0; k < 16; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .22, dx = Math.sin(a), dz = Math.cos(a); let y = K.y, c = k * .12, n = 0; for (let r = 1; r <= 22; r++) { const h = c117Gy(K.x + dx * r, K.z + dz * r); if (h < SEA + .5 || Math.abs(h - y) > 1.05) break; c += Math.max(0, Math.abs(h - y) - .35) * .6; y = h; n = r; } if (n < 6) continue; c += (22 - n) * .3; if (c < best) { best = c; W.dx = dx; W.dz = dz; W.len = n; W.ok = true; } } }
  function cast(h, q) {
    try {
      if (!L.on || !q.site || q.story.strand || Math.hypot(P.x - q.site.x, P.z - q.site.z) > 70) return; body(q.site, false); HER.jolt = L.jolt || 0; mine();
      if (L.ph === 'boat') { const dx = q.sea[0], dz = q.sea[1], r = 74 + L.t * .8, x = B.x + dx * r, z = B.z + dz * r, on = L.t < 1.1 || L.t > 4.3; if (on) L.oar = (L.oar || 0) + (L.dt || 0); const M = c117BoatAt(x, z, c117Yaw(dx, dz) + .5, L.oar || 0, on); const H = C117.LB; if (H) for (const u of [.36, .62]) { const p = c117Pt(M, [0, H.sheer(u) - .49, H.pt(u, 1, 1)[2]]); c117Cast(u < .5 ? 'Samuel' : 'Diego', p[0], p[1], p[2], c117Yaw(dx, dz) + .5 + Math.PI, on ? 'row' : 'sit', { look: 0 }); } }
      if (L.ph === 'mother' && W.ok) { const r = Math.max(.9, W.len - W.s), x = K.x + W.dx * r, z = K.z + W.dz * r; MUM.anim = W.an; MUM.mvf = r > 1 ? 1 : 0; MUM.spd = r > 1 ? 4.2 : 0; c117Cast('Mira Vale', x, c117Gy(x, z), z, c117Yaw(-W.dx, -W.dz), r > 1 ? null : 'kneel', MUM); }
    } catch (e) { bad(e, 'cast'); }
  }
  /* the lens: down to where a kneeling woman's eyes are, and everything that goes through it with the crying */
  if (HH.firstBody16?.apply) { const was = HH.firstBody16.apply; HH.firstBody16.apply = function (lens, a) { const r = was.apply(this, arguments); if (L.live && L.low + L.dip > 0) try { const t = performance.now() * .001, f = S.reduce ? 0 : L.shake; lens.y -= .60 * L.low + .52 * L.dip; lens.x -= Math.sin(P.yaw) * .10 * L.low; lens.z -= Math.cos(P.yaw) * .10 * L.low; lens.pitch += -.34 * L.dip + f * .020 * Math.sin(t * 23) + L.sob * .05; lens.yaw += f * .012 * Math.sin(t * 17.3); lens.x += f * .006 * Math.sin(t * 29); L.lx = lens.x; L.ly = lens.y; L.lz = lens.z; } catch (e) { bad(e, 'lens'); } return r; }; }
  /* and her two hands: one on her shoulder, shaking it, the other at her face; on the sand when she falls */
  const V1 = new Float64Array(3), V2 = new Float64Array(3), O = { hand: 'half', roll: .5, out: .22, back: .05, low: .2, wrist: .3, clear: false };
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    if (!L.live || !L.on || S.viewmodel === false || !(L.dip > .25 || L.low > .55)) return was.apply(this, arguments);
    const eye = P.eye; try { P.eye = L.ly - P.y; const cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), fx = -sy, fz = -cy, j = L.jolt || 0; let ax, ay, az, bx, by, bz;
      if (L.dip > .25) { O.hand = 'open'; O.roll = 1.45; O.wrist = -.7; const f = .62, g = c117Gy(P.x + fx * f, P.z + fz * f) + .03; ax = P.x + fx * f - cy * .2; az = P.z + fz * f + sy * .2; bx = P.x + fx * f + cy * .2; bz = P.z + fz * f - sy * .2; ay = by = g; }
      else { const u = ss((L.low - .55) / .45), side = (B.ax * cy - B.az * sy) > 0 ? 1 : -1; O.hand = 'half'; O.roll = 1; O.wrist = 0; const s1x = B.x + B.ax * .34, s1z = B.z + B.az * .34, y1 = B.y + .185 + j * .03, hx = B.x + B.ax * .54, hz = B.z + B.az * .54, y2 = B.y + .20;
        /* the hand nearer her head goes to her face, the other to her shoulder */ const nx = Math.sin(K.yaw), nz = Math.cos(K.yaw), S1 = V1, S2 = V2; S1[0] = s1x + nx * .13; S1[1] = y1; S1[2] = s1z + nz * .13; S2[0] = hx + nx * .11; S2[1] = y2; S2[2] = hz + nz * .11; const R = side > 0 ? S2 : S1, Q = side > 0 ? S1 : S2, x0 = P.x + fx * .2, z0 = P.z + fz * .2, y0 = L.ly - .45; ax = x0 - cy * .2 + (Q[0] - x0 + cy * .2) * u; ay = y0 + (Q[1] - y0) * u; az = z0 + sy * .2 + (Q[2] - z0 - sy * .2) * u; bx = x0 + cy * .2 + (R[0] - x0 - cy * .2) * u; by = y0 + (R[1] - y0) * u; bz = z0 - sy * .2 + (R[2] - z0 + sy * .2) * u; }
      HH.lift16.arms(ax, ay, az, bx, by, bz, HH.lift16.lit(sk, amb, fogCol), O); } catch (e) { bad(e, 'hands'); } finally { P.eye = eye; } }; }

  /* ---------- time. What it returns ends the leg ---------- */
  L.dip = L.shake = L.sob = L.jolt = 0;
  function set(ph) { L.ph = ph; L.t = 0; }
  function reset() { clear(); L.live = L.hold = false; set(''); L.force = L.peak = L.taps = L.cried = L.low = L.dip = L.shake = L.sob = L.jolt = 0; L.a = false; L.next = 0; L.cryT = 0; L.quiet = 0; L.heard = ''; W.ok = false; W.s = W.an = 0; }
  function tap() { L.taps++; L.quiet = 0; L.force = Math.min(1, L.force + L.add); L.peak = Math.max(L.peak, L.force); L.jolt = 1; L.shake = Math.min(1.4, L.shake + .16 + L.force * .3); buzz(.08 + .5 * L.force, .1 + .3 * L.force, 70 + 90 * L.force); if (L.taps > 5) keyT = Math.min(keyT, .1); }
  function cry(i) { const c = CRY[i]; L.cried = Math.max(L.cried, i + 1); L.next = i + 1; L.cryT = c[3]; say(c[1], c[3] + .3); voice(c[2], true); L.sob = i > 1 ? 1 : .35; L.shake = Math.max(L.shake, .4 + i * .22); if (i === 5) buzz(1, 1, 900); }
  function tick(dt, leg, b, held, q) {
    if (!L.on || !q.site || q.story.strand) { if (L.live) reset(); return; }
    try { return step(Math.min(dt, .1), leg, b, held, q); } catch (e) { bad(e, 'tick'); reset(); leg.freeze = false; L.on = false; return; }   /* never stuck on the beach: the old, short scene takes over */
  }
  function step(dt, leg, b, held, q) {
    const s = lies(q.site), d = L.d = Math.hypot(P.x - s.x, P.z - s.z); L.t += dt; L.dt = dt; if (lineT > 0 && (lineT -= dt) <= 0) line.style.opacity = '0'; if (keyT > 0 && (keyT -= dt) <= 0) key.style.opacity = '0';
    L.jolt *= Math.exp(-dt * 7); L.shake *= Math.exp(-dt * 2.6); L.sob *= Math.exp(-dt * 2.2);
    if (!L.live) { leg.run16 = false; if (d > SEE || Math.abs(P.y - s.y) > 7 || !lawLOS(P.x, P.y + 1.4, P.z, s.x, s.y + .4, s.z)) return; L.live = true; set('see'); say('Aulinai?', 2.4); voice('soft'); return; }
    if (L.ph === 'see') { if (d > SEE + 9) { reset(); return; } if (d < 11 || d < RUN && L.t > 1.6) { set('run'); L.hold = true; leg.run16 = true; say('Aulinai!', 1.8); voice('scream_terror', true); buzz(.2, .3, 200); } return; }
    if (L.ph === 'run' || L.ph === 'no') {
      leg.run16 = true; if (d > SEE + 14) { leg.freeze = false; reset(); return; }
      if (L.ph === 'run' && d < NO) { set('no'); say('No… no, no, no!', 2.6); voice('scream_terror', true); L.fell = 0; }
      /* she falls once, full out, and is up before you have let go */ if (L.ph === 'no' && !L.fell && L.t > .25 && d > 3.4 && Math.hypot(P.vx, P.vz) > 2) { L.fell = L.t; snd('stepSand', .8); buzz(.6, .5, 220); }
      const f = L.fell ? L.t - L.fell : 9; L.dip = f < 1.15 ? Math.min(ss(f / .24), 1 - ss((f - .52) / .6)) : 0; leg.freeze = f > .2 && f < .66;
      if (d < DOWN && f > .9) { L.dip = 0; leg.freeze = true; leg.run16 = false; kneelAt(P.x, P.z); K.x0 = P.x; K.z0 = P.z; K.yaw0 = P.yaw; K.pitch0 = P.pitch; L.home = Math.atan2(-(q.home.x - K.x), -(q.home.z - K.z)); L.seaYaw = Math.atan2(-q.sea[0], -q.sea[1]); set('knees'); snd('stepSand', .9); buzz(.5, .4, 200); }
      return; }
    leg.freeze = true; P.vx = P.vz = 0; HER.turn += (K.n * .42 - HER.turn) * (1 - Math.exp(-dt * 2.4));   /* her hand turns the face toward her */
    if (L.ph === 'knees') { const k = ss(L.t / .62); P.x = K.x0 + (K.x - K.x0) * k; P.z = K.z0 + (K.z - K.z0) * k; P.y = groundY(Math.floor(P.x), Math.floor(P.z)) + 1.02; L.low = ss((L.t - .08) / .6); look(K.yaw, -.72, 1 - Math.exp(-dt * 7)); if (L.t > 1.5) { set('cry'); ui(); key.style.opacity = '1'; keyT = 7; box.style.pointerEvents = 'auto'; L.cryT = .2; } return; }
    if (L.ph === 'cry') {
      const down = !!b[0] || held.has('Space') || held.has('Enter') || !!L.touch; L.touch = 0; if (down && !L.a) { tap(); L.downT = 0; } else if (down && (L.downT = (L.downT || 0) + dt) > .24) { tap(); L.downT = .04; }   /* held is the same as tapped */ L.a = down;
      L.quiet += dt; L.force = Math.max(0, L.force - dt * (.05 + .22 * L.force)); L.cryT -= dt;
      if (L.cryT <= 0 && L.taps && L.quiet < 1.1) { let i = -1; for (let k = 0; k < CRY.length; k++) if (L.force >= CRY[k][0] - .02) i = k; if (L.next < i) i = Math.max(L.next, i - 1); if (i === 5 && L.cried < 5) i = 4; if (i >= 0) { if (i < L.next) i = i < 2 ? Math.min(1, L.next - 1) : Math.min(L.next - 1, Math.max(2, i)); cry(i); if (i === 5) { set('last'); return; } } }
      /* small cries are for her; the big ones are for the houses, over the shoulder */ const up = L.next > 2 && L.cryT > .25 ? 1 : 0; look(up ? K.yaw + cl(wrap(L.home - K.yaw), -1.5, 1.5) * .72 : K.yaw, up ? .06 + .12 * L.force : -.74 + .1 * L.jolt, 1 - Math.exp(-dt * (up ? 3.4 : 2.6)));
      if (L.taps && L.quiet > 3.4 || !L.taps && L.t > 11 || L.t > 40) { L.heard = L.peak >= CREW && L.next > 2 ? 'crew' : ''; key.style.opacity = '0'; box.style.pointerEvents = 'none'; set(L.heard === 'crew' ? 'boat' : 'still'); }
      return; }
    if (L.ph === 'last') { look(K.yaw + cl(wrap(L.home - K.yaw), -1.5, 1.5) * .8, .2, 1 - Math.exp(-dt * 4)); L.shake = Math.max(L.shake, 1.2 * (1 - ss(L.t / 2.4))); if (L.t > 2.7) { L.heard = 'ralena'; way(q.home); key.style.opacity = '0'; box.style.pointerEvents = 'none'; set('still'); } return; }
    if (L.ph === 'boat') { look(L.seaYaw, -.02, 1 - Math.exp(-dt * 2.4)); if (L.t > 6.4) set('still'); return; }
    if (L.ph === 'still') { /* the sea. Her eyes are her own again */
      if (L.t < 2.4) look(K.yaw, -.78, 1 - Math.exp(-dt * 2)); L.sob = Math.max(L.sob, (L.cried ? .3 : .08) * Math.max(0, Math.sin(L.t * 2.6)) * Math.exp(-L.t * .12)); if (L.cried && L.t > 3.2 && !L.m1) { L.m1 = 1; say('Mom…', 2.2); voice('soft'); } if (L.cried && L.t > 7.4 && !L.m2) { L.m2 = 1; say('Aulinai is…', 2.6); }
      if (L.heard === 'ralena' && L.t > 10 && W.ok) { set('mother'); return; } const skip = L.t > 5 && (!!b[0] || held.has('Enter')) && !L.a; L.a = !!b[0] || held.has('Enter'); if (L.t > 14 || skip) return over(leg); return; }
    if (L.ph === 'mother') { W.s = Math.min(W.len, W.s + dt * 4.2); W.an += dt * 11.5; const st = Math.floor(W.an / Math.PI); if (st !== L.st) { L.st = st; snd('stepSand', .12 + .5 * (W.s / W.len)); } look(Math.atan2(-W.dx, -W.dz), -.12 - .1 * W.s / W.len, 1 - Math.exp(-dt * 2.2)); if (W.s > W.len - .95 && L.t > W.len / 4.2 + .7) return over(leg); return; }
  }
  const look = (yaw, pitch, k) => { P.yaw += wrap(yaw - P.yaw) * k; P.pitch += (pitch - P.pitch) * k; };
  function over(leg) { const h = L.heard, c = L.cried; leg.freeze = false; reset(); L.heard = h; L.cried = c; L.m1 = L.m2 = 0; return 'last16'; }

  /* ---------- the pages. Side on, from the sea, both of them (and her mother) ---------- */
  C117_POSE.lastOver16 = (A, D, k, t) => { knees(A, D, 1); const s = Math.sin(t * 1.1) * .02; A.T1[0] = -.42 + s; A.H1[0] = -.44 + s; A.la = 1.02; A.lf = .55; A.lz = -.1; A.ra = .86; A.rf = .62; A.rz = .12; };
  C117_POSE.lastSong16 = (A, D, k, t) => { knees(A, D, 1); const s = Math.sin(t * .9); A.T1[0] = -.2 + s * .035; A.T1[2] = s * .03; A.H1[0] = -.16 + s * .03; A.la = .78; A.lf = .95; A.lz = -.1; A.ra = .8; A.rf = .9; A.rz = .1; };
  C117_POSE.lastHeld16 = (A, D, k, t) => { knees(A, D, 1); const s = Math.sin(t * 1.6) * .015; A.T1[0] = .04 + s; A.H1[0] = -.3 + s; A.H1[2] = .3; A.H1[1] = .3; A.la = .75; A.lf = 1.9; A.lz = -.3; A.ra = .75; A.rf = 1.9; A.rz = .3; };
  C117_POSE.lastHolds16 = (A, D, k, t) => { knees(A, D, .82); const s = Math.sin(t * 1.6) * .015; A.T1[0] = -.22 + s; A.H1[0] = -.3; A.H1[2] = -.2; A.la = 1.12; A.lf = 1.28; A.lz = .16; A.ra = 1.0; A.rf = 1.42; A.rz = -.16; };
  /* the lens on the page: close and low, across Aulinai from Lisuna, both faces in it, and slowly nearer while she sings. For what she finds on her, her own eyes. It takes the first side that has nothing in the way */
  const SH = { key: '', x: 0, y: 0, z: 0, t: 0, two: 0 }, TG = { x: 0, y: 0, z: 0 }, SIDE = [.62, -.62, .95, -.95, .3, -.3, 1.35, -1.35, 0];
  function open(x, y, z, tx, ty, tz) { if (y < SEA + .3 || y < c117Gy(x, z) + .28 || cameraBlocked63(x, y, z)) return false; for (let k = 1; k <= 8; k++) { const u = k / 9; if (c117Gy(x + (tx - x) * u, z + (tz - z) * u) + .05 > y + (ty - y) * u) return false; } for (const p of props) { if (!p.t || !(p.t.hc > .3)) continue; const dx = p.cx - x, dz = p.cz - z; if (dx * dx + dz * dz < 9 && Math.hypot(p.cx - (x + tx) / 2, p.cz - (z + tz) / 2) < .9) return false; } return true; }
  function lens(h, key, near) {
    const fx = -Math.sin(K.yaw), fz = -Math.cos(K.yaw), hx = B.x + B.ax * .55, hz = B.z + B.az * .55, now = performance.now();
    if (key === 'hers') { TG.x = hx - B.ax * .16; TG.y = B.y + .14; TG.z = hz - B.az * .16; const b = Math.sin(now * .0016) * .012; h.camera(K.x + fx * .10, K.y + .70 + b, K.z + fz * .10, TG); SH.key = key; return; }
    TG.x = (K.x + fx * .1 + hx) / 2; TG.y = K.y + .40; TG.z = (K.z + fz * .1 + hz) / 2;
    if (!SH.two) { const s = (B.ax * -fz + B.az * fx) > 0 ? 1 : -1, a0 = Math.atan2(fx, fz); SH.two = 2; for (const r of [2.0, 1.7, 2.5]) { for (const o of SIDE) { const a = a0 - o * s, x = TG.x + Math.sin(a) * r, z = TG.z + Math.cos(a) * r, y = Math.max(K.y + .52, c117Gy(x, z) + .34); if (y > K.y + 1.5 || !open(x, y, z, TG.x, TG.y, TG.z)) continue; SH.x = x; SH.y = y; SH.z = z; SH.two = 1; break; } if (SH.two === 1) break; } SH.t = now; }
    if (SH.two === 2) return false; const u = ss(near), b = Math.sin(now * .0011) * .010; h.camera(SH.x + (TG.x - SH.x) * .26 * u + b, SH.y - .06 * u + b * .6, SH.z + (TG.z - SH.z) * .26 * u, TG); SH.key = 'two'; return true;
  }
  function play(x) {
    const { ctx, stage, view, at3, SEEN, T, knock, id, site, sea, done } = x, { story, el, island } = ctx, mum = L.heard === 'ralena'; lies(site); if (!K.y) kneelAt(P.x, P.z); story.strandHeard = L.heard; let shut = false, pose = mum ? 'lastHeld16' : 'lastOver16', near = 0, cam = 'two'; SH.two = 0; HER.turn = K.n * .42; clear();
    island.place({ x: K.x, y: K.y, z: K.z }, { x: B.x, z: B.z });
    stage(h => {
      body(site, shut); HER.jolt = 0; near = Math.min(1, near + (pose === 'lastSong16' ? .0016 : 0)); if (cam === 'hers') return lens(h, 'hers', 0); c117Cast('Lisuna', K.x, c117Gy(K.x, K.z), K.z, K.yaw, pose, { ...h.says('Lisuna'), look: 0 });
      const nx = Math.sin(K.yaw), nz = Math.cos(K.yaw); if (mum) { const r = -.36, X = K.x + nx * r * -1, Z = K.z + nz * r * -1; c117Cast('Mira Vale', X, c117Gy(X, Z), Z, K.yaw, 'lastHolds16', { ...h.says('Ralena') }); }
      const mx = (K.x + B.x) / 2, mz = (K.z + B.z) / 2, y = (c117Gy(K.x, K.z) + B.y) / 2; at3(SEEN[0], K.x, y + 1.0, K.z); at3(SEEN[1], B.x, B.y + .3, B.z); if (lens(h, 'two', near)) return; view(h, 'strand', at3(T, mx, y + .58, mz), 2.9, .74, c117Yaw(sea[0], sea[1]), .42, 2);
    }, id === 'spring' ? .46 : .52);
    /* pages that turn by themselves; A turns them sooner */
    function run(P16, then) { let i = -1, t = 0, wait = 0; ctx.scene('The first strand', '', '', 'grief', []); el('nav').replaceChildren(); el('footer').textContent = '';
      const page = () => { i++; if (i >= P16.length) { ctx.direct(null); el('footer').textContent = '↑ ↓ Choose    A / Enter Act'; return then(); } const [who, s, sec, fn] = P16[i]; t = 0; wait = sec; if (fn) fn(); el('small').textContent = who; el('p').textContent = s; try { island.scene('The first strand', who || 'Lisuna', who ? Math.min(sec, 2.4) : 0, 'grief'); } catch (_) {} L.page = s; };
      ctx.direct({ locked: () => true, input(b, prev) { if (b[0] && !prev[0] && t > .7) page(); }, key(e) { if ((e.code === 'Enter' || e.code === 'Space') && t > .7) page(); return true; }, tick(dt) { if (document.hidden) return; t += dt; if (t >= wait) page(); } }); page(); }
    const eyes = () => { shut = true; HER.face = SHUT; };
    const first = mum ? [['', 'She has flour to her elbows. She ran the whole way, and she doesn’t say anything.', 5], ['', 'She gets down behind me and puts both arms round me. When I fight it she holds on.', 5.4], ['Lisuna', '“Mom. She’s cold.”', 3.8], ['', 'Mother reaches past me and closes her eyes with two fingers. She keeps them there until they stay. She knows how long that takes.', 7, eyes]]
      : [['', L.heard === 'crew' ? 'They heard me. The oars came up, and stayed up. Then they went back in.' : 'Nobody comes. A wave gets as far as my feet and goes back.', 5.2], ['Lisuna', '“I got home. You… didn’t.”', 4.8], ['', 'I close her eyes. They open. I wet my fingers in the sea and hold them there, and hold them.', 6.4, eyes], ['Lisuna', '“I wasn’t here.”', 5]];
    run(first, () => ctx.scene('The first strand', 'Lisuna', 'Boot prints. More than I can count, all round her, and the drag of the boat.\n\nTwo knots of my cord are still on her wrist. One has almost worked loose.', 'grief', [['Turn her other hand over.', braid]]));
    function braid() { story.strandBraid = true; cam = 'hers'; run([['', (story.lost ? 'There’s something wound round her arm, five times over.' : 'In the ravine I took it for rope.') + ' It’s hair. The end is tied off with a good knot.', 5.6], ['Lisuna', '“That’s my hair.”', 3.8], ['Lisuna', '“You kept it.”', 5]], () => story.knocked || story.foldKnock ? ctx.scene('The first strand', 'Lisuna', 'I cut it in the woods, and left it where it fell.', 'grief', [['Tap twice on the stone beside her.', tapped], ['Stay with her.', song]]) : song()); }
    function tapped() { cam = 'two'; story.strandKnock = true; knock({ x: B.x, y: B.y, z: B.z }); run([['', 'Two taps on the stone, the way we always did. I wait for the answer.', 5], ['', 'A wave smooths the boot prints away. Nothing answers.', 5]], song); }
    function song() { cam = 'two'; if (!mum) pose = 'lastSong16'; story.strandSong = true;
      run([['Lisuna', '“Cut, cut. The sun’s still up.”', 4.6], ['Lisuna', '“Tie, tie. I’m right beside you.”', 6.2], ['Lisuna', '“Carry, carry. The dark’s coming.”', 4.8], ['', 'Everybody stops here. All my life everybody has stopped here.', 5.2], ['Lisuna', '“The field’s empty. Go home. I’ll bring the light.”', 7.5], ['', '', 3.6]], hand); }
    function hand() { if (!mum) pose = 'lastOver16'; cam = 'hers'; run([['', 'One of her hands is shut. There’s sand in the knuckles.', 4.4], ['Lisuna', '“Aulinai. Open your hand.”', 4.2], ['', 'A strip of red wool as long as my finger, torn off a sleeve, the stitches still in it.', 5.6, () => { story.strandCloth = true; }], ['Lisuna', '“Castilian cloth.”', 3.8]], leave); }
    function leave() { cam = 'two'; const worn = !!(typeof CLOTHES16 !== 'undefined' && CLOTHES16.st?.cape);
      ctx.scene('The first strand', 'Lisuna', 'Nobody on the island has red cloth. I put it in my belt.', 'grief', [[worn ? 'Cover her face with your cape.' : 'Cover her face with palm leaves.', () => { story.strand = 'cape'; story.strandWith = worn ? 'cape' : 'leaves'; if (worn) HH.closet16?.lose?.(); done(); }], ['Sit with her until the tide turns.', () => { story.strand = 'sat'; done(); }]]); }
    return true;
  }
  return Object.assign(L, { tick, cast, play, reset, lies, CRY, kneel: K, shot: SH, body: HER, way: W });
})();
/* ===================== [THE LAST LINE 16] END ===================== */
