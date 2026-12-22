// Run from the repository root: node tests/names-belong.cjs
// NAMES16 (055zzzzl): a true name quiets a dead voice at the door only for one of the Keilan (Jessie, 22 Dec). A dead
// settler's name, said with the player at the bar, does nothing: no quiet, the night is outlasted, a memory, a hint once;
// said alone, it fails and the bar comes up (033's own failure). Keilan dead and the Pale kin keep 033's naming.
const fs = require('node:fs'), assert = require('node:assert/strict'), vm = require('node:vm');
const calls = [], toasts = [], memories = [];
const w = {
  S118: { dead: { a: { name: 'Pedro Ruiz', isl: false }, b: { name: 'Tavo', isl: true } }, voice: {} }, dayCount: 4,
  s118Naming(e, V, home, door, withPlayer, already) { calls.push(['orig', V.id, withPlayer]); return { line: 'orig' }; },
  s118Q: t => t ? '“' + t + '”' : '', s118L: (d, s) => ((d ? '(' + d + ') ' : '') + (s ? '“' + s + '”' : '')).trim(),
  s118Remember: (e, k, t) => memories.push([k, t]), s118Taken: (e, home, by) => calls.push(['taken', home, by]),
  s118Tidy: t => t, storyResponse69: (e, t) => calls.push(['said', t]), toast: (k, t) => toasts.push(t), String, Number
};
vm.runInNewContext(fs.readFileSync('source/main/055zzzzl-names-belong.js', 'utf8') + ';this.NAMES16 = NAMES16;', w);
const e = { v: { name: 'Juana' } };
// A settler's dead, with the player at the bar: nothing quiets it.
const r = w.s118Naming(e, { id: 'dead:a', sub: 'a', who: 'Pedro' }, 'h3', {}, true, true);
assert.ok(!calls.some(c => c[0] === 'orig'), '033 naming is not run for an outsider');
assert.match(r.line, /Pedro Ruiz/); assert.match(r.line, /tapping goes on/);
assert.equal(w.S118.voice['dead:a'], undefined, 'not quieted');
assert.ok(memories.some(([, t]) => /meant nothing/.test(t)));
assert.equal(toasts.length, 1); assert.match(toasts[0], /buried/);
// Alone: it fails, and the bar comes up.
w.s118Naming(e, { id: 'dead:a', sub: 'a', who: 'Pedro' }, 'h3', {}, false, false);
assert.ok(calls.some(c => c[0] === 'taken' && c[1] === 'h3'), 'alone, the bar comes up');
assert.equal(toasts.length, 1, 'the hint once');
// A Keilan dead, and a Pale kin voice (no sub): 033's own naming, unchanged.
assert.equal(w.s118Naming(e, { id: 'dead:b', sub: 'b', who: 'Tavo' }, 1, {}, true, true).line, 'orig');
assert.equal(w.s118Naming(e, { id: 'kin:oswin', who: 'Oswin' }, 1, {}, true, true).line, 'orig');
assert.equal(w.NAMES16.outsiders, 2); assert.equal(w.NAMES16.err, null);
console.log('PASS a true name calls home only one of the Keilan: a settler\'s name does nothing at the door');
