#!/usr/bin/env node
// Keilan checker. Reads tools/keilan/lexicon.json (built by extract.py from the language brief and KEILAN72)
// and tools/keilan/additions.json, then checks Keilan text word by word.
//
//   node tools/keilan/check.cjs "Hen thekilne?"            check text given on the command line
//   node tools/keilan/check.cjs --file some.txt            check every line of a file
//   node tools/keilan/check.cjs --script docs/X.md         check only the "Keilan:" lines of a script
//
// What it checks:  1. every word is a dictionary root, an attested form, a name, a number, or a root plus the
// endings in KEILAN72 (plural -li, cases -n -sa -ki -ve -ra, tense -il- -on-, evidence -tha -sen -ka -ruu, question -ne).
// 2. the sound rules (consonants, open syllables or final n/l/s, no doubled consonants, h only starts a syllable).
// It cannot check grammar, word order, or meaning. Words built by rule are reported as "derived" so the author can approve them.
// Exit code 1 when a word is unknown or breaks the sound rules.
'use strict';
const fs = require('fs'), path = require('path');
const dir = __dirname;
const lex = JSON.parse(fs.readFileSync(path.join(dir, 'lexicon.json'), 'utf8'));
const add = JSON.parse(fs.readFileSync(path.join(dir, 'additions.json'), 'utf8'));

const roots = new Map();
for (const [w, v] of Object.entries(lex.words)) roots.set(w, {gloss: v.gloss, status: 'dictionary'});
for (const [w, v] of Object.entries(add.words)) roots.set(w, {gloss: v.gloss, status: v.status});
const attested = new Map(Object.entries(lex.attested));
const names = new Map();
for (const n of Object.keys(lex.names)) names.set(n.toLowerCase(), 'name');
for (const [n, v] of Object.entries(add.names)) names.set(n.toLowerCase(), v.status);
for (const n of ['Esmaru', 'Kastila', 'Keilan']) names.set(n.toLowerCase(), 'name');
const numerals = lex.grammar.numerals;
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

function checkWord(raw) {
  const w = raw.toLowerCase();
  if (names.has(w)) return {word: raw, status: names.get(w) === 'pending' ? 'pending' : 'name', note: 'name'};
  if (attested.has(w)) return {word: raw, status: 'ok', note: 'attested in ' + attested.get(w)};
  const a = analyse(w);
  if (a) {
    const sp = sound(w);
    return {word: raw, status: a.status === 'pending' ? 'pending' : 'ok', note: a.parts.join(' ') + (a.gloss ? ' (' + a.gloss + ')' : ''), sound: sp};
  }
  const n = numeral(w);
  if (n) return {word: raw, status: derivedPhrases.has(w) ? 'pending' : 'derived', note: 'number: ' + n.join(' + ')};
  return {word: raw, status: 'unknown', note: 'not in the dictionary and not built from it', sound: sound(w)};
}

function checkText(text) {
  const out = [];
  for (const sentence of text.split(/(?<=[.?!…])\s+|\n+/)) {
    const toks = sentence.match(/[A-Za-zÀ-ÿ]+/g);
    if (!toks) continue;
    const results = toks.map(checkWord);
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

function main(argv) {
  let text = '';
  if (argv[0] === '--file') text = fs.readFileSync(argv[1], 'utf8');
  else if (argv[0] === '--script') {
    // markdown scripts: lines like "- Keilan: *Hen sililne?*"
    for (const line of fs.readFileSync(argv[1], 'utf8').split('\n')) {
      const m = line.match(/^\s*[-*]?\s*Keilan:\s*(.*)$/i);
      if (m) text += m[1].replace(/[*_`]/g, '').replace(/[◇]|\(.*?\)\s*$/g, '').replace(/["“”«»]/g, '') + '\n';
    }
  } else text = argv.join(' ');
  if (!text.trim()) { console.error('usage: node tools/keilan/check.cjs "Keilan text" | --file f | --script f.md'); return 2; }
  const sentences = checkText(text), count = summarise(sentences);
  print(sentences, count);
  return count.unknown || count.sound ? 1 : 0;
}

if (require.main === module) process.exit(main(process.argv.slice(2)));
module.exports = {checkWord, checkText, summarise, sound, analyse};
