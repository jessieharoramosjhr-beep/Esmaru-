/* PHONEFACE16 · how finely somebody is made on a phone (Jessie, 20 Dec: "fix the scary iPhone faces"; 28 Dec: "I can't
   even play the first supper without it like glitching out ... you can't even move the camera without it like taking like
   4 seconds").
   20 Dec: phone mode (051, S.phone1202) builds every person at crowd detail .48. At that detail the head uses the lowest
   face mesh (lod 3 in 010's head build), which drops the eye and mouth shapes. Up close, at Lisuna's supper, the guests then
   showed white slits and dots for eyes. So people within 7 m were built at 1.3, as on a desktop (011 huPick, tier 0).
   28 Dec: 1.3 is 110,000 to 137,000 points, 7 to 9 MB and a quarter to a third of a second each. In Ralena's memory of the raid
   nine people without a model of their own stand about; every one was made that finely, however far off, 70 MB where 051 allows
   40, so in every picture each one threw somebody else out, and all nine were built again: three seconds a picture
   (docs/PERFORMANCE.md). And whoever stood nearer than 3.2 m (tier 3, 010) had been left out: the closest face was the crudest.
   What this does: on phones the detail follows how many picture points a metre of somebody takes up.
     CLOSE 1.3 for a face that fills the picture; MID .9, the same body, face, eyes and mouth on a third of the triangles, for
     anybody one can make out; FAR .48, the crowd body, beyond that.
   In play one new body a picture, a plainer one standing in until then, so nobody blinks out. In a scene (031 c117DrawActors)
   the first one a picture is made as finely as it is wanted, the others start plain and get finer one a picture; whoever is
   already finer than needed stays as they are.
   api.ahead(list): people a scene is about to need, made one at a time beforehand, while the lens is still.
   Frame rules: no new shaders, no change off the phone; a few short keys a person a picture. */
(function () {
  'use strict';
  const CLOSE = 1.3, MID = .9, FAR = .48, CLOSE_MAX = 6;
  const on = () => S.phone1202 === true;
  const api = HH.phoneFaces16 = { CLOSE, MID, FAR, CLOSE_MAX, close: 700, mid: 80, only: 0, waiting: 0, made: 0, ms: 0, worst: 0, err: null };
  let n = 0, px = 0, casting = false;
  /* picture points to a metre at that distance, for the sharpest picture this screen can have, so that the changing sharpness (055zzc) never changes who is made how. A long lens counts like coming closer */
  let tall = 0, tallAt = -1e9; const height = () => { const t = performance.now(); if (t - tallAt > 1000) { tallAt = t; tall = innerHeight * Math.min(window.devicePixelRatio || 1, 1.5) * .5; } return tall; };   /* asked once a second: the browser lays the whole page out anew to answer (half a thousandth of a second a picture) */
  const size = (x, y, z) => { const f = Math.hypot(mVP[1], mVP[5], mVP[9]) || 1.4, d = Math.hypot(x - camEx, y + 1 - camEy, z - camEz); return height() * f / Math.max(.3, d); };
  const wants = p => p > api.close ? CLOSE : p > api.mid ? MID : FAR;
  /* is their head or chest in the picture? Somebody beside or behind the lens is not made finer, however near they stand */
  const inView = (x, y, z) => { const h = y + 1.2, w = mVP[3] * x + mVP[7] * h + mVP[11] * z + mVP[15]; if (w < .1) return false; const q = w * 1.1 + .7; return Math.abs(mVP[0] * x + mVP[4] * h + mVP[8] * z + mVP[12]) < q && Math.abs(mVP[1] * x + mVP[5] * h + mVP[9] * z + mVP[13]) < q + .8; };
  /* and only once they have stayed there: the finest body is 8 MB and the longest wait of all (a fifth of a second to half a second), too much for somebody who walks past the lens */
  let by = null, byAt = 0;
  const seenAs = (dn, x, y, z) => { const p = size(x, y, z); if (p <= api.close) { if (by === dn) by = null; return p; } if (!inView(x, y, z)) return api.close; const t = performance.now(); if (by !== dn) { by = dn; byAt = t; } return t - byAt > 700 ? p : api.close; };
  function has(l, dn, age, ok, eff) { const b = HU.res; HU.res = l; try { return HU.cache.has(huKey(dn, age, ok, eff)); } finally { HU.res = b; } }
  /* ---------- people in play: 007, 010 and the others ask huPick, then draw with what it says ---------- */
  let seen = null;
  { const h0 = humanDraw; humanDraw = function (e) { seen = e; try { return h0.apply(this, arguments); } finally { seen = null; } };
    const c0 = cannibalDraw; cannibalDraw = function (e) { seen = e; try { return c0.apply(this, arguments); } finally { seen = null; } }; }
  const pick0 = huPick;
  huPick = function (dn, age, ok, eff, tier) {
    if (!on() || tier !== 0 && tier !== 3 || HU.singleActorDetail > 0) return pick0.apply(this, arguments);
    let want = seen ? wants(seenAs(dn, seen.x, seen.y, seen.z)) : MID; if (want === FAR) want = MID;   /* inside 7 m a face is a face */
    if (want === CLOSE && n >= CLOSE_MAX) want = MID;
    HU.skipE = false; n++;
    if (has(want, dn, age, ok, eff)) return want;
    if (want === MID && has(CLOSE, dn, age, ok, eff)) return CLOSE;
    if (HU.builds < 1) { HU.builds++; return want; }
    if (want === CLOSE && has(MID, dn, age, ok, eff)) return MID;
    return pick0.apply(this, arguments);
  };
  /* ---------- people in a scene ---------- */
  { const a0 = c117DrawActors; c117DrawActors = function () { const was = casting; casting = on(); try { return a0.apply(this, arguments); } finally { casting = was; } }; }
  HH.on('drawHumanMesh:before', function (dn, age, ok, eff, x, y, z) { px = casting ? seenAs(dn, x, y, z) : 0; }, { id: 'drawHumanMesh@phonefaces16', owner: 'claudeB', order: 899996 });
  function inScene(dn, age, ok, eff) {
    if (api.only) return api.only; const want = wants(px); if (has(want, dn, age, ok, eff)) return want; if (HH.bodySteps16 && HH.bodySteps16.own(dn, ok, want)) return want;   /* nothing is made for them, so they don't take the one turn there is a picture */
    if (want < CLOSE && has(CLOSE, dn, age, ok, eff)) return CLOSE; if (want < MID && has(MID, dn, age, ok, eff)) return MID;
    if (HU.builds < 1) { HU.builds++; const o = HH.bodySteps16 ? HH.bodySteps16.instead(dn, age, ok, eff, want, true) : 0; if (o > 0) { HU.builds--; return o; } return want; }   /* with a plainer one there, the finer one is made a little in every picture (055zzzzzzzk) */
    return want > MID && has(MID, dn, age, ok, eff) ? MID : FAR;
  }
  /* how finely somebody in a scene is going to be drawn, for whoever asks before this module does (055zzzzzzx). It took the 1.3 every scene begins with, for all of them, however small they stood in the picture: 8 MB each, made,
     never drawn, let go after two and a half seconds and asked for again, one after the other all through Ralena's memory of the raid (29 Dec 2026, docs/PERFORMANCE-MISTAKES.md) */
  api.wanted = (dn, age, ok, eff, l) => { if (!on() || !casting || !(px > 0) || l !== CLOSE || HU.singleActorDetail > 0) return l; if (api.only) return api.only;
    const want = wants(px); return has(want, dn, age, ok, eff) ? want : want < CLOSE && has(CLOSE, dn, age, ok, eff) ? CLOSE : want < MID && has(MID, dn, age, ok, eff) ? MID : want; };
  const mesh0 = meshFor;
  meshFor = function (dn, age, ok, eff) {
    if (!on() || HU.singleActorDetail > 0) return mesh0.apply(this, arguments);
    let l = HU.res; if (l === CLOSE && casting && px > 0) l = HU.measure16 ? MID : inScene(dn, age, ok, eff); else if (HU.measure16 && l > MID) l = MID;   /* only their measures are wanted (055zzzzzzx): the plainer body has the same ones */
    if (l !== CLOSE && l !== MID && !(casting && l === FAR)) return mesh0.apply(this, arguments);
    HU.singleActorDetail = l;
    try { return mesh0.apply(this, arguments); } finally { HU.singleActorDetail = 0; }
  };
  const flush0 = flushHumans;
  flushHumans = function () { try { return flush0.apply(this, arguments); } finally { n = 0; } };
  /* ---------- people a scene is about to need ----------
     Behind the dark a scene opens with where that can be (WARM16, 055zzzzzzz). What is asked for later: one at a time, at least a
     second apart, in a picture in which nobody else is made and the lens has been still for a moment; after five seconds of a lens
     that never rests, all the same. Best of all is the picture after a cut: the lens stands somewhere else, and nobody sees that it stood
     there a tenth of a second longer. Whoever is asked for with cut: true (WARM16: the people who live near) waits for one. */
  const Q = []; let last = 0, still = 0, ey = 0, ep = 0, lx = 0, ly = 0, lz = 0;
  api.ahead = list => { for (const q of list) if (q && (q.dna || q.make)) Q.push(q); api.waiting = Q.length; return Q.length; };   /* on a computer too: there a scene draws everybody at 1.3 and made them all in its first picture */
  api.forget = () => { Q.length = api.waiting = 0; };
  api.next = calm => {   /* true: one was made. calm: no cut just now */
    while (Q.length) {
      const i = calm ? Q.findIndex(x => !x.cut) : 0; if (i < 0) return false; const q0 = Q.splice(i, 1)[0]; api.waiting = Q.length; if (q0.when && !q0.when()) continue;
      const q = q0.make ? Object.assign(q0, q0.make()) : q0, l = q.detail || (on() || q.measures ? MID : CLOSE); if (!q.dna || has(l, q.dna, q.age, q.ok || 'everyday', q.eff || null)) continue;
      const t = performance.now(), ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), was = HU.res, one = HU.singleActorDetail; HU.res = l; if (on()) HU.singleActorDetail = l;
      try { if (q.measures && HH.unseen16) HH.unseen16.measure(q.dna, q.age, q.ok || 'everyday', q.eff || null); else meshFor(q.dna, q.age, q.ok || 'everyday', q.eff || null); } catch (x) { api.err = String(x && x.message || x); }
      finally { HU.res = was; HU.singleActorDetail = one; gl.bindBuffer(gl.ARRAY_BUFFER, ab); }
      const ms = performance.now() - t; api.made++; api.ms += ms; api.worst = Math.max(api.worst, ms); return true;
    }
    return false;
  };
  HH.on('render:before', function () {
    if (!Q.length) return; const B = HH.bodySteps16;
    if (B && B.free() && !B.room()) return; if (B && B.free()) {   /* a little in every picture: no still moment and no cut has to be waited for (055zzzzzzzk) */
      const q0 = Q[0]; if (q0.when && !q0.when()) { Q.shift(); api.waiting = Q.length; return; } const q = q0.make ? Object.assign(q0, q0.make()) : q0; q0.make = null; if (!q.dna || B.take(q)) { Q.shift(); api.waiting = Q.length; return; } }
    const t = performance.now(), moved = Math.abs(mVP[0] - ey) + Math.abs(mVP[9] - ep) > .004, cut = Math.abs(camEx - lx) + Math.abs(camEy - ly) + Math.abs(camEz - lz) > 1.2; ey = mVP[0]; ep = mVP[9]; lx = camEx; ly = camEy; lz = camEz; still = moved ? 0 : still + 1;
    if (HU.builds > 0 || !(cut && t - last > 300) && (t - last < 1000 || still < 3 && t - last < 5000)) return; if (!last) { last = t - 700; return; }
    if (api.next(!cut)) { HU.builds++; last = performance.now(); if (cut) api.cuts = (api.cuts || 0) + 1; }
  }, { id: 'render@phonefaces16', owner: 'claudeB', order: 8, stage: 'render#light116' });
  api.closeKeys = () => [...HU.cache.keys()].filter(k => k.includes(':' + CLOSE + ':') || k.includes(':' + MID + ':')).length;
})();
