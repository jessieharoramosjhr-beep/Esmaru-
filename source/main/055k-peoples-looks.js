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
  keilan: { name: 'Keilan', skin: [[.80, .62, .47], [.54, .37, .25]], fair: { skin: [.86, .70, .56], hair: [[3, 40], [4, 35], [2, 25]], eye: [[1, 40], [2, 30], [4, 15], [0, 15]], p: .1 },
    hair: [[0, 30], [1, 46], [2, 16], [3, 5], [7, 3]], eye: [[0, 56], [6, 20], [1, 15], [2, 6], [4, 3]], fr: .04,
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
  function apply(e) {
    const d = e && e.v && e.v.dna; if (!d || d.look1125) return false; if (mine(e, d)) { d.look1125 = 'own'; return false; }
    let key = groupOf(e); if (!key) return false; let G = L[key]; if (G.alias) { key = G.alias; G = L[key]; }
    const u = d.uid || e.v.name, r = k => hash(u + ':' + k), fem = (d.frame ?? .5) < .5 || e.v.sex === 'f';
    const fair = G.fair && r('fair') < G.fair.p;
    if (G.skin && !(G.mainland && d.skinRGB && key !== 'senegambia')) { /* mainland people keep the skin their story gave them */
      const t = (r('s1') + r('s2')) / 2, a = G.skin[0], b = G.skin[1]; let c = [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t);
      if (fair) c = c.map((v, i) => v * .3 + G.fair.skin[i] * .7);
      d.skinRGB = c.map(v => +v.toFixed(3)); let si = 0, sd = 9; SKIN_RAMP.forEach((s, i) => { const q = (s[0] - c[0]) ** 2 + (s[1] - c[1]) ** 2 + (s[2] - c[2]) ** 2; if (q < sd) { sd = q; si = i; } }); d.skin = si / (SKIN_RAMP.length - 1); }
    d.hair = Object.assign({}, d.hair || {});
    if (G.hair && ![9, 10, 11].includes(d.hair.col)) d.hair.col = pickW(fair ? G.fair.hair : G.hair, r('hc')); /* grey, white and dyed hair given on purpose stay; age greys hair by itself */
    if (G.styles && (!d.hair.style || HAIRS.includes(d.hair.style))) d.hair.style = pickW(G.styles, r('hs'));
    if (G.curly && r('cu') < G.curly && HAIRS.includes(d.hair.style) && !['bald', 'tonsure'].includes(d.hair.style)) d.hair.style = 'curly';
    if (G.eye) { d.eye = pickW(fair ? G.fair.eye : G.eye, r('ey')); d.eye2 = -1; }
    if (G.fr != null) d.freckles = r('fr') < G.fr ? +(.3 + r('fa') * .5).toFixed(2) : 0;
    for (const k in (G.face || {})) if (k in d || FACE_KEYS.includes(k) || k === 'browThick') d[k] = clamp01(.5 + ((d[k] ?? .5) - .5) * .75 + G.face[k]);
    for (const k in (G.body || {})) { d[k] = clamp01(.5 + ((d[k] ?? .5) - .5) * .8 + G.body[k]); if (k === 'fat') d.baseFat = d.fat; if (k === 'fit') d.baseFit = d.fit; }
    d.look1125 = key; d._v = (Number(d._v) || 0) + 1; return true; }
  /* a few people a second: each one redrawn is a new mesh, and phones have little room */
  function sweep(max) { let n = 0; try { for (const e of villagers()) { if (e.dead) continue; if (apply(e) && ++n >= (max || 6)) break; } } catch (err) { L.err = String(err && err.message || err); } return n; }
  /* children made in the game inherit their parents' looks: mark them so the sweep leaves them be */
  if (typeof inheritDNA === 'function') { const old = inheritDNA; inheritDNA = function () { const c = old.apply(this, arguments); try { if (c) c.look1125 = 'born'; } catch (_) {} return c; }; }
  let t = 0;
  HH.on('tick:after', function () { try { if (!running) return; const now = performance.now(); if (now - t < 1000) return; t = now; sweep(6); } catch (_) {} }, { id: 'looks1125/sweep', owner: 'claudeA' });
  HH.on('extLoad:after', function () { setTimeout(() => sweep(6), 0); }, { id: 'looks1125/load', owner: 'claudeA' });
  HH.looks1125 = { groupOf, apply, sweep, table: L };
})();
/* ===================== [PEOPLES' LOOKS v1.12.5] END ===================== */
