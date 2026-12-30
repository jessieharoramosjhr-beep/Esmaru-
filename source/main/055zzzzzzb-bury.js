/* ===================== [BURY 16] BEGIN · owner claudeA · HH.bury16 =====================
   Jessie, 25 Dec 2026: "Add gameplay so that you have to pick the body up, bury them, find stones on the island to do the burial, and small word
   ceremony and yea what do you suggest".

   Burying somebody yourself, at Himal (055zzzzzz). Carrying a body into it used to end in one press and a line of text.
     lift and carry     as before (BODY63, 011). People you pass who see whom you carry stop and say something.
     lay them down      you choose the place inside the wall; feet to the sea. A settler lies outside the wall and you dig (ANIM below).
     the stones         the loose stones that lie about on the island (000, 001): the same ones, and they are gone from where you took them. They go in your arms,
                        three at a time, not in the pack: nobody puts stones like these in a pack. No running, no tools while you hold them.
     the grave          you kneel and set them one by one: ten on edge round the body, then five across it. The body goes out of sight under them.
     somebody comes     by day, someone who knew them walks up the path with stones of their own, and goes back for more. Alone it is five trips; with them three.
     the words          a cut, an hour on, the small stones filled in. Then you say something: the name and one true thing, a prayer, what you did, or nothing.
                        Whoever came hears it and remembers it.
     left unfinished    it stays half built. Animals get at a body that is not covered. The next day the Keilan finish it, and know who left it.
     died of sickness   someone who died with the sickness in them still gets up the first night (055zzzd, the game's own rule). Stones don't hold them:
                        what is left is an open ring. A Keilan who comes says so before you start.
   Hooks: BODY63 (carrying), ROT16 (the body goes on ageing under your hands; its claim is yours now), HIMAL16 and CEM63 (the place, the register), TREAD16,
     harvestedStones (the island's loose stones), rise72, person memories (remember68), regard (deed72), events (event71), WORDS16 (plain words, bottom right).
   Research (docs/BURIAL.md): the dead lay in a box of stones, the cist, inside a mound of the lava field's own rubble [S]; the floor and lid could be small slabs, or
     poles laid across [S]; the body went in as a bundle tied with straps [S]. No source says how many people built one, how long it took, or what was said [gap].
   Saves: bury16 (graves being built, stones in your arms and put down, broken graves) and, on a person's record, at16, yaw16, by16, rite16, top16. All optional.
   Cost: nothing runs unless a grave is open or stones are carried; everything drawn is instanced; no arrays are made per frame. */
const BURY16 = { on: true, w: [], arms: [], drops: [], broken: [], act: null, help: null, words: null, near: null, scanT: 0, err: null, st: { set: 0, picked: 0, done: 0, help: 0 } };
/* a stone put down on the ground: where, which kind, how it is turned (a yaw, or the full turn of 055zzzzzzzzd) and which of the three shapes. Each keeps its own turn when another is taken away */
BURY16.turn = []; BURY16.vary = [];
BURY16.drop = (x, y, z, kind, turn, v) => { const B = BURY16, n = B.drops.length / 4; if (n >= 40) return false; B.drops.push(x, y, z, kind); B.turn.push(turn === undefined ? n * 6.8 + x : turn); B.vary.push(v === undefined ? n % 3 : v); return true; };
BURY16.undrop = i => { const B = BURY16; B.drops.splice(i, 4); B.turn.splice(i / 4, 1); B.vary.splice(i / 4, 1); };
HH.bury16 = (() => {
  const B = BURY16, H = HIMAL16, h1 = (a, b) => hash81(a, b, 171), rock = HH.common16.rock, NEED = { mound: 15, heap: 6 }, ARMS = 3, uid = () => playerDNA().uid;
  const bad = e => { B.err = String(e && e.stack || e); };
  /* ---------- the stones: two shapes, on edge and flat, in the island's three colours ---------- */
  const COL = [i => scl82(BASALT82[i * 2 % 6], .8), i => [[.40, .19, .13], [.46, .24, .16], [.36, .17, .12]][i % 3], i => [[.62, .59, .53], [.55, .53, .49], [.66, .62, .54]][i % 3]];
  for (let k = 0; k < 3; k++) for (let v = 0; v < 3; v++) {
    ib82Def('bury16e' + k + v, s => rock(s, { x: 0, y: 0, z: 0, rx: .225 + v * .012, ry: .165 + (v % 2) * .025, rz: .088 + v * .01, tilt: (v - 1) * .1, seed: k * 5 + v * 3.1 + 21, seg: 11, ring: 7, cuts: 13, edge: 18, col: stoneCol82(COL[k](v), v + k * 4, .3) }));
    ib82Def('bury16f' + k + v, s => rock(s, { x: 0, y: 0, z: 0, rx: .215 - v * .012, ry: .105 + v * .012, rz: .185 + v * .014, tilt: (v - 1) * .07, seed: k * 7 + v * 4.3 + 55, seg: 12, ring: 7, cuts: 13, edge: 15, col: stoneCol82(COL[k](v + 1), v + k * 4 + 9, .3) }));
  }
  { const was = SKIN16.STONE; SKIN16.STONE = { test: n => was.test(n) || /^bury16[ef]/.test(n) }; }
  const NAME = [0, 1].map(f => [0, 1, 2].map(k => [0, 1, 2].map(v => 'bury16' + 'ef'[f] + k + v)));
  const surf = (x, z) => { let y = NaN; try { y = HH.rooted16.at(x, z); } catch (_) {} return y === y && y !== undefined ? y : groundY(Math.floor(x), Math.floor(z)) + 1; };
  /* where each stone of a grave goes: flat?, x, y, z, turn. On edge round the body first, then across it, each with one end on a stone of the edge, from either side in turn */
  function plan(w) {
    const c = Math.cos(w.yaw), n = Math.sin(w.yaw), sd = Math.floor(Math.abs(w.x * 7 + w.z * 13)) % 97, N = NEED[w.kind], A = new Float32Array(N * 5); let i = 0;
    const put = (f, u, v, dy, t) => { const X = w.x + u * c + v * n, Z = w.z - u * n + v * c; A[i++] = f; A[i++] = X; A[i++] = (f ? Math.max(surf(X, Z), w.y) : surf(X, Z)) + dy; A[i++] = Z; A[i++] = w.yaw + t; }, j = k => (h1(k, sd) - .5);
    if (w.kind === 'heap') for (let k = 0; k < N; k++) { const a = (k + .5) / N * 6.2832; put(1, Math.cos(a) * 1.12, Math.sin(a) * .62, .05, -a + j(k)); }
    else { put(0, -1.02, j(1) * .06, .115, Math.PI / 2 + j(2) * .3); for (let k = 0; k < 4; k++) for (const s of [-1, 1]) put(0, -.72 + k * .48 + j(k * 3 + s) * .05, s * (.39 + j(k * 5 + s) * .03), .115, j(k * 7 + s) * .22); put(0, 1.03, j(4) * .06, .115, Math.PI / 2 + j(5) * .3);
      for (let k = 0; k < 5; k++) put(1, -.76 + k * .385, (k % 2 ? .17 : -.17) + j(k + 30) * .06, .335 + (k % 2) * .028, Math.PI / 2 + j(k + 40) * .7); }
    return A;
  }
  /* ---------- the graves being built ---------- */
  const at = (w, r) => Math.hypot(w.x - P.x, w.z - P.z) < r, open = () => { for (const w of B.w) if (!w.done) return w; return null; }, here = r => { for (const w of B.w) if (!w.done && at(w, r)) return w; return null; };
  const bodyOf = w => w.p && props.includes(w.p) ? w.p : (w.p = props.find(p => p.tid === 'body' && p.victim === w.n && p.bury16) || null);
  /* one grave is not at Himal: Aulinai's, on the strand where she died, for whoever finds her and stays (Jessie, 25 Dec 2026: "or to bury her there on the shore where she died") */
  const SHORE = { cx: 0, cz: 0, sea16: 0, wild: 1 }, hers = n => n === 'Aulinai';
  function shore() { let a = null; try { a = HH.shore18.state().aulinai; } catch (_) {} if (!a || !a.sea || Math.hypot(P.x - a.x - .5, P.z - a.z - .5) > 30) return null; const d = BODY63.carry; let on = !!(d && hers(d.victim)); for (const w of B.w) if (w.wild) on = true; if (!on) return null; SHORE.cx = a.x + .5; SHORE.cz = a.z + .5; SHORE.sea16 = Math.atan2(-a.sea[1], a.sea[0]); return SHORE; }
  const ground = () => H.on && H.own && H.at ? H.own : shore();
  const far = () => { const o = ground(); return o ? Math.hypot(P.x - o.cx, P.z - o.cz) * (o.wild ? .5 : 1) : 999; };
  const native = d => { if (hers(d.victim)) return true; const g = CEM63.pending[d.victim] || CEM63.people.find(g => g.n === d.victim); if (g && g.native !== undefined) return !!g.native; try { const q = Object.values(med71().people).find(q => q.identity && q.identity.name === d.victim); return !!(q && q.identity.native63); } catch (_) { return false; } };
  const carried = () => BODY63.carry && !BODY63.carry.living63 && !BODY63.phase ? BODY63.carry : null, mine = () => B.on && !!ground() && !(window.COMMON16 && COMMON16.hidden) && !IN.on && !bmOn;
  /* a clear place for them where you are looking: a Keilan inside the wall, a settler outside it, nobody on top of anybody */
  const spotV = { x: 0, z: 0, y: 0, yaw: 0 };
  function spot(d) {
    if (!mine()) return null; const o = ground(); if (Math.hypot(P.x - o.cx, P.z - o.cz) > (o.wild ? 26 : 11)) return null; const nat = native(d); if (o.wild && !hers(d.victim)) return null;
    for (let k = 0; k < 7; k++) { const a = P.yaw + [0, .5, -.5, 1, -1, 1.6, -1.6][k], x = P.x - Math.sin(a) * 1.45, z = P.z - Math.cos(a) * 1.45; if (o.wild) { /* above the tide, on ground that is level enough to lie on */ const y = surf(x, z), c = Math.cos(o.sea16), n = Math.sin(o.sea16); if (Math.abs(y - P.y) > 1.3 || y < SEA + 1.05 || waterAt(x, y + .1, z) || Math.abs(surf(x + c * .8, z - n * .8) - surf(x - c * .8, z + n * .8)) > .7) continue; let no = false; for (const w of B.w) if (Math.hypot(w.x - x, w.z - z) < 1.75) no = true; for (const t of treeCanopies) if (Math.hypot(t.x - x, t.z - z) < 1.3) no = true; if (no) continue; spotV.x = x; spotV.z = z; spotV.y = y; spotV.yaw = o.sea16; return spotV; }
      const l = HH.himal16.loc(x, z), q = HH.himal16.rim(Math.atan2(l[1], l[0])), r = Math.hypot(l[0], l[1]) / Math.hypot(q[0], q[1]);
      if (nat ? r > .82 : r < 1.24 || r > 2.1) continue; const y = surf(x, z); if (Math.abs(y - P.y) > 1.3 || y < SEA + 1.2) continue; let no = false;
      for (const m of H.anc) if (Math.hypot(m.x - x, m.z - z) < m.r + 1.05) no = true; for (const m of CEM63.markers) if (Math.hypot(m.x - x, m.z - z) < 1.75) no = true; for (const m of H.rings) if (Math.hypot(m.x - x, m.z - z) < 1.9) no = true; for (const w of B.w) if (Math.hypot(w.x - x, w.z - z) < 1.75) no = true; for (const t of treeCanopies) if (Math.hypot(t.x - x, t.z - z) < 1.3) no = true;
      if (no) continue; spotV.x = x; spotV.z = z; spotV.y = y; spotV.yaw = (o.sea16 || 0) + (h1(Math.floor(x * 9), 7) - .5) * .12; return spotV; }
    return null;
  }
  function layDown() {
    const d = carried(), q = d && spot(d); if (!q) return false; try { releaseHeldInput(); } catch (_) {}
    const X = Math.floor(q.x), Z = Math.floor(q.z), nat = native(d), w = { n: d.victim, x: q.x, z: q.z, y: q.y, yaw: q.yaw, kind: nat ? 'mound' : 'heap', set: [], day: dayCount, dug: nat ? 1 : 0, wild: ground().wild || 0, ate: 0, by: !!(d.byPlayer && d.murdered), done: false, p: null, A: null };
    P.yaw = Math.atan2(-(q.x - P.x), -(q.z - P.z)); Object.assign(BODY63, { phase: 'lower', t: 0, dur: 1.7, drop: { x: X, y: groundY(X, Z) + 1, z: Z } }); B.lay = w; return true;
  }
  /* the body is down: it is a body like any other (ROT16 goes on), but it lies where it was laid and its claim is yours */
  function laid(w) {
    const p = props.find(p => p.tid === 'body' && p.victim === w.n && !p.living63); if (!p) return; p.bury16 = 1; p.own16 = 'bury16'; p.claim16 = 'yours'; p.rx116 = w.x; p.rz116 = w.z; p.ryaw116 = bodyYaw(w); p.found = true; w.p = p; w.ate = p.eaten72 || 0; w.y = Math.max(surf(w.x, w.z), (surf(w.x + Math.cos(w.yaw) * .7, w.z - Math.sin(w.yaw) * .7) + surf(w.x - Math.cos(w.yaw) * .7, w.z + Math.sin(w.yaw) * .7)) / 2); w.A = plan(w); B.w.push(w);
    const g = who(w), sick = rises(w), N = NEED[w.kind]; say16(w.kind === 'mound' ? N + ' loose stones from ' + (w.wild ? 'the shore.' : 'this ground.') : 'Dig first. Then ' + N + ' stones.', 5200);
    try { event71('laid16', { person: g.uid || 0, name: w.n }); } catch (_) {} if (sick) w.sick = 1; callHelp(w);
  }
  const bodyYaw = w => Math.atan2(-Math.cos(w.yaw), Math.sin(w.yaw)), who = w => CEM63.pending[w.n] || CEM63.people.find(g => g.n === w.n) || { n: w.n };
  /* did they die with the sickness, and have they not got up yet (rise72, 055zzzd) */
  function rises(w) { try { const d = med71(), g = who(w); if (!d) return false; const q = d.people[g.uid] || Object.values(d.people).find(q => q.identity && q.identity.name === w.n); return !!(q && q.rise72 && !q.rise72.done); } catch (_) { return false; } }
  let capEl = null, capT = 0; const say16 = (s, ms) => { try { caption(s); clearTimeout(capT); const c = capEl || (capEl = document.querySelector('#caption')); capT = setTimeout(() => { if (c.textContent === s) c.classList.add('hidden'); }, ms || 4000); if (ms > 2600) { const keep = setInterval(() => { if (c.textContent === s) c.classList.remove('hidden'); }, 400); setTimeout(() => clearInterval(keep), ms - 100); } } catch (_) {} };

  /* ---------- the stones on the island: the same loose stones you can pick up anywhere ---------- */
  const thr = b => b === GRASS ? .985 : b === SAND ? .982 : .972, near = { x: 0, z: 0, i: -1, k: 0, drop: -1 };
  /* red where the cinder is, pale here and there, black everywhere else */
  function kindAt(x, z) { let g = null; try { g = g119At(x + .5, z + .5); } catch (_) {} return g && g.picon > .3 ? 1 : hash3(x, z, 233, SEED) < .14 ? 2 : 0; }
  function look(r) {
    let bd = r, hit = false; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), px = P.x, pz = P.z;
    for (let i = 0; i < B.drops.length; i += 4) { const dx = B.drops[i] - px, dz = B.drops[i + 2] - pz, d = Math.hypot(dx, dz); if (d < bd && dx * fx + dz * fz > -.2) { bd = d; hit = true; near.drop = i; near.i = -1; near.x = B.drops[i]; near.z = B.drops[i + 2]; near.k = B.drops[i + 3]; } }
    const R = Math.ceil(r); for (let z = Math.max(1, Math.floor(pz) - R); z <= Math.min(SZ - 2, Math.floor(pz) + R); z++) for (let x = Math.max(1, Math.floor(px) - R); x <= Math.min(SX - 2, Math.floor(px) + R); x++) {
      const i = x + z * SX, b = get(x, terrainHeights[i], z); if (b !== GRASS && b !== SAND && b !== STONE || harvestedStones.has(i) || hash3(x, z, 211, SEED) <= thr(b) || roadT[i]) continue;
      const rx = x + .2 + hash3(x, z, 219, SEED) * .6, rz = z + .2 + hash3(x, z, 221, SEED) * .6, dx = rx - px, dz = rz - pz, d = Math.hypot(dx, dz); if (d >= bd || d > .5 && dx * fx + dz * fz < -.15) continue; bd = d; hit = true; near.drop = -1; near.i = i; near.x = rx; near.z = rz; near.k = kindAt(x, z); }
    return hit ? near : null;
  }
  const canPick = () => mine() && !B.act && !carried() && !BODY63.phase && B.arms.length < ARMS && !P.riding && !P.inWater && !!open();
  function pick() {
    const q = canPick() && look(1.5); if (!q) return false; try { releaseHeldInput(); } catch (_) {}
    P.yaw = Math.atan2(-(q.x - P.x), -(q.z - P.z)); B.act = { k: 'pick', t: 0, dur: 1.15, eye: P.eye, x: q.x, z: q.z, y: surf(q.x, q.z) + .08, i: q.i, drop: q.drop, kind: q.k, hit: false }; return true;
  }
  function taken(a) { if (a.drop >= 0) B.undrop(a.drop); else if (a.i >= 0) { harvestedStones.add(a.i); const x = a.i % SX, z = Math.floor(a.i / SX); dirtyChunks.add((x / CH | 0) + (z / CH | 0) * NCX); } B.arms.push(a.kind); B.st.picked++; }
  function putDown() { if (!B.arms.length || B.act) return false; const f = P.yaw; for (let i = 0; i < B.arms.length; i++) { const x = P.x - Math.sin(f + (i - 1) * .5) * .8, z = P.z - Math.cos(f + (i - 1) * .5) * .8; B.drop(x, surf(x, z) + .06, z, B.arms[i]); } B.arms.length = 0; snd('hitStone', .3); return true; }
  const snd = (k, v) => { try { effect112(k, { level: v, cooldown: 0 }); } catch (_) {} };

  /* ---------- setting them, digging, and what kneeling does to the eyes ---------- */
  const N = w => NEED[w.kind], full = w => w.set.length >= N(w), canSet = w => w && w.dug && !full(w) && B.arms.length > 0 && !B.act, canDig = w => w && !w.dug && !B.act && !B.arms.length;
  function face(w, i) { const x = w.A[i * 5 + 1], z = w.A[i * 5 + 3]; B.act.yaw = Math.atan2(-(x - P.x), -(z - P.z)); }
  function setStones(w) { if (!canSet(w)) return false; try { releaseHeldInput(); } catch (_) {} const n = Math.min(B.arms.length, N(w) - w.set.length); B.act = { k: 'set', w, t: 0, one: 1.25, n, dur: .5 + n * 1.25 + .55, i: 0, eye: P.eye, yaw: P.yaw, hit: -1 }; face(w, w.set.length); return true; }
  function dig(w) { if (!canDig(w)) return false; try { releaseHeldInput(); } catch (_) {} B.act = { k: 'dig', w, t: 0, dur: 7.5, eye: P.eye, yaw: Math.atan2(-(w.x - P.x), -(w.z - P.z)), hit: 0 }; return true; }
  const ss = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  const kneel = a => a.k === 'pick' ? (a.t < .5 ? ss(a.t / .45) : ss((a.dur - a.t) / .5)) : a.k === 'bow' ? Math.min(ss(a.t / .9), ss((a.dur - a.t) / .9)) : Math.min(ss(a.t / .5), ss((a.dur - a.t) / .55));
  function act(dt) {
    const a = B.act, was = a.t; a.t += dt; P.vx = P.vz = 0; P.sprint = false; const k = kneel(a); P.eye = a.eye - (a.k === 'pick' ? .74 : a.k === 'bow' ? .7 : .78) * k * a.eye / 1.62;
    if (a.yaw !== undefined && a.k !== 'bow') { let d = a.yaw - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += d * Math.min(1, dt * 7); } if (a.k !== 'pick') P.pitch += (-.62 * k - P.pitch) * Math.min(1, dt * 4);
    if (a.k === 'pick') { if (!a.hit && a.t > .5) { a.hit = true; taken(a); snd('hitStone', .16); } }
    else if (a.k === 'set') { const w = a.w, i = Math.floor((a.t - .5) / a.one); if (i > a.hit && a.t > .5 + (a.hit + 1) * a.one + a.one * .62 && a.hit < a.n - 1) { a.hit++; w.set.push(B.arms.pop()); B.st.set++; snd('hitStone', .3 + h1(w.set.length, 3) * .16); try { buzz(8); } catch (_) {} dust(w, w.set.length - 1); if (a.hit < a.n - 1) face(w, w.set.length); } }
    else if (a.k === 'dig') { const n = Math.floor(a.t / 1.05); if (n > a.hit) { a.hit = n; snd('stepGravel', .5); snd('stepSand', .4); } }
    if (a.t >= a.dur) { P.eye = a.eye; B.act = null; const w = a.w; if (a.k === 'dig') { w.dug = 1; say16(N(w) + ' stones, to hold the earth.', 4200); } else if (a.k === 'set') { if (full(w)) finishStones(w); else helped(w); } else if (a.k === 'bow' && a.fn) a.fn(); }
  }
  function dust(w, i) { try { const V = VX89.dust; if (!V || V.length > 90) return; for (let k = 0; k < 4; k++) V.push({ x: w.A[i * 5 + 1] + (Math.random() - .5) * .3, y: w.A[i * 5 + 2] - .06, z: w.A[i * 5 + 3] + (Math.random() - .5) * .3, a: 0, life: .6, s: .07, vx: (Math.random() - .5) * .4, vz: (Math.random() - .5) * .4 }); } catch (_) {} }

  /* ---------- somebody comes: they knew the dead, or they are Keilan and this is Himal ---------- */
  const awake = e => e.type === 'villager' && e.v && !e.dead && e.hp > 0 && !e.hidden && !e.v.captive && !e.v.sleeping && !e.ko72 && !e.flee && !e.brawl && (e.v.age ?? 30) >= 15 && e.v.cur !== 'shore18';
  const kinOf = (e, g) => { try { return e.v.lossName63 === g.n || e.v.partner66 && e.v.partner66 === g.uid || householdOf(e).some(o => o.v.name === g.n) || (e.v.kin69 || []).includes?.(g.uid) || e.v.name.split(' ').slice(-1)[0] === g.n.split(' ').slice(-1)[0]; } catch (_) { return false; } };
  function callHelp(w) {
    if (B.help || w.wild || tod > .56 && tod < .98 || !H.path.length) return; const g = who(w), nat = w.kind === 'mound'; let best = null, bs = 0;
    for (const e of ents) { if (!awake(e) || e === tgtEnt) continue; const s = (kinOf(e, g) ? 6 : 0) + (nat && e.v.native63 ? 2 : 0) + (!nat && !e.v.native63 && friendOf(e) > 14 ? 1 : 0) + h1(e.v.dna.uid % 997, dayCount); if (s > 1 && s > bs) { bs = s; best = e; } } if (!best) return;
    /* they come up the path. Whoever is far off and out of sight sets out from a bend of it, not from the village */
    const n = H.path.length, i = H.path[Math.max(0, n - 26)], x = i % SX + .5, z = Math.floor(i / SX) + .5; if (Math.hypot(best.x - P.x, best.z - P.z) > 34 && Math.hypot(x - P.x, z - P.z) > 9) { best.x = x; best.z = z; best.y = groundY(Math.floor(x), Math.floor(z)) + 1; best.vx = best.vy = best.vz = 0; }
    B.help = { e: best, w, leg: 'in', step: Math.max(0, n - 24), n: 2, t: 0, stuck: 0, kin: kinOf(best, g), spoke: 0, cur: best.v.cur, lx: best.x, lz: best.z, k: h1(best.v.dna.uid % 991, 2) < .3 ? 2 : 0 }; B.st.help++;
  }
  /* the ways in: along the path's last cells, through the gap, to a place at the grave that is not where you kneel */
  const gateIn = [0, 0], stand = [0, 0], goal = [0, 0];
  function posts(w) { const u = HH.himal16.pos(-4.35 * .74, -5.35 * .74); gateIn[0] = u[0]; gateIn[1] = u[1]; const c = Math.cos(w.yaw), n = Math.sin(w.yaw); let s = 1; const a = [w.x + .25 * c + 1.15 * n, w.z - .25 * n + 1.15 * c], b = [w.x + .25 * c - 1.15 * n, w.z - .25 * n - 1.15 * c]; if (Math.hypot(a[0] - P.x, a[1] - P.z) < Math.hypot(b[0] - P.x, b[1] - P.z)) s = -1; stand[0] = s > 0 ? a[0] : b[0]; stand[1] = s > 0 ? a[1] : b[1]; }
  function walkHelp(e, dt) {
    const q = B.help, w = q.w; q.t += dt; if (w.done && !B.words || !props.includes(bodyOf(w)) && !w.done || q.t > 420) { B.help = null; return false; } if (B.dip) { e.dirx = e.dirz = e.wantSp = 0; return true; }
    const go = (x, z, r) => { goal[0] = x; goal[1] = z; const d = Math.hypot(x - e.x, z - e.z); if (d < r) return true; steer(e, x, z, q.n ? 1.15 : 1.4, dt); q.stuck += dt; if (q.stuck > 1.6) { if (Math.hypot(e.x - q.lx, e.z - q.lz) < .35) { const m = Math.min(1.1, d) / d; const X = e.x + (x - e.x) * m, Z = e.z + (z - e.z) * m; if (Math.hypot(e.x - P.x, e.z - P.z) > 3) { e.x = X; e.z = Z; e.y = groundY(Math.floor(X), Math.floor(Z)) + 1.02; } } q.stuck = 0; q.lx = e.x; q.lz = e.z; } return false; };
    e.v.act = 'Helping to bury ' + w.n; const last = H.path.length - 1;
    if (q.leg === 'in') { const i = H.path[Math.min(last, q.step)]; if (q.step > last) { posts(w); if (w.kind === 'heap' || go(gateIn[0], gateIn[1], 1.1)) { q.leg = 'to'; } } else if (go(i % SX + .5, Math.floor(i / SX) + .5, 1.2)) q.step += 2; }
    else if (q.leg === 'to') { posts(w); if (go(stand[0], stand[1], .55)) { q.leg = 'set'; q.p = 0; e.dirx = e.dirz = e.wantSp = 0; if (!q.spoke) { q.spoke = 1; speak(e, w, 'come'); } } }
    else if (q.leg === 'set') { e.dirx = e.dirz = e.wantSp = 0; faceTo(e, w.x - e.x, w.z - e.z, dt || .03, 6); if (q.n && w.dug && !full(w)) { q.p += dt; if (q.p > 1.7) { q.p = 0; q.n--; w.set.push(q.k); q.k = q.k ? 0 : q.k; snd('hitStone', .2); if (full(w)) finishStones(w); } } else if (!q.n && !full(w)) { q.p += dt; if (q.p > .8) { q.leg = 'out'; } } else q.p = 0; }
    else if (q.leg === 'out') { posts(w); if (w.kind === 'heap' ? true : go(gateIn[0], gateIn[1], 1.1)) { q.leg = 'far'; q.step = last - 1; } }
    else if (q.leg === 'far') { const i = H.path[Math.max(0, q.step)]; if (go(i % SX + .5, Math.floor(i / SX) + .5, 1.2)) { q.step -= 2; if (q.step < last - 8) { q.n = 2; q.leg = 'in'; q.step = last - 7; snd('hitStone', .1); } } }
    return true;
  }
  { const was = villagerAI; villagerAI = function (e, dt) { if (B.on) { try { const q = B.help; if (q && q.e === e && !e.dead && !e.brawl && walkHelp(e, dt)) return; const S = B.words; if (S) for (const o of S.who) if (o === e) { e.dirx = e.dirz = e.wantSp = 0; faceTo(e, S.w.x - e.x, S.w.z - e.z, dt || .03, 6); e.v.act = 'Standing with ' + S.w.n; return; } if (stopped.size && stopped.has(e)) { if (performance.now() < stopped.get(e)) { e.dirx = e.dirz = e.wantSp = 0; faceTo(e, P.x - e.x, P.z - e.z, dt || .03, 6); return; } stopped.delete(e); } } catch (x) { bad(x); B.help = null; } } return was.apply(this, arguments); }; }
  const SAY = {
    come: { kin: ['I was told you had them up here. I brought stones.', 'Let me. I should have been here before you.'], native: ['You carried them up alone? Then you won’t build it alone.', 'Feet to the sea. Good. Somebody told you.'], settler: ['I’ll help you with that. Nobody should do this by themselves.', 'I knew them a little. Give me room there.'] },
    sick: ['Wait. They had the sickness in them. Sit with them tonight before you cover them. If they lie still until morning, they’re safe.', 'Don’t close it yet. They died with it in them. Stones won’t hold that.'],
    pass: { kin: ['No. Put them down. Let me see their face.', 'Is that {n}? … Where did you find them?'], native: ['To Himal? Good. Go round, not through.', 'Walk slowly with them. They’re not in a hurry any more.'], settler: ['God rest them. Who is it?', 'Lord have mercy.'] },
    name: { kin: ['That’s who they were. Yes.', 'You remembered that. I’ll remember you did.'], native: ['Good. The name, out loud, and a stone. That’s all it ever was.', 'They heard you, or they didn’t. We did.'], settler: ['Amen.', 'That was well said.'] },
    pray: { kin: ['They weren’t yours to give to your God. … But you carried them.', 'Not those words. Not for them.'], native: ['Those are words for your own dead. You built it well, though.', 'We’ll say the name after you’ve gone.'], settler: ['Amen.', 'Dona eis requiem. Amen.'] },
    quiet: { kin: ['There isn’t anything to say. Thank you for not trying.', 'Stay a bit longer. I’m not ready to go down.'], native: ['Quiet is all right. The sea does the talking up here.', 'Good. Some people talk so they don’t have to stand here.'], settler: ['… Come on. It’ll be dark.', 'I didn’t know what to say either.'] },
    did: { kin: ['Get away from them. Get away from here.', 'You carried them up here with those hands.'], native: ['You said it where they can hear it. That isn’t the same as being forgiven.', 'Then you’ll come up here every day. Every day, and lay a stone.'], settler: ['What did you say?', 'God help you. I have to tell someone.'] }
  };
  const side = (e, g) => kinOf(e, g) ? 'kin' : e.v.native63 ? 'native' : 'settler';
  function speak(e, w, k, extra) { const g = who(w); try { const L = k === 'come' && w.sick && rises(w) && e.v.native63 ? SAY.sick : SAY[k][side(e, g)], s = L[(e.v.dna.uid + dayCount) % L.length].replace('{n}', w.n.split(' ')[0]); npcSay(e, s, extra || 4600); return s; } catch (x) { bad(x); return ''; } }
  const helped = w => { const n = N(w) - w.set.length; if (n > 0 && !B.arms.length && w.told !== n) { w.told = n; say16(n === 1 ? 'One more stone.' : n + ' more stones.', 2600); } };
  /* people you pass while you carry somebody */
  const stopped = new Map(), seen = new Set(); let passT = 0;
  function passing(dt) {
    passT -= dt; if (passT > 0) return; passT = .4; const d = carried(); if (!d) return; let best = null, bd = 8.5;
    for (const e of ents) { if (!awake(e) || seen.has(e)) continue; const q = Math.hypot(e.x - P.x, e.z - P.z); if (q < bd) { bd = q; best = e; } } if (!best || seen.d === dayCount + d.victim && seen.size > 5) return; if (seen.d !== dayCount + d.victim) { seen.clear(); seen.d = dayCount + d.victim; }
    seen.add(best); stopped.set(best, performance.now() + 4200); const g = { n: d.victim, uid: (CEM63.pending[d.victim] || {}).uid }; try { const L = SAY.pass[side(best, g)]; npcSay(best, L[(best.v.dna.uid + seen.size) % 2].replace('{n}', d.victim.split(' ')[0]), 3800); remember68(best, 'carried16', 'Saw you carrying ' + d.victim + '.'); } catch (_) {}
  }

  /* ---------- the last stone, and the words ---------- */
  function finishStones(w) { if (B.words || w.over) return; w.over = 1; if (B.help) B.help.leg = 'set'; }
  let dipEl = null;
  function dip(k) { if (!dipEl) { dipEl = document.createElement('div'); dipEl.id = 'bury16dip'; dipEl.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:7;transition:opacity .9s ease'; document.body.append(dipEl); } dipEl.style.opacity = k; }
  const canSpeak = w => w && full(w) && !w.done && !B.act && !B.dip && !B.words;
  /* an hour on: the small stones are filled in, the light has moved, and whoever was coming has come */
  function ceremony(w) {
    if (!canSpeak(w)) return false; try { releaseHeldInput(); } catch (_) {} B.dip = 1; dip(1); w.sickNow = rises(w);
    setTimeout(() => { try { P.vx = P.vz = 0; bury(w); const c = Math.cos(w.yaw), n = Math.sin(w.yaw), g = who(w), S = []; if (tod < .9) tod += .035;
      P.x = w.x + 2.05 * c + .35 * n; P.z = w.z - 2.05 * n + .35 * c; const y0 = groundY(Math.floor(P.x), Math.floor(P.z)) + 1; P.y = y0 + .02; P.yaw = Math.atan2(-(w.x - P.x), -(w.z - P.z)); P.pitch = -.36;
      if (tod < .62 || tod > .97) { const L = []; for (const e of ents) if (awake(e) && (e !== tgtEnt || e === (B.help && B.help.e))) { const s = (B.help && B.help.e === e ? 9 : 0) + (kinOf(e, g) ? 6 : 0) + (w.kind === 'mound' && e.v.native63 ? 2 : 0) + (w.kind === 'heap' && !e.v.native63 ? 1.4 : 0) + h1(e.v.dna.uid % 997, 5); if (s > 1.9) L.push([s, e]); } L.sort((a, b) => b[0] - a[0]);
        for (let i = 0; i < Math.min(3, L.length); i++) { const e = L[i][1], q = [[-.5, 1.35], [-.35, -1.4], [.75, 1.5]][i], X = w.x + q[0] * c + q[1] * n, Z = w.z - q[0] * n + q[1] * c; e.x = X; e.z = Z; e.y = groundY(Math.floor(X), Math.floor(Z)) + 1.02; e.vx = e.vy = e.vz = 0; e.dirx = e.dirz = e.wantSp = 0; e.yaw = Math.atan2(-(w.x - X), -(w.z - Z)); S.push(e); } }
      B.help = null; B.words = { w, who: S, t: 0 }; } catch (x) { bad(x); } }, 1050);
    setTimeout(() => { dip(0); }, 1900); setTimeout(() => { B.dip = 0; try { words(w); } catch (x) { bad(x); B.words = null; } }, 3000); return true;
  }
  /* one true thing, out of what the island really knows about them */
  const DID = { hunter: 'hunted so the rest could eat', fisher: 'went out on the water when nobody else would', farmer: 'fed people out of poor ground', farm: 'fed people out of poor ground', healer: 'sat up with the sick', guard: 'stood watch so others slept', wood: 'carried half this village on their back, a log at a time', stone: 'set stones all their life', smith: 'kept the fire in', merchant: 'gave fair weight, mostly', miller: 'ground the grain for every house here', weaver: 'made the nets', carver: 'cut the marks other people read', herder: 'knew every goat by its voice', teacher: 'taught the small ones' };
  function truth(w, g) {
    const f = w.n.split(' ')[0]; try { if (FAM.partner === w.n) return 'I came home to you'; } catch (_) {} if (g.age !== undefined && g.age < 16) return 'You were ' + g.age + '. That’s not long enough';
    const rel = (() => { try { return law.rel[w.n] || 0; } catch (_) { return 0; } })(); if (rel >= 40) return 'You were my friend, and I had few'; if (rel >= 14) return 'You were good to me when you didn’t need to be'; if (rel <= -20) return 'You didn’t like me. I carried you anyway';
    if (DID[g.job]) return f + ' ' + DID[g.job]; if (g.age > 60) return g.age + ' years on this island, and it knew you'; return 'You lived here. We saw you';
  }
  function words(w) {
    const g = who(w), nat = w.kind === 'mound', known = !/unknown/i.test(w.n);
    const C = [{ id: 'name', text: known ? '“' + w.n + '. ' + truth(w, g) + '.”' : '“I don’t know your name. Somebody does.”', run: () => after(w, 'name') }];
    if (w.by) C.push({ id: 'did', text: '“I did this to you.”', run: () => after(w, 'did') });
    C.push({ id: 'pray', text: nat ? '“Requiem aeternam dona eis, Domine.” (a prayer from Castile)' : '“Requiem aeternam dona eis, Domine.”', run: () => after(w, 'pray') }, { id: 'quiet', text: 'Say nothing. Stand with them', run: () => after(w, 'quiet') });
    if (playStoryScene69({ id: 'bury16', actor: null, title: '', line: '', mission: true, choices: C }) === false) after(w, 'quiet');
  }
  /* nothing is told at the grave: the stones are there, and so is whoever came (Jessie, 26 Dec 2026: "the caption should only be what they're saying"). What you say, on one knee with a hand on the stones; then what the others make of it */
  function after(w, k) {
    if ($('#scene69')) closePanel();   /* the choice is made: time goes on, and he kneels */
    const S = B.words || { who: [], w }, g = CEM63.people.find(q => q.n === w.n) || {}; g.rite16 = k; if (k !== 'quiet') say16('“' + (k === 'name' ? (/unknown/i.test(w.n) ? 'I don’t know your name. Somebody does.' : w.n + '. ' + truth(w, g) + '.') : k === 'did' ? 'I did this to you.' : 'Requiem aeternam dona eis, Domine.') + '”', 5200);
    B.act = { k: 'bow', t: 0, dur: k === 'quiet' ? 5.5 : 4.2, eye: P.eye, w, fn: () => { let s = ''; const nat = w.kind === 'mound';
      for (let i = 0; i < S.who.length; i++) { const e = S.who[i], sd = side(e, g), good = { name: sd === 'kin' ? 8 : 4, quiet: sd === 'kin' ? 6 : 3, pray: nat && e.v.native63 ? 1 : 4, did: sd === 'kin' ? -30 : -8 }[k]; if (!i) s = speak(e, w, k, 5200); try { addFriend(e, good); remember68(e, 'buried16', k === 'did' ? 'You buried ' + w.n + ' and said over the stones that you did it.' : 'You carried ' + w.n + ' to Himal, built the ' + (nat ? 'mound' : 'grave') + ' yourself, and ' + ({ name: 'said the name.', pray: 'said a prayer of your own people.', quiet: 'stood there without a word.' })[k]); } catch (_) {} }
      try { deed72('buried16', k === 'did' ? -4 : nat && k === 'pray' ? 2 : 5, k === 'did' ? 'You said over ' + w.n + '’s grave that you killed them.' : 'You buried ' + w.n + (w.wild ? ' on the shore with your own hands.' : ' at Himal with your own hands.')); } catch (_) {} try { event71('buried16', { person: g.uid || 0, name: w.n, rite: k, there: S.who.map(e => uid68(e)) }); } catch (_) {} try { socLog72('burial', 'You buried ' + w.n + ' at Himal.'); } catch (_) {}
      B.last = { n: w.n, k, there: S.who.length, s }; setTimeout(() => { if (B.words === S) B.words = null; }, 6500); } };
  }
  /* the grave is closed: the register, the parish list and the old ways of asking all know it now */
  function bury(w, by) {
    const p = bodyOf(w), g0 = who(w), top = w.set[w.set.length - 1] || 0; if (p) { try { burialMemory63(p); } catch (_) {} removeProp(p, false); } else remember63(Object.assign({}, g0, { n: w.n, buried: true }));
    const g = CEM63.people.find(q => q.n === w.n); if (g) Object.assign(g, { buried: true, at16: [+w.x.toFixed(2), +w.z.toFixed(2)], yaw16: +w.yaw.toFixed(3), by16: by || 'you', top16: top, d: g.d || dayCount, native: g.native ?? w.kind === 'mound', way16: w.kind === 'mound' ? 'mound' : 'church', place: w.wild ? 'The first strand' : 'Himal, above the sea', home: (by ? 'The Keilan finished the grave that ' + FAM.me + ' left' : 'Carried to Himal by ' + FAM.me + ', and laid under ' + (w.kind === 'mound' ? 'stones' : 'the earth')) + '.' });
    delete CEM63.pending[w.n]; if (!(town.burials || []).includes(w.n)) (town.burials = town.burials || []).push(w.n); w.done = true; const i = B.w.indexOf(w); if (i >= 0) B.w.splice(i, 1); B.st.done++; CEM63.dirty = true; syncCemetery63();
  }
  /* ---------- a grave you walk away from, and one that does not hold ---------- */
  let dayT = 0;
  function pass(dt) {
    dayT += dt; if (dayT < 1) return; dayT = 0;
    for (let i = B.w.length - 1; i >= 0; i--) { const w = B.w[i], p = bodyOf(w);
      if (!p) { if (!w.done && !w.lost) { w.lost = 1; B.w.splice(i, 1); if (BODY63.carry && BODY63.carry.victim === w.n) { for (let k = 0; k < w.set.length; k++) { const a = w.A; B.drop(a[k * 5 + 1], surf(a[k * 5 + 1], a[k * 5 + 3]) + .06, a[k * 5 + 3], w.set[k]); } } else broke(w); } continue; }
      if (w.set.length >= N(w) * .66 && w.dug) p.eaten72 = w.ate; else w.ate = p.eaten72 || 0;   /* covered: nothing gets at them */
      if (dayCount > w.day && !at(w, 40) && !w.wild) { const L = ents.filter(e => awake(e) && e.v.native63 && !e.v.captive); if (w.kind === 'mound' && L.length) { const left = N(w) - w.set.length; bury(w, 'keilan'); try { crier('The Keilan finished the grave you began for ' + w.n + '.'); for (const e of L.slice(0, 4)) { addFriend(e, left > 9 ? -3 : -1); remember68(e, 'left16', 'You laid ' + w.n + ' at Himal and left them half covered.'); } } catch (_) {} } else w.day = dayCount; } }
  }
  /* someone who died with the sickness gets up, stones or no stones: what they leave is an open ring */
  function broke(w) { if (B.broken.length > 5) B.broken.shift(); B.broken.push({ x: w.x, z: w.z, yaw: w.yaw, bits: null, n: w.n }); if (at(w, 40)) { snd('hitStone', .7); setTimeout(() => { try { snd('hitStone', .45); } catch (_) {} }, 420); setTimeout(() => { try { snd('hitStone', .6); } catch (_) {} }, 700); } }
  { const was = riseRecord72; riseRecord72 = function (q) { try { const n = q && q.identity && q.identity.name, g = n && CEM63.people.find(g => g.n === n && g.at16 && g.buried); if (g) { broke({ n, x: g.at16[0], z: g.at16[1], yaw: g.yaw16 || 0 }); g.at16 = null; g.buried = false; CEM63.dirty = true; } } catch (e) { bad(e); } return was.apply(this, arguments); }; }

  /* ---------- what is offered, and the button ---------- */
  function first() {
    const d = carried(); if (d) return spot(d) ? { n: 'Lay ' + d.victim.split(' ')[0] + ' down here', ic: '', fn: layDown } : null; if (B.act || B.dip || B.words || BODY63.phase || !mine()) return null;
    const w = here(2.6); if (w) { if (canSpeak(w)) return { n: 'Say the words for ' + w.n.split(' ')[0], ic: '', fn: () => ceremony(w) }; if (canDig(w)) return { n: 'Dig a grave for ' + w.n.split(' ')[0], ic: '', fn: () => dig(w) }; if (canSet(w)) return { n: (B.arms.length > 1 ? 'Set the stones' : 'Set the stone'), ic: '', fn: () => setStones(w) }; }
    if (canPick() && look(1.5)) return { n: 'Pick up the stone', ic: '', fn: pick }; return null;
  }
  HH.on('actionsFor:filter', function (a) {
    try { if (!Array.isArray(a) || !B.on || bmOn || IN.on) return a; const d = carried();
      if (d && mine() && far() < 14) for (let i = a.length - 1; i >= 0; i--) if (a[i] && /^(Dig an unmarked grave|Lay .* to rest)/.test(a[i].n)) a.splice(i, 1);
      const w = here(3.4); if (w && !d) { for (let i = a.length - 1; i >= 0; i--) if (a[i] && /^(Look at the body|Tell the gravedigger about|Pay for a grave|Pick up |Search the body|Report)/.test(a[i].n)) a.splice(i, 1); if (!B.arms.length && !w.set.length && !B.act) a.push({ n: 'Lift ' + w.n.split(' ')[0] + ' again', ic: '', fn: () => { const p = bodyOf(w); if (!p) return; p.bury16 = p.own16 = 0; p.claim16 = 'none'; w.lost = 1; B.w.splice(B.w.indexOf(w), 1); B.help = null; beginBodyLift63(p); } }); }
      if (B.arms.length && !B.act) a.push({ n: 'Put the stones down', ic: '', fn: putDown }); const f = first(); if (f) { a.unshift(f); if (d || w || !a.name) a.name = d ? d.victim : w ? w.n : a.name || 'Stone'; } } catch (e) { bad(e); } return a;
  }, { id: 'bury16/actions', owner: 'claudeA', order: 99480 });
  /* true: the button was for the grave, the stones or whoever is in your arms. A bird or a goat in the way does not turn Y into something else */
  const mineY = () => { if (!B.on || !running || inMenu) return false; if (B.act || B.dip) return true; try { const d = carried(); if (d ? spot(d) && !st116WaterAhead() : 1) { const f = first(); if (f && (!(tgtEnt && tgtEnt.type === 'villager' && !tgtEnt.dead) || d || here(1.9))) { f.fn(); return true; }
    if (!f && !d && B.arms.length >= ARMS && mine() && open() && far() < 90 && look(1.5)) { say16('Your arms are full.', 1800); return true; } } } catch (e) { bad(e); } return false; };
  { const was = doUse; doUse = function () { if (mineY()) return; return was.apply(this, arguments); }; }
  /* on the pad Y runs the prompt that is on the screen at that moment (007 interact111). A prompt that had not caught up with the stone at his feet opened the list of everything instead (tests/bury.cjs carry, the second stone, 26 Dec) */
  if (typeof interact111 === 'function') { const was = interact111; interact111 = function (L, focusV) { if (!(focusV && L && L.v) && mineY()) return; return was.apply(this, arguments); }; }
  /* the pad's Y goes straight here while somebody is in your arms (011), and so does the button on the phone */
  { const was = bodyUse63; bodyUse63 = function () { if (B.on && running) { if (B.act || B.dip) return true; try { const d = carried(); if (d && spot(d) && !st116WaterAhead()) return layDown(); } catch (e) { bad(e); } } return was.apply(this, arguments); }; }
  /* the old single press at Himal is gone; a churchyard that settlers built keeps it */
  { const was = nearBurial63; nearBurial63 = function () { const p = was.apply(this, arguments); return p && B.on && p === H.own && mine() && BODY63.carry && !BODY63.carry.living63 ? null : p; }; }
  { const was = st116Diggable; st116Diggable = function () { return mine() && far() < 14 ? false : was.apply(this, arguments); }; }
  { const was = st116Label; st116Label = function () { const d = carried(); return d && mine() && spot(d) ? 'Lay them down here' : was.apply(this, arguments); }; }
  { const was = nearBody; nearBody = function () { const p = was.apply(this, arguments); return p && p.bury16 ? null : p; }; }
  { const was = collectNearbyStone; collectNearbyStone = function () { if (mine() && open() && !carried() && far() < 90) { if (B.arms.length >= ARMS && look(1.05)) { say16('Your arms are full.', 1800); return true; } if (canPick()) return pick(); } return was.apply(this, arguments); }; }
  { const was = cbStart; cbStart = function () { if (B.act || B.dip) return false; if (B.arms.length) putDown(); return was.apply(this, arguments); }; }
  { const was = doMining; doMining = function () { if (B.act || B.dip || B.arms.length) return; return was.apply(this, arguments); }; }
  { const was = g119Walk; g119Walk = function () { const f = was.apply(this, arguments); return B.arms.length ? f * (1 - .11 * B.arms.length) : f; }; }
  /* "nobody came for them" is not true of someone being buried in front of you */
  { const was = npcSay; npcSay = function (e, t) { if (B.w.length && typeof t === 'string' && /nobody came for them|we looked everywhere for you|Who was that\? I can|nothing left to know them by|Cover your mouth/.test(t) && here(9)) arguments[1] = 'So this is where you’ve brought them.'; return was.apply(this, arguments); }; }

  /* ---------- drawing ---------- */
  const hand = [0, 0, 0], LQ = { fight: { st: 'die', k: 1 }, corpse63: true, noGround118: true, laid16: 1 }, SHUT = { dead: 1, lid: 1, jaw: .04, lx: 0, ly: 0 }; Object.defineProperty(LQ, 'face', { get: () => SHUT, set() {} });   /* their eyes have been closed (the body code would leave them a little open) */
  /* where stones sit in somebody's arms */
  function inArms(x, y, z, yaw, h, n, kinds, one, s, b) { const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw); for (let i = 0; i < n; i++) { const u = i === 2 ? 0 : (i ? .115 : -.115) * (n > 1 ? 1 : 0), k = kinds ? kinds[i] : one; ibAdd(NAME[1][k][i % 3], x + fx * .36 + rx * u, y + h + (i === 2 ? .15 : 0), z + fz * .36 + rz * u, yaw + i * 1.3, .78, .84, .78, 1, 1, 1, 1, 0, s, b); } }
  function draw() {
    const S = B.st; S.drawn = 0; if (!B.w.length && !B.drops.length && !B.arms.length && !B.broken.length && !B.help) return; const o = H.own, sun = o && o._sun16 !== undefined ? o._sun16 : 1, bl = o && o._bl16 || 0, R = HH.rooted16 && HH.rooted16.state; if (R) R.hold++;
    try { const a = B.act;
      for (const w of B.w) { if ((w.x - camEx) ** 2 + (w.z - camEz) ** 2 > 8100 || !frusSphere(w.x, w.y + .3, w.z, 1.6)) continue; const A = w.A ??= plan(w);
        if (w.kind === 'heap') { const k = w.dug ? 1 : a && a.k === 'dig' && a.w === w ? ss((a.t - 1) / 6) : 0; if (k > .02) { w.m ??= { x: w.x, z: w.z, yaw16: w.yaw, slot16: 12 + (Math.floor(Math.abs(w.x * 3 + w.z)) % 6) }; ibAdd(HH.himal16.earth(w.m), w.x, surf(w.x, w.z) - .34 * (1 - k), w.z, 0, 1, 1, 1, 1, 1, 1, 1, 0, sun, bl); } }
        for (let i = 0; i < w.set.length && i < A.length / 5; i++) { const j = i * 5; ibAdd(NAME[A[j]][w.set[i]][i % 3], A[j + 1], A[j + 2], A[j + 3], A[j + 4], 1, 1, 1, 1, 1, 1, 1, 0, sun, bl); S.drawn++; } }
      for (let i = 0; i < B.drops.length; i += 4) if ((B.drops[i] - camEx) ** 2 + (B.drops[i + 2] - camEz) ** 2 < 2500) ibAdd(NAME[1][B.drops[i + 3]][B.vary[i / 4] || 0], B.drops[i], B.drops[i + 1], B.drops[i + 2], B.turn[i / 4] || 0, .85, .85, .85, 1, 1, 1, 1, 0, sun, bl);
      for (const q of B.broken) if ((q.x - camEx) ** 2 + (q.z - camEz) ** 2 < 8100) HH.himal16.bitsDraw(q.bits ??= HH.himal16.pieces(q.x, q.z, q.yaw, 'ring'), sun, bl);
      const third = thirdPerson63(), stone = (v, kind, i, turn, s) => ibAdd(NAME[1][kind][i % 3], v[0], v[1], v[2], turn, s, s * 1.06, s, 1, 1, 1, 1, 0, sun, bl);
      /* the one going to the grave: lifted, carried over and let down, not dropped */
      if (a && a.k === 'set') { const i = a.hit + 1, w = a.w, t = a.t - .5 - i * a.one, left = B.arms.length; if (i < a.n && t > 0 && w.set.length < N(w)) { const j = w.set.length * 5, A = w.A, k = ss(t / (a.one * .62)), kind = B.arms[left - 1]; if (k < 1 && kind !== undefined) { if (third) { armPos(hand); hand[0] = lerp(hand[0], A[j + 1], k); hand[1] = lerp(hand[1], A[j + 2], k * k) + Math.sin(k * 3.1416) * .12; hand[2] = lerp(hand[2], A[j + 3], k); } else onWay(hand, a, a.n - 1 - i, k); ibAdd(NAME[A[j]][kind][w.set.length % 3], hand[0], hand[1], hand[2], lerp(A[j + 4] - .9, A[j + 4], k), 1, 1, 1, 1, 1, 1, 1, 0, sun, bl); } }
        if (!third) { const up = i < a.n && t > 0 ? 1 : 0, dn = ss(a.t / .46); for (let q = 0; q < left - up; q++) { slot(S1, q, left); pile(S2, q); blend(hand, S1, S2, a.t < .5 ? dn : 1); stone(hand, B.arms[q], q, P.yaw + q * 1.3, .8); } } }
      else if (B.arms.length) { const n = B.arms.length; if (third) inArms(P.x, P.y, P.z, P.yaw, (P.eye || 1.62) * .62, n, B.arms, 0, sun, bl); else { const bob = Math.sin(performance.now() / 260) * .008 * Math.min(1, Math.hypot(P.vx, P.vz)); for (let i = 0; i < n; i++) { slot(hand, i, n); hand[1] += bob; if (a && a.k === 'pick' && a.hit && i === n - 1) { S2[0] = a.x; S2[1] = a.y; S2[2] = a.z; S1.set(hand); blend(hand, S2, S1, ss((a.t - .52) / .42)); } stone(hand, B.arms[i], i, P.yaw + i * 1.3, .8); } } }
      const q = B.help; if (q && q.n && q.e && (q.e.x - camEx) ** 2 + (q.e.z - camEz) ** 2 < 2500) inArms(q.e.x, q.e.y, q.e.z, q.e.yaw, q.leg === 'set' ? .7 : 1.02, q.n, null, q.k, sun, bl);
    } finally { if (R) R.hold--; }
  }
  const armPos = v => { v[0] = P.x - Math.sin(P.yaw) * .4; v[1] = P.y + P.eye - .46; v[2] = P.z - Math.cos(P.yaw) * .4; };
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments); if (B.on && !IN.on) try { draw(); } catch (e) { bad(e); } return r; }; }
  /* the dead lie where you laid them, at the turn you laid them, eyes closed. Out of sight once the stones are over them */
  HH.on('drawProps:filter', function (r) {
    if (!B.w.length || !HU.frame || S.people === false || IN.on) return r;
    for (const w of B.w) { const p = bodyOf(w); if (!p || full(w) && w.kind === 'mound' || w.kind === 'heap' && w.dug || (w.x - camEx) ** 2 + (w.z - camEz) ** 2 > 3600) continue; const d = corpseDNA63(p), age = p.bodyAge63 || 30, res = HU.res, k = huPick(d, age, 'everyday', null, 2); if (!k) continue; const c = Math.cos(w.yaw), n = Math.sin(w.yaw), L = B.lie ?? 0, sink = w.kind === 'heap' && B.act && B.act.k === 'dig' && B.act.w === w ? ss((B.act.t - 1) / 5) * .3 : 0;
      try { HU.res = k; drawHumanMesh(d, age, 'everyday', null, w.x + c * L, w.y + .01 - sink, w.z - n * L, bodyYaw(w), 0, 0, performance.now() / 1000, LQ, rideL(1)); } catch (e) { bad(e); } finally { HU.res = res; restoreProgE(); } }
    return r;
  }, { id: 'bury16/body', owner: 'claudeA', order: 99480 });
  if (typeof l116Casters === 'function') { const was = l116Casters; l116Casters = function (cx, cz) { const r = was.apply(this, arguments); try { for (const w of B.w) if (Math.hypot(w.x - cx, w.z - cz) < 40 && w.A) for (let i = 0; i < w.set.length; i++) { const j = i * 5, A = w.A; if (j < A.length) l116Add(NAME[A[j]][w.set[i]][i % 3], A[j + 1], A[j + 2], A[j + 3], A[j + 4], 1, 1, 1); } } catch (e) { bad(e); } return r; }; }
  /* ---------- ANIM: arms round the stones; down on a knee; the reach; the dig ---------- */
  /* laid straight: arms along the body, head level */
  function straight(A) { if (typeof A.la !== 'number') return; A.la = A.ra = .1; A.lf = A.rf = .16; A.lz = -.03; A.rz = .03; if (A.legs) { A.legs[0] = A.legs[2] = 0; A.legs[1] = A.legs[3] = -.05; } if (A.H1) A.H1[2] = 0; }
  HH.on('poseBones:pose', (A, D, dn, o) => {
    if (o && o.laid16) { straight(A); return; }
    if (!dn) return; const q = B.help, a = B.act, me = dn.uid === uid(); const mix = (x, y, k) => (x || 0) + (y - (x || 0)) * k;
    if (q && q.e && q.e.v && q.e.v.dna && q.e.v.dna.uid === dn.uid) { if (typeof A.la !== 'number') return; if (q.n) { A.la = A.ra = .72; A.lf = A.rf = 1.25; A.lz = -.1; A.rz = .1; } if (q.leg === 'set' && q.n && q.p > .1) { const k = Math.sin(Math.min(1, q.p / 1.7) * 3.1416); down(A, D, k, .5); } return; }
    if (!me || typeof A.la !== 'number') return; if (B.arms.length && !(a && a.k === 'set')) { A.la = A.ra = .72; A.lf = A.rf = 1.25; A.lz = -.1; A.rz = .1; A.T1[0] = mix(A.T1[0], .07, 1); }
    if (a) { const k = kneel(a); if (a.k === 'dig') { down(A, D, k, 0); const c = (a.t * .95) % 1, s = Math.sin(c * 6.2832); A.la = mix(A.la, .95 + .35 * s, k); A.ra = mix(A.ra, .95 - .35 * s, k); A.lf = mix(A.lf, .7, k); A.rf = mix(A.rf, .7, k); A.T1[1] = mix(A.T1[1], .16 * s, k); } else { const t = a.k === 'set' ? ss(1 - Math.abs(((a.t - .5) / a.one % 1) - .5) * 2) : 1; down(A, D, k, a.k === 'bow' ? .2 : .9 * t); if (a.k === 'bow') { A.la = mix(A.la, .3, k); A.H1[0] = mix(A.H1[0], -.42, k); } } }
  }, { id: 'poseBones:pose@bury16', owner: 'claudeA', order: 1331 });
  function down(A, D, k, reach) { const mix = (x, y) => (x || 0) + (y - (x || 0)) * k; if (!A.legs) return; A.P0[0] = mix(A.P0[0], D.legLen * .55); A.legs = A.legs.map((v, i) => mix(v, [.35, -2.3, 1.55, -1.6][i])); A.T1[0] = mix(A.T1[0], -.36 - .2 * reach); if (A.H1) A.H1[0] = mix(A.H1[0], -.28); if (reach) { A.ra = mix(A.ra, .7 + .4 * reach); A.la = mix(A.la, .7 + .4 * reach); A.rf = mix(A.rf, .55); A.lf = mix(A.lf, .55); } }
  /* first person: your own hands, at the stones (LIFT16, 055zzzzzzc, solves each arm from your shoulder to a place in the world), not the tool you had out.
     Beside your knee the armful is put down first, then each stone is taken from there in both hands and set. */
  const VL = new Float64Array(3), VR = new Float64Array(3), S1 = new Float64Array(3), S2 = new Float64Array(3), UNDER = { hand: 'half', roll: 1.35, out: .2, wrist: .3, clear: false }, SIDES = { hand: 'half', roll: .1, out: .3, wrist: .15, clear: false }, CLAW = { hand: 'half', roll: -.9, out: .15, wrist: -.35, clear: false }, FLAT = { hand: 'open', rollL: 1.2, rollR: -1.2, out: .1, wrist: -.7, clear: false };
  /* how far out in front the armful is held: out where you can see it when you look ahead, against the chest when you look down */
  const holdF = () => .56 - .16 * ss(-P.pitch / .9), holdH = () => .45 + .04 * ss(-P.pitch / .9), put = (v, f, r, y) => { const s = Math.sin(P.yaw), c = Math.cos(P.yaw); v[0] = P.x - s * f + c * r; v[1] = y; v[2] = P.z - c * f - s * r; return v; }, blend = (v, a, b, k) => { for (let i = 0; i < 3; i++) v[i] = a[i] + (b[i] - a[i]) * k; return v; };
  const slot = (v, i, n) => put(v, holdF() + (i === 2 ? .03 : 0), i === 2 ? 0 : n === 1 ? 0 : i ? .14 : -.14, P.y + P.eye - holdH() + (i === 2 ? .17 : 0)), pile = (v, i) => { put(v, .2 + (i % 2) * .26, .5 + (i === 2 ? .1 : 0), 0); v[1] = surf(v[0], v[2]) + .07; return v; };
  /* the stone you are setting: from the pile beside you, up, over and down into its place. k 0..1 */
  function onWay(v, a, i, k) { const w = a.w, j = w.set.length * 5, A = w.A; pile(S1, i); if (!A || j + 3 >= A.length) { v.set(S1); return v; } S2[0] = A[j + 1]; S2[1] = A[j + 2]; S2[2] = A[j + 3]; blend(v, S1, S2, k); v[1] = S1[1] + (S2[1] - S1[1]) * k * k + Math.sin(k * 3.1416) * .16; return v; }
  function view(L) {
    const a = B.act, h = HH.lift16, n = B.arms.length; let o = UNDER; const gr = v => { v[1] = Math.max(v[1], surf(v[0], v[2]) + .02); return v; }, sides = (v, g, w) => { const c = Math.cos(P.yaw), s = Math.sin(P.yaw); VL[0] = v[0] - c * w; VL[1] = v[1] - .01; VL[2] = v[2] + s * w; VR[0] = v[0] + c * w; VR[1] = v[1] - .01; VR[2] = v[2] - s * w; };
    if (!a) { if (!n) return; put(VL, holdF() + .03, n === 1 ? -.09 : -.15, P.y + P.eye - holdH() - .11); put(VR, holdF() + .03, n === 1 ? .09 : .15, VL[1]); }
    else if (a.k === 'set') { o = SIDES; const q = a.t - .5; if (q < 0) { slot(S1, 0, n); pile(S2, 1); blend(hand, S1, S2, ss(a.t / .46)); sides(hand, 0, .16); }
      else { const i = Math.min(a.n - 1, Math.floor(q / a.one)), u = (q - i * a.one) / a.one, busy = u < .62 && a.hit < i; if (q > a.n * a.one) { put(VL, .3, -.2, P.y + P.eye - .62); put(VR, .3, .2, VL[1]); } else if (busy) { onWay(hand, a, a.n - 1 - i, ss(u / .62)); sides(hand, 0, .15); } else { const A = a.w.A, j = (a.w.set.length - 1) * 5; S1[0] = A[j + 1]; S1[1] = A[j + 2] + .04; S1[2] = A[j + 3]; if (i < a.n - 1) pile(S2, a.n - 2 - i); else put(S2, .3, 0, P.y + P.eye - .62); blend(hand, S1, S2, ss((u - .62) / .38)); hand[1] += Math.sin(cl01((u - .62) / .38) * 3.1416) * .12; sides(hand, 0, .15 + .05 * Math.sin(cl01((u - .62) / .38) * 3.1416)); } } gr(VL); gr(VR); }
    else if (a.k === 'dig') { o = CLAW; const k = kneel(a); for (let i = 0; i < 2; i++) { const c = (a.t * .95 + i * .5) % 1, pull = ss(c / .6), back = ss((c - .6) / .4), f = .66 - .34 * pull + .34 * back, v = i ? VR : VL; put(v, f, i ? .13 : -.13, 0); v[1] = surf(v[0], v[2]) - .02 + .02 * Math.sin(pull * 3.1416) + .16 * Math.sin(back * 3.1416); if (k < 1) { put(S1, .3, i ? .2 : -.2, P.y + P.eye - .6); blend(v, S1, v, k); } } }
    else if (a.k === 'bow') { o = FLAT; const k = kneel(a), w = a.w; put(S1, .5, .1, 0); let y = surf(S1[0], S1[2]); if (w && w.A) for (let j = 0; j < w.A.length; j += 5) if (Math.hypot(w.A[j + 1] - S1[0], w.A[j + 3] - S1[2]) < .4) y = Math.max(y, w.A[j + 2] + .12); S1[1] = y + .02; put(S2, .3, .2, P.y + P.eye - .62); blend(VR, S2, S1, k); put(VL, .18, -.17, P.y + Math.max(.34, P.eye - .62)); }
    else { o = SIDES; const up = a.t < .5 ? ss(a.t / .45) : 1 - ss((a.t - .52) / .42); S2[0] = a.x; S2[1] = a.y; S2[2] = a.z; slot(S1, Math.max(0, n - (a.hit ? 1 : 0)), a.hit ? n : n + 1); blend(hand, S1, S2, up); sides(hand, 0, .12); gr(VL); gr(VR); if (n > (a.hit ? 1 : 0)) put(VL, holdF() + .03, -.13, P.y + P.eye - holdH() - .11); }
    if (a && kneel(a) < .12 && a.k !== 'pick' && a.k !== 'set') return; h.arms(VL[0], VL[1], VL[2], VR[0], VR[1], VR[2], L, o);
  }
  const cl01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  { const was = drawViewModel; drawViewModel = function (vb, sk, amb, fogNear, fogFar, fogCol) {
    if (!B.on || bmOn || IN.on || thirdPerson63() || BODY63.carry || BODY63.phase || !(B.arms.length || B.act || B.words || B.dip || B.w.length && here(3.4))) return was.apply(this, arguments); if (S.viewmodel === false || !B.act && !B.arms.length) return;   /* beside an open grave the tool is put away */
    try { view(HH.lift16.lit(sk, amb, fogCol)); } catch (e) { bad(e); restoreProgE(); }
  }; }
  /* ---------- the tick, and what is kept ---------- */
  HH.on('tick:filter', (r, dt) => { if (running && !bmOn && !paused) tick(dt || 0); return r; }, { id: 'bury16/tick', owner: 'claudeA', order: 99480 });
  function tick(dt) { if (!B.on) return; try {
      if (B.lay && !BODY63.phase && !BODY63.carry) { const w = B.lay; B.lay = null; laid(w); } if (B.act) { if (P.dead) { P.eye = B.act.eye; B.act = null; } else act(dt); } if (BODY63.carry) passing(dt); if (B.arms.length) { P.sprint = false; if (P.inWater || P.dead) putDown(); } if (B.w.length) pass(dt); if (B.words) { B.words.t += dt; if (B.words.t > 60) B.words = null; } } catch (e) { bad(e); if (B.act) { P.eye = B.act.eye; B.act = null; } }
  }
  function reset() { B.w.length = B.arms.length = B.drops.length = B.turn.length = B.vary.length = B.broken.length = 0; B.act = B.help = B.words = B.lay = null; B.dip = 0; stopped.clear(); seen.clear(); if (dipEl) dip(0); }
  HH.on('extSave:filter', d => { try { if (B.w.length || B.arms.length || B.drops.length || B.broken.length) d.bury16 = { w: B.w.map(w => ({ n: w.n, x: +w.x.toFixed(3), z: +w.z.toFixed(3), y: +w.y.toFixed(3), yaw: +w.yaw.toFixed(3), kind: w.kind, set: w.set.slice(), day: w.day, dug: w.dug, by: w.by ? 1 : 0, sick: w.sick ? 1 : 0, wild: w.wild ? 1 : 0 })), a: B.arms.slice(), d: B.drops.map(v => +v.toFixed(2)), dt: B.turn.map(v => +v.toFixed(2)), dv: B.vary.slice(), b: B.broken.map(q => [+q.x.toFixed(2), +q.z.toFixed(2), +q.yaw.toFixed(2), q.n]) }; } catch (e) { bad(e); } return d; }, { id: 'bury16/save', owner: 'claudeA', order: 180350 });
  HH.on('extLoad:filter', (r, d) => { try { reset(); const q = d && d.bury16; if (q) { for (const w of q.w || []) { if (!NEED[w.kind] || !Array.isArray(w.set)) continue; const p = props.find(p => p.tid === 'body' && p.victim === w.n && Math.hypot(p.cx - w.x, p.cz - w.z) < 2); if (!p) continue; p.bury16 = 1; p.own16 = 'bury16'; p.claim16 = 'yours'; p.rx116 = w.x; p.rz116 = w.z; w.set = w.set.map(k => k > 0 && k < 3 ? k | 0 : 0).slice(0, NEED[w.kind]); p.ryaw116 = bodyYaw(w); B.w.push(Object.assign(w, { p, A: null, ate: p.eaten72 || 0, done: false })); } for (const k of (q.a || []).slice(0, ARMS)) B.arms.push(k > 0 && k < 3 ? k | 0 : 0); for (let i = 0, D = q.d || []; i + 3 < D.length; i += 4) B.drop(+D[i] || 0, +D[i + 1] || 0, +D[i + 2] || 0, D[i + 3] > 0 && D[i + 3] < 3 ? D[i + 3] | 0 : 0, q.dt && Number.isFinite(q.dt[i / 4]) ? q.dt[i / 4] : i * 1.7, q.dv ? (q.dv[i / 4] | 0) % 3 : i / 4 % 3); for (const b of q.b || []) B.broken.push({ x: +b[0] || 0, z: +b[1] || 0, yaw: +b[2] || 0, n: b[3], bits: null }); } } catch (e) { bad(e); } return r; }, { id: 'bury16/load', owner: 'claudeA', order: 180350 });
  HH.on('startGame:before', reset, { id: 'bury16/reset', owner: 'claudeA', order: 180350 });
  return { state: B, kinOf, awake, native, who, NEED, ARMS, look, pick, spot, layDown, setStones, dig, ceremony, putDown, plan, first, here, open, bury, truth, rises, callHelp, reset, straight, bodyYaw, tick, full, canSpeak };
})();
/* ===================== [BURY 16] END ===================== */
