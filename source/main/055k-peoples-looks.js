/* ===================== [PEOPLES' LOOKS v1.12.5] BEGIN ===================== */
/* owner claudeA. Jessie: "make sure to better assign appearances for each group of people, they should all look differently as they
   all come from different parts of the world", then "research genealogy and anthropology and find why people from certain areas look
   the way they do". Before this, every settler, English and French person was drawn from one random pool (any skin from palest to
   darkest, any hair colour), and the Keilan were five shades of dark brown. Each person now gets the looks of where their people
   come from. The full research, with sources, is in docs/research/peoples-appearance.md. In short:
   - Skin follows sunlight over many generations (Jablonski & Chaplin): dark skin shields folate under strong UV near the equator;
     lighter skin lets weak northern sun make vitamin D. In Europe the light-skin variants (SLC24A5, SLC45A2) spread only in the
     last ~8,000 years, brought by farmers and favoured afterwards; the Mediterranean stayed olive.
   - Light eyes come from one regulatory variant near OCA2 (HERC2 rs12913832), common in northern Europe and rarer southward.
     Red hair (MC1R) is most common in Ireland, Scotland and Wales and rare where the sun is strong.
   - Tightly coiled hair shades the scalp best under a high sun (Lasisi 2023). Nostril width follows warm, humid air (Zaidi 2017):
     wider in hot wet climates, narrower in cold dry ones. Long limbs for one's height suit hot, dry country (Allen's rule).
   - Drift and isolation matter as much: the Basques kept an Iron Age Iberian make-up; the Keilan, like the real Guanches, came from
     Amazigh (Berber) North Africa and were cut off on the island for more than a thousand years. Chroniclers wrote that the people
     of the north of Tenerife were fair and some blond, those of the south dark; genomes point to light-to-medium skin, mostly dark
     hair and brown eyes, with a few light eyes.
     The Keilan are brown, every one of them (Jessie, 24 Dec 2026: "Make sure none of these people look white. They're literally from
     the Canary Islands, or they're based off of people from there"), and they are not all one brown (Jessie, the same day: "There should be
     variations"). Two things vary, each on its own: how deep the skin is, from a light brown to a deep one, and its undertone, from olive and
     golden to red-brown. The range is that of the named cast in game/story/cast.json, from Bram and Kellan at the lighter end to Ivo at the
     darker, and from Kellan's olive to Ivo's red-brown. Until then this table gave them skin as light as (.80,.62,.47), one in ten a fair
     skin with blond hair, and it did so to the named cast too, over the skin the cast file gives them.
   Every look is a range, not a single face: people of one group still differ from each other, and groups overlap at the edges.
   Applied once per person (dna.look1125). Children born in the game inherit from their parents as before and are left alone.
   The player, and anyone the player made or scanned, is never changed. Free-play worlds keep their mixed random towns. */
const LOOKS1125 = {
  /* skin: two colours to choose between (lighter, darker); hair/eye: [index into HAIR_COLS / EYE_COLS, weight];
     face/body: shifts of the 0..1 sliders from the middle; fr: chance of freckles */
  castilian: { name: 'Castilian', skin: [[.88, .72, .58], [.70, .51, .37]], hair: [[0, 30], [1, 40], [2, 18], [3, 6], [7, 4], [4, 2]], eye: [[0, 52], [6, 14], [1, 16], [2, 9], [3, 6], [4, 3]], fr: .05,
    face: { noseLen: .06, noseW: -.04, browThick: .05, jaw: .02 }, body: {} },
  basque: { name: 'Basque', skin: [[.93, .79, .67], [.80, .62, .48]], hair: [[1, 40], [2, 28], [0, 14], [3, 12], [7, 6]], eye: [[0, 38], [1, 20], [2, 16], [3, 16], [4, 10]], fr: .1,
    face: { noseLen: .1, noseW: -.06, headL: .08, chin: .06 }, body: { height: .03 } },
  genoese: { name: 'Ligurian', skin: [[.89, .74, .61], [.73, .54, .40]], hair: [[1, 45], [0, 24], [2, 20], [3, 7], [7, 4]], eye: [[0, 48], [1, 22], [2, 12], [3, 10], [4, 8]], fr: .06,
    face: { noseLen: .07, noseW: -.03 }, body: {} },
  sephardic: { name: 'Sephardic', skin: [[.87, .71, .57], [.71, .52, .38]], hair: [[0, 40], [1, 44], [2, 14], [7, 2]], eye: [[0, 60], [6, 12], [1, 16], [2, 8], [3, 4]], fr: .04, curly: .45,
    face: { noseLen: .06, browThick: .06 }, body: {} },
  granada: { name: 'Granadan', skin: [[.80, .62, .47], [.60, .42, .30]], hair: [[0, 56], [1, 40], [2, 4]], eye: [[0, 60], [6, 26], [1, 12], [2, 2]], fr: .02, curly: .4,
    face: { noseLen: .05, browThick: .08, lipFull: .04 }, body: {} },
  english: { name: 'English', skin: [[.99, .87, .79], [.90, .74, .62]], hair: [[1, 20], [2, 28], [3, 20], [4, 12], [5, 8], [7, 6], [8, 6]], eye: [[3, 34], [4, 14], [2, 10], [1, 14], [0, 28]], fr: .35,
    face: { noseW: -.1, noseLen: .04, lipFull: -.06 }, body: { height: .02 } },
  french: { name: 'French', skin: [[.96, .82, .71], [.82, .64, .50]], hair: [[1, 34], [2, 30], [0, 10], [3, 13], [4, 7], [7, 4], [8, 2]], eye: [[0, 40], [1, 20], [3, 20], [2, 10], [4, 10]], fr: .15,
    face: { noseW: -.06, noseLen: .04 }, body: {} },
  /* the Keilan: Amazigh North African roots, more than a thousand years alone on a sunny island, sun-darkened by outdoor life */
  keilan: { name: 'Keilan', skin: [[.58, .415, .29], [.30, .185, .118]], under: 1, fair: { skin: [.60, .435, .31], hair: [[1, 60], [2, 40]], eye: [[1, 45], [5, 25], [0, 22], [2, 8]], p: .1 }, /* fair here is a lighter brown, brown hair, hazel or amber eyes */
    hair: [[0, 52], [1, 44], [2, 4]], eye: [[0, 56], [6, 24], [1, 14], [5, 4], [2, 2]], fr: .04,
    face: { noseLen: .04, cheek: .06, jaw: .06, browThick: .04 }, body: { fit: .08, shoulders: .05 } },
  canarian: { alias: 'keilan' },
  /* the mainland peoples keep the skin and hair styles their story gives them; these are face and body only */
  ndasaro: { name: 'Ndasaro', mainland: 1, eye: [[6, 55], [0, 45]], face: { noseW: .14, lipFull: .14, noseLen: -.02 }, body: { height: .16, legs: .16, fat: -.08 } }, /* hot, dry savanna */
  talowe: { name: 'Tálowe', mainland: 1, eye: [[6, 50], [0, 50]], face: { noseW: .24, lipFull: .2, noseLen: -.06 }, body: { height: .02, legs: .04 } }, /* humid forest and lagoon */
  hirombe: { name: 'Hirombe', mainland: 1, eye: [[6, 52], [0, 48]], face: { noseW: .22, lipFull: .18, noseLen: -.05 }, body: { height: -.05, fit: .1 } }, /* mangrove coast */
  senegambia: { name: 'Senegambian', mainland: 1, skin: [[.30, .20, .14], [.20, .13, .09]], hair: [[0, 100]], styles: [['coils', .3], ['plaits', .3], ['crop', .25], ['afro', .15]],
    eye: [[6, 55], [0, 45]], face: { noseW: .16, lipFull: .16 }, body: { height: .14, legs: .14, fat: -.06 } } };
(function () {
  'use strict';
  const L = LOOKS1125;
  const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
  const pickW = (list, r) => { const tot = list.reduce((a, q) => a + q[1], 0); let x = r * tot; for (const q of list) { x -= q[1]; if (x <= 0) return q[0]; } return list[list.length - 1][0]; };
  const clamp01 = v => Math.max(0, Math.min(1, v));
  /* which people a person belongs to */
  function groupOf(e) {
    const v = e && e.v; if (!v) return null;
    if (v.native63) return 'keilan';
    try { const R = typeof p118Of === 'function' ? p118Of(e) : v.p118; const p = R && (R.people || R.origin); if (p && L[p] && L[p].mainland) return p; if (R && R.born === 'keilan') return null; } catch (_) {}
    try { const S = typeof society72 === 'function' ? society72() : null, r = S && v.dna && S.enslaved && S.enslaved[v.dna.uid]; if (r && r.origin) { const o = String(r.origin);
        if (/Senegambia/.test(o)) return 'senegambia'; if (/Granada/.test(o)) return 'granada'; if (/Gran Canaria|Tenerife|Valle de la Ceniza/.test(o)) return 'canarian';
        for (const k in (typeof PEOPLES118 !== 'undefined' ? PEOPLES118 : {})) if (PEOPLES118[k].land === o) return k; } } catch (_) {}
    if (v.nc3 && v.nc3.nat === 'en') return 'english'; if (v.nc3 && v.nc3.nat === 'fr') return 'french';
    const n = String(v.name || ''); if (/^Battista\b/.test(n)) return 'genoese'; if (/^Arkaitz\b/.test(n)) return 'basque'; if (/^Samuel\b/.test(n)) return 'sephardic';
    try { if (typeof campaignOn70 === 'function' && campaignOn70()) return 'castilian'; } catch (_) {}
    return null; }
  function mine(e, d) { try { if (e === P) return true; if (typeof playerDNA === 'function' && playerDNA() === d) return true; } catch (_) {} return !!(d.casMade || d.scan1193 || d.photo); }
  const ramp = c => { let si = 0, sd = 9; SKIN_RAMP.forEach((s, i) => { const q = (s[0] - c[0]) ** 2 + (s[1] - c[1]) ** 2 + (s[2] - c[2]) ** 2; if (q < sd) { sd = q; si = i; } }); return si / (SKIN_RAMP.length - 1); };
  /* skin at t (0 the lightest of its people, 1 the darkest), with an undertone u: -1 olive and golden, 1 red-brown */
  const toned = (G, t, u) => { const [a, b] = G.skin, o = Math.max(-u, 0) * (G.under || 0), q = Math.max(u, 0) * (G.under || 0), k = [1 - .035 * o, 1 + .055 * o - .05 * q, 1 - .02 * o - .015 * q]; return [0, 1, 2].map(i => (a[i] + (b[i] - a[i]) * t) * k[i]); };
  /* hash() barely moves when only the last letter changes, so two traits of one person came out alike; this one stirs the number once more */
  const stir = s => { let h = Math.round(hash(s) * 4294967296) | 0; h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const undertone = u => (stir(u + ':u1') - stir(u + ':u2')) * 1.15;
  const seen16 = new WeakSet(); /* people looked at since this world was loaded */
  /* the named islanders keep the skin, hair and eyes their file gives them */
  /* Hesa and Tavi (055l) have no such file: these are the colours of their own models (055zzz7b), a step darker as for everyone who has one, because this
     body is drawn lighter than those. So neither of them changes colour when you walk up to her. One is the deeper brown, her hair up; the other's hangs. */
  const KIN16 = { 'orig.two1125-tavi': { skinRGB: [.325, .207, .131], hair: { col: 0, style: 'bun' }, eye: 0, freckles: 0 }, 'orig.two1125-hesa': { skinRGB: [.384, .250, .163], hair: { col: 0, style: 'long' }, eye: 0, freckles: 0 } };
  /* and the old clothes in the colours of the gowns sewn for them (055zzz7k): far off, and once they are long dead, the old body is drawn, and her dress must not change with it */
  const gown = (d, older) => { let wool = older ? 6 : 4;
    try { if (!older) { const c = KIN16[d.castId].skinRGB, skin = skinCol(Object.assign({}, d, { skinRGB: c, skin: ramp(c) })); wool = [WD.saya, culDye('#7d1119', 'Deep madder'), culDye('#c92518', 'Red madder')].find(c => cp8Dye(DYES[c], skin) === DYES[c]) ?? 4; } } catch (_) {}
    d.out = d.out || {}; for (const k of ['everyday', 'work', 'feast', 'cold', 'sleep']) d.out[k] = Object.assign({}, d.out[k] || d.out.everyday, { top: 'kirtle', topC: wool, linenSleeves: true, sleeves: 'long', bottom: 'skirt', botC: wool, head: 'none', belt: true, shoes: 'boots', shoeC: 2, apron: older, accC: older ? 11 : 2, cloak: false, auto: 0 });
    d.wear120 = null; d.gown16 = 1; };
  function castLook(e, d) { try { const id = d.castId || e.v.castId112, k = KIN16[id]; if (k) return d.cann ? null : k; const s = e.v.native63 && id && CAST_SPEC112[id]; return s && s.dna && s.dna.skinRGB && !d.cann ? s.dna : null; } catch (_) { return null; } }
  function keep(d, C) {
    seen16.add(d); if (KIN16[d.castId] === C && !d.gown16) { gown(d, d.castId === 'orig.two1125-hesa'); d._v = (Number(d._v) || 0) + 1; } const same = Array.isArray(d.skinRGB) && d.skinRGB.every((v, i) => Math.abs(v - C.skinRGB[i]) < .004); d.look1125 = 'cast'; if (same) return false;
    d.skinRGB = C.skinRGB.slice(); d.skin = ramp(d.skinRGB); if (C.hair && C.hair.col != null) d.hair = Object.assign({}, d.hair || {}, { col: C.hair.col }, KIN16[d.castId] === C ? { style: C.hair.style } : null); if (C.eye != null) { d.eye = C.eye; d.eye2 = -1; } if (C.freckles != null) d.freckles = C.freckles;
    d._v = (Number(d._v) || 0) + 1; return true; }
  /* a world saved while the islanders were drawn lighter: each keeps their own place between lightest and darkest, in the brown range */
  function older(e, d) {
    seen16.add(d); const k = d.look1125, cast = !!d.castId && !!e.v.native63, own = cast || k === 'born'; if (cast) d.look1125 = 'cast'; if (!own && k !== 'keilan' || d.cann || !Array.isArray(d.skinRGB)) return false;
    const g = groupOf(e); if (!g || (L[g].alias || g) !== 'keilan') return false; const pale = !own || d.skinRGB[0] > .61, fair = d.hair && d.hair.col > 2 && d.hair.col < 9; if (!pale && !fair) return false;
    if (pale) { d.skinRGB = toned(L.keilan, clamp01((.86 - d.skinRGB[0]) / .32), undertone(d.uid || e.v.name)).map(v => +v.toFixed(3)); d.skin = ramp(d.skinRGB); }
    if (fair) d.hair = Object.assign({}, d.hair, { col: 1 }); if (!cast) d.look1125 = k + '16'; d._v = (Number(d._v) || 0) + 1; return true; }
  function apply(e) {
    const d = e && e.v && e.v.dna; if (!d || seen16.has(d)) return false; if (mine(e, d)) { if (!d.look1125) d.look1125 = 'own'; return false; }
    const C = castLook(e, d); if (C) return keep(d, C); if (d.look1125 || d.castId && e.v.native63) return older(e, d); /* Lisuna has a cast id and her mother's skin (055zzz8), no colours of her own in the file */
    let key = groupOf(e); if (!key) return false; let G = L[key]; if (G.alias) { key = G.alias; G = L[key]; }
    const u = d.uid || e.v.name, r = k => hash(u + ':' + k), fem = (d.frame ?? .5) < .5 || e.v.sex === 'f';
    const kin = /^orig\.two1125-/.test(d.castId || ''), fair = G.fair && !kin && r('fair') < G.fair.p; /* Hesa and Tavi are sisters, of the Moss family (055l): one of them alone never gets the lighter look */
    if (G.skin && !(e.v.ks9 && d.skinRGB) && !(G.mainland && d.skinRGB && key !== 'senegambia')) { /* mainland people, and the islanders of the colour stories (045), keep the skin their story gave them */
      let t = G.under ? stir(u + ':s1') * .75 + stir(u + ':s2') * .25 : (r('s1') + r('s2')) / 2, un = undertone(u);
      if (kin) { t = .46 + (stir(u + ':s1') - .5) * .16; un = .2 + (stir(u + ':s2') - .5) * .3; }
      let c = toned(G, t, un);
      if (fair) c = c.map((v, i) => v * .3 + G.fair.skin[i] * .7);
      d.skinRGB = c.map(v => +v.toFixed(3)); d.skin = ramp(c); }
    d.hair = Object.assign({}, d.hair || {});
    if (G.hair && ![9, 10, 11].includes(d.hair.col)) d.hair.col = pickW(fair ? G.fair.hair : G.hair, r('hc')); /* grey, white and dyed hair given on purpose stay; age greys hair by itself */
    if (G.styles && (!d.hair.style || HAIRS.includes(d.hair.style))) d.hair.style = pickW(G.styles, r('hs'));
    if (G.curly && r('cu') < G.curly && HAIRS.includes(d.hair.style) && !['bald', 'tonsure'].includes(d.hair.style)) d.hair.style = 'curly';
    if (G.eye) { d.eye = pickW(fair ? G.fair.eye : G.eye, r('ey')); d.eye2 = -1; }
    if (G.fr != null) d.freckles = r('fr') < G.fr ? +(.3 + r('fa') * .5).toFixed(2) : 0;
    for (const k in (G.face || {})) if (k in d || FACE_KEYS.includes(k) || k === 'browThick') d[k] = clamp01(.5 + ((d[k] ?? .5) - .5) * .75 + G.face[k]);
    for (const k in (G.body || {})) { d[k] = clamp01(.5 + ((d[k] ?? .5) - .5) * .8 + G.body[k]); if (k === 'fat') d.baseFat = d.fat; if (k === 'fit') d.baseFit = d.fit; }
    d.look1125 = key === 'keilan' ? 'keilan16' : key; seen16.add(d); d._v = (Number(d._v) || 0) + 1; return true; }
  /* a few people a second: each one redrawn is a new mesh, and phones have little room */
  function sweep(max) { let n = 0; try { for (const e of villagers()) { if (e.dead) continue; if (apply(e) && ++n >= (max || 6)) break; } } catch (err) { L.err = String(err && err.message || err); } return n; }
  /* children made in the game inherit their parents' looks: mark them so the sweep leaves them be */
  if (typeof inheritDNA === 'function') { const old = inheritDNA; inheritDNA = function () { const c = old.apply(this, arguments); try { if (c) c.look1125 = 'born'; } catch (_) {} return c; }; }
  /* Looks are given the first time anyone is asked for, before they are drawn, so nobody changes colour in front of you. The sweep catches those who
     had no people yet (a crew member before the campaign stands, someone bought or born). It runs with the drawing as well as with the world's clock:
     in Lisuna's days the clock stands still for the founder's world, and the villagers without a file of their own were left with any skin at all. */
  const asked = new WeakSet();
  if (typeof dnaOf === 'function') { const old = dnaOf; dnaOf = function (e) { const d = old.apply(this, arguments); try { if (d && e && e.v && e.v.dna === d && !asked.has(d)) { asked.add(d); if (!d.look1125 || !seen16.has(d)) apply(e); } } catch (_) {} return d; }; }
  let t = 0;
  const now16 = () => { try { if (!running) return; const now = performance.now(); if (now - t < 1000) return; t = now; sweep(6); } catch (_) {} };
  HH.on('tick:after', now16, { id: 'looks1125/sweep', owner: 'claudeA' });
  HH.on('render:before', now16, { id: 'looks1125/sweep-drawn', owner: 'claudeA' });
  for (const w of ['extLoad:after', 'startGame:after']) HH.on(w, function () { setTimeout(() => sweep(999), 0); }, { id: 'looks1125/' + w, owner: 'claudeA' }); /* nobody has been drawn yet, so all of them at once */
  HH.looks1125 = { groupOf, apply, sweep, table: L };
})();
/* The light on brown skin (24 Dec 2026). The body shader (010) laid the same broad white shine on every skin, and on arms, chests and legs, which are
   smoother than a face, it washed brown out to tan: Toma Fen's chest came out 12 steps lighter (CIELAB) than his face, with the same skin on both. Brown
   skin now keeps a third of that shine while it is dry (wet skin still glistens) and the body sits as deep as the face. Pale skin is untouched. The
   supplied bodies (Lisuna, Mateo) and their sculpted hands have shaders of their own and are not touched by this. */
const BROWN16 = 'float brown16(vec3 s){return smoothstep(.62,.40,dot(s,vec3(.3,.59,.11)));}const vec3 DEEP16=vec3(.80,.73,.68);';
if (typeof BODYGL16 !== 'undefined') {
  /* the depth goes in through the skin's own tint (vFT), so nothing more has to pass between the two halves: phones allow only so much */
  BODYGL16.vHead += 'uniform float uAlvaro;' + BROWN16 + 'float body16(float b){return abs(b-2.)<.5||abs(b-15.)<.5?0.:abs(b-14.)<.5?.4:abs(b-13.)<.5?.75:1.;}';
  BODYGL16.vEnd += 'if(mt<.5)vFT.rgb*=mix(vec3(1.),DEEP16,(1.-uAlvaro)*brown16(aCol)*mix(body16(bn),body16(floor(aJ.x+.02)),w));';
  BODYGL16.fHead += BROWN16;
  BODYGL16.fSkin = 'float k16=skin*(1.-uAlvaro)*brown16(vC);' + BODYGL16.fSkin;
  BODYGL16.fSpec = 'spec*=mix(1.,mix(.34,1.,uBathWet),k16);' + BODYGL16.fSpec;
}
/* ===================== [PEOPLES' LOOKS v1.12.5] END ===================== */
