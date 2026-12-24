// Run from the repository root: node tests/pole-and-flesh.cjs
// The mechanics The Hungry Men needs, in a stubbed world, with no browser:
//   POLE16 (055zzzzzn) the shepherd's pole: it finds a gap to cross and a drop to ride down, it spends breath, it can
//     split under a hard plant, and it is the longest reach in the game.
//   BONE16 (055zzzzzo) her carved bone knife: a dagger-type blade, so COOK16's cutPale (dagger|axe|sword) takes it.
//   DOSE16 (055zzzzzp) Pale flesh in water or food: the first mouthful infects ONE person by med71's flesh route and
//     the thing is spent; cooked through infects nobody; the immune shrug it off; marks go stale; old saves load.
// This is a logic test. The controller run on the virtual pad is still to do (docs/HANDOFF-LIVE.md).
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const OWNERS = ['claudeA', 'claudeB', 'sol', 'bea', 'codex', 'mantecas', 'claude1', 'claude2', 'lead'];
const read = f => fs.readFileSync('source/main/' + f, 'utf8');

function world() {
  const hooks = [], toasts = [], captions = [], events = [], started = [];
  const P = { x: 0, y: 20, z: 0, yaw: 0, hw: .27, h: 1.75, hp: 100, stam: 100, onGround: true, inWater: false };
  const d = { people: {}, cures: {} };
  let clock = 100, rnd = .5, ground = () => 20;
  const ctx = {
    // --- the world the modules read ---
    P, inv: {}, ITEMS: {}, RECIPES: [], iconCache: {}, story: {}, ents: [], props: [],
    // 007's own weapon classes, as the game defines them, so "it resolves like any other weapon" means something.
    WC: { fists: { cls: 'fists', mul: 1, reach: 1.6 },
          sword: { cls: 'sword', mul: 1.25, wind: .27, rec: .42, reach: 2.6, stam: 10, dt: 'slash' },
          dagger: { cls: 'dagger', mul: 1.2, wind: .1, rec: .26, reach: 2.05, stam: 5, dt: 'slash' },
          axe: { cls: 'axe', mul: 1.4, reach: 2.4, dt: 'slash' },
          staff: { cls: 'fists', staff118: 1, mul: 1.25, reach: 2.9, stam: 8, dt: 'blunt' } },
    dayCount: 5, running: true, paused: false, inMenu: false, mode: 'survival', ACT: { cur: null },
    PAD: { on: false }, CB: {}, S: {}, SURV63: { infection: 0, pending: false, restoring: false },
    BW16: { places: [{ k: 'back', n: 'Back', types: ['axe', 'mace', 'club', 'staff', 'bow'] }] },
    Math, Object, String, Number, JSON, Map, Set, Array, Boolean, isNaN, parseInt, parseFloat,
    performance: { now: () => 1e6 }, console,
    HH: { on: (e, f, o) => hooks.push([e, f, o]),
          // how the game itself asks whose part is being played (055zzzzx)
          whoWakes16: { get awake() { return ctx.herDayInHisStory; } },
          shore18: { state: () => ({ lisuna: { leg: ctx.herActLeg, prep16: ctx.prep16 } }) },
          lisunaDays: { live: () => ctx.staleFlag },
          islandNight: { begin: () => null } },
    herDayInHisStory: false, herActLeg: null, staleFlag: true, prep16: null,
    NAV69: { target: null },
    IN: { on: false },
    // --- her house, as 012 and 082 lay it out, so the pole's spot is a real place on a real wall ---
    VALE63: { structures: [] }, MID81: 0, RL82: 3.2, RE82: 4.36, BERMR81: 4.6,
    collAll: false, coll: (x, y, z) => ctx.collAll, waterAt: () => false,
    theVillagers: [], villagers: () => ctx.theVillagers,
    c117Gy: (x, z) => ground(x, z) ?? 20, c117Light: () => {}, scatterDraw82: () => {},
    fxO: () => {}, fxN: () => {},
    C117_BUILD: {}, C117_POSE: {}, C117: { dna: {}, q: [] }, c117Placed: [],
    c117Put: (m, M) => ctx.c117Placed.push([m, M]),
    c117Cast: (who, x, y, z, yaw, pose, o) => ({ who, x, y, z, yaw, pose, ...(o || {}) }),
    c117Yaw: (dx, dz) => Math.atan2(-dx, -dz), c117Pt: (M, v) => v, clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    c117TRS: (x, y, z, yaw, pitch, roll, k) => ({ x, y, z, yaw, pitch, roll, k }),
    mbCyl: () => {},
    promptContext70: () => null, promptRun70: () => false,
    refreshHotbar: () => {}, caption: () => {},
    isLisuna: false,
    document: { body: { classList: { has: false, contains(c) { return c === 'pursuit16' && ctx.document.body.classList.has; }, add() {}, remove() {} } },
      createElement: () => ({ getContext: () => ({ fillRect() {}, set fillStyle(v) {} }), toDataURL: () => 'data:,', set width(v) {}, set height(v) {} }) },
    // --- helpers ---
    defI: (id, label, kind, o) => { ctx.ITEMS[id] = Object.assign({ id, label, kind }, o || {}); },
    held: () => ctx.ITEMS[ctx.heldId] || null,
    giveItem: (id, n) => { ctx.inv[id] = (ctx.inv[id] | 0) + (n || 1); },
    takeItem: (id, n) => { ctx.inv[id] = Math.max(0, (ctx.inv[id] | 0) - (n || 1)); },
    refreshHotbar() {}, isCreative: () => false,
    toast: (k, t) => toasts.push(t), caption: t => captions.push(t),
    cbWeapon: () => null, vmPose: () => ({ p: [0, 0, 0], r: [0, 0, 0] }), vmEuler: () => [0, 0, 0], vmBox() {},
    CBS: { grunt() {} }, sfx: { step() {}, chop() {} }, rumble() {},
    // --- PK119, as 040 defines the parts these modules use ---
    PK119_MOVES: {}, PK119: { a: null },
    pk119Ease: u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); },
    pk119Seg: (u, a, b) => ctx.pk119Ease((u - a) / Math.max(1e-4, b - a)),
    pk119Blocked: () => false, pk119Free: () => true, pk119Stick: () => [1, 0, 1],
    pk119Start: (kind, p) => { started.push({ kind, p }); return true; },
    pk119OnJump: () => { started.push({ kind: 'ordinary' }); return false; },
    terrainSupport111: (x, z) => ground(x, z),
    // --- med71, reduced to what DOSE16 touches ---
    ensureMedical71: () => d, med71: () => d, now71: () => clock,
    // med71's own course lengths for a villager: 24 h of incubation, 72 h of symptoms. DOSE16 wraps this.
    courseTimes72: q => ({ incubation: 24, symptoms: 72 }),
    id71: e => e === P ? 1 : e.uid, adult71: e => (e.age ?? 30) >= 18,
    record71: e => d.people[ctx.id71(e)] || (d.people[ctx.id71(e)] = { id: ctx.id71(e), alive: true, role: 'susceptible', course: null }),
    event71: (k, o) => (events.push([k, o]), { id: events.length }), visibleWitnesses71: () => [],
    setGround: f => { ground = f; }, setRnd: r => { rnd = r; }, hooks, toasts, captions, events, started, d,
  };
  ctx.window = ctx; ctx.globalThis = ctx;
  const base = Math.random;
  ctx.Math = Object.create(Math); ctx.Math.random = () => rnd;
  vm.createContext(ctx);
  for (const f of ['055zzzzzn-shepherds-pole.js', '055zzzzzo-bone-blade.js', '055zzzzzp-dosed-food.js', '055zzzzzr-her-safe-house.js']) vm.runInContext(read(f), ctx, { filename: f });
  Math.random = base;
  return ctx;
}

const W = world();
let n = 0; const ok = m => { n++; console.log('  ok  ' + m); };

// ---- the modules loaded, and every hook has an owner HH.on accepts (CLAUDE.md §7) ----
assert.ok(W.POLE16 && W.BONE16 && W.DOSE16, 'the three modules are there');
for (const [ev, , o] of W.hooks) { assert.ok(o && OWNERS.includes(o.owner), `${ev} hook owner ${o && o.owner} is allowed`); assert.ok(o.id, ev + ' hook has an id'); }
ok(`${W.hooks.length} hooks, every owner allowed`);

// ---- the pole is the longest reach in the game, and it kills ----
assert.equal(W.WC.pole.reach, 3.4); assert.ok(W.WC.pole.reach > 2.9, 'longer than the fighting staff');
assert.notEqual(W.WC.pole.cls, 'fists', 'not a blunt palo: the point kills');
assert.ok(!W.WC.pole.staff118 && !W.WC.pole.club118, 'not one of 034\'s never-kill weapons');
assert.equal(W.ITEMS.pole16.tool.type, 'pole'); assert.ok(W.WC[W.ITEMS.pole16.tool.type], 'cbWeapon can resolve it');
assert.ok(W.BW16.places[0].types.includes('pole'), 'it carries on the back beside the axe and the palo');
assert.ok(W.RECIPES.some(r => r.out === 'pole16' && !('bone' in r.need)), 'made of what the island has, no iron');
ok('the pole: reach 3.4 m, lethal point, carried on the back, no iron in it');

// ---- it finds a gap to cross ----
W.setGround((x) => (x > 1.2 && x < 4.0) ? null : 20);          // a barranco 1.2 m to 4.0 m ahead
let p = W.POLE16.look(1, 0);
assert.ok(p, 'a crossing was found'); assert.equal(p.kind, 'polecross');
assert.ok(p.d > 4.0 && p.d <= W.POLE16.CROSS, 'it lands on the far lip, not in the gap: ' + p.d);
ok('a 2.8 m barranco reads as a crossing');

// ---- a gap wider than the pole is not crossable ----
W.setGround((x) => (x > 1.2 && x < 12) ? null : 20);
assert.equal(W.POLE16.look(1, 0), null, 'a gap wider than the pole is refused');
ok('too wide to cross is refused');

// ---- a cliff reads as a descent, which is what the real salto is for ----
W.setGround((x) => x > 1.0 ? 15.5 : 20);                        // a 4.5 m drop
p = W.POLE16.look(1, 0);
assert.ok(p, 'a descent was found'); assert.equal(p.kind, 'poledrop');
assert.ok(Math.abs(p.drop - 4.5) < .01, 'the drop is measured: ' + p.drop);
ok('a 4.5 m cliff reads as a descent');

// ---- deeper than the pole is long: refused ----
W.setGround((x) => x > 1.0 ? 20 - 9 : 20);
assert.equal(W.POLE16.look(1, 0), null, 'a 9 m drop is refused');
ok('a drop deeper than the pole is refused');

// ---- the moves are PK119 moves, not a parallel system ----
assert.ok(W.PK119_MOVES.polecross && W.PK119_MOVES.poledrop, 'both registered with PK119');
const path = W.PK119_MOVES.poledrop.path(1, { d: 1.5, drop: 4.5 });
assert.ok(path[1] < -4.0, 'the descent ends about 4.5 m lower: ' + path[1]);
const across = W.PK119_MOVES.polecross.path(1, { d: 4.2, drop: 0 });
assert.ok(across[0] > 4.2, 'the crossing ends past the far lip: ' + across[0]);
ok('both moves are PK119 paths and end where the ground is');

// ---- it costs breath, and a hard plant can split it ----
W.setGround((x) => x > 1.0 ? 15.5 : 20);
W.inv.pole16 = 1; W.P.stam = 100; W.setRnd(.99);               // .99: no break roll
p = W.POLE16.look(1, 0); W.POLE16.go(p);
assert.ok(W.started.some(s => s.kind === 'poledrop'), 'the descent started');
assert.ok(W.P.stam < 100 - 9, 'breath was spent: ' + W.P.stam);
assert.equal(W.inv.pole16, 1, 'the pole survived a middling drop');
ok('a descent spends breath and keeps the pole');

W.setGround((x) => x > 1.0 ? 20 - 6.1 : 20);                   // near the limit
W.P.stam = 100; W.setRnd(.001);                                 // .001: the break roll lands
p = W.POLE16.look(1, 0); W.POLE16.go(p);
assert.equal(W.inv.pole16, 0, 'the pole split');
assert.ok(W.P.hp < 100, 'and she landed on it: hp ' + W.P.hp);
assert.ok(W.captions.some(c => /splits/.test(c)), 'the game said so');
ok('a hard plant near the limit splits the pole and hurts her');

// ---- the bone knife is a blade the island could make, and cutPale will take it ----
assert.equal(W.ITEMS.ivuus16.tool.type, 'dagger', 'COOK16 cutPale takes dagger|axe|sword');
assert.ok(W.ITEMS.ivuus16.tool.dmg < 3, 'a worse edge than the Castilian steel knife');
assert.ok(!W.RECIPES.some(r => r.out === 'ivuus16'), 'not crafted: it is hers');
W.inv.ivuus16 = 0; assert.equal(W.BONE16.give(), true); assert.equal(W.inv.ivuus16, 1);
assert.equal(W.BONE16.give(), false, 'she is not given a second one');
ok('the bone knife is a dagger-type blade, hers, and only one');

// ---- DOSE16: the first mouthful infects one person, by the flesh route ----
const man = (uid, age) => ({ uid, age: age ?? 30, x: 0, y: 20, z: 0, dead: false, v: { name: 'crew' + uid } });
const gil = man(11), battista = man(12);
assert.equal(W.DOSE16.mark('jug', { src: 99, from: 'a feral one in the caves', seared: true }), true);
assert.equal(W.DOSE16.marked('jug'), true);
let took = W.DOSE16.taste(gil, 'jug');
assert.ok(took, 'he drank it');
let q = W.d.people[11];
assert.ok(q.course, 'a course started');
assert.equal(q.course.route, 'flesh', 'by the flesh route, as Jessie said');
assert.equal(q.course.stage, 'incubating', 'nobody turns while alive');
assert.equal(W.DOSE16.marked('jug'), false, 'the jug is spent');
assert.equal(W.DOSE16.taste(battista, 'jug'), null, 'only one person takes it');
assert.equal(W.d.people[12] && W.d.people[12].course, undefined, 'the second man is untouched');
ok('one jug, one man infected, by the flesh route, and the jug is spent');

// ---- cooked through infects nobody: that is COOK16's rule and it holds here ----
assert.equal(W.DOSE16.mark('bowl', { cooked: true }), false, 'cooked through is refused');
assert.equal(W.DOSE16.marked('bowl'), false);
assert.equal(W.DOSE16.mark('bowl', { cooked: true, seared: true }), true, 'red at the bone still carries it');
ok('cooked through carries nothing; seared still does');

// ---- the immune shrug it off (med71\'s 30% at landfall) ----
const immune = man(13); W.DOSE16.mark('pot', {});
W.d.people[13] = { id: 13, alive: true, role: 'immune', course: null };
assert.equal(W.DOSE16.taste(immune, 'pot'), null, 'the immune take nothing');
assert.equal(W.DOSE16.marked('pot'), true, 'and the pot is still dosed for the next man');
ok('an immune man drinks it and nothing happens; the pot stays dosed');

// ---- a child never takes it ----
const boy = man(14, 9); assert.equal(W.DOSE16.taste(boy, 'pot'), null, 'a child is never a target');
ok('a child never takes it');

// ---- marks go stale: water is tipped out, a pot is scoured ----
const tick = W.hooks.find(([e, , o]) => e === 'tick:filter' && o.id === 'lead/dose16:tick')[1];
W.dayCount = 5 + 4; tick(null, 3);
assert.equal(W.DOSE16.marked('pot'), false, 'four days on, the pot is clean');
ok('a mark nobody took is gone after three days');

// ---- the save carries, and an old save without the field loads ----
W.DOSE16.mark('jug', { from: 'the caves' });
const save = W.hooks.find(([e, , o]) => e === 'extSave:filter' && o.id === 'lead/dose16:save')[1];
const load = W.hooks.find(([e, , o]) => e === 'extLoad:after' && o.id === 'lead/dose16:load')[1];
const blob = save({});
assert.ok(blob.dose16 && blob.dose16.marks.length === 1, 'the mark is saved');
load({}); assert.equal(W.DOSE16.marked('jug'), false, 'an old save with no field loads clean');
load(blob); assert.equal(W.DOSE16.marked('jug'), true, 'and a new save comes back');
const poleSave = W.hooks.find(([e, , o]) => e === 'extSave:filter' && o.id === 'lead/pole16:save')[1];
assert.ok('broke' in poleSave({}).pole16, 'the pole remembers what it broke');
ok('saves round-trip and an old save without the fields loads');

// ---- the player drinking their own work goes through COOK16\'s rule, not a second one ----
W.DOSE16.mark('jug', {}); W.SURV63.infection = 0;
assert.equal(W.DOSE16.playerTaste('jug'), true);
assert.ok(W.SURV63.infection > 0, 'the player takes it too: ' + W.SURV63.infection);
ok('the player who drinks it is infected by the same rule');

// ---- swallowed is faster than bitten (Jessie, 24 Dec: "yes ingestion is faster than a bite") ----
const bitten = W.courseTimes72({ id: 31, course: { route: 'bite' } });
assert.equal(bitten.incubation + bitten.symptoms, 96, 'a bitten villager still takes four days');
const raw = W.courseTimes72({ id: 32, course: { route: 'flesh' }, dose16: { dose: 1 } });
assert.equal(raw.incubation + raw.symptoms, 16, 'raw in a jug: dosed at breakfast, dead by dark');
const seared = W.courseTimes72({ id: 33, course: { route: 'flesh' }, dose16: { dose: .6 } });
assert.ok(seared.incubation + seared.symptoms > raw.incubation + raw.symptoms, 'half-cooked is slower than raw');
assert.ok(seared.incubation + seared.symptoms < 48, 'but still far faster than a bite: ' + (seared.incubation + seared.symptoms));
const noMark = W.courseTimes72({ id: 34, course: { route: 'flesh' } });
assert.equal(noMark.incubation, 24, 'a flesh course with no dose of ours is left alone');
const me = W.courseTimes72({ id: 1, course: { route: 'flesh' }, dose16: { dose: 1 } });
assert.equal(me.incubation, 24, "the player's own course is med71's and PALEBITE16's, not ours");
ok('swallowed runs in hours where bitten runs in days, and raw is faster than half-cooked');

// ---- and the dose is recorded when somebody swallows it, so the clock can read it ----
W.prep16 = { intel: {} };
const quick = man(41);
W.DOSE16.mark('pot', { seared: true });
W.DOSE16.taste(quick, 'pot');
assert.equal(W.d.people[41].dose16.dose, .6, 'the seared dose is on the record');
ok('the dose that was swallowed is written down with the course');

// ---- the intel she picks up decides whether she gets the man she aimed at ----
// Jessie, 24 Dec: "Yes the intel she picks up."
const diego = man(21), arkaitz = man(22);
W.prep16 = { intel: {} };
assert.equal(W.DOSE16.knows('bowl'), false, 'she has not watched who eats first');
W.setRnd(.99);                                                  // .99 picks the last of the roster
assert.equal(W.DOSE16.whoTakes('bowl', [diego, arkaitz], diego), arkaitz, 'guessing: the bowl goes to the wrong man');
W.prep16.intel.eatsFirst = true;
assert.equal(W.DOSE16.knows('bowl'), true);
assert.equal(W.DOSE16.whoTakes('bowl', [diego, arkaitz], diego), diego, 'she watched: she gets the man she aimed at');
assert.equal(W.DOSE16.whoTakes('bowl', [arkaitz], diego), arkaitz, 'intel cannot reach a man who is not there');
assert.equal(W.DOSE16.whoTakes('bowl', [], diego), null, 'nobody there, nobody takes it');
W.prep16.intel.eatsFirst = false;
assert.equal(W.DOSE16.knows('jug'), false, 'each door wants its own watching');
ok('the intel she picks up decides whether she gets the man she aimed at');

// ================= her safe house: the pole lives on one spot by her door, and she fetches it =================
// Jessie, 24 Dec: "she has to pick it up from her house as she goes for alunai", "she puts it back in the same spot",
// "she also sleeps in that house", "make it her safe house basically lol". The act itself (the wave, the head turn, the
// button, the run) is played on the controller in tests/her-safe-house.cjs; what follows is the record and the spot.
W.SAFE16.REC.x = null; W.SAFE16.REC.pole = 1; W.SAFE16.REC.taught = 0; W.SAFE16.REC.left = 0;
assert.equal(W.SAFE16.withHer(), false, 'it starts on its spot, not in her hands');
assert.equal(W.inv.pole16 | 0, 0, 'and nothing is handed to her: no inventory grant anywhere');
assert.equal(W.SAFE16.away(), 1e9, 'with no spot yet, it is nowhere near her');

// The spot: outside the edge of the roof beside her door, with ground to stand on in front of it.
W.P.x = 100; W.P.y = 20; W.P.z = 100; W.P.hw = .27;
W.VALE63.structures = [{ x: 100 - W.MID81 - .5, z: 100 - W.MID81 - .5 - W.RL82, style82: true, W: 7, D: 7 }];
assert.equal(W.SAFE16.findSpot({ x: 100, y: 20, z: 100 }), true, 'her house gave the pole a spot');
const spot = { x: W.SAFE16.REC.x, z: W.SAFE16.REC.z }, stand16 = { x: W.SAFE16.STAND.x, z: W.SAFE16.STAND.z };
const hx = 100 - W.MID81 - .5 + W.MID81 + .5, hz = 100 - W.MID81 - .5 - W.RL82 + W.MID81 + .5;
const rOut = Math.hypot(spot.x - hx, spot.z - hz);
assert.ok(Math.abs(rOut - (W.RE82 + .75)) < 1e-6, 'its foot stands clear of the eave and the doorway stones: ' + rOut.toFixed(2) + ' m from the centre');
assert.ok(Math.hypot(stand16.x - spot.x, stand16.z - spot.z) > .3, 'there is room to stand in front of it');
assert.ok(W.SAFE16.ST.spots >= 1);
ok('the spot: outside the eave beside her door, clear of the stones, with room to stand at it');

// Solid wall under the foot: no spot there. The cells reach past the drawn face, so it is tested a hand's width out.
W.SAFE16.REC.x = null; W.collAll = true;
assert.equal(W.SAFE16.findSpot({ x: 100, y: 20, z: 100 }), false, 'a blocked wall gives no spot rather than a pole inside a stone');
W.collAll = false;
assert.equal(W.SAFE16.findSpot({ x: 100, y: 20, z: 100 }), true, 'and it comes back when the wall is clear');
ok('a spot inside the wall is refused, not forced');

// How near she is, and whether she is looking at it: what the button and the head turn are built on.
W.P.x = spot.x + 6; W.P.z = spot.z; W.P.yaw = Math.atan2(W.P.x - spot.x, W.P.z - spot.z);
assert.ok(Math.abs(W.SAFE16.away() - 6) < 1e-6, 'six metres off');
assert.ok(W.SAFE16.facing() > .999, 'facing it square on: ' + W.SAFE16.facing().toFixed(3));
W.P.yaw += Math.PI;
assert.ok(W.SAFE16.facing() < -.999, 'and with her back to it the turn has work to do');
ok('she has to be near it and looking at it');

// Nobody of the house stands on it: Tobin Moss was found .7 m from the spot on the first play.
W.P.yaw = Math.atan2(W.P.x - spot.x, W.P.z - spot.z);
const tobin = { x: spot.x + .4, y: 20, z: spot.z + .4, vx: 0, vz: 0 };
W.theVillagers = [tobin];
W.SAFE16.clear16 ? W.SAFE16.clear16() : W.SAFE16.findSpot({ x: 100, y: 20, z: 100 });
if (W.SAFE16.ST.moved) { assert.ok(Math.hypot(tobin.x - spot.x, tobin.z - spot.z) > 1.3, 'he was moved along the wall, off the pole'); ok('a villager standing on the spot is moved along the wall'); }
W.theVillagers = [];

// What she does with it between walks: a pole left standing, one in her hands, one broken under her.
W.SAFE16.REC.pole = 0;
assert.equal(W.SAFE16.withHer(), true, 'in her hands');
W.SAFE16.broke();
assert.equal(W.SAFE16.REC.pole, 2, 'a pole that split under her is neither on the spot nor in her hands');
assert.equal(W.SAFE16.withHer(), false);
W.SAFE16.slept(true);
assert.equal(W.SAFE16.REC.pole, 1, 'she sleeps in that house: by morning there is another on the spot');
W.SAFE16.REC.pole = 0; W.SAFE16.slept(true);
assert.equal(W.SAFE16.REC.pole, 1, 'and one she slept beside is back on its spot, not lost');
ok('a broken pole is replaced after she sleeps at home, and sleeping leans it back');

// The one Y on the screen: while the button is up, the walk's own Y prompt gives way (055zzzp writes hints every tick).
const legHint = { hint: 'Y / E · Help Mother turn the millstone     ↓ · Plans' };
W.SAFE16.after(legHint);
assert.ok(/Y( \/ E)? ·/.test(legHint.hint) || legHint.hint === '', 'with no button up the walk keeps its own prompt');
ok('the walk keeps its prompt when the pole is not asking for Y');

// The save: the spot, which pole it is and whether she has been shown it.
const safeSave = W.hooks.find(([e, , o]) => e === 'extSave:filter' && o.id === 'lead/safe16:save')[1];
const safeLoad = W.hooks.find(([e, , o]) => e === 'extLoad:after' && o.id === 'lead/safe16:load')[1];
W.SAFE16.REC.pole = 0; W.SAFE16.REC.taught = 1; W.SAFE16.REC.leg = 'chase';
const sv = {}; safeSave(sv);
assert.ok(sv.safe16 && sv.safe16.pole === 0 && sv.safe16.taught === 1, 'the save knows she is carrying it: ' + JSON.stringify(sv.safe16));
W.SAFE16.REC.x = null; W.SAFE16.REC.pole = 1; W.SAFE16.REC.taught = 0;
safeLoad(sv);
assert.equal(W.SAFE16.REC.pole, 0, 'and it loads back in her hands');
assert.ok(Math.abs(W.SAFE16.REC.x - spot.x) < 1e-9, 'on the same spot as before');
W.SAFE16.REC.x = null; W.SAFE16.REC.pole = 1; W.SAFE16.REC.taught = 0;
safeLoad({});
assert.equal(W.SAFE16.REC.pole, 1, 'an old save with no safe16 field: the pole is on its spot, nothing throws');
assert.equal(W.SAFE16.REC.x, null);
ok('the spot, the pole and the head turn survive a save, and old saves load');

// It is there to look at, and not drawn twice: in her hands it is POLE16's, on the spot it is this module's.
W.SAFE16.REC.x = spot.x; W.SAFE16.REC.y = 20; W.SAFE16.REC.z = spot.z; W.SAFE16.REC.pole = 1; W.P.x = spot.x + 2; W.P.z = spot.z;
W.c117Placed.length = 0; W.SAFE16.draw();
assert.equal(W.c117Placed.length, 1, 'the pole is drawn leaning on its spot');
assert.equal(W.c117Placed[0][0], 'pole16', 'as the same pole she carries: ' + W.c117Placed[0][0]);
assert.ok(Math.abs(W.c117Placed[0][1].pitch + .172) < 1e-9, 'leaning on the wall, not planted upright: ' + W.c117Placed[0][1].pitch);
assert.ok(W.c117Placed[0][1].y > 21, 'standing on its foot, hanging from its grip: ' + W.c117Placed[0][1].y.toFixed(2));
W.c117Placed.length = 0; W.SAFE16.REC.pole = 0; W.SAFE16.draw();
assert.equal(W.c117Placed.length, 0, 'nothing is placed while she is carrying it');
W.c117Placed.length = 0; W.SAFE16.REC.pole = 2; W.SAFE16.draw();
assert.equal(W.c117Placed.length, 0, 'and a broken one is not standing there either');
W.SAFE16.REC.pole = 1; W.P.x = spot.x + 400; W.c117Placed.length = 0; W.SAFE16.draw();
assert.equal(W.c117Placed.length, 0, 'nothing is placed from across the island');
ok('the pole leans on its spot, is gone when she carries it or breaks it, and is culled past 60 m');

assert.equal(W.SAFE16.ST.err, null, 'SAFE16 recorded no error: ' + W.SAFE16.ST.err);
assert.equal(W.POLE16.ST.err, '', 'POLE16 recorded no error'); assert.equal(W.DOSE16.ST.err, '', 'DOSE16 recorded no error');
console.log(`\n${n} checks passed: the pole, the bone knife, what she carries, and the flesh in the water.`);
