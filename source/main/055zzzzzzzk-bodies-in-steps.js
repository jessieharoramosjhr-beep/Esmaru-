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
   Never in the dark before a scene, on a loading picture, in the creator or for a figure a scene needs at once: there it is made in one go,
   as before.
   Frame rules: nothing runs while nobody has to be made; one look over the people near you every half second.
   Off with ?bodysteps=0 or HH.bodySteps16.on = false.
   ===================================================================================================================== */
HH.bodySteps16 = (() => {
  const STOP = { stop: 'body16' }, now = () => performance.now(), keys = o => Object.assign({}, o);
  const api = { on: !/[?&]bodysteps=0/.test(location.search), ms: 5, jobs: 0, slices: 0, worst: 0, worstAt: '', dropped: 0, err: null, log: null };
  const wipe = (o, s) => { for (const k in o) if (!(k in s)) delete o[k]; Object.assign(o, s); };
  const state = () => ({ h: keys(HMH), b: keys(HMB), r: keys(HHEAD), k: HH.bodyKeep.map(q => q[0]()), s: MH.scalp ? MH.scalp.slice() : null });
  const put = s => { wipe(HMH, s.h); wipe(HMB, s.b); wipe(HHEAD, s.r); HH.bodyKeep.forEach((q, i) => q[1](s.k[i])); if (s.s) MH.scalp.set(s.s); };
  /* ---------- one body on its way ---------- */
  let end = 0, t0 = 0, last = '';
  function job(dn, age, ok, eff, res) {
    const src = eff ? Object.assign({}, dn, { out: Object.assign({}, dn.out, { [ok]: eff }) }) : dn, ab = ageBucket(age);
    const J = { dn, v: dn._v, src, ab, ok, res, n: 0, save: null, made: null,
      /* what an earlier picture left at this place */
      at(id) { const q = J.save; if (!q || q.id !== id) return null; J.save = null; put(q.state); return q; },
      stop(id, i, value, what) { const t = now(); if (api.log) api.log.push([what, +(t - t0).toFixed(2)]); if (t - t0 > api.worst) { api.worst = t - t0; api.worstAt = what; } last = what; if (t < end) return; J.save = { id, i, value, state: state() }; throw STOP; } };
    J.step = until => {   /* true: ready */
      if (J.made) return true; end = until; t0 = now(); J.n++; api.slices++; const was = HU.res, own = J.src.out; HU.res = J.res; let fx = HFX;
      try {
        if (J.n === 1) { mhShape(J.src, ab); J.stop1('head shape'); }
        if (J.shape !== 2) { if (J.shape !== 1) { mhbShape(J.src, ab); J.shape = 1; J.stop1('body shape'); } bodyDims(J.src, ab); J.shape = 2; J.stop1('measures'); }
        HH.bodyJob = J; J.made = build0.call(null, J.src, ab, ok); J.save = null; return true;
      } catch (e) { if (e !== STOP) throw e; HFX = fx; if (J.src._isw117Out) { J.src.out = J.src._isw117Out; delete J.src._isw117Out; } else if (J.src.out !== own) J.src.out = own; return false; }
      finally { HH.bodyJob = null; HU.res = was; }
    };
    J.stop1 = what => { const t = now(); if (api.log) api.log.push([what, +(t - t0).toFixed(2)]); if (t >= end) throw STOP; };
    return J;
  }
  /* head and trunk lie inside the first of the hosts: they are asked for again on the way back in, and answer with what they made */
  { const h0 = hHead; hHead = function (M, D, dn, faceCol) { const J = HH.bodyJob, q = J && J.save; if (!q || q.id !== 'head' && q.id !== 'trunk') { h0.apply(this, arguments); if (J) J.stop('head', 0, M.v, 'head'); return; }
      put(q.state); if (q.id === 'head') { M.v = q.value; J.save = null; } else for (const k in HMH) if (Array.isArray(HMH[k])) HMH[k] = HMH[k].slice(); };   /* on the way back to the trunk whatever lies between the two is made once more, for nothing: into a list and lists of its own */
    const b0 = mhbBuild; mhbBuild = function (M) { const J = HH.bodyJob, q = J && J.save; if (!q || q.id !== 'trunk') { const r = b0.apply(this, arguments); if (J) { J.ret = r; J.stop('trunk', 0, M.v, 'trunk'); } return r; } J.save = null; put(q.state); M.v = q.value; return J.ret; }; }
  const build0 = buildHuman, READY = [];
  buildHuman = function (dn, age, ok) {
    if (READY.length) for (let i = 0; i < READY.length; i++) { const J = READY[i]; if (J.src.uid === dn.uid && J.v === dn._v && J.ok === ok && J.ab === ageBucket(age) && J.res === (HU.res || 1) && (J.src === dn || J.js === JSON.stringify(dn.out[ok]))) { READY.splice(i, 1); return J.made; } }
    return build0.apply(this, arguments);
  };
  api.job = job; api.STOP = STOP; api.ready = J => { J.js = JSON.stringify(J.src.out[J.ok]); READY.push(J); };
  return api;
})();
