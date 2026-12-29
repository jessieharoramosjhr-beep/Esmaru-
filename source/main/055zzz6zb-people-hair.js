/* =====================================================================================================================
   055zzz6zb PEOPLEHAIR16: her people wear their own hair (the groomed heads of 055zzz6za, STRAND16).
   What: when someone who has a head of hair of their own (game/characters/hair/<name>) is drawn, the old hair on their mesh
   is not, and theirs is drawn in its place, on the same bones, moving with HAIR16. Until their file is there, or if it never
   comes, the old hair stays, so nobody is ever bald for want of a file.
   Why: Jessie, 24 Dec 2026: "start working on like her mom's hair", "The characters in the mission should look just as good
   as the main character. Everybody should be a main character in their own way." Her people come first: "Right now, mostly
   it's like only her people because it's the first 3 days, so just focus on their hair for now."
   Who wears what: tools/hair/people.py, from each one's look in game/story/cast.json and the Reference Art brief.
   Hoods, coifs and veils still hide hair; caps and brims cut it off at their edge.
   Frame rules: five heads simulated at most (three on low quality), nothing allocated per frame, the old hair past 42 m.
   ===================================================================================================================== */
const PEOPLEHAIR16 = (() => {
  const S16 = STRAND16, api = { on: true, err: null, draws: 0, bare: 0, last: null }, FAR = 42;
  /* everyone with a head of hair of their own */
  const OWN = new Set(['mira-vale', 'ralena-young', 'asha-wren', 'dara-wren', 'oren-clay', 'ivo-reed', 'willa-reed', 'soren-moss', 'toma-fen', 'aulinai', 'aulinai-before', 'gil', 'arkaitz', 'samuel', 'battista', 'ines', 'diego', 'fray-tomas', 'avela', 'ralena-sister', 'sisters-husband', 'raider', 'ndambi', 'yusuf', 'ndasaro-b', 'ndasaro-c', 'ndasaro-d', 'granada-b', 'granada-c', 'granada-d']);
  /* the four beside her in Ralena's memory of the raid (055zzzl), by the ids it makes them from (Jessie, 28 Dec 2026) */
  const RAID = { 'memory.father': 'avela', 'memory.sister': 'ralena-sister', 'memory.brother': 'sisters-husband', 'memory.raider': 'raider' };
  const slugs = new Map(), state = new WeakMap(), wear = new Map();
  /* the name a person goes by in the cast: 'mira-vale' for Ralena. Looked up once a person */
  function slug(dn) {
    let s = slugs.get(dn.uid); if (s && s.id === dn.castId && s.who === dn.who16 && s.wear === dn.storyWear16 && s.was === dn.before16) return s.slug; let n = '';
    if ((dn.who16 || RAID[dn.castId])) n = dn.who16 || RAID[dn.castId]; /* who16: Ndambi and Yusuf, who come on the second ship (docs/SECOND-SHIP.md): named by the ship that brings them */ else if (dn.castId && String(dn.castId).startsWith('orig.')) n = String(dn.castId).slice(5); else if (dn.castId && String(dn.castId).startsWith('crew.')) n = String(dn.castId).slice(5); /* the ship's company: 'crew.gil' is 'gil' (who of them has a model of their own: OWN) */ else try { n = (dn.storyWear16 || originalWearName(dn) || '').toLowerCase().replace(/[^a-z]+/g, '-'); } catch (_) {}
    if (n === 'mira-vale' && dn.hhOriginalAge < 45) n = 'ralena-young'; /* Ralena is old and white-haired now (Jessie, 24 Dec 2026); in her memory of the raid (055zzzl) she is thirty-two and dark: a model of her own */
    if (slugs.size > 400) slugs.clear(); if (n === 'aulinai' && dn.before16) n = 'aulinai-before'; /* the living, brown Aulinai, kept for flashbacks (Jessie, 24 Dec 2026): dna.before16. In the story as it is played she is Pale */
    slugs.set(dn.uid, { id: dn.castId, who: dn.who16, wear: dn.storyWear16, was: dn.before16, slug: n }); return n;
  }
  /* the head of hair a person wears, or null: not for the leads (their own modules), nor for the pale, who are drawn as they are */
  function fileOf(dn, age) {
    if (!api.on || !S16.on() || !dn || dn.cann || dn.castId === 'orig.lisuna' || dn.castId === 'pc.founder') return null;
    /* a made face (055zzz7g) comes before the player is shut out of the people's hair: the heir is FAM.dna */
    if (dn.face16 && typeof MADEDRAW16 !== 'undefined' && MADEDRAW16.wants(dn, age)) return MADEDRAW16.name(dn);
    if (typeof FAM !== 'undefined' && dn === FAM.dna) return null;
    const s = slug(dn); return s && OWN.has(s) ? s : null;
  }
  api.fileOf = fileOf; api.own = OWN; S16.takes = dn => { const f = fileOf(dn); if (!f) return false; const e = S16.sets.get(f); return !e || e.state >= 0; };
  /* what is on the head, noted as the mesh is built */
  if (typeof phase3Hair === 'function') {
    const hair0 = phase3Hair;
    phase3Hair = function (M, D, dn, age, out) { try { if (dn && fileOf(dn, age)) wear.set(dn.uid, out && out.head || 'none'); } catch (_) {} return hair0.apply(this, arguments); };
  }
  /* the body's program learns to leave the old hair out (1), or skin, face and hair for someone with a model of their own (2,
     PEOPLE16, 055zzz7b): those triangles are sent off the picture */
  if (typeof huProg === 'function') {
    const prog0 = huProg;
    huProg = function () {
      if (HU.prog) return HU.prog; const mk = mkProg;
      mkProg = function (v, f) { return mk.call(this, v.replace('uniform float uFeet;', 'uniform float uFeet,uBare16;').replace('gl_Position=uVP*wp;', 'gl_Position=uBare16>.5&&(abs(mt-2.)<.5||uBare16>1.5&&(mt<.5||mt>4.5&&mt<14.5&&abs(mt-12.)>.5))?vec4(2.,2.,2.,1.):uVP*wp;'), f); };
      try { return prog0.apply(this, arguments); } finally { mkProg = mk; }
    };
    HU.prog = null;
  }
  const COVER = new Set(['hood', 'coif', 'veil']), BRIM = new Set(['cap', 'straw', 'kettle', 'chaperon']), HAT = [.052, -.32, 0];
  const WORN = { set: null, slug: null, off: 0 };   /* the sewn clothes of a made person have no veil or hood in them: with those on, the old wardrobe's is gone, and what it hid has to be seen (28 Dec 2026: a bare painted scalp) */
  let frame = 0, sims = 0, mine = null;
  HH.on('render:before', function () { frame++; sims = 0; }, { id: 'render@peoplehair16', owner: 'claudeB', order: 6, stage: 'render#light116' });
  const skip = o => !!(o && (o.eyes16 || o.armsOnly63 || o.legsOnly1411));
  HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    mine = null; const u = HU.prog && HU.prog.u; if (!u || !u.uBare16) return;
    try {
      const f = dn && !skip(opts) && ((age ?? 30) > 12 || dn.face16) ? fileOf(dn, age) : null, d = f ? Math.hypot(x - camEx, z - camEz) : 0; let bare = 0;
      if (f) {   /* their own face and their own hair come together: the hair is groomed on that head */
        const P = typeof PEOPLE16 !== 'undefined' ? PEOPLE16.take(dn, f, d, opts) : undefined;
        if (P !== null && d < FAR) { const e = S16.set(f), hood = COVER.has(wear.get(dn.uid)) && !(dn.face16 && typeof WEAR16 !== 'undefined' && WEAR16.worn && WEAR16.worn(dn, age, ok, d, WORN)); if (e.state === 1 && S16.pictured()) { if (!hood) mine = e; bare = P ? 2 : hood ? 0 : 1; } else if (P) PEOPLE16.drop(); if (bare) api.bare++; }
      }
      gl.useProgram(HU.prog.p); gl.uniform1f(u.uBare16, bare);
    } catch (e) { mine = null; api.err = String(e && e.stack || e).slice(0, 300); }
  }, { id: 'drawHumanMesh@peoplehair16', owner: 'claudeB', order: 900000 });
  const opt = { sim: false, wet: 0, dirt: 0, t: 0, hat: null };
  /* hand the body's program back the way drawHumanMesh left it */
  function handBack(dn, age, ok, eff) {
    const hp = HU.prog, m = meshFor(dn, age, ok, eff), a = hp.a; gl.useProgram(hp.p); gl.uniform1f(hp.u.uBare16, 0); if (!m) return; enableAttrs(a.aPos, a.aNor, a.aCol, a.aB, a.aJ, a.aO); gl.bindBuffer(gl.ARRAY_BUFFER, m.buf);
    gl.vertexAttribPointer(a.aPos, 3, gl.FLOAT, false, 64, 0); gl.vertexAttribPointer(a.aNor, 3, gl.FLOAT, false, 64, 12); gl.vertexAttribPointer(a.aCol, 3, gl.FLOAT, false, 64, 24); gl.vertexAttribPointer(a.aB, 1, gl.FLOAT, false, 64, 36); gl.vertexAttribPointer(a.aJ, 3, gl.FLOAT, false, 64, 40); gl.vertexAttribPointer(a.aO, 3, gl.FLOAT, false, 64, 52);
  }
  api.handBack = handBack; api.pending = () => !!mine;
  HH.on('drawHumanMesh:after', function (dn, age, ok, eff, x, y, z, yaw, anim, mvf, t, opts, L) {
    const e = mine; mine = null; if (!e || !dn) return;
    try {
      let R = state.get(dn); if (!R) { R = { st: null, wet: 0, f: 0 }; state.set(dn, R); }
      const B = HU.bones, hp = HU.prog, low = (S.quality ?? 1) === 0, lab = typeof CHARLAB !== 'undefined' && CHARLAB.on, d = Math.hypot(B[44] - camEx, B[45] - camEy, B[46] - camEz);
      opt.sim = !!e.J.guides && d < (low ? 6 : 14) && (lab || sims < (low ? 3 : 5)); if (opt.sim) sims++;
      const get = k => hp.u[k] ? Number(gl.getUniform(hp.p, hp.u[k])) || 0 : 0;
      if (R.f !== frame) { R.f = frame; if (((frame + (dn.uid | 0)) & 15) === 0 || !R.seen) { R.seen = 1; R.dirt = get('uDirt'); R.bath = get('uBathWet'); } R.wet = cl(R.wet + (typeof WX !== 'undefined' && WX && WX.r > .25 && !(L && L.vp === mIn) ? .004 : -.0012), 0, 1); }
      opt.wet = Math.max(R.bath || 0, R.wet * .8); opt.dirt = R.dirt || 0; opt.t = performance.now() / 1000; opt.hat = BRIM.has(wear.get(dn.uid)) ? HAT : typeof WEAR16 !== 'undefined' && WEAR16.hat ? WEAR16.hat(dn) : null; opt.face = e.J.guides && e.J.guides.jaw && typeof PEOPLE16 !== 'undefined' ? PEOPLE16.look : null;
      if (S16.draw(e, R, B, e.J.origins, y, L || {}, opt)) { api.draws++; api.last = e.name; }
      handBack(dn, age, ok, eff);
    } catch (err) { api.err = String(err && err.stack || err).slice(0, 300); }
  }, { id: 'drawHumanMesh@peoplehair16after', owner: 'claudeB', order: 900010 });
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  if (typeof window !== 'undefined') window.PEOPLEHAIR16 = api; return api;
})();
