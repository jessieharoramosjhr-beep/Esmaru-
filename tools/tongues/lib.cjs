// The six tongues of Esmaru in one place. Nothing here is typed twice: the brief's words are read from the game's own copy of
// the Language Brief (LANG11 in source/main/049), the words the game made for itself from CRAFT11 (049: crafting and bandages),
// NEWW (050: begging for mercy) and TOPNEW13 (050: the hundred everyday lines), the names from NAMES118 (034), Tolvaana from
// CONTACT72 (011), and the words made since then from grown.txt and sentences.txt next to this file.
'use strict';
const fs = require('fs'), path = require('path');
const SRC = path.join(__dirname, '..', '..', 'source', 'main');
const file = n => fs.readFileSync(path.join(SRC, fs.readdirSync(SRC).find(f => f.startsWith(n))), 'utf8');

/* the object literal that follows a marker, brackets matched, strings skipped */
function literal(text, marker) {
  let i = text.indexOf(marker); if (i < 0) throw Error('not found: ' + marker); i = text.indexOf('{', i);
  let d = 0, q = ''; for (let j = i; ; j++) { const c = text[j]; if (q) { if (c === '\\') j++; else if (c === q) q = ''; continue; }
    if (c === '"' || c === "'" || c === '`') q = c; else if (c === '{') d++; else if (c === '}' && !--d) return (0, eval)('(' + text.slice(i, j + 1) + ')'); }
}
const L = literal(file('049-'), 'const LANG11 = '), NAMES = literal(file('034-'), 'const NAMES118 = '), BIGN = literal(file('034-'), 'const NAMES118_BIGBAKA = '), CONTACT = literal(file('011-'), 'const CONTACT72=');

const CRAFT = literal(file('049-'), 'const CRAFT11 = '), PLEAD = literal(file('050-'), 'const PLEAS = '), PLEADW = literal(file('050-'), ', NEWW = '), TOP = literal(file('050-'), 'const TOP13 = '), TOPW = literal(file('050-'), 'const TOPNEW13 = '), LAST = literal(file('050-'), 'const LINES = ');

/* the words the game made for itself after the brief, out of three lists: { word, gloss, made }. What stands in brackets after
   the English (its plural, where it is from, its class) belongs to how it is made */
const GAMEW = {}; for (const t of ['saro', 'talo', 'hiromb', 'bigbaka', 'nasi', 'keilan']) { const v = t === 'nasi' ? 'vaananasi' : t;
  GAMEW[t] = [...(CRAFT.words[t] || []), ...(CRAFT.words2[t] || []), ...(PLEADW[v] || []), ...(TOPW[v] || [])].map(([w, g, how]) => { const b = g.match(/^(.*?) \(((?:plural|from|takes|di- class|newer|the older|vastakitha).*)\)$/); return { word: w, gloss: b ? b[1] : g, made: [how, b && b[2]].filter(Boolean).join('; ') }; }); }
const inBook = new Set(['saro', 'talo', 'hiromb', 'bigbaka', 'nasi'].flatMap(t => [...(CRAFT.words[t] || []), ...(CRAFT.words2[t] || [])].map(w => t + w[0])));   // CRAFT11 has a page of its own there
/* what people already say in the game in each tongue: the hundred everyday lines, begging, last words and mourning, the crafting guide */
const WHO = { ndasaro: 'saro', talowe: 'talo', hirombe: 'hiromb' }, said = [];
for (const t in TOP) for (const en in TOP[t]) said.push({ tongue: t, say: TOP[t][en], en, where: 'everyday' });
for (const [set, where] of [[PLEAD, 'begging'], [LAST, 'last words']]) for (const c in set) if (GAMEW[WHO[c] || c]) for (const k in set[c]) for (const [a, b] of set[c][k]) said.push({ tongue: WHO[c] || c, say: a, en: b, where });
/* the crafting guide is full of button names («Craft», LB, D-pad), which break up its sentences: only its words can be checked */
const guideWords = {}; for (const t in CRAFT.guide) guideWords[t] = [...new Set(CRAFT.guide[t].join(' ').replace(/«[^»]*»/g, ' ').replace(/D-pad\p{L}*|(?<!\p{L})[A-Z]{1,2}(?!\p{L})/gu, ' ').match(/[\p{L}\p{M}’'-]+/gu))];
const GROW = ['saro', 'talo', 'hiromb'];
const NAME = { saro: 'Saro', talo: 'Tálo', hiromb: 'Hiromb', keilan: 'Keilan', bigbaka: 'Bigbaka', nasi: 'Vaana Nasi', tolvaana: 'Tolvaana' };

function rows(f) {
  let group = ''; const out = [];
  for (const line of fs.readFileSync(path.join(__dirname, f), 'utf8').split('\n')) {
    const g = line.match(/^# group: (.+)/); if (g) { group = g[1]; continue; } if (!line.trim() || line[0] === '#') continue;
    out.push({ group, c: line.split('|').map(s => s.trim()) });
  }
  return out;
}
const grown = []; for (const { group, c } of rows('grown.txt')) { if (c.length !== 4) throw Error('grown.txt needs four columns: ' + c[0]); GROW.forEach((t, i) => { const k = c[i + 1].indexOf(' = '); if (k < 0) throw Error('no "= how it is made": ' + c[i + 1]); grown.push({ tongue: t, word: c[i + 1].slice(0, k), gloss: c[0], made: c[i + 1].slice(k + 3), group }); }); }
const sentences = rows('sentences.txt').map(({ group, c }) => { if (c.length !== 4 || !NAME[c[0]]) throw Error('sentences.txt: ' + c.join(' | ')); return { group, tongue: c[0], say: c[1], en: c[2], note: c[3] }; });

/* words Jessie has said yes to, and words built from a root and endings that a checked sentence has used */
const json = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8')); } catch (_) { return d; } };
const approved = json('approved.json', {}), forms = json('forms.json', {});
const norm = s => s.normalize('NFC').toLowerCase().replace(/[‑]/g, '-');
/* every word of a tongue: { word, gloss, from: 'brief' | 'culture' | 'game' | 'grown', made } */
function words(t) {
  const out = [], seen = new Map();
  const add = (word, gloss, from, made) => { word = word.normalize('NFC').replace(/[‑]/g, '-').trim(); const k = norm(word), o = seen.get(k); if (o) { /* keep the fuller of two glosses that say the same */ const said = (a, b) => (' ' + norm(a).replace(/[^\p{L}' -]/gu, ' ') + ' ').includes(' ' + norm(b).replace(/^to |\s*\(.*\)$/g, '') + ' '); if (said(o.gloss, gloss)) return; o.gloss = said(gloss, o.gloss) ? gloss : o.gloss + '; ' + gloss; return; } const w = { word, gloss, from, made: made || '' }; seen.set(k, w); out.push(w); };
  if (t === 'tolvaana') { for (const w of CONTACT.creole.lexicon) add(w.w, w.gloss, 'brief', w.from ? w.origin + ' ' + w.from : w.origin || ''); return out; }
  L.words[t].forEach((w, i) => add(w, L.gloss[i], 'brief', ''));
  for (const [w, g] of L.extra[t] || []) add(w, g, 'culture', '');
  for (const w of GAMEW[t] || []) add(w.word, w.gloss, 'game', w.made);
  /* Keilan has its own tools and more words than the brief: KEILAN72's and the ones Jessie approved since */
  if (t === 'keilan') { const K = require('../keilan/lexicon.json').words, A = require('../keilan/additions.json').words; for (const w in K) if (!seen.has(norm(w))) add(w, K[w].gloss, 'culture', ''); for (const w in A) if (!seen.has(norm(w))) add(w, A[w].gloss, A[w].status === 'approved' ? 'culture' : 'grown', A[w].made || ''); }
  for (const g of grown) if (g.tongue === t) add(g.word, g.gloss, (approved[t] || []).includes(norm(g.word)) ? 'approved' : 'grown', g.made);
  return out;
}
module.exports = { approved, forms, L, NAMES, BIGN, CONTACT, GROW, NAME, grown, sentences, said, inBook, guideWords, words, norm };
