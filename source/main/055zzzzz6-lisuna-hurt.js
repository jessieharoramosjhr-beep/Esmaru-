/* =====================================================================================================================
   055zzzzz6 HURT16 (HH.hurt16): Lisuna feels what she walks into, and you hear it.
   Jessie, 23 Dec 2026: make sure her voice lines are wired to when she gets hurt on the plants, "because I feel like I never
   hear her make any noise whenever she scrapes herself".
   Why she was silent: the spines, the burning milk, the sharp rushes and the scraping rocks (055zg, 036) run in the founder's
   own loop, which stands still while her act plays, and the voice wired to them is his (055zjv, 055zzt). Her recorded clips for
   being hurt (055zzzj) had nothing that called them in her act.
   What, while Lisuna is the one you play:
     - The founder's own rules (source/coast-hazards.js), with marks of her own. His body and his save (coast113) stay as they
       were. A cardon scratches her and its milk burns on; spiny rush and the low spines of a young palm prick her shins and
       slow her; the bristles of the tajinaste itch; wet rock scrapes her on the way out of the sea; she is barefoot, so an
       urchin in the shallows makes her limp; a long drop hurts by how far it was.
     - Her health falls a little, never far enough to end the chapter: the story decides about her life, not a plant.
   Shown:
     - Voice: her recordings, in Keilan. "Nesh!" when she runs into a cardon and "Nehus..." (bad) as the milk begins to burn;
       a wince or a gasp for spines and scrapes; a groan when she keeps wading through the same rushes; strained breath while
       the milk goes on burning. Every new contact is heard, at least 4.5 s apart, and never the same clip twice running.
       Crouched she keeps it to a wince. In the crawl from the landing she makes no sound at all: the men would hear.
     - Lens: a short flinch toward the side it came from, a dip while she limps. None of it under Reduce Motion.
     - Pad: one short pulse. Sound: a dry scratch, or skin on rock.
     - Dialogue: her own thought the first time each day, and the family see it: Mother at the grinding stone, Ivo at the pools.
     - The plant she pushed through shakes. A grown cardon is a wall of stems: it stops her.
   Water eases the milk but does not take it off. [S, excerpt] Poison control: water alone does not clear spurge sap
   (poison.org). [S, excerpt] The cardon's latex is caustic and sticky, with eye burns recorded in the islands' hospitals
   (ULPGC repository; the page itself could not be opened). [G] How long it burns here, and how much each thing hurts.
   Research and gaps: docs/PLANTS.md, "When a plant hurts Lisuna".
   Hooks: updatePlayer (her loop, 055zzzb, calls it; nothing here runs for the founder), damagePlayer ('fall'), g119Walk,
   HH.firstBody16.apply (last in her lens), HH.openBody16.start and offer.
   Save: prep16.hurt16 = {spines, skin, told}, optional; an old save never has it.
   Frame rules: the plants are looked at 5 times a second, and only while she walks; nothing is made per frame.
   ===================================================================================================================== */
HH.hurt16 = (() => {
  const R = typeof CoastHazards !== 'undefined' ? CoastHazards : null;
  const FLOOR = 30, GAP = 4.5, CLEAR = 1.2;            // the health a plant leaves her with; seconds between cries; seconds clear of a plant before it is new again
  const EVERY = { cardon: 6, rush: 2.6, palm: 2.8, taj: 5 };   // how often staying in it hurts again (055zg's own numbers for rush, palm and tajinaste)
  const CARDON_W = [.14, .32, .72, 1.12, 1.55];        // how wide the drawn clump stands at each age (055zzzzz4)
  const TIMED = ['burn', 'prick', 'itch', 'slow', 'limp', 'sting', 'scratch', 'scrape', 'spine'];
  const THINK = {
    cardon: 'The milk is on my arm and it burns. I can’t touch my eyes now.',
    water: 'The water thins it. It doesn’t take it off.',
    rush: 'The rushes go straight into my shins.',
    palm: 'The young palms keep their spines low, right where my legs are.',
    taj: 'It leaves its little hairs on me. They itch.',
    scrape: 'The rock takes the skin off my knee.',
    urchin: 'An urchin. I can feel the spines when I put my foot down.',
    fall: 'That was too far to drop.',
    ankle: 'My ankle doesn’t want my weight.'
  };
  const touch = {}; for (const k in EVERY) touch[k] = { at: -99, from: -99, hit: -99 };
  const M = { on: false, her: R ? R.blank() : null, t: 0, acc: 0, live: 0, cries: 0, last: '', said: -99, plant: -99, groan: -99, breath: -99, warm: -99,
    kick: 0, kickAt: -9, side: 1, hits: 0, hurt: 0, quiet: 0, log: [], err: null };
  const next = { key: '', at: 0 };
  let mine = false, body = null, prep = null, wasWet = false;
  const mute = () => { const c = HH.landingCrawl16?.state?.phase; return c === 'crawl' || c === 'held'; };   // 055zzzzz: on her belly from the tide line, with the men near
  const low = () => typeof CB !== 'undefined' && !!CB.crouch;
  /* she is the one you play, and her act is running */
  function hers() {
    if (!R || !HH.islandNight?.active || !document.body.classList.contains('lisuna16')) return false;
    try { return playerDNA()?.castId === 'orig.lisuna'; } catch (_) { return false; }
  }
  function note(what) { M.log.push(what); if (M.log.length > 24) M.log.shift(); }

  /* ---------- her voice ---------- */
  function cry(key, now) {
    const v = HH.lisunaVoice; if (!v || mute()) { M.quiet++; return false; }
    if (!now && M.t - M.said < GAP) return false;
    if (low() && key !== 'hurt_severe') key = 'hurt_plant';
    if (key === M.last && !low()) key = key === 'hurt_minor' ? 'hurt_stab' : 'hurt_minor';
    if (!v.cue(key, true)) return false;
    M.said = M.t; M.last = key; M.cries++; note(key); return true;
  }
  const later = (key, s) => { next.key = key; next.at = M.t + s; };
  function plantCry(k, fresh, inFor) {
    if (k === 'taj') return;                           // an itch is no cry
    if (fresh && k === 'cardon') { if (cry('hurt_stab')) { M.plant = M.t; later('hurt_plant', 2.3); if (M.t - M.breath > 60) { M.breath = M.t; HH.lisunaVoice.load?.('pain_persistent'); } } return; }
    if (fresh) { const first = M.t - M.plant > 25; if (cry(first ? 'hurt_plant' : M.last === 'hurt_minor' ? 'hurt_stab' : 'hurt_minor') && first) M.plant = M.t; return; }
    if (inFor > 9 && M.t - M.groan > 40 && cry('hurt_repeated')) M.groan = M.t;
  }

  /* ---------- what it does to her ---------- */
  function think(key) {
    if (!prep || !body?.think) return;
    const h = prep.hurt16 ??= { spines: 0, skin: 0, told: {} }; h.told ??= {};
    if (h.told[key]) return; h.told[key] = 1; body.think(THINK[key]);
  }
  function flinch(k, x, z) {
    M.kick = k; M.kickAt = performance.now();
    if (x !== undefined) M.side = Math.cos(P.yaw) * (x - P.x) - Math.sin(P.yaw) * (z - P.z) > 0 ? 1 : -1;
    if (S.haptics !== false && typeof rumble === 'function') try { rumble(.2 + .4 * k, .35 * k, 70 + 90 * k); } catch (_) {}
  }
  function wound(n) { if (n > 0 && P.hp > FLOOR) { const b = P.hp; P.hp = Math.max(FLOOR, P.hp - n); M.hurt += b - P.hp; } }
  function take(r) {
    if (!r) return; const h = M.her; M.hits++;
    for (let i = 0; i < TIMED.length; i++) { const k = TIMED[i]; if (r[k] > h[k]) h[k] = r[k]; }
    wound(r.hp); if (r.stam) P.stam = Math.max(0, P.stam - r.stam);
    if (prep) { const m = prep.hurt16 ??= { spines: 0, skin: 0, told: {} }; if (r.scratch || r.prick || r.spine) m.spines = (m.spines || 0) + 1; else if (r.scrape) m.skin = (m.skin || 0) + 1; }
  }
  /* where the spines are */
  function contact(k, f, moving) {
    const c = touch[k], fresh = M.t - c.at > CLEAR; if (!moving && !(k === 'cardon' && fresh)) { if (!fresh) c.at = M.t; return; }
    if (fresh) c.from = M.t; c.at = M.t;
    if (fresh || M.t - c.hit >= EVERY[k]) {
      const first = k === 'cardon' && M.t - c.hit > 30; c.hit = M.t; note(k + (fresh ? '' : '+'));
      take(k === 'cardon' ? R.plantHit('cardon', 'bump', { sinceScratch: first ? 99 : 0 }) : k === 'rush' ? R.plantHit('rush', 'walk', { wet: true }) : k === 'palm' ? R.plantHit('palm', 'push', { young: true }) : R.plantHit('tajinaste', 'brush', {}));
      if (fresh) { flinch(k === 'cardon' ? 1 : k === 'taj' ? .25 : .6, f.x, f.z); try { noiseHit(k === 'cardon' ? .07 : .05, k === 'taj' ? .025 : .06, 2400); } catch (_) {} think(k); }
      try { if (typeof F119 !== 'undefined' && f.id != null) F119.shake.set(f.id, performance.now() / 1000); } catch (_) {}
    }
    plantCry(k, fresh, M.t - c.from);
  }
  function youngPalm(f) {
    if (R.youngPalm(f)) return true;
    if ((f.k === 'palm' || f.kind === 'palm') && f.day != null && typeof PlantLifeRules !== 'undefined' && typeof PL !== 'undefined') { const n = PlantLifeRules.stage('palm', Math.max(0, (PL.ecoDay || 0) - f.day), 0).name; return n === 'seedling' || n === 'sapling' || n === 'young'; }
    return false;
  }
  /* the founder's rule is .62 of its size and a bit; a grown clump is drawn wider than that, and she must feel it where she sees it */
  function cardonR(f) {
    let r = .62 * (f.s || 1) + .3;
    try { const q = plFloraDress(f); if (q && !q.hide && /^cardS\d/.test(q.mesh)) r = Math.max(r, CARDON_W[+q.mesh[5]] * q.sx + .16); } catch (_) {}
    return r;
  }
  /* a grown clump is a wall of stems: she can lean into its edge and no further */
  const wall = { x: 0, z: 0, r: 0 };
  function hold() {
    if (!wall.r) return; const dx = P.x - wall.x, dz = P.z - wall.z, d = Math.hypot(dx, dz); if (d >= wall.r || d < .02) return;
    const k = (wall.r - d) / d, x = P.x + dx * k, z = P.z + dz * k; if (coll(x, P.y + .05, z, P.hw, P.h)) return;
    P.x = x; P.z = z; const v = (P.vx * dx + P.vz * dz) / d; if (v < 0) { P.vx -= dx / d * v; P.vz -= dz / d * v; }
  }
  function look(list, moving) {
    let near = false;
    for (let i = 0; i < list.length; i++) {
      const f = list[i]; if (!f) continue; const dx = f.x - P.x, dz = f.z - P.z, d2 = dx * dx + dz * dz; if (!(d2 < 16)) continue;
      const k = f.kind || f.k; if (k === 'rush') { near = true; if (d2 < 1.1) contact('rush', f, moving); }
      else if (k === 'cardon') { near = true; const r = cardonR(f), w = (r - .16) * .84; if (w > .45 && (!wall.r || d2 < (wall.x - P.x) ** 2 + (wall.z - P.z) ** 2)) { wall.x = f.x; wall.z = f.z; wall.r = w; } if (d2 < r * r) contact('cardon', f, moving); }
      else if (k === 'tajinaste' || k === 'taj') { if (d2 < .8) contact('taj', f, moving); }
      else if ((k === 'palm' || f.sp === 'palm119') && youngPalm(f)) { near = true; if (d2 < 1.3) contact('palm', f, moving); }
    }
    return near;
  }
  function shoreDist(x, z) {
    let best = 9; x = Math.floor(x); z = Math.floor(z);
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = x + i, b = z + j; if (a < 0 || b < 0 || a >= SX || b >= SZ || terrainHeights[a + b * SX] <= SEA) best = Math.min(best, Math.hypot(i, j)); }
    return best;
  }
  function rocks() {
    const wet = !!(P.inWater || (typeof SW119 !== 'undefined' && (SW119.swim || SW119.wade)));
    if (wet || wasWet) {
      let g = null; try { g = g119At(P.x, P.z); } catch (_) {} if (!g) g = { rock: 0, pebble: 0 };
      const swim = typeof SW119 !== 'undefined' && !!SW119.swim;
      let depth = .4; try { if (SW119.surf != null) depth = Math.max(0, SW119.surf - P.y); } catch (_) {}
      if (wet && Math.hypot(P.vx || 0, P.vz || 0) > .4 && M.her.spine <= 0) {
        const r = R.urchinStep({ wading: true, swim, boots: false, rock: g.rock, depth });
        if (r && P.y < SEA + 1.2 && Math.random() < .12) { take(r); note('urchin'); flinch(1); cry('hurt_stab', true); later('hurt_plant', 2.6); think('urchin'); }
      }
      if (R.climbedOut(wasWet, wet, P.onGround)) {
        let above = 9; try { above = terrainHeights[Math.floor(P.x) + Math.floor(P.z) * SX] - SEA; } catch (_) {}
        const r = R.scrapeStep({ climbedOut: true, rock: g.rock, pebble: g.pebble, seaDist: shoreDist(P.x, P.z), heightAboveSea: above });
        if (r) { take(r); note('scrape'); flinch(.45); try { noiseHit(.09, .05, 900); } catch (_) {} cry('hurt_minor'); think('scrape'); }
      }
      if (wet && M.her.burn > 6 && P.inWater) { M.her.burn = 6; think('water'); }
    }
    wasWet = wet;
  }
  /* a drop: how far decides how it sounds and whether she limps */
  function fell(n) {
    note('fall ' + n.toFixed(1)); flinch(Math.min(1, .4 + n / 24));
    if (n >= 13) { M.her.limp = Math.max(M.her.limp, 16); cry('hurt_severe', true); later('pain_persistent', 3.2); think('ankle'); }
    else { if (n >= 7) M.her.limp = Math.max(M.her.limp, 7); cry(n >= 5 ? 'hurt_stab' : 'hurt_minor', true); think('fall'); }
  }
  function fade(dt) {
    const h = M.her, b = R.burnStep(h.burn, h.burnAcc, dt); h.burn = b.burn; h.burnAcc = b.acc; if (b.hp) wound(b.hp);
    for (let i = 1; i < TIMED.length; i++) if (h[TIMED[i]] > 0) h[TIMED[i]] = Math.max(0, h[TIMED[i]] - dt);
    if (next.key && M.t >= next.at) { const k = next.key; next.key = ''; if (cry(k, true) && k === 'hurt_plant' && h.burn > 8 && M.t - M.breath < 3) later('pain_persistent', 6.5); }
  }
  function step(dt) {
    M.t += dt; M.acc += dt; fade(dt); if (mine) hold(); if (M.acc < .2) return; M.acc = 0;
    const is = hers(); if (is !== mine) begin(is); if (!is) return;
    M.live = performance.now(); const moving = Math.hypot(P.vx || 0, P.vz || 0) > .4; let near = false; wall.r = 0;
    if (P.y - SEA < 60) { if (typeof F119 !== 'undefined' && F119.plan) near = look(F119.plan, moving); if (typeof PL !== 'undefined' && PL.rec) near = look(PL.rec, moving) || near; }
    /* a clip that is not decoded within a second is dropped (055zzzj), so have the short ones ready before she reaches the spines */
    if (near && M.t - M.warm > 20) { M.warm = M.t; HH.lisunaVoice?.warm?.(['hurt_plant', 'hurt_stab', 'hurt_minor']); }
    rocks();
  }
  function begin(on) {
    mine = M.on = on; wasWet = false; next.key = ''; if (!on) return;
    Object.assign(M.her, R.blank()); for (const k in touch) { touch[k].at = touch[k].from = touch[k].hit = -99; }
    P.hp = 100;   /* her own body, not the campaign founder's (his comes back with his save) */
    M.said = M.plant = M.groan = M.breath = M.warm = -99; M.last = '';
    HH.lisunaVoice?.warm?.(['hurt_plant', 'hurt_stab', 'hurt_minor']);
  }

  /* ---------- hooks ---------- */
  if (R) {
    const _up = updatePlayer;
    updatePlayer = function (dt) {
      const r = _up.apply(this, arguments);
      if (HH.islandNight?.active) { try { step(dt > .1 ? .1 : dt || 0); } catch (e) { M.err = e.message; } } else if (mine) begin(false);
      return r;
    };
    const _dmg = damagePlayer;
    damagePlayer = function (n, src) {
      if (!mine || !HH.islandNight?.active || src !== 'fall') return _dmg.apply(this, arguments);
      if (HH.footing16?.drop(n)) { try { fell(n * 1.5); } catch (e) { M.err = e.message; } return; }   /* on her walks a long drop can end her (055zzzzzzzk) */
      /* a plant or a drop never ends her chapter: blackOut would wake her in the founder's camp */
      const a = Array.prototype.slice.call(arguments), left = Math.max(0, P.hp - FLOOR), before = P.hp; a[0] = Math.min(n, left);
      const r = a[0] > 0 ? _dmg.apply(this, a) : undefined; M.hurt += Math.max(0, before - P.hp);
      try { if (n > .5) fell(n); } catch (e) { M.err = e.message; } return r;
    };
    if (typeof g119Walk === 'function') { const _gw = g119Walk; g119Walk = function (x, z) { const f = _gw.apply(this, arguments); return mine && HH.islandNight?.active ? f * R.moveMul(M.her) : f; }; }
    if (HH.firstBody16?.apply) {
      const _ap = HH.firstBody16.apply;
      HH.firstBody16.apply = function (lens, a) {
        const r = _ap.apply(this, arguments);
        if (mine && lens && a?.who === 'Lisuna' && !S.reduce) {
          const t = (performance.now() - M.kickAt) * .001;
          /* she looks down at it and away, and comes back */
          if (t < 1.1) { const e = M.kick * Math.exp(-t * 4.2), w = Math.sin(Math.min(1, t / .09) * 1.571); lens.pitch -= .075 * e * w; lens.yaw += M.side * .05 * e * w * Math.cos(t * 9); lens.y -= .05 * e * w; }
          if (M.her.limp > 0) { const v = Math.hypot(P.vx || 0, P.vz || 0); if (v > .5) { const w16 = HH.stride16, q = Math.max(0, w16 && w16.on() ? Math.sin(w16.player.ph - .95) : Math.sin(performance.now() * .001 * (4.2 + v * .9))), k = Math.min(1, M.her.limp / 3); /* the view dips while the hurt left foot is stood on, not on a clock of its own */ lens.y -= .05 * q * q * k; lens.pitch -= .014 * q * q * k; } }
        }
        return r;
      };
    }
    if (HH.openBody16) {
      const _st = HH.openBody16.start, _of = HH.openBody16.offer;
      HH.openBody16.start = function (p) { const b = _st.apply(this, arguments); body = b; prep = p || null; return b; };
      /* the family see it. Words checked with tools/keilan/check.cjs */
      HH.openBody16.offer = function (who, p, ok) {
        const r = _of.apply(this, arguments), h = p && p.hurt16; if (!h) return r; h.told ??= {}; const n = (h.spines || 0) + (h.skin || 0);
        if (who === 'ralena' && n > 0 && !h.told.ralena) { h.told.ralena = 1; return 'Tithul, kivo. Vosa si kehelsa.\nSit, child. There’s blood on your skin. ' + (h.spines ? 'She picks the spines out one at a time and lays them on the stone. ' : 'She wipes the grit out of my knee with her thumb. ') + (r ? '“And you’re hungry. Turn it with me. Then you eat.”' : '“Now take the handle.”'); }
        if (who === 'ivo' && h.spines > 0 && !h.told.ivo) { h.told.ivo = 1; return (r || '') + '\n\nKesumi.\nHe is pointing at my shins, where the spines went in. “You always walk straight through things.”'; }
        return r;
      };
    }
  }
  /* the limp shows in her own walk: the hurt left leg is stood on for less time and takes the shorter step */
  HH.on('poseBones:pose', function (A, D, dn, o) { if (mine && M.her.limp > 0 && o && o.player63 && HH.stride16) HH.stride16.limp(o, -1, Math.min(1, M.her.limp / 3)); }, { id: 'claudeA/lisunaHurt16:limp', owner: 'claudeA', order: 99451 });
  const trace = () => ({ on: M.on, t: +M.t.toFixed(2), hits: M.hits, hurt: +M.hurt.toFixed(2), cries: M.cries, last: M.last, quiet: M.quiet, burn: +(M.her?.burn || 0).toFixed(1), limp: +(M.her?.limp || 0).toFixed(1), slow: +(M.her?.slow || 0).toFixed(1), prick: +(M.her?.prick || 0).toFixed(1), itch: +(M.her?.itch || 0).toFixed(1), log: M.log.slice(), err: M.err });
  /* she went down while she ran (055zzzzzzzk): n of her hundred */
  function tumble(n, heard) {   /* heard: her breath in it was already heard (055zzzzzzzl) */
     note('tumble ' + n.toFixed(0)); M.hurt += n; flinch(Math.min(1, .3 + n / 40)); if (n >= 9) M.her.limp = Math.max(M.her.limp, n >= 40 ? 40 : n >= 20 ? 18 : 7); if (heard) M.said = M.t; else cry(n >= 30 ? 'hurt_severe' : n >= 12 ? 'hurt_stab' : 'hurt_minor', true); if (n >= 40) later('pain_persistent', 3.2); if (prep && n >= 9) { const m = prep.hurt16 ??= { spines: 0, skin: 0, told: {} }; m.skin = (m.skin || 0) + 1; } }
  return { trace, state: M, touch, THINK, tumble, slow: () => mine && R ? R.moveMul(M.her) : 1 };
})();
