/* ===================== [PLACE SOUND 16] BEGIN · owner claudeA · HH.placeSound16 =====================
   Jessie, 28 Dec 2026: "Is there a way for the world to naturally have fx in certain parts of the world, like if you're in a cave it'll sound like it, if you're outside it'll sound like it, if you're in the
   house"; then "start doing the sound thing, start with in the home and outside in the open".

   What was wrong: a voice, a step and a blow sounded the same everywhere; inside a Keilan house the birds and the wind went on as if there were no walls; and the island's soundscape
   had a reverb of 1.7 s on it at all times, out of doors too.

   What it does: a few times a second it finds out what is really round your head, from the blocks of the island itself, so it holds for every house: the Keilan ones, the Castilian ones and
   any the player builds.
     the look    from your head it spreads through the free space at head height until it meets walls, a door or the open sky. That gives the size of the room, what its walls, floor and roof
                 are made of, how much of it is open, and how far you stand from the way out.
     in a room   everything near you (voices, steps, blows, things) comes back off the walls, short and close: how long is Sabine's rule on the room that was found, so a hut of clay and
                 brushwood is nearly dry, a plank house is a little livelier and a stone hall rings.
     outside     the birds, the wind, the rain, the sea, thunder, and anybody out there come in through the door and a little through the walls. Open the door and the island comes in; go to
                 the back of the room and it falls away; shut the door and it is dull and far.
     in the open no room at all. A door cut in a wall does not make a room, nor does the crown of a tree.
   Music, menus, dreams and what is in Lisuna's own head go past it (dry). Caves keep the sound they had (CAVESND16) until their own piece of task 60.

   Research: docs/PLACE-SOUND.md. [S] Sabine's rule; reed and straw in a thick layer take most of the sound, bare earth takes next to none; through a door the loudness follows how much of it is open.
   [G] the numbers for this brushwood roof, for skins, mats and people in a room, how loud the room is beside the voice.
   Performance: one look is under a tenth of a millisecond, four times a second; two reverbs for the whole game, and none is connected in the open; their sounds are made once for each kind of
   room and kept. Saves: nothing. */
HH.placeSound16 = (() => {
  const A = { on: true, err: null, kind: 'open', inside: 0, door: 1, near: 9, cells: 0, area: 0, vol: 0, walls: 0, holes: 0, shut: 0, enclosed: 0, rt: 0, rtHigh: 0, wet: 0, out: 1, hz: 20000, scans: 0, ms: 0, made: 0, sent: 0, past: 0, dried: 0, level: .22, dull: 0, music: 1 };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, ss = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  /* ---------- 1. what is round you ---------- */
  const R = 13, W = R * 2 + 1, seen = new Uint32Array(W * W), Q = new Int16Array(W * W), D = new Uint8Array(W * W), UP = 9, CAP = 420; let mark = 0, X0 = 0, Z0 = 0, Y0 = 0;
  /* how much of a sound each thing takes, [middle, high]. Wall, roof, floor */
  const SOFT = new Float32Array(256), SOFTH = new Float32Array(256); SOFT.fill(.06); SOFTH.fill(.07);
  const take = (n, m, h) => { for (const k of n.split(' ')) { const i = BID[k]; if (i !== undefined) { SOFT[i] = m; SOFTH[i] = h; } } };
  take('stone cobble coal_ore iron_ore stone_brick slate brick', .03, .05); take('plaster cl_red cl_orange cl_yellow cl_green cl_blue cl_purple cl_pink cl_white cl_black', .04, .06); take('planks log logx logz beam wfloor tfloor crate shingle stake', .10, .09);
  take('dirt path cpath farm0 farm1 farm2 farm3', .12, .20); take('grass', .30, .45); take('sand', .15, .30); take('thatch leaves', .55, .75); take('window glass', .06, .03); take('metal', .02, .03);
  const DOORS = { door: 1, housedoor: 1, door1195: 1 }, openOf = p => p.sw119 == null ? (p.open105 === false ? 0 : 1) : cl(p.sw119, 0, 1);
  const wall = (x, y, z) => { const b = world[IDX(x, y, z)]; return b && b !== BID.leaves && B[b].solid ? b : 0; };
  function roofAt(x, z) { for (let k = 1; k <= UP; k++) { const y = Y0 + k; if (y >= SY) return 0; if (wall(x, y, z)) return k; } return 0; }
  function doorAt(x, z) { const p = pcell.get(IDX(x, Y0, z)) || pcell.get(IDX(x, Y0 - 1, z)); return p && DOORS[p.tid] ? p : null; }
  const inIsland = (x, z) => x > 0 && z > 0 && x < SX - 1 && z < SZ - 1;
  /* a smoke hole: open to the sky, but with roof on most sides of it */
  function ringed(x, z) { let n = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if ((i || j) && inIsland(x + i, z + j) && (wall(x + i, Y0, z + j) || roofAt(x + i, z + j))) n++; return n >= 6; }
  function scan(x, y, z) {
    const t0 = performance.now(); A.scans++; X0 = Math.floor(x); Z0 = Math.floor(z); Y0 = cl(Math.floor(y), 2, SY - 3); mark++; A.inRoom = false; A.kind = 'open'; A.enclosed = A.cells = A.vol = A.area = 0; A.holes = A.shut = 0; A.near = 99;
    if (!inIsland(X0, Z0)) return done(t0);
    /* at the height of a standing head over the floor of the room, whether you stand on the bed, sit or jump: any higher and the lintel hides the door */
    { let f = Y0; while (f > 1 && f > Y0 - 6 && !wall(X0, f - 1, Z0)) f--; if (f > Y0 - 6) Y0 = wall(X0, f + 1, Z0) ? f : f + 1; }
    if (typeof CAVESND16 !== 'undefined' && CAVESND16.under || terrainHeights[X0 + Z0 * SX] > Y0 + 1) { A.kind = 'cave'; return done(t0); }
    if (!roofAt(X0, Z0) && !ringed(X0, Z0)) return done(t0);
    const thatch = lookThatch(); let head = 0, tail = 0, high = 0, soft = 0, softH = 0, area = 0, edge = 0, open = thatch ? .2 : 0, shut = 0, doors = 0; const c0 = R * W + R; seen[c0] = mark; D[c0] = 0; Q[tail++] = c0;
    while (head < tail) {
      const c = Q[head++], i = c % W, j = (c - i) / W, X = X0 + i - R, Z = Z0 + j - R; let k = roofAt(X, Z);
      if (!k) { k = 4; open += .15; }   /* the smoke hole in it: a small one */
      const h = k + 1; high += h; const rb = wall(X, Y0 + k, Z), fb = world[IDX(X, Y0 - 2 > 0 ? Y0 - 2 : 0, Z)] || BID.dirt; area += 2;
      soft += (thatch ? .45 : SOFT[rb]) + SOFT[fb]; softH += (thatch ? .62 : SOFTH[rb]) + SOFTH[fb];
      if (i < 1 || j < 1 || i > W - 2 || j > W - 2 || tail > CAP) continue;
      for (let q = 0; q < 4; q++) {
        const di = q === 0 ? 1 : q === 1 ? -1 : 0, dj = q === 2 ? 1 : q === 3 ? -1 : 0, n = c + di + dj * W; if (seen[n] === mark) continue; const x1 = X + di, z1 = Z + dj; if (!inIsland(x1, z1)) { edge++; continue; }
        const b = wall(x1, Y0, z1); if (b) { edge++; area += h; soft += SOFT[b] * h; softH += SOFTH[b] * h; continue; }
        const p = doorAt(x1, z1); if (p) { seen[n] = mark; edge++; doors++; const o = openOf(p); open += 2 * o; shut += 2 * (1 - o); if (D[c] + 1 < A.near) A.near = D[c] + 1; continue; }
        if (!roofAt(x1, z1) && !ringed(x1, z1)) { edge++; A.holes++; open += 2; if (D[c] + 1 < A.near) A.near = D[c] + 1; continue; }
        seen[n] = mark; D[n] = Math.min(250, D[c] + 1); if (tail < Q.length) Q[tail++] = n;
      }
    }
    if (c0 >= 0 && doorAt(X0, Z0)) A.near = 0;
    A.cells = tail; A.vol = high; A.area = area; A.enclosed = edge ? 1 - A.holes / edge : 0; A.doorArea = open; A.shut = shut; A.doors = doors;
    if (tail >= 3 && tail < CAP && A.enclosed > .5) { A.kind = 'room'; A.inRoom = true; }
    /* Sabine: .161 V / A. Skins, mats, baskets, bedding and people count for .35 a square metre of floor */
    const things = tail * .35; A.take = soft + open + things; A.rt = cl(.161 * high / A.take, .16, 1.9); A.rtHigh = cl(.161 * high / (softH + open + things * 1.35 + .012 * high), .12, 1.5); done(t0);
  }
  const done = t0 => { A.ms += (performance.now() - t0 - A.ms) * .1; };
  /* the round houses are drawn with a roof of poles and brushwood under earth (ROOM16); its blocks are only planks and slate */
  function lookThatch() { const L = VALE63.structures; if (L) for (let i = 0; i < L.length; i++) { const h = L[i]; if (h && h.style82 && !h.removed && X0 >= h.x && Z0 >= h.z && X0 < h.x + h.W && Z0 < h.z + h.D) return true; } return false; }
  /* is this place on the other side of the wall? */
  function cut(x, y, z) { if (!A.on || !A.inRoom || A.inside < .4) return false; const i = Math.floor(x) - X0 + R, j = Math.floor(z) - Z0 + R; if (i < 0 || j < 0 || i >= W || j >= W) return true; return seen[j * W + i] !== mark; }

  /* ---------- 2. what the room does to a sound ---------- */
  const native = window.AudioNode ? AudioNode.prototype.connect : null; let G = null, how = '';
  const KEPT = new Map();
  /* the answer of a room: the first few walls one by one, then what is left of them all, the high notes going first. Its strength is always 1, so A.wet alone says how loud a room is */
  function answer(ac, rt, rtH, vol, area) {
    const key = ac.sampleRate + ':' + Math.round(Math.log2(rt / .16) * 3) + ':' + Math.round(Math.log2(vol / 20)); let b = KEPT.get(key); if (b) return b;
    const sr = ac.sampleRate, n = Math.floor(sr * Math.min(2, rt * 1.05 + .04)), way = 4 * vol / Math.max(1, area) / 343; b = ac.createBuffer(2, n, sr); let s = 20507; const rnd = () => (s = s * 16807 % 2147483647) / 1073741823.5 - 1;
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c), kl = 6.91 / rt / sr, kh = 6.91 / rtH / sr, t0 = Math.floor(way * .8 * sr); let lo = 0, e = 0; const a = 1 - Math.exp(-6.283 * 1500 / sr);
      for (let i = t0; i < n; i++) { const w = rnd(), t = i - t0; lo += a * (w - lo); const up = Math.min(1, t / (way * 2.5 * sr + 1)); d[i] = up * (lo * 1.7 * Math.exp(-kl * t) + (w - lo) * .55 * Math.exp(-kh * t)); }
      for (let k = 0; k < 7; k++) { const i = Math.floor(way * (.55 + k * .42 + (rnd() * .5 + .5) * .34) * sr); if (i < n - 2) { const g = .9 * Math.pow(.74, k) * (rnd() > 0 ? 1 : -1); d[i] += g * .5; d[i + 1] += g * .35; d[i + 2] += g * .15; } }
      for (let i = 0; i < n; i++) e += d[i] * d[i]; const m = 1 / Math.sqrt(e || 1), f = Math.floor(sr * .02); for (let i = 0; i < n; i++) d[i] *= m * Math.min(1, (n - i) / f);
    }
    if (KEPT.size > 7) KEPT.delete(KEPT.keys().next().value); KEPT.set(key, b); b.key16 = key; A.made++; return b;
  }
  function build(ac, out) {
    const g = { ac, in: ac.createGain(), hp: ac.createBiquadFilter(), out: ac.createGain(), far: ac.createBiquadFilter(), farG: ac.createGain(), tune: ac.createGain(), r: [], at: -1, live: false, idle: 0 }; g.hp.type = 'highpass'; g.hp.frequency.value = 140; g.hp.Q.value = -3; g.out.gain.value = 0; native.call(g.out, out);
    for (let i = 0; i < 2; i++) { const send = ac.createGain(), cv = ac.createConvolver(); send.gain.value = 0; cv.normalize = false; native.call(g.hp, send); native.call(send, cv); native.call(cv, g.out); g.r.push({ send, cv, key: '' }); }
    g.far.type = 'lowpass'; g.far.Q.value = -4; /* in dB: above -3 it would lift the note at its own edge */ g.far.frequency.value = 20000; native.call(g.far, g.farG); native.call(g.farG, out); native.call(g.tune, out); return g;
  }
  const graph = () => { if (!G || G.ac !== AC) G = build(AC, master); return G; };
  /* give the reverb the room that was found; the second one takes over while the first dies away */
  function furnish(g, now) { const b = answer(g.ac, A.rt, A.rtHigh, A.vol, A.area); if (g.at >= 0 && g.r[g.at].key === b.key16) return; const i = g.at === 0 ? 1 : 0, q = g.r[i]; q.cv.buffer = b; q.key = b.key16; for (let k = 0; k < 2; k++) g.r[k].send.gain.setTargetAtTime(k === i ? 1 : 0, now, g.at < 0 ? .001 : .12); g.at = i; }

  /* Everything in the game goes to `master`. What is connected there is heard in the place where you are: it also goes to the room. Mark a node first if it does not belong to the place:
     node.dry16 = true (music, menus, dreams), node.outside16 = true (it is out of doors). dry(fn), outside(fn) do it for all a function connects. */
  if (native) AudioNode.prototype.connect = function (to) {
    if (to !== master || !to || !A.on || this.context !== AC) return native.apply(this, arguments);
    const w = this.dry16 ? 'dry' : this.outside16 ? 'outside' : how; if (w === 'dry') { A.dried++; return native.apply(this, arguments); }
    try { const g = graph(); if (w === 'music') { native.call(this, g.tune); A.dried++; return to; } if (w === 'outside') { native.call(this, g.far); A.past++; return to; } const r = native.apply(this, arguments); native.call(this, g.in); A.sent++; return r; } catch (e) { A.err = String(e && e.message || e); return native.apply(this, arguments); }
  };
  const as = w => fn => { const o = how; how = w; try { return fn(); } finally { how = o; } }, dry = as('dry'), outside = as('outside'), tune = as('music');
  const wrap = (f, w) => typeof f === 'function' ? function () { const o = how; how = w; try { return f.apply(this, arguments); } finally { how = o; } } : f;   /* no closure: two of these run every frame */
  muBus = wrap(muBus, 'music'); fxMusic = wrap(fxMusic, 'music'); menuSound112 = wrap(menuSound112, 'dry'); thunder = wrap(thunder, 'outside'); ambInit = wrap(ambInit, 'outside');
  { const H = window.HearthScore; if (H && H.create) { const c = H.create; H.create = function () { return tune(() => c.apply(this, arguments)); }; } }
  { const H = window.HearthSoundscape; if (H && H.create) { const c = H.create; H.create = function (ac, to, o) { const mine = native && A.on && ac === AC && to === master; const e = dry(() => c.call(this, ac, to, mine ? Object.assign({}, o, { room: graph().in }) : o)); const up = e.update; if (typeof up === 'function') e.update = function (q) { return up.call(this, edit(q)); }; return e; }; } }
  /* the Eagle Eye (055zzzzzzzh): the island goes dull (dull 0..1, down to 850 Hz) and the music falls back (music 1..0) */
  const sunk = () => A.dull ? Math.pow(850 / 20000, A.dull) : 1;
  function edit(q) { if (!q) return q; q.room = A.on && !q.inside ? A.inside : 0; q.outGain = A.on ? A.out : 1; q.outHz = (A.on ? A.hz : 20000) * sunk(); return q; }

  /* ---------- 3. four times a second where you are; ten times a second how it sounds ---------- */
  const S0 = { x: 0, y: 0, z: 0 };
  /* your own head; in a scene that is filmed somewhere else, the camera */
  function listener() { const c = camEx || camEz, d = c ? Math.hypot(camEx - P.x, camEz - P.z) : 0; if (d > 8) { S0.x = camEx; S0.y = camEy; S0.z = camEz; } else { S0.x = P.x; S0.y = P.y + 1.5; S0.z = P.z; } return S0; }
  let scanT = 0, last = 0;
  function apply(dt) {
    const room = A.on && A.inRoom && !IN.on && !bmOn && running, set = A.on && IN.on && running; if (set) indoors();
    const want = room ? ss(.5, .78, A.enclosed) : 0; A.inside += (want - A.inside) * (1 - Math.exp(-dt * 7)); if (Math.abs(want - A.inside) < .01) A.inside = want;
    /* what comes in: through the opening straight at you, and what the room makes of it (S / A); through shut wood about 17 dB less, through walls and roof about 30 [G] */
    if (want || A.inside > .01) {
      const o = A.doorArea || 0, d = Math.max(.8, A.near), leak = (A.shut || 0) * .02 + (A.area || 0) * .001, e = (o + leak) / Math.max(4, A.take || 20) + o / (6.283 * d * d), g = cl(Math.sqrt(e), .11, 1); A.door = o / (o + (A.shut || 0) + .001);
      A.out = 1 + (g - 1) * A.inside; let hz = 850 + 6400 * Math.sqrt(cl((o - .25) / (o + .3), 0, 1)); hz += (12000 - hz) * A.door * ss(2.5, .5, A.near); A.hz = 20000 * Math.pow(hz / 20000, A.inside);
    } else { A.out = 1; A.hz = 20000; A.door = 1; }
    A.wet = P.headWater || S.volume <= 0 ? 0 : A.level * Math.pow(cl(A.rt / .5, .3, 3.5), .5) * (set ? 1 : A.inside);
  }
  /* the older rooms (IN) are a stage of their own: their size is the floor plan's, their walls are plaster and wood */
  function indoors() { const s = IN.sc || {}, w = cl(+s.W || +s.w || 7, 3, 20), d = cl(+s.D || +s.d || 6, 3, 20), h = cl(+s.H || +s.h || 3, 2.2, 7); A.vol = w * d * h; A.area = 2 * (w * d + (w + d) * h); const a = w * d * (.1 + .12 + .35) + (w + d) * 2 * h * .06; A.rt = cl(.161 * A.vol / a, .16, 1.9); A.rtHigh = A.rt * .8; A.kind = 'set'; }
  function tick() {
    const now = performance.now() * .001, dt = Math.min(.5, now - last || .1); last = now; if (typeof AC === 'undefined' || !AC || !master || !native || document.hidden) return;
    if (running && A.on && !IN.on && !bmOn) { if ((scanT -= dt) <= 0) { scanT = .25; const c = listener(); scan(c.x, c.y, c.z); } } else A.inRoom = false;
    apply(dt); const g = graph(), t = AC.currentTime;
    if (A.wet > .002) { if (A.rt) furnish(g, t); if (!g.live) { native.call(g.in, g.hp); g.live = true; } g.idle = 0; } else if (g.live && (g.idle += dt) > 2.2) { g.in.disconnect(); g.live = false; }
    if (Math.abs(A.wet - (g.wet ?? -1)) > .002) { g.wet = A.wet; g.out.gain.setTargetAtTime(A.wet, t, .09); }
    const hz = Math.max(200, A.hz * sunk()); if (Math.abs(A.music - (g.m ?? 1)) > .01) { g.m = A.music; g.tune.gain.setTargetAtTime(A.music, t, .15); }
    if (Math.abs(A.out - (g.o ?? 1)) > .004 || Math.abs(hz / (g.h || 20000) - 1) > .02) { g.o = A.out; g.h = hz; g.farG.gain.setTargetAtTime(A.out, t, .12); g.far.frequency.setTargetAtTime(hz, t, .12); }
  }
  setInterval(() => { try { tick(); } catch (e) { A.err = String(e && e.stack || e).slice(0, 400); } }, 100);
  return Object.assign(A, { scan, cut, dry, outside, answer, build, tick, edit, graph });
})();
/* ===================== [PLACE SOUND 16] END ===================== */
