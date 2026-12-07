/* ===================== [ISLAND LIFE v1.11] BEGIN (owner lead) · real sizes, families, fights, who eats whom, and what the arrivals did to the island =====================
   Jessie (7 Dec 2026): research the effect the arrivals had on the islands and their animals and reflect it in the game; real-life
   sizes with animals of varying sizes, ages and colours; animals fighting, eating one another, families.
   Research and sources: docs/animals/WILD-ARRIVALS-RESEARCH.md ("What the arrivals did to the islands").

   What is true, and what this builds on it:
   - Cats are the main threat to the Canaries' giant lizards. The La Gomera giant lizard was thought extinct until six were found
     in 1999 on two cliffs; the Tenerife speckled lizard was found alive in 1996 on the Teno cliffs. Both survived only where cats
     could not easily reach, and cat control let the La Gomera lizards increase. Here: as ship cats spread, the ember lizards thin
     and then are found only on steep cliffs; if the cats are kept down they come back down.
   - Near cat colonies on Tenerife the black lizards are fewer and smaller: the cats take the big ones (Biology Letters, 2026).
     Here: the more cats, the smaller the ember lizards that are left.
   - Rabbits and introduced rodents are most of a Canary feral cat's diet (over 77% of the biomass). They feed a larger cat
     population than the native prey alone could, and those cats keep eating lizards and birds (hyperpredation). When rabbits
     crash, cats switch to more lizards and birds (seen at Montaña de Guaza after rabbit disease). Here: rabbits raise how many
     cats the island carries; culling rabbits alone makes the cats hunt the natives harder for a while.
   - Black rats are the main nest predator of the laurel pigeons (five of seven nests watched on Tenerife were lost, mostly to
     rats), and take petrel and shearwater eggs and chicks. Here: ship rats cut the ground doves, the auks and the shearwaters.
   - The lava mouse of the eastern islands survived people and the house mouse for centuries, then vanished when black rats
     came with the Europeans; rats with their diseases are the likeliest cause. (The giant rats of Tenerife and Gran Canaria died
     out earlier, after the first people came, probably with their dogs.) Here: the barrow rat follows the lava mouse's path and
     can die out once ship rats are everywhere. That is final.
   - Rabbits prefer endemic plants and their seedlings: up to two-thirds of Tenerife's endemics are hurt by browsing, and
     fenced plots in all four Canary national parks show it. Here: rabbits wear down the island's plants, which in turn caps
     the rabbits and the doves.
   - Real sizes (1 world unit is 1 metre): feral cats 40 to 50 cm head and body, toms bigger with broad heads; black rats 16 to 22
     cm with a longer tail; Tenerife's wild rabbits are small, 0.8 to 1.1 kg, about 32 to 36 cm; Gallotia giant lizards up to
     about a metre long with the tail. Young are smaller with bigger heads and eyes and shorter ears and tails.
   - Behaviour: tomcats fight over ground: a side-on stand-off with the back up, fur on end and the tail bottle-brushed, a yowling
     match, then a rolling fight, and one runs. Rats box upright and wrestle. Rabbit bucks chase, box and leap. Queens keep their
     kittens close, bring them to a kill and stand up to danger; kittens play-hunt. Rats scavenge whatever has been left dead. */
const LIFE111 = { err: null, scanT: 1, fightT: 6, ecoT: 0, told: {} };
const lerp111 = (a, b, t) => a + (b - a) * t;
function mode0111(A, down) { return down ? 'down' : A.mode; }
function pickW111(w) { let s = 0; for (const x of w) s += x; let r = Math.random() * s; for (let i = 0; i < w.length; i++) { r -= w[i]; if (r <= 0) return i; } return w.length - 1; }

/* ---------- 1. sizes, ages and coats ---------- */
/* [adult min, adult max, young min, young max] as a multiple of the model, which is built at a typical adult's real size */
const SIZE111 = { cat111: [.84, 1.02, .46, .64], shiprat111: [.85, 1.15, .55, .72], rat72: [.88, 1.12, .58, .75], rabbit: [.74, .86, .42, .58], lizard72: [.42, .6, .2, .3] };
function size111(e) { const s = e.sz111 || 1; return e.carcass72 ? s * (1 - .55 * Math.min(1, e.eaten111 || 0)) : s; }
function setLife111(e, young, mom) {
  const S = SIZE111[e.type]; if (!S || e.sz111) return;
  e.young111 = !!young; let s = young ? lerp111(S[2], S[3], Math.random()) : lerp111(S[0], S[1], Math.random());
  if (e.type === 'cat111') {
    if (mom && Math.random() < .55) e.coat111 = mom.coat111; else e.coat111 = pickW111(CATCOATW111);
    const C = CATCOAT111[e.coat111]; e.male111 = C.female ? false : (e.coat111 === 2 || e.coat111 === 8) ? Math.random() < .8 : Math.random() < .5;
    if (mom) e.male111 = C.female ? false : Math.random() < .5;
    if (!young) s *= e.male111 ? 1.06 : .94;
  } else if (e.type === 'shiprat111') { e.coat111 = mom ? mom.coat111 : pickW111([45, 40, 15]); e.male111 = Math.random() < .5; }
  else if (e.type === 'rabbit') { e.coat111 = mom && Math.random() < .7 ? mom.coat111 : pickW111(RABVAR111.map(v => v.w)); e.male111 = Math.random() < .5; }
  else if (e.type === 'rat72') e.male111 = Math.random() < .5;
  else if (e.type === 'lizard72') s *= 1 - .28 * ecoGet111('cat'); /* the cats take the big ones */
  e.sz111 = s; if (mom) e.mom111 = mom;
}
function family111(list) {
  if (!list || list.length < 2) { if (list && list[0]) setLife111(list[0]); return; }
  const mom = list[0]; if (mom.sz111) { mom.sz111 = 0; } setLife111(mom, false);
  if (mom.type === 'cat111') { mom.male111 = false; mom.sz111 = Math.min(mom.sz111, 1); }
  const withYoung = mom.type === 'cat111' || Math.random() < .55;
  for (let i = 1; i < list.length; i++) { const k = list[i]; k.sz111 = 0; setLife111(k, withYoung, withYoung ? mom : null); }
  if (withYoung) mom.brood111 = list.slice(1);
}
{ const old = spawnMob; spawnMob = function () { const e = old.apply(this, arguments); try { if (e && SIZE111[e.type] && !e.sz111) setLife111(e, Math.random() < (e.type === 'lizard72' ? .2 : .12)); } catch (err) { LIFE111.err = String(err && err.message || err); } return e; }; }
/* the island's own animals are drawn by older code: scale them to their size too, and let a carcass shrink as it is eaten */
{ const old = drawLizard72; drawLizard72 = function (B, M, coat, dk, e) { const s = size111(e); if (s !== 1) arguments[0] = mM(B, mS(s, s, s)); return old.apply(this, arguments); }; }
{ const old = drawBird72; drawBird72 = function (B, M, coat, dk, e) { const s = e && e.carcass72 ? size111(e) : 1; if (s !== 1) arguments[0] = mM(B, mS(s, s, s)); return old.apply(this, arguments); }; }

/* ---------- 2. the island's balance ---------- */
/* each is 0..1 against the island before the ships; arrivals 0 is none, 1 is as many as the island will hold */
const ECO111_BASE = [
  { lizard: 1, dove: 1, auk: 1, shear: 1, barrow: 1, flora: 1, cat: 0, srat: 0, rabbit: 0 },
  { lizard: .72, dove: .75, auk: .8, shear: .85, barrow: .55, flora: .88, cat: .3, srat: .45, rabbit: .4 },
  { lizard: .3, dove: .35, auk: .38, shear: .55, barrow: .12, flora: .62, cat: .62, srat: .8, rabbit: .8 }];
const ECO111_OF = { lizard72: 'lizard', dove72: 'dove', auk72: 'auk', shearwater72: 'shear', rat72: 'barrow', cat111: 'cat', shiprat111: 'srat', rabbit: 'rabbit' };
const ECO111_TAKER = { lizard72: 'cat111', dove72: 'rabbit', auk72: 'shiprat111', rat72: 'shiprat111', shearwater72: null };
function eco111() {
  const S2 = arrivals111(), era = era111();
  if (!S2.eco || S2.eco.era !== era) S2.eco = Object.assign({ era, day: typeof dayCount === 'number' ? dayCount : 0, culls: {}, gone: {}, told: {}, sw: 1 }, ECO111_BASE[era] || ECO111_BASE[0]);
  return S2.eco;
}
function ecoGet111(k) { try { return eco111()[k] ?? 0; } catch (_) { return 0; } }
function ecoIdx111(type) { const k = ECO111_OF[type]; return k ? ecoGet111(k) : 1; }
function steep111(x, z) { const y = surfaceY(x, z); let m = 0; for (const [dx, dz] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) m = Math.max(m, Math.abs(surfaceY(x + dx, z + dz) - y)); return m > 1.4; }
/* a natural spawn of a native: it comes as often as its numbers say; when it is rare, only in its last refuges; otherwise the
   arrival that took its place may come instead */
function ecoSwap111(type, x, z) {
  const k = ECO111_OF[type]; if (!k || ARR111.types.includes(type)) return type;
  const E = eco111(), v = E[k], to = ECO111_TAKER[type];
  if (E.gone[k]) return to && Math.random() < ecoIdx111(to) ? to : null;
  let keep = Math.random() < Math.pow(v, .8);
  if (keep && (k === 'lizard' || k === 'auk' || k === 'shear') && v < .35 && !steep111(x, z)) keep = false; /* only the cliffs are safe */
  if (keep) return type;
  return to && E.era > 0 && Math.random() < ecoIdx111(to) ? to : null;
}
function tellEco111(key, text) { const E = eco111(); if (E.told[key]) return; E.told[key] = typeof dayCount === 'number' ? dayCount : 1; try { toast('eco111' + key, text, 8000); } catch (_) { } }
/* one day on the island. Rates are per day and tuned so a colony lifetime shows the real direction of change. */
function ecoDay111(E) {
  const c = v => Math.max(0, Math.min(1, v));
  /* cats: their numbers follow what there is to eat, and rabbits and rats are most of it */
  const Kc = .1 + .5 * E.rabbit + .25 * E.srat + .1 * E.lizard + .05 * E.dove;
  /* prey switching: with few rabbits each cat takes more of the natives */
  E.sw = 1 + 1.3 * (1 - E.rabbit / (E.rabbit + .2)) * (E.cat > .02 ? 1 : 0);
  const catP = .022 * E.cat * E.sw, ratP = .02 * E.srat;
  const dl = .012 * E.lizard * (1 - E.lizard) + (E.cat < .05 ? .004 * (1 - E.lizard) : 0) - catP * E.lizard / (E.lizard + .12) - .002 * E.rabbit * E.lizard;
  const dd = .01 * E.dove * (E.flora - E.dove) - (ratP * .8 + catP * .5) * E.dove / (E.dove + .1);
  const da = .006 * E.auk * (1 - E.auk) - (ratP * .6 + catP * .3) * E.auk / (E.auk + .1);
  const ds = .006 * E.shear * (1 - E.shear) - (ratP * .4 + catP * .3) * E.shear / (E.shear + .1);
  const db = .015 * E.barrow * (1 - E.barrow - .9 * E.srat) - catP * .5 * E.barrow / (E.barrow + .1);
  const Kr = .3 + .4 * E.flora + .3 * (town && town.hall ? 1 : 0), Kb = .2 + .8 * E.flora;
  const dc = E.cat > 0 ? .03 * E.cat * (1 - E.cat / Math.max(.05, Kc)) : 0;
  const dr = E.srat > 0 ? .08 * E.srat * (1 - E.srat / Kr) - .01 * E.cat * E.srat : 0;
  const db2 = E.rabbit > 0 ? .06 * E.rabbit * (1 - E.rabbit / Kb) - .012 * E.cat * E.rabbit : 0;
  const df = .004 * (1 - E.flora) - .007 * E.rabbit * E.flora;
  E.lizard = Math.max(.03, c(E.lizard + dl)); /* never below the cliff refuges: they hung on there */
  E.dove = c(E.dove + dd); E.auk = c(E.auk + da); E.shear = c(E.shear + ds); E.barrow = c(E.barrow + db);
  E.cat = c(E.cat + dc); E.srat = c(E.srat + dr); E.rabbit = c(E.rabbit + db2); E.flora = c(E.flora + df);
  for (const k of ['dove', 'auk', 'barrow', 'shear']) if (E[k] < .015 && !E.gone[k]) { E[k] = 0; E.gone[k] = typeof dayCount === 'number' ? dayCount : 1; }
}
function ecoNotes111(E) {
  if (E.era === 0) return;
  if (E.gone.barrow) tellEco111('barrowGone', 'No one has seen a barrow rat for many days. The ship rats took their runs and brought sicknesses the old rats had never met. The island\'s own rat is gone, and it will not come back.');
  else if (E.barrow < .2) tellEco111('barrowLow', 'Barrow rats are hard to find now. Where the ship rats are, the old rats are not.');
  if (E.gone.auk) tellEco111('aukGone', 'The bobo auks have not come back to the shore. They sat on their eggs on open ground, and the rats and cats took them.');
  if (E.lizard < .35) tellEco111('lizardCliffs', 'The ember lizards are only on the high cliffs now, where the cats cannot follow. The big old ones are gone first.');
  if (E.told.lizardCliffs && E.lizard > .6) tellEco111('lizardBack', 'Ember lizards are coming back down from the cliffs. With fewer cats about, they are out on the open rocks again.');
  if (E.cat > .45 && E.rabbit > .55) tellEco111('hyper', 'The rabbits are feeding the cats. Where rabbits are many, cats are many, and the lizards and birds pay for it.');
  if (E.cat > .3 && E.rabbit < .25 && E.sw > 1.6) tellEco111('switch', 'With the rabbits gone thin, the cats are hunting harder for lizards and birds.');
  if (E.flora < .6) tellEco111('flora', 'The rabbits have eaten the island\'s own herbs and young shrubs to the root. On the bare slopes the soil has started to wash away in the rain.');
  if (E.dove < .25 && !E.gone.dove) tellEco111('dove', 'Few ground doves are left. Ship rats find their nests on the ground and take the eggs.');
}
function ecoTick111(dt) {
  const E = eco111(); if (typeof dayCount !== 'number') return;
  if (dayCount > E.day) { const n = Math.min(30, dayCount - E.day); for (let i = 0; i < n; i++) ecoDay111(E); E.day = dayCount; ecoNotes111(E); }
}
/* the player's hand in it: every arrival taken out lowers its numbers (cats breed slowly, rats fast), every native taken too */
const CULL111 = { cat111: .035, shiprat111: .006, rabbit: .005, lizard72: .01, dove72: .01, auk72: .015, rat72: .01, shearwater72: .01 };
function cull111(e) { const k = ECO111_OF[e.type], E = eco111(); if (!k || !CULL111[e.type]) return; E[k] = Math.max(0, (E[k] || 0) - CULL111[e.type]); E.culls[e.type] = (E.culls[e.type] || 0) + 1;
  if (ARR111.types.includes(e.type) || e.type === 'rabbit') { const tot = (E.culls.cat111 || 0) + (E.culls.shiprat111 || 0); if (tot === 5) tellEco111('cull5', 'Every ship cat and rat taken gives the island\'s own animals a little more room. Rats breed fast; it takes many to make a difference. Cats breed slowly.'); } }
{ const old = makeCarcass72; makeCarcass72 = function (e, H) { const r = old.apply(this, arguments); try { if (H && e && !e.cull111) { e.cull111 = true; cull111(e); } } catch (_) { } return r; }; }

/* ---------- 3. families: young keep near their mother ---------- */
function momOf111(e) { const m = e.mom111; if (!m || m.dead || m.carcass72 || m.hidden) { if (m) e.mom111 = null; return null; } return dist111(e, m.x, m.z) < 30 ? m : null; }
function siblings111(e) { const m = e.mom111; return m && m.brood111 ? m.brood111.filter(k => k !== e && !k.dead && !k.carcass72) : []; }

/* ---------- 4. fights ---------- */
/* a fight: a stand-off, then the clash, then one runs. a.act111 and b.act111 point at each other. */
function startFight111(a, b, kind) {
  if (a.act111 || b.act111) return false; const T = (kind === 'cat' ? 2.5 : 1.2) + Math.random() * 2;
  a.act111 = { kind, foe: b, phase: 'threat', t: T, T: 0, n: 0 }; b.act111 = { kind, foe: a, phase: 'threat', t: T, T: 0, n: 0, second: true };
  LIFE111.fightT = 25 + Math.random() * 25; ARR111.fights = (ARR111.fights || 0) + 1;
  if (dist111(a, P.x, P.z) < 25) {
    if (kind === 'cat') tellOnce111('fightcat', 'Two ship cats are squaring up: backs up, fur on end, tails bristling, side-on to look bigger. Toms fight over ground.');
    if (kind === 'rat') tellOnce111('fightrat', a.type !== b.type ? 'A ship rat and a barrow rat are boxing. The ship rats push the old island rats out of their runs.' : 'Two ship rats are up on their hind feet, boxing.');
    if (kind === 'rabbit') tellOnce111('fightrabbit', 'Two rabbit bucks are fighting: chasing, leaping and boxing, fur flying.');
    if (kind === 'catrat') tellOnce111('fightcatrat', 'The barrow rat turned on the cat. A big rat fights back.');
  }
  return true;
}
function endFight111(e, lost) { const D = e.act111; e.act111 = null; const A = a111(e); A.headYaw = null; if (!D) return;
  if (lost) { A.runFrom = D.foe; A.mode = 'flee'; A.t = 3 + Math.random() * 2; if (e.type === 'rabbit') { e.act111 = { kind: 'rout', foe: D.foe, phase: 'rout', t: 2.5, T: 0 }; A.mode = 'rout'; } e.hurt = Math.max(e.hurt || 0, .2); e.hp = Math.max(1, (e.hp || 2) - 1); }
  else { A.mode = 'walk'; A.cool = 12; } }
function fur111(e, o) { const c = (e.type === 'cat111' ? CATCOAT111[e.coat111 || 0].base : e.type === 'rabbit' ? RABCOAT111.back : FCOAT72[e.type]?.[0]) || [.5, .45, .4]; try { burstCol((e.x + o.x) / 2, e.y + .15 * (e.sz111 || 1), (e.z + o.z) / 2, c, 3, 1.4); } catch (_) { } }
/* move by hand (used for rabbits, whose own movement is older code) */
function moveTo111(e, tx, tz, sp, dt, away) {
  let dx = tx - e.x, dz = tz - e.z; const l = Math.hypot(dx, dz) || 1; if (away) { dx = -dx; dz = -dz; }
  if (!away && l < .05) { e.vx = e.vz = 0; return l; }
  const st = Math.min(away ? sp * dt : l, sp * dt), nx = e.x + dx / l * st, nz = e.z + dz / l * st, ny = surfaceY(nx, nz);
  if (!(ny > SEA) || Math.abs(ny - e.y) > .8) { e.vx = e.vz = 0; return l; }
  e.x = nx; e.z = nz; e.y = ny; e.vx = dx / l * sp; e.vz = dz / l * sp; faceTo(e, dx, dz, 9, dt); return l;
}
/* one step of a fight for one side. Returns true while it holds the animal. */
function fightStep111(e, dt) {
  const D = e.act111; if (!D) return false; const A = a111(e), f = D.foe, d = dist111(e, P.x, P.z), manual = e.type === 'rabbit';
  if (D.kind === 'rout') { D.t -= dt; e.state = 'flee'; A.mode = 'rout'; if (f && !f.dead) moveTo111(e, f.x, f.z, 4.2, dt, true); if (D.t <= 0) { e.act111 = null; A.mode = 'walk'; e.state = 'wander'; } return true; }
  if (D.kind === 'hold') return true;
  if (!f || f.dead || f.carcass72 || !f.act111 || f.act111.foe !== e || D.T > 16 || e.hurt > .5 || d < 2.2) {
    endFight111(e, false); if (f && f.act111 && f.act111.foe === e) endFight111(f, false); return false; }
  D.T += dt; const fd = dist111(e, f.x, f.z), dx = f.x - e.x, dz = f.z - e.z, s = (e.sz111 || 1);
  const want = D.kind === 'cat' ? (D.phase === 'threat' ? .75 : .3) * s : D.kind === 'rabbit' ? (D.phase === 'threat' ? .5 : .28) * s : D.kind === 'catrat' ? .28 : .2 * s;
  const sp = e.type === 'cat111' ? .6 : e.type === 'rabbit' ? 1.2 : .7;
  if (manual) { if (fd > want * 1.15) moveTo111(e, f.x, f.z, sp, dt); else if (fd < want * .7) moveTo111(e, f.x, f.z, sp * .5, dt, true); else { e.vx = e.vz = 0; faceTo(e, dx, dz, 8, dt); } }
  else { e.dirx = e.dirz = e.wantSp = 0; if (fd > want * 1.15) steer(e, f.x, f.z, sp, dt); else if (fd < want * .7) steer(e, e.x - dx, e.z - dz, sp * .5, dt); }
  if (D.kind === 'cat' && D.phase === 'threat') { /* side-on, head turned to the foe, a slow sidle */
    const side = Math.atan2(-dx, -dz) + (D.second ? -1 : 1) * Math.PI / 2; let dy = side - e.yaw; while (dy > Math.PI) dy -= 6.2832; while (dy < -Math.PI) dy += 6.2832; e.yaw += dy * Math.min(1, 3 * dt);
    let hy = Math.atan2(-dx, -dz) - e.yaw; while (hy > Math.PI) hy -= 6.2832; while (hy < -Math.PI) hy += 6.2832; A.headYaw = Math.max(-1.3, Math.min(1.3, hy)); A.mode = 'arch';
  } else { faceTo(e, dx, dz, 8, dt); A.headYaw = 0; }
  if (D.phase === 'threat') {
    if (D.kind === 'rat' || D.kind === 'catrat') A.mode = e.type === 'cat111' ? 'arch' : 'box'; else if (D.kind === 'rabbit') A.mode = Math.sin(D.T * 3 + (D.second ? 2 : 0)) > .3 ? 'leap' : 'box';
    D.n -= dt; if (D.n <= 0 && !D.second) { D.n = 1.6 + Math.random(); if (e.type === 'cat111') voice111(e, 'cat-growl', { range: 22, vol: .5, rate: .85 + Math.random() * .2, cap: '[ cats yowling at each other ]' }); else if (e.type !== 'rabbit') voice111(e, 'rodent-squeak', { range: 12, vol: .35, rate: .9 }); }
    D.t -= dt; if (D.t <= 0 && !D.second) { D.phase = f.act111.phase = 'clash'; D.t = f.act111.t = 1.5 + Math.random() * 2; }
    return true;
  }
  /* the clash */
  A.mode = D.kind === 'rabbit' ? (Math.sin(D.T * 7) > 0 ? 'box' : 'leap') : 'fight';
  D.n -= dt; if (D.n <= 0) { D.n = .25 + Math.random() * .3; if (fd < .6) fur111(e, f); if (!D.second && e.type === 'cat111' && Math.random() < .4) voice111(e, 'cat-growl', { range: 22, vol: .6, rate: 1.15, cap: '[ cats fighting ]' }); if (!D.second && e.type !== 'cat111' && e.type !== 'rabbit') voice111(e, 'rodent-squeak', { range: 12, vol: .45, rate: 1.2 }); }
  D.t -= dt; if (D.t <= 0 && !D.second) {
    const ps = (e.sz111 || 1) * (e.type === 'cat111' ? 3 : 1) * (.7 + Math.random() * .6), pf = (f.sz111 || 1) * (f.type === 'cat111' ? 3 : f.type === 'rat72' ? 1.5 : 1) * (.7 + Math.random() * .6);
    const win = ps >= pf ? e : f, lose = win === e ? f : e;
    if (D.kind === 'catrat' && win.type === 'cat111') { endFight111(win, false); lose.act111 = null; lose.hp = 0; makeCarcass72(lose, null); if (lose.carcass72) lose.carcass72.q = 1; lose.eatenBy72 = win; const W = a111(win); W.meal = lose; W.mode = 'eat'; W.t = 10 + Math.random() * 6; const K = arrivals111().kills; K[lose.type] = (K[lose.type] || 0) + 1; return true; }
    endFight111(win, false); endFight111(lose, true);
  }
  return true;
}
/* look for fights to start, near the player where they can be seen */
function fightScan111() {
  if (LIFE111.fightT > 0) return;
  const near = ents.filter(e => !e.dead && !e.carcass72 && !e.hidden && !e.act111 && !e.hold111 && dist111(e, P.x, P.z) < 40 && (e.type === 'cat111' || e.type === 'shiprat111' || e.type === 'rat72' || e.type === 'rabbit'));
  const calm = e => { const A = a111(e); return !e.young111 && A.mode !== 'flee' && A.mode !== 'eat' && A.mode !== 'pounce' && e.state !== 'flee' && (A.cool || 0) <= 0 && dist111(e, P.x, P.z) > 5; };
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) {
    const a = near[i], b = near[j], d = dist111(a, b.x, b.z); if (d > 6 || !calm(a) || !calm(b)) continue;
    if (a.type === 'cat111' && b.type === 'cat111') { if ((a.male111 && b.male111) || ((a.brood111 || b.brood111) && (a.male111 || b.male111))) { if (startFight111(a, b, 'cat')) return; } }
    else if ((a.type === 'shiprat111' || a.type === 'rat72') && (b.type === 'shiprat111' || b.type === 'rat72') && d < 3) { if ((a.type !== b.type && Math.random() < .6) || (a.male111 && b.male111 && Math.random() < .3)) if (startFight111(a, b, 'rat')) return; }
    else if (a.type === 'rabbit' && b.type === 'rabbit' && a.male111 && b.male111 && d < 4 && Math.random() < .35) { if (startFight111(a, b, 'rabbit')) return; }
  }
}

/* ---------- 5. behaviour on top of the brains in wild arrivals ---------- */
{ const old = brain72; brain72 = function (e, dt) {
  try {
    if (e && e.act111 && fightStep111(e, dt)) return;
    if (e && e.type === 'cat111') { if (kittenStep111(e, dt) || queenStep111(e, dt)) return; }
    if (e && (e.type === 'shiprat111' || e.type === 'rat72')) { if (youngRatStep111(e, dt) || scavenge111(e, dt)) return; }
  } catch (err) { LIFE111.err = String(err && err.message || err); }
  const r = old.apply(this, arguments);
  try { if (e && e.type === 'cat111') catExtra111(e, dt); } catch (err) { LIFE111.err = String(err && err.message || err); }
  return r; }; }
/* a kitten: stays near its mother, plays at hunting with its litter-mates, comes to her kill, runs when she runs */
function kittenStep111(e, dt) {
  if (!e.young111) return false; const m = momOf111(e); if (!m) return false;
  const A = a111(e), M = a111(m), d = dist111(e, P.x, P.z), dm = dist111(e, m.x, m.z); e.dirx = e.dirz = e.wantSp = 0;
  if (M.mode === 'flee' || d < 3.5 || e.hurt > 0) { A.mode = 'flee'; if (M.mode === 'flee') steer(e, m.x, m.z, 4, dt); else wildFlee110(e, P.x, P.z, 3.6, dt); return true; }
  if (M.mode === 'eat' && M.meal && !M.meal.dead) { const q = M.meal, dq = dist111(e, q.x, q.z); if (dq > .35) { A.mode = 'walk'; steer(e, q.x, q.z, 1.6, dt); } else { A.mode = 'eat'; faceTo(e, q.x - e.x, q.z - e.z, 6, dt); q.eaten111 = Math.min(1, (q.eaten111 || 0) + dt * .01); } return true; }
  if (dm > 2.2) { A.mode = 'walk'; steer(e, m.x, m.z, dm > 6 ? 2.6 : 1.1, dt); return true; }
  A.t = (A.t || 0) - dt; if (A.t <= 0) { A.t = 1.2 + Math.random() * 2.5; A.play = Math.random() < .6 ? (siblings111(e)[Math.floor(Math.random() * 3)] || m) : null; }
  if (A.play && !A.play.dead) { const p = A.play, dp = dist111(e, p.x, p.z); A.mode = 'play'; if (dp > .3) steer(e, p.x, p.z, dp > 1 ? 1.4 : .5, dt); else faceTo(e, p.x - e.x, p.z - e.z, 6, dt); }
  else { A.mode = 'walk'; wildWander110(e, .4, dt); if (dm > 1.6) steer(e, m.x, m.z, .6, dt); }
  return true;
}
/* a queen with kittens: stays close, hunts near them, and stands her ground before she runs */
function queenStep111(e, dt) {
  const kits = (e.brood111 || []).filter(k => !k.dead && !k.carcass72 && k.mom111 === e && dist111(e, k.x, k.z) < 8); if (!kits.length) return false;
  const A = a111(e), d = dist111(e, P.x, P.z);
  if (d < 5.5 && d > 2.4 && !e.hurt && A.mode !== 'eat' && A.mode !== 'pounce') {
    e.dirx = e.dirz = e.wantSp = 0; A.mode = 'arch'; const dx = P.x - e.x, dz = P.z - e.z, side = Math.atan2(-dx, -dz) + Math.PI / 2; let dy = side - e.yaw; while (dy > Math.PI) dy -= 6.2832; while (dy < -Math.PI) dy += 6.2832; e.yaw += dy * Math.min(1, 4 * dt);
    let hy = Math.atan2(-dx, -dz) - e.yaw; while (hy > Math.PI) hy -= 6.2832; while (hy < -Math.PI) hy += 6.2832; A.headYaw = Math.max(-1.3, Math.min(1.3, hy));
    A.n = (A.n || 0) - dt; if (A.n <= 0) { A.n = 2.2; voice111(e, 'cat-growl', { range: 14, vol: .55, cap: '[ a mother cat hisses and growls ]' }); tellOnce111('queen', 'A ship cat with kittens. She stands her ground and growls rather than leave them.'); }
    return true;
  }
  if (A.mode === 'arch') { A.mode = 'walk'; A.headYaw = null; }
  if (A.mode === 'walk' && !A.prey) { const k = kits[0]; if (dist111(e, k.x, k.z) > 4) { e.dirx = e.dirz = e.wantSp = 0; steer(e, k.x, k.z, .9, dt); return true; } }
  return false;
}
/* after the cat's own brain: a kill's fur or feathers fly, and the meal is eaten down */
function catExtra111(e, dt) {
  const A = a111(e);
  if (A.mode === 'eat' && A.meal && !A.meal.dead) { const q = A.meal; if (!q.burst111) { q.burst111 = 1; try { burstCol(q.x, q.y + .1, q.z, (FCOAT72[q.type] || [[.5, .45, .4]])[0], 9, 2.2); } catch (_) { } } q.eaten111 = Math.min(1, (q.eaten111 || 0) + dt / 14); }
}
/* young rats keep with their mother; any rat comes to a carcass left lying and eats it down to nothing */
function youngRatStep111(e, dt) {
  if (!e.young111) return false; const m = momOf111(e); if (!m) return false; const A = a111(e), M = a111(m), d = dist111(e, P.x, P.z), dm = dist111(e, m.x, m.z);
  if (M.mode === 'flee' || d < 4) return false;
  e.dirx = e.dirz = e.wantSp = 0;
  if (dm > 1.2) { A.mode = 'walk'; steer(e, m.x, m.z, dm > 4 ? 3 : 1.2, dt); return true; }
  A.mode = M.mode === 'sit' ? 'sit' : 'sniff'; return true;
}
function scavenge111(e, dt) {
  const A = a111(e), d = dist111(e, P.x, P.z); if (A.mode === 'flee' || d < 5) { A.carc = null; return false; }
  A.cl = (A.cl || 0) - dt;
  if (!A.carc && A.cl <= 0) { A.cl = 2.5; let best = null, bd = 14; for (const o of ents) { if (!o.carcass72 || o.dead || o.drag72 || o.carried63 || o.type === e.type) continue; const age = typeof now71 === 'function' ? now71() - (o.carcass72.at || 0) : 99; if (age < 30 && !o.eatenBy72) continue; const dd = dist111(e, o.x, o.z); if (dd < bd) { bd = dd; best = o; } } A.carc = best; }
  const q = A.carc; if (!q) return false; if (q.dead || !q.carcass72) { A.carc = null; return false; }
  e.dirx = e.dirz = e.wantSp = 0; const dq = dist111(e, q.x, q.z);
  if (dq > .3) { A.mode = 'walk'; steer(e, q.x, q.z, 1.6, dt); return true; }
  A.mode = 'eat'; faceTo(e, q.x - e.x, q.z - e.z, 6, dt); q.eaten111 = (q.eaten111 || 0) + dt * .012;
  A.nib = (A.nib || 0) - dt; if (A.nib <= 0) { A.nib = 4 + Math.random() * 4; voice111(e, 'rat-nibble', { range: 8, vol: .35 }); if (d < 14) tellOnce111('scav', 'Rats are at a carcass that was left lying. Nothing left out lasts long now.'); }
  if (q.eaten111 >= 1) { A.carc = null; try { removeEnt72(q); } catch (_) { } }
  return true;
}
/* rabbits: young follow the doe; fights and routs move them by hand. Leg phase for the hand-moved ones. */
{ const old = updateEnt; updateEnt = function (e, dt) {
  try {
    if (e && !e.dead && e.type === 'rabbit' && !e.hold111) {
      if (e.act111 && fightStep111(e, dt)) { const A = a111(e), sp = Math.hypot(e.vx || 0, e.vz || 0); A.sp = sp; A.ph = (A.ph || 0) + sp * dt / .35; return; }
      if (e.young111 && e.state !== 'flee') { const m = momOf111(e); if (m && dist111(e, m.x, m.z) > 2.4 && dist111(e, P.x, P.z) > 6) { const A = a111(e); moveTo111(e, m.x, m.z, 2.2, dt); A.sp = Math.hypot(e.vx, e.vz); A.ph = (A.ph || 0) + A.sp * dt / .3; return; } }
    }
  } catch (err) { LIFE111.err = String(err && err.message || err); }
  return old.apply(this, arguments); }; }
/* cats also take young rabbits */
{ const old = preyFor111; preyFor111 = function (e, r) { const q = old.apply(this, arguments); if (q || e.young111) return e.young111 ? null : q; let best = null, bd = r; for (const o of ents) { if (o.type !== 'rabbit' || o.dead || o.carcass72 || !(o.young111 || (o.sz111 || 1) < .7)) continue; const d = dist111(e, o.x, o.z); if (d < bd) { bd = d; best = o; } } return best; }; }

/* the clock: ecology once a day, fight scan every second or so */
HH.on('tick:filter', function (r, dt) {
  try { if (!running || bmOn) return r; LIFE111.fightT -= dt; LIFE111.scanT -= dt; if (LIFE111.scanT <= 0) { LIFE111.scanT = 1.1; fightScan111(); }
    LIFE111.ecoT -= dt; if (LIFE111.ecoT <= 0) { LIFE111.ecoT = 2; ecoTick111(dt); } } catch (err) { LIFE111.err = String(err && err.message || err); }
  return r; }, { id: 'tick@islandLife111', owner: 'lead', order: 15453, stage: 'tick#25', direct: null });

/* ---------- 6. what the player can know ---------- */
{ const old = bestiaryPanel72; bestiaryPanel72 = function () {
  const r = old.apply(this, arguments);
  try { const p = $('#screen .panel'); if (p && !p.querySelector('#balance111')) { const E = eco111();
    const row = (label, k, arrival) => { const v = E[k] || 0, gone = E.gone[k]; return '<div class="small" style="display:flex;gap:.5em;align-items:center"><span style="flex:0 0 9em">' + label + '</span><span style="flex:1;height:.5em;background:rgba(0,0,0,.25);border-radius:3px;overflow:hidden"><span style="display:block;height:100%;width:' + Math.round(v * 100) + '%;background:' + (arrival ? '#b0603a' : '#6f9a5a') + '"></span></span><span style="flex:0 0 6em;text-align:right">' + (gone ? 'gone' : v < .05 ? 'very rare' : v < .25 ? 'rare' : v < .6 ? 'fewer' : arrival ? 'many' : 'common') + '</span></div>'; };
    const d = document.createElement('div'); d.id = 'balance111'; d.className = 'note';
    d.innerHTML = '<b>The island\'s balance</b>' + (E.era === 0 ? '<p class="small">As it was before the ships.</p>' : '<p class="small">Against the island before the ships. Green: the island\'s own; red: what came with the ships.</p>') +
      row('Ember lizards', 'lizard') + row('Ground doves', 'dove') + row('Bobo auks', 'auk') + row('Shearwaters', 'shear') + row('Barrow rats', 'barrow') + row('Island plants', 'flora') +
      (E.era > 0 ? row('Ship cats', 'cat', 1) + row('Ship rats', 'srat', 1) + row('Rabbits', 'rabbit', 1) : '') +
      (E.era > 0 && E.cat > .3 && E.rabbit > .4 ? '<p class="small">Rabbits and rats are most of what the cats eat, so they keep more cats alive than the island\'s own animals could, and the cats keep hunting lizards and birds.</p>' : '') +
      (E.culls && Object.keys(E.culls).length ? '<p class="small">Taken by your people: ' + Object.entries(E.culls).map(([k, n]) => n + ' ' + (FAUNA72[k]?.label || MOBS[k]?.label || k).toLowerCase()).join(', ') + '.</p>' : '');
    const a = p.querySelector('#arrivals111'), act = p.querySelector('#actions70'); p.insertBefore(d, a ? a.nextSibling : act || null); } } catch (_) { }
  return r; }; }
/* test hook */
window.__life111 = { eco: () => eco111(), day: n => { const E = eco111(); for (let i = 0; i < (n || 1); i++) ecoDay111(E); ecoNotes111(E); return Object.assign({}, E); }, set: (k, v) => { eco111()[k] = v; return eco111(); },
  err: () => LIFE111.err, fights: () => ARR111.fights || 0, family: (type, n) => { const L = lookDir(), l = Math.hypot(L[0], L[2]) || 1, fx = L[0] / l, fz = L[2] / l, out = []; ARR111.raw = true; try { for (let i = 0; i < n; i++) { const x = P.x + fx * (4 + i * .4), z = P.z + fz * 4 + (i - n / 2) * .4, e = spawnMob(type, x, surfaceY(x, z) + .02, z); if (e) { e.sz111 = 0; e.test111 = true; out.push(e); } } } finally { ARR111.raw = false; } family111(out); return out.map(e => e.type + (e.young111 ? '(young ' : '(adult ') + (e.sz111 || 1).toFixed(2) + ')'); },
  fight: (a, b, kind, fwd) => { const L = lookDir(), l = Math.hypot(L[0], L[2]) || 1, fx = L[0] / l, fz = L[2] / l, x = P.x + fx * (fwd || 4), z = P.z + fz * (fwd || 4); ARR111.raw = true; try { const A2 = spawnMob(a, x - fz * .4, surfaceY(x, z) + .02, z + fx * .4), B2 = spawnMob(b, x + fz * .4, surfaceY(x, z) + .02, z - fx * .4); if (!A2 || !B2) return null; A2.test111 = B2.test111 = true; A2.male111 = B2.male111 = true; LIFE111.fightT = 0; return startFight111(A2, B2, kind); } finally { ARR111.raw = false; } },
  sizes: () => ents.filter(e => e.sz111 && !e.dead).map(e => e.type + ':' + e.sz111.toFixed(2) + (e.young111 ? 'y' : '')) };
/* ===================== [ISLAND LIFE v1.11] END ===================== */
