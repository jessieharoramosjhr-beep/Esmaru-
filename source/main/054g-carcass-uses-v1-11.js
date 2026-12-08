/* ===================== [CARCASS USES v1.11] BEGIN (owner claudeA) =====================
   What a skinned animal is for, and what skinning does to you and the people around you. Skinning connects to systems the
   game already has rather than standing alone:
   - Hides go into the dressmaking that already sews the Originals' tamarco from goatskins (pelt1_72..pelt3_72, dressNeeds83),
     sell at the butcher, market or tannery (sellPelts72), and a goatskin and a cord make a zurrón: the Originals' goatskin bag
     for gofio (RAE historical dictionary of Canarian Spanish: cairamo, tasufa; zurrón of kid skin, cured, for gofio, cheese).
   - Meat by the real size of the animal (a goat dresses out at roughly half its live weight, a bull at well over a hundred
     kilos), fat as tallow, lard or blubber, and offal: the scraps that pets and the strays are fed.
   - Blood on your hands and clothes (the hygiene system): people smell it on you until you wash.
   - Skinning your own pet ends it as a pet and the others shy from you; a herder's goat is the herder's, and taking it seen
     is theft.
   - The Originals regarded handling the dead as unclean work (their embalmers were kept apart; on Gran Canaria, making a man
     a butcher was an insult), and an Original who watches you at it says so.
   - What is left (guts and bones) stays where you worked, and the rats come to it, as they come to any carcass left out. */
const CUSE111 = { err: null, told: {}, remains: [] };
defI('offal111', 'Offal', 'food', { food: { hunger: 6, thirst: 0, hp: 0 }, cook: 'cooked_meat' });
defI('tallow111', 'Tallow', 'mat'); defI('lard111', 'Lard', 'mat'); defI('blubber111', 'Blubber', 'mat');
defI('zurron111', 'Goatskin Bag (zurrón)', 'mat');
/* the zurrón is a kid's skin taken off whole: salted for a week to cure, worked white with the fists, tied at the legs and
   closed with a thong at the neck (CanariWiki and Enciclopedia Guanche, "Zurrón") */
defI('kidskin111', 'Kid Skin, fresh (whole)', 'mat'); defI('kidskinc111', 'Kid Skin, cured (whole)', 'mat');
try { RECIPES.push({ out: 'zurron111', n: 1, need: { kidskinc111: 1, rope: 1 } }); } catch (_) { }
/* curing: a fresh whole skin is salted and left; seven days later it is cured (kept with the campaign, so it survives a save) */
function cureRec111() { try { if (typeof CAMP70 !== 'undefined' && CAMP70) return (CAMP70.cure111 ||= []); } catch (_) { } return (CUSE111.cure ||= []); }
function cureTick111() { const L = cureRec111(), now = now71(); let n = 0; for (let i = L.length - 1; i >= 0; i--) if (now - L[i] >= 7 * 24) { L.splice(i, 1); if ((inv.kidskin111 || 0) > 0) { takeItem('kidskin111', 1); giveItem('kidskinc111', 1, true); n++; } }
  if (n) toast('cuse111', (n > 1 ? n + ' kid skins have' : 'A kid skin has') + ' cured in its salt. With a cord at the neck it makes a zurrón for gofio.', 4200); }
/* per animal: total meat for a 2-star carcass, hides (as pelts of the carcass's grade), fat and offal.
   A bull's hide is several goatskins' worth of leather; a pig's skin makes only rough leather. */
const YIELD111 = {
  goat72: { meat: 4, hide: 1, fat: ['tallow111', 1], offal: 2 },
  kid: { meat: 2, whole: 1, offal: 1 }, /* a kid: a little meat, and the whole skin for a zurrón */
  deer: { meat: 0, hide: 0, fat: ['tallow111', 1], offal: 2 }, /* the old butchering already gives the deer's meat and hide */
  boar72: { meat: 6, hide: 1, rough: 1, fat: ['lard111', 2], offal: 2 },
  aurochs72: { meat: 14, hide: 3, fat: ['tallow111', 3], offal: 4 },
  wolf72: { meat: 0, hide: 1, offal: 1 }, seal72: { meat: 5, hide: 1, fat: ['blubber111', 3], offal: 1 },
  cat111: { meat: 1, offal: 1 }, hare72: { meat: 2, offal: 1 }, lynx72: { meat: 1, offal: 1 },
  tortoise72: { meat: 2 }, crane72: { meat: 2 }, vulture72: { meat: 1 }, eagle72: { meat: 1 }, owl72: { meat: 1 }, auk72: { meat: 1 }, shearwater72: { meat: 1 }
};
/* how bloody the work is, by size (0..100 on the hygiene scale over a whole job) */
const BLOODY111 = { aurochs72: 70, boar72: 55, goat72: 45, deer: 45, seal72: 60, wolf72: 35, lynx72: 25, cat111: 12, hare72: 10, rabbit: 8 };

/* yields on top of the old butchering's one piece of meat */
{ const old = finishSkin111; finishSkin111 = function (e) {
  const Y = (typeof isKid111 === 'function' && isKid111(e)) ? YIELD111.kid : YIELD111[e && e.type], q = (e && e.carcass72 && e.carcass72.q) || 2, torn = e && e.skin111 && e.skin111.torn, pet = e && e.pet111, herd = e && e.herd81, x = e && e.x, z = e && e.z, type = e && e.type;
  const r = old.apply(this, arguments);
  try {
    if (Y && (CUSE111.test || !isCreative())) {
      const meat = Math.max(0, Math.round(Y.meat * (.5 + q * .25)) - 1); if (meat) giveItem('raw_meat', meat);
      if (Y.hide) { const g = Y.rough ? 1 : Math.max(1, q - (torn ? 1 : 0)); giveItem('pelt' + g + '_72', Y.hide); }
      if (Y.fat) giveItem(Y.fat[0], Y.fat[1]);
      if (Y.whole && !torn) { giveItem('kidskin111', 1); cureRec111().push(now71()); }
      if (Y.offal) giveItem('offal111', Y.offal);
      const bits = []; if (meat) bits.push((meat + 1) + ' meat'); if (Y.hide) bits.push(Y.hide > 1 ? Y.hide + ' hides' : 'the hide'); if (Y.whole) bits.push(torn ? 'a torn skin, no good for a bag' : 'the whole skin, salted to cure for a week'); if (Y.fat) bits.push(ITEMS[Y.fat[0]].label.toLowerCase()); if (Y.offal) bits.push('offal');
      if (bits.length) toast('cuse111', 'From the ' + (FAUNA72[type] ? FAUNA72[type].label.toLowerCase() : type) + ': ' + bits.join(', ') + '.' + (Y.hide && !Y.rough && type !== 'wolf72' ? ' Goatskins go into a tamarco.' : ''), 4200);
    }
    if (pet) petGone111(pet);
    if (herd) herdTaken111(herd, x, z);
    if (isFinite(x)) { CUSE111.remains.push({ x, z, at: now71(), big: (BLOODY111[type] || 10) / 70, type }); if (CUSE111.remains.length > 24) CUSE111.remains.shift(); }
  } catch (err) { CUSE111.err = String(err && err.message || err); }
  return r; }; }

/* your own pet: it is gone from your animals, and the others keep further from you for a while */
function petGone111(rec) {
  const R = petsRec111(), i = R.list.indexOf(rec); if (i >= 0) R.list.splice(i, 1);
  for (const o of R.list) o.trust = Math.max(0, (o.trust || 0) - 20);
  try { petSay111(rec.name + ' was yours. Your other animals watch you and keep their distance.'); } catch (_) { }
}
/* a herder's goat: the herder's loss; seen, it is theft */
function herdTaken111(uid, x, z) {
  let who = null; try { who = villagers().find(v => uid68(v) === uid); } catch (_) { }
  const seen = typeof witnessesAt === 'function' ? witnessesAt(x, z).length : 0;
  if (seen && typeof crime === 'function') crime('theft', x, z, who || null);
  toast('cuse111', 'That goat was ' + (who && who.v && who.v.name ? who.v.name + '’s' : 'a herder’s') + '.' + (seen ? ' Someone saw.' : ' Nobody saw. This time.'), 3600);
}

/* blood: a little with every cut, more on bigger animals; the hygiene system makes people smell it until you wash */
{ const old = skinTick111; skinTick111 = function (e, plan, dt) {
  try { const st = plan[e.skin111.i]; if (st && (st.blade || st.k === 'gut' || st.k === 'bleed') && typeof hyg107Bloody === 'function') {
      const tot = BLOODY111[e.type] || 15, steps = plan.filter(s => s.blade || s.k === 'gut' || s.k === 'bleed').reduce((a, s) => a + s.d, 0) || 1;
      e.skin111.bl = (e.skin111.bl || 0) + tot * dt / (steps * (typeof skinSlow111 === 'function' ? skinSlow111(e, st) : 1));
      if (e.skin111.bl >= 1) { const n = Math.floor(e.skin111.bl); e.skin111.bl -= n; hyg107Bloody(P, n, 'skinning'); }
      if (!CUSE111.told.blood && (P.blood107 || 0) > 12) { CUSE111.told.blood = 1; toast('cuse111', 'Blood to the elbows. People will smell it on you until you wash.', 3600); }
    }
    if (e.pet111 && !e.skin111.petTold) { e.skin111.petTold = 1; toast('cuse111', e.pet111.name + ' was your ' + (e.type === 'cat111' ? 'cat' : e.type === 'goat72' ? 'goat' : 'animal') + '.', 3000); }
    /* an Original watching says what their people thought of this work */
    if (!e.skin111.seen && Math.random() < dt * .5) { const o = villagers().find(v => v.v && v.v.native63 && !v.dead && !v.v.sleeping && Math.hypot(v.x - P.x, v.z - P.z) < 10);
      if (o) { e.skin111.seen = 1; const lines = ['Leave that to those whose work it is. Hands that cut the dead are not clean hands.', 'You do it yourself? Among us, those who open the dead live apart.', 'Wash before you come near the hearth.'];
        toast('cuse111', (o.v.name ? o.v.name + ': ' : '') + lines[Math.floor(Math.random() * lines.length)], 4200); } }
  } catch (err) { CUSE111.err = String(err && err.message || err); }
  return old.apply(this, arguments); }; }

/* offal for the pets and the strays: the scraps go first, before your own meat */
try { PETS_OK111.cat111.food.unshift('offal111'); STRAYFOOD111.cat.unshift('offal111'); STRAYFOOD111.dog.unshift('offal111'); } catch (_) { }
/* fat and bags sell with the hides */
{ const old = sellPelts72; sellPelts72 = function () { let n = 0; for (const [id, v] of [['tallow111', 2], ['lard111', 2], ['blubber111', 2], ['zurron111', 6], ['kidskinc111', 3]]) { const c = inv[id] || 0; if (c) { takeItem(id, c); n += c * v; } } if (n) law.purse += n; const o = old.apply(this, arguments); if (n && !o) toast('butcher72', 'Fat and leather goods sold for ' + n + ' coins.', 2600); return o || n > 0; }; }

/* the remains: a gut pile and bones where you worked, drying over two days; rats come to it */
{ const old = drawProps; drawProps = function () {
  try { const pn = performance.now(); if (!(CUSE111.ct > pn)) { CUSE111.ct = pn + 3000; cureTick111(); } } catch (_) { }
  try { const now = now71(); CUSE111.remains = CUSE111.remains.filter(r => now - r.at < 48);
    for (const r of CUSE111.remains) { const dx = r.x - camEx, dz = r.z - camEz; if (dx * dx + dz * dz > 900) continue; const age = (now - r.at) / 48, s = (.5 + r.big * .7) * (1 - (r.eaten || 0) * .8), y = surfaceY(r.x, r.z), sf = sunFrac(Math.floor(r.x), Math.floor(y + 1), Math.floor(r.z));
      const gut = [.62 - age * .3, .42 - age * .25, .4 - age * .25], bone = [.86 - age * .1, .8 - age * .1, .7 - age * .1];
      if (s > .08) { ibAdd('ell81', r.x, y + .03 * s, r.z, 0, .13 * s, .045 * s, .1 * s, gut[0], gut[1], gut[2], 1, 0, sf, 0); ibAdd('ell81', r.x + .08 * s, y + .025 * s, r.z - .05 * s, 1, .07 * s, .03 * s, .06 * s, .3 - age * .1, .08, .07, 1, 0, sf, 0); }
      for (let i = 0; i < 3; i++) ibAdd('ell81', r.x - .12 + i * .1, y + .012, r.z + .1 - i * .04, i * .9, .09 * (.6 + r.big * .5), .012, .016, bone[0], bone[1], bone[2], 1, 0, sf, 0); } } catch (_) { }
  return old.apply(this, arguments); }; }
/* rats go to the remains as to any carcass left lying (054b's scavenging); a stand-in that is never in ents */
{ const old = scavenge111; scavenge111 = function (e, dt) {
  try { const A = a111(e); if (!A.carc && (A.cl || 0) <= dt && CUSE111.remains.length && dist111(e, P.x, P.z) >= 5) { let best = null, bd = 14; for (const r of CUSE111.remains) { if ((r.eaten || 0) >= 1) continue; const d = dist111(e, r.x, r.z); if (d < bd) { bd = d; best = r; } }
      if (best) { A.carc = best.ent || (best.ent = { remains111: best, x: best.x, z: best.z, y: surfaceY(best.x, best.z), carcass72: { at: -999 }, eatenBy72: 1, get eaten111() { return best.eaten || 0; }, set eaten111(v) { best.eaten = v; } }); A.cl = 2.5; } } } catch (_) { }
  return old.apply(this, arguments); }; }
{ const old = removeEnt72; removeEnt72 = function (e) { if (e && e.remains111) { const i = CUSE111.remains.indexOf(e.remains111); if (i >= 0) CUSE111.remains.splice(i, 1); return; } return old.apply(this, arguments); }; }

/* test hook */
window.__cuse111 = { err: () => CUSE111.err, remains: () => CUSE111.remains.map(r => [r.type, +(r.eaten || 0).toFixed(2)]), yields: () => YIELD111,
  cure: () => { const L = cureRec111(); for (let i = 0; i < L.length; i++) L[i] -= 7 * 24; cureTick111(); return { fresh: inv.kidskin111 || 0, cured: inv.kidskinc111 || 0 }; },
  finish: (type, young) => { CUSE111.test = 1; try { const r = window.__carc111.lay(type, 0, 0, .98, -1.4); const e = SKIN111.laid; if (!e) return null; if (young) { e.young111 = true; e.sz111 = .55; } else { e.young111 = false; if (e.sz111 && e.sz111 < .8) e.sz111 = 1; } const before = Object.assign({}, inv), b0 = P.blood107 || 0; finishSkin111(e); const got = {}; for (const k in inv) if ((inv[k] || 0) !== (before[k] || 0)) got[k] = (inv[k] || 0) - (before[k] || 0); return { plan: r, got, blood: (P.blood107 || 0) - b0, remains: CUSE111.remains.length }; } finally { CUSE111.test = 0; } } };
/* ===================== [CARCASS USES v1.11] END ===================== */
