/* ===================== [OPEN AIR 16] BEGIN · owner claudeA · HH.openAir16 =====================
   Jessie, 28 Dec 2026: "make the scene sound like where it's supposed to be. Like, make it sound like it's outside. Make it sound like it's echoing when she's yelling on the island."
   What was wrong: on the beach where Aulinai lies there was no sea at all. The island only counted water within 7 m of you and 5 m above it, so she cried over crickets and robins; and her
   recordings played as they were made, close to a microphone in a room.
   What it does:
     the shore   how near the sea is, looked for along sixteen lines out to 48 m, tells the island's one soundscape (hearth-soundscape.js) `strand` 0..1 and on which side the water is.
                 Down there the surf leads, the wind is stronger, and the insects and the birds of the woods fall back. Everywhere on the island, not only here.
     her voice   out of doors: no room under it (low end off), a little less between 200 and 600 Hz, which is what the ground takes, and a little less at the very top.
     the echo    only a shout or a scream comes back. The rock that sends it is this island's own: rays over the ground from where she is find the faces that rise in front of her;
                 each one answers after there and back, from its own side, duller the farther it is; two faces across from each other hand it on, so a name comes back and comes back again.
                 Behind it a long, dull breath of air, the sum of everything that is too small to answer by itself.
     the sea     draws back under a scream, and when the last cry is over it is suddenly all there is.
     no music    from the moment she sees her until she gets up (the script: "No music from here to the end of the beach"): the island's score is hushed while it
                 lasts, and her act's own (SCORE16) keeps its 45 s of silence after it. Music made for this is task 57 in docs/unfinished-work.md.
     the birds   the first scream puts the gulls up.
   Research: docs/OPEN-AIR-SOUND.md. [S] 343 m a second, there and back; under about 17 m an echo runs into the voice; 6 dB for every doubling; highs go first. [G] the island is drawn some
   hundred times smaller than it is, so the times are stretched (STRETCH); how loud each part is.
   Uses the one soundscape and LAST VOICE 16. Performance: rays once for a place (0.3 ms); one graph, made once, off the output when nobody shouts; the shore is looked for twice a second. Saves: nothing. */
HH.openAir16 = (() => {
  const A = { on: true, err: null, strand: 0, pan: 0, taps: [], key: '', level: 1, want: 1, live: false, acted: false, gulls: 0, wraps: 0 }, cl = (v, a, b) => v < a ? a : v > b ? b : v, TAU = 6.28318, STRETCH = 2.8, C = 343, N = 5;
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
    T.sort((p, q) => p.r - q.r); A.found = T.length; const r0 = T.length ? T[0].r : 40;
    /* and from one face to the one across from it, and home again: the second answer */
    for (let i = 0; T.length < N && i < T.length; i++) for (let j = 0; j < T.length && T.length < N; j++) { const p = T[i], q = T[j]; if (p.two || q.two || i >= j) continue; const d = Math.min(Math.abs(p.k - q.k), 32 - Math.abs(p.k - q.k)); if (d < 7) continue; const ac = Math.sqrt(Math.max(1, p.r * p.r + q.r * q.r - 2 * p.r * q.r * Math.cos(d / 32 * TAU))); T.push({ r: (p.r + q.r + ac) / 2, k: q.k, s: Math.min(p.s, q.s) * .8, two: 1 }); }
    while (T.length < 3) { const p = T[T.length - 1] || { r: 46, k: 0, s: 3 }; T.push({ r: p.r * 1.62 + 9, k: (p.k + 13) % 32, s: p.s * .6, far: 1 }); }   /* open country: the slopes a long way off, all together */
    A.taps = T.map(t => ({ r: +t.r.toFixed(1), a: t.k / 32 * TAU, sec: +(2 * t.r * STRETCH / C).toFixed(3), g: .46 * Math.pow(cl(t.s / 7, .15, 1), .35) * Math.pow(r0 / t.r, .62) * (t.two ? .72 : 1), hz: cl(2900 * Math.exp(-t.r / 95), 750, 2600), two: !!t.two, far: !!t.far })); return A.taps;
  }

  /* ---------- one graph, on any audio context (the test draws it on an offline one) ---------- */
  function build(ac, out) {
    const G = { ac, in: ac.createGain(), tail: ac.createGain(), out: ac.createGain(), t: [] }, hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 230; G.in.connect(hp); G.out.connect(out);
    for (let i = 0; i < N; i++) { const d = ac.createDelay(3), f = ac.createBiquadFilter(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null; f.type = 'lowpass'; f.Q.value = .4; g.gain.value = 0; hp.connect(d); d.connect(f); f.connect(g); if (p) { g.connect(p); p.connect(G.out); } else g.connect(G.out); G.t.push({ d, f, g, p }); }
    /* handed on from the nearest face to the farthest and back, a third of it each time: under 1, so it always dies */
    const a = ac.createGain(), b = ac.createGain(); a.gain.value = .30; b.gain.value = .24; G.t[0].f.connect(a); a.connect(G.t[2].d); G.t[2].f.connect(b); b.connect(G.t[0].d);
    /* the air: 1.9 s, rising for a tenth of a second and dying, the top going first */
    const n = Math.floor(ac.sampleRate * 1.9), ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let lp = 0, s = 7919 * (c + 1); for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; s = (s * 16807) % 2147483647; const w = s / 1073741823.5 - 1, k = .30 * Math.exp(-t * 2.1) + .02; lp += (w - lp) * k; q[i] = lp * Math.min(1, t / .11) * Math.exp(-t * 3.1) * 2.4; } }
    const cv = ac.createConvolver(); cv.normalize = true; cv.buffer = ir; const wd = ac.createGain(); wd.gain.value = .9; hp.connect(G.tail); G.tail.gain.value = .5; G.tail.connect(cv); cv.connect(wd); wd.connect(G.out);
    /* and what she says beside your ear, out of doors */
    const e1 = ac.createBiquadFilter(), e2 = ac.createBiquadFilter(), e3 = ac.createBiquadFilter(); e1.type = 'highpass'; e1.frequency.value = 135; e1.Q.value = .6; e2.type = 'peaking'; e2.frequency.value = 370; e2.Q.value = .8; e2.gain.value = -2.6; e3.type = 'highshelf'; e3.frequency.value = 6400; e3.gain.value = -2.4; e1.connect(e2); e2.connect(e3); e3.connect(out); G.dry = e1; return G;
  }
  function tune(G, T, yaw) { for (let i = 0; i < N; i++) { const t = T[i], q = G.t[i]; if (!t) { q.g.gain.value = 0; continue; } q.d.delayTime.value = t.sec; q.f.frequency.value = t.hz; q.g.gain.value = t.g; if (q.p) q.p.pan.value = cl((Math.sin(t.a) * Math.cos(yaw) - Math.cos(t.a) * Math.sin(yaw)) * .8, -.8, .8); } }

  let G = null; const graph = () => { if (!G || G.ac !== AC) G = build(AC, master); return G; };
  /* how much of a cry goes out over the water: a whisper and her own voice stay where they are */
  const SENDS = [0, .05, .62, 1];
  /* put a voice into the open air. loud 0 whisper, 1 her own voice, 2 shout, 3 scream. Connects node and gives back what to disconnect, or null */
  function voice(node, loud, x, y, z, much, sec) {
    if (!A.on || typeof AC === 'undefined' || !AC || !master) return null; try { const g = graph(); node.connect(g.dry); const w = much ?? SENDS[loud] ?? 0; if (!w) return []; tune(g, faces(x, y, z), P.yaw); const s = AC.createGain(); s.gain.value = w; node.connect(s); s.connect(g.in); if (loud > 1) { A.want = loud > 2 ? .42 : .60; A.duckT = (sec || 2) + 1.9; if (loud > 2) birds(); } return [s]; } catch (e) { A.err = String(e && e.message || e); return null; }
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
  /* twice a second where the shore is; ten times a second how loud the sea may be */
  let last = 0; A.tick = () => {
    if (typeof running === 'undefined' || !running || typeof AC === 'undefined' || !AC || document.hidden) return; const now = performance.now() * .001, dt = Math.min(.5, now - last || .1); last = now;
    if ((shoreT -= dt) <= 0) { shoreT = .5; const c = A.at; if (A.acted && c) shore(c.x, c.y, c.z, c.yaw); else if (!IN.on && !bmOn) shore(P.x, P.y, P.z, P.yaw); else A.strand = 0; }
    const L = HH.lastLine16; A.acted = !!(L && L.acted && L.acted.on16 && now - L.acted.on16 < 1.5); const here = A.acted || !!(L && L.live); if (!here) A.up = 0; else if ((A.hushT = (A.hushT || 0) - dt) <= 0) { A.hushT = 1; try { window.HearthSoundtrack?.hush(2.6); } catch (_) {} if (typeof SCORE16 !== 'undefined') SCORE16.silentUntil = Math.max(SCORE16.silentUntil || 0, performance.now() + 45000); }
    if ((A.duckT = (A.duckT || 0) - dt) <= 0) A.want = L && L.live && L.ph === 'still' && L.cried ? 1.32 : 1; A.level += (A.want - A.level) * (1 - Math.exp(-dt * (A.want < A.level ? 5 : .75)));
  };
  setInterval(() => { try { A.tick(); } catch (e) { A.err = String(e && e.message || e); } }, 100);
  return Object.assign(A, { faces, build, tune, voice, shore, edit, STRETCH, SENDS });
})();
/* ===================== [OPEN AIR 16] END ===================== */
