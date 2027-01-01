/* ===================== [PALE MOUTHS 16] BEGIN · owner claude1 · HH.paleMouths16 =====================
   What: every cave mouth of the island is a place where the Pale Ones gather. By day they keep to the shade inside the mouth, squatting, sitting against the rock or standing with the head hung; at night they come out,
   wander the slope before it and hunt whoever comes near.

   Jessie, 31 Dec 2026: "Make sure that the cave mouth is like a hot spot for pale ones. Like there should be pale ones all over, and make sure that it's connected to the character customization. So I don't want any of
   the pale ones having any of the old models." And: "the pale ones should be randomly made [...] it should never be like a set character unless, it's written in the story. And also, it should reflect the population of
   people who are living there." Who each of them is comes from 055zzzzzzze (HH.paleMade16): thrown once from the world's seed, in the proportions of the living and the dead, and the same person ever after.

   The laws they keep (docs/CAVES-PLAN.md 5, docs/PALE-FEEDING.md):
     - sunlight burns a Pale One, so nobody steps out of the shade by day: they come to the edge of it, stop, and wait;
     - hunger drives them: a hungry one goes to remains that lie near (055zl does the meal), one that has eaten sits;
     - torchlight is seen from far but is not stepped into (001, 055zl);
     - they do not breathe (055zzh), so a resting one is quite still; only the head drifts now and then. That is what one notices last;
     - two strike at a time at most, the others close in and wait (TOK, 009);
     - somebody who has fed one of them is spared by that one; a Pale player is one of them;
     - the dead stay dead. A place that fell empty is taken by somebody else after nine days [G], never by the same one. And after half a year (16 days) a place has somebody else anyway: they go deeper, or are eaten [G].
   Who lies there. Jessie, 1 Jan 2027: "add it so that there's like fresh bodies typically around there", and: "at the beginning of the game, there is no settlers. So most of the bodies that you see at the beginning are
   going to be other pale ones that they started to eat [...] it should show pale ones wearing the specific clothing." So before every mouth lie one to four of their own whom the others have eaten, most of them from the
   last day, one older; real bodies of the game's own kind, so weather, flies, the spade and the other systems work on them (055zzf, 055zzzzzb). In what they wore in life: an Originals' skirt, hide or wrap; Castilian shirts
   and hose only on people thrown after the first settlers' ship has landed (crowd() in 055zzzzzzze). Settlers the Pale really take (055zl, 011) are laid there as themselves: no townspeople are made up for it.
   How they rest: poses for the full-body solver of the blows (HH.blows16): feet stand on the real ground, hands lie where a hand would, on knees and shins. [S] the ankle bones of the first
   islanders, women and men, often carry the facets of long squatting (Punta Azul on El Hierro, Maspalomas on Gran Canaria: docs/research/PALE-SKIN.md), so the body still does what it did in life; which pose one takes is thrown with the person.
   Mouths: the two lava tubes (CAVES16), and the sea and time caves (TC112). The river tube's own people are made by the session that builds that cave.
   Performance: a mouth is looked at only within 74 m; the ground round it is flooded once (at most 900 squares); thinking runs in the game's own step for each person, sight is tested three times a second; nothing new per
   picture. Nine at a mouth on a computer, six on a phone. Saves: only who died and when (optional field, old saves load).
   Off: ?palemouths=off. Test: tests/pale-mouths.cjs */
HH.paleMouths16 = (() => {
  const M = { on: !/[?&]palemouths=off\b/.test(location.search) && typeof PALEMADE16 !== 'undefined' && typeof CAVES16 !== 'undefined', err: null, mouths: [], live: new Map(), by: new Map(), gone: {}, who: {}, lain: {}, made: 0, woke: 0, test: new Map(), stats: { posed: 0, flood: 0 } }; if (!M.on) return M;
  const { sin, cos, abs, min, max, floor, hypot, atan2, sqrt } = Math, cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ss = (a, b, x) => { const u = cl((x - a) / (b - a)); return u * u * (3 - 2 * u); }, h = (a, b, c) => hash81(a, b, c);
  const bad = (w, e) => { if (!M.err) M.err = w + ' ' + String(e && e.stack || e).slice(0, 400); }, phone = () => typeof PERF101 !== 'undefined' && PERF101.phone || /iPhone|iPad|Android|CrOS/.test(navigator.userAgent);
  const NEAR = 52, FAR = 60, SEEN = 74, UID = 9116000, LAIN = 9126000, EMPTY = 9, STAY = 16, LIE = 5;

  /* ---------- 1. where: the ground a body can walk from the mouth, how far each square lies from it, and whether rock hangs over it ---------- */
  let world0 = null;
  function places() {
    const key = SEED + ':' + (CAVES16.gen | 0) + ':' + (typeof TC112 !== 'undefined' ? TC112.caves.length : 0); if (key === world0) return; world0 = key; M.mouths.length = 0; drop();
    for (const m of CAVES16.mouths) M.mouths.push({ id: 't' + m.x + '_' + m.z, kind: 'tube', x: m.x + .5, z: m.z + .5, f: m.f, dx: m.dx, dz: m.dz, n: phone() ? 5 : 9, dead: phone() ? 2 : 4 });
    if (typeof TC112 !== 'undefined') for (const c of TC112.caves) if (!c.closed) M.mouths.push({ id: 'c' + floor(c.mx) + '_' + floor(c.mz), kind: c.sea ? 'sea' : 'time', x: c.mx, z: c.mz, f: c.g + 1, dx: -c.dx, dz: -c.dz, n: phone() ? 3 : 5, dead: phone() ? 1 : 2 });
    M.mouths.forEach((m, i) => { m.i = i; m.cells = null; });
  }
  const roof = (x, y, z) => { const t = topOpq[x + z * SX]; return t > y + 1; }, N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  function flood(m) {
    const X = floor(m.x), Z = floor(m.z); let s = null; for (let r = 0; r <= 3 && !s; r++) for (let a = -r; a <= r && !s; a++) for (let b = -r; b <= r && !s; b++) for (const y of [m.f, m.f + 1, m.f - 1, m.f + 2, m.f - 2]) if (standOK(X + a, y, Z + b) && !waterAt(X + a + .5, y + .1, Z + b + .5)) { s = [X + a, y, Z + b, 0]; break; }
    const C = m.cells = new Map(), key = (x, z) => x + z * SX; m.in = []; m.out = []; if (!s) return; const Q = [s]; C.set(key(s[0], s[2]), s); s.p = null; s.r = roof(s[0], s[1], s[2]); M.stats.flood++;
    for (let i = 0; i < Q.length && Q.length < 900; i++) { const q = Q[i]; for (const [a, b] of N4) { const x = q[0] + a, z = q[2] + b; if (C.has(key(x, z)) || hypot(x + .5 - m.x, z + .5 - m.z) > 19) continue; for (const y of [q[1], q[1] + 1, q[1] - 1]) if (standOK(x, y, z) && !waterAt(x + .5, y + .1, z + .5) && !accessColl63(x + .5, y + .02, z + .5)) { const n = [x, y, z, q[3] + 1]; n.p = q; n.r = roof(x, y, z); C.set(key(x, z), n); Q.push(n); break; } } }
    /* inside: rock over it on every side but one, out of the sun; outside: open ground before the mouth, not too steep a way off */
    for (const q of Q) { const deep = (m.x - q[0] - .5) * m.dx + (m.z - q[2] - .5) * m.dz; q.d = deep; if (q.r && deep > -1.5) m.in.push(q); else if (!q.r && q[3] > 2 && q[3] < 24) m.out.push(q); }
  }
  const cell = (m, x, z) => m.cells && m.cells.get(floor(x) + floor(z) * SX);
  /* straight over there, without leaving the ground that can be walked */
  function clear(m, x0, z0, x1, z1) { const n = Math.ceil(hypot(x1 - x0, z1 - z0) / .6); let y = null; for (let i = 0; i <= n; i++) { const q = cell(m, x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n); if (!q || y !== null && abs(q[1] - y) > 1) return false; y = q[1]; } return true; }
  const sunny = (x, y, z) => sunFrac(floor(x), floor(y + 1), floor(z)) > .5;

  /* ---------- 2. who: n places at a mouth, each with a person of its own ---------- */
  const key = (m, i) => m.id + ':' + i;
  function slot(m, i) {
    const k = key(m, i), g = M.gone[k], off = floor(h(m.i, i, 19) * STAY), gen = (g ? g[1] : 0) + floor(((dayCount || 1) + off) / STAY); if (g && g[0] && dayCount - g[0] < EMPTY) return null;
    /* whose people: thrown once, by who lives on the island that day, and kept. Whoever sat here before the ship came does not turn into a settler overnight */
    let w = M.who[k]; if (!w || w[0] !== gen) w = M.who[k] = [gen, PALEMADE16.people(SEED * 31 + m.i * 977 + i * 131 + gen * 7919)];
    const H = h(m.i * 31 + 7, i * 17 + gen * 101, 905); return { k, gen, people: w[1], uid: UID + m.i * 20 + i + gen % 40 * 200, mind: H < .62 ? 1 : H < .90 ? 3 : 6, rest: REST[floor(h(m.i + 3, i + gen * 7, 77) * REST.length)], out: h(m.i, i, 31) < .7, hunger: h(i, m.i + gen, 41) };
  }
  /* a place to rest: inside, apart from the others, nearer the mouth rather than deep; a back wants rock behind it */
  function seat(m, i, w) {
    if (m.seats && m.seats[i]) return m.seats[i]; const S = m.seats || (m.seats = []), L = m.in.length ? m.in : m.out; if (!L.length) return null; let best = null, bs = -1e9;
    for (const q of L) { let s = h(q[0], q[2], 60 + i) * 2.2 - abs(q.d - (1.2 + 9.5 * h(i, m.i, 61))) * .55; for (const o of S) if (o) { const d = hypot(o.x - q[0] - .5, o.z - q[2] - .5); if (d < 1.25) s -= 40; else if (d < 2.2) s -= 1.2; } if (sunny(q[0] + .5, q[1], q[2] + .5)) s -= 30; if (HH.southDead16 && HH.southDead16.near && HH.southDead16.near(q[0] + .5, q[2] + .5, 1.3)) s -= 20; if (M.under && M.under(q[0] + .5, q[1], q[2] + .5)) { const f = M.floorOf(q[0] + .5, q[1], q[2] + .5); if (f == null || abs(f - q[1]) > .75 || CAVEROCK16.field(q[0] + .5, f + .55, q[2] + .5) > .42 || CAVEROCK16.field(q[0] + .5, f + 1.1, q[2] + .5) > .45) s -= 60; } let wall = null; for (const [a, b] of N4) if (!m.cells.has(q[0] + a + (q[2] + b) * SX)) wall = [a, b]; if (w.wall && !wall) s -= 5; if (!w.wall && wall) s -= .6; if (s > bs) { bs = s; best = [q, wall]; } }
    if (!best || bs < -25) return null; const [q, wall] = best, j = w.wall && wall ? .16 : 0, x = q[0] + .5 + (wall ? wall[0] * j : (h(q[0], q[2], 62) - .5) * .4), z = q[2] + .5 + (wall ? wall[1] * j : (h(q[0], q[2], 63) - .5) * .4);
    /* back to the rock, or half turned to the light of the mouth */
    const face = w.wall && wall ? atan2(wall[0], wall[1]) : atan2(-(m.x + m.dx * 3 - x), -(m.z + m.dz * 3 - z)) + (h(i, m.i, 64) - .5) * 2.2; return S[i] = { x, y: q[1], z, yaw: face, q };
  }

  /* ---------- 3. how they rest. Metres on a body 1.75 m tall, standing at 0 and looking along -z; x + is its right. y: how far the hips go down; pp, tp: hips and chest forward (minus); hp: the head; g, h: left and right hand; f, e: where the elbows point ---------- */
  const B = HH.blows16, one = (n, K) => { const C = {}; for (const c in K) if (c !== 'feet') { const v = Array.isArray(K[c]) ? K[c] : [K[c]]; C[c] = [[0, ...v], [4, ...v]]; } B.long(n, 4, C); B.feet[n] = K.feet; };
  const REST = [
    { n: 'rest16squat', wall: 0 }, { n: 'rest16hug', wall: 1 }, { n: 'rest16slump', wall: 0 }, { n: 'rest16leg', wall: 1 }, { n: 'rest16squat2', wall: 0 }, { n: 'rest16stand', wall: 0 }
  ];
  if (B && B.long) try {
    one('rest16squat', { y: -.60, sz: .15, sx: 0, pp: -.22, py: .05, tp: -.52, ty: -.06, tr: .03, hp: -.10, g: [-.12, .27, -.44], f: [-.8, -.35, .25], h: [.13, .23, -.47], e: [.8, -.4, .2], hl: .10, hr: .22, fs: 0, feet: [[-.16, -.10, .30], [.17, -.05, -.34]] });
    one('rest16squat2', { y: -.585, sz: .13, sx: .02, pp: -.25, py: -.12, tp: -.62, ty: .18, tr: -.08, hp: -.34, g: [-.20, .05, -.40], f: [-.7, -.2, .5], h: [.24, .47, -.20], e: [1, -.15, .25], hl: .45, hr: .05, fs: 0, feet: [[-.14, .02, .18], [.19, -.14, -.40]] });
    one('rest16hug', { y: -.745, sz: .10, sx: 0, pp: .03, py: 0, tp: -.50, ty: .03, tr: -.03, hp: -.42, g: [.03, .30, -.45], f: [-1, -.25, .15], h: [-.01, .26, -.46], e: [1, -.25, .15], hl: 0, hr: 0, fs: 0, feet: [[-.10, -.36, .06], [.12, -.33, -.08]] });
    one('rest16leg', { y: -.755, sz: .08, sx: 0, pp: .10, py: .04, tp: -.16, ty: -.08, tr: .09, hp: -.52, g: [-.33, .045, -.06], f: [-.8, .2, .7], h: [.16, .43, -.36], e: [.9, -.3, .4], hl: .1, hr: 0, fs: 0, feet: [[-.15, -.80, .20], [.15, -.35, -.12]] });
    one('rest16slump', { y: -.045, sz: .02, sx: .015, pp: -.03, py: .06, tp: -.26, ty: -.05, tr: .05, hp: -.58, g: [-.20, .74, -.20], f: [-.5, .1, .9], h: [.19, .71, -.24], e: [.5, .1, .9], hl: 0, hr: 0, fs: 0, feet: [[-.11, -.03, .16], [.12, .05, -.22]] });
    one('rest16stand', { y: -.03, sz: 0, sx: -.02, pp: 0, py: -.05, tp: -.10, ty: .06, tr: -.06, hp: -.20, g: [-.23, .77, -.08], f: [-.5, .1, .9], h: [.22, .75, -.11], e: [.5, .1, .9], hl: 0, hr: 0, fs: 0, feet: [[-.10, .05, .12], [.13, -.06, -.26]] });
  } catch (e) { bad('poses', e); }
  /* how much of the resting pose is on somebody: rises and falls with what they do; the head is up before the body is */
  HH.on('poseBones:pose', (A, D, dn, o) => {
    if (!dn || !o || !dn.cann) return; const e = M.by.get(dn.uid), t = e ? e.mouth17 : M.test.get(dn.uid); if (!t || !(t.w > .002) || o.corpse63 || o.ol119 || o.fight && o.fight.st !== 'idle' || typeof PALE_FEEDING !== 'undefined' && e && PALE_FEEDING.active.has(e)) return;
    try {
      const w = ss(0, 1, t.w), now = performance.now() * .001 + (dn.uid % 17) * 1.7, low = t.rest.n !== 'rest16slump' && t.rest.n !== 'rest16stand'; A.legs = null; o.paleCapturePlant = null; if (D && D.legLen) A.P0[0] += (D.legLen - A.P0[0]) * w;
      B.play(A, o, dn, D, t.rest.n, 1 + now % 2 * 0, w, .01); if (low && w > .5) o.paleFeedingGround = false;
      /* no breath lifts the chest. Every quarter of a minute or so the head turns a little, slowly, and stays there */
      const k = (now * .061) % 1, s0 = floor(now * .061), a = (h(dn.uid % 997, s0, 3) - .5) * .5, b = (h(dn.uid % 997, s0 + 1, 3) - .5) * .5, u = a + (b - a) * ss(.86, 1, k); A.H1[1] += u * w; A.H1[2] += u * .35 * w;
      /* awake: the face comes up to you while the body still sits */
      const up = ss(0, .8, t.head || 0); if (up > 0) { A.H1[0] += (.10 - A.H1[0] - A.T1[0] * .5) * up * w; if (t.look != null) A.H1[1] += cl(t.look, -1.1, 1.1) * up * w - u * up * w; }
      M.stats.posed++;
    } catch (x) { bad('pose', x); }
  }, { id: 'paleMouths16/pose', owner: 'claude1', order: 99455 });
  { const was = paleState63; paleState63 = function (e, m) { const t = e && e.mouth17; if (t && t.w > .35 && (typeof PALE_FEEDING === 'undefined' || !PALE_FEEDING.active.has(e))) { const r = was.apply(this, arguments); return r && ['reaction', 'carry', 'snatch', 'feeding'].includes(r.phase) ? r : { phase: 'idle', v: 0 }; } return was.apply(this, arguments); }; }

  /* ---------- 4. they come and go with the player ---------- */
  const keepOut = () => { try { return !running || !hasEnemies() || bmOn || IN.on; } catch (_) { return true; } };
  function put(m, i) {
    const s = slot(m, i); if (!s) return false; const w = s.rest, p = seat(m, i, w); if (!p) return false; const d = hypot(P.x - p.x, P.z - p.z); if (d < 9 && !outOfView(p.x, p.z) && M.warm) return false;
    let x = p.x, y = p.y, z = p.z, yaw = p.yaw; const night = phNight(); if (night && s.out && m.out.length) { const q = m.out[floor(h(i, m.i, 71 + dayCount) * m.out.length)]; if (hypot(q[0] - P.x, q[2] - P.z) > 12) { x = q[0] + .5; y = q[1]; z = q[2] + .5; } }
    const e = spawnMob('husk', x, y + .02, z); e.yaw = yaw; e.hostile = false; e.watch = 'mouth17'; e.sm = 'watch'; e.smT = 99; e.hp = e.def.hp; e.mouth17 = { m: m.i, i, k: s.k, rest: w, seat: p, w: night && s.out ? 0 : 1, st: night && s.out ? 'roam' : 'rest', t: 2 + 6 * h(i, m.i, 72), head: 0, look: null, see: 0, mad: 0, out: s.out, hunger: s.hunger, wake: 0 };
    cannibalDNA(e); e.cdna.uid = s.uid; delete e.cdna.castId; e.cdna.pale17 = { people: s.people }; try { PALEMADE16.give(e); } catch (x) { bad('give', x); } try { tagThreat69(e, 'mouth17'); } catch (_) {}
    try { const q = recordPale71(e); if (q) { const g = e.cdna.pale17; q.identity.name = 'A Pale One of the caves'; q.identity.native63 = !g || g.people !== 'castilian'; q.identity.age = g && g.age || 30; q.mindBase72 = s.mind; } } catch (_) {}
    M.live.set(s.k, e); M.by.set(e.cdna.uid, e); M.made++; return true;
  }
  function out(k, e) { M.live.delete(k); M.by.delete(e.cdna && e.cdna.uid); const j = ents.indexOf(e); if (j >= 0) ents.splice(j, 1); }
  const held = e => e.carry || e.carried63 || e.hold63 || e._dyT !== undefined || CB.lock === e || CB.engaged === e || typeof PALE_FEEDING !== 'undefined' && PALE_FEEDING.active.has(e);
  function drop() { for (const [k, e] of [...M.live]) { if (!e.dead) e.dead = true; out(k, e); } M.warm = false; }
  let scan = 0, slowly = 0;
  function populate(dt) {
    scan -= dt; if (scan > 0) return; scan = .3; places();
    for (const [k, e] of M.live) if (e.dead || !ents.includes(e)) { M.live.delete(k); M.by.delete(e.cdna && e.cdna.uid); if (e.hp <= 0) { const g = M.gone[k]; M.gone[k] = [dayCount || 1, (g ? g[1] : 0) + 1]; } }
    if (keepOut()) { if (M.live.size) for (const [k, e] of [...M.live]) if (!held(e)) out(k, e); M.warm = false; return; }
    let busy = 0; for (const m of M.mouths) { const d = hypot(P.x - m.x, P.z - m.z); m.d = d; if (d > SEEN) continue; if (d < SEEN && PALEMADE16.fetch) PALEMADE16.fetch(); if (!m.cells) { flood(m); return; }
      for (let i = 0; i < m.n; i++) { const k = key(m, i), e = M.live.get(k); if (!e) { if (d < NEAR && busy < 1 && put(m, i)) busy++; } else if (hypot(P.x - e.x, P.z - e.z) > FAR && !held(e)) out(k, e); } if (!busy && dead(m, d)) busy++; }
    if (!busy) { slowly += .3; if (slowly > 1.5) M.warm = true; } else slowly = 0;
  }
  HH.on('tick:filter', (r, dt) => { try { if (running && !paused) populate(min(dt || 0, .1)); } catch (x) { bad('populate', x); } return r; }, { id: 'paleMouths16/populate', owner: 'claude1', order: 99456 });

  /* ---------- 5. who lies there ----------
     M.lain: for each place the number of the one who lies there, the day they were laid down, how far gone they were then, and whether somebody has taken them away. The body itself is an ordinary one (addProp 'body') */
  const clock = () => (dayCount || 0) + (typeof phaseOf === 'function' ? phaseOf(tod) : 0), bodyOf = u => props.find(p => p.tid === 'body' && p.bodyDNA63 && p.bodyDNA63.uid === u), lie0 = new Map();
  function lay(m, i) {
    const k = key(m, i), now = clock(); let L = M.lain[k]; if (L && now - L[1] > (L[3] ? LIE : i % 4 === 3 ? 14 : LIE)) L = null; if (L && L[3]) return false; if (!L) { const n = M.lain[k] ? M.lain[k][0] + 1 : 0, r = h(m.i * 7 + i, n, 211); L = M.lain[k] = [n, +now.toFixed(2), +(i % 4 === 3 ? 46 + 130 * r : r * r * 13).toFixed(1), 0, PALEMADE16.people(SEED * 17 + m.i * 389 + i * 53 + n * 6007)]; }
    const uid = LAIN + m.i * 10 + i + L[0] % 90 * 100; if (bodyOf(uid)) return false; const E = PALEMADE16.eaten(uid, { people: L[4] }); if (!E) return false; const at = spot(m, i, L[0]); if (!at) { L[3] = 1; return false; }
    const p = addProp('body', floor(at[0]), floor(at[1] + .5), floor(at[2]), 0, { victim: 'An unknown Pale One', bodyAge63: E.age, bodyDNA63: E.dna, bodySource63: uid, dayDied: max(1, floor(L[1])), murdered: false, unseen: false, byPlayer: false, found: true }); if (!p) { L[3] = 1; return false; }
    p.claim16 = 'none'; p.add16 = L[2]; p.at16 = L[1] * 24; p.rx116 = at[0]; p.rz116 = at[2]; p.ryaw116 = at[3]; p.roll116 = undefined; p.fallFwd63 = h(uid % 991, 4, 7) < .34; p.fallSide63 = p.fallFwd63 ? 0 : [0, 1, -1][floor(h(uid % 991, 5, 7) * 3)]; /* most of them have been at the belly: that is where they begin (055zl) */ p.paleOpened1 = h(uid % 991, 6, 7) < .8 ? 1 : .5; p.paleSpent1 = true; p.mouth17 = k; if (L[2] > 40) p.eaten72 = max(1, floor(L[1])); p.cx = at[0]; p.cz = at[2]; p.y = at[1];
    try { const d = med71(); if (d && !d.people[uid]) { const q = record71({ type: 'husk', cdna: E.dna, hp: 0 }, 'pale'); void q; } } catch (_) {} try { bitten(p, uid, L); } catch (x) { bad('bitten', x); } return true;
  }
  /* what was done to them, with the game's own wounds and blood (055zzzzze to h): opened at the belly, where the Pale begin (docs/PALE-FEEDING.md), bites in the thick flesh of thigh and upper arm, and at the neck, where they were held.
     The blood is not fresh from a minute ago: it ran when they died, soaked what they wear and has dried since. [G] where the bites are; [S] how the blood runs, soaks and dries: docs/WOUNDS.md */
  const W16 = HH.wounds16, BL = HH.bleed16, died = L => W16.now() - (clock() - L[1]) - max(.06, min(3, L[2] / 20));   /* in the wounds' own days: dayCount + tod */
  function bitten(p, uid, L) {
    if (!W16) return; const f = { type: 'villager', asis16: true, x: p.cx, z: p.cz, yaw: 0, v: { name: '', age: p.bodyAge63, dna: p.bodyDNA63 } }; if (W16.uidOf(f) !== uid) return; const r = W16.of(uid), then = died(L); if (!r.dead) r.dead = max(.01, then); if (r.w.length) return;
    const q = k => h(uid % 9973, k, 23), side = q(1) < .5, bite = (zone, F, sev, o, l, w, ves) => { const b = W16.add(f, zone, F, 'bite', sev, Object.assign({ by: 'pale' }, o)); if (b) { b.L *= l; b.W *= w; b.ves = ves || 'flesh'; } };   /* about a litre in all lies round them, most of it from the neck and the belly [G] */
    bite('gut', [-.2, 1], 1, { h: .09 + q(2) * .06, side: -.03 - q(3) * .03 }, 1.9, 3.2, 'vein'); if (p.paleOpened1 === 1) bite('gut', [.25, 1], 1, { h: .22 + q(4) * .08, side: .02 + q(5) * .04 }, 1.7, 3); bite('leg', [side ? .5 : -.5, 1], .85, { h: .18 + q(6) * .18, right: side }, 1.5, 2); bite('arm', [side ? -.6 : .6, 1], .75, { h: .2 + q(7) * .16, right: !side }, 1.35, 1.7); bite('neck', [q(8) - .5, 1], .9, { side: (q(9) - .5) * .08 }, 1.1, 1.3, 'vein');
    for (const w of r.w) { w.t = then; w.r = performance.now() - 1e6; }   /* not bleeding now: found dead */
  }
  /* and the way they were pulled here, from outside toward the mouth (the pools under the wounds are laid by 055zzzzze). Once the body has been drawn, for where it bled is where its bones lie. Black sand drinks blood and lets go of it in days (055zzzzzh), so beside the old ones there is none left */
  function ground(m, p, L) {
    p.bled17 = 1; if (!BL || !W16 || L[2] > 30) return; const uid = p.bodyDNA63.uid, b = HH.blood16 && HH.blood16.bones.get(uid); if (!b || !b.B) { p.bled17 = 0; return; } const B = b.B, t = died(L), q = k => h(uid % 9973, k, 29), y0 = p.y;
    const put = (x, z, V, o) => { const g = M.under && M.under(x, y0, z) ? M.floorOf(x, y0, z) : m.in.length && roof(floor(x), floor(y0 + .2), floor(z)) ? y0 : drawn(x, z); if (g === null || g !== g || abs(g - y0) > 1 || waterAt(x, g + .1, z)) return; BL.add(x, g, z, BL.kindAt(x, z, g), V, Object.assign({ t }, o)); };
    for (const s of BL.list) if (!s.p && abs(s.t - t) < .02 && hypot(s.x0 - B[12], s.z0 - B[14]) < 3.6) return;   /* it is there from before (they are in the save) */
    let dx = B[12] - m.x, dz = B[14] - m.z; const d = hypot(dx, dz) || 1, a = atan2(dx, dz) + (q(6) - .5) * .9; dx = sin(a); dz = Math.cos(a); void d; for (let i = 1; i < 10; i++) { const s = .35 + i * .31, w = (q(10 + i) - .5) * .16; if (q(30 + i) < .12 * i - .1) continue; put(B[12] + dx * s + dz * w, B[14] + dz * s - dx * w, 2600 * (1.15 - i * .1), { yaw: a + (q(50 + i) - .5) * .3, e: 2 + q(70 + i), sp: .10 + .05 * q(90 + i) }); }
  }
  /* before the mouth and just inside it, apart from each other, on ground level enough to lie on (the ground as it is drawn, 055zzzzzs; under a roof the floor of the passage), not where one has to step over them to get in */
  const drawn = (x, z) => { const R = HH.rooted16, y = R ? R.at(x, z) : NaN; return y === y ? y : terrainPoint111(x, z); };
  function spot(m, i, n) {
    let best = null, bs = -9e9, by = 0; for (const L of [m.out, m.in]) { const inside = L === m.in; for (const q of L) { const x = q[0] + .5, z = q[2] + .5, d = hypot(x - m.x, z - m.z); if (d > (inside ? 7 : 11) || d < 1.6) continue; let y = q[1], tilt = 0; if (inside) { for (const [a, b] of N4) { const o = m.cells.get(q[0] + a + (q[2] + b) * SX); if (!o || o[1] !== q[1]) tilt += .25; } if (M.under && M.under(x, y, z)) { const f = M.floorOf(x, y, z); if (f == null || abs(f - y) > .9) continue; y = f; } } else { y = drawn(x, z); if (y === null || y !== y || abs(y - q[1]) > 1.2 || waterAt(x, y + .1, z) || y < SEA + .35) continue; for (const [a, b] of N4) { const o = drawn(x + a * .8, z + b * .8); tilt = max(tilt, o === null ? 1 : abs(o - y)); } }
      if (tilt > .42) continue; let s = h(q[0] + n * 3, q[2], 80 + i) * 3 - abs(d - (2.6 + i * 1.7)) * .8 - tilt * 7 - (inside ? i % 2 === 0 ? 2.5 : 0 : i % 2 ? 1 : 0); const side = abs((x - m.x) * m.dz - (z - m.z) * m.dx); if (side < .9) s -= 1.5; for (const [o, l] of lie0) if (o !== key(m, i) && hypot(l[0] - x, l[2] - z) < 2.1) s -= 9; if (m.seats) for (const o of m.seats) if (o && hypot(o.x - x, o.z - z) < 1.1) s -= 6; if (s > bs) { bs = s; best = q; by = y; } } }
    if (!best || bs < -9) return null; const at = [best[0] + .5, by, best[2] + .5, h(best[0], best[2], 90 + i) * 6.283]; lie0.set(key(m, i), at); return at;
  }
  function dead(m, d) { for (let i = 0; i < m.dead; i++) { const k = key(m, i), L = M.lain[k], uid = L && LAIN + m.i * 10 + i + L[0] % 90 * 100, p = L && bodyOf(uid); if (p) { if (hypot(p.cx - m.x, p.cz - m.z) > 12 || p.bury16 || p.own16 || p.funeral68) { L[3] = 1; lie0.delete(k); continue; /* somebody has taken them in hand: theirs now */ } lie0.has(k) || lie0.set(k, [p.cx, p.y, p.cz, 0]); if (!p.bled17 && d < 40) try { ground(m, p, L); } catch (x) { p.bled17 = 1; bad('ground', x); } if (d > FAR) { L[5] = 0; removeProp(p, false); } continue; } if (L && L[5] && d < NEAR - 6 && !L[3]) { L[3] = 1; /* it was here and is not: carried off, buried or gone */ continue; } if (d < NEAR - 4 && !(L && L[3] && clock() - L[1] < LIE) && lay(m, i)) { M.lain[k][5] = 1; return true; } } return false; }
  /* somebody the Pale took from the town (the game's own missing people) is found where they were eaten */
  if (typeof resolveMissing71 === 'function') { const was = resolveMissing71; resolveMissing71 = function (q) { const r = was.apply(this, arguments); try { if (r === true && q.status === 'deceased' && q.v && (q.v.age ?? 0) >= 18 && !props.some(p => p.tid === 'body' && p.victim === q.v.name)) { const k = entity71(q.kin), m = M.mouths.slice().sort((a, b) => hypot(a.x - q.location.x, a.z - q.location.z) - hypot(b.x - q.location.x, b.z - q.location.z))[0]; if (m) { if (!m.cells) flood(m); const at = spot(m, 9, dayCount || 1) || (k && [k.x, floor(k.y), k.z, 0]); if (at) { const p = addProp('body', floor(at[0]), floor(at[1] + .5), floor(at[2]), 0, { victim: q.v.name, bodyAge63: q.v.age, bodyDNA63: q.v.dna || undefined, bodySource63: q.id, dayDied: dayCount, murdered: true, unseen: true, byPlayer: false, found: false }); if (p) { p.rx116 = p.cx = at[0]; p.rz116 = p.cz = at[2]; p.y = at[1]; p.ryaw116 = at[3]; p.paleOpened1 = 1; p.paleSpent1 = true; } } } } } catch (x) { bad('missing', x); } return r; }; }

  /* ---------- 6. what they do ---------- */
  const friend = e => { try { return phTrulyPale() || spares72(e); } catch (_) { return false; } }, mindOf = e => { try { const q = med71()?.people[id71(e)]; return q ? mind72(q.id) : 1; } catch (_) { return 1; } };
  const still = e => { e.dirx = e.dirz = e.wantSp = 0; };
  function turnTo(e, yaw, rate, dt) { let d = yaw - e.yaw; d -= Math.round(d / 6.283185) * 6.283185; e.yaw += d * min(1, rate * dt); }
  /* how far somebody is noticed: a torch is seen from far, a crouching step is heard late, a running one early; by day they are heavy with sleep */
  function notice(e, t, d, dt, lit, night) {
    const quiet = CB.crouch && !P.sprint, loud = P.sprint || P.inWater; let r = (night ? 15 : 7) * (quiet ? .42 : loud ? 1.45 : 1) * (lit ? 1.3 : 1) * (gentleNow() ? .7 : 1) * (.8 + .4 * h(e.cdna.uid % 991, 5, 5)); if (t.st === 'roam' || t.st === 'go') r *= 1.15; if (d > r || abs(P.y - e.y) > 6) { t.see = max(0, t.see - dt * .5); return false; }
    t.look17 = (t.look17 || 0) - dt; if (t.look17 <= 0) { t.look17 = .33; t.los = d < 3 || lawLOS(e.x, e.y + 1.1, e.z, P.x, P.y + 1.3, P.z); } if (!t.los) { t.see = max(0, t.see - dt * .5); return false; } t.see += dt * (d < r * .45 ? 2.6 : 1); return t.see > (night ? .5 : .9);
  }
  function rouse(m, e, far, why) { for (const o of M.live.values()) { const t = o.mouth17; if (o === e || t.m !== m.i || o.dead) continue; const d = hypot(o.x - e.x, o.z - e.z); if (d < far && (t.st === 'rest' || t.st === 'roam')) { t.st = 'wake'; t.wake = .5 + d * .28; t.why = why; } } M.woke++; }
  function walk(m, e, x, z, sp, dt) { /* along the flooded ground, toward the mouth first when the straight way is rock */ if (clear(m, e.x, e.z, x, z)) { steer(e, x, z, sp, dt); return true; } const q = cell(m, e.x, e.z), g = cell(m, x, z); if (!q || !g) { steer(e, x, z, sp, dt); return false; } let a = q, b = g; const up = []; while (b) { up.push(b); b = b.p; } let n = null; for (let c = a; c && !n; c = c.p) { const j = up.indexOf(c); if (j >= 0) n = j > 0 && c === a ? up[j - 1] : a.p; } n = n || a.p || g; /* three squares ahead, as long as one can go straight there */ steer(e, n[0] + .5, n[2] + .5, sp, dt); return true; }
  const brain = huskBrain;
  huskBrain = function (e, d, dx, dz, dt, lit, day) {
    const t = e.mouth17; if (!t || e.raid || e.fuse > 0) return brain.apply(this, arguments);
    try { if (typeof PALE_FEEDING !== 'undefined' && PALE_FEEDING.active.has(e)) { t.w = max(0, t.w - dt * 1.4); t.st = 'rest'; return PALE_FEEDING.control(e, d, dx, dz, dt, lit, day) || think(this, arguments, t, e, d, dx, dz, dt, lit, day); } return think(this, arguments, t, e, d, dx, dz, dt, lit, day); } catch (x) { bad('brain', x); return brain.apply(this, arguments); }
  };
  function think(me, args, t, e, d, dx, dz, dt, lit, day) {
    /* not there to be seen yet: time stands still for them */ if (d < 30 && HH.paleMade16 && HH.paleMade16.unseen && HH.paleMade16.unseen(e)) { e.hostile = false; still(e); return; }
    const m = M.mouths[t.m], night = phNight(), pal = friend(e), mind = t.mind ?? (t.mind = mindOf(e)), from = hypot(e.x - m.x, e.z - m.z); e.fade = 0; t.t -= dt; if (t.mad > 0) t.mad -= dt;
    if ((e.prov > 0 || e.hurt > 0) && t.st !== 'hunt') { t.mad = 14; t.st = 'wake'; t.wake = min(t.wake || .3, .3); rouse(m, e, 9, 'hurt'); }
    if (pal && !(t.mad > 0)) { if (t.st === 'hunt' || t.st === 'wake' || t.st === 'edge') t.st = 'watch'; }
    const up = t.st !== 'rest'; t.w = cl(t.w + (up ? -dt / (t.st === 'wake' ? 1.5 : .9) : dt / 1.3) * (up && t.st === 'wake' && t.wake > .9 ? 0 : 1)); t.head = cl((t.head || 0) + (t.st === 'rest' && !(t.see > .2) ? -dt * .8 : dt * 1.7)); { let a = atan2(-dx, -dz) - e.yaw; a -= Math.round(a / 6.283185) * 6.283185; t.look = t.st === 'wake' || t.see > .2 ? a : null; }
    const seen = notice(e, t, d, dt, lit, night);
    switch (t.st) {
      case 'rest': { e.watch = 'mouth17'; e.hostile = false; still(e); const s = t.seat;
        if (hypot(e.x - s.x, e.z - s.z) > .55 && !t.sit) { t.w = max(0, t.w - dt * 2.2); walk(m, e, s.x, s.z, e.def.speed * .42, dt); if (t.t < -25) t.sit = 1; return false; } t.sit = 1; turnTo(e, s.yaw, 3, dt);
        if (seen && !pal) { t.st = 'wake'; t.wake = 1.7 + h(e.cdna.uid % 983, 1, 8) * .9; t.sit = 0; rouse(m, e, 4.5, 'heard'); } else if (night && t.out && t.t <= 0) { t.st = 'roam'; t.t = 20 + 25 * Math.random(); t.sit = 0; t.g = null; } return false; }
      case 'wake': { /* the head first, then the hands off the knees, then up; nobody is on their feet in a blink */ e.watch = 'mouth17'; e.hostile = false; still(e); t.sit = 0; t.wake -= dt; if (t.w < .25) faceTo(e, dx, dz, 3, dt); if (t.wake <= 0 && t.w <= .02) { const go = t.mad > 0 || !pal && (mind < 2 || t.hunger > .62) && d < (night ? 26 : 13); t.st = pal || !go ? 'watch' : 'hunt'; t.t = 9; if (t.st === 'hunt') { e.sm = 'attack'; try { if (M.cryAt === undefined || performance.now() - M.cryAt > 9000) { M.cryAt = performance.now(); cryEncounter69(e); } } catch (_) {} } } return false; }
      case 'hunt': {
        if (!night && day > .55 && !(cell(m, P.x, P.z) || {}).r && sunny(P.x, P.y, P.z)) { /* out there is the sun */ const nx = e.x - sin(e.yaw) * .9, nz = e.z - cos(e.yaw) * .9; if (sunny(nx, e.y, nz) || sunny(e.x, e.y, e.z)) { t.st = 'edge'; t.t = 7 + 5 * Math.random(); return think(me, args, t, e, d, dx, dz, dt, lit, day); } }
        if (!(t.mad > 0) && (from > 34 || d > 27 || t.see <= 0 && t.t <= 0)) { t.st = 'home'; t.t = 20; e.sm = 'watch'; return think(me, args, t, e, d, dx, dz, dt, lit, day); } if (seen) t.t = 6;
        e.watch = null; e.hostile = true; if (e.sm === 'watch' || e.sm === 'probe') e.sm = 'attack'; return brain.apply(me, args); }
      case 'edge': { /* the last of the shade: they stand in it and wait for a hand to come near */ e.watch = 'mouth17'; e.hostile = false; still(e); e.sm = 'watch'; if (sunny(e.x, e.y, e.z)) { const q = cell(m, e.x, e.z); const g = q && nearestShade(m, q) || t.seat.q; walk(m, e, g[0] + .5, g[2] + .5, e.def.speed * 1.1, dt); return false; } faceTo(e, dx, dz, 5, dt); if (d < 2.1) { t.st = 'hunt'; e.sm = 'attack'; } if (night || !sunny(P.x, P.y, P.z) && d < 14) t.st = 'hunt'; else if (d > 15 || t.t <= 0 && d > 7) { t.st = 'home'; t.t = 20; } return true; }
      case 'watch': { /* those who remember more than hunger: they come a little nearer, and look */ e.watch = 'mouth17'; e.hostile = false; still(e); if (!pal && mind < 2 && seen) { t.st = 'hunt'; e.sm = 'attack'; return false; } const stop = pal ? 2.6 : 4.5 + (e.cdna.uid % 3); if (d < 16 && d > stop + .8 && (night || (cell(m, P.x, P.z) || {}).r) && clear(m, e.x, e.z, e.x + dx / d * 1.2, e.z + dz / d * 1.2)) steer(e, P.x, P.z, e.def.speed * .34, dt); if (!pal && mind >= 2 && d < 2.2 && !(t.mad > 0)) t.hunger += dt * .05; if (!pal && t.hunger > .8 && d < 6) { t.st = 'hunt'; e.sm = 'attack'; } if (d > 18 || t.t <= 0 && d > 10) { t.st = 'home'; t.t = 20; } if (d < 18) { faceTo(e, dx, dz, 2.4, dt); } return false; }
      case 'roam': { e.watch = 'mouth17'; e.hostile = false; still(e); if (!night) { t.st = 'home'; t.t = 30; return false; } if (seen && !pal) { t.st = 'wake'; t.wake = .55; rouse(m, e, 7, 'seen'); return false; }
        if (!t.g || t.wait > 0) { t.wait = (t.wait ?? 2) - dt; if (t.wait > 0) return false; for (let k = 0; k < 8; k++) { const q = m.out[floor(Math.random() * m.out.length)]; if (q && hypot(q[0] - e.x, q[2] - e.z) < 11 && clear(m, e.x, e.z, q[0] + .5, q[2] + .5)) { t.g = q; break; } } if (!t.g) { t.g = m.out[floor(Math.random() * m.out.length)] || null; } t.far = 0; }
        if (t.g) { if (hypot(t.g[0] + .5 - e.x, t.g[2] + .5 - e.z) < .8 || (t.far += dt) > 14) { t.g = null; t.wait = 1.5 + 7 * Math.random(); } else walk(m, e, t.g[0] + .5, t.g[2] + .5, e.def.speed * .40, dt); } if (t.t <= 0 && Math.random() < .3) { t.st = 'home'; t.t = 20; } else if (t.t <= 0) t.t = 15; return false; }
      default: { /* home, to the place they rest at */ t.st = 'home'; e.watch = 'mouth17'; e.hostile = false; still(e); const s = t.seat; if (seen && !pal && night) { t.st = 'wake'; t.wake = .4; return false; } if (hypot(e.x - s.x, e.z - s.z) < .5 || t.t <= 0) { t.st = 'rest'; t.sit = 0; t.t = 12 + 20 * Math.random(); return false; } walk(m, e, s.x, s.z, e.def.speed * .5, dt); return false; }
    }
  }
  function nearestShade(m, q) { for (let c = q, n = 0; c && n < 40; c = c.p, n++) if (c.r && !sunny(c[0] + .5, c[1], c[2] + .5)) return c; let b = null, bd = 1e9; for (const c of m.in) { const d = hypot(c[0] - q[0], c[2] - q[2]); if (d < bd && !sunny(c[0] + .5, c[1], c[2] + .5)) { bd = d; b = c; } } return b; }
  /* the director's own threats are counted without them: a raid on the town does not wait because somebody sleeps in a cave */
  M.mine = e => !!(e && e.mouth17);
  /* the tube's floor is drawn round and ropy, up to .7 above or below the blocks one walks on: whoever sat there was in it to the chest. Everybody in a tube is drawn on the floor one sees (055zzs, floorAt);
     asked again only when they have moved a hand's breadth */
  const UP = new Map(), under = (x, y, z) => typeof CAVEROCK16 !== 'undefined' && CAVEROCK16.on && CAVEROCK16.floorAt && HH.deep16 && HH.deep16.inCave(x, y + .6, z) >= 0, tubeF = (x, y, z) => CAVEROCK16.floorAt(x, y + .6, z) ?? CAVEROCK16.floorAt(x, y + .15, z) ?? CAVEROCK16.floorAt(x, y + 1.2, z),
    /* in the first three metres the floor one sees is the cliff's own rock (055zzzzzk), which runs in over the lip: the higher of the two */
    floorOf = (x, y, z) => { const a = tubeF(x, y, z), L = typeof MOUTH16 !== 'undefined' && MOUTH16.list; if (L) for (let i = 0; i < L.length; i++) { const m = L[i]; if (m.sea || m.sky || !m.seat || abs(x - m.x) > 8 || abs(z - m.z) > 8 || -((x - m.x) * m.dx + (z - m.z) * m.dz) > 3.2) continue; const b = m.seat(x, y + .6, z); if (b === b && (a == null || b > a) && abs(b - y) < 1.2) return b; } return a; }; M.under = under; M.floorOf = floorOf;
  { const d0 = drawHumanMesh; drawHumanMesh = function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    let r = 0; try { if (M.on && dn && dn.uid && running && !IN.on && !(typeof CAS !== 'undefined' && CAS.on) && !(opts && (opts.player63 || opts.corpse63 || opts.livingCarried63)) && !(typeof CINE69 !== 'undefined' && CINE69.scene) && inB(x | 0, y | 0, z | 0) && y < terrainHeights[(x | 0) + (z | 0) * SX] + .5) {
      let q = UP.get(dn.uid); if (!q) { if (UP.size > 90) UP.clear(); UP.set(dn.uid, q = { x: 1e9, y: 0, z: 0, r: 0, w: 0, t: 0 }); } const now = performance.now();
      if (abs(x - q.x) + abs(z - q.z) > .07 || abs(y - q.y) > .05) { const far = abs(x - q.x) + abs(z - q.z) > 1.5 || now - q.t > 900; q.x = x; q.y = y; q.z = z; const f = under(x, y, z) ? floorOf(x, y, z) : null; q.w = f == null ? 0 : cl(f - y, -.8, .8); if (far) q.r = q.w; }
      q.r += (q.w - q.r) * min(1, (now - q.t) * .009); q.t = now; r = q.r; } } catch (e) { bad('floor', e); r = 0; }
    return d0.call(this, dn, age, ok, eff, x, y + r, z, yaw, anim, mvf, t, opts, L); }; }
  { const hush = f => function () { const L = []; for (const e of M.live.values()) if (!e.dead) { e.dead = true; L.push(e); } try { return f.apply(this, arguments); } finally { for (const e of L) e.dead = false; } };   /* foes69() counts who is not dead */
    if (typeof newThreat69 === 'function') newThreat69 = hush(newThreat69); if (typeof caveEncounter69 === 'function') caveEncounter69 = hush(caveEncounter69); }

  /* ---------- 7. the dead stay where they fell, also under a roof of rock: the body lay on the hill above (groundY knows only the top of the land) ---------- */
  if (typeof bodyFromEnt63 === 'function') { const was = bodyFromEnt63; bodyFromEnt63 = function (e) { const y = e && floor(e.y + .1), X = e && floor(e.x), Z = e && floor(e.z); if (!e || !inB(X, y, Z) || !roof(X, y, Z) || terrainHeights[X + Z * SX] < y + 1) return was.apply(this, arguments); const g = groundY; groundY = function (x, z) { return x >= X - 1 && x <= X + 1 && z >= Z - 1 && z <= Z + 1 ? y - 1 : g.apply(this, arguments); }; try { return was.apply(this, arguments); } finally { groundY = g; } }; }

  /* ---------- 8. saves: who died and when, whose people sits where, who lies there ---------- */
  HH.on('extSave:filter', d => { d.paleMouths16 = { gone: M.gone, who: M.who, lain: M.lain }; /* and the director does not carry them over: they are put back from the seed */ if (d.director69 && d.director69.foes) d.director69.foes = d.director69.foes.filter(f => !(f && (f.role === 'mouth17' || f.director69 && f.director69.role === 'mouth17' || f.watch === 'mouth17'))); return d; }, { id: 'paleMouths16/save', owner: 'claude1', order: 99457 });
  HH.on('extLoad:filter', (r, d) => { drop(); M.gone = {}; M.who = {}; M.lain = {}; lie0.clear(); const S0 = d && d.paleMouths16, g = S0 && S0.gone; if (S0) for (const n of ['who', 'lain']) for (const k in S0[n] || {}) if (Array.isArray(S0[n][k]) && typeof S0[n][k][n === 'who' ? 1 : 4] === 'string') M[n][k] = S0[n][k].slice(0, 6); if (g) for (const k in g) if (Array.isArray(g[k])) M.gone[k] = [+g[k][0] || 0, +g[k][1] | 0]; world0 = null; return r; }, { id: 'paleMouths16/load', owner: 'claude1', order: 99457 });
  /* something flew out over them that had been asleep further in (HH.bats16): those close under its way look up [G] */
  M.rouseAt = (x, y, z, far, why) => { for (const o of M.live.values()) { const t = o.mouth17; if (t && !o.dead && t.st === 'rest' && !(t.flew > performance.now()) && hypot(o.x - x, o.z - z) < far && abs(o.y - y) < 4) { t.flew = performance.now() + 60000; if (h(o.cdna.uid % 977, 3, 9) < .5) { t.st = 'wake'; t.wake = .9 + h(o.cdna.uid % 977, 4, 9); t.why = why; M.woke++; } } } };
  M.places = places; M.flood = flood; M.slot = slot; M.REST = REST; M.drop = drop; M.cell = cell; M.reset = () => { world0 = null; };
  return M;
})();
if (typeof window !== 'undefined') window.PALEMOUTHS16 = HH.paleMouths16;
/* ===================== [PALE MOUTHS 16] END ===================== */
