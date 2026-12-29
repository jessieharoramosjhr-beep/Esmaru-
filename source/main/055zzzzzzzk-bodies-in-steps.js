/* =====================================================================================================================
   055zzzzzzzk BODYSTEPS16: somebody's body is made a little in every picture, and before they come into sight (HH.bodySteps16).
   Jessie, 28 Dec 2026: "I want the game to run extremely smoothly ... You should be able to play every mission". Work sheet 58,
   docs/PERFORMANCE.md.
   Why: [M] the longest stops left in the missions were bodies made in one picture when somebody appeared: .43 s once on the way home,
   .15 to .35 s eleven times more in five missions (1.14.30, iPhone profile, this computer).
   What:
   1. A body goes through some forty hands, one after the other (the shape, the head, the trunk with its clothes, then the hosts of
      buildHuman with their entries). Between any two of them it can lie still until the next picture. 000 asks after each entry, head
      and trunk are asked here. What is needed to go on (HMH, HMB, HHEAD and whatever a module put into HH.bodyKeep) is kept with it, so other
      bodies may be made in between. The body comes out the same to the last number (tests/bodies-in-steps.cjs).
   2. Whoever is drawn and has a plainer or finer body already is shown with that one until the wanted one is ready.
   3. Whoever lives within reach and has none yet gets one while nobody sees them, nearest first.
   4. The sculpted hands of somebody who comes nearer are fitted to their wrists beforehand as well, hand after hand (055zzz7b; .07 s in one picture before, on a busy computer).
   When several people come into the picture at once who have none (a cut, a corner), the nearest comes first and a picture gives up to four times as long.
   Never in the dark before a scene, on a loading picture, in the creator or for a figure a scene needs at once: there it is made in one go,
   as before.
   Frame rules: nothing runs while nobody has to be made; one look over the people near you every half second.
   Off with ?bodysteps=0 or HH.bodySteps16.on = false.
   ===================================================================================================================== */
HH.bodySteps16 = (() => {
  const STOP = { stop: 'body16' }, now = () => performance.now(), keys = o => Object.assign({}, o);
  const api = { on: !/[?&]bodysteps=0/.test(location.search), ms: 5, jobs: 0, taken: 0, slices: 0, fits: 0, worst: 0, worstAt: '', dropped: 0, lost: 0, err: null, log: null };
  const wipe = (o, s) => { for (const k in o) if (!(k in s)) delete o[k]; Object.assign(o, s); };
  const state = () => ({ h: keys(HMH), b: keys(HMB), r: keys(HHEAD), k: HH.bodyKeep.map(q => q[0]()), s: MH.scalp ? MH.scalp.slice() : null, y: MH.hlY });
  const put = s => { wipe(HMH, s.h); wipe(HMB, s.b); wipe(HHEAD, s.r); HH.bodyKeep.forEach((q, i) => q[1](s.k[i])); if (s.s) MH.scalp.set(s.s); MH.hlY = s.y; };   /* where the hair grows on this head (011) */
  /* ---------- one body on its way ---------- */
  let end = 0, t0 = 0;
  const note = (t, what) => { if (api.log) api.log.push([what, +(t - t0).toFixed(2)]); if (t - t0 > api.worst) { api.worst = t - t0; api.worstAt = what; } };
  function job(dn, age, ok, eff, res) {
    const src = eff ? Object.assign({}, dn, { out: Object.assign({}, dn.out, { [ok]: eff }) }) : dn, ab = ageBucket(age);
    const J = { dn, v: dn._v, src, ab, ok, res, n: 0, save: null, made: null, parts: null, list: null, len: 0,
      /* what an earlier picture left at this place */
      at(id) { const q = J.save; if (!q || q.id !== id) return null; J.save = null; put(q.state); return q; },
      stop(id, i, value, what) { const t = now(); note(t, what); if (t < end) return; J.save = { id, i, value, state: state() }; throw STOP; },
      /* the trunk's own parts (011): what is worked out, and the list of points as it was before the trunk */
      part(id) { return J.parts[id] || null; },
      done(id, value) { const t = now(); J.parts[id] = value; note(t, 'trunk: ' + id); if (t < end) return; J.save = { id: 'trunk0', value: J.list, state: state() }; throw STOP; } };
    J.step = until => {   /* true: ready */
      if (J.made) return true; end = until; t0 = now(); J.n++; api.slices++; const was = HU.res, own = J.src.out; HU.res = J.res; let fx = HFX;
      try {
        if (J.n === 1) { mhShape(J.src, ab); J.stop1('head shape'); }
        if (J.shape !== 2) { if (J.shape !== 1) { mhbShape(J.src, ab); J.shape = 1; J.stop1('body shape'); } bodyDims(J.src, ab); J.shape = 2; J.stop1('measures'); }
        HH.bodyJob = J; J.made = build0.call(null, J.src, ab, ok); J.save = null; return true;
      } catch (e) { if (e !== STOP) throw e; HFX = fx; if (J.src._isw117Out) { J.src.out = J.src._isw117Out; delete J.src._isw117Out; } else if (J.src.out !== own) J.src.out = own; return false; }
      finally { HH.bodyJob = null; HU.res = was; }
    };
    J.stop1 = what => { const t = now(); note(t, what); if (t >= end) throw STOP; };
    return J;
  }
  /* head and trunk lie inside the first of the hosts: they are asked for again on the way back in, and answer with what they made */
  { const h0 = hHead; hHead = function (M, D, dn, faceCol) {
      const J = HH.bodyJob, q = J && J.save; if (!q || q.id !== 'head' && q.id !== 'trunk' && q.id !== 'trunk0') { h0.apply(this, arguments); if (J) J.stop('head', 0, M.v, 'head'); return; }
      put(q.state); if (q.id === 'head') { M.v = q.value; J.save = null; } };
    /* on the way back to the trunk nobody needs the hair again: it is in the list already. What little else lies between the two goes into a list nobody looks at */
    const back = J => !!J && !!J.save && (J.save.id === 'trunk' || J.save.id === 'trunk0'), hair0 = phase3Hair; phase3Hair = function () { return back(HH.bodyJob) ? undefined : hair0.apply(this, arguments); };
    const b0 = mhbBuild; mhbBuild = function (M) {
      const J = HH.bodyJob, q = J && J.save; if (!J) return b0.apply(this, arguments); if (q) { J.save = null; put(q.state); M.v = q.value; if (q.id === 'trunk') return J.ret; M.v.length = J.parts.write ? J.parts.write.len : J.len; } else { J.parts = {}; J.list = M.v; J.len = M.v.length; }
      const r = b0.apply(this, arguments); J.parts = J.list = null; J.ret = r; J.stop('trunk', 0, M.v, 'trunk'); return r; }; }
  const build0 = buildHuman, READY = [];
  buildHuman = function (dn, age, ok) {
    if (READY.length) for (let i = 0; i < READY.length; i++) { const J = READY[i]; if (J.src.uid === dn.uid && J.v === dn._v && J.ok === ok && J.ab === ageBucket(age) && J.res === (HU.res || 1) && (J.src === dn || J.js === JSON.stringify(dn.out[ok]))) { READY.splice(i, 1); return J.made; } }
    return build0.apply(this, arguments);
  };
  api.job = job;
  /* ---------- who waits for one ---------- */
  const phone = () => S.phone1202 === true, C = HU.cache, PLAIN = .48, front = [], back = [], rest = new Map(); let one = null, fit = null, looked = 0, seen = null, handing = false;
  const idle = () => !api.on || !running || inMenu || HU.singleActorDetail > 0 || CAS.on || (typeof CHARLAB !== 'undefined' && CHARLAB.on) || !!(HH.warm16 && HH.warm16.busy);
  const has = (l, dn, age, ok, eff) => { const b = HU.res; HU.res = l; try { return C.has(huKey(dn, age, ok, eff)); } finally { HU.res = b; } };
  const played = dn => { try { return !!FAM.dna && FAM.dna.uid === dn.uid; } catch (_) { return true; } };
  const fine = l => l >= 1.3 ? 0 : l >= .9 ? 1 : l >= .55 ? 2 : 3;   /* 011 */
  const same = (w, dn, ok, l) => w.dn.uid === dn.uid && w.v === dn._v && w.ok === ok && w.l === l;
  /* a body of theirs that is there already, however fine: the plainest one that is finer, or else the finest one that is plainer. (On computers how fine a body is follows the sharpness, so any number may be in the list) */
  function other(l, dn, age, ok, eff) {
    const b = HU.res; let k; HU.res = .7777123; try { k = huKey(dn, age, ok, eff); } finally { HU.res = b; } const i = k.indexOf(':0.7777123:'), A = k.slice(0, i + 1), Z = k.slice(i + 10); let up = 1e9, down = 0;
    for (const [q, m] of C) if (!m.unseen16 && q.startsWith(A) && q.endsWith(Z)) { const d = +q.slice(A.length, q.length - Z.length); if (d >= l && d < up) up = d; else if (d < l && d > down) down = d; } return up < 1e9 ? up : down;
  }
  /* somebody with a model and clothes of their own, near enough to be drawn with them (055zzz7b range(): it goes by how finely this person is drawn): of the old body only the measures are wanted, and those are
     let go of as points at once (055zzzzzzx). Whoever is made anew all the time was left alone there, and is here as well */
  const range = l => S.quality === 0 || l < .7 ? 10 : 22, far = e => e ? Math.hypot(e.x - camEx, e.z - camEz) : 0;
  const model = (dn, age) => { try { const f = PEOPLEHAIR16.fileOf(dn, age); return !!f && PEOPLE16.own.has(f) && !(HH.unseen16 && HH.unseen16.left && HH.unseen16.left(dn)); } catch (_) { return false; } };
  const measured = (dn, age, ok, eff) => !!(HH.unseen16 && HH.unseen16.has && HH.unseen16.has(dn, age, ok, eff));
  function ask(list, dn, age, ok, eff, l, e, q) {
    if (one && same(one, dn, ok, l)) { one.asked = now(); if (list === front) one.front = true; return; } for (const w of front) if (same(w, dn, ok, l)) { w.asked = now(); w.d = far(seen); return; }
    for (let i = 0; i < back.length; i++) if (same(back[i], dn, ok, l)) { if (list === front) { const w = back.splice(i, 1)[0]; w.asked = now(); w.d = far(seen); front.push(w); } return; }
    if (list.length < 16) list.push({ dn, v: dn._v, age, ok, eff: eff || null, l, e: e || null, measures: !!(q && q.measures), front: false, J: null, asked: now(), d: far(seen) });
  }
  /* Somebody with a whole body of their own (Lisuna, Mateo in his tailored clothes) is never in the list, however often one is made for them. On a phone Lisuna's was made and thrown away again all through her
     birthday supper, 53 times in 50 seconds: two fifths of everything the processor did there, and most of its long pictures (29 Dec 2026). So whoever is still not in the list once their body was handed over has one of their own, and is not asked for again */
  const OWN = []; let ownAt = 0;
  const own = api.own = (dn, ok, l) => { if (dn.castId === 'orig.lisuna' && LISUNA_BODY.ready) return true; for (let i = 0; i < OWN.length; i++) { const w = OWN[i]; if (w.uid === dn.uid && w.v === dn._v && w.ok === ok && w.l === l) return true; } return false; };
  /* asked while somebody is drawn. 0: nothing is missing, or it has to be made now. More: how finely they are drawn until the wanted body is ready. -1: not in this picture; their turn comes in a few.
     how: 'measures' and 'body' come from 055zzzzzzx, which knows whether a model covers them in this very picture. Whoever turns out to be seen after all and has no body at all gets the plain one at once: better than a hole */
  api.instead = (dn, age, ok, eff, l, must, how) => {
    if (handing || idle() || played(dn)) return 0; const m = how !== 'body' && model(dn, age) && (!!how || far(seen) < range(l)); if (m && phone() && l > .9) l = .9; if (own(dn, ok, l)) return 0;
    if (has(l, dn, age, ok, eff) || m && !how && measured(dn, age, ok, eff)) return 0; let o = other(l, dn, age, ok, eff); if (o >= l && o < l * 1.7 || o > l * .8 && fine(o) === fine(l)) return o;   /* as good as the one asked for: on computers the sharpness goes up and down by a step, and nobody has to be made anew for that */
    if (!o && how === 'body') { if (far(seen) > 20 && measured(dn, age, ok, eff)) { ask(front, dn, age, ok, eff, l, null, null); return -1; } if (l > PLAIN) o = PLAIN; }   /* farther than twenty metres off nobody misses them for a few pictures */ if (!o && must) return 0; ask(front, dn, age, ok, eff, l, null, m ? { measures: true } : null); return o || -1;
  };
  /* somebody who was in the picture a moment ago and has other clothes on now: until the new body is ready they keep the old one, instead of being gone for those pictures */
  let standFor = null, stand = null;
  function before(dn) { const p = dn.uid + ':', t = now(); let b = null; for (const [k, m] of C) if (m.used > t - 1000 && (!b || m.used > b.used) && k.startsWith(p)) b = m; return b; }
  { const mesh0 = meshFor; meshFor = function (dn) { if (stand && standFor === dn && !handing) { if (stand.buf) { stand.used = now(); return stand; } stand = null; } return mesh0.apply(this, arguments); }; }
  { const h0 = humanDraw; humanDraw = function (e) { seen = e; try { return h0.apply(this, arguments); } finally { seen = null; } };
    const c0 = cannibalDraw; cannibalDraw = function (e) { seen = e; try { return c0.apply(this, arguments); } finally { seen = null; } };
    const pick0 = huPick; huPick = function (dn, age, ok, eff) { stand = null; const b = HU.builds, l = pick0.apply(this, arguments); if (!(l > 0) || !dn) return l; const o = api.instead(dn, age, ok, eff, l); if (!o) return l; HU.builds = b;   /* no turn was used: the next one may ask as well */
      if (o > 0) return o; if ((stand = before(dn))) { standFor = dn; return l; } HU.skipE = true; return 0; }; }
  /* a scene on a computer draws everybody at 1.3 without asking (031); on a phone 055zzzo asks */
  { let casting = false; const a0 = c117DrawActors; c117DrawActors = function () { const was = casting; casting = true; try { return a0.apply(this, arguments); } finally { casting = was; } };
    const mesh0 = meshFor; meshFor = function (dn, age, ok, eff) { if (!casting || phone() || !dn) return mesh0.apply(this, arguments); const o = api.instead(dn, age, ok, eff, HU.res || 1, true); if (!(o > 0)) return mesh0.apply(this, arguments); const was = HU.res; HU.res = o; try { return mesh0.apply(this, arguments); } finally { HU.res = was; } }; }
  /* what a scene is going to need soon (055zzzo ahead). true: it is taken care of here */
  api.free = () => !idle(); api.room = () => back.length < 4; api.take = q => { if (idle() || !q.dna || played(q.dna)) return false; const ok = q.ok || 'everyday', l = q.detail || (phone() || q.measures ? .9 : 1.3); if (!own(q.dna, ok, l) && !has(l, q.dna, q.age, ok, q.eff) && !measured(q.dna, q.age, ok, q.eff)) ask(back, q.dna, q.age, ok, q.eff, l, null, q); return true; };
  /* the nearest of the people round you who have none yet, seen or not: once in half a second */
  function look(t) {
    const R = phone() ? 46 : Math.min(60, HU.lod), rc = range(HU.res || 1); let b = null, bd = R;
    for (let i = 0; i < ents.length; i++) { const e = ents[i]; if (!e || e.dead || e.hidden || !(e.v || e.type === 'cannibal')) continue; const d = far(e); if (d >= bd || rest.get(e) > t) continue;
      const c = !e.v, dn = c ? cannibalDNA(e) : dnaOf(e), ok = c ? 'everyday' : outfitKeyFor(e), age = c ? 30 : e.v.age ?? 30, eff = ok === 'work' ? workOutfit(dn, e) : null, m = !c && model(dn, age); let need = 0;
      if (!played(dn)) { const mm = m && d < rc + 8 && !measured(dn, age, ok, eff) && !own(dn, ok, phone() ? .9 : PLAIN), pl = (!m || d > 7) && !other(PLAIN, dn, age, ok, eff) && !own(dn, ok, PLAIN); need = pl && (!mm || d > rc) ? 1 : mm ? 2 : 0; }   /* from seven metres on the plain one is there as well: how far the model reaches changes with the sharpness, for everybody at once */
      if (m && !need && !fit && d < rc + 8 && PEOPLE16.fitHands) { const f = PEOPLEHAIR16.fileOf(dn, age), D = HH.unseen16 && HH.unseen16.D ? HH.unseen16.D(dn, age, ok, eff) : null; if (f && D && PEOPLE16.fitHands(f, D, 0)) fit = { f, D }; }
      if (!need) { rest.set(e, t + 1000); continue; } b = { e, dn, age, ok, eff, need }; bd = d; }
    if (rest.size > 300) rest.clear(); if (!b) return; rest.set(b.e, t + 400); ask(back, b.dn, b.age, b.ok, b.eff, b.need > 1 && phone() ? .9 : PLAIN, b.e, b.need > 1 ? { measures: true } : null);
  }
  function hand(w) {   /* into the list, by the way every body goes */
    const J = w.J && w.J.made ? w.J : null, ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), was = HU.res, o = HU.singleActorDetail; if (J) { J.js = JSON.stringify(J.src.out[J.ok]); READY.push(J); } HU.res = w.l; if (phone()) HU.singleActorDetail = w.l; handing = true;   /* now the wanted one itself: with a plainer one there, 055zzzzzzx would ask again and take that, and the new one would be lost */
    try { if (w.measures && HH.unseen16) HH.unseen16.measure(w.dn, w.age, w.ok, w.eff); else meshFor(w.dn, w.age, w.ok, w.eff); } finally { handing = false; HU.res = was; HU.singleActorDetail = o; if (READY.length) { READY.length = 0; api.lost++; api.lostWho = [w.dn.uid, w.l, w.ok, w.measures, measured(w.dn, w.age, w.ok, w.eff), has(w.l, w.dn, w.age, w.ok, w.eff)]; } gl.bindBuffer(gl.ARRAY_BUFFER, ab); }
    if (J) api.jobs++; else api.taken++; if (!(w.measures ? measured(w.dn, w.age, w.ok, w.eff) : has(w.l, w.dn, w.age, w.ok, w.eff))) { OWN[ownAt] = { uid: w.dn.uid, v: w.dn._v, ok: w.ok, l: w.l }; ownAt = (ownAt + 1) % 60; }
  }
  const there = w => w.measures && has(w.l, w.dn, w.age, w.ok, w.eff);   /* only the measures are wanted, and a body to take them from is there: nothing has to be made (two of eleven were made for nothing, 28 Dec) */
  HH.on('render:before', function () {
    stand = null; if (idle()) { if (one || front.length || back.length) { one = null; front.length = back.length = 0; } return; } const t = now();
    if (t - looked > 500 && !back.length) { looked = t; try { look(t); } catch (x) { api.err = String(x && x.stack || x).slice(0, 300); } }
    for (let i = front.length; i--;) if (t - front[i].asked > 1500) front.splice(i, 1);   /* gone from the picture before their turn came */
    if (front.length && !(one && one.front)) { if (one) back.unshift(one); let k = 0; for (let i = 1; i < front.length; i++) if (front[i].d < front[k].d) k = i; one = front.splice(k, 1)[0]; one.front = true; } else if (!one && back.length) one = back.shift();
    const w = one; if (!w) { if (fit) { api.fits++; if (!PEOPLE16.fitHands(fit.f, fit.D, api.ms)) fit = null; } return; } if (w.dn._v !== w.v || w.e && (w.e.dead || w.e.hidden)) { one = null; api.dropped++; return; }
    try { if (!w.J) { if (w.measures ? measured(w.dn, w.age, w.ok, w.eff) : has(w.l, w.dn, w.age, w.ok, w.eff)) { one = null; return; } if (there(w)) { one = null; hand(w); return; } w.J = job(w.dn, w.age, w.ok, w.eff, w.l); }
      if (w.J.made) { one = null; if (there(w)) w.J = null; if (w.measures ? !measured(w.dn, w.age, w.ok, w.eff) : !has(w.l, w.dn, w.age, w.ok, w.eff)) hand(w); else api.dropped++; /* somebody needed it at once in the meantime */ } else w.J.step(t + api.ms * (w.front ? 1 + Math.min(3, front.length) : 1)); } catch (x) { api.err = String(x && x.stack || x).slice(0, 300); one = null; }
  }, { id: 'render@bodysteps16', owner: 'claudeA', order: 9, stage: 'render#light116' });
  api.state = () => ({ on: api.on, jobs: api.jobs, taken: api.taken, slices: api.slices, fits: api.fits, worst: +api.worst.toFixed(1), worstAt: api.worstAt, dropped: api.dropped, lost: api.lost, lostWho: api.lostWho, own: OWN.map(w => [w.uid, w.ok, w.l]), front: front.length, back: back.length, now: one && [one.dn.uid, one.l, one.J && one.J.n], err: api.err });
  return api;
})();
