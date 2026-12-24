/* =====================================================================================================================
   055zzzzzs HUNGRY16 (HH.hungryMen16): "The Hungry Men", Lisuna's optional mission. The script Jessie approved on
   24 December 2026: docs/scripts/lisuna/open/the-hungry-men/ (cues H01-H11), the design in docs/plans/LISUNA-POISON.md.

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
   The caves (H05-H07), the three doors (H08) and what the camp does about its dead man (H09-H11) come next; the record
   this file keeps is already the one they read.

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
    function caves(stage, view, scene, back, two) {
      /* H05-H07 are not built yet: the mouth, the descent, the pack and the cut. Until they are, the door is open and
         the record says so, and he says the one thing that is true either way. */
      two('hungry-caves', 2.6);
      return scene('Not yet', 'Oren', 'Stay at my back. Watch the ground. Don’t talk.\n\n(The way down is not built yet. He waits for you at the mouth.)', 'guard', [
        ['Wait for another day.', () => { back(); }]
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
    return { tick, play, menu, spot, state: () => ({ ...H, i01, greeted: !!greeted }) };
  }

  /* No save hook: the record lives on CAMP70, which the campaign already writes, the way CAMP70.twoSteps16 does.
     Old saves have no CAMP70.hungry16 at all, and the mission simply has not begun. */
  return { start: begin, ST, record: rec, H01, state: () => { const H = rec(); return H ? { ...H } : null; } };
})();
