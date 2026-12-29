/* ===================== [GOING HOME 16] BEGIN · owner claudeA · HH.goingHome16 =====================
   The second half of The Last Line (docs/scripts/lisuna/open/the-last-line, F08 to F10), from Jessie's script and recordings. Jessie, 28 Dec 2026: "You pick what you think is
   best for both, and begin, make a song to convey the emotion". docs/GOING-HOME.md.
   What you play:
     take her home     Lisuna gets her arms under Aulinai; the first heave does not make it. Then she carries her, on your stick, at the pace somebody can. The weight sinks in her
                       arms: you hold her up again, or Lisuna goes down on a knee and has to get up. If her mother came to the beach she walks at Aulinai's head with a hand under it.
                       If nobody came, her mother is at the quern outside the house. "Mom." The stone stops.
     at Himal          the neighbours stand in the gap of the wall. She stands there with her in her arms and her arms start to shake; you hold her. One person moves, and who it is
                       comes from the last two days (speaks()). If nobody has a reason, it is her mother, on the wrong side of the wall.
     the stones        you carry them and set them, the others with you. Feet to the sea.
     bury her here     the same on the black beach, in sand that runs back in, above the tide line; too low, and the sea takes the top stones and you can put them back.
     Asha              had her promise not to sing the last line: she hears Lisuna's voice and knows. She lets it go.
   The song, "I'll bring the light" (docs/LAST-LINE-SONG.md), starts when she lifts her and never on the sand before that. It gives way to nothing at all at the wall.
   Cause and effect: where she lies is kept (story.grave16) and drawn on every later day; the one who spoke and the ones who did not remember it.
   Research: docs/BURIAL.md (lifting, the Keilan mound), docs/RESEARCH-CINEMA-ANIMATION.md (the hand that matters, then a face), docs/GOING-HOME.md.
   Performance: a handful of numbers, twenty stones, one dozen people at most; nothing is made per frame that the act's own cast does not already make. Saves: story.home16 while it
   goes on, story.grave16 after; both optional. */
HH.goingHome16 = (() => {
  const G = { on: true, err: null, live: '', page: '', beat: '', hold: false, step: null, log: [], sag: 0, grip: 1 }, TAU = 6.28318, FOV = { v: 1 };
  const bad = (e, w) => { G.err = w + ' ' + String(e && e.stack || e).slice(0, 400); }, cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), mix = (a, b, k) => a + (b - a) * k, gy = (x, z) => c117Gy(x, z);
  const LL = () => HH.lastLine16, R = () => HH.reach16, VO = () => HH.lastVoice16, snd = (k, v) => { try { effect112(k, { level: v, cooldown: 0 }); } catch (_) {} }, buzz = (a, b, ms) => { try { rumble(a, b, ms); } catch (_) {} }, person = n => { try { const e = campaignPerson70(n); return e && !e.dead ? e : null; } catch (_) { return null; } };

  /* ---------- the slow numbers: each goes where it is sent and gets there softly (as in 055zzzzzzk) ---------- */
  const N = {}, to = (n, v, s) => { const q = N[n]; q.to = v; q.s = s || 1; }, slow = (n, v) => { N[n] = { a: v, b: v, to: v, s: 1 }; }, g = n => N[n].b;
  const START = { up: 1, sink: 0, nod: -.10, turn: 0, lean: 0, shake: 0, lay: 0, cry: .7, down: -.5, lid: .2, brow: .45, knit: .9, mum: 0, stone: 0, dig: 0, bend: 0, reach: 0, low: 0 }; for (const n in START) slow(n, START[n]);
  let clock = 0, last = 0;
  const LATER = [], later = (t, fn) => LATER.push({ t, fn }), flush = () => { while (LATER.length) LATER.shift().fn(); };
  function advance(dt) { clock += dt; for (let i = 0; i < LATER.length; i++) if ((LATER[i].t -= dt) <= 0) LATER.splice(i--, 1)[0].fn(); for (const n in N) { const q = N[n], f = 1 - Math.exp(-dt * 4.4 / q.s); q.a += (q.to - q.a) * f; q.b += (q.a - q.b) * f; } walkers(dt); }

  /* ---------- the song. Streamed; the beach has none, and neither has the wall ---------- */
  const M = { p: null, q: null, name: '', want: 0, v: 0, vq: 0, sec: 1, seen: 0 }, SECT = { out: [68.45, 82.39, 96.61], climb: 104.01, over: 133.3 } /* seconds, from the manifest of the cello song, on the branch music/last-line-57 */, LEVEL = .42;
  /* Two Taps (52 s, Jessie and Codex, 28 Dec 2026) is the song of this now. It is played by HH.openAir16.walk, as when Lisuna leaves her there: once, on the first way inland off that beach, whether or
     not she has Aulinai in her arms. Jessie, 28 Dec 2026, of the cello song after it: "It still sounds really electonric and bad tbh", then "Let's just keep the codex one until we can fix this one". The cello's recordings are on the branch music/last-line-57 and not in the game; with them back in game/audio/music/lastline, G.cello plays them. */
  G.cello = false; G.taps = null;
  function tapsStep(dt) { const q = G.taps; if (!q) return; const c = q.tapsCue; if (c && c.t) c.t = G.said ? .28 : .64;   /* under her words, not over them */ if (!HH.openAir16?.walk?.(q, dt)) { G.log.push('two taps over'); G.taps = null; } else if (!c && q.tapsCue) G.log.push('two taps'); }
  function tapsEnd(sec) { const q = G.taps; if (!q || !q.tapsCue) return; q.tapsCue.fall = sec || 1.5; HH.openAir16.walk(q, 0, true); G.taps = null; G.log.push('two taps fades'); }
  function song(name, sec) { if (!G.cello || typeof MUSICPOOL16 === 'undefined') return; if (M.name === name) return; hushSong(1.2); try { M.p = MUSICPOOL16.take('audio/music/lastline/' + name + '.m4a', false); M.name = name; M.v = 0; M.want = 1; M.sec = sec || 1.5; MUSICPOOL16.play(M.p); G.log.push('song ' + name); } catch (e) { bad(e, 'song'); } }
  function hushSong(sec) { if (!M.p) return; if (M.q) MUSICPOOL16.give(M.q); M.q = M.p; M.vq = M.v; M.qs = sec || 1; M.p = null; M.name = ''; M.v = 0; }
  const vol = (p, v) => { v = v * (S.music ? S.volume : 0) * LEVEL; if (p.g) p.g.gain.value = v; else p.a.volume = cl(v, 0, 1); };
  const at = () => M.p ? M.p.a.currentTime || 0 : 0;
  function musicTick(dt) {
    if (M.p || M.q) { try { window.HearthSoundtrack?.hush(2.6); } catch (_) {} if (typeof SCORE16 !== 'undefined') SCORE16.silentUntil = Math.max(SCORE16.silentUntil || 0, performance.now() + 4000); }
    if (M.p) { M.v += cl(M.want - M.v, -dt / M.sec, dt / M.sec); vol(M.p, M.v); if (!document.hidden) MUSICPOOL16.play(M.p); if (M.p.a.ended) { MUSICPOOL16.give(M.p); M.p = null; M.name = ''; } }
    if (M.q) { M.vq -= dt / M.qs; if (M.vq <= 0) { MUSICPOOL16.give(M.q); M.q = null; } else vol(M.q, M.vq); }
  }
  /* The walk is as long as this island makes it; the song is not. left: seconds of walking still to go. The lament under her tune can be left at the end of a phrase (it goes straight on to the part
     that climbs and breaks, so that is over when she is home), or come round once more. Never in the middle of anything: a short way simply ends where it ends. */
  function steer(left) {
    if (M.name !== 'carry' || !M.p || M.p.a.seeking) return; const t = at(), here = e => t > e - .12 && t < e + .3, rest = SECT.over - SECT.climb;
    for (let i = 0; i < SECT.out.length; i++) if (here(SECT.out[i])) { if (left < (SECT.out[i + 1] || SECT.climb) - SECT.out[i] + rest) jump(SECT.climb); return; }
    if (here(SECT.climb) && left > SECT.climb - SECT.out[0] + rest) jump(SECT.out[0]);
  }
  function jump(s) { const v = M.v; hushSong(.5); M.p = MUSICPOOL16.take('audio/music/lastline/carry.m4a', false); M.name = 'carry'; M.v = v * .3; M.want = 1; M.sec = .25; const p = M.p, go = () => { try { p.a.currentTime = s; } catch (_) {} }; if (p.a.readyState > 0) go(); else p.a.addEventListener('loadedmetadata', go, { once: true }); MUSICPOOL16.play(p); G.log.push('song to ' + s); }
  let mT = 0; setInterval(() => { const n = performance.now() * .001, dt = Math.min(.5, n - mT || .05); mT = n; if (G.live && n > (G.quietT || 0)) { G.quietT = n + 1; /* the island's own score keeps out of all of it */ try { window.HearthSoundtrack?.hush(2.6); } catch (_) {} if (typeof SCORE16 !== 'undefined') SCORE16.silentUntil = Math.max(SCORE16.silentUntil || 0, performance.now() + 2600); } if (!M.p && !M.q) return; if (!HH.islandNight?.active) { if (M.p) hushSong(.6); } try { musicTick(dt); } catch (e) { bad(e, 'music'); M.p = M.q = null; } }, 50);

  /* ---------- words: theirs low in the picture, the one button in the corner. Text only (as on the beach, 055zzzzzze) ---------- */
  let box = null, line = null, key = null, dark = null, lineT = 0, keyS = '';
  function ui() {
    if (box) return; box = document.createElement('section'); /* her chapter hides every div on the page */ box.id = 'home16'; box.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;font-family:Georgia,"Iowan Old Style",serif;color:#f6efe1;text-shadow:0 1px 2px #000,0 0 7px #000d,0 0 20px #000a';
    dark = document.createElement('div'); dark.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0'; line = document.createElement('div'); line.setAttribute('role', 'status'); line.style.cssText = 'position:absolute;left:12%;right:12%;bottom:max(8vh,calc(env(safe-area-inset-bottom) + 20px));text-align:center;font-size:clamp(17px,3vh,25px);line-height:1.34;opacity:0;transition:opacity .22s';
    key = document.createElement('div'); key.style.cssText = 'position:absolute;right:max(4.5vw,env(safe-area-inset-right));bottom:max(5vh,calc(env(safe-area-inset-bottom) + 14px));display:flex;align-items:center;gap:.6em;font-size:clamp(16px,2.7vh,22px);opacity:0;transition:opacity .5s;touch-action:none;user-select:none;-webkit-user-select:none';
    key.innerHTML = '<span></span><i style="display:inline-grid;place-items:center;min-width:1.55em;height:1.55em;box-sizing:border-box;border-radius:1em;border:1.5px solid #f6efe1;font:700 .72em/1 system-ui,sans-serif">A</i>'; box.append(dark, line, key); document.body.append(box);
    key.addEventListener('pointerdown', e => { G.touch = 1; G.tap = 1; e.stopPropagation(); }); for (const k of ['pointerup', 'pointercancel', 'pointerleave']) key.addEventListener(k, () => { G.touch = 0; });
  }
  const say = (s, sec) => { ui(); line.textContent = s; line.style.opacity = '1'; lineT = sec; G.said = s; };
  function prompt(s) { ui(); if (keyS === s) return; keyS = s; G.key = s; if (s) key.firstChild.textContent = s; key.style.opacity = s ? '1' : '0'; key.style.pointerEvents = s ? 'auto' : 'none'; }
  /* a walk can be long; a film goes to black and is further on */
  function black(v, sec) { ui(); dark.style.transition = 'opacity ' + (sec || .9) + 's'; dark.style.opacity = v ? '1' : '0'; }
  function clear() { if (!box) return; line.style.opacity = '0'; lineT = 0; prompt(''); G.touch = G.tap = 0; }
  /* on her way there is nothing on the picture but the picture; the compass comes back for a while if somebody has plainly lost the way */
  const bare = on => { try { LL().bare(on); } catch (_) {} };
  let was = false; const press = (b, held) => { const d = !!b[0] || held.has('Enter') || held.has('Space') || !!G.touch, r = d && !was || !!G.tap; was = d; G.tap = 0; G.down = d; return r; };

  /* ---------- the two of them ---------- */
  /* C: who carries, on her feet. s: 1 Aulinai's head is on her right, -1 on her left */
  const C = { x: 0, y: 0, z: 0, yaw: 0, s: 1 }, HER = { who: 'Aulinai', dna: null, age: 19, x: 0, y: 0, z: 0, yaw: 0, pose: 'home16held', k: 1, corpse16: true, kin16: true, airborne: true, face: null, held: null, pale: { uid: 19, k: ['tilt'] } }, SHUT = { dead: 1, lid: 1, jaw: .10, lx: 0, ly: 0 };
  const BK = new Float64Array(3), KN = new Float64Array(3), HD = new Float64Array(3), BL = new Float64Array(3), OB = { roll: .6, out: .1, wrist: .9 }, THINGS = [{ m: 'lastCord16', bone: 19 }, { m: 'lastBraid16', bone: 21 }];
  /* HGT, FWD: how high and how far out she is held. For whoever looks on (HIGH, NEAR) against her chest, where Lisuna's arms reach: at .80 and .30 both palms were 8 cm short and nothing held her.
     Out of Lisuna's own eyes she stays lower, or she would fill the picture. UNDER: the arm under the knees goes below the skirt as well as the legs; at the height of the legs it came up through the matting */
  const LEAN = .30, FWD = .30, HGT = .80, HIGH = .13, NEAR = .06, UNDER = .13, HEAD = .47; let bump = 0, gait = 0, swing = 0, near = 0;
  function dead(site) { const o = LL().body; if (!HER.dna) { HER.dna = o.dna || site.dna || c117Dna('Aulinai').dna; if (!HER.dna.storyWear16) Object.assign(HER.dna, { storyWear16: 'Aulinai', islandBorn115: true, hhOriginalAge: 19 }); HER.pale.uid = HER.dna.uid ?? 19; HER.face = SHUT; if (!o.aged16) { o.aged16 = 1; try { ROT16.decay({ tid: 'body', victim: 'Aulinai', bodyDNA63: HER.dna, cx: site.x, cz: site.z, y: site.y, dayDied: Math.max(1, (dayCount || 2) - 1) }, 20); } catch (e) { bad(e, 'dead'); } } } near = L_near(); THINGS[0].bone = near ? 21 : 19; THINGS[1].bone = near ? 19 : 21; HER.held = THINGS; HER.airborne = true; return HER; }
  /* the hand that did not slip off lies on her belly, however she is carried */
  function limp() { const q = R(), k = HER.pose === 'home16held' ? 1 : HER.pose === 'home16down' ? 1 - ss(HER.k) : 0; if (k > .01) { q.hand(HER.dna, C.s > 0 ? 0 : 1, BL[0], BL[1], BL[2], k, OB); } q.fingers(HER.dna, 0, 'limp', 'limp', 1); q.fingers(HER.dna, 1, 'limp', 'limp', 1); return HER; }
  const L_near = () => { const n = LL().acted?.near; return n === 0 || n === 1 ? n : near; };
  /* across her front, the back higher than the hips, the knees over one arm: where that puts her, and where the two hands have to be */
  function cradle(sag) {
    const s = C.s, c = Math.cos(C.yaw), n = Math.sin(C.yaw), ax = s * c, az = -s * n, fx = -n, fz = -c, a = LEAN - .06 * sag, ca = Math.cos(a), sa = Math.sin(a), h = HGT + (own ? 0 : HIGH) - .10 * sag + bump, y = C.y + h * (1 - .52 * g('sink')), f = FWD - (own ? 0 : NEAR) + .03 * sag + .06 * g('sink'), px = C.x + fx * f - ax * .10, pz = C.z + fz * f - az * .10;
    HER.yaw = Math.atan2(ax, az); HER.x = px; HER.z = pz; HER.y = y - .115; HER.k = 1; HER.pose = 'home16held';
    const nx = -ax * sa, ny = ca, nz = -az * sa, ux = ax * ca, uy = sa, uz = az * ca, q = .92;   /* n: out of her chest. u: up her spine */
    const rib = own ? .075 : .155; /* seen from outside, her hand comes round the far ribs */ BK[0] = px + ux * .29 - nx * .055 + fx * rib; BK[1] = y + uy * .29 - ny * (own ? .085 : .05); BK[2] = pz + uz * .29 - nz * .055 + fz * rib;
    const tx = -ux * Math.cos(q) + nx * Math.sin(q), ty = -uy * Math.cos(q) + ny * Math.sin(q), tz = -uz * Math.cos(q) + nz * Math.sin(q); KN[0] = px + tx * .25 + fx * .070; KN[1] = y + ty * .25 - .075 - UNDER; KN[2] = pz + tz * .25 + fz * .070;
    BL[0] = px + ux * .17 + nx * .150 + fx * .02; BL[1] = y + uy * .17 + ny * .150; BL[2] = pz + uz * .17 + nz * .150 + fz * .02;
    HD[0] = px + ux * HEAD; HD[1] = y + uy * HEAD + .03; HD[2] = pz + uz * HEAD;
  }
  C117_POSE.home16held = (A, D, k, t) => {
    const s = C.s, w = swing, l = 1 - .25 * k * 0; A.P0[0] = .115; A.P0[1] = 1.53 - (LEAN - .06 * G.sag) * k; A.legs = LH; LH[0] = .92 + w * .05; LH[1] = -1.86 + w * .10; LH[2] = .80 - w * .05; LH[3] = -1.66 - w * .08; A.T1[0] = -.10; A.T1[1] = -s * .16; A.T1[2] = w * .05;
    const m = g('mum'); A.H1[0] = mix(.44 + w * .06, .06, m); A.H1[1] = -s * mix(.30, .42, m); A.H1[2] = -s * .08;
    /* the arm away from Lisuna has slipped off and hangs; the other lies on her own belly */
    const far = s > 0 ? 1 : 0; if (far) { A.ra = -1.02 + w * .20; A.rz = .22; A.rf = .16; A.la = .42; A.lz = .26; A.lf = 1.15; } else { A.la = -1.02 + w * .20; A.lz = -.22; A.lf = .16; A.ra = .42; A.rz = -.26; A.rf = 1.15; }
  }; const LH = [0, 0, 0, 0], LS = [0, 0, 0, 0], LC = [0, 0, 0, 0], LM = [0, 0, 0, 0];
  /* laid straight in the place that is hers: arms along her, the head level */
  /* her mother at the hand mill: down on both knees, sitting on her heels, over the stone */
  const MK = [1.10, -2.66, 1.10, -2.66]; C117_POSE.home16mill = (A, D, k, t) => { C117_POSE.mill16(A, D, k, t); A.P0[0] = D.legLen * .29; A.P0[1] = A.P0[2] = A.P0[3] = 0; A.legs = MK; A.T1[0] = -.46 - .083 * Math.sin(k); A.T1[1] = -.07 * Math.cos(k); A.H1[0] = -.20; };
  C117_POSE.home16laid = A => { A.P0[0] = .105; A.P0[1] = 1.55 + (W.su || 0); A.legs = LS; LS[0] = .03; LS[1] = -.05; LS[2] = .0; LS[3] = -.05; A.la = A.ra = .10; A.lf = A.rf = .20; A.lz = -.05; A.rz = .05; A.T1[0] = A.T1[1] = A.T1[2] = 0; A.H1[0] = .02; A.H1[1] = C.s * .10; A.H1[2] = 0; };
  /* from one to the other: hold() above and laid below, k of the way down */
  const W = { x: 0, y: 0, z: 0, yaw: 0, A: null, kind: 'mound' };
  C117_POSE.home16down = (A, D, k, t) => { C117_POSE.home16held(A, D, 1, t); const a = [A.P0[1], A.la, A.lf, A.lz, A.ra, A.rf, A.rz, A.H1[0], A.H1[1], A.H1[2], A.T1[0], A.T1[1]], l0 = LH[0], l1 = LH[1], l2 = LH[2], l3 = LH[3]; C117_POSE.home16laid(A); const u = ss(k); A.P0[1] = mix(a[0], A.P0[1], u); A.la = mix(a[1], A.la, u); A.lf = mix(a[2], A.lf, u); A.lz = mix(a[3], A.lz, u); A.ra = mix(a[4], A.ra, u); A.rf = mix(a[5], A.rf, u); A.rz = mix(a[6], A.rz, u); A.H1[0] = mix(a[7], A.H1[0], u); A.H1[1] = mix(a[8], A.H1[1], u); A.H1[2] = mix(a[9], A.H1[2], u); A.T1[0] = mix(a[10], A.T1[0], u); A.T1[1] = mix(a[11], A.T1[1], u); LS[0] = mix(l0, LS[0], u); LS[1] = mix(l1, LS[1], u); LS[2] = mix(l2, LS[2], u); LS[3] = mix(l3, LS[3], u); };
  function lower(u) { cradle(G.sag); if (u <= 0) return; if (G.tip) G.tip(); const e = ss(u), yaw = W.yaw - Math.PI / 2, x = mix(HER.x, W.x, e), z = mix(HER.z, W.z, e); HER.x = x; HER.z = z; HER.y = mix(HER.y, W.y + (g('dig') > .5 ? -.10 : 0), e); HER.yaw += wrap(yaw - HER.yaw) * e; HER.k = u; HER.pose = 'home16down'; const ax = Math.sin(HER.yaw), az = Math.cos(HER.yaw); BK[0] = mix(BK[0], HER.x + ax * .28, e); BK[2] = mix(BK[2], HER.z + az * .28, e); KN[0] = mix(KN[0], HER.x - ax * .24, e); KN[2] = mix(KN[2], HER.z - az * .24, e); BK[1] = mix(BK[1], HER.y + .20, e); KN[1] = mix(KN[1], HER.y + .20, e); }

  /* Lisuna. Her legs are the walk's own; her back leans away from the weight, her arms are where the weight is */
  let own = false;   /* the picture is out of her own eyes: her arms are drawn for themselves (LIFT16) */
  C117_POSE.home16me = (A, D, k, t) => {
    const q = g('sink'), b = g('bend'), sh = g('shake'), tr = sh * (.012 * Math.sin(clock * 47) + .010 * Math.sin(clock * 61 + 1)), br = Math.sin(clock * (1.6 + 1.2 * sh)) * .018, load = k;
    A.T1[0] = (A.T1[0] || 0) * .5 + (.10 + .05 * G.sag) * load * (1 - q) + br - .34 * q - .9 * b + g('lean'); A.T1[1] = (A.T1[1] || 0) * .35; A.T1[2] = (A.T1[2] || 0) * .5 + tr * .6; A.H1[0] = g('nod') + br - .12 * G.sag; A.H1[1] = g('turn') + C.s * .16 * load; A.H1[2] = tr;
    if (q > .01 || b > .01) { A.P0[0] = D.legLen * (1 - .46 * q - .42 * b * (1 - q)); A.legs = LC; const e = Math.max(q, b); LC[0] = .35 * q + 1.35 * b * (1 - q); LC[1] = -.05 - 2.25 * q - 2.0 * b * (1 - q); LC[2] = 1.55 * q + 1.05 * b * (1 - q); LC[3] = -.05 - 1.55 * q - 1.85 * b * (1 - q); }
    const lo = g('low'); if (lo > .01) { /* down on both knees, sitting back, to get her face over her */ A.P0[0] = mix(A.legs === LC ? A.P0[0] : D.legLen, D.legLen * .29, lo); if (A.legs !== LC) LC[0] = LC[1] = LC[2] = LC[3] = 0; A.legs = LC; for (let i = 0; i < 4; i++) LC[i] = mix(LC[i], MK[i], lo); }
    if (own) { A.la = A.ra = -1.1; A.lf = A.rf = .1; A.lz = -.1; A.rz = .1; } else if (load > .1) { A.la = A.ra = .72; A.lf = A.rf = 1.25; A.lz = -.08; A.rz = .08; } else { A.la = .14 + .9 * b; A.ra = .14 + .9 * b; A.lf = A.rf = .34; A.lz = -.03; A.rz = .03; }
  };
  const FACE = { brow: 0, browIn: 0, wide: 0, jaw: 0, smile: 0, lid: 0, lx: 0, ly: 0, pucker: 0, tears: 0 }, ME = { chase16: false, spd: 0, anim: 0, mvf: 0, k: 1, face: FACE, held: null }, BELT = [{ m: 'lastWool16', bone: 0, off: [.10, .062, -.118], rot: [1.45, .1, 1.35], s: .8 }], HO = { roll: .75, out: .12, wrist: -.25 }, MO = { roll: 1.9, out: -.4, wrist: .1 };   /* MO: her mother's palm under Aulinai's head */
  let story = null, seen = -9;
  if (typeof LEADSKIN16 !== 'undefined' && LEADSKIN16.drawEyes) { const old = LEADSKIN16.drawEyes; LEADSKIN16.drawEyes = function (m, f, l, b, a) { return old.call(this, m, f, l, b, performance.now() * .001 - seen < .4 ? Math.max(a || 0, FACE.tears) : a); }; }
  function face() { const c = g('cry'), b = Math.max(0, Math.sin(clock * 1.9)) * c, sh = g('shake'), v = VO()?.cur && /^lisuna/.test(VO().cur) ? VO().jaw() : -1, bl = Math.max(0, 1 - Math.abs((clock * .37 % 1) - .5) * 26); FACE.brow = g('brow') + b * .08; FACE.browIn = g('knit'); FACE.jaw = Math.max(v >= 0 ? v * .62 : 0, .05 + .10 * G.sag + .08 * sh + b * .06); FACE.smile = -.40 - b * .08; FACE.pucker = -.10 - .12 * sh; FACE.lid = Math.max(g('lid'), bl); FACE.ly = g('down'); FACE.tears = .5 + .7 * c; }
  /* her two hands on the weight, whoever looks */
  function hands(dna) { if (own) return; const q = R(), b = C.s > 0 ? 1 : 0; HO.roll = .95; HO.out = .16; HO.wrist = -.2; q.hand(dna, b, BK[0], BK[1], BK[2], 1, HO); q.hand(dna, 1 - b, KN[0], KN[1], KN[2], 1, HO); q.fingers(dna, 0, 'half', 'half', 1); q.fingers(dna, 1, 'half', 'half', 1); }
  function lisuna(load) { face(); seen = performance.now() * .001; ME.k = load; ME.held = story && story.strandCloth ? BELT : null; const d = c117Dna('Lisuna').dna; if (load > .5) hands(d); return d; }

  /* ---------- the others ---------- */
  /* one row each: where, which way, what they are doing. k is the row's number, so a pose finds its own row */
  const ACT = [], SO = { roll: .95, out: .22, wrist: -.2 }; let speaking = '';
  /* where her mother stands to have her palm under Aulinai's head: on rising ground beside Lisuna her shoulder was too high for it, and the hand hung in the air (36366325, 28 Dec). The nearest place
     round the head she can reach it from; where there is none the hand stays down. SHO: her shoulder above the ground. HAND: x, z, and how far she is turned from the plain place at the side */
  const SHO = 1.19, HAND = [0, 0, 0], reach = (x, y, z) => Math.hypot(Math.max(0, Math.hypot(HD[0] - x, HD[2] - z) - .13), y + SHO - HD[1]);
  function beside() { cradle(.5); const a0 = Math.atan2(C.s * Math.cos(C.yaw), -C.s * Math.sin(C.yaw)); let best = 1e9; for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) { const t = (i & 1 ? -1 : 1) * Math.ceil(i / 2) * .26, r = .50 - j * .06, x = HD[0] + Math.sin(a0 + t) * r, z = HD[2] + Math.cos(a0 + t) * r, y = gy(x, z); if (Math.hypot(x - C.x, z - C.z) < .5) continue; const k = Math.max(0, reach(x, y, z) - .42) * 6 + Math.abs(t) * .2 + j * .05 + (HH.lastLine16.open(C.x, C.y + 1, C.z, x, y + 1, z, .2) ? 0 : 1); if (k < best) { best = k; HAND[0] = x; HAND[1] = z; HAND[2] = t; } } return HAND; }
  function add(who, x, z, yaw, o) { const a = Object.assign({ who, x, z, y: gy(x, z), yaw, face: null, nod: 0, nodT: 0, look: 0, lookT: 0, bend: 0, bendT: 0, sp: .9, an: 0, mv: 0, path: null, then: null, stone: -1, hand: 0, handT: 0, kneel: 0, kneelT: 0, id: ACT.length, seed: ACT.length * 1.7, opt: null }, o || {}); a.opt = { k: a.id + 1, chase16: true, spd: 0, anim: 0, mvf: 0, look: 0, talk: false, face: null, seed: a.seed, hide: true }; a.F = { brow: .1, browIn: .5, wide: 0, jaw: 0, smile: -.22, lid: .16, lx: 0, ly: 0, pucker: 0, tears: 0 }; ACT.push(a); return a; }
  const who = n => ACT.find(a => a.who === n);
  C117_POSE.home16man = (A, D, k, t) => {
    const a = ACT[k - 1]; if (!a) return; a.hh = D.H; const b = ss(a.bend), q = ss(a.kneel), s = Math.sin(clock * .9 + a.seed); A.T1[0] = (A.T1[0] || 0) - 1.02 * b - .22 * q + s * .010; A.T1[2] = (A.T1[2] || 0) + s * .012; A.H1[0] = a.nod + .25 * b; A.H1[1] = a.look; const full = a.stone >= 0 ? 1 : 0;
    A.la = mix(.10, .86, Math.max(b, full)); A.ra = mix(.10, .86, Math.max(b, full)); A.lf = A.rf = mix(.26, mix(.55, 1.32, full), Math.max(b, full)); A.lz = -.04 - .10 * full; A.rz = .04 + .10 * full;
    /* a full jar on her hip, and down to the ground: the knees first, the arm last (055zzzzh setDown16) */
    if (a.jar === 1) { const m = ss((a.jarK - .35) / .65); A.T1[0] += .42 * b; A.ra = .38 + .14 * m; A.rf = 1.28 - 1.05 * m; A.rz = .27 - .12 * m; A.la = .16 + .5 * m; A.lf = .4 + .3 * m; A.lz = -.09; }
    if (b > .02 || q > .02) { A.P0[0] = D.legLen * (1 - .30 * b * (1 - q) - .46 * q); A.legs = LM; LM[0] = mix(1.05 * b, .35, q); LM[1] = mix(-.05 - 1.25 * b, -2.3, q); LM[2] = mix(.85 * b, 1.55, q); LM[3] = mix(-.05 - 1.15 * b, -1.6, q); }
    if (a.low) { A.P0[0] = D.legLen * .29; A.legs = LM; for (let i = 0; i < 4; i++) LM[i] = MK[i]; A.T1[0] -= .06 + (a.tilt || 0); } /* down on both knees, sitting on her heels */
  };
  function walkers(dt) {
    for (const a of ACT) { const e = 1 - Math.exp(-dt * 3.2); a.nod += (a.nodT - a.nod) * e; a.look += (a.lookT - a.look) * e; a.bend += cl(a.bendT - a.bend, -dt / .62, dt / .62); a.kneel += cl(a.kneelT - a.kneel, -dt / .9, dt / .9); a.hand += cl(a.handT - a.hand, -dt / .9, dt / .9);
      let v = 0; if (a.path) { const p = a.path[0], d = Math.hypot(p[0] - a.x, p[1] - a.z); if (d < .10) { a.path.shift(); if (!a.path.length) { a.path = null; const f = a.then; a.then = null; if (f) f(a); } } else { v = Math.min(a.sp, d * 3 + .15) * (1 - .8 * a.bend); const y1 = c117Yaw(p[0] - a.x, p[1] - a.z); a.yaw += wrap(y1 - a.yaw) * (1 - Math.exp(-dt * 6)); a.x += (p[0] - a.x) / d * v * dt; a.z += (p[1] - a.z) / d * v * dt; } } else if (a.turn !== undefined) a.yaw += wrap(a.turn - a.yaw) * (1 - Math.exp(-dt * 3.4));
      a.mv += (v - a.mv) * (1 - Math.exp(-dt * 8)); a.an += a.mv * dt * 4.6; a.y = gy(a.x, a.z); }
  }
  /* the water jar everybody carries (052 workJug19, the same size): it was nine flat orange sides. [S] the islands' pots were built up by hand without a wheel, rubbed
     smooth with a pebble and fired in an open fire, so they are brown and red with black clouds where the smoke lay (docs/GOING-HOME.md) */
  C117_BUILD.workJug19 = d => { const Y = [.080, .082, .10, .14, .19, .24, .285, .32, .35, .375, .395, .415, .432, .442, .438, .415, .38], K = [0, .070, .092, .122, .140, .144, .134, .114, .088, .068, .060, .060, .066, .066, .054, .048, .046], S = 30, L = Y.length, P = [], Q = [], M = [];
    for (let i = 0; i <= S; i++) { const a = i / S * TAU, c = Math.cos(a), n = Math.sin(a); for (let j = 0; j < L; j++) { const o = j > 1 && j < 14 ? 1 + (vn82(c * 1.6 + 4, Y[j] * 9, n * 1.6 + 2) - .5) * .055 : 1, x = c * K[j] * o, z = n * K[j] * o; P.push([x, Y[j], z]); const A = j ? j - 1 : 0, B = Math.min(L - 1, j + 1), dy = Y[B] - Y[A], dr = K[B] - K[A], l = Math.hypot(dy, dr) || 1; M.push(j ? [c * dy / l, -dr / l, n * dy / l] : [0, -1, 0]);
      const f = ss((vn82(c * 1.3 + 9, Y[j] * 5 + 1, n * 1.3 + 5) - .46) / .30), g = .86 + .26 * vn82(c * 5, Y[j] * 60, n * 5), w = j > 13 ? .30 : 1; Q.push([mix(.262, .098, f) * g * w, mix(.156, .074, f) * g * w, mix(.100, .062, f) * g * w]); } }
    for (let i = 0; i < S; i++) for (let j = 0; j < L - 1; j++) for (const [p, q] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const k = (i + p) * L + j + q; mbV(d, P[k], M[k], Q[k]); } };
  /* the hand mill of her mother's scenes (055zzzr quern16, mill16, the same sizes): it was two smooth pale drums. [S] the islanders pecked them out of basalt full of bubbles, two round stones with
     a hole in the middle, for roasted barley (docs/CRAFTING.md, docs/GOING-HOME.md): dark, pitted, never quite round, with flour in the pits where it comes out */
  const drum = (d, K, floury, seed) => { const S = 44, L = K.length, P = [], Q = [], M = [];
    for (let i = 0; i <= S; i++) { const a = i / S * TAU, c = Math.cos(a), n = Math.sin(a); for (let j = 0; j < L; j++) { const [r, y] = K[j], o = 1 + (vn82(c * 1.4 + seed, y * 6, n * 1.4 + 3) - .5) * .05 + (vn82(c * 9 + seed, y * 50, n * 9) - .5) * .022, x = c * r * o, z = n * r * o, h = y + (y > .02 ? (vn82(x * 26 + 5, seed, z * 26) - .5) * .007 : 0); P.push([x, h, z]); const A = K[Math.max(0, j - 1)], B = K[Math.min(L - 1, j + 1)], dy = B[1] - A[1], dr = B[0] - A[0], l = Math.hypot(dy, dr) || 1; M.push([c * dy / l, -dr / l, n * dy / l]);
      const pit = ss((vn82(x * 74 + 9, y * 74 + seed, z * 74 + 4) - .60) / .12), g = (.88 + .30 * vn82(x * 15 + 2, y * 15, z * 15 + seed)) * (1 - .62 * pit), f = floury(r, y) * ss((vn82(x * 11 + 1, y * 11, z * 11 + 8) - .30) / .3); Q.push([mix(.25 * g, .62, f), mix(.238 * g, .47, f), mix(.226 * g, .30, f)]); } }
    for (let i = 0; i < S; i++) for (let j = 0; j < L - 1; j++) for (const [p, q] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const k = (i + p) * L + j + q, a = P[k], b = M[k]; d.v(a[0], a[1], a[2], b[0], b[1], b[2], Q[k]); } };
  /* the stones themselves are drawn with the rock's own skin (055zzzzz1), wherever a scene puts the mill down; the act's own model keeps the wood and the flour */
  ib82Def('rock82quern16', s => drum(s, [[.255, -.04], [.292, .004], [.303, .030], [.301, .062], [.292, .084], [.280, .097], [.266, .102], [.250, .102], [.12, .101], [0, .101]], (r, y) => y > .09 && r > .24 ? .55 : 0, 2), { yaw: false });
  ib82Def('rock82mill16', s => drum(s, [[.22, .002], [.246, .010], [.253, .034], [.247, .060], [.234, .080], [.218, .092], [.198, .097], [.15, .093], [.10, .086], [.068, .085], [.052, .080], [.044, .068], [.041, .040], [.040, .008]], (r, y) => r < .10 && y > .06 ? .3 : 0, 7), { yaw: false });
  C117_BUILD.quern16 = d => { /* what has come out between the stones: a low drift of roasted meal along the rim, and some over the edge */ for (let i = 0; i < 26; i++) { const a = -1.3 + i * .085, w = Math.sin(Math.PI * i / 25), e = vn82(i * .9, 3, 5); mbEll(d, [Math.cos(a) * (.266 + .012 * e), .098, Math.sin(a) * (.266 + .012 * e)], [.012 + .026 * w * e, .003 + .0035 * w * e, .034 - .010 * e], [.20 + .04 * e, .148 + .03 * e, .092 + .02 * e], 7, .4); } };
  C117_BUILD.mill16 = d => { mbCyl(d, [0, .010, 0], [0, .014, 0], .042, .042, 12, [.05, .042, .034], true);
    /* the handle: a peg of heather wood, dark and shining where hands have been on it */ mbCyl(d, [.174, .066, 0], [.175, .150, .002], .0195, .0165, 10, [.165, .098, .055], true); mbCyl(d, [.175, .150, .002], [.174, .222, -.001], .0165, .0185, 10, [.118, .066, .038], true); mbEll(d, [.174, .222, -.001], [.0185, .010, .0185], [.128, .073, .042], 8, .4); };
  const JAR = { hand: 'r', m: 'workJug19', off: [0, -.085, 0], upright: true, grip: .36 };
  const go = (a, x, z, then, sp) => { if (!a) return; a.path = [[x, z]]; a.then = then || null; if (sp) a.sp = sp; }, look = (a, x, z) => { if (a) a.turn = c117Yaw(x - a.x, z - a.z); };
  function people() { const j = VO()?.jaw() ?? -1; for (const a of ACT) { if (a.off) continue; const o = a.opt, F = a.F, on = speaking === a.who; o.chase16 = a.mv > .06; o.spd = a.mv; o.mvf = Math.min(1, a.mv / 1.1); o.anim = a.an; F.lid = Math.max(a.nod < -.2 ? .42 : .14, Math.max(0, 1 - Math.abs(((clock * .31 + a.seed) % 1) - .5) * 28)); F.ly = a.nod < -.2 ? -.6 : 0; F.jaw = on ? j >= 0 ? j * .6 : .12 : 0; o.face = F; o.talk = false;
      if (a.hand > .01 && a.at) { const d = c117Dna(a.who).dna, p = a.at; a.at === HD && R().hand(d, a.hs ?? 1, p[0], p[1] - .035, p[2], ss(a.hand) * (1 - ss((reach(a.x, a.y, a.z) - .48) / .14)), MO); } if (a.jar) { o.held = a.jar === 1 ? JAR : null; if (a.jar === 2) c117Put('workJug19', c117TRS(a.jx, a.jy, a.jz, a.jyaw)); } const b = ss(a.bend), full = a.jar ? 0 : a.stone >= 0 ? 1 : b; if (full > .02) { const d = c117Dna(a.who).dna, c = Math.cos(a.yaw), n = Math.sin(a.yaw), H = a.hh || 1.74, f = mix(.27, .40, b), x = a.x - n * f, z = a.z - c * f, y = a.y + mix(H * .54, .14, b), w = .13; R().hand(d, 0, x - c * w, y - .06, z + n * w, full, SO); R().hand(d, 1, x + c * w, y - .06, z - n * w, full, SO); if (a.stone >= 0) stoneAt(1, a.stone, a.id % 3, x, y, z, a.yaw + a.id, .92); }
      c117Cast(a.who, a.x, a.y, a.z, a.yaw, 'home16man', o); } }

  /* ---------- stones: hers, the loose ones, the ones in somebody's arms. Drawn with the island's own (BURY16) ---------- */
  const ST = { n: 0, pit: 0, heap: 0, m: new Array(80).fill(''), d: new Float32Array(80 * 5), t: 0 }, NAME = [0, 1].map(f => [0, 1, 2].map(k => [0, 1, 2].map(v => 'bury16' + 'ef'[f] + k + v)));
  function stoneAt(flat, k, v, x, y, z, yaw, s) { if (ST.n >= 80) return; const i = ST.n++; ST.m[i] = NAME[flat][k][v]; const j = i * 5; ST.d[j] = x; ST.d[j + 1] = y; ST.d[j + 2] = z; ST.d[j + 3] = yaw; ST.d[j + 4] = s; }
  { const old = scatterDraw82; scatterDraw82 = function () { const r = old.apply(this, arguments); if (G.world) G.world(); for (let i = 0; i < C117.q.length; i++) { const q = C117.q[i], up = q.m === 'mill16', m = q.M; if (up || q.m === 'quern16') ibAdd(up ? 'rock82mill16' : 'rock82quern16', m[12], m[13], m[14], Math.atan2(m[8], m[0]), 1, 1, 1, 1, 1, 1, 1, 0, 1, 0); } if (ST.n || ST.pit) { const q = HH.rooted16 && HH.rooted16.state; if (q) q.hold++; try { if (ST.pit) ibAdd(ST.heap ? 'home16heap' : 'home16pit', W.x, W.y, W.z, 0, ST.pit, ST.pit, ST.pit, 1, 1, 1, 1, 0, 1, 0); for (let i = 0; i < ST.n; i++) { const j = i * 5, d = ST.d; ibAdd(ST.m[i], d[j], d[j + 1], d[j + 2], d[j + 3], d[j + 4], d[j + 4], d[j + 4], 1, 1, 1, 1, 0, 1, 0); } } catch (e) { bad(e, 'stones'); } finally { if (q) q.hold--; } } return r; }; }
  if (typeof l116Casters === 'function') { const old = l116Casters; l116Casters = function (cx, cz) { const r = old.apply(this, arguments); try { for (let i = 0; i < ST.n; i++) { const j = i * 5, d = ST.d; if (Math.hypot(d[j] - cx, d[j + 2] - cz) < 40) l116Add(ST.m[i], d[j], d[j + 1], d[j + 2], d[j + 3], d[j + 4], d[j + 4], d[j + 4]); } } catch (e) { bad(e, 'shade'); } return r; }; }
  /* the mound itself: what has been set so far */
  const plan = () => { if (!W.A || W.ax !== W.x || W.az !== W.z || W.ay !== W.yaw) { W.y = gy(W.x, W.z); W.A = HH.bury16.plan(W); W.ax = W.x; W.az = W.z; W.ay = W.yaw; } return W.A; }, FULL = 15;
  function mound(set) { const A = plan(); for (let i = 0; i < set.length && i < FULL; i++) { const j = i * 5; if (set[i] >= 0) stoneAt(A[j], set[i], i % 3, A[j + 1], A[j + 2], A[j + 3], A[j + 4], 1); } }

  Object.defineProperties(G, Object.getOwnPropertyDescriptors({ N, to, g, C, HER, ACT, W, M, FOV, song, hushSong, steer, tapsStep, tapsEnd, clear, cradle, add, who, go, look, mound, plan, stoneAt, people, lisuna, hands, limp, lower, person, say, prompt, press, bare, FULL, dead, advance, later, flush, START, slow, ST, BK, KN, HD, BL, OB,
    MO, beside, SIDE: .90, get clock() { return clock; }, set clock(v) { clock = v; }, frame() { ST.n = 0; ST.pit = ST.heap = 0; }, setBump(v) { bump = v; }, setSwing(v) { swing = v; }, setOwn(v) { own = v; }, setStory(s) { story = s; }, setSpeaking(s) { speaking = s; }, tickLine(dt) { if (lineT > 0 && (lineT -= dt) <= 0) line.style.opacity = '0'; }, black, bad, ss, cl, wrap, mix, gy, snd, buzz, ME }));
  return G;
})();
/* ===================== [GOING HOME 16] END ===================== */
