// Keilan checker test. Run: node tests/keilan-check.cjs
// 1. Sentences the language brief and KEILAN72 give must pass.  2. Nonsense and broken sound rules must fail.
// 3. The Lisuna voice-over lines must contain no unknown word (derived and pending numbers are allowed and reported).
'use strict';
const assert = require('assert');
const {checkText, summarise, sound, learn, approve} = require('../tools/keilan/check.cjs');
const fresh = () => ({forms: {}});   // tests never touch tools/keilan/dictionary.json
const run = t => summarise(checkText(t, fresh()));
let failed = 0;
const test = (name, fn) => { try { fn(); console.log('ok   ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + e.message); } };

test('brief and KEILAN72 sentences have no unknown word', () => {
  const c = run('Te hen aane? Ne si kaimotha. Si voi aane? Tamoki tolontha. Nen esen ma hula. Ena, aano aatha. Ne ulmiltha. Aulin aa kei, talo nuveruu. Keilasa si. Hen thekilne? Kosu kesiltha. Nen kivo huvatha. Maise venasa aatha. Hen molonene? Lisu aikonka. Veesa ma kaala. Nuvetanli sin veesa kaalaon.');
  assert.strictEqual(c.unknown, 0, JSON.stringify(c)); assert.strictEqual(c.sound, 0);
});
test('endings are peeled in order: root + tense + evidence', () => {
  const c = run('Aikilsen. Thekiltha. Taloli. Tamosa. Venave. Nokutha. Kuthilsen.');
  assert.strictEqual(c.unknown, 0, JSON.stringify(c));
});
test('numbers built by the base-five rule are reported as derived or pending', () => {
  const c = run('Ilmilmatavi. Tavilma tavi. Meisilma meis.');
  assert.strictEqual(c.unknown, 0); assert.ok(c.pending + c.derived >= 1, JSON.stringify(c));
});
test('nonsense is unknown', () => assert.strictEqual(run('Blorgh zanta.').unknown, 2));
test('sound rules', () => {
  assert.deepStrictEqual(sound('tamoki'), []);
  assert.ok(sound('kitta').length, 'doubled consonant');
  assert.ok(sound('bako').length, 'b is not a Keilan consonant');
  assert.ok(sound('kathar').length, 'ends in r');
  assert.ok(sound('tohra').length, 'h or r after a consonant');
  assert.ok(sound('hulilruu').length, 'l before r (hula + -il- + -ruu): use hularuu');
});
test('Lisuna voice-over lines have no unknown word', () => {
  const lines = [
    'Inura: suthumin kehi aa kei, maiseli tesave silosen.',
    'Ilu hilirel aikilsen. Ilu kosla aikilsen. Thusan nuvil taloli nuvetan nera hularuu.',
    'Nen tamaruli, Esmaru kauthes nokilsen husuha ilmilmatavi. Ne vikilsen; tale nerethu nokilsen.',
    'Venatamo nen selenli kuthilsen. Himutisli husuha tavilma tavi.',
    'Inu ne hokilsen. Nen atho ko venatamoki tolilne? Teku ne ma tensitha.',
    'Aulinai le ne, tesa kivo tavi huthin aatha. Tavi. Te: Ne tesa aatha.',
    'Olmeli olsu ethonluu ta thutasilka. Tan tamo eval kei, tavi nokutha.',
    'Tekaavi nen husuha meisilma meis aatha. Inu ne, mavi volse, vastiltha.',
    'Anai molo, ne silotha.', 'Aulinai?', 'Ta lotunki nerethu thekiltha: Si evalne?', 'Ilu hen ta aikil, ne thekiltha.',
    'Meisilma meis. Mavi volse ma nelve, teku. Siki ne vastiltha.', 'Tasin noma, ta lenonka. Ta nerethu aumitha.',
    'Tan si kuthe. Osi nen nesis lenu!', 'Hen sililne?', 'Ta Aulinai aaka. Aulin vasta.', 'Kosu aatha.',
    'Inu, ne ma nuve kei, soro tolmiki talo hula.', 'Inu, ne hivasutha.', 'Si orilitha.', 'Aulinai, tavu! Ne si ma tohutha.', 'Mana.'
  ];
  const c = run(lines.join('\n'));
  assert.strictEqual(c.unknown, 0, JSON.stringify(c)); assert.strictEqual(c.sound, 0, JSON.stringify(c));
});
test('the supper: words made for it and approved by Jessie (22 Dec) are known, with their endings', () => {
  const c = run('Kesamolu lakesu. Theiru tithul. Ta tavi mavisel thoiketha. Sin nutekatu noma. Ko nehus romatami si vastiltha. Sile kosusa temulilne? Ne nutehuliltha. Tekaavi elaveesasa lumikitha thekiltha. Lenkee vikakaavi. Aan selasa si vumonseltha. Kosunute aatha. Mavathi sin thautosa aatha. Lakus veeltami tavi nokiltha. Si tutho thilu kei, kehi huvonka. Sin nutekosvu kosa vasta. Ivo, Asha, Dara.');
  assert.strictEqual(c.unknown, 0, JSON.stringify(c)); assert.strictEqual(c.sound, 0, JSON.stringify(c)); assert.strictEqual(c.pending, 0, JSON.stringify(c));
});
test('verified words are saved with a definition; unknown words and roots are not', () => {
  const store = fresh();
  const added = learn(checkText('Aikilsen. Kivoli. Blorgh. Tamo.', store), store);
  assert.deepStrictEqual(added.sort(), ['aikilsen', 'kivoli']);
  assert.strictEqual(store.forms.aikilsen.gloss, 'come + past + I was told');
  assert.strictEqual(store.forms.kivoli.gloss, 'child + plural');
  assert.strictEqual(store.forms.aikilsen.status, 'verified');
  assert.ok(!store.forms.blorgh && !store.forms.tamo);
});
test('a word that breaks the sound rules is not saved', () => {
  const store = fresh();
  assert.deepStrictEqual(learn(checkText('Hulilruu.', store), store), []);
});
test('numbers built by rule are saved as pending until the author approves them', () => {
  const store = fresh();
  learn(checkText('Ilmilmatavi.', store), store);
  assert.strictEqual(store.forms.ilmilmatavi.status, 'pending');
  assert.deepStrictEqual(approve(['ilmilmatavi'], store), ['ilmilmatavi']);
  assert.strictEqual(store.forms.ilmilmatavi.status, 'verified');
  assert.strictEqual(summarise(checkText('Ilmilmatavi.', store)).pending, 0);
});
test('a saved word is accepted and shows its definition next time', () => {
  const store = fresh();
  learn(checkText('Thekiltha.', store), store);
  const r = checkText('Thekiltha.', store)[0].results[0];
  assert.strictEqual(r.status, 'ok'); assert.ok(/in dictionary: see \+ past/.test(r.note), r.note);
});
process.exit(failed ? 1 : 0);
