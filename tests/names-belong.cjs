// Run from the repository root: node tests/names-belong.cjs
// NAMES16 (055zzzzl): what reaches the dead at the door is what matters in their own culture (Jessie, 22 Dec). The
// Keilan are reached by the true name (033's naming, unchanged). A dead Castilian, English or French settler is reached
// by prayer for the soul: the bar scene offers it in place of the name, it quiets the voice with 033's odds, and fails
// with 033's risks. The people of the dead is written into 033's record when they die.
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const calls = [], toasts = [], memories = [], hooks = [], damage = [];
const w = {
  S118: { dead: { a: { name: 'Pedro Ruiz', first: 'Pedro', isl: false }, b: { name: 'Tavo', first: 'Tavo', isl: true },
    c: { name: 'Tom Hale', first: 'Tom', isl: false } }, voice: {}, prom: {} }, dayCount: 4, P: {},
  HH: { on: (n, f, o) => hooks.push([n, f, o]) },
  s118Naming(e, V, home, door, withPlayer, already) { calls.push(['orig', V.id, withPlayer]); return { line: 'orig' }; },
  s118Show(e, id, title, line, choices) { calls.push(['show', id, choices]); return choices; },
  s118Q: t => t ? '“' + t + '”' : '', s118L: (d, s) => ((d ? '(' + d + ') ' : '') + (s ? '“' + s + '”' : '')).trim(),
  s118Remember: (e, k, t) => memories.push([k, t]), s118Taken: (e, home, by) => calls.push(['taken', home, by]),
  s118Regard() {}, s118Keep() {}, s118Cid: () => 'orig.juana', s118First: e => e.v.name,
  s118Tidy: t => t, storyResponse69: (e, t) => calls.push(['said', t]), toast: (k, t) => toasts.push(t),
  damagePlayer: n => damage.push(n), know112Id: e => e.sub, uid68: () => 1, String, Number, Array
};
let roll = 0; w.hash72 = () => roll;
vm.runInNewContext(fs.readFileSync('source/main/055zzzzl-names-belong.js', 'utf8') + ';this.NAMES16 = NAMES16;', w);
assert.equal(w.NAMES16.err, null);
// The people of the dead is written down when they die.
const [name, fn, opt] = hooks[0]; assert.equal(name, 'deathAftermath:after'); assert.ok(['claude2'].includes(opt.owner));
fn({ sub: 'c', v: { name: 'Tom Hale', nc3: { nat: 'en' } } }); assert.equal(w.S118.dead.c.folk, 'en');
fn({ sub: 'b', v: { name: 'Tavo', native63: true } }); assert.equal(w.S118.dead.b.folk, 'keilan');
const e = { v: { name: 'Juana', sex: 'f' } };
// The bar scene: for a settler's dead the choice is the prayer; for the Keilan, the name.
const ch = () => [{ id: 'hold', text: 'h' }, { id: 'name', text: '“Say Pedro’s name with her.”' }, { id: 'let', text: 'l' }];
assert.match(w.s118Show(e, 's118-bar-dead:a', 't', 'l', ch())[1].text, /Pray for Pedro’s soul with her/);
assert.match(w.s118Show(e, 's118-bar-dead:b', 't', 'l', ch())[1].text, /Say Pedro’s name/);
assert.match(w.s118Show(e, 's118-bar-kin:oswin', 't', 'l', ch())[1].text, /Say Pedro’s name/);
// The morning after, the promise is to pray.
const m = [{ id: 'vigil', text: 'v', fn: () => ({ line: '“Then be there before the lamps. If it knocks, I will say the name. If it goes wrong, pull me back.”' }) }];
assert.match(w.s118Show(e, 's118-morning-dead:a', 't', 'l', m)[0].fn().line, /I will pray for Pedro’s soul\. If it goes wrong/);
const mk = [{ id: 'vigil', text: 'v', fn: () => ({ line: 'If it knocks, I will say the name.' }) }];
assert.match(w.s118Show(e, 's118-morning-dead:b', 't', 'l', mk)[0].fn().line, /say the name/);
// With the player, the prayer quiets it (the odds come from 033: roll 10 < 88).
roll = 10; const r = w.s118Naming(e, { id: 'dead:a', sub: 'a', who: 'Pedro' }, 'h3', {}, true, true);
assert.ok(!calls.some(c => c[0] === 'orig'), '033 naming is not run for a settler');
assert.match(r.line, /Paternóster for Pedro’s soul/); assert.match(r.line, /masses/);
assert.equal(w.S118.voice['dead:a'].quiet, 4); assert.equal(w.S118.voice['dead:a'].how, 'prayer');
assert.ok(memories.some(([, t]) => /prayed for Pedro’s soul/.test(t)));
assert.equal(toasts.length, 1); assert.match(toasts[0], /prayer for the soul/);
// It can fail: with the player it hurts (033's risk); alone, the bar comes up.
roll = 95; assert.match(w.s118Naming(e, { id: 'dead:c', sub: 'c', who: 'Tom' }, 'h3', { x: 0, z: 0 }, true, true).line, /bar jumps/);
assert.deepEqual(damage, [14]); assert.equal(w.S118.voice['dead:c'].quiet, undefined);
roll = 60; w.s118Naming(e, { id: 'dead:c', sub: 'c', who: 'Tom' }, 'h3', {}, false, false);
assert.ok(calls.some(c => c[0] === 'taken' && c[1] === 'h3'), 'alone and unlucky, the bar comes up');
assert.equal(toasts.length, 1, 'the hint once');
// A Keilan dead, and a Pale kin voice (no sub): 033's own naming.
assert.equal(w.s118Naming(e, { id: 'dead:b', sub: 'b', who: 'Tavo' }, 1, {}, true, true).line, 'orig');
assert.equal(w.s118Naming(e, { id: 'kin:oswin', who: 'Oswin' }, 1, {}, true, true).line, 'orig');
// An old save's record, without folk: a settler reads as Castilian.
w.S118.dead.d = { name: 'Ana', first: 'Ana', isl: false }; roll = 10;
assert.match(w.s118Naming(e, { id: 'dead:d', sub: 'd', who: 'Ana' }, 'h3', {}, true, true).line, /Ana’s soul/);
assert.equal(w.NAMES16.prayed, 4); assert.equal(w.NAMES16.err, null);
console.log('PASS what reaches the dead is what matters in their culture: the Keilan by the true name, the settlers by prayer for the soul');
