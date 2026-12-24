/* =====================================================================================================================
   055zzzzzn POLE16 (HH.pole16): the shepherd's pole — the islanders' lanza.

   What: a long pole, carried on the back, that does two things the island already needed.
   1. It moves her. Plant it at the lip of a barranco and cross, or plant it over a drop and ride the shaft down.
      That is what the pole is really for: a herder getting about ground that has no path.
   2. It fights. The longest reach in the game (3.4 m against the fighting staff's 2.9), and unlike the palo
      (`staff118`, 034) the point kills, because it has one. Against armed men who are bigger than her, reach is the
      only advantage an eighteen-year-old has.

   Why: Jessie, 24 Dec 2026: "the Shepard pole helps her go through the island faster, and she stabs enemies with the
   sharp part of it or hits them with [it]", and "she should be able to fight, she's 18, was taught to fight by her
   people". The teachers are Ivo Reed (32) and Nessa Clay (32) — see docs/LISUNA.md.

   Research (docs/SHEPHERDS-POLE.md; [S] sourced, [G] a game inference):
   - [S] The pole is 2–4 m, thicker at the butt and thinner toward the top, usually Canary pine, also faya, barbusano,
     mocán, brezo and acebiño. It is called garrote on Gran Canaria, lata on Fuerteventura and Lanzarote, and lanza,
     asta or astia in the province of Santa Cruz de Tenerife.
   - [S] Its point, the regatón, is IRON OR STEEL, 14–38 cm. Iron is post-conquest, so a 1495 islander cannot have one:
     this pole is fire-hardened pine with a bone point lashed on [G]. See the doc for the gap.
   - [S] The practice itself is not documented for the 1490s. The Guanche origin is the common claim and the sources
     admit it is unproven; travellers describe it in the 19th century. The functional account — herders crossing
     barrancos and cliffs — is the one the sources agree on, and is why it is in the game.
   - [S] The real salto is mostly a controlled DESCENT: the pole is planted below and the body rides down the shaft.
     So the drop is the headline move here, not the long jump.

   Hooks, no parallel systems: the move itself is a PK119 move (040's parkour), the weapon is a WC class read by the
   existing cbWeapon, and the pole sits in 007's back slot beside the axe and the palo.

   In Lisuna's own act (`POLE16.act`, 24 Dec 2026): her days run inside the island engine (055zzzb). Her opening owns the
   frame there, so there is no hotbar and no view model, and `inv` is the founder's. What she holds rides the drawn hand of
   her own body (031, `held`). So for her the pole is one mesh with its origin at the grip, and three numbers: how it is
   turned, how far it leans, how far it has slid through her hand. She trails it when she walks, levels it to guard, runs it
   out to stab, swings it, and plants it to cross. Her arms were solved on her drawn rig so that both hands are on the shaft
   (to within 2 cm in the guard). SAFE16 (055zzzzzr) says when she has it; the whistle fight (055zzzw) and the caves of The
   Hungry Men fight with it, through BLOWS.
   Frame rules: the probes run only on a jump press, never per frame. Nothing is allocated in the tick.
   Save: pole16 {broke} (optional; an old save simply has none).
   Test: tests/pole-and-flesh.cjs (logic), tests/her-safe-house.cjs (her real act, on the pad).
   ===================================================================================================================== */
const POLE16 = (() => {
  const LEN = 3.1;                 /* metres of shaft [S: 2–4 m] */
  const CROSS = 4.3;               /* the furthest gap she can cross [G, tuned in play] */
  const DROP = 6.2;                /* the deepest drop she can ride down [G] */
  const ST = { cross: 0, drop: 0, broke: 0, jab: 0, err: '' };

  /* ---------- the pole itself ---------- */
  WC.pole = { cls: 'sword', pole16: 1, mul: 1.15, wind: .3, rec: .46, reach: 3.4, stam: 9, dt: 'slash' };
  defI('pole16', 'Shepherd’s Pole', 'tool', { tool: { type: 'pole', tier: 1, dmg: 4 },
    desc: 'The islanders’ lanza: fire-hardened pine, a bone point lashed at the butt. Crosses a barranco and rides a drop. The point kills.' });
  /* [S] The real point is iron, which 1495 cannot have, so the made version is fire-hardened: sticks lashed with
     fibre, hardened in the embers. Nothing in the recipe is a thing the island does not have. */
  RECIPES.push({ out: 'pole16', n: 1, need: { stick: 4, fiber: 3 } });
  try { for (const p of BW16.places) if (p.k === 'back' && !p.types.includes('pole')) p.types.push('pole'); } catch (_) {}

  const has = () => { try { const h = held(); return !!(h && h.kind === 'tool' && h.tool && h.tool.type === 'pole'); } catch (_) { return false; } };
  /* In her own act `inv` still belongs to the founder, so there it is ARMS.ready that answers. */
  const carried = () => { try { return HH.islandNight?.active ? ARMS.ready : has() || (inv.pole16 | 0) > 0; } catch (_) { return false; } };
  /* Kept in the module and carried in the save by the hooks below. There is no `story` global in this codebase:
     every `story` is a function-local, so the old `story.pole16` threw and the catch hid it. Found on the controller. */
  const REC = { broke: 0 };
  const rec = () => REC;

  /* ---------- what is in front: a gap to cross, or a drop to ride down ---------- */
  /* Walks forward along the ground in 0.25 m steps. The first step with no support under it is the lip; after it we
     look for ground again. Near and not far below: a crossing. Far below and close in: a descent. */
  function look(fx, fz) {
    if (typeof terrainSupport111 !== 'function') return null;
    const hw = P.hw || .27, y0 = P.y;
    let lip = 0;
    for (let s = .3; s <= 2.2; s += .25) {
      const g = terrainSupport111(P.x + fx * s, P.z + fz * s, hw);
      if (g == null || g < y0 - .9) { lip = s; break; }
    }
    if (!lip) return null;
    for (let s = lip + .25; s <= CROSS; s += .25) {
      const x = P.x + fx * s, z = P.z + fz * s, g = terrainSupport111(x, z, hw);
      if (g == null) continue;
      if (g > y0 + 1.1) continue;                                    /* the far side is a wall, not a landing */
      if (g < y0 - 2.4) break;                                       /* it falls away: this is a descent, not a crossing */
      if (pk119Blocked(x, g + .03, z, hw, P.h || 1.75)) continue;    /* no room to stand there */
      return { kind: 'polecross', d: s, drop: y0 - g, fx, fz, x: P.x, y: y0, z: P.z, H: 0, far: g };
    }
    /* nothing to cross to: can she ride the shaft down instead? */
    const x = P.x + fx * (lip + .55), z = P.z + fz * (lip + .55), g = terrainSupport111(x, z, hw);
    if (g == null || g > y0 - 1.6 || y0 - g > DROP) return null;
    if (pk119Blocked(x, g + .03, z, hw, P.h || 1.75)) return null;
    return { kind: 'poledrop', d: lip + .55, drop: y0 - g, fx, fz, x: P.x, y: y0, z: P.z, H: 0, far: g };
  }

  /* ---------- the two moves, as PK119 paths [forward, up] over u in 0..1 ---------- */
  /* Crossing: a short gather, the plant, then the body swings over the gap and past the pole. */
  PK119_MOVES.polecross = { dur: p => .62 + .1 * (p && p.d || 3), path(u, p) {
    const L = p.d + .5, lift = Math.min(.8, .22 + p.d * .1);
    return [L * pk119Ease(u), lift * Math.sin(Math.min(1, u / .92) * Math.PI) - p.drop * pk119Seg(u, .55, 1)];
  } };
  /* Descending: she steps off, the shaft takes her weight, and she comes down it in a long controlled slide. */
  PK119_MOVES.poledrop = { dur: p => .7 + .12 * (p && p.drop || 2), path(u, p) {
    const out = p.d + .25;
    return [out * pk119Seg(u, 0, .45), .18 * Math.sin(Math.min(1, u / .3) * Math.PI) - p.drop * pk119Ease(Math.max(0, (u - .18) / .82))];
  } };

  function go(p) {
    const cost = p.kind === 'poledrop' ? 9 + 1.6 * p.drop : 12 + 2.2 * p.d;
    if (!isCreative() && P.stam < cost * .5) { toast('pole16', 'No breath left for the pole.', 1800); return false; }
    /* PK119 reads p.H for its own durations; ours carry their own. */
    pk119Start(p.kind, p);
    if (!isCreative()) P.stam = Math.max(0, P.stam - cost);
    ST[p.kind === 'poledrop' ? 'drop' : 'cross']++;
    try { CBS.grunt(); sfx.step && sfx.step(); } catch (_) {}
    try { if (PAD.on) rumble(.2, .3, 120); } catch (_) {}
    /* [G] A pole that takes a hard plant can split. Jessie's rule in LISUNA-OPEN-DAYS: "the pole can break." */
    const strain = (p.kind === 'poledrop' ? p.drop / DROP : p.d / CROSS);
    if (strain > .72 && Math.random() < .07 + .1 * (strain - .72)) {
      if (HH.islandNight?.active) HH.safeHouse16?.broke?.(); else try { takeItem('pole16', 1); } catch (_) {}
      rec().broke = (rec().broke | 0) + 1; ST.broke++;
      caption('The shaft splits under her and the ground comes up fast. She lands on it badly, with half a pole in her hand.');
      if (!isCreative()) P.hp = Math.max(1, P.hp - 8 - 3 * p.drop);
      try { sfx.chop && sfx.chop(P.x, P.y, P.z, 1.2); } catch (_) {}
    }
    return true;
  }

  /* The jump press: her pole answers before the ordinary parkour does, because a gap has nothing to vault onto. */
  { const old = pk119OnJump;
    pk119OnJump = function () {
      try {
        if (carried() && pk119Free() && P.onGround && !P.inWater && !ACT.cur) {
          const f = pk119Stick();
          if (f[2] > .3) { const p = look(f[0], f[1]); if (p && go(p)) return true; }
        }
      } catch (err) { ST.err = String(err && err.message); }
      return old.apply(this, arguments);
    }; }

  /* ---------- the point: a long jab that reaches past their arms ---------- */
  /* The combat itself is 007/008's: this only names what landed, so witnesses, memory and the unraveling read it as
     her doing, with a weapon her people made. */
  HH.on('cbResolve:after', function (sw) {
    try { if (!sw || !sw.cls || !sw.cls.pole16) return; ST.jab++; } catch (err) { ST.err = String(err && err.message); }
  }, { id: 'lead/pole16:hit', owner: 'lead', order: 99496 });

  /* ---------- in the hand: a long shaft angled across the view, two bindings and the bone point ---------- */
  HH.on('drawViewModel:after', function (vb) {
    try { const w = cbWeapon(); if (!w || w.tool.type !== 'pole') return; const pose = vmPose(), G = { p: pose.p, R: vmEuler(pose.r[0], pose.r[1], pose.r[2]) };
      const pine = [.46, .33, .18], bind = [.74, .64, .45], bone = [.86, .83, .72];
      vmBox(G, 0, .3, 0, .032, LEN / 2, .032, pine, vb);       /* the shaft, thicker at the butt */
      vmBox(G, 0, -.42, 0, .038, .12, .038, pine, vb);
      vmBox(G, 0, -.02, 0, .041, .045, .041, bind, vb);
      vmBox(G, 0, .74, 0, .037, .045, .037, bind, vb);
      vmBox(G, 0, -.58, 0, .024, .085, .024, bone, vb);        /* the bone point, lashed at the butt */
    } catch (_) {} }, { id: 'lead/pole16:vm', owner: 'lead', order: 99497 });

  /* ---------- on the back: drawn by 007's own carry places, so nothing new is needed here ---------- */

  /* ---------- in Lisuna's own act ---------- */
  { const PINE = [.6, .45, .28], WORN = [.7, .55, .36], BIND = [.4, .29, .17], BONE = [.9, .86, .75];
    /* Origin at the grip. 1.35 m of shaft behind it, 1.92 m ahead to the bone point. [S] The end that takes the point is the
       thick one and the shaft thins the other way. Paler where hands have worn it. */
    C117_BUILD.pole16 = d => {
      mbCyl(d, [0, -1.35, 0], [0, -.3, 0], .0172, .0205, 8, PINE, true, 3);
      mbCyl(d, [0, -.3, 0], [0, .42, 0], .0205, .0222, 8, WORN, false, 11);
      mbCyl(d, [0, .42, 0], [0, 1.6, 0], .0222, .0246, 8, PINE, false, 23);
      for (let i = 0; i < 6; i++) mbCyl(d, [0, 1.46 + i * .026, 0], [0, 1.482 + i * .026, 0], .0272 - i * .0006, .0268 - i * .0006, 8, BIND, true, 31 + i);
      mbCyl(d, [0, 1.6, 0], [0, 1.77, 0], .0205, .0135, 7, BONE, true, 41);
      mbCyl(d, [0, 1.77, 0], [0, 1.92, 0], .0135, .0012, 7, BONE, true, 47);
    }; }
  const ARMS = (() => {
    const CARRY = -1.37;                          /* at the trail: point ahead and a little up */
    /* What a blow is: seconds, when it lands, how far it reaches, how wide (the cosine it must be inside), what it costs and
       what it does. The point is quick and kills; the swing is slow, clears a space and puts people on the ground. Without the
       pole she has her knife, or her hands and feet, and has to be close enough to be bitten. */
    const BLOWS = {
      jab: { dur: .52, at: .18, reach: 3.05, arc: .82, stam: 15, dmg: 1.7, stun: .65, push: 0, all: false, pole: true },
      sweep: { dur: .8, at: .3, reach: 2.75, arc: -.05, stam: 24, dmg: 1.1, stun: 1.15, push: 4.6, all: true, pole: true },
      cut: { dur: .46, at: .16, reach: 1.75, arc: .5, stam: 13, dmg: 1.3, stun: .45, push: 0, all: false },
      strike: { dur: .38, at: .12, reach: 2.05, arc: .35, stam: 14, dmg: 1, stun: .5, push: 0, all: false },
      kick: { dur: .5, at: .16, reach: 2.2, arc: .35, stam: 20, dmg: 1.5, stun: .8, push: 4, all: false }
    };
    /* The keys her arms and the shaft go through: shoulder, elbow, roll for each arm, how the chest turns and leans, and
       the shaft's own turn, lean and slide. The pole's were solved on her rig: both hands on the shaft. */
    const N = ['ra', 'rf', 'rz', 'la', 'lf', 'lz', 'tw', 'ln', 'y', 'p', 's'];
    const KEY = {
      guard: { ra: -.061, rf: 2.058, rz: -.274, la: 1.268, lf: .442, lz: -.13, tw: -.851, ln: -.12, y: .14, p: -1.36, s: 0 },
      brace: { ra: .528, rf: 1.637, rz: .184, la: 1.257, lf: 1.555, lz: -.12, tw: -.018, ln: -.06, y: 1.491, p: -1.077, s: -.1 },
      wind: { ra: -.75, rf: 2.174, rz: .898, la: .691, lf: 1.475, lz: .318, tw: -.874, ln: -.05, y: .12, p: -1.4, s: -.1 },
      jab: { ra: 1.422, rf: .566, rz: -.581, la: 1.586, lf: .445, lz: .084, tw: -.511, ln: -.26, y: .08, p: -1.5, s: .4 },
      back: { ra: -.347, rf: 2.233, rz: -.193, la: 1.123, lf: .406, lz: .37, tw: -1.149, ln: -.05, y: -.6, p: -1.34, s: 0 },
      through: { ra: .842, rf: .776, rz: -.582, la: 1.161, lf: .346, lz: -.623, tw: -.439, ln: -.16, y: 1.15, p: -1.5, s: .1 },
      take: { ra: 1.642, rf: .235, rz: .097, la: .05, lf: .45, lz: -.08, tw: .414, ln: -.3, y: 0, p: -.2, s: .156 },
      up: { ra: .66, rf: .053, rz: .284, la: .1, lf: .3, lz: -.05, tw: 0, ln: -.02, y: 0, p: -.07, s: .42 },
      fists: { ra: .72, rf: 1.95, rz: -.1, la: .92, lf: 1.8, lz: .1, tw: -.22, ln: -.1, y: .2, p: -1.44, s: 0 },
      hit: { ra: 1.5, rf: .1, rz: -.12, la: .8, lf: 2.0, lz: .1, tw: .5, ln: -.2, y: .2, p: -1.44, s: 0 },
      knife: { ra: .5, rf: 1.75, rz: .1, la: 1.0, lf: 1.5, lz: .1, tw: .1, ln: -.16, y: .2, p: -1.44, s: 0 },
      cut0: { ra: 1.15, rf: 1.75, rz: .5, la: .95, lf: 1.6, lz: .1, tw: -.6, ln: -.06, y: .2, p: -1.44, s: 0 },
      cut1: { ra: 1.15, rf: .28, rz: -.5, la: .6, lf: 1.7, lz: .1, tw: .6, ln: -.24, y: .2, p: -1.44, s: 0 }
    };
    const q = Object.assign({}, KEY.guard);
    const S = { has: false, show: true, knife: false, kind: '', t: 0, w: 0, guard: false, hold: false, parry: 0, out: 0, leg: 0, tight: 0, look: 0, last: 0, on: null, n: 0, landed: 0, planted: 0, raised: 0, err: '' };
    const GRIP = { m: 'pole16', hand: 'r', upright: true, grip: 0, yaw: 0, pitch: CARRY, slide: 0 };
    const STAFF = { m: 'pole16', hand: 'r', upright: true, grip: -.42, yaw: 0, pitch: -.03, slide: 0 };
    const KNIFE = { m: 'point16', hand: 'r', rot: [1.35, 0, 0] };
    /* Her arms over whatever her legs are doing: the walk keeps the legs, this has the arms, by weight. A kick has a leg. */
    C117_POSE.poleHands16 = (A) => {
      const w = S.w; if (w <= .001) return;
      A.ra += (q.ra - A.ra) * w; A.rf += (q.rf - A.rf) * w; A.rz += (q.rz - A.rz) * w;
      A.la += (q.la - A.la) * w; A.lf += (q.lf - A.lf) * w; A.lz += (q.lz - A.lz) * w;
      A.T1[1] += (q.tw - A.T1[1]) * w; A.T1[0] += (q.ln - A.T1[0]) * w;
      if (S.leg > .01 && A.legs) { const g = S.leg, u = S.kind === 'kick' ? S.t / BLOWS.kick.dur : 1, out = u > .22 && u < .62 ? 1 : 0;
        A.legs[2] += ((out ? 1.35 : .95) - A.legs[2]) * g; A.legs[3] += ((out ? -.12 : -1.5) - A.legs[3]) * g; A.T1[0] += .16 * g; }
    };
    /* Standing somewhere with it, in a scene: planted beside her, her right hand round it. */
    C117_POSE.poleStand16 = (A, D, k, t) => { C117_POSE.watch(A, D, k, t); A.ra = .62; A.rf = .5; A.rz = .3; };
    try { HANDMOTION16.table.poleStand16 = Object.freeze({ l: 'limp', r: 'grip', w: null, clip: 'watch', amp: .7, shake: 0, at: 9, b: null });
      HANDMOTION16.table.poleHands16 = Object.freeze({ l: 'grip', r: 'grip', w: null, clip: '', amp: 0, shake: 0, at: 9, b: null }); } catch (_) {}

    /* The blow itself, on the act's own step (SAFE16 calls it once a frame of her walk): when it lands is not a matter of how
       often the picture is painted. */
    function tick(dt) {
      if (!S.kind) return; const B = BLOWS[S.kind], was = S.t; S.t += dt;
      if (was < B.at && S.t >= B.at && S.on) { const f = S.on; S.on = null; try { f(B); } catch (x) { S.err = String(x && x.stack || x); } }
      if (S.t >= B.dur) { S.kind = ''; S.on = null; }
    }
    /* No room for three metres of pole ahead of her: a wall, a bank, a trunk. She carries it upright until there is. */
    function cramped() {
      const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
      for (let r = .8; r < 2.1; r += .6) if (coll(P.x - s * r, P.y + 1.02 + r * .12, P.z - c * r, .04, .16)) return true;
      try { return lisunaTrunkBetween(P.x, P.z, P.x - s * 2, P.z - c * 2); } catch (_) { return false; }
    }
    /* The picture: ease her arms and the shaft toward the key the moment asks for. */
    function drive(dt) {
      let T = null, rate = 10; const k = S.kind;
      if (k) {
        const u = S.t / BLOWS[k].dur;
        if (k === 'jab') { T = u < .3 ? KEY.wind : u < .6 ? KEY.jab : KEY.guard; rate = u < .3 ? 15 : u < .6 ? 32 : 9; }
        else if (k === 'sweep') { T = u < .32 ? KEY.back : u < .66 ? KEY.through : KEY.guard; rate = u < .32 ? 13 : u < .66 ? 17 : 8; }
        else if (k === 'cut') { T = u < .28 ? KEY.cut0 : u < .66 ? KEY.cut1 : KEY.knife; rate = u < .28 ? 20 : u < .66 ? 26 : 9; }
        else { T = k === 'strike' && u > .18 && u < .58 ? KEY.hit : KEY.fists; rate = T === KEY.hit ? 34 : 14; }
      } else if (S.out) { T = S.out === 2 ? KEY.up : KEY.take; rate = S.out === 2 ? 7 : 12; }
      else if (S.parry > 0) { S.parry = Math.max(0, S.parry - dt); T = S.has ? KEY.brace : KEY.fists; rate = 24; }
      else if (S.guard) { T = S.has ? S.hold ? KEY.guard : KEY.wind : S.knife ? KEY.knife : KEY.fists; }
      else if (S.has) {
        if ((S.look -= dt) <= 0) { S.look = .13; let c = false; try { c = cramped(); } catch (_) {} if (c) { if (!S.tight) S.raised++; S.tight = .45; } }
        if (S.tight > 0) { S.tight = Math.max(0, S.tight - dt); T = KEY.up; rate = 7; }
      }
      S.w += ((T ? 1 : 0) - S.w) * Math.min(1, dt * (T ? k ? 18 : 9 : 5));
      S.leg += ((k === 'kick' ? 1 : 0) - S.leg) * Math.min(1, dt * 16);
      if (T) { const e = Math.min(1, dt * rate); for (let i = 0; i < N.length; i++) { const n = N[i]; q[n] += (T[n] - q[n]) * e; } }
      let p = CARRY + (q.p - CARRY) * S.w, y = q.y * S.w, s = q.s * S.w;
      if (CB.crouch) p -= .1 * (1 - S.w);
      /* The crossing and the ride down (the PK119 moves above): the point goes down ahead of her, she comes past it. */
      const m = PK119.a; if (m && (m.kind === 'polecross' || m.kind === 'poledrop')) {
        const u = Math.min(1, m.t / m.dur), e = u * u * (3 - 2 * u); p = -2.35 - 1.15 * e; y = 0; s = .35 - .55 * e; S.planted++; }
      GRIP.pitch = p; GRIP.yaw = y; GRIP.slide = s;
    }
    { const old = c117Cast;
      c117Cast = function (who, x, y, z, yaw, pose, o) {
        const a = old.apply(this, arguments);
        if (who !== 'Lisuna' || !a || !S.show || a.held || !(S.has || S.out || S.kind || S.guard || S.parry || S.w > .01)) return a;
        try {
          if (a.chase16) {
            const now = performance.now() / 1000, dt = Math.min(.1, Math.max(0, now - S.last)); S.last = now;
            drive(dt); if (S.has) a.held = GRIP; else if (S.knife && (S.guard || S.kind)) a.held = KNIFE;
            if (!a.pose && S.w > .01) a.pose = 'poleHands16'; S.n++;
          } else if (S.has) HH.safeHouse16?.inScene?.(a, STAFF);
        } catch (x) { S.err = String(x && x.stack || x); }
        return a;
      }; }
    /* Start a blow. `on` is called once, at the moment it would land, with the blow. False: still in the last one, or it needs
       a pole she hasn't got. */
    function swing(kind, on) { const B = BLOWS[kind]; if (S.kind || !B || !S.show || !!B.pole !== S.has) return false; S.kind = kind; S.t = 0; S.on = on || null; try { CBS.swish(kind === 'sweep' || kind === 'kick'); } catch (_) {} return true; }
    const api = { BLOWS, KEY, S, GRIP, STAFF, KNIFE, swing, tick,
      get ready() { return S.has && S.show; }, get busy() { return !!S.kind; },
      own(on) { on = !!on; if (S.has && !on) { S.kind = ''; S.on = null; S.parry = 0; S.w = Math.min(S.w, .5); } S.has = on; }, show(on) { S.show = !!on; },
      /* In a fight she has it drawn back. Held (LT), the point is out in front of her and people stop at it. A blow she turns
         aside is taken on the shaft, across her (parry). */
      guard(on, hold) { S.guard = !!on; S.hold = !!hold; }, parry() { S.parry = .34; }, knife(on) { S.knife = !!on; },
      /* 1: her hand goes out to it. 2: she holds it upright while she turns away from the wall. 0: at the trail. */
      out(n) { S.out = n | 0; },
      /* Everyone a blow finds: `each(target, distance)` for the nearest in front, or for all of them. */
      find(B, list, each) {
        let best = null, bd = 1e9, n = 0; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw);
        for (let i = 0; i < list.length; i++) { const m = list[i]; if (!m || m.down > 0 || m.dead || m.hidden) continue;
          const dx = m.x - P.x, dz = m.z - P.z, d = Math.hypot(dx, dz); if (d > B.reach || Math.abs((m.y ?? P.y) - P.y) > 1.7) continue;
          if ((dx * fx + dz * fz) / Math.max(d, .01) < B.arc) continue;
          if (B.all) { each(m, d); n++; } else if (d < bd) { bd = d; best = m; } }
        if (best) { each(best, bd); n++; } if (n) S.landed++; return n; } };
    return api;
  })();

  /* ---------- save ---------- */
  HH.on('extSave:filter', function (d) { try { d.pole16 = { broke: rec().broke | 0 }; } catch (_) {} return d; }, { id: 'lead/pole16:save', owner: 'lead', order: 99498 });
  HH.on('extLoad:after', function (d) { try { if (d && d.pole16) rec().broke = d.pole16.broke | 0; } catch (_) {} }, { id: 'lead/pole16:load', owner: 'lead', order: 99499 });

  return { LEN, CROSS, DROP, ST, has, carried, look, go, act: ARMS, state: () => Object.assign({}, ST) };
})();
window.POLE16 = POLE16;
HH.pole16 = POLE16;
