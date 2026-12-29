/* =====================================================================================================================
   055zzzzzzf CLOTHES16 (HH.clothes16): Lisuna's clothes are separate things, and she can change them.
   What: two new outfits (a palm-leaf top, a goat-hide top, one short plaited skirt with a sash, a bone knife and a coil of
   rope), and the outfit she has had until now taken apart, so that every top goes with every skirt. She starts in the palm
   leaf. This file holds what she has on and draws it; the pieces themselves are cut by tools/people/lisuna_outfits.py.
   Why: Jessie, 25 Dec 2026, with two pictures (docs/concepts/lisuna/outfits): "Make these two outfits for lisuna, have her
   start out in the second one until she learns how to change in gameplay"; "swap the tops and skirts"; "Also preserve her
   outfit she has now and allow it to still be work in the closet, with the top and skirt also interchangeable".
   Covered in every pose: a hide wrap lies round her hips under the short skirt and a soft lining under both new tops. They
   are her own skin's shape a few millimetres out, so they bend exactly as she does. Anyone under eighteen keeps the old outfit.
   Research: docs/CLOTHING.md (goat hide, palm and rush of the Canaries).
   Frame rules: one file of points and one picture for all of it (a phone gets the 1024 one), five to eight small draws, no
   allocation in a frame. The old outfit worn whole is still drawn by 055zzz7 in one call, exactly as before.
   What each thing does (Jessie: "Weather and people"): `body()` gives the cold of FIRE16 (055zzk) how warm she is dressed, how much of that is lost when it is
   wet, how much wind comes through and how hot it is in the sun. All those numbers are [G]. The closet itself is 055zzzzzzg.
   The save: clothes16 { top, skirt, cape }. A save made before this file has none, and there she keeps on what she had on: her old outfit.
   ===================================================================================================================== */
const CLOTHES16 = (() => {
  'use strict';
  const TOPS = { palm: 'The palm leaves', hide: 'The goat hide', old: 'The one like Aulinai\'s' }, SKIRTS = { short: 'The short one', old: 'The long one' };
  const fresh = () => ({ top: 'palm', skirt: 'short', cape: 0 });
  /* [G] warm: degrees of cold it keeps off. soak: how much of that is gone when it is wet through. wind: how much of the wind still gets to her. hot: degrees it adds in the sun.
     What everybody else wears counts as 8, .65, 1 and 0 (055zzk), and so did hers until now */
  const FEEL = { palm: { warm: 1, soak: 1, hot: 0 }, hide: { warm: 3, soak: .7, hot: .6 }, 'old': { warm: 4, soak: .65, hot: 1 }, short: { warm: 1.6, soak: .5, hot: 0 }, long: { warm: 3, soak: .6, hot: .5 }, cape: { warm: 6.5, soak: .55, hot: 3.2 } };
  const api = { TOPS, SKIRTS, on: true, err: null, ready: false, draws: 0, give: 0, st: fresh() };
  const ROOT = (typeof LISUNA_BODY !== 'undefined' && LISUNA_BODY.root) || 'characters/lisuna/';
  let J = null, vb = null, ib = null, tex = null;

  /* what is drawn for what she has on: what lies on her skin, her new things, sash and kit, parts of the old outfit. Made once, all six of them */
  const PLAN = {};
  function plan() {
    const p = (n, o) => (o ? J.oldparts : J.parts)[n];
    for (const t in TOPS) for (const s in SKIRTS) {
      const under = ['wrap'], mine = [], old = [], kit = [];
      if (t === 'old') old.push('oldtop', 'oldflap', 'oldsash'); else { under.push(t + 'lining'); mine.push(t, 'drop'); }
      if (s === 'old') { old.push('oldskirt'); if (t !== 'old') { old.push('oldflap'); kit.push('sash2'); } } else { mine.push('skirt'); if (t !== 'old') kit.push('sash'); kit.push('kit'); }
      PLAN[t + s] = { under: under.map(n => p(n, 0)), mine: mine.map(n => p(n, 0)), kit: kit.map(n => p(n, 0)), old: old.map(n => p(n, 1)), knife: s === 'short' };
    }
  }
  const small = () => { try { return iosGpu131 || (navigator.deviceMemory || 8) <= 4 || matchMedia('(pointer:coarse)').matches; } catch (_) { return true; } };
  api.loading = (async () => {
    try {
      const get = async u => { const r = await fetch(ROOT + u); if (!r.ok) throw Error(u + ' ' + r.status); return r; };
      const j = await (await get('wear.json')).json(), k = '?' + j.pic, [bin, im] = await Promise.all([get('wear.bin' + k).then(r => r.arrayBuffer()), ASTC1500.image(ROOT + (small() ? 'wear-1k.jpg' : 'wear.jpg') + k)]);
      const V = gl.ARRAY_BUFFER, E = gl.ELEMENT_ARRAY_BUFFER, eb = gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING), ab = gl.getParameter(gl.ARRAY_BUFFER_BINDING), pt = gl.getParameter(gl.TEXTURE_BINDING_2D);
      vb = gl.createBuffer(); gl.bindBuffer(V, vb); gl.bufferData(V, new Uint8Array(bin, 0, j.points * 32), gl.STATIC_DRAW); ib = gl.createBuffer(); gl.bindBuffer(E, ib); gl.bufferData(E, new Uint8Array(bin, j.points * 32), gl.STATIC_DRAW);
      tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const sharp = gl.getExtension('EXT_texture_filter_anisotropic'); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      gl.bindBuffer(E, eb); gl.bindBuffer(V, ab); gl.bindTexture(gl.TEXTURE_2D, pt); J = j; for (const n in j.oldparts) j.oldparts[n][0] += j.indices; plan(); api.ready = true;
    } catch (x) { api.err = String(x && x.message || x); console.warn('her clothes:', api.err); }
  })();

  const whole = () => !api.on || !api.ready || api.st.top === 'old' && api.st.skirt === 'old';
  /* a short skirt when she sits, kneels or crouches. The bones only bend it, and the crease at the hip then swallows its front; real cloth is as long as before and slides on
     along the thighs. So the front of the skirt hangs on bones of its own, in the places of her feet (23, 25 and 24: no skirt needs those). The first two: each is the thigh's, moved toward the
     knee by the length of cloth the crease would have taken, which is how far the hip is bent times how far the cloth lies in front of the joint. One upload, nothing made. */
  /* api.flat: the skirt without the sliding, so a test can see the difference. api.ease: [left, right] how much of the sliding, [left, right] how much deeper it lies, in metres: for somebody who sits on the side of
     one hip with a hand on the other knee, where the skirt has ridden up and lies flat under the arm (055zzzzzzzn). null: as everywhere */
  api.ease = null;
  let lapB = null; const REACH = .104, HIP = [[7, 23], [9, 25]], p7 = 7 * 16, p9 = 9 * 16;
  function slide(pr, d) {
    const own = HU.bones, O = LISUNA_BODY.origins; if (!O || !own) return; if (!lapB || lapB.length !== own.length) lapB = new Float32Array(own.length); lapB.set(own); let both = 0;
    for (let i = 0; i < 2; i++) {
      const a = HIP[i][0] * 16, b = HIP[i][1] * 16, o = O[HIP[i][0]], q = O[HIP[i][1]], n = Math.hypot(own[a + 4], own[a + 5], own[a + 6]) || 1, x = -own[a + 4] / n, y = -own[a + 5] / n, z = -own[a + 6] / n;
      const down = -(x * own[4] + y * own[5] + z * own[6]), fore = -(x * own[8] + y * own[9] + z * own[10]), bend = Math.atan2(fore, down), s = (api.flat ? 0 : REACH) * (api.ease ? api.ease[i] : 1) * Math.min(2.1, Math.max(0, bend < -1.7 ? 2.1 : bend)), X = q[0] - o[0], Y = q[1] - o[1], Z = q[2] - o[2];
      /* and its weight brings it down: onto the leg, which is thinner out there, and in at the outer side */
      const w = Math.min(1, Math.max(0, (bend - .25) / .95)), k1 = w * w * (3 - 2 * w), sink = (-.012 - (api.ease ? api.ease[2 + i] : 0)) * k1 / n, slim = 1 - .15 * k1; for (let k = 0; k < 4; k++) { lapB[b + k] = own[a + k] * slim; lapB[b + 4 + k] = own[a + 4 + k] - .5 * k1 * own[a + 8 + k]; lapB[b + 8 + k] = own[a + 8 + k]; }
      lapB[b + 12] = own[a + 12] + lapB[b] * X + lapB[b + 4] * Y + own[a + 8] * (Z + sink) + x * s; lapB[b + 13] = own[a + 13] + lapB[b + 1] * X + lapB[b + 5] * Y + own[a + 9] * (Z + sink) + y * s; lapB[b + 14] = own[a + 14] + lapB[b + 2] * X + lapB[b + 6] * Y + own[a + 10] * (Z + sink) + z * s; api.bend = bend; both += k1 / 2;
    }
    /* the middle of the hem lies on neither leg: half of each, and hanging down between them */
    const m = 24 * 16, p = 23 * 16, l = 25 * 16, C = O[24], D = O[23], E = O[25]; for (let k = 0; k < 12; k++) lapB[m + k] = (lapB[p + k] + lapB[l + k]) / 2;
    for (let k = 0; k < 3; k++) lapB[m + 12 + k] = (lapB[p + 12 + k] + lapB[p + k] * (C[0] - D[0]) + lapB[p + 4 + k] * (C[1] - D[1]) + lapB[p + 8 + k] * (C[2] - D[2]) + lapB[l + 12 + k] + lapB[l + k] * (C[0] - E[0]) + lapB[l + 4 + k] * (C[1] - E[1]) + lapB[l + 8 + k] * (C[2] - E[2])) / 2 + lapB[m + 8 + k] * .085 * both;
    /* legs crossed: the knees are far apart, and a hem that nothing holds up would be a rope between them. It falls into her lap, down to where the ankles cross, and out toward them */
    const wide = Math.hypot(own[p7 + 4] - own[p9 + 4], own[p7 + 5] - own[p9 + 5], own[p7 + 6] - own[p9 + 6]) / (Math.hypot(own[4], own[5], own[6]) || 1), f = api.flat ? 0 : both * Math.min(1, Math.max(0, (wide - .45) / .40)); api.wide = wide;
    if (f > 0) { lapB[m + 12] -= own[8] * .070 * f; lapB[m + 13] -= own[9] * .070 * f; lapB[m + 14] -= own[10] * .070 * f; lapB[m + 13] -= .115 * f; }
    api.give = both; HU.bones = lapB; try { rig97Upload(pr); } finally { HU.bones = own; }   /* what is drawn after her clothes (eyes, hair) uses none of the three */
  }
  /* called by 055zzz7 where it would draw her outfit. Says whether it did */
  function draw(pr, c, oldTex, d, age, attrs, dist) {
    if (whole() || !(age >= 18)) return false; const p = PLAN[api.st.top + api.st.skirt]; if (!p) return false; const u = pr.u, a = pr.a, one = q => gl.drawElements(gl.TRIANGLES, q[1], gl.UNSIGNED_SHORT, q[0] * 2);
    if (api.st.skirt === 'short') slide(pr, d);
    /* cloth lies over cloth and over skin: drawn as if a little nearer than it is, more the more she bends, whatever is under it can't come through where she bends. The undercloth itself keeps its place; the sash and what hangs from it lie over all */
    const z = Math.max(.35, dist || 2), pull = -Math.min(60000, (.003 + .011 * (api.st.skirt === 'short' ? api.give : 0)) * .08 * 16777216 / (z * z));
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); attrs(a, vb); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1f(u.uRough, J.rough); for (let i = 0; i < p.under.length; i++) one(p.under[i]); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(0, pull);
    if (p.old.length) { attrs(a, c.vb); gl.bindTexture(gl.TEXTURE_2D, oldTex(3)); for (let i = 0; i < p.old.length; i++) one(p.old[i]); }   /* oldTex: asks for the picture of that outfit (055zzz7 pic) */
    attrs(a, vb); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1f(u.uRough, J.rough); for (let i = 0; i < p.mine.length; i++) one(p.mine[i]); gl.polygonOffset(0, pull * 2); for (let i = 0; i < p.kit.length; i++) one(p.kit[i]); if (p.knife && api.knife()) one(J.parts.knife); gl.polygonOffset(0, 0); gl.disable(gl.POLYGON_OFFSET_FILL); api.draws++; return true;
  }
  /* its handle shows when the knife is hers and not in her hand */
  api.knife = () => { try { const r = typeof SAFE16 !== 'undefined' ? SAFE16.rec() : null; return !r || r.x === null || !!r.knife; } catch (_) { return true; } };
  /* all of it together, written into one object that is kept */
  const FELT = { warm: 8, soak: .65, wind: 1, hot: 0 };
  api.feel = FEEL; api.body = () => {
    const a = FEEL[api.st.top] || FEEL.old, b = api.st.skirt === 'old' ? FEEL.long : FEEL.short, c = api.st.cape ? FEEL.cape : null, w = 1 + a.warm + b.warm + (c ? c.warm : 0);
    FELT.warm = w; FELT.soak = (a.warm * a.soak + b.warm * b.soak + (c ? c.warm * c.soak : 0)) / w; FELT.wind = c ? .45 : 1; FELT.hot = a.hot + b.hot + (c ? c.hot : 0); return FELT;
  };
  /* a garment on a peg: every bone the same, so it hangs as one thing; flat, because nobody is in it. M: where its rest place goes (4 by 4, by columns) */
  let hung = null; const ON = { palm: ['palm'], hide: ['hide'], short: ['skirt'], sash: ['sash'], kit: ['kit'], oldtop: ['oldtop', 'oldflap'], oldskirt: ['oldskirt', 'oldsash'] };   /* her necklace stays on her */
  api.ON = ON; api.hang = (pr, what, M, c, oldTex, attrs) => {
    const O = LISUNA_BODY.origins, own = HU.bones, L = ON[what]; if (!api.ready || !O || !own || !L) return false; if (!hung || hung.length !== own.length) hung = new Float32Array(own.length);
    for (let i = 0; i < O.length; i++) { const k = i * 16, o = O[i]; for (let q = 0; q < 12; q++) hung[k + q] = M[q]; for (let q = 0; q < 3; q++) hung[k + 12 + q] = M[12 + q] + M[q] * o[0] + M[4 + q] * o[1] + M[8 + q] * o[2]; hung[k + 15] = 1; }
    const isOld = what === 'oldtop' || what === 'oldskirt', P = isOld ? J.oldparts : J.parts; HU.bones = hung; try { rig97Upload(pr); } finally { HU.bones = own; }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); attrs(pr.a, isOld ? c.vb : vb); gl.bindTexture(gl.TEXTURE_2D, isOld ? oldTex(3) : tex); gl.uniform1f(pr.u.uRough, J.rough); for (let i = 0; i < L.length; i++) { const q = P[L[i]]; gl.drawElements(gl.TRIANGLES, q[1], gl.UNSIGNED_SHORT, q[0] * 2); } return true;
  };
  api.reset = () => { Object.assign(api.st, fresh()); };
  api.wear = (top, skirt) => { if (top && TOPS[top]) api.st.top = top; if (skirt && SKIRTS[skirt]) api.st.skirt = skirt; };
  /* ---------- the save ---------- */
  try {
    HH.on('extSave:filter', d => { try { if (d) d.clothes16 = { top: api.st.top, skirt: api.st.skirt, cape: api.st.cape ? 1 : 0 }; } catch (_) {} return d; }, { id: 'extSave@clothes16', owner: 'claudeA', order: 99562 });
    HH.on('extLoad:after', d => { try { const c = d && d.clothes16; if (c && typeof c === 'object') { api.st.top = Object.prototype.hasOwnProperty.call(TOPS, c.top) ? c.top : 'old'; api.st.skirt = Object.prototype.hasOwnProperty.call(SKIRTS, c.skirt) ? c.skirt : 'old'; api.st.cape = c.cape ? 1 : 0; } else { api.st.top = api.st.skirt = 'old'; api.st.cape = 0; } } catch (x) { api.err = 'load ' + x; } }, { id: 'extLoad@clothes16', owner: 'claudeA', order: 99563 });
    HH.on('startGame:before', () => { try { api.reset(); } catch (_) {} }, { id: 'startGame@clothes16', owner: 'claudeA', order: 99564 });
  } catch (x) { api.err = 'hooks ' + x; }
  if (typeof LISUNA_BODY !== 'undefined') LISUNA_BODY.dress = draw;
  if (typeof window !== 'undefined') window.CLOTHES16 = api; HH.clothes16 = api; return api;
})();
