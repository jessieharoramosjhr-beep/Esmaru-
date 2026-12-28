/* ===================== [THE LAST LINE 16] BEGIN · owner claudeA · HH.lastLine16 =====================
   Jessie, 25 Dec 2026: "I want when lisuan finds alunai dead to be super emotional, she runs over there screaming and breaks down"; "I want the gameplay to have
   you tap, depending on how much you tap the bigger the reaction, if you're not loud enough ralena will not come, the crew will hear but they will already be far
   away"; "Well she's not supposed to be close to her village so she has to yell to be heard". The script: docs/scripts/lisuna/open/the-last-line.

   What it does, on any of Lisuna's free days, for a player who goes back to the black beach (no marker, no hint):
     see      from up to 24 m, with nothing between them, she calls her name the way she would any morning.
     run      nearer, she knows. The stick stays yours; she runs from a gentler push and never tires. She falls once, on both hands, and is up again.
     knees    she goes down beside her. Your eyes are hers: the ground comes up, and your hands go to her shoulder and her face.
     cry      A, tapped (or held): every tap is breath and hands. The words come in order; how fast you tap is how loud she says them, from a whisper into her ear to
              screaming at the houses, and it can change from one cry to the next (Jessie, 28 Dec 2026: "the amount of times that you tap is supposed to affect how loud
              you are"). `take` is the name of the recording that fits: docs/scripts/lisuna/open/the-last-line. Only a full scream brings the last cry.
              The yelling is there to get her mother's attention, and only the yelling changes with the tapping (Jessie, same day: "if she's already there it should stay the same").
              From the last cry on A does nothing, and every line after it has one recording, whoever heard her.
     HER VOICE Jessie's own recordings, played by LAST VOICE 16 (055zzzzzzx). The next words wait for the ones being said; when the tapping changes, she breaks off where her voice rests.
              A line with no recording yet keeps a stand-in from her old ones (STAND).
              "Scream" stands in the corner for the first breaths and then it is gone. No bar, no number; nothing ever says that anything was missed.
     heard    low: nobody. Middle: the crew, a long way out; their oars stop, and then they go on. All of it: her mother.
     still    then only the sea. Twelve seconds and more. Then the pages: held by her mother, who says nothing, or alone; her own hair round the other arm; the song, to its last line;
              the shut hand; and what the player does with her.
   Cause and effect: story.strandHeard ('ralena', 'crew', ''), strandSong, strandBraid, strandCloth, strand and strandWith go into her days' own story (055zzzc), which the third morning reads.
   Around it: the signs on the way down (SIGNS16, KNOT16), the recorded voices (LASTVOICE16), how the beach sounds (OPENAIR16). Not built yet: carrying her home and burying her there (LIFT16 and BURY16 are ready for it), telling the others, her hoarse voice that evening.
   Research: docs/BURIAL.md (rigor, eyes that don't stay shut), docs/CINEMATIC-EMOTION.md. How far a scream carries over surf is [G].
   Performance: nothing is allocated while she runs or cries; one more body in the leg's own cast. */
HH.lastLine16 = (() => {
  const L = { on: true, err: null, live: false, hold: false, ph: '', t: 0, d: 99, force: 0, peak: 0, taps: 0, heard: '', cried: 0, low: 0, spot: null, add: .072, rate: 0, loud: 0, lv: 0, take: '', first: -1, cries: 0, next: 0, cryT: 0, quiet: 0, shake: 0, sob: 0, jolt: 0, dip: 0 };
  const bad = (e, w) => { L.err = w + ' ' + String(e && e.stack || e).slice(0, 300); }, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
  /* what the boat and the men left in the sand, and her cord and the braid on her: there to be seen from the first moment (LAST THINGS 16) */
  function tracks(sea) { const T = HH.lastThings16; if (!T || !sea) return; T.tracks(B, sea); }
  const SEE = 24, RUN = 17, NO = 9.2, DOWN = 2.1, CREW = .4, ALL = .84, CRYALL = ALL - .02;
  /* the cries, in the order she says them: words, how long, and a stand-in for each loudness until her own takes are recorded (lisuna_last_05 to 10, with b c d for louder) */
  const CRY = [['Aulinai… wake up. Wake up.', 2.6], ['She won’t wake up. Mom, she won’t wake up.', 2.7], ['Mom! Mom!', 1.7], ['Mom, I need help! It’s Aulinai!', 2.3], ['Nooo! Please wake up! Don’t do this to me!', 2.5], ['MOM!', 2.6]];
  /* whisper, her own voice, a shout, a scream. A shout is what the boat can hear, so it starts where CREW does */
  const LOUD = [0, .2, CREW, .7], STAND = ['soft', 'fearful', 'combat_overwhelmed', 'scream_terror'];
  const snd = (k, v) => { try { effect112(k, { level: v, cooldown: 0 }); } catch (_) {} }, buzz = (a, b, ms) => { try { rumble(a, b, ms); } catch (_) {} };

  /* ---------- the words: hers low in the picture, the one button in the corner. Text only ---------- */
  const USED = new Set();   /* what she has said and how: the same recording never comes round again while there is one she has not used */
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
  /* her own recording if it is there (how long the words last, in seconds), or the stand-in (0) */
  const VO = () => HH.lastVoice16, own = (id, k, urgent, from) => { let s = 0; try { s = VO()?.play('lisuna_last_' + id, from) || 0; } catch (_) {} if (!s && k) voice(k, urgent); return s; }, left = () => VO()?.left() || 0, rests = () => !VO() || VO().rest();
  function clear() { if (!box) return; line.style.opacity = key.style.opacity = '0'; lineT = keyT = 0; box.style.pointerEvents = 'none'; }

  /* ---------- where she lies: the level, dry sand nearest to where the boat left her. The same every time ---------- */
  const B = { k: 0, x: 0, y: 0, z: 0, yaw: 0, ax: 0, az: 0 };
  /* ways down to a place: of twelve, how many a person can walk the last nine metres of. On some islands the nearest bare ground is a ledge up a cliff, and nobody would ever find her there */
  function ways(x, z, y) { let n = 0; for (let k = 0; k < 12; k++) { const X = Math.sin(k * .5236), Z = Math.cos(k * .5236); let p = y, ok = 1; for (let r = .75; r <= 9; r += .75) { const h = c117Gy(x + X * r, z + Z * r); if (h < SEA + .4 || Math.abs(h - p) > .62) { ok = 0; break; } p = h; } n += ok; } return n; }
  /* the sea left her on its own black sand, not up in somebody's grass */
  const strand = (X, Z) => { const g = groundY(X, Z), b = get(X, g, Z); return b === SAND || b === STONE && g < SEA + 3 && (g119At(X + .5, Z + .5)?.black || 0) > .4; };
  function lies(s) {
    const id = s.x * 4096 + s.z; if (B.k === id) return B; B.k = id; let best = 1e9; B.x = s.x + .5; B.z = s.z + .5;
    for (let i = -18; i <= 18; i++) for (let j = -18; j <= 18; j++) { const x = s.x + .5 + i, z = s.z + .5 + j, y = c117Gy(x, z), r = Math.hypot(i, j); if (r > 18 || r + Math.abs(y - SEA - 1.55) * .75 >= best || typeof natCol === 'function' && (!natCol(s.x + i, s.z + j) || Math.abs(y - terrainHeights[s.x + i + (s.z + j) * SX] - 1) > .85)) continue; if (y > SEA + 10 || y < SEA + .6 || waterAt(x, y + .1, z) || !standOK(s.x + i, groundY(s.x + i, s.z + j) + 1, s.z + j)) continue;
      let slope = 0; for (let k = 0; k < 8; k++) slope = Math.max(slope, Math.abs(c117Gy(x + Math.sin(k * .7854) * .92, z + Math.cos(k * .7854) * .92) - y)); const c = r + Math.abs(y - SEA - 1.55) * .75 + slope * 18 + (loose(x, z, 1.7) ? 2.4 : 0) + Math.max(0, r - 8) * .6 + (strand(s.x + i, s.z + j) ? 0 : 9); if (c >= best) continue; const w = ways(x, z, y), e = c + (w ? w < 3 ? 5 : 0 : 40); if (e < best) { best = e; B.x = x; B.z = z; } }
    B.y = c117Gy(B.x, B.z); const q = s.sea || [0, 1], a = c117Yaw(q[0], q[1]); let least = 9; for (let k = 0; k < 8; k++) { const y = a + 1.9 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .4, X = Math.sin(y), Z = Math.cos(y), d = Math.abs(c117Gy(B.x + X * .85, B.z + Z * .85) - c117Gy(B.x - X * .85, B.z - Z * .85)) + k * .03; if (d < least) { least = d; B.yaw = y; } }
    /* along her, from the hips to the head: she lies on her back, so it is behind the way she faces */ B.ax = Math.sin(B.yaw); B.az = Math.cos(B.yaw); L.spot = B; return B;
  }
  /* the place to kneel: at her side, level with her chest, on the side you came from */
  const K = { x: 0, y: 0, z: 0, yaw: 0, x0: 0, z0: 0, yaw0: 0, pitch0: 0, n: 1 };
  function kneelAt(px, pz) { let nx = -B.az, nz = B.ax, g = 1; if ((px - B.x) * nx + (pz - B.z) * nz < 0) g = -1; K.n = g; K.x = B.x + B.ax * .46 + nx * g * .50; K.z = B.z + B.az * .46 + nz * g * .50; K.y = c117Gy(K.x, K.z) + .04; K.yaw = Math.atan2(nx * g, nz * g); K.home = 0; }

  /* ---------- her own feet, her own eyes ---------- */
  const DNA = { me: null };
  function dna(s) { const d = s.dna || (DNA.me || (DNA.me = randomDNA('f', { skin: .12 }))); if (!d.storyWear16) Object.assign(d, { storyWear16: 'Aulinai', islandBorn115: true, hhOriginalAge: 19 }); return d; }
  const LID = { dead: 1, lid: .36, jaw: .22, lx: 0, ly: 0 }, HER = { who: 'Aulinai', dna: null, age: 19, x: 0, y: 0, z: 0, yaw: 0, pose: 'lastLie16', k: 0, corpse16: true, kin16: true, turn: .4, face: LID, pale: { uid: 19, k: ['tilt'] } };
  /* on her back, the way the boat left her: one arm flung out, the other along her side, a knee fallen outward, her head rolled to one side. (The old 'lie' is face down) */
  C117_POSE.lastLie16 = (A, D, k) => { C117_POSE.lie(A, D); const j = HER.jolt || 0; A.P0[0] = .115; A.P0[1] = 1.53; A.legs = [.10, -.34, .02, -.06]; A.la = -.06; A.lz = -1.02; A.lf = .34; A.ra = -.03; A.rz = .22; A.rf = .30; A.T1[0] = .02 + j * .05; A.T1[1] = j * .08; A.H1[0] = .10 - j * .06; A.H1[1] = HER.turn - j * .2; A.H1[2] = .06 + j * .08; };
  function body(site, face) { const b = lies(site); HER.dna = dna(site); HER.pale.uid = HER.dna.uid ?? 19; HER.x = b.x; HER.y = b.y; HER.z = b.z; HER.yaw = b.yaw; HER.face = face || LID; if (!HER.aged16) { HER.aged16 = 1; try { ROT16.decay({ tid: 'body', victim: 'Aulinai', bodyDNA63: HER.dna, cx: b.x, cz: b.z, y: b.y, dayDied: Math.max(1, (dayCount || 2) - 1) }, 20); } catch (e) { bad(e, 'dead'); } } C117.cast.push(HER); }   /* a night dead: the island's own clock for the dead (055zzf) colours her */
  /* down on both knees, sitting back on her heels: k is how far down she is */
  const knees = (A, D, k) => { const q = 1 - k; A.P0[0] = D.legLen * (.29 * k + 1.0 * q); A.legs = LEG; LEG[0] = LEG[2] = 1.10 * k; LEG[1] = LEG[3] = -2.66 * k - .05 * q; }, LEG = [0, 0, 0, 0];
  /* what she sees of herself: her own knees and lap under her, and her arms out of the way, because the two hands are drawn for themselves (LIFT16) */
  C117_POSE.lastMe16 = (A, D, k) => { knees(A, D, k); A.T1[0] = -.62 * k; A.H1[0] = 0; A.la = A.ra = -1.1; A.lf = A.rf = .1; A.lz = -.1; A.rz = .1; };
  function mine() { const k = Math.max(L.low, L.dip * .8); if (k <= .02) return; for (let i = 0; i < C117.cast.length; i++) { const a = C117.cast[i]; if (!a.eyes16) continue; a.pose = 'lastMe16'; a.k = k; a.mvf = a.spd = 0; a.x += Math.sin(P.yaw) * .30 * k; a.z += Math.cos(P.yaw) * .30 * k; return; } }
  /* her mother, coming down: from the side of the houses, over whatever ground can be run on */
  const W = { ok: false, dx: 0, dz: 0, len: 0, s: 0, an: 0 }, MUM = { spd: 4.2, mvf: 1, anim: 0, look: 0 };
  function way(home) { let best = 1e9; const a0 = Math.atan2(home.x - B.x, home.z - B.z); for (let k = 0; k < 16; k++) { const a = a0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * .22, dx = Math.sin(a), dz = Math.cos(a); let y = K.y, c = k * .12, n = 0; for (let r = 1; r <= 22; r++) { const h = c117Gy(K.x + dx * r, K.z + dz * r); if (h < SEA + .5 || Math.abs(h - y) > 1.05) break; c += Math.max(0, Math.abs(h - y) - .35) * .6; y = h; n = r; } if (n < 6) continue; c += (22 - n) * .3; if (c < best) { best = c; W.dx = dx; W.dz = dz; W.len = n; W.ok = true; } } }
  /* and after: she stays where she was left, for as long as nobody has moved her. Her eyes are shut; what Lisuna laid over her face is still there, with its stones; and the days go over her too */
  const SHUT = { dead: 1, lid: 1, jaw: .10, lx: 0, ly: 0 };
  function stays(q, site) {
    if (Math.hypot(P.x - site.x, P.z - site.z) > 70) return; const g = q.story.strandSide === -1 ? -1 : 1; HER.turn = g * .42; HER.jolt = 0; body(site, SHUT); tracks(q.sea);
    if (q.id === 'later16' && HER.aged16 === 1) { HER.aged16 = 2; try { ROT16.decay({ tid: 'body', victim: 'Aulinai', bodyDNA63: HER.dna, cx: B.x, cz: B.z, y: B.y, dayDied: Math.max(1, (dayCount || 2) - 2) }, 24); } catch (e) { bad(e, 'dead'); } }
    const over = q.story.strand === 'cape' && q.story.strandWith; L.covered = over || ''; if (over !== 'cape' && over !== 'leaves') return;
    const nx = -B.az * g, nz = B.ax * g, yaw = Math.atan2(nx, nz), x = B.x + B.ax * .54, z = B.z + B.az * .54, c = Math.cos(yaw), s = Math.sin(yaw), T = HH.lastThings16; c117Put(over === 'cape' ? 'lastCape16' : 'lastLeaves16', c117TRS(x, c117Gy(x, z), z, yaw));
    if (T) for (let i = 0; i < 4; i++) { const u = i & 1 ? .27 : -.27, v = i > 1 ? .25 : -.27, X = x + c * u + s * v, Z = z - s * u + c * v; T.stone(i % 3, X, c117Gy(X, Z) + .025, Z, i * 1.7, .44); }
  }
  function cast(h, q) {
    try {
      if (L.on && q.story.strand && (q.site || q.lies) && !q.story.strandMoved) return stays(q, q.site || q.lies);
      if (!L.on || !q.site || q.story.strand || Math.hypot(P.x - q.site.x, P.z - q.site.z) > 70) return; body(q.site); tracks(q.sea); HER.jolt = L.jolt || 0; mine();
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
  /* from the moment she sees her there is nothing on the picture but the picture: no goal card, no compass */
  let bared = false; const bare = on => { if (on === bared) return; bared = on; if (on && !document.getElementById('last16css')) { const st = document.createElement('style'); st.id = 'last16css'; st.textContent = 'body.last16on #obj837,body.last16on #compass837,body.last16on #mark837,body.last16on #qg837{visibility:hidden!important}'; document.head.append(st); } document.body.classList.toggle('last16on', on); };
  /* she sees somebody lying there: the head, the middle and the knees, each in a clear line over the ground and past the rock. One free line over a stone's shoulder is not seeing */
  function sees(x, y, z, s) {
    for (let i = -1; i < 2; i++) if (!line1(x, y, z, s, i)) return false;
    /* nor through a trunk: a palm between them hides somebody lying down */
    for (const t of treeCanopies) { if (t.felled || t._fell || Math.abs(t.x - x) > 24 || Math.abs(t.z - z) > 24) continue; for (let i = -1; i < 1; i++) { const dx = s.x + (s.ax || 0) * i * .55 - x, dz = s.z + (s.az || 0) * i * .55 - z, d2 = dx * dx + dz * dz || 1, u = ((t.x - x) * dx + (t.z - z) * dz) / d2; if (u > .02 && u < .98 && Math.hypot(x + dx * u - t.x, z + dz * u - t.z) < .5) return false; } }
    return true;
  }
  function line1(x, y, z, s, i) { const tx = s.x + (s.ax || 0) * i * .55, tz = s.z + (s.az || 0) * i * .55, ty = s.y + .24; if (!lawLOS(x, y, z, tx, ty + .1, tz)) return false; for (let k = 1; k < 14; k++) { const u = k / 14, px = x + (tx - x) * u, pz = z + (tz - z) * u, py = y + (ty - y) * u; if (c117Gy(px, pz) > py + .02 || k < 13 && cameraBlocked63(px, py, pz)) return false; } return true; }
  /* close to her, any part of her is enough, and within four steps nothing hides her: on some islands she lies under a ledge, and Lisuna could stand right above her and never have seen her (found 28 Dec 2026) */
  const finds = (x, y, z, s, d) => d < 4 || (d < 11 ? line1(x, y, z, s, 0) || line1(x, y, z, s, -1) || line1(x, y, z, s, 1) : sees(x, y, z, s));
  function reset() { clear(); bare(false); L.live = L.hold = false; set(''); L.force = L.peak = L.taps = L.cried = L.low = L.dip = L.shake = L.sob = L.jolt = 0; L.a = false; L.next = 0; L.cryT = 0; L.rate = L.loud = L.lv = 0; L.take = ''; L.first = -1; L.nos = L.offT = L.cryL = 0; L.rec = false; USED.clear(); try { if (VO()) VO().free(); } catch (_) {} L.quiet = 0; L.heard = ''; W.ok = false; W.s = W.an = 0; }
  function tap() { if (!L.taps) L.cryT = Math.max(L.cryT, .8); /* the first breath in: long enough to know how hard she will go */ else L.rate += (1 / Math.max(.09, L.quiet) - L.rate) * (L.taps < 3 ? .8 : .34); L.taps++; L.quiet = 0; L.force = Math.min(1, L.force + L.add); L.peak = Math.max(L.peak, L.force); L.jolt = 1; L.shake = Math.min(1.4, L.shake + .16 + L.force * .3); buzz(.08 + .5 * L.force, .1 + .3 * L.force, 70 + 90 * L.force); if (L.taps > 5) keyT = Math.min(keyT, .1); }
  /* how loud: what is behind her now, or what this speed of tapping comes to once it is */
  function level() { const speed = L.quiet < .9 ? cl((L.add * L.rate - .05) / .22, 0, 1) * .9 : 0; L.loud = Math.max(L.force, speed); let k = 0; while (k < 3 && L.loud >= LOUD[k + 1]) k++; return k; }
  const takeOf = (i, k) => 'lisuna_last_' + (i === 5 ? '10' + (L.first < 2 ? 'b' : '') : '0' + (5 + i) + ['', 'b', 'c', 'd'][k]);
  function cry(i) {
    const c = CRY[i], k = L.lv = i === 5 ? 3 : level(), q = [.45, .75, 1, 1.15][k]; if (L.first < 0) L.first = k; if (k > 1) L.peak = Math.max(L.peak, CREW);
    L.cries++; L.take = takeOf(i, k); USED.add(L.take); L.cried = Math.max(L.cried, i + 1); L.next = i + 1; L.nos = 0; const v = own(L.take.slice(12), i === 5 || i === 2 && k > 2 ? 'scream_mother' : STAND[k], true); L.cryT = L.cryL = v ? v + [.55, .35, .15, .05][k] : c[1]; L.rec = v > 0; say(c[0], L.cryT + .3);
    L.sob = (i > 1 ? 1 : .35) * q; L.shake = Math.max(L.shake, (.25 + .33 * k)); if (i === 5) buzz(1, 1, 900);
  }
  /* hungry, tired or loaded, she runs */ { const was = carrySpeed78; carrySpeed78 = function () { return L.live && (L.ph === 'run' || L.ph === 'no') ? 1 : was.apply(this, arguments); }; }
  let Q = null; const waiting = () => L.on && !!Q && !!Q.site && !Q.story.strand;   /* she lies there and nobody has found her yet */
  const there = () => waiting() || L.on && !!Q && !!Q.story.strand && !Q.story.strandMoved && !!(Q.site || Q.lies);   /* and as long as she lies there at all, the ship keeps away (055zzzq) */
  function tick(dt, leg, b, held, q) {
    Q = q;
    if (!L.on || !q.site || q.story.strand) { if (L.live) reset(); return; }
    /* somewhere near: her first words are fetched before she can see anything */
    if (!L.live && Math.hypot(P.x - q.site.x, P.z - q.site.z) < 70) try { VO()?.warm('near'); } catch (_) {}
    try { return step(Math.min(dt, .1), leg, b, held, q); } catch (e) { bad(e, 'tick'); reset(); leg.freeze = false; L.on = false; return; }   /* never stuck on the beach: the old, short scene takes over */
  }
  /* She runs to her, whatever lies between: the way that turns least from the straight one and is open for the next metre and a half (a stone, a trunk, a ledge, the water).
     The stick only says go; nobody should have to steer round a rock at this moment. */
  const TRY = [0, .28, -.28, .56, -.56, .88, -.88, 1.22, -1.22, 1.62, -1.62]; let side = 0;
  function round(s) {
    const to = Math.atan2(-(s.x - P.x), -(s.z - P.z)), d = Math.hypot(s.x - P.x, s.z - P.z); let best = to, c0 = 1e9;
    for (let i = 0; i < TRY.length; i++) {
      const o = TRY[i], c = Math.abs(o) + (o * side < 0 ? .5 : 0); if (c >= c0) continue; const h = to + o, sx = -Math.sin(h), sz = -Math.cos(h); let y = P.y, ok = true;
      for (let r = .45; r < Math.min(d - .8, 1.9) && ok; r += .45) { const x = P.x + sx * r, z = P.z + sz * r, g = c117Gy(x, z); if (g - y > .75 || y - g > 1.4 || g < SEA + .3) ok = false; else { y = Math.max(g, y - .5); if (coll(x, Math.max(g, P.y) + .32, z, P.hw, P.h - .32)) ok = false; } }
      if (ok) { c0 = c; best = h; }
    }
    if (c0 < 1e8) { const o = best - to; side = Math.abs(o) > .1 ? Math.sign(o) : side * .96; } return best;
  }
  function step(dt, leg, b, held, q) {
    if (L.nos === 1 && left() <= .1) { L.nos = 2; const v = own('04', 'scream_terror', true, .9); say('No… no, no, no!', Math.max(2.6, v)); }
    const s = lies(q.site), d = L.d = Math.hypot(P.x - s.x, P.z - s.z); L.t += dt; L.dt = dt; if (lineT > 0 && (lineT -= dt) <= 0) line.style.opacity = '0'; if (keyT > 0 && (keyT -= dt) <= 0) key.style.opacity = '0';
    L.jolt *= Math.exp(-dt * 7); L.shake *= Math.exp(-dt * 2.6); L.sob *= Math.exp(-dt * 2.2);
    if (!L.live) { leg.run16 = false; if (d > SEE || Math.abs(P.y - s.y) > 7 || (L.eyeT = (L.eyeT || 0) - dt) > 0) return; L.eyeT = .12; if (!finds(P.x, P.y + 1.5, P.z, s, d)) return; L.live = true; bare(true); set('see'); say('Aulinai?', 2.4); own('02', 'soft'); return; }
    if (L.ph === 'see') { if (d > SEE + 9) { reset(); return; } /* her head comes round to what she thinks she has seen */ look(Math.atan2(-(s.x - P.x), -(s.z - P.z)), Math.atan2(s.y + .2 - P.y - 1.45, d), 1 - Math.exp(-dt * 3.2)); if (d < 11 || d < RUN && L.t > 1.6) { set('run'); L.hold = true; leg.run16 = true; { const v = own('03', 'scream_terror', true, .8); /* the breath before it is the start of the run */ say('Aulinai!', Math.max(1.8, v)); L.nos = v ? 1 : 0; try { VO()?.warm('close'); } catch (_) {} } buzz(.2, .3, 200); } return; }
    if (L.ph === 'run' || L.ph === 'no') {
      leg.run16 = true; P.stam = Math.max(P.stam, 40); if (P.sprint && d > 1) { leg.steer16 = round(s); look(Math.atan2(-(s.x - P.x), -(s.z - P.z)), P.pitch + (-.22 - P.pitch) * .5, 1 - Math.exp(-dt * 3.4)); } if (d > SEE + 14) { leg.freeze = false; reset(); return; }
      if (L.ph === 'run' && d < NO) { set('no'); if (!L.nos) { say('No… no, no, no!', 2.6); voice('scream_terror', true); } L.fell = 0; }
      /* she falls once, full out, and is up before you have let go */ if (L.ph === 'no' && !L.fell && L.t > .25 && d > 3.4 && Math.hypot(P.vx, P.vz) > 2) { L.fell = L.t; snd('stepSand', .8); buzz(.6, .5, 220); }
      const f = L.fell ? L.t - L.fell : 9; L.dip = f < 1.15 ? Math.min(ss(f / .24), 1 - ss((f - .52) / .6)) : 0; leg.freeze = f > .2 && f < .66;
      if (d < DOWN && f > .9) { L.dip = 0; leg.freeze = true; leg.run16 = false; kneelAt(P.x, P.z); K.x0 = P.x; K.z0 = P.z; K.yaw0 = P.yaw; K.pitch0 = P.pitch; L.home = Math.atan2(-(q.home.x - K.x), -(q.home.z - K.z)); L.seaYaw = Math.atan2(-q.sea[0], -q.sea[1]); set('knees'); snd('stepSand', .9); buzz(.5, .4, 200); }
      return; }
    leg.freeze = true; P.vx = P.vz = 0; HER.turn += (K.n * .42 - HER.turn) * (1 - Math.exp(-dt * 2.4));   /* her hand turns the face toward her */
    if (L.ph === 'knees') { const k = ss(L.t / .62); P.x = K.x0 + (K.x - K.x0) * k; P.z = K.z0 + (K.z - K.z0) * k; P.y = groundY(Math.floor(P.x), Math.floor(P.z)) + 1.02; L.low = ss((L.t - .08) / .6); look(K.yaw, -.72, 1 - Math.exp(-dt * 7)); if (L.t > 1.5) { set('cry'); ui(); key.style.opacity = '1'; keyT = 7; box.style.pointerEvents = 'auto'; L.cryT = .2; } return; }
    if (L.ph === 'cry') {
      const down = !!b[0] || held.has('Space') || held.has('Enter') || !!L.touch; L.touch = 0; if (down && !L.a) { tap(); L.downT = 0; } else if (down && (L.downT = (L.downT || 0) + dt) > .24) { tap(); L.downT = .04; }   /* held is the same as tapped */ L.a = down;
      L.quiet += dt; L.force = Math.max(0, L.force - dt * (.05 + .22 * L.force) * (L.lv > 2 && left() ? .72 : 1)); /* a scream carries her on: once she is screaming it takes a little less to keep it up */ L.cryT -= dt;
      /* faster or slower now than when these words began: she breaks off where her voice rests, and at once if it is two steps */
      if (L.rec && L.cryT > .3 && L.cryL - L.cryT > .7 && L.quiet < 1.2) { const k = level(), far = Math.abs(k - L.lv); L.offT = far ? L.offT + dt : 0; if (far > 1 && L.offT > .6 || far && L.offT > .4 && rests()) { L.offT = 0; L.cryT = 0; try { VO().hush(.12); } catch (_) {} } }
      /* the words go on for as long as she does, and round again from "she won't wake up"; the last cry is for somebody who has said all of it and is screaming */
      if (L.taps && L.nos === 1) L.nos = 2;
      if (L.cryT <= 0 && L.taps && L.quiet < 1.6) { let i = L.cried >= 5 && L.force >= CRYALL ? 5 : L.next > 4 ? 1 : L.next; if (i < 5 && L.cried >= 5) { const k = level(); for (let n = 0; n < 5; n++) { const j = (i + n) % 5; if (!USED.has(takeOf(j, k))) { i = j; break; } } } cry(i); if (i === 5) { set('last'); return; } }
      /* the quiet ones are for her; a shout or a scream for her mother goes to the houses, over the shoulder */ const up = L.next > 2 && L.lv > 1 && L.cryT > .25 ? 1 : 0; look(up ? K.yaw + cl(wrap(L.home - K.yaw), -1.5, 1.5) * .72 : K.yaw, up ? .06 + .12 * L.force : -.74 + .1 * L.jolt, 1 - Math.exp(-dt * (up ? 3.4 : 2.6)));
      if (L.taps && L.quiet > 3.4 && L.cryT < -.6 || !L.taps && L.t > 11 || L.t > 80) { L.heard = L.peak >= CREW ? 'crew' : ''; key.style.opacity = '0'; box.style.pointerEvents = 'none'; set(L.heard === 'crew' ? 'boat' : 'still'); }
      return; }
    if (L.ph === 'last') { look(K.yaw + cl(wrap(L.home - K.yaw), -1.5, 1.5) * .8, .2, 1 - Math.exp(-dt * 4)); L.shake = Math.max(L.shake, 1.2 * (1 - ss(L.t / 2.4))); if (L.t > Math.max(2.7, L.cryL + .2)) { try { VO()?.warm('after'); } catch (_) {} L.heard = 'ralena'; way(q.home); key.style.opacity = '0'; box.style.pointerEvents = 'none'; set('still'); } return; }
    if (L.ph === 'boat') { look(L.seaYaw, -.02, 1 - Math.exp(-dt * 2.4)); if (L.t > 6.4) set('still'); return; }
    if (L.ph === 'still') { /* the sea. Her eyes are her own again */
      if (L.t < 2.4) look(K.yaw, -.78, 1 - Math.exp(-dt * 2)); L.sob = Math.max(L.sob, (L.cried ? .3 : .08) * Math.max(0, Math.sin(L.t * 2.6)) * Math.exp(-L.t * .12)); if (L.cried && L.t > 3.2 && !L.m1) { L.m1 = 1; L.take = 'lisuna_last_11'; say('Mom…', Math.max(2.2, own('11', 'soft'))); } if (L.cried && L.t > 7.4 && !left() && !L.m2) { L.m2 = 1; L.take = 'lisuna_last_12'; say('Aulinai is…', Math.max(2.6, own('12', ''))); }
      if (L.heard === 'ralena' && L.t > 10 && W.ok && !left()) { set('mother'); return; } const skip = L.t > 5 && (!!b[0] || held.has('Enter')) && !L.a; L.a = !!b[0] || held.has('Enter'); if (L.t > 14 && !left() || skip) return over(leg); return; }
    if (L.ph === 'mother') { W.s = Math.min(W.len, W.s + dt * 4.2); W.an += dt * 11.5; const st = Math.floor(W.an / Math.PI); if (st !== L.st) { L.st = st; snd('stepSand', .12 + .5 * (W.s / W.len)); } look(Math.atan2(-W.dx, -W.dz), -.12 - .1 * W.s / W.len, 1 - Math.exp(-dt * 2.2)); if (W.s > W.len - .95 && L.t > W.len / 4.2 + .7) return over(leg); return; }
  }
  const look = (yaw, pitch, k) => { P.yaw += wrap(yaw - P.yaw) * k; P.pitch += (pitch - P.pitch) * k; };
  function over(leg) { const h = L.heard, c = L.cried; leg.freeze = false; reset(); L.heard = h; L.cried = c; L.m1 = L.m2 = 0; return 'last16'; }

  /* one of the island's loose stones (000 meshChunk) near this spot: a stone the size of a loaf fills the picture from this low */
  function loose(x, z, r) { for (let j = Math.floor(z - r - .8); j <= Math.floor(z + r); j++) for (let i = Math.floor(x - r - .8); i <= Math.floor(x + r); i++) { if (i < 1 || j < 1 || i >= SX - 1 || j >= SZ - 1 || harvestedStones.has(i + j * SX)) continue; const b = get(i, terrainHeights[i + j * SX], j), th = b === GRASS ? .985 : b === SAND ? .982 : b === STONE ? .972 : 2; if (hash3(i, j, 211, SEED) <= th) continue; if (Math.hypot(i + .2 + hash3(i, j, 219, SEED) * .6 - x, j + .2 + hash3(i, j, 221, SEED) * .6 - z) < r) return true; } return false; }
  /* room for a lens: nothing between it and what it looks at */
  function open(x, y, z, tx, ty, tz, low) { if (y < SEA + .3 || y < c117Gy(x, z) + (low || .28) || cameraBlocked63(x, y, z)) return false; for (let k = 1; k <= 8; k++) { const u = k / 9; if (c117Gy(x + (tx - x) * u, z + (tz - z) * u) + .05 > y + (ty - y) * u) return false; } for (let u = 0; u < .8; u += .2) if (loose(x + (tx - x) * u, z + (tz - z) * u, .42)) return false; for (const p of props) { if (!p.t || !(p.t.hc > .3)) continue; const dx = p.cx - x, dz = p.cz - z; if (dx * dx + dz * dz < 9 && Math.hypot(p.cx - (x + tx) / 2, p.cz - (z + tz) / 2) < .9) return false; } return true; }
  /* what comes after this is played out in 055zzzzzzk */
  return Object.assign(L, { tick, cast, reset, clear, waiting, there, sees, lies, kneelAt, open, say, own, bare, voice: VO, put: body, CRY, kneel: K, body: HER, way: W, stays });
})();
/* ===================== [THE LAST LINE 16] END ===================== */
