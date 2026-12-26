// Run from the repository root: node tests/hungry-men.cjs
// The Hungry Men (HUNGRY16, 055zzzzzs), in a stubbed world, with no browser: the record, the overheard lines, the
// breakfast, and Oren on the goat path with his two tools. There is no controller run yet: docs/HUNGRY-MEN-HANDOFF.md.
//   H01 she has the words and stays low: five more lines, in order, only while she is crouched and close.
//   H02 the morning after, at her mother's door: Y eats with her, and what she says there is remembered.
//   H03 Oren waits on her own path up from the houses, speaks first, and offers one door, not a shop.
//   H04 the poison, the favour (chores or silence), and the four seconds of nothing when she asks how he knows.
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const OWNERS = ['claudeA', 'claudeB', 'sol', 'bea', 'codex', 'mantecas', 'claude1', 'claude2', 'lead'];
const read = f => fs.readFileSync('source/main/' + f, 'utf8');

function world() {
  const hooks = [], cast = [], scenes = [], stages = [];
  const P = { x: 0, y: 20, z: 0, yaw: 0, pitch: 0, hw: .27 };
  const ctx = {
    P, CB: { crouch: true }, SEA: 1, dayCount: 7, Math, Object, String, Number, JSON, Map, Set, Array, Boolean,
    isNaN, parseInt, parseFloat, console, performance: { now: () => 1e6 },
    CAMP70: {}, HH: { on: (e, f, o) => hooks.push([e, f, o]), birthday16: { clearing: q => ({ x: q.x, y: q.y, z: q.z + 1.2 }) } },
    theVillagers: [], villagers: () => ctx.theVillagers,
    phaseOf: t => t, c117Gy: () => 20, c117Yaw: (dx, dz) => Math.atan2(-dx, -dz),
    c117Cast: (who, x, y, z, yaw, pose, o) => { cast.push({ who, x, z, pose, held: o && o.held }); return {}; },
    c117Put: () => {}, c117TRS: (x, y, z) => ({ x, y, z }), clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    hooks, cast, scenes, stages,
  };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(read('055zzzzzs-hungry-men.js'), ctx, { filename: '055zzzzzs-hungry-men.js' });
  return ctx;
}
const W = world();
let n = 0; const ok = m => { n++; console.log('  ok  ' + m); };

assert.ok(W.HH.hungryMen16, 'the module loaded');
for (const [ev, , o] of W.hooks) { assert.ok(o && OWNERS.includes(o.owner), ev + ' hook owner ' + (o && o.owner) + ' is allowed'); }
ok('the module loads, and every hook it registers has an owner HH.on accepts');

// the world her day gives it
const L = { start: { x: 0, y: 20, z: 0 }, fold: { x: 0, y: 20, z: 40 }, gate: { x: 10, y: 20, z: 20 }, spring: { x: -20, y: 20, z: 6 } };
const p = { tod: .12, intel: {}, flags: {}, water: {}, route: '' };
const party = { rear: { x: 3, y: 20, z: 3 } };
const dry = (x, z) => ({ x, y: 20, z });
const reachable = () => true;
const leg = {}, held = new Set(), b = [];
const game = W.HH.hungryMen16.start({ scene: (t, who, text, mood, choices) => { W.scenes.push({ t, who, text, choices }); return choices; } }, p, L, 'spring', party, dry, reachable);
assert.ok(game, 'her day started the mission');
const H = () => W.HH.hungryMen16.state();
assert.equal(H().heard, 0, 'nothing is overheard yet');
assert.equal(H().door, '', 'and no door has been taken');
ok('the record starts empty on CAMP70, so a save from before the mission has no mission in it');

// ---- H01: the beat after the water. She has the words and does not move. ----
const tick = (dt, use) => { leg.hint = ''; return game.tick(dt, leg, b, held, !!use); };
tick(.1);
assert.equal(H().heard, 0, 'before the water party has been heard, nothing happens');
p.water[2] = { age: 24, failures: 0, heard: true };
W.P.x = 3; W.P.z = 6;                                   // three metres behind the man with the jug, crouched
let lines = [];
for (let i = 0; i < 300; i++) { const r = tick(.1); if (leg.hint && !lines.includes(leg.hint)) lines.push(leg.hint); if (r && r !== '') { lines.push('RESULT ' + r); break; } }
console.log(lines.join('\n   '));
assert.ok(lines[0].includes('Bizcocho para ocho días'), 'Gil counts the biscuit first: ' + lines[0]);
assert.ok(lines.some(l => l.includes('comería')), 'and the word she catches is in there');
assert.equal(lines[lines.length - 1], 'RESULT hungry:heard', 'the last line hands her day the result');
assert.equal(H().heard, W.dayCount, 'the day she heard it is remembered');
assert.equal(p.intel.hungry, true, 'and it is intel, like the hour of the raid');
ok('H01: five lines in order while she stays low behind the jug, then her own thought');

// Standing up or walking away loses the rest of it.
const W2 = world(), g2 = W2.HH.hungryMen16.start({ scene: () => {} }, p, L, 'spring', { rear: { x: 3, y: 20, z: 3 } }, dry, reachable);
W2.P.x = 3; W2.P.z = 6; W2.CB.crouch = false;
for (let i = 0; i < 80; i++) g2.tick(.1, leg, b, held, false);
assert.equal(W2.HH.hungryMen16.state().heard, 0, 'standing up where they can see her, she hears nothing');
W2.CB.crouch = true; W2.P.x = 40;
for (let i = 0; i < 80; i++) g2.tick(.1, leg, b, held, false);
assert.equal(W2.HH.hungryMen16.state().heard, 0, 'and out of earshot, nothing');
ok('crouched and close, or not at all');

// ---- H02: breakfast the morning after ----
W.dayCount = 8; W.P.x = 0; W.P.z = 0; p.tod = (7.2 - 6) / 24;
let r = tick(.1);
assert.match(leg.hint, /Eat with Mother/, 'at her door in the morning the prompt is there: ' + leg.hint);
r = tick(.1, true);
assert.equal(r, 'hungry:breakfast', 'and Y goes in to her');
game.play('hungry:breakfast', (fn, t) => { W.stages.push(t); try { fn({ says: () => ({}) }) } catch (e) { throw e } }, () => {}, () => {});
const bk = W.scenes[W.scenes.length - 1];
assert.ok(bk.text.includes('A hungry man takes everything'), 'she says the sentence the whole mission comes from');
assert.equal(bk.choices.length, 2, 'two ways to answer her');
bk.choices[1][1]();                                       // say nothing
assert.equal(H().told, 'kept', 'what she chose is remembered');
assert.ok(W.cast.some(c => c.who === 'Mira Vale'), 'Ralena is in the frame');
assert.ok(W.cast.some(c => c.who === 'Lisuna'), 'and so is she');
ok('H02: the breakfast plays at her door, and what she says there is kept');

// ---- H03: Oren on the goat path, who speaks first ----
W.theVillagers = [{ v: { name: 'Oren Clay' }, x: 60, y: 20, z: 60, vx: 0, vz: 0 }];
p.tod = (9 - 6) / 24;
const q = game.spot();
assert.ok(q, 'a place on her own path up from the houses was found');
const up = Math.hypot(q.x - L.start.x, q.z - L.start.z);
assert.ok(up > 11 && up < 30, 'far enough out to be a meeting, not her doorway: ' + up.toFixed(1) + ' m');
W.P.x = q.x; W.P.z = q.z + 6;
tick(.1);
assert.match(leg.hint, /You want a Pale one/, 'he speaks first: ' + leg.hint);
assert.ok(Math.hypot(W.theVillagers[0].x - q.x, W.theVillagers[0].z - q.z) < .01, 'and it is the real Oren, waiting there, not a copy of him');
W.P.z = q.z + 2;
tick(.1);
assert.match(leg.hint, /Speak to Oren/);
assert.equal(tick(.1, true), 'hungry:oren', 'Y opens the meeting');
ok('H03: he is on her path with a load, speaks first, and it is the man himself');

// ---- H04: two tools, one door ----
const playScene = (res, pick) => { game.play(res, (fn, t) => { try { fn({ says: () => ({}) }) } catch (e) { throw e } }, () => {}, () => {}); };
playScene('hungry:oren');
let sc = W.scenes[W.scenes.length - 1];
assert.ok(sc.text.includes('I have two tools. You take one'), 'the offer is his line, not a menu label');
assert.equal(sc.choices.length, 3, 'poison, the caves, or walk away');
sc.choices[2][1]();
assert.equal(H().door, '', 'walking away takes no door');
playScene('hungry:oren'); sc = W.scenes[W.scenes.length - 1];
sc.choices[0][1]();                                        // "Give me the poison."
assert.equal(H().door, 'poison', 'the poison door is taken');
assert.equal(H().poison, 1);
sc = W.scenes[W.scenes.length - 1];
assert.ok(sc.text.includes('The goats don’t eat that'), 'the plant is never named: that line is the poison and the reason he knows');
assert.ok(sc.text.includes('He won’t die quietly'), 'and he does not let her think it is the kind option');
sc.choices[0][1]();                                        // "What do you want for it?"
sc = W.scenes[W.scenes.length - 1];
assert.equal(sc.choices.length, 2, 'chores or silence, as Jessie set it');
sc.choices[0][1]();                                        // chores
assert.equal(H().favour, 'chores');
assert.equal(p.flags.orenFavour16, undefined, 'the favour is not collected until she has it');
sc = W.scenes[W.scenes.length - 1];
assert.ok(sc.text.includes('How do you know?'), 'she can ask how he knows');
sc.choices[0][1]();                                        // wait
sc = W.scenes[W.scenes.length - 1];
assert.ok(sc.text.includes('I’m not going to tell you'), 'and gets one line after the silence');
assert.ok(/Nothing\. Long enough/.test(sc.text), 'with the four seconds of nothing written into the beat');
sc.choices[0][1]();
assert.equal(H().asked, 1, 'that she asked is remembered: he is colder for it');
assert.equal(p.flags.orenFavour16, 1, 'and the favour is owed');
ok('H04: the poison, the favour, and the silence when she asks how he knows');

// One door per playthrough: once she has taken one, he is not on the path again.
for (let i = 0; i < 80; i++) tick(.1);                      // let his held line finish
assert.ok(!/You want a Pale one|Speak to Oren/.test(leg.hint || ''), 'he is not waiting there a second time: ' + JSON.stringify(leg.hint));
ok('one door per playthrough: he is not a shop');

assert.equal(W.HH.hungryMen16.ST.err, null, 'nothing threw: ' + W.HH.hungryMen16.ST.err);
console.log('\n' + n + ' checks passed: The Hungry Men, the daylight half.');
