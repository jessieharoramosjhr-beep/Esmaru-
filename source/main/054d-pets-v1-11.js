/* ===================== [PETS v1.11] BEGIN (owner lead) · which animals can be kept, and how keeping them works =====================
   Jessie (7 Dec 2026): "plan out which animals can be pets, and how pet mechanics would work in this game, build as you plan".
   Who can be kept, and why (only what people on these islands really kept in these times):
   - Dogs, in every era: the first islanders kept dogs (the Romans named Gran Canaria for its dogs). Here: the village strays Sofia
     and Lolo can be befriended and adopted. Dogs follow you and come when called.
   - Cats, from the colony on: cats came with the ships. The strays Mantecas and Cheto can be adopted; a ship-cat kitten befriended
     young becomes a house cat. A grown feral cat only ever becomes a yard cat: it lets you feed it and keeps to your home ground.
     A fed cat still hunts (that is true of real house cats too), so your cats still take lizards and birds unless kept at home,
     and they keep rats out of the stores.
   - Goat kids (baifos, the Canarian word for a kid, from the islanders' own speech), in every era: the islanders' own animal.
     A kid raised by hand follows its keeper about.
   - Rabbit kits, from the colony on: kept at home in a hutch. Escaped rabbits are where island rabbit plagues came from, so pet
     rabbits left to wander add to the wild ones.
   - Not kept: ember lizards, barrow rats, seabirds, ship rats (rats as pets are a 19th-century fancy), wolves, lynx, aurochs.
   - Later (planned, not built): caged canaries, the island songbird the Castilians exported from the 1500s; it needs a cage and a bird.
   How it works:
   - Trust (0 to 100) is earned, never bought: offer the right food from your hand (cats meat; dogs meat or bread; goats and rabbits
     grain, berries or greens), and keep still and low near it (crouch). Young animals trust quickly; grown wild ones slowly and
     only so far. Running at an animal or hitting it costs trust; hitting a pet breaks it.
   - At full trust a young animal (or a stray) can be taken in and named. Pets are saved with the campaign and come back with you.
   - A pet follows you or stays at home ("Come with me" / "Stay here"; home is where you tell it to stay). At night pets sleep at home.
   - Pets need feeding once a day. Leave one hungry for days and its trust falls; let it fall far enough and it goes back to the wild.
     A pet at home with the right food in the town stores helps itself.
   - Young pets grow up over the days. Petting them lifts your spirits. */
const PET111 = { err: null, t: 0, told: {} };
const PETS_OK111 = { cat111: { era: 1, food: ['raw_meat', 'cooked_meat'], young: 1, adultCap: 70, names: ['Mizu', 'Canela', 'Tizón', 'Mora', 'Gofio', 'Pimienta', 'Sombra', 'Luna'], grow: 12 },
  goat72: { era: 0, food: ['wheat', 'berries', 'fiber'], young: 1, adultCap: 40, names: ['Baifo', 'Chivato', 'Tibi', 'Canela', 'Blanca', 'Risco'], grow: 10 },
  rabbit: { era: 1, food: ['wheat', 'berries', 'fiber'], young: 1, adultCap: 30, names: ['Copo', 'Pinto', 'Trufa', 'Bigote', 'Nube'], grow: 8 } };
const STRAYFOOD111 = { cat: ['raw_meat', 'cooked_meat'], dog: ['raw_meat', 'cooked_meat', 'bread'] };
Object.assign(SIZE111, { goat72: [.9, 1.08, .45, .6] });
function petsRec111() { try { if (typeof CAMP70 !== 'undefined' && CAMP70) return (CAMP70.pets111 ||= { list: [], strays: {}, n: 0 }); } catch (_) { } return (PET111.mem ||= { list: [], strays: {}, n: 0 }); }
function foodFor111(list) { for (const id of list) if (ITEMS[id] && (inv[id] || 0) > 0) return id; return null; }
function petSay111(text) { try { toast('pet111', text, 3200); } catch (_) { } }
/* ---------- trust ---------- */
function trustCap111(e) { const D = PETS_OK111[e.type]; if (!D) return 0; return e.young111 ? 100 : D.adultCap; }
function addTrust111(e, n) { e.trust111 = Math.max(0, Math.min(trustCap111(e), (e.trust111 || 0) + n)); return e.trust111; }
function canKeep111(e) { const D = PETS_OK111[e.type]; return !!D && era111() >= D.era && !e.dead && !e.carcass72 && !e.pet111; }
/* a calm, low, still keeper earns trust just by being there */
function trustTick111(dt) {
  const crouch = CB.crouch && !P.sprint, moving = Math.hypot(P.vx || 0, P.vz || 0) > .6;
  for (const e of ents) { if (!canKeep111(e)) continue; const d = dist111(e, P.x, P.z); if (d > 5) continue;
    if (P.sprint && d < 4) addTrust111(e, -6 * dt); else if (crouch && !moving && d < 4) addTrust111(e, (e.young111 ? 3 : .8) * dt * (e.trust111 > 60 && !e.young111 ? 0 : 1)); }
}
/* trusting animals do not bolt from a calm keeper */
function calmFor111(e) { if (e.pet111) return true; const tr = e.trust111 || 0; return tr >= 30 && !P.sprint && !(e.hurt > 0); }
/* ---------- pets: records, spawning, care ---------- */
function petOf111(rec) { return ents.find(e => e.pet111 === rec && !e.dead); }
function takeIn111(e) {
  const D = PETS_OK111[e.type], R = petsRec111(), name = D.names[R.n++ % D.names.length];
  const rec = { id: 'p' + Date.now().toString(36) + R.n, type: e.type, name, coat: e.coat111, sz: e.sz111 || 1, young: !!e.young111, male: !!e.male111, born: dayCount, follow: e.type !== 'rabbit', home: { x: e.x, z: e.z }, fed: dayCount, trust: 100, yard: !e.young111 && e.type === 'cat111' };
  if (rec.yard) rec.follow = false;
  R.list.push(rec); e.pet111 = rec; e.trust111 = 100; e.mom111 = null; e.act111 = null;
  petSay111(rec.yard ? 'The ship cat lets you near now. ' + name + ' will keep to your home ground: a yard cat, never quite yours.' : 'You take in ' + (e.type === 'goat72' ? 'the kid' : e.type === 'rabbit' ? 'the young rabbit' : 'the kitten') + ' and call it ' + name + '.');
  if (e.type === 'rabbit') setTimeout(() => petSay111(name + ' will need a hutch: left to roam, rabbits go wild and breed.'), 3500);
}
function spawnPet111(rec, x, z) { const y = surfaceY(x, z); if (!(y > SEA)) return null; ARR111.raw = true; let e; try { e = spawnMob(rec.type, x, y + .02, z); } finally { ARR111.raw = false; } if (!e) return null;
  e.pet111 = rec; e.sz111 = rec.sz; e.coat111 = rec.coat; e.young111 = rec.young; e.male111 = rec.male; e.trust111 = rec.trust; return e; }
function petCare111() {
  const R = petsRec111();
  for (const rec of R.list.slice()) {
    let e = petOf111(rec);
    /* bring the pet back with you: a follower appears near you, a stay-at-home one at home when you are near it */
    if (!e) { const near = rec.follow ? null : Math.hypot(rec.home.x - P.x, rec.home.z - P.z); if (rec.follow || near < 50) { const a = Math.random() * 6.28, r = rec.follow ? 6 + Math.random() * 3 : 1 + Math.random() * 2, bx = rec.follow ? P.x : rec.home.x, bz = rec.follow ? P.z : rec.home.z; e = spawnPet111(rec, bx + Math.cos(a) * r, bz + Math.sin(a) * r); } }
    /* a new day: hunger, growing up */
    if (rec.day !== dayCount) { rec.day = dayCount; const D = PETS_OK111[rec.type];
      if (dayCount - rec.fed >= 1 && !rec.follow) { const f = D.food.find(id => (town.stock?.[id] || 0) > 0); if (f) { stockAdd(f, -1); rec.fed = dayCount; } }
      const hungry = dayCount - rec.fed; if (hungry >= 2) { rec.trust = Math.max(0, rec.trust - 15 * (hungry - 1)); petSay111(rec.name + ' is hungry and keeps further from you.'); }
      if (rec.young && dayCount - rec.born >= D.grow) { rec.young = false; rec.sz = Math.max(rec.sz, SIZE111[rec.type][0] + .05); if (e) { e.young111 = false; e.sz111 = rec.sz; } petSay111(rec.name + ' is grown.'); }
      else if (rec.young) { rec.sz = Math.min(SIZE111[rec.type][0], rec.sz + (SIZE111[rec.type][0] - SIZE111[rec.type][2]) / D.grow); if (e) e.sz111 = rec.sz; }
      if (rec.trust <= 20) { R.list.splice(R.list.indexOf(rec), 1); if (e) { e.pet111 = null; e.trust111 = 0; } petSay111(rec.name + ' has gone back to the wild. Nobody was feeding it.'); continue; }
      /* what kept animals do to the island */
      try { const E = eco111(); if (rec.type === 'cat111') { E.srat = Math.max(0, E.srat - .004); if (rec.follow || rec.yard) E.lizard = Math.max(.03, E.lizard - .002); }
        if (rec.type === 'rabbit' && !rec.hutch && Math.random() < .15) { E.rabbit = Math.min(1, E.rabbit + .02); petSay111(rec.name + ' got out for the night. Loose rabbits breed, and the wild ones are more for it.'); } } catch (_) { }
    }
    if (e) e.trust111 = rec.trust;
  }
}
/* ---------- how pets behave ---------- */
function petStep111(e, dt) {
  const rec = e.pet111; if (!rec) return false; const A = a111(e), d = dist111(e, P.x, P.z), hr = gameHour(), night = hr >= 21 || hr < 6;
  if (e.type !== 'rabbit') { e.dirx = e.dirz = e.wantSp = 0; }
  const sp = e.type === 'cat111' ? 3.4 : e.type === 'goat72' ? 2.6 : 2;
  if (rec.follow && !night) {
    if (d > 40) { const a = Math.random() * 6.28; e.x = P.x + Math.cos(a) * 8; e.z = P.z + Math.sin(a) * 8; e.y = surfaceY(e.x, e.z) + .02; return true; }
    if (d > 3.2) { A.mode = 'walk'; if (e.type === 'rabbit') moveTo111(e, P.x, P.z, d > 6 ? sp * 1.5 : sp * .8, dt); else steer(e, P.x, P.z, d > 6 ? sp : sp * .45, dt); return true; }
    if (e.type === 'cat111' && rec.young && Math.random() < dt * .1) { A.mode = 'play'; A.t = 1.5; }
    if (A.mode === 'play' && (A.t -= dt) > 0) return true;
    A.mode = d < 1.4 ? 'walk' : 'walk'; faceTo(e, P.x - e.x, P.z - e.z, 3, dt); if (d < 1.1 && e.type !== 'rabbit') steer(e, e.x - (P.x - e.x), e.z - (P.z - e.z), .4, dt);
    return true;
  }
  /* at home: keep near it; sleep there at night; a cat at home still hunts close by */
  const h = rec.home, dh = Math.hypot(h.x - e.x, h.z - e.z);
  if (dh > 7) { A.mode = 'walk'; if (e.type === 'rabbit') moveTo111(e, h.x, h.z, sp * .7, dt); else steer(e, h.x, h.z, sp * .5, dt); return true; }
  if (night) { A.mode = e.type === 'cat111' ? 'loaf' : 'sit'; e.shut111 = 1; return true; }
  e.shut111 = 0;
  if (e.type === 'cat111') return false; /* let the cat's own brain hunt and wander (it keeps near home by the rule above) */
  if (e.type === 'goat72') { wildWander110(e, .6, dt); return true; }
  return false;
}
{ const old = brain72; brain72 = function (e, dt) {
  try { if (e && e.pet111 && petStep111(e, dt)) return; if (e && !e.pet111 && (e.trust111 || 0) >= 30 && calmFor111(e) && dist111(e, P.x, P.z) < 6 && (e.type === 'cat111' || e.type === 'goat72')) { e.dirx = e.dirz = e.wantSp = 0; const A = a111(e); A.mode = e.young111 && e.type === 'cat111' ? 'play' : 'walk'; faceTo(e, P.x - e.x, P.z - e.z, 3, dt); if (e.type === 'cat111' && e.young111 && dist111(e, P.x, P.z) > 1.2) steer(e, P.x, P.z, .5, dt); return; } } catch (err) { PET111.err = String(err && err.message || err); }
  const r = old.apply(this, arguments);
  try { if (e && e.pet111 && a111(e).mode === 'flee' && !(e.hurt > 0)) a111(e).mode = 'walk'; } catch (_) { }
  return r; }; }
/* rabbit pets are moved by hand; a pet left far behind is brought back by petCare111 */
{ const old = updateEnt; updateEnt = function (e, dt) {
  if (e && e.pet111 && e.type === 'rabbit' && !e.dead) { try { if (petStep111(e, dt)) { const A = a111(e), sp = Math.hypot(e.vx || 0, e.vz || 0); A.sp = sp; A.ph = (A.ph || 0) + sp * dt / .3; return; } } catch (err) { PET111.err = String(err && err.message || err); } }
  if (e && !e.pet111 && e.type === 'rabbit' && calmFor111(e) && dist111(e, P.x, P.z) < 6) { e.state = 'idle'; e.vx = e.vz = 0; }
  return old.apply(this, arguments); }; }
/* goats (and any older-drawn animal) at their own size: kids are small */
{ const old = drawQuad72; drawQuad72 = function (B, M, coat, dk, e) { const x = M && M._x; if (e && e.sz111 && e.sz111 !== 1 && x !== 'cat' && x !== 'rat' && x !== 'rabbit111') { const s = size111(e); arguments[0] = mM(B, mS(s, s, s)); } return old.apply(this, arguments); }; }
/* hitting a pet, or a trusting animal, breaks its trust */
{ const old = makeCarcass72; makeCarcass72 = function (e, H) { try { if (e && e.pet111 && H) { const R = petsRec111(); R.list.splice(R.list.indexOf(e.pet111), 1); petSay111(e.pet111.name + ' is dead by your hand.'); e.pet111 = null; } } catch (_) { } return old.apply(this, arguments); }; }
/* ---------- the strays: befriend and adopt ---------- */
function strayRec111(a) { const R = petsRec111(); return R.strays[a.K.name] ||= { trust: 0, pet: false, follow: false, fed: -1 }; }
{ const old = strayTick107; strayTick107 = function (dt) {
  const r = old.apply(this, arguments);
  try { const R = petsRec111(); for (const a of STRAY107.list) { const s = R.strays[a.K.name]; if (!s || a.dead || a.gone) continue; a.pet111 = s.pet ? s : null;
    if (s.trust >= 40 && a.st === 'avoid') { a.st = 'idle'; a.t = 2; a.watch = true; } /* it knows you now: no more shying away */
    if (s.pet && s.follow && !strayNight107() && a.st !== 'follow' && a.st !== 'play' && Math.hypot(P.x - a.x, P.z - a.z) > 3.5) { a.st = 'follow'; a.tx = P.x; a.tz = P.z; a.arrived = false; a.t = 30; a.restPose = null; }
    if (s.pet && s.follow && Math.hypot(P.x - a.x, P.z - a.z) > 45) { const g = Math.random() * 6.28, x = P.x + Math.cos(g) * 7, z = P.z + Math.sin(g) * 7, y = surfaceY(x, z); if (y > SEA) { a.x = x; a.z = z; a.y = y; } } } } catch (err) { PET111.err = String(err && err.message || err); }
  return r; }; }
/* ---------- what you can do ---------- */
HH.on('actionsFor:filter', function (o) {
  try {
    if (!running || bmOn || IN.on) return o;
    /* an animal you are looking at, or the nearest one within reach */
    let e = tgtEnt && (PETS_OK111[tgtEnt.type] || tgtEnt.pet111) && dist111(tgtEnt, P.x, P.z) < 2.6 ? tgtEnt : null;
    if (!e) { let bd = 2; for (const q of ents) { if (q.dead || q.carcass72 || !(q.pet111 || PETS_OK111[q.type])) continue; const d = dist111(q, P.x, P.z); if (d < bd) { bd = d; e = q; } } }
    if (e && e.pet111) { const rec = e.pet111, D = PETS_OK111[e.type];
      o.unshift({ n: 'Pet ' + rec.name, ic: '', fn: () => { P.fun = Math.min(100, (P.fun || 0) + 6); faceTo(e, P.x - e.x, P.z - e.z, 20, 1); if (e.type === 'cat111') voice111(e, 'cat-meow', { range: 10, vol: .4, rate: 1.1, cap: '[ ' + rec.name + ' purrs and meows ]' }); else if (e.type === 'goat72') voice111(e, 'goat-kid', { range: 12, vol: .45, cap: '[ ' + rec.name + ' bleats ]' }); petSay111(rec.name + (e.type === 'cat111' ? ' leans into your hand and purrs.' : e.type === 'goat72' ? ' butts your hand for more.' : ' sits still under your hand, nose going.')); } });
      const f = foodFor111(D.food); if (f && rec.fed !== dayCount) o.unshift({ n: 'Feed ' + rec.name + ' (' + ITEMS[f].label + ')', ic: '', fn: () => { takeItem(f, 1); rec.fed = dayCount; rec.trust = Math.min(100, rec.trust + 10); a111(e).mode = 'eat'; a111(e).t = 4; petSay111(rec.name + ' eats.'); } });
      if (!rec.yard) o.push(rec.follow ? { n: 'Tell ' + rec.name + ' to stay here', ic: '', fn: () => { rec.follow = false; rec.home = { x: e.x, z: e.z }; petSay111(rec.name + ' will stay here. This is home now.'); } } : { n: 'Call ' + rec.name + ' to come', ic: '', fn: () => { rec.follow = true; petSay111(rec.name + ' comes with you.'); } });
      if (e.type === 'rabbit') o.push({ n: rec.hutch ? 'Let ' + rec.name + ' out of the hutch' : 'Put ' + rec.name + ' in a hutch here', ic: '', fn: () => { rec.hutch = !rec.hutch; rec.follow = false; rec.home = { x: e.x, z: e.z }; petSay111(rec.hutch ? rec.name + ' is shut in at night now. No more getting out.' : rec.name + ' is loose again.'); } });
    } else if (e && canKeep111(e)) { const D = PETS_OK111[e.type], tr = Math.round(e.trust111 || 0), f = foodFor111(D.food), lbl = e.type === 'cat111' ? (e.young111 ? 'kitten' : 'ship cat') : e.type === 'goat72' ? (e.young111 ? 'kid' : 'goat') : (e.young111 ? 'young rabbit' : 'rabbit');
      if (f) o.unshift({ n: 'Offer ' + ITEMS[f].label.toLowerCase() + ' to the ' + lbl, ic: '', fn: () => { takeItem(f, 1); addTrust111(e, e.young111 ? 30 : 10); const A = a111(e); A.mode = 'eat'; A.t = 3; faceTo(e, P.x - e.x, P.z - e.z, 20, 1); petSay111(tr + (e.young111 ? 30 : 10) >= trustCap111(e) && e.young111 ? 'The ' + lbl + ' eats from your hand and stays close.' : 'The ' + lbl + ' takes it, warily. Trust: ' + Math.round(e.trust111) + ' of ' + trustCap111(e) + '.'); } });
      if ((e.trust111 || 0) >= trustCap111(e) && (e.young111 || e.type === 'cat111')) o.unshift({ n: e.young111 ? 'Take in the ' + lbl : 'Make the ship cat a yard cat', ic: '', fn: () => takeIn111(e) });
      if (!f && !PET111.told.food) { PET111.told.food = 1; petSay111(e.type === 'cat111' ? 'A ship cat might come to you for meat.' : 'It might come to you for grain, berries or greens.'); }
    }
    /* strays: feed, adopt, call and send home */
    if (typeof strayNear107 === 'function') { const a = strayNear107(1.9); if (a && !a.dead) { const s = strayRec111(a), foods = STRAYFOOD111[a.K.species], f = foodFor111(foods), nm = a.K.name;
      if (f && s.fed !== dayCount) o.unshift({ n: 'Feed ' + nm + ' (' + ITEMS[f].label + ')', ic: '', fn: () => { takeItem(f, 1); s.fed = dayCount; s.trust = Math.min(100, s.trust + (s.pet ? 5 : 25)); a.st = 'idle'; a.t = 5; a.watch = true; petSay111(s.pet ? nm + ' eats and settles at your feet.' : nm + (a.K.species === 'dog' ? ' wolfs it down and wags.' : ' eats, keeping one eye on you.') + (s.trust >= 100 ? '' : ' (' + s.trust + ' of 100)')); } });
      if (!s.pet && s.trust >= 100) o.unshift({ n: 'Adopt ' + nm, ic: '', fn: () => { s.pet = true; s.follow = a.K.species === 'dog'; petSay111(nm + ' is yours now' + (a.K.species === 'dog' ? ', and follows you everywhere.' : '. Cats come and go as they please: call ' + nm + ' when you want company.')); } });
      if (s.pet) o.push(s.follow ? { n: 'Send ' + nm + ' home', ic: '', fn: () => { s.follow = false; petSay111(nm + ' trots back to the village.'); } } : { n: 'Call ' + nm, ic: '', fn: () => { s.follow = true; petSay111(nm + ' comes with you.'); } });
      if (!s.pet && s.trust < 100 && !f && !PET111.told['s' + nm]) { PET111.told['s' + nm] = 1; petSay111(nm + ' would come closer for ' + (a.K.species === 'dog' ? 'meat or bread' : 'meat') + '.'); }
    } }
  } catch (err) { PET111.err = String(err && err.message || err); }
  return o; }, { id: 'lead-pets111-acts', owner: 'lead', order: 40 });
HH.on('tick:filter', function (r, dt) { try { if (!running || bmOn) return r; trustTick111(dt); PET111.t -= dt; if (PET111.t <= 0) { PET111.t = 1.5; petCare111(); } } catch (err) { PET111.err = String(err && err.message || err); } return r; }, { id: 'tick@pets111', owner: 'lead', order: 15454, stage: 'tick#25', direct: null });
/* the animals' page: your pets */
{ const old = bestiaryPanel72; bestiaryPanel72 = function () { const r = old.apply(this, arguments);
  try { const p = $('#screen .panel'), R = petsRec111(), strays = Object.entries(R.strays).filter(([, s]) => s.pet); if (p && !p.querySelector('#pets111') && (R.list.length || strays.length)) { const d = document.createElement('div'); d.id = 'pets111'; d.className = 'note';
    d.innerHTML = '<b>Your animals</b>' + R.list.map(q => '<p class="small">' + htmlText67(q.name) + ': ' + (q.type === 'cat111' ? (q.yard ? 'yard cat' : 'cat') : q.type === 'goat72' ? 'goat' : 'rabbit') + (q.young ? ', young' : '') + '. ' + (q.follow ? 'With you.' : 'At home.') + (dayCount - q.fed >= 1 ? ' Not fed today.' : ' Fed today.') + '</p>').join('') + strays.map(([n, s]) => '<p class="small">' + htmlText67(n) + ': ' + (s.follow ? 'with you.' : 'in the village.') + '</p>').join('');
    p.insertBefore(d, p.querySelector('#balance111') || p.querySelector('#actions70') || null); } } catch (_) { }
  return r; }; }
window.__pets111 = { rec: () => petsRec111(), err: () => PET111.err, trust: (type, v) => { const e = ents.find(q => q.type === type && !q.dead && !q.pet111 && dist111(q, P.x, P.z) < 30); if (!e) return null; e.trust111 = v; return [e.type, e.young111, e.trust111]; }, takeIn: type => { const e = ents.find(q => q.type === type && !q.dead && !q.pet111 && dist111(q, P.x, P.z) < 30); if (!e) return null; e.young111 = true; e.trust111 = 100; takeIn111(e); return e.pet111; }, strayTrust: (n, v) => { const a = STRAY107.list.find(q => q.K.name === n); if (!a) return null; const s = strayRec111(a); s.trust = v; return s; }};
/* ===================== [PETS v1.11] END ===================== */
