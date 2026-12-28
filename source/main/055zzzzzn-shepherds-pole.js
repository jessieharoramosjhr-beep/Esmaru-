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
   Frame rules: the probes run only on a jump press, never per frame. Nothing is allocated in the tick.
   Save: story.pole16 {broke} (optional; an old save simply has none).
   Test: tests/pole-and-flesh.cjs (logic), tests/her-safe-house.cjs (on the pad).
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
  const carried = () => { try { return has() || (inv.pole16 | 0) > 0; } catch (_) { return false; } };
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
      try { takeItem('pole16', 1); } catch (_) {}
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
    try { const w = cbWeapon(); if (!w || w.tool.type !== 'pole' || thirdPerson63()) return; if (HH.aimed16 && HH.aimed16.on && HH.aimed16.point) { HH.aimed16.point(vb); return; }   /* 055zzzzzzzk draws the round shaft with the hands; only the point is left */ const pose = vmPose(), G = { p: pose.p, R: vmEuler(pose.r[0], pose.r[1], pose.r[2]) };
      const pine = [.46, .33, .18], bind = [.74, .64, .45], bone = [.86, .83, .72];
      vmBox(G, 0, .3, 0, .032, LEN / 2, .032, pine, vb);       /* the shaft, thicker at the butt */
      vmBox(G, 0, -.42, 0, .038, .12, .038, pine, vb);
      vmBox(G, 0, -.02, 0, .041, .045, .041, bind, vb);
      vmBox(G, 0, .74, 0, .037, .045, .037, bind, vb);
      vmBox(G, 0, -.58, 0, .024, .085, .024, bone, vb);        /* the bone point, lashed at the butt */
    } catch (_) {} }, { id: 'lead/pole16:vm', owner: 'lead', order: 99497 });

  /* ---------- on the back: drawn by 007's own carry places, so nothing new is needed here ---------- */

  /* ---------- save ---------- */
  HH.on('extSave:filter', function (d) { try { d.pole16 = { broke: rec().broke | 0 }; } catch (_) {} return d; }, { id: 'lead/pole16:save', owner: 'lead', order: 99498 });
  HH.on('extLoad:after', function (d) { try { if (d && d.pole16) rec().broke = d.pole16.broke | 0; } catch (_) {} }, { id: 'lead/pole16:load', owner: 'lead', order: 99499 });

  return { LEN, CROSS, DROP, ST, has, carried, look, go, state: () => Object.assign({}, ST) };
})();
window.POLE16 = POLE16;
HH.pole16 = POLE16;
