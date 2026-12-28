/* ===================== [OPEN AIR 16] BEGIN · owner claudeA · HH.openAir16 =====================
   Jessie, 28 Dec 2026: "make the scene sound like where it's supposed to be. Like, make it sound like it's outside. Make it sound like it's echoing when she's yelling on the island."
   What was wrong: on the beach where Aulinai lies there was no sea at all. The island only counted water within 7 m of you and 5 m above it, so she cried over crickets and robins; and her
   recordings played as they were made, close to a microphone in a room.
   What it does:
     the shore   how near the sea is, looked for along sixteen lines out to 48 m, tells the island's one soundscape (hearth-soundscape.js) `strand` 0..1 and on which side the water is.
                 Down there the surf leads, the wind is stronger, and the insects and the birds of the woods fall back. Everywhere on the island, not only here.
     her voice   out of doors: no room under it (low end off), a little less between 200 and 600 Hz, which is what the ground takes, and a little less at the very top.
     the echo    only a shout or a scream comes back, once, thin and dull, and from the biggest face a second time you hardly notice. The rock that sends it is this island's own: rays over
                 the ground from where she is find the faces that rise in front of her. Between her voice and the answer there is nothing: no walls, no roof, so no tail.
                 Jessie on the first version, 28 Dec: "The echo sounds to dream like, like she's in a cave and not outside in the open". It had five answers that fed each other and a
                 reverb of nearly two seconds behind them, 5 dB under her voice. That is a cave.
     the sea     never goes away under her: it only gives a little. When the last cry is over it is all there is.
     no music    from the moment she sees her until she gets up (the script: "No music from here to the end of the beach"): the island's score is hushed while it
                 lasts, and her act's own (SCORE16) keeps its 45 s of silence after it. Two Taps belongs to the walk away (docs/AULINAI-MUSIC.md).
     the birds   the first scream puts the gulls up.
   Research: docs/OPEN-AIR-SOUND.md. [S] 343 m a second, there and back; under about 17 m an echo runs into the voice; 6 dB for every doubling; highs go first. [G] the island is drawn some
   hundred times smaller than it is, so the times are stretched (STRETCH); how loud each part is.
   Uses the one soundscape and LAST VOICE 16. Performance: rays once for a place (0.3 ms); one graph, made once, off the output when nobody shouts; the shore is looked for twice a second. Saves: nothing. */
HH.openAir16 = (() => {
  const A = { on: true, err: null, strand: 0, pan: 0, taps: [], key: '', level: 1, want: 1, live: false, acted: false, gulls: 0, wraps: 0 }, cl = (v, a, b) => v < a ? a : v > b ? b : v, TAU = 6.28318, STRETCH = 2.8, C = 343, N = 2;
  const top = (x, z) => { x = x | 0; z = z | 0; return x < 0 || z < 0 || x >= SX || z >= SZ ? 0 : terrainHeights[x + z * SX] + 1; };

  /* ---------- the shore: how near, on which side ---------- */
  let shoreT = 0; function shore(x, y, z, yaw) {
    let near = 99, sx = 0, sz = 0; for (let k = 0; k < 16; k++) { const a = k * .3927, X = Math.sin(a), Z = Math.cos(a); for (let r = 3; r <= 48; r += 3) { const i = x + X * r, j = z + Z * r; if (i < 0 || j < 0 || i >= SX || j >= SZ || top(i, j) <= SEA) { if (r < near) near = r; const w = 1 / (r * r); sx += X * w; sz += Z * w; break; } } }
    const h = Math.max(0, y - SEA - 3); A.near = near; A.strand = near > 48 ? 0 : cl((1 - (near - 9) / 40) * (1 - h / 34), 0, 1); const l = Math.hypot(sx, sz); A.pan = l ? cl((sx * Math.cos(yaw) - sz * Math.sin(yaw)) / l, -1, 1) * .55 * (1 - A.strand * .35) : 0;
  }

  /* ---------- the faces that answer ---------- */
  function faces(x, y, z) {
    const key = (x >> 2) + ',' + (z >> 2); if (A.key === key) return A.taps; A.key = key; const F = [], y0 = y + 1.2;
    for (let k = 0; k < 32; k++) { const a = k / 32 * TAU, X = Math.sin(a), Z = Math.cos(a); let hi = 0;
      for (let r = 8; r < 260; r += 3) { const i = x + X * r, j = z + Z * r; if (i < 3 || j < 3 || i > SX - 4 || j > SZ - 4) break; const h = top(i, j), e = (h - y0) / r; if (e <= hi) continue; const rise = h - Math.min(top(i - X * 4, j - Z * 4), top(i - X * 2, j - Z * 2)), seen = (e - hi) * r; hi = e; if (rise > 1.2) F.push({ r, k, s: Math.min(rise, seen + .5, 9) }); } }
    /* one from each side and distance: the biggest first */
    for (const f of F) f.w = f.s / (f.r + 14) * (f.r < 17 ? .45 : 1); F.sort((p, q) => q.w - p.w); const T = []; for (const f of F) { if (T.length === N) break; if (T.some(t => Math.abs(t.r - f.r) < 9 && Math.min(Math.abs(t.k - f.k), 32 - Math.abs(t.k - f.k)) < 9 || Math.abs(t.r - f.r) < 5)) continue; T.push(f); }
    A.found = T.length; T.length = Math.min(T.length, N); if (!T.length) T.push({ r: 62, k: 8, s: 1.5, far: 1 });   /* open country: a slope a long way off, hardly there */
    T.sort((p, q) => q.w - p.w);
    /* the biggest answers; the next one is only a trace, and always later. Never so soon that it thickens the voice itself, never so late that it is a second voice */
    const sec = cl(2 * T[0].r * STRETCH / C, .34, .62); A.taps = T.map((t, i) => ({ r: +t.r.toFixed(1), a: t.k / 32 * TAU, sec: +(i ? cl(2 * t.r * STRETCH / C, sec + .24, 1.0) : sec).toFixed(3), g: (i ? .055 : t.far ? .10 : .17) * Math.pow(cl(t.s / 7, .3, 1), .35), hz: cl(2700 * Math.exp(-t.r / 110) * (i ? .72 : 1), 900, 2400), far: !!t.far })); return A.taps;
  }

  /* ---------- one graph, on any audio context (the test draws it on an offline one) ---------- */
  function build(ac, out) {
    const G = { ac, in: ac.createGain(), out: ac.createGain(), t: [] }, hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 330; hp.Q.value = .5; G.in.connect(hp); G.out.connect(out);
    /* rough rock sends a sound back from many places at once: the first hit and a scatter that is over in a twentieth of a second. Not a room */
    const n = Math.floor(ac.sampleRate * .040), ir = ac.createBuffer(1, n, ac.sampleRate), q = ir.getChannelData(0); let s = 7919; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; q[i] = (s / 1073741823.5 - 1) * .055 * Math.exp(-i / ac.sampleRate / .009); } q[0] = 1; const cv = ac.createConvolver(); cv.normalize = false; cv.buffer = ir; hp.connect(cv);
    for (let i = 0; i < N; i++) { const d = ac.createDelay(1.5), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; f.type = 'lowpass'; f.Q.value = .3; g.gain.value = 0; cv.connect(d); d.connect(f); f.connect(g); if (p) { g.connect(p); p.connect(G.out); } else g.connect(G.out); G.t.push({ d, f, g, p }); }
    /* and what she says beside your ear, out of doors */
    const e1 = ac.createBiquadFilter(), e2 = ac.createBiquadFilter(), e3 = ac.createBiquadFilter(); e1.type = 'highpass'; e1.frequency.value = 135; e1.Q.value = .6; e2.type = 'peaking'; e2.frequency.value = 370; e2.Q.value = .8; e2.gain.value = -2.6; e3.type = 'highshelf'; e3.frequency.value = 6400; e3.gain.value = -2.4; e1.connect(e2); e2.connect(e3); e3.connect(out); G.dry = e1; return G;
  }
  function tune(G, T, yaw) { for (let i = 0; i < N; i++) { const t = T[i], q = G.t[i]; if (!t) { q.g.gain.value = 0; continue; } q.d.delayTime.value = t.sec; q.f.frequency.value = t.hz; q.g.gain.value = t.g; if (q.p) q.p.pan.value = cl((Math.sin(t.a) * Math.cos(yaw) - Math.cos(t.a) * Math.sin(yaw)) * .8, -.8, .8); } }

  let G = null; const graph = () => { if (!G || G.ac !== AC) G = build(AC, master); return G; };
  /* how much of a cry goes out over the water: a whisper and her own voice don't come back */
  const SENDS = [0, 0, .55, 1];
  /* put a voice into the open air. loud 0 whisper, 1 her own voice, 2 shout, 3 scream. Connects node and gives back what to disconnect, or null */
  function voice(node, loud, x, y, z, much, sec) {
    if (!A.on || typeof AC === 'undefined' || !AC || !master) return null; try { const g = graph(); node.connect(g.dry); const w = much ?? SENDS[loud] ?? 0; if (!w) return []; tune(g, faces(x, y, z), P.yaw); const s = AC.createGain(); s.gain.value = w; node.connect(s); s.connect(g.in); if (loud > 1) { A.want = loud > 2 ? .80 : .90; A.duckT = (sec || 2) + .2; if (loud > 2) birds(); } return [s]; } catch (e) { A.err = String(e && e.message || e); return null; }
  }

  /* ---------- the sea under it all ---------- */
  const engine = () => { try { return window.HearthSoundtrack?.engines?.island || null; } catch (_) { return null; } };
  function birds() { if (A.up || !(A.strand > .2)) return; A.up = 1; const e = engine(); if (!e) return; for (let i = 0; i < 5; i++) setTimeout(() => { try { e.play('gull', { pan: cl(A.pan * 1.4 + (i % 2 ? .35 : -.3), -1, 1), distance: 18 + i * 9, gain: .9 - i * .13 }, { key: 'up16-' + i, cooldown: 0 }); A.gulls++; } catch (_) {} }, 700 + i * 430 + (i % 3) * 160); }
  function edit(q) {
    if (!q || !A.on) return q; const s = A.strand; if (typeof CAVESND16 !== 'undefined' && CAVESND16.under || q.inside) return q;
    if (A.acted) { q.enabled = S.volume > 0 && !document.hidden; q.nature = S.soundscape !== false; }   /* in the acted part the island goes on breathing */
    q.strand = s; q.strandPan = A.pan; if (s > .02) { q.shore = s > .25 || q.shore; q.natureLevel = (q.natureLevel ?? 1) * A.level; } return q;
  }
  function wrap(e) { if (!e || e.__air16 || typeof e.update !== 'function') return; const up = e.update; e.update = function (q) { return up.call(this, edit(q)); }; e.__air16 = true; A.wraps++; }
  { const H = window.HearthSoundscape; if (H && !H.__air16) { const c = H.create; H.create = function () { const e = c.apply(this, arguments); wrap(e); return e; }; H.__air16 = true; } }
  // L02 and L06, The Last Line. The walk belongs only to this free interval.
  // Keep both ordinary scores out even if she waits beside Aulinai for minutes.
  function walk(q, dt, stop) {
    const c = q.tapsCue;
    if (stop || !q.site) {
      if (c) c.t = 0;
      return false;
    }
    if ((q.tapsPoll = (q.tapsPoll || 0) - dt) > 0) return true;
    q.tapsPoll = .25;
    const d = Math.hypot(P.x - q.site.x, P.z - q.site.z);
    if (c && (!c.p.busy || c.a.ended || c.a.error || c.p.blocked || !c.t || !S.music || d < 9)) {
      c.t = 0;
      return false;
    }
    if ((q.hush = (q.hush || 0) - .25) <= 0) {
      q.hush = 1;
      try { window.HearthSoundtrack?.hush(2.6); } catch (_) {}
      SCORE16.silentUntil = Math.max(SCORE16.silentUntil, performance.now() + 2600);
    }
    // Clear of her, clear of the water and off the sand. Use the island's existing shore survey.
    if (!c && !A.acted && d >= 16 && A.near >= 15 && P.y > SEA + 1.5 &&
        get(P.x | 0, terrainHeights[(P.x | 0) + (P.z | 0) * SX], P.z | 0) !== SAND) {
      if (!S.music || !S.volume || !NIGHT16.on) return false;
      try { q.tapsCue = NIGHT16.sting('two-taps', { level: .64, rise: .06, fall: .5 }); } catch (e) { A.err = String(e); return false; }
    }
    return true;
  }
  /* twice a second where the shore is; ten times a second how loud the sea may be */
  let last = 0; A.tick = () => {
    if (typeof running === 'undefined' || !running || typeof AC === 'undefined' || !AC || document.hidden) return; const now = performance.now() * .001, dt = Math.min(.5, now - last || .1); last = now;
    if ((shoreT -= dt) <= 0) { shoreT = .5; const c = A.at; if (A.acted && c) shore(c.x, c.y, c.z, c.yaw); else if (!IN.on && !bmOn) shore(P.x, P.y, P.z, P.yaw); else A.strand = 0; }
    const L = HH.lastLine16; A.acted = !!(L && L.acted && L.acted.on16 && now - L.acted.on16 < 1.5); const here = A.acted || !!(L && L.live); if (!here) A.up = 0; else if ((A.hushT = (A.hushT || 0) - dt) <= 0) { A.hushT = 1; try { window.HearthSoundtrack?.hush(2.6); } catch (_) {} if (typeof SCORE16 !== 'undefined') SCORE16.silentUntil = Math.max(SCORE16.silentUntil || 0, performance.now() + 45000); }
    if ((A.duckT = (A.duckT || 0) - dt) <= 0) A.want = L && L.live ? L.ph === 'still' && L.cried ? 1.45 : 1.2 : 1; A.level += (A.want - A.level) * (1 - Math.exp(-dt * (A.want < A.level ? 5 : .75)));
  };
  setInterval(() => { try { A.tick(); } catch (e) { A.err = String(e && e.message || e); } }, 100);
  return Object.assign(A, { faces, build, tune, voice, shore, edit, STRETCH, SENDS, walk });
})();
/* ===================== [OPEN AIR 16] END ===================== */
