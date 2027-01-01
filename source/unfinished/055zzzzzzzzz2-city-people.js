/* =====================================================================================================================
   055zzzzzzzzz2 CITYPEOPLE16: whoever stands and walks in the city of 2026 is somebody, made by the character customization.
   What: the time caves (054i, 054p, 055zf) show the island as it is in 2026 for six seconds: three people at the rail of the viewing deck, others on the pavements. They were the old bodies. Now each of them is thrown by
   MADE16 (055zzz7f) like anybody new: a head, nine parts, skin, eyes, hair and years of their own, and never anybody's whole face; drawn by MADEDRAW16 (055zzz7g). Their clothes are the looks of 054j, cut anew on their own skin (055zzzzzzzzz1).
   Why: Jessie, 1 Jan 2027: "Just make sure that the models in those screenshots that you sent me are the new models. Just create random people in the character customization."
   Who they are [docs/CITY-PEOPLE-2026.md]: at the rail visitors, mostly from the north of Europe; on the pavement people who live there, nearly a quarter of them born abroad, above all in Venezuela, Cuba, Colombia and Italy [S].
   What people of today's islands look like follows from what they are: both of the game's peoples at once, 16 to 31 of a hundred parts from the island's own [S], so most are thrown out of both rows of FEATURES16.
   How it stays quick: six seconds are too short to make anybody. They are made one at a time while she walks up to such a cave (CALL metres), and only those who are whole are put into the picture; whoever is missing is the old
   body as before. After a visit they are let go, and the next visit has others. Nothing here is saved, and nobody in the 1400s is touched. The creator for the player stays shut (HEIRFACE16.live): this asks MADE16 directly.
   Off: ?citypeople=off. Ask: HH.city16.
   ===================================================================================================================== */
const CITYPEOPLE16 = (() => {
  const api = { on: !/[?&]citypeople=off\b/.test(location.search), err: null, made: 0, shown: 0, ms: [], pool: [], CALL: 46, LEAVE: 90, SKY: 3.6 };
  const bad = (w, x) => { api.err = (w + ': ' + String(x && x.stack || x)).slice(0, 400); try { logErr('city16 ' + api.err, 'city16'); } catch (_) {} };
  const usable = () => api.on && typeof MADE16 !== 'undefined' && typeof MADEDRAW16 !== 'undefined' && typeof FEATURES16 !== 'undefined' && typeof PEOPLE16 !== 'undefined' && PEOPLE16.on && S.people16 !== false && S.made16 !== false && typeof TC112 !== 'undefined';
  const cl = (x, a, b) => x < a ? a : x > b ? b : x, ss = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rng = s => { s = s >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const of = (l, rn) => { let t = 0; for (const q of l) t += q[1]; let u = rn() * t; for (const q of l) if ((u -= q[1]) <= 0) return q; return l[l.length - 1]; };
  const phone = () => (S.quality ?? 1) === 0 || HU.res < .7;

  /* ---------- who ----------
     name, weight, row of FEATURES16, skin (m from, to: 055zzz7w), hair colours, eyes (numbers there), how red the sun has made them. Weights at the rail: [S] one month of arrivals (April 2025), rounded; on the pavement: [S] the census; skin, hair and eyes: [G] */
  const FAIR = { hair: [[2, 14], [3, 22], [5, 22], [6, 22], [7, 12], [4, 4], [8, 4]], eyes: [[3, 36], [2, 12], [4, 14], [1, 18], [0, 20]] };
  const VISITORS = [['north', 62, 'castilian', [90, 250], FAIR, [30, 74]], ['south', 24, 'castilian', [180, 470], null, [14, 50]], ['brown', 9, 'two', [820, 1250], null, [0, 20]], ['islander', 5, 'two', [260, 640], null, [10, 40]]];
  const LOCALS = [['islander', 64, 'two', [230, 700], null, [14, 48]], ['south', 13, 'castilian', [170, 470], null, [10, 40]], ['overseas', 13, 'two', [420, 1120], null, [6, 30]], ['north', 7, 'castilian', [90, 250], FAIR, [20, 60]], ['brown', 3, 'two', [900, 1300], null, [0, 16]]];
  /* how hair is worn now: of the game's own styles those that nobody would look twice at today */
  const HAIR = { f: [['loose-long', 24], ['tied-back', 20], ['half-tied', 14], ['low-knot', 12], ['dark-waves', 8], ['shoulder-curls', 8], ['slick-braid', 6], ['short-curls', 4], ['collar-curls', 4]], m: [['forward-crop', 22], ['short-waves', 20], ['shear-crop', 16], ['short-curls', 14], ['square-crop', 8], ['shorn', 8], ['close-curls', 5], ['dark-waves', 4], ['tied-back', 3]] };
  const BEARD = [['none', 46], ['stubble', 28], ['short', 18], ['full', 6], ['chin', 2]];
  /* d: somebody of 2026 as 054i makes them, clothes and all. Afterwards the same somebody with a face of their own */
  function person(d, seed, where) {
    const rn = rng(seed ^ 0x2C1B3C6D), q = of(where, rn), sex = (d.frame ?? .5) < .5 ? 'f' : 'm', old = !!(d.out.everyday.mod && d.out.everyday.mod.older), age = Math.round(old ? 58 + rn() * 17 : 19 + Math.pow(rn(), 1.25) * 38), r = MADE16.random({ people: q[2], sex, seed, age }); if (!r || !r.parts) return false;
    FEATURES16.body(d, q[2], sex, seed); d.sex = sex; d.height = cl((d.height ?? .5) + .16, 0, 1);      /* people stand a hand taller than in the 1400s, and many carry more [G] */ const more = rn() < .45 ? rn() * .18 : 0; if (sex === 'f') { d.hips = +(d.hips * .5 + .17).toFixed(3); if (d.rf) for (const i of [6, 7, 8]) d.rf[i] = +(.5 + (d.rf[i] - .5) * .45).toFixed(3); }      /* measured (1 Jan 2027): with the builds as they are thrown for the 1400s women of 1.7 m had hips of 43 to 49 cm across */ d.fat = d.baseFat = cl(d.fat + more, .06, .8);
    const s = r.skin, lo = q[3][0], hi = q[3][1]; s.m = Math.round(lo + (hi - lo) * (rn() + rn()) / 2); s.su = Math.round(q[5][0] + (q[5][1] - q[5][0]) * rn()); if (q[4]) { const h = of(q[4].hair, rn)[0], e = of(q[4].eyes, rn)[0], c = typeof PAGES16 !== 'undefined' && PAGES16.HAIRCOL && PAGES16.HAIRCOL[h]; r.eye = [e, e]; if (c) { r.hair.root = c.root.slice(); r.hair.tip = c.tip.slice(); } if (rn() < .4) s.fr = Math.round(10 + rn() * 40); }
    r.hair.style = of(HAIR[sex], rn)[0]; r.hair.grey = age < 38 ? 0 : sex === 'f' && rn() < .5 ? 0 : Math.round(ss(36, 72, age) * (70 + rn() * 30));      /* every second woman has hers dyed [G] */
    if (sex === 'm') { const b = of(BEARD, rn)[0]; if (b === 'none') delete r.beard; else r.beard = { style: b }; } else delete r.beard; if (!r.beard) d.beard = 'none'; s.ln = Math.round(ss(30, 82, age) * 84);
    d.face16 = r; try { if (MADE16.shapesToGenes) MADE16.shapesToGenes(r, d); if (typeof PAGES16 !== 'undefined' && PAGES16.genes) PAGES16.genes(r, d); } catch (x) { bad('genes', x); } d.city16 = { age, who: q[0] }; d._v = (Number(d._v) || 1) + 1; api.made++; return true;
  }
  api.person = person;

  /* ---------- made ahead, one at a time ---------- */
  const name = d => 'made:' + d.uid, ready = d => { try { return MADEDRAW16.ready(d); } catch (_) { return false; } }; api.ready = ready;
  let asked = false, making = false, visit = 0, near = 1e9;
  const count = () => phone() ? 5 : 11;
  function drop(d) { try { if (typeof CITYWEAR16 !== 'undefined') CITYWEAR16.free(d); MADEDRAW16.free(name(d)); } catch (x) { bad('free', x); } }
  function letGo() { for (const d of api.pool.splice(0)) drop(d); }
  function caveAt() { let b = 1e9; for (const c of TC112.caves) { const d = Math.hypot((c.mx ?? c.x) - P.x, (c.mz ?? c.z) - P.z); if (d < b) b = d; } return b; }
  function keep() { const now = performance.now(); for (const d of api.pool) { const e = PEOPLE16.sets.get(name(d)); if (e && e.state === 1) { e.used = now; if (e.d > 4) e.d = 4; } } }
  /* PEOPLE16 asks three times a second who is near, and then gives leave to make one: this follows what was there before (the Pale: 055zzzzzzze) */
  const near0 = PEOPLE16.near16, make0 = PEOPLE16.make16;
  PEOPLE16.near16 = function (far) { if (near0) near0.apply(this, arguments); if (!usable() || !TC112.caves || !TC112.caves.length) return; if (TC112.vis) { keep(); return; } near = caveAt();
    if (near > api.LEAVE) { if (api.pool.length) letGo(); return; } if (near < api.CALL && !asked) { asked = true; MADEDRAW16.load().catch(x => { asked = false; bad('load', x); }); } keep(); };
  PEOPLE16.make16 = function (space) { if (make0) make0.apply(this, arguments); if (!usable() || making || TC112.vis || near > api.CALL || !MADE16.ready || MADEDRAW16.files() !== 1) return; api.next(space); };
  api.next = function (space) {
    const i = api.pool.length; if (i >= count() || making || space && !space(6)) return null; const seed = FEATURES16.seedOf('city16:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + visit + ':' + i + ':' + (api.salt || (api.salt = Math.random() * 1e9 | 0))) || 1, rn = rng(seed); let d = null;
    try { /* nobody in what somebody else here has on */ const same = (a, b) => a && b && (a.n === b.n || a.topRGB === b.topRGB && a.top !== undefined); for (let k = 0; k < 9; k++) { d = tcModernDNA112(rn); const q = d.out.everyday.mod; if (!api.pool.slice(-6).some(e => same(e.out.everyday.mod, q))) break; } if (!person(d, seed, i < 3 ? VISITORS : LOCALS)) return null; } catch (x) { bad('person', x); return null; }
    making = true; const t0 = performance.now(); return MADEDRAW16.show(d, d.city16.age).then(async ok => { if (ok && typeof CITYWEAR16 !== 'undefined') await CITYWEAR16.make(d, i < 3 && !phone(), rn); return ok; }).then(ok => { if (ok && !TC112.vis || ok && api.hold) api.pool.push(d); else drop(d); api.ms.push(Math.round(performance.now() - t0)); if (api.ms.length > 40) api.ms.shift(); return d; }).catch(x => { bad('make', x); }).finally(() => { making = false; });
  };

  /* ---------- into the picture ---------- */
  { const s0 = tcNowSetup112; tcNowSetup112 = function (v) { const r = s0.apply(this, arguments); if (usable()) try { api.place(v); } catch (x) { bad('place', x); } return r; }; }
  /* the first three to the rail, the rest to whoever walks nearest to the eye, those before it first */
  api.place = function (v) {
    const L = api.pool.filter(ready); let k = 0; api.shown = 0; if (!L.length) return; for (const p of v.tour || []) if (k < L.length) { p.dn = L[k++]; api.shown++; }
    const cam = v.cam, fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), at = new Map(); for (const q of tcPeople112(v, 0)) at.set(q.dn, q); const W = []; for (const p of v.people || []) { const q = at.get(p.dn); if (!q) continue; const x = q.x - cam.x, z = q.z - cam.z, d = Math.hypot(x, z); W.push([d * ((x * fx + z * fz) / (d || 1) > .3 ? 1 : 2.4), p]); }
    W.sort((a, b) => a[0] - b[0]); for (const [, p] of W) { if (k >= L.length) break; p.dn = L[k++]; api.shown++; }
  };
  /* in 2026 one sees them from further off than the villagers (22 m, 10 on a phone: 055zzz7b): they are few, and nobody else is there to be drawn */
  { const r0 = PEOPLE16.range; PEOPLE16.range = function () { const r = r0.apply(this, arguments); return api.on && TC112.vis && TC112.vis.era === 'now' ? r * 1.7 : r; }; }
  /* The vision has a daylight of its own, and the island's (L116) is off in it. What is drawn by LEADSKIN16 then falls back on a plain lamp whose sky is so faint that whoever stood with the sun before them was black from behind (1 Jan 2027).
     Under an open sky the shade is about a third as bright as the sun's side [G, the island's own noon: L116's sky and ground]: so much sky is given here, by day; at night as little as that world has */
  { const l0 = LEADSKIN16.lamp; LEADSKIN16.lamp = function (u, L) { const r = l0.apply(this, arguments), v = TC112.vis; if (v && u.uAmbient && L && L.amb !== undefined) gl.uniform1f(u.uAmbient, cl(L.amb * api.SKY, .16, 1.1)); return r; }; }
  { const t0 = tcStop112; tcStop112 = function () { const v = TC112.vis, r = t0.apply(this, arguments); if (v) { visit++; if (v.era === 'now' && !api.hold) letGo(); } return r; }; }
  HH.city16 = api; return api;
})();
