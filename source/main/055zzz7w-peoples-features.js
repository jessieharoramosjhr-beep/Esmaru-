/* =====================================================================================================================
   055zzz7w FEATURES16: what a people looks like, for everybody who is made and not written.
   What: one table with a row for each people: skin, sun, freckles, hair, eyes, beards, builds, and whose features are lent most.
   A person drawn from it is random, and the same every time from the same number: skin, hair, eyes, beard and body belong to them
   from the day they come. MADE16 (055zzz7f) asks it when it makes a face, the heirs' creator (055zzz7j) when somebody new is made
   there, and whoever comes to live on the island as a Castilian or as one of the Keilan gets a face of their own through it.
   Why: Jessie, 27 Dec 2026: "I want the code that's being made for like the character creator to be used for when the settlers
   start to come in. That way, that the models still look good, but it's like made randomly." "They should be random every time,
   but once they get to the islands, their name and their look stays the same." "put code in there for like what a specific region
   would have, like those features". "there can be mixed people". "just focus on those two": so two rows now, the Keilan and the
   Castilians. Another people is another row (docs/ARRIVALS-NOTES.md); until it has one, they are drawn as before.
   Research: docs/research/CASTILIAN-PEOPLE.md, CASTILIAN-FACES.md, PEOPLE-LOOK.md, peoples-appearance.md.
     [S] of 380 living Spaniards 64 in 100 brown-haired, 26 black, 10 fair, hardly any red; of 378, 69 brown-eyed, 23 between, 8 blue.
     [S] women's builds in Spain: 39 in 100 hourglass, 36 straight, 25 wide at the hip. [S] shaved faces were the rule by 1450.
     [S] islanders' genomes: mostly dark hair and brown eyes, a few light ones. [J] none of the Keilan looks white, and they vary.
     [J] short hair among the Keilan is loss: it is seldom dealt, and "cropped" never. [G] every weight and number below.
     [G] height: the bodies of the game begin at 1.60 m, Castilians of the 1400s were near 1.53 and 1.64. So they stand at the short end.
   Rules: nobody of the cast and never the player is touched; nobody already known to a save changes; only people of sixteen and over.
   Off until the creator is open (HEIRFACE16.live, or S.made16 === true), and when S.made16 is false.
   Saves: dna.face16 of the person, which old saves do not have and do not need.
   Frame rules: nothing runs per frame. A newcomer costs one draw of a face, when they are first asked for.
   ===================================================================================================================== */
const FEATURES16 = (() => {
  const api = { err: null, given: 0, ver: 1 };
  /* builds: genes from least to most; rf and rm are flesh and strength by place (0 neck, 1 shoulders, 2 arms, 3 chest, 4 belly, 5 waist, 6 hips, 7 seat, 8 thighs, 9 calves) */
  const F = {
    hourglass: { w: 39, fat: [.24, .46], fit: [.30, .55], shoulders: [.42, .62], hips: [.56, .80], chest: [.50, .78], rf: { 5: [.22, .38], 6: [.54, .72], 7: [.54, .74], 8: [.50, .66] } },
    straight: { w: 36, fat: [.12, .30], fit: [.32, .60], shoulders: [.44, .64], hips: [.24, .46], chest: [.20, .48], rf: { 5: [.42, .56], 6: [.34, .48], 7: [.30, .46] } },
    hipwide: { w: 25, fat: [.28, .54], fit: [.26, .50], shoulders: [.26, .44], hips: [.68, .92], chest: [.28, .56], rf: { 5: [.36, .54], 6: [.60, .82], 7: [.58, .80], 8: [.60, .84], 9: [.52, .68] } } };
  const M = {
    wiry: { w: 34, fat: [.08, .22], fit: [.42, .64], shoulders: [.34, .52], hips: [.34, .52], chest: [.32, .50], rm: { 2: [.52, .70], 9: [.54, .72] } },
    stocky: { w: 26, fat: [.24, .44], fit: [.50, .74], shoulders: [.56, .78], hips: [.50, .68], chest: [.52, .74], legs: [.24, .42], rm: { 0: [.56, .74], 1: [.54, .70] }, rf: { 5: [.52, .66] } },
    broad: { w: 22, fat: [.14, .30], fit: [.56, .80], shoulders: [.68, .90], hips: [.36, .54], chest: [.56, .78], rm: { 1: [.56, .74], 3: [.54, .70] } },
    soft: { w: 18, fat: [.42, .70], fit: [.24, .44], shoulders: [.40, .58], hips: [.48, .68], chest: [.44, .62], rf: { 4: [.58, .80], 5: [.56, .74] } } };
  /* hair colours by the names of PAGES16.HAIRCOL: 0 black, 1 brown-black, 2 dark brown, 3 brown, 4 red-brown, 5 light brown, 6 dark blond, 7 blond, 8 copper.
     eyes: 0 brown, 1 hazel, 2 green, 3 blue, 4 grey, 5 amber, 6 very dark */
  const T = api.table = {
    castilian: {
      givers: 'castilian', foreign: .10, skin: { m: [110, 520, 300], b: [22, 78], sun: [8, 62], fr: [.14, 8, 34], mo: .55 },
      hair: [[0, 11], [1, 15], [2, 33], [3, 24], [4, 3], [5, 5], [6, 6], [7, 1.6], [8, .4]], eyes: [[6, 13], [0, 52], [5, 5], [1, 14], [2, 7], [4, 4], [3, 5]],
      f: { styles: [['tied-back', 22], ['wound-knot', 24], ['pinned-braid', 22], ['slick-braid', 14], ['two-braids', 8], ['loose-long', 6], ['low-knot', 16]], build: F, height: [0, .42, .12] },
      m: { styles: [['forward-crop', 30], ['short-waves', 18], ['collar-curls', 16], ['shear-crop', 10], ['short-curls', 12], ['close-curls', 6], ['shoulder-curls', 5], ['shorn', 3], ['dark-waves', 9], ['square-crop', 8], ['parted-to-ears', 6], ['folded-tail', 4], ['tied-curls', 4], ['white-crop', 3]], build: M, height: [0, .60, .22],
        beard: [['none', 44], ['stubble', 26], ['short', 13], ['full', 7], ['chin', 6], ['lip', 4]] } },
    keilan: {
      givers: 'keilan', foreign: .06, skin: { m: [600, 1240, 820], b: [8, 88], sun: [10, 48], fr: [.08, 6, 20], mo: .5 },
      hair: [[0, 48], [1, 38], [2, 14]], eyes: [[6, 34], [0, 46], [5, 8], [1, 9], [2, 3]],
      f: { styles: [['two-braids', 20], ['temple-plaits', 18], ['slick-braid', 14], ['tied-back', 16], ['loose-long', 12], ['own-long', 12], ['wound-knot', 6], ['short-curls', 2]], build: F, height: [.02, .62, .28] },
      m: { styles: [['tied-back', 34], ['loose-long', 22], ['slick-braid', 14], ['own-long', 14], ['temple-plaits', 6], ['short-curls', 6], ['close-curls', 4]], build: M, height: [.12, .86, .46],
        beard: [['none', 34], ['stubble', 22], ['chin', 16], ['short', 16], ['full', 8], ['long', 4]] } } };
  const ALIAS = { settler: 'castilian', castilian: 'castilian', keilan: 'keilan' };
  api.row = people => ALIAS[people] || null; api.mixed = people => people === 'two';

  /* ---------- numbers ---------- */
  const mix = (a, b) => { a = Math.imul((a ^ b) >>> 0, 0x9E3779B1); a ^= a >>> 15; a = Math.imul(a, 0x85EBCA6B); return (a ^ a >>> 13) >>> 0; };
  const rng = s => { s = s >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const of = (l, rn) => { let t = 0; for (const q of l) t += q[1]; let u = rn() * t; for (const q of l) if ((u -= q[1]) <= 0) return q[0]; return l[l.length - 1][0]; };
  const between = (q, rn) => q[0] + (q[1] - q[0]) * rn();
  /* most stand near the third number: a triangle, not a flat line */
  const near = (q, rn) => { const c = (q[2] - q[0]) / (q[1] - q[0]), u = rn(); return u < c ? q[0] + Math.sqrt(u * c) * (q[1] - q[0]) : q[1] - Math.sqrt((1 - u) * (1 - c)) * (q[1] - q[0]); };
  const seedOf = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }; api.seedOf = seedOf;

  /* which row gives this trait: for a child of both, either; every trait is asked for on its own */
  const rowsOf = people => api.mixed(people) ? [T.keilan, T.castilian] : [T[api.row(people)]].filter(Boolean);
  const pick = (R, rn) => R.length < 2 ? R[0] : R[rn() < .5 ? 0 : 1];
  const colours = i => { const P = typeof PAGES16 !== 'undefined' ? PAGES16 : null, c = P && P.HAIRCOL && P.HAIRCOL[i]; return c ? { root: c.root.slice(), tip: c.tip.slice() } : { root: [31, 20, 15], tip: [40, 29, 23] }; };
  /* skin, eyes, hair and beard. o: {people, sex, seed, age, styles: which hairstyles there are, beards: which beards} */
  api.looks = o => {
    const R = rowsOf(o.people); if (!R.length) return null; const rn = rng(mix(o.seed >>> 0, 11)), sex = o.sex === 'm' ? 'm' : 'f', age = o.age || 30, k = pick(R, rn).skin;
    let m = near(R[0].skin.m, rn), b = between(k.b, rn); if (R.length > 1) { const c = near(R[1].skin.m, rn), t = .3 + rn() * .4; m = m * (1 - t) + c * t; }
    const h = of(pick(R, rn).hair, rn), fair = h >= 4; if (fair) m = R[0].skin.m[0] + (m - R[0].skin.m[0]) * .7; const e = of(pick(R, rn).eyes, rn), c = colours(h), vary = 1 + (rn() - .5) * .22;
    const fr = rn() < k.fr[0] * (fair ? 3 : 1) ? between([k.fr[1], k.fr[2]], rn) : 0, row = pick(R, rn), S = row[sex], have = o.styles, l = S.styles.concat(row[sex === 'm' ? 'f' : 'm'].styles.map(q => [q[0], q[1] * .35])).filter(q => !have || have.includes(q[0]));      /* Jessie, 28 Dec 2026: "Make it so that any gender can wear any hairstyle"; what was usual then only comes up more often */
    const out = { skin: { m: Math.round(m), b: Math.round(b), base: sex === 'm' ? 's2' : 's1', fr: Math.round(fr), su: Math.round(between(k.sun, rn)), mo: rn() < k.mo ? 1 + (rn() * 3 | 0) : 0, lip: 0, tired: age > 45 ? Math.round(rn() * 30) : 0 }, eye: [e, e], browCol: -1,
      hair: { style: l.length ? of(l, rn) : 'tied-back', root: c.root.map(v => Math.round(v * vary)), tip: c.tip.map(v => Math.round(v * vary)), grey: age < 34 ? 0 : Math.round(Math.max(0, Math.min(100, (age - 34) * 1.7 + (rn() - .55) * 44))) } };
    const bd = S.beard && age >= 18 ? S.beard.filter(q => q[0] === 'none' || !o.beards || o.beards.includes(q[0])) : null, w = bd && bd.length ? of(bd, rn) : 'none'; if (w !== 'none') out.beard = { style: w }; return out; };
  /* the body: written into the old genes, which hunger, work and years go on changing (055zzi); and the shape of each part from one of our finished models or another (BODYPARTS16, 055zzjc),
     so nobody new stands on a plain body, and nobody has anybody's whole one */
  api.body = (d, people, sex, seed) => {
    const R = rowsOf(people); if (!R.length) return d; const rn = rng(mix(seed >>> 0, 23)), S = pick(R, rn)[sex === 'm' ? 'm' : 'f'], names = Object.keys(S.build), id = of(names.map(n => [n, S.build[n].w]), rn), B = S.build[id], r3 = v => Math.round(v * 1000) / 1000;
    d.height = r3(near(pick(R, rn)[sex === 'm' ? 'm' : 'f'].height, rn)); for (const g of ['fat', 'fit', 'shoulders', 'hips', 'chest']) d[g] = r3(between(B[g], rn)); d.legs = r3(between(B.legs || [.38, .62], rn)); d.baseFat = d.fat; d.baseFit = d.fit;
    for (const a of ['rf', 'rm']) if (B[a]) { const q = Array(10).fill(.5); for (const i in B[a]) q[i] = r3(between(B[a][i], rn)); d[a] = q; }
    if (typeof BODYPARTS16 !== 'undefined') BODYPARTS16.shuffle(d, rng(mix(seed >>> 0, 41)), pick(R, rng(mix(seed >>> 0, 43))).givers, sex);
    return Object.assign(d, { _v: (Number(d._v) || 1) + 1 }), api.last = id, d; };
  /* how much the features of each giver weigh for this people */
  api.weigh = (people, g) => { const R = rowsOf(people); if (!R.length || !g.people) return 1; if (R.length > 1) return R.some(r => r.givers === g.people) ? 1 : .1; return g.people === R[0].givers ? 1 : R[0].foreign; };

  /* ---------- whoever comes to live here ---------- */
  const open = () => { try { return S.made16 !== false && (HEIRFACE16.live || S.made16 === true); } catch (_) { return false; } };
  const waiting = [];
  function give(e, d, people) {
    const M = MADE16, sex = d.sex || (typeof sexOf === 'function' ? sexOf(e) : (d.frame ?? .5) < .5 ? 'f' : 'm'), age = e.v.age ?? 30, seed = seedOf('new16:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + d.uid) || 1, r = M.random({ people, sex, seed, age }); if (!r || !r.parts) return false;
    api.outfit(d, people);
    api.body(d, people, sex, seed); d.face16 = r; if (!r.beard) d.beard = 'none'; if (M.shapesToGenes) M.shapesToGenes(r, d); if (typeof PAGES16 !== 'undefined' && PAGES16.genes) PAGES16.genes(r, d); d._v = (Number(d._v) || 1) + 1; api.given++; try { if (typeof NAMES17 !== 'undefined') NAMES17.arrive(e, d, people); } catch (_) {} return true; }
  /* what country people wore was mostly the fleece as it grew, walnut and rust; madder, weld and woad on some; nobody in purple or pink [S: docs/research/CASTILIAN-DRESS.md; the shares G]. Numbers of DYES */
  const CLOTH = [[2, 20], [15, 17], [1, 11], [11, 11], [3, 11], [10, 8], [0, 5], [9, 4], [6, 5], [4, 4], [8, 3], [5, 1]], HOSE = [[2, 30], [10, 26], [11, 22], [15, 14], [1, 8]];
  const plain = (d, seed) => { const W = typeof WHOCAME17 !== 'undefined' && WHOCAME17.CLOTH ? WHOCAME17.CLOTH[WHOCAME17.standing(d)] : null, rn = rng(mix(seed >>> 0, 31)), t = of(W && W.top || CLOTH, rn), b = of(W && W.low || HOSE, rn); for (const k of ['everyday', 'work', 'cold']) { const o = d.out && d.out[k]; if (o) { o.topC = t; o.botC = b; } } };
  /* the clothes somebody new stands in: random, out of what their people wear, and the same every time for the same person. An Original's come from ISW117.looks by their own
     number (032), as everybody's on the island do; a Castilian's are country clothes in these dyes. Everything else is got by playing (Jessie, 27 Dec 2026) */
  api.outfit = (d, people) => { if (!d || api.row(people) !== 'castilian' && people !== 'castilian') return d; plain(d, seedOf('out16:' + (typeof SEED !== 'undefined' ? SEED : 0) + ':' + d.uid) || 1); return d; };
  /* what an Original does shows in one small thing worn, on clothes that are the same for all of them (Jessie, 27 Dec 2026: vary them by role, "Not too different now though"). The things are those the
     dress already makes for the people of the story: Lina's herbs, Nessa's scraper, Dara's ferry knot, Kellan's tally stick, Toma's clay at the wrist, Soren's fire sticks [who carries what: G] */
  const SIGN = { healer: { herbs: 1, beads: 'bone' }, tanner: { scraper: 1 }, fisher: { knot: 1, beads: 'shell' }, herder: { tally: 1 }, potter: { cuff: 1, beads: 'clay' }, fire: { smoke: 1 }, elder: { pin: 1, beads: 'bone' } }, CRAFT = [['', 38], ['fisher', 16], ['herder', 14], ['tanner', 12], ['potter', 10], ['healer', 5], ['fire', 5]];
  api.craftOf = (dn, age) => { const r = String(dn && dn.hhOriginalRole || ''); for (const k in SIGN) if (r === k) return k; if ((age ?? 30) >= 58) return 'elder'; if (/heal|herb/.test(r)) return 'healer'; if (/fish|ferry|boat/.test(r)) return 'fisher'; if (/hide|tan|hunt/.test(r)) return 'tanner'; return (age ?? 30) < 16 ? '' : of(CRAFT, rng(mix(Number(dn && dn.uid) >>> 0, 61))); };
  if (typeof HEIRFACE16 !== 'undefined' && typeof isw117Generic === 'function') { const old = isw117Generic; isw117Generic = function (dn, role, fem, kid, age) { const L = old.apply(this, arguments); try { if (L && !kid && S.signs17 !== false) Object.assign(L, SIGN[api.craftOf(dn, age)]); } catch (_) {} return L; }; }
  const fits = (e, d) => !!(e && e.v && d && !d.face16 && !d.castId && !e.v.castId112 && d.uid != null && (e.v.age ?? 30) >= 16 && !d.casMade && !d.scan1193 && !d.photo && !d.cann && !(typeof FAM !== 'undefined' && FAM.dna === d));
  /* LOOKS1125 (055k) calls this once for each person, the first time it gives them their people's looks: nobody who was here before is asked again */
  api.arrive = (e, d, key) => {
    try { const people = api.row(key); if (!people || !open() || !fits(e, d)) return false; if (typeof originalWearName === 'function' && originalWearName(d)) return false;
      if (MADE16.ready) return give(e, d, people); waiting.push([e, d, people]); if (waiting.length === 1) Promise.resolve(MADE16.load ? MADEDRAW16.load() : 0).then(() => { for (const w of waiting.splice(0)) try { if (!w[0].dead && fits(w[0], w[1])) give(...w); } catch (x) { api.err = String(x && x.message || x); } }).catch(() => { waiting.length = 0; }); return false;
    } catch (x) { api.err = String(x && x.stack || x).slice(0, 300); try { logErr('features16: ' + api.err, 'features16'); } catch (_) {} return false; } };
  if (typeof window !== 'undefined') window.FEATURES16 = api; return api;
})();
