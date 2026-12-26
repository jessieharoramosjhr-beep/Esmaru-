/* =====================================================================================================================
   055zzzzzs HUNGRY16 (HH.hungryMen16): "The Hungry Men", Lisuna's optional mission. The script Jessie approved on
   24 December 2026: docs/scripts/lisuna/open/the-hungry-men/ (cues H01-H11), the design in docs/plans/LISUNA-POISON.md.

   UNFINISHED, 26 Dec 2026. H01-H04 pass a stubbed test and have never been played. H05-H07 (the caves) have never been
   run and have known faults, one of which infects the wrong person. Read docs/HUNGRY-MEN-HANDOFF.md before shipping it.

   What (this file, so far): the first half of the mission, the part that happens in daylight among her own people.
     H01  Shadowing the water party, she stays low behind the man with the jug one beat longer than the water needs and
          hears what the two of them are really talking about: eight days of biscuit, and what a man would eat.
     H02  Breakfast at her mother's. Ralena says the sentence that gives her the idea - "a hungry man takes everything" -
          and Lisuna can admit where she heard it or keep it.
     H03  Oren Clay finds her on the goat path above the houses with a load on his back. He speaks first, because he has
          watched her watching the caves. He has two tools, and she takes one: ask him for the poison, or go down with
          him. One door per playthrough; he is not a shop.
     H04  The poison: cardon latex, never named ("the goats don't eat that" is both the poison and how a herder knows
          it). The favour is small on purpose: his goats and his water, or simply saying nothing. She can ask how he
          knows, and get four seconds of nothing and "I'm not going to tell you".
     H05  The cave mouth. He gives her the last free exit there - nobody is marked yet - and then goes in first. Her own
          teachers are in her head on the way down: Ivo on the pole, Nessa on the knife.
     H06  A chamber with three ways out and three of them in it. The introduction to real Pale combat, fought beside a
          man who has done it before: the same walking and the same blows as the whistle fight (POLE16, 055zzzw), and
          he calls what he sees - watch its eyes, don't fight alone, cut the bone.
     H07  The body. One cut is all she needs; a second one he will not forget. Over it she can ask how he knows what
          the flesh does, and get four or five seconds of nothing.
   The three doors (H08) and what the camp does about its dead man (H09-H11) come next; the record this file keeps is
   already the one they read.

   Why: Jessie, 24 Dec 2026: "an optional mission where lisuna can poison the crew"; "in the days where she's stalking
   them she over hears how hungry they are and takes advantage"; "I want this to [be] a choice tho, he also has poison, so
   you could ask him for poison in exchange for a favor, or you could go down to the caves with him"; "Keeping quite or
   chores"; "his shame should tell you he has killed before, you just don't know who".

   Research: [S] bizcocho (ship's biscuit) was the Castilian ration and ran out first on long crossings - the eight days
   Gil counts is the ration, not a guess (docs/ISLAND-1495.md). [S] Euphorbia canariensis, cardon: caustic latex, and the
   one green thing here that goats leave almost ungrazed (docs/PLANTS.md), which is why a herder of all people knows what
   it does. [S] the Keilan lines are checked by tools/keilan/check.cjs; the Castilian is in the voice sheet.
   [G] where Oren stands, the hour he is there, and how long he waits.

   It has to show (CLAUDE.md section 3): gameplay - one extra beat of staying low, a real choice with a cost, a favour
   that is collected later; animation - Oren under a load, the shift of it onto the wall, her own hands; dialogue - the
   lines above in Keilan with their captions, and Ralena's sentence; sound and look - the lines are her act's own hints
   and her thoughts, nothing new is invented.

   Frame rules: nothing allocated per frame (the hint strings are built once, the vectors are module constants); the goat
   path place is solved once per island and kept in the record; Oren is cast only within 90 m; the per-frame work is two
   distance checks. Saves: CAMP70.hungry16, optional, so old saves load with no mission at all.
   Owner: lead (HH.on accepts it). Index: source/main/INDEX.md.
   ===================================================================================================================== */
HH.hungryMen16 = (() => {
  const { hypot, abs, min, max, sin, cos } = Math;
  const ST = { err: null, beat: '', heard: 0, met: 0, asked: 0, spots: 0 };
  const fail = (x, w) => { ST.err = w + ': ' + String(x && x.stack || x).slice(0, 400); };
  const dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
  const rec = () => { try { return CAMP70.hungry16 || null; } catch (_) { return null; } };
  function start16() {
    try {
      return CAMP70.hungry16 || (CAMP70.hungry16 = { v: 1, heard: 0, told: '', met: 0, door: '', favour: '', poison: 0,
        caves: 0, cut: 0, seconds: 0, asked: 0, killed: 0, dosed: '', aimed: '', seen: 0, knife: 0, oren: 0, spot: null, day: 0 });
    } catch (x) { fail(x, 'start'); return null; }
  }

  /* ---------- H01: what the two of them are really saying ---------- */
  /* The water party (055zzzt) already rewards staying low behind the man with the jug: three words of Castilian and the
     hour of the raid. This is the beat after it. She has what she came for and does not move, and the talk turns to
     food. Each line holds for as long as it takes to hear it; moving out of earshot loses the rest. */
  const H01 = [
    ['Gil', 'Bizcocho para ocho días. Ocho.', 'Biscuit for eight days. Eight.'],
    ['Battista', 'Entonces carne. Lo que sea. Cabra, pescado, perro.', 'Then meat. Anything. Goat, fish, dog.'],
    ['Gil', 'Pues que cacen. O que recen.', 'Then let them hunt. Or let them pray.'],
    ['Battista', 'La fe no se come, Gil.', 'You can’t eat faith, Gil.'],
    ['Gil', 'Yo me comería la bota izquierda.', 'I’d eat my left boot.']
  ];
  const HOLD = 4.2;                                   /* seconds a half-heard line holds [G] */

  /* ---------- H03/H04: Oren on the goat path ---------- */
  const OREN_LOAD = { m: 'bundle16', hand: 'l', belt: false, off: [0, .34, -.26], rot: [.2, 0, .5], s: 1 };
  const NEAR = 7.4, SPEAK = 3.2;

  function begin(ctx, p, L, id, party, dry, reachable) {
    const H = start16(); if (!H) return null;
    const later = id === 'later16';
    let line = '', lineT = 0, who = '', i01 = 0, t01 = 0, greeted = 0, placed = 0;
    const walked = () => { try { return p.water && p.water[id === 'hunt16' ? 3 : 2] || null; } catch (_) { return null; } };
    const hour = () => (phaseOf(p.tod) * 24 + 6) % 24;
    const say = (leg, w, text, secs) => { who = w; line = text; lineT = secs || 4; if (leg) leg.hint = (w ? w + '    ' : '') + text; };

    /* Where he stands: on her own path up from the houses, far enough out that it is a meeting and not her doorway.
       Solved once for the island and kept in the record, the way the cliff watch keeps its lookout. */
    function spot() {
      if (H.spot) return H.spot;
      const from = L.start, to = L.fold || L.gate || L.spring; if (!from || !to) return null;
      const l = max(.001, dist(from, to)), ux = (to.x - from.x) / l, uz = (to.z - from.z) / l;
      for (const d of [17, 21, 14, 25, 12, 29]) for (const s of [0, 1.6, -1.6, 3.2, -3.2]) {
        const q = dry && dry(from.x + ux * d - uz * s, from.z + uz * d + ux * s);
        if (!q || q.y < SEA + 2) continue;
        if (reachable && !reachable(from, q)) continue;
        H.spot = { x: q.x, y: q.y, z: q.z, yaw: c117Yaw(from.x - q.x, from.z - q.z) }; ST.spots++; return H.spot;
      }
      H.spot = null; return null;
    }
    /* He is out with a load on the mornings after she has heard them, until she has spoken to him. */
    const orenDay = () => !later && H.heard && !H.door && dayCount >= H.heard && hour() >= 7 && hour() < 14.5;
    const orenHere = () => { try { return villagers().find(o => o.v && o.v.name === 'Oren Clay' && !o.dead) || null; } catch (_) { return null; } };
    /* The real man, not a copy of him: his own day is set aside and he waits on the path, so that talking to him,
       his approval and the island's memory are all the same Oren the round-up and the supper know. */
    function place() {
      const q = spot(); if (!q || placed === dayCount) return q;
      const e = orenHere(); if (!e) return q;
      placed = dayCount; e.v.job = null; e.v.path = null; e.v.gk = null;
      e.x = q.x; e.y = q.y; e.z = q.z; e.vx = e.vz = 0; e.yaw = q.yaw;
      return q;
    }

    function tick(dt, leg, b, held, use) {
      try {
        if (lineT > 0) { lineT -= dt; leg.hint = (who ? who + '    ' : '') + line; }
        /* H01: the beat after the water. She has the words; now she stays. */
        const w = walked();
        if (w && w.heard && !H.heard && i01 < H01.length) {
          const rear = party && party.rear;
          const close = rear && Number.isFinite(rear.x) ? dist(P, rear) : 99;
          if (close < 10 && CB.crouch) {
            t01 += dt;
            const L1 = H01[i01];
            leg.hint = L1[0] + '    “' + L1[1] + '”';
            if (t01 >= HOLD) { t01 = 0; i01++; if (i01 >= H01.length) { H.heard = dayCount; H.day = dayCount; ST.heard++; p.intel.hungry = true; return 'hungry:heard'; } }
            return '';
          }
          t01 = 0;
        }
        /* H02: breakfast, the morning after, at her mother's fire. */
        if (H.heard && !H.told && !later && L.start && hour() >= 6.5 && hour() < 11.5 && dayCount > H.heard &&
            dist(P, L.start) < 2.7 && abs(P.y - L.start.y) < 2) {
          leg.hint = 'Y / E · Eat with Mother';
          if (use) return 'hungry:breakfast';
        }
        /* H05-H07: once she has gone with him, the cave is the day. */
        if (H.phase) { const r = caveTick(dt, leg, b, held, use); if (r) return r; if (H.phase) return ''; }
        /* H03: he is on the path, and he speaks first. */
        if (orenDay()) {
          const q = place();
          if (q) {
            const d = dist(P, q);
            if (d < NEAR) {
              if (!greeted) { greeted = 1; ST.met++; say(leg, 'Oren', '“You want a Pale one. I know.”', 5); }
              else if (d < SPEAK) {
                leg.hint = 'Y / E · Speak to Oren';
                if (use) { H.met = dayCount; return 'hungry:oren'; }
              }
            } else if (greeted && d > NEAR + 6) greeted = 0;
          }
        }
      } catch (x) { fail(x, 'tick'); }
    }

    /* ---------- the scenes ---------- */
    function play(r, stage, view, back) {
      const what = r.slice(7), scene = (t, w, x, m, c) => ctx.scene(t, w, x, m, c);
      try {
        if (what === 'heard') return heard(stage, view, scene, back);
        if (what === 'oren') return oren(stage, view, scene, back);
        if (what === 'breakfast') return breakfast(stage, view, scene, back);
        if (what === 'mouth') return atMouth(stage, view, scene, back);
        if (what === 'afterFight') return afterFight(stage, view, scene, back);
        if (what === 'cut') return cutIt(stage, view, scene, back);
        if (what === 'down') return downed(stage, view, scene, back);
      } catch (x) { fail(x, 'play:' + what); back(); return; }
      back();
    }
    /* H01's last beat: her own thought, on the path home. No choice; she keeps walking. */
    function heard(stage, view, scene, back) {
      stage(h => {
        c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, 'kneel', { ...h.says('Lisuna'), look: .06 });
        view(h, 'hungry-heard', { x: P.x, y: P.y + .95, z: P.z }, 2.2, .3, P.yaw + 2.5, .1);
      }, p.tod);
      return scene('The hungry men', 'Lisuna', 'They would eat anything.\n\nEight days of biscuit between eight men, and one of them counting it out loud. The one with the jug laughed at a boot.\n\nMother says a hungry man takes everything. She says it like a warning. It is also a measurement.', 'guard', [
        ['Go home.', () => { back(); }]
      ]);
    }
    /* H02: breakfast. Ralena's sentence, and whether Lisuna says where she heard it. */
    function breakfast(stage, view, scene, back) {
      const q = HH.birthday16.clearing(L.start);
      stage(h => {
        c117Cast('Lisuna', q.x - .58, q.y, q.z, -Math.PI / 2, 'watch', { ...h.says('Lisuna') });
        c117Cast('Mira Vale', q.x + .58, q.y, q.z, Math.PI / 2, 'watch', { ...h.says('Ralena') });
        view(h, 'hungry-breakfast', { x: q.x, y: q.y + 1.35, z: q.z }, 2.7, .18, .31, .15);
      }, p.tod);
      const done = k => { H.told = k; back(); };
      return scene('Meat', 'Ralena', 'Meat. They want meat.\n\nA hungry man takes everything.\n\nShe says it to the fire, not to me. Then she looks up and waits, the way she waits when she already knows.', 'grief', [
        ['“I was close enough to hear them say it.”', () => {
          stage(h => {
            c117Cast('Lisuna', q.x - .58, q.y, q.z, -Math.PI / 2, 'watch', { ...h.says('Lisuna') });
            c117Cast('Mira Vale', q.x + .58, q.y, q.z, Math.PI / 2, 'watch', { ...h.says('Ralena') });
            view(h, 'hungry-breakfast2', { x: q.x, y: q.y + 1.35, z: q.z }, 2.3, .14, .31, .12);
          }, p.tod);
          scene('Meat', 'Ralena', 'I want to know why you were close enough to hear it.', 'grief', [['Say nothing.', () => done('truth')]]);
        }],
        ['Say nothing.', () => done('kept')]
      ]);
    }
    /* H03 and H04: his two tools, the favour, and the question she can ask. */
    function oren(stage, view, scene, back) {
      const q = H.spot || { x: P.x, y: P.y, z: P.z };
      const two = (key, k) => stage(h => {
        c117Cast('Oren Clay', q.x, c117Gy(q.x, q.z), q.z, c117Yaw(P.x - q.x, P.z - q.z), 'watch', { ...h.says('Oren'), held: OREN_LOAD });
        c117Cast('Lisuna', P.x, P.y, P.z, c117Yaw(q.x - P.x, q.z - P.z), 'watch', { ...h.says('Lisuna'), look: -.05 });
        view(h, key, { x: (P.x + q.x) / 2, y: (P.y + c117Gy(q.x, q.z)) / 2 + 1.35, z: (P.z + q.z) / 2 }, k || 3.1, .2, c117Yaw(q.x - P.x, q.z - P.z) + Math.PI / 2, .25, 2);
      }, p.tod);
      two('hungry-oren');
      return scene('Two tools', 'Oren', 'They don’t hide at night. They hide in the dark.\n\nHe says it the way another man would say where the water is. The load stays on his back while he talks, as if he means to walk on.\n\nI have two tools. You take one.', 'guard', [
        ['“Give me the poison.”', () => poison(stage, view, scene, back, two)],
        ['“Take me down there.”', () => { H.door = 'caves'; H.caves = 1; ST.beat = 'caves'; caves(stage, view, scene, back, two); }],
        ['Walk away.', () => { H.door = ''; H.met = 0; back(); }]
      ]);
    }
    function poison(stage, view, scene, back, two) {
      H.door = 'poison'; H.poison = 1; ST.beat = 'poison';
      two('hungry-poison', 2.4);
      return scene('The goats don’t eat that', 'Oren', 'He puts the load down for this. There is a cut stem in his hand, wrapped in a rag, and the milk of it has gone the colour of old bone.\n\nThe goats don’t eat that.\n\nHe won’t die quietly.', 'fear', [
        ['“What do you want for it?”', () => {
          two('hungry-favour', 2.4);
          scene('A favour', 'Oren', 'He looks at the houses below us before he answers, which is how I know he has thought about it.', 'guard', [
            ['Chores: his goats, his water.', () => { H.favour = 'chores'; H.oren = (H.oren | 0) + 1; ask(stage, view, scene, back, two); }],
            ['Keep quiet.', () => { H.favour = 'silence'; ask(stage, view, scene, back, two); }]
          ]);
        }]
      ]);
    }
    /* The shame happens on both routes. Four seconds of nothing, then one line. */
    function ask(stage, view, scene, back, two) {
      two('hungry-ask', 1.9);
      return scene('How do you know?', 'Lisuna', 'How do you know? The goats don’t know this. You do.', 'guard', [
        ['Wait.', () => {
          H.asked = 1; ST.asked++;
          two('hungry-shame', 1.7);
          scene('How do you know?', 'Oren', 'Nothing. Long enough that I hear the goats on the slope above us, and a bird, and the load creak when he shifts it.\n\nHe is not deciding whether to tell me. He is waiting for me to stop asking.\n\nI’m not going to tell you.', 'grief', [
            ['Take the poison.', () => { H.seconds = 1; done(back); }]
          ]);
        }],
        ['Say nothing and take it.', () => { done(back); }]
      ]);
    }
    /* ---------- H05-H07: down with him ---------- */
    /* Where the island put its caves (055zzr): the mouth nearest the village, the tube behind it, and the first
       chamber. No cave is dug for this mission; if this island has none, he says so and the door closes. */
    function mouth() {
      try {
        const C = typeof CAVES16 !== 'undefined' && CAVES16.on ? CAVES16 : null; if (!C || !C.mouths.length) return null;
        let best = null, bd = 1e9;
        for (const m of C.mouths) { const d = hypot(m.x - L.start.x, m.z - L.start.z); if (d < bd) { bd = d; best = m; } }
        return best;
      } catch (x) { fail(x, 'mouth'); return null; }
    }
    function chamberOf(m) { try { return CAVES16.chambers[m.chamber] || null; } catch (_) { return null; } }
    /* The way in: the entrance tube's own points, walked backwards from the chamber to the mouth. */
    function route(m) {
      try {
        const C = CAVES16, t = C.tubes.find(t2 => t2.tag === 'entrance' && t2.b === m.chamber) ||
          C.tubes.find(t2 => t2.tag === 'entrance' && t2.a === m.chamber);
        if (!t) return [];
        const pts = t.b === m.chamber ? t.pts : t.pts.slice().reverse();
        return pts.map(q => ({ x: q[0] + .5, y: q[2] + 1.02, z: q[1] + .5 }));
      } catch (x) { fail(x, 'route'); return []; }
    }

    const PALE_POSE = ['gnaw16', 'tied16', 'hear16'];
    function wake(ch, n) {
      const out = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.2832 + .4, r = 3.4 + i * .9;
        const x = ch.x + sin(a) * r, z = ch.z + cos(a) * r;
        out.push({ name: 'Pale' + (i + 1), x, y: ch.f + 1.02, z, yaw: a + Math.PI, v: 0, anim: 0, path: null, pi: 0, plan: 0,
          tx: 0, tz: 0, still: 0, hp: 7 + i, stun: 0, wind: 0, cool: 1.4 + i * .8, down: 0, rush: 0, woke: 0, pose: PALE_POSE[i % 3] });
      }
      return out;
    }

    /* One fight, three of them, and a man beside her who has done it before. The walking is the whistle fight's
       (HH.whistleMove16) and the blows are POLE16's, so there is one model for both, not two. */
    const F = { on: false, t: 0, hp: 4, max: 4, stam: 100, top: 100, rate: 1, guard: false, prev: [], pale: [], oren: null,
      note: '', noteT: 0, said: 0, down: 0, killed: 0, bitten: 0, ch: null };
    function fightStart(ch) {
      const wind = HH.openBody16 && HH.openBody16.fight ? HH.openBody16.fight(p) : { top: 100, rate: 1 };
      F.on = true; F.t = 0; F.hp = 4; F.max = 4; F.stam = wind.top; F.top = wind.top; F.rate = wind.rate;
      F.guard = false; F.pale = wake(ch, 3); F.killed = 0; F.bitten = 0; F.said = 0; F.note = ''; F.noteT = 0; F.ch = ch;
      F.oren = { name: 'Oren Clay', x: P.x - sin(P.yaw) * 1.4, y: P.y, z: P.z - cos(P.yaw) * 1.4, yaw: P.yaw, v: 0, anim: 0,
        path: null, pi: 0, plan: 0, tx: 0, tz: 0, still: 0, hp: 14, stun: 0, wind: 0, cool: 1.1, down: 0, target: null };
    }
    const alive = () => F.pale.filter(m => m.down <= 0);
    function struck16(B) { try { HH.pole16.act.find(B, alive(), hurt); } catch (x) { fail(x, 'struck'); } }
    function hurt(m, d) {
      m.hp -= 2.2; m.stun = .45;
      try { CBS.blunt(); } catch (_) {}
      if (m.hp <= 0) { m.down = 1e9; F.killed++; note(F.killed === 1 ? 'It goes down and does not get up. It had a face.' : ''); }
    }
    const note = (t, secs) => { if (t) { F.note = t; F.noteT = secs || 4; } };
    function say16(leg, text, secs) { say(leg, 'Oren', text, secs); }

    function fightTick(dt, leg, b, held) {
      const W = HH.pole16 && HH.pole16.act, pole = !!(W && W.ready), pr = F.prev, M = HH.whistleMove16;
      const press = (i, k) => (!!b[i] || held.has(k)) && !pr[i];
      const strike = press(7, 'KeyF'), sweep = press(2, 'KeyX');
      F.guard = !!b[6] || held.has('ShiftLeft');
      for (let i = 0; i < 16; i++) pr[i] = !!b[i] || (i === 7 && held.has('KeyF')) || (i === 2 && held.has('KeyX'));
      F.t += dt; leg.noPin = true; leg.target = null;
      F.stam = min(F.top, F.stam + dt * (F.guard ? 2 : 12) * F.rate);
      if (W) W.guard(true, F.guard);
      if ((strike || sweep) && W && !W.busy) {
        const kind = pole ? (sweep ? 'sweep' : 'jab') : (sweep ? 'kick' : 'strike'), B = W.BLOWS[kind];
        if (F.stam >= B.stam && W.swing(kind, struck16)) F.stam -= B.stam;
      }
      /* What he calls out, in the order the script has it. */
      if (!F.said && F.t > .4) { F.said = 1; say16(leg, '“Pale ones. Fight!”', 3); }
      else if (F.said === 1 && F.t > 4) { F.said = 2; say16(leg, '“Watch its eyes. It’s coming.”', 3.4); }
      else if (F.said === 2 && F.t > 10 && alive().length > 1) { F.said = 3; say16(leg, '“Don’t fight alone! Fight as two!”', 3.4); }
      else if (F.said === 3 && F.t > 17) { F.said = 4; say16(leg, '“Cut the bone. Don’t cut the mouth.”', 3.6); }
      for (const m of F.pale) {
        if (m.down > 0) { m.v = 0; continue; }
        if (m.stun > 0) { m.stun -= dt; m.v = 0; continue; }
        const d = hypot(m.x - P.x, m.z - P.z), dO = F.oren ? hypot(m.x - F.oren.x, m.z - F.oren.z) : 99;
        const onHer = d <= dO + .6;
        const t = onHer ? P : F.oren;
        m.yaw = c117Yaw(t.x - m.x, t.z - m.z);
        const dt2 = onHer ? d : dO;
        if (dt2 > 1.35 && !m.wind) { if (M) M.go(m, t.x, t.y, t.z, 2.9, dt); }
        else m.v = 0;
        if (m.wind > 0) { m.wind -= dt; if (m.wind <= 0) bite(m, dt2, onHer); }
        else if ((m.cool -= dt) <= 0 && dt2 < 1.7) { m.wind = .42; m.cool = 1.9 + Math.random(); }
      }
      /* He is not a bodyguard and he is not a spectator: he takes the nearest one off her when he can. */
      const O = F.oren;
      if (O) {
        if (O.stun > 0) O.stun -= dt;
        else {
          let best = null, bd = 1e9;
          for (const m of alive()) { const d = hypot(m.x - O.x, m.z - O.z); if (d < bd) { bd = d; best = m; } }
          O.target = best;
          if (best) {
            O.yaw = c117Yaw(best.x - O.x, best.z - O.z);
            if (bd > 1.6) { if (M) M.go(O, best.x, best.y, best.z, 2.5, dt); }
            else { O.v = 0; if ((O.cool -= dt) <= 0) { O.cool = 1.5 + Math.random() * .6; best.hp -= 2; best.stun = .5; if (best.hp <= 0) { best.down = 1e9; F.killed++; } } }
          }
        }
      }
      if (F.noteT > 0) F.noteT -= dt;
      leg.goal = 'Lisuna  ' + max(0, F.hp) + '/' + F.max + '   ·   Stamina ' + Math.floor(F.stam) + '   ·   ' + alive().length + ' of them';
      if (lineT <= 0) leg.hint = F.noteT > 0 ? F.note : pole ? 'LT · Guard    RT · Stab    X · Sweep the pole' : 'LT · Guard    RT · Strike    X · Kick';
      if (F.hp <= 0) { F.on = false; return 'hungry:down'; }
      if (!alive().length) { F.on = false; H.killed = (H.killed | 0) + F.killed; return 'hungry:afterFight'; }
    }
    /* A bite is not a scratch: it is her own course, and nobody in the village will know for a day. */
    function bite(m, d, onHer) {
      if (!onHer) { if (F.oren && Math.random() < .5) F.oren.stun = .5; return; }
      if (d > 1.9) return;
      const W = HH.pole16 && HH.pole16.act;
      if (F.guard && F.stam >= 20) { F.stam -= 20; m.stun = .6; if (W) W.parry(); try { CBS.blunt(); } catch (_) {} if (HH.closeCombat) HH.closeCombat.pulse(.35, .4, 90); return; }
      F.hp -= 1; try { CBS.slash(); } catch (_) {}
      if (HH.closeCombat) HH.closeCombat.pulse(.8, .9, 160);
      if (!F.bitten && Math.random() < .45) {
        F.bitten = 1; H.bitten = dayCount; p.flags.bitten16 = 1;
        note('Its teeth went through the cloth. I can feel where.', 6);
        try { if (typeof PALEBITE16 !== 'undefined') PALEBITE16.bite(P, 'a Pale one in the Keeping', 'the caves'); } catch (_) {}
      }
    }

    /* The cave legs, run from the open day's own walk: to the mouth, down the tube, the fight, and out. */
    function caveTick(dt, leg, b, held, use) {
      const m = mouth(); if (!m) return;
      const ph = H.phase || '';
      if (ph === 'tomouth') {
        leg.noPin = false; leg.target = { x: m.x + .5, y: m.f, z: m.z + .5 };
        leg.goal = 'Go down to the caves with Oren';
        if (lineT <= 0) leg.hint = 'The mouth is above the old terraces     ↓ / P · Plans';
        if (hypot(P.x - m.x - .5, P.z - m.z - .5) < 4.5) { H.phase = 'mouth'; return 'hungry:mouth'; }
        return;
      }
      if (ph === 'down') {
        const path = route(m), end = path.length ? path[path.length - 1] : null;
        leg.noPin = false; leg.target = end || { x: m.x + .5, y: m.f, z: m.z + .5 };
        leg.goal = 'Stay at his back';
        if (lineT <= 0) leg.hint = 'Follow Oren down     The pole takes the drops';
        /* Her teachers, where the ground first goes away under her. */
        if (!H.taught16 && end && hypot(P.x - end.x, P.z - end.z) < 26) { H.taught16 = 1; say(leg, 'Ivo', '“Hold it with both hands.”', 4); }
        else if (H.taught16 === 1 && end && hypot(P.x - end.x, P.z - end.z) < 16) { H.taught16 = 2; say(leg, 'Nessa', '“Hold it quietly. Close your hand.”', 4); }
        const ch = chamberOf(m);
        if (ch && hypot(P.x - ch.x, P.z - ch.z) < max(ch.rx, ch.rz)) { H.phase = 'pack'; fightStart(ch); say(leg, 'Oren', '“Wait.”', 1.6); }
        return;
      }
      if (ph === 'pack' && F.on) return fightTick(dt, leg, b, held);
      if (ph === 'cut') {
        const q = H.body16;
        leg.noPin = false; leg.target = q;
        if (q && hypot(P.x - q.x, P.z - q.z) < 2.2) {
          leg.hint = H.cut ? 'Y / E · Cut again' : 'Y / E · Cut what you came for';
          if (use) return 'hungry:cut';
        } else leg.goal = 'The one that went down first';
        return;
      }
    }

    function caves(stage, view, scene, back, two) {
      const m = mouth();
      if (!m) {   /* no cave on this island: he will not pretend there is one */
        two('hungry-nocave', 2.4);
        return scene('Not from here', 'Oren', 'He looks north, at the rock above the terraces, and shakes his head once. Whatever he knows the way to is not on this side of the island.', 'guard', [
          ['Ask for the poison instead.', () => poison(stage, view, scene, back, two)],
          ['Leave it.', () => { H.door = ''; H.met = 0; back(); }]
        ]);
      }
      H.phase = 'tomouth'; p.route = 'caves16';
      two('hungry-caves', 2.6);
      return scene('They hide in the dark', 'Oren', 'He takes the load off and leaves it against the wall, which is how I know he means today.\n\nStay at my back. Watch the ground. Don’t talk.', 'guard', [
        ['Go with him.', () => { back(); }]
      ]);
    }
    /* H05 at the mouth: the last way out that costs her nothing. */
    function atMouth(stage, view, scene, back) {
      const m = mouth(), q = { x: m.x + .5, y: m.f, z: m.z + .5 };
      stage(h => {
        c117Cast('Oren Clay', q.x, c117Gy(q.x, q.z), q.z, c117Yaw(P.x - q.x, P.z - q.z), 'watch', { ...h.says('Oren') });
        c117Cast('Lisuna', P.x, P.y, P.z, c117Yaw(q.x - P.x, q.z - P.z), 'watch', { ...h.says('Lisuna') });
        view(h, 'hungry-mouth', { x: (P.x + q.x) / 2, y: (P.y + q.y) / 2 + 1.3, z: (P.z + q.z) / 2 }, 3.4, .22, c117Yaw(q.x - P.x, q.z - P.z) + 1.4, .3, 2);
      }, p.tod);
      return scene('The Keeping', 'Oren', 'They’re ancestors. They aren’t Pale ones.\n\nHe says it standing in the cold air coming out of the hole, with his hand flat on the rock beside it, the way you touch a door in someone else’s house.\n\nThis is the Keeping. Nobody comes down here.\n\nWait. That’s a broken Keeping. Do you know that?', 'fear', [
        ['“I know.”', () => { H.phase = 'down'; H.caves = 2; back(); }],
        ['Turn back. Nothing has been broken yet.', () => { H.phase = ''; H.door = ''; p.route = ''; back(); }]
      ]);
    }
    /* H06's end and H07: the body, the cut, and the question she can ask over it. */
    function afterFight(stage, view, scene, back) {
      const ch = F.ch || chamberOf(mouth()) || { x: P.x, z: P.z, f: P.y };
      const dead = F.pale.find(m2 => m2.down > 0) || { x: ch.x + 1.4, y: ch.f + 1.02, z: ch.z + 1.4, yaw: 0 };
      H.body16 = { x: dead.x, y: dead.y, z: dead.z };
      H.phase = 'cut';
      stage(h => {
        c117Cast('Pale1', dead.x, dead.y, dead.z, dead.yaw, 'lie', { pale: { uid: 901, k: ['tilt'] }, age: 34 });
        c117Cast('Oren Clay', dead.x + 1.1, c117Gy(dead.x + 1.1, dead.z - .6), dead.z - .6, c117Yaw(dead.x - 1.1 - dead.x, 0) || 0, 'watch', { ...h.says('Oren') });
        c117Cast('Lisuna', P.x, P.y, P.z, c117Yaw(dead.x - P.x, dead.z - P.z), 'watch', { ...h.says('Lisuna'), look: -.2 });
        view(h, 'hungry-after', { x: dead.x, y: dead.y + 1.1, z: dead.z }, 3.2, .3, P.yaw + 1.2, .35, 2);
      }, p.tod);
      const t = F.bitten ? '\n\nMy sleeve is wet. I am not going to look at it while he is watching.' : '';
      return scene('I killed an ancestor', 'Lisuna', 'It stops moving and the sound in the chamber goes out like a lamp.\n\nSomebody carried this one down here and said the words over it. Somebody waited for it to be called home.\n\nI killed an ancestor.' + t, 'grief', [
        ['Go to the body.', () => { back(); }]
      ]);
    }
    function cutIt(stage, view, scene, back) {
      const q = H.body16 || { x: P.x, y: P.y, z: P.z };
      const frame = (key, k) => stage(h => {
        c117Cast('Pale1', q.x, q.y, q.z, 0, 'lie', { pale: { uid: 901, k: ['tilt'] }, age: 34 });
        c117Cast('Lisuna', q.x - .7, c117Gy(q.x - .7, q.z), q.z, c117Yaw(q.x - (q.x - .7), 0) || 0, 'kneel', { ...h.says('Lisuna'), look: -.3 });
        c117Cast('Oren Clay', q.x + 1.2, c117Gy(q.x + 1.2, q.z + .5), q.z + .5, c117Yaw(q.x - (q.x + 1.2), 0) || Math.PI, 'watch', { ...h.says('Oren') });
        view(h, key, { x: q.x, y: q.y + .9, z: q.z }, k || 2.4, .22, 1.1, .3, 2);
      }, p.tod);
      const second = (H.cut | 0) >= 1;
      frame(second ? 'hungry-cut2' : 'hungry-cut');
      if (second) {
        H.cut = 2; H.seconds = (H.seconds | 0) + 1;
        try { giveItem('palemeat16', 1); } catch (_) {}
        return scene('I said one', 'Oren', 'I said one.', 'fear', [
          ['“I know.”', () => { out(stage, view, scene, back); }]
        ]);
      }
      H.cut = 1;
      try { giveItem('palemeat16', 1); } catch (_) {}
      try { if (typeof HH.killMemory16 !== 'undefined' && HH.killMemory16.cut) HH.killMemory16.cut('pale'); } catch (_) {}
      H.knife = 1;                                    /* and it stays on the blade until she washes it (H09, Nessa) */
      return scene('The flesh is foul', 'Oren', 'The flesh is foul. A man ate it. He died.\n\nHe says it the way he said the thing about the goats, and then he stops, because he can hear it himself.\n\nThat was a person.', 'grief', [
        ['“How do you know that?”', () => {
          H.asked = 1; ST.asked++;
          frame('hungry-cut-ask', 2);
          scene('How do you know that?', 'Oren', 'Four seconds. Five. Water somewhere behind us, and the lamp, and nothing from him at all.\n\nI’m not going to tell you.\n\nHe has killed somebody. I know that much. I don’t know who.', 'grief', [
            ['Take a second cut.', () => cutIt(stage, view, scene, back)],
            ['Climb out.', () => out(stage, view, scene, back)]
          ]);
        }],
        ['Take a second cut.', () => cutIt(stage, view, scene, back)],
        ['Climb out.', () => out(stage, view, scene, back)]
      ]);
    }
    function out(stage, view, scene, back) {
      H.phase = ''; H.caves = 3; p.route = '';
      stage(h => {
        c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, 'watch', { ...h.says('Lisuna'), look: .1 });
        view(h, 'hungry-out', { x: P.x, y: P.y + 1.2, z: P.z }, 2.6, .3, P.yaw + 2.2, .2);
      }, p.tod);
      return scene('Don’t tell anyone', 'Oren', 'I carried it down. I didn’t look at it.\n\nAt the mouth he puts his hand flat on the rock again, on the way out this time.\n\nDon’t tell anyone. Don’t tell your mother.', 'guard', [
        ['Say nothing.', () => { back(); }]
      ]);
    }
    /* She went down and did not come up: the fight is lost, and she wakes at the mouth with the day gone. */
    function downed(stage, view, scene, back) {
      H.phase = ''; p.route = ''; F.on = false;
      const again = () => { H.phase = 'down'; p.route = 'caves16'; back(); };
      stage(h => {
        c117Cast('Lisuna', P.x, P.y, P.z, P.yaw, 'kneel', { ...h.says('Lisuna') });
        view(h, 'hungry-down', { x: P.x, y: P.y + .9, z: P.z }, 2.2, .35, P.yaw + 2.6, .2);
      }, p.tod);
      return scene('Mission failed · The Keeping', 'Lisuna', 'He got a hand under my arm and pulled, and the rest of it is the floor and the sound they make.\n\nHe carried me up. He did not say anything on the way.', 'grief', [
        ['Go down again.', again],
        ['Leave it for today.', () => { back(); }]
      ]);
    }

    function done(back) {
      try { if (H.favour === 'chores') p.flags.orenFavour16 = 1; } catch (_) {}
      back();
    }

    /* In her plans: where he is, once she has met him and has not taken a door. */
    function menu(choices, back) {
      try {
        if (orenDay() && greeted && H.spot) choices.push(['Go back to Oren on the goat path', () => { p.route = 'oren16'; back(); }]);
      } catch (x) { fail(x, 'menu'); }
    }
    /* The people who are only in the cave: him, and whatever is still standing. Drawn from the day's own frame, within
       sight only; the village never knows about them. */
    function draw() {
      try {
        if (!H.phase) return;
        if (H.phase === 'pack' && F.on) {
          for (const m of F.pale) {
            if (hypot(m.x - P.x, m.z - P.z) > 42) continue;
            c117Cast(m.name, m.x, m.y, m.z, m.yaw, m.down > 0 ? 'lie' : m.wind > 0 ? 'bite16' : m.v > .1 ? 'walk' : m.pose,
              { pale: { uid: 900 + F.pale.indexOf(m), k: ['tilt'] }, age: 30 + F.pale.indexOf(m) * 7, anim: m.anim, mvf: min(1, m.v / 3) });
          }
        }
        const O = F.oren;
        if (O && (H.phase === 'pack' || H.phase === 'cut') && hypot(O.x - P.x, O.z - P.z) < 42)
          c117Cast('Oren Clay', O.x, O.y, O.z, O.yaw, O.v > .1 ? 'walk' : 'watch', { anim: O.anim, mvf: min(1, O.v / 3), talk: lineT > 0 && who === 'Oren' });
        if (H.phase === 'cut' && H.body16 && hypot(H.body16.x - P.x, H.body16.z - P.z) < 42)
          c117Cast('Pale1', H.body16.x, H.body16.y, H.body16.z, 0, 'lie', { pale: { uid: 901, k: ['tilt'] }, age: 34 });
      } catch (x) { fail(x, 'draw'); }
    }
    return { tick, draw, play, menu, spot, mouth, fight: () => F, state: () => ({ ...H, i01, greeted: !!greeted, fight: F.on, pale: F.pale.length, killed: F.killed, hp: F.hp }) };
  }

  /* No save hook: the record lives on CAMP70, which the campaign already writes, the way CAMP70.twoSteps16 does.
     Old saves have no CAMP70.hungry16 at all, and the mission simply has not begun. */
  return { start: begin, ST, record: rec, H01, state: () => { const H = rec(); return H ? { ...H } : null; } };
})();
