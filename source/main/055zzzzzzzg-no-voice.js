/* ===================== [NO VOICE 16] BEGIN · owner claudeA · HH.noVoice16 =====================
   The Last Line, F10 (tools/scripts/missions/the-last-line.py): "That evening, whatever you chose. Her voice is gone until the next morning: everything she says is hoarse, and everybody hears it."
   Jessie, 28 Dec 2026: "Continue working on whatever else you were on". This was the last piece of it.

   What it does
     her voice     from the beach on, for as long as a throat takes: a shout that comes out as air, a cry of pain that is only a breath. Nothing is made by the computer: Jessie said of the song
                   "the sounds sounds too electronic", so no effect is put on her voice. They are pieces of Jessie's own recordings of Lisuna in which there is breath and no tone (CUT). What she
                   whispers anyway she still whispers. Her whistle is as loud as ever: a whistle needs no voice.
     her hand      goes to her throat when it hurts, and now and then by itself.
     who hears it  Asha at the spring ("Who were you calling?" ... "The sea." "Did it answer?"), or, if the village stood at the wall that day, she does the talking for both of them; Dara at the fold.
                   Seven recordings of Jessie's, 28 Dec 2026 (vo: played by 055zzze through 055zzzzzzx). "The sea." has no tone in it at all, only breath.
     the bowl      the first time she comes home that evening her mother is up, with a lamp and a bowl of warm goat's milk with dark honey in it. If she wasn't on the beach you can try to tell her.
                   "Mom..." is all that comes. Her mother looks at the sand on her knees and asks nothing. Then you drink: hold A, three swallows, and each one hurts.
   Research (docs/GOING-HOME.md, "Her voice that evening"): [S] a voice worn out by two hours of loud reading is back to itself in 12 to 18 hours (Hunter and Titze 2009). [S] chacerquén, the dark
   honey of the mocan berry, was eaten and used as a medicine on the islands (Viera y Clavijo, in the RAE's historical dictionary); goat's milk was drunk from clay bowls, gánigos. [G] The curve,
   that sleep is worth more than waking hours, and milk with that honey for a throat. It soothes; it does not bring the voice back, and the game doesn't say it does.
   Cost: a check twice a second while she is hoarse; two small meshes. Saves: story.hoarse16 { h: hours since, d: how bad, t: clock, milk }; an old save has none and is not hoarse. */
HH.noVoice16 = (() => {
  const G = HH.goingHome16, F = G && G.film, R = HH.reach16, V = { on: true, err: null, log: [], hand: 0, touches: 0, busy: false, beat: '', n: 0 }; if (!G || !F || !R || !HH.lastLine16) return V;
  const { C, ACT, ss, cl, wrap, mix, gy, g, to, slow, later, buzz } = G, VO = () => HH.lastVoice16, bad = (e, w) => { V.err = w + ': ' + (e && e.stack || e); }, now = () => performance.now() * .001;
  const story = () => { try { return HH.lisunaDays?.live?.()?.story || null; } catch (_) { return null; } };

  /* ---------- how much of it is gone ---------- */
  const TAU16 = 7, GONE = .15, hour = p => phaseOf(p.tod) * 24;
  function age(s) { const q = s.hoarse16, p = s.prep16; if (p && Number.isFinite(p.tod)) { const t = hour(p); if (!Number.isFinite(q.t)) q.t = t; const d = (t - q.t + 24) % 24; if (d < 23) { q.t = t; q.h += d * (d >= 5 ? 2.3 : .6); /* that long at once is sleep: a throat mends then, and hardly at all while she is up and talking */ } } return q.h; }
  V.k = s => { s = s || story(); return V.on && s && s.hoarse16 ? s.hoarse16.d * Math.exp(-age(s) / TAU16) : 0; };
  V.gone = s => V.k(s) > GONE;
  { const L = HH.lastLine16, was = L.play; L.play = function (x) { try { x.ctx.story.hoarse16 = { h: 0, d: L.cried ? 1 : .85 }; } catch (e) { bad(e, 'play'); } return was.apply(this, arguments); }; }

  /* ---------- what comes out instead: [take, from, seconds, what is written under it] ---------- */
  const CUT = { gasp: ['crawl_hold', .76, .40, '[Gasps in pain]'], wince: ['crawl_hold', 3.12, .38, '[Winces]'], breath: ['crawl_hold', .04, .54, '[Gasps]'], grab: ['crawl_hold', 2.22, .36, '[Gasps in alarm]'], air: ['combat_recover', 1.11, .76, '[Shouts without a voice]'], out: ['combat_recover', 2.56, .84, '[Breathes out]'] };
  const AS = { hurt_minor: 'breath', hurt_stab: 'gasp', hurt_plant: 'wince', hurt_repeated: 'out', hurt_severe: 'gasp', combat_struggle: 'out', combat_grabbed: 'grab', combat_angry: 'air', combat_overwhelmed: 'air', combat_desperate: 'out', scream_agony: 'air', scream_terror: 'air', scream_mother: 'air', angry_fuckyou: 'air', angry_bastard: 'air', mock_isthatall: 'out', mock_coward: 'out', mock_tooslow: 'out', mock_stupid: 'out', fearful: 'breath', mutter_bullshit: 'out', mutter_foreigners: 'out' };
  for (const k in CUT) if (HH.lisunaVoice && !Object.hasOwn(HH.lisunaVoice.lines, CUT[k][0])) HH.lisunaVoice.lines[CUT[k][0]] = CUT[k][3];
  V.CUT = CUT; V.AS = AS;
  /* asked by her voice (055zzzj) and by the moment she fails (055zzzzzt) */
  V.cut = key => { const a = AS[key]; if (!a || !V.gone()) return null; V.sore = now(); if (V.log.length < 60) V.log.push(key + ' > ' + a); return CUT[a]; };

  /* ---------- her hand to her throat, on her own feet (REACH16, as in 055zzzzzzz5) ---------- */
  const NECK = { roll: .55, out: 1.5, wrist: -.45 } /* the elbow in front of her and a little out: at .55 it went behind her, the forearm lay inside her chest and the arm swung to and fro at the end of what an elbow bends */, T = { t: -1, at: 0, next: 0, last: 0 }, v3 = [0, 0, 0]; V.sore = -99; V.ARC = [.33, .17]; /* metres in front of her throat, and above it, where the hand comes past her eyes */
  const on = (M, b, x, y, z) => { const o = b * 16; v3[0] = M[o + 12] + M[o] * x + M[o + 4] * y + M[o + 8] * z; v3[1] = M[o + 13] + M[o + 1] * x + M[o + 5] * y + M[o + 9] * z; v3[2] = M[o + 14] + M[o + 2] * x + M[o + 6] * y + M[o + 10] * z; return v3; };
  function throat(dna, k, side) { const w = R.watch(dna).w; if (!w || !w[26 * 0 + 15]) return; on(w, 2, side ? -.02 : .02, -.118, -.092); /* a little across the throat: any nearer her own shoulder is closer than a folded arm comes */ const h = ss(cl(k / .45, 0, 1)); { /* up in front of her and then in: only so do you see it from her own eyes, the throat itself is out of sight */ const e = 1 - ss(cl((k - .45) / .55, 0, 1)); v3[0] -= w[40] * V.ARC[0] * e; v3[1] += V.ARC[1] * e; v3[2] -= w[42] * V.ARC[0] * e; } R.hand(dna, side, v3[0], v3[1], v3[2], h, NECK); R.fingers(dna, side, 'open', 'half', k); }
  function walking(me) {
    const t = now(), dt = Math.min(.1, t - T.last); T.last = t; if (me.pose || V.busy) { T.t = -1; return; }
    if (T.t < 0) { if (t - T.at < .5) return; T.at = t; if (!V.gone()) return; if (!T.next) T.next = t + 12; const fast = Math.hypot(P.vx || 0, P.vz || 0) > 2.6; if (t - V.sore < .8 || t > T.next && !fast) { T.t = 0; T.next = t + 42 + 30 * Math.abs(Math.sin(t)); V.touches++; } else return; }
    T.t += dt; const u = cl(T.t / 1.1, 0, 1), d = cl((T.t - 3.0) / 1.2, 0, 1); V.hand = u * (1 - d); if (d >= 1) { T.t = -1; V.hand = 0; return; } throat(me.dna, V.hand, 1);
  }
  { const draw = c117DrawActors; c117DrawActors = function () { if (V.on && C117.cast.length && story()?.hoarse16) try { for (const a of C117.cast) if (a.who === 'Lisuna') { walking(a); break; } } catch (e) { bad(e, 'hand'); } return draw.apply(this, arguments); }; }

  /* ---------- who hears it, while they walk (055zzze asks for these) ---------- */
  V.lines = (id, s) => {
    if (!V.gone(s)) return null; const A = (who, text, o) => Object.assign({ who, text }, o);
    if (id === 'escort') return s.strand === 'home' ? [A('Asha', 'Don’t talk. I’ll talk.', { near: 1, vo: 'asha_last_09' })] : [A('Asha', 'I didn’t hear you. Say it again.', { near: 1, vo: 'asha_last_05' }), A('Asha', 'Your voice is gone. Who were you calling?', { near: 1, vo: 'asha_last_06', ask: { key: 'voice', label: 'Say · “The sea.”', yes: [A('Lisuna', 'The sea.', { vo: 'lisuna_last_37' }), A('Asha', 'Did it answer?', { near: 1, vo: 'asha_last_07' })], no: [A('Asha', 'All right. Walk. I’ll talk.', { near: 1, vo: 'asha_last_08' })] } })];
    if (id === 'treeline') return [A('Dara', 'You’ve no voice left. I won’t ask. Hold the lamp.', { vo: 'dara_last_02' })];
    return null;
  };

  /* ---------- the bowl ---------- */
  /* two hands round something as wide as a small bowl: the fingers nearly straight and a little apart, the thumb held away from them */
  BHANDS.poses.bowl16 = [[-.42, -.10, .10, 0], [.26, .38, .26, .16], [.28, .42, .28, .04], [.32, .46, .30, -.08], [.36, .50, .32, -.24]];
  /* a gánigo: built up by hand without a wheel, so no two sides of it are the same height, rubbed smooth with a pebble while it dried, blackened on one side by the fire it was baked in */
  const lathe = (d, prof, S, f, col, two) => mbGrid(d, S, prof.length - 1, (u, v) => { const a = u * 6.28318, j = Math.min(prof.length - 1, Math.round(v * (prof.length - 1))), p = prof[j], w = 1 + f * (vn82(Math.cos(a) * 1.7 + 3, Math.sin(a) * 1.7 + 5, 2) - .5); return [Math.cos(a) * p[0] * w, p[1] * (1 + f * .8 * (vn82(Math.cos(a) * 1.3 + 9, Math.sin(a) * 1.3, 7) - .5)), Math.sin(a) * p[0] * w]; }, col, two);
  C117_BUILD.ganigo16 = d => {
    const clay = (u, v, i, j) => { const a = u * 6.28318, soot = cl(ss((Math.cos(a - .9) + .9 * (vn82(Math.cos(a) * 2.1 + 2, v * 2.6 + Math.sin(a) * 2.1, 11) - .5) - .05) / .7) + .35 * ss((.28 - Math.abs(v - .5)) / .1) * vn82(a * 1.3 + 7, v * 3, 3), 0, 1), rub = .88 + .20 * vn82(Math.cos(a) * 9, v * 30 + Math.sin(a) * 9, 4), m = [.215, .118, .072]; return [mix(m[0], .046, soot * .86) * rub, mix(m[1], .034, soot * .86) * rub, mix(m[2], .028, soot * .86) * rub]; };
    lathe(d, [[.004, .000], [.030, .001], [.046, .006], [.062, .017], [.076, .033], [.085, .051], [.089, .068], [.0885, .080], [.0865, .0865], [.0835, .0865], [.0815, .080], [.081, .067], [.077, .050], [.068, .032], [.054, .018], [.036, .011], [.003, .010]].reverse().flatMap((p, i, l) => i ? [1 / 3, 2 / 3, 1].map(k => [mix(l[i - 1][0], p[0], k), mix(l[i - 1][1], p[1], k)]) : [p]), 96, .075, clay, true); /* fine, or the clay is a chequerboard beside her face */
  };
  /* the flat stone by the door that things are put down on: its top is at 0 */
  C117_BUILD.stepStone16 = d => mbGrid(d, 22, 9, (u, v) => { const a = u * 6.28318, t = v, w = 1 + .16 * Math.sin(a * 2 + .7) + .09 * Math.sin(a * 3 + 2) + .04 * Math.sin(a * 7), r = t < .5 ? t / .5 * .185 : .185 + .045 * Math.sin((t - .5) / .5 * 2.2); return [Math.cos(a) * r * w * 1.12, t < .5 ? .004 * (vn82(Math.cos(a) * t * 9 + 4, Math.sin(a) * t * 9, 5) - 1) - .010 * ss((t - .3) / .2) : -.010 - .26 * ((t - .5) / .5), Math.sin(a) * r * w * .86]; }, (u, v) => { const a = u * 6.28318, n = .55 + .7 * vn82(Math.cos(a) * v * 14 + 3, Math.sin(a) * v * 14, 8), k = v > .62 ? .7 : 1; return [.120 * n * k, .112 * n * k, .104 * n * k]; }, true);
  /* goat's milk, whiter than a cow's, and the honey not quite stirred in */
  C117_BUILD.milkIn16 = d => { mbGrid(d, 40, 8, (u, v) => { const a = u * 6.28318, r = v * (1 + .075 * (vn82(Math.cos(a) * 1.7 + 3, Math.sin(a) * 1.7 + 5, 2) - .5)); /* the outline of the bowl it lies in */ return [Math.cos(a) * r, .0022 * ss((r - .86) / .14) / .08, Math.sin(a) * r]; }, (u, v) => { const a = u * 6.28318, s = ss((Math.sin(a * 1 + v * 7.5) - .55) / .4) * ss((v - .12) / .3) * (1 - ss((v - .72) / .2)); return [mix(.60, .36, s * .7), mix(.55, .235, s * .7), mix(.455, .11, s * .7)]; }, true); };
  const BIG = .80, RAD = [.050, .066, .078, .0815], bowl = { x: 0, y: 0, z: 0, tilt: 0, lv: 1, yaw: 0 };
  function putBowl() { const l = bowl.lv; c117Put('ganigo16', c117TRS(bowl.x, bowl.y, bowl.z, bowl.yaw, bowl.tilt, 0, BIG)); if (l > .02) { const h = mix(.018, .066, l) * BIG, m = .076 * BIG, s = Math.sin(bowl.tilt), q = Math.cos(bowl.tilt), r = mix(RAD[0], RAD[3], Math.pow(l, .6)) * (.975 - .05 * s) * BIG; /* the milk lies level, whatever the bowl does: a round bowl turns about the middle of its rim, and the milk stays as far under that as it was */ c117Put('milkIn16', c117TRS(bowl.x + Math.sin(bowl.yaw) * s * m, bowl.y + q * m + h - m, bowl.z + Math.cos(bowl.yaw) * s * m, bowl.yaw, 0, 0, r)); } }

  const Q = { x: 0, y: 0, z: 0, id: null }; let dir = 0;
  const spot = L => { if (Q.id !== L.start) { const q = HH.birthday16.clearing(L.start); Q.x = q.x; Q.y = q.y; Q.z = q.z; Q.id = L.start; } return Q; };
  const mumAlive = () => { try { return F.alive('Mira Vale'); } catch (_) { return true; } };
  /* asked by her free day (055zzzc): is she home, that evening, and has it not been yet */
  V.home = (s, id, L) => { if (!V.on || V.busy || !s.hoarse16 || s.hoarse16.milk || !L.start) return false; const p = s.prep16, t = p ? hour(p) : 12; if (id !== 'night16' && t < 17 && t > 6) return false; if (Math.hypot(P.x - L.start.x, P.z - L.start.z) > 5 && Math.hypot(P.x - spot(L).x, P.z - Q.z) > 5 || !V.gone(s) || !mumAlive()) return false; return true; };
  V.owed = s => V.on && !V.busy && s && s.hoarse16 && !s.hoarse16.milk && V.gone(s) && mumAlive();

  V.LIP = [.022, -.085]; V.CHEEK = [.088, .035, -.050]; V.NEAR = [.42, .24, .12]; /* how far she comes, to which side (the side her hand has the shortest way from), how much she leans */
  const WARM = [1, .56, .25], CUP = { roll: 0, out: .2, wrist: -.25 }, SIPL = { roll: 0, out: 0, wrist: 0 }, SIPR = { roll: 0, out: 0, wrist: 0 },
    /* how her arms go when she drinks, after Jessie's own take of 28 Dec 2026 (docs/GOING-HOME.md): in the lap the elbows hang; on the way up they swing out to their own sides and forward, until, with her head
       back, they are not far under her shoulders. Both hands lie round the bowl, the fingers over the far side, the thumbs by her face */ LAP = [.2, 0, -.25], TOP = [.74, -.2, -.6], FACEH = V.FACEH = { roll: .35, out: .35, wrist: -.35 }, lamp = { x: 0, y: 0, z: 0 };
  function which(x0, z0) { /* the way they sit: level under both of them, and room for her to come */ let best = 0, b = 1e9; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.28318, s = Math.sin(a), c = Math.cos(a); let k = 0; for (const r of [-.5, .5, 1.2, 1.9, 2.5]) { const x = x0 + s * r, z = z0 + c * r, y = gy(x, z); k += Math.abs(y - Q.y) * (r > 1 ? 1.2 : 4); if (!standOK(Math.floor(x), Math.floor(y + .1), Math.floor(z))) k += r > 1 ? 2 : 8; if (!HH.lastLine16.open(x0, Q.y + 1, z0, x, y + 1, z, .25)) k += 4; } if (k < b) { b = k; best = a; } } return best; }

  V.milk = (x, done) => { try { return scene(x, done); } catch (e) { bad(e, 'milk'); V.busy = false; try { G.live = ''; ACT.length = 0; G.bare(false); } catch (_) {} return done(); } };
  function scene(x, done) {
    F.open(x); V.busy = true; const s = x.ctx.story, p = s.prep16 || {}, q = spot(x.L), knew = s.strandHeard === 'ralena' || s.strand === 'home', night = x.id === 'night16'; G.live = 'milk'; ACT.length = 0; VO()?.warm?.('after');
    dir = which(q.x, q.z); const dx = Math.sin(dir), dz = Math.cos(dir), m = G.add('Mira Vale', q.x - dx * .40, q.z - dz * .40, 0, { low: 1 }); m.yaw = c117Yaw(dx, dz); m.turn = m.yaw; m.nod = m.nodT = -.34;
    const from = 2.5, end = .44; let walk = 0, came = 0, v = 0, an = 0; C.x = q.x + dx * from; C.z = q.z + dz * from; C.y = gy(C.x, C.z); C.yaw = c117Yaw(-dx, -dz); C.s = 1; for (const k in G.START) slow(k, G.START[k]); for (const k of ['bowl', 'lift', 'thr', 'cheek', 'mouth', 'near']) slow(k, 0); G.ME.held = null; slow('nod', -.22); slow('cry', .25); slow('low', 0);
    lamp.x = q.x + dz * .74 - dx * .34; lamp.z = q.z - dx * .74 - dz * .34; lamp.y = gy(lamp.x, lamp.z) + .20; bowl.lv = 1; bowl.tilt = 0;
    x.ctx.island.place({ x: C.x, y: C.y + .04, z: C.z }, { x: q.x, z: q.z }); P.x = q.x + dx * end; P.z = q.z + dz * end; G.bare(true); G.black(1, 0); later(.7, () => G.black(0, 2.2));
    const L = F.LENS, TG = F.TG, my = () => mix(1.42, .80, g('low')), side = dir + Math.PI / 2, near = h => { TG.x = mix(C.x, m.x, h); TG.z = mix(C.z, m.z, h); };
    L.mcome = () => { near(.35); TG.y = q.y + .80; return [side, [.35, -.35, .7, -.7, 0, Math.PI, Math.PI + .4, Math.PI - .4, Math.PI + .8, Math.PI - .8], [3.3, 2.8, 4.0], .22, .85, .05]; };
    L.mtwo = () => { near(.5); TG.y = q.y + .74; return [side, [.2, -.2, .5, -.5, Math.PI, Math.PI + .3, Math.PI - .3, .9, -.9, Math.PI + .8, Math.PI - .8], [2.1, 1.8, 2.5], .10, .66, .08]; };
    /* past her mother's shoulder, never from the side: it is her face that says it */ L.mher = () => { TG.x = C.x; TG.z = C.z; TG.y = C.y + my() - .06; return [dir + Math.PI, [.75, .9, -.9, -.75, .6, -.6], [1.30, 1.15, 1.5], .02, .50, .06]; };
    L.mmum = () => { TG.x = m.x; TG.z = m.z; TG.y = m.y + .74; return [dir, [.55, -.55, .85, -.85, 1.15, -1.15, .3, -.3], [1.35, 1.15, 1.6], .04, .52, .06]; };
    /* over her mother's other shoulder: Lisuna's face, and the hand on it */ L.mhand = () => { TG.x = C.x; TG.z = C.z; TG.y = C.y + .76; return [dir + Math.PI, [.65, .5, .8, .35, 1.0], [1.25, 1.1, 1.4], .04, .46, .05]; };
    L.mbowl = () => { TG.x = bowl.x; TG.z = bowl.z; TG.y = bowl.y + .10; return [side, [0, .2, -.2, .35, -.35, .7, -.7, 0, Math.PI, Math.PI + .5, Math.PI - .5], [1.20, 1.05, 1.4], .30, .60, .04]; };
    const dna = () => c117Dna('Lisuna').dna, mum = c117Dna('Mira Vale').dna;
    F.show((h, dt) => {
      if (walk) { const want = Math.max(0, (came < 1 ? 1 : 0)) * .92, d = (C.x - q.x) * dx + (C.z - q.z) * dz - end; v += (Math.min(want, d * 2.4 + .02) - v) * (1 - Math.exp(-dt * 5)); C.x -= dx * v * dt; C.z -= dz * v * dt; C.y = gy(C.x, C.z); an += v * dt * 4.6; if (d < .03 && !came) { came = 1; v = 0; to('low', 1, 1.1); to('nod', -.16, 1.2); } }
      { /* she comes nearer on her knees, a little to one side of Lisuna's, and leans in */ const e = ss(g('near')), a = -.40 + V.NEAR[0] * e, b = V.NEAR[1] * e; m.x = q.x + dx * a + dz * b; m.z = q.z + dz * a - dx * b; m.yaw = m.turn = c117Yaw(C.x - m.x, C.z - m.z); m.tilt = V.NEAR[2] * e; }
      const o = G.ME; G.lisuna(0); const fc = o.face; fc.jaw = Math.max(fc.jaw, g('mouth') * .42); if (g('lift') > .5) fc.lid = Math.max(fc.lid, .55 * g('lift')); o.chase16 = v > .06; o.spd = v; o.mvf = Math.min(1, v / 1.1); o.anim = an;
      const me = dna(), b = g('bowl'), l = ss(g('lift')), wm = R.watch(me).w, c = Math.cos(dir), n = Math.sin(dir);
      /* where the bowl is: in her mother's lap, between them, in her own lap, at her mouth */
      const ax = m.x + dx * .30, az = m.z + dz * .30, bx = C.x - dx * .27, bz = C.z - dz * .27, mx = (m.x + C.x) / 2, mz = (m.z + C.z) / 2, u = ss(cl(b, 0, 1)), w = ss(cl(b - 1, 0, 1)); bowl.x = mix(mix(ax, mx, u), bx, w); bowl.z = mix(mix(az, mz, u), bz, w); bowl.y = q.y + mix(mix(.34, .56, u), .36, w); bowl.yaw = dir; bowl.tilt = 0;
      if (l > .001 && wm && wm[15]) { /* its rim to her lower lip */ const a = bowl.tilt = V.tilt = (.10 + .62 * (1 - bowl.lv * .6)) * ss((l - .55) / .45), qa = Math.cos(a), sa = Math.sin(a), far = (.0865 * sa + .085 * qa) * BIG, up = (.0865 * qa - .085 * sa) * BIG; on(wm, 2, 0, V.LIP[0], V.LIP[1]); bowl.x = mix(bowl.x, v3[0] - dx * far, l); bowl.z = mix(bowl.z, v3[2] - dz * far, l); bowl.y = mix(bowl.y, v3[1] - up, l) + .05 * Math.sin(Math.PI * l); }
      const kM = 1 - ss(cl((b - 1.25) / .5, 0, 1)), kL = ss(cl((b - .62) / .38, 0, 1)), r = .082, hy = bowl.y + .030, mo = .026 * (1 - l) * kL; /* each hand on its own side of the bowl (left and right were changed over until Jessie showed it: the arms crossed); while it goes from one to the other each holds the half that is nearer */
      if (kM > .01) { const e = .026 * kL, x = bowl.x - dx * e, z = bowl.z - dz * e; R.hand(mum, 0, x + c * r, hy - .012, z - n * r, kM, CUP); R.hand(mum, 1, x - c * r, hy - .012, z + n * r, kM, CUP); R.fingers(mum, 0, 'bowl16', 'bowl16', kM); R.fingers(mum, 1, 'bowl16', 'bowl16', kM); }
      if (kL > .01) { const e = mo * kM - .035 * l, x = bowl.x + dx * e, z = bowl.z + dz * e, y = hy - .010 * l, o1 = Math.pow(l, 1.4); SIPL.out = SIPR.out = mix(LAP[0], TOP[0], o1); SIPL.roll = mix(LAP[1], TOP[1], l); SIPR.roll = -SIPL.roll; SIPL.wrist = SIPR.wrist = mix(LAP[2], TOP[2], l);
        R.hand(me, 0, x - c * r, y, z + n * r, kL, SIPL); R.hand(me, 1, x + c * r, y, z - n * r, kL, SIPR); R.fingers(me, 0, 'bowl16', 'bowl16', kL); R.fingers(me, 1, 'bowl16', 'bowl16', kL); }
      if (g('thr') > .01 && kL < .01) throat(me, ss(g('thr')), 1);
      /* her mother's palm against her cheek */ if (g('cheek') > .01 && wm && wm[15]) { on(wm, 2, V.CHEEK[0], V.CHEEK[1], V.CHEEK[2]); R.hand(mum, 0, v3[0], v3[1], v3[2], ss(g('cheek')), FACEH); R.fingers(mum, 0, 'half', 'open', ss(g('cheek'))); }
      c117Cast('Lisuna', C.x, C.y, C.z, C.yaw, 'home16me', o); putBowl(); const f = 1 + .05 * Math.sin(G.clock * 9.1) + .04 * Math.sin(G.clock * 23.7); c117Put('stepStone16', c117TRS(lamp.x, lamp.y, lamp.z, dir + .5, 0, 0, 1)); aulin16(lamp.x, lamp.y - .004, lamp.z, .4, 1, f); c117Light(lamp.x, lamp.y + .26, lamp.z, 5.2, WARM, 1.2 * f, false);
    }, Number.isFinite(p.tod) ? p.tod : .642); F.now.amb = 1.0; F.cut('mcome');
    /* pages turned faster than she walks: with the next picture she is there */ const there = () => { if (came) return; came = 1; v = 0; C.x = q.x + dx * end; C.z = q.z + dz * end; C.y = gy(C.x, C.z); slow('low', 1); slow('nod', -.16); };
    const mumSees = ['', '', 5.4, () => { there(); F.cut('mmum'); m.nodT = -.12; later(1.2, () => { m.nodT = -.50; }); later(3.7, () => { m.nodT = -.10; }); }, 'the sand on her knees'];
    const give = pre => F.run([...pre, ['', '', 4.6, () => { there(); F.cut('mbowl'); to('bowl', 1, 1.3); to('thr', 0, .7); m.nodT = -.26; later(1.7, () => to('bowl', 2, 1.1)); }, 'the bowl']], () => drink(after));
    const after = () => F.run([['', '', 3.6, () => { F.cut('mtwo'); to('lift', 0, 1); to('nod', -.30, 1.2); to('lid', .35, 1); later(1.2, () => to('near', 1, 1.3)); }, 'empty'], ['', '', 8.2, () => { F.cut('mtwo'); to('cheek', 1, 1.2); m.nodT = -.06; to('cry', 1.05, 1.6); to('lid', .85, 1.5); to('nod', -.12, 1.6); later(2.2, () => F.cut('mhand')); }, 'her hand']], () => F.ask([[night ? 'Lie down.' : 'Get up.', fin]]));
    const fin = () => { s.hoarse16.milk = 1; try { const b = HH.openBody16?.body(p); if (b) b.water = Math.max(0, (b.water ?? .35) - .4); } catch (_) {} try { const e = G.person('Mira Vale'); if (e) remember68(e, 'lisunaVoice', knew ? 'Lisuna came home with no voice left. I warmed her some milk.' : 'Lisuna came home with sand on her knees and no voice. She tried to tell me something. I didn’t ask.', 1); } catch (_) {} V.log.push('milk'); G.live = ''; ACT.length = 0; R.clear(); VO()?.free(); G.bare(false); V.busy = false; done(); };
    F.run([['', '', 5.2, () => { walk = 1; later(1.6, () => { m.nodT = .04; }); }, 'she is still up']], () => { if (knew) return give([['', '', 3.2, () => { there(); F.cut('mmum'); m.nodT = -.08; }, 'she knows']]);
      F.ask([['Tell her.', () => { s.hoarse16.told = 1; give([['Lisuna', '“Mom…”', 3.4, () => { there(); F.cut('mher'); to('nod', .02, .7); to('down', -.05, .7); to('cry', .7, 1); }, 'mom', 'lisuna_last_11'], ['', '', 4.8, () => { to('mouth', 1, .35); to('thr', 1, .7); to('knit', 1.3, .5); try { VO().play('lisuna_last_34', 2.0); } catch (_) {} later(1.0, () => to('mouth', .1, .5)); later(1.9, () => { to('mouth', .9, .4); try { VO().play('lisuna_last_34', 2.0); } catch (_) {} }); later(2.9, () => { to('mouth', 0, .5); to('nod', -.34, 1); to('down', -.6, .8); }); }, 'nothing comes'], mumSees]); }], ['Say nothing.', () => give([mumSees])]]); });
  }
  const TIP = [.14, .24, .35]; /* the emptier the bowl, the further back her head goes (30 degrees in Jessie's take) */
  /* hold it and she lifts the bowl; at her mouth she swallows, and it hurts. Three of them. Let go and she lowers it */
  function drink(next) {
    const { ctx } = F.X, el = ctx.el; let n = 0, k = 0, rest = 0, hurt = 0, kd = -9, tch = false; V.n = 0; ctx.scene('', '', '', 'grief', []); el('nav').replaceChildren(); el('footer').textContent = ''; F.cut('mher'); V.beat = 'drink'; G.prompt('Drink'); const start = bowl.lv = 1;
    ctx.direct({ locked: () => true, input(b) { tch = !!G.touch; G.down = !!b[0] || tch || performance.now() - kd < 700; }, key(e) { if (e.code === 'Enter' || e.code === 'Space') { kd = performance.now(); G.down = true; } return true; }, tick(dt) { if (!document.hidden && !G.hold) sip(Math.min(dt, .1)); } });
    /* a slow machine draws a picture in two seconds: a test steps it (tests/going-home.cjs) */ V.step = (sec, down) => { for (let i = 0; i < sec - 1e-6 && V.beat === 'drink'; i += .05) { G.down = !!down; G.advance(.05); sip(.05); } return V.n; };
    function sip(dt) {
      if (G.tap) { G.tap = 0; } rest = Math.max(0, rest - dt); hurt = Math.max(0, hurt - dt); const down = G.down && rest <= 0; k = cl(k + (down ? dt / 1.45 : -dt / .9), 0, 1); to('lift', rest > .55 ? .92 : k, .22); to('nod', mix(-.16, TIP[Math.min(2, n)], k) - (hurt > 0 ? .20 : 0), .3); to('lid', hurt > 0 ? .95 : .25 + .3 * k, .18); to('brow', hurt > 0 ? .75 : .45, .2); G.prompt(rest > 0 ? '' : 'Drink'); bowl.lv = Math.max((3 - n) / 3 * start, bowl.lv - dt * .5);
      if (k >= 1) { n++; V.n = n; k = .30; rest = 1.5; hurt = 1.1; try { HANDS16.sound('sip'); } catch (_) {} buzz(.10, .16, 120); if (n === 2) try { VO().play('lisuna_last_12', 4.12); } catch (_) {} if (n >= 3) { G.prompt(''); G.down = false; ctx.direct(null); V.beat = ''; bowl.lv = 0; el('footer').textContent = '↑ ↓ Choose    A / Enter Act'; later(.9, () => to('nod', -.2, 1)); return next(); } }
    }
  }
  return V;
})();
window.NO_VOICE16 = HH.noVoice16;
/* ===================== [NO VOICE 16] END ===================== */
