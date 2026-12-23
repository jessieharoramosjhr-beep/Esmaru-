// Keilan sentence check. Run: node tests/keilan-sentences.cjs
// Jessie, 22 Dec 2026: "Update the checker to know if a sentence is right as well."
// 1. The canon must pass: every sentence with an English meaning in KEILAN72, in the game's own lines, and in the Language
//    Brief's phrases, song, prayer and curses.  2. Sentences broken on purpose, one rule each, must be caught.
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const {grammar, checkSentences} = require('../tools/keilan/check.cjs');
const root = path.join(__dirname, '..'), src = path.join(root, 'source', 'main');
let failed = 0;
const test = (name, fn) => { try { fn(); console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); } };

function canon() {
  const out = new Map(), code = fs.readFileSync(path.join(src, '011-phase-2c-v54-the-face-scan.js'), 'utf8');
  const line = code.split('\n').find(l => l.startsWith('const KEILAN72='));
  const k = JSON.parse(line.slice(line.indexOf('{'), line.lastIndexOf('}') + 1));
  for (const part of ['phrases', 'chatter', 'record']) for (const p of k[part]) out.set(p.k, p.en);
  for (const f of fs.readdirSync(src).filter(f => f.endsWith('.js'))) {
    const t = fs.readFileSync(path.join(src, f), 'utf8');
    for (const m of t.matchAll(/k:\s*'([A-Z][^'{}]*[.!?])'[^{}]{0,260}?gloss:[^{}]{0,260}?en:\s*(?:'((?:[^'\\]|\\.)*)'|"([^"]*)")/g)) out.set(m[1], (m[2] || m[3]).replace(/\\'/g, "'"));
  }
  for (const [a, b] of BRIEF) out.set(a, b);
  return [...out].filter(([a]) => !a.includes('{'));
}
const BRIEF = [['Te hen aane?', 'What is this?'], ['Ne si kaimotha.', 'I love you.'], ['Si voi aane?', 'Where are you?'], ['Tamoki tolontha.', 'I will go home.'], ['Nen esen ma hula.', 'Do not say my true name.'],
  ['Ko aano aane?', 'Is that true?'], ['Ena, aano aatha.', 'Yes, it is true. I saw it.'], ['Ne ulmiltha.', 'I forgot.'], ['Tekuve ne kathu vaanasa hulontha.', 'From now on I will speak in four tongues.'],
  ['Aulin aa kei, talo nuveruu.', 'Where there is a lamp, a person comes home.'], ['Tolmira venave nuve.', 'Come home by the path from the sea.'], ['Nunuli humeisa aikoruu.', 'The grandparents come at night.'],
  ['Aunsi samelsa aaruu.', 'The warmth of the dead is in the smoke.'], ['Nunuli, keilasa aiko.', 'Grandparents, come to the hearth.'], ['Nera samel nomatha.', 'We give you the herb smoke. I see it.'],
  ['Kivoli ma henta.', 'Let the children not die.'], ['Nuvetanve nera vasta.', 'Keep us from the Pale.'], ['Keila ma tulme.', 'Let the hearth not go out.'], ['Si ola aaka.', 'You are pale, I worked it out.']];
// Said this way on purpose or in shore talk; they do break the rule the checker names.
const KNOWN = new Set(['Nera molo. Si tavu.', 'Kamana silo? Kastila hula.']);

const all = canon();
test('the canon is read as right: ' + all.length + ' sentences', () => {
  assert.ok(all.length > 110, 'only ' + all.length + ' found');
  const wrong = all.map(([k, en]) => grammar.line(k, en)).filter(r => r.verdict === 'WRONG' && !KNOWN.has(r.keilan));
  assert.deepStrictEqual(wrong.map(r => r.keilan + ' => ' + JSON.stringify(r.parts.map(p => p.wrong)) + JSON.stringify(r.meaning)), []);
});
test('most of the canon needs no second look either', () => {
  const r = all.map(([k, en]) => grammar.line(k, en).verdict), n = v => r.filter(x => x === v).length;
  console.log('       RIGHT ' + n('RIGHT') + ', LOOK ' + n('LOOK') + ', WRONG ' + n('WRONG') + ", CAN'T TELL " + n("CAN'T TELL"));
  assert.ok(n('RIGHT') / (r.length - n("CAN'T TELL")) > .9);
});
const BROKEN = [
  ['Thekiltha ne ela.', 'I saw water.', 'WRONG', /verb comes last/], ['Ne ela ithe.', 'I drink water.', 'WRONG', /how the speaker knows/], ['Ta tamoki nuvil.', 'He came home.', 'WRONG', /how the speaker knows/],
  ['Hen thekiltha?', 'What did you see?', 'WRONG', /puts -ne/], ['Hen theke?', 'What do you see?', 'WRONG', /without -ne/], ['Si ela ithene.', 'You drink water.', 'WRONG', /no question mark/],
  ['Tamoli ensu aatha.', 'The houses are empty.', 'WRONG', /people and animals/], ['Ne ela ithetha ma.', 'I do not drink water.', 'WRONG', /nothing after it/], ['Ne ma ela ithetha.', 'I do not drink water.', 'WRONG', /right before the verb/],
  ['Ta tamoki nuvontha.', 'He will come home.', 'WRONG', /only for your own/], ['Kastila humeisa aikontha.', 'The Castilians will come tonight.', 'WRONG', /only for your own/],
  ['Ne hutha tamo tolontha.', 'I will go home.', 'WRONG', /preposition/], ['Ne thonku tamo aatha.', 'I am in the house.', 'WRONG', /preposition/], ['Ne ela ithetha molotha.', 'I drink water, I eat.', 'WRONG', /two finished verbs/],
  ['Ne titoi tamoki tolontha.', 'Yesterday I went home.', 'WRONG', /yesterday/], ['Ko romatami si vastiltha.', 'You kept that knot.', 'WRONG', /something else/], ['Te ne ma lenontha.', 'I’m not speaking about this.', 'WRONG', /something else/],
  ['Si romatami vastiltha.', 'I kept the knot.', 'LOOK', /is about/], ['Ne tamoki tolontha.', 'I went home.', 'LOOK', /past/], ['Ne ela ithetha.', 'I do not drink water.', 'LOOK', /says no/],
  ['Nen inu huvatha.', 'Your mother sleeps.', 'LOOK', /your/], ['Maise venasa aatha.', 'The moon is pale.', 'LOOK', /nothing in the Keilan/], ['Ne blorgtha.', 'I blorg.', "CAN'T TELL", /./]];
test('sentences broken on purpose are caught: ' + BROKEN.length, () => {
  for (const [k, en, want, why] of BROKEN) {
    const r = grammar.line(k, en), said = JSON.stringify([r.parts.map(p => [p.wrong, p.look, p.unknown]), r.meaning]);
    assert.strictEqual(r.verdict, want, k + ' was ' + r.verdict); assert.ok(why.test(said), k + ' gave another reason: ' + said);
  }
});
test('every recorded supper line passes', () => {
  const md = fs.readFileSync(path.join(root, 'docs/scripts/lisuna/day-01/a-place-at-supper/dialogue.md'), 'utf8');
  const rows = md.split('\n').filter(l => /_supper_\d+\.mp3/.test(l)).map(l => l.split('|').map(x => x.trim()));
  assert.strictEqual(rows.length, 56);
  assert.deepStrictEqual(rows.map(r => grammar.line(r[5], r[6])).filter(r => r.verdict === 'WRONG' || r.verdict === "CAN'T TELL").map(r => r.keilan), []);
});
test('the mended sentences are right', () => {
  for (const l of ['Ne ela thekiltha. | I saw water.', 'Hen thekilne? | What did you see?', 'Tamo ensu aatha. | The house is empty.', 'Ne ela ma ithetha. | I do not drink water.', 'Kastila humeisa aikonka. | The Castilians will come tonight.',
    'Ne tamoki tolontha. | I will go home.', 'Si ko romatami vastiltha. | You kept that knot.', 'Ne te ma lenontha. | I’m not speaking about this.']) assert.strictEqual(checkSentences(l)[0].verdict, 'RIGHT', l);
});
test('a word is read the way the sentence needs: huliltha is called, not sky', () => {
  const p = grammar.parse('huliltha'); assert.deepStrictEqual([p.root, p.tense, p.evidence], ['hula', 'il', 'tha']);
  assert.strictEqual(grammar.parse('Aulinaiki').root, 'aulinai');
});
process.exit(failed ? 1 : 0);
