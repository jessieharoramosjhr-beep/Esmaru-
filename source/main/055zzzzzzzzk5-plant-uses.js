/* =====================================================================================================================
   055zzzzzzzzk5 PLANT USES 16: what the six plants of the shore and the pine wood are good for (HH.plantUses16).
   Jessie, 31 Dec 2026: "if you find in your research that like any of these plants have like any medicinal value, can be eaten or anything like that, or can just be used any type of way, see if we can add that to the
   mechanics. And if it can, then add it."
   What, and what it rests on (docs/research/SHORE-AND-WOOD-PLANTS.md "What they are good for", which says how strong each source is; none of it is advice for a real person):
     sea lettuce   its leaves are eaten raw while it is green (October to June), and heal the bleeding gums of whoever went without anything fresh for too long
     salado        twigs, bound on a wound with plant fibre: a poultice that stops the blood like a bandage, and the wound festers less often
     sea lavender  nobody agrees what it heals, so it heals nothing here. Its paper flowers stay when it has died: it is laid on graves
     tamarisk      sweats a salt gum on dry days, which rain washes off; bark that draws together, brewed for the flux; and wood, felled like every tree
     jara          the islanders ate the fruit: ripe July to December
     faya          berries, ripe July to November: sharp raw, for a chest cold as a brew, and dried at a fire and ground they are a meal of their own, creces gofio
   How it is tied in: the picking is the island's own (036 GATHER119: one looks at the plant and presses USE; what is taken grows back in days); wounds are 049's, sickness and nursing SICK16's, graves CEM63's and HIMAL16's,
   the plants' months and looks HH.flowers16's and HH.shoreTrees16's. Picked leaves are gone from the plant that is seen (the same as a goat's bite).
   Going without anything fresh: eight days here are about three months of the year; then gums bleed and strength does not fill up, after twelve still less [S: signs after 4 to 12 weeks, StatPearls]. A meal of green mends it: a day here is some eleven
   days, and the signs go in one to two weeks [S: MSD Manual].
   Shown: she bends or reaches for it, the cropped plant, the poultice, the flowers on the mound; islanders say what the plant is for (KEILAN72, k2); a Keilan beside her says "Venanule molo" when her gums bleed.
   Frame rules: looks for a plant five times a second among the few the flower system has near (no lists of its own); flowers on graves only within 30 m.
   Off with ?plantuses=off. Test: tests/plant-uses.cjs. */
HH.plantUses16 = (() => {
  const { min, max, floor, sin, cos, hypot, PI } = Math, U = { on: !/[?&]plantuses=off/.test(location.search), err: null, green: null, stage: 0, pick: null, laid: 0, brews: 0, kinds: ['asty', 'schi', 'limo', 'cist', 'tama', 'tamab', 'faya'] };
  if (!U.on || !HH.shorePlants16 || typeof GATHER119 === 'undefined') return U; const bad = (w, e) => { U.err = U.err || w + ': ' + String(e && e.stack || e).slice(0, 300); };
  const now = () => (typeof dayCount === 'number' ? dayCount : 1) + max(0, min(.999, tod || 0)), F = HH.flowers16;

  /* ---------- 1. what one carries home ---------- */
  const food = (hunger, thirst, hp) => ({ hunger, thirst, hp });
  defI('sealeaf16', 'Sea leaf', 'food', { food: food(4, 5, 1), stack: 20, desc: 'Fat salty leaves of the sea lettuce, eaten as they are. Whoever has bled at the gums is well again a day after.' });
  defI('jarafruit16', 'Jara fruit', 'food', { food: food(3, 0, 0), stack: 20, desc: 'Dry capsules of the pink rockrose, full of small seeds. The Originals chew them on the way through the pines.' });
  defI('creces16', 'Creces', 'food', { food: food(4, 1, 0), cook: 'crecegofio16', stack: 20, desc: 'Warty dark berries of the faya. Sharp enough to draw the mouth together. Dried at a fire and ground they make a meal.' });
  defI('crecegofio16', 'Creces gofio', 'food', { food: food(18, 0, 2), stack: 20, desc: 'Faya berries, dried and ground on the stone. Dark, sweet and rough.' });
  defI('saltfish16', 'Salted fish', 'food', { food: food(17, 0, 1), stack: 20, desc: 'Split, rubbed with salt and hung in the wind.' });
  defI('salado16', 'Salado twigs', 'mat', { stack: 20, desc: 'Silver twigs that smell of the shore. Bound on a wound with plant fibre.' }); defI('poultice16', 'Salado poultice', 'mat', { stack: 10, desc: 'Crushed salado in plant fibre. Hold it and press USE on a wound: it stops the blood, and the wound stays clean longer.' });
  defI('likitemi16', 'Sea lavender', 'mat', { stack: 20, desc: 'The flower that stays: its paper cups keep their colour when the plant is dead. People lay it on graves.' });
  defI('saltgum16', 'Salt gum', 'mat', { stack: 20, desc: 'White crumbs the tarajal sweats on dry days.' }); defI('tarajalbark16', 'Tarajal bark', 'mat', { stack: 20, desc: 'It draws the mouth together. Brewed for the flux.' });
  RECIPES.push({ out: 'poultice16', n: 1, need: { salado16: 2, fiber: 1 } }, { out: 'saltfish16', n: 1, need: { fish119: 1, saltgum16: 2 } });
  for (const id of ['sealeaf16', 'crecegofio16', 'saltfish16']) { if (!FOODS.includes(id)) FOODS.push(id); } for (const id of ['crecegofio16', 'saltfish16']) if (!READY67.includes(id)) READY67.push(id);
  { const old = iconURL, ART = {   /* sixteen by sixteen: x, y, w, h, colour */
      sealeaf16: [[7, 9, 2, 6, '#8fa35a'], [3, 3, 4, 3, '#a9bd62'], [9, 2, 4, 4, '#9db557'], [2, 6, 5, 3, '#93ab50'], [8, 6, 6, 3, '#a4ba60'], [6, 5, 4, 5, '#b4c670'], [7, 5, 1, 6, '#d2dc98']], jarafruit16: [[3, 6, 4, 5, '#6d4a2c'], [9, 4, 4, 5, '#7c5634'], [7, 10, 4, 4, '#62412a'], [4, 6, 1, 4, '#9a7249'], [10, 4, 1, 4, '#a87e52'], [6, 12, 1, 3, '#4d3a22']],
      creces16: [[3, 7, 3, 3, '#5b1724'], [7, 5, 3, 3, '#7a1f2b'], [10, 8, 3, 3, '#3a1420'], [6, 10, 3, 3, '#6a1a28'], [7, 5, 1, 1, '#b85a62'], [3, 7, 1, 1, '#a04a55'], [5, 3, 6, 1, '#4c6a34']], crecegofio16: [[3, 9, 10, 4, '#7a5638'], [4, 6, 8, 3, '#6b3f2e'], [6, 5, 4, 1, '#855240'], [2, 9, 12, 1, '#a07a55'], [4, 13, 8, 1, '#553a26']],
      saltfish16: [[3, 6, 8, 5, '#b9b29a'], [2, 7, 1, 3, '#a39c84'], [11, 5, 2, 7, '#8d876f'], [4, 8, 6, 1, '#e9e6da'], [5, 6, 1, 1, '#f4f2ea'], [8, 9, 1, 1, '#f4f2ea']], salado16: [[7, 5, 1, 10, '#8f8a72'], [4, 4, 1, 7, '#b9c2ae'], [10, 3, 1, 8, '#c6cebb'], [6, 3, 1, 6, '#cfd6c6'], [12, 6, 1, 5, '#aab49e'], [4, 3, 2, 1, '#d8b23c'], [10, 2, 2, 1, '#e0bc48']],
      poultice16: [[3, 5, 10, 7, '#cfc6a6'], [4, 7, 8, 3, '#8fa088'], [3, 8, 10, 1, '#a89c74'], [7, 4, 1, 9, '#a89c74']], likitemi16: [[7, 7, 1, 8, '#7a7a52'], [3, 4, 4, 3, '#c9a6cf'], [8, 3, 5, 3, '#b98fc4'], [5, 2, 3, 2, '#ddc6e0'], [9, 6, 3, 1, '#e6d8e6'], [6, 13, 4, 1, '#6d7c4a']],
      saltgum16: [[4, 9, 3, 3, '#e8e6de'], [8, 8, 4, 4, '#f4f3ee'], [6, 6, 3, 3, '#dcd9cd'], [10, 6, 2, 2, '#cfcbbb']], tarajalbark16: [[4, 3, 3, 11, '#5d5148'], [8, 2, 4, 12, '#6f6157'], [5, 4, 1, 9, '#8a7b6e'], [9, 3, 1, 10, '#94857a'], [11, 3, 1, 10, '#a86a4a']] };
    iconURL = function (id) { const a = ART[id]; if (!a) return old.apply(this, arguments); if (iconCache[id]) return iconCache[id]; const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); for (const [x, y, w, h, k] of a) { g.fillStyle = k; g.fillRect(x, y, w, h); } return iconCache[id] = c.toDataURL(); }; }

  /* ---------- 2. picking. Which of a plant's looks bear what: 0 young, 1 bud, 2 and 3 open, 4 shut, 5 in seed, 6 dry ---------- */
  Object.assign(GATHER119, {
    asty: { verb: 'Pick sea leaves', give: [['sealeaf16', 3]], days: 3, low: 1, msg: 'Fat leaves, salty and sharp. Good as they are.', col: [.6, .7, .35] },
    schi: { verb: 'Cut salado twigs', give: [['salado16', 2]], days: 4, low: 1, msg: 'Two of these and some plant fibre make a poultice for a wound.', col: [.7, .74, .66] },
    limo: { verb: 'Pick sea lavender', give: [['likitemi16', 1]], days: 6, low: 1, msg: 'The paper flowers rustle. They will look like this next year.', col: [.75, .6, .8] },
    cist: { verb: 'Pick jara fruit', give: [['jarafruit16', 2]], days: 5, low: 1, msg: 'Brown capsules, dry and full of seed.', col: [.5, .34, .2] },
    tama: { verb: 'Scrape salt gum', give: [['saltgum16', 2]], days: 3, high: 1, msg: 'White crumbs from the twigs, where the tree sweats its salt.', col: [.92, .91, .87] },
    tamab: { verb: 'Peel tarajal bark', give: [['tarajalbark16', 1]], days: 7, high: 1, msg: 'A strip of bark. Brewed, it is given to people with the flux.', col: [.42, .35, .3] },
    faya: { verb: 'Pick creces', give: [['creces16', 3]], days: 5, high: 1, msg: 'Dark berries that draw the mouth together. Dried at a fire and ground they are a meal.', col: [.4, .1, .15] } });
  const BEARS = { asty: s => s < 5, schi: s => s < 6, limo: s => s >= 2, cist: s => s >= 5 }, NAME = F && F.sp ? F.sp.map(p => BEARS[p.k] ? p.k : '') : [];
  /* what the flower system calls an open look is not always a leafy one: the sea lettuce of August is dry */
  let wetUntil = -1; const damp = () => { try { if (typeof WEB16 !== 'undefined' && WEB16.W && WEB16.W.rain > .08 || typeof weather !== 'undefined' && /rain|storm/.test(String(weather && (weather.k || weather.type) || weather))) wetUntil = now() + .5; } catch (_) {} return now() < wetUntil; };
  U.near = () => { const N = F && F.near16; let b = null, bd = 9; if (P.inWater || (typeof riding === 'function' && riding())) return null; const fx = -sin(P.yaw || 0), fz = -cos(P.yaw || 0), ok = (x, z, R) => { const dx = x - P.x, dz = z - P.z, d2 = dx * dx + dz * dz; if (d2 > R * R || d2 > bd) return -1; const d = Math.sqrt(d2) || .01; return d > .5 && (dx * fx + dz * fz) / d < .35 ? -1 : d2; };
    if (N) for (let j = 0; j < N.n; j++) { const k = NAME[N.k[j]]; if (!k || !BEARS[k](N.s[j])) continue; const d = ok(N.x[j], N.z[j], 1.35); if (d < 0) continue; const id = 'shp:' + k + ':' + F.keyAt(N.c[j]); if (gone119({ id })) continue; bd = d; b = { id, kind: k, x: N.x[j], z: N.z[j], obj: { i: N.c[j], w: N.k[j], y: N.y[j] } }; }
    for (const t of treeCanopies) { if (t._fell || (t.sp !== 'tama16' && t.sp !== 'faya16')) continue; const d = ok(t.x, t.z, 2.3); if (d < 0) continue; const D = Math.sqrt(d) || 1, hx = t.x + (P.x - t.x) / D * min(D, .7), hz = t.z + (P.z - t.z) / D * min(D, .7); /* the near side of the crown, not the middle of the trunk */ const q = Math.round(t.x * 2) + ':' + Math.round(t.z * 2);
      if (t.sp === 'faya16') { if (!/^faya16b/.test(t._lk || '') || gone119({ id: 'faya:' + q })) continue; bd = d; b = { id: 'faya:' + q, kind: 'faya', x: hx, z: hz, obj: t }; }
      else { const salt = !damp() && !gone119({ id: 'tama:' + q }), k = salt ? 'tama' : 'tamab'; if (!salt && gone119({ id: 'tamab:' + q })) continue; bd = d; b = { id: k + ':' + q, kind: k, x: hx, z: hz, obj: t }; } }
    return b; };
  { const was = findGather119; findGather119 = function () { const g = was.apply(this, arguments); if (!running || inMenu || paused || bmOn || IN.on || CAS.on || P.dead || HH.islandNight && HH.islandNight.active) return g; const e = tgtEnt; if (e && e.v && !e.dead && hypot(e.x - P.x, e.z - P.z) < 4.5) return g; try { const m = U.near(); return !m ? g : g && hypot(g.x - P.x, g.z - P.z) < hypot(m.x - P.x, m.z - P.z) ? g : m; } catch (e) { bad('near', e); return g; } }; }
  { const was = gather119; gather119 = function (g) { g = g || F119.near; const mine = g && U.kinds.includes(g.kind), r = was.apply(this, arguments); if (r && mine) try { const G = GATHER119[g.kind]; U.pick = { t: 0, dur: G.high ? 1.1 : 1.25, high: !!G.high }; if (G.low && !G.whole && g.kind !== 'cist' && HH.flowersLive16 && HH.flowersLive16.crop) HH.flowersLive16.crop(g.obj.i, g.obj.w, G.days); if (typeof MORTAL16 !== 'undefined' && (g.kind === 'asty' || g.kind === 'faya')) MORTAL16.learn({ v: P }, 'food', .03, 'gathered'); } catch (e) { bad('gather', e); } return r; }; }

  /* one press picks. 'Look for tracks' is on offer everywhere outside the town, so every plant, berry and stick out there opened a list of two before anything was picked, and the prompt said "2 actions". Now a tap does the one thing that is
     there, and holding Y still opens the list with the tracks in it (31 Dec 2026) */
  const only = o => { let b = null; if (!Array.isArray(o) || o.length < 2) return null; for (const a of o) if (!a.ambient) { if (b) return null; b = a; } return b && b.gather1189 ? b : null; };
  { const was = walkUse; walkUse = function () { if (!(bmOn || IN.on || inMenu)) { const h = held(); if (!(h && h.kind === 'food' && !(tgt && tgt.prop) && !tgtEnt)) { const b = only(actionsFor()); if (b) { b.fn(); return true; } } } return was.apply(this, arguments); }; }
  { const was = promptContext70; promptContext70 = function () { const r = was.apply(this, arguments); if (r && r.plain && r.rows && r.rows[0] && /action/.test(r.rows[0][1])) { const b = only(actionsFor()); if (b) r.rows[0][1] = b.n; } return r; }; }

  /* ---------- 3. something green ---------- */
  const GREEN = { sealeaf16: 9, creces16: 9, jarafruit16: 5, berries: 9, apple: 9, dates119: 3, grapes119: 5, onionc119: 6, cabbagec119: 9, tabgum119: 2, olives119: 2, stew: 4, raw_meat: 3, cooked_meat: 1, limpet119: 2, fish119: 2 };
  const fresh = d => { if (U.green == null) U.green = now(); const old = U.stage; U.green = min(now(), U.green + d); const st = stageOf(); if (old && !st) toast('green16', 'Your gums have stopped bleeding. The strength comes back into your legs.', 3600); U.stage = st; };
  const stageOf = () => { if (U.green == null) return 0; const d = now() - U.green; return d > 12 ? 2 : d > 8 ? 1 : 0; }; U.fresh = fresh; U.stageOf = stageOf;
  { const was = eat; eat = function (h) { const a = P.hunger, b = P.thirst, c = P.hp, r = was.apply(this, arguments); try { if (h && GREEN[h.id] && (isCreative() || P.hunger !== a || P.thirst !== b || P.hp !== c)) fresh(GREEN[h.id]); } catch (e) { bad('eat', e); } return r; }; }
  let hadHunger = null, said = 0;
  HH.on('tick:filter', function (r, dt) { try { if (!running || bmOn || paused) return r; const p = U.pick; if (p) { p.t += dt || 0; if (p.t > p.dur) U.pick = null; }
      if (mode !== 'survival' || isCreative()) { U.stage = 0; if (U.green == null) U.green = now(); return r; } if (U.green == null || U.green > now() + 1) U.green = now();
      /* a meal at somebody's table is more than bread: it counts for a little */ if (hadHunger != null && P.hunger > hadHunger + 15) U.green = min(now(), U.green + 1); hadHunger = P.hunger;
      const s = stageOf(); if (s > U.stage) toast('green16', s === 1 ? 'You taste blood. Your gums are bleeding, and your legs are heavy. You have eaten nothing fresh for a long time.' : 'Old bruises come back on your legs. Your teeth are loose. You need something green, or berries.', 5200); U.stage = s; if (s) { const cap = s === 1 ? 75 : 50; if (P.stam > cap) P.stam = cap; } } catch (e) { bad('tick', e); } return r; }, { id: 'plantuses16/tick', owner: 'claudeA', order: 99475 });
  if (typeof tk3Bark === 'function') { const was = tk3Bark; tk3Bark = function (e) { try { if (U.stage && now() - said > .2 && hypot(e.x - P.x, e.z - P.z) < 6) { const w = tk3Who(e); if (w.kei && !w.kid && tk3Keilan(e, 'shp16asty')) { said = now(); return { done: 1 }; } } } catch (_) {} return was.apply(this, arguments); }; }

  /* ---------- 4. the poultice: used like a bandage, on oneself or on whoever bleeds ---------- */
  const holds = id => { try { const h = held(); return !!h && h.id === id; } catch (_) { return false; } };
  U.poultice = target => { const W11 = HH.wounds11; if (!W11 || !(have('poultice16') > 0)) return false; const v = target === P ? P : target.v, W = v.wound11; if (!W) { toast('band11', target === P ? 'You are not bleeding.' : v.name + ' is not bleeding.', 2400); return false; }
    const n = inv.bandage || 0; if (!isCreative()) inv.bandage = n + 1; const r = W11.bandage(target); if (!isCreative()) { if (n) inv.bandage = n; else delete inv.bandage; } if (!r) return false; if (!isCreative()) takeItem('poultice16', 1); v.salve16 = dayCount; if (v.hurt16 > 0) v.hurt16 *= .35; if (target === P) P.hp = min(100, P.hp + 4); try { refreshHotbar(); } catch (_) {} U.pick = { t: 0, dur: 1.2, high: false }; return true; };
  const bleeder = () => { const e = tgtEnt; return e && e.v && e.v.wound11 && !e.dead && hypot(e.x - P.x, e.z - P.z) < 3 ? e : P.wound11 ? P : null; };
  if (typeof interact111 === 'function') { const was = interact111; interact111 = function () { if (holds('poultice16') && !(typeof fightNow111 === 'function' && fightNow111())) { const e = bleeder(); if (e) return U.poultice(e); } return was.apply(this, arguments); }; }
  { const was = doUse; doUse = function () { if (holds('poultice16')) { const e = bleeder(); if (e) { U.poultice(e); return; } } return was.apply(this, arguments); }; }

  /* ---------- 5. brews for the sick, and the flower that stays for the dead ---------- */
  const BREW = { flux: ['tarajalbark16', 'a brew of tarajal bark'], chest: ['creces16', 'a brew of creces'], wound: ['poultice16', 'a salado poultice'] };
  U.brew = e => { const s = e.v.s16, b = s && BREW[s.k]; if (!b || !(have(b[0]) > 0) || e.v.brew16 === dayCount) return false; if (!isCreative()) takeItem(b[0], 1); e.v.brew16 = dayCount; e.v.cared16 = dayCount; if (s.k !== 'chest' || Math.random() < .5) s.day -= 1; s.sev = max(.1, (s.sev || .4) - .15); U.brews++; try { addFriend(e, 4); } catch (_) {} try { remember68(e, 'brew16', 'You brought ' + b[1] + ' when I was ill.'); } catch (_) {} try { npcSay(e, s.k === 'wound' ? 'It stings. Good. Leave it on.' : 'Bitter. My mother gave us this.', 3000); } catch (_) {} U.pick = { t: 0, dur: 1.2, high: false }; return true; };
  const lay = m => { if (!m || !(have('likitemi16') > 0) || m.g.stay16 >= 5) return false; if (!isCreative()) takeItem('likitemi16', 1); const h = HH.himal16; if (h && m.kind16 && m.kind16 !== 'stone' && h.lay && !(h.state && h.state.lay)) h.lay(m); else U.pick = { t: 0, dur: 1.4, high: false }; m.g.stay16 = (m.g.stay16 || 0) + 1; U.laid++; return true; }; U.lay = lay;
  HH.on('actionsFor:filter', function (a) { try { if (!Array.isArray(a) || bmOn || IN.on) return a; let best = null, bd = 2.6; if (have('tarajalbark16') > 0 || have('creces16') > 0 || have('poultice16') > 0) for (const e of ents) { if (e.dead || !e.v || !e.v.s16 || !BREW[e.v.s16.k] || !(have(BREW[e.v.s16.k][0]) > 0) || e.v.brew16 === dayCount) continue; const d = hypot(e.x - P.x, e.z - P.z); if (d < bd) { bd = d; best = e; } }
      if (best) a.push({ n: 'Give ' + best.v.name + ' ' + BREW[best.v.s16.k][1], ic: '', fn: () => U.brew(best) });
      if (have('likitemi16') > 0) { const m = nearestGrave63(); if (m && !(m.g.stay16 >= 5)) a.push({ n: 'Lay the flower that stays for ' + m.g.n, ic: '', fn: () => lay(m) }); } } catch (e) { bad('acts', e); } return a; }, { id: 'plantuses16/acts', owner: 'claudeA', order: 99476 });
  { const was = scatterDraw82; scatterDraw82 = function () { const r = was.apply(this, arguments), R = HH.rooted16 && HH.rooted16.state; if (R) R.hold = (R.hold || 0) + 1; try { U.drawn = 0; if (running && !IN.on && CEM63.markers) for (const m of CEM63.markers) { const n = m.g && m.g.stay16; if (!n) continue; const dx = m.x - camEx, dz = m.z - camEz; if (dx * dx + dz * dz > 900) continue; const w = m.yaw16 || 0, c = cos(w), s = sin(w), y0 = m.sy16 ?? m.y ?? null; /* where the mound itself stands (himal), not the height of its block: on a slope the flowers lay inside it */
            for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * .17, top = m.kind16 === 'mound' ? .45 : m.kind16 === 'heap' ? .20 : 0, v = (top ? .04 : .30) + .05 * (i % 2), x = m.x + c * u + s * v, z = m.z - s * u + c * v; let y = top ? y0 : null; if (y == null) try { y = terrainPoint111(x, z); } catch (_) {} if (y == null) y = y0; if (y == null) continue; y += top; /* on the stones of the mound, or on the ground before a headstone */ ibAdd('stay16', x, y, z, w + i * 1.3, .9, .9, .9, 1, 1, 1, 1, 0, sunFrac(Math.floor(x), Math.floor(y + .5), Math.floor(z)), 0); U.drawn++; } } } catch (e) { bad('grave', e); } finally { if (R) R.hold--; } return r; }; }
  /* a small bunch lying down, tied with a rush: stems, and heads of paper cups in lilac going pale */
  ib82Def('stay16', s => { const V = [.36, .34, .20], L = [[.66, .50, .68], [.78, .68, .78], [.56, .40, .60]]; let r = 7; const R = () => (r = (r * 16807) % 2147483647) / 2147483647, tube = (pts, col) => tube82(s, pts.map(q => ({ p: q.slice(0, 3), r: q[3] })), { seg: 4, col: () => col });
    for (let i = 0; i < 9; i++) { const a = (i - 4) * .11 + (R() - .5) * .08, l = .15 + .06 * R(), y = .012 + .018 * R(), x = sin(a) * l, z = cos(a) * l; tube([[0, .012, -.06, .0022], [x * .5, y + .006, z * .5, .0018], [x, y + .02, z, .0012]], V);
      for (let k = 0; k < 4; k++) { const c = L[floor(R() * 3)]; lump82(s, { x: x + (R() - .5) * .035, y: y + .022 + R() * .014, z: z + (R() - .5) * .045, rx: .011, ry: .008, rz: .012, seg: 5, ring: 4, rough: .3, seed: i * 7 + k, col: () => c }); } }
    tube([[-.014, .014, -.005, .003], [0, .026, -.005, .003], [.014, .014, -.005, .003]], [.55, .50, .30]); });

  /* ---------- 6. she bends for the low ones and reaches for the high ones ---------- */
  HH.on('poseBones:pose', (A, D, dn) => { const p = U.pick; if (!p || !dn || !A.legs || dn.uid !== playerDNA().uid) return; const t = p.t / p.dur, k = sin(PI * min(1, max(0, t))), e = k * k * (3 - 2 * k), mix = (a, b) => a + (b - a) * e;
    if (p.high) { if (typeof A.ra === 'number') A.ra = mix(A.ra, 2.15); if (typeof A.rf === 'number') A.rf = mix(A.rf, .55 + .35 * sin(t * 22)); if (A.H1) A.H1[0] = mix(A.H1[0] || 0, .28); if (A.T1) A.T1[0] = mix(A.T1[0] || 0, .06); }
    else { A.P0[0] = mix(A.P0[0] || 0, D.legLen * .62); A.legs = A.legs.map((v, i) => mix(v, [.35, -2.1, 1.35, -1.5][i])); A.T1[0] = mix(A.T1[0] || 0, -.50); if (A.H1) A.H1[0] = mix(A.H1[0] || 0, -.25); if (typeof A.ra === 'number') A.ra = mix(A.ra, .95 + .12 * sin(t * 24)); } }, { id: 'poseBones:pose@plantuses16', owner: 'claudeA', order: 1331 });

  /* ---------- 7. kept in the save; an old save starts on the day it is loaded ---------- */
  HH.on('extSave:filter', d => { if (U.green != null) d.plantuses16 = { green: +U.green.toFixed(2) }; return d; }, { id: 'plantuses16/save', owner: 'claudeA', order: 99475 });
  HH.on('extLoad:filter', (r, d) => { const q = d && d.plantuses16; U.green = q && q.green != null ? q.green : null; U.stage = 0; U.pick = null; hadHunger = null; return r; }, { id: 'plantuses16/load', owner: 'claudeA', order: 99475 });
  HH.on('startGame:before', () => { U.green = null; U.stage = 0; U.pick = null; hadHunger = null; }, { id: 'plantuses16/reset', owner: 'claudeA', order: 1194 });
  return U;
})();
/* ===================== [PLANT USES 16] END ===================== */
