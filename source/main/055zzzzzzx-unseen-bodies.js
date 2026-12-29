/* =====================================================================================================================
   055zzzzzzx UNSEEN16: an old body that nothing shows of any more is neither drawn nor kept on the graphics chip.
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly ... I can't even play the first supper without it like
   glitching out." Work sheet 58, docs/PERFORMANCE.md.
   Why: everybody in the story has a model of their own now, with hair and clothes of their own (055zzz7b, 055zzz7d, 055zzz7k).
   The body they had before is still built for each of them, because poses, hanging cloth and blood take their measures from
   it, and it still went to the chip in every picture, where the shader threw each point away again (uGarb16 = 2). At the
   supper that was 38 MB of graphics memory and 600,000 points a picture that nobody could see, on a phone that allowed all
   bodies together 40 MB (051). With the ten people of Ralena's memory of the raid that was too little: they threw one another
   out and were all built again, in every picture.
   What: once a person's model and clothes cover the old body altogether, its measures are kept (the very same ones, so
   everybody stands, sits and is dressed as before) and its points are let go. Whoever asks for the body gets the measures
   and nothing to draw. The moment it is needed again (past the range of the model, the bones of the dead, new clothes off)
   it is built as it always was, at most as many a picture as before.
   The outline that hanging cloth rests on (ISW117.prof) is one of those measures. 051 forgets it four seconds after somebody was
   last seen, and only building the body made it again: so it is kept here too and put back. Without that a skirt was gone when
   its wearer came back into the picture (found in Ralena's memory, 28 Dec 2026, before it went live).
   The two leads and whoever is played are left alone: their first person needs arms and legs.
   Frame rules: nothing is allocated while drawing, and one text key less a person a picture.
   Off with ?oldbodies=1 or HH.unseen16.on = false (tools/perf/same-picture.cjs proves that the picture stays the same).
   ===================================================================================================================== */
HH.unseen16 = (() => {
  const api = { on: !/[?&]oldbodies=1/.test(location.search), kept: 0, freed: 0, freedMB: 0, again: 0, put: 0, waits: 0, err: null }, HOLD = 1500, HEAVY = 2e6;
  const NONE = new Float32Array(0), DOT = new Float32Array(16), REC = new Map(), LEFT = new Set(), C = HU.cache, r20 = x => Math.round(x * 20);
  let pretend = false; { const has = Map.prototype.has; C.has = function (k) { return pretend || has.call(this, k); }; }   /* set once: whether somebody still has to be built is asked in three places (011, 051, 055zzzo) */
  const played = dn => { try { return !!FAM.dna && FAM.dna.uid === dn.uid; } catch (_) { return true; } }, bytes = m => (m.n || 0) * (m.stride || 16) * 4;
  function find(dn, age, ok, eff) {
    const L = REC.get(dn.uid); if (!L) return null; const ab = ageBucket(age);
    for (let i = 0; i < L.length; i++) { const r = L[i]; if (r.v === dn._v && r.ok === ok && r.ab === ab && r.fat === r20(dn.fat) && r.fit === r20(dn.fit) && (r.eff === eff || !!r.eff && !!eff && r.js === JSON.stringify(eff))) return r; }
    return null;
  }
  function dot() { const was = gl.getParameter(gl.ARRAY_BUFFER_BINDING), b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, DOT, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, was); return b; }
  function keep(dn, age, ok, eff, m) {
    let L = REC.get(dn.uid); if (!L) { if (REC.size > 200) for (const u of REC.keys()) { drop(u); break; } REC.set(dn.uid, L = []); } if (L.length > 3) let_go(L.shift());
    const r = { v: dn._v, ok, ab: ageBucket(age), fat: r20(dn.fat), fit: r20(dn.fit), eff: eff || null, js: eff ? JSON.stringify(eff) : '', key: '', t: 0, born: performance.now(), m: null }; if (!eff) r.eff = eff;
    /* it stays in the list of bodies under its owner's number, with nothing in it: that list is also how 051 knows whose hanging cloth is still worn */
    r.key = dn.uid + ':' + r.v + ':' + ok + ':' + r.ab + ':' + r.fat + ':' + r.fit + ':unseen16' + (r.js && ':' + r.js); r.m = { buf: dot(), n: 0, D: m.D, used: r.born, stride: 16, makeHuman63: true, makeHumanVertices63: m.makeHumanVertices63, armVerts63: NONE, legVerts1411: NONE, unseen16: true };
    r.uid = Number(dn.uid); r.prof = ISW117.prof.get(r.uid) || null; r.L = L; L.push(r); api.kept++; return r;
  }
  function let_go(r) { if (C.get(r.key) === r.m) { C.delete(r.key); disposeHumanMesh66(r.m); } r.m.buf = null; }
  function drop(u) { const L = REC.get(u); REC.delete(u); if (L) for (const r of L) let_go(r); }
  function use(r) {
    const m = r.m; if (C.get(r.key) !== m || !m.buf) m.buf = dot(); else C.delete(r.key); C.set(r.key, m); m.used = performance.now();
    if (r.prof) { const P = ISW117.prof.get(r.uid); if (!P) { ISW117.prof.set(r.uid, r.prof); api.put++; } else if (P !== r.prof && P.made === r.prof.made) r.prof = P; }   /* the same outline, fitted to their own body since (055zzz7c fitNow) */
    return m;
  }
  /* the big ones of this person. A small one, made for a distance, stays: it is what they are drawn with when they walk away */
  function free(uid) { const p = uid + ':'; for (const [k, m] of C) if (!m.unseen16 && bytes(m) > HEAVY && k.startsWith(p)) { api.freed++; api.freedMB += bytes(m) / 1e6; disposeHumanMesh66(m); C.delete(k); } }
  const mine = m => { for (const q of C.values()) if (q === m) return true; return false; };   /* only bodies of the shared list; the leads and the scenes keep their own */

  /* how finely a real body of theirs is in the list already; 0: not at all. Until 28 Dec one exact fineness was asked for here, and in a scene never the one it takes in the end: of two people who
     walked off at the same moment the second had nothing to be drawn with for a second and a half */
  const FINE = [1.3, .9, .48];
  function there(dn, age, ok, eff) {
    const b = HU.res; if (C.has(huKey(dn, age, ok, eff))) return b; let l = 0;
    try { for (let i = 0; i < 6 && !l; i++) { HU.res = i < 3 ? FINE[i] : Math.max(.3, b * HU_TIERS[i - 3]); if (C.has(huKey(dn, age, ok, eff))) l = HU.res; } } finally { HU.res = b; } return l;
  }
  const built = (dn, age, ok, eff) => { const was = HU.measure16; HU.measure16 = true; try { return mesh0(dn, age, ok, eff); } finally { HU.measure16 = was; } };   /* on a phone the plainer body is measured (055zzzo) */
  /* the measures of somebody who is about to come into a scene, taken beforehand (055zzzo ahead). Whether their model really covers them is seen when they are drawn */
  api.left = dn => LEFT.has(dn.uid);
  api.has = (dn, age, ok, eff) => !!find(dn, age, ok, eff);
  api.D = (dn, age, ok, eff) => { const r = find(dn, age, ok, eff); return r && r.m.D || null; };   /* the measures alone, for the hands (055zzz7b) */
  api.outline = uid => { const L = REC.get(uid); return L && L.length ? L[L.length - 1].prof : null; };   /* and the outline their clothes are cut round: 051 lets go of it on a phone while they are not in the picture, use() puts it back (055zzz7c known) */
  api.measure = (dn, age, ok, eff) => { if (!api.on || !dn || LEFT.has(dn.uid) || played(dn) || find(dn, age, ok, eff)) return false; const m = built(dn, age, ok, eff); if (!m || !m.D || !m.n || !mine(m)) return false; keep(dn, age, ok, eff, m); free(dn.uid); return true; };
  const mesh0 = meshFor; meshFor = function (dn, age, ok, eff) {
    if (!api.on || !dn || LEFT.has(dn.uid) || played(dn)) return mesh0.apply(this, arguments);
    const now = performance.now(), drawn = HU.now16 === dn, over = drawn && HU.over16 === dn, r = find(dn, age, ok, eff), fresh = r && now - r.t < HOLD;
    if (over && r) { r.t = now; if (r.L.loose && now - r.L.loose > 3000) { r.L.loose = 0; free(dn.uid); } return use(r); }
    if (!drawn && fresh) return use(r);   /* somebody wants the measures: a blade in the hand, a rope round the wrists */
    /* 055zzzzzzzk makes bodies a little in every picture: until the wanted one is ready they are drawn, or measured, with the one that is there */
    const B = HH.bodySteps16, o = B ? B.instead(dn, age, ok, eff, HH.phoneFaces16 ? HH.phoneFaces16.wanted(dn, age, ok, eff, HU.res || 1) : HU.res || 1, true, over ? 'measures' : 'body') : 0; if (o > 0) { const b = HU.res; HU.res = o; try { return mesh0.apply(this, arguments); } finally { HU.res = b; } } if (o < 0 && r && !fresh) { api.waits++; return use(r); }   /* far off: their turn comes in a few pictures. Not for somebody who stood there a moment ago */
    if (over) {
      const m = built(dn, age, ok, eff); if (!m || !m.D || !m.n || !mine(m)) return m; const L = REC.get(dn.uid);
      if (L && L.length > 2 && now - L[L.length - 3].born < 4000) { api.again++; LEFT.add(dn.uid); return m; }   /* three new bodies in four seconds: something about this person changes all the time. Leave them as they were */
      const q = keep(dn, age, ok, eff, m); q.t = now; free(dn.uid); return use(q);
    }
    /* seen again after all. With a body of theirs in the list they are drawn with that one; with none, their turn comes when nobody else is being built in this picture */
    if (drawn && fresh) {
      const l = there(dn, age, ok, eff); if (l) { r.L.loose = now; const b = HU.res; HU.res = l; try { return mesh0.apply(this, arguments); } finally { HU.res = b; } }
      if (HU.builds >= (S.phone1202 === true ? 1 : HU.budget || 1)) { api.waits++; return use(r); } HU.builds++;
    }
    if (r) r.L.loose = now;   /* drawn for real: a body of its own is in the list again. It goes once they have been covered for three seconds */
    return mesh0.apply(this, arguments);
  };
  /* whoever is covered has no need to be built: the same detail as before, and no turn used up */
  const pick0 = huPick; huPick = function (dn, age, ok, eff) {
    const r = api.on && dn && REC.has(dn.uid) ? find(dn, age, ok, eff) : null; if (!r || performance.now() - r.t > HOLD) return pick0.apply(this, arguments);
    pretend = true; try { return pick0.apply(this, arguments); } finally { pretend = false; }
  };
  HH.on('drawHumanMesh:after', function () { HU.now16 = HU.over16 = null; }, { id: 'drawHumanMesh@unseen16', owner: 'claudeB', order: 900090 });
  /* covered: big bodies still there of people who have measures here; none, once they have been in the picture for a moment */
  api.state = () => { let n = 0, mb = 0, covered = 0; for (const [k, m] of C) { if (!m.unseen16) { n++; mb += bytes(m) / 1e6; if (bytes(m) > HEAVY) for (const u of REC.keys()) if (k.startsWith(u + ':')) covered++; } } return { on: api.on, people: REC.size, covered, kept: api.kept, freed: api.freed, freedMB: +api.freedMB.toFixed(1), put: api.put, waits: api.waits, left: [...LEFT], bodies: n, bodiesMB: +mb.toFixed(1), err: api.err }; };
  return api;
})();
