// The word, grammar and sentence checker for Saro, Tálo, Hiromb, Bigbaka, Vaana Nasi and Tolvaana. Run: node tests/tongues-check.cjs
// Jessie, 27 Dec 2026: "the original language has a word, grammar, and sentence checker, translate that for the different languages too".
// 1. Every sentence the Language Brief and the game give in each tongue must pass, and so must the ones written since.
// 2. Sentences broken on purpose, one rule each, must be caught, for the right reason.
// 3. The lines people already say in the game must pass, every word list in the game must be read, and no idea may get a second word.
'use strict';
const assert = require('assert'), G = require('../tools/tongues/grammar.cjs'), T = require('../tools/tongues/lib.cjs');
let failed = 0; const test = (n, f) => { try { f(); console.log('ok   ' + n); } catch (e) { failed++; console.log('FAIL ' + n + ': ' + e.message); } };
const why = r => [...r.parts.flatMap(p => [...p.wrong, ...p.look, ...p.unknown, ...p.hints]), ...(r.meaning ? [...r.meaning.bad, ...r.meaning.look] : [])].join(' ## ');

function canon(t) {
  const L = new Map(), S = T.L.say[t]; if (S) { for (const k of ['phrase', 'proverb', 'insult', 'curse']) for (const [a, b] of S[k]) L.set(a, b); for (const k of ['song', 'prayer']) for (const [a, b] of S[k][1]) L.set(a, b); }
  if (t === 'tolvaana') for (const p of T.CONTACT.creole.phrases) L.set(p.k, p.en);
  for (const s of T.sentences) if (s.tongue === t) L.set(s.say, s.en); for (const [a, b] of REPLIES[t] || []) L.set(a, b); return [...L];
}
/* “The test: talking to Jessie”, from the brief */
const REPLIES = {
  saro: [['Mi taa nyuuma.', 'I forgot.'], ['Laako ka seeru wuruma.', 'The island’s speech changes.'], ['Mi bula ndoko le.', 'I will write it.'], ['Teeli ndokoya!', 'Look at the book!']],
  talo: [['Bá Jessie, kpè lùmé si.', 'Honoured Jessie, this small one has forgotten.'], ['Kpè bè tàmí yè.', 'I will write it.'], ['Wàwe fénù àtàmí!', 'See the book!']],
  hiromb: [['Disëk diwol ditëmën.', 'Much work is left, I see it.'], ['Ni ponar tunul, tusol kin dihor.', 'I will make words, songs and prayers.'], ['Dikël funam diwilën.', 'The island’s speech changes, I see it.'], ['Ni sëpar di.', 'I will write it.'], ['Ni noset.', 'I forgot.'], ['Bën kasëp!', 'Look at the book!'], ['Aninka abunetën.', 'Mother went. (I saw her go)'], ['Kasol kador.', 'A strong song.'], ['Bileb bital.', 'Three people.']],
  bigbaka: [['Mi ja nos, pues.', 'I forgot, well.'], ['Ora mi mà kala ku wele kpana.', 'Now I will talk in four tongues.'], ['Trabu ja kaba, en.', 'The work is finished, I saw it.']],
  nasi: [['Ne il noku Vaana Nasi, tha.', 'I made Vaana Nasi, I saw it.'], ['Ne il theke vena.', 'I saw the sea.'], ['Sugbe ulu on.', 'The yam will be planted.']] };
const KNOWN = G.KNOWN;
for (const t of G.ALL) test(T.NAME[t] + ': the brief’s own sentences', () => {
  const R = canon(t).map(([a, b]) => G.line(t, a, b)), n = v => R.filter(r => r.verdict === v).length;
  console.log('       ' + R.length + ' sentences: RIGHT ' + n('RIGHT') + ', LOOK ' + n('LOOK') + ', WRONG ' + n('WRONG') + ', CAN’T TELL ' + n("CAN'T TELL"));
  assert.deepStrictEqual(R.filter(r => ['WRONG', "CAN'T TELL"].includes(r.verdict) && !KNOWN.has(r.say)).map(r => r.say + ' => ' + why(r)), []);
  assert.ok(n('RIGHT') / R.length > .75);
});
const BROKEN = {
  saro: [['Taa mi teeli ngiri.', 'I saw water.', 'WRONG', /right before the verb/], ['Mi ngiri ngoo.', 'I drink water.', 'WRONG', /doer, verb, thing/], ['Toro mi Ndambi.', 'My name is Ndambi.', 'WRONG', /needs ka/], ['Mi yee lambi.', 'I am free.', 'WRONG', /no “is”/], ['Mi kemi.', 'I am a child.', 'WRONG', /needs yee/],
    ['Wo teeli mi?', 'Do you see me?', 'WRONG', /no “baa”/], ['Baa wo teeli mi?', 'Do you see me?', 'WRONG', /ends the question/], ['Wo teeli mi baa.', 'Do you see me?', 'WRONG', /no question mark/], ['Mi ndoo doobe ndumo.', 'I keep a big house.', 'WRONG', /comes after it/], ['Taaru mi.', 'I go.', 'WRONG', /doer comes first/],
    ['Le taa fuudandé tenjo.', 'He always made iron.', 'WRONG', /-ndé/], ['Nyaasa ngiri ngoo.', 'Mother drinks water.', 'WRONG', /side by side/], ['Wo taa teeli ngiri.', 'I saw water.', 'WRONG', /something else/], ['Mi teeli ngiri.', 'I saw water.', 'LOOK', /in the past/], ['Mi teeli ngiri.', 'I do not see water.', 'LOOK', /says no/], ['Mi blorg.', 'I blorg.', "CAN'T TELL", /blorg/], ['Mi teli saro.', 'I see the river.', "CAN'T TELL", /close to teeli/]],
  talo: [['Dè ń fénù ìmi.', 'I saw water.', 'WRONG', /right before the verb/], ['Ń ìmi kpàmú.', 'I drink water.', 'WRONG', /doer, verb, thing/], ['Ń kpó lò.', 'I do not go.', 'WRONG', /high tone/], ['Bá Máyo, ń dé.', 'Honoured mother, I have come.', 'WRONG', /kpè/], ['Bá Máyo, wà fénù kpè.', 'Honoured mother, you see me.', 'WRONG', /wàwe/], ['Kpè wòlá wà.', 'I love you.', 'WRONG', /wàwe/],
    ['Àsúnlé, kpè ùlo kpàmí.', 'King, I want to eat.', 'WRONG', /nobody speaks to the king/], ['Si ń kpàmí.', 'I have eaten.', 'WRONG', /after the verb/], ['Wà kpàmí ké.', 'Do you eat?', 'WRONG', /no question mark/], ['Ke wa lo?', 'Do you go?', "CAN'T TELL", /close to/], ['Máyo, kpè dé.', 'Mother, I come.', 'LOOK', /Bá goes before/], ['Fòfó kpe.', 'A hollow cowrie.', 'LOOK', /comes after it/]],
  hiromb: [['Aninka bunetën.', 'Mother went.', 'WRONG', /starts with a-/], ['Kawer alonën.', 'The fire burns.', 'WRONG', /starts with ka-/], ['Ni abun.', 'I go.', 'WRONG', /no first syllable/], ['Aninka abunet.', 'Mother went.', 'WRONG', /how you know it/], ['Kasol mador.', 'A strong song.', 'WRONG', /kasol kador/i], ['Kasol dar.', 'A strong song.', 'WRONG', /takes ka-/], ['Ni malo mol.', 'I drink water.', 'WRONG', /doer, verb, thing/],
    ['Ham bun?', 'Do you go?', 'WRONG', /no “do”/], ['Ham bun do.', 'Do you go?', 'WRONG', /no question mark/], ['Aninka abunar.', 'Mother will go.', 'LOOK', /a curse/], ['Ni lakën bun kalëm.', 'I want to go home.', 'LOOK', /need no ending/], ['Kador kasol.', 'A strong song.', 'LOOK', /comes after it/]],
  bigbaka: [['Ja mi teeli malo.', 'I saw water.', 'WRONG', /right before the verb/], ['Mi malo mol.', 'I drink water.', 'WRONG', /doer, verb, thing/], ['Toro mi Gbakaya.', 'My name is Gbakaya.', 'WRONG', /needs ka/], ['Wa ta teeli mi?', 'Do you see me?', 'WRONG', /no “do”/], ['Mi en ja teeli wa.', 'I saw you.', 'WRONG', /very end/], ['Bu lak kemiyo.', 'We want children.', "CAN'T TELL", /bikemi/], ['Wa ja bun.', 'I went.', 'WRONG', /something else/], ['Doobe ndumo.', 'A big house.', 'LOOK', /comes after it/]],
  nasi: [['Sa keila nasi aa.', 'We are at the hearth.', 'WRONG', /comes after the thing/], ['Ne ma theke vena.', 'I do not see the sea.', 'WRONG', /comes after what it denies/], ['Toro ka ne Lambi.', 'My name is Lambi.', 'WRONG', /not “of”/], ['Nera il aiko.', 'We came.', 'WRONG', /has lost/], ['Tamoli nesis.', 'Big houses.', 'WRONG', /people and animals/], ['Si theke vena?', 'Do you see the sea?', 'WRONG', /no “do”/], ['Ne tha il theke vena.', 'I saw the sea.', 'WRONG', /very end/],
    ['Il ne theke vena.', 'I saw the sea.', 'WRONG', /next to the verb/], ['Ne tum theke vena.', 'I do not see the sea.', 'LOOK', /strong/], ['Tamoki tole.', 'Go home.', 'LOOK', /words of their own/], ['Nosotro tole.', 'We go.', 'LOOK', /rude/]],
  tolvaana: [['Il mi ve nuvetan.', 'I saw a Pale One.', 'WRONG', /right before the verb/], ['Mi van kome.', 'I eat bread.', 'WRONG', /doer, verb, thing/], ['Mi tha il ve nuvetan.', 'I saw a Pale One.', 'WRONG', /very end/], ['Ta ve van?', 'Does he see bread?', 'WRONG', /no “ne”/], ['Ta ve van ne.', 'Does he see bread?', 'WRONG', /no question mark/], ['Kante kasa.', 'A big house.', 'LOOK', /comes after it/]] };
for (const t of G.ALL) test(T.NAME[t] + ': broken on purpose, ' + BROKEN[t].length, () => {
  const bad = []; for (const [a, b, want, re] of BROKEN[t]) { const r = G.line(t, a, b); if (r.verdict !== want || !re.test(why(r))) bad.push(a + ' was ' + r.verdict + ': ' + why(r)); } assert.deepStrictEqual(bad, []);
});
test('one idea, looked up in every language', () => { const f = G.find('to braid'); assert.ok(f.saro[0].word === 'mbuusiseetu' && f.talo.length && f.hiromb.length); assert.ok(G.find('water').tolvaana[0].word === 'aka'); });
test('the Keilan checker answers through the same door', () => { assert.strictEqual(G.line('keilan', 'Si ko romatami vastiltha.', 'You kept that knot.').verdict, 'RIGHT'); assert.strictEqual(G.line('keilan', 'Ta tamoki nuvil.', 'He came home.').verdict, 'WRONG'); });
/* what people already say in the game: the hundred everyday lines, begging, last words and mourning */
for (const t of G.ALL) { const S = T.said.filter(s => s.tongue === t); if (S.length) test(T.NAME[t] + ': what people already say in the game, ' + S.length, () => {
  assert.deepStrictEqual(S.map(s => G.line(t, s.say, s.en)).filter(r => ['WRONG', "CAN'T TELL"].includes(r.verdict)).map(r => r.say + ' => ' + why(r)), []); }); }
test('every word of the crafting guide is in its dictionary', () => { const bad = []; for (const t in T.guideWords) if (t !== 'keilan') for (const w of T.guideWords[t]) if (!G.parses(t, w).length && !T.words(t).some(x => T.norm(x.word).split(' ').includes(T.norm(w)))) bad.push(t + ' ' + w); assert.deepStrictEqual(bad, []); });
test('every word list in the game is in the dictionaries', () => { for (const [t, w, g] of [['saro', 'wutiinu', 'wound'], ['saro', 'moolee', 'mercy'], ['hiromb', '-miyi', 'new'], ['bigbaka', 'asule', 'tool'], ['nasi', 'basta', 'enough'], ['talo', 'wá', 'come']]) { const x = T.words(t).find(y => T.norm(y.word) === w); assert.ok(x && x.gloss.includes(g), t + ' ' + w + ': ' + (x && x.gloss)); } });
test('a second word for what a tongue can already say is caught', () => { const C = require('../tools/tongues/check.cjs'); assert.deepStrictEqual(C.newWords(), []);
  T.grown.push({ tongue: 'saro', word: 'woorebaari', gloss: 'wound', made: '', group: '' }); try { assert.ok(C.newWords().some(x => /wound.*wutiinu/.test(x))); } finally { T.grown.pop(); } });
console.log(failed ? failed + ' FAILED' : 'ALL PASS'); process.exit(failed ? 1 : 0);
