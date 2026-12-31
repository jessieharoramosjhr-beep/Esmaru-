#!/usr/bin/env node
// Keilan checker. Reads tools/keilan/lexicon.json (built by extract.py from the language brief and KEILAN72)
// and tools/keilan/additions.json, then checks Keilan text word by word.
//
//   node tools/keilan/check.cjs "Hen thekilne?"            check text given on the command line
//   node tools/keilan/check.cjs --file some.txt            check every line of a file
//   node tools/keilan/check.cjs --script docs/X.md         check only the "Keilan:" lines of a script
//   node tools/keilan/check.cjs --no-learn ...             check only, write nothing
//   node tools/keilan/check.cjs --approve word [word ...]  the author approves pending words as canon
//
// Connected to the dictionary: each word it verifies is saved, with a definition built from its root and endings, to
// tools/keilan/dictionary.json, and docs/KEILAN-DICTIONARY.md is rewritten. Words built by rule (numbers) are saved as
// "pending" until the author approves them. Unknown words and words that break the sound rules are never saved.
//
// And whether the whole sentence is right (grammar.cjs):
//   node tools/keilan/check.cjs "Si ko romatami vastiltha. | You kept that knot."   give the English after a bar to compare
//   node tools/keilan/check.cjs --sentences --file lines.txt                        only the sentence answers, for a long list
//
// What it checks:  1. every word is a dictionary root, an attested form, a name, a number, or a root plus the
// endings in KEILAN72 (plural -li, cases -n -sa -ki -ve -ra, tense -il- -on-, evidence -tha -sen -ka -ruu, question -ne).
// 2. the sound rules (consonants, open syllables or final n/l/s, no doubled consonants, h only starts a syllable).
// 3. each sentence: RIGHT, LOOK, WRONG or CAN'T TELL, with a word-for-word reading. Rules and sources: docs/KEILAN-CHECKER.md.
// It reads grammar and matches meanings word by word; it cannot judge tone or idiom. Words built by rule are reported as
// "derived" so the author can approve them.
// Exit code 1 when a word is unknown or breaks the sound rules, or a sentence is WRONG.
'use strict';
const fs = require('fs'), path = require('path');
const dir = __dirname;
const lex = JSON.parse(fs.readFileSync(path.join(dir, 'lexicon.json'), 'utf8'));
const add = JSON.parse(fs.readFileSync(path.join(dir, 'additions.json'), 'utf8'));

const DICT_PATH = path.join(dir, 'dictionary.json');
const DOC_PATH = path.join(dir, '..', '..', 'docs', 'KEILAN-DICTIONARY.md');
function loadStore() { try { return JSON.parse(fs.readFileSync(DICT_PATH, 'utf8')); } catch (_) { return {forms: {}}; } }
const ENDING_GLOSS = {'-il': 'past', '-on': 'future', '-tha': 'I saw it myself', '-sen': 'I was told', '-ka': 'I worked it out',
  '-ruu': 'carried: custom, the dead', '-ne': 'question', '-li': 'plural', '-n': 'of', '-sa': 'at, in', '-ki': 'toward', '-ve': 'from', '-ra': 'with, by'};
const roots = new Map();
for (const [w, v] of Object.entries(lex.words)) roots.set(w, {gloss: v.gloss, status: 'dictionary'});
for (const [w, v] of Object.entries(add.words)) roots.set(w, {gloss: v.gloss, status: v.status});
const attested = new Map(Object.entries(lex.attested));
const names = new Map();
for (const n of Object.keys(lex.names)) names.set(n.toLowerCase(), 'name');
for (const [n, v] of Object.entries(add.names)) names.set(n.toLowerCase(), v.status);
for (const n of ['Esmaru', 'Kastila', 'Keilan']) names.set(n.toLowerCase(), 'name');
const numerals = lex.grammar.numerals;
const grammar = require('./grammar.cjs')(lex, add, names);
const derivedPhrases = new Set(Object.keys(add.derived));

// Endings, outermost first. A word peels them in this order: evidence/question, case, plural, tense.
const STAGES = [
  ['evidence', ['tha', 'sen', 'ka', 'ruu', 'ne']],
  ['case', ['n', 'sa', 'ki', 've', 'ra']],
  ['plural', ['li']],
  ['tense', ['il', 'on']]
];
const VOWELS = 'aeiou';

function analyse(w, stage = 0, trail = []) {
  if (roots.has(w)) return {kind: 'root', status: roots.get(w).status, parts: [w, ...trail], gloss: roots.get(w).gloss};
  for (let s = stage; s < STAGES.length; s++) {
    for (const suf of STAGES[s][1]) {
      if (w.length <= suf.length || !w.endsWith(suf)) continue;
      const stem = w.slice(0, -suf.length);
      const label = '-' + suf;
      const stems = [stem];
      if (VOWELS.includes(suf[0])) for (const v of VOWELS) stems.push(stem + v); // a root-final vowel drops before a vowel
      for (const st of stems) {
        const hit = analyse(st, s + 1, [label, ...trail]);
        if (hit) return hit;
      }
    }
  }
  return null;
}

function glossOf(a) {
  const [root, ...ends] = a.parts;
  return [a.gloss || root, ...ends.map(e => ENDING_GLOSS[e] || e)].join(' + ');
}

function numeral(w) {
  const memo = new Map();
  const go = i => {
    if (i === w.length) return [];
    if (memo.has(i)) return memo.get(i);
    let best = null;
    for (const n of numerals) if (w.startsWith(n, i)) { const rest = go(i + n.length); if (rest && (!best || rest.length + 1 < best.length)) best = [n, ...rest]; }
    memo.set(i, best);
    return best;
  };
  const parts = go(0);
  return parts && parts.length ? parts : null;
}

// Sound rules from KEILAN72: consonants m n t k s h v l r th; syllable (C)V(n|l|s); no clusters inside a syllable;
// a final n/l/s may meet the next consonant but never h, r or itself; vowels never meet across syllables.
function sound(w) {
  const problems = [];
  const x = w.replace(/th/g, 'T');
  if (/[^mntTkshvlraeiou]/.test(x)) problems.push('letter outside the Keilan alphabet');
  if (/([mntTkshvlr])\1/.test(x)) problems.push('doubled consonant');
  for (const m of x.matchAll(/[mntTkshvlr]{2,}/g)) {
    const c = m[0];
    if (c.length > 2) problems.push('three consonants in a row: ' + c);
    else if (!'nls'.includes(c[0]) || 'hr'.includes(c[1])) problems.push('consonant cluster not allowed: ' + c.replace('T', 'th'));
  }
  if (/[mntTkshvlr]$/.test(x) && !/[nls]$/.test(x)) problems.push('word ends in a consonant other than n, l or s');
  for (const m of x.matchAll(/[aeiou]{2,}/g)) {
    const v = m[0];
    if (!/^(aa|ee|ii|oo|uu|ai|ei|au|oi)$/.test(v) && !/^(aa|ee|ii|oo|uu|ai|ei|au|oi)(?=[aeiou])/.test(v))
      problems.push('vowels meet: ' + v);
  }
  if (/[aeiou]{3,}/.test(x) && !/^(aai|aau|eei|ooi|uui|iii)/.test(x)) { /* long vowel + diphthong is rare; reviewed by eye */ }
  return problems;
}

function checkWord(raw, store = loadStore()) {
  const w = raw.toLowerCase();
  if (names.has(w)) return {word: raw, status: names.get(w) === 'pending' ? 'pending' : 'name', note: 'name'};
  const known = store.forms[w];
  if (known) return {word: raw, status: known.status === 'pending' ? 'pending' : 'ok', note: 'in dictionary: ' + known.gloss, gloss: known.gloss};
  const a = analyse(w), sp = attested.has(w) ? [] : sound(w); // forms the brief or the game give are canon, e.g. the curse kaalaon keeps its vowel
  if (a) {
    const exact = a.parts.length === 1;
    return {word: raw, status: a.status === 'pending' ? 'pending' : 'ok', note: a.parts.join(' ') + (a.gloss ? ' (' + a.gloss + ')' : ''),
      sound: sp, gloss: exact ? a.gloss : glossOf(a), parts: a.parts, root: exact};
  }
  if (attested.has(w)) return {word: raw, status: 'ok', note: 'attested in ' + attested.get(w) + ' (no definition on file)', sound: [], gloss: null};
  const n = numeral(w);
  if (n) return {word: raw, status: derivedPhrases.has(w) ? 'pending' : 'derived', note: 'number: ' + n.join(' + '), sound: sp, gloss: 'number built from ' + n.join(' + '), parts: n};
  const p = grammar.parse(w);   // a name with an ending: Aulinaiki, to Aulinai
  if (p && p.kind === 'name') return {word: raw, status: 'name', note: 'name + ' + ENDING_GLOSS['-' + (p.case || p.evidence)]};
  if (p && p.evidence === 'ne' && p.tense === 'on') return {word: raw, status: 'ok', note: p.root + ' -on -ne (' + p.gloss + ')', sound: [], gloss: p.gloss + ' + future + question', parts: [p.root, '-on', '-ne']};
  return {word: raw, status: 'unknown', note: 'not in the dictionary and not built from it', sound: sp};
}

// Save every verified word that is not already a root, with its definition. Pending = built by rule, awaiting the author.
function learn(sentences, store) {
  const added = [];
  for (const s of sentences) for (const r of s.results) {
    const w = r.word.toLowerCase();
    if (!['ok', 'derived', 'pending'].includes(r.status) || r.root || !r.gloss || (r.sound && r.sound.length) || store.forms[w]) continue;
    store.forms[w] = {gloss: r.gloss, parts: r.parts, status: r.status === 'ok' ? 'verified' : 'pending', seen: s.sentence};
    added.push(w);
  }
  return added;
}

function approve(words, store) {
  const done = [];
  for (const w of words.map(x => x.toLowerCase())) if (store.forms[w] && store.forms[w].status === 'pending') { store.forms[w].status = 'verified'; store.forms[w].approved = true; done.push(w); }
  return done;
}

function dictionaryDoc(store) {
  const rows = (filter) => Object.entries(store.forms).filter(([, v]) => filter(v)).sort(([a], [b]) => a.localeCompare(b))
    .map(([w, v]) => '| ' + w + ' | ' + v.gloss + ' | ' + v.seen.replace(/\|/g, '/') + ' |').join('\n');
  const roots2 = [...roots.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([w, v]) => '| ' + w + ' | ' + (v.gloss || '') + (v.status === 'pending' ? ' (waiting for the author)' : '') + ' |').join('\n');
  return `# Keilan dictionary

Written by \`tools/keilan/check.cjs\`; do not edit by hand. Every word the checker verifies is saved here with a definition.
Roots come from the language brief and KEILAN72 (\`tools/keilan/lexicon.json\`); the forms below are roots plus endings.
[G] Verified means the word and its sounds follow the brief's rules. It does not mean the sentence it came from is correct.
To check a whole sentence, see docs/KEILAN-CHECKER.md.

## Pending the author's approval

Built by rule, not listed in the brief. Approve with \`node tools/keilan/check.cjs --approve word\`.

| Word | Definition | First seen in |
| --- | --- | --- |
${rows(v => v.status === 'pending')}

## Verified forms

| Word | Definition | First seen in |
| --- | --- | --- |
${rows(v => v.status === 'verified')}

## Roots

| Word | Meaning |
| --- | --- |
${roots2}
`;
}

function save(store) {
  const sorted = {forms: Object.fromEntries(Object.entries(store.forms).sort(([a], [b]) => a.localeCompare(b)))};
  fs.writeFileSync(DICT_PATH, JSON.stringify(sorted, null, 1) + '\n');
  fs.writeFileSync(DOC_PATH, dictionaryDoc(sorted));
}

function checkText(text, store = loadStore()) {
  const out = [];
  for (const sentence of text.split(/(?<=[.?!…])\s+|\n+/)) {
    const toks = sentence.match(/[A-Za-zÀ-ÿ]+/g);
    if (!toks) continue;
    const results = toks.map(t => checkWord(t, store));
    out.push({sentence: sentence.trim(), results, info: evidenceInfo(sentence, results)});
  }
  return out;
}

// Every statement says how the speaker knows it (-tha -sen -ka -ruu); a question ends -ne; a command is a bare root.
function evidenceInfo(sentence, results) {
  const s = sentence.trim();
  if (results.length < 3 || /!\s*$/.test(s) || results.some(r => r.word.toLowerCase() === 'ma')) return null; // commands: bare root, negative 'ma' + root
  const has = results.some(r => r.word.length > 3 && /(tha|sen|ka|ruu|ne)$/i.test(r.word));
  return has ? null : 'no evidence ending or question ending found. A statement without one sounds like a child or a liar; a curse is the only exception';
}

function summarise(sentences) {
  const count = {ok: 0, name: 0, derived: 0, pending: 0, unknown: 0, sound: 0, info: 0};
  for (const s of sentences) {
    for (const r of s.results) { count[r.status]++; if (r.sound && r.sound.length) count.sound++; }
    if (s.info) count.info++;
  }
  return count;
}

function print(sentences, count) {
  const mark = {ok: ' ok ', name: 'name', derived: 'DERV', pending: 'PEND', unknown: ' ?? '};
  for (const s of sentences) {
    console.log('\n' + s.sentence);
    for (const r of s.results) {
      const flag = (r.sound && r.sound.length) ? '  SOUND: ' + r.sound.join('; ') : '';
      console.log('  [' + mark[r.status] + '] ' + r.word + ' - ' + r.note + flag);
    }
    if (s.info) console.log('  note: ' + s.info);
  }
  console.log('\n' + JSON.stringify(count));
  if (count.derived || count.pending) console.log('derived/pending words are built by rule and need the author to approve them as canon.');
}

// A line is "Keilan" or "Keilan | English".
function checkSentences(text) {
  return text.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [k, en] = l.split(/\s*\|\s*/); return grammar.line(k, en || null); });
}

function printSentences(lines) {
  const n = {};
  console.log('\nSENTENCES');
  for (const r of lines) {
    n[r.verdict] = (n[r.verdict] || 0) + 1;
    console.log('\n[' + r.verdict + '] ' + r.keilan + (r.english ? '   =   ' + r.english : ''));
    console.log('  word for word: ' + r.parts.map(p => p.reads || '(' + p.unknown.join(', ') + '?)').join('  //  '));
    for (const p of r.parts) {
      for (const x of p.unknown) console.log('  cannot read "' + x + '"');
      for (const x of p.wrong) console.log('  WRONG: ' + x);
      for (const x of p.look) console.log('  look: ' + x);
    }
    if (r.meaning) {
      for (const x of r.meaning.bad) console.log('  WRONG: ' + x);
      for (const x of r.meaning.look) console.log('  look: ' + x);
      for (const x of r.meaning.notes) console.log('  note: ' + x);
      if (r.meaning.missing.length) console.log('  only in the English: ' + r.meaning.missing.join(', '));
      if (r.meaning.extra.length) console.log('  only in the Keilan: ' + r.meaning.extra.join(', '));
    }
  }
  console.log('\n' + JSON.stringify(n));
}

function main(argv) {
  const noLearn = argv.includes('--no-learn');
  const only = argv.includes('--sentences');
  argv = argv.filter(a => a !== '--no-learn' && a !== '--sentences');
  const store = loadStore();
  if (argv[0] === '--approve') {
    const done = approve(argv.slice(1), store);
    if (done.length) save(store);
    console.log(done.length ? 'approved as canon: ' + done.join(', ') : 'nothing pending matched');
    return 0;
  }
  let text = '';
  if (argv[0] === '--file') text = fs.readFileSync(argv[1], 'utf8');
  else if (argv[0] === '--script') {
    // markdown scripts: lines like "- Keilan: *Hen sililne?*"
    for (const line of fs.readFileSync(argv[1], 'utf8').split('\n')) {
      const m = line.match(/^\s*[-*]?\s*Keilan:\s*(.*)$/i);
      if (m) text += m[1].replace(/[*_`]/g, '').replace(/[◇]|\(.*?\)\s*$/g, '').replace(/["“”«»]/g, '') + '\n';
    }
  } else text = argv.join(' ');
  if (!text.trim()) { console.error('usage: node tools/keilan/check.cjs "Keilan text" | --file f | --script f.md | --approve word'); return 2; }
  const keilanOnly = text.split('\n').map(l => l.split('|')[0]).join('\n');
  const sentences = checkText(keilanOnly, store), count = summarise(sentences), lines = checkSentences(text);
  if (!only) print(sentences, count);
  printSentences(lines);
  if (!noLearn) {
    const added = learn(sentences, store);
    if (added.length) { save(store); console.log('saved to the dictionary with definitions: ' + added.join(', ')); }
  }
  return count.unknown || count.sound || lines.some(l => l.verdict === 'WRONG') ? 1 : 0;
}

if (require.main === module) process.exitCode = main(process.argv.slice(2));   // not process.exit: it cut off the last lines when the answer went through a pipe
module.exports = {checkSentences, grammar, checkWord, checkText, summarise, sound, analyse, learn, approve, dictionaryDoc};
